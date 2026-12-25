// Word search and one word: meaning, letters, forms and the sentences it occurs in.
import { ar, badge, bar, esc, icon, on } from './dom.js'
import { about, search } from '../engine/dictionary.js'
import { addWord, markKnown } from '../engine/progress.js'
import { strength } from '../engine/course.js'
import { letters } from '../engine/text.js'
import { isKnown } from '../engine/srs.js'
import { speakButton } from './speak.js'
import { arabicText, dictionaryForm, POS } from './read.js'

const LIMIT = 40, LEVEL = ['', 'yeni', 'oturuyor', 'biliyorsun']
let query = ''
const sense = (w) => w.meaning ? esc(w.meaning) : '<i>anlamı yazılmadı</i>'
const row = (state) => (w) => { const s = strength(state, `k:${w.id}`)
  return `<a href="#/sozluk/${encodeURIComponent(w.id)}"><span><b class="latin">${esc(w.latin)}</b><span class="meta">${sense(w)}${s ? ` · ${LEVEL[s]}` : ''}</span></span>${ar(w.arabic)}</a>` }

export function dictionary(root, { data, store }) {
  const state = store.get()
  const mine = Object.entries(state.cards).filter(([id]) => id.startsWith('k:') && data.word(id.slice(2))).sort((a, b) => b[1].last - a[1].last).map(([id]) => data.word(id.slice(2)))
  root.innerHTML = `${bar('Sözlük', { right: '<a class="btn quiet" href="#/rehber">Rehber</a>' })}<div class="search-wrap">${icon('dictionary')}<label class="sr" for="find">Kelime ara</label><input id="find" class="type" type="search" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="search" placeholder="Okunuş ya da anlam ara" value="${esc(query)}"></div><div class="results" aria-live="polite"></div>`
  const input = root.querySelector('input'), box = root.querySelector('.results')
  const draw = () => {
    query = input.value
    const typed = query.trim(), all = typed ? search(data, typed) : mine
    box.innerHTML = all.length ? `<div class="section"><span class="eyebrow">${typed ? 'Bulunanlar' : 'Çalıştığın kelimeler'}</span><span class="pill">${all.length}</span></div><div class="words">${all.slice(0, LIMIT).map(row(state)).join('')}</div>${all.length > LIMIT ? `<p class="meta" style="margin-top:12px">İlk ${LIMIT} kelime gösteriliyor.</p>` : ''}`
      : typed ? `<div class="empty"><div class="empty-icon">${icon('dictionary')}</div><h2>Bu kelime yok.</h2><p>Sözlükte yalnız uygulamadaki metinlerin kelimeleri bulunur.</p></div>`
      : `<div class="empty"><div class="empty-icon">${icon('dictionary')}</div><h2>${data.words.length} kelime içinde ara.</h2><p>Çalıştığın kelimeler de burada birikecek.</p></div>`
  }
  input.oninput = draw
  draw()
}

export function entry(root, { data, store, id }) {
  const w = data.word(id), left = `<a class="icon" href="#/sozluk" aria-label="Geri">${icon('back')}</a>`
  if (!w) { root.innerHTML = `${bar('Kelime bulunamadı', { left })}<div class="empty"><div class="empty-icon">${icon('dictionary')}</div><h2>Kelime bulunamadı</h2><p>Bu adreste bir kelime yok.</p><a class="btn primary" style="margin-top:12px" href="#/sozluk">Sözlüğe git</a></div>`; return }
  const { sentences, forms } = about(data, w), key = `k:${id}`
  const name = (c) => data.letter(c === 'ي' ? 'ى' : c)?.name
  const paint = () => {
    const state = store.get(), card = state.cards[key], known = isKnown(card), s = strength(state, key)
    root.innerHTML = `${bar('Kelime', { left, h1: false })}<section class="stage"><div class="show">${ar(w.arabic)}</div><div class="verdict"><h1 class="latin">${esc(w.latin)}</h1>${speakButton(w.latin)}</div>
      <p class="text">${sense(w)} ${w.meaning ? (w.sure === 'low' ? badge.unsure : badge.ai) : ''}</p>
      <dl class="facts">${w.pos !== 'PHRASE' && dictionaryForm(w) !== w.latin ? `<dt>Sözlük biçimi</dt><dd class="latin">${esc(dictionaryForm(w))}</dd>` : ''}${POS[w.pos] ? `<dt>Türü</dt><dd>${POS[w.pos]}</dd>` : ''}
        ${w.pos === 'PHRASE' ? '' : `<dt>Harfleri</dt><dd class="letter-chips">${letters(w.arabic).map((c) => name(c) ? `<a href="#/harfler/${encodeURIComponent(c === 'ي' ? 'ى' : c)}">${esc(name(c))}</a>` : `<span>${esc(c)}</span>`).join('')}</dd>`}${s ? `<dt>Durumu</dt><dd>${{ 1: 'Yeni öğreniyorsun', 2: 'Oturuyor', 3: 'Biliyorsun' }[s]}</dd>` : ''}</dl>
      <div class="row"><button class="btn" data-do="know" aria-pressed="${known}">Biliyorum</button><button class="btn" data-do="learn" ${card ? 'disabled' : ''}>${card ? 'Tekrar listende' : 'Tekrara ekle'}</button></div>
      ${sentences.length ? `<div class="section"><span class="eyebrow">Geçtiği cümleler</span><span class="pill">${sentences.length}</span></div><div class="sentences">${sentences.slice(0, 5).map((x) => `<a href="#/oku/${x.id}">${ar(arabicText(x))}<span class="meta">${x.n} kelime</span></a>`).join('')}</div>` : ''}
      ${forms.length ? `<div class="section"><span class="eyebrow">Öteki biçimleri</span><span class="pill">${forms.length}</span></div><div class="words">${forms.slice(0, 8).map(row(state)).join('')}</div>` : ''}</section>`
  }
  const keep = (f, what) => { const y = scrollY; store.update(f); paint(); scrollTo(0, y); (root.querySelector(`[data-do=${what}]:not([disabled])`) || root.querySelector('[data-do=know]')).focus({ preventScroll: true }) }
  on(root, {
    know: () => keep((d) => { if (isKnown(d.cards[key])) d.cards[key] = { ...d.cards[key], box: 0, due: Date.now() }; else markKnown(d, id, Date.now()) }, 'know'),
    learn: () => keep((d) => addWord(d, id, Date.now()), 'learn'),
  })
  paint()
}
