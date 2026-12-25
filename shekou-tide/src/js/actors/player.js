// PLAYER: 阿潮 on foot, in the water and behind any wheel. Camera-relative movement with weight, mantling, swimming with climb-out anywhere,
// entering/leaving vehicles, comic knock-downs, and a set of failsafes so nobody is ever stuck.
//   pos, yaw, vel, speed, state, vehicle, stamina 0..1, group, char, prompt {key,text}|null, nearCar
//   teleport(x,z,yaw,y?) · setControl(bool) · enter(v,{instant,seat}) · exit({instant,water}) · seat(v) · unseat() · knock({dx,dz,speed}) · pose(name|null, prop?) · say(text)
import * as THREE from 'three';
import { clamp, damp, dampAngle, wrapPi, lerp, smooth } from '../core/util.js';
const R = 0.29, G = 15, WALK = 1.6, JOG = 3.9, SPRINT = 7.1, JUMP = 5.35, STEP = 0.46, SEA = -1.6;
export const DOOR = { reach: 5.2, boat: 6.5 };

export function createPlayer(ctx) {
  const { bus, colliders, mapq, input } = ctx, pos = new THREE.Vector3(), vel = new THREE.Vector3(), out = [], tmp = new THREE.Vector3(), fwd = new THREE.Vector3();
  const char = ctx.characters?.make({ role: 'achao', seed: 7 }) || null, group = char?.group || new THREE.Group(); if (!char) ctx.scene.add(group);
  if (char) char.hero = true; const S = { state: 'foot', yaw: 0, vy: 0, grounded: true, t: 0, control: true, stamina: 1, tired: false, coyote: 0, jumpBuf: 0, stepOff: 0, lean: 0, acc: 0, vehicle: null, enter: null, posed: null, ext: null, own: null, nearCar: null, scan: 0, stuckT: 0, wetT: 0, air: 0, top: 0, foot: 0, invul: 0, swimT: 0, emote: 0, climb: null, look: new THREE.Vector3(), safe: { x: 0, y: 0, z: 0, yaw: 0 }, safeT: 0, lookBack: 0 };

  // ---- the world under our feet --------------------------------------------------------------------------------------------------------
  const rawFloor = (x, z, y) => { let h; const gr = ctx.ground; if (gr?.standHeight) { h = gr.standHeight(x, z, y); if (h === 0 && gr.waterDist?.(x, z) < 0) h = gr.standHeight(x, z, -1.6); /* exactly 0 over open water is a missing ramp or deck, not a floor */ } else { const land = !mapq || mapq.isLand(x, z), w = land && mapq?.surfaceAt?.(x, z, y) === 'water'; h = land && !w ? (mapq?.heightAt?.(x, z, y) ?? 0) + (mapq?.surfaceAt?.(x, z, y) === 'sidewalk' ? 0.15 : 0) : -9; h = Math.max(h, ctx.landmarks?.standHeight?.(x, z, y) ?? -99, ctx.props?.rampHeight?.(x, z) ?? -99); } return Number.isFinite(h) ? h : 0; };
  /** Floor including the tops of low solid things (walls, planters, crates) we are standing on. */
  function floorAt(x, z, y) { let h = rawFloor(x, z, y); colliders.circle(x, z, 0.12, y - 0.5, out, 0.6); for (const c of out) { const top = c.obj.y0 + c.obj.h; if (top <= y + 0.2 && top > h && c.obj.tag !== 'camera') h = top; } return h; }
  const waterY = (x, z) => ctx.metro?.under ? -999 : ctx.water?.heightAt?.(x, z, ctx.clock.t) ?? SEA, isWater = (x, z, y) => rawFloor(x, z, y) < waterY(x, z) - 1.0;
  const surface = () => ctx.metro?.under ? 'tile' : rawSurface(pos.x, pos.z, pos.y); const rawSurface = (x, z, y) => mapq?.surfaceAt?.(x, z, y) || 'plaza';
  const blocked = (x, z, y, r = R, h = 1.3) => { colliders.circle(x, z, r, y + 0.3, out, h); for (const c of out) if (!c.obj.breakable && !c.obj.wheelsOnly) return true; return false; };

  // ---- vehicles as obstacles -----------------------------------------------------------------------------------------------------------
  /** Circle against a vehicle's oriented box: returns penetration in `hit` or null. */
  const hit = { nx: 0, nz: 0, d: 0 };
  function carHit(v, x, z, r) { const s = Math.sin(v.yaw), c = Math.cos(v.yaw), dx = x - v.pos.x, dz = z - v.pos.z, lx = dx * c - dz * s, lz = dx * s + dz * c, ex = v.halfW + r - Math.abs(lx), ez = v.halfL + r - Math.abs(lz); if (ex <= 0 || ez <= 0) return null; let nx, nz; if (ex < ez) { nx = Math.sign(lx) || 1; nz = 0; hit.d = ex; } else { nx = 0; nz = Math.sign(lz) || 1; hit.d = ez; } hit.nx = nx * c + nz * s; hit.nz = -nx * s + nz * c; return hit; }
  const carGap = (v, x, z) => { const s = Math.sin(v.yaw), c = Math.cos(v.yaw), dx = x - v.pos.x, dz = z - v.pos.z, lx = Math.abs(dx * c - dz * s) - v.halfW, lz = Math.abs(dx * s + dz * c) - v.halfL; return Math.hypot(Math.max(0, lx), Math.max(0, lz)); };
  function findCar() { let best = null, bd = 1e9; const list = ctx.vehicles?.list; if (!list) return null; for (const v of list) { if (v.removed || v.wrecked || v.sunk || !v.seats?.length) continue; const dx = v.pos.x - pos.x, dz = v.pos.z - pos.z; if (dx * dx + dz * dz > 260) continue; const g = carGap(v, pos.x, pos.z); if (g > (v.isBoat ? DOOR.boat : v.service ? 1.7 : DOOR.reach) || Math.abs(v.pos.y - pos.y) > 3.2) continue; const face = Math.cos(wrapPi(Math.atan2(dx, dz) - S.yaw)); const score = g - face * 0.9 + Math.min(4, Math.abs(v.speed) * 0.35) + (v.driver === 'ai' ? 0.6 : 0); if (score < bd) { bd = score; best = v; } } return best; }

  // ---- walking --------------------------------------------------------------------------------------------------------------------------
  function camYaw() { ctx.camera.getWorldDirection(fwd); return Math.abs(fwd.x) + Math.abs(fwd.z) < 1e-4 ? S.yaw : Math.atan2(fwd.x, fwd.z); }
  function resolve(dt, push = true) {
    if (ctx.metro?.riding && ctx.metro.resolve(pos, vel)) return; ctx.seaside?.resolve?.(pos, vel);                                                    // walls and cars: slide, never stick
    for (let it = 0; it < 4; it++) { colliders.circle(pos.x, pos.z, R, pos.y + 0.32, out, 1.25); if (!out.length) break; let worst = null; for (const c of out) { if (c.obj.wheelsOnly) continue; if (c.obj.breakable) { const sp = Math.hypot(vel.x, vel.z); if (sp > 4.6) { c.obj.onHit?.(sp, vel.x / sp, vel.z / sp); continue; } } if (!worst || c.depth > worst.depth) worst = c; } if (!worst) break; const m = Math.min(worst.depth + 0.001, 0.6); pos.x += worst.nx * m; pos.z += worst.nz * m; const vn = vel.x * worst.nx + vel.z * worst.nz; if (vn < 0) { vel.x -= worst.nx * vn; vel.z -= worst.nz * vn; } }
    if (!push || !ctx.vehicles?.list) return; for (const v of ctx.vehicles.list) { const dx = v.pos.x - pos.x, dz = v.pos.z - pos.z, rr = v.halfL + v.halfW + 1; if (dx * dx + dz * dz > rr * rr || pos.y > v.pos.y + v.h * 0.85 || pos.y < v.pos.y - 2.5) continue; const h = carHit(v, pos.x, pos.z, R); if (!h) continue; pos.x += h.nx * h.d; pos.z += h.nz * h.d; const rel = ((v.vel?.x ?? 0) - vel.x) * h.nx + ((v.vel?.z ?? 0) - vel.z) * h.nz, cs = Math.hypot(v.vel?.x ?? 0, v.vel?.z ?? 0); if (rel > 3.4 && cs > 3.2 && S.invul <= 0 && S.state !== 'enter') { knock({ dx: h.nx * 0.6 + (v.vel?.x ?? 0) / cs, dz: h.nz * 0.6 + (v.vel?.z ?? 0) / cs, speed: Math.min(rel, cs), v }); return; } const vn = vel.x * h.nx + vel.z * h.nz; if (vn < 0) { vel.x -= h.nx * vn; vel.z -= h.nz * vn; } }
  }
  function drive2D(dt, mx, mz, top, accel) {                                             // accelerate the ground velocity towards the wish vector
    const wx = mx * top, wz = mz * top, dx = wx - vel.x, dz = wz - vel.z, d = Math.hypot(dx, dz), a = accel * dt; if (d <= a) { vel.x = wx; vel.z = wz; } else { vel.x += dx / d * a; vel.z += dz / d * a; }
  }
  function footMove(dt, mx, mz, mag) {
    const sprintKey = input.down('sprint') && S.control; if (S.stamina <= 0.01) S.tired = true; if (S.stamina > 0.3) S.tired = false; const sprinting = sprintKey && mag > 0.6 && !S.tired; S.stamina = clamp(S.stamina + dt * (sprinting ? (ctx.state.buffs?.stamina ? -0.045 : -0.085) : mag > 0.1 ? 0.16 : 0.28));
    const top = sprinting ? SPRINT * (ctx.state.buffs?.spicy ? 1.14 : 1) : mag < 0.45 ? WALK * mag / 0.45 : lerp(WALK, JOG, smooth(0.45, 0.85, mag)), sp0 = Math.hypot(vel.x, vel.z), n = mag > 0.01 ? 1 / mag : 0; const g = S.grounded; drive2D(dt, mx * n, mz * n, mag > 0.05 ? top : 0, g ? (mag > 0.05 ? (sprinting ? 13 : 17) : 21) : 5.5);
    const sp = Math.hypot(vel.x, vel.z); if (sp > 0.25) { const want = Math.atan2(vel.x, vel.z), before = S.yaw; S.yaw = dampAngle(S.yaw, want, g ? lerp(15, 9.5, sp / SPRINT) : 4, dt); const rate = wrapPi(S.yaw - before) / dt; S.lean = damp(S.lean, clamp(rate * sp * 0.012, -0.30, 0.30), 9, dt); } else S.lean = damp(S.lean, 0, 9, dt); S.acc = damp(S.acc, clamp((sp - sp0) / dt * 0.014, -0.16, 0.13), 10, dt); return sp;
  }
  function vertical(dt) {
    const f = floorAt(pos.x, pos.z, pos.y + STEP), dy = f - pos.y;
    if (S.grounded) { if (dy > STEP + 0.02) { /* too tall to step on: treat as a wall */ pos.x -= vel.x * dt * 1.02; pos.z -= vel.z * dt * 1.02; vel.x *= 0.2; vel.z *= 0.2; } else if (dy >= -0.5) { S.stepOff += pos.y - f; pos.y = f; S.vy = 0; S.coyote = 0.11; } else { S.grounded = false; S.vy = 0; S.air = 0; S.top = pos.y; } }
    else { S.coyote -= dt; S.air += dt; S.vy -= G * dt; pos.y += S.vy * dt; S.top = Math.max(S.top, pos.y); if (S.vy <= 0 && pos.y <= f + 0.01) { const v = -S.vy; pos.y = f; S.grounded = true; S.vy = 0; land(v); } }
    if (S.vy > 0) { colliders.circle(pos.x, pos.z, 0.2, pos.y + 1.7, out, 0.15); if (out.some((c) => c.obj.y0 > pos.y + 1.4)) S.vy = 0; }
    S.stepOff = damp(S.stepOff, 0, 14, dt); S.stepOff = clamp(S.stepOff, -0.6, 0.6);
  }
  function land(v) { bus.emit('footstep', { surface: surface(), x: pos.x, z: pos.z, land: v }); if (v > 13.5) { knock({ dx: Math.sin(S.yaw), dz: Math.cos(S.yaw), speed: 4, soft: true }); return; } if (v > 3 && char) { char.anim.st.power = clamp(v / 8, 0.3, 1.25); if (Math.hypot(vel.x, vel.z) < 3.2 || v > 8) { char.setAnim('land', 0); S.landT = 0.26; } } if (v > 7) ctx.cam?.shake?.(clamp((v - 6) * 0.03, 0, 0.3)); }
  function jump() { S.vy = JUMP; S.grounded = false; S.coyote = 0; S.jumpBuf = 0; S.air = 0; S.top = pos.y; char?.setAnim('jump'); bus.emit('jump', { x: pos.x, z: pos.z }); }
  /** Try to get over or onto whatever is ahead: railings, walls, planters, quay edges. */
  function tryMantle(dx, dz, maxH = 1.5) {
    if (ctx.seaside?.aboard) return false;                                                 // a moving deck has nothing to climb
    const hit = colliders.ray(pos.x, pos.z, pos.x + dx * 1.15, pos.z + dz * 1.15, pos.y + 0.38, pos.y + 0.38, (o) => !o.breakable); let top, dist; if (hit) { top = hit.obj.y0 + hit.obj.h; dist = hit.t * 1.15; } else { const f = rawFloor(pos.x + dx * 0.85, pos.z + dz * 0.85, pos.y + maxH + 0.3); if (f < pos.y + STEP) return false; top = f; dist = 0.55; } const rise = top - pos.y; if (rise < 0.32 || rise > maxH) return false;
    for (const d of [dist + 0.62, dist + 0.95, dist + 0.38]) { const x = pos.x + dx * d, z = pos.z + dz * d; if (blocked(x, z, top + 0.02, 0.24, 1.2)) continue; startClimb(x, z, top, clamp(0.36 + rise * 0.24, 0.42, 0.85)); return true; } return false;
  }
  function startClimb(x, z, top, dur) { S.state = 'climb'; S.t = 0; S.climb = { x0: pos.x, y0: pos.y, z0: pos.z, x, z, top, dur }; S.yaw = Math.atan2(x - pos.x, z - pos.z); vel.set(0, 0, 0); S.vy = 0; if (char) { char.anim.st.dur = dur; char.setAnim('climb'); } }
  function climbStep(dt) { const c = S.climb, t = (S.t += dt) / c.dur, up = smooth(0, 0.62, t), go = smooth(0.38, 1, t); pos.set(lerp(c.x0, c.x, go), lerp(c.y0, c.top, up), lerp(c.z0, c.z, go)); if (t >= 1) { S.state = 'foot'; S.climb = null; S.grounded = true; const f = floorAt(pos.x, pos.z, pos.y + 0.2); if (f < pos.y - 0.5) S.grounded = false; vel.set(Math.sin(S.yaw) * 1.6, 0, Math.cos(S.yaw) * 1.6); S.swimT = 0; } }

  // ---- swimming --------------------------------------------------------------------------------------------------------------------------
  function enterWater() { const p = clamp(-S.vy / 9, 0.25, 1.2); ctx.water?.splash?.(pos.x, pos.z, p); bus.emit('splash', { x: pos.x, z: pos.z, power: p }); S.state = 'swim'; S.vy = 0; S.swimT = 0; S.grounded = false; char?.setProp(null); char?.setAnim('swim', 0); if (S.stats !== false) say(['好凉！', '冬天下海，有我的。', '衣服又白洗了。'][Math.floor(Math.random() * 3)]); }
  /** Nearest place to get out: samples a fan round the wish direction. Works at every seawall, pier, rock and deck edge. */
  function ledge(dx, dz, reach = 2.3, any = false) { const wy = waterY(pos.x, pos.z), base = Math.atan2(dx, dz); for (let i = 0; i < (any ? 12 : 5); i++) { const a = base + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (any ? 0.52 : 0.38), sx = Math.sin(a), sz = Math.cos(a); for (let d = 0.5; d <= reach; d += 0.35) { const x = pos.x + sx * d, z = pos.z + sz * d, f = rawFloor(x, z, wy + 3.2); if (f > wy - 0.7 && f < wy + 3.4) { for (const e of [0.35, 0.75, 1.2]) { const X = x + sx * e, Z = z + sz * e, F = rawFloor(X, Z, wy + 3.2); if (F > wy - 0.7 && Math.abs(F - f) < 1 && !blocked(X, Z, F, 0.24)) return { x: X, z: Z, y: F, d }; } } } } return null; }
  function swim(dt, mx, mz, mag) {
    S.swimT += dt; const wy = waterY(pos.x, pos.z), fast = input.down('sprint') && !S.tired; S.stamina = clamp(S.stamina + dt * (fast && mag > 0.3 ? -0.06 : 0.12)); if (S.stamina < 0.02) S.tired = true; if (S.stamina > 0.3) S.tired = false; const n = mag > 0.01 ? 1 / mag : 0; drive2D(dt, mx * n, mz * n, mag > 0.05 ? (fast ? 2.9 : 1.9) * Math.min(1, mag * 1.3) : 0, 3.6); pos.x += vel.x * dt; pos.z += vel.z * dt; resolve(dt, true); if (S.state !== 'swim') return; const sp = Math.hypot(vel.x, vel.z);
    if (sp > 0.2) S.yaw = dampAngle(S.yaw, Math.atan2(vel.x, vel.z), 4.5, dt); const depth = lerp(1.44, 1.30, clamp(sp / 1.5)); pos.y = damp(pos.y, wy - depth + 0.03 * Math.sin(ctx.clock.t * 1.7), S.swimT < 0.7 ? 5 : 11, dt); if (sp > 1.2) ctx.water?.wake?.(pos.x, pos.z, 0.12); char?.setAnim('swim', sp);
    const f = rawFloor(pos.x, pos.z, wy + 0.5); if (f > wy - 1.0) { pos.y = Math.max(f, pos.y); S.state = 'foot'; S.grounded = true; char?.setAnim('idle', 0); return; }
    S.scan -= dt; if (S.scan <= 0) { S.scan = 0.2; S.led = ledge(mag > 0.1 ? mx : Math.sin(S.yaw), mag > 0.1 ? mz : Math.cos(S.yaw), 2.3, mag < 0.1); } if (S.led) { S.own = { key: 'jump', text: '爬上岸' }; if (S.swimT > 0.5 && (input.pressed('jump') || input.pressed('interact') || (mag > 0.5 && S.led.d < 1.25))) { const L = S.led; S.led = null; ctx.water?.splash?.(pos.x, pos.z, 0.25); pos.y = wy - 1.1; startClimb(L.x, L.z, L.y, 0.95); } } else if (S.swimT > 9) { S.own = { key: 'interact', text: '搭顺路小艇回岸边' }; if (input.pressed('interact') && S.control) rescue(); }
  }
  async function rescue() { if (S.busy) return; S.busy = true; const p = nearestDry(pos.x, pos.z); try { await ctx.ui?.fade?.(1, 0.35); } catch { /* no ui */ } teleport(p.x, p.z, p.yaw); say('谢了师傅！'); try { await ctx.ui?.fade?.(0, 0.5); } catch { /* no ui */ } S.busy = false; }
  /** Closest free walkable spot, searched in a widening spiral. */
  function nearestDry(x, z, r0 = 0) { for (let r = r0; r < 420; r += r < 12 ? 0.8 : 3) { const n = Math.max(6, Math.floor(r * 1.4)); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, y = rawFloor(X, Z, r < 12 ? pos.y + 1 : 8); if (y > waterY(X, Z) - 0.4 && (!mapq?.isLand || y > 1 || mapq.isLand(X, Z)) && !blocked(X, Z, y, 0.4, 1.4) && !(ctx.vehicles?.list || []).some((v) => carHit(v, X, Z, 0.4))) return { x: X, z: Z, y, yaw: S.yaw }; } } return { ...S.safe }; }

  // ---- getting hit ------------------------------------------------------------------------------------------------------------------------
  function knock({ dx = 0, dz = 1, speed = 6, soft, v } = {}) {
    if (S.vehicle || S.mount || S.state === 'down' || S.state === 'swim') return; const m = Math.hypot(dx, dz) || 1; dx /= m; dz /= m; S.state = 'down'; S.t = 0; S.enter = null; S.climb = null; const facing = Math.cos(wrapPi(Math.atan2(dx, dz) - S.yaw)), back = facing < 0 && !soft; S.yaw = Math.atan2(back ? -dx : dx, back ? -dz : dz); const k = clamp(speed * 0.62, 2.2, 13); vel.set(dx * k, 0, dz * k); S.vy = soft ? 1.5 : clamp(2.4 + speed * 0.22, 2.4, 6.2); S.grounded = false; S.up = false;
    if (char) { char.anim.st.dir = back ? 1 : -1; char.setProp(null); char.setAnim('tumble'); char.setMood(0); } if (!soft) { bus.emit('player:hit', { speed, v }); ctx.cam?.shake?.(clamp(speed * 0.05, 0.1, 0.7)); const lines = ['哎哟喂！', '看路啊大佬！', '我腰！还好还好。', '斑马线是摆设吗！', '没事没事，胶带粘的。']; setTimeout(() => S.state !== 'foot' || say(lines[Math.floor(Math.random() * lines.length)]), 0); S.shout = lines[Math.floor(Math.random() * lines.length)]; }
  }
  function down(dt) {
    S.t += dt; pos.x += vel.x * dt; pos.z += vel.z * dt; resolve(dt, S.t > 0.5); const f = floorAt(pos.x, pos.z, pos.y + 0.4); S.vy -= G * dt; pos.y += S.vy * dt; if (pos.y <= f) { pos.y = f; if (S.vy < -3) { S.vy *= -0.28; } else S.vy = 0; const fr = Math.exp(-4.2 * dt); vel.x *= fr; vel.z *= fr; }
    if (isWater(pos.x, pos.z, pos.y + 0.4) && pos.y < waterY(pos.x, pos.z) - 0.6) { enterWater(); return; }
    if (!S.up && S.t > 1.12 && Math.hypot(vel.x, vel.z) < 0.9 && pos.y <= f + 0.05) { S.up = true; S.t = 2; char?.setAnim('getup'); if (S.shout) { say(S.shout); S.shout = null; } } if (S.up && S.t > 3.35) { S.state = 'foot'; S.grounded = true; S.invul = 1.4; vel.set(0, 0, 0); }
  }

  // ---- vehicles ---------------------------------------------------------------------------------------------------------------------------------
  function doorPose(v, side) { if (v.model?.bus) { const lx = -(v.halfW + 0.42), lz = v.model.bus.doors[0].z, sn = Math.sin(v.yaw), c = Math.cos(v.yaw); return { x: v.pos.x + lx * c + lz * sn, z: v.pos.z - lx * sn + lz * c, yaw: Math.atan2(c, -sn) }; }   // buses are entered by the front door
    const s = v.seats[0], lx = side * (v.halfW + (v.isBike ? 0.42 : 0.5)), lz = s.z + (v.isBike ? 0 : 0.12), sn = Math.sin(v.yaw), c = Math.cos(v.yaw); return { x: v.pos.x + lx * c + lz * sn, z: v.pos.z - lx * sn + lz * c, yaw: Math.atan2(-side * c, side * sn) }; }
  function enter(v, o = {}) {
    if (!v || v.removed || S.vehicle === v) return false; if (S.mount) S.mount.end?.('enter'); if (S.vehicle) exit({ instant: true }); if (v.locked && !o.instant && !o.force) { bus.emit('toast', { text: '锁着呢。总不能砸窗吧？', icon: 'lock' }); ctx.audio?.play?.('locked', { x: pos.x, z: pos.z }); return false; }
    if (o.instant) { S.enter = null; S.climb = null; sit(v, !o.slide); return true; } if (S.state !== 'foot' && S.state !== 'swim') return false; const L = doorPose(v, 1), Rr = doorPose(v, -1), dl = Math.hypot(L.x - pos.x, L.z - pos.z), dr = Math.hypot(Rr.x - pos.x, Rr.z - pos.z), free = (d) => !blocked(d.x, d.z, pos.y, 0.24); let side = dl < dr + 1 ? 1 : -1; if (!free(side > 0 ? L : Rr) && free(side > 0 ? Rr : L)) side = -side;
    S.enter = { v, side, t: 0, phase: 'go', wasSwim: S.state === 'swim', stole: v.driver === 'ai' }; S.state = 'enter'; v.reserved = true; if (v.driver === 'ai') { ctx.traffic?.stopDriving?.(v); say('借用一下！'); } hold(v); return true;
  }
  function hold(v) { const i = v.input; if (i && v.driver !== 'player') { i.throttle = 0; i.brake = 0; i.steer = 0; i.handbrake = true; i.boost = false; } }
  function cancelEnter() { const e = S.enter; if (!e) return; e.v.reserved = false; S.enter = null; S.state = e.wasSwim && isWater(pos.x, pos.z, pos.y + 1) ? 'swim' : 'foot'; }
  function enterStep(dt, mag) {
    const e = S.enter, v = e.v; e.t += dt; if (!v || v.removed || v.wrecked) return cancelEnter(); hold(v);
    if (e.phase === 'go') {
      if ((mag > 0.6 && e.t > 0.55) || input.pressed('enter') && e.t > 0.2) { if (e.stole && v.driver === 'ai') ctx.traffic?.resume?.(v); return cancelEnter(); } const d = doorPose(v, e.side); let tx = d.x, tz = d.z; const gap = Math.hypot(tx - pos.x, tz - pos.z);
      if (gap > 0.8) { const s = Math.sin(v.yaw), c = Math.cos(v.yaw), dx = pos.x - v.pos.x, dz = pos.z - v.pos.z, lx = dx * c - dz * s, lz = dx * s + dz * c, m = 0.5; if (Math.sign(lx) !== e.side || Math.abs(lx) < v.halfW - 0.1) { const ez = lz >= 0 ? 1 : -1, wx = Math.abs(lz) < v.halfL + 0.02 && Math.sign(lx) !== e.side ? Math.sign(lx || 1) * (v.halfW + m) : e.side * (v.halfW + m), wz = ez * (v.halfL + m); tx = v.pos.x + wx * c + wz * s; tz = v.pos.z - wx * s + wz * c; } }   // walk round the bonnet or boot
      const dx = tx - pos.x, dz = tz - pos.z, D = Math.hypot(dx, dz) || 1, sp = Math.min(e.wasSwim ? 2.6 : 6.2, 1.8 + gap * 4); drive2D(dt, dx / D, dz / D, sp, 34); pos.x += vel.x * dt; pos.z += vel.z * dt; if (!e.wasSwim) { resolve(dt, false); const f = floorAt(pos.x, pos.z, pos.y + STEP); if (Math.abs(f - pos.y) < 0.6) pos.y = f; } S.yaw = dampAngle(S.yaw, gap > 0.7 ? Math.atan2(dx, dz) : d.yaw, 11, dt); char?.setAnim(e.wasSwim ? 'swim' : 'walk', Math.hypot(vel.x, vel.z)); const lim = Math.abs(v.speed) > 1 ? 5 : 3.2;
      if ((gap < 0.42 || e.t > lim) && Math.abs(v.speed) < 2.2) { e.phase = 'open'; e.t = 0; vel.set(0, 0, 0); e.fx = pos.x; e.fz = pos.z; v.openDoor?.(1.1); if (!v.isBike && !v.isBoat) char?.setAnim('open'); ctx.audio?.play?.('door_open', { x: pos.x, z: pos.z }); if (v.driver === 'ai') eject(v, e.side); } else if (e.t > 7) cancelEnter(); return;
    }
    const d = doorPose(v, e.side), k = smooth(0, 0.2, e.t); pos.x = lerp(e.fx, d.x, k); pos.z = lerp(e.fz, d.z, k); S.yaw = dampAngle(S.yaw, d.yaw, 14, dt); if (e.t > (v.isBike || v.isBoat ? 0.12 : e.stole ? 0.6 : 0.3)) sit(v, false, e);
  }
  /** The previous driver hops out, more offended than hurt. */
  function eject(v, side) { const d = doorPose(v, -side || 1), out2 = doorPose(v, side), s = Math.sin(v.yaw), c = Math.cos(v.yaw); v.driver = null; v.hasCharacter = false; const p = ctx.peds?.ejectDriver ? ctx.peds.ejectDriver(v, { x: out2.x - s * 1.5, z: out2.z - c * 1.5, yaw: out2.yaw + Math.PI }) : null; void d; void p; if (!v.owned && !v.mission) { bus.emit('crime', { kind: 'borrow', x: pos.x, z: pos.z, heat: 1, v }); } }
  function sit(v, instant, e) {
    if (v.driver === 'ai') { ctx.traffic?.stopDriving?.(v); v.driver = null; } const wx = pos.x, wy = pos.y, wz = pos.z; S.vehicle = v; S.enter = null; S.state = 'drive'; S.t = 0; v.driver = 'player'; v.reserved = false; v.asleep = false; vel.set(0, 0, 0); S.lean = S.acc = 0; S.stepOff = 0; if (v.input) v.input.handbrake = false; char?.setProp(null); char?.setLean(0, 0); char?.attachTo(v.seats[0]);
    S.slide = null; if (!instant && char) { v.group.updateWorldMatrix(true, false); tmp.set(wx, wy, wz); v.group.worldToLocal(tmp); const q = v.seats[0]; S.slide = { x: tmp.x, y: tmp.y + 0.5, z: tmp.z, sx: q.x, sy: q.y, sz: q.z, yaw: wrapPi(S.yaw - v.yaw) }; } v.openDoor?.(0.35); bus.emit('vehicle:enter', { v, stole: !!e?.stole }); syncSeat(0);
  }
  function syncSeat(dt) {
    const v = S.vehicle; S.t += dt; pos.copy(v.pos); S.yaw = v.yaw; vel.set(v.vel?.x || 0, 0, v.vel?.z || 0); if (!char) return; const s = S.slide; if (s) { const t = Math.min(1, S.t / 0.42), k = t * t * (3 - 2 * t); group.position.set(lerp(s.x, s.sx, k), lerp(s.y, s.sy, k) + Math.sin(k * Math.PI) * 0.12, lerp(s.z, s.sz, k)); group.rotation.y = s.yaw * (1 - k); if (t >= 1) S.slide = null; }
    const i = v.input || {}, sp = v.speed || 0; S.gl = damp(S.gl || 0, clamp((v.yawRate || 0) * sp * 0.05, -1, 1), 6, dt); S.ga = damp(S.ga || 0, clamp((sp - (S.ps ?? sp)) / Math.max(dt, 1e-3) * 0.06, -1, 1), 5, dt); S.ps = sp; S.st = damp(S.st || 0, i.steer || 0, 10, dt); char.setDrive(S.st, i.throttle || 0, S.gl, S.ga, v.isBike && !v.isBoat && Math.abs(sp) < 1 ? 1 : 0); char.setVisible(!S.hidden); S.look.set(v.pos.x + Math.sin(v.yaw - S.st * 0.7) * 20, v.pos.y + 1.4, v.pos.z + Math.cos(v.yaw - S.st * 0.7) * 20); char.headLook(null);
  }
  function freeSpot(v) {                                                                    // where to step out: driver side, other side, back, front, then anywhere
    const s = Math.sin(v.yaw), c = Math.cos(v.yaw), at = (lx, lz) => ({ x: v.pos.x + lx * c + lz * s, z: v.pos.z - lx * s + lz * c }), z = v.seats[0].z, W = v.halfW + 0.55, cand = [at(W, z), at(-W, z), at(W, z - 1.4), at(-W, z - 1.4), at(0, -v.halfL - 0.7), at(0, v.halfL + 0.7)];
    for (const p of cand) { const y = rawFloor(p.x, p.z, v.pos.y + 1.2); if (isWater(p.x, p.z, v.pos.y + 1.2) || Math.abs(y - v.pos.y) > 1.6 || blocked(p.x, p.z, y, 0.27) || colliders.ray(v.pos.x, v.pos.z, p.x, p.z, v.pos.y + 0.7, v.pos.y + 0.7, (o) => !o.breakable) || ctx.vehicles.list.some((q) => q !== v && carHit(q, p.x, p.z, 0.25))) continue; return { ...p, y }; } return null;
  }
  function exit(o = {}) {
    const v = S.vehicle; if (!v) return false; const sp = Math.hypot(v.vel?.x || 0, v.vel?.z || 0), dead = v.removed; S.vehicle = null; S.slide = null; if (v.driver === 'player') v.driver = null; char?.attachTo(null); char?.setVisible(true); if (v.input) { v.input.throttle = v.input.brake = v.input.steer = 0; v.input.handbrake = sp < 6; v.input.boost = false; } let p = null, wet = o.water;
    if (!wet && v.isBoat) { let best = 1e9; for (let r = 0.5; r < 4.2; r += 0.5) for (let a = 0; a < 16; a++) { const A = a / 16 * 6.283, s = Math.sin(v.yaw), c = Math.cos(v.yaw), lx = Math.cos(A) * (v.halfW + r), lz = Math.sin(A) * (v.halfL + r), x = v.pos.x + lx * c + lz * s, z = v.pos.z - lx * s + lz * c, y = rawFloor(x, z, v.pos.y + 3); if (y > SEA + 0.3 && y < v.pos.y + 3.4 && !blocked(x, z, y, 0.27)) { const d = Math.hypot(x - v.pos.x, z - v.pos.z); if (d < best) { best = d; p = { x, z, y }; } } } if (!p) wet = true; } else if (!wet) p = freeSpot(v) || (() => { pos.copy(v.pos); return nearestDry(v.pos.x, v.pos.z, v.halfW + 0.4); })();
    if (wet) { const s = Math.sin(v.yaw), c = Math.cos(v.yaw), W = v.halfW + 0.8; pos.set(v.pos.x + W * c, waterY(v.pos.x, v.pos.z) - 1.2, v.pos.z - W * s); S.vy = -2; S.state = 'foot'; if (!isWater(pos.x, pos.z, 0.5)) { const d = nearestDry(pos.x, pos.z); pos.set(d.x, d.y, d.z); S.grounded = true; } else enterWater(); }
    else { pos.set(p.x, p.y, p.z); S.state = 'foot'; S.grounded = true; S.vy = 0; } S.yaw = v.yaw; S.t = 0; S.invul = 1.0; vel.set(0, 0, 0); S.nearCar = null; S.scan = 0.4; char?.setAnim(S.state === 'swim' ? 'swim' : 'idle', 0); apply(0); bus.emit('vehicle:exit', { v }); if (!dead && !o.instant && sp > 5 && S.state === 'foot') { S.invul = 0; knock({ dx: v.vel.x, dz: v.vel.z, speed: Math.min(14, sp), soft: true }); S.invul = 2; say('帅是帅，就是疼。'); } if (!o.instant) ctx.audio?.play?.('door_close', { x: pos.x, z: pos.z }); return true;
  }

  // ---- shared -----------------------------------------------------------------------------------------------------------------------------------------
  function teleport(x, z, yaw = S.yaw, y) { if (S.mount) S.mount.end?.('teleport'); if (S.vehicle) { if (ctx.vehicles?.place) { ctx.vehicles.place(S.vehicle, x, z, yaw, y); syncSeat(0); return; } exit({ instant: true }); } S.enter = null; S.climb = null; S.state = 'foot'; S.vy = 0; S.grounded = true; S.stepOff = 0; vel.set(0, 0, 0); S.yaw = yaw; pos.set(x, y ?? rawFloor(x, z, 60), z); if (blocked(x, z, pos.y, 0.2)) { const p = nearestDry(x, z); pos.set(p.x, p.y, p.z); } S.stuckT = 0; S.prevX = pos.x; S.prevZ = pos.z; char?.setAnim('idle', 0); if (char) { char.fl = char.fr = undefined; } if (isWater(pos.x, pos.z, pos.y + 0.5) && pos.y < SEA + 0.2) { S.state = 'swim'; pos.y = SEA - 1.3; } apply(0); }
  function say(text) { char?.say?.(Math.min(3, 0.7 + text.length * 0.13)); bus.emit('ped:bark', { ped: api, text, who: '阿潮', dur: Math.min(3.4, 1.3 + text.length * 0.13) }); }
  function failsafe(dt, mag) {
    if (!Number.isFinite(pos.x + pos.y + pos.z) || (pos.y < -14 && !(ctx.metro?.inside && pos.y > -45))) { pos.set(S.safe.x, S.safe.y, S.safe.z); vel.set(0, 0, 0); S.vy = 0; S.state = 'foot'; S.grounded = true; bus.emit('unstuck', {}); return; }
    if (S.state === 'foot' && S.grounded) { S.safeT += dt; if (S.safeT > 1 && !blocked(pos.x, pos.z, pos.y, 0.2)) { S.safeT = 0; S.safe.x = pos.x; S.safe.y = pos.y; S.safe.z = pos.z; S.safe.yaw = S.yaw; } }
    if ((S.state === 'foot') && mag > 0.5 && S.control) { S.winT = (S.winT || 0) + dt; if (S.winT > 0.5) { const moved = Math.hypot(pos.x - (S.prevX ?? pos.x), pos.z - (S.prevZ ?? pos.z)); S.stuckT = moved < 0.12 ? S.stuckT + S.winT : 0; S.winT = 0; S.prevX = pos.x; S.prevZ = pos.z; } } else { S.stuckT = 0; S.winT = 0; S.prevX = pos.x; S.prevZ = pos.z; }
    // pushing against one flat wall is normal; being held in every direction is not
    if (S.stuckT > 2.2) { S.stuckT = 0; let open = 0; for (let i = 0; i < 8; i++) { const a = i * 0.785; if (!colliders.ray(pos.x, pos.z, pos.x + Math.sin(a) * 0.95, pos.z + Math.cos(a) * 0.95, pos.y + 0.6, pos.y + 0.6, (o) => !o.breakable)) open++; } if (open < 3 || !S.grounded) { const p = nearestDry(pos.x, pos.z, 1); pos.set(p.x, p.y, p.z); S.grounded = true; S.vy = 0; bus.emit('unstuck', {}); } }
    if (!S.grounded && S.state === 'foot' && S.air > 6) { const p = nearestDry(pos.x, pos.z); pos.set(p.x, p.y, p.z); S.grounded = true; S.vy = 0; S.air = 0; }
  }
  function apply(dt) { if (S.vehicle || S.mount) return; group.position.set(pos.x, pos.y + S.stepOff, pos.z); group.rotation.set(0, S.yaw, 0); if (dt >= 0 && char) char.setLean(S.lean, S.acc); }
  function steps(sp) { if (!char) return; const ph = char.anim.st.phase, h = ph < 0.5 ? 0 : 1; if (h !== S.foot && sp > 0.4 && S.grounded) { S.foot = h; bus.emit('footstep', { surface: surface(), x: pos.x, z: pos.z, speed: sp }); } }
  const EMOTES = ['wave', 'cheer', 'dance', 'taichi', 'clap'];

  const api = {
    isPlayer: true, name: '阿潮', role: 'achao', pos, vel, group, char, get yaw() { return S.yaw; }, set yaw(v) { S.yaw = v; }, get speed() { return S.vehicle ? Math.abs(S.vehicle.speed || 0) : Math.hypot(vel.x, vel.z); }, get state() { return S.state; }, get vehicle() { return S.vehicle; }, get stamina() { return S.stamina; }, get grounded() { return S.grounded; }, get control() { return S.control; }, get nearCar() { return S.nearCar; }, get swimming() { return S.state === 'swim'; }, get entering() { return S.enter?.v || null; },
    /** Context prompt for the HUD. Others may assign one ({key, text}); it wins until they set null. */
    get prompt() { return S.ext || S.own; }, set prompt(p) { S.ext = p || null; },
    get bubbleY() { return S.vehicle ? S.vehicle.h + 0.5 : (char?.bubbleY ?? 2); },
    /** Passenger mode. m = { update(dt) places the character itself and writes pos / vel, camera(dt, lx, ly, tools) → true when it aimed the camera, end(why) }; null hands control back (see game/buses_ride.js). */
    get mount() { return S.mount || null; }, setMount(m) { if (S.enter) cancelEnter(); S.mount = m || null; S.enter = null; S.climb = null; S.nearCar = null; S.scanC = m ? 0.6 : 2; S.own = null; S.lean = S.acc = 0; vel.set(0, 0, 0); if (m) S.state = 'ride'; else { S.state = 'foot'; S.grounded = true; S.vy = 0; S.air = 0; S.invul = 1.2; S.stuckT = 0; S.stepOff = 0; S.prevX = pos.x; S.prevZ = pos.z; } },
    teleport, enter, exit, seat(v) { return enter(v, { instant: true }); }, unseat(o) { return exit({ instant: true, ...(o || {}) }); }, eject(o) { return exit(o || {}); }, knock, say, nearestDry, floorAt,
    setControl(on) { S.control = !!on; if (!on) { S.emote = 0; } }, setVisible(v) { S.hidden = !v; char?.setVisible(v); },
    /** Hold a pose for cutscenes (null to release), with an optional prop. */
    pose(name, prop) { S.posed = name || null; if (prop !== undefined) char?.setProp(prop); else if (!name) char?.setProp(null); }, lookAt(p) { S.lookT = p || null; },
    update(dt) {
      if (dt <= 0) return; S.own = null; S.invul -= dt; S.landT = (S.landT || 0) - dt; const cy = camYaw(), ax = S.control ? input.axis.moveX : 0, ay = S.control ? input.axis.moveY : 0, sn = Math.sin(cy), c = Math.cos(cy), mx = sn * ay - c * ax, mz = c * ay + sn * ax, mag = Math.min(1, Math.hypot(mx, mz));
      if (S.mount) { S.mount.update(dt, mx, mz, mag); if (S.mount) { char?.update(dt, true); ctx.focus.set(pos.x, pos.y, pos.z); } return; }
      if (S.vehicle) {
        const v = S.vehicle; if (v.removed) exit({ instant: true }); else { S.state = 'drive'; syncSeat(dt); if (S.control && input.pressed('enter') && S.t > 0.35) { input.consume?.('enter'); const sp = Math.abs(v.speed || 0); if (sp > 3 && sp < 6 && !v.isBike) { S.wantOut = 1; } else exit({}); } if (S.wantOut && S.vehicle) { if (v.input) { v.input.brake = 1; v.input.throttle = 0; } S.wantOut += dt; if (Math.abs(v.speed) < 2.5 || S.wantOut > 2.4) { S.wantOut = 0; exit({}); } } }
        if (S.vehicle && char) char.groundAt = null; char?.update(dt); if (S.vehicle) ctx.focus.set(pos.x, pos.y, pos.z); return;
      }
      S.wantOut = 0; if (S.state !== 'enter' && S.state !== 'down' && S.state !== 'climb') { S.scanC = (S.scanC || 0) - dt; if (S.scanC <= 0) { S.scanC = 0.12; S.nearCar = S.control ? findCar() : null; } const nc = S.nearCar; if (nc && !nc.removed) { S.own = { key: 'enter', text: (nc.isBoat ? '上船' : nc.isBike ? '骑上' : nc.service ? '开走' : '上车') + ' · ' + (nc.name || nc.spec?.name || '车') }; if (S.control && input.pressed('enter')) { input.consume?.('enter'); enter(nc); } } }
      switch (S.state) {
        case 'enter': enterStep(dt, mag); break; case 'climb': climbStep(dt); break; case 'down': down(dt); break; case 'swim': swim(dt, mx, mz, mag); break;
        default: {
          const sp = footMove(dt, mx, mz, mag); pos.x += vel.x * dt; pos.z += vel.z * dt; resolve(dt); if (S.state !== 'foot') break; vertical(dt); if (S.state !== 'foot') break; if (S.control && input.pressed('jump')) { S.jumpBuf = 0.13; S.emote = 0; } S.jumpBuf -= dt; const dx = mag > 0.1 ? mx / mag : Math.sin(S.yaw), dz = mag > 0.1 ? mz / mag : Math.cos(S.yaw);
          if (S.jumpBuf > 0) { if (tryMantle(dx, dz, S.grounded ? 1.55 : 1.15)) { S.jumpBuf = 0; break; } if (S.grounded || S.coyote > 0) jump(); } else if (!S.grounded && S.vy < 1.5 && mag > 0.4 && S.air > 0.12 && tryMantle(dx, dz, 1.05)) break; else if (S.grounded && sp > 5 && input.down('sprint') && tryMantle(dx, dz, 0.85)) break;
          if (!S.grounded && pos.y < waterY(pos.x, pos.z) - 0.75 && isWater(pos.x, pos.z, pos.y + 0.4)) { enterWater(); break; }
          if (S.control && input.pressed('taunt')) S.emote = S.emote ? 0 : 1 + Math.floor(Math.random() * EMOTES.length); if (mag > 0.1) S.emote = 0;
          if (char) { if (S.posed) char.setAnim(S.posed, 0); else if (!S.grounded) { if (S.vy < -5.5 && char.animName !== 'fall') char.setAnim('fall'); else if (char.animName !== 'jump' && char.animName !== 'fall' && S.air > 0.14) char.setAnim('jump'); } else if (S.landT > 0 && sp < 3.4 && char.animName === 'land') { /* let the landing absorb */ } else if (sp > 0.12) char.setAnim('walk', sp); else char.setAnim(S.emote ? EMOTES[S.emote - 1] : 'idle', 0); steps(sp); }
        }
      }
      if (S.vehicle) { if (char) { char.groundAt = null; char.update(dt); } return; } failsafe(dt, mag); apply(dt); ctx.focus.set(pos.x, pos.y, pos.z);
      if (char) { if (S.lookT) char.headLook(S.lookT); else if (S.state === 'foot' && Math.hypot(vel.x, vel.z) < 0.4 && !S.emote) { S.look.set(pos.x + sn * 14, pos.y + 1.6, pos.z + c * 14); char.headLook(Math.abs(wrapPi(cy - S.yaw)) < 1.7 ? S.look : null); } else char.headLook(null); char.groundAt = S.state === 'foot' && S.grounded ? rawFloor : null; char.update(dt, true); }
    },
    dispose() { char?.dispose(); },
  };
  bus.on('vehicle:remove', ({ v } = {}) => { if (v && S.vehicle === v) exit({ instant: true }); });
  const sp = ctx.MAP?.pois?.find((p) => p.id === 'haishangshijie'); teleport(sp?.x ?? 0, sp?.z ?? 0, 2.2); return api;
}
