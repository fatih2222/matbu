// Sentence list, one sentence with its word card.
import { ar, badge, bar, esc, icon, on } from './dom.js'
import { addWord, markKnown, readingList } from '../engine/progress.js'
import { isKnown } from '../engine/srs.js'

const FEATS = { 'Case=Acc': 'belirtme (-i)', 'Case=Dat': 'yönelme (-e)', 'Case=Loc': 'bulunma (-de)', 'Case=Abl': 'ayrılma (-den)', 'Case=Gen': 'ilgi (-in)', 'Case=Ins': 'araç (ile)', 'Number=Plur': 'çoğul', 'Person[psor]=1': '1. kişi iyelik', 'Person[psor]=2': '2. kişi iyelik', 'Person[psor]=3': '3. kişi iyelik',
  'Tense=Past': 'geçmiş zaman', 'Tense=Fut': 'gelecek zaman', 'Tense=Pres': 'geniş ya da şimdiki zaman', 'Polarity=Neg': 'olumsuz', 'VerbForm=Conv': 'zarf-fiil', 'VerbForm=Part': 'sıfat-fiil', 'VerbForm=Vnoun': 'isim-fiil', 'Mood=Imp': 'emir', 'Mood=Cnd': 'şart', 'Voice=Pass': 'edilgen', 'Voice=Cau': 'ettirgen' }
const POS = { NOUN: 'isim', VERB: 'fiil', ADJ: 'sıfat', ADV: 'zarf', PRON: 'zamir', DET: 'belirteç', ADP: 'edat', CCONJ: 'bağlaç', SCONJ: 'bağlaç', PROPN: 'özel ad', NUM: 'sayı', INTJ: 'ünlem', AUX: 'yardımcı fiil', PART: 'edat', X: '' }
const arabicText = (s) => s.tokens.map((t) => (t.p ? { ',': '،', '?': '؟', ';': '؛', '...': '…' }[t.p] || t.p : t.a)).join(' ').replace(/ ([.!،؟؛:…»”)])/g, '$1')
/** The corpus stores verb stems; learners know verbs with -mek/-mak. */
const dictionary = (w) => w.pos !== 'VERB' ? w.lemma : w.lemma + (/[aıouâû][^aıoueiöüâîû]*$/.test(w.lemma) ? 'mak' : 'mek')
let shown = 60, mode = null

export function list(root, { data, store }) {
  const state = store.get(), all = readingList(data, state), ready = all.filter((x) => x.readable), rest = all.filter((x) => !x.readable)
  const row = (x) => { const words = x.sentence.tokens.filter((t) => t.w), known = words.filter((t) => isKnown(state.cards[`k:${t.w}`])).length
    return `<a href="#/oku/${x.sentence.id}">${ar(arabicText(x.sentence))}<span class="meta">${x.sentence.n} kelime${known ? ` · ${known} tanesini biliyorsun` : ''}${x.done ? ' · okundu' : ''}</span></a>` }
  const unread = ready.filter((x) => !x.done), read = ready.filter((x) => x.done)
  const part = (title, items, note) => items.length ? `<div class="section"><span class="eyebrow">${title}</span><span class="meta">${note || items.length}</span></div><div class="sentences">${items.slice(0, shown).map(row).join('')}</div>${items.length > shown ? '<button class="btn" data-do="more" style="margin-top:16px">Daha fazla göster</button>' : ''}` : ''
  root.innerHTML = `${bar('Oku')}${ready.length ? '' : '<div class="empty"><h2>Okumaya hazır cümle henüz yok.</h2><p>Birkaç ders daha bitirince burada cümleler çıkacak.</p></div><p style="text-align:center"><a class="btn primary" href="#/dersler">Derslere git</a></p>'}
    ${part('Sana uygun', unread, 'kolaydan zora')}${part('Okudukların', read)}${ready.length ? part('Daha öğrenmediğin harfler var', rest) : ''}`
  on(root, { more: () => { const y = scrollY; shown += 60; list(root, { data, store }); scrollTo(0, y) } })
}

export function sentence(root, { data, store, id }) {
  const s = data.sentence(id)
  if (!s) { root.innerHTML = `${bar('Cümle bulunamadı')}<p class="empty">Bu adreste bir cümle yok.</p><a class="btn primary" href="#/oku">Cümlelere git</a>`; return }
  const order = readingList(data, store.get()).filter((x) => x.readable).map((x) => x.sentence.id), at = order.indexOf(id)
  const nextId = readingList(data, store.get()).find((x) => x.readable && !x.done && x.sentence.id !== id)?.sentence.id
  let open = null, modern = false
  mode ??= store.get().settings.hideLatin ? 0 : 1
  const MODES = ['kapalı', 'cümle', 'kelime altı']
  const word = (t, i) => `<button data-do="word" data-i="${i}" aria-pressed="${open === i}" ${t.bad ? 'class="bad"' : ''} lang="ota">${esc(t.a)}</button>`

  function wordCard() {
    if (open === null) return `<div class="word"><p class="eyebrow">Kelime</p><p class="text">Bir kelimeye dokun; okunuşu ve anlamı burada çıkar.</p></div>`
    const t = s.tokens[open], w = t.w && data.word(t.w), known = w && isKnown(store.get().cards[`k:${w.id}`])
    const feats = (t.f || '').split('|').map((f) => FEATS[f]).filter(Boolean), kind = w ? [POS[w.pos], ...feats].filter(Boolean).join(' · ') : ''
    return `<div class="word open" role="dialog" aria-label="Kelime"><div class="head"><span class="latin">${esc(t.l)}</span>${ar(t.a)}</div>
      ${t.bad ? `<p class="meta">${badge.unsure} Bu kelimenin yazımı ile okunuşu kaynakta tutmuyor; dizgi hatası olabilir.</p>` : ''}
      <dl>${w?.meaning ? `<dt>Anlamı</dt><dd>${esc(w.meaning)} ${w.sure === 'low' ? badge.unsure : badge.ai}</dd>` : ''}${w && w.pos !== 'PHRASE' && dictionary(w) !== w.latin ? `<dt>Sözlük biçimi</dt><dd class="latin">${esc(dictionary(w))}</dd>` : ''}${kind ? `<dt>Dil bilgisi</dt><dd>${esc(kind)}</dd>` : ''}</dl>
      <div class="row">${w ? `<button class="btn" data-do="know" aria-pressed="${!!known}">Biliyorum</button><button class="btn" data-do="learn" ${store.get().cards[`k:${w.id}`] ? 'disabled' : ''}>${store.get().cards[`k:${w.id}`] ? 'Tekrar listende' : 'Tekrara ekle'}</button>` : ''}<button class="btn quiet close" data-do="shut">Kapat</button></div></div>`
  }
  function draw() {
    document.body.classList.toggle('sheet', open !== null)
    const punct = (p) => `<span>${esc({ ',': '،', '?': '؟', ';': '؛', '...': '…' }[p] || p)}</span>`
    const text = mode === 2 ? `<div class="under">${s.tokens.map((t, i) => t.p ? '' : `<div>${word(t, i)}<span>${esc(t.l)}</span></div>`).join('')}</div>`
      : `<p class="line" lang="ota" dir="rtl">${s.tokens.map((t, i) => t.p ? `${/^[.!?,;:…”»)]/.test(t.p) ? '' : ' '}${punct(t.p)}` : ` ${word(t, i)}`).join('')}</p>`
    root.innerHTML = `${bar(at >= 0 ? `${at + 1} / ${order.length}` : 'Cümle', { h1: false, left: `<a class="icon" href="#/oku" aria-label="Geri">${icon('back')}</a>`, right: `<button class="btn quiet" data-do="mode">Okunuş: ${MODES[mode]}</button>` })}
      <div class="reader"><div>${text}${mode === 1 ? `<p class="reading latin">${esc(s.latin)}</p>` : ''}
        ${s.same ? '<p class="reading meta">Bugünkü Türkçesi de aynı.</p>' : ''}${s.modern ? (modern ? `<div class="reading"><p class="eyebrow">Bugünkü Türkçesi</p><p>${esc(s.modern)}</p><p class="meta">${s.sure === 'low' ? badge.unsure : badge.ai}</p></div>` : '<p><button class="btn quiet" data-do="modern">Bugünkü Türkçesini göster</button></p>') : ''}
        ${s.doubtful ? '<p class="meta">Altı noktalı kelimenin yazımı kaynakta şüpheli.</p>' : ''}
        <div class="row" style="margin-top:16px"><button class="btn primary" data-do="read">${store.get().read[id] ? 'Sonraki cümle' : 'Okudum, sonraki'}</button></div>
        <div class="pager">${at > 0 ? `<a class="btn quiet" href="#/oku/${order[at - 1]}">Önceki</a>` : '<span></span>'}${at >= 0 && at < order.length - 1 ? `<a class="btn quiet" href="#/oku/${order[at + 1]}">Atla</a>` : ''}</div>
        <p class="meta">Kaynak: UD_Ottoman_Turkish-BOUN · ${esc(id)} · CC BY-SA 4.0</p></div>${wordCard()}</div>`
  }
  const wordId = () => s.tokens[open].w
  const keep = (f) => { const y = scrollY; f(); draw(); scrollTo(0, y) }
  on(root, {
    word: (b) => { const i = +b.dataset.i; keep(() => { open = open === i ? null : i }); if (open !== null && innerWidth < 900) root.querySelector(`[data-i="${i}"]`).scrollIntoView({ block: 'center' }); root.querySelector(`[data-i="${i}"]`).focus({ preventScroll: true }) },
    shut: () => keep(() => { open = null }), mode: () => keep(() => { mode = (mode + 1) % 3 }), modern: () => keep(() => { modern = true }),
    know: () => keep(() => store.update((d) => { const k = `k:${wordId()}`; if (isKnown(d.cards[k])) d.cards[k] = { ...d.cards[k], box: 0, due: Date.now() }; else markKnown(d, wordId(), Date.now()) })),
    learn: () => keep(() => store.update((d) => addWord(d, wordId(), Date.now()))),
    read: () => { store.update((d) => { d.read[id] ||= Date.now() }); location.hash = nextId ? `#/oku/${nextId}` : '#/oku' },
  })
  const esckey = (e) => { if (e.key === 'Escape' && open !== null) keep(() => { open = null }) }
  document.addEventListener('keydown', esckey)
  draw()
  return () => { document.removeEventListener('keydown', esckey); document.body.classList.remove('sheet') }
}
