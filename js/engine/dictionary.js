// Word search over the corpus words, and what the app knows about one word.
import { letters, normLatin } from './text.js'
const plain = (s) => normLatin(s).replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
const cache = new WeakMap()
const index = (data) => { if (!cache.has(data)) cache.set(data, data.words.map((w) => ({ w, latin: plain(w.latin), lemma: plain(w.lemma || ''), sense: plain(w.meaning || ''), arabic: letters(w.arabic).join('') }))); return cache.get(data) }
/** Latin reading (Turkish letters and circumflex optional), Arabic spelling or meaning; the closest first, then the most frequent. */
export function search(data, text) {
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
  const sentences = data.sentences.filter((s) => s.tokens.some((t) => t.w === w.id)).sort((a, b) => a.n - b.n)
  const forms = w.pos === 'PROPN' ? [] : data.words.filter((x) => x.id !== w.id && x.lemma === w.lemma && x.pos === w.pos).sort((a, b) => b.count - a.count)
  return { sentences, forms }
}
