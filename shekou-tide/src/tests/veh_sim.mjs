// Node harness for vehicle physics experiments: flat world, optional ground function, scripted driver.
import { makeSim, step, SPECS } from '../js/actors/vehiclePhysics.js';
export const H = 1 / 120;
export const flat = (over = {}) => ({ ground: () => 0, surface: () => 'road', wet: 0, water: () => -1.6, ...over });
export function run(type, { init = {}, v0 = 0, env = flat(), secs = 10, drive, each } = {}) {
  const sim = makeSim(SPECS[type], init); sim.vel.x = Math.sin(sim.yaw) * v0; sim.vel.z = Math.cos(sim.yaw) * v0;
  const n = Math.round(secs / H); for (let i = 0; i < n; i++) { const t = i * H; if (drive) Object.assign(sim.input, { throttle: 0, brake: 0, steer: 0, handbrake: false, boost: false }, drive(t, sim) || {}); step(sim, H, env); if (each && each(sim, t + H) === false) break; }
  return sim;
}
export const fwd = (s) => s.vel.x * Math.sin(s.yaw) + s.vel.z * Math.cos(s.yaw);
export const speed = (s) => Math.hypot(s.vel.x, s.vel.z);
export function accelTime(type, kmh = 100) { let r = Infinity; run(type, { secs: 60, drive: () => ({ throttle: 1 }), each: (s, t) => { if (fwd(s) * 3.6 >= kmh) { r = t; return false; } } }); return r; }
export function topSpeed(type) { return fwd(run(type, { secs: 120, v0: SPECS[type].vmax * 0.7, drive: () => ({ throttle: 1 }) })) * 3.6; }
export function brakeDist(type, kmh = 60) { const s = run(type, { v0: kmh / 3.6, secs: 12, drive: () => ({ brake: 1 }), each: (s) => fwd(s) > 0.1 }); return s.z; }
/** full-lock turn at a held speed; reports path radius, peak slip, and the time to turn 90° */
export function corner(type, kmh, dir = 1) {
  const v = kmh / 3.6; let t90 = null, maxBeta = 0, z90 = 0, x90 = 0, minV = 1e9; const s = run(type, { v0: v, secs: 6, drive: (t, s) => ({ throttle: speed(s) < v ? 1 : 0, steer: dir }), each: (s, t) => { const h = Math.atan2(s.vel.x, s.vel.z) * -dir; maxBeta = Math.max(maxBeta, Math.abs(s.beta)); minV = Math.min(minV, speed(s)); if (h >= Math.PI / 2 - 0.02 && t90 === null) { t90 = t; z90 = s.z; x90 = Math.abs(s.x); return false; } } });
  return { t90, z90, x90, maxBeta: maxBeta * 57.3, minV: minV * 3.6 };
}
/** human-like drift: turn in, tap+hold Space, then feather the stick towards ~35° with 120 ms reaction, release and straighten */
export function drift(type, kmh = 60, holdS = 3) {
  const a = [], sp = []; let react = 0, cmd = 1, out = null, outAt = null, maxA = 0;
  const s = run(type, { v0: kmh / 3.6, secs: holdS + 3, drive: (t, s) => { react -= H; if (react <= 0) { react = 0.12; const ang = -s.beta * 57.3; cmd = ang > 40 ? 0 : ang < 33 ? 1 : 0.5; } if (t < holdS) return { throttle: 1, steer: cmd, handbrake: t > 0.1 }; return { throttle: 1, steer: 0 }; },
    each: (s, t) => { const g = -s.beta * 57.3; maxA = Math.max(maxA, g); if (t > 0.8 && t < holdS) { a.push(g); sp.push(speed(s) * 3.6); } if (t > holdS && outAt === null && Math.abs(g) < 4) outAt = t - holdS; } });
  return { min: Math.min(...a), max: Math.max(...a), v0: sp[0], v1: sp.at(-1), exitT: outAt, endV: speed(s) * 3.6, maxA, yawEnd: s.w };
}
if (process.argv[1] === import.meta.filename) {
  const f = (x, d = 1) => x == null || !isFinite(x) ? '  -' : x.toFixed(d);
  for (const k in SPECS) { const s = SPECS[k]; if (s.isBoat) { console.log(k.padEnd(10), 'top', f(topSpeed(k)), 't50', f(accelTime(k, 50))); continue; }
    const c = corner(k, 50), c2 = corner(k, 90), d = drift(k, Math.min(60, s.vmax * 3)); console.log(k.padEnd(10), '0-100', f(accelTime(k)), 'top', f(topSpeed(k), 0), '60-0', f(brakeDist(k)), '| 50: t90', f(c.t90, 2), 'R', f(c.z90), f(c.x90), 'β', f(c.maxBeta), 'vmin', f(c.minV, 0), '| 90: R', f(c2.z90), 'β', f(c2.maxBeta), '| drift', f(d.min, 0), f(d.max, 0), 'v', f(d.v0, 0), f(d.v1, 0), 'exit', f(d.exitT, 2), 'end', f(d.endV, 0)); }
}
