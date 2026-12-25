// BUILDINGS: every ordinary footprint of the map, grown into Shekou architecture.
//  shell  – walls, roofs, crowns, signs, cranes; one façade material for the whole city, merged by 520 m chunk, always resident
//  mid    – balconies, fins, canopies, roof clutter; 190 m chunks, built when you come near, dropped when you leave
//  near   – window cages, air-conditioners, laundry, shop clutter, garden walls; same chunks, street distance only
// Public: list, at(x,z), info(id), signsFor(b), stats(), setQuality(name), update(dt)
import { REPLACED } from './metro/plan.js';
import * as THREE from 'three';
import { orient, cleanPoly, polyOBB, polyArea, polyCentroid, insetPoly } from './geo.js';
import { makeRng, pointInPoly, clamp } from '../core/util.js';
import { createFacadeMaterial } from './buildings_facade.js';
import { createAtlas, SIGNS, ROOF_NAMES, SHOP_RECT } from './buildings_atlas.js';
import { Writers, createDetailMaterials, tint, ST } from './buildings_write.js';
import { makeChains } from './buildings_parts.js';
import { KINDS, planArcade, columnGrid, containers } from './buildings_kinds.js';

const RANGE = { low: [135, 45], medium: [290, 105], high: [600, 175], ultra: [900, 240] };
const SHELL0 = 520, CHUNK = 190, ROW = 20;

/** Pure planning step: which generator, which era, base height, street sides, arcades, gardens, containers. Runs without WebGL (tests use it). */
export function planCity(ctx) {
  const { MAP, mapq } = ctx, infos = [], skipped = [], rng = makeRng(20260), cell = 32, grid = new Map();
  const gk = (x, z) => (Math.floor(x / cell) + 512) * 4096 + Math.floor(z / cell) + 512, bbox = (p) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [x, z] of p) { if (x < a) a = x; if (x > b) b = x; if (z < c) c = z; if (z > d) d = z; } return [a, b, c, d]; };
  const index = (o, p) => { const [a, b, c, d] = bbox(p); for (let i = Math.floor(a / cell); i <= Math.floor(b / cell); i++) for (let j = Math.floor(c / cell); j <= Math.floor(d / cell); j++) { const k = (i + 512) * 4096 + j + 512; const l = grid.get(k); if (l) l.push(o); else grid.set(k, [o]); } };
  const occupied = (x, z, not) => { const l = grid.get(gk(x, z)); if (l) for (const o of l) if (o !== not && pointInPoly(x, z, o.poly)) return o; return null; };
  const surf = (x, z) => mapq?.surfaceAt ? mapq.surfaceAt(x, z) : 'plaza', ground = (x, z) => mapq?.heightAt ? mapq.heightAt(x, z) || 0 : 0, areaOf = (kind) => (MAP.areas || []).filter((a) => a.kind === kind);
  const add = (b, extra = false) => {
    if (REPLACED.has(b.id)) { skipped.push(b.id); return; }                    // METRO puts an entrance you can walk into here
    if (b.landmark || b.kind === 'landmark') { skipped.push(b.id); index({ poly: b.poly, b }, b.poly); return; }
    const poly = orient(cleanPoly(b.poly)), obb = polyOBB(poly), area = Math.abs(polyArea(poly)), [cx, cz] = polyCentroid(poly); if (area < 12) return;
    let y0 = 1e9, y9 = -1e9; for (const [x, z] of poly) { const h = ground(x, z); y0 = Math.min(y0, h); y9 = Math.max(y9, h); } if (y9 - y0 > 6) y0 = y9 - 6;
    const o = { b, id: infos.length, poly, obb, area, cx, cz, y0, h: b.h, seed: (b.seed >>> 0) || infos.length * 7919 + 1, extra, tai: cz > 20 && cx < 60, street: new Map(), garden: [], columns: [], signAt: 0, nameIdx: -1 }; infos.push(o); index(o, poly); return o;
  };
  for (const b of MAP.buildings) add(b);
  // empty construction lots get frames under netting, each with its crane
  let nx = 90000; for (const a of areaOf('construction')) {
    const inn = insetPoly(a.poly, 9) || a.poly, ob = polyOBB(a.poly), A = Math.abs(polyArea(a.poly)); let made = 0, tries = 0; if (infos.some((o) => pointInPoly(o.cx, o.cz, a.poly))) continue;
    while (made < Math.min(4, Math.ceil(A / 7000)) && tries++ < 60) {
      const hx = rng.range(11, 17), hz = rng.range(9, 13), u = (rng() * 2 - 1) * (ob.hx - hx), v = (rng() * 2 - 1) * (ob.hz - hz), cx = ob.cx + u * ob.ux - v * ob.uz, cz = ob.cz + u * ob.uz + v * ob.ux, P = (k) => [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]].map(([i, j]) => { const p = i * (hx + k), q = j * (hz + k); return [cx + p * ob.ux - q * ob.uz, cz + p * ob.uz + q * ob.ux]; });
      if (!P(1.5).every(([x, z]) => pointInPoly(x, z, inn) && !['road', 'sidewalk', 'water'].includes(surf(x, z))) || P(9).some(([x, z]) => occupied(x, z)) || occupied(cx, cz)) continue;
      const q = P(0), o = add({ id: nx++, poly: [q[0], q[2], q[4], q[6]], h: rng.range(24, 62), floors: 12, kind: 'construction', seed: (rng() * 1e9) | 0 }, true); if (!o) continue; made++;
      if (made % 2) for (const s of [1, -1]) { const kx = cx - ob.uz * (hz + 5) * s, kz = cz + ob.ux * (hz + 5) * s; if (!occupied(kx, kz) && !['road', 'sidewalk', 'water'].includes(surf(kx, kz))) { o.crane = { x: kx, z: kz, yaw: rng() * 6.28 }; break; } }
    }
  }
  const homes = areaOf('residential');
  let sign = 0; for (const o of infos) {
    const { b } = o, f = b.floors || b.h / 3; let g = b.kind;
    if (g === 'apartment' || g === 'highrise') g = !o.tai && (f <= 10 || (f <= 13 && o.cx < 300 && o.seed % 5)) ? 'walkup' : 'tower'; if (g === 'apartment' && b.h < 10) g = 'townhouse'; o.gen = KINDS[g] ? g : 'shop';
    o.modern = o.tai || b.h > 95 || (b.kind === 'highrise' && o.seed % 5 < 2); o.inCompound = homes.some((a) => pointInPoly(o.cx, o.cz, a.poly)); o.estate = Math.floor(o.cx / 220) + 3 * Math.floor(o.cz / 260) + 100; o.bladeK = o.tai ? 0.2 : 1;
    o.isStreet = (c) => {
      const k = Math.round(c.mx * 2) * 100003 + Math.round(c.mz * 2); let v = o.street.get(k); if (v !== undefined) return v; v = false; if (mapq) { for (const d of o.tai ? [3, 6, 9, 13, 17, 22, 27] : [3, 6, 9, 13, 17]) { const x = c.mx + c.nx * d, z = c.mz + c.nz * d; if (d > 2 && occupied(x, z, o)) break; const s = surf(x, z); if (s === 'road' || s === 'sidewalk' || (s === 'plaza' && d < 7 && ['shop', 'mall'].includes(b.kind))) { v = true; break; } } if (v && o.inCompound && !o.tai && b.kind !== 'shop') { const e = mapq.nearestEdge?.(c.mx + c.nx * 8, c.mz + c.nz * 8); const w = e?.edge?.width || 0; if (w < 11 && o.seed % 4) v = false; } }
      o.street.set(k, v); return v;
    };
    o.streetChain = (cs) => { let best = cs[0], s = -1; for (const c of cs) { let v = c.L; if (o.isStreet(c)) v *= 2.2; else if (mapq?.nearestEdge) { const e = mapq.nearestEdge(c.mx, c.mz); if (e && (e.x - c.mx) * c.nx + (e.z - c.mz) * c.nz > 0) v *= 1.3; } if (v > s) { s = v; best = c; } } return best; };
    o.signAt = sign; sign += Math.max(1, Math.round((o.obb.hx + o.obb.hz) / 2.7)); o.seedF = (o.seed % 9973) / 9973;
    if (o.gen === 'walkup') { o.arcade = null; o.arcade = planArcade(o, makeChains(o.poly)); }
    if (o.gen === 'canopy') o.columns = columnGrid(o.poly, o.obb, 12, 2);
    if (o.gen === 'villa') { // garden walls: leave out whatever would touch a road, path, pool or neighbour
      const st = tint(rng.pick([[0.78, 0.7, 0.58], [0.86, 0.84, 0.78], [0.55, 0.42, 0.34]])), R = insetPoly(o.poly, -3.4); if (R && o.poly.length <= 8) { const cs = makeChains(orient(R)), fr = o.streetChain(cs); for (const c of cs) { if (!c.straight || c.L < 5) continue; const s = c.segs[0], ok = (a, e) => { for (let u = a; u <= e + 0.01; u += Math.max(0.5, (e - a) / Math.max(1, Math.ceil((e - a) / 1.5)))) for (const d of [-0.5, 1.2]) { const x = s.x + s.tx * u + s.nx * d, z = s.z + s.tz * u + s.nz * d; if (occupied(x, z, o) || !['grass', 'forest'].includes(surf(x, z))) return false; } return true; }; const parts = c === fr ? [[0, c.L * 0.5 - 1.6], [c.L * 0.5 + 1.6, c.L]] : [[0, c.L]]; for (const [a, e] of parts) if (e - a > 1.5 && ok(a, e)) o.garden.push({ x: s.x + s.tx * a, z: s.z + s.tz * a, tx: s.tx, tz: s.tz, L: e - a, st }); } }
    }
  }
  // rooftop names: buildings the map knows by name first, then the tallest anonymous ones
  const free = ROOF_NAMES.map((n, i) => i); for (const o of infos) { const i = ROOF_NAMES.indexOf(o.b.name); if (i >= 0 && free.includes(i)) { o.nameIdx = i; free.splice(free.indexOf(i), 1); } } for (const o of infos.filter((q) => q.nameIdx < 0 && ['tower', 'office', 'hotel'].includes(q.gen) && q.b.h > 60 && !q.b.filler).sort((a, b) => b.b.h - a.b.h)) { if (!free.length) break; o.nameIdx = free.shift(); }
  // container yard
  const boxes = []; for (const a of areaOf('port')) {
    const o = polyOBB(a.poly), yaw = Math.atan2(o.ux, o.uz); for (let v = -o.hz + 9; v < o.hz - 6; v += (Math.round((v + o.hz) / 2.7) % 6 === 5 ? 14 : 2.7)) for (let u = -o.hx + 12; u < o.hx - 8; u += 13.4) {
      const x = o.cx + u * o.ux - v * o.uz, z = o.cz + u * o.uz + v * o.ux; if (rng() < 0.12) continue; if (Math.abs(x) > 1050 || z > 1450) continue; let ok = true; for (const [p, q] of [[-7, -2.5], [7, -2.5], [7, 2.5], [-7, 2.5], [0, 0]]) { const X = x + p * o.ux - q * o.uz, Z = z + p * o.uz + q * o.ux; if (!pointInPoly(X, Z, a.poly) || occupied(X, Z) || (mapq && (['road', 'sidewalk', 'water'].includes(surf(X, Z)) || !mapq.isLand(X, Z)))) { ok = false; break; } } if (ok) boxes.push({ x, z, yaw, n: 1 + Math.floor(rng() * 3.9) });
    }
  }
  return { infos, skipped, boxes, occupied };
}

function addColliders(ctx, plan) {
  const K = ctx.colliders; if (!K) return; for (const o of plan.infos) {
    const { poly, b, y0 } = o, opt = { tag: 'building', ref: b }; if (o.gen === 'canopy') { for (const [x, z] of o.columns) K.addCircle(x, z, 0.45, { ...opt, y0: y0 - 1, h: b.h + 1 }); continue; }
    if (o.arcade) { // open pavement under the arcade, solid above
      const { c, s0, s1, depth } = o.arcade, g = c.segs[0], P = (s, d) => [g.x + g.tx * s - g.nx * d, g.z + g.tz * s - g.nz * d], q = []; poly.forEach((p, i) => { q.push(p); if (i === g.idx) q.push(P(s0, 0), P(s0, depth), P(s1, depth), P(s1, 0)); });
      K.addPoly(q, { ...opt, y0: y0 - 1, h: 4.9 }); K.addPoly(poly, { ...opt, y0: y0 + 3.9, h: b.h - 3.9 }); const n = Math.round((c.L - 1.2) / 5.4); for (let i = 0; i <= n; i++) { const p = P(s0 + (s1 - s0) * i / n, 0.32); K.addCircle(p[0], p[1], 0.4, { ...opt, y0: y0 - 1, h: 4.9 }); }
    } else K.addPoly(poly, { ...opt, y0: y0 - 1, h: b.h + 1 });
    if (o.crane) K.addBox(o.crane.x, o.crane.z, 1.7, 1.7, o.crane.yaw, { ...opt, y0: y0 - 1, h: b.h + 16 });
    for (const w of o.garden) K.addBox(w.x + w.tx * w.L / 2, w.z + w.tz * w.L / 2, 0.14, w.L / 2, Math.atan2(w.tx, w.tz), { tag: 'wall', ref: b, y0: y0 - 1, h: 2.9 });
  }
  for (const c of plan.boxes) K.addBox(c.x, c.z, 1.25, 6.1, c.yaw, { tag: 'container', y0: -1, h: c.n * 2.62 + 1.1 });
}

/** Mutable per-pass state handed to a generator. Prototype-linked to the plan record so generators read o.isStreet, o.obb … directly. */
function begin(o, W, lvl, table, signs, glow) {
  const B = Object.create(o); B.W = W; B.lvl = lvl; B.near = lvl === 'near'; B.r = makeRng(o.seed); B.q = makeRng(o.seed ^ (lvl === 'near' ? 0x5bd1e995 : 0x1b873593)); B.col = 60 + (o.seed % 40) * 60; B.signs = signs; B.signAt = o.signAt; B.glow = lvl === 'shell' ? glow : () => {}; B.wallSt = ST.white; B.accSt = ST.dark; const k = o.id * ROW, put = lvl === 'shell';
  B.set = (wall, acc, glass, grime, led, phase, warm) => { if (!put) return; if (wall) table.set(wall, k); table[k + 3] = o.seedF; if (acc) table.set(acc, k + 4); if (grime != null) table[k + 7] = grime; if (glass) table.set(glass, k + 8); if (led != null) { table[k + 12] = led; table[k + 13] = phase; table[k + 14] = warm; } table[k + 15] = o.y0; if (!table[k + 16]) table.set([0.3, 0.29, 0.27, 0], k + 16); };
  B.roofTint = (h) => { if (put) table.set([16, 8, 0].map((s) => (((h >> s) & 255) / 255) ** 2.2), k + 16); }; return B;
}

export function createBuildings(ctx) {
  const { scene, quality } = ctx, t0 = performance.now(), plan = planCity(ctx), { infos } = plan, group = new THREE.Group(); group.name = 'buildings'; scene.add(group);
  const own = !ctx.sky?.uniforms, U = (v) => ({ value: v }), su = ctx.sky?.uniforms || {}, shared = { uNight: su.uNight || U(0), uWet: su.uWet || U(0), uTime: su.uTime || U(0) };
  const rng = makeRng(77), table = new Float32Array(infos.length * ROW), atlas = createAtlas(ctx, rng), bldTex = new THREE.DataTexture(table, ROW / 4, infos.length, THREE.RGBAFormat, THREE.FloatType);
  const signs = SIGNS.map((_, i) => i); for (let i = signs.length - 1; i > 0; i--) { const j = rng.int(0, i); [signs[i], signs[j]] = [signs[j], signs[i]]; }
  { const r = makeRng(515), n = signs.length; for (let k = 0; k < 11; k++) { const d = signs.slice(0, n), last = signs.slice(-9); do for (let i = n - 1; i > 0; i--) { const j = r.int(0, i); [d[i], d[j]] = [d[j], d[i]]; } while (d.slice(0, 9).some((v) => last.includes(v))); signs.push(...d); } }   // every deal of the whole pack is shuffled anew, so the same two shops are not neighbours in every street
  const fac = createFacadeMaterial({ bldTex, atlasTex: atlas, shopRect: new THREE.Vector4(...SHOP_RECT, 0), shared, rng, rooms: quality?.name !== 'low' }), mats = createDetailMaterials({ atlasTex: atlas, noiseTex: fac.uniforms.uNoise.value, shared });
  const glow = (x, z, r, c, i) => ctx.sky?.addGlow?.(x, z, r, c, i), errors = [];
  const fronts = [], gen = (o, W, lvl) => { try { const B = begin(o, W, lvl, table, signs, glow); B.fronts = lvl === 'shell' ? fronts : null; KINDS[o.gen](B); } catch (e) { if (errors.length < 5) console.error('[buildings]', o.gen, o.b.id, e); errors.push(o.b.id); } };
  const cast = quality?.shadow !== false, hi = quality?.name === 'high' || quality?.name === 'ultra';
  const mesh = (buf, mat, name, shadow) => { if (!buf || !buf.ni) return null; const m = new THREE.Mesh(buf.toGeometry(), mat); m.name = name; m.matrixAutoUpdate = false; m.castShadow = shadow; m.receiveShadow = mat !== mats.screen; if (mat === mats.screen) m.renderOrder = 3; group.add(m); return m; };
  // shells
  const farParts = [], farR = { low: 150, medium: 480 }[quality?.name] || 1e9, SHELL = quality?.name === 'low' ? 300 : SHELL0;   // roof tanks, crowns and cranes are dropped beyond this on phones
  let shellTris = 0; const shellMap = new Map(), chunks = new Map(), of = (map, s, o) => { const i = Math.floor(o.cx / s), j = Math.floor(o.cz / s), k = i * 4096 + j; let c = map.get(k); if (!c) map.set(k, c = { x: (i + 0.5) * s, z: (j + 0.5) * s, items: [], mid: null, near: null, midT: 0, nearT: 0 }); c.items.push(o); return c; };
  for (const o of infos) { of(shellMap, SHELL, o); of(chunks, CHUNK, o); } const list = [...chunks.values()]; for (const c of list) { let r = 0; for (const o of c.items) r = Math.max(r, Math.hypot(Math.abs(o.cx - c.x) + o.obb.hx, Math.abs(o.cz - c.z) + o.obb.hz)); c.r = r; }
  for (const c of shellMap.values()) { const W = new Writers('shell'); for (const o of c.items) gen(o, W, 'shell'); mesh(W.shell, fac.material, 'bld-shell', cast); const dm = mesh(W.detail, mats.detail, 'bld-shell-detail', cast && hi); if (dm) farParts.push({ m: dm, x: c.x, z: c.z, h: SHELL / 2, R: farR }); mesh(W.screen, mats.screen, 'bld-shell-screen', false); shellTris += W.shell.tris + W.detail.tris + W.screen.tris; }
  if (plan.boxes.length) { const by = new Map(); for (const b of plan.boxes) { const k = Math.floor(b.z / 700); if (!by.has(k)) by.set(k, []); by.get(k).push(b); } for (const l of by.values()) { const w = new Writers('mid'); containers(w, l, rng); const m = mesh(w.detail, mats.detail, 'bld-containers', cast); if (m && farR < 1e9) { m.geometry.computeBoundingSphere(); const q = m.geometry.boundingSphere; farParts.push({ m, x: q.center.x, z: q.center.z, h: q.radius * 0.7, R: farR * 2 + 100 }); } shellTris += w.detail.tris; } }
  bldTex.needsUpdate = true; addColliders(ctx, plan);

  // streaming of the two detail levels
  let range = RANGE[quality?.name] || RANGE.high, job = null, lastTod = -9, last = { x: 1e9, z: 1e9 }, tick = 0; const queue = []; const drop = (c, lvl) => { for (const m of c[lvl] || []) { group.remove(m); m.geometry.dispose(); } c[lvl] = null; };
  const distTo = (c, x, z) => { const dx = Math.max(0, Math.abs(x - c.x) - CHUNK / 2), dz = Math.max(0, Math.abs(z - c.z) - CHUNK / 2); return Math.hypot(dx, dz); };
  const wall = (c, x, z) => { let m = 1e9; for (const o of c.items) m = Math.min(m, Math.hypot(x - o.cx, z - o.cz) - Math.hypot(o.obb.hx, o.obb.hz)); return Math.max(0, m); };   // phones: fine shopfronts count from the nearest house, not from the edge of an empty square
  function plan2(x, z) {
    for (const f of farParts) f.m.visible = Math.hypot(Math.max(0, Math.abs(x - f.x) - f.h), Math.max(0, Math.abs(z - f.z) - f.h)) < f.R;
    queue.length = 0; for (const c of list) { const d = distTo(c, x, z); c.d = d; for (const [lvl, R] of [['mid', range[0]], ['near', range[1]]]) { const d = lvl === 'near' && !hi && c.d < R * 1.7 ? wall(c, x, z) : c.d, on = d < R; if (c[lvl]) { const vis = d < R * 1.08; for (const m of c[lvl]) m.visible = vis && (m.material !== mats.screen || d < R * 0.6); if (lvl === 'near' && hi) for (const m of c.near || []) if (m.material !== mats.screen) m.castShadow = d < 26; if (d > R * 1.7) drop(c, lvl); } else if (on && !(job && job.c === c && job.lvl === lvl)) queue.push({ c, lvl, i: 0, W: null, d: d + (lvl === 'near' ? 0 : 40) }); } } queue.sort((a, b) => a.d - b.d);
  }
  const spare = { mid: null, near: null }, steps = function* () { while (queue.length || job) { work(0, true); yield; } }; let bg = null;   // writers are reused: geometry takes copies
  function work(ms, once = false) {
    const end = performance.now() + ms; let first = once; while (first || performance.now() < end) { first = false; if (!job) { job = queue.shift(); if (!job) return true; job.W = spare[job.lvl]?.reset() || new Writers(job.lvl); spare[job.lvl] = null; } const { c, lvl, W } = job; if (job.i < c.items.length) gen(c.items[job.i++], W, lvl); else { c[lvl] = [mesh(W.detail, mats.detail, 'bld-' + lvl, cast && hi), mesh(W.screen, mats.screen, 'bld-' + lvl + '-screen', false)].filter(Boolean); for (const m of c[lvl]) if (m.material === mats.screen) m.visible = c.d < range[lvl === 'mid' ? 0 : 1] * 0.6; spare[lvl] = W; job = null; } } return false;
  }
  const lit = (t, up, full, down, off) => t >= up && t < full ? (t - up) / (full - up) : t >= full && t < down ? 1 : t >= down && t < off ? 1 - (t - down) / (off - down) : 0;
  const api = {
    /** Casters too fine to matter in the far shadow cascade (SKY leaves them out of it). */
    fine(fn) { for (const c of list) { for (const m of c.mid || []) fn(m); for (const m of c.near || []) fn(m); } },
    list: infos, group, fronts, uniforms: fac.uniforms, materials: { facade: fac.material, ...mats }, boxes: plan.boxes, skipped: plan.skipped, errors, atlas,
    at: (x, z) => { const o = plan.occupied(x, z); return o && o.id !== undefined ? o : null; }, signsFor: (o) => SIGNS[signs[o.signAt % signs.length]][0],
    setQuality(name) { range = RANGE[name] || range; last.x = 1e9; }, stats: () => ({ buildings: infos.length, shellTris: Math.round(shellTris), midChunks: list.filter((c) => c.mid).length, nearChunks: list.filter((c) => c.near).length, queue: queue.length + (job ? 1 : 0), errors: errors.length }),
    update() {
      const x = ctx.focus.x, z = ctx.focus.z, moved = Math.hypot(x - last.x, z - last.z), jump = moved > 120; if (moved > 10) { last.x = x; last.z = z; plan2(x, z); }
      if (queue.length || job) { const whole = ctx.flags?.has('auto') && !ctx.flags.has('stream'); if (whole || !ctx.budget) work(whole ? 60000 : jump ? 120 : 3); else { if (jump) ctx.budget.boost(1.5); if (!bg || bg.state !== 'waiting') bg = ctx.budget.add('buildings', steps(), { priority: 4 }); } }
      if (tick++ % 15 && Math.abs(ctx.tod - lastTod) < 0.05) { if (own) shared.uTime.value = ctx.clock.t; return; } lastTod = ctx.tod; const t = ctx.tod < 12 ? ctx.tod + 24 : ctx.tod, n = own ? (shared.uNight.value = ctx.sun?.night ?? 0) : shared.uNight.value;   // 12..36, evening is contiguous
      fac.uniforms.uLit.value.set(0.03 + 0.42 * lit(t, 17.2, 20, 22.6, 25.5) + 0.05 * n, 0.28 * (1 - n) + 0.52 * lit(t, 16.5, 18.5, 20.5, 25) + 0.05 * n, 0.55 + 0.42 * lit(t, 16.5, 18, 25, 27), 0.1 + 0.4 * lit(t, 17.2, 19.5, 23.5, 26.5)); const sl = ctx.seasons?.lit; if (sl) { const u = fac.uniforms.uLit.value; u.x *= sl.home; u.y *= sl.office; u.z *= sl.shop; u.w *= sl.hotel; } fac.uniforms.uDay.value = clamp(1 - n * 1.1); mats.uniforms.uSign.value = (t > 26.5 && t < 30 ? 0.35 : 1) * (sl?.sign ?? 1);
    },
  };
  api.bootMs = Math.round(performance.now() - t0); return api;
}
