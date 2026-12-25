// Art tour: real chase / on-foot camera stills at many places and hours, plus draw calls and triangles.
//   node tests/tour.mjs prefix quality [filter,filter] [w] [h]      stops live in tests/tour_stops.mjs
// stop: {n, x, z, yaw?, car?:'sedan', dir?:1|-1, t?:0..1 along the edge, foot?:1, cam?:{x,y,z,yaw,pitch,fov}, tod, rain?, cloud?, js?:'code run before the picture'}
import fs from 'node:fs'; import path from 'node:path'; import { launch } from './lib.mjs'; 
const { STOPS } = await import(process.env.TOUR_STOPS || './tour_stops.mjs');   // TOUR_STOPS=./other_stops.mjs picks another list
const [, , pre = 'tour', q = 'high', filter = '', w = 1280, h = 720, extra = ''] = process.argv, want = filter ? filter.split(',') : null;
const list = STOPS.filter((s) => !want || want.some((f) => f.endsWith('*') ? s.n.startsWith(f.slice(0, -1)) : s.n === f));
const g = await launch({ query: `q=${q}&auto=1&notitle=1&seed=7${extra}`, width: +w, height: +h }); let over = 0; const LIM = { high: [450, 2.6e6], medium: [250, 9.5e5], low: [200, 5e5] }[q] || [1e9, 1e9];
try {
  await g.page.addStyleTag({ content: '#ui{display:none!important}' });
  for (const s of list) {
    const r = await g.page.evaluate((s) => {
      const c = __game.ctx, m = c.mapq, P = c.player; c.state.freezeTime = true; c.tod = s.tod ?? 15; c.wanted && (c.wanted.enabled = false); { const fx = c.scene.getObjectByName('mission-fx'); if (fx) fx.visible = !s.hide; }
      if (c.missions?.active) c.missions.active = null; const kind = s.rain ? 'rain' : s.cloud ? 'overcast' : 'clear'; c.sky.setWeather?.(kind, 0.01, { lock: true }); c.weather.wet = s.wet ?? (s.rain ? 1 : 0); c.weather.rain = s.rain || 0; c.weather.cloud = s.rain ? 1 : s.cloud ?? 0.25;
      if (P.vehicle) { const o = P.vehicle; P.unseat?.(); c.vehicles.remove(o); } if (s.at) { const a = c.landmarks.places[s.at]; s.x = a.x + Math.sin(a.yaw) * (s.back ?? 7); s.z = a.z + Math.cos(a.yaw) * (s.back ?? 7); s.yaw = a.yaw + Math.PI + (s.dyaw || 0); } let v = null, p = { x: s.x, z: s.z, yaw: s.yaw ?? 0 };
      if (s.car) { if (s.yaw === undefined) { const e = m.nearestEdge(s.x, s.z); const E = e.edge, way = (s.dir || 1) > 0 ? (E.lanesF ? 1 : -1) : (E.lanesB ? -1 : 1); p = m.lanePose(E, way, s.lane || 0, e.edge.len * (s.t ?? 0.5)); } c.traffic?.clearAround?.(p.x, p.z, 9); }
      if (s.x !== undefined) __game.teleport(p.x, p.z, p.yaw);
      if (s.car) { v = c.vehicles.spawn(s.car, { x: p.x, z: p.z, yaw: p.yaw, y: s.y, color: s.color }); P.seat(v); if (s.v) { v.vel.x = Math.sin(p.yaw) * s.v; v.vel.z = Math.cos(p.yaw) * s.v; } }
      if (s.y !== undefined && !s.car) P.pos.y = s.y;
      __game.step(1 / 60, 2); if (c.cam && !s.cam) { c.cam.snap?.(); if (s.look !== undefined && !v) c.cam.yaw = s.look; } __game.step(1 / 60, s.steps || 70); c.tod = s.tod ?? 15; let out;
      if (s.js === 'face') { const p = P.pos, y = P.yaw; s.cam = { ...s.cam, x: p.x + Math.sin(y + 0.4) * 1.5, z: p.z + Math.cos(y + 0.4) * 1.5, y: p.y + 1.5, yaw: y + 0.4 + Math.PI }; } else if (s.js) out = (0, eval)('(ctx)=>{' + s.js + '}')(c);
      if (s.rain) { c.weather.wet = 1; c.weather.rain = s.rain; }
      if (!s.cam) for (let i = 0; i < 9; i++) { __game.step(1 / 60, 1); c.characters?.flush?.(c.camera); } if (s.rain) { c.weather.wet = 1; c.weather.rain = s.rain; }
      if (s.cam) { const k = s.cam; __game.shot({ settle: 3, ...k }); for (let i = 0; i < 8; i++) { __game.step(0, 1); c.characters?.flush?.(c.camera); } const u = __game.shot({ settle: 2, ...k }); window.__u = u; } else { __game.render(); __game.step(1 / 60, 1); __game.render(); window.__u = c.dom.toDataURL('image/jpeg', 0.9); }
      const st = c.pipeline?.stats || {}; return { u: window.__u, calls: st.calls, tris: st.tris, cam: c.camera.position.toArray().map((a) => +a.toFixed(1)), pos: [P.pos.x | 0, +P.pos.y.toFixed(1), P.pos.z | 0], out };
    }, s);
    fs.writeFileSync(path.resolve(import.meta.dirname, '../shots', `${pre}_${s.n}.jpg`), Buffer.from(r.u.split(',')[1], 'base64')); const bad = r.calls > LIM[0] || r.tris > LIM[1]; over += bad;
    console.log(s.n.padEnd(18), String(r.calls).padStart(4), (r.tris / 1e6).toFixed(2) + 'M', bad ? 'OVER' : '    ', 'pos', r.pos.join(), 'cam', r.cam.join(), r.out ?? '');
  }
} finally { const i = await g.info().catch(() => null); if (i?.errors.length) console.log(i.errors.slice(0, 5).join('\n')); console.log([...new Set(g.logs)].slice(0, 6).join('\n').slice(0, 1200)); await g.close(); }
console.log(over, 'over budget of', list.length);
