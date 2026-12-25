import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compareReading, letters, plausible } from '../js/engine/text.js'
import { STEPS, due, newCard, review } from '../js/engine/srs.js'
import { BACKUP, KEY, createStore, empty, mergeStates, parseState } from '../js/engine/store.js'
import { loadData } from '../js/engine/data.js'
import { addWord, answer, dayKey, difficulty, finishLesson, markKnown, moveCards, nextStep, passageKey, passageList, readingList, stats } from '../js/engine/progress.js'
import { check, lessonSession, meaningExercise, reviewSession, seeded, shapes } from '../js/engine/exercises.js'
import { parseRoute } from '../js/engine/router.js'
import { demoState } from '../js/engine/demo.js'

const data = await loadData(async (n) => JSON.parse(readFileSync(new URL(`../data/app/${n}.json`, import.meta.url), 'utf8')))
const NOW = Date.UTC(2026, 11, 25, 9), DAY = 86400e3
const memory = (init = {}) => { const m = { ...init }; return { m, getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = String(v) } } }

test('readings forgive circumflex, apostrophe and case, not other words', () => {
  assert.equal(compareReading('Mana', "ma'nâ"), 'right')
  assert.equal(compareReading(' HAYAT-I ', 'hayat-ı'), 'right')
  assert.equal(compareReading('dogru', 'doğru'), 'near')
  assert.equal(compareReading('gün', 'güz'), 'wrong')
  assert.equal(compareReading('', 'o'), 'wrong')
})
test('spelling check accepts real pairs and rejects misaligned ones', () => {
  for (const [l, a] of [['bir', 'بر'], ['olduğu', 'اولديغى'], ['sonra', 'صوكره'], ['edecek', 'ايده\u200cجك'], ['aile', 'عائله'], ['hizmet', 'خدمت'], ['doğru', 'طوغرو']]) assert.ok(plausible(l, a), l)
  for (const [l, a] of [['bu', 'بر'], ['sigara', 'سيغاره\u200cمى'], ['var', 'واردر'], ['her', 'هرشيئى']]) assert.ok(!plausible(l, a), l)
})
test('letters ignores joiners and marks', () => assert.deepEqual(letters('ايده\u200cجك'), ['ا', 'ي', 'د', 'ه', 'ج', 'ك']))

test('repetition: right moves up, wrong comes back soon, early answers do not inflate', () => {
  let c = newCard(NOW)
  c = review(c, 'right', NOW); assert.equal(c.box, 1); assert.equal(c.due, NOW + STEPS[1])
  const early = review(c, 'right', NOW + 1000); assert.equal(early.box, 1); assert.equal(early.due, c.due)
  c = review(c, 'right', c.due); assert.equal(c.box, 2)
  c = review(c, 'wrong', c.due); assert.equal(c.box, 0); assert.equal(c.due, c.last + STEPS[0]); assert.equal(c.wrong, 1)
  for (let i = 0; i < 20; i++) c = review(c, 'right', c.due)
  assert.equal(c.box, STEPS.length - 1)
  assert.deepEqual(due({ a: { ...c, due: NOW }, b: { ...c, due: NOW - 5 }, x: { ...c, due: NOW + 1 } }, NOW), ['b', 'a'])
})

test('store: saves, survives a broken file, merges backups, never throws when storage is blocked', () => {
  const st = memory(), s = createStore(st)
  s.update((d) => addWord(d, 'x', NOW)); s.update((d) => { d.lessons.a = NOW })
  assert.equal(Object.keys(createStore(st).get().cards).length, 1)
  const broken = memory({ [KEY]: '{oops', [BACKUP]: st.m[BACKUP] }), b = createStore(broken)
  assert.equal(b.problem(), 'restored'); assert.ok(b.get().cards['k:x']); assert.equal(broken.m[`${KEY}.unreadable`], '{oops')
  const other = createStore(memory()); assert.equal(other.importText('{"a":1}'), false); assert.equal(other.importText('nope'), false)
  assert.equal(other.importText(s.exportText()), true); assert.deepEqual(other.get(), s.get())
  const blocked = createStore({ getItem() { throw new Error('no') }, setItem() { throw new Error('no') } })
  blocked.update((d) => { d.lessons.a = 1 }); assert.equal(blocked.get().lessons.a, 1); assert.ok(blocked.problem())
  assert.equal(parseState({ ...empty(), version: 99 }), null)
})
test('a failed update changes nothing', () => {
  const s = createStore(memory()), before = s.get()
  assert.throws(() => s.update(() => { throw new Error('x') })); assert.equal(s.get(), before)
})
test('merging keeps the more recent card and the union of the rest', () => {
  const a = empty(), b = empty()
  a.cards.k = { box: 1, due: 1, seen: 1, wrong: 0, last: 5 }; b.cards.k = { box: 4, due: 9, seen: 4, wrong: 0, last: 9 }; b.lessons.l = 3; a.read.s = 2
  const m = mergeStates(a, b); assert.equal(m.cards.k.box, 4); assert.equal(m.lessons.l, 3); assert.equal(m.read.s, 2)
})

test('every lesson gives a full, answerable session with one right option', () => {
  for (const l of data.lessons) for (const seed of [1, 2, 3]) {
    const list = lessonSession(data, l.id, seeded(seed))
    assert.ok(list.length >= 9 && list.length <= 24, `${l.id}: ${list.length}`)
    for (const e of list) {
      assert.equal(check(e, e.answer, data), 'right')
      if (e.options) { assert.ok(e.options.length >= 2, `${l.id} ${e.kind}`); assert.equal(new Set(e.options).size, e.options.length); assert.equal(e.options.filter((o) => check(e, o, data) === 'right').length, 1, `${l.id} ${e.kind}`) }
      if (e.kind === 'read') for (const o of e.options) if (o !== e.answer) assert.ok(!data.readings(data.word(e.word).arabic).has(o), `${o} is also right`)
      if (e.kind === 'glyph' || e.kind === 'sound') for (const o of e.options) assert.ok(data.lessons.slice(0, l.n).some((x) => x.letters.includes(o)), 'untaught letter offered')
    }
  }
})
test('typing accepts every reading of the same spelling', () => {
  const w = data.words.find((x) => x.latin === 'de' && x.arabic === 'ده')
  assert.equal(check({ kind: 'type', word: w.id, answer: 'de' }, 'da', data), 'right')
})
test('finishing a lesson fills the repetition; next step follows', () => {
  const s = createStore(null); let now = NOW
  assert.equal(nextStep(data, s.get(), now).lesson.id, data.lessons[0].id)
  s.update((d) => finishLesson(d, data, data.lessons[0].id, now))
  assert.equal(nextStep(data, s.get(), now).lesson.id, data.lessons[1].id)
  s.update((d) => finishLesson(d, data, data.lessons[1].id, now)); now += DAY
  assert.equal(nextStep(data, s.get(), now).kind, 'review')
  const list = reviewSession(data, s.get(), now, seeded(4)); assert.ok(list.length > 0 && list.length <= 20)
  s.update((d) => list.forEach((e) => answer(d, e.card, 'right', now)))
  assert.equal(stats(data, s.get(), now).streak, 1); assert.equal(stats(data, s.get(), now).today, list.length)
})
test('reading list: readable first, and knowing words makes a sentence easier', () => {
  const s = createStore(null, demoState(data, NOW)), list = readingList(data, s.get())
  assert.ok(list[0].readable); assert.ok(list.findIndex((x) => !x.readable) > 30); assert.ok(!list.slice(list.findIndex((x) => !x.readable)).some((x) => x.readable))
  const one = list.find((x) => x.readable && x.sentence.n > 4).sentence, before = difficulty(data, s.get(), one)
  s.update((d) => one.tokens.forEach((t) => t.w && markKnown(d, t.w, NOW))); assert.ok(difficulty(data, s.get(), one) < before)
})
test('letter shapes stay joined and routes are parsed', () => {
  assert.equal(shapes(data.letter('ب')).middle, '\u200dب\u200d'); assert.equal(shapes(data.letter('د')).first, undefined)
  assert.deepEqual(parseRoute('#/ders/kef'), { screen: 'lesson', id: 'kef' }); assert.deepEqual(parseRoute('#/oku/nes_tn_1'), { screen: 'sentence', id: 'nes_tn_1' })
  assert.deepEqual(parseRoute('#/yok'), { screen: 'home', id: null }); assert.deepEqual(parseRoute(''), { screen: 'home', id: null })
})
test('passages: sentences exist, questions have one answer, finishing is counted apart from sentences', () => {
  assert.ok(data.passages.length >= 12); assert.equal(new Set(data.passages.map((p) => p.id)).size, data.passages.length)
  for (const p of data.passages) {
    assert.ok(p.sentences.length >= 3 && p.sentences.every((id) => data.sentence(id)), p.id); assert.ok(p.quiz.length >= 2 && p.intro && p.from, p.id)
    for (const q of p.quiz) { assert.equal(new Set(q.options).size, 3, q.q); assert.equal(q.answer, 0); assert.ok(q.why) }
  }
  const s = createStore(null), before = stats(data, s.get(), NOW); s.update((d) => { d.read[passageKey(data.passages[0].id)] = NOW })
  const after = stats(data, s.get(), NOW); assert.equal(after.sentences, before.sentences); assert.equal(after.passages, 1); assert.ok(passageList(data, s.get())[0].done)
  assert.deepEqual(parseRoute('#/parca/kulube'), { screen: 'passage', id: 'kulube' }); assert.equal(parseRoute('#/parca').screen, 'reader')
})
test('every sentence has a reading and help, every lesson word a meaning', () => {
  for (const s of data.sentences) { assert.ok(s.latin.length > 5, s.id); assert.ok(s.modern || s.same, s.id) }
  for (const l of data.lessons) for (const id of l.words) assert.ok(data.word(id).meaning, id)
})

test('a saved card whose word left the app is not counted as waiting', () => {
  const s = createStore(null)
  s.update((d) => { for (const l of data.lessons) d.lessons[l.id] = NOW; d.cards['k:gone~x'] = { ...newCard(NOW), due: NOW - DAY } })
  assert.equal(stats(data, s.get(), NOW).due, 0); assert.equal(stats(data, s.get(), NOW).words, 0)
  assert.notEqual(nextStep(data, s.get(), NOW).kind, 'review')
  assert.equal(reviewSession(data, s.get(), NOW, seeded(1)).length, 0)
})

test('meaning questions have one right answer and count on the card of the word', () => {
  const stems = (t) => t.replace(/ç/g, 'c').split(/[ ,]+/).filter((x) => x.length > 2).map((x) => x.slice(0, 3))
  let asked = 0
  for (const l of data.lessons.filter((x) => x.meanings)) {
    assert.ok(l.words.length >= 10); assert.ok(l.words.every((id) => data.word(id).old && data.word(id).meaning))
    for (const id of l.words) for (let seed = 0; seed < 4; seed++) {
      const e = meaningExercise(data, id, seeded(seed)); assert.ok(e, id); asked++
      assert.equal(e.card, `k:${id}`); assert.equal(new Set(e.options).size, 3); assert.equal(check(e, e.answer, data), 'right')
      for (const o of e.options) if (o !== e.answer) { assert.equal(check(e, o, data), 'wrong'); assert.ok(!stems(o).some((x) => stems(e.answer).includes(x)), `${e.answer} / ${o}`) }
    }
    const list = lessonSession(data, l.id, seeded(7)); assert.ok(list.length >= 12 && list.length <= 20); assert.ok(list.filter((e) => e.kind === 'quiz' && e.card).length >= 4)
  }
  assert.ok(asked > 300)
})
test('an old word at box 2 is asked for its meaning in the review', () => {
  const id = data.lessons.find((l) => l.meanings).words[0], s = after27(); s.cards[`k:${id}`] = { box: 2, due: NOW - 1, seen: 3, wrong: 0, last: 1 }
  const [e] = reviewSession(data, s, NOW, seeded(2)); assert.equal(e.kind, 'quiz'); assert.equal(e.card, `k:${id}`)
})
function after27() { const s = empty(); for (const l of data.lessons) s.lessons[l.id] = 1; return s }
test('a corrected reading keeps its card', () => {
  const [from, to] = Object.entries(data.report.renamed)[0], s = empty(); s.cards[`k:${from}`] = newCard(NOW)
  assert.ok(!data.word(from) && data.word(to)); assert.ok(moveCards(s, data.report.renamed)); assert.deepEqual(Object.keys(s.cards), [`k:${to}`]); assert.ok(!moveCards(s, data.report.renamed))
})
test('a backup brings its settings to a new phone only; blocked storage stays blocked', () => {
  const old = empty(); old.settings.goal = 40; old.cards.x = newCard(NOW)
  const used = empty(); used.cards.y = newCard(NOW)
  assert.equal(mergeStates(empty(), old).settings.goal, 40); assert.equal(mergeStates(used, old).settings.goal, used.settings.goal)
  const no = () => { throw new Error('no') }, s = createStore({ getItem: no, setItem: no }); s.update((d) => { d.read.a = 1 }); assert.equal(s.problem(), 'blocked')
})
test('the streak counts calendar days', () => {
  const s = empty(), at = new Date(2026, 9, 25, 23, 30)
  for (const back of [0, 1, 2, 4]) s.days[dayKey(new Date(2026, 9, 25 - back, 12))] = 5
  assert.equal(stats(data, s, +at).streak, 3); assert.equal(stats(data, s, +new Date(2026, 9, 26, 0, 10)).streak, 3)
})
