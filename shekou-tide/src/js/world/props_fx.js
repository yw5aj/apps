// Particles for props: leaves, petals, glass, paper, sparks, water, steam. One instanced draw, CPU simulated, pooled.
import * as THREE from 'three';
const MAX = 720;
const KIND = {                                                                    // cell, gravity, drag, size, grow, life, lit (0 = glows), spin, bounce, alpha
  leaf: [0, 3, 1.6, 0.13, 0, 2.6, 1, 7, 0, 1], petal: [1, 2, 1.9, 0.09, 0, 3, 1, 6, 0, 1], glass: [2, 13, 0.15, 0.075, 0, 1.3, 1, 14, 0.3, 0.85], paper: [3, 2.2, 1.7, 0.2, 0, 3.6, 1, 5, 0, 1], spark: [4, 12, 0.3, 0.07, -0.05, 0.6, 0, 0, 0.35, 1],
  drop: [5, 11, 0.12, 0.12, 0.05, 1.25, 1, 0, 0, 0.62], mist: [6, -0.3, 1.4, 0.55, 1.4, 0.95, 1, 1, 0, 0.13], steam: [6, -0.9, 0.9, 0.22, 0.42, 1.9, 1, 0.8, 0, 0.2], dust: [6, -0.1, 2.2, 0.35, 1.1, 0.85, 1, 1, 0, 0.32], chip: [7, 12, 0.2, 0.09, 0, 1.6, 1, 12, 0.3, 1], litter: [3, 5, 1.1, 0.12, 0, 2.6, 1, 8, 0, 1],
};
function spriteSheet() {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 64; const c = cv.getContext('2d'); c.fillStyle = '#fff';
  const at = (i, f) => { c.save(); c.translate(i * 64 + 32, 32); f(); c.restore(); };
  const soft = (a) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 29); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(0.5, `rgba(255,255,255,${a * 0.45})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-32, -32, 64, 64); };
  at(0, () => { c.beginPath(); c.moveTo(-26, 0); c.quadraticCurveTo(0, -18, 26, 0); c.quadraticCurveTo(0, 18, -26, 0); c.fill(); c.strokeStyle = 'rgba(150,150,150,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-24, 0); c.lineTo(24, 0); c.stroke(); });
  at(1, () => { c.beginPath(); c.ellipse(0, 0, 24, 15, 0.3, 0, 7); c.fill(); }); at(2, () => { c.beginPath(); c.moveTo(-22, 16); c.lineTo(2, -24); c.lineTo(22, 12); c.fill(); });
  at(3, () => { c.fillRect(-23, -16, 46, 32); c.fillStyle = '#b8b8b8'; for (let i = 0; i < 4; i++) c.fillRect(-18, -11 + i * 7, 30 + (i % 2) * 6, 2.5); });
  at(4, () => soft(1)); at(5, () => { soft(1); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 8, 0, 7); c.fill(); }); at(7, () => c.fillRect(-17, -9, 34, 18));
  at(6, () => { for (let i = 0; i < 7; i++) { c.save(); c.translate(Math.cos(i * 0.9) * 9, Math.sin(i * 0.9) * 9); c.scale(0.68, 0.68); soft(0.4); c.restore(); } });
  return new THREE.CanvasTexture(cv);
}
export function createFx(scene, uniforms) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = 0;
  const attr = (name) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, a); return a; }, aPos = attr('aPos'), aCol = attr('aCol'), aExt = attr('aExt'), all = [aPos, aCol, aExt];
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), map: { value: spriteSheet() }, uLight: { value: new THREE.Color(1, 1, 1) } }, transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide,
    vertexShader: `attribute vec4 aPos, aCol, aExt; varying vec2 vUv; varying vec4 vCol; varying float vLit;
      #include <common>
      #include <fog_pars_vertex>
      void main(){
        vCol = aCol; vLit = aExt.z; vUv = vec2((aExt.y + position.x + 0.5) / 8.0, position.y + 0.5); float cs = cos(aExt.x), sn = sin(aExt.x);
        vec2 q = position.xy; q.x *= mix(1.0, 0.35 + 0.65 * abs(cos(aExt.w)), step(0.001, abs(aExt.w))); q = mat2(cs, sn, -sn, cs) * q * aPos.w;
        vec3 transformed = aPos.xyz; vec4 worldPosition = vec4(aPos.xyz, 1.0); vec4 mvPosition = viewMatrix * worldPosition; mvPosition.xy += q; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 uLight; varying vec2 vUv; varying vec4 vCol; varying float vLit;
      #include <common>
      #include <fog_pars_fragment>
      void main(){
        vec4 t = texture2D(map, vUv); float a = t.a * vCol.a; if (a < 0.01) discard; gl_FragColor = vec4(t.rgb * vCol.rgb * mix(vec3(3.0), uLight, vLit), a);
        #include <fog_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = 6; mesh.visible = false; mesh.name = 'props-fx'; scene.add(mesh);
  const N = new Float32Array(MAX * 16), kindOf = new Array(MAX), floorOf = new Float32Array(MAX), col = new THREE.Color(); let n = 0;   // x y z vx vy vz age life size grow r g b a rot spin
  const s = () => Math.random() * 2 - 1;
  /** Throw `count` particles: vx,vy,vz base velocity, spread random velocity, box start jitter. */
  function emit(kind, x, y, z, count, { vx = 0, vy = 1.5, vz = 0, spread = 1.5, color = '#ffffff', colors = null, box = 0.2, size = 1, life = 1, floor = 0 } = {}) {
    const K = KIND[kind];
    for (let i = 0; i < count; i++) {
      const k = n < MAX ? n++ : (Math.random() * MAX) | 0, o = k * 16, v = 0.8 + Math.random() * 0.35; col.set(colors ? colors[(Math.random() * colors.length) | 0] : color);
      N[o] = x + s() * box; N[o + 1] = y + s() * box; N[o + 2] = z + s() * box; N[o + 3] = vx + s() * spread; N[o + 4] = vy + s() * spread * 0.7; N[o + 5] = vz + s() * spread; N[o + 6] = 0; N[o + 7] = K[5] * life * (0.7 + Math.random() * 0.6); N[o + 8] = K[3] * size * (0.7 + Math.random() * 0.6); N[o + 9] = K[4] * size;
      N[o + 10] = col.r * v; N[o + 11] = col.g * v; N[o + 12] = col.b * v; N[o + 13] = K[9]; N[o + 14] = Math.random() * 6.28; N[o + 15] = s() * K[7]; kindOf[k] = K; floorOf[k] = floor;
    }
  }
  function update(dt, sun) {
    if (sun?.color) mat.uniforms.uLight.value.setRGB(1, 1, 1).lerp(sun.color, 0.35).multiplyScalar(0.95 - 0.72 * uniforms.uNight.value); const P = aPos.array, C = aCol.array, E = aExt.array;
    for (let k = 0; k < n; k++) {
      const o = k * 16; N[o + 6] += dt; if (N[o + 6] >= N[o + 7]) { n--; if (k < n) { N.copyWithin(o, n * 16, n * 16 + 16); kindOf[k] = kindOf[n]; floorOf[k] = floorOf[n]; k--; } continue; }
      const K = kindOf[k], d = Math.exp(-K[2] * dt), f = floorOf[k] + 0.03, q = k * 4; N[o + 3] *= d; N[o + 5] *= d; N[o + 4] = N[o + 4] * d - K[1] * dt; N[o] += N[o + 3] * dt; N[o + 1] += N[o + 4] * dt; N[o + 2] += N[o + 5] * dt; N[o + 14] += N[o + 15] * dt;
      if (N[o + 1] < f && N[o + 4] < 0) { N[o + 1] = f; N[o + 4] *= -K[8]; N[o + 3] *= 0.5; N[o + 5] *= 0.5; N[o + 15] *= 0.4; } const t = N[o + 6] / N[o + 7];
      P[q] = N[o]; P[q + 1] = N[o + 1]; P[q + 2] = N[o + 2]; P[q + 3] = N[o + 8] + N[o + 9] * t; C[q] = N[o + 10]; C[q + 1] = N[o + 11]; C[q + 2] = N[o + 12]; C[q + 3] = N[o + 13] * Math.min(1, (1 - t) * 3) * Math.min(1, t * 12 + 0.2); E[q] = N[o + 14]; E[q + 1] = K[0]; E[q + 2] = K[6]; E[q + 3] = K[7] > 2 ? N[o + 14] * 1.7 : 0;
    }
    g.instanceCount = n; mesh.visible = n > 0; if (n) for (const a of all) { a.clearUpdateRanges(); a.addUpdateRange(0, n * 4); a.needsUpdate = true; }
  }
  return { emit, update, get count() { return n; }, mesh };
}
