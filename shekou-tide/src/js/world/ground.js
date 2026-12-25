// GROUND: everything underfoot and under tyres. Data → ground_field, surfaces → ground_tex + ground_mat, paint → ground_marks, tunnel/railings/bridges → ground_structures.
//   standHeight(x,z,yHint)  surfaceAt(x,z,yHint)  roadDist(x,z)  skid(x,z,yaw,width,alpha)  decal(kind,x,z,r)  crossings  parking  ladders  addLightPool → sky.addGlow
import * as THREE from 'three';
import { createField, KERB } from './ground_field.js';
import { bakeGroundTextures } from './ground_tex.js';
import { createGroundMaterials } from './ground_mat.js';
import { buildMarks, drawGlyphs } from './ground_marks.js';
import { createMirror } from './ground_mirror.js';
import { createStructures } from './ground_structures.js';
import { planYards } from './ground_lots.js';
import { createTufts } from './ground_grass.js';
import { makeCanvas } from './tex.js';

export function createGround(ctx) {
  const { MAP, mapq, scene, renderer } = ctx, low = ctx.quality.name === 'low', T0 = performance.now(), perf = {}, lap = (n) => { perf[n] = Math.round(performance.now() - T0); }, root = new THREE.Group(); root.name = 'ground'; scene.add(root);
  const field = createField(MAP, mapq); field.prepare();                    // before the materials: they upload its lattices
  lap('field'); const mirror = ctx.mirror = createMirror(ctx), tex = bakeGroundTextures(renderer, low ? 256 : 512), tBake = lap('bake'), mats = createGroundMaterials(ctx, tex, field, mirror); void tBake;
  lap('materials'); const flatGeo = (c) => { const g = new THREE.BufferGeometry(), ib = new THREE.InterleavedBuffer(c.normals, 4); g.setAttribute('position', new THREE.BufferAttribute(c.positions, 3)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(ib, 3, 0, true)); g.setAttribute('aMat', new THREE.InterleavedBufferAttribute(ib, 1, 3, false)); g.setIndex(new THREE.BufferAttribute(c.index, 1)); return g; };
  const lod = createLod(ctx, field, mats, mirror, root, flatGeo);
  lap('lod');
  // medians: raised planted ribbons between the carriageways, in the same material
  root.add(medianMesh(field, mats.ground), ...pathMeshes(field, mats.overlay));
  const yards = planYards(MAP, mapq, field), marks = buildMarks(MAP, mapq, field, yards), glyphs = makeCanvas(low ? 512 : 1024, low ? 512 : 1024); drawGlyphs(glyphs.getContext('2d'), glyphs.width);
  const gt = new THREE.CanvasTexture(glyphs); gt.anisotropy = 8; gt.generateMipmaps = true; mats.glyph.value = gt;
  for (const c of marks.chunks) { const m = markMesh(c.pos, c.uv, c.kind, c.idx); m.geometry.computeBoundingSphere(); m.matrixAutoUpdate = false; m.name = 'marks ' + c.key; mirror.hide(m); root.add(m); lod.marks.push(m); }
  function markMesh(pos, uv, kind, idx) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('aKind', new THREE.BufferAttribute(kind, 4)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(pos.length).fill(0).map((v, i) => i % 3 === 1 ? 127 : 0), 3, true)); g.setIndex(new THREE.BufferAttribute(idx, 1)); const m = new THREE.Mesh(g, mats.marks); m.receiveShadow = true; m.renderOrder = 1; return m; }
  lap('marks'); const built = createStructures(ctx, field, mats.ground, yards), tufts = createTufts(ctx, mats.shared, field); built.group.traverse((o) => { if (o.isMesh && /^edge-/.test(o.name)) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); lod.cells.push(o); } }); if (tufts) { root.add(tufts.mesh); mirror.hide(tufts.mesh); }

  lap('structures');
  // ------------------------------------------------------------------ skid marks and decals: one pooled mesh, oldest quads are overwritten
  const NQ = low ? 700 : 1800, dyn = markMesh(new Float32Array(NQ * 12), new Float32Array(NQ * 8), new Float32Array(NQ * 16), new Uint16Array(NQ * 6)); { const i = dyn.geometry.index.array; for (let q = 0; q < NQ; q++) i.set([q * 4, q * 4 + 2, q * 4 + 1, q * 4, q * 4 + 3, q * 4 + 2], q * 6); }
  dyn.frustumCulled = false; dyn.renderOrder = 2; dyn.name = 'skids'; dyn.visible = false; mirror.hide(dyn); root.add(dyn); const DP = dyn.geometry.attributes.position, DU = dyn.geometry.attributes.uv, DK = dyn.geometry.attributes.aKind; for (const a of [DP, DU, DK]) a.setUsage(THREE.DynamicDrawUsage);
  let head = 0, d0 = NQ, d1 = -1; const trails = Array.from({ length: 24 }, () => ({ x: 0, z: 0, lx: 0, lz: 0, rx: 0, rz: 0, y: 0, w: 0, a: 0, t: -9 }));
  function put(p, u, k0, k1, k2, k3, a0 = 1, a1 = 1) { const q = head; head = (head + 1) % NQ; DP.array.set(p, q * 12); DU.array.set(u, q * 8); for (let i = 0; i < 4; i++) { const o = q * 16 + i * 4; DK.array[o] = k0; DK.array[o + 1] = k1 * (k0 === 12 ? (i < 2 ? a0 : a1) : 1); DK.array[o + 2] = k2; DK.array[o + 3] = k3; } d0 = Math.min(d0, q); d1 = Math.max(d1, q); dyn.visible = true; return q; }
  const PB = new Float32Array(12), UB = new Float32Array([-1, 0, 1, 0, 1, 1, -1, 1]), UD = new Float32Array(8);
  /** Call every frame per sliding wheel; nearby calls join up into a ribbon. alpha 0..1 */
  function skid(x, z, yaw, width = 0.22, alpha = 0.7, yHint) {
    const now = ctx.clock.t; let tr = null, best = 2.2; for (const t of trails) { if (now - t.t > 0.14 || now === t.t && Math.hypot(x - t.x, z - t.z) < 1e-6) continue; const d = Math.hypot(x - t.x, z - t.z); if (d < best) { best = d; tr = t; } }
    const y = standHeight(x, z, yHint ?? ctx.focus.y + 1) + 0.017; if (y < -0.5) return;
    if (!tr) { tr = trails[0]; for (const t of trails) if (t.t < tr.t) tr = t; const c = Math.cos(yaw), s = Math.sin(yaw), h = width / 2; tr.x = x; tr.z = z; tr.lx = x + c * h; tr.lz = z - s * h; tr.rx = x - c * h; tr.rz = z + s * h; tr.y = y; tr.a = 0; tr.t = now; return; }
    tr.t = now; if (best < 0.16) return; const dx = (x - tr.x) / best, dz = (z - tr.z) / best, h = Math.max(width * Math.abs(dx * Math.sin(yaw) + dz * Math.cos(yaw)), width * 0.6) / 2, lx = x + dz * h, lz = z - dx * h, rx = x - dz * h, rz = z + dx * h;
    PB[0] = tr.lx; PB[1] = tr.y; PB[2] = tr.lz; PB[3] = tr.rx; PB[4] = tr.y; PB[5] = tr.rz; PB[6] = rx; PB[7] = y; PB[8] = rz; PB[9] = lx; PB[10] = y; PB[11] = lz; put(PB, UB, 12, alpha, now, 0, 1, 1); tr.x = x; tr.z = z; tr.lx = lx; tr.lz = lz; tr.rx = rx; tr.rz = rz; tr.y = y;
  }
  const KIND = { oil: 0, scorch: 0, stain: 0, soup: 0, water: 1, wet: 1 };
  function decal(kind, x, z, r = 0.8) { const y = standHeight(x, z, ctx.focus.y + 1) + 0.014, a = (x * 13.7 + z * 7.1) % 6.28, c = Math.cos(a) * r, s = Math.sin(a) * r; if (y < -0.5) return; PB.set([x - c + s, y, z - s - c, x + c + s, y, z + s - c, x + c - s, y, z + s + c, x - c - s, y, z - s + c]); UD.set([-r, -r, r, -r, r, r, -r, r]); put(PB, UD, 8, r, Math.abs(x * 3 + z * 5) % 60, KIND[kind] ?? 0); }

  // ------------------------------------------------------------------ queries
  /** Floor under a point: ground + kerbs + bridges + landmark platforms + stunt ramps. yHint = current feet height (picks tunnel or hill, deck or water). */
  function standHeight(x, z, yHint) {
    const U = ctx.metro?.standHeight?.(x, z, yHint); if (U !== undefined) return U;      // station floors, stairs and entrances
    let h = field.groundHeight(x, z, yHint); if (h < 0) { const b = built.bridgeHeight(x, z); if (b > h && (yHint === undefined || yHint > b - 1)) h = b; } else { const b = built.bridgeHeight(x, z); if (b > h) h = b; }
    const reach = yHint === undefined ? 1e9 : yHint + 0.75, L = ctx.landmarks, R = ctx.props; if (L && L.standHeight) { const p = L.standHeight(x, z, yHint); if (p > h && p <= reach) h = p; } if (R && R.rampHeight) { const p = R.rampHeight(x, z); if (p > h && p <= reach) h = p; } { const p = ctx.seaside?.standHeight?.(x, z, yHint); if (p > h && p <= reach) h = p; } return h;      // decks of the sightseeing boat
  }
  const NAMES = ['road', 'sidewalk', 'plaza', 'grass', 'forest', 'plaza', 'plaza', 'sand', 'sand', 'sidewalk', 'sidewalk', 'grass', 'pier'];
  function surfaceAt(x, z, yHint) { if (yHint !== undefined && yHint < 7 && mapq.inTunnel(x, z)) return 'road'; if (field.waterDist(x, z) < 0) return standHeight(x, z, yHint) > -1.2 && !mapq.waterAt(x, z) || built.bridgeHeight(x, z) > 0 ? 'pier' : 'water'; if (field.roadDist(x, z) <= 0) return field.onMedian(x, z) ? 'grass' : 'road'; return NAMES[field.classAt(x, z)] || 'plaza'; }

  return {
    root, field, mirror, lod, perf, rebake: () => { tex.rebake(); mirror.dispose(); }, materials: mats, structures: built, standHeight, surfaceAt, skid, decal, crossings: marks.crossings, stopLines: marks.stopLines, parking: field.parking, planters: built.planters, yards, ladders: built.ladders, roadDist: field.roadDist, waterDist: field.waterDist, KERB,
    addLightPool: (x, z, r, color, i) => ctx.sky?.addGlow?.(x, z, r, color, i),
    update(dt) {
      lod.update();
      if (d1 >= 0) { for (const [a, n] of [[DP, 12], [DU, 8], [DK, 16]]) { a.clearUpdateRanges(); a.addUpdateRange(d0 * n, (d1 - d0 + 1) * n); a.needsUpdate = true; } d0 = NQ; d1 = -1; }
      built.mats.sign.emissiveIntensity = ctx.sun.night * 0.8; tufts?.update(dt); const wet = ctx.weather.wet > 0.12, f = ctx.focus; if (mirror.streets()) mirror.setPlane(wet && field.waterDist(f.x, f.z) > 14 ? 0 : -1.6);
    },
    dispose() { scene.remove(root); root.traverse((o) => o.geometry?.dispose()); built.dispose(); mats.dispose(); tex.dispose(); mirror.dispose(); gt.dispose(); },
  };
}

/** Full-detail chunks near the focus, built on demand; everything else is drawn from a few merged far regions whose index lists are rewritten when the set changes. */
function createLod(ctx, F, mats, mirror, root, flatGeo) {
  const T = { low: [50, 130, 110], medium: [100, 240, 190], high: [175, 380, 330], ultra: [320, 600, 600] }[ctx.quality.name] || [175, 380, 330], recs = F.records, HALF = 96, rich = ctx.quality.name === 'high' || ctx.quality.name === 'ultra', regions = new Map(), wetMirror = () => ctx.weather.wet > 0.12;
  for (const r of recs) { const k = Math.floor(r.cx / 3) + ',' + Math.floor(r.cz / 3); let g = regions.get(k); if (!g) regions.set(k, g = { list: [], shown: 'x' }); g.list.push(r); }
  for (const [k, G] of regions) {
    let nv = 0, ni = 0; for (const r of G.list) { nv += r.far.positions.length / 3; ni += r.far.index.length; } const pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 4), full = new Uint32Array(ni); let v = 0, n = 0;
    for (const r of G.list) { const f = r.far; pos.set(f.positions, v * 3); nor.set(f.normals, v * 4); r.i0 = n; for (let i = 0; i < f.index.length; i++) full[n + i] = f.index[i] + v; v += f.positions.length / 3; n += f.index.length; r.i1 = n; r.far = r.mesh = null; }
    G.full = full; G.live = full.slice(); G.geo = flatGeo({ positions: pos, normals: nor, index: G.live }); G.geo.index.setUsage(THREE.DynamicDrawUsage); G.geo.computeBoundingSphere(); const m = G.mesh = new THREE.Mesh(G.geo, mats.ground); m.receiveShadow = true; m.castShadow = /high|ultra/.test(ctx.quality.name) && G.list.some((r) => r.hill); m.matrixAutoUpdate = false; m.name = 'groundFar ' + k; m.renderOrder = -2; root.add(m); if (mirror.streets()) mirror.watch(m, wetMirror);
  }
  const lod = { regions, marks: [], cells: [], built: 0 }; let lx = 1e9, lz = 1e9;
  const SEEN = { low: 430, medium: 800 }[ctx.quality.name] || 1e9;                       // flat ground beyond this is under two pixels tall from the street, and further the higher the eye is
  const gap = (r, x, z) => Math.hypot(Math.max(0, Math.abs(x - r.x) - HALF), Math.max(0, Math.abs(z - r.z) - HALF)), clear = (m, x, z) => { const s = m.userData.sphere || m.geometry.boundingSphere; return Math.hypot(x - s.center.x, z - s.center.z) - s.radius; };
  let job = null, jobRec = null; const kill = () => { job?.cancel(); job = jobRec = null; };
  function make(r, data) { if (jobRec === r) kill(); const geo = flatGeo(data || F.detail(r.cx, r.cz)); geo.computeBoundingSphere(); const m = r.mesh = new THREE.Mesh(geo, mats.ground); m.receiveShadow = true; m.castShadow = r.hill; m.matrixAutoUpdate = false; m.name = `ground ${r.cx},${r.cz}`; m.renderOrder = -2; m.visible = false; if (!r.hill) mirror.hide(m); if (mirror.streets()) mirror.watch(m, wetMirror); root.add(m); lod.built++; }
  lod.update = () => {
    const f = ctx.state?.freeCam ? ctx.camera.position : ctx.focus, x = f.x, z = f.z, jump = Math.hypot(x - lx, z - lz) > 90; lx = x; lz = z; let want = null, wd = 1e9;
    for (const r of recs) { const d = r.d = gap(r, x, z); if (!r.mesh && (jump ? d < T[0] : d < 1)) make(r); if (!r.mesh && d < T[0] + 60 && d < wd) { want = r; wd = d; } if (r.mesh && d > T[0] + 420) { root.remove(r.mesh); mirror.unhide(r.mesh); r.mesh.geometry.dispose(); r.mesh = null; } }
    if (want && !want.mesh && jobRec !== want && (!job || jobRec.d > T[0] + 60)) { if (!ctx.budget) { if (ctx.clock.frame % 3 === 0) make(want); } else { kill(); const r = jobRec = want; job = ctx.budget.add('ground chunk', F.detailSteps(r.cx, r.cz), { priority: 6, done: (g) => { job = jobRec = null; if (!r.mesh) make(r, g); }, fail: () => { job = jobRec = null; } }); } }
    const reach = SEEN + 60 * Math.round(Math.max(0, ctx.camera.position.y - 6) / 4); for (const G of regions.values()) {
      let key = 0, bit = 1; for (const r of G.list) { r.on = !!r.mesh && r.d < T[0]; if (r.mesh) r.mesh.visible = r.on; r.cut = !r.on && !r.hill && r.d > reach + (r.cut ? -25 : 25); if (r.on || r.cut) key += bit * (r.cut ? 1024 : 1); bit *= 2; } if (key === G.shown) continue; G.shown = key;
      let n = 0; for (const r of G.list) if (!r.on && !r.cut) { G.live.set(G.full.subarray(r.i0, r.i1), n); n += r.i1 - r.i0; } G.geo.setDrawRange(0, n); G.geo.index.needsUpdate = true; G.mesh.visible = n > 0;
    }
    for (const m of lod.marks) m.visible = clear(m, x, z) < T[1]; for (const m of lod.cells) m.visible = clear(m, x, z) < T[2];
  };
  return lod;
}

function pathMeshes(F, mat) {
  const cells = new Map(); const cell = (x, z) => { const k = Math.floor(x / 384) + ',' + Math.floor(z / 384); let c = cells.get(k); if (!c) cells.set(k, c = { pos: [], nor: [], idx: [] }); return c; };
  for (const { mat: m, hw, pts } of F.pathRibbons()) for (let i = 1; i < pts.length; i++) {
    const c = cell(pts[i][0], pts[i][1]), side = (j) => { const a = pts[Math.max(0, j - 1)], b = pts[Math.min(pts.length - 1, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l * hw, (b[0] - a[0]) / l * hw]; }, n = c.pos.length / 3, y = KERB + 0.006;
    for (const j of [i - 1, i]) { const [rx, rz] = side(j); c.pos.push(pts[j][0] - rx, y, pts[j][1] - rz, pts[j][0] + rx, y, pts[j][1] + rz); c.nor.push(0, 127, 0, m, 0, 127, 0, m); } c.idx.push(n, n + 1, n + 3, n, n + 3, n + 2);
  }
  return [...cells.values()].map((c) => { const g = new THREE.BufferGeometry(), ib = new THREE.InterleavedBuffer(new Int8Array(c.nor), 4); g.setAttribute('position', new THREE.Float32BufferAttribute(c.pos, 3)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(ib, 3, 0, true)); g.setAttribute('aMat', new THREE.InterleavedBufferAttribute(ib, 1, 3, false)); const [a, b, d] = [0, 1, 3].map((i) => [c.pos[i * 3], c.pos[i * 3 + 2]]); if ((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) > 0) for (let i = 0; i < c.idx.length; i += 3) { const t = c.idx[i + 1]; c.idx[i + 1] = c.idx[i + 2]; c.idx[i + 2] = t; } g.setIndex(c.idx); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.renderOrder = -1; m.name = 'paths'; return m; });
}

function medianMesh(F, mat) {
  const pos = [], nor = [], idx = [], v = (x, y, z, a, b, c, m) => { pos.push(x, y, z); nor.push(a, b, c, m); return pos.length / 3 - 1; };
  const face = (a, b, c, d, n, m) => { const k = [a, b, c, d].map((p) => v(p[0], p[1], p[2], n[0] * 127, n[1] * 127, n[2] * 127, m)), e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], s = (e[1] * f[2] - e[2] * f[1]) * n[0] + (e[2] * f[0] - e[0] * f[2]) * n[1] + (e[0] * f[1] - e[1] * f[0]) * n[2]; if (s > 0) idx.push(k[0], k[1], k[2], k[0], k[2], k[3]); else idx.push(k[0], k[2], k[1], k[0], k[3], k[2]); };
  for (const { pts, hw } of F.medians) {
    const n = pts.length, R = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), at = (i, c, y) => [pts[i][0] + R[i][0] * c, y, pts[i][1] + R[i][1] * c], G = 0.14;
    for (let i = 1; i < n; i++) { const a = i - 1, b = i; face(at(a, -hw + G, KERB), at(a, hw - G, KERB), at(b, hw - G, KERB), at(b, -hw + G, KERB), [0, 1, 0], 3); for (const s of [1, -1]) { face(at(a, (hw - G) * s, KERB), at(a, hw * s, KERB), at(b, hw * s, KERB), at(b, (hw - G) * s, KERB), [0, 1, 0], 13); face(at(a, hw * s, KERB), at(b, hw * s, KERB), at(b, hw * s, -0.02), at(a, hw * s, -0.02), [R[a][0] * s, 0, R[a][1] * s], 13); } }
    for (const [i, j] of [[0, 1], [n - 1, n - 2]]) { const dx = pts[i][0] - pts[j][0], dz = pts[i][1] - pts[j][1], l = Math.hypot(dx, dz) || 1; face(at(i, -hw, KERB), at(i, hw, KERB), at(i, hw, -0.02), at(i, -hw, -0.02), [dx / l, 0, dz / l], 13); }
  }
  const g = new THREE.BufferGeometry(), ib = new THREE.InterleavedBuffer(new Int8Array(nor), 4); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(ib, 3, 0, true)); g.setAttribute('aMat', new THREE.InterleavedBufferAttribute(ib, 1, 3, false)); g.setIndex(idx); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.name = 'medians'; m.renderOrder = -2; return m;
}
