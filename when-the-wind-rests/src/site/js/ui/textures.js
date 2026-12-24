// 用代码生成纸、帆布、牛皮纸、刀刻边框，写进 CSS 变量。UI 上几乎没有一条"CSS 直线"，都是这里刻的。
import { rng } from './dom.js'

function make(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h); return c.toDataURL('image/png') }

/** 纸：细噪点 + 长短纤维。alpha 叠在底色上，所以各种颜色的纸能共用 */
function paper(seed, fiber = 90, grain = 0.05) {
  const r = rng(seed)
  return make(256, 256, (g, w, h) => {
    const im = g.createImageData(w, h)
    for (let i = 0; i < w * h; i++) { const v = r(), dark = v < 0.5; im.data.set(dark ? [70, 48, 20, v * 2 * grain * 255 * 0.55] : [255, 252, 240, (v - 0.5) * 2 * grain * 255], i * 4) }
    g.putImageData(im, 0, 0)
    g.lineCap = 'round'
    for (let i = 0; i < fiber; i++) {
      const x = r() * w, y = r() * h, a = r() * 6.28, l = 5 + r() * 22
      g.strokeStyle = r() < 0.6 ? `rgba(110,80,40,${0.05 + r() * 0.1})` : `rgba(255,255,250,${0.2 + r() * 0.3})`
      g.lineWidth = 0.4 + r() * 0.7
      for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + Math.cos(a) * l * .5 + r() * 4, y + oy + Math.sin(a) * l * .5, x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l); g.stroke() }
    }
  })
}
/** 邮包帆布：经纬线 */
function cloth() {
  const r = rng(5)
  return make(96, 96, (g, w, h) => {
    for (let y = 0; y < h; y += 3) for (let x = 0; x < w; x += 3) {
      const up = ((x + y) / 3) & 1, k = 0.05 + r() * 0.09
      g.fillStyle = up ? `rgba(255,255,230,${k})` : `rgba(0,10,5,${k * 1.8})`
      g.fillRect(x, y, up ? 3 : 2, up ? 2 : 3)
    }
  })
}
/** 刻刀线框（九宫格 border-image）：线宽忽粗忽细，角上有出头 */
function carved(color, { lines = 1, seed = 3, weight = 3 } = {}) {
  const r = rng(seed), N = 144
  return make(N, N, g => {
    g.fillStyle = color
    const bar = (off, wt, over) => {
      // 每条边由很多小四边形拼成，边缘独立抖动
      for (let side = 0; side < 4; side++) {
        g.save(); g.translate(N / 2, N / 2); g.rotate(side * Math.PI / 2); g.translate(-N / 2, -N / 2)
        g.beginPath(); const top = [], bot = []
        for (let x = off - over; x <= N - off + over; x += 5) { top.push([x, off + (r() - .5) * 1.1]); bot.push([x, off + wt + (r() - .5) * wt * 0.55]) }
        g.moveTo(...top[0]); top.forEach(p => g.lineTo(...p)); bot.reverse().forEach(p => g.lineTo(...p)); g.fill(); g.restore()
      }
    }
    bar(4, weight, 1)
    if (lines === 2) bar(4 + weight + 5, Math.max(1, weight * 0.4), 0)
  })
}
/** 盖印的斑驳：白=有墨，透明=没沾上 */
function inkMask(seed, holes = 260) {
  const r = rng(seed)
  return make(220, 220, (g, w, h) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out'
    for (let i = 0; i < holes; i++) { g.globalAlpha = .25 + r() * .6; g.beginPath(); g.ellipse(r() * w, r() * h, .4 + r() * 1.5, .4 + r() * 1.1, r() * 3, 0, 7); g.fill() }
    for (let i = 0; i < 7; i++) {                                // 大片的浅：四方连续，拼起来没有接缝
      const x0 = r() * w, y0 = r() * h, R = 16 + r() * 34
      for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { const x = x0 + ox, y = y0 + oy, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, 'rgba(0,0,0,.34)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = 1; g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R) }
    }
  })
}
/** 毛笔横道：选中态底纹、分割线 */
function brush(color, seed) {
  const r = rng(seed)
  return make(400, 40, (g, w, h) => {
    g.fillStyle = color
    for (let i = 0; i < 26; i++) { const y = 5 + i / 26 * (h - 10), a = 4 + r() * 14, b = w - 4 - r() * r() * 70; g.globalAlpha = .55 + r() * .45; g.beginPath(); g.moveTo(a, y); g.quadraticCurveTo(w / 2, y + (r() - .5) * 3, b, y + (r() - .5) * 2); g.lineTo(b - 6, y + 1.7); g.quadraticCurveTo(w / 2, y + 2 + (r() - .5) * 3, a + 3, y + 1.8); g.fill() }
  })
}

/** 变量里塞着 20 万字的 data: 网址时，每个用到 var(--tx-paper) 的元素一重算样式就要把它从头读一遍（一个上下晃的小三角，每帧白花好几毫秒）。
 *  画好以后换成 blob: 短网址；换不了（被页面策略拦）就还用原来的 */
const keep = []
function shorten(root, k, v) {
  try {
    const [h, b] = v.split(','), s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i)
    const u = URL.createObjectURL(new Blob([a], { type: h.slice(5, h.indexOf(';')) })), im = new Image(); keep.push(im)
    im.onload = () => (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => root.style.setProperty(k, `url("${u}")`)); im.onerror = () => URL.revokeObjectURL(u); im.src = u
  } catch { }
}
export function installTextures(root = document.documentElement) {
  const set = (k, v) => { root.style.setProperty(k, `url("${v}")`); shorten(root, k, v) }
  set('--tx-paper', paper(11)); set('--tx-paper2', paper(29, 150, .07)); set('--tx-cloth', cloth())
  set('--bd-ink', carved('#1c1a1a')); set('--bd-ink2', carved('#1c1a1a', { lines: 2, seed: 8 }))
  set('--bd-red', carved('#c8402f', { lines: 2, seed: 4, weight: 2.6 })); set('--bd-red1', carved('#c8402f', { seed: 14, weight: 2.4 }))
  set('--bd-blue', carved('#1f3a5f', { lines: 2, seed: 6, weight: 2.8 })); set('--bd-blue1', carved('#1f3a5f', { seed: 16 }))
  set('--bd-cream', carved('#f3ecdc', { seed: 9, weight: 2.4 })); set('--bd-green', carved('#5d7a52', { seed: 19 }))
  set('--mk-ink', inkMask(2)); set('--mk-ink2', inkMask(7, 520))
  set('--br-gold', brush('#e0a83a', 3)); set('--br-red', brush('#c8402f', 5)); set('--br-ink', brush('#1c1a1a', 6)); set('--br-blue', brush('#1f3a5f', 8))
}
