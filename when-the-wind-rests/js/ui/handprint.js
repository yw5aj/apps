// 素芬按在小满脸上的两个蓝手印（第二章柜子以后，一直到晚上）。坐标是小满立绘的 768×1024。
const print = (g, x, y, rot, sx, s) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sx * s, s); g.beginPath()
  g.ellipse(0, 10, 17.5, 17, 0, 0, 7); g.fill()
  for (const [a, l, r] of [[-1.3, 33, 6], [-.52, 48, 5.6], [-.16, 54, 5.8], [.18, 51, 5.6], [.54, 43, 5]]) { g.save(); g.rotate(a); g.beginPath(); g.ellipse(0, -l + 8, r, r * 2.5, 0, 0, 7); g.fill(); g.restore() }
  g.restore()
}
export function stampPrints(g, w, h) {
  g.save(); g.scale(w / 768, h / 1024); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .78; g.fillStyle = '#2d66ab'
  print(g, 320, 392, -.34, -1, 1.12); print(g, 438, 394, .26, 1, .96)
  g.restore()
}
