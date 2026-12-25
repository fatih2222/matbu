// The reference guide: one topic and the calendar converter. Content: js/engine/guide.js.
import { ar, badge, bar, esc, icon, on, rich, star } from './dom.js'
import { dateText, fromArabicDigits, HIJRI_YEARS, hijriYear, RUMI_MONTHS, RUMI_YEARS, rumiDate, rumiYear, toArabicDigits, TOPICS } from '../engine/guide.js'
import { letters } from '../engine/text.js'

const back = (href) => `<a class="icon" href="${href}" aria-label="Geri">${icon('back')}</a>`
let kind = 'rumi', given = { year: '1324', month: '', day: '' }

const example = ([a, l, sense]) => `<span class="g-ex">${ar(a)} <span class="latin">${esc(l)}</span>${sense ? `<span class="g-sense">: ${esc(sense)}</span>` : ''}</span>`
const row = (r) => `<li><div><b>${esc(r.r)}</b>${r.note ? `<span class="meta">${rich(r.note)}</span>` : ''}${(r.ex || []).map(example).join('')}</div>${ar(r.a, r.a.length > 4 ? 'g-form long' : 'g-form')}</li>`
function wordLinks(data, list) {
  const find = (a, l) => { const k = letters(a).join(''), all = data.words.filter((w) => letters(w.arabic).join('') === k); return all.find((w) => w.latin.toLocaleLowerCase('tr') === l) || all[0] }
  return `<div class="g-words">${list.map(([a, l]) => { const w = find(a, l), body = `${ar(a)}<span class="latin">${esc(l)}</span>`; return w ? `<a href="#/sozluk/${encodeURIComponent(w.id)}">${body}</a>` : `<span>${body}</span>` }).join('')}</div>`
}
const part = (data) => (x) => `${x.h ? `<h2 class="g-head">${esc(x.h)}</h2>` : ''}${x.p ? `<p class="text">${rich(x.p)}</p>` : ''}${x.ex ? `<div class="g-examples">${x.ex.map(example).join('')}</div>` : ''}${x.rows ? `<ul class="g-rows">${x.rows.map(row).join('')}</ul>` : ''}${x.words ? wordLinks(data, x.words) : ''}${x.list ? `<ul class="g-list">${x.list.map((t) => `<li>${rich(t)}</li>`).join('')}</ul>` : ''}`
const digits = () => `<div class="g-digits">${Array.from({ length: 10 }, (_, n) => `<div>${ar(toArabicDigits(n))}<b>${n}</b></div>`).join('')}</div><a class="btn primary" href="#/calis/rakam">Sayıları çalış</a>`

function result() {
  const n = (s) => /^\d+$/.test(fromArabicDigits(s).trim()) ? +fromArabicDigits(s).trim() : null
  const year = n(given.year), [min, max] = kind === 'rumi' ? RUMI_YEARS : HIJRI_YEARS
  if (year === null) return '<p class="meta">Yılı rakamla yaz.</p>'
  if (year < min || year > max) return `<p class="meta">${kind === 'rumi' ? 'Rumi' : 'Hicri'} yıl ${min} ile ${max} arasında olmalı.</p>`
  const y = kind === 'rumi' ? rumiYear(year) : hijriYear(year), whole = `<p class="g-year">${y.text}</p><p class="meta">${kind === 'hicri' ? 'Yaklaşık: ' : ''}${dateText(y.from)} – ${dateText(y.to)}</p>`
  if (kind === 'hicri' || given.month === '' || !given.day.trim()) return whole
  const d = rumiDate(year, +given.month, n(given.day))
  return d ? `<p class="g-year">${dateText(d)}</p><p class="meta">${n(given.day)} ${RUMI_MONTHS[+given.month]} ${year} Rumi</p>` : '<p class="meta">Rumi takvimde böyle bir gün yok.</p>'
}
const converter = () => `<div class="g-convert"><div class="switch" role="group" aria-label="Takvim">${[['rumi', 'Rumi'], ['hicri', 'Hicri']].map(([k, l]) => `<button data-do="kind" data-kind="${k}" aria-pressed="${kind === k}">${l}</button>`).join('')}</div>
  <div class="g-fields ${kind}">${kind === 'rumi' ? `<label><span class="meta">Gün</span><input name="day" inputmode="numeric" maxlength="2" autocomplete="off" value="${esc(given.day)}"></label><label><span class="meta">Ay</span><select name="month"><option value="">Ay seç</option>${RUMI_MONTHS.map((m, i) => `<option value="${i}" ${given.month === String(i) ? 'selected' : ''}>${m}</option>`).join('')}</select></label>` : ''}<label><span class="meta">Yıl</span><input name="year" inputmode="numeric" maxlength="4" autocomplete="off" value="${esc(given.year)}"></label></div>
  ${kind === 'rumi' ? '<p class="meta">Yalnız yılı yazman da yeter.</p>' : ''}<div class="g-result" role="status">${result()}</div></div>`

export function guide(root, { data, id }) {
  const t = id && TOPICS.find((x) => x.id === id)
  if (!t) return
  root.innerHTML = `${bar(t.title, { left: back('#/konular') })}<section class="stage guide">${t.digits ? digits() : ''}${t.converter ? converter() : ''}${t.parts.map(part(data)).join('')}<p class="g-foot">${badge.ai}</p>${star}</section>`
  if (!t.converter) return
  const listen = () => {
    root.querySelectorAll('.g-fields input, .g-fields select').forEach((f) => { f.oninput = () => { given[f.name] = f.value; root.querySelector('.g-result').innerHTML = result() } })
  }
  on(root, { kind: (b) => { kind = b.dataset.kind; root.querySelector('.g-convert').outerHTML = converter(); listen(); root.querySelector(`[data-kind=${kind}]`).focus({ preventScroll: true }) } })
  listen()
}
