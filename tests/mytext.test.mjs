import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { loadData } from '../js/engine/data.js'
import { analyse, cleanText, guess, loadTexts, lookUp, MAX_SAVED, MAX_TEXT, saveTexts, spellKey, withText } from '../js/engine/mytext.js'
import { compareReading, plausible } from '../js/engine/text.js'

const data = await loadData(async (n) => JSON.parse(readFileSync(new URL(`../data/app/${n}.json`, import.meta.url), 'utf8')))
const words = (t) => analyse(data, t).items.filter((x) => x.type === 'word')

test('nothing of the text is lost and marks, numbers and lines are told apart', () => {
  const t = 'بر قادين، ١٩٠٨ سنه‌سنده\nگلدى! (abc)', r = analyse(data, t)
  assert.equal(r.items.map((x) => x.text).join(''), t); assert.equal(r.items.find((x) => x.type === 'number').value, '1908'); assert.equal(r.items.filter((x) => x.type === 'break').length, 1); assert.equal(r.words, 4)
  assert.equal(analyse(data, '').words, 0); assert.equal(analyse(data, 'merhaba <b>').words, 0); assert.equal(analyse(data, '\u064e \u200c').words, 0)
})
test('codepoint variants, vowel marks, stretched and presentation letters do not matter', () => {
  for (const t of ['كتاب', 'کتاب', 'كِتَاب', 'كتـــاب', '\ufedb\ufe98\ufe8e\ufe8f']) assert.equal(spellKey(cleanText(t)), 'كتاب', t)
  assert.equal(spellKey('قادین'), spellKey('قادين')); assert.equal(spellKey('سنه\u200cسنده'), spellKey('سنهسنده'))
})
test('every corpus word is recognised with all its readings, the most frequent first', () => {
  for (const w of data.words.filter((x) => x.pos !== 'PHRASE' && !x.arabic.includes(' '))) { const r = lookUp(data, w.arabic); assert.equal(r.how, 'corpus', w.id); assert.ok(r.words.includes(w), w.id); assert.ok(r.words.every((x, i) => !i || r.words[i - 1].count >= x.count)) }
})
test('a fixed phrase stays together', () => { const [w] = words('حقوق مليه'); assert.equal(w.how, 'corpus'); assert.equal(w.words[0].pos, 'PHRASE'); assert.equal(words('حقوق\nمليه').length, 2) })
test('unknown words are never presented as found', () => {
  const [w] = words('ققققق'); assert.equal(w.how, 'unknown'); assert.deepEqual([w.words, w.guesses], [[], []])
})
test('guesses on held-out corpus words: nouns right at least 90 %, verbs 92 %', () => {
  const by = new Map(), score = { noun: [0, 0], verb: [0, 0] }
  for (const w of data.words) if (w.pos !== 'PHRASE') by.set(spellKey(w.arabic), [...(by.get(spellKey(w.arabic)) || []), w])
  for (const [k, ws] of by) {
    const list = guess(data, k, k), [g] = list; if (!g) continue
    assert.ok(list.every((x) => data.word(x.stem.id) === x.stem && spellKey(x.stem.arabic) !== k && plausible(x.latin, k)), k)
    const s = score[g.suffix.verb ? 'verb' : 'noun']; s[1]++; if (ws.some((w) => compareReading(g.latin, w.latin) === 'right')) s[0]++
  }
  const { noun, verb } = score
  assert.ok(noun[1] > 800 && noun[0] / noun[1] >= 0.9, `noun ${noun}`); assert.ok(verb[1] > 700 && verb[0] / verb[1] >= 0.92, `verb ${verb}`)
})
test('verb forms the corpus lacks: tenses, negation, voice, irregular stems, print variants', () => {
  const forms = { گيتمشدى: 'gitmişti', 'گيده\u200cجكلر': 'gidecekler', گيدهجكلر: 'gidecekler', 'گورمه\u200cمشدم': 'görmemiştim', 'ياپه\u200cميه\u200cجغز': 'yapamayacağız', ياپيلمشدر: 'yapılmıştır', ييدكدن: 'yedikten', ييورز: 'yiyoruz', ديديلر: 'dediler', ايستردى: 'isterdi', باقارق: 'bakarak', قالماز: 'kalmaz', آليرلر: 'alırlar', اوقور: 'okur', سويلنير: 'söylenir', ايديلير: 'edilir', اولنور: 'olunur' }
  for (const [ar, latin] of Object.entries(forms)) { const r = lookUp(data, ar); assert.equal(r.how, 'guess', latin); assert.equal(r.guesses[0].latin, latin) }
  assert.deepEqual(guess(data, 'گلدك').map((g) => g.latin), ['geldik', 'geldin']); assert.deepEqual(guess(data, 'ياپدق').map((g) => g.latin), ['yaptık'])
})
test('nouns known only from inflected forms carry other suffixes', () => { for (const [ar, latin] of [['باشمه', 'başıma'], ['عسكرلر', 'askerler'], ['پدرم', 'pederim'], ['گوڭلم', 'gönlüm']]) assert.equal(lookUp(data, ar).guesses[0]?.latin, latin) })
test('a guess names the plain dictionary form, not the inflected corpus word', () => {
  for (const [ar, root] of [['گيتمشدى', 'gitmek'], ['باشمه', 'baş'], ['ياپيلمشدر', 'yapmak'], ['گوڭلم', 'gönül']]) assert.equal(guess(data, ar)[0].root, root)
})
test('long text is cut and stays fast', () => {
  const t = 'كتابلردن قققق '.repeat(2000), t0 = performance.now(), r = analyse(data, t); assert.ok(performance.now() - t0 < 500); assert.ok(r.items.map((x) => x.text).join('').length <= MAX_TEXT)
})
test('saved texts: newest first, at most ten, no doubles, broken or blocked storage is harmless', () => {
  let list = []; for (let i = 0; i < 14; i++) list = withText(list, `م${i}`, 5); assert.equal(list.length, MAX_SAVED); assert.equal(new Set(list.map((x) => x.id)).size, MAX_SAVED)
  list = withText(list, 'م9', 99); assert.equal(list[0].text, 'م9'); assert.equal(list.filter((x) => x.text === 'م9').length, 1)
  const box = {}, ok = { getItem: (k) => box[k] ?? null, setItem: (k, v) => { box[k] = v } }; assert.ok(saveTexts(ok, list)); assert.deepEqual(loadTexts(ok), list)
  const bad = { getItem() { throw new Error('x') }, setItem() { throw new Error('x') } }; assert.equal(saveTexts(bad, list), false); assert.deepEqual(loadTexts(bad), []); assert.deepEqual(loadTexts(null), [])
  for (const v of ['{', '5', '{"a":1}', '[null,{"text":3},{"text":"x"}]']) assert.deepEqual(loadTexts({ getItem: () => v }), [])
})
