// 战斗里用到的木刻小画：占位纸怪、道具剪影、背景景片。全是 canvas。
const INK = '#1c1a1a', CREAM = '#f3ecdc'
export const COL = { feng: '#5d7a52', hua: '#c8402f', xue: '#6f97b2', yue: '#e0a83a', ink: INK, cream: CREAM, indigo: '#1f3a5f', kraft: '#c9a878' }
export const rnd = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const hs = s => { let v = 7; for (const c of String(s)) v = Math.imul(v, 31) + c.charCodeAt(0) | 0; return v >>> 0 }
export function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')] }
const F = 'WenKai, "Kaiti SC", KaiTi, serif'

/** 有刀味的线：粗细不匀 */
export function cut(g, pts, w, r, col = INK) {
  g.fillStyle = col; const L = [], R = []
  for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, k = w * (.5 + .35 * r()) * (i === 0 || i === pts.length - 1 ? .3 : 1); L.push([pts[i][0] + nx * k, pts[i][1] + ny * k]); R.unshift([pts[i][0] - nx * k, pts[i][1] - ny * k]) }
  g.beginPath(); [...L, ...R].forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill()
}
/** 占位纸怪：裁边的纸，一张脸，一个名字 */
export function newPaper(name, id) {
  const [c, g] = cv(420, 520), r = rnd(hs(id)), col = [COL.hua, COL.indigo, COL.yue, COL.feng, COL.xue][hs(id) % 5]; const E = []
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, k = .9 + r() * .1; E.push([210 + Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** .6 * 180 * k, 265 + Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** .6 * 230 * k]) }
  const path = k => { g.beginPath(); E.forEach(([x, y], i) => { x = 210 + (x - 210) * k; y = 265 + (y - 265) * k; i ? g.lineTo(x, y) : g.moveTo(x, y) }); g.closePath() }
  path(1.06); g.fillStyle = CREAM; g.fill(); path(1); g.fillStyle = INK; g.fill(); path(.95); g.fillStyle = CREAM; g.fill(); g.save(); g.translate(5, 4); path(.9); g.fillStyle = col; g.fill(); g.restore()
  for (let i = 0; i < 40; i++) { const x = 60 + r() * 300, y = 330 + r() * 140; cut(g, [[x, y], [x + 20, y + 5], [x + 44, y + 4]], 5, r, CREAM) }
  g.fillStyle = CREAM; for (const x of [145, 275]) { g.beginPath(); g.ellipse(x, 190, 42, 46, 0, 0, 7); g.fill() } g.fillStyle = INK; for (const x of [152, 268]) { g.beginPath(); g.arc(x, 196, 18, 0, 7); g.fill() }
  cut(g, [[90, 128], [145, 118], [190, 140]], 14, r); cut(g, [[330, 128], [275, 118], [230, 140]], 14, r); cut(g, [[150, 270], [210, 290], [270, 268]], 12, r, INK)
  const fs = Math.min(120, 330 / name.length); g.font = `700 ${fs}px ${F}`; g.textAlign = 'center'; g.lineWidth = 14; g.strokeStyle = CREAM; g.lineJoin = 'round'; g.strokeText(name, 210, 400); g.fillStyle = INK; g.fillText(name, 210, 400); return c
}

// ───── 小道具剪影 ─────
const P = {
  badge(g, r) { box(g, 70, 90, 116, 150, CREAM); box(g, 84, 128, 50, 60, COL.indigo); for (let i = 0; i < 3; i++) cut(g, [[146, 136 + i * 20], [172, 136 + i * 20]], 6, r); cut(g, [[92, 206], [164, 206]], 7, r, COL.hua); cut(g, [[128, 90], [110, 46], [128, 14], [146, 46], [128, 90]], 7, r, COL.hua) },
  page(g, r) { box(g, 46, 50, 164, 170, CREAM); g.fillStyle = COL.hua; g.fillRect(50, 54, 156, 40); g.fillStyle = INK; g.font = `700 92px ${F}`; g.textAlign = 'center'; g.fillText('下周', 128, 176, 140); for (const x of [84, 172]) cut(g, [[x, 34], [x, 68]], 12, r) },
  pot(g, r) { g.fillStyle = INK; g.beginPath(); g.ellipse(120, 130, 92, 74, 0, 0, Math.PI); g.fill(); g.beginPath(); g.ellipse(120, 130, 94, 24, 0, 0, 7); g.fill(); g.fillStyle = '#5a504a'; g.beginPath(); g.ellipse(120, 130, 78, 15, 0, 0, 7); g.fill(); cut(g, [[205, 126], [250, 112]], 18, r); for (let i = 0; i < 6; i++) cut(g, [[60 + i * 20, 160 + i % 2 * 8], [70 + i * 20, 182]], 4, r, CREAM) },
  wrench(g, r) { g.save(); g.translate(128, 128); g.rotate(-.7); g.fillStyle = INK; g.fillRect(-19, -70, 38, 160); g.beginPath(); g.arc(0, -78, 46, 0, 7); g.arc(0, 88, 38, 0, 7); g.fill(); g.fillStyle = '#9aa3a8'; g.fillRect(-11, -60, 22, 140); g.beginPath(); g.arc(0, -78, 36, 0, 7); g.fill(); g.beginPath(); g.arc(0, 88, 28, 0, 7); g.fill(); g.globalCompositeOperation = 'destination-out'; g.fillRect(-15, -130, 30, 56); g.beginPath(); g.arc(0, 88, 14, 0, 7); g.fill(); g.restore() },
  trike(g, r) { // 风火轮
    box(g, 96, 92, 130, 84, COL.feng); for (let i = 0; i < 5; i++) cut(g, [[110 + i * 25, 100], [110 + i * 25, 168]], 4, r, CREAM); cut(g, [[40, 170], [58, 96], [92, 88]], 13, r); cut(g, [[34, 92], [66, 98]], 11, r); g.fillStyle = COL.hua; g.fillRect(100, 74, 122, 18)
    for (const [x, y] of [[48, 186], [128, 192], [204, 192]]) { g.fillStyle = INK; g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill(); g.fillStyle = CREAM; g.beginPath(); g.arc(x, y, 17, 0, 7); g.fill(); g.fillStyle = COL.hua; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill() } },
  cloth(g, r) { g.fillStyle = INK; g.beginPath(); g.moveTo(40, 30); g.lineTo(216, 24); g.quadraticCurveTo(204, 130, 222, 232); g.quadraticCurveTo(128, 214, 34, 236); g.closePath(); g.fill(); g.fillStyle = COL.indigo; g.beginPath(); g.moveTo(48, 38); g.lineTo(208, 32); g.quadraticCurveTo(196, 130, 213, 222); g.quadraticCurveTo(128, 204, 43, 226); g.closePath(); g.fill(); for (const [x, y, k] of [[92, 90, 30], [164, 128, 36], [94, 172, 26]]) { for (let i = 0; i < 10; i++) { const a = i * .628; cut(g, [[x + Math.cos(a) * k * .35, y + Math.sin(a) * k * .35], [x + Math.cos(a) * k, y + Math.sin(a) * k]], 6, r, CREAM) } } },
  umbrella(g, r) { g.fillStyle = INK; g.beginPath(); g.moveTo(14, 132); g.quadraticCurveTo(128, -40, 242, 132); g.quadraticCurveTo(214, 112, 185, 132); g.quadraticCurveTo(156, 112, 128, 132); g.quadraticCurveTo(100, 112, 71, 132); g.quadraticCurveTo(42, 112, 14, 132); g.fill(); g.fillStyle = '#d9a45a'; g.beginPath(); g.moveTo(28, 116); g.quadraticCurveTo(128, -20, 228, 116); g.quadraticCurveTo(206, 104, 185, 118); g.quadraticCurveTo(156, 100, 128, 118); g.quadraticCurveTo(100, 100, 71, 118); g.quadraticCurveTo(46, 104, 28, 116); g.fill(); for (const x of [71, 128, 185]) cut(g, [[128, 34], [x, 116]], 4, r); cut(g, [[128, 118], [128, 228], [146, 240]], 9, r) },
  coin(g) { g.fillStyle = INK; g.beginPath(); g.arc(128, 128, 82, 0, 7); g.fill(); g.fillStyle = COL.yue; g.beginPath(); g.arc(128, 128, 70, 0, 7); g.fill(); g.fillStyle = INK; g.fillRect(102, 102, 52, 52) },
  book(g, r) { box(g, 50, 40, 156, 180, COL.indigo); box(g, 70, 60, 50, 110, CREAM); g.fillStyle = INK; g.font = `700 42px ${F}`; g.textAlign = 'center'; g.fillText('账', 95, 104); g.fillText('本', 95, 152); for (let i = 0; i < 5; i++) cut(g, [[182, 56 + i * 34], [206, 56 + i * 34]], 6, r, CREAM) },
  moon(g, r) { g.fillStyle = INK; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.fill(); g.fillStyle = '#f7e6b0'; g.beginPath(); g.arc(128, 128, 94, 0, 7); g.fill(); g.fillStyle = COL.yue; for (const [x, y, k] of [[98, 100, 20], [156, 144, 26], [112, 172, 14], [160, 86, 11]]) { g.beginPath(); g.arc(x, y, k, 0, 7); g.fill() } },
  stop(g) { g.fillStyle = INK; g.beginPath(); g.arc(128, 128, 100, 0, 7); g.fill(); g.fillStyle = COL.yue; g.beginPath(); g.arc(128, 128, 88, 0, 7); g.fill(); g.fillStyle = INK; g.font = `700 126px ${F}`; g.textAlign = 'center'; g.fillText('定', 128, 173) },
  mark(g, r, o) { g.fillStyle = o.col || COL.hua; g.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * 6.283, k = 100 + (r() - .5) * 12; g.lineTo(128 + Math.cos(a) * k, 128 + Math.sin(a) * k) } g.fill(); g.fillStyle = CREAM; g.font = `700 ${o.text.length > 1 ? 88 : 140}px ${F}`; g.textAlign = 'center'; g.fillText(o.text, 128, o.text.length > 1 ? 160 : 178) },
}
function box(g, x, y, w, h, col) { g.fillStyle = INK; g.fillRect(x - 6, y - 5, w + 12, h + 11); g.fillStyle = col; g.fillRect(x + 1, y + 1, w - 2, h - 2) }
const pc = new Map()
/** 道具剪影 canvas（256²），带一圈白纸边 */
export function prop(name, o = {}) {
  const k = name + (o.text || '') + (o.col || ''); if (pc.has(k)) return pc.get(k)
  const [a, ga] = cv(256, 256); (P[name] || P.coin)(ga, rnd(hs(k)), o); const [w, gw] = cv(256, 256); gw.drawImage(a, 0, 0); gw.globalCompositeOperation = 'source-in'; gw.fillStyle = '#fffaf0'; gw.fillRect(0, 0, 256, 256)
  const [c, g] = cv(256, 256); for (let i = 0; i < 12; i++) g.drawImage(w, Math.cos(i * .5236) * 6, Math.sin(i * .5236) * 6); g.drawImage(a, 0, 0); pc.set(k, c); return c
}

// ───── 粒子图集：4×4，每格 128 ─────
export const KIND = { ink: 0, petal: 1, leaf: 2, snow: 3, line: 4, arc: 5, ash: 6, star: 7, drop: 8, scrap: 9, ring: 10, note: 11, puff: 12, knot: 13, blob: 14, burst: 15 }
export function atlas() {
  const S = 128, [c, g] = cv(S * 4, S * 4), r = rnd(77), at = (k, f) => { g.save(); g.translate((k % 4) * S + 64, (k >> 2) * S + 64); g.beginPath(); g.rect(-63, -63, 126, 126); g.clip(); g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.beginPath(); f(); g.restore() }
  at(0, () => { for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, k = 26 + r() * r() * 34; g.lineTo(Math.cos(a) * k, Math.sin(a) * k) } g.fill(); for (let i = 0; i < 7; i++) { g.beginPath(); const a = r() * 7, k = 40 + r() * 18; g.arc(Math.cos(a) * k, Math.sin(a) * k, 2 + r() * 4, 0, 7); g.fill() } })
  at(1, () => { g.moveTo(0, 46); g.bezierCurveTo(-46, 20, -40, -40, -8, -44); g.lineTo(0, -30); g.lineTo(8, -44); g.bezierCurveTo(40, -40, 46, 20, 0, 46); g.fill() })
  at(2, () => { g.moveTo(0, 54); g.quadraticCurveTo(-34, 0, 0, -54); g.quadraticCurveTo(34, 0, 0, 54); g.fill() })
  at(3, () => { g.lineWidth = 9; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = i * 1.047; g.beginPath(); g.moveTo(Math.cos(a) * 48, Math.sin(a) * 48); g.lineTo(-Math.cos(a) * 48, -Math.sin(a) * 48); g.stroke() } for (let i = 0; i < 6; i++) { const a = i * 1.047; g.beginPath(); g.arc(Math.cos(a) * 44, Math.sin(a) * 44, 9, 0, 7); g.fill() } })
  at(4, () => { g.moveTo(-62, 0); g.quadraticCurveTo(0, -9, 62, 0); g.quadraticCurveTo(0, 7, -62, 0); g.fill() })
  at(5, () => { g.moveTo(-58, 30); g.bezierCurveTo(-40, -44, 40, -44, 58, 30); g.bezierCurveTo(30, -14, -30, -14, -58, 30); g.fill() })
  at(6, () => { g.moveTo(-26, -8); g.lineTo(-4, -28); g.lineTo(28, -10); g.lineTo(16, 24); g.lineTo(-20, 20); g.fill() })
  at(7, () => { for (let i = 0; i < 8; i++) { const a = i * .785, k = i % 2 ? 10 : 58; g.lineTo(Math.cos(a) * k, Math.sin(a) * k) } g.fill() })
  at(8, () => { g.moveTo(0, -50); g.quadraticCurveTo(34, 10, 0, 40); g.quadraticCurveTo(-34, 10, 0, -50); g.fill() })
  at(9, () => { g.moveTo(-40, -26); g.lineTo(-8, -34); g.lineTo(8, -24); g.lineTo(42, -30); g.lineTo(32, 26); g.lineTo(4, 20); g.lineTo(-34, 32); g.fill() })
  at(10, () => { g.lineWidth = 8; g.arc(0, 0, 54, 0, 7); g.stroke() })
  at(11, () => { g.ellipse(-12, 34, 20, 14, -.4, 0, 7); g.fill(); g.fillRect(2, -46, 8, 80); g.beginPath(); g.moveTo(4, -46); g.quadraticCurveTo(40, -30, 32, 6); g.quadraticCurveTo(26, -18, 4, -20); g.fill() })
  at(12, () => { const q = g.createRadialGradient(0, 0, 4, 0, 0, 60); q.addColorStop(0, '#fff'); q.addColorStop(.6, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(-63, -63, 126, 126) })
  at(13, () => { g.lineWidth = 13; g.arc(-18, 0, 24, 0, 7); g.stroke(); g.beginPath(); g.arc(18, 0, 24, 0, 7); g.stroke() })
  at(14, () => { g.arc(0, 0, 52, 0, 7); g.fill() })
  at(15, () => { for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, k = i % 2 ? 24 : 44 + r() * 18; g.lineTo(Math.cos(a) * k, Math.sin(a) * k) } g.fill() })
  return c
}

// ───── 舞台 ─────
/** 地面：一整张纸，边上印着花纹 */
export function groundCanvas(theme) {
  const T = THEME[theme] || THEME.风, [c, g] = cv(1024, 1024), r = rnd(hs(theme)); g.fillStyle = T.ground; g.fillRect(0, 0, 1024, 1024)
  for (let i = 0; i < 1700; i++) { const x = r() * 1024, y = r() * 1024, l = 12 + r() * 46; g.globalAlpha = .1 + r() * .25; cut(g, [[x, y], [x + l / 2, y + (r() - .5) * 5], [x + l, y]], 2 + r() * 3, r, r() < .6 ? T.line : T.lite) } g.globalAlpha = 1
  if (T.tile) for (let y = 0; y < 16; y++) for (let x = -1; x < 12; x++) { const X = x * 92 + (y % 2) * 46 + r() * 6, Y = y * 64; g.globalAlpha = .55; cut(g, [[X, Y], [X + 88, Y + r() * 4]], 4, r, T.line); cut(g, [[X, Y], [X + r() * 4, Y + 62]], 4, r, T.line); if (r() < .3) { g.globalAlpha = .16; g.fillStyle = T.line; g.fillRect(X + 4, Y + 4, 82, 56) } } g.globalAlpha = 1
  return c
}
export const THEME = {
  风: { ground: '#d8cfb8', line: '#2a3c52', lite: '#f7f0de', tile: true, a: '#1f3a5f', b: '#6f879e', c: '#8fa5b4', accent: '#c8402f', sky: '#efe6d2' },
  花: { ground: '#e6d6bb', line: '#7d4a38', lite: '#fbf3e0', tile: true, a: '#1f3a5f', b: '#4f78a4', c: '#dba890', accent: '#c8402f', sky: '#f6ead6' },
  雪: { ground: '#eceee9', line: '#7d9aad', lite: '#ffffff', a: '#33536b', b: '#86a7bb', c: '#a9c2ce', accent: '#c8402f', sky: '#e9f0f0' },
  月: { ground: '#7384a6', line: '#1b2a4c', lite: '#b3c0d8', tile: true, a: '#14213f', b: '#33497a', c: '#5f77a6', accent: '#e0a83a', sky: '#33477a', night: true },
  海: { ground: '#6f8d92', line: '#173447', lite: '#bcd3cd', a: '#12344a', b: '#2f6377', c: '#6ba0a6', accent: '#e0a83a', sky: '#284e68', night: true },
  梦: { ground: '#cfc7d2', line: '#4d4560', lite: '#f3ecf2', a: '#3a3450', b: '#7a7092', c: '#b5abc4', accent: '#c8402f', sky: '#e6deea' },
}
/** 景片：i=0 近 1 中 2 远。透明底的剪纸长条 2048×512 */
export function flatCanvas(theme, i) {
  const T = THEME[theme] || THEME.风, W = 2048, H = 512, [c, g] = cv(W, H), r = rnd(hs(theme) + i * 97), col = [T.a, T.b, T.c][i]
  const poly = (pts, f) => { g.fillStyle = f; g.beginPath(); pts.forEach((p, k) => k ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill() }
  const ridge = (base, amp, step, f, rough = 1) => { const p = [[0, H]]; let y = base; for (let x = 0; x <= W; x += step) { y = base - Math.abs(Math.sin(x * .0031 + r() * .05 + i * 2) * amp) - r() * amp * .28 * rough; p.push([x, y]) } p.push([W, H]); poly(p.map(([x, y]) => [x, y - 9]), T.lite); poly(p, f); return p }
  const hatch = (pts, colr, n, len) => { for (let k = 0; k < n; k++) { const q = pts[1 + Math.floor(r() * (pts.length - 2))], s = r() * 90, y = q[1] + 16 + s * 1.4; g.globalAlpha = .75 - s / 160; const dx = (r() < .5 ? -1 : 1) * len * (.5 + r()); cut(g, [[q[0], y], [q[0] + dx * .5, y + len * .5], [q[0] + dx, y + len * 1.2]], 5, r, colr) } g.globalAlpha = 1 }
  if (i === 2) { // 远：苍山十九峰
    const p = ridge(H * .5, theme === '雪' ? 260 : 190, 46, col); hatch(p, T.lite, 190, 34); if (T.night) { g.fillStyle = '#f5e3ac'; g.beginPath(); g.arc(1500, 90, 62, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke() }
  } else if (theme === '风' || theme === '月') { // 白族屋檐 / 楼
    let x = -40; while (x < W) { const w = 210 + r() * 170, h = (i ? 170 : 120) + r() * 90, y = H - h, e = 30; poly([[x - 6, H], [x - 6, y - 4], [x + w + 6, y - 4], [x + w + 6, H]], INK); poly([[x, H], [x, y], [x + w, y], [x + w, H]], theme === '月' ? T.b : i ? '#e9e2d0' : '#f6f0e1')
      poly([[x - e - 14, y - 6], [x - e + 6, y - 24], [x + 18, y - 66], [x + w - 18, y - 66], [x + w + e - 6, y - 24], [x + w + e + 14, y - 6], [x + w, y + 10], [x, y + 10]], INK); poly([[x - e + 2, y - 10], [x + 24, y - 58], [x + w - 24, y - 58], [x + w + e - 2, y - 10]], col); for (let k = 0; k < w / 16; k++) cut(g, [[x + 22 + k * 15, y - 56], [x + 6 + k * 17, y - 10]], 4, r, T.lite)
      for (let k = 0; k < 2; k++) { const wx = x + 30 + k * (w - 100), wy = y + 34; g.fillStyle = INK; g.fillRect(wx, wy, 44, 50); g.fillStyle = r() < .5 ? T.accent : T.b; g.fillRect(wx + 5, wy + 5, 34, 40); cut(g, [[wx + 22, wy], [wx + 22, wy + 50]], 5, r) } if (!i && r() < .7) { const lx = x + w / 2; cut(g, [[lx, y + 8], [lx, y + 30]], 4, r); g.fillStyle = INK; g.beginPath(); g.ellipse(lx, y + 50, 23, 26, 0, 0, 7); g.fill(); g.fillStyle = T.accent; g.beginPath(); g.ellipse(lx, y + 50, 18, 21, 0, 0, 7); g.fill() } x += w + 30 + r() * 60 }
  } else if (theme === '花') { // 晒布架
    for (let x = 20; x < W; x += 180 + r() * 40) { cut(g, [[x, H], [x + 4, 90 + i * 30]], 14, r); const w = 150, y = 110 + i * 30, h = 230 + r() * 90, cc = [COL.indigo, '#4f78a4', '#8fb0cc', '#2d5583', '#c9d8e2'][Math.floor(r() * 5)]; poly([[x + 12, y - 5], [x + w + 26, y - 3], [x + w + 18, y + h + 5], [x + 6, y + h + 2]], INK); poly([[x + 18, y], [x + w + 20, y + 2], [x + w + 12, y + h], [x + 12, y + h - 4]], cc); for (let k = 0; k < 6; k++) { const X = x + 40 + (k % 2) * 76, Y = y + 44 + (k >> 1) * 74; for (let a = 0; a < 8; a++) cut(g, [[X + Math.cos(a * .785) * 8, Y + Math.sin(a * .785) * 8], [X + Math.cos(a * .785) * 24, Y + Math.sin(a * .785) * 24]], 5, r, CREAM) } cut(g, [[x - 10, y - 6], [x + 190, y - 6]], 9, r) }
  } else if (theme === '雪') { // 冷杉
    for (let k = 0; k < 26; k++) { const x = r() * W, h = 190 + r() * 210 - i * 50, w = h * .3; for (let n = 4; n >= 0; n--) { const y = H - h * (.12 + n * .19), ww = w * (1.1 - n * .2); poly([[x - ww - 5, y + 7], [x, y - h * .27 - 9], [x + ww + 5, y + 7]], T.lite); poly([[x - ww, y], [x, y - h * .27], [x + ww, y]], col); for (let q = 0; q < 4; q++) cut(g, [[x + (r() - .5) * ww, y - h * .1], [x + (r() - .5) * ww * 1.4, y - 5]], 4, r, T.lite) } }
  } else if (theme === '海') { // 两边的水墙
    for (let l = 0; l < 7; l++) { const y0 = 70 + l * 62 + i * 24, p = [[0, H]]; for (let x = 0; x <= W; x += 32) p.push([x, y0 + Math.sin(x * .02 + l * 1.7) * 16]); p.push([W, H]); poly(p.map(([x, y]) => [x, y - 6]), T.lite); poly(p, [T.a, T.b, '#1d4a60', T.c][(l + i) % 4]) } for (let k = 0; k < 9; k++) { const x = r() * W, y = 170 + r() * 260, d = r() < .5 ? -1 : 1; g.fillStyle = CREAM; g.beginPath(); g.ellipse(x, y, 34, 13, 0, 0, 7); g.fill(); poly([[x - d * 28, y], [x - d * 54, y - 15], [x - d * 50, y + 15]], CREAM); g.fillStyle = INK; g.beginPath(); g.arc(x + d * 20, y - 3, 4, 0, 7); g.fill() }
  } else { // 梦：飘着的面单、窗口、铃铛
    for (let k = 0; k < 24; k++) { const x = r() * W, y = 60 + r() * 400, w = 90 + r() * 110, h = 60 + r() * 70; g.save(); g.translate(x, y); g.rotate((r() - .5) * .5); box(g, 0, 0, w, h, r() < .3 ? T.accent : r() < .5 ? T.lite : col); for (let q = 0; q < 3; q++) cut(g, [[12, 18 + q * 16], [w - 16 - r() * 30, 18 + q * 16]], 5, r, q ? T.b : INK); g.restore() }
  } return c
}
