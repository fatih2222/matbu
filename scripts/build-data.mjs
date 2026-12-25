// Builds data/app/*.json from the corpus, the curriculum and the reading help. Run: node scripts/build-data.mjs
import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'node:fs'
import { readCorpus, fixes } from './corpus.mjs'
import { plausible, letters, normLatin } from '../js/engine/text.js'
import { LETTERS, LESSONS } from '../data/curriculum.mjs'
import { PASSAGES } from '../data/passages.mjs'

const read = (f) => { const u = new URL(`../data/${f}`, import.meta.url); return existsSync(u) ? JSON.parse(readFileSync(u, 'utf8')) : [] }
const glossary = new Map([1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((i) => read(`glossary/${i}.json`)).map((g) => [`${g.lemma}|${g.pos}`, g]))
// The corpus gives one word several parts of speech; share the meaning between them, but never with a verb.
const sameWord = new Map([...glossary.values()].filter((g) => g.pos !== 'VERB' && g.meaning).reverse().map((g) => [normLatin(g.lemma), g]))
const help = new Map(read('sentences/modern.json').map((s) => [s.id, s])) // modern Turkish, written by AI; { drop } leaves a broken sentence out
const corpus = readCorpus()
// Punctuation glued to a word by the corpus ("”le", "parlaklık,") is not part of its reading.
for (const s of corpus) for (const t of s.tokens) if (!t.punct) for (const k of ['latin', 'lemma']) if (t[k]) t[k] = t[k].replace(/[()“”"]/g, '').replace(/[,;.]+$/, '') || t[k]
// Hand-checked corrections. `readings`: the Arabic word is clear and the corpus' Latin is wrong (`feats` when its grammar changes too, `all` for every occurrence in the sentence). `spellings`: right, though the letter rules do not expect them. `misprints`: printed wrongly in the source, so never taught.
const idOf = (latin, arabic) => `${normLatin(latin).replace(/ /g, '_')}~${arabic}`
const corrections = read('corrections.json'), spellings = new Set(corrections.spellings), misprints = new Set(corrections.misprints)
const renamed = {} // old word id -> new one, so that saved cards follow a corrected reading
for (const c of corrections.readings) {
  let hits = corpus.find((s) => s.id === c.id)?.tokens.filter((t) => t.latin === c.corpus) || []
  if (hits.length > 1 && !c.all) hits = hits.filter((t) => !plausible(t.latin, t.arabic || ''))
  if (c.all ? !hits.length : hits.length !== 1) throw new Error(`corrections.json: ${c.id} ${c.corpus} matches ${hits.length} words`)
  for (const t of hits) if (t.arabic && normLatin(c.corpus) !== normLatin(c.latin)) renamed[idOf(c.corpus, t.arabic)] = idOf(c.latin, t.arabic)
  for (const t of hits) Object.assign(t, { latin: c.latin, lemma: c.lemma, pos: c.pos, ...(c.feats === undefined ? {} : { feats: c.feats }) })
}
const group = (c) => (c === 'ي' ? 'ى' : 'أإ'.includes(c) ? 'آ' : 'ؤء'.includes(c) ? 'ئ' : c === 'ة' ? 'ه' : 'گڭ'.includes(c) ? 'ك' : c)
const stageOf = new Map(LESSONS.flatMap((l, i) => l.letters.map((c) => [c, i])))
const lettersOf = (a) => [...new Set(letters(a).map(group))]
const stage = (a) => Math.max(...lettersOf(a).map((c) => stageOf.get(c) ?? 99))

// ---- words: one entry per spelling + reading
const words = new Map()
const lower = (t) => (t.pos === 'PROPN' ? t.latin : t.latin.toLocaleLowerCase('tr'))
let bad = 0, missing = 0
for (const s of corpus) for (const t of s.tokens) {
  if (t.punct) continue
  if (!t.arabic) { missing++; continue }
  const numberLost = /\d/.test(t.latin) && !/[\d٠-٩]/.test(t.arabic) // only the ending of "335'te" is in the Arabic text
  if (numberLost || misprints.has(t.arabic) || (!plausible(t.latin, t.arabic) && !spellings.has(t.arabic)) || stage(t.arabic) > 90) { t.bad = true; bad++; continue }
  const key = `${normLatin(t.latin)}|${t.arabic}`
  const w = words.get(key) || { latin: lower(t), arabic: t.arabic, lemma: t.lemma, pos: t.pos, count: 0, sid: s.id }
  w.count++; words.set(key, w); t.key = key
}
// Izafet phrases ("nazar-ı dikkat"): two neighbouring words, the first ending in -ı/-i, both spelled plausibly.
for (const s of corpus) s.tokens.forEach((t, i) => {
  const n = s.tokens[i + 1]
  if (!t.key || !n?.key || n.latin.includes(' ') || !/[^-]-y?[ıiuü]$/.test(t.latin) || n.latin.includes('-')) return
  const latin = `${lower(t)} ${lower(n)}`, arabic = `${t.arabic} ${n.arabic}`, key = `${normLatin(latin)}|${arabic}`
  const w = words.get(key) || { latin, arabic, lemma: latin, pos: 'PHRASE', count: 0, sid: s.id }
  w.count++; words.set(key, w)
})
const list = [...words.values()].sort((a, b) => b.count - a.count || a.latin.localeCompare(b.latin, 'tr') || (a.arabic < b.arabic ? -1 : 1))
// Lesson words a Turkish speaker may not know; only these show their meaning inside lessons.
const OLD = new Set('reva dûn nur evvel mühim devâm mehtab nihayet ziyade mümtaz menzûl jân teşkil efkâr fecir kabil gayet ulvî cemiyet iştigal ibaret mazhar asır tezahür muhafaza müessir zevât mensur mebzûl hasıl hazin âciz hasseten hürmet mahrum'.split(' '))
list.forEach((w) => {
  w.lemma = w.lemma.replace(/[;!”]/g, '')
  w.id = idOf(w.latin, w.arabic) // stable across rebuilds: saved progress refers to it
  w.stage = stage(w.arabic); w.letters = lettersOf(w.arabic)
  const g = glossary.get(`${w.lemma}|${w.pos}`) || (w.pos !== 'VERB' && sameWord.get(normLatin(w.lemma)))
  if (g?.meaning) { w.meaning = g.meaning; w.origin = g.origin; w.sure = g.confidence }
  if (w.pos === 'PHRASE' || OLD.has(w.lemma.toLocaleLowerCase('tr'))) w.old = true
})

// ---- lessons: example words from the corpus, only letters taught so far
// Readings that are right in their sentence but confusing on their own (French words, archaic or cut forms).
const SKIP = new Set(['de~دو', 'dö~دو', 'da~دا', 'reddi~رد', 'ti~تى', 'jân~ژان', 'an~ان', 'dûn~دون', 'olur~ولور', 'para~پارا', 'mavri~ماورى', 'mira~ميرا', 'rum~روم', 'hümayun~همايون', 'hüma-yun~همايون'])
const used = new Set()
const lessons = LESSONS.map((l, i) => {
  const p = l.pick || {}, fresh = new Set(l.letters)
  const fits = list.filter((w) => w.stage <= i && !SKIP.has(w.id) && w.pos !== 'PROPN' && (p.phrase ? w.pos === 'PHRASE' && letters(w.arabic).length <= 9 : !/\s/.test(w.arabic) && !/-y?[ıiuü]$/.test(w.latin)) && (!p.suffixed || w.lemma !== w.latin) && letters(w.arabic).length >= (p.min || 2) && letters(w.arabic).length <= (p.max || (p.phrase ? 9 : 8))
    && normLatin(w.latin).length >= (p.minLatin || 1) && (fresh.size ? w.letters.some((c) => fresh.has(c)) && !w.latin.includes('-') : true)
    && (!p.latin || new RegExp(p.latin).test(w.latin)) && (!p.arabic || new RegExp(p.arabic).test(w.arabic)) && (!p.pos || w.pos === p.pos) && w.count >= (p.minCount || 1))
  if (p.words) { // hand-picked by their Latin form; the most frequent spelling
    const picked = p.words.map((x) => list.find((w) => w.latin === x && w.stage <= i && (w.pos === 'PHRASE') === !!p.phrase && !/\s/.test(p.phrase ? '' : w.arabic)))
    p.words.forEach((x, k) => { if (!picked[k]?.meaning) throw new Error(`curriculum: ${l.id} needs "${x}" with a meaning`) })
    picked.forEach((w) => { w.old = true; used.add(w.id) })
    const { pick, ...rest } = l
    return { ...rest, n: i + 1, words: picked.map((w) => w.id) }
  }
  const chosen = []
  const take = (w) => { if (w && !chosen.includes(w) && !chosen.some((c) => c.latin === w.latin)) chosen.push(w) }
  for (const c of l.letters) fits.filter((w) => w.letters.includes(c) && !used.has(w.id)).slice(0, 3).forEach(take)
  for (const w of [...fits.filter((w) => !used.has(w.id)), ...fits]) if (chosen.length < 12) take(w)
  chosen.forEach((w) => used.add(w.id))
  chosen.sort((a, b) => letters(a.arabic).length - letters(b.arabic).length || b.count - a.count)
  const { pick, ...rest } = l
  return { ...rest, n: i + 1, words: chosen.map((w) => w.id) }
})

// ---- sentences for the reader
const sentences = corpus.map((s) => {
  const real = s.tokens.filter((t) => !t.punct)
  const doubtful = real.filter((t) => (t.bad && !misprints.has(t.arabic)) || !t.arabic).length
  const h = help.get(s.id)
  return { id: s.id, n: real.length, doubtful, stage: Math.max(0, ...real.filter((t) => t.key).map((t) => words.get(t.key).stage)),
    tokens: s.tokens.map((t) => t.punct ? { p: t.punct } : { l: t.latin, a: t.arabic, ...(t.key ? { w: words.get(t.key).id } : { bad: true }), ...(t.feats ? { f: t.feats } : {}) }),
    ...(h ? { modern: h.modern, same: h.same, sure: h.confidence } : {}) }
}).filter((s) => s.n >= 2 && s.tokens.every((t) => t.p || t.a) && s.doubtful / s.n <= 0.1 && !help.get(s.id)?.drop)
  .sort((a, b) => a.n - b.n || (a.id < b.id ? -1 : 1))

// ---- passages: runs of sentences from the reader
const byId = new Map(sentences.map((s) => [s.id, s]))
const passages = PASSAGES.map(({ ids, ...p }) => {
  const list = ids.flatMap((run) => { const [text, range] = run.split(':'), [a, b = a] = range.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => `${text}_${a + i}`) })
  for (const id of list) if (!byId.has(id)) throw new Error(`passages.mjs: ${p.id} needs ${id}, which is not in the reader`)
  const number = (id) => +id.split('_').at(-1)
  return { ...p, sentences: list, gaps: list.filter((id, i) => i && number(id) !== number(list[i - 1]) + 1), n: list.reduce((n, id) => n + byId.get(id).n, 0), stage: Math.max(...list.map((id) => byId.get(id).stage)) }
}).sort((a, b) => a.stage - b.stage || a.n - b.n)

mkdirSync(new URL('../data/app', import.meta.url), { recursive: true })
const put = (name, v) => writeFileSync(new URL(`../data/app/${name}.json`, import.meta.url), JSON.stringify(v))
put('letters', LETTERS); put('lessons', lessons); put('words', list.map(({ letters, ...w }) => w)); put('sentences', sentences); put('passages', passages)
const report = { tokens: corpus.flatMap((s) => s.tokens).filter((t) => !t.punct).length, missing, doubtful: bad, normalised: fixes, words: list.length, withMeaning: list.filter((w) => w.meaning).length, sentences: sentences.length, withModern: sentences.filter((s) => s.modern || s.same).length }
const ids = new Set(list.map((w) => w.id))
report.renamed = Object.fromEntries(Object.entries(renamed).filter(([a, b]) => !ids.has(a) && ids.has(b)))
put('report', report)
console.log(JSON.stringify({ ...report, renamed: Object.keys(report.renamed).length }))
if (process.argv.includes('--show')) for (const l of lessons) console.log(`${l.n} ${l.id}: ${l.words.map((id) => { const w = list.find((x) => x.id === id); return `${w.latin}=${w.arabic}` }).join('  ')}`)
