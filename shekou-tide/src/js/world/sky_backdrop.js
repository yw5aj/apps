// What lies beyond the playable box: 大南山 and the city to the north, the container port to the west, the bay bridge, 内伶仃 island and the Hong Kong hills.
// Two merged meshes (near, and a far one that follows the camera part of the way so it feels twice as distant) plus two point clouds of lights: 4 draw calls.
import * as THREE from 'three';
import { makeRng, smooth, clamp } from '../core/util.js';
import { hex } from './sky_palette.js';
import { ATM_GLSL, ATM_VEC4 } from './sky_shaders.js';

const HILL = 0, TOWER = 1, STEEL = 2, FLAT = 3;
function builder() {
  const P = [], N = [], C = [], U = [], K = [], I = [];
  const quad = (a, b, c, d, n, col, k, uv) => { const s = P.length / 3; for (const [i, v] of [a, b, c, d].entries()) { P.push(...v); N.push(...n); C.push(...col); K.push(k); U.push(...(uv ? uv[i] : [0, 0])); } I.push(s, s + 1, s + 2, s, s + 2, s + 3); };
  const box = (x, y0, z, hx, h, hz, yaw, col, k = TOWER, seed = 0) => {
    const c = Math.cos(yaw), s = Math.sin(yaw), pt = (lx, y, lz) => [x + lx * c + lz * s, y, z - lx * s + lz * c], nr = (lx, lz) => [lx * c + lz * s, 0, -lx * s + lz * c], y1 = y0 + h;
    const f = (x0, z0, x1, z1, nx, nz, L) => quad(pt(x0, y0, z0), pt(x1, y0, z1), pt(x1, y1, z1), pt(x0, y1, z0), nr(nx, nz), col, k, [[seed, 0], [seed + L, 0], [seed + L, h], [seed, h]]);
    f(-hx, hz, hx, hz, 0, 1, 2 * hx); f(hx, hz, hx, -hz, 1, 0, 2 * hz); f(hx, -hz, -hx, -hz, 0, -1, 2 * hx); f(-hx, -hz, -hx, hz, -1, 0, 2 * hz);
    quad(pt(-hx, y1, hz), pt(hx, y1, hz), pt(hx, y1, -hz), pt(-hx, y1, -hz), [0, 1, 0], col.map((v) => v * 0.8), k === TOWER ? STEEL : k);
  };
  const beam = (a, b, t, col) => {                                                     // square section strut from a to b
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), u = new THREE.Vector3().crossVectors(d, Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)).normalize(), v = new THREE.Vector3().crossVectors(d, u);
    const q = (o, i, j) => [o[0] + (u.x * i + v.x * j) * t, o[1] + (u.y * i + v.y * j) * t, o[2] + (u.z * i + v.z * j) * t];
    for (const [i, j, k, l, n] of [[-1, -1, 1, -1, v.clone().negate()], [1, -1, 1, 1, u], [1, 1, -1, 1, v], [-1, 1, -1, -1, u.clone().negate()]]) quad(q(a, i, j), q(b, i, j), q(b, k, l), q(a, k, l), [n.x, n.y, n.z], col, STEEL);
  };
  const grid = (nx, nz, fn, col, k = HILL) => {                                         // fn(u,v) → [x,y,z]; normals by finite differences
    const s = P.length / 3, a = new THREE.Vector3(), b = new THREE.Vector3(), e = 0.004;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const u = i / nx, v = j / nz, p = fn(u, v), pu = fn(u + e, v), pv = fn(u, v + e); a.set(pu[0] - p[0], pu[1] - p[1], pu[2] - p[2]); b.set(pv[0] - p[0], pv[1] - p[1], pv[2] - p[2]); a.cross(b).normalize(); if (a.y < 0) a.negate();
      P.push(...p); N.push(a.x, a.y, a.z); const c = typeof col === 'function' ? col(p) : col; C.push(...c); K.push(k); U.push(0, 0);
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const q = s + j * (nx + 1) + i; I.push(q, q + 1, q + nx + 2, q, q + nx + 2, q + nx + 1); }
  };
  const build = () => { const g = new THREE.BufferGeometry(), f = (n, a, s) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); f('position', P, 3); f('normal', N, 3); f('color', C, 3); f('uv', U, 2); f('aKind', K, 1); g.setIndex(I); return g; };
  return { box, beam, grid, quad, build };
}
const fract = (v) => v - Math.floor(v), h1 = (n) => fract(Math.sin(n * 12.9898) * 43758.5453);
const vnoise = (x) => { const i = Math.floor(x), f = x - i, t = f * f * (3 - 2 * f); return h1(i) * (1 - t) + h1(i + 1) * t; };
const vn2 = (x, z) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), h = (p, q) => h1(p + q * 57.3); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
const ridge = (x, o = 5) => { let s = 0, a = 0.5, w = 0; for (let i = 0; i < o; i++) { s += a * (1 - Math.abs(vnoise(x * 2 ** i + i * 17.3) * 2 - 1)); w += a; a *= 0.52; } return s / w; };

/** 大南山 height, metres, for world x,z. Shared with tests. */
export function nanshan(x, z) {
  const m = (cx, cz, rx, rz, h) => { const d = ((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2; return h * Math.exp(-d * 1.35); };
  const base = Math.max(m(-760, -2380, 900, 520, 338), m(-1560, -2250, 700, 480, 246), m(-140, -2540, 560, 420, 205), m(-2350, -2350, 760, 520, 172)); const n = vn2(x * 0.0042, z * 0.0042) * 0.55 + vn2(x * 0.011, z * 0.011) * 0.3 + vn2(x * 0.03, z * 0.03) * 0.15;
  return Math.max(0, base * (0.72 + 0.56 * n) - 14);
}

export function createBackdrop(scene, uniforms, lookU) {
  const rng = makeRng(4242), near = builder(), far = builder(), nl = [], fl = [];       // lights: x,y,z, r,g,b, size, blink
  const light = (L, x, y, z, c, s, blink = 0) => L.push(x, y, z, c[0], c[1], c[2], s, blink), RED = [1.6, 0.10, 0.05], WARM = hex('ffc27a', 1.5), WHITE = hex('fff0d8', 1.6);

  // Outer land, a hair below the real ground.
  const land = hex('5e6a58'), quay = hex('7d7f7c');
  for (const [x0, z0, x1, z1, c] of [[-4200, -4600, 2600, -1130, land], [-4200, -1130, -1017, 559, land], [-4200, 559, -1017, 2300, quay], [-1017, 711, -940.2, 1182, quay], [941, -1130, 1330, -452, land], [1330, -1700, 2600, -1130, land]])
    near.quad([x0, -0.35, z1], [x1, -0.35, z1], [x1, -0.35, z0], [x0, -0.35, z0], [0, 1, 0], c, FLAT);
  const forest = (p) => { const n = vn2(p[0] * 0.02, p[2] * 0.02), g = hex('3f5a37'), d = hex('5f7046'); return g.map((v, i) => v + (d[i] - v) * n); };
  near.grid(96, 26, (u, v) => { const x = -3300 + u * 4000, z = -1640 - v * 1500; return [x, nanshan(x, z) - 0.4, z]; }, forest);

  // City to the north, north-east (后海) and behind the port.
  const paint = ['b9bcbb', 'c9c2b6', 'a9b4bb', 'd2ccc2', '8fa2ad', 'c0b3a3', '9aa7a8'].map((h) => hex(h));
  const tower = (x, z, w, h, d, yaw) => { near.box(x, -0.3, z, w, h, d, yaw, rng.pick(paint).map((v) => v * rng.range(0.75, 1.05)), TOWER, Math.floor(rng() * 400) * 4); if (h > 60 && rng() < 0.45) near.box(x, h - 0.3, z, w * 0.45, rng.range(4, 9), d * 0.45, yaw, hex('8a8f90'), STEEL); if (h > 110) light(nl, x, h + 6, z, RED, 5, rng.range(0.1, 1)); };
  const scatter = (n, x0, x1, z0, z1, hf, yaw) => { for (let i = 0, k = 0; i < n && k < n * 6; k++) { const x = rng.range(x0, x1), z = rng.range(z0, z1); if (nanshan(x, z) > 6) continue; tower(x, z, rng.range(9, 20), hf(x, z), rng.range(8, 15), yaw + (rng() < 0.3 ? Math.PI / 2 : 0)); i++; } };
  scatter(62, -900, 930, -1620, -1185, () => rng() < 0.3 ? rng.range(75, 130) : rng.range(18, 62), 0.42);
  scatter(34, 200, 1300, -2300, -1650, () => rng.range(40, 150), 0.42); scatter(26, 960, 1300, -1120, -520, () => rng.range(40, 105), 0.3);
  scatter(46, 1250, 2550, -2900, -1500, (x, z) => 60 + 190 * Math.exp(-(((x - 1900) / 420) ** 2 + ((z + 2150) / 420) ** 2)) * rng.range(0.6, 1.1) + rng.range(0, 40), 0.25);
  for (let i = 0; i < 7; i++) near.box(1960, i * 48 - 0.3, -2120, 26 * (1 - (i / 8.2) ** 2 * 0.72), 48, 26 * (1 - (i / 8.2) ** 2 * 0.72), 0.25 + i * 0.03, hex('9fb2c0'), TOWER, i * 24); light(nl, 1960, 340, -2120, RED, 6, 0.5);
  scatter(40, -2300, -1080, -1000, 250, () => rng() < 0.25 ? rng.range(60, 105) : rng.range(14, 45), 0.6);

  // Container port: ship-to-shore cranes, stacks, two ships alongside.
  const crane = (x, z, yaw, up, col) => {
    const c = Math.cos(yaw), s = Math.sin(yaw), p = (a, y, b) => [x + a * c + b * s, y, z - a * s + b * c], t = 1.15;   // a: along the boom (towards the water), b: along the quay
    for (const b of [-9, 9]) { near.beam(p(-14, 0, b), p(-14, 46, b), t, col); near.beam(p(14, 0, b), p(14, 78, b * 0.55), t, col); near.beam(p(-14, 46, b), p(14, 46, b), t, col); near.beam(p(-14, 15, b), p(14, 15, b), 0.8, col); near.beam(p(-14, 46, b), p(14, 78, b * 0.55), 0.7, col); near.beam(p(-14, 15, b), p(14, 46, b), 0.5, col); }
    near.beam(p(-14, 15, -9), p(-14, 15, 9), 0.9, col); near.beam(p(14, 15, -9), p(14, 15, 9), 0.9, col); near.beam(p(14, 78, -5), p(14, 78, 5), 0.9, col);
    near.beam(p(-34, 47, 0), p(14, 47, 0), 1.7, col); const tip = up ? p(14 + 58 * Math.cos(up), 47 + 58 * Math.sin(up), 0) : p(74, 47, 0), midP = up ? p(14 + 30 * Math.cos(up), 47 + 30 * Math.sin(up), 0) : p(46, 47, 0);
    near.beam(p(14, 47, 0), tip, 1.4, col); near.beam(p(14, 78, 0), tip, 0.28, col); near.beam(p(14, 78, 0), midP, 0.28, col); near.beam(p(14, 78, 0), p(-34, 47, 0), 0.28, col); near.box(...p(-20, 48, 0), 7, 5.5, 3.4, yaw, hex('d8d8d2'), STEEL);
    light(nl, tip[0], tip[1] + 1, tip[2], RED, 4.5, rng.range(0.1, 1)); light(nl, x, 80, z, RED, 4.5, rng.range(0.1, 1)); for (const b of [-9, 9]) { const q = p(6, 44, b); light(nl, q[0], q[1], q[2], WHITE, 5); }
  };
  const CC = [hex('2f6fa8'), hex('c4472e'), hex('d9dcd8'), hex('2d7f86')];
  for (let i = 0; i < 7; i++) crane(-1330 - i * 62 - (i > 3 ? 90 : 0), 1230 + i * 38 + (i % 2) * 6, -Math.PI / 2 + 0.5, i % 3 === 1 ? 1.32 : 0, CC[i < 4 ? 0 : 1]);
  for (let i = 0; i < 6; i++) crane(-2080 - i * 85, 1820 + i * 40, -Math.PI / 2 + 0.45, i % 2 ? 1.32 : 0, CC[i % 2 ? 3 : 2]);
  const boxes = ['b0402e', '2f6b9a', '3d7d5a', 'c98a2e', 'cfd2cf', '7a3f63'].map((h) => hex(h));
  for (let r = 0; r < 9; r++) for (let k = 0; k < 13; k++) { if (rng() < 0.18) continue; near.box(-1110 - k * 42 - r * 10, -0.3, 760 + r * 44 - k * 5, 19, 2.6 * rng.int(2, 5), 6.2, 0.1, rng.pick(boxes).map((v) => v * rng.range(0.7, 1)), STEEL); }
  const ship = (x, z, yaw, L, col) => { const c = Math.cos(yaw), s = Math.sin(yaw), at = (a) => [x + a * c, z - a * s]; near.box(x, -1.6, z, L / 2, 15, 17, yaw, col, STEEL); for (let a = -L / 2 + 34; a < L / 2 - 12; a += 14) { const [px, pz] = at(a); near.box(px, 13, pz, 6.2, 2.6 * rng.int(3, 7), 15, yaw, rng.pick(boxes).map((v) => v * rng.range(0.75, 1)), STEEL); } const [bx, bz] = at(-L / 2 + 20); near.box(bx, 13, bz, 7, 32, 16, yaw, hex('dcdcd6'), TOWER, 8); light(nl, bx, 50, bz, WHITE, 6); };
  ship(-1470, 1420, -0.5, 270, hex('27384a')); ship(-2250, 2010, -0.45, 300, hex('5a2a26'));
  for (let i = 0; i < 26; i++) light(nl, -1100 - rng() * 1700, 30, 640 + rng() * 1000, WARM, 5.5);     // yard masts

  // Far side of the bay. Angles are compass degrees; the layers sit at 3.5–4.6 km and slide with the camera.
  const hills = (R, a0, a1, H, seed, col, peaks) => {
    const D = Math.PI / 180, env = (a) => smooth(a0, a0 + 9, a) * (1 - smooth(a1 - 9, a1, a));
    far.grid(150, 5, (u, v) => {
      const a = a0 + (a1 - a0) * u; let h = H * (0.30 + 0.75 * ridge(a * 0.085 + seed)); for (const [pa, ph, pw] of peaks) h += ph * Math.exp(-(((a - pa) / pw) ** 2)) * (0.8 + 0.4 * ridge(a * 0.3 + seed));
      const t = v < 0.8 ? v / 0.8 : 1, prof = Math.pow(t, 0.8) * (0.86 + 0.28 * vn2(a * 0.7 + seed * 9, v * 3.3)), y = v >= 1 ? h * env(a) * 0.96 : h * env(a) * clamp(prof, 0, 1), r = R + 480 * v; return [Math.sin(a * D) * r, y - 6 * (1 - t), -Math.cos(a * D) * r];
    }, col);
  };
  const green = hex('4a5f43');
  hills(4300, 58, 176, 190, 3.1, green, [[118, 150, 9], [146, 235, 7], [162, 120, 8]]);          // Castle Peak range
  hills(3700, 92, 154, 85, 8.7, green, [[132, 60, 8]]); hills(4650, 150, 214, 150, 5.2, green, [[186, 190, 9]]);   // Lantau, further off
  hills(4000, 222.5, 233, 60, 1.4, green, [[227.5, 115, 2.6]]); hills(4700, 262, 318, 60, 6.6, green, [[290, 60, 9]]);
  const place = (az, R) => [Math.sin(az * Math.PI / 180) * R, -Math.cos(az * Math.PI / 180) * R];
  for (let i = 0; i < 84; i++) { const g = i % 7, az = [96, 101, 108, 113, 121, 128, 138][g] + rng.range(-1.5, 1.5), [x, z] = place(az, 3620 + rng.range(-60, 60)); far.box(x, -2, z, rng.range(6, 9), rng.range(42, 98), rng.range(6, 9), rng() * 0.6, rng.pick(paint).map((v) => v * 0.62), TOWER, i * 12); }   // new-town slabs across the water
  for (let i = 0; i < 90; i++) { const [x, z] = place(rng.range(66, 172), 3560); light(fl, x, rng.range(2, 22), z, rng() < 0.7 ? WARM : WHITE, rng.range(3, 5.5)); }
  for (let i = 0; i < 26; i++) { const [x, z] = place(rng.range(268, 314), 4300); light(fl, x, rng.range(2, 12), z, WARM, 3.5); }

  // Bay bridge: long low deck, one leaning mast with its fan of stays.
  const A = place(74, 3300), B = place(112, 3500), L = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L, bp = (s, y) => [A[0] + dx * s, y, A[1] + dz * s], pale = hex('d5d8d6');
  far.beam(bp(0, 30), bp(L, 30), 2.2, pale); for (let s = 30; s < L; s += 90) far.beam(bp(s, -3), bp(s, 30), 1.8, pale); const M = L * 0.42; far.beam(bp(M, 0), bp(M + 46, 165), 3.2, pale); for (let k = 1; k <= 9; k++) { far.beam(bp(M + 14 + k * 3.4, 50 + k * 12), bp(M - 22 * k - 20, 31), 0.4, pale); if (k % 3 === 0) far.beam(bp(M + 44, 158), bp(M + 46 + k * 22, 31), 0.4, pale); }
  for (let s = 0; s < L; s += 45) light(fl, ...bp(s, 34), WARM, 4); light(fl, ...bp(M + 46, 168), RED, 6, 0.4); for (let k = 1; k < 8; k++) light(fl, ...bp(M + k * 5.7, k * 20), hex('7fd0ff', 1.4), 4);

  const u = { ...uniforms, ...lookU };
  const mat = new THREE.ShaderMaterial({
    uniforms: u, vertexColors: true, side: THREE.DoubleSide,
    vertexShader: `attribute float aKind; varying vec3 vP, vN, vCol; varying vec2 vUv2; varying float vK; void main() { vec4 w = modelMatrix * vec4( position, 1.0 ); vP = w.xyz; vN = normal; vCol = color; vUv2 = uv; vK = aKind; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vP, vN, vCol; varying vec2 vUv2; varying float vK; uniform vec4 uAtm[ ${ATM_VEC4} ]; uniform vec3 uKeyDir, uKeyC, uHemiS, uHemiG; uniform float uNight, uDistMul; uniform sampler2D uNoise; ${ATM_GLSL}
      float hh( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
      void main() {
        vec3 n = normalize( vN ), col = vCol, e = vec3( 0.0 ); vec3 ray = vP - cameraPosition; float dist = length( ray );
        if ( vK < 0.5 ) { vec2 q = vP.xz * 0.0045 + vP.y * 0.003; float a = texture2D( uNoise, q ).g, b = texture2D( uNoise, q + vec2( 0.012, 0.006 ) ).g, c = texture2D( uNoise, q * 5.0 ).a; n = normalize( n + vec3( ( a - b ) * 3.0, 0.0, ( a - 0.5 ) * 0.9 ) ); col *= 0.7 + 0.35 * a + 0.35 * c; }
        else if ( vK < 1.5 ) {
          vec2 g = vUv2 / vec2( 3.6, 3.3 ), id = floor( g ), f = fract( g ); float aa = clamp( max( fwidth( g.x ), fwidth( g.y ) ) * 1.4 - 0.35, 0.0, 1.0 );
          float w = mix( step( 0.16, f.x ) * step( f.x, 0.84 ) * step( 0.22, f.y ) * step( f.y, 0.82 ), 0.42, aa ); col = mix( col, vec3( 0.05, 0.075, 0.095 ) + uHemiS * 0.22, w * 0.8 );
          float r = hh( id + floor( vUv2.x * 0.001 ) ), on = step( 0.60, r ) * step( hh( vec2( id.y, 3.0 ) ), 0.93 ); e = mix( vec3( 1.0, 0.72, 0.40 ), vec3( 0.80, 0.90, 1.0 ), step( 0.86, r ) ) * w * mix( on, 0.36, aa ) * uNight * 0.8;
          e += vec3( 1.0, 0.6, 0.3 ) * uNight * 0.12 * exp( - vP.y * 0.07 );
        } else if ( vK > 2.5 ) { float a = texture2D( uNoise, vP.xz * 0.006 ).r; col *= 0.7 + 0.6 * a; e = vec3( 0.10, 0.055, 0.022 ) * uNight * ( 0.3 + a ); }
        vec3 l = uKeyC * max( dot( n, uKeyDir ), 0.0 ) + mix( uHemiG, uHemiS, n.y * 0.5 + 0.5 );
        vec3 c = col * l / 3.14159 + e; vec3 d = ray / dist; float k = atmFog( dist * uDistMul, cameraPosition.y, vP.y );
        gl_FragColor = vec4( mix( c, atmHaze( d ), k ), 1.0 );
      }`,
  });
  const matFar = mat.clone(); for (const k in u) matFar.uniforms[k] = u[k]; mat.uniforms = { ...u, uDistMul: { value: 1 } }; matFar.uniforms = { ...u, uDistMul: { value: 1.05 } };
  const pts = (arr, follow) => {
    const g = new THREE.BufferGeometry(), n = arr.length / 8, P = new Float32Array(n * 3), C = new Float32Array(n * 3), S = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) { P[i * 3 + j] = arr[i * 8 + j]; C[i * 3 + j] = arr[i * 8 + 3 + j]; } S[i * 2] = arr[i * 8 + 6]; S[i * 2 + 1] = arr[i * 8 + 7]; }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aC', new THREE.BufferAttribute(C, 3)); g.setAttribute('aS', new THREE.BufferAttribute(S, 2));
    const m = new THREE.ShaderMaterial({ uniforms: { ...u, uScale: scaleU }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec3 aC; attribute vec2 aS; varying vec3 vC; uniform float uNight, uTime, uScale; uniform vec4 uAtm[ ${ATM_VEC4} ]; void main() { vec4 w = modelMatrix * vec4( position, 1.0 ); float d = distance( w.xyz, cameraPosition ), bl = aS.y > 0.0 ? smoothstep( 0.35, 0.6, sin( uTime * 2.6 + aS.y * 40.0 ) * 0.5 + 0.5 ) : 0.85 + 0.15 * sin( uTime * 3.0 + position.x ); vC = aC * bl * uNight * exp( - uAtm[ 0 ].w * d * 0.6 ); gl_Position = uNight < 0.02 ? vec4( 2.0, 2.0, 2.0, 1.0 ) : projectionMatrix * viewMatrix * w; gl_PointSize = max( 1.6, aS.x * uScale * ( ${follow ? '0.9' : '0.55 + 900.0 / d * 0.5'} ) ); }`,
      fragmentShader: `varying vec3 vC; void main() { float r = length( gl_PointCoord - 0.5 ) * 2.0, a = max( 0.0, 1.0 - r ); gl_FragColor = vec4( vC * a * a * 1.6, 1.0 ); }` });
    const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 800; return o;
  };
  const scaleU = { value: 1 }, meshN = new THREE.Mesh(near.build(), mat), meshF = new THREE.Mesh(far.build(), matFar), pN = pts(nl, false), pF = pts(fl, true), list = [meshN, meshF, pN, pF];
  for (const m of list) { m.frustumCulled = false; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'backdrop'; scene.add(m); } meshN.renderOrder = 990; meshF.renderOrder = 991;
  return {
    list, tris: (meshN.geometry.index.count + meshF.geometry.index.count) / 3,
    update(cam, height) { scaleU.value = height / 720; const x = cam.position.x * 0.55, z = cam.position.z * 0.55; for (const m of [meshF, pF]) { m.position.set(x, 0, z); m.updateMatrix(); m.matrixWorldNeedsUpdate = true; } },
    dispose() { for (const m of list) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); } },
  };
}
