// The course around the lessons: units and their tests, the daily goal, calendar, weak spots and free practice.
import { due, isKnown } from './srs.js'
import { answer, dayKey, finishLesson, lessonDone, reached } from './progress.js'
import { letterExercise, meaningExercise, quizExercise, shuffle, wordExercise } from './exercises.js'
import { lineSession, readyLines } from './lines.js'

/** Each unit runs from its first lesson to the first lesson of the next one. */
const UNITS = [
  ['ilk-harfler', 'İlk harfler', 'En sık geçen harfler ve ünlüleri bulma'],
  ['kef', 'Kelimeler kuruluyor', 'Yeni harfler ve en çok gereken ekler'],
  ['cim-ailesi', 'Alfabe tamamlanıyor', 'Kalan harfler ve hemze'],
  ['izafet', 'Metne doğru', 'İzafet, Arapça kelimeler, ilk metinler'],
  ['eski-cogullar', 'Kelime kalıpları', 'Eski kelimeleri kalıbından tanıma'],
]
const PASS = 80
export function units(data) {
  const starts = UNITS.map(([id]) => data.lesson(id).n - 1)
  return UNITS.map(([id, title, about], i) => ({ id, n: i + 1, title, about, lessons: data.lessons.slice(starts[i], starts[i + 1]) }))
}
/** The unit with the learner's state. canTest: every earlier unit is finished, so passing may also skip this one. */
export function unitList(data, state) {
  let open = true
  return units(data).map((u) => {
    const done = u.lessons.filter((l) => lessonDone(state, l.id)).length, best = state.exams[u.id] ?? null, out = { ...u, done, finished: done === u.lessons.length, best, passed: best !== null && best >= PASS, canTest: open }
    open &&= out.finished
    return out
  })
}
/** 20 questions over the whole unit; wrong ones are not repeated. */
export function examSession(data, unitId, rng, max = 20) {
  const u = units(data).find((x) => x.id === unitId)
  if (!u) return []
  const upto = u.lessons.at(-1).n - 1, meanings = u.lessons.some((l) => l.meanings), words = shuffle([...new Set(u.lessons.flatMap((l) => l.words))], rng)
  const signs = shuffle(u.lessons.flatMap((l) => l.letters), rng).slice(0, 7).map((c, i) => letterExercise(data, c, upto, rng, i % 2 ? 'glyph' : 'sound'))
  const rules = shuffle(u.lessons.flatMap((l) => l.quiz), rng).slice(0, 4).map((q) => quizExercise(q, rng))
  const sense = meanings ? words.splice(0, 6).map((id) => meaningExercise(data, id, rng)).filter(Boolean) : []
  const kinds = ['read', 'spell', 'read', 'type', 'build'], rest = words.slice(0, max - signs.length - rules.length - sense.length).map((id, i) => wordExercise(data, id, upto, rng, kinds[i % 5]))
  return [...signs, ...rest, ...sense, ...rules]
}
/** Saves the best result. Passing also finishes the unit's open lessons, for people who know them already. Returns { percent, passed, skipped }. */
export function finishExam(draft, data, unitId, right, asked, now) {
  const u = unitList(data, draft).find((x) => x.id === unitId), percent = Math.round(100 * right / asked), passed = percent >= PASS, open = u.lessons.filter((l) => !lessonDone(draft, l.id))
  draft.exams[unitId] = Math.max(percent, draft.exams[unitId] || 0)
  const skipped = passed && u.canTest ? open.length : 0
  if (skipped) for (const l of open) finishLesson(draft, data, l.id, now)
  return { percent, passed, skipped }
}

/** One more thing done today, without touching a card. */
export const countWork = (draft, now) => { draft.days[dayKey(now)] = (draft.days[dayKey(now)] || 0) + 1 }
/** Free practice: a mistake counts at once, a right answer moves the card only when it was due. */
export function practise(draft, cardId, grade, now) {
  const c = cardId && draft.cards[cardId]
  if (c && (grade === 'wrong' || c.due <= now)) answer(draft, cardId, grade, now); else countWork(draft, now)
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
/** Cards that go wrong often and are not known yet, the hardest first. */
export const weakCards = (data, state) => Object.entries(state.cards)
  .filter(([id, c]) => c.wrong && !isKnown(c) && c.wrong / Math.max(1, c.seen) >= 0.2 && (id.startsWith('h:') ? data.letter(id.slice(2)) : data.word(id.slice(2))))
  .sort((a, b) => b[1].wrong / Math.max(1, b[1].seen) - a[1].wrong / Math.max(1, a[1].seen) || b[1].wrong - a[1].wrong).map(([id]) => id)

/** What each practice draws from. */
function pools(data, state) {
  const r = reached(data, state), cards = Object.keys(state.cards), words = cards.filter((c) => c.startsWith('k:')).map((c) => data.word(c.slice(2))).filter(Boolean)
  const asked = (w) => w.old && w.meaning && w.sure !== 'low'
  return { r, letters: data.letters.filter((l) => state.cards[`h:${l.ch}`]), words, old: words.filter(asked), more: data.words.filter((w) => asked(w) && w.stage <= r && !state.cards[`k:${w.id}`]) }
}
export const PRACTICE = ['satir', 'harf', 'anlam', 'yaz', 'zor']
/** Which practices can start now. */
export function practiceReady(data, state) {
  const p = pools(data, state)
  return { satir: readyLines(data, state).length >= 12, harf: p.letters.length >= 6, anlam: p.r >= 5 && p.old.length + p.more.length >= 8, yaz: p.words.length >= 8, zor: weakCards(data, state).length }
}
/** Weak and rarely seen cards come up more often, but not always the same ones. */
const byNeed = (list, card, rng) => list.map((x) => { const c = card(x); return [(c ? c.box - 2 * c.wrong / Math.max(1, c.seen) : 2) + rng() * 3, x] }).sort((a, b) => a[0] - b[0]).map((x) => x[1])
export function practiceSession(data, state, kind, rng, max = 12) {
  const p = pools(data, state), upto = Math.max(0, p.r), wordCard = (w) => state.cards[`k:${w.id}`]
  if (kind === 'satir') return lineSession(data, state, rng, 9)
  if (kind === 'harf') { const list = byNeed(p.letters, (l) => state.cards[`h:${l.ch}`], rng); return Array.from({ length: max }, (_, i) => letterExercise(data, list[i % list.length].ch, upto, rng, i % 2 ? 'glyph' : 'sound')) }
  if (kind === 'anlam') {
    const own = byNeed(p.old, wordCard, rng).slice(0, 8), rest = shuffle(p.more, rng).sort((a, b) => (b.count > 1) - (a.count > 1)).slice(0, 20)
    return shuffle([...own, ...rest].map((w) => meaningExercise(data, w.id, rng)).filter(Boolean).slice(0, max), rng)
  }
  if (kind === 'yaz') return byNeed(p.words, wordCard, rng).slice(0, max).map((w, i) => wordExercise(data, w.id, Math.max(upto, w.stage), rng, i % 2 || w.pos === 'PHRASE' ? 'type' : 'build'))
  if (kind === 'zor') return weakCards(data, state).slice(0, max).map((id, i) => id.startsWith('h:') ? letterExercise(data, id.slice(2), upto, rng, i % 2 ? 'glyph' : 'sound') : wordExercise(data, id.slice(2), Math.max(upto, data.word(id.slice(2)).stage), rng, ['read', 'spell', 'type'][i % 3]))
  return []
}
