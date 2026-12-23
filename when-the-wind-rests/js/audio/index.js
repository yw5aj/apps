// 声音总入口。用法见 docs/AUDIO.md
//   audio.unlock()（必须在用户手势里）→ audio.music('theme') → audio.sfx('page') → audio.ambience(['town','birds'])
import { clamp, runSync } from './dsp.js';
import { Mixer, SongPlayer, bank, irNeed, LOOK } from './player.js';
import { SONGS, getSong } from './songs/index.js';
import { SFX, clearSfxMemo, renderSfx } from './sfx.js';
import { AMB, AmbLayer } from './ambience.js';

/**
 * 全部别名集中在这里。值可以是：
 *   'id'            直接换名
 *   'id@音量@速率'   音效专用：换名并顺手调音量/音高，如 'phone_buzz@.45'
 *   ['a','b']       环境声专用：叠几层
 */
export const ALIAS = {
  music: {
    title: 'theme', menu: 'theme', main: 'theme', credits: 'theme_credits', town: 'oldtown', night: 'oldtown_night', lake: 'erhai', erhai_day: 'erhai', mountain: 'cangshan', moon: 'shuanglang',
    xizhou: 'dye', zhoucheng: 'dye', ranfang: 'dye', maze_moon: 'maze_hotel', boss: 'battle_boss', final: 'battle_final', luoquan: 'battle_luoquan', akun: 'game_akun', reunion_soft: 'rain', luozong: 'luo', sea: 'seabed',
  },
  amb: {
    lake: 'erhai', waves: 'erhai', lake_night: ['erhai', 'night'], erhai_night: ['erhai', 'night'], oldtown: 'town', crowd: 'town', oldtown_night: 'town_night', night_street: 'town_night', insects: 'night', crickets: 'night', bird: 'birds',
    cangshan: 'mountain', water: 'underwater', under: 'underwater', seabed: 'underwater', shop: 'room', dye: 'village', xizhou: 'village', zhoucheng: 'village', fair: 'market', gale: 'wind_strong',
  },
  sfx: {
    click: 'ui_ok', ok: 'ui_ok', confirm: 'ui_ok', back: 'ui_back', cancel: 'ui_back', move: 'ui_move', tick: 'ui_move', open: 'ui_open', close: 'ui_close', error: 'ui_error', type: 'text',
    ding: 'phone_ding', notify: 'phone_ding', message: 'phone_ding', msg: 'phone_ding2', send: 'phone_send', vibrate: 'phone_buzz', phone_buzz_soft: 'phone_buzz@.45', pay_ding: 'coin',
    step: 'step_stone', meow: 'cat_meow', cat: 'cat_meow', purr: 'cat_purr', paper: 'page', page_turn: 'page', postmark: 'stamp', wax: 'seal', pen: 'write', typing: 'keyboard_burst',
    door: 'door_open', bell: 'bell_door', windchime: 'bell_wind', chime: 'bell_wind', gong: 'bell_temple', tea: 'pour', water: 'splash', crack: 'stone_crack', wind: 'gust', wind_far: 'gust@.4@.8',
    trike: 'ebike_start', ebike: 'ebike_start', horn: 'ebike_horn', suitcase_loop: 'luggage', shutter: 'camera', sizzle: 'fry', fire: 'burn', umbrella_open: 'umbrella', print: 'print_rub', rub: 'print_rub', roll: 'ink_roll', join: 'quest',
    tear: 'paper_tear', ash: 'paper_ash', good: 'timing_good', perfect: 'timing_perfect', miss: 'timing_miss', break: 'overload', collapse: 'overload', loose: 'loosen', shield: 'guard', hit: 'hit_light', wrench_hit: 'wrench', splash_ink: 'ink',
    flower: 'skill_flower', snow: 'skill_snow', moon: 'skill_moon', get: 'item', reward: 'item',
  },
};
const own = (o, k) => (Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined);
const hasCtx = () => globalThis.AudioContext || globalThis.webkitAudioContext;
const warned = new Set(), warn = (m) => { warned.add(m); }; // 未知 id 静默降级，只记在 audio.unknown 里备查

class GameAudio {
  constructor() {
    this.ctx = null; this.mx = null; this.bank = bank; this.cur = null; this.curId = null; this.amb = new Map(); this.layers = 99; this.muffle = 0; this.wind = 1; this.space = 'room'; this._want = null; this._wantAmb = null; this._seq = 0; this.last = new Map(); this.rr = new Map(); this.nSfx = 0;
    const self = this, V = { music: 0.8, sfx: 0.9, amb: 0.8, master: 1 };
    // audio.vol.music = 0.5 直接生效
    this.vol = {}; for (const k of Object.keys(V)) Object.defineProperty(this.vol, k, { enumerable: true, get: () => V[k], set: (x) => { V[k] = clamp(+x || 0, 0, 1); self._vol(); } });
    this._V = V;
    /** 节奏游戏用的时钟：t=歌曲内秒数（已扣掉输出延迟，跟耳朵听到的对齐） */
    this.beatClock = {
      get playing() { return !!self.cur?.playing; }, get bpm() { return self.cur?.c.bpm || 0; }, get id() { return self.curId; },
      get latency() { const c = self.ctx; return c ? (c.outputLatency || c.baseLatency || 0) : 0; },
      get t() { return self.cur ? self.cur.time(self.ctx.currentTime - this.latency) : 0; },
      get beat() { return this.t * this.bpm / 60; }, get bar() { return Math.floor(this.beat / (self.cur?.c.meter || 4)); }, get phase() { return this.beat % 1; }, get length() { return self.cur?.c.length || 0; },
      /** 把 performance.now()（如触摸事件 e.timeStamp）换算成歌曲时间 */
      at(ms) { return this.t - (performance.now() - ms) / 1000; },
    };
  }
  /** 在用户手势里调用；可重复调用。返回 Promise */
  unlock() {
    if (!hasCtx()) return Promise.resolve(false);
    if (!this.ctx) {
      this.ctx = new (hasCtx())({ latencyHint: matchMedia('(pointer:coarse)').matches ? 0.08 : 'balanced' }); this.mx = new Mixer(this.ctx); this._vol(true); this.mx.setMuffle(this.muffle, 0.03);
      this._timer = setInterval(() => this._tick(), 90);
      // 切到后台就停，回来接着放；省电也不会乱
      document.addEventListener('visibilitychange', () => { if (this._paused) return; document.hidden ? this.ctx.suspend() : this.ctx.resume(); });
      this._bg();
    }
    const p = this.ctx.state === 'suspended' && !this._paused ? this.ctx.resume() : Promise.resolve();
    if (this._want) { const [id, o] = this._want; this._want = null; this.music(id, o); }
    if (this._wantAmb) { const [a, o] = this._wantAmb; this._wantAmb = null; this.ambience(a, o); }
    return Promise.resolve(p).then(() => true, () => false);
  }
  /** 空闲时把常用音效一个个备好 */
  _bg() { const ids = Object.keys(SFX), first = ['ui_ok', 'ui_back', 'ui_move', 'text', 'page', 'stamp', 'step_stone']; for (const id of [...first, ...ids.filter((x) => !first.includes(x))]) for (let v = 0; v < SFX[id].vars; v++) bank.request(this._sfxNeed(id, v)); for (const s of ['room', 'wood', 'hall', 'alley', 'valley', 'dead', 'water']) bank.request(irNeed(s, this.ctx.sampleRate));
    for (const s of Object.keys(SONGS)) bank.request({ key: 'c:' + s, sr: 8000, make: () => { getSong(s); return new Float32Array(1); } }); // 顺便把曲谱都编译好
    bank.request({ key: 'end:memo', sr: 8000, make: () => { clearSfxMemo(); return new Float32Array(1); } }); }
  _sfxNeed(id, v) { return { key: `s:${id}:${v}`, sr: 44100, make: () => renderSfx(id, v), job: ['sfx', id, v] }; }
  _vol(now) { if (!this.mx) return; const t = this.ctx.currentTime, V = this._V; for (const [b, k] of [['music', 'music'], ['sfx', 'sfx'], ['amb', 'amb']]) { const x = (V[k] / 0.8) ** 1.6 * V.master; now ? (this.mx[b].gain.value = x) : this.mx[b].gain.setTargetAtTime(x, t, 0.05); } }
  _tick() { if (!this.ctx || this.ctx.state !== 'running') return; const t = this.ctx.currentTime; if (this.cur) this.cur.pump(t + LOOK); for (const a of this.amb.values()) a.tick(t); }

  /**
   * 放音乐。同一首正在放就什么都不做（除非 restart）。备料期间旧曲继续放，好了再交叉淡化。
   * o: {fade=1.5, layers, restart=false, delay=0}；返回 Promise（真正开始时 resolve，值是起始的 ctx 时间）
   */
  async music(id, o = {}) {
    if (id == null || id === 'none' || id === 'stop') return this.stop(o.fade ?? 1.5);
    id = resolve('music', id) || id; if (!SONGS[id]) { warn('没有曲子 ' + id); return; }
    if (o.layers != null) this.layers = o.layers;
    if (!this.ctx) { this._want = [id, o]; return; }
    if (this.curId === id && !o.restart) { if (o.layers != null) this.setLayers(o.layers); return; }
    const seq = ++this._seq; this.curId = id; const c = getSong(id), fade = o.fade ?? 1.5, p = new SongPlayer(this.mx, c, { layers: this.layers });
    bank.fast++; try { await p.prepare(o.lead ?? 4); } finally { bank.fast--; }
    if (seq !== this._seq) { p.fadeOut(0.02); return; }
    if (this.cur) this.cur.fadeOut(fade); const first = !this.cur; bank.trim(p.keys); p.setLayers(this.layers, 0.02);
    const at = this.ctx.currentTime + 0.09 + (o.delay || 0) + (first ? 0 : fade * 0.35); p.start(at, first ? Math.min(fade, 0.05) : fade * 0.5); this.cur = p; p.pump(this.ctx.currentTime + LOOK); return at;
  }
  stop(fade = 1.5) { this._seq++; this._want = null; this.curId = null; if (this.cur) { this.cur.fadeOut(fade); this.cur = null; } }
  /** 提前渲染乐曲的音色（切图、进战斗前调用最好） */
  async preload(ids) { bank.fast++; try { for (const x of [].concat(ids)) { const c = getSong(resolve('music', x) || x); if (!c) { warn('没有曲子 ' + x); continue; } const w = new Map(); for (const e of c.events) { const n = bank.constructor.need(e, c.song.tracks); w.set(n.key, n); } await Promise.all([...w.values()].map((n) => bank.request(n, 1).done)); } } finally { bank.fast--; } }
  /** 短句（victory/defeat）：压住背景音乐放一次，再浮回来。返回播完的 Promise */
  async jingle(id) { if (!this.ctx) return; const c = getSong(resolve('music', id) || id); if (!c) return warn('没有曲子 ' + id); const p = new SongPlayer(this.mx, c, { gain: 1 / 0.35 }); await p.prepare(9); this.duck(true); p.start(this.ctx.currentTime + 0.05, 0); p.pump(Infinity); return new Promise((r) => setTimeout(() => { this.duck(false); p.fadeOut(1); r(); }, c.length * 1000)); }

  /** o: {vol=1, pan=0, rate=1, surface, delay=0} ；脚步可写 sfx('step',{surface:'wood'}) */
  sfx(id, o = {}) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    if (id === 'step' && o.surface) id = 'step_' + o.surface; const [rid, av = 1, ar = 1] = String(own(SFX, id) ? id : own(ALIAS.sfx, id) || id).split('@'); id = rid; const S = own(SFX, id); if (!S) { warn('没有音效 ' + id); return; }
    const t = this.ctx.currentTime, l = this.last.get(id) || 0; if (t - l < 0.022 && !o.delay) return; this.last.set(id, t); // 同帧重复只响一次
    if (this.nSfx > 40) return;
    let v = 0; if (S.vars > 1) { const p = this.rr.get(id) ?? -1; do v = (Math.random() * S.vars) | 0; while (v === p); this.rr.set(id, v); }
    const buf = bank.buffer(this.ctx, bank.sync(this._sfxNeed(id, v))), s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = buf;
    s.playbackRate.value = (o.rate || 1) * +ar * (S.vars > 1 ? 0.97 + Math.random() * 0.06 : 1); g.gain.value = Math.pow(10, (S.vol + 6) / 20) * (o.vol ?? 1) * +av; s.connect(g); let out = g;
    if (o.pan) { const p = this.ctx.createStereoPanner(); p.pan.value = clamp(o.pan, -1, 1); g.connect(p); out = p; }
    const bus = o.bus === 'amb' ? 'amb' : 'sfx'; out.connect(this.mx[bus]); let r = null;
    const wet = o.far ? 0.5 : S.rev; if (wet > 0.02) { r = this.ctx.createGain(); r.gain.value = wet; out.connect(r).connect(this.mx.reverb(S.space || this.space, bus)); }
    this.nSfx++; s.onended = () => { this.nSfx--; g.disconnect(); out.disconnect(); r?.disconnect(); }; s.start(t + (o.delay || 0));
    return { stop: (f = 0.05) => { try { g.gain.setTargetAtTime(0, this.ctx.currentTime, f / 3); s.stop(this.ctx.currentTime + f * 2); } catch {} } };
  }
  /** 环境声：一个或多个 id；null/'none' 停。已在放的保持不动 */
  ambience(ids, o = {}) {
    let L = [].concat(ids ?? []).filter((x) => x && x !== 'none').flatMap((x) => resolve('amb', x) || (warn('没有环境声 ' + x), [])); L = [...new Set(L)];
    if (!this.ctx) { this._wantAmb = [ids, o]; return; } const f = o.fade ?? 2.5;
    for (const [k, a] of this.amb) if (!L.includes(k)) { a.stop(f); this.amb.delete(k); }
    for (const k of L) if (!this.amb.has(k)) { const a = new AmbLayer(k, this); this.amb.set(k, a); a.start(f); }
  }
  /** 0=清亮 1=像戴着降噪耳机 */
  setMuffle(v, sec = 1) { this.muffle = clamp(+v || 0, 0, 1); this.mx?.setMuffle(this.muffle, sec); }
  /** 只开前 n 层（1=最薄）。battle_final 是 1–5 层；其他多为 1–4 */
  setLayers(n, sec = 1.5) { this.layers = n ?? 99; this.cur?.setLayers(this.layers, sec); }
  /** 风力 0–2，1 为该环境声的正常风 */
  setWind(s) { this.wind = clamp(+s || 0, 0, 2.5); for (const a of this.amb.values()) a.nextW = 0; }
  /** 音效所在空间：room wood hall valley alley water dead */
  setSpace(s) { this.space = s; }
  /** 说话/读信时把音乐压低。duck(true|false|0..1) */
  duck(on, sec = 0.4) { if (!this.mx) return; const v = on === true ? 0.35 : on === false || on == null ? 1 : clamp(on, 0, 1); this.mx.duckG.gain.setTargetAtTime(v, this.ctx.currentTime, sec / 3); }
  pause() { this._paused = true; return this.ctx?.suspend(); }
  resume() { this._paused = false; return this.ctx?.resume(); }
  /** 播放时遇到过的未知 id（调试用） */
  get unknown() { return [...warned]; }
  get ids() { return { music: Object.keys(SONGS), sfx: Object.keys(SFX), ambience: Object.keys(AMB) }; }
}

export const audio = new GameAudio();
export default audio;

/** 阿坤的歌的谱面：[{t 秒, lane 0-3, len 秒(0=点按)}]，t 对应 audio.beatClock.t。从主旋律挑音，两音至少隔 0.33 秒 */
export function makeChart(id = 'game_akun', { tracks = ['har', 'lead'], minGap = 0.33, lanes = 4 } = {}) {
  const c = getSong(id), pri = new Map(); // 副歌以口琴为准，主歌以吉他旋律为准
  for (const tid of tracks) for (const n of c.melody) if (n.tid === tid) { const k = Math.round(n.b * 100); if (!pri.has(k)) pri.set(k, n); }
  const notes = [...pri.values()].sort((a, b) => a.b - b.b), out = []; let lastT = -9, prevLane = 1, prevM = null;
  for (const n of notes) {
    const t = c.sec(n.b), on = Math.abs(n.b % 1) < 0.01; if (t - lastT < minGap - 0.001) { if (!(on && out.length && !out[out.length - 1].on)) continue; if (t - (out[out.length - 2]?.t ?? -9) < minGap) continue; out.pop(); } // 太挤时留正拍
    let lane = prevM == null ? 1 : prevLane + Math.sign(n.midi - prevM) * (Math.abs(n.midi - prevM) > 4 ? 2 : n.midi === prevM ? 0 : 1); if (lane < 0) lane = 1; if (lane >= lanes) lane = lanes - 2;
    const d = c.sec(n.b + n.d) - t; out.push({ t: +t.toFixed(3), lane, len: n.d >= 2 ? +(d * 0.8).toFixed(3) : 0, on }); prevLane = lane; prevM = n.midi; lastT = t;
  }
  for (let i = 0; i < out.length - 1; i++) if (out[i].len) { out[i].len = +Math.min(out[i].len, out[i + 1].t - out[i].t - 0.3).toFixed(3); if (out[i].len < 0.5) out[i].len = 0; }
  return out.map(({ on, ...x }) => x);
}
export const akunChart = makeChart();

/** 离线渲染一首歌（测试/导出用）。返回 AudioBuffer */
export async function renderOffline(id, { seconds, layers = 99, solo = null, muffle = 0, sr = 44100, gain = 1, from = 0 } = {}) {
  const c = getSong(id), len = seconds || c.length + 3, ctx = new OfflineAudioContext(2, Math.ceil(len * sr), sr), mx = new Mixer(ctx); if (muffle) mx.setMuffle(muffle, 0.03);
  const p = new SongPlayer(mx, c, { layers, solo, gain }); p.start(0, 0); p.pump(LOOK, true);
  // 和实时一样边走边排，量出来的耗时才接近真实 CPU 占用
  for (let t = 1; t < len - 0.1; t++) ctx.suspend(t).then(() => { p.pump(t + LOOK, true); ctx.resume(); });
  const b = await ctx.startRendering(); for (const e of bank.map.values()) e.data?.bufs.delete(ctx); return b;
}
/** 测试用：各轨分别落到一个声道（干声），用来看配比 */
export async function renderStems(id, sr = 32000) {
  const c = getSong(id), ids = Object.keys(c.song.tracks), len = c.length + 1, ctx = new OfflineAudioContext(ids.length, Math.ceil(len * sr), sr), p = new SongPlayer(new Mixer(ctx, ctx.createGain()), c), m = ctx.createChannelMerger(ids.length);
  ids.forEach((t, i) => { const g = ctx.createGain(); g.channelCount = 1; g.channelCountMode = 'explicit'; p.trk[t].l.connect(g).connect(m, 0, i); }); m.connect(ctx.destination);
  p.start(0, 0); p.pump(LOOK, true); for (let t = 1; t < len - 0.1; t++) ctx.suspend(t).then(() => { p.pump(t + LOOK, true); ctx.resume(); });
  return { ids, buf: await ctx.startRendering() };
}
/** 离线渲染一个音效 */
export function rawSfx(id, v = 0) { return runSync(renderSfx(id, v)); }
/** id → 实际 id（查不到返回 null）。kind: music | amb | sfx */
export function resolve(kind, id) {
  const T = { music: SONGS, amb: AMB, sfx: SFX }[kind]; if (own(T, id)) return id;
  const a = own(ALIAS[kind], id); return a && [].concat(a).every((x) => own(T, x.split('@')[0])) ? a : null;
}
export { SONGS, SFX, AMB, getSong, bank };
