import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { check, seeded } from '../js/engine/exercises.js'
import { dateText, fromArabicDigits, hijriYear, numberSession, rumiDate, rumiYear, toArabicDigits, TOPICS } from '../js/engine/guide.js'
import { letters, normLatin } from '../js/engine/text.js'

const words = JSON.parse(readFileSync(new URL('../data/app/words.json', import.meta.url), 'utf8'))
const key = (a) => letters(a.replace(/ء(?= )/g, '')).join('').replace(/ي/g, 'ى')
const known = new Map()
for (const w of words) for (const a of [w.arabic]) known.set(key(a), [...(known.get(key(a)) || []), w.latin])

test('every example is a corpus word (or the start of a corpus phrase) with that reading', () => {
  const list = TOPICS.flatMap((t) => t.parts.flatMap((p) => [...(p.ex || []), ...(p.words || []), ...(p.rows || []).flatMap((r) => r.ex || [])]))
  assert.ok(list.length > 100)
  for (const [a, l] of list) {
    const k = key(a), n = normLatin(l), ok = (known.get(k) || []).some((x) => normLatin(x) === n) || (/ /.test(a) && words.some((w) => key(w.arabic).startsWith(k) && normLatin(w.latin).startsWith(n)))
    assert.ok(ok, `${a} ${l}: ${known.get(k)}`)
  }
})
test('topics have what the screen needs', () => {
  assert.equal(new Set(TOPICS.map((t) => t.id)).size, TOPICS.length)
  for (const t of TOPICS) { assert.ok(t.title && t.about && t.parts.length); for (const p of t.parts) assert.ok(p.p || p.rows || p.words || p.list) }
})
test('number practice: different numbers, one right answer, three options', () => {
  for (let seed = 0; seed < 200; seed++) {
    const list = numberSession(seeded(seed)); assert.equal(list.length, 10)
    for (const e of list) { assert.equal(e.kind, 'quiz'); assert.equal(e.card, null); assert.equal(new Set(e.options).size, 3); assert.equal(e.options.filter((o) => check(e, o, null) === 'right').length, 1); assert.ok(e.options.every((o) => !/undefined|NaN/.test(o)))
      const m = e.q.match(/\[\[(.*?)\]\]/); if (m) assert.equal(fromArabicDigits(m[1]), e.answer); else assert.equal(e.answer, `[[${toArabicDigits(parseInt(e.q))}]]`) }
  }
  assert.equal(numberSession(seeded(1), 4).length, 4)
})
test('Rumi dates of known events', () => {
  assert.equal(dateText(rumiDate(1256, 0, 1)), '13 Mart 1840') // the first day
  assert.equal(dateText(rumiDate(1324, 4, 10)), '23 Temmuz 1908') // the constitution restored
  assert.equal(dateText(rumiDate(1325, 0, 31)), '13 Nisan 1909') // the 31 March incident
  assert.equal(dateText(rumiDate(1332, 11, 15)), '28 Şubat 1917'); assert.equal(rumiDate(1332, 11, 16), null)
  assert.equal(dateText(rumiDate(1333, 0, 1)), '1 Mart 1917'); assert.equal(rumiDate(1333, 10, 1), null)
  assert.equal(dateText(rumiDate(1334, 10, 1)), '1 Ocak 1918'); assert.equal(dateText(rumiDate(1338, 5, 30)), '30 Ağustos 1922')
  assert.equal(dateText(rumiDate(1315, 11, 29)), '13 Mart 1900'); assert.equal(rumiDate(1316, 11, 29), null); assert.equal(rumiDate(1324, 1, 31), null); assert.equal(rumiDate(1200, 0, 1), null)
})
test('Rumi days follow one another without a gap from 1256 to 1341', () => {
  let last = null
  for (let y = 1256; y <= 1341; y++) for (const m of y < 1334 ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] : [10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) for (let d = 1; d <= 31; d++) {
    const g = rumiDate(y, m, d); if (!g) continue
    const t = Date.UTC(g.year, g.month - 1, g.day); if (last !== null) assert.equal(t - last, 86400e3, `${d}.${m}.${y}`); last = t
  }
})
test('years as a range', () => {
  assert.equal(rumiYear(1324).text, '1908-1909'); assert.equal(rumiYear(1333).text, '1917'); assert.equal(dateText(rumiYear(1332).to), '28 Şubat 1917'); assert.equal(rumiYear(1340).text, '1924'); assert.equal(rumiYear(1342), null)
  assert.equal(dateText(hijriYear(1445).from), '19 Temmuz 2023'); assert.equal(hijriYear(1326).text, '1908-1909'); assert.equal(hijriYear(0), null); assert.equal(hijriYear(1.5), null)
})
