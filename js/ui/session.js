// Runs a list of steps: explanation cards and exercises. Used by topics, practice and review.
import { ar, badge, bar, esc, icon, on, rich } from './dom.js'
import { check } from '../engine/exercises.js'
import { letters } from '../engine/text.js'
import { lineArabic, lineLatin } from '../engine/lines.js'
import { speakButton } from './speak.js'

const QUESTION = { read: 'Nasıl okunur?', spell: 'Hangisi böyle yazılır?', type: 'Okunuşunu yaz', quiz: '', line: 'Bu satır nasıl okunur?', gap: 'Eksik kelimeyi yaz' }
const plain = (s) => s.replace(/\[\[|\]\]/g, '')

/** What the learner sees after answering. */
function explain(data, e, grade) {
  if (e.kind === 'quiz') return rich(e.why)
  if (e.line) {
    const w = e.word && data.word(e.word)
    return `${w ? `${ar(w.arabic)} <b class="latin">${esc(w.latin)}</b>${w.old && w.meaning ? `: ${esc(w.meaning)}` : ''}${grade === 'near' ? '. Türkçe harflere dikkat et.' : ''}<br>` : ''}<span class="latin">${esc(lineLatin(e.line))}</span>`
  }
  const w = data.word(e.word)
  return `${ar(w.arabic)} <b class="latin">${esc(w.latin)}</b>${w.old && w.meaning ? `: ${esc(w.meaning)}` : ''}${grade === 'near' ? '. Türkçe harflere dikkat et.' : ''}`
}

export function runSession(root, { data, title, steps, onAnswer, onDone, exit }) {
  let at = 0, total = steps.length, right = 0, asked = 0, answered = false
  const queue = [...steps], again = new Set()

  const frame = (body, cls = '') => {
    root.innerHTML = `${bar(title, { h1: false, left: `<a class="icon" href="${exit}" aria-label="Kapat">${icon('close')}</a>`, right: `<span class="meta num">${at + 1} / ${total}</span>`,
      track: `<div class="track steps" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${at}" aria-valuetext="${total} adımdan ${at + 1}."><i style="width:${100 * (at + 1) / total}%"></i></div>` })}
      <section class="stage ${cls}">${body}</section>`
    scrollTo(0, 0)
  }
  const next = () => { at++; if (at < queue.length) { draw(); if (!root.contains(document.activeElement)) root.focus({ preventScroll: true }) } else onDone({ right, asked }) }

  function finish(e, given) {
    if (answered) return
    answered = true
    const grade = check(e, given, data), good = grade !== 'wrong'
    if (!again.has(e)) { asked++; if (good) right++; onAnswer?.(e, grade) }
    if (!good && !again.has(e)) { const copy = { ...e }; again.add(copy); queue.push(copy); total++ } // wrong ones come back once more at the end
    root.querySelectorAll('.opt').forEach((b, i) => {
      b.disabled = true
      if (e.options[i] === e.answer) { b.classList.add('right'); b.insertAdjacentHTML('beforeend', `${icon('check')}<span class="sr">doğru</span>`) }
      else if (e.options[i] === given) { b.classList.add('wrong'); b.insertAdjacentHTML('beforeend', `${icon('cross')}<span class="sr">yanlış</span>`) }
    })
    root.querySelectorAll('.type, [data-do=unknown], [data-do=submit]').forEach((b) => { b.disabled = true })
    root.querySelector('.dock')?.setAttribute('hidden', '')
    root.querySelector('.stage').classList.add('answered')
    root.insertAdjacentHTML('beforeend', `<div class="feedback ${good ? '' : 'wrong'}" role="status"><div class="verdict"><h2>${icon(good ? 'check' : 'cross')}${good ? (grade === 'near' ? 'Neredeyse.' : 'Doğru.') : 'Bu değil.'}</h2>${e.line ? speakButton(lineLatin(e.line)) : e.word ? speakButton(data.word(e.word).latin) : ''}</div><p class="text">${explain(data, e, grade)}</p><button class="btn primary" data-do="next">Devam et</button></div>`)
    const b = root.querySelector('[data-do=next]'); b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' })
  }

  function draw() {
    const e = queue[at]; answered = false
    if (e.kind === 'card') return frame(`<div class="lesson-card"><h1>${esc(e.title)}</h1>${e.show ? `<div class="show">${ar(e.show)}</div>` : ''}<p class="text">${rich(e.body)}</p></div><div class="dock"><button class="btn primary" data-do="next">Devam et</button></div>`)
    const w = e.word && data.word(e.word)
    const isMeaning = e.kind === 'quiz' && !!e.card
    const short = e.kind === 'quiz' && e.options && e.options.every((o) => plain(o).length <= 6)
    const thing = { read: () => ar(w.arabic), type: () => ar(w.arabic), spell: () => `<span class="latin">${esc(w.latin)}</span>`,
      quiz: () => `<p class="ask">${rich(e.q)}</p>${isMeaning ? `<p class="thing-note">${badge.ai}</p>` : ''}`,
      line: () => ar(lineArabic(e.line), 'print'), gap: () => `${ar(lineArabic(e.line), 'print')}<p class="latin gapped">${e.line.tokens.map((t, i) => i === e.at ? '<span class="hole">…</span>' : esc(t.l)).join(' ')}</p>` }[e.kind]()
    const script = e.kind === 'spell' || (!!e.options && e.options.every((o) => /^[\u0600-\u06ff\s]+$/.test(plain(o)))) // the options are Ottoman words
    const label = (o) => script ? ar(plain(o)) : rich(o)
    const optCls = `${short ? 'short' : ['quiz', 'line'].includes(e.kind) || (e.kind === 'read' && e.options.some((o) => o.length > 10)) || (e.kind === 'spell' && e.options.some((o) => letters(o).length > 5)) ? 'one' : ''}${script ? ' script' : ''}`
    const ring = ['read', 'type'].includes(e.kind) ? w.arabic.length < 9 : e.kind === 'spell' && w.latin.length < 11 // longer words would cross the line
    const answer = e.options ? `<div class="options ${optCls}">${e.options.map((o, i) => `<button class="opt" data-do="pick" data-i="${i}">${label(o)}</button>`).join('')}</div>`
      : `<form><label class="sr" for="typed">Okunuşu</label><input id="typed" class="type" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Latin harfleriyle"><div class="dock"><div class="row"><button type="button" class="btn quiet" data-do="unknown">Bilmiyorum</button><button class="btn primary" data-do="submit" disabled>Kontrol et</button></div></div></form>`
    const thingCls = e.kind === 'line' || e.kind === 'gap' ? 'print-strip' : ring ? 'ring' : ''
    frame(`${QUESTION[e.kind] ? `<p class="ask">${QUESTION[e.kind]}</p>` : ''}<div class="thing${thingCls ? ` ${thingCls}` : ''}">${thing}</div><div class="answer">${answer}</div>`, 'ex')
    const input = root.querySelector('.type')
    if (input) {
      const submit = root.querySelector('[data-do=submit]')
      input.oninput = () => { submit.disabled = !input.value.trim() }
      input.form.onsubmit = (ev) => { ev.preventDefault(); if (input.value.trim()) finish(e, input.value) }
      if (matchMedia('(hover: hover)').matches) input.focus()
    }
  }
  on(root, {
    next, pick: (b) => finish(queue[at], queue[at].options[+b.dataset.i]), unknown: () => finish(queue[at], ''),
  })
  const keys = (ev) => { // 1-4 pick an option on a keyboard
    if (/^[1-4]$/.test(ev.key) && !/INPUT|TEXTAREA/.test(ev.target.tagName)) root.querySelectorAll('.opt')[ev.key - 1]?.click()
  }
  const vv = window.visualViewport
  let fullH = Math.max(window.innerHeight, vv?.height || 0), kbOpen = false
  const syncKb = () => {
    const h = vv ? vv.height : window.innerHeight
    if (h > fullH) fullH = h
    const open = fullH - h > 100
    const kb = vv ? Math.max(0, Math.round(window.innerHeight - vv.height)) : 0
    document.body.classList.toggle('kbd', open)
    document.documentElement.style.setProperty('--kb', `${kb}px`)
    if (open && !kbOpen && document.activeElement?.classList.contains('type')) document.activeElement.scrollIntoView({ block: 'center' })
    kbOpen = open
  }
  vv?.addEventListener('resize', syncKb)
  document.addEventListener('keydown', keys)
  draw()
  return () => {
    document.removeEventListener('keydown', keys)
    vv?.removeEventListener('resize', syncKb)
    document.body.classList.remove('kbd')
    document.documentElement.style.removeProperty('--kb')
    root.onclick = null
  }
}
