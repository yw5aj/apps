// DRONES · the everyday side: a handful of couriers flying pad → kiosk → pad, lockers that open, people who come for lunch, and orders of your own.
import { clamp, damp, dampAngle } from '../core/util.js';
import { planCorridor, KIOSK_H } from './drones_world.js';
import { PICKERS } from './drones_notes.js';
const V = 12.5, ACC = 4.2, LEG = 0.3, G = 9.81, OPEN = 1.25;

export function createFleet(ctx, space, sites) {
  const rng = ctx.rng(5150), low = ctx.quality?.name === 'low', N = low ? 4 : 6, list = [], lanes = new Map(), people = [], boxes = sites.kiosks.map((k) => ({ k, parcel: 0, door: 0, open: 0, cell: 0, wait: 0, who: null, mine: null })), orders = []; let serial = 0;
  const padFree = (p) => !list.some((d) => d.at === p || d.to === p) && p !== api.reserved, near2 = (a, b) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2;
  const lane = (a, b) => { const k = a.id + '>' + b.id; let l = lanes.get(k); if (!l) lanes.set(k, l = planCorridor(space, a, b, lanes.size % 4)); return l; };
  function make(p) { const d = { id: ++serial, x: p.x, y: p.top + LEG, z: p.z, vx: 0, vy: 0, vz: 0, yaw: rng() * 6.28, pitch: 0, roll: 0, spin: 0, phase: rng() * 6, state: 'rest', t: rng.range(1, 14), at: p, to: null, path: null, i: 0, parcel: false, order: null, line: 0, off: rng() * 9 }; list.push(d); return d; }
  for (let i = 0; i < Math.min(N, sites.pads.length - 1); i++) make(sites.pads[(i * 5 + 1) % sites.pads.length]);

  function go(d, to, path) { d.path = path || lane(d.at || d, to); d.i = 1; d.to = to; d.state = 'spool'; d.t = 0; }
  /** Mostly somewhere the player can see it. */
  function next(d) {
    const f = ctx.focus; if (d.at?.kind === 'pad') { const l = sites.kiosks.filter((k) => !boxes[k.index].parcel && !boxes[k.index].mine && !list.some((q) => q.to === k || q.at === k)); if (!l.length) { d.t = 5; return; } l.sort((a, b) => near2(a, f) - near2(b, f)); d.parcel = true; go(d, l[Math.min(l.length - 1, Math.floor(rng() ** 1.8 * l.length))]); }
    else { const l = sites.pads.filter(padFree); if (!l.length) { d.t = 3; return; } l.sort((a, b) => near2(a, d) - near2(b, d)); go(d, l[Math.min(l.length - 1, Math.floor(rng() ** 1.5 * l.length))]); }
  }
  function fly(d, dt) {
    const q = d.path[d.i], last = d.i === d.path.length - 1, dx = q[0] - d.x, dy = q[1] + (last ? LEG : 0) - d.y, dz = q[2] - d.z, D = Math.hypot(dx, dy, dz), vert = Math.hypot(dx, dz) < 1.5; let sp;
    if (last) sp = Math.min(4.4, 0.5 + Math.abs(dy) * 0.42); else if (vert && d.i === 1) sp = Math.min(6, 0.8 + (d.y - d.path[0][1]) * 0.9 + d.t * 1.5); else sp = Math.min(V, Math.sqrt(2 * ACC * 0.55 * Math.max(0.2, D)) + 0.6);
    let wx = dx / (D || 1) * sp, wy = dy / (D || 1) * sp, wz = dz / (D || 1) * sp; if (last) { wx = dx * 1.4; wz = dz * 1.4; wy = Math.hypot(dx, dz) > 1.2 ? 0 : Math.sign(dy) * sp; }
    let ax = (wx - d.vx) * 2.2, ay = (wy - d.vy) * 2.6, az = (wz - d.vz) * 2.2; const A = Math.hypot(ax, az); if (A > ACC) { ax *= ACC / A; az *= ACC / A; } ay = clamp(ay, -5, 5); d.vx += ax * dt; d.vy += ay * dt; d.vz += az * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
    const hs = Math.hypot(d.vx, d.vz); if (hs > 2) d.yaw = dampAngle(d.yaw, Math.atan2(d.vx, d.vz), 2.2, dt); else if (last) d.yaw = dampAngle(d.yaw, d.to.yaw ?? d.yaw, 1.6, dt); const s = Math.sin(d.yaw), c = Math.cos(d.yaw), fx = ax + d.vx * 0.16 + space.wind.x * -0.1, fz = az + d.vz * 0.16 + space.wind.z * -0.1; d.pitch = damp(d.pitch, Math.atan((fx * s + fz * c) / G), 7, dt); d.roll = damp(d.roll, Math.atan((-fx * c + fz * s) / G), 7, dt);
    if (last ? Math.abs(dy) < 0.05 && Math.hypot(dx, dz) < 0.3 || d.y < q[1] + LEG : D < (d.i === d.path.length - 2 ? 0.9 : 5)) { if (last) land(d); else d.i++; }
  }
  function land(d) {
    d.vx = d.vy = d.vz = 0; if (d.to.kind === 'spot') { d.state = 'lower'; d.t = 0; return; } d.at = d.to; d.to = null; d.x = d.at.x; d.y = d.at.top + LEG; d.z = d.at.z; d.state = 'down'; d.t = 0; ctx.audio?.play?.('susp', { x: d.x, z: d.z, vol: 0.4, pitch: 1.6 });
  }
  function step(d, dt) {
    d.t += dt; d.phase += dt * (8 + 34 * d.spin);
    switch (d.state) {
      case 'rest': d.spin = damp(d.spin, 0, 1.6, dt); d.pitch = damp(d.pitch, 0, 6, dt); d.roll = damp(d.roll, 0, 6, dt); if (d.t > (d.wait ?? 9)) { d.t = 0; d.wait = rng.range(6, 18); next(d); } break;
      case 'spool': d.spin = Math.min(1, d.spin + dt * 0.75); if (d.spin >= 1) { d.state = 'fly'; d.t = 0; d.at = null; } break;
      case 'fly': d.spin = 1; fly(d, dt); break;
      case 'down': d.spin = damp(d.spin, 0.12, 1.4, dt); d.pitch = damp(d.pitch, 0, 6, dt); d.roll = damp(d.roll, 0, 6, dt);
        if (d.at.kind === 'kiosk') { if (d.parcel && d.t > 1.4) { d.parcel = false; const b = boxes[d.at.index]; b.parcel = 1; b.sink = 1; b.cell = Math.floor(rng() * 9); b.wait = rng.range(2, 6); if (d.order) arrived(d.order, b); d.order = null; ctx.audio?.play?.('hiss', { x: d.x, z: d.z, vol: 0.3 }); } if (d.t > 5.5) { d.t = 0; next(d); } } else { d.state = 'rest'; d.t = 0; } break;
      case 'lower': { d.spin = 1; d.y += Math.sin(d.t * 2.1) * 0.03 * dt; d.line = Math.min(d.drop, d.line + dt * 1.6); if (d.line >= d.drop && d.parcel) { d.parcel = false; if (d.order) arrived(d.order, null); d.hold = 0; } if (!d.parcel) { d.hold += dt; if (d.hold > 0.5) d.line = Math.max(0.01, d.line - dt * 3.4); if (d.hold > 2.6) { d.line = 0; d.order = null; const p = sites.pads.filter(padFree).sort((a, b) => near2(a, d) - near2(b, d))[0] || sites.pads[0], l = planCorridor(space, { x: d.x, z: d.z, top: d.y }, p, 1); go(d, p, l); d.state = 'fly'; d.leaves = true; } } break; }
    }
  }
  // ───────────────────────────── people ─────────────────────────────
  function visitor(b, dt) {
    const k = b.k, f = ctx.focus, d2 = near2(k, f); if (b.sink > 0) b.sink = Math.max(0, b.sink - dt * 0.8); b.open = damp(b.open, b.door, 7, dt); if (b.mine || !b.parcel) return; b.wait -= dt;
    if (b.who || b.wait > 0) return; if (d2 > 75 * 75 || people.length >= (low ? 1 : 3) || !ctx.peds?.spawnNPC) { if (b.wait < -14) b.parcel = 0; return; }
    const s = Math.sin(k.yaw), c = Math.cos(k.yaw), q = ctx.mapq?.randomSidewalkPoint?.(ctx.rand, k.x + s * 8, k.z + c * 8, 24), P = q ? (Array.isArray(q) ? { x: q[0], z: q[1] } : q) : { x: k.x + s * 12, z: k.z + c * 12 }, [role, lines] = rng.pick(PICKERS); if (Math.hypot(P.x - k.x, P.z - k.z) < 5) return;
    const n = ctx.peds.spawnNPC({ role, x: P.x, z: P.z, yaw: Math.atan2(k.x - P.x, k.z - P.z), prop: 'phone', anim: 'idle', name: null }); if (!n) return; b.who = n; people.push(n); fetch(n, b, P, lines);
  }
  /** Walk up, tap the code, door, bag, off you go. Plain awaits: every step is a promise the ped module resolves. */
  async function fetch(n, b, from, lines) {
    const k = b.k, s = Math.sin(k.yaw), c = Math.cos(k.yaw), lx = -0.35, F = (d) => ({ x: k.x + lx * c + s * d, z: k.z - lx * s + c * d });
    try {
      const p = F(1.15); await n.walkTo(p.x, p.z, 1.45); if (n.removed) return; n.setYaw(k.yaw + Math.PI); n.setAnim('phone'); await rest(1.6); if (n.removed) return; b.door = 1; ctx.audio?.play?.('door_open', { x: k.x, z: k.z, vol: 0.5, pitch: 1.5 }); n.setAnim('open'); await rest(0.9); if (n.removed) return; b.parcel = 0; n.setProp('bagbox'); n.setAnim('idle'); if (rng() < 0.7) n.say(rng.pick(lines)); await rest(0.8); b.door = 0; ctx.audio?.play?.('door_close', { x: k.x, z: k.z, vol: 0.35, pitch: 1.6 }); if (n.removed) return; const away = ctx.mapq?.randomSidewalkPoint?.(ctx.rand, from.x, from.z, 30) || from; await n.walkTo(away.x ?? away[0], away.z ?? away[1], 1.4); await rest(6);
    } catch (e) { console.warn('[drones] visitor', e); } finally { b.door = 0; if (!n.removed) ctx.peds.remove(n); const i = people.indexOf(n); if (i >= 0) people.splice(i, 1); if (b.who === n) b.who = null; }
  }
  const sleepers = []; const rest = (t) => new Promise((r) => sleepers.push({ t, r }));

  // ───────────────────────────── your own order ─────────────────────────────
  /** item from MENU; dest = a kiosk, or {kind:'spot', x, z, y} beside the player. Returns the order record the phone app shows. */
  function order(item, dest) {
    const code = String(100 + Math.floor(rng() * 900)), o = { id: ++serial, item, dest, code, state: 'cook', t: 0, eta: 0, drone: null }; const L = sites.pads.slice().sort((a, b) => near2(a, dest) - near2(b, dest)), from = L.find((p) => near2(p, dest) > 95 * 95 && p !== api.reserved) || L[0]; o.from = from; orders.push(o); return o;
  }
  function launch(o) {
    let d = list.find((q) => q.at === o.from && q.state === 'rest'); if (!d) { d = make(o.from); d.extra = true; } d.at = o.from; d.parcel = true; d.order = o; o.drone = d; o.state = 'air'; let path; if (o.dest.kind === 'spot') { d.drop = 6.2; d.line = 0; path = planCorridor(space, o.from, { ...o.dest, top: o.dest.y + 6.7 }, 1); } else path = lane(o.from, o.dest); go(d, o.dest, path); o.len = path.reduce((a, p, i) => i ? a + Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1], p[2] - path[i - 1][2]) : 0, 0);
  }
  function arrived(o, b) { o.state = 'ready'; o.box = b; if (b) { b.mine = o; b.wait = 1e9; } ctx.bus.emit('drone:arrived', { order: o }); }
  function stepOrder(o, dt) {
    o.t += dt; if (o.state === 'cook') { o.eta = 7 - o.t + 30; if (o.t > 7) { o.t = 0; launch(o); ctx.bus.emit('drone:launched', { order: o }); } }
    else if (o.state === 'air') { const d = o.drone; let L = 0, px = d.x, py = d.y, pz = d.z; for (let i = d.i; i < d.path.length; i++) { const q = d.path[i]; L += Math.hypot(q[0] - px, q[1] - py, q[2] - pz) / (i === d.path.length - 1 ? 3.6 : 10.5); [px, py, pz] = q; } o.eta = L; }
  }
  function take(o) { const i = orders.indexOf(o); if (i < 0 || o.state !== 'ready') return false; orders.splice(i, 1); o.state = 'done'; const b = o.box; if (b) { b.door = 1; b.mine = null; b.parcel = 0; b.wait = 0; ctx.audio?.play?.('door_open', { vol: 0.7, pitch: 1.4 }); rest(1.6).then(() => { b.door = 0; }); } return true; }

  const api = {
    list, boxes, orders, people, order, take, reserved: null, lane,
    /** Give the pilot this pad: whoever sits there takes the next job at once. */
    reserve(p) { api.reserved = p; if (!p) return; for (const d of list) if (d.at === p) { const q = sites.pads.find((x) => x !== p && !list.some((e) => e.at === x || e.to === x)); if (q) { Object.assign(d, { at: q, to: null, x: q.x, y: q.top + LEG, z: q.z, state: 'rest', t: 0, spin: 0 }); } else { list.splice(list.indexOf(d), 1); } } },
    update(dt) {
      for (let i = sleepers.length - 1; i >= 0; i--) if ((sleepers[i].t -= dt) <= 0) sleepers.splice(i, 1)[0].r();
      for (let i = list.length - 1; i >= 0; i--) { const d = list[i]; step(d, dt); if (d.extra && !d.order && d.at?.kind === 'pad' && near2(d, ctx.focus) > 200 * 200) list.splice(i, 1); }
      for (const b of boxes) visitor(b, dt); for (const o of [...orders]) stepOrder(o, dt);
    },
    draw(art, t) {
      const c = ctx.camera.position; for (const d of list) { const e = (d.x - c.x) ** 2 + (d.z - c.z) ** 2; art.drone(d, t + d.off, e < 420 * 420); if (d.parcel && e < 260 * 260) { if (d.state === 'lower' || d.line > 0) art.hang(d.x, d.y - 0.2, d.z, d.x, d.y - 0.42 - d.line, d.z, d.yaw, true); else art.parcel(d.x, d.y - 0.36, d.z, d.yaw, 0, 0); } else if (d.line > 0.05) art.line(d.x, d.y - 0.2, d.z, d.x, d.y - 0.3 - d.line, d.z); }
      const n = ctx.sun?.night || 0; for (const b of boxes) {
        const k = b.k, s = Math.sin(k.yaw), q = Math.cos(k.yaw), at = (x, z) => [k.x + x * q + z * s, k.z - x * s + z * q]; if ((k.x - c.x) ** 2 + (k.z - c.z) ** 2 > 150 * 150) continue;
        if (b.sink > 0) art.parcel(k.x, k.y + KIOSK_H - 0.12 + 0.3 * (b.sink * 2 - 1), k.z, k.yaw, 0, 0); if (b.parcel || b.open > 0.02) { const col = b.cell % 3, row = 1 + Math.floor(b.cell / 3), x = -0.79 + col * 0.45, y = k.y + 0.42 + row * 0.45; if (b.open > 0.02) { const [hx, hz] = at(x, 0.445); art.box(hx, y, hz, k.yaw, 0.4, 0.4, 0.012, 0x2a2119); if (b.parcel || b.mine) { const [px, pz] = at(x, 0.47); art.box(px, y - 0.06, pz, k.yaw, 0.26, 0.26, 0.06, 0x12a594); } const a = b.open * OPEN * 1.35, ex = x - 0.2 + Math.cos(a) * 0.2, ez = 0.45 + Math.sin(a) * 0.2, [dx, dz] = at(ex, ez); art.box(dx, y, dz, k.yaw - a, 0.4, 0.4, 0.02, 0xe8ece9); } const [lx, lz] = at(x + 0.15, 0.47); art.dot(lx, y + 0.13, lz, 0.16, b.mine ? 0xff9a3c : 0x35ff9a, 0.8); }
        art.dot(k.x, k.y + 2.72, k.z, 0.3 + 0.1 * Math.sin(t * 3 + k.index), 0x4df0dc, 0.25 + 0.5 * n);
      }
      for (const p of sites.pads) if ((p.x - c.x) ** 2 + (p.z - c.z) ** 2 < 330 * 330) { const busy = list.some((d) => d.to === p); for (let i = 0; i < 4; i++) { const a = p.yaw + i * Math.PI / 2 + 0.39; art.dot(p.x + Math.sin(a) * 2.05, p.y + 0.46, p.z + Math.cos(a) * 2.05, 0.32, 0xffb45a, (busy ? (Math.sin(t * 9 - i * 1.57) > 0 ? 1.6 : 0.2) : 0.55) * (0.35 + 0.65 * n)); } art.sock(p, space.wind.x, space.wind.z, space.wind.v, t); }
    },
  };
  return api;
}
