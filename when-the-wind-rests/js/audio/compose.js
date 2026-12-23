// 乐谱 → 事件表。旋律用「简谱」写，和弦用级数写，伴奏用型写。
// ── 简谱 ──
//   1..7 音级（大调），0 休止；#b 升降；' 高八度，, 低八度；括号里是装饰音 (56)
//   时值跟在音后面，不写就沿用上一个：w=4拍 h=2 q=1 e=½ s=¼ x=⅓ y=⅔，加 . 为附点
//   后缀：/ 滑到这个音   v 大颤音   ^ 重音   * 吐音（不连）   t 颤音/轮指
//   ~h 延长上一个音；V 换气（分句）；@80 力度百分比；| 小节线（会校验拍数）；[135]q 和音
// ── 和弦 ──
//   级数+性质：4^9  5s4  3m7  6m9  2h7  b7^7  4/6（斜线低音也是级数）；一小节多个用空格隔开，可写 :拍数
// ── 伴奏型 ──（div=每拍几格，默认 2；| 分小节，'…*3' 重复三小节，不够就从头循环）
//   pick：B 低音 b 五度低音 1-4 从高到低的声部  P 低音+高音 D/U 下/上扫弦 x 闷音 . 延续 0 收
//   bass：1 3 5 7 8 和弦音  a 走向下一个根音的经过音  . 延续 0 收
//   perc：X x o , 四档力度  r 双击
//   hold：和弦长音
import { clamp, hash, makeRng } from './dsp.js';

const DEG = [0, 0, 2, 4, 5, 7, 9, 11];
const DUR = { w: 4, h: 2, q: 1, e: 0.5, s: 0.25, x: 1 / 3, y: 2 / 3 };
const QUAL = {
  '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], '^7': [0, 4, 7, 11], m7: [0, 3, 7, 10], '^9': [0, 4, 7, 11, 14], m9: [0, 3, 7, 10, 14], '9': [0, 4, 7, 10, 14],
  '6': [0, 4, 7, 9], '69': [0, 4, 7, 9, 14], m6: [0, 3, 7, 9], s4: [0, 5, 7], s2: [0, 2, 7], '7s4': [0, 5, 7, 10], '9s4': [0, 5, 7, 10, 14], add9: [0, 4, 7, 14], madd9: [0, 3, 7, 14],
  h7: [0, 3, 6, 10], o: [0, 3, 6], o7: [0, 3, 6, 9], '+': [0, 4, 8], '7b9': [0, 4, 7, 10, 13], '7#5': [0, 4, 8, 10], m11: [0, 3, 7, 10, 14, 17], p: [0, 7], 'm^7': [0, 3, 7, 11], '^7#11': [0, 4, 7, 11, 18],
};
const degPc = (s) => { let a = 0, i = 0; while (s[i] === '#' || s[i] === 'b') a += s[i++] === '#' ? 1 : -1; return DEG[+s[i]] + a; };

export function parseChord(s) {
  const m = /^([#b]?[1-7])([^/]*)(?:\/([#b]?[1-7]))?$/.exec(s);
  if (!m || !(m[2] in QUAL)) throw new Error('和弦写错: ' + s);
  const root = degPc(m[1]), q = QUAL[m[2]];
  return { name: s, root, bass: m[3] ? degPc(m[3]) : root, pcs: q.map((x) => (root + x + 24) % 12), tones: q, minor: q.includes(3), dom: q.includes(4) && q.includes(10) };
}
function parseChords(str, meter, bars, where) {
  const segs = str.split('|').map((x) => x.trim()).filter(Boolean), out = [];
  for (let b = 0; b < bars; b++) {
    let seg = segs[b % segs.length]; if (seg === '%') seg = segs[(b % segs.length) - 1];
    const toks = seg.split(/\s+/), given = toks.map((t) => (t.includes(':') ? +t.split(':')[1] : null));
    const left = meter - given.reduce((a, x) => a + (x || 0), 0), free = given.filter((x) => x == null).length; let p = 0;
    toks.forEach((t, i) => { const d = given[i] ?? left / free; out.push({ b: b * meter + p, d, ch: parseChord(t.split(':')[0]) }); p += d; });
    if (Math.abs(p - meter) > 1e-6) throw new Error(`${where} 第${b + 1}小节和弦拍数 ${p}≠${meter}`);
  }
  return out;
}

const NOTE = /^(?:\(([^)]*)\))?(?:\[([^\]]*)\]|([#b]?)([0-7])([',]*))([whqesxy]?\.?)([/v^*t]*)$/;
const pitch = (acc, d, oct) => DEG[+d] + (acc === '#' ? 1 : acc === 'b' ? -1 : 0) + 12 * ((oct.match(/'/g) || []).length - (oct.match(/,/g) || []).length);
const many = (s) => [...s.matchAll(/([#b]?)([1-7])([',]*)/g)].map((m) => pitch(m[1], m[2], m[3]));

/** 解析一段简谱 → [{b,d,p|ps,grace,slide,vib,acc,tongue,trill,br,dyn}] */
export function parseMelody(str, meter, where = '') {
  const out = []; let pos = 0, dur = 1, bar = 0, barStart = 0, br = true, dyn = 1;
  for (const tk of str.trim().split(/\s+/)) {
    if (!tk) continue;
    if (tk === '|') { if (Math.abs(pos - barStart - meter) > 1e-6) throw new Error(`${where} 第${bar + 1}小节 ${(pos - barStart).toFixed(2)} 拍，应为 ${meter}`); bar++; barStart = pos; continue; }
    if (tk === 'V') { br = true; continue; }
    if (tk[0] === '@') { dyn = +tk.slice(1) / 100; continue; }
    if (tk[0] === '~') { const d = (dur = durOf(tk.slice(1))); if (out.length) { const l = out[out.length - 1]; l.d += d; } pos += d; continue; }
    const m = NOTE.exec(tk); if (!m) throw new Error(`${where} 看不懂: ${tk}`);
    if (m[6]) dur = durOf(m[6]);
    if (m[4] === '0') { pos += dur; br = true; continue; }
    const f = m[7], ps = m[2] ? many(m[2]) : [pitch(m[3], m[4], m[5])];
    out.push({ b: pos, d: dur, ps, grace: m[1] ? many(m[1]) : null, slide: f.includes('/'), vib: f.includes('v'), acc: f.includes('^'), tongue: f.includes('*') || f.includes('^'), trill: f.includes('t'), br, dyn });
    br = false; pos += dur;
  }
  if (Math.abs(pos - barStart - meter) > 1e-6 && Math.abs(pos - barStart) > 1e-6) throw new Error(`${where} 末小节 ${(pos - barStart).toFixed(2)} 拍`);
  return { notes: out, len: pos };
}
const durOf = (s) => { const v = DUR[s[0]]; if (!v) throw new Error('时值? ' + s); return s[1] === '.' ? v * 1.5 : v; };

/** 四声部配置：在音区里挑四个和弦内音，尽量少动、不挤、含三七音 */
function voice(ch, key, prev, [lo, hi], n = 4) {
  const cand = [], root = (ch.root + key) % 12, set = [...new Set(ch.pcs)].map((p) => (p + key) % 12);
  for (let m = lo; m <= hi; m++) if (set.includes(((m % 12) + 12) % 12)) cand.push(m);
  const must = [ch.tones.find((t) => t === 3 || t === 4 || t === 5 || t === 2), ch.tones.find((t) => t === 10 || t === 11 || t === 9), ch.tones.find((t) => t >= 13)]
    .filter((x) => x != null).map((t) => (ch.root + t + key) % 12);
  let best = null, bc = 1e9; const pick = [];
  const rec = (i) => {
    if (pick.length === n) {
      let c = 0; const pcs = pick.map((m) => m % 12);
      for (const x of must) if (!pcs.includes(x)) c += 14;
      c += (n - new Set(pcs).size) * 5;
      for (let k = 1; k < n; k++) { const g = pick[k] - pick[k - 1]; if (g === 1) c += k === n - 1 ? 30 : 9; else if (g === 2) c += 3; else if (g > 7) c += (g - 7) * 2; if (g < 4 && pick[k - 1] < 52) c += 8; }
      if (prev) for (let k = 0; k < n; k++) c += Math.abs(pick[k] - prev[k]) * 1.1; else c += Math.abs(pick[n - 1] - (lo + hi * 2) / 3 ) * 0.5;
      c += Math.abs((pick[0] + pick[n - 1]) / 2 - (lo + hi) / 2) * 0.7;
      if (pcs[0] === root) c -= 1;
      if (c < bc) { bc = c; best = pick.slice(); }
      return;
    }
    for (let j = i; j < cand.length; j++) { pick.push(cand[j]); rec(j + 1); pick.pop(); }
  };
  rec(0);
  return best || cand.slice(0, n);
}
const near = (pc, center) => { let m = center - 6 + ((((pc - (center - 6)) % 12) + 12) % 12); return m; };
/** 把一串型拆成按小节循环的数组 */
function barsOf(p) { const o = []; for (const seg of p.split('|')) { const m = /^(.*?)(?:\*(\d+))?$/s.exec(seg.trim()); for (let i = 0; i < +(m[2] || 1); i++) o.push(m[1].replace(/\s/g, '')); } return o; }
const PV = { X: 1, x: 0.76, o: 0.5, ',': 0.28, r: 0.7 };
const RANGE = { gtr: [52, 70], keys: [53, 72], pad: [50, 70], high: [62, 82], low: [43, 62], zheng: [57, 79] };

export function compile(song) {
  const { meter = 4, key: key0 = 62 } = song, ev = [], harmony = [], melody = [], secs = [], tempo = [];
  const rng = makeRng(hash(song.id)), prevV = {}; let base = 0, loopB = 0;
  song.form.forEach((f0, fi) => {
    const f = typeof f0 === 'string' ? { s: f0 } : f0, S = song.sections[f.s]; if (!S) throw new Error(song.id + ' 没有段落 ' + f.s);
    const M = S.meter || meter, bars = S.bars, key = key0 + (f.key || 0), dynS = (S.dyn ?? 0.8) * (f.dyn ?? 1), where = `${song.id}/${f.s}`;
    if (fi === (song.loopFrom || 0)) loopB = base;
    secs.push({ s: f.s, b: base, bars, meter: M });
    // 速度：整段恒定，rit 让最后两小节渐慢
    const spb = 60 / ((f.bpm || S.bpm || song.bpm)), rit = f.rit ?? S.rit, total = bars * M;
    for (let b = 0; b < total; b += 0.5) { let s = spb; if (rit) { const u = clamp((b - (total - 2 * M)) / (2 * M), 0, 1); s = spb * (1 + (1 / rit - 1) * u); } tempo.push([base + b, s]); }
    const chords = S.chords ? parseChords(f.chords || S.chords, M, bars, where) : [];
    for (const c of chords) harmony.push({ b: base + c.b, d: c.d, ch: c.ch, key });
    const chordAt = (b) => { let r = chords[0]; for (const c of chords) if (c.b <= b + 1e-6) r = c; else break; return r; };
    for (const [tid, T] of Object.entries(song.tracks)) {
      const v = f.with && tid in f.with ? f.with[tid] : S[tid];
      if (v == null || (f.mute && f.mute.includes(tid)) || (f.only && !f.only.includes(tid))) continue;
      for (const part of Array.isArray(v) ? v : [v]) emit(tid, T, part);
    }
    function emit(tid, T, part) {
      const phrase = PHR.has(T.inst), k = key + 12 * (T.oct || 0);
      const mel = typeof part === 'string' ? part : part.mel;
      if (mel != null) {
        const { notes, len } = parseMelody(mel, M, `${where}/${tid}`);
        if (len > total + 1e-6) throw new Error(`${where}/${tid} 太长 ${len}>${total}`);
        const reps = part.loop ? Math.floor(total / len) : 1;
        for (let r = 0; r < reps; r++) {
          let ph = null; const hiP = Math.max(...notes.map((x) => x.ps[0])), loP = Math.min(...notes.map((x) => x.ps[0]));
          for (let i = 0; i < notes.length; i++) {
            const x = notes[i], b = base + r * len + x.b, on = x.b % M, prev = notes[i - 1];
            const contour = hiP > loP ? (x.ps[0] - loP) / (hiP - loP) : 0.5;
            let vel = dynS * x.dyn * (0.8 + 0.12 * contour + (on === 0 ? 0.08 : on % 1 === 0 ? 0.03 : -0.05)) * (x.acc ? 1.22 : 1) * (1 + (rng() - 0.5) * 0.07);
            vel = clamp(vel, 0.05, 1.15);
            for (const p of x.ps) melody.push({ b, d: x.d, midi: k + p, tid, lead: T.lead !== false && x.ps.length === 1 });
            if (phrase) {
              const nt = { b, d: x.d, midi: k + x.ps[0], vel, slide: x.slide, vib: x.vib, tongue: x.tongue || (prev && prev.ps[0] === x.ps[0] && !x.grace), trill: x.trill ? 2 : 0, grace: x.grace && x.grace.map((g) => k + g) };
              if (x.br || !ph) { ph = { b, tid, phrase: [nt] }; ev.push(ph); } else ph.phrase.push(nt);
            } else {
              const jit = (rng() - 0.5) * (T.jit ?? 0.012);
              if (x.grace) x.grace.forEach((g, gi) => ev.push({ b, off: -0.055 * (x.grace.length - gi) + jit, tid, midi: k + g, vel: vel * 0.6, d: 0.12 }));
              if (x.trill) { // 轮指：密集重复，力度先涨后收
                const step = T.roll || 0.085; ev.push({ b, tid, midi: k + x.ps[0], vel, d: x.d, roll: step, off: jit, ps: x.ps.map((p) => k + p) });
              } else x.ps.forEach((p, pi) => ev.push({ b, off: jit + pi * (T.strum ?? 0.014), tid, midi: k + p, vel: vel * (pi ? 0.86 : 1), d: x.d * (T.gate || 1), glide: x.slide && prev ? prev.ps[0] - x.ps[0] : 0, vib: x.vib }));
            }
          }
        }
        return;
      }
      const div = part.div || 2, steps = Math.round(M * div), dyn = dynS * (part.dyn ?? 1), jit = T.jit ?? 0.01;
      if (part.pick || part.hold) {
        const rg = part.range || T.range || RANGE[T.voicing || 'keys'];
        chords.forEach((c, i) => {
          c.v = voice(c.ch, key, prevV[tid], rg, part.n || 4); prevV[tid] = c.v; if (prevV[tid].length < 4 && part.n === undefined) prevV[tid] = null;
          const bc = T.voicing === 'gtr' ? 45 : T.voicing === 'zheng' ? 54 : 43; c.bass = near((c.ch.bass + key) % 12, part.bassAt || bc); c.bass5 = near((c.ch.root + (c.ch.pcs.includes((c.ch.root + 6) % 12) ? 6 : 7) + key) % 12, bc + 3); c.end = c.b + c.d;
        });
        if (part.hold) {
          for (const c of chords) { c.v.forEach((m, i) => ev.push({ b: base + c.b, tid, midi: m + 12 * (T.oct || 0), vel: dyn * (i === 0 || i === c.v.length - 1 ? 0.8 : 0.68), d: c.d, off: i * (part.roll || 0), hold: true })); if (part.root) ev.push({ b: base + c.b, tid, midi: c.bass, vel: dyn * 0.8, d: c.d, hold: true }); }
          return;
        }
        const P = barsOf(part.pick), F = part.fill && barsOf(part.fill);
        for (let bar = 0; bar < bars; bar++) {
          const pat = F && bar === bars - 1 ? F[0] : P[bar % P.length];
          for (let s = 0; s < steps; s++) {
            const ch = pat[s % pat.length]; if (ch === '.' || ch === '0') continue;
            const lb = bar * M + s / div, c = chordAt(lb), b = base + lb, acc = (s === 0 ? 1.05 : s % div === 0 ? 0.92 : 0.8) * (1 + (rng() - 0.5) * 0.12), top = c.v.length - 1;
            // 一直响到同一根弦再被拨、或换和弦
            const ring = (() => { let q = s + 1; while (q < steps && pat[q % pat.length] !== ch && pat[q % pat.length] !== '0') q++; return Math.min((q - s) / div, Math.max(0.25, c.end - lb)); })();
            const put = (midi, vel, off = 0, d = ring) => ev.push({ b, off: off + (rng() - 0.5) * jit, tid, midi: midi + 12 * (T.oct || 0), vel: clamp(vel * dyn, 0.04, 1.1), d });
            if (ch === 'B') put(c.bass, acc); else if (ch === 'b') put(c.bass5, acc * 0.85);
            else if (ch === 'P') { put(c.bass, acc); put(c.v[top], acc * 0.9, 0.006); }
            else if (ch === 'D' || ch === 'd') { const g = ch === 'D' ? 1 : 0.62; put(c.bass, acc * 0.8 * g); c.v.forEach((m, i) => put(m, acc * (0.62 + 0.06 * i) * g, 0.009 + i * 0.011)); }
            else if (ch === 'U' || ch === 'u') { const g = ch === 'U' ? 1 : 0.6; c.v.slice(1).reverse().forEach((m, i) => put(m, acc * (0.62 - 0.07 * i) * g, i * 0.009)); }
            else if (ch === 'C') c.v.forEach((m, i) => put(m, acc * 0.72, i * 0.006));
            else if (ch === 'x') c.v.slice(1).forEach((m, i) => put(m, acc * 0.4, i * 0.006, 0.06));
            else { const i = +ch; if (i >= 1) put(c.v[Math.max(0, top - (i - 1))], acc * (i === 1 ? 0.88 : 0.76)); }
          }
        }
        return;
      }
      if (part.bass) {
        const P = barsOf(part.bass), lo = part.at || T.at || 40;
        for (let bar = 0; bar < bars; bar++) {
          const pat = P[bar % P.length];
          for (let s = 0; s < steps; s++) {
            const ch = pat[s % pat.length]; if (ch === '.' || ch === '0') continue;
            const lb = bar * M + s / div, c = chordAt(lb), c2 = chordAt(Math.min(total - 0.01, lb + 1)), root = near((c.ch.bass + key) % 12, lo), r0 = near((c.ch.root + key) % 12, lo);
            const has = (l) => c.ch.tones.find((t) => l.includes(t));
            let m = root;
            if (ch === '5') m = r0 + (c.ch.tones.includes(6) ? 6 : c.ch.tones.includes(8) ? 8 : 7) - (r0 + 7 > lo + 9 ? 12 : 0); else if (ch === '8') m = root + 12; else if (ch === '3') m = r0 + (has([3, 4]) ?? 5); else if (ch === '7') m = r0 + (has([9, 10, 11]) ?? 12) - 0;
            else if (ch === 'a') { const nx = near((c2.ch.bass + key) % 12, lo); m = nx === root ? root + 7 - 12 : nx > root ? nx - 2 : nx + 2; const pc = (((m - key) % 12) + 12) % 12; if (![0, 2, 4, 5, 7, 9, 11].includes(pc)) m += nx > root ? 1 : -1; }
            let q = s + 1; while (q < steps && pat[q % pat.length] === '.') q++;
            ev.push({ b: base + lb, off: (rng() - 0.5) * jit * 0.6, tid, midi: m, vel: clamp(dyn * (s === 0 ? 1 : 0.86) * (1 + (rng() - 0.5) * 0.06), 0, 1.1), d: (q - s) / div * (part.gate || 0.96) });
          }
        }
        return;
      }
      if (part.perc) {
        for (const [drum, p] of Object.entries(part.perc)) {
          const P = barsOf(p), F = part.fill && part.fill[drum] && barsOf(part.fill[drum]);
          for (let bar = 0; bar < bars; bar++) {
            const pat = F && bar === bars - 1 ? F[0] : P[bar % P.length];
            for (let s = 0; s < steps; s++) {
              const v = PV[pat[s % pat.length]]; if (!v) continue;
              const e = { b: base + bar * M + s / div, off: (rng() - 0.5) * jit * 0.8, tid, drum, vel: v * dyn * (1 + (rng() - 0.5) * 0.14), rr: (rng() * 97) | 0 };
              ev.push(e); if (pat[s % pat.length] === 'r') ev.push({ ...e, b: e.b + 0.5 / div, vel: e.vel * 0.75, rr: e.rr + 1 });
            }
          }
        }
      }
    }
    base += total;
  });
  // 拍 → 秒（先摇摆，再查速度表）
  const sw = song.swing || 0.5, warp = (b) => { const i = Math.floor(b + 1e-9), f = b - i; return i + (f < 0.5 ? f * 2 * sw : sw + (f - 0.5) * 2 * (1 - sw)); };
  const acc = [0]; for (let i = 0; i < tempo.length; i++) acc.push(acc[i] + tempo[i][1] * 0.5);
  const sec = (b) => { const w = warp(b) * 2, i = clamp(Math.floor(w), 0, tempo.length - 1); return acc[i] + (w - i) * 0.5 * tempo[i][1]; };
  const events = ev.map((e) => {
    const t = Math.max(0, sec(e.b) + (e.off || 0));
    if (e.phrase) {
      const t0 = sec(e.b), notes = e.phrase.map((n) => ({ ...n, t: sec(n.b) - t0, d: sec(n.b + n.d) - sec(n.b) }));
      for (const n of notes) delete n.b;
      return { t: t0, tid: e.tid, notes, key: song.tracks[e.tid].inst + JSON.stringify(notes.map((n) => [+n.t.toFixed(2), +n.d.toFixed(2), n.midi, +(n.vel.toFixed(1)), n.slide, n.vib, n.tongue, n.trill, n.grace])) };
    }
    return { ...e, t, d: e.d ? sec(e.b + e.d) - sec(e.b) : 0 };
  }).sort((a, b) => a.t - b.t);
  return { id: song.id, song, events, length: sec(base), loopStart: sec(loopB), beats: base, loopBeat: loopB, sec, harmony, melody, secs, once: !!song.once, bpm: song.bpm, meter };
}
const PHR = new Set(['dizi', 'xiao', 'hulusi', 'harmonica', 'cello', 'hum']);
export { PHR };
