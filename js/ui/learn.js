// Topics (two lesson groups + Rehber), one lesson, and due word review.
import { ar, bar, esc, icon, on } from './dom.js'
import { runSession } from './session.js'
import { answer, finishLesson, lessonDone, nextLesson, stats } from '../engine/progress.js'
import { countWork, unitList } from '../engine/course.js'
import { lessonSession, reviewSession, seeded } from '../engine/exercises.js'
import { TOPICS } from '../engine/guide.js'

const random = () => seeded(Date.now() & 0x7fffffff)
const GUIDE_ICONS = { ekler: 'book', izafet: 'spark', arapca: 'grid', farsca: 'lessons', kelimeler: 'dictionary', rakamlar: 'hash', noktalama: 'reader', takvim: 'calendar' }

export function topics(root, { data, store }) {
  const state = store.get(), list = unitList(data, state), openId = list.find((u) => !u.finished)?.id
  const chev = `<span class="chev">${icon('go')}</span>`
  root.innerHTML = `${bar('Konular')}${list.map((u) => `<details class="unit"${u.id === openId ? ' open' : ''}>
    <summary class="section"><div class="unit-head"><h2>${u.n}. ${esc(u.title)}</h2><span class="meta">${esc(u.about)}</span></div><div class="unit-right"><span class="pill ${u.finished ? 'accent' : ''}">${u.finished ? 'Bitti' : `${u.done}/${u.lessons.length}`}</span><span class="unit-chev">${icon('down')}</span></div></summary>
    <div class="unit-body"><div class="lessons">${u.lessons.map((l) => {
      const done = lessonDone(state, l.id)
      return `<a class="card ${done ? 'is-done' : ''}" href="#/ders/${l.id}"><div><p class="eyebrow">Konu ${l.n}</p><h2>${esc(l.title)}</h2></div>${done ? `<span class="ic-badge">${icon('check')}<span class="sr">tamamlandı</span></span>` : chev}</a>`
    }).join('')}<a class="card test ${u.passed ? 'passed' : ''}" href="#/sinav/${u.id}"><div><b>Bölüm sınavı</b><p class="meta ${u.passed ? 'done' : ''}">${u.best === null ? '20 soru' : `${u.passed ? 'Geçtin' : 'En iyi sonucun'}: %${u.best}`}</p></div><span class="ic-badge ${u.passed ? '' : 'muted'}">${icon(u.passed ? 'check' : 'award')}</span></a></div></div></details>`).join('')}
    <div class="section"><span class="eyebrow">Rehber</span></div>
    <p class="meta" style="margin-bottom:12px">Okurken takıldığında dönüp bakacağın kısa sayfalar.</p>
    <div class="drills">${TOPICS.map((x) => `<a class="card drill" href="#/rehber/${x.id}"><span class="ic-badge">${icon(GUIDE_ICONS[x.id] || 'book')}</span><span class="drill-body"><b>${esc(x.title)}</b><span class="meta">${esc(x.about)}</span></span>${chev}</a>`).join('')}</div>`
}

export function lesson(root, { data, store, id }) {
  const l = data.lesson(id)
  if (!l) return topics(root, { data, store })
  const steps = [...l.cards.map((c) => ({ kind: 'card', ...c })), ...lessonSession(data, id, random())]
  return runSession(root, {
    data, title: `Konu ${l.n} · ${l.title}`, steps, exit: '#/konular', onAnswer: () => store.update((d) => countWork(d, Date.now())),
    onDone({ right, asked }) {
      const before = Object.keys(store.get().cards).length
      store.update((d) => finishLesson(d, data, id, Date.now()))
      const added = Object.keys(store.get().cards).length - before
      const next = nextLesson(data, store.get())
      root.innerHTML = `${bar(`Konu ${l.n}`, { h1: false, left: `<a class="icon" href="#/konular" aria-label="Kapat">${icon('close')}</a>` })}<section class="stage">
        <div class="card score-card"><p class="pill accent">Tamamlandı</p><h1 style="margin-top:8px">Konu bitti.</h1><p class="text" style="margin-bottom:0">${asked} sorudan ${right} tanesini bildin.${added ? ` ${added} kelime tekrar listene eklendi.` : ''}</p></div>
        <div class="card"><p class="eyebrow" style="margin-bottom:8px">Bu konunun kelimeleri</p><table class="table">${l.words.map((x) => data.word(x)).map((w) => `<tr><td><span class="latin">${esc(w.latin)}</span>${w.old && w.meaning ? `<br><span class="meta">${esc(w.meaning)}</span>` : ''}</td><td style="text-align:right">${ar(w.arabic)}</td></tr>`).join('')}</table></div>
        <div class="dock"><div class="row"><a class="btn quiet" href="#/konular">Konulara dön</a>${next ? `<a class="btn primary" href="#/ders/${next.id}">Sonraki konu</a>` : '<a class="btn primary" href="#/">Okumaya geç</a>'}</div></div></section>`
      scrollTo(0, 0)
    },
  })
}

export function review(root, { data, store }) {
  const state = store.get(), list = reviewSession(data, state, Date.now(), random()), { words } = stats(data, state, Date.now())
  document.body.classList.toggle('focus', !!list.length)
  if (!list.length) {
    root.innerHTML = `${bar('Tekrar', { left: `<a class="icon" href="#/calis" aria-label="Geri">${icon('back')}</a>` })}<div class="empty"><div class="empty-icon">${icon('review')}</div><h2>${words ? 'Şu an tekrar edecek kelime yok.' : 'Tekrar listen boş.'}</h2><p>${words ? 'Zamanı gelen kelimeler burada çıkar.' : 'Okurken bir kelimeye dokunup “Tekrara ekle” de.'}</p><a class="btn primary" style="margin-top:12px" href="#/">Okumaya dön</a></div>`
    return
  }
  return runSession(root, {
    data, title: 'Tekrar', steps: list, exit: '#/calis', onAnswer: (e, grade) => e.card && store.update((d) => answer(d, e.card, grade, Date.now())),
    onDone({ right, asked }) {
      const left = stats(data, store.get(), Date.now()).due
      root.innerHTML = `${bar('Tekrar', { h1: false, left: `<a class="icon" href="#/calis" aria-label="Kapat">${icon('close')}</a>` })}<section class="stage">
        <div class="card score-card"><p class="pill accent">Tamamlandı</p><h1 style="margin-top:8px">Tekrar bitti.</h1><p class="text" style="margin-bottom:0">${asked} sorudan ${right} tanesini bildin.${left ? ` ${left} kelime daha var.` : ''}</p></div>
        <div class="dock"><div class="row">${left ? '<button class="btn" data-do="more">Devam et</button>' : ''}<a class="btn primary" href="#/calis">Çalış ekranına dön</a></div></div></section>`
      on(root, { more: () => dispatchEvent(new HashChangeEvent('hashchange')) })
    },
  })
}
