// 湾区巡防: heat → stars, chase units with roles, last-known-position search, roadblocks, a drone, and Captain 老陈 on the loudspeaker.
//
// Public API: level 0..5, heat, enabled, muted (no new crimes), seen, searching, search {x,z,r}, evade 0..1, bust 0..1,
//   units [{pos,yaw,role,cone:{range,half},alert,v}] (cone data for the minimap), add(heat), set(level), clear(), crime(kind,x,z,heat), dispose()
// Listens: crime {kind,x,z,heat,v} (from player / peds / missions), vehicle:crash, prop:break, vehicle:enter.
// Emits: wanted {level,prev}, wanted:busted {title,sub,fine}, wanted:escaped {level,time}, wanted:warn {kind}, subtitle, money, crime (judged:true).
import { clamp, wrapPi, makeRng } from '../core/util.js';
import { hold } from '../actors/traffic_driver.js';
import { LINES, LECTURES } from './wanted_lines.js';
import { createBarriers, createDrone } from './wanted_gear.js';

const STAR = [0, 10, 24, 42, 66, 94];                                            // heat needed for each star
/** Everything that decides how hard each star is. lane = what 老陈 allows his crews in lanes and tunnels: the one rule that a player can learn and use. */
export const LEVELS = [null,
  { units: 1, speed: 20, skill: 0.6, every: 9, ram: 0, err: 0.5, evade: 9, r: 75, fine: 80, bustN: 1, bustT: 4, eye: 60, lane: 8 },
  { units: 2, speed: 20, skill: 0.62, every: 8, ram: 0.25, err: 0.5, evade: 11, r: 95, fine: 150, bustN: 1, bustT: 4, eye: 62, lane: 8.5 },
  { units: 3, speed: 22, skill: 0.72, every: 8, ram: 0.4, err: 0.42, evade: 11, r: 110, fine: 300, bustN: 2, bustT: 5.4, eye: 62, lane: 8.5, tip: 17, block: 32 },
  { units: 6, speed: 31, skill: 0.84, every: 5, ram: 0.9, err: 0.3, evade: 21, r: 150, fine: 500, bustN: 2, bustT: 3.4, eye: 70, lane: 12, tip: 9, block: 23, drone: [30, 24, 26] },
  { units: 7, speed: 34, skill: 0.9, every: 4.5, ram: 1, err: 0.24, evade: 27, r: 175, fine: 800, bustN: 2, bustT: 3, eye: 76, lane: 18, tip: 6, block: 17, drone: [38, 18, 31] },
];
const CONE = { range: 72, half: 1.2 }, CLOSE = 20, DARK = 0.5, CORNERS = 0.48, CALM = 18;                               // what a crew notices ahead / all round
const d2 = (a, x, z) => (a.x - x) ** 2 + (a.z - z) ** 2;

export function createWanted(ctx) {
  const { bus } = ctx, rng = (ctx.rng || makeRng)(1 + Math.floor((ctx.rand?.() ?? 0.4) * 1e9)), units = [], blocks = [], barriers = createBarriers(ctx), drone = createDrone(ctx), last = { x: 0, z: 0, y: 0, vx: 0, vz: 0 }, search = { x: 0, z: 0, r: 0 }, used = new Map();
  let level = 0, heat = 0, seen = false, unseenT = 0, evadeT = 0, knownT = 0, spawnT = 0, roleT = 0, blockT = 12, bustT = 0, talkT = 0, chaseT = 0, senseT = 0, droneT = 6, busy = false, plazaT = 0, smash = 0, warned = 0, disguise = 0, carCrimeT = 0, pats = [], reports = [], t = 0;
  const T = () => ctx.traffic, P = () => ctx.player, car = () => P()?.vehicle || null, pos = () => car()?.pos || P()?.pos || ctx.focus, vel = () => car()?.vel || P()?.vel || { x: 0, y: 0, z: 0 }, speed = () => { const v = vel(); return Math.hypot(v.x, v.z); };
  const cap = () => { const L = LEVELS[level], q = ctx.quality?.name; return Math.max(1, L.units - (q === 'low' ? (level > 3 ? 2 : 0) : q === 'medium' && level > 4 ? 1 : 0)); };
  const tunnelAt = (p) => !!ctx.mapq?.inTunnel?.(p.x, p.z) && (p.y ?? 0) < 7;

  const NARROW = 7.2, narrow = (p) => { const n = ctx.mapq?.nearestEdge?.(p.x, p.z); return !!n?.edge && n.edge.width <= NARROW && n.dist < 7; };
  // ------------------------------------------------------------------ 老陈
  function talk(kind, { force = false, gap = 8 } = {}) {
    if (!force && talkT > 0) return false; if (ctx.state?.mode === 'cutscene' || (ctx.missions?.speaking && !force)) return false; const L = LINES[kind]; if (!L) return false;
    let u = used.get(kind); if (!u || u.length >= L.length) used.set(kind, u = u ? [u[u.length - 1]] : []); const free = L.map((_, i) => i).filter((i) => !u.includes(i)), i = rng.pick(free.length ? free : [0]); u.push(i);
    talkT = gap + rng() * 3; bus.emit('subtitle', { who: '老陈', text: L[i], dur: 1.8 + L[i].length * 0.09, radio: true }); return true;
  }

  // ------------------------------------------------------------------ heat and stars
  function setLevel(n) { n = clamp(Math.round(n), 0, 5); if (n === level) return; if (n === 1 && !level && api.favor) { api.favor = false; heat = 0; talk('favor', { force: true }); return; } const prev = level; level = n; api.level = n; if (n > prev && prev === 0) { met = false; chaseT = 0; spawnT = 0; blockT = 10; bustT = 0; } bus.emit('wanted', { level, prev }); if (n > prev) talk(n, { force: true, gap: 7 }); }
  // from three stars on, scrapes during the chase count for less, so it does not snowball
  function add(h, known = 0) { if (!api.enabled || busy || h <= 0) return; if (level > 2) h *= 0.4; heat = Math.min(110, heat + h); let n = level; while (n < 5 && heat >= STAR[n + 1]) n++; if (n > level) { note(3 + n); setLevel(n); } if (known) note(known); }
  /** Dispatch knows where you are for a few seconds. */
  function note(secs) { knownT = Math.max(knownT, secs); evadeT = 0; const p = pos(), v = vel(); last.x = p.x; last.z = p.z; last.y = p.y || 0; last.vx = v.x; last.vz = v.z; }
  function set(n) { n = clamp(Math.round(n || 0), 0, 5); if (!n) return clear(); if (!api.enabled) return; heat = STAR[n] + 3; evadeT = 0; disguise = 0; note(6 + n * 1.5); setLevel(n); }
  function clear(silent = true) { const was = level; heat = 0; seen = api.seen = false; evadeT = bustT = knownT = 0; disguise = 0; search.r = 0; api.searching = false; api.evade = api.bust = 0; reports.length = 0; smash = 0; for (const u of [...units]) standDown(u); for (const b of blocks) b.done = true; drone.recall(); setLevel(0); if (!silent && was) bus.emit('wanted:escaped', { level: was, time: chaseT }); }
  /** Judge a crime. Heat scale: ~10 is worth one star from nothing. */
  function crime(kind, x, z, h) { if (!api.enabled || api.muted || busy) return; bus.emit('crime', { kind, x, z, heat: h, judged: true }); add(h); }
  /** Does any crew see this spot right now? (idle ambient patrols count) */
  function witnessed(x, z) { for (const v of pats) if (d2(v.pos, x, z) < 3600 && clearLine(v.pos, { x, z, y: v.pos.y })) return true; return false; }
  function bystanders(x, z, r = 22) { let n = 0; for (const p of ctx.peds?.list || []) if (p.pos && !p.npc && d2(p.pos, x, z) < r * r) n++; return n; }
  function report(kind, x, z, h, after) { reports.push({ kind, x, z, h, t: after }); }

  const recent = new Map(), pushHit = (k, win) => { const l = (recent.get(k) || []).filter((q) => t - q < win); l.push(t); recent.set(k, l); return l.length; };
  const offs = [
    bus.on('crime', (e) => {
      if (!e || e.judged || api.muted || !api.enabled || busy) return; const { x, z } = e;
      if (e.kind === 'ped') { const n = pushHit('ped', 25), cop = witnessed(x, z); if (n === 1 && !cop && level === 0) { warned++; bus.emit('wanted:warn', { kind: 'ped' }); add(4); } else crime('ped', x, z, cop ? 11 : 7); }
      else if (e.kind === 'borrow') { if (e.v?.mission || e.v?.owned) return; if (e.v?.type === 'patrol') return crime('borrow', x, z, 26); if (witnessed(x, z)) crime('borrow', x, z, 11); else if (bystanders(x, z) >= 2 && rng.chance(0.4)) report('borrow', x, z, 10.5, 5 + rng() * 4); else add(2); }
      else crime(e.kind || 'other', x, z, (e.heat || 1) * 5);
    }),
    bus.on('vehicle:crash', ({ v, other, impulse, x, z }) => {
      const me = car(); if (!me || v !== me || !other?.type || busy || !api.enabled || api.muted) return;
      const cop = other.type === 'patrol'; if (cop) {
        const u = units.find((q) => q.v === other); if (u) u.hitT = 1; if (u && u.ramT > 0) return;                    // they rammed us: not our fault
        const n = pushHit('cop', 12); if (level > 0) { if (impulse > 4 && t - carCrimeT > 3) { carCrimeT = t; crime('patrol', x, z, 3); talk('ram'); } }
        else if (impulse > 7) crime('patrol', x, z, 14); else if (n >= 3) crime('patrol', x, z, 11); else if (impulse > 1.2) { talk('bump', { gap: 5 }); add(2); bus.emit('wanted:warn', { kind: 'bump' }); }
      } else if (impulse > 5.5) { const n = pushHit('car', 20); if (n > 2) crime('crash', x, z, Math.min(5, 1.5 + n * 0.5)); else add(1.2); }
    }),
    bus.on('prop:break', ({ patrol, sim }) => { if (!car() || patrol || (sim && car().sim && sim !== car().sim) || api.muted || !api.enabled) return; smash += 1; if (smash > 14) { smash -= 5; crime('smash', pos().x, pos().z, level ? 1.5 : 4); if (level < 2) talk('hot'); } }),
    bus.on('vehicle:enter', ({ v }) => { if (level > 0 && !seen && unseenT > 0.5 && knownT <= 0) { disguise = Math.max(disguise, 1); evadeT += LEVELS[level].evade * 0.7; talk('swap', { gap: 5 }); } if (v?.type === 'patrol') { const u = units.find((q) => q.v === v); if (u) dropUnit(u, false); } }),
  ];

  // ------------------------------------------------------------------ senses
  const wall = (o) => !o.breakable && o.tag !== 'prop' && o.tag !== 'railing' && (o.h ?? 0) + (o.y0 ?? 0) > 1.7;
  function clearLine(a, b) { if (ctx.metro?.under) return false; if (tunnelAt(a) !== tunnelAt(b)) return Math.sqrt(d2(a, b.x, b.z)) < 26; const ya = (a.y || 0) + 1.3; return !ctx.colliders?.ray?.(a.x, a.z, b.x, b.z, ya, (b.y || 0) + 1.1, wall); }
  function sense() {
    if (ctx.state?.transit?.hidden) { knownT = Math.min(knownT, 0); return false; }                                   // gone into the crowd of a bus or a train
    if (ctx.metro?.under) { for (const u of units) u.sees = u.tracking = false; drone.seen = false; return !!ctx.metro.eyes; }   // only the officer who ran down after you
    const p = pos(), dark = tunnelAt(p) ? DARK : level < 5 && narrow(p) ? CORNERS : 1, hidden = (disguise > 0 && speed() < CALM ? 0.42 : 1) * dark, foot = car() ? 1 : 0.8; let any = false;
    for (const u of units) { u.sees = false; if (u.stunT > 0 || !u.v) continue; const D = Math.sqrt(d2(u.pos, p.x, p.z)), rel = Math.abs(wrapPi(Math.atan2(p.x - u.pos.x, p.z - u.pos.z) - u.yaw)), R = (rel < u.cone.half ? u.cone.range : CLOSE) * hidden * foot * (u.tracking ? 1.25 : 1); u.tracking = u.sees = D < R && clearLine(u.pos, p); if (u.sees) any = true; }
    if (drone.active && drone.battery > 0) { drone.seen = !tunnelAt(p) && Math.sqrt(d2(drone.pos, p.x, p.z)) < drone.cone.range * hidden && ctx.mapq?.surfaceAt?.(p.x, p.z, p.y) !== 'forest'; any ||= drone.seen; } else drone.seen = false;
    for (const b of blocks) if (!b.done && !any && d2(b, p.x, p.z) < 1600 * hidden) any = true; return any;
  }

  // ------------------------------------------------------------------ units
  class Unit {
    constructor(v, role) { this.v = v; this.role = role; this.kind = 'car'; this.cone = { ...CONE, range: LEVELS[level]?.eye || CONE.range }; this.alert = true; this.sees = this.tracking = false; this.handle = null; this.stunT = 0; this.errT = 4 + rng() * 8; this.badT = 0; this.ramT = 0; this.hitT = 0; this.farT = 0; this.side = rng.chance(0.5) ? 1 : -1; this.goal = null; this.goalT = 0; this.waitT = 0; this.age = 0; }
    get pos() { return this.v.pos; } get yaw() { return this.v.yaw; } get x() { return this.v.pos.x; } get z() { return this.v.pos.z; }
  }
  function enlist(v, role) { v.siren = !v.isBoat; v.lights = true; v.persistent = true; v.noScore = true; const u = new Unit(v, role), L = LEVELS[level]; u.handle = T().drive(v, null, { mode: 'chase', speed: L.speed, skill: L.skill, stop: false, boost: false, water: v.isBoat }); units.push(u); return u; }
  function standDown(u) { const i = units.indexOf(u); if (i >= 0) units.splice(i, 1); const v = u.v; if (v.removed) return; v.siren = false; v.persistent = false; v.lights = null; T()?.stopDriving?.(v); if (v.driver !== 'ai') return; if (v.isBoat || !T()?.release?.(v)) ctx.vehicles.remove(v); }
  function dropUnit(u, remove = true) { const i = units.indexOf(u); if (i >= 0) units.splice(i, 1); T()?.stopDriving?.(u.v); u.v.persistent = false; if (remove && !u.v.removed) ctx.vehicles.remove(u.v); }
  /** Bring in a crew from out of sight, on a real lane, pointing roughly at the action. */
  function dispatch() {
    const p = pos(), me = car(), tr = T(); if (!tr || !ctx.vehicles) return false;
    if (me?.isBoat) { if (units.filter((u) => u.v.isBoat).length >= Math.ceil(level / 2)) return false; for (let k = 0; k < 24; k++) { const a = rng() * 6.28, r = 95 + rng() * 60, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (ctx.mapq.coastDist(x, z) > -12) continue; const v = ctx.vehicles.spawn('speedboat', { x, z, yaw: a + Math.PI, driver: 'ai', color: 0x1c9a96 }); if (!v) return false; enlist(v, 'boat'); talk('boat'); return true; } return false; }
    // an ambient patrol nearby answers first
    for (const v of pats) if (!units.some((u) => u.v === v) && v.driver === 'ai' && !v.mission && d2(v.pos, p.x, p.z) < 160 * 160) { enlist(v, 'pursuer'); return true; }
    const c = seen || knownT > 0 ? p : search.r ? search : last, vv = vel(), sp = Math.hypot(vv.x, vv.z); let best = null, bs = -1e9;
    for (let k = 0; k < 36; k++) { const s = rng.pick(tr.graph.laneSegs); if (s.len < 14 || s.link.edge.hill) continue; const q = tr.graph.segAt(s, rng.range(5, s.len - 5), {}), D = Math.sqrt(d2(q, c.x, c.z)); if (D < (level < 3 ? 48 : 75) || D > (level < 3 ? 150 : 190) || d2(q, p.x, p.z) < (level < 3 ? 2200 : 4225) || (d2(q, p.x, p.z) < 280 * 280 && tr.visible(q.x, q.z))) continue; const dx = c.x - q.x, dz = c.z - q.z, face = (dx * q.fx + dz * q.fz) / D, ahead = sp > 5 ? -(dx * vv.x + dz * vv.z) / (D * sp) : 0, sc = face * 1.5 + ahead * (level > 2 ? 0.5 : 0.9) - D / (level > 2 ? 120 : 45) + rng() * 0.6; if (sc > bs && !(ctx.vehicles.list || []).some((o) => d2(o.pos, q.x, q.z) < 90)) { bs = sc; best = { ...q, tunnel: s.link.tunnel }; } }
    if (!best) return false; const v = ctx.vehicles.spawn('patrol', { x: best.x, z: best.z, y: best.tunnel ? 0.5 : undefined, yaw: Math.atan2(best.fx, best.fz), driver: 'ai', speed: 9 }); if (!v) return false; enlist(v, 'pursuer'); return true;
  }

  /** Walk the lane graph ahead of the player: the likeliest road after `dist` metres. */
  function ahead(dist, side = 0) {
    const g = T()?.graph; if (!g) return null; const p = pos(), v = vel(), sp = Math.hypot(v.x, v.z), yaw = sp > 3 ? Math.atan2(v.x, v.z) : car()?.yaw ?? P()?.yaw ?? 0, n = g.nearestLane(p.x, p.z, yaw, 30); if (!n) return null; let seg = n.seg, s = n.s + dist, guard = 0;
    while (s > seg.len && guard++ < 14) { s -= seg.len; const k = seg.kind === 'conn' ? seg.to : (side ? seg.next.find((q) => q.turn === (side > 0 ? 'right' : 'left')) : null) || seg.next.find((q) => q.turn === 'straight') || [...seg.next].sort((a, b) => b.link.rank - a.link.rank)[0]; if (!k) return null; seg = k; }
    if (seg.kind !== 'lane') { seg = seg.to; s = Math.min(8, seg.len / 2); } const q = g.segAt(seg, clamp(s, 2, seg.len - 2), {}); q.seg = seg; q.s = s; return q;
  }
  function assignRoles() {
    const p = pos(), list = units.filter((u) => !u.v.isBoat).sort((a, b) => d2(a.pos, p.x, p.z) - d2(b.pos, p.x, p.z)); const hunters = level >= 4 ? 3 : level >= 3 ? 2 : level;
    list.forEach((u, i) => { const r = i < hunters ? 'pursuer' : (i - hunters) % 3 === 1 ? 'blocker' : 'flanker'; if (r !== u.role) { u.role = r; u.goal = null; u.goalT = 0; u.waitT = 0; } });
  }

  function think(u, dt) {
    const v = u.v, L = LEVELS[level], h = u.handle; if (!h) return; const p = pos(), pv = vel(), sp = speed(), D = Math.sqrt(d2(v.pos, p.x, p.z)), known = seen || knownT > 0; u.age += dt; u.ramT = Math.max(0, u.ramT - dt); u.hitT = Math.max(0, u.hitT - dt); v.horn = false;
    if (h.done) { u.handle = T().drive(v, null, { mode: 'chase', speed: L.speed, skill: L.skill, stop: false, water: v.isBoat }); return; }
    if (!v.isBoat && (u.limT = (u.limT ?? rng() * 0.4) - dt) < 0) { u.limT = 0.4; u.limit = tunnelAt(v.pos) || narrow(v.pos); }
    const fresh = L.speed * (level < 3 ? clamp(1.25 - chaseT / 180, 0.68, 1) : level < 4 ? clamp(1.22 - chaseT / 130, 0.62, 1) : 1), top = u.limit ? Math.min(fresh, L.lane) : fresh; h.opts.speed = top;           // small calls lose heart after a minute; in lanes and tunnels everybody keeps to 老陈's limit
    // believable mistakes: too hot into a corner, or a beat of hesitation after a knock
    if (u.stunT > 0) { u.stunT -= dt; hold(v.input); return false; } if (v.lastCrash && u.lastCrash !== v.lastCrash) { u.lastCrash = v.lastCrash; if (v.hitT > 0 && rng.chance(0.35)) u.stunT = 0.5 + rng() * (1.6 - level * 0.2); }
    u.errT -= dt; if (u.badT > 0) { u.badT -= dt; h.speedMul = 1.45; } else { h.speedMul = 1; if (u.errT < 0) { u.errT = 6 + rng() * 9; if (rng.chance(L.err)) u.badT = 1.4 + rng(); } }
    if (!known) { // search: drive to where we last saw them, then comb the circle
      u.goalT -= dt; if (!u.goal || u.goalT < 0 || d2(v.pos, u.goal.x, u.goal.z) < 144) { const first = !u.goal && units.indexOf(u) < 2, a = rng() * 6.28, r = first ? 0 : Math.sqrt(rng()) * search.r * 0.95, q = T().graph.nearestLane(search.x + Math.sin(a) * r, search.z + Math.cos(a) * r, undefined, 60); u.goal = v.isBoat || !q ? { x: search.x + Math.sin(a) * r, z: search.z + Math.cos(a) * r } : { x: q.x, z: q.z }; u.goalT = 14; }
      h.opts.speed = Math.min(top, 12 + level * 1.8); h.setGoal(u.goal.x, u.goal.z, {}); return;
    }
    u.goalT -= dt; const line = D < 48 && (u.sees || clearLine(v.pos, p)), yaw = sp > 2 ? Math.atan2(pv.x, pv.z) : car()?.yaw ?? 0, fx = Math.sin(yaw), fz = Math.cos(yaw);
    if (v.isBoat) { h.setGoal(p.x - fx * 5, p.z - fz * 5, { vx: pv.x, vz: pv.z, direct: true, speed: D < 16 ? sp + 3 : L.speed }); return; }
    if (u.role === 'flanker' || u.role === 'blocker') {
      if (!u.goal || u.goalT < 0) { const q = ahead(clamp(sp * (u.role === 'blocker' ? 7 : 5), 70, 190), u.role === 'flanker' ? u.side : 0); u.goalT = 3.2; u.goal = q; }
      const g = u.goal; if (g && D > 26) { const near = d2(v.pos, g.x, g.z) < 180; if (u.role === 'blocker' && near && u.waitT < 7) { u.waitT += dt; u.goalT = 1; const across = Math.abs(wrapPi(v.yaw - Math.atan2(g.fx, g.fz) - Math.PI / 2)); if (v.speed > 2 && across > 0.5) h.setGoal(g.x - g.fz * 6, g.z + g.fx * 6, { direct: true, speed: 6 }); else { hold(v.input); return false; } return; } h.setGoal(g.x, g.z, { vx: 0, vz: 0 }); return; }
    }
    // pursuit: stay a car length or two behind, or lean on the rear corner
    const slow = sp < 4, behind = { x: p.x - fx * 7.5, z: p.z - fz * 7.5 }, rx = -fz, rz = fx;
    if (!line) { h.setGoal(p.x, p.z, { vx: pv.x, vz: pv.z }); return; }
    if (slow) { // box in: everybody takes a place round the car
      const i = units.indexOf(u), a = yaw + [Math.PI, 0.15, -0.9, 0.9, 2.2, -2.2, 1.6][i % 7], R = 6.2, gx = p.x + Math.sin(a) * R, gz = p.z + Math.cos(a) * R, g = Math.sqrt(d2(v.pos, gx, gz)); if (g < 3.2 || D < 5.2) { hold(v.input); return false; } h.setGoal(gx, gz, { direct: true, speed: Math.min(11, 2.5 + g * 0.8), stop: true }); return;
    }
    if (D < 17 && L.ram && u.ramT <= 0 && !u.cool && sp > 7 && rng.chance(L.ram * dt * 0.55)) { u.ramT = 1.7; u.cool = 5; } u.cool = Math.max(0, (u.cool || 0) - dt);
    h.ram = u.ramT > 0 ? car() : null; if (u.ramT > 0) h.setGoal(p.x - fx * 1.7 + rx * u.side * 0.9, p.z - fz * 1.7 + rz * u.side * 0.9, { vx: pv.x, vz: pv.z, direct: true, speed: Math.min(L.speed + 3, sp + 2 + L.ram * 3) });
    else h.setGoal(behind.x + rx * u.side * (units.indexOf(u) % 2 ? 2.4 : 0), behind.z + rz * u.side * (units.indexOf(u) % 2 ? 2.4 : 0), { vx: pv.x, vz: pv.z, direct: true, speed: D < 12 ? Math.max(3, Math.min(top, sp - 0.6)) : top });
  }

  // ------------------------------------------------------------------ roadblocks: two cars, a row of water barriers, and always one gap
  function roadblock() {
    let q = null; for (const d of [clamp(speed() * 6.5, 125, 210), 165, 205, 245]) { const c = ahead(d); if (c && !c.seg.link.tunnel && !c.seg.link.edge.hill && c.seg.link.rank >= 2 && ![[0, 0], [c.seg.link.half + 3, 0], [-c.seg.link.half - 3, 0]].some(([o]) => T().visible(c.x - c.fz * o, c.z + c.fx * o))) { q = c; break; } } if (!q) return false;      // it stands round a corner, never pops up in view
     const l = q.seg.link, off = q.seg.off, rx = -q.fz, rz = q.fx, cx = q.x - rx * off, cz = q.z - rz * off; T().clearAround(cx, cz, 16);
    if ((ctx.vehicles.list || []).some((o) => d2(o.pos, cx, cz) < 170)) return false; const W = l.half, gapAt = rng.range(-W * 0.55, W * 0.55), gap = 2.7, b = { x: cx, z: cz, cars: [], bars: [], t: 0, done: false, met: false }, yaw = Math.atan2(q.fx, q.fz), y = ctx.mapq?.heightAt?.(cx, cz) ?? 0;
    for (const s of [-1, 1]) { const o = s * (W - 2.1); if (Math.abs(o - gapAt) < gap + 2.3) continue; const v = ctx.vehicles.spawn('patrol', { x: cx + rx * o + q.fx * 5, z: cz + rz * o + q.fz * 5, yaw: yaw + s * (Math.PI / 2 - 0.35), driver: 'ai' }); if (v) { v.siren = v.lights = true; v.persistent = true; hold(v.input); b.cars.push(v); } }
    for (let o = -W + 0.8; o <= W - 0.7; o += 1.62) if (Math.abs(o - gapAt) > gap) { const w = barriers.add(cx + rx * o, cz + rz * o, yaw, y + 1); if (w) b.bars.push(w); } blocks.push(b); talk('block', { gap: 6 }); return true;
  }
  function tidyBlocks(dt) {
    const p = pos(); for (let i = blocks.length - 1; i >= 0; i--) { const b = blocks[i], D = Math.sqrt(d2(b, p.x, p.z)); b.t += dt; if (D < 24) b.met = true; if ((b.met && D > 45) || b.t > 40) b.done = true; if (b.done && ((D > 70 && !T().visible(b.x, b.z)) || D > 240)) { for (const w of b.bars) barriers.remove(w); for (const v of b.cars) { if (v.removed || v.driver === 'player') continue; v.persistent = false; ctx.vehicles.remove(v); } blocks.splice(i, 1); continue; } for (const v of b.cars) if (v.driver === 'ai') hold(v.input); }
  }

  // ------------------------------------------------------------------ busted
  async function busted() {
    if (busy) return; busy = true; const L = LEVELS[level], lv = level, v = car(), money = ctx.state?.money || 0, fine = Math.min(L.fine, Math.round(money * 0.25)), [title, body] = rng.pick(LECTURES), sub = fine > 0 ? `${body} 罚款 ¥${fine}。` : `${body} 老陈看了看你的钱包，摆摆手：算了。`, inMission = !!(ctx.missions?.active && !ctx.missions.active.gig && ctx.missions.active.kind !== 'gig');
    bus.emit('wanted:busted', { level: lv, title, sub, fine }); if (fine > 0 && ctx.state) { ctx.state.money = money - fine; bus.emit('money', { delta: -fine, total: ctx.state.money, why: '巡防罚款' }); }
    if (v) hold(v.input);
    try {
      if (!inMission) { // the mission runner has its own instant retry from the checkpoint
        await ctx.ui?.fade?.(1, 0.5); const p = pos(), g = T()?.graph; for (const u of [...units]) dropUnit(u); let q = null; if (g && !v?.isBoat) for (let k = 0; k < 60 && !q; k++) { const a = rng() * 6.28, r = 45 + k * 1.5, n = g.nearestLane(p.x + Math.sin(a) * r, p.z + Math.cos(a) * r, undefined, 40, (s) => !s.link.tunnel && !s.link.edge.hill); if (n && n.s > 6 && n.s < n.seg.len - 6 && !(ctx.vehicles?.list || []).some((o) => o !== v && d2(o.pos, n.x, n.z) < 60)) q = n; }
        if (q) { const o = Math.max(0, (q.seg.kerb ?? 1.6) - 1.3), x = q.x - q.fz * o, z = q.z + q.fx * o, yaw = Math.atan2(q.fx, q.fz); if (v) { ctx.vehicles.place?.(v, x, z, yaw); } else P()?.teleport?.(q.x - q.fz * (q.seg.kerb + 1.6), q.z + q.fx * (q.seg.kerb + 1.6), yaw); } await ctx.ui?.fade?.(0, 0.6);
      }
    } finally { if (v) { if (ctx.vehicles?.repair) ctx.vehicles.repair(v); v.health = 100; v.input.hold = v.input.handbrake = false; } busy = false; clear(true); immune = 5; }
  }
  let immune = 0;

  // ------------------------------------------------------------------ frame
  function update(dt) {
    if (dt <= 0) return; t += dt; talkT -= dt; immune -= dt; barriers.update(dt); smash = Math.max(0, smash - dt * 0.7); if (busy) return; if (!api.enabled) { if (level) clear(); tidyBlocks(dt); drone.update(dt, last, 26); return; }
    senseT -= dt; const tick = senseT <= 0; if (tick) { senseT = 0.18; pats = (ctx.vehicles?.list || []).filter((v) => v.type === 'patrol' && v.driver === 'ai'); }
    for (let i = reports.length - 1; i >= 0; i--) { const r = reports[i]; if ((r.t -= dt) > 0) continue; reports.splice(i, 1); if (immune <= 0) crime(r.kind, r.x, r.z, r.h); }
    plaza(dt); tidyBlocks(dt); api.heat = heat; api.units = units;
    if (!level) { heat = Math.max(0, heat - dt * 0.55); if (drone.active) drone.update(dt, last, 26); return; }
    if (ctx.state?.mode === 'cutscene') { for (const u of units) hold(u.v.input); return; }
    const L = LEVELS[level], p = pos(); chaseT += dt; disguise = Math.max(0, disguise - dt * 0.02);
    if (tick) { const was = seen; seen = api.seen = sense(); if (seen) { disguise = 0; if (!was && unseenT > 4) talk('sight', { gap: 6 }); } if (was && !seen) lostSay = 1.6; }
    if (seen) { unseenT = 0; evadeT = Math.max(0, evadeT - dt * 3); note(0); api.searching = false; } else unseenT += dt;
    if (seen) met = true; else if (!met && chaseT < 26 && !tunnelAt(p)) knownT = Math.max(knownT, 0.3);          // nobody is "lost" before a crew has laid eyes on you
    knownT -= dt; if (knownT > 0 && !seen) { const v = vel(); last.x = p.x; last.z = p.z; last.y = p.y || 0; last.vx = v.x; last.vz = v.z; }
    if (!seen && knownT <= 0 && unseenT > 0.8) {
      if (!api.searching) { api.searching = true; tipT = 9; search.x = last.x + last.vx * 1.5; search.z = last.z + last.vz * 1.5; search.r = 45; for (const u of units) { u.goal = null; u.role = 'searcher'; } }
      search.r = Math.min(L.r, search.r + dt * 9); if ((lostSay -= dt) < 0 && lostSay > -90) { lostSay = -99; talk(tunnelAt(p) ? 'tunnel' : 'lost', { gap: 6 }); }
      // from three stars on, people phone in what they see, unless you are sitting still or underground
      if (level > 2 && (tipT -= dt) < 0) { tipT = L.tip * (0.75 + rng() * 0.5); if (!tunnelAt(p) && !ctx.metro?.under && speed() > 4 && !disguise) { const a = rng() * 6.28, q = rng() * 45, v = vel(); search.x = p.x + v.x * 2.5 + Math.sin(a) * q; search.z = p.z + v.z * 2.5 + Math.cos(a) * q; search.r = Math.min(search.r, 75); for (const u of units) u.goal = null; talk('tip'); } }
      const out = d2(search, p.x, p.z) > search.r * search.r, still = speed() < 2, k = (out ? 1.4 : 1) * (tunnelAt(p) ? 1.6 : still ? 1.25 : 1) * (1 + disguise * 0.5); evadeT += dt * k; if (evadeT >= L.evade) { talk('escape', { force: true }); clear(false); return; }
    } else { search.r = 0; }
    api.evade = clamp(evadeT / L.evade); if (car()?.sprayed && car().sprayed !== sprayed) { sprayed = car().sprayed; if (!seen) { talk('swap', { force: true }); clear(false); return; } }
    // manpower
    spawnT -= dt; for (const u of [...units]) { const v = u.v; if (v.removed || v.driver !== 'ai') { units.splice(units.indexOf(u), 1); continue; } const D = Math.sqrt(d2(v.pos, p.x, p.z)); u.farT = D > 200 || v.wrecked || v.sinking || (v.isBoat !== !!car()?.isBoat && D > 60) ? u.farT + dt : 0; if (u.farT > 4 && !T().visible(v.pos.x, v.pos.z)) dropUnit(u); }
    if (units.length < cap() && spawnT <= 0) spawnT = dispatch() ? (units.length < Math.ceil(cap() / 2) ? 1.6 : L.every) : 0.6;
    roleT -= dt; if (roleT <= 0 && !api.searching) { roleT = 2.5; assignRoles(); }
    for (const u of units) { const run = think(u, dt); if (u.handle) u.handle.paused = run === false; }
    // hardware
    if (L.block && !ctx.metro?.under && !api.searching && !car()?.isBoat && (blockT -= dt) < 0) blockT = speed() > 6 && blocks.length < 2 && roadblock() ? L.block * (0.8 + rng() * 0.5) : 2;
    if (L.drone) { droneT -= dt; if (!ctx.metro?.under && !drone.active && droneT < 0) { const a = rng() * 6.28; drone.launch(p.x + Math.sin(a) * 110, p.z + Math.cos(a) * 110, L.drone[0]); droneT = L.drone[0] + L.drone[1]; talk('drone'); drone.low = false; } if (drone.active && drone.battery < 0 && !drone.low) { drone.low = true; talk('battery', { gap: 5 }); } } else if (drone.active) drone.recall();
    const aim = seen || knownT > 0 ? p : { x: search.x + Math.sin(t * 0.5) * search.r * 0.6, y: 0, z: search.z + Math.cos(t * 0.37) * search.r * 0.6 }; drone.update(dt, aim, L.drone?.[2] ?? 24);
    // busted: boxed in and slow for three or four seconds: time enough to find reverse
    const close = units.reduce((n, u) => n + (!u.v.wrecked && d2(u.pos, p.x, p.z) < 81 && Math.abs(u.pos.y - (p.y || 0)) < 3), 0), slow = speed() < (car() ? 2.4 : 2), need = Math.min(L.bustN, cap());
    bustT = clamp(bustT + (slow && close >= need && !P()?.swimming ? /enter|exit/.test(P()?.state) ? 0 : dt : -dt * 1.6), 0, L.bustT); api.bust = bustT / L.bustT; if (bustT >= L.bustT && immune <= 0 && chaseT > 9) { busted(); return; }
    // chatter
    if (talkT <= 0) talk(api.searching ? 'search' : car()?.isBoat ? 'boat' : !car() ? 'foot' : tunnelAt(p) && rng.chance(0.6) ? 'tunnel' : level < 5 && rng.chance(0.6) && narrow(p) ? 'alley' : level, { gap: api.searching ? 10 : 9 - level * 0.5 });
  }
  let lostSay = -99, sprayed = 0, tipT = 6, met = false;
  function plaza(dt) {
    const v = car(); if (!v || v.isBoat || v.mission || api.muted || !ctx.mapq?.areaAt || (ctx.clock?.frame ?? 0) % 6) return; dt *= 6; const on = speed() > 6 && ctx.mapq.surfaceAt(v.pos.x, v.pos.z, v.pos.y) === 'plaza' && ctx.mapq.areaAt(v.pos.x, v.pos.z)?.kind === 'plaza';
    plazaT = clamp(plazaT + (on ? dt : -dt * 0.5), 0, 12); if (on && plazaT > 2.5) { if (!level && talkT <= 0 && plazaT < 4) talk('plaza'); add(level ? dt * 0.35 : dt * (witnessed(v.pos.x, v.pos.z) ? 3.4 : bystanders(v.pos.x, v.pos.z) ? 1.9 : 0.8)); }
  }

  /** The spray shop pulls its shutter down behind you, unless a crew is close enough to watch it happen. */
  const watched = (r = 34) => units.some((u) => !u.v.wrecked && u.sees && d2(u.pos, pos().x, pos().z) < r * r) || drone.active && drone.seen;
  const api = { watched, level: 0, heat: 0, enabled: true, muted: false, favor: false,          // favor: 老陈 owes you one; the next first star is waved away
    seen: false, searching: false, search, last, units, drone, barriers, blocks, evade: 0, bust: 0, add, set, clear, crime, busted, update, get stars() { return level; }, get busy() { return busy; }, get state() { return !level ? 'none' : api.searching ? 'search' : 'chase'; },
    dispose() { offs.forEach((f) => f()); clear(); barriers.dispose(); drone.dispose(); } };
  return api;
}
