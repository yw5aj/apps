// Camera rig: chase, far chase, hood, boat, on-foot shoulder and cinematic cameras.
// Everything is critically damped and level (no roll). The arm is shortened by walls, hills and big vehicles before they cover the view.
//
// Public: cam.yaw / cam.pitch  view heading (forward = sin yaw, cos yaw; the player walks relative to it)
//   cam.mode 'foot'|'chase'|'far'|'hood'|'boat'|'cinematic'|'title', cam.setView(name), cam.shake(0..1), cam.kick(fovDegrees)
//   cam.lookAtPoint({x,y,z}, secs) soft hint, dropped as soon as the player looks around;  cam.snap() jump behind the target without easing
//   cam.cutscene([{from, to?, look, lookTo?, fov?, fovTo?, dur, ease?, blend?}]) → Promise<'done'|'stopped'>; look may be a point, anything with .pos, or a function;  cam.endCutscene()
import * as THREE from 'three';
import { clamp, damp, lerp, smooth, wrapPi } from '../core/util.js';

export const CAM = {
  lagYaw: 5.2, lagYawFast: 8.5,                                                 // how quickly the arm swings behind the car (1/s): at walking pace, at 120 km/h
  slipLook: 0.42,                                                               // share of the slide angle the camera shows
  recentreAfter: 1.5, recentre: 2.0, footRecentreAfter: 2.6, footRecentre: 0.85,
  fov: 58, fovFoot: 60, fovSpeed: 17, fovBoost: 7, fovHood: 66,
  distSpeed: 1.7, liftSpeed: 0.35, lead: 0.05, leadMax: 1.5,
  reverseAfter: 0.8, armIn: 26, armOut: 2.6, skin: 0.32, minDist: 1.1, floor: 0.42,
  shakeDecay: 1.7, shakePos: 0.2, shakeAng: 0.022,
};

/** Critically damped spring on a scalar, exact for any dt. s = {x, v}. */
export function spring(s, goal, w, dt) { const d = s.x - goal, k = Math.exp(-w * dt), t = (s.v + w * d) * dt; s.x = goal + (d + t) * k; s.v = (s.v - w * t) * k; return s.x; }
export function springAngle(s, goal, w, dt) { const g = s.x + wrapPi(goal - s.x); spring(s, g, w, dt); s.x = wrapPi(s.x); return s.x; }
const EASE = { linear: (t) => t, in: (t) => t * t, out: (t) => 1 - (1 - t) ** 2, inout: (t) => t * t * (3 - 2 * t), hold: () => 0 };

export function createCameraRig(ctx) {
  const cam = ctx.camera, S = () => ctx.settings || {}, V = THREE.Vector3, pivot = new V(), want = new V(), look = new V(), lookS = new V(), pos = new V(), tmp = new V(), q0 = new THREE.Quaternion(), qT = new THREE.Quaternion(), p0 = new V(), mat = new THREE.Matrix4(), UP = new V(0, 1, 0), E = new THREE.Euler(0, 0, 0, 'YXZ');
  const yaw = { x: 0, v: 0 }, py = { x: 0, v: 0 }, dist = { x: 6, v: 0 }, hgt = { x: 2, v: 0 }, fov = { x: CAM.fov, v: 0 }, lead = { x: 0, v: 0 }, pitchS = { x: 0, v: 0 }, footPiv = { x: 0, v: 0 }, footPivZ = { x: 0, v: 0 }, acc = { x: 0, v: 0 };
  let view = 'chase', footView = 'shoulder', orbY = 0, orbP = 0.0, idle = 9, back = 0, revT = 0, rev = 0, arm = 1, trauma = 0, kick = 0, t = 0, last = null, blend = 0, blendDur = 0.7, blendFov = 60, hint = null, cine = null, footYaw = 0, footPitch = -0.12, first = true, prevSp = 0, shoulder = 0.42, hoodY = { x: 0, v: 0 };
  const api = { mode: 'foot', yaw: 0, pitch: 0, view: () => view, tune: CAM, sight: { x: 0, y: 0, z: 0, r: 0 } };   // sight: what must stay visible; SKY dissolves props between it and the lens

  // ------------------------------------------------------------------ occlusion
  const solid = (o) => !(o.breakable || o.tag === 'vehicle' || o.tag === 'player' || o.tag === 'ped' || o.tag === 'tree' || o.camera === false || (o.type === 1 && o.r < 0.45));
  const deckHit = { t: 1 }; function rayWorld(a, bx, by, bz) { const w = ctx.colliders ? ctx.colliders.ray(a.x, a.z, bx, bz, a.y, by, solid) : null, d = ctx.seaside?.ray?.(a, bx, by, bz); if (d == null || (w && w.t < d)) return w; deckHit.t = d; return deckHit; }
  function rayCars(a, bx, by, bz, own) {
    let best = 1; const list = ctx.vehicles?.list; if (!list) return best;
    for (const v of list) { if (v === own || v.h < 1.7) continue; const ox = a.x - v.pos.x, oz = a.z - v.pos.z; if (ox * ox + oz * oz > 400) continue; const s = Math.sin(v.yaw), c = Math.cos(v.yaw), hw = v.halfW + 0.2, hl = v.halfL + 0.2, x0 = ox * c - oz * s, z0 = ox * s + oz * c, dx0 = bx - a.x, dz0 = bz - a.z, dx = dx0 * c - dz0 * s, dz = dx0 * s + dz0 * c; let t0 = 0, t1 = 1, ok = true;
      for (const [p, d, h] of [[x0, dx, hw], [z0, dz, hl], [a.y - v.pos.y - v.h / 2, by - a.y, v.h / 2 + 0.15]]) { if (Math.abs(d) < 1e-6) { if (Math.abs(p) > h) ok = false; continue; } let u = (-h - p) / d, w = (h - p) / d; if (u > w) [u, w] = [w, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, w); } if (ok && t0 < t1 && t0 > 0.02) best = Math.min(best, t0); }
    return best;
  }
  const floorAt = (x, z, y) => { const g = ctx.ground?.standHeight; let h = g ? g(x, z, y) : ctx.mapq ? ctx.mapq.heightAt(x, z, y) : 0; const w = ctx.mapq && !(ctx.metro?.under) && !ctx.mapq.isLand(x, z) ? ctx.water?.heightAt?.(x, z, ctx.clock?.t || 0) ?? (ctx.MAP?.seaY ?? -1.6) : -99; if (!Number.isFinite(h)) h = -99; if (w > -50 && h < 0.4) h = w; return h; };
  const METRO = () => ctx.metro?.under ? ctx.metro : null;                       // below ground: shorter arm, ceilings, train walls
  /** Free fraction of the arm a→b. Side whiskers shorten it early and gently, the centre ray decides hard. */
  function free(a, b, own) {
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = Math.hypot(dx, dy, dz) || 1, H = Math.hypot(dx, dz) || 1, rx = -dz / H, rz = dx / H; let hard = 1, soft = 1; const pad = CAM.skin / L;
    const c = rayWorld(a, b.x + dx * pad, b.y, b.z + dz * pad); if (c) hard = Math.min(hard, c.t * (1 + pad) - pad); hard = Math.min(hard, rayCars(a, b.x, b.y, b.z, own) - pad * 0.5);
    for (const s of [-1, 1]) { const n = rayWorld(a, b.x + rx * s * 0.28, b.y, b.z + rz * s * 0.28); if (n) hard = Math.min(hard, n.t - pad * 0.4); const w = rayWorld(a, b.x + rx * s * L * 0.26, b.y, b.z + rz * s * L * 0.26); if (w) soft = Math.min(soft, lerp(w.t, 1, 0.55)); }
    if (!own) { let was = -9; for (let i = 1; i <= 8; i++) { const k = i / 8, y = a.y + dy * k, g = floorAt(a.x + dx * k, a.z + dz * k, y), over = g > y + 3 && a.y < g - 2 ? -9 : g - y; if (over > 1.1) { hard = Math.min(hard, (i - 1 + (1.1 - was) / (over - was)) / 8); break; } was = over; } }   // on foot in front of a steep bank: come closer instead of climbing over it
    return [clamp(hard, 0.12, 1), Math.min(clamp(hard, 0.12, 1), Math.max(soft, 0.5))];
  }
  /** Keep the eye above the ground along the way (hills, quay edges). */
  function liftOverGround(a, p) { let up = 0; for (let i = 1; i <= 4; i++) { const k = i / 4, x = lerp(a.x, p.x, k), z = lerp(a.z, p.z, k), y = lerp(a.y, p.y, k), g = floorAt(x, z, y); if (g > y + 3 && a.y < g - 2) continue; const need = g + CAM.floor * (0.4 + 0.6 * k) - y; if (need > 0) up = Math.max(up, need / k); } return Math.min(up, 6); }

  function startBlend(d = 0.7) { p0.copy(cam.position); q0.copy(cam.quaternion); blendFov = baseFov; blend = blendDur = d; }
  let baseFov = CAM.fov;
  function finish(p, target, f, dt) {
    pos.copy(p); if (S().shake !== 0 && trauma > 0.001) { const k = trauma * trauma * (S().shake ?? 0.6) / 0.6, n = (a, b) => Math.sin(t * a + b) * 0.6 + Math.sin(t * a * 1.73 + b * 2.1) * 0.4; pos.x += n(31, 1) * CAM.shakePos * k; pos.y += n(37, 2) * CAM.shakePos * k; pos.z += n(29, 3) * CAM.shakePos * k; target = tmp.copy(target); const d = pos.distanceTo(target); target.y += n(27, 5) * CAM.shakeAng * k * d; target.x += n(23, 7) * CAM.shakeAng * k * d; }
    mat.lookAt(pos, target, UP); qT.setFromRotationMatrix(mat); if (blend > 0) { blend = Math.max(0, blend - dt); const e = smooth(0, 1, 1 - blend / blendDur); cam.position.lerpVectors(p0, pos, e); cam.quaternion.slerpQuaternions(q0, qT, e); E.setFromQuaternion(cam.quaternion, 'YXZ'); E.z = 0; cam.quaternion.setFromEuler(E); f = lerp(blendFov, f, e); const g = floorAt(cam.position.x, cam.position.z, cam.position.y) + 0.3; if (cam.position.y < g && g - cam.position.y < 3) cam.position.y = g; } else { cam.position.copy(pos); cam.quaternion.copy(qT); }
    baseFov = f; if (cam.aspect < 1.05) f = Math.atan(Math.tan(f * Math.PI / 360) * (1 + 0.5 * clamp((1.05 - cam.aspect) / 0.55))) * 360 / Math.PI;   // upright phone: the car must not fill the whole width
    if (Math.abs(cam.fov - f) > 0.01) { cam.fov = f; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); const d = tmp.set(0, 0, -1).applyQuaternion(cam.quaternion); api.yaw = Math.atan2(d.x, d.z); api.pitch = Math.asin(clamp(d.y, -1, 1));
  }
  const kickF = () => S().fovKick ?? 0.7;

  // ------------------------------------------------------------------ driving
  function drive(v, dt, lx, ly) {
    const sp = v.speed || 0, fsp = v.forwardSpeed ?? sp, boat = v.isBoat, isNew = last !== v; if (isNew) { if (last && !first) startBlend(0.8); yaw.x = first ? v.yaw : yaw.x; yaw.v = 0; py.x = v.pos.y; py.v = 0; orbY = 0; orbP = 0; rev = 0; revT = 0; arm = 1; prevSp = sp; hoodY.x = 0; hoodY.v = 0; if (first) { dist.x = 0; } }
    const looked = Math.abs(lx) + Math.abs(ly) > 1e-4; if (looked) { idle = 0; hint = null; } else idle += dt; orbY = wrapPi(orbY - lx); orbP = clamp(orbP + ly, -0.35, 0.95);
    if (idle > CAM.recentreAfter && S().autoCam !== false && sp > 2.5) { const k = CAM.recentre * smooth(CAM.recentreAfter, CAM.recentreAfter + 1.2, idle); orbY *= Math.exp(-k * dt); orbP *= Math.exp(-k * dt); }
    revT = fsp < -1.6 ? revT + dt : fsp > 0.3 ? 0 : revT; rev = revT > CAM.reverseAfter && Math.abs(orbY) < 0.7 ? 1 : 0; const lb = ctx.input?.down?.('lookback') ? 1 : 0; back = lb;
    // heading: behind the car, showing part of the slide, swinging faster at speed
    const vh = sp > 4 && !rev ? wrapPi(Math.atan2(v.vel.x, v.vel.z) - v.yaw) : 0, slip = Math.abs(vh) < 1.4 ? vh * (boat ? 0.3 : CAM.slipLook) : 0, air = v.onGround === false && !boat; springAngle(yaw, v.yaw + slip + rev * Math.PI, (air ? 1.6 : lerp(CAM.lagYaw, CAM.lagYawFast, clamp(sp / 33))) * (boat ? 0.62 : 1) * (rev ? 0.55 : 1), dt);
    const a = dt > 0 ? clamp((sp - prevSp) / dt, -16, 16) : 0; prevSp = sp; spring(acc, a, 5, dt); spring(py, v.pos.y, boat ? 4.5 : air ? 9 : 11, dt); if (Math.abs(py.x - v.pos.y) > 2.5) { py.x = v.pos.y; py.v = 0; }
    const ped = !!v.spec?.pedal, f = clamp(sp / (v.spec?.camV || 45)), kf = kickF(), h = v.h || 1.5, L = v.halfL || 2.3; const hood = view === 'hood' && !boat && !v.isBike;
    api.mode = hood ? 'hood' : boat ? 'boat' : view === 'far' ? 'far' : 'chase';
    if (hood) {
      const s = Math.sin(v.yaw), c = Math.cos(v.yaw), z = v.hood ? v.hood[1] : L * 0.45, y = v.hood ? v.hood[0] : h * 0.8; spring(hoodY, v.pos.y + Math.sin(v.pitch || 0) * z, 24, dt); want.set(v.pos.x + s * z, hoodY.x + y, v.pos.z + c * z); if (isNew) { hoodY.x = v.pos.y; want.y = hoodY.x + y; } spring(pitchS, (v.pitch || 0) * 0.55, 9, dt); const yy = v.yaw + orbY + (back ? Math.PI : 0) + clamp(-(v.yawRate || 0) * -0.05, -0.08, 0.08), pp = pitchS.x - orbP * 0.6 - 0.035; look.set(want.x + Math.sin(yy) * 12, want.y + Math.sin(pp) * 12, want.z + Math.cos(yy) * 12); spring(fov, CAM.fovHood + (f * CAM.fovSpeed * 0.8 + (v.boosting ? CAM.fovBoost : 0)) * kf, 5, dt); finish(want, look, fov.x + kick, dt); return;
    }
    const tun = !!ctx.sky?.covered?.(v.pos.x, v.pos.y, v.pos.z), far = view === 'far' ? 1.42 : 1, base = (ped ? 1.75 : v.isBike ? 3.4 : 2.95) + L * 1.32 + Math.max(0, L - 2.6) * 0.75, D = (base + f * CAM.distSpeed * kf + clamp(acc.x * 0.045, -0.35, 0.6) * kf + (boat ? 1.4 : 0)) * far * (tun ? 0.86 : 1), Ht = (h * 0.5 + (ped ? -0.18 : v.isBike ? 0.95 : 0.85) + L * 0.12 + f * CAM.liftSpeed + (boat ? -0.25 : 0)) * (far > 1 ? 1.35 : 1) * (tun ? 0.85 : 1);
    if (dist.x === 0 || isNew && first) { dist.x = D; hgt.x = Ht; } spring(dist, D, 3.6, dt); spring(hgt, Ht, 3.6, dt); spring(lead, clamp(-(v.yawRate || 0) * sp * CAM.lead * (rev ? -0.4 : 1), -CAM.leadMax, CAM.leadMax), 3.4, dt);
    const yw = yaw.x + orbY + (back ? Math.PI : 0), sy = Math.sin(yw), cy = Math.cos(yw), grade = clamp(v.pitch || 0, -0.3, 0.3) * (boat || air ? 0.1 : 0.75); spring(pitchS, rev ? -grade : grade, 3.2, dt); pivot.set(v.pos.x, py.x + h * 0.62 + (ped ? 0.36 : 0.42), v.pos.z);
    const el = clamp(Math.atan2(hgt.x, dist.x) + orbP - pitchS.x * 0.75, -0.12, 1.35), R = Math.hypot(hgt.x, dist.x); want.set(pivot.x - sy * Math.cos(el) * R, pivot.y + Math.sin(el) * R - 0.35, pivot.z - cy * Math.cos(el) * R);
    arm = armLength(pivot, want, v, dt); want.lerpVectors(pivot, want, arm); want.y += liftOverGround(pivot, want) + (1 - arm) * 0.35; if (tun) want.y = Math.min(want.y, v.pos.y + 4.7);
    const ahead = (back || rev ? 0.8 : 2.2 + f * 3.2) * Math.max(0, Math.cos(orbY)) * arm; look.set(pivot.x + sy * ahead - cy * lead.x, pivot.y - 0.42 + pitchS.x * ahead * 0.6, pivot.z + cy * ahead + sy * lead.x); applyHint(dt);
    spring(fov, CAM.fov + (smooth(0.12, 1.15, f) * CAM.fovSpeed + (v.boosting ? CAM.fovBoost : 0)) * kf, v.boosting ? 6 : 3, dt); finish(want, look, fov.x + kick * kf, dt);
  }
  function armLength(a, b, own, dt) { const [hard, soft] = free(a, b, own); let r = arm; r = soft < r ? Math.max(soft, r + (soft - r) * (1 - Math.exp(-CAM.armIn * 0.4 * dt))) : r + (soft - r) * (1 - Math.exp(-CAM.armOut * dt)); return Math.min(r, hard); }   // never longer than what is really free

  // ------------------------------------------------------------------ on foot
  /** After a cut: the heading nearest to `y0` with clear air behind the player, so the first picture is never the inside of a wall or of their head. */
  function clearYaw(P, y0) {
    const a = new V(P.x, P.y + 1.52, P.z), b = new V(); let by = y0, bf = -1;
    for (const o of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.7, -1.7, 2.3, -2.3, Math.PI]) { const y = y0 + o; b.set(P.x - Math.sin(y) * 3, a.y + 0.55, P.z - Math.cos(y) * 3); const f = free(a, b, null)[0]; if (f > 0.93) return wrapPi(y); if (f > bf + 0.08) { bf = f; by = y; } } return wrapPi(by);
  }
  function foot(p, dt, lx, ly) {
    const P = p.pos, isNew = last !== p; if (isNew) { if (last && !first) startBlend(0.65); footYaw = first ? (METRO() ? p.yaw || 0 : clearYaw(P, p.yaw || 0)) : api.yaw; footPitch = -0.14; py.x = P.y; py.v = 0; footPiv.x = P.x; footPivZ.x = P.z; footPiv.v = footPivZ.v = 0; arm = 1; }
    const looked = Math.abs(lx) + Math.abs(ly) > 1e-4; if (looked) { idle = 0; hint = null; } else idle += dt; footYaw = wrapPi(footYaw - lx); footPitch = clamp(footPitch - ly, -1.1, 0.75); const vx = p.vel?.x || 0, vz = p.vel?.z || 0, sp = p.speed ?? Math.hypot(vx, vz);
    if (idle > CAM.footRecentreAfter && S().autoCam !== false && sp > 1.2 && !hint) { const d = wrapPi((p.yaw ?? footYaw) - footYaw); if (Math.abs(d) < 2.3) footYaw = wrapPi(footYaw + d * (1 - Math.exp(-CAM.footRecentre * smooth(0, 1.2, idle - CAM.footRecentreAfter) * dt))); footPitch = damp(footPitch, -0.14, 0.7, dt); }
    if (hint) { const d = wrapPi(Math.atan2(hint.p.x - P.x, hint.p.z - P.z) - footYaw); footYaw = wrapPi(footYaw + d * (1 - Math.exp(-2.4 * dt))); hint.t -= dt; if (hint.t <= 0) hint = null; }
    api.mode = 'foot'; spring(py, P.y, 9, dt); if (Math.abs(py.x - P.y) > 2) { py.x = P.y; py.v = 0; } if (Math.hypot(P.x - footPiv.x, P.z - footPivZ.x) > 6) { footPiv.x = P.x; footPivZ.x = P.z; } spring(footPiv, P.x, 22, dt); spring(footPivZ, P.z, 22, dt);
    const lb = ctx.input?.down?.('lookback') ? Math.PI : 0, y = footYaw + lb, s = Math.sin(y), c = Math.cos(y), run = clamp((sp - 2) / 5), D0 = lerp(2.9, 3.7, run) * (footView === 'wide' ? 1.6 : 1), D = METRO()?.arm(D0) ?? D0, el = -footPitch, up = p.swimming ? 0.7 : 1.52; pivot.set(footPiv.x, py.x + up, footPivZ.x);
    // shoulder side: slide the pivot sideways only as far as there is room
    let so = METRO()?.shoulder(shoulder) ?? shoulder; const w = rayWorld(pivot, pivot.x - c * (so + 0.3), pivot.y, pivot.z + s * (so + 0.3)); if (w) so = Math.max(0, w.t * (so + 0.3) - 0.3); if (isNew && first) { dist.x = D; dist.v = 0; lead.x = so; lead.v = 0; } spring(lead, so, 7, dt); pivot.x -= c * lead.x; pivot.z += s * lead.x; spring(dist, D, 4, dt);
    want.set(pivot.x - s * Math.cos(el) * dist.x, pivot.y + Math.sin(el) * dist.x + 0.12, pivot.z - c * Math.cos(el) * dist.x); arm = armLength(pivot, want, null, dt); want.lerpVectors(pivot, want, arm); if (METRO()) ctx.metro.clampCam(pivot, want); else want.y += liftOverGround(pivot, want) + Math.max(0, 0.55 - arm) * 0.9; look.set(pivot.x + s * Math.cos(footPitch) * 6, pivot.y + Math.sin(footPitch) * 6 + 0.12, pivot.z + c * Math.cos(footPitch) * 6);
    spring(fov, CAM.fovFoot + run * 5 * kickF(), 4, dt); finish(want, look, fov.x, dt); if (blend <= 0) { api.yaw = y; }
  }
  function applyHint(dt) { if (!hint) return; hint.t -= dt; hint.k = damp(hint.k, hint.t > 0.5 ? 1 : 0, 3, dt); const d = tmp.set(hint.p.x, hint.p.y ?? 1.5, hint.p.z).sub(want), L = d.length() || 1; lookS.copy(want).addScaledVector(d, Math.min(1, 10 / L)); look.lerp(lookS, hint.k * 0.55); if (hint.t <= 0) hint = null; }

  // ------------------------------------------------------------------ cinematic
  const pt = (o, out) => { if (typeof o === 'function') o = o(); if (o?.pos) return out.set(o.pos.x, o.pos.y + (o.h ? o.h * 0.6 : 1.4), o.pos.z); if (Array.isArray(o)) return out.set(o[0], o[1], o[2]); return out.set(o.x, o.y ?? 1.5, o.z); };
  const A = new V(), B = new V(), LA = new V(), LB = new V();
  function cinematic(dt) {
    const s = cine.shots[cine.i]; cine.t += dt; const d = Math.max(0.05, s.dur ?? 3), k = clamp(cine.t / d), e = (EASE[s.ease] || EASE.inout)(k); pt(s.from, A); if (s.to) A.lerp(pt(s.to, B), e); pt(s.look, LA); if (s.lookTo) LA.lerp(pt(s.lookTo, LB), e); const g = floorAt(A.x, A.z, A.y); if (A.y < g + 0.35 && g - A.y < 6) A.y = g + 0.35;
    if (cine.fresh) { cine.fresh = false; if (s.blend) startBlend(s.blend); else blend = 0; } api.mode = 'cinematic'; finish(A, LA, lerp(s.fov ?? 45, s.fovTo ?? s.fov ?? 45, e), dt); if (cine.t >= d) { cine.i++; cine.t = 0; cine.fresh = true; if (cine.i >= cine.shots.length) end('done'); }
  }
  // ------------------------------------------------------------------ title screen: three slow moves around the liner, cut every 16 s
  const TITLE = [ // offsets from the ship poi: from → to, look
    { from: [62, 4, 22], to: [55, 6, 35], look: [4, 13, -26], fov: 54 }, { from: [-60, 5, 96], to: [-34, 9, 104], look: [30, 10, 10], fov: 44 }, { from: [96, 46, -120], to: [64, 40, -132], look: [10, 4, 20], fov: 42 },
  ]; let titleT = 0;
  function titleShot(dt) {
    titleT += dt; const D = 16, i = Math.floor(titleT / D) % TITLE.length, k = (titleT % D) / D, s = api.titleShots?.[i % api.titleShots.length] || TITLE[i], m = ctx.MAP?.pois?.find((p) => p.id === 'minghua') || { x: 0, z: 0 };
    A.set(m.x + lerp(s.from[0], s.to[0], k), lerp(s.from[1], s.to[1], k), m.z + lerp(s.from[2], s.to[2], k)); LA.set(m.x + s.look[0], s.look[1], m.z + s.look[2]); const g = floorAt(A.x, A.z, A.y); if (A.y < g + 1.2) A.y = g + 1.2; blend = 0; api.mode = 'title'; finish(A, LA, s.fov, dt); ctx.focus.set(lerp(A.x, LA.x, 0.6), 0, lerp(A.z, LA.z, 0.6)); first = true; last = null;
  }
  function end(why) { if (!cine) return; const c = cine; cine = null; last = null; startBlend(c.out); first = false; c.resolve(why); }

  // ------------------------------------------------------------------ frame
  function update(dt, rawDt = dt) {
    if (ctx.state?.freeCam) { ctx.vehicles?.present?.(dt); return; }
    t += rawDt; trauma = Math.max(0, trauma - CAM.shakeDecay * rawDt); kick = damp(kick, 0, 4, rawDt); const I = ctx.input, title = ctx.state?.mode === 'title', p = ctx.player, v = p?.vehicle || null, lx = I?.axis?.lookX || 0, ly = I?.axis?.lookY || 0;
    if (title && !cine) titleShot(rawDt);
    else if (api.guest && !cine) { if (api.guestIn) startBlend(api.guestIn); else if (api.guestIn === 0) blend = 0; api.guestIn = null; api.guest(rawDt, rig); last = null; first = false; ctx.vehicles?.present?.(dt); return; }   // somebody else frames the shot (a drone in flight): guest(dt, {finish, free})
    else if (cine) { cinematic(rawDt); const f = v?.pos || p?.pos; if (f) ctx.focus.set(f.x, f.y, f.z); }
    else if (v || p?.pos) {
      if (I?.pressed?.('camera') && I.enabled !== false && !title) { if (v) { const order = v.isBoat || v.isBike ? ['chase', 'far'] : ['chase', 'far', 'hood'], was = view; view = order[(order.indexOf(view) + 1) % order.length]; if (view === 'hood' || was === 'hood') { startBlend(0.35); hoodY.x = v.pos.y; hoodY.v = 0; } } else footView = footView === 'wide' ? 'shoulder' : 'wide'; }
      const ride = !v && p.mount?.camera ? p.mount : null; if (ride) { if (last !== ride) startBlend(0.6); if (api.mode !== 'ride') api.mode = 'ride'; ride.camera(dt, lx, ly, { finish, startBlend, fresh: last !== ride }); } else if (v) drive(v, dt, lx, ly); else foot(p, dt, lx, ly); last = v || ride || p; first = false; const f = v ? v.pos : p.pos, q = api.sight; q.x = f.x; q.z = f.z; q.y = f.y + (v ? (v.h || 1.5) * 0.6 : 1.1); q.r = api.mode === 'hood' || api.mode === 'ride' ? 0 : v ? Math.max(1, v.halfW + 0.25) : 0.62; ctx.focus.set(f.x, f.y, f.z);
    } else { cam.updateMatrixWorld(); }
    if (ctx.pipeline?.fx) { const fx = ctx.pipeline.fx; fx.speed = damp(fx.speed || 0, v && !cine ? clamp((v.speed - 22) / 38) * 0.8 * kickF() + (v.boosting ? 0.25 * kickF() : 0) : 0, 5, rawDt); }
    ctx.vehicles?.present?.(dt);
  }
  const rig = { finish, free, startBlend };
  const extra = {
    update, shake(a) { trauma = clamp(Math.max(trauma, Math.min(1, a)) + a * 0.15); }, kick(d) { kick = clamp(kick + d, -12, 12); }, get trauma() { return trauma; }, get arm() { return arm; }, get reversing() { return !!rev; },
    setView(n) { if (['chase', 'far', 'hood'].includes(n) && n !== view) { view = n; startBlend(0.35); } }, setShoulder(x) { shoulder = x; },
    lookAtPoint(pnt, secs = 1.6) { hint = pnt ? { p: pnt.pos || pnt, t: secs, k: 0 } : null; }, snap() { first = true; last = null; blend = 0; yaw.v = fov.v = 0; dist.x = 0; },
    /** The ground under the player moved (train, metro stairs): move the whole rig with it, no easing. */
    carry(dx, dy, dz, dyaw = 0) { footYaw = wrapPi(footYaw + dyaw); footPiv.x += dx; footPivZ.x += dz; py.x += dy; p0.x += dx; p0.y += dy; p0.z += dz; cam.position.x += dx; cam.position.y += dy; cam.position.z += dz; },
    face(y) { footYaw = y; orbY = 0; idle = 0; },
    cutscene(shots) { if (cine) end('stopped'); shots = (Array.isArray(shots) ? shots : [shots]).filter((s) => s && s.from && s.look); if (!shots.length) return Promise.resolve('done'); return new Promise((resolve) => { cine = { shots, i: 0, t: 0, fresh: true, resolve, out: shots.out ?? 0.9 }; }); }, endCutscene() { end('stopped'); }, get inCutscene() { return !!cine; },
  };
  Object.defineProperties(api, Object.getOwnPropertyDescriptors(extra));             // keeps the getters live
  api.stopCutscene = api.skipCutscene = api.endCutscene;
  ctx.bus?.on?.('vehicle:reset', ({ v }) => { if (v === ctx.player?.vehicle) { startBlend(0.45); yaw.x = v.yaw; yaw.v = 0; orbY = 0; py.x = v.pos.y; py.v = 0; } });
  return api;
}
