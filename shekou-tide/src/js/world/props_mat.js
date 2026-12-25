// Shared materials of the props: furniture, text plates, signal lenses, lamp glow.
import * as THREE from 'three';
import { signalAtlas } from './props_tex.js';

/** aMat per vertex: roughness, metalness, night emission, tint mask (how much the instance colour applies). */
export function propMaterial(map, u) {
  const m = new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 1, metalness: 1, alphaTest: 0.5, envMapIntensity: 0.9 }); m.defines.SEE_THROUGH = '';
  m.onBeforeCompile = (s) => {
    s.uniforms.uNight = u.uNight; s.uniforms.uWet = u.uWet;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aMat; varying vec4 vMat; varying float vUp;').replace('#include <color_vertex>', `vColor = color; vMat = aMat; vUp = normal.y;
      #ifdef USE_INSTANCING_COLOR
        vColor *= mix(vec3(1.0), instanceColor.xyz, aMat.w);
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vMat; varying float vUp; uniform float uNight; uniform float uWet;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(vMat.x, vMat.x * 0.35, uWet * smoothstep(0.2, 0.9, vUp));').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMat.y;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vMat.z * (0.06 + 2.1 * uNight);');
  };
  m.customProgramCacheKey = () => 'shekou-props'; return m;
}
export function plateMaterial(map, u) {
  const m = new THREE.MeshStandardMaterial({ map, roughness: 0.45, metalness: 0.05, envMapIntensity: 0.6 }); m.defines.SEE_THROUGH = '';   // a road-name plate beside the lens dissolves like the post it hangs on
  m.onBeforeCompile = (s) => {
    s.uniforms.uNight = u.uNight; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aRect;').replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv = aRect.xy + uv * aRect.zw;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * uNight * 0.55;');
  };
  m.customProgramCacheKey = () => 'shekou-plates'; return m;
}
/** Two faces back to back, readable from both sides, v = 0 at the top. */
export function plateGeometry() {
  const g = new THREE.BufferGeometry(), z = 0.022;
  g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, z, 0.5, -0.5, z, 0.5, 0.5, z, -0.5, 0.5, z, 0.5, -0.5, -z, -0.5, -0.5, -z, -0.5, 0.5, -z, 0.5, 0.5, -z], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]); return g;
}
/** aState: x = 0 red / 1 amber / 2 green, y = seconds left, z = brightness, w = 1 for pedestrian heads. */
export function headMaterial(u) {
  return new THREE.ShaderMaterial({
    uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), map: { value: signalAtlas() }, uNight: u.uNight }, fog: true,
    vertexShader: `attribute vec4 aState; varying vec2 vUv; varying vec4 vS;
      #include <common>
      #include <fog_pars_vertex>
      void main(){
        vUv = vec2(uv.x, 1.0 - uv.y); vS = aState; vec3 transformed = position; vec4 worldPosition = modelMatrix * instanceMatrix * vec4(position, 1.0); vec4 mvPosition = viewMatrix * worldPosition; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `uniform sampler2D map; uniform float uNight; varying vec2 vUv; varying vec4 vS;
      #include <common>
      #include <fog_pars_fragment>
      float digit(vec2 q, float d){ return q.x < 0.02 || q.x > 0.98 || q.y < 0.0 || q.y > 1.0 ? 0.0 : texture2D(map, vec2((d + q.x) / 12.0, q.y)).r; }
      float num(vec2 q, float n){ float t = floor(n / 10.0); return q.x < 0.5 ? (t > 0.0 ? digit(vec2(q.x * 2.0, q.y), t) : 0.0) : digit(vec2(q.x * 2.0 - 1.0, q.y), mod(n, 10.0)); }
      void main(){
        vec3 R = vec3(1.0, 0.09, 0.03), Y = vec3(1.0, 0.56, 0.03), G = vec3(0.04, 1.0, 0.5), c = vS.x < 0.5 ? R : vS.x < 1.5 ? Y : G, o = vec3(0.012); float gain = vS.z * (2.6 + 1.2 * uNight);
        if (vS.w < 0.5) {
          vec2 p = vec2(vUv.x * 4.05, vUv.y); float i = floor(p.x);
          if (i < 3.0) { vec2 q = vec2(fract(p.x) - 0.5, (p.y - 0.5) * 1.09) * 2.0; float on = abs(i - vS.x) < 0.5 ? 1.0 : 0.0, led = 0.72 + 0.28 * sin(q.x * 34.0) * sin(q.y * 34.0); vec3 lc = i < 0.5 ? R : i < 1.5 ? Y : G; o += lc * smoothstep(0.84, 0.74, length(q)) * (on * gain * led + 0.035); }
          else o += c * num(vec2(p.x - 3.02, (p.y - 0.14) / 0.72), vS.y) * gain;
        } else if (vUv.y < 0.42) o += c * num(vec2((vUv.x - 0.08) / 0.84, vUv.y / 0.42 * 1.1 - 0.05), vS.y) * gain;
        else { vec2 q = vec2((vUv.x - 0.04) / 0.92, (vUv.y - 0.46) / 0.5); if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) o += (vS.x > 1.5 ? G : R) * texture2D(map, vec2((vS.x > 1.5 ? 10.0 : 11.0) / 12.0 + q.x / 12.0, q.y)).r * gain; }
        gl_FragColor = vec4(o, 1.0);
        #include <fog_fragment>
      }`,
  });
}
/** Additive camera-facing halo at each lamp head; aGlow = world position + strength. */
export function glowMaterial(u) {
  return new THREE.ShaderMaterial({
    uniforms: { uNight: u.uNight, uWet: u.uWet, uCol: { value: new THREE.Color('#ffb765') } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: `attribute vec4 aGlow; uniform float uWet; varying vec2 vUv; varying float vI;
      void main(){ vUv = uv * 2.0 - 1.0; vec4 mv = viewMatrix * vec4(aGlow.xyz, 1.0); float d = -mv.z, s = min(3.4, 1.5 + d * 0.022) * (1.0 + uWet * 0.8) * step(0.02, aGlow.w); vI = aGlow.w * smoothstep(420.0, 160.0, d); mv.xyz += normalize(-mv.xyz) * 0.35; mv.xy += position.xy * s; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: 'uniform float uNight; uniform vec3 uCol; varying vec2 vUv; varying float vI; void main(){ float r = length(vUv); if (r > 1.0) discard; float g = pow(1.0 - r, 3.0) * 0.55 + exp(-r * r * 60.0) * 1.8; gl_FragColor = vec4(uCol * g * vI * uNight, 1.0); }',
  });
}
