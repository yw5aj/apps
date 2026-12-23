// 小工具：造 DOM、等待、数值
export function h(sel, attrs, ...kids) {
  const [tag, ...cls] = sel.split('.')
  const e = document.createElement(tag || 'div')
  if (cls.length) e.className = cls.join(' ')
  if (attrs && (typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs))) { kids.unshift(attrs); attrs = null }
  for (const k in attrs || {}) {
    const v = attrs[k]
    if (v == null || v === false) continue
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v)
    else if (k === 'html') e.innerHTML = v
    else if (k === 'style' && typeof v === 'object') for (const p in v) p.startsWith('--') ? e.style.setProperty(p, v[p]) : (e.style[p] = v[p])
    else e.setAttribute(k, v === true ? '' : v)
  }
  for (const c of kids.flat(9)) if (c != null && c !== false) e.append(c)
  return e
}
export const svg = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild }
/** 按钮上的小键帽：只有用键盘鼠标的人看得见（css .kc） */
export const kc = k => h('kbd.kc', { 'aria-hidden': 'true' }, k)
export const wait = ms => new Promise(r => setTimeout(r, ms))
export const raf = () => new Promise(r => requestAnimationFrame(r))
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a, b, t) => a + (b - a) * t
/** 带种子的随机数，手绘抖动要可重复 */
export function rng(seed = 1) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
export const hash = str => { let v = 7; for (const c of String(str)) v = Math.imul(v, 31) + c.codePointAt(0) | 0; return v >>> 0 }
const CN = '零一二三四五六七八九十'
export function cnNum(n) { if (n <= 10) return CN[n]; if (n < 20) return '十' + (CN[n % 10] === '零' ? '' : CN[n % 10]); if (n < 100) return CN[n / 10 | 0] + '十' + (n % 10 ? CN[n % 10] : ''); return String(n) }
export function fmtTime(sec) { const m = sec / 60 | 0; return m < 60 ? `${m} 分钟` : `${m / 60 | 0} 小时 ${m % 60} 分` }
export function fmtDate(ts, full) { const d = new Date(ts), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}` + (full ? ` ${p(d.getHours())}:${p(d.getMinutes())}` : '') }
/** 适配高分屏的 2D 画布 */
export function canvas2d(w, hh, dpr = Math.min(2, window.devicePixelRatio || 1)) {
  const c = document.createElement('canvas'); c.width = Math.round(w * dpr); c.height = Math.round(hh * dpr)
  c.style.width = w + 'px'; c.style.height = hh + 'px'
  const g = c.getContext('2d'); g.scale(dpr, dpr); return [c, g]
}
