// 播放层：采样银行（懒渲染 + 分片）、混音台（总线/混响/闷音/闪避）、歌曲播放器（前瞻调度）
import { SPACES, clamp, db, impulse, runSync } from './dsp.js';
import { INST } from './instruments.js';
import { SONG_GAIN } from './loudness.js';

const now = () => performance.now();

/** 音色 buffer 仓库。渲染是 generator，分片跑，不卡画面；真来不及时才同步渲染。 */
export class Bank {
  constructor() { this.map = new Map(); this.queue = []; this.running = false; this.ws = 0; this.w = null; this.fly = null; this.seq = 0; this.fast = 0; this.bytes = 0; this.cap = typeof matchMedia !== 'undefined' && matchMedia('(pointer:coarse)').matches ? 48e6 : 80e6; /* 手机少留点旧曲的音色 */ this.stat = { ms: 0, n: 0, sync: 0 }; }
  /** 事件 → 它需要的 buffer 描述 */
  static need(e, tracks) {
    if (e.notes) { const id = tracks[e.tid].inst; return { key: 'p:' + e.key, sr: INST[id].sr, make: () => INST[id].render(e.notes), job: ['inst', id, e.notes] }; }
    if (e.drum) { const I = INST[e.drum], v = e.rr % I.vars; return { key: `d:${e.drum}:${v}`, sr: I.sr, make: () => I.render(v), job: ['inst', e.drum, v] }; }
    const T = tracks[e.tid], I = INST[T.inst];
    if (!I) throw new Error('没有乐器 ' + T.inst);
    const root = Math.round(e.midi / I.step) * I.step, layer = I.layers > 1 && e.vel > 0.68 ? 1 : 0;
    return { key: `n:${T.inst}:${root}:${layer}`, sr: I.sr, root, make: () => I.render(root, layer), job: ['inst', T.inst, root, layer] };
  }
  static *asGen(r) { return r && typeof r.next === 'function' ? yield* r : r; }
  get(key) { const e = this.map.get(key); if (e && e.data) { e.used = now(); return e.data; } return null; }
  /** 排队渲染。pri 小的先做：0 马上要用 1 环境声 2 本曲后半段 3 空闲备料 */
  request(n, pri = 3) {
    let e = this.map.get(n.key);
    if (!e) { e = { ...n, pri, data: null, used: now() }; e.done = new Promise((r) => (e.resolve = r)); this.map.set(n.key, e); this.queue.push(e); this.kick(); }
    else if (pri < e.pri) e.pri = pri;
    return e;
  }
  /** 换歌了：上一首还没渲染的音色不必再做 */
  drop(keep) { this.queue = this.queue.filter((e) => { if (e.pri !== 2 || keep.has(e.key)) return true; this.map.delete(e.key); e.resolve(); return false; }); }
  store(e, r) { const ch = Array.isArray(r) ? r : [r]; e.data = { ch, sr: e.sr, root: e.root, bufs: new Map() }; e.gen = null; for (const c of ch) this.bytes += c.byteLength; e.resolve(); this.stat.n++; }
  sync(n) { const e = this.request(n); if (!e.data) { const t = now(); const i = this.queue.indexOf(e); if (i >= 0) this.queue.splice(i, 1); this.store(e, runSync(e.gen || Bank.asGen(e.make()))); this.stat.sync++; this.stat.ms += now() - t; } e.used = now(); return e.data; }
  kick() { if (!this.ws) { this.ws = 1; startWorker().then((w) => { this.w = w; this.ws = 2; if (w) { w.onmessage = ({ data }) => this.back(data); w.onerror = () => { this.w = null; this.fly = null; this.kick(); }; } this.kick(); }); }
    if (this.ws === 2) this.send(); if (this.running) return; this.running = true; setTimeout(() => this.tick(), 0); }
  best(ok) { let b = null; for (const e of this.queue) if (ok(e) && (!b || e.pri < b.pri)) b = e; return b; }
  take(e) { const i = this.queue.indexOf(e); if (i >= 0) this.queue.splice(i, 1); }
  /** 交给后台线程：一次只送一件，下一件永远挑最急的 */
  send() { if (!this.w || this.fly) return; const e = this.best((e) => e.job); if (!e) return; this.take(e); this.fly = e; this.w.postMessage({ n: ++this.seq, job: e.job }); }
  back({ n, ch, err }) {
    const e = this.fly; if (n !== this.seq || !e) return; this.fly = null;
    if (!e.data) { if (ch) { if (this.map.get(e.key) === e) this.store(e, ch); else e.resolve(); } else { console.warn('[audio] 后台合成', e.key, err); e.job = null; this.queue.push(e); this.kick(); } }
    this.send();
  }
  /** 主线程分片：没有后台线程时全靠它；有的话只剩编曲谱这类零活 */
  tick() {
    const t0 = now(), mine = (e) => !e.job || (this.ws === 2 && !this.w) || (this.ws === 1 && this.fast > 0), budget = this.fast > 0 && !this.w ? 24 : this.w ? 3 : 6;
    let e; while ((e = this.best(mine)) && now() - t0 < budget) { e.gen ||= Bank.asGen(e.make()); const r = e.gen.next(); if (r.done) { this.take(e); this.store(e, r.value); } }
    this.stat.ms += now() - t0;
    if (this.best(mine)) setTimeout(() => this.tick(), this.fast > 0 && !this.w ? 0 : 16); else this.running = false;
  }
  trim(keep) {
    if (this.bytes < this.cap) return;
    for (const [k, e] of [...this.map].filter(([k, e]) => e.data && !keep.has(k) && !/^(ir|s|a):/.test(k)).sort((a, b) => a[1].used - b[1].used)) { for (const c of e.data.ch) this.bytes -= c.byteLength; this.map.delete(k); if (this.bytes < this.cap * 0.7) break; }
  }
  /** Float32Array → AudioBuffer（按 context 缓存） */
  buffer(ctx, d) { let b = d.bufs.get(ctx); if (!b) { b = ctx.createBuffer(d.ch.length, d.ch[0].length, d.sr); d.ch.forEach((c, i) => b.copyToChannel(c, i)); d.bufs.set(ctx, b); if (ctx.constructor.name !== 'OfflineAudioContext') d.ch = d.ch.map((c, i) => b.getChannelData(i)); } return b; }
}
/** 先按网址起；沙盒 iframe 不让的话，用一小段 blob 引导它去 import；都不行就回主线程 */
function startWorker() {
  if (typeof Worker === 'undefined' || typeof document === 'undefined') return Promise.resolve(null);
  const url = new URL('./worker.js', import.meta.url).href;
  const start = (src, blob) => new Promise((res) => {
    let w; const no = () => { clearTimeout(t); try { w?.terminate(); } catch {} if (blob) URL.revokeObjectURL(src); res(null); }, t = setTimeout(no, 6000);
    try { w = new Worker(src, { type: 'module' }); w.onerror = no; w.onmessage = () => { clearTimeout(t); w.onerror = w.onmessage = null; res(w); }; } catch { no(); }
  });
  return start(url).then((w) => { if (w) return w; try { return start(URL.createObjectURL(new Blob([`import ${JSON.stringify(url)}`], { type: 'text/javascript' })), true); } catch { return null; } });
}
export const bank = new Bank();
const irNeed = (space, sr) => ({ key: `ir:${space}:${sr}`, sr, make: () => impulse(sr, SPACES[space]), job: ['ir', space, sr] });

/** 混音台：在线和离线共用同一张图 */
export class Mixer {
  constructor(ctx, dest = ctx.destination) {
    this.ctx = ctx; const G = (v = 1) => { const g = ctx.createGain(); g.gain.value = v; return g; };
    this.master = G(0.84); this.lim = ctx.createDynamicsCompressor();
    Object.assign(this.lim.threshold, { value: -4 }); this.lim.knee.value = 3; this.lim.ratio.value = 14; this.lim.attack.value = 0.003; this.lim.release.value = 0.16;
    // 兜底软削波：-1dB 以下完全透明
    const sh = ctx.createWaveShaper(), N = 2049, c = new Float32Array(N); for (let i = 0; i < N; i++) { const x = (i / (N - 1)) * 2 - 1, a = Math.abs(x); c[i] = Math.sign(x) * (a < 0.86 ? a : 0.86 + 0.1 * Math.tanh((a - 0.86) / 0.1)); } sh.curve = c;
    this.master.connect(this.lim).connect(sh).connect(dest);
    // 三条总线；音乐和环境声经过「闷」滤波，音效少闷一点
    this.music = G(); this.duckG = G(); this.amb = G(); this.sfx = G();
    const lp = () => { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 20000; f.Q.value = 0.4; return f; };
    const air = ctx.createBiquadFilter(); air.type = 'highshelf'; air.frequency.value = 3800; air.gain.value = 4.5; // 整体提一点空气感，手机喇叭也听得清
    this.muf = [lp(), lp()]; this.mufS = lp(); this.mufG = G();
    this.music.connect(this.duckG).connect(air).connect(this.muf[0]).connect(this.mufG).connect(this.master);
    this.amb.connect(this.muf[1]).connect(this.master); this.sfx.connect(this.mufS).connect(this.master);
    this.revs = {};
  }
  /** 混响按需创建；wet 走回音乐或音效总线 */
  reverb(space, bus = 'music') {
    const k = space + ':' + bus; if (this.revs[k]) return this.revs[k];
    const c = this.ctx.createConvolver(); c.normalize = false; const sr = this.ctx.sampleRate, ir = bank.sync(irNeed(space, sr)).ch;
    const b = this.ctx.createBuffer(2, ir[0].length, sr); ir.forEach((x, i) => b.copyToChannel(x, i)); c.buffer = b;
    const out = this.ctx.createGain(); out.gain.value = space === 'water' ? 0.6 : space === 'valley' ? 0.8 : 0.9; c.connect(out).connect(this[bus]); return (this.revs[k] = c);
  }
  setMuffle(v, sec = 1) {
    const t = this.ctx.currentTime, f = 20000 * Math.pow(420 / 20000, clamp(v, 0, 1)), T = Math.max(0.03, sec);
    const go = (p, x, exp) => { p.cancelScheduledValues(t); p.setValueAtTime(Math.max(p.value, 1e-4), t); exp ? p.exponentialRampToValueAtTime(x, t + T) : p.linearRampToValueAtTime(x, t + T); };
    this.muf.forEach((m) => go(m.frequency, f, true)); go(this.mufS.frequency, 20000 * Math.pow(1800 / 20000, clamp(v, 0, 1)), true); go(this.mufG.gain, 1 - 0.12 * v);
  }
}

const LOOK = 1.6;
/** 一首歌的一次播放。layers 控制各轨的开合；所有音符提前 1.6 秒挂上去，加载地图卡一下也不断。 */
export class SongPlayer {
  constructor(mx, comp, { layers = 99, solo = null, gain = 1 } = {}) {
    this.mx = mx; this.c = comp; this.ctx = mx.ctx; const ctx = this.ctx, S = comp.song;
    this.out = ctx.createGain(); this.out.gain.value = 0; this.level = gain * db(SONG_GAIN[comp.id] ?? 0);
    let tail = this.out;
    // 整首歌的特效：走带抖动（静音酒店）、老喇叭
    if (S.fx?.wow) { const d = ctx.createDelay(0.1); d.delayTime.value = 0.03; for (const [r, a] of S.fx.wow) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = r; g.gain.value = a; o.connect(g).connect(d.delayTime); o.start(); (this.osc ||= []).push(o); } tail.connect(d); tail = d; }
    if (S.fx?.band) { for (const [type, f, q] of S.fx.band) { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; tail.connect(b); tail = b; } }
    tail.connect(mx.music); this.tail = tail;
    this.wet = ctx.createGain(); this.space = S.space || 'hall'; // 混响等脉冲响应备好再接（start 时）
    this.trk = {}; this.layers = layers;
    for (const [id, T] of Object.entries(S.tracks)) {
      const g = ctx.createGain(), l = ctx.createGain(); g.gain.value = db(T.vol ?? 0) * (T.inst && !T.kit ? INST[T.inst].trim : 1); l.gain.value = this.on(T, layers) && (!solo || solo.includes(id)) ? 1 : 0;
      g.connect(l); let o = l;
      if (T.lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = T.lp; f.Q.value = 0.5; o.connect(f); o = f; }
      if (T.pan) { const p = ctx.createStereoPanner(); p.pan.value = T.pan; o.connect(p); o = p; }
      o.connect(this.out);
      // 湿声也跟着整首的淡入淡出走
      const s = ctx.createGain(); s.gain.value = (T.send ?? 0.25); o.connect(s).connect(this.wet);
      this.trk[id] = { in: g, l, T, solo: !solo || solo.includes(id) };
    }
    this.main = comp.events; this.loop = comp.events.filter((e) => e.b === undefined ? e.t >= comp.loopStart - 1e-6 : e.b >= comp.loopBeat - 1e-9);
    this.live = new Set();
  }
  on(T, n) { return (T.layer || 1) <= n && !(T.upto && n > T.upto); }
  setLayers(n, sec = 1.5) { this.layers = n; const t = this.ctx.currentTime; for (const k of Object.values(this.trk)) { const p = k.l.gain; p.cancelScheduledValues(t); p.setTargetAtTime(this.on(k.T, n) && k.solo ? 1 : 0, t, Math.max(0.02, sec / 3)); } }
  needs(upto = Infinity) { const m = new Map(); for (const e of this.main) { if (e.t > upto) break; const n = Bank.need(e, this.c.song.tracks); if (!m.has(n.key)) m.set(n.key, n); } return m; }
  /** 备料：按出场顺序排队，只等前几秒的就绪 */
  async prepare(first = 5) { const all = this.needs(), head = this.needs(first); this.keys = new Set(all.keys()); bank.drop(this.keys); const w = [bank.request(irNeed(this.c.song.space || 'hall', this.ctx.sampleRate), 0).done];
    for (const [k, n] of all) { const e = bank.request(n, head.has(k) ? 0 : 2); if (head.has(k)) w.push(e.done); } await Promise.all(w); }
  start(at, fade = 1) {
    this.wet.connect(this.mx.reverb(this.space));
    this.t0 = at; this.origin = at; this.i = 0; this.list = this.main; this.pass = 0; const g = this.out.gain;
    g.setValueAtTime(fade > 0.05 ? 0.0001 : this.level, at); if (fade > 0.05) g.linearRampToValueAtTime(this.level, at + fade); this.playing = true;
  }
  /** 往前调度到 now+look。sync=true 时缺什么现场渲染（离线用） */
  pump(until, sync = false) {
    if (!this.playing) return;
    for (;;) {
      if (this.i >= this.list.length) {
        if (this.c.once) return;
        if (this.origin + this.c.length > until) return;
        this.origin += this.c.length - this.c.loopStart; this.list = this.loop; this.i = 0; this.pass++; if (!this.list.length) return;
      }
      const e = this.list[this.i], t = this.origin + e.t; if (t > until) return;
      const n = Bank.need(e, this.c.song.tracks); let d = bank.get(n.key);
      if (!d) { if (!sync && t - this.ctx.currentTime > 0.3) { bank.request(n, 0); return; } d = bank.sync(n); }
      if (sync || t > this.ctx.currentTime - 0.08) this.play(e, Math.max(t, sync ? 0 : this.ctx.currentTime), d); this.i++;
    }
  }
  play(e, t, d) {
    const ctx = this.ctx, tr = this.trk[e.tid], T = tr.T, buf = bank.buffer(ctx, d), g = ctx.createGain(), src = ctx.createBufferSource(); src.buffer = buf; src.connect(g).connect(tr.in);
    const keep = (s, g) => { this.live.add(s); s.onended = () => { this.live.delete(s); g.disconnect(); }; };
    if (e.notes) { src.start(t); keep(src, g); return; }
    if (e.drum) { const I = INST[e.drum]; g.gain.value = Math.pow(e.vel, 1.5) * Math.pow(I.trim, 0.55) * db((T.mix && T.mix[e.drum]) || 0); src.playbackRate.value = (0.985 + (e.rr % 7) * 0.005) * (T.tune || 1); src.start(t); keep(src, g); return; }
    const I = INST[T.inst], rate = Math.pow(2, (e.midi - d.root) / 12), v = Math.pow(e.vel, 1.55);
    if (I.kind === 'sus') {
      const a = Math.min(T.att ?? I.att, e.d * 0.6), r = T.rel ?? I.rel; src.loop = true; src.playbackRate.value = rate;
      g.gain.value = 0; // 事件时间之前的「固有值」默认是 1，不清零会漏出一个采样的爆音
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setTargetAtTime(0, t + Math.max(a, e.d - 0.05), r / 3); src.start(t, (e.midi * 0.37) % (buf.duration * 0.9)); src.stop(t + e.d + r * 3); keep(src, g); return;
    }
    if (e.roll) { // 轮指
      src.disconnect(); const N = Math.max(2, Math.round(e.d / e.roll)); let first = true;
      for (let k = 0; k < N; k++) for (const m of (e.ps || [e.midi])) {
        const u = k / N, tt = t + k * e.d / N + (k % 2) * 0.006, s = ctx.createBufferSource(), q = ctx.createGain(); s.buffer = buf; s.playbackRate.value = Math.pow(2, (m - d.root) / 12) * (1 + (k % 3 - 1) * 0.0006);
        const vv = v * (0.55 + 0.4 * Math.sin(Math.PI * Math.min(1, u * 1.2 + 0.12))) * (k % 2 ? 0.82 : 1) * (first ? 1.2 : 1); first = false;
        s.start(tt); q.gain.value = vv; if (k < N - 1) { q.gain.setTargetAtTime(0, tt + e.d / N * 1.15, 0.03); s.stop(tt + e.d / N * 1.15 + 0.2); } s.connect(q).connect(tr.in); keep(s, q);
      }
      return;
    }
    const pr = src.playbackRate; pr.value = rate;
    if (e.glide) { const gd = Math.min(0.09, e.d * 0.4); pr.setValueAtTime(rate * Math.pow(2, clamp(e.glide, -5, 5) / 12), t); pr.setValueAtTime(rate * Math.pow(2, clamp(e.glide, -5, 5) / 12), t + 0.03); pr.exponentialRampToValueAtTime(rate, t + 0.03 + gd); }
    else if (e.vib && e.d > 0.35) { const n = 48, c = new Float32Array(n), D = Math.min(e.d, 1.8); for (let i = 0; i < n; i++) { const x = i / (n - 1) * D; c[i] = rate * Math.pow(2, 0.28 * clamp((x - 0.1) / 0.3, 0, 1) * Math.sin(2 * Math.PI * 5.4 * x) * (1 - x / D * 0.5) / 12); } c[n - 1] = rate; pr.setValueCurveAtTime(c, t + 0.005, D); }
    g.gain.value = v;
    src.start(t); // stop 必须在 start 之后调用
    if (!I.ring) { const r = T.rel ?? I.rel, z = t + Math.max(0.03, e.d); g.gain.setTargetAtTime(0, z, r / 2.5); src.stop(z + r * 2.6); }
    keep(src, g);
  }
  fadeOut(sec = 1) {
    const t = this.ctx.currentTime, p = this.out.gain; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(0, t + sec);
    const live = this.live; this.playing = false; setTimeout(() => { for (const s of live) { try { s.stop(); } catch {} } }, sec * 1000 + 60);
    setTimeout(() => { try { this.out.disconnect(); this.tail.disconnect(); this.wet.disconnect(); (this.osc || []).forEach((o) => o.stop()); } catch {} }, sec * 1000 + 400);
  }
  /** 当前歌曲内时间（秒，循环后回卷） */
  time(at = this.ctx.currentTime) { const x = at - this.t0; const L = this.c.length, s = this.c.loopStart; return x < L || this.c.once ? x : s + ((x - s) % (L - s)); }
}
export { LOOK, irNeed };
