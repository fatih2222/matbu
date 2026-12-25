// Reading short printed lines: 3-6 neighbouring words of a corpus sentence, never invented text.
// Lines are cut from the loaded sentences, so a content update needs no extra data file. Kinds:
//   line { line, options[], answer }      a line -> its reading; each wrong option differs in one look-alike word
//   gap  { line, at, word, answer }       the reading with one word missing -> type that word
// exercises.js checks the answers. `line` is { id, sid, from, tokens }.
import { compareReading, letters, normLatin, plausible } from './text.js'
import { shuffle } from './exercises.js'
import { isKnown } from './srs.js'

const MIN = 3, MAX = 6
// A line does not start or end with a word that belongs to its neighbour (nor end inside an izafet phrase).
const NO_START = new Set(['de', 'da', 'ki', 'mi', 'mı', 'mu', 'mü', 'ile', 've', 'kadar', 'gibi', 'için', 'sonra', 'evvel', 'önce', 'göre', 'karşı', 'doğru', 'beri', 'dolayı', 'rağmen', 'üzere', 'üzre', 'dair', 'ait', 'başka', 'itibaren', 'dek', 'değin', 'diye', 'binaen', 'nazaran', 'mukabil'])
const NO_END = new Set(['ve', 'bir', 'o', 'bu'])
const cache = new WeakMap()
/** All lines. A line stops at punctuation and at a word whose print is doubtful. */
export function allLines(data) {
  if (cache.has(data)) return cache.get(data)
  const out = []
  for (const s of data.sentences) {
    let run = [], from = 0
    const end = () => {
      const parts = Math.ceil(run.length / MAX)
      if (run.length >= MIN) for (let k = 0; k < parts; k++) {
        let a = Math.round(k * run.length / parts), b = Math.round((k + 1) * run.length / parts)
        while (a < b && NO_START.has(normLatin(run[a].l))) a++
        while (b > a && (NO_END.has(normLatin(run[b - 1].l)) || /-y?[ıiuü]$/.test(run[b - 1].l))) b--
        if (b - a < MIN) continue
        const tokens = run.slice(a, b)
        out.push({ id: `${s.id}:${from + a}`, sid: s.id, from: from + a, tokens })
      }
      run = []
    }
    s.tokens.forEach((t, i) => { if (t.p || t.bad || !t.w) return end(); if (!run.length) from = i; run.push(t) })
    end()
  }
  cache.set(data, out)
  return out
}
export const lineLatin = (line) => line.tokens.map((t) => t.l).join(' ')
export const lineArabic = (line) => line.tokens.map((t) => t.a).join(' ')

// Letters that share a body and differ by dots or a small stroke.
const BODY = new Map(['بپتثنىيئ', 'جچحخ', 'دذ', 'رزژ', 'سش', 'صض', 'طظ', 'عغ', 'فق', 'كگڭل', 'اآأإ', 'وؤ', 'هة'].flatMap((g) => [...g].map((c) => [c, g])))
/** How different two spellings look: 0 the same, a dot 0.4, another letter 1. */
export function lookDistance(a, b) {
  const x = letters(a), y = letters(b)
  let row = y.map((_, j) => j + 1); row.unshift(0)
  x.forEach((c, i) => {
    const next = [i + 1]
    y.forEach((d, j) => next.push(Math.min(row[j + 1] + 1, next[j] + 1, row[j] + (c === d ? 0 : BODY.has(c) && BODY.get(c) === BODY.get(d) ? 0.4 : 1))))
    row = next
  })
  return row.at(-1)
}
const fits = (data, latin, arabic) => plausible(latin, arabic) || [...data.readings(arabic)].some((r) => compareReading(latin, r) !== 'wrong')
/** Words that could be mistaken for this one but are certainly wrong here, the most alike first; only the closest ones. */
export function lookalikes(data, token, max = 6) {
  const w = data.word(token.w), size = letters(token.a).length
  if (size < 2 || /[-'’]/.test(token.l)) return [] // a missing hyphen or apostrophe would give the answer away
  const near = data.words.filter((x) => x.id !== w.id && x.pos !== 'PHRASE' && x.pos !== 'PROPN' && !/[-'’]/.test(x.latin) && Math.abs(letters(x.arabic).length - size) <= 1 && normLatin(x.latin).length > 1)
    .map((x) => [lookDistance(token.a, x.arabic) + (x.pos === w.pos ? 0 : 0.3), x])
    .filter(([d]) => d > 0 && d <= Math.max(1.3, size * 0.45)).sort((a, b) => a[0] - b[0] || b[1].count - a[1].count)
  const out = []
  for (const [d, x] of near) { if (out.length === max || (out.length && d > out.best + 0.4)) break; if (compareReading(x.latin, token.l) === 'wrong' && !fits(data, x.latin, token.a)) { out.best ??= d; out.push(x) } }
  return out
}
const sameCase = (word, like) => /^\p{Lu}/u.test(like) ? word[0].toLocaleUpperCase('tr') + word.slice(1) : word

let serial = 0
const ex = (kind, line, rest) => ({ id: `l${++serial}`, kind, card: null, line, ...rest })
/** Two wrong readings, each with a different word changed; null when the line has no good look-alikes. */
export function lineExercise(data, line, rng) {
  const wrong = []
  for (const i of shuffle(line.tokens.map((_, i) => i), rng)) {
    const t = line.tokens[i], near = lookalikes(data, t, 4)
    if (!near.length) continue
    wrong.push(line.tokens.map((x, j) => (j === i ? sameCase(near[Math.floor(rng() * near.length)].latin, t.l) : x.l)).join(' '))
    if (wrong.length === 2) return ex('line', line, { options: shuffle([lineLatin(line), ...wrong], rng), answer: lineLatin(line) })
  }
  return null
}
/** Positions whose word is worth asking: long enough, and no other word of the line could carry the same reading. */
const askable = (data, line) => line.tokens.map((_, i) => i).filter((i) => letters(line.tokens[i].a).length > 2 && !line.tokens.some((t, j) => j !== i && fits(data, line.tokens[i].l, t.a)))
/** Only words the learner has met or that are common: vowels are not written, so a rare word cannot be worked out. */
export function gapExercise(data, line, rng, cards = {}) {
  const fair = (t) => { const w = data.word(t.w); return w.pos !== 'PROPN' && !t.l.includes('-') && (cards[`k:${w.id}`] || w.count >= 3) }
  const at = shuffle(askable(data, line).filter((i) => fair(line.tokens[i])), rng)[0]
  return at === undefined ? null : ex('gap', line, { at, word: line.tokens[at].w, answer: line.tokens[at].l })
}

/** All lines, the ones with most known or frequent words first. */
export function readyLines(data, state) {
  const known = (t) => { const c = state.cards[`k:${t.w}`]; return isKnown(c) ? 1 : c ? 0.6 : data.word(t.w).count >= 10 ? 0.4 : 0 }
  return allLines(data)
    .map((line) => ({ line, ease: line.tokens.reduce((n, t) => n + known(t), 0) / line.tokens.length - line.tokens.length * 0.03 }))
    .sort((a, b) => b.ease - a.ease).map((x) => x.line)
}
/** Up to `max` exercises on different sentences: read, then type. A word already in repetition is reviewed too. */
export function lineSession(data, state, rng, max = 9) {
  const ready = readyLines(data, state), used = new Set(), reads = [], gaps = []
  const wantRead = Math.ceil(max / 2), wantGap = max - wantRead
  const pool = shuffle(ready.slice(0, Math.max(60, Math.floor(ready.length / 3))), rng)
  for (const line of pool) {
    if (used.has(line.sid)) continue
    if (reads.length >= wantRead && gaps.length >= wantGap) break
    const needRead = reads.length < wantRead
    const e = needRead ? lineExercise(data, line, rng) : gapExercise(data, line, rng, state.cards)
    if (!e) continue
    if (e.word && state.cards[`k:${e.word}`]) e.card = `k:${e.word}`
    used.add(line.sid)
    ;(needRead ? reads : gaps).push(e)
  }
  return [...reads, ...gaps]
}
