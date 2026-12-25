// Being a passenger: the player sits, stands or walks inside a moving vehicle and looks around freely. Shared by buses and 海鸥出行.
//   const R = createPassenger(ctx); R.start(v, {x, y, z, yaw, seat, box, zones, open, views, home}) ; R.sit(seat) ; R.stand(x, z) ; R.stop({x, z, yaw}) ; R.on, R.lx, R.lz
// All positions are in the vehicle's own space, so nothing can slide off, fall out or be left behind.
import * as THREE from 'three';
import { clamp, damp, dampAngle, lerp, smooth, wrapPi } from '../core/util.js';

const SLIDE = [0.12, -0.12, 0.24, -0.24, 0.36, -0.36, 0.5, -0.5, 0.65, -0.65], WHEEL = { y: 0.33, z: 0.4, r: 0.17, tilt: 0.4, floor: -0.45, feet: 0.42 };
export function createPassenger(ctx) {
  const eye = new THREE.Vector3(), tgt = new THREE.Vector3(), head = new THREE.Vector3(), tmp = new THREE.Vector3(), E = new THREE.Vector3(); let S = null;
  const pl = () => ctx.player, solid = (o) => !(o.breakable || o.tag === 'vehicle' || o.tag === 'tree' || o.camera === false || (o.type === 1 && o.r < 0.45)) || (o.breakable && (o.h || 0) > 1.7 && o.type !== 1);
  const inside = (x, z, y) => { let best = null; for (const q of S.zones) { if (x < q.x0 || x > q.x1 || z < q.z0 || z > q.z1) continue; const h = q.y1 === undefined ? q.y : lerp(q.y, q.y1, clamp((z - q.z0) / (q.z1 - q.z0))); if (Math.abs(h - y) > 0.42) continue; if (best === null || Math.abs(h - y) < Math.abs(best - y)) best = h; } return best; };
  const mount = {
    get kind() { return S?.kind; }, get v() { return S?.v; },
    end(why) { const s = S; if (!s) return; api.stop(null, why); },
    update(dt, mx, mz, mag) {
      const p = pl(), v = S.v; if (!v || v.removed || v.sunk || v.wrecked || v.flipped) { const s = S; api.stop(null, 'lost'); s.onLost?.(); return; }
      S.t += dt; const c = Math.cos(v.yaw), s = Math.sin(v.yaw), sp = v.forwardSpeed ?? v.speed, ax = clamp((sp - S.sp) / Math.max(dt, 1e-3), -9, 9), gl = clamp((v.yawRate || 0) * (v.speed || 0), -8, 8); S.sp = sp; S.gz = damp(S.gz, ax, 5, dt); S.gx = damp(S.gx, gl, 5, dt);
      if (S.move) { const m = S.move, k = smooth(0, 1, (m.t += dt) / m.dur); S.lx = lerp(m.x0, m.x, k); S.lz = lerp(m.z0, m.z, k); S.ly = lerp(m.y0, m.y, k) + (m.hop || 0) * Math.sin(k * Math.PI); S.yaw = m.yaw0 + wrapPi(m.yaw - m.yaw0) * k; if (m.t >= m.dur) { S.move = null; if (m.seat) seatNow(m.seat); m.done?.(); if (!S) return; } }
      else if (S.zones && !S.seat) {
        // world wish → bus space; the floor moves under your feet when the driver brakes
        const wx = mx * c - mz * s, wz = mx * s + mz * c, top = mag > 0.85 ? 2.0 : 1.35 * mag; S.vx = damp(S.vx, mag > 0.05 ? wx / mag * top : clamp(-S.gx * 0.02, -0.25, 0.25), 9, dt); S.vz = damp(S.vz, mag > 0.05 ? wz / mag * top : clamp(-S.gz * 0.028, -0.35, 0.35), 9, dt); if (mag <= 0.05 && Math.hypot(S.gx, S.gz) < 1.6) S.vx = S.vz = 0;
        for (const [dx, dz] of [[S.vx * dt, 0], [0, S.vz * dt]]) { const y = inside(S.lx + dx, S.lz + dz, S.ly); if (y !== null) { S.lx += dx; S.lz += dz; S.ly = damp(S.ly, y, 14, dt); } else if (dx) S.vx = 0; else if (dz && mag > 0.05) { let k = 0; for (const q of SLIDE) { if (inside(S.lx + q, S.lz + dz, S.ly) !== null) { k = q; break; } } const nx = S.lx + Math.sign(k) * Math.min(Math.abs(k), 1.5 * dt); if (k && (inside(nx, S.lz, S.ly) !== null || inside(S.lx, S.lz, S.ly) === null)) S.lx = nx; else S.vz = 0; } else S.vz = 0; }   /* a wheel arch or a seat corner: slip round it into the aisle, nobody steers inside a bus */ const v2 = Math.hypot(S.vx, S.vz); S.walk = v2; if (mag > 0.05 && v2 > 0.15) S.yaw = dampAngle(S.yaw, Math.atan2(S.vx, S.vz), 9, dt);
      }
      const ch = p.char; if (ch) {
        if (!S.seat && ch.group.parent !== v.group) v.group.add(ch.group); if (!S.seat || S.move) { ch.group.position.set(S.lx, S.ly, S.lz); ch.group.rotation.set(0, S.yaw, 0); const w = S.move ? 1.2 : S.walk; if (w > 0.2 && mag + (S.move ? 1 : 0) > 0.05) { ch.setOverlay(null); ch.setAnim('walk', w); } else { ch.setAnim('idle', 0); ch.setOverlay(S.strap && S.ly < 1.5 ? 'strap' : null); } ch.setLean(clamp(-S.gx * 0.022, -0.18, 0.18), clamp(-S.gz * 0.03, -0.2, 0.2)); }
        else ch.setDrive(0, 0, clamp(S.gx * 0.12, -1, 1), clamp(S.gz * 0.12, -1, 1)); const f = S.v.yaw + S.cy; tmp.set(p.pos.x + Math.sin(f) * 20, p.pos.y + 1.5 + Math.sin(S.cp) * 14, p.pos.z + Math.cos(f) * 20); ch.headLook(Math.abs(wrapPi(S.cy - S.yaw)) < 1.75 ? tmp : null);
      }
      E.set(S.lx, S.ly, S.lz); v.group.localToWorld(E); p.pos.copy(E); p.yaw = wrapPi(v.yaw + S.yaw); p.vel.set(v.vel.x, 0, v.vel.z); S.onTick?.(dt);
    },
    camera(dt, lx, ly, tools) {
      const v = S.v, I = ctx.input, set = ctx.settings || {}; if (I?.pressed?.('camera') || (I?.device === 'touch' && I.pressed('sprint'))) { S.view = S.views[(S.views.indexOf(S.view) + 1) % S.views.length]; tools.startBlend(0.45); if (S.view === 'outside') { S.inCy = S.cy; S.inCp = S.cp; S.cy = -0.62; S.cp = -0.02; S.arm = 1; } else if (S.inCy !== undefined) { S.cy = S.inCy; S.cp = S.inCp; S.inCy = undefined; } } if (tools.fresh) { S.dist = 0; }
      if (Math.abs(lx) + Math.abs(ly) > 1e-4) S.idle = 0; else S.idle += dt; S.cy = wrapPi(S.cy - lx); S.cp = clamp(S.cp - ly, -1.05, 0.85); if (S.home !== null && S.idle > 6 && set.autoCam !== false) { const k = 1 - Math.exp(-0.5 * dt * smooth(6, 8, S.idle)); S.cy = wrapPi(S.cy + wrapPi(S.home - S.cy) * k); S.cp += ((S.homeP ?? -0.03) - S.cp) * k; }
      const back = I?.down?.('lookback') ? Math.PI : 0, open = S.open ? S.open(S) : false; S.hh = damp(S.hh, S.seat ? 0.72 : 1.55, 6, dt); head.set(S.lx, S.ly + S.hh, S.lz); const cy = S.cy + back, cp = S.cp, fx = Math.sin(cy) * Math.cos(cp), fy = Math.sin(cp), fz = Math.cos(cy) * Math.cos(cp); let hide = false, fov = 66;
      if (S.view === 'outside') {
        const a = v.yaw + cy, el = clamp(0.2 - cp, 0.04, 1.2), D = S.out || 13.5, w = v.group.position; tgt.set(w.x, w.y + v.h * 0.62, w.z); eye.set(tgt.x - Math.sin(a) * Math.cos(el) * D, tgt.y + Math.sin(el) * D, tgt.z - Math.cos(a) * Math.cos(el) * D); const h = ctx.colliders?.ray(tgt.x, tgt.z, eye.x, eye.z, tgt.y, eye.y, solid); S.arm = Math.min(damp(S.arm ?? 1, h ? h.t * 0.94 : 1, h ? 20 : 2.5, dt), h ? h.t * 0.96 : 1); eye.lerpVectors(tgt, eye, S.arm); const g = ctx.ground?.standHeight?.(eye.x, eye.z, eye.y); if (Number.isFinite(g) && eye.y < g + 0.6) eye.y = g + 0.6; tools.finish(eye, tgt, 50, dt); show(true); return;
      }
      const first = S.view === 'window', want = first ? 0 : open ? S.far || 2.9 : S.seat ? 0.98 : S.near || 1.3; S.dist = damp(S.dist, want, 7, dt); let arm = S.dist; const side = first ? 0 : (open ? 0.42 : 0.24), rx = -Math.cos(cy), rz = Math.sin(cy); const tuck = S.seat && !open && !first ? Math.sign(S.seat.x) * 0.16 : 0; let px = head.x + (tuck || rx * side), py = head.y + (first ? 0.04 : 0.1), pz = head.z + (tuck ? 0 : rz * side); const B = open ? { x0: -9, x1: 9, z0: -9, z1: 9, y0: S.ly + 0.35, y1: 20 } : S.box;
      px = clamp(px, B.x0, B.x1); pz = clamp(pz, B.z0, B.z1); py = Math.min(py, B.y1); const lim = (o, d, a, b) => d > 1e-4 ? (o - a) / d : d < -1e-4 ? (o - b) / d : 99; arm = Math.max(0, Math.min(arm, lim(px, fx, B.x0, B.x1), lim(py, fy, B.y0, B.y1), lim(pz, fz, B.z0, B.z1)));
      if (open) { eye.set(px, py, pz); v.group.localToWorld(eye); tgt.set(px - fx * arm, py - fy * arm, pz - fz * arm); v.group.localToWorld(tgt); const h = ctx.colliders?.ray(eye.x, eye.z, tgt.x, tgt.z, eye.y, tgt.y, solid); if (h) arm *= clamp(h.t - 0.08); fov = 60; }
      S.armS = arm < (S.armS ?? arm) ? arm : damp(S.armS ?? arm, arm, 4, dt); hide = first || S.armS < 0.62; if (hide && !first && S.zones && !S.seat) { /* pressed against a wall: look from the eyes */ }
      eye.set(px - fx * S.armS, py - fy * S.armS + (hide ? 0 : 0.03), pz - fz * S.armS); if (S.shift) { eye.x += S.shift[0]; eye.y += S.shift[1]; eye.z += S.shift[2]; } v.group.localToWorld(eye); const w = v.yaw + cy, pp = cp + clamp(v.pitch || 0, -0.2, 0.2) * Math.cos(cy); tgt.set(eye.x + Math.sin(w) * Math.cos(pp) * 8, eye.y + Math.sin(pp) * 8, eye.z + Math.cos(w) * Math.cos(pp) * 8); tools.finish(eye, tgt, S.fov || fov, dt); show(!hide);
    },
  };
  function show(on) { if (S && S.vis !== on) { S.vis = on; pl()?.char?.setVisible(on && !S.never); } }
  function seatNow(seat) { const ch = pl()?.char; S.seat = seat; S.lx = seat.x; S.ly = seat.y; S.lz = seat.z; S.yaw = seat.yaw || 0; if (!ch) return; ch.setOverlay(null); ch.setProp(null); ch.attachTo({ parent: S.v.group, x: seat.x, y: seat.y, z: seat.z, yaw: seat.yaw || 0, kind: 'passenger', wheel: { ...WHEEL, ...(seat.wheel || {}) } }); }
  const api = {
    get on() { return !!S; }, get s() { return S; }, get v() { return S?.v || null; }, mount,
    start(v, o) {
      const p = pl(); if (!p?.setMount) return false; if (S) api.stop(null, 'swap'); S = { v, kind: 'bus', lx: 0, ly: 0.4, lz: 0, yaw: 0, seat: null, zones: null, box: null, views: ['shoulder', 'window', 'outside'], cy: wrapPi((ctx.cam?.yaw ?? v.yaw) - v.yaw), cp: -0.05, idle: 0, home: null, hh: 1.55, dist: 0, vx: 0, vz: 0, gx: 0, gz: 0, sp: v.speed || 0, t: 0, walk: 0, vis: true, strap: false, ...o }; S.view = S.views[0]; v.showInside = true; v.persistent = true;
      p.setMount(mount); if (o.seat) seatNow(o.seat); else if (p.char) { v.group.updateWorldMatrix(true, false); if (o.from) { tmp.set(o.from.x, o.from.y, o.from.z); v.group.worldToLocal(tmp); S.move = { x0: tmp.x, y0: tmp.y, z0: tmp.z, x: S.lx, y: S.ly, z: S.lz, yaw0: wrapPi(p.yaw - v.yaw), yaw: S.yaw, t: 0, dur: 0.7 }; } } return true;
    },
    sit(seat) { if (!S) return; S.move = { x0: S.lx, y0: S.ly, z0: S.lz, x: seat.x, y: seat.floor ?? seat.y - 0.45, z: seat.z + 0.1, yaw0: S.yaw, yaw: seat.yaw || 0, t: 0, dur: 0.45, seat }; S.seat = null; S.strap = false; },
    stand(x, z, y) { if (!S) return; const ch = pl()?.char, o = S.seat; S.seat = null; if (ch && o) { ch.seat = null; ch.setAnim('idle', 0); S.v.group.add(ch.group); } S.move = { x0: S.lx, y0: o ? (o.floor ?? S.ly) : S.ly, z0: S.lz, x, y: y ?? S.ly, z, yaw0: S.yaw, yaw: S.yaw, t: 0, dur: 0.4 }; S.home = null; },
    /** Walk through these points, then call done. */
    go(pts, done) { if (!S) return; const step = (i) => { if (!S) return; if (i >= pts.length) return done?.(); const [x, y, z] = pts[i], d = Math.hypot(x - S.lx, z - S.lz); S.move = { x0: S.lx, y0: S.ly, z0: S.lz, x, y, z, yaw0: S.yaw, yaw: d > 0.1 ? Math.atan2(x - S.lx, z - S.lz) : S.yaw, t: 0, dur: Math.max(0.12, d / 2.1), done: () => step(i + 1) }; }; step(0); },
    /** Out: at a given safe spot, or wherever is free next to the vehicle. */
    stop(at, why = 'out') {
      if (!S) return false; const s = S, p = pl(), v = s.v, ch = p.char; S = null; v.showInside = false; if (!s.keepPersistent) v.persistent = false; const pose = at || (() => { const c = Math.cos(v.yaw), n = Math.sin(v.yaw), lx = -(v.halfW + 0.75), lz = clamp(s.lz, -v.halfL + 1, v.halfL - 1); return { x: v.pos.x + lx * c + lz * n, z: v.pos.z - lx * n + lz * c, yaw: v.yaw }; })();
      if (ch) { ch.setOverlay(null); ch.setProp(null); ch.headLook(null); ch.setVisible(true); ch.seat = null; ctx.scene.add(ch.group); const k = ch.spec, gx = k.scale * (k.girth || 1); ch.group.scale.set(gx, k.scale, gx); ch.group.rotation.set(0, pose.yaw || 0, 0); ch.setAnim('idle', 0); }
      p.setMount(null); p.vel.set(0, 0, 0); if (why !== 'teleport' && why !== 'enter') { const y = ctx.ground?.standHeight?.(pose.x, pose.z, v.pos.y + 1); p.teleport(pose.x, pose.z, pose.yaw ?? v.yaw, Number.isFinite(y) && y > v.pos.y - 1.2 ? y : undefined); } else p.pos.set(pose.x, v.pos.y + 0.1, pose.z); s.onEnd?.(why); return true;
    },
  };
  return api;
}
