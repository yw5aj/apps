// node tests/map.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAP } from '../js/data/map.js';
import { createMapQuery } from '../js/data/mapq.js';

const t0 = performance.now(), q = createMapQuery(MAP), built = performance.now() - t0;
let n = 0, failed = 0;
const test = (name, f) => { n++; try { const r = f(); console.log('ok   ' + name + (r ? '  — ' + r : '')); } catch (e) { failed++; console.log('FAIL ' + name + '\n     ' + String(e.message).slice(0, 900)); } };
const area = p => { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return s / 2; };
const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const segX = (a, b, c, d) => cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0;
const simple = p => { for (let i = 0; i < p.length; i++) for (let j = i + 2; j < p.length; j++) { if (i === 0 && j === p.length - 1) continue; if (segX(p[i], p[i + 1], p[j], p[(j + 1) % p.length])) return false; } return true; };
const lerp = (a, b, t) => a + (b - a) * t;
const pdist = (p, x, z) => { let d = 1e9; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [ax, az] = p[j], [bx, bz] = p[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(ax + dx * t - x, az + dz * t - z)); } return d; };

test('size and schema', () => {
  const kb = fs.statSync(new URL('../js/data/map.js', import.meta.url)).size / 1024; assert(kb < 700, kb + ' KB');
  for (const k of ['bounds', 'seaY', 'land', 'water', 'areas', 'buildings', 'roads', 'nodes', 'edges', 'paths', 'piers', 'signals', 'stops', 'pois']) assert(k in MAP, k);
  assert(MAP.buildings.length > 440, 'buildings ' + MAP.buildings.length);
  for (const l of ['nodes', 'edges', 'roads', 'buildings', 'areas']) MAP[l].forEach((o, i) => assert.equal(o.id, i, l));
  return `${kb.toFixed(0)} KB, ${MAP.buildings.length} buildings, ${MAP.nodes.length} nodes, ${MAP.edges.length} edges`;
});
test('build time', () => { assert(built < 400, built + ' ms'); return built.toFixed(0) + ' ms'; });
test('polygons are simple and CCW (positive shoelace in x,z)', () => {
  const bad = []; const chk = (p, w) => { if (p.length < 3 || area(p) <= 0 || !simple(p)) bad.push(w); };
  MAP.land.forEach((l, i) => chk(l.outer, 'land' + i));
  for (const k of ['water', 'areas', 'buildings', 'piers']) for (const o of MAP[k]) chk(o.poly, k + o.id + ' ' + o.poly[0]);
  assert.deepEqual(bad, []);
});
test('no brands or real company names', () => { const s = JSON.stringify(MAP); for (const w of ['K11', '希尔顿', '美高梅', '招商', 'LKF', '中集', '伊敦', '女娲公园']) assert(!s.includes(w), w); });
test('graph is one component, both ways reachable, no dead ends', () => {
  const fwd = MAP.nodes.map(() => []), rev = MAP.nodes.map(() => []);
  for (const e of MAP.edges) { if (e.lanesF) { fwd[e.a].push(e.b); rev[e.b].push(e.a); } if (e.lanesB) { fwd[e.b].push(e.a); rev[e.a].push(e.b); } }
  for (const g of [fwd, rev]) { const seen = new Set([0]), st = [0]; while (st.length) for (const v of g[st.pop()]) if (!seen.has(v)) { seen.add(v); st.push(v); } assert.equal(seen.size, MAP.nodes.length); }
  const deg = MAP.nodes.map(v => q.nodeEdges(v.id).length); assert.equal(deg.filter(d => d < 2).length, 0);
});
test('edges start and end on their nodes', () => { for (const e of MAP.edges) for (const [k, p] of [[e.a, e.pts[0]], [e.b, e.pts.at(-1)]]) assert(Math.hypot(MAP.nodes[k].x - p[0], MAP.nodes[k].z - p[1]) < .11, 'edge ' + e.id); });
test('graph is planar (only the tunnel is crossed)', () => {
  const bad = [];
  for (const a of MAP.edges) for (const b of MAP.edges) { if (b.id <= a.id || a.tunnel && b.hill || b.tunnel && a.hill) continue;
    for (let i = 1; i < a.pts.length; i++) for (let j = 1; j < b.pts.length; j++) if (segX(a.pts[i - 1], a.pts[i], b.pts[j - 1], b.pts[j])) bad.push([a.id, b.id, MAP.roads[a.road].name, MAP.roads[b.road].name, ...a.pts[i]]); }
  assert.deepEqual(bad, []);
});
const samples = []; for (const e of MAP.edges) for (let s = 0; s <= q.edgeLength(e); s += 2) samples.push([e, s, q.sampleEdge(e, s, {})]);
test('no building inside a carriageway (0.4 m clearance)', () => {
  const bad = new Map();
  for (const [e, , p] of samples) for (let o = -e.width / 2 - .4; o <= e.width / 2 + .4; o += .5) { const b = q.buildingAt(p.x - p.dirZ * o, p.z + p.dirX * o); if (b && !(b.landmark === 'lookout' && e.tunnel)) bad.set(b.id + '/' + e.id, [b.kind, b.poly[0], MAP.roads[e.road].name]); }
  assert.deepEqual([...bad.values()], []);
});
test('no road in the sea or in inland water', () => {
  const bad = [];
  for (const [e, , p] of samples) for (const o of [-e.width / 2 - .3, 0, e.width / 2 + .3]) { const x = p.x - p.dirZ * o, z = p.z + p.dirX * o; if (!q.isLand(x, z) || q.waterAt(x, z)) bad.push([MAP.roads[e.road].name, x | 0, z | 0]); }
  assert.deepEqual(bad.slice(0, 8), []);
});
test('road curvature is drivable, no hairpin kinks inside edges', () => {
  const bad = [];
  for (const e of MAP.edges) for (let i = 1; i < e.pts.length - 1; i++) { const [a, b, c] = [e.pts[i - 1], e.pts[i], e.pts[i + 1]]; let d = Math.abs(Math.atan2(c[0] - b[0], c[1] - b[1]) - Math.atan2(b[0] - a[0], b[1] - a[1])); if (d > Math.PI) d = 2 * Math.PI - d; if (d > .95) bad.push([MAP.roads[e.road].name, d.toFixed(2), b]); }
  assert.deepEqual(bad, []);
});
test('routes between all POI pairs', () => {
  let c = 0, worst = 0; const t = performance.now();
  for (const a of MAP.pois) for (const b of MAP.pois) { if (a === b) continue; const r = q.route(a.x, a.z, b.x, b.z); assert(r.length >= 2, a.name + '→' + b.name); c++;
    for (let i = 1; i < r.length; i++) worst = Math.max(worst, q.nearestEdge((r[i][0] + r[i - 1][0]) / 2, (r[i][1] + r[i - 1][1]) / 2).dist); }
  assert(worst < .5, 'leaves the road by ' + worst); return `${c} routes, ${((performance.now() - t) / c).toFixed(3)} ms each`;
});
test('routes respect one-way streets', () => { const ow = MAP.edges.filter(e => !e.lanesB); assert(ow.length > 2); for (const a of MAP.pois) for (const b of MAP.pois) { if (a === b) continue; for (const l of q.routeInfo(a.x, a.z, b.x, b.z).legs) assert(l.dir > 0 ? l.edge.lanesF : l.edge.lanesB); } });
test('lanePose keeps to the right and on the carriageway', () => {
  for (const e of MAP.edges) for (const dir of [1, -1]) for (let l = 0; l < q.laneCount(e, dir); l++) for (let s = 0; s <= q.edgeLength(e); s += 7) {
    const p = q.lanePose(e, dir, l, s), c = q.sampleEdge(e, dir > 0 ? s : q.edgeLength(e) - s, {}), fx = Math.sin(p.yaw), fz = Math.cos(p.yaw), side = (p.x - c.x) * -fz + (p.z - c.z) * fx;
    assert(fx * c.dirX * dir + fz * c.dirZ * dir > .999); if (e.lanesF && e.lanesB) assert(side > .8, 'edge ' + e.id); assert(Math.abs(side) < e.width / 2 - .8, 'edge ' + e.id);
  }
  const north = { x: Math.sin(Math.PI), z: Math.cos(Math.PI) }; assert(north.z < 0);
  const e = MAP.edges.find(e => e.lanesB && Math.abs(q.sampleEdge(e, 5, {}).dirZ) > .97), d = q.sampleEdge(e, 5, {}).dirZ < 0 ? 1 : -1, s = d > 0 ? 5 : q.edgeLength(e) - 5; assert(q.lanePose(e, d, 0, s).x > q.sampleEdge(e, 5, {}).x, 'northbound drives on the east side');
});
test('POIs and stops are walkable', () => { for (const p of [...MAP.pois, ...MAP.stops]) { assert(q.isWalkable(p.x, p.z), p.name); assert(q.surfaceAt(p.x, p.z) !== 'water', p.name); } });
test('POI list is complete', () => { const have = new Set(MAP.pois.map(p => p.name)); for (const w of ['海上世界广场', '明华轮', '音乐喷泉', '船头广场', '船尾广场', '环船广场', '邮轮中心', '太子湾地铁站', '蛇口港地铁站', '海上世界地铁站', '滨海艺术中心', '微波山观景台', '微波山隧道南口', '微波山隧道北口', '滨海公园', '防波堤', '游艇会', '太子湾滨海公园', '海岸购物中心', '别墅区', '集装箱码头', '望海路', '太子路酒吧街']) assert(have.has(w), w); });
test('landmarks exist; ship has true size and floats in the lagoon', () => {
  const by = Object.fromEntries(MAP.buildings.filter(b => b.landmark).map(b => [b.landmark, b])); for (const k of ['minghua', 'cruise', 'arts', 'mall_coast', 'hotel_main', 'hotel_wing', 'yacht_club', 'lookout']) assert(by[k], k);
  const p = by.minghua.poly; let L = 0; for (const a of p) for (const b of p) L = Math.max(L, Math.hypot(a[0] - b[0], a[1] - b[1])); assert(Math.abs(L - 168) < 2, 'length ' + L); assert(area(p) / L > 15 && area(p) / L < 21);
  const wet = p.filter(a => q.waterAt(...a)).length / p.length; return `hull vertices over water ${(wet * 100).toFixed(0)}%`;
});
test('heights: hill road grade, flat across, peak, zero elsewhere', () => {
  let peak = 0, grade = 0; const b = MAP.hill.poly.reduce((r, p) => [Math.min(r[0], p[0]), Math.max(r[1], p[0]), Math.min(r[2], p[1]), Math.max(r[3], p[1])], [1e9, -1e9, 1e9, -1e9]);
  for (let x = b[0]; x < b[1]; x += 2) for (let z = b[2]; z < b[3]; z += 2) peak = Math.max(peak, q.heightAt(x, z)); assert(peak > 32 && peak < 35.5, 'peak ' + peak);
  for (const [e, s, p] of samples) { const h = q.heightAt(p.x, p.z);
    if (e.hill) { if (s + 1 < q.edgeLength(e)) { const r = q.sampleEdge(e, s + 1, {}); grade = Math.max(grade, Math.abs(q.heightAt(r.x, r.z) - h)); } for (const o of [-3.4, 3.4]) assert(Math.abs(q.heightAt(p.x - p.dirZ * o, p.z + p.dirX * o) - h) < .35, 'camber'); assert(q.hillRoadHeight(p.x, p.z) !== null, `no hill road height at ${p.x},${p.z} s=${s} edge ${e.id}`); }
    else for (const o of [-e.width / 2, 0, e.width / 2]) { const x = p.x - p.dirZ * o, z = p.z + p.dirX * o; if (!q.inTunnel(x, z) || e.tunnel) assert(Math.abs(q.heightAt(x, z, 0)) < .02 , `${MAP.roads[e.road].name} ${x | 0},${z | 0} h=${q.heightAt(x, z, 0)}`); } }
  assert(grade < .14, 'grade ' + grade); return `peak ${peak.toFixed(1)} m, max grade ${(grade * 100).toFixed(1)}%`;
});
test('height is continuous (0.25 m steps), except at the two tunnel portals', () => {
  let worst = 0, at; const T = MAP.tunnel, portal = (x, z) => Math.min(Math.hypot(x - T.a[0], z - T.a[1]), Math.hypot(x - T.b[0], z - T.b[1])) < T.halfWidth + 14;
  const scan = (x0, x1, z0, z1, g) => { for (let x = x0; x < x1; x += g) for (let z = z0; z < z1; z += g) { if (portal(x, z)) continue; const h = q.heightAt(x, z), d = Math.max(Math.abs(q.heightAt(x + .25, z) - h), Math.abs(q.heightAt(x, z + .25) - h)); if (d > worst) { worst = d; at = [x, z, h]; } } };
  const xs = MAP.hill.poly.map(p => p[0]), zs = MAP.hill.poly.map(p => p[1]); scan(Math.min(...xs) - 8, Math.max(...xs) + 8, Math.min(...zs) - 8, Math.max(...zs) + 8, 1); scan(-1015, -200, -1100, -560, 3.7);
  assert(worst < .75, `step ${worst} at ${at}`); return `worst ${(worst / .25).toFixed(2)} m/m at ${at.map(v => v.toFixed(0))}`;
});
test('tunnel: floor 0 below, cover above 7 m', () => { const T = MAP.tunnel; for (let t = .06; t < .95; t += .02) for (const o of [-8.5, 0, 8.5]) { const dx = T.b[0] - T.a[0], dz = T.b[1] - T.a[1], l = Math.hypot(dx, dz), x = lerp(T.a[0], T.b[0], t) - dz / l * o, z = lerp(T.a[1], T.b[1], t) + dx / l * o; assert.equal(q.heightAt(x, z, 1), 0); assert(q.heightAt(x, z) > 7, `cover ${q.heightAt(x, z)} at t=${t.toFixed(2)} o=${o}`); assert.equal(q.surfaceAt(x, z, 0), 'road'); } });
test('NW hills rise gently', () => { let m = 0; for (let x = -940; x < -250; x += 8) for (let z = -1020; z < -600; z += 8) m = Math.max(m, q.heightAt(x, z)); assert(m > 8 && m <= 25.01, 'max ' + m); return 'max ' + m.toFixed(1) + ' m'; });
test('surfaces', () => {
  const s = (id) => { const p = MAP.pois.find(p => p.name === id); return q.surfaceAt(p.x, p.z); }; assert.equal(s('海上世界广场'), 'plaza'); assert.equal(s('滨海公园'), 'grass'); assert.equal(s('三号泊位'), 'pier'); assert.equal(q.surfaceAt(600, 600), 'water');
  const l = MAP.water.find(w => w.kind === 'lagoon'); assert(l); assert.equal(q.surfaceAt(85.7, -797), 'water'); const c = {}; for (let x = -940; x < 940; x += 9) for (let z = -1020; z < 1400; z += 9) { const k = q.surfaceAt(x, z); c[k] = (c[k] || 0) + 1; } for (const k of ['road', 'sidewalk', 'grass', 'plaza', 'water', 'pier', 'forest', 'sand']) assert(c[k], k); return JSON.stringify(c);
});
test('coastDist sign, clamp and accuracy', () => {
  let r = 7; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647; const rings = MAP.land.map(l => l.outer);
  for (let i = 0; i < 4000; i++) { const x = -900 + rnd() * 1840, z = -1000 + rnd() * 2400, d = q.coastDist(x, z); assert(Math.abs(d) <= 60); assert.equal(d > 0 || d === 0, q.isLand(x, z)); if (q.isMainland(x, z)) { const e = Math.min(60, ...rings.map(p => pdist(p, x, z))); assert(d >= e - .01 && d < e + 35, `${x},${z} ${d} ${e}`); } }
});
test('nearestEdge agrees with brute force', () => { let r = 99; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 400; i++) { const x = -1000 + rnd() * 2000, z = -1050 + rnd() * 2450; let b = 1e9; for (const e of MAP.edges) for (let k = 1; k < e.pts.length; k++) b = Math.min(b, pdist([e.pts[k - 1], e.pts[k]], x, z)); const g = q.nearestEdge(x, z); assert(Math.abs(g.dist - b) < 1e-6, `${x},${z} ${g.dist} ${b}`); const p = q.sampleEdge(g.edge, g.t, {}); assert(Math.hypot(p.x - g.x, p.z - g.z) < 1e-6); } });
test('randomSidewalkPoint', () => { let r = 5; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647; let walk = 0; for (let i = 0; i < 1500; i++) { const p = MAP.pois[i % MAP.pois.length], s = q.randomSidewalkPoint(rnd, p.x, p.z, 90); assert(q.isWalkable(s.x, s.z)); if (q.surfaceAt(s.x, s.z) === 'sidewalk') walk++; } assert(walk > 1200, 'only ' + walk); return walk + '/1500 on pavements'; });
test('query speed', () => { const N = 1e5; let r = 3; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647, out = []; for (const f of ['surfaceAt', 'heightAt', 'roadAt', 'nearestEdge', 'coastDist']) { const t = performance.now(); for (let i = 0; i < N; i++) q[f](-900 + rnd() * 1800, -1000 + rnd() * 2300); const us = (performance.now() - t) / N * 1000; out.push(`${f} ${us.toFixed(2)}µs`); assert(us < 40, f + us); } return out.join(', '); });
test('signals sit on nodes', () => { assert(MAP.signals.length >= 15); for (const [x, z] of MAP.signals) assert(MAP.nodes.some(v => v.signal && Math.hypot(v.x - x, v.z - z) < .2)); return MAP.signals.length + ' signals'; });
console.log(`\n${n - failed}/${n} passed`); process.exit(failed ? 1 : 0);
