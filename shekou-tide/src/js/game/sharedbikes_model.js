// 小鲸单车, the pedal bike and its electric cousin, built once and used twice: as moving parts under a rider (sharedbikes_draw.js)
// and as one merged mesh for the parked rows (world/props_models.js), so a bike does not change its looks when it is unlocked.
// Bike space: origin on the ground under the middle, +z forward, +x left, y up. Wheel hubs sit where the physics has its axles.
import * as THREE from 'three';
import { Geo } from '../world/props_geo.js';
import { uvOf, WHITE } from '../world/props_tex.js';

const P = Math.PI, S = Math.sin, C = Math.cos;
/** Everything the rider pose, the physics and the renderer must agree on. */
export const DIM = {
  R: 0.33, front: 0.499, rear: -0.541,                                         // wheel radius, hub z
  bb: [0.29, -0.045], crank: 0.165, pedalX: 0.135,                             // bottom bracket (y, z), crank length, pedal centre from the middle
  seat: [0.885, -0.262], grip: [1.02, 0.125], gripX: 0.255,                    // top of the saddle, centre of the grips
  steer: { y: 0.9, z: 0.262, tilt: 0.35 },                                     // a point on the steering axis and its lean backwards
  basket: [0.755, 0.485], head: 0.79, tail: 0.6,
};
const LIME = '#bfdc2a', TEAL = '#1d5a58', DARK = '#23272a', STEEL = '#b4bbbe', TYRE = '#191b1d', MILK = '#eef1ea', AQUA = '#1fa7a4';
const M = { paint: [0.42, 0.06, 0, 0], metal: [0.28, 0.85, 0, 0], rubber: [0.88, 0, 0, 0], plastic: [0.55, 0, 0, 0], seat: [0.62, 0, 0, 0], lamp: [0.2, 0, 1, 0], label: [0.4, 0, 0.15, 0], red: [0.22, 0, 0.8, 0] };
const G = (fn, ao = 0.18) => { const g = new Geo(WHITE); g.ao = ao; fn(g); return g; };
const arc = (n, a0, a1, r, y, z, w, x = 0) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x, y + S(a) * r, z + C(a) * r, w]; });

/** Curved mudguard: a thin channel round the wheel from angle a0 to a1 (0 = forward, PI/2 = up). */
function guard(g, z, a0, a1, col, n, w = 0.031) {
  const r = DIM.R + 0.026, prof = [[-w, -0.014], [-w * 0.72, 0.003], [0, 0.009], [w * 0.72, 0.003], [w, -0.014]];
  for (const side of [1, -1]) for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) {
    const at = (ii, jj) => { const a = a0 + (a1 - a0) * ii / n, q = r + prof[jj][1] - (side < 0 ? 0.003 : 0); return [prof[jj][0], DIM.R + S(a) * q, z + C(a) * q]; }, nor = (ii, jj) => { const a = a0 + (a1 - a0) * ii / n, t = prof[jj][0] / w * 0.75; return [S(t) * side, S(a) * C(t) * side, C(a) * C(t) * side]; };
    const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]; if ((side > 0) !== (a1 > a0)) q.reverse(); paintQuad(g, q.map((k) => at(...k)), q.map((k) => nor(...k)), col, M.paint);
  }
}
const _c = new THREE.Color();
function paintQuad(g, pts, nors, col, mat) { _c.set(col); g.quad(pts, nors, pts.map(() => g.white), [_c.r, _c.g, _c.b], mat); }

/** hi 2 = under the rider, 1 = parked close by, 0 = parked across the street. */
export function wheel(g, hi = 2) {
  const R = DIM.R, seg = hi > 1 ? 36 : hi ? 20 : 14;
  g.torus(R - 0.021, 0.021, 0, 0, 0, TYRE, { ry: P / 2, seg, rad: hi > 1 ? 8 : hi ? 5 : 4, mat: M.rubber }); if (!hi) { for (const s of [1, -1]) g.panel(R * 1.86, R * 1.86, s * 0.003, 0, 0, uvOf('wheel'), { ry: s * P / 2, mat: M.metal }); return; }
  g.torus(R - 0.05, 0.0115, 0, 0, 0, '#d6dadb', { ry: P / 2, seg, rad: hi > 1 ? 6 : 4, mat: M.metal });
  g.cyl(0.021, 0.021, 0.1, -0.05, 0, 0, STEEL, { rz: -P / 2, seg: 8, mat: M.metal }); for (const s of [-1, 1]) g.cyl(0.031, 0.031, 0.007, s * 0.032 - 0.0035, 0, 0, STEEL, { rz: -P / 2, seg: 10, mat: M.metal });
  const n = hi > 1 ? 28 : 12; for (let i = 0; i < n; i++) { const a = i / n * 2 * P, b = a + (i & 2 ? 0.42 : -0.42), s = i & 1 ? 1 : -1; g.rod([s * 0.032, S(b) * 0.029, C(b) * 0.029], [s * 0.004, S(a) * (R - 0.058), C(a) * (R - 0.058)], hi > 1 ? 0.0014 : 0.0019, '#cfd4d6', { seg: 3, mat: M.metal }); }
  g.at(0, 0, 0, 0, () => { g.cbox(0.012, 0.03, 0.075, 0.012, R - 0.11, 0, '#ff8a1e', { mat: [0.25, 0, 0.35, 0], bevel: 0.003 }); }, 0.6); g.at(0, 0, 0, 0, () => g.cbox(0.012, 0.03, 0.075, -0.012, R - 0.11, 0, '#ff8a1e', { mat: [0.25, 0, 0.35, 0], bevel: 0.003 }), 0.6 + P);
  if (hi > 1) g.rod([0, R - 0.058, 0.03], [0, R - 0.1, 0.028], 0.003, DARK, { seg: 4 });                                    // valve
}
/** Everything that does not move against the frame. elec = the e-bike cousin. */
export function frame(g, hi = 2, elec = false) {
  const q = hi > 1 ? 12 : hi ? 6 : 5, body = elec ? MILK : LIME, trim = elec ? AQUA : TEAL, [by, bz] = DIM.bb, zr = DIM.rear, o = { mat: M.paint, seg: q };
  g.tube([[0, 0.79, 0.302, 0.031], [0, 0.72, 0.31, 0.034], [0, 0.6, 0.262, 0.036], [0, 0.48, 0.18, 0.037], [0, 0.385, 0.08, 0.037], [0, 0.325, 0.0, 0.036], [0, by, bz - 0.01, 0.036]].map((p) => p), body, o);        // the one big swoop
  g.tube([[0, 0.655, 0.283, 0.018], [0, 0.565, 0.16, 0.019], [0, 0.51, 0.02, 0.019], [0, 0.5, -0.115, 0.019]], body, { ...o, seg: Math.max(4, q - 4) });
  g.rod([0, by, bz], [0, 0.665, -0.18], 0.0215, body, o); g.rod([0, 0.655, -0.176], [0, 0.838, -0.248], 0.0135, STEEL, { seg: q, mat: M.metal }); g.cyl(0.027, 0.027, 0.034, 0, 0.64, -0.171, DARK, { seg: q, rx: -0.37 });
  g.cyl(0.03, 0.03, 0.17, 0, 0.665, 0.348, trim, { seg: q, rx: -DIM.steer.tilt, mat: M.paint });
  for (const s of [1, -1]) { g.rod([s * 0.03, by + 0.005, bz - 0.03], [s * 0.058, DIM.R, zr], 0.0115, body, { ...o, seg: hi > 1 ? 7 : 4 }); g.rod([s * 0.02, 0.62, -0.165], [s * 0.058, DIM.R, zr], 0.0095, body, { ...o, seg: hi > 1 ? 7 : 4 }); if (hi) g.cyl(0.016, 0.016, 0.014, s * 0.066 - 0.007, DIM.R, zr, STEEL, { rz: -P / 2, seg: 6, mat: M.metal }); }
  if (hi) guard(g, zr, 0.72 * P, 0.13, trim, hi > 1 ? 14 : 6); g.cyl(0.037, 0.037, 0.082, -0.041, by, bz, DARK, { rz: -P / 2, seg: q, mat: M.metal });
  // chain case on the right (−x) with a run of chain peeping out behind it
  if (hi) {
    const X = -0.062, z0 = bz, z1 = zr; g.rod([X, by + 0.052, z0 - 0.02], [X, DIM.R + 0.036, z1], 0.005, '#3c4144', { seg: 4, mat: M.metal }); g.rod([X, by - 0.052, z0 - 0.02], [X, DIM.R - 0.036, z1], 0.005, '#3c4144', { seg: 4, mat: M.metal });
    g.tube([[X - 0.008, by + 0.082, z0 + 0.075, 0.004], [X - 0.008, by + 0.092, z0 + 0.03, 0.02], [X - 0.008, by + 0.078, z0 - 0.12, 0.021], [X - 0.008, DIM.R + 0.05, z0 - 0.32, 0.016], [X - 0.008, DIM.R + 0.046, z0 - 0.36, 0.004]], trim, { seg: q - 3, mat: M.plastic });
    g.cyl(0.034, 0.034, 0.012, X - 0.006, DIM.R, z1, STEEL, { rz: -P / 2, seg: 12, mat: M.metal });
    if (hi > 1) for (let i = 0; i < 15; i++) { const t = (i + 0.5) / 15; g.box(0.009, 0.006, 0.012, X, by - 0.052 + (DIM.R - 0.036 - by + 0.052) * t, z0 - 0.02 + (z1 - z0 + 0.02) * t, '#8d9497', { mat: M.metal }); }
  }
  // smart lock: a horseshoe round the rear wheel, the case on top; its lamp is a separate part because it changes colour
  if (hi) { g.torus(0.062, 0.0085, 0, 0.605, -0.292, DARK, { seg: 16, rad: 5, rx: 0.95, mat: M.plastic }); g.at(0, 0.655, -0.25, 0, () => { g.cbox(0.132, 0.075, 0.056, 0, 0, 0, DARK, { mat: M.plastic, bevel: 0.012 }); g.cbox(0.1, 0.004, 0.036, 0, 0.0385, 0.002, '#3a4145', { mat: M.plastic, bevel: 0.0015 }); for (const s of [-1, 1]) g.cyl(0.004, 0.004, 0.005, s * 0.052, 0.034, 0.018, STEEL, { seg: 6, mat: M.metal }); }, 0.95); }
  // number plate with the scan pattern (a whale made of dots, not a real code)
  g.at(0, 0.6, zr - 0.262, P, () => { if (hi) g.cbox(0.112, 0.142, 0.008, 0, 0, -0.006, DARK, { mat: M.plastic, bevel: 0.003 }); g.panel(0.102, 0.128, 0, 0, 0, uvOf(elec ? 'bikeqrE' : 'bikeqr'), { mat: M.label }); }, 0.12); if (hi) g.rod([0, 0.555, zr - 0.215], [0, 0.565, zr - 0.258], 0.007, DARK, { seg: 5 });
  g.cbox(0.074, 0.03, 0.02, 0, 0.516, zr - 0.284, '#c81f16', { mat: M.red, bevel: 0.006 });
  // name on the swoop, readable from both sides
  for (const s of [1, -1]) g.at(s * 0.0385, 0.437, 0.134, 0, () => g.panel(0.172, 0.051, 0, 0, 0, uvOf(elec ? 'bikenameE' : 'bikename'), { ry: s * P / 2, mat: M.paint }), -0.82);
  if (elec) { g.at(0, 0.405, 0.02, 0, () => { g.cbox(0.084, 0.115, 0.27, 0, 0.082, 0.012, '#2b3033', { mat: M.plastic, bevel: 0.02 }); g.cbox(0.087, 0.018, 0.2, 0, 0.11, 0.012, AQUA, { mat: [0.3, 0, 0.4, 0], bevel: 0.004 }); }, -0.5); g.cyl(0.082, 0.082, 0.07, -0.035, DIM.R, zr, '#3a4145', { rz: -P / 2, seg: hi ? 20 : 8, mat: M.metal }); }
}
export function saddle(g, hi = 2) {
  const seg = hi > 1 ? 16 : 9, rows = hi > 1 ? 10 : 5, [y, z] = DIM.seat; for (const s of [1, -1]) g.sph(0.07, s * 0.034, y - 0.027, z - 0.07, '#1e2124', { seg, rows, sx: 0.066, sy: 0.03, sz: 0.072, mat: M.seat });
  g.sph(0.07, 0, y - 0.029, z + 0.015, '#1e2124', { seg, rows, sx: 0.05, sy: 0.027, sz: 0.135, mat: M.seat }); if (hi) { g.cbox(0.13, 0.014, 0.17, 0, y - 0.05, z - 0.035, '#121416', { mat: M.plastic, bevel: 0.005 }); g.cbox(0.052, 0.018, 0.006, 0, y - 0.03, z - 0.143, LIME, { mat: M.paint, bevel: 0.002 }); for (const s of [1, -1]) g.torus(0.02, 0.004, s * 0.04, y - 0.066, z - 0.07, STEEL, { seg: 10, rad: 4, mat: M.metal, sy: 0.028 }); }
}
/** Fork, front mudguard, stem, bars, bell, basket and lamp: all that turns with the bars (drawn at zero steer). */
export function fork(g, hi = 2, elec = false) {
  const q = hi > 1 ? 10 : hi ? 5 : 4, zf = DIM.front, trim = elec ? AQUA : TEAL, [gy, gz] = DIM.grip, crown = [0, 0.67, 0.35];
  for (const s of [1, -1]) { g.tube([[s * 0.03, crown[1], crown[2], 0.014], [s * 0.046, 0.62, 0.372, 0.014], [s * 0.05, 0.46, 0.43, 0.012], [s * 0.052, DIM.R, zf, 0.0095]], trim, { seg: q - 2, mat: M.paint }); if (hi) g.cyl(0.013, 0.013, 0.014, s * 0.062 - 0.007, DIM.R, zf, STEEL, { rz: -P / 2, seg: 6, mat: M.metal }); }
  if (hi) guard(g, zf, 0.08 * P, 0.83 * P, trim, hi > 1 ? 12 : 6); g.cbox(0.09, 0.03, 0.045, 0, crown[1] + 0.004, crown[2], trim, { mat: M.paint, bevel: 0.01 });
  g.rod([0, 0.82, 0.293], [0, 0.985, 0.232], 0.0155, DARK, { seg: q, mat: M.metal }); g.cbox(0.056, 0.042, 0.06, 0, 1.0, 0.232, DARK, { mat: M.plastic, bevel: 0.012 });
  g.tube([[0.3, gy - 0.004, gz - 0.035, 0.0115], [DIM.gripX, gy, gz, 0.0115], [0.19, gy + 0.004, gz + 0.055, 0.0115], [0.1, 1.012, 0.226, 0.012], [0, 1.0, 0.232, 0.012], [-0.1, 1.012, 0.226, 0.012], [-0.19, gy + 0.004, gz + 0.055, 0.0115], [-DIM.gripX, gy, gz, 0.0115], [-0.3, gy - 0.004, gz - 0.035, 0.0115]], '#30363a', { seg: q, mat: M.metal });
  for (const s of [1, -1]) {
    g.tube([[s * 0.312, gy - 0.005, gz - 0.041, 0.019], [s * 0.3, gy - 0.004, gz - 0.034, 0.0185], [s * 0.215, gy + 0.002, gz + 0.028, 0.0165], [s * 0.208, gy + 0.002, gz + 0.034, 0.021]], '#17191b', { seg: q, mat: M.rubber }); g.sph(0.0195, s * 0.312, gy - 0.005, gz - 0.041, '#17191b', { seg: q, rows: 5, mat: M.rubber });
    if (hi) { g.tube([[s * 0.196, gy - 0.004, gz + 0.065, 0.006], [s * 0.215, gy - 0.014, gz + 0.085, 0.0055], [s * 0.285, gy - 0.026, gz + 0.028, 0.0045]], STEEL, { seg: 5, mat: M.metal }); g.tube([[s * 0.19, gy - 0.004, gz + 0.075, 0.003], [s * 0.17, gy + 0.008, 0.245, 0.003], [s * 0.13, gy + 0.018, 0.285, 0.003], [s * 0.085, 0.995, 0.318, 0.003], [s * 0.05, 0.94, 0.334, 0.003], [s * 0.03, 0.87, 0.338, 0.003], [s * 0.025, 0.78, 0.345, 0.003], [s * 0.03, 0.69, 0.372, 0.003]], '#121416', { seg: 4, mat: M.plastic }); }
  }
  if (hi) { g.dome(0.024, 0.02, 0.135, 1.026, 0.205, '#e8ecee', { seg: 12, mat: M.metal }); g.cyl(0.025, 0.025, 0.007, 0.135, 1.02, 0.205, DARK, { seg: 12 }); g.cbox(0.03, 0.005, 0.009, 0.158, 1.026, 0.196, DARK, { bevel: 0.001 }); }
  g.at(0, 1.03, 0.226, 0, () => { if (hi) g.cbox(0.076, 0.008, 0.06, 0, 0, 0, elec ? AQUA : LIME, { mat: M.paint, bevel: 0.002 }); g.panel(0.056, 0.05, 0, 0.0052, 0, uvOf('bikeqrS'), { rx: -P / 2, mat: M.label }); }, -0.0);
  // basket: real wires near, a printed grille far away
  const [y0, z0] = DIM.basket, y1 = y0 + 0.205, W0 = 0.132, W1 = 0.17, D0 = 0.088, D1 = 0.122, z1 = z0 + 0.012, wc = '#3a4043', wm = { seg: 3, mat: [0.45, 0.35, 0, 0] }, ring = (t) => { const w = W0 + (W1 - W0) * t, d = D0 + (D1 - D0) * t, y = y0 + (y1 - y0) * t, z = z0 + (z1 - z0) * t; return [[w, y, z + d], [-w, y, z + d], [-w, y, z - d], [w, y, z - d]]; };
  if (hi) {
    const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), nx = hi > 1 ? [9, 7] : [5, 3];
    for (const [t, r] of hi > 1 ? [[0, 0.003], [0.33, 0.002], [0.66, 0.002], [1, 0.0055]] : [[0, 0.004], [0.5, 0.0028], [1, 0.0065]]) { const K = ring(t); for (let k = 0; k < 4; k++) g.rod(K[k], K[(k + 1) % 4], r, wc, t === 1 ? { ...wm, seg: hi > 1 ? 6 : 4 } : wm); }
    const A = ring(0), B = ring(1); for (let k = 0; k < 4; k++) for (let i = 0; i < nx[k & 1]; i++) { const t = i / nx[k & 1]; g.rod(mix(A[k], A[(k + 1) % 4], t), mix(B[k], B[(k + 1) % 4], t), hi > 1 ? 0.0019 : 0.0026, wc, wm); }
    for (let i = 1; i < nx[0]; i++) { const t = i / nx[0]; g.rod(mix(A[0], A[1], t), mix(A[3], A[2], t), 0.0022, wc, wm); }
    g.cbox(0.17, 0.052, 0.005, 0, y0 + 0.115, z0 + 0.114, elec ? MILK : LIME, { mat: M.paint, bevel: 0.002, rx: -0.13 }); g.at(0, y0 + 0.115, z0 + 0.1175, 0, () => g.panel(0.156, 0.044, 0, 0, 0, uvOf(elec ? 'bikenameE' : 'bikename'), { mat: M.paint }), -0.13);
    for (const s of [1, -1]) g.rod([s * 0.03, 0.7, 0.36], [s * 0.05, y0, z0 - 0.05], 0.005, DARK, { seg: 5 });
  } else { const u = uvOf('grille'); for (const [w, x, z, ry] of [[0.3, 0, z0 + 0.105, 0], [0.3, 0, z0 - 0.105, P], [0.2, 0.15, z0, P / 2], [0.2, -0.15, z0, -P / 2]]) g.panel(w, 0.2, x, y0 + 0.1, z, u, { ry, mat: M.paint }); g.box(0.27, 0.01, 0.19, 0, y0, z0, DARK); g.panel(0.16, 0.05, 0, y0 + 0.115, z0 + 0.112, uvOf(elec ? 'bikenameE' : 'bikename'), { mat: M.paint }); }
  g.sph(0.026, 0, 0.72, 0.553, '#fff3d0', { seg: hi > 1 ? 12 : 6, rows: 5, sz: 0.018, mat: M.lamp }); if (hi) { g.cyl(0.03, 0.026, 0.035, 0, 0.72, 0.517, DARK, { rx: P / 2, seg: 10 }); g.rod([0, 0.71, 0.53], [0, y0, z0 + 0.03], 0.005, DARK, { seg: 4 }); }
}
/** Both cranks and the chainring, centred on the bottom bracket; the left arm points up at phase 0. */
export function crank(g, hi = 2) {
  const L = DIM.crank, o = { mat: M.metal, seg: hi > 1 ? 7 : 4 }; for (const s of [1, -1]) g.tube([[s * 0.052, 0, 0, 0.0155], [s * 0.072, s * L * 0.5, 0, 0.0115], [s * 0.082, s * L, 0, 0.011]], '#aab1b4', o); if (!hi) return;
  g.torus(0.052, 0.0045, -0.062, 0, 0, '#c9ced0', { ry: P / 2, seg: 22, rad: 4, mat: M.metal }); for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * P; g.rod([-0.06, 0, 0], [-0.062, S(a) * 0.05, C(a) * 0.05], 0.005, '#c9ced0', { seg: 4, mat: M.metal }); }
  if (hi > 1) for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * P; g.box(0.004, 0.007, 0.006, -0.062, S(a) * 0.058, C(a) * 0.058, '#c9ced0', { rx: -a + P / 2, mat: M.metal }); }
}
/** One pedal, centred on its axle, tread up. */
export function pedal(g, hi = 2) { g.cbox(0.094, 0.021, 0.07, 0, 0, 0, '#1b1d1f', { mat: M.plastic, bevel: 0.006 }); if (hi) { for (const s of [1, -1]) g.box(0.07, 0.01, 0.004, 0, 0, s * 0.0365, '#ff9a2a', { mat: [0.25, 0, 0.4, 0] }); g.rod([-0.056, 0, 0], [0.056, 0, 0], 0.006, STEEL, { seg: 5, mat: M.metal }); } }
/** Kickstand, pivoting at its top. */
export function stand(g) { g.rod([0, 0, 0], [0.13, -0.245, -0.035], 0.0075, STEEL, { seg: 6, mat: M.metal }); g.sph(0.012, 0.13, -0.245, -0.035, DARK, { seg: 6, rows: 4 }); g.sph(0.014, 0, 0, 0, DARK, { seg: 6, rows: 4 }); }
export const STAND = [0.03, 0.262, -0.13];

/** Things that end up in a basket. */
export function parcel(g) { g.cbox(0.2, 0.13, 0.15, 0, 0.068, 0, '#c99b66', { mat: [0.85, 0, 0, 0], bevel: 0.004 }); g.box(0.042, 0.132, 0.152, 0, 0.0685, 0, '#e4cda0', { mat: [0.35, 0, 0, 0] }); g.panel(0.07, 0.05, 0.055, 0.07, 0.0765, uvOf('whale'), { mat: M.label }); }
export function cat(g) {
  const F = '#e09a4a', L = '#f6e3c5', o = { mat: [0.95, 0, 0, 0], seg: 14, rows: 9 }; g.sph(0.1, 0, 0.082, -0.015, F, { ...o, sx: 0.094, sy: 0.082, sz: 0.09 }); g.sph(0.06, 0, 0.09, 0.052, L, { ...o, sx: 0.056, sy: 0.066, sz: 0.036 }); g.sph(0.07, 0, 0.19, 0.045, F, { ...o, sx: 0.071, sy: 0.06, sz: 0.06 }); g.sph(0.03, 0, 0.176, 0.094, L, { ...o, sx: 0.032, sy: 0.022, sz: 0.018 });
  g.sph(0.006, 0, 0.187, 0.112, '#d8737a', { seg: 6, rows: 4 }); for (const s of [1, -1]) { g.cyl(0.026, 0.001, 0.05, s * 0.042, 0.232, 0.038, F, { seg: 4, rz: -s * 0.24, mat: o.mat }); g.cyl(0.015, 0.001, 0.032, s * 0.042, 0.236, 0.047, '#e7a9a0', { seg: 4, rz: -s * 0.24, mat: o.mat }); g.sph(0.012, s * 0.027, 0.2, 0.097, '#23311f', { seg: 8, rows: 6, mat: [0.08, 0, 0, 0] }); g.sph(0.0035, s * 0.024, 0.205, 0.1075, '#ffffff', { seg: 5, rows: 4, mat: [0.2, 0, 0.6, 0] }); g.sph(0.02, s * 0.052, 0.152, 0.098, L, { ...o, sy: 0.015, sz: 0.026 }); for (const k of [-1, 0, 1]) g.rod([s * 0.022, 0.178, 0.108], [s * 0.085, 0.18 + k * 0.012, 0.104], 0.0006, '#ffffff', { seg: 3 }); }
  for (let i = 0; i < 4; i++) g.at(0, 0.082, -0.015, 0, () => g.torus(0.085, 0.009, 0, 0, 0, '#c4752b', { seg: 14, rad: 4, sx: 0.09, sy: 0.079, sz: 0.09, mat: o.mat }), 0.35 * (i - 1.5), 0); g.tube([[0.05, 0.05, -0.085, 0.02], [0.1, 0.07, -0.04, 0.019], [0.112, 0.085, 0.03, 0.017], [0.08, 0.09, 0.085, 0.013]], F, { seg: 8, mat: o.mat });
}
const led = (col) => (g) => g.at(0, 0.655, -0.25, 0, () => { g.sph(0.0085, 0.03, 0.041, 0.004, col, { seg: 8, rows: 5, squash: 0.6, mat: [0.3, 0, 1, 0] }); g.box(0.03, 0.002, 0.008, -0.012, 0.041, 0.004, col, { mat: [0.3, 0, 1, 0] }); }, 0.95);

/** One merged bike for the parked rows, standing on its stand. */
export function whole(hi, elec = false) {
  return () => G((g) => {
    frame(g, hi, elec); saddle(g, hi); fork(g, hi, elec); g.at(0, DIM.R, DIM.front, 0, () => wheel(g, hi), 0.7); g.at(0, DIM.R, DIM.rear, 0, () => wheel(g, hi), 0.2);
    g.at(0, DIM.bb[0], DIM.bb[1], 0, () => { crank(g, hi); for (const s of [1, -1]) g.at(s * DIM.pedalX, DIM.crank * s, 0, 0, () => pedal(g, hi), -1.1); }, 1.1); g.at(...STAND, 0, () => stand(g)); if (hi) led('#ff5340')(g);
  });
}
/** name → BufferGeometry builder for the moving version. */
export const PARTS = {
  frame: (g) => frame(g, 2), frameE: (g) => frame(g, 2, true), saddle: (g) => saddle(g, 2), fork: (g) => fork(g, 2), forkE: (g) => fork(g, 2, true), wheel: (g) => wheel(g, 2), crank: (g) => crank(g, 2), pedal: (g) => pedal(g, 2), stand, parcel, cat, ledG: led('#46ff9a'), ledR: led('#ff5340'), whole: null,
};
export const buildPart = (name) => name === 'whole' ? whole(1)().build() : G(PARTS[name]).build();
