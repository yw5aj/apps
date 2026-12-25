// Turns a song description (songs.js) into stereo stems, chunk by chunk. Self-contained factory (evaluated in a Worker).
// Melodies are written in jianpu, relative to the major key: "5,/2 1 #4 3'/1.5 0 ~/2 |" — digit, accidentals, octave marks, "/length" in
// eighth notes (default 1), 0 = rest, ~ = tie. Chords: "4:maj9 | 5:13sus 5:13 | 6:m9/3" — degree : quality / bass degree, bars split by "|".
export function sequencerFactory(D, I, sr) {
  const { rng, clamp, Verb, Echo, Chorus, Tape, Comp, Biquad, soft } = D, { S, inst, drum } = I;
  const DEG = { 1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11 };
  const Q = { '': [0, 4, 7], add9: [0, 4, 7, 14], maj7: [0, 4, 7, 11], maj9: [0, 4, 7, 11, 14], 6: [0, 4, 7, 9], 69: [0, 4, 7, 9, 14], m: [0, 3, 7], m7: [0, 3, 7, 10], m9: [0, 3, 7, 10, 14], m11: [0, 3, 7, 10, 14, 17], madd9: [0, 3, 7, 14], m6: [0, 3, 7, 9], mM7: [0, 3, 7, 11],
    7: [0, 4, 7, 10], 9: [0, 4, 7, 10, 14], 13: [0, 4, 7, 10, 14, 21], '7b9': [0, 4, 7, 10, 13], '7alt': [0, 4, 8, 10, 15], '9sus': [0, 5, 7, 10, 14], '13sus': [0, 5, 7, 10, 14, 21], sus4: [0, 5, 7], sus2: [0, 2, 7], m7b5: [0, 3, 6, 10], dim7: [0, 3, 6, 9], aug: [0, 4, 8], 5: [0, 7, 12] };
  const deg = (s) => { const m = /^([#b]*)([1-7])$/.exec(s); if (!m) throw new Error('bad degree ' + s); return DEG[m[2]] + (m[1].match(/#/g)?.length || 0) - (m[1].match(/b/g)?.length || 0); };
  function parseChords(text) { return text.split('|').map((b) => b.trim().split(/\s+/).filter(Boolean).map((c, i, a) => { const m = /^([#b]*[1-7]):?([^/]*)(?:\/([#b]*[1-7]))?$/.exec(c); if (!m || !Q[m[2]]) throw new Error('bad chord ' + c); const root = deg(m[1]); return { name: c, root, iv: Q[m[2]], bass: m[3] ? deg(m[3]) : root, at: i * 4 / a.length, len: 4 / a.length }; })); }
  /** → per bar list of {at, len, n (semitones from tonic)} in quarter-note beats */
  function parseMelody(text, unit = 0.5) {
    const bars = []; let last = null;
    for (const bar of text.split('|')) { const out = []; let t = 0; for (const tok of bar.trim().split(/\s+/).filter(Boolean)) { const m = /^(?:([#b]*)([0-7])([',]*)|(~))(?:\/([\d.]+))?$/.exec(tok); if (!m) throw new Error('bad note ' + tok + ' in ' + bar); const len = (m[5] ? +m[5] : 1) * unit; if (m[4]) { if (last) last.len += len; } else if (m[2] === '0') last = null; else { const oct = (m[3].match(/'/g)?.length || 0) - (m[3].match(/,/g)?.length || 0); last = { at: t, len, n: deg(m[1] + m[2]) + 12 * oct }; out.push(last); } t += len; } bars.push({ notes: out, total: t }); }
    return bars;
  }
  const STEP = { X: 1.0, x: 0.82, o: 0.58, '-': 0.34, g: 0.2 };

  /** Close voicing nearest to the previous one, inside [lo, hi]; drops the root for five-note chords (bass has it). */
  function voice(ch, key, prev, lo, hi, max = 4) {
    let iv = ch.iv.slice(); if (iv.length > max) iv = iv.filter((x) => x !== 0); if (iv.length > max) iv = iv.filter((x) => x % 12 !== 7); iv = iv.slice(0, max); const pcs = [...new Set(iv.map((x) => (key + ch.root + x) % 12))]; let best = null, bs = 1e9;
    for (let inv = 0; inv < pcs.length; inv++) for (let base = lo; base < lo + 12; base++) { if (base % 12 !== pcs[inv]) continue; const v = [base]; for (let k = 1; k < pcs.length; k++) { let n = v[k - 1] + 1; while (n % 12 !== pcs[(inv + k) % pcs.length]) n++; v.push(n); } if (v[v.length - 1] > hi) continue; let s = Math.abs((v[0] + v[v.length - 1]) / 2 - (lo + hi) / 2) * 0.25; if (prev) for (const n of v) { let d = 99; for (const p of prev) d = Math.min(d, Math.abs(p - n)); s += d; } if (v[1] - v[0] === 1) s += 2.5; if (v[v.length - 1] - v[v.length - 2] === 1) s += 4; if (s < bs) { bs = s; best = v; } }
    return best || pcs.map((p) => { let n = p; while (n < lo) n += 12; return n; }).sort((a, b) => a - b);
  }

  /** Expand sections into bars once. */
  function arrange(song) {
    const bars = []; const seen = {};
    for (const [name, over] of song.order) { const sec = { ...song.sections[name], ...(over || {}) }, ch = parseChords(sec.chords), n = sec.bars || ch.length, mels = {}; for (const k in sec.mel || {}) mels[k] = parseMelody(sec.mel[k], song.unit || 0.5); seen[name] = (seen[name] || 0) + 1; for (let i = 0; i < n; i++) bars.push({ name, i, n, sec, chords: ch[i % ch.length], mels, pass: seen[name], energy: sec.energy ?? 0.6 }); }
    bars.forEach((b, i) => { b.next = bars[i + 1] || bars[song.loopTo || 0]; b.idx = i; b.secStart = b.i === 0; }); return bars;
  }

  class Player {
    /** opts: {seed, startBar, loop} */
    constructor(song, opts = {}) {
      this.song = song; this.r = rng((opts.seed || 1) * 7919 + 17); this.bars = arrange(song); this.loop = opts.loop ?? !!song.loop; this.bar = clamp(opts.startBar || 0, 0, this.bars.length - 1); this.beat = 60 / song.bpm * sr; this.bpb = 4; this.pos = 0; this.nextBarAt = 0; this.done = false; this.endAt = Infinity; this.marks = []; this.todo = [];
      this.N = 1 << 19; if (sr <= 50000) this.N = 1 << 18; this.maxNote = this.N - 16384; this.tr = {}; this.stems = song.stems || ['mix']; this.state = {}; this.cache = new Map();
      for (const k in song.tracks) { const t = song.tracks[k]; this.tr[k] = { ...t, name: k, L: new Float32Array(this.N), R: new Float32Array(this.N), used: false, fx: this.makeFx(t.fx || {}), eq: (t.eq || []).map(([ty, f, q, g]) => [new Biquad(ty, f, q, sr, g), new Biquad(ty, f, q, sr, g)]), stem: this.stems.indexOf(t.stem || this.stems[0]), g: D.db(t.db ?? -8) }; }
      const v = song.verb || {}; this.verbs = this.stems.map(() => new Verb(sr, { t60: 1.9, damp: 5200, pre: 0.018, ...v })); this.echo = this.stems.map(() => new Echo(sr, (song.echoBeats || 0.75) * this.beat / sr, song.echoFb ?? 0.36, 2600)); this.vg = song.verbGain ?? 0.55;
      this.tape = song.tape ? this.stems.map(() => new Tape(sr, song.tape)) : null; this.comp = this.stems.map(() => new Comp(sr, { thr: -14, ratio: 2.2, att: 0.012, rel: 0.16, ...(song.comp || {}) })); this.duck = new Float32Array(0); this.duckE = 0; this.kicks = []; this.gain = D.db(song.gain || 0);
      this.dcL = this.stems.map(() => new Biquad('hp', 26, 0.7, sr)); this.dcR = this.stems.map(() => new Biquad('hp', 26, 0.7, sr)); this.mEq = this.stems.map(() => (song.master || [['ls', 90, 0.7, -2], ['hs', 2600, 0.7, 5]]).map(([ty, f, q, g]) => [new Biquad(ty, f, q, sr, g), new Biquad(ty, f, q, sr, g)])); this.crack = song.crackle ? { r: rng(99), a: new Biquad('bp', 3200, 0.8, sr), h: new Biquad('lp', 5200, 0.7, sr), e: 0 } : null;
    }
    makeFx(f) { const o = []; if (f.chorus) o.push(new Chorus(sr, f.chorus === true ? {} : f.chorus)); if (f.trem) { let p = 0; const w = D.TAU * f.trem[0] / sr, d = f.trem[1]; o.push({ run(L, R, n) { for (let i = 0; i < n; i++) { p += w; const s = Math.sin(p) * d; L[i] *= 1 + s; R[i] *= 1 - s; } } }); } if (f.drive) { const k = f.drive; o.push({ run(L, R, n) { const g = 1 / Math.sqrt(k); for (let i = 0; i < n; i++) { L[i] = Math.tanh(L[i] * k) * g; R[i] = Math.tanh(R[i] * k) * g; } } }); } return o; }
    /** write the scratch note into a track's ring */
    put(t, n, at, gain, pan = 0) {
      const M = this.N - 1, a = Math.max(0, Math.round(at)), gl = gain * t.g * Math.cos((clamp((t.pan || 0) + pan, -1, 1) + 1) * 0.7854) * 1.414, gr = gain * t.g * Math.sin((clamp((t.pan || 0) + pan, -1, 1) + 1) * 0.7854) * 1.414, { L, R } = t; n = Math.min(n, this.maxNote - Math.max(0, a - this.pos)); if (n <= 0) return; t.used = true; t.until = Math.max(t.until || 0, a + n);
      const SL = S.L, SR = S.R; for (let i = 0; i < n; i++) { const k = (a + i) & M; L[k] += SL[i] * gl; R[k] += SR[i] * gr; }
    }
    note(tn, at, midi, beats, vel, extra) { if (this.tr[tn]) this.todo.push({ at, tn, midi, beats, vel, extra }); }
    hit(tn, kind, at, vel, opt = {}, pan = 0) { if (this.tr[tn]) this.todo.push({ at, tn, kind, vel, opt, pan }); }
    /** Synthesise queued notes that start before `until`; stops early when ok() says the time budget is spent. True when all are done. */
    flush(until, ok) { const q = this.todo; let k = 0, all = true; for (let i = 0; i < q.length; i++) { const e = q[i]; if (all && e.at < until) { if (ok && !ok()) all = false; else { if (e.kind) this.playHit(e.tn, e.kind, e.at, e.vel, e.opt, e.pan); else this.playNote(e.tn, e.at, e.midi, e.beats, e.vel, e.extra); continue; } } q[k++] = e; } q.length = k; return all; }
    playNote(tn, at, midi, beats, vel, extra) { const t = this.tr[tn]; const v = clamp(vel, 0.05, 1), n = inst[t.inst](midi, Math.max(0.04, beats * this.beat / sr), v, extra ? { ...t.opt, ...extra } : t.opt || {}, this.r); this.put(t, n, at, 1, extra?.pan || 0); }
    playHit(tn, kind, at, vel, opt, pan) {
      const t = this.tr[tn]; if (kind === 'kick') this.kicks.push(at); const key = kind + JSON.stringify(opt) + (this.r() * 3 | 0); let c = this.cache.get(key);   // three takes per drum, re-used
      if (!c) { const n = drum[kind](1, opt, this.r); c = { n, L: S.L.slice(0, n), R: S.R.slice(0, n) }; this.cache.set(key, c); } S.L.set(c.L); S.R.set(c.R); this.put(t, c.n, at, vel, pan);
    }
    /** compose one bar */
    writeBar() {
      const song = this.song, b = this.bars[this.bar], t0 = this.nextBarAt, bt = this.beat, r = this.r, key = song.key + (b.sec.tr || 0), sec = b.sec, L = sec.parts || {}, sw = song.swing || 0, hum = song.human ?? 0.006;
      const step = (s) => (s + ((s | 0) % 2 === 1 ? sw : 0)) * bt / 4, eighthSwing = (x) => { const k = (x * 2) % 2, w = song.swing8 || 0; return w && k >= 1 && k < 2 ? x + w * (1 - Math.abs(k - 1)) * 0.5 : x; }, j = () => r.gauss() * hum * sr, st = this.state; const lastBar = b.i === b.n - 1;
      this.marks.push({ at: t0, bar: b.idx, name: b.name, energy: b.energy, bars: this.bars.length });
      const chAt = (beat) => { let c = b.chords[0]; for (const x of b.chords) if (x.at <= beat + 0.001) c = x; return c; };
      for (const tn in L) {
        const P = L[tn], t = this.tr[tn]; if (!t || !P) continue; const vel = (P.vel ?? 0.8);
        if (P.from && b.i < P.from) continue; if (P.until && b.i >= P.until) continue; if (P.pass && b.pass < P.pass) continue;
        if (P.drums) { // {kick:'x...', snare:..., opts:{}} patterns of 16 (or 32) steps
          const kit = song.kit || {}, fill = P.fill && lastBar; for (const k in P.drums) { const pat = P.drums[k].replace(/\s/g, ''), off = pat.length === 32 ? (b.i % 2) * 16 : 0; const kind = k.replace(/\d+$/, ''), op = kit[k] || {}; for (let s = 0; s < 16; s++) { if (fill && s >= 16 - (P.fillLen || 4) && kind !== 'kick') continue; const v = STEP[pat[off + s]]; if (!v) continue; const late = kind === 'snare' || kind === 'clap' || kind === 'rim' ? (song.lay || 0) * sr : 0; this.hit(tn, op.kind || kind, t0 + step(s) + j() * 0.6 + late, v * vel * (0.92 + r() * 0.14), op.o || {}, op.pan || 0); } }
          if (fill) { const F = P.fill === 'snare' ? ['snare', 'snare', 'snare', 'snare'] : P.fill === 'tom' ? ['tom1', 'tom1', 'tom2', 'tom3'] : ['snare', 'tom1', 'tom2', 'tom3'], n = P.fillLen || 4; for (let s = 0; s < n; s++) { if (n > 4 && r() < 0.18) continue; const k = F[Math.min(3, Math.floor(s / n * 4))], op = (song.kit || {})[k] || {}; this.hit(tn, op.kind || k.replace(/\d+$/, ''), t0 + step(16 - n + s) + j() * 0.5, vel * (0.55 + 0.35 * s / n), op.o || {}, op.pan || 0); } }
          if (P.crash && b.i === 0) this.hit(tn, 'crash', t0, 0.75 * vel, {}, 0.2); if (P.riser && b.i === b.n - Math.ceil(P.riser / 4)) this.hit(tn, 'riser', t0 + (Math.ceil(P.riser / 4) * 4 - P.riser) * bt, 0.8, { len: P.riser * bt / sr });
        } else if (P.bass) { // pattern of 16 steps: R root, 5, 8, 3 third, 7, a approach, - hold, . rest
          const pats = Array.isArray(P.bass) ? P.bass : [P.bass], pat = pats[b.i % pats.length].replace(/\s/g, ''), base = P.oct ?? 28; for (let s = 0; s < 16; s++) { const c = pat[s % pat.length]; if (c === '-' || c === '.') continue; let len = 1; while (s + len < 16 && pat[(s + len) % pat.length] === '-') len++; const ch = chAt(s / 4), nx = (() => { const q = chAt((s + len) / 4 + 0.01); return s + len >= 16 ? b.next.chords[0] : q; })(); const low = (pc) => { let n = (key + pc) % 12; while (n < base) n += 12; return n; }; const root = low(ch.bass); let m = root; const third = ch.iv[1], sev = ch.iv[3] ?? 7; if (c === '5') m = root + 7; else if (c === '4') m = root - 5; else if (c === '8') m = root + 12; else if (c === '3') m = root + third; else if (c === '7') m = root + (sev > 9 ? sev : 7); else if (c === 'a') { const tg = low(nx.bass); m = tg + (r() < 0.6 ? (tg > root ? -1 : 1) : (tg > root ? -2 : 2)); } this.note(tn, t0 + step(s) + j() * 0.5, m, len / 4 * (P.gate ?? 0.92), vel * (s % 4 === 0 ? 1 : 0.86) * (0.94 + r() * 0.1), P.o); }
        } else if (P.comp) { // rhythm of 16 steps: x/o hits, - hold
          const pats = Array.isArray(P.comp) ? P.comp : [P.comp], pat = pats[b.i % pats.length].replace(/\s/g, ''); for (let s = 0; s < 16; s++) { const v = STEP[pat[s]]; if (!v || pat[s] === '-') continue; let len = 1; while (s + len < 16 && pat[s + len] === '-') len++; let ch = chAt(s / 4 + 0.001); if (P.push && s + len >= 16 && s >= 14) ch = b.next.chords[0]; const vo = voice(ch, key, st['v' + tn], P.lo ?? 53, P.hi ?? 74, P.max || 4); st['v' + tn] = vo; const strum = (P.strum || 0) * sr * (s % 4 === 2 ? -1 : 1), base = t0 + step(s) + j(); vo.forEach((m, k) => this.note(tn, base + (strum >= 0 ? k : vo.length - 1 - k) * Math.abs(strum) + r() * 0.004 * sr, m, len / 4 * (P.gate ?? 0.95), vel * v * (0.88 + r() * 0.18), { pan: (k / Math.max(1, vo.length - 1) - 0.5) * (P.spread || 0) })); }
        } else if (P.pad) { for (const ch of b.chords) { const vo = voice(ch, key, st['v' + tn], P.lo ?? 52, P.hi ?? 76, P.max || 4); st['v' + tn] = vo; const rep = b.i > 0 && b.chords.length === 1 && P.tie; if (rep) continue; for (const m of vo) this.note(tn, t0 + ch.at * bt, m, ch.len * (P.gate ?? 1.02), vel * (0.95 + r() * 0.08)); } }
        else if (P.arp) { // indices into the voicing, '.' rest; steps per bar = pattern length
          const seq = P.arp.trim().split(/\s+/), n = seq.length; for (let s = 0; s < n; s++) { if (seq[s] === '.') continue; const beat = s * 4 / n, ch = chAt(beat + 0.001), vo = voice(ch, key, st['v' + tn], P.lo ?? 60, P.hi ?? 84, P.max || 4); st['v' + tn] = vo; const i = +seq[s], m = vo[i % vo.length] + 12 * Math.floor(i / vo.length); const sw16 = n === 16 ? step(s) : eighthSwing(beat) * bt; this.note(tn, t0 + sw16 + j() * 0.7, m, (P.len || 4 / n) * (P.gate ?? 0.9), vel * (s % (n / 4) === 0 ? 1 : 0.78) * (0.9 + r() * 0.16), { pan: (P.spread || 0) * Math.sin(s * 2.4) }); }
        } else if (P.guide) { // slow inner line: walks thirds and sevenths by step, reads as a written string counter-melody
          for (const ch of b.chords) { const c = ch.iv.filter((x) => x !== 0 && x % 12 !== 7).map((x) => (key + ch.root + x) % 12); if (!c.length) c.push((key + ch.root) % 12); const from = st['g' + tn] ?? (P.at || 67); let best = from, bd = 99; for (let m = (P.lo ?? 60); m <= (P.hi ?? 79); m++) if (c.includes(m % 12)) { const d = Math.abs(m - from + (P.dir || 0)); if (d < bd) { bd = d; best = m; } } st['g' + tn] = best; this.note(tn, t0 + ch.at * bt, best, ch.len * 0.98, vel); if (P.octave) this.note(tn, t0 + ch.at * bt, best + 12, ch.len * 0.98, vel * 0.7); if (P.answer && ch.len >= 4 && r() < 0.6) { const up = [2, 1, -2].map((d) => best + d).find((m) => c.includes(m % 12) || [0, 2, 4, 5, 7, 9, 11].includes((m - key + 120) % 12)); if (up) this.note(tn, t0 + 3 * bt, up, 0.95, vel * 0.8); } }
        } else if (P.mel) { // written melody by name; the second time round it is ornamented and may gain a harmony voice
          const M = b.mels[P.mel]; if (!M) continue; const bar = M[b.i % M.length], tr = key + 12 * (P.oct || 0), orn = P.orn ?? (b.pass > 1 ? 0.22 : 0.08); for (const n of bar.notes) { const at = t0 + eighthSwing(n.at) * bt + j() * 1.1 + (P.late || 0) * sr, m = tr + n.n, acc = n.at % 2 === 0 ? 1 : n.at % 1 === 0 ? 0.92 : 0.86; if (n.len >= 1 && r() < orn) { const g = [0, 2, 4, 5, 7, 9, 11].includes((n.n + 118) % 12) ? -2 : -1; this.note(tn, at - 0.09 * bt, m + g, 0.1, vel * 0.55, { from: st[tn] }); } this.note(tn, at, m, n.len * (P.gate ?? 0.94), vel * acc * (0.92 + r() * 0.12), { from: n.len < 4 ? st[tn] : undefined }); st[tn] = m; if (P.harm && (b.pass >= (P.harmPass || 1))) { const ch = chAt(n.at), pcs = ch.iv.map((x) => (key + ch.root + x) % 12); let h = m - 3; while (!pcs.includes(((h % 12) + 12) % 12) && h > m - 10) h--; const ht = P.harm === true ? tn : P.harm; this.note(ht, at + r() * 0.008 * sr, h, n.len * 0.92, vel * 0.55); } }
        } else if (P.hits) { for (const [beat, kind, v, o] of P.hits) if ((P.every ? b.i % P.every === (P.phase || 0) : b.i === (P.phase || 0))) this.hit(tn, kind, t0 + beat * bt, v * vel, o || {}); }
      }
      this.nextBarAt += this.bpb * bt; this.bar++; if (this.bar >= this.bars.length) { if (this.loop) this.bar = this.song.loopTo || 0; else { this.bar = this.bars.length; this.endAt = this.nextBarAt + (song.ring ?? 3) * sr; } }
    }
    /** render n frames → {stems:[[L,R]..], marks:[{at (frames from chunk start), bar, beat, energy..}], done} */
    prepare(n, ok) { while (this.nextBarAt < this.pos + n + sr * 0.12 && this.bar < this.bars.length) this.writeBar(); return this.flush(this.pos + n, ok); }
    render(n) {
      this.prepare(n);       // grace notes may reach back a little
      const M = this.N - 1, out = this.stems.map(() => [new Float32Array(n), new Float32Array(n)]), sendV = this.stems.map(() => new Float32Array(n)), sendE = this.stems.map(() => new Float32Array(n)), tl = new Float32Array(n), tR = new Float32Array(n);
      if (this.duck.length < n) this.duck = new Float32Array(n); const amt = this.song.pump || 0, k = Math.exp(-1 / ((this.song.pumpRel || 0.13) * sr)); let e = this.duckE; this.kicks.sort((a, b) => a - b); let ki = 0; for (let i = 0; i < n; i++) { while (ki < this.kicks.length && this.kicks[ki] <= this.pos + i) { e = 1; ki++; } this.duck[i] = 1 - amt * e; e *= k; } this.kicks.splice(0, ki); this.duckE = e;
      for (const tn in this.tr) {
        const t = this.tr[tn]; if (!t.used) continue; if (t.until < this.pos - sr) { t.used = false; continue; } for (let i = 0; i < n; i++) { const q = (this.pos + i) & M; tl[i] = t.L[q]; tR[i] = t.R[q]; t.L[q] = 0; t.R[q] = 0; }
        for (const [a, b] of t.eq) { a.run(tl, n); b.run(tR, n); } for (const f of t.fx) f.run(tl, tR, n); if (t.pump !== 0 && amt && !t.isDrum) { const p = t.pump ?? 1; for (let i = 0; i < n; i++) { const g = 1 - (1 - this.duck[i]) * p; tl[i] *= g; tR[i] *= g; } }
        const [oL, oR] = out[t.stem], v = t.verb ?? 0.15, ec = t.echo || 0, sv = sendV[t.stem], se = sendE[t.stem]; for (let i = 0; i < n; i++) { const a = tl[i], b = tR[i]; oL[i] += a; oR[i] += b; const m = (a + b) * 0.5; sv[i] += m * v; se[i] += m * ec; }
      }
      out.forEach(([L, R], s) => {
        this.echo[s].add(sendE[s], L, R, n, 0.7); for (let i = 0; i < n; i++) sendV[s][i] += sendE[s][i] * 0.2; this.verbs[s].add(sendV[s], L, R, n, this.vg);
        if (this.crack && s === 0) { const c = this.crack; for (let i = 0; i < n; i++) { if (c.r() < 9 / sr) c.e = 0.15 + c.r() * c.r() * 0.6; const x = c.a.p(c.e * c.r.bi()) * 0.16 + c.h.p(c.r.bi()) * 0.0035; c.e *= 0.985; L[i] += x * this.song.crackle; R[i] += x * this.song.crackle * 0.8; } }
        this.dcL[s].run(L, n); this.dcR[s].run(R, n); for (const [a, b] of this.mEq[s]) { a.run(L, n); b.run(R, n); } if (this.tape) this.tape[s].run(L, R, n); this.comp[s].run(L, R, n); const g = this.gain; for (let i = 0; i < n; i++) { L[i] = soft(L[i] * g); R[i] = soft(R[i] * g); }
      });
      const marks = this.marks.filter((m) => m.at < this.pos + n).map((m) => ({ ...m, at: m.at - this.pos })); this.marks = this.marks.filter((m) => m.at >= this.pos + n); this.pos += n;
      return { stems: out, marks, done: this.pos >= this.endAt };
    }
  }
  const songLength = (song) => song.order.reduce((n, [k, o]) => n + ((o && o.bars) || song.sections[k].bars || song.sections[k].chords.split('|').length), 0) * 4 * 60 / song.bpm;
  return { Player, parseChords, parseMelody, arrange, songLength, voice, Q, deg };
}
