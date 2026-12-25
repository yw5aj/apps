// WATER: the bay, the liner's lagoon, garden ponds and pools.
//   heightAt(x,z,t?)  surface height under a boat or swimmer      levelAt(x,z)  still-water level or null on land      depthAt(x,z)
//   wake(x,z,power,yaw?)  splash(x,z,power)  — cheap, pooled      normalAt(x,z,out)
import * as THREE from 'three';
import { fbmTile, normalFromHeight } from './tex.js';
import { coastDamp, coastGrid, swellHeight } from './water_waves.js';
import { waterFrag, waterVert } from './water_shader.js';
import { createSpray } from './water_spray.js';

export const LEVEL = { sea: -1.6, lagoon: -0.75, pond: -0.35, pool: -0.12 };

export function createWater(ctx) {
  const { scene, MAP, mapq } = ctx, Q = { low: 0, medium: 1 }[ctx.quality.name] ?? 2, mirror = ctx.mirror, useMirror = !!mirror?.enabled(), full = !!mirror?.streets(), root = new THREE.Group(); root.name = 'water'; scene.add(root);
  const F = ctx.ground?.field, coast = F ? coastGrid(F) : null, val = (v) => ({ value: v }), SU = ctx.sky?.uniforms || {}, seaY = MAP.seaY ?? -1.6;
  // ripples: tileable normal map with the height kept in blue for foam lace
  const S = 256, a = fbmTile(S, { freq: 5, octaves: 5, gain: 0.55, seed: 41 }), b = fbmTile(S, { freq: 9, octaves: 4, gain: 0.5, seed: 77 }), hgt = new Float32Array(S * S); for (let i = 0; i < hgt.length; i++) { const r = 1 - Math.abs(a[i] * 2 - 1), q = 1 - Math.abs(b[i] * 2 - 1); hgt[i] = r * r * 0.65 + q * 0.35; }
  const nt = normalFromHeight({ data: hgt, w: S, h: S }, 9, { aniso: Q > 1 ? 8 : 2 }), nd = nt.image.data; let lo = 1, hi = 0; for (const v of hgt) { lo = Math.min(lo, v); hi = Math.max(hi, v); } for (let i = 0; i < hgt.length; i++) nd[i * 4 + 2] = (hgt[i] - lo) / (hi - lo) * 255;
  let coastTex, rect = new THREE.Vector4(0, 0, 1e-5, 1e-5); if (coast) { const d = new Uint8Array(coast.w * coast.h); for (let i = 0; i < d.length; i++) d[i] = Math.round(coast.d[i] / 64 * 255); coastTex = new THREE.DataTexture(d, coast.w, coast.h, THREE.RedFormat); coastTex.unpackAlignment = 1; rect.set(coast.x0 - coast.cell / 2, coast.z0 - coast.cell / 2, 1 / (coast.w * coast.cell), 1 / (coast.h * coast.cell)); } else coastTex = new THREE.DataTexture(new Uint8Array([255]), 1, 1, THREE.RedFormat); coastTex.magFilter = coastTex.minFilter = THREE.LinearFilter; coastTex.needsUpdate = true;
  const NW = 24, wakes = [], uWake = val(Array.from({ length: NW }, () => new THREE.Vector4(0, 0, 99, 0))), uWakeD = val(Array.from({ length: NW }, () => new THREE.Vector4(0, 1, 0, 0))), uWakeN = val(0), glowRect = val(new THREE.Vector4(0, 0, 1, 1)), uAmp = val(1), uAmb = val(new THREE.Vector3(0.4, 0.5, 0.6));
  const skyGlsl = ctx.sky?.glsl?.sky || 'uniform vec3 uZen; vec3 skyRadiance( vec3 d ) { return mix( vec3( 0.62, 0.72, 0.80 ), vec3( 0.20, 0.38, 0.62 ), sqrt( max( d.y, 0.0 ) ) ); }', blank = new THREE.DataTexture(new Uint8Array(4), 1, 1); blank.needsUpdate = true;
  const base = { uTime: SU.uTime || val(0), uNight: SU.uNight || val(0), uWet: SU.uWet || val(0), uRain: SU.uRain || val(0), uSunDir: SU.uSunDir || val(ctx.sun.dir), uSunColor: SU.uSunColor || val(new THREE.Color(2, 2, 2)), uZen: SU.uZen || val(new THREE.Vector3()), uMid: SU.uMid || val(new THREE.Vector3()), uBelt: SU.uBelt || val(new THREE.Vector4()),
    uGlow: SU.uGlowMap || val(blank), uGlowR: glowRect, uN: val(nt), uCoast: val(coastTex), uCoastR: val(rect), uWake, uWakeD, uWakeN, uAmp, uAmb, ...(mirror?.uniforms || {}) };
  const material = (kind, deep, shallow) => { const u = { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...base, uDeep: val(new THREE.Color(...deep)), uShallow: val(new THREE.Color(...shallow)), uGrid: val(new THREE.Vector4(0, 0, seaY, 0)) }; if (SU.uAtm) u.uAtm = SU.uAtm; if (SU.uGlowMap) u.uGlowMap = SU.uGlowMap; const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: waterVert(kind === 'sea'), fragmentShader: waterFrag(kind, Q, full || (useMirror && kind === 'lagoon'), skyGlsl), fog: true }); m.name = 'water-' + kind; return m; };
  const mats = { sea: material('sea', [0.018, 0.072, 0.088], [0.060, 0.170, 0.150]), lagoon: material('lagoon', [0.022, 0.165, 0.175], [0.060, 0.300, 0.280]), pool: material('pool', [0.055, 0.300, 0.370], [0.075, 0.360, 0.420]) }; mats.pond = full ? mats.lagoon : material('pool', [0.022, 0.120, 0.110], [0.045, 0.200, 0.160]); const lagoonY = LEVEL.lagoon;

  // sea: rings that widen with distance, following the focus in steps so vertices never swim
  const rings = [0], SEG = [56, 80, 104][Q]; for (let r = 2.5; r < 7000;) { rings.push(r); r *= r < 240 ? [1.17, 1.13, 1.10][Q] : 1.32; } const pos = [], idx = []; pos.push(0, 0, 0); for (let i = 1; i < rings.length; i++) for (let k = 0; k < SEG; k++) { const w = (k + (i % 2) * 0.5) / SEG * Math.PI * 2; pos.push(Math.cos(w) * rings[i], 0, Math.sin(w) * rings[i]); }
  for (let k = 0; k < SEG; k++) idx.push(0, 1 + (k + 1) % SEG, 1 + k); for (let i = 1; i < rings.length - 1; i++) for (let k = 0; k < SEG; k++) { const n = (k + 1) % SEG, p = 1 + (i - 1) * SEG, q = 1 + i * SEG; if (i % 2) idx.push(p + k, p + n, q + k, p + n, q + n, q + k); else idx.push(p + k, q + n, q + k, p + k, p + n, q + n); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sg.setIndex(idx); const sea = new THREE.Mesh(sg, mats.sea); sea.frustumCulled = false; sea.renderOrder = 5; sea.name = 'sea'; root.add(sea); for (let i = 0; i < idx.length; i += 3) { const [x1, z1, x2, z2, x3, z3] = [0, 1, 2].flatMap((o) => [pos[idx[i + o] * 3], pos[idx[i + o] * 3 + 2]]); if ((x2 - x1) * (z3 - z1) - (z2 - z1) * (x3 - x1) > 0) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } } sg.setIndex(idx);
  const camNear = () => ctx.camera.position.y < 90 && (!coast || coast.at(ctx.camera.position.x, ctx.camera.position.z) > 0.1 || seaSeen());
  const seaSeen = () => { for (let i = 0; i < 8; i++) for (const r of [40, 90]) if (coast.at(ctx.camera.position.x + Math.cos(i * 0.785) * r, ctx.camera.position.z + Math.sin(i * 0.785) * r) > 1) return true; return false; };
  if (useMirror) { mirror.hide(root); if (full) mirror.watch(sea, () => ctx.weather.wet > 0.12 || camNear()); }

  // inland water
  const inland = [];
  for (const w of MAP.water) {
    const y = LEVEL[w.kind] ?? LEVEL.pond, g = new THREE.ShapeGeometry(new THREE.Shape(w.poly.map(([x, z]) => new THREE.Vector2(x, -z)))); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mats[w.kind] || mats.pond); m.renderOrder = 5; m.name = 'water-' + w.kind; m.matrixAutoUpdate = false; root.add(m); let ax = 1e9, az = 1e9, bx = -1e9, bz = -1e9; for (const [x, z] of w.poly) { ax = Math.min(ax, x); bx = Math.max(bx, x); az = Math.min(az, z); bz = Math.max(bz, z); } inland.push({ w, y, ax, az, bx, bz, mesh: m });
    if (full || (useMirror && w.kind === 'lagoon')) mirror.watch(m, () => ctx.camera.position.y < 90 && Math.hypot(ctx.camera.position.x - g.boundingSphere.center.x, ctx.camera.position.z - g.boundingSphere.center.z) < g.boundingSphere.radius + 130);
  }
  const inlandAt = (x, z) => { for (const i of inland) if (x > i.ax && x < i.bx && z > i.az && z < i.bz && mapq.waterAt(x, z) === i.w) return i; return null; };

  const spray = createSpray(ctx, base), now = () => (SU.uTime ? SU.uTime.value : ctx.clock.t);
  function levelAt(x, z) { const i = inlandAt(x, z); if (i) return i.y; return (F ? F.waterDist(x, z) < 0 : !mapq.isLand(x, z)) ? seaY : null; }
  function heightAt(x, z, t = now()) { const i = inlandAt(x, z); if (i) return i.y; return seaY + swellHeight(x, z, t) * coastDamp(coast ? coast.at(x, z) : 64, uAmp.value) * uAmp.value; }
  let head = 0; const lastWake = new Map();
  /** Churned water behind a hull; call every frame, spacing is handled here. */
  function wake(x, z, power = 1, yaw) { const c = lastWake; const key = Math.round(x / 14) * 4096 + Math.round(z / 14), p = c.get(key), t = now(); if (p && t - p < 0.32) return; c.set(key, t); if (c.size > 64) c.clear(); const w = wakes[head] || (wakes[head] = {}); w.x = x; w.z = z; w.t = t; w.p = Math.min(1.4, power); w.dx = yaw === undefined ? 0 : Math.sin(yaw); w.dz = yaw === undefined ? 1 : Math.cos(yaw); head = (head + 1) % NW; }
  function splash(x, z, power = 1) { const y = heightAt(x, z); spray.burst(x, y, z, power); wake(x + 0.01, z, power); }
  const offs = [ctx.bus?.on('splash', (e) => { if (e && !e.handled) splash(e.x, e.z, e.power ?? 1); })];

  return {
    root, sea, mats, coast, levelAt, heightAt, wake, splash, LEVEL, mirror,
    depthAt: (x, z) => { const l = levelAt(x, z); return l === null ? 0 : Math.max(0, l - (F ? F.groundHeight(x, z, -1) : -3.6)); },
    normalAt(x, z, out = {}) { const e = 0.8, t = now(), a1 = (heightAt(x - e, z, t) - heightAt(x + e, z, t)) / (2 * e), b1 = (heightAt(x, z - e, t) - heightAt(x, z + e, t)) / (2 * e), l = 1 / Math.hypot(a1, 1, b1); out.x = a1 * l; out.y = l; out.z = b1 * l; return out; },
    update(dt) {
      const f = ctx.camera.position, u = mats.sea.uniforms.uGrid.value; u.x = Math.round(f.x / 4) * 4; u.y = Math.round(f.z / 4) * 4; const want = 1 + 0.9 * ctx.weather.rain + 0.25 * ctx.weather.cloud + 3.2 * (ctx.seasons?.swell || 0); uAmp.value += (want - uAmp.value) * Math.min(1, dt * 0.2);
      const h = ctx.sky?.lights?.hemi; if (h) uAmb.value.set(h.color.r, h.color.g, h.color.b).multiplyScalar(h.intensity * 0.55); if (SU.uAtm) { const A = SU.uAtm.value; glowRect.value.set(A[20], A[21], A[22], A[23]); }
      let n = 0; const t = now(); for (let i = 0; i < NW; i++) { const w = wakes[i]; if (!w) continue; const age = t - w.t; if (age > 11 || age < 0) continue; uWake.value[n].set(w.x, w.z, age, 0); uWakeD.value[n].set(w.dx, w.dz, w.p, 0); n++; } uWakeN.value = n; spray.update(dt);
      if (useMirror && !full) mirror.setPlane(lagoonY); else if (full && !(ctx.weather.wet > 0.12 && F && F.waterDist(ctx.focus.x, ctx.focus.z) > 14)) { const c = ctx.camera.position; let y = seaY, best = 130; for (const i of inland) { const dx = Math.max(i.ax - c.x, 0, c.x - i.bx), dz = Math.max(i.az - c.z, 0, c.z - i.bz), d = Math.hypot(dx, dz); if (d < best) { best = d; y = i.y; } } if (coast && best > 8 && best < 130 && coast.at(c.x, c.z) > 2) y = seaY; mirror.setPlane(y); }
    },
    dispose() { scene.remove(root); offs.forEach((o) => o?.()); root.traverse((o) => o.geometry?.dispose()); for (const k in mats) mats[k].dispose(); nt.dispose(); coastTex.dispose(); spray.dispose(); },
  };
}
