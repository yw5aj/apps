// 台风天: the timeline (white → blue → yellow → orange → red → eye → red → easing → the morning after) and what the wind does to the street.
// No thunder, nobody hurt: the wind pushes, topples and carries things about, and the city gets out of its way in good time.
import { clamp } from '../core/util.js';

/** level 1..5 = 白蓝黄橙红. crowd/cars/shut/tape/swell are what the phase eases towards. */
export const PHASES = [
  { id: 'white', level: 1, secs: 42, wind: 0.1, weather: 'cloudy', crowd: 1, cars: 1, shut: 0.1, tape: 0.12, swell: 0.12, grade: 6 },
  { id: 'blue', level: 2, secs: 48, wind: 0.24, weather: 'overcast', crowd: 0.95, cars: 1.1, shut: 0.3, tape: 0.4, swell: 0.3, grade: 7 },
  { id: 'yellow', level: 3, secs: 55, wind: 0.42, weather: 'drizzle', crowd: 0.65, cars: 1, shut: 0.6, tape: 0.75, swell: 0.5, grade: 9 },
  { id: 'orange', level: 4, secs: 50, wind: 0.66, weather: 'rain', crowd: 0.22, cars: 0.45, shut: 0.88, tape: 0.95, swell: 0.75, grade: 11 },
  { id: 'red', level: 5, secs: 125, wind: 1, weather: 'storm', crowd: 0.04, cars: 0.08, shut: 0.96, tape: 1, swell: 1, grade: 13 },
  { id: 'eye', level: 5, secs: 72, wind: 0.05, weather: 'cloudy', crowd: 0.05, cars: 0.04, shut: 0.96, tape: 1, swell: 0.62, grade: 2 },
  { id: 'back', level: 5, secs: 85, wind: 0.95, weather: 'storm', crowd: 0.03, cars: 0.05, shut: 0.96, tape: 1, swell: 1, grade: 12 },
  { id: 'ease', level: 3, secs: 45, wind: 0.34, weather: 'drizzle', crowd: 0.05, cars: 0.1, shut: 0.94, tape: 1, swell: 0.5, grade: 8 },
  { id: 'after', level: 0, secs: 260, wind: 0.08, weather: 'fair', crowd: 0.6, cars: 0.55, shut: 0.4, tape: 0.6, swell: 0.15, grade: 3 },
];
export const LEVELS = [null, ['白色', '#f4f6f4', '#1d2a30'], ['蓝色', '#2f7fd6', '#fff'], ['黄色', '#f3c62b', '#2a2410'], ['橙色', '#ef7d22', '#fff'], ['红色', '#d3281f', '#fff']];
const SAY = {
  white: { toast: '台风白色信号：台风「椰子糖」进了 48 小时圈', msg: ['湾区气象台', '台风「椰子糖」靠近。天还好好的，但阳台那盆花可以先收了。'] },
  blue: { toast: '台风蓝色信号：阵风 7 级，收衣服', msg: ['小满', '楼下超市的面包没了，方便面剩榴莲味。要不要？'] },
  yellow: { toast: '台风黄色信号：学校停课', msg: ['育才学校', '【停课】今天下午起停课，请家长接孩子回家。作业照旧。'] },
  orange: { toast: '台风橙色信号：停工停课，早点回家', msg: ['湾区气象台', '【停工停课】阵风 11 级。能不出门就不出门，出门请抱紧帽子。'] },
  red: { toast: '台风红色信号：全城避风', msg: ['炳叔', '锅收好了，人也收好了。你在外面疯，记得贴着墙走。'] },
  eye: { toast: '风停了。这是台风眼，待会儿还有下半场', msg: ['老魏', '别被它骗了。这叫中场休息，风会从另一边再来。'] },
  back: { toast: '回南风，下半场开始', msg: null }, ease: { toast: '红色信号降为黄色，风在走了', msg: ['芳姐', '车队点名。零七号，你在哪？'] },
  after: { toast: '台风过境。全城复工，先扫地', msg: ['湾区气象台', '台风「椰子糖」已离开。阳台多出来的衣服，请交楼下保安亭。'] },
};
const HURRY = ['快走快走，要下大了！', '衣服！我阳台的衣服！', '老板终于放人了！', '地铁还开吗？跑！', '超市只剩榴莲味泡面了。', '停课了，孩子比我还高兴。', '窗户贴了没？米字那种！', '我家猫已经躲床底了。'];
const FLIP = ['我的伞！', '这伞，一次性的。', '伞翻了，人没翻。', '它想飞，让它飞。'], AFTER = ['昨晚那风，窗户唱了一夜。', '树倒了，人没事就好。', '扫吧，扫完开门。', '我家阳台多了别人家一条裤子。', '早餐店开了！第一锅！'];
export const phaseIndex = (id) => PHASES.findIndex((p) => p.id === id);

/** Pure timeline. hold(nextId) → true keeps the present phase going (a gig is running). */
export function createStormClock({ onPhase = () => {}, hold = () => false } = {}) {
  const S = { i: 0, t: 0, on: false, crowd: 1, cars: 1, shut: 0, tape: 0, swell: 0, wind: 0 }, KEYS = ['crowd', 'cars', 'shut', 'tape', 'swell', 'wind'];
  return {
    S, get phase() { return S.on ? PHASES[S.i] : null; }, get left() { return S.on ? Math.max(0, PHASES[S.i].secs - S.t) : 0; },
    start(id = 'white', snap = false) { S.on = true; S.i = Math.max(0, phaseIndex(id)); S.t = 0; const p = PHASES[S.i]; if (snap) for (const k of KEYS) S[k] = p[k]; else Object.assign(S, { crowd: 1, cars: 1, shut: 0, tape: 0, swell: 0, wind: 0.02 }); onPhase(p, null); },
    stop() { S.on = false; Object.assign(S, { crowd: 1, cars: 1, shut: 0, tape: 0, swell: 0, wind: 0 }); },
    /** → 'done' once the last phase has run out */
    next() { const prev = PHASES[S.i]; if (S.i + 1 >= PHASES.length) return 'done'; S.i++; S.t = 0; onPhase(PHASES[S.i], prev); return PHASES[S.i].id; },
    update(dt) {
      if (!S.on) return null; const p = PHASES[S.i]; S.t += dt; const f = p.id === 'eye' || p.id === 'back' ? 9 : p.id === 'after' ? 6 : 20; for (const k of KEYS) { const kf = k === 'wind' ? f : k === 'swell' ? 26 : f * 1.3; S[k] += (p[k] - S[k]) * (1 - Math.exp(-dt * 2.2 / kf)); }
      if (S.t >= p.secs && !hold(PHASES[S.i + 1]?.id || null)) return this.next(); return null;
    },
  };
}

/** Gusts on top of the mean wind: a pulse every few seconds, a slowly wandering direction, a clean reversal after the eye. */
export function createWind(rng) {
  const W = { x: -0.8, z: -0.6, strength: 0, gust: 0, mean: 0 }; let a = 4.07, turn = 0, t = 0, g0 = -9, len = 1.6, next = 3, amp = 0, fired = false;   // a: heading the wind blows towards (from the sea, ESE)
  return { W, reverse() { turn = 2.5; }, reset() { a = 4.07; turn = 0; }, update(dt, mean) {
    t += dt; if (turn > 0) { const d = Math.min(turn, dt * 0.4); a += d; turn -= d; } const h = a + 0.2 * Math.sin(t * 0.11) + 0.1 * Math.sin(t * 0.37); W.x = Math.sin(h); W.z = Math.cos(h); W.mean = mean; next -= dt; W.beat = false;
    if (next <= 0 && mean > 0.12) { g0 = t; len = 1.3 + rng() * 1.3; amp = 0.55 + rng() * 0.45; next = len + (5.5 - 3.2 * mean) * (0.5 + rng()); fired = false; }
    const k = (t - g0) / len, pulse = k > 0 && k < 1 ? Math.sin(Math.PI * Math.pow(k, 0.6)) : 0; W.gust = pulse * amp * mean; if (pulse > 0.8 && !fired) { fired = true; W.beat = true; } W.strength = clamp(mean * (0.62 + 0.08 * Math.sin(t * 1.3)) + W.gust * 0.55, 0, 1.15); return W;
  } };
}

const BIG = new Set(['bus', 'busdd', 'van', 'truck', 'dessert', 'minitruck']), FORCE = { bike: 6.6, boat: 1.8, big: 4.6, car: 3 };
/** Side wind on a moving vehicle: adds sideways speed (tyres eat most of it) and a slow turn of the nose. Grows with the square of the wind, vanishes at walking pace. */
export function windPush(sim, kind, W, dt, k = 1) {
  const sn = Math.sin(sim.yaw), cs = Math.cos(sim.yaw), sp = Math.hypot(sim.vel.x, sim.vel.z), side = W.x * cs - W.z * sn, along = W.x * sn + W.z * cs, a = FORCE[kind] * W.strength * W.strength * k * clamp(sp / 6);   // side > 0: pushed to the vehicle's left
  sim.vel.x += (side * cs + along * sn * 0.22) * a * dt; sim.vel.z += (-side * sn + along * cs * 0.22) * a * dt; sim.w += side * a * (kind === 'bike' ? 0.05 : 0.028) * dt * (1 + W.gust);
}
const FLY = { cone: 1, stool: 1, crate: 1, boxes: 1, table: 2, bin: 2, parasol: 2, balloons: 1, barrier: 3, hoarding: 3 }, BIKES = ['bike', 'whalee', 'ebike'];
export function createStormWorld(ctx, api, surf, rng) {
  const W = api.wind, near = []; let scanT = 0, leafT = 0, hurryT = 0, waveT = 2, flipT = 0, tapeT = 4, busyT = 0; const tapers = [], flipped = [];
  const me = () => ctx.player?.vehicle?.pos || ctx.player?.pos || ctx.focus;
  const items = () => { const c = ctx.camera.position; near.length = 0; for (const it of ctx.props?.items || []) { if (it.state !== 0 || it.away) continue; const dx = it.x - c.x, dz = it.z - c.z, d = dx * dx + dz * dz; if (d < 3600 && d > 36 && (FLY[it.kind] || BIKES.includes(it.kind))) near.push(it); } };
  function pushCars(dt) {
    const s = W.strength; if (s < 0.16) return; const c = ctx.camera.position; for (const v of ctx.vehicles?.list || []) {
      const S = v.sim; if (!S || v.asleep || !S.vel || (v.lod ?? 0) > 1 || (v.pos.x - c.x) ** 2 + (v.pos.z - c.z) ** 2 > 14400 || ctx.mapq?.inTunnel?.(v.pos.x, v.pos.z, v.pos.y)) continue; windPush(S, v.isBike ? 'bike' : v.isBoat ? 'boat' : BIG.has(v.type) ? 'big' : 'car', W, dt, v.driver === 'player' ? 1 : 0.35);
    }
  }
  function pushPlayer(dt) { const p = ctx.player; if (!p || p.vehicle || p.state !== 'foot' || W.strength < 0.45) return; if ((ctx.mapq?.coastDist?.(p.pos.x, p.pos.z) ?? 9) < 3 || p.pos.y < -3) return; const k = (W.strength - 0.4) * 1.25 * dt; p.pos.x += W.x * k; p.pos.z += W.z * k; }
  function bodies(dt) { // whatever is loose keeps rolling and hopping downwind
    const P = ctx.props, s = W.strength; if (!P?.bodies?.length || s < 0.2) return; for (const b of P.bodies) { const m = b.K?.mass ?? 10; if (m > 45) continue; const k = 26 / (6 + m) * s; if (b.asleep) { if (s > 0.6 && m < 14 && rng() < dt * 0.55 * s) { P.wakeBody(b); b.vy = 1.2 + rng() * 1.8; } else continue; } const cap = 13 * s; if (b.vx * W.x + b.vz * W.z < cap) { b.vx += W.x * k * 9 * dt; b.vz += W.z * k * 9 * dt; } if (b.sail && b.y < b.fy + 2.4) b.vy += 7 * s * dt; b.wx += W.z * k * 5 * dt; b.wz -= W.x * k * 5 * dt; }
  }
  /** One strong gust: a bike row goes down, a few light things take off. */
  function gustHits() {
    const P = ctx.props, s = W.strength; if (!P?.blow) return; items(); if (!near.length) return; let bikes = s > 0.42 ? 1 : 0, n = s > 0.9 ? 3 : s > 0.55 ? 2 : s > 0.3 ? 1 : 0; const lim = s > 0.8 ? 3 : s > 0.5 ? 2 : 1;
    for (let q = 0; q < 26 && (bikes || n); q++) { const it = near[(rng() * near.length) | 0]; if (it.state) continue; if (BIKES.includes(it.kind)) { if (bikes && Math.abs(it.lean || 0) < 0.5) { P.fall(it, 5 + s * 6, W.x, W.z); bikes--; } } else if (n && FLY[it.kind] <= lim) { P.blow(it, 4 + s * 7, W.x, W.z); n--; } }
  }
  function leaves(dt) {
    leafT -= dt; if (leafT > 0 || W.strength < 0.14) return; const s = W.strength, fx = ctx.props?.fx; leafT = 0.16; if (!fx) return; const c = ctx.camera.position, v = 5 + 13 * s, F = ctx.camera.matrixWorld.elements, fxd = -F[8], fzd = -F[10], y0 = Math.max(0, c.y - 2.5); const n = ctx.quality?.name === 'low' ? 2 : 2 + Math.round(s * 5 + W.gust * 5);
    for (let i = 0; i < n; i++) { const d = 7 + rng() * 26, o = (rng() - 0.5) * 24, x = c.x + fxd * d - fzd * o - W.x * 9, z = c.z + fzd * d + fxd * o - W.z * 9; if (!ctx.mapq?.isLand(x, z)) continue; fx.emit(rng() < 0.12 && s > 0.4 ? 'paper' : 'leaf', x, y0 + 0.5 + rng() * 5, z, 1, { vx: W.x * v, vz: W.z * v, vy: 1.5 + rng() * 2.5 * s, spread: 1.8, life: 1.1, size: 1.25 + rng() * 0.7, floor: y0, colors: ['#5d8a35', '#7da844', '#3f6a2b', '#9a9440'] }); }
  }
  function waves(dt) {
    if (api.swell < 0.45) return; waveT -= dt; if (waveT <= 0) { waveT = (3.6 - 2.5 * api.swell) * (0.5 + rng()); const p = me(), w = surf.pick(p.x, p.z, 85); if (w) surf.break(w, 0.75 + 0.65 * api.swell * rng() + 0.2 * api.swell); }
    const p = ctx.player, v = p?.vehicle; for (const w of surf.live) { if (w.done || ctx.clock.t - w.t < 0.65) continue; w.done = true; const q = me(), dx = q.x - w.p.x, dz = q.z - w.p.z, inl = dx * w.p.nx + dz * w.p.nz, acr = Math.abs(dx * w.p.nz - dz * w.p.nx); if (inl < -1 || inl > 7 || acr > 5.5 || (q.y || 0) > 5) continue;
      ctx.cam?.shake?.(0.25); if (!v) { p.vel.x += w.p.nx * 3.5; p.vel.z += w.p.nz * 3.5; if (busyT <= 0) { busyT = 8; p.say?.(['咸的！', '海水洗脸，免费。', '哇——再来一个！'][(rng() * 3) | 0]); } } else if (!v.isBoat) { const S = v.sim; if (v.isBike && S) { S.w += (rng() < 0.5 ? -1 : 1) * 0.9; } if (S && v.speed > 7) { S.boost = Math.min(1, S.boost + 0.3); ctx.ui?.combo?.('穿浪', 90); } } }
  }
  function people(dt) {
    hurryT -= dt; busyT -= dt; const P = ctx.peds; if (!P) return; const id = api.storm.phase?.id, rush = id === 'blue' || id === 'yellow' || id === 'orange' || id === 'red'; if (rush && hurryT <= 0) { hurryT = 1.2; let c = null; for (const p of P.list) { if (p.npc) continue; p.hurry = Math.max(p.hurry || 0, id === 'blue' ? (p.id % 3 ? 0 : 2) : 2.2); if (p.lodD < 18 && (p.mode === 'walk') && rng() < 0.12) c = p; } if (c) P.bark(c, HURRY[(rng() * HURRY.length) | 0]); }
    if (id === 'after' && hurryT <= 0) { hurryT = 7; const p = P.nearest(me().x, me().z, 14, (q) => q.mode === 'walk'); if (p) P.bark(p, AFTER[(rng() * AFTER.length) | 0]); }
    if (W.beat && W.strength > 0.36) for (const p of P.list) if (p.prop === 'umbrella' && p.lodD < 45 && rng() < 0.55 * W.strength + 0.15) { p.setProp('umbrella_in'); flipped.push({ p, t: 2.4 + rng() * 2.5 }); if (p.lodD < 16 && flipT <= 0) { flipT = 6; P.bark(p, FLIP[(rng() * FLIP.length) | 0], true); } ctx.audio?.play?.('susp', { x: p.pos.x, z: p.pos.z, vol: 0.5, pitch: 1.9 }); }
    flipT -= dt; for (let i = flipped.length - 1; i >= 0; i--) { const f = flipped[i]; if ((f.t -= dt) > 0) continue; flipped.splice(i, 1); if (!f.p.removed && f.p.prop === 'umbrella_in') f.p.setProp(ctx.weather.rain > 0.12 ? 'umbrella' : null); }
    // two or three shopkeepers out in front, taping the glass
    tapeT -= dt; if (tapeT <= 0) { tapeT = 2.5; const on = id === 'white' || id === 'blue' || id === 'yellow', q = me(); for (let i = tapers.length - 1; i >= 0; i--) { const n = tapers[i], d = Math.hypot(n.pos.x - q.x, n.pos.z - q.z); if (!on || d > 85) { if (d > 35 || !on && d > 14) { P.remove(n); tapers.splice(i, 1); } } else if (d < 15 && rng() < 0.3) P.bark(n, ['米字，一笔都不能少。', '贴好了，像考试画叉。', '老板跑得比台风快，就剩我。', '沙袋放门口，猫放二楼。'][(rng() * 4) | 0], true); }
      if (on && tapers.length < 3 && ctx.player && !ctx.state.freeCam) { const F = (ctx.buildings?.fronts || []).filter((f) => { const d = (f.x - q.x) ** 2 + (f.z - q.z) ** 2; return d < 3600 && d > 200 && !f.closed && f.rank > api.shut && !tapers.some((n) => Math.hypot(n.pos.x - f.x, n.pos.z - f.z) < 9); }); const f = F[(rng() * F.length) | 0]; if (f) { const n = P.spawnNPC({ role: rng() < 0.5 ? 'vendor' : 'worker', x: f.x + f.nx * 0.62, z: f.z + f.nz * 0.62, yaw: Math.atan2(-f.nx, -f.nz), anim: 'idle' }); if (n) { n.setOverlay?.('point'); tapers.push(n); } } } }
  }
  return {
    say: (id) => SAY[id], update(dt) { pushCars(dt); pushPlayer(dt); bodies(dt); if (W.beat) gustHits(); leaves(dt); waves(dt); people(dt);},
    clear() { for (const n of tapers.splice(0)) ctx.peds?.remove?.(n); for (const f of flipped.splice(0)) if (!f.p.removed && f.p.prop === 'umbrella_in') f.p.setProp(null); },
  };
}
