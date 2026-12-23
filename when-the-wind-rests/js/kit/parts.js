// 共用色板、图集坐标、小零件（都往传进来的 Clay 上捏，方便拼进大件里，不增加 draw call）
import { Clay, lerp, clamp, mix } from './core.js';
import { boardRect, signRect, brushText, FONT } from './signs.js';

export const PAL = {
  wall: '#fffcf4', wallOld: '#ece3d0', tile: '#b9bfc0', tileOld: '#b3b2a6', wood: '#94613d', woodDark: '#643f29', woodRed: '#8e3f2a', woodOld: '#a58a6c', woodPale: '#d2a876',
  stone: '#c9c3b6', stoneDark: '#9b968c', brick: '#aab2b6', indigo: '#24446f', indigoDeep: '#182f52', cinnabar: '#c8402f', ochre: '#e0a83a', cream: '#f3ecdc', ink: '#1c1a1a', moss: '#5d7a52', post: '#2f7d4f',
  leaf: '#4f7d3d', leaf2: '#a3b957', bark: '#7d6a57', metal: '#8b9092', dark: '#33302e', rope: '#b79a6b', gold: '#d9ae58', paper: '#f1e6c8', warmGlow: '#ffd08a',
};
/** 包装：part(c,opts) → 可独立使用的件函数 */
export const make = (name, part) => (o = {}) => { const c = new Clay(o.seed ?? 1); part(c, o); return c.build(name); };

// 图集矩形（u0,v0,u1,v1）
const px = (x0, y0, x1, y1) => [x0 / 512, 1 - y1 / 512, x1 / 512, 1 - y0 / 512];
export const MUR = { A: px(0, 1, 512, 103), B: px(0, 105, 512, 167), C: px(0, 169, 512, 207), D: px(0, 209, 512, 255), gable: px(3, 260, 253, 509), scene: px(263, 261, 505, 383), round1: px(265, 391, 375, 501), round2: px(391, 391, 501, 501) };
export const WIN = [px(1, 1, 255, 255), px(257, 1, 511, 255), px(1, 257, 255, 511), px(257, 257, 511, 511)];
export const DOOR = [0, 1, 2, 3].map((i) => px(i * 128 + 1, 1, i * 128 + 127, 511));
export const JIAMA = Array.from({ length: 16 }, (_, i) => px((i % 8) * 64 + 2, Math.floor(i / 8) * 112 + 2, (i % 8) * 64 + 62, Math.floor(i / 8) * 112 + 110));
export const LETTER = Array.from({ length: 8 }, (_, i) => px((i % 4) * 128 + 2, 224 + Math.floor(i / 4) * 88 + 2, (i % 4) * 128 + 126, 224 + Math.floor(i / 4) * 88 + 86));
export const POSTER = [0, 1, 2, 3].map((i) => px(i * 128 + 3, 403, i * 128 + 125, 509));
export const SCREEN = [px(1, 1, 255, 255), px(257, 1, 511, 255), px(1, 257, 255, 511), px(257, 257, 511, 511)];
export const GOODS = SCREEN;
export const HUA = [px(1, 1, 255, 255), px(257, 1, 511, 255), px(1, 257, 255, 511), px(257, 257, 511, 511)];
export const FLW = [px(2, 2, 254, 254), px(258, 2, 510, 254), px(2, 258, 254, 510), px(258, 258, 510, 510)];
/** 横向重复 n 次的图集条 */
export const rep = (r, n) => [r[0], r[1], r[0] + (r[2] - r[0]) * n, r[3]];

// ───────── 小零件 ─────────
/** 灯笼：挂点在原点，向下垂。s 尺寸, color 纸色, text 字 */
export function lanternP(c, { p = [0, 0, 0], s = 1, color = '#d8452f', drop = 0.25, long = false, text = '', glow = 1.7, light = true } = {}) {
  const H = (long ? 0.62 : 0.4) * s, R = (long ? 0.17 : 0.25) * s, ph = c.rng();
  c.at(p, (c) => {
    const bend = (x, y) => Math.min(0.5, -y * 0.3 + 0.02);
    c.with({ bend, ph }, () => {
      c.tube([[0, 0, 0], [0, -drop, 0]], 0.012, 4, { c: PAL.dark, caps: false });
      const y0 = -drop - H, n = 5, pts = [];
      for (let i = 0; i <= n; i++) { const t = i / n; pts.push([R * (0.5 + 0.5 * Math.pow(Math.sin(Math.PI * clamp(t, 0.03, 0.97)), 0.6)), y0 + t * H]); }
      c.lathe(pts, 10, { c: color, g: glow, l: 'fabric', uv: 1, ro: 0.7, sh: (x, y, z) => 0.86 + 0.2 * Math.abs(Math.cos(Math.atan2(x, z) * 5)) });
      for (const y of [y0 - 0.035 * s, y0 + H - 0.01 * s]) c.cyl(R * 0.52, R * 0.52, 0.045 * s, 8, { p: [0, y, 0], c: '#3b2a1e', bev: 0.006 });
      c.tube([[0, y0, 0], [0, y0 - 0.2 * s, 0]], 0.018 * s, 5, { c: PAL.ochre });
      if (text) c.grid((u, v) => { const a = (u - 0.5) * 1.5, y = (v - 0.5) * R * 1.25, r = R * (1 - 0.18 * Math.pow((2 * y) / H, 2)) + 0.012; return [Math.sin(a) * r, y0 + H / 2 + y, Math.cos(a) * r]; }, 6, 4, { l: 'sign', c: '#fff', rect: signRect(`lan|${text}`, 100, 96, (x, w, h) => { x.clearRect(-3, -3, w + 6, h + 6); brushText(x, text, w / 2, h / 2, 82, '#2a120c'); }) }); // 字贴着灯面弯，底透明
    });
    if (light) c.light(0, -drop - H / 2, 0.1, '#ffb066', 1.1 * s, 6);
  });
}
/** 横匾/挂牌：背板+字。底边中点为原点 */
export function boardP(c, text, { p = [0, 0, 0], r, w = 2, h = 0.6, style = 'wood', sub = '', vertical = false, glow = 0.35, tilt = 0.12 } = {}) {
  c.at(p, r || [tilt, 0, 0], (c) => {
    const col = { wood: '#5a3823', dark: '#2b2320', red: '#7e2a1f', indigo: '#1d355a', white: '#a98a62', paper: '#a98a62', green: '#29503a', light: '#9a7046', neon: '#201c2a' }[style] || '#5a3823';
    c.box(w + 0.09, h + 0.09, 0.07, { p: [0, -0.045, 0], c: col, l: 'wood', bev: 0.02 });
    c.quad(w, h, { p: [0, 0, 0.041], l: 'sign', rect: boardRect(text, { style, w: Math.round(clamp(vertical ? 100 : (w / h) * 96, 72, 560)), h: Math.round(vertical ? clamp((h / w) * 100, 100, 480) : 96), sub, vertical }), g: glow, ro: 0.6 });
  });
}
/** 甲马纸挂串：沿 x 方向挂在一条线上，宽 w */
export function jiamaString(c, { p = [0, 0, 0], r, w = 3, n = 0, s = 0.26, sag = 0.08, seed = 0 } = {}) {
  const R = c.rng, N = n || Math.round(w / (s * 1.25));
  c.at(p, r || [0, 0, 0], (c) => {
    const Y = (t) => -sag * 4 * t * (1 - t);
    c.tube(Array.from({ length: 7 }, (_, i) => [(i / 6 - 0.5) * w, Y(i / 6), 0]), 0.008, 3, { c: PAL.rope, caps: false });
    for (let i = 0; i < N; i++) {
      const t = (i + 0.5) / N, k = s * R.range(0.85, 1.1), ph = R();
      c.grid((u, v) => [(t - 0.5) * w + (u - 0.5) * k, Y(t) - (1 - v) * k * 1.7, (1 - v) * (1 - v) * 0.05 * (R() > 2 ? 1 : 1)], 1, 2, { l: 'papers', rect: JIAMA[Math.floor(R() * 16)], bend: (x, y) => clamp(-y * 0.9, 0, 0.6), fl: (x, y) => clamp(-y * 0.14, 0, 0.1), ph, g: 0.12, r: [0, R.range(-0.25, 0.25), R.range(-0.05, 0.05)] });
    }
  });
}
/** 信件/明信片用小夹子挂成一串，两端点 a→b */
export function letterString(c, a, b, { n = 9, s = 0.24, sag = 0.18 } = {}) {
  const R = c.rng, P = (t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), lerp(a[2], b[2], t)];
  c.tube(Array.from({ length: 9 }, (_, i) => P(i / 8)), 0.009, 3, { c: PAL.rope, caps: false });
  const yaw = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
  for (let i = 0; i < n; i++) {
    const q = P((i + 0.5) / n), k = s * R.range(0.8, 1.15), post = R() < 0.35;
    c.at(q, [0, yaw + R.range(-0.2, 0.2), R.range(-0.09, 0.09)], (c) => {
      c.quad(k * (post ? 0.9 : 1.15), k * 0.78, { p: [0, -k * 0.78 + 0.01, 0.006], l: 'papers', rect: post ? POSTER[Math.floor(R() * 4)] : LETTER[Math.floor(R() * 8)], bend: 0.12, fl: 0.03, ph: R(), g: 0.12 });
      c.box(0.022, 0.06, 0.022, { p: [0, -0.03, 0.01], c: PAL.woodPale, bev: 0 });
    });
  }
}
/** 门帘/布幌：上端固定，宽 w 高 h；l 可用 dye:* 或 fabric；text 有字时走文字图集 */
export function clothP(c, { p = [0, 0, 0], r, w = 0.9, h = 0.7, color = PAL.indigo, pattern = 'plain', text = '', split = 1, rod = true, fg = '#f3ecdc', sway = 0.9, scallop = false } = {}) {
  c.at(p, r || [0, 0, 0], (c) => {
    const ph = c.rng();
    if (rod) c.tube([[-w / 2 - 0.08, 0, 0], [w / 2 + 0.08, 0, 0]], 0.022, 6, { c: PAL.wood });
    for (let k = 0; k < split; k++) {
      const ww = w / split - (split > 1 ? 0.03 : 0), x0 = ((k + 0.5) / split - 0.5) * w;
      const rect = text ? signRect(`cl|${text}|${color}|${fg}|${w}x${h}|${split}|${k}`, Math.round(clamp(ww * 200, 60, 320)), Math.round(clamp(h * 200, 60, 420)), (x, W, H) => {
        x.fillStyle = color; x.fillRect(-3, -3, W + 6, H + 6); for (let i = 0; i < 50; i++) { x.fillStyle = `rgba(255,255,255,${0.04 * (i % 3)})`; x.fillRect(0, (i * H) / 50, W, 1); }
        const chars = [...text], per = split > 1 ? [chars[k] ?? ''] : chars, vert = H > W * 1.2;
        x.strokeStyle = fg; x.globalAlpha = 0.6; x.lineWidth = 3; x.strokeRect(W * 0.06, H * 0.05, W * 0.88, H * 0.9); x.globalAlpha = 1;
        brushText(x, per.join(''), W / 2, H / 2, vert ? Math.min(W * 0.7, (H * 0.8) / per.length) : Math.min(H * 0.6, (W * 0.84) / per.length), fg, { vertical: vert });
      }) : [k / split, 0, (k + 1) / split, Math.min(1, h / w)].map((v, i) => (i % 2 ? v : v));
      const dye = !text;
      c.grid((u, v) => [x0 + (u - 0.5) * ww, -(1 - v) * (h + (scallop ? 0.05 * Math.abs(Math.sin(u * 9.4)) : 0)), 0.02 * Math.sin(u * 7 + k) * (1 - v)], 3, 5, { l: dye ? 'dye:' + pattern : 'sign', c: dye ? color : '#fff', rect: dye ? (h > w ? [rect[0], 0, rect[2], h / w] : rect) : rect, bend: (x, y) => clamp(-y * sway * 0.35, 0, 1.2), fl: (x, y) => clamp(-y * 0.07, 0, 0.09), ph: ph + k * 0.13, ro: 0.95 });
    }
  });
}
/** 花盆+植物。kind: camellia succulent orchid herb cactus bamboo none */
export function potP(c, { p = [0, 0, 0], s = 1, kind = 'camellia', pot = null } = {}) {
  const R = c.rng, col = pot || R.pick(['#b5613c', '#a9563a', '#5f7f86', '#e3dccb', '#3f5f7c']);
  c.at(p, [0, R() * 6, 0], s, (c) => {
    c.lathe([[0, 0], [0.11, 0], [0.13, 0.02], [0.18, 0.24], [0.2, 0.25], [0.2, 0.3], [0.17, 0.3], [0.16, 0.26], [0, 0.25]], 10, { c: col, ro: 0.7, l: 'plaster', uv: 1, sh: [0, 0.7, 0.3, 1.05] });
    if (kind === 'camellia') { c.tube([[0, 0.25, 0], [0.02, 0.45, 0.01]], 0.02, 5, { c: PAL.bark }); c.leaves(0, 0.62, 0, 0.24, 0.26, 0.24, 12, 0.3, { l: 'leafS', c: '#2f5a35', c2: '#6f9a4c', windH: 2 }); flowersOn(c, 0, 0.62, 0, 0.25, 0.27, 7, 0.075, [PAL.cinnabar, '#e2607a', '#f4e9e2']); }
    if (kind === 'succulent') for (let i = 0; i < 7; i++) rosette(c, R.range(-0.1, 0.1), 0.28, R.range(-0.1, 0.1), R.range(0.05, 0.1), R.pick(['#8fb58a', '#b98fa0', '#7fa7a0', '#c7c48a']));
    if (kind === 'herb') c.leaves(0, 0.4, 0, 0.2, 0.18, 0.2, 9, 0.28, { l: 'fan', c: '#3f7238', c2: '#8dbb55', windH: 2 });
    if (kind === 'orchid') for (let i = 0; i < 6; i++) { const a = R() * 6.28; c.quad(0.4, 0.5, { p: [0, 0.24, 0], r: [0.25, a, 0], l: 'flowers', rect: FLW[3], c: '#5d8a45', bend: (x, y) => y * 0.2, ph: R() }); }
    if (kind === 'cactus') { c.blob(0.09, 0.2, 0.09, { p: [0, 0.44, 0], c: '#5d8a55', seg: 8 }); c.blob(0.05, 0.09, 0.05, { p: [0.1, 0.46, 0], c: '#6d9a5f', seg: 6 }); }
    if (kind === 'bamboo') bambooStems(c, 4, 0.12, 1.1, 0.014, 5, 0.34);
  });
}
export function bambooStems(c, n, rad, H, r, leavesN, ls) {
  const R = c.rng;
  for (let i = 0; i < n; i++) {
    const a = R() * 6.28, d = Math.sqrt(R()) * rad, h = H * R.range(0.8, 1.15), x = Math.cos(a) * d, z = Math.sin(a) * d, lx = R.range(-0.12, 0.12) * H, lz = R.range(-0.1, 0.1) * H, col = R.pick(['#7f9a4a', '#93a955', '#6b8a42']), ph = R();
    const pts = [0, 0.33, 0.66, 1].map((t) => [x + lx * t * t, h * t, z + lz * t * t]), bend = (X, y) => (y / H) * (y / H) * 0.14 * H;
    c.tube(pts, (t) => r * (1 - t * 0.6), 5, { c: col, bend, ph, sh: (X, y) => (Math.abs(((y / H) * 9) % 1) < 0.12 ? 0.7 : 1), div: 9 });
    for (let k = 0; k < leavesN; k++) { const t = 0.42 + 0.58 * (k / leavesN), y = h * t; c.quad(ls * 1.4, ls * 1.2, { p: [x + lx * t * t, y - ls * 0.75, z + lz * t * t], r: [R.range(-0.3, 0.3), R() * 6.28, 0], l: 'bamboo', rect: [0, 0, 1, 1], c: mix('#4f7a35', '#a5c05a', t * R.range(0.6, 1.1)), bend: (X, yy) => (((y + yy) / H) ** 2) * 0.16 * H, fl: 0.05, ph, nfn: () => [0.2, 0.8, 0.5] }); }
  }
}
/** 多肉莲座 */
export function rosette(c, x, y, z, r, col) {
  const n = 6; for (let L = 0; L < 2; L++) for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + L * 0.5, k = r * (L ? 0.62 : 1); c.blob(k * 0.42, k * 0.16, k * 0.6, { p: [x + Math.sin(a) * k * 0.55, y + r * 0.25 + L * r * 0.22, z + Math.cos(a) * k * 0.55], r: [-0.5 - L * 0.35, a, 0], c: col, seg: 5, rings: 3, sh: (X, Y, Z) => 0.8 + (Z / k) * 0.5 }); }
}
/** 在一个椭球面上点小花（五瓣面片） */
export function flowersOn(c, x, y, z, rx, ry, n, s, cols, hemi = true, rz = rx) {
  const R = c.rng; for (let i = 0; i < n; i++) { const f = (i + 0.5) / n, yy = hemi ? 1 - 1.3 * f : 1 - 2 * f, a = i * 2.4 + R(), rr = Math.sqrt(Math.max(0, 1 - yy * yy)), col = R.pick(cols), k = s * R.range(0.8, 1.25);
    c.at([x + Math.sin(a) * rr * rx, y + yy * ry, z + Math.cos(a) * rr * rz], [-Math.asin(clamp(yy, -0.6, 0.95)) * 0.8, a, 0], (c) => { c.lathe([[0, 0], [k * 0.5, k * 0.2], [k, k * 0.52], [k * 0.78, k * 0.46], [0, k * 0.22]], 7, { r: [1.57, 0, 0], c: col, bend: 0.1, sh: (X, Y, Z) => 0.75 + (Math.hypot(X, Z) / k) * 0.4 }); c.blob(k * 0.24, k * 0.24, k * 0.24, { p: [0, 0, k * 0.35], c: '#f0c04a', seg: 5, rings: 3, bend: 0.1 }); }); }
}
/** 圆柱 + 石柱础 */
export function columnP(c, x, z, h, { y = 0, r = 0.13, color = PAL.woodRed, base = true } = {}) {
  if (base) c.lathe([[0, 0], [r * 1.9, 0], [r * 1.95, 0.07], [r * 1.55, 0.13], [r * 1.7, 0.2], [r * 1.15, 0.27], [0, 0.27]], 10, { p: [x, y, z], c: PAL.stone, l: 'rock', uv: 1.2, sh: [0, 0.72, 0.25, 1] });
  c.lathe([[r, base ? 0.24 : 0], [r * 1.02, h * 0.4], [r * 0.9, h]], 9, { p: [x, y, z], c: color, l: 'wood', uv: 0.8, ro: 0.65, sh: (X, Y) => lerp(0.82, 1.05, clamp(Y / 0.8)) * lerp(1, 0.68, clamp((Y - h + 0.7) / 0.7)) });
}
export { boardRect, signRect, brushText, FONT };
