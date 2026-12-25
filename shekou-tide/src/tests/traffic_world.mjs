// Headless city for traffic / chase tests: real map, real building colliders, real vehicle physics when vehicles.js can run in
// node, otherwise a thin fixed-step wrapper around vehiclePhysics.js. No DOM, no rendering.
import { createRequire } from 'node:module';
import { createBus } from '../js/core/events.js'; import { createColliders } from '../js/core/colliders.js'; import { makeRng } from '../js/core/util.js';
import { MAP } from '../js/data/map.js'; import { createMapQuery } from '../js/data/mapq.js';
import { SPECS, makeSim, step, collidePair } from '../js/actors/vehiclePhysics.js';
const THREE = createRequire(import.meta.url)('three');
let mapq = null;
export function makeWorld({ seed = 1, tod = 17, quality = 'high', carMax = 44 } = {}) {
  mapq ||= createMapQuery(MAP); const bus = createBus(), colliders = createColliders(), log = {};
  for (const b of MAP.buildings) if (b.kind !== 'canopy') colliders.addPoly(b.poly, { h: b.h, y0: 0, tag: 'building' });
  const T = MAP.tunnel; { const dx = T.b[0] - T.a[0], dz = T.b[1] - T.a[1], L = Math.hypot(dx, dz), yaw = Math.atan2(dx, dz); for (const s of [-1, 1]) colliders.addBox((T.a[0] + T.b[0]) / 2 + s * Math.cos(yaw) * (T.halfWidth + 0.5), (T.a[1] + T.b[1]) / 2 - s * Math.sin(yaw) * (T.halfWidth + 0.5), 0.5, L / 2, yaw, { y0: -1, h: 7, tag: 'tunnel' }); }
  const ctx = { THREE, MAP, mapq, bus, colliders, quality: { name: quality, carMax, pedMax: 60, viewDist: 1300 }, clock: { t: 0, dt: 0, frame: 0, scale: 1 }, rng: makeRng, rand: makeRng(seed), tod, weather: { rain: 0, cloud: 0, wet: 0 }, sun: { dir: new THREE.Vector3(0.4, 0.5, 0.2), night: 0 },
    focus: new THREE.Vector3(), camera: null, settings: {}, state: { mode: 'play', money: 0, stats: {} }, flags: new URLSearchParams(), errors: [], scene: new THREE.Scene(), log };
  const count = (k) => bus.on(k, () => { log[k] = (log[k] || 0) + 1; }); ['vehicle:crash', 'crime', 'wanted', 'subtitle', 'horn'].forEach(count);
  return ctx;
}
/** Minimal stand-in for vehicles.js with the same public fields. */
export function mockVehicles(ctx) {
  const list = [], H = 1 / 120; let acc = 0, id = 1;
  const env = { ground: (x, z, y) => ctx.mapq.heightAt(x, z, y), surface: (x, z) => ctx.mapq.surfaceAt(x, z), water: () => -1.6, coast: (x, z) => ctx.mapq.coastDist(x, z), wet: 0, colliders: ctx.colliders,
    onCrash: (s, dv, x, z, nx, nz, o, vb) => { ctx.bus.emit('vehicle:crash', { v: s.v, impulse: dv, x, z, other: o?.v || o || null }); if (o?.v) ctx.bus.emit('vehicle:crash', { v: o.v, impulse: vb, x, z, other: s.v }); } };
  const api = {
    list, types: Object.keys(SPECS),
    spawn(type, { x, z, yaw = 0, y, driver = null, color } = {}) {
      const spec = SPECS[type], y0 = spec.isBoat ? -1.4 : ctx.mapq.heightAt(x, z, y ?? 3), sim = makeSim(spec, { x, y: y0, z, yaw, vel: new ctx.THREE.Vector3() });
      const v = { id: id++, type, spec, color, sim, pos: new ctx.THREE.Vector3(x, y0, z), vel: sim.vel, input: sim.input, driver, health: 100, halfW: spec.halfW, halfL: spec.halfL, h: spec.h, isBoat: spec.isBoat, isBike: spec.isBike, group: new ctx.THREE.Group(), lights: false, siren: false, locked: false,
        get yaw() { return sim.yaw; }, set yaw(a) { sim.yaw = a; }, get yawRate() { return sim.w; }, get speed() { return sim.vel.x * Math.sin(sim.yaw) + sim.vel.z * Math.cos(sim.yaw); }, get boost() { return sim.boost; }, set boost(b) { sim.boost = b; }, get onGround() { return sim.onGround; } };
      sim.v = v; list.push(v); return v;
    },
    remove(v) { const i = list.indexOf(v); if (i >= 0) list.splice(i, 1); v.removed = true; },
    nearest(x, z, r = 5) { let b = null, bd = r; for (const v of list) { const d = Math.hypot(v.pos.x - x, v.pos.z - z); if (d < bd) { bd = d; b = v; } } return b; }, respray(v, c) { v.color = c; },
    setKinematic(v, on) { v.kin = on; }, place(v, x, z, yaw) { Object.assign(v.sim, { x, z, yaw }); v.pos.set(x, v.sim.y, z); v.vel.set(0, 0, 0); },
    update(dt) {
      acc += dt; while (acc >= H) { acc -= H; for (const v of list) if (!v.kin) step(v.sim, H, env); for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) if (!(list[i].kin && list[j].kin)) collidePair(list[i].sim, list[j].sim, env); }
      for (const v of list) v.pos.set(v.sim.x, v.sim.y, v.sim.z);
    },
  };
  return api;
}
export { MAP, SPECS };
/** The real vehicles.js, with canvas/WebGL stubbed: same physics, LOD and collisions as the game, no drawing. */
export async function realVehicles(ctx) {
  if (!globalThis.document) { const any = () => new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : k === 'data' ? new Uint8ClampedArray(4 * 1024 * 1024) : any(), set: () => true, apply: () => any(), construct: () => any() }); globalThis.document = { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => any(), toDataURL: () => '' }) }; }
  ctx.flags.set('lazycars', '1'); ctx.cam = {}; ctx.camera = null; const { createVehicles } = await import('../js/actors/vehicles.js'); ctx.vehicles = createVehicles(ctx); return ctx.vehicles;
}
export async function city(opts = {}) { const { createTraffic } = await import('../js/actors/traffic.js'); const ctx = makeWorld(opts); await realVehicles(ctx); ctx.focus.set(opts.x ?? -200, 0, opts.z ?? -700); ctx.traffic = createTraffic(ctx); ctx.step = (dt = 1 / 60) => { ctx.clock.t += dt; ctx.clock.dt = dt; ctx.clock.frame++; ctx.traffic.update(dt); ctx.vehicles.update(dt); ctx.wanted?.update(dt); }; return ctx; }
/** Headless getaway driver: an ordinary car, the reusable driver AI and a simple plan (away from the crews, through the tunnel when handy). */
export async function chase({ level = 1, seed = 1, type = 'sedan', speed = 24, max = 240, x = -200, z = -700, hold: wait = 1.5, onFrame, smart = true } = {}) {
  const { createWanted } = await import('../js/game/wanted.js'), { makeRng: R } = await import('../js/core/util.js'); const rng = R(seed * 7919 + level), ctx = await city({ seed, x, z, tod: 15 });
  const g = ctx.traffic.graph, n = g.nearestLane(x, z, undefined, 80); ctx.traffic.clearAround(n.x, n.z, 20); const v = ctx.vehicles.spawn(type, { x: n.x, z: n.z, yaw: Math.atan2(n.fx, n.fz), driver: 'player' }); ctx.input = null; ctx.player = { vehicle: v, pos: v.pos, vel: v.vel, yaw: 0 }; ctx.wanted = createWanted(ctx);
  const out = { level, seed, result: 'timeout', t: max, seenFrac: 0, minHealth: 100, maxUnits: 0, bumps: 0, blocks: 0, lines: 0, reverses: 0, avg: 0 }; ctx.bus.on('subtitle', (e) => { if (e.who === '老陈') out.lines++; }); ctx.bus.on('wanted:busted', () => { out.result ??= 'busted'; }); ctx.bus.on('vehicle:crash', (e) => { if (e.v === v && e.other?.type === 'patrol') out.bumps++; }); out.result = null; ctx.bus.on('wanted:escaped', () => { out.result ??= 'escaped'; });
  let h = null, planT = 0; const plan = () => { let best = null, bs = -1e9; const us = ctx.wanted.units, s = ctx.wanted.search; for (let k = 0; k < 7; k++) { const seg = rng.pick(g.laneSegs), q = g.segAt(seg, seg.len / 2, {}), r = ctx.mapq.route(v.pos.x, v.pos.z, q.x, q.z); if (!r || r.length < 2 || seg.link.edge.hill) continue; const D = Math.hypot(q.x - v.pos.x, q.z - v.pos.z); if (D < 250) continue; const p = r[Math.min(r.length - 1, 3)], a = Math.atan2(p[0] - v.pos.x, p[1] - v.pos.z); let sc = -Math.abs(((a - v.yaw + 9.42) % 6.283) - Math.PI) * 1.6 + rng(); if (smart) for (const u of us) { const b = Math.atan2(u.pos.x - v.pos.x, u.pos.z - v.pos.z), d = Math.hypot(u.pos.x - v.pos.x, u.pos.z - v.pos.z); if (d < 120) sc -= Math.max(0, Math.cos(a - b)) * (1.5 - d / 100); } void s; if (sc > bs) { bs = sc; best = r; } } if (best) h = ctx.traffic.drive(v, best, { mode: 'race', speed, stop: false, boost: true, skill: 0.9 }); };
  plan(); ctx.wanted.set(level); let seen = 0, frames = 0, sum = 0;
  for (let t = 0; t < max; t += 1 / 60) { if (t > wait && (planT -= 1 / 60) <= 0 && (!h || h.done || h.reverses > (h.r0 || 0))) { planT = 3; plan(); if (h) h.r0 = h.reverses; } ctx.step(); frames++; seen += ctx.wanted.seen; sum += v.speed; out.maxUnits = Math.max(out.maxUnits, ctx.wanted.units.length); out.blocks = Math.max(out.blocks, ctx.wanted.blocks.length); onFrame?.(ctx, t, v); if (out.result) { out.t = t; break; } if (ctx.wanted.level > out.level) out.level = ctx.wanted.level; }
  out.result ||= 'timeout'; out.seenFrac = seen / frames; out.avg = sum / frames; out.health = v.health; out.errors = ctx.errors.length; return out;
}
