// Reads the treebank and cleans its Arabic column. Every change is counted, see docs/arastirma-yazim.md.
import { readFileSync } from 'node:fs'
import { ZWNJ } from '../js/engine/text.js'
const AR = /[\u0600-\u06ff]/, NONJOIN = 'اآأدذرزژوؤةء'
export const fixes = { medde: 0, hemze: 0, space: 0, zwnj: 0 }

export function cleanArabic(raw, latin) {
  let a = (raw.split('|').find((x) => AR.test(x)) || '').replace(/^[A-Za-z]+=/, '').replace(/[!?؟.,،:"“”()]/g, '').trim()
  if (!a) return null
  a = a.replace(/^[_\d:]+\s*/, '')
  a = a.replace(/ی/g, 'ى').replace(/ک/g, 'ك').replace(/ە/g, 'ه').replace(/ي$/, 'ى').replace(/ي(?=[\s\u200c])/g, 'ى').replace(/ى(?=[^\s\u200c])/g, 'ي')
  const first = latin.toLocaleLowerCase('tr')[0]
  // The corpus types medde (آ) as elif + fatha/tanwin or as hemze-elif at the start of a word.
  if (/^(ا[\u064b\u064e]|أ)/.test(a)) { const to = 'aâ'.includes(first) ? 'آ' : 'ا'; fixes[to === 'آ' ? 'medde' : 'hemze']++; a = a.replace(/^(ا[\u064b\u064e]|أ)/, to) }
  a = a.replace(/([\s\u200c])ا[\u064b\u064e]/g, '$1آ').replace(/[\u064e\u0650\u064f\u0652]/g, '')
  if (a.endsWith(ZWNJ)) { a = a.replace(/\u200c+$/, ''); fixes.zwnj++ }
  if (/ /.test(a) && !/[ -]/.test(latin) && !/^(bir|hanımefendi|beyefendi)/i.test(latin)) {
    a = a.replace(/(.) +(?=(.))/g, (m, p, n) => { fixes.space++; return n === 'ء' ? p + n.replace('ء', '') + '' : p === 'ه' ? p + ZWNJ : NONJOIN.includes(p) ? p : m })
    a = a.replace(/هء$/, 'هٔ')
  }
  return a
}

/** Pieces the corpus splits off are joined as the print has them: the izafet hemze sits on the he (نقطه ء -> نقطهٔ), "اجر اى" is one word. */
const joinIzafet = (a) => a && a.replace(/ه ?ء(?=\s|$)/g, 'هٔ').replace(/ر اى$/, 'راى')

export function readCorpus() {
  const out = []
  for (const part of ['train', 'test']) for (const block of readFileSync(new URL(`../data/source/ota_boun-ud-${part}.conllu`, import.meta.url), 'utf8').replace(/\r/g, '').split(/\n\n+/)) {
    const id = block.match(/^# sent_id = (.*)$/m)?.[1]
    if (!id) continue
    const tokens = []
    for (const line of block.split('\n')) {
      const c = line.split('\t')
      if (!/^\d+$/.test(c[0])) continue
      if (c[3] === 'PUNCT') { tokens.push({ punct: c[1] }); continue }
      const split = cleanArabic(c[9], c[1]), arabic = joinIzafet(split)
      tokens.push({ latin: c[1], arabic, ...(split === arabic ? {} : { split }), lemma: c[2], pos: c[3] })
    }
    out.push({ id, latin: block.match(/^# text = (.*)$/m)[1], tokens })
  }
  return out
}
