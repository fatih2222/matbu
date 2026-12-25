// Local server: node scripts/serve.mjs [port]
import http from 'node:http'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), port = Number(process.argv[2]) || 8766
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' }
http.createServer(async (q, s) => {
  const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = path.join(root, p === '/' ? 'index.html' : path.normalize(p))
  try { if (!f.startsWith(root + path.sep) || /[\\/]\./.test(f.slice(root.length))) throw 0; const b = await readFile(f); s.writeHead(200, { 'content-type': `${types[path.extname(f)] || 'application/octet-stream'}; charset=utf-8`, 'cache-control': 'no-cache' }); s.end(b) } catch { s.writeHead(404); s.end('Yok') }
}).listen(port, '127.0.0.1', () => console.log(`Matbu: http://localhost:${port}/`))
