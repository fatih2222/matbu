// The learner's progress: one JSON value in localStorage, the previous good value beside it.
export const KEY = 'matbu.progress', BACKUP = 'matbu.progress.previous', VERSION = 1

/** exams: results of the removed group tests; kept in the file, shown nowhere. */
export const empty = () => ({ app: 'matbu', version: VERSION, lessons: {}, cards: {}, read: {}, days: {}, exams: {}, lastRead: null, settings: { theme: 'auto', size: 1, hideLatin: true, goal: 20 } })
const obj = (x) => !!x && typeof x === 'object' && !Array.isArray(x)
const num = (x) => Number.isFinite(x)

/** Returns a clean state, or null when the value is not a Matbu progress file. Unknown and broken entries are dropped; old letter/lesson keys stay untouched. */
export function parseState(value) {
  let v = value
  if (typeof v === 'string') { try { v = JSON.parse(v) } catch { return null } }
  if (!obj(v) || v.app !== 'matbu' || !num(v.version) || v.version > VERSION) return null
  const s = empty()
  for (const [id, c] of Object.entries(obj(v.cards) ? v.cards : {})) if (obj(c) && [c.box, c.due, c.seen, c.wrong, c.last].every(num)) s.cards[id] = { box: Math.min(6, Math.max(0, Math.round(c.box))), due: c.due, seen: c.seen, wrong: c.wrong, last: c.last }
  for (const k of ['lessons', 'read', 'days', 'exams']) for (const [id, x] of Object.entries(obj(v[k]) ? v[k] : {})) if (num(x)) s[k][id] = x
  if (typeof v.lastRead === 'string' && v.lastRead && v.lastRead.length < 120) s.lastRead = v.lastRead
  if (obj(v.settings)) {
    if (['auto', 'light', 'dark'].includes(v.settings.theme)) s.settings.theme = v.settings.theme
    if (num(v.settings.size)) s.settings.size = Math.min(1.6, Math.max(0.8, v.settings.size))
    if (typeof v.settings.hideLatin === 'boolean') s.settings.hideLatin = v.settings.hideLatin
    if ([10, 20, 40].includes(v.settings.goal)) s.settings.goal = v.settings.goal
  }
  return s
}

/** Joins a backup into the current progress; nothing learned is lost. The more recently reviewed card wins. */
export function mergeStates(a, b) {
  const s = structuredClone(a)
  for (const [id, c] of Object.entries(b.cards)) if (!s.cards[id] || c.last > s.cards[id].last) s.cards[id] = c
  for (const k of ['lessons', 'read', 'days', 'exams']) for (const [id, x] of Object.entries(b[k])) s[k][id] = Math.max(x, s[k][id] || 0)
  s.lastRead ||= b.lastRead || null
  if (!Object.keys(a.cards).length && !Object.keys(a.read).length) s.settings = structuredClone(b.settings) // a new phone
  return s
}

/** storage: localStorage or anything with getItem/setItem; null keeps everything in memory (demo). */
export function createStore(storage, initial) {
  const listeners = new Set()
  let state = initial || null, problem = null
  const readFrom = (key) => { try { return storage?.getItem(key) || null } catch { problem = 'blocked'; return null } }
  if (!state) {
    const raw = readFrom(KEY)
    state = raw ? parseState(raw) : null
    if (raw && !state) { // never overwrite something we could not read
      try { storage.setItem(`${KEY}.unreadable`, raw) } catch {}
      state = parseState(readFrom(BACKUP)); problem = state ? 'restored' : 'unreadable'
    }
    state ||= empty()
  }
  const save = () => {
    if (!storage) return
    try {
      const old = storage.getItem(KEY)
      if (old && parseState(old)) storage.setItem(BACKUP, old)
      storage.setItem(KEY, JSON.stringify(state)); if (problem === 'full') problem = null
    } catch { if (problem !== 'blocked') problem = 'full' }
  }
  return {
    get: () => state,
    problem: () => problem, // null | 'blocked' | 'full' | 'restored' | 'unreadable'
    /** change(draft) edits a copy; the result is saved and listeners are called. */
    update(change) { const draft = structuredClone(state); change(draft); state = draft; save(); listeners.forEach((f) => f(state)) },
    subscribe(f) { listeners.add(f); return () => listeners.delete(f) },
    /** Another tab saved: take over its progress instead of overwriting it later. */
    reload() { const s = parseState(readFrom(KEY)); if (s) { state = s; listeners.forEach((f) => f(state)) } },
    exportText: () => JSON.stringify(state, null, 1),
    /** Returns true when the text was a valid backup; it is merged, never replacing newer progress. */
    importText(text) { const s = parseState(text); if (!s) return false; this.update((d) => Object.assign(d, mergeStates(d, s))); return true },
    reset() { state = empty(); save(); listeners.forEach((f) => f(state)) },
  }
}
