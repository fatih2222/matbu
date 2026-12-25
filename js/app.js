import { loadData } from './engine/data.js'
import { createStore, KEY } from './engine/store.js'
import { demoState } from './engine/demo.js'
import { moveCards } from './engine/progress.js'
import { units } from './engine/course.js'
import { TOPICS } from './engine/guide.js'
import { parseRoute } from './engine/router.js'
import { esc, icon } from './ui/dom.js'
import * as learn from './ui/learn.js'
import * as read from './ui/read.js'
import { settings, sources } from './ui/settings.js'
import { drill, exam, practice } from './ui/practice.js'
import { dictionary, entry } from './ui/dictionary.js'
import { progress } from './ui/progress.js'
import { guide } from './ui/guide.js'
import { mytext } from './ui/mytext.js'

const root = document.getElementById('app'), tabs = document.getElementById('tabs')
const SCREENS = {
  reader: read.list, sentence: read.sentence, passage: read.passage, mytext,
  practice, drill, review: learn.review,
  topics: learn.topics, lesson: learn.lesson, exam, guide,
  dictionary, entry, progress, settings, sources,
}
const TABS = [
  ['#/', 'reader', 'Oku', ['reader', 'mytext', 'progress', 'settings', 'sources']],
  ['#/calis', 'practice', 'Çalış', ['practice', 'drill', 'review']],
  ['#/konular', 'lessons', 'Konular', ['topics', 'exam', 'guide']],
  ['#/sozluk', 'dictionary', 'Sözlük', ['dictionary', 'entry']],
]
const demo = new URLSearchParams(location.search).has('demo')
let data, store, cleanup

function applySettings() {
  const { theme, size } = store.get().settings, el = document.documentElement
  if (theme === 'auto') delete el.dataset.theme; else el.dataset.theme = theme
  el.style.setProperty('--size', size)
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(el).getPropertyValue('--paper').trim()
}
function render() {
  let { screen, id } = parseRoute(location.hash)
  if (screen === 'lesson' && !data.lesson(id)) { screen = 'topics'; id = null }
  if (screen === 'exam' && !units(data).some((u) => u.id === id)) { screen = 'topics'; id = null }
  if (screen === 'guide' && id !== 'sayi-calis' && !TOPICS.some((t) => t.id === id)) { screen = 'topics'; id = null }
  cleanup?.(); cleanup = null; root.onclick = null
  document.body.className = `${['lesson', 'sentence', 'passage'].includes(screen) ? 'focus' : ''} ${['sentence', 'passage'].includes(screen) ? 'reading' : ''}`
  tabs.innerHTML = TABS.map(([href, i, label, on]) => `<a href="${href}" ${on.includes(screen) ? 'aria-current="page"' : ''}><span class="tab-i">${icon(i)}</span><span>${label}</span></a>`).join('')
  try { cleanup = SCREENS[screen](root, { data, store, id, applySettings }) || null } catch (e) { console.error(e); fail('Bu ekran açılamadı.') }
  scrollTo(0, 0); if (document.activeElement === document.body) root.focus({ preventScroll: true })
}
/** Back from the background: the day may have changed. Only screens without half-done work. */
function refresh() {
  if (document.hidden || !['reader', 'practice', 'progress'].includes(parseRoute(location.hash).screen)) return
  const y = scrollY; render(); scrollTo(0, y)
}
function fail(title) {
  root.innerHTML = `<div class="error"><h2>${esc(title)}</h2><p>Sayfayı yenilemeyi dene. Çalışman cihazında kayıtlı, kaybolmadı.</p><button class="btn primary">Yeniden dene</button></div>`
  root.querySelector('button').onclick = () => location.reload()
}
try {
  data = await loadData()
  const n = +new URLSearchParams(location.search).get('demo')
  store = demo ? createStore(null, demoState(data, Date.now(), n > 1 ? n : 5)) : createStore(safeStorage())
  if (Object.keys(data.report.renamed || {}).some((id) => store.get().cards[`k:${id}`])) store.update((d) => moveCards(d, data.report.renamed))
  applySettings(); render()
  addEventListener('hashchange', render)
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applySettings)
  if (!demo) addEventListener('storage', (e) => { if (e.key === KEY) { store.reload(); applySettings(); refresh() } })
  document.addEventListener('visibilitychange', refresh)
} catch (e) { console.error(e); fail('Veriler yüklenemedi.') }
function safeStorage() { try { return window.localStorage } catch { return { getItem() { throw new Error('blocked') }, setItem() { throw new Error('blocked') } } } }
if (!demo) { navigator.storage?.persist?.().catch(() => {}); if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {}) }
