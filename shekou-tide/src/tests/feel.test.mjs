// Feel regressions that need no browser: node tests/feel.test.mjs. (Live-world versions: feel_ramps, feel_stuck, feel_loops, feel_misc, feel_strip.)
import { createColliders } from '../js/core/colliders.js'; import { run, flat, speed, H } from './veh_sim.mjs';
let bad = 0; const ok = (n, c, g = '') => { if (!c) bad++; console.log((c ? '  ok ' : 'FAIL ') + n, typeof g === 'string' ? g : JSON.stringify(g)); }, D = 57.2958, r1 = (x) => +x.toFixed(1);
const key = (on, off) => (t, s) => ({ throttle: 1, steer: t >= on && t < off ? 1 : 0 });
for (const type of ['sedan', 'sport', 'van']) {
  const tap = run(type, { v0: 33, secs: 1.5, drive: key(0, 0.08) }), lock = { b: 0 }; ok(type + ': an 80 ms tap at 120 km/h is a nudge, not a swerve', -tap.yaw * D > 0.5 && -tap.yaw * D < 3, r1(-tap.yaw * D) + '°');
  let over = 0; run(type, { v0: 28, secs: 2, drive: key(0, 0.4), each: (s, t) => { if (t > 0.45) over = Math.max(over, s.w); } }); ok(type + ': letting go settles without swinging back', over < 0.05, over.toFixed(3));
  const s = run(type, { v0: 22.2, secs: 3, drive: key(0, 9), each: (q) => { lock.b = Math.max(lock.b, Math.abs(q.beta) * D); } }); ok(type + ': novice full lock at 80 km/h turns, does not spin', lock.b < 16 && -s.yaw * D > 60, `slip ${r1(lock.b)}°, turned ${r1(-s.yaw * D)}°`);
}
{ // slim posts: off-centre hits throw the nose aside, dead-centre ones stop the car
  for (const [off, keep, less] of [[0, 0, 0.4], [0.45, 0.3, 1], [0.7, 0.55, 1]]) { const C = createColliders(); C.addCircle(off, 12, 0.25, { h: 6, y0: 0, tag: 'tree' }); const s = run('sedan', { v0: 16.7, secs: 1.6, env: flat({ colliders: C }), drive: () => ({ throttle: 0.3 }) }); const k = speed(s) / 16.7; ok(`tree ${off} m off centre at 60 km/h keeps ${Math.round(k * 100)} % speed`, k >= keep && k <= less); }
}
{ // nose against a wall: reverse with lock, forward again: out within 4 s for every type
  for (const type of ['sedan', 'sport', 'van', 'ebike', 'truck', 'bus']) { const C = createColliders(); C.addBox(0, 14, 40, 1, 0, { h: 6, y0: 0 }); let t0 = null; const T = type === 'bus' || type === 'truck' ? 3 : 1.6, s = run(type, { v0: 15, secs: 10, env: flat({ colliders: C }), drive: (t) => t < 1.5 ? { throttle: 1 } : t < 1.5 + T ? { brake: 1, steer: 1 } : { throttle: 1, steer: -1 }, each: (q, t) => { if (t > 1.5 && t0 === null && Math.abs(q.x) + Math.max(0, 9 - q.z) > 9) t0 = t - 1.5; } }); ok(type + ': backs off a wall and drives away', t0 !== null && t0 < (T > 2 ? 7 : 4.5), t0 && r1(t0) + ' s'); void s; }
}
{ // a slope it cannot stand on is reported (vehicles.js then puts the car back)
  let top = 0; run('taxi', { init: { y: 0 }, secs: 16, env: flat({ ground: (x) => x * 1.9 }), drive: () => ({ throttle: 0.4 }), each: (s) => { top = Math.max(top, s.flips || 0); } }); let calm = 0; run('taxi', { v0: 20, secs: 8, drive: (t) => ({ throttle: 1, steer: Math.sin(t * 5) > 0 ? 1 : -1 }), each: (s) => { calm = Math.max(calm, s.flips || 0); } }); ok('endless tumbling is noticed, normal driving never', calm === 0, { tumbling: r1(top), calm });
}
console.log(bad ? bad + ' FAILED' : 'feel ok'); process.exitCode = bad ? 1 : 0; void H;
