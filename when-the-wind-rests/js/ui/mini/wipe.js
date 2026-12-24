// 尾声：把白板上"（低优，暂缓）"四个字擦掉。来回擦，擦干净为止。键盘按住空格/回车或左右键也行。
import { h, clamp, wait } from '../dom.js'

/** draw(wiped)=>(ctx,W,H) 由 office.js 给：同一块白板，擦没擦过两张 */
export default async function wipe(game, { draw, area = [292, 210, 640, 262] }) {
  const ui = game.ui; if (ui.opts.fast) return { score: 1 }
  const W = 660, H = 427, D = Math.min(2, devicePixelRatio || 1), mk = () => { const c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2; c.getContext('2d').scale(2, 2); return c }
  const base = mk(), top = mk(), bg = base.getContext('2d'), tg = top.getContext('2d'); draw(true)(bg, W, H); draw(false)(tg, W, H)
  // 只有那行字擦得掉：别处的墨写了两年，干透了
  const [x0, y0, x1, y1] = area, keep = mk(), kg = keep.getContext('2d'); kg.beginPath(); kg.rect(x0 - 6, y0 - 6, x1 - x0 + 12, y1 - y0 + 12); kg.clip(); kg.drawImage(top, 0, 0, W, H)
  const tall = innerHeight > innerWidth, z = tall ? innerWidth * 1.02 / 400 : Math.min(innerHeight * .92 / H, innerWidth * .82 / W), vw = tall ? innerWidth : W * z, vh = tall ? Math.min(innerHeight * .58, H * z) : H * z, ox = tall ? 258 : 0, oy = tall ? Math.max(0, 236 - vh / z / 2) : 0
  const cv = document.createElement('canvas'); cv.width = vw * D; cv.height = vh * D; cv.style.cssText = `width:${vw}px;height:${vh}px;display:block;touch-action:none;cursor:none;box-shadow:0 14px 50px rgba(0,0,0,.45);border-radius:${tall ? 0 : 6}px`
  const hint = h('div.hint', { style: { position: 'static', marginTop: '18px', textAlign: 'center', color: '#e9e4d6', letterSpacing: '.12em' } }, '来回擦')
  const el = h('div.mini', { style: { position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(16,22,30,.72)', zIndex: 30, opacity: 0, transition: 'opacity .5s' } }, cv, hint)
  const held = {}, pop = ui.layer('mini', { repeat: true, key: k => { held[k] = 1 }, keyup: k => { delete held[k] } }); ui.root.append(el); void el.offsetWidth; el.style.opacity = 1
  const g = cv.getContext('2d'), N = 24, M = 5, cell = new Float32Array(N * M), ink = new Uint8Array(N * M), cur = { x: x1 + 10, y: y1 + 40, on: false, wet: 0 }; let left = 1, last = performance.now(), snd = 0, ph = 0, done = null, rubT = 0
  // 只算真有字的格子：两张白板比一比，哪儿不一样哪儿才有墨。字没了就是擦完了
  { const sx = x0 * 2 | 0, sy = y0 * 2 | 0, sw = (x1 - x0) * 2 | 0, sh = (y1 - y0) * 2 | 0, a = bg.getImageData(sx, sy, sw, sh).data, b = tg.getImageData(sx, sy, sw, sh).data, C = new Uint16Array(N * M); for (let y = 0; y < sh; y += 2) for (let x = 0; x < sw; x += 2) { const i = (x + y * sw) * 4; if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 90) C[(x / sw * N | 0) + (y / sh * M | 0) * N]++ } for (let i = 0; i < C.length; i++) ink[i] = C[i] > 6 ? 1 : 0; if (!ink.some(v => v)) ink.fill(1) }
  const rub = (ax, ay, bx, by) => {
    const L = Math.hypot(bx - ax, by - ay), n = Math.max(1, L / 6 | 0); kg.globalCompositeOperation = 'destination-out'
    for (let i = 1; i <= n; i++) { const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n, r = 27, gr = kg.createRadialGradient(x, y, 4, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,.20)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); kg.fillStyle = gr; kg.fillRect(x - r, y - r, r * 2, r * 2); for (let a = 0; a < N; a++) for (let b = 0; b < M; b++) { const cx = x0 + (a + .5) / N * (x1 - x0), cy = y0 + (b + .5) / M * (y1 - y0), d = Math.hypot(cx - x, cy - y); if (d < 24) cell[a + b * N] = Math.min(1, cell[a + b * N] + .085 * (1 - d / 30)) } }
    kg.globalCompositeOperation = 'source-over'; let s = 0, m = 0; for (let i = 0; i < cell.length; i++) if (ink[i]) { m++; s += clamp(cell[i] * 1.35) } left = 1 - s / m; const now = performance.now(); if (L > 1) rubT += Math.min(60, now - (rub.t || now)); rub.t = now; if (L > 5 && performance.now() - snd > 210) { snd = performance.now(); ui.snd('cloth', { vol: .35 }) } if (left < .2 || rubT > 6000 && left < .6 || rubT > 12000) done?.()
  }
  const at = e => { const r = cv.getBoundingClientRect(); return [ox + (e.clientX - r.x) / z, oy + (e.clientY - r.y) / z] }
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture?.(e.pointerId); [cur.x, cur.y] = at(e); cur.on = true }); cv.addEventListener('pointermove', e => { const [x, y] = at(e); if (cur.on) rub(cur.x, cur.y, x, y); cur.x = x; cur.y = y }); for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { cur.on = false })
  let run = true; const frame = now => {
    if (!run) return; const dt = Math.min(.05, (now - last) / 1000); last = now
    const key = held.ok || held.left || held.right || ui.opts.autoplay; if (key) { ph += dt; const k = .5 + .5 * Math.sin(ph * 4.6), x = x0 + (x1 - x0) * k, y = (y0 + y1) / 2 + Math.sin(ph * 1.9) * 16; rub(cur.x, cur.y, x, y); cur.x = x; cur.y = y }
    g.setTransform(D * z, 0, 0, D * z, -ox * D * z, -oy * D * z); g.fillStyle = '#c9ced1'; g.fillRect(ox - 10, oy - 10, vw / z + 20, vh / z + 20); g.drawImage(base, 0, 0, W, H); g.drawImage(keep, 0, 0, W, H)
    // 手里那团纸巾
    g.save(); g.translate(cur.x, cur.y); g.rotate(-.2); g.shadowColor = 'rgba(30,40,60,.35)'; g.shadowBlur = 10; g.shadowOffsetY = 5; g.fillStyle = '#fdfcf8'; g.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * 6.283, r = 25 + 4 * Math.sin(i * 2.7) + 2 * Math.cos(i * 4.1); g.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * .86) } g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = 'rgba(120,130,150,.4)'; g.lineWidth = 1.4; for (const [a, b, c, d] of [[-18, -6, 2, 4], [4, -12, 16, -2], [-8, 10, 12, 8]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2 + 3, (b + d) / 2 - 5, c, d); g.stroke() } if (left < .75) { g.fillStyle = `rgba(110,118,132,${.35 * (1 - left)})`; g.beginPath(); g.ellipse(2, 2, 17, 10, 0, 0, 7); g.fill() } g.restore()
    requestAnimationFrame(frame)
  }; requestAnimationFrame(frame)
  await new Promise(r => { done = r }); done = null; cur.on = false; hint.style.transition = 'opacity .4s'; hint.style.opacity = 0; for (let i = 0; i < 12; i++) { kg.globalCompositeOperation = 'destination-out'; kg.fillStyle = 'rgba(0,0,0,.3)'; kg.fillRect(0, 0, W, H); await wait(40) } kg.globalCompositeOperation = 'source-over'; await wait(1100)
  pop(); el.style.opacity = 0; await wait(500); run = false; el.remove(); return { score: 1 }
}
