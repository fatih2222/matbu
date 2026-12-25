// Text helpers shared by the data build and the app. No DOM, no storage.
export const ZWNJ = '\u200c'
const MARKS = /[\u064b-\u0655\u0670]/g

/** Latin text for comparison: lower case, no circumflex, apostrophe, hyphen or punctuation. */
export const normLatin = (s) => s.toLocaleLowerCase('tr').replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u').replace(/\u00a0/g, ' ').replace(/[^a-zçğıöşü ]/g, '').replace(/\s+/g, ' ').trim()

/** Old and present-day spelling of one word: isbat/ispat, esbâb/esbap, kıymetdar/kıymettar, beşeriyyet/beşeriyet. Only at the end or beside a voiceless consonant, never in a short word (at/ad). */
const HARD = { b: 'p', d: 't', c: 'ç', g: 'k' }
const today = (s) => s.length < 4 ? s : s.replace(/yy/g, 'y').replace(/[bdc](?=[pçtksşhf])|(?<=[pçtksşhf])[bdc]|[bdcg]$/g, (c) => HARD[c])

/** Is the typed reading right? Forgives circumflex, apostrophes, spaces and present-day spelling; ı/i after a missing Turkish keyboard only as "near". */
export function compareReading(typed, answer) {
  const a = today(normLatin(typed).replace(/ /g, '')), b = today(normLatin(answer).replace(/ /g, ''))
  if (a && a === b) return 'right'
  const flat = (s) => s.replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
  return a && flat(a) === flat(b) ? 'near' : 'wrong'
}

/** Letters of a word as taught: marks and joiners removed, codepoint variants unified. */
export const letters = (arabic) => [...arabic.replace(MARKS, '').replace(/[\u200c\u200d\s]/g, '').replace(/ی/g, 'ى').replace(/ک/g, 'ك').replace(/ە/g, 'ه')]

const V = ['a', 'e', 'ı', 'i', 'o', 'ö', 'u', 'ü', '']
/** Latin values each letter can have in this corpus' transcription ('' = not pronounced or not written). */
export const VALUES = {
  ا: ['a', 'e', 'ı', 'i', 'u', 'ü', 'o', 'ö', ''], آ: ['a'], أ: ['a', 'e', 'i', 'u', 'ü', 'ö', 'o', ''], إ: ['i', 'e'], ب: ['b', 'p'], پ: ['p', 'b'], ت: ['t', 'd'], ث: ['s'], ج: ['c', 'ç'], چ: ['ç', 'c'],
  ح: ['h', ''], خ: ['h', ''], د: ['d', 't', 'z'], ذ: ['z'], ر: ['r'], ز: ['z'], ژ: ['j'], س: ['s'], ش: ['ş'], ص: ['s'], ض: ['z', 'd'], ط: ['t', 'd'], ظ: ['z'], ع: ['h', ...V], غ: ['ğ', 'g', 'v', 'y', ''],
  ف: ['f', 'v'], ق: ['k', 'ğ', 'g'], ك: ['k', 'g', 'ğ', 'n', 'y', 'v', ''], گ: ['g', 'ğ', 'y'], ڭ: ['n'], ل: ['l'], م: ['m'], ن: ['n', 'm'], و: ['v', ...V], ه: ['h', 'e', 'a', 'i', 'ı', ''], ة: ['t', 'e', 'a', ''],
  ى: ['y', 'ı', 'i', 'a', 'e', ''], ي: ['y', 'ı', 'i', 'a', 'e', ''], ئ: ['', 'i', 'e', 'y'], ؤ: ['', 'ü', 'u', 'ö'], ء: ['', 'i', 'ı', 'y'],
}
const isVowel = (c) => 'aeıioöuü'.includes(c)

/** Could this Arabic spelling be read as this Latin word? Catches misaligned corpus tokens. */
export function plausible(latin, arabic) {
  const l = normLatin(latin).replace(/ /g, ''), a = letters(arabic), seen = new Set()
  if (isVowel(l[0]) && a.length > 1 && !'اآأإعئ'.includes(a[0])) return false // a vowel at the start needs its elif or ayn
  const go = (i, j) => {
    if (i === l.length && j === a.length) return true
    const key = i * 100 + j
    if (seen.has(key)) return false
    seen.add(key)
    if (i < l.length && ((isVowel(l[i]) && !(a.length > 1 && i === l.length - 1 && 'ae'.includes(l[i]))) || (i && l[i] === l[i - 1])) && go(i + 1, j)) return true // unwritten vowel (never a last -a/-e), doubled consonant
    if (i < l.length && 'ıiyn'.includes(l[i]) && i === l.length - 1 && go(i + 1, j)) return true // izafet -ı/-i, -yı is not always written
    if (i < l.length && l[i] === 'y' && i >= l.length - 2 && !'ae'.includes(l[i + 1] || '-') && go(i + 1, j)) return true
    if (j < a.length) for (const v of VALUES[a[j]] || []) if (v === '' ? go(i, j + 1) : l[i] === v && go(i + 1, j + 1)) return true
    return false
  }
  return go(0, 0)
}
