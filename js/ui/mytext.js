// The learner's own text: paste it, read it word by word. Nothing is sent anywhere; texts stay in this browser.
import { ar, badge, bar, esc, icon, on } from './dom.js'
import { analyse, cleanText, loadTexts, MAX_TEXT, saveTexts, withText } from '../engine/mytext.js'
import { arabicText, flow, focusSheet, leaveMark, returnMark, sheetKeys, showSheet, tie, under as underWords, wordActions, wordState } from './read.js'
import { speakButton } from './speak.js'

let draft = '', current = null, texts = null, under = false
const isDemo = () => new URLSearchParams(location.search).has('demo')
const storage = () => { try { return isDemo() ? null : window.localStorage } catch { return null } }
const PUNCT = { ',': '،', '?': '؟', ';': '؛' }, TIGHT = /^[.!?,;:،؟؛…”»)\]]/, SIGN = /[.!?,;:،؟؛…“”«»()[\]"'‘’–—-]/

export function mytext(root, { data, store }) {
  texts ??= loadTexts(storage())
  let open = returnMark()
  if (open !== null && current === null) draft = current = texts[0]?.text ?? null // back from the dictionary after a reload
  let asking = null, note = '', result = current === null ? null : analyse(data, current)
  if (!result?.items[open]) open = null

  const saved = () => texts.length ? `<div class="section"><span class="eyebrow">Son metinlerin</span><span class="pill">${texts.length}</span></div><ul class="mytexts">${texts.map((t, i) => `<li><button class="mytext-open" data-do="again" data-i="${i}">${ar(t.text.slice(0, 120))}<span class="meta">${new Date(t.at).toLocaleDateString('tr', { day: 'numeric', month: 'long' })}</span></button><button class="mytext-delete" data-do="ask" data-i="${i}" aria-label="Metni sil">${icon('trash')}</button>
      ${asking === i ? '<div class="mytext-ask" role="alert"><p class="meta" style="color:var(--ink)">Bu metin silinsin mi?</p><div class="row"><button class="btn danger" data-do="remove">Sil</button><button class="btn quiet" data-do="keep">Vazgeç</button></div></div>' : ''}</li>`).join('')}</ul>` : ''
  const write = () => {
    document.body.classList.remove('focus')
    root.innerHTML = `${bar('Kendi metnin', { left: `<a class="icon" href="#/" aria-label="Geri">${icon('back')}</a>` })}<section class="stage">
      <p class="text" style="margin-top:0">Arap harfli bir metni yapıştır. Kelimelere dokununca okunuşunu ve anlamını gösterir.</p>
      <label class="sr" for="mine">Arap harfli metin</label><textarea id="mine" class="mytext-input" lang="ota" dir="rtl" maxlength="${MAX_TEXT}" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="متن">${esc(draft)}</textarea>
      <p class="meta mytext-hint" role="status">${note || `Metin cihazından çıkmaz. En çok ${MAX_TEXT.toLocaleString('tr')} harf.`}</p>
      <div class="row"><button class="btn" data-do="sample">Örnek cümle koy</button><button class="btn primary mytext-go" data-do="read">Oku</button></div>${saved()}</section>`
    root.querySelector('textarea').oninput = (e) => { draft = e.target.value }
  }

  const MARK = { near: 'guessed', guess: 'guessed', unknown: 'unknown' }
  const button = (x, i) => `<button data-do="word" data-i="${i}" aria-pressed="${open === i}" ${MARK[x.how] ? `class="${MARK[x.how]}"` : ''} lang="ota">${esc(x.text)}</button>`
  /** The reading under a word: at most two when the spelling is read in several ways. */
  const readings = (x) => x.type === 'number' ? x.value : [...new Set((x.how === 'guess' ? x.guesses.slice(0, 1) : x.words).map((w) => w.latin))].slice(0, 2).join(' / ') || '?'
  const body = () => {
    const items = []
    let last = null, other = '' // what stood right before, null after a space; other: a run of Latin letters or the like
    result.items.forEach((x, i) => {
      if (x.type === 'mark' && !SIGN.test(x.text)) {
        const glued = other ? items.pop().glued : !!last && !TIGHT.test(last)
        items.push({ word: `<span dir="ltr">${esc(other += x.text)}</span>`, latin: '', glued }); last = x.text
        return
      }
      other = ''
      if (x.type === 'space') { last = null; return }
      if (x.type === 'break') { items.push({}); last = null; return }
      const glued = !!last && !TIGHT.test(last)
      if (x.type !== 'mark') items.push({ word: button(x, i), latin: readings(x), how: MARK[x.how], glued })
      else items.push({ sign: esc(PUNCT[x.text] || x.text), after: TIGHT.test(x.text) || !!last, glued })
      last = x.text
    })
    const out = tie(items)
    return under ? `<div class="under mytext-line">${underWords(out)}</div>` : `<p class="line mytext-line" lang="ota" dir="rtl">${flow(out)}</p>`
  }
  const badgeGuess = '<span class="badge unsure">Tahmin</span>'
  const reading = (latin, mark) => `<div class="mytext-said"><b class="latin">${esc(latin)}</b>${speakButton(latin)}${mark}</div>`
  const meaning = (w) => w.meaning ? `<p>${esc(w.meaning)} ${w.sure === 'low' ? badge.unsure : badge.ai}</p>` : ''
  const openWord = (w) => `<a class="btn quiet" data-do="leave" href="#/sozluk/${encodeURIComponent(w.id)}">Sözlükte aç</a>`
  const wordRow = (w, how) => `<div class="mytext-entry">${reading(w.latin, how === 'corpus' ? '<span class="badge">Derlemden</span>' : badgeGuess)}${meaning(w)}${wordState(store.get().cards[`k:${w.id}`], w.id)}${openWord(w)}</div>`
  /** Guesses with the plain form they come from. The corpus word behind it may be another form ("gelmemişti"), so it is not offered for repetition. */
  const guessRow = (g) => `<div class="mytext-entry">${reading(g.latin, badgeGuess)}${g.root ? `<p>Kökü: <b class="latin">${esc(g.root)}</b></p>` : ''}${meaning(g.stem)}${openWord(g.stem)}</div>`
  function card() {
    if (open === null) return ''
    const x = result.items[open], hint = (t) => `<p class="meta" style="margin-top:8px">${t}</p>`
    const inside = x.type === 'number' ? `<p class="text">Sayı: <b>${esc(x.value)}</b></p>`
      : x.how === 'corpus' ? `${x.words.length > 1 ? hint('Bu yazım birkaç türlü okunur; cümleye uyanı seç.') : ''}${x.words.slice(0, 4).map((w) => wordRow(w, 'corpus')).join('')}`
      : x.how === 'near' ? `${hint(`Tam bu yazım derlemde yok. Çok benzeyen bir yazım: ${ar(x.words[0].arabic)}`)}${x.words.slice(0, 3).map((w) => wordRow(w, 'near')).join('')}`
      : x.how === 'guess' ? `${hint('Bilinen bir kelimeye ek getirerek bulundu, yanlış olabilir.')}${x.guesses.map(guessRow).join('')}`
      : hint('Bu kelime derlemde yok.')
    return `<div class="sheet-backdrop" data-do="shut" aria-hidden="true"></div><div class="word open mytext-card" role="dialog" aria-modal="true" aria-label="Kelime" tabindex="-1"><div class="sheet-handle" aria-hidden="true"></div><div class="head"><p class="eyebrow">Kelime</p>${ar(x.text)}</div>${inside}<div class="row"><button class="btn quiet" data-do="shut">Kapat</button></div></div>`
  }
  const show = () => {
    document.body.classList.add('focus')
    const { words, known, guessed } = result, rest = words - known - guessed
    root.innerHTML = `${bar('Kendi metnin', { h1: false, left: `<a class="icon" href="#/" aria-label="Oku ekranına dön">${icon('back')}</a>`, right: `<button class="btn quiet" data-do="under">Okunuş: ${under ? 'kelime altı' : 'kapalı'}</button>` })}<section class="stage">
      <article class="reader-page">${body()}</article>
      <div class="card mytext-sum"><p><b>${words} kelimeden ${known} tanesi tanındı.</b></p><p class="meta">${[guessed ? `${guessed} kelime <span class="guessed">tahmin edildi</span>` : '', rest ? `${rest} kelime <span class="unknown">bilinmiyor</span>` : ''].filter(Boolean).join(', ') || 'Bilinmeyen kelime yok'}. ${under ? 'Anlamı' : 'Okunuşu'} görmek için kelimeye dokun.</p></div>
      <div class="dock"><div class="row"><button class="btn quiet" data-do="fresh">Yeni metin</button><button class="btn primary" data-do="edit">Metni değiştir</button></div></div></section>${card()}`
  }
  const paint = () => { document.body.classList.toggle('sheet', open !== null); if (result) show(); else write() }
  const fresh = () => { const box = storage(); return box ? loadTexts(box) : texts } // another tab may have saved one
  const keep = (f) => { const y = scrollY; f(); paint(); scrollTo(0, y); if (!root.contains(document.activeElement)) root.focus({ preventScroll: true }) }
  const start = (text) => {
    const clean = cleanText(text).trim(), found = analyse(data, clean)
    if (!found.words) { note = clean ? 'Bu metinde Arap harfli kelime bulunamadı.' : 'Önce bir metin yapıştır.'; paint(); root.querySelector('textarea').focus(); return }
    note = ''; draft = current = clean; result = found; open = asking = null
    texts = withText(fresh(), clean, Date.now()); saveTexts(storage(), texts)
    paint(); scrollTo(0, 0); root.focus({ preventScroll: true })
  }
  const leave = () => { result = null; current = null; open = null; paint(); scrollTo(0, 0) }
  const shut = () => { const i = open; keep(() => { open = null }); root.querySelector(`.mytext-line [data-i="${i}"]`)?.focus({ preventScroll: true }) }
  on(root, {
    read: () => start(draft),
    sample: () => { if (draft.trim() && !data.sentences.some((x) => arabicText(x) === draft)) { note = 'Kutuda metnin var. Örnek için önce onu sil.'; return paint() } const s = data.sentences.filter((x) => x.n >= 6 && x.n <= 14 && !x.doubtful); draft = arabicText(s[Math.floor(Math.random() * s.length)]); note = ''; paint() },
    again: (b) => start(texts[+b.dataset.i].text),
    ask: (b) => keep(() => { asking = +b.dataset.i }), keep: () => keep(() => { asking = null }),
    remove: () => keep(() => { const gone = texts[asking]; texts = fresh().filter((t) => t.text !== gone.text); asking = null; saveTexts(storage(), texts) }),
    edit: leave, fresh: () => { draft = ''; leave() },
    word: (b) => { const i = +b.dataset.i; if (open === i) return shut(); keep(() => { open = i }); showSheet(root, i) },
    shut, leave: () => leaveMark(open), under: () => { keep(() => { under = !under }); root.querySelector('[data-do=under]').focus({ preventScroll: true }) },
    ...wordActions(root, store, keep),
  })
  const stop = sheetKeys(root, shut)
  paint(); focusSheet(root)
  return () => { stop(); document.body.classList.remove('sheet', 'focus') }
}
