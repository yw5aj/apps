// Vehicle voices: each slot is one engine (AudioWorklet model, or a loop sampler when worklets are refused) through distance filter → gain → pan.
import { engineFactory, engineWorkletSource } from './enginelib.js';
const { types } = engineFactory();
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;

/** Rpm and load from whatever the vehicle exposes. sim.rpm is 0..1.05 with ~0.24 at idle for geared cars and ~0.12 for single speed. */
export function engineState(v, out) {
  const t = types[v.type] || types.sedan, sp = Math.abs(v.speed || 0), vmax = v.spec?.vmax || 45, thr = clamp(v.input?.throttle || 0);
  if (t.ev) { out.rpm = t.top * Math.min(1.08, sp / vmax + (v.sim?.wheelspin || 0) * 0.3); out.load = Math.max(thr, clamp(v.input?.brake || 0) * 0.5); return out; }
  const idle = (v.spec?.gears || 1) > 1 ? 0.24 : v.isBoat ? 0.16 : 0.12, raw = v.rpm ?? (0.24 + 0.6 * (sp / vmax)); const k = clamp((raw - idle) / (1 - idle), 0, 1.06);
  out.rpm = t.idle + (t.red - t.idle) * k; out.load = v.sim?.cut > 0 ? 0.05 : clamp(v.load ?? thr); if (v.driver === 'ai' && v.sim?.cut === undefined) out.load = 0.35 + 0.4 * thr; return out;
}

export function createEngineBank(ac, farm, sr, dest, count, noWorklet) {
  let worklet = null, failed = noWorklet || !ac.audioWorklet || typeof AudioWorkletNode === 'undefined'; const loops = {};
  const ready = failed ? Promise.resolve(false) : (async () => { const url = URL.createObjectURL(new Blob([engineWorkletSource(engineFactory)], { type: 'text/javascript' })); try { await ac.audioWorklet.addModule(url); worklet = true; } catch { failed = true; } finally { URL.revokeObjectURL(url); } for (const s of slots) s.build(); return !!worklet; })();
  /** four loops per type (two speeds × coast/pull), rendered by the same model */
  function sampler(type) { return loops[type] ||= (() => { const t = types[type], L = { t, list: [] }, pts = t.ev ? [0.18, 0.6] : [0, 0.32, 0.8]; for (const p of pts) { const rpm = t.ev ? t.top * p : t.idle + (t.red - t.idle) * p, e = { rpm, buf: null }; L.list.push(e); farm.ask('fx', { cmd: 'engine', type, sr, rpm, load: p ? 0.8 : 0.15, pri: 2 }).then((r) => { if (r) { e.buf = ac.createBuffer(1, r.bufs[0].length, sr); e.buf.copyToChannel(r.bufs[0], 0); } }); } return L; })(); }
  class Slot {
    constructor() {
      this.v = null; this.type = null; this.lp = ac.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 6000; this.lp.Q.value = 0.4; this.g = ac.createGain(); this.g.gain.value = 0; this.pan = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); this.lp.connect(this.g).connect(this.pan).connect(dest); this.srcs = []; this.free = 0; this.connected = false;
    }
    build() { if (worklet && !this.node) { this.node = new AudioWorkletNode(ac, 'shekou-engine', { numberOfInputs: 0, outputChannelCount: [1] }); this.pr = this.node.parameters.get('rpm'); this.pl = this.node.parameters.get('load'); this.pd = this.node.parameters.get('dop'); if (this.v) { const v = this.v; this.v = null; this.attach(v); } } else if (failed && this.v) { const v = this.v; this.v = null; this.attach(v); } }
    attach(v) {
      this.v = v; this.type = types[v.type] ? v.type : 'sedan'; this.g.gain.cancelScheduledValues(0); this.g.gain.setTargetAtTime(0, ac.currentTime, 0.01); this.fresh = true;
      if (worklet && this.node) { if (!this.connected) { this.node.connect(this.lp); this.connected = true; } this.node.port.postMessage({ type: this.type, live: true }); } else if (failed) { this.drop(); this.samp = sampler(this.type); }
    }
    drop() { for (const s of this.srcs) { try { s.src.stop(); } catch { /* not started */ } s.src.disconnect(); s.g.disconnect(); } this.srcs.length = 0; this.samp = null; }
    detach() { if (!this.v) return; this.v = null; this.g.gain.setTargetAtTime(0, ac.currentTime, 0.05); this.free = ac.currentTime + 0.3; }
    /** stop burning audio time once faded out */
    idle(now) { if (this.v || !this.free || now < this.free) return; this.free = 0; if (this.connected) { this.node.port.postMessage({ live: false }); this.node.disconnect(); this.connected = false; } this.drop(); }
    drive(rpm, load, dop, vol, cut, pan) {
      const now = ac.currentTime, k = this.fresh ? 0.004 : 0.035; this.fresh = false; this.g.gain.setTargetAtTime(vol, now, 0.05); this.lp.frequency.setTargetAtTime(cut, now, 0.08); if (this.pan.pan) this.pan.pan.setTargetAtTime(pan, now, 0.05);
      if (this.node && worklet) { this.pr.setTargetAtTime(rpm, now, k); this.pl.setTargetAtTime(load, now, 0.04); this.pd.setTargetAtTime(dop, now, 0.06); return; }
      if (!this.samp) return; const L = this.samp.list; if (!this.srcs.length) { if (!L.every((e) => e.buf)) return; for (const e of L) { const src = ac.createBufferSource(), g = ac.createGain(); src.buffer = e.buf; src.loop = true; g.gain.value = 0; src.connect(g).connect(this.lp); src.start(); this.srcs.push({ src, g, rpm: e.rpm }); } }
      const r = Math.max(60, rpm), S = this.srcs; for (let i = 0; i < S.length; i++) { const lo = i ? S[i - 1].rpm : 0, hi = i < S.length - 1 ? S[i + 1].rpm : 1e9, c = S[i].rpm; let w = r <= c ? (i ? clamp((r - lo) / (c - lo)) : 1) : (i < S.length - 1 ? clamp((hi - r) / (hi - c)) : 1); S[i].src.playbackRate.setTargetAtTime(clamp(r / Math.max(60, c) * dop, 0.25, 3), now, k); S[i].g.gain.setTargetAtTime(Math.sqrt(w) * (0.5 + 0.5 * load), now, 0.04); }
    }
  }
  const slots = Array.from({ length: count }, () => new Slot());
  return { slots, ready, types, get mode() { return worklet ? 'worklet' : failed ? 'sampler' : 'loading'; } };
}
