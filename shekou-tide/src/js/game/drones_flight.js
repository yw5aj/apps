// DRONES · flight model. Pure maths: no three.js, no DOM, so the feel can be measured in node (tests/drones.test.mjs).
//
// A camera drone with a parcel under it, tuned for fun first: the stick asks for a ground speed, the machine leans to get there, and it leans
// back to stop. Tilt is the real cause of motion (a = g·tan tilt), so what you see is what pushes you. Let go and it brakes and parks itself.
//   s = makeDrone({x,y,z,yaw})      stepDrone(s, input, h, env)      input {x right, y forward, up, aim (heading wanted), boost, pace 0..1 + paceX/paceZ (fly in the frame of something that moves)}
//   env = { floor(x,y,z,out) → out {y, vx, vz, ref}, contacts(x,y,z,r,out) → [{nx,ny,nz,depth}], wind {x,z}, tick? }
//   p = makeParcel(s)               stepParcel(p, s, h, env)          a weight on a two-metre line
import { clamp, damp, wrapPi } from '../core/util.js';

export const G = 9.81;
export const FLY = {
  speed: 14.5, back: 10.5, side: 11.5, sport: 25, up: 6.2, upSport: 8.5, down: 5.6, dive: 11.5,          // m/s asked for at full stick
  tilt: 0.66, tiltSport: 0.8, tiltBrake: 0.76,                                              // rad: how far it may lean
  answer: 2.7, brake: 2.5, park: 1.35, parkFrom: 1.1,                                      // 1/s: how eagerly speed error becomes lean
  lean: 11.5, leanDamp: 0.78, turn: 9.5, drag: 0.17, lift: 5.2, holdY: 2.4,
  trim: 1.1,                                                                                // 1/s: how fast the autopilot learns the wind; gusts beat it for a moment
  radius: 0.62, half: 0.26, leg: 0.3, cushion: 2.4, bounce: 0.34,
  range: 260, sportDrain: 1.9, liftDrain: 0.5,                                               // seconds of hover in a full battery
  ceiling: 178, soft: 150,
};
const K = { x: 0, z: 0 }, F = { y: 0, vx: 0, vz: 0, ref: null };

export function makeDrone(o = {}) {
  return { x: o.x || 0, y: o.y || 0, z: o.z || 0, vx: 0, vy: 0, vz: 0, yaw: o.yaw || 0, yawV: 0, pitch: 0, roll: 0, pitchV: 0, rollV: 0, hold: null, holdY: null, estX: 0, estZ: 0,
    landed: o.landed !== false, spin: 0, battery: 1, load: 0, agl: 0, floor: 0, floorRef: null, bump: 0, bumps: 0, touch: 0, hitT: 9, airT: 0, tx: 0, tz: 0, speed: 0, cushion: 0, blocked: false };
}

export function stepDrone(s, I, h, env) {
  const T = FLY, W = env.wind || K, sp = Math.hypot(s.vx, s.vz), flat = s.battery <= 0; s.speed = sp; s.bump = 0; s.touch = 0; s.hitT += h;
  // ---- the ground, a roof, a deck or a bus below
  env.floor(s.x, s.y, s.z, F); s.floor = F.y; s.floorRef = F.ref; s.agl = s.y - T.leg - F.y;
  let up = flat ? -0.55 : clamp(I.up || 0, -1, 1), mx = I.x || 0, my = I.y || 0; const m = Math.hypot(mx, my); if (m > 1) { mx /= m; my /= m; }
  if (s.landed) {
    s.x += F.vx * h; s.z += F.vz * h; s.y = F.y + T.leg; s.vx = F.vx; s.vy = 0; s.vz = F.vz; s.airT = 0; s.hold = null; s.holdY = null;
    s.pitch = damp(s.pitch, 0, 12, h); s.roll = damp(s.roll, 0, 12, h); s.pitchV = s.rollV = 0; const go = up > 0.15 && !flat;
    s.spin = clamp(s.spin + h * (go ? 2.6 : s.spin > 0.32 ? -1.3 : I.arm ? 0.6 : -0.35), I.arm ? Math.min(s.spin, 0.32) : 0, 1); if (go && s.spin >= 0.95) { s.landed = false; s.vy = 1.4; } turn(s, I.aim, h, 0.15); s.battery = clamp(s.battery - h * 0.1 / T.range); return s;
  }
  s.airT += h; s.spin = damp(s.spin, 1, 4, h);
  // ---- horizontal: wanted speed → wanted push → lean → push
  const a = Number.isFinite(I.aim) ? I.aim : s.yaw, sn = Math.sin(a), cs = Math.cos(a), sport = I.boost && m > 0.2 && !flat, heavy = 1 - 0.1 * s.load, ease = 1 - 0.16 * s.load;
  let wx, wz, k, lim = (sport ? T.tiltSport : T.tilt) * ease;
  if (m > 0.04) {
    const fwd = my > 0 ? (sport ? T.sport : T.speed) : (sport ? T.back * 1.4 : T.back), side = sport ? T.side * 1.5 : T.side, f = my * fwd * heavy, r = mx * side * heavy; wx = sn * f - cs * r; wz = cs * f + sn * r; s.hold = null;
    k = T.answer; const with_ = (wx * s.vx + wz * s.vz), want = Math.hypot(wx, wz); if (with_ < 0 || want < sp - 1) { k = T.brake; lim = Math.max(lim, T.tiltBrake * ease); }
  } else {
    if (!s.hold && sp < T.parkFrom) s.hold = { x: s.x + s.vx * 0.32, z: s.z + s.vz * 0.32 }; k = T.brake; lim = Math.max(lim, T.tiltBrake * ease); wx = wz = 0;
    if (s.hold) { const dx = s.hold.x - s.x, dz = s.hold.z - s.z, d = Math.hypot(dx, dz); if (d > 6) s.hold = null; else { const q = Math.min(2.4, d * T.park) / (d || 1); wx = dx * q; wz = dz * q; k = T.brake + 0.7; } }
  }
  s.estX = damp(s.estX, W.x, T.trim, h); s.estZ = damp(s.estZ, W.z, T.trim, h);
  // off a moving roof the air belongs to the city again, near it the drone keeps pace by itself: matching a bus is hard enough
  let near = s.floorRef && s.agl < 7 ? clamp(1.4 - s.agl / 5) : 0, rx = F.vx, rz = F.vz; if (I.pace > near) { near = I.pace; rx = I.paceX; rz = I.paceZ; } if (near > 0 && (rx || rz)) { wx += rx * near; wz += rz * near; if (s.hold) { s.hold.x += rx * near * h; s.hold.z += rz * near * h; } else if (m <= 0.04 && Math.hypot(s.vx - rx, s.vz - rz) < T.parkFrom) s.hold = { x: s.x, z: s.z }; }
  let ax = k * (wx - s.vx) + T.drag * (s.vx - s.estX), az = k * (wz - s.vz) + T.drag * (s.vz - s.estZ); const A = Math.hypot(ax, az), top = G * Math.tan(lim); if (A > top) { ax *= top / A; az *= top / A; }
  turn(s, a, h, 1); const ys = Math.sin(s.yaw), yc = Math.cos(s.yaw), af = ax * ys + az * yc, ar = -ax * yc + az * ys;
  const gust = s.cushion * 0.03 * Math.sin(s.airT * 13.7), wantP = Math.atan(af / G) + gust, wantR = Math.atan(ar / G) + s.cushion * 0.025 * Math.sin(s.airT * 11.1 + 2);
  const w = T.lean * (0.9 + 0.1 * heavy); s.pitchV += (w * w * (wantP - s.pitch) - 2 * T.leanDamp * w * s.pitchV) * h; s.pitch += s.pitchV * h; s.rollV += (w * w * (wantR - s.roll) - 2 * T.leanDamp * w * s.rollV) * h; s.roll += s.rollV * h;
  s.pitch = clamp(s.pitch, -1.2, 1.2); s.roll = clamp(s.roll, -1.2, 1.2); const pf = G * Math.tan(clamp(s.pitch, -1, 1)), pr = G * Math.tan(clamp(s.roll, -1, 1));
  s.tx = ys * pf - yc * pr; s.tz = yc * pf + ys * pr; s.vx += (s.tx - T.drag * (s.vx - W.x)) * h; s.vz += (s.tz - T.drag * (s.vz - W.z)) * h;
  // ---- vertical: the stick asks for climb, letting go keeps the height
  let vy; if (Math.abs(up) > 0.04) { vy = up > 0 ? up * (sport ? T.upSport : T.up) * heavy : up * (sport ? T.dive : T.down); s.holdY = null; } else { if (s.holdY === null && Math.abs(s.vy) < 1.2) s.holdY = s.y + s.vy * 0.2; vy = s.holdY === null ? 0 : clamp((s.holdY - s.y) * T.holdY, -2.5, 2.5); }
  if (s.y > T.soft) { const q = clamp((T.ceiling - s.y) / (T.ceiling - T.soft)); vy = Math.min(vy, T.up * q - (q <= 0 ? 1.5 : 0)); if (s.holdY > T.ceiling - 1) s.holdY = T.ceiling - 1; }
  // ground effect: a soft pillow in the last two metres that slows a fast descent and rocks the frame a little
  const agl = Math.max(0, s.agl); s.cushion = agl < T.cushion ? (1 - agl / T.cushion) ** 2 : 0; const room = s.load ? Math.max(0, agl - LINE.length) : agl; if (vy < 0) vy = Math.max(vy, -(0.62 + room * 1.5));   // the parcel is lower than the drone: slow down for whichever arrives first
  const acc = clamp(T.lift * (vy - s.vy) + s.cushion * Math.max(0, -s.vy) * 3.2, s.load ? -6 : -10, s.load ? 10 : 13); s.vy += acc * h;
  // ---- move, then settle the argument with the walls
  s.x += s.vx * h; s.y += s.vy * h; s.z += s.vz * h; s.blocked = false;
  const L = env.contacts ? env.contacts(s.x, s.y, s.z, T.radius) : null; if (L) for (const c of L) {
    s.x += c.nx * c.depth; s.y += c.ny * c.depth; s.z += c.nz * c.depth; const vn = s.vx * c.nx + s.vy * c.ny + s.vz * c.nz; if (vn < 0) { const j = -vn * (1 + (vn < -1.2 ? T.bounce : 0)); s.vx += c.nx * j; s.vy += c.ny * j; s.vz += c.nz * j; hurt(s, -vn, c); } s.blocked = true; s.hold = null; if (Math.abs(c.ny) > 0.5) s.holdY = null;
  }
  env.floor(s.x, s.y, s.z, F); if (s.y - T.leg <= F.y) {
    const vn = -s.vy; s.y = F.y + T.leg; s.touch = Math.max(0.01, vn); const slide = Math.hypot(s.vx - F.vx, s.vz - F.vz);
    if (vn > 3.6) { s.vy = vn * T.bounce; hurt(s, vn, { nx: 0, ny: 1, nz: 0 }); } else { s.vy = 0; const f = Math.exp(-5 * h); s.vx = F.vx + (s.vx - F.vx) * f; s.vz = F.vz + (s.vz - F.vz) * f; if (up <= 0.04 && slide < 2.6 && m < 0.35) { s.landed = true; s.floorRef = F.ref; } }
  }
  s.battery = clamp(s.battery - h * (0.8 + 0.012 * sp + (sport ? T.sportDrain : 0) + Math.max(0, s.vy) / T.up * T.liftDrain + s.load * 0.18) / T.range); return s;
}
function turn(s, aim, h, k) { if (!Number.isFinite(aim)) return; const w = FLY.turn * k, d = wrapPi(aim - s.yaw); s.yawV += (w * w * d - 1.9 * w * s.yawV) * h; s.yaw = wrapPi(s.yaw + s.yawV * h); }
/** A knock: the frame is thrown about and the pilot has to wait for it to catch itself. */
function hurt(s, v, c) { if (v < 1.2) return; s.bump = Math.max(s.bump, v); if (s.hitT > 0.25) { s.bumps++; const q = Math.min(1, v / 14); s.pitchV += (c.nx * Math.sin(s.yaw) + c.nz * Math.cos(s.yaw)) * 7 * q; s.rollV += (-c.nx * Math.cos(s.yaw) + c.nz * Math.sin(s.yaw)) * 7 * q; s.yawV += (Math.sin(s.airT * 91) > 0 ? 1 : -1) * 3 * q; } s.hitT = 0; }

// ─────────────────────────────── the parcel on its line ───────────────────────────────
export const LINE = { length: 1.9, drop: 0.24, mass: 0.13, drag: 0.21, calm: 2.3, half: 0.21, radius: 0.24 };
export function makeParcel(s, length = LINE.length) { return { x: s.x, y: s.y - LINE.drop - length, z: s.z, vx: s.vx, vy: 0, vz: s.vz, length, swing: 0, taut: true, ground: false, still: 0, hit: 0, slosh: 0, floorRef: null, dx: 0, dz: 0 }; }
const Q = { y: 0, vx: 0, vz: 0, ref: null };
export function stepParcel(p, s, h, env) {
  const W = env.wind || K, ox = s.x, oy = s.y - LINE.drop, oz = s.z; p.hit = 0;
  p.vy -= G * h; const d0 = LINE.drag * h; p.vx -= (p.vx - W.x * 0.6) * d0; p.vz -= (p.vz - W.z * 0.6) * d0; p.vy -= p.vy * d0 * 0.4; const cx = LINE.calm * h; p.vx += (s.vx - p.vx) * cx; p.vz += (s.vz - p.vz) * cx;
  p.x += p.vx * h; p.y += p.vy * h; p.z += p.vz * h;
  let dx = p.x - ox, dy = p.y - oy, dz = p.z - oz, d = Math.hypot(dx, dy, dz) || 1e-6; p.taut = d >= p.length;
  if (p.taut) { dx /= d; dy /= d; dz /= d; p.x = ox + dx * p.length; p.y = oy + dy * p.length; p.z = oz + dz * p.length; const rel = (p.vx - s.vx) * dx + (p.vy - s.vy) * dy + (p.vz - s.vz) * dz; if (rel > 0) { p.vx -= rel * dx; p.vy -= rel * dy; p.vz -= rel * dz; if (!s.landed) { const j = Math.min(1.2, rel) * LINE.mass; s.vx += j * dx; s.vz += j * dz; s.vy += j * dy * 0.25; } } }
  p.ground = false; const L = env.contacts ? env.contacts(p.x, p.y, p.z, LINE.radius, true) : null; if (L) for (const c of L) { p.x += c.nx * c.depth; p.y += c.ny * c.depth; p.z += c.nz * c.depth; const vn = p.vx * c.nx + p.vy * c.ny + p.vz * c.nz; if (vn < 0) { p.vx -= vn * 1.35 * c.nx; p.vy -= vn * 1.35 * c.ny; p.vz -= vn * 1.35 * c.nz; p.hit = Math.max(p.hit, -vn); } }
  env.floor(p.x, p.y + 0.25, p.z, Q); p.floorRef = Q.ref; if (p.y - LINE.half <= Q.y) { const vn = -p.vy; p.y = Q.y + LINE.half; if (vn > 1.4) { p.vy = vn * 0.18; p.hit = Math.max(p.hit, vn); } else p.vy = 0; const f = Math.exp(-7 * h); p.vx = Q.vx + (p.vx - Q.vx) * f; p.vz = Q.vz + (p.vz - Q.vz) * f; p.ground = true; }
  const slow = Math.hypot(p.vx - Q.vx, p.vz - Q.vz); p.still = p.ground && slow < 0.75 ? p.still + h : 0;
  const hx = p.x - ox, hz = p.z - oz, down = Math.max(0.05, oy - p.y); p.swing = p.ground || !p.taut ? 0 : Math.atan2(Math.hypot(hx, hz), down); p.dx = hx; p.dz = hz; p.slosh = Math.max(p.slosh * Math.exp(-1.6 * h), clamp((p.swing - 0.55) / 0.7)); return p;
}

// ─────────────────────────────── air ───────────────────────────────
/** Wind at a height: a steady part, slow gusts, and less of everything between the houses. */
export function windAt(t, base, strength, agl, out) {
  const k = clamp(0.35 + agl / 90, 0.35, 1.25), g = 0.55 + 0.45 * Math.sin(t * 0.37 + Math.sin(t * 0.13) * 2) + 0.5 * Math.max(0, Math.sin(t * 0.83 + 1.7)) ** 3, v = (1.2 + strength * 11) * k * g, a = Math.atan2(base.x, base.z) + 0.35 * Math.sin(t * 0.21) + 0.12 * Math.sin(t * 1.3);
  out.x = Math.sin(a) * v; out.z = Math.cos(a) * v; out.v = v; return out;
}
