// 粒子与天气。天气全在 GPU 里算（绕着镜头循环的盒子），爆发粒子用一个 700 上限的池。
import * as THREE from 'three'
import { ENV, ENV_GLSL, clamp, lerp, rngOf } from './globals.js'

const SHAPE = /* glsl */`
  // 形状库：返回 alpha，uv 在 -1..1
  float shp(int k, vec2 p){
    float r=length(p);
    if(k==0) return pow(max(0.,1.-r),1.6);
    if(k==1){ p.x+=p.y*p.y*.18; float w=(1.-p.y*p.y)*.42*(1.-.25*p.y); return smoothstep(.06,-.03,abs(p.x)-w)*(.82+.18*smoothstep(.0,.05,abs(p.x))); } // 叶
    if(k==2){ float w=(1.-p.y*p.y)*.62*(.75+.35*p.y); w-=smoothstep(.72,1.,p.y)*.35*step(abs(p.x),.2); return smoothstep(.08,-.03,abs(p.x)-w); } // 花瓣
    if(k==3){ vec2 q=abs(p*mat2(.96,.28,-.28,.96)); float e=max(q.x*1.25,q.y*1.5)+sin(p.x*9.)*.06+sin(p.y*13.)*.05; return smoothstep(.86,.78,e); } // 纸灰
    if(k==4){ float a=atan(p.y,p.x); float e=r+.13*sin(a*5.+1.)+.07*sin(a*11.); return smoothstep(.75,.62,e); } // 墨点
    if(k==5) return smoothstep(.13,.02,abs(r-.82)); // 圈
    if(k==6){ return pow(max(0.,1.-r),3.)+pow(max(0.,1.-abs(p.x)*9.),2.)*max(0.,1.-abs(p.y))*.7+pow(max(0.,1.-abs(p.y)*9.),2.)*max(0.,1.-abs(p.x))*.7; } // 火星/闪光
    if(k==7){ p.y=-p.y*1.15+.2; p.x*=1.1; float q=p.x*p.x+pow(p.y+.0-sqrt(abs(p.x))*.62,2.); return smoothstep(.62,.55,q); } // 心
    if(k==8) return smoothstep(.95,.8,r); // 雪粒
    return step(max(abs(p.x),abs(p.y)),.9);
  }`
const lit = 'vec3 envLit(vec3 c,float n){ return c*(eAmb*2.2+eLightCol*(.12+.2*n)); }'

// speed: 重力方向速度；drift: 随风倍率
const WX = {
  rain: { n: 1500, box: [26, 15, 26], fall: 15, wind: 3.2, size: [0.011, 0.42], shape: 9, col: '#cfe0ee', a: 0.34, streak: 1 },
  snow: { n: 1300, box: [28, 13, 28], fall: 0.95, wind: 1.6, size: [0.034, 0.034], shape: 8, col: '#ffffff', a: 0.92, sway: 0.5 },
  petals: { n: 260, box: [26, 9, 24], fall: 0.6, wind: 2.2, size: [0.085, 0.1], shape: 2, col: '#ffc3cf', col2: '#ff8fa8', a: 1, sway: 0.7, tumble: 1 },
  leaves: { n: 200, box: [26, 9, 24], fall: 0.8, wind: 2.6, size: [0.1, 0.14], shape: 1, col: '#e0a63c', col2: '#b9632c', a: 1, sway: 0.8, tumble: 1 },
  ash: { n: 340, box: [24, 10, 22], fall: 0.32, wind: 1.4, size: [0.06, 0.06], shape: 3, col: '#2a2626', col2: '#6b625a', a: 0.9, sway: 0.6, tumble: 1 },
  motes: { n: 240, box: [22, 7, 20], fall: 0.04, wind: 0.35, size: [0.035, 0.035], shape: 0, col: '#ffe9b8', a: 0.8, sway: 0.9, glow: 1 },
  fireflies: { n: 70, box: [26, 2.6, 22], fall: 0, wind: 0.05, size: [0.13, 0.13], shape: 0, col: '#d8ff7a', a: 1, sway: 2, glow: 2.6, blink: 1 },
}
const quad = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g }

// kind: 形状, 数量, 初速范围, 重力, 阻力, 寿命, 大小, 颜色们, 发光
const BURST = {
  dust: { s: 0, n: 5, v: 0.6, up: 0.5, g: -0.1, drag: 2.5, life: 0.7, size: 0.2, grow: 1.6, col: ['#cdbf9f', '#b9ab8e'], a: 0.32 },
  grass: { s: 1, n: 4, v: 0.9, up: 1.5, g: 5, drag: 1, life: 0.5, size: 0.06, col: ['#7fa63f', '#a5c25a'], a: 1, spin: 6 },
  leaf: { s: 1, n: 12, v: 1.6, up: 1.8, g: 1.4, drag: 1.4, life: 2.2, size: 0.12, col: ['#e0a63c', '#b9632c', '#8aa04a'], a: 1, spin: 4 },
  petal: { s: 2, n: 18, v: 1.6, up: 2.2, g: 1.3, drag: 1.3, life: 2.4, size: 0.1, col: ['#ffc3cf', '#ff8fa8', '#fff0f2'], a: 1, spin: 4 },
  ash: { s: 3, n: 26, v: 1.5, up: 2.4, g: -0.25, drag: 1.5, life: 2.2, size: 0.1, col: ['#2a2626', '#4c4540', '#8a8076'], a: 1, spin: 4 },
  paper: { s: 3, n: 22, v: 2.2, up: 2.6, g: 1.6, drag: 1.2, life: 2, size: 0.14, col: ['#f3ecdc', '#e8dcc0', '#c8402f', '#1f3a5f'], a: 1, spin: 6 },
  ink: { s: 4, n: 14, v: 3, up: 1.6, g: 5, drag: 1.6, life: 0.8, size: 0.13, col: ['#1c1a1a', '#1f3a5f'], a: 0.95, spin: 1 },
  spark: { s: 6, n: 14, v: 3.2, up: 2, g: 3, drag: 2, life: 0.6, size: 0.17, col: ['#ffe3a0', '#ffb95e', '#ffffff'], glow: 3 },
  star: { s: 6, n: 8, v: 1, up: 1.4, g: -0.2, drag: 2, life: 1.2, size: 0.24, col: ['#fff3c0', '#ffd77a'], glow: 2.5 },
  heart: { s: 7, n: 5, v: 0.5, up: 1.4, g: -0.5, drag: 1.5, life: 1.4, size: 0.15, col: ['#e2574c', '#f08a86'], a: 1 },
  splash: { s: 0, n: 9, v: 1.1, up: 2.6, g: 9, drag: 0.5, life: 0.5, size: 0.06, col: ['#eaf6fa', '#bfe0ea'], a: 0.9 },
  ring: { s: 5, n: 1, v: 0, up: 0, g: 0, drag: 0, life: 0.9, size: 0.12, grow: 6, col: ['#eef8fa'], a: 0.55, flat: 1 },
  snow: { s: 8, n: 12, v: 1.2, up: 1.6, g: 4, drag: 1.5, life: 0.8, size: 0.06, col: ['#ffffff'], a: 0.95 },
  smoke: { s: 0, n: 6, v: 0.25, up: 0.8, g: -0.35, drag: 0.8, life: 2.4, size: 0.3, grow: 2.2, col: ['#d9d5cd', '#c4c0b8'], a: 0.22 },
  confetti: { s: 9, n: 60, v: 3.4, up: 4.5, g: 3, drag: 1.7, life: 3, size: 0.07, col: ['#c8402f', '#e0a83a', '#1f3a5f', '#5d7a52', '#f3ecdc'], a: 1, spin: 8 },
}
const POOL = 700

export class Fx {
  constructor(eng) {
    this.eng = eng; this.root = new THREE.Group(); this.root.name = 'fx'; this.wx = {}; this.wet = 0; this.q = 1; this.acc = 0
    this._pool()
    this.markers = []
    this._mk = this._marker()
  }
  // ---------- 天气 ----------
  /** weather(kind, amount 0..1, seconds)。'none' 清空。不同种类可叠加（motes / fireflies 当环境用）；换主天气会自动淡掉旧的。 */
  weather(kind, amount = 1, sec = 2) {
    const amb = { motes: 1, fireflies: 1 }
    for (const k in this.wx) if (kind === 'none' || (k !== kind && !amb[k] && !amb[kind])) this._to(k, 0, sec)
    if (kind && kind !== 'none') { if (!WX[kind]) return console.warn('[engine] 未知天气', kind); this._to(kind, amount, sec) }
  }
  _to(k, a, sec) { const w = this.wx[k] || (this.wx[k] = this._mkWx(k)); w.from = w.amt; w.to = a; w.t = 0; w.sec = Math.max(0.001, sec) }
  _mkWx(k) {
    const d = WX[k], g = quad(), r = rngOf(k.length * 977 + 5), R = new Float32Array(d.n * 4); for (let i = 0; i < R.length; i++) R[i] = r()
    g.setAttribute('rnd', new THREE.InstancedBufferAttribute(R, 4)); g.instanceCount = 0
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      uniforms: { box: { value: new THREE.Vector3(...d.box) }, drift: { value: new THREE.Vector3() }, cen: { value: new THREE.Vector3() }, size: { value: new THREE.Vector2(...d.size) }, c1: { value: new THREE.Color(d.col) }, c2: { value: new THREE.Color(d.col2 || d.col) }, vel: { value: new THREE.Vector3() }, par: { value: new THREE.Vector4(d.a, d.sway || 0, d.glow || 0, d.blink || 0) } },
      vertexShader: /* glsl */`#include <common>
        attribute vec4 rnd; uniform vec3 box,drift,cen,vel; uniform vec2 size; uniform vec4 par; varying vec2 vP; varying vec4 vA;
        void main(){ vec3 p=mod(rnd.xyz*box+drift*(.75+.5*rnd.w)-cen,box)-box*.5; float edge=1.-smoothstep(.36,.5,max(abs(p.x)/box.x,abs(p.z)/box.z)); p+=cen;
          float t=eTime, id=rnd.w*40.; p.x+=sin(t*(.7+rnd.x)+id)*par.y*.5; p.z+=cos(t*(.6+rnd.y)+id)*par.y*.35; p.y+=sin(t*.9+id)*par.y*.12;
          vec4 v=viewMatrix*vec4(vistaBend(p),1.); vec2 q=position.xy; float s=.7+.6*rnd.w;
          ${d.streak ? 'vec3 vd=normalize((viewMatrix*vec4(vel,0.)).xyz); vec2 a=normalize(vd.xy+1e-4); s*=smoothstep(2.5,7.,-v.z); v.xy+=(vec2(-a.y,a.x)*q.x*size.x+a*q.y*size.y)*s;'   // 贴着镜头的雨丝收细，不然像铁棍
          : d.tumble ? 'float r=t*(1.2+rnd.x*2.)+id, f=cos(t*(1.8+rnd.y*2.)+id*2.); mat2 M=mat2(cos(r),sin(r),-sin(r),cos(r)); v.xy+=M*(q*vec2(size.x*(.25+.75*abs(f)),size.y))*s;' : 'v.xy+=q*size*s;'}
          vP=q; float bl=par.w>0.?smoothstep(.35,1.,sin(t*(.8+rnd.x)+id*3.)):1.; vA=vec4(rnd.z,edge*bl*par.x,rnd.x,0.); gl_Position=projectionMatrix*v; }`,
      fragmentShader: ENV_GLSL + SHAPE + lit + /* glsl */`uniform vec3 c1,c2; uniform vec4 par; varying vec2 vP; varying vec4 vA;
        void main(){ float a=shp(${d.shape},vP)*vA.y; if(a<.01) discard; vec3 c=mix(c1,c2,vA.x); c=par.z>0.?c*par.z*1.4:envLit(c,vA.z*2.); gl_FragColor=vec4(c*a,par.z>0.?0.:a); }`,
    })
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 60; o.name = 'wx:' + k; this.root.add(o)
    return { o, d, amt: 0, from: 0, to: 0, t: 1, sec: 1 }
  }
  // ---------- 爆发 ----------
  _pool() {
    const g = quad(), I = (n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(POOL * n), n); a.setUsage(THREE.DynamicDrawUsage); return a }
    g.setAttribute('ip', this.ip = I(4)); g.setAttribute('ic', this.ic = I(4)); g.setAttribute('ir', this.ir = I(4)); g.instanceCount = 0
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `#include <common>
        attribute vec4 ip,ic,ir; varying vec2 vP; varying vec4 vC; varying vec3 vR;
        void main(){ vP=position.xy; vC=ic; vR=ir.yzw; float c=cos(ir.x),s=sin(ir.x); vec2 q=mat2(c,s,-s,c)*position.xy*ip.w; vec4 v;
          if(ir.w>.5) v=viewMatrix*vec4(vistaBend(ip.xyz+vec3(q.x,0.02,q.y)),1.); else { v=viewMatrix*vec4(vistaBend(ip.xyz),1.); v.xy+=q; v.z+=.15; }
          gl_Position=projectionMatrix*v; }`,
      fragmentShader: ENV_GLSL + SHAPE + lit + `varying vec2 vP; varying vec4 vC; varying vec3 vR; void main(){ float a=shp(int(vR.x+.5),vP)*vC.a; if(a<.01) discard; vec3 c=vR.y>0.?vC.rgb*vR.y:envLit(vC.rgb,1.4); gl_FragColor=vec4(c*a,vR.y>0.?0.:a); }`,
    })
    this.pm = new THREE.Mesh(g, m); this.pm.frustumCulled = false; this.pm.renderOrder = 61; this.pm.name = 'burst'; this.root.add(this.pm); this.ps = []
  }
  /** burst(kind, {x,y,z}, {n, scale, speed, color, dir:[x,y,z]}) */
  burst(kind, pos, o = {}) {
    const d = BURST[kind]; if (!d) return console.warn('[engine] 未知粒子', kind)
    const y = pos.y ?? this.eng.nav.heightAt(pos.x, pos.z) + 0.1, n = Math.ceil((o.n ?? d.n) * (o.n ? 1 : this.q)), sc = o.scale ?? 1, sp = o.speed ?? 1
    for (let i = 0; i < n && this.ps.length < POOL; i++) {
      const a = Math.random() * 6.283, v = d.v * sp * (0.4 + Math.random() * 0.8), c = new THREE.Color(o.color || d.col[Math.random() * d.col.length | 0]), k = o.spread ?? 0.12
      this.ps.push({ d, x: pos.x + (Math.random() - .5) * k * 2, y: y + (Math.random() - .5) * k, z: pos.z + (Math.random() - .5) * k * 2, vx: Math.cos(a) * v + (o.dir?.[0] || 0), vy: d.up * sp * (0.4 + Math.random() * 0.8) + (o.dir?.[1] || 0), vz: Math.sin(a) * v + (o.dir?.[2] || 0), t: 0, life: d.life * (0.7 + Math.random() * 0.6) * (o.life ?? 1), s: d.size * sc * (0.7 + Math.random() * 0.6), r: d.flat ? 0 : Math.random() * 6.283, w: (Math.random() - .5) * 2 * (d.spin || 0), c })
    }
  }
  confetti(pos, o) { this.burst('confetti', pos, { spread: 0.4, ...o }) }

  // ---------- 光束 ----------
  /** 斜射光束：{x,z,y=0,h=7,count=5,width=3,tilt=.5,color,intensity=.35}，返回移除函数 */
  godrays({ x = 0, z = 0, y = 0, h = 7, count = 5, width = 3.4, tilt = 0.55, color = '#ffe2ae', intensity = 0.3, parent } = {}) {
    const g = new THREE.BufferGeometry(), P = [], U = [], I = [], r = rngOf(x * 13 + z * 7 + 3 | 0)
    for (let i = 0; i < count; i++) {
      const w = 0.25 + r() * 0.7, cx = (i / (count - 1 || 1) - .5) * width + r() * .3, cz = (r() - .5) * width * .6, sh = h * tilt, b = P.length / 3, id = r()
      P.push(cx - w * .8 + 0, 0, cz, cx + w * .8, 0, cz, cx + w * .5 + sh, h, cz - .6, cx - w * .5 + sh, h, cz - .6); U.push(0, 0, id, 1, 0, id, 1, 1, id, 0, 1, id); I.push(b, b + 1, b + 2, b, b + 2, b + 3)
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uvw', new THREE.Float32BufferAttribute(U, 3)); g.setIndex(I)
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { col: { value: new THREE.Color(color) }, k: { value: intensity } },
      vertexShader: '#include <common>\nattribute vec3 uvw; varying vec3 vU; void main(){ vU=uvw; vec3 transformed=position; \n#include <project_vertex>\n}',
      fragmentShader: ENV_GLSL + 'uniform vec3 col; uniform float k; varying vec3 vU; void main(){ float e=sin(vU.x*3.1416); float a=e*e*smoothstep(0.,.25,vU.y)*smoothstep(1.,.55,vU.y)*(.6+.4*sin(eTime*.35+vU.z*20.)); gl_FragColor=vec4(col*a*k,1.); }',
    })
    const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.renderOrder = 55; o.name = 'godrays'; (parent || this.eng.mapRoot || this.root).add(o)
    return () => { o.removeFromParent(); g.dispose(); m.dispose() }
  }
  // ---------- 点地墨点 ----------
  _marker() {
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { t: { value: 9 } },
      vertexShader: '#include <common>\nvarying vec2 vP; void main(){ vP=position.xz; vec3 transformed=position*.42;\n#include <project_vertex>\n}',
      fragmentShader: `varying vec2 vP; uniform float t; void main(){ float r=length(vP),a=atan(vP.y,vP.x); float w=.1*sin(a*3.+1.)+.05*sin(a*7.);
        float ring=smoothstep(.12,.04,abs(r+w*.4-mix(.95,.5,min(1.,t*4.))))*(.75+.25*sin(a*2.+2.)); float dot_=smoothstep(.22,.14,r+w*.5); float k=(1.-smoothstep(.5,.9,t))*min(1.,t*12.); vec3 c=mix(vec3(.02,.018,.02),vec3(.5,.045,.025),dot_); gl_FragColor=vec4(c,max(ring*.7,dot_*.9)*k); }`,
    })
    const o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), m); o.visible = false; o.renderOrder = 40; o.name = 'marker'; this.root.add(o); return o
  }
  marker(x, z) { const o = this._mk; o.position.set(x, this.eng.nav.heightAt(x, z) + 0.05, z); o.material.uniforms.t.value = 0; o.visible = true }

  clear() { for (const k in this.wx) { const w = this.wx[k]; w.o.geometry.dispose(); w.o.material.dispose(); this.root.remove(w.o) } this.wx = {}; this.ps.length = 0; this.wet = 0 }

  update(dt, focus) {
    const W = this.eng.wind, mk = this._mk
    if (mk.visible) { mk.material.uniforms.t.value += dt; if (mk.material.uniforms.t.value > 1) mk.visible = false }
    let wet = 0
    for (const k in this.wx) {
      const w = this.wx[k], u = w.o.material.uniforms, d = w.d
      if (w.t < 1) { w.t = Math.min(1, w.t + dt / w.sec); w.amt = lerp(w.from, w.to, w.t) }
      w.o.geometry.instanceCount = Math.round(d.n * clamp(w.amt, 0, 1) * this.q); w.o.visible = w.amt > 0
      const s = W.strength * d.wind; u.vel.value.set(W.x * s, -d.fall, W.z * s); u.drift.value.addScaledVector(u.vel.value, dt)
      // 防止浮点变大
      for (const [a, i] of [['x', 0], ['y', 1], ['z', 2]]) if (Math.abs(u.drift.value[a]) > 4000) u.drift.value[a] = 0
      u.cen.value.set(focus.x, focus.y + d.box[1] * 0.5 - 0.3, focus.z - 3)
      if (k === 'rain' && w.amt > 0) {
        wet = Math.max(wet, Math.min(1, w.amt * 1.3)); this.acc += dt * 60 * w.amt * this.q
        while (this.acc > 1) { this.acc--; const x = focus.x + (Math.random() - .5) * 18, z = focus.z - 3 + (Math.random() - .5) * 15, y = Math.max(this.eng.nav.heightAt(x, z), this.eng.nav.waterLevel); this.burst('ring', { x, y: y + 0.03, z }, { n: 1, scale: 0.24, life: 0.45 }) }
      }
      if (w.amt <= 0 && w.to <= 0 && w.t >= 1) { w.o.geometry.dispose(); w.o.material.dispose(); this.root.remove(w.o); delete this.wx[k] }
    }
    this.wet += (wet - this.wet) * Math.min(1, dt * 0.5)
    // 爆发粒子
    const P = this.ps, A = this.ip.array, C = this.ic.array, R = this.ir.array; let n = 0
    for (let i = 0; i < P.length; i++) {
      const p = P[i], d = p.d; p.t += dt; if (p.t >= p.life) { P[i] = P[P.length - 1]; P.pop(); i--; continue }
      const f = Math.exp(-d.drag * dt), wk = (d.g < 2 ? 0.9 : 0.15) * dt * W.strength
      p.vx = p.vx * f + W.x * wk; p.vz = p.vz * f + W.z * wk; p.vy = p.vy * f - d.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += p.w * dt
      const k = p.t / p.life, o = n * 4, s = p.s * (1 + (d.grow || 0) * k), a = (d.a ?? 1) * (k < 0.1 ? k * 10 : 1 - Math.max(0, k - 0.5) * 2)
      A[o] = p.x; A[o + 1] = p.y; A[o + 2] = p.z; A[o + 3] = s; C[o] = p.c.r; C[o + 1] = p.c.g; C[o + 2] = p.c.b; C[o + 3] = a; R[o] = p.r; R[o + 1] = d.s; R[o + 2] = d.glow || 0; R[o + 3] = d.flat || 0; n++
    }
    this.pm.geometry.instanceCount = n; this.pm.visible = n > 0; if (n) this.ip.needsUpdate = this.ic.needsUpdate = this.ir.needsUpdate = true
  }
}
export const FX_KINDS = { weather: Object.keys(WX), burst: Object.keys(BURST) }
