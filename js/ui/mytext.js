// The learner's own text: paste it, read it word by word. Nothing is sent anywhere; texts stay in this browser.
import { ar, badge, bar, esc, icon, on } from './dom.js'
import { analyse, cleanText, loadTexts, MAX_TEXT, saveTexts, spellOut, withText } from '../engine/mytext.js'
import { addWord } from '../engine/progress.js'
import { arabicText } from './read.js'

let draft = '', current = null, texts = null
const isDemo = () => new URLSearchParams(location.search).has('demo')
const storage = () => { try { return isDemo() ? null : window.localStorage } catch { return null } }
const PUNCT = { ',': '،', '?': '؟', ';': '؛' }, TIGHT = /^[.!?,;:،؟؛…”»)\]]/

export function mytext(root, { data, store }) {
  texts ??= loadTexts(storage())
  let open = null, asking = null, note = '', result = current === null ? null : analyse(data, current)

  const saved = () => texts.length ? `<div class="section"><span class="eyebrow">Son metinlerin</span><span class="pill">${texts.length}</span></div><ul class="mytexts">${texts.map((t, i) => `<li><button class="mytext-open" data-do="again" data-i="${i}">${ar(t.text.slice(0, 120))}<span class="meta">${new Date(t.at).toLocaleDateString('tr', { day: 'numeric', month: 'long' })}</span></button><button class="mytext-delete" data-do="ask" data-i="${i}" aria-label="Metni sil">${icon('trash')}</button>
      ${asking === i ? '<div class="mytext-ask" role="alert"><p class="meta" style="color:var(--ink)">Bu metin silinsin mi?</p><div class="row"><button class="btn danger" data-do="remove">Sil</button><button class="btn quiet" data-do="keep">Vazgeç</button></div></div>' : ''}</li>`).join('')}</ul>` : ''
  const write = () => {
    document.body.classList.remove('focus')
    root.innerHTML = `${bar('Kendi metnin', { left: `<a class="icon" href="#/oku" aria-label="Geri">${icon('back')}</a>` })}<section class="stage">
      <p class="text" style="margin-top:0">Arap harfli bir metni yapıştır. Uygulama tanıdığı kelimeleri gösterir, ötekilerin harflerini açar.</p>
      <label class="sr" for="mine">Arap harfli metin</label><textarea id="mine" class="mytext-input" lang="ota" dir="rtl" maxlength="${MAX_TEXT}" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="متن">${esc(draft)}</textarea>
      <p class="meta mytext-hint" role="status">${note || `Metin cihazından çıkmaz. En çok ${MAX_TEXT.toLocaleString('tr')} harf.`}</p>
      <div class="row"><button class="btn" data-do="sample">Örnek cümle koy</button><button class="btn primary mytext-go" data-do="read">Oku</button></div>${saved()}</section>`
    root.querySelector('textarea').oninput = (e) => { draft = e.target.value }
  }

  const body = () => {
    let tight = true
    return result.items.map((x, i) => {
      if (x.type === 'break') { tight = true; return '<br>' }
      if (x.type === 'space') return ' '
      if (x.type === 'mark') return `${TIGHT.test(x.text) && !tight ? '&NoBreak;' : ''}<span>${esc(PUNCT[x.text] || x.text)}</span>`
      tight = false
      const label = x.type === 'number' ? '' : x.how === 'unknown' ? 'class="unknown"' : x.how === 'corpus' ? '' : 'class="guessed"'
      return `<button data-do="word" data-i="${i}" aria-pressed="${open === i}" ${label} lang="ota">${esc(x.text)}</button>`
    }).join('')
  }
  const wordRow = (w, how) => {
    const added = !!store.get().cards[`k:${w.id}`]
    return `<div class="mytext-entry"><p><b class="latin">${esc(w.latin)}</b> ${how === 'corpus' ? '<span class="badge">Derlemden</span>' : badgeGuess}</p>${w.meaning ? `<p style="margin-top:4px">${esc(w.meaning)} ${w.sure === 'low' ? badge.unsure : badge.ai}</p>` : ''}
      <div class="row"><a class="btn" href="#/sozluk/${encodeURIComponent(w.id)}">Sözlükte aç</a><button class="btn" data-do="learn" data-id="${esc(w.id)}" ${added ? 'disabled' : ''}>${added ? 'Tekrar listende' : 'Tekrara ekle'}</button></div></div>`
  }
  const badgeGuess = '<span class="badge unsure">Tahmin</span>'
  function card() {
    if (open === null) return ''
    const x = result.items[open]
    const inside = x.type === 'number' ? `<p class="text">Sayı: <b>${esc(x.value)}</b></p>`
      : x.how === 'corpus' ? `${x.words.length > 1 ? '<p class="meta" style="margin-top:8px">Bu yazım birkaç türlü okunur; cümleye uyanı seç.</p>' : ''}${x.words.slice(0, 4).map((w) => wordRow(w, 'corpus')).join('')}`
      : x.how === 'near' ? `<p class="meta" style="margin-top:8px">Tam bu yazım derlemde yok. Çok benzeyen bir yazım: ${ar(x.words[0].arabic)}</p>${x.words.slice(0, 3).map((w) => wordRow(w, 'near')).join('')}`
      : x.how === 'guess' ? `${x.guesses.map((g) => `<p style="margin-top:8px"><b class="latin">${esc(g.latin)}</b> ${badgeGuess}</p>`).join('')}<p class="meta" style="margin-top:4px">Bilinen bir kelimeye ek getirerek bulundu, yanlış olabilir. Dayandığı kelime:</p>${[...new Map(x.guesses.map((g) => [g.stem.id, g.stem])).values()].map((w) => wordRow(w, 'corpus')).join('')}`
      : `<p class="meta" style="margin-top:8px">Bu kelime derlemde yok. Harflerinden okumayı dene; kısa ünlüler çoğu zaman yazılmaz.</p><dl class="mytext-letters">${spellOut(data, x.text).map((l) => `<div><dt>${ar(l.ch)}</dt><dd>${esc(l.name)}<span class="meta">${esc(l.sound)}</span></dd></div>`).join('')}</dl>`
    return `<div class="sheet-backdrop" data-do="shut" aria-hidden="true"></div><div class="word open mytext-card" role="dialog" aria-label="Kelime"><div class="sheet-handle" aria-hidden="true"></div><div class="head"><p class="eyebrow">Kelime</p>${ar(x.text)}</div>${inside}<div class="row"><button class="btn quiet" data-do="shut">Kapat</button></div></div>`
  }
  const show = () => {
    document.body.classList.add('focus')
    const { words, known, guessed } = result, rest = words - known - guessed
    root.innerHTML = `${bar('Kendi metnin', { h1: false, left: `<button class="icon" data-do="edit" aria-label="Metne dön">${icon('back')}</button>` })}<section class="stage">
      <article class="reader-page"><p class="line mytext-line" lang="ota" dir="rtl">${body()}</p></article>
      <div class="card mytext-sum"><p><b>${words} kelimeden ${known} tanesi tanındı.</b></p><p class="meta">${[guessed ? `${guessed} kelime <span class="guessed">tahmin edildi</span>` : '', rest ? `${rest} kelime <span class="unknown">bilinmiyor</span>` : ''].filter(Boolean).join(', ') || 'Bilinmeyen kelime yok'}. Okunuşu görmek için kelimeye dokun.</p></div>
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
    word: (b) => { const i = +b.dataset.i; if (open === i) return shut(); keep(() => { open = i }); const w = root.querySelector(`.mytext-line [data-i="${i}"]`); w.scrollIntoView({ block: 'center' }); w.focus({ preventScroll: true }) },
    shut,
    learn: (b) => keep(() => store.update((d) => addWord(d, b.dataset.id, Date.now()))),
  })
  const esckey = (e) => { if (e.key === 'Escape' && open !== null) shut() }
  document.addEventListener('keydown', esckey)
  paint()
  return () => { document.removeEventListener('keydown', esckey); document.body.classList.remove('sheet', 'focus') }
}
