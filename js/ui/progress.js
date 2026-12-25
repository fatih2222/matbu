// How far the learner is: goal, calendar, letters, words, tests and weak spots.
import { ar, bar, esc, icon } from './dom.js'
import { stats } from '../engine/progress.js'
import { calendar, strength, unitList, weakCards } from '../engine/course.js'

const DAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']
const dayName = (d) => new Date(`${d.key}T12:00`).toLocaleDateString('tr', { day: 'numeric', month: 'long' })
const cell = (d) => `<span class="day ${d.future ? 'future' : d.met ? 'met' : d.count ? 'some' : ''} ${d.today ? 'today' : ''}" role="img" aria-label="${dayName(d)}: ${d.future ? 'henüz gelmedi' : d.count ? `${d.count} çalışma${d.met ? ', hedef tamam' : ''}` : 'çalışma yok'}">${d.day}</span>`
export const weekStrip = (state, now) => `<div class="calendar">${DAYS.map((x) => `<span class="meta" aria-hidden="true">${x}</span>`).join('')}${calendar(state, now, 1)[0].map(cell).join('')}</div>`

export function progress(root, { data, store }) {
  const state = store.get(), now = Date.now(), s = stats(data, state, now), goal = state.settings.goal, weak = weakCards(data, state).slice(0, 8)
  const count = (prefix, level) => Object.keys(state.cards).filter((id) => id.startsWith(prefix) && (prefix === 'h:' ? data.letter(id.slice(2)) : data.word(id.slice(2))) && strength(state, id) === level).length
  const levels = (prefix) => { const n = [1, 2, 3].map((l) => count(prefix, l)), sum = n[0] + n[1] + n[2] || 1
    return `<div class="card"><div class="levels" aria-hidden="true">${[2, 1, 0].map((i) => `<i class="l${i + 1}" style="width:${100 * n[i] / sum}%"></i>`).join('')}</div><p class="meta">${n[2]} biliyorsun · ${n[1]} oturuyor · ${n[0]} yeni</p></div>` }
  root.innerHTML = `${bar('İlerleme', { left: `<a class="icon" href="#/" aria-label="Geri">${icon('back')}</a>` })}<section class="stage">
    <div class="figures"><div><b>${s.today} / ${goal}</b><span class="meta">bugünkü hedef</span></div><div><b>${s.streak}</b><span class="meta">gün üst üste</span></div><div><b>${s.sentences + s.passages}</b><span class="meta">metin okudun</span></div></div>
    <div class="section"><span class="eyebrow">Son beş hafta</span><a class="meta" href="#/ayarlar">Hedefi değiştir</a></div>
    <div class="card"><div class="calendar">${DAYS.map((x) => `<span class="meta" aria-hidden="true">${x}</span>`).join('')}${calendar(state, now).flat().map(cell).join('')}</div></div>
    <div class="section"><span class="eyebrow">Harfler</span><span class="pill">${s.letters} / ${s.lettersTotal}</span></div>${levels('h:')}
    <div class="section"><span class="eyebrow">Kelimeler</span><span class="pill">${s.words}</span></div>${levels('k:')}
    <div class="section"><span class="eyebrow">Üniteler</span><span class="pill">${s.lessons} / ${s.lessonsTotal} ders</span></div>
    <ul class="unit-list">${unitList(data, state).map((u) => `<li><span>${u.n}. ${esc(u.title)}<span class="meta">${u.done} / ${u.lessons.length} ders</span></span><span class="pill ${u.passed ? 'accent' : ''}">${u.best === null ? 'sınav yok' : `%${u.best}`}</span></li>`).join('')}</ul>
    ${weak.length ? `<div class="section"><span class="eyebrow">En çok zorlandıkların</span><span class="pill">${weak.length}</span></div><div class="words">${weak.map((id) => { const l = id.startsWith('h:'), x = l ? data.letter(id.slice(2)) : data.word(id.slice(2)); return `<a href="${l ? '#/harfler/' : '#/sozluk/'}${encodeURIComponent(l ? x.ch : x.id)}"><span><b class="latin">${esc(l ? x.name : x.latin)}</b><span class="meta">${state.cards[id].seen} kez soruldu, ${state.cards[id].wrong} yanlış</span></span>${ar(l ? x.ch : x.arabic)}</a>` }).join('')}</div><a class="btn primary" style="margin-top:14px" href="#/calis/zor">Bunları çalış</a>` : ''}</section>`
}
