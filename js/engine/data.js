// Loads data/app/*.json once. In tests, pass a reader instead of fetch.
export async function loadData(read = async (name) => { const r = await fetch(`data/app/${name}.json`); if (!r.ok) throw new Error(`${name}: ${r.status}`); return r.json() }) {
  const [letters, lessons, words, sentences, passages, report] = await Promise.all(['letters', 'lessons', 'words', 'sentences', 'passages', 'report'].map(read))
  const by = (list, key) => new Map(list.map((x) => [x[key], x]))
  const L = by(letters, 'ch'), D = by(lessons, 'id'), W = by(words, 'id'), S = by(sentences, 'id'), P = by(passages, 'id')
  // Every reading of a spelling: او is both "o" and "ev"-like forms, so such pairs must never be offered as a wrong answer.
  const readings = new Map()
  for (const s of sentences) s.latin = s.tokens.map((t) => t.p || t.l).join(' ').replace(/ ([.,!?;:…”)])/g, '$1')
  for (const w of words) readings.set(w.arabic, new Set([...(readings.get(w.arabic) || []), w.latin]))
  return { letters, lessons, words, sentences, passages, report, passage: (id) => P.get(id), letter: (c) => L.get(c), lesson: (id) => D.get(id), word: (id) => W.get(id), sentence: (id) => S.get(id), readings: (a) => readings.get(a) || new Set() }
}
