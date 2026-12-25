// Offline first: one version's files are always used together. A new version is fetched in the background and starts the next time the app is opened.
// CACHE ends with a stamp of all files; `node scripts/check.mjs --stamp` renews it, otherwise the update would never reach the phone.
const CACHE = 'matbu-e8a23b1b04'
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'css/guide.css', 'css/mytext.css', 'css/trace.css', 'css/match.css', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'fonts/Amiri-Regular.ttf', 'fonts/ScheherazadeNew-Regular.ttf', 'fonts/Literata.ttf', 'js/app.js', 'js/ui/dom.js', 'js/ui/session.js', 'js/ui/learn.js', 'js/ui/read.js', 'js/ui/settings.js', 'js/ui/practice.js', 'js/ui/dictionary.js', 'js/ui/progress.js', 'js/ui/guide.js', 'js/ui/mytext.js', 'js/ui/trace.js', 'js/ui/match.js', 'js/ui/speak.js',
  'js/engine/course.js', 'js/engine/dictionary.js', 'js/engine/lines.js', 'js/engine/guide.js', 'js/engine/trace.js', 'js/engine/match.js', 'js/engine/mytext.js', 'js/engine/data.js', 'js/engine/demo.js', 'js/engine/exercises.js', 'js/engine/progress.js', 'js/engine/router.js', 'js/engine/srs.js', 'js/engine/store.js', 'js/engine/text.js',
  'data/app/letters.json', 'data/app/lessons.json', 'data/app/words.json', 'data/app/sentences.json', 'data/app/passages.json', 'data/app/report.json']
addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))))
addEventListener('activate', (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith('matbu-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => clients.claim())))
addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return
  e.respondWith(caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true })).then((saved) => saved || fetch(e.request)))
})
