// Start screen (Oku), passage reader and sentence reader with the word card.
import { ar, badge, bar, esc, finished, icon, node, on, star } from './dom.js'
import { addWord, markKnown, passageKey, passageList, readingList, removeWord, startText, stats } from '../engine/progress.js'
import { countWork } from '../engine/course.js'
import { dictionaryForm, phrasesAt } from '../engine/dictionary.js'
import { quizExercise } from '../engine/exercises.js'
import { runSession } from './session.js'
import { hush, speakButton } from './speak.js'
import { NEVER, isKnown } from '../engine/srs.js'

export const arabicText = (s) => s.tokens.map((t) => (t.p ? { ',': '،', '?': '؟', ';': '؛', '...': '…' }[t.p] || t.p : t.a)).join(' ').replace(/ ([.!،؟؛:…»”)])/g, '$1')

// ---- the way back. Every history entry remembers where it was opened from, so it survives a reload.
const mark = (more) => history.replaceState({ ...history.state, ...more }, '')
if (globalThis.history && globalThis.addEventListener) {
  if (!history.state) mark({ from: '' })
  addEventListener('hashchange', (e) => { if (!history.state) mark({ from: new URL(e.oldURL).hash || '#/' }) }) // runs before the new screen is drawn
}
/** Back button: to the screen this one was opened from when `from` accepts it, otherwise to `href`. */
export const backLink = (href, from = /./) => `<a class="icon" href="${href}" ${from?.test(history.state?.from || '') ? 'data-do="back"' : ''} aria-label="Geri">${icon('back')}</a>`
export const goBack = (_, e) => { e.preventDefault(); history.back() }
/** Call before leaving through a link: the scroll position and the open word come back with "back". */
export const leaveMark = (open = null) => mark({ y: scrollY, open })
export function returnMark() {
  const { y, open = null } = history.state || {}
  if (y === undefined) return null
  mark({ y: undefined, open: undefined })
  queueMicrotask(() => scrollTo(0, y)) // app.js scrolls to the top right after drawing
  return open
}

// ---- parts of the word card, shared with the dictionary page and "Kendi metnin"
/** State of the word in the repetition and the two things that can be done with it. */
export function wordState(card, id) {
  const known = isKnown(card), b = (act, label) => `<button class="btn ${act === 'know' ? 'primary' : ''}" data-do="${act}" data-id="${esc(id)}">${label}</button>`
  return `<div class="word-state">${card ? `<p>${known ? `${icon('check')} Biliyorsun. ${card.due >= NEVER ? 'Bir daha sorulmaz.' : 'Arada bir yine sorulur.'}` : `${icon('review')} Tekrar listende.`}</p>` : ''}<div class="row">${known ? b('again', 'Yeniden çalış') : b('know', 'Biliyorum')}${card ? b('drop', 'Tekrardan çıkar') : b('learn', 'Tekrara ekle')}</div></div>`
}
/** The meaning under the big word; the label is for screen readers. */
export const meaningLine = (w) => w?.meaning ? `<p class="said"><span class="sr">Anlamı: </span>${esc(w.meaning)} ${w.sure === 'low' ? badge.unsure : badge.ai}</p>` : ''
/** Handlers for wordState(). keep(f) runs f and draws the screen again; the focus stays on the buttons of the word. */
export function wordActions(root, store, keep) {
  const act = (change) => (b) => {
    const { id } = b.dataset, what = b.dataset.do
    keep(() => store.update((d) => change(d, id)))
    const all = [...root.querySelectorAll('.word-state .btn')].filter((x) => x.dataset.id === id);
    (all.find((x) => x.dataset.do === what) || all[what === 'learn' || what === 'drop' ? 1 : 0])?.focus({ preventScroll: true })
  }
  return { know: act((d, id) => markKnown(d, id, Date.now())), learn: act((d, id) => addWord(d, id, Date.now())), drop: act(removeWord),
    again: act((d, id) => { const c = d.cards[`k:${id}`]; if (c) d.cards[`k:${id}`] = { ...c, box: 0, due: Date.now() } }) }
}
/** Keys of an open word card: Escape closes it, Tab stays inside. Returns the cleanup. */
export function sheetKeys(root, shut) {
  const f = (e) => {
    const sheet = root.querySelector('.word.open')
    if (!sheet) return
    if (e.key === 'Escape') return shut()
    if (e.key !== 'Tab') return
    const all = [...sheet.querySelectorAll('a[href], button:not([disabled]):not([hidden])')], at = document.activeElement, end = e.shiftKey ? all[0] : all.at(-1)
    if (at === end || !sheet.contains(at) || (e.shiftKey && at === sheet)) { e.preventDefault(); (e.shiftKey ? all.at(-1) : all[0]).focus() }
  }
  document.addEventListener('keydown', f)
  return () => document.removeEventListener('keydown', f)
}
export const focusSheet = (root) => root.querySelector('.word.open')?.focus({ preventScroll: true })
/** After a tap: the word goes to the middle of what the card leaves free, the focus into the card. */
export function showSheet(root, i) {
  const at = root.querySelector(`[data-i="${i}"]`).getBoundingClientRect(), top = root.querySelector('.bar').offsetHeight, end = innerHeight - root.querySelector('.word.open').offsetHeight
  scrollBy(0, (at.top + at.bottom - top - end) / 2)
  focusSheet(root)
}
/** Reads a finished passage: its sentences count toward the day only once, whether read here or on their own. */
export function finishPassage(draft, passage, now) {
  const first = !draft.read[passageKey(passage.id)]
  for (const id of passage.sentences) { if (first && !draft.read[id]) countWork(draft, now); draft.read[id] ||= now }
  draft.read[passageKey(passage.id)] ||= now
}

let shown = 60, mode = null, modeFrom = null, tab = 'parca'

const switcher = () => `<div class="switch" role="group" aria-label="Ne okuyacaksın">${[['parca', 'Parçalar'], ['cumle', 'Cümleler']].map(([k, label]) => `<button data-do="tab" data-tab="${k}" aria-pressed="${tab === k}">${label}</button>`).join('')}</div>`

function continueCard(next) {
  if (next.kind === 'passage') {
    const p = next.passage
    return `<a class="card next" href="${next.href}"><span class="pill accent">${next.resume ? 'Kaldığın yer' : 'Okumaya başla'}</span><h2>${esc(p.title)}</h2><p class="meta">${esc(p.from)} · ${p.sentences.length} cümle, ${p.n} kelime</p><span class="btn primary">${next.resume ? 'Devam et' : 'Oku'}${icon('arrow')}</span></a>`
  }
  if (next.kind === 'sentence') {
    return `<a class="card next" href="${next.href}"><span class="pill accent">${next.resume ? 'Kaldığın yer' : 'Sıradaki cümle'}</span>${ar(arabicText(next.sentence), 'next-ar')}<p class="meta">${next.sentence.n} kelime</p><span class="btn primary">${next.resume ? 'Devam et' : 'Oku'}${icon('arrow')}</span></a>`
  }
  return `<a class="card next" href="#/metnim"><span class="pill accent">Tamamlandı</span><h2>Bütün metinleri okudun</h2><p class="meta">Kendi metnini yapıştırıp okuyabilir ya da aşağıdan bir metne dönebilirsin.</p><span class="btn primary">Kendi metnin${icon('arrow')}</span></a>`
}

export function list(root, { data, store }) {
  const state = store.get(), now = Date.now(), s = stats(data, state, now), goal = state.settings.goal
  const first = !s.sentences && !s.passages && !s.words && !s.lessons && !state.lastRead
  const next = startText(data, state)
  const head = `${bar('Matbu', { left: '<img class="brand" src="icons/icon.svg" alt="">', right: `<a class="icon end" href="#/ayarlar" aria-label="Ayarlar">${icon('settings')}</a>` })}
    ${store.problem() ? '<div class="error"><p>Kayıtla ilgili bir sorun var.</p><a class="btn" href="#/ayarlar">Ayrıntıya bak</a></div>' : ''}
    ${first ? '<p class="meta intro-line">Matbu metin oku; bilmediğin kelimeye dokun.</p>' : ''}
    ${continueCard(next)}
    <a class="goal-slim" href="#/ilerleme"><b>${s.today >= goal ? 'Hedef tamam' : `Bugün ${s.today} / ${goal}`}</b><span class="track"><i style="width:${Math.min(100, 100 * s.today / goal)}%"></i></span><span class="goal-more">İlerleme ${icon('go')}</span></a>
    <a class="drill own-card" href="#/metnim"><span class="drill-body"><b>Kendi metnin</b><span class="meta">Arap harfli metin yapıştır, kelime kelime oku</span></span><span class="chev">${icon('go')}</span></a>
    ${switcher()}`
  const change = (b) => { tab = b.dataset.tab; list(root, { data, store }); root.querySelector(`[data-tab="${tab}"]`).focus({ preventScroll: true }) }
  if (tab === 'parca') {
    const all = passageList(data, state).filter((x) => x.passage !== next.passage) // that one is on the card above
    const cards = (title, items) => items.length ? `<div class="section"><span class="eyebrow">${title}</span><span class="pill">${items.length}</span></div><div class="passages">${items.map(({ passage: p, done }) => `<a href="#/parca/${p.id}">${done ? node('done', 'okundu') : node()}<span><b>${esc(p.title)}</b><span class="meta">${esc(p.from)} · ${p.sentences.length} cümle, ${p.n} kelime</span></span><span class="chev">${icon('go')}</span></a>`).join('')}</div>` : ''
    root.innerHTML = `${head}<p class="meta">Birbirini izleyen birkaç cümle ve sonunda iki soru. Kolaydan zora.</p>${cards('Okunacaklar', all.filter((x) => !x.done))}${cards('Okudukların', all.filter((x) => x.done))}${star}`
    return on(root, { tab: change })
  }
  const all = readingList(data, state)
  const row = (x) => {
    const words = x.sentence.tokens.filter((t) => t.w), known = words.filter((t) => isKnown(state.cards[`k:${t.w}`])).length
    return `<a href="#/oku/${x.sentence.id}">${ar(arabicText(x.sentence))}<span class="meta">${x.sentence.n} kelime${known ? ` · ${known} tanesini biliyorsun` : ''}${x.done ? ' · okundu' : ''}</span></a>`
  }
  const unread = all.filter((x) => !x.done && x.sentence !== next.sentence), read = all.filter((x) => x.done)
  const part = (title, items, note) => items.length ? `<div class="section"><span class="eyebrow">${title}</span><span class="pill">${note || items.length}</span></div><div class="sentences">${items.slice(0, shown).map(row).join('')}</div>${items.length > shown ? '<button class="btn more" data-do="more">Daha fazla göster</button>' : ''}` : ''
  root.innerHTML = `${head}${part('Okunacaklar', unread, 'kolaydan zora')}${part('Okudukların', read)}`
  on(root, { tab: change, more: () => { const y = scrollY; shown += 60; list(root, { data, store }); scrollTo(0, y) } })
}

const PUNCT = { ',': '،', '?': '؟', ';': '؛', '...': '…' }, MODES = ['kapalı', 'cümle', 'kelime altı']
const CLOSING = /^[.!?,;:…”»)\]]/, sign = (t) => esc(PUNCT[t.p] || t.p)
/** Which signs stand after the word before them; the corpus has one " for opening and closing. */
export function closing(tokens) {
  let quote = false
  return tokens.map((t) => { if (t.p !== '"') return !!t.p && CLOSING.test(t.p); quote = !quote; return !quote })
}
/** Puts signs beside their word: [{ sign, after } | { word, ... }] -> [{ word, before, after, ... }]. Browsers may break a line between a button and a sign, whatever stands there. */
export function tie(items) {
  const out = []
  let before = '', glued = false
  const rest = () => { if (before) out.push({ word: `<span>${before}</span>`, latin: '', before: '', after: '', glued }); before = '' }
  for (const x of items) {
    if (x.sign === undefined) { if (!x.word) rest(); out.push({ ...x, before, after: '', glued: before ? glued : x.glued }); before = '' } else if (x.after && out.at(-1)?.word && !before) out.at(-1).after += x.sign; else { if (!before) glued = x.glued; before += x.sign }
  }
  rest()
  return out
}
/** Running text; `glued` words have no space before them. A sign never starts a line. */
export const flow = (out) => out.map((x) => !x.word ? '<br>' : `${x.glued ? '' : ' '}${x.before || x.after ? `<span class="tied">${x.before ? `<span>${x.before}</span>${/[-–—]$/.test(x.before) ? ' ' : ''}` : ''}${x.word}${x.after ? `<span>${x.after}</span>` : ''}</span>` : x.word}`).join('')
/** Every word with its reading under it. */
export const under = (out) => out.map((x) => !x.word ? '<hr>' : `<div><p>${x.before ? `<i>${x.before}</i>` : ''}${x.word}${x.after ? `<i>${x.after}</i>` : ''}</p><span ${x.how ? `class="${x.how}"` : ''}>${esc(x.latin)}</span></div>`).join('')
/** Text with tappable words and the word card. `parts` are sentences; draw(ui) returns the whole screen. */
function reader(root, { data, store, parts, draw, actions }) {
  const tokens = parts.flatMap((s) => s.tokens), start = parts.map((_, k) => parts.slice(0, k).reduce((n, s) => n + s.tokens.length, 0))
  let open = returnMark(), modern = false
  if (!tokens[open]?.a) open = null
  const { hideLatin } = store.get().settings
  if (modeFrom !== hideLatin) { mode = hideLatin ? 0 : 1; modeFrom = hideLatin } // the last choice stays until the setting changes
  const word = (t, i) => `<button data-do="word" data-i="${i}" aria-pressed="${open === i}" ${t.bad ? 'class="bad"' : ''} lang="ota">${esc(t.a)}</button>`
  const tied = (s, k) => tie(s.tokens.map((t, i) => t.p ? { sign: sign(t), after: closing(s.tokens)[i] } : { word: word(t, start[k] + i), latin: t.l }))
  const ui = {
    word: wordCard, get modern() { return modern }, tokens,
    /** gaps: set of sentence ids that follow missing sentences. */
    text(gaps = new Set()) {
      const gap = (s) => gaps.has(s.id) ? '<span class="gap">…</span> ' : ''
      if (mode === 2) return parts.map((s, k) => `<div class="under">${gap(s)}${under(tied(s, k))}</div>`).join('')
      if (mode === 1) return parts.map((s, k) => `<p class="line" lang="ota" dir="rtl">${gap(s)}${flow(tied(s, k))}</p><p class="reading latin">${esc(s.latin)} ${speakButton(s.latin)}</p>`).join('')
      return `<p class="line" lang="ota" dir="rtl">${parts.map((s, k) => gap(s) + flow(tied(s, k))).join(' ')}</p>`
    },
    modeButton: () => `<button class="btn quiet" data-do="mode">Okunuş: ${MODES[mode]}</button>`,
    doubt: () => tokens.some((t) => t.bad) ? '<p class="meta">Altı noktalı kelimelerin yazımı kaynakta şüpheli.</p>' : '',
  }
  function wordCard() {
    if (open === null) return `<div class="word" aria-hidden="true"></div>`
    const t = tokens[open], w = t.w && data.word(t.w), form = w && dictionaryForm(w)
    const facts = `${form && form !== w.latin ? `<dt>Sözlük biçimi</dt><dd class="latin">${esc(form)}</dd>` : ''}${phrasesAt(data, tokens, open).map((p) => `<dt>Tamlama</dt><dd><a class="phrase" data-do="leave" href="#/sozluk/${encodeURIComponent(p.id)}"><b class="latin">${esc(p.latin)}</b>${ar(p.arabic)}</a>${p.meaning ? `${esc(p.meaning)} ${p.sure === 'low' ? badge.unsure : badge.ai}` : ''}</dd>`).join('')}`
    return `<div class="sheet-backdrop" data-do="shut" aria-hidden="true"></div><div class="word open" role="dialog" aria-modal="true" aria-label="Kelime: ${esc(t.l)}" tabindex="-1"><div class="sheet-handle" aria-hidden="true"></div><div class="plate">${ar(t.a)}${speakButton(t.l)}<p class="latin">${esc(t.l)}</p>${meaningLine(w)}</div>
      ${t.bad ? `<p class="meta" style="margin-bottom:14px">${badge.unsure} Bu kelimenin yazımı ile okunuşu kaynakta tutmuyor; dizgi hatası olabilir.</p>` : ''}
      ${facts ? `<dl class="facts">${facts}</dl>` : ''}${w ? wordState(store.get().cards[`k:${w.id}`], w.id) : ''}
      <div class="sheet-links">${w ? `<a class="btn quiet" data-do="leave" href="#/sozluk/${encodeURIComponent(w.id)}">Sözlükte aç</a>` : ''}<button class="btn quiet close" data-do="shut">Kapat</button></div></div>`
  }
  const paint = () => { document.body.classList.toggle('sheet', open !== null); root.innerHTML = draw(ui) }
  const keep = (f) => { const y = scrollY, what = document.activeElement?.dataset?.do; f(); paint(); scrollTo(0, y); (root.querySelector(`[data-do="${what}"]:not([disabled])`) || root).focus({ preventScroll: true }) }
  const shut = () => { const i = open; keep(() => { open = null }); if (i !== null) root.querySelector(`[data-i="${i}"]`)?.focus({ preventScroll: true }) }
  on(root, {
    word: (b) => { const i = +b.dataset.i; if (open === i) return shut(); keep(() => { open = i }); showSheet(root, i) },
    shut, back: goBack, leave: () => leaveMark(open), mode: () => keep(() => { mode = (mode + 1) % 3 }), modern: () => keep(() => { modern = !modern }),
    ...wordActions(root, store, keep), ...actions,
  })
  const stop = sheetKeys(root, shut)
  paint(); focusSheet(root)
  return () => { stop(); document.body.classList.remove('sheet') }
}
const back = (from = null) => backLink('#/', from)
/** The work a sentence is from; the passages name it. */
const workOf = (data, id) => { const text = (x) => x.replace(/_\d+$/, ''); return data.passages.find((p) => text(p.sentences[0]) === text(id))?.from }
const source = (work) => `<p class="reader-source">${work ? `<span>${esc(work)}</span>` : ''}<a href="#/kaynaklar" data-do="leave">Kaynak ve lisans (CC BY-SA 4.0)</a></p>`
const modernButton = (shown) => `<p class="modern-toggle"><button class="btn quiet" data-do="modern" aria-expanded="${shown}">Bugünkü Türkçesini ${shown ? 'gizle' : 'göster'}</button></p>`
/** One line for each sentence. */
const modernText = (lines, unsure) => `<div class="reading modern"><p class="eyebrow">Bugünkü Türkçesi</p>${lines.map((x) => `<p>${esc(x)}</p>`).join('')}<p class="meta">${unsure}</p></div>`

export function sentence(root, { data, store, id }) {
  const s = data.sentence(id)
  if (!s) { root.innerHTML = `${bar('Cümle bulunamadı')}<div class="empty"><div class="empty-icon">${icon('reader')}</div><h2>Cümle bulunamadı</h2><p>Bu adreste bir cümle yok.</p></div><div class="dock"><a class="btn primary" href="#/">Okumaya dön</a></div>`; return }
  tab = 'cumle'
  if (!store.get().read[id] && store.get().lastRead !== id) store.update((d) => { d.lastRead = id })
  const all = readingList(data, store.get()), order = all.map((x) => x.sentence.id), at = order.indexOf(id)
  const nextId = all.find((x) => !x.done && x.sentence.id !== id)?.sentence.id
  return reader(root, { data, store, parts: [s],
    draw: (ui) => `${bar(at >= 0 ? `${at + 1} / ${order.length}` : 'Cümle', { h1: false, left: back(/^#\/(sozluk|metnim)/), right: ui.modeButton() })}
      <div class="reader"><article class="reader-page">${ui.text()}
        ${s.same ? '<p class="reading meta">Bugünkü Türkçesi de aynı.</p>' : ''}${s.modern ? `${ui.modern ? modernText([s.modern], s.sure === 'low' ? badge.unsure : badge.ai) : ''}${modernButton(ui.modern)}` : ''}
        ${ui.doubt()}${star}</article>${source(workOf(data, id))}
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
      store.update((d) => finishPassage(d, p, Date.now()))
      const next = passageList(data, store.get()).find((x) => !x.done)
      root.innerHTML = `${bar(p.title, { h1: false, left: back() })}<section class="stage">${finished('Parça bitti.', `${asked} sorudan ${right} tanesini bildin.`)}
        <div class="dock"><div class="row"><a class="btn" href="#/">Metinlere dön</a>${next ? `<a class="btn primary" href="#/parca/${next.passage.id}">Sıradaki: ${esc(next.passage.title)}</a>` : ''}</div></div></section>`
      scrollTo(0, 0)
    } })
    root.focus({ preventScroll: true })
  }
  cleanup = reader(root, { data, store, parts,
    draw: (ui) => `${bar('Parça', { h1: false, left: back(), right: ui.modeButton() })}
      <div class="reader"><article class="reader-page"><h1>${esc(p.title)}</h1><p class="meta">${esc(p.from)}</p><p class="intro">${esc(p.intro)}</p>${ui.text(gaps)}
        ${ui.modern ? modernText(parts.map((s) => (gaps.has(s.id) ? '… ' : '') + (s.modern || s.latin)), `${badge.ai}${parts.some((s) => s.sure === 'low') ? ` ${badge.unsure}` : ''}`) : ''}${modernButton(ui.modern)}
        ${ui.doubt()}${star}</article>${source()}
        <div class="dock"><button class="btn primary" data-do="quiz">Okudum, soruları çöz</button></div>${ui.word()}</div>`,
    actions: { quiz },
  })
  return () => cleanup?.()
}
