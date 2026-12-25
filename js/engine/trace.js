// Compares a drawing with a letter. Masks are Uint8Array(size * size), 1 = ink; strokes are lists of [x, y] in 0..1. No DOM.
export const SIZE = 160
const TOLERANCE = 0.085 // of the side: about 27 px on a 320 px canvas, a fingertip

/** Connected pieces of ink, the largest first: { label, area, box: [x0, y0, x1, y1] }. Specks are ignored. */
export function pieces(mask, size = SIZE) {
  const labels = new Int16Array(mask.length), found = []
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i] || labels[i]) continue
    const label = found.length + 1, stack = [i], box = [size, size, 0, 0]; let area = 0
    labels[i] = label
    while (stack.length) {
      const p = stack.pop(), x = p % size, y = (p - x) / size
      area++; box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y)
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy, n = ny * size + nx
        if (nx >= 0 && ny >= 0 && nx < size && ny < size && mask[n] && !labels[n]) { labels[n] = label; stack.push(n) }
      }
    }
    found.push({ label, area, box })
  }
  return { labels, list: found.filter((p) => p.area >= 6).sort((a, b) => b.area - a.area) }
}
/** For every pixel the distance to the nearest ink and the index of that ink pixel (two sweeps, close enough to Euclidean). */
function nearest(mask, size) {
  const at = new Int32Array(mask.length).fill(-1), dist = new Float32Array(mask.length).fill(1e9)
  for (let i = 0; i < mask.length; i++) if (mask[i]) { at[i] = i; dist[i] = 0 }
  const look = (x, y, dx, dy) => {
    const nx = x + dx, ny = y + dy
    if (nx < 0 || ny < 0 || nx >= size || ny >= size) return
    const from = at[ny * size + nx], i = y * size + x
    if (from < 0) return
    const d = Math.hypot(x - from % size, y - Math.floor(from / size))
    if (d < dist[i]) { dist[i] = d; at[i] = from }
  }
  for (let y = 0; y < size; y++) { for (let x = 0; x < size; x++) for (const [dx, dy] of [[-1, 0], [0, -1], [-1, -1], [1, -1]]) look(x, y, dx, dy); for (let x = size - 1; x >= 0; x--) look(x, y, 1, 0) }
  for (let y = size - 1; y >= 0; y--) { for (let x = size - 1; x >= 0; x--) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) look(x, y, dx, dy); for (let x = 0; x < size; x++) look(x, y, -1, 0) }
  return { at, dist }
}

/**
 * { result: 'empty' | 'good' | 'almost' | 'again', covered, outside, missedMarks: [{ above, several }], missedSide, missed: mask }
 * covered: share of the main strokes' outline that was traced (outline, so thin tails count as much as thick bodies); outside: share of the drawing that is off the letter.
 * A small separate piece (a dot, a hemze) counts as drawn only when enough was drawn nearer to it than to the rest.
 */
export function compare(model, drawn, size = SIZE) {
  const t = TOLERANCE * size, { labels, list } = pieces(model, size), toModel = nearest(model, size), own = new Map(), none = new Uint8Array(model.length)
  let ink = 0, off = 0
  for (let i = 0; i < drawn.length; i++) {
    if (!drawn[i]) continue
    ink++
    if (toModel.dist[i] > t) { off++; continue }
    const l = labels[toModel.at[i]]
    if (!own.has(l)) own.set(l, new Uint8Array(model.length))
    own.get(l)[i] = 1
  }
  if (ink < 8 || !list.length) return { result: 'empty', covered: 0, outside: 0, missedMarks: [], missedSide: null, missed: none }
  const missed = none, big = list[0], extent = (p) => Math.max(p.box[2] - p.box[0], p.box[3] - p.box[1])
  const isMark = (p) => p !== big && p.area < big.area * 0.75 && extent(p) < extent(big) * 0.8
  const edge = (i) => { const x = i % size; return !x || x === size - 1 || !model[i - 1] || !model[i + 1] || !model[i - size] || !model[i + size] }
  let all = 0, hit = 0, mx = 0, my = 0, n = 0
  const missedMarks = []
  for (const p of list) {
    const mine = own.get(p.label), near = mine && nearest(mine, size)
    if (isMark(p)) {
      // the main stroke's own line can brush a close dot, so a few pixels are not enough
      if (mine && mine.reduce((a, b) => a + b, 0) >= Math.max(8, p.area * 0.3)) continue
      missedMarks.push({ above: (p.box[1] + p.box[3]) < (big.box[1] + big.box[3]), several: p.box[2] - p.box[0] > 1.5 * (p.box[3] - p.box[1]) })
      for (let i = 0; i < model.length; i++) if (labels[i] === p.label) missed[i] = 1
      continue
    }
    for (let i = 0; i < model.length; i++) {
      if (labels[i] !== p.label) continue
      const e = edge(i)
      if (e) all++
      if (near && near.dist[i] <= t) { if (e) hit++ } else { missed[i] = 1; n++; mx += i % size; my += Math.floor(i / size) }
    }
  }
  const covered = hit / all, outside = off / ink, main = list.filter((p) => !isMark(p)), box = [0, 1].map((k) => Math.min(...main.map((p) => p.box[k]))).concat([2, 3].map((k) => Math.max(...main.map((p) => p.box[k]))))
  let missedSide = null
  if (covered < 0.88 && n) {
    const w = box[2] - box[0] || 1, h = box[3] - box[1] || 1, x = (mx / n - box[0]) / w - 0.5, y = (my / n - box[1]) / h - 0.5
    if (Math.max(Math.abs(x) * w, Math.abs(y) * h) > 0.12 * Math.max(w, h)) missedSide = Math.abs(x) * w >= Math.abs(y) * h ? (x < 0 ? 'left' : 'right') : y < 0 ? 'top' : 'bottom'
  }
  const result = covered < 0.55 || outside > 0.4 ? 'again' : covered >= 0.88 && outside <= 0.2 && !missedMarks.length ? 'good' : 'almost'
  return { result, covered, outside, missedMarks, missedSide, missed }
}

/** The strokes as a mask, `width` is the pen in 0..1. */
export function paint(strokes, width = 0.05, size = SIZE) {
  const mask = new Uint8Array(size * size), r = width * size / 2
  const dab = (x, y) => { for (let j = Math.max(0, Math.floor(y - r)); j <= Math.min(size - 1, y + r); j++) for (let i = Math.max(0, Math.floor(x - r)); i <= Math.min(size - 1, x + r); i++) if (Math.hypot(i - x, j - y) <= r) mask[j * size + i] = 1 }
  for (const s of strokes) s.forEach(([x, y], k) => {
    const [px, py] = s[k - 1] || [x, y], steps = Math.max(1, Math.ceil(Math.hypot(x - px, y - py) * size))
    for (let n = 0; n <= steps; n++) dab((px + (x - px) * n / steps) * size, (py + (y - py) * n / steps) * size)
  })
  return mask
}
/** From memory nobody hits the exact place and size: try the drawing as it is, fitted to the whole letter and to its main stroke. */
export function compareFreely(model, strokes, width = 0.05, size = SIZE) {
  const tries = [strokes], points = strokes.flat(), { list } = pieces(model, size)
  if (points.length > 1 && list.length) {
    const span = (k) => { const v = points.map((p) => p[k]); return [Math.min(...v), Math.max(...v)] }, [x0, x1] = span(0), [y0, y1] = span(1)
    const whole = [0, 1].map((k) => Math.min(...list.map((p) => p.box[k]))).concat([2, 3].map((k) => Math.max(...list.map((p) => p.box[k]))))
    for (const b of [whole, list[0].box]) {
      const [a, c, d, e] = b.map((v) => v / size), scale = Math.max(d - a, e - c) / Math.max(x1 - x0, y1 - y0, 0.01)
      if (scale > 0.4 && scale < 2.5) tries.push(strokes.map((s) => s.map(([x, y]) => [(a + d) / 2 + (x - (x0 + x1) / 2) * scale, (c + e) / 2 + (y - (y0 + y1) / 2) * scale])))
    }
  }
  const rank = { good: 3, almost: 2, again: 1, empty: 0 }
  return tries.map((s) => compare(model, paint(s, width, size), size)).sort((a, b) => rank[b.result] - rank[a.result] || b.covered - b.outside - a.covered + a.outside)[0]
}

/** One or two short sentences. mark: what the small pieces of this letter are called; null for a word. */
export function feedback(r, mark = 'nokta') {
  if (r.result === 'empty') return 'Önce harfi parmağınla çiz.'
  if (r.result === 'good') return 'Güzel, harf tamam.'
  const parts = [], side = { left: 'Sol', right: 'Sağ', top: 'Üst', bottom: 'Alt' }[r.missedSide]
  if (r.missedMarks.length) parts.push(mark === null ? 'Kelimenin bir parçası eksik kaldı.' : mark !== 'nokta' ? `Eksik kalan: ${mark}.` : `${r.missedMarks[0].above ? 'Üstteki' : 'Alttaki'} ${r.missedMarks.length > 1 || r.missedMarks[0].several ? 'noktalar' : 'nokta'} eksik kaldı.`)
  if (r.covered < 0.88 && !(mark === null && r.missedMarks.length)) parts.push(side ? `${side} taraf eksik kaldı.` : 'Çizginin bir bölümü eksik kaldı.')
  if (r.outside > 0.2) parts.push('Çizgi harfin dışına taştı.')
  return `${r.result === 'almost' ? 'Az kaldı. ' : ''}${parts.join(' ')}`
}
