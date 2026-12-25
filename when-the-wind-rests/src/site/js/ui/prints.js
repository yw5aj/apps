// 明信片大小的套色木刻：几样刻刀，尾声的一周小画（maps/_week.js）和捡到的明信片（ui/postcards.js）共用。画幅 560×350。
import { rngOf } from '../engine/globals.js'

export const C = { ink: '#1c1a1a', paper: '#f3ecdc', blue: '#1f3a5f', sky: '#7fa3bd', red: '#c8402f', yel: '#e0a83a', moss: '#5d7a52', wood: '#8a6a48' }, W = 560, H = 350
let R = rngOf(1)
/** 换一粒种子：同一张画每次刻得一样 */
export const seed = n => { R = rngOf(n) }, rnd = () => R()
// 刀味线：两头尖、略抖
export const cut = (x, a, b, c, d, w = 4, col = C.ink) => { const dx = c - a, dy = d - b, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, m = .4 + R() * .2, j = () => (R() - .5) * 1.4; x.fillStyle = col; x.beginPath(); x.moveTo(a, b); x.lineTo(a + dx * m + nx * w / 2 + j(), b + dy * m + ny * w / 2 + j()); x.lineTo(c, d); x.lineTo(a + dx * m - nx * w / 2 + j(), b + dy * m - ny * w / 2 + j()); x.fill() }
/** 套色块：色版比墨线错开一点点 */
export const shape = (x, p, fill, w = 4) => { x.save(); x.translate(2.5, -2); x.fillStyle = fill; x.beginPath(); p.forEach(q => x.lineTo(...q)); x.closePath(); x.fill(); x.restore(); if (w) p.forEach((q, i) => { const n = p[(i + 1) % p.length]; cut(x, q[0], q[1], n[0], n[1], w) }) }
export const disc = (x, a, b, r, fill, w = 4, sy = 1) => shape(x, Array.from({ length: 22 }, (_, i) => { const t = i / 22 * 6.283; return [a + Math.cos(t) * r, b + Math.sin(t) * r * sy] }), fill, w)
export const waves = (x, y0, y1, col = C.blue) => { for (let y = y0; y < y1; y += 12) for (let a = 20 + R() * 40; a < W - 40; a += 46 + R() * 40) cut(x, a, y, a + 26 + R() * 24, y + (R() - .5) * 3, 3.2, col) }
export const hills = (x, y, col, s = 1) => shape(x, [[0, y], [60, y - 50 * s], [110, y - 26 * s], [180, y - 78 * s], [250, y - 30 * s], [330, y - 92 * s], [410, y - 36 * s], [470, y - 62 * s], [560, y - 18 * s], [560, y + 6], [0, y + 6]], col, 3.4)
export const man = (x, a, b, s = 1, o = {}) => { x.save(); x.translate(a, b); x.scale(s, s); shape(x, o.sit ? [[-16, -44], [16, -44], [18, -4], [40, -4], [40, 26], [28, 26], [27, 8], [-16, 8]] : [[-15, -44], [15, -44], [18, 0], [12, 34], [2, 34], [0, 6], [-3, 34], [-13, 34], [-18, 0]], o.col || '#59646e'); disc(x, 0, -62, 19, '#f0cfb0', 3.4); shape(x, [[-20, -64], [-14, -84], [4, -92], [18, -80], [20, -62], [8, -72], [-8, -70]], C.ink, 0); x.restore() }
