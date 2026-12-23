// 美术适配层：优先用 js/art（paper agent）；没有就用这里的木刻占位。UI 其它文件只 import 这里。
import { stampPrints } from './handprint.js'
import { canvas2d, rng, hash, svg } from './dom.js'
import { S } from '../state.js'
export { ico } from './icons.js'

let art = null
export const setArt = a => { art = a }
export const hasArt = () => !!art

export const INKS = {
  zhouyi: '#3d4a57', xiaoman: '#1f3a5f', ayun: '#6d8aa0', anai: '#5d7a52', luozong: '#7a5b2e', akun: '#a0522d', sufen: '#28507d', sufen_young: '#28507d',
  luyiming: '#5f7f7a', duansanye: '#4c6a6e', dapeng: '#c06a2a', xiaolin: '#6b6f8a', cormorant: '#2b2b30', shiluozi: '#6b6b63', monk: '#55505c',
}
const PEOPLE = new Set(Object.keys(INKS))
export const inkOf = id => INKS[id] || '#6a5a48'
export const hasPortrait = id => PEOPLE.has(id) || !!art?.PORTRAIT_IDS?.includes(id)
export const artStamp = (id, px) => { try { return art?.icon?.(id, px) || null } catch { return null } }
/** 猫头（art 的猫立绘裁出来）；没有返回 null */
const CATCOL = { 三花: 'calico', 奶牛: 'tuxedo', 纯白: 'white', 橘白: 'orange', 橘: 'orange', 狸花: 'tabby', 灰蓝: 'grey', 玳瑁: 'calico', 布偶: 'siamese', 长毛白: 'white', 黑: 'black', 黑白: 'tuxedo' }
export const catColor = coat => CATCOL[coat] || 'orange'

const cache = new Map()
/** 此刻穿哪一身：周逸的绿邮包；阿奶的旧邮差绿制服只在第五章去湖底送信那一路穿（码头、湖底），和 3D 里用 palette 1 的地方一致 */
export const outfitOf = id => id === 'zhouyi' && S.flags.outfit === 'postbag' ? { variant: 'postbag' } : id === 'anai' && (S.ch >= 5 || S.flags.c4_done) && (S.map === 'pier' || S.map === 'seabed') ? { variant: 'uniform' } : undefined
/** 半身像源图（canvas/ImageBitmap），画进自己的画布，不直接把别人缓存的 canvas 挂进 DOM */
export function portraitSrc(id, expr = 'normal', o) {
  o = outfitOf(id) || o
  try { const c = art?.portrait?.(id, expr, o); if (c) return c } catch (e) { warn('portrait ' + id, e) }
  const k = id; if (!cache.has(k)) cache.set(k, fakePortrait(id)); return cache.get(k)
}
/** 画一张高 h 的立绘画布 */
export function portraitEl(id, expr, h, lazy) {
  if (lazy && art?.portraitLater && hasPortrait(id)) { const s = art.portraitLater(id, expr, outfitOf(id)); if (s?.then) { const [c, g] = canvas2d(Math.round(h * .75), h); fadeIn(c, s.then(() => { const e = portraitEl(id, expr, h); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(e, 0, 0, c.width, c.height) })); return c } }
  const src = portraitSrc(id, expr), w = Math.round(h * src.width / src.height), [c, g] = canvas2d(w, h)
  g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, w, h); if (id === 'xiaoman' && S.flags.xm_prints) stampPrints(g, w, h, src, expr); return c
}
/** 只要头像：上半部裁成 w×h */
export function headEl(id, w, h, expr = 'normal', zoom = 1.75) {
  const src = portraitSrc(id, expr), [c, g] = canvas2d(w, h), b = headBox(src)
  const sw = b.w * zoom, sh = sw * h / w
  g.imageSmoothingQuality = 'high'; g.drawImage(src, b.cx - sw / 2, b.top - sh * .06, sw, sh, 0, 0, w, h); return c
}
const boxes = new WeakMap()
// 扫透明通道，估出头的位置（不同立绘构图不同）
function headBox(src) {
  if (boxes.has(src)) return boxes.get(src)
  const n = 96, c = document.createElement('canvas'); c.width = n; c.height = n
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0, n, n)
  const d = g.getImageData(0, 0, n, n).data; let top = 0
  const span = y => { let a = -1, b = 0; for (let x = 0; x < n; x++) if (d[(y * n + x) * 4 + 3] > 60) { if (a < 0) a = x; b = x } return a < 0 ? null : [a, b] }
  while (top < n && !span(top)) top++
  let sx = 0, sw = 0, k = 0
  for (let y = top + 6; y < top + 26 && y < n; y++) { const s = span(y); if (s) { sx += (s[0] + s[1]) / 2; sw += s[1] - s[0]; k++ } }
  const kx = src.width / n, ky = src.height / n
  const b = k ? { cx: sx / k * kx, w: Math.max(sw / k * kx, src.width * .3), top: top * ky } : { cx: src.width / 2, w: src.width * .5, top: 0 }
  boxes.set(src, b); return b
}
function fakePortrait(id) {
  const c = document.createElement('canvas'); c.width = 720; c.height = 1024
  const g = c.getContext('2d'), col = inkOf(id), r = rng(hash(id))
  const blob = (pts, fill) => { g.beginPath(); pts.forEach(([x, y], i) => { const n = pts[(i + 1) % pts.length]; i ? g.quadraticCurveTo(x, y, (x + n[0]) / 2, (y + n[1]) / 2) : g.moveTo((x + n[0]) / 2, (y + n[1]) / 2) }); g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = 12; g.strokeStyle = '#1c1a1a'; g.lineJoin = 'round'; g.stroke() }
  blob([[90, 1100], [110, 760], [230, 640], [360, 660], [490, 640], [610, 760], [630, 1100]], col)
  blob([[300, 520], [300, 690], [360, 740], [420, 690], [420, 520]], '#ecd3b4')
  blob([[200, 330], [210, 180], [360, 130], [510, 180], [520, 330], [470, 500], [360, 580], [250, 500]], '#f0dabd')
  blob([[170, 380], [170, 170], [330, 60], [520, 90], [560, 240], [540, 380], [500, 260], [380, 230], [240, 260]], '#1c1a1a')
  g.fillStyle = '#1c1a1a'; for (const x of [290, 430]) { g.beginPath(); g.ellipse(x, 370, 15, 23, 0, 0, 7); g.fill() }
  g.lineWidth = 9; g.beginPath(); g.moveTo(325, 470); g.quadraticCurveTo(360, 485, 398, 468); g.stroke()
  g.strokeStyle = 'rgba(243,236,220,.8)'; g.lineWidth = 6; for (let i = 0; i < 16; i++) { const x = 160 + r() * 400, y = 780 + r() * 220; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30 + r() * 40, y + 60); g.stroke() }
  return c
}

/** 图还没印好：先空着占位，好了再淡进来 */
function fadeIn(c, p) { c.style.opacity = 0; c.style.transition = 'opacity .25s'; p.then(() => { c.style.opacity = 1 }, () => { c.style.opacity = 1 }) }
/** lazy：列表里一次要好多张时用。没印好的先占位，后台印完再补上，不卡翻页 */
export function jiamaEl(id, w, h, lazy) {
  let src = null
  if (lazy && art?.jiamaThumb) { src = art.jiamaThumb(id); if (src?.then) { const [c, g] = canvas2d(w, h); fadeIn(c, src.then(s => { if (!s) return; g.imageSmoothingQuality = 'high'; const k = Math.min(w / s.width, h / s.height); g.drawImage(s, (w - s.width * k) / 2, (h - s.height * k) / 2, s.width * k, s.height * k) })); return c } }
  else
  try { src = art?.jiamaArt?.(id) } catch (e) { warn('jiama ' + id, e) }
  const [c, g] = canvas2d(w, h)
  if (src) { g.imageSmoothingQuality = 'high'; const k = Math.min(w / src.width, h / src.height); g.drawImage(src, (w - src.width * k) / 2, (h - src.height * k) / 2, src.width * k, src.height * k); return c }
  g.scale(w / 120, h / 180); const r = rng(hash(id))
  g.fillStyle = ['#e7c56b', '#f0e2c4', '#e2a08c', '#d9dcc0'][hash(id) % 4]; g.fillRect(0, 0, 120, 180)
  g.strokeStyle = '#1c1a1a'; g.lineWidth = 4; g.strokeRect(8, 8, 104, 164); g.lineWidth = 1.5; g.strokeRect(14, 14, 92, 152)
  g.fillStyle = '#1c1a1a'; g.beginPath(); g.moveTo(30, 130); g.quadraticCurveTo(30, 85, 62, 86); g.lineTo(72, 48); g.lineTo(94, 60); g.lineTo(82, 74); g.lineTo(84, 104); g.lineTo(92, 136); g.lineTo(80, 136); g.lineTo(70, 112); g.lineTo(46, 112); g.lineTo(42, 138); g.closePath(); g.fill()
  g.lineWidth = 2; for (let i = 0; i < 14; i++) { g.beginPath(); const x = 20 + r() * 74, y = 22 + r() * 20; g.moveTo(x, y); g.lineTo(x + 8, y + 3); g.stroke() }
  return c
}
/** 道具图标 */
export function itemEl(id, size) {
  for (const n of ['item:' + id, id]) try { const s = art?.icon?.(n, size * 2); if (s) return wrap(s, size) } catch {}
  const [c, g] = canvas2d(size, size), r = rng(hash(id)), k = size / 64; g.scale(k, k)
  g.fillStyle = ['#c8402f', '#e0a83a', '#5d7a52', '#1f3a5f', '#a8663a'][hash(id) % 5]; g.strokeStyle = '#1c1a1a'; g.lineWidth = 3.5
  g.beginPath(); g.ellipse(32, 36, 21 + r() * 4, 16 + r() * 5, r() - .5, 0, 7); g.fill(); g.stroke()
  g.strokeStyle = 'rgba(243,236,220,.85)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(20, 32); g.quadraticCurveTo(30, 24, 42, 30); g.stroke()
  return c
}
function wrap(s, size) {
  if (s instanceof SVGElement) { s = s.cloneNode(true); s.style.width = s.style.height = size + 'px'; return s }
  if (typeof s === 'string') return svg(s)
  const [c, g] = canvas2d(size, size), k = Math.min(size / s.width, size / s.height); g.imageSmoothingQuality = 'high'
  g.drawImage(s, (size - s.width * k) / 2, (size - s.height * k) / 2, s.width * k, s.height * k); return c
}
/** art 模块里的装饰；没有返回 null，由调用方自己画 */
export function ornamentEl(name, w, h, o) {
  let s = null; try { s = art?.ornament?.(name, o) } catch (e) { warn('ornament ' + name, e) }
  if (!s) return null
  if (s instanceof SVGElement) { s = s.cloneNode(true); s.style.width = w + 'px'; return s }
  if (!w) w = h * s.width / s.height; h ||= w * s.height / s.width; const [c, g] = canvas2d(w, h); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, w, h); return c
}
const warned = new Set()
function warn(k, e) { if (!warned.has(k)) { warned.add(k); console.warn('[art] ' + k, e?.message) } }

/** 圆形日戳：上弧地名、中间日期、下弧小字，外加波浪销票线 */
export function postmark({ top = '云南大理', mid = '', bottom = '有信慢递', color = '#1f3a5f', size = 92, waves = true, rot = -12 } = {}) {
  const id = 'pm' + Math.random().toString(36).slice(2, 8), W = waves ? 210 : 104
  const wv = waves ? [0, 1, 2, 3, 4].map(i => `<path d="M98 ${30 + i * 11}c14-8 14 8 28 0s14 8 28 0 14 8 28 0 14 8 26 0" stroke-width="2.2"/>`).join('') : ''
  const e = svg(`<svg class="postmark" viewBox="0 0 ${W} 104" width="${size * W / 104}" height="${size}" style="transform:rotate(${rot}deg);color:${color}">
  <g fill="none" stroke="currentColor"><circle cx="52" cy="52" r="48" stroke-width="3.2"/><circle cx="52" cy="52" r="32.5" stroke-width="1.6"/>${wv}</g>
  <g fill="currentColor" font-family="WenKai,serif" font-weight="700" text-anchor="middle"><path id="${id}a" d="M15 52a37 37 0 0 1 74 0" fill="none"/><path id="${id}b" d="M7.5 52a44.5 44.5 0 0 0 89 0" fill="none"/>
  <text font-size="11.5" letter-spacing="3"><textPath href="#${id}a" startOffset="50%">${top}</textPath></text><text font-size="9" letter-spacing="2"><textPath href="#${id}b" startOffset="50%">${bottom}</textPath></text>
  <text x="52" y="56" font-size="13">${mid}</text></g></svg>`)
  return e
}
/** 火漆 */
export function waxSeal(size = 84, char = '信', color = '#a82f22') {
  const r = rng(hash(char) + 3); let d = ''
  for (let i = 0; i <= 22; i++) { const a = i / 22 * 6.283, R = 43 + (i % 22 ? r() * 6 : 3); d += (i ? 'L' : 'M') + (50 + Math.cos(a) * R).toFixed(1) + ' ' + (50 + Math.sin(a) * R).toFixed(1) }
  return svg(`<svg class="wax" viewBox="0 0 100 100" width="${size}" height="${size}"><path d="${d}Z" fill="${color}" stroke="${color}" stroke-width="8" stroke-linejoin="round"/><circle cx="50" cy="50" r="33" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="3"/><path d="M22 36c7-12 20-17 32-16" stroke="#fff" stroke-opacity=".4" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="50" cy="51" r="31" fill="#000" fill-opacity=".1"/><text x="50" y="65" font-size="40" font-weight="700" font-family="WenKai,serif" text-anchor="middle" fill="#000" fill-opacity=".34">${char}</text><text x="49" y="63.5" font-size="40" font-weight="700" font-family="WenKai,serif" text-anchor="middle" fill="#f0b9a0" fill-opacity=".85">${char}</text></svg>`)
}
