// Plays songs that the farm renders chunk by chunk: sample-accurate scheduling, live stem gains, beat clock.
const LOOKAHEAD = 2.6;
export function createDecks(ac, farm, sr) {
  const decks = new Set(); let keyN = 1;
  class Deck {
    /** opts: {bar, seed, bpm, vol, fade, loop} */
    constructor(song, meta, out, opts = {}) {
      this.song = song; this.meta = meta; this.key = 'd' + keyN++; this.stems = meta.stems || ['mix']; this.gain = ac.createGain(); this.gain.gain.value = 0; this.gain.connect(out); this.stemG = this.stems.map(() => { const g = ac.createGain(); g.connect(this.gain); return g; });
      this.next = 0; this.pending = 0; this.done = false; this.dead = false; this.marks = []; this.live = new Set(); this.vol = opts.vol ?? 1; this.fadeIn = opts.fade ?? 0.6; this.bpm = opts.bpm || meta.bpm; this.under = 0; this.started = 0; this.mark = null; this.beatN = 0; this.n = Math.round(sr * (farm.isLocal ? 0.05 : 0.5)); this.onEnd = opts.onEnd;
      farm.ask('music', { cmd: 'open', key: this.key, song, sr, bpm: opts.bpm, opts: { startBar: opts.bar || 0, seed: opts.seed || 1, loop: opts.loop }, pri: 0 }); decks.add(this); this.pull();
    }
    pull() { if (this.dead || this.done || this.pending > (farm.isLocal ? 5 : 1)) return; this.pending++; farm.ask('music', { cmd: 'pull', key: this.key, n: this.n, sr, pri: 1 }).then((r) => { this.pending--; if (this.dead || !r || r.gone) return; this.take(r); }); }
    take(r) {
      const now = ac.currentTime; const lead = farm.isLocal ? 0.7 : 0.08; if (!this.next) { this.next = Math.ceil((now + lead) * sr) / sr; this.started = this.next; this.fade(this.vol, this.fadeIn); } else if (this.next < now + 0.01) { this.next = Math.ceil((now + (farm.isLocal ? 1.6 : 0.1)) * sr) / sr; this.under++; }
      const n = r.bufs[0].length; for (let s = 0; s < this.stems.length; s++) { const b = ac.createBuffer(2, n, sr); b.copyToChannel(r.bufs[s * 2], 0); b.copyToChannel(r.bufs[s * 2 + 1], 1); const src = ac.createBufferSource(); src.buffer = b; src.connect(this.stemG[s]); src.start(this.next); this.live.add(src); src.onended = () => { src.disconnect(); this.live.delete(src); }; }
      for (const m of r.marks) this.marks.push({ t: this.next + m.at / sr, bar: m.bar, name: m.name, energy: m.energy, bars: m.bars, beat: 0 }); this.next += n / sr; if (r.done) { this.done = true; }
    }
    /** called every frame: refills and reports beats as they become audible */
    tick(beat) {
      const now = ac.currentTime; if (!this.done && this.next - now < LOOKAHEAD) this.pull();
      while (this.marks.length) { const m = this.marks[0], t = m.t + m.beat * 60 / this.bpm; if (t > now) break; this.mark = m; beat?.(this, m, m.beat, this.beatN++); if (++m.beat >= 4) this.marks.shift(); }
      if (this.done && !this.ended && now > this.next) { this.ended = true; const f = this.onEnd; this.stop(0.05); f?.(); }
    }
    stem(name, v, t = 0.5) { const i = this.stems.indexOf(name); if (i >= 0) this.stemG[i].gain.setTargetAtTime(v, ac.currentTime, t / 3); }
    fade(v, t = 0.6) { this.vol = v; const g = this.gain.gain, now = ac.currentTime; g.cancelScheduledValues(now); g.setTargetAtTime(v, Math.max(now, this.started || 0), Math.max(0.01, t / 3)); }
    stop(t = 0.6) { if (this.dead) return; this.dead = true; this.fade(0, t); farm.ask('music', { cmd: 'close', key: this.key, pri: 0 }); setTimeout(() => { for (const s of this.live) { try { s.stop(); } catch { /* ended */ } } this.gain.disconnect(); decks.delete(this); }, t * 1000 + 200); }
  }
  return { Deck, decks, starving: () => { for (const d of decks) if (!d.dead && !d.done && d.next - ac.currentTime < 1.2) return true; return false; } };
}
