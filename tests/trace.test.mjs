import assert from 'node:assert/strict'
import test from 'node:test'
import { compare, compareFreely, feedback, paint, pieces, SIZE } from '../js/engine/trace.js'

// A bowl with a dot under it, like ب.
const bowl = Array.from({ length: 21 }, (_, i) => [0.85 - 0.7 * i / 20, 0.35 + 0.15 * Math.sin(Math.PI * i / 20)]), dot = [[0.5, 0.72]]
const model = paint([bowl, dot], 0.07), shift = (line, dx, dy) => line.map(([x, y]) => [x + dx, y + dy])
const run = (strokes) => compare(model, paint(strokes))

test('the model has two pieces', () => assert.equal(pieces(model).list.length, 2))
test('a complete trace is good, also a shaky or slightly shifted one', () => {
  assert.equal(run([bowl, dot]).result, 'good')
  assert.equal(run([shift(bowl, 0.03, -0.03), shift(dot, -0.03, 0.03)]).result, 'good')
  assert.equal(run([bowl.map(([x, y], i) => [x, y + (i % 2 ? 0.02 : -0.02)]), dot]).result, 'good')
})
test('half a trace is not good and names the side', () => {
  const r = run([bowl.slice(0, 9), dot]); assert.equal(r.result, 'again'); assert.equal(r.missedSide, 'left'); assert.match(feedback(r), /Sol taraf/)
})
test('scribbling over everything is not accepted', () => {
  const scribble = Array.from({ length: 41 }, (_, i) => [i % 2 ? 0.98 : 0.02, i / 40]); const r = run([scribble])
  assert.equal(r.result, 'again'); assert.ok(r.outside > 0.4); assert.match(feedback(r), /dışına/)
})
test('a forgotten dot is noticed', () => {
  const r = run([bowl]); assert.equal(r.result, 'almost'); assert.deepEqual(r.missedMarks, [{ above: false, several: false }]); assert.equal(feedback(r), 'Az kaldı. Alttaki nokta eksik kaldı.')
  assert.ok(r.missed[Math.round(0.72 * SIZE) * SIZE + SIZE / 2])
})
test('nothing drawn, only a dot drawn', () => { assert.equal(run([]).result, 'empty'); assert.equal(run([dot]).result, 'again') })
test('from memory: another place and size are fine, a forgotten dot is still noticed', () => {
  const small = (line) => line.map(([x, y]) => [0.05 + x * 0.6, 0.35 + y * 0.6])
  assert.equal(compareFreely(model, [small(bowl), small(dot)]).result, 'good')
  const r = compareFreely(model, [small(bowl)]); assert.equal(r.result, 'almost'); assert.equal(r.missedMarks.length, 1)
  assert.notEqual(compareFreely(model, [[[0.2, 0.2], [0.8, 0.8]]]).result, 'good')
  assert.equal(compareFreely(model, []).result, 'empty')
})
