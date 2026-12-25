import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { loadData } from '../js/engine/data.js'
import { check, seeded } from '../js/engine/exercises.js'
import * as linesMod from '../js/engine/lines.js'
import { allLines, lineExercise, lineLatin, lineSession, lookDistance, readyLines } from '../js/engine/lines.js'
import { empty } from '../js/engine/store.js'
import { newCard } from '../js/engine/srs.js'
import { compareReading, normLatin, plausible } from '../js/engine/text.js'

const data = await loadData(async (n) => JSON.parse(readFileSync(new URL(`../data/app/${n}.json`, import.meta.url), 'utf8')))
const lines = allLines(data)

test('every line is an unbroken, undoubted piece of one sentence and never starts with a postposition', () => {
  assert.ok(lines.length > 1000); assert.equal(new Set(lines.map((l) => l.id)).size, lines.length)
  const badStart = new Set(['ve', 'de', 'da', 'kadar', 'gibi', 'için', 'sonra', 'evvel', 'göre', 'karşı', 'doğru', 'beri', 'dolayı', 'rağmen', 'üzere', 'dair'])
  for (const l of lines) {
    const s = data.sentence(l.sid)
    assert.ok(l.tokens.length >= 3 && l.tokens.length <= 6)
    l.tokens.forEach((t, i) => { assert.equal(t, s.tokens[l.from + i]); assert.ok(!t.p && !t.bad && data.word(t.w)) })
    assert.ok(!badStart.has(normLatin(l.tokens[0].l)), lineLatin(l))
    assert.ok(!/ (ve|bir)$/i.test(lineLatin(l)), lineLatin(l))
  }
})
test('a wrong reading differs in one word, and that word really does not fit the print', () => {
  let made = 0
  lines.filter((_, i) => i % 6 === 0).forEach((l, i) => {
    const e = lineExercise(data, l, seeded(i)); if (!e) return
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
test('a session is open for an empty state, goes from reading to typing with no find exercises, and has one right answer each', () => {
  assert.equal('findExercise' in linesMod, false)
  const s = empty()
  assert.equal(readyLines(data, s).length, lines.length)
  for (let seed = 0; seed < 5; seed++) {
    const list = lineSession(data, s, seeded(seed)), rank = { line: 0, gap: 1 }
    assert.equal(list.length, 9)
    assert.ok(list.every((e) => e.kind === 'line' || e.kind === 'gap'))
    assert.deepEqual(list.map((e) => rank[e.kind]), list.map((e) => rank[e.kind]).sort())
    assert.equal(new Set(list.map((e) => e.line.sid)).size, list.length)
    for (const e of list) {
      assert.equal(check(e, e.answer, data), 'right'); assert.equal(e.card, null)
      if (e.kind === 'gap') { assert.equal(check(e, '', data), 'wrong'); assert.equal(compareReading(e.line.tokens[e.at].l, e.answer), 'right') }
    }
  }
})
test('a word in repetition is reviewed by its line, others make no card', () => {
  const s = empty(); for (const l of data.lessons) for (const w of l.words) s.cards[`k:${w}`] = newCard(1)
  const list = Array.from({ length: 10 }, (_, i) => lineSession(data, s, seeded(i))).flat()
  assert.ok(list.some((e) => e.card)); for (const e of list) assert.ok(!e.card || (s.cards[e.card] && e.card === `k:${e.word}`))
})
