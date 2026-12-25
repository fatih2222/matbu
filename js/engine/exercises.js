// Builds exercises. Kinds (all have id, kind, card = repetition card id or null):
//   read   { word, options[], answer }           Arabic word -> pick the Latin reading
//   spell  { word, options[], answer }           Latin word -> pick the Arabic spelling
//   type   { word, answer }                      Arabic word -> type the reading
//   quiz   { q, options[], answer, why }         a question about a rule, meaning, or number
import { compareReading, letters, normLatin, plausible } from './text.js'
import { dueCards } from './progress.js'
import { lookDistance } from './lines.js'

export const seeded = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
export function shuffle(list, rng) { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

const poolCache = new WeakMap()
function wordPool(data) {
  if (poolCache.has(data)) return poolCache.get(data)
  const list = data.words.filter((x) => x.pos !== 'PROPN').map((x) => {
    const ls = letters(x.arabic)
    return { w: x, ls, key: ls.join(''), norm: normLatin(x.latin), phrase: x.pos === 'PHRASE' }
  })
  poolCache.set(data, list)
  return list
}

/** Lower score means more alike in print: visual edit distance, length, shared beginning and ending. */
const printScore = (a, aLs, b, bLs) =>
  lookDistance(a, b) + Math.abs(aLs.length - bLs.length) * 0.4 - (aLs[0] === bLs[0] ? 0.5 : 0) - (aLs.at(-1) === bLs.at(-1) ? 0.5 : 0)

function wordOptions(data, w, rng, bySpelling) {
  const phrase = w.pos === 'PHRASE', wLs = letters(w.arabic), wKey = wLs.join(''), wNorm = normLatin(w.latin)
  const wReadings = [...data.readings(w.arabic)]
  const all = wordPool(data).filter((c) => c.phrase === phrase && c.key !== wKey && c.norm !== wNorm && compareReading(c.w.latin, w.latin) === 'wrong')
  // A wrong option must really be wrong: skip words whose reading fits the spelling asked about or another spelling of the same reading.
  const alsoRight = (c) => bySpelling
    ? plausible(w.latin, c.w.arabic) || [...data.readings(c.w.arabic)].some((r) => compareReading(w.latin, r) !== 'wrong')
    : plausible(c.w.latin, w.arabic) || wReadings.some((r) => compareReading(c.w.latin, r) !== 'wrong')
  const pickFrom = (candidates, best, floor) => {
    const scored = candidates.map((c) => [printScore(c.w.arabic, c.ls, w.arabic, wLs) + (c.w.count > 1 ? 0 : 0.15) + rng() * 0.25, c]).sort((a, b) => a[0] - b[0])
    for (const [score, c] of scored) {
      if (best.length >= 6 || (best.length >= 3 && floor !== null && score > floor + 1)) break
      if (alsoRight(c)) continue
      if (best.some((o) => o.key === c.key || compareReading(o.w.latin, c.w.latin) !== 'wrong')) continue
      if (floor === null) floor = score
      best.push(c)
    }
    return floor
  }
  const best = []
  const near = phrase ? all : all.filter((c) => Math.abs(c.ls.length - wLs.length) <= 2)
  const floor = pickFrom(near, best, null)
  if (best.length < 3 && near.length < all.length) pickFrom(all.filter((c) => Math.abs(c.ls.length - wLs.length) > 2), best, floor)
  return shuffle([w, ...shuffle(best, rng).slice(0, 3).map((c) => c.w)], rng)
}

let serial = 0
const ex = (kind, card, rest) => ({ id: `e${++serial}`, kind, card, ...rest })
export function wordExercise(data, id, rng, kind) {
  const w = data.word(id), card = `k:${id}`
  if (kind === 'type') return ex('type', card, { word: id, answer: w.latin })
  if (kind === 'spell') return ex('spell', card, { word: id, options: wordOptions(data, w, rng, true).map((x) => x.arabic), answer: w.arabic })
  return ex('read', card, { word: id, options: wordOptions(data, w, rng, false).map((x) => x.latin), answer: w.latin })
}
/** What does it mean? Asked for old words only; null when the meaning is unknown or uncertain. Shown as a quiz, counted on the word's card. */
export function meaningExercise(data, id, rng) {
  const w = data.word(id), asked = shortMeaning(w)
  if (!asked) return null
  const out = [], mates = data.lessons.find((l) => l.meanings && l.words.includes(id))?.words.map((x) => data.word(x)).filter(Boolean) || [] // same pattern, so the shape gives nothing away
  for (const x of [...shuffle(mates, rng), ...shuffle(data.words.filter((x) => x.old && x.meaning && x.pos !== 'PROPN' && (x.pos === 'PHRASE') === (w.pos === 'PHRASE')), rng)]) {
    const m = shortMeaning(x)
    if (m && ![w, ...out].some((o) => sharesStem(m, shortMeaning(o)))) out.push(x)
    if (out.length === 2) break
  }
  return out.length < 2 ? null : ex('quiz', `k:${id}`, { q: `[[${w.arabic}]] “${w.latin}” ne demektir?`, options: shuffle([asked, ...out.map(shortMeaning)], rng), answer: asked, why: `“${w.latin}”: ${w.meaning}.` })
}
/** The first sense, without remarks in brackets. */
const shortMeaning = (w) => w?.meaning && w.sure !== 'low' ? w.meaning.replace(/\s*\(.*?\)/g, '').split(';')[0].trim() : ''
/** Two meanings with a common word ("bakış", "bakışlar") could both be right. */
const sharesStem = (a, b) => {
  if (normLatin(a) === normLatin(b)) return true
  const s = (t) => normLatin(t).replace(/ç/g, 'c').split(' ').filter((x) => x.length > 2).map((x) => x.slice(0, 3))
  return s(a).some((x) => s(b).includes(x))
}
export const quizExercise = (q, rng) => ex('quiz', null, { q: q.q, options: shuffle(q.options, rng), answer: q.options[q.answer], why: q.why })

/** The exercises of one lesson, easy to hard, 12-18 of them. */
export function lessonSession(data, lessonId, rng) {
  const l = data.lesson(lessonId), w = l.words, out = []
  w.slice(0, 5).forEach((id) => out.push(wordExercise(data, id, rng, 'read')))
  l.quiz.forEach((q) => out.push(quizExercise(q, rng)))
  w.slice(5, 9).forEach((id, i) => out.push(wordExercise(data, id, rng, i % 2 ? 'spell' : 'read')))
  if (l.meanings) shuffle(w, rng).slice(0, 5).forEach((id) => { const e = meaningExercise(data, id, rng); if (e) out.push(e) })
  shuffle(w, rng).slice(0, l.meanings ? 2 : 3).forEach((id) => out.push(wordExercise(data, id, rng, 'type')))
  return out
}
/** Due word cards, at most `max`; the stronger the card, the harder the exercise. Letter cards are ignored. */
export function reviewSession(data, state, now, rng, max = 20) {
  return dueCards(data, state, now).slice(0, max).map((id) => {
    const box = state.cards[id].box, key = id.slice(2), w = data.word(key)
    return (box === 2 && w.old && meaningExercise(data, key, rng)) || wordExercise(data, key, rng, box === 0 ? 'read' : box === 1 ? 'spell' : 'type')
  })
}
/** 'right' | 'near' | 'wrong'. given: an option or typed text. */
export function check(exercise, given, data) {
  if (exercise.kind === 'type' || exercise.kind === 'gap') {
    const all = [exercise.answer, ...data.readings(data.word(exercise.word).arabic)].map((a) => compareReading(given, a))
    return all.includes('right') ? 'right' : all.includes('near') ? 'near' : 'wrong'
  }
  return given === exercise.answer ? 'right' : 'wrong'
}
