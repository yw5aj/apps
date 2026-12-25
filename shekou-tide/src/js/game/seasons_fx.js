// Two effects that only the seasons need: the silent firework show over the bay and the plumes of spray when a typhoon sea meets the seawall.
// One draw call each, animated in the vertex shader; nothing is drawn or updated while they rest.
import * as THREE from 'three';
const SHELLS = 10, RISE = 1.7;

export function createFireworks(ctx) {
  const N = ctx.quality?.name === 'low' ? 160 : 420, n = SHELLS * N, dir = new Float32Array(n * 4), id = new Float32Array(n), g = new THREE.BufferGeometry(); for (let i = 0; i < n; i++) id[i] = Math.floor(i / N);
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const aDir = new THREE.BufferAttribute(dir, 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aDir', aDir); g.setAttribute('aId', new THREE.BufferAttribute(id, 1));
  const arr = (w) => Array.from({ length: SHELLS }, () => new THREE.Vector4(0, 0, 0, w)), u = { uT: { value: 0 }, uC: { value: arr(-99) }, uA: { value: arr(1) }, uB: { value: arr(1) }, uH: { value: 540 }, uSoft: { value: 1 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    // uC: burst centre + birth; uA: colour + radius; uB: second colour + life
    vertexShader: `attribute vec4 aDir; attribute float aId; uniform float uT, uH, uSoft; uniform vec4 uC[ ${SHELLS} ], uA[ ${SHELLS} ], uB[ ${SHELLS} ]; varying vec3 vC;
      float h( float n ) { return fract( sin( n ) * 43758.5453 ); }
      void main() { int i = int( aId + 0.5 ); vec4 C = uC[ i ], A = uA[ i ], B = uB[ i ]; float t = uT - C.w, L = B.w, s = aDir.w, a = 0.0; vec3 p = C.xyz;
        if ( t < 0.0 && t > - ${RISE.toFixed(1)} ) { float k = - t / ${RISE.toFixed(1)}, lag = s * 0.13; p.y -= C.y * 0.92 * pow( min( 1.0, k + lag ), 1.7 ); p.x += sin( s * 90.0 ) * lag * 5.0; a = ( 1.0 - s ) * 0.5 * step( s, 0.35 ); vC = vec3( 1.0, 0.72, 0.36 ) * a; }
        else if ( t >= 0.0 && t < L * 1.15 ) { float e = 1.0 - exp( - t * 2.6 ), f = t / L; p += aDir.xyz * A.w * e * 1.08; p.y -= ( 1.6 + 1.6 * s ) * t * t; float life = 0.72 + 0.4 * s; a = 1.0 - smoothstep( 0.35 * life, life, f ); a *= 0.12 + 0.88 * smoothstep( 0.0, 0.07, f ); a *= mix( 1.0, step( 0.45, h( s * 77.0 + floor( uT * 14.0 ) ) ) * 1.6, smoothstep( 0.45, 0.75, f ) ); vC = mix( mix( vec3( 1.0, 0.9, 0.7 ), A.rgb, smoothstep( 0.0, 0.07, f ) ), B.rgb, smoothstep( 0.35, 0.8, f ) ) * a * mix( 2.2, 1.25, smoothstep( 0.0, 0.4, f ) ); }
        vec4 mv = viewMatrix * vec4( p, 1.0 ); gl_Position = projectionMatrix * mv; float px = 2.3 * uH * projectionMatrix[ 1 ][ 1 ] / max( - mv.z, 1.0 ); gl_PointSize = a <= 0.003 ? 0.0 : clamp( px, 1.7 * uSoft, 14.0 ); vC *= min( 1.0, 0.35 + px * 0.35 ); if ( a <= 0.003 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); }`,
    fragmentShader: 'varying vec3 vC; void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float r = dot( q, q ); if ( r > 1.0 ) discard; gl_FragColor = vec4( vC * ( ( 1.0 - r ) * ( 1.0 - r ) + 0.6 * smoothstep( 0.3, 0.0, r ) ), 1.0 ); }' });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.visible = false; pts.renderOrder = 2; pts.name = 'season-fireworks'; ctx.scene.add(pts); let head = 0, until = -1, next = 0, salvo = 0;
  const COL = [['#ff2a10', '#ff9a28'], ['#ff8a12', '#ffc04a'], ['#10c8a8', '#7fffe0'], ['#ff2f78', '#ff9ac0'], ['#3f6cff', '#a89aff'], ['#58d830', '#ffe060']].map((p) => p.map((c) => new THREE.Color(c)));
  /** kind: ball | ring | willow | double | orange (桔仔's outline) */
  function burst(x, y, z, kind = 'ball', c = COL[(Math.random() * COL.length) | 0], R = 46, at = ctx.clock.t + RISE) {
    const k = head; head = (head + 1) % SHELLS; const yaw = Math.random() * 3.14, tl = Math.random() * 0.9 - 0.45; let life = kind === 'willow' ? 4.6 : 2.7;
    for (let i = 0; i < N; i++) {
      const o = (k * N + i) * 4, a = i * 2.39996, v = 1 - 2 * (i + 0.5) / N, q = Math.sqrt(1 - v * v); let X = Math.cos(a) * q, Y = v, Z = Math.sin(a) * q, s = 0.9 + Math.random() * 0.12;
      if (kind === 'ring') { const b = i / N * 6.283; X = Math.cos(b); Y = Math.sin(b) * Math.sin(tl); Z = Math.sin(b) * Math.cos(tl); if (i % 3 === 0) { X = Math.cos(a) * q * 0.42; Y = v * 0.42; Z = Math.sin(a) * q * 0.42; } } else if (kind === 'double' && i % 3 === 0) s *= 0.5; else if (kind === 'willow') s *= 0.62 + Math.random() * 0.5;
      else if (kind === 'orange') { const cy = Math.cos(yaw0), sy = Math.sin(yaw0); let u, w; if (i < N * 0.62) { const b = i / (N * 0.62) * 6.283; u = Math.cos(b); w = Math.sin(b) * 0.92; } else if (i < N * 0.8) { const b = (i - N * 0.62) / (N * 0.18); u = 0.05 + b * 0.62; w = 0.95 + Math.sin(b * 3.14) * 0.34 + b * 0.12; } else if (i < N * 0.9) { const b = (i / N - 0.8) * 62; u = (i % 2 ? 1 : -1) * 0.33 + Math.cos(b) * 0.06; w = 0.18 + Math.sin(b) * 0.09; } else { const b = Math.PI * (1.15 + 0.7 * (i / N - 0.9) * 10); u = Math.cos(b) * 0.34; w = Math.sin(b) * 0.34 + 0.02; } X = u * cy; Z = -u * sy; Y = w; s = 1; }
      dir[o] = X * s; dir[o + 1] = Y * s; dir[o + 2] = Z * s; dir[o + 3] = Math.random();
    }
    if (kind === 'orange') life = 3.6; aDir.addUpdateRange(k * N * 4, N * 4); aDir.needsUpdate = true; u.uC.value[k].set(x, y, z, at); u.uA.value[k].set(c[0].r, c[0].g, c[0].b, R); u.uB.value[k].set(c[1].r, c[1].g, c[1].b, life); until = Math.max(until, at + life * 1.2); return at;
  }
  let yaw0 = 0;
  return {
    points: pts, burst, get busy() { return ctx.clock.t < until; },
    /** Keep a show going over (cx, cz); `heat` 0..1 = how dense. Returns the time of a burst just launched, or 0. */
    show(dt, cx, cz, heat = 0.5) {
      next -= dt; if (next > 0) return 0; const e = ctx.camera.position; yaw0 = Math.atan2(e.x - cx, e.z - cz); const side = Math.cos(yaw0), sd = -Math.sin(yaw0), w = (Math.random() - 0.5) * 330, kinds = ['ball', 'ball', 'double', 'ring', 'willow'], kind = Math.random() < 0.09 ? 'orange' : kinds[(Math.random() * kinds.length) | 0], y = 150 + Math.random() * 90;
      burst(cx + side * w, y, cz + sd * w, kind, kind === 'orange' ? [new THREE.Color('#ff6a08'), new THREE.Color('#ffa030')] : kind === 'willow' ? COL[1] : undefined, kind === 'orange' ? 62 : 56 + Math.random() * 36); if (salvo > 0) { salvo--; next = 0.12; } else { next = (2.1 - 1.6 * heat) * (0.5 + Math.random()); if (Math.random() < 0.12 + heat * 0.2) salvo = 2 + ((Math.random() * 3) | 0); } return ctx.clock.t + RISE;
    },
    update() { const t = ctx.clock.t; pts.visible = t < until; if (!pts.visible) return; u.uT.value = t; const h = ctx.renderer?.domElement?.height || 540; u.uH.value = h; u.uSoft.value = Math.max(0.8, h / 900); }, stop() { until = -1; for (const c of u.uC.value) c.w = -99; pts.visible = false; },
  };
}

const PL = 9, PUFF = 34;
export function createSurf(ctx) {
  const n = PL * PUFF, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = 0; const seed = new Float32Array(n * 4); for (let i = 0; i < n; i++) { seed[i * 4] = Math.floor(i / PUFF); seed[i * 4 + 1] = (i % PUFF + Math.random()) / PUFF; seed[i * 4 + 2] = Math.random(); seed[i * 4 + 3] = Math.random(); }
  g.setAttribute('aS', new THREE.InstancedBufferAttribute(seed, 4)); const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'); c.clearRect(0, 0, 128, 128);
  for (let i = 0; i < 420; i++) { const a = Math.random() * 6.283, r = Math.pow(Math.random(), 0.7) * 56, x = 64 + Math.cos(a) * r, y = 64 + Math.sin(a) * r, z = 1.2 + Math.random() * 9 * (1 - r / 64), q = c.createRadialGradient(x, y, 0, x, y, z); q.addColorStop(0, `rgba(255,255,255,${0.16 + Math.random() * 0.25})`); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(x - z, y - z, z * 2, z * 2); } const tex = new THREE.CanvasTexture(cv);
  const arr = () => Array.from({ length: PL }, () => new THREE.Vector4(0, 0, 0, -99)), u = { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), map: { value: tex }, uT: { value: 0 }, uP: { value: arr() }, uN: { value: arr() }, uCol: { value: new THREE.Color(0.8, 0.85, 0.87) }, uWind: { value: new THREE.Vector3() } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, fog: true,
    // uP: foot of the wall + birth; uN: inland normal xz, power, width
    vertexShader: `attribute vec4 aS; uniform float uT; uniform vec4 uP[ ${PL} ], uN[ ${PL} ]; uniform vec3 uWind; varying vec2 vUv; varying float vA;
      #include <common>
      #include <fog_pars_vertex>
      void main() { int i = int( aS.x + 0.5 ); vec4 P = uP[ i ], Q = uN[ i ]; float t = uT - P.w - aS.z * 0.16, L = 1.5 + aS.w * 0.9; vec3 n = vec3( Q.x, 0.0, Q.y ), s = vec3( Q.y, 0.0, - Q.x ); float across = ( aS.y - 0.5 ) * 2.0, lump = 0.55 + 0.45 * sin( across * 7.0 + P.x + P.z ), spill = step( 0.74, aS.z ), up = mix( ( 3.5 + 8.5 * aS.w * lump * ( 1.0 - across * across * 0.5 ) ) * Q.z, 2.0, spill );
        float k = clamp( t / L, 0.0, 1.0 ); vec3 p = P.xyz + s * across * Q.w * ( 0.75 + 0.35 * k ) + n * ( 0.3 + ( 1.2 + 3.2 * aS.z + 2.4 * spill ) * t ) * Q.z + vec3( 0.0, up * t - 5.6 * t * t, 0.0 ) + uWind * t * t * 2.6; p.y = max( p.y, P.y + 0.25 ); float size = ( 0.4 + 1.55 * sqrt( k ) + aS.w * 0.5 ) * ( 0.7 + 0.35 * Q.z );
        vA = t < 0.0 || k >= 1.0 ? 0.0 : smoothstep( 0.0, 0.06, t ) * pow( 1.0 - k, 1.25 ) * 0.8; float a = aS.z * 6.28 + t * ( aS.w - 0.5 ) * 2.0; vec2 q = mat2( cos( a ), sin( a ), - sin( a ), cos( a ) ) * position.xy; vUv = position.xy * 0.5 + 0.5; vec4 mvPosition = viewMatrix * vec4( p, 1.0 ); mvPosition.xy += q * size * mix( vec2( 0.85, 1.3 ), vec2( 1.7, 0.55 ), spill ); gl_Position = projectionMatrix * mvPosition; if ( vA <= 0.0 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
        #include <fog_vertex>
      }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 uCol; varying vec2 vUv; varying float vA;
      #include <common>
      #include <fog_pars_fragment>
      void main() { float a = texture2D( map, vUv ).a; gl_FragColor = vec4( uCol * ( 0.8 + 0.35 * a ), min( 1.0, a * 1.5 ) * vA );
        #include <fog_fragment>
      }` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 9; mesh.name = 'season-surf'; ctx.scene.add(mesh); let head = 0, until = -1, wall = null; const live = [];
  /** Points on the sea edge of the city with the direction inland. */
  function seawall() {
    if (wall) return wall; wall = []; const q = ctx.mapq; for (const l of ctx.MAP.land) { const o = l.outer; for (let i = 0; i < o.length; i++) { const a = o[i], b = o[(i + 1) % o.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 4; s < L; s += 9) { const x = a[0] + (b[0] - a[0]) * s / L, z = a[1] + (b[1] - a[1]) * s / L; let nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L; if (!q.isLand(x + nx * 2.5, z + nz * 2.5)) { nx = -nx; nz = -nz; } if (!q.isLand(x + nx * 2.5, z + nz * 2.5) || q.isLand(x - nx * 14, z - nz * 14)) continue; const y = ctx.ground?.standHeight?.(x + nx * 2, z + nz * 2, 3); if (!Number.isFinite(y) || y < -0.4 || y > 1.6) continue; wall.push({ x, z, nx, nz, y }); } } } return wall;
  }
  return {
    mesh, seawall, live,
    break(p, power = 1) { const k = head; head = (head + 1) % PL; const t = ctx.clock.t; u.uP.value[k].set(p.x - p.nx * 0.4, p.y - 0.5, p.z - p.nz * 0.4, t); u.uN.value[k].set(p.nx, p.nz, power, 4.5 + power * 3); until = Math.max(until, t + 2.8); live.push({ p, t, power, done: false }); if (live.length > PL) live.shift(); ctx.water?.wake?.(p.x - p.nx * 3, p.z - p.nz * 3, 1.2); ctx.audio?.play?.('splash', { x: p.x, z: p.z, vol: 0.5 + power * 0.4, pitch: 0.7 + Math.random() * 0.2 }); },
    /** a wave now and then at the wall near (x, z) */
    pick(x, z, r) { const w = seawall(), c = []; for (const p of w) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < r * r) c.push(p); } return c.length ? c[(Math.random() * c.length) | 0] : null; },
    update(wind) { const t = ctx.clock.t; mesh.visible = t < until; g.instanceCount = mesh.visible ? n : 0; if (!mesh.visible) return; u.uT.value = t; if (wind) u.uWind.value.set(wind.x * wind.strength, 0, wind.z * wind.strength); const h = ctx.sky?.look; if (h) u.uCol.value.setRGB(0.12 + h.hor[0] * 1.5, 0.12 + h.hor[1] * 1.5, 0.13 + h.hor[2] * 1.5); },
    stop() { until = -1; mesh.visible = false; live.length = 0; },
  };
}

/** Rain that has given up falling: pale sheets driven along the street by the gale. One draw call. */
export function createSheets(ctx) {
  const N = ctx.quality?.name === 'low' ? 26 : 64, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = N; const seed = new Float32Array(N * 4); for (let i = 0; i < seed.length; i++) seed[i] = Math.random(); g.setAttribute('aS', new THREE.InstancedBufferAttribute(seed, 4));
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const c = cv.getContext('2d'); for (let i = 0; i < 520; i++) { const x = Math.random() * 256, y = Math.random() * 64, l = 24 + Math.random() * 90, e = Math.sin(y / 64 * Math.PI) * Math.min(1, x / 50, (256 - x) / 70), a = c.createLinearGradient(x, 0, x + l, 0); a.addColorStop(0, 'rgba(255,255,255,0)'); a.addColorStop(0.5, `rgba(255,255,255,${0.2 * Math.max(0, e)})`); a.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = a; c.fillRect(x, y, l, 0.6 + Math.random() * 1.6); } const tex = new THREE.CanvasTexture(cv);
  const u = { map: { value: tex }, uOff: { value: new THREE.Vector3() }, uCam: { value: new THREE.Vector3() }, uW: { value: new THREE.Vector3(1, 0, 0) }, uCol: { value: new THREE.Color(1, 1, 1) } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: `attribute vec4 aS; uniform vec3 uOff, uCam, uW; varying vec2 vUv; varying float vA; const vec3 B = vec3( 64.0, 7.0, 64.0 );
      void main() { vec3 d = normalize( vec3( uW.x, - 0.16, uW.y ) ), p = mod( aS.xyz * B + uOff * ( 0.8 + 0.4 * aS.w ) - uCam, B ) - B * 0.5; p.y = aS.y * 6.5 + 0.3 - uCam.y; float L = 7.0 + 8.0 * aS.w, r = length( p.xz ); vec3 up = normalize( cross( d, normalize( p + 1e-3 ) ) ); vec3 q = p + d * position.x * L + up * position.y * ( 0.9 + 1.5 * aS.z ); vUv = position.xy + 0.5; vA = uW.z * smoothstep( 32.0, 20.0, r ) * smoothstep( 3.0, 8.0, r ); gl_Position = projectionMatrix * viewMatrix * vec4( q + uCam, 1.0 ); if ( vA <= 0.01 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); }`,
    fragmentShader: 'uniform sampler2D map; uniform vec3 uCol; varying vec2 vUv; varying float vA; void main() { float a = texture2D( map, vUv ).a * vA; if ( a < 0.004 ) discard; gl_FragColor = vec4( uCol, min( 0.85, a * 1.25 ) ); }' });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 899; mesh.userData.noAO = true; mesh.name = 'season-sheets'; ctx.scene.add(mesh);
  return { mesh, stop() { mesh.visible = false; }, update(dt, W, rain) { const k = Math.max(0, Math.min(1, (W.strength - 0.3) * 1.9)) * Math.min(1, rain * 1.4) * (ctx.sky?.covered?.(ctx.camera.position.x, ctx.camera.position.y, ctx.camera.position.z) ? 0 : 1); mesh.visible = k > 0.03; const v = 12 + 20 * W.strength; u.uOff.value.x += W.x * v * dt; u.uOff.value.z += W.z * v * dt; if (!mesh.visible) return; u.uCam.value.copy(ctx.camera.position); u.uW.value.set(W.x, W.z, k); const h = ctx.sky?.look; if (h) u.uCol.value.setRGB(h.hor[0] * 1.2 + 0.02, h.hor[1] * 1.2 + 0.025, h.hor[2] * 1.22 + 0.03); } };
}
