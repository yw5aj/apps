// METRO sound: noise beds, a stepping traction whine, rail joints, brakes, chimes and one tireless busker. All synthesised, played through the
// game's world bus so volume, muting and the tunnel reverb apply. Silent (and free) until the browser allows audio.
export function createSound(ctx) {
  let ac = null, out = null, L = null, beat = 0, joint = 0, step = 0, mel = 4, next = 0;
  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19], f = (n) => 220 * 2 ** (n / 12);
  function build() {
    const A = ctx.audio, c = A?.context, N = A?.nodes?.(); if (!c || !N?.fx) return false; ac = c; out = ac.createGain(); out.gain.value = 0; out.connect(N.fx); const len = ac.sampleRate * 3, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0); let b = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; b = b * 0.97 + w * 0.03; d[i] = w * 0.5 + b * 3; }
    const bed = (type, freq, q) => { const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = freq; fl.Q.value = q; const g = ac.createGain(); g.gain.value = 0; s.connect(fl).connect(g).connect(out); s.start(0, Math.random() * 2); return { g: g.gain, f: fl.frequency }; };
    const osc = (type, freq) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = freq; const g = ac.createGain(); g.gain.value = 0; o.connect(g).connect(out); o.start(); return { g: g.gain, f: o.frequency }; };
    L = { buf, air: bed('lowpass', 210, 0.4), rumble: bed('lowpass', 120, 0.8), roar: bed('bandpass', 420, 0.6), wind: bed('bandpass', 800, 0.9), hiss: bed('highpass', 3800, 0.4), whine: osc('triangle', 200), whine2: osc('sine', 400), squeal: osc('sine', 2350), esc: bed('bandpass', 95, 3) }; return true;
  }
  const to = (p, v, t = 0.08) => p.setTargetAtTime(v, ac.currentTime, t);
  function tone(freq, at, dur, vol, type = 'sine', dest = out) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, at + dur); o.connect(g).connect(dest); o.start(at); o.stop(at + dur + 0.05); }
  function thump(vol, freq = 110) { const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = L.buf; fl.type = 'lowpass'; fl.frequency.value = freq * 3; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11); s.connect(fl).connect(g).connect(out); s.start(t, Math.random() * 2, 0.15); }
  const pluck = (n, vol, len = 0.9) => { const t = ac.currentTime + 0.02; tone(f(n), t, len, vol, 'triangle'); tone(f(n) * 2.005, t, len * 0.5, vol * 0.35, 'sine'); tone(f(n) * 3.01, t, len * 0.22, vol * 0.18, 'sine'); };
  return {
    /** s: {on, train 0..1 how near the loudest train is, v its speed, acc, aboard, wind 0..1, belt 0..1, busker 0..1} */
    update(dt, s) {
      if (!ac && !(s.on && build())) return; to(out.gain, s.on ? 0.9 : 0, s.on ? 0.25 : 0.12); if (!s.on) return; const k = s.train, v = s.v, vn = Math.min(1, v / 22), ab = s.aboard ? 0.62 : 1;
      to(L.air.g, 0.10); to(L.esc.g, 0.10 * s.belt); to(L.rumble.g, k * Math.min(1, v / 7) * 0.55 * ab); to(L.rumble.f, 80 + 130 * vn); to(L.roar.g, k * vn * vn * 0.34 * ab); to(L.roar.f, 260 + 520 * vn); to(L.wind.g, s.wind * 0.42, 0.2); to(L.wind.f, 420 + 700 * s.wind, 0.2);
      const pull = Math.abs(s.acc) > 0.2 ? 1 : 0.12, gear = Math.floor(v / 4.2), fr = 150 + (v - gear * 4.2) * 58 + gear * 62; to(L.whine.f, fr, 0.04); to(L.whine2.f, fr * 2.99, 0.04); to(L.whine.g, k * pull * Math.min(1, v / 1.2) * (1 - vn * 0.7) * 0.045 * ab); to(L.whine2.g, k * pull * Math.min(1, v / 1.2) * (1 - vn * 0.8) * 0.014 * ab); const sq = s.acc < -0.4 && v < 4 && v > 0.25 ? 1 : 0; to(L.squeal.g, k * sq * 0.012); to(L.squeal.f, 2250 + v * 90);
      to(L.hiss.g, 0.0); joint += v * dt; if (v > 3 && k > 0.05 && joint > 12.5) { joint = 0; thump(0.34 * k * ab); beat = 0.085 * 12 / Math.max(6, v); } if (beat > 0 && (beat -= dt) <= 0) { beat = 0; thump(0.26 * k * ab, 95); }
      if (s.busker > 0.02) { next -= dt; if (next <= 0) { const q = 0.27; next = q; step = (step + 1) % 32; const bass = [-12, -12, -5, -5, -3, -3, -7, -5][Math.floor(step / 4)]; if (step % 4 === 0) pluck(bass, 0.12 * s.busker, 1.4); if (step % 4 === 2) { pluck(bass + 12, 0.05 * s.busker, 0.5); pluck(bass + 19, 0.045 * s.busker, 0.5); } if (Math.random() < (step % 2 ? 0.35 : 0.75)) { mel = Math.max(0, Math.min(8, mel + Math.floor(Math.random() * 5) - 2)); pluck(SCALE[mel], 0.13 * s.busker, step % 8 === 6 ? 1.6 : 0.8); } } }
    },
    /** kind: 'ann' announcement bell, 'close' door warning, 'open', 'tap', 'deny' */
    cue(kind, vol = 1) { if (!ac) return; const t = ac.currentTime + 0.02; if (kind === 'ann') [659, 523, 784].forEach((q, i) => tone(q, t + i * 0.2, 0.7, 0.09 * vol)); else if (kind === 'close') for (let i = 0; i < 6; i++) tone(i % 2 ? 1175 : 1397, t + i * 0.36, 0.2, 0.06 * vol, 'triangle'); else if (kind === 'open') [784, 1047].forEach((q, i) => tone(q, t + i * 0.16, 0.4, 0.07 * vol)); else if (kind === 'tap') { tone(1760, t, 0.12, 0.10 * vol, 'triangle'); tone(2217, t + 0.09, 0.16, 0.08 * vol, 'triangle'); } else if (kind === 'deny') { tone(330, t, 0.18, 0.11 * vol, 'square'); tone(262, t + 0.2, 0.3, 0.10 * vol, 'square'); }
      if (kind === 'open' || kind === 'shut') { const g = L.hiss.g; g.cancelScheduledValues(t); g.setValueAtTime(0.10 * vol, t); g.setTargetAtTime(0, t + 0.25, 0.12); } if (kind === 'shut') thump(0.4 * vol, 160); },
  };
}
