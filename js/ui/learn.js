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
  root.innerHTML = `${bar('Matbu', { right: `<a class="icon end" href="#/ayarlar" aria-label="Ayarlar">${icon('settings')}</a>` })}<div class="home"><div>
      <div class="hello"><p class="eyebrow">Bugün</p><h1>${first ? 'Matbu metinleri okumaya buradan başla.' : 'Sıradaki adımın hazır.'}</h1>${first ? '<p class="meta">Arap harflerini sıfırdan, gerçek basılı metinlerdeki kelimelerle öğreneceksin. Günde 10 dakika yeter.</p>' : ''}</div>
      <a class="card next" href="${step.href}"><p class="eyebrow">${esc(card[0])}</p><h2>${esc(card[1])}</h2><p class="meta">${esc(card[2])}</p>${card[3]}<span class="btn primary">${card[4]}</span></a>
      ${first ? '<p><a class="btn quiet" href="#/sinav/ilk-harfler">Harfleri biliyorsan sınavla atla</a></p>' : `<a class="card goal" href="#/ilerleme"><span class="goal-line"><b>${s.today >= goal ? 'Bugünkü hedef tamam' : `Bugün ${s.today} / ${goal}`}</b><span class="meta">İlerleme</span></span><span class="track"><i style="width:${Math.min(100, 100 * s.today / goal)}%"></i></span>${weekStrip(state, now)}</a>
      <div class="card links">${test ? `<a href="#/sinav/${test.id}"><span>${test.n}. ünite sınavı <span class="meta">· hazır</span></span>${icon('go')}</a>` : ''}${step.kind === 'review' ? `<a href="#/dersler"><span>Dersler <span class="meta">· ${s.lessonsTotal - s.lessons} ders kaldı</span></span>${icon('go')}</a>` : `<a href="#/tekrar"><span>Tekrar <span class="meta">· ${s.due ? `${s.due} kart hazır` : 'şimdilik kart yok'}</span></span>${icon('go')}</a>`}<a href="#/oku"><span>Oku <span class="meta">· ${readable ? `${readable} cümle sana uygun` : 'birkaç ders sonra'}</span></span>${icon('go')}</a></div>`}
    </div><div><div class="section"><span class="eyebrow">Hurufat kasası</span><span class="meta">${s.letters} / ${s.lettersTotal} harf</span></div>${letterCase(data, state)}
      <p class="meta" style="margin-top:20px">${s.lessonsTotal} dersten ${s.lessons} bitti${s.words ? ` · ${s.words} kelime gördün` : ''}${s.sentences ? ` · ${s.sentences} cümle okudun` : ''}</p><div class="track"><i style="width:${100 * s.lessons / s.lessonsTotal}%"></i></div></div></div>`
}

export function lessons(root, { data, store }) {
  const state = store.get(), next = nextLesson(data, state)
  root.innerHTML = `${bar('Dersler', { right: '<a class="btn quiet" href="#/harfler">Harf tablosu</a>' })}${unitList(data, state).map((u) => `<details class="unit" ${(next ? u.lessons.includes(next) : !u.passed) ? 'open' : ''}><summary class="section"><h2>${u.n}. ${esc(u.title)}</h2><span class="meta">${u.finished ? 'bitti' : `${u.done} / ${u.lessons.length} ders`}</span></summary><p class="meta">${esc(u.about)}</p><div class="lessons">${u.lessons.map((l) => `<a class="card ${l === next ? 'now' : ''}" href="#/ders/${l.id}"><div><p class="eyebrow">Ders ${l.n}${l === next ? ' · sırada' : ''}</p><h2>${esc(l.title)}</h2>${lessonDone(state, l.id) ? '<p class="meta done">Tamamlandı</p>' : ''}</div>${glyphs(l)}</a>`).join('')}<a class="card test ${u.passed ? 'passed' : ''}" href="#/sinav/${u.id}"><div><b>Ünite sınavı</b><p class="meta ${u.passed ? 'done' : ''}">${u.best === null ? (u.finished ? 'Hazır' : u.canTest ? 'Konuyu biliyorsan sınavla geç' : '20 soru') : `${u.passed ? 'Geçtin' : 'En iyi sonucun'}: %${u.best}`}</p></div>${icon(u.passed ? 'check' : 'go')}</a></div></details>`).join('')}`
}

export function lesson(root, { data, store, id }) {
  const l = data.lesson(id)
  if (!l) { root.innerHTML = `${bar('Ders bulunamadı')}<p class="empty">Bu adreste bir ders yok.</p><a class="btn primary" href="#/dersler">Derslere git</a>`; return }
  const [intro, ...others] = l.cards.map((c) => ({ kind: 'card', ...c }))
  const steps = [intro, ...l.letters.map((letter) => ({ kind: 'letter', letter })), ...others, ...lessonSession(data, id, random())]
  return runSession(root, {
    data, title: `Ders ${l.n} · ${l.title}`, steps, exit: '#/dersler', onAnswer: () => store.update((d) => countWork(d, Date.now())),
    onDone({ right, asked }) {
      store.update((d) => finishLesson(d, data, id, Date.now()))
      const next = nextLesson(data, store.get()), sentences = data.sentences.filter((s) => s.stage === l.n - 1).length
      root.innerHTML = `${bar(`Ders ${l.n}`, { h1: false, left: `<a class="icon" href="#/" aria-label="Kapat">${icon('close')}</a>` })}<section class="stage"><h1>Ders bitti.</h1><p class="text">${asked} sorudan ${right} tanesini bildin. ${l.letters.length ? `${l.letters.length} harf ve ` : ''}${l.words.length} kelime tekrar listene eklendi.${sentences ? ` Artık ${sentences} cümle daha okuyabilirsin.` : ''}</p>
        <div class="card"><p class="eyebrow">Bu dersin kelimeleri</p><table class="table">${l.words.map((x) => data.word(x)).map((w) => `<tr><td><span class="latin">${esc(w.latin)}</span>${w.old && w.meaning ? `<br><span class="meta">${esc(w.meaning)}</span>` : ''}</td><td style="text-align:right">${ar(w.arabic)}</td></tr>`).join('')}</table></div>
        <div class="row" style="margin-top:20px">${next ? `<a class="btn primary" href="#/ders/${next.id}">Sonraki ders</a>` : '<a class="btn primary" href="#/oku">Okumaya geç</a>'}<a class="btn quiet" href="#/">Bugünlük yeter</a></div></section>`
      scrollTo(0, 0)
    },
  })
}

export function review(root, { data, store }) {
  const list = reviewSession(data, store.get(), Date.now(), random())
  document.body.classList.toggle('focus', !!list.length)
  if (!list.length) {
    const next = nextLesson(data, store.get())
    root.innerHTML = `${bar('Tekrar')}<div class="empty"><h2>Şu an tekrar edecek kart yok.</h2><p>${next ? 'Yeni bir derse geçebilirsin.' : 'Okumaya devam edebilirsin.'}</p></div><p style="text-align:center"><a class="btn primary" href="${next ? `#/ders/${next.id}` : '#/oku'}">${next ? 'Sıradaki ders' : 'Oku'}</a></p>`
    return
  }
  return runSession(root, {
    data, title: 'Tekrar', steps: list, exit: '#/', onAnswer: (e, grade) => e.card && store.update((d) => answer(d, e.card, grade, Date.now())),
    onDone({ right, asked }) {
      const left = stats(data, store.get(), Date.now()).due
      root.innerHTML = `${bar('Tekrar', { h1: false, left: `<a class="icon" href="#/" aria-label="Kapat">${icon('close')}</a>` })}<section class="stage"><h1>Tekrar bitti.</h1><p class="text">${asked} sorudan ${right} tanesini bildin.${left ? ` ${left} kart daha var.` : ''}</p><div class="row">${left ? '<button class="btn" data-do="more">Devam et</button>' : ''}<a class="btn primary" href="#/">Bugüne dön</a></div></section>`
      on(root, { more: () => dispatchEvent(new HashChangeEvent('hashchange')) })
    },
  })
}

export function letters(root, { data, id }) {
  const l = id && data.letter(id)
  root.innerHTML = l ? `${bar('Harf', { left: `<a class="icon" href="#/harfler" aria-label="Geri">${icon('back')}</a>`, h1: false })}<section class="stage">${letterCard(l)}<a class="btn" href="#/ciz/${encodeURIComponent(l.ch)}">Bu harfi çiz</a></section>`
    : `${bar('Harf tablosu', { left: `<a class="icon" href="#/dersler" aria-label="Geri">${icon('back')}</a>` })}<table class="table"><tr class="meta"><th>Harf</th><th>Adı</th><th>Sesi</th></tr>${data.letters.map((x) => `<tr><td>${ar(x.ch)}</td><td><a href="#/harfler/${encodeURIComponent(x.ch)}" class="btn quiet">${esc(x.name)}</a></td><td>${esc(x.sound)}</td></tr>`).join('')}</table>`
}
