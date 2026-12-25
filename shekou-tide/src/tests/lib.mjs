// Test launcher: static server + one headless Chromium, behind a machine-wide lock (2 cores, no GPU).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
let chromium; try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { ({ chromium } = createRequire('/opt/npm-tools/package.json')('playwright')); }
const ROOT = path.resolve(process.env.GAME_ROOT || path.resolve(import.meta.dirname, '..')), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const SLOTS = 2;
export async function lock() {
  if (process.env.SHEKOU_SLOT) return () => {};                       // tests/with_slot.mjs holds one slot for a whole series
  // first come, first served: a ticket per waiting process, dead ones are skipped
  const Q = '/tmp/shekou-gl-queue', me = `${String(Date.now()).padStart(15, '0')}-${process.pid}`, drop = () => { try { fs.unlinkSync(`${Q}/${me}`); } catch {} }; try { fs.mkdirSync(Q, { recursive: true }); fs.writeFileSync(`${Q}/${me}`, ''); } catch {} process.on('exit', drop);
  const myTurn = () => { try { for (const t of fs.readdirSync(Q).sort()) { if (t === me) return true; try { process.kill(+t.split('-')[1], 0); return false; } catch { try { fs.unlinkSync(`${Q}/${t}`); } catch {} } } } catch {} return true; };
  for (;;) {
    if (myTurn()) for (let i = 0; i < SLOTS; i++) { const f = `/tmp/shekou-gl-${i}.lock`; try { fs.writeFileSync(f, String(process.pid), { flag: 'wx' }); const un = () => { try { fs.unlinkSync(f); } catch {} }; process.on('exit', un); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1)); drop(); return un; }
      catch { try { const pid = +fs.readFileSync(f, 'utf8'); try { process.kill(pid, 0); } catch { fs.unlinkSync(f); } } catch {} } }
    await new Promise((r) => setTimeout(r, 1500));
  }
}
export async function launch({ query = 'q=low&auto=1&notitle=1&seed=1', width = 960, height = 540, touch = false, timeout = 240000, dpr = 1, init = null, wait = true } = {}) {
  const unlock = await lock();
  const server = http.createServer((q, s) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(p, (e, d) => { if (e) { s.writeHead(404); s.end(); } else { s.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); s.end(d); } }); });
  await new Promise((r) => server.listen(0, r)); const url = `http://127.0.0.1:${server.address().port}/index.html?${query}`;
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch, deviceScaleFactor: dpr }); if (init) await page.addInitScript(init); page.setDefaultTimeout(timeout);
  const logs = []; page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) logs.push(`${m.type()}: ${m.text()}`); }); page.on('pageerror', (e) => logs.push('pageerror: ' + e.stack));
  await page.goto(url); if (wait) await page.waitForFunction(() => window.__game?.ready, null, { timeout });
  const close = async () => { await browser.close(); server.close(); unlock(); };
  /** save a posed still, e.g. shot('name',{x,y,z,yaw,pitch,tod}) → shots/name.jpg */
  const shot = async (name, pose = {}) => { const u = await page.evaluate((p) => window.__game.shot(p), pose); const f = path.join(ROOT, 'shots', name + '.jpg'); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); return f; };
  return { page, browser, url, logs, shot, close, info: () => page.evaluate(() => window.__game.info()) };
}
// CLI: node tests/lib.mjs name '{"x":0,"z":0,"y":3,"yaw":0}' 'q=high&auto=1&notitle=1'
if (process.argv[1] === import.meta.filename) {
  const [, , name = 'shot', pose = '{}', query] = process.argv; const g = await launch(query ? { query } : {});
  const list = JSON.parse(pose); for (const [i, p] of (Array.isArray(list) ? list : [list]).entries()) console.log(await g.shot(Array.isArray(list) ? `${name}_${i}` : name, p));
  console.log(JSON.stringify(await g.info(), null, 1)); if (g.logs.length) console.log(g.logs.slice(0, 20).join('\n')); await g.close();
}
