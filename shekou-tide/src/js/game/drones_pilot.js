// DRONES · you at the sticks: input → flight model → camera, sound, knocks, near passes, soft borders, and the parcel on its line.
//   begin({pad | x,y,z,yaw, parcel, mode:'free'|'job'})  end()  give() (hang a parcel)  drop()  respawn()
//   bus: drone:start {pad}, drone:end {}, drone:bump {v}, drone:near {gap, speed, kind, points}, drone:wet {}
import * as THREE from 'three';
import { clamp, damp, lerp, smooth, wrapPi } from '../core/util.js';
import { spring } from './camera.js';
import { FLY, LINE, makeDrone, makeParcel, stepDrone, stepParcel, windAt } from './drones_flight.js';

const H = 1 / 120;
export const VIEW = { dist: 4.3, distLoad: 5.3, distSpeed: 1.9, rise: 1.0, fov: 62, fovSpeed: 15, fovFpv: 82, pivot: 15, pivotY: 11, pitch: -0.2, land: -0.62, sweep: 1.15 };

export function createPilot(ctx, space, sites, fleet) {
  const P = { active: false, mode: 'free', view: 'chase', s: null, p: null, pad: null, free: false, aim: 0, tilt: VIEW.pitch, target: null, wind: space.wind, stats: null, safe: null, busy: false, phase: 0, clear: 9, holdT: 0 };
  const env = { floor: space.floor, contacts: space.contacts, wind: space.wind }, I = { x: 0, y: 0, up: 0, aim: 0, boost: false, arm: true }, B = ctx.MAP?.bounds || { minX: -940, maxX: 940, minZ: -1026, maxZ: 1406 };
  let acc = 0, idle = 9, first = true, near = null, nearCool = 0, underRef = null, warnT = 0, lowT = 0, shaky = 0, prevV = 0, thump = 0; const px = { x: 0, v: 0 }, py = { x: 0, v: 0 }, pz = { x: 0, v: 0 }, fov = { x: 62, v: 0 }, dist = { x: 5, v: 0 }, pivot = new THREE.Vector3(), eye = new THREE.Vector3(), look = new THREE.Vector3(), bank = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1); let arm = 1, roll = 0;
  const say = (text, icon = 'drone') => ctx.bus.emit('toast', { text, icon }), play = (n, o) => ctx.audio?.play?.(n, o);

  function begin(o = {}) {
    if (P.active) quiet(); const pad = o.pad || null, at = pad || o; P.s = makeDrone({ x: at.x, y: (pad ? pad.top : at.y) + FLY.leg, z: at.z, yaw: o.yaw ?? at.yaw ?? 0 }); P.mode = o.mode || 'free'; P.pad = pad; P.aim = P.s.yaw; P.tilt = VIEW.pitch; P.active = true; P.p = null; P.free = false; P.target = null; P.view = P.view || 'chase'; P.safe = { x: P.s.x, y: P.s.y, z: P.s.z, yaw: P.aim };
    if (!pad) { P.s.landed = false; P.s.spin = 1; P.s.holdY = P.s.y; } P.stats = { t: 0, dist: 0, top: 0, near: 0, bumps: 0, worst: 0, maxY: 0 }; acc = 0; idle = 9; first = true; near = null; underRef = null; shaky = 0; arm = 1; fleet.reserve(pad); if (o.parcel) give();
    const pl = ctx.player, close = pl?.pos && Math.hypot(pl.pos.x - P.s.x, pl.pos.z - P.s.z) < 30; pl?.setControl?.(false); pl?.pose?.('phone', 'phone'); if (close && pl.pos) pl.yaw = Math.atan2(P.s.x - pl.pos.x, P.s.z - pl.pos.z); if (ctx.cam) { ctx.cam.guest = camera; ctx.cam.guestIn = close ? 1.1 : 0; }
    ctx.bus.emit('drone:start', { pad }); play('ui_ok'); return P;
  }
  function quiet() { P.active = false; P.s = P.p = P.target = null; fleet.reserve(null); if (ctx.cam) { ctx.cam.guest = null; ctx.cam.snap?.(); } ctx.player?.pose?.(null); ctx.player?.setControl?.(true); if (ctx.pipeline?.fx) ctx.pipeline.fx.speed = 0; }
  function end() { if (!P.active) return; const f = ctx.player?.pos; quiet(); if (f) ctx.focus.set(f.x, f.y, f.z); ctx.bus.emit('drone:end', {}); }
  /** Hand the sticks back with a short blink, because the drone may be a kilometre away. */
  async function leave() { if (P.busy || !P.active) return; P.busy = true; try { await ctx.ui?.fade?.(1, 0.28); } catch { /* no ui */ } end(); try { await ctx.ui?.fade?.(0, 0.35); } catch { /* no ui */ } P.busy = false; }
  function give() { P.p = makeParcel(P.s); if (P.s.landed) { P.p.x += Math.sin(P.s.yaw) * 0.75; P.p.z += Math.cos(P.s.yaw) * 0.75; P.p.y = P.s.y; } P.p.ground = P.s.landed; P.free = false; P.s.load = 1; }
  function drop() { if (!P.p || P.free) return false; P.free = true; P.p.length = 1e6; P.s.load = 0; P.s.vy += 0.5; play('shift', { vol: 0.8, pitch: 1.4 }); return true; }
  const take = () => { const p = P.p; P.p = null; P.free = false; P.s.load = 0; return p; };
  function mark() { const s = P.s; P.safe = { x: s.x, y: s.y, z: s.z, yaw: P.aim }; }
  function respawn(why) { const q = P.safe, s = P.s, had = !!P.p, b = s.battery; const n = makeDrone({ x: q.x, y: q.y + 0.4, z: q.z, yaw: q.yaw, landed: false }); n.spin = 1; n.holdY = q.y + 0.4; n.hold = { x: q.x, z: q.z }; n.battery = Math.max(b, 0.15); n.bumps = s.bumps; P.s = n; P.aim = q.yaw; if (had) give(); first = true; near = null; if (why) say(why, 'reset'); play('whoosh', { pitch: 0.8 }); ctx.bus.emit('drone:wet', { why }); }

  // ───────────────────────────── one frame ─────────────────────────────
  function read(dt) {
    const N = ctx.input, a = N.axis, pad = N.device === 'pad', on = N.enabled !== false; I.x = a.moveX; I.y = a.moveY; I.up = on ? clamp((N.down('jump') ? 1 : 0) - (N.down('lookback') ? 1 : 0) + (pad ? a.throttle - a.brake : 0), -1, 1) : 0; I.boost = on && (N.down('sprint') || N.down('boost'));
    const lx = a.lookX, ly = a.lookY; if (Math.abs(lx) + Math.abs(ly) > 1e-4) idle = 0; else idle += dt; P.aim = wrapPi(P.aim - lx); P.tilt = clamp(P.tilt - ly, -1.25, 0.55);
    // with nobody on the camera, steering sweeps the nose round as well: one thumb flies a whole curve
    const s = P.s, v = s.speed; if (idle > 0.35) P.aim = wrapPi(P.aim - I.x * VIEW.sweep * smooth(3.5, 13, v) * (I.y < -0.3 ? -0.4 : 1) * dt);
    if (idle > 1.4 && ctx.settings?.autoCam !== false) { let want = P.p || s.agl < 14 ? lerp(VIEW.pitch, -0.3, clamp(s.agl / 14)) : VIEW.pitch; const T = P.target; if (T) { const d = Math.hypot(T.x - s.x, T.z - s.z), h = s.y - T.y; if (d < 16 && h > 0.5) want = lerp(want, VIEW.land, smooth(16, 5, d) * smooth(0.5, 5, h)); } P.tilt = damp(P.tilt, want, 1.5, dt); }
    I.aim = P.aim; const T = P.target; I.pace = 0; if (T?.vehicle) { const d = Math.hypot(T.x - s.x, T.z - s.z), hh = Math.abs(s.y - T.y); I.pace = smooth(17, 7, d) * smooth(14, 8, hh); I.paceX = T.vx; I.paceZ = T.vz; }
  }
  /** Hands off just above the spot: the parked drone eases itself over the middle, so the last half metre is about patience, not pixels. */
  function assist(dt) { const s = P.s, T = P.target, h = s.hold; if (!T || !h || s.y - T.y > 7 || I.x || I.y) return; const dx = T.x - s.x, dz = T.z - s.z, d = Math.hypot(dx, dz); if (d > 2.4 && !(T.vehicle && d < 4) || d < 0.03) return; const q = Math.min(1, dt * 0.95); h.x += dx * q; h.z += dz * q; }
  function borders(dt) { // the signal fades instead of a wall
    const s = P.s, m = 12, ox = s.x < B.minX + m ? s.x - B.minX - m : s.x > B.maxX - m ? s.x - B.maxX + m : 0, oz = s.z < B.minZ + m ? s.z - B.minZ - m : s.z > B.maxZ - m ? s.z - B.maxZ + m : 0; const k = 0.95; if (ox) s.vx -= clamp(ox * k + s.vx * (s.vx * ox > 0 ? 0.9 : 0), -26, 26) * dt; if (oz) s.vz -= clamp(oz * k + s.vz * (s.vz * oz > 0 ? 0.9 : 0), -26, 26) * dt;
    warnT -= dt; if ((ox || oz) && warnT <= 0) { warnT = 6; say('信号变弱了，往城里飞'); } else if (s.y > FLY.ceiling - 9 && warnT <= 0) { warnT = 9; say('到限高了，再高就是飞机的地盘'); }
  }
  function scoreAir(dt) {
    const s = P.s; nearCool -= dt; const c = space.clearance(s.x, s.y, s.z, 3), gap = c.d - 0.55; P.clear = gap; const fast = s.speed > 7.5;
    if (fast && gap < 1.35 && !s.blocked) { if (!near) near = { gap, v: s.speed, t: 0, ref: c.ref }; near.t += dt; near.gap = Math.min(near.gap, gap); near.v = Math.max(near.v, s.speed); if (c.ref) near.ref = c.ref; } else if (near && (gap > 1.7 || !fast)) { const n = near; near = null; if (s.hitT > 0.7 && nearCool <= 0) { nearCool = 0.55; const pts = Math.round((30 + 70 * clamp(1 - n.gap / 1.35)) * clamp(n.v / 13, 0.7, 1.8)); near = null; praise('贴边飞过', pts, n.gap, n.v, 'near'); } }
    if (s.hitT < 0.1) near = null; const o = space.under(s.x, s.y, s.z, 6); if (o && s.speed > 6) { if (underRef !== o.ref) { underRef = o.ref; P.underT = 0; } } else if (!o && underRef) { if (s.hitT > 0.8) praise('穿桥洞', Math.round(70 + s.speed * 3), 1, s.speed, 'under'); underRef = null; }
  }
  function praise(name, points, gap, speed, kind) { P.stats.near++; ctx.bus.emit('drone:near', { name, points, gap, speed, kind }); play('whoosh', { vol: 0.75, pitch: 1.1 + speed / 60 }); }
  function update(dt) {
    if (!P.active || dt <= 0) return; const s0 = P.s; read(dt); space.begin(s0.x, s0.z); const wn = ctx.seasons?.wind, str = clamp((wn?.strength ?? 0.16 + (ctx.weather?.rain || 0) * 0.35) * (P.mode === 'free' ? 0.8 : 1) + (P.windAdd || 0)); windAt(ctx.clock.t, wn && (wn.x || wn.z) ? wn : { x: -0.6, z: -0.8 }, str, s0.y, space.wind); P.gust = space.wind.v;
    acc = Math.min(acc + dt, 0.1); let bump = 0, touch = 0, jolt = 0; while (acc >= H) { acc -= H; stepDrone(P.s, I, H, env); borders(H); assist(H); if (P.p) { stepParcel(P.p, P.free ? GONE : P.s, H, env); jolt = Math.max(jolt, P.p.hit); } bump = Math.max(bump, P.s.bump); touch = Math.max(touch, P.s.touch); }
    const s = P.s, S = P.stats; P.phase += dt * (6 + 38 * s.spin); S.t += dt; S.dist += Math.hypot(s.vx, s.vy, s.vz) * dt; S.top = Math.max(S.top, s.speed); S.maxY = Math.max(S.maxY, s.y); if (P.p) S.worst = Math.max(S.worst, P.p.swing); P.jolt = jolt;
    if (bump > 1.2 && thump <= 0) { thump = 0.22; const k = clamp(bump / 12); ctx.cam?.shake?.(0.18 + k * 0.5); play('thud', { vol: 0.35 + k * 0.6, pitch: 1.5 - k * 0.4 }); if (bump > 5) play('clatter', { vol: k * 0.6, pitch: 1.4 }); S.bumps++; ctx.bus.emit('drone:bump', { v: bump }); } thump -= dt;
    if (touch > 0.25 && s.airT > 0.5) play('susp', { vol: clamp(0.2 + touch * 0.18), pitch: 1.7 }); if (s.airT > 0.4) scoreAir(dt);
    if (s.floorRef === 'water' && s.y - FLY.leg < s.floor + 0.12) { ctx.water?.splash?.(s.x, s.z, 0.5); play('splash_small'); respawn('桨叶进水了，换一架备用的'); return; }
    // batteries: a pad swaps the pack while you wait
    if (s.landed && s.floorRef?.tag === 'pad' && s.battery < 0.98) { P.holdT += dt; if (P.holdT > 0.8) { s.battery = Math.min(1, s.battery + dt * 0.45); if (s.battery >= 0.98) { play('good'); say('换好电池了', 'check'); } } } else P.holdT = 0; if (s.landed && (s.floorRef?.tag === 'pad' || !P.p)) mark();
    lowT -= dt; if (s.battery < 0.2 && lowT <= 0) { lowT = s.battery < 0.08 ? 2.5 : 8; play('beep', { pitch: 1.3 }); if (lowT > 5) say('电量不多了，找个起降坪落一下'); } if (s.battery <= 0 && s.landed && !(s.floorRef?.tag === 'pad')) { s.battery = 0.35; say('小潮派人来换了块电池，记你账上', 'check'); }
    const N = ctx.input; if (N.enabled !== false) { if (N.pressed('camera')) { P.view = P.view === 'fpv' ? 'chase' : 'fpv'; first = true; ctx.cam.guestIn = 0.3; play('ui_move'); } if (N.pressed('reset')) respawn('回到上一个稳妥的地方'); if (N.pressed('radio')) photo(); if ((P.wantOut || N.pressed('enter')) && P.mode === 'free') { N.consume?.('enter'); leave(); } } P.wantOut = false;
  }
  const GONE = { x: 0, y: 0, z: 0, vx: 0, vz: 0, vy: 0, landed: true };
  /** Landscapes only: no hovering in front of people's windows. */
  function photo() { const s = P.s; if (s.agl < 7 && s.y < 14) return say('飞高一点再拍：拍风景，不拍人', 'camera'); const c = space.clearance(s.x, s.y, s.z, 9); if (c.ref && c.ref.tag === 'building' && c.d < 8.5) return say('离窗户太近了，退远一点再拍', 'camera'); ctx.ui?.openPhoto?.(); }

  // ───────────────────────────── camera ─────────────────────────────
  function camera(dt, rig) {
    const s = P.s; if (!s) return; const k = clamp(s.speed / 26), kick = ctx.settings?.fovKick ?? 0.7, sy = Math.sin(P.aim), cy = Math.cos(P.aim); if (first) { px.x = s.x; py.x = s.y; pz.x = s.z; px.v = py.v = pz.v = 0; dist.x = VIEW.dist; dist.v = 0; arm = 1; first = false; }
    spring(px, s.x, VIEW.pivot, dt); spring(py, s.y, VIEW.pivotY, dt); spring(pz, s.z, VIEW.pivot, dt); if (Math.hypot(px.x - s.x, pz.x - s.z) > 9) { px.x = s.x; pz.x = s.z; }
    const cp = Math.cos(P.tilt), sp = Math.sin(P.tilt); let F;
    if (P.view === 'fpv') { eye.set(s.x + sy * 0.34, s.y - 0.06, s.z + cy * 0.34); look.set(eye.x + sy * cp * 10, eye.y + sp * 10 + 1.0, eye.z + cy * cp * 10); spring(fov, VIEW.fovFpv + k * 9 * kick, 4, dt); F = fov.x; roll = damp(roll, clamp(s.roll * 0.42, -0.4, 0.4), 9, dt); }
    else {
      spring(dist, (P.p ? VIEW.distLoad : VIEW.dist) + k * VIEW.distSpeed * kick, 3.2, dt); const D = dist.x, drop = P.p && !P.free ? 0.55 : 0; pivot.set(px.x, py.x + 0.35 - drop, pz.x); eye.set(pivot.x - sy * cp * D, pivot.y - sp * D + VIEW.rise * (0.6 + 0.4 * cp), pivot.z - cy * cp * D);
      const f = rig.free(pivot, eye, null)[0]; arm = f < arm ? Math.max(f, arm - dt * 9) : damp(arm, f, 2.2, dt); arm = Math.min(arm, f); eye.lerpVectors(pivot, eye, arm); eye.y += (1 - arm) * 0.8; const g = space.floor(eye.x, eye.y + 0.6, eye.z, FL).y + 0.35; if (eye.y < g) eye.y = g; look.set(pivot.x + sy * cp * 7, pivot.y + sp * 7 + 0.55, pivot.z + cy * cp * 7); spring(fov, VIEW.fov + (smooth(0.12, 1, k) * VIEW.fovSpeed + (I.boost && s.speed > 14 ? 4 : 0)) * kick, 3.4, dt); F = fov.x; roll = damp(roll, 0, 8, dt);
    }
    rig.finish(eye, look, F, dt); if (Math.abs(roll) > 0.002) { ctx.camera.quaternion.multiply(bank.setFromAxisAngle(Z, roll)); ctx.camera.updateMatrixWorld(); }
    const ahead = clamp(s.agl * 0.55, 0, 55); ctx.focus.set(s.x + sy * ahead, 0, s.z + cy * ahead); ctx.focus.y = Math.max(0, ctx.mapq?.heightAt?.(ctx.focus.x, ctx.focus.z, 60) || 0); const q = ctx.cam.sight; if (q) { q.x = s.x; q.y = s.y; q.z = s.z; q.r = P.view === 'fpv' ? 0 : 1; }
    ctx.cam.mode = 'drone'; const fx = ctx.pipeline?.fx; if (fx) fx.speed = damp(fx.speed || 0, clamp((s.speed - 15) / 12) * 0.62 * kick, 4, dt);
  }
  const FL = { y: 0, vx: 0, vz: 0, ref: null };

  function draw(art, t) {
    if (!P.active) return; const s = P.s, p = P.p, fpv = P.view === 'fpv'; art.drone({ x: s.x, y: s.y, z: s.z, yaw: s.yaw, pitch: s.pitch, roll: s.roll, spin: s.spin, phase: P.phase }, t, !fpv);
    if (p) { const x = s.x, y = s.y - LINE.drop, z = s.z; if (!P.free) art.hang(x, y, z, p.x, p.y, p.z, s.yaw, p.taut && !p.ground); else art.parcel(p.x, p.y, p.z, s.yaw); }
    if (!s.landed && s.agl > 0.7 && s.agl < 90) { const k = clamp(1.2 - s.agl / 90), on = s.floorRef === 'water' ? 0x57c8ff : 0xbdf7ee; art.mark(1, s.x, s.floor + 0.06, s.z, 0.75 + s.agl * 0.012, on, k); if (s.agl > 2.5) art.beam(s.x, s.floor + 0.05, s.z, Math.max(0.1, s.agl - (p ? 2.4 : 0.4)), 0.05, 0x3f8f88); }
  }
  return Object.assign(P, { begin, end, leave, give, drop, take, mark, respawn, update, draw, camera, input: I, env, photo, praise });
}
