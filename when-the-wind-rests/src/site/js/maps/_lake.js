// 第四章后半与终章三张图（shuanglang / hotel / seabed）共用的小工具
import * as THREE from 'three'
import { waveTex, noiseTex, ENV_GLSL, dotTex, rngOf } from '../engine/globals.js'
import { TOD } from '../engine/index.js'

export const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v
export const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export const ease = t => t * t * t * (t * (t * 6 - 15) + 10), outQ = t => 1 - (1 - t) * (1 - t) * (1 - t)

/** 登记一个新的时间预设（引擎的 TOD 表），重复登记无害 */
export const addTod = (name, o) => { TOD[name] = o.base ? { ...TOD[o.base], ...o, base: undefined } : o }

/** 演出用的时间：跟引擎的钟走（截图步进、切后台都不会错位）。fast 模式下立刻到终点 */
export function stagecraft(game) {
  const eng = game.eng, fast = game.opts.fast
  /** 在 sec 秒里反复调用 fn(0..1, dt)，结束 resolve */
  const tween = (sec, fn, e = ease) => fast || sec <= 0 ? (fn?.(1, 0), Promise.resolve()) : new Promise(r => {
    let t = 0; const map = eng.mapRoot, off = eng.onUpdate(dt => { if (eng.mapRoot !== map) { off(); return r() } t = Math.min(1, t + dt / sec); fn?.(e(t), dt); if (t >= 1) { off(); r() } })
  })
  const wait = sec => tween(sec, null)
  const cam = (p, o = {}) => eng.cam.focus(p, { ...o, time: fast ? .01 : o.time ?? 1 })
  /** 直接切到某个机位（不经过过渡） */
  const cut = (p, o = {}) => { const c = eng.cam, b = c.base; c.tw = null; c.foc = { x: p.x, y: p.y ?? eng.nav.heightAt(p.x, p.z), z: p.z, dist: o.dist ?? b.dist, pitch: o.pitch ?? b.pitch, horizon: o.horizon ?? b.horizon }; Object.assign(c.cur, c.foc) }
  return { eng, fast, tween, wait, cam, cut, find: id => game.stage.find(id), sfx: (id, o) => { try { game.audio.sfx(id, o) } catch {} } }
}
/** 接管一个跟随者/NPC 做演出（场景结束时 stage.release 会还回去；keep=true 则不还） */
export const hold = (game, id) => { const a = game.stage.find(id); if (a && game.eng.followers.list.includes(a)) a.free = true; return a }

/** 不在队伍里、但要一直跟着走的人（阿奶）：踩着主角的脚印，走不动时会小跑 */
export function tagAlong(ctx, game, o) {
  const eng = ctx.eng, a = ctx.npc({ talk: false, solid: false, ...o }), base = a.update.bind(a); a.gap = o.gap || 2.6
  a.update = dt => {
    const p = eng.player
    if (a.hold || a.path || a.stay || game?.story.running) return base(dt)
    let acc = 0, q = p, tx = null, tz; for (const s of p.trail) { const d = Math.hypot(s.x - q.x, s.z - q.z); if (acc + d >= a.gap) { const k = (a.gap - acc) / (d || 1); tx = q.x + (s.x - q.x) * k; tz = q.z + (s.z - q.z) * k; break } acc += d; q = s }
    const far = Math.hypot(p.x - a.x, p.z - a.z); let v = 0
    if (tx !== null && far > a.gap * .7) { const dx = tx - a.x, dz = tz - a.z, d = Math.hypot(dx, dz); if (d > .04) { v = Math.min(d / Math.max(dt, .001), clamp(d * 4, 0, Math.max(p.vel * 1.2, 2))); a.x += dx / d * v * dt; a.z += dz / d * v * dt; if (v > .4) a.want = Math.atan2(dx, dz) } }
    if (far > 14) a.teleport(p.x + .6, p.z + 1.6, p.angle)
    a.vel += (v - a.vel) * (1 - Math.exp(-10 * dt)); a.vel > .4 ? a._play(a.vel > 3.6 ? 'run' : 'walk', clamp(a.vel / (a.vel > 3.6 ? 4.6 : 2.4), .5, 1.4)) : a._play(a.idle); a.sync(dt)
  }
  return a
}

/** 自写着色器的常用壳：跟着世界一起弯、吃雾 */
export const shader = ({ v = '', vm = '', f, u = {}, ...o }) => new THREE.ShaderMaterial({
  uniforms: { tW: { value: waveTex() }, tN: { value: noiseTex() }, ...u }, ...o,
  vertexShader: `#include <common>\nuniform sampler2D tW,tN; varying vec3 vW; varying float vD; ${v}\nvoid main(){ vec3 transformed=position; ${vm}\n#include <project_vertex>\nvW=envWorld; vD=-mvPosition.z; }`,
  fragmentShader: ENV_GLSL + `uniform sampler2D tW,tN; varying vec3 vW; varying float vD;
    float cau(vec2 p,float t){ vec2 w=(texture2D(tN,p*.05+t*.006).rb-.5)*1.1; p+=w; float a=texture2D(tW,p*.075+vec2(t*.009,t*.006)).b, b=texture2D(tW,p*.095-vec2(t*.008,-t*.010)+.37).b; float k=max(0.,1.-abs(a-b)*2.7); return pow(k,3.)*.42+pow(k,9.)*.22; }
    ${f}`,
})
export const mesh = (geo, mat, { pos, ...o } = {}) => { const m = Object.assign(new THREE.Mesh(geo, mat), o); if (pos) m.position.set(...pos); return m }

/** 一次性把几何用顶点色拼起来（小道具用）。parts:[[geo,'#色',{p,r,s}]] */
export function lump(parts, mat) {
  const P = [], N = [], C = [], c = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler()
  for (const [geo, col, o = {}] of parts) {
    const g = (geo.index ? geo.toNonIndexed() : geo.clone()); M.compose(new THREE.Vector3(...(o.p || [0, 0, 0])), Q.setFromEuler(E.set(...(o.r || [0, 0, 0]))), new THREE.Vector3(...(Array.isArray(o.s) ? o.s : [o.s || 1, o.s || 1, o.s || 1]))); g.applyMatrix4(M)
    P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); c.set(col); for (let i = 0; i < g.attributes.position.count; i++) C.push(c.r, c.g, c.b)
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3))
  const m = new THREE.Mesh(g, mat || new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7 })); m.castShadow = m.receiveShadow = true; return m
}
export const G = {
  box: (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl: (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), ball: (r, n = 12) => new THREE.SphereGeometry(r, n, n * .7 | 0), lathe: (p, n = 14) => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(q[0], q[1])), n), torus: (r, t, n = 18) => new THREE.TorusGeometry(r, t, 6, n), plane: (w, h, a = 1, b = 1) => new THREE.PlaneGeometry(w, h, a, b), circ: (r, n = 24) => new THREE.CircleGeometry(r, n),
}

/** 小马扎：交叉腿 + 帆布面。座高 .3 */
export function stool() {
  const w = '#8a6240', L = []
  for (const s of [-1, 1]) { L.push([G.box(.035, .42, .035), w, { p: [s * .15, .15, 0], r: [.82, 0, 0] }], [G.box(.035, .42, .035), w, { p: [s * .12, .15, 0], r: [-.82, 0, 0] }]) }
  for (const z of [-1, 1]) L.push([G.box(.34, .035, .035), w, { p: [0, .29, z * .15] }], [G.box(.3, .03, .03), w, { p: [0, .02, z * .15] }])
  for (let i = 0; i < 5; i++) L.push([G.box(.056, .012, .3), i % 2 ? '#4f7a5a' : '#cfc6a6', { p: [-.118 + i * .059, .3 - .012 * Math.sin((i + .5) / 5 * 3.14), 0] }])
  const m = lump(L); m.name = 'stool'; return m
}

/** 能慢慢收起来的油纸伞：userData.set(1 张开 … 0 收拢)。柄底是原点，朝 +Y */
export function foldUmbrella(color = '#efe4c6') {
  const g = new THREE.Group(), R = 16, K = 5, n = R * 2, geo = new THREE.BufferGeometry(), P = new Float32Array((n + 1) * (K + 1) * 3), C = new Float32Array(P.length), I = [], a = new THREE.Color(color), b = new THREE.Color('#64828a'), q = new THREE.Color()
  for (let j = 0; j < K; j++) for (let i = 0; i < n; i++) { const o = j * (n + 1) + i; I.push(o, o + n + 1, o + 1, o + 1, o + n + 1, o + n + 2) }
  for (let j = 0; j <= K; j++) for (let i = 0; i <= n; i++) { q.copy(a).lerp(b, j === K ? .85 : j === 3 ? .16 : 0).multiplyScalar(i % 2 ? .93 : 1); q.toArray(C, (j * (n + 1) + i) * 3) }
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.BufferAttribute(C, 3)); geo.setIndex(I)
  const cloth = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .6, emissive: '#5a6a78', emissiveIntensity: .22 })); cloth.castShadow = true
  const rod = lump([[G.cyl(.013, .013, .95, 6), '#8a5a34', { p: [0, .47, 0] }], [G.cyl(.02, .024, .12, 7), '#5a3822', { p: [0, .05, 0] }], [G.cyl(.006, .028, .09, 7), '#5a3822', { p: [0, .97, 0] }]])
  g.add(cloth, rod); g.name = 'foldUmbrella'
  g.userData.set = k => {
    const L = .72, th = lerp(3.02, 1.86, ss(0, 1, k))                 // 伞骨与向上方向的夹角：收拢时贴着伞柄朝下
    for (let j = 0; j <= K; j++) for (let i = 0; i <= n; i++) {
      const t = j / K, A = i / n * 6.2832, bow = Math.sin(t * 1.57) * (1 - .12 * k), r0 = Math.sin(th) * L * t + .012, y = .93 + Math.cos(th) * L * t + .1 * k * (bow - t), r = r0 * (i % 2 ? lerp(.55, .975, k) : 1), o = (j * (n + 1) + i) * 3, tw = (1 - k) * t * 1.1
      P[o] = Math.sin(A + tw) * r; P[o + 1] = y; P[o + 2] = Math.cos(A + tw) * r
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals()
  }
  g.userData.set(1); return g
}

/**
 * 化雨：许多细水丝先从 body(rnd)->[x,y,z] 的位置轻轻升起，散开，再笔直落下。全在 GPU 里算。
 * start(秒) 开始；userData.t 是播放时间。scatter 落下时铺开的半径
 */
export function rainBody({ n = 1400, body, dur = 10, up = 5.5, scatter = 7, seed = 3 }) {
  const r = rngOf(seed), A = [], B = []
  for (let i = 0; i < n; i++) { const p = body(r); A.push(p[0], p[1], p[2], p[3] * dur * .72 + r() * dur * .2); const a = r() * 6.283, d = Math.sqrt(r()) * scatter; B.push(Math.cos(a) * d, Math.sin(a) * d * .8, r(), r()) }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('a', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('b', new THREE.InstancedBufferAttribute(new Float32Array(B), 4)); g.instanceCount = n
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { t: { value: -1 }, up: { value: up } },
    vertexShader: `#include <common>
      attribute vec4 a,b; uniform float t,up; varying vec2 vP; varying float vA,vF;
      void main(){ float s=t-a.w; vP=position.xy; vec3 p=(modelMatrix*vec4(a.xyz,1.)).xyz; float T1=3.4+b.z*2.2; float H=up*(.55+.6*b.w); float len,al,wd=.012; vF=0.;
        if(s<0.||t<0.){ gl_Position=vec4(9.); return; }
        if(s<T1){ float k=s/T1; float e=k*k*(3.-2.*k); p.y+=H*(e*.75+.25*k*k); p.xz+=b.xy*(e*.45+.10*k)+vec2(sin(s*1.7+b.z*30.),cos(s*1.3+b.w*30.))*.10*k*(1.-k)*2.; len=.035+.10*sin(k*3.14); al=smoothstep(.06,.34,k)*(1.-.3*k); wd=.0085; al*=.62; }
        else { float q=s-T1; p.xz+=b.xy*.55; p.y+=H; float y=p.y-(1.1*q*q*2.6+q*.3); float gd=uEnv[1].x+.02; if(y<gd){ gl_Position=vec4(9.); return; } p.y=y; float vv=min(1.,q*1.6); p.xz+=b.xy*.45*vv; len=.1+.5*vv; al=.55*smoothstep(gd,gd+.5,y+.2); wd=.0062; vF=vv; }
        vA=al; vec4 v=viewMatrix*vec4(vistaBend(p),1.); v.xy+=vec2(position.x*wd,position.y*len*.5); gl_Position=projectionMatrix*v; }`,
    fragmentShader: `varying vec2 vP; varying float vA,vF; void main(){ float e=max(0.,1.-abs(vP.x))*(1.-smoothstep(.3,1.,abs(vP.y))); vec3 c=mix(vec3(.72,.90,1.),vec3(.62,.80,.95),vF); float a=e*vA; gl_FragColor=vec4(c*a*.95,a*.06); }`,
  })
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 62; o.name = 'rainBody'; o.visible = false; o.userData.noReflect = true
  o.userData.start = () => { o.visible = true; m.uniforms.t.value = 0 }; o.userData.update = dt => { if (o.visible) { m.uniforms.t.value += dt; if (m.uniforms.t.value > dur + 9) o.visible = false } }
  return o
}
/** 朝着镜头的柔光斑 */
export function glowDot(color = '#cfe6ff', size = 1, k = 1) { const m = new THREE.SpriteMaterial({ map: dotTex(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: k, fog: false }), s = new THREE.Sprite(m); s.scale.setScalar(size); return s }
/** 带字的小画布贴图 */
export function textTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData.redraw = () => { draw(g, w, h); t.needsUpdate = true }; document.fonts?.ready?.then(() => t.userData.redraw()); return t }
export const FONT = 'WenKai,"LXGW WenKai",serif'
export { THREE, waveTex, noiseTex, ENV_GLSL, rngOf }

/** 让 w 米宽的画面刚好装下所需的镜头距离（竖屏自动退远）。公式跟 engine/camera.js 的 _apply 一致；min 是横屏下限 */
export function fitDist(eng, w, min = 5) { const asp = (eng.w || innerWidth) / (eng.h || innerHeight), t = clamp((1.45 - asp) / .95), tn = Math.tan((eng.cam.base.fov + 17 * t) * Math.PI / 360), k = Math.min(1.42, Math.max(1 + .1 * t, lerp(0, 8, t) / (2 * tn * asp) / eng.cam.base.dist)); return Math.max(min, w / (2 * tn * asp * k)) }

/** 阿奶出门的行头：左边挎木匣，右胳膊夹小马扎，头上那副降噪耳机。返回 {box,stool,phones}，各自 .visible 开关 */
export function dressAnai(c, { phones = false } = {}) {
  const box = lump([[G.box(.17, .13, .085), '#8a5a34', { p: [0, 0, 0] }], [G.box(.18, .03, .095), '#6d4426', { p: [0, .07, 0] }], [G.box(.03, .03, .012), '#d9b25a', { p: [0, .045, .05] }]])
  box.position.set(.185, -.20, .045); box.rotation.y = .5
  // 背带绕身子一圈：右胯的匣子 → 胸前 → 左肩 → 后背 → 匣子
  const path = new THREE.CatmullRomCurve3([[.185, -.14, .06], [.12, -.06, .115], [.0, .045, .125], [-.085, .125, .085], [-.105, .16, .0], [-.08, .12, -.09], [.02, .02, -.125], [.13, -.08, -.095], [.185, -.14, .02]].map(p => new THREE.Vector3(...p)))
  const strap = lump([[new THREE.TubeGeometry(path, 40, .011, 6), '#6d4426']])
  const st = lump([[G.box(.035, .30, .03), '#8a6240', { p: [0, 0, .03] }], [G.box(.035, .30, .03), '#8a6240', { p: [0, 0, -.03] }], [G.box(.045, .06, .10), '#4f7a5a', { p: [0, .12, 0] }], [G.box(.045, .06, .10), '#cfc6a6', { p: [0, .06, 0] }]]); st.position.set(-.175, -.10, -.01); st.rotation.set(1.25, 0, .12)
  const hp = lump([[new THREE.TorusGeometry(.235, .017, 7, 20, Math.PI), '#2b2f36', { p: [0, -.16, 0] }], ...[-1, 1].flatMap(s => [[G.cyl(.062, .062, .05, 14), '#2b2f36', { p: [s * .235, -.19, 0], r: [0, 0, 1.57] }], [G.cyl(.055, .06, .03, 14), '#6a7078', { p: [s * .205, -.19, 0], r: [0, 0, 1.57] }]])]); hp.visible = phones
  c.attach?.('chest', box); c.attach?.('chest', strap); c.attach?.('chest', st); c.attach?.('head', hp); return { box, stool: st, phones: hp }
}
