// Hash routes: #/ #/calis #/calis/<kind> #/sinav/<unit> #/sozluk #/sozluk/<word> #/ilerleme #/dersler #/ders/<id> #/tekrar #/oku #/oku/<id> #/parca/<id> #/harfler #/ayarlar #/kaynaklar
const SCREENS = { '': 'home', dersler: 'lessons', ders: 'lesson', tekrar: 'review', oku: 'reader', parca: 'passage', harfler: 'letters', ayarlar: 'settings', kaynaklar: 'sources', calis: 'practice', sinav: 'exam', sozluk: 'dictionary', ilerleme: 'progress' }
export function parseRoute(hash) {
  const [name = '', ...rest] = hash.replace(/^#?\/?/, '').split('/')
  let id = rest.join('/')
  try { id = decodeURIComponent(id) } catch {}
  const screen = SCREENS[name]
  if (!screen || (screen === 'lesson' && !id)) return { screen: screen ? 'lessons' : 'home', id: null }
  if (screen === 'passage' && !id) return { screen: 'reader', id: null }
  if (screen === 'exam' && !id) return { screen: 'lessons', id: null }
  if (id && screen === 'practice') return { screen: 'drill', id }
  if (id && screen === 'dictionary') return { screen: 'entry', id }
  return { screen: screen === 'reader' && id ? 'sentence' : screen, id: id || null }
}
