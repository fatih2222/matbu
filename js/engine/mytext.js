// The learner's own text: split it, look every word up in the corpus words, guess only what a known word plus a known suffix explains.
import { letters, normLatin, plausible } from './text.js'

export const MAX_TEXT = 5000, MAX_SAVED = 10, TEXTS_KEY = 'matbu.texts'
const MARK = '\\u0610-\\u061a\\u064b-\\u065f\\u0670\\u06d6-\\u06ed', JOIN = '\\u200c\\u200d'
const WORD = new RegExp(`[\\u0621-\\u063a\\u0641-\\u064a\\u066e-\\u066f\\u0671-\\u06d3\\u06d5\\u06fa-\\u06ff${MARK}${JOIN}]+`, 'u')
const TOKENS = new RegExp(`(${WORD.source})|([0-9\\u0660-\\u0669\\u06f0-\\u06f9]+)|(\\s+)|([^\\s])`, 'gu')

/** Presentation forms and stretched letters become plain letters; invisible direction marks go. */
export const cleanText = (text) => String(text ?? '').slice(0, MAX_TEXT).replace(/[\ufb50-\ufdff\ufe70-\ufefc]+/g, (s) => s.normalize('NFKC')).replace(/[\u0640\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '').replace(/\r\n?/g, '\n')
/** Spelling as a key: marks, joiners and codepoint variants do not matter. */
export const spellKey = (s) => letters(s.replace(new RegExp(`[${MARK}]`, 'gu'), '')).join('').replace(/[يے]/g, 'ى').replace(/[ہھۀ]/g, 'ه').replace(/ۇ/g, 'و')
/** Prints often leave out hemze, medde and the strokes of گ and ڭ. */
const looseKey = (key) => key.replace(/[أإآ]/g, 'ا').replace(/ؤ/g, 'و').replace(/ئ/g, 'ى').replace(/[گڭ]/g, 'ك').replace(/ة/g, 'ه').replace(/ء/g, '')

const cache = new WeakMap()
function index(data) {
  if (cache.has(data)) return cache.get(data)
  const make = (words) => {
    const exact = new Map(), loose = new Map(), add = (m, k, w) => { if (m.has(k)) m.get(k).push(w); else m.set(k, [w]) }
    for (const w of [...words].sort((a, b) => b.count - a.count)) { const k = spellKey(w.arabic); add(exact, k, w); add(loose, looseKey(k), w) }
    return { exact, loose }
  }
  const out = { words: make(data.words.filter((w) => w.pos !== 'PHRASE')), phrases: make(data.words.filter((w) => w.pos === 'PHRASE')) }
  cache.set(data, out)
  return out
}

// Arabic spelling -> Latin pattern. A = a/e, I = ı/i/u/ü, D = d/t. after: 'c' consonant, 'v' vowel, 'p' a word that already has its possessive, '' any.
const SUFFIXES = [
  ['لر', 'lAr', ''], ['لرى', 'lArI', ''], ['لره', 'lArA', ''], ['لرك', 'lArIn', ''], ['لرده', 'lArdA', ''], ['لردن', 'lArdAn', ''], ['لردر', 'lArdIr', ''], ['لرينى', 'lArInI', ''], ['لرينه', 'lArInA', ''], ['لرينك', 'lArInIn', ''], ['لرنده', 'lArIndA', ''], ['لرندن', 'lArIndAn', ''],
  ['ى', 'I', 'c'], ['ه', 'A', 'c'], ['ك', 'In', 'c'], ['ده', 'DA', ''], ['دن', 'DAn', ''], ['در', 'DIr', ''],
  ['يى', 'yI', 'v'], ['يه', 'yA', 'v'], ['نك', 'nIn', 'v'], ['سى', 'sI', 'v'], ['سنى', 'sInI', 'v'], ['سنه', 'sInA', 'v'], ['سنك', 'sInIn', 'v'], ['سنده', 'sIndA', 'v'], ['سندن', 'sIndAn', 'v'],
  ['نى', 'nI', 'p'], ['نه', 'nA', 'p'], ['نك', 'nIn', 'p'], ['نده', 'ndA', 'p'], ['ندن', 'ndAn', 'p'],
  ['ينى', 'InI', 'c'], ['ينه', 'InA', 'c'], ['ينك', 'InIn', 'c'], ['نده', 'IndA', 'c'], ['ندن', 'IndAn', 'c'],
  ['م', 'Im', 'c'], ['مز', 'ImIz', 'c'], ['سز', 'sIz', ''], ['لى', 'lI', ''], ['لك', 'lIk', ''], ['لق', 'lIk', ''], ['له', 'lA', 'c'], ['جه', 'cA', ''],
].map(([ar, latin, after]) => ({ ar, latin, after }))
const FRONT = 'eiöüîâû', HARD = 'fstkçşhp', isVowel = (c) => 'aeıioöuüâîû'.includes(c)
/** Joins a suffix to a reading: vowel harmony, d/t, and p-ç-t-k softening as the Arabic letter shows it. */
export function attach(stem, suffix, stemArabic, borrowed = false) {
  let word = stem.toLocaleLowerCase('tr'), out = ''
  // hayal-i, kabul-ü, saat-i: borrowed words that take front vowels
  const thin = (borrowed && /[aâuû]l$/.test(word) && /[او]ل$/.test(stemArabic)) || /(saat|dikkat|sıhhat|harp|harf|vakit)$/.test(word)
  if (isVowel(suffix[0] === 'I' || suffix[0] === 'A' ? 'a' : suffix[0])) {
    if (/^.[^اوىه]{2}$/.test(stemArabic) && /[aeıioöuü][^aeıioöuü][ıiuü][^aeıioöuü]$/.test(word)) word = word.slice(0, -2) + word.at(-1) // vakit-i > vakti
    const c = word.at(-1), a = stemArabic.at(-1), soft = c === 'p' && a === 'ب' ? 'b' : c === 'ç' && a === 'ج' ? 'c' : c === 't' && a === 'د' ? 'd' : c === 'k' && a === 'ك' && [...word].filter(isVowel).length > 1 ? 'ğ' : c
    word = word.slice(0, -1) + soft
  }
  let last = [...word].filter(isVowel).at(-1) || 'e'
  if (thin) last = 'uû'.includes(last) ? 'ü' : 'i'
  for (const s of suffix) {
    let c = s
    const front = FRONT.includes(last) && !(last === 'â' && !/[kgl]$/.test(word)) && !(last === 'û')
    if (s === 'A') c = front ? 'e' : 'a'
    else if (s === 'I') c = 'oöuüû'.includes(last) ? (front ? 'ü' : 'u') : front ? 'i' : 'ı'
    else if (s === 'D') c = HARD.includes((word + out).at(-1)) ? 't' : 'd'
    out += c
    if (isVowel(c)) last = c
  }
  return word + out
}
const STEMS = new Set(['NOUN', 'ADJ', 'PROPN', 'PRON', 'NUM'])
/** Possible readings of an unknown spelling, the best first: [{ latin, stem, suffix }]. `without` hides one spelling (for measuring). */
export function guess(data, arabic, without = null) {
  const key = spellKey(arabic), { exact } = index(data).words, found = []
  for (const s of SUFFIXES) {
    if (!key.endsWith(s.ar)) continue
    const rest = key.slice(0, -s.ar.length)
    if (rest.length < 3 || rest === without) continue
    for (const w of exact.get(rest) || []) {
      if (!STEMS.has(w.pos) || /[-'’ ]/.test(w.latin)) continue
      const vowel = isVowel(normLatin(w.latin).at(-1)), bare = normLatin(w.latin) === normLatin(w.lemma || ''), owned = !bare && /(s[ıiuü]|[ıiuü])$/.test(normLatin(w.latin))
      if (s.after === 'p' ? !owned : !bare || (s.after === 'c' && vowel) || (s.after === 'v' && !vowel)) continue
      const latin = attach(w.latin, s.latin, spellKey(w.arabic), w.origin !== 'tr')
      if (plausible(latin, key)) found.push({ latin, stem: w, suffix: s, score: rest.length * 2 + Math.min(3, Math.log2(1 + w.count)) })
    }
  }
  const seen = new Set()
  return found.sort((a, b) => b.score - a.score).filter((g) => { const k = normLatin(g.latin); return !seen.has(k) && seen.add(k) }).slice(0, 2)
}

const digits = (s) => s.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (c) => String(c.charCodeAt(0) & 15))
/** One spelling: { how: 'corpus' | 'near' | 'guess' | 'unknown', words, guesses }. `near` differs from a corpus word by a hemze, medde or stroke. */
export function lookUp(data, arabic, group = 'words') {
  const key = spellKey(arabic), ix = index(data)[group], exact = ix.exact.get(key)
  if (exact) return { how: 'corpus', words: exact, guesses: [] }
  const near = ix.loose.get(looseKey(key))
  if (near) return { how: 'near', words: near, guesses: [] }
  const guesses = group === 'words' ? guess(data, arabic) : []
  return { how: guesses.length ? 'guess' : 'unknown', words: [], guesses }
}
/**
 * The whole text: { items, words, known, guessed }. Items: { type: 'word', text, how, words, guesses }, { type: 'number', text, value },
 * { type: 'mark' | 'space' | 'break', text }. Fixed phrases of the corpus stay together as one item.
 */
export function analyse(data, text) {
  const raw = [...cleanText(text).matchAll(TOKENS)].map(([t, word, number, space]) => word && spellKey(word) ? { type: 'word', text: t } : number ? { type: 'number', text: t, value: digits(t) } : space ? { type: space.includes('\n') ? 'break' : 'space', text: t } : word ? null : { type: 'mark', text: t }).filter(Boolean)
  const items = [], memo = new Map()
  for (let i = 0; i < raw.length; i++) {
    if (raw[i].type !== 'word') { items.push(raw[i]); continue }
    let best = null, joined = raw[i].text
    for (let j = i + 2, n = 2; n <= 4 && raw[j]?.type === 'word' && raw[j - 1].type === 'space'; j += 2, n++) {
      joined += ` ${raw[j].text}`
      const hit = index(data).phrases.exact.get(spellKey(joined))
      if (hit) best = { end: j, item: { type: 'word', text: joined, how: 'corpus', words: hit, guesses: [] } }
    }
    if (best) { items.push(best.item); i = best.end; continue }
    if (!memo.has(raw[i].text)) memo.set(raw[i].text, lookUp(data, raw[i].text))
    items.push({ ...raw[i], ...memo.get(raw[i].text) })
  }
  const words = items.filter((x) => x.type === 'word'), count = (...how) => words.filter((x) => how.includes(x.how)).length
  return { items, words: words.length, known: count('corpus'), guessed: count('near', 'guess') }
}
/** The letters of a word with their names and sounds, for words the app cannot read. */
export const spellOut = (data, arabic) => [...spellKey(arabic)].map((c) => { const l = data.letter(c); return { ch: c, name: l?.name || '', sound: l?.sound || '' } })

/** Saved texts: [{ id, text, at }], newest first. Never throws. */
export function loadTexts(storage) {
  try { const v = JSON.parse(storage?.getItem(TEXTS_KEY) || '[]'); return Array.isArray(v) ? v.filter((x) => x && typeof x.text === 'string' && Number.isFinite(x.at) && x.text.trim()).map((x) => ({ id: String(x.at), text: x.text.slice(0, MAX_TEXT), at: x.at })).slice(0, MAX_SAVED) : [] } catch { return [] }
}
/** Returns true when it was written. */
export function saveTexts(storage, list) {
  try { if (!storage) return false; storage.setItem(TEXTS_KEY, JSON.stringify(list.slice(0, MAX_SAVED).map(({ text, at }) => ({ text, at })))); return true } catch { return false }
}
/** The same text is kept once, at the top. */
export const withText = (list, text, now) => { let at = now; while (list.some((x) => x.at === at && x.text !== text)) at++; return [{ id: String(at), text, at }, ...list.filter((x) => x.text !== text)].slice(0, MAX_SAVED) }
