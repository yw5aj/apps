// Small DOM helpers. Everything that touches the DOM every frame goes through the cached setters so unchanged values cost nothing.
import { ICONS } from './icons.js';

export function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    const v = attrs[k]; if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = v; else if (k === 'html') el.innerHTML = v; else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'style') el.style.cssText = v; else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(3)) if (c !== null && c !== undefined && c !== false) el.append(c);
  return el;
}
export function setText(el, s) { s = String(s); if (el.__t !== s) { el.__t = s; el.textContent = s; } }
export function toggle(el, cls, on) { on = !!on; const k = '__c_' + cls; if (el[k] !== on) { el[k] = on; el.classList.toggle(cls, on); } }
export function setVar(el, name, v) { const k = '__v' + name; if (el[k] !== v) { el[k] = v; el.style.setProperty(name, v); } }
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** SVG markup for an icon; colour follows `currentColor`. */
export function icon(name, cls = '') {
  const i = ICONS[name] || ICONS.dot;
  return `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${i.f ? `<path d="${i.f}" fill="currentColor" fill-rule="evenodd"/>` : ''}${i.s ? `<path d="${i.s}" fill="none" stroke="currentColor" stroke-width="${i.w || 2}" stroke-linecap="${i.cap || 'butt'}" stroke-linejoin="${i.join || 'miter'}"/>` : ''}</svg>`;
}
/** Paint the same icon into a 2D canvas, centred on (x,y) with the given size. */
const cache = {};
export function paintIcon(g, name, x, y, size, color) {
  const i = ICONS[name] || ICONS.dot; const c = cache[name] ||= { f: i.f && new Path2D(i.f), s: i.s && new Path2D(i.s) };
  g.save(); g.translate(x - size / 2, y - size / 2); g.scale(size / 24, size / 24); g.fillStyle = g.strokeStyle = color;
  if (c.f) g.fill(c.f, 'evenodd'); if (c.s) { g.lineWidth = i.w || 2; g.lineCap = i.cap || 'butt'; g.lineJoin = i.join || 'miter'; g.stroke(c.s); } g.restore();
}

export const money = (n) => '¥' + Math.round(n || 0).toLocaleString('en-US');
export const clockText = (tod) => { const m = Math.floor(((tod % 24) + 24) % 24 * 60); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
export const timeText = (s) => { s = Math.max(0, s); const m = Math.floor(s / 60), r = s - m * 60; return s < 10 ? r.toFixed(1) : m + ':' + String(Math.floor(r)).padStart(2, '0'); };
export const distText = (m) => m >= 1000 ? (m / 1000).toFixed(1) + ' km' : Math.round(m / 5) * 5 + ' m';

/** The recurring tide-line motif: a seamless wave as an SVG path string (period 80). */
export const wavePath = (w, y, a, period = 80) => { let d = `M0 ${y}`; for (let x = 0; x < w; x += period) d += `q${period / 4} ${-a} ${period / 2} 0t${period / 2} 0`; return d; };
