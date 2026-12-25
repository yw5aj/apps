// Trees and shrubs: painted leaf atlas, card-based crowns with puffed normals, wind + translucency shader, impostors.
import * as THREE from 'three';
import { Geo } from './props_geo.js';
import { makeRng } from '../core/util.js';

const A = 1024;                                                                  // logical atlas size
const T = {                                                                      // tiles x,y,w,h
  banyan: [0, 0, 320, 320], camphor: [320, 0, 320, 320], feather: [640, 0, 384, 320], flower: [0, 320, 256, 256], bougain: [256, 320, 256, 256], hedge: [512, 320, 256, 256], strap: [768, 320, 256, 256],
  frond: [0, 576, 1024, 192], bark: [0, 768, 256, 256], palmbark: [256, 768, 128, 256], roots: [384, 768, 256, 256], broad: [640, 768, 192, 256], tuft: [832, 768, 192, 256],
};
const uv = (k, pad = 3) => { const [x, y, w, h] = T[k]; return [(x + pad) / A, (y + pad) / A, (x + w - pad) / A, (y + h - pad) / A]; };

function leaf(c, x, y, L, W, a, h, s, l, rng) {
  c.save(); c.translate(x, y); c.rotate(a); const j = (rng() - 0.5) * 10;
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L * 0.4, -W, L, 0); c.quadraticCurveTo(L * 0.4, W, 0, 0); c.fillStyle = `hsl(${h + j},${s}%,${l}%)`; c.fill();
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L * 0.4, -W, L, 0); c.closePath(); c.fillStyle = `hsla(${h - 8 + j},${s + 6}%,${l + 9}%,.75)`; c.fill();
  c.strokeStyle = `hsla(${h - 14},${s - 6}%,${l + 20}%,.55)`; c.lineWidth = Math.max(0.5, W * 0.09); c.beginPath(); c.moveTo(0, 0); c.lineTo(L * 0.95, 0); c.stroke(); c.restore();
}
/** A spray of leaves: dark layer first, lit leaves last, thinning out towards the tile edge. */
function spray(c, k, n, L, W, hsl, rng, { fill = 0.86, droop = 0 } = {}) {
  const [x0, y0, w, h] = T[k]; c.save(); c.beginPath(); c.rect(x0 + 2, y0 + 2, w - 4, h - 4); c.clip(); const cx = x0 + w / 2, cy = y0 + h / 2, R = Math.min(w, h) / 2 * fill;
  c.strokeStyle = '#4a3a26'; c.lineWidth = 2.4; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + rng(); c.beginPath(); c.moveTo(cx, cy); c.quadraticCurveTo(cx + Math.cos(a) * R * 0.5, cy + Math.sin(a) * R * 0.4, cx + Math.cos(a + 0.3) * R * 0.85, cy + Math.sin(a + 0.3) * R * 0.85); c.stroke(); }
  // leaves sit along twigs, so there is air between the sprays
  const tw = 13; for (let i = 0; i < n; i++) {
    const t = i / n, k2 = (rng() * tw) | 0, b0 = k2 / tw * 6.283 + Math.sin(k2 * 7.1) * 0.22, u = 0.12 + 0.88 * Math.sqrt(rng()), rr = u * (R - L * 0.55) * (0.74 + 0.26 * Math.abs(Math.sin(k2 * 2.3 + 1))), a = b0 + 0.35 * u, side = rng() < 0.5 ? -1 : 1, x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
    leaf(c, x, y, L * rng.range(0.7, 1.15), W * rng.range(0.8, 1.15), a + side * rng.range(0.15, 1.15) + droop * Math.cos(a), hsl[0], hsl[1], hsl[2] * (0.55 + 0.6 * t) + rng() * 5, rng);
  }
  c.restore();
}
function frondStrip(c, rng) {                                                      // base at left, tip right; leaflets sweep forward
  const [x0, y0, w, h] = T.frond, cy = y0 + h / 2; c.save(); c.beginPath(); c.rect(x0 + 2, y0 + 2, w - 4, h - 4); c.clip();
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 62; i++) {
    const t = (i + pass * 0.5) / 62, x = x0 + 26 + t * (w - 90), len = (h / 2 + 34) * Math.sin(Math.min(1, t * 5 + 0.3) * 1.57) * (1 - 0.55 * t ** 2.2);
    for (const s of [-1, 1]) { const a = s * (1.12 - 0.62 * t + (rng() - 0.5) * 0.2), l = (pass ? 33 : 22) + rng() * 9; leaf(c, x, cy, len * rng.range(0.85, 1), 5.4, a, 88, 44, l, rng); }
  }
  const g = c.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, '#9aa35a'); g.addColorStop(1, '#6f8a3a'); c.strokeStyle = g; c.lineWidth = 7; c.beginPath(); c.moveTo(x0 + 2, cy); c.lineTo(x0 + w * 0.6, cy); c.stroke(); c.lineWidth = 3; c.lineTo(x0 + w - 20, cy); c.stroke(); c.restore();
}
function paint(c) {
  const r = makeRng(77);
  spray(c, 'banyan', 330, 33, 9.5, [98, 40, 31], r); spray(c, 'camphor', 400, 27, 7.6, [86, 46, 36], r);
  { const [x0, y0, w, h] = T.feather, cx = x0 + w / 2, cy = y0 + h / 2; for (let i = 0; i < 46; i++) { const a = r() * 6.283, rr = Math.sqrt(r()) * 95, L = r.range(64, 98), bx = cx + Math.cos(a) * rr * 1.1, by = cy + Math.sin(a) * rr * 0.8, l = 23 + i / 46 * 20, d = a + (r() - 0.5); for (let k = 0; k < 17; k++) { const t = k / 17, px = bx + Math.cos(d) * L * (t - 0.3), py = by + Math.sin(d) * L * (t - 0.3); if (px < x0 + 14 || px > x0 + w - 14 || py < y0 + 14 || py > y0 + h - 14) continue; for (const s of [-1, 1]) leaf(c, px, py, 17 * Math.sin((t * 0.8 + 0.2) * 2.9) + 3, 3.1, d + s * 1.15, 92, 48, l + r() * 5, r); } } }
  { const [x0, y0, w, h] = T.flower, cx = x0 + w / 2, cy = y0 + h / 2; for (let i = 0; i < 40; i++) { const a = r() * 6.283, rr = Math.sqrt(r()) * 98; leaf(c, cx + Math.cos(a) * rr * 0.9, cy + Math.sin(a) * rr * 0.9, 22, 5, a, 92, 44, 26, r); }
    for (let i = 0; i < 115; i++) { const a = r() * 6.283, rr = Math.sqrt(r()) * 98, x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr, l = 36 + i / 115 * 16; for (let p = 0; p < 5; p++) { const b = p * 1.257 + a; c.fillStyle = `hsl(${p === 0 ? 24 : 6 + r() * 9},88%,${l + (p === 0 ? 14 : 0)}%)`; c.beginPath(); c.ellipse(x + Math.cos(b) * 7, y + Math.sin(b) * 7, 7.4, 4.2, b, 0, 7); c.fill(); } c.fillStyle = '#ffd98a'; c.fillRect(x - 1.5, y - 1.5, 3, 3); } }
  { const [x0, y0, w, h] = T.bougain, cx = x0 + w / 2, cy = y0 + h / 2; for (let i = 0; i < 120; i++) { const a = r() * 6.283, rr = Math.sqrt(r()) * 104; leaf(c, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 20, 6.5, a + r(), 96, 42, 20 + i / 9, r); }
    for (let i = 0; i < 190; i++) { const a = r() * 6.283, rr = Math.sqrt(r()) * 110, x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr, l = 34 + i / 190 * 22, q = r() * 6; for (let p = 0; p < 3; p++) leaf(c, x, y, 12, 6.6, q + p * 2.09, 322, 76, l, r); c.fillStyle = '#fff3d8'; c.fillRect(x - 1, y - 1, 2.4, 2.4); } }
  { const [x0, y0, w, h] = T.hedge; c.save(); c.beginPath(); c.rect(x0 + 2, y0 + 2, w - 4, h - 4); c.clip(); c.fillStyle = '#1e2f12'; c.fillRect(x0, y0 + 14, w, h); for (let i = 0; i < 850; i++) leaf(c, x0 + r() * w, y0 + 8 + r() * (h - 8), 17, 5.4, r() * 6.28, 90, 46, 16 + i / 850 * 22 + r() * 5, r); c.restore(); }
  { const [x0, y0, w, h] = T.strap; c.save(); c.beginPath(); c.rect(x0 + 2, y0 + 2, w - 4, h - 4); c.clip(); const bx = x0 + w / 2, by = y0 + h - 4; for (let i = 0; i < 46; i++) { const a = (r() - 0.5) * 2.5, L = r.range(130, 225) * (1 - Math.abs(a) * 0.2), l = 22 + i / 46 * 22, ex = bx + Math.sin(a) * L, ey = by - Math.cos(a) * L * 0.95, mx = bx + Math.sin(a) * L * 0.35, my = by - L * 0.72; c.lineCap = 'round'; for (const [ww, dl] of [[11, 0], [4, 12]]) { c.strokeStyle = `hsl(${84 + r() * 12},46%,${l + dl}%)`; for (let s = 0; s < 14; s++) { const f = (u) => [(1 - u) ** 2 * bx + 2 * u * (1 - u) * mx + u * u * ex, (1 - u) ** 2 * by + 2 * u * (1 - u) * my + u * u * ey]; c.lineWidth = ww * (1 - (s / 14) ** 2.2) + 0.6; const p = f(s / 14), q = f((s + 1) / 14); c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke(); } } } c.restore(); }
  frondStrip(c, r);
  { const [x0, y0, w, h] = T.bark; c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip(); c.fillStyle = '#8b8072'; c.fillRect(x0, y0, w, h); for (let i = 0; i < 900; i++) { const x = x0 + r() * w, y = y0 + r() * h, l = r.range(20, 110); c.strokeStyle = r() < 0.55 ? `rgba(52,44,36,${r() * 0.34})` : `rgba(196,186,166,${r() * 0.26})`; c.lineWidth = r.range(0.8, 5); c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + r.range(-9, 9), y + l * 0.3, x + r.range(-9, 9), y + l * 0.6, x + r.range(-6, 6), y + l); c.stroke(); } for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(110,128,78,${r() * 0.2})`; c.beginPath(); c.ellipse(x0 + r() * w, y0 + r() * h, r.range(8, 26), r.range(6, 18), r(), 0, 7); c.fill(); } c.restore(); }
  { const [x0, y0, w, h] = T.palmbark; c.fillStyle = '#a89c88'; c.fillRect(x0, y0, w, h); for (let y = 0; y < h; y += 15) { const q = y0 + y + r() * 4; c.fillStyle = `rgba(62,52,42,${0.3 + r() * 0.25})`; c.fillRect(x0, q, w, 2.6); c.fillStyle = 'rgba(226,216,196,.24)'; c.fillRect(x0, q + 3, w, 3); } for (let i = 0; i < 260; i++) { c.fillStyle = r() < 0.5 ? 'rgba(60,52,44,.13)' : 'rgba(232,224,206,.12)'; c.fillRect(x0 + r() * w, y0 + r() * h, r.range(1, 3), r.range(5, 30)); } }
  { const [x0, y0, w, h] = T.roots; c.save(); c.beginPath(); c.rect(x0 + 3, y0, w - 6, h - 3); c.clip(); for (let i = 0; i < 30; i++) { let x = x0 + 10 + r() * (w - 20), y = y0; const L = h * r.range(0.4, 1.05), wd = r.range(1.6, 5.2); c.strokeStyle = `hsl(${28 + r() * 10},${16 + r() * 10}%,${40 + r() * 24}%)`; while (y < y0 + L) { const ny = y + 11, nx = x + r.range(-1.8, 1.8); c.lineWidth = wd * (1 - (y - y0) / L * 0.7); c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke(); x = nx; y = ny; } } c.restore(); }
  { const [x0, y0, w, h] = T.broad; c.save(); c.beginPath(); c.rect(x0 + 2, y0 + 2, w - 4, h - 4); c.clip(); const bx = x0 + w / 2, by = y0 + h - 4; for (let i = 0; i < 26; i++) { const a = (r() - 0.5) * 2.4, L = r.range(70, 185), x = bx + Math.sin(a) * L * 0.75, y = by - Math.cos(a) * L; c.strokeStyle = '#5c6d33'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + Math.sin(a) * L * 0.2, by - L * 0.6, x, y); c.stroke(); leaf(c, x - Math.sin(a) * 14, y + 10, 62, 21, a - 1.57 + (r() - 0.5) * 0.9, i % 5 === 0 ? 30 : 104, i % 5 === 0 ? 62 : 44, 21 + i * 0.75, r); } c.restore(); }
  { const [x0, y0, w, h] = T.tuft; c.save(); c.beginPath(); c.rect(x0 + 2, y0 + 2, w - 4, h - 4); c.clip(); const bx = x0 + w / 2, by = y0 + h; for (let i = 0; i < 90; i++) { const a = (r() - 0.5) * 1.6, L = r.range(80, 200); c.strokeStyle = `hsl(${80 + r() * 20},44%,${24 + i / 90 * 20}%)`; c.lineWidth = 3; c.beginPath(); c.moveTo(bx + (r() - 0.5) * 70, by); c.quadraticCurveTo(bx + a * 30, by - L * 0.7, bx + Math.sin(a) * L * 0.62, by - L); c.stroke(); } const col = ['#f58fbb', '#fff4f8']; for (let i = 0; i < 46; i++) leaf(c, bx + (r() - 0.5) * 130, by - r.range(40, 190), 30, 7, r() * 6.28, 96, 46, 24 + r() * 14, r); for (let i = 0; i < 40; i++) { const x = bx + (r() - 0.5) * 160, y = by - r.range(95, 218), k = col[(r() * 2) | 0]; for (let p = 0; p < 5; p++) { c.fillStyle = k; c.beginPath(); c.arc(x + Math.cos(p * 1.257) * 6, y + Math.sin(p * 1.257) * 6, 5.4, 0, 7); c.fill(); } c.fillStyle = '#d98a1c'; c.beginPath(); c.arc(x, y, 2.4, 0, 7); c.fill(); } c.restore(); }
}

/** Leaf atlas as a DataTexture whose transparent texels carry leaf colour (no dark fringes in the mips). */
export function foliageTexture(scale, aniso = 4) {
  const cv = document.createElement('canvas'); cv.width = cv.height = A * scale; const c = cv.getContext('2d', { willReadFrequently: true }); c.scale(scale, scale); paint(c);
  const img = c.getImageData(0, 0, cv.width, cv.height), d = new Uint8Array(img.data.buffer), W = cv.width; const fill = { flower: [150, 60, 30], bougain: [160, 40, 110], roots: [92, 76, 60] };
  for (const k in T) { const [x, y, w, h] = T[k].map((v) => v * scale), f = fill[k] || [62, 84, 34]; for (let j = y; j < y + h; j++) for (let i = (j * W + x) * 4, e = i + w * 4; i < e; i += 4) if (d[i + 3] < 40) { d[i] = f[0]; d[i + 1] = f[1]; d[i + 2] = f[2]; } }
  const t = new THREE.DataTexture(d, W, W, THREE.RGBAFormat); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = aniso; t.needsUpdate = true; return t;
}

// ---- shader -----------------------------------------------------------------------------------------------------
// aMat for foliage: x sway weight, y leaf flag, z flutter phase, w tint mask.
const WIND = /* glsl */`
uniform float uTime; uniform float uWind; uniform vec3 uGale; attribute vec4 aMat;
vec3 windOffset(vec3 p, vec3 ip){
  float ph = ip.x * 0.071 + ip.z * 0.053; float g = 0.55 + 0.45 * sin(uTime * 0.37 + ph * 0.6);
  float s = aMat.x * aMat.x; vec3 o = vec3(sin(uTime * 0.9 + ph), 0.0, cos(uTime * 0.73 + ph * 1.3)) * s * 0.42 * g * uWind;
  float f = aMat.y * (0.3 + aMat.x); o += vec3(sin(uTime * 3.1 + aMat.z * 40.0 + p.y), sin(uTime * 2.3 + aMat.z * 31.0 + p.x) * 0.8, cos(uTime * 2.7 + aMat.z * 23.0 + p.z)) * f * 0.05 * uWind * (0.5 + g);
  if (uGale.z > 0.01) { float q = uGale.z, gu = 0.6 + 0.4 * sin(uTime * 1.7 - dot(ip.xz, uGale.xy) * 0.09); vec2 b = uGale.xy * s * q * (2.7 * gu + 0.45 * sin(uTime * 6.3 + ph * 9.0)); o.xz += b; o.y -= dot(b, b) * 0.1; o += vec3(sin(uTime * 13.0 + aMat.z * 40.0), sin(uTime * 15.0 + aMat.z * 31.0), cos(uTime * 12.0 + aMat.z * 23.0)) * f * 0.11 * q; }   // typhoon: crowns lean downwind and thrash (game/seasons.js)
  return o; }`;
export function foliageMaterial(map, uniforms, { atc = false } = {}) {
  const m = new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.72, metalness: 0, alphaTest: 0.42, side: THREE.DoubleSide, envMapIntensity: 0.7 }); m.alphaToCoverage = atc; m.defines.SEE_THROUGH = '';
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = uniforms.uTime; s.uniforms.uWind = uniforms.uWind; s.uniforms.uGale = uniforms.uGale ||= { value: new THREE.Vector3(1, 0, 0) }; s.uniforms.uWet = uniforms.uWet;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + WIND + '\nvarying float vLeaf;')
      .replace('#include <color_vertex>', `vColor = color; vLeaf = aMat.y;
        #ifdef USE_INSTANCING_COLOR
          vColor *= mix(vec3(1.0), instanceColor.xyz, aMat.w);
        #endif`)
      .replace('#include <begin_vertex>', `vec3 transformed = position;
        #ifdef USE_INSTANCING
          transformed += windOffset(position, instanceMatrix[3].xyz);
        #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLeaf; uniform float uWet;')
      .replace('#include <map_fragment>', `vec4 leafTex = texture2D(map, vMapUv);
        { vec2 dx = dFdx(vMapUv * ${A}.0), dy = dFdy(vMapUv * ${A}.0); float mip = max(0.0, 0.5 * log2(max(dot(dx, dx), dot(dy, dy)))); leafTex.a *= 1.0 + mip * 0.28; }
        diffuseColor *= leafTex;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(roughness, 0.38, uWet * 0.7) + (1.0 - vLeaf) * 0.15;')
      .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); if (vLeaf < 0.5 && !gl_FrontFacing) normal = -normal; vec3 nonPerturbedNormal = normal;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS > 0
          { // light glowing through the leaves when looking towards the sun
            vec3 L = directionalLights[0].direction; float back = pow(clamp(dot(-geometryViewDir, L) * 0.5 + 0.5, 0.0, 1.0), 3.0); float wrap = clamp(0.45 - 0.55 * dot(normal, L), 0.0, 1.0);
            reflectedLight.directDiffuse += vLeaf * directionalLights[0].color * diffuseColor.rgb * vec3(1.15, 1.1, 0.45) * (0.10 * wrap + 0.22 * back * wrap); }
        #endif
        reflectedLight.directSpecular *= mix(1.0, 0.3 + 0.5 * uWet, vLeaf); reflectedLight.indirectSpecular *= mix(1.0, 0.12 + 0.5 * uWet, vLeaf);   // puffed normals that turn away from the lens would shine white at the rim`);
  };
  m.customProgramCacheKey = () => 'shekou-foliage' + atc; return m;
}
export function foliageDepthMaterial(map, uniforms) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.4, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => { s.uniforms.uTime = uniforms.uTime; s.uniforms.uWind = uniforms.uWind; s.uniforms.uGale = uniforms.uGale ||= { value: new THREE.Vector3(1, 0, 0) }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + WIND).replace('#include <begin_vertex>', `vec3 transformed = position;
    #ifdef USE_INSTANCING
      transformed += windOffset(position, instanceMatrix[3].xyz);
    #endif`); };
  m.customProgramCacheKey = () => 'shekou-foliage-depth'; return m;
}

// ---- geometry ---------------------------------------------------------------------------------------------------
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
/** Leaf card facing roughly `dir`, bent normals taken from the crown centre so the crown shades as one volume. */
function card(g, rng, k, p, dir, size, crown, { aspect = 1, sway = 1, col = [1, 1, 1], tint = 1, up = 0.35 } = {}) {
  const n = dir.clone().normalize(), t = v3(rng() - 0.5, rng() - 0.5, rng() - 0.5).cross(n).normalize(), b = n.clone().cross(t), w = size / 2, h = w * aspect, U = uv(k), ph = rng(), fl = rng() < 0.5;
  const P = [[-w, -h], [w, -h], [w, h], [-w, h]].map(([a, c]) => p.clone().addScaledVector(t, a).addScaledVector(b, c).addScaledVector(n, -0.12 * size * ((a / w) * (c / h))));
  const N = P.map((q) => { const o = q.clone().sub(crown.c); o.x /= crown.r[0]; o.y /= crown.r[1]; o.z /= crown.r[2]; o.normalize().multiplyScalar(1); o.y += up; o.addScaledVector(n, 0.5).normalize(); return [o.x, o.y, o.z]; });
  const C = P.map((q) => { const dx = (q.x - crown.c.x) / crown.r[0], dy = (q.y - crown.c.y) / crown.r[1], dz = (q.z - crown.c.z) / crown.r[2], d = Math.min(1, Math.hypot(dx, dy, dz)); const f = (0.34 + 0.66 * d ** 1.6) * (0.74 + 0.26 * Math.max(-1, Math.min(1, dy + 0.3))); return [f * col[0], f * col[1], f * col[2]]; });
  const uu = fl ? [U[2], U[0]] : [U[0], U[2]]; g.quad(P.map((q) => q.toArray()), N, [[uu[0], U[3]], [uu[1], U[3]], [uu[1], U[1]], [uu[0], U[1]]], C, [sway, 1, ph, tint]);
}
/** Fill an ellipsoid shell with cards; bumps break the silhouette into separate leaf masses. */
function crownCards(g, rng, k, crown, n, size, o = {}) {
  for (let i = 0; i < n; i++) {
    const y = 1 - 2 * (i + 0.5) / n, a = i * 2.39996 + rng() * 0.5, yy = Math.max(o.minY ?? -0.55, y), q = Math.sqrt(Math.max(0.05, 1 - yy * yy)), lump = 0.86 + 0.16 * Math.sin(a * 3 + yy * 4), rr = (rng() < 0.8 ? rng.range(0.72, 1.14) : rng.range(0.4, 0.7)) * lump;
    const d = v3(Math.cos(a) * q, yy, Math.sin(a) * q), p = v3(crown.c.x + d.x * crown.r[0] * rr, crown.c.y + d.y * crown.r[1] * rr, crown.c.z + d.z * crown.r[2] * rr);
    const dir = d.clone().add(v3((rng() - 0.5) * 1.1, (rng() - 0.2) * 0.9, (rng() - 0.5) * 1.1)); card(g, rng, k, p, dir, size * rng.range(0.8, 1.2), crown, { ...o, sway: (o.sway ?? 0.7) * (0.6 + 0.4 * rr) });
  }
}
const limb = (a, b, r0, r1, lift, n = 4) => { const o = []; for (let k = 0; k <= n; k++) { const t = k / n; o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * lift, a[2] + (b[2] - a[2]) * t, r0 + (r1 - r0) * t]); } return o; };
const swayOf = (h) => (y) => Math.max(0, Math.min(1, (y / h) ** 2 * 0.5));
const barkShade = (y0) => (x, y) => 1.0 + 0.55 * Math.min(1, y / y0);

function banyan(lod, seed) {
  const g = new Geo(), r = makeRng(seed), B = { uv: uv('bark', 1), seg: lod ? 5 : 8, lump: lod ? 0 : 0.14, vrep: 3.2, uflip: true, sway: swayOf(10) }, stems = lod ? 2 : 5, col = '#d9d0c2';
  for (let i = 0; i < stems; i++) { const a = i / stems * 6.283 + r() * 0.5, R = 0.42; g.tube([[Math.cos(a) * (R + 0.5), -0.15, Math.sin(a) * (R + 0.5), 0.15], [Math.cos(a) * R, 0.4, Math.sin(a) * R, 0.4], [Math.cos(a + 0.4) * R * 0.75, 1.5, Math.sin(a + 0.4) * R * 0.75, 0.4], [Math.cos(a + 0.8) * R * 0.95, 2.9, Math.sin(a + 0.8) * R * 0.95, 0.34]], col, { ...B, shade: barkShade(1.2) }); }
  for (let i = 0; i < (lod ? 1 : 5); i++) { const a = i * 1.35 + 0.4, d = 0.92 + 0.1 * (i % 3); g.tube([[Math.cos(a) * d, -0.1, Math.sin(a) * d, 0.1], [Math.cos(a) * d * 0.97, 1.2, Math.sin(a) * d * 0.97, 0.055], [Math.cos(a) * d * 1.05, 2.6, Math.sin(a) * d * 1.05, 0.05], [Math.cos(a) * d * 1.3, 4, Math.sin(a) * d * 1.3, 0.04]], '#cbbfae', { ...B, seg: 4, lump: 0 }); }
  const limbs = lod ? 4 : 7, tips = []; for (let i = 0; i < limbs; i++) { const a = i / limbs * 6.283 + r() * 0.5, L = r.range(2.8, 4.2), tip = [Math.cos(a) * L, r.range(5.2, 6.8), Math.sin(a) * L]; tips.push(tip); g.tube(limb([Math.cos(a) * 0.25, 2.6, Math.sin(a) * 0.25], tip, 0.33, 0.09, 0.35, lod ? 2 : 4), col, { ...B, seg: lod ? 4 : 6, shade: () => 1.15 }); }
  const crown = { c: v3(0, 5.9, 0), r: [6.4, 4.2, 6.2] }, blobs = [[0, 7.6, 0, 3.7, 2.1]];
  tips.forEach((t, i) => blobs.push([t[0] * 0.92, t[1] + 0.55 + (i % 2) * 0.7, t[2] * 0.92, 2.55 + (i % 3) * 0.3, 1.65]));
  for (const [x, y, z, R, H] of blobs) { const c = { c: v3(x, y, z), r: [R, H, R] }, n = lod ? 9 : 17; for (let i = 0; i < n; i++) { const yy = 1 - 1.55 * (i + 0.5) / n, a = i * 2.39996 + r() * 0.6, q = Math.sqrt(Math.max(0.05, 1 - yy * yy)), k = r.range(0.62, 1.16), d = v3(Math.cos(a) * q, yy, Math.sin(a) * q); card(g, r, 'banyan', v3(x + d.x * R * k, y + d.y * H * k, z + d.z * R * k), d.clone().add(v3(r() - 0.5, r() - 0.1, r() - 0.5)), (lod ? 3.3 : 2.35) * r.range(0.8, 1.25), i % 3 ? c : crown, { sway: 0.6 }); } }
  const U = uv('roots'); for (let i = 0; i < (lod ? 3 : 9); i++) { const t = tips[i % tips.length], f = r.range(0.3, 0.9), x = t[0] * f, z = t[2] * f, a = r() * 6.28, w = r.range(0.3, 0.6), y1 = r.range(5.4, 6.1), y0 = i % 9 === 4 ? 0.1 : r.range(1.9, 3.1), c = Math.cos(a) * w, s = Math.sin(a) * w; g.quad([[x - c, y0, z - s], [x + c, y0, z + s], [x + c, y1, z + s], [x - c, y1, z - s]], [Math.sin(a) * 0.6, 0.5, -Math.cos(a) * 0.6], [[U[0], U[3]], [U[2], U[3]], [U[2], U[1]], [U[0], U[1]]], [1.25, 1.25, 1.25], [[0.6, 0.3, 0.2, 0], [0.6, 0.3, 0.2, 0], [0.2, 0, 0, 0], [0.2, 0, 0, 0]]); }
  return g;
}
function roundTree(lod, seed, { k, h, tr, crowns, size, n, col = '#cfc3b0', flowers = 0, limbs = 5, fork = 0.42, flat = 0.3 }) {
  const g = new Geo(), r = makeRng(seed), B = { uv: uv('bark', 1), seg: lod ? 5 : 7, lump: lod ? 0 : 0.06, vrep: 2.6, uflip: true, sway: swayOf(h) };
  g.tube([[0, -0.15, 0, tr * 1.7], [0, 0.3, 0, tr * 1.1], [0.05, h * fork * 0.6, 0.03, tr], [0.02, h * fork, -0.03, tr * 0.92]], col, { ...B, shade: barkShade(1) });
  for (let i = 0; i < (lod ? 3 : limbs); i++) { const c = crowns[i % crowns.length], a = i / limbs * 6.283 + r(), L = c.r[0] * 0.55; g.tube(limb([0, h * fork - 0.15, 0], [c.c.x + Math.cos(a) * L, c.c.y + flat * r(), c.c.z + Math.sin(a) * L], tr * 0.7, tr * 0.16, 0.3, lod ? 2 : 3), col, { ...B, seg: lod ? 4 : 5, shade: () => 1.15 }); }
  const N = lod ? Math.round(n * 0.4) : n, S = lod ? size * 1.45 : size; for (const c of crowns) crownCards(g, r, k, c, Math.round(N / crowns.length), S, { minY: -0.5 });
  if (flowers) for (const c of crowns) crownCards(g, r, 'flower', { c: c.c.clone().add(v3(0, 0.25, 0)), r: c.r }, Math.round(flowers * (lod ? 0.45 : 1) / crowns.length), S * 0.85, { minY: -0.05, tint: 0, up: 0.7 });
  return g;
}
function palm(lod, seed, { h, r0, r1, lean = 0, n, L, droop, shaft = false, coconuts = false }) {
  const g = new Geo(), r = makeRng(seed), pts = [], K = lod ? 3 : 7; for (let i = 0; i <= K; i++) { const t = i / K, bulge = shaft ? 1 + 0.28 * Math.sin(Math.min(1, t * 1.5) * Math.PI) : 1 + 0.5 * Math.max(0, 0.12 - t) * 6; pts.push([lean * t * t, h * t - (i ? 0 : 0.15), 0, (r0 + (r1 - r0) * t) * bulge]); }
  g.tube(pts, '#d8cfbf', { uv: uv('palmbark', 1), seg: lod ? 6 : 9, vrep: 2.4, sway: swayOf(h), shade: barkShade(0.8) }); const top = v3(lean, h, 0), sw = 0.5;
  if (shaft) { g.tube([[lean, h - 0.05, 0, r1 * 1.12], [lean, h + 0.7, 0, r1 * 1.05], [lean, h + 1.7, 0, r1 * 0.45]], '#7fae4e', { seg: lod ? 6 : 9, sway: () => sw, uv: [0.52, 0.1, 0.53, 0.11] }); top.y += 1.45; }
  if (coconuts && !lod) for (let i = 0; i < 7; i++) { const a = i * 0.9; g.at(lean + Math.cos(a) * 0.3, h - 0.18 - (i % 2) * 0.14, Math.sin(a) * 0.3, 0, () => { const b = g.m.length; g.white = [0.1, 0.8]; g.sph(0.15, 0, 0, 0, '#9fb04c', { seg: 6, rows: 4 }); for (let q = b; q < g.m.length; q += 4) { g.m[q] = sw * 255 / 255; g.m[q + 1] = 0; g.m[q + 2] = 0; g.m[q + 3] = 0; } }); }
  const U = uv('frond', 2), S = lod ? 3 : 6;
  for (let i = 0; i < n; i++) {
    const ring = i / n, a = i * 2.39996 + r() * 0.3, el = 1.28 - ring * 1.5 + (r() - 0.5) * 0.2, len = L * r.range(0.86, 1.06) * (0.78 + 0.3 * Math.sin(ring * 3)), ph = r(), dx = Math.cos(a), dz = Math.sin(a), wd = len * 0.155, dead = !shaft && i > n - 3; let x = 0, y = 0, e = el; const st = len / S, P = [];
    for (let k = 0; k <= S; k++) { P.push([x, y, e]); x += Math.cos(e) * st; y += Math.sin(e) * st; e -= droop / S * (0.45 + k * 0.42); }
    for (let k = 0; k < S; k++) for (const s of [-1, 1]) {                                       // folded (V-section) frond
      const c = [P[k], P[k + 1]], q = (pp, side, kk) => { const w = wd * (kk === 0 ? 0.55 : 1), ny = Math.cos(pp[2]), nr = -Math.sin(pp[2]), dip = -0.62 * side * w; return [top.x + dx * (pp[0] + nr * dip) + -dz * s * side * w, top.y + pp[1] + ny * dip, top.z + dz * (pp[0] + nr * dip) + dx * s * side * w]; };
      const nn = (pp, side) => { const v = v3(dx * -Math.sin(pp[2]) * 0.8 - dz * s * 0.45 * side, Math.cos(pp[2]) + 0.25, dz * -Math.sin(pp[2]) * 0.8 + dx * s * 0.45 * side).normalize(); return [v.x, v.y, v.z]; };
      const u0 = U[0] + (U[2] - U[0]) * k / S, u1 = U[0] + (U[2] - U[0]) * (k + 1) / S, vm = (U[1] + U[3]) / 2, ve = s < 0 ? U[1] : U[3], f = (0.62 + 0.38 * k / S) * (0.8 + 0.2 * Math.sin(el)), f1 = f + 0.38 / S, cc = dead ? [1.5, 0.95, 0.5] : [1, 1, 1], C0 = cc.map((v) => v * f), C1 = cc.map((v) => v * f1), m0 = [sw + 0.5 * k / S, 1, ph, 1], m1 = [sw + 0.5 * (k + 1) / S, 1, ph, 1];
      const quad = [q(c[0], 0, k), q(c[1], 0, k + 1), q(c[1], 1, k + 1), q(c[0], 1, k)], NN = [nn(c[0], 0), nn(c[1], 0), nn(c[1], 1), nn(c[0], 1)], UV = [[u0, vm], [u1, vm], [u1, ve], [u0, ve]]; g.quad(quad, NN, UV, [C0, C1, C1, C0], [m0, m1, m1, m0]);
    }
  }
  return g;
}
function bush(lod, seed, k, { n, size, r: R, h, col, flat }) {
  const g = new Geo(), r = makeRng(seed), crown = { c: v3(0, h * 0.35, 0), r: [R, h * 0.75, R] };
  if (flat) crownCards(g, r, k, crown, n, size, { minY: -0.1, sway: 0.35, col });
  else for (let i = 0; i < n; i++) { const a = i * 2.4, d = R * 0.5 * Math.sqrt(i / n), U = uv(k), w = size / 2, x = Math.cos(a) * d, z = Math.sin(a) * d, c = Math.cos(a + 1.2) * w, s = Math.sin(a + 1.2) * w, H = h * r.range(0.8, 1.1), ph = r(), lx = Math.cos(a) * 0.18, lz = Math.sin(a) * 0.18, N0 = [Math.cos(a) * 0.4, 0.85, Math.sin(a) * 0.4], D = [0.42, 0.42, 0.42], F = col || [1, 1, 1]; g.quad([[x - c, -0.04, z - s], [x + c, -0.04, z + s], [x + c + lx, H, z + s + lz], [x - c + lx, H, z - s + lz]], N0, [[U[0], U[3]], [U[2], U[3]], [U[2], U[1]], [U[0], U[1]]], [D, D, F, F], [[0, 1, ph, 1], [0, 1, ph, 1], [0.35, 1, ph, 1], [0.35, 1, ph, 1]]); }
  if (k === 'tuft') for (let i = 0; i < 2; i++) { const U = uv(k), w = size * 0.42, y = h * (0.62 + i * 0.12), a = i * 1.3, c = Math.cos(a) * w, s = Math.sin(a) * w, v1 = U[1] + (U[3] - U[1]) * 0.55; g.quad([[-c + s, y, -s - c], [-c - s, y - 0.05, -s + c], [c - s, y, s + c], [c + s, y - 0.05, s - c]], [0, 1, 0], [[U[0], U[1]], [U[0], v1], [U[2], v1], [U[2], U[1]]], [1, 1, 1], [0.3, 1, i * 0.4, 1]); }
  return g;
}
/** Clipped hedge: 2 m block with leafy faces and ragged top cards. */
function hedge(k, w, h, d, spill) {
  const g = new Geo(), r = makeRng(5), U = uv(k, 6), face = (P, N, reps, hh) => { const uu = [U[0], U[0] + (U[2] - U[0]) * reps]; const D = [0.42, 0.42, 0.42], F = [1, 1, 1], M = [0.05, 1, 0.3, 1]; g.quad(P, N, [[uu[0], U[3]], [uu[1], U[3]], [uu[1], U[1] + (U[3] - U[1]) * (1 - hh)], [uu[0], U[1] + (U[3] - U[1]) * (1 - hh)]], [D, D, F, F], M); };
  const X = w / 2, Z = d / 2, top = h; for (const s of [-1, 1]) for (let q = 0; q < 2; q++) { const a = -X + q * X, b = a + X; face(s > 0 ? [[a, 0, Z], [b, 0, Z], [b, top, Z * 0.94], [a, top, Z * 0.94]] : [[b, 0, -Z], [a, 0, -Z], [a, top, -Z * 0.94], [b, top, -Z * 0.94]], [0, 0.35, s * 0.9], 1, 0.95); }
  for (const s of [-1, 1]) face(s > 0 ? [[X, 0, Z], [X, 0, -Z], [X, top, -Z], [X, top, Z]] : [[-X, 0, -Z], [-X, 0, Z], [-X, top, Z], [-X, top, -Z]], [s * 0.9, 0.35, 0], 0.8, 0.95);
  for (let q = 0; q < 2; q++) { const a = -X + q * X, b = a + X; g.quad([[a, top - 0.03, Z], [b, top - 0.03, Z], [b, top - 0.03, -Z], [a, top - 0.03, -Z]], [0, 1, 0], [[U[0], U[3]], [U[2], U[3]], [U[2], U[1] + 0.03], [U[0], U[1] + 0.03]], [1.1, 1.1, 1.1], [0.05, 1, 0.2, 1]); }
  const crown = { c: v3(0, 0, 0), r: [w * 0.6, h * 1.05, d * 0.8] }; for (let i = 0; i < spill; i++) card(g, r, k === 'hedge' ? 'camphor' : k, v3(r.range(-X, X) * 0.85, top * r.range(0.88, 0.98), r.range(-Z, Z) * 0.8), v3((r() - 0.5) * 0.7, 1, (r() - 0.5) * 0.7), 0.62, crown, { sway: 0.12 }); return g;
}

export const SPECIES = {                                                         // r trunk collider radius, R crown radius, H height, box impostor half-width/height
  banyan: { make: (l) => banyan(l, 11), r: 0.8, R: 5.8, H: 10, imp: [7.4, 11] },
  camphor: { make: (l) => roundTree(l, 21, { k: 'camphor', h: 8, tr: 0.18, n: 126, size: 1.7, crowns: [{ c: v3(-0.9, 5.2, 0.5), r: [2.2, 1.7, 2.1] }, { c: v3(1.1, 5.7, -0.4), r: [2.1, 1.7, 2.1] }, { c: v3(0, 7.1, 0.1), r: [1.9, 1.5, 1.8] }] }), r: 0.24, R: 2.8, H: 8.4, imp: [3.6, 8.9] },
  flame: { make: (l) => roundTree(l, 31, { k: 'feather', h: 7.4, tr: 0.21, n: 104, size: 2.1, flowers: 60, limbs: 7, fork: 0.36, flat: 0.6, crowns: [{ c: v3(-1.4, 5.7, 0.5), r: [3.3, 1.25, 3.1] }, { c: v3(1.7, 6.2, -0.7), r: [2.9, 1.2, 2.9] }] }), r: 0.27, R: 4.6, H: 7.6, imp: [5.4, 8.2] },
  royal: { make: (l) => palm(l, 41, { h: 9.6, r0: 0.25, r1: 0.15, n: 17, L: 4.9, droop: 1.25, shaft: true }), r: 0.3, R: 4.4, H: 14.4, imp: [5, 15.6] },
  coconut: { make: (l) => palm(l, 51, { h: 7.8, r0: 0.18, r1: 0.12, lean: 1.5, n: 23, L: 5.3, droop: 1.55, coconuts: true }), r: 0.22, R: 4.8, H: 11, imp: [6.9, 12.6] },
  strap: { make: () => bush(0, 61, 'strap', { n: 5, size: 1.3, r: 0.6, h: 0.85 }), R: 0.7, H: 0.9, small: true },
  broad: { make: () => bush(0, 62, 'broad', { n: 5, size: 1.1, r: 0.6, h: 1.15 }), R: 0.7, H: 1.2, small: true },
  blooms: { make: () => bush(0, 63, 'tuft', { n: 7, size: 0.95, r: 0.85, h: 0.68 }), R: 0.7, H: 0.6, small: true },
  bougain: { make: () => bush(0, 64, 'bougain', { n: 16, size: 1.05, r: 1.0, h: 1.0, flat: true }), R: 1.1, H: 1.2, small: true },
  hedge: { make: () => hedge('hedge', 2, 0.85, 0.8, 7), R: 1.1, H: 0.9, small: true },
};

/** Render every tree species once into an atlas; far trees are camera-facing quads that sample it. */
export function bakeImpostors(renderer, map, geos, reuse = null) {
  const keys = Object.keys(SPECIES).filter((k) => SPECIES[k].imp), S = 256, W = 1024, H = 512, rt = reuse || new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  const mat = new THREE.MeshBasicMaterial({ map, vertexColors: true, alphaTest: 0.35, side: THREE.DoubleSide, fog: false, toneMapped: false }), scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 60), rects = {};
  const prev = renderer.getRenderTarget(), col = new THREE.Color(), al = renderer.getClearAlpha(), auto = renderer.autoClear, sh = renderer.shadowMap.enabled; renderer.getClearColor(col); renderer.setClearColor(0x26330f, 0); renderer.autoClear = false; renderer.shadowMap.enabled = false; rt.scissorTest = false; renderer.setRenderTarget(rt); renderer.clear();
  keys.forEach((k, i) => {
    const [hw, hh] = SPECIES[k].imp, x = (i % 4) * S, y = Math.floor(i / 4) * S, me = new THREE.Mesh(geos[k], mat); scene.add(me); cam.left = -hw; cam.right = hw; cam.top = hh; cam.bottom = -0.1; cam.position.set(0, 0, 30); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
    rt.viewport.set(x, y, S, S); renderer.setRenderTarget(rt); renderer.render(scene, cam); scene.remove(me); rects[k] = [(x + 1) / W, (y + 1) / H, (S - 2) / W, (S - 2) / H];
  });
  rt.viewport.set(0, 0, W, H); renderer.setRenderTarget(prev); renderer.setClearColor(col, al); renderer.autoClear = auto; renderer.shadowMap.enabled = sh; mat.dispose(); return { texture: rt.texture, rects, rt };
}
/** Impostor quad: instance matrix = position + scale, aRect = atlas rect, aSize = half width / height. */
export function impostorMaterial(map, uniforms, atc) {
  const m = new THREE.MeshStandardMaterial({ map, roughness: 0.85, alphaTest: 0.4, envMapIntensity: 0.7 }); m.alphaToCoverage = atc;
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = uniforms.uTime; s.uniforms.uGale = uniforms.uGale ||= { value: new THREE.Vector3(1, 0, 0) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aRect; attribute vec2 aSize; varying vec2 vQ; uniform vec3 uGale; uniform float uTime;')
      .replace('#include <beginnormal_vertex>', `vec3 ip = instanceMatrix[3].xyz; vec3 toC = normalize(vec3(cameraPosition.x - ip.x, 0.0001, cameraPosition.z - ip.z)); vec3 rt = vec3(toC.z, 0.0, -toC.x); vQ = vec2(position.x, uv.y);
        vec3 wn = normalize(rt * position.x * 1.1 + vec3(0.0, (uv.y - 0.45) * 1.5 + 0.25, 0.0) + toC * 0.55); vec3 objectNormal = wn;`)
      .replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal = normalize((viewMatrix * vec4(wn, 0.0)).xyz);')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv = aRect.xy + uv * aRect.zw;')
      .replace('#include <project_vertex>', `float sc = length(instanceMatrix[1].xyz); vec3 wp = ip + (rt * position.x * aSize.x * length(instanceMatrix[0].xyz) + vec3(0.0, (uv.y * (aSize.y + 0.1) - 0.1) * length(instanceMatrix[1].xyz), 0.0)) * step(0.001, sc); wp.xz += uGale.xy * (uGale.z * uv.y * uv.y * aSize.y * sc * 0.17 * (0.72 + 0.28 * sin(uTime * 1.7 - dot(ip.xz, uGale.xy) * 0.09))); vec4 mvPosition = viewMatrix * vec4(wp, 1.0); gl_Position = projectionMatrix * mvPosition;`)
      .replace('#include <worldpos_vertex>', `#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
        vec4 worldPosition = vec4(wp, 1.0);
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `vec4 t = texture2D(map, vMapUv); { vec2 dx = dFdx(vMapUv * 1024.0); float mip = max(0.0, log2(max(1.0, length(dx)))); t.a *= 1.0 + mip * 0.3; } diffuseColor.rgb *= t.rgb / max(0.5, min(1.0, t.a)) * 1.0; diffuseColor.a *= t.a;`);
  };
  m.customProgramCacheKey = () => 'shekou-impostor' + atc; return m;
}
