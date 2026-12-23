// 基础 DSP：随机数、滤波器、模态合成、混响脉冲响应。
// 全部是纯 JS（不碰 WebAudio），node 里也能跑，方便离线检查。
// 渲染函数写成 generator：每算一小段 yield 一次，让调度器有机会把主线程还给游戏。

/** 可复现的随机数（mulberry32） */
export function makeRng(seed = 1) {
  let a = (seed * 2654435761) >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const hash = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};
export const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
export const db = (x) => Math.pow(10, x / 20);
export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

/** 把 generator 一口气跑完，返回结果 */
export function runSync(gen) {
  let r = gen.next();
  while (!r.done) r = gen.next();
  return r.value;
}

/** RBJ 双二阶滤波器，in-place 处理数组 */
export class Biquad {
  constructor(type, f, q, sr, gainDb = 0) { this.x1 = this.x2 = this.y1 = this.y2 = 0; this.set(type, f, q, sr, gainDb); }
  set(type, f, q, sr, gainDb = 0) {
    const w = 2 * Math.PI * clamp(f, 5, sr * 0.49) / sr, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q);
    const A = Math.pow(10, gainDb / 40);
    let b0, b1, b2, a0, a1, a2;
    if (type === 'lp') { b1 = 1 - c; b0 = b2 = b1 / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
    else if (type === 'hp') { b0 = b2 = (1 + c) / 2; b1 = -(1 + c); a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
    else if (type === 'bp') { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
    else if (type === 'pk') { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A; }
    else if (type === 'hs') {
      const k = 2 * Math.sqrt(A) * al;
      b0 = A * ((A + 1) + (A - 1) * c + k); b1 = -2 * A * ((A - 1) + (A + 1) * c); b2 = A * ((A + 1) + (A - 1) * c - k);
      a0 = (A + 1) - (A - 1) * c + k; a1 = 2 * ((A - 1) - (A + 1) * c); a2 = (A + 1) - (A - 1) * c - k;
    } else { // ls
      const k = 2 * Math.sqrt(A) * al;
      b0 = A * ((A + 1) - (A - 1) * c + k); b1 = 2 * A * ((A - 1) - (A + 1) * c); b2 = A * ((A + 1) - (A - 1) * c - k);
      a0 = (A + 1) + (A - 1) * c + k; a1 = -2 * ((A - 1) + (A + 1) * c); a2 = (A + 1) + (A - 1) * c - k;
    }
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = a1 / a0; this.a2 = a2 / a0;
    return this;
  }
  step(x) {
    const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
    this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y;
    return y;
  }
  run(buf) { for (let i = 0; i < buf.length; i++) buf[i] = this.step(buf[i]); return buf; }
}
/** 连续过多个滤波器：filt(buf,sr,[['lp',800,.7],['pk',300,2,6]]) */
export function filt(buf, sr, list) {
  for (const [t, f, q = 0.707, g = 0] of list) new Biquad(t, f, q, sr, g).run(buf);
  return buf;
}

export function noise(n, rng) { const b = new Float32Array(n); for (let i = 0; i < n; i++) b[i] = rng() * 2 - 1; return b; }

export function peak(b) { let p = 0; for (let i = 0; i < b.length; i++) { const a = Math.abs(b[i]); if (a > p) p = a; } return p; }
export function scale(b, g) { for (let i = 0; i < b.length; i++) b[i] *= g; return b; }
export function normalize(b, to = 0.8) { const p = peak(b); return p > 1e-9 ? scale(b, to / p) : b; }
export function normalize2(l, r, to = 0.8) { const p = Math.max(peak(l), peak(r)); if (p > 1e-9) { scale(l, to / p); scale(r, to / p); } return [l, r]; }
export function fadeEdges(b, sr, inS = 0.001, outS = 0.02) {
  const a = Math.min(b.length, Math.floor(inS * sr)), z = Math.min(b.length, Math.floor(outS * sr));
  for (let i = 0; i < a; i++) b[i] *= i / a;
  for (let i = 0; i < z; i++) b[b.length - 1 - i] *= i / z;
  return b;
}
export function mixInto(dst, src, at = 0, g = 1) {
  const o = Math.max(0, Math.floor(at)), n = Math.min(src.length, dst.length - o);
  for (let i = 0; i < n; i++) dst[o + i] += src[i] * g;
  return dst;
}

/**
 * 模态合成：一组各自衰减的正弦。弦、琴、铃、木鱼、鼓面都靠它。
 * partials: [频率Hz, 振幅, T60秒, 起始相位=0]
 * 每 4 个分音 yield 一次。衰减到 -100dB 就提前停，高次分音很便宜。
 */
export function* modalInto(out, sr, partials, start = 0) {
  let k = 0;
  for (const [f, a, t60, ph = 0] of partials) {
    if (f >= sr * 0.47 || f <= 0 || Math.abs(a) < 1e-6) continue;
    const w = 2 * Math.PI * f / sr, r = Math.pow(0.001, 1 / (t60 * sr));
    const c = 2 * r * Math.cos(w), r2 = r * r;
    let y1 = a * Math.sin(ph - w) / r, y2 = a * Math.sin(ph - 2 * w) / r2;
    const n = Math.min(out.length, start + Math.ceil(t60 * sr * 1.6));
    for (let i = start; i < n; i++) { const y = c * y1 - r2 * y2; y2 = y1; y1 = y; out[i] += y; }
    if ((++k & 3) === 0) yield;
  }
  return out;
}

/** 首尾交叉淡化成可循环的一段（等功率），返回长度 = n - xf */
export function makeLoop(b, sr, xfS) {
  const xf = Math.floor(xfS * sr), n = b.length - xf, o = b.slice(0, n);
  for (let i = 0; i < xf; i++) {
    const t = i / xf, a = Math.sin(t * Math.PI / 2), c = Math.cos(t * Math.PI / 2);
    o[i] = b[i] * a + b[n + i] * c;
  }
  return o;
}

/** 波表：给定谐波振幅，生成一周期（末尾多 1 点便于插值） */
export function wavetable(harm, size = 2048, rng = null) {
  const t = new Float32Array(size + 1);
  harm.forEach((a, i) => {
    if (!a) return;
    const h = i + 1, p = rng ? rng() * Math.PI * 2 : 0;
    for (let j = 0; j < size; j++) t[j] += a * Math.sin(2 * Math.PI * h * j / size + p);
  });
  t[size] = t[0];
  return t;
}

/**
 * 混响脉冲响应：早期反射 + 三个频段各自衰减的扩散噪声。
 * low/mid/high 是三段的 T60；echoes 是山谷里那几下远远的回声。
 */
export function* impulse(sr, { dur, low, mid, high, pre = 0.01, early = [], echoes = [], build = 0.02, fLow = 300, fHigh = 3200, seed = 5, wob = 0 }) {
  const n = Math.floor(dur * sr), chans = [];
  for (let c = 0; c < 2; c++) {
    const rng = makeRng(seed + c * 77), out = new Float32Array(n);
    const lp1 = new Biquad('lp', fLow, 0.6, sr), lp2 = new Biquad('lp', fHigh, 0.6, sr);
    const kL = Math.log(1000) / (low * sr), kM = Math.log(1000) / (mid * sr), kH = Math.log(1000) / (high * sr);
    const p0 = Math.floor(pre * sr);
    for (let i = p0; i < n; i++) {
      const x = rng() * 2 - 1, l = lp1.step(x), m = lp2.step(x), t = i - p0;
      const rise = 1 - Math.exp(-t / (build * sr));
      let y = (l * 1.4 * Math.exp(-kL * t) + (m - l) * Math.exp(-kM * t) + (x - m) * 0.7 * Math.exp(-kH * t)) * rise;
      if (wob) y *= 1 + wob * Math.sin(2 * Math.PI * (1.3 + c * 0.4) * t / sr);
      out[i] = y;
      if ((i & 8191) === 0) yield;
    }
    for (const [ms, g] of early) { const i = Math.floor((ms + c * 1.7 + rng() * 0.8) * 0.001 * sr); if (i < n) out[i] += g * (rng() > 0.35 ? 6 : -6); }
    for (const [ms, g] of echoes) { // 每个回声是一小团模糊的扩散
      const i0 = Math.floor((ms + c * 23) * 0.001 * sr), len = Math.floor(0.12 * sr); let lp = 0;
      for (let j = 0; j < len && i0 + j < n; j++) { lp += 0.25 * ((rng() * 2 - 1) - lp); out[i0 + j] += lp * 5 * g * Math.sin(Math.PI * j / len) ** 2; }
    }
    new Biquad('hp', 110, 0.6, sr).run(out); // 不让低频在混响里糊成一片
    // 末尾收干净
    const z = Math.floor(0.08 * n); for (let i = 0; i < z; i++) out[n - 1 - i] *= i / z;
    chans.push(out);
  }
  // 能量归一：换哪个空间，湿声响度都差不多
  let e = 0; for (const c of chans) for (let i = 0; i < n; i++) e += c[i] * c[i];
  const g = 1 / Math.sqrt(e / 2); chans.forEach((c) => scale(c, g));
  return chans;
}

export const SPACES = {
  room:   { dur: 0.9, low: 0.7, mid: 0.6, high: 0.35, pre: 0.004, build: 0.004, early: [[7, .5], [11, .4], [17, .35], [23, .3], [31, .2]], seed: 3 },
  wood:   { dur: 1.3, low: 1.0, mid: 0.9, high: 0.5, pre: 0.006, build: 0.008, early: [[9, .4], [14, .35], [22, .3], [35, .2]], fHigh: 2600, seed: 9 },
  hall:   { dur: 2.8, low: 2.3, mid: 2.2, high: 1.1, pre: 0.022, build: 0.03, early: [[19, .25], [29, .2], [43, .16], [58, .12]], seed: 11 },
  valley: { dur: 4.2, low: 2.6, mid: 3.4, high: 1.5, pre: 0.04, build: 0.09, echoes: [[430, .5], [790, .33], [1240, .2]], fHigh: 2800, seed: 17 },
  alley:  { dur: 1.7, low: 1.0, mid: 1.4, high: 0.8, pre: 0.012, build: 0.01, early: [[13, .5], [26, .4], [39, .32], [52, .25], [66, .2]], seed: 21 },
  water:  { dur: 4.6, low: 3.8, mid: 3.0, high: 0.5, pre: 0.03, build: 0.14, fLow: 420, fHigh: 1500, wob: 0.25, seed: 29 },
  dead:   { dur: 0.35, low: 0.25, mid: 0.2, high: 0.12, pre: 0.002, build: 0.002, early: [[4, .5], [8, .3]], seed: 31 },
};
