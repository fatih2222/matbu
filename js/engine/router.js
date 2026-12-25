// Hash routes: #/ #/oku #/oku/<id> #/parca/<id> #/metnim #/calis #/calis/<kind> #/tekrar #/konular #/ders/<id> #/sinav/<unit> #/rehber/<topic> #/sozluk #/sozluk/<word> #/ilerleme #/ayarlar #/kaynaklar
// Old routes (#/harfler, #/ciz, #/eslestir, #/dersler, #/calis/harf) land on a sensible screen.
const SCREENS = {
  '': 'reader', oku: 'reader', parca: 'passage', metnim: 'mytext',
  calis: 'practice', tekrar: 'review', ciz: 'practice', eslestir: 'practice',
  konular: 'topics', dersler: 'topics', harfler: 'topics', ders: 'lesson', sinav: 'exam', rehber: 'guide',
  sozluk: 'dictionary', ilerleme: 'progress', ayarlar: 'settings', kaynaklar: 'sources',
}
export function parseRoute(hash) {
  const [name = '', ...rest] = hash.replace(/^#?\/?/, '').split('/')
  let id = rest.join('/')
  try { id = decodeURIComponent(id) } catch {}
  const screen = SCREENS[name]
  if (!screen) return { screen: 'reader', id: null }
  if (screen === 'lesson' && !id) return { screen: 'topics', id: null }
  if (screen === 'exam' && !id) return { screen: 'topics', id: null }
  if (screen === 'guide' && !id) return { screen: 'topics', id: null }
  if (screen === 'guide' && id === 'sayi-calis') return { screen: 'drill', id: 'rakam' }
  if (screen === 'passage' && !id) return { screen: 'reader', id: null }
  if (name === 'ciz' || name === 'harfler') return { screen, id: null }
  if (id && screen === 'practice') return id === 'harf' ? { screen: 'practice', id: null } : { screen: 'drill', id }
  if (id && screen === 'dictionary') return { screen: 'entry', id }
  return { screen: screen === 'reader' && id ? 'sentence' : screen, id: id || null }
}
