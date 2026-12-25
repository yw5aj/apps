// Ground + water logic, node only. Run: node tests/ground.test.mjs   (add --browser for the in-page API check)
import test from 'node:test'; import assert from 'node:assert/strict';
import { MAP } from '../js/data/map.js'; import { createMapQuery } from '../js/data/mapq.js';
import { createField, KERB, M, SEABED } from '../js/world/ground_field.js'; import { buildMarks } from '../js/world/ground_marks.js';
import { SWELL, coastDamp, coastGrid, swellHeight } from '../js/world/water_waves.js';
import { planYards } from '../js/world/ground_lots.js'; import { claimed } from '../js/world/landmarks/claims.js';
import { makeRng } from '../js/core/util.js';
const q = createMapQuery(MAP), F = createField(MAP, q); F.build(); const T = F.tunnel, at = (t, c) => [T.a[0] + T.dx * t - T.dz * c, T.a[1] + T.dz * t + T.dx * c];

test('meshes are finite, face up and have sane sizes', () => {
  let tris = 0; for (const c of F.chunks) {
    assert(c.positions.every(Number.isFinite)); assert(c.index.length % 3 === 0); tris += c.index.length / 3;
    for (let i = 0; i < c.index.length; i += 3) { const [a, b, d] = [c.index[i], c.index[i + 1], c.index[i + 2]], P = c.positions, n = c.normals; if (Math.abs(n[a * 4 + 1]) < 60) continue; const cy = (P[b * 3 + 2] - P[a * 3 + 2]) * (P[d * 3] - P[a * 3]) - (P[b * 3] - P[a * 3]) * (P[d * 3 + 2] - P[a * 3 + 2]); assert(cy > -1e-3, 'flipped triangle'); }
  }
  assert(tris > 2e5 && tris < 1.6e6, 'tris ' + tris);
});
test('standing height equals the drawn surface', () => {
  const rng = makeRng(3); let n = 0, worst = 0, bad = 0;
  for (const c of F.chunks) for (let k = 0; k < 260; k++) {
    const i = Math.floor(rng() * c.index.length / 3) * 3, P = c.positions, v = [0, 1, 2].map((o) => c.index[i + o]); if (c.normals[v[0] * 4 + 1] < 60) continue; let u = rng(), w = rng(); if (u + w > 1) { u = 1 - u; w = 1 - w; } u = 0.05 + u * 0.85; w *= 0.85; const l = [1 - u - w, u, w]; if (l[0] < 0) continue;
    const x = v.reduce((s, a, o) => s + P[a * 3] * l[o], 0), y = v.reduce((s, a, o) => s + P[a * 3 + 1] * l[o], 0), z = v.reduce((s, a, o) => s + P[a * 3 + 2] * l[o], 0); if (F.onMedian(x, z)) continue; const d = Math.abs(F.groundHeight(x, z, 99) - y); n++; if (d > 0.25) bad++; if (y < 0.2) { assert(d < (c.hill ? 0.08 : 0.011) || Math.abs(F.roadDist(x, z)) < 0.03 || Math.abs(F.waterDist(x, z)) < 0.03, `flat ground off by ${d} at ${x.toFixed(1)},${z.toFixed(1)}`); worst = Math.max(worst, d); }
  }
  assert(n > 9000); assert(bad / n < 0.004, `${bad}/${n} hill samples off by more than 25 cm`);
});
test('roads are at 0, pavements one kerb higher, water has a bed', () => {
  let road = 0, walk = 0; for (const e of MAP.edges) { if (e.tunnel || e.hill) continue; const p = {}; for (let s = 12; s < e.len - 12; s += 17) { q.lanePose(e, e.lanesF ? 1 : -1, 0, s, p); assert(F.roadDist(p.x, p.z) < 0, 'lane off the asphalt ' + e.id); assert.equal(F.groundHeight(p.x, p.z, 1), 0, `lane of edge ${e.id} is on a kerb`); road++; } }
  for (const e of MAP.edges) { if (e.tunnel || e.hill) continue; const p = {}; q.sampleEdge(e, e.len / 2, p); const o = e.width / 2 + 0.8, x = p.x - p.dirZ * o, z = p.z + p.dirX * o; if (F.classAt(x, z) === M.WALK && F.roadDist(x, z) > 0.2) { assert(Math.abs(F.groundHeight(x, z, 1) - KERB) < 1e-9); walk++; } }
  assert(road > 500 && walk > 60, `${road} ${walk}`); assert.equal(F.groundHeight(300, 700, 0), SEABED); assert(F.groundHeight(100, -797, 0) < -1);
});
test('tunnel: drive through at road level, walk over the top, no earth in the tube', () => {
  for (let t = -8; t < T.len + 8; t += 1.5) for (const c of [-7, -3, 3, 7]) { const [x, z] = at(t, c); assert(F.groundHeight(x, z, 0.5) <= KERB + 1e-9, `blocked at t=${t}`); }
  for (let t = 0.5; t < T.len; t += 2) for (let c = -11; c <= 11; c += 2) { const [x, z] = at(t, c); assert(F.topHeight(x, z) > 6.9, `roof ${F.topHeight(x, z).toFixed(1)} too thin at t=${t} c=${c}`); }
  const [x, z] = at(T.len / 2, 0); assert(F.groundHeight(x, z, 30) > 15); assert.equal(F.groundHeight(x, z, 1), 0);
});
test('height queries are fast enough for thousands per frame', () => { const t0 = performance.now(); let s = 0; for (let i = 0; i < 2e5; i++) s += F.groundHeight(-900 + (i * 37.3 % 1800), -1000 + (i * 91.7 % 2300), 0); const us = (performance.now() - t0) / 200; assert(us < 4 && Number.isFinite(s), us + ' µs'); });
test('paint: crossings span their road, arrows and lines exist, parking is clear', () => {
  const m = buildMarks(MAP, q, F); assert(m.crossings.length > 60); for (const c of m.crossings) { assert(F.roadDist(c.x, c.z) < 0 || F.onMedian(c.x, c.z)); assert(!q.buildingAt(c.x, c.z)); } for (const c of m.chunks) assert(c.pos.every(Number.isFinite) && c.kind.every(Number.isFinite));
  const kinds = new Set(); for (const c of m.chunks) for (let i = 0; i < c.kind.length; i += 4) kinds.add(c.kind[i]); for (const k of [1, 2, 3, 4, 5, 6, 7, 8, 9, 11]) assert(kinds.has(k), 'kind ' + k);
  assert(F.parking.length > 80); for (const p of F.parking) { assert(!q.buildingAt(p.x, p.z)); assert(F.roadDist(p.x, p.z) < 0); }
});
test('yards stay on open paving and off claimed ground', () => { const y = planYards(MAP, q, F); assert(y.length > 60); for (const a of y) { assert(!claimed(a.x, a.z, 12)); assert(!q.buildingAt(a.x, a.z)); assert(F.roadDist(a.x, a.z) > 9); } });
test('swell: calm at the wall, bounded offshore, moves', () => {
  const max = SWELL.reduce((s, w) => s + w.a, 0); let hi = 0; for (let i = 0; i < 4000; i++) hi = Math.max(hi, Math.abs(swellHeight(i * 1.7, i * 0.9, i * 0.31))); assert(hi <= max + 1e-9 && hi > max * 0.5); assert(coastDamp(0) < 0.15 && coastDamp(64) > 0.99); assert.notEqual(swellHeight(10, 10, 0), swellHeight(10, 10, 1));
  const g = coastGrid(F); assert(g.at(600, 700) >= 63); assert(g.at(-400, -500) === 0); let worst = 0; for (let i = 0; i < 400; i++) { const x = -900 + (i * 97.3 % 1800), z = -900 + (i * 53.9 % 2200), d = -q.coastDist(x, z); if (d > 6 && d < 50 && !q.waterAt(x, z) && !(x > 0 && x < 390 && z > -270 && z < 90)) worst = Math.max(worst, Math.abs(g.at(x, z) - d)); } assert(worst < 5, 'coast distance error ' + worst);
});
if (process.argv.includes('--browser')) test('in the page: API, pools, no console noise', async () => {
  const { launch } = await import('./lib.mjs'); const g = await launch({ query: 'q=low&auto=1&notitle=1&seed=1&norender=1&only=sky,ground,water' });
  try {
    const r = await g.page.evaluate(() => { const { ctx, step } = window.__game, G = ctx.ground, W = ctx.water; for (let i = 0; i < 60; i++) { G.skid(-197 + i * 0.3, -827, 1.57, 0.22, 0.8); G.skid(-197 + i * 0.3, -825.4, 1.57, 0.22, 0.8); step(1 / 60, 1); } G.decal('oil', -190, -826, 1); W.splash(300, 700, 1.5); for (let i = 0; i < 30; i++) { W.wake(300 + i, 700, 1, 1.5); step(1 / 30, 1); } const k = G.root.getObjectByName('skids').geometry.attributes.aKind.array; let skids = 0; for (let i = 0; i < k.length; i += 16) if (k[i] === 12) skids++;
      return { skids, sea: W.heightAt(300, 700), lagoon: W.levelAt(100, -797), land: W.levelAt(-400, -500), s: G.surfaceAt(300, 700), lad: G.ladders.length, col: ctx.colliders.objs.size, wakes: W.mats.sea.uniforms.uWakeN.value, err: ctx.errors }; });
    assert(r.skids > 40, 'skids ' + r.skids); assert(Math.abs(r.sea + 1.6) < 1); assert.equal(r.lagoon, -0.75); assert.equal(r.land, null); assert.equal(r.s, 'water'); assert(r.lad > 15 && r.col > 150); assert(r.wakes > 2); assert.deepEqual(r.err, []); assert.deepEqual(g.logs.filter((l) => !/ReadPixels/.test(l)), []);
  } finally { await g.close(); }
});
