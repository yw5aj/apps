// Chase-cam stills from real play, UI included. node tests/play_shots.mjs prefix q w h
import path from 'node:path'; import { launch } from './lib.mjs';
const [, , pre = 'play', q = 'high', w = 1280, h = 720] = process.argv; const touch = +w < 1000;
const g = await launch({ query: `q=${q}&auto=1&notitle=1&seed=7${touch ? '&touch=1' : ''}`, width: +w, height: +h, touch });
const snap = async (n) => { await g.page.evaluate(() => { __game.render(); }); await g.page.screenshot({ path: path.resolve(import.meta.dirname, '../shots', `${pre}_${n}.jpg`), type: 'jpeg', quality: 88 }); const i = await g.info(); console.log(n, i.calls, i.tris, i.errors.length); };
const go = (type, x, z, tod, secs, rain = 0, speed = 24) => g.page.evaluate(({ type, x, z, tod, secs, rain, speed }) => {
  const c = __game.ctx, m = c.mapq, e = m.nearestEdge(x, z), p = m.lanePose(e.edge, 1, 0, e.edge.len * 0.3); c.tod = tod; if (rain) c.sky.setWeather?.('rain', 0.1, { lock: true }), c.weather.wet = 1;
  if (c.player.vehicle) { const o = c.player.vehicle; c.player.unseat?.(); c.vehicles.remove(o); } c.traffic.clearAround?.(p.x, p.z, 25);
  __game.teleport(p.x, p.z, p.yaw); const v = c.vehicles.spawn(type, { x: p.x, z: p.z, yaw: p.yaw }); c.player.seat ? c.player.seat(v) : c.player.enter(v); __game.step(1 / 60, 5); v.autopilot = true;
  const t = c.MAP.pois[(Math.abs(x | 0) * 7 + 3) % c.MAP.pois.length], r = m.route(p.x, p.z, t.x, t.z); c.traffic.drive(v, r, { speed, mode: 'race' }); __game.step(1 / 60, secs * 60); return { in: c.player.vehicle?.type, sp: v.speed, pos: [v.pos.x | 0, v.pos.z | 0], to: t.name };
}, { type, x, z, tod, secs, rain, speed });
try {
  await g.page.evaluate(() => __game.step(1 / 60, 60)); await snap('start');
  console.log(await go('sport', -230, -500, 18.1, 7)); await snap('taizi');
  console.log(await go('van', 150, -560, 17.4, 8)); await snap('wanghai');
  console.log(await go('taxi', -300, 350, 20.5, 8, 1)); await snap('rain');
  console.log(await go('sedan', -120, 700, 7.2, 8)); await snap('morning');
  await g.page.evaluate(() => { const c = __game.ctx; c.sky.setWeather?.('clear', 0.1); c.weather.wet = 0; c.player.unseat?.(); c.tod = 19.3; const p = c.MAP.pois.find((q) => q.id === 'minghua') || c.MAP.pois[1]; __game.teleport(p.x, p.z, 1); __game.step(1 / 60, 120); }); await snap('plaza');
} finally { console.log([...new Set(g.logs)].slice(0, 6).join('\n').slice(0, 1500)); await g.close(); }
