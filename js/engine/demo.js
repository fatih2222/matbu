// Realistic progress for ?demo=1 (ordinary) and ?demo=27 (everything finished): kept in memory only, never saved.
import { empty } from './store.js'
import { dayKey, finishLesson, passageKey } from './progress.js'

export function demoState(data, now, lessons = 5) {
  const s = empty(), DAY = 86400e3, count = Math.min(data.lessons.length, lessons)
  data.lessons.slice(0, count).forEach((l, i) => finishLesson(s, data, l.id, now - (count - i) * DAY))
  Object.keys(s.cards).forEach((id, i, all) => {
    const box = Math.min(5, Math.floor(5 * (1 - i / all.length)) + (i % 2))
    s.cards[id] = { box, due: i % 8 === 0 ? now - 3600e3 : now + (1 + (i % 6)) * DAY, seen: box + 2, wrong: i % 3 ? 0 : 1, last: now - DAY }
  })
  for (let d = 0; d < 6; d++) s.days[dayKey(now - d * DAY)] = d ? 24 + d * 3 : 12
  for (const d of [8, 9, 11, 14, 15, 16, 20, 21]) s.days[dayKey(now - d * DAY)] = 8 + d
  const donePassages = lessons >= data.lessons.length ? data.passages.length : 3
  data.passages.slice(0, donePassages).forEach((p) => { s.read[passageKey(p.id)] = now - DAY })
  data.sentences.slice(0, lessons >= data.lessons.length ? 30 : 6).forEach((x) => { s.read[x.id] = now - DAY })
  if (donePassages < data.passages.length) s.lastRead = passageKey(data.passages[donePassages].id)
  if (count >= 6) s.exams['ekler-1'] = 95
  if (count >= data.lessons.length) s.exams['eski-cogullar'] = 90
  return s
}
