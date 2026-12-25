// Finger tracing: choose a letter, then trace its shapes and one short word, with or without the faint model.
import { ar, bar, esc, icon, on } from './dom.js'
import { shapes } from '../engine/exercises.js'
import { countWork } from '../engine/course.js'
import { letters } from '../engine/text.js'
import { compare, compareFreely, feedback, paint, SIZE } from '../engine/trace.js'

const PEN = 0.05, FAMILY = "'Matbu Learn'"
const MARK = { ك: 'içindeki küçük işaret', آ: 'üstteki med çizgisi', ئ: 'hemze', أ: 'hemze', ؤ: 'hemze' }
const back = (href) => `<a class="icon" href="${href}" aria-label="Geri">${icon('back')}</a>`

/** The learner's letters first, then the rest in lesson order. */
const order = (data, state) => { const met = (l) => !!state.cards[`h:${l.ch}`]; return [data.letters.filter(met), data.letters.filter((l) => !met(l))] }

export function trace(root, props) {
  const { data, store, id } = props
  if (id) return practise(root, props)
  const [met, rest] = order(data, store.get())
  const part = (title, list, isMet) => list.length ? `<div class="section"><span class="eyebrow">${title}</span><span class="pill">${list.length}</span></div><div class="trace-letters">${list.map((l) => `<a class="ar ${isMet ? 'met' : ''}" lang="ota" href="#/ciz/${encodeURIComponent(l.ch)}" aria-label="${esc(l.name)}">${l.ch}</a>`).join('')}</div>` : ''
  root.innerHTML = `${bar('Harf çizme', { left: back('#/calis') })}<p class="meta" style="margin-bottom:4px">Bir harf seç, parmağınla üstünden geç. Elin de öğrenince harf daha kolay akılda kalır.</p>${part('Öğrendiğin harfler', met, true)}${part(met.length ? 'Sıradaki harfler' : 'Harfler', rest, false)}`
}

/** A short lesson word with this letter; a word the learner has met is preferred. */
function wordFor(data, state, ch) {
  const same = (c) => (c === 'ي' ? 'ى' : c) === ch
  const list = [...new Set(data.lessons.flatMap((l) => l.words))].map((x) => data.word(x)).filter((w) => { const n = letters(w.arabic).length; return w.pos !== 'PHRASE' && n >= 2 && n <= 5 && letters(w.arabic).some(same) })
  return list.sort((a, b) => !!state.cards[`k:${b.id}`] - !!state.cards[`k:${a.id}`] || letters(a.arabic).length - letters(b.arabic).length)[0]
}

function practise(root, { data, store, id }) {
  const letter = data.letter(id)
  if (!letter) { root.innerHTML = `${bar('Harf bulunamadı', { left: back('#/ciz') })}<div class="empty"><div class="empty-icon">${icon('pen')}</div><h2>Harf bulunamadı</h2><p>Bu adreste bir harf yok.</p><a class="btn primary" style="margin-top:12px" href="#/ciz">Harflere dön</a></div>`; return }
  document.body.classList.add('focus')
  const all = order(data, store.get()).flat(), following = all[(all.indexOf(letter) + 1) % all.length], word = wordFor(data, store.get(), id)
  const s = shapes(letter), steps = [['Yalnız', s.alone], ...(s.first ? [['Başta', s.first], ['Ortada', s.middle]] : []), ['Sonda', s.last], ...(word ? [['Kelime', word.arabic]] : [])]
  const done = new Set()
  let at = 0, hidden = false, strokes = [], active = null, verdict = null, model = null, ready = false, alive = true

  root.innerHTML = `${bar(letter.name, { left: back('#/ciz'), right: '<button class="btn quiet" data-do="hide" aria-pressed="false">Ezbere çiz</button>' })}<section class="stage trace">
    <div class="trace-steps" role="group" aria-label="Harfin biçimi">${steps.map(([name], i) => `<button data-do="step" data-i="${i}">${name}</button>`).join('')}</div>
    <div class="trace-pad"><canvas></canvas></div>
    <p class="trace-say" role="status"></p>
    <div class="dock"><div class="row"><button class="btn" data-do="clear">Temizle</button><button class="btn primary" data-do="check">Kontrol et</button></div></div></section>`
  const canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d'), say = root.querySelector('.trace-say')
  const text = () => steps[at][1], isWord = () => steps[at][0] === 'Kelime'
  const last = () => at === steps.length - 1

  /** Draws the letter so that its ink fills the middle of a square of `side` pixels. */
  function glyph(c, side, color) {
    c.save(); c.direction = 'rtl'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = color
    const font = (px) => { c.font = `${px}px ${FAMILY}` }
    font(200)
    const m = c.measureText(text()), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
    const k = Math.min(0.74 * side / w, 0.7 * side / h, 1.25 * side / 200)
    font(200 * k)
    c.fillText(text(), side / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2 * k, side / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 * k)
    c.restore()
  }
  function makeModel() {
    const c = document.createElement('canvas'); c.width = c.height = SIZE
    const g = c.getContext('2d', { willReadFrequently: true }); glyph(g, SIZE, '#000')
    const px = g.getImageData(0, 0, SIZE, SIZE).data
    model = Uint8Array.from({ length: SIZE * SIZE }, (_, i) => (px[4 * i + 3] > 110 ? 1 : 0))
  }
  function draw() {
    if (!alive) return
    const side = canvas.clientWidth, ratio = window.devicePixelRatio || 1, px = Math.round(side * ratio)
    if (!px) return
    if (canvas.width !== px) canvas.width = canvas.height = px
    const css = getComputedStyle(document.documentElement), color = (n) => css.getPropertyValue(n).trim()
    ctx.clearRect(0, 0, px, px)
    if (ready && (!hidden || verdict)) glyph(ctx, px, color('--trace-model') || color('--rule'))
    if (verdict && verdict.result !== 'good' && !hidden && verdict.missed.some(Boolean)) { // the forgotten part in red
      const c = document.createElement('canvas'); c.width = c.height = SIZE
      const g = c.getContext('2d'); g.fillStyle = color('--rubric'); verdict.missed.forEach((v, i) => { if (v) g.fillRect(i % SIZE, Math.floor(i / SIZE), 1, 1) })
      ctx.globalAlpha = 0.55; ctx.drawImage(c, 0, 0, px, px); ctx.globalAlpha = 1
    }
    ctx.strokeStyle = ctx.fillStyle = color('--accent'); ctx.lineWidth = PEN * px; ctx.lineCap = ctx.lineJoin = 'round'
    for (const s of strokes) {
      ctx.beginPath()
      if (s.length === 1) { ctx.arc(s[0][0] * px, s[0][1] * px, PEN * px * 0.6, 0, 7); ctx.fill(); continue }
      s.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x * px, y * px)); ctx.stroke()
    }
  }
  function show(message = '') {
    root.querySelectorAll('[data-do=step]').forEach((b, i) => { b.setAttribute('aria-pressed', i === at); b.classList.toggle('did', done.has(i)); b.setAttribute('aria-label', `${steps[i][0]}${done.has(i) ? ', çizildi' : ''}`) })
    const good = verdict?.result === 'good', main = root.querySelector('.btn.primary')
    main.dataset.do = good ? 'next' : 'check'
    main.textContent = !good ? 'Kontrol et' : last() ? `Sıradaki harf: ${following.name}` : 'Devam et'
    root.querySelector('[data-do=hide]').setAttribute('aria-pressed', hidden)
    canvas.setAttribute('aria-label', `Çizim alanı: ${letter.name}, ${steps[at][0].toLocaleLowerCase('tr')}`)
    say.className = `trace-say ${verdict ? verdict.result : ''}`
    say.innerHTML = message || (isWord() ? `${hidden ? 'Bakmadan yaz' : 'Üstünden geç'}: <b class="latin">${esc(word.latin)}</b>` : hidden ? 'Şimdi harfi bakmadan çiz.' : 'Soluk harfin üstünden geç.')
    draw()
  }
  const wipe = () => { strokes = []; active = null; verdict = null }
  const go = (i) => { at = i; wipe(); if (ready) makeModel(); show() }

  const point = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height] }
  canvas.setAttribute('role', 'img')
  canvas.onpointerdown = (e) => {
    if (active || e.button > 0) return
    e.preventDefault(); try { canvas.setPointerCapture(e.pointerId) } catch {}
    if (verdict?.result === 'good') wipe()
    if (verdict) { verdict = null; show() }
    active = { id: e.pointerId, line: [point(e)] }; strokes.push(active.line); draw()
  }
  canvas.onpointermove = (e) => {
    if (active?.id !== e.pointerId) return
    const list = e.getCoalescedEvents?.() || []
    for (const p of list.length ? list : [e]) active.line.push(point(p))
    draw()
  }
  canvas.onpointerup = canvas.onpointercancel = (e) => { if (active?.id === e.pointerId) active = null }

  on(root, {
    step: (b) => go(+b.dataset.i),
    clear: () => { wipe(); show() },
    hide: () => { hidden = !hidden; wipe(); show() },
    next: () => { if (last()) location.hash = `#/ciz/${encodeURIComponent(following.ch)}`; else go(at + 1) },
    check() {
      if (!ready) return
      const r = hidden ? compareFreely(model, strokes, PEN) : compare(model, paint(strokes, PEN))
      verdict = r.result === 'empty' ? null : r
      if (r.result === 'good' && !done.has(at)) { done.add(at); store.update((d) => countWork(d, Date.now())) }
      const mark = isWord() ? null : MARK[id] || 'nokta'
      show(esc(r.result === 'good' ? (isWord() ? 'Güzel, kelime tamam.' : hidden ? 'Güzel, bakmadan çizdin.' : 'Güzel, harf tamam.') : feedback(r, mark)))
    },
  })
  const size = new ResizeObserver(draw), theme = new MutationObserver(draw), dark = matchMedia('(prefers-color-scheme: dark)')
  size.observe(canvas); theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); dark.addEventListener('change', draw)
  show()
  const start = () => { if (alive) { ready = true; makeModel(); draw() } }
  document.fonts.load(`200px ${FAMILY}`, id).then(start, start)
  return () => { alive = false; document.body.classList.remove('focus'); size.disconnect(); theme.disconnect(); dark.removeEventListener('change', draw) }
}
