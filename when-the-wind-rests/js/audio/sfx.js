// 音效。每个 id 对应一个渲染函数 (variant)=>Float32Array；第一次用到时渲染并缓存。
// 表：[渲染函数, 变体数, 音量dB, 混响量, 混响空间?]
import { Biquad, fadeEdges, filt, lerp, makeRng, mixInto, modalInto, mtof, noise, normalize, runSync, smooth, wavetable } from './dsp.js';
import { DRUMS, INST } from './instruments.js';

const SR = 44100;
const N = (s) => Math.floor(s * SR);
const buf = (s) => new Float32Array(N(s));
const done = (b, p = 0.8, out = 0.02) => fadeEdges(normalize(b, p), SR, 0.0008, out);
const env = (t, a, d) => (t < a ? t / a : Math.exp(-(t - a) / d));

/** 扫频滤波噪声：f0→f1，起 a 落 d，shape 可自定义包络 */
function nz(o, at, dur, { type = 'bp', f0, f1 = f0, q = 1, g = 1, a = 0.002, d = 0.1, shape, seed = 1, curve = 1 }) {
  const n = N(dur), s0 = N(at), r = makeRng(seed), F = new Biquad(type, f0, q, SR);
  for (let i = 0; i < n && s0 + i < o.length; i++) {
    const t = i / SR, u = i / n; if ((i & 31) === 0) F.set(type, f0 * Math.pow(f1 / f0, Math.pow(u, curve)), q, SR);
    o[s0 + i] += F.step(r() * 2 - 1) * g * (shape ? shape(u, t) : env(t, a, d));
  }
  return o;
}
/** 滑音正弦/波表 */
function tn(o, at, dur, { f0, f1 = f0, g = 1, a = 0.003, d = 0.1, h = [1], vib = 0, vr = 6, shape, curve = 1 }) {
  const n = N(dur), s0 = N(at), tab = wavetable(h); let ph = 0;
  for (let i = 0; i < n && s0 + i < o.length; i++) {
    const t = i / SR, u = i / n, f = f0 * Math.pow(f1 / f0, Math.pow(u, curve)) * (1 + vib * Math.sin(2 * Math.PI * vr * t));
    ph += f / SR; ph -= Math.floor(ph); const k = ph * 2048, j = k | 0; o[s0 + i] += (tab[j] + (tab[j + 1] - tab[j]) * (k - j)) * g * (shape ? shape(u, t) : env(t, a, d));
  }
  return o;
}
const md = (o, at, parts) => { runSync(modalInto(o, SR, parts, N(at))); return o; };
const bell = (o, at, f, g, T = 1) => md(o, at, [[f, g, T], [f * 2.76, g * 0.25, T * 0.35], [f * 5.4, g * 0.1, T * 0.15]]);
// 组合音效里用到的琴音/鼓音先记下来。分片模式下每算完一个就让出主线程，再从头拼（已算过的直接取）
const memo = new Map(), YIELD = { yield: 1 }; let sliced = false;
function part(key, make) { let b = memo.get(key); if (!b) { memo.set(key, (b = make())); if (sliced) throw YIELD; } return b; }
const pluck = (inst, midi, l = 1) => part(`${inst}${midi}/${l}`, () => runSync(INST[inst].render(midi, l)));
const dr = (id, v) => part(id + v, () => DRUMS[id](v));
/** 分片渲染一个音效（给 Bank 用） */
export function* renderSfx(id, v) {
  for (;;) { sliced = true; try { const b = SFX[id].fn(v); return b; } catch (e) { if (e !== YIELD) throw e; } finally { sliced = false; } yield; }
}
export const clearSfxMemo = () => memo.clear();
const put = (o, at, b, g) => mixInto(o, b, N(at), g);
/** 颗粒：一把很短的噼啪，用来做纸、火、雪、草 */
function grains(o, at, dur, { n, f = [2000, 6000], len = [0.002, 0.01], g = 1, seed = 1, dens = (u) => 1, q = 1.2 }) {
  const r = makeRng(seed);
  for (let k = 0; k < n; k++) { const u = r(); if (r() > dens(u)) continue; nz(o, at + u * dur, lerp(len[0], len[1], r()) * 5, { f0: lerp(f[0], f[1], r()), q, g: g * (0.2 + r() * r()), a: 0.0006, d: lerp(len[0], len[1], r()), seed: (seed * 131 + k) }); }
  return o;
}
/** 共振峰嗓子：猫、鸟都用它 */
function voice(o, at, dur, { f, F, amp, h = 22, k = 1, breath = 0.02, seed = 1, g = 1 }) {
  const n = N(dur), s0 = N(at), r = makeRng(seed), tab = wavetable(Array.from({ length: h }, (_, i) => Math.pow(i + 1, -k))), B = F(0).map(([ff, q]) => new Biquad('bp', ff, q, SR)); let ph = 0, fr = f(0), Fv = F(0), a = 0;
  for (let i = 0; i < n && s0 + i < o.length; i++) {
    const u = i / n; if ((i & 31) === 0) { fr = f(u) * (1 + (r() - 0.5) * 0.012); Fv = F(u); B.forEach((b, j) => b.set('bp', Fv[j][0], Fv[j][1], SR)); a = amp(u); }
    ph += fr / SR; ph -= Math.floor(ph); const x = tab[(ph * 2048) | 0] + (r() * 2 - 1) * breath; let y = 0; for (let j = 0; j < B.length; j++) y += B[j].step(x) * Fv[j][2]; o[s0 + i] += y * a * g;
  }
  return o;
}
const P5 = [0, 2, 4, 7, 9]; // 五声
const D = 74; // 界面音都在 D 宫，和主题同调，不打架

// ─────────── 纸与文具 ───────────
const paperRub = (o, at, dur, s, g = 1, lo = 1400, hi = 5200) => { const r = makeRng(s); let am = 0, tg = 0; const b = noise(N(dur), r); filt(b, SR, [['hp', lo, 0.6], ['pk', hi, 1, 6], ['lp', 11000, 0.7]]); for (let i = 0; i < b.length; i++) { if (i % 160 === 0) tg = r() ** 1.6; am += (tg - am) * 0.012; b[i] *= (0.12 + am) * Math.sin(Math.PI * Math.pow(i / b.length, 0.7)); } return put(o, at, normalize(b, 1), g); };

const page = (v) => { const o = buf(0.42); paperRub(o, 0, 0.3, v + 5, 0.7, 1200, 4200 + v * 500); nz(o, 0.23, 0.12, { f0: 900, q: 0.8, g: 0.5, a: 0.004, d: 0.02, seed: v }); return done(o); };
const stamp = () => { const o = buf(0.5); nz(o, 0, 0.05, { f0: 2400, g: 0.25, d: 0.008 }); tn(o, 0.05, 0.3, { f0: 150, f1: 62, g: 1, d: 0.06, curve: 0.4 }); md(o, 0.05, [[212, 0.4, 0.09], [388, 0.25, 0.07], [720, 0.12, 0.04]]); nz(o, 0.05, 0.1, { type: 'lp', f0: 1800, g: 0.7, d: 0.012 }); paperRub(o, 0.15, 0.16, 4, 0.12); return done(o); };
const seal = () => { const o = buf(1.1); grains(o, 0, 0.6, { n: 60, f: [2500, 7500], g: 0.35, len: [0.001, 0.004], seed: 9, dens: (u) => 1 - u * 0.7 }); nz(o, 0, 0.6, { f0: 5200, q: 0.6, g: 0.1, shape: (u) => Math.sin(Math.PI * u) }); tn(o, 0.62, 0.3, { f0: 120, f1: 70, g: 0.9, d: 0.07 }); nz(o, 0.62, 0.25, { type: 'lp', f0: 900, f1: 300, g: 0.7, a: 0.01, d: 0.05 }); return done(o); };
const envelope = () => { const o = buf(0.62); paperRub(o, 0, 0.2, 21, 0.6, 1600, 4800); paperRub(o, 0.2, 0.34, 23, 0.9, 1000, 3300); nz(o, 0.5, 0.06, { f0: 1300, g: 0.4, d: 0.012 }); return done(o); };
const abacus = (v) => { const o = buf(0.3), r = makeRng(v + 2), k = 2 + (v % 3); for (let i = 0; i < k; i++) { const f = 1700 + r() * 700, t = i * (0.045 + r() * 0.02); md(o, t, [[f, 0.7, 0.05], [f * 1.63, 0.4, 0.035], [f * 2.4, 0.25, 0.02]]); nz(o, t, 0.02, { f0: 4000, g: 0.4, d: 0.003, seed: i + v }); } return done(o); };
const write = (v) => { const o = buf(0.5), r = makeRng(v + 40); let t = 0; while (t < 0.42) { const d = 0.05 + r() * 0.09; nz(o, t, d, { f0: 2600 + r() * 1800, f1: 2200 + r() * 1500, q: 1.4, g: 0.5 + r() * 0.4, shape: (u) => Math.sin(Math.PI * u) ** 0.7, seed: (t * 1000) | 0 }); t += d + 0.015 + r() * 0.03; } return done(o, 0.7); };

// ─────────── 界面 ───────────
const ui = {
  ui_move: () => { const o = buf(0.12); md(o, 0, [[mtof(D + 12), 0.4, 0.05], [mtof(D + 12) * 2.9, 0.12, 0.02]]); nz(o, 0, 0.03, { f0: 3000, g: 0.25, d: 0.004 }); return done(o, 0.6); },
  ui_ok: () => { const o = buf(0.5); md(o, 0, [[610, 0.5, 0.07], [1240, 0.2, 0.04]]); bell(o, 0.012, mtof(D + 7), 0.35, 0.4); bell(o, 0.075, mtof(D + 12), 0.45, 0.5); return done(o); },
  ui_back: () => { const o = buf(0.35); md(o, 0, [[520, 0.5, 0.06]]); bell(o, 0, mtof(D + 7), 0.35, 0.28); bell(o, 0.07, mtof(D + 2), 0.35, 0.3); return done(o, 0.7); },
  ui_open: () => { const o = buf(0.5); paperRub(o, 0, 0.26, 11, 0.7); bell(o, 0.12, mtof(D + 4), 0.18, 0.4); bell(o, 0.17, mtof(D + 9), 0.2, 0.45); return done(o); },
  ui_close: () => { const o = buf(0.36); paperRub(o, 0, 0.2, 13, 0.7, 1000, 3000); nz(o, 0.17, 0.1, { type: 'lp', f0: 700, g: 0.8, d: 0.018 }); return done(o); },
  ui_error: () => { const o = buf(0.35); for (const t of [0, 0.11]) { md(o, t, [[300, 0.8, 0.09], [612, 0.25, 0.05]]); nz(o, t, 0.03, { f0: 900, g: 0.4, d: 0.006 }); } return done(o, 0.7); },
  ui_choice: () => { const o = buf(0.7); bell(o, 0, mtof(D + 2), 0.3, 0.6); bell(o, 0.06, mtof(D + 9), 0.35, 0.7); return done(o, 0.7); },
  text: (v) => { const o = buf(0.06); md(o, 0, [[900 + v * 70, 0.5, 0.025], [2100 + v * 90, 0.2, 0.012]]); nz(o, 0, 0.02, { f0: 3500, g: 0.3, d: 0.003, seed: v }); return done(o, 0.6, 0.01); },
  toast: () => { const o = buf(0.9); bell(o, 0, mtof(D + 7), 0.35, 0.7); bell(o, 0.09, mtof(D + 14), 0.35, 0.8); return done(o, 0.7); },
  coin: () => { const o = buf(0.7); md(o, 0, [[3150, 0.4, 0.3], [4720, 0.3, 0.22], [7900, 0.15, 0.1]]); md(o, 0.07, [[3520, 0.5, 0.45], [5310, 0.35, 0.3], [8800, 0.15, 0.12]]); return done(o, 0.7); },
  item: () => { const o = buf(1.4); [0, 4, 7, 9].forEach((k, i) => put(o, i * 0.075, pluck('harp', D + k), 0.55)); bell(o, 0.3, mtof(D + 12), 0.35, 0.9); return done(o, 0.8, 0.2); },
  levelup: () => { const o = buf(2.4); [-5, 0, 2, 9, 7, 4, 7, 12].forEach((k, i) => put(o, i * 0.085, pluck('zheng', D + k), 0.5)); bell(o, 0.7, mtof(D + 14), 0.4, 1.5); bell(o, 0.76, mtof(D + 19), 0.25, 1.4); return done(o, 0.8, 0.4); },
  save: () => { const o = stampLong(); return o; },
  quest: () => { const o = buf(1.8); put(o, 0, envelope(), 0.4); [[-5, 0.25], [0, 0.4], [2, 0.55], [9, 0.72]].forEach(([k, t]) => put(o, t, pluck('harp', D + k), 0.6)); return done(o, 0.8, 0.3); },
  // 改签：小打印机吐票
  ticket: () => { const o = buf(1.3); for (let i = 0; i < 9; i++) nz(o, i * 0.085, 0.07, { f0: 1500 + (i % 3) * 260, q: 3, g: 0.6, shape: (u) => (Math.sin(u * 60) > 0 ? 1 : 0.3) * Math.sin(Math.PI * u), seed: i }); nz(o, 0.86, 0.2, { f0: 2500, f1: 6000, q: 0.8, g: 1, shape: (u) => u ** 0.5 * (1 - u), seed: 77 }); put(o, 1.02, stamp(), 0.8); return done(o); },
  // 「收到」：雨动机的最后三个音，落回主音。全作只在回执时用
  receipt: () => { const o = buf(3.6); put(o, 0, write(1), 0.25); [[7, 0.5, 0.5], [9, 0.78, 0.5], [12, 1.12, 0.75]].forEach(([k, t, g]) => { put(o, t, pluck('piano', D + k - 12, 0), g); bell(o, t, mtof(D + k), g * 0.16, 1.6); }); put(o, 1.12, pluck('piano', D - 12, 0), 0.5); put(o, 1.13, pluck('piano', D - 5, 0), 0.4); return done(o, 0.8, 0.8); },
  // 手机：两声木琴似的「叮—咚」，原创
  phone_ding: () => { const o = buf(0.8); for (const [f, t, g] of [[1174.7, 0, 0.6], [1760, 0.085, 0.7]]) md(o, t, [[f, g, 0.3], [f * 3.93, g * 0.22, 0.06], [f * 9.2, g * 0.06, 0.02]]); return done(o); },
  phone_ding2: () => { const o = buf(0.6); md(o, 0, [[1568, 0.6, 0.22], [6160, 0.15, 0.05]]); return done(o, 0.7); },
  phone_buzz: () => { const o = buf(0.62); for (const t of [0, 0.3]) tn(o, t, 0.2, { f0: 172, h: [1, 0.6, 0.5, 0.3, 0.2, 0.15], shape: (u) => Math.min(1, u * 14, (1 - u) * 10), g: 0.8 }); nz(o, 0, 0.5, { f0: 700, q: 2, g: 0.12, shape: (u) => (u < 0.4 || u > 0.6 ? 1 : 0) }); return done(o, 0.7); },
  phone_send: () => { const o = buf(0.3); tn(o, 0, 0.16, { f0: 620, f1: 1500, g: 0.5, shape: (u) => Math.sin(Math.PI * u), h: [1, 0.2] }); nz(o, 0, 0.2, { f0: 1500, f1: 5000, g: 0.3, shape: (u) => Math.sin(Math.PI * u) }); return done(o, 0.6); },
  phone_ring: () => { const o = buf(1.7); [0, 4, 7, 4, 9, 7].forEach((k, i) => { const f = mtof(D + 5 + k); md(o, i * 0.17, [[f, 0.5, 0.28], [f * 3.93, 0.12, 0.06]]); }); return done(o); },
  alarm: () => { const o = buf(1.2); for (const t of [0, 0.4]) { tn(o, t, 0.16, { f0: 740, h: [1, 0, 0.35, 0, 0.12], shape: (u) => Math.min(1, u * 20, (1 - u) * 12), g: 0.6 }); tn(o, t + 0.17, 0.16, { f0: 587, h: [1, 0, 0.35, 0, 0.12], shape: (u) => Math.min(1, u * 20, (1 - u) * 12), g: 0.6 }); } return done(o, 0.7); },
};
function stampLong() { const o = buf(1.3); put(o, 0, stamp(), 1); bell(o, 0.22, mtof(D + 7), 0.2, 0.7); bell(o, 0.32, mtof(D + 12), 0.25, 0.9); return done(o); }

// ─────────── 脚步 ───────────
const steps = {
  step_stone: (v) => { const o = buf(0.2), r = makeRng(v + 1); md(o, 0, [[170 + r() * 40, 0.5, 0.05], [420 + r() * 80, 0.2, 0.03]]); nz(o, 0, 0.12, { f0: 1700 + r() * 700, q: 0.9, g: 0.7, a: 0.001, d: 0.012, seed: v }); nz(o, 0.03 + r() * 0.01, 0.1, { f0: 3800, q: 0.7, g: 0.22, a: 0.012, d: 0.02, seed: v + 9 }); return done(o, 0.7); },
  step_wood: (v) => { const o = buf(0.25), r = makeRng(v + 11), f = 125 + r() * 30; md(o, 0, [[f, 0.9, 0.1], [f * 2.3, 0.5, 0.07], [f * 4.1, 0.22, 0.04]]); nz(o, 0, 0.06, { type: 'lp', f0: 1500, g: 0.5, d: 0.009, seed: v }); return done(o, 0.75); },
  step_grass: (v) => { const o = buf(0.28); grains(o, 0, 0.17, { n: 34, f: [1800, 6500], g: 0.6, len: [0.002, 0.007], seed: v + 20, dens: (u) => 1 - Math.abs(u - 0.35) }); nz(o, 0, 0.1, { type: 'lp', f0: 380, g: 0.7, a: 0.006, d: 0.02, seed: v }); return done(o, 0.55); },
  step_snow: (v) => { const o = buf(0.36); grains(o, 0, 0.2, { n: 80, f: [900, 3600], g: 0.55, len: [0.002, 0.006], q: 2.2, seed: v + 30, dens: (u) => 0.4 + 0.6 * u }); nz(o, 0, 0.24, { f0: 700, f1: 1500, q: 1.4, g: 0.35, shape: (u) => Math.sin(Math.PI * u) ** 1.5, seed: v }); return done(o, 0.6); },
  step_water: (v) => { const o = buf(0.42), r = makeRng(v + 44); nz(o, 0, 0.26, { f0: 1200, f1: 2600, q: 0.7, g: 0.6, a: 0.008, d: 0.05, seed: v }); for (let i = 0; i < 5; i++) { const f = 500 + r() * 900; tn(o, 0.03 + r() * 0.16, 0.06, { f0: f, f1: f * 1.8, g: 0.35 * r(), d: 0.014 }); } return done(o, 0.65); },
  step_paper: (v) => { const o = buf(0.24); paperRub(o, 0, 0.14, v + 50, 0.7, 1500, 3800); nz(o, 0, 0.07, { type: 'lp', f0: 600, g: 0.6, d: 0.014, seed: v }); return done(o, 0.6); },
  step_dirt: (v) => { const o = buf(0.24); nz(o, 0, 0.12, { type: 'lp', f0: 520, g: 0.9, a: 0.003, d: 0.02, seed: v }); grains(o, 0.01, 0.11, { n: 16, f: [1400, 4000], g: 0.5, seed: v + 60 }); return done(o, 0.6); },
  step_carpet: (v) => { const o = buf(0.2); nz(o, 0, 0.12, { type: 'lp', f0: 340, g: 1, a: 0.008, d: 0.024, seed: v }); return done(o, 0.4); },
};

// ─────────── 世界 ───────────
const meow = (v) => { const T = [[430, 760, 520, 0.72], [520, 900, 480, 0.55], [380, 610, 430, 0.95], [600, 820, 700, 0.34]][v % 4], o = buf(T[3] + 0.1); return done(voice(o, 0, T[3], { f: (u) => (u < 0.35 ? lerp(T[0], T[1], smooth(u / 0.35)) : lerp(T[1], T[2], smooth((u - 0.35) / 0.65))) * (1 + 0.012 * Math.sin(u * 40)), F: (u) => { const a = u < 0.18 ? 0 : u < 0.55 ? smooth((u - 0.18) / 0.37) : 1, c = u < 0.55 ? 0 : smooth((u - 0.55) / 0.45); return [[lerp(lerp(420, 980, a), 520, c), 4, 1], [lerp(lerp(2300, 1750, a), 1000, c), 6, 0.8], [3600, 6, 0.25]]; }, amp: (u) => Math.min(1, u * 9) * Math.pow(1 - u, 0.6) * (0.5 + 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.4))), k: 0.7, breath: 0.12, seed: v + 3 }), 0.7, 0.03); };
const purr = () => { const o = buf(2.4), r = makeRng(6); let ph = 0; const b = noise(o.length, r); filt(b, SR, [['lp', 900, 0.7], ['pk', 240, 1.2, 8]]); for (let i = 0; i < o.length; i++) { const t = i / SR, u = (t % 1.2) / 1.2, inh = u < 0.46, f = inh ? 27 : 23.5; ph += f / SR; ph -= Math.floor(ph); const pulse = Math.exp(-ph * 7); o[i] = b[i] * pulse * (inh ? 0.8 : 1) * Math.pow(Math.sin(Math.PI * (inh ? u / 0.46 : (u - 0.46) / 0.54)), 0.4); } return done(o, 0.7, 0.1); };
const chirp = (v) => { const o = buf(0.9), r = makeRng(v * 7 + 1), n = 2 + ((r() * 4) | 0), b = 2600 + r() * 1800; let t = 0; for (let i = 0; i < n; i++) { const d = 0.05 + r() * 0.09, f = b * (0.9 + r() * 0.3); tn(o, t, d, { f0: f, f1: f * (r() > 0.5 ? 1.35 : 0.75), g: 0.6, vib: 0.03, vr: 38, shape: (u) => Math.sin(Math.PI * u), h: [1, 0.12] }); t += d + 0.03 + r() * 0.07; } return done(o, 0.6); };
const world = {
  door_open: () => { const o = buf(1.1), r = makeRng(3); nz(o, 0, 0.05, { f0: 1900, q: 2, g: 0.6, d: 0.01 }); md(o, 0.02, [[240, 0.4, 0.06]]); let ph = 0; for (let i = 0; i < N(0.7); i++) { const u = i / N(0.7), f = lerp(52, 88, u) + 14 * Math.sin(u * 9) + r() * 3; ph += f / SR; if (ph > 1) { ph -= 1; md(o, 0.12 + i / SR, [[620 + 260 * u, 0.17 * Math.sin(Math.PI * u), 0.018], [1480 + 300 * u, 0.09 * Math.sin(Math.PI * u), 0.012]]); } } nz(o, 0.82, 0.2, { type: 'lp', f0: 420, g: 0.5, a: 0.01, d: 0.04 }); return done(o); },
  door_shut: () => { const o = buf(0.6); tn(o, 0, 0.4, { f0: 140, f1: 74, g: 1, d: 0.07, curve: 0.5 }); md(o, 0, [[260, 0.5, 0.1], [540, 0.3, 0.06]]); nz(o, 0, 0.1, { type: 'lp', f0: 2200, g: 0.7, d: 0.014 }); nz(o, 0.09, 0.04, { f0: 2600, q: 2, g: 0.3, d: 0.007 }); return done(o); },
  door_auto: () => { const o = buf(1); nz(o, 0, 0.9, { f0: 500, f1: 900, q: 0.8, g: 0.6, shape: (u) => Math.sin(Math.PI * u) }); tn(o, 0, 0.9, { f0: 90, f1: 130, h: [1, 0.4, 0.2], g: 0.14, shape: (u) => Math.sin(Math.PI * u) }); return done(o, 0.5); },
  bell_door: () => { const o = buf(1.6); for (const [t, f] of [[0, 2093], [0.09, 2349], [0.21, 2093], [0.34, 2637]]) bell(o, t, f, 0.4, 0.9); return done(o, 0.7, 0.3); },
  bell_bike: () => { const o = buf(1); for (const t of [0, 0.075, 0.15, 0.3, 0.375]) md(o, t, [[2860, 0.4, 0.5], [2895, 0.3, 0.45], [6900, 0.14, 0.15]]); return done(o, 0.7, 0.2); },
  bell_wind: (v) => DRUMS.chimes(v + 3),
  bell_temple: () => dr('gong', 4),
  cat_meow: meow, cat_purr: purr,
  cat_happy: () => { const o = buf(0.5); for (const t of [0, 0.17]) voice(o, t, 0.16, { f: (u) => 520 + 300 * u, F: () => [[620, 4, 1], [1900, 6, 0.7]], amp: (u) => Math.sin(Math.PI * u) * (0.7 + 0.3 * Math.sin(u * 90)), k: 0.8, breath: 0.1, seed: 8 }); return done(o, 0.6); },
  bird: chirp,
  cormorant: () => { const o = buf(0.8); for (const [t, d] of [[0, 0.22], [0.3, 0.34]]) voice(o, t, d, { f: (u) => 150 - 30 * u, F: () => [[700, 3, 1], [1350, 4, 0.8], [2500, 5, 0.35]], amp: (u) => Math.sin(Math.PI * u) ** 0.6 * (0.55 + 0.45 * Math.sin(u * 130)), k: 0.5, breath: 0.6, seed: 5 }); return done(o, 0.7); },
  keyboard: (v) => { const o = buf(0.2), r = makeRng(v + 3); put(o, 0, DRUMS.key(v + 1), 1); put(o, 0.06 + r() * 0.03, DRUMS.keyUp(v + 1), 0.5); return done(o, 0.7); },
  keyboard_burst: (v) => { const o = buf(1.1), r = makeRng(v + 31); let t = 0; while (t < 0.95) { put(o, t, DRUMS.key((r() * 9) | 0), 0.5 + r() * 0.5); t += 0.05 + r() * 0.09; } return done(o); },
  mouse: () => { const o = buf(0.14); put(o, 0, DRUMS.keyUp(3), 1); put(o, 0.065, DRUMS.keyUp(5), 0.7); return done(o, 0.6); },
  ebike_start: () => { const o = buf(1.8); tn(o, 0.05, 1.7, { f0: 90, f1: 310, h: [1, 0.3, 0.4, 0.12, 0.16], g: 0.4, shape: (u) => Math.min(1, u * 6) * (1 - u * u), curve: 0.7 }); tn(o, 0.05, 1.7, { f0: 720, f1: 2480, h: [1], g: 0.08, shape: (u) => Math.min(1, u * 5) * (1 - u), curve: 0.7 }); nz(o, 0, 1.7, { f0: 260, f1: 700, q: 0.7, g: 0.35, shape: (u) => Math.min(1, u * 5) * (1 - u) }); md(o, 0, [[180, 0.4, 0.06], [900, 0.2, 0.03]]); return done(o); },
  ebike_horn: () => { const o = buf(0.55); for (const t of [0, 0.24]) tn(o, t, 0.17, { f0: 415, h: [1, 0.8, 0.7, 0.5, 0.45, 0.3, 0.2], g: 0.5, shape: (u) => Math.min(1, u * 16, (1 - u) * 12), vib: 0.004, vr: 30 }); filt(o, SR, [['hp', 350, 0.7], ['pk', 1800, 1, 5], ['lp', 5000, 0.7]]); return done(o, 0.7); },
  brake: () => { const o = buf(0.6); tn(o, 0, 0.5, { f0: 1900, f1: 1500, h: [1, 0.3, 0.2], g: 0.25, vib: 0.02, vr: 60, shape: (u) => Math.sin(Math.PI * u) }); nz(o, 0, 0.5, { f0: 1300, f1: 500, g: 0.6, shape: (u) => 1 - u }); return done(o, 0.6); },
  luggage: () => { const o = buf(1.6), r = makeRng(17); nz(o, 0, 1.6, { type: 'lp', f0: 420, g: 0.6, shape: (u) => Math.sin(Math.PI * u) ** 0.3 }); for (let t = 0.05; t < 1.5; t += 0.105 + r() * 0.02) { md(o, t, [[210 + r() * 60, 0.35, 0.04], [640, 0.15, 0.03]]); nz(o, t, 0.05, { f0: 2200, g: 0.3, d: 0.007, seed: (t * 99) | 0 }); } return done(o, 0.65, 0.1); },
  splash: () => { const o = buf(1.1), r = makeRng(12); nz(o, 0, 0.8, { f0: 700, f1: 2600, q: 0.5, g: 1, a: 0.01, d: 0.16 }); for (let i = 0; i < 16; i++) { const f = 400 + r() * 1300; tn(o, 0.06 + r() * r() * 0.8, 0.07, { f0: f, f1: f * 1.9, g: 0.3 * r(), d: 0.016 }); } return done(o); },
  drip: (v) => { const o = buf(0.5), f = [760, 940, 620, 1120][v % 4]; tn(o, 0, 0.09, { f0: f, f1: f * 2.1, g: 0.8, a: 0.002, d: 0.028, curve: 1.6 }); tn(o, 0.075, 0.12, { f0: f * 1.25, f1: f * 2.3, g: 0.35, a: 0.002, d: 0.03, curve: 1.6 }); return done(o, 0.6); },
  stone_crack: () => { const o = buf(1.7), r = makeRng(19); for (const [t, g] of [[0, 0.7], [0.16, 0.5], [0.42, 1]]) { nz(o, t, 0.2, { f0: 2400, f1: 700, q: 0.7, g, a: 0.0008, d: 0.03, seed: (t * 100 + 3) | 0 }); md(o, t, [[310 + r() * 80, g * 0.4, 0.07], [780 + r() * 200, g * 0.3, 0.05], [1660, g * 0.2, 0.03]]); } tn(o, 0.42, 0.9, { f0: 95, f1: 42, g: 0.9, d: 0.2 }); grains(o, 0.45, 1, { n: 60, f: [600, 3400], g: 0.4, len: [0.003, 0.014], seed: 8, dens: (u) => 1 - u }); return done(o, 0.85, 0.2); },
  // 烤乳扇：油脂滋滋 + 小泡
  fry: () => { const o = buf(2.2), r = makeRng(23); nz(o, 0, 2.2, { f0: 6200, q: 0.5, g: 0.22, shape: (u) => 0.6 + 0.4 * Math.sin(u * 17) }); grains(o, 0, 2.1, { n: 260, f: [2200, 9500], g: 0.6, len: [0.0008, 0.004], seed: 4 }); for (let i = 0; i < 7; i++) { const f = 300 + r() * 500; tn(o, r() * 2, 0.05, { f0: f, f1: f * 1.7, g: 0.25, d: 0.012 }); } return done(o, 0.6, 0.25); },
  pour: () => { const o = buf(2.3), r = makeRng(27); nz(o, 0, 2.2, { f0: 1500, f1: 2300, q: 0.7, g: 0.25, shape: (u) => Math.min(1, u * 8, (1 - u) * 6) }); for (let i = 0; i < 110; i++) { const u = r(), f = lerp(420, 1050, u) * (0.75 + r() * 0.6); tn(o, 0.05 + u * 2, 0.05, { f0: f, f1: f * 1.35, g: 0.3 * r(), d: 0.012 }); } return done(o, 0.65, 0.15); },
  sip: () => { const o = buf(0.7); nz(o, 0, 0.42, { f0: 2400, f1: 4300, q: 1.6, g: 0.6, shape: (u) => Math.sin(Math.PI * u) * (0.7 + 0.3 * Math.sin(u * 70)) }); tn(o, 0.5, 0.09, { f0: 210, f1: 130, g: 0.7, d: 0.025 }); return done(o, 0.5); },
  eat: () => { const o = buf(0.7); for (const t of [0, 0.2, 0.41]) grains(o, t, 0.09, { n: 22, f: [1200, 5200], g: 0.7, len: [0.002, 0.006], seed: 60 + t * 10 }); return done(o, 0.55); },
  cup: () => { const o = buf(0.6); md(o, 0, [[1340, 0.5, 0.16], [2890, 0.3, 0.1], [5100, 0.14, 0.05]]); md(o, 0, [[180, 0.4, 0.05]]); return done(o, 0.65); },
  umbrella: () => { const o = buf(0.7); nz(o, 0, 0.18, { f0: 1500, f1: 3200, g: 0.4, shape: (u) => u }); nz(o, 0.17, 0.3, { type: 'lp', f0: 1500, f1: 400, g: 1, a: 0.004, d: 0.05 }); tn(o, 0.17, 0.2, { f0: 160, f1: 80, g: 0.7, d: 0.04 }); paperRub(o, 0.22, 0.3, 71, 0.25); return done(o); },
  paper_fly: () => { const o = buf(1.2); nz(o, 0, 1.1, { f0: 700, f1: 1700, q: 0.8, g: 0.4, shape: (u) => Math.sin(Math.PI * u) }); for (let i = 0; i < 8; i++) paperRub(o, 0.05 + i * 0.12, 0.09, 80 + i, 0.35 + 0.2 * (i % 2), 1200, 3600); return done(o, 0.7, 0.1); },
  cranes: (v) => { // 一队纸鹤扑翅：由远到近再飞远，每只翅膀快慢不一
    const o = buf(3.2), r = makeRng(40 + v); for (let k = 0; k < 7; k++) { let t = .1 + k * .13; const per = .15 + r() * .06; for (let i = 0; t < 2.95; i++, t += per * (.92 + r() * .16)) { const u = t / 3.2, g = Math.sin(Math.PI * u) ** 1.4 * (i % 2 ? .5 : 1) * (.5 + r() * .3); paperRub(o, t, .06, 300 + v * 97 + k * 31 + i, g, 1500 + k * 130, 3800); nz(o, t, .09, { f0: 420, f1: 240, q: .9, g: g * .3, a: .012, d: .035, seed: k * 50 + i + 1 }); } }
    nz(o, 0, 3.1, { f0: 700, f1: 1300, q: .8, g: .07, shape: (u) => Math.sin(Math.PI * u) ** 2, seed: 9 }); return done(o, .6, .15); },
  gust: (v) => { const o = buf(2.6), k = 1 + v * 0.2; nz(o, 0, 2.6, { f0: 260 * k, f1: 620 * k, q: 1.1, g: 0.8, shape: (u) => Math.sin(Math.PI * Math.pow(u, 0.8)) ** 1.6, seed: v + 2, curve: 0.8 }); nz(o, 0.2, 2.2, { f0: 900 * k, f1: 1500 * k, q: 4, g: 0.35, shape: (u) => Math.sin(Math.PI * u) ** 3, seed: v + 8 }); return done(o, 0.75, 0.2); },
  camera: () => { const o = buf(0.3); nz(o, 0, 0.03, { f0: 3400, g: 0.7, d: 0.005 }); md(o, 0, [[1500, 0.3, 0.02]]); nz(o, 0.085, 0.06, { f0: 2200, g: 0.6, d: 0.009, seed: 4 }); return done(o, 0.6); },
  // 印甲马：滚墨、刮、揭
  ink_roll: () => { const o = buf(0.8), r = makeRng(33); nz(o, 0, 0.75, { f0: 900, f1: 1300, q: 0.9, g: 0.35, shape: (u) => Math.sin(Math.PI * u) ** 0.5 }); for (let i = 0; i < 70; i++) { const t = r() * 0.7; tn(o, t, 0.02, { f0: 300 + r() * 700, f1: 900 + r() * 600, g: 0.22 * r(), d: 0.004 }); } return done(o, 0.6); },
  print_rub: (v) => { const o = buf(0.42); nz(o, 0, 0.4, { f0: 1300 + v * 200, f1: 2200 + v * 200, q: 1.1, g: 0.8, shape: (u, t) => Math.sin(Math.PI * u) ** 0.8 * (0.75 + 0.25 * Math.sin(t * 420)), seed: v + 5 }); return done(o, 0.6); },
  print_peel: () => { const o = buf(0.9); nz(o, 0, 0.8, { f0: 1200, f1: 4600, q: 0.9, g: 0.5, shape: (u) => u * (1 - u) * 4 }); grains(o, 0, 0.8, { n: 90, f: [1600, 6500], g: 0.5, seed: 91, dens: (u) => u }); return done(o, 0.65); },
  burn: () => { const o = buf(1.9); nz(o, 0, 0.3, { f0: 800, f1: 3800, q: 0.7, g: 0.8, shape: (u) => Math.sin(Math.PI * u) }); nz(o, 0.1, 1.7, { type: 'lp', f0: 500, f1: 1200, g: 0.4, shape: (u) => Math.sin(Math.PI * Math.sqrt(u)) }); grains(o, 0.1, 1.6, { n: 130, f: [1500, 7000], g: 0.7, len: [0.001, 0.005], seed: 13, dens: (u) => 1 - u * 0.8 }); return done(o, 0.75, 0.3); },
  oar: () => { const o = buf(1.3), r = makeRng(37); nz(o, 0, 1, { f0: 420, f1: 900, q: 0.7, g: 0.7, shape: (u) => Math.sin(Math.PI * u) ** 1.4 }); for (let i = 0; i < 12; i++) { const f = 350 + r() * 600; tn(o, 0.3 + r() * 0.8, 0.07, { f0: f, f1: f * 1.8, g: 0.25 * r(), d: 0.016 }); } md(o, 0.08, [[320, 0.15, 0.08], [760, 0.08, 0.05]]); return done(o, 0.6, 0.1); },
  plane: () => { const o = buf(3); nz(o, 0, 3, { type: 'lp', f0: 240, f1: 420, g: 1, shape: (u) => Math.min(1, u * 3, (1 - u) * 3) }); nz(o, 0, 3, { f0: 1900, q: 0.5, g: 0.12, shape: (u) => Math.min(1, u * 3, (1 - u) * 3) }); return done(o, 0.6, 0.5); },
  dog: () => { const o = buf(0.95); for (const [t, d, k] of [[0, 0.13, 1], [0.24, 0.15, 0.9], [0.62, 0.17, 0.75]]) voice(o, t, d, { f: (u) => (330 + 260 * Math.sin(Math.PI * Math.min(1, u * 1.5))) * k, F: (u) => [[lerp(520, 900, Math.sin(Math.PI * u)), 3, 1], [1500, 4, 0.7], [2700, 5, 0.3]], amp: (u) => Math.min(1, u * 14) * (1 - u) ** 0.9, k: 0.6, breath: 0.4, seed: 21 + t * 9 }); return done(o, 0.6, 0.12); },
  crowd_laugh: () => { const o = buf(1.2), r = makeRng(41); for (let v = 0; v < 5; v++) { const f0 = 170 + r() * 190; for (let i = 0; i < 6; i++) voice(o, 0.05 + v * 0.05 + i * 0.13, 0.09, { f: (u) => f0 * (1.25 - i * 0.05 - 0.15 * u), F: () => [[720, 4, 1], [1250 + v * 60, 5, 0.6], [2600, 6, 0.2]], amp: (u) => Math.sin(Math.PI * u) * (1 - i * 0.12), breath: 0.35, seed: v * 9 + i, g: 0.4 }); } return done(o, 0.5, 0.2); },
};

// ─────────── 战斗 ───────────
const hit = (o, t, g = 1, lo = 150) => { tn(o, t, 0.22, { f0: lo, f1: lo * 0.42, g, d: 0.045, curve: 0.5 }); nz(o, t, 0.12, { f0: 1500, f1: 700, q: 0.7, g: g * 0.8, a: 0.0008, d: 0.018 }); return o; };
const chord = (o, t, inst, notes, g, gap = 0.012, l = 1) => { notes.forEach((m, i) => put(o, t + i * gap, pluck(inst, m, l), g)); return o; };
const battle = {
  hit_light: (v) => { const o = buf(0.3); hit(o, 0, 0.8, 190 + v * 20); paperRub(o, 0.01, 0.1, v + 100, 0.4); return done(o); },
  hit_heavy: (v) => { const o = buf(0.6); hit(o, 0, 1, 130); tn(o, 0, 0.5, { f0: 88, f1: 40, g: 0.8, d: 0.12 }); nz(o, 0, 0.25, { type: 'lp', f0: 2600, f1: 500, g: 0.7, d: 0.04, seed: v }); paperRub(o, 0.04, 0.2, v + 110, 0.3); return done(o, 0.85); },
  hit_enemy: () => { const o = buf(0.45); nz(o, 0, 0.1, { f0: 900, f1: 2600, g: 0.4, shape: (u) => u * u }); hit(o, 0.09, 1, 170); return done(o); },
  wrench: () => { const o = buf(1); hit(o, 0, 0.7, 160); md(o, 0, [[1180, 0.45, 0.5], [1890, 0.35, 0.4], [3240, 0.25, 0.28], [4870, 0.15, 0.18], [6900, 0.08, 0.1]]); return done(o, 0.85, 0.2); },
  badge: () => { const o = buf(0.5); nz(o, 0, 0.13, { f0: 1500, f1: 5200, q: 1, g: 0.6, shape: (u) => u ** 2 }); nz(o, 0.12, 0.1, { f0: 3200, q: 0.8, g: 1, d: 0.012 }); md(o, 0.12, [[2350, 0.3, 0.08], [3900, 0.2, 0.05]]); hit(o, 0.12, 0.5, 200); return done(o); },
  cloth: (v) => { const o = buf(0.5); nz(o, 0, 0.2, { f0: 500, f1: 2100, q: 0.9, g: 0.7, shape: (u) => u ** 1.6, seed: v }); nz(o, 0.19, 0.16, { type: 'lp', f0: 2800, f1: 600, g: 1, a: 0.001, d: 0.026, seed: v + 3 }); tn(o, 0.19, 0.1, { f0: 190, f1: 90, g: 0.6, d: 0.03 }); return done(o); },
  swing: (v) => { const o = buf(0.28); nz(o, 0, 0.26, { f0: 600 + v * 120, f1: 2400, q: 1.2, g: 0.8, shape: (u) => Math.sin(Math.PI * u) ** 2, seed: v }); return done(o, 0.5); },
  skill_wind: () => { const o = buf(1.6); nz(o, 0, 1.4, { f0: 400, f1: 2400, q: 1.4, g: 0.8, shape: (u) => Math.sin(Math.PI * Math.pow(u, 1.4)) ** 1.3 }); nz(o, 0.1, 1.2, { f0: 1100, f1: 3600, q: 6, g: 0.35, shape: (u) => Math.sin(Math.PI * u) ** 2, seed: 7 }); [0, 2, 4, 9].forEach((k, i) => put(o, 0.45 + i * 0.05, pluck('zheng', D + k), 0.24)); return done(o, 0.8, 0.25); },
  skill_flower: () => { const o = buf(1.8); [0, 4, 7, 9, 12, 16, 19].forEach((k, i) => bell(o, i * 0.055, mtof(D + k), 0.32, 0.9)); grains(o, 0.1, 1.1, { n: 60, f: [3500, 8500], g: 0.22, len: [0.002, 0.008], seed: 3 }); return done(o, 0.75, 0.3); },
  skill_snow: () => { const o = buf(1.9), r = makeRng(5); nz(o, 0, 1.4, { f0: 6500, f1: 2600, q: 0.8, g: 0.35, shape: (u) => Math.sin(Math.PI * u) }); for (let i = 0; i < 12; i++) bell(o, 0.05 + r() * 0.9, mtof(98 + P5[(r() * 5) | 0]), 0.18, 0.6); md(o, 0.55, [[1850, 0.3, 0.2], [2990, 0.24, 0.16], [4410, 0.18, 0.12]]); grains(o, 0.55, 0.4, { n: 50, f: [2500, 8000], g: 0.45, len: [0.001, 0.005], seed: 8, dens: (u) => 1 - u }); return done(o, 0.75, 0.3); },
  skill_moon: () => { const o = buf(2.4); [[0, 0.7], [7, 0.45], [14, 0.35]].forEach(([k, g], i) => tn(o, i * 0.08, 2, { f0: mtof(D - 12 + k), g: g * 0.5, vib: 0.004, vr: 4, h: [1, 0.12, 0.05], shape: (u) => Math.sin(Math.PI * Math.pow(u, 0.6)) ** 1.4 })); bell(o, 0.3, mtof(D + 12), 0.3, 1.6); bell(o, 0.42, mtof(D + 16), 0.2, 1.5); return done(o, 0.75, 0.4); },
  ink: (v) => { const o = buf(0.5), r = makeRng(v + 55); nz(o, 0, 0.2, { type: 'lp', f0: 1900, f1: 500, g: 1, a: 0.002, d: 0.035, seed: v }); for (let i = 0; i < 9; i++) { const f = 260 + r() * 620; tn(o, 0.015 + r() * 0.22, 0.05, { f0: f, f1: f * 1.9, g: 0.45 * r(), d: 0.013 }); } return done(o); },
  paper_tear: (v) => { const o = buf(0.55); nz(o, 0, 0.45, { f0: 1700, f1: 4800, q: 0.7, g: 0.7, shape: (u) => Math.min(1, u * 12) * (1 - u) ** 0.5, seed: v }); grains(o, 0, 0.44, { n: 130, f: [1500, 7500], g: 0.9, len: [0.0008, 0.004], seed: v + 120 }); return done(o); },
  paper_ash: () => { const o = buf(1.8); grains(o, 0, 1.5, { n: 150, f: [2600, 9000], g: 0.4, len: [0.001, 0.006], seed: 15, dens: (u) => 1 - u }); nz(o, 0, 1.5, { f0: 2600, f1: 900, q: 0.6, g: 0.25, shape: (u) => Math.sin(Math.PI * Math.sqrt(u)) }); [12, 9, 7, 4].forEach((k, i) => bell(o, 0.15 + i * 0.16, mtof(D + k), 0.16, 0.9)); return done(o, 0.65, 0.3); },
  // 松动：绷紧的线「嘣」地松开，音往下掉
  loosen: () => { const o = buf(1.2); tn(o, 0, 0.9, { f0: 520, f1: 150, h: [1, 0.5, 0.33, 0.2], g: 0.6, d: 0.2, curve: 0.5 }); nz(o, 0, 0.12, { f0: 2600, g: 0.6, d: 0.012 }); md(o, 0.02, [[932, 0.3, 0.3], [1870, 0.15, 0.2]]); chord(o, 0.16, 'yangqin', [D + 7, D + 2], 0.35, 0.09); return done(o); },
  // 崩：木头裂 + 琴弦断 + 一口气散掉
  overload: () => { const o = buf(1.6); nz(o, 0, 0.2, { f0: 2200, f1: 600, q: 0.7, g: 1, a: 0.0008, d: 0.03 }); tn(o, 0, 1, { f0: 210, f1: 46, g: 0.9, d: 0.22, h: [1, 0.3] }); [61, 66, 67].forEach((m) => put(o, 0.01, pluck('sanxian', m), 0.4)); nz(o, 0.3, 1.2, { f0: 1600, f1: 400, q: 0.7, g: 0.3, shape: (u) => Math.sin(Math.PI * u) ** 1.5 }); return done(o, 0.85, 0.3); },
  timing_good: () => { const o = buf(0.4); md(o, 0, [[930, 0.5, 0.07]]); bell(o, 0, mtof(D + 14), 0.4, 0.3); return done(o, 0.7); },
  timing_perfect: () => { const o = buf(0.9); md(o, 0, [[930, 0.6, 0.07]]); bell(o, 0, mtof(D + 14), 0.45, 0.6); bell(o, 0.035, mtof(D + 21), 0.4, 0.8); nz(o, 0, 0.3, { type: 'hp', f0: 7000, g: 0.2, d: 0.05 }); return done(o, 0.75, 0.2); },
  timing_miss: () => { const o = buf(0.25); md(o, 0, [[260, 0.8, 0.07], [540, 0.2, 0.04]]); nz(o, 0, 0.05, { type: 'lp', f0: 800, g: 0.5, d: 0.012 }); return done(o, 0.5); },
  guard: () => { const o = buf(0.4); md(o, 0, [[330, 0.8, 0.12], [704, 0.4, 0.08], [1310, 0.2, 0.05]]); nz(o, 0, 0.1, { type: 'lp', f0: 1600, g: 0.7, d: 0.014 }); return done(o, 0.75); },
  // 歇：呼一口气，茶杯放下，一个低低的音
  rest: () => { const o = buf(1.7); nz(o, 0, 0.9, { f0: 900, f1: 480, q: 0.7, g: 0.4, shape: (u) => Math.sin(Math.PI * Math.pow(u, 0.6)) }); chord(o, 0.3, 'harp', [D - 12, D - 5, D + 2], 0.5, 0.09, 0); return done(o, 0.65, 0.4); },
  leisure: () => { const o = buf(0.9); md(o, 0, [[610, 0.4, 0.08]]); bell(o, 0.02, mtof(D + 9), 0.4, 0.7); return done(o, 0.65, 0.2); },
  tension: () => { const o = buf(0.5); tn(o, 0, 0.42, { f0: 180, f1: 330, h: [1, 0.6, 0.4, 0.3, 0.2], g: 0.45, shape: (u, t) => u * (0.6 + 0.4 * Math.sin(t * 190)) * Math.min(1, (1 - u) * 12) }); return done(o, 0.55); },
  heal: () => { const o = buf(1.8); [0, 4, 7, 12, 16].forEach((k, i) => put(o, i * 0.09, pluck('harp', D + k, 0), 0.5)); nz(o, 0, 1.2, { f0: 3500, f1: 6500, q: 0.6, g: 0.06, shape: (u) => Math.sin(Math.PI * u) }); return done(o, 0.7, 0.4); },
  buff: () => { const o = buf(1); [0, 7, 12].forEach((k, i) => put(o, i * 0.07, pluck('yangqin', D + k), 0.5)); return done(o, 0.7, 0.2); },
  debuff: () => { const o = buf(1); [7, 3, -2].forEach((k, i) => put(o, i * 0.09, pluck('sanxian', D - 12 + k), 0.6)); return done(o, 0.7, 0.2); },
  jiama_burn: () => { const o = buf(2.8); put(o, 0, world.burn(), 0.8); put(o, 0.35, dr('gong', 3).slice(0, N(2.4)), 0.4); [0, 2, 4, 7, 9, 12, 14, 16].forEach((k, i) => put(o, 0.5 + i * 0.045, pluck('zheng', D + k), 0.32)); return done(o, 0.85, 0.5); },
  // 合击：鼓点推上去，三弦+古筝齐奏风动机的大跳
  combo: () => { const o = buf(3); [0, 0.1, 0.2, 0.28].forEach((t, i) => put(o, t, dr('tanggu', i + 1), 0.35 + i * 0.12)); [[-5, 0.36], [0, 0.44], [2, 0.52]].forEach(([k, t]) => { put(o, t, pluck('sanxian', D + k - 12), 0.5); put(o, t, pluck('zheng', D + k), 0.4); }); chord(o, 0.64, 'zheng', [D - 12, D - 5, D + 4, D + 9, D + 21], 0.45, 0.01); put(o, 0.64, dr('bo', 2), 0.4); put(o, 0.64, dr('tanggu', 2), 0.8); return done(o, 0.9, 0.6); },
  tea_combo: () => { const o = buf(3.2); put(o, 0, world.pour().slice(0, N(1)), 0.35); [[-5, 0.5], [0, 0.85], [9, 1.2]].forEach(([k, t], i) => { chord(o, t, 'harp', [D + k - 12, D + k - 5, D + k], 0.4, 0.02, 0); bell(o, t, mtof(D + k + 12), 0.2 + i * 0.05, 1.4); }); return done(o, 0.75, 0.6); },
  turn: () => { const o = buf(0.3); md(o, 0, [[930, 0.5, 0.06], [1870, 0.15, 0.03]]); md(o, 0.07, [[1240, 0.4, 0.06]]); return done(o, 0.55); },
  encounter: () => { const o = buf(1.8); paperRub(o, 0, 0.35, 140, 0.7, 900, 3000); put(o, 0.18, dr('tanggu', 1), 0.8); put(o, 0.32, dr('tanggu', 2), 0.6); put(o, 0.42, dr('tanggu', 3), 1); put(o, 0.42, dr('bo', 1), 0.5); [57, 64, 69, 76].forEach((m, i) => put(o, 0.42 + i * 0.012, pluck('sanxian', m), 0.45)); return done(o, 0.9, 0.4); },
  flee: () => { const o = buf(0.8); for (let i = 0; i < 6; i++) put(o, i * 0.075, steps.step_paper(i), 0.8 - i * 0.1); nz(o, 0, 0.7, { f0: 900, f1: 2800, q: 1, g: 0.3, shape: (u) => Math.sin(Math.PI * u) }); return done(o, 0.65); },
  // 催：三下越来越近的「在吗」
  urge: () => { const o = buf(0.75); for (let i = 0; i < 3; i++) { const t = i * 0.15 - i * i * 0.012; md(o, t, [[1174 * (1 + i * 0.06), 0.4 + i * 0.12, 0.09], [1244 * (1 + i * 0.06), 0.35 + i * 0.1, 0.08]]); nz(o, t, 0.04, { f0: 3000, g: 0.4, d: 0.005 }); } return done(o, 0.7); },
  boss_in: () => { const o = buf(3.4); put(o, 0, dr('gong', 2).slice(0, N(3.3)), 0.8); put(o, 0, dr('boom', 2), 0.7); nz(o, 0, 1.6, { type: 'lp', f0: 300, f1: 1800, g: 0.3, shape: (u) => u ** 2 * (1 - u) * 4 }); return done(o, 0.9, 0.8); },
  silence: () => { const o = buf(1.4); nz(o, 0, 0.9, { type: 'lp', f0: 6000, f1: 120, g: 0.7, shape: (u) => (1 - u) ** 0.6 }); tn(o, 0.85, 0.5, { f0: 60, f1: 45, g: 0.5, d: 0.12 }); return done(o, 0.6, 0.2); },
  rhythm_hit: () => { const o = buf(0.25); put(o, 0, DRUMS.tap(2), 0.7); md(o, 0, [[1240, 0.4, 0.06]]); return done(o, 0.6); },
  rhythm_perfect: () => { const o = buf(0.5); put(o, 0, DRUMS.slap(2), 0.5); bell(o, 0, mtof(D + 14), 0.35, 0.35); return done(o, 0.65); },
  rhythm_miss: () => { const o = buf(0.2); const s = pluck('nylon', 45, 0).slice(0, N(0.08)); put(o, 0, s, 0.8); nz(o, 0, 0.05, { f0: 700, g: 0.4, d: 0.01 }); return done(o, 0.45); },
};

// ─────────── 剧情道具（剧本点名要的） ───────────
const at = (sec, parts) => { const o = buf(sec); for (const [t, b, g = 1] of parts) put(o, t, b, g); return o; };
const strumAt = (o, t, notes, g, gap = 0.014) => { notes.forEach((m, i) => put(o, t + i * gap, pluck('steel', m, 1), g)); return o; };
const tail = (b, s, f = 0.3) => fadeEdges(b.slice(0, N(s)), SR, 0.001, f);
const engine = (sec, v0, v1, g) => { const o = buf(sec); nz(o, 0, sec, { type: 'lp', f0: lerp(180, 420, v0), f1: lerp(180, 420, v1), g: 1, shape: (u) => lerp(v0, v1, u) }); tn(o, 0, sec, { f0: 46 + 40 * v0, f1: 46 + 40 * v1, h: [1, 0.7, 0.5, 0.35, 0.2, 0.1], g: 0.22, shape: (u) => lerp(v0, v1, u) }); nz(o, 0, sec, { f0: 1100, f1: 1600, q: 0.5, g: 0.22, shape: (u) => lerp(v0, v1, u) ** 2 }); return o; };
const props = {
  alarm_p0: () => { const o = buf(1.7); for (let i = 0; i < 3; i++) { const t = i * 0.46; for (const [d, f] of [[0, 622], [0.12, 740], [0.24, 622]]) tn(o, t + d, 0.11, { f0: f, h: [1, 0, 0.45, 0, 0.2, 0, 0.08], shape: (u) => Math.min(1, u * 16, (1 - u) * 9), g: 0.5 }); } return done(o, 0.7, 0.1); },
  beads_break: () => { const o = buf(2.8), r = makeRng(61); nz(o, 0, 0.04, { f0: 3200, g: 0.8, d: 0.006 }); for (let b = 0; b < 15; b++) { let t = 0.05 + r() * 0.16, gap = 0.16 + r() * 0.16, g = 0.5; const f = 1500 + r() * 900; while (t < 2.5 && g > 0.03) { md(o, t, [[f, g, 0.035], [f * 2.32, g * 0.4, 0.018]]); t += gap; gap *= 0.72 + r() * 0.12; g *= 0.68; if (gap < 0.018) break; } } nz(o, 0.5, 2, { f0: 1100, q: 1.3, g: 0.06, shape: (u) => 1 - u }); return done(o, 0.8, 0.4); },
  bell_small: () => tail(dr('pengling', 1), 2.8, 1.2),
  box_open: () => { const o = buf(0.9); md(o, 0, [[1700, 0.3, 0.03], [2900, 0.2, 0.02]]); for (let i = 0; i < 9; i++) md(o, 0.12 + i * 0.045, [[430 + i * 22, 0.12, 0.02], [980 + i * 30, 0.07, 0.015]]); nz(o, 0.1, 0.45, { f0: 700, f1: 1200, q: 1, g: 0.14, shape: (u) => Math.sin(Math.PI * u) }); md(o, 0.6, [[190, 0.5, 0.08], [410, 0.25, 0.05]]); return done(o, 0.7); },
  bump: () => { const o = buf(0.7); tn(o, 0, 0.3, { f0: 110, f1: 52, g: 1, d: 0.06 }); tn(o, 0.13, 0.25, { f0: 95, f1: 50, g: 0.7, d: 0.05 }); for (const t of [0.01, 0.14, 0.2]) md(o, t, [[740 + t * 900, 0.2, 0.05], [1890, 0.14, 0.04], [3100, 0.07, 0.03]]); return done(o); },
  car_leave: () => { const o = engine(3.2, 0.95, 0.04); md(o, 0, [[120, 0.6, 0.08], [300, 0.3, 0.05]]); return done(o, 0.65, 0.8); },
  car_quiet: () => { const o = buf(2.2); nz(o, 0, 1.8, { type: 'lp', f0: 520, f1: 170, g: 0.7, shape: (u) => Math.sin(Math.PI * Math.sqrt(u)) }); tn(o, 0, 1.6, { f0: 540, f1: 260, h: [1, 0.2], g: 0.05, shape: (u) => 1 - u }); grains(o, 0.2, 1.2, { n: 40, f: [900, 3000], g: 0.2, seed: 6 }); tn(o, 1.85, 0.3, { f0: 115, f1: 66, g: 0.8, d: 0.05 }); return done(o, 0.6, 0.1); },
  chapter: () => { const o = buf(4); put(o, 0, tail(dr('gong', 3), 3.9, 1.5), 0.5); [[-5, 0.35], [0, 0.55], [2, 0.75], [9, 1.02]].forEach(([k, t], i) => put(o, t, pluck('zheng', D + k - 12), 0.42 + i * 0.05)); return done(o, 0.8, 1); },
  coffee: () => { const o = buf(2); nz(o, 0, 1.3, { f0: 420, f1: 640, q: 1.2, g: 0.5, shape: (u, t) => Math.min(1, u * 9, (1 - u) * 9) * (0.7 + 0.3 * Math.sin(t * 330)) }); for (let i = 0; i < 26; i++) tn(o, 0.9 + i * 0.03, 0.04, { f0: 500 + (i * 97) % 420, f1: 950, g: 0.15, d: 0.01 }); md(o, 1.75, [[1250, 0.3, 0.12], [2700, 0.2, 0.08]]); return done(o, 0.6, 0.15); },
  // 颜色涨满：五声琶音往上开，最后落在大跳的那个 6 上
  color_bloom: () => { const o = buf(5); [-12, -5, 0, 2, 4, 7, 9, 12, 14, 16, 21].forEach((k, i) => { put(o, i * 0.12 + i * i * 0.006, pluck('harp', D + k), 0.42); if (i > 3) bell(o, i * 0.12 + i * i * 0.006 + 0.02, mtof(D + k + 12), 0.12, 1.4); }); nz(o, 0, 3.4, { f0: 1600, f1: 7000, q: 0.5, g: 0.1, shape: (u) => Math.sin(Math.PI * u) ** 2 }); return done(o, 0.75, 1.4); },
  dingfeng_on: () => { const o = buf(4); tn(o, 0, 3.9, { f0: 38, f1: 110, h: [1, 0.6, 0.4, 0.3, 0.2, 0.12], g: 0.6, shape: (u) => Math.min(1, u * 4, (1 - u) * 5) * (0.6 + 0.4 * u) }); tn(o, 0.4, 3.4, { f0: 880, f1: 1320, g: 0.08, shape: (u) => Math.sin(Math.PI * u), vib: 0.003, vr: 9 }); nz(o, 0, 3.2, { type: 'lp', f0: 2600, f1: 90, g: 0.6, shape: (u) => (1 - u) ** 0.8 }); md(o, 0, [[140, 0.6, 0.12], [330, 0.4, 0.08]]); return done(o, 0.75, 0.6); },
  dingfeng_off: () => { const o = buf(3); md(o, 0, [[180, 0.8, 0.12], [420, 0.4, 0.07]]); tn(o, 0.05, 2.6, { f0: 110, f1: 22, h: [1, 0.6, 0.4, 0.3, 0.2, 0.12], g: 0.6, shape: (u) => (1 - u) ** 1.3 }); return done(o, 0.7, 0.4); },
  dip: () => { const o = buf(1.2), r = makeRng(71); nz(o, 0, 0.5, { type: 'lp', f0: 900, f1: 380, g: 0.9, a: 0.02, d: 0.13 }); for (let i = 0; i < 14; i++) { const f = 240 + r() * 480; tn(o, 0.05 + r() * 0.9, 0.08, { f0: f, f1: f * 1.8, g: 0.35 * r(), d: 0.018 }); } return done(o, 0.7, 0.15); },
  elevator: () => { const o = buf(2.4); md(o, 0, [[987.8, 0.5, 0.9], [2660, 0.14, 0.3]]); md(o, 0.32, [[784, 0.5, 1], [2110, 0.14, 0.3]]); nz(o, 0.9, 1.3, { f0: 380, f1: 620, q: 0.8, g: 0.35, shape: (u) => Math.min(1, u * 6, (1 - u) * 9) }); tn(o, 2.15, 0.2, { f0: 120, f1: 70, g: 0.5, d: 0.04 }); return done(o, 0.6, 0.1); },
  emote: () => { const o = buf(0.24); tn(o, 0, 0.13, { f0: 620, f1: 1080, g: 0.6, h: [1, 0.15], shape: (u) => Math.sin(Math.PI * u) ** 0.7 }); md(o, 0, [[930, 0.2, 0.04]]); return done(o, 0.5); },
  enter_key: () => { const o = buf(0.5); md(o, 0, [[190, 0.8, 0.05], [420, 0.5, 0.035], [1500, 0.35, 0.02]]); nz(o, 0, 0.05, { f0: 3200, g: 0.9, d: 0.006 }); put(o, 0.16, DRUMS.keyUp(2), 0.4); return done(o, 0.8); },
  // 绿灯：盲道提示音从慢变快
  green: () => { const o = buf(1.8); let t = 0; for (let i = 0; i < 3; i++, t += 0.24) md(o, t, [[1050, 0.35, 0.05]]); for (; t < 1.65; t += 0.095) md(o, t, [[1320, 0.5, 0.045], [2640, 0.12, 0.02]]); return done(o, 0.55, 0.1); },
  guitar_loop: () => { const o = buf(6.2), S = 60 / 88 / 2; [[43, 0], [67, 2], [62, 3], [59, 4], [62, 5], [67, 6], [62, 7], [42, 8], [66, 10], [62, 11], [57, 12], [62, 13], [66, 14], [62, 15]].forEach(([m, k]) => put(o, k * S, pluck('steel', m, 0), 0.5)); return done(o, 0.75, 0.8); },
  guitar_start: () => { const o = buf(3.6); for (const t of [0, 0.34]) { md(o, t, [[190, 0.5, 0.06], [420, 0.25, 0.04]]); } strumAt(o, 0.68, [43, 50, 55, 59, 62, 67], 0.4); strumAt(o, 1.36, [43, 50, 55, 59, 62, 67], 0.26); strumAt(o, 1.7, [67, 62, 59], 0.24, 0.01); return done(o, 0.8, 1); },
  hangup: () => { const o = buf(1.5); for (let i = 0; i < 3; i++) tn(o, i * 0.45, 0.22, { f0: 450, h: [1, 0.15, 0.08], g: 0.5, shape: (u) => Math.min(1, u * 30, (1 - u) * 30) }); filt(o, SR, [['hp', 350, 0.7], ['lp', 2800, 0.7]]); return done(o, 0.5, 0.05); },
  headphone_on: () => { const o = buf(1.2); nz(o, 0, 0.12, { type: 'lp', f0: 600, g: 0.8, a: 0.01, d: 0.03 }); tn(o, 0.24, 0.12, { f0: 660, g: 0.3, shape: (u) => Math.sin(Math.PI * u) }); tn(o, 0.38, 0.2, { f0: 440, g: 0.35, shape: (u) => Math.sin(Math.PI * u) }); nz(o, 0.4, 0.8, { type: 'lp', f0: 5000, f1: 90, g: 0.35, shape: (u) => (1 - u) ** 0.7 }); return done(o, 0.6, 0.15); },
  headphone_off: () => { const o = buf(1.5); nz(o, 0, 0.12, { type: 'lp', f0: 900, g: 0.8, a: 0.006, d: 0.03 }); nz(o, 0.08, 1.3, { type: 'lp', f0: 120, f1: 7000, g: 0.4, shape: (u) => Math.sin(Math.PI * u) * u }); return done(o, 0.6, 0.3); },
  kickstand: () => { const o = buf(0.5); md(o, 0, [[620, 0.4, 0.07], [1480, 0.35, 0.09], [2710, 0.25, 0.07]]); md(o, 0.13, [[310, 0.6, 0.06], [980, 0.3, 0.05]]); nz(o, 0.13, 0.08, { f0: 1500, g: 0.4, d: 0.012 }); return done(o, 0.7); },
  match: () => { const o = buf(1.5); nz(o, 0, 0.14, { f0: 3200, f1: 4800, q: 1, g: 0.6, shape: (u) => u }); nz(o, 0.13, 0.7, { f0: 2800, f1: 900, q: 0.5, g: 1, a: 0.01, d: 0.13 }); grains(o, 0.2, 1.1, { n: 50, f: [1800, 7000], g: 0.35, len: [0.001, 0.004], seed: 14, dens: (u) => 1 - u }); return done(o, 0.75, 0.3); },
  nav_ding: () => { const o = buf(0.9); md(o, 0, [[880, 0.5, 0.35], [1762, 0.14, 0.15]]); md(o, 0.13, [[1318.5, 0.5, 0.5], [2640, 0.14, 0.2]]); return done(o, 0.65, 0.1); },
  // 异常工单终于「已签收」：提示音，落在主音，长长地响完
  order_done: () => { const o = buf(3.2); [[7, 0, 0.5], [9, 0.16, 0.5], [12, 0.34, 0.8]].forEach(([k, t, g]) => bell(o, t, mtof(D + k), g, 1.7)); put(o, 0.34, pluck('piano', D - 12, 0), 0.5); return done(o, 0.75, 0.9); },
  paper_big: () => { const o = buf(1.5); nz(o, 0, 1.1, { f0: 320, f1: 1100, q: 0.7, g: 0.7, shape: (u) => Math.sin(Math.PI * u) ** 1.2 }); paperRub(o, 0.05, 0.6, 201, 0.8, 700, 2400); paperRub(o, 0.5, 0.6, 203, 0.9, 900, 3000); tn(o, 0.95, 0.3, { f0: 100, f1: 50, g: 0.8, d: 0.07 }); return done(o, 0.8, 0.2); },
  paper_huge: () => { const o = buf(3.4); nz(o, 0, 2.8, { f0: 150, f1: 700, q: 0.7, g: 1, shape: (u) => Math.sin(Math.PI * u) ** 1.2 }); for (let i = 0; i < 6; i++) paperRub(o, 0.1 + i * 0.4, 0.75, 210 + i, 0.5 + i * 0.06, 500 + i * 60, 2000 + i * 200); tn(o, 2.2, 1, { f0: 82, f1: 34, g: 1, d: 0.25 }); return done(o, 0.85, 0.5); },
  pat: () => { const o = buf(0.4); nz(o, 0, 0.14, { type: 'lp', f0: 1500, f1: 500, g: 1, d: 0.022 }); tn(o, 0, 0.14, { f0: 170, f1: 95, g: 0.6, d: 0.03 }); nz(o, 0.01, 0.1, { f0: 2600, g: 0.25, d: 0.02 }); return done(o, 0.7); },
  phone_desk: () => { const o = buf(1.9); for (const t of [0, 0.95]) for (let i = 0; i < 10; i++) md(o, t + i * 0.045, [[1420, 0.3 * (i % 2 ? 0.8 : 1), 0.09], [1810, 0.22, 0.08], [3650, 0.08, 0.04]]); return done(o, 0.55, 0.2); },
  phone_dial: () => { const o = buf(3), K = [[697, 1336], [770, 1209], [852, 1477]]; K.forEach(([a, b], i) => { for (const f of [a, b]) tn(o, i * 0.14, 0.09, { f0: f, g: 0.25, shape: (u) => Math.min(1, u * 20, (1 - u) * 20) }); }); for (const t of [0.8, 2.1]) tn(o, t, 0.8, { f0: 450, h: [1, 0.12], g: 0.35, shape: (u) => Math.min(1, u * 40, (1 - u) * 40) }); filt(o, SR, [['hp', 320, 0.7], ['lp', 3000, 0.7]]); return done(o, 0.5, 0.05); },
  phone_off: () => { const o = buf(1.2); [12, 9, 5, 0].forEach((k, i) => md(o, i * 0.13, [[mtof(D + k), 0.4, 0.3], [mtof(D + k) * 2, 0.08, 0.12]])); return done(o, 0.5, 0.2); },
  phone_old: () => { const o = buf(2.2), S = [9, 7, 4, 7, 9, 12, 9, 0, 9, 7, 4, 2]; S.forEach((k, i) => tn(o, i * 0.16, 0.13, { f0: mtof(D + k), h: [1, 0, 0.33, 0, 0.2, 0, 0.14], g: 0.4, shape: (u) => Math.min(1, u * 25, (1 - u) * 8) })); filt(o, SR, [['hp', 500, 0.7], ['lp', 4000, 0.7]]); return done(o, 0.45, 0.1); },
  plane_ding: () => { const o = buf(2.4); md(o, 0, [[587.3, 0.6, 1.6], [1176, 0.12, 0.7]]); md(o, 0.6, [[466.2, 0.6, 1.8], [933, 0.12, 0.7]]); return done(o, 0.6, 0.6); },
  record_scratch: () => { const o = buf(0.9); for (const [t, d, a, b] of [[0, 0.16, 500, 2600], [0.17, 0.2, 2800, 420], [0.4, 0.34, 1500, 160]]) { nz(o, t, d, { f0: a, f1: b, q: 2.4, g: 1, shape: (u) => Math.sin(Math.PI * u) ** 0.5 }); tn(o, t, d, { f0: a * 0.35, f1: b * 0.35, h: [1, 0.6, 0.4, 0.3], g: 0.2, shape: (u) => Math.sin(Math.PI * u) }); } return done(o, 0.75, 0.05); },
  run: () => { const o = buf(1.5); for (let i = 0; i < 8; i++) put(o, i * 0.165, i % 2 ? steps.step_water(i) : steps.step_dirt(i), 0.8); return done(o, 0.7, 0.1); },
  // 海打开：很远的低吼一路推近，再向两边让开
  sea_open: () => { const o = buf(7); nz(o, 0, 7, { type: 'lp', f0: 120, f1: 900, g: 1, shape: (u) => Math.sin(Math.PI * Math.pow(u, 1.3)) ** 1.3 }); nz(o, 1.2, 5.6, { f0: 900, f1: 3000, q: 0.5, g: 0.4, shape: (u) => Math.sin(Math.PI * u) ** 1.6, seed: 9 }); tn(o, 0, 6, { f0: 36, f1: 52, g: 0.6, shape: (u) => Math.sin(Math.PI * u) }); const r = makeRng(83); for (let i = 0; i < 40; i++) { const f = 300 + r() * 800; tn(o, 2.5 + r() * 4, 0.08, { f0: f, f1: f * 1.8, g: 0.14 * r(), d: 0.018 }); } return done(o, 0.85, 1); },
  water_far: () => { const o = buf(4.5); nz(o, 0, 4.5, { type: 'lp', f0: 160, f1: 420, g: 1, shape: (u) => Math.sin(Math.PI * u) ** 1.2 }); nz(o, 0.4, 3.8, { f0: 800, f1: 1300, q: 0.5, g: 0.14, shape: (u) => Math.sin(Math.PI * u) ** 2 }); return done(o, 0.6, 0.8); },
  shuffle: () => { const o = buf(0.9); for (let i = 0; i < 18; i++) nz(o, i * 0.026 + (i > 9 ? 0.12 : 0), 0.03, { f0: 2200 + (i % 4) * 350, q: 1, g: 0.6, d: 0.006, seed: i + 1 }); nz(o, 0.68, 0.08, { type: 'lp', f0: 1500, g: 0.9, d: 0.014 }); return done(o, 0.65); },
  sit_soft: () => { const o = buf(0.7); nz(o, 0, 0.35, { f0: 1500, f1: 700, q: 0.6, g: 0.4, shape: (u) => Math.sin(Math.PI * u) }); nz(o, 0.18, 0.2, { type: 'lp', f0: 260, g: 1, a: 0.012, d: 0.04 }); return done(o, 0.5, 0.05); },
  sneeze_big: () => { const o = buf(1.7); nz(o, 0, 0.5, { f0: 1500, f1: 2600, q: 1.4, g: 0.3, shape: (u) => u * u }); voice(o, 0.02, 0.45, { f: (u) => 190 + 90 * u, F: () => [[650, 4, 1], [1200, 5, 0.6]], amp: (u) => u * u * 0.4, breath: 0.6 }); nz(o, 0.55, 0.5, { f0: 3800, f1: 1100, q: 0.5, g: 1.3, a: 0.004, d: 0.085 }); voice(o, 0.55, 0.42, { f: (u) => 340 - 170 * u, F: (u) => [[600 - 200 * u, 4, 1], [1700 - 700 * u, 5, 0.7]], amp: (u) => (1 - u) ** 1.2, breath: 0.5, g: 1.2 }); return done(o, 0.9, 0.3); },
  stomach: () => { const o = buf(1.6), r = makeRng(91); let t = 0; while (t < 1.3) { const f = 85 + r() * 90; tn(o, t, 0.12, { f0: f, f1: f * (0.7 + r() * 0.9), h: [1, 0.5, 0.3, 0.2], g: 0.35 + r() * 0.4, shape: (u) => Math.sin(Math.PI * u) }); t += 0.05 + r() * 0.05; } filt(o, SR, [['lp', 700, 1.4]]); return done(o, 0.65, 0.1); },
  switch: () => { const o = buf(0.5); md(o, 0, [[260, 0.9, 0.08], [710, 0.5, 0.05], [1900, 0.25, 0.03]]); nz(o, 0, 0.06, { f0: 2200, g: 0.8, d: 0.008 }); tn(o, 0, 0.3, { f0: 90, f1: 55, g: 0.7, d: 0.05 }); return done(o, 0.8); },
  voice_play: () => { const o = buf(0.4); tn(o, 0, 0.09, { f0: 780, g: 0.4, shape: (u) => Math.sin(Math.PI * u) }); nz(o, 0.1, 0.28, { f0: 1400, q: 0.6, g: 0.1, shape: (u) => 1 - u }); return done(o, 0.45, 0.05); },
  wind_huge: () => { const o = buf(5); nz(o, 0, 5, { f0: 180, f1: 900, q: 0.8, g: 1, shape: (u) => Math.pow(Math.sin(Math.PI * Math.pow(u, 0.7)), 1.3) }); nz(o, 0.2, 4.4, { f0: 700, f1: 2100, q: 5, g: 0.4, shape: (u, t) => Math.sin(Math.PI * u) ** 1.5 * (0.7 + 0.3 * Math.sin(t * 5)), seed: 5 }); nz(o, 0, 4.6, { type: 'lp', f0: 110, f1: 170, g: 1, shape: (u) => Math.sin(Math.PI * u), seed: 11 }); return done(o, 0.9, 1); },
  wood: (v) => { const o = buf(0.3), f = 330 + v * 40; md(o, 0, [[f, 0.8, 0.09], [f * 2.4, 0.4, 0.05], [f * 4.3, 0.15, 0.03]]); nz(o, 0, 0.04, { f0: 1700, g: 0.4, d: 0.005 }); return done(o, 0.7); },
  dong: () => { const o = buf(0.7); put(o, 0, dr('dum', 1), 1); return done(o); }, da: () => { const o = buf(0.3); put(o, 0, dr('slap', 2), 1); put(o, 0, dr('tangguRim', 1).slice(0, N(0.2)), 0.35); return done(o); },
  rooster: () => { const o = buf(2.2), S = [[0, 0.16, 520, 640], [0.22, 0.14, 640, 700], [0.42, 0.34, 720, 900], [0.82, 1.1, 880, 480]]; for (const [t, d, a, b] of S) voice(o, t, d, { f: (u) => lerp(a, b, u), F: () => [[1100, 3, 1], [2300, 4, 0.8], [3400, 5, 0.3]], amp: (u) => Math.min(1, u * 14, (1 - u) * 5) * (0.75 + 0.25 * Math.sin(u * d * 170)), k: 0.5, breath: 0.15 }); return done(o, 0.6, 0.2); },
  dog: () => { const o = buf(0.9); for (const t of [0, 0.32]) voice(o, t, 0.15, { f: (u) => 330 - 130 * u, F: () => [[620, 3, 1], [1350, 4, 0.6]], amp: (u) => Math.sin(Math.PI * u) ** 0.6, k: 0.6, breath: 0.35, seed: 3 }); return done(o, 0.6); },
  rope_creak: () => { const o = buf(1.6); let ph = 0; const r = makeRng(5); for (let i = 0; i < N(1.4); i++) { const u = i / N(1.4); ph += (24 + 22 * Math.sin(u * 5) + r() * 2) / SR; if (ph > 1) { ph -= 1; md(o, i / SR, [[480 + 120 * u, 0.2 * Math.sin(Math.PI * u), 0.02], [1130, 0.08 * Math.sin(Math.PI * u), 0.012]]); } } return done(o, 0.4, 0.2); },
};

const R = (fn, vars, vol, rev = 0.08, space) => ({ fn, vars, vol, rev, space });
const V = { ui_move: -20, ui_ok: -14, ui_back: -16, ui_open: -15, ui_close: -16, ui_error: -15, ui_choice: -15, text: -25, toast: -15, coin: -17, item: -12, levelup: -11, save: -11, quest: -12, ticket: -12, receipt: -8, phone_ding: -14, phone_ding2: -17, phone_buzz: -15, phone_send: -17, phone_ring: -15, alarm: -13 };
export const SFX = {
  page: R(page, 3, -13), stamp: R(stamp, 1, -8, 0.1), seal: R(seal, 1, -10), envelope: R(envelope, 1, -12), abacus: R(abacus, 4, -14), write: R(write, 4, -17),
  ...Object.fromEntries(Object.entries(ui).map(([k, f]) => [k, R(f, k === 'text' ? 4 : 1, V[k] ?? -14, ['receipt', 'levelup', 'quest', 'item'].includes(k) ? 0.3 : 0.06, k === 'receipt' ? 'hall' : undefined)])),
  ...Object.fromEntries(Object.entries(steps).map(([k, f]) => [k, R(f, 4, k === 'step_carpet' ? -24 : -19, 0.05)])),
  ...Object.fromEntries(Object.entries(world).map(([k, f]) => [k, R(f, { cranes: 2, cat_meow: 4, bird: 6, drip: 4, keyboard: 5, keyboard_burst: 3, gust: 3, print_rub: 3, bell_wind: 3 }[k] || 1, { cranes: -20, bird: -22, drip: -19, cat_purr: -15, keyboard: -18, keyboard_burst: -16, fry: -17, pour: -15, gust: -12, plane: -14, bell_bike: -17, bell_door: -17, bell_temple: -12, sip: -17, camera: -15, mouse: -20, crowd_laugh: -18, stone_crack: -8, burn: -12 }[k] ?? -14, 0.12)])),
  ...Object.fromEntries(Object.entries(props).map(([k, f]) => [k, R(f, k === 'wood' ? 3 : 1, { chapter: -9, color_bloom: -8, order_done: -9, sea_open: -7, wind_huge: -7, sneeze_big: -8, paper_huge: -8, dingfeng_on: -10, da: -9, dong: -9, emote: -19, elevator: -18, green: -18, hangup: -20, phone_dial: -20, phone_old: -22, phone_desk: -20, voice_play: -20, alarm_p0: -16, water_far: -15, plane_ding: -17, phone_off: -18, nav_ding: -16, rooster: -18, dog: -18, rope_creak: -18, sit_soft: -15, guitar_loop: -12, guitar_start: -10 }[k] ?? -13, { chapter: 0.35, color_bloom: 0.35, order_done: 0.35, sea_open: 0.3, wind_huge: 0.25, sneeze_big: 0.3, guitar_loop: 0.2, guitar_start: 0.2, da: 0.12, dong: 0.12 }[k] ?? 0.08, { chapter: 'hall', color_bloom: 'hall', order_done: 'hall', sea_open: 'valley', wind_huge: 'valley', sneeze_big: 'hall' }[k])])),
  ...Object.fromEntries(Object.entries(battle).map(([k, f]) => [k, R(f, { hit_light: 3, hit_heavy: 2, cloth: 2, swing: 3, ink: 3, paper_tear: 2 }[k] || 1, { combo: -6, encounter: -8, boss_in: -7, jiama_burn: -8, overload: -8, hit_heavy: -8, wrench: -10, silence: -10, timing_miss: -16, turn: -19, tension: -17, rhythm_hit: -15, rhythm_perfect: -14, rhythm_miss: -16, leisure: -15, swing: -15, urge: -14 }[k] ?? -11, 0.14)])),
};
// 听感微调（dB）：按 400ms 窗的响度量过之后拉齐，太短的给一点补偿
const TWEAK = { text: 11, ui_move: 7, ui_back: 3, turn: 7, timing_miss: 7, timing_good: 4, timing_perfect: 2, rhythm_hit: 11, rhythm_perfect: 4, rhythm_miss: 2, guard: 5, tension: 3, urge: 7, hit_light: 3, hit_enemy: 3, hit_heavy: 3, wrench: 2, badge: 4, cloth: 3, swing: 2, door_open: 3, keyboard: 6, keyboard_burst: 3, mouse: 5, camera: 5, step_stone: 6, step_wood: 5, step_dirt: 5, step_grass: 2, step_carpet: 4, abacus: 3, alarm: -7, ebike_start: -4, boss_in: -1, fry: 2 };
for (const [k, v] of Object.entries(TWEAK)) SFX[k].vol += v;
