// Small helpers for building screens from strings. Everything from data goes through esc().
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
export const ar = (text, cls = '') => `<span class="ar ${cls}" lang="ota" dir="rtl">${esc(text)}</span>`
/** Lesson text: [[...]] is Arabic script. */
export const rich = (s) => s.split(/(\[\[.*?\]\])/).map((p) => p.startsWith('[[') ? ar(p.slice(2, -2)) : esc(p)).join('')
const PATHS = {
  home: 'M4 11l8-7 8 7v9H4z M10 20v-6h4v6', lessons: 'M4 5h6a2 2 0 012 2v13a2 2 0 00-2-2H4z M20 5h-6a2 2 0 00-2 2v13a2 2 0 012-2h6z', review: 'M20 12a8 8 0 11-2.5-5.8 M20 4v4h-4', reader: 'M6 3h12v18H6z M9 8h6 M9 12h6 M9 16h3',
  practice: 'M4 12a8 8 0 1016 0a8 8 0 10-16 0 M8.5 12a3.5 3.5 0 107 0a3.5 3.5 0 10-7 0', dictionary: 'M11 4a7 7 0 100 14a7 7 0 000-14 M16 16l4.5 4.5', chart: 'M5 20v-7 M12 20V5 M19 20v-11',
  settings: 'M4 7h10 M18 7h2 M4 17h2 M10 17h10 M16 5v4 M8 15v4', close: 'M6 6l12 12 M18 6L6 18', back: 'M15 5l-7 7 7 7', go: 'M9 5l7 7-7 7', check: 'M5 12.5l4.5 4.5L19 7.5', cross: 'M7 7l10 10 M17 7L7 17',
}
export const icon = (name) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[name]}"/></svg>`
export const bar = (title, { left = '', right = '', h1 = true } = {}) => `<header class="bar">${left}${h1 ? `<h1>${esc(title)}</h1>` : `<div class="title">${esc(title)}</div>`}${right}${new URLSearchParams(location.search).has('demo') ? '<span class="demo">Örnek veri</span>' : ''}</header>`
export const badge = { ai: '<span class="badge ai">Yapay zekâ yazdı</span>', unsure: '<span class="badge unsure">Kesin değil</span>', corpus: '<span class="badge">Derlem</span>' }
/** One click listener per element: on(root, { action: handler }) for data-do="action". */
export function on(root, handlers) {
  root.onclick = (e) => { const b = e.target.closest('[data-do]'); if (b && root.contains(b) && !b.disabled) handlers[b.dataset.do]?.(b, e) }
}
export function notice(text) { const n = document.getElementById('notice'); n.textContent = text; clearTimeout(notice.t); notice.t = setTimeout(() => { n.textContent = '' }, 3500) }
