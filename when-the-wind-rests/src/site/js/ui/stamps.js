// 邮票小画：齿孔 + 一幅两色套印的小景。没有 art 素材时每个 id 也各不相同
import { canvas2d, rng, hash } from './dom.js'
import { artStamp } from './artkit.js'

const INK = '#1c1a1a', PAL = [['#1f3a5f', '#e0a83a'], ['#c8402f', '#e8c98a'], ['#5d7a52', '#e8dcc2'], ['#3e6a80', '#c8402f'], ['#7a4a6a', '#e0a83a'], ['#a8602e', '#dfe3d0']]
export function stampEl(id, w = 70, got = true) {
  const H = Math.round(w * 1.24), [c, g] = canvas2d(w, H), r = rng(hash(id) + 1), k = w / 70
  const a = got && id.startsWith('stamp_') && artStamp(id, w * 2)
  if (a) { const [c2, g2] = canvas2d(w, w); g2.imageSmoothingQuality = 'high'; g2.drawImage(a, 0, 0, w, w); return c2 }
  g.scale(k, k); const W = 70, h = H / k
  g.fillStyle = got ? '#f7f1e2' : '#cdbf9f'; g.fillRect(0, 0, W, h)
  g.globalCompositeOperation = 'destination-out'                 // 打孔
  const nx = 10, ny = 12; for (let i = 0; i <= nx; i++) for (const y of [0, h]) { g.beginPath(); g.arc(i * W / nx, y, 2.1, 0, 7); g.fill() }
  for (let i = 0; i <= ny; i++) for (const x of [0, W]) { g.beginPath(); g.arc(x, i * h / ny, 2.1, 0, 7); g.fill() }
  g.globalCompositeOperation = 'source-over'
  if (!got) { g.strokeStyle = 'rgba(80,60,30,.45)'; g.setLineDash([3, 3]); g.lineWidth = 1.3; g.strokeRect(7, 7, W - 14, h - 14); return c }
  const [A, B] = PAL[hash(id) % PAL.length], x0 = 6, y0 = 6, bw = W - 12, bh = h - 12
  g.save(); g.beginPath(); g.rect(x0, y0, bw, bh); g.clip(); g.fillStyle = B; g.fillRect(x0, y0, bw, bh); g.translate(.8, .6)
  const kind = PICT[id] || ['hill', 'lake', 'horse', 'flower'][hash(id + 'k') % 4]; DRAW[kind](g, r, A, W, h); g.restore()
  g.strokeStyle = INK; g.lineWidth = 1.7; g.strokeRect(x0, y0, bw, bh)
  g.fillStyle = '#f7f1e2'; g.fillRect(W - 27, h - 17.5, 20.2, 10.8); g.fillStyle = INK; g.font = '700 8px WenKai,serif'; g.fillText('80分', W - 25.6, h - 9.2)
  return c
}
const PICT = { stamp_laidou: 'gate', stamp_akun: 'guitar', stamp_landie: 'dye', stamp_xizhou: 'sun', stamp_cangshan: 'hill', stamp_xue: 'snow', stamp_zhuren: 'bird', stamp_yue: 'moon', stamp_fenghuolun: 'wheel', stamp_anai: 'horse', stamp_yun: 'cloud', stamp_yu: 'rain' }
const poly = (g, p, fill) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = fill; g.fill() }
const line = (g, p, w, col = INK) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.strokeStyle = col; g.lineWidth = w; g.stroke() }
const waves = (g, y0, n, col) => { for (let i = 0; i < n; i++) { g.beginPath(); for (let x = 0; x <= 80; x += 8) g.quadraticCurveTo(x - 4, y0 + i * 6 + (x / 8 % 2 ? 3 : -3), x, y0 + i * 6); g.strokeStyle = col; g.lineWidth = 1.6; g.stroke() } }
const DRAW = {
  hill(g, r, A, W, h) { for (let k = 0; k < 3; k++) { const p = [[0, h]]; for (let x = 0; x <= W + 8; x += 9) p.push([x, 26 + k * 14 + (x / 9 % 2 ? 0 : 12) * r() + r() * 6]); p.push([W, h]); poly(g, p, k === 1 ? INK : A) } },
  lake(g, r, A, W, h) { DRAW.hill(g, r, A, W, h); g.fillStyle = '#f7f1e2'; g.fillRect(0, 56, W, h); waves(g, 62, 4, A) },
  moon(g, r, A, W, h) { g.fillStyle = A; g.fillRect(0, 0, W, h); g.fillStyle = '#f7f1e2'; g.beginPath(); g.arc(35, 28, 11, 0, 7); g.fill(); waves(g, 54, 5, '#f7f1e2'); g.fillRect(29, 52, 12, 2.5); g.fillRect(26, 60, 17, 2.5) },
  sun(g, r, A, W, h) { g.fillStyle = A; g.beginPath(); g.arc(35, 42, 20, 0, 7); g.fill(); for (let i = 0; i < 26; i++) { const a = r() * 7, R = r() * 16; g.fillStyle = i % 3 ? INK : '#f7f1e2'; g.fillRect(35 + Math.cos(a) * R, 42 + Math.sin(a) * R, 3, 1.8) } line(g, [[20, 42], [50, 40]], 1.6); line(g, [[34, 26], [37, 58]], 1.6) },
  dye(g, r, A, W, h) { g.fillStyle = '#1f3a5f'; g.fillRect(0, 0, W, h); g.fillStyle = '#e9eef0'; for (const [x, y] of [[22, 24], [48, 34], [26, 52], [50, 62]]) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; g.beginPath(); g.ellipse(x + Math.cos(a) * 7, y + Math.sin(a) * 7, 4, 1.6, a, 0, 7); g.fill() } },
  horse(g, r, A) { poly(g, [[14, 62], [18, 44], [30, 40], [42, 41], [48, 26], [52, 20], [60, 28], [58, 33], [52, 34], [50, 50], [56, 66], [51, 67], [44, 54], [28, 54], [22, 68], [17, 68]], INK); g.fillStyle = A; g.fillRect(27, 37, 14, 9) },
  flower(g, r, A) { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; g.fillStyle = A; g.beginPath(); g.ellipse(35 + Math.cos(a) * 11, 34 + Math.sin(a) * 11, 10, 7, a, 0, 7); g.fill() } g.fillStyle = '#e0a83a'; g.beginPath(); g.arc(35, 34, 6, 0, 7); g.fill(); line(g, [[35, 48], [32, 78]], 3); poly(g, [[33, 64], [16, 58], [24, 70]], INK) },
  gate(g, r, A, W) { g.fillStyle = A; g.fillRect(12, 46, 46, 34); g.fillStyle = '#f7f1e2'; g.beginPath(); g.arc(35, 62, 8, 3.14, 0); g.fill(); g.fillRect(27, 62, 16, 20); poly(g, [[6, 40], [16, 30], [54, 30], [64, 40], [58, 38], [12, 38]], INK); poly(g, [[14, 26], [22, 17], [48, 17], [56, 26]], INK); g.fillStyle = INK; for (let x = 12; x < 56; x += 7) g.fillRect(x, 42, 4, 5); g.fillRect(20, 26, 30, 4) },
  guitar(g, r, A) { g.save(); g.translate(35, 44); g.rotate(-.7); g.fillStyle = A; g.beginPath(); g.ellipse(0, 14, 13, 14, 0, 0, 7); g.ellipse(0, -3, 9.5, 9, 0, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(0, 8, 4.5, 0, 7); g.fill(); g.fillRect(-2, -34, 4, 38); g.fillRect(-4, -40, 8, 8); g.restore() },
  snow(g, r, A, W, h) { g.fillStyle = A; g.fillRect(0, 0, W, h); poly(g, [[0, h], [0, 56], [24, 30], [38, 46], [52, 34], [W, 60], [W, h]], '#f7f1e2'); for (let i = 0; i < 34; i++) { g.beginPath(); g.arc(r() * W, r() * 60, .8 + r(), 0, 7); g.fillStyle = '#f7f1e2'; g.fill() } },
  bird(g, r, A, W, h) { waves(g, 66, 3, A); poly(g, [[22, 66], [20, 46], [32, 34], [34, 22], [42, 17], [58, 22], [43, 25], [42, 38], [46, 54], [36, 68]], INK); g.fillStyle = '#f7f1e2'; g.fillRect(40, 20, 2.4, 2.4); line(g, [[26, 48], [34, 60]], 1.6, '#f7f1e2'); line(g, [[30, 45], [38, 58]], 1.6, '#f7f1e2') },
  wheel(g, r, A) { g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.arc(35, 46, 19, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; line(g, [[35, 46], [35 + Math.cos(a) * 18, 46 + Math.sin(a) * 18]], 2, A) } poly(g, [[10, 30], [4, 18], [16, 22], [18, 10], [28, 20], [40, 12], [40, 24]], A) },
  cloud(g, r, A, W, h) { DRAW.hill(g, r, A, W, h); g.fillStyle = '#f7f1e2'; for (const [x, y, R] of [[26, 26, 11], [40, 22, 13], [52, 28, 9], [36, 32, 11]]) { g.beginPath(); g.arc(x, y, R, 0, 7); g.fill() } },
  rain(g, r, A, W, h) { waves(g, 62, 4, A); for (let i = 0; i < 30; i++) { const x = r() * W, y = r() * 60; line(g, [[x, y], [x - 3, y + 8]], 1.3, i % 3 ? A : INK) } },
}
