// Builds exercises. Kinds (all have id, kind, card = repetition card id or null):
//   sound  { letter, shape, options[], answer }  a letter in one of its shapes -> its name
//   glyph  { letter, options[], answer }         a letter name -> pick the letter among look-alikes
//   read   { word, options[], answer }           Arabic word -> pick the Latin reading
//   spell  { word, options[], answer }           Latin word -> pick the Arabic spelling
//   type   { word, answer }                      Arabic word -> type the reading
//   build  { word, tiles[], answer[] }           Latin word -> put the letters in order (right to left)
//   quiz   { q, options[], answer, why }         a question about the lesson's rule
import { compareReading, letters, normLatin, plausible } from './text.js'
import { due } from './srs.js'

const FAMILIES = ['بپتنىث', 'جچحخ', 'درزژوذ', 'سش', 'صضطظ', 'عغ', 'فقو', 'كل', 'اآل', 'هم', 'ئى']
export const seeded = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
export function shuffle(list, rng) { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

/** The four shapes of a letter as display strings; U+200D keeps the joined form when it stands alone. */
export function shapes(letter) {
  const Z = '\u200d', c = letter.ch, mid = c === 'ى' ? 'ي' : c
  return letter.joins ? { alone: c, first: mid + Z, middle: Z + mid + Z, last: Z + c } : { alone: c, last: Z + c }
}
const taught = (data, upto) => data.lessons.slice(0, upto + 1).flatMap((l) => l.letters)

function letterOptions(data, ch, upto, rng) {
  const known = taught(data, upto), family = FAMILIES.filter((f) => f.includes(ch)).join('')
  const near = known.filter((c) => c !== ch && family.includes(c)), rest = known.filter((c) => c !== ch && !family.includes(c))
  return shuffle([ch, ...[...shuffle(near, rng), ...shuffle(rest, rng)].slice(0, 3)], rng)
}
/** How alike two words look: shared letters and length. */
const alike = (a, b) => { const x = letters(a), y = letters(b); return x.filter((c) => y.includes(c)).length * 2 - Math.abs(x.length - y.length) * 2 + (x[0] === y[0] ? 2 : 0) + (x.at(-1) === y.at(-1) ? 2 : 0) }
function wordOptions(data, w, upto, rng, bySpelling) {
  const phrase = w.pos === 'PHRASE'
  const pool = data.words.filter((x) => x.stage <= upto && (x.pos === 'PHRASE') === phrase && x.pos !== 'PROPN' && x.arabic !== w.arabic && normLatin(x.latin) !== normLatin(w.latin) && (phrase || x.count > 1 || data.words.length < 500)
    && (bySpelling ? !data.readings(x.arabic).has(w.latin) : !data.readings(w.arabic).has(x.latin)))
  // A wrong option must really be wrong: skip words whose reading would also fit the spelling asked about.
  const alsoRight = (x) => bySpelling ? plausible(w.latin, x.arabic) : plausible(x.latin, w.arabic)
  const best = []
  for (const [, x] of pool.map((x) => [alike(x.arabic, w.arabic) + rng() * 2, x]).sort((a, b) => b[0] - a[0])) { if (best.length === 8) break; if (!alsoRight(x)) best.push(x) }
  const out = [], seen = new Set()
  for (const x of shuffle(best, rng)) { const k = bySpelling ? x.arabic : normLatin(x.latin); if (!seen.has(k) && out.length < 3) { seen.add(k); out.push(x) } }
  return shuffle([w, ...out], rng)
}

let serial = 0
const ex = (kind, card, rest) => ({ id: `e${++serial}`, kind, card, ...rest })
export function letterExercise(data, ch, upto, rng, kind) {
  const l = data.letter(ch), options = letterOptions(data, ch, upto, rng)
  if (kind === 'glyph') return ex('glyph', `h:${ch}`, { letter: ch, options, answer: ch })
  const forms = Object.values(shapes(l))
  return ex('sound', `h:${ch}`, { letter: ch, shape: forms[Math.floor(rng() * forms.length)], options, answer: ch })
}
export function wordExercise(data, id, upto, rng, kind) {
  const w = data.word(id), card = `k:${id}`
  if (kind === 'type') return ex('type', card, { word: id, answer: w.latin })
  if (kind === 'build' && w.pos !== 'PHRASE') { const a = letters(w.arabic); if (a.length > 1 && a.length < 8) return ex('build', card, { word: id, tiles: shuffle(a.map((ch, i) => ({ key: i, ch })), rng), answer: a }) }
  if (kind === 'spell') return ex('spell', card, { word: id, options: wordOptions(data, w, upto, rng, true).map((x) => x.arabic), answer: w.arabic })
  return ex('read', card, { word: id, options: wordOptions(data, w, upto, rng, false).map((x) => x.latin), answer: w.latin })
}
/** What does it mean? Asked for old words only; null when the meaning is unknown or uncertain. Shown as a quiz, counted on the word's card. */
export function meaningExercise(data, id, rng) {
  const w = data.word(id), asked = shortMeaning(w)
  if (!asked) return null
  const out = [], mates = data.lessons.find((l) => l.meanings && l.words.includes(id))?.words.map((x) => data.word(x)) || [] // same pattern, so the shape gives nothing away
  for (const x of [...shuffle(mates, rng), ...shuffle(data.words.filter((x) => x.old && x.pos !== 'PROPN' && (x.pos === 'PHRASE') === (w.pos === 'PHRASE')), rng)]) {
    const m = shortMeaning(x)
    if (m && ![w, ...out].some((o) => sharesStem(m, shortMeaning(o)))) out.push(x)
    if (out.length === 2) break
  }
  return out.length < 2 ? null : ex('quiz', `k:${id}`, { q: `[[${w.arabic}]] “${w.latin}” ne demektir?`, options: shuffle([asked, ...out.map(shortMeaning)], rng), answer: asked, why: `“${w.latin}”: ${w.meaning}.` })
}
/** The first sense, without remarks in brackets. */
const shortMeaning = (w) => w.meaning && w.sure !== 'low' ? w.meaning.replace(/\s*\(.*?\)/g, '').split(';')[0].trim() : ''
/** Two meanings with a common word ("bakış", "bakışlar") could both be right. */
const sharesStem = (a, b) => { const s = (t) => normLatin(t).replace(/ç/g, 'c').split(' ').filter((x) => x.length > 2).map((x) => x.slice(0, 3)); return s(a).some((x) => s(b).includes(x)) }
export const quizExercise = (q, rng) => ex('quiz', null, { q: q.q, options: shuffle(q.options, rng), answer: q.options[q.answer], why: q.why })

/** The exercises of one lesson, easy to hard, 12-20 of them. */
export function lessonSession(data, lessonId, rng) {
  const l = data.lesson(lessonId), upto = l.n - 1, w = l.words, out = []
  for (const c of l.letters) out.push(letterExercise(data, c, upto, rng, 'sound'))
  for (const c of shuffle(l.letters, rng)) out.push(letterExercise(data, c, upto, rng, 'glyph'))
  w.slice(0, 5).forEach((id) => out.push(wordExercise(data, id, upto, rng, 'read')))
  l.quiz.forEach((q) => out.push(quizExercise(q, rng)))
  w.slice(5, 9).forEach((id, i) => out.push(wordExercise(data, id, upto, rng, i % 2 ? 'spell' : 'read')))
  shuffle(w.slice(0, 7), rng).slice(0, 2).forEach((id) => out.push(wordExercise(data, id, upto, rng, 'build')))
  if (l.meanings) shuffle(w, rng).slice(0, 5).forEach((id) => { const e = meaningExercise(data, id, rng); if (e) out.push(e) })
  shuffle(w, rng).slice(0, l.meanings ? 2 : 3).forEach((id) => out.push(wordExercise(data, id, upto, rng, 'type')))
  return out
}
/** Due cards, at most `max`; the stronger the card, the harder the exercise. */
export function reviewSession(data, state, now, rng, max = 20) {
  const upto = Math.max(0, ...data.lessons.filter((l) => state.lessons[l.id]).map((l) => l.n - 1))
  return due(state.cards, now).filter((id) => id.startsWith('h:') ? data.letter(id.slice(2)) : data.word(id.slice(2))).slice(0, max).map((id) => {
    const box = state.cards[id].box, key = id.slice(2)
    if (id.startsWith('h:')) return letterExercise(data, key, upto, rng, box % 2 ? 'glyph' : 'sound')
    const w = data.word(key)
    return (box === 2 && w.old && meaningExercise(data, key, rng)) || wordExercise(data, key, Math.max(upto, w.stage), rng, box === 0 ? 'read' : box === 1 ? 'spell' : box === 2 ? 'build' : 'type')
  })
}
/** 'right' | 'near' | 'wrong'. given: an option, typed text, or the list of letters for build. */
export function check(exercise, given, data) {
  if (exercise.kind === 'type' || exercise.kind === 'gap') {
    const all = [exercise.answer, ...data.readings(data.word(exercise.word).arabic)].map((a) => compareReading(given, a))
    return all.includes('right') ? 'right' : all.includes('near') ? 'near' : 'wrong'
  }
  if (exercise.kind === 'build') return given.join('') === exercise.answer.join('') ? 'right' : 'wrong'
  return given === exercise.answer ? 'right' : 'wrong'
}
