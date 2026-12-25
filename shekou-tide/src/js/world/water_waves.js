// The sea's shape in plain numbers, shared by the shader and by everything that floats. Deep-water waves: ω = √(g·k).
const wave = (deg, len, a) => { const k = 2 * Math.PI / len, r = deg * Math.PI / 180; return { kx: k * Math.cos(r), kz: k * Math.sin(r), om: Math.sqrt(9.81 * k), a }; };
export const SWELL = [wave(-62, 74, 0.13), wave(-98, 43, 0.075), wave(-35, 24, 0.035), wave(-120, 14, 0.016)];
const smooth = (a, b, v) => { let t = (v - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
export const coastDamp = (d, amp = 1) => { const f = 0.12 + 0.2 * Math.min(1, Math.max(0, (amp - 2.2) / 3)); return smooth(1, 60, d) * (1 - f) + f; };   // in a gale the chop reaches the wall
export function swellHeight(x, z, t) { let h = 0; for (let i = 0; i < SWELL.length; i++) { const w = SWELL[i]; h += w.a * Math.sin(x * w.kx + z * w.kz - w.om * t); } return h; }

/** Distance to the shore on a coarse grid (metres, 0..64, 0 on land), by an exact-enough two-pass vector transform from the ground's void field. */
export function coastGrid(F, cell = 4, pad = 64) {
  const step = 2, x0 = F.x0 - pad, z0 = F.z0 - pad, w = Math.ceil(((F.W - 1) * step + pad * 2) / cell) + 1, h = Math.ceil(((F.H - 1) * step + pad * 2) / cell) + 1, d = new Float32Array(w * h), ox = new Float32Array(w * h).fill(1e4), oz = new Float32Array(w * h).fill(1e4);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = F.waterDist(x0 + i * cell, z0 + j * cell), k = j * w + i; if (v > -8) { ox[k] = 0; oz[k] = v < 0 ? -v : 0; } }
  const relax = (k, q, dx, dz) => { const a = Math.abs(ox[q]) + dx, b = Math.abs(oz[q]) + dz; if (a * a + b * b < ox[k] * ox[k] + oz[k] * oz[k]) { ox[k] = a; oz[k] = b; } };
  for (let j = 0; j < h; j++) { for (let i = 0; i < w; i++) { const k = j * w + i; if (i) relax(k, k - 1, cell, 0); if (j) { relax(k, k - w, 0, cell); if (i) relax(k, k - w - 1, cell, cell); if (i < w - 1) relax(k, k - w + 1, cell, cell); } } for (let i = w - 2; i >= 0; i--) relax(j * w + i, j * w + i + 1, cell, 0); }
  for (let j = h - 1; j >= 0; j--) { for (let i = w - 1; i >= 0; i--) { const k = j * w + i; if (i < w - 1) relax(k, k + 1, cell, 0); if (j < h - 1) { relax(k, k + w, 0, cell); if (i) relax(k, k + w - 1, cell, cell); if (i < w - 1) relax(k, k + w + 1, cell, cell); } } for (let i = 1; i < w; i++) relax(j * w + i, j * w + i - 1, cell, 0); }
  for (let k = 0; k < d.length; k++) d[k] = Math.min(64, Math.hypot(ox[k], oz[k]));
  const at = (x, z) => { const u = (x - x0) / cell, v = (z - z0) / cell; if (!(u >= 0 && v >= 0 && u < w - 1 && v < h - 1)) return 64; const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * w + i; return (d[k] * (1 - a) + d[k + 1] * a) * (1 - b) + (d[k + w] * (1 - a) + d[k + w + 1] * a) * b; };
  return { d, w, h, x0, z0, cell, at };
}
