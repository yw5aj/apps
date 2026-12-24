// 套色木刻「印刷机」：每个颜色一块版(plate)，在版上刻(ink/fill)、挖(cut)，最后 print() 逐版套印。
// 版画味的来源都在这个文件里：刀口变宽线、崩口、飞白、边缘洇墨、木纹、错版、纸纤维。
//
// 坐标都是作者坐标（例如立绘 768x1024），print 时按 scale 缩放。所有路径都先打散成折线，
// 所以可以叠任意变形（p.at 平移旋转缩放 / p.bend 自定义扭曲），线宽会跟着走。

import { GLYPHS } from './glyphs.js';

export const C = {
  dian: '#1f3a5f', zhu: '#c8402f', teng: '#e0a83a', bai: '#f3ecdc', mo: '#1c1a1a', tai: '#5d7a52',
};

// ---------- 随机与噪声 ----------
export function rng(seed = 1) {
  let a = (seed * 2654435761) >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const hash = (s) => { let h = 7; for (const ch of String(s)) h = (Math.imul(h, 31) + ch.codePointAt(0)) | 0; return (h >>> 0) % 99991 + 1; };

const N = 512, NM = N - 1;
let tiles = null;
// 可平铺的值噪声
function valueNoise(r, fx, fy) {
  const g = new Float32Array(fx * fy).map(() => r() * 2 - 1);
  const out = new Float32Array(N * N);
  const s = (t) => t * t * (3 - 2 * t);
  for (let y = 0; y < N; y++) {
    const gy = (y / N) * fy, y0 = gy | 0, ty = s(gy - y0), y1 = (y0 + 1) % fy;
    for (let x = 0; x < N; x++) {
      const gx = (x / N) * fx, x0 = gx | 0, tx = s(gx - x0), x1 = (x0 + 1) % fx;
      const a = g[y0 * fx + x0], b = g[y0 * fx + x1], c = g[y1 * fx + x0], d = g[y1 * fx + x1];
      out[y * N + x] = a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
    }
  }
  return out;
}
function getTiles() {
  if (tiles) return tiles;
  const r = rng(77);
  const mix = (...l) => { const o = new Float32Array(N * N); for (const [n, k] of l) for (let i = 0; i < o.length; i++) o[i] += n[i] * k; return o; };
  const fine = new Float32Array(N * N).map(() => r() * 2 - 1);
  tiles = {
    dx: mix([valueNoise(r, 44, 44), 0.9], [valueNoise(r, 110, 110), 0.5]),
    dy: mix([valueNoise(r, 44, 44), 0.9], [valueNoise(r, 110, 110), 0.5]),
    // 木纹：横向很长、纵向很密
    wood: mix([valueNoise(r, 6, 120), 0.55], [valueNoise(r, 3, 36), 0.5], [valueNoise(r, 128, 256), 0.22]),
    blot: mix([valueNoise(r, 14, 14), 0.6], [valueNoise(r, 70, 70), 0.35], [valueNoise(r, 220, 220), 0.35]),
    fine: mix([fine, 0.6], [valueNoise(r, 256, 256), 0.6]),
    fiber: mix([valueNoise(r, 24, 200), 0.5], [valueNoise(r, 180, 30), 0.35], [fine, 0.25]),
  };
  return tiles;
}

// ---------- 画布（主线程或 worker 都能用） ----------
export function newCanvas(w, h) {
  if (typeof document !== 'undefined') { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  return new OffscreenCanvas(w, h);
}
const pool = new Map();   // 版的画布反复用，避免手机上频繁申请内存
function takeCtx(w, h) {
  const k = w + 'x' + h, l = pool.get(k);
  if (l && l.length) { const x = l.pop(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, w, h); return x; }
  return newCanvas(w, h).getContext('2d', { willReadFrequently: true });
}
function giveCtx(x) {
  const k = x.canvas.width + 'x' + x.canvas.height;
  if (!pool.has(k)) pool.set(k, []);
  const l = pool.get(k); if (l.length < 8) l.push(x);
}
export function drainPool() { pool.clear(); }

// ---------- 路径 ----------
// 在 SVG 的 M L C Q Z 之外多两个命令：
//   R x y x y …  从当前点起，圆滑地穿过这些点（Catmull-Rom）
//   O x y x y …  闭合的圆滑圈
const parsed = new Map();
export function parsePath(d) {
  if (typeof d !== 'string') return d;
  let r = parsed.get(d);
  if (r) return r;
  r = [];
  const re = /([MLCQROZ])([^MLCQROZ]*)/g; let m;
  while ((m = re.exec(d))) r.push([m[1], (m[2].match(/-?\d*\.?\d+(?:e-?\d+)?/g) || []).map(Number)]);
  if (parsed.size > 4000) parsed.clear();
  parsed.set(d, r);
  return r;
}
function crom(P, closed, out, step) {
  const n = P.length, get = (i) => closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = get(i - 1), b = get(i), c = get(i + 1), d = get(i + 2);
    const k = Math.max(3, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let j = 1; j <= k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t, o = [0, 0];
      for (const q of [0, 1]) o[q] = 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3);
      out.push(o);
    }
  }
}
// 打散成折线：[{pts:[[x,y]…], closed}]
export function flatten(d, step = 7) {
  if (Array.isArray(d) && d[0] && d[0].pts) return d;
  const subs = []; let cur = null, sx = 0, sy = 0, x = 0, y = 0;
  const start = () => { if (!cur) { cur = { pts: [[x, y]], closed: false }; subs.push(cur); } };
  for (const [c, a] of parsePath(d)) {
    if (c === 'M') { x = sx = a[0]; y = sy = a[1]; cur = { pts: [[x, y]], closed: false }; subs.push(cur); for (let i = 2; i < a.length; i += 2) cur.pts.push([x = a[i], y = a[i + 1]]); }
    else if (c === 'L') { start(); for (let i = 0; i < a.length; i += 2) {
      const X = a[i], Y = a[i + 1], k = Math.max(1, Math.ceil(Math.hypot(X - x, Y - y) / (step * 4)));   // 直线也插点，方便变形
      for (let j = 1; j <= k; j++) cur.pts.push([x + (X - x) * j / k, y + (Y - y) * j / k]);
      x = X; y = Y; } }
    else if (c === 'Q' || c === 'C') { start(); const n = c === 'Q' ? 4 : 6;
      for (let i = 0; i + n <= a.length; i += n) {
        const p = c === 'Q' ? [x + (a[i] - x) * 2 / 3, y + (a[i + 1] - y) * 2 / 3, a[i + 2] + (a[i] - a[i + 2]) * 2 / 3, a[i + 3] + (a[i + 1] - a[i + 3]) * 2 / 3, a[i + 2], a[i + 3]] : a.slice(i, i + 6);
        const len = Math.hypot(p[0] - x, p[1] - y) + Math.hypot(p[2] - p[0], p[3] - p[1]) + Math.hypot(p[4] - p[2], p[5] - p[3]);
        const k = Math.max(3, Math.ceil(len / step));
        for (let j = 1; j <= k; j++) { const t = j / k, u = 1 - t, b0 = u * u * u, b1 = 3 * u * u * t, b2 = 3 * u * t * t, b3 = t * t * t;
          cur.pts.push([b0 * x + b1 * p[0] + b2 * p[2] + b3 * p[4], b0 * y + b1 * p[1] + b2 * p[3] + b3 * p[5]]); }
        x = p[4]; y = p[5];
      } }
    else if (c === 'R') { start(); const P = [[x, y]]; for (let i = 0; i < a.length; i += 2) P.push([a[i], a[i + 1]]); crom(P, false, cur.pts, step); [x, y] = P[P.length - 1]; }
    else if (c === 'O') { const P = []; for (let i = 0; i < a.length; i += 2) P.push([a[i], a[i + 1]]); cur = { pts: [P[0]], closed: true }; crom(P, true, cur.pts, step); subs.push(cur); cur = null; }
    else if (c === 'Z') { if (cur) { cur.closed = true; const q = cur.pts[0], l = cur.pts[cur.pts.length - 1]; const D = Math.hypot(q[0] - l[0], q[1] - l[1]), k = Math.ceil(D / (step * 4)); for (let j = 1; j <= k; j++) cur.pts.push([l[0] + (q[0] - l[0]) * j / k, l[1] + (q[1] - l[1]) * j / k]); } x = sx; y = sy; cur = null; }
  }
  return subs;
}

// ---------- 形状小工具（返回路径字符串） ----------
const f1 = (n) => Math.round(n * 10) / 10;
export function ell(cx, cy, rx, ry = rx, rot = 0) {
  const c = Math.cos(rot), s = Math.sin(rot), k = 0.5523, P = (x, y) => f1(cx + x * rx * c - y * ry * s) + ' ' + f1(cy + x * rx * s + y * ry * c);
  return `M${P(1, 0)}C${P(1, k)} ${P(k, 1)} ${P(0, 1)}C${P(-k, 1)} ${P(-1, k)} ${P(-1, 0)}C${P(-1, -k)} ${P(-k, -1)} ${P(0, -1)}C${P(k, -1)} ${P(1, -k)} ${P(1, 0)}Z`;
}
export function rect(x, y, w, h) { return `M${f1(x)} ${f1(y)}L${f1(x + w)} ${f1(y)} ${f1(x + w)} ${f1(y + h)} ${f1(x)} ${f1(y + h)}Z`; }
export function rrect(x, y, w, h, r) {
  const X = x + w, Y = y + h, n = f1;
  return `M${n(x + r)} ${n(y)}L${n(X - r)} ${n(y)}Q${n(X)} ${n(y)} ${n(X)} ${n(y + r)}L${n(X)} ${n(Y - r)}Q${n(X)} ${n(Y)} ${n(X - r)} ${n(Y)}L${n(x + r)} ${n(Y)}Q${n(x)} ${n(Y)} ${n(x)} ${n(Y - r)}L${n(x)} ${n(y + r)}Q${n(x)} ${n(y)} ${n(x + r)} ${n(y)}Z`;
}
export function poly(...a) { return 'M' + a.slice(0, 2).map(f1).join(' ') + 'L' + a.slice(2).map(f1).join(' ') + 'Z'; }
export function arc(cx, cy, r, a0, a1, ry = r) {   // 开放弧线，角度用弧度
  const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) / 0.35)); let s = '';
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; s += (i ? (i === 1 ? 'R' : ' ') : 'M') + f1(cx + Math.cos(a) * r) + ' ' + f1(cy + Math.sin(a) * ry); }
  return s;
}
export function star(cx, cy, R, r, n = 5, rot = -Math.PI / 2) {
  const a = []; for (let i = 0; i < n * 2; i++) { const t = rot + i * Math.PI / n, q = i % 2 ? r : R; a.push(cx + Math.cos(t) * q, cy + Math.sin(t) * q); } return poly(...a);
}

const hexRGB = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

// ---------- 印刷机 ----------
export class Press {
  /**
   * @param w,h 作者坐标尺寸  @param o {scale, seed, colors:{版名:颜色}, paper:纸色, margin:纸边宽, off:错版幅度, ground:false}
   * 版名固定有 key（墨线版）。colors 的顺序就是套印顺序。ground=true 时整张都是纸（甲马用）。
   */
  constructor(w, h, o = {}) {
    this.w = w; this.h = h; this.s = o.scale || 1;
    this.W = Math.round(w * this.s); this.H = Math.round(h * this.s);
    this.o = { margin: 9, off: 2.6, paper: C.bai, rough: 1.1, wood: 1, ground: false, keyColor: C.mo, ...o };
    this.r = rng(o.seed || 1);
    this.colors = { ...(o.colors || {}), key: this.o.keyColor };
    this.plates = {};
    this.stack = []; this.k = 1; this.clipStack = [];
    for (const n of ['paper', ...Object.keys(this.colors)]) { const x = takeCtx(this.W, this.H); x.setTransform(this.s, 0, 0, this.s, 0, 0); x.fillStyle = x.strokeStyle = '#000'; x.lineJoin = 'round'; x.lineCap = 'round'; this.plates[n] = x; x.save(); }
    if (this.o.ground) { this.plates.paper.fillRect(0, 0, w, h); }
  }
  // —— 变形 ——
  at(x, y, rot, sx, fn, sy = sx) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    return this.bend(([px, py]) => { px *= sx; py *= sy; return [x + px * c - py * s, y + px * s + py * c]; }, fn, Math.sqrt(Math.abs(sx * sy)));
  }
  turn(cx, cy, rot, fn, sx = 1, sy = sx) { return this.bend(([x, y]) => { x = (x - cx) * sx; y = (y - cy) * sy; const c = Math.cos(rot), s = Math.sin(rot); return [cx + x * c - y * s, cy + x * s + y * c]; }, fn, Math.sqrt(Math.abs(sx * sy))); }
  bend(map, fn, k = 1) { this.stack.push(map); const k0 = this.k; this.k *= k; try { return fn(); } finally { this.stack.pop(); this.k = k0; } }
  xf(pt) { for (let i = this.stack.length - 1; i >= 0; i--) pt = this.stack[i](pt); return pt; }
  geo(d, step) {
    const subs = flatten(d, step || 7 / Math.max(0.35, Math.min(1.6, this.k)));
    if (!this.stack.length) return subs;
    return subs.map((s) => ({ closed: s.closed, pts: s.pts.map((p) => this.xf(p)) }));
  }
  trace(x, subs) { x.beginPath(); for (const s of subs) { s.pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); if (s.closed) x.closePath(); } }
  each(names, fn) { (names === 'all' ? Object.keys(this.colors) : [].concat(names)).forEach((n) => { if (!this.plates[n]) throw new Error('没有这块版: ' + n); fn(this.plates[n]); }); }

  // —— 基本动作 ——
  fill(plate, d, op = 1) { const g = this.geo(d); this.each(plate, (x) => { this.trace(x, g); x.globalAlpha = op; x.fill(); x.globalAlpha = 1; }); return this; }
  cut(plate, d) { const g = this.geo(d); this.each(plate, (x) => { x.globalCompositeOperation = 'destination-out'; this.trace(x, g); x.fill(); x.globalCompositeOperation = 'source-over'; }); return this; }
  /** 一块新的部件：先把下面所有版挖空，再铺色、勾边。这样前后遮挡自然成立。edge=只勾这条边（接缝处不勾） */
  part(d, o = {}) {
    const g = this.geo(d, o.step);
    const pp = this.plates.paper; this.trace(pp, g); pp.fill(); if (o.margin !== 0) { pp.lineWidth = (o.margin ?? this.o.margin) * 2; pp.stroke(); }
    this.each('all', (x) => { x.globalCompositeOperation = 'destination-out'; this.trace(x, g); x.fill(); x.globalCompositeOperation = 'source-over'; });
    for (const n of [].concat(o.fill || [])) { const x = this.plates[n]; this.trace(x, g); x.fill(); }
    if (o.ink !== 0) this.ink(o.edge || d, { w: o.ink || 6, ...(o.line || {}) });
    return this;
  }
  clip(d, fn) {
    const g = this.geo(d), all = Object.keys(this.plates);
    for (const n of all) { const x = this.plates[n]; x.save(); this.trace(x, g); x.clip(); }
    try { fn(); } finally { for (const n of all) this.plates[n].restore(); }
    return this;
  }
  /**
   * 刻一条线。o: w 宽；taper [起,止] 收锋占比；min 收锋处的宽度比；nib 斜刀角度造成的粗细对比(0..1)；
   * plate 版名；cut 挖白；margin 连带加纸边（发梢、胡须用）；dry 飞白 0..1；chip 崩口 0..1；prof 自定义 t->宽度比
   */
  ink(d, o = {}) {
    const { w = 6, taper, min = 0.12, nib = 0.35, plate = 'key', cut = false, dry = 0, chip = 0.10, prof, ang = -0.7, margin = 0 } = o;
    const W = w * (o.abs ? 1 : this.k), r = this.r;
    const subs = this.geo(d, Math.max(2.5, Math.min(8, w * 1.2)) / Math.max(0.4, Math.min(1.5, this.k)));
    const polys = [], dryCuts = [], calm = Math.min(1, 15 / W);   // 很宽的带子边缘别抖太凶
    for (const s of subs) for (const run of (taper && (taper[0] || taper[1]) && !s.closed ? [{ pts: s.pts, closed: false }] : splitCorners(s))) {
      const P = resample(run.pts, Math.max(2.2, Math.min(11, W * 1.15)), r); if (P.length < 2) continue;
      const n = P.length, tp = taper ?? (run.closed || run.cornered ? [0, 0] : [0.22, 0.3]);
      let L = 0; const cum = [0]; for (let i = 1; i < n; i++) cum.push(L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
      if (L < 0.5) continue;
      const lft = [], rgt = []; let wob = 0;
      for (let i = 0; i < n; i++) {
        const a = run.closed && i === 0 ? P[n - 2] : P[Math.max(0, i - 1)], b = run.closed && i === n - 1 ? P[1] : P[Math.min(n - 1, i + 1)];
        let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
        const t = cum[i] / L; let k = 1;
        if (prof) k = prof(t); else { if (tp[0] && t < tp[0]) k = min + (1 - min) * ease(t / tp[0]); if (tp[1] && t > 1 - tp[1]) k = Math.min(k, min + (1 - min) * ease((1 - t) / tp[1])); }
        k *= 1 - nib * 0.5 + nib * Math.abs(tx * Math.sin(ang) - ty * Math.cos(ang));
        wob = wob * 0.55 + (r() - 0.5) * 0.24;
        let hw = Math.max(0.35, W * 0.5 * k * (1 + wob * calm)), hl = hw, hr = hw;
        if (chip && W > 4 && W < 34 && r() < chip) { if (r() < 0.5) hl *= 0.55; else hr *= 0.55; }
        lft.push([P[i][0] - ty * hl, P[i][1] + tx * hl]); rgt.push([P[i][0] + ty * hr, P[i][1] - tx * hr]);
      }
      polys.push(lft.concat(rgt.reverse()));
      if (run.cornered) for (const e of [P[0], P[n - 1]]) polys.push(nugget(e, W * 0.46 * (1 - nib * 0.3), r));
      if (dry > 0) for (let q = 0; q < Math.ceil(dry * 4); q++) {   // 飞白：顺着线的细白丝
        const a = (n * (0.35 + r() * 0.4)) | 0, len = Math.max(3, (n * (0.2 + r() * 0.3)) | 0), o2 = (r() - 0.5) * 0.7, up = [], dn = [];
        for (let i = a; i < Math.min(n, a + len); i++) { const u = (i - a) / len, A = lft[i], B = rgt[n - 1 - i] || A, ww = 0.05 * Math.sin(Math.PI * u) + 0.01; const mx = (k) => [A[0] + (B[0] - A[0]) * (0.5 + o2 + k), A[1] + (B[1] - A[1]) * (0.5 + o2 + k)]; up.push(mx(-ww)); dn.push(mx(ww)); }
        if (up.length > 2) dryCuts.push(up.concat(dn.reverse()));
      }
    }
    if (margin) { const x = this.plates.paper; x.lineWidth = margin * 2; for (const q of polys) { x.beginPath(); q.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); x.fill(); x.stroke(); } }
    this.each(plate, (x) => {
      const draw = (list) => { x.beginPath(); for (const q of list) { q.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); } x.fill('nonzero'); };
      if (cut) x.globalCompositeOperation = 'destination-out';
      for (const q of polys) draw([q]);
      if (dryCuts.length) { x.globalCompositeOperation = cut ? 'source-over' : 'destination-out'; draw(dryCuts); }
      x.globalCompositeOperation = 'source-over';
    });
    return this;
  }
  /** 白线：在墨版（或指定的版）上挖一条 */
  white(d, w = 4, o = {}) { return this.ink(d, { w, cut: true, taper: [0.35, 0.4], ...o }); }
  /** 在 A、B 两条线之间插 n 条过渡线：头发丝、衣褶、脸颊排线都靠它。 */
  blend(A, B, n, o = {}) {
    const a = resampleN(flatten(A)[0].pts, 24), b = resampleN(flatten(B)[0].pts, 24), r = this.r;
    const { from = 0, to = 1, jit = 0.35, vary = 0.3, skip = 0 } = o;
    for (let i = 0; i < n; i++) {
      if (skip && r() < skip) continue;
      const u = from + (to - from) * (n === 1 ? 0.5 : (i + (r() - 0.5) * jit * 2 * (i > 0 && i < n - 1 ? 1 : 0)) / (n - 1));
      let P = a.map((p, j) => [p[0] + (b[j][0] - p[0]) * u, p[1] + (b[j][1] - p[1]) * u]);
      const c0 = Math.floor(r() * vary * 10), c1 = 24 - Math.floor(r() * vary * 10); P = P.slice(c0, c1);
      this.ink([{ pts: P, closed: false }], { w: 4, taper: [0.35, 0.45], ...o, prof: o.prof });
    }
    return this;
  }
  /** 平行排线，限制在 region 里。o:{ang 弧度,gap,w,plate,cut,brk 断线概率,curve 弯度} */
  hatch(region, o = {}) {
    const { ang = 0.7, gap = 11, w = 4, plate = 'key', cut = false, brk = 0.25, curve = 0, fade = 0 } = o, r = this.r;
    const g = flatten(region); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const s of g) for (const p of s.pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2, c = Math.cos(ang), s = Math.sin(ang);
    this.clip(region, () => {
      for (let v = -R; v < R; v += gap * (0.85 + r() * 0.3)) {
        let u = -R; while (u < R) {
          const len = r() < brk ? R * (0.3 + r() * 0.5) : R * 2.2, e = Math.min(R, u + len), mid = (u + e) / 2;
          const q = (a, b) => [cx + a * c - b * s, cy + a * s + b * c];
          const [ax, ay] = q(u, v), [mx, my] = q(mid, v + curve * R * (1 - (mid / R) ** 2)), [bx, by] = q(e, v + (r() - 0.5) * 2);
          this.ink(`M${ax} ${ay}Q${mx} ${my} ${bx} ${by}`, { w: w * (1 - fade * (v + R) / (2 * R)), plate, cut, taper: [0.2, 0.3], chip: 0.05 });
          u = e + gap * (0.6 + r());
        }
      }
    });
    return this;
  }
  /** 散落的刀痕（两头尖的小月牙），木刻留底的味道。dir:(x,y)->角度 */
  gouges(region, n, o = {}) {
    const { len = 26, w = 5, dir = 0.2, cut = true, plate = 'key', spread = 0.3 } = o, r = this.r;
    const g = flatten(region); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const s of g) for (const p of s.pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    this.clip(region, () => { for (let i = 0; i < n; i++) {
      const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), a = (typeof dir === 'function' ? dir(x, y) : dir) + (r() - 0.5) * spread, l = len * (0.5 + r() * 0.8);
      const dx = Math.cos(a) * l / 2, dy = Math.sin(a) * l / 2;
      this.ink(`M${x - dx} ${y - dy}L${x + dx} ${y + dy}`, { w: w * (0.6 + r() * 0.7), cut, plate, taper: [0.5, 0.5], min: 0.05, chip: 0, nib: 0.2 });
    } });
    return this;
  }
  /** 带纸边的整块剪影（只加纸，不印墨） */
  sheet(d, m) { const g = this.geo(d), x = this.plates.paper; this.trace(x, g); x.fill(); x.lineWidth = 2 * (m ?? this.o.margin); x.stroke(); return this; }

  /**
   * 刻字。o:{size, plate, cut, v 竖排, gap 字距, align 'c'|'l', bold 加粗, rot 每字随机歪斜}
   * (x,y)：横排为首行中心线、竖排为第一字顶端中心。返回占用长度。
   */
  text(str, x, y, o = {}) {
    const { size = 40, plate = 'key', cut = false, v = false, gap = 0.04, align = 'c', bold = 0, rot = 0.03 } = o, k = size / 1000, r = this.r;
    const cs = [...str], adv = cs.map((c) => (v ? 1000 : (GLYPHS[c] || [c === ' ' ? 300 : c.codePointAt(0) > 0x2e80 ? 1000 : 560])[0]) * k + gap * size), tot = adv.reduce((a, b) => a + b, 0) - gap * size;
    let u = v ? y : align === 'c' ? x - tot / 2 : x;
    cs.forEach((c, i) => {
      const g = GLYPHS[c]; if (g) {
        const cx = v ? x : u + g[0] * k / 2, cy = v ? u + size / 2 : y;
        this.at(cx, cy, (r() - 0.5) * 2 * rot, k, () => { const d = g[1]; this.bend(([a, b]) => [a - g[0] / 2, b - 500], () => {
          const G = this.geo(d, 60); this.each(plate, (X) => { X.globalCompositeOperation = cut ? 'destination-out' : 'source-over'; this.trace(X, G); X.fill(); if (bold) { X.lineWidth = bold; X.stroke(); } X.globalCompositeOperation = 'source-over'; });
        }); });
      }
      else if (c !== ' ') {   // 字库里没有的字（玩家输入、任意地名）：退回系统宋体
        const cx = v ? x : u + adv[i] / 2 - gap * size / 2, cy = v ? u + size / 2 : y, [X0, Y0] = this.xf([cx, cy]), [X1, Y1] = this.xf([cx + 1, cy]);
        this.each(plate, (X) => { X.save(); X.globalCompositeOperation = cut ? 'destination-out' : 'source-over'; X.translate(X0, Y0); X.rotate(Math.atan2(Y1 - Y0, X1 - X0)); X.font = `900 ${size * this.k}px "Songti SC","Noto Serif CJK SC","Noto Serif SC",WenKai,serif`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(c, 0, 0); X.restore(); });
      }
      u += adv[i];
    });
    return tot;
  }

  // —— 套印 ——
  // 性能要点：纹理全部预烤成 512 平铺的整数表（bake），像素循环里只查表。
  print() {
    const { W, H, s } = this, names = Object.keys(this.colors), o = this.o, B = bake(o.rough * s, o.wood);
    const out = takeOut(W, H), octx = out.getContext('2d'), img = octx.createImageData(W, H), D = new Uint32Array(img.data.buffer);
    const r = rng((o.seed || 1) + 5), lay = []; let P = null;
    for (const n of ['paper', ...names]) {
      const key = n === 'key', pap = n === 'paper', x = this.plates[n]; x.restore();
      const a = new Uint32Array(x.getImageData(0, 0, W, H).data.buffer);
      const off = key || pap ? 0 : o.off, an = r() * 6.28, col = hexRGB(pap ? o.paper : this.colors[n]);
      const l = { a, key, lid: key || col[0] + col[1] + col[2] > 690,   // 近白的套色当盖白用（雪、云）
        c0: col[0], c1: col[1], c2: col[2], q0: 1 - col[0] / 243, q1: 1 - col[1] / 236, q2: 1 - col[2] / 220, tab: key ? B.keyA : B.colA,
        mx: Math.round(Math.cos(an) * off * s), my: Math.round(Math.sin(an) * off * s), nx: (r() * N) | 0, ny: (r() * N) | 0 };
      if (pap) P = l; else lay.push(l);
      giveCtx(x);
    }
    this.plates = null;
    const inv = 1 / Math.max(0.5, s), L = lay.length, pa = P.a, X = new Int32Array(W); for (let x = 0; x < W; x++) X[x] = ((x * inv) | 0) & NM;
    const { dx, dy, fib, keyM } = B, W1 = W - 1, H1 = H - 1;
    for (let y = 0, i = 0; y < H; y++) {
      const wy = (y * inv) | 0, row = (wy & NM) << 9;
      for (const l of lay) l.row = ((wy + l.ny) & NM) << 9;
      for (let x = 0; x < W; x++, i++) {
        const wx = X[x], t0 = row | wx; let sx = x + dx[t0], sy = y + dy[t0];
        if (sx < 0) sx = 0; else if (sx > W1) sx = W1; if (sy < 0) sy = 0; else if (sy > H1) sy = H1;
        const al = pa[sy * W + sx] >>> 24; if (!al) continue;
        const f = fib[t0]; let R = P.c0 * f, G = P.c1 * f, Bl = P.c2 * f;
        for (let q = 0; q < L; q++) {
          const l = lay[q]; let lx = sx - l.mx, ly = sy - l.my;
          if (lx < 0) lx = 0; else if (lx > W1) lx = W1; if (ly < 0) ly = 0; else if (ly > H1) ly = H1;
          const m = l.a[ly * W + lx] >>> 24; if (!m) continue;
          const ti = l.row | ((wx + l.nx) & NM), k = m * l.tab[ti];
          if (l.lid) { const g = l.key ? keyM[ti] : 1; R += (l.c0 * g - R) * k; G += (l.c1 * g - G) * k; Bl += (l.c2 * g - Bl) * k; }
          else { R *= 1 - l.q0 * k; G *= 1 - l.q1 * k; Bl *= 1 - l.q2 * k; }
        }
        D[i] = (al << 24) | ((Bl > 255 ? 255 : Bl) << 16) | ((G > 255 ? 255 : G) << 8) | (R > 255 ? 255 : R);
      }
    }
    octx.putImageData(img, 0, 0);
    return out;
  }
}
const baked = new Map();
function bake(amp, wood) {
  const k = amp.toFixed(2) + '|' + wood; let b = baked.get(k); if (b) return b;
  const T = getTiles(), n = N * N; b = { dx: new Int8Array(n), dy: new Int8Array(n), fib: new Float32Array(n), keyA: new Float32Array(n), keyM: new Float32Array(n), colA: new Float32Array(n) };
  for (let i = 0; i < n; i++) {
    b.dx[i] = Math.round(T.dx[i] * amp); b.dy[i] = Math.round(T.dy[i] * amp); b.fib[i] = 1 + T.fiber[i] * 0.035;                      // 洇边、纸纤维
    b.keyA[i] = (T.fine[i] + T.blot[i] * 0.9 + T.wood[i] * 0.35 > 1.12 ? 0.3 : 0.97) / 255; b.keyM[i] = 1 + T.blot[i] * 0.25;            // 墨面砂眼、浓淡
    const w = T.wood[i] * wood; b.colA[i] = (T.fine[i] * 0.55 + T.blot[i] * 0.5 + w * 0.7 > 0.78 ? 0.6 : 0.95 - Math.max(0, w) * 0.16) / 255;  // 木纹与透纸
  }
  baked.set(k, b); if (baked.size > 6) baked.delete(baked.keys().next().value); return b;
}
function takeOut(w, h) { return newCanvas(w, h); }
const ease = (t) => Math.sin(Math.min(1, t) * Math.PI / 2);
function nugget(p, rad, r) { const a = []; const n = 5; for (let i = 0; i < n; i++) { const t = i / n * 6.283 + r() * 0.5; a.push([p[0] + Math.cos(t) * rad, p[1] + Math.sin(t) * rad]); } return a; }
// 在尖角处断刀：木刻的转角是两刀相接，不是圆的
function splitCorners(s) {
  const P = s.pts.filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 0.4); const n = P.length;
  if (n < 3) return [{ pts: P, closed: false }];
  if (s.closed && Math.hypot(P[0][0] - P[n - 1][0], P[0][1] - P[n - 1][1]) > 0.5) P.push(P[0].slice());
  const m = P.length, cor = [], bend = (a, b, c) => { const u = Math.atan2(b[1] - a[1], b[0] - a[0]), v = Math.atan2(c[1] - b[1], c[0] - b[0]); let d = Math.abs(u - v); if (d > Math.PI) d = 2 * Math.PI - d; return d; };
  for (let i = 1; i < m - 1; i++) if (bend(P[i - 1], P[i], P[i + 1]) > 0.75) cor.push(i);
  const c0 = s.closed && bend(P[m - 2], P[0], P[1]) > 0.75;
  if (!cor.length) return [{ pts: P, closed: s.closed && !c0, cornered: c0 }];
  const runs = []; let st = 0;
  if (s.closed && !c0) { const k = cor[0], Q = P.slice(k, m - 1).concat(P.slice(0, k + 1)); const cc = cor.map((c) => c - k).concat([Q.length - 1]); for (let i = 1; i < cc.length; i++) runs.push({ pts: Q.slice(cc[i - 1], cc[i] + 1), cornered: true }); return runs; }
  for (const c of [...cor, m - 1]) { runs.push({ pts: P.slice(st, c + 1), cornered: true }); st = c; }
  if (!s.closed) { runs[0].half = 1; }
  return runs;
}
function resample(P, step, r) {   // 不等距取点 → 线条边缘呈现一刀一刀的小折面
  let L = 0; const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  if (L <= 0) return []; const n = Math.max(2, Math.round(L / step)), out = []; let j = 0;
  for (let i = 0; i <= n; i++) { let d = L * i / n; if (i && i < n) d += (r() - 0.5) * step * 0.5; while (j < P.length - 2 && cum[j + 1] < d) j++; const u = (d - cum[j]) / ((cum[j + 1] - cum[j]) || 1); out.push([P[j][0] + (P[j + 1][0] - P[j][0]) * u, P[j][1] + (P[j + 1][1] - P[j][1]) * u]); }
  return out;
}
function resampleN(P, n) { const q = resample(P, 1e9, () => 0.5); let L = 0; const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const out = []; let j = 0; for (let i = 0; i < n; i++) { const d = L * i / (n - 1); while (j < P.length - 2 && cum[j + 1] < d) j++; const u = (d - cum[j]) / ((cum[j + 1] - cum[j]) || 1); out.push([P[j][0] + (P[j + 1][0] - P[j][0]) * u, P[j][1] + (P[j + 1][1] - P[j][1]) * u]); } return out; }
