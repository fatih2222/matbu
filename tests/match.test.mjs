import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { loadData } from '../js/engine/data.js'
import { seeded } from '../js/engine/exercises.js'
import { clash, MATCH_MIN, matchPool, matchRounds } from '../js/engine/match.js'
import { finishLesson } from '../js/engine/progress.js'
import { empty } from '../js/engine/store.js'
import { normLatin, plausible } from '../js/engine/text.js'
import { canSpeak, speak, speakButton, spoken } from '../js/ui/speak.js'

const data = await loadData(async (n) => JSON.parse(readFileSync(new URL(`../data/app/${n}.json`, import.meta.url), 'utf8')))
const after = (n) => { const s = empty(); data.lessons.slice(0, n).forEach((l) => finishLesson(s, data, l.id, 1)); return s }

test('matching rounds: met words only, no word twice, every item has one partner', () => {
  for (const mode of ['okunus', 'anlam']) for (const n of [3, 8, 20, 27]) {
    const s = after(n), pool = matchPool(data, s, mode)
    if (n >= 20 || mode === 'okunus') assert.ok(pool.length >= MATCH_MIN, `${mode} ${n}: ${pool.length}`)
    for (let seed = 0; seed < 25; seed++) {
      const rounds = matchRounds(data, s, mode, seeded(seed)), all = rounds.flatMap((r) => r.words)
      if (n >= 20) { assert.equal(rounds.length, 4); assert.ok(rounds.every((r) => r.words.length === 5)) } else if (pool.length >= MATCH_MIN) assert.ok(rounds.length)
      assert.equal(new Set(all).size, all.length)
      for (const r of rounds) {
        assert.deepEqual([...r.left].sort(), [...r.words].sort()); assert.deepEqual([...r.right].sort(), [...r.words].sort())
        for (const a of r.words.map(data.word)) for (const b of r.words.map(data.word)) if (a !== b) {
          assert.ok(!clash(data, a, b, mode)); assert.notEqual(a.arabic, b.arabic); assert.notEqual(normLatin(a.latin), normLatin(b.latin))
          if (mode === 'okunus') assert.ok(!plausible(b.latin, a.arabic), `${a.arabic} / ${b.latin}`)
          else assert.notEqual(a.meaning, b.meaning)
        }
      }
    }
  }
  assert.deepEqual(matchRounds(data, empty(), 'okunus', seeded(1)), [])
})
test('speech: clean text, silent and safe without a voice', () => {
  assert.equal(spoken('hukuk-ı milliye'), 'hukukı milliye'); assert.equal(spoken("ma'lumât"), 'malumât'); assert.equal(spoken('“Kim o?”'), 'Kim o?'); assert.equal(spoken(null), '')
  assert.equal(canSpeak(), false); assert.equal(speakButton('ev'), ''); assert.doesNotThrow(() => speak('ev'))
})
