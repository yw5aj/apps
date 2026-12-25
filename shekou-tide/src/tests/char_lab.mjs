// Close-up stills of people without the city: node tests/char_lab.mjs '[{"name":"x","who":[{"role":"achao"}],"cam":[..]}]' [w] [h]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/npm-tools/package.json')('playwright'), ROOT = path.resolve(import.meta.dirname, '..'), MIME = { '.html': 'text/html', '.js': 'text/javascript' };
import { lock } from './lib.mjs';
await lock(); const jobs = JSON.parse(process.argv[2]), width = +(process.argv[3] || 1200), height = +(process.argv[4] || 800);
const server = http.createServer((q, s) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); s.end(d); }); }); await new Promise((r) => server.listen(0, r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try { const page = await b.newPage({ viewport: { width, height } }); page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text().slice(0, 1800)); }); page.on('pageerror', (e) => console.log('pageerror', e.stack)); await page.goto(`http://127.0.0.1:${server.address().port}/tests/char_lab.html`); await page.waitForFunction(() => window.ready, null, { timeout: 120000 });
  for (const j of jobs) { const r = await page.evaluate((q) => window.lab.draw(q), j); fs.writeFileSync(path.join(ROOT, 'shots', `char_${j.name}.jpg`), Buffer.from(r.url.split(',')[1], 'base64')); console.log(j.name, r.calls, r.tris, r.lods.join()); } } finally { await b.close(); server.close(); process.exit(0); }
