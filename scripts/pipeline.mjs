// Runs the Antigravity workers, up to 10 at once, each as soon as the jobs it depends on are done.
// Start or resume it in the user's own terminal: node scripts/pipeline.mjs
// Finished jobs are kept in .agy/state.json and never repeated. A fixed job list: one fallback run per job, no loops.
// When a quota runs out, a job moves to its other model or waits for the reset that agy reports.
import { spawn, execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync, appendFileSync, mkdirSync, rmSync, readdirSync, statSync } from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
process.chdir(root)
const OPUS = 'claude-opus-5-5-high', SONNET = 'claude-sonnet-5-5-high', NEON = 'gemini-4-neon-high', NEONX = 'gemini-4-neon-xhigh', HYDRO = 'gemini-4-hydrogen-high'
const LIMIT = 10 // workers at once; each takes about 300 MB of memory
const HYDROM = 'gemini-4-hydrogen-medium', NEONM = 'gemini-4-neon-medium'
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i + 1))
// word jobs
const words = [...range(6, (i) => `glossary-${i}`), ...range(4, (i) => `sentences-${i}`)]
const file = (w) => `data/${w.replace('-', '/')}.json`
const job = (name, model, alt, must, deps = [], more = {}) => ({ name, model, alt, must, deps, ...more })
const build = ['3a-data', '3b-engine', '3c-curriculum', '3d-shell']
const reviews = ['5a-phone', '5b-tablet', '5c-content', '5d-code', '5e-learner']
const jobs = [
  job('1a-sources', NEON, SONNET, 'docs/arastirma-kaynaklar.md'),
  job('1b-orthography', NEON, SONNET, 'docs/arastirma-yazim.md'),
  job('w-pedagogy', NEON, SONNET, 'docs/arastirma-ogretim.md'),
  job('w-design', OPUS, NEON, 'docs/tasarim.md', [], { old: true }),
  job('2-plan', NEON, OPUS, 'docs/PLAN.md', ['1a-sources', '1b-orthography', 'w-pedagogy', 'w-design']),
  job('3a-data', HYDRO, SONNET, 'scripts/check.mjs', ['2-plan']),
  job('3b-engine', HYDRO, SONNET, 'tests', ['2-plan']),
  job('3c-curriculum', NEON, OPUS, 'docs/PLAN.md', ['2-plan']),
  job('3d-shell', NEON, OPUS, 'index.html', ['2-plan']),
  job('4a-lessons', NEON, SONNET, 'index.html', build),
  job('4b-reader', NEON, SONNET, 'index.html', build),
  job('4c-integrate', NEON, OPUS, 'index.html', ['4a-lessons', '4b-reader'], { check: true }),
  // Word jobs come after the app itself: they are many, and the app works without them.
  ...words.map((w) => job(`w-${w}`, HYDROM, NEONM, file(w), ['4c-integrate'], { json: true })),
  ...words.map((w) => job(`x-${w}`, NEONM, HYDRO, file(w), [`w-${w}`], { json: true })),
  job('5a-phone', NEON, SONNET, 'docs/inceleme-telefon.md', ['4c-integrate']),
  job('5b-tablet', NEON, SONNET, 'docs/inceleme-tablet.md', ['4c-integrate']),
  job('5c-content', NEONX, SONNET, 'docs/inceleme-icerik.md', ['4c-integrate']),
  job('5d-code', NEON, SONNET, 'docs/inceleme-kod.md', ['4c-integrate']),
  job('5e-learner', NEON, SONNET, 'docs/inceleme-ogrenci.md', ['4c-integrate']),
  job('6-fix', NEONX, SONNET, 'index.html', [...reviews, ...words.map((w) => `x-${w}`)], { check: true }),
  job('7-final', NEON, SONNET, 'docs/durum.md', ['6-fix'], { check: true }),
]
const pool = (m) => (m.startsWith('gemini') ? 'gemini' : 'claude')
const blocked = { gemini: 0, claude: 0 }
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
      const reset = !done && /RESOURCE_EXHAUSTED|quota reached/i.test(out.slice(-3000)) && (out.slice(-3000).match(/Resets in (?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?/) || [0, 0, 30, 0])
      if (reset) blocked[pool(model)] = Math.max(blocked[pool(model)], Date.now() + ((+reset[1] || 0) * 3600 + (+reset[2] || 0) * 60 + (+reset[3] || 0) + 60) * 1000)
      say(`${name} ${model}: ${done ? 'done' : reset ? `quota, back at ${new Date(blocked[pool(model)]).toTimeString().slice(0, 5)}` : 'FAILED'} code=${code} ${Math.round((Date.now() - t0) / 60e3)} min`)
      ok(done ? 'done' : reset ? 'quota' : 'failed')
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

const oldRun = Number(process.argv[2]) || 0 // an older run still finishing its workers; its jobs wait for it
// Spend only quota that expires anyway: .agy/budget.json gives, per pool, the time after which no new job may start.
let budget = {}
try { budget = JSON.parse(readFileSync('.agy/budget.json', 'utf8')) } catch {}
const closed = (p) => budget[p] && Math.max(Date.now(), blocked[p]) > Date.parse(budget[p])
let paused = false
const alive = () => { try { process.kill(oldRun, 0); return true } catch { return false } }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let state = {}
try { state = JSON.parse(readFileSync('.agy/state.json', 'utf8')) } catch {}
const finish = (name) => { state[name] = new Date().toISOString(); writeFileSync('.agy/state.json', JSON.stringify(state, null, 1)) }
const valid = (j) => {
  if (!existsSync(j.must)) return false
  if (!j.json) return true
  try {
    const [, kind, n] = j.must.match(/data\/(\w+)\/(\d)/), want = JSON.parse(readFileSync(`data/work/${kind === 'glossary' ? 'lemmas' : kind}-${n}.json`, 'utf8')).length
    const got = JSON.parse(readFileSync(j.must, 'utf8')).length
    if (got !== want) say(`${j.name}: ${got} of ${want} entries`)
    return got === want
  } catch (e) { say(`${j.name}: ${e.message}`); return false }
}
async function run(j) {
  if (j.old && oldRun) { while (alive()) await sleep(5e3); if (existsSync(`.agy/reports/${j.name}.md`) && valid(j)) return true }
  let model = j.model, failures = 0
  for (let waits = 0; failures < 2 && waits < 8;) {
    let other = model === j.model ? j.alt : j.model
    if (closed(pool(model))) { if (closed(pool(other))) { paused = true; return false }; [model, other] = [other, model] }
    if (closed(pool(other))) other = model
    if (blocked[pool(model)] > Date.now()) {
      if (blocked[pool(other)] <= Date.now()) model = other
      else { waits++; await sleep(Math.min(blocked[pool(model)], blocked[pool(other)]) - Date.now()); continue }
    }
    const r = await slot(async () => blocked[pool(model)] > Date.now() ? 'quota' : agy(j.name, model, `.agy/tasks/${j.name}.md`))
    if (r === 'done' && valid(j)) return true
    if (r === 'quota') waits++
    else { failures++; model = other }
  }
  return false
}
async function verify(j) {
  let c = check()
  if (!c.ok) {
    say(`${j.name}: check failed, one repair run`)
    writeFileSync('.agy/tasks/repair.md', `\`node scripts/check.mjs\` fails. Fix the cause (never weaken the check) until it passes. Output:\n\n${c.text}`)
    await run({ name: 'repair', model: NEONX, alt: SONNET, must: 'index.html' })
    c = check()
  }
  say(`check: ${c.ok ? 'ok' : 'STILL FAILING'}`)
  if (c.ok) await shots()
  return c.ok
}
rmSync('.agy/FINISHED', { force: true })
say('== run started')
if (existsSync('index.html') && !existsSync('shots')) await shots()
const problems = []
const promises = {}
for (const j of jobs) promises[j.name] = (async () => { // dependencies always stand earlier in the list
  if (state[j.name]) return true
  if ((await Promise.all(j.deps.map((d) => promises[d]))).includes(false)) return false
  const good = (await run(j)) && (!j.check || (await verify(j)))
  if (good) finish(j.name); else { problems.push(j.name); say(`${j.name}: ${paused ? 'paused, budget time is over' : 'GAVE UP'}`) }
  commit(`${j.name}${good ? '' : ' (incomplete)'}`)
  return good
})().catch((e) => { problems.push(`${j.name}: ${e.message}`); say(`${j.name}: ${e.message}`); return false })
await Promise.all(Object.values(promises))
writeFileSync('.agy/FINISHED', problems.length ? `${paused ? 'paused; ' : ''}problems: ${problems.join(', ')}` : 'ok')
say('finished')
process.exit(0)
