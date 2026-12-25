// 慢慢号: a 30 m two-deck sightseeing ferry, modelled inside and out, plus its walkable topology in boat coordinates.
// Boat space: y = 0 is the waterline, bow towards +z, +x is port. Everything the player can bump into is an axis-aligned box in that space.
import { Geo, M, mat, vary, PAT, Signs, mesh, THREE } from './seaside_kit.js';
import { hull } from '../world/landmarks/vessels.js';
import { bench, lifebuoy, stairs } from '../world/landmarks/furniture.js';

export const BOAT = { L: 30, B: 8.6, deck: 2.0, sheer: 0.55, up: 4.72, halfL: 15, halfB: 4.3, gate: [-9.4, -7.9] };
const TEAL = mat('#0e6f74', 0.38), CREAM = mat('#f3ead6', 0.42), WHITE = mat('#f6f3ea', 0.4), ORANGE = mat('#e8672c', 0.5), DECK = mat('#b08a5e', 0.7, 0, 0, PAT.planks, 0.55), DECKUP = mat('#b9a98f', 0.78, 0, 0, PAT.planks, 0.2), CUSHION = mat('#1f7a78', 0.85), CUSH2 = mat('#e2a52e', 0.85), GLASS = mat('#9cc3c6', 0.05, 0.1, 0, PAT.clear), LIN = mat('#cdbb96', 0.55, 0, 0, PAT.planks, 0.35), CEIL = mat('#efe9db', 0.7), STEEL = M.steel, RUB = M.rubber, CANVAS = mat('#f4efe2', 0.85), STRIPE = mat('#0e8a88', 0.85, 0, 0, PAT.stripes);
const D = BOAT.deck, UP = BOAT.up, SX = 2.95, SZ0 = -5.4, SZ1 = 7.4, ST = { x0: 1.85, x1: 3.05, z0: -12.4, z1: -7.2 }, UX = 3.72, UZ0 = -12.9, UZ1 = 8.1, WH = { x: 2.15, z0: 4.1, z1: 7.2 };
const cl = (v) => Math.min(1, Math.max(0, v)), sheer = (z) => BOAT.sheer * cl((z / 15 - 0.1) / 0.9) ** 2, main = (z) => D + sheer(z);
let halfAt = null;                                                               // half beam of the main deck at z, filled in by the hull loft
export const half = (z) => { if (!halfAt) halfAt = hull({ grid() {}, quad() {}, face() {}, v3: () => 0 }, HULL()).half; return halfAt(z); };
const HULL = () => ({ L: BOAT.L, B: BOAT.B, deck: D, draft: 1.1, rake: 0.09, tran: 0.94, sheer: BOAT.sheer, n: 24, pf: [1.75, 2.35], boot: M.boot, deckS: DECK, transom: TEAL, bands: [[0, 0.16, CREAM], [0.16, 0.24, ORANGE], [0.24, 1, TEAL]] });

/** Boxes: [x0,x1,z0,z1,y0,y1]. */
const seatsMain = [], seatsUp = [], railSpots = [];
for (const z of [-3.6, -1.4, 0.8, 3.0]) for (const s of [-1, 1]) seatsMain.push({ x: s * 1.66, z, w: 1.7, yaw: 0, y: main(z) });
for (const z of [-5.6, -3.6, -1.6, 0.4, 2.4]) for (const s of [-1, 1]) seatsUp.push({ x: s * 1.6, z, w: 1.75, yaw: 0, y: UP });
for (const [x, z, yaw, up] of [[-3.45, -10.6, -1.57, 1], [-3.45, -7.4, -1.57, 1], [3.45, -4.4, 1.57, 1], [-3.45, -2.2, -1.57, 1], [3.45, 1.4, 1.57, 1], [-3.45, 3.2, -1.57, 1], [1.1, 7.8, 0, 1], [-1.2, 7.8, 0, 1], [-1.6, -12.6, 3.14, 1], [0.6, 12.2, 0.2, 0], [-1.0, 11.8, -0.3, 0], [-3.7, 1.0, -1.57, 0]]) railSpots.push({ x, z, yaw, y: up ? UP : main(z) });
export const SPOTS = { seatsMain, seatsUp, rail: railSpots, guide: { x: 0, z: 3.62, yaw: Math.PI, y: UP }, captain: { x: 0.0, z: 5.7, yaw: 0, y: UP }, crew: { x: -3.1, z: -10.6, yaw: 1.2, y: D } };
const BOXES = [
  // saloon walls with door openings fore and aft
  [SX - 0.08, SX + 0.08, SZ0, SZ1, D - 1, UP], [-SX - 0.08, -SX + 0.08, SZ0, SZ1, D - 1, UP], [-SX, -0.8, SZ0 - 0.08, SZ0 + 0.08, D - 1, UP], [0.8, SX, SZ0 - 0.08, SZ0 + 0.08, D - 1, UP], [-SX, -0.8, SZ1 - 0.08, SZ1 + 0.08, D - 1, UP], [0.8, SX, SZ1 - 0.08, SZ1 + 0.08, D - 1, UP],
  ...seatsMain.map((s) => [s.x - s.w / 2, s.x + s.w / 2, s.z - 0.34, s.z + 0.2, D - 1, s.y + 0.85]), [-2.85, -1.15, 5.3, 6.1, D - 1, D + 1.3],   // benches, snack bar
  ...seatsUp.map((s) => [s.x - s.w / 2, s.x + s.w / 2, s.z - 0.34, s.z + 0.2, UP - 0.3, UP + 0.85]),
  // stair: solid underneath its upper half, stringers either side
  [ST.x0, ST.x1, -9.6, ST.z1 + 0.1, D - 1, UP - 1.7], [ST.x0 - 0.06, ST.x0 + 0.06, ST.z0 + 0.5, ST.z1, D - 0.5, UP + 1.0], [ST.x1 - 0.06, ST.x1 + 0.06, ST.z0 + 0.5, ST.z1, D - 0.5, UP + 1.0], [ST.x0, ST.x1, ST.z0 - 0.06, ST.z0 + 0.06, UP - 0.2, UP + 1.1],
  [-WH.x, WH.x, WH.z0, WH.z1, UP - 0.2, UP + 2.5], [-1.5, 1.5, -14.7, -14.05, D - 1, D + 0.9], [-0.9, 0.9, 9.0, 9.9, D - 1, D + 1.0], [-0.45, 0.45, 13.0, 13.9, D - 1, D + 1.2],
];

/** Floor under a boat-space point, not above yHint + 0.75. null = open water. `plank`: the gangway is out. */
export function floorAt(x, z, yHint, plank) {
  let best = null; const put = (y) => { if (y <= yHint + 0.75 && (best === null || y > best)) best = y; }, h = Math.abs(z) <= 14.95 ? half(z) : -1;
  if (Math.abs(x) <= h) put(main(z)); if (x > ST.x0 && x < ST.x1 && z > ST.z0 && z < ST.z1) put(D + (UP - D) * cl((z - ST.z0) / (ST.z1 - ST.z0)));
  if (Math.abs(x) < UX && z > UZ0 && z < UZ1 && !(x > ST.x0 && x < ST.x1 && z > ST.z0 && z < ST.z1)) put(UP);
  if (plank && x > -7.6 && x <= -h + 0.3 && z > BOAT.gate[0] && z < BOAT.gate[1]) put(D + 0.02 - 0.12 * cl((-h - x) / 3)); return best;
}
/** Is a boat-space point somewhere on board (either deck, or the gangway)? */
export const onBoard = (x, z) => Math.abs(z) < 15 && Math.abs(x) <= half(z) + 0.05;
/** Push a circle (x,z,r) at foot height y out of everything on board and keep it inside the rails. Mutates p; returns true when it touched something. */
export function resolve(p, r, plank) {
  const y = p.y, up = y > UP - 0.9; let hit = false;
  for (let it = 0; it < 2; it++) for (const b of BOXES) {
    if (y > b[5] - 0.05 || y + 1.5 < b[4]) continue; const cx = p.x < b[0] ? b[0] : p.x > b[1] ? b[1] : p.x, cz = p.z < b[2] ? b[2] : p.z > b[3] ? b[3] : p.z; let dx = p.x - cx, dz = p.z - cz, d = dx * dx + dz * dz; if (d >= r * r) continue; hit = true;
    if (d > 1e-8) { d = Math.sqrt(d); p.x = cx + dx / d * r; p.z = cz + dz / d * r; } else { const e = [p.x - b[0], b[1] - p.x, p.z - b[2], b[3] - p.z], i = e.indexOf(Math.min(...e)); if (i === 0) p.x = b[0] - r; else if (i === 1) p.x = b[1] + r; else if (i === 2) p.z = b[2] - r; else p.z = b[3] + r; }
  }
  if (up) { const X = UX - 0.12 - r; if (p.x > X) { p.x = X; hit = true; } if (p.x < -X) { p.x = -X; hit = true; } if (p.z > UZ1 - 0.1 - r) { p.z = UZ1 - 0.1 - r; hit = true; } if (p.z < UZ0 + 0.1 + r) { p.z = UZ0 + 0.1 + r; hit = true; } return hit; }
  if (p.z < -14.75 + r) { p.z = -14.75 + r; hit = true; } if (p.z > 13.4) { p.z = 13.4; hit = true; }
  const X = half(p.z) - 0.16 - r, g0 = BOAT.gate[0], g1 = BOAT.gate[1], inGate = p.z > g0 && p.z < g1; if (p.x > X) { p.x = X; hit = true; }
  if (p.x < -X) { if (plank && inGate) { const a = g0 + r * 0.8, b = g1 - r * 0.8; if (p.x < -half(p.z) + 0.2) { if (p.z < a) p.z = a; if (p.z > b) p.z = b; } } else { p.x = -X; hit = true; } } return hit;
}
/** Nearest wall between two boat-space points (for the camera): t 0..1 or 1. */
export function rayBoxes(a, b) {
  let best = 1; const d = [b.x - a.x, b.y - a.y, b.z - a.z], o = [a.x, a.y, a.z]; const test = (x0, x1, z0, z1, y0, y1) => { let t0 = 0, t1 = best; const lo = [x0, y0, z0], hi = [x1, y1, z1]; for (let i = 0; i < 3; i++) { if (Math.abs(d[i]) < 1e-7) { if (o[i] < lo[i] || o[i] > hi[i]) return; continue; } let u = (lo[i] - o[i]) / d[i], v = (hi[i] - o[i]) / d[i]; if (u > v) { const w = u; u = v; v = w; } if (u > t0) t0 = u; if (v < t1) t1 = v; if (t0 >= t1) return; } if (t0 > 0.02) best = t0; };
  for (let i = 0; i < 6; i++) { const q = BOXES[i]; test(q[0], q[1], q[2], q[3], D, UP); } test(-WH.x, WH.x, WH.z0, WH.z1, UP, UP + 2.4); test(-UX, UX, UZ0, UZ1, UP - 0.18, UP - 0.02); test(-3.4, 3.4, -7.0, 3.6, UP + 2.42, UP + 2.55); return best;
}

/** Build the meshes: {group, body, fine, glass, sign, gate, plank}. */
export function buildBoat(K, name = '慢慢号') {
  const lights = []; for (const z of [-4, -1.5, 1, 3.5, 6]) for (const x of [-1.3, 1.3]) lights.push({ p: [x, UP - 0.45, z], c: [1, 0.78, 0.5], r: 4.4 }); for (const z of [-6.5, -4, -1.5, 1, 3.4]) for (const x of [-2.6, 2.6]) lights.push({ p: [x, UP + 2.2, z], c: [1, 0.76, 0.46], r: 4.8 }); for (const z of [-12, -8.5]) lights.push({ p: [-0.6, UP - 0.4, z], c: [1, 0.8, 0.55], r: 5 }, { p: [0, UP + 2.4, z], c: [0.8, 0.85, 1], r: 3.6 }); lights.push({ p: [0, UP + 0.4, 10.8], c: [0.9, 0.88, 0.8], r: 6 }); for (let z = -12; z < 12; z += 3) for (const s of [-1, 1]) lights.push({ p: [s * 6.2, 1.2, z], c: [0.55, 0.62, 0.7], r: 5.5 });
  const g = new Geo(lights), f = new Geo(lights), w = new Geo(), S = new Signs(1024, 512); g.slim = f.slim = K.tier < 2;
  const H = hull(g, HULL()); halfAt = H.half; const rim = (z, y) => [Math.max(0.02, H.half(z) - 0.1), H.yT(z) + y, z];
  // bulwark, rubbing strake, fenders
  for (const s of [-1, 1]) { const Z = []; for (let i = 0; i <= 26; i++) Z.push(-14.9 + 29.6 * (1 - (1 - i / 26) ** 1.3)); for (let i = 1; i < Z.length; i++) { const a = Z[i - 1], b = Z[i]; if (s < 0 && a > BOAT.gate[0] - 1.2 && b < BOAT.gate[1] + 1.2) continue; const P = (z, x, y) => g.v3(s * (H.half(z) + x), H.yT(z) + y, z), q = [P(a, 0, -0.02), P(b, 0.0, -0.02), P(b, 0.05, 0.42), P(a, 0.05, 0.42)], r = [P(a, -0.09, 0.42), P(b, -0.09, 0.42), P(b, -0.09, -0.02), P(a, -0.09, -0.02)]; if (s > 0) { g.quad(q[0], q[3], q[2], q[1], WHITE); g.quad(r[0], r[3], r[2], r[1], WHITE); g.quad(q[3], r[0], r[1], q[2], ORANGE); } else { g.quad(q[0], q[1], q[2], q[3], WHITE); g.quad(r[0], r[1], r[2], r[3], WHITE); g.quad(q[3], q[2], r[1], r[0], ORANGE); } }
    const st = Z.filter((z) => z < 13).map((z) => [s * (H.half(z) + 0.06), 1.55 + sheer(z) * 0.8, z]); g.pipe(st, 0.1, RUB, 6);
    // open rail above the bulwark
    const R = Z.filter((z) => z < 14.6).map((z) => { const p = rim(z, 0.42); return [s * p[0], p[1], p[2]]; }); const cut = s < 0 ? [R.filter((p) => p[2] < BOAT.gate[0]), R.filter((p) => p[2] > BOAT.gate[1])] : [R]; for (const c of cut) f.rail(c, { h: 0.66, bars: 1, r: 0.022, s: STEEL, top: vary(M.teak, { k: 0.9 }), step: 1.5 });
    for (const z of [-12.5, -5, 1.5, 7.5]) { const x = s * (H.half(z) + 0.24); f.cyl(x, 0.35, z, 0.2, 0.2, 0.9, 9, RUB, { bottom: true }); f.bar(x, 1.25, z, s * (H.half(z) - 0.02), H.yT(z) + 0.4, z, 0.018, M.rope); }
  }
  { const P = [[-3.9, D, -14.86], [3.9, D, -14.86]]; g.box(0, D, -14.86, 7.9, 0.42, 0.1, WHITE); f.rail(P.map(([x, , z]) => [x, D + 0.42, z]), { h: 0.66, bars: 1, r: 0.022, s: STEEL, top: M.teak }); }
  // saloon: sill, posts, lintel; glass between
  const wallX = (s) => { const x = s * SX; g.box(x, D, (SZ0 + SZ1) / 2, 0.1, 0.78, SZ1 - SZ0, WHITE); g.box(x, UP - 0.62, (SZ0 + SZ1) / 2, 0.12, 0.46, SZ1 - SZ0, WHITE); g.box(x - s * 0.06, D + 0.1, (SZ0 + SZ1) / 2, 0.02, 0.66, SZ1 - SZ0 - 0.1, LIN); g.box(x + s * 0.055, D + 0.72, (SZ0 + SZ1) / 2, 0.03, 0.1, SZ1 - SZ0, ORANGE); for (let i = 0; i <= 6; i++) { const z = SZ0 + (SZ1 - SZ0) * i / 6; g.box(x, D + 0.7, z, 0.12, UP - D - 1.3, 0.14, WHITE); } w.box(x, D + 0.78, (SZ0 + SZ1) / 2, 0.03, UP - D - 1.4, SZ1 - SZ0, GLASS, { skip: 'tbns' }); }; wallX(1); wallX(-1);
  for (const z of [SZ0, SZ1]) for (const s of [-1, 1]) { const y = main(z) - 0.02; g.box(s * 1.88, y, z, 2.16, 0.78 + D - y, 0.1, WHITE); g.box(s * 1.88, UP - 0.62, z, 2.16, 0.46, 0.12, WHITE); g.box(s * 0.84, y, z, 0.1, UP - y - 0.16, 0.14, WHITE); w.box(s * 1.9, D + 0.76, z, 2.05, UP - D - 1.36, 0.03, GLASS, { skip: 'tbew' }); } for (const z of [SZ0, SZ1]) g.box(0, UP - 0.5, z, 1.8, 0.34, 0.12, WHITE);
  // deckhead / upper deck: one slab with the stair opening
  const slab = [[-UX, UZ0 + 0.5], [-UX + 0.5, UZ0], [UX - 0.5, UZ0], [UX, UZ0 + 0.5], [UX, UZ1 - 1.2], [UX - 1.3, UZ1], [-UX + 1.3, UZ1], [-UX, UZ1 - 1.2]], hole = [[ST.x0, ST.z0], [ST.x1, ST.z0], [ST.x1, ST.z1], [ST.x0, ST.z1]]; g.walls(slab, UP - 0.17, UP, ORANGE); g.face(slab, UP, DECKUP, true, 1, [hole]); g.face(slab, UP - 0.17, CEIL, false, 0.8, [hole]); g.walls(hole, UP - 0.17, UP, WHITE, { inside: true });
  for (const s of [-1, 1]) for (const z of [-12.4, -8.8]) g.bar(s * 3.5, D, z, s * 3.5, UP - 0.1, z, 0.06, WHITE, 8); for (const s of [-1, 1]) g.bar(s * 3.4, main(9) - 0.3, 7.7, s * 3.2, UP - 0.1, 7.5, 0.06, WHITE, 8);
  // stair with handrails
  f.at((ST.x0 + ST.x1) / 2, D, ST.z0, 0, () => { stairs(f, 1.05, UP - D, ST.z1 - ST.z0, { s: DECK, solid: true }); }); for (const x of [ST.x0, ST.x1]) f.rail([[x, D, ST.z0 + 0.3], [x, UP, ST.z1]], { h: 0.95, bars: 2, s: STEEL, top: M.teak, step: 1.2 }); f.rail([[ST.x0, UP, ST.z1], [ST.x0, UP, ST.z0], [ST.x1, UP, ST.z0], [ST.x1, UP, ST.z1]], { h: 1.05, bars: 3, s: STEEL, top: M.teak, step: 1.3 });
  // upper rail
  { const p = slab.map(([x, z]) => [x * 0.975, UP, z * 0.985]); f.rail([...p, p[0]], { h: 1.08, bars: 3, r: 0.022, s: STEEL, top: vary(M.teak, { k: 0.92 }), step: 1.4 }); g.box(0, UP, UZ1 - 0.22, 4.6, 0.62, 0.06, TEAL); for (const s of [-1, 1]) g.box(s * (UX - 0.09), UP, -1.5, 0.05, 0.5, 10.5, TEAL); }
  // benches: slatted, cushioned inside
  for (const s of seatsMain) { bench(f, s.x, s.y, s.z, 0, s.w, WHITE); f.box(s.x, s.y + 0.455, s.z, s.w - 0.06, 0.07, 0.46, CUSHION); f.box(s.x, s.y + 0.56, s.z - 0.25, s.w - 0.06, 0.34, 0.06, CUSHION, { pitch: -0.15 }); } for (const s of seatsUp) bench(f, s.x, s.y, s.z, 0, s.w, M.teak); f.box(0, D, -14.38, 2.9, 0.44, 0.55, WHITE, { top: DECK }); g.box(0, main(9.45), 9.45, 1.7, 0.42, 0.8, WHITE, { top: CUSH2 });
  // saloon: snack bar, chart board, lamps, plants
  g.box(-2.0, D, 5.7, 1.7, 1.04, 0.75, LIN); g.box(-2.0, D + 1.04, 5.7, 1.85, 0.06, 0.9, M.cream); f.box(-2.45, D + 1.1, 5.75, 0.5, 0.42, 0.4, STEEL); f.cyl(-1.75, D + 1.1, 5.7, 0.12, 0.13, 0.26, 10, M.brass); f.cyl(-1.42, D + 1.1, 5.62, 0.035, 0.045, 0.1, 7, WHITE); f.cyl(-1.3, D + 1.1, 5.8, 0.035, 0.045, 0.1, 7, CUSH2); for (const [x, z, h] of [[2.6, 6.9, 0.5], [2.62, -4.9, 0.42]]) { f.cyl(x, D, z, 0.18, 0.24, 0.42, 10, M.cream); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.3; f.bar(x, D + 0.4, z, x + Math.cos(a) * r, D + 0.75 + h * (0.5 + 0.5 * Math.sin(i)), z + Math.sin(a) * r, 0.03, M.green, 3); } }
  for (const z of [-4, -1.5, 1, 3.5, 6]) for (const x of [-1.3, 1.3]) f.cyl(x, UP - 0.22, z, 0.16, 0.13, 0.05, 12, M.warm, { bottom: true });
  // awning: stretched canvas on bent frames, a string of bulbs along both edges
  const aw = (u, v) => { const z = -7.2 + 11 * v, x = (u * 2 - 1) * 3.45; return [x, UP + 2.42 + 0.34 * (1 - (x / 3.45) ** 2) + 0.05 * Math.cos(v * Math.PI * 10), z]; }; g.grid(14, 20, aw, (u, v) => (Math.floor(v * 10) % 2 ? CANVAS : mat('#2a8f8c', 0.85)), { inside: true }); g.grid(14, 10, (u, v) => { const p = aw(u, v); p[1] -= 0.035; return p; }, vary(CANVAS, { k: 1.12 }), {}); void STRIPE;
  for (let i = 0; i <= 4; i++) { const z = -7 + i * 2.65; for (const s of [-1, 1]) g.bar(s * 3.42, UP, z, s * 3.4, UP + 2.42, z, 0.035, WHITE, 6); const P = []; for (let k = 0; k <= 8; k++) { const x = (k / 4 - 1) * 3.42; P.push([x, UP + 2.36 + 0.34 * (1 - (x / 3.45) ** 2), z]); } f.pipe(P, 0.028, WHITE, 5); }
  for (const s of [-1, 1]) { const P = []; for (let i = 0; i <= 30; i++) { const t = i / 30, z = -7 + 10.6 * t, y = UP + 2.3 - 0.13 * Math.abs(Math.sin(t * Math.PI * 4)); P.push([s * 3.5, y, z]); if (i % 2) f.box(s * 3.5, y - 0.11, z, 0.07, 0.1, 0.07, M.warm); } f.pipe(P, 0.008, M.dark, 3); }
  // wheelhouse
  { const y = UP, X = WH.x, z0 = WH.z0, z1 = WH.z1, zc = (z0 + z1) / 2, l = z1 - z0; g.box(0, y, z0 + 0.05, X * 2, 2.24, 0.1, WHITE); for (const s of [-1, 1]) { g.box(s * (X - 0.05), y, zc, 0.1, 1.0, l, WHITE); g.box(s * (X - 0.05), y + 1.0, z0 + 0.5, 0.1, 1.24, 0.9, WHITE); g.box(s * (X - 0.05), y + 1.0, z1 - 0.08, 0.1, 1.24, 0.12, WHITE); w.box(s * (X - 0.05), y + 1.0, zc + 0.4, 0.03, 1.1, l - 1.0, GLASS, { skip: 'tbns' }); } g.box(0, y, z1 - 0.05, X * 2, 0.98, 0.1, WHITE); for (const x of [-0.72, 0.72]) g.box(x, y + 0.98, z1 - 0.06, 0.09, 1.2, 0.1, WHITE); w.box(0, y + 0.98, z1 - 0.05, X * 2 - 0.1, 1.2, 0.03, GLASS, { skip: 'tbew' });
    const roof = [[-X - 0.25, z0 - 0.3], [X + 0.25, z0 - 0.3], [X + 0.25, z1 + 0.35], [X - 0.6, z1 + 0.75], [-X + 0.6, z1 + 0.75], [-X - 0.25, z1 + 0.35]]; g.prism(roof, y + 2.22, y + 2.36, ORANGE, WHITE, CEIL); f.box(0, y, z1 - 0.55, 3.4, 0.95, 0.7, LIN, { top: M.dark }); f.box(0.75, y + 0.95, z1 - 0.6, 0.62, 0.42, 0.06, mat('#8fe0d2', 0.2, 0, 0.32), { pitch: -0.3 }); f.box(-0.8, y + 0.95, z1 - 0.6, 0.5, 0.34, 0.06, mat('#5fb0d8', 0.2, 0, 0.3), { pitch: -0.3 }); f.box(0.3, y + 0.95, z1 - 0.72, 0.1, 0.17, 0.1, M.red); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, b = (i + 1) / 12 * 6.283; f.bar(Math.cos(a) * 0.34, y + 1.05 + Math.sin(a) * 0.34, z1 - 1.0, Math.cos(b) * 0.34, y + 1.05 + Math.sin(b) * 0.34, z1 - 1.0, 0.024, M.teakDark, 5); if (i % 2) f.bar(0, y + 1.05, z1 - 1.0, Math.cos(a) * 0.42, y + 1.05 + Math.sin(a) * 0.42, z1 - 1.0, 0.014, M.brass, 4); }
    // mast, radar, horn, lamps, pennants
    g.bar(0, y + 2.36, z0 + 0.7, 0, y + 5.3, z0 + 0.3, 0.075, WHITE, 8); f.box(0, y + 4.2, z0 + 0.52, 2.1, 0.07, 0.1, WHITE); f.box(0, y + 3.35, z0 + 1.0, 0.5, 0.08, 0.6, WHITE); f.cyl(0, y + 3.43, z0 + 1.05, 0.12, 0.12, 0.14, 8, WHITE); f.box(0, y + 5.28, z0 + 0.3, 0.13, 0.16, 0.13, vary(M.cool, { emis: 0.8 })); f.box(X + 0.1, y + 2.0, z1 - 0.2, 0.12, 0.17, 0.2, M.redLamp); f.box(-X - 0.1, y + 2.0, z1 - 0.2, 0.12, 0.17, 0.2, M.greenLamp); f.cyl(0.9, y + 2.36, z1 + 0.2, 0.1, 0.12, 0.1, 8, M.brass); f.box(0.9, y + 2.5, z1 + 0.32, 0.14, 0.12, 0.5, M.brass);
    f.box(-1.2, y + 2.36, z0 + 1.2, 0.9, 0.3, 0.9, WHITE); const flags = [ORANGE, CUSH2, TEAL, WHITE, mat('#d9705a', 0.9)], line = (a, b, n) => { f.bar(...a, ...b, 0.008, M.dark, 3); for (let i = 1; i < n; i++) { const t = i / n, p = a.map((v, k) => v + (b[k] - v) * t), s = flags[i % 5]; const A = f.v3(p[0], p[1], p[2] - 0.12), B = f.v3(p[0], p[1] - 0.02, p[2] + 0.12), C = f.v3(p[0] + 0.02, p[1] - 0.3, p[2]); f.quad(A, B, C, C, s); f.quad(B, A, C, C, s); } }; line([0, y + 5.1, z0 + 0.3], [0, main(13.6) + 1.7, 13.9], 22); line([0, y + 5.1, z0 + 0.3], [0, UP + 2.2, -12.7], 28); f.bar(0, UP, -12.75, 0, UP + 2.25, -12.75, 0.025, WHITE, 6); f.bar(0, main(13.8), 13.9, 0, main(13.8) + 1.75, 13.9, 0.03, WHITE, 6); }
  // foredeck and safety gear
  f.box(0, main(11.6), 11.7, 0.7, 0.42, 0.6, M.galv); f.cyl(0, main(11.6) + 0.42, 11.7, 0.16, 0.16, 0.16, 9, M.dark); for (const s of [-1, 1]) { f.cyl(s * 1.25, main(11), 11.0, 0.1, 0.08, 0.36, 8, M.dark); f.cyl(s * 3.2, D, -13.8, 0.1, 0.08, 0.36, 8, M.dark); f.cyl(s * 2.4, D, -14.35, 0.27, 0.27, 0.0001, 3, WHITE); f.at(s * 2.6, D + 0.12, -14.2, 0, () => { f.cyl(0, 0, 0, 0.26, 0.26, 0.9, 12, WHITE); f.cyl(0, 0.25, 0, 0.27, 0.27, 0.06, 12, ORANGE); f.cyl(0, 0.62, 0, 0.27, 0.27, 0.06, 12, ORANGE); }); } f.pipe(Array.from({ length: 26 }, (_, i) => { const a = i * 0.9, r = 0.32 - i * 0.004; return [1.1 + Math.cos(a) * r, main(10.6) + 0.03 + i * 0.006, 10.4 + Math.sin(a) * r]; }), 0.028, M.rope, 4);
  lifebuoy(f, -UX + 0.02, UP + 0.62, -9.4, Math.PI / 2, 0.33); lifebuoy(f, UX - 0.02, UP + 0.62, 2.2, Math.PI / 2, 0.33); lifebuoy(f, -SX - 0.1, D + 1.5, SZ0 + 0.1, 0, 0.0001); lifebuoy(f, 1.9, D + 1.35, SZ0 - 0.1, 0, 0.33); f.box(-1.9, D + 0.9, SZ0 - 0.1, 0.34, 0.52, 0.12, M.red);
  // lettering
  const T = (s, o) => S.text(s, { h: 84, weight: 900, space: 0.12, ...o }); for (const s of [-1, 1]) { S.put(T(name, { fg: '#fff6dc' }), s * (H.half(8.5) + 0.05), 1.42, 9.6, s * (Math.PI / 2 - 0.2), 3.1, 0.62, { em: 0.5 }); S.put(T('湾区慢船 · 不赶时间', { fg: '#fff6dc', h: 64 }), s * (H.half(-6) + 0.05), 1.18, -2.5, s * Math.PI / 2, 7.2, 0.5, { em: 0.45 }); S.put(T('慢', { fg: '#fff6dc', bg: '#e8672c', round: 0.5, padX: 0.3, h: 110 }), s * (WH.x + 0.02), UP + 1.62, z4(), s * Math.PI / 2, 0.74, 0.74, { em: 0.7 }); }
  function z4() { return WH.z0 + 0.5; } S.put(T(name, { fg: '#fff6dc' }), 0, 1.25, -15.02, Math.PI, 3.2, 0.62, { em: 0.5 }); S.put(T('蛇口', { fg: '#fff6dc', h: 60 }), 0, 0.72, -15.02, Math.PI, 0.9, 0.32, { em: 0.4 });
  S.put(S.tile('board', 420, 210, (c, W, h) => { c.fillStyle = '#0b3f4b'; c.fillRect(0, 0, W, h); c.fillStyle = '#ffd27a'; c.font = '900 34px sans-serif'; c.fillText('慢船小吃', 20, 46); c.fillStyle = '#f7f3e8'; c.font = '600 25px sans-serif'; ['港式奶茶 ……… 12', '鱼蛋一串 ……… 10', '晕船糖 ………… 免费', '催船长 ………… 无效'].forEach((t, i) => c.fillText(t, 20, 86 + i * 32)); }), -2.0, D + 1.98, SZ1 - 0.12, Math.PI, 1.55, 0.78, { em: 0.7, day: 0.25 });
  S.put(S.tile('rule', 300, 200, (c, W, h) => { c.fillStyle = '#f7f3e8'; c.fillRect(0, 0, W, h); c.fillStyle = '#c23f0c'; c.font = '900 30px sans-serif'; c.fillText('乘船须知', 18, 42); c.fillStyle = '#12343c'; c.font = '600 22px sans-serif'; ['一、不要跑', '二、不要跳', '三、不要问还有多久', '四、看见海豚可以喊'].forEach((t, i) => c.fillText(t, 18, 78 + i * 31)); }), -1.95, D + 1.72, SZ0 - 0.08, Math.PI, 1.0, 0.66, { em: 0.5, day: 0.1 });
  const grp = new THREE.Group(); grp.name = 'slow-boat'; const body = mesh(g.build(), K.mats.solid, { name: 'boat-body' }), fine = mesh(f.build(), K.mats.solid, { name: 'boat-fine', cast: K.tier > 1 }), glass = mesh(w.build(), K.mats.glass, { name: 'boat-glass', cast: false }), sm = S.material(), sign = mesh(S.take(), sm, { name: 'boat-sign', cast: false }); glass.renderOrder = 7;
  // the gate leaf and the gangway move, so they are their own small meshes
  const gg = new Geo(), gl = BOAT.gate[1] - BOAT.gate[0]; gg.rail([[0, 0, 0], [0, 0, gl]], { h: 1.08, bars: 3, r: 0.024, s: STEEL, top: ORANGE, step: 0.7 }); const gate = mesh(gg.build(), K.mats.solid, { cast: false }); gate.position.set(-half(BOAT.gate[0]) + 0.1, D, BOAT.gate[0]);
  const pg = new Geo(); pg.box(-1.55, -0.1, 0, 3.6, 0.09, 1.3, STEEL, { top: DECK }); for (const s of [-1, 1]) pg.rail([[0.1, 0, s * 0.62], [-3.2, 0, s * 0.62]], { h: 0.95, bars: 2, r: 0.02, s: STEEL, top: M.rope, step: 1.1 }); pg.box(-3.55, -0.42, 0, 0.5, 0.34, 1.3, M.galv); const plank = mesh(pg.build(), K.mats.solid, { cast: false }); plank.position.set(-half(-8.6) + 0.12, D + 0.02, (BOAT.gate[0] + BOAT.gate[1]) / 2);
  grp.add(body, fine, glass, sign, gate, plank); return { group: grp, body, fine, glass, sign, gate, plank, tris: g.tris + f.tris + w.tris, parts: [g.tris, f.tris, w.tris] };
}
