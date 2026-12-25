// Mission runner. A mission is a list of stages; each stage is a generator that is resumed once per frame, so a script reads top to bottom
// but stops dead with the game: pause, save, abort and retry are all just "do not resume it". Every stage start is a checkpoint.
import { clamp } from '../../core/util.js';
import { parseLine } from './dialogue.js'; import { createScene } from './scene.js';

const FAIL_WORDS = { car: '车趴下了。叫拖车吧。', left: '走太远了，大家等不到你。', time: '时间到。', bust: '被请去听了一堂安全讲座。', swim: '说好开车，你去游泳了。', quit: '下次再说。' };
export const newObjective = () => ({ text: '', sub: '', target: null, timer: null, progress: null, meters: [], hint: '' });
const clearObj = (o) => { o.text = o.sub = o.hint = ''; o.target = o.timer = o.progress = null; o.meters.length = 0; };

export class Run {
  constructor(host, def, opts = {}) {
    Object.assign(this, { host, ctx: host.ctx, kit: host.kit, dlg: host.dlg, fx: host.fx, places: host.places, def, id: def.id, state: 'run', data: opts.data || {}, time: opts.time || 0, stageTime: 0, dt: 0 });
    this.objective = host.objective; clearObj(this.objective); this.rng = host.ctx.rng ? host.ctx.rng((host.ctx.rand() * 1e9) | 0) : Math.random;
    this.cars = {}; this.npcs = {}; this.carSpec = {}; this.npcSpec = {}; this.temp = []; this.offs = []; this.guards = []; this.meterMap = new Map(); this.marks = []; this.stats = { crash: 0, near: 0, drift: 0, air: 0 };
    this.stage = -1; this.gen = null; this.snap = null; this.begin(opts.stage || 0, opts.snap || null);
  }
  // ── life cycle ─────────────────────────────────────────────────────────────
  begin(i, snap) {
    this.sweep(); this.stage = i; this.stageTime = 0; this.state = 'run'; this.reason = ''; this.expired = false;
    const st = this.def.stages[i];
    if (snap) this.restore(snap); if (this.skipped && st.at) this.moveTo(st.at); if (st.anyRide && !this.kit.car) { this.dropCar(st.anyRide); this.ensureRide(st.anyRide); } if (st.ride) this.ensureRide(st.ride); this.snap = this.capture();
    this.gen = st.run.call(this.def, this, this.data);
    this.host.emit('mission:step', { id: this.id, stage: i, name: st.name || '' }); this.host.checkpoint(this);
  }
  /** a hard cut: black, then back, so a change of place reads as a cut and not as a glitch */
  cut() { this.host.cut(); }
  dropCar(key) { if (this.cars[key]) { this.kit.remove(this.cars[key]); delete this.cars[key]; } }
  /** after a skip: straight to where the next part begins, car included */
  moveTo(name) {
    const k = this.kit, p = this.places.at(name); if (k.dist(p) < 70) return; const v = k.car, r = this.places.road(p), w = this.places.walk(p, 14);
    if (v && !v.isBoat && v.pos) { k.place(r.x, r.z, r.yaw); v.pos.x = r.x; v.pos.z = r.z; if (r.y !== undefined) v.pos.y = r.y; v.yaw = r.yaw; if (v.vel) v.vel.x = v.vel.y = v.vel.z = 0; } else { if (v) k.unseat(true); k.place(w.x, w.z, k.face(w, p)); }
  }
  /** a stage that needs a car gets one, even after a skip */
  ensureRide(key) {
    if (this.kit.alive(this.cars[key])) { if (this.skipped) this.kit.seat(this.cars[key]); return; } const [type, opts] = this.def.rides[key], boat = /boat|jetski/.test(type), p = this.kit.pos;
    const at = boat ? { ...this.places.sea(this.places.at('dock').x, this.places.at('dock').z, 6), yaw: this.places.at('dock').yaw } : this.places.road(p); this.car(key, type, at, opts); this.kit.seat(this.cars[key]);
  }
  capture() {
    const k = this.kit, p = k.pos, v = k.car, spec = {};
    for (const key in this.cars) { const c = this.cars[key]; if (k.alive(c)) spec[key] = { ...this.carSpec[key], x: c.pos.x, y: c.isBoat ? undefined : c.pos.y, z: c.pos.z, yaw: c.yaw, health: c.health }; }
    let ride = null; for (const key in this.cars) if (this.cars[key] === v) ride = key;
    return { x: p.x, z: p.z, yaw: k.yaw, ride, own: !ride && v ? { type: v.type, color: v.color } : null, cars: spec, npcs: structuredClone(this.npcSpec), data: structuredClone(this.data), stats: { ...this.stats }, time: this.time, tod: this.ctx.tod };
  }
  restore(s) {
    const k = this.kit; this.dropAll(); this.data = structuredClone(s.data); this.stats = { ...s.stats }; this.time = s.time; if (s.tod !== undefined) this.ctx.tod = s.tod;
    k.clearWanted(); if (k.car) k.unseat(true); k.place(s.x, s.z, s.yaw);
    for (const key in s.cars) { const c = s.cars[key]; this.car(key, c.type, c, c.opts); if (this.cars[key]) this.cars[key].health = Math.max(70, c.health ?? 100); }
    for (const key in s.npcs) { const n = s.npcs[key]; this.npc(key, n); }
    if (s.ride && this.cars[s.ride]) k.seat(this.cars[s.ride]); else if (s.own) { const v = k.spawn(s.own.type, s, { color: s.own.color }); if (v) { k.seat(v); k.released.push(v); v.mission = false; } }
  }
  /** end of a stage: everything temporary goes */
  sweep() {
    this.gen?.return?.(); this.gen = null; for (const f of this.offs.splice(0)) f(); for (const t of this.temp.splice(0)) t(); this.guards.length = 0; this.meterMap.clear(); this.marks.length = 0; this.timerObj = null;
    clearObj(this.objective); this.kit.control(true); this.host.prompt = null; if (this.camHeld) { this.camHeld = false; this.host.framed = false; this.host.endShots(); }
    if (this.ctx.clock) this.ctx.clock.scale = 1;
  }
  dropAll(keep) {
    for (const k of Object.keys(this.cars)) { const v = this.cars[k]; if (keep) { if (this.kit.alive(v)) this.kit.release(v); else this.kit.remove(v); } else this.kit.remove(v); delete this.cars[k]; delete this.carSpec[k]; }
    for (const k of Object.keys(this.npcs)) { this.kit.npcGone(this.npcs[k]); delete this.npcs[k]; delete this.npcSpec[k]; }
  }
  end(state) { this.sweep(); this.dlg.clear('m'); this.dropAll(true); this.state = state; }
  tick(dt) {
    if (this.state !== 'run') return; this.inTick = true; this.step(dt); this.inTick = false; if (this.state === 'failed') this.host.failed(this); else if (this.done) { const r = this.done; this.done = null; this.host.won(this, r); }
  }
  step(dt) {
    this.dt = dt; this.time += dt; this.stageTime += dt;
    if (this.def.kind !== 'gig' && this.id !== 'm4') { const v = this.kit.car; if (v?.mission && v.health > 0 && v.health < 65) v.health += 2.2 * dt; }          // a story car limps on: scrapes add up slower than they heal
    if (this.timerObj && !this.timerObj.held) { this.timerObj.left = Math.max(0, this.timerObj.left - dt); if (this.timerObj.left <= 0 && !this.expired) { this.expired = true; if (this.timerObj.fail) return this.fail(this.timerObj.fail); this.timerObj.on?.(); } }
    for (const g of [...this.guards]) this.runGuard(g, dt); if (this.state !== 'run') return;
    let r; try { r = this.gen.next(dt); } catch (e) { console.error('[missions]', this.id, e); this.ctx.errors?.push(`mission ${this.id}: ${e?.stack || e}`); return this.fail('剧本被风吹走了一页。'); }
    if (this.state !== 'run') return;
    if (r.done) { if (this.stage + 1 < this.def.stages.length) this.begin(this.stage + 1); else this.done = r.value || {}; }
  }
  fail(reason) { if (this.state !== 'run') return; this.state = 'failed'; this.reason = FAIL_WORDS[reason] || reason; if (!this.inTick) this.host.failed(this); }
  runGuard(g, dt) {
    if (g.cond()) { g.t += dt; if (!g.told && g.t >= (g.nudgeAt ?? 0.6)) { g.told = true; if (g.nudge) this.nudge(g.nudge); } this.warn = g; g.left = Math.max(0, g.grace - g.t); this.objective.hint = `${g.hint || '回来'}（${Math.ceil(g.left)} 秒）`; if (g.t >= g.grace) this.fail(g.fail); }
    else if (g.t > 0) { g.t = Math.max(0, g.t - dt * 3); if (g.t === 0) { g.told = false; } if (this.warn === g) { this.warn = null; this.objective.hint = ''; } }
  }
  /** quiet help: 0..4 fails at this spot loosen timers, rivals and trails a little; never announced */
  get help() { return Math.min(4, this.failsAt?.[this.stage] || 0); }
  // ── small tools for scripts ────────────────────────────────────────────────
  on(name, fn) { const f = name === 'drift' ? (e) => { if (!e?.live) fn(e || {}); } : (e) => fn(e || {}); const off = this.ctx.bus.on(name, f); this.offs.push(off); return off; }
  later(fn) { this.temp.push(fn); }
  /** a story car. The player's own car of that kind, standing about, is used rather than putting a twin beside it. */
  car(key, type, pose, opts = {}) { if (this.cars[key]) this.kit.remove(this.cars[key]); const v = this.kit.claim(type, pose, opts) || this.kit.spawn(type, pose, opts); this.cars[key] = v; this.carSpec[key] = { type, opts }; return v; }
  tempCar(type, pose, opts) { const v = this.kit.spawn(type, pose, opts); if (v) this.later(() => this.kit.release(v)); return v; }
  npc(key, o) { if (this.npcs[key]) this.kit.npcGone(this.npcs[key]); const n = this.kit.npc({ ...o, name: o.name || key }); this.npcs[key] = n; this.npcSpec[key] = { role: o.role, x: o.x, z: o.z, y: o.y, yaw: o.yaw, anim: o.anim, outfit: o.outfit, name: o.name }; return n; }
  dropNpc(key) { this.kit.npcGone(this.npcs[key]); delete this.npcs[key]; delete this.npcSpec[key]; }
  mark(o) { this.marks.push(o); return o; }
  unmark(o) { const i = this.marks.indexOf(o); if (i >= 0) this.marks.splice(i, 1); }
  meter(label, v, o = {}) { let m = this.meterMap.get(label); if (!m) { m = { label, v: 1, color: '#ffd27a', bad: 0.25 }; this.meterMap.set(label, m); this.objective.meters.push(m); } m.v = clamp(v); Object.assign(m, o); return m; }
  noMeter(label) { const m = this.meterMap.get(label); if (m) { this.meterMap.delete(label); this.objective.meters.splice(this.objective.meters.indexOf(m), 1); } }
  timer(secs, { label = '', fail = null, on = null } = {}) { secs *= 1 + 0.12 * this.help; this.expired = false; this.timerObj = this.objective.timer = { left: secs, total: secs, label, fail, on }; return this.timerObj; }
  addTime(s) { if (this.timerObj) { this.timerObj.left += s; this.timerObj.total = Math.max(this.timerObj.total, this.timerObj.left); } }
  noTimer() { this.timerObj = this.objective.timer = null; }
  show(text, target = null, sub = '') { const o = this.objective; o.text = text; o.sub = sub; o.target = target; }
  progress(i, n, label = '') { this.objective.progress = { i, n, label }; }
  noProgress() { this.objective.progress = null; }
  guard(o) { const g = { t: 0, told: false, grace: 15, ...o }; this.guards.push(g); return () => { const i = this.guards.indexOf(g); if (i >= 0) this.guards.splice(i, 1); if (this.warn === g) { this.warn = null; this.objective.hint = ''; } }; }
  nudge(text) { const L = parseLine(text); if (L.text) this.dlg.say([L], { prio: 2, queue: false, tag: 'm' }); else this.toast(L.who); }
  toast(text, icon = '') { this.ctx.bus.emit('toast', { text, icon }); }
  banter(lines, o = {}) { return this.dlg.say(lines, { prio: 1, queue: true, resume: true, tag: 'm', ...o }); }
  bark(key, pool, o) { return this.dlg.bark(this.id + key, pool, { tag: 'm', ...o }); }
  sfx(name, o) { this.kit.play(name, o); }
  pay(n, why) { this.host.pay(n, why); }
  stay(center, r, nudge, fail = 'left') { return this.guard({ cond: () => this.kit.dist(typeof center === 'function' ? center() : center) > r, nudge, grace: 18, hint: '回到任务区域', fail }); }
  // ── steps (use with yield*) ────────────────────────────────────────────────
  *wait(s) { for (let t = 0; t < s; t += this.dt) yield; }
  *until(f, timeout = 1e9) { for (let t = 0; t < timeout; t += this.dt) { if (f()) return true; yield; } return false; }
  *say(lines, o) { const c = this.dlg.say(lines, { prio: 3, tag: 'm', ...o }); while (!c.done) yield; }
  /** arrived by car or boat: cut, and stand in front of whoever is waiting */
  stepOut(n) {
    const k = this.kit, a = k.npcPos(n), q = this.ctx.mapq; if (!a || !k.car) return; const from = Math.atan2(k.pos.x - a.x, k.pos.z - a.z), y = a.y || 0; k.halt(k.car); k.unseat(true); if (k.car) return; this.cut();
    for (let i = 0; i < 16; i++) { const w = from + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.4, x = a.x + Math.sin(w) * 1.6, z = a.z + Math.cos(w) * 1.6; if (q?.isLand && !q.isLand(x, z) || q?.surfaceAt?.(x, z, y) === 'water' || this.ctx.colliders?.circle?.(x, z, 0.4, y + 0.3, [], 1).length) continue; k.place(x, z, k.face({ x, z }, a)); return; }
    k.place(a.x + Math.sin(from) * 1.6, a.z + Math.cos(from) * 1.6, from + Math.PI);
  }
  /** conversation with the player standing still, optional camera shots; any confirm key moves on a line */
  *talk(lines, { shots = null, npc = null, hold = true } = {}) {
    const k = this.kit; if (hold) { k.control(false); if (k.car?.input) k.halt(k.car); } if (shots && k.car && npc) this.stepOut([].concat(npc)[0]); const scene = shots && !k.car ? createScene(this) : null; if (shots) { this.camHeld = true; this.host.framed = true; if (!scene) this.host.shots(shots); }
    for (const n of [].concat(npc || [])) k.anim(n, 'talk');
    const c = this.dlg.say(lines, { prio: 3, tag: 'm' }); yield;
    while (!c.done) { const inp = this.ctx.input; if (inp?.pressed?.('interact') || inp?.pressed?.('confirm')) this.dlg.next(); if (inp?.pressed?.('back')) this.dlg.clear('m'); if (this.dlg.current === c) scene?.tick(c, this.dt); yield; }
    for (const n of [].concat(npc || [])) k.anim(n, 'idle');
    scene?.end(); if (shots) { this.camHeld = false; this.host.framed = false; this.host.endShots(); } if (hold) { k.control(true); if (k.car?.input) k.car.input.handbrake = false; }
  }
  *choice(q, opts, { secs = 0, def = 0 } = {}) {
    let got = -1; const inp = this.ctx.input; this.kit.control(false); const close = this.host.ask(q, opts, (i) => { got = i; }); this.later(close);
    for (let t = 0; got < 0; t += this.dt) { if (secs && t >= secs) got = def; yield; } close(); inp?.consume?.('confirm'); this.kit.control(true); return clamp(got, 0, opts.length - 1);
  }
  /** get into car `key`; the marker follows it, a wreck is replaced once for free */
  *board(key, text = '上车', { r = 200 } = {}) {
    const k = this.kit; let mk = null;
    for (;;) {
      let v = this.cars[key]; if (k.car === v && v) break;
      if (k.car && !k.car.mission && k.car.type === this.carSpec[key]?.type && (!v || !v.locked)) { k.remove(v); v = this.cars[key] = k.car; v.mission = v.persistent = true; break; }   // the same model from the next bay will do
      if (!k.alive(v)) { const s = this.carSpec[key] || { type: 'van', opts: {} }; const near = this.places.road(k.pos); this.car(key, s.type, near, s.opts); this.toast('车又被人开回来了。蛇口就是这么小。'); yield; continue; }
      if (!mk) mk = this.mark({ x: v.pos.x, z: v.pos.z, kind: 'car', label: text }); mk.x = v.pos.x; mk.z = v.pos.z; this.show(text, mk);
      if (k.dist(v.pos) > r) { const near = this.places.road(k.pos); this.car(key, this.carSpec[key].type, near, this.carSpec[key].opts); }
      yield;
    }
    if (mk) this.unmark(mk); this.show('');
  }
  /**
   * Reach a place. o: {text, r, car:key (must be driving it), foot, stop (come to rest), clean (no stars), any, while(m) each frame, onLeave line}
   */
  *goto(target, o = {}) {
    const k = this.kit, rest = () => k.speed <= (k.car?.isBoat ? 4 : 1.2), r = o.r ?? (o.foot ? 3 : 8), get = typeof target === 'function' ? target : () => target; let mk = null, told = false, away = 0; const p0 = get();
    mk = this.mark({ x: p0.x, z: p0.z, kind: o.kind || 'objective', label: o.label || '', r }); if (o.path) mk.path = o.path; if (o.noRoute) mk.noRoute = o.noRoute;
    try {
      for (;;) {
        const p = get(), d = k.dist(p); mk.x = p.x; mk.z = p.z; o.while?.(this, d);
        if (o.car) {
          const v = this.cars[o.car];
          if (!k.alive(v)) { this.fail(o.wreck || 'car'); return false; }
          if (k.car !== v) { away += this.dt; mk.x = v.pos.x; mk.z = v.pos.z; mk.kind = 'car'; this.show(o.back || '回到车上', mk); if (away > 6 && !told) { told = true; if (o.onLeave) this.nudge(o.onLeave); } if (k.dist(v.pos) > 180) { this.fail('left'); return false; } yield; continue; }
          away = 0; told = false; mk.kind = o.kind || 'objective';
        }
        const here = d <= r && (!o.foot || !k.car) && (o.minY === undefined || (k.pos.y || 0) >= o.minY);
        if (here && o.clean && k.stars > 0) { this.show('先甩掉巡防，再过来', null, '别把巡防带到门口'); mk.hidden = true; yield; continue; }
        if (o.foot && k.car && d <= Math.max(r, this.offRoad(p))) this.show(o.footText || '下车走过去', mk); else if (here && o.stop && !rest()) this.show('停稳', mk); else this.show(o.text || '', mk, o.sub || '');
        mk.hidden = false; if (here && (!o.stop || rest())) return true;
        yield;
      }
    } finally { this.unmark(mk); if (this.objective.target === mk) this.show(''); }
  }
  /** how close a car can sensibly get to a place that is not on a road */
  offRoad(p) { const c = this.orc ||= {}; if (c.x !== p.x || c.z !== p.z) { const q = this.places.road(p); c.x = p.x; c.z = p.z; c.d = Math.hypot(q.x - p.x, q.z - p.z) + 14; } return c.d; }
  /** walk up to somebody or something and press E */
  *use(p, text, prompt, { r = 2.6, foot = true, kind = 'person', dy } = {}) {
    const k = this.kit, mk = this.mark({ x: p.x, z: p.z, kind, label: prompt }); this.show(text, mk);
    try { for (;;) { const q = p.pos || p; mk.x = q.x; mk.z = q.z; this.show(foot && k.car && k.dist(q) < this.offRoad(q) ? '下车走过去' : text, mk); const ok = k.dist(q) < r && (!foot || !k.car) && (dy === undefined || Math.abs((k.pos.y || 0) - dy) < 2.5); this.host.prompt = ok ? { key: 'interact', text: prompt } : null; if (ok && this.ctx.input?.pressed?.('interact')) { this.ctx.input.consume?.('interact'); return true; } yield; } }
    finally { this.host.prompt = null; this.unmark(mk); }
  }
  /** pick up points in any order. o: {text, r, n, move(pt,dt,i), on(pt,i), mesh} */
  *collect(points, o = {}) {
    const k = this.kit, left = points.map((p, i) => ({ p, i, mk: this.mark({ x: p.x, z: p.z, y: p.y, kind: o.kind || 'objective', label: o.label || '', mesh: o.mesh }) })), n = o.n ?? points.length; let got = 0; this.progress(0, n, o.unit || '');
    while (got < n) {
      let best = null, bd = 1e9;
      for (const e of [...left]) { o.move?.(e.p, this.dt, e.i); e.mk.x = e.p.x; e.mk.z = e.p.z; const d = k.dist(e.p); if (d < bd) { bd = d; best = e; } if (d < (o.r ?? 5)) { left.splice(left.indexOf(e), 1); this.unmark(e.mk); got++; this.progress(got, n, o.unit || ''); this.sfx('pickup', { x: e.p.x, z: e.p.z }); o.on?.(e.p, e.i, got); if (best === e) { best = null; bd = 1e9; } } }
      this.show(o.text || '', best?.mk || null); o.while?.(this); if (got < n) yield;
    }
    for (const e of left) this.unmark(e.mk); this.noProgress();
  }
  /** checkpoint race. gates [{x,z,yaw}], rivals [{v, speed}] driven by traffic.drive. Returns {place, time}. */
  *race(gates, { r = 11, rivals = [], text = '冲过检查点', car = null, water = false, laps = 1, on = null, countdown = true, speed = 24, mode = 'race' } = {}) {
    const k = this.kit, all = []; for (let l = 0; l < laps; l++) all.push(...gates); const n = all.length; let i = 0, t = 0;
    const route = all.map((g) => [g.x, g.z]), cum = [0]; for (let j = 1; j < n; j++) cum.push(cum[j - 1] + Math.hypot(route[j][0] - route[j - 1][0], route[j][1] - route[j - 1][1]));
    const prog = (p, idx) => idx >= n ? cum[n - 1] + 1000 : cum[idx] - Math.min(400, Math.hypot(p.x - all[idx].x, p.z - all[idx].z));
    const R = rivals.map((q) => ({ ...q, i: 0, done: 0 }));
    if (countdown) { for (const w of ['3', '2', '1']) { this.ctx.bus.emit('toast', { text: w, icon: 'count', big: true }); this.sfx('count'); const v = k.car; for (let s = 0; s < 0.75; s += this.dt) { if (v?.input) { v.input.throttle = 0; v.input.brake = 1; v.input.handbrake = true; } this.show('预备……', null); yield; } } if (k.car?.input) { k.car.input.brake = 0; k.car.input.handbrake = false; } this.ctx.bus.emit('toast', { text: '走！', icon: 'count', big: true }); this.sfx('go'); }
    for (const q of R) if (q.v) k.drive(q.v, water ? route : this.places.routeVia([q.v.pos, ...gates.map((g) => ({ x: g.x, z: g.z, y: g.y }))]).concat(laps > 1 ? this.places.routeVia([gates[gates.length - 1], ...gates]) : []), { speed: (q.speed || speed) * (1 - 0.08 * this.help), mode, loop: laps > 1, water, stop: false, rubber: () => q.gap || 0, rubberK: 1.25 + this.help * 0.2 });
    const a = this.mark({ x: 0, z: 0, kind: 'gate', label: '' }), b = this.mark({ x: 0, z: 0, kind: 'gate', label: '', next: true }); let place = 1;
    while (i < n) {
      t += this.dt; const g = all[i], h = all[i + 1]; a.x = g.x; a.z = g.z; a.y = g.y; a.yaw = g.yaw; a.last = i === n - 1; b.hidden = !h; if (h) { b.x = h.x; b.z = h.z; b.y = h.y; b.yaw = h.yaw; }
      const v = car && this.cars[car]; if (car && !k.alive(v)) { this.fail('car'); return null; }
      if (car && k.car !== v) this.show('回到车上', v ? { x: v.pos.x, z: v.pos.z } : null);
      else { this.show(text, a); if (k.dist(g) < r && (g.y === undefined || Math.abs((k.pos.y || 0) - g.y) < 8)) { i++; this.sfx(i === n ? 'finish' : 'gate'); on?.(i, n, place); this.host.emit('gate', { i, n }); } }
      place = 1; const mine = i >= n ? 1e9 : prog(k.pos, i);
      for (const q of R) { if (!q.v || !k.alive(q.v)) continue; while (q.i < n && Math.hypot(q.v.pos.x - all[q.i].x, q.v.pos.z - all[q.i].z) < r + 7) q.i++; if (q.i >= n) q.done ||= t; if (q.done || prog(q.v.pos, q.i) > mine) place++; q.gap = prog(q.v.pos, q.i) - mine; }
      this.progress(Math.min(i, n), n, R.length ? `第 ${place} / ${R.length + 1}` : '检查点');
      if (i < n) yield;
    }
    this.unmark(a); this.unmark(b); this.noProgress(); for (const q of R) if (q.v) k.halt(q.v); return { place, time: t };
  }
  /** bump a vehicle until it gives up. o: {hits, text, onHit(n), escape: distance that loses it} */
  *ram(v, o = {}) {
    const k = this.kit, need = o.hits ?? 3; let hits = 0, cool = 0, lost = 0, met = false, lean = 0; const mk = this.mark({ x: v.pos.x, z: v.pos.z, kind: 'danger', label: o.label || '' });
    const off = this.on('vehicle:crash', (e) => { if (cool > 0) return; const a = e.v, b = e.other; if (!((a === k.car && b === v) || (a === v && b === k.car))) return; if ((e.impulse ?? 9) < (o.min ?? 2)) return; hits += (e.impulse ?? 0) > 14 ? 2 : 1; cool = 0.9; o.onHit?.(hits, need); });
    try { while (hits < need && k.alive(v)) { cool -= this.dt; mk.x = v.pos.x; mk.z = v.pos.z; this.show(o.text || '撞停它', mk); this.progress(hits, need, '撞'); const d = k.dist(v.pos); if (d < 110) met = true; lean = k.car && d < (k.car.halfL || 2) + (v.halfL || 2) + 1.1 && k.speed > 2 ? lean + this.dt : 0; if (lean > 1.8 && cool <= 0) { lean = 0; hits++; cool = 0.9; o.onHit?.(hits, need); } if (o.escape && met && d > o.escape) { lost += this.dt; this.objective.hint = `快跟丢了（${Math.ceil(12 - lost)}）`; if (lost > 12) { this.fail(o.lost || '跟丢了。'); return false; } } else { lost = 0; if (!this.warn) this.objective.hint = ''; } if (o.quit?.()) return false; o.while?.(this, d); yield; } return true; }
    finally { off(); this.unmark(mk); this.noProgress(); }
  }
  /** follow without being noticed. Suspicion grows when close or lit up, the trail goes cold when far. */
  *tail(v, o = {}) {
    const k = this.kit, near = (o.near ?? 16) * (1 - 0.08 * this.help), far = (o.far ?? 75) * (1 + 0.2 * this.help); let sus = 0, cold = 0, S = 0, at = 0; const crumbs = [], mk = this.mark({ x: v.pos.x, z: v.pos.z, kind: 'danger', label: o.label || '' });
    /** how far behind along his own tracks: on a switchback the crow's distance says nothing */
    const behind = (flat) => { const p = v.pos, l = crumbs[crumbs.length - 1], q = k.pos; if (!l || Math.hypot(p.x - l.x, p.z - l.z) > 3) { S += l ? Math.min(12, Math.hypot(p.x - l.x, p.z - l.z)) : 0; crumbs.push({ x: p.x, y: p.y || 0, z: p.z, s: S }); if (crumbs.length > 90) { crumbs.shift(); at = Math.max(0, at - 1); } } let b = -1, bd = 900; for (let i = Math.max(0, at - 4); i < crumbs.length; i++) { const c = crumbs[i], d = (c.x - q.x) ** 2 + (c.z - q.z) ** 2 + ((c.y - (q.y || 0)) * 4) ** 2; if (d < bd) { bd = d; b = i; } } if (b < 0) return flat; at = b; return Math.min(flat, S - crumbs[b].s); };
    try {
      while (!o.done(this)) {
        mk.x = v.pos.x; mk.z = v.pos.z; mk.y = v.pos.y; const s = k.seenFrom(v), dy = Math.abs((k.pos.y || 0) - (v.pos.y || 0)); const lag = this._lag = behind(s.dist); s.dist += Math.max(0, dy - 3) * 4; const lit = k.car?.lights && this.ctx.sun?.night > 0.4 ? 1.35 : 1, front = s.ahead > 4 ? 1.25 : 1, nearNow = near * lit * (o.nearK?.() ?? 1);
        if (s.dist < nearNow) sus += this.dt * front * (0.1 + 0.26 * (1 - s.dist / nearNow)); else sus -= this.dt * 0.13; sus = clamp(sus);
        if (lag > far) cold += this.dt * (0.1 + 0.1 * Math.min(1, (lag - far) / 60)); else cold -= this.dt * 0.35; cold = clamp(cold);
        this.meter('起疑', sus, { color: '#ff7a59', bad: 2, danger: sus > 0.6 }); this.meter('信号', 1 - cold, { color: '#7fe3d4', bad: 0.3 });
        this.show(o.text || '跟住，别太近', mk, s.dist < nearNow ? '太近了，松油门' : lag > far ? '太远了，跟上' : '这个距离刚好'); this.susp = sus; o.while?.(this, s.dist, sus);
        if (sus >= 1) { this.fail(o.seen || '被发现了。'); return false; } if (cold >= 1) { this.fail(o.lost || '跟丢了。'); return false; } yield;
      }
      return true;
    } finally { this.unmark(mk); this.noMeter('起疑'); this.noMeter('信号'); }
  }
  *loseWanted(text = '甩掉巡防', o = {}) { let t = 0; while (this.kit.stars > 0) { t += this.dt; this.show(text, o.target?.() || null, o.sub || '躲进小巷、隧道，或者去喷漆'); o.while?.(this, t); yield; } }
  // ── 汤 ──: soup that slops when the car (or the waiter) jerks. Uses acceleration change, so speed itself is free.
  soup({ k = 1, label = '汤' } = {}) {
    const m = this, S = { v: 1, slosh: 0, worst: 0, on: true }; let px = 0, pz = 0, ax = 0, az = 0, first = true;
    S.tick = () => {
      if (!S.on) return; const dt = Math.max(1 / 240, m.dt), c = m.kit.car, sp = m.kit.speed, y = m.kit.yaw, vx = c?.vel ? c.vel.x : Math.sin(y) * sp, vz = c?.vel ? c.vel.z : Math.cos(y) * sp;
      if (first) { px = vx; pz = vz; first = false; return; }
      let nx = (vx - px) / dt, nz = (vz - pz) / dt; px = vx; pz = vz; const cap = Math.hypot(nx, nz); if (cap > 60) { nx *= 60 / cap; nz *= 60 / cap; }
      const a = 1 - Math.exp(-dt * 7); const ox = ax, oz = az; ax += (nx - ax) * a; az += (nz - az) * a; const g = Math.hypot(ax, az), jerk = Math.hypot(ax - ox, az - oz) / dt;
      const want = clamp((g - 8.5) / 11) + clamp((jerk - 50) / 130);                    // an ordinary stop on a keyboard is about 8 m/s², and must be free
      S.slosh += (Math.min(1.4, want) - S.slosh) * (1 - Math.exp(-dt * (want > S.slosh ? 9 : 2.2)));
      if (S.slosh > 0.22) { const loss = (S.slosh - 0.22) * dt * 0.08 * k; S.v = Math.max(0, S.v - loss); S.worst = Math.max(S.worst, S.slosh); }
      m.meter(label, S.v, { color: S.slosh > 0.5 ? '#ff7a59' : '#ffd27a', slosh: S.slosh, bad: 0.35 });
    };
    S.spill = (x) => { if (S.on) S.v = Math.max(0, S.v - x * k); }; S.reset = () => { first = true; ax = az = 0; S.slosh = 0; };
    this.on('vehicle:crash', (e) => { if (e.v === this.kit.car || e.other === this.kit.car) if ((e.impulse ?? 4) > 2) S.spill(clamp((e.impulse ?? 4) / 160, 0.01, 0.09)); });
    return S;
  }
}
