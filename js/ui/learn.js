// Home, lessons, one lesson, review, letter table.
import { ar, bar, esc, icon, on } from './dom.js'
import { letterCard, runSession } from './session.js'
import { answer, finishLesson, lessonDone, nextLesson, nextStep, readingList, stats } from '../engine/progress.js'
import { countWork, unitList } from '../engine/course.js'
import { weekStrip } from './progress.js'
import { lessonSession, reviewSession, seeded } from '../engine/exercises.js'

const random = () => seeded(Date.now() & 0x7fffffff)
const glyphs = (l) => l.letters.length ? ar(l.letters.join(' ')) : ''
const letterDone = (state, ch) => !!state.cards[`h:${ch}`]
const letterCase = (data, state) => `<div class="case">${data.letters.map((l) => `<a class="ar ${letterDone(state, l.ch) ? 'on' : ''}" lang="ota" href="#/ders/${data.lessons.find((x) => x.letters.includes(l.ch)).id}" aria-label="${esc(l.name)}${letterDone(state, l.ch) ? ', öğrenildi' : ''}">${l.ch}</a>`).join('')}</div>`

export function home(root, { data, store }) {
  const state = store.get(), now = Date.now(), s = stats(data, state, now), step = nextStep(data, state, now), first = !s.lessons
  const readable = readingList(data, state).filter((x) => x.readable && !x.done).length
  const card = {
    lesson: () => { const l = step.lesson; return [`Ders ${l.n} · sırada`, l.title, l.cards[0].title, glyphs(l), first ? 'Başla' : 'Devam et'] },
    review: () => ['Tekrar · sırada', `${step.count} kart seni bekliyor`, 'Unutmadan önce kısa bir tekrar.', '', 'Tekrara başla'],
    read: () => ['Okuma · sırada', 'Sana uygun bir cümle', `${step.sentence.n} kelime`, '', 'Oku'],
    done: () => ['Okuma', 'Bütün cümleleri okudun', 'İstediğin cümleye dönebilirsin.', '', 'Cümlelere git'],
  }[step.kind]()
  const goal = state.settings.goal, test = unitList(data, state).find((u) => u.finished && !u.passed)
  const chev = `<span class="chev">${icon('go')}</span>`
  root.innerHTML = `${bar('Matbu', { right: `<a class="icon end" href="#/ayarlar" aria-label="Ayarlar">${icon('settings')}</a>` })}<div class="home">${store.problem() ? '<div class="error"><p>Kayıtla ilgili bir sorun var.</p><a class="btn" href="#/ayarlar">Ayrıntıya bak</a></div>' : ''}
      <div class="hello"><p class="eyebrow">Bugün</p><h1>${first ? 'Matbu metinleri okumaya buradan başla.' : 'Sıradaki adımın hazır.'}</h1>${first ? '<p class="meta">Arap harflerini sıfırdan, gerçek basılı metinlerdeki kelimelerle öğreneceksin. Günde 10 dakika yeter.</p>' : ''}</div>
      <a class="card next" href="${step.href}"><span class="pill accent">${esc(card[0])}</span><h2>${esc(card[1])}</h2><p class="meta">${esc(card[2])}</p>${card[3]}<span class="btn primary">${card[4]}</span></a>
      ${first ? '<p class="skip-link"><a class="btn quiet" href="#/sinav/ilk-harfler">Harfleri biliyorsan sınavla atla</a></p>' : `<a class="card goal" href="#/ilerleme"><span class="goal-line"><b>${s.today >= goal ? 'Bugünkü hedef tamam' : `Bugün ${s.today} / ${goal}`}</b><span class="goal-more">İlerleme ${icon('go')}</span></span><span class="track"><i style="width:${Math.min(100, 100 * s.today / goal)}%"></i></span>${weekStrip(state, now)}</a>
      <div class="card links">${test ? `<a href="#/sinav/${test.id}"><span class="ic-badge gilt">${icon('award')}</span><span class="link-body"><b>${test.n}. ünite sınavı</b><span class="meta">Hazır</span></span>${chev}</a>` : ''}${step.kind === 'review' ? `<a href="#/dersler"><span class="ic-badge">${icon('lessons')}</span><span class="link-body"><b>Dersler</b><span class="meta">${s.lessonsTotal - s.lessons} ders kaldı</span></span>${chev}</a>` : `<a href="#/tekrar"><span class="ic-badge">${icon('review')}</span><span class="link-body"><b>Tekrar</b><span class="meta">${s.due ? `${s.due} kart hazır` : 'Şimdilik kart yok'}</span></span>${chev}</a>`}<a href="#/oku"><span class="ic-badge muted">${icon('reader')}</span><span class="link-body"><b>Oku</b><span class="meta">${readable ? `${readable} cümle sana uygun` : 'Birkaç ders sonra'}</span></span>${chev}</a></div>`}
      <div class="section"><span class="eyebrow">Hurufat kasası</span><span class="pill">${s.letters} / ${s.lettersTotal} harf</span></div>
      <div class="card case-card">${letterCase(data, state)}<div class="case-foot"><p class="meta">${s.lessonsTotal} dersten ${s.lessons} bitti${s.words ? ` · ${s.words} kelime gördün` : ''}${s.sentences ? ` · ${s.sentences} cümle okudun` : ''}</p><div class="track"><i style="width:${100 * s.lessons / s.lessonsTotal}%"></i></div></div></div>
    </div>`
}

export function lessons(root, { data, store }) {
  const state = store.get(), next = nextLesson(data, state)
  root.innerHTML = `${bar('Dersler', { right: '<a class="btn quiet" href="#/harfler">Harf tablosu</a>' })}${unitList(data, state).map((u) => `<details class="unit" ${(next ? u.lessons.includes(next) : !u.passed) ? 'open' : ''}>
    <summary class="section"><div class="unit-head"><h2>${u.n}. ${esc(u.title)}</h2><span class="meta">${esc(u.about)}</span></div><div class="unit-right"><span class="pill ${u.finished ? 'accent' : ''}">${u.finished ? 'Bitti' : `${u.done}/${u.lessons.length}`}</span><span class="unit-chev">${icon('down')}</span></div></summary>
    <div class="unit-body"><div class="lessons">${u.lessons.map((l) => {
      const done = lessonDone(state, l.id), now = l === next
      return `<a class="card ${now ? 'now' : ''} ${done ? 'is-done' : ''}" href="#/ders/${l.id}"><div><p class="eyebrow">Ders ${l.n}${now ? ' · sırada' : ''}</p><h2>${esc(l.title)}</h2>${done ? '<p class="meta done">Tamamlandı</p>' : ''}</div>${glyphs(l)}</a>`
    }).join('')}<a class="card test ${u.passed ? 'passed' : ''}" href="#/sinav/${u.id}"><div><b>Ünite sınavı</b><p class="meta ${u.passed ? 'done' : ''}">${u.best === null ? (u.finished ? 'Hazır' : u.canTest ? 'Konuyu biliyorsan sınavla geç' : '20 soru') : `${u.passed ? 'Geçtin' : 'En iyi sonucun'}: %${u.best}`}</p></div><span class="ic-badge ${u.passed ? '' : 'muted'}">${icon(u.passed ? 'check' : 'award')}</span></a></div></div></details>`).join('')}`
}

export function lesson(root, { data, store, id }) {
  const l = data.lesson(id)
  if (!l) { root.innerHTML = `${bar('Ders bulunamadı')}<div class="empty"><div class="empty-icon">${icon('lessons')}</div><h2>Ders bulunamadı</h2><p>Bu adreste bir ders yok.</p></div><div class="dock"><a class="btn primary" href="#/dersler">Derslere git</a></div>`; return }
  const [intro, ...others] = l.cards.map((c) => ({ kind: 'card', ...c }))
  const steps = [intro, ...l.letters.map((letter) => ({ kind: 'letter', letter })), ...others, ...lessonSession(data, id, random())]
  return runSession(root, {
    data, title: `Ders ${l.n} · ${l.title}`, steps, exit: '#/dersler', onAnswer: () => store.update((d) => countWork(d, Date.now())),
    onDone({ right, asked }) {
      store.update((d) => finishLesson(d, data, id, Date.now()))
      const next = nextLesson(data, store.get()), sentences = data.sentences.filter((s) => s.stage === l.n - 1).length
      root.innerHTML = `${bar(`Ders ${l.n}`, { h1: false, left: `<a class="icon" href="#/" aria-label="Kapat">${icon('close')}</a>` })}<section class="stage">
        <div class="card score-card"><p class="pill accent">Tamamlandı</p><h1 style="margin-top:8px">Ders bitti.</h1><p class="text" style="margin-bottom:0">${asked} sorudan ${right} tanesini bildin. ${l.letters.length ? `${l.letters.length} harf ve ` : ''}${l.words.length} kelime tekrar listene eklendi.${sentences ? ` Artık ${sentences} cümle daha okuyabilirsin.` : ''}</p></div>
        <div class="card"><p class="eyebrow" style="margin-bottom:8px">Bu dersin kelimeleri</p><table class="table">${l.words.map((x) => data.word(x)).map((w) => `<tr><td><span class="latin">${esc(w.latin)}</span>${w.old && w.meaning ? `<br><span class="meta">${esc(w.meaning)}</span>` : ''}</td><td style="text-align:right">${ar(w.arabic)}</td></tr>`).join('')}</table></div>
        <div class="dock"><div class="row"><a class="btn quiet" href="#/">Bugünlük yeter</a>${next ? `<a class="btn primary" href="#/ders/${next.id}">Sonraki ders</a>` : '<a class="btn primary" href="#/oku">Okumaya geç</a>'}</div></div></section>`
      scrollTo(0, 0)
    },
  })
}

export function review(root, { data, store }) {
  const list = reviewSession(data, store.get(), Date.now(), random())
  document.body.classList.toggle('focus', !!list.length)
  if (!list.length) {
    const next = nextLesson(data, store.get())
    root.innerHTML = `${bar('Tekrar', { left: `<a class="icon" href="#/calis" aria-label="Geri">${icon('back')}</a>` })}<div class="empty"><div class="empty-icon">${icon('review')}</div><h2>Şu an tekrar edecek kart yok.</h2><p>${next ? 'Yeni bir derse geçebilirsin.' : 'Okumaya devam edebilirsin.'}</p><a class="btn primary" style="margin-top:12px" href="${next ? `#/ders/${next.id}` : '#/oku'}">${next ? 'Sıradaki ders' : 'Oku'}</a></div>`
    return
  }
  return runSession(root, {
    data, title: 'Tekrar', steps: list, exit: '#/', onAnswer: (e, grade) => e.card && store.update((d) => answer(d, e.card, grade, Date.now())),
    onDone({ right, asked }) {
      const left = stats(data, store.get(), Date.now()).due
      root.innerHTML = `${bar('Tekrar', { h1: false, left: `<a class="icon" href="#/" aria-label="Kapat">${icon('close')}</a>` })}<section class="stage">
        <div class="card score-card"><p class="pill accent">Tamamlandı</p><h1 style="margin-top:8px">Tekrar bitti.</h1><p class="text" style="margin-bottom:0">${asked} sorudan ${right} tanesini bildin.${left ? ` ${left} kart daha var.` : ''}</p></div>
        <div class="dock"><div class="row">${left ? '<button class="btn" data-do="more">Devam et</button>' : ''}<a class="btn primary" href="#/">Bugüne dön</a></div></div></section>`
      on(root, { more: () => dispatchEvent(new HashChangeEvent('hashchange')) })
    },
  })
}

export function letters(root, { data, id }) {
  const l = id && data.letter(id)
  root.innerHTML = l
    ? `${bar('Harf', { left: `<a class="icon" href="#/harfler" aria-label="Geri">${icon('back')}</a>`, h1: false })}<section class="stage">${letterCard(l)}<div class="dock"><a class="btn primary" href="#/ciz/${encodeURIComponent(l.ch)}">Bu harfi çiz</a></div></section>`
    : `${bar('Harf tablosu', { left: `<a class="icon" href="#/dersler" aria-label="Geri">${icon('back')}</a>` })}<div class="letter-list">${data.letters.map((x) => `<a href="#/harfler/${encodeURIComponent(x.ch)}"><span class="letter-tile">${ar(x.ch)}</span><span class="letter-info"><b>${esc(x.name)}</b><span class="meta">${esc(x.sound)}</span></span><span class="chev">${icon('go')}</span></a>`).join('')}</div>`
}
