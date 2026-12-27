// 固定朝向相机：永远朝北，只平移、推拉、俯仰。所有运动都是平滑的，没有自动摇晃。
import * as THREE from 'three'
import { ENV, clamp, lerp } from './globals.js'

const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * t * (t * (t * 6 - 15) + 10)

export class CamRig {
  constructor(eng) {
    this.eng = eng
    this.camera = new THREE.PerspectiveCamera(30, 16 / 9, 1.5, 2400)
    this.camera.rotation.order = 'YXZ'
    // base：地图配置；vista 地平线在画面里的高度（0=最上沿 1=最下沿），<=0 关闭
    this.base = { dist: 17, pitch: 38, fov: 30, horizon: 0.235, bendLen: 8, lift: 3, wide: 8 }
    this.target = null
    this.pos = new THREE.Vector3(); this.vel = new THREE.Vector3() // 跟随点
    this.cur = { x: 0, y: 0, z: 0, dist: 17, pitch: 38, horizon: 0.2 } // 最终取景
    this.k = 0; this.foc = null; this.tw = null
    this.pull = 0; this.pullTw = null
    this.bounds = null
    this.shakeT = 0; this.shakePx = 0; this.shakeOn = true
    this.focusDist = 17
  }
  /** 跟随一个 Object3D（或 {position}） */
  follow(obj, snap = false) { this.target = obj; if (snap || !this._init) { this._init = true; this.snap() } return this }
  snap() {
    if (!this.target) return; this._want(this.pos); this.vel.set(0, 0, 0)
    // 取景也要一起到位：不然换图、打完架以后紧接着推镜头，会从上一个场景的位置飞过来，路上钻到地底下，石头就“升空”了
    if (!this.tw) { const b = this.base; Object.assign(this.cur, this.foc || { x: this.pos.x, y: this.pos.y, z: this.pos.z, dist: b.dist, pitch: b.pitch, horizon: b.horizon }) }
  }
  setBounds(b) { this.bounds = b } // {x0,x1,z0,z1} 或 null
  config(c = {}) {
    const vista = c.vista
    this.base = { dist: c.dist ?? 17, pitch: c.pitch ?? 38, fov: c.fov ?? 30, horizon: vista === false || vista === 0 ? 0 : c.horizon ?? 0.235, bendLen: c.bendLen ?? 8, lift: c.lift ?? 3, wide: c.wide ?? 8, at: c.at }
    this.k = 0; this.foc = null; this.tw = null; this.pull = 0; this.pullTw = null
  }
  _want(o) {
    const p = this.target.position || this.target
    o.set(p.x, p.y, p.z); const b = this.bounds
    if (b) { o.x = b.x0 < b.x1 ? clamp(o.x, b.x0, b.x1) : (b.x0 + b.x1) / 2; o.z = b.z0 < b.z1 ? clamp(o.z, b.z0, b.z1) : (b.z0 + b.z1) / 2 }
    return o
  }
  /** 推到某点。pt={x,y?,z} 或 Object3D；opts {dist,time,pitch,horizon} */
  focus(pt, { dist, time = 1, pitch, horizon } = {}) {
    if (pt?.isObject3D || pt?.position) pt = pt.position
    const y = pt.y ?? this.eng.nav?.heightAt(pt.x, pt.z) ?? 0
    const to = { x: pt.x, y, z: pt.z, dist: dist ?? this.base.dist, pitch: pitch ?? this.base.pitch, horizon: horizon ?? this.base.horizon }
    this.tw = { from: { ...this.cur }, to, t: 0, dur: Math.max(0.001, time), end: 'focus' }
    return new Promise(r => { this.tw.done = r })
  }
  release(time = 1) {
    if (!this.foc && !this.tw && !this.pull) return Promise.resolve()
    if (this.pull) this.pullBack(0, time)
    this.tw = { from: { ...this.cur }, to: null, t: 0, dur: Math.max(0.001, time), end: 'follow' }
    return new Promise(r => { this.tw.done = r })
  }
  /** 拉远看风景：amount 0..1（1 = 发呆点的大远景） */
  pullBack(amount, time = 3) {
    this.pullTw = { from: this.pull, to: amount, t: 0, dur: Math.max(0.001, time) }
    return new Promise(r => { this.pullTw.done = r })
  }
  /** 轻微受击抖动，最大 3px / 120ms */
  shake(px = 3, ms = 120) { if (this.shakeOn) { this.shakePx = Math.min(3, px); this.shakeT = this.shakeDur = Math.min(120, ms) / 1000 } }

  update(dt) {
    const c = this.cur, b = this.base
    // 1) 临界阻尼弹簧跟随（SmoothDamp），同一帧里主角先动、相机后动，没有抖动
    if (this.target) {
      const w = this._want(this._w ??= new THREE.Vector3())
      for (const a of ['x', 'y', 'z']) {
        const st = a === 'y' ? 0.35 : 0.16, om = 2 / st, x = om * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x)
        const ch = this.pos[a] - w[a], tmp = (this.vel[a] + om * ch) * dt
        this.vel[a] = (this.vel[a] - om * tmp) * e; this.pos[a] = w[a] + (ch + tmp) * e
      }
    }
    const fol = { x: this.pos.x, y: this.pos.y, z: this.pos.z, dist: b.dist, pitch: b.pitch, horizon: b.horizon }
    // 2) 焦点过渡
    let v = this.foc || fol
    if (this.tw) {
      const w = this.tw; w.t = Math.min(1, w.t + dt / w.dur); const k = ease(w.t), to = w.to || fol
      v = {}; for (const i in to) v[i] = lerp(w.from[i], to[i], k)
      if (w.t >= 1) { this.foc = w.end === 'focus' ? w.to : null; this.tw = null; w.done?.() }
    }
    Object.assign(c, v)
    if (this.pullTw) { const w = this.pullTw; w.t = Math.min(1, w.t + dt / w.dur); this.pull = lerp(w.from, w.to, ease(w.t)); if (w.t >= 1) { this.pullTw = null; w.done?.() } }
    this._apply(dt)
  }
  _apply(dt) {
    const c = this.cur, p = this.pull, cam = this.camera, asp = cam.aspect, D = Math.PI / 180
    let dist = c.dist * (1 + p * 0.75), pitch = c.pitch * (1 - p * 0.42), hor = c.horizon > 0 ? c.horizon + p * 0.2 : 0, fov = this.base.fov
    // 竖屏/方屏：加大视角并拉远，保证画面至少约 8 米宽（地图可用 camera.wide 改窄，室内小屋更亲近）
    const t = clamp((1.45 - asp) / 0.95, 0, 1)
    fov = lerp(fov, fov + 17, t)
    const tn = Math.tan(fov * D / 2), need = lerp(0, this.base.wide || 8, t), half = tn * asp
    dist = Math.min(dist * 1.42, Math.max(dist * (1 + 0.1 * t), need / (2 * half) * (dist / this.base.dist)))
    this.fogScale = 1 + (dist - 17) / 17 * 0.8
    if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix() }
    // el：镜头相对主角的仰角。有远景的图自动放低 7°，人脸和山都更好看
    const el = (hor > 0 ? pitch - 7 * (1 - p) : pitch) * D
    const at = this.base.at && hor <= 0 ? this.base.at : hor > 0 ? lerp(0.625, 0.71, p) : 0.53 // 主角在画面里的高度比例
    const lx = c.x, ly = c.y + 0.8, lz = c.z
    cam.position.set(lx, ly + Math.sin(el) * dist, lz + Math.cos(el) * dist)
    const center = el - Math.atan(tn * (2 * at - 1))
    cam.rotation.set(-center, 0, 0)
    cam.updateMatrixWorld()
    this.focusDist = dist
    // 展望弯曲：先由地平线位置求弯折角 th，再求弯折中心 s0，使镜头仍高出“远处平面” he 米（否则远处会被自己挡住）
    let th = 0
    if (hor > 0) th = Math.max(0, center - Math.atan(tn * (1 - 2 * hor)))
    if (th > 0.01) {
      const k = dist / 17, he = this.base.lift * k, camH = cam.position.y - c.y, len = this.base.bendLen * k
      const s0 = clamp((camH - he) / Math.tan(th) - Math.cos(el) * dist, 1.5 * k, 15 * k)
      ENV[0] = c.z - Math.max(0.6, s0 - len / 2); ENV[1] = len / th
    }
    ENV[2] = th > 0.01 ? th : 0; ENV[4] = c.y
    // 抖动只移动成片几个像素
    const sh = this.eng.post.shake
    if (this.shakeT > 0) { this.shakeT -= dt; const a = this.shakePx * Math.max(0, this.shakeT / this.shakeDur) * this.eng.pixelRatio; sh[0] = Math.sin(this.shakeT * 190) * a; sh[1] = Math.cos(this.shakeT * 150) * a * 0.6 } else sh[0] = sh[1] = 0
  }
}
