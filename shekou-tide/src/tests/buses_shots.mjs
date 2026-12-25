// node tests/buses_shots.mjs name1,name2 [quality] → shots/bus_<name>.jpg   stills of the bus service with HUD, all from one browser session
import fs from 'node:fs'; import { launch } from './lib.mjs';
const [, , want = 'all', q = 'high', W = 1120, H = 630] = process.argv, g = await launch({ query: `q=${q}&auto=1&notitle=1&seed=7&norender=1`, width: +W, height: +H }), P = g.page;
await P.evaluate(() => {
  const G = window.__game, c = G.ctx; c.state.money = 88; c.state.freezeTime = true; const B = () => c.buses;
  window.T = {
    sky(tod, rain = 0) { c.tod = tod; c.sky?.setWeather?.(rain ? 'rain' : 'clear', 0.1); c.weather.rain = rain; c.weather.wet = rain; c.weather.cloud = rain ? 0.95 : 0.25; },
    at(key, dx = 3.6, dz = 0.6, turn = 0) { const s = B().net.byKey[key], C = Math.cos(s.yaw), n = Math.sin(s.yaw); G.teleport(s.x + C * dx + n * dz, s.z - n * dx + C * dz, s.yaw + turn); return s; },
    bus(no, key, sec = 5) { const L = B().lines.find((l) => l.no === no), i = L.stops.indexOf(B().net.byKey[key]), b = B().service.buses.find((b) => b.line === L); B().service.put(b, i, sec); return b; },
    until(f, secs = 40) { for (let t = 0; t < secs; t += 1 / 20) { if (f()) return true; G.step(1 / 20, 1); } return false; },
    ride(no, key, i = 0) { T.at(key); G.step(1 / 30, 2); const b = T.bus(no, key); T.until(() => b.v && b.dwell?.stage === 1 && b.v.door > 0.8); T.ok = B().board(b, i); G.step(1 / 30, 30); T.b = b; return b; },
    seat(f) { const s = B().ride.s, list = s.v.model.bus.seats.filter((q) => !B().people.taken(T.b, q) && f(q)), q = list[0]; if (!q) return false; T.b.mine = q; if (q.up) { s.ly = s.v.model.bus.upper; } B().ride.sit(q); s.home = null; G.step(1 / 30, 24); return true; },
    look(cy, cp = -0.05, view) { const s = B().ride.s; s.cy = cy; s.cp = cp; s.idle = 0; s.home = null; if (view) s.view = view; s.dist = 0; G.step(1 / 30, 20); }, go(secs) { G.step(1 / 30, Math.round(secs * 30)); },
  };
});
const S = {   // keep a session to six or so: node tests/buses_shots.mjs board,far,… medium 960 540
  board: () => { T.sky(17.3); T.at('海上世界南', 0.9, 3.4, 0); T.go(3); __game.ctx.cam.face(__game.ctx.buses.net.byKey['海上世界南'].yaw + Math.PI); T.go(1); },
  boardeve: () => { T.sky(19.6); T.at('海上世界', -1.4, -3.2, 0); T.go(3); __game.ctx.cam.face(__game.ctx.buses.net.byKey['海上世界'].yaw + 0.3); T.go(1); },
  far: () => { T.sky(17.2); const s = T.at('海上世界南', 7, 1, 0); T.bus('潮1', '海上世界南', 3); T.go(4); const b = __game.ctx.buses.service.buses.find((b) => b.v && b.line.no === '潮1'); const v = b.v, C = Math.cos(v.yaw), n = Math.sin(v.yaw); window.POSE = { x: v.pos.x + C * 9 + n * 21, z: v.pos.z - n * 9 + C * 21, y: 2.6, look: v }; void s; },
  farnight: () => { T.sky(20.7); T.at('海昌街口', 7, 1, 0); T.bus('海3', '海昌街口', 3); T.go(4); const b = __game.ctx.buses.service.buses.find((b) => b.v && b.line.no === '海3'); const v = b.v, C = Math.cos(v.yaw), n = Math.sin(v.yaw); window.POSE = { x: v.pos.x - C * 8 + n * 20, z: v.pos.z + n * 8 + C * 20, y: 2.2, look: v }; },
  hail: async () => { T.sky(18.0); const c = __game.ctx, H = c.buses.hail; c.state.money = 99; c.ui.choice = async () => 0; T.at('海岸购物中心', 6, -4, 0); T.go(2); H.order(H.names().find((n) => /海上世界广场/.test(n.name)), 'fast'); T.until(() => H.job?.st === 'here', 200); const v = H.job.v, a = v.doorPoint(2); c.player.teleport(a.x, a.z, a.yaw); T.go(0.5); c.cam.face(v.yaw + 0.5); T.go(1); },
  hailin: async () => { __game.ctx.input.tap('interact'); T.go(0.3); await new Promise((r) => setTimeout(r, 50)); T.go(20); const s = __game.ctx.buses.ride.s; if (s) { s.cy = -0.2; s.idle = 0; } T.go(1); }, hailwin: () => { const s = __game.ctx.buses.ride.s; if (s) { s.cy = -1.2; s.idle = 0; } T.go(1); }, hailout: () => { const s = __game.ctx.buses.ride.s; if (s) { s.view = 'outside'; s.cy = -0.62; s.cp = -0.02; s.idle = 0; } T.go(1); __game.ctx.player.teleport(-260, -640, 0); T.go(1); __game.ctx.player.teleport(-260, -640, 0); } ,
  gig: async () => { T.sky(17.6); const c = __game.ctx; const q = c.ui.choice; c.ui.choice = async () => 1; c.missions.start('busdriver'); T.go(0.2); await new Promise((r) => setTimeout(r, 700)); for (let i = 0; i < 5; i++) { T.go(0.6); await new Promise((r) => setTimeout(r, 60)); } T.go(6); c.input.tap('interact'); T.go(2); c.input.setVirtual('throttle', 0.7); T.go(4); c.input.setVirtual('throttle', 0); c.ui.choice = q; },
  stop: () => { T.sky(17.3); T.at('海上世界南', 5.2, 4.2, 2.4); T.bus('海3', '海上世界南', 3); T.go(9); __game.ctx.cam.face(__game.ctx.buses.net.byKey['海上世界南'].yaw + 2.55); T.go(1); },
  boardnight: () => { T.sky(20.6, 0); T.at('海昌街口', -0.4, 4.6, Math.PI); T.bus('潮1', '海昌街口', 4); T.go(9); __game.ctx.cam.face(__game.ctx.buses.net.byKey['海昌街口'].yaw + 2.7); T.go(1); },
  inside: () => { T.sky(15.5, 1); T.ride('潮1', '海上世界南'); T.seat((q) => q.window && q.x > 0 && q.z < -1 && !q.love); T.until(() => !T.b.dwell); T.go(9); T.look(0.35, -0.12); },
  aisle: () => { T.look(-0.5, -0.1); }, window: () => { T.look(1.2, -0.03, 'window'); }, outside: () => { T.look(0.9, -0.05, 'outside'); },
  deck: () => { T.sky(17.75); T.ride('海3', '海上世界'); T.seat((q) => q.up && q.window && q.z < 0 && q.z > -3); T.until(() => !T.b.dwell); T.go(9); T.look(0.35, -0.12); },
  deck2: () => { T.look(-1.2, -0.06); }, deckout: () => { T.look(0.7, 0.02, 'outside'); },
  innight: () => { T.sky(20.8); T.ride('湾2', '海上世界南'); T.seat((q) => q.window && q.x < 0 && q.z < -2); T.until(() => !T.b.dwell); T.go(8); T.look(-0.45, -0.1); },
  outnight: () => { T.look(-2.3, -0.02, 'outside'); }, inrain: () => { T.sky(16.5, 1); T.go(2); T.look(-1.0, -0.05, 'shoulder'); }, winrain: () => { T.look(-1.25, -0.02, 'window'); },
};
const names = want === 'all' ? Object.keys(S) : want.split(',');
for (const n of names) { const t0 = Date.now(); try { const r = await P.evaluate(`(${S[n].toString()})()`); void r; const info = await P.evaluate(async () => { const G = window.__game; await new Promise((r) => setTimeout(r, 30)); const f = new URLSearchParams(location.search); void f; const c = G.ctx, cam = c.camera; if (window.POSE) { const p = window.POSE; cam.position.set(p.x, p.y, p.z); cam.fov = 42; cam.updateProjectionMatrix(); cam.lookAt(p.look.pos.x, p.look.pos.y + 1.6, p.look.pos.z); cam.updateMatrixWorld(); c.vehicles.present(0); window.POSE = null; } c.pipeline.render(); c.pipeline.render(); const i = G.info(); return { calls: i.calls, tris: i.tris, err: c.errors.length, url: document.getElementById('view').toDataURL('image/jpeg', 0.9), riding: !!c.buses.riding, view: c.buses.ride.s?.view, p: cam.position.toArray().map((v) => +v.toFixed(1)) }; });
  // canvas + HUD: the canvas picture goes under the live DOM for the screenshot
  await P.evaluate((u) => { let i = document.getElementById('shotbg'); if (!i) { i = new Image(); i.id = 'shotbg'; i.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:0'; document.getElementById('view').after(i); } i.src = u; return i.decode(); }, info.url); await P.screenshot({ path: `shots/bus_${n}.jpg`, type: 'jpeg', quality: 88 }); delete info.url; console.log(n, Date.now() - t0 + 'ms', JSON.stringify(info)); } catch (e) { console.log(n, 'FAILED', String(e).slice(0, 400)); } }
console.log((await g.info()).errors.slice(0, 5)); console.log([...new Set(g.logs)].filter((l) => !/GL Driver/.test(l)).slice(0, 6).join('\n').slice(0, 1500)); await g.close();
