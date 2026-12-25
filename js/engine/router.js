// Hash routes: #/ #/dersler #/ders/<id> #/tekrar #/oku #/oku/<id> #/parca/<id> #/harfler #/ayarlar #/kaynaklar
const SCREENS = { '': 'home', dersler: 'lessons', ders: 'lesson', tekrar: 'review', oku: 'reader', parca: 'passage', harfler: 'letters', ayarlar: 'settings', kaynaklar: 'sources' }
export function parseRoute(hash) {
  const [name = '', ...rest] = hash.replace(/^#?\/?/, '').split('/')
  let id = rest.join('/')
  try { id = decodeURIComponent(id) } catch {}
  const screen = SCREENS[name]
  if (!screen || (screen === 'lesson' && !id)) return { screen: screen ? 'lessons' : 'home', id: null }
  if (screen === 'passage' && !id) return { screen: 'reader', id: null }
  return { screen: screen === 'reader' && id ? 'sentence' : screen, id: id || null }
}
