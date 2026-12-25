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
  /** Float32Array → AudioBuffer（各个 context 共用一份） */
  buffer(ctx, d) { let b = d.bufs.get(0); if (!b) { b = ctx.createBuffer(d.ch.length, d.ch[0].length, d.sr); d.ch.forEach((c, i) => b.copyToChannel(c, i)); d.bufs.set(0, b); d.ch = d.ch.map((c, i) => b.getChannelData(i)); } return b; }
}
/** 先按网址起；沙盒 iframe 不让的话，用一小段 blob 引导它去 import；都不行就回主线程 */
function startWorker() {
  if (typeof Worker === 'undefined' || typeof document === 'undefined') return Promise.resolve(null);
  const url = new URL('./worker.js', import.meta.url).href;
  const start = (src, blob) => new Promise((res) => {
    let w; const no = () => { clearTimeout(t); try { w?.terminate(); } catch {} if (blob) URL.revokeObjectURL(src); res(null); }, t = setTimeout(no, 6000);
    try { w = blob ? new Worker(src) : new Worker(src, { type: 'module' }); w.onerror = no; w.onmessage = () => { clearTimeout(t); w.onerror = w.onmessage = null; res(w); }; } catch { no(); }
  });
  return start(url).then((w) => { if (w) return w; try { return start(URL.createObjectURL(new Blob([`import(${JSON.stringify(url)})`], { type: 'text/javascript' })), true); } catch { return null; } });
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
  constructor(mx, comp, { layers = 99, solo = null, gain = 1, bare = false } = {}) {
    this.mx = mx; this.c = comp; this.ctx = mx.ctx; const ctx = this.ctx, S = comp.song;
    this.out = ctx.createGain(); this.out.gain.value = 0; this.level = gain * db(SONG_GAIN[comp.id] ?? 0);
    let tail = this.out;
    // 整首歌的特效：走带抖动（静音酒店）、老喇叭
    if (S.fx?.wow) { const d = ctx.createDelay(0.1); d.delayTime.value = 0.03; for (const [r, a] of S.fx.wow) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = r; g.gain.value = a; o.connect(g).connect(d.delayTime); o.start(); (this.osc ||= []).push(o); } tail.connect(d); tail = d; }
    if (S.fx?.band) { for (const [type, f, q] of S.fx.band) { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; tail.connect(b); tail = b; } }
    tail.connect(mx.music); this.tail = tail;
    this.wet = ctx.createGain(); this.space = S.space || 'hall'; // 混响等脉冲响应备好再接（start 时）
    this.trk = {}; this.layers = layers;
    if (!bare) for (const [id, T] of Object.entries(S.tracks)) {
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

let cw, cwo, cseq = 0; const cwait = new Map(), sent = new Set();
const convWorker = () => cw ||= startWorker().then((w) => { cwo = w; if (w) { w.onmessage = ({ data }) => { cwait.get(data.n)?.(data.ch); cwait.delete(data.n); }; w.onerror = w.onmessageerror = () => convFail(); } return w; });
/** 混响线程死了：排队的都放行（各自退回现场卷积），以后不再用它 */
function convFail() { try { cwo?.terminate(); } catch {} cwo = null; cw = Promise.resolve(null); sent.clear(); for (const f of cwait.values()) f(null); cwait.clear(); }
/** 后台：干声 + 混响(湿声) → 两个声道 */
function convolve(w, key, ir, c, far) {
  return new Promise((res) => { const n = ++cseq, x = c.map((v) => v.slice()), t0 = performance.now(), chk = () => { if (document.hidden || performance.now() - t0 > 9000 && !again) { again = 1; t = setTimeout(chk, 2500); } else convFail(); }; let again = 0, t = setTimeout(chk, 7000); cwait.set(n, (r) => { clearTimeout(t); res(r || null); }); w.postMessage({ n, conv: key, ir: sent.has(key) ? null : ir, x, far }, x.map((v) => v.buffer)); sent.add(key); });
}
/** 正片用的播放器：不让几十个音符一起压在实时音频线程上（手机的小核一忙不过来音乐就一卡一卡），
 *  而是用 OfflineAudioContext 在后台提前十秒把下一段混好，实时线程只放一两条现成的录音。
 *  每段连尾音一起录，段与段的尾音叠着放，听起来跟现场一样。 */
const AHEAD = 10, STEP = 6;
export class FrozenPlayer extends SongPlayer {
  constructor(mx, comp, o = {}) { super(mx, comp, { ...o, bare: true }); this.lay = o.layers ?? 99; this.st = null; this.old = []; this.stat = { n: 0, ms: 0, late: 0 }; }
  static get ok() { return !FrozenPlayer.off && typeof OfflineAudioContext !== 'undefined'; }
  sig(n) { return Object.entries(this.c.song.tracks).filter(([, T]) => this.on(T, n)).map(([k]) => k).join(); }
  /** 不回卷的时间轴上 [a,b) 之间的音 */
  between(a, b) {
    const L = this.c.length, S = this.c.loopStart, out = []; for (const e of this.main) if (e.t >= a && e.t < b && (e.t < L || this.c.once)) out.push([e.t, e]);
    if (!this.c.once && b > L - 0.1) { const P = L - S; for (let k = Math.max(1, Math.floor((a - L) / P)); k * P + S - 0.1 < b; k++) for (const e of this.loop) { const t = e.t + k * P; if (t >= a && t < b && e.t < L) out.push([t, e]); } }
    return out.sort((x, y) => x[0] - y[0]);
  }
  /** 录 [a,b)；pre=往前多录几秒（换层时把还在响的长音也接上） */
  async render(a, b, layers, pre = 0, live = false) {
    const ev = this.between(a - pre, b), T0 = performance.now(), sr = this.ctx.sampleRate, ir = irNeed(this.space, sr), ds = [];
    const need = ev.map(([, e]) => bank.request(Bank.need(e, this.c.song.tracks), 1)); await Promise.all([bank.request(ir, 0).done, ...need.map((x) => x.done)]);
    let end = b; ev.forEach(([t, e], i) => { const d = need[i].data || bank.sync(Bank.need(e, this.c.song.tracks)); ds.push(d); const I = e.drum ? INST[e.drum] : INST[this.c.song.tracks[e.tid].inst], len = d.ch[0].length / d.sr; end = Math.max(end, t + (e.notes || e.drum || I.ring ? len / (e.midi && d.root ? Math.pow(2, (e.midi - d.root) / 12) : 1) : e.d + (this.c.song.tracks[e.tid].rel ?? I.rel) * 3)); });
    const IR = bank.sync(ir).ch, irs = IR[0].length / sr, D = Math.min(end - a + irs * 0.8, b - a + 9) + pre, lv = 1 / this.level, far = (this.space === 'water' ? 0.6 : this.space === 'valley' ? 0.8 : 0.9) * lv, w = live ? null : await convWorker();
    // 混响：给 ConvolverNode 换脉冲响应要在主线程做一遍 FFT（一卡），所以把要进混响的那路单独录成 3、4 声道，交给后台线程去卷
    const o = new OfflineAudioContext(w ? 4 : 2, Math.ceil(D * sr), sr), mg = w && o.createChannelMerger(4), into = (n, c0) => { const sp = o.createChannelSplitter(2), st = o.createGain(); st.channelCount = 2; st.channelCountMode = 'explicit'; n.connect(st).connect(sp); sp.connect(mg, 0, c0); sp.connect(mg, 1, c0 + 1); };
    const dry = o.createGain(); if (w) { o.destination.channelInterpretation = 'discrete'; into(dry, 0); mg.connect(o.destination); } else dry.connect(o.destination);
    const q = new SongPlayer({ ctx: o, music: dry }, { ...this.c, song: { ...this.c.song, fx: null } }, { layers }); q.out.gain.value = 1;
    if (w) into(q.wet, 2); else { const c = o.createConvolver(); c.normalize = false; const B = o.createBuffer(2, IR[0].length, sr); IR.forEach((v, i) => B.copyToChannel(v, i)); c.buffer = B; const g = o.createGain(); g.gain.value = far; q.wet.connect(c).connect(g).connect(o.destination); }
    let t1 = performance.now(); for (let i = 0; i < ev.length; i++) { q.play(ev[i][1], Math.max(0, ev[i][0] - a + pre), ds[i]); if (performance.now() - t1 > 4) { await new Promise((r) => setTimeout(r)); t1 = performance.now(); } }
    let buf = await o.startRendering(); q.live.clear();
    if (w) { const c = [0, 1, 2, 3].map((k) => buf.getChannelData(k)), x = await convolve(w, ir.key, IR, c, far); if (!x) { convFail(); return this.render(a, b, layers, pre, true); } buf = this.ctx.createBuffer(2, c[0].length, sr); x.forEach((v, k) => buf.copyToChannel(v, k)); }
    this.stat.n++; this.stat.ms += performance.now() - T0; this.stat.k = (performance.now() - T0) / 1000 / (b - a); return { a, b, pre, buf };
  }
  async prepare(first = 5) { await super.prepare(first); if (this.c.once && !this.c.length) return; this.head = await this.render(0, 2.5, this.lay); }
  start(at, fade = 1) {
    const g = this.out.gain; this.t0 = at; g.setValueAtTime(fade > 0.05 ? 0.0001 : this.level, at); if (fade > 0.05) g.linearRampToValueAtTime(this.level, at + fade); this.playing = true;
    this.st = this.stream(this.lay, this.head.b); this.put(this.st, this.head); this.head = null; this.pump();
  }
  stream(lay, next) { const g = this.ctx.createGain(); g.connect(this.out); return { lay, next, g, busy: false }; }
  put(st, r) {
    if (!this.playing || (st.dead && r.a >= st.until)) return; const s = this.ctx.createBufferSource(), now = this.ctx.currentTime; s.buffer = r.buf; s.connect(st.g); let at = this.t0 + r.a, off = r.pre; if (at < now + 0.01) { const late = now + 0.01 - at; if (r.a > 0) this.stat.late++; at += late; off += late; if (off >= r.buf.duration) return; }
    s.start(at, off); this.live.add(s); s.onended = () => { this.live.delete(s); s.disconnect(); s.buffer = null; };
  }
  pump() {
    const st = this.st; if (!this.playing || !st || st.busy) return; if (this.c.once && st.next >= this.c.length + 1) return; const pos = this.ctx.currentTime - this.t0; if (st.next > pos + AHEAD) return;
    if (st.next < pos) st.next = pos + 0.3; // 拖太久了（比如切后台回来）：从眼前接着录
    const a = st.next, b = a + (a < 4 ? 3.5 : STEP); st.busy = true; st.next = b; this.render(a, b, st.lay).then((r) => { st.busy = false; st.fail = 0; this.put(st, r); this.pump(); }, (e) => { st.busy = false; st.fail = (st.fail || 0) + 1; st.next = a; if (st.fail >= 2) { FrozenPlayer.off = 1; this.onDead?.(); } console.warn('[audio] 预录', e); });
  }
  /** 换层：从一秒多以后另录一条，慢慢换过去 */
  setLayers(n, sec = 1.5) {
    this.layers = n; if (!this.playing) { if (this.sig(n) !== this.sig(this.lay)) { this.lay = n; this.head = null; } return; } if (this.sig(n) === this.sig(this.lay)) { this.lay = n; return; }
    this.lay = n; const my = this.sw = (this.sw || 0) + 1, go = async () => {
      const a = Math.max(0, this.ctx.currentTime - this.t0) + 0.35 + Math.min(1.5, (this.stat.k || 0.2) * 9), st = this.stream(n, a + 3), r = await this.render(a, a + 3, n, Math.min(4, a)); if (my !== this.sw || !this.playing) { st.g.disconnect(); return; }
      const o = this.st, T = Math.max(this.t0 + a, this.ctx.currentTime + 0.02, Math.min(o.full || 0, this.t0 + a + 2.6)), w = Math.max(0.05, sec * 0.8); st.full = T + w; o.dead = true; o.until = T + w - this.t0; o.g.gain.setValueAtTime(1, T); o.g.gain.linearRampToValueAtTime(0, T + w); setTimeout(() => o.g.disconnect(), (T + w - this.ctx.currentTime) * 1000 + 200);
      st.g.gain.setValueAtTime(0.0001, this.ctx.currentTime); st.g.gain.setValueAtTime(0.0001, T); st.g.gain.linearRampToValueAtTime(1, T + w); this.st = st; this.put(st, r); this.pump();
    }; go().catch((e) => { this.lay = this.st.lay; console.warn('[audio] 换层', e); });
  }
}
export { LOOK, irNeed };

/** 放一整段录好的伴奏。接口跟 SongPlayer 对得上（time / pump / fadeOut / setLayers） */
export class TrackPlayer {
  constructor(mx, tr) {
    this.ctx = mx.ctx; this.c = { id: tr.id, bpm: tr.bpm, song: { meter: 4 }, meter: 4, length: tr.len }; const X = this.ctx;
    this.src = X.createBufferSource(); this.src.buffer = tr.buf; this.skip = tr.skip; this.g = X.createGain(); this.g.gain.value = tr.gain / 0.84 * 0.87; // 0.87：主歌跟原来的曲子一样响。 录的时候已经过了一遍总音量和“空气感”，这里抵掉
    const f = X.createBiquadFilter(); f.type = 'highshelf'; f.frequency.value = 3800; f.gain.value = -4.5; this.src.connect(f).connect(this.g).connect(mx.music);
  }
  /** from：从第几秒接着放（暂停回来用） */
  start(at, from = 0) { this.t0 = at - from; this.src.start(at, this.skip + from); this.playing = true; this.src.onended = () => { this.playing = false; this.g.disconnect(); }; }
  time(at = this.ctx.currentTime) { return at - this.t0; }
  pump() {} setLayers() {}
  fadeOut(sec = 1) { const t = this.ctx.currentTime; if (!this.playing) return; this.g.gain.setTargetAtTime(0, t, Math.max(0.01, sec / 3)); try { this.src.stop(t + sec * 1.6); } catch {} }
}
