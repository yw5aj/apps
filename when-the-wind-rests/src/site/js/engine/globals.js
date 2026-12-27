// 全局着色器环境：一个所有材质共享的 uniform 数组 uEnv[20]，外加对 three 内置 shader chunk 的两处改写。
//
// 为什么要改写内置 chunk：
// 1) “展望弯曲”（vista bend）：镜头俯角约 38°，本来永远看不到地平线。我们把主角北面几米之外的世界像
//    全景地图（Berann 画法）那样平滑地向下弯，远处就变成近乎平视：近处好操作，远处有湖有山有天。
//    弯曲只改 gl_Position；光照、阴影、碰撞、逻辑坐标全都还是平的，别人不用管。
// 2) 雾：距离雾 + 贴地薄雾 + 朝太阳方向泛暖。
//
// 自己写 ShaderMaterial 的人：顶点里用 `#include <common>` + `#include <project_vertex>` 就会自动跟着弯；
// 或者 `gl_Position = projectionMatrix * viewMatrix * vec4(vistaBend(worldPos), 1.0)`。uEnv 会自动注入。
import * as THREE from 'three'

export const ENV_SIZE = 20
export const ENV = new Float32Array(ENV_SIZE * 4)
// 各槽含义（xyzw）
export const E = {
  bend: 0,    // 起弯处 z, 弯曲半径 R, 最大角 theta, 镜像水面高度+1000（0 = 不是反射通道；阴影通道里 uEnv 全 0，所以 0 必须代表“什么都不做”）
  misc: 4,    // 基准地面 y, 时间, 灯亮度(0..1), 纸境程度(0..1)
  wind: 8,    // 风向 x, 风向 z, 风力, 阵风相位
  player: 12, // 主角 xyz, 移动速度
  light: 16,  // 主光方向（指向光源）, 强度
  lightCol: 20, // 主光颜色, 云影强度
  sun: 24,    // 天上看得见的太阳/月亮方向（已是“展平后”的天空坐标）, 圆盘大小
  glow: 28,   // 日晕/光路颜色, 强度
  zenith: 32, // 天顶色, 星星
  horizon: 36, // 地平线色, 云量
  fog: 40,    // 雾色, 密度
  fogP: 44,   // 雾起始距离, 薄雾厚度(米), 薄雾量, 地面湿度
  push: 48,   // 3 个 vec4：踩踏点 x, z, 半径, 强度
  amb: 60,    // 环境光颜色（给不走光照的着色器）, 雪线
  deep: 64,   // 深水颜色, 水面粗糙
  shallow: 68, // 浅水颜色, 反射强度
  veil: 76,   // 围着主角的一圈浓雾（云雾径）：清晰半径, 过渡宽度, 量 0..1（0=关）, 备用
  drift: 72,  // 风向积分 xz（水纹滚动用，换风向不跳）, 风力积分 xz（云影用）
}

export const ENV_GLSL = /* glsl */`
#ifndef ENV_DECL
#define ENV_DECL
uniform vec4 uEnv[${ENV_SIZE}];
#define eTime uEnv[1].y
#define eLamp uEnv[1].z
#define ePaper uEnv[1].w
#define eWind uEnv[2]
#define ePlayer uEnv[3]
#define eLightDir uEnv[4].xyz
#define eLightCol (uEnv[5].rgb*uEnv[4].w)
#define eSunDir uEnv[6].xyz
#define eGlow uEnv[7]
#define eZenith uEnv[8].rgb
#define eHorizon uEnv[9].rgb
#define eFogCol uEnv[10].rgb
#define eAmb uEnv[15].rgb
#define eDeep uEnv[16].rgb
#define eShallow uEnv[17].rgb
#define eDrift uEnv[18]
#define eMirror (uEnv[0].w>1.0)
// 远处向下弯
vec3 vistaBend(vec3 w){
  if(eMirror){ float lv=uEnv[0].w-1000.0; w.y = 2.0*lv - max(w.y,lv); }
  float th=uEnv[0].z, s=uEnv[0].x-w.z;
  if(th<=0.0||s<=0.0) return w;
  float R=uEnv[0].y, a=min(s/R,th), ext=max(0.0,s-R*th), h=w.y-uEnv[1].x;
  float sn=sin(a), cs=cos(a);
  return vec3(w.x, uEnv[1].x - R*(1.0-cs) - ext*sn + h*cs, uEnv[0].x - (R*sn+ext*cs+h*sn));
}
// 世界风场：返回 xz 位移方向*强度，约 0..1.6
vec2 windAt(vec2 p){
  float t=eTime; vec2 d=eWind.xy; float s=eWind.z;
  float g=0.55+0.45*sin(dot(p,d)*0.32 - eWind.w) + 0.28*sin(dot(p,d.yx*vec2(-1.,1.))*0.55+t*0.9) ;
  float f=0.12*sin(t*3.1+p.x*1.7+p.y*2.3);
  return d*s*(g+f) + vec2(sin(t*1.1+p.x*.9),cos(t*.9+p.y*.8))*0.05;
}
vec3 envFog(vec3 col, float depth, vec3 wpos, vec3 vdir){
  vec4 fp=uEnv[11];
  float d=max(0.0,depth-fp.x)*uEnv[10].w;
  float f=1.0-exp(-d*sqrt(d+0.0001)*0.9-d*0.35);
  float h=max(0.0,wpos.y-uEnv[1].x);
  float mist=fp.z*exp(-h/max(0.05,fp.y))*(1.0-exp(-max(0.0,depth-fp.x*0.8)*0.045));
  f=clamp(max(f,mist)+f*mist*0.3,0.0,1.0);
  vec4 vl=uEnv[19]; if(vl.z>.001){ vec2 q=wpos.xz-uEnv[3].xz; float an=atan(q.y,q.x), r=length(q)+(sin(an*5.+uEnv[1].y*.45)*.05+sin(an*9.-uEnv[1].y*.6)*.03)*(vl.x+1.); f=max(f,vl.z*smoothstep(vl.x,vl.x+vl.y,r)); }
  float sd=max(0.0,dot(normalize(vdir.xz+1e-4),normalize(eSunDir.xz+1e-4)));
  vec3 fc=mix(eFogCol,eGlow.rgb,sd*sd*sd*0.45*min(1.0,eGlow.w));
  return mix(col,fc,f);
}
#endif
`

const chunk = THREE.ShaderChunk
if (!chunk.__env) {
  chunk.__env = '1'
  chunk.common = chunk.common + ENV_GLSL
  chunk.project_vertex = chunk.project_vertex.replace(
    'gl_Position = projectionMatrix * mvPosition;',
    /* glsl */`
	vec3 envWorld = transpose( mat3( viewMatrix ) ) * ( mvPosition.xyz - viewMatrix[ 3 ].xyz );
	gl_Position = projectionMatrix * viewMatrix * vec4( vistaBend( envWorld ), 1.0 );
`)
  chunk.fog_pars_vertex = `#ifdef USE_FOG
varying float vFogDepth; varying vec3 vFogW;
#endif`
  chunk.fog_vertex = `#ifdef USE_FOG
vFogDepth = - mvPosition.z; vFogW = transpose( mat3( viewMatrix ) ) * ( mvPosition.xyz - viewMatrix[ 3 ].xyz );
#endif`
  chunk.fog_pars_fragment = `#ifdef USE_FOG
uniform vec3 fogColor; varying float vFogDepth; varying vec3 vFogW;
#endif`
  chunk.fog_fragment = `#ifdef USE_FOG
gl_FragColor.rgb = envFog( gl_FragColor.rgb, vFogDepth, vFogW, vFogW - cameraPosition );
#endif`
  // 反光补偿项在掠射角、法线退化的地方会除以零，算出一个坏点；坏点进了光晕就是一颗突然冒出来的亮星。公式先兜住，出口再拦一道
  chunk.lights_fragment_begin = chunk.lights_fragment_begin.replace('1.0 / EssMs - 1.0', '1.0 / max( EssMs, 0.2 ) - 1.0')
  chunk.opaque_fragment += `
 bvec3 envBad = isnan( gl_FragColor.rgb ); if ( envBad.x || envBad.y || envBad.z ) gl_FragColor.rgb = diffuseColor.rgb * .4;
 gl_FragColor.rgb = clamp( gl_FragColor.rgb, 0., 16. );
`
  // 角色打标：把 alpha 写成 .5，纸境后期据此保留人物的颜色（alpha 对最终画面没有别的影响）
  chunk.opaque_fragment += `\n#if defined( ENV_ACTOR ) && defined( OPAQUE )\n gl_FragColor.a = .5;\n#endif\n`
  // 精灵：中心点弯，朝向不变
  THREE.ShaderLib.sprite.vertexShader = THREE.ShaderLib.sprite.vertexShader.replace(
    'gl_Position = projectionMatrix * mvPosition;',
    `vec3 envWorld = transpose( mat3( viewMatrix ) ) * ( modelViewMatrix[ 3 ].xyz - viewMatrix[ 3 ].xyz );
	vec4 bentC = viewMatrix * vec4( vistaBend( envWorld ), 1.0 ); bentC.xy += rotatedPosition;
	gl_Position = projectionMatrix * bentC;`)

  // 内置材质：把共享数组挂到 uniforms（Float32Array 在 cloneUniforms 里按引用传递，所以全局同一份）。
  // depth/distance（阴影通道）故意不挂：阴影在平的世界里算。
  for (const k of ['basic', 'lambert', 'phong', 'standard', 'toon', 'matcap', 'points', 'dashed', 'normal', 'sprite', 'physical', 'shadow'])
    if (THREE.ShaderLib[k]) THREE.ShaderLib[k].uniforms.uEnv = { value: ENV }

  // 自定义 ShaderMaterial：编译前自动注入
  THREE.Material.prototype.onBeforeCompile = function (shader) {
    if (this.isMeshDepthMaterial || this.isMeshDistanceMaterial) return
    if (!shader.uniforms.uEnv) shader.uniforms.uEnv = { value: ENV }
    if (!this.isRawShaderMaterial && shader.vertexShader.includes('<project_vertex>') && !shader.vertexShader.includes('<common>'))
      shader.vertexShader = ENV_GLSL + shader.vertexShader
  }

  // 视锥剔除也要按弯曲后的位置判断，否则远山远岸会被错误剔除
  const F = THREE.Frustum.prototype
  const s = new THREE.Sphere()
  const org = F.intersectsSphere
  F.intersectsSphere = function (sphere) {
    if (this.__flat || ENV[2] <= 0 || ENV[0] - sphere.center.z + sphere.radius <= 0) return org.call(this, sphere)
    s.copy(sphere); bend(s.center); s.radius *= 1.15
    // 大物件（跨越弯曲区）外接球会变形，直接放行
    return sphere.radius > 25 ? true : org.call(this, s)
  }
}
/** 阴影相机的视锥不弯 */
export const flatFrustum = light => { light.shadow.getFrustum().__flat = true }

/** JS 版弯曲：就地修改 v（世界坐标 → 画面里的等效坐标） */
export function bend(v) {
  const th = ENV[2], st = ENV[0] - v.z
  if (th <= 0 || st <= 0) return v
  const R = ENV[1], b = ENV[4], a = Math.min(st / R, th), ext = Math.max(0, st - R * th), h = v.y - b
  const sn = Math.sin(a), cs = Math.cos(a)
  v.y = b - R * (1 - cs) - ext * sn + h * cs
  v.z = ENV[0] - (R * sn + ext * cs + h * sn)
  return v
}
/** 反弯曲：画面等效坐标 → 世界坐标（拾取用） */
export function unbend(v) {
  const th = ENV[2]
  if (th <= 0 || v.z >= ENV[0]) return v
  const R = ENV[1], b = ENV[4], S = ENV[0] - v.z, Y = v.y - b
  const a = Math.atan2(S, Y + R)
  let s, h
  if (a <= th) { h = Math.hypot(S, Y + R) - R; s = R * a } else {
    const sn = Math.sin(th), cs = Math.cos(th), dx = S - R * sn, dy = Y + R * (1 - cs)
    const ext = dx * cs - dy * sn; h = dx * sn + dy * cs; s = R * th + ext
  }
  v.z = ENV[0] - s; v.y = b + h
  return v
}

// ---------- 共用噪声贴图（平铺） ----------
function rngOf(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
export { rngOf }

function tileNoise(size, period, seed) { // 可平铺的梯度噪声
  const r = rngOf(seed), g = new Float32Array(period * period * 2)
  for (let i = 0; i < period * period; i++) { const a = r() * 6.2832; g[i * 2] = Math.cos(a); g[i * 2 + 1] = Math.sin(a) }
  const o = new Float32Array(size * size), fade = t => t * t * t * (t * (t * 6 - 15) + 10)
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const fx = x / size * period, fy = y / size * period, ix = fx | 0, iy = fy | 0, dx = fx - ix, dy = fy - iy
    const d = (i, j) => { const k = ((iy + j) % period * period + (ix + i) % period) * 2; return g[k] * (dx - i) + g[k + 1] * (dy - j) }
    const u = fade(dx), v = fade(dy)
    const a = d(0, 0) * (1 - u) + d(1, 0) * u, b = d(0, 1) * (1 - u) + d(1, 1) * u
    o[y * size + x] = a * (1 - v) + b * v
  }
  return o
}
function fbm(size, period, oct, seed, gain = 0.5) {
  const o = new Float32Array(size * size); let amp = 1, sum = 0
  for (let k = 0; k < oct; k++) { const n = tileNoise(size, period << k, seed + k * 17); for (let i = 0; i < o.length; i++) o[i] += n[i] * amp; sum += amp; amp *= gain }
  let mn = 1e9, mx = -1e9; for (const v of o) { if (v < mn) mn = v; if (v > mx) mx = v }
  for (let i = 0; i < o.length; i++) o[i] = (o[i] - mn) / (mx - mn)
  return o
}
function worley(size, period, seed) {
  const r = rngOf(seed), px = [], o = new Float32Array(size * size)
  for (let i = 0; i < period * period; i++) px.push([r(), r()])
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const fx = x / size * period, fy = y / size * period, ix = fx | 0, iy = fy | 0; let m = 9
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
      const c = px[((iy + j + period) % period) * period + (ix + i + period) % period]
      const dx = ix + i + c[0] - fx, dy = iy + j + c[1] - fy; m = Math.min(m, dx * dx + dy * dy)
    }
    o[y * size + x] = Math.min(1, Math.sqrt(m))
  }
  return o
}
let _noise, _waves
/** RGBA 噪声：R 低频 fbm，G worley，B 高频 fbm，A 白噪 */
export function noiseTex() {
  if (_noise) return _noise
  const n = 256, a = fbm(n, 4, 5, 3), b = worley(n, 12, 9), c = fbm(n, 16, 3, 21), r = rngOf(5), d = new Uint8Array(n * n * 4)
  for (let i = 0; i < n * n; i++) { d[i * 4] = a[i] * 255; d[i * 4 + 1] = b[i] * 255; d[i * 4 + 2] = c[i] * 255; d[i * 4 + 3] = r() * 255 }
  _noise = tex(d, n); return _noise
}
/** 水波：RG 法线，B 高度 */
export function waveTex() {
  if (_waves) return _waves
  const n = 256, h = fbm(n, 7, 4, 77, 0.45), d = new Uint8Array(n * n * 4)
  // 尖一点的浪脊
  for (let i = 0; i < h.length; i++) h[i] = 1 - Math.abs(h[i] * 2 - 1) ** 1.4
  const at = (x, y) => h[((y + n) % n) * n + (x + n) % n]
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = (y * n + x) * 4, dx = (at(x + 1, y) - at(x - 1, y)) * 5, dy = (at(x, y + 1) - at(x, y - 1)) * 5
    d[i] = Math.max(0, Math.min(255, 128 + dx * 127)); d[i + 1] = Math.max(0, Math.min(255, 128 + dy * 127)); d[i + 2] = h[y * n + x] * 255; d[i + 3] = 255
  }
  _waves = tex(d, n); return _waves
}
function tex(data, n) {
  const t = new THREE.DataTexture(data, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4
  t.needsUpdate = true; t.userData = { shared: true }
  return t
}
/** 柔光圆点贴图 */
let _dot
export function dotTex() {
  if (_dot) return _dot
  const n = 64, d = new Uint8Array(n * n * 4)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const r = Math.hypot(x - 31.5, y - 31.5) / 31.5, v = Math.max(0, 1 - r), i = (y * n + x) * 4
    d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = 255 * (v * v * 0.6 + v ** 6 * 0.4)
  }
  _dot = tex(d, n); _dot.wrapS = _dot.wrapT = THREE.ClampToEdgeWrapping; return _dot
}
export const lin = c => new THREE.Color(c) // '#rrggbb' → 线性工作空间
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v
export const lerp = (a, b, t) => a + (b - a) * t
export const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t) }
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt))
