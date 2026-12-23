// 素芬按在小满脸上的两个蓝手印（第二章柜子以后，一直到晚上）。坐标是小满立绘的 768×1024。
const print = (g, x, y, rot, sx, s) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sx * s, s); g.beginPath()
  g.ellipse(0, 9, 20, 23, 0, 0, 7)
  for (const [a, l, r] of [[-1.3, 33, 6], [-.52, 48, 5.6], [-.16, 54, 5.8], [.18, 51, 5.6], [.54, 43, 5]]) { const d = l - 13; g.moveTo(0, 0); g.ellipse(Math.sin(a) * d, -Math.cos(a) * d, r * 1.12, r * 3.5, a, 0, 7) }
  g.fill()   // 一笔填满，指头和手掌叠着的地方不会深一块浅一块
  g.restore()
}
export function stampPrints(g, w, h) {
  g.save(); g.scale(w / 768, h / 1024); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .78; g.fillStyle = '#2d66ab'
  print(g, 314, 432, -.42, -1, .94); print(g, 450, 432, .42, 1, .82)   // 只在腮上，指尖停在下眼皮底下
  g.restore()
}
