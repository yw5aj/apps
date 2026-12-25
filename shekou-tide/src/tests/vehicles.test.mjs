// Vehicle physics targets and robustness. Node only: `node tests/vehicles.test.mjs`
import { createColliders } from '../js/core/colliders.js';
import { makeSim, step, collidePair, SPECS } from '../js/actors/vehiclePhysics.js';
import { H, flat, run, fwd, speed, accelTime, topSpeed, brakeDist, corner, drift } from './veh_sim.mjs';
let pass = 0, fail = 0; const f = (x) => typeof x === 'number' ? +x.toFixed(2) : x;
export const ok = (name, cond, got) => { if (cond) pass++; else fail++; console.log(`${cond ? '  ok ' : 'FAIL '} ${name}${got !== undefined ? '  → ' + JSON.stringify(got, (k, v) => f(v)) : ''}`); };
const within = (name, v, a, b) => ok(`${name} [${a}..${b}]`, v >= a && v <= b, v);
const CARS = Object.keys(SPECS).filter((k) => SPECS[k].kind === 'car');

console.log('— straight line');
within('sedan 0-100 s', accelTime('sedan'), 6.7, 7.3); within('GT 0-100 s', accelTime('sport'), 3.2, 3.6); within('sedan 60-0 m', brakeDist('sedan'), 13, 15); within('GT 60-0 m', brakeDist('sport'), 9.5, 13);
ok('GT is much faster than the van', topSpeed('sport') > topSpeed('van') * 1.6, [topSpeed('sport'), topSpeed('van')]);
{ const s = run('sedan', { v0: 15, secs: 6, drive: () => ({ brake: 1 }) }); ok('brake held → reverses', fwd(s) < -3, fwd(s)); const s2 = run('sedan', { secs: 5, drive: (t) => t < 2.5 ? { brake: 1, steer: 1 } : { throttle: 1 } }); ok('reverse with lock turns, then drives off forward', fwd(s2) > 5 && Math.abs(s2.yaw) > 0.3, [fwd(s2), s2.yaw]); }

console.log('— cornering without handbrake');
for (const k of ['sedan', 'van', 'sport', 'taxi', 'hatch']) { const c = corner(k, 50); ok(`${k} turns 90° at 50 km/h inside 20 m`, c.t90 && c.z90 < 20 && c.maxBeta < 18, c); }
{ const l = corner('sedan', 50, -1), r = corner('sedan', 50, 1); ok('left and right are mirror images', Math.abs(l.z90 - r.z90) < 0.05); }
{ const s = run('sedan', { v0: 33, secs: 5, drive: (t) => ({ throttle: 1, steer: t < 0.35 ? 1 : t < 0.7 ? -1 : 0 }) }); ok('120 km/h lane change settles by itself', Math.abs(s.w) < 0.03 && Math.abs(s.beta) < 0.02, [s.w, s.beta]); }
{ let mb = 0; run('sport', { v0: 55, secs: 6, drive: () => ({ throttle: 1, steer: 1 }), each: (s) => { mb = Math.max(mb, Math.abs(s.beta)); } }); ok('full lock at 200 km/h never spins', mb < 0.45, mb * 57); }

console.log('— drift');
for (const k of CARS) { if (k === 'bus') continue; const d = drift(k, 60, 4); ok(`${k} holds 24-46° for 3 s, exits < 0.6 s`, d.min > 24 && d.max < 46.5 && d.exitT < 0.6 && d.v1 > 35, d); }
{ const s = run('sedan', { v0: 18, secs: 8, drive: (t) => ({ throttle: 1, handbrake: t < 7, steer: t < 0.6 ? 1 : Math.sin(t * 2.2) > 0 ? 1 : -1 }) }); ok('manji: side-to-side flicks stay controlled', Math.abs(s.beta) < 0.9 && speed(s) > 8, [s.beta, speed(s)]); }
{ const s = run('sedan', { v0: 18, secs: 3, drive: (t) => ({ handbrake: true }) }); ok('handbrake in a straight line just stops', Math.abs(s.x) < 0.5 && speed(s) < 5, [s.x, speed(s)]); }
{ let yaw = 0; run('sport', { secs: 4, drive: () => ({ throttle: 1, handbrake: true, steer: 1 }), each: (s) => { yaw += Math.abs(s.w) * H; } }); ok('doughnut on the spot', yaw > 5, yaw); }

console.log('— any frame rate, no NaN');
{ const s = run('van', { secs: 40, drive: (t) => ({ throttle: Math.sin(t) > -0.5 ? 1 : 0, brake: Math.sin(t * 1.7) > 0.8 ? 1 : 0, steer: Math.sin(t * 3.1) > 0 ? 1 : -1, handbrake: Math.sin(t * 0.9) > 0.6, boost: true }) }); ok('40 s of button mashing', [s.x, s.y, s.z, s.yaw, s.w, s.pitch, s.roll, speed(s)].every(Number.isFinite) && Math.abs(s.y) < 0.3, [s.x, s.y, s.z, s.roll]); }

console.log('— ground: kerbs, ramps, hills');
{ let miny = 9, maxRoll = 0; const env = flat({ ground: (x, z) => z > 20 ? 0.15 : 0 }); const s = run('sedan', { v0: 14, secs: 4, env, drive: () => ({ throttle: 0.4 }), each: (s) => { maxRoll = Math.max(maxRoll, Math.abs(s.pitch)); } }); ok('kerb at 50: climbs, keeps speed', Math.abs(s.y - 0.15) < 0.03 && fwd(s) > 11 && maxRoll < 0.12, [s.y, fwd(s), maxRoll]); }
const ramp = (L, Hh) => (x, z) => z > 20 && z < 20 + L ? (z - 20) / L * Hh : 0;
for (const k of ['sedan', 'sport', 'van', 'ebike']) {
  let air = 0, land = 0, peak = 0, maxP = 0; const env = flat({ ground: ramp(9, 1.8), onLand: (s, v, a) => { if (a > air) { air = a; land = v; } } }); const v0 = Math.min(26, SPECS[k].vmax);
  const s = run(k, { v0, secs: 6, env, drive: () => ({ throttle: 1 }), each: (s) => { peak = Math.max(peak, s.y); if (!s.onGround) maxP = Math.max(maxP, Math.abs(s.pitch)); } });
  ok(`${k} jump: flies, lands on its wheels, drives on`, air > 0.6 && peak > 1.8 && !s.flipped && fwd(s) > 8 && Math.abs(s.pitch) < 0.1 && maxP < 0.6, { air, land, peak, maxP, v: fwd(s) });
}
{ const env = flat({ ground: (x, z) => Math.max(0, z * 0.18) }); const s = run('van', { init: { z: 30, y: 5.4 }, secs: 8, env, drive: () => ({ throttle: 1 }) }); ok('van climbs an 18 % grade and pitches with it', fwd(s) > 9 && Math.abs(s.pitch - Math.atan(0.18)) < 0.07, [fwd(s), s.pitch]); const p = run('van', { init: { z: 30, y: 5.4 }, secs: 5, env }); ok('parked on the hill it stays put', Math.abs(p.z - 30) < 0.4, p.z); }
{ const env = flat({ ground: (x, z) => z > 20 ? 1.2 : 0 }); let hitN = 0; env.onCrash = () => hitN++; const s = run('sedan', { v0: 15, secs: 3, env, drive: () => ({ throttle: 1 }) }); ok('a 1.2 m ledge is a wall, not a lift', s.y < 0.3 && s.z < 21 && hitN > 0, [s.y, s.z]); const r = run('sedan', { init: { z: s.z }, secs: 3, env, drive: () => ({ brake: 1 }) }); ok('… and you can back away', r.z < s.z - 4, r.z); }

console.log('— walls');
const wallEnv = (setup, more = {}) => { const C = createColliders(); setup(C); return flat({ colliders: C, ...more }); };
{ const env = wallEnv((C) => C.addBox(0, 60, 40, 0.15, 0)); for (const [k, v] of [['sport', 56], ['ebike', 17], ['truck', 32], ['sport', 80]]) { let mz = -9; run(k, { v0: v, secs: 3, env, drive: () => ({ throttle: 1 }), each: (s) => { mz = Math.max(mz, s.z); } }); ok(`${k} at ${Math.round(v * 3.6)} km/h does not tunnel a 0.3 m wall`, mz < 60, mz); } }
{ const env = wallEnv((C) => C.addBox(6, 200, 0.5, 400, 0)); const yaw = 0.26; const s = run('sedan', { init: { yaw }, v0: 22, secs: 4, env, drive: () => ({ throttle: 1 }) }); ok('15° scrape slides along the wall and keeps speed', fwd(s) > 19 && Math.abs(s.yaw) < 0.06, [fwd(s), s.yaw]); }
{ const env = wallEnv((C) => C.addBox(6, 200, 0.5, 400, 0)); const s = run('sedan', { init: { yaw: 0.7 }, v0: 17, secs: 4, env, drive: () => ({ throttle: 1 }) }); ok('40° hit deflects, does not stick', fwd(s) > 9, [fwd(s), s.yaw]); }
{ const env = wallEnv((C) => { C.addBox(6, 0, 0.5, 60, 0); C.addBox(-4, 20, 40, 0.5, 0); }); const s = run('suv', { init: { yaw: 0.6 }, v0: 14, secs: 12, env, drive: (t) => t < 4 ? { throttle: 1 } : t < 6.5 ? { brake: 1, steer: 1 } : { throttle: 1, steer: 1 } }); ok('gets out of a corner by reversing', speed(s) > 3 || s.z < 8, [s.x, s.z, speed(s)]); }
{ let n = 0; const env = wallEnv((C) => { for (let i = 0; i < 6; i++) { const id = C.addCircle(0, 20 + i * 6, 0.3, { tag: 'prop', breakable: true, y0: 0, h: 1, mass: 15, onHit: () => { n++; C.remove(id); } }); } }); const s = run('van', { v0: 15, secs: 4, env, drive: () => ({ throttle: 1 }) }); ok('ploughs through 6 props', n === 6 && fwd(s) > 13, [n, fwd(s)]); }

console.log('— car against car');
const duel = (ta, tb, a, b, secs = 2, da = {}, env = flat()) => { const A = makeSim(SPECS[ta], a), B = makeSim(SPECS[tb], b); A.vel.x = Math.sin(A.yaw) * a.v; A.vel.z = Math.cos(A.yaw) * a.v; B.vel.x = Math.sin(B.yaw) * (b.v || 0); B.vel.z = Math.cos(B.yaw) * (b.v || 0); A.isPlayer = true; Object.assign(A.input, da); let min = 99; for (let i = 0; i < secs / H; i++) { step(A, H, env); step(B, H, env); collidePair(A, B, env, 1.35, 1); min = Math.min(min, Math.hypot(A.x - B.x, A.z - B.z)); } return { A, B, min }; };
{ const { A, B } = duel('truck', 'sedan', { z: 0, v: 15 }, { z: 12 }, 2.5, { throttle: 1 }); ok('truck shoves a parked sedan aside', B.z > 24 && fwd(A) > 11, [B.z, fwd(A)]); }
{ const { A, B } = duel('sedan', 'sedan', { z: 0, v: 20 }, { z: 14 }, 2.5, { throttle: 1 }); ok('rear-end: both move, no overlap, no sticking', B.z - A.z > 4.4 && speed(B) + (B.z - 14) > 5 && fwd(A) > 6, [A.z, B.z, fwd(A)]); }
{ const { A, B } = duel('sport', 'sedan', { z: 0, v: 56 }, { z: 60, yaw: Math.PI, v: 56 }, 1.2); ok('head-on at 200+200 km/h does not pass through', A.z < B.z, [A.z, B.z]); }
{ const { A, B } = duel('sedan', 'taxi', { z: 0, x: 0.0, v: 25 }, { z: 14, x: 0, yaw: Math.PI / 2 }, 6, { throttle: 0.5 }); ok('T-bone: other car spun/rolled and is back on its wheels in 6 s', !B.flipped && Math.abs(B.roll) < 0.1 && (B.z > 17), [B.z, B.yaw, B.roll]); }
{ const s = makeSim(SPECS.sedan); s.roll = 3; s.flipped = true; for (let i = 0; i < 3 / H; i++) step(s, H, flat()); ok('auto-right from the roof within 3 s', !s.flipped && Math.abs(s.roll) < 0.05, s.roll); }

console.log('— sea and boats');
{ let splash = 0; const env = flat({ ground: (x, z) => z > 20 ? -8 : 0, onSplash: () => splash++ }); const s = run('sedan', { v0: 18, secs: 7, env, drive: () => ({ throttle: 1 }) }); ok('driving off the quay splashes, floats, sinks', splash === 1 && s.sinkT > 2 && s.y < -3 && Number.isFinite(s.y), [splash, s.sinkT, s.y]); }
const sea = (over = {}) => flat({ t: 0, water: (x, z) => -1.6 + 0.35 * Math.sin(x * 0.12 + z * 0.17) + 0.12 * Math.sin(z * 0.6), ...over });
for (const k of ['speedboat', 'jetski']) { let air = 0, mr = 0; const env = sea({ onLand: () => air++ }); const s = run(k, { init: { y: -1.6 }, secs: 25, env, drive: (t) => ({ throttle: 1, steer: t > 15 ? 1 : 0 }), each: (s) => { mr = Math.max(mr, Math.abs(s.roll), Math.abs(s.pitch)); } }); ok(`${k} planes, skips on swell, carves`, air > 2 && speed(s) > 12 && mr < 0.75 && Math.abs(s.y + 1.6) < 3, { skips: air, v: speed(s) * 3.6, mr }); }
{ const env = sea({ coast: (x, z) => z - 80 }); let mz = -9; const s = run('speedboat', { init: { y: -1.6, yaw: 0.5 }, v0: 24, secs: 8, env, drive: () => ({ throttle: 1 }), each: (s) => { mz = Math.max(mz, s.z); } }); ok('boat slides along the shore', mz < 81 && speed(s) > 3, [mz, speed(s)]); }
{ let mr = 0; const s = run('oldboat', { init: { y: -1.6 }, secs: 30, env: sea(), drive: () => ({ throttle: 1, steer: 0.5 }), each: (s) => { mr = Math.max(mr, Math.abs(s.roll)); } }); ok('明珠号 is slow, steady and turns', speed(s) * 3.6 > 22 && mr < 0.25 && Math.abs(s.yaw) > 0.3, [speed(s) * 3.6, mr]); }
{ const s = run('ebike', { v0: 12, secs: 1, drive: () => ({ throttle: 1, steer: 1 }) }); ok('e-bike leans into a right turn', s.roll > 0.35, s.roll); }
export const done = () => { console.log(`\n${pass} passed, ${fail} failed`); if (fail) process.exitCode = 1; };
if (process.argv[1] === import.meta.filename) done();
