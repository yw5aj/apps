// 光照与时间：每个 tod 预设是一组数字/颜色，切换 = 逐项插值。
import * as THREE from 'three'
import { ENV, E, ENV_GLSL, dotTex, flatFrustum, clamp, lerp, smooth } from './globals.js'

// 方向写成 [方位角°, 仰角°]。方位角 0=正北(画面远处) 90=东(右) 180=南(镜头这边) 270=西(左)。
// light 是真正投影的主光；sun 是画面里看得见的日/月（决定日晕与水面光路），两者允许不一致——为了好看。
const base = {
  light: [228, 50], lightCol: '#ffeccb', lightInt: 3.7, shadowSoft: 2.2, shadowInt: 0.92,
  hemiSky: '#bfd9ff', hemiGround: '#8d8a68', hemiInt: 1.35,
  sun: [330, 24], sunSize: 0.6, glow: '#fff0c8', glowInt: 0.5,
  zenith: '#1f74dc', horizon: '#b4e0f6', stars: 0, clouds: 0.45, cloudShadow: 0.28,
  fog: '#c3e0ee', fogDen: 0.0036, fogStart: 26, mist: 0.12, mistH: 1.6, wet: 0,
  deep: '#0f6a94', shallow: '#4fc0b0', rough: 0.4, reflect: 0.86,
  lamp: 0, snowline: 0.7,
  exposure: 1.06, saturation: 1.12, contrast: 1.06, warmth: 0.015, vignette: 0.09, bloom: 0.3, bloomThr: 1.0,
  shTint: '#7f8fb0', hiTint: '#fff4e0', split: 0.12,
  paper: 0, ink: '#1c1a1a', paperCol: '#f3ecdc', accent: '#1f3a5f',
}
export const TOD = {
  dawn: {
    light: [118, 19], lightCol: '#ffc48f', lightInt: 3.5, shadowSoft: 3.4, shadowInt: 0.8,
    hemiSky: '#b4cdfa', hemiGround: '#b5a59c', hemiInt: 1.7,
    sun: [22, 3.4], sunSize: 0.7, glow: '#ffbf8c', glowInt: 0.75,
    zenith: '#5a97e0', horizon: '#ffb896', clouds: 0.4, cloudShadow: 0.1,
    fog: '#e6d3da', fogDen: 0.0048, fogStart: 24, mist: 0.42, mistH: 2.4,
    deep: '#4a8cb4', shallow: '#93d0c8', rough: 0.28,
    exposure: 1.06, saturation: 1.12, contrast: 1.03, warmth: 0.01, vignette: 0.08, bloom: 0.34, bloomThr: 0.95, shTint: '#8d9ccc', hiTint: '#ffe9d6', split: 0.18,
  },
  noon: {},
  golden: {
    light: [256, 21], lightCol: '#ffa95a', lightInt: 4.0, shadowSoft: 2.6, shadowInt: 0.9,
    hemiSky: '#b4bff0', hemiGround: '#cf9f76', hemiInt: 1.85,
    sun: [341, 5.6], sunSize: 0.6, glow: '#ffa84e', glowInt: 1.0,
    zenith: '#5b7fc6', horizon: '#ffc27c', clouds: 0.55, cloudShadow: 0.12,
    fog: '#f3c08c', fogDen: 0.0042, fogStart: 28, mist: 0.16, mistH: 2,
    deep: '#2c5f7a', shallow: '#c2a878', rough: 0.45,
    exposure: 1.08, saturation: 1.1, contrast: 1.03, warmth: 0.04, vignette: 0.14, bloom: 0.45, bloomThr: 1.05, lamp: 0.2,
    shTint: '#6a6cae', hiTint: '#ffdf9e', split: 0.22,
  },
  dusk: {
    light: [262, 24], lightCol: '#c9a2e6', lightInt: 1.25, shadowSoft: 5, shadowInt: 0.6,
    hemiSky: '#7f94e2', hemiGround: '#8c6f84', hemiInt: 1.7,
    sun: [340, -2], sunSize: 0, glow: '#ff8a5e', glowInt: 0.85,
    zenith: '#33459a', horizon: '#f59b80', stars: 0.35, clouds: 0.45, cloudShadow: 0,
    fog: '#9a86b4', fogDen: 0.0048, fogStart: 25, mist: 0.22, mistH: 2,
    deep: '#26336e', shallow: '#6d6f9e', rough: 0.35, lamp: 0.85,
    exposure: 1.08, saturation: 1.1, contrast: 1.04, warmth: 0, vignette: 0.18, bloom: 0.5, bloomThr: 0.85, shTint: '#4a58a8', hiTint: '#ffc9a8', split: 0.24,
  },
  night: {
    light: [235, 48], lightCol: '#8fb0ff', lightInt: 0.95, shadowSoft: 4, shadowInt: 0.7,
    hemiSky: '#5877c4', hemiGround: '#34395c', hemiInt: 1.3,
    sun: [20, 40], sunSize: 0, glow: '#5d7fc8', glowInt: 0.35,
    zenith: '#070f2c', horizon: '#2a4478', stars: 1, clouds: 0.3, cloudShadow: 0,
    fog: '#1d2f5c', fogDen: 0.0075, fogStart: 20, mist: 0.2, mistH: 1.8,
    deep: '#0a1a3c', shallow: '#234a68', rough: 0.4, lamp: 1,
    exposure: 1.0, saturation: 1.04, contrast: 1.05, vignette: 0.28, bloom: 0.6, bloomThr: 0.8, shTint: '#2a3f86', hiTint: '#ffe6bc', split: 0.2,
  },
  moon: {
    light: [218, 42], lightCol: '#b4ccff', lightInt: 1.75, shadowSoft: 2.6, shadowInt: 0.85,
    hemiSky: '#5b7ccc', hemiGround: '#36426a', hemiInt: 1.35,
    sun: [345, 5.4], sunSize: 1.35, glow: '#b4d0ff', glowInt: 0.5,
    zenith: '#0a1738', horizon: '#3d5e98', stars: 0.75, clouds: 0.35, cloudShadow: 0.1,
    fog: '#2c4474', fogDen: 0.0062, fogStart: 22, mist: 0.32, mistH: 2,
    deep: '#0d2148', shallow: '#3b6884', rough: 0.4, lamp: 0.9,
    exposure: 1.04, saturation: 0.98, contrast: 1.06, vignette: 0.26, bloom: 0.5, bloomThr: 0.85, shTint: '#2c4690', hiTint: '#e6efff', split: 0.22,
  },
  overcast: {
    light: [205, 66], lightCol: '#e8eef4', lightInt: 1.15, shadowSoft: 7, shadowInt: 0.55,
    hemiSky: '#d3dde6', hemiGround: '#96938a', hemiInt: 1.95,
    sun: [340, 30], sunSize: 0, glow: '#eef2f4', glowInt: 0.15,
    zenith: '#8fa3b5', horizon: '#dbe2e6', clouds: 0.95, cloudShadow: 0,
    fog: '#cbd5db', fogDen: 0.0095, fogStart: 20, mist: 0.4, mistH: 3, wet: 0.45,
    deep: '#4a6876', shallow: '#8aa9a4', rough: 0.55,
    exposure: 1.08, saturation: 0.96, contrast: 1.0, warmth: -0.01, vignette: 0.24, bloom: 0.25, shTint: '#7d8ea4', hiTint: '#f3f6f8', split: 0.12, lamp: 0.25,
  },
  // 深圳深夜办公室：顶上冷荧光，窗外黑，屏幕发蓝
  office: {
    light: [200, 74], lightCol: '#dcf3ff', lightInt: 2.1, shadowSoft: 6, shadowInt: 0.62,
    hemiSky: '#bcd9e0', hemiGround: '#5a6a76', hemiInt: 1.5,
    sun: [0, -20], sunSize: 0, glow: '#4a6a90', glowInt: 0,
    zenith: '#05080f', horizon: '#16243a', stars: 0, clouds: 0, cloudShadow: 0,
    fog: '#0c1420', fogDen: 0.012, fogStart: 24, mist: 0, mistH: 1, lamp: 1,
    deep: '#0a1420', shallow: '#22364a',
    exposure: 0.98, saturation: 0.82, contrast: 1.1, warmth: -0.04, vignette: 0.32, bloom: 0.42, bloomThr: 1.0, shTint: '#2f5560', hiTint: '#e8fbff', split: 0.24,
  },
}
// 纸境：米白纸底 + 一种主色墨。rich 细节在 post.js 的 paper 分支（纸纹、刀味墨线、套色错版）
const paperBase = {
  light: [222, 46], lightCol: '#fff6e6', lightInt: 2.7, shadowSoft: 1.2, shadowInt: 1, hemiSky: '#fff4e2', hemiGround: '#d8cbb4', hemiInt: 1.5,
  sun: [340, 9], sunSize: 2.6, glow: '#c8402f', glowInt: 0, stars: 0, clouds: 0.5, cloudShadow: 0,
  zenith: '#efe6d3', horizon: '#f6f0e2', fog: '#f3ecdc', fogDen: 0.011, fogStart: 19, mist: 0.5, mistH: 1.6,
  exposure: 0.95, saturation: 0.92, contrast: 1.05, vignette: 0.16, bloom: 0.08, bloomThr: 1.4, split: 0, paper: 1, lamp: 0.6,
}
Object.assign(TOD, {
  'paper:风': { ...paperBase, accent: '#1f3a5f', ink: '#15202e', deep: '#2b4d74', shallow: '#a9bccb', glow: '#1f3a5f' },
  'paper:花': { ...paperBase, accent: '#c8402f', ink: '#3a1512', deep: '#b8442f', shallow: '#e8b49a', horizon: '#f8ecda', glow: '#c8402f' },
  'paper:雪': { ...paperBase, accent: '#6f9fbd', ink: '#22394a', paperCol: '#f1f3f0', zenith: '#dfe9ec', horizon: '#f4f6f2', fog: '#eff3f1', deep: '#7fa8c0', shallow: '#d3e2e8', glow: '#6f9fbd', hemiSky: '#eef6fb' },
  // 月：夜里的蓝纸，墨反过来是亮的
  'paper:月': {
    ...paperBase, accent: '#2f4d8c', ink: '#0b1430', paperCol: '#cfd9e8', zenith: '#1d3166', horizon: '#5874a8', fog: '#4c6899', lightCol: '#dbe6ff', lightInt: 2.1, hemiSky: '#8fa8dc', hemiGround: '#4a5c8c', hemiInt: 1.2,
    deep: '#1b2f5e', shallow: '#6f8cb8', glow: '#f0dca0', glowInt: 0.5, sunSize: 3, stars: 0.6, vignette: 0.3, bloom: 0.35, lamp: 1, exposure: 0.95,
  },
})

const isCol = v => typeof v === 'string'
/** 预设 → 展开成全数字（颜色转线性 rgb 数组） */
export function resolveTod(p) {
  if (typeof p === 'string') { if (!TOD[p]) console.warn('[engine] 未知时间预设', p); p = TOD[p] || {} }
  if (p.base) p = { ...TOD[p.base], ...p }
  const o = {}
  for (const k in base) { const v = p[k] ?? base[k]; o[k] = isCol(v) ? new THREE.Color(v).toArray() : Array.isArray(v) ? [...v] : v }
  return o
}
function mix(a, b, t) {
  const o = {}
  for (const k in b) {
    const x = a[k], y = b[k]
    if (Array.isArray(y)) {
      o[k] = y.map((v, i) => lerp(x[i], v, t))
      if (k === 'light' || k === 'sun') { let d = ((y[0] - x[0]) % 360 + 540) % 360 - 180; o[k][0] = x[0] + d * t } // 走近路
    } else o[k] = lerp(x, y, t)
  }
  return o
}
const dirOf = ([az, el], v) => {
  const a = az * Math.PI / 180, e = el * Math.PI / 180
  return v.set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e))
}

export class LightRig {
  constructor(eng) {
    this.eng = eng; this.name = 'noon'
    this.cur = resolveTod('noon'); this.from = this.to = null; this.t = 1; this.dur = 0
    const key = this.key = new THREE.DirectionalLight(0xffffff, 3)
    key.castShadow = true; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.035
    const c = key.shadow.camera; c.near = 1; c.far = 90
    flatFrustum(key)
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1)
    this.root = new THREE.Group(); this.root.name = 'lights'
    this.root.add(key, key.target, this.hemi)
    this.pool = []; this.lamps = []
    this.lampFactor = 1
    this.halo = this._makeHalo(); this.root.add(this.halo)
    this._v = new THREE.Vector3(); this._q = new THREE.Quaternion(); this._m = new THREE.Matrix4()
  }
  setPool(n) {
    while (this.pool.length < n) { const l = new THREE.PointLight(0xffffff, 0, 8, 1.6); l.userData.w = 0; this.pool.push(l); this.root.add(l) }
    while (this.pool.length > n) { const l = this.pool.pop(); this.root.remove(l); l.dispose() }
  }
  setShadow(size) {
    const s = this.key.shadow
    if (!size) { this.key.castShadow = false; return }
    this.key.castShadow = true
    if (s.mapSize.x !== size) { s.mapSize.set(size, size); s.map?.dispose(); s.map = null }
  }
  set(p, sec = 0) {
    this.name = typeof p === 'string' ? p : (p.name || p.base || 'custom')
    const to = resolveTod(p)
    if (sec <= 0) { this.cur = to; this.to = null } else { this.from = this.cur; this.to = to; this.t = 0; this.dur = sec }
  }
  /** 记下现在的天色；调用返回的函数就慢慢变回去（含某张图自己微调过的） */
  hold() { const name = this.name, to = this.to || this.cur; return (sec = 2) => { this.name = name; this.from = this.cur; this.to = to; this.t = 0; this.dur = Math.max(sec, .01) } }
  /** 登记一盏灯（世界坐标跟随 obj）。返回移除函数。 */
  addLamp(l, obj) {
    const e = { x: 0, y: 2, z: 0, color: '#ffc878', intensity: 1, range: 7, halo: 1, ...l, obj, c: new THREE.Color(l.color || '#ffc878'), p: new THREE.Vector3(), ph: Math.random() * 9 }
    this.lamps.push(e); return () => { const i = this.lamps.indexOf(e); if (i >= 0) this.lamps.splice(i, 1) }
  }
  clearLamps() { this.lamps.length = 0; this.pool.forEach(l => { l.intensity = 0; l.userData.e = null }) }

  update(dt, focus, viewR) {
    if (this.to) { this.t += dt / this.dur; if (this.t >= 1) { this.cur = this.to; this.to = null } else this.cur = mix(this.from, this.to, smooth(this.t)) }
    const c = this.cur, k = this.key, v = this._v
    k.color.setRGB(...c.lightCol); k.intensity = c.lightInt
    this.hemi.color.setRGB(...c.hemiSky); this.hemi.groundColor.setRGB(...c.hemiGround); this.hemi.intensity = c.hemiInt
    k.shadow.radius = c.shadowSoft; k.shadow.intensity = c.shadowInt
    // 影子相机跟着镜头走，按纹素对齐，免得影子边缘爬动
    dirOf(c.light, v)
    const R = viewR, sc = k.shadow.camera
    if (sc.right !== R) { sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.updateProjectionMatrix() }
    const tx = 2 * R / k.shadow.mapSize.x
    this._m.lookAt(v, this._v0 ??= new THREE.Vector3(), this._up ??= new THREE.Vector3(0, 1, 0))
    this._q.setFromRotationMatrix(this._m)
    const f = (this._f ??= new THREE.Vector3()).copy(focus); f.z -= R * 0.32
    const inv = (this._qi ??= new THREE.Quaternion()).copy(this._q).invert()
    f.applyQuaternion(inv); f.x = Math.round(f.x / tx) * tx; f.y = Math.round(f.y / tx) * tx; f.applyQuaternion(this._q)
    k.target.position.copy(f); k.position.copy(f).addScaledVector(v, 45)

    const set3 = (o, a, w) => { ENV[o] = a[0]; ENV[o + 1] = a[1]; ENV[o + 2] = a[2]; ENV[o + 3] = w }
    ENV[E.misc + 2] = c.lamp * this.lampFactor; ENV[E.misc + 3] = c.paper
    ENV[E.light] = v.x; ENV[E.light + 1] = v.y; ENV[E.light + 2] = v.z; ENV[E.light + 3] = c.lightInt
    set3(E.lightCol, c.lightCol, c.cloudShadow)
    dirOf(c.sun, v); ENV[E.sun] = v.x; ENV[E.sun + 1] = v.y; ENV[E.sun + 2] = v.z; ENV[E.sun + 3] = c.sunSize
    set3(E.glow, c.glow, c.glowInt); set3(E.zenith, c.zenith, c.stars); set3(E.horizon, c.horizon, c.clouds)
    set3(E.fog, c.fog, c.fogDen)
    ENV[E.fogP] = c.fogStart * (this.eng.cam?.fogScale || 1); ENV[E.fogP + 1] = c.mistH; ENV[E.fogP + 2] = c.mist; ENV[E.fogP + 3] = Math.max(c.wet, this.eng.fx?.wet || 0)
    const h = c.hemiInt / Math.PI, A = c.hemiSky, G = c.hemiGround
    set3(E.amb, [(A[0] * .65 + G[0] * .35) * h, (A[1] * .65 + G[1] * .35) * h, (A[2] * .65 + G[2] * .35) * h], c.snowline)
    set3(E.deep, c.deep, c.rough); set3(E.shallow, c.shallow, c.reflect)
    this._updateLamps(dt, focus, c.lamp * this.lampFactor)
  }
  _updateLamps(dt, focus, on) {
    const L = this.lamps, t = ENV[5]
    for (const e of L) {
      if (e.obj) e.p.set(e.x, e.y, e.z).applyMatrix4(e.obj.matrixWorld); else e.p.set(e.x, e.y, e.z)
      e.d = (e.p.x - focus.x) ** 2 + (e.p.z - focus.z + 2) ** 2 - (e.held ? 14 : 0) // 迟滞，防止来回抢灯
    }
    // 最近的 N 盏拿到真光源，带淡入淡出
    const want = [...L].filter(e => e.d < 900 && e.intensity > 0).sort((a, b) => a.d - b.d).slice(0, this.pool.length)
    for (const l of this.pool) {
      const u = l.userData
      if (u.e && !want.includes(u.e)) { u.w -= dt * 3; if (u.w <= 0 || !L.includes(u.e)) { u.e.held = false; u.e = null; u.w = 0 } }
    }
    for (const e of want) if (!e.held) { const l = this.pool.find(l => !l.userData.e); if (l) { l.userData.e = e; e.held = true } }
    for (const l of this.pool) {
      const u = l.userData, e = u.e
      if (!e) { l.intensity = 0; continue }
      if (want.includes(e)) u.w = Math.min(1, u.w + dt * 3)
      l.position.copy(e.p); l.color.copy(e.c); l.distance = e.range * 1.35
      l.intensity = 9 * e.intensity * u.w * (e.always ? Math.max(on, e.always) : on) * (1 + 0.05 * Math.sin(t * 7 + e.ph) * (e.flicker ?? 1))
    }
    // 光晕
    const g = this.halo.geometry, P = g.attributes.position, C = g.attributes.color, S = g.attributes.size
    let n = 0
    for (const e of L) { if (n >= 256 || !e.halo) continue; P.setXYZ(n, e.p.x, e.p.y, e.p.z); C.setXYZ(n, e.c.r, e.c.g, e.c.b); S.setX(n, e.halo * (0.9 + e.range * 0.16) * (e.always ? Math.max(on, e.always) : on)); n++ }
    g.setDrawRange(0, n); P.needsUpdate = C.needsUpdate = S.needsUpdate = n > 0; this.halo.visible = n > 0 && on > 0.01
  }
  _makeHalo() {
    const g = new THREE.BufferGeometry(), N = 256
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('size', new THREE.BufferAttribute(new Float32Array(N), 1))
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { map: { value: dotTex() }, uPx: { value: 500 } },
      vertexShader: `#include <common>
        attribute float size; attribute vec3 color; varying vec3 vC; uniform float uPx;
        void main(){ vC=color; vec4 v=viewMatrix*vec4(vistaBend(position),1.); v.xyz*=(1.-.5/length(v.xyz)); gl_Position=projectionMatrix*v; gl_PointSize=size*uPx/max(1.,-v.z)*1.5; }`,
      fragmentShader: `uniform sampler2D map; varying vec3 vC; void main(){ float a=texture2D(map,gl_PointCoord).a; gl_FragColor=vec4(vC*a*.42+a*a*a*vec3(.5,.42,.3),1.); }`,
    })
    const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 50; p.name = 'halo'; return p
  }
}
