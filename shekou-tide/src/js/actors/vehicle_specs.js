// Vehicle tunables. Everything that decides how a vehicle FEELS is a number in this file.
// Units: metres, seconds, kilograms, radians unless a name says otherwise. `kmh` fields are km/h.
import { clamp, lerp } from '../core/util.js';

export const G = 9.81;
export const DEG = Math.PI / 180;

/** Rules shared by every type. */
export const TUNE = {
  hz: 120,                                                   // fixed physics rate
  // steering
  slipPeak: 7.5 * DEG,                                       // tyre slip angle of maximum grip
  slipTail: 0.86,                                            // grip left far beyond the peak (forgiving)
  counterSteer: 0.55,                                        // how much the front wheels self-align into a slide
  steerIn: 5.4, steerInFast: 3.3, steerOut: 8.5,             // rack speed (1/s): at low speed, at 150 km/h, returning to centre
  yawDamp: 1.5,
  // drift
  driftMinSpeed: 6.2, driftKeepSpeed: 4.4,
  driftSwitch: 0.14,                                         // seconds of opposite lock before the drift changes side
  driftBuild: 3.6,                                           // how quickly the angle builds (1/s)
  driftSnap: 9.5,                                            // how quickly the car straightens on exit (1/s)
  driftExitKick: 1.1, driftExitKickMax: 3.4,                 // m/s gained per second of drift when it is released cleanly
  // boost meter (0..1)
  boostDrain: 0.26, boostIdle: 0.018, boostDrift: 0.15, boostAir: 0.32, boostNear: 0.13, boostMinStart: 0.06,
  boostAccel: 6.4, boostTop: 1.14,                           // extra m/s² (scaled by spec.boostK) and top-speed factor
  // surfaces: grip multiplier and rolling drag (m/s²)
  surface: {
    road: [1, 0.1], sidewalk: [0.98, 0.15], plaza: [0.97, 0.15], pier: [0.93, 0.2], grass: [0.74, 1.1], forest: [0.7, 1.5], sand: [0.62, 2.6], water: [0.5, 5],
  },
  wetGrip: 0.86,                                             // multiplier at full wetness
  // collisions
  wallBounce: 0.12, wallFriction: 0.055, carBounce: 0.2, carFriction: 0.22, playerShove: 1.35,
  postDeflect: 2.4,                                          // how strongly slim round things (trunks, poles) push the car sideways
  crashMin: 2.2,                                             // m/s of velocity change that counts as a crash
  damage: 1.35, damageFrom: 4.5,                             // health lost per m/s above the threshold
  smokeAt: 38, fireAt: 14,
  flipRight: 1.15,                                           // seconds on the roof before the car hops back up
};

// kind: 'car' | 'bike' | 'boat' | 'ship'
// t100: seconds for 0-100 km/h (or ref:[km/h, s]). grip: lateral g on dry road. freq/damp: ride. rollK/pitchK: how much the body leans.
// drift: [angle neutral°, angle full°, path grip g, speed it sustains km/h]
const BASE = { kind: 'car', cg: 0.52, freq: 1.75, damp: 0.42, travel: 0.14, rollK: 1, pitchK: 1, agility: 1, lock: 34, gears: 6, brake: 9.6, drift: [27, 44, 0.86, 62], reverse: 32, boostK: 1, seats: 4, ev: false, awd: 0.5, colors: null };
const RAW = {
  sedan:    { name: '海岸 S3', mass: 1450, halfW: 0.92, halfL: 2.36, h: 1.46, wb: 2.74, track: 1.58, wheelR: 0.335, t100: 7, vmax: 188, launch: 6.2, grip: 1.24 },
  hatch:    { name: '蚝仔 1.4', mass: 1080, halfW: 0.87, halfL: 1.98, h: 1.5, wb: 2.5, track: 1.5, wheelR: 0.305, t100: 8.6, vmax: 168, launch: 5.2, grip: 1.26, freq: 1.95, agility: 1.18, lock: 37, brake: 10.4, drift: [25, 42, 0.92, 58] },
  suv:      { name: '微波 X6', mass: 1920, halfW: 0.97, halfL: 2.36, h: 1.74, wb: 2.78, track: 1.64, wheelR: 0.385, t100: 8.2, vmax: 182, launch: 5.6, grip: 1.13, cg: 0.68, freq: 1.5, damp: 0.36, travel: 0.2, rollK: 1.35, pitchK: 1.25, agility: 0.9, brake: 9.6, drift: [25, 40, 0.8, 58] },
  mpv:      { name: '合家 M8', mass: 2080, halfW: 0.96, halfL: 2.56, h: 1.8, wb: 3.05, track: 1.64, wheelR: 0.35, t100: 9.6, vmax: 172, launch: 4.6, grip: 1.08, cg: 0.7, freq: 1.4, damp: 0.34, travel: 0.17, rollK: 1.4, pitchK: 1.3, agility: 0.82, brake: 9.2, drift: [23, 38, 0.78, 54] },
  van:      { name: '小面', mass: 1180, halfW: 0.82, halfL: 2.0, h: 1.9, wb: 2.5, track: 1.36, wheelR: 0.29, t100: 11.4, vmax: 142, launch: 4.7, grip: 1.06, cg: 0.82, freq: 1.25, damp: 0.24, travel: 0.18, rollK: 1.85, pitchK: 1.7, agility: 1.0, lock: 39, gears: 5, brake: 8.7, drift: [28, 47, 0.84, 52], seats: 6 },
  dessert:  { name: '糖水车', mass: 1650, halfW: 0.94, halfL: 2.35, h: 2.35, wb: 2.75, track: 1.5, wheelR: 0.31, t100: 12.8, vmax: 128, launch: 4.2, grip: 1.02, cg: 0.95, freq: 1.2, damp: 0.24, travel: 0.17, rollK: 1.8, pitchK: 1.6, agility: 0.88, lock: 38, gears: 5, brake: 8.2, drift: [27, 45, 0.8, 48], seats: 2 },
  minitruck:{ name: '码头小卡', mass: 1380, halfW: 0.86, halfL: 2.3, h: 1.95, wb: 2.75, track: 1.42, wheelR: 0.31, t100: 11.8, vmax: 138, launch: 4.6, grip: 1.05, cg: 0.72, freq: 1.7, damp: 0.28, travel: 0.17, rollK: 1.5, pitchK: 1.5, agility: 0.95, lock: 38, gears: 5, brake: 8.6, drift: [29, 48, 0.84, 52], seats: 2 },
  taxi:     { name: '海鸥的士', mass: 1390, halfW: 0.89, halfL: 2.3, h: 1.52, wb: 2.66, track: 1.54, wheelR: 0.315, t100: 7.8, vmax: 176, launch: 6, grip: 1.2, freq: 1.45, damp: 0.32, rollK: 1.3, pitchK: 1.25, agility: 1.08, lock: 38, gears: 5, brake: 10.2, drift: [29, 47, 0.9, 60] },
  taxi_ev:  { name: '海鸥电的', mass: 1760, halfW: 0.93, halfL: 2.35, h: 1.6, wb: 2.82, track: 1.6, wheelR: 0.34, t100: 6.4, vmax: 162, launch: 6.6, grip: 1.2, cg: 0.46, freq: 1.7, damp: 0.4, rollK: 0.9, agility: 1, gears: 1, ev: true, drift: [26, 42, 0.86, 60] },
  sport:    { name: '海珀 GT', mass: 1520, halfW: 0.99, halfL: 2.28, h: 1.22, wb: 2.64, track: 1.68, wheelR: 0.35, t100: 3.4, vmax: 262, launch: 10.4, grip: 1.56, cg: 0.4, freq: 2.5, damp: 0.55, travel: 0.09, rollK: 0.5, pitchK: 0.6, agility: 1.35, brake: 13.2, gears: 7, drift: [30, 46, 1.12, 82], seats: 2, awd: 0.1 },
  roadster: { name: '晚风', mass: 1080, halfW: 0.86, halfL: 1.98, h: 1.22, wb: 2.34, track: 1.5, wheelR: 0.31, t100: 5.6, vmax: 212, launch: 7.6, grip: 1.42, cg: 0.42, freq: 2.0, damp: 0.42, travel: 0.11, rollK: 0.85, pitchK: 0.85, agility: 1.4, lock: 37, brake: 12, drift: [31, 48, 1.04, 70], seats: 2, awd: 0 },
  patrol:   { name: '湾区巡防', mass: 1680, halfW: 0.95, halfL: 2.4, h: 1.5, wb: 2.84, track: 1.62, wheelR: 0.35, t100: 5.6, vmax: 214, launch: 7.6, grip: 1.36, freq: 1.95, damp: 0.46, rollK: 0.85, agility: 1.12, brake: 11.4, drift: [27, 43, 0.96, 70] },
  truck:    { name: '泥头车', mass: 11500, halfW: 1.25, halfL: 3.9, h: 3.0, wb: 4.5, track: 1.95, wheelR: 0.52, t100: 19, vmax: 118, launch: 3.6, grip: 0.86, cg: 1.25, freq: 1.35, damp: 0.3, travel: 0.2, rollK: 1.15, pitchK: 1.1, agility: 0.6, lock: 40, brake: 7.3, gears: 8, drift: [20, 34, 0.68, 46], reverse: 24, boostK: 0.6, seats: 2 },
  busdd:    { name: '海景双层巴士', mass: 14500, halfW: 1.27, halfL: 5.6, h: 3.95, wb: 5.9, track: 2.05, wheelR: 0.48, t100: 24, vmax: 92, launch: 2.8, grip: 0.76, cg: 1.3, freq: 0.85, damp: 0.2, travel: 0.2, rollK: 1.5, pitchK: 1.4, agility: 0.46, lock: 46, brake: 6.6, gears: 5, drift: [15, 26, 0.6, 40], reverse: 18, boostK: 0.45, seats: 60 },
  bus:      { name: '蛇口巴士', mass: 12500, halfW: 1.27, halfL: 5.6, h: 3.15, wb: 5.9, track: 2.05, wheelR: 0.48, t100: 21, vmax: 108, launch: 3.0, grip: 0.8, cg: 1.15, freq: 0.95, damp: 0.2, travel: 0.2, rollK: 1.45, pitchK: 1.5, agility: 0.5, lock: 46, brake: 6.8, gears: 5, drift: [16, 28, 0.62, 42], reverse: 20, boostK: 0.5, seats: 24 },
  ebike:    { name: '小满电驴', kind: 'bike', mass: 165, halfW: 0.34, halfL: 0.92, h: 1.55, wb: 1.28, track: 0.04, wheelR: 0.23, ref: [45, 3.6], vmax: 62, launch: 5.2, grip: 1.12, cg: 0.8, freq: 2.2, damp: 0.4, agility: 2.0, lock: 48, brake: 8.8, gears: 1, ev: true, drift: [22, 38, 0.95, 36], reverse: 8, seats: 2, boostK: 0.75 },
  scooter:  { name: '老绵羊', kind: 'bike', mass: 190, halfW: 0.36, halfL: 0.95, h: 1.55, wb: 1.3, track: 0.04, wheelR: 0.24, ref: [60, 4.6], vmax: 88, launch: 5.6, grip: 1.16, cg: 0.8, freq: 2.0, damp: 0.38, agility: 1.8, lock: 46, brake: 9.2, gears: 1, drift: [22, 38, 0.98, 42], reverse: 8, seats: 2, boostK: 0.8 },
  pedalbike:{ name: '小鲸单车', kind: 'bike', mass: 92, halfW: 0.25, halfL: 0.86, h: 1.5, wb: 1.04, track: 0.04, wheelR: 0.33, ref: [24, 2.7], vmax: 42, launch: 3.5, grip: 0.6, cg: 0.9, freq: 2.7, damp: 0.5, travel: 0.1, agility: 2.2, lock: 52, brake: 6, gears: 1, ev: true, drift: [18, 30, 0.8, 26], reverse: 4, seats: 1, boostK: 0, pedal: true, coast: 0.16, camV: 21, dial: 40 },
  whalebike:{ name: '小鲸电单车', kind: 'bike', mass: 104, halfW: 0.25, halfL: 0.86, h: 1.5, wb: 1.04, track: 0.04, wheelR: 0.33, ref: [38, 4.2], vmax: 52, launch: 3.8, grip: 0.72, cg: 0.85, freq: 2.6, damp: 0.5, travel: 0.1, agility: 2.1, lock: 50, brake: 7, gears: 1, ev: true, drift: [18, 30, 0.8, 30], reverse: 5, seats: 1, boostK: 0, pedal: true, elec: true, coast: 0.3, camV: 26, dial: 60 },
  speedboat:{ name: '飞鱼 24', kind: 'boat', mass: 1500, halfW: 1.12, halfL: 3.4, h: 1.5, wb: 4.2, track: 1.7, vmax: 96, launch: 6.4, freq: 0.95, damp: 0.24, draft: 0.38, plane: 30, turn: 0.82, bite: 1.7, bank: 0.36, seats: 5 },
  jetski:   { name: '浪虱', kind: 'boat', mass: 380, halfW: 0.55, halfL: 1.55, h: 1.3, wb: 1.9, track: 0.8, vmax: 102, launch: 9.4, freq: 1.25, damp: 0.22, draft: 0.26, plane: 24, turn: 1.5, bite: 2.3, bank: 0.6, seats: 2 },
  oldboat:  { name: '明珠号', kind: 'boat', mass: 16000, halfW: 2.1, halfL: 7.2, h: 5.2, wb: 9, track: 3.2, vmax: 46, launch: 1.7, freq: 0.42, damp: 0.24, draft: 0.95, plane: 999, turn: 0.42, bite: 0.9, bank: -0.05, seats: 6 },
  ferry:    { name: '湾区快船', kind: 'boat', mass: 90000, halfW: 4.6, halfL: 17, h: 9, wb: 22, track: 7, vmax: 62, launch: 1.1, freq: 0.3, damp: 0.3, draft: 1.3, plane: 999, turn: 0.2, bite: 0.8, bank: -0.03, seats: 0 },
};

/** Engine push in m/s² at speed v (no shift dip). */
export function engineAccel(s, v) { return Math.min(s.launch, s.power / Math.max(v, 1)); }
export function dragAccel(s, v) { return 0.12 + s.dragK * v * v; }

function finish(type, raw) {
  const s = { ...BASE, ...raw, type }; s.vmax /= 3.6; s.reverse /= 3.6; s.lock *= DEG;
  s.driftA0 = s.drift[0] * DEG; s.driftA1 = s.drift[1] * DEG; s.driftG = s.drift[2] * G; s.driftV = s.drift[3] / 3.6;
  s.isBoat = s.kind === 'boat'; s.isBike = s.kind === 'bike';
  s.a = s.wb * 0.48; s.b = s.wb - s.a;                                         // CG to front / rear axle
  s.kz2 = s.a * s.b * 1.02 + s.halfW * s.halfW * 0.1;                           // yaw radius of gyration²
  s.kp2 = (s.halfL * 0.52) ** 2; s.kr2 = (s.halfW * 0.74) ** 2;
  s.omega = 2 * Math.PI * s.freq;
  s.invMass = 1 / s.mass; s.invIz = 1 / (s.mass * (s.halfL * s.halfL + s.halfW * s.halfW) / 3);
  // solve engine power so the car reaches the quoted time exactly
  const [refV, refT] = s.ref || [100, s.t100]; const goal = refV / 3.6;
  if (s.isBoat) { s.power = s.launch * s.vmax * 0.62; s.dragK = (s.power / s.vmax) / (s.vmax * s.vmax); }
  else {
    let lo = 1, hi = Math.min(300, s.launch * s.vmax * 0.95);                    // beyond this the implied drag grows faster than the push
    for (let i = 0; i < 46; i++) {
      s.power = (lo + hi) / 2; s.dragK = Math.max(1e-5, (s.power / s.vmax - 0.12) / (s.vmax * s.vmax));
      let v = 0, t = 0, gear = 0, cut = 0; const dt = 1 / 240;
      while (v < goal && t < 60) {
        if (s.gears > 1 && v > gearTop(s, gear)) { gear++; cut = SHIFT; } cut = Math.max(0, cut - dt);
        v += ((cut > 0 ? 0.35 : 1) * engineAccel(s, v) * Math.min(1, t / 0.12) - dragAccel(s, v) - 0.1) * dt; t += dt;
      }
      if (t > refT) lo = s.power; else hi = s.power;
    }
  }
  s.driftLoss = s.isBoat ? 0 : engineAccel(s, s.driftV) - dragAccel(s, s.driftV);
  // collision circles along the length
  const n = Math.max(1, Math.min(7, Math.ceil(s.halfL / s.halfW * 1.25))); s.circles = [];
  for (let i = 0; i < n; i++) s.circles.push(n === 1 ? 0 : lerp(-(s.halfL - s.halfW), s.halfL - s.halfW, i / (n - 1)));
  s.radius = Math.hypot(s.halfW, s.halfL);
  return s;
}
export const SHIFT = 0.13;                                                     // gear change dip (s)
export function gearTop(s, g) { return g >= s.gears - 1 ? 1e9 : s.vmax * lerp(0.17, 1, Math.pow((g) / (s.gears - 1), 0.92)); }

export const SPECS = {};
for (const k in RAW) SPECS[k] = finish(k, RAW[k]);

/** Tyre curve: rises to 1 at slipPeak, falls gently to slipTail. Odd function of slip angle. */
export function tyre(a) {
  const x = Math.abs(a) / TUNE.slipPeak, y = x < 1 ? x * (1.5 - 0.5 * x * x) : TUNE.slipTail + (1 - TUNE.slipTail) / (1 + (x - 1) * (x - 1) * 0.6);
  return a < 0 ? -y : y;
}
export const surfaceOf = (name) => TUNE.surface[name] || TUNE.surface.road;
export const kmh = (v) => v * 3.6;
export { clamp };
