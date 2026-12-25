import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { calendar, countWork, examSession, finishExam, PRACTICE, practiceReady, practiceSession, practise, unitList, units, weakCards } from '../js/engine/course.js'
import { loadData } from '../js/engine/data.js'
import { about, search } from '../js/engine/dictionary.js'
import { check, seeded } from '../js/engine/exercises.js'
import { dayKey, finishLesson } from '../js/engine/progress.js'
import { parseRoute } from '../js/engine/router.js'
import { createStore, empty, mergeStates, parseState } from '../js/engine/store.js'

const data = await loadData(async (n) => JSON.parse(readFileSync(new URL(`../data/app/${n}.json`, import.meta.url), 'utf8')))
const NOW = new Date(2026, 11, 25, 9).getTime(), DAY = 86400e3
const after = (n) => { const s = empty(); data.lessons.slice(0, n).forEach((l) => finishLesson(s, data, l.id, NOW - DAY)); return s }

test('units cover every lesson once', () => {
  assert.deepEqual(units(data).flatMap((u) => u.lessons), data.lessons); assert.ok(units(data).every((u) => u.lessons.length >= 3))
})
test('unit tests: 20 different questions on their own unit, one right answer each', () => {
  for (const u of units(data)) for (let seed = 0; seed < 5; seed++) {
    const list = examSession(data, u.id, seeded(seed)), own = new Set(u.lessons.flatMap((l) => l.words)); assert.equal(list.length, 20, u.id)
    const cards = list.map((e) => e.card).filter(Boolean); assert.equal(new Set(cards).size, cards.length)
    for (const e of list) { if (e.word) assert.ok(own.has(e.word)); if (e.options) assert.equal(e.options.filter((o) => check(e, o, data) !== 'wrong').length, 1) }
  }
  assert.deepEqual(examSession(data, 'yok', seeded(1)), [])
})
test('passing a test finishes the open lessons only when the units before are finished', () => {
  const s = empty()
  assert.deepEqual(finishExam(s, data, 'ilk-harfler', 15, 20, NOW), { percent: 75, passed: false, skipped: 0 }); assert.deepEqual(s.lessons, {})
  assert.equal(finishExam(s, data, 'cim-ailesi', 20, 20, NOW).skipped, 0); assert.deepEqual(s.lessons, {})
  assert.deepEqual(finishExam(s, data, 'ilk-harfler', 16, 20, NOW), { percent: 80, passed: true, skipped: 5 }); assert.equal(Object.keys(s.lessons).length, 5); assert.ok(s.cards['h:ا'])
  finishExam(s, data, 'ilk-harfler', 2, 20, NOW); assert.equal(s.exams['ilk-harfler'], 80); assert.ok(unitList(data, s)[0].passed && unitList(data, s)[1].canTest && !unitList(data, s)[2].canTest)
})
test('practice: nothing for a beginner, every kind later, only taught letters', () => {
  assert.ok(PRACTICE.every((k) => !practiceReady(data, empty())[k]))
  for (const n of [3, 8, 14, 20, 27]) {
    const s = after(n); for (const id of Object.keys(s.cards).slice(0, 9)) s.cards[id] = { box: 1, due: NOW, seen: 4, wrong: 2, last: 1 }
    const ready = practiceReady(data, s)
    for (const k of PRACTICE) for (let seed = 0; seed < 4; seed++) {
      const list = ready[k] ? practiceSession(data, s, k, seeded(seed)) : null
      if (list) assert.ok(list.length >= (k === 'zor' ? 1 : 6), `${k} ${n}: ${list.length}`)
      for (const e of list || []) if (e.kind !== 'quiz' && e.word) assert.ok(data.word(e.word).stage < n, `${k} ${n} ${e.word}`)
    }
    if (n >= 14) assert.ok(PRACTICE.every((k) => ready[k]))
  }
})
test('free practice does not push a card forward early, but a mistake counts', () => {
  const s = after(5), id = 'h:ا'; s.cards[id] = { box: 3, due: NOW + 5 * DAY, seen: 5, wrong: 0, last: 1 }
  practise(s, id, 'right', NOW); assert.equal(s.cards[id].box, 3); assert.equal(s.cards[id].due, NOW + 5 * DAY); assert.equal(s.days[dayKey(NOW)], 1)
  practise(s, id, 'wrong', NOW); assert.equal(s.cards[id].box, 1); assert.equal(s.days[dayKey(NOW)], 2); assert.ok(!weakCards(data, s).includes(id)) // 1 of 6
  practise(s, null, 'right', NOW); practise(s, 'k:yok', 'wrong', NOW); assert.equal(s.days[dayKey(NOW)], 4); assert.ok(!s.cards['k:yok'])
})
test('calendar: weeks start on Monday, also across a month and a clock change', () => {
  const s = empty(); countWork(s, NOW); s.days[dayKey(NOW - DAY)] = 20
  const [prev, week] = calendar(s, NOW, 2); assert.deepEqual(week.map((d) => d.day), [21, 22, 23, 24, 25, 26, 27]); assert.equal(prev[0].day, 14)
  assert.ok(week[3].met && !week[4].met && week[4].today && week[4].count === 1 && week[5].future)
  for (const t of [new Date(2026, 2, 31, 0, 30), new Date(2026, 9, 27, 23, 50), new Date(2027, 0, 1, 12)]) { const all = calendar(empty(), t.getTime()).flat(); assert.equal(all.length, 35); assert.equal(new Set(all.map((d) => d.key)).size, 35); assert.equal(all.filter((d) => d.today).length, 1) }
})
test('goal and test results survive saving, backup and old files', () => {
  const s = empty(); s.exams.kef = 85; s.settings.goal = 40
  const back = parseState(JSON.stringify(s)); assert.equal(back.exams.kef, 85); assert.equal(back.settings.goal, 40)
  const old = empty(); delete old.exams; delete old.settings.goal; const read = parseState(old); assert.deepEqual(read.exams, {}); assert.equal(read.settings.goal, 20)
  const b = empty(); b.exams.kef = 60; assert.equal(mergeStates(s, b).exams.kef, 85); assert.equal(mergeStates(b, s).exams.kef, 85)
  const store = createStore(null); store.update((d) => finishExam(d, data, 'ilk-harfler', 20, 20, NOW)); assert.equal(store.get().exams['ilk-harfler'], 100)
})
test('dictionary: Turkish letters are optional, meaning and Arabic script work', () => {
  assert.equal(search(data, 'efkar')[0].latin, 'efkâr'); assert.equal(search(data, 'ISTIKLAL')[0].latin, 'istiklal'); assert.equal(search(data, 'su')[0].latin, 'su')
  assert.ok(search(data, 'bağımsızlık').some((w) => w.latin === 'istiklal')); assert.equal(search(data, 'افكار')[0].arabic, 'افكار'); assert.deepEqual(search(data, ' .'), []); assert.deepEqual(search(data, 'qqqq'), [])
  assert.ok(about(data, search(data, 'istiklal')[0]).forms.length >= 1)
})
test('new routes', () => {
  assert.deepEqual(parseRoute('#/calis'), { screen: 'practice', id: null }); assert.deepEqual(parseRoute('#/calis/satir'), { screen: 'drill', id: 'satir' }); assert.deepEqual(parseRoute('#/sinav/kef'), { screen: 'exam', id: 'kef' })
  assert.equal(parseRoute('#/sinav').screen, 'lessons'); assert.deepEqual(parseRoute(`#/sozluk/${encodeURIComponent('efkar~افكار')}`), { screen: 'entry', id: 'efkar~افكار' }); assert.equal(parseRoute('#/ilerleme').screen, 'progress')
})
