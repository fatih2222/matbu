// Quick checks: syntax, unit tests, data, content rules. Prints "ok" or the problems.
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { letters, plausible } from '../js/engine/text.js'
import { LESSONS } from '../data/curriculum.mjs'
import { readCorpus } from './corpus.mjs'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'); process.chdir(root)
const problems = [], bad = (m) => problems.push(m)
const walk = (d) => existsSync(d) ? readdirSync(d).flatMap((f) => { const p = path.join(d, f); return statSync(p).isDirectory() ? walk(p) : [p] }) : []
const code = [...walk('js'), ...walk('scripts'), ...walk('tests'), ...(existsSync('sw.js') ? ['sw.js'] : [])].filter((f) => /\.m?js$/.test(f))
for (const f of code) { const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' }); if (r.status) bad(`${f}: ${r.stderr.split('\n').slice(0, 5).join(' ')}`) }

const json = (n) => JSON.parse(readFileSync(`data/app/${n}.json`, 'utf8'))
const [L, lessons, words, sentences] = ['letters', 'lessons', 'words', 'sentences'].map(json)
const W = new Map(words.map((w) => [w.id, w]))
if (W.size !== words.length) bad('duplicate word ids')
const seen = new Set()
for (const l of lessons) {
  l.letters.forEach((c) => seen.add(c))
  if (!l.cards.length || !l.quiz.length || l.words.length < 4) bad(`lesson ${l.id}: too little content`)
  if (new Set(l.words).size !== l.words.length) bad(`lesson ${l.id}: repeated word`)
  for (const id of l.words) { const w = W.get(id); if (!w) bad(`lesson ${l.id}: unknown word ${id}`); else if (w.stage > l.n - 1) bad(`lesson ${l.id}: ${w.latin} uses untaught letters`) }
  for (const c of [l, ...l.cards]) if (c.title.includes('[[')) bad(`lesson ${l.id}: Arabic letters in the title "${c.title}"`) // titles are shown as plain text
  for (const q of l.quiz) if (new Set(q.options).size !== q.options.length || q.answer !== 0) bad(`lesson ${l.id}: quiz options`)
}
for (const l of L) if (!seen.has(l.ch)) bad(`letter ${l.ch} is never taught`)
if (seen.size !== L.length) bad('a lesson teaches a letter that has no description')
const spellings = new Set(JSON.parse(readFileSync('data/corrections.json', 'utf8')).spellings) // checked by hand
for (const w of words) if (w.pos !== 'PHRASE' && !spellings.has(w.arabic) && !plausible(w.latin, w.arabic)) bad(`word ${w.latin} = ${w.arabic}: spelling does not fit`)
for (const s of sentences) for (const t of s.tokens) if (!t.p && (!t.a || !t.l || (t.w && !W.has(t.w)))) bad(`sentence ${s.id}: broken token`)

// Every Ottoman word shown in a lesson text must occur in the corpus; the few others are listed with their source.
const ALLOWED = new Set(['لر', 'لا', 'دن', 'دم', 'مش', 'يور', 'سه', 'مق', 'مك', 'وب', 'در', 'دى', 'نك', 'ده', 'او', 'اي', 'كل', 'اول', 'ديغى', 'ديكى', 'هرق', 'هرك', 'هجق', 'هجك', 'ال', 'ان', 'است', 'انه', 'لرده', 'لاردا', 'لردن'])
const attested = new Set(readCorpus().flatMap((s) => s.tokens.filter((t) => t.arabic).flatMap((t) => [t.arabic, ...t.arabic.split(/\s/)])).map((a) => letters(a).join('')))
for (const l of LESSONS) {
  const texts = [...l.cards.flatMap((c) => [c.show || '', ...[...c.body.matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1])]), ...l.quiz.flatMap((q) => [q.q, ...q.options, q.why].flatMap((t) => [...t.matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1])))]
  for (const t of texts) for (const w of t.split(/[\sـ]+/)) { const a = letters(w).join(''); if (a.length > 1 && /[ء-ي]/.test(a) && !attested.has(a) && !ALLOWED.has(a)) bad(`lesson ${l.id}: "${a}" is not in the corpus`) }
}

// The user does not want green anywhere.
const hue = (r, g, b) => { const m = Math.max(r, g, b), n = Math.min(r, g, b), d = m - n; if (d < 18) return -1; return m === g ? 60 * (2 + (b - r) / d) : m === r ? (60 * ((g - b) / d) + 360) % 360 : 60 * (4 + (r - g) / d) }
for (const f of [...walk('css'), ...walk('js'), ...walk('icons'), 'index.html', 'manifest.webmanifest'].filter((f) => existsSync(f) && /\.(css|js|html|svg|webmanifest)$/.test(f))) {
  const t = readFileSync(f, 'utf8')
  for (const m of t.matchAll(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi)) { const x = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1]; const h = hue(...[0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16))); if (h >= 75 && h <= 175) bad(`${f}: green colour ${m[0]}`) }
  if (/:\s*(green|lime|teal|olive|seagreen)\b/i.test(t)) bad(`${f}: green colour name`)
}
// The service worker: its list must be complete, and its cache name must change with every change of a listed file.
{
  const sw = readFileSync('sw.js', 'utf8'), list = [...sw.match(/const FILES = \[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]).filter((f) => f !== './')
  for (const f of list) if (!existsSync(f)) bad(`sw.js: ${f} does not exist`)
  for (const f of [...walk('js'), ...walk('css'), ...walk('data/app'), ...walk('fonts').filter((f) => f.endsWith('.ttf'))].map((f) => f.replaceAll('\\', '/'))) if (!list.includes(f)) bad(`sw.js: ${f} is missing from FILES`)
  const hash = createHash('sha256')
  for (const f of ['sw.js', ...list].filter((f) => existsSync(f))) hash.update(f).update(/\.(ttf|png)$/.test(f) ? readFileSync(f) : readFileSync(f, 'utf8').replace(/\r/g, '').replace(/const CACHE = .*/, ''))
  const name = `matbu-${hash.digest('hex').slice(0, 10)}`, line = `const CACHE = '${name}'`
  if (!sw.includes(line)) { if (process.argv.includes('--stamp')) writeFileSync('sw.js', sw.replace(/const CACHE = '[^']*'/, line)); else bad('sw.js: files changed; run node scripts/check.mjs --stamp') }
}

const tests = existsSync('tests') ? walk('tests').filter((f) => f.endsWith('.test.mjs')) : []
const r = tests.length ? spawnSync(process.execPath, ['--test', ...tests], { encoding: 'utf8' }) : { status: 1, stdout: 'Error: no tests' }
if (r.status) bad(`tests failed:\n${r.stdout.split('\n').filter((x) => /not ok|✖|Error|expected|actual/.test(x)).slice(0, 30).join('\n')}`)
console.log(problems.length ? `${problems.slice(0, 60).join('\n')}\n${problems.length} problem(s)` : `ok: ${code.length} files, ${tests.length} test files, ${lessons.length} lessons, ${words.length} words, ${sentences.length} sentences`)
process.exit(problems.length ? 1 : 0)
