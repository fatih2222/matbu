// Realistic progress for ?demo=1: kept in memory only, never saved.
import { empty } from './store.js'
import { dayKey, finishLesson } from './progress.js'
export function demoState(data, now, lessons = 14) {
  const s = empty(), DAY = 86400e3
  data.lessons.slice(0, lessons).forEach((l, i) => finishLesson(s, data, l.id, now - (lessons - i) * DAY))
  Object.keys(s.cards).forEach((id, i, all) => { const box = Math.min(5, Math.floor(5 * (1 - i / all.length)) + (i % 2)); s.cards[id] = { box, due: i % 9 === 0 ? now - 3600e3 : now + (1 + (i % 6)) * DAY, seen: box + 2, wrong: i % 3 ? 0 : 1, last: now - DAY } })
  for (let d = 0; d < 6; d++) s.days[dayKey(now - d * DAY)] = d ? 24 + d * 3 : 12
  for (const d of [8, 9, 11, 14, 15, 16, 20, 21]) s.days[dayKey(now - d * DAY)] = 8 + d
  data.sentences.filter((x) => x.stage < lessons).slice(0, 5).forEach((x) => { s.read[x.id] = now - DAY })
  if (lessons >= 5) s.exams['ilk-harfler'] = 95
  return s
}
