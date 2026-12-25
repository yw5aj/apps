// Vehicle fleet: spawning, the 120 Hz physics loop, collisions between vehicles, damage, lights, effects and instanced drawing.
//
// For other modules:
//   v = ctx.vehicles.spawn(type, {x, z, yaw, y?, color?, driver?})   write v.input {throttle, brake, steer(+ = right), handbrake, boost}
//   Player: set v.driver = 'player' and this module copies ctx.input into v.input every frame (set v.autopilot = true to stop that, e.g. for a bot or cutscene).
//   Seats: v.seats[0] is the driver: {parent, x, y, z, yaw, kind, wheel} (what characters.attachTo wants). v.doorPoint(i, out) = where to stand to get in.
//   Doors: v.openDoor(secs). Teleport: ctx.vehicles.place(v, x, z, yaw) (or just write v.pos / v.yaw). Reset: ctx.vehicles.reset(v).
//   Lights: v.lights = null (automatic) | true | false; v.siren; v.indicator = -1 | 0 | 1 | 2 (left / off / right / hazard); v.rpm, v.load, v.gear, v.slip, v.skid, v.surface feed audio.
//   Extra events: vehicle:sink {v}, vehicle:reset {v}, vehicle:land {v, speed, air}. vehicle:crash carries {v, other, impulse (m/s of velocity change), x, z, nx, nz}.
import * as THREE from 'three';
import { clamp, lerp, wrapPi } from '../core/util.js';
import { makeSim, step as simStep, collidePair, SPECS, TUNE } from './vehiclePhysics.js';
import { buildModel, buildWheel, buildDriver, TYPES } from './vehicleModels.js';
import { createMaterials, carUniforms } from './vehicle_material.js';
import { createVehicleFx } from './vehicle_fx.js';
import { hex } from './vehicle_geo.js';

const H = 1 / TUNE.hz, MAX_TICKS = 12, SEABED = -9;
const COLORS = {
  default: [0xe9eaec, 0xe9eaec, 0x1c1f23, 0x1c1f23, 0x8f979f, 0x5a6067, 0x7a1f1c, 0x1d3c66, 0x245a52, 0xc9b79a, 0x3d5a78], hatch: [0xf0c23b, 0x8ecfc0, 0xe9eaec, 0xd8573a, 0x5b87b8, 0xefa9b0], sport: [0xd8371e, 0xf0a51c, 0x1b6fd1, 0xe9eaec], roadster: [0x1f6d63, 0xb8322a, 0xe6d9bd, 0x2a4f86],
  van: [0xe8e6df, 0xc9ced2, 0x9fb4bd], taxi: [0x1b7f86], taxi_ev: [0x2aa5a0], patrol: [0xf4f5f5], truck: [0xd4691f, 0x2f5b8f, 0x7c8a2c], bus: [0x17949e, 0x2a7f4f], busdd: [0xe5573d], minitruck: [0x2f6db0, 0xe8e6df, 0x3d7a5a], dessert: [0xf6ce8e], ebike: [0xeeeeea, 0x23272b, 0x39a0c8], pedalbike: [0xbfdc2a], whalebike: [0xeef1ea], scooter: [0x2f8f7f, 0xc94f3a, 0xe9d9b4], speedboat: [0x1c4f8f, 0xc4342a, 0x15171a], jetski: [0xd8371e, 0xf0b51e, 0x17949e], oldboat: [0x2f6f86], ferry: [0xf1f4f5],
};
const tmpM = new THREE.Matrix4(), tmpM2 = new THREE.Matrix4(), tmpV = new THREE.Vector3(), tmpS = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler(0, 0, 0, 'YXZ'), sphere = new THREE.Sphere(), frustum = new THREE.Frustum();

export function createVehicles(ctx) {
  const { scene, bus } = ctx, list = [], mats = createMaterials(ctx.quality), fx = createVehicleFx(ctx), root = new THREE.Group(); root.name = 'vehicles'; scene.add(root); let nextId = 1, acc = 0, tick = 0, time = 0, plateN = 1; const rng = ctx.rng ? ctx.rng(77) : Math.random;
  const Q = () => ctx.quality || { name: 'high' }, waterAt = (x, z) => { const w = ctx.water?.heightAt; const y = w ? w(x, z, ctx.clock?.t ?? time) : NaN; return Number.isFinite(y) ? y : (ctx.MAP?.seaY ?? -1.6) + 0.12 * Math.sin(x * 0.11 + time * 0.9) + 0.08 * Math.sin(z * 0.17 - time * 1.1); };

  // ------------------------------------------------------------------ world queries for the physics
  let cur = null;                                                                // vehicle being stepped (per-vehicle caches live on it)
  const env = {
    colliders: ctx.colliders, wet: 0, water: waterAt, coast: ctx.mapq ? (x, z) => { const m = ctx.mapq; return m.waterAt?.(x, z) ? -30 : m.coastDist(x, z); } : null,
    ground(x, z, yh) {
      const g = ctx.ground?.standHeight, m = ctx.mapq; if (g) { const y = g(x, z, yh); return Number.isFinite(y) && y > -0.35 ? y : SEABED; }          // GROUND knows piers, bridges, decks and ramps
      if (!m) return 0; if (cur && ((cur.shore < 7 && !m.isLand(x, z)) || (cur.nearPool && m.waterAt?.(x, z)))) return SEABED; return m.heightAt(x, z, yh) + (m.surfaceAt(x, z, yh) === 'sidewalk' ? 0.15 : 0);
    },
    surface(x, z) { return ctx.ground?.surfaceAt ? ctx.ground.surfaceAt(x, z, cur?.sim.y) : ctx.mapq ? ctx.mapq.surfaceAt(x, z, cur ? cur.sim.y : undefined) : 'road'; },
    onCrash(sim, dv, x, z, nx, nz, other, dvB) { crash(sim.v, dv, x, z, nx, nz, other); if (other?.v) crash(other.v, dvB, x, z, -nx, -nz, sim); },
    onScrape(sim, sp, x, z, nx, nz) { const v = sim.v; if (v.lod > 0) return; v.scrape = 1; if (Math.random() < 0.35) fx.sparks(x, sim.y + 0.45, z, nx, nz, sim.vel.x * 0.5, sim.vel.z * 0.5, 1); },
    onBreak(sim, o, sp) { const v = sim.v; if (v.driver === 'player' && sp > 6) ctx.cam?.shake?.(clamp(sp / 80, 0.04, 0.3)); },
    onSplash(sim, p) { ctx.water?.splash?.(sim.x, sim.z, p); bus.emit('splash', { x: sim.x, z: sim.z, power: p, v: sim.v }); if (sim.v.driver === 'player') ctx.cam?.shake?.(0.25 * p); },
    onLand(sim, sp, air) { const v = sim.v; bus.emit('vehicle:land', { v, speed: sp, air }); if (v.driver !== 'player') return; if (air > 0.55) bus.emit('air', { time: air, v }); if (!v.isBoat) { ctx.cam?.shake?.(clamp(sp * 0.035, 0, 0.5)); if (air > 0.25) ctx.input?.rumble?.(clamp(sp / 9), 0.2, 140); if (sp > 6) hurt(v, (sp - 6) * 0.8); if (sp > 3) for (let i = 0; i < 6; i++) fx.puff(v.sim.surface === 'road' ? 'tyre' : 'dust', sim.x + (Math.random() - 0.5) * 2, sim.y, sim.z + (Math.random() - 0.5) * 3, sim.vel.x, sim.vel.z, 0.5); } },
  };
  function hurt(v, d) { if (v.invincible) return; v.health = Math.max(0, v.health - d * (v.driver === 'player' ? 0.7 : 1)); if (v.health <= 0 && !v.wrecked) { v.wrecked = true; v.sim.dead = true; bus.emit('vehicle:wreck', { v }); } }
  function crash(v, dv, x, z, nx, nz, other) {
    if (!v) return; v.hitT = 0.6; v.lastCrash = time; if (dv < 0.8) return; const s = v.sim; if (dv > TUNE.damageFrom) hurt(v, (dv - TUNE.damageFrom) * TUNE.damage * (other?.spec && other.spec.mass < 400 ? 0.2 : 1));
    if (dv > 3 && !v.isBike) { const dx = x - s.x, dz = z - s.z, sy = Math.sin(s.yaw), cy = Math.cos(s.yaw), lx = clamp(dx * cy - dz * sy, -v.halfW, v.halfW), lz = clamp(dx * sy + dz * cy, -v.halfL, v.halfL), dep = clamp(0.025 + dv * 0.0105, 0, 0.26); let best = 0, bd = 1e9; for (let i = 0; i < 3; i++) { const d = v.dents[i], q = d[3] === 0 ? -1 : Math.hypot(d[0] - lx, d[2] - lz) < 0.7 ? -2 : d[3]; if (q < bd) { bd = q; best = i; } } const d = v.dents[best]; d[0] = lx; d[1] = 0.45 + Math.random() * 0.35; d[2] = lz; d[3] = bd === -2 ? Math.min(0.3, d[3] + dep * 0.6) : dep; }
    if (v.lod < 2) { fx.sparks(x, s.y + 0.55, z, nx, nz, s.vel.x * 0.4, s.vel.z * 0.4, Math.min(26, Math.round(dv * 2))); if (dv > 5) for (let i = 0; i < Math.min(10, dv); i++) fx.puff('chip', x, s.y + 0.7, z, nx * 3 + s.vel.x * 0.3, nz * 3 + s.vel.z * 0.3); }
    if (v.driver === 'player') { ctx.cam?.shake?.(clamp(dv * 0.05, 0.05, 0.9)); if (dv > 2.5) impact(dv); v.nearCool = 0.7; if (dv > 5) endDrift(v, true); } bus.emit('vehicle:crash', { v, other: other?.v || other || null, impulse: dv, x, z, nx, nz });
  }

  // ------------------------------------------------------------------ vehicles
  class Vehicle {
    constructor(type, o) {
      const spec = SPECS[type]; this.id = nextId++; this.type = type; this.spec = spec; this.name = spec.name; this.halfW = spec.halfW; this.halfL = spec.halfL; this.h = spec.h; this.isBoat = spec.isBoat; this.isBike = spec.isBike;
      this.pos = new THREE.Vector3(o.x || 0, 0, o.z || 0); this.vel = new THREE.Vector3(); this.yaw = o.yaw || 0; this.pitch = 0; this.roll = 0; this.group = new THREE.Group(); this.group.rotation.order = 'YXZ'; this.group.name = `vehicle:${type}`; root.add(this.group);
      const m = this.model = buildModel(type); this.sim = makeSim(spec, { x: this.pos.x, z: this.pos.z, yaw: this.yaw, vel: this.vel }); this.sim.v = this; this.input = this.sim.input; this.driver = o.driver ?? null; this.health = 100; this.wrecked = false; this.removed = false; this.locked = !!o.locked; this.lights = null; this.siren = false; this.indicator = 0; this.horn = false;
      const pal = COLORS[type] || COLORS.default, c = o.color ?? pal[Math.floor(rng() * pal.length)]; this.setColor(c); this.dirt = o.dirt ?? (type === 'truck' ? 0.6 : type === 'van' ? 0.35 : rng() * 0.22); this.plate = spec.ev ? 16 + (plateN++ % 8) : plateN++ % 16; this.dents = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]; this.door = 0; this.doorT = 0;
      this.seats = m.seats.map((s, i) => ({ parent: this.group, x: s.x, y: s.y, z: s.z, yaw: 0, index: i, kind: m.type === 'oldboat' && i === 0 ? 'helm' : i > 0 ? (this.isBike ? 'ride' : 'passenger') : this.isBike ? 'ride' : 'drive', wheel: i === 0 && m.axisP ? { y: m.axisP[1] - s.y, z: m.axisP[2] - s.z, r: this.isBike ? 0.29 : type === 'oldboat' ? 0.34 : 0.17, tilt: this.isBike ? 0 : 0.42, ...(this.isBike ? { floor: 0.32 - s.y, feet: type === 'jetski' ? 0.5 : 0.36, ground: 0.02 - s.y } : { floor: -0.24, feet: type === 'van' ? 0.42 : 0.55 }) } : undefined }));
      this.hood = m.hood || (type === 'bus' ? [1.75, 5.72] : null); this.driftScore = 0; this.driftT = 0; this.nearCool = 0; this.near = new Map(); this.lod = 0; this.shore = 60; this.nearPool = false; this.slowT = 0; this.sleepT = 0; this.asleep = false; this.lastStep = 0; this.period = 1; this.fxT = 0; this.wakeT = 0; this.lamp = [0, 0, 0, 0]; this.scrape = 0; this.hitT = 0; this.stuckT = 0; this.prev = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0 }; this.pub = { x: 0, y: 0, z: 0, yaw: 0 };
    }
    get speed() { return Math.hypot(this.vel.x, this.vel.z); } get forwardSpeed() { return this.vel.x * Math.sin(this.yaw) + this.vel.z * Math.cos(this.yaw); }
    get yawRate() { return this.sim.w; } set yawRate(w) { this.sim.w = w; } get boost() { return this.sim.boost; } set boost(b) { this.sim.boost = clamp(b); } get boosting() { return this.sim.boosting; } get onGround() { return this.sim.onGround; } get drifting() { return this.sim.drift.on; } get driftAngle() { return Math.abs(this.sim.beta); } get steer() { return this.sim.steer; }
    get rpm() { return this.sim.rpm; } get load() { return this.sim.load; } get gear() { return this.sim.gear; } get slip() { return this.sim.slip; } get skid() { return this.sim.onGround ? this.sim.slip : 0; } get surface() { return this.sim.surface; } get airTime() { return this.sim.airT; } get sinking() { return this.sim.sinkT > 0; } get flipped() { return this.sim.flipped; } get landed() { return this.sim.landed; }
    setColor(c) { this.color = typeof c === 'number' ? c : new THREE.Color(c).getHex(); const l = hex(this.color); this.rgb = l; }
    openDoor(secs = 0.9) { if (this.model.hasDoor) this.doorT = Math.max(this.doorT, secs); }
    /** Where a person stands to use seat i (world), and the yaw they should face. */
    doorPoint(i = 0, out = new THREE.Vector3()) { const s = this.seats[i] || this.seats[0] || { x: 0, z: 0 }, side = s.x >= -0.01 ? 1 : -1, lx = side * (this.halfW + 0.55), lz = s.z + (this.isBike ? 0 : 0.1), S = Math.sin(this.yaw), C = Math.cos(this.yaw); out.set(this.pos.x + lx * C + lz * S, this.pos.y, this.pos.z - lx * S + lz * C); out.yaw = Math.atan2(-side * C, side * S); return out; }
    localToWorld(x, y, z, out) { return out.set(x, y, z).applyMatrix4(this.group.matrixWorld); }
  }
  const snapshot = (v) => { const p = v.prev, s = v.sim; p.x = s.x; p.y = s.y; p.z = s.z; p.yaw = s.yaw; p.pitch = s.pitch; p.roll = s.roll; };
  function place(v, x, z, yaw = v.yaw, y) {
    const s = v.sim; cur = v; v.shore = ctx.mapq ? ctx.mapq.coastDist(x, z) : 60; v.nearPool = true; let g = v.isBoat ? waterAt(x, z) : env.ground(x, z, y ?? 2); if (g <= SEABED) g = y ?? 0; if (y !== undefined && !v.isBoat) g = Math.max(g, y - 1.5);
    Object.assign(s, { x, y: g, z, yaw: wrapPi(yaw), w: 0, pitch: 0, roll: 0, vp: 0, vroll: 0, steer: 0, flipped: false, hop: false, sinkT: 0, inWater: false, onGround: true, airT: 0, slip: 0, boosting: false }); s.gh.fill(g); s.drift.on = s.drift.out = false; v.vel.set(0, 0, 0); snapshot(v); v.asleep = false; v.sleepT = 0; publish(v, 1); return v;
  }
  function spawn(type, o = {}) {
    if (!SPECS[type] || !TYPES.includes(type)) { console.warn('[vehicles] unknown type', type); type = 'sedan'; } const v = new Vehicle(type, o); place(v, o.x || 0, o.z || 0, o.yaw || 0, o.y); if (o.speed) v.vel.set(Math.sin(v.yaw) * o.speed, 0, Math.cos(v.yaw) * o.speed); list.push(v); return v;
  }
  function remove(v) { const i = list.indexOf(v); if (i < 0) return; list.splice(i, 1); v.removed = true; root.remove(v.group); for (const o of list) o.near.delete(v.id); }
  function nearest(x, z, r = 5, filter) { let b = null, bd = r; for (const v of list) { if (v.wrecked || v.sinking || (filter && !filter(v))) continue; const dx = x - v.pos.x, dz = z - v.pos.z, S = Math.sin(v.yaw), C = Math.cos(v.yaw), lx = Math.max(0, Math.abs(dx * C - dz * S) - v.halfW), lz = Math.max(0, Math.abs(dx * S + dz * C) - v.halfL), d = Math.hypot(lx, lz); if (d < bd) { bd = d; b = v; } } return b; }
  function repair(v) { v.health = 100; v.wrecked = false; v.sim.dead = false; for (const d of v.dents) d[3] = 0; v.dirt = 0; }
  function respray(v, color) { v.setColor(color); repair(v); v.sprayed = time; }
  /** Put a vehicle back somewhere sensible: nearest lane (or open water), upright, facing the way it was going. */
  function reset(v) {
    const m = ctx.mapq, s = v.sim; if (!m) return place(v, s.x, s.z, s.yaw);
    if (v.isBoat) { for (let r = 0; r < 90; r += 4) for (let a = 0; a < 6.28; a += 0.5) { const x = s.x + Math.cos(a) * r, z = s.z + Math.sin(a) * r; if (m.coastDist(x, z) < -(v.halfL + 2)) { place(v, x, z, v.yaw); bus.emit('vehicle:reset', { v }); return v; } } return place(v, s.x, s.z, v.yaw); }
    let x = s.x, z = s.z, yaw = s.yaw, y = s.y; const e = m.nearestEdge(x, z, (q) => !q.tunnel || s.y < 7); if (e) { const same = Math.sin(yaw) * e.dirX + Math.cos(yaw) * e.dirZ, dir = e.edge.lanesB === 0 ? 1 : e.edge.lanesF === 0 ? -1 : same >= 0 ? 1 : -1, len = m.edgeLength(e.edge); for (let k = 0; k < 8; k++) { const t = clamp((dir > 0 ? e.t : len - e.t) + (k & 1 ? -1 : 1) * Math.ceil(k / 2) * 7, 1, Math.max(1, len - 1)), p = m.lanePose(e.edge, dir, Math.max(0, m.laneCount(e.edge, dir) - 1), t); x = p.x; z = p.z; yaw = p.yaw; if (!list.some((o) => o !== v && Math.hypot(o.pos.x - x, o.pos.z - z) < o.halfL + v.halfL)) break; } y = m.heightAt(x, z, e.edge.tunnel ? 1 : undefined); }
    place(v, x, z, yaw, y); if (v.health < 25) { v.health = 25; v.wrecked = false; s.dead = false; } bus.emit('vehicle:reset', { v }); return v;
  }

  // ------------------------------------------------------------------ simulation
  function adoptExternal(v) { // somebody wrote v.pos / v.yaw directly
    const p = v.pub, s = v.sim; if (Math.abs(v.pos.x - p.x) > 1e-3 || Math.abs(v.pos.z - p.z) > 1e-3 || Math.abs(v.pos.y - p.y) > 1e-3) { s.x = v.pos.x; s.y = v.pos.y; s.z = v.pos.z; snapshot(v); v.asleep = false; } if (Math.abs(wrapPi(v.yaw - p.yaw)) > 1e-4) { s.yaw = v.yaw; v.prev.yaw = v.yaw; v.asleep = false; }
  }
  function publish(v, a) {
    const s = v.sim, p = v.prev; v.pos.set(lerp(p.x, s.x, a), lerp(p.y, s.y, a), lerp(p.z, s.z, a)); v.yaw = wrapPi(p.yaw + wrapPi(s.yaw - p.yaw) * a); v.pitch = lerp(p.pitch, s.pitch, a); v.roll = Math.abs(s.roll - p.roll) > 3 ? s.roll : lerp(p.roll, s.roll, a); const u = v.pub; u.x = v.pos.x; u.y = v.pos.y; u.z = v.pos.z; u.yaw = v.yaw;
    const ar = Math.abs(v.roll), over = v.isBike ? 0 : clamp((ar - 0.7) / 0.5), lift = over * (Math.abs(Math.sin(v.roll)) * v.halfW + (1 - Math.cos(v.roll)) * 0.5 * v.h * 0.96); const g = v.group, kn = v.kneel || 0; g.position.set(v.pos.x, v.pos.y + lift - kn * 0.05, v.pos.z); g.rotation.set(-v.pitch, v.yaw, v.roll + kn * 0.04 + (v.sway || 0)); g.updateMatrixWorld();   // buses kneel to the kerb and rock with their load
  }
  /** Keyboard and thumbs only have "a lot" or "nothing": once the wheel is let go, the last few degrees towards the direction of the road are taken care of.
   *  Never while steering, never off the road, never when pointing somewhere else on purpose (more than 14 degrees off). settings.steerAssist = false turns it off. */
  function laneAid(v, i, dt) {
    v.aidT = Math.abs(i.steer) > 0.04 ? 0 : (v.aidT || 0) + dt; const sp = v.forwardSpeed, s = v.sim, m = ctx.mapq; if (!m || v.isBoat || v.aidT < 0.1 || sp < 7 || i.handbrake || s.drift.on || s.drift.out || !s.onGround || s.surface !== 'road') return;
    const l = 4 + sp * 0.4, e = m.nearestEdge(s.x + Math.sin(s.yaw) * l, s.z + Math.cos(s.yaw) * l, (q) => !!q.tunnel === !!m.inTunnel?.(s.x, s.z, s.y) || !q.tunnel && s.y < 7); if (!e || e.dist > (e.edge.width || 8) * 0.5) return;
    const err = wrapPi(Math.atan2(e.dirX, e.dirZ) - s.yaw), d = Math.abs(err) > Math.PI / 2 ? wrapPi(err + Math.PI) : err; if (Math.abs(d) < 0.245) i.steer = clamp(-d * 1.9 - s.w * -0.12, -0.3, 0.3) * clamp((v.aidT - 0.1) * 5) * clamp((0.245 - Math.abs(d)) * 14);
  }
  function control(v, dt) {
    const I = ctx.input; if (!I || v.autopilot) return; const a = I.axis, i = v.input; i.throttle = a.throttle; i.brake = a.brake; i.steer = a.steer; i.handbrake = I.down('handbrake'); i.boost = I.down('boost'); i.hold = I.enabled === false; if (I.enabled === false && v.speed > 0.4) i.brake = v.forwardSpeed > 0.6 ? 0.6 : 0;
    if (I.enabled !== false && ctx.settings?.steerAssist !== false && I.device !== 'pad') laneAid(v, i, dt);
    const horn = I.down('horn'); if (horn && !v.horn) bus.emit('horn', { v }); v.horn = horn; if (I.pressed('lights')) v.lights = v.lights === null ? true : v.lights ? false : null; if (I.pressed('reset') && I.enabled !== false) reset(v);
    // wedged for a while with the foot down: say so once, and free it if nothing helps
    const pushing = (i.throttle > 0.5 || i.brake > 0.5) && v.speed < 0.5 && !v.wrecked && !(i.throttle > 0.5 && i.brake > 0.5) && !i.handbrake; v.stuckT = pushing ? v.stuckT + dt : 0; if (v.stuckT > 2.6 && !v.stuckTold) { v.stuckTold = true; bus.emit('toast', { text: ctx.settings?.isTouch ? '卡住了？点「复位」把车放回路上' : '卡住了？按退格键把车放回路上', icon: 'reset' }); } if (v.stuckT > 7 || v.sim.flips > 2.2) { v.stuckT = v.sim.flips = 0; reset(v); }
  }
  function schedule(v, fx0, fz0) { // physics rate by importance
    const d = Math.hypot(v.pos.x - fx0, v.pos.z - fz0), hot = v.driver === 'player' || v.hitT > 0; v.dist = d; v.lod = hot || d < 70 ? 0 : d < 170 ? 1 : 2; v.period = v.lod === 0 ? 1 : v.lod === 1 ? 2 : 4; const i = v.input;
    const idle = !v.driver && !v.siren && Math.abs(i.throttle) + Math.abs(i.brake) < 0.01 && v.speed < 0.06 && Math.abs(v.sim.w) < 0.03 && (v.sim.onGround && !v.sim.flipped) && v.sim.sinkT === 0; v.sleepT = idle ? v.sleepT + 1 : 0; if (v.sleepT > 40 && !v.isBoat) v.asleep = true; else if (!idle) v.asleep = false;
    if (ctx.mapq && (v.shoreT = (v.shoreT || 0) - 1) <= 0 && !v.asleep) { v.shoreT = v.lod ? 12 : 5; v.shore = ctx.mapq.coastDist(v.sim.x, v.sim.z); const w = ctx.MAP?.water; v.nearPool = false; if (w) for (const p of w) { const b = p._bb || (p._bb = p.poly.reduce((q, [x, z]) => [Math.min(q[0], x), Math.max(q[1], x), Math.min(q[2], z), Math.max(q[3], z)], [1e9, -1e9, 1e9, -1e9])); if (v.sim.x > b[0] - 9 && v.sim.x < b[1] + 9 && v.sim.z > b[2] - 9 && v.sim.z < b[3] + 9) { v.nearPool = true; break; } } }
  }
  function stepFar(v, h) { // beyond the fog of attention: kinematic, one ground sample
    const s = v.sim, i = s.input, sp = s.spec, S = Math.sin(s.yaw), C = Math.cos(s.yaw); let vl = s.vel.x * S + s.vel.z * C; const a = clamp(i.throttle) * Math.min(sp.launch, sp.power / Math.max(1, vl)) - clamp(i.brake) * (vl > 0.3 ? sp.brake || 4 : 2.5); vl += (a - vl * 0.06) * h; if (i.handbrake) vl -= clamp(vl, -3 * h, 3 * h); if (i.throttle < 0.02 && i.brake < 0.02 && Math.abs(vl) < 0.4) vl = 0; vl = clamp(vl, -4, sp.vmax);
    s.steer += clamp(i.steer - s.steer, -6 * h, 6 * h); const lat = 7, w = sp.isBoat ? s.steer * sp.turn * clamp(vl / 7) : clamp(vl * Math.tan(s.steer * Math.min(sp.lock, Math.atan(sp.wb * lat / Math.max(1, vl * vl)) + 0.05)) / sp.wb, -2, 2); s.w = -w; s.yaw = wrapPi(s.yaw - w * h); s.vel.x = Math.sin(s.yaw) * vl; s.vel.z = Math.cos(s.yaw) * vl; s.vel.y = 0; s.x += s.vel.x * h; s.z += s.vel.z * h; const y = sp.isBoat ? waterAt(s.x, s.z) : env.ground(s.x, s.z, s.y + 1); if (y > SEABED) s.y = y; s.gh.fill(s.y); s.onGround = true; s.slip = 0; s.beta = 0; s.spinF += vl / (sp.wheelR || 1) * h; s.spin = s.spinF; s.pitch *= 0.9; s.roll *= 0.9; s.rpm = 0.3 + 0.5 * Math.abs(vl) / sp.vmax; s.drift.on = s.drift.out = false;
  }
  /** A number went bad (never seen in play, but one NaN would poison everything it touches): back to the last good pose. */
  function unbreak(v) { const p = v.prev, ok = Number.isFinite(p.x + p.z + p.yaw); place(v, ok ? p.x : ctx.focus?.x || 0, ok ? p.z : ctx.focus?.z || 0, ok ? p.yaw : 0); }
  function physics(dt) {
    env.wet = ctx.weather?.wet || 0; const f = ctx.drones?.flying?.pos || ctx.player?.vehicle?.pos || ctx.player?.pos || ctx.focus || { x: 0, z: 0 };
    for (const v of list) { adoptExternal(v); schedule(v, f.x, f.z); if (v.driver === 'player') control(v, dt); v.sim.isPlayer = v.driver === 'player'; if (v.period === 1 && v.lastPeriod !== 1) v.lastStep = tick; v.lastPeriod = v.period; }
    acc += dt; let n = 0; while (acc >= H && n < MAX_TICKS) {
      acc -= H; tick++; n++;
      for (const v of list) { if (v.asleep || (tick + v.id) % v.period) continue; cur = v; snapshot(v); v.lastStep = tick; if (v.lod === 2 && !v.sim.flipped && v.sim.sinkT === 0) stepFar(v, H * v.period); else simStep(v.sim, H * v.period, env); const s = v.sim; if (!(s.x + s.y + s.z + s.yaw - (s.x + s.y + s.z + s.yaw) === 0)) unbreak(v); }
      for (let a = 0; a < list.length; a++) { const A = list[a]; if (A.lod === 2) continue; for (let b = a + 1; b < list.length; b++) { const B = list[b]; if ((A.asleep && B.asleep) || A.isBoat !== B.isBoat && (A.sim.sinkT === 0 && B.sim.sinkT === 0)) continue; const R = A.spec.radius + B.spec.radius, dx = A.sim.x - B.sim.x; if (dx > R || dx < -R) continue; const dz = A.sim.z - B.sim.z; if (dz > R || dz < -R || A.noCollide || B.noCollide) continue; if (collidePair(A.sim, B.sim, env, A.driver === 'player' ? TUNE.playerShove : 1, B.driver === 'player' ? TUNE.playerShove : 1)) { A.asleep = B.asleep = false; A.sleepT = B.sleepT = 0; A.touchT = B.touchT = time; } } }
    }
    if (n >= MAX_TICKS) acc = 0; for (const v of list) if (!v.asleep || v.pub.x !== v.pos.x) publish(v, clamp(((tick - v.lastStep) * H + acc) / (H * v.period)));
  }

  // ------------------------------------------------------------------ scoring, damage, doors, effects
  function endDrift(v, spoiled) { if (v.driftScore > 40 && !spoiled) bus.emit('drift', { score: Math.round(v.driftScore), time: v.driftT, v }); v.driftScore = 0; v.driftT = 0; v.driftOff = 0; }
  function playerScore(v, dt) {
    const s = v.sim, sp = v.speed; if (s.drift.on) { v.driftOff = 0; v.driftT += dt; v.driftScore += sp * Math.abs(s.beta) * 9 * dt; } else if (v.driftScore > 0) { v.driftOff = (v.driftOff || 0) + dt; if (v.driftOff > 0.7) endDrift(v, false); }
    v.nearCool -= dt; if (sp < 11 || !s.onGround && !v.isBoat) return; const S = Math.sin(v.yaw), C = Math.cos(v.yaw);
    for (const o of list) { if (o === v || o.isBoat !== v.isBoat) continue; const dx = o.pos.x - v.pos.x, dz = o.pos.z - v.pos.z; if (dx * dx + dz * dz > 120) { if (v.near.size) v.near.delete(o.id); continue; } const lz = dx * S + dz * C, lx = dx * C - dz * S, c = Math.abs(Math.cos(o.yaw - v.yaw)), q = Math.sqrt(1 - c * c), hw = o.halfW * c + o.halfL * q, hl = o.halfL * c + o.halfW * q, gap = Math.abs(lx) - hw - v.halfW, along = Math.abs(lz) < hl + v.halfL, rel = Math.hypot(v.vel.x - o.vel.x, v.vel.z - o.vel.z);
      let st = v.near.get(o.id); if (!st) v.near.set(o.id, st = { g: 9, t: 0, done: -9 }); if (along && gap < 1.15 && rel > 9) { st.g = Math.min(st.g, Math.max(0, gap)); st.rel = rel; st.t = time; } else if (st.t && time - st.t < 0.5 && !along && time - st.done > 3 && v.nearCool <= 0 && !(o.touchT > time - 1)) { st.done = time; st.t = 0; s.boost = Math.min(1, s.boost + TUNE.boostNear * (1.4 - st.g * 0.5)); bus.emit('near:miss', { dist: st.g, speed: st.rel, v, other: o }); st.g = 9; } }
  }
  function perVehicle(v, dt) {
    const s = v.sim; v.hitT = Math.max(0, v.hitT - dt); v.scrape = Math.max(0, v.scrape - dt * 5); v.door += ((v.doorT > 0 ? 1 : 0) - v.door) * (1 - Math.exp(-(v.model.doorRate || (v.doorT > 0 ? 9 : 12)) * dt)); v.doorT = Math.max(0, v.doorT - dt); if (v.driver === 'player') playerScore(v, dt);
    if (s.sinkT > 0) { if (s.sinkT > 1.4 && !v.sunk) { v.sunk = true; v.health = 0; v.wrecked = true; s.dead = true; const p = ctx.player; bus.emit('vehicle:sink', { v }); if (p?.vehicle === v) (p.eject || p.unseat || p.forceExit || p.exitVehicle || p.exit)?.call(p, { instant: true, water: true }); if (v.driver === 'player' && p?.vehicle !== v) v.driver = null; } if (s.sinkT > 6.2 && v.driver !== 'player') { remove(v); return; } }
    // lamps
    const night = ctx.sun?.night || 0, dark = night > 0.3 || (ctx.weather?.rain || 0) > 0.3 || (v.lod === 0 && ctx.sky?.covered?.(v.pos.x, v.pos.y, v.pos.z)), used = v.driver || v.lights === true, on = v.lights === false || v.wrecked ? 0 : (v.lights === true || (dark && used)) ? 1 : 0, L = v.lamp; L[0] += (on - L[0]) * Math.min(1, dt * 10); const br = (v.input.brake > 0.05 && v.forwardSpeed > -0.5) || (v.input.handbrake && v.driver), tail = br && used ? 1 : on ? 0.32 : 0; L[1] += (tail - L[1]) * Math.min(1, dt * 22);
    const blink = (time * 1.45 + v.id * 0.13) % 1 < 0.5; let ind = v.indicator; if (!ind && v.driver === 'player' && v.speed < 9 && Math.abs(v.input.steer) > 0.85 && s.onGround) ind = Math.sign(v.input.steer); L[2] = !blink || v.wrecked ? 0 : ind === 2 ? 3 : ind < 0 ? 1 : ind > 0 ? 2 : 0; L[3] = v.siren ? 2 : v.driver && v.input.brake > 0.05 && v.forwardSpeed < -0.3 ? -1 : 0;
    if (v.lod < 2 && v.dist < 130 && !v.asleep) effects(v, dt);
  }
  function wheelWorld(v, i, out) { const w = v.model.wheels[i]; if (!w) return null; return out.set(w.p[0], 0, w.p[2]).applyMatrix4(v.group.matrixWorld); }
  function effects(v, dt) {
    const s = v.sim, sp = v.speed, vx = v.vel.x, vz = v.vel.z; if (v.isBoat) { v.wakeT -= dt; if (v.wakeT <= 0 && sp > 1.5 && s.onGround) { v.wakeT = 0.1; const k = clamp(sp / 22) * (v.halfW / 1.1); ctx.water?.wake?.(v.pos.x - Math.sin(v.yaw) * v.halfL * 0.9, v.pos.z - Math.cos(v.yaw) * v.halfL * 0.9, k); if (sp > 7) for (const q of [1, -1]) { const lx = q * v.halfW * 0.9; fx.puff('spray', v.pos.x + lx * Math.cos(v.yaw) + Math.sin(v.yaw) * 0.6, v.pos.y + 0.1, v.pos.z - lx * Math.sin(v.yaw) + Math.cos(v.yaw) * 0.6, vx * 0.5 + q * Math.cos(v.yaw) * 5, vz * 0.5 - q * Math.sin(v.yaw) * 5, 1.4); } } return; }
    const soft = s.surface === 'grass' || s.surface === 'sand' || s.surface === 'forest', wet = ctx.weather?.wet || 0; v.fxT -= dt;
    if (s.onGround && (s.slip > 0.28 || s.wheelspin > 0.4) && v.model.wheels.length && (sp > 1.5 || s.wheelspin > 0.4)) {
      const all = v.input.brake > 0.9 && !s.drift.on, n = v.model.wheels.length; if (!soft) for (let i = all ? 0 : n > 2 ? 2 : 1; i < Math.min(n, 4); i++) { const p = wheelWorld(v, i, tmpV); if (p) ctx.ground?.skid?.(p.x, p.z, sp > 1 ? Math.atan2(vx, vz) : v.yaw, v.model.wheels[i].w, clamp(s.slip * 0.8) * (1 - wet * 0.6), v.pos.y + 0.3); }
      if (v.fxT <= 0) { v.fxT = v.driver === 'player' ? 0.028 : 0.07; const i = (n > 2 ? 2 : 1) + (n > 2 && Math.random() < 0.5 ? 1 : 0), p = wheelWorld(v, i, tmpV); if (p) fx.puff(soft ? 'dust' : wet > 0.5 ? 'spray' : 'tyre', p.x, p.y, p.z, vx, vz, clamp(s.slip * 1.1)); }
    } else if (v.fxT <= 0 && s.onGround && sp > 9 && v.model.wheels.length && (soft || wet > 0.35)) { v.fxT = 0.06; const p = wheelWorld(v, 2 + (Math.random() < 0.5 ? 1 : 0), tmpV) || wheelWorld(v, 1, tmpV); if (p) fx.puff(soft ? 'dust' : 'spray', p.x, p.y, p.z, vx * 0.6, vz * 0.6, clamp(sp / 25) * (soft ? 0.7 : wet)); }
    if (v.health < TUNE.smokeAt) { v.engT = (v.engT || 0) - dt; if (v.engT <= 0) { v.engT = lerp(0.07, 0.24, v.health / TUNE.smokeAt); v.localToWorld(0, v.h * 0.6, v.halfL * 0.72, tmpV); const k = 1 - v.health / TUNE.smokeAt; fx.puff('engine', tmpV.x, tmpV.y, tmpV.z, vx, vz, k); if (v.health < TUNE.fireAt && !v.sinking) for (let i = 0; i < 3; i++) fx.flame(tmpV.x + (Math.random() - 0.5) * 0.4, tmpV.y, tmpV.z + (Math.random() - 0.5) * 0.4, vx * 0.6, vz * 0.6, false); } }
    if (s.boosting && !v.isBike) for (const q of [1, -1]) { v.localToWorld(q * v.halfW * 0.5, 0.3, -v.halfL - 0.05, tmpV); fx.flame(tmpV.x, tmpV.y, tmpV.z, vx * 0.75, vz * 0.75, true); } else if (s.boosting) { v.localToWorld(-0.12, 0.3, -v.halfL, tmpV); fx.flame(tmpV.x, tmpV.y, tmpV.z, vx * 0.8, vz * 0.8, true); }
  }

  // ------------------------------------------------------------------ drawing
  const ATTR = { aPaint: 4, aFx: 4, aLamp: 4, aDent0: 4, aDent1: 4, aDent2: 4 }, pools = {}, meshes = [];
  function pool(key, make, cap, { dents = true, shadow = true, order = 0 } = {}) {
    if (pools[key]) return pools[key]; const [g, m] = make(), mesh = new THREE.InstancedMesh(g, m, cap); mesh.name = 'car:' + key; mesh.count = 0; mesh.frustumCulled = false; mesh.castShadow = shadow; mesh.receiveShadow = true; mesh.renderOrder = order; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); const A = {}; for (const k in ATTR) { if (!dents && k.startsWith('aDent')) continue; A[k] = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, A[k]); }
    root.add(mesh); const p = pools[key] = { mesh, A, cap, n: 0 }; meshes.push(p); return p;
  }
  function bodyPools(type) {
    let t = pools['T' + type]; if (t) return t; const m = buildModel(type), d = { hinge: m.hinge, axisP: m.axisP, axisD: m.axisD, axisK: m.axisK, bus: !!m.bus };
    t = pools['T' + type] = { body: pool(type, () => [m.body.finish(THREE), mats.body(d)], 10), glass: m.glass && m.glass.tris ? pool(type + ':g', () => [m.glass.finish(THREE), mats.glass(d)], 10, { shadow: false, order: 3 }) : null, low: pool(type + ':l', () => [m.low.finish(THREE), mats.body(d)], 48, { shadow: !['low', 'medium'].includes(Q().name) }) }; t.win = m.win ? pool(type + ':w', () => [m.win.finish(THREE), mats.body(d)], 10, { shadow: false }) : null; t.inside = m.inside ? pool(type + ':i', () => [m.inside.finish(THREE), mats.body(d)], 4, { shadow: false }) : null; t.far = m.far ? pool(type + ':f', () => [m.far.finish(THREE), mats.body(d)], 48, { shadow: false }) : t.low; return t;   // distant cars keep their contact shadow card
  }
  const wheelPool = (kind) => pool('w:' + kind, () => [buildWheel(kind).finish(THREE), mats.plain()], 40, { dents: false }), wheelLow = () => pool('w:low', () => [buildWheel('alloy', 1).finish(THREE), mats.plain()], 260, { dents: false, shadow: false }), driverPool = () => pool('driver', () => [buildDriver().finish(THREE), mats.plain()], 40, { dents: false, shadow: false });
  const put4 = (a, i, x, y, z, w) => { const o = i * 4, b = a.array; b[o] = x; b[o + 1] = y; b[o + 2] = z; b[o + 3] = w; };
  function add(p, v, M, lamp = v.lamp) { if (!p || p.n >= p.cap) return false; const i = p.n++, A = p.A, c = v.rgb; p.mesh.setMatrixAt(i, M); put4(A.aPaint, i, c[0], c[1], c[2], v.dirt); put4(A.aFx, i, v.door, v.isBike ? -v.sim.delta : v.sim.steer, v.plate, v.livery ?? 6); put4(A.aLamp, i, lamp[0], lamp[1], lamp[2], lamp[3]); if (A.aDent0) for (let k = 0; k < 3; k++) { const d = v.dents[k]; put4(A['aDent' + k], i, d[0], d[1], d[2], d[3]); } return true; }
  const order = []; let camV = new THREE.Vector3();
  function draw() {
    for (const p of meshes) p.n = 0; fx.begin(); const cam = ctx.camera, q = Q().name, r0 = q === 'low' ? 14 : q === 'medium' ? 36 : 55, far = Math.min(Q().viewDist || 900, 700); cam.updateMatrixWorld(); frustum.setFromProjectionMatrix(tmpM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); camV.setFromMatrixPosition(cam.matrixWorld); const night = ctx.sun?.night || 0;
    order.length = 0; for (const v of list) { v.camD = v.group.position.distanceTo(camV); order.push(v); } order.sort((a, b) => a.camD - b.camD); let near = 0; const farAt = q === 'low' ? 34 : q === 'medium' ? 70 : 130, nearMax = q === 'low' ? 1 : q === 'medium' ? 6 : 10;
    for (const v of order) {
      if (!v.group.visible) continue; const big = v.halfL > 5 ? 2 : 1; if (v.camD > far * big) continue; sphere.center.copy(v.group.position); sphere.center.y += v.h * 0.5; sphere.radius = v.halfL + v.h + (v.camD < 60 ? 9 : 2); if (!frustum.intersectsSphere(sphere)) { v.onScreen = false; continue; } v.onScreen = true;
      const M = v.group.matrixWorld, T = v.drawSelf ? null : bodyPools(v.type), hi = (v.camD < r0 * big && near < nearMax) || v.driver === 'player'; if (v.drawSelf) v.drawSelf(M); else { const room = T.inside && (v.showInside || v.driver === 'player' || v.camD < 17);   // a bus cabin is furnished only when someone can look in
      v.insideOn = !!room; if (hi && add(T.body, v, M)) { near++; if (T.inside && !room) add(T.win, v, M); else add(T.glass, v, M); if (room) add(T.inside, v, M); } else add(v.camD > farAt * big ? T.far : T.low, v, M); }
      const S = v.sim, m = v.model, W = m.wheels; if (!v.drawSelf) for (let i = 0; i < W.length; i++) { const w = W[i], c = S.comp[w.steer ? (w.p[0] > 0 ? 0 : 1) : (w.p[0] > 0 ? 2 : 3)] * (v.isBike ? 0.3 : 1), a = v.lod ? 0 : clamp(c, -0.11, 0.09) + (S.onGround ? 0 : -0.05); tmpE.set(0, (w.steer ? -S.delta : 0) + (w.p[0] < 0 ? Math.PI : 0), 0); tmpQ.setFromEuler(tmpE); const sp = w.steer ? S.spinF : S.spin; tmpV.set(w.p[0], w.p[1] + a, w.p[2]); tmpS.set(w.w, w.r, w.r); tmpM2.compose(tmpV, tmpQ, tmpS); tmpM.makeRotationX(w.p[0] < 0 ? -sp : sp); tmpM2.multiply(tmpM); tmpM.multiplyMatrices(M, tmpM2); add(hi ? wheelPool(m.wheelKind) : wheelLow(), v, tmpM); }
      if (v.driver === 'ai' && !v.hasCharacter && m.seats.length && v.camD < (q === 'high' || q === 'ultra' ? 90 : 38)) { const s = m.seats[0]; tmpM2.makeTranslation(s.x, s.y, s.z); tmpM.multiplyMatrices(M, tmpM2); const c = v.rgb; v.rgb = DRIVER_RGB[v.id % DRIVER_RGB.length]; add(driverPool(), v, tmpM); v.rgb = c; }
      if (!v.isBoat && !S.sinkT && v.camD < 220) { const gy = Math.max(S.gh[0], S.gh[2]), hgt = v.pos.y - gy; if (hgt < 2.5 && gy > -1) { const k = 1 + hgt * 0.25; tmpE.set(-Math.atan2((S.gh[0] + S.gh[1] - S.gh[2] - S.gh[3]) / 2, v.spec.wb), v.yaw, 0); tmpQ.setFromEuler(tmpE); tmpV.set(v.pos.x, (S.gh[0] + S.gh[1] + S.gh[2] + S.gh[3]) / 4 + 0.025, v.pos.z); tmpS.set(v.halfW * 1.22 * k, 1, v.halfL * 1.1 * k); tmpM.compose(tmpV, tmpQ, tmpS); fx.blob(tmpM); } }
      lampFx(v, M, night);
    }
    for (const p of meshes) { const m = p.mesh; m.count = p.n; m.visible = p.n > 0; if (!p.n) continue; m.instanceMatrix.needsUpdate = true; for (const k in p.A) p.A[k].needsUpdate = true;   /* whole buffers: they are tiny */ }
  }
  const DRIVER_RGB = [0x8a3b32, 0x35506b, 0xd8d4c8, 0x4c6b4f, 0x222428].map(hex);
  function lampFx(v, M, night) {
    const L = v.lamp, m = v.model.lamps; if (v.camD > 420) return; const a = 0.35 + 0.65 * night, z = v.halfL; tmpV.setFromMatrixColumn(M, 2); const cx = camV.x - v.pos.x, cz = camV.z - v.pos.z, d = Math.hypot(cx, cz) || 1, face = (tmpV.x * cx + tmpV.z * cz) / d, grow = 1 + v.camD * 0.006, sides = v.isBike && !v.isBoat ? 1 : 2;
    for (let k = 0; k < sides; k++) { const q = sides === 1 ? 0 : k ? -1 : 1; if (L[0] > 0.05 && m.head && face > -0.1) { v.localToWorld(m.head[0] * q, m.head[1], z - 0.02, tmpV); fx.halo(tmpV.x, tmpV.y, tmpV.z, 0.62 * grow, 1.6, 1.35, 1.05, L[0] * a * clamp(face * 1.3 + 0.1) * 0.8); } if (L[1] > 0.1 && m.tail && face < 0.1) { v.localToWorld(m.tail[0] * q, m.tail[1], -z - 0.02, tmpV); fx.halo(tmpV.x, tmpV.y, tmpV.z, 0.4 * grow, 1.6, 0.05, 0.03, L[1] * a * clamp(-face * 1.3 + 0.1) * 0.75); } }
    if (v.siren && v.type === 'patrol') { const p = carUniforms.uTimeC.value * 2.3 % 1 > 0.5; v.localToWorld(p ? 0.34 : -0.34, 1.62, -0.05, tmpV); fx.halo(tmpV.x, tmpV.y, tmpV.z, 1.5 * grow, p ? 0.05 : 1.7, p ? 1.2 : 0.8, p ? 1.7 : 0.08, 0.5 + 0.5 * night); }
    if (night > 0.1 && L[0] > 0.3 && v.camD < 130 && m.head && !v.isBoat) { v.localToWorld(0, m.head[1], z, tmpV); const w = v.isBike ? 0.35 : 1; tmpE.set(-v.pitch, v.yaw, 0); tmpQ.setFromEuler(tmpE); tmpS.set(w * 1.1, 1, 9); tmpM.compose(tmpV, tmpQ, tmpS); fx.beam(tmpM); }
  }

  // ------------------------------------------------------------------ juice: hit-stop and rumble for the player's own car
  let stopT = 0, stopLen = 0, stopSet = 1, buzzT = 0;
  function impact(dv) { if (!(dv > 0)) return; ctx.input?.rumble?.(clamp(dv / 13, 0.2, 1), clamp(dv / 20, 0.1, 0.8), 90 + Math.min(260, dv * 14)); if (dv > 8 && stopT <= 0 && ctx.settings?.hitStop !== false && ctx.clock && ctx.clock.scale === 1) { stopT = stopLen = clamp(0.05 + (dv - 8) * 0.007, 0.05, 0.14) + 0.1; stopSet = 1; } }
  /** Real-time clock: nearly freezes for 50-140 ms, then eases back over 100 ms. Backs off at once when somebody else (a cutscene, a mission) takes the clock. */
  function hitStop(raw) { if (stopT <= 0) return; if (ctx.clock.scale !== stopSet) { stopT = 0; return; } stopT -= raw; stopSet = stopT <= 0 ? 1 : stopT > 0.1 ? 0.12 : lerp(1, 0.12, stopT / 0.1); ctx.clock.scale = stopSet; }
  function buzz(raw) { const v = ctx.player?.vehicle, s = v?.sim; if (!s || (buzzT -= raw) > 0) return; buzzT = 0.1; const rough = s.onGround && !v.isBoat && s.surface !== 'road' ? clamp(v.speed / 60, 0, 0.25) : 0, w = Math.max(s.drift.on ? 0.28 : 0, s.boosting ? 0.32 : 0, rough, v.scrape * 0.5); if (w > 0.05) ctx.input?.rumble?.(s.boosting ? 0.14 : 0, w, 110); }

  // ------------------------------------------------------------------ public API
  // Build the usual models one per frame after boot, so the first bus or patrol car never causes a hitch.
  const warm = ['sedan', 'taxi', 'van', 'hatch', 'suv', 'taxi_ev', 'mpv', 'bus', 'busdd', 'ebike', 'patrol', 'truck', 'scooter', 'sport', 'minitruck', 'roadster', 'speedboat', 'jetski', 'dessert', 'oldboat', 'ferry']; let warmT = 0;
  const offs = [bus.on?.('vehicle:enter', ({ v } = {}) => v?.openDoor?.(0.55)), bus.on?.('vehicle:exit', ({ v } = {}) => { v?.openDoor?.(0.8); if (v && v.model) { const i = v.input; i.throttle = i.brake = i.steer = 0; i.handbrake = i.boost = false; v.autopilot = false; endDrift(v, true); } })];
  const api = {
    types: TYPES, specs: SPECS, list, spawn, remove, nearest, respray, repair, reset, place, fx, TUNE,
    get(id) { return list.find((v) => v.id === id) || null; }, get stats() { return { pools: meshes.filter((p) => p.n).length, drawn: meshes.reduce((a, p) => a + p.n, 0) }; },
    /** Damage from outside (missions). */ damage: hurt, crash,
    update(dt) {
      if (dt > 0) { time += dt; physics(dt); for (let i = list.length - 1; i >= 0; i--) perVehicle(list[i], dt); } carUniforms.uTimeC.value = time; carUniforms.uNightC.value = ctx.sun?.night || 0; carUniforms.uWetC.value = ctx.weather?.wet || 0;
      if (warm.length && (warmT += 1) > 20 && warmT % 3 === 0) bodyPools(warm.shift());
    },
    /** Called by the camera after it has moved, so culling and halos match the frame that is drawn. */
    present(dt) { draw(); fx.end(dt); this.presented = ctx.clock?.frame; },
    dispose() { offs.forEach((f) => f?.()); scene.remove(root); scene.remove(fx.root); },
  };
  // free-camera stills have no camera rig to call present()
  const up0 = api.update.bind(api); api.update = (dt, raw = dt) => { hitStop(raw); buzz(raw); up0(dt); if (!ctx.cam || ctx.state?.freeCam) api.present(dt); };
  if (globalThis.document && !ctx.flags?.has?.('lazycars')) for (const t of ['sedan', 'taxi', 'van']) bodyPools(warm.splice(warm.indexOf(t), 1)[0]);
  return api;
}
