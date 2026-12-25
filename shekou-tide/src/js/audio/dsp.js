// Low level DSP toolbox. Written as one self-contained factory because its source text is also
// evaluated inside a Worker (blob URL) — so nothing in here may reference module scope.
export function dspFactory() {
  const TAU = Math.PI * 2;
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const db = (d) => Math.pow(10, d / 20);
  function rng(seed) {
    let s = (seed >>> 0) || 1;
    const f = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    f.bi = () => f() * 2 - 1; f.range = (a, b) => a + (b - a) * f(); f.pick = (a) => a[Math.floor(f() * a.length)]; f.chance = (p) => f() < p; f.int = (a, b) => a + Math.floor(f() * (b - a + 1));
    f.gauss = () => (f() + f() + f() + f() - 2) * 1.0;
    return f;
  }
  /** RBJ biquad with the usual shapes. */
  class Biquad {
    constructor(type, f, q, sr, gainDb) { this.x1 = this.x2 = this.y1 = this.y2 = 0; this.sr = sr; this.set(type, f, q, gainDb || 0); }
    set(type, f, q, gainDb) {
      const w = TAU * clamp(f, 5, this.sr * 0.49) / this.sr, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q), A = Math.pow(10, (gainDb || 0) / 40); let b0, b1, b2, a0, a1, a2;
      if (type === 'lp') { b1 = 1 - c; b0 = b2 = b1 / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
      else if (type === 'hp') { b1 = -(1 + c); b0 = b2 = (1 + c) / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
      else if (type === 'bp') { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
      else if (type === 'pk') { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A; }
      else if (type === 'ls') { const r = 2 * Math.sqrt(A) * al; b0 = A * ((A + 1) - (A - 1) * c + r); b1 = 2 * A * ((A - 1) - (A + 1) * c); b2 = A * ((A + 1) - (A - 1) * c - r); a0 = (A + 1) + (A - 1) * c + r; a1 = -2 * ((A - 1) + (A + 1) * c); a2 = (A + 1) + (A - 1) * c - r; }
      else { const r = 2 * Math.sqrt(A) * al; b0 = A * ((A + 1) + (A - 1) * c + r); b1 = -2 * A * ((A - 1) + (A + 1) * c); b2 = A * ((A + 1) + (A - 1) * c - r); a0 = (A + 1) - (A - 1) * c + r; a1 = 2 * ((A - 1) - (A + 1) * c); a2 = (A + 1) - (A - 1) * c - r; }
      this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = a1 / a0; this.a2 = a2 / a0; return this;
    }
    p(x) { const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2; this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y; return y; }
    run(a, n = a.length) { let { b0, b1, b2, a1, a2, x1, x2, y1, y2 } = this; for (let i = 0; i < n; i++) { const x = a[i], y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; a[i] = y; } this.x1 = x1; this.x2 = x2; this.y1 = Math.abs(y1) < 1e-20 ? 0 : y1; this.y2 = Math.abs(y2) < 1e-20 ? 0 : y2; return a; }
  }
  /** Zero-delay state variable filter; cutoff may move every sample without zipper noise. */
  class SVF {
    constructor(sr) { this.sr = sr; this.a = this.b = 0; this.lp = this.bp = this.hp = 0; this.g = 0; this.k = 1; this.set(1000, 0.7); }
    set(f, q) { this.g = Math.tan(Math.PI * clamp(f, 10, this.sr * 0.45) / this.sr); this.k = 1 / q; this.d = 1 / (1 + this.g * (this.g + this.k)); }
    p(x) { const v3 = x - this.b, v1 = this.d * (this.a + this.g * v3), v2 = this.b + this.g * v1; this.a = 2 * v1 - this.a; this.b = 2 * v2 - this.b; this.lp = v2; this.bp = v1; this.hp = x - this.k * v1 - v2; return v2; }
  }
  const blep = (t, dt) => { if (t < dt) { t /= dt; return t + t - t * t - 1; } if (t > 1 - dt) { t = (t - 1) / dt; return t * t + t + t + 1; } return 0; };
  class Pink { constructor(r) { this.r = r; this.a = this.b = this.c = 0; } p() { const w = this.r() * 2 - 1; this.a = 0.99765 * this.a + w * 0.0990460; this.b = 0.96300 * this.b + w * 0.2965164; this.c = 0.57000 * this.c + w * 1.0526913; return (this.a + this.b + this.c + w * 0.1848) * 0.22; } }
  /** Eight line feedback delay network with a short diffuser in front: lush, no metallic ring. */
  class Verb {
    constructor(sr, { t60 = 2, damp = 5000, pre = 0.02, size = 1, low = 1 } = {}) {
      this.sr = sr; const L = [0.0297, 0.0371, 0.0411, 0.0437, 0.0533, 0.0599, 0.0673, 0.0719];
      this.len = L.map((s) => Math.round(s * size * sr)); this.buf = this.len.map((l) => new Float32Array(l + 64)); this.pos = new Int32Array(8); this.lp = new Float64Array(8); this.hpS = new Float64Array(8);
      this.g = this.len.map((l) => Math.pow(10, -3 * l / sr / t60)); this.dc = 1 - Math.exp(-TAU * damp / sr); this.low = low;
      this.pre = new Float32Array(Math.max(1, Math.round(pre * sr))); this.pp = 0; this.ap = [0.0047, 0.0036, 0.0127, 0.0093].map((s) => ({ b: new Float32Array(Math.round(s * sr)), i: 0 })); this.ph = 0;
      this.hl = 0; this.hr = 0; this.hc = 1 - Math.exp(-TAU * 160 / sr); this.o = new Float64Array(8);
    }
    /** input mono buffer, adds wet into outL/outR */
    add(inp, outL, outR, n, gain) {
      const { buf, pos, len, lp, g, o, pre, ap, dc, hc } = this; const inc = TAU * 0.23 / this.sr;
      for (let i = 0; i < n; i++) {
        let x = pre[this.pp]; pre[this.pp] = inp[i] + 1e-18; if (++this.pp >= pre.length) this.pp = 0;
        for (let a = 0; a < 4; a++) { const A = ap[a], d = A.b[A.i], v = x - 0.62 * d; A.b[A.i] = v; x = d + 0.62 * v; if (++A.i >= A.b.length) A.i = 0; }
        let sum = 0; this.ph += inc; const mod = 6 + 5 * Math.sin(this.ph), mi = mod | 0, mf = mod - mi;
        for (let k = 0; k < 8; k++) {
          const B = buf[k], N = B.length; let p = pos[k] - len[k]; if (p < 0) p += N; let v;
          if (k < 2) { let q = p + (k ? 12 - mi : mi); q %= N; const q2 = q + 1 >= N ? 0 : q + 1; v = k ? B[q] : B[q] * (1 - mf) + B[q2] * mf; if (k) v = B[q] * mf + B[q2] * (1 - mf); } else v = B[p];
          lp[k] += dc * (v - lp[k]); v = lp[k] * g[k]; o[k] = v; sum += v;
        }
        sum *= 0.25;
        for (let k = 0; k < 8; k++) { buf[k][pos[k]] = o[k] - sum + x * (k & 1 ? 0.5 : -0.5); if (++pos[k] >= buf[k].length) pos[k] = 0; }
        let l = o[0] + o[2] - o[4] + o[6], r = o[1] - o[3] + o[5] + o[7]; this.hl += hc * (l - this.hl); this.hr += hc * (r - this.hr);
        outL[i] += (l - this.hl) * gain; outR[i] += (r - this.hr) * gain;
      }
    }
  }
  /** Three-tap ensemble chorus, stereo out, in place on L/R. */
  class Chorus {
    constructor(sr, { rate = 0.6, depth = 0.0022, delay = 0.009, mix = 0.5 } = {}) { this.sr = sr; this.N = 4096; this.bl = new Float32Array(this.N); this.br = new Float32Array(this.N); this.w = 0; this.ph = 0; this.rate = rate; this.depth = depth * sr; this.delay = delay * sr; this.mix = mix; }
    run(L, R, n) {
      const M = this.N - 1, inc = TAU * this.rate / this.sr, { bl, br, mix, depth, delay } = this; let w = this.w, ph = this.ph;
      for (let i = 0; i < n; i++) {
        bl[w & M] = L[i]; br[w & M] = R[i]; ph += inc;
        const s = Math.sin(ph), c = Math.sin(ph * 1.31 + 2.1); let d = delay + depth * s, k = d | 0, f = d - k; const a = bl[(w - k) & M] * (1 - f) + bl[(w - k - 1) & M] * f;
        d = delay + depth * c; k = d | 0; f = d - k; const b = br[(w - k) & M] * (1 - f) + br[(w - k - 1) & M] * f;
        d = delay * 1.4 - depth * s; k = d | 0; f = d - k; const m = (bl[(w - k) & M] + br[(w - k) & M]) * 0.5;
        L[i] = L[i] * (1 - mix * 0.5) + (a + m * 0.6) * mix; R[i] = R[i] * (1 - mix * 0.5) + (b - m * 0.6) * mix; w++;
      }
      this.w = w; this.ph = ph;
    }
  }
  /** Ping-pong delay with a filtered feedback path; reads a mono send and adds to L/R. */
  class Echo {
    constructor(sr, time, fb = 0.4, tone = 3000) { this.n = Math.max(1, Math.round(time * sr)); this.a = new Float32Array(this.n); this.b = new Float32Array(this.n); this.i = 0; this.fb = fb; this.c = 1 - Math.exp(-TAU * tone / sr); this.l = 0; this.h = 0; }
    add(inp, L, R, n, gain) { for (let k = 0; k < n; k++) { const x = this.a[this.i], y = this.b[this.i]; this.l += this.c * (y - this.l); this.h += 0.02 * (this.l - this.h); this.a[this.i] = inp[k] + (this.l - this.h) * this.fb; this.b[this.i] = x; L[k] += x * gain; R[k] += y * gain; if (++this.i >= this.n) this.i = 0; } }
  }
  /** Tape: slow wow, faster flutter, gentle saturation, rolled-off top. */
  class Tape {
    constructor(sr, { wow = 0.0006, flutter = 0.00008, drive = 1.2, tone = 9000 } = {}) { this.sr = sr; this.N = 4096; this.l = new Float32Array(this.N); this.r = new Float32Array(this.N); this.w = 0; this.p = 0; this.q = 0; this.wow = wow * sr; this.fl = flutter * sr; this.drive = drive; this.fL = new Biquad('lp', tone, 0.6, sr); this.fR = new Biquad('lp', tone, 0.6, sr); }
    run(L, R, n) {
      const M = this.N - 1, a = TAU * 0.47 / this.sr, b = TAU * 6.3 / this.sr, g = this.drive, ig = 1 / Math.tanh(g) * 0.9;
      for (let i = 0; i < n; i++) {
        this.l[this.w & M] = L[i]; this.r[this.w & M] = R[i]; this.p += a; this.q += b;
        const d = 4 + this.wow * (1.2 + Math.sin(this.p) + 0.4 * Math.sin(this.p * 2.7)) + this.fl * (1 + Math.sin(this.q)), k = d | 0, f = d - k, x = this.w++;
        L[i] = Math.tanh(g * (this.l[(x - k) & M] * (1 - f) + this.l[(x - k - 1) & M] * f)) * ig; R[i] = Math.tanh(g * (this.r[(x - k) & M] * (1 - f) + this.r[(x - k - 1) & M] * f)) * ig;
      }
      this.fL.run(L, n); this.fR.run(R, n);
    }
  }
  /** Stereo feed-forward compressor. */
  class Comp {
    constructor(sr, { thr = -18, ratio = 3, att = 0.01, rel = 0.15, makeup = 0 } = {}) { this.t = thr; this.s = 1 - 1 / ratio; this.a = 1 - Math.exp(-1 / (att * sr)); this.r = 1 - Math.exp(-1 / (rel * sr)); this.m = db(makeup); this.e = 1e-6; this.g = 1; }
    run(L, R, n) { let g = this.g; for (let i = 0; i < n; i++) { const x = Math.max(Math.abs(L[i]), Math.abs(R[i])), k = x > this.e ? this.a : this.r; this.e += k * (x - this.e); if ((i & 7) === 0) { const d = 20 * Math.log10(this.e + 1e-9) - this.t; g = d > 0 ? Math.pow(10, -d * this.s / 20) : 1; } this.g += 0.05 * (g - this.g); const y = this.g * this.m; L[i] *= y; R[i] *= y; } }
  }
  const soft = (x) => { const a = Math.abs(x); if (a < 0.6) return x; const y = 0.6 + 0.38 * Math.tanh((a - 0.6) / 0.38); return x < 0 ? -y : y; };
  /** Struck resonant body: list of [freq, amp, decaySeconds]. Adds into out from sample `at`. */
  function modes(out, sr, at, list, gain) {
    for (const [f, a, d] of list) {
      if (f > sr * 0.45 || f < 15) continue; const w = TAU * f / sr, k = Math.exp(-6.9 / (d * sr)), n = Math.min(out.length - at, (d * 1.1 * sr) | 0); let y1 = Math.sin(-w) , y2 = Math.sin(-2 * w), c = 2 * Math.cos(w), e = a * gain;
      for (let i = 0; i < n; i++) { const y = c * y1 - y2; y2 = y1; y1 = y; out[at + i] += y * e; e *= k; }
    }
  }
  function normalise(a, peak = 0.9) { let m = 0; for (const b of a) for (let i = 0; i < b.length; i++) { const v = Math.abs(b[i]); if (v > m) m = v; } if (m > 0) { const g = peak / m; for (const b of a) for (let i = 0; i < b.length; i++) b[i] *= g; } return a; }
  return { TAU, hz, clamp, db, rng, Biquad, SVF, blep, Pink, Verb, Chorus, Echo, Tape, Comp, soft, modes, normalise };
}
