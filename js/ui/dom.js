// Small helpers for building screens from strings. Everything from data goes through esc().
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
export const ar = (text, cls = '') => `<span class="ar ${cls}" lang="ota" dir="rtl">${esc(text)}</span>`
/** Lesson text: [[...]] is Arabic script. */
export const rich = (s) => s.split(/(\[\[.*?\]\])/).map((p) => p.startsWith('[[') ? ar(p.slice(2, -2)) : esc(p)).join('')
const PATHS = {
  home: 'M3.5 11.5L12 4l8.5 7.5V20a1 1 0 01-1 1H4.5a1 1 0 01-1-1z M9.5 21v-6.5h5V21',
  lessons: 'M4 5.5A1.5 1.5 0 015.5 4H10a2 2 0 012 2v14a2 2 0 00-2-2H5.5A1.5 1.5 0 014 16.5z M20 5.5A1.5 1.5 0 0018.5 4H14a2 2 0 00-2 2v14a2 2 0 012-2h4.5a1.5 1.5 0 001.5-1.5z',
  review: 'M20 12a8 8 0 11-2.5-5.8 M20 4v4.5h-4.5',
  reader: 'M5.5 3.5h13A1.5 1.5 0 0120 5v14a1.5 1.5 0 01-1.5 1.5h-13A1.5 1.5 0 014 19V5a1.5 1.5 0 011.5-1.5z M8.5 8.5h7 M8.5 12h7 M8.5 15.5h4',
  practice: 'M12 4a8 8 0 100 16 8 8 0 000-16z M12 8.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7z',
  dictionary: 'M10.5 4a6.5 6.5 0 100 13 6.5 6.5 0 000-13z M15.5 15.5L20 20',
  chart: 'M5 20v-7 M12 20V5 M19 20v-11',
  settings: 'M4 7h9 M17 7h3 M4 17h3 M11 17h9 M15 5v4 M9 15v4',
  close: 'M6 6l12 12 M18 6L6 18',
  back: 'M15 5l-7 7 7 7',
  go: 'M9 5l7 7-7 7',
  down: 'M6 9l6 6 6-6',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  cross: 'M7 7l10 10 M17 7L7 17',
  pen: 'M4 20h4l10.5-10.5a2 2 0 00-2.8-2.8L5 17.2z M13.5 6.5l4 4',
  grid: 'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',
  hash: 'M9 4L7 20 M17 4l-2 16 M4 9h16 M3 15h16',
  award: 'M12 4a5.5 5.5 0 100 11 5.5 5.5 0 000-11z M8.5 14l-1.5 6 5-2.5 5 2.5-1.5-6',
  book: 'M4 6h16 M4 12h16 M4 18h10',
  trash: 'M5 7h14 M9 7V5h6v2 M8 7l.7 12h6.6L16 7',
  spark: 'M12 4v16 M4 12h16 M6.5 6.5l11 11 M17.5 6.5l-11 11',
  calendar: 'M4 7a2 2 0 012-2h12a2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2z M8 3v4 M16 3v4 M4 11h16',
}
export const icon = (name) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[name] || PATHS.go}"/></svg>`
export const bar = (title, { left = '', right = '', h1 = true } = {}) => `<header class="bar">${left}${h1 ? `<h1>${esc(title)}</h1>` : `<div class="title">${esc(title)}</div>`}<div class="bar-end">${right}${new URLSearchParams(location.search).has('demo') ? '<span class="demo">Örnek veri</span>' : ''}</div></header>`
export const badge = { ai: '<span class="badge ai">Yapay zekâ yazdı</span>', unsure: '<span class="badge unsure">Kesin değil</span>', corpus: '<span class="badge">Derlem</span>' }
/** One click listener per element: on(root, { action: handler }) for data-do="action". */
export function on(root, handlers) {
  root.onclick = (e) => { const b = e.target.closest('[data-do]'); if (b && root.contains(b) && !b.disabled) handlers[b.dataset.do]?.(b, e) }
}
export function notice(text) { const n = document.getElementById('notice'); n.textContent = text; clearTimeout(notice.t); notice.t = setTimeout(() => { n.textContent = '' }, 3500) }
