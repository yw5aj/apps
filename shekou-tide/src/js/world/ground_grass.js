// Grass blades near the player. A fixed patch of instances wraps around the camera in the vertex shader and asks the ground class map where lawns are,
// so there is no streaming and no per-frame CPU cost.
import * as THREE from 'three';
import { makeRng } from '../core/util.js';
import { M, STEP } from './ground_field.js';

export function createTufts(ctx, shared, F) {
  const k = ctx.quality.foliage; if (ctx.quality.name === 'low') return null; const SIZE = ctx.quality.name === 'medium' ? 26 : 32, n = Math.round((ctx.quality.name === 'medium' ? 1800 : 6200) * Math.min(1.3, k)), rng = makeRng(5), pos = [], nor = [], tip = [], idx = [];
  for (let b = 0; b < 4; b++) { const a = b * 1.9, r = 0.05 + 0.035 * b, x = Math.cos(a * 2.3) * r, z = Math.sin(a * 2.3) * r, c = Math.cos(a), s = Math.sin(a), w = 0.015, h = 0.10 + 0.05 * ((b * 7) % 5) / 4, l = 0.03 + 0.02 * (b % 3), v = pos.length / 3; for (const [u, y, t] of [[-1, 0, 0], [1, 0, 0], [-0.7, 0.55, 0.55], [0.7, 0.55, 0.55], [0, 1, 1]]) { pos.push(x + c * w * u - s * l * t * t * 2, y * h, z + s * w * u + c * l * t * t * 2); nor.push(0, 1, 0); tip.push(t); } idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2, v + 2, v + 3, v + 4); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aTip', new THREE.Float32BufferAttribute(tip, 1)); g.setIndex(idx); const o = new Float32Array(n * 4); for (let i = 0; i < n; i++) { o[i * 4] = rng() * SIZE; o[i * 4 + 1] = rng() * SIZE; o[i * 4 + 2] = rng(); o[i * 4 + 3] = rng(); } g.setAttribute('aO', new THREE.InstancedBufferAttribute(o, 4)); g.instanceCount = n;
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, side: THREE.DoubleSide }), uCam = { value: new THREE.Vector3() }; mat.name = 'tufts';
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uGInfo: shared.uGInfo, uGOrg: shared.uGOrg, uTime: shared.uTime, uGMacro: shared.uGMacro, uCam });
    s.vertexShader = `attribute float aTip; attribute vec4 aO; uniform sampler2D uGInfo, uGMacro; uniform vec4 uGOrg; uniform float uTime; uniform vec3 uCam; varying vec3 vTc;\n` + s.vertexShader.replace('#include <begin_vertex>', `
      vec2 b = aO.xy + floor( ( uCam.xz - aO.xy ) / ${SIZE.toFixed(1)} + 0.5 ) * ${SIZE.toFixed(1)}; vec4 inf = texelFetch( uGInfo, ivec2( ( b - uGOrg.xy ) * uGOrg.zw * vec2( textureSize( uGInfo, 0 ) ) ), 0 ); int cl = int( inf.g * 255.0 + 0.5 );
      float d = distance( b, uCam.xz ), on = ( cl == ${M.GRASS} || cl == ${M.FOREST} ) && inf.a > 0.5 ? 1.0 : 0.0;
      // stay off borders: all four neighbours have to be lawn too
      for ( int i = 0; i < 4; i ++ ) { vec2 q = b + vec2( i == 0 ? 1.3 : i == 1 ? -1.3 : 0.0, i == 2 ? 1.3 : i == 3 ? -1.3 : 0.0 ); int c2 = int( texelFetch( uGInfo, ivec2( ( q - uGOrg.xy ) * uGOrg.zw * vec2( textureSize( uGInfo, 0 ) ) ), 0 ).g * 255.0 + 0.5 ); if ( c2 != cl ) on = 0.0; }
      vec4 mc = textureLod( uGMacro, b / 23.0, 1.0 ); float sc = on * smoothstep( ${(SIZE / 2).toFixed(1)}, ${(SIZE / 2 - 9).toFixed(1)}, d ) * ( 0.55 + 0.8 * aO.z ) * ( 0.6 + 0.8 * mc.g ), a = aO.w * 6.283, ca = cos( a ), sa = sin( a );
      vec3 transformed = vec3( position.x * ca - position.z * sa, position.y, position.x * sa + position.z * ca ) * sc; float sway = sin( uTime * 1.9 + b.x * 0.4 + b.y * 0.27 ) * 0.5 + sin( uTime * 4.3 + b.x * 1.7 ) * 0.2; transformed.xz += vec2( 0.03, 0.018 ) * sway * aTip * aTip * sc; transformed += vec3( b.x, 0.14, b.y );
      vTc = mix( vec3( 0.030, 0.055, 0.012 ), mix( vec3( 0.098, 0.150, 0.030 ), vec3( 0.165, 0.160, 0.058 ), step( 0.9, aO.w ) ), aTip ) * ( 0.75 + 0.5 * mc.g );`);
    s.fragmentShader = 'varying vec3 vTc;\n' + s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.rgb = vTc;').replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;');
  };
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.castShadow = false; mesh.name = 'tufts'; void F; void STEP; let on = false, wait = 0;
  return { mesh, update(dt) { const c = ctx.camera.position; uCam.value.copy(c); wait -= dt; if (wait <= 0) { wait = 0.4; on = false; for (let i = -2; i <= 2 && !on; i++) for (let j = -2; j <= 2 && !on; j++) { const k2 = F.classAt(c.x + i * SIZE / 5, c.z + j * SIZE / 5); on = k2 === M.GRASS || k2 === M.FOREST; } } mesh.visible = on && c.y < 40; } };
}
