import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { loadData } from '../js/engine/data.js'
import { check, seeded } from '../js/engine/exercises.js'
import { allLines, lineArabic, lineExercise, lineLatin, lineSession, lookDistance, readyLines } from '../js/engine/lines.js'
import { empty } from '../js/engine/store.js'
import { newCard } from '../js/engine/srs.js'
import { compareReading, plausible } from '../js/engine/text.js'

const data = await loadData(async (n) => JSON.parse(readFileSync(new URL(`../data/app/${n}.json`, import.meta.url), 'utf8')))
const lines = allLines(data)
const after = (n) => { const s = empty(); data.lessons.slice(0, n).forEach((l) => { s.lessons[l.id] = 1 }); return s }

test('every line is an unbroken, undoubted piece of one sentence', () => {
  assert.ok(lines.length > 1000); assert.equal(new Set(lines.map((l) => l.id)).size, lines.length)
  for (const l of lines) {
    const s = data.sentence(l.sid)
    assert.ok(l.tokens.length >= 3 && l.tokens.length <= 6)
    l.tokens.forEach((t, i) => { assert.equal(t, s.tokens[l.from + i]); assert.ok(!t.p && !t.bad && data.word(t.w)) })
    assert.ok(!/^(ve|de|da) | (ve|bir)$/i.test(lineLatin(l)), lineLatin(l))
  }
})
test('a wrong reading differs in one word, and that word really does not fit the print', () => {
  let made = 0
  lines.filter((_, i) => i % 6 === 0).forEach((l, i) => {
    const e = lineExercise(data, l, 19, seeded(i)); if (!e) return
    made++; assert.equal(new Set(e.options).size, 3); assert.equal(e.options.filter((o) => o === e.answer).length, 1)
    const changed = e.options.filter((o) => o !== e.answer).map((o) => {
      const w = o.split(' '), at = l.tokens.map((t, k) => k).filter((k) => l.tokens[k].l !== w[k])
      assert.equal(w.length, l.tokens.length); assert.equal(at.length, 1)
      assert.ok(!plausible(w[at[0]], l.tokens[at[0]].a), `${w[at[0]]} = ${l.tokens[at[0]].a}`); return at[0]
    })
    assert.notEqual(changed[0], changed[1])
    assert.equal(check(e, e.answer, data), 'right'); assert.equal(check(e, e.options.find((o) => o !== e.answer), data), 'wrong')
  })
  assert.ok(made > 180)
})
test('a dot counts less than another letter', () => {
  assert.equal(lookDistance('بر', 'بر'), 0); assert.ok(lookDistance('بر', 'تر') < lookDistance('بر', 'سر'))
})
test('a session uses taught letters only, goes from finding to typing and has one right answer each', () => {
  assert.deepEqual(lineSession(data, after(0), seeded(1)), [])
  for (const n of [10, 14, 20]) for (let seed = 0; seed < 5; seed++) {
    const s = after(n), list = lineSession(data, s, seeded(seed)), rank = { find: 0, line: 1, gap: 2 }
    assert.ok(readyLines(data, s).every((l) => l.stage < n))
    if (n === 20) assert.equal(list.length, 9)
    assert.deepEqual(list.map((e) => rank[e.kind]), list.map((e) => rank[e.kind]).sort())
    assert.equal(new Set(list.map((e) => e.line.sid)).size, list.length)
    for (const e of list) {
      assert.ok(e.line.stage < n); assert.equal(check(e, e.answer, data), 'right'); assert.equal(e.card, null)
      if (e.kind === 'find') { assert.equal(e.line.tokens[e.answer].l, e.latin); e.line.tokens.forEach((t, i) => i !== e.answer && assert.ok(!plausible(e.latin, t.a), lineArabic(e.line))) }
      if (e.kind === 'gap') { assert.equal(check(e, '', data), 'wrong'); assert.equal(compareReading(e.line.tokens[e.at].l, e.answer), 'right') }
    }
  }
})
test('a word in repetition is reviewed by its line, others make no card', () => {
  const s = after(20); for (const l of data.lessons) for (const w of l.words) s.cards[`k:${w}`] = newCard(1)
  const list = lineSession(data, s, seeded(3))
  assert.ok(list.some((e) => e.card)); for (const e of list) assert.ok(!e.card || (s.cards[e.card] && e.card === `k:${e.word}`))
})
