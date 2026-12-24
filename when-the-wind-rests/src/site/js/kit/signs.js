// 文字图集：招牌、路标、信封、包裹面单……所有带字的面共用一张 2048² canvas，按内容缓存。
// 字体加载完成后会自动重画。
import * as THREE from 'three';

export const FONT = '"LXGW WenKai","LXGW WenKai Screen","Ma Shan Zheng","STKaiti","KaiTi","Noto Serif CJK SC","Songti SC",serif';
const S = 2048, HV = 4096, PAD = 3;   // 先开 2048 高，不够自动长到 4096；uv 一律按 4096 算，着色器里乘 signScale
export const signScale = { value: HV / S };
let H = S;
let cv, cx, tex, shelves = [], entries = new Map(), warned = false;

function init() {
  if (cv) return;
  cv = document.createElement('canvas'); cv.width = S; cv.height = H; cx = cv.getContext('2d');
  cx.fillStyle = '#888'; cx.fillRect(0, 0, S, H);
  tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.flipY = false; tex.anisotropy = 4; tex.userData.shared = true;
  try { document.fonts?.addEventListener?.('loadingdone', () => refreshFonts()); } catch { /* 老浏览器 */ }
}
export function signTexture() { init(); return tex; }

function alloc(w, h) {
  w += PAD * 2; h += PAD * 2;
  let best = null;
  for (const s of shelves) if (s.h >= h && s.h < h * 1.35 + 6 && s.x + w <= S && (!best || s.h < best.h)) best = s;
  if (!best) {
    const y = shelves.length ? shelves[shelves.length - 1].y + shelves[shelves.length - 1].h : 0;
    if (y + h > H && H < HV) grow();
    if (y + h > H) { if (!warned) { warned = true; console.warn('[kit] 文字图集满了，换地图时请调用 kit.resetSigns()'); } return { x: 0, y: 0 }; }
    shelves.push(best = { y, h, x: 0 });
  }
  const r = { x: best.x + PAD, y: best.y + PAD }; best.x += w; return r;
}
function grow() { H = HV; cv.height = H; signScale.value = HV / H; tex.dispose(); for (const e of entries.values()) paint(e); tex.needsUpdate = true; }
function paint(e) {
  cx.save(); cx.beginPath(); cx.rect(e.x - PAD, e.y - PAD, e.w + PAD * 2, e.h + PAD * 2); cx.clip(); cx.translate(e.x, e.y);
  e.draw(cx, e.w, e.h); cx.restore();
}
/** 申请一块图。key 相同直接复用。返回 uv 矩形 [u0,v0,u1,v1] */
export function signRect(key, w, h, draw) {
  init();
  let e = entries.get(key);
  if (!e) { e = { ...alloc(w, h), w, h, draw }; entries.set(key, e); paint(e); tex.needsUpdate = true; }
  return [e.x / S, (e.y + e.h) / HV, (e.x + e.w) / S, e.y / HV];
}
export function refreshFonts() { if (!cv) return; for (const e of entries.values()) paint(e); tex.needsUpdate = true; }
/** 卸载地图后可清空（之前造的件不能再用） */
export function resetSigns() { shelves = []; entries.clear(); warned = false; }

const rnd = (n) => { const s = Math.sin(n * 91.7) * 43758.5; return s - Math.floor(s); };
/** 木纹底 */
export function woodBg(c, w, h, base = '#5a3825', seed = 1, vert = false) {
  c.fillStyle = base; c.fillRect(-4, -4, w + 8, h + 8);
  const L = vert ? w : h, M = vert ? h : w;
  for (let i = 0; i < L * 0.7; i++) {
    c.strokeStyle = rnd(i + seed) > 0.5 ? 'rgba(20,8,2,.16)' : 'rgba(255,210,150,.08)'; c.lineWidth = 0.6 + rnd(i * 3 + seed) * 1.6;
    const y = rnd(i * 7 + seed) * L; c.beginPath();
    for (let x = 0; x <= M; x += 16) { const yy = y + Math.sin(x * 0.02 + i) * 2.4; vert ? c.lineTo(yy, x) : c.lineTo(x, yy); } c.stroke();
  }
}
/** 毛笔味的字：主笔 + 少量飞白 */
export function brushText(c, text, x, y, size, color, { weight = 'bold', align = 'center', spacing = 1.05, vertical = false, maxW = 0, dry = 0.25 } = {}) {
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
  const ch = [...text]; let sz = size;
  if (maxW && ch.length * sz * spacing > maxW) sz = maxW / (ch.length * spacing);
  c.font = `${weight} ${sz}px ${FONT}`; c.fillStyle = color;
  const total = (ch.length - 1) * sz * spacing;
  const wide = /[\x20-\x7e]/.test(text) && !vertical;
  if (wide) { c.textAlign = align; c.fillText(text, x, y); }
  else ch.forEach((k, i) => {
    const o = (align === 'left' ? sz / 2 : -total / 2) + i * sz * spacing;
    c.save(); c.translate(vertical ? x : x + o, vertical ? y + o : y); c.rotate((rnd(i + sz) - 0.5) * 0.05); c.fillText(k, 0, 0); c.restore();
  });
  if (dry) { c.globalCompositeOperation = 'source-over'; }
  c.restore();
}
/** 常用招牌。style: wood 木底金字 | dark 黑底金字 | red | indigo 靛蓝白字 | white 白底墨字 | paper | neon */
export function boardRect(text, { style = 'wood', w = 320, h = 96, sub = '', vertical = false } = {}) {
  return signRect(`board|${text}|${style}|${w}x${h}|${sub}|${vertical}`, w, h, (c) => {
    const P = { wood: ['#5d3a24', '#f0cf86'], dark: ['#26201d', '#e9c877'], red: ['#8e2f22', '#f7dfa4'], indigo: ['#27497a', '#f3f1e6'], white: ['#efe9da', '#25211f'], paper: ['#e8d9b4', '#3a2a22'], green: ['#2f5b42', '#f1ead2'], light: ['#b98a57', '#3b2314'], neon: ['#201c2a', '#ffd9a0'] }[style] || ['#5d3a24', '#f0cf86'];
    if (['wood', 'dark', 'red', 'green', 'light', 'neon'].includes(style)) woodBg(c, w, h, P[0], text.length * 3 + w, vertical);
    else { c.fillStyle = P[0]; c.fillRect(-4, -4, w + 8, h + 8); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(90,60,30,${rnd(i) * 0.05})`; c.fillRect(rnd(i * 3) * w, rnd(i * 5) * h, 20 * rnd(i * 9), 3); } }
    c.strokeStyle = P[1]; c.globalAlpha = 0.75; c.lineWidth = Math.max(2, h * 0.025); const m = Math.min(w, h) * 0.075; c.strokeRect(m, m, w - m * 2, h - m * 2); c.globalAlpha = 1;
    if (vertical) { const n = [...text].length; brushText(c, text, w / 2, h / 2, Math.min(w * 0.66, (h * 0.86) / n / 1.05), P[1], { vertical: true }); }
    else { brushText(c, text, w / 2, sub ? h * 0.42 : h * 0.52, h * (sub ? 0.5 : 0.62), P[1], { maxW: w * 0.84 }); if (sub) brushText(c, sub, w / 2, h * 0.79, h * 0.17, P[1], { weight: 'normal', maxW: w * 0.8 }); }
  });
}
