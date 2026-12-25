// What the learner knows and what to read next. `data` is what data.js returns, `state` is store.get().
import { NEVER, due, isKnown, newCard, review } from './srs.js'
export const dayKey = (now) => { const d = new Date(now); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }

export const lessonDone = (state, id) => !!state.lessons[id]
export const nextLesson = (data, state) => data.lessons.find((l) => !lessonDone(state, l.id)) || null

/** Is this a word card whose word is still in the app? Letter cards and removed words are ignored. */
const exists = (data) => (id) => id.startsWith('k:') && !!data.word(id.slice(2))
const worthRepeating = (w) => !!w && (!!w.old || w.pos === 'PHRASE')
/** Everyday words dumped into saved progress by an older finishLesson and never reviewed need not be asked again. */
const staleLessonCard = (data, state, id) => {
  const c = state.cards[id]
  if (!c || c.seen > 0 || c.wrong > 0 || worthRepeating(data.word(id.slice(2)))) return false
  return Object.values(state.lessons).some((t) => c.due === t + 10 * 60e3)
}
export const dueCards = (data, state, now) => due(state.cards, now).filter((id) => exists(data)(id) && !staleLessonCard(data, state, id))

/** Corrected readings give a word a new id (report.renamed, old -> new); its card moves along. True when something changed. */
export function moveCards(state, renamed = {}) {
  const moved = Object.entries(renamed).filter(([a]) => state.cards[`k:${a}`])
  for (const [a, b] of moved) { state.cards[`k:${b}`] ||= state.cards[`k:${a}`]; delete state.cards[`k:${a}`] }
  return moved.length > 0
}

/** Records one answer for a word card. */
export function answer(draft, cardId, grade, now) {
  draft.cards[cardId] = review(draft.cards[cardId] || newCard(now), grade, now)
  draft.days[dayKey(now)] = (draft.days[dayKey(now)] || 0) + 1
}
/** Finishing a lesson adds only words worth repeating (old words, izafet phrases, or words answered wrong). Returns how many were added. */
export function finishLesson(draft, data, id, now, wrong = []) {
  const l = data.lesson(id)
  if (!l) return 0
  draft.lessons[id] ||= now
  const missed = new Set(wrong)
  let added = 0
  for (const x of l.words) {
    const k = `k:${x}`
    if (draft.cards[k]) continue
    if (missed.has(x) || worthRepeating(data.word(x))) { draft.cards[k] = { ...newCard(now), due: now + 10 * 60e3 }; added++ }
  }
  return added
}
export const markKnown = (draft, wordId, now) => { draft.cards[`k:${wordId}`] = { box: 3, due: NEVER, seen: 1, wrong: 0, last: now } }
/** Takes a word out of the repetition. */
export const removeWord = (draft, wordId) => { delete draft.cards[`k:${wordId}`] }
export const addWord = (draft, wordId, now) => { draft.cards[`k:${wordId}`] ||= newCard(now) }

const tokenWeight = (data, state, t) => {
  const w = t.w && data.word(t.w)
  return !w ? 1 : isKnown(state.cards[`k:${w.id}`]) ? 0 : state.cards[`k:${w.id}`] ? 0.25 : w.count >= 10 ? 0.35 : w.count >= 3 ? 0.6 : 0.85
}
/** 0 easy .. 100 hard, for this learner: unknown and rare words weigh most, then length. */
export function difficulty(data, state, sentence) {
  const real = sentence.tokens.filter((t) => !t.p)
  const sum = real.reduce((n, t) => n + tokenWeight(data, state, t), 0)
  return Math.round(80 * sum / real.length + Math.min(20, real.length * 0.7))
}
/** All sentences for the reader, open to everyone, easiest first. */
export function readingList(data, state) {
  return data.sentences.map((s) => ({ sentence: s, done: !!state.read[s.id], difficulty: difficulty(data, state, s) }))
    .sort((a, b) => a.difficulty - b.difficulty || a.sentence.n - b.sentence.n)
}
/** Passages share state.read with the sentences, under their own prefix. */
export const passageKey = (id) => `parca:${id}`
export function passageList(data, state) {
  return data.passages.map((p) => {
    const real = p.sentences.flatMap((id) => data.sentence(id).tokens.filter((t) => !t.p))
    const sum = real.reduce((n, t) => n + tokenWeight(data, state, t), 0)
    return { passage: p, done: !!state.read[passageKey(p.id)], difficulty: Math.round(80 * sum / real.length + Math.min(20, real.length * 0.25)) }
  }).sort((a, b) => a.difficulty - b.difficulty || a.passage.n - b.passage.n)
}

/** The text to continue with on the start screen: the last opened unfinished passage or sentence, otherwise the easiest unread passage. */
export function startText(data, state) {
  const last = state.lastRead
  if (last && !state.read[last]) {
    if (last.startsWith('parca:')) {
      const p = data.passage(last.slice(6))
      if (p) return { kind: 'passage', passage: p, href: `#/parca/${p.id}`, resume: true }
    } else {
      const s = data.sentence(last)
      if (s) return { kind: 'sentence', sentence: s, href: `#/oku/${s.id}`, resume: true }
    }
  }
  const p = passageList(data, state).find((x) => !x.done)
  if (p) return { kind: 'passage', passage: p.passage, href: `#/parca/${p.passage.id}`, resume: false }
  const s = readingList(data, state).find((x) => !x.done)
  if (s) return { kind: 'sentence', sentence: s.sentence, href: `#/oku/${s.sentence.id}`, resume: false }
  return { kind: 'done', href: '#/metnim', resume: false }
}

export function stats(data, state, now) {
  let streak = 0
  const at = new Date(now), key = (back) => dayKey(new Date(at.getFullYear(), at.getMonth(), at.getDate() - back, 12)) // a day is not always 24 hours
  for (let d = state.days[key(0)] ? 0 : 1; state.days[key(d)]; d++) streak++
  const ids = Object.keys(state.cards).filter(exists(data))
  return {
    lessons: Object.keys(state.lessons).filter((id) => data.lesson(id)).length, lessonsTotal: data.lessons.length,
    words: ids.length, wordsKnown: ids.filter((i) => isKnown(state.cards[i])).length,
    sentences: Object.keys(state.read).filter((id) => data.sentence(id)).length,
    passages: data.passages.filter((p) => state.read[passageKey(p.id)]).length,
    due: dueCards(data, state, now).length, today: state.days[dayKey(now)] || 0, streak,
  }
}
