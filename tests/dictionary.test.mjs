import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { loadData } from '../js/engine/data.js'
import { about, dictionaryForm, phrasesAt, search } from '../js/engine/dictionary.js'
import { dayKey, passageKey } from '../js/engine/progress.js'
import { empty } from '../js/engine/store.js'
import { closing, finishPassage, flow, tie } from '../js/ui/read.js'

const data = await loadData(async (n) => JSON.parse(readFileSync(new URL(`../data/app/${n}.json`, import.meta.url), 'utf8')))
const form = (latin, lemma, pos) => dictionaryForm({ latin, lemma, pos })

test('the dictionary form is a real word or nothing', () => {
  for (const [latin, lemma, pos, is] of [['geldi', 'gel', 'VERB', 'gelmek'], ['bakar', 'bak', 'VERB', 'bakmak'], ['git', 'Git', 'VERB', 'gitmek'], ['gezmeğe', 'gezmek', 'VERB', 'gezmek'], ['olarak', 'ol', 'AUX', 'olmak'], ['değildir', 'değil', 'AUX', 'değil'], ['onun', 'o', 'PRON', 'o'], ['dünyada', 'Dünya', 'NOUN', 'dünya']]) assert.equal(form(latin, lemma, pos), is)
  for (const [latin, lemma, pos] of [['idi', 'y', 'AUX'], ['ise', 'i', 'PART'], ['efendiler', '_', 'X'], ['yok', 'yok', 'VERB'], ['vardı', 'var', 'VERB'], ['donanmaları', 'donan', 'VERB'], ['lakırdı', 'lakır', 'VERB'], ['dö', 'y', 'PROPN'], ['x', undefined, 'NOUN']]) assert.equal(form(latin, lemma, pos), '')
  for (const w of data.words) assert.match(dictionaryForm(w), /^$|^o$|^\p{L}[\p{L}'’ -]+$/u, w.id)
})
test('search shows at most two forms of a root, the word page has the others', () => {
  for (const q of ['gel', 'göz', 'et', 'ol', 'bir', 'بر', 'كوز']) {
    const seen = {}
    for (const w of search(data, q)) { const f = dictionaryForm(w); if (f) seen[f] = (seen[f] || 0) + 1 }
    assert.ok(Object.values(seen).every((n) => n <= 2), q)
  }
  const [w] = search(data, 'geldi'), root = dictionaryForm(w), all = data.words.filter((x) => dictionaryForm(x) === root)
  assert.equal(root, 'gelmek'); assert.equal(about(data, w).forms.length, all.length - 1)
  const odd = data.words.find((x) => !dictionaryForm(x)); assert.deepEqual(about(data, odd).forms, [])
})
test('a word of an izafet phrase finds the whole phrase, from both sides, and the phrase finds its sentences', () => {
  let found = 0
  for (const s of data.sentences) s.tokens.forEach((t, i) => { for (const p of phrasesAt(data, s.tokens, i)) { found++; assert.equal(p.pos, 'PHRASE'); assert.ok(phrasesAt(data, s.tokens, i - 1).includes(p) || phrasesAt(data, s.tokens, i + 1).includes(p)); if (found < 5) assert.ok(about(data, p).sentences.includes(s)) } })
  assert.ok(found > 300, found)
  assert.deepEqual(phrasesAt(data, [{ l: 'bir', a: 'بر' }, { p: '.' }], 0), [])
})
test('missing meanings do not break the search', () => {
  const bare = { ...data, words: data.words.map(({ meaning, sure, ...w }) => w) }
  assert.ok(search(bare, 'gel').length); assert.ok(search(bare, 'بر').length)
})
test('finishing a passage marks its sentences, and each counts toward the day once', () => {
  const p = data.passages[0], now = Date.now(), s = empty()
  s.read[p.sentences[0]] = 5
  finishPassage(s, p, now)
  assert.equal(s.days[dayKey(now)], p.sentences.length - 1); assert.equal(s.read[p.sentences[0]], 5); assert.ok(p.sentences.every((id) => s.read[id]) && s.read[passageKey(p.id)])
  finishPassage(s, p, now); assert.equal(s.days[dayKey(now)], p.sentences.length - 1)
  const old = empty(); old.read[passageKey(p.id)] = 5 // finished before sentences were marked
  finishPassage(old, p, now); assert.deepEqual(old.days, {}); assert.ok(p.sentences.every((id) => old.read[id]))
})
test('signs stay with their word and nothing is lost', () => {
  assert.deepEqual(closing([{ p: '"' }, { l: 'a' }, { p: '"' }, { p: ',' }, { p: '“' }]), [false, false, true, true, false])
  const out = tie([{ sign: '«', after: false }, { word: 'A' }, { sign: '»', after: true }, { sign: ',', after: true }, {}, { sign: '-', after: false }, { word: 'B' }, { sign: '(', after: false }])
  assert.deepEqual(out.map((x) => [x.before, x.word, x.after]), [['«', 'A', '»,'], ['', undefined, ''], ['-', 'B', ''], ['', '<span>(</span>', '']])
  assert.equal(flow(out).replace(/<br>/, '|').replace(/<[^>]+>/g, ''), ' «A»,| - B (')
})
