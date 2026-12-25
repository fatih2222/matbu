// Topics (two lesson groups + Rehber), one lesson, and due word review.
import { ar, bar, esc, finished, icon, node, on, star } from './dom.js'
import { runSession } from './session.js'
import { answer, finishLesson, lessonDone, nextLesson, stats } from '../engine/progress.js'
import { countWork, unitList } from '../engine/course.js'
import { lessonSession, reviewSession, seeded } from '../engine/exercises.js'
import { TOPICS } from '../engine/guide.js'

const random = () => seeded(Date.now() & 0x7fffffff)
const GUIDE_ICONS = { ekler: 'lines', izafet: 'spark', arapca: 'grid', farsca: 'book', kelimeler: 'dictionary', rakamlar: 'hash', noktalama: 'reader', takvim: 'calendar' }

export function topics(root, { data, store }) {
  const state = store.get(), list = unitList(data, state), openId = list.find((u) => !u.finished)?.id, nextId = nextLesson(data, state)?.id
  const chev = `<span class="chev">${icon('go')}</span>`
  root.innerHTML = `${bar('Konular')}${list.map((u) => `<details class="unit"${u.id === openId ? ' open' : ''}>
    <summary class="section"><div class="unit-head"><h2>${u.n}. ${esc(u.title)}</h2><span class="meta">${esc(u.about)}</span></div><div class="unit-right"><span class="unit-dots" aria-hidden="true">${u.lessons.map((l) => `<i class="${lessonDone(state, l.id) ? 'on' : ''}"></i>`).join('')}</span><span class="pill ${u.finished ? 'accent' : ''}">${u.finished ? 'Bitti' : `${u.done}/${u.lessons.length}`}</span><span class="unit-chev">${icon('down')}</span></div></summary>
    <div class="lessons">${u.lessons.map((l) => {
      const done = lessonDone(state, l.id), now = l.id === nextId
      return `<a class="${done ? 'is-done' : now ? 'now' : ''}" href="#/ders/${l.id}">${done ? node('done', 'tamamlandı') : node(now ? 'next' : '')}<h3><span class="sr">Konu ${l.n}: </span>${esc(l.title)}</h3>${now ? chev : ''}</a>`
    }).join('')}</div></details>`).join('')}
    <div class="section"><span class="eyebrow">Rehber</span></div>
    <p class="meta">Okurken takıldığında dönüp bakacağın kısa sayfalar.</p>
    <div class="tiles">${TOPICS.map((x) => `<a href="#/rehber/${x.id}"><span class="ic">${icon(GUIDE_ICONS[x.id] || 'book')}</span><b>${esc(x.title)}</b><span class="meta">${esc(x.about)}</span>${chev}</a>`).join('')}</div>${star}`
}

export function lesson(root, { data, store, id }) {
  const l = data.lesson(id)
  if (!l) return topics(root, { data, store })
  const steps = [...l.cards.map((c) => ({ kind: 'card', ...c })), ...lessonSession(data, id, random())], wrong = []
  return runSession(root, {
    data, title: `Konu ${l.n} · ${l.title}`, steps, exit: '#/konular', onAnswer: (e, grade) => { if (grade === 'wrong' && e.word) wrong.push(e.word); store.update((d) => countWork(d, Date.now())) },
    onDone({ right, asked }) {
      const before = Object.keys(store.get().cards).length
      store.update((d) => finishLesson(d, data, id, Date.now(), wrong))
      const added = Object.keys(store.get().cards).length - before
      const next = nextLesson(data, store.get())
      root.innerHTML = `${bar(`Konu ${l.n}`, { h1: false, left: `<a class="icon" href="#/konular" aria-label="Kapat">${icon('close')}</a>` })}<section class="stage">
        ${finished('Konu bitti.', `${asked} sorudan ${right} tanesini bildin.${added ? ` ${added} kelime tekrar listene eklendi.` : ''}`)}
        <div class="section"><span class="eyebrow">Bu konunun kelimeleri</span></div><table class="table">${l.words.map((x) => data.word(x)).map((w) => `<tr><td><span class="latin">${esc(w.latin)}</span>${w.old && w.meaning ? `<br><span class="meta">${esc(w.meaning)}</span>` : ''}</td><td>${ar(w.arabic)}</td></tr>`).join('')}</table>
        <div class="dock"><div class="row"><a class="btn quiet" href="#/konular">Konulara dön</a>${next ? `<a class="btn primary" href="#/ders/${next.id}">Sonraki konu</a>` : '<a class="btn primary" href="#/">Okumaya geç</a>'}</div></div></section>`
      scrollTo(0, 0)
    },
  })
}

export function review(root, { data, store }) {
  const state = store.get(), list = reviewSession(data, state, Date.now(), random()), { words } = stats(data, state, Date.now())
  document.body.classList.toggle('focus', !!list.length)
  if (!list.length) {
    root.innerHTML = `${bar('Tekrar', { left: `<a class="icon" href="#/calis" aria-label="Geri">${icon('back')}</a>` })}<div class="empty"><div class="empty-icon">${icon('review')}</div><h2>${words ? 'Şu an tekrar edecek kelime yok.' : 'Tekrar listen boş.'}</h2><p>${words ? 'Zamanı gelen kelimeler burada çıkar.' : 'Okurken bir kelimeye dokunup “Tekrara ekle” de.'}</p><a class="btn primary" href="#/">Okumaya dön</a></div>`
    return
  }
  return runSession(root, {
    data, title: 'Tekrar', steps: list, exit: '#/calis', onAnswer: (e, grade) => e.card && store.update((d) => answer(d, e.card, grade, Date.now())),
    onDone({ right, asked }) {
      const left = stats(data, store.get(), Date.now()).due
      root.innerHTML = `${bar('Tekrar', { h1: false, left: `<a class="icon" href="#/calis" aria-label="Kapat">${icon('close')}</a>` })}<section class="stage">
        ${finished('Tekrar bitti.', `${asked} sorudan ${right} tanesini bildin.${left ? ` ${left} kelime daha var.` : ''}`)}
        <div class="dock"><div class="row">${left ? '<button class="btn" data-do="more">Devam et</button>' : ''}<a class="btn primary" href="#/calis">Çalış ekranına dön</a></div></div></section>`
      on(root, { more: () => dispatchEvent(new HashChangeEvent('hashchange')) })
    },
  })
}
