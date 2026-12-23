// 素芬按在小满脸上的两个蓝手印（第二章柜子以后，一直到晚上）。坐标跟着小满的脸走：脸的局部坐标 → 768×1024 立绘。
// 只染皮肤：按脸的轮廓裁，再逐点看颜色（描边、头发、眼泪、嘴都不沾），正片叠底，像抹上去的染料。
import { EXPR } from '../art/face.js'
import { xiaoman as X } from '../art/portraits/xiaoman.js'
import { flatten } from '../art/press.js'

const HAND = [[-1.02, 38, 6.2], [-.36, 52, 5.4], [-.1, 57, 5.6], [.15, 54, 5.4], [.42, 46, 4.9]]
const print = (g, x, y, rot, sx, s) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sx * s, s); g.beginPath(); g.ellipse(0, 0, 20.5, 23, 0, 0, 7)
  for (const [a, l, r] of HAND) { const d = l - 17; g.moveTo(0, 0); g.ellipse(Math.sin(a) * d, -Math.cos(a) * d, r, 17, a, 0, 7) }
  g.fill(); g.restore()
}
const BOX = [230, 330, 300, 200], cache = new Map()                   // 立绘里腮帮子那一块
/** 这个表情的手印薄膜（透明底，只有蓝） */
function film(src, expr) {
  const key = expr; const old = cache.get(key); if (old?.src === src) return old.c
  const mk = () => { const c = document.createElement('canvas'); c.width = BOX[2]; c.height = BOX[3]; return c }, c = mk(), g = c.getContext('2d', { willReadFrequently: true }), k = src.width / 768
  g.drawImage(src, BOX[0] * k, BOX[1] * k, BOX[2] * k, BOX[3] * k, 0, 0, BOX[2], BOX[3]); const im = g.getImageData(0, 0, BOX[2], BOX[3]), skin = im.data
  // 手印形状
  const m = mk(), q = m.getContext('2d', { willReadFrequently: true }), E = { ...EXPR[expr], ...(X.F.expr?.[expr] || {}) }, [nx, ny] = X.neck, [hx, hy, hs] = X.head
  q.translate(-BOX[0], -BOX[1]); q.translate(nx, ny); q.rotate((EXPR[expr]?.tilt || 0) * (X.tiltK ?? 1)); q.translate(-nx, -ny); q.translate(hx, hy + (E.dy || 0)); q.scale(hs, hs)
  q.save(); q.beginPath(); for (const p of flatten(X.F.contour)) { const P = p.pts || p; P.forEach(([x, y], i) => { const X0 = -4 + (x + 4) * .965, Y0 = y > 0 ? y * .965 : y; i ? q.lineTo(X0, Y0) : q.moveTo(X0, Y0) }) } q.closePath(); q.clip()
  q.fillStyle = '#000'; print(q, -56, 72, -.26, -1, .8); print(q, 60, 70, .26, 1, .7); q.restore()
  const a = q.getImageData(0, 0, BOX[2], BOX[3]).data
  for (let i = 0; i < a.length; i += 4) {
    const r = skin[i], gg = skin[i + 1], b = skin[i + 2], y = i / 4 / BOX[2] | 0, x = i / 4 % BOX[2]
    const s = Math.min(1, Math.max(0, (r - b - 34) / 22)) * Math.min(1, Math.max(0, (r - 150) / 50)) * Math.min(1, Math.max(0, (gg - 70) / 50)) // 只认皮肤和腮红的颜色
    const grain = .88 + .12 * Math.sin(x * .23 + Math.sin(y * .19) * 2) * Math.sin(y * .31), v = a[i + 3] * s * .86 * grain
    skin[i] = 46; skin[i + 1] = 104; skin[i + 2] = 176; skin[i + 3] = v
  }
  g.putImageData(im, 0, 0); cache.set(key, { src, c }); return c
}
export function stampPrints(g, w, h, src, expr = 'normal') {
  const f = film(src, EXPR[expr] ? expr : 'normal'), kx = w / 768, ky = h / 1024
  g.save(); g.globalCompositeOperation = 'source-atop'; g.imageSmoothingQuality = 'high'; g.drawImage(f, BOX[0] * kx, BOX[1] * ky, BOX[2] * kx, BOX[3] * ky); g.restore()
}
