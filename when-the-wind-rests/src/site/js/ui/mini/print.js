// 小游戏「印甲马」：选版 → 上墨 → 覆纸刮印 → 揭。手感靠墨滚的浓淡和纸背透出来的影子。
// opts: {plate:'kailu'} 直接指定；{args:[id]} 剧本写法 !minigame print kailu
import { h, wait, clamp, rng } from '../dom.js'
import { jiamaEl } from '../artkit.js'
import { S } from '../../state.js'

const GW = 20, GH = 30                                           // 着墨/刮印的粗网格
export default async function print(game, opts = {}) {
  const ui = game.ui, J = ui.data.jiama
  const say = h('div.say', h('span')), foot = h('div.stp'), el = h('div.mini.prt', say, foot)
  const tell = (n, t) => say.firstChild.replaceChildren(h('i', n), t)
  let keyFn = null, quit = null
  const popL = ui.layer('mini', { repeat: true, key: k => keyFn?.(k) })
  ui.root.append(el)
  const close = r => { removeEventListener('resize', fit); popL(); el.classList.add('bye'); setTimeout(() => el.remove(), 620); return r }

  // ---- 一、选版 ----
  let id = opts.plate || opts.args?.[0]
  if (!id) {
    const got = Object.keys(S.jiama.owned).filter(k => J[k]), list = [...new Set(['kailu', ...got])].slice(0, 5)
    if (list.length === 1) id = list[0]
    else { tell('选版', '挑一块'); id = await new Promise(res => { el.append(h('div.pickp', list.map(k => h('button.nav', { onclick: e => { ui.snd('wood'); e.currentTarget.parentNode.remove(); res(k) } }, jiamaEl(k, 120, 180), h('div', { style: { marginTop: '10px' } }, J[k]?.name || k))))); const nav = ui.spatial(el); keyFn = k => nav.key(k); if (ui.opts.autoplay) res(list[0]), el.querySelector('.pickp').remove() }) }
  }

  // ---- 画布与版子 ----
  const H = Math.round(Math.min(innerHeight * .74, innerWidth * .82 * 1.5, 640)), W = Math.round(H / 1.5), PAD = Math.round(H * .09)
  let K = 1                                                      // 中途转屏：画布按比例缩放，笔画不丢
  const cv = document.createElement('canvas'), D = Math.min(2, devicePixelRatio || 1), CW = W + PAD * 2, CH = H + PAD * 2; cv.width = CW * D; cv.height = CH * D; 
  const fit = () => { K = Math.min(1, (Math.min(innerHeight * .74, innerWidth * .82 * 1.5)) / H); cv.style.width = CW * K + 'px'; cv.style.height = CH * K + 'px' }; fit(); addEventListener('resize', fit)
  const g = cv.getContext('2d'); g.scale(D, D); el.insertBefore(cv, say)
  const art = jiamaEl(id, W, H), mk = (w = W, hh = H) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; return c }
  // 取出线条：越黑越凸
  const lines = mk(), lg = lines.getContext('2d', { willReadFrequently: true }); lg.drawImage(art, 0, 0, W, H); const im = lg.getImageData(0, 0, W, H), cell = new Float32Array(GW * GH), tint = mk(), tg = tint.getContext('2d')
  const col = lg.getImageData(0, 0, W, H); for (let i = 0; i < W * H; i++) { const o = i * 4, L = (im.data[o] * .3 + im.data[o + 1] * .59 + im.data[o + 2] * .11) / 255, a = clamp((.52 - L) * 3.4) * im.data[o + 3] / 255; im.data[o] = 28; im.data[o + 1] = 26; im.data[o + 2] = 26; im.data[o + 3] = a * 255; cell[(i / W / H * GH | 0) * GW + (i % W / W * GW | 0)] += a }
  lg.putImageData(im, 0, 0); tg.putImageData(col, 0, 0)
  const mean = cell.reduce((a, b) => a + b, 0) / cell.length, need = cell.map(v => v > mean * .25 ? 1 : 0), total = need.reduce((a, b) => a + b, 0) || 1
  const wood = mk(), wg = wood.getContext('2d'), r = rng(12); wg.fillStyle = '#b98a55'; wg.fillRect(0, 0, W, H); for (let i = 0; i < 70; i++) { wg.strokeStyle = `rgba(${r() < .5 ? '80,48,20' : '232,196,140'},${.1 + r() * .16})`; wg.lineWidth = .6 + r() * 2; const x = r() * W; wg.beginPath(); wg.moveTo(x, 0); wg.bezierCurveTo(x + r() * 26 - 13, H * .3, x + r() * 26 - 13, H * .7, x + r() * 12 - 6, H); wg.stroke() }
  const flip = (ctx, src, a = 1) => { ctx.save(); ctx.globalAlpha = a; ctx.translate(W, 0); ctx.scale(-1, 1); ctx.drawImage(src, 0, 0, W, H); ctx.restore() }
  flip(wg, lines, .34); wg.globalCompositeOperation = 'soft-light'; flip(wg, lines, .7); wg.globalCompositeOperation = 'source-over'

  const ink = new Float32Array(GW * GH), rub = new Float32Array(GW * GH), inkC = mk(), ig = inkC.getContext('2d'), rubC = mk(), rg = rubC.getContext('2d')
  const cur = { x: W / 2, y: H * .5, on: false, a: 0 }
  let phase = 'ink', peel = 0, drop = 0, shown = 0, alive = true, finalC = null
  const cover = arr => { let s = 0; for (let i = 0; i < arr.length; i++) if (need[i]) s += Math.min(1, arr[i]); return s / total }
  const meter = h('i'), next = h('button.btn.pri.nav', { style: { visibility: 'hidden' } })
  foot.append(h('div.meter', meter), next)
  const paintDot = (arr, x, y, rx, ry, amt) => { const gx = x / W * GW, gy = y / H * GH, ax = rx / W * GW, ay = ry / H * GH; for (let j = Math.max(0, gy - ay | 0); j <= Math.min(GH - 1, gy + ay); j++) for (let i = Math.max(0, gx - ax | 0); i <= Math.min(GW - 1, gx + ax); i++) { const d = ((i + .5 - gx) / ax) ** 2 + ((j + .5 - gy) / ay) ** 2; if (d < 1.15) arr[j * GW + i] += amt } }
  let sndT = 0
  function stroke(x0, y0, x1, y1) {
    const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, d / 5 | 0); if (d > 1) cur.a = Math.atan2(y1 - y0, x1 - x0)
    for (let i = 1; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n
      if (phase === 'ink') { const R = W * .17; paintDot(ink, x, y, R, R * .5, .1); ig.globalAlpha = .13; ig.fillStyle = '#14110f'; ig.save(); ig.translate(x, y); ig.beginPath(); ig.roundRect(-R, -R * .42, R * 2, R * .84, 4); ig.fill(); ig.restore() }
      if (phase === 'rub') { const R = W * .13; paintDot(rub, x, y, R, R, .11); const q = rg.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, 'rgba(0,0,0,.2)'); q.addColorStop(1, 'rgba(0,0,0,0)'); rg.fillStyle = q; rg.fillRect(x - R, y - R, 2 * R, 2 * R) }
    }
    if (performance.now() - sndT > 130 && d > 2) { sndT = performance.now(); ui.snd(phase === 'ink' ? 'roll' : 'rub', { vol: .4, rate: .9 + Math.random() * .2 }) }
    const c = cover(phase === 'ink' ? ink : rub); meter.style.width = c * 100 + '%'; if (c > .82) { next.style.visibility = ''; if (c > .97) next.classList.add('blue') }
  }
  const at = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / K - PAD, (e.clientY - b.top) / K - PAD] }
  let py = 0
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); [cur.x, cur.y] = at(e); cur.on = true; py = cur.y; if (phase === 'ink' || phase === 'rub') stroke(cur.x - .1, cur.y, cur.x, cur.y) })
  cv.addEventListener('pointermove', e => { const [x, y] = at(e); if (cur.on && (phase === 'ink' || phase === 'rub')) stroke(cur.x, cur.y, x, y); if (cur.on && phase === 'peel') { peel = clamp(peel + (py - y) / (H * .72)); py = y } cur.x = x; cur.y = y })
  for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { cur.on = false })
  keyFn = k => {                                                 // 键盘：方向键推，确认键进下一步
    const d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[k]
    if (d && phase !== 'peel') { const nx = clamp(cur.x + d[0] * W * .12, W * .1, W * .9), ny = clamp(cur.y + d[1] * H * .08, H * .05, H * .95); for (let i = 0; i < 3; i++) stroke(cur.x, cur.y, nx, ny); cur.x = nx; cur.y = ny }
    else if (d && k === 'up') peel = clamp(peel + .14)
    else if (k === 'ok') phase === 'peel' ? (peel = clamp(peel + .2)) : next.style.visibility || next.click()
  }

  const PAPER = '#e9d9ad'
  function draw() {
    if (!alive) return
    g.clearRect(0, 0, CW, CH); g.save(); g.translate(PAD, PAD)
    // 版子厚度
    g.fillStyle = 'rgba(20,10,4,.45)'; g.fillRect(6, 12, W + 4, H + 6); g.fillStyle = '#7c5630'; g.fillRect(-5, 4, W + 10, H + 9); g.drawImage(wood, 0, 0)
    // 墨：凸线上亮黑，底上薄薄一层
    const t = draw.t ||= mk(), q = t.getContext('2d'); q.clearRect(0, 0, W, H); q.globalCompositeOperation = 'source-over'; q.drawImage(inkC, 0, 0); q.globalCompositeOperation = 'destination-in'; flip(q, lines); q.globalCompositeOperation = 'source-over'
    g.globalAlpha = .2; g.drawImage(inkC, 0, 0); g.globalAlpha = 1; g.drawImage(t, 0, 0); g.drawImage(t, 0, 0)
    g.strokeStyle = '#4a3018'; g.lineWidth = 2; g.strokeRect(0, 0, W, H)
    if (phase === 'rub' || phase === 'peel') {
      drop = Math.min(1, drop + .07); const e = 1 - (1 - drop) ** 3, yb = H * (1 - peel)                                    // yb：还贴着版的下边界（从下往上揭）
      g.save(); g.translate(0, -(1 - e) * H * .3); g.globalAlpha = e
      g.save(); g.beginPath(); g.rect(-9, -9, W + 18, yb + 9); g.clip(); g.fillStyle = PAPER; g.fillRect(-7, -7, W + 14, H + 14)
      const b = draw.b ||= mk(), z = b.getContext('2d'); z.clearRect(0, 0, W, H); z.globalCompositeOperation = 'source-over'; z.drawImage(rubC, 0, 0); z.globalCompositeOperation = 'destination-in'; flip(z, lines); z.globalCompositeOperation = 'source-over'; g.globalAlpha = .55 * e; g.drawImage(b, 0, 0); g.globalAlpha = .1; g.drawImage(rubC, 0, 0); g.globalAlpha = 1; g.restore()
      if (peel > 0 && peel < 1) {                                // 翻起来的一截：沿 yb 对折，纸的正面朝上（转了 180 度）
        const hh = H * peel
        g.save(); g.translate(W, 2 * yb); g.scale(-1, -1); g.beginPath(); g.rect(-8, yb, W + 16, hh + 8); g.clip()
        g.fillStyle = '#f3e6c2'; g.fillRect(-8, yb, W + 16, hh + 8); g.drawImage(finalC, 0, 0)
        const s = g.createLinearGradient(0, yb, 0, yb + Math.min(70, hh)); s.addColorStop(0, 'rgba(60,35,10,.55)'); s.addColorStop(.4, 'rgba(255,250,230,.35)'); s.addColorStop(1, 'rgba(255,250,230,0)'); g.fillStyle = s; g.fillRect(-8, yb, W + 16, Math.min(70, hh)); g.restore()
      }
      g.restore()
    }
    if (phase === 'show') {                                      // 转正，摊在版上看成品
      shown = Math.min(1, shown + .05); const e = 1 - (1 - shown) ** 3
      g.save(); g.translate(W / 2, H / 2); g.rotate((1 - e) * -.5 - .035); g.scale(.8 + .2 * e, .8 + .2 * e); g.globalAlpha = Math.min(1, e * 1.6); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 26; g.shadowOffsetY = 12; g.fillStyle = '#f3e6c2'; g.fillRect(-W / 2 - 7, -H / 2 - 7, W + 14, H + 14); g.shadowColor = 'transparent'; g.drawImage(finalC, -W / 2, -H / 2); g.restore()
    }
    // 手里的家伙
    if (phase === 'ink' || phase === 'rub') { g.save(); g.translate(cur.x, cur.y - (cur.on ? 0 : 7)); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = cur.on ? 5 : 14; g.shadowOffsetY = cur.on ? 3 : 12
      if (phase === 'ink') { const R = W * .17; g.fillStyle = '#26201c'; g.beginPath(); g.roundRect(-R, -R * .36, R * 2, R * .72, 5); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(-R + 5, -R * .22, R * 2 - 10, 4); g.strokeStyle = '#c9b48a'; g.lineWidth = 6; g.beginPath(); g.moveTo(-R - 5, 0); g.lineTo(-R - 5, R * .8); g.lineTo(R + 5, R * .8); g.lineTo(R + 5, 0); g.stroke(); g.lineWidth = 15; g.strokeStyle = '#8a5a2c'; g.beginPath(); g.moveTo(0, R * .8); g.lineTo(0, R * 1.9); g.stroke() }
      else { const R = W * .13; g.fillStyle = '#8c6a3a'; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = '#c9a868'; g.lineWidth = 2; for (let i = 1; i < 5; i++) { g.beginPath(); g.arc(0, 0, R * i / 5, 0, 7); g.stroke() } g.fillStyle = '#5d4220'; g.beginPath(); g.roundRect(-R * .95, -9, R * 1.9, 18, 9); g.fill() }
      g.restore() }
    g.restore(); requestAnimationFrame(draw)
  }
  draw()
  const step = async (n, t, label) => { tell(n, t); meter.style.width = 0; next.textContent = label; next.style.visibility = 'hidden'; next.classList.remove('blue'); if (ui.opts.autoplay) { const fill = () => { for (let y = 0; y <= H; y += H / 14) for (let i = 0; i < 3; i++) stroke(0, y, W, y) }; if (ui.opts.fast) fill(); else for (let y = 0; y <= H; y += H / 14) { for (let i = 0; i < 3; i++) stroke(0, y, W, y); cur.y = y; await wait(40) } return } await new Promise(r => { next.onclick = r }); ui.snd('wood') }

  await step('上墨', '来回推，推匀', '盖纸')
  phase = 'rub'; cur.y = H * .2; ui.snd('paper')
  await step('刮印', '一圈一圈刮，边角别漏', '揭')
  // 合成成品：每格墨量×刮量决定浓淡
  finalC = mk(); const fg = finalC.getContext('2d'), den = mk(GW, GH), dg = den.getContext('2d'), di = dg.createImageData(GW, GH); let sc = 0, thick = 0
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const k = j * GW + (GW - 1 - i), v = Math.min(1, ink[k]) * Math.min(1, rub[k]); di.data[(j * GW + i) * 4 + 3] = 255 * clamp(.08 + v * .95); if (need[j * GW + i]) { sc += v; if (ink[k] > 3.4) thick++ } } dg.putImageData(di, 0, 0)
  fg.imageSmoothingEnabled = true; fg.drawImage(den, 0, 0, W, H); fg.globalCompositeOperation = 'source-in'; fg.drawImage(tint, 0, 0, W, H); fg.globalCompositeOperation = 'source-over'
  const score = clamp(sc / total - thick / total * .25)
  phase = 'peel'; tell('揭', '从底下慢慢往上拉'); foot.style.visibility = 'hidden'; ui.snd('paper')
  if (ui.opts.autoplay) while (peel < 1) { peel = clamp(peel + .06); await wait(ui.opts.fast ? 2 : 30) } else while (peel < .98) { await wait(30); if (peel > .8) peel = clamp(peel + .04) }
  peel = 1; phase = 'show'; ui.snd('open'); await wait(ui.opts.fast ? 0 : 260)
  tell(score > .9 ? '匀' : score > .72 ? '成' : '花了', score > .9 ? '一笔都没断' : score > .72 ? '有深有浅，看得清' : '花了也算。神仙认得')
  ui.snd('stamp'); await wait(ui.opts.fast ? 0 : 1700); alive = false
  return close({ score, plate: id })
}
