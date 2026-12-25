// Small helpers for building screens from strings. Everything from data goes through esc().
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
export const ar = (text, cls = '') => `<span class="ar ${cls}" lang="ota" dir="rtl">${esc(text)}</span>`
/** Lesson text: [[...]] is Arabic script. */
export const rich = (s) => s.split(/(\[\[.*?\]\])/).map((p) => p.startsWith('[[') ? ar(p.slice(2, -2)) : esc(p)).join('')
const PATHS = {
  book: 'M4 5.5A1.5 1.5 0 015.5 4H10a2 2 0 012 2v14a2 2 0 00-2-2H5.5A1.5 1.5 0 014 16.5z M20 5.5A1.5 1.5 0 0018.5 4H14a2 2 0 00-2 2v14a2 2 0 012-2h4.5a1.5 1.5 0 001.5-1.5z',
  review: 'M20 12a8 8 0 11-2.5-5.8 M20 4v4.5h-4.5',
  reader: 'M5.5 3.5h13A1.5 1.5 0 0120 5v14a1.5 1.5 0 01-1.5 1.5h-13A1.5 1.5 0 014 19V5a1.5 1.5 0 011.5-1.5z M8.5 8.5h7 M8.5 12h7 M8.5 15.5h4',
  practice: 'M12 4a8 8 0 100 16 8 8 0 000-16z M12 8.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7z',
  dictionary: 'M10.5 4a6.5 6.5 0 100 13 6.5 6.5 0 000-13z M15.5 15.5L20 20',
  settings: 'M12 8.8a3.2 3.2 0 100 6.4 3.2 3.2 0 000-6.4z M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-2.82 1.18V21a2 2 0 11-4 0v-.09a1.65 1.65 0 00-2.82-1.18l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00-1.18-2.82H3a2 2 0 110-4h.09a1.65 1.65 0 001.18-2.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 002.82-1.18V3a2 2 0 114 0v.09a1.65 1.65 0 002.82 1.18l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 001.18 2.82H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z',
  clock: 'M12 3.5a8.5 8.5 0 100 17 8.5 8.5 0 000-17z M12 7.5v4.8l3.2 2.2',
  arrow: 'M5 12h13 M12.5 6.5L18 12l-5.5 5.5',
  close: 'M6 6l12 12 M18 6L6 18',
  back: 'M15 5l-7 7 7 7',
  go: 'M9 5l7 7-7 7',
  down: 'M6 9l6 6 6-6',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  cross: 'M7 7l10 10 M17 7L7 17',
  pen: 'M4 20h4l10.5-10.5a2 2 0 00-2.8-2.8L5 17.2z M13.5 6.5l4 4',
  grid: 'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',
  hash: 'M9 4L7 20 M17 4l-2 16 M4 9h16 M3 15h16',
  lines: 'M4 6h16 M4 12h16 M4 18h10',
  trash: 'M5 7h14 M9 7V5h6v2 M8 7l.7 12h6.6L16 7',
  spark: 'M12 4v16 M4 12h16 M6.5 6.5l11 11 M17.5 6.5l-11 11',
  calendar: 'M4 7a2 2 0 012-2h12a2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2z M8 3v4 M16 3v4 M4 11h16',
}
export const icon = (name) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[name] || PATHS.go}"/></svg>`
const STAR = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3L19.8 6.8L25.2 6.8L25.2 12.2L29 16L25.2 19.8L25.2 25.2L19.8 25.2L16 29L12.2 25.2L6.8 25.2L6.8 19.8L3 16L6.8 12.2L6.8 6.8L12.2 6.8Z"/><circle cx="16" cy="16" r="2" fill="currentColor"/></svg>'
/** The eight-pointed star that closes a text or a screen. */
export const star = `<div class="star" aria-hidden="true">${STAR}</div>`
/** A finished run: an open book in the light, title and result. */
export const finished = (title, text) => `<div class="score-card"><span class="orb">${icon('book')}</span><p class="pill accent">Tamamlandı</p><h1>${esc(title)}</h1><p class="text">${esc(text)}</p></div>`
/** A point of light in front of a list line: '' not yet, 'done', 'next'. */
export const node = (state = '', label = '') => `<span class="node ${state}">${state === 'done' ? icon('check') : ''}${label ? `<span class="sr">${label}</span>` : ''}</span>`
/** `track`: progress that takes the place of the title, which stays for screen readers. */
export const bar = (title, { left = '', right = '', h1 = true, track = '' } = {}) => `<header class="bar ${track ? 'ex' : ''}">${left}${h1 ? `<h1>${esc(title)}</h1>` : `<div class="${track ? 'sr' : 'title'}">${esc(title)}</div>`}${track}<div class="bar-end">${right}${new URLSearchParams(location.search).has('demo') ? '<span class="demo">Örnek veri</span>' : ''}</div></header>`
export const badge = { ai: '<span class="badge ai">Yapay zekâ yazdı</span>', unsure: '<span class="badge unsure">Kesin değil</span>', corpus: '<span class="badge">Derlem</span>' }
/** One click listener per element: on(root, { action: handler }) for data-do="action". */
export function on(root, handlers) {
  root.onclick = (e) => { const b = e.target.closest('[data-do]'); if (b && root.contains(b) && !b.disabled) handlers[b.dataset.do]?.(b, e) }
}
export function notice(text) { const n = document.getElementById('notice'); n.textContent = text; clearTimeout(notice.t); notice.t = setTimeout(() => { n.textContent = '' }, 3500) }
