// 「阿木回来了」共用的家伙：走带（时间+排声音+暂停）、鼓的声音、布局、画鼓画谱
import { clamp, rng } from '../dom.js'
import { LANE } from './amu_core.js'

export const COL = ['#d24a36', '#3f78b8', '#e0a83a'], DEEP = ['#a83424', '#1f3a5f', '#a87418'], CREAM = '#f3ecdc', GOLD = '#ffd070', INK = '#1c1a1a'
// 每样声音由几层叠成：[音效或鼓件, 变速, 音量]。手机喇叭放不出很低的音，咚主要靠掌根拍皮的中音和一点音头。配方和 tools/audio/amu_song.py 的 DONG 一致，改一边要改另一边
export const VOICE = {
  0: [['dong', .8, .72], ['tone', 1.5, 1.47], ['tap', .8, .63]], 1: [['da', 1.45, 2.5]], 2: [['clap', .95, .8], ['tamb', 1.1, .3]],
  his: [['dong', .72, .9], ['tone', 1.25, 1.7], ['tap', .62, .5]], her: [['da', 1.55, 2.6]],
  tick: [['tick', 1, .5]], tock: [['tock', 1, .38]], sh: [['shaker', 1, .2]], sh2: [['shaker', 1, .1]], ling: [['pengling', .75, .3]],
}
export const HITS = [...new Set(Object.values(VOICE).flat().map(v => v[0]))]
/** 她打的：立刻响 */
export const strikeSound = (A, v, o) => { for (const [id, rate, vol] of VOICE[v]) A.hit?.(id, { rate, vol: vol * (o?.vol ?? 1), pan: o?.pan || 0 }) }

/** 走带。时间一律跟音频时钟（已扣掉手机自己报的输出延迟）；没有声音时用系统时钟照样走。 */
export class Deck {
  constructor(A) { this.A = A; this.on = false; this.pos = 0; this.cues = []; this.i = 0; this.live = []; this.tr = null; this.aud = false; this.t0 = 0 }
  _raw() { return this.aud ? this.A.beatClock.now - this.A.beatClock.latency : performance.now() / 1000 }
  get t() { return this.on ? this._raw() - this.t0 : this.pos }
  /** 事件真正发生的那一刻是第几秒 */
  at(e) { const s = e?.timeStamp, a = s > 0 ? (performance.now() - s) / 1000 : 0; return this.t - (a > 0 && a < 1 ? a : 0) }
  /** 声卡被别的 app 抢走、来电话：钟停了 */
  get dead() { return this.on && this.aud && this.A.ctx?.state !== 'running' }
  add(list) { this.cues = [...this.cues.slice(0, this.i), ...[...this.cues.slice(this.i), ...list].sort((a, b) => a.t - b.t)] }
  drop(f) { const done = this.cues.slice(0, this.i).filter(c => !f(c)); this.cues = [...done, ...this.cues.slice(this.i).filter(c => !f(c))]; this.i = done.length }
  async play(from = 0, lead = .4) {
    const A = this.A; this.stop(); this.aud = A.ctx?.state === 'running'; if (this.aud) { A.beatClock.relock?.(); A.beatClock.now }   // 声卡可能停过一阵（切后台）：重新对一次钟，开打前就准
    if (this.aud) this.t0 = (this.tr ? await A.playTrack(this.tr, { from: Math.max(0, from), lead: lead + Math.max(0, -from), keep: true }) - Math.max(0, from) : A.ctx.currentTime + lead - from); else this.t0 = performance.now() / 1000 + lead - from
    this.cues.sort((a, b) => a.t - b.t); this.i = this.cues.findIndex(c => c.t >= from - .005); if (this.i < 0) this.i = this.cues.length
    this.on = true; this.timer = setInterval(() => this.pump(), 50); this.pump()
  }
  /** 提前 0.4 秒把声音挂上去，画面卡一下也不乱 */
  pump() {
    if (!this.on) return; const c = this.cues, now = this.aud ? this.A.ctx.currentTime - this.t0 : this.t
    while (this.i < c.length && c[this.i].t < now + .4) { const q = c[this.i++]; if (this.aud && q.t > now - .05) for (const [id, rate, vol] of VOICE[q.v]) { const n = this.A.hit(id, { at: this.t0 + q.t, rate, vol: vol * (q.vol ?? 1), pan: q.pan, far: q.far }); if (n) this.live.push({ t: q.t, n }) } }
    if (this.live.length > 40) this.live = this.live.filter(l => l.t > now - 3)
  }
  stop() { if (this.on) { this.pos = this.t; this.on = false; if (this.tr && this.aud) this.A.stop(.06) } clearInterval(this.timer); for (const l of this.live) l.n.stop(); this.live = [] }
}

// ───────── 布局 ─────────
/** 三面鼓在哪、谱落在哪。竖屏给两个大拇指，横屏鼓在两边 */
export function layout(W, H) {
  const tall = H > W
  if (tall) {
    const R = Math.min(W * .118, H * .06, 60), r = Math.min(W * .315, H * .16), r2 = Math.min(W * .185, H * .1), py = H - r * .86
    return { W, H, tall, R, x: [W * .2, W * .8, W * .5], top: H * .15, line: Math.min(H * .66, H - r * 1.86 - R - 9), pads: [{ x: W * .215, y: py, r }, { x: W * .785, y: py, r }, { x: W / 2, y: H - r2 * .78, r: r2 }], mid: { x: W / 2, y: H * .4, r: Math.min(W * .36, H * .2) } }
  }
  const s = Math.min(W * .14, 170), R = Math.min(H * .085, 54), r = Math.min(H * .33, W * .17), r2 = Math.min(H * .15, 110)
  return { W, H, tall, R, x: [W / 2 - s, W / 2 + s, W / 2], top: H * .1, line: H * .66, pads: [{ x: W * .14, y: H - r * .78, r }, { x: W * .86, y: H - r * .78, r }, { x: W / 2, y: H - r2 * .68, r: r2 }], mid: { x: W / 2, y: H * .43, r: Math.min(W * .2, H * .26) } }
}
/** 按在哪儿算哪面鼓：中间下方那块是拍，其余整屏一分为二，不用瞄准 */
export function laneAt(L, x, y) { const p = L.pads[2]; return Math.hypot(x - p.x, y - p.y) < p.r * 1.16 || (y > p.y && Math.abs(x - p.x) < p.r * 1.05) ? 2 : x < L.W / 2 ? 0 : 1 }

const cvs = (w, h, d) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * d); c.height = Math.ceil(h * d); const g = c.getContext('2d'); g.scale(d, d); return [c, g] }
/** 预先画好的东西：三面鼓、三种纸签。窗口变了重画 */
export function bakeArt(L, D, names = LANE) {
  const drum = L.pads.map((p, i) => {
    const m = p.r * 1.16, [c, g] = cvs(m * 2, m * 2, D), r = p.r, q = rng(i + 5); g.translate(m, m)
    g.fillStyle = 'rgba(0,0,0,.38)'; g.beginPath(); g.ellipse(0, r * .07, r * 1.05, r * 1.04, 0, 0, 7); g.fill()
    const w = g.createLinearGradient(0, -r, 0, r); w.addColorStop(0, ['#8d4a33', '#33547c', '#8a6326'][i]); w.addColorStop(1, ['#4d2217', '#152a45', '#4d3510'][i]); g.fillStyle = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.lineWidth = Math.max(2, r * .02); g.strokeStyle = INK; g.stroke()
    // 一圈鼓钉
    for (let k = 0; k < 22; k++) { const a = k / 22 * 6.283; g.fillStyle = '#e9c987'; g.beginPath(); g.arc(Math.cos(a) * r * .925, Math.sin(a) * r * .925, r * .024, 0, 7); g.fill() }
    const s = g.createRadialGradient(-r * .2, -r * .3, r * .1, 0, 0, r * .86); s.addColorStop(0, '#f8eed6'); s.addColorStop(.7, '#ead6ac'); s.addColorStop(1, '#cfae78'); g.fillStyle = s; g.beginPath(); g.arc(0, 0, r * .85, 0, 7); g.fill(); g.strokeStyle = 'rgba(60,30,10,.55)'; g.lineWidth = r * .018; g.stroke()
    g.save(); g.clip(); for (let k = 0; k < 60; k++) { g.strokeStyle = `rgba(120,80,40,${.015 + q() * .025})`; g.lineWidth = .6 + q() * 1.6; const y = (q() * 2 - 1) * r; g.beginPath(); g.moveTo(-r, y); g.bezierCurveTo(-r * .3, y + (q() - .5) * 14, r * .3, y + (q() - .5) * 14, r, y + (q() - .5) * 16); g.stroke() } g.restore()
    g.fillStyle = DEEP[i]; g.globalAlpha = .92; g.font = `700 ${r * (i === 2 ? .62 : .5)}px WenKai,serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(names[i], 0, i === 2 ? 0 : -r * (L.tall ? .1 : .16)); return { c, m }
  })
  const slip = LANE.map((s, i) => { const w = L.R * 1.62, hh = L.R * .82, m = 5, [c, g] = cvs(w + m * 2, hh + m * 2, D); g.translate(m, m); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(1, 3, w, hh); g.fillStyle = '#f7efdd'; g.fillRect(0, 0, w, hh); g.fillStyle = COL[i]; g.fillRect(0, 0, w * .2, hh); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(0, 0, w, hh); g.fillStyle = DEEP[i]; g.font = `700 ${hh * .74}px WenKai,serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w * .6, hh * .54); return { c, w: w + m * 2, h: hh + m * 2 } })
  return { drum, slip }
}
export function drawPads(g, L, art, flash, dim = 1) {
  for (const i of [0, 1, 2]) {
    const p = L.pads[i], f = flash[i], a = art.drum[i], k = 1 - f * .035, m = a.m * k; g.drawImage(a.c, p.x - m, p.y - m, m * 2, m * 2); if (dim < 1) { g.fillStyle = `rgba(12,14,28,${1 - dim})`; g.beginPath(); g.arc(p.x, p.y, p.r * k * 1.01, 0, 7); g.fill() }
    if (f > .02) { const q = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 1.25); q.addColorStop(0, `rgba(255,214,130,${.5 * f})`); q.addColorStop(.75, `rgba(255,180,80,${.32 * f})`); q.addColorStop(1, 'rgba(255,170,70,0)'); g.fillStyle = q; g.beginPath(); g.arc(p.x, p.y, p.r * 1.25, 0, 7); g.fill(); g.strokeStyle = `rgba(255,232,180,${f * .8})`; g.lineWidth = 2 + 3 * f; g.beginPath(); g.arc(p.x, p.y, p.r * (.86 + (1 - f) * .3), 0, 7); g.stroke() }
  }
}
export function text(g, s, x, y, px, { c = CREAM, a = 1, align = 'center', shadow = .8 } = {}) {
  if (a <= .01) return; g.globalAlpha = clamp(a); g.font = `700 ${px}px WenKai,serif`; g.textAlign = align; g.textBaseline = 'middle'; if (shadow) { g.lineJoin = 'round'; g.lineWidth = Math.max(3, px * .16); g.strokeStyle = `rgba(10,12,24,${shadow * .75})`; g.strokeText(s, x, y) } g.fillStyle = c; g.fillText(s, x, y); g.globalAlpha = 1
}
export function disc(g, x, y, r, lane, s, { hollow = false, a = 1 } = {}) {
  g.globalAlpha = a; g.beginPath(); g.arc(x, y, r, 0, 7); if (hollow) { g.setLineDash([4, 4]); g.lineWidth = 2; g.strokeStyle = 'rgba(28,26,26,.55)'; g.stroke(); g.setLineDash([]) } else { g.fillStyle = COL[lane]; g.fill(); g.lineWidth = 1.5; g.strokeStyle = INK; g.stroke(); if (s) { g.fillStyle = lane === 2 ? INK : '#fff'; g.font = `700 ${r * 1.3}px WenKai,serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y + r * .06) } } g.globalAlpha = 1
}
/** 一张垫在画面上的纸 */
export function sheet(g, x, y, w, h, a = 1) { g.globalAlpha = a; g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x + 3, y + 6, w, h); const p = g.createLinearGradient(x, y, x + w * .3, y + h); p.addColorStop(0, '#f8f1e1'); p.addColorStop(1, '#e8dabc'); g.fillStyle = p; g.fillRect(x, y, w, h); g.strokeStyle = INK; g.lineWidth = 2.5; g.strokeRect(x + 5, y + 5, w - 10, h - 10); g.globalAlpha = 1 }
/** 打中/打偏时冒出来的字 */
export class Pops {
  constructor() { this.L = [] }
  hit(x, y, r) { const ms = Math.round(r.err * 1000), side = Math.abs(ms) > 18 ? ms < 0 ? '抢' : '拖' : ''; this.add(x, y, r.grade === 2 ? '准' : '好', r.grade === 2 ? GOLD : CREAM, side) }
  add(x, y, s, c = CREAM, sub = '') { this.L = this.L.filter(p => Math.abs(p.x - x) > 4 || Math.abs(p.y0 - y) > 4); this.L.push({ x, y, y0: y, s, c, sub, k: 1 }) }
  draw(g, px, fr) { this.L = this.L.filter(p => (p.k -= .028 * fr) > 0); for (const p of this.L) { const y = p.y - (1 - p.k) * 24, a = p.k * 2.2; text(g, p.s, p.x - (p.sub ? px * .34 : 0), y, px, { c: p.c, a }); if (p.sub) text(g, p.sub, p.x + px * .62, y + px * .12, px * .62, { c: p.sub === '抢' ? '#ffb09c' : '#a9cdf5', a }) } }
}
