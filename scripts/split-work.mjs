// Splits the corpus into work packages for parallel workers: data/work/lemmas-N.json and sentences-N.json.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
const L = 6, S = 4, lemmas = new Map(), sentences = []
for (const part of ['train', 'test']) for (const block of readFileSync(`data/source/ota_boun-ud-${part}.conllu`, 'utf8').replace(/\r/g, '').split(/\n\n+/)) {
  const meta = (k) => block.match(new RegExp(`^# ${k} = (.*)$`, 'm'))?.[1]
  const id = meta('sent_id'); if (!id) continue
  sentences.push({ id, arabic: meta('text_arabic'), latin: meta('text') })
  for (const line of block.split('\n')) {
    const c = line.split('\t'); if (!/^\d+$/.test(c[0]) || c[3] === 'PUNCT') continue
    const key = `${c[2]}|${c[3]}`, e = lemmas.get(key) || { lemma: c[2], pos: c[3], count: 0, forms: {}, sentences: [] }
    e.count++; if (Object.keys(e.forms).length < 6) e.forms[c[1]] = c[9]
    if (e.sentences.length < 3 && !e.sentences.includes(id)) e.sentences.push(id)
    lemmas.set(key, e)
  }
}
mkdirSync('data/work', { recursive: true })
const put = (name, list, n) => { for (let i = 0; i < n; i++) writeFileSync(`data/work/${name}-${i + 1}.json`, JSON.stringify(list.filter((_, k) => k % n === i), null, 1)) }
const all = [...lemmas.values()].sort((a, b) => b.count - a.count).filter((e) => e.count > 1) // version 0.1: words seen at least twice
put('lemmas', all, L); put('sentences', sentences, S)
console.log(all.length, 'lemma+pos,', sentences.length, 'sentences')
