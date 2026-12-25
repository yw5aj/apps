// Small placement oracle over the map: is a disc free of buildings, roads, paths and water? Used to scatter terraces and to vet hand-picked lots.
import { inside } from './kit.js';
export const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
export const polyDist = (x, z, p) => { let d = 1e9; for (let i = 0; i < p.length; i++) d = Math.min(d, segD(x, z, p[i], p[(i + 1) % p.length])); return inside(x, z, p) ? -d : d; };
export function makeWhere(MAP) {
  const cell = 40, grid = new Map(), put = (x0, x1, z0, z1, it) => { for (let i = Math.floor(x0 / cell); i <= Math.floor(x1 / cell); i++) for (let j = Math.floor(z0 / cell); j <= Math.floor(z1 / cell); j++) { const k = i * 4096 + j; let l = grid.get(k); if (!l) grid.set(k, l = []); l.push(it); } };
  const bb = (p) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [x, z] of p) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, z); d = Math.max(d, z); } return [a, b, c, d]; };
  const area = (poly, kind) => { const [a, b, c, d] = bb(poly); put(a - 6, b + 6, c - 6, d + 6, { kind, poly }); }, line = (pts, w, kind) => { for (let i = 1; i < pts.length; i++) { const [a, b, c, d] = bb([pts[i - 1], pts[i]]); put(a - w - 6, b + w + 6, c - w - 6, d + w + 6, { kind, a: pts[i - 1], b: pts[i], w: w / 2 }); } };
  for (const b of MAP.buildings) area(b.poly, 'building'); for (const w of MAP.water) area(w.poly, 'water'); for (const r of MAP.roads) if (!r.tunnel) line(r.pts, r.width + 3, 'road'); for (const p of MAP.paths) line(p.pts, Math.max(2.4, p.width || 3), 'path');
  const land = (x, z) => MAP.land.some((l) => inside(x, z, l.outer) && !(l.holes || []).some((h) => inside(x, z, h)));
  return {
    land,
    /** Is the point at least r metres off every carriageway? */
    offRoad(x, z, r = 1) { const l = grid.get(Math.floor(x / cell) * 4096 + Math.floor(z / cell)); if (l) for (const o of l) if (o.kind === 'road' && segD(x, z, o.a, o.b) < o.w + r) return false; return true; },
    free(x, z, r = 1, ignore = '') { const l = grid.get(Math.floor(x / cell) * 4096 + Math.floor(z / cell)); if (l) for (const o of l) { if (ignore.includes(o.kind)) continue; if (o.poly ? polyDist(x, z, o.poly) < r : segD(x, z, o.a, o.b) < o.w + r) return false; } return land(x, z); },
    /** Points along a polygon edge pushed out by `off`: [{x,z,yaw}] facing outwards. */
    around(poly, off, step) { const out = []; let a = 0; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) a += poly[j][0] * poly[i][1] - poly[i][0] * poly[j][1]; const q = a > 0 ? 1 : -1; for (let i = 0; i < poly.length; i++) { const A = poly[i], B = poly[(i + 1) % poly.length], L = Math.hypot(B[0] - A[0], B[1] - A[1]), nx = (B[1] - A[1]) / L * q, nz = -(B[0] - A[0]) / L * q, n = Math.floor(L / step); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; out.push({ x: A[0] + (B[0] - A[0]) * t + nx * off, z: A[1] + (B[1] - A[1]) * t + nz * off, yaw: Math.atan2(nx, nz) }); } } return out; },
  };
}
