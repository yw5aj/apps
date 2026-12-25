// Ground-projected night light map: every lamp and shopfront is stamped into one top-down texture that all materials read (see sky_shaders.js).
// Stored as sqrt(irradiance) so 8 bits are enough. createGlow() is pure CPU work and testable without WebGL.
import { hex } from './sky_palette.js';

const NEON = ['ff5a6e', '3fd0ff', 'ff9a3c', 'ffd27a', 'b478ff', '46e6b4', 'ff6fb4', 'ffe2ae', 'ffcf8a'];
const WARM = hex('ffb566'), WHITE = hex('ffddb4'), COOL = hex('cfe4ff');
const parse = (c) => Array.isArray(c) ? c : typeof c === 'number' ? hex(c.toString(16).padStart(6, '0')) : hex(String(c || 'ffb566').replace('#', '').slice(0, 6));
const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

export function createGlow(bounds, metresPerTexel = 1.9) {
  const pad = 30, x0 = bounds.minX - pad, z0 = bounds.minZ - pad, wm = bounds.maxX - bounds.minX + pad * 2, dm = bounds.maxZ - bounds.minZ + pad * 2;
  const w = Math.round(wm / metresPerTexel), h = Math.round(dm / metresPerTexel), sx = w / wm, sz = h / dm;
  const acc = new Float32Array(w * h * 3), data = new Uint8Array(w * h * 4);
  function stamp(x, z, r, c, i, soft = 0.36) {
    const u = (x - x0) * sx - 0.5, v = (z - z0) * sz - 0.5, ru = r * sx, rv = r * sz, core = (r * soft) ** 2;
    const u0 = Math.max(1, Math.ceil(u - ru)), u1 = Math.min(w - 2, Math.floor(u + ru)), v0 = Math.max(1, Math.ceil(v - rv)), v1 = Math.min(h - 2, Math.floor(v + rv));
    for (let q = v0; q <= v1; q++) for (let p = u0; p <= u1; p++) {
      const dx = (p - u) / sx, dz = (q - v) / sz, d2 = dx * dx + dz * dz, win = 1 - d2 / (r * r); if (win <= 0) continue;
      const e = i * win * win / (1 + d2 / core), k = (q * w + p) * 3; acc[k] += c[0] * e; acc[k + 1] += c[1] * e; acc[k + 2] += c[2] * e;
    }
  }
  const enc = (e) => Math.round(255 * Math.sqrt(Math.min(1, Math.max(0, e) / (1 + Math.max(0, e) * 0.25) / 1.6)));
  return {
    w, h, data, rect: [x0, z0, 1 / wm, 1 / dm], stamp,
    add(x, z, r = 14, color = 'ffb566', i = 1) { stamp(x, z, r, parse(color), i); },
    encode() { for (let k = 0, j = 0; k < acc.length; k += 3, j += 4) { for (let c = 0; c < 3; c++) { const e = acc[k + c]; data[j + c] = Math.round(255 * Math.sqrt(e / (1 + e * 0.25) / 1.6 > 1 ? 1 : e / (1 + e * 0.25) / 1.6)); } data[j + 3] = 255; } return data; },
    /** Re-encode only the texels within r of a point (a lamp went out or came back). The paved mask in alpha stays. */
    encodeAt(x, z, r) { const p0 = Math.max(0, Math.floor((x - r - x0) * sx)), p1 = Math.min(w - 1, Math.ceil((x + r - x0) * sx)), q0 = Math.max(0, Math.floor((z - r - z0) * sz)), q1 = Math.min(h - 1, Math.ceil((z + r - z0) * sz)); for (let q = q0; q <= q1; q++) for (let p = p0; p <= p1; p++) { const k = q * w + p; for (let c = 0; c < 3; c++) data[k * 4 + c] = enc(acc[k * 3 + c]); } },
    /** Irradiance at a point, decoded the way the shader sees it. */
    at(x, z) { const p = Math.floor((x - x0) * sx), q = Math.floor((z - z0) * sz); if (p < 0 || q < 0 || p >= w || q >= h) return [0, 0, 0]; const k = (q * w + p) * 4; return [0, 1, 2].map((c) => (data[k + c] / 255) ** 2); },
  };
}

/** Walk a polyline and call fn(x, z, nx, nz, index) every `step` metres. */
export function walk(pts, step, fn, start = step / 2) {
  let s = start, i = 0;
  for (let k = 1; k < pts.length; k++) {
    const [ax, az] = pts[k - 1], [bx, bz] = pts[k], L = Math.hypot(bx - ax, bz - az); if (L < 1e-6) continue; const dx = (bx - ax) / L, dz = (bz - az) / L;
    while (s < L) { fn(ax + dx * s, az + dz * s, -dz, dx, i++); s += step; } s -= L;
  }
}
export function autoLamps(MAP) {
  const out = [];
  for (const r of MAP.roads || []) {
    if (r.tunnel) { walk(r.pts, 9, (x, z) => out.push({ x, z, r: 13, color: WHITE, i: 1.1 })); continue; }
    if (r.cls === 'path') continue; const wide = r.width > 12, off = r.width / 2 + 0.9, step = r.cls === 'service' ? 30 : wide ? 15 : 17;
    walk(r.pts, step, (x, z, nx, nz, i) => { const s = i % 2 ? 1 : -1; out.push({ x: x + nx * off * s, z: z + nz * off * s, r: wide ? 19 : 15, color: r.cls === 'primary' ? WHITE : WARM, i: r.cls === 'service' ? 0.6 : 1 }); });
  }
  for (const p of MAP.paths || []) walk(p.pts, 21, (x, z) => out.push({ x, z, r: 9, color: WARM, i: 0.55 }));
  return out;
}
/** Shopfront, mall and hotel spill light around the ground floor. */
export function stampFacades(glow, MAP) {
  const gain = { shop: 1, mall: 1.15, hotel: 0.75, office: 0.5, canopy: 0.5, highrise: 0.28, landmark: 0.8, apartment: 0.16, townhouse: 0.2, villa: 0.16, school: 0.15 };
  let n = 0;
  for (const b of MAP.buildings || []) {
    const g = gain[b.kind]; if (!g) continue; const seed = (b.seed ?? b.id?.length ?? 1) * 1.37 + b.poly[0][0], shop = b.kind === 'shop' || b.kind === 'mall', ring = [...b.poly, b.poly[0]];
    let area = 0; for (let i = 1; i < ring.length; i++) area += ring[i - 1][0] * ring[i][1] - ring[i][0] * ring[i - 1][1]; const out = area > 0 ? -1 : 1;
    walk(ring, 5.5, (x, z, nx, nz, i) => {
      const bay = Math.floor(i / 2), k = hash(seed + bay * 3.1), col = shop && k > 0.42 ? hex(NEON[Math.floor(hash(seed + bay) * NEON.length)]).map((c, q) => b.kind === 'mall' ? c * 0.45 + WHITE[q] * 0.55 : c * 0.8 + WHITE[q] * 0.2) : k > 0.8 ? COOL : WHITE;
      glow.stamp(x + nx * out * 1.6, z + nz * out * 1.6, shop ? 9 : 7, col, g * (0.35 + 0.65 * k) * 0.8, 0.45); n++;
    });
  }
  return n;
}
/** Alpha channel: 255 where the ground is paved (wet reflections belong there), 0 on lawns, sand and water. Needs a canvas; in node everything stays paved. */
export function hardMask(glow, MAP) {
  if (typeof document === 'undefined' || !MAP) return; const c = document.createElement('canvas'); c.width = glow.w; c.height = glow.h; const g = c.getContext('2d', { willReadFrequently: true }), [x0, z0, iw, id] = glow.rect;
  g.setTransform(iw * glow.w, 0, 0, id * glow.h, -x0 * iw * glow.w, -z0 * id * glow.h);
  const path = (p) => { g.beginPath(); p.forEach(([x, z], i) => i ? g.lineTo(x, z) : g.moveTo(x, z)); }, fill = (p, col) => { path(p); g.closePath(); g.fillStyle = col; g.fill(); };
  for (const l of MAP.land || []) { fill(l.outer, '#fff'); for (const h of l.holes || []) fill(h, '#000'); }
  for (const a of MAP.areas || []) if (['park', 'forest', 'grass', 'pitch', 'sand', 'construction'].includes(a.kind)) fill(a.poly, '#000');
  for (const w of MAP.water || []) fill(w.poly, '#000'); for (const p of MAP.piers || []) fill(p.poly, '#fff'); g.strokeStyle = '#fff'; g.lineJoin = 'round';
  for (const r of [...(MAP.roads || []), ...(MAP.paths || [])]) { g.lineWidth = r.width + (r.cls && r.cls !== 'path' ? 6 : 0); path(r.pts); g.stroke(); }
  const d = g.getImageData(0, 0, glow.w, glow.h).data; for (let i = 3; i < d.length; i += 4) glow.data[i] = d[i - 3];
}
