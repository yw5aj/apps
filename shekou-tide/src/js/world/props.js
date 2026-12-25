// Street life: trees, lamps, signals, signs, bikes, stalls. Placement comes from props_place; this file draws it and breaks it.
// Drawing: one InstancedMesh per kind, refilled from a grid when the camera moves; far trees are one static impostor mesh.
import { EXITS as METRO_EXITS } from './metro/plan.js';
import * as THREE from 'three';
import { KINDS } from './props_kinds.js';
import { createLayout } from './props_place.js';
import { createSignals } from './props_signals.js';
import { createBodies } from './props_physics.js';
import { createFx } from './props_fx.js';
import { SPECIES, foliageTexture, foliageMaterial, foliageDepthMaterial, bakeImpostors, impostorMaterial } from './props_foliage.js';
import { MODELS, LOD1, LODH, hoardingVariant, rampProfile } from './props_models.js';
import { propAtlas, plateAtlas } from './props_tex.js';
import { propMaterial, plateMaterial, plateGeometry, headMaterial, glowMaterial } from './props_mat.js';
import { makeRng } from '../core/util.js';

const CELL = 32, LEAFTINT = ['#ffffff', '#f2ffe0', '#e4f2cf', '#fff6d2', '#d8ecd0', '#f8ffe8'];
const LAMP = { lamp: [0, 8.72, 2.1, 1], promlamp: [0, 3.95, 0, 0.62], lanternpole: [0, 3.62, 0, 0.55] };                                       // light source: x, y, z, strength
const HEADS = { signal: [[-4.7, 5.78, 0.115, 1.62, 0.44, 0], [-2.0, 5.7, 0.115, 1.62, 0.44, 0]], pedsignal: [[0, 2.68, 0.095, 0.3, 0.78, 1]] };   // lens faces: x, y, z, w, h, pedestrian?
const PLATE = { name: [1.24, 0.39, 0, 2.34, 0], gantry: [4.95, 2.48, -3.9, 6.7, 0.175], stop: [2.6, 0.3, -1.6, 2.82, 1.135] };                    // w, h, x, y, z
const FRUIT = ['#f08a24', '#d8342c', '#8fbf3a', '#f3d23f', '#7c2f6b'], SODA = ['#ec5b4a', '#f2b632', '#3aa7d8', '#7bc05a'], BALLOON = ['#e8463a', '#f3c13c', '#3aa0d8', '#59b86a', '#e87fb0', '#f6efe6', '#8a63c8'];
const FAMILY = { bike: 'bike', whalee: 'bike', ebike: 'bike', cone: 'cone', bin: 'bin', hydrant: 'hydrant', parasol: 'umbrella', bench: 'bench', hoarding: 'hoarding', boxes: 'box', crate: 'box', sodacrates: 'box', namepost: 'sign', adbox: 'sign', totem: 'sign' };   // coarse groups for scoring
const GREENS = ['#5d8a35', '#7da844', '#3f6a2b'], PETALS = ['#d8398f', '#ee62ad', '#b52a78'], GLASS = ['#d9f3f2', '#a9d8dc', '#ffffff'], BITS = ['fruit', 'can', 'bottle', 'bowl', 'parcel', 'roofbit', 'balloon'];

export function createProps(ctx) {
  let tMark = performance.now(); const bootMs = {}, mark = (k) => { const t = performance.now(); bootMs[k] = Math.round(t - tMark); tMark = t; };
  const { scene, MAP, mapq, bus, quality: Q, colliders } = ctx, rng = makeRng(31), low = Q.name === 'low', hi = Q.name === 'high' || Q.name === 'ultra';
  const U = ctx.sky?.uniforms || {}, uniforms = { uTime: U.uTime || { value: 0 }, uNight: U.uNight || { value: 0 }, uWet: U.uWet || { value: 0 }, uWind: { value: 1 }, uGale: { value: new THREE.Vector3(1, 0, 0) } }, ownTime = !U.uTime, aniso = Math.min(low ? 2 : 8, ctx.renderer.capabilities.getMaxAnisotropy());
  const boxPoly = (b, hx = 1.6, hz = 6.5) => { const c = Math.cos(b.yaw), n = Math.sin(b.yaw); return [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]].map(([u, v]) => [b.x + u * c + v * n, b.z - u * n + v * c]); };
  const avoid = { circles: ctx.landmarks?.keepClear || [], polys: [...(ctx.buildings?.list || []).filter((o) => o.extra && o.poly).map((o) => o.poly), ...(ctx.buildings?.boxes || []).map((b) => boxPoly(b))] };
  // painted bays, hatched areas and planting beds of GROUND keep their paving free of trees and kiosks
  const slab = (x, z, dx, dz, u, v) => [[-u, -v], [u, -v], [u, v], [-u, v]].map(([a, b]) => [x + dx * a - dz * b, z + dz * a + dx * b]);
  for (const y of ctx.ground?.yards || []) if (y.kind !== 'open') avoid.polys.push(slab(y.x, y.z, y.dx, y.dz, y.kind === 'bays' ? 8.4 : 8, y.kind === 'bays' ? 7.9 : 5.6));
  for (const l of ctx.ground?.field?.lots || []) avoid.polys.push(slab(l.x, l.z, l.dirX, l.dirZ, l.len / 2 + 0.5, 3));
  for (const e of METRO_EXITS) { const p = e.at(0, 3.4), q = e.at(0, -4); avoid.polys.push(slab(p[0], p[1], e.s, e.c, 6.6, 4.6), slab(q[0], q[1], e.s, e.c, 2.2, 2.6)); }   // entrances and the step in front of them
  const L = createLayout(MAP, mapq, { foliage: Q.foliage, avoid }), signals = createSignals(MAP, ctx.clock), items = L.items, group = new THREE.Group(); group.name = 'props'; scene.add(group);

  mark('layout');
  // ================================================================ items and colliders
  // state: 0 standing, 1 flying body, 2 gone, 3 never placed (spot already taken by another module), 4 bent over
  items.forEach((it, i) => {
    it.id = i; it.K = KINDS[it.kind]; it.state = 0; it.cid = 0; it.k = it.kind === 'hoarding' ? 'hoarding' + ((i >> 3) % 4) : it.kind; it.sy ??= it.K.tree ? 0.86 + ((i * 7919) % 97) / 97 * 0.3 : 1; it.sz ??= 1;                       // trees vary in proportion as well as size
    if (it.tint === 'leaf') it.tint = LEAFTINT[i % 6]; it.col = it.tint ? new THREE.Color(it.tint) : null;
  });
  function onHit(speed, dx, dz, sim) { hit(this.ref, speed, dx, dz, sim); }                       // one function for every breakable collider (this = the collider)
  function addCollider(it) {
    const K = it.K, s = it.s; if (K.soft || it.kind === 'ramp') return;
    if (K.solid) {
      const o = { y0: it.y - 1, h: K.h * s + 1, tag: K.tree ? 'tree' : 'prop', ref: it, breakable: false };
      if (K.parts) { const c = Math.cos(it.yaw), n = Math.sin(it.yaw); for (const [x, z, hx, hz] of K.parts) colliders.addBox(it.x + x * c + z * n, it.z - x * n + z * c, hx, hz, it.yaw, o); }
      else it.cid = K.circle ? colliders.addCircle(it.x, it.z, K.circle * s, o) : colliders.addBox(it.x, it.z, K.box[0], K.box[2], it.yaw, o); return;
    }
    const [hx, h, hz] = K.box, o = { y0: it.y - 0.1, h: h * s + 0.1, tag: 'prop', ref: it, breakable: true, breakSpeed: K.bs, mass: K.mass, kind: it.kind, onHit };
    if (K.arm) { const l = 1.75 * it.sz; o.y0 = it.y + 0.6; o.h = 0.7; it.cid = colliders.addBox(it.x + Math.sin(it.yaw) * l, it.z + Math.cos(it.yaw) * l, 0.08, l, it.yaw, o); }
    else if (K.circle) it.cid = colliders.addCircle(it.x, it.z, K.circle, o); else if (Math.max(hx, hz) < 1.5 * Math.min(hx, hz)) it.cid = colliders.addCircle(it.x, it.z, Math.max(hx, hz), o); else it.cid = colliders.addBox(it.x, it.z, hx, hz, it.yaw, o);
  }
  const dropCollider = (it) => { if (it.cid) { colliders.remove(it.cid); it.cid = 0; } };
  const probe = [];
  for (const it of items) if (it.kind !== 'ramp' && !it.K.arm && it.zone !== 'forest' && colliders.circle(it.x, it.z, Math.min(0.9, it.K.foot || 0.2), it.y + 0.3, probe, 1.4).length) it.state = 3;      // keep clear of stairs, kiosks, sculptures...
  // no palm in front of the letters of the cruise terminal
  { const v = ctx.landmarks?.places?.cruise_sign; if (v) { const s = Math.sin(v.yaw), c = Math.cos(v.yaw); for (const it of items) if (it.K.tree && it.state === 0) { const dx = it.x - v.x, dz = it.z - v.z, f = dx * s + dz * c, l = dx * c - dz * s; if (f > 0 && f < 46 && Math.abs(l) < 13 + f * 0.12) it.state = 3; } } }
  // the kerb ramp of every zebra stays open, and hydrants do not come in threes
  { const LOOSE = new Set(['newsbox', 'bike', 'whalee', 'ebike', 'boxes', 'barrier', 'cone', 'planter', 'adbox', 'ball', 'bench', 'ebox', 'bin', 'hydrant', 'rail', 'fruitstall', 'ricecart', 'flowerstand', 'dessertcart', 'crate']), land = new Map(), key = (x, z) => (Math.floor(x / 12) + 500) * 4096 + Math.floor(z / 12) + 500;
    for (const c of ctx.ground?.crossings || []) for (const sd of [-1, 1]) { const x = c.x + c.dx * sd * (c.len / 2 + 1.4), z = c.z + c.dz * sd * (c.len / 2 + 1.4); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const k = key(x + a * 12, z + b * 12), l = land.get(k); if (l) l.push([x, z, c]); else land.set(k, [[x, z, c]]); } }
    for (const it of items) if (it.state === 0 && LOOSE.has(it.kind)) for (const [x, z, c] of land.get(key(it.x, it.z)) || []) { const u = (it.x - x) * c.dx + (it.z - z) * c.dz, v = (it.z - z) * c.dx - (it.x - x) * c.dz, r = Math.min(1.2, it.K.foot || 0.3); if (Math.abs(u) < 2.2 + r && Math.abs(v) < 1.7 + r) { it.state = 3; for (const k of it.kids || []) if (k) k.state = 3; break; } }
    const hyd = []; for (const it of items) if (it.state === 0 && it.kind === 'hydrant') { if (hyd.some((h) => (h.x - it.x) ** 2 + (h.z - it.z) ** 2 < 900)) it.state = 3; else hyd.push(it); } }
  for (const it of items) if (it.state === 0) addCollider(it);
  for (const r of L.ramps) {                                                                       // back and upper sides only: nothing can snag a car that is driving up
    const s = Math.sin(r.yaw), c = Math.cos(r.yaw), o = { y0: r.y - 1, tag: 'ramp', breakable: false }, e = r.len / 2 - 0.1, w = r.w / 2 + 0.05; colliders.addBox(r.x + s * e, r.z + c * e, r.w / 2, 0.12, r.yaw, { ...o, h: 1 + r.h * 0.34 });
    for (const q of [-w, w]) colliders.addBox(r.x + s * r.len * 0.3 + c * q, r.z + c * r.len * 0.3 - s * q, 0.06, r.len * 0.18, r.yaw, { ...o, h: 1 + r.h * 0.3 });
  }

  mark('colliders');
  // ================================================================ instanced layers
  const atc = (Q.msaa || 0) > 0, propMat = propMaterial(propAtlas(low ? 0.5 : 1, aniso), uniforms), leafMap = foliageTexture(hi ? 2 : 1, aniso), leafMat = foliageMaterial(leafMap, uniforms, { atc }), leafDepth = foliageDepthMaterial(leafMap, uniforms);
  mark('textures'); const white = new THREE.Color(1, 1, 1), dead = new THREE.Color(0.05, 0.05, 0.055), layers = new Map(), geos = {}, count = {}; for (const it of items) if (it.state === 0) count[it.k] = (count[it.k] || 0) + 1; for (const b of BITS) count[b] = 90;
  function layer(key, geo, mat, cap, shadow = false, depth = null) {
    const m = new THREE.InstancedMesh(geo, mat, cap); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3).setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false; m.count = 0; m.visible = false; m.castShadow = shadow; m.receiveShadow = true; m.name = 'props-' + key; if (depth) m.customDepthMaterial = depth; group.add(m);
    const l = { m, cap, n: 0, fixed: 0, hot: false, mat: m.instanceMatrix.array, col: m.instanceColor.array, tris: (geo.index?.count || 0) / 3 }; layers.set(key, l); return l;
  }
  const CAST = hi ? ['bike', 'whalee', 'ebike', 'lamp', 'busstop', 'parasol', 'hoarding', 'fruitstall', 'ricecart', 'ramp'] : low ? [] : ['parasol', 'busstop', 'ramp', 'fruitstall', 'ricecart'];   // shadow casters are extra draws: only what is missed when absent
  const R0 = low ? 12 : hi ? 40 : 24, R1 = low ? 40 : hi ? 105 : 72, SEE = low ? 0.5 : hi ? 1 : 0.8, bigScale = low ? 0.5 : hi ? 0.95 : 0.8;
  for (const k of Object.keys(count)) {
    const board = k.startsWith('hoarding'), K = KINDS[board ? 'hoarding' : k], n = count[k];
    if (K.tree) { const S = SPECIES[k]; geos[k] = S.make(0).build(); layer(k, geos[k], leafMat, Math.min(n, hi ? 60 : 30), true, leafDepth); layer(k + '1', S.make(1).build(), leafMat, Math.min(n, hi ? 260 : 130), hi && k !== 'royal', leafDepth); }
    else if (K.plant) layer(k, (SPECIES[k] || SPECIES.hedge).make(k).build(), leafMat, Math.min(n, 420));
    else { layer(k, (board ? hoardingVariant(+k.slice(8)) : MODELS[k])().build(), propMat, Math.min(n, 520), CAST.includes(board ? 'hoarding' : k)); if (LOD1[k]) layer(k + '1', LOD1[k]().build(), propMat, Math.min(n, 520)); if (LODH[k] && !low) layer(k + 'h', LODH[k]().build(), propMat, 24, hi); }
  }
  mark('models'); let trees2 = 0, impostorsAt = null, rebakeTrees = null;                                                                                  // impostor triangles, for stats()
  (function impostors() {                                                                          // every tree as one static mesh; the shader hides those near enough to be real
    const bake = bakeImpostors(ctx.renderer, leafMap, geos); rebakeTrees = () => bakeImpostors(ctx.renderer, leafMap, geos, bake.rt); const trees = items.filter((i) => i.K.tree && i.state === 0), g = new THREE.PlaneGeometry(2, 1).translate(0, 0.5, 0), rect = new Float32Array((trees2 = trees.length * 2) * 2), size = new Float32Array(trees.length * 2), o = new THREE.Object3D();
    const mat = impostorMaterial(bake.texture, uniforms, atc), base = mat.onBeforeCompile, uNear = { value: R1 * 0.97 }, uFar = { value: Math.max(320, Q.viewDist * 1.25) };
    mat.onBeforeCompile = (s) => { base(s); s.uniforms.uNear = uNear; s.uniforms.uFar = uFar; s.vertexShader = s.vertexShader.replace('attribute vec4 aRect;', 'uniform float uNear, uFar; attribute vec4 aRect;').replace('float sc = length(instanceMatrix[1].xyz);', 'float sc = length(instanceMatrix[1].xyz); float dCam = distance(cameraPosition.xz, ip.xz); if (dCam < uNear || dCam > uFar) sc = 0.0;'); };
    const m = new THREE.InstancedMesh(g, mat, trees.length); trees.forEach((t, i) => { o.position.set(t.x, t.y, t.z); o.scale.set(t.s, t.s * t.sy, t.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, t.col || white); rect.set(bake.rects[t.kind], i * 4); size.set(SPECIES[t.kind].imp, i * 2); });
    g.setAttribute('aRect', new THREE.InstancedBufferAttribute(rect, 4)); g.setAttribute('aSize', new THREE.InstancedBufferAttribute(size, 2)); m.frustumCulled = false; m.name = 'props-impostors'; group.add(m);
    if (hi) return; const M0 = m.instanceMatrix.array.slice(), C0 = m.instanceColor.array.slice(), R0 = rect.slice(), S0 = size.slice(); let ax = 1e9, az = 1e9; const M = m.instanceMatrix.array, K = m.instanceColor.array, copy = (d, q, i, n, k) => { for (let c = 0; c < k; c++) d[n * k + c] = q[i * k + c]; };   // phones: only the trees within sight are submitted
    impostorsAt = (x, z) => {
      if ((x - ax) ** 2 + (z - az) ** 2 < 3600) return; ax = x; az = z; const far = (uFar.value + 70) ** 2; let n = 0;
      for (let i = 0; i < trees.length; i++) { const t = trees[i]; if ((t.x - x) ** 2 + (t.z - z) ** 2 > far) continue; copy(M, M0, i, n, 16); copy(K, C0, i, n, 3); copy(rect, R0, i, n, 4); copy(size, S0, i, n, 2); n++; }
      m.count = n; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = g.attributes.aRect.needsUpdate = g.attributes.aSize.needsUpdate = true;
    };
  })();
  mark('impostors');
  const dyn = (geo, name, n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); geo.setAttribute(name, a); return a; };
  const pa = plateAtlas(L.plates, low ? 0.5 : 1, aniso), PCAP = 160, HCAP = 200, GCAP = low ? 160 : 420, plateGeo = plateGeometry(), plateRect = dyn(plateGeo, 'aRect', PCAP), headGeo = new THREE.PlaneGeometry(1, 1), headState = dyn(headGeo, 'aState', HCAP), glowGeo = new THREE.PlaneGeometry(1, 1), glowA = dyn(glowGeo, 'aGlow', GCAP);
  L.plates.forEach((p, i) => { if (pa.rects[i]) p.parent.plate = { rect: pa.rects[i], d: PLATE[p.kind] }; });
  const plateL = layer('plates', plateGeo, plateMaterial(pa.texture, uniforms), PCAP), headL = layer('heads', headGeo, headMaterial(uniforms), HCAP), glowL = layer('glow', glowGeo, glowMaterial(uniforms), GCAP), capL = layer('cap', MODELS.cap().build(), propMat, L.caps.length); glowL.m.renderOrder = 5; const headRef = new Array(HCAP), glowRef = new Array(GCAP);

  // ================================================================ matrices
  const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _v = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), A16 = new Float32Array(16);
  function pose(it) { _q.setFromAxisAngle(Y, it.yaw); if (it.lean) _q.multiply(_q2.setFromAxisAngle(Z, it.lean)); if (it.open) _q.multiply(_q2.setFromAxisAngle(X, -it.open)); if (it.tilt) _q.premultiply(_q2.setFromAxisAngle(_v.set(it.tz, 0, -it.tx), it.tilt)); return _q; }
  /** Model matrix of an item incl. lean (sideways), open (barrier arm) and tilt (bent away from a hit). */
  function writeItem(it, a, o, sc) {
    const s = it.s * sc, y = it.y + (it.K.arm ? 1 : 0) - (it.tilt ? 0.2 * Math.sin(it.tilt) : 0); if (it.lean || it.tilt || it.open) { _m.compose(_p.set(it.x, y, it.z), pose(it), _s.set(s, s * it.sy, s * it.sz)).toArray(a, o); return; }
    const c = Math.cos(it.yaw) * s, n = Math.sin(it.yaw) * s; a[o] = c; a[o + 1] = 0; a[o + 2] = -n; a[o + 3] = 0; a[o + 4] = 0; a[o + 5] = s * it.sy; a[o + 6] = 0; a[o + 7] = 0; a[o + 8] = n * it.sz; a[o + 9] = 0; a[o + 10] = c * it.sz; a[o + 11] = 0; a[o + 12] = it.x; a[o + 13] = y; a[o + 14] = it.z; a[o + 15] = 1;
  }
  const local = (it, x, y, z) => { writeItem(it, A16, 0, 1); return _p.set(A16[0] * x + A16[4] * y + A16[8] * z + A16[12], A16[1] * x + A16[5] * y + A16[9] * z + A16[13], A16[2] * x + A16[6] * y + A16[10] * z + A16[14]); };
  const attach = (it, x, y, z, w, h, arr, i) => { writeItem(it, A16, 0, 1); _m.fromArray(A16).multiply(_m2.compose(_p.set(x, y, z), _q.identity(), _s.set(w, h, 1))).toArray(arr, i * 16); };
  const setCol = (l, i, c) => { l.col[i * 3] = c.r; l.col[i * 3 + 1] = c.g; l.col[i * 3 + 2] = c.b; };
  function push(l, it, sc) { if (l.n >= l.cap) return; const i = l.n++; writeItem(it, l.mat, i * 16, sc); setCol(l, i, it.col || white); }

  // ================================================================ visible set
  const gSmall = new Map(), gBig = new Map(), gTree = new Map(), key = (i, j) => (i + 512) * 2048 + j + 512, cellOf = (it) => key(Math.floor(it.x / CELL), Math.floor(it.z / CELL)); let bigSee = 0;
  for (const it of items) { if (it.state === 3) continue; const g = it.K.tree ? gTree : it.K.see > 150 ? gBig : gSmall, k = cellOf(it); if (g === gBig) bigSee = Math.max(bigSee, it.K.see); const c = g.get(k); if (c) c.push(it); else g.set(k, [it]); }
  const view = { x: 1e9, z: 0, dx: 0, dz: 1, cos: 0 }; let dirty = true;
  function visit(grid, R, fn) {
    const i0 = Math.floor((view.x - R) / CELL), i1 = Math.floor((view.x + R) / CELL), j0 = Math.floor((view.z - R) / CELL), j1 = Math.floor((view.z + R) / CELL);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const c = grid.get(key(i, j)); if (!c) continue; const cx = (i + 0.5) * CELL - view.x, cz = (j + 0.5) * CELL - view.z, d = Math.hypot(cx, cz); if (d - 23 > R || (d > 62 && cx * view.dx + cz * view.dz < d * view.cos - 24)) continue;
      for (let q = 0; q < c.length; q++) { const it = c[q]; if (it.state === 1 || it.state === 2) continue; const x = it.x - view.x, z = it.z - view.z; fn(it, Math.sqrt(x * x + z * z)); }
    }
  }
  const fade = (d, R) => Math.max(0.05, Math.min(1, (R - d) / (R * 0.1)));                           // things shrink away at the edge instead of popping
  function addSmall(it, d) { const K = it.K, R = K.see * SEE; if (d >= R) return; const h = K.hi && d < K.hi ? layers.get(it.k + 'h') : null; push(h && h.n < h.cap ? h : layers.get(K.near && d > (low ? K.near * 0.5 : K.near) ? it.k + '1' : it.k), it, fade(d, R)); }
  function addBig(it, d) {
    const R = it.K.see * bigScale, H = HEADS[it.kind], G = LAMP[it.kind]; if (d > R) return; push(layers.get(it.k), it, fade(d, R));
    if (it.plate && plateL.n < PCAP) { const D = it.plate.d, i = plateL.n++; attach(it, D[2], D[3], D[4], D[0], D[1], plateL.mat, i); plateRect.array.set(it.plate.rect, i * 4); }
    if (H && it.data?.dir && !it.dark) for (const h of H) if (headL.n < HCAP) { const i = headL.n++; attach(it, h[0], h[1], h[2], h[3], h[4], headL.mat, i); headRef[i] = it; headState.array[i * 4 + 3] = h[5]; }
    if (G && glowL.n < GCAP) { const i = glowL.n++; local(it, G[0], G[1], G[2]).toArray(glowA.array, i * 4); glowRef[i] = it; }
  }
  function addTree(it, d) { if (d > R1) return; const l = layers.get(it.k); push(d < R0 && l.n < l.cap ? l : layers.get(it.k + '1'), it, 1); }
  function flush(l, from) {
    const m = l.m, n = l.n - from; m.count = l.n; m.visible = l.n > 0; if (n <= 0) return; m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(from * 16, n * 16); m.instanceMatrix.needsUpdate = true;
    if (l !== glowL && l !== headL && l !== plateL) { m.instanceColor.clearUpdateRanges(); m.instanceColor.addUpdateRange(from * 3, n * 3); m.instanceColor.needsUpdate = true; }
  }
  function rebuild() {
    impostorsAt?.(view.x, view.z);
    for (const l of layers.values()) if (l !== capL) l.n = 0; visit(gSmall, 150 * SEE, addSmall); visit(gBig, bigSee * bigScale, addBig); visit(gTree, R1, addTree);
    for (const l of layers.values()) if (l !== capL) { l.fixed = l.n; flush(l, 0); } plateRect.needsUpdate = true; setSignals(); setGlow(); dirty = false;
  }
  function setSignals() {
    const S = headState.array; for (let i = 0; i < headL.n; i++) { const it = headRef[i], D = it.data, ph = it.phase ??= signals.phaseFor(D.node, Math.atan2(D.dir[0], D.dir[1])), st = signals.signalState(D.node, ph); S[i * 4] = st === 'g' ? 2 : st === 'y' && !D.ped ? 1 : 0; S[i * 4 + 1] = signals.signalCountdown(D.node, ph); S[i * 4 + 2] = it.flick ?? 1; }
    headState.needsUpdate = true;
  }
  function setGlow() { for (let i = 0; i < glowL.n; i++) glowA.array[i * 4 + 3] = LAMP[glowRef[i].kind][3] * (glowRef[i].flick ?? 1); glowA.needsUpdate = true; }

  // ================================================================ breaking things
  const RB = L.ramps.map((r) => ({ r, s: Math.sin(r.yaw), c: Math.cos(r.yaw), R: Math.hypot(r.len, r.w) / 2 }));
  /** Height of a ramp surface at a point, 0 where there is none. */
  function rampHeight(x, z) { for (let i = 0; i < RB.length; i++) { const b = RB[i], dx = x - b.r.x, dz = z - b.r.z; if (dx > b.R || dx < -b.R || dz > b.R || dz < -b.R) continue; const f = dx * b.s + dz * b.c, l = dx * b.c - dz * b.s; if (Math.abs(f) <= b.r.len / 2 && Math.abs(l) <= b.r.w / 2) return b.r.y + b.r.h * rampProfile(f / b.r.len + 0.5); } return -Infinity; }
  const floorAt = (x, z, y) => { let h = ctx.ground?.standHeight?.(x, z, y); if (!Number.isFinite(h)) { h = mapq.heightAt(x, z, y); if (h < 0.02 && mapq.surfaceAt(x, z) === 'sidewalk') h = 0.15; } return Math.max(h, rampHeight(x, z)); };
  const fx = createFx(scene, uniforms), wallHits = [];
  function walls(b) {
    colliders.circle(b.x, b.z, Math.min(0.5, Math.max(b.hx, b.hz)), b.y - b.hy, wallHits, b.hy * 2);
    for (const { nx, nz, depth, obj } of wallHits) { if (obj.breakable || obj.tag === 'vehicle' || obj.tag === 'player') continue; b.x += nx * Math.min(0.4, depth); b.z += nz * Math.min(0.4, depth); const vn = b.vx * nx + b.vz * nz; if (vn < 0) { b.vx -= nx * vn * 1.35; b.vz -= nz * vn * 1.35; b.wy += (rng() - 0.5) * 6; } }
  }
  const phys = createBodies({ max: low ? 60 : 120, rng, floor: floorAt, walls }), broken = new Set(), animated = new Set(), jets = [], colors = new Map(); let bodyDraw = false;
  const tintOf = (c) => { let v = colors.get(c); if (!v) colors.set(c, v = new THREE.Color(c)); return v; }, rnd = (a) => (rng() - 0.5) * a;
  /** Turn a standing item into a flying body. */
  function launch(it, speed, dx, dz, { f = 1, up = 1, spin = 1 } = {}) {
    const K = it.K, [hx, h, hz] = K.box, sp = Math.min(speed, 34), k = Math.max(0.42, 1.18 - K.mass / 420) * f, side = rnd(0.34), w = Math.min(13, sp * 0.62) * spin; pose(it); it.state = 1; dropCollider(it);
    const b = it.body = phys.spawn({ kind: it.k, K, item: it, x: it.x, y: it.y + (K.arm ? 1 : 0.02), z: it.z, q: [_q.x, _q.y, _q.z, _q.w], s: it.s, tint: it.col, vx: (dx - dz * side) * sp * k, vz: (dz + dx * side) * sp * k, vy: Math.min(8.5, (1.1 + sp * 0.2) * (K.hop || 1) * (0.7 + rng() * 0.6)) * up,
      wx: dz * w + rnd(3), wz: -dx * w + rnd(3), wy: rnd(w), off: K.arm ? [0, 0, 1.75 * it.sz] : undefined, half: K.arm ? [hx, h / 2, hz * it.sz] : undefined }); b.sz = it.sz; return b;
  }
  function spill(it, speed, dx, dz) {
    const K = it.K, k = K.spill, y = it.y + K.box[1] * 0.45; if (!k) return;
    if (KINDS[k]) { const tints = k === 'fruit' ? FRUIT : k === 'can' ? SODA : null; for (let i = Math.round((K.n || 8) * (low ? 0.5 : 1)); i > 0; i--) { const a = rng() * 6.283, r = 0.4 + rng() * 2.2, f = 0.35 + rng() * 0.5; phys.spawn({ kind: k, K: KINDS[k], x: it.x + rnd(K.box[0]), y: y + rng() * 0.4, z: it.z + rnd(K.box[2]), yaw: rng() * 6, tint: tints && tintOf(rng.pick(tints)), vx: dx * speed * f + Math.cos(a) * r, vz: dz * speed * f + Math.sin(a) * r, vy: 1.6 + rng() * 3.6, wx: rnd(18), wy: rnd(12), wz: rnd(18) }); } return; }
    const [kind, n, cols] = { paper: ['paper', 34, ['#f2efe4', '#e8d9c2', '#ffffff', '#d95546']], litter: ['litter', 14, ['#e9e6da', '#d95546', '#5fb2d8', '#8ac26a']], petal: ['petal', 60, ['#f2f0ea', '#e8486a', '#f3c13c', '#b45ac0', '#f58a5a']], leaf: ['leaf', 24, GREENS] }[k];
    fx.emit(kind, it.x, y, it.z, n, { vx: dx * speed * 0.35, vz: dz * speed * 0.35, vy: 2.8, spread: 2.4, box: 0.5, floor: it.y, colors: cols });
  }
  const ACT = {
    fly: (it, s, x, z) => launch(it, s, x, z),
    bend(it, s, x, z, v) { it.state = 4; dropCollider(it); it.tx = x; it.tz = z; it.tiltTo = Math.min(1.36, 0.22 + s * 0.045); it.tilt = 0.01; it.tv = s * 0.16; it.dieAt = ctx.clock.t + 0.8 + rng() * 2; animated.add(it); fx.emit('spark', it.x, it.y + 0.5, it.z, 22, { ...v, spread: 4, vy: 3, color: '#ffc56a' }); fx.emit('chip', it.x, it.y + 0.2, it.z, 8, { ...v, spread: 2.4, color: '#8a857b' }); },
    domino(it, s, x, z) { launch(it, s, x, z, { up: 0.8 }); topple(it, s, x, z); },
    hydrant(it, s, x, z) { launch(it, s, x, z, { up: 1.7 }); jets.push({ x: it.x, y: it.y, z: it.z, t: 20, acc: 0 }); ctx.ground?.decal?.('water', it.x, it.z, 3.4); },
    glass(it, s, x, z, v) { launch(it, s, x, z, { up: 0.6, spin: 0.7 }); fx.emit('glass', it.x, it.y + 1.2, it.z, low ? 26 : 60, { ...v, vy: 2.4, spread: 3.4, box: 0.6, colors: GLASS }); },
    leaves(it, s, x, z, v) { it.state = 2; dropCollider(it); fx.emit('leaf', it.x, it.y + 0.5, it.z, 26, { ...v, vy: 2.6, spread: 2.2, box: 0.6, colors: GREENS }); },
    petals(it, s, x, z, v) { ACT.leaves(it, s, x, z, v); fx.emit('petal', it.x, it.y + 0.6, it.z, 34, { ...v, vy: 3, spread: 2.4, box: 0.6, colors: PETALS }); },
    burst(it, s, x, z, v) { const soda = it.kind === 'sodacrates'; it.state = 2; dropCollider(it); fx.emit('chip', it.x, it.y + 0.4, it.z, 16, { ...v, vy: 3, spread: 3, color: soda ? '#c8322a' : '#c39a66' }); if (soda) fx.emit('drop', it.x, it.y + 0.5, it.z, 30, { ...v, vy: 4.5, spread: 2.4, color: '#ffd98a' }); },
    stall(it, s, x, z, v) { launch(it, s, x, z, { up: 0.75, spin: 0.55, f: 0.8 }); phys.spawn({ kind: 'roofbit', K: KINDS.roofbit, x: it.x, y: it.y + 2.1, z: it.z, yaw: it.yaw, tint: tintOf(it.kind === 'fruitstall' ? '#2c8a50' : it.kind === 'dessertcart' ? '#c98a3a' : '#c8281e'), vx: x * s * 0.55, vz: z * s * 0.55, vy: 5.5, wx: rnd(9), wz: rnd(9) }); fx.emit('chip', it.x, it.y + 1, it.z, 22, { ...v, vy: 3.4, spread: 3.4, box: 0.7, colors: ['#9a7347', '#d9dddd', '#f4efe2'] }); },
    balloons(it, s, x, z) { launch(it, s, x, z); for (let i = 0; i < 12; i++) phys.spawn({ kind: 'balloon', K: KINDS.balloon, x: it.x + rnd(0.8), y: it.y + 2 + rng() * 0.6, z: it.z + rnd(0.8), yaw: rng() * 6, tint: tintOf(BALLOON[i % 7]), vx: x * s * 0.2 + rnd(2), vz: z * s * 0.2 + rnd(2), vy: 1.4 + rng() }); },
    wheel(it, s, x, z) { launch(it, s, x, z, { up: 1.25, spin: 1.15 }).wy += rnd(9); },
    snap(it, s, x, z, v) { launch(it, s, x, z, { up: 1.15 }).wy += (rng() < 0.5 ? -1 : 1) * 8; fx.emit('chip', it.x + x, it.y + 1, it.z + z, 12, { ...v, spread: 3, colors: ['#ffffff', '#d2281e'] }); },
    topple(it, s, x, z, v) { launch(it, s, x, z, { up: 0.5, spin: 0.75, f: 0.85 }); fx.emit('dust', it.x, it.y + 0.4, it.z, 8, { ...v, spread: 1.6, color: '#b9ad98' }); },
  };
  /** Knock an item over. Called by cars through the colliders; missions may call it too. Returns true if it broke. */
  function hit(it, speed = 8, dx = 0, dz = 1, sim = null, quiet = false) {
    if (it.state || it.K.solid) return false; const K = it.K, l = Math.hypot(dx, dz) || 1, v = { vx: dx / l * speed * 0.4, vz: dz / l * speed * 0.4, floor: it.y }; dx /= l; dz /= l; broken.add(it); it.when = ctx.clock.t; (ACT[K.act] || ACT.fly)(it, speed, dx, dz, v); spill(it, speed, dx, dz);
    if (it.kids) for (const c of it.kids) c.state = 2; if (K.spark) fx.emit('spark', it.x, it.y + 0.9, it.z, 34, { ...v, spread: 4.4, vy: 3.6, colors: ['#8fd0ff', '#ffe08a', '#ffffff'] }); if (K.glass) fx.emit('glass', it.x, it.y + 1.4, it.z, 30, { ...v, spread: 3, box: 0.6, colors: GLASS }); if (K.splash) fx.emit('drop', it.x, it.y + 0.5, it.z, 34, { ...v, vy: 4, spread: 3, color: '#cfeaf2' });
    dirty = true; if (!quiet) bus.emit('prop:break', { kind: it.kind, family: K.act === 'stall' ? 'stall' : FAMILY[it.kind] || 'misc', x: it.x, z: it.z, y: it.y, speed, mass: K.mass, sim }); return true;
  }
  /** The rest of a bike row goes down like dominoes, away from the bike that was hit. */
  function topple(from, speed, dx, dz) {
    if (!from.row) return; const cx = Math.cos(from.yaw), cz = -Math.sin(from.yaw), push2 = dx * cx + dz * cz, i = Math.floor(from.x / CELL), j = Math.floor(from.z / CELL);
    for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (const it of gSmall.get(key(a, b)) || []) {
      if (it.row !== from.row || it === from || it.state || Math.abs(it.lean || 0) > 0.9) continue; const u = (it.x - from.x) * cx + (it.z - from.z) * cz, side = u >= 0 ? 1 : -1; if (Math.abs(push2) > 0.35 && Math.sign(push2) !== side) continue;     // a side-on hit only topples the far half
      it.fallAt = ctx.clock.t + Math.abs(u) / Math.max(4.5, Math.min(13, speed * 0.8)); it.fallDir = -side; it.lv = 0; animated.add(it);
    }
  }
  function animate(dt) {
    const t = ctx.clock.t;
    for (const it of animated) {
      if (it.fallAt !== undefined) {
        if (it.state) { animated.delete(it); it.fallAt = undefined; continue; } if (t < it.fallAt) continue; if (!it.fell) { it.fell = true; broken.add(it); it.when = t; bus.emit('prop:topple', { kind: it.kind, x: it.x, z: it.z }); ctx.audio?.play?.('clatter', { x: it.x, z: it.z, vol: 0.35, pitch: 1.1 + rng() * 0.3 }); }
        const a = Math.abs(it.lean || 0.02), stop = 1.14 + (it.rowI % 3) * 0.06; it.lv += (9.5 * Math.sin(a) + 3.5) * dt; let n = a + it.lv * dt; if (n >= stop) { n = stop; it.lv *= -0.22; if (it.lv > -0.25) { animated.delete(it); it.fallAt = undefined; } } it.lean = n * it.fallDir;
      } else if (it.tiltTo !== undefined) {                                                       // bent pole: springy, flickers, then dies with a last spark
        const e = it.tiltTo - it.tilt, left = it.dieAt - t; it.tv += (e * 58 - it.tv * 7) * dt; it.tilt += it.tv * dt; it.flick = left > 0 ? (Math.sin(t * 61 + it.id) * Math.sin(t * 23) > -0.1 ? 1 : 0.08) : 0; it.col = it.flick > 0.5 ? white : dead;
        if (left <= 0 && !it.dark) { it.dark = true; const g = LAMP[it.kind] || [0, 3, 0]; local(it, g[0], g[1], g[2]); fx.emit('spark', _p.x, _p.y, _p.z, 16, { spread: 2, vy: 0.5, color: '#ffd98a', floor: it.y }); if (it.glow) ctx.sky?.setLamp?.(it.glow, false); } if (it.dark && Math.abs(e) < 0.004 && Math.abs(it.tv) < 0.02) { animated.delete(it); it.tiltTo = undefined; }
      } else animated.delete(it);
      dirty = true;
    }
  }
  function restore(it) {
    if (it.body?.item === it) phys.remove(it.body); it.body = null; if (it.glow) ctx.sky?.setLamp?.(it.glow, true); const gone = it.state !== 0; it.state = 0; it.tilt = it.lean = it.open = 0; it.tiltTo = it.fallAt = it.flick = undefined; it.fell = it.dark = false; animated.delete(it); if (LAMP[it.kind] || HEADS[it.kind]) it.col = null;
    if (it.kids) for (const c of it.kids) c.state = 0; if (gone) addCollider(it); broken.delete(it); dirty = bodyDraw = true;
  }
  function respawn() {                                                                             // only what nobody is looking at comes back
    const t = ctx.clock.t; if (!ctx.seasons?.holdMess) for (const it of broken) { const x = it.x - view.x, z = it.z - view.z, d = Math.hypot(x, z), seen = d < 24 || x * view.dx + z * view.dz > d * view.cos, age = t - it.when; if ((age > 25 && d > 75 && !seen) || (age > 12 && d > it.K.see + 20) || (broken.size > 500 && !seen)) restore(it); }
    for (let i = phys.bodies.length - 1; i >= 0; i--) { const b = phys.bodies[i]; if (!b.bit) continue; const d = Math.hypot(b.x - view.x, b.z - view.z); if (b.buoy ? b.age > 14 : (b.age > 30 && d > 40) || d > 160) { phys.remove(b); bodyDraw = true; } }
  }
  // ---------------------------------------------------------------- shared bikes leave their rows and come back somewhere else (game/sharedbikes.js)
  const leaveCell = (it) => { const c = gSmall.get(cellOf(it)), i = c ? c.indexOf(it) : -1; if (i >= 0) c.splice(i, 1); };
  /** Take a small item out of the street, standing, toppled or still rolling; it keeps existing and must be park()ed again. Returns its pose. */
  function take(it) {
    if (it.away || (it.state !== 0 && it.state !== 1)) return null; const b = it.body?.item === it ? it.body : null, at = { x: it.x, y: it.y, z: it.z, yaw: it.yaw, lying: Math.abs(it.lean || 0) > 0.9 || !!b };
    if (b) { at.x = b.x; at.z = b.z; at.y = floorAt(b.x, b.z, b.y); at.yaw = Math.atan2(2 * (b.qx * b.qz + b.qw * b.qy), 1 - 2 * (b.qx * b.qx + b.qy * b.qy)); phys.remove(b); bodyDraw = true; }
    it.body = null; animated.delete(it); broken.delete(it); dropCollider(it); leaveCell(it); it.fallAt = it.tiltTo = it.flick = undefined; it.fell = false; it.tilt = 0; it.state = 2; it.away = true; dirty = true; return at;
  }
  /** Put a taken item down for good: it is an ordinary prop again at its new place. */
  function park(it, { x, y, z, yaw = 0, lean = 0, row = 0, rowI = 0 }) {
    if (!it.away) take(it); it.x = x; it.z = z; it.y = y ?? floorAt(x, z, 1); it.yaw = yaw; it.lean = lean; it.row = row; it.rowI = rowI; it.lv = 0; it.state = 0; it.away = false; addCollider(it); const k = cellOf(it), c = gSmall.get(k); if (c) c.push(it); else gSmall.set(k, [it]); dirty = true; return it;
  }
  /** Throw an item over without the noise and the crowd of a real smash: a fallen bike. */
  function tumble(it, speed, dx, dz) { if (it.state) return; const l = Math.hypot(dx, dz) || 1; broken.add(it); it.when = ctx.clock.t; launch(it, speed, dx / l, dz / l, { up: 0.7, spin: 0.7 }); dirty = true; }
  /** Where an item is right now, also while it tumbles. */
  const whereIs = (it) => it.body?.item === it ? it.body : it;
  /** Small items of one of `kinds` near a point: fn(item, x, z, distance). */
  function eachNear(x, z, r, kinds, fn) { const i0 = Math.floor((x - r - 8) / CELL), i1 = Math.floor((x + r + 8) / CELL), j0 = Math.floor((z - r - 8) / CELL), j1 = Math.floor((z + r + 8) / CELL); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (const it of gSmall.get(key(i, j)) || []) { if ((it.state !== 0 && it.state !== 1) || !kinds.includes(it.kind)) continue; const w = whereIs(it), d = Math.hypot(w.x - x, w.z - z); if (d < r) fn(it, w.x, w.z, d); } }
  const car = { x: 0, y: 0, z: 0, vx: 0, vz: 0, yaw: 0, halfW: 1, halfL: 2, h: 1.4 };
  function shoveAll() {                                                                            // debris can be driven into again
    for (const v of ctx.vehicles?.list || []) { const p = v.pos, sp = v.speed || 0; if (!p || Math.abs(sp) < 1 || v.isBoat) continue; car.x = p.x; car.y = p.y || 0; car.z = p.z; car.yaw = v.yaw; car.vx = v.vel?.x ?? Math.sin(v.yaw) * sp; car.vz = v.vel?.z ?? Math.cos(v.yaw) * sp; car.halfW = v.halfW || 0.95; car.halfL = v.halfL || 2.2; car.h = v.h || 1.4; for (const b of phys.bodies) if (b.age > 0.25 && Math.abs(b.x - car.x) < 7 && Math.abs(b.z - car.z) < 7) phys.shove(b, car); }
  }
  function onLand(b, j) { if (b.bit || j < 3) return; if (b.K.mass > 40) fx.emit('dust', b.x, b.fy + 0.1, b.z, 3, { spread: 1.2, vy: 0.4, color: '#b9ad98', floor: b.fy }); if (!b.said || b.age - b.said > 0.4) { b.said = b.age; ctx.audio?.play?.('clatter', { x: b.x, z: b.z, vol: Math.min(1, j / 9), pitch: b.K.mass > 60 ? 0.7 : 1.2 }); } }

  // ================================================================ caps, gates, water, steam
  function takeCap(id) { const c = L.caps[id]; if (!c || c.taken) return false; c.taken = true; fx.emit('spark', c.x, c.y, c.z, 26, { spread: 2.4, vy: 2, color: '#ffd05a', floor: c.y - 0.7 }); return true; }
  /** The mission system owns collecting: whatever list it collects from is what gets drawn, so a visible cap can always be picked up. */
  const capList = () => ctx.missions?.fun?.caps || L.caps, capY = (c) => { if (L.caps[c.id] === c) return c.y; return c.capY ??= floorAt(c.x, c.z, c.y ?? 0) + 0.75; };
  bus.on('game:ready', () => {
    const ph = ctx.missions?.fun?.photos; if (!ph) return; const signs = items.filter((i) => i.kind === 'photospot');
    signs.forEach((it, i) => { const p = ph[i]; if (!p) return; const c = gSmall.get(cellOf(it)), k = c.indexOf(it); c.splice(k, 1); it.x = p.x; it.z = p.z; it.y = floorAt(p.x, p.z, p.y ?? 0); const n = cellOf(it), d = gSmall.get(n); if (d) d.push(it); else gSmall.set(n, [it]); }); dirty = true;
  });
  function updateCaps() { const t = ctx.clock.t; capL.n = 0; for (const c of capList()) if (!c.taken && !c.got && capL.n < capL.cap && (c.x - view.x) ** 2 + (c.z - view.z) ** 2 < 19600) _m.compose(_p.set(c.x, capY(c) + Math.sin(t * 2 + c.id) * 0.08, c.z), _q.setFromAxisAngle(Y, t * 1.9 + c.id), _s.setScalar(1)).toArray(capL.mat, capL.n++ * 16); flush(capL, 0); }
  function updateGates(dt) {                                                                       // arms lift for anyone patient; everybody else goes through them
    for (const g of L.gates) { if (Math.abs(g.x - view.x) > 170 || Math.abs(g.z - view.z) > 170) continue; let want = false; for (const v of ctx.vehicles?.list || []) { const p = v.pos; if (p && (p.x - g.x) ** 2 + (p.z - g.z) ** 2 < 150 && Math.abs(v.speed || 0) < 8.5) want = true; }
      for (const a of g.arms) { if (a.state) continue; const o = a.open || 0, n = want ? Math.min(1.42, o + dt * 1.5) : Math.max(0, o - dt * 1.1); if (n === o) continue; a.open = n; dirty = true; if (n > 0.55) dropCollider(a); else if (n < 0.3 && !a.cid) addCollider(a); } }
  }
  function updateJets(dt) {
    for (let i = jets.length - 1; i >= 0; i--) {
      const j = jets[i]; if ((j.t -= dt) <= 0) { jets.splice(i, 1); continue; } if (Math.hypot(j.x - view.x, j.z - view.z) > 140) continue; const p = Math.min(1, j.t / 3), n = (j.acc += dt * (low ? 70 : 170)) | 0; j.acc -= n;
      fx.emit('drop', j.x, j.y + 0.2, j.z, n, { vy: 10.5 * p + 1, spread: 0.95, box: 0.07, size: 1.5, colors: ['#bfe0ee', '#e6f6fb', '#a9d2e6'], floor: j.y }); if (rng() < dt * 34) fx.emit('mist', j.x, j.y + 2.2 * p + rng() * 1.6, j.z, 1, { vy: 1.2, spread: 0.7, size: 1.7, color: '#c9e4ef', floor: j.y });
      for (const b of phys.bodies) if (Math.abs(b.x - j.x) < 0.7 && Math.abs(b.z - j.z) < 0.7 && b.y < j.y + 3) { phys.wake(b); b.vy += 34 * dt * p; }
    }
  }
  const cooks = items.filter((i) => i.state === 0 && ['ricecart', 'wokstand', 'dessertcart'].includes(i.kind));
  function steam() { for (const it of cooks) if (!it.state && (it.x - view.x) ** 2 + (it.z - view.z) ** 2 < 2000) { local(it, it.kind === 'wokstand' && rng() < 0.5 ? 0.15 : -0.5, it.kind === 'ricecart' ? 1.4 : 1.2, 0); fx.emit('steam', _p.x, _p.y, _p.z, 1, { vy: 0.7, spread: 0.16, box: 0.12, color: '#f4f6f6', floor: it.y }); } }

  // ================================================================ frame
  let tail = 0, tSlow = 0, tSig = 0, tSteam = 0; const fwd = new THREE.Vector3();
  function drawBodies() {                                                                          // flying things are appended behind the standing instances
    for (const l of layers.values()) if (l !== capL) l.n = l.fixed; for (const b of phys.bodies) { const l = layers.get(b.kind); if (!l || l.n >= l.cap) continue; const i = l.n++; phys.writeMatrix(b, l.mat, i * 16); setCol(l, i, b.tint || white); l.hot = true; }
    for (const l of layers.values()) if (l !== capL && (l.hot || l.m.count !== l.n)) { flush(l, l.fixed); l.hot = false; }
  }
  function update(dt) {
    if (ownTime) uniforms.uTime.value = ctx.clock.t; uniforms.uWind.value = 0.8 + 0.4 * Math.sin(ctx.clock.t * 0.11) + (ctx.weather?.rain || 0) * 1.5;
    const cam = ctx.camera; cam.getWorldDirection(fwd); const hl = Math.hypot(fwd.x, fwd.z) || 1, dx = fwd.x / hl, dz = fwd.z / hl, half = Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect) + 0.42, cos = Math.abs(fwd.y) > 0.8 ? -1 : Math.cos(Math.min(3, half));
    if (dirty || (cam.position.x - view.x) ** 2 + (cam.position.z - view.z) ** 2 > 12 || dx * view.dx + dz * view.dz < 0.985 || Math.abs(cos - view.cos) > 0.05) { view.x = cam.position.x; view.z = cam.position.z; view.dx = dx; view.dz = dz; view.cos = cos; dirty = true; }
    if (animated.size) animate(dt); updateGates(dt); updateJets(dt); const live = phys.bodies.length; if (live) { shoveAll(); phys.update(dt, onLand); }
    if (dirty) { rebuild(); drawBodies(); } else if (live || tail || bodyDraw) drawBodies(); tail = live; bodyDraw = false;
    if ((tSlow += dt) > 0.5) { tSlow = 0; respawn(); } if ((tSig += dt) > 0.2) { tSig = 0; setSignals(); } if ((tSteam += dt) > 0.22) { tSteam = 0; steam(); } glowL.m.visible = glowL.n > 0 && uniforms.uNight.value > 0.02; updateCaps(); fx.update(dt, ctx.sun);
  }

  // ================================================================ night light for SKY's glow map
  const standing = items.filter((i) => i.state === 0), lamps = standing.filter((i) => LAMP[i.kind]).map((i) => { const g = LAMP[i.kind], big = i.kind === 'lamp'; return i.glow = { x: i.x + Math.sin(i.yaw) * g[2], z: i.z + Math.cos(i.yaw) * g[2], r: big ? 15 : 8.5, color: big ? '#ffb765' : i.kind === 'promlamp' ? '#ffcf94' : '#ff8a4a', i: big ? 1 : 0.7 }; });
  if (ctx.sky?.addGlow) for (const it of standing) { const g = it.K.act === 'stall' ? [5, '#ffcf8a', 0.7] : { adbox: [4.5, '#dfeaf2', 0.4], vending: [4, '#9fe6e6', 0.4], totem: [6, '#7fe0a8', 0.4], busstop: [6, '#ffeccc', 0.6] }[it.kind]; if (g) ctx.sky.addGlow(it.x, it.z, ...g); }

  mark('rest');
  return {
    bootMs, update, rebake: () => rebakeTrees?.(), lamps, ramps: L.ramps, rampHeight, /** Wind: like hit(), but nobody is to blame (no prop:break event). fall() tips a bike row over without throwing the first one. */
    blow: (it, speed, dx, dz) => hit(it, speed, dx, dz, null, true), fall(it, speed, dx, dz) { if (it.state || Math.abs(it.lean || 0) > 0.9 || !animated) return false; const side = Math.sign(dx * Math.cos(it.yaw) - dz * Math.sin(it.yaw)) || 1; it.fallAt = ctx.clock.t; it.fallDir = -side; it.lv = 0; animated.add(it); if (it.row) topple(it, speed, dx, dz); return true; },
    spawnBody: phys.spawn, removeBody: phys.remove, wakeBody: phys.wake, kinds: KINDS, restore, caps: L.caps, takeCap, photoSpots: L.photoSpots, gates: L.gates, items, hit, group, bodies: phys.bodies, fx, take, park, tumble, refresh() { dirty = true; }, whereIs, eachNear, material: propMat, uniforms, floorAt,
    signalState: signals.signalState, signalCountdown: signals.signalCountdown, signalPhase: signals.phaseFor,
    /** Nearest standing breakable (smash challenge, tests). */
    nearest(x, z, r = 30, kind = null) { let best = null, bd = r * r; for (const it of items) { if (it.state || it.K.solid || it.K.soft || (kind && it.kind !== kind)) continue; const d = (it.x - x) ** 2 + (it.z - z) ** 2; if (d < bd) { bd = d; best = it; } } return best; },
    /** Put everything back at once (mission restart). */
    reset() { for (const it of [...broken]) restore(it); jets.length = 0; for (let i = phys.bodies.length - 1; i >= 0; i--) phys.remove(phys.bodies[i]); dirty = true; },
    stats() { const by = {}; let calls = 1, tris = trees2, shadow = 0; for (const [k, l] of layers) if (l.m.visible && l.m.count) { calls++; tris += l.m.count * l.tris; if (l.m.castShadow) { shadow++; tris += l.m.count * l.tris; } by[k] = [l.m.count, l.tris]; } return { calls: calls + shadow, shadow, tris, by, items: items.length, awake: phys.bodies.filter((b) => !b.asleep).length }; },
  };
}
