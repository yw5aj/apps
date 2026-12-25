// Light launcher for the UI mock page (no WebGL, so no machine-wide render lock).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/package.json'), { chromium } = require('playwright'), ROOT = path.resolve(import.meta.dirname, '..'), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
export async function launchUI() {
  const server = http.createServer((q, s) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': MIME[path.extname(q.url.split('?')[0])] || 'application/octet-stream', 'cache-control': 'no-store' }); s.end(d); }));
  await new Promise((r) => server.listen(0, r)); const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] }), logs = [];
  async function open({ width = 1440, height = 900, touch = false, query = '', dpr = 1 } = {}) {
    const c = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, deviceScaleFactor: dpr }), page = await c.newPage(); page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/favicon/.test(m.location().url)) logs.push(m.text()); }); page.on('pageerror', (e) => logs.push('pageerror ' + e.stack));
    await page.goto(`http://127.0.0.1:${server.address().port}/tests/ui.html?nopad&${touch ? 'touch&' : ''}${query}`); await page.waitForFunction(() => window.MReady, null, { timeout: 60000 }); return page;
  }
  return { open, logs, shot: (page, name) => page.screenshot({ path: path.join(ROOT, 'shots', 'ui_' + name + '.jpg'), type: 'jpeg', quality: 82 }), close: async () => { await browser.close(); server.close(); } };
}
