// Free practice: due review + five practices, one practice run.
import { bar, icon, on } from './dom.js'
import { runSession } from './session.js'
import { seeded } from '../engine/exercises.js'
import { stats } from '../engine/progress.js'
import { PRACTICE, practiceReady, practiceSession, practise } from '../engine/course.js'

const random = () => seeded(Date.now() & 0x7fffffff)
const KINDS = {
  rakam: ['Rakamlar', 'Sayıları ve yılları oku', '', 'hash'],
  anlam: ['Kelime anlamları', 'Bugün az kullanılan kelimeler', '', 'dictionary'],
  satir: ['Satır okuma', 'Basılı metinden kısa satırlar', '', 'book'],
  yaz: ['Yazma', 'Kelimenin okunuşunu yaz', '', 'pen'],
  zor: ['Zorlandıkların', '', 'Alıştırma ya da tekrarda yanlış yaptığın kelimeler burada toplanır.', 'practice'],
}
const close = (href) => `<a class="icon" href="${href}" aria-label="Kapat">${icon('close')}</a>`

export function practice(root, { data, store }) {
  const state = store.get(), ready = practiceReady(data, state), { due, words } = stats(data, state, Date.now())
  const chev = `<span class="chev">${icon('go')}</span>`
  const row = (k) => {
    const [title, about, later, ic] = KINDS[k], text = k === 'zor' && ready.zor ? `${ready.zor} kelime` : about
    return ready[k]
      ? `<a class="card drill" href="#/calis/${k}"><span class="ic-badge">${icon(ic)}</span><span class="drill-body"><b>${title}</b><span class="meta">${text}</span></span>${chev}</a>`
      : `<div class="card drill off"><span class="ic-badge muted">${icon(ic)}</span><span class="drill-body"><b>${title}</b><span class="meta">${later}</span></span></div>`
  }
  const reviewCard = due
    ? `<a class="card next" href="#/tekrar"><span class="pill accent">Tekrar</span><h2>${due} kelime hazır</h2><p class="meta">Unutmadan önce kısa bir tekrar.</p><span class="btn primary">Tekrara başla</span></a>`
    : `<div class="card next off-next"><span class="pill">Tekrar</span><h2>${words ? 'Şimdilik tekrar yok' : 'Tekrar listen boş'}</h2><p class="meta">${words ? 'Zamanı gelen kelimeler burada çıkar.' : 'Okurken bir kelimeye dokunup “Tekrara ekle” de.'}</p></div>`
  root.innerHTML = `${bar('Çalış')}${reviewCard}<div class="section"><span class="eyebrow">Serbest çalışma</span></div><div class="drills">${PRACTICE.map(row).join('')}</div>`
}

export function drill(root, { data, store, id }) {
  const ready = KINDS[id] && practiceReady(data, store.get())[id], steps = ready ? practiceSession(data, store.get(), id, random()) : []
  document.body.classList.toggle('focus', !!steps.length)
  if (!steps.length) {
    root.innerHTML = `${bar(KINDS[id]?.[0] || 'Çalışma bulunamadı', { left: `<a class="icon" href="#/calis" aria-label="Geri">${icon('back')}</a>` })}<div class="empty"><div class="empty-icon">${icon('practice')}</div><h2>Henüz hazır değil</h2><p>${KINDS[id]?.[2] || 'Bu adreste bir çalışma yok.'}</p><a class="btn primary" style="margin-top:12px" href="#/calis">Çalış ekranına dön</a></div>`
    return
  }
  return runSession(root, {
    data, title: KINDS[id][0], steps, exit: '#/calis', onAnswer: (e, grade) => store.update((d) => practise(d, e.card, grade, Date.now())),
    onDone({ right, asked }) {
      root.innerHTML = `${bar(KINDS[id][0], { h1: false, left: close('#/calis') })}<section class="stage"><div class="card score-card"><p class="pill accent">Tamamlandı</p><h1 style="margin-top:8px">Çalışma bitti.</h1><p class="text" style="margin-bottom:0">${asked} sorudan ${right} tanesini bildin.</p></div>
        <div class="dock"><div class="row"><a class="btn" href="#/calis">Başka çalışma</a><button class="btn primary" data-do="more">Bir daha</button></div></div></section>`
      on(root, { more: () => dispatchEvent(new HashChangeEvent('hashchange')) }); scrollTo(0, 0)
    },
  })
}
