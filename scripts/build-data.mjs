// Builds data/app/*.json from the corpus, the curriculum and the reading help. Run: node scripts/build-data.mjs
import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'node:fs'
import { readCorpus, fixes } from './corpus.mjs'
import { plausible, letters, normLatin } from '../js/engine/text.js'
import { LESSONS } from '../data/curriculum.mjs'
import { PASSAGES } from '../data/passages.mjs'

const read = (f) => { const u = new URL(`../data/${f}`, import.meta.url); return existsSync(u) ? JSON.parse(readFileSync(u, 'utf8')) : [] }
const glossary = new Map([1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((i) => read(`glossary/${i}.json`)).map((g) => [`${g.lemma}|${g.pos}`, g]))
// The corpus gives one word several parts of speech; share the meaning between them, but never with a verb.
const sameWord = new Map([...glossary.values()].filter((g) => g.pos !== 'VERB' && g.meaning).reverse().map((g) => [normLatin(g.lemma), g]))
const help = new Map(read('sentences/modern.json').map((s) => [s.id, s])) // modern Turkish, written by AI; { drop } leaves a broken sentence out
const corpus = readCorpus()
// Punctuation glued to a word by the corpus ("”le", "parlaklık,") is not part of its reading.
for (const s of corpus) for (const t of s.tokens) if (!t.punct) for (const k of ['latin', 'lemma']) if (t[k]) t[k] = t[k].replace(/[()“”"]/g, '').replace(/[,;.]+$/, '') || t[k]
// Hand-checked corrections. `readings`: the Arabic word is clear and the corpus' Latin is wrong (`all` for every occurrence in the sentence; `join`: the print writes it as one word with the next, which the corpus repeats; \u00a0 keeps the reading one word). `words`: a word id whose dictionary form or part of speech is wrong everywhere. `spellings`: right, though the letter rules do not expect them. `misprints`: printed wrongly in the source, so never taught; a spelling, or a word id when the same letters are right for another word.
const idOf = (latin, arabic) => `${normLatin(latin).replace(/ /g, '_')}~${arabic}`
const corrections = read('corrections.json'), spellings = new Set(corrections.spellings), misprints = new Set(corrections.misprints)
const misprinted = (t) => misprints.has(t.arabic) || misprints.has(idOf(t.latin, t.arabic))
const renamed = {} // old word id -> new one, so that saved cards follow a corrected reading or spelling
for (const s of corpus) for (const t of s.tokens) if (t.arabic) t.ids = [[t.latin, t.split || t.arabic]] // what the word was called before the corrections
for (const c of corrections.readings) {
  let hits = corpus.find((s) => s.id === c.id)?.tokens.filter((t) => t.latin === c.corpus) || []
  if (hits.length > 1 && !c.all) hits = hits.filter((t) => !plausible(t.latin, t.arabic || ''))
  if (c.all ? !hits.length : hits.length !== 1) throw new Error(`corrections.json: ${c.id} ${c.corpus} matches ${hits.length} words`)
  for (const t of hits) { Object.assign(t, { latin: c.latin, lemma: c.lemma, pos: c.pos }); t.ids?.push([c.latin, t.split || t.arabic]) }
  if (c.join) { const s = corpus.find((x) => x.id === c.id), i = s.tokens.indexOf(hits[0]); if (s.tokens[i + 1].arabic !== hits[0].arabic) throw new Error(`corrections.json: ${c.id} ${c.corpus} is not repeated`); s.tokens.splice(i + 1, 1) }
}
for (const [id, fix] of Object.entries(corrections.words)) {
  const hits = corpus.flatMap((s) => s.tokens).filter((t) => t.arabic && idOf(t.latin, t.arabic) === id)
  if (!hits.length) throw new Error(`corrections.json: no word ${id}`)
  for (const t of hits) Object.assign(t, fix)
}
const group = (c) => (c === 'ي' ? 'ى' : 'أإ'.includes(c) ? 'آ' : 'ؤء'.includes(c) ? 'ئ' : c === 'ة' ? 'ه' : 'گڭ'.includes(c) ? 'ك' : c)
const OTTOMAN = new Set('ادروهنبىلمكتپزژسشجچحخقفعغصضطظثذئآ')
const knownScript = (a) => letters(a).every((c) => OTTOMAN.has(group(c)))

// ---- words: one entry per spelling + reading
const words = new Map()
const lower = (t) => (t.pos === 'PROPN' ? t.latin : t.latin.toLocaleLowerCase('tr'))
let bad = 0, missing = 0
for (const s of corpus) for (const t of s.tokens) {
  if (t.punct) continue
  if (!t.arabic) { missing++; continue }
  const numberLost = /\d/.test(t.latin) && !/[\d٠-٩]/.test(t.arabic) // only the ending of "335'te" is in the Arabic text
  if (numberLost || misprinted(t) || (!plausible(t.latin, t.arabic) && !spellings.has(t.arabic)) || !knownScript(t.arabic)) { t.bad = true; bad++; continue }
  const key = `${normLatin(t.latin)}|${t.arabic}`
  const w = words.get(key) || { latin: lower(t), arabic: t.arabic, lemma: t.lemma, pos: t.pos, count: 0 }
  w.count++; words.set(key, w); t.key = key
  for (const [l, a] of t.ids) renamed[idOf(l, a)] = idOf(t.latin, t.arabic)
}
// Izafet phrases ("nazar-ı dikkat"): two neighbouring words, the first ending in -ı/-i, both spelled plausibly.
for (const s of corpus) s.tokens.forEach((t, i) => {
  const n = s.tokens[i + 1]
  if (!t.key || !n?.key || /\s/.test(n.latin) || !/[^-]-y?[ıiuü]$/.test(t.latin) || n.latin.includes('-')) return
  const latin = `${lower(t)} ${lower(n)}`, arabic = `${t.arabic} ${n.arabic}`, key = `${normLatin(latin)}|${arabic}`
  const w = words.get(key) || { latin, arabic, lemma: latin, pos: 'PHRASE', count: 0 }
  w.count++; words.set(key, w)
  for (const [l, a] of t.ids) for (const [m, b] of n.ids) renamed[idOf(`${l} ${m}`, `${a} ${b}`)] = idOf(latin, arabic)
})
const lessonWords = new Set(LESSONS.filter((l) => l.meanings).flatMap((l) => l.pick.words))
const list = [...words.values()].sort((a, b) => b.count - a.count || a.latin.localeCompare(b.latin, 'tr') || (a.arabic < b.arabic ? -1 : 1))
// Judged by hand, by dictionary form: `old` words are asked for their meaning, `bookish` ones only show it; everyday Turkish gets none.
const judged = read('old-words.json'), forms = new Map([['bookish', judged.bookish], ['old', judged.old]].flatMap(([k, l]) => l.map((x) => [normLatin(x), k])))
list.forEach((w) => {
  w.lemma = w.lemma.replace(/[;!”]/g, '')
  w.id = idOf(w.latin, w.arabic) // stable across rebuilds: saved progress refers to it
  const g = glossary.get(`${w.lemma}|${w.pos}`) || (w.pos !== 'VERB' && sameWord.get(normLatin(w.lemma)))
  const kind = w.pos === 'PHRASE' ? 'old' : w.pos === 'PROPN' ? 'name' : forms.get(normLatin(w.lemma))
  if (g?.meaning && (kind || lessonWords.has(w.latin))) { w.meaning = g.meaning; w.sure = g.confidence }
  if (g?.origin === 'tr') w.origin = 'tr' // mytext.js: Turkish words take suffixes differently from borrowed ones
  if (kind === 'old') w.old = true
})

// ---- lessons: example words from the corpus, frequent first, no word twice
// Readings that are right in their sentence but confusing on their own (French words, archaic or cut forms).
const SKIP = new Set(['de~دو', 'dö~دو', 'da~دا', 'reddi~رد', 'ti~تى', 'jân~ژان', 'an~ان', 'dûn~دون', 'olur~ولور', 'para~پارا', 'mavri~ماورى', 'mira~ميرا', 'rum~روم', 'hümayun~همايون', 'hüma-yun~همايون'])
const handPicked = new Map()
const reserved = new Set()
for (const l of LESSONS) {
  const p = l.pick || {}
  if (!p.words) continue
  const picked = p.words.map((x) => list.find((w) => w.latin === x && (w.pos === 'PHRASE') === !!p.phrase && !/\s/.test(p.phrase ? '' : w.arabic)))
  p.words.forEach((x, k) => { if (!picked[k] || ((l.meanings || p.phrase) && !picked[k].meaning)) throw new Error(`curriculum: ${l.id} needs "${x}"${l.meanings || p.phrase ? ' with a meaning' : ''}`) })
  picked.forEach((w) => { if (l.meanings) w.old = true; reserved.add(w.id) })
  handPicked.set(l.id, picked)
}
const used = new Set(reserved)
const lessons = LESSONS.map((l, i) => {
  const { pick: p = {}, ...rest } = l
  if (handPicked.has(l.id)) return { ...rest, n: i + 1, words: handPicked.get(l.id).map((w) => w.id) }
  const fits = list.filter((w) => !SKIP.has(w.id) && !used.has(w.id) && w.pos !== 'PROPN' && (p.phrase ? w.pos === 'PHRASE' && letters(w.arabic).length <= 9 : !/\s/.test(w.arabic) && !/-y?[ıiuü]$/.test(w.latin)) && (!p.suffixed || w.lemma !== w.latin) && letters(w.arabic).length >= (p.min || 2) && letters(w.arabic).length <= (p.max || (p.phrase ? 9 : 8))
    && normLatin(w.latin).length >= (p.minLatin || 1)
    && (!p.latin || new RegExp(p.latin).test(w.latin)) && (!p.arabic || new RegExp(p.arabic).test(w.arabic)) && (!p.pos || w.pos === p.pos) && (!p.notPos || w.pos !== p.notPos) && w.count >= (p.minCount || 1))
  const chosen = []
  for (const w of fits) if (chosen.length < 12 && !chosen.some((c) => c.latin === w.latin || c.arabic === w.arabic)) chosen.push(w)
  chosen.forEach((w) => used.add(w.id))
  chosen.sort((a, b) => b.count - a.count || letters(a.arabic).length - letters(b.arabic).length)
  return { ...rest, n: i + 1, words: chosen.map((w) => w.id) }
})

// ---- sentences for the reader
const sentences = corpus.map((s) => {
  const real = s.tokens.filter((t) => !t.punct)
  const doubtful = real.filter((t) => (t.bad && !misprinted(t)) || !t.arabic).length
  const h = help.get(s.id)
  return { id: s.id, n: real.length, doubtful,
    tokens: s.tokens.map((t) => t.punct ? { p: t.punct } : { l: t.latin, a: t.arabic, ...(t.key ? { w: words.get(t.key).id } : { bad: true }) }),
    ...(h ? { modern: h.modern, same: h.same, sure: h.confidence } : {}) }
}).filter((s) => s.n >= 2 && s.tokens.every((t) => t.p || t.a) && s.doubtful / s.n <= 0.1 && !help.get(s.id)?.drop)
  .sort((a, b) => a.n - b.n || (a.id < b.id ? -1 : 1))

// ---- passages: runs of sentences from the reader, easiest first
const byId = new Map(sentences.map((s) => [s.id, s])), W = new Map(list.map((w) => [w.id, w]))
const passageEase = (ids) => {
  const real = ids.flatMap((id) => byId.get(id).tokens.filter((t) => !t.p))
  const sum = real.reduce((n, t) => { const w = t.w && W.get(t.w); return n + (!w ? 1 : w.count >= 10 ? 0.35 : w.count >= 3 ? 0.6 : 0.85) }, 0)
  return Math.round(80 * sum / real.length + Math.min(20, real.length * 0.25))
}
const passages = PASSAGES.map(({ ids, ...p }) => {
  const sids = ids.flatMap((run) => { const [text, range] = run.split(':'), [a, b = a] = range.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => `${text}_${a + i}`) })
  for (const id of sids) if (!byId.has(id)) throw new Error(`passages.mjs: ${p.id} needs ${id}, which is not in the reader`)
  const number = (id) => +id.split('_').at(-1)
  return { ...p, sentences: sids, gaps: sids.filter((id, i) => i && number(id) !== number(sids[i - 1]) + 1), n: sids.reduce((n, id) => n + byId.get(id).n, 0), difficulty: passageEase(sids) }
}).sort((a, b) => a.difficulty - b.difficulty || a.n - b.n)

mkdirSync(new URL('../data/app', import.meta.url), { recursive: true })
const put = (name, v) => writeFileSync(new URL(`../data/app/${name}.json`, import.meta.url), JSON.stringify(v))
put('lessons', lessons); put('words', list); put('sentences', sentences); put('passages', passages)
const report = { tokens: corpus.flatMap((s) => s.tokens).filter((t) => !t.punct).length, missing, doubtful: bad, normalised: fixes, words: list.length, withMeaning: list.filter((w) => w.meaning).length, sentences: sentences.length, withModern: sentences.filter((s) => s.modern || s.same).length }
const ids = new Set(list.map((w) => w.id))
// A card on a misprint moves to the same word in its right spelling.
for (const m of misprints) if (m.includes('~')) { const l = m.split('~')[0], w = list.find((x) => x.pos !== 'PHRASE' && x.id.split('~')[0] === l); if (w) renamed[m] = w.id }
report.renamed = Object.fromEntries(Object.entries(renamed).filter(([a, b]) => !ids.has(a) && ids.has(b)))
put('report', report)
console.log(JSON.stringify({ ...report, renamed: Object.keys(report.renamed).length }))
if (process.argv.includes('--show')) for (const l of lessons) console.log(`${l.n} ${l.id}: ${l.words.map((id) => { const w = list.find((x) => x.id === id); return `${w.latin}=${w.arabic}` }).join('  ')}`)
