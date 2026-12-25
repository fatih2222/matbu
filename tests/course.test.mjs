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

test('two groups cover every topic once', () => {
  const all = units(data)
  assert.equal(all.length, 2)
  assert.equal(all[0].lessons.length, 6); assert.equal(all[1].lessons.length, 7)
  assert.deepEqual(all.flatMap((u) => u.lessons), data.lessons)
})
test('group tests: 20 different questions on their own group, one right answer each, no letter or build exercises', () => {
  for (const u of units(data)) for (let seed = 0; seed < 5; seed++) {
    const list = examSession(data, u.id, seeded(seed)), own = new Set(u.lessons.flatMap((l) => l.words)); assert.equal(list.length, 20, u.id)
    const cards = list.map((e) => e.card).filter(Boolean); assert.equal(new Set(cards).size, cards.length)
    for (const e of list) {
      assert.ok(!['sound', 'glyph', 'build'].includes(e.kind), e.kind)
      if (e.word) assert.ok(own.has(e.word))
      if (e.options) assert.equal(e.options.filter((o) => check(e, o, data) !== 'wrong').length, 1)
    }
  }
  assert.deepEqual(examSession(data, 'yok', seeded(1)), [])
})
test('passing either group test finishes its open topics with no lock on earlier groups', () => {
  const s = empty()
  assert.deepEqual(finishExam(s, data, 'eski-cogullar', 15, 20, NOW), { percent: 75, passed: false, skipped: 0 }); assert.deepEqual(s.lessons, {})
  assert.deepEqual(finishExam(s, data, 'eski-cogullar', 16, 20, NOW), { percent: 80, passed: true, skipped: 7 }); assert.equal(Object.keys(s.lessons).length, 7)
  assert.ok(Object.keys(s.cards).every((id) => id.startsWith('k:')))
  finishExam(s, data, 'eski-cogullar', 2, 20, NOW); assert.equal(s.exams['eski-cogullar'], 80)
  assert.ok(!unitList(data, s)[0].passed && unitList(data, s)[1].passed)
})
test('practice: useful from the first minute without cards; yaz is typing only; zor needs mistaken word cards', () => {
  const fresh = empty(), ready0 = practiceReady(data, fresh)
  assert.ok(ready0.rakam && ready0.anlam && ready0.satir && ready0.yaz && !ready0.zor)
  for (const k of ['rakam', 'anlam', 'satir', 'yaz']) {
    const list = practiceSession(data, fresh, k, seeded(1))
    assert.ok(list.length >= 9, `${k}: ${list.length}`)
    if (k === 'yaz') assert.ok(list.every((e) => e.kind === 'type'))
    for (const e of list) assert.equal(check(e, e.answer, data), 'right')
  }
  const s = after(5); for (const id of Object.keys(s.cards).slice(0, 6)) s.cards[id] = { box: 1, due: NOW, seen: 4, wrong: 2, last: 1 }
  assert.ok(PRACTICE.every((k) => practiceReady(data, s)[k]))
  for (const k of PRACTICE) for (let seed = 0; seed < 3; seed++) {
    const list = practiceSession(data, s, k, seeded(seed))
    assert.ok(list.length >= (k === 'zor' ? 1 : 9), `${k}: ${list.length}`)
    for (const e of list) assert.ok(!['sound', 'glyph', 'build'].includes(e.kind))
  }
})
test('free practice does not push a card forward early, but a mistake counts', () => {
  const s = after(1), id = `k:${data.lessons[0].words[0]}`
  s.cards[id] = { box: 3, due: NOW + 5 * DAY, seen: 5, wrong: 0, last: 1 }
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
  const s = empty(); s.exams['ekler-1'] = 85; s.settings.goal = 40
  const back = parseState(JSON.stringify(s)); assert.equal(back.exams['ekler-1'], 85); assert.equal(back.settings.goal, 40)
  const old = empty(); delete old.exams; delete old.settings.goal; delete old.lastRead; const read = parseState(old); assert.deepEqual(read.exams, {}); assert.equal(read.settings.goal, 20); assert.equal(read.lastRead, null)
  const b = empty(); b.exams['ekler-1'] = 60; assert.equal(mergeStates(s, b).exams['ekler-1'], 85); assert.equal(mergeStates(b, s).exams['ekler-1'], 85)
  const store = createStore(null); store.update((d) => finishExam(d, data, 'ekler-1', 20, 20, NOW)); assert.equal(store.get().exams['ekler-1'], 100)
})
test('dictionary: Turkish letters are optional, meaning and Arabic script work', () => {
  assert.equal(search(data, 'efkar')[0].latin, 'efkâr'); assert.equal(search(data, 'ISTIKLAL')[0].latin, 'istiklal'); assert.equal(search(data, 'su')[0].latin, 'su')
  assert.ok(search(data, 'bağımsızlık').some((w) => w.latin === 'istiklal')); assert.equal(search(data, 'افكار')[0].arabic, 'افكار'); assert.deepEqual(search(data, ' .'), []); assert.deepEqual(search(data, 'qqqq'), [])
  assert.ok(about(data, search(data, 'istiklal')[0]).forms.length >= 1)
})
test('practice, exam, dictionary and progress routes', () => {
  assert.deepEqual(parseRoute('#/calis'), { screen: 'practice', id: null }); assert.deepEqual(parseRoute('#/calis/rakam'), { screen: 'drill', id: 'rakam' }); assert.deepEqual(parseRoute('#/calis/satir'), { screen: 'drill', id: 'satir' }); assert.deepEqual(parseRoute('#/sinav/ekler-1'), { screen: 'exam', id: 'ekler-1' })
  assert.equal(parseRoute('#/sinav').screen, 'topics'); assert.deepEqual(parseRoute(`#/sozluk/${encodeURIComponent('efkar~افكار')}`), { screen: 'entry', id: 'efkar~افكار' }); assert.equal(parseRoute('#/ilerleme').screen, 'progress')
})
