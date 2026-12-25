import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compareReading, letters, normLatin, plausible } from '../js/engine/text.js'
import { STEPS, due, newCard, review } from '../js/engine/srs.js'
import { BACKUP, KEY, createStore, empty, mergeStates, parseState } from '../js/engine/store.js'
import { loadData } from '../js/engine/data.js'
import { addWord, answer, dayKey, difficulty, dueCards, finishLesson, markKnown, moveCards, passageKey, passageList, readingList, startText, stats } from '../js/engine/progress.js'
import { check, lessonSession, meaningExercise, reviewSession, seeded } from '../js/engine/exercises.js'
import { unitList, weakCards } from '../js/engine/course.js'
import { parseRoute } from '../js/engine/router.js'
import { demoState } from '../js/engine/demo.js'

const data = await loadData(async (n) => JSON.parse(readFileSync(new URL(`../data/app/${n}.json`, import.meta.url), 'utf8')))
const NOW = Date.UTC(2026, 11, 25, 9), DAY = 86400e3
const memory = (init = {}) => { const m = { ...init }; return { m, getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = String(v) } } }

test('readings forgive circumflex, apostrophe and case, not other words', () => {
  assert.equal(compareReading('Mana', "ma'nâ"), 'right')
  assert.equal(compareReading(' HAYAT-I ', 'hayat-ı'), 'right')
  for (const [now, old] of [['ispat', 'isbat'], ['esbap', 'esbâb'], ['kıymettar', 'kıymetdar'], ['müfit', 'müfid'], ['beşeriyet', 'beşeriyyet'], ['tevhit', 'tevhid'], ['hal', 'hâl']]) assert.equal(compareReading(now, old), 'right', now)
  for (const [a, b] of [['at', 'ad'], ['kap', 'kab'], ['ada', 'ata'], ['kadın', 'katın']]) assert.equal(compareReading(a, b), 'wrong', a)
  assert.equal(compareReading('dogru', 'doğru'), 'near')
  assert.equal(compareReading('gün', 'güz'), 'wrong')
  assert.equal(compareReading('', 'o'), 'wrong')
})
test('spelling check accepts real pairs and rejects misaligned ones', () => {
  for (const [l, a] of [['bir', 'بر'], ['olduğu', 'اولديغى'], ['sonra', 'صوكره'], ['edecek', 'ايده\u200cجك'], ['aile', 'عائله'], ['hizmet', 'خدمت'], ['doğru', 'طوغرو']]) assert.ok(plausible(l, a), l)
  for (const [l, a] of [['bu', 'بر'], ['sigara', 'سيغاره\u200cمى'], ['var', 'واردر'], ['her', 'هرشيئى'], ['olduğu', 'ولديغى'], ['onlara', 'اونلر'], ['meseleye', 'مسئله']]) assert.ok(!plausible(l, a), l)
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

test('every topic gives a full, answerable session with one right option and no letter or build exercises', () => {
  assert.equal(data.lessons.length, 12)
  const allWords = data.lessons.flatMap((l) => l.words)
  assert.equal(new Set(allWords).size, allWords.length)
  for (const l of data.lessons) for (const seed of [1, 2, 3]) {
    const list = lessonSession(data, l.id, seeded(seed))
    assert.ok(list.length >= 12 && list.length <= 20, `${l.id}: ${list.length}`)
    for (const e of list) {
      assert.ok(!['sound', 'glyph', 'build'].includes(e.kind), e.kind)
      assert.equal(check(e, e.answer, data), 'right')
      if (e.options) { assert.ok(e.options.length >= 2, `${l.id} ${e.kind}`); assert.equal(new Set(e.options).size, e.options.length); assert.equal(e.options.filter((o) => check(e, o, data) === 'right').length, 1, `${l.id} ${e.kind}`) }
      if (e.kind === 'read') for (const o of e.options) if (o !== e.answer) assert.ok(!data.readings(data.word(e.word).arabic).has(o), `${o} is also right`)
    }
  }
})
test('typing accepts every reading of the same spelling', () => {
  const w = data.words.find((x) => x.latin === 'de' && x.arabic === 'ده')
  assert.equal(check({ kind: 'type', word: w.id, answer: 'de' }, 'da', data), 'right')
})
test('finishing a topic fills word repetition; reviewing updates streak and today count', () => {
  const s = createStore(null); let now = NOW
  s.update((d) => finishLesson(d, data, data.lessons[0].id, now))
  assert.ok(Object.keys(s.get().cards).every((id) => id.startsWith('k:')))
  now += DAY
  const list = reviewSession(data, s.get(), now, seeded(4)); assert.ok(list.length > 0 && list.length <= 20)
  assert.ok(list.every((e) => !['sound', 'glyph', 'build'].includes(e.kind)))
  s.update((d) => list.forEach((e) => answer(d, e.card, 'right', now)))
  assert.equal(stats(data, s.get(), now).streak, 1); assert.equal(stats(data, s.get(), now).today, list.length)
})

test('every passage and sentence is open for an empty state, ordered easiest first; knowing words lowers difficulty', () => {
  const s = createStore(null)
  const passages = passageList(data, s.get()), sentences = readingList(data, s.get())
  assert.equal(passages.length, data.passages.length); assert.equal(sentences.length, data.sentences.length)
  assert.ok(passages.every((x, i) => !i || passages[i - 1].difficulty <= x.difficulty))
  assert.ok(sentences.every((x, i) => !i || sentences[i - 1].difficulty <= x.difficulty))
  const one = sentences.find((x) => x.sentence.n > 4).sentence, before = difficulty(data, s.get(), one)
  s.update((d) => one.tokens.forEach((t) => t.w && markKnown(d, t.w, NOW)))
  assert.ok(difficulty(data, s.get(), one) < before)
})

test('start text: last opened unfinished passage or sentence, otherwise easiest unread passage', () => {
  const s = empty(), passages = passageList(data, s), sentences = readingList(data, s)
  const first = startText(data, s)
  assert.equal(first.kind, 'passage'); assert.equal(first.passage.id, passages[0].passage.id); assert.equal(first.resume, false)
  // Last opened unfinished passage wins over easiest unread
  s.lastRead = passageKey(passages[3].passage.id)
  const resumedPassage = startText(data, s)
  assert.equal(resumedPassage.kind, 'passage'); assert.equal(resumedPassage.passage.id, passages[3].passage.id); assert.equal(resumedPassage.resume, true)
  // Once finished, falls back to easiest unread passage
  s.read[passageKey(passages[3].passage.id)] = NOW
  assert.equal(startText(data, s).passage.id, passages[0].passage.id); assert.equal(startText(data, s).resume, false)
  // Last opened unfinished sentence wins over easiest unread passage
  s.lastRead = sentences[5].sentence.id
  const resumedSentence = startText(data, s)
  assert.equal(resumedSentence.kind, 'sentence'); assert.equal(resumedSentence.sentence.id, sentences[5].sentence.id); assert.equal(resumedSentence.resume, true)
  // Once sentence is finished, falls back to easiest unread passage
  s.read[sentences[5].sentence.id] = NOW
  assert.equal(startText(data, s).passage.id, passages[0].passage.id)
  // Removed or unknown lastRead falls back cleanly
  s.lastRead = 'parca:yok-boyle-bir-parca'
  assert.equal(startText(data, s).passage.id, passages[0].passage.id)
  // When all passages are read, picks easiest unread sentence
  for (const p of data.passages) s.read[passageKey(p.id)] = NOW
  const fallbackSentence = startText(data, s)
  assert.equal(fallbackSentence.kind, 'sentence'); assert.equal(fallbackSentence.sentence.id, sentences[0].sentence.id); assert.equal(fallbackSentence.resume, false)
})

test('old progress with letter cards and removed lessons loads cleanly, ignores removed items and never deletes them', () => {
  const wId = data.lessons[0].words[0], sId = data.sentences[0].id, pId = data.passages[0].id
  const old = {
    app: 'matbu', version: 1,
    lessons: { 'ilk-harfler': NOW - 5 * DAY, kef: NOW - 4 * DAY, 'ekler-1': NOW - 2 * DAY },
    cards: {
      'h:ا': { box: 1, due: NOW - DAY, seen: 5, wrong: 3, last: NOW - DAY },
      'h:ك': { box: 0, due: NOW - DAY, seen: 4, wrong: 2, last: NOW - DAY },
      [`k:${wId}`]: { box: 3, due: NOW - 1000, seen: 6, wrong: 0, last: NOW - DAY },
    },
    read: { [sId]: NOW - DAY, [passageKey(pId)]: NOW - DAY },
    days: { [dayKey(NOW)]: 15 },
    exams: { 'ilk-harfler': 95, kef: 85, 'eski-cogullar': 90 },
    settings: { theme: 'dark', size: 1.2, hideLatin: false, goal: 40 },
  }
  const st = memory({ [KEY]: JSON.stringify(old) }), store = createStore(st)
  const state = store.get()
  assert.equal(store.problem(), null)
  // Useful data is kept
  assert.equal(state.settings.theme, 'dark'); assert.equal(state.settings.goal, 40)
  assert.ok(state.cards[`k:${wId}`]); assert.ok(state.read[sId]); assert.ok(state.read[passageKey(pId)]); assert.equal(state.exams['eski-cogullar'], 90)
  // Removed letter cards and removed lessons are NOT counted or shown
  const s = stats(data, state, NOW)
  assert.equal(s.lessons, 1); assert.equal(s.words, 1); assert.equal(s.wordsKnown, 1); assert.equal(s.due, 1); assert.equal(s.sentences, 1); assert.equal(s.passages, 1); assert.equal(s.today, 15)
  assert.deepEqual(dueCards(data, state, NOW), [`k:${wId}`])
  assert.deepEqual(reviewSession(data, state, NOW, seeded(1)).map((e) => e.card), [`k:${wId}`])
  assert.deepEqual(weakCards(data, state), [])
  assert.equal(unitList(data, state)[0].done, 1); assert.equal(unitList(data, state)[1].best, 90)
  // Removed data is NOT deleted from storage even after a new update or backup export
  store.update((d) => { d.days[dayKey(NOW)] = 16 })
  const saved = JSON.parse(st.m[KEY])
  assert.ok(saved.cards['h:ا'] && saved.cards['h:ك'] && saved.lessons['ilk-harfler'] && saved.lessons.kef && saved.exams.kef === 85)
  // Importing old backup into a fresh store preserves everything
  const fresh = createStore(memory())
  assert.equal(fresh.importText(JSON.stringify(old)), true)
  assert.ok(fresh.get().cards['h:ا'] && fresh.get().cards[`k:${wId}`] && fresh.get().lessons['ilk-harfler'])
})

test('routes and old addresses map to sensible screens', () => {
  assert.deepEqual(parseRoute(''), { screen: 'reader', id: null })
  assert.deepEqual(parseRoute('#/'), { screen: 'reader', id: null })
  assert.deepEqual(parseRoute('#/oku'), { screen: 'reader', id: null })
  assert.deepEqual(parseRoute('#/oku/nes_tn_1'), { screen: 'sentence', id: 'nes_tn_1' })
  assert.deepEqual(parseRoute('#/parca/kulube'), { screen: 'passage', id: 'kulube' })
  assert.deepEqual(parseRoute('#/parca'), { screen: 'reader', id: null })
  assert.deepEqual(parseRoute('#/konular'), { screen: 'topics', id: null })
  assert.deepEqual(parseRoute('#/ders/ekler-1'), { screen: 'lesson', id: 'ekler-1' })
  assert.deepEqual(parseRoute('#/dersler'), { screen: 'topics', id: null })
  assert.deepEqual(parseRoute('#/harfler'), { screen: 'topics', id: null })
  assert.deepEqual(parseRoute('#/harfler/%D8%A7'), { screen: 'topics', id: null })
  assert.deepEqual(parseRoute('#/ciz'), { screen: 'practice', id: null })
  assert.deepEqual(parseRoute('#/ciz/%D8%A7'), { screen: 'practice', id: null })
  assert.deepEqual(parseRoute('#/eslestir'), { screen: 'practice', id: null })
  assert.deepEqual(parseRoute('#/calis/harf'), { screen: 'practice', id: null })
  assert.deepEqual(parseRoute('#/rehber'), { screen: 'topics', id: null })
  assert.deepEqual(parseRoute('#/rehber/rakamlar'), { screen: 'guide', id: 'rakamlar' })
  assert.deepEqual(parseRoute('#/yok'), { screen: 'reader', id: null })
})

test('passages: sentences exist, questions have one answer, finishing is counted apart from sentences', () => {
  assert.ok(data.passages.length >= 12); assert.equal(new Set(data.passages.map((p) => p.id)).size, data.passages.length)
  for (const p of data.passages) {
    assert.ok(p.sentences.length >= 3 && p.sentences.every((id) => data.sentence(id)), p.id); assert.ok(p.quiz.length >= 2 && p.intro && p.from, p.id)
    for (const q of p.quiz) { assert.equal(new Set(q.options).size, 3, q.q); assert.equal(q.answer, 0); assert.ok(q.why) }
  }
  const s = createStore(null), before = stats(data, s.get(), NOW); s.update((d) => { d.read[passageKey(data.passages[0].id)] = NOW })
  const after = stats(data, s.get(), NOW); assert.equal(after.sentences, before.sentences); assert.equal(after.passages, 1)
  assert.ok(passageList(data, s.get()).find((x) => x.passage.id === data.passages[0].id).done)
})

test('every sentence has a reading and help, every lesson word a meaning', () => {
  for (const s of data.sentences) { assert.ok(s.latin.length > 5, s.id); assert.ok(s.modern || s.same, s.id) }
  for (const l of data.lessons) for (const id of l.words) if (l.meanings || data.word(id).pos === 'PHRASE') assert.ok(data.word(id).meaning, id)
})
test('suffix lessons practise every ending they teach, izafet phrases start differently, sample boxes give their reading', () => {
  const latin = (id) => data.lesson(id).words.map((x) => data.word(x).latin)
  const taught = { 'ekler-1': [/l[ae]r$/, /[dt][ae]$/, /[dt][ae]n$/, /[ıiuü]n$/], 'ekler-2': [/[dt][ıiuü]$/, /[dt][ıiuü]m$/, /m[ıiuü]ş$/, /yor$/, /s[ae]$/], 'ekler-3': [/[ae]r[ae]k$/, /[ae]c[ae]k$/, /[ıiuü]p$/, /[dt][ıiuü]r$/] }
  for (const [id, ends] of Object.entries(taught)) for (const e of ends) assert.ok(latin(id).filter((x) => e.test(x)).length >= 2, `${id} ${e}`)
  assert.equal(new Set(latin('izafet').map((x) => x[0])).size, 12)
  for (const l of data.lessons) for (const c of l.cards.filter((x) => x.show)) {
    const known = data.words.filter((w) => w.arabic === c.show || c.show.split(' ').includes(w.arabic)), text = normLatin(`${c.title} ${c.body}`)
    assert.ok(known.some((w) => compareReading(text.split(' ').find((t) => compareReading(t, w.latin) !== 'wrong') || '', w.latin) !== 'wrong' || text.includes(normLatin(w.latin))), `${l.id}: ${c.show}`)
  }
})

test('a saved card whose word left the app is not counted as waiting', () => {
  const s = createStore(null)
  s.update((d) => { d.cards['k:gone~x'] = { ...newCard(NOW), due: NOW - DAY } })
  assert.equal(stats(data, s.get(), NOW).due, 0); assert.equal(stats(data, s.get(), NOW).words, 0)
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
  const id = data.lessons.find((l) => l.meanings).words[0], s = empty()
  s.cards[`k:${id}`] = { box: 2, due: NOW - 1, seen: 3, wrong: 0, last: 1 }
  const [e] = reviewSession(data, s, NOW, seeded(2)); assert.equal(e.kind, 'quiz'); assert.equal(e.card, `k:${id}`)
})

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

test('the streak counts calendar days and demo works for ordinary and finished progress', () => {
  const s = empty(), at = new Date(2026, 9, 25, 23, 30)
  for (const back of [0, 1, 2, 4]) s.days[dayKey(new Date(2026, 9, 25 - back, 12))] = 5
  assert.equal(stats(data, s, +at).streak, 3); assert.equal(stats(data, s, +new Date(2026, 9, 26, 0, 10)).streak, 3)
  const mid = demoState(data, NOW, 5), done = demoState(data, NOW, 27)
  assert.equal(stats(data, mid, NOW).lessons, 5); assert.ok(stats(data, mid, NOW).due > 0); assert.ok(startText(data, mid).resume)
  assert.equal(stats(data, done, NOW).lessons, data.lessons.length); assert.equal(stats(data, done, NOW).passages, data.passages.length)
})
