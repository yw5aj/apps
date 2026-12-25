// 声音总入口。用法见 docs/AUDIO.md
//   audio.unlock()（必须在用户手势里）→ audio.music('theme') → audio.sfx('page') → audio.ambience(['town','birds'])
import { clamp, runSync } from './dsp.js';
import { Mixer, SongPlayer, FrozenPlayer, TrackPlayer, bank, irNeed, LOOK } from './player.js';
import { SONGS, getSong } from './songs/index.js';
import { grab } from '../net.js';
import { SFX, clearSfxMemo, renderSfx } from './sfx.js';
import { AMB, AmbLayer } from './ambience.js';
import { INST } from './instruments.js';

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
/** 录好的伴奏（tools/audio/*_song.py 生成）。地址要写成完整的字面量，打包脚本靠它找文件 */
const TRACKS = {
  akun: { id: 'game_akun', bpm: 88, url: () => new URL('./akun_track.js', import.meta.url).href },
  night: { id: 'amu_night', bpm: 0, url: () => new URL('./amu_track_night.js', import.meta.url).href },
  wind: { id: 'amu_wind', bpm: 0, url: () => new URL('./amu_track_wind.js', import.meta.url).href },
};
const own = (o, k) => (Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined);
const hasCtx = () => globalThis.AudioContext || globalThis.webkitAudioContext;
const warned = new Set(), warn = (m) => { warned.add(m); }; // 未知 id 静默降级，只记在 audio.unknown 里备查

const FIRST = new Set(['ui_ok', 'ui_back', 'ui_move', 'text', 'page', 'stamp', 'step_stone', 'phone_ding', 'seal']);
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
      get latency() { const c = self.ctx, x = c ? clamp(c.outputLatency || c.baseLatency || 0, 0, 0.5) : 0; return (this._lt = this._lt == null ? x : this._lt + (x - this._lt) * 0.05); }, // 有的手机报的数一直在跳，抹平它
      /** ctx.currentTime 是一格一格往前跳的（缓冲越大跳得越远），拿 performance.now() 补成连续的 */
      get now() { const p = performance.now() / 1000, d = self.ctx.currentTime - p; if (this._of == null || d > this._of || this._of - d > 0.4) { this._of = d; this._go = null; this._w = null; } else { const w = this._w ||= [p, d, d]; w[2] = Math.max(w[2], d); if (p - w[0] > .5) { const m = Math.max(w[1], w[2]); w[0] = p; w[1] = w[2]; w[2] = d; if (this._of - m > .012) this._go = m; } if (this._go != null) { const g = Math.min(.05, p - (this._lp || p)) * .4; if (this._of - this._go <= g) { this._of = this._go; this._go = null; } else this._of -= g; } } this._lp = p; return p + this._of; }, // 声卡停顿过一下：慢慢追回去，不跳
      /** 声卡停过又走起来（切后台、暂停）以后叫一声：别慢慢追，直接重新对 */
      relock() { this._of = null; this._go = null; this._w = null; },
      get t() { return self.cur ? self.cur.time(this.now - this.latency) : 0; },
      get beat() { return this.t * this.bpm / 60; }, get bar() { return Math.floor(this.beat / (self.cur?.c.meter || 4)); }, get phase() { return this.beat % 1; }, get length() { return self.cur?.c.length || 0; },
      /** 把 performance.now()（如触摸事件 e.timeStamp）换算成歌曲时间 */
      at(ms) { return this.t - (performance.now() - ms) / 1000; },
    };
  }
  /** 在用户手势里调用；可重复调用。返回 Promise */
  unlock() {
    if (!hasCtx()) return Promise.resolve(false);
    if (!this.ctx) {
      this.ctx = new (hasCtx())({ latencyHint: matchMedia('(pointer:coarse)').matches ? 0.14 : 'balanced' }); this.mx = new Mixer(this.ctx);
      // 音效走另一条低延迟的路：音乐可以多缓冲一点不断，按下去的声音要马上响
      this.fx = new (hasCtx())({ latencyHint: 'interactive' }); this.fm = new Mixer(this.fx); this._vol(true); for (const m of [this.mx, this.fm]) m.setMuffle(this.muffle, 0.03);
      this._timer = setInterval(() => this._tick(), 90);
      // 切到后台就停，回来接着放；省电也不会乱
      document.addEventListener('visibilitychange', () => { if (this._paused) return; for (const c of [this.ctx, this.fx]) document.hidden ? c.suspend() : c.resume(); });
      this._bg();
    }
    if (this.fx.state !== 'running' && !this._paused) this.fx.resume().catch(() => {});
    const p = this.ctx.state !== 'running' && !this._paused ? this.ctx.resume() : Promise.resolve();
    if (this._want) { const [id, o] = this._want; this._want = null; this.music(id, o); }
    if (this._wantAmb) { const [a, o] = this._wantAmb; this._wantAmb = null; this.ambience(a, o); }
    return Promise.resolve(p).then(() => true, () => false);
  }
  /** 空闲时把常用音效一个个备好 */
  _bg() { const ids = Object.keys(SFX), first = [...FIRST].filter((x) => own(SFX, x)); for (const id of [...first, ...ids.filter((x) => !first.includes(x))]) for (let v = 0; v < SFX[id].vars; v++) bank.request(this._sfxNeed(id, v), FIRST.has(id) ? 1 : 3); for (const s of ['room', 'wood', 'hall', 'alley', 'valley', 'dead', 'water']) bank.request(irNeed(s, this.ctx.sampleRate));
    for (const s of Object.keys(SONGS)) bank.request({ key: 'c:' + s, sr: 8000, make: () => { getSong(s); return new Float32Array(1); } }); // 顺便把曲谱都编译好
    bank.request({ key: 'end:memo', sr: 8000, make: () => { clearSfxMemo(); return new Float32Array(1); } }); }
  _sfxNeed(id, v) { return { key: `s:${id}:${v}`, sr: 44100, make: () => renderSfx(id, v), job: ['sfx', id, v] }; }
  _vol(now) { if (!this.mx) return; const V = this._V; for (const [b, k] of [['music', 'music'], ['sfx', 'sfx'], ['amb', 'amb']]) { const x = (V[k] / 0.8) ** 1.6 * V.master; for (const m of [this.mx, this.fm]) now ? (m[b].gain.value = x) : m[b].gain.setTargetAtTime(x, m.ctx.currentTime, 0.05); } }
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
    const seq = ++this._seq; let p0 = null; this.curId = id; try { const c = getSong(id), fade = o.fade ?? 1.5, p = new (FrozenPlayer.ok ? FrozenPlayer : SongPlayer)(this.mx, c, { layers: this.layers });
    p0 = p; bank.fast++; try { await p.prepare(o.lead ?? 4); } finally { bank.fast--; }
    if (seq !== this._seq) { p.fadeOut(0.02); return; }
    p.setLayers(this.layers, 0.02); while (p.sig && !p.head) { const h = await p.render(0, 2.5, p.lay); if (seq !== this._seq) { p.fadeOut(0.02); return; } if (p.sig(this.layers) === p.sig(p.lay)) p.head = h; else p.setLayers(this.layers); }
    if (this.cur) this.cur.fadeOut(fade); const first = !this.cur; bank.trim(p.keys);
    const at = this.ctx.currentTime + 0.09 + (o.delay || 0) + (first ? 0 : fade * 0.35); p.start(at, first ? Math.min(fade, 0.05) : fade * 0.5); this.cur = p; p.onDead = () => { if (this.cur === p) this.music(this.curId, { restart: true, fade: 0.8 }); }; p.pump(this.ctx.currentTime + LOOK); return at;
    } catch (e) { // 后台预录不成（内存紧之类）：退回现场混音，不能哑
      console.warn('[audio] ' + id, e); try { p0?.fadeOut(0.02); } catch {} if (seq !== this._seq) return; this.curId = this.cur?.c.id ?? null; if (FrozenPlayer.ok) { FrozenPlayer.off = 1; return this.music(id, o); }
    }
  }
  stop(fade = 1.5) { this._seq++; this._want = null; this.curId = null; if (this.cur) { this.cur.fadeOut(fade); this.cur = null; } }
  /** 提前渲染乐曲的音色（切图、进战斗前调用最好） */
  async preload(ids) { bank.fast++; try { for (const x of [].concat(ids)) { const c = getSong(resolve('music', x) || x); if (!c) { warn('没有曲子 ' + x); continue; } const w = new Map(); for (const e of c.events) { const n = bank.constructor.need(e, c.song.tracks); w.set(n.key, n); } await Promise.all([...w.values()].map((n) => bank.request(n, 1).done)); } } finally { bank.fast--; } }
  /** 现成的伴奏（有人唱、有真的停顿）。name 见 TRACKS。第一次要下载、解码，提前叫一声；没有声音时返回 undefined。同一时间只留一首（解开以后有几十 MB） */
  track(name) {
    const T = own(TRACKS, name); if (!T) { warn('没有伴奏 ' + name); return Promise.resolve(); } if (!this.ctx) return Promise.resolve();
    if (this._trk?.name === name) return this._trk.p;
    const p = (async () => {
      const { mp3, len, gain } = await grab(T.url()), s = atob(mp3), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
      const buf = await new Promise((ok, no) => { const p = this.ctx.decodeAudioData(u.buffer, ok, no); p?.catch?.(no); });
      return { name, id: T.id, bpm: T.bpm, buf, gain, len, skip: buf.duration - len > 0.02 ? 0.025 : 0 }; // 有的浏览器不去掉 mp3 开头补的那 25 毫秒
    })(), q = (this._trk = { name, p }); p.catch(() => { if (this._trk === q) this._trk = null; }); return p;
  }
  akunTrack() { return this.track('akun'); }
  /** 不再放了：把解开的那首丢掉 */
  dropTrack() { this._trk = null; }
  /** 放一段现成的伴奏，时钟照样走 beatClock。from：从第几秒放起；keep：放完还要再放（重来、暂停），先别丢。返回开始那一刻的 ctx 时间 */
  async playTrack(tr, { from = 0, lead = 0.35, keep = false } = {}) {
    this._seq++; this._want = null; if (this.cur) this.cur.fadeOut(0.4); this.curId = tr.id; const p = this.cur = new TrackPlayer(this.mx, tr), at = this.ctx.currentTime + lead; p.start(at, from); if (!keep) this._trk = null; return at;
  }
  _hitNeed(id) { return own(SFX, id) ? this._sfxNeed(id, 0) : own(INST, id) ? bank.constructor.need({ drum: id, rr: 0 }) : null; }
  /** 打鼓用的声音先备好（合成 + 两条路的小巷混响），免得第一下哑掉或者卡一下 */
  async readyHits(ids) { if (!this.ctx) return; await Promise.all([...ids.map((x) => this._hitNeed(x)), irNeed('alley', this.ctx.sampleRate), irNeed('alley', this.fx.sampleRate)].filter(Boolean).map((n) => bank.request(n, 0).done)); this.mx.reverb('alley', 'sfx'); this.fm.reverb('alley', 'sfx'); }
  /**
   * 打一下。id 是音效名或鼓件名（instruments.js 的 DRUMS）。不给 at：立刻从低延迟那条路响，不去重、不限数（两手同时、快速连点都要响）。
   * at（audio.ctx 的绝对秒数）：跟音乐走同一条路，准点排上。返回 {stop()}
   */
  hit(id, { at, vol = 1, rate = 1, pan = 0, far = 0 } = {}) {
    const X = at === undefined ? this.fx : this.ctx, M = at === undefined ? this.fm : this.mx; if (!X || X.state !== 'running') return;
    const need = this._hitNeed(id); if (!need) { warn('没有鼓 ' + id); return; } const d = bank.get(need.key); if (!d) { bank.request(need, 0); return; }
    const s = X.createBufferSource(), g = X.createGain(); s.buffer = bank.buffer(X, d); s.playbackRate.value = rate; g.gain.value = vol * (own(SFX, id) ? Math.pow(10, (SFX[id].vol + 6) / 20) : INST[id].trim); s.connect(g);
    let out = g; if (pan) { out = X.createStereoPanner(); out.pan.value = clamp(pan, -1, 1); g.connect(out); } out.connect(M.sfx);
    const r = X.createGain(); r.gain.value = far || 0.1; out.connect(r).connect(M.reverb('alley', 'sfx'));
    s.onended = () => { g.disconnect(); out.disconnect(); r.disconnect(); }; s.start(Math.max(at ?? 0, X.currentTime));
    return { stop: () => { try { g.gain.setTargetAtTime(0, X.currentTime, 0.012); s.stop(X.currentTime + 0.08); } catch {} } };
  }
  /** 短句（victory/defeat）：压住背景音乐放一次，再浮回来。返回播完的 Promise */
  async jingle(id) { if (!this.ctx) return; const c = getSong(resolve('music', id) || id); if (!c) return warn('没有曲子 ' + id); const p = new SongPlayer(this.mx, c, { gain: 1 / 0.35 }); await p.prepare(9); this.duck(true); p.start(this.ctx.currentTime + 0.05, 0); p.pump(Infinity); return new Promise((r) => setTimeout(() => { this.duck(false); p.fadeOut(1); r(); }, c.length * 1000)); }

  /** 马上要用的音效：插队先合成 */
  warm(ids) { if (!this.ctx) return; for (const x of ids) { const id = own(SFX, x) ? x : String(own(ALIAS.sfx, x) || '').split('@')[0]; if (own(SFX, id)) for (let v = 0; v < SFX[id].vars; v++) bank.request(this._sfxNeed(id, v), 1); } }
  /** o: {vol=1, pan=0, rate=1, surface, delay=0} ；脚步可写 sfx('step',{surface:'wood'}) */
  sfx(id, o = {}) {
    const X = this.fx, M = this.fm; if (!X || X.state !== 'running') return;
    if (id === 'step' && o.surface) id = 'step_' + o.surface; const [rid, av = 1, ar = 1] = String(own(SFX, id) ? id : own(ALIAS.sfx, id) || id).split('@'); id = rid; const S = own(SFX, id); if (!S) { warn('没有音效 ' + id); return; }
    const t = X.currentTime, l = this.last.get(id) || 0; if (t - l < 0.022 && !o.delay) return; this.last.set(id, t); // 同帧重复只响一次
    if (this.nSfx > 40) return;
    let v = 0; if (S.vars > 1) { const p = this.rr.get(id) ?? -1; do v = (Math.random() * S.vars) | 0; while (v === p); this.rr.set(id, v); }
    const need = this._sfxNeed(id, v), have = bank.get(need.key);
    if (!have) { // 还没合成好：别在主线程硬算（卡一下画面），请后台先做它；很快好了就补上，太晚就算了
      if (o._w) return; const t0 = performance.now(); bank.request(need, 0).done.then(() => { if (performance.now() - t0 < (/step|ui_|text|^page|dong|^da$|hit|timing/.test(id) ? 160 : 900) && bank.get(need.key)) { this.last.delete(id); this.sfx(id, { ...o, _w: 1 }); } }); return;
    }
    const buf = bank.buffer(X, have), s = X.createBufferSource(), g = X.createGain(); s.buffer = buf;
    s.playbackRate.value = (o.rate || 1) * +ar * (S.vars > 1 ? 0.97 + Math.random() * 0.06 : 1); g.gain.value = Math.pow(10, (S.vol + 6) / 20) * (o.vol ?? 1) * +av; s.connect(g); let out = g;
    if (o.pan) { const p = X.createStereoPanner(); p.pan.value = clamp(o.pan, -1, 1); g.connect(p); out = p; }
    const bus = o.bus === 'amb' ? 'amb' : 'sfx'; out.connect(M[bus]); let r = null;
    const wet = o.far ? 0.5 : S.rev; if (wet > 0.02) { r = X.createGain(); r.gain.value = wet; out.connect(r).connect(M.reverb(S.space || this.space, bus)); }
    this.nSfx++; s.onended = () => { this.nSfx--; g.disconnect(); out.disconnect(); r?.disconnect(); }; s.start(t + (o.delay || 0));
    return { stop: (f = 0.05) => { try { g.gain.setTargetAtTime(0, X.currentTime, f / 3); s.stop(X.currentTime + f * 2); } catch {} } };
  }
  /** 环境声：一个或多个 id；null/'none' 停。已在放的保持不动 */
  ambience(ids, o = {}) {
    let L = [].concat(ids ?? []).filter((x) => x && x !== 'none').flatMap((x) => resolve('amb', x) || (warn('没有环境声 ' + x), [])); L = [...new Set(L)];
    if (!this.ctx) { this._wantAmb = [ids, o]; return; } const f = o.fade ?? 2.5;
    for (const [k, a] of this.amb) if (!L.includes(k)) { a.stop(f); this.amb.delete(k); }
    for (const k of L) if (!this.amb.has(k)) { const a = new AmbLayer(k, this); this.amb.set(k, a); a.start(f); }
  }
  /** 0=清亮 1=像戴着降噪耳机 */
  setMuffle(v, sec = 1) { this.muffle = clamp(+v || 0, 0, 1); this.mx?.setMuffle(this.muffle, sec); this.fm?.setMuffle(this.muffle, sec); }
  /** 只开前 n 层（1=最薄）。battle_final 是 1–5 层；其他多为 1–4 */
  setLayers(n, sec = 1.5) { this.layers = n ?? 99; this.cur?.setLayers(this.layers, sec); }
  /** 风力 0–2，1 为该环境声的正常风 */
  setWind(s) { this.wind = clamp(+s || 0, 0, 2.5); for (const a of this.amb.values()) a.nextW = 0; }
  /** 音效所在空间：room wood hall valley alley water dead */
  setSpace(s) { this.space = s; }
  /** 说话/读信时把音乐压低。duck(true|false|0..1) */
  duck(on, sec = 0.4) { if (!this.mx) return; const v = on === true ? 0.35 : on === false || on == null ? 1 : clamp(on, 0, 1); this.mx.duckG.gain.setTargetAtTime(v, this.ctx.currentTime, sec / 3); }
  pause() { this._paused = true; this.fx?.suspend(); return this.ctx?.suspend(); }
  resume() { this._paused = false; this.fx?.resume(); return this.ctx?.resume(); }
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
