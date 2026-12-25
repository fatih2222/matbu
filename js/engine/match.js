// Matching rounds: five words and their partners (reading or meaning). In a round every item fits exactly one partner.
import { shuffle } from './exercises.js'
import { compareReading, normLatin, plausible } from './text.js'

export const MATCH_MIN = 10
/** The first sense, without remarks in brackets (same rule as the meaning questions in exercises.js). */
export const firstSense = (w) => (w.meaning || '').replace(/\s*\(.*?\)/g, '').split(';')[0].trim()
const stems = (t) => normLatin(t.replace(/[;,/()]/g, ' ')).replace(/ç/g, 'c').split(' ').filter((x) => x.length > 2).map((x) => x.slice(0, 3))

/** Words the learner has met that this mode can ask. mode: 'okunus' | 'anlam' */
export function matchPool(data, state, mode) {
  return Object.keys(state.cards).filter((id) => id.startsWith('k:')).map((id) => data.word(id.slice(2)))
    .filter((w) => w && (mode === 'okunus' ? normLatin(w.latin).length > 1 : w.old && w.pos !== 'PROPN' && w.sure !== 'low' && firstSense(w)))
}
/** Could an item of one word also be paired with the other word? */
export function clash(data, a, b, mode) {
  if (a.id === b.id || a.arabic === b.arabic || compareReading(a.latin, b.latin) !== 'wrong') return true
  if (mode === 'anlam') { const x = stems(a.meaning), y = stems(b.meaning); return a.lemma === b.lemma || firstSense(a) === firstSense(b) || x.some((s) => y.includes(s)) }
  const fits = (w, o) => plausible(o.latin, w.arabic) || [...data.readings(w.arabic)].some((r) => compareReading(o.latin, r) !== 'wrong')
  return fits(a, b) || fits(b, a)
}
/** Up to `rounds` rounds: [{ words: [id], left: [id], right: [id] }]. Weak cards come first; phrases are never mixed with single words. */
export function matchRounds(data, state, mode, rng, rounds = 4, size = 5) {
  const need = (w) => { const c = state.cards[`k:${w.id}`]; return c.box - 2 * c.wrong / Math.max(1, c.seen) + rng() * 4 }
  let rest = matchPool(data, state, mode).map((w) => [need(w), w]).sort((a, b) => a[0] - b[0]).map((x) => x[1])
  const out = [], short = []
  while (rest.length && out.length < rounds) {
    const phrase = rest[0].pos === 'PHRASE', set = []
    for (const w of rest) if (set.length < size && (w.pos === 'PHRASE') === phrase && !set.some((x) => clash(data, x, w, mode))) set.push(w)
    rest = rest.filter((w) => !set.includes(w));
    (set.length === size ? out : short).push(set)
  }
  for (const s of short) if (out.length < rounds && s.length >= 3) out.push(s)
  return out.map((set) => { const ids = set.map((w) => w.id); return { words: ids, left: shuffle(ids, rng), right: shuffle(ids, rng) } })
}
