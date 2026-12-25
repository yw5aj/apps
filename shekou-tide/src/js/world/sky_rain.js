// Rain streaks and ground splashes. Everything moves in the vertex shader; the CPU only touches a few uniforms.
import * as THREE from 'three';
import { makeRng } from '../core/util.js';
import { ATM_VEC4 } from './sky_shaders.js';

const COUNT = { low: 900, medium: 1800, high: 3600, ultra: 6000 };
export function createRain(scene, uniforms, quality) {
  const max = COUNT.ultra, rng = makeRng(77), seeds = new Float32Array(max * 4); for (let i = 0; i < seeds.length; i++) seeds[i] = rng();
  const mk = (n) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 4)); g.instanceCount = n; return g; };
  const u = { uAtm: uniforms.uAtm, uGlowMap: uniforms.uGlowMap, uTime: uniforms.uTime, uAmount: { value: 0 }, uVel: { value: new THREE.Vector3(1.5, -15, 0.8) }, uOff: { value: new THREE.Vector3() }, uCam: { value: new THREE.Vector3() }, uSky: { value: new THREE.Color() }, uFloor: { value: 0 }, uPx: { value: 0.0015 }, uIn: { value: new THREE.Vector4(0, 0, 0, 0) }, uInR: { value: new THREE.Vector4(0, 1, 0, 0) } };
  const lamp = `uniform vec4 uAtm[ ${ATM_VEC4} ]; uniform sampler2D uGlowMap; vec3 lampAt( vec3 p ) { vec3 l = texture2D( uGlowMap, ( p.xz - uAtm[ 5 ].xy ) * uAtm[ 5 ].zw ).rgb; return l * l * uAtm[ 4 ].w; }`;
  const streak = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `attribute vec4 aSeed; uniform vec4 uIn, uInR; uniform float uTime, uAmount, uPx; uniform vec3 uVel, uOff, uCam, uSky; varying float vA; varying vec2 vQ; varying vec3 vC; ${lamp}
      const vec3 B = vec3( 34.0, 20.0, 34.0 );
      void main() { float k = 0.85 + 0.3 * aSeed.w; vec3 v = uVel * k; vec3 p = mod( aSeed.xyz * B + uOff * k - uCam, B ) - B * 0.5; p.y += 3.0; float d = length( p );
        vec3 dir = normalize( v ), side = normalize( cross( dir, normalize( p ) + 1e-4 ) ); float len = ( 0.35 + 0.5 * aSeed.w ) * length( v ) / 15.0, w = max( 0.0035, d * uPx );
        vec3 q = p + dir * ( position.y - 0.5 ) * len + side * position.x * w; vA = step( aSeed.w * 0.97, uAmount + 0.05 ) * smoothstep( 0.5, 2.5, d ) * smoothstep( 17.0, 9.0, d ) * min( 1.0, 0.0045 / w + 0.35 ); vQ = position.xy;
        if ( uInR.z > 0.0 ) { vec3 c = p + uCam - uIn.xyz; if ( c.y < uIn.w && abs( c.x * uInR.y - c.z * uInR.x ) < uInR.z && abs( c.x * uInR.x + c.z * uInR.y ) < uInR.w ) vA = 0.0; }   // dry under the roof of the bus or car you sit in
        vC = uSky + lampAt( q + uCam ) * 0.55 * exp( - max( q.y + uCam.y - 4.0, 0.0 ) * 0.25 ); gl_Position = projectionMatrix * viewMatrix * vec4( q + uCam, 1.0 ); if ( vA <= 0.0 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); }`,
    fragmentShader: `varying float vA; varying vec2 vQ; varying vec3 vC; void main() { float a = max( 0.0, 1.0 - vQ.x * vQ.x ) * smoothstep( 0.0, 0.35, vQ.y ) * smoothstep( 1.0, 0.7, vQ.y ); gl_FragColor = vec4( vC, a * vA * 0.6 ); }`,
  });
  const ring = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    vertexShader: `attribute vec4 aSeed; uniform float uTime, uAmount, uFloor; uniform vec3 uCam, uSky; varying float vA; varying vec2 vQ; varying vec3 vC; ${lamp}
      float h( float n ) { return fract( sin( n ) * 43758.5453 ); }
      void main() { float per = 0.32 + 0.25 * aSeed.w, t = uTime / per + aSeed.x * 9.0, k = floor( t ), life = t - k; vec2 o = vec2( h( k * 1.7 + aSeed.y * 311.0 ), h( k * 2.3 + aSeed.z * 173.0 ) ) * 26.0;
        vec2 p = mod( o - uCam.xz, 26.0 ) - 13.0; float r = mix( 0.02, 0.11 + 0.06 * aSeed.z, life ); vec3 w = vec3( p.x + uCam.x + position.x * r, uFloor + ( aSeed.w > 0.5 ? 0.03 : 0.175 ), p.y + uCam.z + ( position.y * 2.0 - 1.0 ) * r );
        vA = ( 1.0 - life ) * step( aSeed.y, uAmount ) * smoothstep( 13.0, 8.0, length( p ) ); vQ = vec2( position.x, position.y * 2.0 - 1.0 ); vC = uSky * 1.3 + lampAt( w ) * 0.9; gl_Position = projectionMatrix * viewMatrix * vec4( w, 1.0 ); if ( vA <= 0.0 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); }`,
    fragmentShader: `varying float vA; varying vec2 vQ; varying vec3 vC; void main() { float r = length( vQ ), a = smoothstep( 1.0, 0.86, r ) * smoothstep( 0.55, 0.85, r ) + 0.6 * smoothstep( 0.25, 0.0, r ); gl_FragColor = vec4( vC, a * vA * 0.5 ); }`,
  });
  const a = new THREE.Mesh(mk(COUNT[quality] || 1800), streak), b = new THREE.Mesh(mk((COUNT[quality] || 1800) >> 2), ring);
  for (const m of [a, b]) { m.frustumCulled = false; m.visible = false; m.renderOrder = 900; m.matrixAutoUpdate = false; m.userData.noAO = true; scene.add(m); }
  let cover = 0, count = COUNT[quality] || 1800, gale = 0; const V0 = new THREE.Vector3(1.5, -15, 0.8);
  return {
    meshes: [a, b],
    /** Typhoon: {x,z,strength} bends the streaks and thickens the rain. The travelled path is integrated on the CPU, so gusts never make drops jump. */
    setWind(w) { gale = Math.max(0, (w?.strength || 0) - 0.2) * 1.25; const h = 22 * gale; u.uVel.value.set(V0.x + (w ? w.x * h : 0), V0.y - 3 * gale, V0.z + (w ? w.z * h : 0)); a.geometry.instanceCount = Math.min(max, Math.round(count * (1 + 1.3 * gale))); },
    /** The vehicle whose roof is over the camera, or null. */
    under(v) { const r = u.uInR.value; if (!v) { r.z = 0; return; } u.uIn.value.set(v.pos.x, v.pos.y, v.pos.z, v.h + 0.6); r.set(Math.sin(v.yaw), Math.cos(v.yaw), v.halfW + 0.25, v.halfL + 0.25); },
    setQuality(q) { a.geometry.instanceCount = count = COUNT[q] || 1800; b.geometry.instanceCount = a.geometry.instanceCount >> 2; },
    update(dt, rain, cam, look, floorY, covered, height) {
      u.uOff.value.addScaledVector(u.uVel.value, dt); cover += ((covered ? 1 : 0) - cover) * Math.min(1, dt * 6); const amt = rain * (1 - cover); a.visible = b.visible = amt > 0.02; if (!a.visible) return;
      u.uAmount.value = amt; u.uCam.value.copy(cam.position); u.uFloor.value = floorY; u.uPx.value = Math.tan(cam.fov * Math.PI / 360) / height * 1.05;
      u.uPx.value *= 1 + 0.5 * gale; u.uSky.value.setRGB(look.hor[0] * 1.15 + look.night * 0.03, look.hor[1] * 1.15 + look.night * 0.035, look.hor[2] * 1.18 + look.night * 0.045);
    },
    dispose() { for (const m of [a, b]) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); } },
  };
}
