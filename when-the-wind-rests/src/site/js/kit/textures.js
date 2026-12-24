// 全部手绘贴图：一层一张，装进 sampler2DArray。第一次用到时统一生成（约 1 秒内）。
// 画法约定：平铺层以「近白」为主，颜色由顶点色染；图集层（窗、门、彩绘…）直接画成品色。
// 平铺层的 alpha 通道存高度（凹凸）；镂空层的 alpha 是透明度。
import * as THREE from 'three';
import { DYES } from './dye.js';

export const config = { texSize: 512, detail: 1 }; // texSize 要在第一次用材质之前改；detail<1：捏形体时省掉倒角、少分段（省电档）
const TAU = Math.PI * 2;
const rng = (seed) => { let a = seed * 7919 + 13; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; };

// ───────── 画笔工具 ─────────
/** 平铺画：超出边界的部分从另一侧绕回来 */
function tile(c, S, x, y, r, fn) {
  for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S])
    if (x + dx > -r && x + dx < S + r && y + dy > -r && y + dy < S + r) { c.save(); c.translate(x + dx, y + dy); fn(c); c.restore(); }
}
function fill(c, S, col) { c.fillStyle = col; c.fillRect(0, 0, S, S); }
function blotch(c, S, R, n, r0, r1, cols, a) {
  for (let i = 0; i < n; i++) {
    const r = (r0 + R() * (r1 - r0)) * S, x = R() * S, y = R() * S, col = cols[Math.floor(R() * cols.length)], al = a * (0.4 + R() * 0.6);
    tile(c, S, x, y, r, (c) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(${col},${al})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); });
  }
}
function speck(c, S, R, n, sz, cols, a) {
  for (let i = 0; i < n; i++) { c.fillStyle = `rgba(${cols[Math.floor(R() * cols.length)]},${a * R()})`; const s = sz * (0.4 + R()); c.fillRect(R() * S, R() * S, s, s * (0.5 + R())); }
}
function strokes(c, S, R, n, len, wd, cols, a, ang = 0, spread = 0.3) { // 可见笔触
  for (let i = 0; i < n; i++) {
    const x = R() * S, y = R() * S, l = len * (0.5 + R()), t = ang + (R() - 0.5) * spread, st = `rgba(${cols[Math.floor(R() * cols.length)]},${a * (0.3 + R() * 0.7)})`, lw = wd * (0.4 + R()), k = (R() - 0.5) * wd * 3;
    tile(c, S, x, y, l, (c) => { c.rotate(t); c.strokeStyle = st; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(-l / 2, 0); c.quadraticCurveTo(0, k, l / 2, 0); c.stroke(); });
  }
}
/** 不规则圆角石块 */
function stoneShape(c, x, y, w, h, R, rad = 0.22, wob = 0.05) {
  const r = Math.min(w, h) * rad, j = () => (R() - 0.5) * Math.min(w, h) * wob * 2;
  c.beginPath(); c.moveTo(x + r + j(), y + j());
  c.lineTo(x + w - r + j(), y + j()); c.quadraticCurveTo(x + w, y, x + w + j(), y + r);
  c.lineTo(x + w + j(), y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h + j());
  c.lineTo(x + r, y + h + j()); c.quadraticCurveTo(x, y + h, x + j(), y + h - r);
  c.lineTo(x + j(), y + r); c.quadraticCurveTo(x, y, x + r, y + j()); c.closePath();
}
const grey = (v, a = 1) => `rgba(${v},${v},${v},${a})`;
const warm = (v, w = 6, a = 1) => `rgba(${Math.round(v + w)},${Math.round(v)},${Math.round(v - w)},${a})`;

/** 水墨小景：远山+松+水，画在 (x,y,w,h) 框里。kind 1 = 折枝花 */
export function inkScene(c, x, y, w, h, R, { tint = '52,72,92', bg = '#f3efe2', kind = 0 } = {}) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = bg; c.fillRect(x, y, w, h);
  if (kind === 1) {
    c.strokeStyle = 'rgba(60,42,34,.85)'; c.lineCap = 'round'; let px = x + w * 0.02, py = y + h * 0.9; c.lineWidth = h * 0.05;
    const pts = [];
    for (let i = 0; i < 7; i++) { const nx = x + w * (0.12 + i * 0.13), ny = y + h * (0.85 - i * 0.1 + (R() - 0.5) * 0.18); c.beginPath(); c.moveTo(px, py); c.lineTo(nx, ny); c.stroke(); c.lineWidth *= 0.86; px = nx; py = ny; pts.push([nx, ny]); }
    for (const [a, b] of pts) for (let k = 0; k < 3; k++) {
      const fx = a + (R() - 0.5) * h * 0.5, fy = b + (R() - 0.6) * h * 0.5, fr = h * (0.05 + R() * 0.06);
      for (let q = 0; q < 5; q++) { c.fillStyle = `rgba(${R() > 0.35 ? '176,58,62' : '214,128,120'},.8)`; c.beginPath(); c.arc(fx + Math.cos(q * 1.257) * fr, fy + Math.sin(q * 1.257) * fr, fr * 0.62, 0, TAU); c.fill(); }
      c.fillStyle = '#e0a83a'; c.fillRect(fx - 1, fy - 1, 2, 2); c.fillStyle = 'rgba(74,104,72,.75)'; c.beginPath(); c.ellipse(fx + fr * 2, fy + fr, fr * 1.5, fr * 0.5, R() * 3, 0, TAU); c.fill();
    }
    c.restore(); return;
  }
  for (let L = 0; L < 3; L++) { // 三重山
    const base = y + h * (0.58 + L * 0.13), amp = h * (0.42 - L * 0.1); c.beginPath(); c.moveTo(x, y + h);
    const s1 = R() * 9, s2 = R() * 9;
    for (let i = 0; i <= 40; i++) { const t = i / 40; c.lineTo(x + t * w, base - amp * Math.pow(Math.abs(Math.sin(t * 3.4 * (w / h) * 0.35 + s1)), 1.6) * (0.55 + 0.45 * Math.sin(t * 9 + s2))); }
    c.lineTo(x + w, y + h); c.closePath();
    const g = c.createLinearGradient(0, base - amp, 0, base + h * 0.1); g.addColorStop(0, `rgba(${tint},${0.32 + L * 0.2})`); g.addColorStop(1, `rgba(${tint},0.02)`); c.fillStyle = g; c.fill();
    c.strokeStyle = `rgba(${tint},${0.35 + L * 0.15})`; c.lineWidth = Math.max(0.7, h * 0.008); c.stroke();
  }
  for (let i = 0; i < 7; i++) { c.strokeStyle = `rgba(${tint},.28)`; c.lineWidth = 1; const yy = y + h * (0.84 + R() * 0.13), xx = x + R() * w * 0.7; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + w * 0.2 * R() + 8, yy); c.stroke(); }
  for (let i = 0; i < Math.max(2, (w / h) * 1.4); i++) { // 树
    const tx = x + w * R(), ty = y + h * (0.9 + R() * 0.06), th = h * (0.22 + R() * 0.16); c.strokeStyle = 'rgba(38,34,32,.8)'; c.lineWidth = h * 0.016; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + th * 0.15, ty - th * 0.5, tx - th * 0.05, ty - th); c.stroke();
    for (let k = 0; k < 9; k++) { c.fillStyle = `rgba(40,58,54,${0.3 + R() * 0.4})`; c.beginPath(); c.ellipse(tx + (R() - 0.5) * th * 0.8, ty - th * (0.55 + R() * 0.55), th * 0.2, th * 0.08, 0, 0, TAU); c.fill(); }
  }
  c.restore();
}

// ───────── 平铺层 ─────────
const T = {}, SHEET = {}, PRINT = {}, CUT = {};

T.plaster = (c, h, S, R) => { // 白灰墙：抹子印、水渍
  fill(c, S, '#fbf8f0'); blotch(c, S, R, 26, 0.1, 0.32, ['255,255,250', '234,229,214', '224,221,212', '244,235,214'], 0.45);
  strokes(c, S, R, 150, S * 0.16, S * 0.02, ['255,255,250', '212,206,192'], 0.16, 0.25, 1.4);
  c.strokeStyle = 'rgba(120,108,92,.22)';
  for (let i = 0; i < 5; i++) { let x = R() * S, y = R() * S; c.lineWidth = 0.9; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (R() - 0.5) * S * 0.07; y += R() * S * 0.05; c.lineTo(x, y); } c.stroke(); }
  speck(c, S, R, 260, 2.4, ['150,136,112', '255,255,255'], 0.3);
};
T.roof = (c, h, S, R) => { // 8 垄：左半筒瓦、右半板瓦沟；纵向 8 片
  const n = 8, m = 8, q = S / n, p = S / m; fill(c, S, '#8d8f90'); fill(h, S, '#555');
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const x = i * q, y = j * p, v = 188 + (R() - 0.5) * 56, w = (R() - 0.25) * 18;
    let g = c.createLinearGradient(x, 0, x + q * 0.5, 0); g.addColorStop(0, warm(v * 0.62, w)); g.addColorStop(0.42, warm(v * 1.14, w)); g.addColorStop(1, warm(v * 0.6, w)); c.fillStyle = g; c.fillRect(x, y, q * 0.5 + 0.5, p);
    const v2 = 146 + (R() - 0.5) * 44; g = c.createLinearGradient(x + q * 0.5, 0, x + q, 0); g.addColorStop(0, warm(v2 * 0.5, w)); g.addColorStop(0.5, warm(v2, w)); g.addColorStop(1, warm(v2 * 0.5, w)); c.fillStyle = g; c.fillRect(x + q * 0.5, y, q * 0.5 + 0.5, p);
    for (const [off, k] of [[0, 1], [0.5, -1]]) { // 瓦口阴影
      c.strokeStyle = 'rgba(16,18,22,.62)'; c.lineWidth = p * 0.09; c.beginPath(); c.moveTo(x + q * off, y + p * 0.96); c.quadraticCurveTo(x + q * (off + 0.25), y + p * (0.96 + 0.1 * k), x + q * (off + 0.5), y + p * 0.96); c.stroke();
      c.strokeStyle = 'rgba(255,252,240,.26)'; c.lineWidth = p * 0.05; c.beginPath(); c.moveTo(x + q * (off + 0.06), y + p * 0.87); c.quadraticCurveTo(x + q * (off + 0.25), y + p * (0.87 + 0.1 * k), x + q * (off + 0.44), y + p * 0.87); c.stroke();
    }
    const hg = h.createLinearGradient(0, y, 0, y + p); hg.addColorStop(0, '#4a4a4a'); hg.addColorStop(0.92, '#b0b0b0'); hg.addColorStop(1, '#303030'); h.fillStyle = hg; h.fillRect(x, y, q, p);
  }
  blotch(c, S, R, 9, 0.05, 0.13, ['124,132,92', '92,98,70', '190,176,140'], 0.34); speck(c, S, R, 420, 3, ['120,128,84', '40,42,46', '210,205,190'], 0.35);
};
/** 一根竖向木纹（上下可平铺） */
function grainLine(c, S, R, lmin, lmax, wmax, a) {
  const x = R() * S, y = R() * S, l = S * (lmin + R() * (lmax - lmin)), k1 = (R() - 0.5) * 8, k2 = (R() - 0.5) * 8;
  c.strokeStyle = R() > 0.5 ? `rgba(66,44,28,${a})` : `rgba(255,244,224,${a})`; c.lineWidth = 0.7 + R() * wmax;
  for (const d of [0, -S]) { c.beginPath(); c.moveTo(x, y + d); c.bezierCurveTo(x + k1, y + d + l * 0.3, x + k2, y + d + l * 0.6, x, y + d + l); c.stroke(); }
}
T.plank = (c, h, S, R) => { // 竖向木板 6 块
  const n = 6, q = S / n;
  for (let i = 0; i < n; i++) { c.fillStyle = warm(196 + (R() - 0.5) * 44, 7); c.fillRect(i * q, 0, q + 1, S); }
  for (let i = 0; i < 380; i++) grainLine(c, S, R, 0.1, 0.5, 1.7, 0.17);
  for (let i = 0; i < 7; i++) { const x = (Math.floor(R() * n) + 0.3 + R() * 0.4) * q, y = R() * S; for (let k = 4; k > 0; k--) { c.strokeStyle = 'rgba(66,40,24,.35)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(x, y, k * 2.2, k * 4, 0, 0, TAU); c.stroke(); } }
  h.drawImage(c.canvas, 0, 0);
  for (let i = 0; i < n; i++) { c.fillStyle = 'rgba(30,18,10,.72)'; c.fillRect(i * q - 1.6, 0, 3.4, S); c.fillStyle = 'rgba(255,240,214,.3)'; c.fillRect(i * q + 2, 0, 1.6, S); h.fillStyle = '#000'; h.fillRect(i * q - 2, 0, 4, S); }
};
T.wood = (c, h, S, R) => { // 整木，纹理竖向，柱梁用
  fill(c, S, '#cbbfae'); for (let i = 0; i < 520; i++) grainLine(c, S, R, 0.2, 0.8, 2.4, 0.2);
  blotch(c, S, R, 10, 0.08, 0.2, ['96,66,44', '255,246,226'], 0.22);
};
/** 错缝砌体 */
function masonry(rows, cols, { gap = 0.012, base = '#6f6a62', lo = 176, vr = 50, warmth = 6, rad = 0.16, jit = 0.25 } = {}) {
  return (c, h, S, R) => {
    fill(c, S, base); fill(h, S, '#1c1c1c'); const rh = S / rows, g = gap * S;
    for (let j = 0; j < rows; j++) {
      const n = cols, off = (j % 2) * 0.5 + R() * 0.1, cuts = Array.from({ length: n }, (_, i) => (i + off + (R() - 0.5) * jit) / n);
      for (let i = 0; i < n; i++) {
        const x0 = cuts[i] * S, x1 = (i + 1 < n ? cuts[i + 1] : cuts[0] + 1) * S, v = lo + (R() - 0.5) * vr, w = warmth + (R() - 0.5) * 12, sd = Math.floor(R() * 1e6);
        for (const dx of [0, -S]) for (const [cc, mode] of [[c, 0], [h, 1]]) {
          const Q = rng(sd + 1); stoneShape(cc, x0 + dx + g / 2, j * rh + g / 2, x1 - x0 - g, rh - g, Q, rad);
          cc.fillStyle = mode ? grey(170 + (v - lo)) : warm(v, w); cc.fill();
          if (mode) continue;
          cc.save(); cc.clip();
          const lg = cc.createLinearGradient(0, j * rh, 0, (j + 1) * rh); lg.addColorStop(0, 'rgba(255,255,248,.34)'); lg.addColorStop(0.25, 'rgba(255,255,248,0)'); lg.addColorStop(0.75, 'rgba(20,20,26,0)'); lg.addColorStop(1, 'rgba(20,20,26,.3)'); cc.fillStyle = lg; cc.fillRect(x0 + dx, j * rh, x1 - x0, rh);
          for (let k = 0; k < 7; k++) { cc.strokeStyle = `rgba(${Q() > 0.5 ? '255,255,250' : '70,66,60'},.12)`; cc.lineWidth = 1 + Q() * 2; const yy = j * rh + Q() * rh, xx = x0 + dx + Q() * (x1 - x0); cc.beginPath(); cc.moveTo(xx, yy); cc.lineTo(xx + (Q() - 0.3) * 40, yy + (Q() - 0.5) * 16); cc.stroke(); }
          cc.restore();
        }
      }
    }
    speck(c, S, R, 700, 2.4, ['60,58,54', '255,255,246'], 0.24);
  };
}
T.ashlar = masonry(4, 3, { gap: 0.014, lo: 186, vr: 44, warmth: 8 });
T.brick = masonry(12, 4, { gap: 0.008, base: '#b9b4a8', lo: 142, vr: 34, warmth: 0, rad: 0.06, jit: 0.04 });
T.flag = (c, h, S, R) => { // 青石板路：大小错落
  fill(c, S, '#5e5b52'); fill(h, S, '#181818'); const rows = [0, 0.19, 0.4, 0.57, 0.8, 1];
  for (let j = 0; j < 5; j++) {
    const y0 = rows[j] * S, y1 = rows[j + 1] * S, n = 2 + (j % 3 ? 1 : 0) + (j === 3 ? 1 : 0), off = R() * 0.4;
    for (let i = 0; i < n; i++) {
      const x0 = ((i + off) / n) * S, w = S / n, v = 178 + (R() - 0.5) * 52, wm = (R() - 0.35) * 14, sd = Math.floor(R() * 1e6);
      for (const dx of [0, -S]) for (const [cc, m] of [[c, 0], [h, 1]]) {
        const Q = rng(sd + 3); stoneShape(cc, x0 + dx + 4, y0 + 4, w - 8, y1 - y0 - 8, Q, 0.12, 0.035); cc.fillStyle = m ? grey(160 + (v - 178)) : warm(v, wm); cc.fill();
        if (m) continue;
        cc.save(); cc.clip();
        for (let k = 0; k < 26; k++) { cc.strokeStyle = `rgba(${Q() > 0.5 ? '255,254,244' : '66,66,64'},.12)`; cc.lineWidth = 1 + Q() * 4; const yy = y0 + Q() * (y1 - y0), xx = x0 + dx + Q() * w; cc.beginPath(); cc.moveTo(xx, yy); cc.lineTo(xx + (Q() - 0.5) * 70, yy + (Q() - 0.5) * 20); cc.stroke(); }
        cc.strokeStyle = 'rgba(255,255,246,.3)'; cc.lineWidth = 5; stoneShape(cc, x0 + dx + 4, y0 + 5, w - 8, y1 - y0 - 8, rng(sd + 3), 0.12, 0.035); cc.stroke(); cc.restore();
      }
    }
  }
  blotch(c, S, R, 14, 0.04, 0.12, ['108,124,84', '70,70,66'], 0.26); speck(c, S, R, 600, 2.4, ['60,58,54', '255,255,246'], 0.28);
};
T.pebble = (c, h, S, R) => { // 大理三宝：石头砌墙不会倒
  fill(c, S, '#8a7e6a'); fill(h, S, '#202020'); const pts = []; let guard = 0;
  while (pts.length < 210 && guard++ < 9000) {
    const r = S * (guard < 2500 ? 0.036 + R() * 0.036 : 0.014 + R() * 0.02), x = R() * S, y = R() * S;
    if (pts.every((p) => { let dx = Math.abs(p[0] - x), dy = Math.abs(p[1] - y); dx = Math.min(dx, S - dx); dy = Math.min(dy, S - dy); return Math.hypot(dx, dy * 1.25) > (p[2] + r) * 0.94; })) pts.push([x, y, r]);
  }
  for (const [x, y, r] of pts) {
    const v = 170 + (R() - 0.5) * 80, w = (R() - 0.3) * 24, a = (R() - 0.5) * 0.7, e = 0.72 + R() * 0.2;
    tile(c, S, x, y, r * 1.3, (c) => { c.rotate(a); c.fillStyle = 'rgba(40,32,24,.55)'; c.beginPath(); c.ellipse(0, r * 0.14, r * 1.06, r * e * 1.06, 0, 0, TAU); c.fill(); const g = c.createRadialGradient(-r * 0.3, -r * 0.35, 0, 0, 0, r * 1.15); g.addColorStop(0, warm(Math.min(250, v * 1.2), w)); g.addColorStop(0.65, warm(v, w)); g.addColorStop(1, warm(v * 0.62, w)); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, r, r * e, 0, 0, TAU); c.fill(); });
    tile(h, S, x, y, r * 1.3, (c) => { c.rotate(a); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, '#fff'); g.addColorStop(0.6, '#ccc'); g.addColorStop(1, '#333'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, r, r * e, 0, 0, TAU); c.fill(); });
  }
  speck(c, S, R, 500, 2.4, ['60,50,40', '255,250,236'], 0.25);
};
T.bark = (c, h, S, R) => {
  fill(c, S, '#b0a595');
  for (let i = 0; i < 260; i++) { const x = R() * S, y = R() * S, l = S * (0.08 + R() * 0.25), w = 2 + R() * 7, st = R() > 0.5 ? 'rgba(48,36,26,.4)' : 'rgba(240,230,210,.3)'; tile(c, S, x, y, l, (c) => { c.strokeStyle = st; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -l / 2); c.bezierCurveTo(8, -l / 5, -8, l / 5, 2, l / 2); c.stroke(); }); }
  blotch(c, S, R, 14, 0.05, 0.12, ['110,126,84', '220,214,196'], 0.35);
};
T.rock = (c, h, S, R) => {
  fill(c, S, '#c0bdb6'); blotch(c, S, R, 36, 0.06, 0.24, ['244,242,234', '132,130,126', '168,160,146'], 0.5); strokes(c, S, R, 130, S * 0.13, S * 0.016, ['96,94,90', '250,248,240'], 0.26, 0.6, 0.9);
  speck(c, S, R, 900, 3, ['70,68,64', '255,255,250'], 0.3); blotch(c, S, R, 8, 0.03, 0.08, ['124,138,92', '196,178,110'], 0.35);
};
T.fabric = (c, h, S, R) => { fill(c, S, '#eeeae2'); for (let i = 0; i < S; i += 4) { c.fillStyle = `rgba(90,80,70,${0.025 + R() * 0.045})`; c.fillRect(i, 0, 1.6, S); c.fillRect(0, i, S, 1.6); } blotch(c, S, R, 14, 0.1, 0.3, ['255,255,255', '190,184,176'], 0.25); };
T.weave = (c, h, S, R) => { // 竹编
  fill(c, S, '#7a6240'); const n = 16, q = S / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const o = (i + j) % 2; c.fillStyle = warm(205 + (R() - 0.5) * 50, 16);
    if (o) c.fillRect(i * q - q * 0.12, j * q + q * 0.14, q * 1.24, q * 0.74); else c.fillRect(i * q + q * 0.14, j * q - q * 0.12, q * 0.74, q * 1.24);
    c.fillStyle = 'rgba(50,34,16,.25)'; if (o) c.fillRect(i * q, j * q + q * 0.7, q, q * 0.18); else c.fillRect(i * q + q * 0.7, j * q, q * 0.18, q);
  }
};
T.floor = (c, h, S, R) => { // 方砖/大理石地
  fill(c, S, '#9a958a'); fill(h, S, '#222'); const n = 4, q = S / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = 206 + (R() - 0.5) * 26, w = 3 + R() * 6; for (const [cc, m] of [[c, 0], [h, 1]]) { cc.fillStyle = m ? '#bbb' : warm(v, w); cc.fillRect(i * q + 2, j * q + 2, q - 4, q - 4); } }
  strokes(c, S, R, 60, S * 0.2, 2, ['120,118,112', '255,255,250'], 0.16, 0.5, 2); speck(c, S, R, 500, 2, ['90,88,84', '255,255,255'], 0.22);
};
T.carpet = (c, h, S, R) => { fill(c, S, '#c9c9c9'); for (let i = 0; i < 9000; i++) { c.fillStyle = grey(R() > 0.5 ? 240 : 120, 0.25); c.fillRect(R() * S, R() * S, 2, 3); } const q = S / 2; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { c.fillStyle = grey((i + j) % 2 ? 255 : 90, 0.12); c.fillRect(i * q, j * q, q, q); } };
T.snow = (c, h, S, R) => { fill(c, S, '#f2f5fb'); blotch(c, S, R, 30, 0.08, 0.25, ['255,255,255', '206,218,238', '222,228,242'], 0.5); speck(c, S, R, 300, 2, ['255,255,255', '180,196,224'], 0.6); };
T.soil = (c, h, S, R) => { fill(c, S, '#c8bba6'); blotch(c, S, R, 40, 0.04, 0.18, ['112,92,66', '236,226,206', '150,132,102'], 0.4); speck(c, S, R, 1500, 4, ['84,66,46', '250,242,226'], 0.4); };
T.metal = (c, h, S, R) => { fill(c, S, '#d9d9d6'); blotch(c, S, R, 16, 0.08, 0.3, ['255,255,255', '160,160,158'], 0.3); strokes(c, S, R, 90, S * 0.12, 1.4, ['255,255,255', '110,110,108'], 0.22, 0.1, 0.4); speck(c, S, R, 60, 4, ['142,90,56', '90,84,78'], 0.4); };
T.shingle = (c, h, S, R) => { // 木瓦（木屋、雪屋）
  fill(c, S, '#4b3c2e'); const n = 8, m = 8, q = S / n, p = S / m;
  for (let j = 0; j < m; j++) { for (let i = -1; i <= n; i++) { c.fillStyle = warm(186 + (R() - 0.5) * 60, 9); stoneShape(c, (i + (j % 2) * 0.5) * q + 2, j * p + 1, q - 4, p - 5, R, 0.16, 0.05); c.fill(); } const g = c.createLinearGradient(0, j * p, 0, j * p + p); g.addColorStop(0, 'rgba(20,12,6,.45)'); g.addColorStop(0.4, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, j * p, S, p); }
};

// ───────── 图集层：成品色 ─────────
const WOODC = '#6b432a', WOODD = '#40261a', PAPER = '#f3e2bd';
/** 木格窗：0 方格梅花 1 步步锦 2 冰裂 3 现代玻璃 */
function lattice(c, x, y, w, h, kind, R, { wood = WOODC, dark = WOODD, paper = PAPER, fr = 0.055 } = {}) {
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#d9c190'); g.addColorStop(0.3, paper); g.addColorStop(1, '#e6cf9c'); c.fillStyle = kind === 3 ? paper : g; c.fillRect(x, y, w, h);
  const f = Math.min(w, h) * fr, lw = f * 0.55, X = (t) => x + f + t * (w - 2 * f), Y = (t) => y + f + t * (h - 2 * f), a = w / h;
  const bar = (x0, y0, x1, y1) => { c.lineCap = 'butt'; c.strokeStyle = dark; c.lineWidth = lw * 1.5; c.beginPath(); c.moveTo(x0, y0 + 1.5); c.lineTo(x1, y1 + 1.5); c.stroke(); c.strokeStyle = wood; c.lineWidth = lw; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  if (kind === 0) {
    const n = 4, m = Math.max(3, Math.round((n * h) / w)); for (let i = 1; i < n; i++) bar(X(i / n), y, X(i / n), y + h); for (let i = 1; i < m; i++) bar(x, Y(i / m), x + w, Y(i / m));
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if ((i + j) % 2) { c.fillStyle = wood; const cx = X((i + 0.5) / n), cy = Y((j + 0.5) / m), r = f * 0.75; c.beginPath(); for (let k = 0; k < 8; k++) c.lineTo(cx + Math.cos(k * 0.785) * r * (k % 2 ? 0.5 : 1.1), cy + Math.sin(k * 0.785) * r * (k % 2 ? 0.5 : 1.1)); c.fill(); }
  } else if (kind === 1) {
    for (const k of [0.16, 0.34]) { bar(X(k), Y(k * a), X(1 - k), Y(k * a)); bar(X(k), Y(1 - k * a), X(1 - k), Y(1 - k * a)); bar(X(k), Y(k * a), X(k), Y(1 - k * a)); bar(X(1 - k), Y(k * a), X(1 - k), Y(1 - k * a)); }
    bar(X(0.5), y, X(0.5), Y(0.34 * a)); bar(X(0.5), Y(1 - 0.34 * a), X(0.5), y + h); bar(x, Y(0.5), X(0.34), Y(0.5)); bar(X(0.66), Y(0.5), x + w, Y(0.5));
    c.strokeStyle = wood; c.lineWidth = lw * 1.2; c.beginPath(); c.arc(X(0.5), Y(0.5), w * 0.11, 0, TAU); c.stroke();
    for (const s of [-1, 1]) for (const t of [-1, 1]) bar(X(0.5 + s * 0.5), Y(0.5 + t * 0.5), X(0.5 + s * 0.34), Y(0.5 + t * (0.5 - 0.16 * a)));
  } else if (kind === 2) {
    const pts = []; for (let i = 0; i < 9; i++) pts.push([X((i % 3 + 0.2 + R() * 0.6) / 3), Y((Math.floor(i / 3) + 0.2 + R() * 0.6) / 3)]);
    for (let i = 0; i < 9; i++) { const [p, q] = pts[i]; if (i % 3 < 2) bar(p, q, ...pts[i + 1]); else bar(p, q, x + w, q + 10); if (i < 6) bar(p, q, ...pts[i + 3]); else bar(p, q, p + 8, y + h); if (i % 3 === 0) bar(p, q, x, q - 8); if (i < 3) bar(p, q, p - 6, y); }
  } else { bar(X(0.5), y, X(0.5), y + h); bar(x, Y(0.36), x + w, Y(0.36)); }
  c.restore();
  c.strokeStyle = dark; c.lineWidth = f * 2.3; c.strokeRect(x + f * 0.6, y + f * 0.6, w - f * 1.2, h - f * 1.2); c.strokeStyle = wood; c.lineWidth = f * 1.5; c.strokeRect(x + f * 0.75, y + f * 0.75, w - f * 1.5, h - f * 1.5); c.strokeStyle = 'rgba(255,214,160,.3)'; c.lineWidth = 1.2; c.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
}
SHEET.window = (c, h, S, R) => { const q = S / 2; lattice(c, 0, 0, q, q, 0, R); lattice(c, q, 0, q, q, 1, R); lattice(c, 0, q, q, q, 2, R); lattice(c, q, q, q, q, 3, R, { wood: '#7c5636', paper: '#cfe0df' }); };
function carved(c, x, y, w, h, R, wood = WOODC) { // 剑川木雕裙板
  c.fillStyle = WOODD; c.fillRect(x, y, w, h); c.fillStyle = wood; c.fillRect(x + 3, y + 3, w - 6, h - 6); c.fillStyle = 'rgba(30,14,6,.5)'; c.fillRect(x + w * 0.1, y + h * 0.1, w * 0.8, h * 0.8);
  c.save(); c.beginPath(); c.rect(x + w * 0.1, y + h * 0.1, w * 0.8, h * 0.8); c.clip(); c.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const cx = x + w * (0.25 + R() * 0.5), cy = y + h * (0.2 + R() * 0.6), r = Math.min(w, h) * (0.12 + R() * 0.08);
    for (let k = 0; k < 6; k++) { c.fillStyle = k % 2 ? '#a5744a' : '#8d5f3b'; c.beginPath(); c.ellipse(cx + Math.cos(k * 1.047) * r * 0.7, cy + Math.sin(k * 1.047) * r * 0.7, r * 0.55, r * 0.34, k * 1.047, 0, TAU); c.fill(); }
    c.fillStyle = '#c89a62'; c.beginPath(); c.arc(cx, cy, r * 0.25, 0, TAU); c.fill(); c.strokeStyle = '#8d5f3b'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(cx, cy + r); c.quadraticCurveTo(cx + w * 0.2, cy + r * 1.5, x + w * R(), y + h * R()); c.stroke();
  }
  c.restore(); c.strokeStyle = 'rgba(240,190,130,.35)'; c.lineWidth = 1.2; c.strokeRect(x + w * 0.1, y + h * 0.1, w * 0.8, h * 0.8);
}
SHEET.door = (c, h, S, R) => { // 4 列竖条：格子门A | 格子门B | 板门(铜环) | 玻璃店门
  const q = S / 4;
  for (let i = 0; i < 2; i++) { const x = i * q; c.fillStyle = WOODD; c.fillRect(x, 0, q, S); c.fillStyle = WOODC; c.fillRect(x + 3, 0, q - 6, S); carved(c, x + 6, 6, q - 12, S * 0.1, R); lattice(c, x + 6, S * 0.12, q - 12, S * 0.5, i ? 1 : 0, R, { fr: 0.07 }); carved(c, x + 6, S * 0.635, q - 12, S * 0.09, R); carved(c, x + 6, S * 0.74, q - 12, S * 0.245, R); }
  { const x = 2 * q;
    for (let k = 0; k < 4; k++) { const v = 0.9 + R() * 0.25; c.fillStyle = `rgb(${112 * v},${66 * v},${40 * v})`; c.fillRect(x + (k * q) / 4, 0, q / 4 + 1, S); c.fillStyle = 'rgba(20,8,2,.6)'; c.fillRect(x + (k * q) / 4, 0, 2, S); }
    for (let i = 0; i < 50; i++) { c.strokeStyle = 'rgba(30,14,6,.25)'; c.lineWidth = 1; const xx = x + R() * q, yy = R() * S; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + 2, yy + 60 * R()); c.stroke(); }
    for (const y of [0.16, 0.5, 0.86]) { c.fillStyle = '#4b2c1a'; c.fillRect(x + 2, S * y, q - 4, S * 0.035); for (let k = 0; k < 5; k++) { c.fillStyle = '#d2a552'; c.beginPath(); c.arc(x + ((k + 0.5) * q) / 5, S * (y + 0.017), 3.4, 0, TAU); c.fill(); } }
    c.strokeStyle = '#d9ae58'; c.lineWidth = 5; c.beginPath(); c.arc(x + q * 0.78, S * 0.58, 11, 0, TAU); c.stroke(); c.fillStyle = '#b98a3a'; c.beginPath(); c.arc(x + q * 0.78, S * 0.555, 8, 0, TAU); c.fill(); }
  { const x = 3 * q; c.fillStyle = '#5a3b27'; c.fillRect(x, 0, q, S); const g = c.createLinearGradient(x, 0, x + q, S * 0.7); g.addColorStop(0, '#ffe9bd'); g.addColorStop(0.5, '#e9c98c'); g.addColorStop(1, '#a98a62'); c.fillStyle = g; c.fillRect(x + 10, 12, q - 20, S * 0.7);
    c.fillStyle = 'rgba(80,50,30,.35)'; for (let i = 0; i < 9; i++) c.fillRect(x + 14 + R() * (q - 40), S * (0.35 + R() * 0.3), 8 + R() * 14, 10 + R() * 30);
    c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.moveTo(x + 16, S * 0.4); c.lineTo(x + q * 0.6, 14); c.lineTo(x + q * 0.8, 14); c.lineTo(x + 16, S * 0.55); c.fill();
    c.fillStyle = '#5a3b27'; c.fillRect(x + q / 2 - 3, 0, 6, S * 0.7); c.fillStyle = '#d9ae58'; c.fillRect(x + q * 0.86, S * 0.44, 5, S * 0.12); carved(c, x + 8, S * 0.74, q - 16, S * 0.23, R); }
};
SHEET.mural = (c, h, S, R) => { // 白族墙头彩绘
  fill(c, S, '#f4f0e4'); const ink = '#33383e', ind = '#2c4a72';
  { // A: y 0-104 分格彩绘带：画心 + 花砖交替
    const H = 104; c.fillStyle = '#e9e5d8'; c.fillRect(0, 0, S, H);
    for (const [a, w, k] of [[0.0, 0.27, 0], [0.27, 0.12, 9], [0.39, 0.22, 1], [0.61, 0.12, 9], [0.73, 0.27, 0]]) {
      const x = a * S + 4, W = w * S - 8;
      if (k === 9) { // 六角花砖
        c.save(); c.beginPath(); c.rect(x, 10, W, H - 20); c.clip(); c.fillStyle = '#7d868c'; c.fillRect(x, 10, W, H - 20); c.strokeStyle = '#f4f0e4'; c.lineWidth = 2;
        for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const cx = x + ((i + (j % 2) / 2) * W) / 3, cy = 12 + (j * (H - 24)) / 4; c.beginPath(); for (let q = 0; q <= 6; q++) c.lineTo(cx + Math.cos(q * 1.047) * 11, cy + Math.sin(q * 1.047) * 11); c.stroke(); }
        c.restore(); c.strokeStyle = ink; c.lineWidth = 3; c.strokeRect(x, 10, W, H - 20);
      } else { inkScene(c, x + 5, 14, W - 10, H - 28, R, { kind: k, bg: '#f7f3e6' }); c.strokeStyle = ink; c.lineWidth = 3.4; c.strokeRect(x + 3, 12, W - 6, H - 24); c.strokeStyle = ind; c.lineWidth = 1.6; c.strokeRect(x + 9, 18, W - 18, H - 36); }
    }
    c.fillStyle = ink; c.fillRect(0, 0, S, 5); c.fillRect(0, H - 5, S, 5); }
  { // B: y 104-168 靛青卷草云纹
    const y = 104, H = 64; c.fillStyle = '#f4f0e4'; c.fillRect(0, y, S, H); c.fillStyle = ind; c.fillRect(0, y, S, 4); c.fillRect(0, y + H - 6, S, 5); c.strokeStyle = ind; c.lineCap = 'round'; const n = 8, w = S / n;
    for (let i = 0; i < n; i++) { const f = i % 2 ? -1 : 1, cx = (i + 0.5) * w, cy = y + H / 2; c.lineWidth = 5; c.beginPath(); for (let a = 0; a < 9.4; a += 0.25) { const r = 3 + a * 2; c.lineTo(cx + Math.cos(a * f + (f < 0 ? 3.14 : 0)) * r, cy + Math.sin(a * f) * r * 0.86); } c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(cx - w * 0.5, cy + f * 16); c.quadraticCurveTo(cx - w * 0.2, cy + f * 26, cx + w * 0.1, cy + f * 20); c.stroke(); c.fillStyle = 'rgba(44,74,114,.35)'; c.beginPath(); c.ellipse(cx + w * 0.42, cy - f * 14, 9, 5, f, 0, TAU); c.fill(); } }
  { // C: y 168-208 回纹
    const y = 168, H = 40; c.fillStyle = ind; c.fillRect(0, y, S, H); c.strokeStyle = '#f0ecdf'; c.lineWidth = 3.4; const n = 12, w = S / n;
    for (let i = 0; i < n; i++) { const x = i * w + 5, a = w - 10, t = y + 7, b = y + H - 7; c.beginPath(); c.moveTo(x, b); c.lineTo(x, t); c.lineTo(x + a, t); c.lineTo(x + a, b - 2); c.lineTo(x + a * 0.35, b - 2); c.lineTo(x + a * 0.35, t + 10); c.lineTo(x + a * 0.68, t + 10); c.stroke(); } }
  { // D: y 208-256 灰砖腰线
    const y = 208; c.fillStyle = '#8d959a'; c.fillRect(0, y, S, 48); c.strokeStyle = '#eeeadd'; c.lineWidth = 2.4; for (let j = 0; j < 2; j++) for (let i = 0; i <= 9; i++) c.strokeRect(((i - (j % 2) / 2) * S) / 8, y + j * 24, S / 8, 24); c.fillStyle = ink; c.fillRect(0, y, S, 3); c.fillRect(0, 253, S, 3); }
  { // 山花 0-256,256-512：山墙尖上的大团花
    const cx = 128, cy = 392; c.fillStyle = '#f4f0e4'; c.fillRect(0, 256, 256, 256); c.strokeStyle = ind; c.lineCap = 'round';
    for (const m of [-1, 1]) for (let k = 0; k < 4; k++) { c.lineWidth = 7 - k; const ox = cx + m * (30 + k * 23), oy = cy + 24 - k * 3 + (k % 2) * 30; c.beginPath(); for (let a = 0; a < 7.4; a += 0.25) { const r = 2 + a * (3.6 - k * 0.45); c.lineTo(ox + m * Math.cos(a + 2.6) * r, oy + Math.sin(a + 2.6) * r); } c.stroke(); }
    for (let k = 0; k < 8; k++) { c.save(); c.translate(cx, cy - 20); c.rotate(k * 0.785); c.fillStyle = k % 2 ? '#8b979f' : '#5f7387'; c.beginPath(); c.ellipse(0, -27, 12, 24, 0, 0, TAU); c.fill(); c.strokeStyle = ink; c.lineWidth = 2; c.stroke(); c.restore(); }
    c.fillStyle = '#c8402f'; c.beginPath(); c.arc(cx, cy - 20, 11, 0, TAU); c.fill(); c.strokeStyle = ink; c.lineWidth = 2.5; c.stroke(); c.strokeStyle = ind; c.lineWidth = 5; c.beginPath(); c.moveTo(cx, cy - 72); c.lineTo(cx, cy - 104); c.stroke(); for (const m of [-1, 1]) { c.beginPath(); c.moveTo(cx, cy - 78); c.quadraticCurveTo(cx + m * 34, cy - 92, cx + m * 26, cy - 60); c.stroke(); } }
  { // 右下：一幅横画心 + 两个圆光
    c.fillStyle = '#f4f0e4'; c.fillRect(256, 256, 256, 256); inkScene(c, 266, 264, 236, 116, R, {}); c.strokeStyle = ink; c.lineWidth = 5; c.strokeRect(264, 262, 240, 120); c.strokeStyle = ind; c.lineWidth = 2; c.strokeRect(271, 269, 226, 106);
    [320, 446].forEach((x, k) => { c.save(); c.beginPath(); c.arc(x, 446, 54, 0, TAU); c.clip(); inkScene(c, x - 56, 390, 112, 112, R, { kind: k }); c.restore(); c.strokeStyle = ink; c.lineWidth = 6; c.beginPath(); c.arc(x, 446, 55, 0, TAU); c.stroke(); }); }
};
SHEET.marble = (c, h, S, R) => { // 大理石画：天然山水纹（照壁圆心）
  fill(c, S, '#eceae2');
  for (let k = 0; k < 9; k++) {
    const y0 = S * (0.2 + k * 0.08), s1 = R() * 9; c.beginPath(); c.moveTo(0, S);
    for (let i = 0; i <= 60; i++) { const t = i / 60; c.lineTo(t * S, y0 + S * 0.12 * Math.sin(t * 5 + s1) * Math.sin(t * 2.2 + s1 * 2) + S * 0.018 * Math.sin(t * 27 + s1) - S * 0.1 * Math.exp(-Math.pow((t - 0.3 - k * 0.05) * 5, 2))); }
    c.lineTo(S, S); const g = c.createLinearGradient(0, y0 - S * 0.12, 0, y0 + S * 0.16), col = ['74,86,96', '110,118,112', '92,84,74'][k % 3]; g.addColorStop(0, `rgba(${col},${0.34 + R() * 0.2})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fill();
  }
  strokes(c, S, R, 80, S * 0.2, 5, ['255,255,252', '120,128,130'], 0.2, 0.1, 0.8);
};
/** 木刻甲马纸：奔马 / 神像 / 云鸟 */
function jiama(c, x, y, w, h, R, k) {
  c.save(); c.translate(x, y); const base = ['#eed9a0', '#f0c9b4', '#e9dfc6', '#dfe0c0'][k % 4], ink = ['#1c1a1a', '#1c1a1a', '#8c2f22', '#1f3a5f'][k % 4]; c.fillStyle = base; c.fillRect(2, 2, w - 4, h - 4);
  for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(120,80,40,${R() * 0.12})`; c.fillRect(R() * w, R() * h, 12 * R(), 1.5); }
  c.strokeStyle = c.fillStyle = ink; c.lineWidth = w * 0.035; c.strokeRect(w * 0.08, h * 0.05, w * 0.84, h * 0.9); c.lineWidth = w * 0.015; c.strokeRect(w * 0.13, h * 0.085, w * 0.74, h * 0.83);
  c.fillRect(w * 0.36, h * 0.11, w * 0.28, h * 0.12); c.fillStyle = base; for (let i = 0; i < 3; i++) c.fillRect(w * 0.4, h * (0.13 + i * 0.03), w * 0.2, h * 0.012);
  c.fillStyle = ink; c.lineCap = 'round'; c.lineWidth = w * 0.045; const X = (t) => t * w, Y = (t) => t * h;
  if (k % 3 === 0) {
    c.beginPath(); c.moveTo(X(0.26), Y(0.6)); c.quadraticCurveTo(X(0.5), Y(0.48), X(0.68), Y(0.55)); c.lineTo(X(0.78), Y(0.36)); c.lineTo(X(0.86), Y(0.41)); c.lineTo(X(0.76), Y(0.62)); c.quadraticCurveTo(X(0.5), Y(0.7), X(0.28), Y(0.67)); c.fill();
    for (const [a, b] of [[0.3, 0.2], [0.38, 0.4], [0.68, 0.62], [0.74, 0.84]]) { c.beginPath(); c.moveTo(X(a), Y(0.64)); c.lineTo(X((a + b) / 2 + 0.03), Y(0.74)); c.lineTo(X(b), Y(0.84)); c.stroke(); }
    c.beginPath(); c.moveTo(X(0.27), Y(0.6)); c.quadraticCurveTo(X(0.14), Y(0.5), X(0.17), Y(0.7)); c.stroke(); c.lineWidth = w * 0.014; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(X(0.16 + i * 0.03), Y(0.3 + i * 0.03)); c.quadraticCurveTo(X(0.4), Y(0.26 + i * 0.035), X(0.6), Y(0.34 + i * 0.02)); c.stroke(); }
  } else if (k % 3 === 1) {
    c.beginPath(); c.arc(X(0.5), Y(0.36), w * 0.11, 0, TAU); c.fill(); c.beginPath(); c.moveTo(X(0.38), Y(0.47)); c.lineTo(X(0.62), Y(0.47)); c.lineTo(X(0.76), Y(0.86)); c.lineTo(X(0.24), Y(0.86)); c.closePath(); c.fill();
    c.strokeStyle = base; c.lineWidth = w * 0.02; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(X(0.5), Y(0.5)); c.lineTo(X(0.3 + i * 0.1), Y(0.84)); c.stroke(); } c.fillStyle = base; c.beginPath(); c.arc(X(0.5), Y(0.37), w * 0.065, 0, TAU); c.fill(); c.fillStyle = ink; c.fillRect(X(0.46), Y(0.36), 2, 2); c.fillRect(X(0.52), Y(0.36), 2, 2);
    c.strokeStyle = ink; for (let i = 0; i < 9; i++) { const a = (i / 9) * 3.14 + 3.14; c.beginPath(); c.moveTo(X(0.5) + Math.cos(a) * w * 0.16, Y(0.36) + Math.sin(a) * w * 0.16); c.lineTo(X(0.5) + Math.cos(a) * w * 0.24, Y(0.36) + Math.sin(a) * w * 0.24); c.stroke(); }
  } else {
    for (let j = 0; j < 4; j++) { c.lineWidth = w * 0.03; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(X(0.28 + i * 0.22 + (j % 2) * 0.05), Y(0.55 + j * 0.09), w * 0.09, 3.14, TAU); c.stroke(); } }
    c.beginPath(); c.moveTo(X(0.22), Y(0.32)); c.quadraticCurveTo(X(0.42), Y(0.28), X(0.5), Y(0.42)); c.quadraticCurveTo(X(0.58), Y(0.28), X(0.8), Y(0.3)); c.quadraticCurveTo(X(0.62), Y(0.38), X(0.5), Y(0.47)); c.quadraticCurveTo(X(0.4), Y(0.38), X(0.22), Y(0.32)); c.fill();
  }
  c.restore();
}
SHEET.papers = (c, h, S, R) => { // y0-224：2×8 张甲马；y224-400：2×4 信封；y400-512：4 张明信片/海报
  fill(c, S, '#d9c8a4'); for (let i = 0; i < 8; i++) { jiama(c, i * 64, 0, 64, 112, R, i); jiama(c, i * 64, 112, 64, 112, R, i + 3); }
  const q = 128;
  for (let i = 0; i < 8; i++) {
    const x = (i % 4) * q, y = 224 + Math.floor(i / 4) * 88, w = q, H = 88; c.fillStyle = ['#efe6cf', '#e2caa0', '#f4efe2', '#d7dfe2', '#e9d8b8', '#f2e4d6', '#cfd9c6', '#ece4d4'][i]; c.fillRect(x + 1, y + 1, w - 2, H - 2);
    if (i % 3 === 0) for (let k = 0; k < 11; k++) { c.fillStyle = k % 2 ? '#c8402f' : '#2c4a72'; for (const yy of [y + 1, y + H - 7]) { c.beginPath(); c.moveTo(x + 5 + k * 11, yy); c.lineTo(x + k * 11 + 12, yy); c.lineTo(x + k * 11 + 8, yy + 6); c.lineTo(x + k * 11 + 1, yy + 6); c.fill(); } }
    else { c.strokeStyle = 'rgba(90,60,30,.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 3, y + 3); c.lineTo(x + w / 2, y + H * 0.5); c.lineTo(x + w - 3, y + 3); c.stroke(); }
    c.fillStyle = ['#c8402f', '#1f3a5f', '#5d7a52', '#e0a83a'][i % 4]; c.fillRect(x + w - 34, y + 13, 22, 26); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x + w - 30, y + 18, 14, 15); c.strokeStyle = 'rgba(40,30,30,.55)'; c.lineWidth = 1.8; c.beginPath(); c.arc(x + w - 44, y + 32, 14, 0, TAU); c.stroke();
    for (let k = 0; k < 3; k++) { c.strokeStyle = 'rgba(40,40,50,.6)'; c.beginPath(); let xx = x + 14; const e = x + 64 + R() * 20; c.moveTo(xx, y + 46 + k * 11); while (xx < e) { xx += 4; c.lineTo(xx, y + 46 + k * 11 + (R() - 0.5) * 5); } c.stroke(); }
  }
  for (let i = 0; i < 4; i++) {
    const x = i * q, y = 400, H = 112;
    if (i < 2) inkScene(c, x + 6, y + 6, q - 12, H - 12, R, { tint: i ? '40,104,140' : '92,74,120', bg: i ? '#cfe6ea' : '#f4d9b6' });
    else { c.fillStyle = i === 2 ? '#c8402f' : '#f0dfb0'; c.fillRect(x + 4, y + 4, q - 8, H - 8); c.fillStyle = i === 2 ? '#f0dfb0' : '#1f3a5f'; c.beginPath(); c.arc(x + 64, y + 50, 26, 0, TAU); c.fill(); for (let k = 0; k < 4; k++) c.fillRect(x + 20, y + 84 + k * 6, 60 + R() * 28, 3); }
    c.strokeStyle = 'rgba(255,252,240,.9)'; c.lineWidth = 5; c.strokeRect(x + 4, y + 4, q - 8, H - 8);
  }
};
SHEET.screens = (c, h, S, R) => { // 4 格屏幕：代码 | 数据看板 | 群消息 | 地图路径
  const q = S / 2, bg = (i, col) => { c.fillStyle = col; c.fillRect((i % 2) * q, Math.floor(i / 2) * q, q, q); };
  bg(0, '#141a26'); const cols = ['#7fd1c7', '#e0a83a', '#c792ea', '#8fa8c8', '#f07178'];
  for (let i = 0; i < 22; i++) { let x = 14 + Math.floor(R() * 4) * 12; const y = 14 + i * 11; c.fillStyle = '#3c465c'; c.fillRect(4, y, 6, 4); for (let k = 0, n = 1 + R() * 4; k < n; k++) { const w = 10 + R() * 44; if (x + w > q - 10) break; c.fillStyle = cols[Math.floor(R() * 5)]; c.fillRect(x, y, w, 5); x += w + 7; } }
  bg(1, '#0f2033'); c.strokeStyle = '#36c2d6'; c.lineWidth = 4; c.beginPath(); for (let i = 0; i <= 20; i++) c.lineTo(q + 16 + i * 11, 110 - i * 3.2 + Math.sin(i * 1.3) * 14); c.stroke();
  for (let i = 0; i < 12; i++) { const H = 14 + R() * 62; c.fillStyle = i % 4 === 2 ? '#e8603f' : '#3f7fd0'; c.fillRect(q + 16 + i * 19, 236 - H, 12, H); } c.fillStyle = '#ffd36b'; c.fillRect(q + 16, 14, 70, 14); c.fillStyle = '#7fe0a0'; c.fillRect(q + 170, 14, 60, 28);
  bg(2, '#e9edf1'); for (let i = 0; i < 9; i++) { const me = i % 4 === 3, w = 60 + R() * 110, y = q + 12 + i * 27, x = me ? q - 34 - w : 36; c.fillStyle = me ? '#95dd6c' : '#fff'; c.fillRect(x, y, w, 19); c.fillStyle = 'rgba(40,50,60,.65)'; c.fillRect(x + 8, y + 8, w - 20, 4); c.fillStyle = ['#e0805a', '#6f8fd0', '#d0a040', '#57a08a'][i % 4]; c.fillRect(me ? q - 28 : 10, y, 19, 19); }
  bg(3, '#dfe6dc'); c.save(); c.beginPath(); c.rect(q, q, q, q); c.clip(); c.translate(q, q); c.strokeStyle = '#fff'; c.lineWidth = 9; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, i * 48 + 10); c.lineTo(q, i * 48 + 24 * (R() - 0.3)); c.stroke(); c.beginPath(); c.moveTo(i * 48 + 12, 0); c.lineTo(i * 48 + 30 * (R() - 0.3), q); c.stroke(); }
  c.strokeStyle = '#2f7df0'; c.lineWidth = 8; c.beginPath(); c.moveTo(28, 220); c.lineTo(66, 150); c.lineTo(150, 142); c.lineTo(168, 70); c.lineTo(226, 40); c.stroke(); c.fillStyle = '#e8432f'; c.beginPath(); c.arc(226, 38, 11, 0, TAU); c.fill(); c.restore();
};
SHEET.goods = (c, h, S, R) => { // 0 快递箱 | 1 木箱 | 2 条纹布 | 3 白族绣花布（每格 256）
  const q = 256; c.fillStyle = '#c79a66'; c.fillRect(0, 0, q, q); strokes(c, q, R, 60, 60, 2, ['150,108,64', '226,186,134'], 0.3, 0, 0.1); c.fillStyle = 'rgba(232,212,170,.85)'; c.fillRect(0, 112, q, 30); c.fillStyle = '#f5f2e8'; c.fillRect(142, 160, 96, 76); c.fillStyle = '#222'; for (let i = 0; i < 26; i++) c.fillRect(150 + i * 3, 168, 1 + R() * 2, 22); for (let i = 0; i < 4; i++) c.fillRect(150, 198 + i * 8, 40 + R() * 36, 3); c.strokeStyle = 'rgba(90,56,24,.6)'; c.lineWidth = 5; c.strokeRect(0, 0, q, q);
  for (let i = 0; i < 6; i++) { c.fillStyle = warm(150 + R() * 40, 26); c.fillRect(q, i * 43, q, 41); c.fillStyle = 'rgba(40,22,10,.7)'; c.fillRect(q, i * 43 + 40, q, 3); } c.fillStyle = 'rgba(96,60,32,.9)'; for (const k of [0, q - 34]) c.fillRect(q + k, 0, 34, q);
  const cols = ['#c8402f', '#f3ecdc', '#1f3a5f', '#f3ecdc']; for (let i = 0; i < 16; i++) { c.fillStyle = cols[i % 4]; c.fillRect(i * 16, q, 16, q); }
  const cs = ['#e2607a', '#e0a83a', '#6fae8a', '#f3ecdc', '#c8402f']; c.fillStyle = '#23344f'; c.fillRect(q, q, q, q);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const cx = q + 32 + i * 64, cy = q + 32 + j * 64; for (let k = 0; k < 8; k++) { c.fillStyle = cs[(i + j + (k % 2)) % 5]; c.beginPath(); c.ellipse(cx + Math.cos(k * 0.785) * 14, cy + Math.sin(k * 0.785) * 14, 8, 5, k * 0.785, 0, TAU); c.fill(); } c.fillStyle = '#e0a83a'; c.beginPath(); c.arc(cx, cy, 6, 0, TAU); c.fill(); }
  for (let i = 0; i < 32; i++) { c.fillStyle = cs[i % 5]; for (const yy of [q + 2, q * 2 - 10]) { c.beginPath(); c.moveTo(q + i * 8, yy); c.lineTo(q + i * 8 + 4, yy + 8); c.lineTo(q + i * 8 + 8, yy); c.fill(); } }
};

/** 深圳湾夜景，画进文字图集（宽幅，不重复） */
export function paintCity(c, W, S) { const R = rng(77); // 深圳湾夜景（落地窗外）：近处玻璃楼群，远处一线暗海、跨海大桥一串灯
  const H0 = S * 0.36; // 海平线
  let g = c.createLinearGradient(0, 0, 0, H0); g.addColorStop(0, '#0c1430'); g.addColorStop(0.7, '#2a3560'); g.addColorStop(1, '#6d5a70'); c.fillStyle = g; c.fillRect(-4, -4, W + 8, H0 + 4);
  for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(150,140,170,${0.05 + R() * 0.07})`; c.beginPath(); c.ellipse(R() * W, H0 * (0.3 + R() * 0.55), 50 + R() * 90, 5 + R() * 9, 0, 0, TAU); c.fill(); }
  c.fillStyle = '#131a34'; c.beginPath(); c.moveTo(0, H0); for (let i = 0; i <= 40; i++) c.lineTo((i / 40) * W, H0 - 7 - 13 * Math.abs(Math.sin(i * 0.31 + 1)) * (0.6 + 0.4 * Math.sin(i * 0.9))); c.lineTo(W, H0); c.fill(); // 对岸的山
  for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,214,150,${0.3 + R() * 0.5})`; c.fillRect(R() * W, H0 - 3 - R() * 5, 2, 1.6); }
  g = c.createLinearGradient(0, H0, 0, S * 0.62); g.addColorStop(0, '#2c3a62'); g.addColorStop(0.25, '#141f40'); g.addColorStop(1, '#0c142c'); c.fillStyle = g; c.fillRect(-4, H0, W + 8, S - H0 + 4);
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${R() > 0.5 ? '255,208,140' : '150,176,220'},${0.06 + R() * 0.16})`; c.fillRect(R() * W, H0 + 5 + R() * S * 0.2, 8 + R() * 22, 1.3); }
  { // 跨海大桥：缓弯 + 两座斜拉塔
    const by = (x) => H0 + 24 - 13 * Math.sin((x / W) * 2.6 + 0.35); c.strokeStyle = '#8b90ab'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= W; x += 8) c.lineTo(x, by(x)); c.stroke();
    for (let x = 0; x < W; x += 24) { c.fillStyle = '#39415f'; c.fillRect(x, by(x), 2.4, 13); }
    for (const x of [W * 0.4, W * 0.53]) { const y = by(x); c.strokeStyle = '#c9cbe0'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(x, y + 4); c.lineTo(x + 5, y - 46); c.stroke(); c.lineWidth = 0.9; c.strokeStyle = 'rgba(214,220,255,.6)'; for (let k = 1; k < 9; k++) for (const m of [-1, 1]) { c.beginPath(); c.moveTo(x + 5, y - 46 + k * 2); c.lineTo(x + m * k * 7.5, by(x + m * k * 7.5)); c.stroke(); } c.fillStyle = '#ff5544'; c.fillRect(x + 3, y - 50, 4, 4); }
    for (let x = 3; x < W; x += 9.5) { c.fillStyle = '#ffdf9a'; c.fillRect(x, by(x) - 4, 3, 3); c.fillStyle = 'rgba(255,214,130,.24)'; c.fillRect(x, by(x) + 9, 3, 15); } }
  for (let L = 0; L < 3; L++) for (let x = -14 + L * 9; x < W + 20; ) { // 三层楼群，越近越低越密，中间留个看海的豁口
    const w = 30 + R() * 38 + L * 8, mid = Math.abs((x + w / 2) / W - 0.5), H = S * ([0.4, 0.32, 0.24][L] + R() * 0.2 + (mid > 0.27 ? 0.17 : -0.05) - L * 0.02), y = S - H;
    g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, ['#1d2a4c', '#172140', '#0e1529'][L]); g.addColorStop(0.7, ['#2f4270', '#24335c', '#18213d'][L]); g.addColorStop(1, '#0b1122'); c.fillStyle = g;
    const top = Math.floor(R() * 3); c.beginPath(); c.moveTo(x, S); c.lineTo(x, y + (top === 1 ? 16 : 0)); if (top === 2) c.quadraticCurveTo(x + w / 2, y - 18, x + w - 3, y); else c.lineTo(x + w - 3, y); c.lineTo(x + w - 3, S); c.fill();
    const lit = 0.26 + R() * 0.3, hue = R(); for (let yy = y + 18; yy < S - 4; yy += 7) { if (R() < 0.12) { c.fillStyle = 'rgba(190,220,255,.8)'; c.fillRect(x + 4, yy, w - 11, 3); continue; } for (let xx = x + 4; xx < x + w - 8; xx += 6) if (R() < lit) { c.fillStyle = R() > 0.55 ? '#ffd993' : hue > 0.5 ? '#bfe0ff' : '#f2b768'; c.globalAlpha = 0.35 + R() * 0.65; c.fillRect(xx, yy, 4, 3.6); c.globalAlpha = 1; } }
    if (R() > 0.55) { c.fillStyle = ['#4fd6e8', '#ff6fa0', '#8f8bff', '#ffb84a'][Math.floor(R() * 4)]; c.fillRect(x + w - 6, y + 10, 2.4, H * 0.7); } if (R() > 0.6) { c.fillStyle = '#ff4433'; c.fillRect(x + w / 2, y - 14, 3, 4); }
    x += w * (0.86 + R() * 0.4);
  }
}

// ───────── 木刻套印（纸境）：r=墨线 g=纸纹 b=第二色 ─────────
function ink(c, col = '#f00') { c.strokeStyle = c.fillStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; }
function gouge(c, x0, y0, x1, y1, w, R) { // 一刀：两头尖中间粗
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, mx = (x0 + x1) / 2 + nx * (R() - 0.5) * w * 2, my = (y0 + y1) / 2 + ny * (R() - 0.5) * w * 2;
  c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx + nx * w, my + ny * w, x1, y1); c.quadraticCurveTo(mx - nx * w, my - ny * w, x0, y0); c.fill();
}
/** 第二色块（蓝通道叠加） */
function second(c, fn) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = '#0000b0'; fn(); c.restore(); ink(c); }
function paperGrain(c, S, R) { fill(c, S, '#00d000'); for (let i = 0; i < 800; i++) { c.fillStyle = R() > 0.5 ? 'rgba(0,250,0,.35)' : 'rgba(0,120,0,.3)'; c.fillRect(R() * S, R() * S, 24 * R() + 2, 1.5); } }
function roughRect(c, x, y, w, h, lw, R) { for (const [a, b, d, e] of [[x, y, x + w, y], [x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y]]) for (let k = 0; k < 3; k++) { const j = () => (R() - 0.5) * lw * 0.7; c.lineWidth = lw * (0.6 + R() * 0.4); c.beginPath(); c.moveTo(a + j(), b + j()); c.lineTo((a + d) / 2 + j(), (b + e) / 2 + j()); c.lineTo(d + j(), e + j()); c.stroke(); } }
PRINT.pface = (c, h, S, R) => { // 带粗墨框 + 一角排线的「一面」，贴盒子每个面（uv 0..1）
  paperGrain(c, S, R); ink(c); roughRect(c, S * 0.02, S * 0.02, S * 0.96, S * 0.96, S * 0.035, R);
  for (let i = 0; i < 26; i++) { const t = i / 26; gouge(c, S * (0.96 - t * 0.36), S * 0.97, S * 0.97, S * (0.97 - t * 0.6), S * 0.007, R); }
  for (let i = 0; i < 14; i++) gouge(c, S * (0.05 + R() * 0.5), S * (0.1 + R() * 0.8), S * (0.1 + R() * 0.5), S * (0.1 + R() * 0.8), S * 0.002, R);
};
PRINT.pwall = (c, h, S, R) => { // 纸房子正面：墨线门窗
  PRINT.pface(c, h, S, R); ink(c);
  for (const x of [S * 0.1, S * 0.68]) { const y = S * 0.26, w = S * 0.22, H = S * 0.26; second(c, () => c.fillRect(x, y, w, H)); roughRect(c, x, y, w, H, S * 0.016, R); for (let i = 1; i < 4; i++) { gouge(c, x + (w * i) / 4, y, x + (w * i) / 4, y + H, S * 0.006, R); gouge(c, x, y + (H * i) / 4, x + w, y + (H * i) / 4, S * 0.006, R); } }
  c.fillRect(S * 0.39, S * 0.4, S * 0.22, S * 0.6); c.fillStyle = '#00d000'; for (let i = 0; i < 5; i++) c.fillRect(S * (0.42 + i * 0.035), S * 0.44, S * 0.008, S * 0.54); ink(c); for (let i = 0; i < 9; i++) gouge(c, S * 0.04, S * (0.1 + i * 0.012), S * 0.96, S * (0.1 + i * 0.012 + R() * 0.01), S * 0.0035, R);
};
PRINT.proof = (c, h, S, R) => { // 墨线瓦
  paperGrain(c, S, R); ink(c); const n = 7; for (let i = 0; i <= n; i++) { c.lineWidth = S * 0.02; c.beginPath(); c.moveTo((i * S) / n, 0); c.lineTo((i * S) / n + (R() - 0.5) * 6, S); c.stroke(); }
  for (let i = 0; i < n; i++) for (let j = 0; j < 8; j++) { c.lineWidth = S * 0.011; c.beginPath(); c.arc(((i + 0.5) * S) / n, (j * S) / 8, S * 0.06, 0.2, 2.94); c.stroke(); if (R() < 0.3) second(c, () => c.fillRect((i * S) / n, (j * S) / 8, S / n, S / 8)); }
  roughRect(c, 6, 6, S - 12, S - 12, S * 0.03, R);
};
PRINT.pwave = (c, h, S, R) => { // 青海波：一层层弧线，可横向平铺
  paperGrain(c, S, R); const n = 6, q = S / n;
  for (let j = 0; j < 12; j++) for (let i = -1; i <= n; i++) {
    const x = (i + (j % 2 ? 0.5 : 0) + 0.5) * q, y = j * q * 0.52 + q * 0.4; c.fillStyle = '#00cc00'; c.beginPath(); c.arc(x, y, q * 0.56, 0, TAU); c.fill(); ink(c);
    for (const [r, w] of [[0.54, 0.022], [0.4, 0.014], [0.27, 0.011], [0.14, 0.01]]) { c.lineWidth = S * w; c.beginPath(); c.arc(x, y, q * r, 3.1 + R() * 0.1, 6.32); c.stroke(); }
    if ((((i + n) % n) * 7 + j * 3) % 4 === 0) second(c, () => { c.beginPath(); c.arc(x, y, q * 0.4, 3.14, TAU); c.fill(); });
  }
};
PRINT.pwood = (c, h, S, R) => { // 木版刀痕，可平铺
  paperGrain(c, S, R); ink(c); for (let i = 0; i < 90; i++) { const y = R() * S, x = R() * S, l = S * (0.1 + R() * 0.3), w = S * (0.002 + R() * 0.006), dy = (R() - 0.5) * 12; gouge(c, x, y, x + l, y + dy, w, R); if (x + l > S) gouge(c, x - S, y, x + l - S, y + dy, w, R); }
};
PRINT.pplain = (c, h, S, R) => { paperGrain(c, S, R); ink(c); for (let i = 0; i < 9; i++) gouge(c, R() * S, R() * S, R() * S, R() * S, S * 0.0012, R); };
PRINT.pleaf = (c, h, S, R) => { // 纸树冠：一团墨线叶
  paperGrain(c, S, R); for (let i = 0; i < 90; i++) { const x = R() * S, y = R() * S, r = S * (0.03 + R() * 0.03), a = R() * TAU, b = R() < 0.35; tile(c, S, x, y, r * 2, (c) => { c.rotate(a); if (b) second(c, () => { c.beginPath(); c.ellipse(0, 0, r, r * 0.5, 0, 0, TAU); c.fill(); }); ink(c); c.lineWidth = S * 0.006; c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(0, -r * 0.9, r, 0); c.quadraticCurveTo(0, r * 0.9, -r, 0); c.stroke(); c.lineWidth = S * 0.0035; c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.stroke(); }); }
};

// ───────── 镂空层（叶、花、草、网）：近白带阴影，靠顶点色上色 ─────────
function leaf(c, x, y, l, w, a, v, vein = true) {
  c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = grey(Math.min(255, v)); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * 0.45, -w, l, 0); c.quadraticCurveTo(l * 0.45, w, 0, 0); c.fill();
  c.fillStyle = grey(Math.min(255, v * 1.14), 0.55); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * 0.45, -w, l, 0); c.closePath(); c.fill();
  if (vein) { c.strokeStyle = grey(v * 0.7, 0.6); c.lineWidth = Math.max(1, w * 0.1); c.beginPath(); c.moveTo(0, 0); c.lineTo(l * 0.92, 0); c.stroke(); } c.restore();
}
const cluster = (n, l0, l1, wr, spread) => (c, h, S, R) => {
  c.strokeStyle = '#8a7a66'; c.lineWidth = S * 0.012; for (let i = 0; i < 5; i++) { const a = R() * TAU; c.beginPath(); c.moveTo(S / 2, S / 2); c.lineTo(S / 2 + Math.cos(a) * S * 0.3, S / 2 + Math.sin(a) * S * 0.3); c.stroke(); }
  for (let i = 0; i < n; i++) { const t = i / n, a = i * 2.4 + R(), d = Math.sqrt(1 - t) * (0.72 + R() * 0.36) * spread * S, l = S * (l0 + R() * (l1 - l0)); leaf(c, S / 2 + Math.cos(a) * (d - l * 0.45), S / 2 + Math.sin(a) * (d - l * 0.45), l, l * wr, a + (R() - 0.5) * 3.6, 112 + t * 112 + R() * 30); }
};
CUT.leaf = cluster(150, 0.085, 0.13, 0.4, 0.42);
CUT.leafS = cluster(230, 0.055, 0.085, 0.46, 0.44);
CUT.maple = cluster(48, 0.12, 0.17, 0.72, 0.42);
CUT.needle = (c, h, S, R) => {
  for (let k = 0; k < 7; k++) {
    const a0 = -1.57 + (k - 3) * 0.42, L = S * (0.42 + R() * 0.06), x1 = S / 2 + Math.cos(a0) * L, y1 = S * 0.9 + Math.sin(a0) * L * 1.7; c.strokeStyle = '#7b6a55'; c.lineWidth = S * 0.012; c.beginPath(); c.moveTo(S / 2, S * 0.92); c.lineTo(x1, y1); c.stroke();
    for (let i = 0; i < 26; i++) { const t = 0.12 + (i / 26) * 0.9, x = S / 2 + (x1 - S / 2) * t, y = S * 0.92 + (y1 - S * 0.92) * t; for (const m of [-1, 1]) { const a = a0 + m * (0.75 - t * 0.2), l = S * 0.1 * (1.1 - t * 0.5); c.strokeStyle = grey(140 + R() * 105); c.lineWidth = S * 0.0095; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); } }
  }
};
CUT.fir = (c, h, S, R) => { // 冷杉一枝：根在左、尖在右
  c.strokeStyle = '#6f5f4c'; c.lineWidth = S * 0.018; c.beginPath(); c.moveTo(S * 0.02, S * 0.5); c.lineTo(S * 0.96, S * 0.5); c.stroke(); c.lineCap = 'round';
  for (let i = 0; i < 17; i++) { const t = i / 17, x = S * (0.03 + t * 0.9), w = S * (0.32 + R() * 0.1) * Math.pow(1 - t, 0.75) + S * 0.05; for (const m of [-1, 1]) { const x1 = x + w * 0.62, y1 = S * 0.5 + m * w; c.strokeStyle = grey(120 + R() * 50); c.lineWidth = S * 0.024; c.beginPath(); c.moveTo(x, S * 0.5); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = grey(175 + R() * 70); c.lineWidth = S * 0.012; c.beginPath(); c.moveTo(x, S * 0.5 - 2); c.lineTo(x1, y1 - 3); c.stroke(); } }
};
CUT.willow = (c, h, S, R) => { // 一片垂条，上端为根
  for (let k = 0; k < 11; k++) { const x = S * (0.07 + k * 0.086), L = S * (0.7 + R() * 0.28), dr = (R() - 0.5) * 0.08; c.strokeStyle = '#a9a878'; c.lineWidth = S * 0.006; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + dr * L, L); c.stroke(); for (let y = S * 0.02; y < L - S * 0.04; y += S * 0.026) leaf(c, x + dr * y, y, S * (0.07 + R() * 0.03), S * 0.013, 1.57 + (R() - 0.5) * 1.3, 150 + R() * 100, false); }
};
CUT.bamboo = (c, h, S, R) => { for (let k = 0; k < 9; k++) { const x = S * (0.36 + R() * 0.28), y = S * (0.12 + R() * 0.42); for (let i = 0; i < 5; i++) leaf(c, x, y, S * (0.24 + R() * 0.1), S * 0.028, 0.5 + i * 0.52 + R() * 0.3, 140 + R() * 110, true); } };
CUT.blossom = (c, h, S, R) => { // 樱/梨花一团
  c.strokeStyle = '#6d5648'; c.lineWidth = S * 0.012; for (let i = 0; i < 4; i++) { const a = R() * TAU; c.beginPath(); c.moveTo(S / 2, S / 2); c.lineTo(S / 2 + Math.cos(a) * S * 0.36, S / 2 + Math.sin(a) * S * 0.36); c.stroke(); }
  for (let i = 0; i < 96; i++) { const t = i / 96, a = i * 2.4 + R(), d = Math.sqrt(1 - t) * S * (0.22 + 0.13 * Math.sin(a * 3 + 1) + R() * 0.12), x = S / 2 + Math.cos(a) * d, y = S / 2 + Math.sin(a) * d, r = S * (0.024 + R() * 0.013), v = 158 + t * 80 + R() * 17; for (let k = 0; k < 5; k++) { c.fillStyle = grey(Math.min(255, v - (k % 2) * 14)); c.beginPath(); c.arc(x + Math.cos(k * 1.257 + a) * r * 0.75, y + Math.sin(k * 1.257 + a) * r * 0.75, r * 0.68, 0, TAU); c.fill(); } c.fillStyle = 'rgba(214,120,110,.9)'; c.beginPath(); c.arc(x, y, r * 0.26, 0, TAU); c.fill(); }
};
CUT.bougain = (c, h, S, R) => { // 三角梅苞片：三瓣纸质
  for (let i = 0; i < 40; i++) { const t = i / 40, a = i * 2.4 + R(), d = Math.sqrt(1 - t) * S * (0.26 + R() * 0.18), x = S / 2 + Math.cos(a) * d, y = S / 2 + Math.sin(a) * d, r = S * (0.055 + R() * 0.02), a0 = R() * TAU, v = 168 + t * 80; for (let k = 0; k < 3; k++) { c.save(); c.translate(x, y); c.rotate(a0 + k * 2.094); c.fillStyle = grey(Math.min(255, v - k * 13)); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-r * 0.75, -r * 0.4, -r * 0.4, -r * 1.05, 0, -r * 1.2); c.bezierCurveTo(r * 0.4, -r * 1.05, r * 0.75, -r * 0.4, 0, 0); c.fill(); c.strokeStyle = 'rgba(120,120,120,.35)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r); c.stroke(); c.restore(); } c.fillStyle = '#fff6c8'; c.beginPath(); c.arc(x, y, r * 0.14, 0, TAU); c.fill(); }
};
CUT.grass = (c, h, S, R) => { for (let i = 0; i < 46; i++) { const x = S * (0.2 + R() * 0.6), H = S * (0.4 + R() * 0.55), lean = (R() - 0.5) * S * 0.34, w = S * 0.013, v = 140 + R() * 100; const g = c.createLinearGradient(0, S, 0, S - H); g.addColorStop(0, grey(v * 0.55)); g.addColorStop(1, grey(Math.min(255, v * 1.1))); c.fillStyle = g; c.beginPath(); c.moveTo(x - w, S); c.quadraticCurveTo(x, S - H * 0.6, x + lean, S - H); c.quadraticCurveTo(x + w * 1.5, S - H * 0.5, x + w, S); c.fill(); } };
CUT.reed = (c, h, S, R) => { // 芦苇：杆+穗
  for (let i = 0; i < 9; i++) { const x = S * (0.14 + i * 0.085), H = S * (0.7 + R() * 0.25), lean = S * (0.02 + R() * 0.07); c.strokeStyle = '#a7b07a'; c.lineWidth = S * 0.009; c.beginPath(); c.moveTo(x, S); c.quadraticCurveTo(x, S - H * 0.6, x + lean, S - H); c.stroke(); for (let k = 0; k < 3; k++) leaf(c, x, S - H * (0.2 + k * 0.18), S * 0.2, S * 0.014, -1.57 + (R() - 0.5) * 1.6, 170, false); for (let k = 0; k < 34; k++) { const t = k / 34; c.strokeStyle = `rgba(${235 + R() * 20},${215 + R() * 25},${175 + R() * 30},.95)`; c.lineWidth = S * 0.006; const px = x + lean * (1 - t * 0.2), py = S - H + t * S * 0.17; c.beginPath(); c.moveTo(px, py); c.lineTo(px + S * (0.01 + R() * 0.035), py + S * 0.03); c.stroke(); } }
};
CUT.flowers = (c, h, S, R) => { // 4 格：格桑花 | 油菜花 | 小白花 | 叶丛
  const q = S / 2, stem = (x, y0, y1) => { c.strokeStyle = '#7c9a58'; c.lineWidth = S * 0.007; c.beginPath(); c.moveTo(x, y0); c.quadraticCurveTo(x + (R() - 0.5) * 20, (y0 + y1) / 2, x, y1); c.stroke(); };
  for (let i = 0; i < 7; i++) { const x = q * (0.14 + (i % 4) * 0.24 + R() * 0.05), y = q * (0.2 + R() * 0.32), r = q * 0.105; stem(x, q, y); for (let k = 0; k < 8; k++) { c.save(); c.translate(x, y); c.rotate(k * 0.785); c.fillStyle = grey(k % 2 ? 255 : 226); c.beginPath(); c.ellipse(0, -r * 0.62, r * 0.34, r * 0.56, 0, 0, TAU); c.fill(); c.restore(); } c.fillStyle = '#f2b836'; c.beginPath(); c.arc(x, y, r * 0.26, 0, TAU); c.fill(); }
  for (let i = 0; i < 9; i++) { const x = q + q * (0.1 + i * 0.1), y = q * (0.12 + R() * 0.25); stem(x, q, y); for (let k = 0; k < 16; k++) { const a = R() * TAU, d = q * 0.07 * Math.sqrt(R()), fx = x + Math.cos(a) * d, fy = y + Math.sin(a) * d * 1.3 + q * 0.03; c.fillStyle = grey(216 + R() * 39); for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { c.beginPath(); c.arc(fx + dx * 3.4, fy + dy * 3.4, 3.5, 0, TAU); c.fill(); } } }
  for (let i = 0; i < 26; i++) { const x = q * (0.06 + R() * 0.88), y = q + q * (0.15 + R() * 0.6); stem(x, S, y); c.fillStyle = grey(236 + R() * 19); for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.257) * 5.4, y + Math.sin(k * 1.257) * 5.4, 4.8, 0, TAU); c.fill(); } c.fillStyle = '#f2c84e'; c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); }
  c.save(); c.beginPath(); c.rect(q + 2, q + 2, q - 4, q - 2); c.clip(); for (let i = 0; i < 34; i++) leaf(c, q + q * (0.5 + (R() - 0.5) * 0.3), S - 3, q * (0.45 + R() * 0.42), q * 0.045, -1.57 + (R() - 0.5) * 2.6, 120 + R() * 120); c.restore();
};
CUT.fan = (c, h, S, R) => { // 绿萝/菜叶 大圆叶
  for (let i = 0; i < 22; i++) { const a = i * 2.4, t = i / 22, d = Math.sqrt(1 - t) * S * 0.33, r = S * 0.11, v = 130 + t * 110; c.save(); c.translate(S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d); c.rotate(a + 1.57); c.fillStyle = grey(Math.min(250, v)); c.beginPath(); c.moveTo(0, r * 0.45); c.bezierCurveTo(-r * 1.2, r * 0.9, -r, -r * 0.6, 0, -r * 1.25); c.bezierCurveTo(r, -r * 0.6, r * 1.2, r * 0.9, 0, r * 0.45); c.fill(); c.strokeStyle = grey(v * 0.72, 0.7); c.lineWidth = 2.6; c.beginPath(); c.moveTo(0, r * 0.4); c.lineTo(0, -r); c.stroke(); c.restore(); }
};
CUT.net = (c, h, S) => { c.strokeStyle = '#d8d2c0'; c.lineWidth = S * 0.012; const n = 12, q = S / n; for (let i = -n; i < n * 2; i++) { c.beginPath(); c.moveTo(i * q, 0); c.lineTo(i * q + S, S); c.stroke(); c.beginPath(); c.moveTo(i * q, S); c.lineTo(i * q + S, 0); c.stroke(); } };
CUT.huachuang = (c, h, S) => { // 花窗镂空 4 款
  const q = S / 2;
  for (let i = 0; i < 4; i++) {
    c.save(); c.translate((i % 2) * q, Math.floor(i / 2) * q); c.beginPath(); c.rect(0, 0, q, q); c.clip(); c.lineWidth = q * 0.05; c.strokeStyle = '#cfcabd'; c.strokeRect(q * 0.03, q * 0.03, q * 0.94, q * 0.94); const cx = q / 2, cy = q / 2;
    if (i === 0) for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(((k + 0.5) * q) / 3, ((j + 0.5) * q) / 3, q * 0.17, 0, TAU); c.stroke(); }
    if (i === 1) { c.beginPath(); c.arc(cx, cy, q * 0.45, 0, TAU); c.stroke(); for (let k = 0; k < 8; k++) { c.save(); c.translate(cx, cy); c.rotate(k * 0.785); c.beginPath(); c.ellipse(0, -q * 0.24, q * 0.09, q * 0.22, 0, 0, TAU); c.stroke(); c.restore(); } }
    if (i === 2) { for (let k = 1; k < 4; k++) { const d = (k * q) / 8; c.strokeRect(d, d, q - 2 * d, q - 2 * d); } c.beginPath(); c.moveTo(cx, 0); c.lineTo(cx, q); c.moveTo(0, cy); c.lineTo(q, cy); c.stroke(); }
    if (i === 3) for (let k = -2; k < 5; k++) { c.beginPath(); c.moveTo((k * q) / 3, 0); c.lineTo((k * q) / 3 + q, q); c.moveTo((k * q) / 3 + q / 3, 0); c.lineTo((k * q) / 3 - (2 * q) / 3, q); c.stroke(); }
    c.restore();
  }
};
CUT.weed = (c, h, S, R) => { // 海菜/水草带状
  for (let i = 0; i < 13; i++) { const x = S * (0.1 + i * 0.065), H = S * (0.55 + R() * 0.42), p = R() * 6, w = S * (0.012 + R() * 0.012); c.fillStyle = grey(130 + R() * 110); c.beginPath(); for (const sg of [-1, 1]) for (let k = 0; k <= 24; k++) { const t = (sg < 0 ? k : 24 - k) / 24; c.lineTo(x + Math.sin(t * 7 + p) * S * 0.06 * t + sg * w * (1 - t * 0.7), S - t * H); } c.fill(); }
};
CUT.streamer = (c, h, S, R) => { for (let i = 0; i < 5; i++) { const x = S * (0.02 + i * 0.196); c.fillStyle = grey(i % 2 ? 255 : 225); c.fillRect(x, 0, S * 0.17, S * 0.97); for (let k = 0; k < 8; k++) c.clearRect(x + k * S * 0.0213, S * (0.93 + R() * 0.03), S * 0.011, S * 0.1); } };

// ───────── 汇总 ─────────
const K = Object.keys, nT = K(T).length, nS = K(SHEET).length, nD = K(DYES).length, nP = K(PRINT).length;
export const LAYERS = [null, ...K(T), ...K(SHEET), ...K(DYES).map((k) => 'dye:' + k), ...K(PRINT), ...K(CUT)];
export const DYE_RANGE = [1 + nT + nS, 1 + nT + nS + nD];
export const PRINT_RANGE = [DYE_RANGE[1], DYE_RANGE[1] + nP];
export const CUT_START = PRINT_RANGE[1];
const INDEX = new Map(LAYERS.map((k, i) => [k, i]));
export function layerIndex(n) { if (!n) return 0; const i = INDEX.get(n); if (i === undefined) throw new Error('[kit] 没有这层贴图：' + n); return i; }

const L2S = Uint8Array.from({ length: 256 }, (_, i) => { const v = i / 255; return Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)); });
const l2s = (v) => L2S[Math.max(0, Math.min(255, Math.round(v)))];
/** 可平铺值噪声表 */
function noiseMap(O, w, s) {
  const h = (a, b) => { const q = Math.sin((a % w) * 127.1 + (b % w) * 311.7 + s * 17.3) * 43758.5453; return q - Math.floor(q); }, out = new Float32Array(O * O);
  for (let y = 0; y < O; y++) for (let x = 0; x < O; x++) { const X = (x / O) * w, Y = (y / O) * w, xi = Math.floor(X), yi = Math.floor(Y), f = X - xi, g = Y - yi, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); out[y * O + x] = (h(xi, yi) * (1 - u) + h(xi + 1, yi) * u) * (1 - v) + (h(xi, yi + 1) * (1 - u) + h(xi + 1, yi + 1) * u) * v; }
  return out;
}
let layerTex = null;
/** 把所有图层画成一整块像素（近一秒，几十 MB；传上显卡就丢掉，显卡上下文丢失后再画一次）。生成器：每画完一层歇一下 */
function* paintSteps() {
  const S = 512, O = config.texSize, N = LAYERS.length, data = new Uint8Array(O * O * 4 * N);
  const mk = (s) => { const c = document.createElement('canvas'); c.width = c.height = s; return [c, c.getContext('2d', { willReadFrequently: true })]; };
  const [A, a] = mk(S), [B, b] = mk(S), [, o] = mk(O), [, o2] = mk(O);
  const n1 = noiseMap(O, 9, 1), n2 = noiseMap(O, 34, 2), n3 = noiseMap(O, 3, 3);
  for (let i = 1; i < N; i++) {
    if (i > 1) yield;
    const k = LAYERS[i], R = rng(i * 37 + 5);
    for (const x of [a, b]) { x.reset ? x.reset() : (x.setTransform(1, 0, 0, 1, 0, 0), x.globalAlpha = 1, x.globalCompositeOperation = 'source-over'); x.clearRect(0, 0, S, S); }
    const cut = i >= CUT_START, dye = i >= DYE_RANGE[0] && i < DYE_RANGE[1], tiled = i <= nT, linear = !cut && i >= DYE_RANGE[0];
    if (dye) { fill(a, S, '#000'); DYES[k.slice(4)](a, S, R); } else (T[k] || SHEET[k] || PRINT[k] || CUT[k])(a, b, S, R);
    o.clearRect(0, 0, O, O); o.imageSmoothingQuality = 'high'; o.drawImage(A, 0, 0, O, O);
    const im = o.getImageData(0, 0, O, O).data; let hm = null;
    if (tiled) { o2.clearRect(0, 0, O, O); o2.drawImage(b.getImageData(S / 2, S / 2, 1, 1).data[3] ? B : A, 0, 0, O, O); hm = o2.getImageData(0, 0, O, O).data; }
    let mr = 0, mg = 0, mb = 0, mn = 0;
    if (cut) { for (let p = 0; p < im.length; p += 4) if (im[p + 3] > 200) { mr += im[p]; mg += im[p + 1]; mb += im[p + 2]; mn++; } mr /= mn || 1; mg /= mn || 1; mb /= mn || 1; }
    for (let y = 0; y < O; y++) for (let x = 0; x < O; x++) {
      const w = y * O + x, p = w * 4, q = (i * O * O + (O - 1 - y) * O + x) * 4; // 翻转 Y：画布顶 = v1
      let r = im[p], g = im[p + 1], bl = im[p + 2], al = im[p + 3];
      if (dye) { r = Math.min(255, r * (0.78 + 0.3 * n2[w]) + 10 * n1[w]); g = 255 * (0.18 + 0.34 * n1[w] + 0.2 * n2[w] + 0.28 * n3[w]); bl = 0; } // 晕染
      if (linear) { r = l2s(r); g = l2s(g); bl = l2s(bl); } // 数据通道：抵消 sRGB 解码
      if (cut && al < 250) { const t = al / 255; r = r * t + mr * (1 - t); g = g * t + mg * (1 - t); bl = bl * t + mb * (1 - t); }
      if (tiled) al = hm[p] * 0.3 + hm[p + 1] * 0.59 + hm[p + 2] * 0.11; else if (!cut) al = 128;
      data[q] = r; data[q + 1] = g; data[q + 2] = bl; data[q + 3] = al;
    }
  }
  return data;
}
const finish = (g) => { let r; do r = g.next(); while (!r.done); return r.value; };
let job = null;
/** 手机/省电档用小一号的贴图；已经开画就不改了 */
export const setTexSize = (n) => { if (!layerTex && !job) config.texSize = n; };
const paintLayers = () => { const g = job || paintSteps(); job = null; return finish(g); };
/** 趁玩家看标题时切片备好（每片约一层，不卡动画）。没备完就进图也行：剩下的当场画完 */
export async function prepare() {
  if (layerTex || job) return;
  const g = job = paintSteps();
  while (job === g) { const t = performance.now(); let r; do r = g.next(); while (!r.done && performance.now() - t < 5); if (r.done) { job = (function* () { return r.value; })(); return; } await new Promise((f) => setTimeout(f, 12)); }
}
function upload(t) { t.image.data = paintLayers(); t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; t.needsUpdate = true; }
/** 引擎在 webglcontextrestored 时调用 */
export function restoreLayers() { if (layerTex) upload(layerTex); }
export function getLayerTexture() {
  if (layerTex) return layerTex;
  const O = config.texSize, t = new THREE.DataArrayTexture(null, O, O, LAYERS.length);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.userData.shared = true; upload(t);
  return (layerTex = t);
}
/** 单层预览（dev 用） */
export function layerPreview(i) {
  const px = paintLayers(), O = config.texSize, c = document.createElement('canvas'); c.width = c.height = O; const x = c.getContext('2d'), im = x.createImageData(O, O);
  for (let y = 0; y < O; y++) im.data.set(px.subarray((i * O + (O - 1 - y)) * O * 4, (i * O + (O - y)) * O * 4), y * O * 4);
  if (i < CUT_START) for (let p = 3; p < im.data.length; p += 4) im.data[p] = 255; x.putImageData(im, 0, 0); return c;
}
