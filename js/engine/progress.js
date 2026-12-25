// What the learner knows and what to do next. `data` is what data.js returns, `state` is store.get().
import { due, isKnown, newCard, review } from './srs.js'
export const dayKey = (now) => { const d = new Date(now); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }

export const lessonDone = (state, id) => !!state.lessons[id]
export const nextLesson = (data, state) => data.lessons.find((l) => !lessonDone(state, l.id)) || null
/** Index of the last lesson of the finished run from the start; -1 at the beginning. */
export function reached(data, state) { let i = 0; while (i < data.lessons.length && lessonDone(state, data.lessons[i].id)) i++; return i - 1 }

/** Is this card's letter or word still in the app? A content update can drop a word; its saved card must not be counted. */
const exists = (data) => (id) => !!(id.startsWith('h:') ? data.letter(id.slice(2)) : data.word(id.slice(2)))
export const dueCards = (data, state, now) => due(state.cards, now).filter(exists(data))

/** Corrected readings give a word a new id (report.renamed, old -> new); its card moves along. True when something changed. */
export function moveCards(state, renamed = {}) {
  const moved = Object.entries(renamed).filter(([a]) => state.cards[`k:${a}`])
  for (const [a, b] of moved) { state.cards[`k:${b}`] ||= state.cards[`k:${a}`]; delete state.cards[`k:${a}`] }
  return moved.length > 0
}

/** The one clear next step for the home screen. */
export function nextStep(data, state, now) {
  const waiting = dueCards(data, state, now).length, lesson = nextLesson(data, state)
  if (waiting >= 12 || (waiting && !lesson)) return { kind: 'review', count: waiting, href: '#/tekrar' }
  if (lesson) return { kind: 'lesson', lesson, href: `#/ders/${lesson.id}` }
  const s = readingList(data, state).find((x) => !x.done)
  return s ? { kind: 'read', sentence: s.sentence, href: `#/oku/${s.sentence.id}` } : { kind: 'done', href: '#/oku' }
}

/** Records one answer for a letter or word card. */
export function answer(draft, cardId, grade, now) {
  draft.cards[cardId] = review(draft.cards[cardId] || newCard(now), grade, now)
  draft.days[dayKey(now)] = (draft.days[dayKey(now)] || 0) + 1
}
/** Finishing a lesson adds its letters and words to the repetition. */
export function finishLesson(draft, data, id, now) {
  const l = data.lesson(id)
  draft.lessons[id] ||= now
  for (const c of [...l.letters.map((x) => `h:${x}`), ...l.words.map((x) => `k:${x}`)]) draft.cards[c] ||= { ...newCard(now), due: now + 10 * 60e3 }
}
export const markKnown = (draft, wordId, now) => { draft.cards[`k:${wordId}`] = { box: 3, due: now + 7 * 86400e3, seen: 1, wrong: 0, last: now } }
export const addWord = (draft, wordId, now) => { draft.cards[`k:${wordId}`] ||= newCard(now) }

/** 0 easy .. 100 hard, for this learner: untaught letters weigh most, then unknown words, then length. */
export function difficulty(data, state, sentence) {
  const r = reached(data, state), real = sentence.tokens.filter((t) => !t.p)
  let sum = 0
  for (const t of real) { const w = t.w && data.word(t.w); sum += !w ? 1 : w.stage > r ? 1 : isKnown(state.cards[`k:${w.id}`]) ? 0 : state.cards[`k:${w.id}`] ? 0.25 : w.count >= 10 ? 0.35 : 0.55 }
  return Math.round(80 * sum / real.length + Math.min(20, real.length * 0.7))
}
/** All sentences for the reader: readable ones (every letter taught) first, easiest first. */
export function readingList(data, state) {
  const r = reached(data, state)
  return data.sentences.map((s) => ({ sentence: s, readable: s.stage <= r, done: !!state.read[s.id], difficulty: difficulty(data, state, s) }))
    .sort((a, b) => b.readable - a.readable || a.difficulty - b.difficulty || a.sentence.n - b.sentence.n)
}
/** Passages share state.read with the sentences, under their own prefix. */
export const passageKey = (id) => `parca:${id}`
export function passageList(data, state) {
  const r = reached(data, state)
  return data.passages.map((p) => ({ passage: p, readable: p.stage <= r, done: !!state.read[passageKey(p.id)] }))
}
export function stats(data, state, now) {
  let streak = 0
  const at = new Date(now), key = (back) => dayKey(new Date(at.getFullYear(), at.getMonth(), at.getDate() - back, 12)) // a day is not always 24 hours
  for (let d = state.days[key(0)] ? 0 : 1; state.days[key(d)]; d++) streak++
  const ids = Object.keys(state.cards).filter(exists(data))
  return { lessons: Object.keys(state.lessons).filter((id) => data.lesson(id)).length, lessonsTotal: data.lessons.length, letters: ids.filter((i) => i.startsWith('h:')).length, lettersTotal: data.letters.length,
    words: ids.filter((i) => i.startsWith('k:')).length, wordsKnown: ids.filter((i) => i.startsWith('k:') && isKnown(state.cards[i])).length, sentences: Object.keys(state.read).filter((id) => data.sentence(id)).length, passages: data.passages.filter((p) => state.read[passageKey(p.id)]).length, due: dueCards(data, state, now).length, today: state.days[dayKey(now)] || 0, streak }
}
