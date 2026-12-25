// Everything around the cars that is not the car: tyre smoke, dust, spray, sparks, chips, lamp halos, headlight beam cards, contact shadows.
// Four instanced draws in total, fixed-size ring buffers, no allocation per frame.
import * as THREE from 'three';
import { clamp, lerp } from '../core/util.js';

const BILL_V = /* glsl */`
attribute vec4 iPos, iCol, iDir; varying vec2 vUvS; varying vec4 vC; varying float vK;
#include <common>
#include <fog_pars_vertex>
void main() {
  vUvS = position.xy; vC = iCol; vK = 1.0; vec4 c = viewMatrix * vec4( iPos.xyz, 1.0 ); vec2 q = position.xy; float len = length( iDir.xyz );
  #ifdef SMOKE
    len = 0.0;                                                                   // iDir.x carries the height of the ground the puff was born on
  #endif
  if ( len > 0.001 ) { vec3 d = ( viewMatrix * vec4( iDir.xyz, 0.0 ) ).xyz; vec2 a = normalize( d.xy + vec2( 1e-5 ) ), b = vec2( - a.y, a.x ); c.xyz += d * position.y * 0.5; c.xy += b * q.x * iPos.w + a * q.y * iPos.w; }
  else { float s = sin( iDir.w ), k = cos( iDir.w ); c.xy += vec2( q.x * k - q.y * s, q.x * s + q.y * k ) * iPos.w; }
  #ifdef SMOKE
    vK = ( vec4( c.xyz, 0.0 ) * viewMatrix ).y + cameraPosition.y - iDir.x;
  #endif
  vec4 mvPosition = c; gl_Position = projectionMatrix * c;
  #include <fog_vertex>
}`;
const SMOKE_F = /* glsl */`
varying vec2 vUvS; varying vec4 vC; varying float vK; uniform sampler2D uTex; uniform vec3 uAmb;
#include <common>
#include <fog_pars_fragment>
void main() { float r = length( vUvS ); vec4 n = texture2D( uTex, vUvS * 0.5 + 0.5 ); float a = n.a * vC.a * smoothstep( 1.0, 0.35, r ) * smoothstep( 0.0, 0.42, vK ); if ( a < 0.004 ) discard; gl_FragColor = vec4( vC.rgb * uAmb * ( 0.72 + 0.4 * n.r ), a );
  #include <fog_fragment>
}`;
const GLOW_F = /* glsl */`
varying vec2 vUvS; varying vec4 vC; varying float vK;
void main() { float r = length( vUvS ), g = max( 0.0, 1.0 - r ); gl_FragColor = vec4( vC.rgb * ( g * g * g * 0.8 + smoothstep( 0.35, 0.0, r ) * 0.7 ) * vC.a, 1.0 ); }`;

function smokeTex() {
  const n = 128, cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d'); let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 40, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, q = 10 + r() * 20, c = Math.round(120 + r() * 135 - (y - 64) * 0.8), h = g.createRadialGradient(x, y, 0, x, y, q); h.addColorStop(0, `rgba(${c},${c},${c},.3)`); h.addColorStop(1, `rgba(${c},${c},${c},0)`); g.fillStyle = h; g.fillRect(0, 0, n, n); }
  const t = new THREE.CanvasTexture(cv); t.premultiplyAlpha = false; return t;
}
function billboards(cap, mat, order) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const A = {};
  for (const k of ['iPos', 'iCol', 'iDir']) { A[k] = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); A[k].setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, A[k]); }
  g.instanceCount = 0; const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = order; m.matrixAutoUpdate = false; return { m, g, P: A.iPos.array, C: A.iCol.array, D: A.iDir.array, A, n: 0, cap };
}

export function createVehicleFx(ctx) {
  const root = new THREE.Group(); root.name = 'vehicle-fx'; ctx.scene.add(root); const low = ctx.quality?.name === 'low', NS = low ? 110 : 260, NK = low ? 90 : 220;
  const fogU = THREE.UniformsUtils.clone(THREE.UniformsLib.fog), amb = { value: new THREE.Vector3(1, 1, 1) };
  const smoke = billboards(NS, new THREE.ShaderMaterial({ defines: { SMOKE: '' }, vertexShader: BILL_V, fragmentShader: SMOKE_F, uniforms: { ...fogU, uTex: { value: smokeTex() }, uAmb: amb }, transparent: true, depthWrite: false, fog: true }), 6);
  const glow = billboards(NK + 320, new THREE.ShaderMaterial({ vertexShader: BILL_V, fragmentShader: GLOW_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), 7); root.add(smoke.m, glow.m);
  // particle state: x y z vx vy vz age life size0 size1 r g b a spin kind
  const F = 16, S = new Float32Array(NS * F), K = new Float32Array(NK * F); let si = 0, ki = 0; S.fill(0); K.fill(0);
  const put = (B, i, x, y, z, vx, vy, vz, life, s0, s1, r, g, b, a, spin) => { const o = i * F; B[o] = x; B[o + 1] = y; B[o + 2] = z; B[o + 3] = vx; B[o + 4] = vy; B[o + 5] = vz; B[o + 6] = 0; B[o + 7] = life; B[o + 8] = s0; B[o + 9] = s1; B[o + 10] = r; B[o + 11] = g; B[o + 12] = b; B[o + 13] = a; B[o + 14] = spin; B[o + 15] = y - 0.1; };
  const rnd = (a) => (Math.random() - 0.5) * 2 * a;

  // contact shadows: soft dark cards under each car (independent of shadow maps, so parked cars never float)
  const blobs = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4( position, 1.0 ); }', fragmentShader: 'varying vec2 vP; void main(){ vec2 q = max( abs( vP ) - vec2( 0.62, 0.74 ), 0.0 ) / vec2( 0.38, 0.26 ); float a = 1.0 - smoothstep( 0.0, 1.0, length( q ) ); gl_FragColor = vec4( 0.0, 0.0, 0.0, a * 0.62 ); }' }), 90); blobs.count = 0; blobs.frustumCulled = false; blobs.renderOrder = 1; blobs.instanceMatrix.setUsage(THREE.DynamicDrawUsage); root.add(blobs);
  // headlight beams: two crossed cards per lamp pair, fading forward
  const bg = new THREE.BufferGeometry(); { const p = [], u = [], ix = []; for (const [ax, ay] of [[1, 0], [0, 1]]) { const o = p.length / 3; for (const [s, t] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { const w = lerp(0.08, 1, t) * s; p.push(w * ax * 1.5, w * ay * 0.55 - t * 0.35, t); u.push(s, t); } ix.push(o, o + 1, o + 2, o, o + 2, o + 3); } bg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); bg.setIndex(ix); }
  const beams = new THREE.InstancedMesh(bg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uI: { value: 0 } }, vertexShader: 'varying vec2 vP; varying vec3 vV; void main(){ vP = uv; vec4 w = instanceMatrix * vec4( position, 1.0 ); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'varying vec2 vP; varying vec3 vV; uniform float uI; void main(){ float e = 1.0 - abs( vP.x ), f = ( 1.0 - vP.y ); float n = smoothstep( 0.5, 6.0, length( vV ) ); gl_FragColor = vec4( vec3( 1.0, 0.92, 0.78 ) * e * e * f * f * smoothstep( 0.0, 0.06, vP.y ) * uI * n, 1.0 ); }' }), 60); beams.count = 0; beams.frustumCulled = false; beams.renderOrder = 7; beams.instanceMatrix.setUsage(THREE.DynamicDrawUsage); root.add(beams);

  const M = new THREE.Matrix4(); let halos = 0;
  const api = {
    root, maxBlobs: 90,
    /** kind: 'tyre' | 'dust' | 'spray' | 'engine' | 'fire' | 'boost' */
    puff(kind, x, y, z, vx = 0, vz = 0, k = 1) {
      si = (si + 1) % NS; const j = 0.18;
      if (kind === 'tyre') put(S, si, x + rnd(j), y + 0.1, z + rnd(j), vx * 0.25 + rnd(0.5), 0.5 + Math.random() * 0.7, vz * 0.25 + rnd(0.5), 0.9 + Math.random() * 0.8, 0.28, 1.5 + k * 0.9, 0.88, 0.88, 0.9, 0.42 * k, rnd(1.6));
      else if (kind === 'dust') put(S, si, x + rnd(j), y + 0.1, z + rnd(j), vx * 0.3 + rnd(0.6), 0.5 + Math.random() * 0.6, vz * 0.3 + rnd(0.6), 0.8 + Math.random() * 0.9, 0.25, 1.6, 0.62, 0.52, 0.38, 0.36 * k, rnd(1.2));
      else if (kind === 'spray') put(S, si, x + rnd(j), y + 0.08, z + rnd(j), vx * 0.4 + rnd(0.7), 1 + Math.random() * 1.1, vz * 0.4 + rnd(0.7), 0.45 + Math.random() * 0.35, 0.15, 1.0, 1.35, 1.45, 1.55, 0.26 * k, rnd(1));
      else if (kind === 'engine') put(S, si, x + rnd(0.2), y, z + rnd(0.2), vx * 0.5 + rnd(0.3), 1.3 + Math.random() * 0.8, vz * 0.5 + rnd(0.3), 1.4 + Math.random(), 0.22, 1.7, lerp(0.75, 0.1, k), lerp(0.75, 0.1, k), lerp(0.77, 0.11, k), 0.42, rnd(1)), S[si * F + 15] = y - 2;
      else if (kind === 'chip') put(S, si, x, y, z, vx + rnd(2), 2 + Math.random() * 2, vz + rnd(2), 0.7, 0.05, 0.04, 0.12, 0.13, 0.15, 1, rnd(9)), S[si * F + 15] = y - 0.72;
    },
    spark(x, y, z, vx, vy, vz, k = 1, r = 1, g = 0.62, b = 0.22) { ki = (ki + 1) % NK; put(K, ki, x, y, z, vx, vy, vz, 0.25 + Math.random() * 0.4, 0.018 * k, 0.01, r * 5, g * 5, b * 5, 1, 0); },
    sparks(x, y, z, nx, nz, vx, vz, n) { for (let i = 0; i < n; i++) api.spark(x + rnd(0.2), y + rnd(0.25), z + rnd(0.2), nx * (1 + Math.random() * 4) + vx * (0.2 + Math.random() * 0.7) + rnd(1.5), 1 + Math.random() * 4, nz * (1 + Math.random() * 4) + vz * (0.2 + Math.random() * 0.7) + rnd(1.5)); },
    flame(x, y, z, vx, vz, blue) { ki = (ki + 1) % NK; put(K, ki, x + rnd(0.04), y + rnd(0.04), z + rnd(0.04), vx, 0, vz, 0.09 + Math.random() * 0.05, 0.13, 0.02, blue ? 0.7 : 3, blue ? 2 : 1.3, blue ? 4.5 : 0.3, 1, 0); },
    begin() { halos = 0; blobs.count = 0; beams.count = 0; },
    halo(x, y, z, size, r, g, b, a) { const i = halos; if (i >= 320) return; halos++; const o = i * 4, G = glow; G.P[o] = x; G.P[o + 1] = y; G.P[o + 2] = z; G.P[o + 3] = size; G.C[o] = r; G.C[o + 1] = g; G.C[o + 2] = b; G.C[o + 3] = a; G.D[o] = G.D[o + 1] = G.D[o + 2] = G.D[o + 3] = 0; },
    blob(m) { if (blobs.count < 90) blobs.setMatrixAt(blobs.count++, m); }, beam(m) { if (beams.count < 60) beams.setMatrixAt(beams.count++, m); },
    end(dt) {
      const sun = ctx.sun, n = sun?.night || 0; const k = lerp(0.95, 0.34, n) * lerp(1, 0.6, ctx.weather?.rain || 0); amb.value.set(k * lerp(1, sun.color?.r ?? 1, 0.25), k * lerp(1, sun.color?.g ?? 1, 0.25), k * lerp(1.03, sun.color?.b ?? 1, 0.2)); beams.material.uniforms.uI.value = 0.1 * n * (1 + (ctx.weather?.rain || 0));
      let c = 0; for (let i = 0; i < NS; i++) { const o = i * F; if (S[o + 7] <= 0) continue; const t = (S[o + 6] += dt) / S[o + 7]; if (t >= 1) { S[o + 7] = 0; continue; } const dr = Math.exp(-2 * dt); S[o + 3] *= dr; S[o + 5] *= dr; if (S[o + 9] < S[o + 8]) S[o + 4] -= 9.8 * dt; else S[o + 4] *= Math.exp(-0.8 * dt); S[o] += S[o + 3] * dt; S[o + 1] = Math.max(S[o + 15] + 0.03, S[o + 1] + S[o + 4] * dt); S[o + 2] += S[o + 5] * dt;
        const q = c * 4; smoke.P[q] = S[o]; smoke.P[q + 1] = S[o + 1]; smoke.P[q + 2] = S[o + 2]; smoke.P[q + 3] = lerp(S[o + 8], S[o + 9], 1 - (1 - t) * (1 - t)); smoke.C[q] = S[o + 10]; smoke.C[q + 1] = S[o + 11]; smoke.C[q + 2] = S[o + 12]; smoke.C[q + 3] = S[o + 13] * clamp(t * 9) * (1 - t) * (1 - t * 0.4); smoke.D[q] = S[o + 15]; smoke.D[q + 1] = smoke.D[q + 2] = 0; smoke.D[q + 3] = S[o + 14] * (0.4 + t); c++; }
      flush(smoke, c); c = halos;
      for (let i = 0; i < NK; i++) { const o = i * F; if (K[o + 7] <= 0) continue; const t = (K[o + 6] += dt) / K[o + 7]; if (t >= 1) { K[o + 7] = 0; continue; } if (K[o + 8] < 0.1) K[o + 4] -= 9.8 * dt; K[o] += K[o + 3] * dt; K[o + 1] += K[o + 4] * dt; K[o + 2] += K[o + 5] * dt; if (K[o + 8] < 0.1 && K[o + 1] < K[o + 15] - 0.4 && K[o + 4] < 0) K[o + 4] *= -0.4;
        const q = c * 4, st = K[o + 8] < 0.1 ? 0.035 : 0.02; glow.P[q] = K[o]; glow.P[q + 1] = K[o + 1]; glow.P[q + 2] = K[o + 2]; glow.P[q + 3] = lerp(K[o + 8], K[o + 9], t); glow.C[q] = K[o + 10]; glow.C[q + 1] = K[o + 11]; glow.C[q + 2] = K[o + 12]; glow.C[q + 3] = 1 - t * t; glow.D[q] = K[o + 3] * st; glow.D[q + 1] = K[o + 4] * st; glow.D[q + 2] = K[o + 5] * st; glow.D[q + 3] = 0; c++; }
      flush(glow, c); blobs.instanceMatrix.needsUpdate = true; beams.instanceMatrix.needsUpdate = true; blobs.visible = blobs.count > 0; beams.visible = beams.count > 0 && n > 0.05;
    },
    get live() { return smoke.g.instanceCount; },
  };
  function flush(b, c) { b.g.instanceCount = c; b.m.visible = c > 0; for (const k of ['iPos', 'iCol', 'iDir']) { const a = b.A[k]; a.clearUpdateRanges(); a.addUpdateRange(0, c * 4); a.needsUpdate = c > 0; } }
  void M; return api;
}
