// "收到"两个字的笔画动画：毛笔/钢笔按笔顺写出来，每个人笔迹不同。
import { canvas2d, rng, hash, clamp } from './dom.js'

// 笔顺中线，每字 100x100。最后一个参数是笔形：h 横 v 竖 p 撇(渐细) n 捺(渐粗) d 点 t 提(渐细)
const G = {
  收: [['v', [20, 28], [20, 52], [20, 65], [25, 65], [40, 55]], ['v', [40, 11], [40, 50], [40, 93]], ['p', [64, 9], [60, 26], [49, 43]], ['h', [57, 33], [75, 31], [93, 29]], ['p', [82, 31], [76, 56], [62, 76], [45, 93]], ['n', [55, 41], [65, 62], [80, 81], [98, 93]]],
  // 休止符（阿坤签名后面画的那个）
  '~': [['p', [22, 30], [40, 46], [28, 58]], ['p', [28, 58], [44, 76], [26, 72], [24, 84], [36, 92]]],
  到: [['h', [10, 18], [36, 17], [61, 15]], ['p', [34, 18], [25, 33], [16, 43], [32, 42], [51, 39]], ['d', [44, 28], [50, 34], [57, 44]], ['h', [14, 60], [36, 58], [57, 56]], ['v', [34, 45], [34, 64], [34, 84]], ['t', [8, 89], [34, 83], [63, 75]], ['v', [72, 24], [72, 46], [72, 69]], ['v', [90, 8], [90, 50], [90, 86], [87, 92], [78, 85]]],
}
/** 每个人的字。slant 斜 w 粗 jit 抖 color speed(字符/秒的倍率) ty 高低不齐 water 水迹 */
export const HANDS = {
  akun: { slant: -.16, w: 5.2, jit: 3.2, color: '#26231f', speed: 1.5, ty: 9, gap: .96 },
  sufen: { slant: 0, w: 6.8, jit: 1.6, color: '#28507d', speed: .8, ty: 2, gap: 1.04 },
  luyiming: { slant: -.24, w: 3.4, jit: 2.2, color: '#22304a', speed: 2, ty: 5, gap: .9 },
  xiaoman: { slant: -.04, w: 5, jit: 2, color: '#1f3a5f', speed: 1.5, ty: 4, gap: .98 },
  ayun: { slant: 0, w: 8.5, jit: 1.2, color: '#5f7f97', speed: .5, ty: 0, gap: 1.06, water: true },
  shiluozi: { slant: 0, w: 10, jit: 4, color: '#6d7d80', speed: .4, ty: 3, gap: 1.05, water: true },
  zhouyi: { slant: -.07, w: 6, jit: 1.4, color: '#1c1a1a', speed: .75, ty: 3, gap: 1 },
}

function spline(pts, n = 14) {
  const o = []; const P = i => pts[clamp(i, 0, pts.length - 1)]
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < n; k++) {
    const t = k / n, [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)]
    o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)))
  }
  o.push(pts[pts.length - 1]); return o
}

/** 建一个书写器：{el, total, draw(p 0..1), play(onDone)}；h 字高 */
export function writer(who, size = 120, text = '收到') {
  const st = HANDS[who] || HANDS.zhouyi, r = rng(hash(who || 'x') + 5), J = () => (r() - .5) * 2 * st.jit
  const chs = [...text], W = size * (chs.length * st.gap + .5), H = size * 1.35, [c, g] = canvas2d(W, H)
  const dots = []                                               // 预先展开成一串墨点 [x,y,r,新笔?]
  chs.forEach((ch, ci) => {
    const oy = (r() - .5) * 2 * st.ty
    for (const [kind, ...pts] of G[ch]) {
      const line = spline(pts.map(([x, y]) => { x += J(); y += J() + oy; return [x + (y - 50) * st.slant, y] }))
      const N = line.length
      // 按弧长重采样，墨点间距均匀
      let first = true, carry = 0
      for (let i = 1; i < N; i++) {
        const [x0, y0] = line[i - 1], [x1, y1] = line[i], d = Math.hypot(x1 - x0, y1 - y0)
        for (let s = carry; s < d; s += 1.1) {
          const t = (i - 1 + s / d) / (N - 1), a = Math.min(1, t * 7)
          const k = kind === 'p' || kind === 't' ? 1.15 - t * .85 : kind === 'n' ? .5 + t * 1.05 - Math.max(0, t - .86) * 7 : kind === 'd' ? .5 + t * .9 : kind === 'h' ? 1 - Math.sin(t * 3.14) * .22 : 1.05 - Math.sin(t * 3.14) * .16
          dots.push([(x0 + (x1 - x0) * s / d + ci * 100 * st.gap + 24) * size / 100, (y0 + (y1 - y0) * s / d + 16) * size / 100, Math.max(.7, st.w * k * (.6 + .4 * a) * (.92 + r() * .16)) * size / 200 * 1.05, first]); first = false
        }
        carry = 0
      }
      for (let q = 0; q < 14; q++) dots.push(null)               // 抬笔停顿
    }
    for (let q = 0; q < 22; q++) dots.push(null)
  })
  let at = 0
  const w = {
    el: c, total: dots.length, width: W, height: H,
    draw(p) {
      const to = Math.round(clamp(p) * dots.length); g.fillStyle = st.color
      for (; at < to; at++) {
        const d = dots[at]; if (!d) continue
        if (st.water) { g.globalAlpha = .1; g.beginPath(); g.arc(d[0], d[1], d[2] * 2.1, 0, 7); g.fill(); g.globalAlpha = .34 } else g.globalAlpha = .93
        g.beginPath(); g.ellipse(d[0], d[1], d[2], d[2] * .86, -.6, 0, 7); g.fill()
      }
      return at >= dots.length
    },
    /** 自动写完；onStroke 每起一笔回调（配声音） */
    play(onStroke, speed = 1) {
      return new Promise(res => {
        let p = 0, last = performance.now()
        const step = now => { const dt = Math.min(50, now - last); last = now; const b = at; p += dt / dots.length * .32 * st.speed * speed; w.draw(p); for (let i = b; i < at; i++) if (dots[i]?.[3]) { onStroke?.(); break } p < 1 ? requestAnimationFrame(step) : res() }
        requestAnimationFrame(step)
      })
    },
  }
  return w
}
