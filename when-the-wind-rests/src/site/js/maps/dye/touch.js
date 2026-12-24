// 柜子前那一下：素芬抬手，停在半空，放下；小满抓住，按在自己脸上；另一只手也上来了。
// 一张插画，三层：小满的脸、两只蓝手、小满自己的手。剧本用 !call touch_in / touch_half / touch_hold / touch_both / touch_out
import { h } from '../../ui/dom.js'
import { Press } from '../../art/press.js'
import { openHand } from '../../art/hands.js'
import { portraitSrc } from '../../ui/artkit.js'
import { stampPrints } from '../../ui/handprint.js'
import { stagecraft } from '../_lake.js'
import { S } from '../../state.js'

const VW = 520, VH = 440, OX = 112, OY = 66                           // 取立绘（768×1024 坐标）里的这一块
const BLUES = ['#1a3a6b', '#244f80', '#356799', '#5788b3', '#86aecb', '#2c5f97', '#16305a', '#b9cfdd']
let P = null
/** 立绘右边那把扳手不要进画 */
const clip = g => { g.beginPath(); g.moveTo(0, 0); g.lineTo(VW, 0); g.lineTo(VW, 190); g.lineTo(434, 200); g.lineTo(434, VH); g.lineTo(0, VH); g.clip() }

/** 一只手 → 透明底 canvas。手心朝前、指尖朝上；k<0 = 左右反过来 */
function hand(colors, flip, sleeve) {
  const p = new Press(300, 420, { scale: 1.5, seed: 9, colors: { shade: '#cf9872', skin: '#f0cfa9', tint: '#4f86bf', deep: '#2f5f98', ...colors } })
  p.at(150, 170, 0, flip ? -1.12 : 1.12, () => {
    if (sleeve) { p.part('M-34 84 L-44 230 50 230 34 84Z', { fill: 'skin', ink: 5.5 }); p.fill('shade', 'M8 84 L14 230 50 230 34 84Z') }
    openHand(p, { skin: sleeve ? ['tint'] : ['skin'] })
  }, 1.12)
  return p.print()
}
function build(game) {
  drop(); const D = Math.min(2, devicePixelRatio || 1), tall = innerHeight > innerWidth, w = tall ? innerWidth * .94 : Math.min(innerWidth * .6, innerHeight * .56 * VW / VH), k = w / VW, H = VH * k
  const cv = () => { const c = h('canvas', { style: { position: 'absolute', left: 0, top: 0, width: w + 'px', height: H + 'px' } }); c.width = w * D; c.height = H * D; const g = c.getContext('2d'); g.scale(k * D, k * D); return [c, g] }
  const [bg, b] = cv(); for (let y = 0; y < VH; y += 44) for (let x = 0; x < VW; x += 52) { b.fillStyle = '#2a1a12'; b.fillRect(x, y, 52, 44); for (let i = 0; i < 3; i++) { b.fillStyle = BLUES[(x / 52 * 5 + y / 44 * 3 + i * 7) % 8]; b.fillRect(x + 5, y + 9 + i * 11, 42, 9) } b.fillStyle = 'rgba(243,236,220,.8)'; b.fillRect(x + 16 + (y / 44 % 3) * 5, y + 18, 12, 9) }
  b.fillStyle = 'rgba(24,14,8,.55)'; b.fillRect(0, 0, VW, VH)
  const face = expr => { const [c, g] = cv(), s = portraitSrc('xiaoman', expr), q = s.width / 768; clip(g); g.imageSmoothingQuality = 'high'; g.drawImage(s, OX * q, OY * q, VW * q, VH * q, 0, 0, VW, VH); return [c, g] }
  const [f1] = face('sad'), [f2] = face('cry'), [f3] = face('teary'), wet = cv(); f2.style.opacity = f3.style.opacity = 0; wet[0].style.opacity = 0
  { const g = wet[1], s = portraitSrc('xiaoman', 'teary'), t = document.createElement('canvas'); t.width = 768; t.height = 1024; const x = t.getContext('2d'); x.drawImage(s, 0, 0, 768, 1024); stampPrints(x, 768, 1024, s, 'teary'); clip(g); g.drawImage(t, OX, OY, VW, VH, 0, 0, VW, VH) }
  const mk = (c, z) => { c.style.cssText = `position:absolute;left:0;top:0;width:${300 * k}px;height:${420 * k}px;transform-origin:50% 40%;z-index:${z};filter:drop-shadow(0 ${5 * k}px ${6 * k}px rgba(20,10,4,.45))`; return c }
  const L = mk(hand({}, true, true), 3), R = mk(hand({}, false, true), 3), own = { skin: '#f5d8b6', shade: '#e0a680' }, X = mk(hand(own, true, false), 4), Y = mk(hand(own, false, false), 4)
  const box = h('div', { style: { position: 'absolute', left: '50%', top: tall ? 'calc(7.5vh + var(--st,0px))' : '5vh', width: w + 'px', height: H + 'px', marginLeft: -w / 2 + 'px', overflow: 'hidden', boxShadow: '0 0 0 3px #1c1a1a,0 0 0 11px #f3ecdc,0 14px 40px rgba(10,5,2,.6)', transform: 'rotate(-.6deg)' } }, bg, f1, f2, f3, wet[0], L, R, X, Y)
  const el = h('div', { style: { position: 'absolute', inset: 0, zIndex: 14, pointerEvents: 'none', opacity: 0, background: 'radial-gradient(circle at 50% 35%,rgba(20,10,4,.25),rgba(20,10,4,.72))' } }, box); game.ui.root.append(el)
  const at = (c, x, y, r, o = 1) => { c._p = [x, y, r, o]; c.style.transform = `translate(${(x - 150) * k}px,${(y - 170) * k}px) rotate(${r}deg)`; c.style.opacity = o }
  at(L, 40, 620, 24); at(R, 480, 640, -22); at(X, -60, 640, 60); at(Y, 580, 660, -60)
  return P = { el, box, f2, f3, wet: wet[0], L, R, X, Y, at, map: game.eng.mapRoot }
}
const drop = () => { P?.el.remove(); P = null }
const glide = (T, c, to, sec, e) => { const a = c._p; return T.tween(sec, t => P?.at(c, ...a.map((v, i) => v + ((to[i] ?? a[i]) - v) * t)), e) }

export const touchCalls = {
  /** 换到这张画：她的脸 */
  touch_in: async g => { if (g.opts.fast) return; const T = stagecraft(g); build(g); g.eng.once?.('unmap', drop); const { el } = P; await T.tween(1.1, t => { el.style.opacity = t }) },
  /** 手抬到一半，停住，看见是蓝的，放下去 */
  touch_half: async g => { if (!P) return; const T = stagecraft(g); await glide(T, P.L, [96, 402, 14], 1.7); await T.wait(1.1); await glide(T, P.L, [60, 545, 22], 1.5) },
  /** 她抓住那只手，按在自己脸上 */
  touch_hold: async g => {
    if (!P) return; const T = stagecraft(g), { L, X, f2 } = P
    await glide(T, X, [38, 500, 34], .45); T.sfx('pat', { vol: .5 }); await Promise.all([glide(T, L, [132, 392, 6], .75), glide(T, X, [92, 452, 22], .75), T.tween(.75, t => { f2.style.opacity = t })]); T.sfx('cloth', { vol: .35 })
  },
  /** 眼泪还挂着，先笑出来了 */
  touch_grin: async g => { if (!P) return; const { f3 } = P; await stagecraft(g).tween(.45, t => { f3.style.opacity = t }) },
  /** 小满自己把另一只手也拉过来，啪，拍在这边脸上。两个人都没绷住 */
  touch_both: async g => {
    if (!P) return; const T = stagecraft(g), { R, Y, f3, box } = P; f3.style.opacity = 1
    await Promise.all([glide(T, Y, [500, 560, -34], .5), glide(T, R, [470, 500, -16], .5)])
    await Promise.all([glide(T, R, [424, 396, -5], .34, t => t * t), glide(T, Y, [466, 456, -22], .34, t => t * t)]); T.sfx('pat', { vol: .7 })
    await T.tween(.9, t => { const k = Math.sin(t * Math.PI * 6) * (1 - t); if (P) box.style.transform = `translate(${k * 3}px,${Math.abs(k) * -4}px) rotate(${-.6 + k * .7}deg)` }, t => t); await T.wait(.5)
  },
  /** 手拿开，一边一个蓝手印 */
  touch_out: async g => {
    S.flags.xm_prints = 1; if (!P) return; const T = stagecraft(g), { L, R, X, Y, wet, el } = P; wet.style.opacity = 1
    await Promise.all([glide(T, L, [30, 640, 26], 1.3), glide(T, X, [-40, 660, 40], 1.2), glide(T, R, [500, 650, -24], 1.4), glide(T, Y, [560, 680, -40], 1.2)]); await T.wait(1.2); await T.tween(1, t => { el.style.opacity = 1 - t }); drop()
  },
}
export const touchOff = drop
