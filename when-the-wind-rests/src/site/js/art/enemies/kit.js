// 纸怪共用：姿势变形、表情、手脚。纸怪默认正面或朝画面右；脚底约在 y=h-24。
import { C, ell, rrect, poly } from '../press.js';
export { C, ell, rrect, poly };
export * from '../press.js';

/** 四个姿势的整体变形（t=0 脚底 → 1 头顶） */
export function poseWarp(pose, w, h, k = 1) {
  const c = w / 2, b = h - 24;
  if (pose === 'attack') return ([x, y]) => { const t = (b - y) / b; return [c + (x - c) * (1 + 0.07 * t) + 62 * k * t * t - 14 * t, y + 16 * t]; };
  if (pose === 'hurt') return ([x, y]) => { const t = (b - y) / b, z = Math.abs(((y / 46) % 2) - 1) - 0.5; return [c + (x - c) * 0.97 - 58 * k * t * t + z * 11, y + 26 * t + ((x / 60) % 2 > 1 ? 1 : -1) * 2]; };
  if (pose === 'loose') return ([x, y]) => { const t = Math.max(0, (b - y) / b); return [c + (x - c) * (1.05 - 0.05 * t) + Math.sin(t * 3.4) * 22 * k - 16 * t, b - (b - y) * (0.93 - 0.07 * t) + ((x - c) / c) ** 2 * 26 * t]; };
  return ([x, y]) => [x, y];
}
/** 折痕与撕口：受击时加 */
export function creases(p, w, h) { for (let i = 0; i < 7; i++) { const x = w * (0.2 + p.r() * 0.6), y = h * (0.15 + p.r() * 0.6), a = p.r() * 3; p.ink(`M${x} ${y}L${x + Math.cos(a) * w * 0.12} ${y + Math.sin(a) * h * 0.12} ${x + Math.cos(a + 0.8) * w * 0.2} ${y + Math.sin(a + 0.8) * h * 0.16}`, { w: 3.4, plate: 'all', cut: true }); } }

/**
 * 简脸（正面）。o:{e 眼型, m 嘴型, gap 眼距半宽, r 眼大小, cut 阴刻(白线), brow}
 * 眼：stare dot half happy closed x wide swirl side  嘴：line grin shout smile wavy o clench sad
 */
export function mface(p, x, y, s, o = {}) {
  const { e = 'stare', m = 'line', gap = 34, r = 20, cut = false, brow = 0, my = 48, mw = 44, tongue = 'zhu' } = o;
  const L = (d, w, q = {}) => p.ink(d, { w, chip: 0, cut, plate: cut ? 'all' : 'key', ...q });
  p.at(x, y, o.rot || 0, s, () => {
    for (const d of [-1, 1]) {
      const X = d * gap;
      if (e === 'stare' || e === 'wide' || e === 'side' || e === 'half') {
        const R = e === 'wide' ? r * 1.25 : r; p.part(ell(X, 0, R, R * (e === 'half' ? 0.9 : 1.05)), { ink: 5.5, margin: 0 }); p.fill('key', ell(X + (e === 'side' ? r * 0.45 : 2), e === 'half' ? 5 : 1, e === 'wide' ? r * 0.3 : r * 0.46)); p.cut('all', ell(X + (e === 'side' ? r * 0.6 : r * 0.2), -r * 0.12, r * 0.13));
        if (e === 'half') p.part(`M${X - r - 5} -1 R${X - r} ${-r} ${X} ${-r - 7} ${X + r} ${-r} ${X + r + 5} -1Z`, { fill: o.lid ? [o.lid] : ['key'], ink: 4, margin: 0 });
        if (e !== 'half') L(`M${X - r * 0.9} ${r * 1.45} R${X} ${r * 1.7} ${X + r * 0.9} ${r * 1.4}`, 3);
      } else if (e === 'dot') p.cut === 0 || (cut ? p.cut('all', ell(X, 0, r * 0.45)) : p.fill('key', ell(X, 0, r * 0.45)));
      else if (e === 'happy') L(`M${X - r} 6 R${X} ${-r * 0.7} ${X + r} 6`, 7);
      else if (e === 'closed') L(`M${X - r} -3 R${X} ${r * 0.6} ${X + r} -3`, 7);
      else if (e === 'x') { L(`M${X - r * 0.8} ${-r * 0.8}L${X + r * 0.8} ${r * 0.8}`, 8); L(`M${X + r * 0.8} ${-r * 0.8}L${X - r * 0.8} ${r * 0.8}`, 8); }
      else if (e === 'swirl') { let q = 'M'; for (let i = 0; i < 20; i++) { const a = i * 0.65 * d, R = 2 + i * r / 17; q += (i === 1 ? 'R' : ' ') + (X + Math.cos(a) * R).toFixed(1) + ' ' + (Math.sin(a) * R).toFixed(1); } L(q, 4.4); }
      if (brow) L(`M${X - d * r * 1.1} ${-r * 1.5 + brow * 12} R${X} ${-r * 1.75} ${X + d * r * 1.1} ${-r * 1.5 - brow * 9}`, 9, { taper: [0.05, 0.5] });
    }
    const w = mw;
    if (m === 'line') L(`M${-w * 0.6} ${my}L${w * 0.6} ${my}`, 7);
    else if (m === 'smile') L(`M${-w} ${my - 8} R0 ${my + 12} ${w} ${my - 8}`, 7);
    else if (m === 'sad') L(`M${-w * 0.7} ${my + 8} R0 ${my - 8} ${w * 0.7} ${my + 8}`, 7);
    else if (m === 'wavy') L(`M${-w} ${my} R${-w * 0.6} ${my - 9} ${-w * 0.2} ${my + 7} ${w * 0.2} ${my - 8} ${w * 0.6} ${my + 7} ${w} ${my - 4}`, 7);
    else if (m === 'grin' || m === 'clench') {
      const d = `M${-w} ${my - 12} R0 ${my - 2} ${w} ${my - 12} L${w * 0.86} ${my + 14} R0 ${my + 30} ${-w * 0.86} ${my + 14}Z`; p.part(d, { ink: 6, margin: 0 }); L(`M${-w * 0.92} ${my + 3} R0 ${my + 14} ${w * 0.92} ${my + 3}`, 3.4, { cut: false, plate: 'key' }); for (let i = -3; i <= 3; i++) L(`M${i * w * 0.25} ${my - 8}L${i * w * 0.24} ${my + 22}`, 3.4, { cut: false, plate: 'key' });
    } else if (m === 'shout') { const d = `M${-w} ${my - 12} R0 ${my - 24} ${w} ${my - 12} ${w * 0.8} ${my + 34} 0 ${my + 48} ${-w * 0.8} ${my + 34} ${-w} ${my - 12}Z`; p.part(d, { fill: 'key', ink: 6, margin: 0 }); p.clip(d, () => { p.cut('all', `M${-w} ${my - 30}L${w} ${my - 30} ${w} ${my - 6} R0 ${my - 14} ${-w} ${my - 6}Z`); if (tongue && p.plates[tongue]) { p.cut('all', ell(0, my + 44, w * 0.55, 20)); p.fill(tongue, ell(0, my + 44, w * 0.55, 20)); } }); }
    else if (m === 'o') p.part(ell(0, my + 6, w * 0.32, w * 0.4), { fill: 'key', ink: 4, margin: 0 });
  });
}
/** 细胳膊细腿（折线纸签） */
export function limb(p, d, o = {}) { const w = o.w || 16; p.ink(d, { w: w + 8, taper: [0, 0], nib: 0, margin: 10, chip: 0 }); p.ink(d, { w: w - 2, taper: [0, 0], nib: 0, chip: 0, cut: true, plate: 'all' }); if (o.fill) p.ink(d, { w: w - 2, taper: [0, 0], nib: 0, chip: 0, plate: o.fill }); }
export function boot(p, x, y, s = 1, fill = 'key') { p.at(x, y, 0, s, () => p.part('M-14 -30L12 -30 14 -12 R34 -10 46 4 L46 12 -16 12Z', { fill, ink: 5 })); }
/** 小手：指着 / 握着 */
export function hand(p, x, y, rot, s, o = {}) {
  p.at(x, y, rot, s, () => {
    if (o.point) { p.part('M-34 -20 R-4 -30 16 -22 L66 -20 R76 -12 66 -4 L22 -4 R30 6 22 12 28 22 16 28 R0 34 -34 22Z', { fill: o.fill, ink: 5 }); p.ink('M22 -4L4 -4', { w: 3.4 }); p.ink('M22 12L6 12', { w: 3.4 }); }
    else { p.part('M-30 -20 R-6 -32 16 -26 34 -12 32 12 18 26 -4 28 -30 20Z', { fill: o.fill, ink: 5 }); for (const i of [-1, 0, 1]) p.ink(`M30 ${i * 11}L10 ${i * 12}`, { w: 3.4 }); }
  });
}
/** 面单条码 */
export function barcode(p, x, y, w, h, o = {}) { let u = 0; while (u < w) { const b = 2 + p.r() * 6; p.fill(o.plate || 'key', rrect(x + u, y, Math.min(b, w - u), h, 0.5)); u += b + 2 + p.r() * 5; } }
import { flatten } from '../press.js';
/** 沿曲线走的纸带，可带字。o:{fill, size, plate, cut, from, gap} */
export function ribbon(p, d, w, str = '', o = {}) {
  const q = { taper: [0, 0], nib: 0, chip: 0 };
  p.ink(d, { ...q, w: w + 13, margin: o.margin ?? 10 }); p.ink(d, { ...q, w, cut: true, plate: 'all' }); if (o.fill) p.ink(d, { ...q, w, plate: o.fill });
  if (!str) return;
  const P = flatten(d, 4)[0].pts, cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const size = o.size || w * 0.7; let s = o.from ?? size;
  for (const c of str) { let i = 1; while (i < P.length - 1 && cum[i] < s) i++; const a = P[Math.max(0, i - 3)], b = P[Math.min(P.length - 1, i + 3)]; if (s < cum[cum.length - 1] - size * 0.3) p.at(P[i][0], P[i][1], Math.atan2(b[1] - a[1], b[0] - a[0]), 1, () => p.text(c, 0, 0, { size, plate: o.plate || 'key', cut: o.cut, rot: 0.04 })); s += size * (o.gap || 1.12); }
}
