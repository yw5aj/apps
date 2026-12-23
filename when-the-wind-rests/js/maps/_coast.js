// 码头/办公室/机舱三张图共用的小工具：鸟群、风线、会飞的登机牌、分开的湖水、可切换的布景、跟对白走的提示。
import * as THREE from 'three'
import * as env from '../engine/env.js'

export const lerp = (a, b, t) => a + (b - a) * t
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
const FONT = '"WenKai","LXGW WenKai",serif'

/** 画布贴图 */
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t
}
export const font = (px, bold) => `${bold ? 700 : 400} ${px}px ${FONT}`
/** 演出里的等待：?fast=1 时归零；随引擎走，不会因为切后台错位 */
export const tween = (game, sec, fn, ease = t => t * t * (3 - 2 * t)) => new Promise(r => {
  if (game.opts.fast || sec <= 0) { fn(1); return r() }
  let t = 0; const map = game.eng.map, off = game.eng.onUpdate(dt => { t = Math.min(1, t + dt / sec); fn(ease(t), t); if (t >= 1 || game.eng.map !== map) { off(); r() } })
})
/** 对白走到某句就触发：cues=[[正则, fn], …]，按顺序各一次。返回 stop() */
export function cue(game, cues) {
  let seen = game.ui.dialog.log.length, n = 0
  const id = setInterval(() => { const L = game.ui.dialog.log; if (seen > L.length) seen = L.length; for (; seen < L.length; seen++) { const k = cues.findIndex(([re], i) => i >= n && re.test(L[seen].text)); if (k >= 0) { n = k + 1; try { cues[k][1](L[seen]) } catch (e) { console.error('[cue]', e) } } } if (n >= cues.length) clearInterval(id) }, 60)
  return () => clearInterval(id)
}

// ───────── 鸟 ─────────
/** 一群绕圈飞的鸟（全在 GPU 里）。center:[x,y,z] r:半径 */
export function birds({ n = 9, center = [0, 7, -30], r = 12, size = .42, speed = .16, color = '#f7f7f2', tip = '#4a4e55', spread = 4, flap = 7, seed = 1 } = {}) {
  const rnd = env.rngOf(seed * 77 + 3), g = new THREE.InstancedBufferGeometry()
  // 身体一个小菱形 + 左右各两节翅膀；aW = 离身体多远
  const P = [], I = [], W = [], v = (x, y, z, w) => { P.push(x, y, z); W.push(w); return P.length / 3 - 1 }
  const nose = v(0, 0, .55, 0), tail = v(0, 0, -.55, 0), a = v(-.1, .03, 0, 0), b = v(.1, .03, 0, 0); I.push(nose, b, a, a, b, tail)
  for (const s of [-1, 1]) { const r0 = v(s * .06, .03, .22, 0), r1 = v(s * .06, .03, -.16, 0), m0 = v(s * .6, .03, .28, .55), m1 = v(s * .6, .03, -.1, .55), t = v(s * 1.25, .03, -.12, 1); I.push(r0, r1, m0, m0, r1, m1, m0, m1, t) }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aW', new THREE.Float32BufferAttribute(W, 1)); g.setIndex(I)
  g.setAttribute('aI', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n * 4 }, () => rnd())), 4)); g.instanceCount = n
  const m = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: { uC: { value: new THREE.Vector4(...center, r) }, uS: { value: new THREE.Vector4(size, speed, spread, flap) }, c1: { value: new THREE.Color(color) }, c2: { value: new THREE.Color(tip) }, uUp: { value: 0 } },
    vertexShader: `#include <common>
      attribute float aW; attribute vec4 aI; uniform vec4 uC,uS; uniform float uUp; varying float vW; varying float vL;
      vec3 path(float t){ float a=t; return vec3(cos(a)*uC.w*(.8+.4*aI.y), sin(a*1.7+aI.x*6.)*1.1, sin(a)*uC.w*.55*(.8+.4*aI.z)); }
      void main(){ float t=eTime*uS.y*(.85+.3*aI.w)+aI.x*1.1; vec3 off=(aI.yzw-.5)*uS.z; vec3 c=uC.xyz+path(t)+off, d=normalize(path(t+.02)-path(t)); vec3 rt=normalize(cross(vec3(0.,1.,0.),d)), up=cross(d,rt);
        float glide=smoothstep(-.2,.5,sin(eTime*.6+aI.w*20.)); float fl=sin(eTime*uS.w*(.9+.3*aI.z)+aI.x*30.)*glide; vec3 p=position*uS.x; p.y+=aW*aW*fl*uS.x*.7+aW*.10*uS.x; float bank=.35; p.xy=mat2(cos(bank),sin(bank),-sin(bank),cos(bank))*p.xy;
        vec3 transformed=c+rt*p.x+up*p.y+d*p.z; transformed.y+=uUp; vW=aW; vL=.75+.25*fl; 
        #include <project_vertex>
      }`,
    fragmentShader: env.ENV_GLSL + `uniform vec3 c1,c2; varying float vW,vL; void main(){ vec3 c=mix(c1,c2,smoothstep(.8,.97,vW)); c*=(eAmb*1.9+eLightCol*.22)*vL; gl_FragColor=vec4(c,1.); }`,
  })
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.name = 'birds'; o.userData.noReflect = false; return o
}

// ───────── 看得见的风 ─────────
/** 白色细线顺着风走，跟着主角；风力 <.45 时看不见 */
export function windLines({ n = 16, box = [26, 4.5, 20], color = '#ffffff', gain = 1 } = {}) {
  const SEG = 26, g = new THREE.InstancedBufferGeometry(), P = [], I = [], r = env.rngOf(91)
  for (let i = 0; i <= SEG; i++) { P.push(i / SEG, -1, 0, i / SEG, 1, 0); if (i) { const a = i * 2 - 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.setAttribute('aI', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n * 4 }, () => r())), 4)); g.instanceCount = n
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uB: { value: new THREE.Vector3(...box) }, uC: { value: new THREE.Color(color) }, uG: { value: gain } },
    vertexShader: `#include <common>
      attribute vec4 aI; uniform vec3 uB; varying vec2 vU; varying float vA;
      vec3 at(float q,vec3 o,float k){ vec2 d=normalize(eWind.xy+1e-4); vec3 D=vec3(d.x,0.,d.y); float lp=(q-.5)*9.; float on=step(.55,k)*smoothstep(1.2,.0,abs(lp)); vec3 p=o+D*(q-.5)*15.; p.y+=sin(q*7.+k*20.)*.25; float a=clamp(lp*2.6+3.1416,0.,6.2832); p+=on*(vec3(0.,1.,0.)*(1.-cos(a))*.42+D*sin(a)*-.42); return p; }
      void main(){ float cyc=eTime*(.20+.10*aI.w)+aI.x*7.; float id=floor(cyc), t=fract(cyc); vec4 h=fract(sin(vec4(1.,2.3,3.7,5.1)*(id*12.9898+aI*78.233))*43758.5453); vec3 c=vec3(floor(ePlayer.x/6.)*6.,ePlayer.y,floor(ePlayer.z/6.)*6.); vec3 o=c+(h.xyz-vec3(.5,0.,.62))*uB+vec3(0.,.5,0.);
        float q=t*1.25-position.x*.24; vec3 a=at(q,o,h.w), b=at(q+.006,o,h.w); vec4 A=viewMatrix*vec4(vistaBend(a),1.), B=viewMatrix*vec4(vistaBend(b),1.); vec2 dir=normalize(B.xy-A.xy+1e-5); A.xy+=vec2(-dir.y,dir.x)*position.y*.013*(1.-abs(position.x-.35))*(-A.z/17.);
        vU=position.xy; vA=smoothstep(.0,.15,t)*smoothstep(1.,.7,t)*smoothstep(.45,1.1,eWind.z); gl_Position=projectionMatrix*A; }`,
    fragmentShader: env.ENV_GLSL + `uniform vec3 uC; uniform float uG; varying vec2 vU; varying float vA; void main(){ float a=vA*sin(vU.x*3.1416)*(1.-vU.y*vU.y)*.55*uG; if(a<.004) discard; gl_FragColor=vec4(uC*max(eHorizon.r,.35)*1.1,a); }`,
  })
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 58; o.name = 'windlines'; o.userData.noReflect = true; return o
}

// ───────── 登机牌 ─────────
export function boardingTex() {
  return canvasTex(512, 224, (x, W, H) => {
    x.fillStyle = '#fbf8ee'; x.fillRect(0, 0, W, H); x.fillStyle = '#1f3a5f'; x.fillRect(0, 0, W, 46); x.fillStyle = '#f3ecdc'; x.font = font(26, 1); x.textBaseline = 'middle'; x.fillText('登机牌　BOARDING PASS', 20, 24)
    x.fillStyle = '#1c1a1a'; x.font = font(48, 1); x.fillText('大理', 28, 98); x.fillText('深圳', 236, 98); x.fillStyle = '#c8402f'; x.fillRect(140, 94, 70, 6); x.beginPath(); x.moveTo(222, 97); x.lineTo(200, 84); x.lineTo(200, 110); x.fill()
    x.fillStyle = '#1c1a1a'; x.font = font(26); x.fillText('周逸　周日 09:00', 28, 150); x.fillText('座位 31B', 28, 188); x.setLineDash([7, 7]); x.strokeStyle = '#8a8272'; x.lineWidth = 3; x.beginPath(); x.moveTo(378, 50); x.lineTo(378, H); x.stroke()
    for (let i = 0, p = 398; p < 492; i++) { const w = 2 + (i * 37 % 5); x.fillRect(p, 64, w, 120); p += w + 3 + (i * 13 % 4) }
  })
}
/** 会飞的纸片：obj 加进场景；fly/perch/hold 控制 */
export class Leaf {
  constructor(eng, tex, { w = .5, h = .22 } = {}) {
    this.eng = eng; const g = new THREE.PlaneGeometry(w, h, 6, 1), m = new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: .8, emissive: '#fff6e0', emissiveIntensity: .3, emissiveMap: tex })
    this.obj = new THREE.Group(); this.mesh = new THREE.Mesh(g, m); this.mesh.castShadow = true; this.obj.add(this.mesh); this.obj.visible = false
    this.base = g.attributes.position.array.slice(); this.p = new THREE.Vector3(); this.v = new THREE.Vector3(); this.t = 0; this.mode = 'none'; this.yaw = 0
    const N = 22; this.hist = []; const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3)); tg.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(N * 2), 1)); const I = []; for (let i = 1; i < N; i++) { const a = i * 2 - 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) } tg.setIndex(I)
    this.trail = new THREE.Mesh(tg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: '#include <common>\nattribute float aA; varying float vA; void main(){ vA=aA; vec3 transformed=position;\n#include <project_vertex>\n}', fragmentShader: 'varying float vA; void main(){ gl_FragColor=vec4(1.,1.,1.,vA); }' })); this.trail.frustumCulled = false; this.trail.renderOrder = 57; this.trail.userData.noReflect = true; this.N = N
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { k: { value: 1 } }, vertexShader: '#include <common>\nvarying vec2 vP; void main(){ vP=position.xz*2.; vec3 transformed=position;\n#include <project_vertex>\n}', fragmentShader: 'varying vec2 vP; uniform float k; void main(){ gl_FragColor=vec4(.02,.03,.07,.42*k*pow(max(0.,1.-length(vP)),1.2)); }' })); this.shadow.renderOrder = 6
  }
  addTo(ctx) { ctx.scene.add(this.obj, this.trail, this.shadow); this.trail.visible = this.shadow.visible = false; return this }
  show(on = true) { this.obj.visible = on; this.shadow.visible = on; if (!on) { this.mode = 'none'; this.hist.length = 0; this.trail.visible = false } }
  put(x, y, z, yaw = 0) { this.p.set(x, y, z); this.yaw = yaw; this.mode = 'perch'; this.t = 0; this.show(); this.hist.length = 0; return this }
  /** 沿曲线飞过去；mids 是途中点，绕圈 loop 次 */
  fly(to, dur = 1.8, { mids = [], loop = 1, yaw = 0, flat = false } = {}) {
    const pts = [this.p.clone(), ...mids.map(m => new THREE.Vector3(...m)), new THREE.Vector3(...to)]
    if (!mids.length) { const a = pts[0], b = pts[1], mid = a.clone().lerp(b, .45); mid.y += 1.1 + a.distanceTo(b) * .12; pts.splice(1, 0, mid) }
    this.curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); this.dur = dur; this.t = 0; this.loop = loop; this.mode = 'fly'; this.yaw2 = yaw; this.flat2 = flat; this.show(); this.done?.()
    return new Promise(r => { this.done = r })
  }
  finish() { if (this.mode === 'fly') { this.t = this.dur; this.update(0) } }
  update(dt) {
    if (this.mode === 'none') return; this.t += dt; const o = this.obj, W = this.eng.wind.strength, t = this.t, T = this.eng.clock.t
    if (this.mode === 'fly') {
      const k = clamp(t / this.dur), e = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k), q = lerp(k, e, .65), c = this.curve.getPointAt(q), amp = Math.sin(k * Math.PI)
      const a = k * this.loop * 6.283; c.y += (1 - Math.cos(a)) * .45 * amp; c.x += Math.sin(a) * .5 * amp; c.y += Math.sin(T * 7) * .06 * amp
      this.v.copy(c).sub(this.p); this.p.copy(c); o.position.copy(c); const ea = ss(.82, 1, k)
      o.rotation.set(lerp(Math.sin(T * 5.3) * .9 + a, this.flat2 ? -1.5 : -.35, ea), lerp(T * 3.2 % 6.283, this.yaw2, ea), lerp(Math.sin(T * 6.7) * .8, 0, ea))
      this._bend(.10 * amp + .02, T * 16)
      if (k >= 1) { this.mode = 'perch'; this.yaw = this.yaw2; this.flat = this.flat2; this.t = 0; const d = this.done; this.done = null; d?.() }
    } else if (this.mode === 'perch') {
      const f = clamp(W, 0, 1.6); o.position.set(this.p.x, this.p.y + (this.flat ? .02 : .07 + Math.abs(Math.sin(T * 9)) * .03 * f), this.p.z)
      o.rotation.set((this.flat ? -1.5 : -.5) + Math.sin(T * 17) * .12 * f + Math.max(0, Math.sin(T * 1.7)) * .5 * f * (this.flat ? .25 : 1), this.yaw + Math.sin(T * 2.3) * .2 * f, Math.sin(T * 13) * .1 * f); this._bend(.03 * f, T * 20)
    } else if (this.mode === 'follow') { const g = this.get(); this.p.copy(g); o.position.copy(g); o.rotation.set(-.5, this.yaw, 0) }
    // 尾迹
    const H = this.hist; if (this.mode === 'fly') { H.unshift(this.p.clone()); if (H.length > this.N) H.pop() } else if (H.length) H.pop()
    this.trail.visible = H.length > 2; if (this.trail.visible) { const P = this.trail.geometry.attributes.position, A = this.trail.geometry.attributes.aA; for (let i = 0; i < this.N; i++) { const h = H[Math.min(i, H.length - 1)], k = 1 - i / (H.length - 1), w = .035 * Math.max(0, k); P.setXYZ(i * 2, h.x, h.y - w, h.z); P.setXYZ(i * 2 + 1, h.x, h.y + w, h.z); A.setX(i * 2, Math.max(0, k) * .5); A.setX(i * 2 + 1, Math.max(0, k) * .5) } P.needsUpdate = A.needsUpdate = true }
    const y = Math.max(this.eng.nav.heightAt(this.p.x, this.p.z), this.eng.nav.waterLevel), hh = Math.max(0, this.p.y - y), s = .7 + hh * .22; this.shadow.position.set(this.p.x, y + .035, this.p.z); this.shadow.scale.set(s, 1, s * .7); this.shadow.material.uniforms.k.value = clamp(1.1 - hh * .22, .15, 1)
  }
  _bend(a, ph) { const P = this.mesh.geometry.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, Math.sin(this.base[i * 3] * 9 + ph) * a); P.needsUpdate = true }
}

// ───────── 湖水分开 ─────────
/**
 * 让 makeWater 的水能从中间分开。返回 {set(k), k, group}：k 0=合拢 1=全开。
 * cx 路中心 x；z0 岸边 z；len 路长；hw 半宽；floor(z) 路面高度
 */
export function seaRift(water, { cx = 0, z0 = 3, len = 78, hw = 2.5, floor, level = -.25, heap = 2.3 }) {
  const U = { uRift: { value: new THREE.Vector4(cx, z0, len, hw) }, uOpen: { value: 0 }, uHeap: { value: heap } }
  const GL = /* glsl */`uniform vec4 uRift; uniform float uOpen,uHeap;
    float rk(float z){ return clamp((uRift.y-z)/uRift.z,0.,1.); }
    float ropen(float z){ float k=rk(z); return smoothstep(0.,1.,clamp(uOpen*1.75-(1.-k)*.75,0.,1.)); } // 从云底下往岸边开过来
    float rhw(float z){ float k=rk(z); return uRift.w*(.86+k*1.5)*ropen(z)*smoothstep(uRift.y+.6,uRift.y-2.2,z)+ (sin(z*.9+eTime*.7)*.13+sin(z*2.3-eTime*1.3)*.07)*ropen(z); }
    float rtop(float z,float t){ float k=rk(z); return uHeap*ropen(z)*smoothstep(0.,.35,k)*(1.+.10*sin(z*.7+t*1.7)+.06*sin(z*1.9-t*2.6)); }`
  const m = water.material; Object.assign(m.uniforms, U)
  m.vertexShader = m.vertexShader.replace('uniform vec4 uP;', 'uniform vec4 uP; ' + GL).replace('transformed.y+=w*s;', 'transformed.y+=w*s; if(uOpen>0.){ float dx=abs(p.x-uRift.x)-rhw(p.y); transformed.y+=rtop(p.y,eTime)*exp(-max(0.,dx)*.42)*step(p.y,uRift.y+.5); }')
  m.fragmentShader = m.fragmentShader.replace('void main(){ if(eMirror) discard;', GL + 'void main(){ if(eMirror) discard; if(uOpen>0.&&vW.z<uRift.y+.4&&abs(vW.x-uRift.x)<rhw(vW.z)) discard;')
  m.fragmentShader = m.fragmentShader.replace('wn=eWind.z;', 'wn=min(eWind.z,.95);')          // 十级风也别糊成一片白
  const NZ = 90, NY = 12, P = [], UV = [], I = []
  for (const s of [-1, 1]) { const b = P.length / 3; for (let i = 0; i <= NZ; i++) for (let j = 0; j <= NY; j++) { P.push(s, j / NY, i / NZ); UV.push(i / NZ, j / NY) } for (let i = 0; i < NZ; i++) for (let j = 0; j < NY; j++) { const a = b + i * (NY + 1) + j, c = a + NY + 1; I.push(a, a + 1, c, a + 1, c + 1, c) } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I)
  const slope = (floor(z0 - len) - floor(z0)) / len
  const wall = new THREE.Mesh(g, new THREE.ShaderMaterial({
    side: THREE.DoubleSide, transparent: true, uniforms: { ...U, tN: { value: env.noiseTex() }, uF: { value: new THREE.Vector3(floor(z0), slope, level) } },
    vertexShader: `#include <common>
      ${GL} uniform vec3 uF; varying vec3 vW; varying vec4 vS;
      void main(){ float z=uRift.y-position.z*uRift.z; float s=position.x, v=position.y; float y0=uF.x+uF.y*(uRift.y-z)-.25, y1=uF.z+rtop(z,eTime); float x=uRift.x+s*(rhw(z)-.05+ (1.-v)*(1.-v)*.35 - sin(v*3.1)*.22*ropen(z)); x+=s*sin(z*1.7+v*5.+eTime*2.)*.06;
        vec3 transformed=vec3(x,mix(y0,y1,v),z); vS=vec4(v,z,s,y1-y0);
        #include <project_vertex>
        vW=envWorld; }`,
    fragmentShader: env.ENV_GLSL + `${GL} uniform sampler2D tN; varying vec3 vW; varying vec4 vS;
      float fish(vec2 p,float ph){ p.x+=sin(p.y*3.+ph)*.0; float b=length(p*vec2(1.,2.6))-.34; float tl=max(abs(p.y)-.22*(-p.x-.25),max(-p.x-.62,p.x+.25)); return smoothstep(.04,-.04,min(b,tl)); }
      void main(){ float o=ropen(vS.y); if(o<.02) discard; float v=vS.x, H=vS.w, y=v*H, t=eTime; vec2 q=vec2(vS.y,vW.y);
        float n1=texture2D(tN,q*vec2(.07,.10)+vec2(t*.012,t*.05)).r, n2=texture2D(tN,q*vec2(.22,.16)+vec2(-t*.03,-t*.11)).r, st=texture2D(tN,q*vec2(.55,.045)+vec2(0.,-t*.16)).b;
        float dep=(1.-v)*H; vec3 deep=eDeep*.9, shal=mix(eShallow,vec3(.45,.85,.9)*max(eHorizon.b,.25),.45); vec3 c=mix(shal*1.5,deep*1.5,smoothstep(0.,4.5,dep)); c*=.62+.75*n1;
        float ca=1.-abs(n1-n2)*5.; ca=pow(clamp(ca,0.,1.),4.); c+=shal*ca*.75*exp(-dep*.28); // 焦散
        c+=shal*smoothstep(.55,.85,st)*.35*exp(-dep*.2);
        // 墙里游的鱼
        for(int i=0;i<3;i++){ float fi=float(i); float sp=(.5+.25*fi)*(mod(fi,2.)<1.?1.:-1.); vec2 cell=vec2(5.5+fi*1.7,2.3); vec2 u=vec2(q.x+t*sp+fi*3.1,q.y+fi*.7+sin(t*.5+fi)*.2); vec2 id=floor(u/cell); vec2 f=(fract(u/cell)-.5)*cell; float h=fract(sin(dot(id,vec2(12.98,78.2))+fi*9.+vS.z*3.)*43758.5); if(h>.45){ f.y+=(h-.7)*1.6; f.x*=-sign(sp); f.y+=sin(f.x*4.-t*9.)*.05; float k=fish(f/(.55+h*.5),0.); c=mix(c,mix(deep*.35,vec3(1.)*max(eHorizon.b,.3),smoothstep(-.1,.3,f.y)*.45),k*.75*smoothstep(.25,.8,dep)); } }
        float foam=smoothstep(.55,.0,(1.-v)*H-.10-n2*.5); foam*=smoothstep(.2,2.2,H); foam+=smoothstep(.35,.0,y-.1-n1*.3)*.6*smoothstep(.5,2.,H); vec3 fc=eAmb*2.4+eLightCol*.26; c=mix(c,fc,clamp(foam,0.,1.)*.85);
        vec3 V=normalize(cameraPosition-vW); c+=eGlow.rgb*eGlow.w*.10*exp(-dep*.35);
        c=envFog(c,length(vW-cameraPosition),vW,vW-cameraPosition); gl_FragColor=vec4(c,mix(.90,.985,smoothstep(0.,2.5,dep))*smoothstep(0.,.25,o)); }`,
  })); wall.frustumCulled = false; wall.renderOrder = -19; wall.name = 'riftWall'; wall.userData.noReflect = true; wall.visible = false
  const api = { k: 0, wall, set(k) { api.k = k; U.uOpen.value = k; wall.visible = k > .001 }, hwAt: z => hw * (.86 + clamp((z0 - z) / len) * 1.5) }
  return api
}

// ───────── 可切换的布景 ─────────
/** 同一张图里的一套布景：show/hide 时连同灯一起开关。fn(add, group) 里用 add(obj,x,z,rot,scale,opt) 摆 */
export function makeSet(ctx, name, fn) {
  const g = new THREE.Group(); g.name = 'set:' + name; ctx.scene.add(g); const npcs = [], lamps = []; const L = ctx.eng.lights, n0 = L.lamps.length
  const add = (o, x = 0, z = 0, r = 0, s = 1, opt = {}) => ctx.add(o, x, z, r, s, { collide: false, ...opt, parent: g })
  fn(add, g, o => { const a = ctx.npc({ talk: false, solid: false, ...o }); npcs.push(a); return a }); lamps.push(...L.lamps.slice(n0))
  const set = { group: g, npcs, on: true, show(v = true) { if (set.on === v) return; set.on = v; g.visible = v; g.traverse(o => { if (o.userData.water) o.visible = v }); L.lamps = L.lamps.filter(l => !lamps.includes(l)); if (v) L.lamps.push(...lamps); npcs.forEach(a => { a.visible = v; a.obj.visible = v; if (a.it) a.it.on = v }) } }
  return set
}
