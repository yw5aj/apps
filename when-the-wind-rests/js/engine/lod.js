// 省三角：同一个物件在三个通道里用不同精度，主画面不变。
//   主画面：原网格；阴影 / 水面倒影：同一份顶点 + 一段精简索引（geometry.userData.low，由 kit 和角色烘焙工具生成）。
//   实例化的树、石头、远岸小房子：逐棵剔除，只提交这个通道看得见的。
// 图层约定（Object3D.layers）：
//   0 哪都画   1 不进倒影   2 只进阴影   3 只进倒影   4 只进主画面（影子、倒影另有替身）   5 主画面+倒影（影子另有替身）
import * as THREE from 'three'
import { ENV, bend } from './globals.js'

const bits = (...l) => l.reduce((m, i) => m | 1 << i, 0)
export const MASK = { main: bits(0, 1, 4, 5), shadow: bits(0, 1, 2), refl: bits(0, 3, 5) }
const NOREFL = bits(1)

/** 给网格挂替身。low={shadow?:索引, refl?:索引}；同一段索引共用一个替身。返回替身数组 */
export function addProxies(src, low, noRefl = src.layers.mask === NOREFL) {
  const out = [], G = src.geometry, sh = low.shadow, rf = noRefl ? null : low.refl
  const mk = (index, mask) => {
    const g = new THREE.BufferGeometry(); for (const k in G.attributes) g.setAttribute(k, G.attributes[k]); g.setIndex(index.isBufferAttribute ? index : new THREE.BufferAttribute(index, 1)); g.boundingSphere = G.boundingSphere || (G.computeBoundingSphere(), G.boundingSphere)
    let m; if (src.isSkinnedMesh) { m = new THREE.SkinnedMesh(g, src.material); m.bind(src.skeleton, src.bindMatrix) } else if (src.isInstancedMesh) {
      m = new THREE.InstancedMesh(g, src.material, src.count); m.instanceMatrix = src.instanceMatrix; m.instanceColor = src.instanceColor; m.boundingSphere = src.boundingSphere
    } else m = new THREE.Mesh(g, src.material)
    if (src.isSkinnedMesh) m.boundingSphere = src.boundingSphere
    m.customDepthMaterial = src.customDepthMaterial; m.receiveShadow = src.receiveShadow; m.renderOrder = src.renderOrder; m.frustumCulled = src.frustumCulled
    m.layers.mask = mask; m.matrixAutoUpdate = false; m.raycast = () => { }; m.userData = { proxyOf: src, _scanned: true, kitMat: src.userData.kitMat }; m.name = 'lod'; src.add(m); out.push(m); return m
  }
  if (sh && rf === sh) mk(sh, bits(2, 3)); else { if (sh) mk(sh, bits(2)); if (rf) mk(rf, bits(3)) }
  if (sh || rf) src.layers.mask = 1 << (sh ? (rf || noRefl ? 4 : 5) : 1)
  return out
}

/** 按通道剔除实例：把看得见的挪到数组前面，改 count。只用于摆好就不动的（userData.cull=true） */
class InstCuller {
  constructor(m) {
    this.m = m; this.n = m.count; const M = this.M = m.instanceMatrix.array.slice(0, this.n * 16); this.C = m.instanceColor?.array.slice(0, this.n * 3)
    if (m.userData.proxyOf) { m.instanceMatrix = new THREE.InstancedBufferAttribute(M.slice(), 16); if (this.C) m.instanceColor = new THREE.InstancedBufferAttribute(this.C.slice(), 3) }
    const g = m.geometry; g.boundingSphere || g.computeBoundingSphere(); const S = this.S = new Float32Array(this.n * 4), v = new THREE.Vector3(), mt = new THREE.Matrix4(); m.updateWorldMatrix(true, false)
    for (let i = 0; i < this.n; i++) { mt.fromArray(M, i * 16).premultiply(m.matrixWorld); v.copy(g.boundingSphere.center).applyMatrix4(mt); S.set([v.x, v.y, v.z, g.boundingSphere.radius * mt.getMaxScaleOnAxis() + .8], i * 4) }
    this.ver = m.instanceMatrix.version; this.key = ''
  }
  run(test) {
    const { m, S, M, C, n } = this; if (m.instanceMatrix.version !== this.ver) { this.dead = true; m.count = n; return } // 有人在动它：不管了
    const A = m.instanceMatrix.array, B = m.instanceColor?.array; let k = 0, sig = 7; const keep = InstCuller.tmp
    for (let i = 0; i < n; i++) if (test(S[i * 4], S[i * 4 + 1], S[i * 4 + 2], S[i * 4 + 3])) { keep[k++] = i; sig = Math.imul(sig, 31) + i | 0 }
    if (sig === this.sig && k === m.count) return
    this.sig = sig; m.count = k; m.visible = k > 0 || !m.userData.proxyOf
    for (let j = 0; j < k; j++) { const i = keep[j]; if (A[j * 16 + 12] === M[i * 16 + 12] && A[j * 16 + 14] === M[i * 16 + 14] && A[j * 16] === M[i * 16]) continue; for (let q = 0; q < 16; q++) A[j * 16 + q] = M[i * 16 + q]; if (B) for (let q = 0; q < 3; q++) B[j * 3 + q] = C[i * 3 + q] }
    m.instanceMatrix.needsUpdate = true; if (B) m.instanceColor.needsUpdate = true; this.ver = m.instanceMatrix.version
  }
}
InstCuller.tmp = new Uint16Array(65536)

export class Lod {
  constructor(eng) { this.eng = eng; this.proxies = new Set(); this.cull = []; this.view = []; this._F = new THREE.Frustum(); this._m = new THREE.Matrix4(); this._s = new THREE.Sphere(); this._v = new THREE.Vector3() }
  clear() { this.proxies.clear(); this.cull.length = 0; this.view.length = 0 }
  forget(root) { root.traverse(o => { this.proxies.delete(o) }); const inside = q => { while (q) { if (q === root) return true; q = q.parent } return false }; this.cull = this.cull.filter(c => !inside(c.m)); this.view = this.view.filter(q => !inside(q)) }
  /** 地图建好后统一装一遍；运行时加进来的件由 ctx.add 走这里 */
  install(root) {
    const L = []; root.traverse(o => { if (!o.userData._lod) L.push(o) })
    for (const o of L) {
      o.userData._lod = true; if (o.userData.viewCull) this.view.push(o); if (!o.isMesh || o.userData.proxyOf || o.isSkinnedMesh) continue
      if (o.layers.mask === 1 && this.eng.Q.reflect < 0.5 && !o.isInstancedMesh && !o.userData.keepRefl) { const g = o.geometry; g.boundingSphere || g.computeBoundingSphere(); if (g.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis() < 0.75) o.layers.mask = NOREFL } // 小物件不进倒影：被波纹一揉就没了，却各占一个 draw call
      const low = o.geometry.userData.low, inst = o.isInstancedMesh && o.userData.cull && o.count > 5, made = []
      if (low && !Array.isArray(o.material)) made.push(...addProxies(o, { shadow: o.castShadow ? low : null, refl: low }))
      else if (inst && o.castShadow && o.geometry.index) made.push(...addProxies(o, { shadow: o.geometry.index })) // 没有精简版也要分开剔除：影子范围和镜头范围不一样
      made.forEach(p => this.proxies.add(p))
      if (inst) for (const m of [o, ...made]) { m.frustumCulled = false; this.cull.push(new InstCuller(m)) }
    }
  }
  /** 角色替身由角色自己建，这里只登记 */
  track(p) { this.proxies.add(p) }
  /** 渲染前：按镜头和影子范围剔除 */
  update() {
    const { camera: c, lights } = this.eng; if (!this.cull.length && !this.view.length) return
    const F = this._F.setFromProjectionMatrix(this._m.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)), P = F.planes, v = this._v, bent = ENV[2] > 0
    const inView = (x, y, z, r) => { v.set(x, y, z); if (bent && ENV[0] - z + r > 0) { bend(v); r *= 1.15 } for (let i = 0; i < 4; i++) if (P[i].distanceToPoint(v) < -r) return false; return P[4].distanceToPoint(v) > -r && P[5].distanceToPoint(v) > -r }
    const w = this.eng._water, lv = w?.userData.water.level ?? 0, inRefl = (x, y, z, r) => inView(x, 2 * lv - y, z, r)
    const k = lights.key, sc = k.shadow.camera, R = sc.right, q = this._qi ??= new THREE.Quaternion(); q.copy(lights._q).invert(); const tp = k.target.position
    const inShadow = (x, y, z, r) => { v.set(x - tp.x, y - tp.y, z - tp.z).applyQuaternion(q); return Math.abs(v.x) < R + r && Math.abs(v.y) < R + r }
    const refOn = this.eng.reflecting
    for (const u of this.cull) {
      if (u.dead) continue; const m = u.m, mask = m.layers.mask
      const s = mask & MASK.shadow && m.castShadow, a = mask & MASK.main, r = mask & MASK.refl && refOn
      u.run((x, y, z, rad) => a && inView(x, y, z, rad) || r && inRefl(x, y, z, rad) || s && inShadow(x, y, z, rad))
    }
    for (const o of this.view) if (o.visible) o.userData.viewCull(c, refOn)
  }
  /** 影子通道前：替身跟着本体的 castShadow 走（很多地方会临时关影子） */
  beforeShadow() { for (const p of this.proxies) { const s = p.userData.proxyOf; p.castShadow = s.castShadow; if (p.isInstancedMesh && !s.userData.cull) p.count = s.count } }
  /** 这么高的东西在画面里有几个像素 */
  px(h, x, y, z) { const c = this.eng.camera, d = Math.hypot(x - c.position.x, y - c.position.y, z - c.position.z); return h * this.eng.post.h / (2 * Math.tan(c.fov * Math.PI / 360) * Math.max(.5, d)) }
}

/** 规则网格的隔行隔列索引（共用顶点）。w,h 为顶点数；sx,sz 步长；colMajor=按列连续，配合 setDrawRange 只画看得见的列 */
export function strideIndex(w, h, sx, sz, colMajor) {
  const pick = (n, s) => { const o = []; for (let i = 0; i < n - 1; i += s) o.push(i); o.push(n - 1); return o }, X = pick(w, sx), Z = pick(h, sz), n = (X.length - 1) * (Z.length - 1) * 6, I = w * h > 65535 ? new Uint32Array(n) : new Uint16Array(n); let k = 0
  const cell = (i, j) => { const a = Z[j] * w + X[i], b = Z[j + 1] * w + X[i], c = Z[j] * w + X[i + 1], d = Z[j + 1] * w + X[i + 1]; I[k++] = a; I[k++] = b; I[k++] = c; I[k++] = c; I[k++] = b; I[k++] = d }
  if (colMajor) for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Z.length - 1; j++) cell(i, j); else for (let j = 0; j < Z.length - 1; j++) for (let i = 0; i < X.length - 1; i++) cell(i, j)
  return { index: I, cols: X.length - 1, perCol: (Z.length - 1) * 6, X }
}
/** 镜头不转 yaw：某个深度 z 处画面左右能看到的 x 半宽（保守） */
export function halfWidthAt(cam, z, dy = 0) { return cam.aspect * Math.tan(cam.fov * Math.PI / 360) * Math.hypot(cam.position.z - z, cam.position.y + dy) }
