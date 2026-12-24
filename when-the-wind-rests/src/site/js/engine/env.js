// 自然环境：地面、草、水、天空、远山、云、道路、远岸小物。全部是独立函数，返回 Object3D，自己 add 进场景。
// 颜色随 tod 自动变化（读 uEnv），地图作者一般不用管昼夜。
import * as THREE from 'three'
import { ENV, E, ENV_GLSL, noiseTex, waveTex, rngOf, clamp, lerp, smooth } from './globals.js'
import { groundArrays, LAYERS } from './groundtex.js'
import { addProxies, strideIndex, halfWidthAt } from './lod.js'

export { LAYERS, ENV_GLSL, rngOf, noiseTex }
let ENG = null
export const bindEngine = e => { ENG = e }
const defHeight = (x, z) => ENG ? ENG.nav.base(x, z) : 0

// ───────────────────────── 小工具（给地图写 splat / mask 用） ─────────────────────────
/** 点到折线的距离 */
export function distToPath(pts, x, z) { // 铺地时每个像素都要问一遍，所以摊平了缓存
  const n = pts.length, a0 = P2(pts[0]), a1 = P2(pts[n - 1]); let c = flatPath.get(pts)
  if (!c || c.n !== n || c.f[0] !== a0[0] || c.f[1] !== a0[1] || c.f[n * 2 - 2] !== a1[0] || c.f[n * 2 - 1] !== a1[1]) { const f = new Float64Array(n * 2); pts.forEach((p, i) => { const q = P2(p); f[i * 2] = q[0]; f[i * 2 + 1] = q[1] }); flatPath.set(pts, c = { n, f }) }
  const f = c.f; let m = 1e18
  for (let i = 0; i < n * 2 - 2; i += 2) {
    const ax = f[i], az = f[i + 1], dx = f[i + 2] - ax, dz = f[i + 3] - az; let t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1); t = t < 0 ? 0 : t > 1 ? 1 : t
    const ex = ax + dx * t - x, ez = az + dz * t - z, d = ex * ex + ez * ez; if (d < m) m = d
  }
  return n < 2 ? 1e9 : Math.sqrt(m)
}
const flatPath = new WeakMap()
const P2 = p => Array.isArray(p) ? p : [p.x, p.z]
export const smoothstep = (a, b, x) => smooth((x - a) / (b - a))
/** 便宜的 2D 值噪声 0..1，给地形起伏用 */
export function noise2(x, z, seed = 0) {
  const h = (i, j) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) + seed * 1274126177 | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296 }
  const i = Math.floor(x), j = Math.floor(z), f = smooth(x - i), g = smooth(z - j)
  return lerp(lerp(h(i, j), h(i + 1, j), f), lerp(h(i, j + 1), h(i + 1, j + 1), f), g)
}
export const fbm2 = (x, z, seed = 0, oct = 4) => { let s = 0, a = 0.5, n = 0; for (let k = 0; k < oct; k++) { s += a * noise2(x, z, seed + k * 31); n += a; a *= 0.5; x *= 2.03; z *= 2.03 } return s / n }

/** 不均匀网格：中间密、外圈几何级数变疏，一张网铺到天边 */
function axisCoords(a, b, seg, out) {
  const o = [], n = Math.max(1, Math.round((b - a) / seg)); for (let i = 0; i <= n; i++) o.push(a + (b - a) * i / n)
  if (out > 0) { let s = seg, d = 0; while (d < out) { s = Math.min(s * 1.45, 90); d = Math.min(out, d + s); o.push(b + d); o.unshift(a - d) } }
  return o
}
function gridGeo(xs, zs, hf) {
  const w = xs.length, h = zs.length, P = new Float32Array(w * h * 3), I = new (w * h > 65535 ? Uint32Array : Uint16Array)((w - 1) * (h - 1) * 6)
  let k = 0; for (const z of zs) for (const x of xs) { P[k++] = x; P[k++] = hf ? hf(x, z) : 0; P[k++] = z }
  k = 0; for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i; I[k++] = a; I[k++] = a + w; I[k++] = a + 1; I[k++] = a + 1; I[k++] = a + w; I[k++] = a + w + 1 }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g
}

// ───────────────────────── 地面 ─────────────────────────
const GROUND_PARS = /* glsl */`
uniform sampler2DArray tAlb, tNrm; uniform sampler2D tNoise;
varying vec3 vGW;
vec2 rot2(vec2 p,float a){ float c=cos(a),s=sin(a); return vec2(p.x*c-p.y*s,p.x*s+p.y*c); }
// L = (层号, 每米重复, 有机?, 法线强度)
void layerAt(vec4 L, float rot, vec2 p, vec2 dx, vec2 dy, float mixn, out vec4 a, out vec4 n){
  vec2 u=rot2(p,rot)*L.y, ux=rot2(dx,rot)*L.y, uy=rot2(dy,rot)*L.y;
  a=textureGrad(tAlb,vec3(u,L.x),ux,uy); n=textureGrad(tNrm,vec3(u,L.x),ux,uy);
  if(L.z>.5){ // 有机材质：旋转放大后再采一次，按低频噪声混，去掉重复感
    vec2 v=rot2(u,2.4)*.61+.37; vec4 a2=textureGrad(tAlb,vec3(v,L.x),rot2(ux,2.4)*.61,rot2(uy,2.4)*.61), n2=textureGrad(tNrm,vec3(v,L.x),rot2(ux,2.4)*.61,rot2(uy,2.4)*.61);
    n2.xy=rot2(n2.xy-.5,-2.4)+.5; float k=smoothstep(.35,.65,mixn); a=mix(a,a2,k); n=mix(n,n2,k); }
  a.rgb*=a.rgb;
}
float cloudShade(vec2 p){ vec2 q=(p-eDrift.zw*1.6)/95.; float c=texture2D(tNoise,q).r*.65+texture2D(tNoise,q*2.7+.3).r*.35; return 1.-uEnv[5].w*smoothstep(.48,.66,c); }
`
const GROUND_NORMAL = /* glsl */`
  vec3 gN0=normalize((vec4(normal,0.)*viewMatrix).xyz);
  normal=normalize((viewMatrix*vec4(normalize(gN0+vec3(gNrm.x,0.,gNrm.y)),0.)).xyz);
`
// 湿地反光 + 石面天光：很便宜，但石板路一下就有了质感
const GROUND_SHEEN = /* glsl */`
  { vec3 V=normalize(cameraPosition-vGW); vec3 wn=normalize((vec4(normal,0.)*viewMatrix).xyz); float f=pow(1.-clamp(dot(V,wn),0.,1.),4.); float gl=(1.-gRough); vec3 sk=mix(eHorizon,eZenith,.35);
    outgoingLight=mix(outgoingLight,sk,clamp(f*gl*gl*.8+gWet*(.05+.55*f),0.,.75)); outgoingLight*=cloudShade(vGW.xz); }
`
function groundMaterial(patch) {
  const { alb, nrm } = groundArrays(ENG.renderer)
  const m = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, ...patch.mat })
  const uni = { tAlb: { value: alb }, tNrm: { value: nrm }, tNoise: { value: noiseTex() }, ...patch.uniforms }
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uni)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGW;' + (patch.vPars || '')).replace('#include <fog_vertex>', '#include <fog_vertex>\nvGW=(modelMatrix*vec4(transformed,1.)).xyz;' + (patch.vMain || ''))
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GROUND_PARS + (patch.fPars || ''))
      .replace('#include <map_fragment>', patch.fMain)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(gRough,.05,1.);')
      .replace('#include <normal_fragment_maps>', GROUND_NORMAL)
      .replace('#include <opaque_fragment>', GROUND_SHEEN + '\n#include <opaque_fragment>')
  }
  m.customProgramCacheKey = () => 'ground:' + patch.key
  m.userData.uni = uni
  return m
}
const layerVec = (name, tile = {}, i) => { const l = LAYERS[name]; if (!l) throw new Error('[env] 未知地面材质 ' + name + '，可用：' + Object.keys(LAYERS)); return new THREE.Vector4(l[0], 1 / (tile[name] || l[1]), l[2], l[3]) }

/**
 * makeGround({ size:[w,d]=地图大小+边, center, height, seg=.5, layers=['grass','dirt',…≤8], splat(x,z)=>({层:权重}),
 *   splatRes=3(每米像素), outer='grass'(边缘外的材质), apron=0(向外延伸多少米，给没有湖的方向用；地图外会放平到 farY=0), tint:{层:'#色'}, tile:{层:米}, rot:{层:弧度}, warp=.5 })
 */
export function makeGround(o = {}) {
  const map = ENG?.map, size = o.size || (map ? [map.size[0] + 24, map.size[1] + 24] : [60, 60]), [cx, cz] = o.center || [0, 0]
  const hf = o.height || defHeight, layers = (o.layers || ['grass', 'dirt']).slice(0, 8), splat = o.splat || (() => ({ [layers[0]]: 1 }))
  const outer = o.outer || layers[0], seg = (o.seg || 0.5) * (ENG?.Q.detail < 1 ? 1.4 : 1), apron = o.apron || 0
  const x0 = cx - size[0] / 2, z0 = cz - size[1] / 2
  const farY = o.farY ?? 0, hfar = !apron ? hf : (x, z) => { // 地图外的延伸区逐渐放平到 farY，否则起伏会挡住远山
    const d = Math.max(Math.abs(x - cx) - size[0] / 2, Math.abs(z - cz) - size[1] / 2); return d <= 0 ? hf(x, z) : lerp(hf(x, z), farY, smooth(d / Math.min(45, apron * .5))) }
  const g = gridGeo(axisCoords(x0, x0 + size[0], seg, apron), axisCoords(z0, z0 + size[1], seg, apron), hfar); g.computeVertexNormals()
  // 权重烘焙成两张小贴图
  const res = o.splatRes || 3, W = Math.min(1024, Math.ceil(size[0] * res)), H = Math.min(1024, Math.ceil(size[1] * res)), D = [new Uint8Array(W * H * 4), new Uint8Array(W * H * 4)], oi = Math.max(0, layers.indexOf(outer))
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = x0 + (i + .5) / W * size[0], z = z0 + (j + .5) / H * size[1], w = splat(x, z) || {}, edge = apron ? smooth(Math.min(i, j, W - 1 - i, H - 1 - j) / res / 6) : 1, k = (j * W + i) * 4
    let s = 0; const v = layers.map(l => { const a = Math.max(0, w[l] || 0); s += a; return a }); if (s <= 0) { v[0] = 1; s = 1 }
    for (let q = 0; q < layers.length; q++) D[q >> 2][k + (q & 3)] = 255 * lerp(q === oi ? 1 : 0, v[q] / s, edge)
  }
  const T = D.map(d => { const t = new THREE.DataTexture(d, W, H); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t })
  const n = layers.length, tint = o.tint || {}, rot = o.rot || {}
  const m = groundMaterial({
    key: 'g' + n, uniforms: {
      tS0: { value: T[0] }, tS1: { value: T[1] }, uRect: { value: new THREE.Vector4(x0, z0, size[0], size[1]) }, uWarp: { value: o.warp ?? 0.5 },
      uL: { value: layers.map((l) => layerVec(l, o.tile)) }, uTint: { value: layers.map(l => new THREE.Color(tint[l] || '#ffffff')) }, uRot: { value: layers.map(l => rot[l] || 0) },
    },
    fPars: `#define NL ${n}\nuniform sampler2D tS0,tS1; uniform vec4 uRect; uniform float uWarp; uniform vec4 uL[NL]; uniform vec3 uTint[NL]; uniform float uRot[NL];`,
    fMain: /* glsl */`
      vec2 gP=vGW.xz, gdx=dFdx(gP), gdy=dFdy(gP); vec4 nA=texture2D(tNoise,gP/21.), nB=texture2D(tNoise,gP/5.3+.37), nC=texture2D(tNoise,gP/63.+.11);
      vec2 suv=(gP+(vec2(nB.r,nB.b)-.5)*uWarp*2.-uRect.xy)/uRect.zw; vec4 s0=texture2D(tS0,suv), s1=texture2D(tS1,suv);
      vec3 gCol=vec3(0.); vec2 gNrm=vec2(0.); float gRough=0., gW=0., gH=0.;
      for(int i=0;i<NL;i++){ float w=i<4?s0[i]:s1[i-4]; if(w<.015) continue; vec4 a,nn; layerAt(uL[i],uRot[i],gP,gdx,gdy,nA.r,a,nn);
        w=pow(w*(.28+a.a),3.); vec3 c=a.rgb*uTint[i]; if(uL[i].z<.5) c*=.86+.28*fract(nn.a*7.3+floor(nC.r*3.)*.37); // 每块石头深浅不同
        gCol+=c*w; gNrm+=(nn.xy-.5)*2.*uL[i].w*w; gRough+=nn.z*w; gH+=a.a*w; gW+=w; }
      gCol/=gW; gNrm/=gW; gRough/=gW; gH/=gW;
      // 大尺度色彩起伏：一片偏黄、一片偏青，像画出来的
      gCol*=mix(vec3(.80,.86,.92),vec3(1.16,1.10,.98),nA.r*.6+nC.r*.4); gCol*=.9+.2*nB.g;
      float gWet=uEnv[11].w; if(gWet>.01){ float pud=smoothstep(.62,.45,gH+nA.b*.5)*gWet; gCol*=mix(1.,.62,gWet*.8); gRough=mix(gRough,mix(.42,.08,pud),gWet*.85); gNrm*=1.-pud*.9; gWet=gWet*(.35+.65*pud); }
      diffuseColor.rgb*=gCol;`,
  })
  const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; mesh.castShadow = o.castShadow ?? false; mesh.name = 'ground'; mesh.userData.noReflect = true
  if (ENG) ENG.nav.surf = (x, z) => { const w = splat(x, z) || {}; let b = layers[0], v = -1; for (const k in w) if (w[k] > v) { v = w[k]; b = k } return SURF[b] || b }
  mesh.userData.dispose = () => T.forEach(t => t.dispose())
  return mesh
}
const SURF = { grass: 'grass', forest: 'grass', paddy: 'grass', dirt: 'dirt', sand: 'dirt', gravel: 'dirt', slab: 'stone', cobble: 'stone', bluestone: 'stone', concrete: 'stone', snow: 'snow', planks: 'wood', carpet: 'carpet', paper: 'paper' }

/**
 * 道路带：石板顺着路弯。makePath({ points:[[x,z]…], width=2.4, mat='slab', height, edge=.25(毛边米), smooth=true, tint, closed, y=.03, curb=false })
 * 只管画；如果想让路边长草少一点，用 distToPath(points,x,z) 写 mask。
 */
export function makePath(o) {
  const w = o.width || 2.4, hf = o.height || defHeight, raw = o.points.map(p => { const [x, z] = P2(p); return new THREE.Vector3(x, 0, z) })
  const cv = o.smooth === false ? null : new THREE.CatmullRomCurve3(raw, !!o.closed, 'centripetal'), pts = []
  if (cv) { const L = cv.getLength(), n = Math.max(2, Math.ceil(L / 0.4)); for (let i = 0; i <= n; i++) pts.push(cv.getPointAt(i / n)) }
  else for (let i = 0; i < raw.length - 1; i++) { const n = Math.max(1, Math.ceil(raw[i].distanceTo(raw[i + 1]) / 0.4)); for (let k = i ? 1 : 0; k <= n; k++) pts.push(raw[i].clone().lerp(raw[i + 1], k / n)) }
  const cols = 8, P = [], UVp = [], TG = [], I = []; let len = 0; const e = o.edge ?? 0.25, half = w / 2 + e
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz) || 1, nx = -tz / l, nz = tx / l; if (i) len += pts[i].distanceTo(pts[i - 1])
    for (let j = 0; j <= cols; j++) { const s = (j / cols * 2 - 1) * half, x = pts[i].x + nx * s, z = pts[i].z + nz * s; P.push(x, hf(x, z) + (o.y ?? 0.03), z); UVp.push(s, len); TG.push(nx, nz) }
    if (i) for (let j = 0; j < cols; j++) { const a0 = (i - 1) * (cols + 1) + j, a1 = a0 + cols + 1; I.push(a0, a0 + 1, a1, a0 + 1, a1 + 1, a1) }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('puv', new THREE.Float32BufferAttribute(UVp, 2)); g.setAttribute('ptg', new THREE.Float32BufferAttribute(TG, 2)); g.setIndex(I)
  g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) { for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t } g.setIndex(I); g.computeVertexNormals() }
  const name = o.mat || 'slab'
  const m = groundMaterial({
    key: 'path', mat: { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 },
    uniforms: { uL1: { value: layerVec(name, { [name]: o.tile }) }, uTint1: { value: new THREE.Color(o.tint || '#ffffff') }, uHalf: { value: new THREE.Vector3(w / 2, e, len) } },
    vPars: 'attribute vec2 puv,ptg; varying vec4 vPv;', vMain: 'vPv=vec4(puv,ptg);', fPars: 'uniform vec4 uL1; uniform vec3 uTint1,uHalf; varying vec4 vPv;',
    fMain: /* glsl */`
      vec2 gP=vPv.xy; vec4 a,nn; vec4 nA=texture2D(tNoise,vGW.xz/21.), nB=texture2D(tNoise,vGW.xz/3.1), nC=texture2D(tNoise,vGW.xz/63.+.11);
      layerAt(uL1,0.,gP,dFdx(gP),dFdy(gP),nA.r,a,nn); vec3 gCol=a.rgb*uTint1; if(uL1.z<.5) gCol*=.86+.28*fract(nn.a*7.3+.2);
      vec2 tn=(nn.xy-.5)*2.*uL1.w; vec2 gNrm=vPv.zw*tn.x+vec2(-vPv.w,vPv.z)*tn.y*-1.; float gRough=nn.z, gH=a.a;
      gCol*=mix(vec3(.80,.86,.92),vec3(1.14,1.09,.98),nA.r*.6+nC.r*.4);
      float ed=min((uHalf.x+uHalf.y-abs(vPv.x)), min(vPv.y,uHalf.z-vPv.y)+uHalf.y*.6)/max(.01,uHalf.y*2.); float al=smoothstep(.38,.62,ed+(nB.r-.5)*.7+(gH-.5)*.7); diffuseColor.a*=al;
      gCol*=.72+.28*smoothstep(.4,1.4,ed);
      float gWet=uEnv[11].w; if(gWet>.01){ float pud=smoothstep(.62,.45,gH+nA.b*.5)*gWet; gCol*=mix(1.,.62,gWet*.8); gRough=mix(gRough,mix(.34,.06,pud),gWet*.85); gNrm*=1.-pud*.9; gWet=gWet*(.35+.65*pud); }
      diffuseColor.rgb*=gCol;`,
  })
  const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; mesh.renderOrder = -5 + (o.order || 0) * 0.1; mesh.name = 'path'; mesh.userData.noReflect = true; mesh.userData.surface = SURF[name]
  if (ENG && o.surface !== false) { const old = ENG.nav.surf, line = pts.filter((_, i) => i % 3 === 0 || i === pts.length - 1); ENG.nav.surf = (x, z) => distToPath(line, x, z) < w / 2 ? SURF[name] || name : old?.(x, z) || 'dirt' }
  return mesh
}

// ───────────────────────── 草与花 ─────────────────────────
function clumpGeo(blades, seed, spread, seg = 2) {
  const r = rngOf(seed), P = [], N = [], I = [], T = []
  for (let b = 0; b < blades; b++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * spread, x = Math.cos(a) * d, z = Math.sin(a) * d, f = r() * 6.283, w = 0.024 + r() * 0.02, h = 0.55 + r() * 0.45, ln = 0.12 + r() * 0.3, lx = Math.cos(a + r()) * ln, lz = Math.sin(a + r()) * ln, c = Math.cos(f) * w, s = Math.sin(f) * w, o = P.length / 3, tint = r()
    for (let k = 0; k < seg; k++) { const t = k / seg, q = t * t; P.push(x - c * (1 - t * .5) + lx * q * h, t * h, z - s * (1 - t * .5) + lz * q * h, x + c * (1 - t * .5) + lx * q * h, t * h, z + s * (1 - t * .5) + lz * q * h); N.push(lx, 1, lz, lx, 1, lz); T.push(tint, tint) }
    P.push(x + lx * h, h, z + lz * h); N.push(lx, 1, lz); T.push(tint)
    for (let k = 0; k < seg - 1; k++) { const q = o + k * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) } const q = o + (seg - 1) * 2; I.push(q, q + 1, q + 2)
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(T, 1)); g.setIndex(I); return g
}
function flowerGeo() { // 一根茎 + 5 瓣小花；aT: <0 茎, 0..1 花瓣, 2 花心
  const P = [], N = [], T = [], I = [], v = (x, y, z, t) => { P.push(x, y, z); N.push(x * 3, 1, z * 3); T.push(t); return P.length / 3 - 1 }
  I.push(v(-.01, 0, 0, -1), v(.01, 0, 0, -1), v(0, 1, 0, -1)); const c = v(0, .985, 0, 2), R = .085
  for (let k = 0; k < 5; k++) { const a = k * 1.2566, b = a + .42, d = a - .42; I.push(c, v(Math.cos(d) * R * .8, 1.0, Math.sin(d) * R * .8, .3), v(Math.cos(a) * R * 1.15, 1.03, Math.sin(a) * R * 1.15, 1), c, P.length / 3 - 1, v(Math.cos(b) * R * .8, 1.0, Math.sin(b) * R * .8, .3)) }
  const m = v(-.026, 1.03, -.026, 2); v(.026, 1.03, -.026, 2); v(0, 1.035, .032, 2); I.push(m, m + 2, m + 1)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(T, 1)); g.setIndex(I); return g
}
function grassMaterial(flower, colors, stiff) {
  const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide })
  const uni = { tNoise: { value: noiseTex() }, gA: { value: new THREE.Color(colors[0]) }, gB: { value: new THREE.Color(colors[1]) }, gC: { value: new THREE.Color(colors[2]) }, uStiff: { value: stiff } }
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uni)
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aI; attribute vec4 aS; attribute float aT; varying vec3 vGc; varying vec2 vGk; uniform sampler2D tNoise; uniform vec3 gA,gB,gC; uniform float uStiff;`)
      .replace('#include <begin_vertex>', /* glsl */`
      float ca=cos(aI.w), sa=sin(aI.w); vec3 lp=position; float hh=lp.y; lp.xz=mat2(ca,sa,-sa,ca)*lp.xz*aS.x; lp.y*=aS.y;
      vec2 root=aI.xz+lp.xz; vec2 wd=windAt(root)*uStiff; float bend=hh*hh*aS.y; vec2 dp=wd*bend*.55; float sq=1.;
      for(int i=0;i<3;i++){ vec4 q=uEnv[12+i]; vec2 d=root-q.xy; float l=length(d); float f=q.w*(1.-smoothstep(q.z*.25,q.z,l))*step(abs(aI.y-ePlayer.y),1.); dp+=d/(l+.05)*f*.34*hh*min(1.,aS.y*2.5); sq=min(sq,1.-.62*f); }
      vec3 transformed=vec3(root.x+dp.x, aI.y+lp.y*sq-dot(dp,dp)*.35, root.y+dp.y);`)
      .replace('#include <fog_vertex>', /* glsl */`#include <fog_vertex>
      float mA=texture2DLodEXT(tNoise,aI.xz/21.,0.).r, mC=texture2DLodEXT(tNoise,aI.xz/63.+.11,0.).r; vec3 mac=mix(vec3(.80,.86,.92),vec3(1.16,1.10,.98),mA*.6+mC*.4);
      ${flower ? 'vGc=aT<-.5?gA*(.6+.6*hh):aT>1.5?vec3(.85,.55,.08):aS.w>.66?mix(gC,vec3(1.),.35*aT):aS.w>.33?mix(gB,vec3(1.),.3*aT):mix(vec3(.92),vec3(1.),aT);'
        : 'vec3 cl=mix(gA,gB,smoothstep(0.,.75,hh)); cl=mix(cl,gC,smoothstep(.55,1.,hh)*(.25+.5*aT)); cl=mix(cl,gC*vec3(1.15,.98,.6),step(.86,aS.w)*hh*.6); vGc=cl*mac*(.86+.28*aS.z);'}
      vGk=vec2(hh,dot(wd,wd));`)
      .replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\ntransformedNormal=normalize((viewMatrix*vec4(normalize(normal*vec3(.6,1.,.6)),0.)).xyz);')
    s.vertexShader = s.vertexShader.replaceAll('texture2DLodEXT', 'textureLod')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGc; varying vec2 vGk; uniform sampler2D tNoise;')
      .replace('#include <map_fragment>', 'diffuseColor.rgb=vGc*mix(.66,1.12,smoothstep(0.,.6,vGk.x));')
      .replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal; float faceDirection=1.;') // 双面同法线，草不会一半黑
      // 逆光透亮：太阳低的时候草尖发光
      .replace('#include <opaque_fragment>', 'outgoingLight+=vGc*eLightCol*vGk.x*vGk.x*(1.-eLightDir.y)*.085*getShadowMaskApprox();\n#include <opaque_fragment>')
      .replace('void main() {', 'float getShadowMaskApprox(){ return 1.; }\nvoid main() {')
  }
  m.customProgramCacheKey = () => 'grass' + (flower ? 1 : 0)
  return m
}
/**
 * makeGrass({ area:{x,z,w,d}=整张地图, density=5(丛/㎡), mask(x,z)=>0..1, height=.3, vary=.5, spread=.16, blades=6, colors:[根,身,尖], stiff=1(越小越硬),
 *   flowers:{density=.25, colors:[色1,色2], height=.32}, y(height 函数), chunk=11, seed })
 * 芦苇：height 1.1~1.5, blades 5, density 1.5, colors 偏黄。画质档会自动抽稀。
 */
export function makeGrass(o = {}) {
  const map = ENG?.map, a = o.area || { x: 0, z: 0, w: map.size[0] + 8, d: map.size[1] + 8 }, hf = o.y || defHeight, r = rngOf(o.seed || 11), mask = o.mask || (() => 1), H = o.height ?? 0.3, V = o.vary ?? 0.5, ch = o.chunk || 11
  const root = new THREE.Group(); root.name = 'grass'; root.userData.noReflect = true
  const build = (geo, mat, dens, hgt, sc) => {
    const nx = Math.max(1, Math.round(a.w / ch)), nz = Math.max(1, Math.round(a.d / ch)), cw = a.w / nx, cd = a.d / nz
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const A = [], S = [], n = Math.round(cw * cd * dens), bx = a.x - a.w / 2 + i * cw, bz = a.z - a.d / 2 + j * cd; let y0 = 1e9, y1 = -1e9
      for (let k = 0; k < n; k++) {
        const x = bx + r() * cw, z = bz + r() * cd, m = mask(x, z); if (m <= 0.02 || r() > m) continue
        const y = hf(x, z), big = 0.75 + 0.5 * fbm2(x * 0.22, z * 0.22, 5, 2) * 1.4 - 0.25; y0 = Math.min(y0, y); y1 = Math.max(y1, y)
        A.push(x, y, z, r() * 6.283); S.push(sc * (0.8 + r() * 0.5), hgt * big * (1 - V / 2 + r() * V) * (0.55 + 0.45 * m), r(), r())
      }
      if (!A.length) continue
      const g = new THREE.InstancedBufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); g.setIndex(geo.index)
      g.setAttribute('aI', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(S), 4))
      const N = A.length / 4; g.instanceCount = N; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(bx + cw / 2, (y0 + y1) / 2 + hgt / 2, bz + cd / 2), Math.hypot(cw, cd) / 2 + hgt + 0.4)
      const mesh = new THREE.Mesh(g, mat); mesh.receiveShadow = true; mesh.userData.n = N; mesh.userData.noReflect = true; root.add(mesh)
    }
  }
  const C = o.colors || ['#64832f', '#94b348', '#cfd87e']
  build(clumpGeo(o.blades || 6, 3, o.spread ?? 0.16, H > 0.7 ? 3 : 2), grassMaterial(false, C, o.stiff ?? 1), o.density ?? 5, H, 1)
  const f = o.flowers; if (f) { const c = f.colors || ['#f2b8cc', '#e9d36a']; build(flowerGeo(), grassMaterial(true, [C[0], c[0], c[1] || c[0]], 0.8), f.density ?? 0.25, f.height ?? 0.34, f.size ?? 1) }
  root.userData.quality = q => root.children.forEach(m => { m.geometry.instanceCount = Math.ceil(m.userData.n * q) })
  if (ENG) root.userData.quality(ENG.Q.grass)
  return root
}

// ───────────────────────── 天空 ─────────────────────────
export const SKY_GLSL = /* glsl */`
vec3 skyBase(vec3 d){ // d 已展平：y=0 是地平线
  float e=max(d.y,0.); vec3 c=mix(eHorizon,eZenith,1.-exp(-e*8.5)); 
  float sd=max(0.,dot(d,eSunDir)); vec2 q=d.xz*eSunDir.xz; float az=max(0.,(q.x+q.y)/(length(d.xz)*length(eSunDir.xz)+1e-4));
  c+=eGlow.rgb*eGlow.w*(pow(sd,900.)*.9+pow(sd,90.)*.5+pow(sd,14.)*.2+pow(az,5.)*exp(-e*7.)*.30); return c; }
`
const FLATTEN = /* glsl */`vec3 flatten_(vec3 d){ float t=uEnv[0].z, c=cos(t), s=sin(t); return vec3(d.x, d.y*c-d.z*s, d.y*s+d.z*c); }`
/** 天空：渐变 + 日/月轮 + 星 + 高空卷云。makeSky({cirrus=1}) */
export function makeSky(o = {}) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3))
  const m = new THREE.ShaderMaterial({
    depthWrite: false, uniforms: { tNoise: { value: noiseTex() }, uCir: { value: o.cirrus ?? 1 } },
    vertexShader: '#include <common>\nvarying vec3 vD; void main(){ vec4 p=vec4(position.xy,1.,1.); gl_Position=p; vec3 v=vec3(p.x/projectionMatrix[0][0],p.y/projectionMatrix[1][1],-1.); vD=transpose(mat3(viewMatrix))*v; }',
    fragmentShader: ENV_GLSL + SKY_GLSL + FLATTEN + /* glsl */`
      varying vec3 vD; uniform sampler2D tNoise; uniform float uCir;
      void main(){ vec3 d=flatten_(normalize(vD)); if(eMirror) d.y=abs(d.y); float e=d.y; vec3 c=skyBase(d);
        // 星星：天空格子里撒点，亮的会眨
        float st=uEnv[8].w; if(st>.01&&e>0.){ vec2 q=vec2(atan(d.x,-d.z)*46.,e*50.); vec2 i=floor(q),f=fract(q)-.5; float h=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5453),k=fract(h*57.3); vec2 o=(vec2(h,k)-.5)*.7; float s=smoothstep(.10*(.35+k),.0,length(f-o))*step(.62,h); s*=.55+.45*sin(eTime*(1.+k*3.)+h*40.); c+=vec3(.85,.92,1.)*s*st*(.35+1.9*k*k)*smoothstep(.0,.07,e); 
          float mw=exp(-pow((d.x*.8+e*1.3-.52)*4.2,2.)); c+=mw*st*vec3(.10,.12,.2)*(.4+texture2D(tNoise,vec2(d.x,e)*1.7).r)*smoothstep(.02,.25,e); }
        // 日月轮
        float R=eSunDir.y>-.05?uEnv[6].w*.022:0.; if(R>0.){ float a=acos(clamp(dot(d,eSunDir),-1.,1.)); vec2 mp=(d.xy-eSunDir.xy)/R; float disc=smoothstep(R,R*.93,a); float mar=1.; if(st>.3) mar=.82+.26*smoothstep(.35,.6,texture2D(tNoise,mp*.14+.2).r); c=mix(c,mix(eGlow.rgb,vec3(1.),.65)*(st>.3?1.75*mar:14.),disc); }
        // 卷云
        float cv=uEnv[9].w; if(e>.004&&uCir>0.){ vec2 u=d.xz/(e+.12)*.11+eTime*.0011*eWind.xy; float n=texture2D(tNoise,u*vec2(.55,1.5)).r*.55+texture2D(tNoise,u*vec2(1.6,3.6)+.4).r*.3+texture2D(tNoise,u*vec2(4.,8.)).b*.15; float a=smoothstep(.68-cv*.36,1.02-cv*.3,n)*smoothstep(.01,.12,e)*.72*uCir; vec3 cc=mix(eAmb*2.2+eHorizon*.35,vec3(1.)*max(max(eHorizon.r,eHorizon.g),eHorizon.b)*1.08+eGlow.rgb*eGlow.w*.25*pow(max(0.,dot(d,eSunDir)),6.),.72); c=mix(c,cc,a*.8); }
        c=mix(eFogCol,c,smoothstep(-.012,.05+uEnv[11].z*.05,e)*.8+.2*step(.0,e));
        gl_FragColor=vec4(c,1.); }`,
  })
  const s = new THREE.Mesh(g, m); s.frustumCulled = false; s.renderOrder = 900; s.name = 'sky'; return s // 不透明队列里最后画，被挡住的天空不花钱
}

// ───────────────────────── 云 ─────────────────────────
const CLOUD_F = /* glsl */`
  uniform sampler2D tNoise; varying vec2 vP; varying vec4 vS; varying vec3 vW; varying float vDp;
  float dens(vec2 p){ // p: -1..1 x 0..1，平底积云
    vec2 q=p*vS.xy*.5+vS.z*vec2(3.1,1.7); float t=eTime*.006*(1.+eWind.z); 
    float n=texture2D(tNoise,q*.105+vec2(t,0.)).r*.6+texture2D(tNoise,q*.29+vec2(t*1.6,t*.4)).r*.27+texture2D(tNoise,q*.8-vec2(t,0.)).b*.17;
    float env=1.-pow(abs(p.x),2.2); float bump=.62+.38*sin(p.x*4.+vS.z*9.)*sin(p.x*7.3+vS.z*4.); env*=smoothstep(1.02,.12,p.y/max(.15,bump)); env*=smoothstep(-.02,.16,p.y+(n-.5)*.16); return env*1.12+n*.95-1.12; }
  void main(){ float d=dens(vP); float a=smoothstep(.0,.2,d); if(a<.01) discard;
    vec2 L=normalize(vec2(eSunDir.x*1.2+eLightDir.x*.6,.75)); float d2=dens(vP+L*vec2(.09,.13)), d3=dens(vP+L*vec2(.2,.3)); float sh=clamp(.5+(d-d2)*1.5+(d-d3)*.8,0.,1.); sh=mix(sh,1.,smoothstep(.35,.0,d)*.4); sh*=.62+.5*smoothstep(.0,.7,vP.y);
    float lum=max(eHorizon.r,max(eHorizon.g,eHorizon.b)); vec3 dark=mix(eAmb*1.5+eZenith*.22,eHorizon,.34), lite=mix(vec3(lum*1.08),eLightCol*.36+eAmb*.9,.55); vec3 c=mix(dark,lite,clamp(sh,0.,1.));
    float sd=pow(max(0.,dot(normalize(vec3(vW.x-cameraPosition.x,0.,vW.z-cameraPosition.z)),normalize(vec3(eSunDir.x,0.,eSunDir.z)))),10.); c+=eGlow.rgb*eGlow.w*sd*(.18+.5*smoothstep(.25,.0,d));
    c=mix(c,eFogCol,vS.w*(1.-.5*vP.y)); gl_FragColor=vec4(c,a*(1.-vS.w*.35)); }`
/**
 * makeClouds({ count=7, z=-1080, y=[62,120](云底高度范围), x=[-620,620], w=[160,330], h=[42,80], seed, drift=.5 })
 * 望夫云：makeClouds({list:[{x,y,z,w,h}]}) 精确摆放。距离 z 为负（北）。
 */
export function makeClouds(o = {}) {
  const r = rngOf(o.seed || 5), z = o.z ?? -1080, R = (a, d) => { const v = a ?? d; return Array.isArray(v) ? v[0] + r() * (v[1] - v[0]) : v }
  const L = o.list || Array.from({ length: o.count ?? 7 }, (_, i) => { const x = o.x || [-620, 620], n = o.count ?? 7; return { x: x[0] + (i + .2 + r() * .6) / n * (x[1] - x[0]), y: R(o.y, [62, 120]), z: z - r() * 40, w: R(o.w, [160, 330]), h: R(o.h, [42, 80]) } })
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = L.length
  L.sort((a, b) => a.z - b.z); g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(c => [c.x, c.y, c.z, c.haze ?? 0.22])), 4)); g.setAttribute('aW', new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(c => [c.w, c.h, c.seed ?? r()])), 3))
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { tNoise: { value: noiseTex() }, uDr: { value: o.drift ?? 0.5 } },
    vertexShader: `#include <common>
      attribute vec4 aP; attribute vec3 aW; varying vec2 vP; varying vec4 vS; varying vec3 vW; varying float vDp; uniform float uDr;
      void main(){ vP=position.xy; vS=vec4(aW.x/aW.y*2.,2.,aW.z,aP.w); vec3 w=aP.xyz+vec3(position.x*aW.x*.5+sin(eTime*.01*uDr+aW.z*6.)*15.*uDr,position.y*aW.y,0.); vW=w; vec4 v=viewMatrix*vec4(vistaBend(w),1.); vDp=-v.z; gl_Position=projectionMatrix*v; }`,
    fragmentShader: ENV_GLSL + CLOUD_F,
  })
  const c = new THREE.Mesh(g, m); c.frustumCulled = false; c.renderOrder = -30; c.name = 'clouds'; c.userData.list = L; return c
}

// ───────────────────────── 苍山 ─────────────────────────
/**
 * makeMountains({ layers=5, near=-300, far=-1000, width=2000, height=[14,108](最近一层/最远一层的主峰高), snow=.6(雪线高度比例，越小雪越多，<.4 近山也白头，0=无雪), belt=true(玉带云), forest='#3c5a3c', rock='#6d7a86', seed, x=0, y=0 })
 * 想要湖在前、山在后：near 要比远岸更远。整组挂一个 Group。
 */
export function makeMountains(o = {}) {
  const n = o.layers ?? 5, near = o.near ?? -300, far = o.far ?? -1000, W = o.width ?? 2000, [h0, h1] = o.height || [14, 108], seed = o.seed || 7, root = new THREE.Group(); root.name = 'mountains'
  for (let i = 0; i < n; i++) {
    const t = n > 1 ? i / (n - 1) : 1, z = lerp(near, far, Math.pow(t, 0.85)), H = lerp(h0, h1, Math.pow(t, 1.12)), dep = -z * lerp(.22, .18, t), cols = 260, rows = 16, sd = seed + i * 13, fq = lerp(3.6, 5.2, t) / -z
    // 山脊线：一串独立尖峰（十九峰）+ 细节
    const ridge = x => {
      const u = x * fq + sd * 3.7, k = Math.floor(u); let m = 0
      for (let q = -1; q < 2; q++) { const c = k + q, px = c + .5 + (noise2(c, 3, sd) - .5) * .7, ph = .5 + .5 * noise2(c, 9, sd), pw = .75 + .35 * noise2(c, 5, sd), d = Math.abs(u - px) / pw; m = Math.max(m, ph * Math.max(0, 1 - Math.pow(d, 1.12) * .82)) }
      const f = fbm2(x * fq * 5, 1.5, sd, 4) - .5, f2 = 1 - Math.abs(fbm2(x * fq * 9, 4.5, sd + 5, 3) * 2 - 1)
      return H * Math.max(.12, m * .92 + f * .3 * (.35 + m) + (f2 - .7) * .12)
    }
    const P = new Float32Array((cols + 1) * (rows + 1) * 3), A = new Float32Array((cols + 1) * (rows + 1))
    let k = 0
    for (let j = 0; j <= rows; j++) for (let c = 0; c <= cols; c++) {
      const x = (c / cols - .5) * W, v = j / rows, R = ridge(x) // v=0 山顶 → 1 山脚
      const sp = 1 - Math.abs(fbm2(x * fq * 3.2 + v * .9 * (noise2(x * fq, 7, sd) - .5) * 4, v * 1.3, sd + 3, 4) * 2 - 1) // 山脊支脉
      const y = R * Math.pow(1 - v, 1.25) * (1 - .0) + (sp - .55) * H * .34 * Math.sin(v * 3.14) * (1 - v * .3)
      P[k] = x; P[k + 1] = Math.max(-.6, y) - (j === rows ? 1.5 : 0); P[k + 2] = v * dep + (sp - .5) * dep * .25 * Math.sin(v * 3.1); A[k / 3] = sp; k += 3
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aA', new THREE.BufferAttribute(A, 1))
    // 按列连续的索引：镜头不转向，每帧只画左右看得见的那几列（竖屏只占全宽的一两成）
    const full = strideIndex(cols + 1, rows + 1, 1, 1, true), half = strideIndex(cols + 1, rows + 1, 1, 2, true), tiny = strideIndex(cols + 1, rows + 1, 2, 2, true); let cur = full
    g.setIndex(new THREE.BufferAttribute(full.index, 1)); g.computeVertexNormals()
    const snow = (o.snow ?? .6) > 0 ? clamp(t * 1.5 - .45 + Math.max(0, .5 - (o.snow ?? .6)) * 5, 0, 1) : 0 // snow<.5：近山也积雪
    const m = new THREE.ShaderMaterial({
      uniforms: { tNoise: { value: noiseTex() }, uH: { value: H }, uHaze: { value: lerp(.16, .54, Math.pow(t, .8)) }, uSnow: { value: new THREE.Vector2(snow, o.snow ?? .6) }, uT: { value: t }, cA: { value: new THREE.Color(o.forest || '#3c5a3c') }, cB: { value: new THREE.Color(o.rock || '#6d7a86') } },
      vertexShader: '#include <common>\nattribute float aA; varying vec3 vN,vW; varying float vA,vY; void main(){ vec3 transformed=position; vN=normalize(normal); vA=aA; vY=position.y;\n#include <project_vertex>\nvW=envWorld; }',
      fragmentShader: ENV_GLSL + /* glsl */`
        uniform sampler2D tNoise; uniform float uH,uHaze,uT; uniform vec2 uSnow; uniform vec3 cA,cB; varying vec3 vN,vW; varying float vA,vY;
        void main(){ float y=vY/uH; vec2 q=vec2(vW.x,vY*1.6+vW.z*.4)/uH; vec4 n1=texture2D(tNoise,q*.55), n2=texture2D(tNoise,q*2.3+.3);
          vec3 N=normalize(vN+vec3(n1.r-.5,0.,n2.r-.5)*vec3(1.3,0.,.7)); 
          vec3 c=mix(cA*(.62+.75*n2.r),cB*(.7+.5*n1.b),smoothstep(.34,.72,y+(n1.r-.5)*.5+(vA-.5)*.2)*(.35+.65*uT)); 
          float L=max(0.,dot(N,eLightDir)); float ridgeAO=.55+.6*vA; 
          vec3 lit=c*(eAmb*2.6*ridgeAO+eLightCol*(L*.42+.05));
          float sn=uSnow.x*smoothstep(uSnow.y-.12,uSnow.y+.16,y+(n1.r-.5)*.42+(n2.b-.5)*.22+(N.y-.5)*.3+(uEnv[15].w-.7)*-1.); lit=mix(lit,vec3(.93,.96,1.)*(eAmb*3.0+eLightCol*(L*.36+.10)),sn*.95);
          // 空气透视：越远越接近天空，山脚沉进雾里
          vec3 V=normalize(vW-cameraPosition); float sd=pow(max(0.,dot(normalize(V.xz),normalize(eSunDir.xz+1e-4))),6.); vec3 air=mix(mix(eHorizon,eZenith,.30+.12*(1.-uT)),eGlow.rgb,sd*.42*min(1.,eGlow.w)); 
          float hz=uHaze*(.78+uEnv[11].z*.35)*mix(1.12,.80,smoothstep(0.,1.,y)); lit=mix(lit,air,clamp(hz,0.,.94));
          float mist=exp(-max(0.,vY)/(uH*(.10+.26*uEnv[11].z)+.5)); lit=mix(lit,mix(eFogCol,air,.25),clamp(mist*(.45+.6*uEnv[11].z)*(.75+.5*n1.r),0.,.96));
          gl_FragColor=vec4(lit,1.); }`,
    })
    const mesh = new THREE.Mesh(g, m); mesh.position.set(o.x || 0, 0, z); mesh.renderOrder = 100 + i; mesh.name = 'ridge' + i; mesh.frustumCulled = false; root.add(mesh)
    const [ref] = addProxies(mesh, { refl: tiny.index }); mesh.userData.noProxy = true
    mesh.userData.quality = q => { cur = q >= 1 ? full : q > .5 ? half : tiny; if (g.index.array !== cur.index) g.setIndex(new THREE.BufferAttribute(cur.index, 1)) }
    mesh.userData.viewCull = cam => {
      const e = mesh.matrixWorld.elements, hw = halfWidthAt(cam, e[14] - dep * .15, 0) + W / cols * 2, L = k => ((cam.position.x + k * hw - e[12]) / e[0] / W + .5)
      for (const [G, S] of [[g, cur], [ref?.geometry, tiny]]) { if (!G) continue; const a = Math.max(0, Math.floor(L(-1) * S.cols)), b = Math.min(S.cols, Math.ceil(L(1) * S.cols)); G.setDrawRange(a * S.perCol, Math.max(0, b - a) * S.perCol) }
    }
    // 玉带云：中层山腰的一道横云；其余层之间是薄纱
    if (o.belt !== false && i > 0) {
      const main = i === Math.max(1, Math.round((n - 1) * .5)), bh = H * (main ? .34 : .26), by = main ? H * .42 : -H * .04
      const b = new THREE.Mesh(new THREE.PlaneGeometry(W, bh, 1, 1).translate(0, bh / 2, 0), beltMat(main, W / bh)); b.position.set(o.x || 0, by, z + dep * (main ? .8 : .62) + 12); b.renderOrder = -40 - i; b.frustumCulled = false; b.name = 'belt' + i; root.add(b)
    }
  }
  root.position.y = o.y || 0
  return root
}
function beltMat(main, asp) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { tNoise: { value: noiseTex() }, uA: { value: main ? 1.05 : .6 }, uAsp: { value: asp } },
    vertexShader: '#include <common>\nvarying vec2 vU; varying vec3 vW; void main(){ vU=uv; vec3 transformed=position;\n#include <project_vertex>\nvW=envWorld; }',
    fragmentShader: ENV_GLSL + /* glsl */`uniform sampler2D tNoise; uniform float uA,uAsp; varying vec2 vU; varying vec3 vW;
      float f(vec2 u){ vec2 q=vec2(u.x*uAsp,u.y); float t=eTime*.004; return texture2D(tNoise,q*vec2(.055,.30)+vec2(t,0.)).r*.6+texture2D(tNoise,q*vec2(.17,.7)+vec2(t*1.7,.3)).r*.28+texture2D(tNoise,q*vec2(.5,1.5)+vec2(t*2.,.0)).b*.14; }
      void main(){ float n=f(vU); float gap=texture2D(tNoise,vec2(vU.x*uAsp*.012+eTime*.0006,.3)).r; float top=.30+1.15*(gap-.36); float e=smoothstep(0.,.34,vU.y+(n-.5)*.35)*smoothstep(top+.22,top-.22,vU.y+(n-.5)*.9); float a=e*smoothstep(.20,.52,n+e*.25)*smoothstep(.30,.50,gap)*uA; 
        float n2=f(vU+vec2(0.0006,.12)); float sh=clamp(.55+(n-n2)*2.2+vU.y*.5,0.,1.); float lum=max(eHorizon.r,max(eHorizon.g,eHorizon.b)); vec3 V=normalize(vW-cameraPosition); float sd=pow(max(0.,dot(normalize(V.xz),normalize(eSunDir.xz+1e-4))),6.);
        vec3 c=mix(mix(eAmb*1.8,eHorizon,.5),mix(vec3(lum*1.05),eLightCol*.34+eAmb,.5),sh)+eGlow.rgb*eGlow.w*sd*.22; gl_FragColor=vec4(c,clamp(a*1.15,0.,.95)); }`,
  })
}

// ───────────────────────── 远岸：村落、树、田（全是实例化的小件，一两个 draw call） ─────────────────────────
/**
 * makeFarShore({ z=-200, width=640, depth=34, height=2.4, villages=7(聚落数), houses=18(每聚落), trees=460, seed, x=0, y=0 })
 * 一条矮岸 + 白墙青瓦的小房子 + 树。夜里窗户会亮。放在湖对岸或田野尽头。
 */
export function makeFarShore(o = {}) {
  const r = rngOf(o.seed || 21), z = o.z ?? -200, W = o.width ?? 640, D = o.depth ?? 34, H = o.height ?? 2.4, root = new THREE.Group(); root.name = 'farshore'
  const hy = (x, d) => H * smooth(clamp(d / (D * .6), 0, 1)) * (.6 + .8 * fbm2(x * .03, d * .05, 3, 3)) - .1
  const front = x => (fbm2(x * .018, 2, 8, 3) - .5) * 26
  const mat = () => new THREE.ShaderMaterial({
    vertexColors: true, uniforms: { tNoise: { value: noiseTex() } },
    vertexShader: `#include <common>
      attribute vec4 iP; attribute vec4 iS; varying vec3 vC,vN,vW,vL; varying float vR; 
      void main(){ vec3 p=position; vec3 n=normal; vC=color; vL=position; vR=0.;
      #ifdef INST
        float c=cos(iP.w),s=sin(iP.w); p*=iS.xyz; p.xz=mat2(c,-s,s,c)*p.xz; n.xz=mat2(c,-s,s,c)*n.xz; if(color.g>color.r*1.12&&color.g>color.b*1.12){ p.x+=windAt(iP.xz*.1).x*p.y*.03; } p+=iP.xyz; vC*=.82+.36*fract(iS.w*7.7); vR=iS.w;
      #endif
      vec3 transformed=p; vN=n;
      #include <project_vertex>
      vW=envWorld; }`,
    fragmentShader: ENV_GLSL + `varying vec3 vC,vN,vW,vL; varying float vR; uniform sampler2D tNoise;
      void main(){ vec3 N=normalize(vN); vec3 c=vC; 
        #ifndef INST
        float q=texture2D(tNoise,vW.xz*vec2(.012,.05)).r, q2=texture2D(tNoise,vW.xz*vec2(.05,.12)).r; c=mix(c,vec3(.50,.46,.16),smoothstep(.55,.7,q)*.8); c*=.75+.5*q2;
        #endif
        float wn=0.; vec3 l=c*(eAmb*2.5+eLightCol*(max(0.,dot(N,eLightDir))*.36+.03));
        #ifdef INST
        if(vC.r>.6&&vC.b>.5&&abs(N.y)<.3&&eLamp>.05){ vec2 g=vec2((vL.x+vL.z)*3.,vL.y*2.6); vec2 f=abs(fract(g)-.5); float on=step(.45,fract(sin(dot(floor(g),vec2(12.9,78.2))+vR*91.)*4375.5)); wn=on*step(max(f.x*1.2,f.y),.27)*eLamp; }
        #endif
        float dp=length(vW-cameraPosition); l=envFog(l,dp*.45,vW,vW-cameraPosition); l=mix(l,vec3(1.25,.58,.13),wn*.9); gl_FragColor=vec4(l,1.); }`,
  })
  // 岸
  const xs = [], zs = []; for (let i = 0; i <= 110; i++) xs.push((i / 110 - .5) * W); for (let i = 0; i <= 10; i++) zs.push(-D * 2.2 + D * 2.2 * i / 10)
  const g = gridGeo(xs, zs, () => 0), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const d = -P.getZ(i), x = P.getX(i); P.setY(i, d < .01 ? -.6 : hy(x, d)); P.setZ(i, P.getZ(i) + front(x)) } g.computeVertexNormals()
  const col = new Float32Array(P.count * 3), cg = new THREE.Color('#7d9a4c'); for (let i = 0; i < P.count; i++) cg.toArray(col, i * 3); g.setAttribute('color', new THREE.BufferAttribute(col, 3))
  const land = new THREE.Mesh(g, mat()); land.position.set(0, 0, 0); root.add(land)
  // 小房子：白墙 + 青瓦双坡
  const inst = (geo, list) => { if (!list.length) return; const ig = new THREE.InstancedBufferGeometry(); for (const k in geo.attributes) ig.setAttribute(k, geo.attributes[k]); ig.setIndex(geo.index); ig.setAttribute('iP', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(l => l.slice(0, 4))), 4)); ig.setAttribute('iS', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(l => l.slice(4))), 4)); ig.instanceCount = list.length; const m = mat(); m.defines = { INST: '' }; const q = new THREE.Mesh(ig, m); q.frustumCulled = false; root.add(q)
    // 一条岸几百米宽，画面里只看得见几十米：镜头挪动超过 2 米才重挑一遍
    const P = ig.attributes.iP, S = ig.attributes.iS, P0 = P.array.slice(), S0 = S.array.slice(); let key = ''
    q.userData.viewCull = cam => {
      const e = q.matrixWorld.elements, cx = cam.position.x - e[12], hw = halfWidthAt(cam, e[14] - D * 2.2) / e[0] + 6, k2 = Math.round(cx / 2) + '|' + Math.round(hw / 2); if (k2 === key) return; key = k2; let n = 0
      for (let i = 0; i < list.length; i++) if (Math.abs(P0[i * 4] - cx) < hw + 3) { for (let k = 0; k < 4; k++) { P.array[n * 4 + k] = P0[i * 4 + k]; S.array[n * 4 + k] = S0[i * 4 + k] } n++ }
      ig.instanceCount = n; P.needsUpdate = S.needsUpdate = true
    } }
  const houses = [], trees = [], nv = o.villages ?? 7
  for (let v = 0; v < nv; v++) { const cx = ((v + .5) / nv - .5) * W * .86 + (r() - .5) * W * .08, cn = Math.round((o.houses ?? 18) * (.6 + r() * .8)); for (let i = 0; i < cn; i++) { const x = cx + (r() + r() - 1) * 26, d = 1.5 + r() * D * .8; houses.push([x, hy(x, d) - .1, -d + front(x), (r() < .75 ? 0 : 1.57) + (r() - .5) * .3, 2.4 + r() * 1.6, 1.9 + r() * 1.3, 2 + r() * .8, r()]) } }
  for (let i = 0; i < (o.trees ?? 460); i++) { const x = (r() - .5) * W, d = .8 + r() * r() * D * 1.6, s = 1.1 + r() * 1.9, tall = r() < .22; trees.push([x, hy(x, d) - .1, -d + front(x), r() * 6, tall ? s * .5 : s, tall ? s * 2.3 : s * 1.15, tall ? s * .5 : s, r()]) }
  inst(houseGeo(), houses); inst(blobTree(), trees); root.position.set(o.x || 0, o.y || 0, z); return root
}
function colored(g, c) { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, a = new Float32Array(n * 3), k = new THREE.Color(c); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g }
function merge(list) { const o = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) { const L = list.reduce((s, g) => s + g.attributes[k].array.length, 0), a = new Float32Array(L); let p = 0; for (const g of list) { a.set(g.attributes[k].array, p); p += g.attributes[k].array.length } o.setAttribute(k, new THREE.BufferAttribute(a, 3)) } return o }
function houseGeo() { const roof = new THREE.CylinderGeometry(.001, .82, .5, 4, 1).rotateY(Math.PI / 4).scale(1.02, 1, 1.05).translate(0, 1.22, 0); const R = new THREE.BufferGeometry(), a = .58, b = .60, y0 = .96, y1 = 1.4; R.setAttribute('position', new THREE.Float32BufferAttribute([-a, y0, b, a, y0, b, a, y1, 0, -a, y0, b, a, y1, 0, -a, y1, 0, a, y0, -b, -a, y0, -b, -a, y1, 0, a, y0, -b, -a, y1, 0, a, y1, 0, -.5, 1, .5, -.5, y1 - .02, 0, -.5, 1, -.5, .5, 1, -.5, .5, y1 - .02, 0, .5, 1, .5], 3)); R.computeVertexNormals(); roof.dispose(); const RC = colored(R, '#4c5662'), c = RC.attributes.color; for (let i = 12; i < 18; i++) c.setXYZ(i, .8, .78, .72); return merge([colored(new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), '#e9e5da'), RC]) }
/** 远岸的树：画面里最多几十像素高，66 个三角够圆了 */
function blobTree() { return merge([colored(new THREE.SphereGeometry(.62, 7, 4).scale(1, .9, 1).translate(0, .85, 0), '#4f6f38'), colored(new THREE.SphereGeometry(.42, 5, 3).translate(.34, .62, .2), '#5f8040'), colored(new THREE.CylinderGeometry(.07, .1, .5, 3, 1, true).translate(0, .2, 0), '#5a4632')]) }

// ───────────────────────── 水 ─────────────────────────
/**
 * makeWater({ rect:{x,z,w,d}=地图范围+20, level=-.25, far=1100(向外延伸米数，0=只有 rect), height(水底高度函数), swell=1(浪高倍率), foam=1, clarity=1(越大越透),
 *   posts:[{x,z,r}](桩子/石头周围的水圈), color:{deep,shallow}(不填则随 tod), reflect=true, seg=1.2 })
 * 会自动设置 nav.waterLevel：水深超过 0.18m 的地方走不进去。浪大小跟 eng.wind.strength 走。
 */
export function makeWater(o = {}) {
  const map = ENG?.map, rc = o.rect || { x: 0, z: 0, w: (map?.size[0] || 60) + 24, d: (map?.size[1] || 40) + 24 }, level = o.level ?? -0.25, far = o.far ?? 1100, hf = o.height || defHeight, seg = o.seg || 1.2, posts = o.posts || []
  const x0 = rc.x - rc.w / 2, z0 = rc.z - rc.d / 2, g = gridGeo(axisCoords(x0, x0 + rc.w, seg, far), axisCoords(z0, z0 + rc.d, seg, far))
  // 水深图：R=深度(米) G=到桩子的距离
  const res = o.res || 3, W = Math.min(768, Math.ceil(rc.w * res)), H = Math.min(768, Math.ceil(rc.d * res)), D = new Uint16Array(W * H * 2), hfl = THREE.DataUtils.toHalfFloat
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = x0 + (i + .5) / W * rc.w, z = z0 + (j + .5) / H * rc.d; D[(j * W + i) * 2] = hfl(clamp(level - hf(x, z), -2, 8)) }
  const PD = new Float32Array(W * H).fill(3), kx = W / rc.w, kz = H / rc.d // 只算每根桩子周围 3 米
  for (const q of posts) { const r = q.r || .15, R = 3 + r, i0 = Math.max(0, Math.floor((q.x - R - x0) * kx)), i1 = Math.min(W - 1, Math.ceil((q.x + R - x0) * kx)), j0 = Math.max(0, Math.floor((q.z - R - z0) * kz)), j1 = Math.min(H - 1, Math.ceil((q.z + R - z0) * kz)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot(x0 + (i + .5) / kx - q.x, z0 + (j + .5) / kz - q.z) - r, k = j * W + i; if (d < PD[k]) PD[k] = d } }
  for (let k = 0; k < W * H; k++) D[k * 2 + 1] = hfl(PD[k])
  const T = new THREE.DataTexture(D, W, H, THREE.RGFormat, THREE.HalfFloatType); T.magFilter = T.minFilter = THREE.LinearFilter; T.needsUpdate = true
  const gw = axisCoords(x0, x0 + rc.w, seg, far).length, gh = axisCoords(z0, z0 + rc.d, seg, far).length, full = g.index, coarse = new THREE.BufferAttribute(strideIndex(gw, gh, 2, 2).index, 1)
  const own = o.color ? 1 : 0
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: true,
    uniforms: {
      tW: { value: waveTex() }, tNoise: { value: noiseTex() }, tDepth: { value: T }, tRef: { value: null }, uRefOn: { value: 0 }, uRect: { value: new THREE.Vector4(x0, z0, rc.w, rc.d) }, uP: { value: new THREE.Vector4(o.swell ?? 1, o.foam ?? 1, o.clarity ?? 1, own) },
      uCd: { value: new THREE.Color(o.color?.deep || '#14617f') }, uCs: { value: new THREE.Color(o.color?.shallow || '#58b7a6') }, uRes: { value: new THREE.Vector2(1, 1) }, uFar: { value: far > 0 ? 1 : 0 },
    },
    vertexShader: /* glsl */`#include <common>
      uniform vec4 uP; varying vec3 vW,vB; varying float vDp,vWa; 
      void main(){ vec3 transformed=position; vec2 p=position.xz; float s=uP.x*(.012+.075*eWind.z*eWind.z); vec2 d=normalize(eWind.xy+1e-3); float t=eTime;
        float w=sin(dot(p,d)*.55-t*1.1)*.5+sin(dot(p,vec2(d.y,-d.x)*.4+d)*.9-t*1.5+1.)*.3+sin(p.x*1.3+p.y*.7+t*1.9)*.2; vWa=w; transformed.y+=w*s;
        #include <project_vertex>
        vW=envWorld; vB=vistaBend(envWorld); vDp=-mvPosition.z; }`,
    fragmentShader: ENV_GLSL + SKY_GLSL + /* glsl */`
      uniform sampler2D tW,tNoise,tDepth,tRef; uniform float uRefOn,uFar; uniform vec4 uRect,uP; uniform vec3 uCd,uCs; uniform vec2 uRes; varying vec3 vW,vB; varying float vDp,vWa;
      void main(){ if(eMirror) discard; vec2 P=vW.xz; float t=eTime, wn=eWind.z; vec2 wd=normalize(eWind.xy+1e-3);
        vec2 du=(P-uRect.xy)/uRect.zw; vec2 dz=texture2D(tDepth,clamp(du,.002,.998)).rg; vec2 ed=abs(du-.5); float outk=smoothstep(.44,.5,max(ed.x,ed.y))*uFar; float dep=mix(dz.x,6.,outk), post=mix(dz.y,3.,outk);
        if(dep<-.12) discard;
        // 三层法线：大涌、中浪、碎波；远处压平防闪
        float far1=1./(1.+vDp*.012), far2=1./(1.+vDp*.035), far3=1./(1.+vDp*.09);
        vec3 a=texture2D(tW,P*.045-eDrift.xy*.020).rgb, b=texture2D(tW,P.yx*vec2(.11,-.11)+vec2(.3)-eDrift.yx*.032).rgb, c=texture2D(tW,P*.31-eDrift.xy*.075+a.xy*.05).rgb;
        vec2 n=(a.xy-.5)*.55*far1+(b.xy-.5)*.7*far2+(c.xy-.5)*.75*far3; float rg=uEnv[16].w; float amp=(.16+.95*rg)*(.45+.95*wn)*uP.x; amp=min(amp,1.5)*(.35+.65*smoothstep(0.,.7,dep)); n*=amp;
        // 桩子周围一圈圈涟漪
        if(post<1.4){ float k=sin(post*17.-t*3.2)*exp(-post*3.2); n+=k*.10*vec2(cos(P.x*3.),sin(P.y*3.)); }
        // 视线按弯曲“展平”，近处看得透、远处像镜子
        vec3 V=normalize(cameraPosition-vB); float al=clamp((uEnv[0].x-vW.z)/max(1.,uEnv[0].y),0.,uEnv[0].z); float ca=cos(al),sa=sin(al); V=vec3(V.x,V.y*ca-V.z*sa,V.y*sa+V.z*ca);
        vec3 N=normalize(vec3(n.x,1.,n.y)); float nv=clamp(dot(N,V),0.,1.); float F=.03+.97*pow(1.-nv,4.2); F=clamp(F*1.15+.05,0.,.94)*uEnv[17].w;
        vec3 R=reflect(-V,N); R.y=abs(R.y); vec3 rc=skyBase(normalize(vec3(R.x,R.y*.8,R.z)));
        if(uRefOn>.5){ vec2 su=gl_FragCoord.xy/uRes; su.x=1.-su.x; vec2 off=vec2(-n.x*.045,-abs(n.y)*.10-n.y*.03)*clamp(26./vDp,.12,1.)*1.6; vec3 rf=texture2D(tRef,clamp(su+off,.001,.999)).rgb*.7+texture2D(tRef,clamp(su+off*1.9,.001,.999)).rgb*.3; rc=mix(rc,rf,.92); }
        vec3 dC=mix(eDeep,uCd,uP.w), sC=mix(eShallow,uCs,uP.w); float cl=uP.z; float dk=1.-exp(-max(0.,dep)*1.05/cl); vec3 body=mix(sC,dC,dk);
        body*=.92+.22*(a.z-.5)+.10*vWa; float sss=smoothstep(.55,.9,a.z*.6+b.z*.4)*(1.-dk*.4); body+=sC*sss*.16;
        body*=1.-.3*uEnv[5].w*smoothstep(.45,.7,texture2D(tNoise,(P-eDrift.zw*1.6)/95.).r);
        float alpha=clamp(1.-exp(-max(0.,dep+.03)*3.0/cl),0.,1.); alpha=mix(alpha*.93,.985,dk*dk);
        // 水底焦散
        float cau=pow(max(0.,1.-abs(texture2D(tW,P*.23+t*.018).b-texture2D(tW,P*.27-t*.021+.4).b)*3.4),5.); vec3 add=eLightCol*cau*.10*exp(-dep*2.2)*smoothstep(.02,.2,dep)*(1.-ePaper);
        vec3 col=mix(body,rc,F);
        // 光路：日/月方向的碎金。高频闪点 × 宽瓣 × 随距离收束
        vec3 S=normalize(vec3(eSunDir.x,max(.03,eSunDir.y),eSunDir.z)); vec3 N2=normalize(vec3(n.x*1.5+(c.x-.5)*.35,1.,n.y*1.5+(c.y-.5)*.35)); vec3 R2=reflect(-V,N2); float sp=max(0.,dot(normalize(R2),S));
        float az=max(0.,dot(normalize(-V.xz),normalize(S.xz))); float path=pow(az,mix(60.,240.,smoothstep(10.,120.,vDp))); vec2 sq=P*vec2(3.6,5.2)*mix(1.,.2,smoothstep(20.,140.,vDp)); float tw=texture2D(tNoise,sq*.09+eDrift.xy*.03).b*texture2D(tNoise,sq*.13-eDrift.yx*.041).b; float spark=smoothstep(.34,.52,tw+(c.z-.5)*.30);
        float g=eGlow.w; add+=eGlow.rgb*g*(pow(sp,260.)*2.6+pow(sp,40.)*.22+path*(.03+spark*2.6)*smoothstep(4.,26.,vDp)); 
        // 主光在碎波上的点点反光（只在近处，跟着法线走）
        vec2 m1=texture2D(tW,P*.83-eDrift.xy*.11).xy-.5, m2=texture2D(tW,P.yx*.61+t*.03).xy-.5; vec3 N3=normalize(vec3(n.x+(m1.x+m2.x)*.55,1.,n.y+(m1.y+m2.y)*.55)); vec3 Hf=normalize(V+eLightDir);
        add+=eLightCol*pow(max(0.,dot(N3,Hf)),420.)*1.1*(1.-smoothstep(16.,46.,vDp))*(1.-ePaper)*smoothstep(.05,.5,dep);
        // 岸边泡沫：两道往上推的水线 + 薄泡
        float fn=texture2D(tNoise,P*.16+eDrift.xy*.012).r*.6+texture2D(tNoise,P*.55-eDrift.xy*.02).b*.4; float sw=.5+.5*sin(t*.85+fn*4.); float ln1=smoothstep(.10,.0,abs(dep-.05-.10*sw-(fn-.5)*.14)); float ln2=smoothstep(.09,.0,abs(dep-.30-.16*sw-(fn-.5)*.3))*.45; float foam=(ln1+ln2)*smoothstep(.30,.62,fn+.15*wn);
        foam+=smoothstep(.16,.0,post+(fn-.5)*.14)*.55; 
        float cap=smoothstep(.60,.80,a.z*.55+b.z*.45+vWa*.10+(wn-.75)*.35)*smoothstep(.45,.62,texture2D(tNoise,P*.4-eDrift.xy*.06).b+(wn-.7)*.15)*smoothstep(.45,1.,wn); foam+=cap*.85*far1;
        foam=clamp(foam*uP.y,0.,1.); vec3 fc=eAmb*2.2+eLightCol*.24; fc=mix(fc,vec3(1.)*max(eHorizon.r,max(eHorizon.g,eHorizon.b)),.35);
        col=mix(col,fc,foam*.85); alpha=max(alpha,foam*.9); alpha*=smoothstep(-.10,.03,dep+(fn-.5)*.06);
        if(ePaper>.01){ float ink=smoothstep(.05,.0,abs(fract(a.z*3.+b.z*1.5+t*.03)-.5)-.03); col=mix(col,mix(sC,dC,ink),ePaper*.8); alpha=max(alpha,ePaper*.9); }
        col+=add; col=envFog(col,vDp,vW,vW-cameraPosition); gl_FragColor=vec4(col,alpha); }`,
  })
  const w = new THREE.Mesh(g, m); w.position.y = level; w.name = 'water'; w.renderOrder = -20; w.frustumCulled = false; w.userData.noReflect = true
  w.userData.water = { level, reflect: o.reflect !== false }
  w.userData.quality = q => { g.setIndex(q < .5 ? coarse : full) } // 省电档：波浪网格减半
  w.userData.dispose = () => T.dispose()
  /** 运行时改浪高/泡沫（终章大风） */
  w.userData.set = p => { const v = m.uniforms.uP.value; if (p.swell !== undefined) v.x = p.swell; if (p.foam !== undefined) v.y = p.foam; if (p.clarity !== undefined) v.z = p.clarity; if (p.level !== undefined) { w.position.y = p.level; w.userData.water.level = p.level } }
  if (ENG) ENG.nav.waterLevel = Math.max(ENG.nav.waterLevel, level)
  return w
}
