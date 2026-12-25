// Small shared pieces: café sets, parasols, planters, lifebuoys, people-scale clutter. All emit into a Geo in its current frame.
import { M, mat, vary, PAT } from './kit.js';

export const CLOTH = ['#c8452f', '#e2a52e', '#1f7a78', '#f0e6d2', '#2f4f7d', '#d9705a'].map((h) => mat(h, 0.9));

export function parasol(g, x, y, z, r, s, h = 2.5, s2 = CLOTH[3]) {
  g.cyl(x, y, z, 0.025, 0.025, h + 0.12, 5, M.white, { open: true }); g.cyl(x, y, z, 0.26, 0.24, 0.07, 8, M.dark);
  const n = 8; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2, q = i % 2 ? s2 : s, P = (t, rr, yy) => ({ x: x + Math.cos(t) * rr, y: yy, z: z + Math.sin(t) * rr }); const top = { x, y: y + h + 0.12, z }, A = vec(P(a, r, y + h - 0.42)), B = vec(P(b, r, y + h - 0.42)), T = vec(top); const m = vec(P(a, r, y + h - 0.62)), k = vec(P(b, r, y + h - 0.62));
    tri3(g, A, T, B, q); tri3(g, A, B, T, q, 0.6); g.quad(k, m, A, B, q); g.quad(m, k, B, A, q, 0, 0, 0.7); }
}
import * as THREE from 'three';
const vec = (o) => new THREE.Vector3(o.x, o.y, o.z);
function tri3(g, a, b, c, s, k = 1) { const n = new THREE.Vector3().crossVectors(b.clone().sub(a), c.clone().sub(a)).normalize(); const i = g.vert(a.x, a.y, a.z, n.x, n.y, n.z, 0, 0, s, k); g.vert(b.x, b.y, b.z, n.x, n.y, n.z, 1, 0, s, k); g.vert(c.x, c.y, c.z, n.x, n.y, n.z, 0, 1, s, k); g.tri(i, i + 1, i + 2); }
export { tri3, vec };

export function chair(g, x, y, z, yaw, s = M.teakDark) {
  g.at(x, y, z, yaw, () => { g.box(0, 0.42, 0, 0.44, 0.04, 0.42, s); g.box(0, 0.5, -0.2, 0.44, 0.38, 0.035, s, { pitch: -0.12 }); for (const [a, b] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) g.bar(a, 0, b, a * 0.95, 0.42, b * 0.95, 0.016, M.dark, 3); });
}
/** Round table with chairs, cups, a candle; optional parasol. */
export function cafe(g, x, y, z, yaw = 0, o = {}) {
  const n = o.seats || 3, s = o.wood || M.teakDark; g.at(x, y, z, yaw, () => {
    g.cyl(0, 0.7, 0, 0.42, 0.42, 0.035, 12, o.top || M.white); g.cyl(0, 0.03, 0, 0.035, 0.035, 0.68, 5, M.dark, { open: true }); g.cyl(0, 0, 0, 0.24, 0.2, 0.03, 8, M.dark);
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + 0.4; chair(g, Math.sin(a) * 0.78, 0, Math.cos(a) * 0.78, a + Math.PI, s); if (i < 2) g.cyl(Math.sin(a) * 0.26, 0.735, Math.cos(a) * 0.26, 0.03, 0.036, 0.09, 6, i ? M.cream : M.white); }
    g.cyl(0, 0.735, 0, 0.035, 0.04, 0.08, 6, M.warm); if (o.parasol) parasol(g, 0, 0, 0, o.r || 1.35, o.parasol);
  });
}
export function planter(g, x, y, z, w, d, h = 0.55, s = M.offWhite, green = M.green, yaw = 0) {
  g.box(x, y, z, w, h, d, s, { yaw, skip: 'b' }); g.at(x, y + h, z, yaw, () => { const n = Math.max(2, Math.round(w / 0.55)), k = Math.max(1, Math.round(d / 0.55)); for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const r = 0.3 + 0.12 * Math.abs(Math.sin(i * 3.7 + j * 2.1 + x)), px = (i + 0.5) / n * w - w / 2, pz = (j + 0.5) / k * d - d / 2; g.cyl(px, -0.05, pz, r, r * 0.55, 0.26 + r * 0.6, 6, green); } });
}
export function lifebuoy(g, x, y, z, yaw, r = 0.36) {
  const n = 12; g.at(x, y, z, yaw, () => { for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283; g.bar(Math.cos(a) * r, Math.sin(a) * r, 0, Math.cos(b) * r, Math.sin(b) * r, 0, 0.065, Math.floor(i / 1.5) % 2 ? M.white : M.red, 5); } });
}
export function bench(g, x, y, z, yaw, w = 1.8, s = M.teak) { g.at(x, y, z, yaw, () => { for (const q of [-0.16, 0, 0.16]) g.box(0, 0.42, q, w, 0.04, 0.13, s); for (const q of [0.55, 0.72]) g.box(0, q, -0.27, w, 0.12, 0.035, s, { pitch: -0.15 }); for (const q of [-w / 2 + 0.15, w / 2 - 0.15]) { g.box(q, 0, 0, 0.06, 0.42, 0.42, M.dark); g.bar(q, 0.42, -0.2, q, 0.86, -0.3, 0.02, M.dark); } }); }
/** Straight flight of steps from (x,z,y0) rising h over run L towards +z, width w; optional side stringers and rails. */
export function stairs(g, w, h, L, o = {}) {
  const n = Math.max(2, Math.round(h / 0.17)), s = o.s || M.offWhite, sh = h / n, sl = L / n; for (let i = 0; i < n; i++) g.box(0, i * sh, (i + 0.5) * sl, w, sh, sl + 0.02, s, { skip: 'bs' });
  for (const q of [-1, 1]) { const x = q * (w / 2 + 0.05); if (o.solid) { const a = new THREE.Vector3(x, 0, 0), b = new THREE.Vector3(x, 0, L), c = new THREE.Vector3(x, h, L), m = new THREE.Vector3(x, 0.02, 0); q > 0 ? tri3(g, m, c, b, s) : tri3(g, m, b, c, s); void a; } else g.at(x, 0, 0, 0, () => g.bar(0, 0.02, 0, 0, h - 0.05, L, 0.13, M.steel)); }
  if (o.rail) for (const q of [-1, 1]) o.rail.rail([[q * (w / 2 - 0.04), 0, 0], [q * (w / 2 - 0.04), h, L]], { bars: 2, s: o.railS || M.steel });
}
/** Pavilion umbrella-sail: stretched fabric canopy on masts, hyperbolic. */
export function sail(g, pts, s) { const f = (u, v) => [0, 1, 2].map((k) => (pts[0][k] * (1 - u) + pts[1][k] * u) * (1 - v) + (pts[3][k] * (1 - u) + pts[2][k] * u) * v - (k === 1 ? 2.2 * u * (1 - u) * v * (1 - v) * 4 * 0.4 : 0)); g.grid(6, 6, f, s); g.grid(6, 6, f, vary(s, { k: 0.7 }), { inside: true }); }
export const STRIPE = (hex) => mat(hex, 0.85, 0, 0.12, PAT.stripes);
