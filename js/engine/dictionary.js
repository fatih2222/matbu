// Word search over the corpus words, and what the app knows about one word.
import { letters, normLatin } from './text.js'
const plain = (s) => normLatin(s).replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
// Lemmas of the corpus that are no dictionary words, or not of that word ("latin>lemma"). Nothing is better than something wrong.
const WRONG = new Set(`var yok mümkün müteakib pekiyi kimseleriz>kimse kalb lakır yiyecek yiyem olabildik oldukça oldun olun etmes çalışan donan dalgalana>dalga hiddetlendi>hiddet bel’olu
  itibariyle>itibari üzer üzeri hümay nev' korka>kork deruh ahâl alîli bahsim balmum bedmestleri>bed edebiyen faris fikriye>fikri havâlîs mesâis mehde>meh meske mukalli mütaa'lat mütâlaasınday mütarekenâ mütered ölenle>öl ömir kabine>kabin sana'i
  rengk sükû tesellîsi testinin>test yediyle>yed zert izdirabı mu’tâdım câzibe>câzip mübtedi edebiye>et soluya>solu aczimi>aciz ziyad`.split(/\s+/))
/** The plain form of a word (gel -> gelmek), '' when the corpus does not give a real one. */
export function dictionaryForm(w) {
  const lemma = (w.lemma || '').toLocaleLowerCase('tr')
  if (['PHRASE', 'PROPN', 'X'].includes(w.pos) || (w.pos === 'AUX' && !['ol', 'değil'].includes(lemma))) return ''
  if ((!/^\p{L}[\p{L}'’ -]+$/u.test(lemma) && lemma !== 'o') || WRONG.has(lemma) || WRONG.has(`${w.latin}>${lemma}`)) return ''
  if ((w.pos !== 'VERB' && lemma !== 'ol') || /..m[ae]k$/.test(lemma)) return lemma
  return lemma + (/[aıouâû][^aıoueiöüâîû]*$/.test(lemma) ? 'mak' : 'mek')
}
/** Words with the same root are forms of one dictionary word; '' stands alone. Verb and noun are told apart by -mek/-mak. */
const rootKey = (w) => normLatin(dictionaryForm(w))
/** Izafet phrases ("manzara-i umumiye") the token at `i` belongs to, together with the token before or after it. */
export function phrasesAt(data, tokens, i) {
  if (!phrases.has(data)) phrases.set(data, new Map(data.words.filter((w) => w.pos === 'PHRASE').map((w) => [phraseKey(w.latin, w.arabic), w])))
  return [i - 1, i].map((k) => { const a = tokens[k], b = tokens[k + 1]; return a?.a && b?.a && phrases.get(data).get(phraseKey(`${a.l} ${b.l}`, `${a.a} ${b.a}`)) }).filter(Boolean)
}
const phrases = new WeakMap(), phraseKey = (latin, arabic) => `${normLatin(latin)}|${letters(arabic).join('')}`
const cache = new WeakMap()
const index = (data) => { if (!cache.has(data)) cache.set(data, data.words.map((w) => ({ w, latin: plain(w.latin), lemma: plain(w.lemma || ''), sense: plain(w.meaning || ''), arabic: letters(w.arabic).join('') }))); return cache.get(data) }
/** Latin reading (Turkish letters and circumflex optional), Arabic spelling or meaning; the closest first, then the most frequent. Of one root at most two forms; about() has the others. */
export function search(data, text) {
  const roots = new Map()
  return matches(data, text).filter((w) => { const k = rootKey(w), n = (roots.get(k) || 0) + 1; roots.set(k, n); return !k || n <= 2 })
}
function matches(data, text) {
  if (/[\u0600-\u06ff]/.test(text)) {
    const q = letters(text).join('').replace(/ي/g, 'ى')
    return index(data).map((x) => { const a = x.arabic.replace(/ي/g, 'ى'); return [a === q ? 0 : a.startsWith(q) ? 1 : a.includes(q) ? 2 : 9, x.w] }).filter(([s]) => s < 9).sort((a, b) => a[0] - b[0] || b[1].count - a[1].count).map((x) => x[1])
  }
  const q = plain(text)
  if (!q) return []
  const score = (x) => x.latin === q ? 0 : x.lemma === q ? 1 : x.latin.startsWith(q) ? 2 : ` ${x.sense}`.includes(` ${q} `) || x.sense === q || x.sense.endsWith(` ${q}`) ? 3 : q.length > 2 && x.latin.includes(q) ? 4 : q.length > 2 && ` ${x.sense}`.includes(` ${q}`) ? 5 : 9
  return index(data).map((x) => [score(x), x.w]).filter(([s]) => s < 9).sort((a, b) => a[0] - b[0] || (normLatin(b[1].latin) === normLatin(text)) - (normLatin(a[1].latin) === normLatin(text)) || b[1].count - a[1].count || a[1].latin.length - b[1].latin.length).map((x) => x[1])
}
/** Sentences with this word (short ones first) and other forms of the same dictionary word. */
export function about(data, w) {
  const has = w.pos === 'PHRASE' ? (s) => s.tokens.some((t, i) => phrasesAt(data, s.tokens, i).includes(w)) : (s) => s.tokens.some((t) => t.w === w.id)
  const root = rootKey(w)
  const forms = root ? data.words.filter((x) => x.id !== w.id && rootKey(x) === root).sort((a, b) => b.count - a.count) : []
  return { sentences: data.sentences.filter(has).sort((a, b) => a.n - b.n), forms }
}
