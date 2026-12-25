// Engine sound model. One self-contained factory: its source runs inside an AudioWorklet (real time) and, when worklets are refused,
// the same code pre-renders loops for a sampler fallback. Nothing in here may touch module scope.
//
// Combustion: a crank phase fires cylinders in their real order (uneven for the V8 / boxer / twins). Every firing pushes a pressure pulse with
// its own small random strength into one of two exhaust pipes (delay lines with an inverting open end = pipe resonance), then a muffler.
// Intake noise, valve-train tick, turbo, gears and diesel knock ride on top. Electric: motor orders + inverter tone. Boats: exhaust gargles through water.
export function engineFactory() {
  const TAU = Math.PI * 2;
  // cyl: firing offsets in crank cycles (720°, or 360° for two-strokes), pipe: metres of the two exhaust branches, muf: muffler cut-off Hz, res: body resonances [Hz,Q,gain]
  const types = {
    hatch:    { idle: 850, red: 6500, fire: [0, .25, .5, .75], pipe: [1.7, 1.9], fb: .62, muf: 520, open: 2400, body: [[92, 2.2, .9], [210, 2, .6], [480, 1.6, .35]], intake: .34, tick: .12, rough: .16, vol: .8 },
    sedan:    { idle: 760, red: 6200, fire: [0, .25, .5, .75], pipe: [2.3, 2.45], fb: .6, muf: 400, open: 2000, body: [[78, 2, 1], [165, 2, .55], [390, 1.6, .3]], intake: .26, tick: .07, rough: .1, turbo: .25, vol: .72 },
    taxi:     { idle: 780, red: 5800, fire: [0, .25, .5, .75], pipe: [2.0, 2.3], fb: .64, muf: 430, open: 2000, body: [[84, 2.4, 1], [190, 2, .6], [560, 2, .35]], intake: .28, tick: .2, rough: .22, vol: .8 },
    suv:      { idle: 680, red: 5800, fire: [0, .17, .333, .5, .67, .833], pipe: [2.5, 2.8], fb: .6, muf: 380, open: 1900, body: [[66, 2, 1.1], [150, 2, .6], [340, 1.6, .3]], intake: .3, tick: .06, rough: .1, turbo: .35, vol: .85 },
    mpv:      { idle: 720, red: 5600, fire: [0, .25, .5, .75], pipe: [2.5, 2.7], fb: .56, muf: 340, open: 1600, body: [[72, 2, 1], [160, 2, .5]], intake: .24, tick: .08, rough: .1, vol: .72 },
    van:      { idle: 900, red: 5600, fire: [0, .245, .5, .762], pipe: [1.25, 1.6], fb: .72, muf: 760, open: 2900, body: [[104, 3, 1], [235, 3, .9], [620, 3, .55], [1350, 4, .22]], intake: .3, tick: .34, rough: .38, rattle: .5, vol: .92 },
    dessert:  { idle: 820, red: 5200, fire: [0, .248, .5, .757], pipe: [1.5, 1.8], fb: .68, muf: 620, open: 2300, body: [[92, 3, 1], [215, 3, .8], [540, 3, .45]], intake: .26, tick: .28, rough: .28, rattle: .35, vol: .85 },
    minitruck:{ idle: 760, red: 4600, fire: [0, .25, .5, .75], pipe: [1.7, 1.9], fb: .66, muf: 560, open: 1900, body: [[80, 2.5, 1], [180, 2.4, .8], [430, 2, .4]], intake: .2, tick: .2, rough: .26, knock: .55, rattle: .25, vol: .9 },
    sport:    { idle: 880, red: 8000, fire: [0, .125, .25, .375, .5, .625, .75, .875], bank: [0, 1, 0, 0, 1, 0, 1, 1], pipe: [1.15, 1.32], fb: .74, muf: 1100, open: 5200, body: [[88, 1.8, 1], [240, 1.6, .8], [620, 1.4, .6], [1500, 1.4, .35]], intake: .5, tick: .04, rough: .16, crackle: 1, turbo: .15, edge: .95, vol: .95 },
    roadster: { idle: 900, red: 7200, fire: [0, .21, .5, .71], bank: [0, 1, 0, 1], pipe: [1.2, 1.75], fb: .72, muf: 950, open: 4200, body: [[96, 2, 1], [260, 2, .75], [700, 1.6, .45]], intake: .5, tick: .1, rough: .2, crackle: .7, edge: .9, vol: .95 },
    patrol:   { idle: 780, red: 6600, fire: [0, .17, .333, .5, .67, .833], pipe: [1.8, 2.0], fb: .66, muf: 640, open: 3000, body: [[80, 2, 1], [190, 1.8, .7], [480, 1.6, .4]], intake: .36, tick: .05, rough: .1, turbo: .5, vol: .9 },
    truck:    { idle: 560, red: 2300, fire: [0, .166, .333, .5, .667, .833], pipe: [3.0, 3.5], fb: .7, muf: 620, open: 2000, body: [[52, 2.4, 1.2], [118, 2.4, 1], [290, 2, .6], [760, 2, .25]], intake: .24, tick: .2, rough: .2, knock: 1, turbo: 1, rattle: .35, vol: 1.1 },
    bus:      { idle: 600, red: 2400, fire: [0, .166, .333, .5, .667, .833], pipe: [3.4, 3.7], fb: .62, muf: 420, open: 1300, body: [[48, 2.4, 1.2], [105, 2.4, 1], [240, 2, .5]], intake: .18, tick: .1, rough: .14, knock: .55, turbo: .7, edge: .35, vol: 1.05 },
    scooter:  { idle: 1600, red: 8200, fire: [0, .5], two: true, pipe: [.55, .55], fb: .78, muf: 1500, open: 4200, body: [[190, 3, 1], [520, 3, .8], [1180, 3, .5]], intake: .3, tick: .25, rough: .3, rattle: .3, vol: .62 },
    jetski:   { idle: 1500, red: 7600, fire: [0, .333, .667], two: true, pipe: [.62, .7], fb: .76, muf: 1300, open: 3800, body: [[130, 2.4, 1], [340, 2.4, .9], [900, 2, .4]], intake: .34, tick: .06, rough: .24, water: 1, vol: .85 },
    speedboat:{ idle: 700, red: 5600, fire: [0, .125, .25, .375, .5, .625, .75, .875], bank: [0, 1, 0, 0, 1, 0, 1, 1], pipe: [1.5, 1.8], fb: .7, muf: 700, open: 2800, body: [[62, 2, 1.2], [150, 2, .9], [420, 1.8, .4]], intake: .3, tick: .05, rough: .24, water: .8, vol: 1 },
    oldboat:  { idle: 300, red: 1150, fire: [0, .52], pipe: [2.6, 2.9], fb: .74, muf: 900, open: 1700, body: [[70, 3.2, 1.3], [165, 3, 1], [410, 3, .5]], intake: .1, tick: .34, rough: .3, knock: .9, water: .35, rattle: .5, vol: 1.1 },
    ferry:    { idle: 420, red: 1500, fire: [0, .125, .25, .375, .5, .625, .75, .875], pipe: [4.2, 4.6], fb: .6, muf: 300, open: 700, body: [[42, 2, 1.4], [96, 2, .8]], intake: .1, tick: .04, rough: .1, knock: .25, water: .4, vol: 1.1 },
    taxi_ev:  { ev: true, top: 9000, orders: [[4, .5], [8, .34], [24, .13], [36, .05]], inv: 1.0, hum: .5, vol: .5 },
    pedalbike:{ ev: true, top: 1200, orders: [[2, .01]], inv: 0, hum: 0, chain: .12, vol: .05 },
    whalebike:{ ev: true, top: 4600, orders: [[3, .3], [6, .34], [18, .12]], inv: .3, hum: .06, chain: .3, vol: .24 },
    ebike:    { ev: true, top: 5200, orders: [[3, .35], [6, .42], [18, .2], [30, .08]], inv: .5, hum: .1, chain: .5, vol: .34 },
  };
  class Res { constructor(f, q, sr) { this.a = this.b = 0; const g = Math.tan(Math.PI * Math.min(f, sr * .4) / sr); this.g = g; this.k = 1 / q; this.d = 1 / (1 + g * (g + this.k)); } p(x) { const v3 = x - this.b, v1 = this.d * (this.a + this.g * v3), v2 = this.b + this.g * v1; this.a = 2 * v1 - this.a; this.b = 2 * v2 - this.b; return v1 * this.k; } }
  class One { constructor() { this.y = 0; } lp(x, c) { return this.y += c * (x - this.y); } }

  class Engine {
    constructor(sr) { this.sr = sr; this.seed = 1234567; this.on = false; this.rpm = 800; this.load = 0; this.set('sedan'); }
    rnd() { let s = this.seed; s ^= s << 13; s ^= s >>> 17; s ^= s << 5; this.seed = s; return (s >>> 0) / 4294967296; }
    set(name) {
      const t = this.t = types[name] || types.sedan, sr = this.sr; this.name = name; this.ph = this.rnd(); this.next = 0; this.pulses = []; this.wander = 0; this.wt = 0; this.gate = 0; this.pop = 0; this.tph = 0; this.tsp = 0; this.gph = 0; this.lastLoad = 0; this.flut = 0; this.bub = 0; this.bubT = 0; this.kn = 0; this.tk = 0;
      this.evP = (t.orders || []).map(() => this.rnd()); this.dc = new One(); this.n1 = new One(); this.n2 = new One(); this.n3 = new One(); this.m = [new One(), new One(), new One(), new One()]; this.out = new One(); this.wl = new One();
      if (!t.ev) { this.pipes = t.pipe.map((m) => ({ b: new Float32Array(8192), w: 0, d: 2 * m / 440 * sr, y: 0 })); this.body = t.body.map(([f, q, g]) => ({ r: new Res(f, q, sr), g })); this.kr = [new Res(1650, 5, sr), new Res(2900, 5, sr), new Res(4300, 6, sr)]; this.tr = new Res(3600, 5, sr); this.rat = [new Res(2100, 9, sr), new Res(3300, 11, sr)]; this.pk = new Float32Array(16); this.pd = new Float32Array(16); this.pi = 0; }
      this.ir = new Res(900, 1.1, sr);
    }
    /** add n mono samples; rpm/load ramp linearly to the new targets. dop scales everything that has a pitch */
    render(out, n, rpm1, load1, dop = 1) {
      const t = this.t, sr = this.sr; if (!isFinite(rpm1)) rpm1 = 800; const r0 = this.rpm, l0 = this.load, dr = (rpm1 - r0) / n, dl = (load1 - l0) / n; if (t.ev) this.ev(out, n, r0, dr, l0, dl, dop); else this.ice(out, n, r0, dr, l0, dl, dop); this.rpm = rpm1; this.load = load1;
    }
    ice(out, n, r0, dr, l0, dl, dop) {
      const t = this.t, sr = this.sr, rev = t.two ? 60 : 120, F = t.fire, nf = F.length, P = this.pipes, B = this.body, bank = t.bank; const bassC = 1 - Math.exp(-TAU * 95 / sr), cN = 1 - Math.exp(-TAU * 2600 / sr), cN2 = 1 - Math.exp(-TAU * 260 / sr), dcC = TAU * 18 / sr, pipeC = 1 - Math.exp(-TAU * (t.two ? 5200 : 3400) / sr);
      for (let i = 0; i < n; i++) {
        const load = l0 + dl * i, rel = Math.min(1.1, (r0 + dr * i) / t.red); if ((this.wt -= 1) <= 0) { this.wt = 1200; this.wander = (this.rnd() - .5) * .018 * (1.4 - rel) * (1 + t.rough * 2); } const rpm = (r0 + dr * i) * (1 + this.wander) * dop, inc = rpm / rev / sr; this.ph += inc;
        if (this.ph >= 1) { this.ph -= 1; this.next = 0; }
        // --- a cylinder fires: open a new pressure pulse
        if (this.next < nf && this.ph >= F[this.next]) {
          const k = this.next++, side = bank ? bank[k] : k & 1; let a = (.24 + .76 * load) * (1 + (this.rnd() - .5) * 2 * t.rough * (1.3 - load * .7)); if (load < .06 && rel > .35) { a *= .55; if (t.crackle && this.rnd() < .045 * t.crackle * rel) { a = 1.5 + this.rnd(); this.pop = 1; } }
          const j = this.pi = (this.pi + 1) & 15; this.pk[j] = side ? -a - 1e-6 : a + 1e-6; this.pd[j] = 0; if (t.knock) this.kn = t.knock * (.55 + .45 * load) * (.7 + this.rnd() * .6); this.tk = t.tick * (.6 + this.rnd() * .8);
        }
        // --- sum the open pulses. Their width shrinks with speed but keeps a floor, like a real blow-down
        const wS = Math.max(.0011, Math.min(.0055, .34 / Math.max(3, inc * sr * nf))) * sr; let e0 = 0, e1 = 0, open = 0;
        for (let k = 0; k < 16; k++) { const a = this.pk[k]; if (a === 0) continue; const x = this.pd[k]++ / wS; if (x > 4.5) { this.pk[k] = 0; continue; } const v = x < .22 ? Math.sin(x / .22 * 1.5708) : Math.exp(-(x - .22) * 1.9) * (1 - .35 * (x - .22)); if (a > 0) e0 += a * v; else e1 -= a * v; open += v; }
        const w = this.rnd() * 2 - 1, hiss = this.n1.lp(w, cN); e0 += e0 * hiss * .55; e1 += e1 * hiss * .55;
        // --- exhaust pipes: reflection from the open end comes back inverted and dulled
        let ex = 0; for (let s = 0; s < 2; s++) { const p = P[s], d = p.d / dop, q = p.w - d, qi = Math.floor(q), f = q - qi, r = p.b[qi & 8191] * (1 - f) + p.b[(qi + 1) & 8191] * f; p.y += pipeC * (r - p.y); const x = (s ? e1 : e0) - p.y * t.fb; p.b[p.w & 8191] = x; p.w++; ex += x + p.y * .5; }
        ex -= this.dc.lp(ex, dcC);
        // --- muffler: opens with load and speed
        const cut = (t.muf + (t.open - t.muf) * (load * .7 + rel * .3)) * dop, c = 1 - Math.exp(-TAU * cut / sr); let y = this.m[0].lp(ex, c); y = this.m[1].lp(y, c); const mid = y; y = this.m[2].lp(y, c * .8); let o = mid * .5 + y * .3 + (ex - mid) * (.05 + .3 * load * load) * (t.edge ?? .55); o -= this.m[3].lp(o, bassC) * .45; for (let k = 0; k < B.length; k++) o += B[k].r.p(ex * .8) * B[k].g * .8;
        if (t.water) { // exhaust under the waterline: slow random gating and bubbles
          if (--this.bubT <= 0) { this.bubT = sr * (.012 + this.rnd() * .05); this.bub = .35 + this.rnd() * .9; } this.gate += .0022 * (this.bub - this.gate); const g = 1 - t.water * .62 * (1 - Math.min(1, this.gate)) * (1.15 - rel * .5); const wash = this.ir.p(w) * (.12 + load * .5) * rel * t.water; o = o * g + wash * (.4 + .6 * this.gate) * .9; }
        // --- top end: intake, tappets, diesel knock, trim rattle
        const nz = this.n2.lp(w, cN2); o += this.ir.p(w * .5 + open * .4) * t.intake * (t.water ? .3 : 1) * load * (.25 + rel) * .9; const tkE = this.tk; this.tk *= .965; o += this.tr.p(w * tkE) * .55 * (1 - .4 * load); if (t.knock) { const kE = this.kn; this.kn *= .985; const kx = w * kE; o += this.kr[0].p(kx) * .8 + this.kr[1].p(kx) * .6 + this.kr[2].p(kx) * .25; } if (t.rattle) o += (this.rat[0].p(ex * w) + this.rat[1].p(ex * w)) * t.rattle * .22 * (1.1 - rel);
        // --- turbo whistle, lift-off flutter; straight-cut whisper of the gearbox
        if (t.turbo) { const tgt = Math.min(1, load * (.25 + rel * 1.1)); this.tsp += (tgt - this.tsp) * (tgt > this.tsp ? 1.6 : 2.4) / sr; if (this.lastLoad > .55 && load < .3 && this.tsp > .35) this.flut = 1; this.lastLoad += .0006 * (load - this.lastLoad); const tf = (2200 + 7600 * this.tsp) * dop * (t.knock ? .62 : 1); this.tph += tf / sr; if (this.tph > 1) this.tph -= 1; const s2 = this.tsp * this.tsp; o += (Math.sin(this.tph * TAU) * .02 + nz * .1) * s2 * t.turbo; if (this.flut > .01) { o += w * (0.5 + .5 * Math.sin(this.flut * this.flut * 60)) * this.flut * .1 * t.turbo; this.flut *= 1 - 5.5 / sr; } }
        const tot = (o * .3) * (.62 + .5 * load + .25 * rel) * t.vol; out[i] += Math.tanh(tot * 1.25) * .8;
      }
    }
    ev(out, n, r0, dr, l0, dl, dop) {
      const t = this.t, sr = this.sr, O = t.orders;
      for (let i = 0; i < n; i++) {
        const rel = Math.max(0, (r0 + dr * i) / t.top), load = l0 + dl * i, f0 = rel * t.top / 60 * dop, pull = .25 + .75 * Math.abs(load); let o = 0;
        for (let k = 0; k < O.length; k++) { const f = f0 * O[k][0]; let p = this.evP[k] + f / sr; if (p >= 1) p -= 1; this.evP[k] = p; const lim = f > 9000 ? Math.max(0, 1 - (f - 9000) / 3000) : 1; o += (Math.sin(p * TAU) + .18 * Math.sin(p * TAU * 2)) * O[k][1] * lim; } o *= pull * Math.min(1, rel * 9) * (1 - .35 * rel);
        // inverter: carrier steps between bands as speed rises, with side tones; present only when pulling away
        const inv = t.inv * Math.max(0, 1 - rel * 3.2) * Math.min(1, rel * 30) * Math.abs(load); if (inv > .001) { const fc = rel < .05 ? 620 : rel < .11 ? 880 : 1240; this.gph += .002 * (fc - this.gph); this.tph += this.gph * dop / sr; if (this.tph > 1) this.tph -= 1; const a = this.tph * TAU; o += (Math.sin(a) + .4 * Math.sin(a * 2 + Math.sin(this.evP[0] * TAU))) * inv * .16; }
        const w = this.rnd() * 2 - 1, nz = this.ir.p(w); o += nz * rel * .35 * pull; if (t.hum) { const v = Math.min(1, rel * 12) * Math.max(0, 1 - rel * 4); this.tsp += (164 + 90 * rel * 4) / sr; if (this.tsp > 1) this.tsp -= 1; const a = this.tsp * TAU; o += (Math.sin(a) * .4 + Math.sin(a * 1.5) * .25 + Math.sin(a * 2.52) * .14) * v * t.hum * .4; }
        if (t.chain) { this.bub += f0 * 2.1 / sr; if (this.bub >= 1) { this.bub -= 1; this.tk = .7 + this.rnd() * .3; } o += this.n1.lp(w, .35) * this.tk * t.chain * .25 * Math.min(1, rel * 6); this.tk *= .985; }
        out[i] += this.out.lp(o, .62) * .5 * t.vol;
      }
    }
  }
  /** idle → full-throttle pull through the gears → lift-off, for offline checks */
  function sweep(name, sr) { const t = types[name], e = new Engine(sr); e.set(name); const S = 9, o = new Float32Array(S * sr), b = 128, lo = t.ev ? 0 : t.idle, hi = t.ev ? t.top : t.red; e.rpm = lo; for (let i = 0; i < o.length; i += b) { const s = i / sr; let r, l; if (s < 1.5) { r = lo; l = 0; } else if (s < 7) { r = lo + (hi - lo) * (s - 1.5) / 5.5; l = 1; } else { r = hi + (lo - hi) * (s - 7) / 2 * .8; l = 0; } e.render(o.subarray(i, i + b), Math.min(b, o.length - i), r, l, 1); } return o; }
  /** steady loop at fixed rpm/load, length an exact number of engine cycles, seam cross-faded: used by the sampler fallback */
  function loop(name, sr, rpm, load, secs = 1.1) { const t = types[name], e = new Engine(sr); e.set(name); e.rpm = rpm; e.load = load; const cyc = t.ev ? 60 / Math.max(rpm, 60) : (t.two ? 60 : 120) / rpm, N = Math.round(Math.max(1, Math.round(secs / cyc)) * cyc * sr), X = Math.floor(sr * .08), a = new Float32Array(N + X), warm = new Float32Array(Math.floor(sr * .3)); e.render(warm, warm.length, rpm, load, 1); e.render(a, a.length, rpm, load, 1); const o = a.slice(0, N); for (let i = 0; i < X; i++) { const k = i / X; o[i] = a[i] * Math.sqrt(k) + a[N + i] * Math.sqrt(1 - k); } return o; }
  return { types, Engine, sweep, loop };
}
/** source of the worklet processor; `lib` is engineFactory */
export const engineWorkletSource = (lib) => `const E=(${lib})();
registerProcessor('shekou-engine', class extends AudioWorkletProcessor {
  static get parameterDescriptors() { return [{ name: 'rpm', defaultValue: 800, automationRate: 'k-rate' }, { name: 'load', defaultValue: 0, automationRate: 'k-rate' }, { name: 'dop', defaultValue: 1, automationRate: 'k-rate' }]; }
  constructor() { super(); this.e = new E.Engine(sampleRate); this.live = false; this.port.onmessage = (m) => { const d = m.data; if (d.type) this.e.set(d.type); if (d.live !== undefined) this.live = d.live; if (d.rpm) this.e.rpm = d.rpm; }; }
  process(_, outs, p) { const o = outs[0][0]; if (this.live && o) this.e.render(o, o.length, p.rpm[0], p.load[0], p.dop[0]); return true; }
});`;
