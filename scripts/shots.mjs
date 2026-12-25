// Takes portrait phone pictures (390x844, light and dark) of the main screens into shots/. Run: node scripts/shots.mjs [name ...]
// shots.json: [name, route, [selectors to click in order]]. Uses headless Edge and made-up progress (?demo).
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), W = 390, H = 844, AT_ONCE = 4
const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync)
if (!edge) { console.log('Edge not found'); process.exit(1) }
const only = process.argv.slice(2), list = JSON.parse(readFileSync(path.join(root, 'shots.json'), 'utf8')).filter((x) => !only.length || only.includes(x[0]))
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.png': 'image/png', '.webmanifest': 'application/manifest+json' }
const server = http.createServer((q, s) => {
  const u = new URL(q.url, 'http://x')
  if (u.pathname === '/__frame') { // headless Edge refuses narrow windows, so the phone is a frame
    const [, route, clicks = [], query = '?demo=1'] = list[+u.searchParams.get('i')]
    s.setHeader('content-type', 'text/html')
    return s.end(`<body style="margin:0"><iframe id="f" style="border:0;width:${W}px;height:${H}px" src="/index.html${query}${route}"></iframe><script>
      const clicks=${JSON.stringify(clicks)},f=document.getElementById('f');let n=0
      const go=()=>{const d=f.contentDocument;if(!d.querySelector('#app .bar'))return setTimeout(go,50);if(n>=clicks.length)return;const b=d.querySelector(clicks[n]);if(b){b.click();n++}setTimeout(go,150)};f.onload=go</script>`)
  }
  const file = path.join(root, path.normalize(decodeURIComponent(u.pathname)))
  if (!file.startsWith(root) || !existsSync(file) || statSync(file).isDirectory()) { s.statusCode = 404; return s.end() }
  s.setHeader('content-type', types[path.extname(file)] || 'application/octet-stream'); s.end(readFileSync(file))
}).listen(0, '127.0.0.1')
await new Promise((r) => server.once('listening', r))
mkdirSync(path.join(root, 'shots'), { recursive: true })
const temp = mkdtempSync(path.join(os.tmpdir(), 'matbu-shots-'))
const jobs = list.flatMap((x, i) => [false, true].map((dark) => ({ i, dark, out: path.join(root, 'shots', `${x[0]}-${dark ? 'koyu' : 'acik'}.png`) })))
let made = 0
const take = (j, slot) => new Promise((r) => {
  rmSync(j.out, { force: true })
  const c = spawn(edge, ['--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars', `--user-data-dir=${path.join(temp, String(slot))}`, `--window-size=${W < 500 ? 500 : W},${H + 100}`, '--virtual-time-budget=5000', `--blink-settings=preferredColorScheme=${j.dark ? 0 : 1}`, `--screenshot=${j.out}`, `http://127.0.0.1:${server.address().port}/__frame?i=${j.i}`], { stdio: 'ignore' })
  const t = setTimeout(() => c.kill(), 30e3); c.on('close', () => { clearTimeout(t); if (existsSync(j.out)) made++; else console.log(`failed: ${j.out}`); r() })
})
await Promise.all(Array.from({ length: AT_ONCE }, async (_, slot) => { while (jobs.length) await take(jobs.shift(), slot) }))
server.close(); rmSync(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
console.log(`${made} pictures in shots/`)
