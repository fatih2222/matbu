// Matching: tap a word, then its reading or meaning. Four rounds of five pairs.
import { ar, bar, esc, icon, on } from './dom.js'
import { speakButton } from './speak.js'
import { seeded } from '../engine/exercises.js'
import { practise } from '../engine/course.js'
import { firstSense, MATCH_MIN, matchPool, matchRounds } from '../engine/match.js'

const MODES = { okunus: ['Yazılış ve okunuş', 'Arap harfli kelimeyi okunuşuyla eşle', 'book'], anlam: ['Kelime ve anlam', 'Eski kelimeyi bugünkü anlamıyla eşle', 'dictionary'] }
const close = `<a class="icon" href="#/calis" aria-label="Kapat">${icon('close')}</a>`
const back = `<a class="icon" href="#/calis" aria-label="Geri">${icon('back')}</a>`

export function match(root, { data, store }) {
  let timer = 0
  const choose = () => {
    document.body.classList.remove('focus')
    const state = store.get(), size = Object.fromEntries(Object.keys(MODES).map((m) => [m, matchPool(data, state, m).length]))
    if (size.okunus < MATCH_MIN) {
      root.innerHTML = `${bar('Eşleştirme', { left: back })}<div class="empty"><div class="empty-icon">${icon('grid')}</div><h2>Önce birkaç kelime öğren.</h2><p>Eşleştirme, derslerde gördüğün kelimelerle oynanır. İlk iki dersten sonra açılır.</p><a class="btn primary" style="margin-top:12px" href="#/dersler">Derslere git</a></div>`
      return
    }
    root.innerHTML = `${bar('Eşleştirme', { left: back })}<section class="stage"><h1>Eşleri bul</h1><p class="text" style="margin-top:6px">Bir kelimeye dokun, sonra eşine. Süre yok; yanlış olursa yeniden denersin.</p><div class="drills">${Object.entries(MODES).map(([m, [title, about, ic]]) => size[m] >= MATCH_MIN
      ? `<button class="card drill match-mode" data-do="mode" data-mode="${m}"><span class="ic-badge">${icon(ic)}</span><span class="drill-body"><b>${title}</b><span class="meta">${about}</span></span><span class="chev">${icon('go')}</span></button>`
      : `<div class="card drill off"><span class="ic-badge muted">${icon(ic)}</span><span class="drill-body"><b>${title}</b><span class="meta">Daha çok eski kelime öğrenince açılır.</span></span></div>`).join('')}</div></section>`
    on(root, { mode: (b) => play(b.dataset.mode) })
  }

  function play(mode) {
    const rounds = matchRounds(data, store.get(), mode, seeded(Date.now() & 0x7fffffff)), total = rounds.reduce((n, r) => n + r.words.length, 0), missed = new Set()
    if (!rounds.length) return choose()
    let at = 0, picked = null, paired = new Set()
    document.body.classList.add('focus')
    const record = (id, grade) => store.update((d) => practise(d, `k:${id}`, grade, Date.now()))
    const left = (w) => `${ar(w.arabic)}${mode === 'anlam' ? `<span class="latin">${esc(w.latin)}</span>` : ''}`
    const right = (w) => mode === 'anlam' ? `<span lang="tr">${esc(firstSense(w))}</span>` : `<span class="latin">${esc(w.latin)}</span>`
    const column = (side, ids, label, draw) => `<div class="match-side" role="group" aria-label="${label}">${ids.map((id) => `<button class="match-item" data-do="item" data-side="${side}" data-id="${esc(id)}" aria-pressed="false">${draw(data.word(id))}</button>`).join('')}</div>`
    const say = (text) => { root.querySelector('.match-say').textContent = text }

    const draw = () => {
      const r = rounds[at]; picked = null; paired = new Set()
      root.innerHTML = `${bar('Eşleştirme', { h1: false, left: close, right: `<span class="meta num">${at + 1} / ${rounds.length}</span>` })}
        <div class="steps" role="progressbar" aria-valuemin="0" aria-valuemax="${rounds.length}" aria-valuenow="${at}" aria-valuetext="${rounds.length} turdan ${at + 1}.">${rounds.map((_, i) => `<i class="${i < at ? 'on' : i === at ? 'at' : ''}"></i>`).join('')}</div>
        <section class="stage"><p class="ask">${MODES[mode][1]}</p><div class="match-board" style="--rows:${r.words.length}">${column('left', r.left, 'Kelimeler', left)}${column('right', r.right, mode === 'anlam' ? 'Anlamlar' : 'Okunuşlar', right)}</div>
        <p class="match-say" role="status"></p><div class="match-next"></div></section>`
      scrollTo(0, 0)
    }
    const press = (b, yes) => b.setAttribute('aria-pressed', String(yes))
    const calm = () => { clearTimeout(timer); root.querySelectorAll('.match-item.wrong').forEach((x) => x.classList.remove('wrong')) }

    on(root, {
      item(b) {
        if (b.getAttribute('aria-disabled') === 'true') return
        calm()
        if (picked === b) { press(b, false); picked = null; return }
        if (!picked || picked.dataset.side === b.dataset.side) { if (picked) press(picked, false); picked = b; press(b, true); say(''); return }
        const first = picked, word = (b.dataset.side === 'left' ? b : first).dataset.id
        press(first, false); picked = null
        if (first.dataset.id !== b.dataset.id) {
          if (!missed.has(word)) { missed.add(word); record(word, 'wrong') }
          first.classList.add('wrong'); b.classList.add('wrong'); say('Bu ikisi eş değil. Bir daha dene.')
          timer = setTimeout(calm, 900)
          return
        }
        if (!missed.has(word)) record(word, 'right')
        paired.add(word)
        for (const x of [first, b]) { x.classList.add('right'); x.setAttribute('aria-disabled', 'true') } // stays focusable, so the keyboard keeps its place
        const w = data.word(word), done = paired.size === rounds[at].words.length
        say(`${w.latin}${mode === 'anlam' ? `: ${firstSense(w)}` : ''}${done ? '. Hepsi eşleşti.' : ''}`)
        if (done) {
          root.querySelector('.match-next').innerHTML = `<div class="dock"><button class="btn primary" data-do="next">${at + 1 < rounds.length ? 'Devam et' : 'Bitir'}</button></div>`
          const n = root.querySelector('[data-do=next]'); n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' })
        }
      },
      next() { if (++at < rounds.length) { draw(); root.focus({ preventScroll: true }) } else finish() },
      again: () => play(mode), other: choose,
    })

    function finish() {
      const words = [...missed].map((id) => data.word(id))
      root.innerHTML = `${bar('Eşleştirme', { h1: false, left: close })}<section class="stage">
        <div class="card score-card"><p class="pill accent">Tamamlandı</p><h1 style="margin-top:8px">Eşleştirme bitti.</h1><p class="text" style="margin-bottom:0">${total} çiftten ${total - missed.size} tanesini ilk denemede buldun.</p></div>
        ${words.length ? `<div class="card"><p class="eyebrow" style="margin-bottom:8px">Bir daha bak</p><ul class="match-missed">${words.map((w) => `<li><span><b class="latin">${esc(w.latin)}</b>${w.meaning ? `<span class="meta">${esc(w.meaning)}</span>` : ''}</span>${ar(w.arabic)}${speakButton(w.latin)}</li>`).join('')}</ul></div>` : ''}
        <div class="dock"><div class="row"><button class="btn" data-do="other">Öteki tür</button><button class="btn primary" data-do="again">Bir daha</button></div><div class="dock-sub" style="justify-content:center"><a class="btn quiet" href="#/calis">Çalış ekranına dön</a></div></div></section>`
      scrollTo(0, 0); root.focus({ preventScroll: true })
    }
    draw()
  }
  choose()
  return () => clearTimeout(timer)
}
