// Start screen (Oku), passage reader and sentence reader with the word card.
import { ar, badge, bar, esc, icon, on } from './dom.js'
import { addWord, markKnown, passageKey, passageList, readingList, startText, stats } from '../engine/progress.js'
import { countWork } from '../engine/course.js'
import { quizExercise } from '../engine/exercises.js'
import { runSession } from './session.js'
import { hush, speakButton } from './speak.js'
import { isKnown } from '../engine/srs.js'

const FEATS = { 'Case=Acc': 'belirtme (-i)', 'Case=Dat': 'yönelme (-e)', 'Case=Loc': 'bulunma (-de)', 'Case=Abl': 'ayrılma (-den)', 'Case=Gen': 'ilgi (-in)', 'Case=Ins': 'araç (ile)', 'Number=Plur': 'çoğul', 'Person[psor]=1': '1. kişi iyelik', 'Person[psor]=2': '2. kişi iyelik', 'Person[psor]=3': '3. kişi iyelik',
  'Tense=Past': 'geçmiş zaman', 'Tense=Fut': 'gelecek zaman', 'Tense=Pres': 'geniş ya da şimdiki zaman', 'Polarity=Neg': 'olumsuz', 'VerbForm=Conv': 'zarf-fiil', 'VerbForm=Part': 'sıfat-fiil', 'VerbForm=Vnoun': 'isim-fiil', 'Mood=Imp': 'emir', 'Mood=Cnd': 'şart', 'Voice=Pass': 'edilgen', 'Voice=Cau': 'ettirgen' }
export const POS = { NOUN: 'isim', VERB: 'fiil', ADJ: 'sıfat', ADV: 'zarf', PRON: 'zamir', DET: 'belirteç', ADP: 'edat', CCONJ: 'bağlaç', SCONJ: 'bağlaç', PROPN: 'özel ad', NUM: 'sayı', INTJ: 'ünlem', AUX: 'yardımcı fiil', PART: 'edat', X: '' }
export const arabicText = (s) => s.tokens.map((t) => (t.p ? { ',': '،', '?': '؟', ';': '؛', '...': '…' }[t.p] || t.p : t.a)).join(' ').replace(/ ([.!،؟؛:…»”)])/g, '$1')
/** The corpus stores verb stems; learners know verbs with -mek/-mak. */
export const dictionaryForm = (w) => w.pos !== 'VERB' ? w.lemma : w.lemma + (/[aıouâû][^aıoueiöüâîû]*$/.test(w.lemma) ? 'mak' : 'mek')
let shown = 60, mode = null, modeFrom = null, tab = 'parca'

const switcher = () => `<div class="switch" role="group" aria-label="Ne okuyacaksın">${[['parca', 'Parçalar'], ['cumle', 'Cümleler']].map(([k, label]) => `<button data-do="tab" data-tab="${k}" aria-pressed="${tab === k}">${label}</button>`).join('')}</div>`

function continueCard(next) {
  if (next.kind === 'passage') {
    const p = next.passage
    return `<a class="card next" href="${next.href}"><span class="pill accent">${next.resume ? 'Kaldığın yer' : 'Okumaya başla'}</span><h2>${esc(p.title)}</h2><p class="meta">${esc(p.from)} · ${p.sentences.length} cümle, ${p.n} kelime</p><span class="btn primary">${next.resume ? 'Devam et' : 'Oku'}</span></a>`
  }
  if (next.kind === 'sentence') {
    return `<a class="card next" href="${next.href}"><span class="pill accent">${next.resume ? 'Kaldığın yer' : 'Sıradaki cümle'}</span>${ar(arabicText(next.sentence), 'next-ar')}<p class="meta">${next.sentence.n} kelime</p><span class="btn primary">${next.resume ? 'Devam et' : 'Oku'}</span></a>`
  }
  return `<a class="card next" href="#/metnim"><span class="pill accent">Tamamlandı</span><h2>Bütün metinleri okudun</h2><p class="meta">Kendi metnini yapıştırıp okuyabilir ya da aşağıdan bir metne dönebilirsin.</p><span class="btn primary">Kendi metnin</span></a>`
}

export function list(root, { data, store }) {
  const state = store.get(), now = Date.now(), s = stats(data, state, now), goal = state.settings.goal
  const first = !s.sentences && !s.passages && !s.words && !s.lessons && !state.lastRead
  const next = startText(data, state)
  const head = `${bar('Matbu', { right: `<a class="icon end" href="#/ayarlar" aria-label="Ayarlar">${icon('settings')}</a>` })}
    ${store.problem() ? '<div class="error"><p>Kayıtla ilgili bir sorun var.</p><a class="btn" href="#/ayarlar">Ayrıntıya bak</a></div>' : ''}
    ${first ? '<p class="meta intro-line">Matbu metin oku; bilmediğin kelimeye dokun.</p>' : ''}
    ${continueCard(next)}
    <a class="card goal-slim" href="#/ilerleme"><b>${s.today >= goal ? 'Hedef tamam' : `Bugün ${s.today} / ${goal}`}</b><span class="track"><i style="width:${Math.min(100, 100 * s.today / goal)}%"></i></span><span class="goal-more">İlerleme ${icon('go')}</span></a>
    <a class="card drill own-card" href="#/metnim"><span class="ic-badge">${icon('pen')}</span><span class="drill-body"><b>Kendi metnin</b><span class="meta">Arap harfli metin yapıştır, kelime kelime oku</span></span><span class="chev">${icon('go')}</span></a>
    ${switcher()}`
  const change = (b) => { tab = b.dataset.tab; list(root, { data, store }); root.querySelector(`[data-tab="${tab}"]`).focus({ preventScroll: true }) }
  if (tab === 'parca') {
    const all = passageList(data, state)
    root.innerHTML = `${head}<p class="meta">Birbirini izleyen birkaç cümle ve sonunda iki soru. Kolaydan zora.</p>
      <div class="passages">${all.map(({ passage: p, done }) => `<a class="card" href="#/parca/${p.id}"><span><b>${esc(p.title)}</b><span class="meta">${esc(p.from)} · ${p.sentences.length} cümle, ${p.n} kelime</span></span>${done ? `<span class="ic-badge">${icon('check')}<span class="sr">okundu</span></span>` : `<span class="chev">${icon('go')}</span>`}</a>`).join('')}</div>`
    return on(root, { tab: change })
  }
  const all = readingList(data, state)
  const row = (x) => {
    const words = x.sentence.tokens.filter((t) => t.w), known = words.filter((t) => isKnown(state.cards[`k:${t.w}`])).length
    return `<a href="#/oku/${x.sentence.id}">${ar(arabicText(x.sentence))}<span class="meta">${x.sentence.n} kelime${known ? ` · ${known} tanesini biliyorsun` : ''}${x.done ? ' · okundu' : ''}</span></a>`
  }
  const unread = all.filter((x) => !x.done), read = all.filter((x) => x.done)
  const part = (title, items, note) => items.length ? `<div class="section"><span class="eyebrow">${title}</span><span class="pill">${note || items.length}</span></div><div class="sentences">${items.slice(0, shown).map(row).join('')}</div>${items.length > shown ? '<button class="btn" data-do="more" style="width:100%;margin-top:12px">Daha fazla göster</button>' : ''}` : ''
  root.innerHTML = `${head}${part('Okunacaklar', unread, 'kolaydan zora')}${part('Okudukların', read)}`
  on(root, { tab: change, more: () => { const y = scrollY; shown += 60; list(root, { data, store }); scrollTo(0, y) } })
}

const PUNCT = { ',': '،', '?': '؟', ';': '؛', '...': '…' }, MODES = ['kapalı', 'cümle', 'kelime altı']
/** Text with tappable words and the word card. `parts` are sentences; draw(ui) returns the whole screen. */
function reader(root, { data, store, parts, draw, actions }) {
  const tokens = parts.flatMap((s) => s.tokens), start = parts.map((_, k) => parts.slice(0, k).reduce((n, s) => n + s.tokens.length, 0))
  let open = null, modern = false
  const { hideLatin } = store.get().settings
  if (modeFrom !== hideLatin) { mode = hideLatin ? 0 : 1; modeFrom = hideLatin } // the last choice stays until the setting changes
  const word = (t, i) => `<button data-do="word" data-i="${i}" aria-pressed="${open === i}" ${t.bad ? 'class="bad"' : ''} lang="ota">${esc(t.a)}</button>`
  const line = (s, k) => s.tokens.map((t, i) => t.p ? `${/^[.!?,;:…”»)]/.test(t.p) ? '' : ' '}<span>${esc(PUNCT[t.p] || t.p)}</span>` : ` ${word(t, start[k] + i)}`).join('')
  const under = (s, k) => s.tokens.map((t, i) => t.p ? '' : `<div>${word(t, start[k] + i)}<span>${esc(t.l)}</span></div>`).join('')
  const ui = {
    word: wordCard, get modern() { return modern }, tokens,
    /** gaps: set of sentence ids that follow missing sentences. */
    text(gaps = new Set()) {
      const gap = (s) => gaps.has(s.id) ? '<span class="gap">…</span> ' : ''
      if (mode === 2) return parts.map((s, k) => `<div class="under">${gap(s)}${under(s, k)}</div>`).join('')
      if (mode === 1) return parts.map((s, k) => `<p class="line" lang="ota" dir="rtl">${gap(s)}${line(s, k)}</p><p class="reading latin">${esc(s.latin)} ${speakButton(s.latin)}</p>`).join('')
      return `<p class="line" lang="ota" dir="rtl">${parts.map((s, k) => gap(s) + line(s, k)).join(' ')}</p>`
    },
    modeButton: () => `<button class="btn quiet" data-do="mode">Okunuş: ${MODES[mode]}</button>`,
    doubt: () => parts.some((s) => s.doubtful) ? '<p class="meta">Altı noktalı kelimelerin yazımı kaynakta şüpheli.</p>' : '',
  }
  function wordCard() {
    if (open === null) return `<div class="word" aria-hidden="true"></div>`
    const t = tokens[open], w = t.w && data.word(t.w), known = w && isKnown(store.get().cards[`k:${w.id}`])
    const feats = (t.f || '').split('|').map((f) => FEATS[f]).filter(Boolean), kind = w ? [POS[w.pos], ...feats].filter(Boolean).join(' · ') : ''
    return `<div class="sheet-backdrop" data-do="shut" aria-hidden="true"></div><div class="word open" role="dialog" aria-label="Kelime"><div class="sheet-handle" aria-hidden="true"></div><div class="head"><span class="latin">${esc(t.l)}</span>${speakButton(t.l)}${ar(t.a)}</div>
      ${t.bad ? `<p class="meta" style="margin-top:8px">${badge.unsure} Bu kelimenin yazımı ile okunuşu kaynakta tutmuyor; dizgi hatası olabilir.</p>` : ''}
      <dl>${w?.meaning ? `<dt>Anlamı</dt><dd>${esc(w.meaning)} ${w.sure === 'low' ? badge.unsure : badge.ai}</dd>` : ''}${w && w.pos !== 'PHRASE' && dictionaryForm(w) !== w.latin ? `<dt>Sözlük biçimi</dt><dd class="latin">${esc(dictionaryForm(w))}</dd>` : ''}${kind ? `<dt>Dil bilgisi</dt><dd>${esc(kind)}</dd>` : ''}</dl>
      ${w ? `<div class="row"><button class="btn" data-do="know" aria-pressed="${!!known}">Biliyorum</button><button class="btn" data-do="learn" ${store.get().cards[`k:${w.id}`] ? 'disabled' : ''}>${store.get().cards[`k:${w.id}`] ? 'Tekrar listende' : 'Tekrara ekle'}</button></div>` : ''}
      <div class="row">${w ? `<a class="btn quiet" href="#/sozluk/${encodeURIComponent(w.id)}">Sözlükte aç</a>` : ''}<button class="btn quiet close" data-do="shut">Kapat</button></div></div>`
  }
  const paint = () => { document.body.classList.toggle('sheet', open !== null); root.innerHTML = draw(ui) }
  const wordId = () => tokens[open].w
  const keep = (f) => { const y = scrollY, what = document.activeElement?.dataset?.do; f(); paint(); scrollTo(0, y); (root.querySelector(`[data-do="${what}"]:not([disabled])`) || root).focus({ preventScroll: true }) }
  const shut = () => { const i = open; keep(() => { open = null }); if (i !== null) root.querySelector(`[data-i="${i}"]`)?.focus({ preventScroll: true }) }
  on(root, {
    word: (b) => { const i = +b.dataset.i; keep(() => { open = open === i ? null : i }); if (open !== null) root.querySelector(`[data-i="${i}"]`).scrollIntoView({ block: 'center' }); root.querySelector(`[data-i="${i}"]`).focus({ preventScroll: true }) },
    shut, mode: () => keep(() => { mode = (mode + 1) % 3 }), modern: () => keep(() => { modern = true }),
    know: () => keep(() => store.update((d) => { const k = `k:${wordId()}`; if (isKnown(d.cards[k])) d.cards[k] = { ...d.cards[k], box: 0, due: Date.now() }; else markKnown(d, wordId(), Date.now()) })),
    learn: () => keep(() => store.update((d) => addWord(d, wordId(), Date.now()))),
    ...actions,
  })
  const esckey = (e) => { if (e.key === 'Escape' && open !== null) shut() }
  document.addEventListener('keydown', esckey)
  paint()
  return () => { document.removeEventListener('keydown', esckey); document.body.classList.remove('sheet') }
}
const back = `<a class="icon" href="#/" aria-label="Geri">${icon('back')}</a>`
const source = (what) => `<p class="reader-source">Kaynak: UD_Ottoman_Turkish-BOUN · ${esc(what)} · CC BY-SA 4.0</p>`

export function sentence(root, { data, store, id }) {
  const s = data.sentence(id)
  if (!s) { root.innerHTML = `${bar('Cümle bulunamadı')}<div class="empty"><div class="empty-icon">${icon('reader')}</div><h2>Cümle bulunamadı</h2><p>Bu adreste bir cümle yok.</p></div><div class="dock"><a class="btn primary" href="#/">Okumaya dön</a></div>`; return }
  tab = 'cumle'
  if (!store.get().read[id] && store.get().lastRead !== id) store.update((d) => { d.lastRead = id })
  const all = readingList(data, store.get()), order = all.map((x) => x.sentence.id), at = order.indexOf(id)
  const nextId = all.find((x) => !x.done && x.sentence.id !== id)?.sentence.id
  return reader(root, { data, store, parts: [s],
    draw: (ui) => `${bar(at >= 0 ? `${at + 1} / ${order.length}` : 'Cümle', { h1: false, left: back, right: ui.modeButton() })}
      <div class="reader"><article class="reader-page">${ui.text()}
        ${s.same ? '<p class="reading meta">Bugünkü Türkçesi de aynı.</p>' : ''}${s.modern ? (ui.modern ? `<div class="reading"><p class="eyebrow" style="margin-bottom:4px">Bugünkü Türkçesi</p><p>${esc(s.modern)}</p><p class="meta" style="margin-top:6px">${s.sure === 'low' ? badge.unsure : badge.ai}</p></div>` : '<p style="margin-top:8px"><button class="btn quiet" data-do="modern">Bugünkü Türkçesini göster</button></p>') : ''}
        ${ui.doubt()}</article>${source(id)}
        <div class="dock"><button class="btn primary" data-do="read">${store.get().read[id] ? 'Sonraki cümle' : 'Okudum, sonraki'}</button>
        ${(at > 0 || (at >= 0 && at < order.length - 1)) ? `<div class="dock-sub">${at > 0 ? `<a class="btn quiet" href="#/oku/${order[at - 1]}">Önceki</a>` : '<span></span>'}${at >= 0 && at < order.length - 1 ? `<a class="btn quiet" href="#/oku/${order[at + 1]}">Atla</a>` : ''}</div>` : ''}</div>${ui.word()}</div>`,
    actions: { read: () => { store.update((d) => { if (!d.read[id]) countWork(d, Date.now()); d.read[id] ||= Date.now() }); location.hash = nextId ? `#/oku/${nextId}` : '#/' } },
  })
}

export function passage(root, { data, store, id }) {
  const p = data.passage(id)
  if (!p) { root.innerHTML = `${bar('Parça bulunamadı')}<div class="empty"><div class="empty-icon">${icon('reader')}</div><h2>Parça bulunamadı</h2><p>Bu adreste bir parça yok.</p></div><div class="dock"><a class="btn primary" href="#/">Okumaya dön</a></div>`; return }
  tab = 'parca'
  const key = passageKey(id)
  if (!store.get().read[key] && store.get().lastRead !== key) store.update((d) => { d.lastRead = key })
  const parts = p.sentences.map((x) => data.sentence(x)), gaps = new Set(p.gaps)
  let cleanup = null
  const quiz = () => {
    cleanup?.(); hush()
    cleanup = runSession(root, { data, title: p.title, exit: '#/', steps: p.quiz.map((q) => quizExercise(q, Math.random)), onAnswer: () => store.update((d) => countWork(d, Date.now())), onDone: ({ right, asked }) => {
      store.update((d) => { if (!d.read[key]) parts.forEach(() => countWork(d, Date.now())); d.read[key] ||= Date.now() })
      const next = passageList(data, store.get()).find((x) => !x.done)
      root.innerHTML = `${bar(p.title, { h1: false, left: back })}<section class="stage"><div class="card score-card"><p class="pill accent">Tamamlandı</p><h1 style="margin-top:8px">Parça bitti.</h1><p class="text" style="margin-bottom:0">${asked} sorudan ${right} tanesini bildin.</p></div>
        <div class="dock"><div class="row"><a class="btn" href="#/">Metinlere dön</a>${next ? `<a class="btn primary" href="#/parca/${next.passage.id}">Sıradaki: ${esc(next.passage.title)}</a>` : ''}</div></div></section>`
      scrollTo(0, 0)
    } })
    root.focus({ preventScroll: true })
  }
  cleanup = reader(root, { data, store, parts,
    draw: (ui) => `${bar('Parça', { h1: false, left: back, right: ui.modeButton() })}
      <div class="reader"><article class="reader-page"><h1>${esc(p.title)}</h1><p class="meta" style="margin-top:4px">${esc(p.from)}</p><p class="intro">${esc(p.intro)}</p>${ui.text(gaps)}
        ${ui.modern ? `<div class="reading"><p class="eyebrow" style="margin-bottom:4px">Bugünkü Türkçesi</p><p>${parts.map((s) => (gaps.has(s.id) ? '… ' : '') + esc(s.modern || s.latin)).join(' ')}</p><p class="meta" style="margin-top:6px">${badge.ai}${parts.some((s) => s.sure === 'low') ? ` ${badge.unsure}` : ''}</p></div>` : '<p style="margin-top:8px"><button class="btn quiet" data-do="modern">Bugünkü Türkçesini göster</button></p>'}
        ${ui.doubt()}</article>${source(`${p.sentences[0]} – ${p.sentences.at(-1)}`)}
        <div class="dock"><button class="btn primary" data-do="quiz">Okudum, soruları çöz</button></div>${ui.word()}</div>`,
    actions: { quiz },
  })
  return () => cleanup?.()
}
