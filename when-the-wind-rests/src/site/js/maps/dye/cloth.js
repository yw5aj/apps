// 一块扎染布的样子（2D）：给小互动、柜子里的布条、晾在院里的那几块用。同样的参数永远画出同一块。
import { DYES } from '../../kit/dye.js'
import { rng } from '../../ui/dom.js'

/** 浸几道 → 名字与颜色。周城的叫法：月白、天青、缸青…… */
export const DIPS = [['白布', '#f3efe2'], ['月白', '#b9cfdd'], ['天青', '#86aecb'], ['缸青', '#5788b3'], ['深蓝', '#356799'], ['靛', '#244f80'], ['藏青', '#193c66'], ['夜', '#112a4b']]
export const PATS = { yun: '云', die: '蝶', quan: '圈', wang: '网', mei: '梅', suibian: '随便' }
const KIT = { die: 'butterfly', quan: 'rings', wang: 'net', mei: 'dots', yun: 'waves' }
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))

function lumps(g, S, r) { // 随便一揪：两三朵歪歪扭扭的白，边上毛毛的
  const n = 2 + (r() * 3 | 0); g.lineCap = 'round'
  for (let k = 0; k < n; k++) {
    const x = S * (.25 + r() * .5), y = S * (.25 + r() * .5), R = S * (.1 + r() * .17), sq = .7 + r() * .6, m = 26 + (r() * 14 | 0), rings = 2 + (r() * 3 | 0)
    for (let i = 0; i < m; i++) { const a = i / m * 6.283 + r() * .12, q = R * (.75 + .4 * r()); g.strokeStyle = `rgba(255,255,255,${.35 + r() * .6})`; g.lineWidth = S * (.004 + r() * .012); g.beginPath(); g.moveTo(x + Math.cos(a) * R * .16, y + Math.sin(a) * R * .16 * sq); g.quadraticCurveTo(x + Math.cos(a + .2) * q * .6, y + Math.sin(a + .2) * q * .6 * sq, x + Math.cos(a) * q, y + Math.sin(a) * q * sq); g.stroke() }
    for (let j = 1; j <= rings; j++) { g.beginPath(); for (let i = 0; i <= 50; i++) { const a = i / 50 * 6.283, q = R * (j / rings) * (1 + .1 * Math.sin(a * 5 + k + j) + .05 * (r() - .5)); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q * sq) } g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = S * (.008 + r() * .008); g.stroke() }
  }
}
/**
 * paintCloth({p 花样, d 浸几道 0-7, t 扎多紧 0..1, s 种子, base 直接给颜色, plain 不要花}, 边长) → canvas
 * 扎得松，颜色就跑进去：白的地方变少、变糊。
 */
export function paintCloth(o, S = 256) {
  const r = rng(o.s || 1), M = document.createElement('canvas'); M.width = M.height = S; const m = M.getContext('2d', { willReadFrequently: true }); m.fillStyle = '#000'; m.fillRect(0, 0, S, S)
  if (!o.plain) { m.save(); if (o.p !== 'suibian') { m.translate(S / 2, S / 2); m.rotate((r() - .5) * .14); m.scale(1 + (r() - .5) * .12, 1 + (r() - .5) * .12); m.translate(-S / 2 + (r() - .5) * S * .05, -S / 2 + (r() - .5) * S * .05) } KIT[o.p] ? DYES[KIT[o.p]](m, S, r) : lumps(m, S, r); m.restore() }
  const t = o.t ?? .9, blur = S * (.004 + (1 - t) * .028), B = document.createElement('canvas'); B.width = B.height = S; const b = B.getContext('2d', { willReadFrequently: true }); b.filter = `blur(${blur.toFixed(1)}px)`; b.drawImage(M, 0, 0); b.filter = 'none'; b.globalAlpha = t * .75; b.drawImage(M, 0, 0); b.globalAlpha = 1
  // 晕：几团浓淡
  const V = document.createElement('canvas'); V.width = V.height = 32; const v = V.getContext('2d'), vi = v.createImageData(32, 32); for (let i = 0; i < 1024; i++) { const q = r() * 255; vi.data.set([q, q, q, 255], i * 4) } v.putImageData(vi, 0, 0); const C = document.createElement('canvas'); C.width = C.height = S; const c = C.getContext('2d', { willReadFrequently: true }); c.imageSmoothingQuality = 'high'; c.filter = `blur(${(S * .03).toFixed(1)}px)`; c.drawImage(V, 0, 0, 32, 32, -S * .5, -S * .5, S * 2, S * 2); c.drawImage(V, 0, 0, 6, 6, 0, 0, S, S); c.filter = 'none'
  const A = b.getImageData(0, 0, S, S), N = c.getImageData(0, 0, S, S).data, [R0, G0, B0] = hex(o.base || DIPS[o.d ?? 4][1]), W = [243, 239, 226], D = A.data, soak = .1 + (1 - t) * .5, pale = R0 > 220 ? .97 : .84
  for (let i = 0, y = 0; y < S; y++) for (let x = 0; x < S; x++, i += 4) { const q = Math.min(1, D[i] / 255 * 1.15) * (1 - soak * .55), n = pale + (N[i] / 255 - .5) * (pale > .9 ? .14 : .75) + ((x + y) % 3 ? 0 : .025) + (x % 2 ? .012 : -.012); for (let k = 0; k < 3; k++) { const base = [R0, G0, B0][k] * n; D[i + k] = base + (W[k] - base) * q } D[i + 3] = 255 }
  b.putImageData(A, 0, 0); return B
}
/** 小布条：毛边、别着纸条。柜子里那些话用。kind: hand 小手印 white 白布 storm 染坏 */
export function swatch({ c, s = 1, kind, label }, W = 92) {
  const H = W * 1.16, D = Math.min(2, devicePixelRatio || 1), cv = document.createElement('canvas'); cv.width = W * D; cv.height = (H + W * .42) * D; const g = cv.getContext('2d'); g.scale(D, D); const r = rng(s * 31 + 5), S = 160, cl = paintCloth({ base: c, plain: kind !== 'flower', s }, S)
  g.save(); g.beginPath(); const E = []; for (let i = 0; i <= 14; i++) E.push([3 + (W - 6) * i / 14, 2 + r() * 2.4]); for (let i = 1; i <= 14; i++) E.push([W - 3 - r() * 2, 2 + (H - 4) * i / 14]); for (let i = 13; i >= 0; i--) E.push([3 + (W - 6) * i / 14, H - 2 - r() * 3]); for (let i = 13; i > 0; i--) E.push([3 + r() * 2, 2 + (H - 4) * i / 14]); E.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.closePath(); g.shadowColor = 'rgba(20,12,5,.5)'; g.shadowBlur = 9; g.shadowOffsetY = 4; g.fillStyle = c; g.fill(); g.shadowColor = 'transparent'; g.clip(); g.drawImage(cl, 0, 0, W, H)
  if (kind === 'storm') for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(${r() < .5 ? '225,232,236' : '10,26,50'},${.25 + r() * .35})`; g.beginPath(); g.ellipse(r() * W, r() * H, 4 + r() * 16, 3 + r() * 9, r() * 3, 0, 7); g.fill() }
  if (kind === 'hand') { g.translate(W * .52, H * .6); g.rotate(-.25); g.fillStyle = 'rgba(20,48,88,.85)'; const k = W / 92; g.beginPath(); g.ellipse(0, 9 * k, 11.5 * k, 12 * k, 0, 0, 7); g.fill(); [[-14.5, 5, -.95, 8], [-8.5, -10, -.22, 11], [-1.5, -14, 0, 12.5], [5.5, -12, .16, 11.5], [11.5, -6, .36, 9]].forEach(([x, y, a, l]) => { g.save(); g.translate(x * k, y * k); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 3.3 * k, l * k, 0, 0, 7); g.fill(); g.restore() }) }
  g.restore(); g.strokeStyle = 'rgba(243,239,226,.55)'; g.lineWidth = .8; for (let i = 0; i < 12; i++) { const x = 6 + r() * (W - 12); g.beginPath(); g.moveTo(x, H - 3); g.lineTo(x + (r() - .5) * 4, H + 1 + r() * 4); g.stroke() }
  if (label) { g.save(); g.translate(W / 2, H * .93); g.rotate((r() - .5) * .1); const w = W * .94, h = W * .34; g.shadowColor = 'rgba(20,12,5,.4)'; g.shadowBlur = 4; g.fillStyle = '#fbf6e8'; g.fillRect(-w / 2, 0, w, h); g.shadowColor = 'transparent'; g.fillStyle = '#33291f'; g.font = `${W * (label.length > 5 ? .145 : .17)}px WenKai,serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, 0, h * .56); g.fillStyle = '#b9b2a4'; g.beginPath(); g.arc(0, 1, 2.6, 0, 7); g.fill(); g.restore() }
  return cv
}
