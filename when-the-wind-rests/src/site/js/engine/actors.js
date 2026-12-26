// 会走路的东西：Actor（通用）、Player（主角操控）、Followers（队友跟随）、Enemy（明雷）
import * as THREE from 'three'
import { damp, clamp, ENV, E } from './globals.js'
import { overlap } from './nav.js'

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

// ───── 坐下、起身：椅子有背，得从椅子头上绕到正面 ─────
// 椅子 s = {x, z, face, half?}。算出椅子两头（优先用它的碰撞体），给出绕行点；返回的点 d=true 表示这一小段不走寻路（离椅子太近，寻路会嫌挤）
const GAP = .44
export function seatFrame(nav, s) {
  const a = faceAngle(s.face ?? 'n'), F = [Math.sin(a), Math.cos(a)], R = [F[1], -F[0]], own = []; let lo = -(s.half ?? .85), hi = -lo
  if (s.half === undefined) for (const o of nav._near(s.x, s.z) || []) {
    const dx = o.x - s.x, dz = o.z - s.z
    if (o.type === 'circle') { if (Math.hypot(dx, dz) < o.r + .1 && o.r < .8) { const c = dx * R[0] + dz * R[1]; lo = c - o.r; hi = c + o.r; own.push(o) } continue }
    const lx = -dx * o.c + dz * o.s, lz = -dx * o.s - dz * o.c; if (Math.abs(lx) > o.w / 2 + .1 || Math.abs(lz) > o.d / 2 + .1 || Math.max(o.w, o.d) > 3.2) continue
    own.push(o); const c = dx * R[0] + dz * R[1], e = Math.abs(o.c * R[0] - o.s * R[1]) * o.w / 2 + Math.abs(o.s * R[0] + o.c * R[1]) * o.d / 2; lo = c - e; hi = c + e
  }
  const at = (f, r) => ({ x: s.x + F[0] * f + R[0] * r, z: s.z + F[1] * f + R[1] * r }), y0 = nav.heightAt(s.x, s.z)
  const ok = p => { if (Math.abs(nav.heightAt(p.x, p.z) - y0) > .5 || !(nav.platformAt(p.x, p.z) || nav.base(p.x, p.z) > nav.waterLevel - nav.wade)) return false; for (const o of nav._near(p.x, p.z) || []) if (!own.includes(o) && overlap(o, p.x, p.z, .2)) return false; return true }
  const clear = (p, q) => { const n = Math.ceil(Math.hypot(q.x - p.x, q.z - p.z) / .15) || 1; for (let i = 0; i <= n; i++) if (!ok({ x: p.x + (q.x - p.x) * i / n, z: p.z + (q.z - p.z) * i / n })) return false; return true }
  const rel = p => [(p.x - s.x) * F[0] + (p.z - s.z) * F[1], (p.x - s.x) * R[0] + (p.z - s.z) * R[1]]
  const ends = [lo - GAP, hi + GAP].map(e => ({ B: at(-.42, e), Q: at(.44, e), e })), front = at(.44, 0)
  return { rel, ok, clear, front, sides: ends.filter(k => ok(k.B) && ok(k.Q) && clear(k.B, k.Q) && clear(k.Q, front)) }
}
const D = p => ({ ...p, d: true }), seg = (p, a, b) => { const dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(p.x - a.x - dx * t, p.z - a.z - dz * t) }
/** 从 from 去坐 s：[寻路要去的点, 之后直走的点…] */
export function toSeat(nav, from, s, me) {
  const K = seatFrame(nav, s), sit = D({ x: s.x, z: s.z }), [f] = K.rel(from)
  if (f > .3 && K.ok(K.front) && (nav.walkable(K.front.x, K.front.z) || Math.hypot(from.x - K.front.x, from.z - K.front.z) < 1.2)) return [K.front, D(K.front), sit]
  let best = null, bc = 1e9; for (const k of K.sides) { let c = Math.hypot(from.x - k.B.x, from.z - k.B.z); if (!nav.walkable(k.B.x, k.B.z)) c += 2; for (const o of nav.dyn) if (o !== me && o.on !== false && seg(o, k.Q, K.front) < .4) c += 4; if (c < bc) { bc = c; best = k } }
  return best ? [best.B, D(best.B), D(best.Q), D(K.front), sit] : [K.front, sit]
}
/** 从椅子上起来：先到正面；要去的地方在椅子背后（或正面站不住）就从头上绕出去 */
export function offSeat(nav, s, to) {
  const K = seatFrame(nav, s), stand = nav.walkable(K.front.x, K.front.z); if (stand && !(to && K.rel(to)[0] < .1)) return [D(K.front)]
  let best = null, bc = 1e9; for (const k of K.sides) { const c = (to ? Math.hypot(to.x - k.B.x, to.z - k.B.z) : 0) + (nav.walkable(k.B.x, k.B.z) ? 0 : 9); if (c < bc) { bc = c; best = k } }
  return best ? [D(K.front), D(best.Q), D(best.B)] : stand ? [D(K.front)] : []
}

const SPH = new THREE.Sphere(), V = new THREE.Vector3(), D3 = new THREE.Vector3()
/** 从一批网格里挑出离某点 r 米以内的三角面，按正反面分别拼成小网格（世界坐标） */
const nearTris = (L, x, y, z, r) => {
  const out = new Map(), inv = new THREE.Matrix4(), mw = new THREE.Matrix4(), c = new THREE.Vector3(), v = new THREE.Vector3()
  const one = (g, m, side) => {
    const pos = g.attributes.position, ix = g.index?.array, raw = !pos.isInterleavedBufferAttribute && !pos.normalized && pos.itemSize === 3 ? pos.array : null
    c.set(x, y, z).applyMatrix4(inv.copy(m).invert()); const e = m.elements, k = r / Math.max(1e-6, Math.min(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])))
    const lo = [c.x - k, c.y - k, c.z - k], hi = [c.x + k, c.y + k, c.z + k], at = raw ? (i, a) => raw[i * 3 + a] : (i, a) => a ? a > 1 ? pos.getZ(i) : pos.getY(i) : pos.getX(i), flip = m.determinant() < 0
    const s = Math.max(0, g.drawRange.start), n = Math.min(ix ? ix.length : pos.count, g.drawRange.start + g.drawRange.count); let A = out.get(side); if (!A) out.set(side, A = [])
    for (let i = s; i + 2 < n; i += 3) {
      const a = ix ? ix[i] : i, b = ix ? ix[i + 1] : i + 1, d = ix ? ix[i + 2] : i + 2; let hit = true
      for (let q = 0; q < 3; q++) { const p1 = at(a, q), p2 = at(b, q), p3 = at(d, q); if ((p1 < lo[q] && p2 < lo[q] && p3 < lo[q]) || (p1 > hi[q] && p2 > hi[q] && p3 > hi[q])) { hit = false; break } }
      if (hit) for (const j of flip ? [a, d, b] : [a, b, d]) { v.set(at(j, 0), at(j, 1), at(j, 2)).applyMatrix4(m); A.push(v.x, v.y, v.z) }
    }
  }
  for (const m of L) {
    const g = m.geometry, side = [].concat(m.material)[0].side
    if (m.isInstancedMesh) for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, mw); mw.premultiply(m.matrixWorld); SPH.copy(g.boundingSphere).applyMatrix4(mw); if (Math.hypot(SPH.center.x - x, SPH.center.y - y, SPH.center.z - z) < SPH.radius + r) one(g, mw, side) }
    else one(g, m.matrixWorld, side)
  }
  return [...out].filter(([, a]) => a.length).map(([side, a]) => new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(a, 3)), new THREE.MeshBasicMaterial({ side })))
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
    const tk = this._pk = (this._pk || 0) + 1; return Promise.resolve(p).then(() => { if (this.anim !== n || tk !== this._pk) return; if (back && this._loop === back) this.play(back.n, back.o); else { this.hold = false; this.anim = '' } })   // 坐着递个东西，递完接着坐
  }
  unhold() { this.hold = false; this.anim = ''; this._loop = null }
  setIdle(n) { this.idle = n; this.anim = '' }
  teleport(x, z, face) { this.stop(); this._seat = null; this.x = x; this.z = z; if (face !== undefined) this.angle = this.want = faceAngle(face); this.vel = 0; this.sync(0, true) }
  face(f) { this.want = faceAngle(f) }
  lookAt(o) { const p = o.position || (typeof o.pos === 'object' && o.pos) || o; this.want = Math.atan2(p.x - this.x, p.z - this.z) }
  stop() { const r = this._res; this.path = null; this._res = null; r?.(false) }
  /** 走到某处；到了 resolve(true)，被打断 resolve(false) */
  moveTo(x, z, { run = false, direct = false, speed, seat } = {}) {
    this.stop(); this.unholdIfIdle()
    const nav = this.eng.nav, off = !direct && this._seat && Math.hypot(this._seat.x - this.x, this._seat.z - this.z) < .35 ? offSeat(nav, this._seat, seat || { x, z }) : []; this._seat = null
    const from = off.length ? off[off.length - 1] : this, on = seat && !direct ? toSeat(nav, from, seat, this) : null, to = on ? on[0] : { x, z }
    let p = direct ? [{ x, z }] : nav.path(from, to); if (!p) { if (!on && !off.length) return Promise.resolve(false); p = [] }
    p = [...off, ...p, ...(on ? on.slice(1) : [])]; this._to = seat && !direct ? seat : null
    this.path = p; this.pathRun = run; this.pathSpeed = speed; this.stuck = 0; this.direct = direct; this._end = direct ? { x, z } : null
    return new Promise(r => { this._res = r })
  }
  walkTo(x, z, o) { return this.moveTo(x, z, o) }
  unholdIfIdle() { if (this.hold) this.unhold() }
  /** 走过去坐：绕开椅背。到不了也不耽误——直接就位 */
  async seatAt(s, o) { const go = this.moveTo(s.x, s.z, { ...o, seat: s }); let q = this, L = 0; for (const w of this.path || []) { L += Math.hypot(w.x - q.x, w.z - q.z); q = w } await Promise.race([go, new Promise(r => setTimeout(r, L / (o?.speed || this.speed || 2.4) * 1500 + 2000))]); this.stop(); this.x = s.x; this.z = s.z; this._seat = s; this.face(s.face ?? 'n') }
  _arrive() { if (this._end) { this.x = this._end.x; this.z = this._end.z; this.vel = 0; this._end = null }   // 直接走到的点（凳子之类）：停准，别滑出去、别被凳子顶开
    if (this._to) { const s = this._seat = this._to; this._to = null; this.x = s.x; this.z = s.z; this.vel = 0 } const r = this._res; this.path = null; this._res = null; r?.(true) }
  /** 沿路径给出期望速度方向 */
  _steer() {   // 拐弯可以早一点切，前提是切过去的那条直线走得通
    if (!this.path) return null
    let t = this.path[0], dx = t.x - this.x, dz = t.z - this.z, d = Math.hypot(dx, dz)
    while (d < 0.06 || d < 0.22 && this.path.length > 1 && (this.direct || this.path[1].d || this.eng.nav.los(this, this.path[1]))) { this.path.shift(); if (!this.path.length) { this._arrive(); return null } t = this.path[0]; dx = t.x - this.x; dz = t.z - this.z; d = Math.hypot(dx, dz) }
    return { x: dx / d, z: dz / d, d, last: this.path.length === 1 }
  }
  /** 走路时前头有人就侧着让一下，别从人身上过去（剧情里真要穿过她的那几下用 thru） */
  _aside(s, dt) {
    const e = this.eng; if (this.thru || this.self && this.enabled || this.vel < .3) return void (this._sd = 0); let k = 0
    const to = this.path[this.path.length - 1], look = o => { if (!o || o === this || o.thru || o.visible === false || !o.char || o.r < .2 || Math.abs((o.yOff || 0) - this.yOff) > .5) return; const dx = o.x - this.x, dz = o.z - this.z, d = Math.hypot(dx, dz); if (d > .85 || d < 1e-3) return; const f = dx * s.x + dz * s.z; if (f < -.12) return; if (Math.hypot(to.x - o.x, to.z - o.z) < .5) return; const l = dx * s.z - dz * s.x; /* >0 人在左边 */ if (Math.abs(l) > .5) return; const g = (1 - Math.abs(l) / .5) * Math.min(1, (.85 - d) / .35); k += (l > .02 || Math.abs(l) <= .02 && !(this._sd < 0) ? 1 : -1) * g }
    for (const o of e.npcs.values()) look(o); for (const o of e.followers.list) look(o); look(e.player); k = Math.max(-1, Math.min(1, k)); this._sd = damp(this._sd || 0, k, 10, dt); if (Math.abs(this._sd) < .02) return
    const a = this._sd * 1.15, c = Math.cos(a), n = Math.sin(a), x = s.x; s.x = x * c - s.z * n; s.z = s.z * c + x * n
  }
  step(dt, dir, speed) { // 沿 dir 以 speed 推进；返回实际速度
    const mv = Math.min(speed * dt, dir.d ?? 9)
    if ((this.direct || this.path?.[0]?.d) && this.path) { this.x += dir.x * mv; this.z += dir.z * mv; return mv / dt }
    if (this.self && !this.path) return this.eng.nav.glide(this, dir.x * mv, dir.z * mv, this.navR, this) / Math.max(dt, 1e-4)
    const got = this.eng.nav.move(this, dir.x * mv, dir.z * mv, this.r > 0.28 ? 0.28 : this.r, this)
    return got / Math.max(dt, 1e-4)
  }
  update(dt) {
    const s = this._steer(); let v = 0
    if (s) {
      const sp = this.pathSpeed || (this.pathRun ? 4.6 : this.speed); this.vel = damp(this.vel, sp, 9, dt)
      this._aside(s, dt); this.want = Math.atan2(s.x, s.z); v = this.step(dt, s, this.vel)
      this.stuck = v < this.vel * 0.2 ? this.stuck + dt : 0; if (this.stuck > 0.6) { const r = this._res; this.path = null; this._res = null; r?.(false) }
    } else this.vel = damp(this.vel, 0, 14, dt)
    if (!this.hold) this.path ? this._play(this.pathRun ? 'run' : 'walk', this.vel / (this.pathRun ? 4.6 : 2.4)) : this._play(this.idle)
    this.sync(dt)
  }
  /** 坐下时看座面前沿在哪，人往前挪到膝盖正好过沿：小腿在家具外面垂着，不陷进去 */
  _seatFit() {
    const c = this.char, n = c.clip?.name, o = c.playing?.o, on = n && !this.path && (n === 'sit' || n === 'sleepSit' || o?.base === 'sit') && !o?.nofit
    if (!on) { this._fit = ''; return }
    const y = this.eng.nav.heightAt(this.x, this.z) + this.yOff, k = `${this.x.toFixed(1)},${this.z.toFixed(1)},${this.want.toFixed(1)},${y.toFixed(1)}`; const now = performance.now(); if (k === this._fit && (c.seatFwd || this._fitN > 2 || now < this._fitT)) return; this._fitN = k === this._fit ? this._fitN + 1 : 0; this._fitT = now + 700; this._fit = k; c.seatFwd = c.seatUp = 0; this.eng.scene.updateMatrixWorld() // 家具可能晚一步才摆上，头几秒再看两回
    const R = this._rc ??= new THREE.Raycaster(), fx = Math.sin(this.want), fz = Math.cos(this.want), L = []; R.layers.enableAll(); let f = 0
    this.eng.scene.traverseVisible(m => { if (!m.isMesh || m.isSkinnedMesh || !m.geometry.attributes.position || m.geometry.isInstancedBufferGeometry) return; const q = [].concat(m.material)[0]; if (q.transparent || q.isShaderMaterial) return
      const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); if (m.isInstancedMesh) { L.push(m); return } SPH.copy(g.boundingSphere).applyMatrix4(m.matrixWorld); if (SPH.center.distanceTo(this.obj.position) < SPH.radius + .8) L.push(m) })
    const N = nearTris(L, this.x, y + .35, this.z, .95)   // 先把身边那几片三角挑出来，后面十来条射线只打这一小撮（原来每条都要把整条街过一遍，人一坐下就顿一下）
    const cast = (x, h, z, dx, dy, dz, far) => { R.set(V.set(x, y + h, z), D3.set(dx, dy, dz)); R.far = far; return R.intersectObjects(N, false) }, seat = o.seat ?? .4
    for (let h = .1; h < seat + .13; h += h > .3 ? .035 : .1) for (const q of cast(this.x + fx * .62, h, this.z + fz * .62, -fx, 0, -fz, .6)) { const e = .62 - q.distance; if (e > .5) continue; f = Math.max(f, e); break }
    if (f > .02) c.seatFwd = Math.min(.36, Math.max(0, f - .145 * (c.scale || 1)))
    // 座面真正的高度（道具有高有矮），差得不多就按真的来
    const w = f > .02 ? f - .07 : 0, t = cast(this.x + fx * w, seat + .2, this.z + fz * w, 0, -1, 0, .5)[0], top = t ? seat + .2 - t.distance : seat; c.seatUp = Math.abs(top - seat) < .16 ? top - seat : 0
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
      if (this.char.playing) this._seatFit()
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
    super(eng, null, { id: 'player' }); this.self = true; this.enabled = true; this.speed = 2.6; this.runSpeed = 4.6; this.run = false; this.running = false; this.navR = .26; this.block = 0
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
      dir = { x: a.x / l, z: a.z / l }; run = a.run || this.run; analog = run ? clamp(l * 1.15, .8, 1) : clamp(l / .6, .4, 1); this.eng._pending = null
    } else { const s = this._steer(); if (s) { this._aside(s, dt); dir = s; run = this.pathRun } }
    let v = 0
    if (dir) {
      const top = (run ? this.runSpeed : this.speed) * (this.path ? (this.pathSpeed ? this.pathSpeed / (run ? this.runSpeed : this.speed) : 1) : analog)
      this.vel = damp(this.vel, top, this.path ? 12 : 34, dt)   // 手一推就走，别拖
      // 转身：方向先缓动，再走
      const w = Math.atan2(dir.x, dir.z); this.want = w
      v = this.step(dt, dir, this.vel); this.dir.x = dir.x; this.dir.z = dir.z
      if (this.path) { this.stuck = v < this.vel * 0.15 ? this.stuck + dt : 0; if (this.stuck > 0.5) this.stop() }
    } else if (this.vel > 0.05) { // 松手后一点点滑步收势
      this.vel = damp(this.vel, 0, 45, dt); if (this.vel > 0.6) v = this.step(dt, { ...this.dir, d: 9 }, this.vel)
    } else this.vel = 0
    this.running = run && !!dir; this.moving = !!dir
    this.actual = v; this.block = dir && !this.path && v < this.vel * .12 ? this.block + dt : 0   // 正顶着墙：站住，别原地跑步
    if (!this.hold) { if (dir && this.vel > 0.4 && this.block < .14) { const r = this.vel > (this.speed + this.runSpeed) / 2 && run; this._play(r ? 'run' : 'walk', clamp(this.vel / (r ? this.runSpeed : this.speed), 0.5, 1.4)) } else this._play(this.idle) }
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
    const old = this.list, stay = c => old.find(f => f.id === c.id && f.char === c.char && f.obj.parent === this.eng.actorRoot)
    const next = chars.map((c, i) => { const f = stay(c); if (f) { f.gap = 1.15 * (i + 1); return f } const a = new Actor(this.eng, c.char || c, { id: c.id || 'follower' + i, solid: false }); a.gap = 1.15 * (i + 1); a._new = true; return a })
    const used = new Set(next.map(f => f.char)); for (const f of old) if (!next.includes(f)) { f.stop(); f.obj.removeFromParent(); if (!used.has(f.char)) f.char?.dispose?.() } // 换下来的队友要释放脸贴图和骨骼贴图
    this.list = next; for (const f of next) if (f._new) { this.eng.actorRoot.add(f.obj); this.place(f, next.indexOf(f)); f._new = false; const g = this.eng._gone?.[f.id]; if (g && Math.hypot(g.x - this.eng.player.x, g.z - this.eng.player.z) < 12) f.teleport(g.x, g.z, g.a) } if (this.eng._gone) this.eng._gone = {}
    return this.list
  }
  snap() { this.list.forEach((f, i) => { if (!f.free) this.place(f, i) }) }
  /** 排到主角身后 */
  place(f, i) { const p = this.eng.player, s = i % 2 ? 0.5 : -0.5, b = f.gap * 0.8; let x = p.x - Math.sin(p.angle) * b + s, z = p.z - Math.cos(p.angle) * b; if (!this.eng.nav.walkable(x, z)) { x = p.x + s * 1.5; z = p.z + .25; if (!this.eng.nav.walkable(x, z)) { x = p.x; z = p.z } } f.teleport(x, z, p.angle) }
  /** 让路：主角掉头往回走、或者前一个同伴挤过来时，往旁边让一步。撑伞的要让得宽，不然别人的头会从伞面里穿出来。返回让的速度 */
  _yield(f, dt) {
    const p = this.eng.player, nav = this.eng.nav; let out = 0
    for (const o of [p, ...this.list.slice(0, this.list.indexOf(f))]) {
      let R = f.id === 'ayun' || o.id === 'ayun' ? 1.02 : .6, dx = f.x - o.x, dz = f.z - o.z, d = Math.hypot(dx, dz); if (d >= R + 1.3 || o.visible === false) continue
      const ux = Math.sin(o.angle), uz = Math.cos(o.angle), mov = clamp((o.vel || 0) / 2, 0, 1), head = Math.max(0, (dx * ux + dz * uz) / (d || 1)), off = Math.abs(dx * uz - dz * ux)
      if (head > .6 && off < R) R += Math.min(1.25, (o.vel || 0) * .26)                                              // 正冲着她来：早点让
      if (d >= R) continue; if (d < .02) { dx = uz; dz = -ux; d = 1 } else { dx /= d; dz /= d }
      const side = f._side && f._sideT > 0 ? f._side : (dx * uz - dz * ux >= 0 ? 1 : -1); f._side = side; f._sideT = .5                                  // 认准一边让，别左右来回晃
      const v = Math.min((R - Math.hypot(f.x - o.x, f.z - o.z)) * 9, Math.max((o.vel || 0) * 1.7, 1.8))
      for (const s of [side, -side]) {
        let x = dx + uz * s * 2.6 * mov, z = dz - ux * s * 2.6 * mov; const l = Math.hypot(x, z) || 1; x = f.x + x / l * v * dt; z = f.z + z / l * v * dt
        if (nav.walkable(x, z)) { f.x = x; f.z = z; out = Math.max(out, v); break }
        f._side = -side
      }
    }
    f._sideT = Math.max(0, (f._sideT || 0) - dt); return out
  }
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
      v = Math.max(v, this._yield(f, dt))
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
