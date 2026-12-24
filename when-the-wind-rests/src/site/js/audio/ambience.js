// 环境声：循环底噪（懒渲染的立体声 buffer）+ 随机事件（鸟、水滴、远处的铃）+ 会呼吸的风。
import { Biquad, clamp, filt, lerp, makeLoop, makeRng, noise, normalize2, wavetable } from './dsp.js';

const S24 = 24000, S32 = 32000;
const pair = (n, rng) => [noise(n, rng), noise(n, rng)];
/** 噪声做旧成近似粉噪 */
const pink = (b) => { let a = 0, c = 0, d = 0; for (let i = 0; i < b.length; i++) { const w = b[i]; a = 0.997 * a + w * 0.0555; c = 0.963 * c + w * 0.2965; d = 0.57 * d + w * 1.0527; b[i] = (a + c + d + w * 0.1848) * 0.3; } return b; };
const loop2 = (L, R, sr, xf, p = 0.7) => normalize2(makeLoop(L, sr, xf), makeLoop(R, sr, xf), p);

/** 远处的人声：十几个听不清词的嗓子，按音节开合共振峰 */
function* babble(sec, nV, seed, { lo = 0.5, lp = 1700, loud = 0.5 } = {}) {
  const sr = 16000, n = Math.floor((sec + 1) * sr), L = new Float32Array(n), R = new Float32Array(n), rng = makeRng(seed), tab = wavetable(Array.from({ length: 24 }, (_, i) => Math.pow(i + 1, -1.15)));
  const VOW = [[730, 1190], [300, 2200], [570, 900], [440, 1020], [530, 1840], [390, 1990], [640, 1500]];
  for (let v = 0; v < nV; v++) {
    const base = rng() < 0.5 ? 105 + rng() * 40 : 185 + rng() * 70, pan = rng(), g = lo + rng() * loud, f1 = new Biquad('bp', 500, 4, sr), f2 = new Biquad('bp', 1500, 6, sr);
    let i = Math.floor(rng() * sr * 2), ph = 0, a = 0, F = VOW[0], cur = [500, 1500];
    while (i < n) {
      const phrase = 3 + Math.floor(rng() * 9), dec = rng() * 0.18; // 一句话几个音节
      for (let k = 0; k < phrase && i < n; k++) {
        const d = Math.floor(sr * (0.1 + rng() * 0.13)), tone = [0, -0.18, 0.12, -0.1][Math.floor(rng() * 4)], f0 = base * (1.15 - dec * k / phrase + (rng() - 0.5) * 0.22); F = VOW[Math.floor(rng() * VOW.length)];
        for (let j = 0; j < d && i < n; j++, i++) {
          const u = j / d; if ((j & 31) === 0) { cur[0] += (F[0] - cur[0]) * 0.12; cur[1] += (F[1] - cur[1]) * 0.12; f1.set('bp', cur[0], 4, sr); f2.set('bp', cur[1], 6, sr); }
          ph += f0 * (1 + tone * u) / sr; if (ph >= 1) ph -= 1; a += ((u < 0.75 ? 1 : 0.15) - a) * 0.006;
          const x = tab[(ph * 2048) | 0] + (rng() - 0.5) * 0.12, y = (f1.step(x) + f2.step(x) * 0.5) * a * g; L[i] += y * Math.sqrt(1 - pan); R[i] += y * Math.sqrt(pan);
        }
        if (k & 1) yield;
      }
      i += Math.floor(sr * (0.4 + rng() * 2.6)); a = 0;
    }
    yield;
  }
  for (const b of [L, R]) { filt(b, sr, [['lp', lp, 0.6], ['hp', 170, 0.6]]); yield; }
  return loop2(L, R, sr, 1);
}
/** 浪：每一道有自己的涨落，涨时亮、退时沙 */
function* waves(sec = 17) {
  const sr = S24, n = Math.floor((sec + 2) * sr), rng = makeRng(77), L = new Float32Array(n), R = new Float32Array(n), W = [];
  for (let t = -2; t < sec + 2;) { W.push([t, 1.3 + rng() * 0.9, 2.2 + rng() * 1.6, 0.5 + rng() * 0.5, rng() * 2 - 1]); t += 2.6 + rng() * 1.9; }
  for (let c = 0; c < 2; c++) {
    const o = c ? R : L, r = makeRng(91 + c), f = new Biquad('lp', 500, 0.6, sr), h = new Biquad('bp', 3200, 0.6, sr); let e = 0, br = 0;
    for (let i = 0; i < n; i++) {
      if ((i & 63) === 0) { const t = i / sr; e = 0.1; br = 0; for (const [t0, up, dn, g, p] of W) { const x = t - t0 - (c ? p : -p) * 0.12; if (x < 0 || x > up + dn * 2.6) continue; const a = x < up ? Math.pow(x / up, 2) : Math.exp(-(x - up) / dn * 1.6), w = g * (0.75 + 0.25 * (c ? p : -p)); e += a * w; if (x > up * 0.8) br += Math.exp(-(x - up * 0.8) / 0.9) * w * 0.5; } f.set('lp', 260 + 900 * clamp(e, 0, 1.2), 0.6, sr); }
      const x = r() * 2 - 1; o[i] = f.step(x) * e * 1.5 + h.step(x) * br * 0.35; if ((i & 16383) === 0) yield;
    }
  }
  return loop2(L, R, sr, 2);
}
/** 夏夜虫鸣：几只有脾气的蛐蛐 + 一片远远的 */
function* insects(sec = 13) {
  const sr = S32, n = Math.floor((sec + 1) * sr), L = new Float32Array(n), R = new Float32Array(n), rng = makeRng(15);
  for (let v = 0; v < 7; v++) {
    const f = 3400 + rng() * 2300, pr = 24 + rng() * 26, on = 0.25 + rng() * 0.5, per = on + 0.3 + rng() * 0.9, g = (v < 3 ? 0.4 : 0.16) * (0.6 + rng() * 0.5), p = rng(), off = rng() * per; let ph = 0;
    for (let i = 0; i < n; i++) { const t = i / sr, u = (t + off) % per; ph += f / sr; if (u < on) { const w = Math.sin(Math.PI * u / on) ** 0.5, tr = Math.max(0, Math.sin(2 * Math.PI * pr * t)) ** 1.5, y = Math.sin(2 * Math.PI * ph) * w * tr * g; L[i] += y * Math.sqrt(1 - p); R[i] += y * Math.sqrt(p); } if ((i & 32767) === 0) yield; }
  }
  const [a, b] = pair(n, rng); filt(a, sr, [['bp', 5200, 3]]); yield; filt(b, sr, [['bp', 4900, 3]]); for (let i = 0; i < n; i++) { const m = 0.6 + 0.4 * Math.sin(i / sr * 2.1); L[i] += a[i] * 0.05 * m; R[i] += b[i] * 0.05 * m; }
  return loop2(L, R, sr, 1);
}
function* rainBed(sec, dens, bright, seed = 5) {
  const sr = S32, n = Math.floor((sec + 1) * sr), rng = makeRng(seed), L = new Float32Array(n), R = new Float32Array(n), [a, b] = pair(n, rng);
  filt(a, sr, [['bp', 4200 * bright, 0.35], ['hp', 500, 0.6]]); yield; filt(b, sr, [['bp', 3900 * bright, 0.35], ['hp', 500, 0.6]]); yield;
  for (let i = 0; i < n; i++) { const m = 1 + 0.16 * Math.sin(i / sr * 0.9) + 0.1 * Math.sin(i / sr * 2.3); L[i] = a[i] * 0.3 * m; R[i] = b[i] * 0.3 * m; }
  const K = Math.floor(sec * dens);
  for (let k = 0; k < K; k++) { // 一粒粒打在瓦上、叶上、水面上
    const i0 = Math.floor(rng() * (n - 3000)), p = rng(), g = rng() ** 3 * 0.5, kind = rng(), f = kind < 0.3 ? 700 + rng() * 900 : 1800 + rng() * 3600, d = kind < 0.3 ? 0.012 : 0.003, m = Math.floor(d * 6 * sr); let ph = 0;
    for (let i = 0; i < m; i++) { const t = i / sr; ph += f * (1 + (kind < 0.3 ? t * 30 : 0)) / sr; const y = Math.sin(2 * Math.PI * ph) * Math.exp(-t / d) * g; L[i0 + i] += y * Math.sqrt(1 - p); R[i0 + i] += y * Math.sqrt(p); } if ((k & 127) === 0) yield;
  }
  return loop2(L, R, sr, 1);
}
function* windNoise() { const sr = S24, n = 11 * sr, rng = makeRng(3), [a, b] = pair(n, rng); pink(a); yield; pink(b); yield; return loop2(a, b, sr, 1.5, 0.8); }
function* under() { const sr = 16000, n = 15 * sr, rng = makeRng(8), [a, b] = pair(n, rng); for (const x of [a, b]) { filt(x, sr, [['lp', 210, 0.8], ['pk', 110, 1.2, 6], ['hp', 38, 0.7]]); yield; } for (let i = 0; i < n; i++) { const t = i / sr; a[i] *= 0.7 + 0.3 * Math.sin(t * 0.84); b[i] *= 0.7 + 0.3 * Math.sin(t * 0.84 + 1.3); } return loop2(a, b, sr, 2); }
function* office() { // 空调 + 日光灯
  const sr = S24, n = 9 * sr, rng = makeRng(4), [a, b] = pair(n, rng); for (const x of [a, b]) { filt(x, sr, [['lp', 520, 0.6], ['pk', 170, 1.4, 5], ['hp', 60, 0.7]]); yield; }
  for (let i = 0; i < n; i++) { const t = i / sr, h = 0.012 * Math.sin(2 * Math.PI * 100 * t) + 0.02 * Math.sin(2 * Math.PI * 200 * t) + 0.012 * Math.sin(2 * Math.PI * 400 * t) + 0.008 * Math.sin(2 * Math.PI * 1200 * t) * (1 + 0.3 * Math.sin(t * 40)) + 0.004 * Math.sin(2 * Math.PI * 3600 * t); a[i] = a[i] * 0.5 + h; b[i] = b[i] * 0.5 + h * 0.8; }
  return loop2(a, b, sr, 1);
}
function* hush(f, seed) { const sr = S24, n = 9 * sr, rng = makeRng(seed), [a, b] = pair(n, rng); for (const x of [a, b]) { filt(x, sr, [['lp', f, 0.5], ['hp', 70, 0.6]]); yield; } return loop2(a, b, sr, 1); }
function* stream() { const sr = S24, n = 12 * sr, rng = makeRng(21), L = new Float32Array(n), R = new Float32Array(n), [a, b] = pair(n, rng); filt(a, sr, [['bp', 1500, 0.5]]); filt(b, sr, [['bp', 1700, 0.5]]); yield; for (let i = 0; i < n; i++) { L[i] = a[i] * 0.16; R[i] = b[i] * 0.16; } for (let k = 0; k < 900; k++) { const i0 = Math.floor(rng() * (n - 1600)), f = 350 + rng() ** 2 * 1300, d = 0.008 + rng() * 0.014, p = rng(), g = rng() ** 2 * 0.3; let ph = 0; for (let i = 0; i < d * 5 * sr; i++) { const t = i / sr; ph += f * (1 + t * 12) / sr; const y = Math.sin(2 * Math.PI * ph) * Math.exp(-t / d) * Math.min(1, t * 700) * g; L[i0 + i] += y * (1 - p); R[i0 + i] += y * p; } if ((k & 63) === 0) yield; } return loop2(L, R, sr, 1); }

/** 炉火 */
function* fire() { const sr = S32, n = 11 * sr, rng = makeRng(31), L = new Float32Array(n), R = new Float32Array(n), [a, b] = pair(n, rng); filt(a, sr, [['lp', 260, 0.7], ['hp', 50, 0.7]]); filt(b, sr, [['lp', 260, 0.7], ['hp', 50, 0.7]]); yield; for (let i = 0; i < n; i++) { const m = 0.7 + 0.3 * Math.sin(i / sr * 5.1) * Math.sin(i / sr * 1.7); L[i] = a[i] * 0.5 * m; R[i] = b[i] * 0.5 * m; } for (let k = 0; k < 210; k++) { const i0 = Math.floor(rng() * (n - 900)), f = 900 + rng() * 4200, d = 0.0012 + rng() * 0.005, g = rng() ** 3 * 0.7, p = rng(); for (let i = 0; i < d * 6 * sr; i++) { const y = Math.sin(2 * Math.PI * f * i / sr) * Math.exp(-i / sr / d) * g * (0.4 + rng() * 0.6); L[i0 + i] += y * (1 - p); R[i0 + i] += y * p; } if ((k & 31) === 0) yield; } return loop2(L, R, sr, 1); }
/** 树叶：一阵一阵的沙沙 */
function* leaves() { const sr = S24, n = 14 * sr, rng = makeRng(37), P = pair(n, rng); for (const [c, x] of P.entries()) { filt(x, sr, [['bp', 3600, 0.5], ['hp', 1200, 0.6]]); yield; let e = 0, tg = 0.3; for (let i = 0; i < n; i++) { if (i % 6000 === 0) tg = 0.12 + rng() ** 2; e += (tg - e) * 0.00012; x[i] *= e * (0.8 + 0.2 * Math.sin(i / sr * 11 + c)); } yield; } return loop2(P[0], P[1], sr, 2); }
/** 深圳的路：远处车流，偶尔一辆近的滑过去 */
function* traffic() { const sr = S24, n = 17 * sr, rng = makeRng(41), P = pair(n, rng); for (const [c, x] of P.entries()) { const y = x.slice(); filt(x, sr, [['lp', 420, 0.6], ['hp', 55, 0.7]]); filt(y, sr, [['bp', 1050, 0.5]]); yield; for (let i = 0; i < n; i++) { const t = i / sr; let g = 0; for (const [t0, w] of [[3.5, 1.1], [8.2, 0.8], [12.6, 1.4]]) g += Math.exp(-(((t - t0 - (c ? 0.35 : -0.35)) / w) ** 2)); x[i] = x[i] * (0.8 + 0.5 * g) + y[i] * (0.04 + 0.16 * g); } yield; } return loop2(P[0], P[1], sr, 2); }
/** 无风的岸：几乎没有，只有水贴着石头 */
function* lap() { const sr = S24, n = 15 * sr, rng = makeRng(43), L = new Float32Array(n), R = new Float32Array(n); for (let k = 0; k < 34; k++) { const i0 = Math.floor(rng() * (n - 9000)), p = rng(), g = 0.2 + rng() * 0.5, f = 280 + rng() * 380; let ph = 0; for (let i = 0; i < 7000; i++) { const t = i / sr; ph += f * (1 + t * 3) / sr; const y = Math.sin(2 * Math.PI * ph) * Math.sin(Math.PI * i / 7000) ** 2 * Math.exp(-t * 9) * g; L[i0 + i] += y * (1 - p); R[i0 + i] += y * p; } if ((k & 7) === 0) yield; } const [a, b] = pair(n, rng); filt(a, sr, [['lp', 300, 0.5]]); filt(b, sr, [['lp', 300, 0.5]]); for (let i = 0; i < n; i++) { L[i] += a[i] * 0.05; R[i] += b[i] * 0.05; } return loop2(L, R, sr, 1); }

export const BEDS = {
  fire: { sr: S32, make: fire }, leaves: { sr: S24, make: leaves }, traffic: { sr: S24, make: traffic }, lap: { sr: S24, make: lap },
  crowd: { sr: 16000, make: () => babble(14, 13, 2) }, market: { sr: 16000, make: () => babble(14, 18, 6, { lp: 2600, lo: 0.6, loud: 0.8 }) },
  waves: { sr: S24, make: () => waves() }, insects: { sr: S32, make: () => insects() }, rain: { sr: S32, make: () => rainBed(11, 260, 1) }, drizzle: { sr: S32, make: () => rainBed(11, 70, 1.2, 9) },
  wind: { sr: S24, make: windNoise }, under: { sr: 16000, make: under }, office: { sr: S24, make: office }, hush: { sr: S24, make: () => hush(700, 12) }, snow: { sr: S24, make: () => hush(420, 14) }, stream: { sr: S24, make: stream },
};
/** loops: [底噪, dB]；wind: 风的基础量（再乘 setWind）；ev: [音效, 最短间隔, 最长, dB] */
export const AMB = {
  town: { loops: [['crowd', -27]], wind: 0.14, ev: [['bell_wind', 14, 34, -14], ['bird', 6, 16, -5], ['bell_bike', 20, 50, -12], ['crowd_laugh', 22, 55, -14]] },
  feast: { loops: [['insects', -40], ['crowd', -31]], wind: 0.05, ev: [['fry', 3, 9, -10], ['crowd_laugh', 5, 15, -10], ['cup', 4, 11, -14]] },
  town_night: { loops: [['insects', -37], ['crowd', -37]], wind: 0.12, ev: [['bell_wind', 18, 44, -15], ['cat_meow', 40, 90, -17]] },
  erhai: { loops: [['waves', -23]], wind: 0.25, ev: [['bird', 9, 26, -9]] },
  wind: { loops: [], wind: 0.7, ev: [] },
  wind_strong: { loops: [], wind: 1.25, ev: [['gust', 6, 15, -5]] },
  night: { loops: [['insects', -31]], wind: 0.1, ev: [] },
  birds: { loops: [], wind: 0.08, ev: [['bird', 1.5, 5, 0], ['bird', 3, 9, -6]] },
  mountain: { loops: [['stream', -36]], wind: 0.45, ev: [['bird', 8, 22, -8], ['bell_temple', 60, 140, -20]] },
  snow: { loops: [['snow', -40]], wind: 0.22, ev: [['drip', 14, 40, -10]] },
  rain: { loops: [['rain', -25]], wind: 0.1, ev: [['drip', 1.2, 4, -6]] },
  drizzle: { loops: [['drizzle', -29]], wind: 0.06, ev: [['drip', 1.5, 5, -6]] },
  office: { loops: [['office', -30]], wind: 0, ev: [['keyboard_burst', 5, 15, -13], ['mouse', 6, 20, -10], ['phone_buzz', 30, 80, -16]] },
  market: { loops: [['market', -25]], wind: 0.06, ev: [['coin', 9, 26, -10], ['fry', 14, 34, -8], ['crowd_laugh', 14, 36, -9], ['abacus', 12, 30, -10]] },
  village: { loops: [['crowd', -39]], wind: 0.16, ev: [['bird', 3, 10, -4], ['cloth', 14, 34, -16], ['drip', 5, 15, -8]] },
  underwater: { loops: [['under', -21]], wind: 0, ev: [['drip', 3, 9, -9]] },
  room: { loops: [['hush', -46]], wind: 0.05, ev: [['bell_wind', 25, 60, -20], ['bird', 16, 44, -16]] },
  hotel: { loops: [['hush', -41]], wind: 0, ev: [] },
  stream: { loops: [['stream', -29]], wind: 0.1, ev: [['bird', 6, 18, -6]] },
  paper: { loops: [['hush', -45]], wind: 0.35, ev: [['page', 9, 24, -14], ['paper_fly', 16, 40, -15]] },
  city: { loops: [['traffic', -28], ['crowd', -40]], wind: 0.03, ev: [['ebike_horn', 16, 45, -17], ['bell_bike', 20, 55, -18]] },
  rain_city: { loops: [['rain', -28], ['traffic', -34]], wind: 0.05, ev: [['drip', 1.5, 5, -8]] },
  office_hum: { loops: [['office', -32]], wind: 0, ev: [] },
  field: { loops: [], wind: 0.24, ev: [['bird', 3, 9, -6], ['bird', 7, 18, -11], ['cormorant', 40, 90, -20]] },
  field_night: { loops: [['insects', -28]], wind: 0.16, ev: [['dog', 40, 90, -22]] },
  fire: { loops: [['fire', -15]], wind: 0.12, ev: [] },
  forest: { loops: [['leaves', -37]], wind: 0.16, ev: [['bird', 2.5, 8, -4], ['bird', 6, 16, -10]] },
  forest_wind: { loops: [['leaves', -28]], wind: 0.6, ev: [['bird', 12, 30, -12]] },
  morning: { loops: [['crowd', -44]], wind: 0.08, ev: [['bird', 1.5, 6, -4], ['rooster', 16, 40, -13], ['bell_bike', 25, 60, -18]] },
  mountain_eve: { loops: [['insects', -42]], wind: 0.34, ev: [['bell_temple', 35, 90, -20], ['bird', 14, 34, -14]] },
  still: { loops: [['hush', -52]], wind: 0, ev: [] },
  still_harbor: { loops: [['lap', -33]], wind: 0, ev: [['rope_creak', 9, 24, -8]] },
  yard: { loops: [['crowd', -46]], wind: 0.1, ev: [['drip', 2.5, 8, -5], ['cloth', 9, 26, -17], ['bird', 6, 18, -9]] },
  yard_soft: { loops: [['insects', -44]], wind: 0.07, ev: [['drip', 4, 12, -8]] },
  birds_snow: { loops: [['snow', -44]], wind: 0.08, ev: [['bird', 3, 10, -5], ['drip', 4, 11, -7]] },
  plane: { loops: [['hush', -26]], wind: 0, ev: [] },
};

/** 一层环境声。风是活的：两条带通噪声，每隔几秒换一次力气 */
export class AmbLayer {
  constructor(id, host) {
    this.id = id; this.h = host; this.def = AMB[id]; const ctx = host.ctx; this.g = ctx.createGain(); this.g.gain.value = 0; this.g.connect(host.mx.amb); this.src = []; this.next = this.def.ev.map(([, a, b]) => ctx.currentTime + a * 0.4 + Math.random() * (b - a)); this.dead = false;
  }
  async start(fade) {
    const { ctx, bank } = this.h, need = this.def.loops.map(([b]) => b); if (this.def.wind) need.push('wind');
    await Promise.all(need.map((b) => bank.request({ key: 'a:' + b, sr: BEDS[b].sr, make: BEDS[b].make, job: ['bed', b] }, 1).done)); if (this.dead) return;
    const play = (b) => { const s = ctx.createBufferSource(); s.buffer = bank.buffer(ctx, bank.sync({ key: 'a:' + b, sr: BEDS[b].sr, make: BEDS[b].make, job: ['bed', b] })); s.loop = true; s.start(ctx.currentTime, Math.random() * s.buffer.duration); this.src.push(s); return s; };
    for (const [b, dbv] of this.def.loops) { const g = ctx.createGain(); g.gain.value = Math.pow(10, (dbv + 14) / 20); play(b).connect(g).connect(this.g); }
    if (this.def.wind) { // 低吼 + 哨音
      const s = play('wind'); this.w = [[260, 0.7, 1], [820, 2.6, 0.5]].map(([f, q, a]) => { const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; const g = ctx.createGain(); g.gain.value = 0; s.connect(b).connect(g).connect(this.g); return { b, g, f, a }; }); this.nextW = 0;
    }
    const t = ctx.currentTime; this.g.gain.setValueAtTime(0, t); this.g.gain.linearRampToValueAtTime(1, t + fade);
  }
  tick(t) {
    if (this.w && t > this.nextW) { const p = this.def.wind * this.h.wind, r = Math.random(); this.nextW = t + 1.4 + Math.random() * 2.6; const x = clamp(p * (0.45 + 1.1 * r * r), 0, 1.6), tc = 0.9 + Math.random() * 0.8; for (const w of this.w) { w.g.gain.setTargetAtTime(Math.pow(x, 1.15) * w.a * 0.85, t, tc); w.b.frequency.setTargetAtTime(w.f * lerp(0.75, 1.75, clamp(x, 0, 1.2)), t, tc * 1.2); } }
    this.def.ev.forEach(([id, a, b, v], i) => { if (t > this.next[i]) { this.next[i] = t + a + Math.random() * (b - a); if (this.w || this.src.length) this.h.sfx(id, { vol: Math.pow(10, v / 20), pan: Math.random() * 1.6 - 0.8, rate: 0.94 + Math.random() * 0.12, far: true, bus: 'amb' }); } });
  }
  stop(fade) { this.dead = true; const t = this.h.ctx.currentTime, p = this.g.gain; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(0, t + fade); setTimeout(() => { this.src.forEach((s) => { try { s.stop(); } catch {} }); this.g.disconnect(); }, fade * 1000 + 100); }
}
