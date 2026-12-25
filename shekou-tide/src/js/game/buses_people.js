// People on and around the buses: who waits at a stop, who gets on and off, where they sit or stand, and what the player sees of them.
// Riders are light records; they get a body only while somebody can look into the bus. Bodies live in the bus's own space, so they ride along.
//   attach(b) / detach(b) · open(b, stop) / close(b) · busy(b) · update(dt, buses) · fill(b, n) · seatFree(b, seat) · say(b, line)
import { clamp, dampAngle } from '../core/util.js';

const ROLES = ['office', 'office', 'youth', 'student', 'student', 'parent', 'grandparent', 'grandparent', 'worker', 'tourist', 'expat', 'office', 'youth', 'rider'];
const WHEEL = { y: 0.33, z: 0.4, r: 0.17, tilt: 0.4, floor: -0.45, feet: 0.42 };

export function createPeople(ctx, service) {
  const rng = ctx.rng(1 + Math.floor((ctx.rand?.() ?? 0.5) * 1e9)), low = ctx.quality?.name === 'low', cap = { low: 5, medium: 9, high: 16, ultra: 22 }[ctx.quality?.name] || 16, waits = new Map(); let born = 0, waitT = 0;
  const chars = () => ctx.characters, room = (n = 8) => (chars()?.free?.() ?? 0) > n, me = () => ctx.player;
  const rush = () => ctx.traffic?.dayCurve?.(ctx.tod ?? 17) ?? 0.7;
  const mk = (o = {}) => ({ role: o.role || rng.pick(ROLES), seed: o.seed ?? 1 + Math.floor(rng() * 60) * 7, seat: null, spot: null, to: 0, char: null, st: 'in', x: 0, y: 0, z: 0, yaw: 0, path: null, ...o });

  // ------------------------------------------------------------------ places inside
  const layout = (b) => b.v.model.bus, taken = (b, s) => b.riders.some((r) => r.seat === s) || b.mine === s;
  function pickPlace(b, r, front = false) {
    const M = layout(b), free = M.seats.filter((s) => !taken(b, s) && (r.role === 'grandparent' ? !s.up : true) && (s.love ? r.role === 'grandparent' || r.role === 'parent' || rng.chance(0.25) : true) && !(s.up && ctx.weather?.rain > 0.3));
    if (free.length && !(r.stand && !front)) { free.sort((a, c) => (M.two ? (c.up ? 1 : 0) - (a.up ? 1 : 0) : 0) * (r.role === 'grandparent' ? 0 : 0.8) + (c.love ? 1 : 0) * (r.role === 'grandparent' ? 5 : 0) - (a.love ? 1 : 0) * (r.role === 'grandparent' ? 5 : 0) + (rng() - 0.5) * 2.6 + (c.window - a.window) * 0.7); r.seat = free[0]; r.spot = null; return; }
    const spots = M.stand.filter((p) => !b.riders.some((q) => q.spot === p) && !(b.ride && Math.hypot(b.ride.lx - p.x, b.ride.lz - p.z) < 0.6)); r.seat = null; r.spot = spots.length ? rng.pick(spots) : M.stand[Math.floor(rng() * M.stand.length)];
  }
  const wants = (b) => { const n = b.line.stopAt.length; return (b.next + 1 + Math.floor(rng() * Math.min(7, n - 1))) % n; };
  /** Put n people aboard as if they had been riding all along. */
  function fill(b, n) { while (b.riders.length < n) { const r = mk({ to: wants(b) }); r.stand = rng.chance(0.12); pickPlace(b, r); if (!r.seat && b.riders.filter((q) => q.spot).length > 6) break; settle(r); b.riders.push(r); } }
  function settle(r) { const s = r.seat, p = r.spot; r.st = s ? 'sit' : 'stand'; r.x = s ? s.x : p.x; r.z = s ? s.z : p.z; r.y = s ? s.y : p.y; r.yaw = s ? s.yaw : r.spot.x > 0.5 ? Math.PI / 2 : r.x < 0 ? -Math.PI / 2 + rng.range(-0.4, 0.4) : rng.range(-0.6, 0.6); r.path = null; }
  function attach(b, n) { b.riders = []; b.mine = null; b.ride = null; fill(b, n ?? Math.round((layout(b).two ? 10 : 6) + rng() * 12 * rush())); }
  function detach(b) { for (const r of b.riders || []) strip(r); b.riders = []; }

  // ------------------------------------------------------------------ bodies
  function strip(r) { if (r.char) { r.char.dispose(); r.char = null; } }
  function dress(b, r) {
    if (r.char || !chars()) return false; const c = chars().make({ role: r.role, seed: r.seed }); if (c.ghost) return false; r.char = c; pose(b, r, true); return true;
  }
  function pose(b, r, now) {
    const c = r.char; if (!c) return; if (r.st === 'sit') { if (c.seat !== r.seat || now) { c.setProp(null); c.setOverlay(null); c.attachTo({ parent: b.v.group, x: r.seat.x, y: r.seat.y, z: r.seat.z, yaw: r.seat.yaw || 0, kind: 'passenger', wheel: WHEEL }); c.seat = r.seat; if (rng.chance(0.3) && r.role !== 'grandparent') c.setProp('phone'); } return; }
    if (c.group.parent !== b.v.group || c.seat) { c.seat = null; b.v.group.add(c.group); c.setAnim('idle', 0); } c.group.position.set(r.x, r.y, r.z); c.group.rotation.set(0, r.yaw, 0); if (now && r.st === 'stand') { c.setProp(rng.chance(0.25) ? 'phone' : null); if (c.prop !== 'phone' && Math.abs(r.x) < 0.7) c.setOverlay('strap'); }
  }
  function aisle(b, r) { const M = layout(b), s = r.seat || r.spot, up = !!r.seat?.up, p = []; if (up) p.push([0.2, 3.43, M.FL], [0.86, 3.42, M.FL], [0.86, 1.33, M.upper], [0, 1.3, M.upper], [0, s.z, M.upper]); else { p.push([0, clamp(s.z, -4.4, 4.2), M.floorAt(s.z - 0.1)]); } return p; }
  const yOn = (M, x, z, up) => { if (up && x > 0.5 && z > 1.3 && z < 3.4) return M.FL + (M.upper - M.FL) * clamp((3.38 - z) / 2.0); return null; };
  function walkIn(b, r) { const M = layout(b), d = M.doors[0]; r.st = 'in'; r.x = -1.12; r.z = d.z; r.y = M.FL; r.yaw = Math.PI / 2; r.path = [[-0.35, d.z, M.FL], [-0.1, 3.4, M.FL], ...aisle(b, r), [(r.seat || r.spot).x, (r.seat || r.spot).z, null]]; r.slow = r.role === 'grandparent' ? 0.75 : 1.25; r.t = 0; }
  function walkOut(b, r) { const M = layout(b), d = M.doors[1], a = aisle(b, r).reverse(); r.st = 'out'; const s = r.seat; if (s) { r.x = s.x; r.z = s.z; r.y = s.floor; } r.path = [...a, [0, d.z, M.FL], [-1.05, d.z + rng.range(-0.25, 0.25), M.FL]]; r.seat = null; r.spot = null; r.slow = r.role === 'grandparent' ? 0.8 : 1.35; r.t = 0; }
  function stride(b, r, dt) {
    const w = r.path[0]; if (!w) return true; const dx = w[0] - r.x, dz = w[1] - r.z, d = Math.hypot(dx, dz), M = layout(b), up = r.seat?.up || r.y > 1; r.t += dt; if (d < 0.09 || r.t > 14) { if (w[2] !== null) r.y = w[2]; r.path.shift(); return !r.path.length; }
    const v = Math.min(r.slow, 0.3 + d * 3), y = yOn(M, r.x, r.z, up); r.x += dx / d * v * dt; r.z += dz / d * v * dt; if (y !== null) r.y = y; else if (!up) r.y = M.floorAt(r.z); r.yaw = dampAngle(r.yaw, Math.atan2(dx, dz), 9, dt); r.v = v; return false;
  }

  // ------------------------------------------------------------------ the pavement
  const P2 = (stop, x, z) => { const s = Math.sin(stop.yaw), c = Math.cos(stop.yaw); return { x: stop.x + x * c + z * s, z: stop.z - x * s + z * c }; };
  const floor = (x, z) => { const y = ctx.ground?.standHeight?.(x, z, 2); return Number.isFinite(y) && y > -0.5 ? y : 0.15; };
  function waiter(w, fresh) {
    const n = w.list.length, seat = n === 1 && !w.list.some((q) => q.sit), k = (n * 5 + w.stop.id) % 7, at = seat ? { x: 0.7 + rng.range(-0.8, 0.8), z: -0.22 } : { x: -2.5 + k * 0.82 + rng.range(-0.15, 0.15), z: rng.range(0.05, 0.55) }, q = P2(w.stop, at.x, at.z), role = rng.pick(ROLES), seed = 1 + Math.floor(rng() * 60) * 7;
    if (!fresh) { const f = ctx.focus, d = Math.hypot(q.x - f.x, q.z - f.z); if (d < 38 && ctx.traffic.visible(q.x, q.z)) return; } const p = ctx.peds?.spawnNPC?.({ role, seed, x: q.x, z: q.z, y: floor(q.x, q.z), yaw: w.stop.yaw + rng.range(-0.5, 0.5), anim: seat ? 'sit' : undefined, prop: !seat && rng.chance(0.4) ? 'phone' : null }); if (!p) return; p.seed = seed; if (seat) p.char.anim.st.seatH = 0.46; p.home0 = { x: q.x, z: q.z, yaw: p.yaw }; w.list.push({ p, sit: seat, st: 'wait' });
  }
  function free(p) { if (!p || p.removed) return; p.npc = false; p.char.priority = false; const i = ctx.peds.npcs.indexOf(p); if (i >= 0) ctx.peds.npcs.splice(i, 1); p.mode = 'walk'; p.anim = null; p.goal = null; p.free = null; p.walkOn = null; p.done = rng.chance(0.4); }
  function pavement(dt) {
    waitT -= dt; const f = ctx.focus; if (waitT <= 0) {
      waitT = 0.5; for (const s of service.net.stops) { if (!s.lines.length) continue; const d = Math.hypot(s.x - f.x, s.z - f.z); let w = waits.get(s); if (d < 80 && !w && ctx.peds) { w = { stop: s, list: [], want: Math.round((low ? 1 : 1.6) + rng() * 3 * rush()), age: 0 }; waits.set(s, w); } if (!w) continue; if (d > 105) { for (const q of w.list) if (!q.p.removed) ctx.peds.remove(q.p); waits.delete(s); continue; } w.age += 0.5; w.list = w.list.filter((q) => !q.p.removed && q.p.mode !== 'seat'); for (const q of w.list) if (q.st === 'wait' && !q.sit && q.p.mode === 'idle' && Math.hypot(q.p.pos.x - q.p.home0.x, q.p.pos.z - q.p.home0.z) > 0.55) { const h = q.p.home0, m = q.p; m.walkTo(h.x, h.z, 1.1).then(() => { if (!m.removed) m.wantYaw = h.yaw; }); } if (w.list.length < w.want && room(22) && (w.age < 1.6 || rng.chance(0.09))) waiter(w, w.age < 1.6 && ctx.clock.t < 3 || service.quiet); }
    }
  }
  /** Player taking the bench: who sits there gets up? No: he gets the free half. */
  function benchAt(stop) { return P2(stop, 1.5, -0.22); }

  // ------------------------------------------------------------------ doors
  function doorOut(b, i, off = 0.52) { const d = layout(b).doors[i], v = b.v, s = Math.sin(v.yaw), c = Math.cos(v.yaw), lx = -(v.halfW + off); return { x: v.pos.x + lx * c + d.z * s, z: v.pos.z - lx * s + d.z * c, yaw: Math.atan2(-c, s) }; }
  function open(b, stop, resumed) {
    b.boardT = 0.7; b.offT = 0.5; b.queue = []; b.offs = []; if (!b.riders) return; const n = b.dwell?.i ?? b.next; b.offs = b.riders.filter((r) => r.to === n && (r.st === 'sit' || r.st === 'stand')).slice(0, 5); const w = waits.get(stop); if (w && !resumed) { const k = w.list.filter((q) => q.st === 'wait'); b.queue = k.slice(0, 1 + Math.floor(rng() * 3)); } b.ghost = w ? 0 : Math.floor(rng() * 4 * rush());
  }
  function busy(b, d) { if (!b.riders) return false; if (d.t > 26) return false; return b.offs?.length > 0 || b.queue?.length > 0 || b.riders.some((r) => (r.st === 'in' && r.z > 3.3 && r.x < 0.1 && r.y < 1) || r.st === 'out'); }
  function doors(b, dt) {
    const D = b.dwell; if (!D || D.stage !== 1) return; b.offT -= dt; b.boardT -= dt; const seen = b.v.insideOn;
    if (b.offs.length && b.offT <= 0) { b.offT = 0.85; const r = b.offs.shift(); if (seen && r.char) { r.char.setOverlay(null); r.char.setProp(null); walkOut(b, r); pose(b, r); } else { leaveAt(b, r); } }
    if (b.ghost > 0 && b.boardT <= 0) { b.ghost--; b.boardT = 0.8; if (b.riders.length < 30) { const r = mk({ to: wants(b) }); pickPlace(b, r); settle(r); b.riders.push(r); } }
    if (b.queue.length && b.boardT <= 0) {
      const q = b.queue[0], p = q.p; if (p.removed || p.mode === 'down' || p.mode === 'flee') { b.queue.shift(); return; } const a = doorOut(b, 0); if (q.st === 'wait') { q.st = 'go'; q.t = 0; p.lookAt?.(null); p.setProp?.(null); p.walkTo(a.x, a.z, p.role === 'grandparent' ? 1.1 : 1.7); }
      q.t = (q.t || 0) + dt; const d = Math.hypot(p.pos.x - a.x, p.pos.z - a.z); if (d < 0.55 || q.t > 6) { b.queue.shift(); b.boardT = 0.55; stepIn(b, p); } else if (b.queue[1] && b.queue[1].st === 'wait' && q.t > 0.8) { const n = b.queue[1], c = doorOut(b, 0, 1.4); n.st = 'go'; n.t = 0; n.p.setProp?.(null); n.p.walkTo(c.x, c.z, 1.5); }
    }
  }
  function stepIn(b, p, o = {}) { const r = mk({ role: p.role, seed: p.seed ?? p.char?.seed ?? 7, to: wants(b), ...o }); ctx.peds.remove(p); if (r.stand === undefined) r.stand = b.riders.length > 20 && rng.chance(0.5); pickPlace(b, r); b.riders.push(r); if (b.v.insideOn && room(2)) { dress(b, r); walkIn(b, r); pose(b, r); ctx.audio?.play?.('coin', { x: b.v.pos.x, z: b.v.pos.z, vol: 0.35 }); } else settle(r); return r; }
  /** Out on the pavement: becomes an ordinary passer-by. */
  function leaveAt(b, r, i = 1) { const k = b.riders.indexOf(r); if (k >= 0) b.riders.splice(k, 1); const near = Math.hypot(b.v.pos.x - ctx.focus.x, b.v.pos.z - ctx.focus.z) < 75; strip(r); if (!near || !ctx.peds || !room(16)) return; const a = doorOut(b, i, 0.7); const p = ctx.peds.spawnNPC({ role: r.role, seed: r.seed, x: a.x + rng.range(-0.3, 0.3), z: a.z + rng.range(-0.3, 0.3), y: floor(a.x, a.z), yaw: a.yaw }); if (!p) return; const o = P2x(a, 2.2 + rng() * 2, rng.range(-3, 3)); p.walkTo(o.x, o.z, 1.3).then(() => free(p)); }
  const P2x = (a, f, s) => ({ x: a.x + Math.sin(a.yaw) * f + Math.cos(a.yaw) * s, z: a.z + Math.cos(a.yaw) * f - Math.sin(a.yaw) * s });

  // ------------------------------------------------------------------ frame
  function updateBus(b, dt) {
    if (!b.v || !b.riders || b.v.removed) return; doors(b, dt); const v = b.v, on = !!v.insideOn, camD = v.camD ?? 999, deck = layout(b).two && camD < (low ? 26 : 48); let bodies = 0; for (const r of b.riders) if (r.char) bodies++;
    const g = v.sim, gl = clamp((v.yawRate || 0) * v.speed * 0.05, -1, 1); b.gx = (b.gx || 0) + (clamp(((v.forwardSpeed ?? v.speed) - (b.sp0 ?? v.speed)) / Math.max(dt, 1e-3) * 0.12, -1, 1) - (b.gx || 0)) * Math.min(1, dt * 5); b.sp0 = v.forwardSpeed ?? v.speed; void g;
    for (let i = b.riders.length - 1; i >= 0; i--) {
      const r = b.riders[i], show = (on || (deck && r.seat?.up)) && (ctx.clock.frame > 2); if (!show && r.char && r.st !== 'in' && r.st !== 'out') { r.hideT = (r.hideT || 0) + dt; if (r.hideT > 1.5) { strip(r); bodies--; } } else r.hideT = 0;
      if (show && !r.char && bodies < (b.ride ? cap + 3 : cap) && born <= 0 && room(4)) { if (dress(b, r)) { bodies++; born = service.quiet ? 0 : 0.06; } }
      if (r.st === 'in' || r.st === 'out') { const end = stride(b, r, dt); if (r.char) { r.char.setAnim('walk', r.v || 1); pose(b, r); } if (end) { if (r.st === 'out') { leaveAt(b, r); continue; } settle(r); if (r.char) { r.char.setAnim('idle', 0); pose(b, r, true); } } if (!r.char && r.st === 'in') settle(r); }
      if (r.char) { const c = r.char; if (r.st === 'sit') c.setDrive(0, 0, gl, b.gx); else if (r.st === 'stand') c.setLean(clamp(-gl * 0.16, -0.2, 0.2), clamp(-b.gx * 0.16, -0.2, 0.2)); c.update(dt); }
    }
  }
  return {
    attach, detach, open, busy, fill, waits, stepIn, leaveAt, doorOut, benchAt, free, taken, strip, dress, pose, mk, pickPlace, settle, walkOut, walkIn,
    close(b) { for (const q of b.queue || []) if (q.st === 'go' && !q.p.removed) { q.st = 'wait'; const h = q.p.home0; q.p.walkTo(h.x, h.z, 1.2).then(() => { if (!q.p.removed) q.p.wantYaw = h.yaw; }); if (q.sit) q.sit = false; } b.queue = []; for (const r of b.offs || []) r.to = wants(b); b.offs = []; },
    /** One of the riders with a body, for a line or a gesture. */
    someone(b, f) { const l = b.riders.filter((r) => r.char && (r.st === 'sit' || r.st === 'stand') && (!f || f(r))); return l.length ? rng.pick(l) : null; },
    update(dt, list) { born -= dt; pavement(dt); for (const b of list) updateBus(b, dt); }, clear() { for (const w of waits.values()) for (const q of w.list) if (!q.p.removed) ctx.peds.remove(q.p); waits.clear(); },
    stats: () => ({ waiting: [...waits.values()].reduce((a, w) => a + w.list.length, 0) }), me,
  };
}
