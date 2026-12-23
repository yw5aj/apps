// 立绘共用的小部件
import { ell } from '../press.js';

/** 头部坐标系：绕脖子歪头 */
export const headAt = (p, E, S) => (fn) => { const [x, y, s] = S.head, [nx, ny] = S.neck; return p.turn(nx, ny, (E.tilt || 0) * (S.tiltK ?? 1), () => p.at(x, y + (E.dy || 0), 0, s, fn)); };

/** 扎染花：从靛版上挖白，边缘带针脚点 */
export function dyeFlower(p, x, y, r, n = 6, plate = 'main') {
  const q = p.r() * 6;
  p.cut(plate, ell(x, y, r * 0.13));
  for (let i = 0; i < n; i++) {
    const a = q + i / n * 6.283, c = Math.cos(a), s = Math.sin(a), at = (d, w) => `${x + c * d - s * w} ${y + s * d + c * w}`;
    p.cut(plate, `M${at(r * 0.24, 0)}Q${at(r * 0.5, r * 0.26)} ${at(r * 0.82, 0)}Q${at(r * 0.5, -r * 0.26)} ${at(r * 0.24, 0)}Z`);
    p.fill(plate, `M${at(r * 0.36, 0)}Q${at(r * 0.52, r * 0.09)} ${at(r * 0.66, 0)}Q${at(r * 0.52, -r * 0.09)} ${at(r * 0.36, 0)}Z`);
  }
  const m = Math.round(r * 0.5);
  for (let i = 0; i < m; i++) { const a = i / m * 6.283; p.cut(plate, ell(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.035 + 1.2, r * 0.035 + 1.2)); }
}
/** 小山茶 */
export function camellia(p, r) {
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + 0.3; p.part(ell(Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56, r * 0.5, r * 0.42, a), { fill: 'accent', ink: 4, margin: i ? 0 : 6 }); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; p.part(ell(Math.cos(a) * r * 0.26, Math.sin(a) * r * 0.26, r * 0.3, r * 0.26, a), { fill: 'accent', ink: 3, margin: 0 }); }
  p.part(ell(0, 0, r * 0.2), { ink: 3, margin: 0 }); for (let i = 0; i < 5; i++) p.fill('key', ell(Math.cos(i * 1.26) * r * 0.1, Math.sin(i * 1.26) * r * 0.1, 1.8));
}
/** 近侧耳朵 */
export function ear(p, o = {}) {
  const { x = -100, y = 14, s = 1, lobe = 0, skin = ['skin'] } = o;
  p.at(x, y, o.rot || 0, s, () => {
    p.part(`M10 -34 R-10 -46 -24 -34 -26 -8 -18 18 -14 ${36 + lobe} -2 ${46 + lobe} 10 38Z`, { fill: skin, ink: 5.5, edge: `M10 -36 R-10 -46 -24 -34 -26 -8 -18 18 -14 ${36 + lobe} -2 ${46 + lobe} 12 36` });
    p.fill('shade', 'M8 -22 R-8 -32 -16 -20 -14 0 -6 14 6 20Z'); p.ink('M4 -28 R-12 -32 -17 -14 -10 4 -8 16', { w: 3.4, chip: 0 });
  });
}
/** 一组皱纹：[[路径,宽],…] */
export const wrinkles = (p, l) => l.forEach(([d, w = 3.6]) => p.ink(d, { w, chip: 0, taper: [0.4, 0.45] }));
