// Reusable driver: follows a route like a decent human. Racing line from an elastic band inside the road corridor, corner
// speeds from curvature with a braking pass, pure pursuit steering, dodging traffic, reverse-and-retry when wedged.
//   const h = createDriver(ctx, v, [[x,z]..] | null, opts);  h.update(dt) writes v.input;  h.done / h.failed / h.progress
// opts: speed (m/s cap), mode 'normal'|'race'|'chase'|'flee'|'cruise', loop, arrive (m), skill 0..1, boost, stop (brake at the end, default true),
//       rubber () => metres the AI is ahead of whoever it should stay close to (negative = behind), rubberK, warp (may be re-seated out of sight), onDone(h)
import { clamp, damp, wrapPi } from '../core/util.js';

const STEP = 4;
export const specOf = (v) => {
  const s = v.spec || {}; const g = s.grip ?? s.latGrip ?? 1; return {
    top: s.top ?? s.maxSpeed ?? s.topSpeed ?? s.vmax ?? 34, grip: g > 4 ? g : g * 9.5, brake: s.brake > 3 && s.brake < 30 ? s.brake : 9, acc: s.accel > 1 && s.accel < 30 ? s.accel : 6, halfL: v.halfL || 2.3, halfW: v.halfW || 0.95,
  };
};

/** Stand still without rolling back (the brake pedal is also reverse gear). */
export function hold(inp) { inp.throttle = 0; inp.brake = 0; inp.steer = 0; inp.boost = false; inp.handbrake = true; inp.hold = true; }

const hits = [], BEND = [0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.7, -1.7, 2.3, -2.3];
export function resample(pts, step = STEP) {
  const out = [[pts[0][0], pts[0][1]]]; let rest = step;
  for (let i = 1; i < pts.length; i++) { let ax = pts[i - 1][0], az = pts[i - 1][1]; const bx = pts[i][0], bz = pts[i][1]; let L = Math.hypot(bx - ax, bz - az); while (L >= rest) { const k = rest / L; ax += (bx - ax) * k; az += (bz - az) * k; out.push([ax, az]); L = Math.hypot(bx - ax, bz - az); rest = step; } rest -= L; }
  const e = pts[pts.length - 1], l = out[out.length - 1]; if (Math.hypot(e[0] - l[0], e[1] - l[1]) > step * 0.4) out.push([e[0], e[1]]); else if (out.length > 1) { l[0] = e[0]; l[1] = e[1]; }
  return out;
}

/** Racing (or lane-keeping) line through a route. Returns typed arrays x,z, corridor side room, target speed v, cumulative s. */
export function buildLine(ctx, route, { mode = 'normal', halfW = 1, grip = 9, brake = 8, top = 34, y = 0.5, graph = null, latK = 1, exact = false, water = false } = {}) {
  let C = resample(route, STEP); if (C.length < 2) C = [C[0], [C[0][0] + 0.5, C[0][1] + 0.5]]; const n = C.length, normal = mode === 'normal' || mode === 'cruise';
  const nx = new Float32Array(n), nz = new Float32Array(n), lo = new Float32Array(n), hi = new Float32Array(n), pref = new Float32Array(n), o = new Float32Array(n), tun = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const p = C[Math.max(0, i - 1)], q = C[Math.min(n - 1, i + 1)], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, fx = (q[0] - p[0]) / d, fz = (q[1] - p[1]) / d; nx[i] = -fz; nz[i] = fx; // right normal
    const hit = graph?.nearestLane(C[i][0], C[i][1], Math.atan2(fx, fz), 16); let half = 3.6, want = 0, base = 0;
    if (hit) { const l = hit.seg.link; tun[i] = l.tunnel ? 1 : 0; const along = Math.abs(hit.fx * fx + hit.fz * fz), same = hit.fx * fx + hit.fz * fz > 0; if (along > 0.7) { half = l.half; // lateral position of the road centre relative to this route point, + = right
      const cx = hit.x - (-hit.fz) * hit.seg.off, cz = hit.z - hit.fx * hit.seg.off; base = clamp((cx - C[i][0]) * nx[i] + (cz - C[i][1]) * nz[i], -8, 8); want = same ? base + l.segs[Math.min(l.lanes - 1, l.lanes > 1 ? 1 : 0)].off : base + half * 0.5; } else half = Math.min(l.half, 4); }
    if (exact) { half = halfW + 0.9; base = want = 0; } if (water) { half = 9; base = want = 0; } const room = Math.max(0.3, half - halfW - 0.35); lo[i] = base - room; hi[i] = base + room; pref[i] = clamp(want, lo[i], hi[i]); o[i] = normal ? pref[i] : clamp(0, lo[i], hi[i]);
  }
  // Walls, bollards, poles: shrink the corridor where a car-wide circle would touch something solid.
  const px = (i, k) => C[i][0] + nx[i] * k, pz = (i, k) => C[i][1] + nz[i] * k, col = water ? null : ctx.colliders;
  if (water && ctx.mapq?.coastDist) for (let i = 0; i < n; i++) for (const side of [-1, 1]) for (let guard = 0; guard < 10; guard++) { const k = side < 0 ? lo[i] : hi[i]; if (ctx.mapq.coastDist(px(i, k), pz(i, k)) < -halfW - 3) break; if (side < 0) lo[i] = Math.min(hi[i], k + 1.6); else hi[i] = Math.max(lo[i], k - 1.6); }
  if (col) for (let i = 0; i < n; i++) for (const side of [-1, 1]) for (let guard = 0; guard < 6; guard++) {
    const k = side < 0 ? lo[i] : hi[i]; col.circle(px(i, k), pz(i, k), halfW + 0.35, y, hits); if (!hits.some((h) => !h.obj.breakable && h.obj.tag !== 'vehicle')) break;
    if (side < 0) lo[i] = Math.min(k + 0.7, 0.3 + (lo[i] + hi[i]) / 2); else hi[i] = Math.max(k - 0.7, (lo[i] + hi[i]) / 2 - 0.3);
  }
  for (let i = 0; i < n; i++) { if (lo[i] > hi[i]) lo[i] = hi[i] = (lo[i] + hi[i]) / 2; o[i] = clamp(o[i], lo[i], hi[i]); }
  const pull = normal ? 0.1 : mode === 'race' ? 0.0015 : 0.008;
  for (const st of normal ? [2, 1] : [8, 4, 2, 1]) for (let it = 0; it < (normal ? 14 : 40); it++) for (let i = st; i < n - st; i++) {
    const mx = (px(i - st, o[i - st]) + px(i + st, o[i + st])) / 2 - C[i][0], mz = (pz(i - st, o[i - st]) + pz(i + st, o[i + st])) / 2 - C[i][1]; const t = mx * nx[i] + mz * nz[i];
    o[i] = clamp(o[i] + (t - o[i]) * 0.65 + (pref[i] - o[i]) * pull, lo[i], hi[i]);
  }
  const L = { n, x: new Float32Array(n), z: new Float32Array(n), v: new Float32Array(n), s: new Float32Array(n), left: new Float32Array(n), right: new Float32Array(n), k: new Float32Array(n), tunnel: tun };
  for (let i = 0; i < n; i++) { L.x[i] = px(i, o[i]); L.z[i] = pz(i, o[i]); L.left[i] = o[i] - lo[i]; L.right[i] = hi[i] - o[i]; if (i) L.s[i] = L.s[i - 1] + Math.hypot(L.x[i] - L.x[i - 1], L.z[i] - L.z[i - 1]); }
  // Round off what clamping left angular.
  for (let it = 0; it < 3; it++) for (let i = 1; i < n - 1; i++) { L.x[i] += ((L.x[i - 1] + L.x[i + 1]) / 2 - L.x[i]) * 0.4; L.z[i] += ((L.z[i - 1] + L.z[i + 1]) / 2 - L.z[i]) * 0.4; }
  const a = normal ? 3.2 : grip * 0.82 * latK, b = normal ? 3 : brake * 0.62;
  for (let i = 0; i < n; i++) {
    const p = Math.max(0, i - 2), q = Math.min(n - 1, i + 2); const ax = L.x[i] - L.x[p], az = L.z[i] - L.z[p], bx = L.x[q] - L.x[i], bz = L.z[q] - L.z[i], la = Math.hypot(ax, az), lb = Math.hypot(bx, bz);
    L.k[i] = la > 0.5 && lb > 0.5 ? Math.atan2(ax * bz - az * bx, ax * bx + az * bz) / ((la + lb) / 2) : 0; L.v[i] = Math.min(top, Math.max(normal ? 4 : 6, Math.sqrt(a / Math.max(1e-4, Math.abs(L.k[i])))));
  }
  for (let i = n - 2; i >= 0; i--) L.v[i] = Math.min(L.v[i], Math.sqrt(L.v[i + 1] ** 2 + 2 * b * (L.s[i + 1] - L.s[i])));
  return L;
}

export function createDriver(ctx, v, route, opts = {}, env = {}) {
  const S = specOf(v), graph = env.graph || null; let line = null, idx = 0, dodge = 0, stuckT = 0, revT = 0, revSteer = 0, wedge = 0, noProg = 0, bestIdx = 0, offT = 0, steer = 0, hb = 0, replanT = 0, goal = null, wiggle = 0;
  const seed = (v.id || 1) * 12.9898; const h = {
    v, opts, mode: opts.mode || 'normal', done: false, failed: false, progress: 0, index: 0, warps: 0, reverses: 0, blockedBy: null, speedMul: 1, state: 'drive',
    get line() { return line; }, get remaining() { return line ? line.s[line.n - 1] - line.s[idx] : 0; },
    setRoute(r) { h.route = r; line = r && r.length > 1 ? buildLine(ctx, r, { mode: h.mode, halfW: S.halfW, grip: S.grip * (0.86 + 0.14 * (opts.skill ?? 0.85)), brake: S.brake, top: Math.min(S.top * 1.05, opts.speed ?? S.top), y: (v.pos?.y ?? 0) + 0.5, graph, latK: opts.latK ?? 1, exact: !!opts.exact, water: !!opts.water }) : null; idx = 0; bestIdx = 0; noProg = 0; h.done = false; if (line) idx = nearestIdx(true); },
    /** Dynamic goal for chasers: {x,z,vx?,vz?}; `direct` = ignore the road graph and aim straight at it. */
    setGoal(x, z, o = {}) { goal = goal || {}; goal.x = x; goal.z = z; goal.vx = o.vx || 0; goal.vz = o.vz || 0; goal.direct = !!o.direct; goal.speed = o.speed; goal.stop = !!o.stop; },
    clearGoal() { goal = null; }, forceReplan() { replanT = 0; },
    cancel() { h.done = true; const i = v.input; i.throttle = 0; i.brake = 0; i.steer = 0; i.handbrake = false; i.boost = false; i.hold = false; },
    update,
  };
  const dist = (i) => (line.x[i] - v.pos.x) ** 2 + (line.z[i] - v.pos.z) ** 2;
  function nearestIdx(full) { let b = idx, bd = 1e18; // `full` looks around the current spot first: a multi-lap route passes the same place more than once
    const from = Math.max(0, idx - (full ? 25 : 6)), to = Math.min(line.n, idx + (full ? 80 : 26)); for (let i = from; i < to; i++) { const d = dist(i); if (d < bd) { bd = d; b = i; } } if (full && bd > 1600) for (let i = 0; i < line.n; i++) { const d = dist(i); if (d < bd * 0.5) { bd = d; b = i; } } return b; }
  function replan() {
    const q = ctx.mapq; if (!q?.route || !goal) return; let gx = goal.x + goal.vx * 1.2, gz = goal.z + goal.vz * 1.2; let r = null; try { r = q.route(v.pos.x, v.pos.z, gx, gz); } catch { r = null; }
    if (!r || r.length < 2) r = [[v.pos.x, v.pos.z], [goal.x, goal.z]];
    // Join the route where it is nearest *ahead* so we do not double back to its first vertex.
    let k = 0, bd = 1e9; const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw); for (let i = 0; i < Math.min(r.length - 1, 4); i++) { const d = Math.hypot(r[i][0] - v.pos.x, r[i][1] - v.pos.z) - 3 * Math.sign((r[i][0] - v.pos.x) * fx + (r[i][1] - v.pos.z) * fz); if (d < bd) { bd = d; k = i; } }
    r = r.slice(k); if (Math.hypot(r[0][0] - v.pos.x, r[0][1] - v.pos.z) > 3) r.unshift([v.pos.x, v.pos.z]); h.setRoute(r);
  }
  /** Cars ahead: pick a side to pass or slow down. Returns speed cap, sets dodge. */
  function traffic(dt, room, fx, fz, sp) {
    let cap = 99, want = 0, bestD = 1e9; h.blockedBy = null; const list = ctx.vehicles?.list || [], T = h.mode === 'normal' ? 1.6 : 1.9, R = 9 + sp * T, rx = -fz, rz = fx;
    for (const o of list) {
      if (o === v || o === opts.ignore || (h.ram && o === h.ram) || o.isBoat !== v.isBoat) continue; const dx = o.pos.x - v.pos.x, dz = o.pos.z - v.pos.z; if (dx * dx + dz * dz > R * R) continue; if (Math.abs((o.pos.y || 0) - (v.pos.y || 0)) > 3) continue;
      const f = dx * fx + dz * fz, l = dx * rx + dz * rz; if (f < 0.5) continue; const ovx = o.vel?.x || 0, ovz = o.vel?.z || 0, of = ovx * fx + ovz * fz, ol = ovx * rx + ovz * rz, clos = sp - of; if (clos < 0.3 && f > 6) continue;
      const oy = Math.abs(Math.cos((o.yaw || 0) - v.yaw)), hw = (o.halfW || 1) * oy + (o.halfL || 2.3) * Math.sqrt(1 - oy * oy), hl = (o.halfL || 2.3) * oy + (o.halfW || 1) * Math.sqrt(1 - oy * oy); const gap = Math.max(0.1, f - S.halfL - hl), ttc = gap / Math.max(0.5, clos); if (ttc > T + 0.6) continue;
      const lat = l + clamp(ol * ttc, -4, 4) * 0.7, need = S.halfW + hw + (h.mode === 'normal' ? 0.6 : 0.45); if (Math.abs(lat - dodge * 0) >= need) continue;
      const L = lat - need, Rr = lat + need, okL = L > -room.left - 0.2, okR = Rr < room.right + 0.2; let side = okL && okR ? (Math.abs(L - dodge) < Math.abs(Rr - dodge) ? L : Rr) : okL ? L : okR ? Rr : null;
      if (side === null || (Math.abs(side) > 1.2 && ttc < 0.35)) { cap = Math.min(cap, Math.max(0, of) + Math.sqrt(Math.max(0, 2 * S.brake * 0.6 * (gap - 1.2)))); h.blockedBy = o; if (side === null) side = Math.abs(room.left) > room.right ? -room.left : room.right; }
      if (gap < bestD) { bestD = gap; want = side; }
    }
    dodge = damp(dodge, want, want ? 4.5 : 1.6, dt); return cap;
  }
  function drivePoint(dt, tx, tz, vt, sp, fsp, direct) {
    const inp = v.input, a = wrapPi(Math.atan2(tx - v.pos.x, tz - v.pos.z) - v.yaw); // + = target on the left (yaw grows anticlockwise seen from above with z south)
    const Ld = Math.max(3, Math.hypot(tx - v.pos.x, tz - v.pos.z));
    if (Math.abs(a) > 1.75 && sp < 7 && !v.isBoat && Ld < 40) { // three-point turn
      wiggle = Math.min(2, wiggle + dt); if (Math.floor(wiggle * 0.8) % 2 === 0 || fsp < -5) { inp.throttle = 0.75; inp.brake = 0; steer = -Math.sign(a); } else { inp.throttle = 0; inp.brake = 1; steer = Math.sign(a); }
      if (wiggle >= 2) wiggle = 0; inp.steer = steer; inp.handbrake = false; inp.boost = false; return;
    }
    wiggle = 0; const kappa = 2 * Math.sin(clamp(a, -1.5, 1.5)) / Ld, wantRate = kappa * Math.max(4, sp), rate = v.yawRate || 0; let st = -(a * (1.9 - clamp(sp / 45) * 0.8) + (wantRate - rate) * 0.16); st = clamp(st, -1, 1);
    steer = damp(steer, st, 16, dt); inp.steer = steer;
    const slip = sp > 3 ? wrapPi(Math.atan2(v.vel.x, v.vel.z) - v.yaw) : 0; const over = fsp - vt; hb = Math.max(0, hb - dt);
    if (h.mode !== 'normal' && !v.isBoat && Math.abs(a) > 0.75 && sp > 11 && Math.abs(slip) < 0.35 && hb <= 0 && over > 1) hb = 0.35; inp.handbrake = hb > 0.05 && !v.isBoat;
    if (over > 0.6) { inp.throttle = 0; inp.brake = clamp(over * 0.22 + 0.05); } else { inp.brake = 0; inp.throttle = clamp(0.25 - over * 0.3) * (Math.abs(slip) > 0.5 ? 0.6 : 1); }
    if (vt < 0.4 && sp < 1.2) { if (v.isBoat) { inp.throttle = 0; inp.brake = 0; } else { hold(inp); return; } } inp.hold = false;
    inp.boost = !!(opts.boost && over < -5 && Math.abs(a) < 0.12 && (v.boost ?? 0) > 0.25);
  }
  function update(dt) {
    if (h.done || dt <= 0) return; const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw), sp = Math.hypot(v.vel.x, v.vel.z), fsp = v.vel.x * fx + v.vel.z * fz, inp = v.input;
    if (goal && !goal.direct && !v.isBoat) { replanT -= dt; const drift = h.route && line ? Math.hypot(h.route[h.route.length - 1][0] - goal.x, h.route[h.route.length - 1][1] - goal.z) : 1e9; if ((replanT <= 0 && drift > 14) || !line) { replanT = 0.9 + ((v.id || 0) % 7) * 0.12; replan(); } }
    const direct = goal && (goal.direct || v.isBoat); if (!direct && !line) { inp.throttle = 0; inp.brake = 0.5; return; }
    let mul = h.speedMul; if (opts.rubber) { const lead = opts.rubber() || 0, K = opts.rubberK ?? 1; mul *= lead > 0 ? 1 - K * Math.min(0.22, Math.max(0, lead - 12) * 0.0022) : 1 + K * Math.min(0.16, Math.max(0, -lead - 10) * 0.0022); }
    // Wedged: reverse with opposite lock, then retry on a slightly different line.
    if (revT > 0) { revT -= dt; h.state = 'reverse'; inp.hold = false; inp.throttle = 0; inp.brake = 1; inp.handbrake = false; inp.boost = false; inp.steer = revSteer; if (revT <= 0) { stuckT = 0; if (line) idx = nearestIdx(true); } return; }
    h.state = 'drive'; let tx, tz, vt, room;
    if (direct) { const d = Math.hypot(goal.x - v.pos.x, goal.z - v.pos.z), T = clamp(d / Math.max(12, sp + 6), 0, 1.4); tx = goal.x + goal.vx * T; tz = goal.z + goal.vz * T; vt = Math.min(goal.speed ?? S.top, opts.speed ?? S.top); if (goal.stop) vt = Math.min(vt, Math.sqrt(2 * S.brake * 0.5 * Math.max(0, d - 2)));
      if (v.isBoat && ctx.mapq?.coastDist) { const R = 14 + sp * 1.3, w0 = Math.atan2(tx - v.pos.x, tz - v.pos.z), open = (q) => ctx.mapq.coastDist(v.pos.x + Math.sin(q) * R, v.pos.z + Math.cos(q) * R) < -5 && ctx.mapq.coastDist(v.pos.x + Math.sin(q) * R * 0.5, v.pos.z + Math.cos(q) * R * 0.5) < -4; if (d > R * 0.7 && !open(w0)) for (const q of BEND) if (open(w0 + q)) { tx = v.pos.x + Math.sin(w0 + q) * R; tz = v.pos.z + Math.cos(w0 + q) * R; break; } }
      const a = Math.abs(wrapPi(Math.atan2(tx - v.pos.x, tz - v.pos.z) - v.yaw)); vt = Math.min(vt, a > 0.5 ? Math.max(8, S.grip * 0.9 * d / Math.max(4, sp) / a) : 99); room = { left: 3, right: 3 }; }
    else {
      idx = nearestIdx(false); if (dist(idx) > 900) { offT += dt; if (offT > 0.5) { idx = nearestIdx(true); offT = 0; } } if (idx > bestIdx) { bestIdx = idx; noProg = 0; } else noProg += dt;
      h.index = idx; h.progress = line.s[idx]; const end = line.s[line.n - 1], left = end - line.s[idx];
      if (left < (opts.arrive ?? 6) || (idx >= line.n - 2)) { if (opts.loop && !goal) { idx = 0; bestIdx = 0; h.laps = (h.laps || 0) + 1; } else if (!goal) { if (opts.stop === false || sp < 1.5) { h.done = true; if (opts.stop === false || v.isBoat) { inp.throttle = 0; inp.steer = 0; inp.brake = 0; } else hold(inp); opts.onDone?.(h); return; } } }
      const look = h.mode === 'normal' ? clamp(3.6 + sp * 0.5, 5, 15) : clamp(4.2 + sp * 0.42, 6, 22); let j = idx; while (j < line.n - 1 && line.s[j] - line.s[idx] < look) j++; if (opts.loop && j >= line.n - 1) j = (j + 1) % line.n;
      tx = line.x[j]; tz = line.z[j]; if (j === line.n - 1 && !opts.loop) { const e = line.n - 1, q = Math.max(0, e - 2), L = Math.hypot(line.x[e] - line.x[q], line.z[e] - line.z[q]) || 1, ex = look - (end - line.s[idx]); tx += (line.x[e] - line.x[q]) / L * ex; tz += (line.z[e] - line.z[q]) / L * ex; }
      const ahead = Math.min(line.n - 1, idx + Math.ceil(sp * 0.12 / STEP)); vt = Math.min(line.v[idx], line.v[ahead]) * mul; const off = Math.sqrt(dist(idx)); if (off > 5) vt = Math.min(vt, 16);
      if (opts.stop !== false && !opts.loop && !goal) vt = Math.min(vt, Math.sqrt(2 * S.brake * 0.45 * Math.max(0, left - 1.5)) + 0.8); room = { left: line.left[Math.min(line.n - 1, idx + 3)], right: line.right[Math.min(line.n - 1, idx + 3)] };
    }
    vt = Math.min(vt, (opts.speed ?? 99) * Math.max(1, mul));
    let hx = tx - v.pos.x, hz = tz - v.pos.z; const hl = Math.hypot(hx, hz) || 1; hx /= hl; hz /= hl; const cap = traffic(dt, room, hx, hz, sp); if (Math.abs(dodge) > 0.05) { tx += -hz * dodge; tz += hx * dodge; }
    vt = Math.min(vt, cap); drivePoint(dt, tx, tz, vt, sp, fsp, direct);
    const pushing = sp < 1.1 && ((inp.throttle > 0.2 && vt > 2) || (h.blockedBy && h.mode !== 'cruise' && !goal?.stop)); stuckT = pushing ? stuckT + dt : Math.max(0, stuckT - dt * 2); wedge = Math.max(0, wedge - dt * 0.12);
    const patient = h.blockedBy && h.mode === 'normal' ? 6 : 0.9;
    if (stuckT > patient || (noProg > 14 && !goal && vt > 2)) {
      h.reverses++; wedge++; noProg = 0; revT = 0.9 + Math.min(1.6, wedge * 0.35); const a = wrapPi(Math.atan2(tx - v.pos.x, tz - v.pos.z) - v.yaw); revSteer = clamp(Math.sign(a || Math.sin(seed)) * (wedge % 3 === 2 ? -0.5 : 0.85), -1, 1);
      if (wedge > 4) { wedge = 0; if (opts.warp !== false && line && !goal && (!env.visible || !env.visible(v.pos.x, v.pos.z)) && env.warp) { const j = Math.min(line.n - 2, idx + 3); env.warp(v, line.x[j], line.z[j], Math.atan2(line.x[j + 1] - line.x[j], line.z[j + 1] - line.z[j])); h.warps++; revT = 0; } else if (opts.giveUp) { h.failed = true; h.done = true; opts.onDone?.(h); } }
    }
  }
  if (route) h.setRoute(route); return h;
}
