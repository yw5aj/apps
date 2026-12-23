// 会走路的东西：Actor（通用）、Player（主角操控）、Followers（队友跟随）、Enemy（明雷）
import * as THREE from 'three'
import { damp, clamp, ENV, E } from './globals.js'

export const FACE = { s: 0, e: Math.PI / 2, n: Math.PI, w: -Math.PI / 2, down: 0, right: Math.PI / 2, up: Math.PI, left: -Math.PI / 2 }
export const faceAngle = f => f === undefined || f === null ? 0 : typeof f === 'number' ? f : FACE[f] ?? 0
const wrap = a => { a = (a + Math.PI) % (Math.PI * 2); if (a < 0) a += Math.PI * 2; return a - Math.PI }

/** 占位小人：chars 模块没好时用。接口同 createChar 的子集。 */
export function placeholderChar(color = '#3d5a80') {
  const obj = new THREE.Group(), m = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 })
  const add = (g, c, y, z = 0, x = 0) => { const o = new THREE.Mesh(g, m(c)); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; obj.add(o); return o }
  const body = add(new THREE.CapsuleGeometry(0.21, 0.42, 6, 14), color, 0.62), head = add(new THREE.SphereGeometry(0.27, 20, 14), '#f0cfb0', 1.22)
  const hair = add(new THREE.SphereGeometry(0.29, 20, 10, 0, 6.3, 0, 1.75), '#2a2320', 1.26, -0.03)
  const l1 = add(new THREE.CapsuleGeometry(0.08, 0.2, 4, 8), '#2c3140', 0.2, 0, -0.1), l2 = add(new THREE.CapsuleGeometry(0.08, 0.2, 4, 8), '#2c3140', 0.2, 0, 0.1)
  add(new THREE.SphereGeometry(0.03, 8, 8), '#1c1a1a', 1.22, 0.25, -0.09); add(new THREE.SphereGeometry(0.03, 8, 8), '#1c1a1a', 1.22, 0.25, 0.09)
  let anim = 'idle', t = Math.random() * 5, sp = 1
  return {
    obj, height: 1.55, isPlaceholder: true,
    play(n, o = {}) { anim = n; sp = o.speed || 1; return Promise.resolve() }, face() { }, look() { }, setTint() { }, opacity() { }, attach() { },
    update(dt) {
      t += dt * sp; const w = anim === 'walk' ? 9 : anim === 'run' ? 13 : 0, a = w ? 0.16 : 0
      l1.position.z = Math.sin(t * w) * a; l2.position.z = -Math.sin(t * w) * a
      const b = w ? Math.abs(Math.sin(t * w)) * 0.045 : Math.sin(t * 2.2) * 0.012; body.position.y = 0.62 + b; head.position.y = 1.22 + b * 1.2; hair.position.y = 1.26 + b * 1.2
    },
  }
}

/** 给角色材质打标（见 globals.js ENV_ACTOR），纸境里人物保留颜色 */
export function markActor(o) {
  let n = 0
  o.traverse(m => {
    for (const q of [].concat(m.material || [])) {
      n++; if (q.defines?.ENV_ACTOR !== undefined) continue
      q.defines = { ...q.defines, ENV_ACTOR: '' }; q.needsUpdate = true
      if (q.transparent && q.blending === THREE.NormalBlending) { q.blending = THREE.CustomBlending; q.blendSrc = THREE.SrcAlphaFactor; q.blendDst = THREE.OneMinusSrcAlphaFactor; q.blendSrcAlpha = THREE.ZeroFactor; q.blendDstAlpha = THREE.OneFactor } // 脸贴片不许覆盖标记
    }
  }); return n
}

export class Actor {
  constructor(eng, char, o = {}) {
    this.eng = eng; this.id = o.id; this.obj = new THREE.Group(); this.obj.name = 'actor:' + (o.id || '')
    this.x = o.x || 0; this.z = o.z || 0; this.yOff = o.y || 0; this.r = o.r ?? 0.3; this.on = o.solid !== false
    this.angle = this.want = faceAngle(o.face); this.speed = 2.4; this.vel = 0; this.anim = ''; this.idle = o.idle || 'idle'
    this.blob = o.blob ?? 0.42; this.visible = true; this.turnK = 11
    if (char) this.setModel(char)
    this.sync(0, true)
  }
  get pos() { return this.obj.position }
  setModel(c) { if (this.char) this.obj.remove(this.char.obj); this.char = c; if (c) { this.obj.add(c.obj); this._mk = 0; this.anim = ''; this._play(this.idle) } }
  _play(n, sp = 1) { if (this.anim === n && Math.abs((this._sp || 1) - sp) < 0.08) return; const same = this.anim === n; this.anim = n; this._sp = sp; if (same && this.char?.setSpeed) return this.char.setSpeed(sp); return this.char?.play?.(n, { loop: true, fade: 0.16, speed: sp }) }
  /** 演出用：播动作；非循环播完回到 idle */
  play(n, o = {}) {
    const back = this.hold && this._loop; this.hold = true; this.anim = n; const p = this.char?.play?.(n, o); if (o.loop) { this._loop = { n, o }; return p }
    return Promise.resolve(p).then(() => { if (this.anim !== n) return; if (back && this._loop === back) this.play(back.n, back.o); else { this.hold = false; this.anim = '' } })   // 坐着递个东西，递完接着坐
  }
  unhold() { this.hold = false; this.anim = ''; this._loop = null }
  setIdle(n) { this.idle = n; this.anim = '' }
  teleport(x, z, face) { this.stop(); this.x = x; this.z = z; if (face !== undefined) this.angle = this.want = faceAngle(face); this.vel = 0; this.sync(0, true) }
  face(f) { this.want = faceAngle(f) }
  lookAt(o) { const p = o.position || (typeof o.pos === 'object' && o.pos) || o; this.want = Math.atan2(p.x - this.x, p.z - this.z) }
  stop() { const r = this._res; this.path = null; this._res = null; r?.(false) }
  /** 走到某处；到了 resolve(true)，被打断 resolve(false) */
  moveTo(x, z, { run = false, direct = false, speed } = {}) {
    this.stop(); this.unholdIfIdle()
    const p = direct ? [{ x, z }] : this.eng.nav.path(this, { x, z }); if (!p) return Promise.resolve(false)
    this.path = p; this.pathRun = run; this.pathSpeed = speed; this.stuck = 0; this.direct = direct
    return new Promise(r => { this._res = r })
  }
  walkTo(x, z, o) { return this.moveTo(x, z, o) }
  unholdIfIdle() { if (this.hold) this.unhold() }
  _arrive() { const r = this._res; this.path = null; this._res = null; r?.(true) }
  /** 沿路径给出期望速度方向 */
  _steer() {
    if (!this.path) return null
    let t = this.path[0], dx = t.x - this.x, dz = t.z - this.z, d = Math.hypot(dx, dz)
    while (d < (this.path.length > 1 ? 0.22 : 0.06)) { this.path.shift(); if (!this.path.length) { this._arrive(); return null } t = this.path[0]; dx = t.x - this.x; dz = t.z - this.z; d = Math.hypot(dx, dz) }
    return { x: dx / d, z: dz / d, d, last: this.path.length === 1 }
  }
  step(dt, dir, speed) { // 沿 dir 以 speed 推进；返回实际速度
    const mv = Math.min(speed * dt, dir.d ?? 9)
    if (this.direct && this.path) { this.x += dir.x * mv; this.z += dir.z * mv; return mv / dt }
    const got = this.eng.nav.move(this, dir.x * mv, dir.z * mv, this.r > 0.28 ? 0.28 : this.r, this)
    return got / Math.max(dt, 1e-4)
  }
  update(dt) {
    const s = this._steer(); let v = 0
    if (s) {
      const sp = this.pathSpeed || (this.pathRun ? 4.6 : this.speed); this.vel = damp(this.vel, sp, 9, dt)
      this.want = Math.atan2(s.x, s.z); v = this.step(dt, s, this.vel)
      this.stuck = v < this.vel * 0.2 ? this.stuck + dt : 0; if (this.stuck > 0.6) { const r = this._res; this.path = null; this._res = null; r?.(false) }
    } else this.vel = damp(this.vel, 0, 14, dt)
    if (!this.hold) this.path ? this._play(this.pathRun ? 'run' : 'walk', this.vel / (this.pathRun ? 4.6 : 2.4)) : this._play(this.idle)
    this.sync(dt)
  }
  /** 按画面里的像素高度选网格精度，带一点粘性 */
  _lodPick() {
    const e = this.eng, h = e.lod.px(this.char.height || 1.5, this.x, this.obj.position.y + .7, this.z), k = this._lv === 0 ? .88 : 1.05, t = e.Q.lodPx
    this._lv = h > t * k ? 0 : h > 42 ? 1 : 2; this.char.setLod(this._lv)
    const p = e.project({ x: this.x, y: this.obj.position.y + .7, z: this.z }), m = 160; this._skip ??= Math.random() * 4 | 0; this._far = p.x < -m || p.x > e.w + m || p.y < -m || p.y > e.h + m
  }
  sync(dt, snap) {
    this.angle = snap ? this.want : this.angle + wrap(this.want - this.angle) * (1 - Math.exp(-this.turnK * dt))
    const y = this.eng.nav.heightAt(this.x, this.z) + this.yOff, p = this.obj.position
    p.x = this.x; p.z = this.z; p.y = snap ? y : damp(p.y, y, 16, dt); this.obj.rotation.y = this.angle; this.obj.visible = this.visible
    if (this.char && dt) { if (this.char.setLod && (this._lt = (this._lt ?? (Math.random() * 12 | 0)) + 1) % 12 === 0) this._lodPick()
      // 画面外的路人：骨骼、头发每 4 帧算一次（动作时长不变）；主角、队友、正在演戏的照常
      if (this._far && !this.hold && !this.self) { this._acc = (this._acc || 0) + dt; if (++this._skip % 4) return this._mark(); dt = Math.min(this._acc, 0.1); this._acc = 0 }
      // 画面里但很小、只是站着的路人：隔一帧算一次，错开着来
      if (this._lv > 0 && !this.hold && !this.self && !this.follow && this.vel < .05 && !this.path && dt < .02) { this._ac2 = (this._ac2 || 0) + dt; if (++this._skip % 2) return this._mark(); dt = Math.min(this._ac2, .1); this._ac2 = 0 }
      this.char.update?.(dt)
    }
    this._mark()
  }
  _mark() {
    if (this.char && this._mk >= 0 && this._mk++ % 12 === 0 && markActor(this.char.obj)) this._mk = -1 // 角色网格可能是异步到的，等它
  }
}

export class Player extends Actor {
  constructor(eng) {
    super(eng, null, { id: 'player' }); this.self = true; this.enabled = true; this.speed = 2.6; this.runSpeed = 4.6; this.run = false; this.running = false
    this.dir = { x: 0, z: 1 }; this.stepAcc = 0; this.trail = []; this.pushes = [0, 0, 0]
    eng.nav.addDynamic(this)
  }
  setModel(c) { super.setModel(c); return this }
  teleport(x, z, face) { super.teleport(x, z, face); this.trail.length = 0; this.eng.followers?.snap() }
  update(dt) {
    let dir = null, run = false, analog = 1
    const a = this.eng.input.axis(), l = Math.hypot(a.x, a.z)
    if (this.enabled && l > 0.01) {
      if (this.path) this.stop(); if (this.hold) this.unhold()
      dir = { x: a.x / l, z: a.z / l }; run = a.run || this.run; analog = clamp(l * 1.15, 0.35, 1); this.eng._pending = null
    } else { const s = this._steer(); if (s) { dir = s; run = this.pathRun } }
    let v = 0
    if (dir) {
      const top = (run ? this.runSpeed : this.speed) * (this.path ? (this.pathSpeed ? this.pathSpeed / (run ? this.runSpeed : this.speed) : 1) : analog)
      this.vel = damp(this.vel, top, 10, dt)
      // 转身：方向先缓动，再走
      const w = Math.atan2(dir.x, dir.z); this.want = w
      v = this.step(dt, dir, this.vel); this.dir.x = dir.x; this.dir.z = dir.z
      if (this.path) { this.stuck = v < this.vel * 0.15 ? this.stuck + dt : 0; if (this.stuck > 0.5) this.stop() }
    } else if (this.vel > 0.05) { // 松手后一点点滑步收势
      this.vel = damp(this.vel, 0, 16, dt); if (this.vel > 0.3) v = this.step(dt, { ...this.dir, d: 9 }, this.vel)
    } else this.vel = 0
    this.running = run && !!dir; this.moving = !!dir
    this.actual = v
    if (!this.hold) { if (dir && this.vel > 0.4) { const r = this.vel > (this.speed + this.runSpeed) / 2 && run; this._play(r ? 'run' : 'walk', clamp(this.vel / (r ? this.runSpeed : this.speed), 0.5, 1.4)) } else this._play(this.idle) }
    this.sync(dt)
    // 脚步
    if (v > 0.3) {
      this.stepAcc += v * dt; const stride = this.running ? 1.15 : 0.72
      if (this.stepAcc > stride) { this.stepAcc = 0; const s = this.eng.nav.surfaceAt(this.x, this.z); this.eng.emit('step', { surface: s, run: this.running, x: this.x, z: this.z }); if (this.running && s !== 'water') this.eng.fx?.burst(s === 'grass' ? 'grass' : 'dust', { x: this.x, y: this.pos.y + 0.05, z: this.z }, { n: 3, scale: 0.6 }) }
    }
    const T = this.trail, last = T[0]; if (!last || Math.hypot(last.x - this.x, last.z - this.z) > 0.12) { T.unshift({ x: this.x, z: this.z }); if (T.length > 60) T.pop() }
    // 踩草
    ENV[E.player] = this.x; ENV[E.player + 1] = this.pos.y; ENV[E.player + 2] = this.z; ENV[E.player + 3] = v
    for (let i = 0; i < 3; i++) { const q = T[Math.min(T.length - 1, i * 4)] || this, o = E.push + i * 4; ENV[o] = q.x; ENV[o + 1] = q.z; ENV[o + 2] = 0.62 - i * 0.08; ENV[o + 3] = 1 - i * 0.3 }
  }
}

/** 队友跟随：沿主角走过的脚印走，永远不挡路 */
export class Followers {
  constructor(eng) { this.eng = eng; this.list = [] }
  /** chars: createChar(...) 数组；空数组 = 没有队友 */
  set(chars = []) {
    const keep = new Set(chars.map(c => c.char || c)); for (const f of this.list) { f.obj.removeFromParent(); if (!keep.has(f.char)) f.char?.dispose?.() } // 换下来的队友要释放脸贴图和骨骼贴图
    this.list = chars.map((c, i) => { const a = new Actor(this.eng, c.char || c, { id: c.id || 'follower' + i, solid: false }); a.gap = 1.15 * (i + 1); this.eng.actorRoot.add(a.obj); return a }); this.snap(); return this.list
  }
  snap() { const p = this.eng.player; this.list.forEach((f, i) => { if (f.free) return; const s = i % 2 ? 0.5 : -0.5, b = f.gap * 0.8; let x = p.x - Math.sin(p.angle) * b + s, z = p.z - Math.cos(p.angle) * b; if (!this.eng.nav.walkable(x, z)) { x = p.x + s * 1.5; z = p.z + .25; if (!this.eng.nav.walkable(x, z)) { x = p.x; z = p.z } } f.teleport(x, z, p.angle) }) }
  update(dt) {
    const p = this.eng.player, T = p.trail
    for (const f of this.list) {
      if (f.free || f.path) { f.update(dt); continue } // 演出接管
      // 找脚印上距主角 gap 米的点
      let acc = 0, a = p, tx = null, tz
      for (const q of T) { const d = Math.hypot(q.x - a.x, q.z - a.z); if (acc + d >= f.gap) { const k = (f.gap - acc) / (d || 1); tx = a.x + (q.x - a.x) * k; tz = a.z + (q.z - a.z) * k; break } acc += d; a = q }
      const far = Math.hypot(p.x - f.x, p.z - f.z); let v = 0
      if (tx !== null && far > f.gap * 0.7) {
        const dx = tx - f.x, dz = tz - f.z, d = Math.hypot(dx, dz)
        if (d > 0.03) { v = Math.min(d / Math.max(dt, 1e-3), clamp(d * 5, 0, Math.max(p.vel * 1.25, 2.2))); f.x += dx / d * v * dt; f.z += dz / d * v * dt; if (v > 0.5) f.want = Math.atan2(dx, dz) }
      }
      if (far > 12) f.teleport(p.x, p.z, p.angle)
      f.vel = damp(f.vel, v, 10, dt)
      if (!f.hold) f.vel > 0.45 ? f._play(f.vel > 4.1 ? 'run' : 'walk', clamp(f.vel / (f.vel > 4.1 ? 5.4 : 3), 0.5, 1.4)) : f._play(f.idle)
      f.sync(dt)
    }
  }
}

/** 明雷：巡逻 → 看见主角追一段 → 碰到 emit('enemy') */
export class Enemy extends Actor {
  constructor(eng, char, o) {
    super(eng, char, { ...o, solid: false }); Object.assign(this, { troop: o.troop, patrol: o.patrol || null, sight: o.sight ?? 4.5, chase: o.chase ?? 3.3, home: { x: o.x, z: o.z }, pi: 0, wait: 0, alive: true, speed: o.speed ?? 1.5, touch: o.touch ?? 0.75, cool: 0 })
  }
  update(dt) {
    if (!this.alive) { this.obj.visible = false; return }
    const p = this.eng.player, dx = p.x - this.x, dz = p.z - this.z, d = Math.hypot(dx, dz), facing = Math.cos(wrap(Math.atan2(dx, dz) - this.angle)); this.cool -= dt
    if (d < this.touch && this.cool <= 0 && p.enabled) {
      const pf = Math.cos(wrap(Math.atan2(-dx, -dz) - p.angle)); this.cool = 2
      this.eng.emit('enemy', { id: this.id, troop: this.troop, enemy: this, ambush: facing < -0.2 ? 'pre' : pf < -0.3 && this.chasing ? 'back' : 'none' })
    }
    const see = p.enabled && this.cool <= 0 && d < this.sight * (this.chasing ? 1.6 : 1) && (facing > 0.25 || this.chasing) && Math.hypot(this.x - this.home.x, this.z - this.home.z) < 9
    if (see !== !!this.chasing) { this.chasing = see; this.stop(); if (see) this.eng.emit('enemySee', this) }
    if (see) { this.want = Math.atan2(dx, dz); this.vel = damp(this.vel, this.chase, 5, dt); this.step(dt, { x: dx / d, z: dz / d, d }, this.vel); if (!this.hold) this._play('run'); this.sync(dt); return }
    if (!this.path) { this.wait -= dt; if (this.wait <= 0 && this.patrol?.length) { const q = this.patrol[this.pi++ % this.patrol.length]; this.moveTo(q.x ?? q[0], q.z ?? q[1]); this.wait = 1.2 } }
    super.update(dt)
  }
}
