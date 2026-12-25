// Runs the Antigravity workers one stage after another. Start it in the user's own terminal:
//   node scripts/pipeline.mjs [first-stage]
// A fixed list of stages with at most one fallback and one repair each; it never loops.
import { spawn, execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync, appendFileSync, mkdirSync, rmSync, readdirSync, statSync } from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
process.chdir(root)
const OPUS = 'claude-opus-5-5-high', SONNET = 'claude-sonnet-5-5-high', NEON = 'gemini-4-neon-high', NEONX = 'gemini-4-neon-xhigh', HYDRO = 'gemini-4-hydrogen-high'
const LIMIT = 10 // workers at once; each takes about 300 MB of memory
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i + 1))
// job: [task file, model, fallback model, file that must exist afterwards]. Jobs of one stage run at the same time.
const stages = [
  { id: '1', jobs: [
    ...range(4, (i) => [`w-sentences-${i}`, NEONX, NEON, `data/sentences/${i}.json`]),
    ...range(6, (i) => [`w-glossary-${i}`, NEON, HYDRO, `data/glossary/${i}.json`]),
    ['w-pedagogy', NEON, HYDRO, 'docs/arastirma-ogretim.md'],
    ['w-design', OPUS, NEONX, 'docs/tasarim.md'],
  ] },
  { id: '2', needs: ['docs/arastirma-yazim.md', 'docs/arastirma-kaynaklar.md'], jobs: [
    ['2-plan', OPUS, NEONX, 'docs/PLAN.md'], ['2b-plan', NEONX, NEON, 'docs/PLAN-B.md'],
    ...range(6, (i) => [`x-glossary-${i}`, NEONX, NEON, `data/glossary/${i}.json`]),
    ...range(4, (i) => [`x-sentences-${i}`, NEON, NEONX, `data/sentences/${i}.json`]),
  ] },
  { id: '2.5', jobs: [['2c-merge', OPUS, NEONX, 'docs/PLAN.md']] },
  { id: '3', jobs: [['3a-data', NEONX, SONNET, 'scripts/check.mjs'], ['3b-engine', NEONX, SONNET, 'tests'], ['3c-curriculum', OPUS, NEONX, 'docs/PLAN.md'], ['3d-shell', OPUS, NEONX, 'index.html']] },
  { id: '4', jobs: [['4a-lessons', NEONX, SONNET, 'index.html'], ['4b-reader', SONNET, NEONX, 'index.html']] },
  { id: '4.5', check: true, shots: true, jobs: [['4c-integrate', OPUS, NEONX, 'index.html']] },
  { id: '5', jobs: [['5a-phone', NEONX, NEON, 'docs/inceleme-telefon.md'], ['5b-tablet', NEON, NEONX, 'docs/inceleme-tablet.md'], ['5c-content', SONNET, NEONX, 'docs/inceleme-icerik.md'], ['5d-code', NEONX, SONNET, 'docs/inceleme-kod.md'], ['5e-learner', NEONX, NEON, 'docs/inceleme-ogrenci.md']] },
  { id: '6', check: true, shots: true, jobs: [['6-fix', OPUS, NEONX, 'index.html']] },
  { id: '7', check: true, shots: true, jobs: [['7-final', NEONX, SONNET, 'docs/durum.md']] },
]
let running = 0
const waiting = []
const slot = async (work) => {
  if (running >= LIMIT) await new Promise((r) => waiting.push(r)); else running++
  try { return await work() } finally { const next = waiting.shift(); if (next) next(); else running-- }
}
mkdirSync('.agy/reports', { recursive: true })
const say = (s) => { const l = `${new Date().toTimeString().slice(0, 8)} ${s}`; console.log(l); appendFileSync('.agy/status.txt', l + '\n') }

function agy(name, model, task) {
  const report = `.agy/reports/${name}.md`
  rmSync(report, { force: true })
  const prompt = `Read ${task} (UTF-8) and carry it out in this workspace, following AGENTS.md. When done, write your report to ${report}. Never commit or push.`
  return new Promise((ok) => {
    const t0 = Date.now()
    let out = ''
    const c = spawn('agy', ['-p', prompt, '--model', model, '--mode', 'auto', '--settings', 'scripts/agy-worker-settings.json'], { stdio: ['ignore', 'pipe', 'pipe'] })
    const timer = setTimeout(() => { say(`${name}: 60 min limit, stopping`); spawnSync('taskkill', ['/PID', String(c.pid), '/T', '/F']) }, 60 * 60e3)
    for (const s of [c.stdout, c.stderr]) s.on('data', (d) => { out += d })
    c.on('error', (e) => { out += e.message })
    c.on('close', (code) => {
      clearTimeout(timer)
      writeFileSync(`.agy/reports/${name}.${model}.log`, out)
      const done = code === 0 && existsSync(report)
      say(`${name} ${model}: ${done ? 'done' : 'FAILED'} code=${code} ${Math.round((Date.now() - t0) / 60e3)} min`)
      ok(done)
    })
  })
}
const check = () => {
  const r = spawnSync(process.execPath, ['scripts/check.mjs'], { encoding: 'utf8', timeout: 180e3 })
  return { ok: r.status === 0, text: `${r.stdout || ''}${r.stderr || ''}`.slice(-6000) }
}
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' }
async function shots() {
  const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync)
  if (!edge) return say('shots: Edge not found')
  rmSync('shots', { recursive: true, force: true }); mkdirSync('shots')
  const server = http.createServer((q, s) => {
    const u = new URL(q.url, 'http://x')
    if (u.pathname === '/__frame') { // a real 390 px viewport: headless Edge refuses narrow windows
      s.setHeader('content-type', 'text/html')
      return s.end(`<body style="margin:0;background:#888"><iframe style="border:0;width:${+u.searchParams.get('w')}px;height:${+u.searchParams.get('h')}px" src="/index.html?demo=1${decodeURIComponent(u.searchParams.get('r')).replace(/"/g, '')}"></iframe>`)
    }
    const f = path.join(root, path.normalize(decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)))
    if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) { s.statusCode = 404; return s.end() }
    s.setHeader('content-type', types[path.extname(f)] || 'application/octet-stream'); s.end(readFileSync(f))
  }).listen(0, '127.0.0.1')
  await new Promise((r) => server.once('listening', r))
  const port = server.address().port
  let extra = []
  try { extra = JSON.parse(readFileSync('shots.json', 'utf8')) } catch {} // optional extra [name, route] pairs
  const routes = [['ana', '#/'], ['dersler', '#/dersler'], ['tekrar', '#/tekrar'], ['oku', '#/oku'], ['ayarlar', '#/ayarlar'], ...extra.filter((x) => Array.isArray(x) && /^[\w-]+$/.test(x[0]))].slice(0, 14)
  for (const [name, route] of routes) for (const [size, w, h] of [['telefon', 390, 844], ['tablet', 1200, 640]]) for (const dark of [false, true]) {
    const out = path.join(root, 'shots', `${name}-${size}-${dark ? 'koyu' : 'acik'}.png`)
    const url = `http://127.0.0.1:${port}/__frame?w=${w}&h=${h}&r=${encodeURIComponent(encodeURIComponent(route))}`
    await new Promise((r) => {
      const c = spawn(edge, ['--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${path.join(root, '.agy', 'edge')}`, `--window-size=${Math.max(w, 520)},${h + 100}`, '--virtual-time-budget=6000', ...(dark ? ['--blink-settings=preferredColorScheme=0'] : []), `--screenshot=${out}`, url], { stdio: 'ignore' })
      const t = setTimeout(() => c.kill(), 40e3); c.on('close', () => { clearTimeout(t); r() }); c.on('error', () => r())
    })
  }
  server.close()
  say(`shots: ${readdirSync('shots').length} pictures`)
}
const commit = (msg) => { // local only
  execFileSync('git', ['add', '-A']); const r = spawnSync('git', ['commit', '-qm', msg]); say(`commit: ${r.status === 0 ? msg : 'nothing new'}`)
}

// An older run of this script (its process id is the second argument) is replaced once its research is finished.
let oldRun = Number(process.argv[3]) || 0
const watchOld = oldRun && setInterval(() => {
  if (!/commit: Stage 1: sources|commit: nothing new|STOPPED/.test(readFileSync('.agy/status.txt', 'utf8'))) return
  clearInterval(watchOld)
  spawnSync('taskkill', ['/PID', String(oldRun), '/T', '/F']); say(`old run ${oldRun} replaced`); oldRun = 0
}, 2000)
rmSync('.agy/DONE', { force: true })
const from = process.argv[2] || '1'
let result = 'ok'
try {
  for (const s of stages) {
    if (Number(s.id) < Number(from)) continue
    // Files another run is still writing: wait up to an hour.
    for (let i = 0; i < 360 && (s.needs || []).some((f) => oldRun || !existsSync(f)); i++) await new Promise((r) => setTimeout(r, 10e3))
    say(`== stage ${s.id}`)
    const res = await Promise.all(s.jobs.map(([name, model, fallback, must]) => slot(async () =>
      ((await agy(name, model, `.agy/tasks/${name}.md`)) && existsSync(must)) || ((await agy(name, fallback, `.agy/tasks/${name}.md`)) && existsSync(must)))))
    if (s.check) {
      let c = check()
      if (!c.ok) {
        say('check failed, one repair run')
        writeFileSync('.agy/tasks/repair.md', `\`node scripts/check.mjs\` fails. Fix the cause (never weaken the check) until it passes. Output:\n\n${c.text}`)
        await agy(`${s.id}-repair`, NEONX, '.agy/tasks/repair.md')
        c = check()
      }
      say(`check: ${c.ok ? 'ok' : 'STILL FAILING'}`)
      if (!c.ok) { commit(`Stage ${s.id} (checks failing)`); throw new Error(`stage ${s.id}: check fails\n${c.text.slice(-1500)}`) }
    }
    if (s.shots) await shots()
    commit(`Stage ${s.id}: ${s.jobs.map((j) => j[0].slice(j[0].indexOf('-') + 1)).join(', ')}`)
    if (res.includes(false)) throw new Error(`stage ${s.id}: a worker failed twice`)
  }
} catch (e) { result = e.message; say(`STOPPED ${e.message}`) }
writeFileSync('.agy/DONE', result)
say('finished')
process.exit(0)
