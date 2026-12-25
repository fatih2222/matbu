// The learner's own text: split it, look every word up in the corpus words, guess only what a known word plus a known suffix explains.
import { letters, normLatin, plausible } from './text.js'

export const MAX_TEXT = 5000, MAX_SAVED = 10, TEXTS_KEY = 'matbu.texts'
const MARK = '\\u0610-\\u061a\\u064b-\\u065f\\u0670\\u06d6-\\u06ed', JOIN = '\\u200c\\u200d'
const WORD = new RegExp(`[\\u0621-\\u063a\\u0641-\\u064a\\u066e-\\u066f\\u0671-\\u06d3\\u06d5\\u06fa-\\u06ff${MARK}${JOIN}]+`, 'u')
const TOKENS = new RegExp(`(${WORD.source})|([0-9\\u0660-\\u0669\\u06f0-\\u06f9]+)|(\\s+)|([^\\s])`, 'gu')

/** Presentation forms and stretched letters become plain letters; invisible direction marks go. */
export const cleanText = (text) => String(text ?? '').slice(0, MAX_TEXT).replace(/[\ufb50-\ufdff\ufe70-\ufefc]+/g, (s) => s.normalize('NFKC')).replace(/[\u0640\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '').replace(/\r\n?/g, '\n')
const MARKS = new RegExp(`[${MARK}]`, 'gu')
/** Spelling as a key: marks, joiners and codepoint variants do not matter. */
export const spellKey = (s) => letters(s.replace(MARKS, '')).join('').replace(/[يے]/g, 'ى').replace(/[ہھۀ]/g, 'ه').replace(/ۇ/g, 'و')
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
  const out = { words: make(data.words.filter((w) => w.pos !== 'PHRASE')), phrases: make(data.words.filter((w) => w.pos === 'PHRASE')), verbs: verbIndex(data) }
  out.nouns = nounIndex(data, out.words.exact)
  cache.set(data, out)
  return out
}

// Arabic spelling -> Latin pattern. A = a/e, I = ı/i/u/ü, D = d/t, C = c/ç. after: 'c' consonant, 'v' vowel, 'p' a word that already has its possessive, '' any.
const SUFFIXES = [
  ['لر', 'lAr', ''], ['لرى', 'lArI', ''], ['لره', 'lArA', ''], ['لرك', 'lArIn', ''], ['لرده', 'lArdA', ''], ['لردن', 'lArdAn', ''], ['لردر', 'lArdIr', ''], ['لرينى', 'lArInI', ''], ['لرينه', 'lArInA', ''], ['لرينك', 'lArInIn', ''], ['لرنده', 'lArIndA', ''], ['لرندن', 'lArIndAn', ''],
  ['ى', 'I', 'c'], ['ه', 'A', 'c'], ['ك', 'In', 'c'], ['ده', 'DA', ''], ['دن', 'DAn', ''], ['در', 'DIr', ''],
  ['يى', 'yI', 'v'], ['يه', 'yA', 'v'], ['نك', 'nIn', 'v'], ['سى', 'sI', 'v'], ['سنى', 'sInI', 'v'], ['سنه', 'sInA', 'v'], ['سنك', 'sInIn', 'v'], ['سنده', 'sIndA', 'v'], ['سندن', 'sIndAn', 'v'],
  ['نى', 'nI', 'p'], ['نه', 'nA', 'p'], ['نك', 'nIn', 'p'], ['نده', 'ndA', 'p'], ['ندن', 'ndAn', 'p'],
  ['ينى', 'InI', 'c'], ['ينه', 'InA', 'c'], ['ينك', 'InIn', 'c'], ['نده', 'IndA', 'c'], ['ندن', 'IndAn', 'c'],
  ['م', 'Im', 'c'], ['مز', 'ImIz', 'c'], ['سز', 'sIz', ''], ['لى', 'lI', ''], ['لك', 'lIk', ''], ['لق', 'lIk', ''], ['له', 'lA', 'c'], ['جه', 'cA', ''],
  ['يله', 'IylA', 'c'], ['يله', 'ylA', 'v'], ['سيله', 'sIylA', 'v'], ['لريله', 'lArIylA', ''], ['لرله', 'lArlA', ''], ['يله', 'ylA', 'p'],
  ['مى', 'ImI', 'c'], ['مه', 'ImA', 'c'], ['مده', 'ImdA', 'c'], ['مدن', 'ImdAn', 'c'], ['مك', 'ImIn', 'c'], ['مزى', 'ImIzI', 'c'], ['مزه', 'ImIzA', 'c'], ['مزده', 'ImIzdA', 'c'], ['مزدن', 'ImIzdAn', 'c'], ['مزك', 'ImIzIn', 'c'], ['كز', 'InIz', 'c'],
  ['م', 'm', 'v'], ['مز', 'mIz', 'v'], ['لرم', 'lArIm', ''], ['لرمز', 'lArImIz', ''], ['لريمز', 'lArImIz', ''], ['لرمى', 'lArImI', ''], ['لرمزى', 'lArImIzI', ''], ['لرمزك', 'lArImIzIn', ''], ['لريدر', 'lArIdIr', ''],
  ['يدر', 'IdIr', 'c'], ['سيدر', 'sIdIr', 'v'], ['در', 'dIr', 'p'], ['يدى', 'IydI', 'c'], ['يدى', 'ydI', 'v'], ['دى', 'DI', 'c'], ['ده‌كى', 'DAki', ''], ['ده‌در', 'DAdIr', ''],
  ['لكى', 'lIğI', ''], ['لغى', 'lIğI', ''], ['لكنى', 'lIğInI', ''], ['لغنى', 'lIğInI', ''], ['لكنه', 'lIğInA', ''], ['لغنه', 'lIğInA', ''], ['لكنده', 'lIğIndA', ''], ['لغنده', 'lIğIndA', ''], ['لغه', 'lIğA', ''], ['لكه', 'lIğA', ''], ['سزلك', 'sIzlIk', ''], ['سزلق', 'sIzlIk', ''], ['سزجه', 'sIzcA', ''], ['ليلر', 'lIlAr', ''], ['جى', 'CI', ''], ['جيلر', 'CIlAr', ''],
].map(([ar, latin, after]) => ({ ar: spellKey(ar), latin, after }))
const FRONT = 'eiöüîâû', HARD = 'fstkçşhp', isVowel = (c) => 'aeıioöuüâîû'.includes(c)
const SHORTENED = /^(gönül|oğul|ağız|burun|alın|boyun|karın|göğüs|omuz|beyin|şehir|nehir|zihin|zehir|tavır|devir)$/ // gönül-üm > gönlüm
/** Joins a suffix to a reading: vowel harmony, d/t, and p-ç-t-k softening as the Arabic letter shows it. */
export function attach(stem, suffix, stemArabic, borrowed = false) {
  let word = stem.toLocaleLowerCase('tr'), out = ''
  // hayal-i, kabul-ü, saat-i: borrowed words that take front vowels
  const thin = (borrowed && /[aâuû]l$/.test(word) && /[او]ل$/.test(stemArabic)) || /(saat|dikkat|sıhhat|harp|harf|vakit)$/.test(word)
  if (isVowel(suffix[0] === 'I' || suffix[0] === 'A' ? 'a' : suffix[0])) {
    if ((stemArabic && SHORTENED.test(word)) || (/^.[^اوىه]{2}$/.test(stemArabic) && /[aeıioöuü][^aeıioöuü][ıiuü][^aeıioöuü]$/.test(word))) word = word.slice(0, -2) + word.at(-1) // vakit-i > vakti
    const c = word.at(-1), a = stemArabic.at(-1), soft = c === 'p' && a === 'ب' ? 'b' : c === 'ç' && a === 'ج' ? 'c' : c === 't' && a === 'د' ? 'd' : c === 'k' && a === 'ك' && word.at(-2) === 'n' ? 'g' : c === 'k' && a === 'ك' && [...word].filter(isVowel).length > 1 ? 'ğ' : c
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
    else if (s === 'C') c = HARD.includes((word + out).at(-1)) ? 'ç' : 'c'
    out += c
    if (isVowel(c)) last = c
  }
  return word + out
}
// Verb endings, composed once. Arabic variants are split by '/', Latin patterns as above; R = the vowel of the present tense in -r. Y at the start: a y after a vowel.
const cross = (list, tails) => list.flatMap(([a, l]) => tails.map(([b, m]) => [a.split('/').flatMap((x) => b.split('/').map((y) => x + y)).join('/'), l + m]))
const POSS3 = [['ى', 'I'], ['نى/ينى', 'InI'], ['نه/ينه', 'InA'], ['نده/ينده', 'IndA'], ['ندن/يندن', 'IndAn'], ['نك/ينك', 'InIn'], ['يله', 'IylA'], ['يدر/در', 'IDIr'], ['يدى', 'IydI']]
const POSS = [...POSS3, ['م', 'Im'], ['مى', 'ImI'], ['مه', 'ImA'], ['مده', 'ImdA'], ['مدن', 'ImdAn'], ['مك', 'ImIn'], ['مز', 'ImIz'], ['مزى', 'ImIzI'], ['مزه', 'ImIzA'], ['مزده', 'ImIzdA'], ['مزدن', 'ImIzdAn'], ['ك', 'In'], ['كى', 'InI'], ['كز', 'InIz'], ['كزى', 'InIzI']]
const PLURAL = [['لر', 'lAr'], ['لره', 'lArA'], ['لرده', 'lArdA'], ['لردن', 'lArdAn'], ['لرك', 'lArIn'], ['لردر', 'lArdIr'], ['لرله', 'lArlA'], ...cross([['لر', 'lAr']], POSS3)]
const CASES = [['', ''], ['ى', 'I'], ['ه', 'A'], ['ده', 'DA'], ['دن', 'DAn'], ['ك', 'In'], ['در', 'DIr'], ['له', 'lA'], ['سه', 'sA'], ...PLURAL]
const PAST = [['دى', 'DI'], ['دم/ديم', 'DIm'], ['دك/ديك', 'DIk'], ['دك/ديك', 'DIn'], ['دق/ديق', 'DIk'], ['دكز/ديكز', 'DInIz'], ['ديلر/دلر', 'DIlAr']]
const IF = [['سه', 'sA'], ['سه‌م/سم', 'sAm'], ['سه‌ك/سك', 'sAn'], ['سه‌ك', 'sAk'], ['سه‌ق/سق', 'sAk'], ['سه‌كز/سكز', 'sAnIz'], ['سه‌لر', 'sAlAr']]
const PERSON = [['', ''], ['م', 'Im'], ['سك/سين/سن', 'sIn'], ['ز', 'Iz'], ['سكز', 'sInIz'], ['لر', 'lAr'], ['در', 'DIr'], ['لردر', 'lArdIr'], ...PAST, ['يدى', 'DI'], ['لردى', 'lArdI'], ['مش/ميش', 'mIş'], ...IF, ['لرسه', 'lArsA'], ['كن', 'ken']]
const FUTURE = 'ه‌جق/ه‌جك/اجق', FUT_SOFT = 'ه‌جغ/ه‌جك/اجغ', RELATIVE = 'ديغ/دغ/دوغ/ديك/دك/دوك'
const ENDINGS = [
  ...cross([['مش/ميش', 'mIş'], ['يور/ييور/ويور', 'Iyor'], ['ر/ير/ور/ار', 'Rr'], ['ز', 'z']], PERSON), ...cross([[`Y${FUTURE}`, 'AcAk']], PERSON.filter(([, l]) => l[0] !== 'I')), ['م', 'Zm'], ['يز', 'Zyiz'],
  ...cross([[`Y${FUT_SOFT}`, 'AcAğ'], [RELATIVE, 'DIğ']], POSS), [`Y${FUT_SOFT.split('/').map((x) => `${x}ز`).join('/')}`, 'AcAğIz'], ...cross([[`Y${FUTURE}`, 'AcAk'], ['دق/دك/ديق/ديك/دوق', 'DIk']], cross([['لر', 'lAr']], POSS)),
  ...PAST, ['دمسه', 'DImsA'], ['ديسه', 'DIysA'], ...IF, ['سه‌يدى', 'sAydI'], ['سه‌يدم', 'sAydIm'], ...cross([['ملى/مه‌لى/مالى', 'mAlI']], [['', ''], ['يم', 'yIm'], ['يز', 'yIz'], ['سك', 'sIn'], ['سكز', 'sInIz'], ['در', 'dIr'], ['يدى', 'ydI']]),
  ['Yه‌يم', 'AyIm'], ['Yه‌لم/ه‌ليم', 'AlIm'], ['سون/سين/سن', 'sIn'], ['سونلر/سينلر', 'sInlAr'], ['Yكز/يكز', 'InIz'],
  ['Yوب', 'Ip'], ['Yه‌رق/ه‌رك/ارق', 'ArAk'], ['Yنجه/ينجه/ونجه', 'IncA'], ['Yنجه‌يه/ينجه‌يه', 'IncAyA'], ['مه‌دن/مادن/مدن', 'mAdAn'], ['دقجه/دكجه/ديكجه/ديقجه', 'DIkçA'], ['دقدن/دكدن', 'DIktAn'],
  ...cross([['Yن/ان/ه‌ن', 'An']], CASES), ...cross([['مق/مك', 'mAk']], [['', ''], ['ده', 'tA'], ['دن', 'tAn'], ['له', 'lA'], ['در', 'tIr'], ['دى', 'tI'], ['ده‌در', 'tAdIr'], ['سزين', 'sIzIn']]), ['مغه/مكه', 'mAğA'], ['مغى/مكى', 'mAğI'], ['مغه/مكه', 'mAyA'],
  ['مه', 'mA'], ['مه‌يه/مايه', 'mAyA'], ['مه‌يى/مايى', 'mAyI'], ['مه‌نك', 'mAnIn'], ...cross([['مه/ما/م', 'mA']], [...PLURAL, ...POSS3.map(([a, l]) => [a.split('/').map((x) => `س${x}`).join('/'), `s${l}`]), ['م', 'm'], ['مز', 'mIz'], ['مزى', 'mIzI'], ['مزه', 'mIzA']]),
  ...cross([['Yش/يش/وش', 'Iş']], [...PLURAL, ...POSS]),
  ['Yه', 'A'],
]
const vowels = (s) => [...s].filter(isVowel)
/** Ending spelling -> [{ ar, latin, after: 'c' | 'v' | '' , only: 'neg' | 'pos' | '', hard }]. hard: ق غ stand beside back vowels, ك beside front ones. */
const VERB_ENDINGS = new Map()
for (const [spellings, pattern] of ENDINGS) {
  const y = spellings[0] === 'Y', neg = /^[zZ]/.test(pattern), latin = pattern.replace(/^Z/, '')
  for (const x of new Set(spellings.replace('Y', '').split('/').map(spellKey))) {
    const put = (ar, lat, after) => { const list = VERB_ENDINGS.get(ar) || []; if (!list.some((e) => e.latin === lat && e.after === after)) list.push({ ar, latin: lat, after, only: neg ? 'neg' : lat[0] === 'R' || lat === 'r' || /^r[^a-z]/.test(lat) ? 'pos' : '', hard: /[قغ]/.test(ar) || (/^An/.test(lat) && ar[0] === 'ا') ? 'back' : /^An/.test(lat) ? 'front' : /[kğ]/.test(lat.replace('ken', '')) ? 'front' : '', verb: true }); VERB_ENDINGS.set(ar, list) }
    if (y) { if (latin !== 'A') put(x, latin, 'c'); put(`ى${x}`, `y${latin}`, 'v') } else if (latin[0] === 'R') { put(x, latin, 'c'); if (x[0] === 'ر') put(x, latin.slice(1), 'v') } else put(x, latin, '')
  }
}
const LONGEST = Math.max(...[...VERB_ENDINGS.keys()].map((k) => k.length))
const IR = /^(al|bil|bul|dur|gel|gör|kal|ol|öl|san|var|ver|vur)$/
/** Joins an ending to a verb stem: gel-ir / bak-ar, iste-iyor > istiyor, de-yecek > diyecek, et-er > eder. */
function conjugate(stem, soft, pattern) {
  let s = stem, p = pattern
  if (p[0] === 'R') p = (vowels(s).length > 1 || IR.test(s) ? 'I' : 'A') + p.slice(1)
  if (p.startsWith('Iyor') && isVowel(s.at(-1))) s = s.slice(0, -1)
  if (p[0] === 'y' && /^[dy]e$/.test(s)) s = `${s[0]}i`
  if (soft && 'AI'.includes(p[0])) s = `${s.slice(0, -1)}d`
  return attach(s, p, '')
}
/** Every way to read `rest` as a verb stem with optional voice, -ebil- and negation. `find` gives the bare stems of a spelling. */
function verbStems(rest, find, state = 3) {
  const out = find(rest).map((x) => ({ ...x, neg: false, cost: 0, size: rest.length }))
  const add = (cut, on, pattern, cost, next, more = {}) => { if (rest.length > cut) for (const x of verbStems(rest.slice(0, -cut), find, next)) if (on(x) && !x.drop) out.push({ ...x, size: x.size + (next ? cut * PART : 0), latin: conjugate(x.latin, x.soft, typeof pattern === 'string' ? pattern : pattern(x)), soft: false, cost: x.cost + cost + (next < 1 && rest.length - cut < 3 ? 1 : 0), ...more }) }
  const any = () => true, ends = (x) => isVowel(x.latin.at(-1))
  if (state > 2) {
    const m = /(م|مه|ما)$/.exec(rest)
    if (/م[ها]$/.test(rest)) add(2, any, 'mA', 0, 2, { neg: true }); else if (m) add(1, any, 'mA', 0, 2, { neg: true })
    const no = /[ها]م[ها]?$/.exec(rest); if (no) { add(no[0].length, (x) => !ends(x), 'AmA', 0, 1, { neg: true }); if (rest.at(-no[0].length - 1) === 'ى') add(no[0].length + 1, ends, 'yAmA', 0, 1, { neg: true }) }
  }
  if (state > 1) { const can = /[ها]بى?ل$/.exec(rest); if (can) { add(can[0].length, (x) => !ends(x), 'Abil', 0, 1); if (rest.at(-can[0].length - 1) === 'ى') add(can[0].length + 1, ends, 'yAbil', 0, 1) } }
  if (state > 1) { const fast = /[ىو]وىر$/.exec(rest); if (fast) add(fast[0].length, (x) => !ends(x), 'Iver', 1, 1) }
  if (state >= 1) {
    const pass = /[ىو]?ل$/.exec(rest), self = /[ىو]?ن$/.exec(rest)
    for (const n of pass ? new Set([1, pass[0].length]) : []) add(n, (x) => !/[laeıioöuü]$/.test(x.latin), 'Il', VOICE, 0.5)
    const long = /نى?ل$/.exec(rest); if (long) add(long[0].length, ends, 'nIl', VOICE, 0)
    for (const n of self ? new Set([1, self[0].length]) : []) add(n, (x) => /[laeıioöuü]$/.test(x.latin), (x) => ends(x) ? 'n' : 'In', VOICE, 0)
  }
  if (state > 0) {
    const make = /د[ىو]?ر$/.exec(rest)
    if (make) add(make[0].length, (x) => !ends(x) && !(vowels(x.latin).length > 1 && /[lr]$/.test(x.latin)), 'DIr', VOICE + 1, 0)
    if (rest.at(-1) === 'ت') add(1, ends, 't', VOICE + 1, 0)
  }
  return out
}
const VOICE = 2, PART = 0.8
/** Splits a spelling into verb stem and ending: [{ latin, size, cost, ending, ... }]. */
function verbForms(key, find) {
  const out = []
  for (let n = 1; n <= Math.min(LONGEST, key.length - 1); n++) {
    const tail = key.slice(-n), list = VERB_ENDINGS.get(tail.replace(/[گڭ]/g, 'ك'))
    if (!list) continue
    const stems = verbStems(key.slice(0, -n), find)
    for (const x of stems) for (const e of list) {
      if ((e.only === 'neg' && !x.neg) || (e.only === 'pos' && x.neg) || (e.after && (e.after === 'v') !== isVowel(x.latin.at(-1)))) continue
      if (x.drop && (tail[0] !== 'ى' || x.neg)) continue
      const latin = conjugate(x.latin, x.soft, e.latin)
      if (e.hard && (e.hard === 'back') !== 'aıou'.includes(vowels(latin).at(-1))) continue
      out.push({ ...x, latin, ending: e })
    }
  }
  return out
}
const verbKey = (k) => looseKey(k.replace(/^ئ/, 'ا'))
/** Verb stems the corpus proves: spelling (loose) -> [{ latin, soft, words }]. Many verbs are seen only in inflected forms. */
function verbIndex(data) {
  const stems = new Map()
  const add = (k, latin, soft, w, drop = false) => { const list = stems.get(k) || []; let x = list.find((y) => y.latin === latin && y.drop === drop); if (!x) list.push(x = { latin, soft, drop, words: [] }); if (!x.words.includes(w)) x.words.push(w); stems.set(k, list) }
  for (const w of data.words) {
    if (w.pos !== 'VERB' || w.arabic.includes(' ') || !w.lemma) continue
    const key = spellKey(w.arabic), said = normLatin(w.latin), lemma = normLatin(w.lemma).replace(/(..)m[ae]k$/, '$1')
    if (lemma.length < 2 || lemma.includes(' ')) continue
    const isSoft = (k) => /^(git|tat|güt|dit)$/.test(lemma) || (/et$/.test(lemma) && /اى[تد]$/.test(k))
    const forms = verbForms(key, (k) => (k.length > 1 || /^[dy]e$/.test(lemma)) && plausible(lemma, k) ? [{ latin: lemma, soft: isSoft(k), core: k }] : []).filter((x) => x.latin === said)
    if (said === lemma) forms.push({ core: key, size: key.length })
    if (!forms.length) continue
    const size = Math.min(...forms.map((x) => x.size)), core = verbKey(forms.find((x) => x.size === size).core), soft = isSoft(core), all = lemma === 'de' ? ['د', 'دى'] : lemma === 'ye' ? ['ى', 'ىى'] : [core]
    if (soft) all.push(core.slice(0, -1) + (core.endsWith('ت') ? 'د' : 'ت'))
    if (/[ae]$/.test(lemma) && lemma.length > 2) { /* drop: ا may go only before ى, باشليور */ if (/ا$/.test(core)) add(core.slice(0, -1), lemma, soft, w, true); else all.push(/ه$/.test(core) ? core.slice(0, -1) : `${core}ه`) }
    for (const k of all) add(k, lemma, soft, w)
  }
  const rank = (w) => (/m[ae]k$/.test(w.latin) ? 1000 : 0) + w.count
  for (const list of stems.values()) for (const x of list) x.words.sort((a, b) => rank(b) - rank(a))
  return stems
}
const STEMS = new Set(['NOUN', 'ADJ', 'PROPN', 'PRON', 'NUM'])
/** Nouns whose bare form the corpus lacks but an inflected form proves: spelling (loose) -> [{ latin, spelled, words }]. */
function nounIndex(data, exact) {
  const stems = new Map()
  for (const w of data.words) {
    if (!STEMS.has(w.pos) || !w.lemma || /[-'’ ]/.test(w.latin + w.lemma) || w.arabic.includes(' ')) continue
    const key = spellKey(w.arabic), said = normLatin(w.latin), lemma = normLatin(w.lemma), vowel = isVowel(lemma.at(-1))
    if (said === lemma || lemma.length < 3) continue
    for (const s of SUFFIXES) {
      if (!key.endsWith(s.ar)) continue
      const rest = key.slice(0, -s.ar.length)
      if (rest.length < 2 || s.after === 'p' || (s.after === 'c' && vowel) || (s.after === 'v' && !vowel) || !plausible(lemma, rest) || normLatin(attach(lemma, s.latin, rest, w.origin !== 'tr')) !== said) continue
      if ((exact.get(rest) || []).some((x) => normLatin(x.latin) === lemma)) continue
      const k = looseKey(rest), list = stems.get(k) || [], x = list.find((y) => y.latin === lemma)
      if (x) { x.words.push(w); x.spelled.add(rest) } else list.push({ latin: lemma, spelled: new Set([rest]), words: [w] })
      stems.set(k, list)
    }
  }
  return stems
}
/** Possible readings of an unknown spelling, the best first: [{ latin, stem, suffix }]. `without` hides one spelling (for measuring). */
export function guess(data, arabic, without = null) {
  const key = spellKey(arabic), tail = key.replace(/[گڭ]/g, 'ك'), { words, verbs, nouns } = index(data), found = [], other = (w) => spellKey(w.arabic) !== without
  const add = (latin, stem, suffix, score) => { if (plausible(latin, key)) found.push({ latin, stem, suffix, score: score + Math.min(3, Math.log2(1 + stem.count)) - (suffix.latin === 'DI' ? 2 : 0) }) }
  for (const s of SUFFIXES) {
    if (!tail.endsWith(s.ar)) continue
    const rest = key.slice(0, -s.ar.length), size = rest.length * 2, exact = words.exact.get(rest)?.filter(other)
    const fits = (vowel) => !(s.after === 'c' && vowel) && !(s.after === 'v' && !vowel)
    if (rest.length > 2) for (const w of exact?.length ? exact : words.loose.get(looseKey(rest))?.filter(other) || []) {
      if (!STEMS.has(w.pos) || /[-'’ ]/.test(w.latin)) continue
      const said = normLatin(w.latin), bare = said === normLatin(w.lemma || '')
      if (s.after === 'p' ? bare || !/[ıiuü]$/.test(said) : !bare || !fits(isVowel(said.at(-1)))) continue
      add(attach(w.latin, s.latin, spellKey(w.arabic), w.origin !== 'tr'), w, s, size - (exact?.length ? 0 : 1))
    }
    if (rest.length > 1 && s.after !== 'p') for (const x of nouns.get(looseKey(rest)) || []) {
      const w = x.words.find(other)
      if (w && fits(isVowel(x.latin.at(-1)))) add(attach(x.latin, s.latin, rest, w.origin !== 'tr'), w, s, size - (x.spelled.has(rest) ? 0.5 : 2))
    }
  }
  const find = (k) => (verbs.get(verbKey(k)) || []).flatMap((x) => { const w = x.words.find(other); return w ? [{ latin: x.latin, soft: x.soft, drop: x.drop, word: w, seen: x.words.reduce((n, y) => n + (other(y) ? y.count : 0), 0) }] : [] })
  for (const x of verbForms(key, find)) if (plausible(x.latin, key) && !(key[0] === 'ئ' && 'aıou'.includes(x.latin[0]))) /* ئو is ö, ü */ found.push({ latin: x.latin, stem: x.word, suffix: x.ending, score: x.size * 2 - (x.seen > 40 ? -0.5 : x.cost) + Math.min(3, Math.log2(1 + x.seen)) })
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
