// Topic groups and their tests, the daily goal, calendar, weak spots and free practice.
import { isKnown } from './srs.js'
import { answer, dayKey, lessonDone } from './progress.js'
import { meaningExercise, quizExercise, shuffle, wordExercise } from './exercises.js'
import { numberSession } from './guide.js'
import { lineSession, readyLines } from './lines.js'

/** Each group runs from its first lesson to the first lesson of the next one. */
const UNITS = [
  ['ekler-1', 'Ekler ve tamlamalar', 'Ekler, izafet ve Arapça kelimeler'],
  ['eski-cogullar', 'Eski kelime kalıpları', 'Eski kelimeleri kalıbından tanıma'],
]
const PASS = 80
export function units(data) {
  const starts = UNITS.map(([id]) => data.lessons.findIndex((l) => l.id === id))
  return UNITS.map(([id, title, about], i) => ({ id, n: i + 1, title, about, lessons: data.lessons.slice(starts[i], starts[i + 1]) }))
}
/** The group with the learner's state. All groups and tests are freely open. */
export function unitList(data, state) {
  return units(data).map((u) => {
    const done = u.lessons.filter((l) => lessonDone(state, l.id)).length, best = state.exams[u.id] ?? null
    return { ...u, done, finished: done === u.lessons.length, best, passed: best !== null && best >= PASS }
  })
}
/** 20 questions over the whole group; wrong ones are not repeated. */
export function examSession(data, unitId, rng, max = 20) {
  const u = units(data).find((x) => x.id === unitId)
  if (!u) return []
  const meanings = u.lessons.some((l) => l.meanings), words = shuffle([...new Set(u.lessons.flatMap((l) => l.words))], rng)
  const rules = shuffle(u.lessons.flatMap((l) => l.quiz), rng).slice(0, 4).map((q) => quizExercise(q, rng))
  const sense = []
  if (meanings) for (let i = 0; i < words.length && sense.length < 6; ) {
    const e = meaningExercise(data, words[i], rng)
    if (e) { sense.push(e); words.splice(i, 1) } else i++
  }
  const kinds = ['read', 'spell', 'read', 'type'], rest = words.slice(0, max - rules.length - sense.length).map((id, i) => wordExercise(data, id, rng, kinds[i % 4]))
  return [...rest, ...sense, ...rules]
}
/** Saves the best result. Passing marks the group's open lessons done without piling up cards. Returns { percent, passed, skipped }. */
export function finishExam(draft, data, unitId, right, asked, now) {
  const u = unitList(data, draft).find((x) => x.id === unitId), percent = Math.round(100 * right / asked), passed = percent >= PASS, open = u.lessons.filter((l) => !lessonDone(draft, l.id))
  draft.exams[unitId] = Math.max(percent, draft.exams[unitId] || 0)
  const skipped = passed ? open.length : 0
  if (skipped) for (const l of open) draft.lessons[l.id] ||= now
  return { percent, passed, skipped }
}

/** One more thing done today, without touching a card. */
export const countWork = (draft, now) => { draft.days[dayKey(now)] = (draft.days[dayKey(now)] || 0) + 1 }
/** Free practice: records the answer on an existing card without advancing it before it is due. */
export function practise(draft, cardId, grade, now) {
  if (cardId && draft.cards[cardId]) answer(draft, cardId, grade, now); else countWork(draft, now)
}

const midnight = (now, back) => { const d = new Date(now); return new Date(d.getFullYear(), d.getMonth(), d.getDate() - back, 12) }
/** Whole weeks from Monday, the current one last: [[{ key, day, count, met, today, future }]]. */
export function calendar(state, now, weeks = 5) {
  const goal = state.settings.goal, sinceMonday = (new Date(now).getDay() + 6) % 7, today = dayKey(now)
  return Array.from({ length: weeks }, (_, w) => Array.from({ length: 7 }, (_, d) => {
    const back = sinceMonday - d + 7 * (weeks - 1 - w), date = midnight(now, back), key = dayKey(date), count = state.days[key] || 0
    return { key, day: date.getDate(), count, met: count >= goal, today: key === today, future: back < 0 }
  }))
}

/** 0 not met, 1 new, 2 settling, 3 known. */
export const strength = (state, cardId) => { const c = state.cards[cardId]; return !c ? 0 : isKnown(c) ? 3 : c.box >= 1 ? 2 : 1 }
/** Word cards that go wrong often and are not known yet, the hardest first. Letter cards are ignored. */
export const weakCards = (data, state) => Object.entries(state.cards)
  .filter(([id, c]) => id.startsWith('k:') && c.wrong && !isKnown(c) && c.wrong * 3 >= Math.max(1, c.seen) && data.word(id.slice(2)))
  .sort((a, b) => b[1].wrong / Math.max(1, b[1].seen) - a[1].wrong / Math.max(1, a[1].seen) || b[1].wrong - a[1].wrong).map(([id]) => id)

/** What each practice draws from. Frequent words back up a learner with few or no cards. */
function pools(data, state) {
  const words = Object.keys(state.cards).filter((c) => c.startsWith('k:')).map((c) => data.word(c.slice(2))).filter(Boolean)
  const asked = (w) => !!(w.old && w.meaning && w.sure !== 'low')
  const frequent = data.words.filter((w) => !state.cards[`k:${w.id}`] && w.pos !== 'PROPN' && w.pos !== 'PHRASE' && w.count >= 5)
  return { words, frequent, old: words.filter(asked), more: data.words.filter((w) => asked(w) && !state.cards[`k:${w.id}`]) }
}
export const PRACTICE = ['rakam', 'anlam', 'satir', 'yaz', 'zor']
/** Which practices can start now. */
export function practiceReady(data, state) {
  const p = pools(data, state)
  return { rakam: true, anlam: p.old.length + p.more.length >= 8, satir: readyLines(data, state).length >= 12, yaz: p.words.length + p.frequent.length >= 8, zor: weakCards(data, state).length }
}
/** Weak and rarely seen cards come up more often, but not always the same ones. */
const byNeed = (list, card, rng) => list.map((x) => { const c = card(x); return [(c ? c.box - 2 * c.wrong / Math.max(1, c.seen) : 2) + rng() * 3, x] }).sort((a, b) => a[0] - b[0]).map((x) => x[1])
export function practiceSession(data, state, kind, rng, max = 12) {
  const p = pools(data, state), wordCard = (w) => state.cards[`k:${w.id}`]
  if (kind === 'rakam') return numberSession(rng)
  if (kind === 'satir') return lineSession(data, state, rng, 9)
  if (kind === 'anlam') {
    const own = byNeed(p.old, wordCard, rng).slice(0, 8), rest = shuffle(p.more, rng).sort((a, b) => (b.count > 1) - (a.count > 1)).slice(0, 20)
    return shuffle([...own, ...rest].map((w) => meaningExercise(data, w.id, rng)).filter(Boolean).slice(0, max), rng)
  }
  if (kind === 'yaz') {
    const own = byNeed(p.words.filter((w) => w.pos !== 'PHRASE'), wordCard, rng).slice(0, max)
    const fill = shuffle(p.frequent.slice(0, 120), rng).slice(0, Math.max(0, max - own.length))
    return [...own, ...fill].slice(0, max).map((w) => wordExercise(data, w.id, rng, 'type'))
  }
  if (kind === 'zor') {
    const kinds = shuffle(['read', 'spell', 'type'], rng)
    return shuffle(weakCards(data, state).slice(0, max), rng).map((id, i) => wordExercise(data, id.slice(2), rng, kinds[i % 3]))
  }
  return []
}
