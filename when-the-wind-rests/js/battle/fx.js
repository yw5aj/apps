// 战斗粒子：一次 draw call 画完所有墨点、花瓣、风线、雪粒、纸灰。纯 CPU 更新。
import * as THREE from 'three'
import { atlas, KIND } from './props.js'
const N = 640
const VS = `attribute vec4 aP; attribute vec4 aR; attribute vec3 aC; varying vec2 vUv; varying vec4 vC;
void main(){ float k=aR.z; vC=vec4(aC,aR.w); vec2 cell=vec2(mod(k,4.),floor(k/4.)); vUv=(cell+vec2(uv.x,1.-uv.y))/4.; vUv.y=1.-vUv.y;
  vec4 mvPosition=viewMatrix*vec4(aP.xyz,1.); vec2 q=position.xy*aP.w*vec2(aR.y,1.); float c=cos(aR.x),s=sin(aR.x); mvPosition.xy+=vec2(q.x*c-q.y*s,q.x*s+q.y*c); gl_Position=projectionMatrix*mvPosition; }`
const FS = `varying vec2 vUv; varying vec4 vC; uniform sampler2D map; void main(){ float a=texture2D(map,vUv).a*vC.a; if(a<.02) discard; gl_FragColor=vec4(vC.rgb,a); }`

export class BattleFx {
  constructor() {
    const g = this.g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.attributes.position = q.attributes.position; g.attributes.uv = q.attributes.uv
    this.P = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); this.R = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); this.C = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3)
    for (const [k, a] of [['aP', this.P], ['aR', this.R], ['aC', this.C]]) { a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a) }
    const t = this.tex = new THREE.CanvasTexture(atlas()); this.m = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { map: { value: t } }, transparent: true, depthWrite: false })
    this.mesh = new THREE.Mesh(g, this.m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 20; this.L = []; g.instanceCount = 0; this.col = new THREE.Color()
  }
  /** 撒一颗。o:{kind,x,y,z,vx,vy,vz,size,grow,life,rot,vr,stretch,color,alpha,g,drag,delay,face(沿速度方向)} */
  add(o) { if (this.L.length >= N) this.L.shift(); this.col.set(o.color || '#1c1a1a'); const k = o.glow || 1; this.L.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, size: .2, grow: 0, life: .6, rot: 0, vr: 0, stretch: 1, alpha: 1, g: 0, drag: 0, delay: 0, ...o, k: KIND[o.kind] ?? 0, t: 0, r: this.col.r * k, gg: this.col.g * k, b: this.col.b * k }) }
  burst(kind, p, n, o = {}) {
    const sp = o.speed ?? 2.4, sz = o.size ?? .2
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, e = (o.up ?? .3) + (Math.random() - .5) * 1.5, s = sp * (.35 + Math.random() * .9), c = Array.isArray(o.color) ? o.color[i % o.color.length] : o.color; this.add({ kind, x: p.x + (Math.random() - .5) * (o.spread || .2), y: p.y + (Math.random() - .5) * (o.spread || .2), z: p.z + .15 + Math.random() * .2, vx: Math.cos(a) * s + (o.wx || 0), vy: Math.sin(a) * s * .7 + e * sp * .5, vz: (Math.random() - .5) * s * .4, size: sz * (.5 + Math.random()), life: (o.life || .7) * (.7 + Math.random() * .6), rot: Math.random() * 6, vr: (Math.random() - .5) * 9, g: o.g ?? 5, drag: o.drag ?? 2, ...o.each, color: c, delay: (o.delay || 0) * Math.random() }) }
  }
  update(dt) {
    const { P, R, C } = this; let n = 0; const L = this.L
    for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; if (q.delay > 0) { q.delay -= dt; continue } q.t += dt; if (q.t >= q.life) L.splice(i, 1) }
    for (const q of L) {
      if (q.delay > 0) continue; const d = Math.exp(-q.drag * dt); q.vx *= d; q.vz *= d; q.vy = q.vy * d - q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.rot += q.vr * dt; if (q.floor && q.y < .03) { q.y = .03; q.vy = 0; q.vx *= .9; q.vr *= .9 }
      const k = q.t / q.life, s = q.size * (1 + q.grow * (1 - (1 - k) ** 3)), a = q.alpha * Math.min(1, (1 - k) * 3) * Math.min(1, q.t * 30 + .2), rot = q.face ? Math.atan2(q.vy, q.vx) : q.rot
      P.setXYZW(n, q.x, q.y, q.z, s); R.setXYZW(n, rot, q.stretch, q.k, a); C.setXYZ(n, q.r, q.gg, q.b); n++
    }
    this.g.instanceCount = n; P.needsUpdate = R.needsUpdate = C.needsUpdate = true
  }
  dispose() { this.mesh.removeFromParent(); this.g.dispose(); this.m.dispose(); this.tex.dispose() }
}
