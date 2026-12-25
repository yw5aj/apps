// Splash droplets and mist: one pooled Points cloud, ballistics in the vertex shader.
import * as THREE from 'three';

export function createSpray(ctx, base) {
  const N = ctx.quality.name === 'low' ? 260 : 700, pos = new Float32Array(N * 3), vel = new Float32Array(N * 4), born = new Float32Array(N * 2).fill(-99), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aVel', new THREE.BufferAttribute(vel, 4)); g.setAttribute('aBorn', new THREE.BufferAttribute(born, 2)); for (const k in g.attributes) g.attributes[k].setUsage(THREE.DynamicDrawUsage);
  const u = { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uTime: base.uTime, uAmb: base.uAmb, uSunColor: base.uSunColor, uH: { value: 540 } }; if (ctx.sky?.uniforms?.uAtm) { u.uAtm = ctx.sky.uniforms.uAtm; u.uGlowMap = ctx.sky.uniforms.uGlowMap; }
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, fog: true,
    vertexShader: `attribute vec4 aVel; attribute vec2 aBorn; uniform float uTime, uH; varying float vA; varying float vMist;
#include <fog_pars_vertex>
void main() { float t = uTime - aBorn.x, L = aBorn.y; vMist = step( 0.5, aVel.w ); vec3 p = position + aVel.xyz * ( vMist > 0.5 ? ( 1.0 - exp( - t * 2.2 ) ) / 2.2 : t ); p.y -= ( vMist > 0.5 ? 0.6 : 4.9 ) * t * t; vA = t < 0.0 || t > L ? 0.0 : ( 1.0 - t / L ) * smoothstep( 0.0, 0.05, t );
  vec4 mvPosition = viewMatrix * vec4( p, 1.0 ); gl_Position = projectionMatrix * mvPosition; float s = vMist > 0.5 ? 0.5 + 1.6 * t : 0.055 + 0.05 * fract( aVel.w * 7.0 ); gl_PointSize = vA <= 0.0 ? 0.0 : clamp( s * uH * projectionMatrix[ 1 ][ 1 ] / max( - mvPosition.z, 0.2 ), 1.0, 160.0 ); if ( vA <= 0.0 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
#include <fog_vertex>
}`, fragmentShader: `uniform vec3 uAmb, uSunColor; varying float vA; varying float vMist;
#include <common>
#include <fog_pars_fragment>
void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float r = dot( q, q ); if ( r > 1.0 ) discard; float a = vMist > 0.5 ? ( 1.0 - r ) * ( 1.0 - r ) * 0.28 : ( 1.0 - r * 0.6 ) * 0.9; gl_FragColor = vec4( vec3( 0.80, 0.85, 0.87 ) * ( uAmb + uSunColor * 0.16 ), a * vA );
#include <fog_fragment>
}` });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.visible = false; pts.renderOrder = 8; pts.name = 'spray'; ctx.scene.add(pts); let head = 0, until = -1, dirty = false; const R = Math.random;
  return {
    burst(x, y, z, power = 1) { const t = base.uTime.value, n = Math.min(110, Math.round(16 + power * 46)), s = Math.sqrt(Math.min(3, power)); for (let i = 0; i < n; i++) { const k = head; head = (head + 1) % N; const mist = i % 6 === 0, a = R() * 6.283, v = (0.6 + R() * 2.6) * s; pos[k * 3] = x + Math.cos(a) * 0.35 * s * R(); pos[k * 3 + 1] = y; pos[k * 3 + 2] = z + Math.sin(a) * 0.35 * s * R(); vel[k * 4] = Math.cos(a) * v; vel[k * 4 + 1] = (mist ? 1.6 + R() * 1.8 : 2.4 + R() * 4.6) * s; vel[k * 4 + 2] = Math.sin(a) * v; vel[k * 4 + 3] = mist ? 1 : R() * 0.45; born[k * 2] = t; born[k * 2 + 1] = mist ? 1.1 + R() * 0.6 : 0.55 + R() * 0.8 * s; } until = t + 2.6; dirty = true; },
    update() { const t = base.uTime.value; pts.visible = t < until; if (dirty) { for (const k in g.attributes) g.attributes[k].needsUpdate = true; dirty = false; } u.uH.value = ctx.renderer.domElement.height; },
    dispose() { ctx.scene.remove(pts); g.dispose(); m.dispose(); },
  };
}
