// Contact sheets of the real chase camera, one still every 0.25 s, driven with real keys. node tests/feel_strip.mjs name1,name2 [q] → shots/feel_<name>.jpg
import path from 'node:path'; import fs from 'node:fs'; import { execFileSync } from 'node:child_process'; import { feel } from './feel_lib.mjs';
const SH = path.resolve(import.meta.dirname, '../shots');
// each: car, pose (expression run in the page), v0, tod, keys(t) schedule [[t, {keys}]...], secs, every
const straight = `(()=>{const m=c.mapq;let b=null;for(const e of c.MAP.edges){if(e.tunnel||e.width<12)continue;const p=e.pts,L=Math.hypot(p.at(-1)[0]-p[0][0],p.at(-1)[1]-p[0][1]);if(L/e.len>.995&&(!b||L>b.L))b={L,e}}return b.e})()`;
const K = (o) => o, S = {
  corner: { car: 'sedan', at: `m.lanePose(E,1,0,60)`, v0: 16, keys: [[0, { KeyW: 1 }], [0.5, { KeyA: 1 }], [2, { KeyW: 1 }]], secs: 4 },
  drift: { car: 'sport', at: `m.lanePose(E,1,1,60)`, v0: 18, keys: [[0, { KeyW: 1 }], [0.25, { KeyW: 1, KeyA: 1, Space: 1 }], [2.6, { KeyW: 1 }]], secs: 4 },
  reverse: { car: 'sedan', at: `m.lanePose(E,1,0,80)`, v0: 0, keys: [[0, { KeyS: 1 }], [1.6, { KeyS: 1, KeyD: 1 }], [2.8, { KeyW: 1, KeyA: 1 }], [4, { KeyW: 1 }]], secs: 5 },
  tunnel: { car: 'taxi', at: `(()=>{const T=c.MAP.tunnel,g=(q)=>Array.isArray(q)?{x:q[0],z:q[1]}:q,a=g(T.a),b=g(T.b),d=Math.atan2(b.x-a.x,b.z-a.z),w=6;return {x:a.x-Math.sin(d)*40-w*Math.cos(d),z:a.z-Math.cos(d)*40+w*Math.sin(d),yaw:d}})()`, v0: 20, keys: [[0, { KeyW: 1 }]], secs: 6 },
  jump: { car: 'sedan', at: `(()=>{const r=c.props.ramps[4];return {x:r.x-Math.sin(r.yaw)*40,z:r.z-Math.cos(r.yaw)*40,yaw:r.yaw}})()`, v0: 14, keys: [[0, { KeyW: 1, ShiftLeft: 1 }]], secs: 5 },
  crash: { car: 'sedan', at: `(()=>{const b=c.colliders;const p=m.lanePose(E,1,1,60);return p})()`, v0: 24, keys: [[0, { KeyW: 1, KeyD: 1 }]], secs: 3, every: 0.15, tod: 19.4 },
  night: { car: 'roadster', at: `m.lanePose(E,1,1,40)`, v0: 24, keys: [[0, { KeyW: 1, ShiftLeft: 1 }], [1.5, { KeyW: 1, KeyA: 1, Space: 1 }]], secs: 3, tod: 20.5 },
  bus: { car: 'bus', at: `m.lanePose(E,1,0,60)`, v0: 10, keys: [[0, { KeyW: 1 }], [0.5, { KeyD: 1, KeyW: 1 }], [2.5, { KeyA: 1, KeyW: 1 }]], secs: 4 },
  ebike: { car: 'ebike', at: `m.lanePose(E,1,1,60)`, v0: 10, keys: [[0, { KeyW: 1 }], [0.5, { KeyD: 1, KeyW: 1 }], [1.3, { KeyA: 1, KeyW: 1 }], [2.4, { KeyW: 1, KeyA: 1, Space: 1 }]], secs: 4 },
  spawn: { foot: true, keys: [[0, {}], [0.75, { KeyW: 1 }]], secs: 3 },
};
const names = (process.argv[2] || 'corner').split(','), g = await feel(`q=${process.argv[3] || 'low'}&auto=1&notitle=1&seed=7`, { width: 640, height: 360 });
if (process.env.PRE) console.log(JSON.stringify(await g.page.evaluate(fs.readFileSync(process.env.PRE, 'utf8')), null, 1));
try { for (const n of names) {
  const s = S[n]; await g.page.evaluate(({ s, straight }) => { const c = __game.ctx, m = c.mapq; const E = eval(straight); c.tod = s.tod ?? 17; F.up(); c.clock.scale = 1; if (!s.foot) { const p = eval(s.at); if (!(p.x + p.z + p.yaw < 1e9)) throw new Error('bad pose'); F.car(s.car, p.x, p.z, p.yaw, { v0: s.v0, boost: 1, clear: 60 }); c.cam.snap(); __game.step(1 / 60, 1); } F.t = 0; }, { s, straight });
  const every = s.every || 0.25, N = Math.round(s.secs / every), files = []; const info = [];
  for (let i = 0; i < N; i++) { const r = await g.page.evaluate(({ keys, every, i }) => { const c = __game.ctx, V = c.THREE.Vector3; if (i) F.step(every, () => { let k = {}; for (const [t, o] of keys) if (F.t >= t - 1e-6) k = o; const all = { KeyW: 0, KeyA: 0, KeyS: 0, KeyD: 0, Space: 0, ShiftLeft: 0 }; F.keys({ ...all, ...k }); F.t += 1 / 60; }); __game.render(); if (i === 0) __game.render(); const p = c.player.vehicle?.pos || c.player.pos, q = new V(p.x, p.y + 0.8, p.z).project(c.camera); return { u: document.getElementById('view').toDataURL('image/jpeg', 0.85), i: [+(F.t).toFixed(2), +(c.player.speed * 3.6).toFixed(0), 'arm', +(c.cam.arm ?? 1).toFixed(2), 'scr', +q.x.toFixed(2), +q.y.toFixed(2), 'fov', +c.camera.fov.toFixed(0), c.player.vehicle?.drifting ? 'DRIFT' : ''].join(' ') }; }, { keys: s.keys, every, i });
    const f = `/tmp/feel_${process.pid}_${String(i).padStart(2, '0')}.jpg`; fs.writeFileSync(f, Buffer.from(r.u.split(',')[1], 'base64')); files.push('-label', r.i, f); info.push(r.i); }
  execFileSync('montage', [...files, '-tile', '4x', '-geometry', '480x270+3+3', '-pointsize', '13', '-quality', '86', path.join(SH, `feel_${n}.jpg`)]); files.filter((f) => f.endsWith('.jpg')).forEach((f) => fs.unlinkSync(f)); console.log(n, info.join(' | '));
} } finally { console.log((await g.info()).errors.slice(0, 3).join('\n')); await g.close(); }
