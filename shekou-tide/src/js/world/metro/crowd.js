// METRO people: commuters who really take the train, staff, a busker, a dance crew now and then, and the officer who runs after you.
// They exist only while the player is below ground; the street crowd is switched off meanwhile, so the total stays the same.
import * as THREE from 'three';
import { clamp, dampAngle, wrapPi, makeRng } from '../../core/util.js';
import { IG, P, S, surf, material, BLOBS, U } from './geo.js';
import * as M from './plan.js';
import { laneX, LANES } from './station.js';
const { YC, YP, HX, HZ, GATE_Z, BANK0, RUN_P, TX, DOOR_Z, BELT } = M, ROLES = ['office', 'office', 'office', 'youth', 'youth', 'student', 'tourist', 'parent', 'grandparent', 'expat', 'worker', 'jogger'];
const TALK = ['刚走一班？没事，坐下一班。', '这站的墙我看了十年，还是像船。', '手机还剩百分之三，长话短说。', '早高峰？这不算，这叫热身。', '别挤别挤，后面还有一班。', '你说下一站还是下下站来着？', '坐过站了。对面坐回去呗，又不加钱。', '闸机比我家门还认识我。'];

export function createCrowd(ctx, host) {
  const Q = { low: [9, 7], medium: [15, 13], high: [24, 20], ultra: [32, 26] }[ctx.quality.name] || [24, 20], rng = makeRng(((ctx.rand?.() ?? 0.4) * 1e9) | 0 || 3), agents = [], v = new THREE.Vector3(); let hall = null, spawnT = 0, talkT = 4, id = 1;
  const make = (role, seed, outfit) => ctx.characters.make({ role, seed: seed ?? 1 + Math.floor(rng() * 9e5), outfit });
  class Agent {
    constructor(role, x, z, y, yaw, o = {}) { this.id = id++; this.role = role; this.char = make(role, o.seed, o.outfit); this.pos = new THREE.Vector3(x, y, z); this.yaw = yaw ?? 0; this.path = []; this.speed = 0; this.base = { grandparent: 0.95, office: 1.55, jogger: 1.8, tourist: 1.15 }[role] ?? 1.35; this.name = o.name || null; this.fixed = !!o.fixed; this.tr = null; this.npc = true; this.barkAt = -9; if (o.anim) { this.anim = o.anim; this.char.setAnim(o.anim, 0); } if (o.prop) this.char.setProp(o.prop); this.place(); agents.push(this); }
    get bubbleY() { return this.char.bubbleY; }
    place() { this.char.group.position.copy(this.pos); this.char.group.rotation.set(0, this.yaw, 0); }
    say(text, dur) { const d = dur ?? Math.min(3.8, 1.4 + text.length * 0.13); this.barkAt = host.T; this.char.say(Math.min(d, 0.6 + text.length * 0.12)); ctx.bus.emit('ped:bark', { ped: this, text, who: this.name, dur: d }); }
    die() { if (this.dead) return; this.dead = true; const i = agents.indexOf(this); if (i >= 0) agents.splice(i, 1); this.char.dispose(); }
    idle(anim) { this.anim = anim || null; this.char.setAnim(anim || 'idle', 0); }
    /** seat or stand inside a train: s = {x, z, yaw, sit} in the train's own space */
    aboard(tr, s) { this.tr = tr; this.spot = s; s.who = this; tr.group.add(this.char.group); this.path.length = 0; this.settle(); }
    settle() { const s = this.spot, g = this.char.group; g.position.set(s.x, 0, s.z); g.rotation.set(0, s.yaw, 0); if (s.sit) { this.char.anim.st.seatH = 0.43; this.char.setAnim('sit', 0); if (rng() < 0.55) this.char.setProp('phone'); else this.char.setProp(null); } else { this.char.setAnim('idle', 0); this.char.setProp(null); this.char.setOverlay(s.strap ? 'strap' : null); if (!s.strap && rng() < 0.6) this.char.setProp('phone'); } }
    /** back onto the platform */
    ashore(x, z) { if (this.spot) this.spot.who = null; this.spot = null; this.tr = null; ctx.scene.add(this.char.group); this.char.setOverlay(null); this.char.setLean(0, 0); this.pos.set(x, YP, z); this.char.setAnim('idle', 0); }
  }
  // ---- the ways through a hall ----------------------------------------------------------------------------------------------------------------
  const exits = (h) => M.exitsOf(h.id), wob = () => (rng() - 0.5) * 0.5, doorIn = (h, e) => [e.D.x - e.D.nx * 1.6 + wob(), e.D.z - e.D.nz * 1.6 + wob()];
  const endOf = (h, e) => e.D.nx === 0 ? Math.sign(e.D.z - h.z) : Math.sign(e.D.z - h.z), side0 = () => rng() < 0.5 ? -1 : 1;
  function ways(h, e) { // from inside a passage to the platform foot; reversed for people going out
    const k = endOf(h, e), i = Math.floor(rng() * LANES), s = side0(), far = e.path.length > 2 ? e.path[e.path.length - 2] : e.path[0], t = Math.min(1, 7 / Math.hypot(far[0] - e.D.x, far[1] - e.D.z)), p0 = [e.D.x + (far[0] - e.D.x) * t, e.D.z + (far[1] - e.D.z) * t], lx = h.x + laneX(h, i);
    return { k, i, pts: [p0, doorIn(h, e), [lx, h.z + k * 17.2], [lx, h.z + k * 12.9], [h.x + s * 3.4, h.z + k * 9.4], [h.x + s * 3.4, h.z + k * 2.0]], top: (dn) => [h.x + (dn ? -1.36 : 1.36) * k, h.z + k * 1.7], foot: (dn) => [h.x + (dn ? -1.36 : 1.36) * k, h.z + k * (BANK0 + RUN_P + 1.4)] };
  }
  const queueAt = (h, s, zd, n) => [h.x + s * (4.15 - Math.floor(n / 2) * 0.75), h.z + zd + (n % 2 ? 1 : -1) * 1.05];
  function inbound(h, start = 0) { const ex = exits(h); if (!ex.length) return null; const e = rng.pick(ex), w = ways(h, e), p = w.pts.slice(start), f = p.shift(), a = new Agent(rng.pick(ROLES), f[0], f[1], YC, 0); a.path = [...p, w.top(true), w.foot(true)]; a.then = () => toQueue(a, h); a.gate = start < 3 ? w.k : 0; return a; }
  function toQueue(a, h) { const s = side0(), d = nearDoor(rng() < 0.65 && host.hallOf(ctx.player.pos) === h ? ctx.player.pos.z - h.z + (rng() - 0.5) * 16 : (rng() - 0.5) * 44), took = new Set(agents.filter((q) => q.queue && q.queue.s === s && q.queue.d === d).map((q) => q.queue.n)); let n = 0; while (took.has(n)) n++; if (n > 4) return a.idle(); a.queue = { h, s, d, n }; const q = queueAt(h, s, d, n); a.path = [[h.x + s * 3.1, clamp(a.pos.z, h.z - 27, h.z + 27)], [h.x + s * 3.1, q[1]], q]; a.then = () => { a.face = s > 0 ? Math.PI / 2 : -Math.PI / 2; a.idle(); if (rng() < 0.6) a.char.setProp('phone'); }; }
  const nearDoor = (z) => M.doorZs.reduce((b, d) => Math.abs(d - z) < Math.abs(b - z) ? d : b, 99);
  function outbound(a, h) { const w = ways(h, rng.pick(exits(h))), s = Math.sign(a.pos.x - h.x) || 1; a.queue = null; a.face = undefined; a.path = [[h.x + s * 3.1, a.pos.z + wob()], [h.x + s * 3.1, h.z + w.k * 15.2], w.foot(false), w.top(false), ...w.pts.slice(1).reverse(), w.pts[0]]; a.then = () => a.die(); }

  // ---- people of one station ---------------------------------------------------------------------------------------------------------------------
  const guitar = (() => { const g = new IG(), w = surf('#b8763a', 0, 0.6), d = surf('#3a2416', 0, 0.4); g.cyl(0, 0, 0, 0.17, 0.09, w, 18, { cap: true }); g.cyl(0, 0, 0.22, 0.13, 0.09, w, 18, { cap: true }); g.box(0, 0, 0.12, 0.2, 0.088, 0.2, w); g.cyl(0, 0.091, 0.11, 0.045, 0.002, d, 14, { cap: true }); g.box(0, 0.075, 0.62, 0.05, 0.028, 0.62, d); g.box(0, 0.07, 0.98, 0.075, 0.025, 0.14, w); g.box(0, 0.095, -0.03, 0.09, 0.012, 0.025, d); const m = new THREE.Mesh(g.build(), material(null)); m.layers.set(host.LAYER); return m; })(), hat = (() => { const g = new IG(), c = surf('#2a2a30', 0, 0.2); g.cyl(0, 0.0, 0, 0.21, 0.012, c, 18, { cap: true }); g.cyl(0, 0.0, 0, 0.12, 0.11, c, 18); for (let i = 0; i < 7; i++) g.cyl((i % 3 - 1) * 0.05, 0.03 + i * 0.004, (i % 2 - 0.5) * 0.07, 0.022, 0.006, surf('#e0b84a', P.steel, 0.8), 10, { cap: true }); const m = new THREE.Mesh(g.build(), material(null)); m.layers.set(host.LAYER); return m; })(); void S;
  const staff = {};
  function populate(h, warm = true, keep) {
    clear(keep); hall = h; const K = Q[0], sx = h.strip, bx = -sx * (HX - 1.35); staff.auntie = new Agent('vendor', h.x + bx, h.z + GATE_Z + 0.25, YC, Math.PI, { fixed: true, anim: 'idle', name: '站务阿姨', seed: 11 }); staff.guard = new Agent('valet', h.x - sx * 8.0, h.z + 19.1, YC, Math.PI, { fixed: true, name: '安检员', seed: 5 });
    if (K > 12) new Agent('valet', h.x - sx * 8.0, h.z - 19.1, YC, 0, { fixed: true, name: '安检员', seed: 8 }); const b = staff.busker = new Agent('youth', h.x + sx * 7.6, h.z + 27.6, YC, sx < 0 ? 2.4 : -2.4, { fixed: true, name: '卖唱的阿凯', seed: 77, outfit: { variant: 0 } }); b.char.setOverlay('guitar'); b.char.group.add(guitar); guitar.position.set(-0.13, 0.97, 0.15); { const n = new THREE.Vector3(0, 0.16, 1).normalize(), l = new THREE.Vector3(0.88, 0.44, 0); l.addScaledVector(n, -l.dot(n)).normalize(); guitar.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(n, l), n, l)); } host.root.add(hat); hat.position.set(b.pos.x + Math.sin(b.yaw) * 1.0, YC, b.pos.z + Math.cos(b.yaw) * 1.0); hat.rotation.x = 0;
    for (let i = 0; i < (K > 12 ? 3 : 1); i++) { const a = b.yaw + (i - 1) * 0.55, r = 2.6 + (i % 2) * 0.4; new Agent(rng.pick(['tourist', 'student', 'grandparent']), b.pos.x + Math.sin(a) * r, b.pos.z + Math.cos(a) * r, YC, a + Math.PI, { fixed: true, anim: i === 1 ? 'clap' : 'listen' }); }
    for (let i = 0; i < 2; i++) { const k = i ? -1 : 1, a = new Agent(rng.pick(ROLES), h.x - sx * (3.4 + Math.floor(rng() * 4) * 1.02), h.z + k * (HZ - 1.15), YC, k > 0 ? 0 : Math.PI, { fixed: true, prop: rng() < 0.5 ? 'phone' : null }); a.temp = true; }
    if (!warm) return; for (let i = 0; i < K * 0.42; i++) { const a = inbound(h, Math.floor(rng() * 6)); if (a) { const p = a.path[0], t = rng(); a.pos.x += (p[0] - a.pos.x) * t; a.pos.z += (p[1] - a.pos.z) * t; } } for (let i = 0; i < K * 0.4; i++) { const s = side0(), a = new Agent(rng.pick(ROLES), h.x + s * 3.1, h.z + (rng() - 0.5) * 40, YP, 0); toQueue(a, h); if (a.queue) { const q = queueAt(h, a.queue.s, a.queue.d, a.queue.n); a.pos.set(q[0], YP, q[1]); a.path.length = 0; a.then?.(); a.then = null; } }
  }
  function clear(keep) { for (let i = agents.length - 1; i >= 0; i--) if (!keep || !keep(agents[i])) agents[i].die(); guitar.removeFromParent(); hat.removeFromParent(); }

  // ---- inside a train --------------------------------------------------------------------------------------------------------------------------------------
  function spots(tr) { if (tr.spots) return tr.spots; const l = []; for (const b of M.benches) for (let i = 0; i < 6; i++) l.push({ x: b.x * 1.07, z: b.z - 1.1 + i * 0.44, yaw: -b.x * Math.PI / 2, sit: true, who: null }); for (let c = -1; c <= 1; c++) for (const d of [-7.4, -5.2, -3.6, -1.2, 0.9, 3.3, 5.1, 7.5]) for (const s of [-1, 1]) { const strap = (d * 10 | 0) % 2 === 0, z0 = c * M.CAR + d + s * 0.35, e = c * M.CAR - M.CAR / 2 + 1.2, z = strap ? e + Math.round((z0 - e) / 1.1) * 1.1 - s * 0.12 : z0; l.push({ x: s * 0.42, z, yaw: s > 0 ? Math.PI / 2 : -Math.PI / 2, strap, who: null }); }   /* under a real strap */ return (tr.spots = l); }
  /** People already in an arriving train, clustered round the car the player will see. */
  function fillTrain(tr, near = 0, n = Q[1]) { emptyTrain(tr); const l = spots(tr).filter((s) => !s.who); l.forEach((s) => { s.r = Math.abs(s.z - near) * 0.8 + rng() * 12 + (s.sit ? 0 : 5); }); l.sort((a, b) => a.r - b.r); for (let i = 0; i < n && i < l.length; i++) { if (ctx.characters.list.length > cap()) break; const s = l[i], a = new Agent(rng.pick(ROLES), 0, 0, YP, 0); a.aboard(tr, s); } }
  const cap = () => (ctx.characters.capacity || 72) - 10;
  function emptyTrain(tr) { for (let i = agents.length - 1; i >= 0; i--) if (agents[i].tr === tr) agents[i].die(); for (const s of tr.spots || []) s.who = null; tr.crew = false; }
  function danceCrew(tr, z) { const l = [-1.6, -0.5, 0.6, 1.7]; emptyNear(tr, z, 2.6); l.forEach((d, i) => { const a = new Agent('dancer', 0, 0, YP, 0, { seed: 40 + i }); a.aboard(tr, { x: (i % 2 ? 0.22 : -0.22), z: z + d, yaw: d > 0 ? Math.PI : 0, crew: true }); a.char.setProp(null); a.char.setOverlay(null); a.char.setAnim('dance', 0); a.crew = true; if (i === 0) staff.lead = a; }); tr.crew = true; }
  function emptyNear(tr, z, r) { for (let i = agents.length - 1; i >= 0; i--) { const a = agents[i]; if (a.tr === tr && !a.spot?.sit && Math.abs(a.spot.z - z) < r) { a.spot.who = null; a.die(); } } }
  /** Doors are open at a hall: some get off, the queue gets on. Called every frame while they are. */
  function exchange(tr, h, s, dt, tau) {
    if (tau > 1.6 && tr.off !== tr.key) { tr.off = tr.key; let n = 0; for (const a of [...agents]) if (a.tr === tr && !a.crew && rng() < 0.42 && n < 7) { n++; a.leave = 1.6 + rng() * 3.4; } }
    for (const a of [...agents]) if (a.tr === tr && a.leave !== undefined && tau > a.leave) { const zl = tr.rot ? -a.spot.z : a.spot.z, d = nearDoor(zl); a.leave = undefined; a.ashore(h.x + s * 5.55, h.z + d + wob() * 0.6); outbound(a, h); a.path.unshift([h.x + s * 4.3, a.pos.z]); }
    if (tau > 5 && tau < 15.5) for (const a of agents) if (a.queue && a.queue.h === h && a.queue.s === s && !a.queue.go && tau > 5 + a.queue.n * 0.9) { const d = a.queue.d; a.queue.go = true; a.face = undefined; a.char.setProp(null); a.path = [[h.x + s * 4.5, h.z + d + (a.queue.n % 2 ? 0.25 : -0.25)], [h.x + s * 5.75, h.z + d]]; a.then = () => { const l = spots(tr).filter((q) => !q.who), zl = (tr.rot ? -1 : 1) * d; if (!l.length || agents.filter((q) => q.tr === tr).length > Q[1] * 1.4) { a.die(); return; } let b = l[0], bd = 1e9; for (const q of l) { const e = Math.abs(q.z - zl) + rng() * 3 + (q.sit ? 0 : 1.2) + (Math.hypot(q.x - host.local.x, q.z - host.local.z) < 0.7 ? 50 : 0); if (e < bd) { bd = e; b = q; } } a.queue = null; a.aboard(tr, b); }; }
  }

  // ---- the officer: follows the player's footprints, slightly slower than a sprint ------------------------------------------------------------------
  const trail = []; let cop = null, copT = 0, copI = 0;
  function chase(dt, st) {
    const p = ctx.player.pos, l = trail[trail.length - 1]; if (!l || (l.x - p.x) ** 2 + (l.z - p.z) ** 2 + (l.y - p.y) ** 2 > 0.3) { trail.push({ x: p.x, y: p.y, z: p.z, t: st.ride ? 1 : 0 }); if (trail.length > 600) { trail.shift(); copI = Math.max(0, copI - 1); } }
    if (!cop) { if (copT > 0 && (copT -= dt) <= 0 && ctx.wanted?.level > 0 && !st.ride) { const q = trail[0]; cop = new Agent('patrol', q.x, q.z, q.y, 0, { name: '巡防小赵', seed: 21 }); cop.fixed = true; copI = 0; cop.say(rng.pick(['站住！刷卡了没有！', '地铁里别跑！……我也别跑！', '前面那位，慢一点！'])); } return; }
    if (ctx.wanted?.level === 0 && !cop.done) { cop.done = 6; cop.idle('talk'); cop.say('收到，收队。……站台凉快，再站会儿。'); } if (cop.done) { if ((cop.done -= dt) <= 0) { cop.die(); cop = null; } return; }
    const q = trail[copI + 1]; if (q?.t || st.ride) { if (!cop.miss && st.ride && st.shut) { cop.miss = true; cop.idle('shout'); cop.say(rng.pick(['哎——！门！门！', '下一班！我坐下一班！', '跑得过车，算我输！'])); } if (q?.t) { if (!cop.miss) cop.idle('shout'); return; } } if (cop.miss) return;
    let left = 3.7 * dt; while (left > 0 && copI + 1 < trail.length) { const n = trail[copI + 1]; if (n.t) break; const dx = n.x - cop.pos.x, dy = n.y - cop.pos.y, dz = n.z - cop.pos.z, d = Math.hypot(dx, dz); if (Math.abs(dy) > 4) { cop.pos.set(n.x, n.y, n.z); copI++; continue; } if (d <= left) { left -= d; cop.pos.set(n.x, n.y, n.z); copI++; } else { cop.pos.x += dx / d * left; cop.pos.z += dz / d * left; cop.pos.y += dy * left / d; cop.yaw = dampAngle(cop.yaw, Math.atan2(dx, dz), 10, dt); left = 0; } } cop.char.setAnim('run', 3.7); cop.place(); cop.char.update(dt);
    const D = Math.hypot(cop.pos.x - p.x, cop.pos.z - p.z); if (D < 0.95 && Math.abs(cop.pos.y - p.y) < 1.2 && !st.ride) { cop.done = 4; cop.idle('talk'); ctx.wanted?.busted?.(); }
  }
  // ---- frame ------------------------------------------------------------------------------------------------------------------------------------------------
  function step(a, dt, ph) {
    if (a.tr) { a.char.setLean(0, clamp(-(a.tr.acc || 0) * 0.055, -0.12, 0.12)); a.char.update(dt); if (a.crew) a.char.anim.st.T = ctx.clock.t; return; } if (a === cop) { a.char.update(dt); return; }
    const n = a.path[0]; if (n) {
      let dx = n[0] - a.pos.x, dz = n[1] - a.pos.z; const d = Math.hypot(dx, dz), h = hall; let sp = a.base * (a.hurry ? 1.9 : 1); const b = h && M.bankAt(a.pos.x - h.x, a.pos.z - h.z), belt = b && M.lane(b.w); if (belt && a.pos.y < YC + 0.05) sp = BELT * (a.id % 4 === 0 ? 2 : 1); let sepx = 0, sepz = 0; if (!belt) { for (const q of agents) { if (q === a || q.tr) continue; const ex = a.pos.x - q.pos.x, ez = a.pos.z - q.pos.z, e2 = ex * ex + ez * ez; if (e2 > 0.7 || e2 < 1e-5 || Math.abs(a.pos.y - q.pos.y) > 1) continue; const e = Math.sqrt(e2), k = (0.84 - e) * 1.1; sepx += (ex - ez * 0.5) / e * k; sepz += (ez + ex * 0.5) / e * k; } const P0 = ctx.player.pos, ex = a.pos.x - P0.x, ez = a.pos.z - P0.z, e = Math.hypot(ex, ez); if (e < 1 && Math.abs(P0.y - a.pos.y) < 1 && e > 1e-3) { sepx += (ex - ez * 0.7) / e * (1 - e) * 1.6; sepz += (ez + ex * 0.7) / e * (1 - e) * 1.6; } }
      if (d < 0.32 + (a.path.length > 1 ? 0.12 : 0)) { a.path.shift(); a.stuck = 0; if (!a.path.length) { const f = a.then; a.then = null; a.speed = 0; f?.(); } } else { a.stuck = (a.stuck || 0) + dt; if (a.stuck > 25) { a.pos.x = n[0]; a.pos.z = n[1]; } dx = dx / d + sepx; dz = dz / d + sepz; const m = Math.hypot(dx, dz) || 1; a.pos.x += dx / m * sp * dt; a.pos.z += dz / m * sp * dt; a.yaw = dampAngle(a.yaw, Math.atan2(dx, dz), 7, dt); a.speed = sp; const stand = belt && sp < 1; a.char.setAnim(stand ? 'idle' : 'walk', stand ? 0 : sp); const y = M.deepFloor(a.pos.x, a.pos.z, a.pos.y + 0.4, ph); a.pos.y += (y - a.pos.y) * Math.min(1, dt * 16); }
    } else { if (a.face !== undefined) a.yaw = dampAngle(a.yaw, a.face, 5, dt); if (!a.anim && a.char.animName !== 'idle') a.char.setAnim('idle', 0); }
    if (!a.dead) { a.place(); a.char.update(dt); }
  }
  const api = {
    agents, staff, trail, populate, clear, fillTrain, emptyTrain, exchange, danceCrew, get hall() { return hall; }, get cop() { return cop; }, spots,
    /** An officer will follow in a moment. */
    pursue(secs) { if (!cop && copT <= 0) copT = secs; }, resetTrail() { trail.length = 0; copI = 0; copT = 0; if (cop) { cop.die(); cop = null; } },
    /** everyone nearby notices something */
    react(x, y, z, r, anim, secs, line) { let n = 0; for (const a of agents) { if (a.crew || a === cop || Math.hypot(a.pos.x - x, a.pos.z - z) > r || (!a.tr && Math.abs(a.pos.y - y) > 2)) continue; a.char.headLook(ctx.player); a.lookT = secs; if (line && !n && rng() < 0.7) a.say(line); n++; } void anim; },
    update(dt, st) {
      const ph = st.T * BELT; if (hall && !st.ride) { spawnT -= dt; const n = agents.filter((a) => !a.fixed && !a.tr).length; if (spawnT <= 0 && n < Q[0] * 0.62 && ctx.characters.list.length < cap()) { spawnT = 1.6 + rng() * 2.6; inbound(hall, 0); } }
      for (let i = agents.length - 1; i >= 0; i--) { const a = agents[i]; if (!a) continue; { const w = a.tr ? a.char.group.getWorldPosition(v) : a.pos, e = ctx.camera.position, hid = Math.hypot(w.x - e.x, w.z - e.z) < (a.tr ? 0.95 : 0.5) + (a.hid ? 0.12 : 0) && Math.abs(e.y - w.y - 1) < 1.3; if (hid !== !!a.hid) { a.hid = hid; a.char.setVisible(!hid); } } if (a.lookT > 0 && (a.lookT -= dt) <= 0) a.char.headLook(null); step(a, dt, ph); } chase(dt, st);
      talkT -= dt; if (talkT <= 0) { talkT = 5 + rng() * 7; const p = ctx.player.pos; let b = null, m = 0; for (const a of agents) { if (a.fixed && a !== staff.guard || a === cop || host.T - a.barkAt < 20) continue; const w = a.char.group.getWorldPosition(v); if (Math.hypot(w.x - p.x, w.z - p.z) < 6 && Math.abs(w.y - p.y) < 1.5 && rng() < 1 / ++m) b = a; } if (b) { b.crew ? b.say(rng.pick(['借过借过，赶场！', '这趟车信号好，再来一遍！', '左边那位，手抬高！'])) : b.say(b === staff.guard ? '包包过一下机器，谢谢。' : rng.pick(TALK)); b.char.headLook(ctx.player); b.lookT = 3; } }
      // soft contact shadows under the nearest feet
      const c = ctx.camera.position, L = U.uBlob.value, near = blobs; near.length = 0; near.push([0, ctx.player.pos.x, ctx.player.pos.y, ctx.player.pos.z, 0.34]); for (const a of agents) { const w = a.tr ? a.char.group.getWorldPosition(v) : a.pos; near.push([(w.x - c.x) ** 2 + (w.z - c.z) ** 2 + (w.y - c.y) ** 2 * 2, w.x, w.y, w.z, a.spot?.sit ? 0.3 : 0.34]); } near.sort((a, b) => a[0] - b[0]); for (let i = 0; i < BLOBS; i++) { const n = near[i]; if (n) L[i].set(n[1], n[2], n[3], n[4]); else L[i].w = 0; }
    },
  }; const blobs = []; void wrapPi; void TX; void DOOR_Z; return api;
}
