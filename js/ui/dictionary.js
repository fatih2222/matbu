// Word search and one word: meaning, forms and the sentences it occurs in.
import { ar, badge, bar, esc, icon, on } from './dom.js'
import { about, dictionaryForm, search } from '../engine/dictionary.js'
import { strength } from '../engine/course.js'
import { speakButton } from './speak.js'
import { arabicText, backLink, goBack, leaveMark, returnMark, wordActions, wordState } from './read.js'

const LIMIT = 40, FORMS = 8, LEVEL = ['', 'yeni', 'oturuyor', 'biliyorsun']
let query = ''
const row = (state) => (w) => { const note = [w.meaning, LEVEL[strength(state, `k:${w.id}`)]].filter(Boolean).join(' · ')
  return `<a href="#/sozluk/${encodeURIComponent(w.id)}" data-do="leave"><span><b class="latin">${esc(w.latin)}</b>${note ? `<span class="meta">${esc(note)}</span>` : ''}</span>${ar(w.arabic)}</a>` }

export function dictionary(root, { data, store }) {
  const state = store.get()
  const mine = Object.entries(state.cards).filter(([id]) => id.startsWith('k:') && data.word(id.slice(2))).sort((a, b) => b[1].last - a[1].last).map(([id]) => data.word(id.slice(2)))
  root.innerHTML = `${bar('Sözlük')}<div class="search-wrap">${icon('dictionary')}<label class="sr" for="find">Kelime ara</label><input id="find" class="type" type="search" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="search" placeholder="Okunuş, Arap harfi ya da anlam" value="${esc(query)}"></div><div class="results" aria-live="polite"></div>`
  const input = root.querySelector('input'), box = root.querySelector('.results')
  const draw = () => {
    query = input.value
    const typed = query.trim(), all = typed ? search(data, typed) : mine
    box.innerHTML = all.length ? `<div class="section"><span class="eyebrow">${typed ? 'Bulunanlar' : 'Çalıştığın kelimeler'}</span><span class="pill">${all.length}</span></div><div class="words">${all.slice(0, LIMIT).map(row(state)).join('')}</div>${all.length > LIMIT ? `<p class="meta" style="margin-top:12px">İlk ${LIMIT} kelime gösteriliyor.</p>` : ''}`
      : typed ? `<div class="empty"><div class="empty-icon">${icon('dictionary')}</div><h2>Bu kelime yok.</h2><p>Sözlükte yalnız uygulamadaki metinlerin kelimeleri bulunur.</p></div>`
      : `<div class="empty"><div class="empty-icon">${icon('dictionary')}</div><h2>${data.words.length} kelime içinde ara.</h2><p>Çalıştığın kelimeler de burada birikecek.</p></div>`
  }
  input.oninput = draw
  on(root, { leave: () => leaveMark() })
  returnMark(); draw()
}

export function entry(root, { data, store, id }) {
  const w = data.word(id), left = backLink('#/sozluk')
  if (!w) { root.innerHTML = `${bar('Kelime bulunamadı', { left })}<div class="empty"><div class="empty-icon">${icon('dictionary')}</div><h2>Kelime bulunamadı</h2><p>Bu adreste bir kelime yok.</p><a class="btn primary" style="margin-top:12px" href="#/sozluk">Sözlüğe git</a></div>`; on(root, { back: goBack }); return }
  const { sentences, forms } = about(data, w), key = `k:${id}`, form = dictionaryForm(w)
  let all = forms.length <= FORMS
  const paint = () => {
    const state = store.get()
    root.innerHTML = `${bar('Kelime', { left, h1: false })}<section class="stage"><div class="show">${ar(w.arabic)}</div><div class="verdict"><h1 class="latin">${esc(w.latin)}</h1>${speakButton(w.latin)}</div>
      ${w.meaning ? `<p class="text">${esc(w.meaning)} ${w.sure === 'low' ? badge.unsure : badge.ai}</p>` : ''}
      ${form && form !== w.latin ? `<dl class="facts"><dt>Sözlük biçimi</dt><dd class="latin">${esc(form)}</dd></dl>` : ''}
      ${wordState(state.cards[key], id)}
      ${sentences.length ? `<div class="section"><span class="eyebrow">Geçtiği cümleler</span><span class="pill">${sentences.length}</span></div><div class="sentences">${sentences.slice(0, 5).map((x) => `<a href="#/oku/${x.id}" data-do="leave">${ar(arabicText(x))}<span class="meta">${x.n} kelime</span></a>`).join('')}</div>` : ''}
      ${forms.length ? `<div class="section"><span class="eyebrow">Öteki biçimleri</span><span class="pill">${forms.length}</span></div><div class="words">${(all ? forms : forms.slice(0, FORMS)).map(row(state)).join('')}</div>${all ? '' : '<button class="btn more" data-do="all">Hepsini göster</button>'}` : ''}</section>`
  }
  const keep = (f) => { const y = scrollY; f(); paint(); scrollTo(0, y) }
  on(root, { back: goBack, leave: () => leaveMark(), all: () => { keep(() => { all = true }); root.querySelectorAll('.words a')[FORMS].focus({ preventScroll: true }) }, ...wordActions(root, store, keep) })
  returnMark(); paint()
}
