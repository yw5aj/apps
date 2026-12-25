// 小鲸单车: walk up to any parked shared bike, scan, ride, lock it again anywhere. The parked bikes are PROPS items; while somebody rides,
// the item is taken out of the street and a real vehicle (pedalbike / whalebike) stands in for it, drawn part by part.
//   For others: ctx.sharedbikes.rent (what the player has on the clock), riding, make/drop/ride (used by cyclists and gigs), cyclists, frames,
//   rentNearest(), scan(item), finish(opts), cargo(name), ring(v), stats. Events: bike:scan, bike:start, bike:end {fee, place, dist, secs}, bike:trick, bike:fall, bike:bell.
import { Matrix4 } from 'three';
import { clamp, wrapPi, makeRng } from '../core/util.js';
import { createBikeDraw } from './sharedbikes_draw.js';
import { createFrames } from './sharedbikes_frames.js';
import { createCyclists } from './sharedbikes_npc.js';
import { Ride, FAULTS, RIDE } from './sharedbikes_ride.js';
import { settle, rideFee, clock, metres, yuan, PRICE } from './sharedbikes_fees.js';

const KINDS = ['bike', 'whalee'], MAX = 6, BEEP = 0.34, CLICK = 0.6, MOUNT = 0.8;
const FALL = ['车没事！我也……没事！', '我就下来看看轮胎。', '刚才那是下车动作。', '谁把地铺这么硬。', '没人看见吧？……都看见了。'], ASIDE = ['哎，让你先。', '听见啦听见啦。', '骑慢点嘛。', '铃挺好听。', '好嘞，过。'], BUMP = ['哎哟，看路！', '慢点慢点！', '我还没买保险呢。', '你铃是摆设吗？'];

export function createSharedBikes(ctx) {
  const { bus, input } = ctx, props = ctx.props, vehicles = ctx.vehicles, draw = createBikeDraw(ctx), rng = makeRng(((ctx.rand?.() ?? 0.5) * 1e9) | 0 || 3), pick = (a) => a[Math.floor(rng() * a.length)];
  const S = { phase: 'idle', t: 0, near: null, scanT: 0, prompt: '', want: false, rent: null, report: null, falls: 0, tipped: 0, cool: 0, vx: 0, vz: 0, sp: 0, cat: 0 }, bikes = new Set(), asides = [], met = new Map(); let frames = null, cyclists = null, T = 0, wreck = null;
  const P = () => ctx.player, stats = () => (ctx.save?.get?.().stats || (ctx.state.stats ||= {})), play = (n, o) => ctx.audio?.play?.(n, o), toast = (text, icon = 'bike') => bus.emit('toast', { text, icon }), sub = (who, text) => bus.emit('subtitle', { who, text, dur: 1.3 + text.length * 0.11 }), say = (t) => { P()?.say?.(t); sub('林潮', t); };
  const pay = (n, why) => { if (!n) return; ctx.state.money = Math.max(0, Math.round(((ctx.state.money || 0) - n) * 10) / 10); bus.emit('money', { delta: -n, total: ctx.state.money, why }); }, bump = (k, n = 1) => { const s = stats(); s[k] = (s[k] || 0) + n; };

  // ------------------------------------------------------------------ one bike as a vehicle
  function make(elec, { x, y, z, yaw }) {
    const v = vehicles.spawn(elec ? 'whalebike' : 'pedalbike', { x, z, yaw, y }), rig = draw.rig(elec), b = { v, rig, ride: null }; v.bike = b; v.autopilot = v.invincible = v.gentle = v.persistent = v.mission = true; v.noScore = true; v.seats[0].kind = 'pedal'; bikes.add(b);
    v.drawSelf = (M) => { if (b.ride) rig.write(M, b.ride.look); }; return v;
  }
  function drop(v) { const b = v?.bike; if (!b || b.gone) return; b.gone = true; b.rig.free(); bikes.delete(b); v.drawSelf = null; v.bike = null; if (!v.removed) vehicles.remove(v); }
  function ride(v, { char, fault = null, seat = null, on, mine = false } = {}) { const r = new Ride(v, { fault, on, sound: (n, o = {}) => play(n, mine ? o : { ...o, x: v.pos.x, y: v.pos.y, z: v.pos.z, vol: (o.vol ?? 1) * 0.6 }) }); r.seat = seat; r.seatChar(char || null); v.bike.ride = r; return r; }
  function seen(p) { const c = ctx.camera, dx = p.x - c.position.x, dz = p.z - c.position.z, d = Math.hypot(dx, dz) || 1, e = c.matrixWorld.elements; return (-e[8] * dx - e[10] * dz) / d > 0.45 && d < 170; }
  const floor = (x, z, y) => { const h = ctx.ground?.standHeight?.(x, z, y ?? 2); return Number.isFinite(h) ? h : 0; };
  /** Some bikes have a character. Decided by the bike, so the same one is always the same. */
  function faultOf(it) { if (it.fault !== undefined) return it.fault; const h = (it.id * 2654435761 >>> 0) % 1000 / 1000, elec = it.kind === 'whalee'; return it.fault = h > 0.24 ? null : elec ? (h < 0.12 ? 'flat' : 'squeak') : h < 0.08 ? 'squeak' : h < 0.13 ? 'seat' : h < 0.19 ? 'wheel' : 'bell'; }

  // ------------------------------------------------------------------ scan → ride
  const costText = (it) => { const e = it.kind === 'whalee', n = e ? PRICE.elecStart : PRICE.start; return it.reported ? '维修中，换一辆' : Math.abs(it.lean || 0) > 0.9 || it.state === 1 ? `扶起来，扫码骑车 ${yuan(n)}` : `扫码骑${e ? '电单' : ''}车 ${yuan(n)}`; };
  function scan(it) {
    if (!it || S.phase !== 'idle' || it.away || it.reported || !props?.take) return false; const p = P(), w = props.whereIs(it); S.phase = 'scan'; S.t = 0; S.item = it; S.beeped = S.clicked = false; p.setControl(false); p.yaw = Math.atan2(w.x - p.pos.x, w.z - p.pos.z); p.pose(null, 'phone'); bus.emit('bike:scan', { item: it }); return true;
  }
  function stopScan() { P().setControl(true); P().pose(null, null); S.phase = 'idle'; S.item = null; }
  function scanStep(dt) {
    const p = P(), it = S.item, w = props.whereIs(it); S.t += dt; if (p.vehicle || p.state !== 'foot' || it.away || Math.hypot(w.x - p.pos.x, w.z - p.pos.z) > 4) return stopScan();
    if (!S.beeped && S.t > BEEP) { S.beeped = true; play('bike_scan'); } if (!S.clicked && S.t > CLICK) { S.clicked = true; play('bike_unlock', { x: w.x, z: w.z }); }
    if (S.t < MOUNT) return; p.setControl(true); p.pose(null, null); start(it);
  }
  /** Which way out: a bike facing a wall is turned round while it is lifted from the row. */
  function wayOut(at) { const free = (yaw) => { const x = at.x + Math.sin(yaw) * 2.6, z = at.z + Math.cos(yaw) * 2.6, h = ctx.colliders.ray(at.x, at.z, x, z, at.y + 0.5, at.y + 0.5, (o) => !o.breakable), y = floor(x, z, at.y + 0.6); return (h ? h.t : 1) - (Math.abs(y - at.y) > 0.7 ? 0.8 : 0) - (ctx.mapq?.isLand?.(x, z) === false && y < -0.5 ? 1 : 0); }, a = free(at.yaw), b = free(at.yaw + Math.PI); return b > a + 0.25 ? wrapPi(at.yaw + Math.PI) : at.yaw; }
  /** The row it stood in must not catch the wheels while pulling away. */
  function clearRow(v, secs = 2.6) { const c = []; ctx.colliders.circle(v.pos.x, v.pos.z, 2.4, v.pos.y + 0.3, c, 1.2); for (const h of c) if (h.obj.breakable) v.sim.ignore.set(h.obj, secs); }
  function mount(item, at, rent) {
    const v = make(item ? item.kind === 'whalee' : !!at.elec, { ...at, yaw: at.yaw }), p = P(), r = ride(v, { char: p.char, fault: rent.fault, mine: true, on: onRide }); v.seats[0].kind = 'pedal'; rent.v = v; rent.ride = r; if (rent.dist0) r.dist = rent.dist0; clearRow(v); if (rent.load) v.bike.rig.cargo(rent.load); S.phase = 'ride'; S.want = false; S.t = 0; S.slow = 0; p.enter(v, { instant: true, slide: true }); r.seatChar(p.char); ctx.state.transit = { kind: 'bike', line: v.name, next: '' }; return v;
  }
  function start(it) {
    const at = props.take(it); if (!at) return stopScan(); at.yaw = wayOut(at); const st = stats(), first = !st.bikeRides, poor = (ctx.state.money || 0) < rideFee(0, it.kind === 'whalee'), rent = S.rent = { item: it, elec: it.kind === 'whalee', t: 0, fault: faultOf(it), first: first || poor, poor: poor && !first, tricks: 0, falls: 0, from: { x: at.x, z: at.z } }; bump('bikeRides'); it.home = { x: at.x, y: at.y, z: at.z, yaw: at.yaw };
    mount(it, at, rent); S.item = null; bus.emit('bike:start', { v: rent.v, rent }); toast(first ? '新用户首骑免费，慢慢骑' : poor ? `新用户首骑免费（第 ${st.bikeRides} 次了，系统装作不认识你）` : `开锁成功，${yuan(rideFee(0, rent.elec))} 起`);
    if (S.tipped < 2) { S.tipped++; bus.emit('toast', { text: rent.elec ? '{throttle} 拧电门，{boost} 满电冲，{handbrake} 小跳，{horn} 打铃' : '{throttle} 蹬车，{boost} 站起来冲，{handbrake} 兔跳，{horn} 打铃', icon: 'bike', secs: 6 }); } S.cat = !rent.load && rng() < 0.06 ? 5 + rng() * 14 : 0;
  }
  /** Phone and gigs: put the player on a bike right here. */
  function lend({ elec = false, fault = null, free = true } = {}) { const p = P(); if (p.vehicle) p.unseat(); settleNow('street', true); const rent = S.rent = { item: null, elec, t: 0, fault, first: free, tricks: 0, falls: 0, from: { x: p.pos.x, z: p.pos.z }, lent: true }; const v = mount(null, { x: p.pos.x, y: p.pos.y, z: p.pos.z, yaw: p.yaw, elec }, rent); bus.emit('bike:start', { v, rent }); return v; }

  // ------------------------------------------------------------------ while riding
  function onRide(ev, d) {
    const r = S.rent; if (!r) return; if (ev === 'fall') return fall(d.why); if (ev === 'hop') play('bike_hop', { vol: 0.5 + 0.4 * (d.power || 0) }); if (ev === 'land') { if (d.air > 0.12) play('bike_land', { vol: clamp(0.25 + d.v / 9) }); } if (ev === 'tired') sub('林潮', pick(['腿：我请个假。', '不行了，坐下蹬。', '这单车是不是没有电的？']));
    if (ev === 'trick') { r.tricks++; r.score = (r.score || 0) + d.score; ctx.ui?.combo?.('bike', d.score, d.name + (d.detail ? ' ' + d.detail : '')); bus.emit('bike:trick', d); let n = 0; for (const q of ctx.peds?.list || []) if (n < 3 && !q.npc && Math.hypot(q.pos.x - r.v.pos.x, q.pos.z - r.v.pos.z) < 16 && d.score > 60) { n++; ctx.peds.watch?.(q, r.v, rng() < 0.6 ? 'clap' : 'cheer', 2); } }
  }
  function placeOf(v) {
    const { x, y, z } = v.pos, g = frames?.at(x, z); if (v.sim.sinkT > 0) return ctx.mapq?.waterAt?.(x, z) ? 'pool' : 'sea'; if (g && Math.abs(g.y - y) < 0.5) return 'frame'; if (ctx.mapq?.inTunnel?.(x, z) && y < 7) return 'tunnel'; const deck = ctx.landmarks?.standHeight?.(x, z, y + 0.5) ?? -99, ship = ctx.MAP?.pois?.find((p) => p.id === 'minghua'); if (deck > 1.5 && Math.abs(deck - y) < 0.7) return ship && Math.hypot(ship.x - x, ship.z - z) < 75 ? 'ship' : 'bridge'; if (y > 12) return 'hill'; if (y > 2.4) return 'bridge';
    const s = ctx.ground?.surfaceAt?.(x, z, y) || 'plaza'; return s === 'road' ? 'road' : s === 'pier' ? 'pier' : s === 'sand' ? 'sand' : s === 'grass' || s === 'forest' ? 'grass' : 'street';
  }
  /** Lock it here: the vehicle becomes a parked prop again, exactly where it stands. */
  function finish({ place, quiet = false } = {}) {
    const r = S.rent; if (!r) return null; wreck?.free(); wreck = null; const v = r.v, p = P(); place ||= v && !v.removed ? placeOf(v) : 'street'; const at = v ? { x: v.sim.x, y: v.sim.y, z: v.sim.z, yaw: v.sim.yaw } : null, dist = r.ride?.dist || 0; S.rent = null; S.phase = 'idle'; S.cool = 0.25; clearPrompt(); if (p.vehicle === v && v) p.exit({ instant: true, water: place === 'sea' || place === 'pool' });
    if (v) drop(v); if (r.item?.away) { if (place === 'sea' || place === 'pool') props.park(r.item, r.item.home); else props.park(r.item, at); }
    const st = stats(), bill = settle({ secs: r.t, elec: r.elec, place, first: r.first, coupon: (st.bikeCoupon || 0) > 0, money: ctx.state.money || 0 }); if (r.lent) { bill.total = 0; bill.extra = 0; bill.ride = 0; } if (bill.used) st.bikeCoupon--; pay(bill.total, '小鲸单车'); bump('bikeM', Math.round(dist)); if (ctx.state.transit?.kind === 'bike') ctx.state.transit = null;
    if (!quiet) { play('bike_lock', at ? { x: at.x, z: at.z } : {}); toast(`${r.elec ? '电单车' : '单车'}已锁：${clock(r.t)}，${metres(dist)}，车费 ${yuan(bill.ride)}${bill.why ? `（${bill.why}）` : ''}`); if (!r.lent && (bill.extra || bill.bonus)) toast(bill.text + (bill.short ? '。余额不够，先欠着，系统忘性大' : '')); if (r.load === 'cat') toast('猫下车了，没付钱', 'home'); }
    S.report = r.fault && r.item && !quiet && place !== 'sea' ? { item: r.item, fault: r.fault, t: 12 } : null; ctx.save?.commit?.(); const out = { ...bill, place, dist, secs: r.t, tricks: r.tricks, score: r.score || 0 }; bus.emit('bike:end', out); return out;
  }
  const settleNow = (place, quiet) => { if (S.phase === 'scan') stopScan(); if (S.rent) finish({ place, quiet }); };
  /** A borrowed bike is no street item: a rigid copy of it stays on the ground until it is picked up. */
  function lie(r, at, dx, dz) { const m = new Matrix4().makeRotationY(at.yaw).multiply(new Matrix4().makeRotationZ(1.42)); at.x += dx * 0.8; at.z += dz * 0.8; m.setPosition(at.x, floor(at.x, at.z, at.y + 0.5) + 0.2, at.z); wreck?.free(); wreck = draw.loose(r.elec); wreck.set(m); }
  function fall(why = 'crash') {
    const r = S.rent, p = P(); if (S.phase !== 'ride' || !r?.v || S.t < 0.5) return; const v = r.v, sp = Math.max(3.4, Math.min(9, S.sp || v.speed)), m = Math.hypot(S.vx, S.vz) || 1, dx = m > 0.5 ? S.vx / m : Math.sin(v.yaw), dz = m > 0.5 ? S.vz / m : Math.cos(v.yaw), at = { x: v.sim.x, y: v.sim.y, z: v.sim.z, yaw: v.sim.yaw }; r.falls++; S.falls++; r.dist0 = r.ride.dist; S.phase = 'fallen'; S.t = 0; clearPrompt(); p.exit({ instant: true }); drop(v); r.v = null;
    p.knock({ dx, dz, speed: sp * 0.8, soft: true }); play('bike_crash', { x: at.x, z: at.z }); ctx.cam?.shake?.(0.35); if (r.item) { props.park(r.item, at); props.tumble(r.item, sp * 0.45, dx * 0.6 + rng() * 0.6 - 0.3, dz * 0.6 + rng() * 0.6 - 0.3); } else lie(r, at, dx, dz); r.at = at; S.shout = 1.15; bus.emit('bike:fall', { why, speed: sp }); bump('bikeFalls'); if (r.load === 'cat') { r.load = null; toast('猫稳稳落地。你没有', 'home'); }
  }
  /** Jumped off at speed: the bike carries on by itself for a moment, then lies down. */
  function bail() { const r = S.rent, v = r?.v; S.bail = false; if (S.phase !== 'off' || !v || v.removed) return; const at = { x: v.sim.x, y: v.sim.y, z: v.sim.z, yaw: v.sim.yaw }, dx = v.vel.x, dz = v.vel.z, sp = v.speed; r.dist0 = r.ride.dist; r.at = at; drop(v); r.v = null; S.phase = 'fallen'; S.t = 0; S.shout = 0; play('bike_crash', { x: at.x, z: at.z }); if (r.item) { props.park(r.item, at); props.tumble(r.item, sp * 0.7, dx, dz); } else lie(r, at, dx / (sp || 1), dz / (sp || 1)); }
  /** Back in the saddle: works while still getting up. */
  function remount() { const r = S.rent, p = P(); if (S.phase !== 'fallen' || S.t < 0.75 || !r) return false; let at = r.at; if (r.item) { const q = props.take(r.item); if (q) at = { ...q, y: floor(q.x, q.z, q.y + 0.5) }; } wreck?.free(); wreck = null; at.yaw = wayOut(at); at.elec = r.elec; mount(r.item, at, r); r.ride.dist = r.dist0 || 0; void p; return true; }

  // ------------------------------------------------------------------ the bell, and people on foot
  function aside(p, v, side, secs = 0.75) { if (p.mode === 'down' || p.mode === 'dive' || p.seat) return; const nx = Math.cos(v.yaw) * side, nz = -Math.sin(v.yaw) * side; p.lookAt?.(v); p.lookT = 1.7; if (p.mode === 'walk' || p.mode === 'flee') { p.dodgeX = nx; p.dodgeZ = nz; p.dodge = secs; } else if (p.mode !== 'spot' || !['sit', 'eat'].includes(p.home?.anim)) { if (asides.some((a) => a.p === p)) return; if (!p.npc) ctx.peds?.watch?.(p, v, 'walk', secs + 0.7); asides.push({ p, nx, nz, t: secs * 0.8 }); } }
  function ring(v, mine = v === P()?.vehicle) {
    bus.emit('bike:bell', { v, mine }); if (!mine) play('bike_bell', { x: v.pos.x, z: v.pos.z, vol: 0.55, pitch: 0.94 + (v.id % 5) * 0.03 }); const s = Math.sin(v.yaw), c = Math.cos(v.yaw); let said = 0;
    for (const p of ctx.peds?.list || []) { if (p.seat || p.mode === 'down') continue; const dx = p.pos.x - v.pos.x, dz = p.pos.z - v.pos.z, f = dx * s + dz * c, l = dx * c - dz * s, d = Math.hypot(dx, dz); if (d > 15 || Math.abs(p.pos.y - v.pos.y) > 2) continue; if (f > 0 && Math.abs(l) < 2.1 + f * 0.05) { aside(p, v, Math.sign(l) || p.side || 1); if (mine && !said && rng() < 0.5) { said = 1; ctx.peds.bark?.(p, pick(ASIDE), true); } } else if (d < 9) { p.lookAt?.(v); p.lookT = 1.5; } }
    if (mine) for (const q of cyclists?.list || []) if (rng() < 0.6 && Math.hypot(q.pos.x - v.pos.x, q.pos.z - v.pos.z) < 14) q.answer = 0.45 + rng() * 0.5;
  }
  /** Called by PEDS for every bike near a person: gentle bumps instead of flying bodies, unless you ride like a missile. */
  function meet(p, v, lx, lz, sp) {
    const mine = v === P()?.vehicle, touch = Math.abs(lx) < v.halfW + 0.25 && Math.abs(lz) < v.halfL + 0.2 && Math.abs(p.pos.y - v.pos.y) < 1.3; if (touch) {
      const c = Math.cos(v.yaw), s = Math.sin(v.yaw), side = Math.sign(lx) || p.side || 1; if (mine && sp > 8.4 && Math.abs(lx) < 0.36) { p.knock({ dx: v.vel.x / sp + c * side * 0.6, dz: v.vel.z / sp - s * side * 0.6, speed: sp * 0.7, by: v }); bus.emit('ped:hit', { ped: p, speed: sp, v }); bus.emit('crime', { kind: 'ped', x: p.pos.x, z: p.pos.z, heat: 1, v }); play('thud', { x: p.pos.x, z: p.pos.z, vol: 0.5 }); S.hit = true; return true; }
      const e = v.halfW + 0.27 - Math.abs(lx); p.pos.x += side * e * c; p.pos.z -= side * e * s; const last = met.get(p.id) ?? -9; if (T - last > 2.2 && sp > 1.2) { met.set(p.id, T); if (met.size > 80) met.clear(); p.lookAt?.(v); p.lookT = 2; v.vel.x *= 0.62; v.vel.z *= 0.62; v.bike?.ride?.wobble(clamp(sp / 9, 0.35, 0.9)); aside(p, v, side, 0.5); if (mine) { ctx.peds.bark?.(p, pick(BUMP), true); sub('路人', pick(BUMP)); play('step_hard', { vol: 0.6 }); } } return false;
    }
    if (lz > 0 && lz < 0.8 + sp * (sp > 6.5 ? 1.15 : 0.8) && Math.abs(lx) < 0.85 && sp > 1.6) { const last = met.get(-p.id) ?? -9; if (T - last > 2.5) { met.set(-p.id, T); if (rng() < (sp > 6.5 ? 0.93 : 0.72)) aside(p, v, Math.sign(lx) || p.side || 1, 0.6); } } return false;
  }
  function people(dt) { for (let i = asides.length - 1; i >= 0; i--) { const a = asides[i], p = a.p; if ((a.t -= dt) <= 0 || p.removed || (p.npc ? p.mode !== 'idle' : p.mode !== 'watch')) { asides.splice(i, 1); if (!p.removed && (p.npc || p.mode === 'watch')) p.char.setAnim(p.npc && p.anim || 'idle', 0); continue; } const x = p.pos.x + a.nx * 1.5 * dt, z = p.pos.z + a.nz * 1.5 * dt, c = ctx.colliders.circle(x, z, 0.27, p.pos.y + 0.3, [], 1.2); if (!c.length && (!ctx.mapq || ctx.mapq.isLand(x, z))) { p.pos.x = x; p.pos.z = z; } p.char.setAnim('walk', 1.5); } }

  // ------------------------------------------------------------------ prompts
  function setPrompt(text) { if (text === S.prompt) return; S.prompt = text; ctx.ui?.setPrompt?.('sharedbike', text ? 'interact' : null, text || '', 3); } const clearPrompt = () => setPrompt('');
  const press = () => input.enabled !== false && !ctx.missions?.prompt && input.pressed('interact') && (input.consume?.('interact'), true);
  function look() { const p = P(), x = p.pos.x, z = p.pos.z, s = Math.sin(p.yaw), c = Math.cos(p.yaw); let b = null, bd = 9; props.eachNear(x, z, 2.1, KINDS, (it, ix, iz, d) => { if (it.away || Math.abs((it.body?.item === it ? it.body.y : it.y) - p.pos.y) > 1.3) return; const f = d > 0.1 ? ((ix - x) * s + (iz - z) * c) / d : 1, q = d - f * 0.55 + (it.reported ? 1.2 : 0); if (q < bd) { bd = q; b = it; } }); return b; }

  // ------------------------------------------------------------------ frame
  const cmd = { thr: 0, brk: 0, steer: 0, sprint: false, hop: false, hold: false }; let hornWas = false;
  function rideStep(dt) {
    const r = S.rent, v = r.v, p = P(), I = input, on = I.enabled !== false && p.control !== false && ctx.state.mode === 'play'; if (v.removed) return finish({ place: 'sea' }); if (p.vehicle !== v) { S.phase = 'off'; r.ride.look.stand = 1; return; } r.t += dt; S.t += dt; v.autopilot = true;
    const sp = v.speed, a = I.axis; cmd.thr = on ? a.throttle : 0; cmd.brk = on ? a.brake : v.forwardSpeed > 1 ? 0.6 : 0; cmd.steer = on ? a.steer : 0; cmd.sprint = on && I.down('boost'); cmd.hop = on && (I.down('handbrake') || I.down('jump')); cmd.hold = !on; if (S.frozen) { cmd.thr = cmd.steer = 0; cmd.hop = false; cmd.brk = v.forwardSpeed > 0.8 ? 1 : 0; cmd.hold = true; } if (S.want) { cmd.thr = 0; cmd.brk = v.forwardSpeed > 1 ? 1 : 0; cmd.hop = false; cmd.hold = true; } r.ride.look.stand = 0; r.ride.update(dt, cmd); v.boost = r.ride.stam; S.vx = v.vel.x; S.vz = v.vel.z; S.sp = Math.max(sp, (S.sp || 0) - 30 * dt);
    if (r.t > 2.2 && r.fault && !r.told) { r.told = true; toast(FAULTS[r.fault].tip, 'warning'); } const horn = on && I.down('horn'); if (horn && !hornWas) { ring(v, true); if (r.fault === 'bell') r.ride.wobble(0.15); } hornWas = horn; if (on && I.pressed('reset')) vehicles.reset(v); if (S.hit) { S.hit = false; fall('ped'); return; }
    if (v.sim.sinkT > 0.45) { sub('林潮', '车：我不会游泳。'); return finish({ place: placeOf(v) }); } if (S.cat && r.t > S.cat && sp < 4 && !r.load) { S.cat = 0; r.load = 'cat'; v.bike.rig.cargo('cat'); toast('一只猫跳进了车篮。它看起来有目的地', 'home'); play('bike_cat'); }
    const slow = sp < 3.2 && v.onGround && !ctx.missions?.prompt; if (S.want && sp < 0.5) { S.want = false; return finish(); } const fr = slow && frames?.at(v.pos.x, v.pos.z); setPrompt(slow && !S.held ? (r.lent ? '还车' : fr ? '锁车结算（框内免单）' : `锁车结算 ${yuan(r.first ? 0 : rideFee(r.t, r.elec))}`) : ''); if (slow && !S.held && on && press()) S.want = true; if (S.want && (a.throttle > 0.5 && S.wantT > 0.4)) S.want = false; S.wantT = S.want ? (S.wantT || 0) + dt : 0;
  }
  function offStep(dt) { const r = S.rent, v = r.v, p = P(); r.t += dt; if (v.removed) return finish({ place: 'sea' }); if (p.vehicle === v) { S.phase = 'ride'; S.t = 1; r.ride.seatChar(p.char); return; } r.ride.char = null; r.ride.look.stand = 1; r.ride.update(dt, { thr: 0, brk: 0, steer: 0, sprint: false, hop: false, hold: true }); const d = Math.hypot(v.pos.x - p.pos.x, v.pos.z - p.pos.z); if (v.sim.sinkT > 0.4) return finish({ place: 'sea' }); if (d > 45 || p.vehicle) return finish({ place: 'forgot' }); const near = d < 2.3 && p.state === 'foot'; setPrompt(near ? (r.lent ? '还车' : `锁车结算 ${yuan(r.first ? 0 : rideFee(r.t, r.elec))}`) : ''); if (near && press()) finish(); }
  function fallenStep(dt) { const r = S.rent, p = P(); S.t += dt; r.t += dt; if (S.shout > 0 && (S.shout -= dt) <= 0) say(pick(FALL)); const w = r.item ? props.whereIs(r.item) : r.at, d = Math.hypot(w.x - p.pos.x, w.z - p.pos.z); if (d > 45 || S.t > 90 || p.vehicle || (r.item && r.item.state !== 1 && r.item.state !== 0)) { S.phase = 'idle'; r.v = null; const it = r.item; r.item = null; S.rent = r; finish({ place: 'forgot' }); void it; return; } const ok = d < 4.5 && S.t > 0.75 && p.state !== 'swim'; setPrompt(ok ? '扶车，接着骑' : ''); if (ok && press()) remount(); }
  function idleStep(dt) {
    const p = P(); S.cool -= dt; if (S.report && (S.report.t -= dt) <= 0) S.report = null; if (!p || p.vehicle || p.state !== 'foot' || p.control === false || ctx.metro?.inside || S.held) { S.near = null; return clearPrompt(); } S.scanT -= dt; if (S.scanT <= 0) { S.scanT = 0.1; S.near = S.cool > 0 ? null : look(); }
    const q = S.report; if (q && Math.hypot(q.item.x - p.pos.x, q.item.z - p.pos.z) < 3 && !q.item.away) { setPrompt(`报修「${FAULTS[q.fault].name}」，领一张免费券`); if (press()) { q.item.reported = true; q.item.fault = null; q.item.fixAt = T + 240; bump('bikeCoupon'); bump('bikeReport'); S.report = null; play('good'); toast('报修成功。维修师傅说：又是它'); S.cool = 0.6; S.near = null; } return; }
    const n = S.near; if (!n || n.away) return clearPrompt(); if (n.reported && T > n.fixAt) n.reported = false; setPrompt(costText(n)); if (n.reported) return; if (press()) scan(n);
  }
  function update(dt) {
    if (dt <= 0 || !props?.take || !vehicles || !P()) return; T += dt; if (ctx.state.mode === 'title') return clearPrompt();
    const was = S.phase; if (was === 'scan') scanStep(dt); else if (was === 'ride') rideStep(dt); else if (was === 'off') offStep(dt); else if (was === 'fallen') fallenStep(dt); else idleStep(dt); people(dt);
    if (S.rent?.v && S.phase === 'ride') { const v = S.rent.v, r = S.rent.ride; v.freewheel = r.freewheel; v.chain = r.chain; } if (cyclists) { for (const q of cyclists.list) if (q.answer > 0 && (q.answer -= dt) <= 0) ring(q.v, false); cyclists.update(dt, MAX - bikes.size + cyclists.list.length); }
  }

  // ------------------------------------------------------------------ events
  const offs = [
    bus.on('vehicle:crash', ({ v, impulse = 0, other }) => { if (!v?.bike) return; const r = S.rent; if (v === r?.v && S.phase === 'ride') { if (impulse > RIDE.fallAt) S.crash = true; else if (impulse > 2.4) r.ride.wobble(impulse / 6); } else if (v.rider) { v.rider.stopT = impulse > 3 ? 1.6 : 0.4; v.bike.ride?.wobble(0.8); if (impulse > 3 && rng() < 0.6) v.rider.say(pick(['哎哎哎！', '看路啊！', '我的早餐！'])); } void other; }),
    bus.on('vehicle:enter', ({ v }) => { if (v?.spec?.pedal && !v.bike) { const rig = draw.rig(!!v.spec.elec), b = { v, rig, ride: null }; v.bike = b; v.autopilot = v.invincible = v.gentle = v.mission = true; bikes.add(b); v.drawSelf = (M) => { if (b.ride) rig.write(M, b.ride.look); }; const r = ride(v, { char: P().char, mine: true, on: onRide }); S.rent = { item: null, v, ride: r, elec: !!v.spec.elec, t: 0, fault: null, first: true, tricks: 0, falls: 0, from: { x: v.pos.x, z: v.pos.z }, lent: true }; v.seats[0].kind = 'pedal'; P().char?.attachTo(v.seats[0]); r.seatChar(P().char); S.phase = 'ride'; S.t = 0; } }),
    bus.on('vehicle:exit', ({ v }) => { if (S.phase === 'ride' && v === S.rent?.v) { S.phase = 'off'; S.t = 0; clearPrompt(); if ((S.sp || 0) > 4.6) S.bail = true; } }), bus.on('vehicle:remove', ({ v }) => { if (v?.bike) drop(v); }), bus.on('vehicle:reset', ({ v }) => { if (v === S.rent?.v && S.rent.ride) { S.rent.ride.px = v.pos.x; S.rent.ride.pz = v.pos.z; } }), bus.on('save:loaded', () => settleNow('street', true)), bus.on('game:start', () => settleNow('street', true)),
  ];
  const host = { make, drop, ride, ring, seen }, api = {
    S, frames: null, draw, make, drop, ride, ring, seen, meet, scan, finish, fall, remount, lend, faultOf, Ride, FAULTS, host, bikes, get cyclists() { return cyclists; }, get rent() { return S.rent; }, get phase() { return S.phase; }, get riding() { return S.phase === 'ride' ? S.rent.v : null; }, get active() { return bikes.size; },
    /** Gigs hold every bike prompt back while a course runs; freeze keeps the bike on the start line. */ hold(on) { S.held = !!on; }, freeze(on) { S.frozen = !!on; }, cargo(name) { const r = S.rent; if (!r) return; r.load = name || null; r.v?.bike?.rig.cargo(name); }, quit: settleNow,
    nearestItem(x, z, r = 60, kinds = KINDS, ok = () => true) { let b = null, bd = r; props?.eachNear?.(x, z, r, kinds, (it, a, c, d) => { if (!it.away && !it.reported && d < bd && ok(it)) { bd = d; b = it; } }); return b; },
    update(dt) { if (S.crash) { S.crash = false; fall('crash'); } if (S.bail) bail(); update(dt); S.sp = S.rent?.v?.speed ?? 0; if (S.rent?.v) { S.vx = S.rent.v.vel.x; S.vz = S.rent.v.vel.z; } }, stats: () => ({ active: bikes.size, cyclists: cyclists?.list.length || 0, frames: frames?.list.length || 0, ...draw.stats() }), dispose() { offs.forEach((f) => f?.()); cyclists?.clear(true); draw.dispose(); frames?.dispose(); },
  };
  if (vehicles && ctx.MAP) cyclists = createCyclists(ctx, host); if (props?.items) { frames = api.frames = createFrames(ctx); draw.prewarm(); } return api;                       // built behind the loading screen, so the first ride has no hitch
}
