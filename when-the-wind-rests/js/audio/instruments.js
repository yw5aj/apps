// 乐器库。四类：
//  pluck  拨弦/击弦/槌击：逐音高渲染一段会自然衰减的 buffer（模态合成）
//  sus    长音铺底：可循环的 buffer，起落由播放端的包络负责
//  phrase 独奏旋律（笛、葫芦丝、口琴、大提琴、哼鸣）：一口气一口气地整句渲染，
//         所以有真正的连音、滑音、颤音、气口，而不是一个个孤立的采样
//  drum   打击乐
import { Biquad, clamp, db, fadeEdges, filt, lerp, makeLoop, makeRng, modalInto, mtof, noise, normalize, normalize2, smooth, wavetable } from './dsp.js';

const SR = 44100;

// ───────────────────────── 拨弦 ─────────────────────────
/** 琴体共鸣：固定频率的几个峰，让不同音高有不同的"木头味" */
const bodyGain = (modes, f) => { let g = 1; for (const [fk, bw, a] of modes) { const x = (f - fk) / bw; g += a / (1 + x * x); } return g; };

/**
 * 弦：分音振幅由拨弦位置 p、亮度 bright 决定；衰减随频率变快；
 * 每根弦两个极化方向（略微失谐、长短不同）→ 自然的"先亮后暗、微微拍动"。
 */
function* string(midi, layer, P) {
  const f0 = mtof(midi), sr = P.sr || SR, hard = layer ? 1 : 0;
  const rng = makeRng(midi * 7 + layer * 131 + (P.seed || 0));
  const T0 = clamp(P.T0 * Math.pow(220 / f0, P.Tk ?? 0.5), 0.15, P.Tmax || 9);
  const dur = Math.min(P.dur || 4, T0 * 1.25 + 0.25), n = Math.floor(dur * sr), out = new Float32Array(n);
  const bright = lerp(P.bright[0], P.bright[1], hard), p = P.pos * (1 + (rng() - 0.5) * 0.12);
  const parts = [], strings = P.strings || [[0, 0.72, 1], [P.det ?? 0.8, 0.34, 1.9]];
  for (let h = 1; h < 70; h++) {
    const f = f0 * h * Math.sqrt(1 + (P.B || 0) * h * h);
    if (f > sr * 0.45 || f > bright * 5) break;
    let a = Math.sin(Math.PI * h * p) / Math.pow(h, P.tilt) * Math.exp(-Math.pow(f / bright, P.roll || 1.2)) * bodyGain(P.body, f);
    if (P.lowcut) a *= 1 / (1 + Math.pow(P.lowcut / f, 2));
    if (Math.abs(a) < 2e-5) continue;
    const t60 = 1 / (1 / T0 + Math.pow(f / 1000, P.dampK || 1.5) * P.damp);
    for (const [cents, g, tk] of strings) {
      const jit = (rng() - 0.5) * 0.3;
      parts.push([f * Math.pow(2, (cents + jit) / 1200), a * g, clamp(t60 * tk, 0.02, 14), rng() * 0.5]);
    }
  }
  yield* modalInto(out, sr, parts);
  normalize(out, 0.7);
  // 触弦瞬态：指甲/拨片的一点点噪声 + 琴箱"咚"
  if (P.nail) {
    const [fc, q, ms, g] = P.nail, m = Math.floor(ms * 0.001 * 6 * sr), b = noise(m, rng);
    new Biquad('bp', fc, q, sr).run(b);
    for (let i = 0; i < m; i++) out[i] += b[i] * g * (0.5 + 0.7 * hard) * Math.exp(-i / (ms * 0.001 * sr)) * Math.min(1, i / 20);
  }
  if (P.thump) yield* modalInto(out, sr, P.thump.map(([f, a, t]) => [f * (1 + (rng() - 0.5) * 0.04), a * (0.6 + 0.6 * hard), t]));
  if (P.drive) for (let i = 0; i < n; i++) out[i] = Math.tanh(out[i] * P.drive); // 琴鼓的皮膜本来就会压住过猛的瞬态
  if (P.post) filt(out, sr, P.post);
  yield;
  return fadeEdges(tailCut(normalize(out, 0.8), sr), sr, 0.0008, 0.12);
}

/** 尾巴低于 -62dB 就剪掉，省内存 */
function tailCut(b, sr) { let i = b.length - 1; while (i > sr * 0.3 && Math.abs(b[i]) < 0.0007) i--; return b.slice(0, Math.min(b.length, i + Math.floor(sr * 0.02))); }
const GTR_BODY = [[98, 22, 1.1], [196, 30, 1.5], [292, 40, 0.5], [398, 60, 0.9], [560, 90, 0.6], [910, 160, 0.4], [2400, 700, 0.35]];

export const STRINGS = {
  // 尼龙弦吉他：暖、短、圆
  nylon: { pos: 0.27, tilt: 1.25, bright: [1700, 3300], B: 0.00003, T0: 3.4, Tk: 0.45, Tmax: 5, damp: 0.75, dampK: 1.5, det: 0.7, body: GTR_BODY,
    nail: [1900, 0.8, 5, 0.22], thump: [[104, 0.1, 0.16], [205, 0.09, 0.12], [410, 0.04, 0.07]], dur: 4.2 , sr: 32000},
  // 钢弦民谣吉他：亮、长
  steel: { pos: 0.17, tilt: 1.02, bright: [2600, 5200], B: 0.00007, T0: 5.2, Tk: 0.5, Tmax: 8, damp: 0.24, dampK: 1.35, det: 1.1, body: GTR_BODY,
    nail: [3600, 0.7, 4, 0.3], thump: [[108, 0.07, 0.14], [214, 0.06, 0.1]], dur: 4.6 },
  // 龙头三弦：蟒皮琴鼓，中频鼻音重，短促有弹性
  sanxian: { pos: 0.11, tilt: 0.78, bright: [2300, 4200], B: 0.00006, T0: 1.35, Tk: 0.42, Tmax: 2.2, damp: 1.15, dampK: 1.1, det: 1.4, lowcut: 210,
    body: [[330, 80, 1.3], [700, 170, 2.2], [1250, 300, 1.8], [2600, 600, 0.9]],
    drive: 2.2, nail: [2900, 0.8, 3, 0.28], thump: [[232, 0.2, 0.09], [408, 0.14, 0.07], [610, 0.09, 0.05]], dur: 2 },
  // 古筝：钢弦 + 义甲 + 桐木面板，余音长
  zheng: { pos: 0.1, tilt: 0.95, bright: [3000, 6500], B: 0.00005, T0: 5, Tk: 0.5, Tmax: 7, damp: 0.3, dampK: 1.4, det: 0.9,
    body: [[180, 40, 0.8], [420, 90, 0.9], [820, 160, 0.7], [1700, 400, 0.6]],
    nail: [4200, 0.7, 3, 0.35], thump: [[190, 0.08, 0.12], [430, 0.05, 0.08]], dur: 4.4 },
  // 扬琴：每音三根弦，竹槌敲，晶亮
  yangqin: { pos: 0.13, tilt: 0.95, bright: [2800, 5600], B: 0.00012, T0: 3, Tk: 0.5, Tmax: 5, damp: 0.42, dampK: 1.3,
    strings: [[-2.2, 0.4, 1], [0.4, 0.4, 1.15], [2.6, 0.36, 0.9]], body: [[240, 60, 0.9], [560, 120, 0.7], [1500, 400, 0.6]],
    drive: 1.4, nail: [2600, 1, 3, 0.22], thump: [[320, 0.1, 0.05], [880, 0.07, 0.03]], dur: 3.4 },
  // 毡音钢琴：软槌，暗而近，听得见一点木头
  piano: { pos: 0.12, tilt: 1.05, bright: [900, 2300], roll: 0.95, B: 0.0004, T0: 6.5, Tk: 0.6, Tmax: 9, damp: 0.34, dampK: 1.25,
    strings: [[-0.5, 0.55, 0.45], [0.5, 0.4, 0.8], [0.1, 0.22, 1.7]], body: [[120, 60, 0.5], [260, 90, 0.5], [520, 150, 0.35]],
    nail: [420, 0.6, 9, 0.35], thump: [[86, 0.06, 0.1], [172, 0.05, 0.07]], dur: 5 , sr: 32000},
  // 竖琴 / 箜篌感：指腹拨弦，几乎没有触弦声
  harp: { pos: 0.42, tilt: 1.35, bright: [2000, 3900], B: 0.00002, T0: 4.4, Tk: 0.5, Tmax: 7, damp: 0.42, dampK: 1.4, det: 0.5,
    body: [[160, 50, 0.6], [330, 80, 0.6], [700, 200, 0.4]], nail: [900, 0.6, 5, 0.1], thump: [[150, 0.05, 0.1]], dur: 4.6 , sr: 32000},
  // 原声贝斯（指弹，圆）
  bass: { pos: 0.3, tilt: 1.15, bright: [420, 850], B: 0.00008, T0: 2.1, Tk: 0.35, Tmax: 3.6, damp: 1.3, dampK: 1.2, det: 0.5, body: [[80, 40, 0.6], [140, 60, 0.7], [420, 160, 0.4]],
    nail: [700, 0.6, 7, 0.16], thump: [[72, 0.07, 0.12]], dur: 3, sr: 32000 },
  // 电贝斯（战斗用，有颗粒）
  ebass: { pos: 0.16, tilt: 0.9, bright: [900, 1900], B: 0.0001, T0: 2.6, Tk: 0.3, Tmax: 4, damp: 0.9, dampK: 1.1, det: 0.6, body: [[90, 50, 0.4], [250, 120, 0.3], [800, 300, 0.4]],
    nail: [1700, 0.8, 4, 0.22], dur: 2.8, sr: 32000 },
};

// ───────────────────────── 槌击/铃 ─────────────────────────
/** 比例分音的体鸣乐器 */
function* bars(midi, layer, P) {
  const f0 = mtof(midi), sr = P.sr || SR, rng = makeRng(midi + 900), hard = layer ? 1.25 : 1;
  const T = P.T * Math.pow(523 / f0, P.Tk ?? 0.4), n = Math.floor(Math.min(P.dur, T * 1.3 + 0.2) * sr), out = new Float32Array(n), parts = [];
  for (const [r, a, t] of P.modes) {
    const amp = a * (r > 1.5 ? hard : 1);
    if (P.beat) { parts.push([f0 * r - P.beat * r ** 0.5, amp * 0.5, T * t, rng() * 6], [f0 * r + P.beat * r ** 0.5, amp * 0.5, T * t * 0.9, rng() * 6]); }
    else parts.push([f0 * r, amp, T * t]);
  }
  yield* modalInto(out, sr, parts);
  if (P.trem) for (let i = 0; i < n; i++) out[i] *= 1 - P.trem[1] * (0.5 - 0.5 * Math.cos(2 * Math.PI * P.trem[0] * i / sr));
  normalize(out, 0.75);
  if (P.click) {
    const [fc, ms, g] = P.click, m = Math.floor(ms * 0.006 * sr), b = noise(m, rng); new Biquad('bp', fc, 0.8, sr).run(b);
    for (let i = 0; i < m; i++) out[i] += b[i] * g * Math.exp(-i / (ms * 0.001 * sr)) * Math.min(1, i / 16);
  }
  return fadeEdges(normalize(out, 0.8), sr, P.att || 0.001, 0.15);
}
export const BARS = {
  vibes: { modes: [[1, 1, 1], [3.98, 0.22, 0.35], [10.1, 0.05, 0.1]], T: 3.6, dur: 4, trem: [4.6, 0.38], click: [1500, 3, 0.1] },
  musicbox: { modes: [[1, 1, 1], [2.01, 0.12, 0.5], [6.27, 0.24, 0.16], [11.8, 0.07, 0.06]], T: 2.2, dur: 3, click: [5200, 1.5, 0.12] },
  celesta: { modes: [[1, 1, 1], [2, 0.18, 0.7], [4.02, 0.14, 0.3], [9.2, 0.03, 0.08]], T: 2, dur: 2.8, click: [2600, 2, 0.08] },
  kalimba: { modes: [[1, 1, 1], [2.0, 0.1, 0.4], [5.6, 0.16, 0.12], [9.8, 0.05, 0.05]], T: 1.3, dur: 2, click: [900, 5, 0.25] },
  bowl: { modes: [[1, 1, 1], [2.74, 0.5, 0.7], [5.18, 0.22, 0.4], [8.1, 0.08, 0.22]], T: 7, dur: 8, beat: 0.45, att: 0.012 },
  crystal: { modes: [[1, 1, 1], [2.7, 0.12, 0.3], [5.3, 0.05, 0.12]], T: 3.4, dur: 4.4, beat: 0.3, att: 0.004 },
};

/** 电钢（FM） */
function* epiano(midi, layer, P = {}) {
  const f0 = mtof(midi), n = Math.floor(3.4 * SR), out = new Float32Array(n), I = layer ? 1.5 : 0.8;
  const w = 2 * Math.PI * f0 / SR, dec = 2.6 * Math.pow(262 / f0, 0.4);
  for (let i = 0; i < n; i++) {
    const t = i / SR, e = Math.exp(-t * 3 / dec), m = I * Math.exp(-t * 5) + 0.18;
    out[i] = e * (Math.sin(w * i + m * Math.sin(w * i)) + 0.12 * Math.exp(-t * 22) * Math.sin(w * 13.96 * i) * (f0 < 700 ? 1 : 0.3));
    if ((i & 8191) === 0) yield;
  }
  if (P.trem) for (let i = 0; i < n; i++) out[i] *= 1 - 0.22 * (0.5 - 0.5 * Math.cos(2 * Math.PI * 4.2 * i / SR));
  return fadeEdges(normalize(out, 0.8), SR, 0.002, 0.2);
}

/** 办公室合成器：干、窄、神经质的短音 */
function* blip(midi, layer) {
  const f0 = mtof(midi), n = Math.floor(0.42 * SR), out = new Float32Array(n), t = wavetable([1, 0.5, 0.36, 0.22, 0.2, 0.12, 0.1, 0.06]);
  let ph = 0; const lp = new Biquad('lp', 1200, 2, SR);
  for (let i = 0; i < n; i++) {
    ph += f0 / SR; if (ph >= 1) ph -= 1; const k = ph * 2048, j = k | 0;
    if ((i & 63) === 0) lp.set('lp', 500 + (layer ? 3200 : 1800) * Math.exp(-i / SR * 16), 1.8, SR);
    out[i] = lp.step(t[j] + (t[j + 1] - t[j]) * (k - j)) * Math.exp(-i / SR * 12);
  }
  yield;
  return fadeEdges(normalize(out, 0.8), SR, 0.002, 0.05);
}

// ───────────────────────── 长音铺底 ─────────────────────────
/** 多把声部的合奏：每把有自己的颤音、走音、声像。返回立体声循环 */
function* ensemble(midi, P) {
  const sr = P.sr || 32000, f0 = mtof(midi), rng = makeRng(midi * 13 + (P.seed || 1));
  const n = Math.floor((P.len + P.xf) * sr), L = new Float32Array(n), R = new Float32Array(n), H = [];
  for (let h = 1; h * f0 < Math.min(sr * 0.44, P.top); h++) H.push(P.harm(h, h * f0));
  const tab = wavetable(H, 2048, rng);
  for (let v = 0; v < P.voices; v++) {
    const pan = P.voices > 1 ? (v / (P.voices - 1)) * 2 - 1 : 0, gl = Math.cos((pan * P.width + 1) * Math.PI / 4), gr = Math.sin((pan * P.width + 1) * Math.PI / 4);
    const det = (rng() - 0.5) * 2 * P.det, vr = P.vibR * (0.88 + rng() * 0.24), vd = P.vib * (0.6 + rng() * 0.8), vp = rng() * 7;
    const ar = 0.15 + rng() * 0.5, ap = rng() * 7, dr = 0.1 + rng() * 0.25, dp = rng() * 7; let ph = rng();
    let inc = 0, am = 1;
    for (let i = 0; i < n; i++) {
      if ((i & 63) === 0) {
        const t = i / sr, c = det + vd * Math.sin(2 * Math.PI * vr * t + vp) + P.det * 0.5 * Math.sin(2 * Math.PI * dr * t + dp);
        inc = f0 * Math.pow(2, c / 1200) / sr; am = 1 + P.am * Math.sin(2 * Math.PI * ar * t + ap);
      }
      ph += inc; if (ph >= 1) ph -= 1;
      const k = ph * 2048, j = k | 0, y = (tab[j] + (tab[j + 1] - tab[j]) * (k - j)) * am;
      L[i] += y * gl; R[i] += y * gr;
      if ((i & 16383) === 0) yield;
    }
  }
  if (P.air) { const a = noise(n, rng), b = noise(n, rng); filt(a, sr, P.airF); filt(b, sr, P.airF); for (let i = 0; i < n; i++) { L[i] += a[i] * P.air; R[i] += b[i] * P.air; } }
  if (P.eq) { filt(L, sr, P.eq); yield; filt(R, sr, P.eq); yield; }
  const l = makeLoop(L, sr, P.xf), r = makeLoop(R, sr, P.xf);
  return normalize2(l, r, 0.8);
}
export const ENS = {
  strings: { voices: 6, width: 0.85, det: 5, vib: 9, vibR: 5.3, am: 0.12, top: 7000, len: 2.8, xf: 0.5, sr: 24000, harm: (h, f) => Math.pow(h, -1.05) / (1 + Math.pow(f / 2600, 2)),
    eq: [['pk', 280, 1, 2], ['pk', 900, 1.2, -2], ['pk', 1900, 1.2, 2], ['hp', 90, 0.7]], air: 0.012, airF: [['bp', 2600, 0.6]] },
  pad: { voices: 5, width: 1, det: 7, vib: 3, vibR: 0.6, am: 0.25, top: 3500, len: 4, xf: 0.8, sr: 24000, harm: (h, f) => Math.pow(h, -1.7) / (1 + Math.pow(f / 1100, 2)), eq: [['hp', 100, 0.7]] },
  glass: { voices: 4, width: 1, det: 3.5, vib: 2, vibR: 0.4, am: 0.55, top: 6000, len: 5, xf: 1, sr: 24000, harm: (h) => [1, 0.02, 0.22, 0, 0.09, 0, 0.03][h - 1] || 0, air: 0.01, airF: [['bp', 5000, 0.5]] },
  choir: { voices: 5, width: 0.9, det: 8, vib: 14, vibR: 5.1, am: 0.18, top: 4200, len: 3.6, xf: 0.7, sr: 24000,
    // 「呜」的共振峰直接写进谐波里
    harm: (h, f) => Math.pow(h, -1.1) * (0.15 + 1.6 / (1 + ((f - 370) / 110) ** 2) + 0.7 / (1 + ((f - 820) / 150) ** 2) + 0.16 / (1 + ((f - 2700) / 300) ** 2)), air: 0.02, airF: [['bp', 1500, 0.5]] },
  drone: { voices: 3, width: 0.6, det: 4, vib: 2, vibR: 0.3, am: 0.3, top: 1800, len: 5, xf: 1, sr: 16000, harm: (h, f) => Math.pow(h, -1.2) / (1 + (f / 500) ** 2) },
};

// ───────────────────────── 独奏乐句 ─────────────────────────
/**
 * notes: [{t,d,midi,vel, slide, grace:[midi..], tongue, vib, trill}] 时间从 0 起，秒
 * 控制量（音高/气压/亮度）每 32 采样算一次，波表按亮度在三张之间变形。
 */
function* solo(notes, P) {
  const sr = P.sr || 32000, CB = 32, last = notes[notes.length - 1], end = last.t + last.d;
  const n = Math.floor((end + P.rel * 5 + 0.05) * sr), out = new Float32Array(n), nc = Math.ceil(n / CB) + 2;
  const seed = notes.length * 31 + Math.round(notes[0].midi * 7 + end * 10), rng = makeRng(seed);
  const pit = new Float32Array(nc), amp = new Float32Array(nc), bri = new Float32Array(nc), chf = new Float32Array(nc);
  const dt = CB / sr;
  let cur = notes[0].midi - (P.scoop || 0) / 100, ni = -1, a = 0, vibPh = rng() * 6, vr = P.vibR, drift = 0, note = null, from = cur, br = 0;
  for (let i = 0; i < nc; i++) {
    const t = i * dt;
    while (ni + 1 < notes.length && t >= notes[ni + 1].t - (notes[ni + 1].slide ? 0.05 : 0)) {
      from = ni < 0 ? notes[0].midi - (P.scoop || 0) / 100 : cur; note = notes[++ni];
      if (note.tongue && ni > 0) from = note.midi - (P.scoop || 0) * 0.6 / 100;
    }
    const x = Math.max(0, t - note.t + (note.slide && ni ? 0.05 : 0));
    // 目标音高：装饰音 → 颤音符 → 正音
    let target = note.midi;
    const gl = note.grace ? note.grace.length : 0, gd = Math.min(0.075, note.d / (gl + 1.5));
    if (gl && x < gl * gd) target = note.grace[Math.floor(x / gd)];
    else if (note.trill && x > 0.08 && x < note.d - 0.1) target = note.midi + (Math.sin(2 * Math.PI * (6.2 + x) * x) > 0 ? note.trill : 0);
    const tau = note.slide && !gl ? P.slideT : (ni === 0 || note.tongue ? P.scoopT : P.legT);
    if (note.slide && !gl) { const s = smooth(x / (tau * 2.4)); cur = lerp(from, target, s); }
    else cur += (target - cur) * (1 - Math.exp(-dt / (gl && x < gl * gd ? 0.007 : tau)));
    // 揉/气颤：长音才有，慢慢长出来
    drift += (rng() - 0.5) * 0.02; drift *= 0.995;
    vr = P.vibR * (1 + drift * 0.6); vibPh += 2 * Math.PI * vr * dt;
    const vd = note.d > 0.42 ? smooth((x - P.vibDel) / 0.5) * (note.vib ? 1.7 : 1) * clamp(note.d, 0.4, 1.2) : 0, vs = Math.sin(vibPh);
    pit[i] = cur + (P.vibC * vd * vs + drift * 14) / 100;
    // 气压
    const rem = note.t + note.d - t, lastN = ni === notes.length - 1;
    let tgt = 0;
    if (rem > 0) {
      const u = clamp(x / Math.max(note.d, 0.01), 0, 1), swell = note.d > 0.6 ? 0.86 + 0.2 * Math.sin(Math.PI * Math.min(1, u * 1.15)) - 0.12 * u : 1 - 0.08 * u;
      tgt = note.vel * swell * (1 + P.vibA * vd * vs);
      if (ni > 0 && x < 0.03 && !note.slide) tgt *= note.tongue ? 0.25 : P.dip;   // 换指/吐音的小缺口
      if (!lastN && notes[ni + 1].tongue && rem < 0.035) tgt *= 0.3;
    }
    const k = tgt > a ? (ni === 0 || note.tongue ? P.att : 0.02) : (rem <= 0 ? P.rel : 0.016);
    a += (tgt - a) * (1 - Math.exp(-dt / k));
    amp[i] = a; br += (clamp(a * P.brK + (P.vibB || 0) * vd * vs, 0, 1) - br) * 0.2; bri[i] = br;
    chf[i] = (ni === 0 || note.tongue) ? Math.exp(-x / P.chiffT) * note.vel : (x < 0.05 ? 0.18 * note.vel : 0);
    if ((i & 1023) === 0) yield;
  }
  const tabs = P.tabs, voices = P.voices || [[0, 1, 0]];
  // 主音
  for (const [cents, g, lag] of voices) {
    let ph = rng(); const dmul = Math.pow(2, cents / 1200), off = Math.floor(lag * sr / CB); let wob = 0, wt = rng() * 9;
    for (let c = 0; c < nc - 1; c++) {
      const c0 = Math.max(0, c - off), i0 = c * CB; if (i0 >= n) break;
      wt += dt; wob = voices.length > 1 ? 4 * Math.sin(wt * 3.1 + cents) : 0;
      const f = mtof(pit[c0] + wob / 100) * dmul, inc = f / sr, a0 = amp[c0] * g, a1 = amp[Math.max(0, c + 1 - off)] * g;
      const b = bri[c0] * (tabs.length - 1), bi = Math.min(tabs.length - 2, b | 0), bf = b - bi, A = tabs[bi], B = tabs[bi + 1];
      const m = Math.min(CB, n - i0);
      for (let s = 0; s < m; s++) {
        ph += inc; if (ph >= 1) ph -= 1;
        const k = ph * 2048, j = k | 0, fr = k - j, ya = A[j] + (A[j + 1] - A[j]) * fr, yb = B[j] + (B[j + 1] - B[j]) * fr;
        out[i0 + s] += (ya + (yb - ya) * bf) * (a0 + (a1 - a0) * s / CB);
      }
      if ((c & 511) === 0) yield;
    }
  }
  if (P.formant) {
    // 高音区把第一、二共振峰抬到基频附近（女声本来就这么唱，否则高音会突然变虚）
    const mf = P.track ? mtof(notes.reduce((s, x) => s + x.midi * x.d, 0) / notes.reduce((s, x) => s + x.d, 0)) : 0;
    const dry = out.slice(), acc = new Float32Array(n); for (const [i, [f0, q, g]] of P.formant.entries()) { const f = i < 2 ? Math.max(f0, mf * (i + 1) * 1.03) : f0, b = dry.slice(); new Biquad('bp', f, q, sr).run(b); for (let i = 0; i < n; i++) acc[i] += b[i] * g; yield; } for (let i = 0; i < n; i++) out[i] = acc[i] + dry[i] * P.dry; }
  if (P.eq) { filt(out, sr, P.eq); yield; }
  // 气声：跟着音高走的窄带 + 一点宽带，起音时有"噗"
  const bp = new Biquad('bp', 800, 3, sr), hp = new Biquad('bp', P.airF || 4500, 0.5, sr), ch = new Biquad('bp', P.chiffF || 1800, 0.8, sr);
  for (let c = 0; c < nc - 1; c++) {
    const i0 = c * CB; if (i0 >= n) break;
    if ((c & 3) === 0) bp.set('bp', mtof(pit[c]) * P.noiseH, P.noiseQ, sr);
    const m = Math.min(CB, n - i0), a0 = amp[c], g1 = P.noise * a0, g2 = P.air * a0, g3 = P.chiff * chf[c];
    for (let s = 0; s < m; s++) { const x = rng() * 2 - 1; out[i0 + s] += bp.step(x) * g1 + hp.step(x) * g2 + ch.step(x) * g3; }
    if ((c & 1023) === 0) yield;
  }
  return fadeEdges(scale3(out, P.gain), sr, 0.002, 0.03);
}
const scale3 = (b, g) => { for (let i = 0; i < b.length; i++) b[i] *= g; return b; };
const T = (...l) => l.map((h) => wavetable(h));

const saw = (n, k, roll) => Array.from({ length: n }, (_, i) => Math.pow(i + 1, -k) / (1 + ((i + 1) / roll) ** 2));
let _solo = null;
/** 波表首次用到时才生成 */
export const SOLO = () => _solo || (_solo = {
  // 曲笛：清亮，有膜的一点沙
  dizi: { tabs: T([1, 0.2, 0.08, 0.03, 0.01], [1, 0.5, 0.26, 0.16, 0.09, 0.05, 0.02], [1, 0.72, 0.5, 0.36, 0.26, 0.18, 0.12, 0.08, 0.05]), brK: 0.95,
    att: 0.032, rel: 0.05, dip: 0.72, legT: 0.012, slideT: 0.085, scoop: 45, scoopT: 0.028, vibR: 5.1, vibC: 13, vibA: 0.13, vibB: 0.12, vibDel: 0.28,
    noise: 0.1, noiseH: 1, noiseQ: 4, air: 0.055, airF: 5200, chiff: 0.32, chiffT: 0.035, chiffF: 2600, eq: [['pk', 3400, 1.2, 3], ['lp', 9500, 0.7]], gain: 0.42 },
  // 箫：低、暗、气多。阿云的声音
  xiao: { tabs: T([1, 0.08, 0.03, 0.01], [1, 0.22, 0.14, 0.04, 0.02], [1, 0.38, 0.28, 0.12, 0.07, 0.04]), brK: 0.95,
    att: 0.06, rel: 0.09, dip: 0.8, legT: 0.016, slideT: 0.12, scoop: 60, scoopT: 0.045, vibR: 4.6, vibC: 16, vibA: 0.16, vibB: 0.12, vibDel: 0.35,
    noise: 0.2, noiseH: 1, noiseQ: 3, air: 0.06, airF: 3600, chiff: 0.26, chiffT: 0.06, chiffF: 1500, eq: [['lp', 7000, 0.7]], gain: 0.5 },
  // 葫芦丝：簧片，柔、鼻、滑
  hulusi: { tabs: T([1, 0.05, 0.26, 0.03, 0.07, 0.02], [1, 0.1, 0.46, 0.08, 0.2, 0.05, 0.08], [1, 0.16, 0.62, 0.14, 0.34, 0.1, 0.18, 0.06, 0.09]), brK: 0.9,
    att: 0.03, rel: 0.05, dip: 0.85, legT: 0.014, slideT: 0.12, scoop: 80, scoopT: 0.035, vibR: 5, vibC: 20, vibA: 0.12, vibB: 0.1, vibDel: 0.22,
    noise: 0.04, noiseH: 2, noiseQ: 2, air: 0.02, airF: 3800, chiff: 0.1, chiffT: 0.02, chiffF: 1400, eq: [['pk', 1000, 1, 3], ['lp', 6500, 0.7]], gain: 0.36 },
  // 口琴：两片簧微微失谐，手掌开合
  harmonica: { tabs: T([1, 0.5, 0.4, 0.22, 0.14, 0.08, 0.05], [1, 0.7, 0.7, 0.5, 0.34, 0.26, 0.18, 0.12, 0.08, 0.05], [1, 0.85, 0.95, 0.75, 0.58, 0.46, 0.36, 0.28, 0.2, 0.14, 0.1, 0.07, 0.05]), brK: 0.85,
    voices: [[-3, 0.55, 0], [3.5, 0.5, 0.004]], att: 0.03, rel: 0.05, dip: 0.6, legT: 0.008, slideT: 0.07, scoop: 35, scoopT: 0.03, vibR: 5.4, vibC: 5, vibA: 0.26, vibB: 0.26, vibDel: 0.25,
    noise: 0.03, noiseH: 3, noiseQ: 1.5, air: 0.03, airF: 3000, chiff: 0.08, chiffT: 0.025, chiffF: 1800, eq: [['hp', 250, 0.7], ['pk', 1600, 0.9, 2.5], ['lp', 5600, 0.7]], gain: 0.3 },
  // 大提琴独奏
  cello: { tabs: T(saw(18, 1.5, 6), saw(24, 1.15, 10), saw(30, 0.95, 15)), brK: 0.9, sr: 32000,
    voices: [[0, 0.8, 0], [4, 0.26, 0.011]], att: 0.075, rel: 0.11, dip: 0.82, legT: 0.022, slideT: 0.12, scoop: 20, scoopT: 0.03, vibR: 5.3, vibC: 17, vibA: 0.09, vibB: 0.08, vibDel: 0.22,
    formant: [[240, 2.5, 0.7], [480, 3, 0.6], [920, 2.5, 0.42], [2100, 2, 0.3]], dry: 0.42, noise: 0.03, noiseH: 3, noiseQ: 1, air: 0.012, airF: 2800, chiff: 0.07, chiffT: 0.05, chiffF: 1600, eq: [['hp', 60, 0.7], ['lp', 5200, 0.7]], gain: 0.42 },
  // 女声轻哼（三个人叠着唱「呜」，刻意不清楚）
  hum: { tabs: T(saw(16, 2.0, 5), saw(20, 1.65, 7), saw(24, 1.4, 10)), brK: 0.85, sr: 32000,
    voices: [[0, 0.6, 0], [-7, 0.42, 0.019], [8, 0.4, 0.033]], att: 0.09, rel: 0.13, dip: 0.93, legT: 0.03, slideT: 0.13, scoop: 70, scoopT: 0.06, vibR: 5.2, vibC: 20, vibA: 0.07, vibB: 0.05, vibDel: 0.38,
    formant: [[360, 4, 1], [780, 5, 0.62], [2650, 7, 0.16], [3500, 7, 0.07]], dry: 0.22, track: 1, noise: 0.05, noiseH: 2, noiseQ: 1, air: 0.028, airF: 3300, chiff: 0.04, chiffT: 0.08, chiffF: 900, eq: [['hp', 140, 0.7], ['lp', 5000, 0.7]], gain: 0.7 },
});

// ───────────────────────── 打击乐 ─────────────────────────
/** 带音高下滑的鼓腔 + 噪声皮面 */
function drum({ sr = SR, dur, f0, f1, drop = 0.03, t60, modes = [], nz = [], seed = 1, drive = 0 }) {
  const n = Math.floor(dur * sr), out = new Float32Array(n), rng = makeRng(seed);
  if (f0) { let ph = 0; for (let i = 0; i < n; i++) { const t = i / sr; ph += 2 * Math.PI * (f1 + (f0 - f1) * Math.exp(-t / drop)) / sr; out[i] = Math.sin(ph) * Math.exp(-6.9 * t / t60) * Math.min(1, i / 40); } }
  const g = modalInto(out, sr, modes.map(([f, a, t]) => [f, a, t, rng() * 1.5])); while (!g.next().done);
  for (const [type, f, q, a, tau, att = 0.0006] of nz) { const b = noise(n, rng); new Biquad(type, f, q, sr).run(b); for (let i = 0; i < n; i++) { const t = i / sr; out[i] += b[i] * a * Math.exp(-t / tau) * Math.min(1, t / att); } }
  if (drive) for (let i = 0; i < n; i++) out[i] = Math.tanh(out[i] * drive);
  return fadeEdges(normalize(out, 0.8), sr, 0.0005, 0.03);
}
const mem = (f, a, t) => [[f * 1.59, a, t], [f * 2.14, a * 0.7, t * 0.8], [f * 2.65, a * 0.5, t * 0.6], [f * 3.16, a * 0.35, t * 0.5]];
const metal = (f, n, seed, t0, spread = 1.31) => { const r = makeRng(seed), l = []; let x = f; for (let i = 0; i < n; i++) { l.push([x * (0.97 + r() * 0.06), (0.4 + r() * 0.6) / (1 + i * 0.05), t0 * (0.35 + r() * 0.8) * Math.pow(f / x, 0.25)]); x *= 1 + (spread - 1) * (0.3 + r() * 0.7) * 0.5; } return l; };

export const DRUMS = {
  // 手鼓三件：低音、音头、脆拍
  dum: (s) => drum({ dur: 0.7, f0: 118, f1: 76, drop: 0.022, t60: 0.5, modes: mem(80, 0.16, 0.14), nz: [['lp', 900, 0.7, 0.35, 0.012]], seed: s }),
  tone: (s) => drum({ dur: 0.4, f0: 250, f1: 212, drop: 0.012, t60: 0.2, modes: mem(214, 0.3, 0.12), nz: [['bp', 1500, 0.8, 0.5, 0.008]], seed: s }),
  slap: (s) => drum({ dur: 0.3, f0: 330, f1: 300, drop: 0.01, t60: 0.09, modes: mem(340, 0.35, 0.07), nz: [['bp', 2600, 0.9, 1.6, 0.018], ['hp', 4500, 0.7, 0.4, 0.008]], seed: s }),
  tap: (s) => drum({ dur: 0.18, f0: 300, f1: 280, t60: 0.06, modes: [], nz: [['bp', 1900, 0.8, 0.7, 0.01]], seed: s }),
  // 堂鼓/大鼓
  tanggu: (s) => drum({ dur: 1.4, f0: 104, f1: 63, drop: 0.035, t60: 0.95, modes: mem(66, 0.2, 0.32), nz: [['bp', 1100, 0.7, 0.55, 0.01], ['lp', 300, 0.7, 0.5, 0.04]], seed: s, drive: 1.3 }),
  tangguRim: (s) => drum({ dur: 0.25, modes: [[820, 0.8, 0.06], [1310, 0.6, 0.05], [2240, 0.4, 0.035]], nz: [['bp', 2400, 0.8, 0.6, 0.006]], seed: s }),
  kick: (s) => drum({ dur: 0.5, f0: 150, f1: 52, drop: 0.022, t60: 0.34, nz: [['bp', 2600, 0.7, 0.25, 0.004]], seed: s, drive: 1.4 }),
  snare: (s) => drum({ dur: 0.35, f0: 230, f1: 186, drop: 0.012, t60: 0.12, modes: mem(190, 0.2, 0.09), nz: [['bp', 3200, 0.6, 1.4, 0.05], ['hp', 5500, 0.7, 0.5, 0.035]], seed: s }),
  brush: (s) => drum({ dur: 0.4, nz: [['bp', 3600, 0.5, 1, 0.07, 0.018], ['hp', 6500, 0.7, 0.4, 0.05, 0.012]], seed: s }),
  hat: (s) => drum({ dur: 0.16, modes: metal(5200, 9, 5, 0.05).map(([f, a, t]) => [f, a * 0.2, t]), nz: [['hp', 7500, 0.8, 1, 0.022]], seed: s }),
  shaker: (s) => drum({ dur: 0.2, nz: [['bp', 6200, 0.9, 1, 0.032, 0.022], ['hp', 8500, 0.7, 0.3, 0.02, 0.016]], seed: s }),
  tamb: (s) => drum({ dur: 0.5, modes: metal(4300, 12, 8, 0.26).map(([f, a, t]) => [f, a * 0.3, t]), nz: [['hp', 6000, 0.8, 0.7, 0.03, 0.003]], seed: s }),
  clap: (s) => { const o = drum({ dur: 0.35, nz: [['bp', 1500, 1.1, 1, 0.045], ['bp', 2700, 1, 0.5, 0.03]], seed: s }), e = o.slice(); for (const [ms, g] of [[11, 0.7], [21, 0.8]]) { const k = Math.floor(ms * 0.001 * SR); for (let i = k; i < o.length; i++) o[i] += e[i - k] * g; } return normalize(o, 0.8); },
  // 木鱼：两声腔体
  muyu: (s) => drum({ dur: 0.3, modes: [[610, 1, 0.09], [1240, 0.28, 0.05], [1910, 0.12, 0.03]], nz: [['bp', 900, 1, 0.25, 0.005]], seed: s }),
  muyuHi: (s) => drum({ dur: 0.25, modes: [[930, 1, 0.075], [1870, 0.25, 0.04], [2900, 0.1, 0.03]], nz: [['bp', 1400, 1, 0.25, 0.004]], seed: s }),
  // 座钟的两下
  tick: (s) => drum({ dur: 0.12, modes: [[1850, 0.6, 0.03], [2960, 0.5, 0.022], [820, 0.35, 0.03]], nz: [['bp', 3300, 1, 0.5, 0.003]], seed: s }),
  tock: (s) => drum({ dur: 0.14, modes: [[1290, 0.7, 0.035], [2150, 0.4, 0.025], [640, 0.4, 0.035]], nz: [['bp', 2400, 1, 0.4, 0.003]], seed: s }),
  // 碰铃、小铃、三角
  pengling: () => drum({ dur: 3, modes: [[2637, 0.5, 2.4], [2653, 0.5, 2.1], [7140, 0.18, 0.7], [7190, 0.12, 0.6], [12900, 0.05, 0.2]], nz: [['hp', 6000, 0.7, 0.1, 0.002]] }),
  ling: () => drum({ dur: 1.6, modes: [[3520, 0.5, 1], [3551, 0.4, 0.9], [5870, 0.3, 0.6], [9410, 0.2, 0.35]], nz: [] }),
  // 小锣：余音往上翘；镲；大锣
  xiaoluo: (s) => { const n = Math.floor(0.9 * SR), o = new Float32Array(n), R = [1, 1.52, 2.03, 2.74, 3.4, 4.62], r = makeRng(s); R.forEach((k, j) => { let ph = r() * 6; for (let i = 0; i < n; i++) { const t = i / SR; ph += 2 * Math.PI * 620 * k * (1 + 0.075 * (1 - Math.exp(-t / 0.09))) / SR; o[i] += Math.sin(ph) * [1, 0.6, 0.5, 0.34, 0.25, 0.14][j] * Math.exp(-t * (6 + j * 3)); } }); return fadeEdges(normalize(o, 0.8), SR, 0.001, 0.05); },
  bo: (s) => drum({ dur: 1.7, modes: metal(980, 34, 12, 1.1).map(([f, a, t]) => [f, a * 0.16, t]), nz: [['hp', 4200, 0.6, 0.8, 0.22, 0.002], ['bp', 2300, 0.6, 0.4, 0.08]], seed: s }),
  gong: (s) => drum({ dur: 5, modes: [[82, 0.8, 4], [123, 0.6, 3.6], [171, 0.5, 3.2], [236, 0.45, 2.8], ...metal(300, 26, 7, 2.2, 1.24).map(([f, a, t]) => [f, a * 0.2, t])], nz: [['lp', 1200, 0.7, 0.3, 0.12, 0.02]], seed: s }),
  swell: (s) => { const n = Math.floor(2.2 * SR), r = makeRng(s), b = noise(n, r); filt(b, SR, [['hp', 3200, 0.6], ['pk', 6000, 0.8, 4]]); for (let i = 0; i < n; i++) { const u = i / n; b[i] *= u < 0.86 ? Math.pow(u / 0.86, 3) : Math.pow(1 - (u - 0.86) / 0.14, 1.6); } return normalize(b, 0.8); },
  chimes: (s) => { // 风铃：一把细管被风推过去
    const n = Math.floor(4 * SR), o = new Float32Array(n), r = makeRng(s * 5 + 2), P = [0, 2, 4, 7, 9, 12, 14, 16, 19]; let t = 0;
    for (let k = 0; k < 9; k++) { const f = mtof(86 + P[Math.floor(r() * 9)]), a = 0.3 + r() * 0.5; const g = modalInto(o, SR, [[f, a, 1.6], [f * 2.76, a * 0.3, 0.5], [f * 5.4, a * 0.1, 0.2]], Math.floor(t * SR)); while (!g.next().done); t += 0.05 + r() * r() * 0.5; }
    return fadeEdges(normalize(o, 0.8), SR, 0.001, 0.4); },
  // 键盘：每个变体是不同的键
  key: (s) => { const r = makeRng(s * 3), f = 1500 + r() * 1500; return drum({ dur: 0.13, modes: [[f, 0.4, 0.018], [f * 1.7, 0.25, 0.012], [310 + r() * 90, 0.5, 0.03]], nz: [['bp', 3600 + r() * 1500, 0.8, 1, 0.004]], seed: s }); },
  keyUp: (s) => { const r = makeRng(s * 3 + 1); return drum({ dur: 0.08, modes: [[2600 + r() * 900, 0.3, 0.012]], nz: [['bp', 5200, 0.9, 1, 0.003]], seed: s }); },
  paper: (s) => { const n = Math.floor(0.26 * SR), r = makeRng(s), b = noise(n, r); filt(b, SR, [['hp', 1600, 0.6], ['pk', 4200, 1, 5]]); let g = 0; for (let i = 0; i < n; i++) { if ((i % 90) === 0) g = r() ** 2; b[i] *= (0.25 + g) * Math.sin(Math.PI * Math.pow(i / n, 0.6)); } return normalize(b, 0.8); },
  heart: () => drum({ dur: 0.5, f0: 74, f1: 46, drop: 0.04, t60: 0.3, nz: [['lp', 160, 0.7, 0.8, 0.03]] }),
  boom: (s) => drum({ dur: 2.6, f0: 72, f1: 34, drop: 0.12, t60: 2, nz: [['lp', 220, 0.7, 1.2, 0.2, 0.004]], seed: s, drive: 1.2 }),
};

// ───────────────────────── 总表 ─────────────────────────
/** step：每几个半音渲染一次（中间靠变速）；rel：松手后的淡出；ring：不理会时值，任其余响 */
export const INST = {};
const add = (id, o) => { INST[id] = { id, trim: 1, ...o }; };
for (const [id, P] of Object.entries(STRINGS)) {
  add(id, { kind: 'pluck', sr: P.sr || SR, step: 2, layers: 2, rel: id === 'piano' ? 0.22 : id.includes('bass') ? 0.07 : 0.12, render: (m, l) => string(m, l, P) });
}
for (const [id, P] of Object.entries(BARS)) add(id, { kind: 'pluck', sr: SR, step: 2, layers: 1, rel: 0.5, ring: true, render: (m, l) => bars(m, l, P) });
add('epiano', { kind: 'pluck', sr: SR, step: 2, layers: 2, rel: 0.15, render: (m, l) => epiano(m, l, { trem: 1 }) });
add('blip', { kind: 'pluck', sr: SR, step: 1, layers: 2, rel: 0.05, render: (m, l) => blip(m, l) });
for (const [id, P] of Object.entries(ENS)) add(id, { kind: 'sus', sr: P.sr, step: 3, att: id === 'strings' ? 0.35 : 0.9, rel: id === 'strings' ? 0.45 : 1.2, render: (m) => ensemble(m, P) });
for (const id of ['dizi', 'xiao', 'hulusi', 'harmonica', 'cello', 'hum']) add(id, { kind: 'phrase', get sr() { return SOLO()[id].sr || 32000; }, render: (notes) => solo(notes, SOLO()[id]) });
for (const id of Object.keys(DRUMS)) add(id, { kind: 'drum', sr: SR, vars: ['dum', 'tone', 'slap', 'tap', 'shaker', 'hat', 'key', 'keyUp', 'brush', 'tanggu', 'snare', 'paper'].includes(id) ? 3 : 1, render: (v) => DRUMS[id](v + 1) });

// 响度校准（由 tools/audio/calibrate.mjs 量出来，让每件乐器同样的力度听起来一样响）
import { TRIM } from './loudness.js';
for (const [id, t] of Object.entries(TRIM)) if (INST[id]) INST[id].trim = db(t);
