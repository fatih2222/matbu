// Offline: newest file from the network when it answers in time, otherwise the saved copy.
const CACHE = 'matbu-7'
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'css/guide.css', 'css/mytext.css', 'css/trace.css', 'css/match.css', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'fonts/Amiri-Regular.ttf', 'fonts/ScheherazadeNew-Regular.ttf', 'fonts/Literata.ttf', 'js/app.js', 'js/ui/dom.js', 'js/ui/session.js', 'js/ui/learn.js', 'js/ui/read.js', 'js/ui/settings.js', 'js/ui/practice.js', 'js/ui/dictionary.js', 'js/ui/progress.js', 'js/ui/guide.js', 'js/ui/mytext.js', 'js/ui/trace.js', 'js/ui/match.js', 'js/ui/speak.js',
  'js/engine/course.js', 'js/engine/dictionary.js', 'js/engine/lines.js', 'js/engine/guide.js', 'js/engine/trace.js', 'js/engine/match.js', 'js/engine/mytext.js', 'js/engine/data.js', 'js/engine/demo.js', 'js/engine/exercises.js', 'js/engine/progress.js', 'js/engine/router.js', 'js/engine/srs.js', 'js/engine/store.js', 'js/engine/text.js',
  'data/app/letters.json', 'data/app/lessons.json', 'data/app/words.json', 'data/app/sentences.json', 'data/app/passages.json', 'data/app/report.json']
addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => skipWaiting())))
addEventListener('activate', (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith('matbu-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => clients.claim())))
addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin) return
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), saved = await cache.match(e.request, { ignoreSearch: true })
    const fresh = fetch(e.request).then((r) => { if (r.ok) cache.put(url.origin + url.pathname, r.clone()); return r })
    if (!saved) return fresh
    return Promise.race([fresh.catch(() => saved), new Promise((r) => setTimeout(() => r(saved), 2500))])
  })())
})
