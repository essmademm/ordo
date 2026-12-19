// Простой локальный сервер без зависимостей: node scripts/serve.mjs [порт]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = process.cwd(), port = +process.argv[2] || 8080;
const types = {'.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json', '.webmanifest':'application/manifest+json', '.png':'image/png', '.svg':'image/svg+xml'};
http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, path.normalize(p).replace(/^(\.\.[/\\])+/, ''));
  if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); return res.end('Not found'); } res.writeHead(200, {'Content-Type':types[path.extname(f)] || 'application/octet-stream'}); res.end(d); });
}).listen(port, () => console.log(`Ordo: http://localhost:${port}`));
