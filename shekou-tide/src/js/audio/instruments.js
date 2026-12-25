// Every instrument renders one whole note into scratch buffers: fn(midi, dur, vel, opt, r) → number of samples in S.L / S.R.
// Self-contained factory (source text is evaluated in a Worker).
export function instrumentsFactory(D, sr) {
  const { TAU, hz, clamp, SVF, Biquad, blep, Pink } = D; const MAX = Math.floor(sr * 9);
  const S = { L: new Float32Array(MAX), R: new Float32Array(MAX) };
  const begin = (sec) => { const n = Math.min(MAX, Math.ceil(sec * sr)); S.L.fill(0, 0, n); S.R.fill(0, 0, n); return n; };
  const dec = (t) => Math.exp(-6.9 / (Math.max(0.001, t) * sr));        // reaches -60 dB after t seconds
  const mono = (n) => { S.R.set(S.L.subarray(0, n)); return n; };
  /** fade the tail so whole-note rendering never ends in a click */
  const tail = (n, rel) => { const k = Math.min(n, Math.ceil(rel * sr)); for (let i = 0; i < k; i++) { const g = i / k; S.L[n - 1 - i] *= g; S.R[n - 1 - i] *= g; } return n; };
  const adsr = (i, a, dN, rN, sus, d) => { let e = i < a ? i / a : sus + (1 - sus) * Math.exp(-(i - a) / d); if (i > dN) { const x = 1 - (i - dN) / rN; e *= x > 0 ? x * x : 0; } return e; };

  /** Tine electric piano: 1:1 FM body, fast 14:1 tine, asymmetric pickup. */
  function epiano(m, dur, v, o, r) {
    const f = hz(m), rel = 0.22, n = begin(dur + rel), d1 = dec(clamp(7 - (m - 40) * 0.085, 1.4, 7)), d2 = dec(0.45), dI = dec(1.1), dN = dur * sr, w = TAU * f / sr, tune = 1 + (r() - 0.5) * 0.0014; let e = v, t = v * v * 0.35, I = (0.5 + v * 1.5) * clamp(1.5 - (m - 48) / 48, 0.35, 1.5), p = r() * 0.3, q = 0; const A = 0.002 * sr;
    for (let i = 0; i < n; i++) { p += w * tune; q += w * 14.02; const mod = Math.sin(p) * I; let x = Math.sin(p + mod) * e + Math.sin(q) * t * 0.16; x = x + 0.22 * x * x; let g = i < A ? i / A : 1; if (i > dN) { const u = 1 - (i - dN) / (rel * sr); g *= u * u; } S.L[i] = x * g * 0.5; e *= d1; t *= d2; I *= dI; I += 0.00002 * 0.1; }
    return mono(n);
  }
  /** Glassy eighties FM piano, two detuned layers left and right. */
  function dxpiano(m, dur, v, o, r) {
    const f = hz(m), rel = 0.5, n = begin(dur + rel), de = dec(clamp(8 - (m - 40) * 0.09, 1.6, 8)), dt = dec(0.7), db2 = dec(1.8), dN = dur * sr; let e = v, tI = 0.55 + v * 0.8, bI = 0.75 * v + 0.25, a = 0, b = 0, c = 0, a2 = 0.5, c2 = 0; const w = TAU * f / sr, A = 0.0015 * sr;
    for (let i = 0; i < n; i++) { a += w * 0.9993; b += w * 14 * 0.9993; a2 += w * 1.0009; c += w; c2 += w * 14 * 1.0009; let g = i < A ? i / A : 1; if (i > dN) { const u = 1 - (i - dN) / (rel * sr); g *= u * u; }
      const L = Math.sin(a + Math.sin(c) * bI) * 0.62 + Math.sin(a + Math.sin(b) * tI * 0.35) * 0.3, R = Math.sin(a2 + Math.sin(c + 0.4) * bI) * 0.62 + Math.sin(a2 + Math.sin(c2) * tI * 0.35) * 0.3; S.L[i] = L * e * g * 0.5; S.R[i] = R * e * g * 0.5; e *= de; tI *= dt; bI *= db2; }
    return n;
  }
  /** Additive piano: stretched partials, two strings each, felt or bright hammer. */
  function piano(m, dur, v, o, r) {
    const f = hz(m), felt = o.felt || 0, rel = o.rel || 0.35, n = begin(Math.min(dur + rel, 6.5)), dN = dur * sr, B = 0.00035 * Math.pow(2, (m - 60) / 14), P = Math.min(16, Math.floor(sr * 0.36 / f)), bright = (0.5 + v * 0.75) * (1 - felt * 0.55); const T = clamp(9 - (m - 36) * 0.11, 1.0, 9);
    for (let k = 1; k <= P; k++) {
      const fk = f * k * Math.sqrt(1 + B * k * k), hit = Math.abs(Math.sin(Math.PI * k * 0.121)) + 0.12, amp = hit * Math.pow(k, -0.75) * Math.exp(-k * (0.36 - bright * 0.24)) * v; if (amp < 0.002) continue;
      const w1 = TAU * fk * (1 - 0.00032) / sr, w2 = TAU * fk * (1 + 0.00041) / sr, d1 = dec(T / (1 + k * 0.35)), d2 = dec(T * 0.32 / (1 + k * 0.3)); let a = 0, b = 0, e = amp * 0.45, g = amp * 0.9; const pan = 0.5 + 0.12 * Math.sin(k * 2.1);
      let s1 = 0, c1 = 1, s2 = 0, c2 = 1; const cw1 = Math.cos(w1), sw1 = Math.sin(w1), cw2 = Math.cos(w2), sw2 = Math.sin(w2);
      for (let i = 0; i < n; i++) { const x = s1 * (e + g) , y = s2 * (e + g * 0.7); S.L[i] += (x * (1 - pan) + y * pan); S.R[i] += (x * pan + y * (1 - pan)); let t = s1 * cw1 + c1 * sw1; c1 = c1 * cw1 - s1 * sw1; s1 = t; t = s2 * cw2 + c2 * sw2; c2 = c2 * cw2 - s2 * sw2; s2 = t; e *= d1; g *= d2; }
    }
    const kn = new Biquad('bp', felt ? 420 : 1300, 0.8, sr); let ke = v * (felt ? 0.5 : 0.28); const kd = dec(0.045);
    for (let i = 0; i < 0.06 * sr; i++) { const x = kn.p(r.bi()) * ke; S.L[i] += x; S.R[i] += x; ke *= kd; }
    const A = (felt ? 0.006 : 0.0015) * sr; for (let i = 0; i < A; i++) { S.L[i] *= i / A; S.R[i] *= i / A; }
    for (let i = Math.floor(dN); i < n; i++) { const u = Math.max(0, 1 - (i - dN) / (rel * sr)); S.L[i] *= u * u; S.R[i] *= u * u; }
    return tail(n, 0.03);
  }
  /** Detuned saw pad / string section. opt: cut, q, a(ttack), rel, det, vib, sweep, n */
  function pad(m, dur, v, o, r) {
    const f = hz(m), a = (o.a ?? 0.5) * sr, rel = o.rel ?? 0.9, n = begin(dur + rel), dN = dur * sr, U = o.n || 3, det = o.det ?? 0.0045, cut = o.cut || 1400, sweep = o.sweep ?? 0.4, vib = o.vib || 0; const fl = new SVF(sr), fr = new SVF(sr), ph = [], dt = []; for (let k = 0; k < U * 2; k++) { ph.push(r()); dt.push(f * (1 + det * (r.bi() * 0.35 + ((k % U) - (U - 1) / 2))) / sr); }
    let vp = r() * 6; const vr = TAU * (5.1 + r() * 0.6) / sr, g = v * 0.5 / Math.sqrt(U), pf = r() * 6, pr = TAU * 0.13 / sr; let vm = 1;
    for (let i = 0; i < n; i++) {
      if ((i & 31) === 0) { const e = i < a ? i / a : 1, c = cut * (0.55 + 0.45 * e) * (1 + sweep * Math.sin(pf + pr * i)) * (0.6 + v * 0.6); fl.set(c, o.q || 0.8); fr.set(c * 1.04, o.q || 0.8); vp += vr * 32; vm = 1 + vib * Math.sin(vp) * Math.min(1, i / (0.4 * sr)); }
      let L = 0, R = 0; for (let k = 0; k < U; k++) { const d = dt[k] * vm; let p = ph[k] += d; if (p >= 1) p = ph[k] -= 1; L += 2 * p - 1 - blep(p, d); const d2 = dt[k + U] * vm; let q = ph[k + U] += d2; if (q >= 1) q = ph[k + U] -= 1; R += 2 * q - 1 - blep(q, d2); }
      let e = i < a ? i / a : 1; e = e * e * (3 - 2 * e); if (i > dN) { const u = 1 - (i - dN) / (rel * sr); e *= u * u; } S.L[i] = fl.p(L) * e * g; S.R[i] = fr.p(R) * e * g;
    }
    return n;
  }
  const strings = (m, dur, v, o, r) => pad(m, dur, v, { a: 0.18, rel: 0.45, cut: 3400, det: 0.0035, vib: 0.0032, sweep: 0.1, n: 3, ...o }, r);
  /** Breathy vowel ensemble for tender passages. */
  function choir(m, dur, v, o, r) {
    const n = pad(m, dur, v * 1.4, { a: 0.45, rel: 1.0, cut: 5200, det: 0.006, vib: 0.005, sweep: 0, n: 3 }, r); const F = o.vowel === 'a' ? [[700, 1], [1150, 0.6], [2700, 0.16]] : [[370, 1], [820, 0.45], [2500, 0.1]];
    for (const b of [S.L, S.R]) { const bs = F.map(([f, g]) => [new Biquad('bp', f * (1 + r.bi() * 0.03), 4.5, sr), g]), nz = new Biquad('bp', 3000, 0.7, sr); for (let i = 0; i < n; i++) { const x = b[i], env = Math.abs(x); let y = 0; for (const [q, g] of bs) y += q.p(x) * g; b[i] = y * 1.7 + nz.p(r.bi()) * env * 0.05; } }
    return n;
  }
  /** Section brass: saws through an opening filter, a hint of scoop into pitch. */
  function brass(m, dur, v, o, r) {
    const f = hz(m), rel = 0.14, n = begin(dur + rel), dN = dur * sr, fl = new SVF(sr), fr = new SVF(sr), U = 4, ph = [], de = []; for (let k = 0; k < U; k++) { ph.push(r()); de.push(1 + r.bi() * 0.004); } const A = (o.a ?? 0.028) * sr;
    let pit = 1; for (let i = 0; i < n; i++) { if ((i & 15) === 0) { const e = Math.min(1, i / A), dcy = 0.55 + 0.45 * Math.exp(-i / (0.25 * sr)); const c = 350 + (o.cut || 4200) * v * e * dcy; fl.set(c, 0.9); fr.set(c * 0.96, 0.9); pit = 1 - 0.022 * Math.exp(-i / (0.02 * sr)) + (i > 0.3 * sr ? 0.0025 * Math.sin(i / sr * TAU * 5.4) : 0); } let L = 0, R = 0; for (let k = 0; k < U; k++) { const d = f * de[k] * pit / sr; ph[k] += d; if (ph[k] >= 1) ph[k] -= 1; const x = 2 * ph[k] - 1 - blep(ph[k], d); if (k & 1) R += x; else L += x; } let e = Math.min(1, i / A); if (i > dN) { const u = 1 - (i - dN) / (rel * sr); e *= u * u; } S.L[i] = fl.p(L * 0.75 + R * 0.25) * e * v * 0.36; S.R[i] = fr.p(R * 0.75 + L * 0.25) * e * v * 0.36; }
    return n;
  }
  /** Plucked string (Karplus–Strong with pick position, stiffness-free body peaks). */
  function string(m, dur, v, o, r) {
    const f = hz(m), rel = o.rel ?? 0.12, n = begin(Math.min(dur + rel, 6)), dN = dur * sr, P = sr / f, N = Math.ceil(P) + 4, buf = new Float32Array(N); const br = o.bright ?? 0.5, pick = o.pick ?? 0.18, T = o.t60 ?? clamp(6 - (m - 40) * 0.07, 1.0, 6), rho = Math.pow(10, -3 / (f * T)), s = clamp(0.5 - br * 0.42, 0.04, 0.5);
    // excitation: noise burst shaped by pick softness, combed by pick position
    const ex = new Float32Array(N); const xl = new Biquad('lp', 900 + (br * 7000 + 1500) * (0.4 + v * 0.8), 0.7, sr); let mean = 0; for (let i = 0; i < Math.floor(P); i++) { ex[i] = xl.p(r.bi() * 0.6 + (i < P * pick ? 0.7 : -0.7 * pick / (1 - pick))); mean += ex[i]; } mean /= Math.floor(P); for (let i = 0; i < Math.floor(P); i++) ex[i] -= mean;
    const pk = Math.max(1, Math.floor(P * pick)); for (let i = 0; i < Math.floor(P); i++) buf[i] = ex[i] - 0.8 * ex[(i + pk) % Math.floor(P)];
    const D0 = P - s - 0.0, di = Math.floor(D0), df = D0 - di; let w = Math.floor(P) % N, last = 0; const vib = o.vib || 0; const mute = o.mute ? dec(o.mute) : 1; let me = 1;
    for (let i = 0; i < n; i++) { let d = di, fr = df; if (vib) { const dd = D0 * (1 + vib * Math.sin(i / sr * TAU * 5.3) * Math.min(1, i / (0.35 * sr))); d = Math.min(N - 3, Math.floor(dd)); fr = dd - d; } let a = w - d; if (a < 0) a += N; let b = a - 1; if (b < 0) b += N; const x = buf[a] * (1 - fr) + buf[b] * fr; const y = (x * (1 - s) + last * s) * rho; last = x; buf[w] = y; if (++w >= N) w = 0; let g = me; me *= mute; if (i > dN) { const u = 1 - (i - dN) / (rel * sr); g *= u > 0 ? u * u : 0; } S.L[i] = x * g * v; }
    const body = o.body || []; if (body.length) { const src = S.L; const fs = body.map(([bf, q, g]) => [new Biquad('bp', bf, q, sr), g]); for (let i = 0; i < n; i++) { const x = src[i]; let y = x * (o.dry ?? 0.7); for (const [q, g] of fs) y += q.p(x) * g; src[i] = y; } }
    if (o.drive) for (let i = 0; i < n; i++) S.L[i] = Math.tanh(S.L[i] * o.drive) / Math.sqrt(o.drive);
    return tail(mono(n), 0.01);
  }
  const nylon = (m, d, v, o, r) => string(m, d + 0.25, v * 0.9, { bright: 0.28, pick: 0.28, body: [[110, 3, 0.8], [215, 3, 0.55], [430, 2, 0.35]], rel: 0.35, ...o }, r);
  const steel = (m, d, v, o, r) => string(m, d + 0.1, v * 0.7, { bright: 0.8, pick: 0.13, body: [[190, 2, 0.35], [2600, 1.2, 0.4]], rel: 0.2, ...o }, r);
  const clean = (m, d, v, o, r) => string(m, d, v * 0.8, { bright: 0.62, pick: 0.09, body: [[700, 0.9, 0.5], [2300, 1, 0.45]], dry: 0.45, rel: 0.05, ...o }, r);
  /** Finger / slap bass: harmonically rich tone with a decaying low-pass, plus a solid fundamental. */
  function bass(m, dur, v, o, r) {
    const f = hz(m), rel = 0.07, n = begin(dur + rel), dN = dur * sr, fl = new SVF(sr), slap = o.slap || 0, d = f / sr; let p = 0.25, q = 0, e = 1; const de = dec(o.t60 || 3.2);
    const cut = (o.cut || 520) * (0.6 + v * 0.8), env = (1400 + slap * 3800) * v; const cl = new Biquad('bp', slap ? 2600 : 900, 1.2, sr);
    for (let i = 0; i < n; i++) { if ((i & 15) === 0) fl.set(cut + env * Math.exp(-i / ((slap ? 0.06 : 0.045) * sr)), 0.9 + slap * 0.9); p += d; if (p >= 1) p -= 1; q += TAU * d; const saw = 2 * p - 1 - blep(p, d), sq = p < 0.5 ? 1 : -1; let x = fl.p(saw * 0.7 + sq * 0.12) + Math.sin(q) * 0.62; if (i < 0.02 * sr) x += cl.p(r.bi()) * (0.5 + slap * 1.4) * v * (1 - i / (0.02 * sr)); let g = Math.min(1, i / (0.003 * sr)) * e; e *= de; if (i > dN) { const u = 1 - (i - dN) / (rel * sr); g *= u; } S.L[i] = Math.tanh(x * 1.1) * g * v * 0.72; }
    return mono(n);
  }
  /** Mono synth bass with resonant envelope filter. */
  function sbass(m, dur, v, o, r) {
    const f = hz(m), rel = 0.05, n = begin(dur + rel), dN = dur * sr, fl = new SVF(sr), d1 = f * 1.003 / sr, d2 = f * 0.997 / sr; let a = r(), b = r(), q = 0; const cut = o.cut || 260, env = (o.env ?? 1800) * v, dt = (o.d || 0.16) * sr;
    for (let i = 0; i < n; i++) { if ((i & 15) === 0) fl.set(cut + env * Math.exp(-i / dt), o.q || 1.6); a += d1; if (a >= 1) a -= 1; b += d2; if (b >= 1) b -= 1; q += TAU * f / sr; const x = (2 * a - 1 - blep(a, d1)) * 0.5 + (2 * b - 1 - blep(b, d2)) * 0.5; let g = Math.min(1, i / (0.002 * sr)); if (i > dN) g *= 1 - (i - dN) / (rel * sr); S.L[i] = Math.tanh(fl.p(x) * 1.3 + Math.sin(q) * 0.55) * g * v * 0.72; }
    return mono(n);
  }
  /** Expressive mono lead. opt.from = previous midi (glide), wave 'saw'|'pulse'|'tri', cut, vib */
  function lead(m, dur, v, o, r) {
    const f = hz(m), rel = o.rel ?? 0.16, n = begin(dur + rel), dN = dur * sr, fl = new SVF(sr), fr = new SVF(sr), from = o.from && o.glide !== 0 ? hz(o.from) / f : 1, gt = Math.max(1, (o.glide ?? 0.035) * sr), A = (o.a ?? 0.012) * sr; let a = r(), b = r(), q = r(); const pulse = o.wave === 'pulse', tri = o.wave === 'tri', vib = o.vib ?? 0.0045, cut = o.cut || 2600; let pm = 1;
    for (let i = 0; i < n; i++) {
      if ((i & 15) === 0) { const t = i / sr; pm = (1 + (from - 1) * Math.exp(-i / gt)) * (1 + vib * Math.sin(TAU * 5.6 * t) * clamp((t - 0.18) / 0.35, 0, 1)); const c = cut * (0.7 + 0.5 * v) * (1 + 0.8 * Math.exp(-i / (0.09 * sr))); fl.set(c, o.q || 1); fr.set(c * 1.03, o.q || 1); }
      const d = f * pm / sr, d2 = d * 1.0045; a += d; if (a >= 1) a -= 1; b += d2; if (b >= 1) b -= 1; q += d * 0.5; if (q >= 1) q -= 1; let x, y;
      if (pulse) { const w = 0.36; let a2 = a + w; if (a2 >= 1) a2 -= 1; let b2 = b + w; if (b2 >= 1) b2 -= 1; x = (a - a2) * 1 - (blep(a, d) - blep(a2, d)) * 0.5; y = (b - b2) - (blep(b, d2) - blep(b2, d2)) * 0.5; x *= 1.3; y *= 1.3; } else if (tri) { x = 4 * Math.abs(a - 0.5) - 1 + 0.12 * Math.sin(TAU * a * 2); y = 4 * Math.abs(b - 0.5) - 1 + 0.12 * Math.sin(TAU * b * 2); } else { x = 2 * a - 1 - blep(a, d); y = 2 * b - 1 - blep(b, d2); }
      let g = i < A ? i / A : 0.82 + 0.18 * Math.exp(-(i - A) / (0.2 * sr)); if (i > dN) { const u = 1 - (i - dN) / (rel * sr); g *= u * u; } S.L[i] = fl.p(x * 0.7 + y * 0.3) * g * v * 0.5; S.R[i] = fr.p(x * 0.3 + y * 0.7) * g * v * 0.5;
    }
    return n;
  }
  /** Breathy wooden flute. */
  function flute(m, dur, v, o, r) {
    const f = hz(m), rel = 0.14, n = begin(dur + rel), dN = dur * sr, A = (o.a ?? 0.055) * sr, bn = new Biquad('bp', f * 2, 2.2, sr), b2 = new Biquad('bp', 4200, 0.7, sr), pk = new Pink(r), from = o.from ? hz(o.from) / f : 0.985, w = TAU / sr; let p = 0, pm = 1, am = 1;
    for (let i = 0; i < n; i++) { if ((i & 15) === 0) { const t = i / sr, vi = clamp((t - 0.22) / 0.4, 0, 1); pm = (1 + (from - 1) * Math.exp(-i / (0.03 * sr))) * (1 + 0.0055 * vi * Math.sin(TAU * 5.0 * t)); am = 1 + 0.12 * vi * Math.sin(TAU * 5.0 * t + 0.8); } p += w * f * pm; let e = i < A ? i / A : 1; e = Math.sin(e * 1.5708); if (i > dN) { const u = 1 - (i - dN) / (rel * sr); e *= u * u; } const ny = pk.p(), ch = Math.exp(-i / (0.035 * sr)); const x = Math.sin(p) + (0.28 + 0.2 * v) * Math.sin(2 * p + 0.3) * am + 0.11 * Math.sin(3 * p) * v + 0.04 * Math.sin(4 * p); S.L[i] = (x * am * 0.42 + bn.p(ny) * (0.5 + ch * 1.4) + b2.p(ny) * (0.06 + ch * 0.25)) * e * v; }
    return mono(n);
  }
  /** Reed: harmonica / soprano-sax-like colour. Gentle buzz through moving formants. */
  function reed(m, dur, v, o, r) {
    const f = hz(m), rel = 0.12, n = begin(dur + rel), dN = dur * sr, A = (o.a ?? 0.04) * sr, F = [[Math.max(520, f * 1.02), 1.6, 1], [1250, 2.2, 0.55], [2650, 2.6, 0.3]].map(([a, q, g]) => [new Biquad('bp', a, q, sr), g]), br = new Biquad('bp', 3400, 0.8, sr), from = o.from ? hz(o.from) / f : 0.97; let p = 0, pm = 1, am = 1; const lp = new SVF(sr);
    for (let i = 0; i < n; i++) { if ((i & 15) === 0) { const t = i / sr, vi = clamp((t - 0.25) / 0.45, 0, 1); pm = (1 + (from - 1) * Math.exp(-i / (0.028 * sr))) * (1 + 0.006 * vi * Math.sin(TAU * 5.2 * t)); am = 1 + 0.1 * vi * Math.sin(TAU * 5.2 * t); lp.set((1400 + 3600 * v) * Math.min(1, 0.4 + i / A * 0.6), 0.8); } const d = f * pm / sr; p += d; if (p >= 1) p -= 1; const saw = 2 * p - 1 - blep(p, d); const sh = Math.tanh(saw * 1.4 + 0.35) - 0.3; let y = sh * 0.25; for (const [q, g] of F) y += q.p(sh) * g; let e = i < A ? i / A : 1; e = Math.sin(e * 1.5708); if (i > dN) { const u = 1 - (i - dN) / (rel * sr); e *= u * u; } S.L[i] = (lp.p(y) * am + br.p(r.bi()) * 0.03) * e * v * 0.42; }
    return mono(n);
  }
  /** FM bells / celesta / music box. opt.ratio, opt.index, opt.t60 */
  function bell(m, dur, v, o, r) {
    const f = hz(m), T = o.t60 || 2.4, n = begin(Math.min(T, 6)), ra = o.ratio || 3.5, w = TAU * f / sr, d = dec(T), di = dec(T * 0.35); let e = v * 0.5, I = (o.index ?? 1.1) * (0.5 + v), p = 0, q = 0, p2 = 0; const A = 0.001 * sr;
    for (let i = 0; i < n; i++) { p += w; q += w * ra; p2 += w * 2.003; const g = i < A ? i / A : 1; const s = Math.sin(q) * I; S.L[i] = (Math.sin(p + s) + 0.25 * Math.sin(p2)) * e * g; S.R[i] = (Math.sin(p + s * 0.8 + 0.3) + 0.25 * Math.sin(p2 + 0.5)) * e * g; e *= d; I *= di; }
    return tail(n, 0.05);
  }
  function mallet(m, dur, v, o, r) {                                        // vibraphone (metal=1) or marimba
    const f = hz(m), me = o.metal ?? 1, n = begin(me ? Math.min(4, dur + 1.6) : 1.1), dN = me ? (dur + 0.4) * sr : 1e9, P = me ? [[1, 1, 4], [3.98, 0.28, 1.2], [10.1, 0.07, 0.3]] : [[1, 1, 0.9], [3.92, 0.35, 0.22], [9.2, 0.12, 0.07]];
    for (const [k, a, T] of P) { const w = TAU * f * k / sr; if (f * k > sr * 0.45) continue; let e = a * v * 0.6, p = 0; const d = dec(T * clamp(1.4 - (m - 55) / 50, 0.4, 1.4)); for (let i = 0; i < n; i++) { p += w; const tr = me ? 1 + 0.3 * Math.sin(i / sr * TAU * 5.2) : 1; let g = i > dN ? Math.max(0, 1 - (i - dN) / (0.4 * sr)) : 1; S.L[i] += Math.sin(p) * e * tr * g; S.R[i] += Math.sin(p) * e * (2 - tr) * g; e *= d; } }
    const kn = new Biquad('bp', me ? 1800 : 700, 1, sr); for (let i = 0; i < 0.015 * sr; i++) { const x = kn.p(r.bi()) * v * 0.35 * (1 - i / (0.015 * sr)); S.L[i] += x; S.R[i] += x; } return tail(n, 0.05);
  }
  function organ(m, dur, v, o, r) {
    const f = hz(m), rel = 0.06, n = begin(dur + rel), dN = dur * sr, H = o.bars || [[0.5, 0.5], [1, 1], [1.5, 0.35], [2, 0.5], [3, 0.25], [4, 0.18]]; const lr = TAU * (o.leslie || 5.8) / sr;
    for (const [k, a] of H) { const w = TAU * f * k / sr; let p = r() * 6; for (let i = 0; i < n; i++) { const l = Math.sin(i * lr); p += w * (1 + 0.0016 * l); const x = Math.sin(p) * a * 0.2 * v; S.L[i] += x * (1 + 0.25 * l); S.R[i] += x * (1 - 0.25 * l); } }
    for (let i = 0; i < n; i++) { let g = Math.min(1, i / (0.004 * sr)); if (i > dN) g *= 1 - (i - dN) / (rel * sr); S.L[i] *= g; S.R[i] *= g; } return n;
  }
  /** Wide supersaw stab/pluck for the night-drive station. */
  function supersaw(m, dur, v, o, r) {
    const f = hz(m), rel = o.rel ?? 0.2, n = begin(dur + rel), dN = dur * sr, U = 7, sp = [-0.011, -0.0063, -0.002, 0, 0.0019, 0.0062, 0.0108], ph = sp.map(() => r()), fl = new SVF(sr), fr = new SVF(sr), dt = (o.d || 0.22) * sr;
    for (let i = 0; i < n; i++) { if ((i & 15) === 0) { const c = (o.cut || 900) + (o.env ?? 5200) * v * Math.exp(-i / dt); fl.set(c, o.q || 0.9); fr.set(c, o.q || 0.9); } let L = 0, R = 0; for (let k = 0; k < U; k++) { const d = f * (1 + sp[k]) / sr; let p = ph[k] + d; if (p >= 1) p -= 1; ph[k] = p; const x = 2 * p - 1 - blep(p, d), pn = 0.5 + 0.45 * ((k * 3) % 7 / 3 - 1); L += x * pn; R += x * (1 - pn); } let g = Math.min(1, i / ((o.a ?? 0.004) * sr)); if (i > dN) { const u = 1 - (i - dN) / (rel * sr); g *= u * u; } S.L[i] = fl.p(L) * g * v * 0.2; S.R[i] = fr.p(R) * g * v * 0.2; }
    return n;
  }

  // ---- drums. opt lets every kit choose its own size and tone -------------------------------------------------------
  const drum = {
    kick(v, o, r) { const n = begin(o.len || 0.42), f0 = o.f0 || 48, f1 = o.f1 || 190, dp = (o.sweep || 0.028) * sr, de = dec(o.t60 || 0.42), cl = new Biquad('bp', o.click || 2400, 0.8, sr); let p = 0, e = 1; for (let i = 0; i < n; i++) { p += TAU * (f0 + (f1 - f0) * Math.exp(-i / dp) + 260 * Math.exp(-i / (0.0025 * sr))) / sr; let x = Math.sin(p) * e; if (i < 0.012 * sr) x += cl.p(r.bi()) * (o.clickAmp ?? 0.55) * (1 - i / (0.012 * sr)); S.L[i] = Math.tanh(x * (o.drive || 1.5)) * v * 0.85; e *= de; } return tail(mono(n), 0.02); },
    snare(v, o, r) { const n = begin(o.len || 0.4), f = o.f || 185, t = o.tone ?? 0.6, dn = dec(o.t60 || 0.24), db = dec(0.13), hp = new Biquad('hp', o.hp || 1400, 0.7, sr), pk = new Biquad('pk', 4800, 0.8, sr, 4); let a = 0, b = 0, en = 1, eb = 1; for (let i = 0; i < n; i++) { const bend = 1 + 0.5 * Math.exp(-i / (0.006 * sr)); a += TAU * f * bend / sr; b += TAU * f * 1.62 * bend / sr; const nz = pk.p(hp.p(r.bi())) * en; S.L[i] = ((Math.sin(a) + 0.5 * Math.sin(b)) * eb * t + nz * (o.noise ?? 0.6)) * v * 0.62; en *= dn; eb *= db; } if (o.gate) { const g0 = o.gate * sr; for (let i = Math.floor(g0); i < n; i++) S.L[i] *= Math.exp(-(i - g0) / (0.012 * sr)); } return tail(mono(n), 0.02); },
    rim(v, o, r) { const n = begin(0.09); D.modes(S.L, sr, 0, [[480, 0.5, 0.05], [1720, 0.9, 0.035], [2480, 0.4, 0.02]], v * 0.7); return tail(mono(n), 0.01); },
    clap(v, o, r) { const n = begin(0.34), bl = new Biquad('bp', 1250, 1.1, sr), br = new Biquad('bp', 1500, 1.0, sr), hp = new Biquad('hp', 700, 0.7, sr); for (let i = 0; i < n; i++) { const t = i / sr; let e = 0; for (const s of [0, 0.011, 0.023]) if (t >= s) e = Math.max(e, Math.exp(-(t - s) / 0.006)); if (t > 0.03) e = Math.max(e, 0.75 * Math.exp(-(t - 0.03) / 0.055)); const w = hp.p(r.bi()); S.L[i] = bl.p(w) * e * v * 1.7; S.R[i] = br.p(w * 0.7 + r.bi() * 0.3) * e * v * 1.7; } return tail(n, 0.02); },
    hat(v, o, r) { const open = o.open || 0, T = open ? (o.ot || 0.32) : (o.t || 0.055), n = begin(T * 1.3 + 0.01), F = [205.3, 304.4, 369.6, 522.7, 540, 800].map((f) => f * (o.pitch || 1.6)), ph = F.map(() => r()), hp = new Biquad('hp', o.hp || 7200, 0.8, sr), pk = new Biquad('pk', 9500, 1, sr, 3), de = dec(T); let e = 1; for (let i = 0; i < n; i++) { let x = 0; for (let k = 0; k < 6; k++) { ph[k] += F[k] / sr; if (ph[k] >= 1) ph[k] -= 1; x += ph[k] < 0.5 ? 1 : -1; } S.L[i] = pk.p(hp.p(x * 0.09 + r.bi() * 0.55)) * e * v * 0.42 * Math.min(1, i / 12); e *= de; } return tail(mono(n), 0.01); },
    ride(v, o, r) { const n = begin(1.5); const L = []; for (let k = 0; k < 14; k++) L.push([2300 + k * 517 + r() * 160, 0.16 / (1 + k * 0.12), 0.35 + r() * 0.9]); L.push([1050, 0.25, 0.3]); D.modes(S.L, sr, 0, L, v * 0.3); const hp = new Biquad('hp', 6000, 0.7, sr); let e = 1; const d = dec(0.5); for (let i = 0; i < n; i++) { S.L[i] += hp.p(r.bi()) * e * v * 0.05; e *= d; } return tail(mono(n), 0.1); },
    crash(v, o, r) { const n = begin(o.len || 2.4), a = new Biquad('hp', 3800, 0.6, sr), b = new Biquad('hp', 4200, 0.6, sr), pk = new Biquad('pk', 6200, 0.8, sr, 5), pk2 = new Biquad('pk', 7600, 0.8, sr, 5), d = dec((o.len || 2.4) * 0.8); let e = 1; for (let i = 0; i < n; i++) { const g = e * (0.7 + 0.5 * Math.exp(-i / (0.05 * sr))) * v * 0.2; S.L[i] = pk.p(a.p(r.bi())) * g; S.R[i] = pk2.p(b.p(r.bi())) * g; e *= d; } return tail(n, 0.2); },
    shaker(v, o, r) { const n = begin(0.11), hp = new Biquad('bp', 6800, 0.9, sr); for (let i = 0; i < n; i++) { const t = i / n; S.L[i] = hp.p(r.bi()) * Math.sin(Math.PI * Math.pow(t, 0.6)) * v * 0.42; } return mono(n); },
    tom(v, o, r) { const n = begin(0.6), f = o.f || 110, de = dec(0.5), hp = new Biquad('bp', 1800, 0.8, sr); let p = 0, e = 1; for (let i = 0; i < n; i++) { p += TAU * f * (1 + 0.9 * Math.exp(-i / (0.03 * sr))) / sr; S.L[i] = Math.tanh((Math.sin(p) + 0.25 * Math.sin(p * 1.5)) * 1.4) * e * v * 0.62 + hp.p(r.bi()) * v * 0.22 * Math.exp(-i / (0.02 * sr)); e *= de; } return tail(mono(n), 0.05); },
    conga(v, o, r) { const n = begin(0.34), f = o.f || 220, de = dec(o.slap ? 0.1 : 0.3), bp = new Biquad('bp', o.slap ? 2100 : 900, 1, sr); let p = 0, e = 1; for (let i = 0; i < n; i++) { p += TAU * f * (1 + 0.18 * Math.exp(-i / (0.012 * sr))) / sr; S.L[i] = (Math.sin(p) + 0.35 * Math.sin(p * 1.58)) * e * v * 0.5 + bp.p(r.bi()) * v * (o.slap ? 0.9 : 0.35) * Math.exp(-i / (0.006 * sr)); e *= de; } return tail(mono(n), 0.02); },
    taiko(v, o, r) { const n = begin(1.1), f = o.f || 62, de = dec(0.9), lp = new Biquad('lp', 900, 0.7, sr); let p = 0, e = 1; for (let i = 0; i < n; i++) { p += TAU * f * (1 + 0.7 * Math.exp(-i / (0.02 * sr))) / sr; S.L[i] = Math.tanh((Math.sin(p) + 0.45 * Math.sin(p * 1.59) * Math.exp(-i / (0.12 * sr)) + 0.3 * Math.sin(p * 2.14) * Math.exp(-i / (0.07 * sr))) * 1.5) * e * v * 0.7 + lp.p(r.bi()) * v * 0.7 * Math.exp(-i / (0.018 * sr)); e *= de; } return tail(mono(n), 0.1); },
    tamb(v, o, r) { const n = begin(0.16), hp = new Biquad('hp', 6500, 0.9, sr); for (let i = 0; i < n; i++) { const t = i / sr; S.L[i] = hp.p(r.bi()) * (Math.exp(-t / 0.03) + 0.4 * Math.exp(-Math.abs(t - 0.03) / 0.02)) * v * 0.32; } return tail(mono(n), 0.02); },
    /** noise swell into a new section */
    riser(v, o, r) { const n = begin(o.len || 2), a = new SVF(sr), b = new SVF(sr); for (let i = 0; i < n; i++) { const t = i / n; if ((i & 31) === 0) { a.set(400 + 7000 * t * t, 1.4); b.set(450 + 7400 * t * t, 1.4); } a.p(r.bi()); b.p(r.bi()); S.L[i] = a.bp * t * t * v * 0.3; S.R[i] = b.bp * t * t * v * 0.3; } return tail(n, 0.01); },
  };
  return { S, inst: { epiano, dxpiano, piano, pad, strings, choir, brass, nylon, steel, clean, string, bass, sbass, lead, flute, reed, bell, mallet, organ, supersaw }, drum };
}
