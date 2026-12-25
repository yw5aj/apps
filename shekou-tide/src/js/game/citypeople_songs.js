// Three original square-dance tunes: score, step chart and a small live band on WebAudio.
//   SONGS · compile(song) → {len, beats, spb, notes[{t,beat,k,hold}], events[]} · createBand(ctx) → {play, stop, update, beat, t, song, place, playing}
// Notation. Melody: 8 eighths per bar, scale degrees 1..7, ' up an octave, , down an octave, - hold, . rest.
// Chart: 8 eighths per bar. L left, R right, U arms up, D dip and clap, B both arms wide. A small letter starts a hold, ~ carries it on.
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], DOR = [0, 2, 3, 5, 7, 9, 10];
export const SONGS = [
  { id: 'wind', name: '海风跟我走', tag: '慢热 · 新手友好', bpm: 112, key: 65, scale: MAJ, level: 1, color: '#ffb347', parts: [
    { n: '起', ch: '1 6 4 5', mel: "5 . 5 6 5 . 3 . | 5 . 5 6 1' - . . | 2' . 2' 1' 6 . 5 . | 3 . 2 . 1 - - .", go: '. . . . . . . . | . . . . . . . . | L . . . R . . . | L . . . R . . .', drum: 1 },
    { n: '主', ch: '1 6 4 5', mel: '3 . 3 5 6 - 5 . | 3 . 2 1 2 - - . | 3 . 3 5 6 - 1\' . | 6 . 5 3 5 - - .', go: 'L . . . R . . . | L . . . D . . . | R . . . L . . . | R . . . D . . .', drum: 2 },
    { n: '主', ch: '1 6 2 5', mel: '6 . 6 5 3 - 5 . | 2 . 3 2 1 - 6, . | 1 . 2 3 5 - 3 . | 2 . 2 1 1 - - .', go: 'L . L . R . . . | R . R . L . . . | U . . . D . . . | L . R . D . . .', drum: 2 },
    { n: '副', ch: '1 6 4 5', mel: "1' - 1' 2' 1' 6 5 . | 6 - 5 3 5 - - . | 3 . 5 6 1' 6 5 3 | 2 - 3 5 2 - - .", go: 'U . . . L . R . | D . . . B . . . | U . . . R . L . | D . . . B . . .', drum: 3 },
    { n: '副', ch: '1 6 25 1', mel: "1' - 1' 2' 3' 2' 1' . | 6 - 1' 6 5 - - . | 3 5 6 5 3 . 2 . | 1 - 1 . 1 - - .", go: 'U . . . L . R . | L . R . u ~ ~ ~ | L . L . R . R . | D . D . B . . .', drum: 3 },
    { n: '歇', ch: '4 5 3 6', mel: "6 - - 5 6 - - . | 5 - - 3 2 - - . | 3 - - 5 3 - 2 . | 1 . 6, . 1 - - .", go: 'l ~ ~ ~ . . . . | r ~ ~ ~ . . . . | L . . . R . . . | D . D . D . . .', drum: 1 },
    { n: '终', ch: '1 6 4 5', mel: "1' - 1' 2' 1' 6 5 . | 6 - 5 3 5 - - . | 3 . 5 6 1' 6 5 3 | 2 - 3 5 2 - - .", go: 'U . . . L . R . | D . . . B . . . | U . . . R . L . | D . D . B . . .', drum: 3, fin: 1 },
    { n: '终', ch: '1 6 25 1', mel: "1' - 1' 2' 3' 2' 1' . | 6 - 1' 6 5 - - . | 3 5 6 5 3 . 2 . | 1 - 1 . 1 - - -", go: 'L . R . L . R . | D . D . u ~ ~ ~ | L . R . L . R . | D . D . b ~ ~ ~', drum: 3, fin: 1 }] },
  { id: 'tide', name: '退潮再来', tag: '渐快 · 腰要活', bpm: 124, key: 57, scale: MIN, level: 2, color: '#4fe0c8', parts: [
    { n: '起', ch: '1 6 3 7', mel: "1' . 7 5 1' . 7 5 | 4 . 5 . 4 3 1 . | 1' . 7 5 1' . 7 5 | 4 3 4 . 5 - - .", go: '. . . . . . . . | L . . . R . . . | L . . . R . . . | D . . . D . . .', drum: 1 },
    { n: '主', ch: '1 1 4 7', mel: '1 . 1 3 4 . 3 1 | 7, . 1 . 1 - - . | 4 . 4 5 7 . 5 4 | 3 . 4 . 5 - - .', go: 'L . . . L . R . | R . . . D . . . | R . . . R . L . | L . . . D . . .', drum: 2 },
    { n: '主', ch: '6 7 1 5', mel: "1' . 7 5 4 . 5 . | 3 4 3 1 7, - . . | 1 . 3 4 5 4 3 . | 1 . 7, . 1 - - .", go: 'U . . . L . R . | L R . . D . . . | U . . . R . L . | R L . . D . . .', drum: 2 },
    { n: '副', ch: '1 6 3 7', mel: "5 - 5 7 1' - 7 5 | 4 5 4 3 4 - - . | 3 - 3 4 5 - 4 3 | 1 3 1 7, 1 - - .", go: 'U . L . U . R . | D . D . B . . . | U . R . U . L . | D . D . B . . .', drum: 3 },
    { n: '副', ch: '1 6 4 5', mel: "5 - 7 1' 3' - 1' 7 | 5 7 5 4 5 - - . | 4 . 5 4 3 . 1 . | 7, . 1 . 1 - - .", go: 'L . R . u ~ ~ ~ | L R L . D . . . | L . L . R . R . | D . U . B . . .', drum: 3 },
    { n: '歇', ch: '6 7 1 1', mel: "3 - - 4 5 - - . | 4 - - 3 1 - - . | 1 - 3 - 4 - 5 - | 7 - - - - - . .", go: 'l ~ ~ ~ . . . . | r ~ ~ ~ . . . . | L . R . L . R . | u ~ ~ ~ ~ ~ . .', drum: 1 },
    { n: '终', ch: '1 6 3 7', mel: "5 - 5 7 1' - 7 5 | 4 5 4 3 4 - - . | 3 - 3 4 5 - 4 3 | 1 3 1 7, 1 - - .", go: 'U . L . U . R . | D . D . B . . . | U . R . U . L . | L R L R B . . .', drum: 3, fin: 1 },
    { n: '终', ch: '1 6 45 1', mel: "5 - 7 1' 3' - 1' 7 | 5 7 5 4 5 - - . | 4 . 5 4 3 . 1 . | 7, . 1 . 1 - - -", go: 'L . R . L . R . | L R L . u ~ ~ ~ | L . L . R . R . | D . D . b ~ ~ ~', drum: 3, fin: 1 }] },
  { id: 'berth', name: '三号泊位', tag: '迪斯科 · 膝盖请签字', bpm: 134, key: 62, scale: DOR, level: 3, color: '#ff5fa0', parts: [
    { n: '起', ch: '1 1 4 4', mel: "1 . 5 . 7 5 . 4 | . 5 . 3 4 . 1 . | 1 . 5 . 7 5 . 1' | . 7 5 . 4 5 - .", go: '. . . . . . . . | L . . . R . . . | L . R . L . R . | D . D . B . . .', drum: 2 },
    { n: '主', ch: '1 4 1 7', mel: '1 . 1 . 3 4 . 5 | . 4 3 . 1 . . . | 4 . 4 . 5 7 . 5 | . 4 . 3 4 - - .', go: 'L . L . R . . R | . D . . D . . . | R . R . L . . L | . D . . D . . .', drum: 2 },
    { n: '主', ch: '1 4 3 7', mel: "5 . 5 . 7 1' . 7 | . 5 4 . 5 . . . | 3 . 4 . 5 4 . 3 | 1 . 7, . 1 - - .", go: 'L . R . L R . U | . D . . D . . . | R . L . R L . U | D . D . B . . .', drum: 2 },
    { n: '副', ch: '1 7 4 1', mel: "1' . 1' 7 . 5 7 . | 4 . 5 . 7 - - . | 1' . 1' 3' . 1' 7 . | 5 7 . 5 4 - - .", go: 'U . U L . R . . | D . D . B . . . | U . U R . L . . | L R . L B . . .', drum: 3 },
    { n: '副', ch: '1 7 4 5', mel: "1' . 1' 7 . 5 7 . | 4 . 5 . 7 - 1' - | 3' . 1' 7 . 5 4 . | 5 . 4 3 1 - - .", go: 'U . U L . R . . | D . D . u ~ ~ ~ | L R . L R . D . | L . R . B . . .', drum: 3 },
    { n: '歇', ch: '3 4 1 1', mel: "3 - - . 4 - - . | 5 - - . 7 - - . | 1 . 1 . 1 1 . 1 | . 1 . 1 1 1 1 1", go: 'l ~ ~ . r ~ ~ . | u ~ ~ . D . . . | L . R . L R . L | . R . L D . D .', drum: 1 },
    { n: '终', ch: '1 7 4 1', mel: "1' . 1' 7 . 5 7 . | 4 . 5 . 7 - - . | 1' . 1' 3' . 1' 7 . | 5 7 . 5 4 - - .", go: 'U . U L . R . . | D . D . B . . . | U . U R . L . . | L R L R B . . .', drum: 3, fin: 1 },
    { n: '终', ch: '1 7 45 1', mel: "1' . 1' 7 . 5 7 . | 4 . 5 . 7 - 1' - | 3' . 1' 7 . 5 4 . | 5 . 4 3 1 - - -", go: 'L R . U L R . U | D . D . u ~ ~ ~ | L . R . L R L R | D . D . b ~ ~ ~', drum: 3, fin: 1 }] },
];
const POSE = { L: 1, R: 2, U: 3, D: 4, B: 6 };
const semis = (song, tok) => { const d = +tok[0]; return song.scale[(d - 1) % 7] + (tok.includes("'") ? 12 : 0) - (tok.includes(',') ? 12 : 0); };
/** Turn a song into timed notes (what the feet do) and events (what the band plays). Cached. */
const cache = new Map();
export function compile(song) {
  if (cache.has(song.id)) return cache.get(song.id); const spb = 60 / song.bpm, e8 = spb / 2, notes = [], events = [], sections = []; let bar = 0; const ev = (t, kind, f = 0, d = 0, v = 1) => events.push({ t, kind, f, d, v });
  for (const p of song.parts) {
    const T0 = bar * 4 * spb, mel = p.mel.split('|').map((s) => s.trim().split(/\s+/)), go = p.go.split('|').map((s) => s.trim().split(/\s+/)), ch = p.ch.split(' '); sections.push({ t: T0, name: p.n, bars: mel.length, fin: !!p.fin });
    const flat = mel.flat(), g = go.flat(); if (flat.length !== mel.length * 8 || g.length !== flat.length) throw new Error(`${song.id}/${p.n}: ${flat.length} melody and ${g.length} chart slots for ${mel.length} bars`);
    flat.forEach((k, i) => { if (!/[1-7]/.test(k)) return; let n = 1; while (flat[i + n] === '-') n++; ev(T0 + i * e8, 'lead', song.key + 12 + semis(song, k), n * e8 * 0.94, p.drum === 1 ? 0.75 : 1); if (p.drum === 3) ev(T0 + i * e8, 'bell', song.key + 24 + semis(song, k), 0.25, 0.4); });
    g.forEach((k, i) => { if (!/[a-z]/i.test(k)) return; let n = 0; if (k !== k.toUpperCase()) { n = 1; while (g[i + n] === '~') n++; } notes.push({ t: T0 + i * e8, beat: bar * 4 + i / 2, k: k.toUpperCase(), pose: n && k === 'u' ? 7 : POSE[k.toUpperCase()], hold: n * e8, fin: !!p.fin }); });
    for (let b = 0; b < mel.length; b++) {
      const c = ch[b % ch.length], bt = T0 + b * 4 * spb; for (let q = 0; q < 4; q++) { const t = bt + q * spb, deg = +(c.length > 1 ? c[q < 2 ? 0 : 1] : c[0]), root = song.key + song.scale[deg - 1], tr = [0, 2, 4].map((i) => song.key + song.scale[(deg - 1 + i) % 7] + (deg - 1 + i > 6 ? 12 : 0));
        ev(t, 'kick', 0, 0, p.drum === 1 ? 0.75 : 1); if (q % 2 === 1 && p.drum > 1) ev(t, 'clap', 0, 0, 0.9); ev(t + e8, 'hat', 0, 0, p.drum > 1 ? 0.9 : 0.5); if (p.drum === 3) { ev(t + e8 / 2, 'tick'); ev(t + e8 * 1.5, 'tick'); }
        ev(t, 'bass', root - 24, e8 * 0.8, 1); ev(t + e8, 'bass', root - (p.drum === 3 ? 12 : 24), e8 * 0.8, 0.85); if (p.drum > 1) for (const m of tr) ev(t + e8, 'stab', m, e8 * 0.55, 0.5); if (q % 4 === 0) for (const m of tr) ev(t, 'pad', m, spb * 3.8, p.drum === 1 ? 0.8 : 0.45); }
      if (b === mel.length - 1 && p.drum > 1) for (let i = 0; i < 4; i++) ev(bt + 3 * spb + i * e8 / 2, 'snare', 0, 0, 0.4 + i * 0.18);
      if (b % 4 === 3 && p.drum === 3) ev(bt + 3.5 * spb, 'hey', 0, 0, 0.8); }
    bar += mel.length; }
  events.sort((a, b) => a.t - b.t); const out = { song, spb, beats: bar * 4, len: bar * 4 * spb, notes, events, sections }; cache.set(song.id, out); return out;
}
export const byId = (id) => SONGS.find((s) => s.id === id) || SONGS[0];

/** The band: schedules a compiled song a quarter second ahead. Its clock follows the audio device; without one it runs on game time. */
export function createBand(ctx) {
  let G = null, C = null, t = 0, idx = 0, base = 0, live = false, vol = 0, pan = 0, near = 0, loop = null; const bufs = {}, stepped = !!ctx.flags?.has?.('auto');
  const api = { playing: false, song: null, get t() { return t; }, get beat() { return C ? t / C.spb : 0; }, get c() { return C; }, get progress() { return C ? t / C.len : 0; } };
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  function build(ac) {
    const N = ctx.audio?.mix, out = ac.createGain(), lp = ac.createBiquadFilter(), pn = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(), cmp = ac.createDynamicsCompressor(), echo = ac.createDelay(0.6), eg = ac.createGain(); out.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = 16000; cmp.threshold.value = -14; cmp.ratio.value = 4; cmp.attack.value = 0.004; cmp.release.value = 0.14;
    const mix = ac.createGain(); mix.gain.value = 0.62; mix.connect(cmp).connect(lp).connect(pn).connect(out).connect(N?.music || ac.destination); echo.delayTime.value = 0.21; eg.gain.value = 0.2; mix.connect(echo); echo.connect(eg).connect(cmp); // one slap off the towers
    const sr = ac.sampleRate, mk = (n, sec, f) => { const b = ac.createBuffer(1, Math.floor(sr * sec), sr), d = b.getChannelData(0); let s = 1; const rnd = () => { s = (s * 16807) % 2147483647; return s / 1073741823.5 - 1; }, m = { p: 0, q: 0 }; for (let i = 0; i < d.length; i++) d[i] = f(i / sr, rnd, m); bufs[n] = b; }; const hp = (m, x, k) => { m.p += k * (x - m.p); return x - m.p; };
    mk('kick', 0.32, (q) => Math.sin(6.283 * (46 * q + 9.5 * (1 - Math.exp(-q * 34)))) * Math.exp(-q * 11) * 1.0 + Math.exp(-q * 400) * 0.35); mk('clap', 0.22, (q, r, m) => { const x = hp(m, r(), 0.25), e = [0, 0.011, 0.023].reduce((a, o) => a + (q >= o ? Math.exp(-(q - o) * 170) : 0), 0) * 0.5 + (q > 0.023 ? Math.exp(-(q - 0.023) * 24) * 0.6 : 0); m.q += 0.45 * (x - m.q); return m.q * e * 1.5; });
    mk('hat', 0.09, (q, r, m) => hp(m, r(), 0.8) * Math.exp(-q * 55) * 0.7); mk('tick', 0.04, (q, r, m) => hp(m, r(), 0.85) * Math.exp(-q * 130) * 0.45); mk('snare', 0.18, (q, r, m) => (hp(m, r(), 0.35) * Math.exp(-q * 26) + Math.sin(6.283 * 190 * q) * Math.exp(-q * 32) * 0.6) * 0.8);
    mk('hey', 0.34, (q, r, m) => { const f = 235 + 90 * Math.exp(-q * 9), e = Math.min(1, q * 60) * Math.exp(-Math.max(0, q - 0.09) * 14); m.q += f / sr; let s = 0; for (let h = 1; h < 12; h++) { const fr = f * h, A = Math.exp(-(((fr - 620) / 260) ** 2)) + 0.8 * Math.exp(-(((fr - 1950) / 420) ** 2)) + 0.12; s += Math.sin(6.283 * m.q * h) * A / h ** 0.35; } return (s * 0.22 + r() * 0.05) * e; });
    G = { ac, out, lp, pn, mix };
  }
  function voice(e, at) {
    const { ac, mix } = G; if (bufs[e.kind]) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = bufs[e.kind]; g.gain.value = e.v * { kick: 0.95, clap: 0.6, hat: 0.34, tick: 0.3, snare: 0.4, hey: 0.42 }[e.kind]; s.connect(g).connect(mix); s.start(at); return; }
    const g = ac.createGain(), f = hz(e.f), end = at + e.d, osc = (type, fr, det, to = g) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = fr; o.detune.value = det; o.connect(to); o.start(at); o.stop(end + 0.2); return o; }, env = (a, peak, sus, rel) => { g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(peak * e.v, at + a); g.gain.setTargetAtTime(sus * e.v, at + a, 0.06); g.gain.setTargetAtTime(0, end, rel); };
    if (e.kind === 'lead') { // a bright reed: two saws through a singing formant, late vibrato, a little scoop into the note
      const bp = ac.createBiquadFilter(), hp = ac.createBiquadFilter(); bp.type = 'peaking'; bp.frequency.value = 1350; bp.Q.value = 1.1; bp.gain.value = 9; hp.type = 'lowpass'; hp.frequency.value = 4200; bp.connect(hp).connect(g); const a = osc('sawtooth', f, -5, bp), b = osc('square', f, 6, bp), lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 5.8; lg.gain.setValueAtTime(0, at); lg.gain.linearRampToValueAtTime(e.d > 0.35 ? 16 : 5, at + Math.min(0.3, e.d)); lfo.connect(lg); for (const o of [a, b]) { lg.connect(o.detune); o.frequency.setValueAtTime(f * 0.965, at); o.frequency.exponentialRampToValueAtTime(f, at + 0.045); } lfo.start(at); lfo.stop(end + 0.2); env(0.018, 0.115, 0.085, 0.04); }
    else if (e.kind === 'bass') { const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 5; lp.frequency.setValueAtTime(900, at); lp.frequency.exponentialRampToValueAtTime(210, at + 0.16); lp.connect(g); osc('sawtooth', f, 0, lp); osc('sine', f, 0, lp); env(0.006, 0.32, 0.2, 0.03); }
    else if (e.kind === 'stab') { osc('triangle', f, 0); osc('sawtooth', f, 9).detune.value = 9; env(0.005, 0.045, 0.02, 0.03); } else if (e.kind === 'pad') { const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(g); osc('sawtooth', f, -7, lp); osc('sawtooth', f, 7, lp); env(0.12, 0.03, 0.026, 0.12); }
    else if (e.kind === 'bell') { osc('sine', f, 0); osc('sine', f * 3.01, 0).frequency.value = f * 3.01; env(0.003, 0.06, 0.0, 0.05); } g.connect(mix);
  }
  const seek = () => { idx = 0; while (idx < C.events.length && C.events[idx].t < t - 0.02) idx++; };
  Object.assign(api, {
    /** lead = seconds of silence before bar one (count-in happens there, at t < 0) */
    play(song, { lead = 0, again = null } = {}) { C = compile(song); t = -lead; api.song = song; api.playing = true; live = false; loop = again; seek(); }, stop() { api.playing = false; api.song = null; C = null; if (G) { G.out.gain.cancelScheduledValues(0); G.out.gain.setTargetAtTime(0, G.ac.currentTime, 0.12); vol = 0; } }, onEnd: null,
    /** where the loudspeaker is heard from: v 0..1, side −1..1, close 0..1 */
    place(v, side = 0, close = 1) { near = v; pan = side; if (!G) return; const T = G.ac.currentTime, m = (ctx.audio?.mix ? 1 : ctx.settings?.music ?? 0.7) * v * 0.72; if (Math.abs(m - vol) > 0.004) { vol = m; G.out.gain.setTargetAtTime(m, T, 0.12); } G.pn.pan?.setTargetAtTime?.(side * 0.7, T, 0.15); G.lp.frequency.setTargetAtTime(900 + 15000 * close * close, T, 0.2); },
    /** a few seconds rendered at once, for level checks */
    async bounce(song, from = 0, secs = 10, sr = 24000) { const keep = G, c = compile(song), off = new OfflineAudioContext(1, Math.ceil(secs * sr), sr); build(off); G.out.gain.value = 1; for (const e of c.events) if (e.t >= from && e.t < from + secs - 0.3) voice(e, e.t - from + 0.02); G = keep; return off.startRendering(); },
    /** a cue on top of the song: 'clap' 'hey' 'tick' … */
    hit(kind, v = 1) { if (G && G.ac.state === 'running') voice({ kind, v, f: 72, d: 0.1 }, G.ac.currentTime); },
    update(dt) {
      if (!api.playing || !C) return; const ac = ctx.audio?.context, on = !stepped && ac && ac.state === 'running'; t += dt;
      if (on) { if (!G || G.ac !== ac) build(ac); const lag = Math.min(0.12, ac.outputLatency || ac.baseLatency || 0.01); if (!live) { live = true; base = ac.currentTime - t - lag; seek(); }
        const at = ac.currentTime - base - lag, err = at - t; if (err > 0.5 || err < -0.12) { base = ac.currentTime - t - lag; seek(); } else if (err > 0.12) t = at; else t += err * Math.min(1, dt * 6);
        if (near > 0.004) { while (idx < C.events.length && C.events[idx].t < t + 0.26) { const e = C.events[idx++], w = base + e.t; if (w > ac.currentTime - 0.03) voice(e, Math.max(ac.currentTime, w)); } } else while (idx < C.events.length && C.events[idx].t < t + 0.26) idx++; }
      else live = false;
      if (t > C.len + 0.9) { const s = api.song, f = api.onEnd; if (loop) { const n = loop(s); if (n) { api.play(n, { lead: 4, again: loop }); return; } } api.playing = false; f?.(s); }
    },
  });
  return api;
}
