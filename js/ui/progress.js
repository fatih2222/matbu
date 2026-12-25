// How far the learner is: goal, calendar, words, topics, tests and weak spots.
import { ar, bar, esc, icon } from './dom.js'
import { stats } from '../engine/progress.js'
import { calendar, strength, unitList, weakCards } from '../engine/course.js'

const DAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']
const dayName = (d) => new Date(`${d.key}T12:00`).toLocaleDateString('tr', { day: 'numeric', month: 'long' })
const cell = (d) => `<span class="day ${d.future ? 'future' : d.met ? 'met' : d.count ? 'some' : ''} ${d.today ? 'today' : ''}" role="img" aria-label="${dayName(d)}: ${d.future ? 'henüz gelmedi' : d.count ? `${d.count} çalışma${d.met ? ', hedef tamam' : ''}` : 'çalışma yok'}">${d.day}</span>`

export function progress(root, { data, store }) {
  const state = store.get(), now = Date.now(), s = stats(data, state, now), goal = state.settings.goal, weak = weakCards(data, state).slice(0, 8)
  const count = (level) => Object.keys(state.cards).filter((id) => id.startsWith('k:') && data.word(id.slice(2)) && strength(state, id) === level).length
  const n = [1, 2, 3].map(count), sum = n[0] + n[1] + n[2] || 1
  const levels = `<div class="card"><div class="levels" aria-hidden="true">${[2, 1, 0].map((i) => `<i class="l${i + 1}" style="width:${100 * n[i] / sum}%"></i>`).join('')}</div><p class="meta">${n[2]} biliyorsun · ${n[1]} oturuyor · ${n[0]} yeni</p></div>`
  root.innerHTML = `${bar('İlerleme', { left: `<a class="icon" href="#/" aria-label="Geri">${icon('back')}</a>` })}<section class="stage">
    <div class="figures"><div><b>${s.today} / ${goal}</b><span class="meta">bugünkü hedef</span></div><div><b>${s.streak}</b><span class="meta">gün üst üste</span></div><div class="fig-wide"><b>${s.passages} parça · ${s.sentences} cümle</b><span class="meta">okudun</span></div></div>
    <div class="section"><span class="eyebrow">Son beş hafta</span><a class="meta" href="#/ayarlar">Hedefi değiştir</a></div>
    <div class="card"><div class="calendar">${DAYS.map((x) => `<span class="meta" aria-hidden="true">${x}</span>`).join('')}${calendar(state, now).flat().map(cell).join('')}</div>
      <div class="cal-legend"><span><i class="met" aria-hidden="true"></i>Hedef tamam</span><span><i class="some" aria-hidden="true"></i>Çalıştın</span><span><i class="future" aria-hidden="true"></i>Gelecek</span></div></div>
    <div class="section"><span class="eyebrow">Kelimeler</span><span class="pill">${s.words}</span></div>${levels}
    <div class="section"><span class="eyebrow">Konular</span><span class="pill">${s.lessons} / ${s.lessonsTotal} konu</span></div>
    <ul class="unit-list">${unitList(data, state).map((u) => `<li><span>${u.n}. ${esc(u.title)}<span class="meta">${u.done} / ${u.lessons.length} konu</span></span><span class="pill ${u.passed ? 'accent' : ''}">${u.best === null ? 'girilmedi' : `%${u.best}`}</span></li>`).join('')}</ul>
    ${weak.length ? `<div class="section"><span class="eyebrow">En çok zorlandıkların</span><span class="pill">${weak.length}</span></div><div class="words">${weak.map((id) => { const x = data.word(id.slice(2)); return `<a href="#/sozluk/${encodeURIComponent(x.id)}"><span><b class="latin">${esc(x.latin)}</b><span class="meta">${state.cards[id].seen} kez soruldu, ${state.cards[id].wrong} yanlış</span></span>${ar(x.arabic)}</a>` }).join('')}</div><a class="btn primary" style="margin-top:14px" href="#/calis/zor">Bunları çalış</a>` : ''}</section>`
}
