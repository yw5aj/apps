// 植被与自然物。树冠 = 叶片卡团（球面法线）+ 里面一颗暗团；随风在着色器里动。
import { Clay, lerp, clamp, mix, noise3 } from './core.js';
import { PAL, FLW, make, flowersOn, rosette, bambooStems } from './parts.js';

const V3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
/** 一段会随风的枝干：弯曲折线。windH 树高，用来算摆幅 */
function limb(c, pts, r0, r1, { seg = 6, div = 6, c: col = PAL.bark, windH = 8, l = 'bark', snow = 0, k = 0.1, uv = 0.6 } = {}) {
  c.tube(pts, (t) => lerp(r0, r1, t), seg, { div, c: col, l, uv, caps: false, snow, bend: (x, y) => k * Math.pow(clamp(y / windH), 1.6) * windH * 0.25, sh: (x, y) => lerp(0.72, 1.05, clamp(y / 1.6)) });
}
/** 树冠一团 */
function puff(c, x, y, z, rx, ry, rz, n, size, o) {
  const q = o.core ?? 0.66; c.blob(rx * q, ry * q * 0.91, rz * q, { p: [x, y - ry * 0.14, z], c: o.inner || mix(o.c, '#0c1a10', 0.45), l: 'fabric', seg: 8, rings: 5, noise: o.core ? 0.9 : 0.4, bend: o.bendK * clamp(y / o.windH, 0.15, 1.6) });
  c.leaves(x, y, z, rx, ry, rz, n, size, o);
}
const leafStyle = { banyan: { l: 'leaf', c: '#2f5c30', c2: '#93b850' }, hack: { l: 'leafS', c: '#4a7434', c2: '#bccb62' }, gold: { l: 'leafS', c: '#b5701f', c2: '#f3c44a' }, camellia: { l: 'leafS', c: '#234d30', c2: '#5f8f48' }, poplar: { l: 'leafS', c: '#4f7f38', c2: '#c3d068' } };

/** 大青树（高山榕）：本主庙前的那棵。冠幅 s=1 约 11 米。seat 树下石圈座 */
export const banyan = make('banyan', (c, { s = 1, seat = true, ribbons = true, dens = 1 } = {}) => {
  const R = c.rng, H = 8.4; c.hit('circle', 0, 0, (seat ? 2.05 : 1) * s);
  c.at([0, 0, 0], [0, 0, 0], s, () => {
    // 多股拧在一起的主干 + 板根
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + R() * 0.3, tw = 0.9, r = R.range(0.3, 0.46); limb(c, [[Math.cos(a) * 1.35, -0.05, Math.sin(a) * 1.35], [Math.cos(a + 0.15) * 0.78, 0.35, Math.sin(a + 0.15) * 0.78], [Math.cos(a + tw * 0.5) * 0.52, 1.5, Math.sin(a + tw * 0.5) * 0.52], [Math.cos(a + tw) * 0.62, 3.1, Math.sin(a + tw) * 0.62]], r, r * 0.8, { seg: 7, div: 8, windH: H, k: 0 }); }
    c.lathe([[0.75, 0], [0.62, 1], [0.6, 2.4], [0.7, 3.2], [0.3, 3.7]], 9, { c: '#6b5a49', l: 'bark', uv: 0.5 });
    const tips = []; for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + 0.2, L = R.range(3.1, 4.3), y = R.range(4.7, 5.8), e = [Math.cos(a) * L, y, Math.sin(a) * L * 0.92]; limb(c, [[Math.cos(a) * 0.5, 2.8, Math.sin(a) * 0.5], [Math.cos(a) * L * 0.42, 3.9, Math.sin(a) * L * 0.42], e], 0.3, 0.1, { windH: H }); tips.push(e); }
    tips.push([0.2, 6.9, 0.2], [-1.5, 6.6, 1.0], [1.7, 6.5, -0.7], [1.2, 6.3, 1.5], [-0.9, 6.4, -1.4]); limb(c, [[0, 3, 0], [0.2, 5, 0], [0.3, 6.7, -0.2]], 0.4, 0.1, { windH: H });
    const o = { ...leafStyle.banyan, windH: H, bendK: 0.16, alt: '#c9cc5a', altP: 0.02 };
    tips.forEach(([x, y, z], i) => puff(c, x, y + 0.55, z, R.range(1.55, 2.0), R.range(1.05, 1.35), R.range(1.5, 1.9), Math.round(56 * dens), 0.98, o));
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.4, d = R.range(1.4, 2.6); puff(c, Math.cos(a) * d, R.range(5.9, 6.6), Math.sin(a) * d, 1.5, 1.05, 1.5, Math.round(34 * dens), 0.98, o); }
    for (let i = 0; i < 15; i++) { const a = R() * 6.283, d = R.range(1.3, 3.5), y0 = R.range(4, 4.9), y1 = i < 4 ? 0 : R.range(1.6, 3), x = Math.cos(a) * d, z = Math.sin(a) * d; c.tube([[x, y0, z], [x + R.range(-0.08, 0.08), (y0 + y1) / 2, z], [x + R.range(-0.12, 0.12), y1, z]], i < 4 ? 0.06 : 0.02, 4, { c: '#7f6a55', caps: false, bend: (X, Y) => (i < 4 ? 0 : (y0 - Y) * 0.12) }); } // 气根
    if (ribbons) for (let i = 0; i < 12; i++) { const a = R() * 6.283, x = Math.cos(a) * 0.86, z = Math.sin(a) * 0.86, y = R.range(1.2, 2.5); c.grid((u, v) => [x * 1.05 + (u - 0.5) * 0.09 * -Math.sin(a), y - (1 - v) * 0.6, z * 1.05 + (u - 0.5) * 0.09 * Math.cos(a)], 1, 3, { c: R.pick(['#d8432f', '#e6503a', '#c8402f']), l: 'fabric', bend: (X, Y) => (y - Y) * 0.5, fl: (X, Y) => (y - Y) * 0.06, ph: R() }); }
    if (ribbons) c.lathe([[0.93, 0], [0.98, 0.09], [0.93, 0.18]], 12, { p: [0, 1.5, 0], c: '#d8432f', l: 'fabric' });
    if (seat) { c.lathe([[1.45, 0], [2.02, 0], [2.02, 0.4], [1.45, 0.42]], 20, { c: '#d2c7b2', l: 'pebble', uv: 0.7, sh: [0, 0.72, 0.4, 1] }); for (let i = 0; i < 14; i++) { const a = ((i + 0.5) / 14) * 6.283; c.box(0.86, 0.11, 0.62, { p: [Math.sin(a) * 1.78, 0.38, Math.cos(a) * 1.78], r: [0, a, 0], c: i % 2 ? '#d6d0c2' : '#c6bfb0', l: 'rock', bev: 0.035, j: 0.01 }); } c.lathe([[0, 0.36], [1.5, 0.34]], 14, { c: '#77654d', l: 'soil', uv: 0.5 }); }
  });
});
/** 滇朴：高而舒展。autumn=1 金黄 */
export const hackberry = make('hackberry', (c, { s = 1, autumn = 0, dens = 1 } = {}) => { const o = { ...(autumn ? leafStyle.gold : leafStyle.hack), windH: 7, bendK: 0.17 }; treeP(c, { s, H: 7, trunk: 0.24, spread: 2.5, o, dens }); });
/** 通用阔叶树 */
export const tree = make('tree', (c, { s = 1, h = 5, spread = 1.7, c1 = '#3f6e35', c2 = '#a3bd58', dens = 1, leaf = 'leafS' } = {}) => treeP(c, { s, H: h, trunk: 0.17, spread, dens, o: { l: leaf, c: c1, c2, windH: h, bendK: 0.16 } }));
function treeP(c, { s, H, trunk, spread, o, dens = 1, fork = 0.42, leafK = 1 }) {
  const R = c.rng; c.hit('circle', 0, 0, (trunk + 0.12) * s);
  c.at([0, 0, 0], [0, R() * 6, 0], s, () => {
    const lean = [R.range(-0.25, 0.25), R.range(-0.2, 0.2)], y0 = H * fork, top = [lean[0], y0, lean[1]];
    c.lathe([[trunk * 1.9, -0.02], [trunk * 1.25, 0.18], [trunk, 0.5]], 8, { c: PAL.bark, l: 'bark', uv: 0.8, sh: [0, 0.65, 0.5, 0.85] }); limb(c, [[0, 0.3, 0], [lean[0] * 0.3, y0 * 0.5, lean[1] * 0.6], top], trunk, trunk * 0.72, { seg: 8, windH: H });
    const n = 6; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + R() * 0.5, L = spread * R.range(0.62, 0.92), y = H * R.range(0.62, 0.8), e = [top[0] + Math.cos(a) * L, y, top[2] + Math.sin(a) * L]; limb(c, [top, V3(top, e, 0.5).map((v, k) => (k === 1 ? v - 0.12 : v)), e], trunk * 0.55, 0.035, { seg: 5, windH: H, div: 5 }); puff(c, e[0], e[1] + 0.2, e[2], spread * R.range(0.46, 0.58), H * R.range(0.12, 0.155), spread * 0.52, Math.round(27 * dens), H * 0.15 * leafK, o); }
    puff(c, top[0], H * 0.88, top[2], spread * 0.66, H * 0.15, spread * 0.62, Math.round(36 * dens), H * 0.155 * leafK, o); puff(c, top[0] + 0.2, H * 0.74, top[2], spread * 0.75, H * 0.16, spread * 0.7, Math.round(28 * dens), H * 0.155 * leafK, o); limb(c, [top, [top[0], H * 0.8, top[2]]], trunk * 0.6, 0.04, { seg: 5, windH: H });
  });
}
/** 柳：垂条成帘 */
export const willow = make('willow', (c, { s = 1, green = true } = {}) => {
  const R = c.rng, H = 5.4; c.hit('circle', 0, 0, 0.4 * s); c.at([0, 0, 0], s, () => {
    const top = [0.5, 2.7, 0.1]; c.lathe([[0.42, 0], [0.3, 0.2], [0.24, 0.6]], 8, { c: PAL.bark, l: 'bark' }); limb(c, [[0, 0.3, 0], [0.12, 1.5, 0.05], top], 0.24, 0.2, { seg: 8, windH: H });
    const c1 = green ? '#6d9440' : '#a89a4e', c2 = green ? '#c4d86e' : '#e0cf7c';
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283, L = R.range(1.2, 1.8), y = R.range(4.2, 5), e = [top[0] + Math.cos(a) * L, y, top[2] + Math.sin(a) * L]; limb(c, [top, V3(top, e, 0.55).map((v, k) => (k === 1 ? v + 0.45 : v)), e], 0.11, 0.03, { seg: 5, windH: H });
      for (let k = 0; k < 7; k++) { const b = a + R.range(-0.9, 0.9), f = R.range(0.35, 1.25), x = top[0] + Math.cos(b) * L * f, z = top[2] + Math.sin(b) * L * f, h = R.range(1.9, 3.1), w = 1.15, y1 = y + R.range(-0.2, 0.55) - f * 0.25, ry = R() * 6.28, ph = R(), nx = Math.cos(b), nz = Math.sin(b); c.grid((u, v) => [(u - 0.5) * w, -(1 - v) * h, 0.16 * Math.sin((1 - v) * 1.6)], 1, 4, { p: [x, y1, z], r: [0, ry, 0], l: 'willow', rect: [0, 0, 1, 1], cf: (X, Y) => mix(c2, c1, clamp(-Y / h + 0.1)), bend: (X, Y) => clamp(-Y * 0.42 + 0.06, 0, 1.5), ph, nfn: () => [Math.sin(-ry) * nz + Math.cos(ry) * nx, 0.55, Math.cos(ry) * nz + Math.sin(ry) * nx] }); } }
    for (let i = 0; i < 4; i++) puff(c, top[0] + R.range(-0.7, 0.7), 4.95, top[2] + R.range(-0.6, 0.6), 0.9, 0.45, 0.85, 9, 0.75, { l: 'leafS', c: c1, c2, windH: H, bendK: 0.14 });
  });
});
/** 枯树/海边秃树。water=true 站在水里（底部带倒影感的暗色水线）；leaves 0..1 稀疏叶 */
export const deadTree = make('deadTree', (c, { s = 1, water = false, leaves = 0, h = 4.6, snow = 0 } = {}) => {
  const R = c.rng; c.hit('circle', 0, 0, 0.35 * s); const tips = []; c.at([0, 0, 0], [0, R() * 6, 0], s, () => {
    const col = '#8e8376'; if (!water) c.lathe([[0.42, -0.02], [0.26, 0.15], [0.17, 0.5]], 7, { c: col, l: 'bark' });
    const grow = (p, d, L, r, k) => { const e = [p[0] + d[0] * L, p[1] + d[1] * L, p[2] + d[2] * L], m = V3(p, e, 0.5).map((v) => v + R.range(-0.1, 0.1) * L); limb(c, [p, m, e], r, r * 0.6, { seg: k > 2 ? 6 : k > 1 ? 5 : 4, div: 4, c: col, windH: h * 1.3, snow, k: 0.08 }); if (!k) { tips.push(e); return; } const n = k > 2 ? 3 : 2 + (R() > 0.5 ? 1 : 0), a0 = R() * 6; for (let i = 0; i < n; i++) { const a = a0 + (i / n) * 6.283, sp = R.range(0.55, 0.9), q = [d[0] * 0.55 + Math.cos(a) * sp, Math.max(0.15, d[1] * 0.75 + R.range(-0.1, 0.25)), d[2] * 0.55 + Math.sin(a) * sp], l = Math.hypot(...q); grow(e, q.map((v) => v / l), L * R.range(0.62, 0.8), r * 0.58, k - 1); } };
    grow([0, water ? -0.8 : 0.3, 0], [R.range(-0.12, 0.12), 1, 0.05], h * 0.36 + (water ? 0.8 : 0), 0.19, 3);
    if (leaves) tips.forEach((t) => { if (R() < leaves) c.leaves(t[0], t[1] + 0.05, t[2], 0.42, 0.3, 0.42, 5, 0.5, { l: 'leafS', c: '#7d9148', c2: '#d3d57f', windH: h, bendK: 0.12 }); });
    if (water) c.lathe([[0.2, -0.02], [0.42, 0.005], [0.5, 0]], 12, { c: '#dfeceb', a: 0.5, m: 'glass' });
  });
});
/** 海里的柳/水杉样的树（才村、喜洲湿地那种站在水里的树） */
export const waterTree = (o = {}) => deadTree({ water: true, leaves: 0.95, h: 5, ...o });
/** 杨树：瘦高一根 */
export const poplar = make('poplar', (c, { s = 1, h = 9, autumn = 0 } = {}) => { const R = c.rng; c.hit('circle', 0, 0, 0.3 * s); c.at([0, 0, 0], s, () => { limb(c, [[0, 0, 0], [0.06, h * 0.4, 0], [0, h * 0.94, 0.04]], 0.19, 0.03, { seg: 7, windH: h, c: '#c5bfae' }); const o = { ...(autumn ? leafStyle.gold : leafStyle.poplar), windH: h, bendK: 0.18 }; for (let i = 0; i < 9; i++) { const t = i / 8, y = h * (0.26 + t * 0.7), r = (0.42 + 0.5 * Math.sin(Math.PI * clamp(t * 0.85 + 0.12))) * 0.95; puff(c, R.range(-0.14, 0.14), y, R.range(-0.14, 0.14), r, h * 0.085, r, 13, 0.86, o); } }); });
/** 华山松/云南松：一层层平展的针叶。snow 0..1 */
export const pine = make('pine', (c, { s = 1, h = 6.5, snow = 0 } = {}) => {
  const R = c.rng; c.hit('circle', 0, 0, 0.32 * s); c.at([0, 0, 0], [0, R() * 6, 0], s, () => { const lx = R.range(-0.5, 0.5), P = (t) => [lx * t * t + 0.1 * Math.sin(t * 5), h * t, 0.12 * Math.sin(t * 4)]; limb(c, [P(0), P(0.3), P(0.6), P(0.96)], 0.22, 0.05, { seg: 7, div: 8, c: '#8d6850', windH: h, snow: snow * 0.4 });
    for (let k = 0; k < 9; k++) { const t = 0.38 + (k / 8) * 0.6, a = k * 2.4 + R(), L = (1 - t) * 1.9 + 0.35, q = P(t), e = [q[0] + Math.cos(a) * L, q[1] + 0.15 + (1 - t) * 0.15, q[2] + Math.sin(a) * L]; limb(c, [q, e], 0.07, 0.025, { seg: 4, div: 2, c: '#8d6850', windH: h }); const rr = 0.62 + (1 - t) * 0.5; c.leaves(e[0] * 0.85 + q[0] * 0.15, e[1] + 0.12, e[2] * 0.85 + q[2] * 0.15, rr, 0.24, rr, 15, 0.72, { l: 'needle', c: '#2a5238', c2: '#7ba05a', upright: true, windH: h, bendK: 0.14, snow, hemi: true }); }
    c.leaves(P(1)[0], h * 0.98, 0, 0.5, 0.42, 0.5, 13, 0.7, { l: 'needle', c: '#2f5a3a', c2: '#86aa60', upright: true, windH: h, bendK: 0.16, snow }); });
});
/** 苍山冷杉：尖塔形。snow 0..1 带雪 */
export const fir = make('fir', (c, { s = 1, h = 7, snow = 0, dens = 1 } = {}) => {
  const R = c.rng; c.hit('circle', 0, 0, 0.35 * s); c.at([0, 0, 0], [0, R() * 6, 0], s, () => { limb(c, [[0, 0, 0], [0, h * 0.5, 0], [0, h, 0]], 0.2, 0.02, { seg: 6, div: 3, c: '#6d594a', windH: h });
    const tiers = 10; for (let k = 0; k < tiers; k++) { const t = k / (tiers - 1), y = h * (0.13 + t * 0.8), r = lerp(1.75, 0.3, Math.pow(t, 0.85)), n = Math.round(lerp(11, 5, t) * dens), ph = R();
      c.lathe([[r * 0.62, y - r * 0.32], [r * 0.3, y + 0.08], [0.02, y + h * 0.075]], 8, { c: '#1f3f30', sh: () => 0.9, snow: snow * 0.8, bend: 0.1 * t });
      for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + k * 0.7 + R() * 0.2, L = r * R.range(0.92, 1.12), w = L * 0.95 + 0.12, droop = 0.36 + R() * 0.14, sh = R.range(0.85, 1.12); c.grid((u, v) => { const d = u * L; return [d * Math.cos(a) - (v - 0.5) * w * Math.sin(a), y + 0.12 - d * droop * (0.5 + 0.6 * u) - Math.abs(v - 0.5) * w * 0.22, d * Math.sin(a) + (v - 0.5) * w * Math.cos(a)]; }, 2, 2, { l: 'fir', rect: [0, 0, 1, 1], cf: (X, Y, Z) => mix('#23483a', '#7a9d68', clamp(Math.hypot(X, Z) / r * 0.7) * sh), snow, bend: (X, Y, Z) => 0.05 * (y / h) + 0.05 * Math.hypot(X, Z), ph, nfn: () => [Math.cos(a) * 0.55, 0.85, Math.sin(a) * 0.55] }); } }
    if (snow > 0.3) c.blob(0.09, 0.2, 0.09, { p: [0, h - 0.05, 0], c: '#fff', l: 'snow', seg: 6 }); });
});
/** 山茶树（大理茶花），花 color */
export const camelliaTree = make('camelliaTree', (c, { s = 1, color = '#c8322f', bloom = 1 } = {}) => { const R = c.rng; c.hit('circle', 0, 0, 0.3 * s); c.at([0, 0, 0], s, () => { const H = 3; for (let i = 0; i < 3; i++) { const a = i * 2.1; limb(c, [[0, 0, 0], [Math.cos(a) * 0.12, 0.6, Math.sin(a) * 0.12], [Math.cos(a) * 0.45, 1.5, Math.sin(a) * 0.4]], 0.09, 0.035, { windH: H, seg: 6 }); } const o = { ...leafStyle.camellia, windH: H, bendK: 0.1 }; for (const [x, y, z, r] of [[0, 1.75, 0, 0.95], [0.55, 1.45, 0.3, 0.62], [-0.55, 1.5, 0.2, 0.65], [0, 2.3, -0.1, 0.62]]) { puff(c, x, y, z, r, r * 0.82, r, Math.round(26 * r), 0.62, o); flowersOn(c, x, y, z, r * 1.02, r * 0.86, Math.round(11 * r * bloom), 0.13, [color, mix(color, '#ff9a9a', 0.35), color]); } for (let i = 0; i < 9; i++) c.lathe([[0, 0.02], [0.09, 0.035], [0.05, 0.03], [0, 0.03]], 6, { p: [R.range(-1, 1), 0.01, R.range(-0.7, 1)], c: color }); }); });
/** 樱（苍山大学那种）。color 花色 */
export const cherry = make('cherry', (c, { s = 1, color = '#e2718f', color2 = '#fde3e8' } = {}) => treeP(c, { s, H: 4.8, trunk: 0.17, spread: 2.1, fork: 0.34, dens: 2.1, leafK: 0.86, o: { l: 'blossom', c: color, c2: color2, core: 0.4, inner: mix(color, '#7a3450', 0.42), windH: 4.8, bendK: 0.16 } }));
/** 灌木团；flower 传颜色则开花 */
export const bush = make('bush', (c, { s = 1, flower = '', c1 = '#35602f', c2 = '#8db352' } = {}) => { const R = c.rng; c.hit('circle', 0, 0, 0.5 * s); c.at([0, 0, 0], s, () => { for (let i = 0; i < 3; i++) { const x = (i - 1) * 0.36, r = R.range(0.38, 0.5); puff(c, x, r * 0.72, R.range(-0.1, 0.1), r, r * 0.8, r, 11, 0.5, { l: 'leafS', c: c1, c2, windH: 2, bendK: 0.08, hemi: true }); if (flower) flowersOn(c, x, r * 0.8, 0, r, r * 0.8, 6, 0.075, [flower]); } }); });
const tuft = (c, l, n, w, h, rect, c1, c2, spread, bendK = 0.35) => { const R = c.rng; for (let i = 0; i < n; i++) { const a = i * 2.4, d = Math.sqrt(i / n) * spread, k = R.range(0.8, 1.2), ph = R(); c.grid((u, v) => [(u - 0.5) * w * k, v * h * k, v * v * 0.12 * h], 1, 2, { p: [Math.cos(a) * d, -0.02, Math.sin(a) * d], r: [0, R() * 6.28, 0], l, rect: rect || [0, 0, 1, 1], cf: (x, y) => mix(c1, c2, clamp(y / h)), bend: (x, y) => (y / h) ** 2 * h * bendK, ph, nfn: () => [0, 0.9, 0.45] }); } };
export const grassTuft = make('grassTuft', (c, { s = 1, c1 = '#567a35', c2 = '#b3c566' } = {}) => c.at([0, 0, 0], s, () => tuft(c, 'grass', 4, 0.75, 0.55, null, c1, c2, 0.16)));
export const reeds = make('reeds', (c, { s = 1, n = 9 } = {}) => c.at([0, 0, 0], s, () => { tuft(c, 'reed', n, 1.25, 2.1, null, '#8f9a55', '#fbf0d2', 0.7, 0.32); tuft(c, 'grass', 5, 1.1, 1.1, null, '#5d7a3c', '#aab75f', 0.6); }));
/** 格桑花丛 */
export const cosmos = make('cosmos', (c, { s = 1, n = 7, spread = 0.6 } = {}) => c.at([0, 0, 0], s, () => { const R = c.rng; for (const col of ['#e85f96', '#f7eef2', '#c43a7c', '#f3a8c4']) tuft(c, 'flowers', Math.ceil(n / 3), 0.62, 0.8, FLW[0], mix('#7fae62', col, 0.35), col, spread, 0.3); tuft(c, 'grass', 3, 0.7, 0.4, null, '#4f7435', '#9db55a', spread * 0.7); }));
export const daisies = make('daisies', (c, { s = 1, spread = 0.45 } = {}) => c.at([0, 0, 0], s, () => tuft(c, 'flowers', 5, 0.6, 0.5, FLW[2], '#8fb06a', '#ffffff', spread)));
/** 作物块：成行成垄。kind rape 油菜花 | rice 稻 | riceGold 熟稻 | seedling 秧田(带水) | veg 菜地 | corn */
export const crop = make('crop', (c, { kind = 'rape', w = 6, d = 4, dens = 1, ridge = true } = {}) => {
  const R = c.rng, K = { rape: ['flowers', FLW[1], 0.85, '#6f9a3c', '#ffd92e', 0.3], rice: ['grass', null, 0.62, '#4f8433', '#b9d45a', 0.29], riceGold: ['grass', null, 0.72, '#a07b2c', '#f3cd58', 0.29], seedling: ['grass', null, 0.36, '#4f8f3a', '#bfe068', 0.42], veg: ['fan', null, 0.34, '#3d7a37', '#a7d06a', 0.46], corn: ['grass', null, 1.5, '#4d7f33', '#a8c552', 0.42] }[kind], [l, rect, h, c1, c2, gap0] = K, gap = gap0 / Math.sqrt(dens);
  if (kind === 'seedling') { c.box(w, 0.06, d, { p: [0, -0.04, 0], c: '#6d5a42', l: 'soil', bev: 0 }); c.grid((u, v) => [(u - 0.5) * w, 0.07, (0.5 - v) * d], 1, 1, { c: '#86bfd0', a: 0.6, m: 'glass', ro: 0.12 }); } else c.box(w, 0.12, d, { p: [0, -0.08, 0], c: '#80694c', l: 'soil', uv: 0.5, bev: 0.02 });
  const nz = Math.max(1, Math.floor(d / gap)), nx = Math.max(1, Math.floor(w / (gap * 1.15)));
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = ((i + 0.5 + R.range(-0.2, 0.2)) / nx - 0.5) * w, z = ((j + 0.5) / nz - 0.5) * d, k = R.range(0.85, 1.15), flat = kind === 'veg', q = 1 + noise3(x * 0.4, 1, z * 0.4) * 0.16, ph = (x * 0.13 + z * 0.09) % 1; if (flat) { for (const ry of [0, 1.2]) c.quad(0.5 * k, 0.5 * k, { p: [x, 0.05 + ry * 0.05, z + 0.24], r: [-1.25, ry * 0.2, 0], l, rect: [0, 0, 1, 1], c: mix(c1, c2, R() * 0.7 + 0.2), nfn: () => [0, 0.4, 1] }); continue; } c.grid((u, v) => [(u - 0.5) * gap * 2.1 * k, v * h * k * q, v * v * 0.08], 1, 2, { p: [x, 0, z], r: [0, R.range(-0.5, 0.5), 0], l, rect: rect || [0, 0, 1, 1], cf: (X, y) => mix(c1, c2, Math.pow(clamp(y / h), 1.3)), bend: (X, y) => (y / h) ** 2 * h * 0.34, ph, nfn: () => [0, 0.92, 0.4] }); }
  if (ridge) { for (const s of [-1, 1]) { c.box(w + 0.5, 0.2, 0.3, { p: [0, -0.05, s * (d / 2 + 0.12)], c: '#94835f', l: 'soil', bev: 0.07, j: 0.02 }); c.box(0.3, 0.2, d, { p: [s * (w / 2 + 0.12), -0.05, 0], c: '#94835f', l: 'soil', bev: 0.07 }); } }
});
export const ricePaddy = (o = {}) => crop({ kind: 'rice', ...o });
export const rapeField = (o = {}) => crop({ kind: 'rape', ...o });
/** 海菜花：漂在水面的白花（y=0 是水面） */
export const ottelia = make('ottelia', (c, { r = 1.4, n = 16 } = {}) => { const R = c.rng; for (let i = 0; i < n; i++) { const a = R() * 6.28, d = Math.sqrt(R()) * r, x = Math.cos(a) * d, z = Math.sin(a) * d, k = R.range(0.09, 0.13); c.tube([[x + R.range(-0.3, 0.3), -0.7, z + R.range(-0.2, 0.2)], [x, 0, z]], 0.012, 3, { c: '#7f9c58', caps: false }); for (let q = 0; q < 3; q++) { const b = q * 2.094 + a; c.blob(k * 0.78, 0.018, k * 0.62, { p: [x + Math.cos(b) * k * 0.62, 0.035, z + Math.sin(b) * k * 0.62], r: [0, -b, 0.22], c: '#ffffff', seg: 7, rings: 3 }); } c.blob(k * 0.34, k * 0.22, k * 0.34, { p: [x, 0.05, z], c: '#f3c63a', seg: 6, rings: 3 }); } for (let i = 0; i < n * 0.5; i++) { const a = R() * 6.28, d = Math.sqrt(R()) * r, L = R.range(0.4, 0.8); c.grid((u, v) => [(u - 0.5) * L, 0.006, (v - 0.5) * 0.09 * Math.sin(Math.PI * clamp(u, 0.05, 0.95))], 4, 1, { p: [Math.cos(a) * d, 0, Math.sin(a) * d], r: [0, R() * 6, 0], c: '#6d9148', ro: 0.4 }); } });
export const succulents = make('succulents', (c, { n = 14, r = 0.45, planter = true } = {}) => { const R = c.rng; if (planter) { c.box(r * 2.3, 0.22, r * 1.3, { c: '#8a6a4c', l: 'plank', uv: 1 }); c.box(r * 2.15, 0.04, r * 1.15, { p: [0, 0.19, 0], c: '#5d4c3a', l: 'soil', bev: 0 }); } for (let i = 0; i < n; i++) rosette(c, R.range(-0.85, 0.85) * r, planter ? 0.22 : 0, R.range(-0.42, 0.42) * r, R.range(0.07, 0.13), R.pick(['#8fb58a', '#c48f9f', '#7fa7a0', '#c7c48a', '#9a86ae', '#d9a48f'])); });
/** 岩石 */
export const rock = make('rock', (c, { s = 1, color = '#c2bcae', moss = 0.3, snow = 0, flat = 0.7, collide = true } = {}) => { const R = c.rng, sd = R() * 40; if (collide) c.hit('circle', 0, 0, 0.55 * s); c.at([0, 0, 0], [0, R() * 6, 0], s, () => { const fn = (rx, ry, rz, p, q) => c.grid((u, v) => { const a = u * 6.283, th = Math.PI * (1 - v), x = Math.sin(th) * Math.sin(a), y = Math.cos(th), z = Math.sin(th) * Math.cos(a), k = 1 + 0.3 * noise3(x * 1.6 + q, y * 1.6, z * 1.6 + q) + 0.12 * noise3(x * 4 + q, y * 4, z * 4); return [x * rx * k, Math.max(-0.12, y * ry * k * (y > 0 ? 1 : 0.4)), z * rz * k]; }, 9, 6, { p, wrapU: true, facet: true, uvw: [4, 2], l: 'rock', uv: 0.5, snow, cf: (x, y, z, nx, ny) => mix(color, '#6f7f4a', ny > 0.45 && noise3(x * 3, y * 3, z * 3 + q) > 0.5 - moss ? 0.55 : 0), sh: (x, y) => lerp(0.68, 1.05, clamp(y / (ry * 0.7))) }); fn(0.62, 0.62 * flat, 0.52, [0, 0, 0], sd); if (R() < 0.75) fn(0.3, 0.3 * flat, 0.28, [R.range(-0.6, 0.6), 0, 0.38], sd + 5); }); });
export const rocks = make('rocks', (c, { n = 5, r = 1.2, snow = 0, color } = {}) => { /* 一堆 */ const R = c.rng; c.hit('circle', 0, 0, r * 0.8); for (let i = 0; i < n; i++) { const a = R() * 6.28, d = R() * r * 0.7, k = R.range(0.25, 0.6), q = R() * 40; c.grid((u, v) => { const b = u * 6.283, th = Math.PI * (1 - v), x = Math.sin(th) * Math.sin(b), y = Math.cos(th), z = Math.sin(th) * Math.cos(b), m = 1 + 0.32 * noise3(x * 1.6 + q, y * 1.6, z * 1.6); return [x * k * m * 1.1, Math.max(-0.1, y * k * m * 0.75), z * k * m]; }, 8, 5, { p: [Math.cos(a) * d, 0, Math.sin(a) * d], wrapU: true, facet: true, uvw: [3, 2], l: 'rock', c: color || R.pick(['#bdb8ab', '#a9a69d', '#cdc4b0']), snow, sh: (x, y) => lerp(0.68, 1.05, clamp(y / (k * 0.6))) }); } });
export const snowPile = make('snowPile', (c, { s = 1 } = {}) => { const R = c.rng; for (let i = 0; i < 3; i++) c.blob(R.range(0.5, 0.9) * s, R.range(0.22, 0.36) * s, R.range(0.45, 0.7) * s, { p: [R.range(-0.5, 0.5) * s, 0, R.range(-0.25, 0.25) * s], c: '#fafcff', l: 'snow', uv: 0.6, noise: 0.22, seg: 12, cut: -0.12, sh: (x, y) => lerp(0.86, 1.02, clamp(y / (0.2 * s))) }); });
export const leafPile = make('leafPile', (c, { s = 1, color = 'gold' } = {}) => { const R = c.rng, C = color === 'gold' ? ['#e0a02e', '#c9742a', '#f0c552', '#a85a2a'] : ['#7d8a45', '#a89a4e', '#8a6a3a']; c.blob(0.62 * s, 0.17 * s, 0.5 * s, { c: '#8a5a2a', noise: 0.3, seg: 9, cut: -0.1 }); for (let i = 0; i < 46; i++) { const a = R() * 6.28, d = Math.sqrt(R()) * 0.85 * s, k = R.range(0.07, 0.12), y = 0.2 * s * Math.max(0, 1 - (d / (0.72 * s)) ** 2) + 0.02; c.mesh([-k, 0, 0, 0, 0.02, -k * 0.55, k, 0, 0, 0, 0.025, k * 0.55], [0, 0, 0, 0, 0, 0, 0, 0], [0, 3, 1, 1, 3, 2], { p: [Math.cos(a) * d, y, Math.sin(a) * d], r: [R.range(-0.4, 0.4), R() * 6, R.range(-0.4, 0.4)], c: R.pick(C) }); } });
export const bambooGrove = make('bambooGrove', (c, { n = 9, r = 0.9, h = 4.2 } = {}) => { c.hit('circle', 0, 0, r); bambooStems(c, n, r, h, 0.045, 8, 0.85); for (let i = 0; i < 6; i++) c.blob(0.3, 0.05, 0.26, { p: [c.rng.range(-r, r), 0, c.rng.range(-r, r)], c: '#a08a55', l: 'soil', seg: 7, noise: 0.3 }); });
/** 荷叶/睡莲（公园水面） */
export const lotus = make('lotus', (c, { n = 9, r = 1.2 } = {}) => { const R = c.rng; for (let i = 0; i < n; i++) { const a = R() * 6.28, d = Math.sqrt(R()) * r, k = R.range(0.2, 0.34), up = R() < 0.4 ? R.range(0.15, 0.4) : 0.02; if (up > 0.1) c.tube([[Math.cos(a) * d, -0.2, Math.sin(a) * d], [Math.cos(a) * d, up, Math.sin(a) * d]], 0.013, 4, { c: '#6b8a4a' }); c.lathe([[0, 0], [k * 0.6, 0.02], [k, up > 0.1 ? 0.09 : 0.015]], 11, { p: [Math.cos(a) * d, up, Math.sin(a) * d], c: R.pick(['#5f9150', '#79a85a', '#4f8048']), bend: up * 0.2, sh: (x, y, z) => 0.8 + 0.25 * Math.hypot(x, z) / k }); if (i % 4 === 0) flowersOn(c, Math.cos(a) * d + 0.2, up + 0.2, Math.sin(a) * d, 0.01, 0.01, 1, 0.13, ['#f3a5bd']); } });
