// 场景件核心：顶点格式、共享材质、捏形体的工具 Clay、合批/实例化。
// 设计要点：
//   · 所有件共用一个不透明材质 + 一个透明材质。贴图放在一张 sampler2DArray 里，
//     每个顶点自带「图层号」，所以整张地图的静态件合批后只要 1~2 个 draw call。
//   · 夜里亮灯、随风摆动、积雪都是顶点属性 + 全局 uniform，在着色器里算，不占 CPU。
import * as THREE from 'three';
import { config, LAYERS, layerIndex, getLayerTexture, DYE_RANGE, CUT_START, PRINT_RANGE } from './textures.js';
import { signTexture, signScale } from './signs.js';

// ───────────────────────── 随机数 ─────────────────────────
export function makeRng(seed = 1) {
  let a = (seed * 2654435761) >>> 0 || 1;
  const r = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.range = (lo, hi) => lo + (hi - lo) * r();
  r.pick = (arr) => arr[Math.floor(r() * arr.length) % arr.length];
  r.sign = () => (r() < 0.5 ? -1 : 1);
  return r;
}

// ───────────────────────── 全局 uniform ─────────────────────────
export const uniforms = {
  uLayers: { value: null },
  uSigns: { value: null }, uSignK: signScale,
  uTime: { value: 0 },
  uWind: { value: new THREE.Vector3(1, 0, 0.35) }, // xz 单位方向，y 不用
  uWindS: { value: 0.35 },                          // 风力 0..1.5
  uNight: { value: 0 },                             // 0 白天 … 1 夜里（窗、灯笼、路灯亮度）
  uSnow: { value: 0 },                              // 整张图的积雪 0..1
  uBump: { value: 0.03 },
};

/** 夜灯亮度 0..1（窗户、灯笼、路灯的自发光），地图/引擎随时间段调用 */
export function setNight(v) { uniforms.uNight.value = v; }
/** 全图积雪 0..1（朝上的面变白） */
export function setSnow(v) { uniforms.uSnow.value = v; }
/** 每帧调用一次即可驱动全部随风件。wind 可为 {x,z,strength} / {dirX,dirZ,s} / [x,z,s] */
export function update(dt, t, wind) {
  uniforms.uTime.value = t;
  if (!wind) return;
  let x, z, s;
  if (Array.isArray(wind)) [x, z, s] = wind;
  else {
    x = wind.x ?? wind.dirX ?? wind.dx ?? wind.dir?.x ?? 1;
    z = wind.z ?? wind.dirZ ?? wind.dz ?? wind.dir?.z ?? wind.dir?.y ?? 0;
    s = wind.strength ?? wind.s ?? wind.power ?? Math.hypot(x, z);
  }
  const l = Math.hypot(x, z) || 1;
  uniforms.uWind.value.set(x / l, 0, z / l);
  uniforms.uWindS.value = s;
}

// ───────────────────────── 材质 ─────────────────────────
const VERT_HEAD = /* glsl */`
attribute vec4 aMisc;   // 图层+1, 夜光*32, 常亮*32, 粗糙度*255
attribute vec4 aWind;   // 摆幅/4, 抖幅/2, 相位/2π, 积雪
uniform float uTime, uWindS; uniform vec3 uWind;
flat varying float vLayer; varying vec3 vGlowR; varying vec2 vKuv; varying float vSnowA; varying vec3 vWpos; varying vec3 vWnor;
mat4 kitModel(){
  #ifdef USE_INSTANCING
    return modelMatrix * instanceMatrix;
  #else
    return modelMatrix;
  #endif
}
const vec3 KW = vec3(2.6, 1.9, 2.6);
float kitWaveArg(vec3 p){ return dot(p, KW) - uTime * (2.2 + 2.6 * uWindS) + aWind.z * 6.2832; }
vec3 kitWind(vec3 p, vec3 n){
  float bend = aWind.x * 4.0, fl = aWind.y * 2.0;
  if (bend + fl < 0.001) return p;
  mat4 M = kitModel(); mat3 M3 = mat3(M);
  vec3 wp = (M * vec4(p, 1.0)).xyz;
  float ph = aWind.z * 6.2832;
  float gust = 0.62 + 0.38 * sin(uTime * 0.8 + wp.x * 0.16 - wp.z * 0.12) * sin(uTime * 0.37 + wp.z * 0.09);
  float sway = sin(uTime * 1.6 + ph + wp.x * 0.35 + wp.z * 0.2) * (0.05 + 0.16 * uWindS) + sin(uTime * 3.7 + ph * 2.0 + wp.x) * 0.05 * uWindS;
  float side = sin(uTime * 1.13 + ph * 1.7 + wp.z * 0.4) * (0.035 + 0.07 * uWindS);
  vec3 d = uWind * (uWindS * 0.42 * gust + sway) + vec3(-uWind.z, 0.0, uWind.x) * side;
  d.y = -0.45 * dot(d.xz, d.xz);
  vec3 w = d * bend;
  // 世界位移转回局部（假定等比缩放）
  p += (transpose(M3) * w) / max(dot(M3[0], M3[0]), 1e-4);
  float a = kitWaveArg(position);
  p += n * fl * (sin(a) * 0.6 + sin(a * 1.9 + 1.3) * 0.25 + uWindS * 0.5) * (0.25 + 0.75 * min(uWindS, 1.3));
  return p;
}
`;
const FRAG_HEAD = /* glsl */`
precision highp sampler2DArray;
uniform sampler2DArray uLayers; uniform sampler2D uSigns;
uniform float uNight, uSnow, uBump, uSignK;
flat varying float vLayer; varying vec3 vGlowR; varying vec2 vKuv; varying float vSnowA; varying vec3 vWpos; varying vec3 vWnor;
const float DYE0 = ${DYE_RANGE[0]}.0, DYE1 = ${DYE_RANGE[1]}.0, CUT0 = ${CUT_START}.0, PR0 = ${PRINT_RANGE[0]}.0, PR1 = ${PRINT_RANGE[1]}.0;
vec4 kitTex(){
  vec4 a = texture(uLayers, vec3(vKuv, max(vLayer, 1.0)));
  vec4 s = texture2D(uSigns, vec2(vKuv.x, vKuv.y * uSignK));
  if (vLayer > 0.5) return a;
  if (vLayer < -0.5) return s;          // 文字图集里透明的地方镂空
  return vec4(1.0);
}
`;
const ALPHA_CUT = /* glsl */`
  if ((vLayer >= CUT0 || vLayer < -0.5) && kTex.a < 0.42) discard;
`;

let fadeSeq = 0;
function patch(mat, { depth = false } = {}) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    if (mat.userData.uFade) sh.uniforms.uFade = mat.userData.uFade;
    const fade = mat.userData.uFade ? '#define KIT_FADE\nuniform float uFade;\n' : '';
    sh.vertexShader = VERT_HEAD + sh.vertexShader
      .replace('#include <beginnormal_vertex>', /* glsl */`
        vec3 objectNormal = vec3(normal);
        { float fl = aWind.y * 2.0;
          if (fl > 0.001) {
            float a = kitWaveArg(position);
            float g = fl * (cos(a) * 0.6 + cos(a * 1.9 + 1.3) * 0.47) * (0.25 + 0.75 * min(uWindS, 1.3));
            objectNormal = normalize(objectNormal - (KW - dot(KW, objectNormal) * objectNormal) * g);
          } }`)
      .replace('#include <begin_vertex>', /* glsl */`
        vec3 transformed = kitWind(position, normal);
        vLayer = aMisc.x - 1.0; vGlowR = vec3(aMisc.y / 32.0, aMisc.z / 32.0, aMisc.w / 255.0);
        vKuv = uv; vSnowA = aWind.w;
        { mat4 KM = kitModel(); vWpos = (KM * vec4(transformed, 1.0)).xyz; vWnor = mat3(KM) * normal; }`);
    if (depth) {
      sh.fragmentShader = FRAG_HEAD + sh.fragmentShader.replace('#include <map_fragment>', `
        vec4 kTex = kitTex(); ${ALPHA_CUT}`);
      return;
    }
    sh.fragmentShader = FRAG_HEAD + fade + sh.fragmentShader
      .replace('#include <map_fragment>', /* glsl */`
        #ifdef KIT_FADE
          { float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
            if (ign >= uFade) discard; }
        #endif
        vec4 kTex = kitTex(); ${ALPHA_CUT}
        vec3 kCol = pow(vColor.rgb, vec3(2.2));   // 顶点色按 sRGB 存、这里转线性
        vec3 kBase;
        if (vLayer >= DYE0 && vLayer < DYE1) {    // 扎染：r=防染留白 g=深浅
          vec3 dye = kCol * mix(0.62, 1.45, kTex.g);
          kBase = mix(dye, vec3(0.86, 0.87, 0.84) , kTex.r * 0.94);
        } else if (vLayer >= PR0 && vLayer < PR1) { // 木刻套印：r=墨线 g=纸纹 b=第二色
          vec3 c = mix(kCol, kCol * 0.55 + vec3(0.10, 0.05, 0.02), kTex.b);
          kBase = mix(c * mix(0.8, 1.08, kTex.g), vec3(0.012, 0.010, 0.010), kTex.r);
        } else kBase = kCol * kTex.rgb;
        { // 积雪：朝上的面 + 一点世界噪声破边
          float up = vWnor.y / max(length(vWnor), 1e-6);
          float nz = sin(vWpos.x * 5.1 + sin(vWpos.z * 3.7)) * sin(vWpos.z * 4.3 + sin(vWpos.x * 2.9)) * 0.12;
          float sn = smoothstep(0.38, 0.62, up + nz) * max(uSnow, 0.0) * (vLayer >= CUT0 ? 0.75 : 1.0);
          float cov = 0.5 + 0.2 * sin(vWpos.x * 1.7 + sin(vWpos.z * 2.3)) * sin(vWpos.z * 1.9 + sin(vWpos.x * 1.3)) + 0.22 * sin(vWpos.x * 7.1 + vWpos.z * 3.0) * sin(vWpos.z * 6.3);
          float sa = smoothstep(1.0 - vSnowA * 1.45, 1.45 - vSnowA * 1.45, cov * 0.45 + 0.55 * (1.0 - kTex.r)) * step(0.01, vSnowA) * smoothstep(-0.15, 0.45, up + nz); // 0..1 = 覆盖率，边缘成片
          if (vLayer >= CUT0) { float hold = smoothstep(0.28, 0.6, kTex.r); sa *= hold * 0.9; sn *= hold; } // 叶子只在亮处挂雪
          sn = max(sn, sa);
          kBase = mix(kBase, vec3(0.86, 0.90, 0.96), sn);
        }
        diffuseColor.rgb = kBase;
        diffuseColor.a *= vColor.a;`)
      .replace('#include <color_fragment>', '')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vGlowR.z;')
      .replace('#include <normal_fragment_maps>', /* glsl */`
        if (vLayer >= CUT0) normal = dot(vNormal, vNormal) > 1e-12 ? normalize(vNormal) : vec3(0.0, 0.0, 1.0); else if (!(dot(normal, normal) > 0.0)) normal = vec3(0.0, 0.0, 1.0);   // 叶片用球面法线，正反不翻
        #ifdef KIT_BUMP
        if (vLayer > 0.5 && vLayer < DYE0) {
          vec2 dx = dFdx(vKuv), dy = dFdy(vKuv);
          float hx = texture(uLayers, vec3(vKuv + dx, vLayer)).a - kTex.a;
          float hy = texture(uLayers, vec3(vKuv + dy, vLayer)).a - kTex.a;
          vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
          vec3 R1 = cross(sy, normal), R2 = cross(normal, sx);
          float det = dot(sx, R1);
          vec3 gr = sign(det) * (hx * R1 + hy * R2) * uBump;
          vec3 nb = abs(det) * normal - gr; if (dot(nb, nb) > 1e-24 && dot(nb, nb) < 1e12) normal = normalize(nb); // 退化三角形 det=0 会出 NaN，泛光后变成亮斑
        }
        #endif`)
      .replace('#include <emissivemap_fragment>', /* glsl */`
        #ifdef ENV_DECL
          float kNight = max(uNight, eLamp);   // 引擎的「灯亮度」自动带上，地图不用管
        #else
          float kNight = uNight;
        #endif
        totalEmissiveRadiance += kBase * vec3(1.0, 0.66, 0.34) * (vGlowR.x * kNight) + kBase * vGlowR.y;`);
  };
  mat.customProgramCacheKey = () => 'kit' + (depth ? 'D' : '') + (mat.userData.uFade ? 'F' : '') + (mat.defines?.KIT_BUMP ? 'B' : '');
  return mat;
}

const MATS = {};
/** 取共享材质：'solid' 不透明（含镂空叶片）| 'glass' 半透明 | 'glow' 叠加发光 | 'depth' 阴影 */
export function material(kind = 'solid') {
  if (MATS[kind]) return MATS[kind];
  uniforms.uLayers.value ||= getLayerTexture();
  uniforms.uSigns.value ||= signTexture();
  let m;
  if (kind === 'depth') m = patch(new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }), { depth: true });
  else {
    m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 1, metalness: 0 });
    m.defines = { ...m.defines, KIT_BUMP: 1 };
    m.name = 'kit-' + kind; m.userData.shared = true; // 引擎卸图时不要销毁
    if (kind === 'glass') Object.assign(m, { transparent: true, depthWrite: false });
    if (kind === 'glow') Object.assign(m, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    patch(m);
  }
  return (MATS[kind] = m);
}
/** 画质：low 关掉凹凸采样（省 2 次贴图读取） */
export function setQuality(q) {
  for (const k in MATS) {
    const m = MATS[k];
    if (!m.isMeshStandardMaterial) continue;
    if (q === 'low') delete m.defines.KIT_BUMP; else m.defines.KIT_BUMP = 1;
    m.needsUpdate = true;
  }
}
/** 让一个件可以单独淡出（南侧遮挡物）。之后用 obj.userData.setFade(0..1)，网点式淡出不影响排序 */
export function makeFadable(obj) {
  const u = { value: 1 };
  obj.traverse((o) => {
    if (!o.isMesh) return;
    const src = o.material;
    const m = src.clone();
    m.userData = { uFade: u, id: ++fadeSeq };
    m.defines = { ...src.defines };
    o.material = patch(m);
  });
  obj.userData.setFade = (v) => { u.value = v; };
  obj.userData.fadable = true;
  return obj;
}

// ───────────────────────── 捏形体 ─────────────────────────
const _c = new THREE.Color(), _v = new THREE.Vector3(), _n = new THREE.Vector3();
const colorCache = new Map();
function srgb(c) {
  if (Array.isArray(c)) return c;
  let v = colorCache.get(c);
  if (!v) { _c.set(c); _c.convertLinearToSRGB(); v = [_c.r, _c.g, _c.b]; colorCache.set(c, v); }
  return v;
}
export const mix = (a, b, t) => { const A = srgb(a), B = srgb(b); return [0, 1, 2].map((i) => A[i] + (B[i] - A[i]) * t); };
export const shade = (a, k) => srgb(a).map((x) => Math.min(1, x * k));
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/**
 * Clay —— 往一块泥上一直加形体，最后 build() 成一个 Mesh。
 * 通用选项 o：
 *  p:[x,y,z] 位置  r:[rx,ry,rz] 旋转  s:缩放(数或数组)
 *  c:颜色  a:透明度  l:图层名  uv:每米重复次数（平铺层）| rect:[u0,v0,u1,v1]（图集层）
 *  g:夜里亮度  e:一直亮  ro:粗糙度  snow:积雪
 *  bend:随风摆（数或 (x,y,z)=>数，米）  fl:布面抖动（同上）  ph:相位 0..1
 *  sh:(x,y,z,nx,ny,nz)=>明暗倍率 或 [y0,k0,y1,k1] 上下渐变（局部坐标，代替 AO）
 *  j:手工不规则抖动（米）  m:'glass'|'glow' 放到透明层
 */
export class Clay {
  constructor(seed = 1) {
    this.rng = makeRng(seed);
    this.parts = {};           // 材质名 -> 数组们
    this.stack = [new THREE.Matrix4()];
    this.colliders = []; this.lights = []; this.platforms = [];
    this.def = {};             // 当前默认选项
  }
  _part(m) {
    return (this.parts[m] ||= { pos: [], nor: [], uv: [], col: [], misc: [], wind: [], idx: [], low: [], n: 0 });
  }
  get M() { return this.stack[this.stack.length - 1]; }
  /** 在一个局部坐标系里捏：at([x,y,z],[rx,ry,rz],scale, fn) */
  at(p, r, s, fn) {
    if (typeof r === 'number') { fn = s; s = r; r = null; } // at(p, 缩放, fn)
    else if (typeof r === 'function') { fn = r; r = null; s = 1; } else if (typeof s === 'function') { fn = s; s = 1; }
    this.stack.push(this.M.clone().multiply(xf(p, r, s)));
    fn(this); this.stack.pop();
    return this;
  }
  /** 一段时间内的默认选项 */
  with(def, fn) { const old = this.def; this.def = { ...old, ...def }; fn(this); this.def = old; return this; }

  /** 底层：写入一批顶点。V/N: 平铺数组 [x,y,z...]，U: [u,v...]，I: 索引；low: 影子和水面倒影用的精简索引（同一批顶点，不填=同 I） */
  emit(V, N, U, I, opt = {}, low = I) {
    const o = { ...this.def, ...opt };
    const P = this._part(o.m || 'solid');
    let M = this.M;
    if (o.p || o.r || o.s) M = M.clone().multiply(xf(o.p, o.r, o.s));
    const flip = M.determinant() < 0;
    const nm = new THREE.Matrix3().getNormalMatrix(M);
    const col = srgb(o.c ?? '#ffffff'), a = o.a ?? 1;
    const L = (typeof o.l === 'number' ? o.l : o.l === 'sign' ? -1 : layerIndex(o.l)) + 1;
    const g = Math.min(255, (o.g || 0) * 32), e = Math.min(255, (o.e || 0) * 32), ro = Math.round((o.ro ?? 0.92) * 255);
    const ph = (((o.ph ?? 0) % 1) + 1) % 1 * 255, snow = (o.snow || 0) * 255;
    const sh = o.sh, base = P.n, cnt = V.length / 3;
    const j = o.j || 0;
    for (let i = 0; i < cnt; i++) {
      let x = V[i * 3], y = V[i * 3 + 1], z = V[i * 3 + 2];
      const nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2];
      let k = 1;
      if (sh) k = typeof sh === 'function' ? sh(x, y, z, nx, ny, nz) : lerp(sh[1], sh[3], clamp((y - sh[0]) / (sh[2] - sh[0] || 1)));
      const cc = o.cf ? srgb(o.cf(x, y, z, nx, ny, nz)) : col;
      const bend = typeof o.bend === 'function' ? o.bend(x, y, z) : (o.bend || 0);
      const fl = typeof o.fl === 'function' ? o.fl(x, y, z) : (o.fl || 0);
      if (j) { // 按位置哈希抖动，重合点抖得一样，不裂缝
        x += j * hash3(x, y, z, 1); y += j * hash3(x, y, z, 2) * 0.6; z += j * hash3(x, y, z, 3);
      }
      _v.set(x, y, z).applyMatrix4(M); _n.set(nx, ny, nz).applyMatrix3(nm).normalize();
      P.pos.push(_v.x, _v.y, _v.z);
      P.nor.push(_n.x * 127, _n.y * 127, _n.z * 127, 0);
      if (o.rect) { const q = o.rect; P.uv.push(lerp(q[0], q[2], U[i * 2]), lerp(q[1], q[3], U[i * 2 + 1])); }
      else { const uvs = o.uv ?? 0.5, ox = o.uo || 0; P.uv.push(U[i * 2] * uvs + ox, U[i * 2 + 1] * uvs + ox * 0.37); }
      P.col.push(clamp(cc[0] * k) * 255, clamp(cc[1] * k) * 255, clamp(cc[2] * k) * 255, a * 255);
      P.misc.push(L, g, e, ro);
      P.wind.push(clamp(bend / 4) * 255, clamp(fl / 2) * 255, ph, snow);
    }
    for (let i = 0; i < I.length; i += 3)
      if (flip) P.idx.push(base + I[i], base + I[i + 2], base + I[i + 1]);
      else P.idx.push(base + I[i], base + I[i + 1], base + I[i + 2]);
    for (let i = 0; i < low.length; i++) P.low.push(base + low[i]); // 影子不分正反面，不管绕向
    P.n += cnt;
    return this;
  }

  /** 倒角盒，原点在底面中心。bev 倒角；tx/tz 顶面收分；rects:{front} 用 decal 另贴 */
  box(w, h, d, o = {}) {
    const bev = Math.min(o.bev ?? Math.min(0.03, w * 0.18, h * 0.18, d * 0.18), w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4, config.detail < 1 && !(o.bev > 0.06) ? 0 : 9);
    const X = w / 2, Z = d / 2, tx = o.tx ?? 1, tz = o.tz ?? 1;
    const V = [], N = [], U = [], I = [];
    // 六个面各 4 点（内缩 bev），倒角由相邻面的点连成
    const faces = [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]];
    const id = {}, wood = (o.l ?? this.def.l) === 'wood', long = w >= h && w >= d ? 0 : h >= d ? 1 : 2;
    for (const [ax, sg] of faces) for (const a of [-1, 1]) for (const b of [-1, 1]) {
      const s = [0, 0, 0]; s[ax] = sg; const o1 = (ax + 1) % 3, o2 = (ax + 2) % 3; s[o1] = a; s[o2] = b;
      const q = [s[0] * X, (s[1] + 1) * h / 2, s[2] * Z];
      const ins = [0, 0, 0]; ins[o1] = -a * bev; ins[o2] = -b * bev;
      let x = q[0] + ins[0], y = q[1] + ins[1], z = q[2] + ins[2];
      const ty = y / h; x *= lerp(1, tx, ty); z *= lerp(1, tz, ty);
      id[`${ax}${s.join()}`] = V.length / 3;
      V.push(x, y, z); const n = [0, 0, 0]; n[ax] = sg; N.push(...n);
      if (o.fit) U.push(ax === 0 ? 0.5 - (sg * z) / d : 0.5 + ((ax === 2 ? sg : 1) * x) / w, ax === 1 ? 0.5 - (sg * z) / d : y / h); // fit：每个面铺满一张图
      else if (wood && ax !== long) { const q3 = [x, y, z]; U.push(q3[3 - ax - long], q3[long]); } // 木纹顺着最长的方向走
      else U.push(ax === 0 ? -sg * z : x, ax === 1 ? -sg * z : y);
    }
    const g = (ax, s) => id[`${ax}${s.join()}`];
    const tri = (a, b, c) => { // 按外向自动定向
      const A = [V[a * 3], V[a * 3 + 1] - h / 2, V[a * 3 + 2]], B = [V[b * 3], V[b * 3 + 1] - h / 2, V[b * 3 + 2]], C = [V[c * 3], V[c * 3 + 1] - h / 2, V[c * 3 + 2]];
      const e1 = B.map((v, i) => v - A[i]), e2 = C.map((v, i) => v - A[i]);
      const cr = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
      const nn = [0, 1, 2].map((i) => N[a * 3 + i] + N[b * 3 + i] + N[c * 3 + i]);
      if (cr[0] * nn[0] + cr[1] * nn[1] + cr[2] * nn[2] >= 0) I.push(a, b, c); else I.push(a, c, b);
    };
    const quad = (a, b, c, d2) => { tri(a, b, c); tri(b, d2, c); };
    const skip = o.skip || '';           // 'b' 省底面，'t' 省顶面，'k' 省背面
    for (const [ax, sg] of faces) {
      if (ax === 1 && sg < 0 && skip.includes('b')) continue;
      if (ax === 1 && sg > 0 && skip.includes('t')) continue;
      if (ax === 2 && sg < 0 && skip.includes('k')) continue;
      const p = (a, b) => { const s = [0, 0, 0]; s[ax] = sg; s[(ax + 1) % 3] = a; s[(ax + 2) % 3] = b; return g(ax, s); };
      quad(p(-1, -1), p(1, -1), p(-1, 1), p(1, 1));
    }
    if (bev > 0.0011) {
      for (let ax = 0; ax < 3; ax++) { // 12 条棱
        const a1 = (ax + 1) % 3, a2 = (ax + 2) % 3;
        for (const s1 of [-1, 1]) for (const s2 of [-1, 1]) {
          const S = (t) => { const s = [0, 0, 0]; s[ax] = t; s[a1] = s1; s[a2] = s2; return s; };
          quad(g(a1, S(-1)), g(a1, S(1)), g(a2, S(-1)), g(a2, S(1)));
        }
      }
      for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) tri(g(0, [x, y, z]), g(1, [x, y, z]), g(2, [x, y, z]));
    }
    // 精简版：只用前后两个面的 8 个角连成一个闭合盒子（12 个三角，原来 44）
    const q = (x, y, z) => g(2, [x, y, z]), F = (a, b, c, d) => [a, b, c, b, d, c], low = bev > 0.0011 ? [...F(q(-1, -1, 1), q(1, -1, 1), q(-1, 1, 1), q(1, 1, 1)), ...F(q(1, -1, -1), q(-1, -1, -1), q(1, 1, -1), q(-1, 1, -1)), ...F(q(1, -1, 1), q(1, -1, -1), q(1, 1, 1), q(1, 1, -1)), ...F(q(-1, -1, -1), q(-1, -1, 1), q(-1, 1, -1), q(-1, 1, 1)), ...F(q(-1, 1, 1), q(1, 1, 1), q(-1, 1, -1), q(1, 1, -1)), ...(skip.includes('b') ? [] : F(q(-1, -1, -1), q(1, -1, -1), q(-1, -1, 1), q(1, -1, 1)))] : I;
    return this.emit(V, N, U, I, o.fit ? { ...o, rect: [0, 0, 1, 1] } : { uo: this.rng(), ...o }, low);
  }

  /** 旋转体。pts=[[r,y],...] 自下而上。seg 段数 */
  lathe(pts, seg = 12, o = {}) {
    if (config.detail < 1 && seg > 5) seg = Math.max(5, Math.ceil(seg * 0.65));
    const V = [], N = [], U = [], I = [], n = pts.length;
    // 顶点法线按邻边长度加权：长面说了算，倒角自然圆
    const nn = pts.map((_, i) => {
      let x = 0, y = 0;
      for (const k of [i - 1, i]) if (k >= 0 && k < n - 1) {
        const dr = pts[k + 1][0] - pts[k][0], dy = pts[k + 1][1] - pts[k][1];
        const area = Math.hypot(dr, dy) * (o.flatN ? 1 : Math.hypot(dr, dy)); const l = Math.hypot(dr, dy) || 1;
        x += (dy / l) * area; y += (-dr / l) * area;
      }
      const l = Math.hypot(x, y) || 1; return [x / l, y / l];
    });
    const arc = o.arc ?? Math.PI * 2, a0 = o.a0 ?? 0;
    let vlen = 0;
    for (let i = 0; i < n; i++) {
      if (i) vlen += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const rm = o.uR ?? Math.max(...pts.map((p) => p[0]));
      for (let k = 0; k <= seg; k++) {
        const a = a0 + (k / seg) * arc, s = Math.sin(a), c = Math.cos(a);
        V.push(pts[i][0] * s, pts[i][1], pts[i][0] * c); N.push(nn[i][0] * s, nn[i][1], nn[i][0] * c);
        if (o.uv01) U.push(k / seg, i / (n - 1)); else U.push((k / seg) * arc * rm, vlen);
      }
    }
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++) {
      const a = i * (seg + 1) + k, b = a + 1, c = a + seg + 1, d = c + 1;
      if (pts[i][0] > 1e-5) I.push(a, b, c);
      if (pts[i + 1][0] > 1e-5) I.push(b, d, c);
    }
    // 精简版：截面最多 6 段（细杆 4 段），小倒角的圈跳过
    const rMax = Math.max(...pts.map((p) => p[0])), K = pick(seg, rMax < 0.08 ? 4 : 6), Rg = pts.map((_, i) => i).filter((i) => i === 0 || i === n - 1 || Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) > 0.035), low = [];
    for (let i = 0; i < Rg.length - 1; i++) for (let k = 0; k < K.length - 1; k++) {
      const r0 = Rg[i] * (seg + 1), r1 = Rg[i + 1] * (seg + 1), a = r0 + K[k], b = r0 + K[k + 1], c = r1 + K[k], d = r1 + K[k + 1];
      if (pts[Rg[i]][0] > 1e-5) low.push(a, b, c); if (pts[Rg[i + 1]][0] > 1e-5) low.push(b, d, c);
    }
    return this.emit(V, N, U, I, { uo: this.rng(), ...o }, low.length < I.length ? low : I);
  }
  /** 圆台/圆柱，原点底心，带小倒角 */
  cyl(r0, r1, h, seg = 10, o = {}) {
    const b = o.bev ?? Math.min(0.02, r0 * 0.3 + 1e-3, h * 0.2);
    const pts = [];
    if (!o.open) pts.push([0, 0]);
    if (b > 0.001) pts.push([Math.max(r0 - b, 0), 0], [r0, b], [r1, h - b], [Math.max(r1 - b, 0), h]); else pts.push([r0, 0], [r1, h]);
    if (!o.open) pts.push([0, h]);
    return this.lathe(pts, seg, o);
  }
  /** 椭球团，noise 起伏；中心为原点。seg 经线数 */
  blob(rx, ry = rx, rz = rx, o = {}) {
    const seg = Math.max(5, Math.ceil((o.seg ?? 10) * (config.detail < 1 ? 0.75 : 1))), rings = o.rings ?? Math.max(4, Math.round(seg * 0.6)), nz = o.noise ?? 0;
    const sd = o.nseed ?? this.rng() * 50, y0 = o.cut ?? -1; // cut: 从 y=cut*ry 截平
    const fn = (u, v) => {
      const a = u * Math.PI * 2, th = Math.PI * (1 - v);
      let x = Math.sin(th) * Math.sin(a), y = Math.cos(th), z = Math.sin(th) * Math.cos(a);
      const k = 1 + (nz ? nz * noise3(x * 1.7 + sd, y * 1.7, z * 1.7 - sd) : 0);
      if (y < y0) { y = y0; }
      return [x * rx * k, y * ry * (y <= y0 ? 1 : k), z * rz * k];
    };
    return this.grid(fn, seg, rings, { wrapU: true, uvw: [rx * 6, ry * 3], ...o });
  }
  /** 参数面 fn(u,v)->[x,y,z]。facet 平面着色；wrapU 首尾相接；法线自动算（朝 du×dv） */
  grid(fn, nu, nv, o = {}) {
    const V = [], U = [], I = [], uw = o.uvw || [1, 1], uf = o.uvf;
    const W = nu + 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu, v = j / nv;
      V.push(...fn(o.wrapU && i === nu ? 0 : u, v));
      if (uf) U.push(...uf(u, v)); else U.push(u * uw[0], v * uw[1]);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j * W + i, b = a + 1, c = a + W, d = c + 1;
      I.push(a, b, c, b, d, c);
    }
    let low = I;
    if (nu > 5 || nv > 5) { low = []; const A = pick(nu, nu > 5 ? Math.ceil(nu / 2) : nu), B = pick(nv, nv > 5 ? Math.ceil(nv / 2) : nv); for (let j = 0; j < B.length - 1; j++) for (let i = 0; i < A.length - 1; i++) { const a = B[j] * W + A[i], b = B[j] * W + A[i + 1], c = B[j + 1] * W + A[i], d = B[j + 1] * W + A[i + 1]; low.push(a, b, c, b, d, c); } }
    return this.mesh(V, U, I, { weld: o.wrapU ? W : 0, low, ...o });
  }
  /** 任意三角网：自动法线（facet=true 则硬边） */
  mesh(V, U, I, o = {}) {
    if (o.facet) {
      const V2 = [], U2 = [], N2 = [], I2 = [];
      for (let t = 0; t < I.length; t += 3) {
        const [a, b, c] = [I[t], I[t + 1], I[t + 2]], n = triN(V, a, b, c);
        if (n[3] < 1e-9) continue;
        for (const k of [a, b, c]) { V2.push(V[k * 3], V[k * 3 + 1], V[k * 3 + 2]); U2.push(U[k * 2], U[k * 2 + 1]); N2.push(n[0] / n[3], n[1] / n[3], n[2] / n[3]); I2.push(I2.length); }
      }
      return this.emit(V2, N2, U2, I2, o);
    }
    const N = new Array(V.length).fill(0), I3 = [];
    for (let t = 0; t < I.length; t += 3) {
      const [a, b, c] = [I[t], I[t + 1], I[t + 2]], n = triN(V, a, b, c);
      if (n[3] < 1e-10) continue;
      I3.push(a, b, c);
      for (const k of [a, b, c]) { N[k * 3] += n[0]; N[k * 3 + 1] += n[1]; N[k * 3 + 2] += n[2]; }
    }
    if (o.weld) for (let s = 0; s < V.length / 3; s += o.weld) { // 接缝法线合并；极点也合
      const e = s + o.weld - 1;
      for (let k = 0; k < 3; k++) { const q = N[s * 3 + k] + N[e * 3 + k]; N[s * 3 + k] = N[e * 3 + k] = q; }
    }
    if (o.nfn) for (let i = 0; i < V.length; i += 3) { const n = o.nfn(V[i], V[i + 1], V[i + 2]); N[i] = n[0]; N[i + 1] = n[1]; N[i + 2] = n[2]; }
    for (let i = 0; i < N.length; i += 3) {
      const l = Math.hypot(N[i], N[i + 1], N[i + 2]);
      if (l < 1e-12) { const q = Math.hypot(V[i], V[i + 1], V[i + 2]) || 1; N[i] = V[i] / q; N[i + 1] = V[i + 1] / q; N[i + 2] = V[i + 2] / q; } else { N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
    }
    return this.emit(V, N, U, I3, o, o.low || I3);
  }
  /** 沿折线/曲线的管子。r: 数或 (t)=>半径 */
  tube(pts, r, seg = 6, o = {}) {
    if (config.detail < 1) seg = Math.max(3, seg - 2);
    const P = pts.map((p) => new THREE.Vector3(...p));
    let path = P;
    if (o.div) path = new THREE.CatmullRomCurve3(P, false, 'centripetal').getPoints(o.div);
    const n = path.length, V = [], U = [], N = [], I = [];
    let ref = new THREE.Vector3(0.123, 1, 0.077).normalize(), len = 0;
    const T = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      T.subVectors(path[Math.min(i + 1, n - 1)], path[Math.max(i - 1, 0)]).normalize();
      if (i === 0 && Math.abs(T.dot(ref)) > 0.9) ref.set(1, 0.1, 0.05).normalize();
      A.crossVectors(ref, T).normalize(); B.crossVectors(T, A).normalize(); ref.copy(B);
      if (i) len += path[i].distanceTo(path[i - 1]);
      const R = typeof r === 'function' ? r(i / (n - 1)) : r;
      for (let k = 0; k <= seg; k++) {
        const a = (k / seg) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
        const nx = A.x * c + B.x * s, ny = A.y * c + B.y * s, nz = A.z * c + B.z * s;
        V.push(path[i].x + nx * R, path[i].y + ny * R, path[i].z + nz * R); N.push(nx, ny, nz);
        U.push((k / seg) * R * 6.28, len);
      }
    }
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++) {
      const a = i * (seg + 1) + k, b = a + 1, c = a + seg + 1, d = c + 1; I.push(a, b, c, b, d, c);
    }
    if (o.caps !== false) for (const [ring, dir] of [[0, -1], [n - 1, 1]]) {
      const R = typeof r === 'function' ? r(ring ? 1 : 0) : r; if (R < 0.006) continue;
      const ctr = V.length / 3, t = new THREE.Vector3().subVectors(path[Math.min(ring + 1, n - 1)], path[Math.max(ring - 1, 0)]).normalize().multiplyScalar(dir);
      V.push(path[ring].x, path[ring].y, path[ring].z); N.push(t.x, t.y, t.z); U.push(0, 0);
      for (let k = 0; k <= seg; k++) { const q = ring * (seg + 1) + k; V.push(V[q * 3], V[q * 3 + 1], V[q * 3 + 2]); N.push(t.x, t.y, t.z); U.push(0, 0); }
      for (let k = 0; k < seg; k++) if (dir > 0) I.push(ctr, ctr + 1 + k, ctr + 2 + k); else I.push(ctr, ctr + 2 + k, ctr + 1 + k);
    }
    const Rm = typeof r === 'function' ? Math.max(r(0), r(.5), r(1)) : r, K = pick(seg, Rm < 0.03 ? 3 : 4), Pn = pick(n - 1, n > 6 ? Math.ceil((n - 1) / 2) : n - 1), low = [];
    for (let i = 0; i < Pn.length - 1; i++) for (let k = 0; k < K.length - 1; k++) { const a = Pn[i] * (seg + 1) + K[k], b = Pn[i] * (seg + 1) + K[k + 1], c = Pn[i + 1] * (seg + 1) + K[k], d = Pn[i + 1] * (seg + 1) + K[k + 1]; low.push(a, b, c, b, d, c); }
    return this.emit(V, N, U, I, o, low.length < I.length ? low : I);
  }
  /** 把二维轮廓（逆时针 [x,y]）挤出厚度 d，居中于 z=0；bev 倒角 */
  extrude(shape, d, o = {}) {
    const c = shape.map((p) => new THREE.Vector2(p[0], p[1]));
    if (THREE.ShapeUtils.isClockWise(c)) c.reverse();
    const n = c.length, bev = config.detail < 1 ? 0 : o.bev ?? Math.min(0.015, d * 0.3), tris = THREE.ShapeUtils.triangulateShape(c, []);
    const inset = c.map((p, i) => {
      const a = c[(i + n - 1) % n], b = c[(i + 1) % n];
      const n1 = new THREE.Vector2(p.y - a.y, a.x - p.x).normalize(), n2 = new THREE.Vector2(b.y - p.y, p.x - b.x).normalize();
      const m = n1.clone().add(n2); const l = m.length() || 1; m.divideScalar(l);
      return { n: m, q: p.clone().addScaledVector(m, -bev / Math.max(0.5, m.dot(n1))), n1, n2 };
    });
    const V = [], N = [], U = [], I = [];
    for (const sz of [1, -1]) {
      const b0 = V.length / 3;
      inset.forEach((k) => { V.push(k.q.x, k.q.y, (sz * d) / 2); N.push(0, 0, sz); U.push(k.q.x, k.q.y); });
      tris.forEach((t) => (sz > 0 ? I.push(b0 + t[0], b0 + t[1], b0 + t[2]) : I.push(b0 + t[0], b0 + t[2], b0 + t[1])));
    }
    let run = 0; const low = I.slice();
    const smoothS = o.smooth;
    for (let i = 0; i < n; i++) { // 侧壁：每边 4 点 + 前后倒角接到面上
      const k = (i + 1) % n, a = c[i], b = c[k], L = a.distanceTo(b);
      const na = smoothS ? inset[i].n : inset[i].n2, nb = smoothS ? inset[k].n : inset[i].n2;
      const s = V.length / 3, h = d / 2 - bev;
      V.push(a.x, a.y, h, b.x, b.y, h, a.x, a.y, -h, b.x, b.y, -h);
      N.push(na.x, na.y, 0, nb.x, nb.y, 0, na.x, na.y, 0, nb.x, nb.y, 0);
      U.push(run, d, run + L, d, run, 0, run + L, 0); run += L;
      I.push(s, s + 2, s + 1, s + 1, s + 2, s + 3); low.push(s, s + 2, s + 1, s + 1, s + 2, s + 3);
      if (bev > 0) { I.push(i, s, k, k, s, s + 1); I.push(n + i, n + k, s + 2, n + k, s + 3, s + 2); }
    }
    return this.emit(V, N, U, I, { uo: this.rng(), ...o }, low);
  }
  /** 贴图片：竖直平面，原点在底边中点，朝 +Z。rect 指图集区域 */
  quad(w, h, o = {}) {
    const nx = o.nx || 1, ny = o.ny || 1;
    return this.grid((u, v) => [(u - 0.5) * w, v * h, 0], nx, ny, { uvw: o.rect || o.l === 'sign' ? [1, 1] : [w, h], ...o });
  }
  /** 球面上的碎叶卡片团（树冠/花丛）。n 张，每张 size；法线取球面方向 → 毛茸茸一整团 */
  leaves(cx, cy, cz, rx, ry, rz, n, size, o = {}) {
    const R = this.rng, top = srgb(o.c2 ?? o.c ?? '#fff'), bot = srgb(o.c ?? '#fff');
    const flat = o.flat ?? 0;
    for (let i = 0; i < n; i++) {
      // 斐波那契分布 + 抖动
      const f = (i + 0.5) / n, y = 1 - 2 * f * (o.hemi ? 0.72 : 1), a = i * 2.39996 + R() * 0.7, rr = Math.sqrt(Math.max(0, 1 - y * y));
      const nx = rr * Math.sin(a), nz = rr * Math.cos(a), rad = R.range(o.in ?? 0.7, 1.06);
      const x = cx + nx * rx * rad, yy = cy + y * ry * rad, z = cz + nz * rz * rad;
      const thin = config.detail < 1, s = size * R.range(0.75, 1.25) * (thin ? 1.18 : 1); // 省电档每三片少画一片，剩下的放大一点；随机数照抽，形状不变
      // 卡片朝向：在球面法线与随机之间
      _n.set(nx + R.range(-0.7, 0.7), y * (1 - flat) + R.range(-0.4, 0.7), nz + R.range(-0.7, 0.7) + 0.25).normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), _n);
      q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), o.upright ? R.range(-0.4, 0.4) : R() * 6.28));
      const ax = new THREE.Vector3(s / 2, 0, 0).applyQuaternion(q), ay = new THREE.Vector3(0, s / 2, 0).applyQuaternion(q);
      const V = [], N = [], U = [], k = clamp(y * 0.5 + 0.5), nn = [nx, y * 0.9 + 0.25, nz], ll = Math.hypot(...nn);
      for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        V.push(x + ax.x * u + ay.x * v, yy + ax.y * u + ay.y * v, z + ax.z * u + ay.z * v);
        N.push(nn[0] / ll, nn[1] / ll, nn[2] / ll); U.push((u + 1) / 2, (v + 1) / 2);
      }
      const t = clamp(Math.pow(k, 1.2) * 0.85 + R.range(-0.12, 0.2)), dim = lerp(0.72, 1.06, k);
      const cc = [0, 1, 2].map((m) => clamp(lerp(bot[m], top[m], t) * dim));
      const alt = o.alt && R() < (o.altP ?? 0.12);
      const H = o.windH ?? 4;
      if (!thin || i % 3) this.emit(V, N, U, [0, 1, 2, 1, 3, 2], { l: o.l, rect: [0, 0, 1, 1], ...o, c: alt ? o.alt : cc, cf: null, bend: (o.bendK ?? 0.12) * clamp(yy / H, 0.15, 1.6), fl: o.fl0 ?? 0.05, ph: R() });
    }
    return this;
  }

  /** 碰撞体（局部坐标，会乘当前变换的平移与转角） */
  hit(type, x, z, a, b, rot = 0) {
    this.colliders.push(...xfCollider(this.M, [type === 'box' ? { type, x, z, w: a, d: b, rot } : { type, x, z, r: a }]));
    return this;
  }
  /** 可走台面（局部，不乘内部变换）。y→y2 沿局部 -Z→+Z 倾斜 */
  deck(x, z, w, d, y, y2, rot = 0, surface = 'wood') { this.platforms.push({ x, z, w, d, y, ...(y2 !== undefined ? { y2 } : {}), rot, surface }); return this; }
  /** 夜灯位置 */
  light(x, y, z, color = '#ffb765', intensity = 1, range = 6) {
    _v.set(x, y, z).applyMatrix4(this.M);
    this.lights.push({ x: _v.x, y: _v.y, z: _v.z, color, intensity, range });
    return this;
  }

  /** 收工：返回 Mesh（单材质）或 Group（多材质） */
  build(name = '', { cast = true, receive = true } = {}) {
    const meshes = Object.entries(this.parts).map(([m, P]) => {
      const g = toGeometry(P), mesh = new THREE.Mesh(g, material(m));
      setupMesh(mesh, m, cast, receive, P);
      return mesh;
    });
    let obj;
    if (meshes.length === 1) obj = meshes[0]; else { obj = new THREE.Group(); obj.add(...meshes); }
    obj.name = name;
    obj.userData.kit = name;
    obj.userData.colliders = this.colliders; obj.userData.lights = this.lights;
    if (this.platforms.length) obj.userData.platforms = this.platforms;
    if (meshes.some((m) => m.userData.windy)) obj.userData.update = update;
    return obj;
  }
}

function setupMesh(mesh, m, cast, receive, P) {
  mesh.userData.kitMat = m;
  mesh.castShadow = cast && m === 'solid'; mesh.receiveShadow = receive && m === 'solid';
  if (m === 'solid') mesh.customDepthMaterial = material('depth');
  else mesh.renderOrder = m === 'glow' ? 3 : 2;
  mesh.userData.windy = P ? P.wind.some((v, i) => i % 4 < 2 && v > 0.5) : false;
  if (mesh.userData.windy) { mesh.geometry.computeBoundingSphere(); mesh.geometry.boundingSphere.radius += 0.6; }
}
/** 0..n 里均匀挑 k 段的端点 */
function pick(n, k) { k = Math.min(n, k); return Array.from({ length: k + 1 }, (_, i) => Math.round(i * n / k)); }
function toGeometry(P) {
  const g = new THREE.BufferGeometry();
  const clampI8 = (a) => { const o = new Int8Array(a.length); for (let i = 0; i < a.length; i++) o[i] = Math.round(a[i]); return o; };
  const u8 = (a) => { const o = new Uint8Array(a.length); for (let i = 0; i < a.length; i++) o[i] = Math.round(a[i]); return o; };
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P.pos), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(clampI8(P.nor), 4, true));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(P.uv), 2));
  g.setAttribute('color', new THREE.BufferAttribute(u8(P.col), 4, true));
  g.setAttribute('aMisc', new THREE.BufferAttribute(u8(P.misc), 4, false));
  g.setAttribute('aWind', new THREE.BufferAttribute(u8(P.wind), 4, true));
  g.setIndex(P.n > 65535 ? new THREE.BufferAttribute(new Uint32Array(P.idx), 1) : new THREE.BufferAttribute(new Uint16Array(P.idx), 1));
  if (P.low.length < P.idx.length * 0.85) g.userData.low = P.n > 65535 ? new Uint32Array(P.low) : new Uint16Array(P.low); // 给 engine/lod.js 的替身用
  return g;
}

function xf(p, r, s) {
  const m = new THREE.Matrix4(), S = s == null ? [1, 1, 1] : typeof s === 'number' ? [s, s, s] : s;
  m.compose(new THREE.Vector3(...(p || [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r || [0, 0, 0]), 'YXZ')), new THREE.Vector3(...S));
  return m;
}
function triN(V, a, b, c) {
  const ax = V[b * 3] - V[a * 3], ay = V[b * 3 + 1] - V[a * 3 + 1], az = V[b * 3 + 2] - V[a * 3 + 2];
  const bx = V[c * 3] - V[a * 3], by = V[c * 3 + 1] - V[a * 3 + 1], bz = V[c * 3 + 2] - V[a * 3 + 2];
  const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; return [x, y, z, Math.hypot(x, y, z)];
}
function hash3(x, y, z, k) {
  const s = Math.sin(Math.round(x * 200) * 12.9898 + Math.round(y * 200) * 78.233 + Math.round(z * 200) * 37.719 + k * 11.13) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
}
/** 平滑三维噪声 -1..1 */
export function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf_ = x - xi, yf = y - yi, zf = z - zi;
  const h = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
  const f = (t) => t * t * (3 - 2 * t), u = f(xf_), v = f(yf), w = f(zf);
  const L = lerp;
  return L(L(L(h(xi, yi, zi), h(xi + 1, yi, zi), u), L(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), u), v),
    L(L(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), u), L(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), u), v), w);
}

// ───────────────────────── 合批与实例化 ─────────────────────────
function xfCollider(M, list) {
  const e = M.elements, rot = Math.atan2(-e[2], e[0]), s = Math.hypot(e[0], e[1], e[2]);
  return list.map((c) => {
    const x = e[0] * c.x + e[8] * c.z + e[12], z = e[2] * c.x + e[10] * c.z + e[14];
    return c.type === 'box' ? { type: 'box', x, z, w: c.w * s, d: c.d * s, rot: (c.rot || 0) + rot } : { type: 'circle', x, z, r: c.r * s };
  });
}
function xfPlatform(M, list) {
  const e = M.elements, rot = Math.atan2(-e[2], e[0]), s = Math.hypot(e[0], e[1], e[2]);
  return list.map((p) => ({ ...p, x: e[0] * p.x + e[8] * p.z + e[12], z: e[2] * p.x + e[10] * p.z + e[14], w: p.w * s, d: p.d * s, rot: (p.rot || 0) + rot, y: p.y * s + e[13], ...(p.y2 !== undefined ? { y2: p.y2 * s + e[13] } : {}) }));
}
/** 可走的台面（码头、桥、石阶、台基）登记进引擎导航：ctx.add(...) 之后调用一次 */
export function addPlatforms(ctx, obj) { obj.updateMatrix(); for (const p of xfPlatform(obj.matrix, obj.userData.platforms || [])) ctx.platform(p); return obj; }
/** 取一个（已摆好位置的）件在父坐标系里的碰撞体。rot 与 three 的 rotation.y 同向 */
export function collidersOf(obj) { obj.updateMatrix(); return xfCollider(obj.matrix, obj.userData.colliders || []); }

function concatGeometry(list) { // [{g, M}] 同一材质
  let nv = 0, ni = 0, nl = 0;
  for (const { g } of list) { nv += g.attributes.position.count; ni += g.index.count; nl += g.userData.low?.length ?? g.index.count; }
  const out = { position: new Float32Array(nv * 3), normal: new Int8Array(nv * 4), uv: new Float32Array(nv * 2), color: new Uint8Array(nv * 4), aMisc: new Uint8Array(nv * 4), aWind: new Uint8Array(nv * 4) };
  const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  const low = nv > 65535 ? new Uint32Array(nl) : new Uint16Array(nl);
  let v = 0, i = 0, w = 0; const nm = new THREE.Matrix3();
  for (const { g, M } of list) {
    const A = g.attributes, n = A.position.count, P = A.position.array, Nn = A.normal.array;
    nm.getNormalMatrix(M);
    for (let k = 0; k < n; k++) {
      _v.set(P[k * 3], P[k * 3 + 1], P[k * 3 + 2]).applyMatrix4(M); out.position.set([_v.x, _v.y, _v.z], (v + k) * 3);
      _n.set(Nn[k * 4], Nn[k * 4 + 1], Nn[k * 4 + 2]).applyMatrix3(nm).normalize();
      const q = (v + k) * 4; out.normal[q] = _n.x * 127; out.normal[q + 1] = _n.y * 127; out.normal[q + 2] = _n.z * 127;
    }
    out.uv.set(A.uv.array, v * 2); out.color.set(A.color.array, v * 4); out.aMisc.set(A.aMisc.array, v * 4); out.aWind.set(A.aWind.array, v * 4);
    const I = g.index.array, flip = M.determinant() < 0;
    for (let k = 0; k < I.length; k += 3) { idx[i + k] = I[k] + v; idx[i + k + 1] = I[k + (flip ? 2 : 1)] + v; idx[i + k + 2] = I[k + (flip ? 1 : 2)] + v; }
    { const Lw = g.userData.low || I; for (let k = 0; k < Lw.length; k++) low[w + k] = Lw[k] + v; w += Lw.length; }
    v += n; i += I.length;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(out.position, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(out.normal, 4, true));
  g.setAttribute('uv', new THREE.BufferAttribute(out.uv, 2));
  g.setAttribute('color', new THREE.BufferAttribute(out.color, 4, true));
  g.setAttribute('aMisc', new THREE.BufferAttribute(out.aMisc, 4, false));
  g.setAttribute('aWind', new THREE.BufferAttribute(out.aWind, 4, true));
  g.setIndex(new THREE.BufferAttribute(idx, 1)); if (nl < ni * 0.85) g.userData.low = low;
  return g;
}

/**
 * 合批：把摆好位置的件合成很少的几个 Mesh。返回 Group，自带合并后的 colliders / lights / update。
 * opts.chunk 分块边长（米，默认 24，便于视锥剔除）；会动的零件（userData.moving）和 fadable 的件原样保留。
 */
export function mergeStatic(objs, { chunk = 24, name = 'merged' } = {}) {
  const buckets = {}, out = new THREE.Group(), colliders = [], lights = [], platforms = [], updates = [];
  const box = new THREE.Vector3();
  for (const o of objs) {
    if (!o) continue;
    o.updateMatrix(); o.updateMatrixWorld(true);
    const inv = o.parent ? o.parent.matrixWorld.clone().invert() : new THREE.Matrix4();
    if (o.userData.colliders) colliders.push(...xfCollider(o.matrix, o.userData.colliders));
    if (o.userData.platforms) platforms.push(...xfPlatform(o.matrix, o.userData.platforms));
    for (const l of o.userData.lights || []) { _v.set(l.x, l.y, l.z).applyMatrix4(o.matrix); lights.push({ ...l, x: _v.x, y: _v.y, z: _v.z }); }
    if (o.userData.update && o.userData.update !== update) updates.push(o.userData.update);
    if (o.userData.fadable) { out.add(o); continue; }
    const keep = [];
    const walk = (n) => {
      if (n !== o && n.userData.moving) { keep.push(n); return; }
      if (n.isInstancedMesh || (n.isMesh && !n.userData.kitMat) || n.isSprite || n.isPoints) { keep.push(n); return; }
      if (n.isMesh) {
        const M = inv.clone().multiply(n.matrixWorld);
        box.setFromMatrixPosition(o.matrix);
        const key = `${n.userData.kitMat}|${Math.floor(box.x / chunk)}|${Math.floor(box.z / chunk)}|${n.castShadow ? 1 : 0}`;
        (buckets[key] ||= []).push({ g: n.geometry, M, windy: n.userData.windy, cast: n.castShadow });
      }
      n.children.forEach(walk);
    };
    walk(o);
    for (const n of keep) { // 套一层壳留住父级变换：件自己的 update 会直接改 n 的局部位置
      const g = new THREE.Group(); inv.clone().multiply(n.parent ? n.parent.matrixWorld : _I).decompose(g.position, g.quaternion, g.scale); g.name = n.name + '@'; g.add(n); out.add(g);
    }
    o.removeFromParent();
  }
  for (const key in buckets) {
    const list = buckets[key], m = key.split('|')[0], mesh = new THREE.Mesh(concatGeometry(list), material(m));
    setupMesh(mesh, m, list[0].cast, true, null);
    mesh.userData.windy = list.some((q) => q.windy);
    mesh.geometry.computeBoundingSphere(); if (mesh.userData.windy) mesh.geometry.boundingSphere.radius += 0.8;
    mesh.matrixAutoUpdate = false; mesh.name = `${name}:${key}`;
    out.add(mesh);
  }
  out.name = name;
  Object.assign(out.userData, { colliders, lights, platforms, update: (dt, t, w) => { update(dt, t, w); for (const f of updates) f(dt, t, w); } });
  return out;
}

/**
 * 实例化植被/重复件。fn: 工厂函数（或已建好的件）；transforms: [{x,y,z,rot,s,tint}]
 * opts.variants 造几个不同 seed 的原型轮流用；opts.args 传给 fn 的参数。
 */
export function instanced(fn, transforms, { variants = 1, args = {}, cast = true, name } = {}) {
  const out = new THREE.Group(), colliders = [], lights = [];
  variants = Math.max(1, Math.min(variants, transforms.length));
  for (let v = 0; v < variants; v++) {
    const proto = typeof fn === 'function' ? fn({ seed: 11 + v * 7, ...args }) : fn;
    proto.updateMatrixWorld(true);
    const T = transforms.filter((_, i) => i % variants === v), mats = [];
    for (const t of T) {
      const s = t.s ?? 1, m = xf([t.x || 0, t.y || 0, t.z || 0], [t.rx || 0, t.rot || 0, t.rz || 0], s);
      mats.push(m); colliders.push(...xfCollider(m, proto.userData.colliders || []));
      for (const l of proto.userData.lights || []) { _v.set(l.x, l.y, l.z).applyMatrix4(m); lights.push({ ...l, x: _v.x, y: _v.y, z: _v.z }); }
    }
    proto.traverse((n) => {
      if (!n.isMesh) return;
      const im = new THREE.InstancedMesh(n.geometry, n.material, T.length);
      mats.forEach((m, i) => im.setMatrixAt(i, _m.multiplyMatrices(m, n.matrixWorld)));
      if (T.some((t) => t.tint)) T.forEach((t, i) => im.setColorAt(i, _c.set(t.tint || '#fff').convertLinearToSRGB()));
      im.castShadow = cast && n.castShadow; im.receiveShadow = n.receiveShadow; im.customDepthMaterial = n.customDepthMaterial; im.renderOrder = n.renderOrder;
      im.computeBoundingSphere(); im.boundingSphere.radius += 0.8; im.userData.cull = true; // 摆好不动：引擎逐棵剔除
      out.add(im);
    });
  }
  out.name = name || 'instanced';
  Object.assign(out.userData, { colliders, lights, update });
  return out;
}
const _m = new THREE.Matrix4(), _I = new THREE.Matrix4();

/** 三角形数 / draw call 统计 */
export function stats(obj) {
  let tris = 0, calls = 0;
  obj.traverse((o) => { if (o.isMesh) { calls++; tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); } });
  return { tris: Math.round(tris), calls };
}
/** 给一个组合件（多个子件）汇总 userData */
export function assemble(name, children) {
  const g = new THREE.Group(), ups = []; g.name = name; g.userData.kit = name;
  g.userData.colliders = []; g.userData.lights = [];
  for (const c of children) {
    if (!c) continue; g.add(c); c.updateMatrix();
    g.userData.colliders.push(...xfCollider(c.matrix, c.userData.colliders || []));
    for (const l of c.userData.lights || []) { _v.set(l.x, l.y, l.z).applyMatrix4(c.matrix); g.userData.lights.push({ ...l, x: _v.x, y: _v.y, z: _v.z }); }
    if (c.userData.update) ups.push(c.userData.update);
  }
  if (ups.length) { const u = [...new Set(ups)]; g.userData.update = (dt, t, w) => u.forEach((f) => f(dt, t, w)); }
  return g;
}
/** 摆放助手：place(obj,x,z,rotY=0,y=0,s=1) */
export function place(obj, x, z, rot = 0, y = 0, s = 1) { obj.position.set(x, y, z); obj.rotation.y = rot; obj.scale.setScalar(s); return obj; }
export { THREE, LAYERS };
