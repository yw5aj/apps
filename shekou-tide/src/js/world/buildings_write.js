// Vertex writers and the two small materials next to the façade one: `detail` (opaque parts, signs, lamps) and `screen` (glass rails, cage bars, netting, light pools).
import * as THREE from 'three';
import { GeoBuf } from './geo.js';
import { TYPE_ID } from './buildings_facade.js';
import { extraRect, EXTRA } from './buildings_atlas.js';

export const SHELL_SPEC = { position: [3, Float32Array], normal: [4, Int8Array, true], aCell: [4, Float32Array], aId: [4, Float32Array] };
export const DETAIL_SPEC = { position: [3, Float32Array], normal: [4, Int8Array, true], aCol: [4, Uint8Array, true], aMat: [4, Uint8Array, true], uv: [2, Uint16Array, true] };
export const SCREEN_SPEC = { position: [3, Float32Array], normal: [4, Int8Array, true], aCol: [4, Uint8Array, true], aUv: [2, Float32Array], aKind: [1, Float32Array] };
export const PAT = { plain: 0, atlas: 1, cutout: 2, corrugated: 3, leaf: 4, cloth: 5, concrete: 6, water: 7 }, EM = { none: 0, sign: 1, warm: 2, red: 3, led: 4, cool: 5, screen: 6 };
export const SCR = { glass: 0, bars: 1, net: 2, rail: 3, pool: 4, wire: 5 };

/** detail surface style */
export const S = (r, g, b, ro = 0.7, me = 0, pat = 0, em = 0, ph = 0) => ({ r, g, b, ro: ro * 255, me: me * 255, pat, em, ph });
export const ST = {
  white: S(232, 230, 224), cream: S(222, 210, 188), concrete: S(150, 148, 142, 0.95, 0, PAT.concrete), slab: S(205, 203, 198, 0.85), dark: S(38, 40, 43, 0.5, 0.3), alu: S(176, 180, 182, 0.4, 0.7), steel: S(120, 124, 126, 0.45, 0.8), rust: S(118, 74, 48, 0.9, 0.2),
  ac: S(218, 217, 208, 0.6), tank: S(196, 201, 204, 0.22, 0.95), blueTin: S(62, 104, 150, 0.55, 0.3, PAT.corrugated), greyTin: S(140, 146, 148, 0.55, 0.4, PAT.corrugated), leaf: S(58, 88, 40, 1, 0, PAT.leaf), leafDark: S(38, 66, 34, 1, 0, PAT.leaf), flower: S(196, 52, 110, 1, 0, PAT.leaf), soil: S(74, 56, 40, 1),
  red: S(190, 34, 28, 0.6), lampWarm: S(255, 214, 160, 0.5, 0, 0, EM.warm), lampCool: S(235, 245, 255, 0.5, 0, 0, EM.cool), beacon: S(200, 20, 16, 0.4, 0, 0, EM.red), led: S(230, 230, 235, 0.4, 0, 0, EM.led), screen: S(20, 22, 30, 0.3, 0.2, 0, EM.screen), solar: S(22, 32, 62, 0.18, 0.7), craneYellow: S(224, 164, 28, 0.55, 0.1), wood: S(112, 74, 46, 0.7), bronze: S(108, 82, 56, 0.35, 0.8),
};
const shadeOf = (st, k) => ({ ...st, r: st.r * k, g: st.g * k, b: st.b * k });
export const tint = (rgb, ro = 0.75, me = 0, pat = 0) => S(rgb[0] * 255, rgb[1] * 255, rgb[2] * 255, ro, me, pat);
export { shadeOf };

/** A local frame on a wall: u runs left→right seen from outside, o points outwards. */
export const frame = (ox, oz, tx, tz, y = 0) => ({ ox, oz, tx, tz, nx: -tz, nz: tx, y });

export class Writers {
  constructor(level) { this.level = level; this.shell = level === 'shell' ? new GeoBuf(SHELL_SPEC, 1 << 12) : null; this.detail = new GeoBuf(DETAIL_SPEC, 1 << 11); this.screen = new GeoBuf(SCREEN_SPEC, 1 << 9); }
  reset() { for (const b of [this.shell, this.detail, this.screen]) if (b) b.n = b.ni = 0; return this; }

  // ── façade quads ──
  wall(ax, az, bx, bz, y0, y1, nax, naz, nbx, nbz, type, bId, col, shade, u0, u1, v0, v1, cw, ch) {
    const B = this.shell; if (!B) return; B.need(4, 6); const o = B.n, P = B.a.position, N = B.a.normal, C = B.a.aCell, I = B.a.aId, t = TYPE_ID[type];
    const p = o * 3; P[p] = ax; P[p + 1] = y0; P[p + 2] = az; P[p + 3] = bx; P[p + 4] = y0; P[p + 5] = bz; P[p + 6] = bx; P[p + 7] = y1; P[p + 8] = bz; P[p + 9] = ax; P[p + 10] = y1; P[p + 11] = az;
    for (let k = 0; k < 4; k++) { const b = k === 1 || k === 2, q = (o + k) * 4; N[q] = (b ? nbx : nax) * 127; N[q + 1] = 0; N[q + 2] = (b ? nbz : naz) * 127; C[q] = b ? u1 : u0; C[q + 1] = k > 1 ? v1 : v0; C[q + 2] = cw; C[q + 3] = ch; I[q] = bId; I[q + 1] = t; I[q + 2] = col; I[q + 3] = shade; }
    this.tri6(B, o);
  }
  tri6(B, o) { const X = B.idx, i = B.ni; X[i] = o; X[i + 1] = o + 1; X[i + 2] = o + 2; X[i + 3] = o; X[i + 4] = o + 2; X[i + 5] = o + 3; B.n += 4; B.ni += 6; }
  /** Triangles in world space with metre UVs from a chosen in-plane axis; used for roofs. pts: [[x,y,z]..], tris index list, normal n. */
  roofTris(pts, idx, n, type, bId, cx, cz, shade = 1, ux = 1, uz = 0, uy = 0) {
    const B = this.shell; if (!B) return; B.need(pts.length, idx.length); const o = B.n, t = TYPE_ID[type]; let vx = n[1] * uz - n[2] * uy, vy = n[2] * ux - n[0] * uz, vz = n[0] * uy - n[1] * ux;
    pts.forEach(([x, y, z], k) => { const p = (o + k) * 3, q = (o + k) * 4; B.a.position.set([x, y, z], p); B.a.normal.set([n[0] * 127, n[1] * 127, n[2] * 127, 0], q); B.a.aCell.set([(x - cx) * ux + y * uy + (z - cz) * uz, (x - cx) * vx + y * vy + (z - cz) * vz, 1, 1], q); B.a.aId.set([bId, t, 0, shade], q); });
    for (let i = 0; i < idx.length; i++) B.idx[B.ni + i] = o + idx[i]; B.n += pts.length; B.ni += idx.length;
  }

  // ── opaque parts ──
  dquad(P4, n, st, uv) {
    const B = this.detail; B.need(4, 6); const o = B.n, P = B.a.position, N = B.a.normal, C = B.a.aCol, M = B.a.aMat, U = B.a.uv;
    for (let k = 0; k < 4; k++) { const v = P4[k], p = (o + k) * 3, q = (o + k) * 4; P[p] = v[0]; P[p + 1] = v[1]; P[p + 2] = v[2]; N[q] = n[0] * 127; N[q + 1] = n[1] * 127; N[q + 2] = n[2] * 127; C[q] = st.r; C[q + 1] = st.g; C[q + 2] = st.b; C[q + 3] = st.ro; M[q] = st.me; M[q + 1] = st.pat; M[q + 2] = st.em; M[q + 3] = st.ph * 255; if (uv) { U[(o + k) * 2] = (k === 1 || k === 2 ? uv[2] : uv[0]) * 65535; U[(o + k) * 2 + 1] = (k > 1 ? uv[3] : uv[1]) * 65535; } }
    this.tri6(B, o);
  }
  /** Box in a wall frame. mask bits: 1 front, 2 back, 4 left, 8 right, 16 top, 32 bottom. uv applies to front (and back). */
  box(F, u0, u1, y0, y1, o0, o1, st, mask = 61, uv = null) {
    const { ox, oz, tx, tz, nx, nz } = F, y = F.y; y0 += y; y1 += y;
    const X = (u, o) => ox + tx * u + nx * o, Z = (u, o) => oz + tz * u + nz * o; const a = X(u0, o1), az = Z(u0, o1), b = X(u1, o1), bz = Z(u1, o1), c = X(u1, o0), cz = Z(u1, o0), d = X(u0, o0), dz = Z(u0, o0);
    const m = st.pat === PAT.corrugated || st.pat === PAT.cloth, W = (u1 - u0) / 64, D = (o1 - o0) / 64, H = (y1 - y0) / 64;
    if (mask & 1) this.dquad([[a, y0, az], [b, y0, bz], [b, y1, bz], [a, y1, az]], [nx, 0, nz], st, uv || (m && [0, 0, W, H]));
    if (mask & 2) this.dquad([[c, y0, cz], [d, y0, dz], [d, y1, dz], [c, y1, cz]], [-nx, 0, -nz], st, uv || (m && [0, 0, W, H]));
    const sd = uv && st.pat !== PAT.corrugated ? { ...st, pat: 0, em: st.em === EM.sign ? 0 : st.em, r: 70, g: 72, b: 74 } : st, e = m && [0, 0, D, H];
    if (mask & 4) this.dquad([[d, y0, dz], [a, y0, az], [a, y1, az], [d, y1, dz]], [-tx, 0, -tz], sd, e);
    if (mask & 8) this.dquad([[b, y0, bz], [c, y0, cz], [c, y1, cz], [b, y1, bz]], [tx, 0, tz], sd, e);
    if (mask & 16) this.dquad([[a, y1, az], [b, y1, bz], [c, y1, cz], [d, y1, dz]], [0, 1, 0], sd, m && [0, 0, W, D]);
    if (mask & 32) this.dquad([[d, y0, dz], [c, y0, cz], [b, y0, bz], [a, y0, az]], [0, -1, 0], sd, m && [0, 0, W, D]);
  }
  /** Sloped quad (awnings, lean-tos): front edge at (o1,y0), back edge at (o0,y1); double sided. */
  slope(F, u0, u1, oB, yB, oF, yF, st, uv) {
    const { ox, oz, tx, tz, nx, nz, y } = F, V = (u, o, h) => [ox + tx * u + nx * o, h + y, oz + tz * u + nz * o]; const L = Math.hypot(oF - oB, yB - yF) || 1, no = (yB - yF) / L, ny = (oF - oB) / L, n = [nx * no, ny, nz * no];
    const q = uv || [0, 0, (u1 - u0) / 64, L / 64]; this.dquad([V(u0, oF, yF), V(u1, oF, yF), V(u1, oB, yB), V(u0, oB, yB)], n, st, q); this.dquad([V(u1, oF, yF - 0.02), V(u0, oF, yF - 0.02), V(u0, oB, yB - 0.02), V(u1, oB, yB - 0.02)], [-n[0], -n[1], -n[2]], st, q);
  }
  /** Vertical cylinder (or cone when r1≠r0). */
  cyl(x, z, r0, r1, y0, y1, st, seg = 8, cap = true) {
    const B = this.detail; B.need(seg * 5 + 1, seg * 9); const sl = (r0 - r1) / Math.max(0.01, y1 - y0), k = 1 / Math.hypot(1, sl);
    const o = B.n, put = (px, py, pz, nx, ny, nz) => { const i = B.n++, p = i * 3, q = i * 4; B.a.position[p] = px; B.a.position[p + 1] = py; B.a.position[p + 2] = pz; B.a.normal[q] = nx * 127; B.a.normal[q + 1] = ny * 127; B.a.normal[q + 2] = nz * 127; B.a.aCol[q] = st.r; B.a.aCol[q + 1] = st.g; B.a.aCol[q + 2] = st.b; B.a.aCol[q + 3] = st.ro; B.a.aMat[q] = st.me; B.a.aMat[q + 1] = st.pat; B.a.aMat[q + 2] = st.em; B.a.aMat[q + 3] = st.ph * 255; };
    for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); put(x + c * r0, y0, z + s * r0, c * k, sl * k, s * k); put(x + c * r1, y1, z + s * r1, c * k, sl * k, s * k); }
    for (let i = 0; i < seg; i++) { const a = o + i * 2; B.idx[B.ni++] = a; B.idx[B.ni++] = a + 1; B.idx[B.ni++] = a + 3; B.idx[B.ni++] = a; B.idx[B.ni++] = a + 3; B.idx[B.ni++] = a + 2; }
    if (cap && r1 > 0.02) { const c0 = B.n; put(x, y1, z, 0, 1, 0); for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2; put(x + Math.cos(a) * r1, y1, z + Math.sin(a) * r1, 0, 1, 0); } for (let i = 0; i < seg; i++) { B.idx[B.ni++] = c0; B.idx[B.ni++] = c0 + i + 2; B.idx[B.ni++] = c0 + i + 1; } }
  }
  /** Convex polygon at height y, facing up (s=1) or down (s=-1). pts wound like orient(). */
  fan(pts, y, s, st) {
    const B = this.detail, n = pts.length; B.need(n, (n - 2) * 3); const o = B.n; for (const [x, z] of pts) { const i = B.n++, p = i * 3, q = i * 4; B.a.position[p] = x; B.a.position[p + 1] = y; B.a.position[p + 2] = z; B.a.normal[q] = 0; B.a.normal[q + 1] = s * 127; B.a.normal[q + 2] = 0; B.a.aCol[q] = st.r; B.a.aCol[q + 1] = st.g; B.a.aCol[q + 2] = st.b; B.a.aCol[q + 3] = st.ro; B.a.aMat[q] = st.me; B.a.aMat[q + 1] = st.pat; B.a.aMat[q + 2] = st.em; B.a.aMat[q + 3] = st.ph * 255; }
    for (let i = 1; i < n - 1; i++) { B.idx[B.ni++] = o; B.idx[B.ni++] = o + (s > 0 ? i : i + 1); B.idx[B.ni++] = o + (s > 0 ? i + 1 : i); }
  }

  // ── see-through parts ──
  squad(P4, n, kind, c, alpha, uv) {
    const B = this.screen; B.need(4, 6); const o = B.n;
    for (let k = 0; k < 4; k++) { const v = P4[k], p = (o + k) * 3, q = (o + k) * 4; B.a.position[p] = v[0]; B.a.position[p + 1] = v[1]; B.a.position[p + 2] = v[2]; B.a.normal[q] = n[0] * 127; B.a.normal[q + 1] = n[1] * 127; B.a.normal[q + 2] = n[2] * 127; B.a.aCol[q] = c[0]; B.a.aCol[q + 1] = c[1]; B.a.aCol[q + 2] = c[2]; B.a.aCol[q + 3] = alpha * 255; B.a.aUv[(o + k) * 2] = k === 1 || k === 2 ? uv[2] : uv[0]; B.a.aUv[(o + k) * 2 + 1] = k > 1 ? uv[3] : uv[1]; B.a.aKind[o + k] = kind; }
    this.tri6(B, o);
  }
  /** Vertical see-through panel between two plan points. */
  pane(a, b, y0, y1, kind, c, alpha) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / L, 0, (b[0] - a[0]) / L]; this.squad([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], n, kind, c, alpha, [0, 0, L, y1 - y0]); }
  floorPane(F, u0, u1, o0, o1, y, kind, c, alpha, uv) { const V = (u, o) => [F.ox + F.tx * u + F.nx * o, y + F.y, F.oz + F.tz * u + F.nz * o]; this.squad([V(u0, o1), V(u1, o1), V(u1, o0), V(u0, o0)], [0, 1, 0], kind, c, alpha, uv || [0, 0, u1 - u0, o1 - o0]); }
}

const boardRect = (() => { const r = extraRect(EXTRA.board); return [Math.min(r[0], r[2]), Math.min(r[1], r[3]), Math.max(r[0], r[2]), Math.max(r[1], r[3])]; })();
const COMMON_V = 'varying vec3 vWP2;';
export function createDetailMaterials({ atlasTex, noiseTex, shared }) {
  const uniforms = { uAtlas: { value: atlasTex }, uNoise: { value: noiseTex }, uNight: shared.uNight, uWet: shared.uWet, uTime: shared.uTime, uSign: { value: 1 }, uShut: { value: 0 }, uBoard: { value: new THREE.Vector4(...boardRect) } };   // uShut: the 营业中 boards are wiped while the shutters are down (game/seasons.js)
  const detail = new THREE.MeshStandardMaterial({ roughness: 0.8 }); detail.name = 'bld-detail'; detail.defines.SEE_THROUGH = '';
  detail.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aCol, aMat; varying vec4 vC2; flat varying vec4 vM2; varying vec2 vUv2; varying vec3 vWN2; ${COMMON_V}`).replace('#include <begin_vertex>', '#include <begin_vertex>\n vC2 = aCol; vM2 = aMat * 255.; vUv2 = uv; vWN2 = normal; vWP2 = (modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vC2; flat varying vec4 vM2; varying vec2 vUv2; varying vec3 vWN2; ${COMMON_V} uniform sampler2D uAtlas, uNoise; uniform float uNight, uWet, uTime, uSign, uShut; uniform vec4 uBoard; vec3 dEm; float dBump;`)
      .replace('#include <map_fragment>', /* glsl */`
      vec3 dc = pow(vC2.rgb, vec3(2.2)); float pt = floor(vM2.y + .5), em = floor(vM2.z + .5), ph = vM2.w / 255.; dEm = vec3(0.); dBump = 0.;
      vec4 nz = texture2D(uNoise, vec2(vWP2.x + vWP2.z, vWP2.y * .35 + vWP2.x * .3) * .19);
      if (pt > .5 && pt < 2.5) { vec4 tx = texture2D(uAtlas, vUv2); if (pt > 1.5) { if (tx.a < .45) discard; } else { dc = tx.rgb; if (uShut > .5 && vUv2.x > uBoard.x && vUv2.x < uBoard.z && vUv2.y > uBoard.y && vUv2.y < uBoard.w) dc = vec3(.022, .034, .03) * (.8 + .5 * tx.b); } }
      else if (pt < 3.5 && pt > 2.5) { float a = vUv2.x * 64. / .22, w = fwidth(a), k = smoothstep(.6, .15, w); dc *= 1. + .22 * k * sin(a * 6.2832); dBump = .5 * k * cos(a * 6.2832); dc *= .82 + .3 * nz.r; dc = mix(dc, vec3(.16, .07, .03), smoothstep(.62, .85, nz.a) * .5); }
      else if (pt < 4.5 && pt > 3.5) { vec4 l = texture2D(uNoise, vec2(vWP2.x + vWP2.y, vWP2.z - vWP2.y) * .55), l2 = texture2D(uNoise, vWP2.xz * 1.7 + vWP2.y); dc *= .35 + 1.5 * l.a * l2.a * 1.4; dBump = (l2.a - .5) * 1.6; }
      else if (pt > 5.5 && pt < 6.5) dc *= .72 + .45 * nz.g;
      else if (pt < .5 && em < .5) dc *= .86 + .24 * nz.g;
      if (em > .5) {
        if (em < 1.5) { dEm = dc * uNight * uSign * (1.5 + .5 * ph) * (ph > .97 ? .75 + .25 * step(.2, fract(sin(floor(uTime * 9.)) * 43.)) : 1.); dEm *= min(1., .8 / max(dot(dEm, vec3(.21, .72, .07)), 1e-3)); dEm += dc * .06; }   // white strokes stay below the bloom so that they stay strokes; reds and greens may still glow
        else if (em < 2.5) dEm = vec3(1., .68, .36) * 2.4 * uNight; else if (em < 3.5) dEm = vec3(1., .05, .03) * (.12 + 3.2 * smoothstep(.55, 1., sin(uTime * 2.2 + ph * 1.5)) * smoothstep(.15, .6, uNight));
        else if (em < 4.5) { float wv = .5 + .5 * sin(uTime * .3 + vWP2.y * .05 + ph * 40.); dEm = mix(vec3(1., .82, .58), .5 + .5 * cos(6.2832 * (vec3(0., .33, .62) + ph * 3. + vWP2.y * .006 + uTime * .013)), step(.35, ph)) * (.7 + 1.2 * wv) * uNight * 1.3; }
        else if (em < 5.5) dEm = vec3(.86, .94, 1.) * 2. * uNight;
        else { vec2 g = vUv2 * vec2(12., 7.); vec2 px = smoothstep(.0, .22, fract(vUv2 * vec2(160., 90.))); float t = uTime * .16 + ph * 9.; vec3 a = .5 + .5 * cos(6.2832 * (vec3(.02, .3, .55) + floor(t) * .37 + vUv2.x * .35)); float sw = smoothstep(.02, .0, abs(length((vUv2 - vec2(.5 + .3 * sin(t * 2.), .5)) * vec2(1.8, 1.)) - fract(t) * .9) - .09); float hill = step(vUv2.y, .3 + .12 * sin(vUv2.x * 9. + t * 3.) + .05 * sin(vUv2.x * 23. - t * 5.)); vec3 s2 = mix(a * (.35 + .65 * vUv2.y), a.zxy * .8, hill); s2 = mix(s2, vec3(1.), sw * .8); dEm = s2 * mix(.75, 1.5, uNight) * mix(1., px.x * px.y, .35); dc = vec3(.02); }
      }
      float dUp = step(.5, vWN2.y); diffuseColor.rgb = dc * (1. - .28 * uWet * dUp);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(vC2.a, min(vC2.a, .3), uWet * dUp * .8);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vM2.x / 255.;')
      .replace('#include <normal_fragment_maps>', 'if (dBump != 0.) normal = normalize(normal + dBump * (viewMatrix * vec4(normalize(vec3(vWN2.z, 0., -vWN2.x) + vec3(.001, 0., 0.)), 0.)).xyz);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += dEm;');
  };
  detail.customProgramCacheKey = () => 'bld-detail';
  const screen = new THREE.MeshStandardMaterial({ roughness: 0.3, transparent: true, depthWrite: false, side: THREE.DoubleSide }); screen.name = 'bld-screen'; screen.defines.SEE_THROUGH = '';
  screen.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aCol; attribute vec2 aUv; attribute float aKind; varying vec4 vC2; varying vec2 vU; flat varying float vK;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vC2 = aCol; vU = aUv; vK = aKind;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', /* glsl */`#include <common>
      varying vec4 vC2; varying vec2 vU; flat varying float vK; uniform sampler2D uNoise; uniform float uNight, uTime; float sR, sM; vec3 sEm;
      float ln(float x, float hw, float w){ w = max(w, 1e-4); x += hw; float d = 2. * hw; float a = x + .5 * w, b = x - .5 * w; return (floor(a) * d + min(fract(a), d) - floor(b) * d - min(fract(b), d)) / w; }`)
      .replace('#include <map_fragment>', /* glsl */`
      vec3 dc = pow(vC2.rgb, vec3(2.2)); float a = vC2.a; vec2 w = fwidth(vU); sR = .1; sM = 0.; sEm = vec3(0.);
      if (vK < .5) { float e = ln(vU.x / 1.5, .012, w.x / 1.5); a = mix(a, .75, e); sR = .06; sM = .35; }
      else if (vK < 1.5) { float b = max(ln(vU.x / .115, .075, w.x / .115), ln(vU.y / .62, .02, w.y / .62)); a *= b; sR = .5; sM = .5; }
      else if (vK < 2.5) { vec4 n = texture2D(uNoise, vU * .035), n2 = texture2D(uNoise, vU * vec2(.5, .06)); float s = max(ln(vU.x / 1.8, .02, w.x / 1.8), ln(vU.y / 1.9, .025, w.y / 1.9)); a = clamp(a + .12 * (n.r - .4) + .14 * s, 0., .97); dc *= .65 + .5 * n2.a; dc = mix(dc, dc * .45, s * .6); sR = .9; }
      else if (vK < 3.5) { float b = max(ln(vU.x / .13, .1, w.x / .13), ln((vU.y - 1.02) / 2., .022, w.y / 2.)); b = max(b, ln((vU.y - .12) / 2., .015, w.y / 2.)); a *= b; sR = .45; sM = .6; }
      else if (vK < 4.5) { vec2 q = vU; float f = smoothstep(0., .18, q.x) * smoothstep(1., .82, q.x) * pow(clamp(q.y, 0., 1.), 1.6); a = f * uNight * vC2.a; sEm = dc * 1.1; dc = vec3(0.); sR = 1.; }
      else { float b = max(ln((vU.x + vU.y) / .09, .1, (w.x + w.y) / .09), ln((vU.x - vU.y) / .09, .1, (w.x + w.y) / .09)); a *= b; sR = .5; sM = .5; }
      if (a < .004) discard; diffuseColor = vec4(dc, a);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = sR;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = sM;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += sEm;');
  };
  screen.customProgramCacheKey = () => 'bld-screen';
  return { detail, screen, uniforms };
}
