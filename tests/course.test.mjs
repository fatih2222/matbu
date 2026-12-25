import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { calendar, countWork, examSession, finishExam, PRACTICE, practiceReady, practiceSession, practise, unitList, units, weakCards } from '../js/engine/course.js'
import { loadData } from '../js/engine/data.js'
import { about, search } from '../js/engine/dictionary.js'
import { check, lessonSession, meaningExercise, reviewSession, seeded, wordExercise } from '../js/engine/exercises.js'
import { dayKey, dueCards, finishLesson, markKnown, stats } from '../js/engine/progress.js'
import { parseRoute } from '../js/engine/router.js'
import { isKnown, NEVER, newCard } from '../js/engine/srs.js'
import { createStore, empty, mergeStates, parseState } from '../js/engine/store.js'
import { compareReading, letters, plausible } from '../js/engine/text.js'
import { lookDistance } from '../js/engine/lines.js'

const data = await loadData(async (n) => JSON.parse(readFileSync(new URL(`../data/app/${n}.json`, import.meta.url), 'utf8')))
const NOW = new Date(2026, 11, 25, 9).getTime(), DAY = 86400e3
const after = (n) => { const s = empty(); data.lessons.slice(0, n).forEach((l) => finishLesson(s, data, l.id, NOW - DAY)); return s }

test('two groups cover every topic once', () => {
  const all = units(data)
  assert.equal(all.length, 2)
  assert.equal(all[0].lessons.length, data.lesson('metne-gecis') ? 6 : 5); assert.equal(all[1].lessons.length, 7)
  assert.ok(!all[0].about.includes('metne geçiş'))
  assert.deepEqual(all.flatMap((u) => u.lessons), data.lessons)
  // Also works when metne-gecis is removed from lessons
  const trimmed = { ...data, lessons: data.lessons.filter((l) => l.id !== 'metne-gecis') }
  const u5 = units(trimmed)
  assert.equal(u5[0].lessons.length, 5); assert.equal(u5[1].lessons.length, 7)
  assert.deepEqual(u5.flatMap((u) => u.lessons), trimmed.lessons)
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
test('passing either group test finishes its open topics without piling up due cards', () => {
  const s = empty()
  assert.deepEqual(finishExam(s, data, 'eski-cogullar', 15, 20, NOW), { percent: 75, passed: false, skipped: 0 }); assert.deepEqual(s.lessons, {})
  assert.deepEqual(finishExam(s, data, 'eski-cogullar', 16, 20, NOW), { percent: 80, passed: true, skipped: 7 }); assert.equal(Object.keys(s.lessons).length, 7)
  assert.equal(dueCards(data, s, NOW + DAY).length, 0)
  finishExam(s, data, 'eski-cogullar', 2, 20, NOW); assert.equal(s.exams['eski-cogullar'], 80)
  assert.ok(!unitList(data, s)[0].passed && unitList(data, s)[1].passed)
})
test('markKnown keeps a word known and out of the queue for good and survives saving', () => {
  const s = empty(), id = data.lessons[0].words[0]
  markKnown(s, id, NOW)
  const card = s.cards[`k:${id}`]
  assert.ok(Number.isFinite(card.due) && card.due === NEVER)
  assert.ok(isKnown(card))
  assert.equal(dueCards(data, s, NOW + 365 * 50 * DAY).length, 0)
  const back = parseState(JSON.stringify(s))
  assert.ok(isKnown(back.cards[`k:${id}`]) && back.cards[`k:${id}`].due === NEVER)
  assert.equal(stats(data, back, NOW + 365 * DAY).wordsKnown, 1)
  assert.equal(stats(data, back, NOW + 365 * DAY).due, 0)
})
test('finishLesson adds only old words, izafet phrases, or words answered wrong; old untouched lesson dumps are skipped without deletion', () => {
  const s = empty()
  const everyday = data.lesson('ekler-1')
  assert.equal(finishLesson(s, data, 'ekler-1', NOW), 0)
  assert.equal(Object.keys(s.cards).length, 0)
  // Words answered wrong in an everyday lesson are added
  assert.equal(finishLesson(s, data, 'ekler-1', NOW, [everyday.words[0]]), 1)
  assert.ok(s.cards[`k:${everyday.words[0]}`])
  // Izafet lesson adds its phrases
  const s2 = empty()
  assert.equal(finishLesson(s2, data, 'izafet', NOW), data.lesson('izafet').words.length)
  // Saved progress from an older version: untouched everyday words from a finished lesson are not asked again, without deleting data
  const old = empty(), wEveryday = everyday.words[1], wOld = data.lesson('izafet').words[0]
  old.lessons['ekler-1'] = NOW - 2 * DAY
  old.cards[`k:${wEveryday}`] = { ...newCard(NOW - 2 * DAY), due: NOW - 2 * DAY + 10 * 60e3 }
  old.cards[`k:${wOld}`] = { ...newCard(NOW - 2 * DAY), due: NOW - 2 * DAY + 10 * 60e3 }
  assert.deepEqual(dueCards(data, old, NOW), [`k:${wOld}`])
  assert.deepEqual(reviewSession(data, old, NOW, seeded(1)).map((e) => e.card), [`k:${wOld}`])
  assert.ok(old.cards[`k:${wEveryday}`])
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
    for (const e of list) assert.ok(!['sound', 'glyph', 'build', 'find'].includes(e.kind))
  }
  // zor shuffles order across seeds
  const orders = [0, 1, 2, 3, 4].map((seed) => practiceSession(data, s, 'zor', seeded(seed)).map((e) => e.card).join(','))
  assert.ok(new Set(orders).size > 1)
})
test('free practice does not push a card forward early, but a mistake counts; zor clears after right answers without interval jump', () => {
  const s = after(1), id = `k:${data.lessons[0].words[0]}`
  s.cards[id] = { box: 3, due: NOW + 5 * DAY, seen: 5, wrong: 0, last: 1 }
  practise(s, id, 'right', NOW); assert.equal(s.cards[id].box, 3); assert.equal(s.cards[id].due, NOW + 5 * DAY); assert.equal(s.days[dayKey(NOW)], 1)
  practise(s, id, 'wrong', NOW); assert.equal(s.cards[id].box, 1); assert.equal(s.days[dayKey(NOW)], 2); assert.ok(!weakCards(data, s).includes(id)) // 1 of 7
  practise(s, null, 'right', NOW); practise(s, 'k:yok', 'wrong', NOW); assert.equal(s.days[dayKey(NOW)], 4); assert.ok(!s.cards['k:yok'])
  // A mistaken card in Zorlandiklarin leaves weakCards after 3 right answers without jumping box/due
  const wId = `k:${data.lesson('izafet').words[0]}`
  s.cards[wId] = { box: 0, due: NOW + 10 * 60e3, seen: 1, wrong: 1, last: NOW }
  assert.ok(weakCards(data, s).includes(wId))
  for (let i = 1; i <= 3; i++) practise(s, wId, 'right', NOW + i * 60e3)
  assert.ok(!weakCards(data, s).includes(wId))
  assert.equal(s.cards[wId].box, 0); assert.equal(s.cards[wId].due, NOW + 10 * 60e3)
  // Even if due at first, practising it many times in one day advances box at most once
  const dueId = `k:${data.lesson('izafet').words[1]}`
  s.cards[dueId] = { box: 0, due: NOW - 1000, seen: 1, wrong: 1, last: NOW - DAY }
  for (let i = 0; i < 6; i++) practise(s, dueId, 'right', NOW + i * 60e3)
  assert.equal(s.cards[dueId].box, 1); assert.equal(s.cards[dueId].due, NOW + DAY)
  assert.ok(!weakCards(data, s).includes(dueId))
})
test('distractors look alike in print, have one right answer, and never repeat a reading or spelling', () => {
  const words = data.lessons.flatMap((l) => l.words).slice(0, 60)
  for (const id of words) {
    const w = data.word(id)
    for (const kind of ['read', 'spell']) {
      const e = wordExercise(data, id, seeded(7), kind)
      assert.equal(e.options.length, 4, `${id} ${kind}`)
      assert.equal(new Set(e.options).size, 4)
      assert.equal(e.options.filter((o) => check(e, o, data) === 'right').length, 1)
      if (kind === 'read') {
        for (const o of e.options) if (o !== e.answer) {
          assert.equal(compareReading(o, w.latin), 'wrong', `${w.latin} vs ${o}`)
          assert.ok(!plausible(o, w.arabic), `${o} plausible for ${w.arabic}`)
        }
      } else {
        const seenLetters = new Set()
        for (const o of e.options) {
          const k = letters(o).join('')
          assert.ok(!seenLetters.has(k), `duplicate spelling letters ${o}`)
          seenLetters.add(k)
          if (o !== e.answer) {
            assert.ok(!plausible(w.latin, o), `${o} plausible for ${w.latin}`)
            assert.ok([...data.readings(o)].every((r) => compareReading(w.latin, r) === 'wrong'), `${o} shares reading ${w.latin}`)
          }
        }
      }
    }
  }
  // Visual closeness for içinde~ايچنده: average lookDistance of distractors is small
  const e = wordExercise(data, 'içinde~ايچنده', seeded(1), 'spell')
  const avg = e.options.filter((o) => o !== e.answer).reduce((n, o) => n + lookDistance('ايچنده', o), 0) / 3
  assert.ok(avg <= 2.6, `avg lookDistance too high: ${avg} (${e.options.join(', ')})`)
})
test('all exercise pools cope when words have no meaning', () => {
  const words = data.words.map((w) => (w.old ? { ...w } : { ...w, meaning: undefined }))
  // Also strip meaning from half of old words
  let n = 0
  for (const w of words) if (w.old && ++n % 2 === 0) delete w.meaning
  const W = new Map(words.map((w) => [w.id, w]))
  const bare = { ...data, words, word: (id) => W.get(id) }
  const s = empty()
  finishLesson(s, bare, 'izafet', NOW - DAY)
  const ready = practiceReady(bare, s)
  assert.ok(ready.rakam && ready.anlam && ready.satir && ready.yaz)
  for (const k of ['rakam', 'anlam', 'satir', 'yaz']) assert.ok(practiceSession(bare, s, k, seeded(2)).length > 0, k)
  assert.equal(examSession(bare, 'eski-cogullar', seeded(2)).length, 20)
  assert.ok(lessonSession(bare, 'eski-cogullar', seeded(2)).length >= 10)
  const noMeaningOld = words.find((w) => w.old && !w.meaning)
  assert.equal(meaningExercise(bare, noMeaningOld.id, seeded(1)), null)
  s.cards[`k:${noMeaningOld.id}`] = { box: 2, due: NOW - 1, seen: 3, wrong: 0, last: NOW - DAY }
  const rev = reviewSession(bare, s, NOW, seeded(1))
  assert.ok(rev.some((e) => e.card === `k:${noMeaningOld.id}` && e.kind === 'type'))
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
