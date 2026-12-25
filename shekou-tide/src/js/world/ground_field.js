// The ground as data: signed distance fields on a 2 m lattice (straight edges stay exact, corners keep a 3 m radius), turned into watertight chunk meshes.
// Kerbs, seawalls, paving borders and standHeight() all come from the same numbers, so what you see is exactly what you stand on.
// Pure JS (no three.js) so it can be tested in node.
import { makeRng } from '../core/util.js';

export const M = { ROAD: 0, WALK: 1, PLAZA: 2, GRASS: 3, FOREST: 4, BLOCK: 5, CONCRETE: 6, SAND: 7, DIRT: 8, CYCLE: 9, PATH: 10, PITCH: 11, WOOD: 12, GRANITE: 13, SEAWALL: 14, TUNNEL: 15, FAR: 16 };
export const KERB = 0.15, SEABED = -3.6, POOLBED = -1.7, CHUNK = 192, STEP = 2;
const S = STEP, NC = CHUNK / S;
const VOID = 254, MIXED = 255;
const AREA_MAT = { park: M.GRASS, grass: M.GRASS, forest: M.FOREST, plaza: M.PLAZA, commercial: M.PLAZA, residential: M.GRASS, port: M.CONCRETE, school: M.BLOCK, construction: M.DIRT, pitch: M.PITCH, sand: M.SAND };
const WALKW = { primary: 4, secondary: 3.6, street: 3, service: 1.8, path: 0 }, RANK = { primary: 4, secondary: 3, street: 2, service: 1, path: 0 };
const Q = 3000, REACH = 10, clamp = (v, a, b) => v < a ? a : v > b ? b : v;       // SDF quantisation: 1/3 mm steps, ±10 m

export function polyBox(p, pad = 0) { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [x, z] of p) { if (x < a) a = x; if (x > b) b = x; if (z < c) c = z; if (z > d) d = z; } return [a - pad, c - pad, b + pad, d + pad]; }
const polyArea = (p) => { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return Math.abs(s / 2); };
const mainAngle = (p) => { let best = 0, a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const dx = p[i][0] - p[j][0], dz = p[i][1] - p[j][1], l = dx * dx + dz * dz; if (l > best) { best = l; a = Math.atan2(dz, dx); } } return a; };
/** direction modulo 180° in one byte (the shader aligns pavers with it) */
const angByte = (a) => Math.round((((a / Math.PI) % 1) + 1) % 1 * 256) & 255;

export function createField(MAP, mapq) {
  const box = MAP.land.map((l) => polyBox(l.outer)).reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
  const x0 = Math.floor(Math.min(box[0], MAP.bounds.minX)) - 2, z0 = Math.floor(Math.min(box[1], MAP.bounds.minZ)) - 2;
  const nx = Math.ceil((Math.max(box[2], MAP.bounds.maxX) + 2 - x0) / CHUNK), nz = Math.ceil((Math.max(box[3], MAP.bounds.maxZ) + 2 - z0) / CHUNK);
  const W = nx * NC + 1, H = nz * NC + 1;
  const road = new Int16Array(W * H).fill(REACH * Q), voids = new Int16Array(W * H).fill(-REACH * Q), ang = new Uint8Array(W * H), cls = new Uint8Array(W * H).fill(255), aux = new Uint8Array(W * H), flat = new Uint8Array(W * H).fill(255);   // aux bits: 128 pavement wide enough for a tactile strip, 64 pitch with turf
  const T = MAP.tunnel, TL = Math.hypot(T.b[0] - T.a[0], T.b[1] - T.a[1]), tx = (T.b[0] - T.a[0]) / TL, tz = (T.b[1] - T.a[1]) / TL, ROOFW = T.halfWidth + 0.4, tbox = polyBox([T.a, T.b], 30);
  /** tunnel frame: t along from a to b, c signed offset across it */
  const tunnelT = (x, z) => (x - T.a[0]) * tx + (z - T.a[1]) * tz, tunnelC = (x, z) => -(x - T.a[0]) * tz + (z - T.a[1]) * tx;
  /** Hill surface. The map's mound drops to nothing just inside the portals; carry the full height forward to the headwall so no earth hangs into the tube. */
  function topHeight(x, z, side = 0) {                                       // side: 1 = behind the headwall, 2 = in front of it, 0 = decide by position
    if (x > tbox[0] && x < tbox[2] && z > tbox[1] && z < tbox[3]) {
      const t = tunnelT(x, z), c = Math.abs(tunnelC(x, z)), within = side === 1 || (side === 0 && t >= 0 && t <= TL);
      if (!within && c < 26 && t > -18 && t < TL + 18) { const w = clamp((c - 18) / 8, 0, 1); return mapq.heightAt(x, z, 99) * w * w * (3 - 2 * w); }
      if (within && c < 26 && (t < 5 || t > TL - 5)) { let w = clamp((26 - c) / (26 - 14), 0, 1); w = w * w * (3 - 2 * w); const d = (clamp(t, 5, TL - 5) - t) * w; return mapq.heightAt(x + tx * d, z + tz * d, 99); }
    }
    return mapq.heightAt(x, z, 99);
  }
  function topNormal(x, z, out, side) { const e = 0.6, a = (topHeight(x - e, z, side) - topHeight(x + e, z, side)) / (2 * e), b = (topHeight(x, z - e, side) - topHeight(x, z + e, side)) / (2 * e), l = 1 / Math.hypot(a, 1, b); out.x = a * l; out.y = l; out.z = b * l; return out; }
  /** signed distance to the full-width headwall line: <0 behind it */
  const cutD = (x, z) => { const t = tunnelT(x, z), c = Math.abs(tunnelC(x, z)) - 26, u = Math.max(-t, t - TL); return c > 0 && u > 0 ? Math.hypot(c, u) : Math.max(c, u); };
  const roofD = (x, z) => { const t = tunnelT(x, z), c = Math.abs(tunnelC(x, z)) - ROOFW, u = Math.max(-t, t - TL); return c > 0 && u > 0 ? Math.hypot(c, u) : Math.max(c, u); };

  // ------------------------------------------------------------------ junctions: kerb fillets, setbacks
  const arms = MAP.nodes.map(() => []);
  for (const e of MAP.edges) for (const end of [0, 1]) {
    const p = end ? [...e.pts].reverse() : e.pts, n = end ? e.b : e.a; let i = 1, l = 0;
    while (i < p.length - 1 && (l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])) < 6) i++;
    arms[n].push({ e, end, a: Math.atan2(p[i][1] - p[0][1], p[i][0] - p[0][0]), w: e.width / 2, back: 0 });
  }
  const fillets = [], setback = new Map(), rankOf = (e) => RANK[MAP.roads[e.road].cls];
  arms.forEach((list, n) => {
    const { x, z } = MAP.nodes[n]; list.sort((p, q) => p.a - q.a);
    if (list.length > 1) for (let i = 0; i < list.length; i++) {
      const A = list[i], B = list[(i + 1) % list.length]; let th = B.a - A.a; if (th <= 0) th += Math.PI * 2; if (th > 2.75) continue;
      const s = Math.sin(th), ta = (B.w + A.w * Math.cos(th)) / s, tb = (A.w + B.w * Math.cos(th)) / s;      // distance along each arm to the corner point
      let R = [3, 4.5, 7, 9, 11][Math.min(rankOf(A.e), rankOf(B.e))], tan = R / Math.tan(th / 2); const room = Math.min(A.e.len, B.e.len) * 0.45 - Math.max(ta, tb);
      if (room < 1) { A.back = Math.max(A.back, Math.min(ta, A.e.len * 0.45)); B.back = Math.max(B.back, Math.min(tb, B.e.len * 0.45)); continue; }
      if (tan > room) { tan = room; R = tan * Math.tan(th / 2); }
      A.back = Math.max(A.back, ta + tan * 0.7); B.back = Math.max(B.back, tb + tan * 0.7);
      const ca = Math.cos(A.a), sa = Math.sin(A.a), cb = Math.cos(B.a), sb = Math.sin(B.a), P = [x + ca * ta - sa * A.w, z + sa * ta + ca * A.w];
      const T1 = [P[0] + ca * tan, P[1] + sa * tan], T2 = [P[0] + cb * tan, P[1] + sb * tan], C = [T1[0] - sa * R, T1[1] + ca * R];
      fillets.push({ R, C, quad: [P, T1, C, T2], hill: A.e.hill && B.e.hill });
    }
    for (const a of list) setback.set(a.e.id * 2 + a.end, { back: a.back, deg: list.length });
  });
  /** What happens at one end of an edge: how far the junction reaches, and whether there is a zebra. */
  const endInfo = (e, end) => { const s = setback.get(e.id * 2 + end) || { back: 0, deg: 1 }; return { ...s, zebra: s.deg >= 3 && e.width >= 8 && e.len > 34 && !e.tunnel && !e.hill && !MAP.roads[e.road].loop }; };

  // ------------------------------------------------------------------ road field
  /** Visit lattice points within r of a segment: fn(k, distance). */
  const nearSeg = (ax, az, bx, bz, r, fn) => {
    const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1e-9;
    const i0 = Math.max(0, Math.ceil((Math.min(ax, bx) - r - x0) / S)), i1 = Math.min(W - 1, Math.floor((Math.max(ax, bx) + r - x0) / S)), j0 = Math.max(0, Math.ceil((Math.min(az, bz) - r - z0) / S)), j1 = Math.min(H - 1, Math.floor((Math.max(az, bz) + r - z0) / S));
    for (let j = j0; j <= j1; j++) for (let i = i0, k = j * W + i0; i <= i1; i++, k++) {
      const px = x0 + i * S - ax, pz = z0 + j * S - az; let t = (px * dx + pz * dz) / L; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = px - dx * t, ez = pz - dz * t, d2 = ex * ex + ez * ez; if (d2 <= r * r) fn(k, Math.sqrt(d2));
    }
  };
  const addRoad = (a, b, c, d, hw, reach) => nearSeg(a, b, c, d, hw + reach, (k, l) => { const v = (l - hw) * Q; if (v < road[k]) road[k] = v; });
  const eachSeg = (e, fn) => { for (let i = 1; i < e.pts.length; i++) fn(e.pts[i - 1][0], e.pts[i - 1][1], e.pts[i][0], e.pts[i][1]); };
  const addFillet = (f) => {
    const b = polyBox(f.quad, 0.5), q = f.quad;
    for (let j = Math.max(0, Math.ceil((b[1] - z0) / S)); j <= Math.min(H - 1, (b[3] - z0) / S); j++) for (let i = Math.max(0, Math.ceil((b[0] - x0) / S)); i <= Math.min(W - 1, (b[2] - x0) / S); i++) {
      const x = x0 + i * S, z = z0 + j * S; let ins = true, sg = 0;
      for (let a = 0; a < 4 && ins; a++) { const p = q[a], r = q[(a + 1) & 3], cr = (r[0] - p[0]) * (z - p[1]) - (r[1] - p[1]) * (x - p[0]); if (Math.abs(cr) < 1e-9) continue; if (!sg) sg = Math.sign(cr); else if (Math.sign(cr) !== sg) ins = false; }
      if (!ins) continue; const v = clamp(f.R - Math.hypot(x - f.C[0], z - f.C[1]), -REACH, REACH) * Q, k = j * W + i; if (v < road[k]) road[k] = v;
    }
  };
  for (const e of MAP.edges) if (!e.tunnel && !e.hill) eachSeg(e, (a, b, c, d) => addRoad(a, b, c, d, e.width / 2, REACH - 0.5));
  for (const f of fillets) if (!f.hill) addFillet(f);
  // raised planted medians on the big two-way roads, open at junctions
  const trimmed = (e, s0, s1) => {
    const out = []; let s = 0;
    for (let i = 1; i < e.pts.length; i++) {
      const [ax, az] = e.pts[i - 1], [bx, bz] = e.pts[i], l = Math.hypot(bx - ax, bz - az) || 1e-9, a = clamp((s0 - s) / l, 0, 1), b = clamp((s1 - s) / l, 0, 1); s += l; if (b <= a) continue;
      if (!out.length) out.push([ax + (bx - ax) * a, az + (bz - az) * a]); out.push([ax + (bx - ax) * b, az + (bz - az) * b]);
    }
    return out;
  };
  // (narrower than the lattice, so they are ribbons of their own: exact segments hashed by lattice point)
  const medians = [], medCells = new Map();
  const onMedian = (x, z) => { const l = medCells.get(Math.round((z - z0) / S) * W + Math.round((x - x0) / S)); if (l) for (const [ax, az, bx, bz, hw] of l) { const dx = bx - ax, dz = bz - az; let t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1); t = t < 0 ? 0 : t > 1 ? 1 : t; if ((x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2 < hw * hw) return true; } return false; };
  for (const e of MAP.edges) if (e.median && !e.tunnel) {
    const A = endInfo(e, 0), B = endInfo(e, 1), a = A.deg >= 3 ? A.back + (A.zebra ? 7.2 : 1) : 0, b = e.len - (B.deg >= 3 ? B.back + (B.zebra ? 7.2 : 1) : 0); if (b - a < 8) continue;
    const pts = trimmed(e, a, b), hw = e.median / 2; medians.push({ e, pts, hw });
    for (let i = 1; i < pts.length; i++) { const s = [...pts[i - 1], ...pts[i], hw]; nearSeg(s[0], s[1], s[2], s[3], hw + S * 1.5, (k) => { const l = medCells.get(k); if (!l) medCells.set(k, [s]); else if (!l.includes(s)) l.push(s); }); }
  }
  // ------------------------------------------------------------------ parking bays set into the pavement
  const parking = [], lots = [];
  {
    const rng = makeRng(77), p = {}, q = {};
    const free = (x, z) => mapq.isMainland(x, z) && !mapq.buildingAt(x, z) && !mapq.waterAt(x, z) && !mapq.pierAt(x, z) && road[Math.round((z - z0) / S) * W + Math.round((x - x0) / S)] > 0.9 * Q && mapq.coastDist(x, z) > 9 && !mapq.inTunnel(x, z) && mapq.heightAt(x, z, 99) < 0.01;
    for (const e of MAP.edges) {
      const c = MAP.roads[e.road].cls; if (e.tunnel || e.hill || MAP.roads[e.road].loop || (c !== 'service' && c !== 'street') || e.len < 44) continue;
      const A = endInfo(e, 0), B = endInfo(e, 1);
      for (const side of [1, -1]) for (let s = A.back + 12; s + 13 < e.len - B.back - 12;) {
        const bays = 3 + rng.int(0, 3), len = bays * 2.6; if (rng() < 0.45) { s += 14; continue; }
        if (s + len > e.len - B.back - 12) break; mapq.sampleEdge(e, s, p); mapq.sampleEdge(e, s + len, q); let ok = p.dirX * q.dirX + p.dirZ * q.dirZ > 0.9995; mapq.sampleEdge(e, s + len / 2, p);
        const rx = -p.dirZ * side, rz = p.dirX * side;
        for (let u = -len / 2 - 1; ok && u <= len / 2 + 1; u += 1.3) for (let v = 1.4; v <= 7.4; v += 1.5) if (!free(p.x + p.dirX * u + rx * (e.width / 2 + v), p.z + p.dirZ * u + rz * (e.width / 2 + v))) { ok = false; break; }
        if (!ok) { s += 5; continue; }
        const o = e.width / 2 + 2.45, lot = { x: p.x + rx * o, z: p.z + rz * o, yaw: Math.atan2(rx, rz), bays, len, dirX: p.dirX, dirZ: p.dirZ }; lots.push(lot);
        for (let b = 0; b < bays; b++) { const u = -len / 2 + 2.6 * (b + 0.5); parking.push({ x: lot.x + p.dirX * u, z: lot.z + p.dirZ * u, yaw: lot.yaw, edge: e.id }); }
        s += len + 10;
      }
    }
    for (const l of lots) {
      const s = Math.sin(l.yaw), c = Math.cos(l.yaw), hw = l.len / 2, hl = 2.75, r = Math.hypot(hw, hl) + 6;
      for (let j = Math.max(0, Math.ceil((l.z - r - z0) / S)); j <= Math.min(H - 1, (l.z + r - z0) / S); j++) for (let i = Math.max(0, Math.ceil((l.x - r - x0) / S)); i <= Math.min(W - 1, (l.x + r - x0) / S); i++) {
        const px = x0 + i * S - l.x, pz = z0 + j * S - l.z, a = Math.abs(px * c - pz * s) - hw, b = Math.abs(px * s + pz * c) - hl, d = a > 0 && b > 0 ? Math.hypot(a, b) : Math.max(a, b), k = j * W + i, v = d * Q; if (d < 6 && v < road[k]) road[k] = v;
      }
    }
  }
  // cut the road away on top of the tunnel, then lay the hill road over it
  for (let j = Math.ceil((tbox[1] - z0) / S); j <= (tbox[3] - z0) / S; j++) for (let i = Math.ceil((tbox[0] - x0) / S); i <= (tbox[2] - x0) / S; i++) { const v = clamp(-roofD(x0 + i * S, z0 + j * S), -REACH, REACH) * Q, k = j * W + i; if (v > road[k]) road[k] = v; }
  for (const e of MAP.edges) if (e.hill) eachSeg(e, (a, b, c, d) => addRoad(a, b, c, d, e.width / 2, 4));
  for (const f of fillets) if (f.hill) addFillet(f);
  { const [lx, lz, r] = MAP.hill.loop; addRoad(lx, lz, lx, lz, r + 1.5, 3); }                              // the turning head is a full disc

  // ------------------------------------------------------------------ polygons on a chunk lattice
  const N = NC + 1, sign = new Uint8Array(N * N), dist = new Float32Array(N * N);
  /** Union a polygon (even-odd rings) into buf as metres, <0 inside, exact within ±reach. */
  function polyField(buf, ox, oz, rings, reach, grow = 0) {
    dist.fill(reach); sign.fill(0); reach /= S;
    for (const r of rings) for (let a = 0, b = r.length - 1; a < r.length; b = a++) {
      const ax = (r[b][0] - ox) / S, az = (r[b][1] - oz) / S, bx = (r[a][0] - ox) / S, bz = (r[a][1] - oz) / S, dx = bx - ax, dz = bz - az;
      for (let j = Math.max(0, Math.ceil(Math.min(az, bz))), j1 = Math.min(N - 1, Math.floor(Math.max(az, bz))); j <= j1; j++) if ((az > j) !== (bz > j)) { const x = dx * (j - az) / dz + ax; if (x < N - 1 + 1e-9) sign[j * N + Math.max(0, Math.ceil(x))] ^= 1; }
      if (Math.max(ax, bx) < -reach || Math.min(ax, bx) > N + reach || Math.max(az, bz) < -reach || Math.min(az, bz) > N + reach) continue;
      const L = dx * dx + dz * dz || 1e-9, l = Math.sqrt(L);
      for (let j = Math.max(0, Math.ceil(Math.min(az, bz) - reach)), j1 = Math.min(N - 1, Math.max(az, bz) + reach); j <= j1; j++) {
        let i0 = Math.max(0, Math.ceil(Math.min(ax, bx) - reach)), i1 = Math.min(N - 1, Math.floor(Math.max(ax, bx) + reach));
        if (Math.abs(dz) > 1e-3) { const xm = ax + dx * (j - az) / dz, ext = reach * l / Math.abs(dz) + 0.01; i0 = Math.max(i0, Math.ceil(xm - ext)); i1 = Math.min(i1, Math.floor(xm + ext)); }
        for (let i = i0, k = j * N + i0; i <= i1; i++, k++) { const px = i - ax, pz = j - az; let t = (px * dx + pz * dz) / L; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = px - dx * t, ez = pz - dz * t, d = Math.sqrt(ex * ex + ez * ez) * S; if (d < dist[k]) dist[k] = d; }
      }
    }
    for (let j = 0, k = 0; j < N; j++) { let s = 0; for (let i = 0; i < N; i++, k++) { s ^= sign[k]; const d = (s ? -dist[k] : dist[k]) - grow; if (d < buf[k]) buf[k] = d; } }
  }
  // open paving that belongs to no area keeps one direction per district: the main street direction there (mod 90°), so its courses run unbroken
  const district = (x, z) => z > -120 && x < 0 ? 1 : 0, sum = [[0, 0], [0, 0]];
  for (const e of MAP.edges) if (!e.hill && !e.tunnel) eachSeg(e, (a, b, c, d) => { const l = Math.hypot(c - a, d - b), t = Math.atan2(d - b, c - a) * 4, q = sum[district((a + c) / 2, (b + d) / 2)]; q[0] += Math.cos(t) * l; q[1] += Math.sin(t) * l; });
  const districtAng = sum.map((q) => angByte(Math.atan2(q[1], q[0]) / 4));
  const item = (o, rings, extra) => ({ rings, b: polyBox(rings[0], 4), ...extra });
  const land = MAP.land.map((l) => item(l, [l.outer, ...l.holes])), piers = MAP.piers.filter((p) => p.kind !== 'marina').map((p) => item(p, [p.poly], { marina: p.kind === 'marina' })), waters = MAP.water.map((w) => item(w, [w.poly], { kind: w.kind }));
  const areas = MAP.areas.map((a) => item(a, [a.poly, ...(a.holes || [])], { mat: AREA_MAT[a.kind] ?? M.CONCRETE, size: polyArea(a.poly), kind: a.kind, ang: angByte(mainAngle(a.poly)) })).sort((a, b) => a.size - b.size);
  const builds = MAP.buildings.map((b) => item(b, [b.poly])), paths = MAP.paths.filter((p) => p.kind !== 'bridge').map((p) => ({ ...p, b: polyBox(p.pts, p.width + 2) })), walkEdges = MAP.edges.filter((e) => !e.tunnel && !e.hill && WALKW[MAP.roads[e.road].cls]).map((e) => ({ e, b: polyBox(e.pts, e.width / 2 + 7), hw: e.width / 2 + WALKW[MAP.roads[e.road].cls] }));

  // ------------------------------------------------------------------ chunk fields: an ordered stack of layers, first one that is negative wins
  const chunks = [], lattice = () => ({ cell: new Uint8Array((W - 1) * (H - 1)).fill(VOID), used: new Uint8Array(W * H) }), near = lattice(), farL = lattice();
  const pool = [], release = (c, keep) => { for (const f of c.mine) if (f !== keep) pool.push(f); c.mine = []; };
  const drain = (g) => { let r; while (!(r = g.next()).done); return r.value; }, chunkFields = (cx, cz) => drain(fieldSteps(cx, cz)), meshChunk = (c, l) => drain(meshSteps(c, l));
  const tagArea = (f, a, angA, auxA) => { const pitch = a.mat === M.PITCH && a.size > 1500; for (let k = 0; k < f.length; k++) { if (f[k] < 1 && angA[k] < 0) angA[k] = a.ang; if (pitch && f[k] < 2.95) auxA[k] = 64; } }, unite = (a, b) => { for (let k = 0; k < a.length; k++) if (b[k] < a[k]) a[k] = b[k]; };
  function* fieldSteps(cx, cz) {                                                                          // yields let a frame stop in the middle (see core/budget.js)
    const ox = x0 + cx * CHUNK, oz = z0 + cz * CHUNK, G = (cz * NC) * W + cx * NC, hit = (o) => o.b[0] < ox + CHUNK && o.b[2] > ox && o.b[1] < oz + CHUNK && o.b[3] > oz;
    const mine = [], fresh = () => { const f = (pool.pop() || new Float32Array(N * N)).fill(9); mine.push(f); return f; }, polys = (list, reach, grow) => { let f = null; for (const o of list) if (hit(o)) polyField(f || (f = fresh()), ox, oz, o.rings, reach, grow); return f; };
    const landF = polys(land, REACH - 1), pierF = polys(piers.filter((p) => !p.marina), REACH - 1), marF = polys(piers.filter((p) => p.marina), REACH - 1), watF = polys(waters, 4); if (!landF && !pierF && !marF) return null;
    const voidF = fresh(), roadF = fresh(); let some = false, hasRoad = false;
    const quantise = () => { for (let j = 0, k = 0; j < N; j++) for (let i = 0, g = G + j * W; i < N; i++, k++, g++) {               // quantised, so mesh and standHeight agree to the last bit
      let d = landF ? landF[k] : 9; if (pierF && pierF[k] < d) d = pierF[k]; if (marF && marF[k] < d) d = marF[k]; d = -d; if (watF && watF[k] < d) d = watF[k];
      voids[g] = clamp(d, -REACH, REACH) * Q; voidF[k] = voids[g] / Q; roadF[k] = road[g] / Q; if (d > -1.5) some = true; if (roadF[k] < 5) hasRoad = true;
    } }; quantise();
    if (!some) { pool.push(...mine); return null; } yield;
    const angF = new Int16Array(N * N).fill(-1), angA = new Int16Array(N * N).fill(-1), auxF = new Uint8Array(N * N), auxA = new Uint8Array(N * N);
    const line = (buf, pts, hw, tag = 0) => { for (let q = 1; q < pts.length; q++) {
      const ax = (pts[q - 1][0] - ox) / S, az = (pts[q - 1][1] - oz) / S, bx = (pts[q][0] - ox) / S, bz = (pts[q][1] - oz) / S, r = (hw + 3) / S, dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1e-9, a = angByte(Math.atan2(dz, dx));
      for (let j = Math.max(0, Math.ceil(Math.min(az, bz) - r)); j <= Math.min(N - 1, Math.max(az, bz) + r); j++) for (let i = Math.max(0, Math.ceil(Math.min(ax, bx) - r)); i <= Math.min(N - 1, Math.max(ax, bx) + r); i++) {
        const px = i - ax, pz = j - az; let t = (px * dx + pz * dz) / L; t = t < 0 ? 0 : t > 1 ? 1 : t; const d = Math.hypot(px - dx * t, pz - dz * t) * S - hw, k = j * N + i; if (d < 3 && d < buf[k]) { buf[k] = d; angF[k] = a; auxF[k] = tag; }
      } } };
    let walkF = null, cycF = null, footF = null;
    if (hasRoad) for (const w of walkEdges) if (hit(w)) line(walkF || (walkF = fresh()), w.e.pts, w.hw, w.hw - w.e.width / 2 >= 3 ? 128 : 0);
    if (walkF) for (let k = 0; k < walkF.length; k++) if (roadF[k] > 4.6 && walkF[k] < 0.3) walkF[k] = 0.3;     // no pavement left over on the tunnel roof
    if (walkF && ox < tbox[2] && ox + CHUNK > tbox[0] && oz < tbox[3] && oz + CHUNK > tbox[1]) for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k++) { const X = ox + i * S, Z = oz + j * S; if (Math.abs(tunnelC(X, Z)) < 18) walkF[k] = Math.max(walkF[k], -cutD(X, Z)); }
    for (const p of paths) if (hit(p)) p.kind === 'cycle' ? line(cycF || (cycF = fresh()), p.pts, p.width / 2) : line(footF || (footF = fresh()), p.pts, p.width / 2);
    yield; const hard = [], soft = [];
    for (const a of areas) if (hit(a)) { yield; const f = fresh(); polyField(f, ox, oz, a.rings, 3); (a.mat === M.GRASS || a.mat === M.FOREST ? soft : hard).push({ f, mat: a.mat }); tagArea(f, a, angA, auxA); }
    yield; const apron = soft.length ? polys(builds, 4, 1.7) : null;                                              // paved apron round houses, only where they stand on lawns
    const order = [{ f: voidF, mat: VOID }, { f: roadF, mat: M.ROAD }]; const add = (f, mat) => { if (f) order.push({ f, mat }); };
    add(marF, M.WOOD); add(walkF, M.WALK); order.push(...hard); add(apron, M.BLOCK); order.push(...soft); add(pierF, M.CONCRETE); order.push({ f: null, mat: M.BLOCK });
    const list = []; for (const o of order) { const p = list[list.length - 1]; if (p && p.f && o.f && p.mat === o.mat) unite(p.f, o.f); else list.push(o); }   // equal neighbours need no seam
    yield; const surface = () => { for (let j = 0, k = 0; j < N; j++) for (let i = 0, g = G + j * W; i < N; i++, k++, g++) {
      const lined = (walkF && walkF[k] < 1.0) || (cycF && cycF[k] < 1) || (footF && footF[k] < 1); let c = 255; for (const o of list) if (!o.f || o.f[k] < 0) { c = o.mat; break; }
      ang[g] = lined && angF[k] >= 0 ? angF[k] : angA[k] >= 0 && c !== M.BLOCK && c !== M.CONCRETE ? angA[k] : districtAng[district(ox + i * S, oz + j * S)]; cls[g] = c === VOID ? 255 : c; aux[g] = auxA[k] | auxF[k]; if (c !== VOID && c !== M.ROAD) { if (cycF && cycF[k] < 0) cls[g] = M.CYCLE; else if (footF && footF[k] < 0) cls[g] = M.PATH; }
    } }; surface();
    let hill = false; for (let j = 0; j < N && !hill; j += 2) for (let i = 0; i < N; i += 2) if (mapq.heightAt(ox + i * S, oz + j * S, 99) > 0.01) { hill = true; break; }
    if (hill) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) flat[G + j * W + i] = mapq.heightAt(ox + i * S, oz + j * S, 99) > 0.02 ? 0 : 255;
    return { cx, cz, ox, oz, list, hill, marF, mine, roof: tbox[0] < ox + CHUNK && tbox[2] > ox && tbox[1] < oz + CHUNK && tbox[3] > oz };
  }

  // ------------------------------------------------------------------ uniform cells become rectangles, the rest is cut exactly along the zero lines
  function classify(c, { cell: cellCls, used } = near, isFar = false) {
    const L = c.list, I0 = c.cx * NC, J0 = c.cz * NC, own = new Uint8Array(NC * NC), seen = new Uint8Array(NC * NC), flag = (i, j) => { used[(J0 + j) * W + I0 + i] = 1; };
    for (let j = 0; j < NC; j++) for (let i = 0; i < NC; i++) {
      const k = j * N + i; let m = MIXED;
      for (const o of L) { if (!o.f) { m = o.mat; break; } const f = o.f, s = (f[k] < 0) + (f[k + 1] < 0) + (f[k + N] < 0) + (f[k + N + 1] < 0); if (s === 4) { m = o.mat; break; } if (s) break; }
      if (c.roof && m !== MIXED && m !== VOID && (Math.abs(cutD(c.ox + (i + 0.5) * S, c.oz + (j + 0.5) * S)) < S * 1.5 || Math.abs(roofD(c.ox + (i + 0.5) * S, c.oz + (j + 0.5) * S)) < S * 1.5)) m = MIXED;
      own[j * NC + i] = m; cellCls[(J0 + j) * (W - 1) + I0 + i] = m;
    }
    c.rects = []; const h = (x, z) => mapq.heightAt(x, z, 99);
    for (let j = 0; j < NC; j++) for (let i = 0; i < NC; i++) {
      const q = j * NC + i; if (seen[q]) continue; const m = own[q]; if (m === VOID) continue; if (m === MIXED) { flag(i, j); flag(i + 1, j); flag(i, j + 1); flag(i + 1, j + 1); continue; }
      const X = c.ox + i * S, Z = c.oz + j * S, near = X > -420 && Z > -420, bumpy = c.hill && (near ? X < 0 && Z < -140 : h(X, Z) + h(X + 6, Z) + h(X, Z + 6) + h(X + 6, Z + 6) > 0), cap = bumpy ? (near ? (isFar ? 4 : 1) : isFar ? 7 : 2) : c.hill && !near ? 3 : 24;
      let w = 1; while (w < cap && i + w < NC && !seen[q + w] && own[q + w] === m) w++;
      let d = 1; grow: while (d < cap && j + d < NC) { for (let a = 0; a < w; a++) { const p = q + d * NC + a; if (seen[p] || own[p] !== m) break grow; } d++; }
      for (let b = 0; b < d; b++) seen.fill(1, q + b * NC, q + b * NC + w); c.rects.push([i, j, w, d, m]); flag(i, j); flag(i + w, j); flag(i, j + d); flag(i + w, j + d);
    }
  }
  const HS = 1 << 17, slotBuf = [];
  function* meshSteps(c, { cell: cellCls, used } = near) {
    const { ox, oz, cx, cz, list: L } = c, I0 = cx * NC, J0 = cz * NC, nrm = {}; let pos = new Float32Array(60000), pn = 0, nv = 0; const nor = [], idx = [];
    const p3 = (x, y, z) => { if (pn + 3 > pos.length) { const b = new Float32Array(pos.length * 2); b.set(pos); pos = b; } pos[pn++] = x; pos[pn++] = y; pos[pn++] = z; };
    const slot = (slotBuf.pop() || new Int32Array(HS)).fill(-1), key = []; // shared corners: identical position + material → one vertex
    const vert = (u, v, mat, low) => {                                                                     // u,v = lattice steps from the chunk origin
      const m = mat + low * 32, qu = Math.round(u * 2048), qv = Math.round(v * 2048); let h = (Math.imul(qu, 73856093) ^ Math.imul(qv, 19349663) ^ Math.imul(m, 83492791)) >>> 15;
      for (; slot[h] >= 0; h = (h + 1) & (HS - 1)) { const q = slot[h]; if (key[q * 3] === qu && key[q * 3 + 1] === qv && key[q * 3 + 2] === m) return q; }
      const x = ox + u * S, z = oz + v * S; let y = mat === M.ROAD || mat === M.FAR ? 0 : KERB, a = 0, b = 127, d = 0;
      if (c.hill && low !== 1) { const side = low === 3 ? 1 : low; y += topHeight(x, z, side); topNormal(x, z, nrm, side); a = Math.round(nrm.x * 127); b = Math.round(nrm.y * 127); d = Math.round(nrm.z * 127); }
      p3(x, y, z); nor.push(a, b, d, mat); slot[h] = nv; key[nv * 3] = qu; key[nv * 3 + 1] = qv; key[nv * 3 + 2] = m; return nv++;
    };
    /** the mound is cut back to road level in front of each portal */
    const lowZone = (x, z) => { const t = tunnelT(x, z); return Math.abs(tunnelC(x, z)) < ROOFW && (t < 0 && t > -9 || t > TL && t < TL + 9); };
    const wall = (u0, v0, u1, v1, gx, gz, top, bot, mat, onHill, side = 0) => {                                      // vertical face towards (gx,gz)
      const l = Math.hypot(gx, gz) || 1, a = Math.round(gx / l * 127), b = Math.round(gz / l * 127), X0 = ox + u0 * S, Z0 = oz + v0 * S, X1 = ox + u1 * S, Z1 = oz + v1 * S, h0 = onHill ? topHeight(X0, Z0, side) : 0, h1 = onHill ? topHeight(X1, Z1, side) : 0;
      p3(X0, h0 + top, Z0); p3(X1, h1 + top, Z1); p3(X1, h1 + bot, Z1); p3(X0, h0 + bot, Z0); for (let i = 0; i < 4; i++) { nor.push(a, 0, b, mat); key.push(-1, -1, -1); }
      if ((v1 - v0) * gx - (u1 - u0) * gz > 0) idx.push(nv, nv + 1, nv + 2, nv, nv + 2, nv + 3); else idx.push(nv, nv + 2, nv + 1, nv, nv + 3, nv + 2); nv += 4;
    };
    const emit = (P, n, i, j, mat, low) => {
      if (n < 3) return; let ar = 0; for (let a = 0, b = n - 1; a < n; b = a++) ar += P[b * 2] * P[a * 2 + 1] - P[a * 2] * P[b * 2 + 1]; if (Math.abs(ar) < 1e-7) return;
      const f0 = vert(i + P[0], j + P[1], mat, low); let pr = vert(i + P[2], j + P[3], mat, low);
      for (let a = 2; a < n; a++) { const q = vert(i + P[a * 2], j + P[a * 2 + 1], mat, low); if (q !== pr && q !== f0 && pr !== f0) ar > 0 ? idx.push(f0, q, pr) : idx.push(f0, pr, q); pr = q; }
    };
    const NEG = new Float64Array(64), POS = new Float64Array(64), cur = new Float64Array(64), plane = [0, 0, 0], cut = [0, 0, 0, 0]; let nn = 0, np = 0, nc = 0;
    const setPlane = (f00, f10, f01, f11, up) => { if (!up) { plane[0] = f00; plane[1] = f10 - f00; plane[2] = f01 - f00; } else { plane[0] = f01 + f10 - f11; plane[1] = f11 - f01; plane[2] = f11 - f10; } };
    const split = (P, n) => {                                                                             // P → NEG (value<0) and POS, remembering the cut
      nn = np = nc = 0; const [a0, a1, a2] = plane;
      for (let a = 0; a < n; a++) {
        const b = (a + 1) % n, u = P[a * 2], v = P[a * 2 + 1], s = P[b * 2], t = P[b * 2 + 1], d = a0 + a1 * u + a2 * v, e = a0 + a1 * s + a2 * t;
        if (d < 0) { NEG[nn * 2] = u; NEG[nn++ * 2 + 1] = v; } else { POS[np * 2] = u; POS[np++ * 2 + 1] = v; }
        if ((d < 0) !== (e < 0)) { const q = d / (d - e), x = u + (s - u) * q, y = v + (t - v) * q; NEG[nn * 2] = x; NEG[nn++ * 2 + 1] = y; POS[np * 2] = x; POS[np++ * 2 + 1] = y; if (nc < 4) { cut[nc++] = x; cut[nc++] = y; } }
      }
    };
    const run = (n, i, j, k, up, low) => {                                                                // cur holds the polygon
      for (const o of L) {
        if (n < 3) return; if (!o.f) { emit(cur, n, i, j, o.mat, low); return; }
        const f = o.f, b = f[k + 1] < 0, d = f[k + N] < 0, e = up ? f[k + N + 1] < 0 : f[k] < 0; if (!b && !d && !e) continue; if (b && d && e) { if (o.mat !== VOID) emit(cur, n, i, j, o.mat, low); return; }
        setPlane(f[k], f[k + 1], f[k + N], f[k + N + 1], up); split(cur, n);
        if (nc === 4 && Math.hypot(cut[2] - cut[0], cut[3] - cut[1]) > 1e-6) {
          const [u0, v0, u1, v1] = cut, mx = ox + (i + u0) * S, mz = oz + (j + v0) * S, gl = Math.hypot(plane[1], plane[2]) || 1;
          if (o.mat === VOID) { const mar = c.marF && c.marF[clamp(Math.round(j + v0), 0, N - 1) * N + clamp(Math.round(i + u0), 0, N - 1)] < 1.2, pool = !mar && mapq.waterAt(mx - plane[1] / gl * 0.4, mz - plane[2] / gl * 0.4); wall(i + u0, j + v0, i + u1, j + v1, -plane[1], -plane[2], KERB, mar ? -0.45 : pool ? POOLBED : SEABED - 1.4, mar ? M.WOOD : pool ? M.GRANITE : M.SEAWALL, false); }
          else if (o.mat === M.ROAD && !(c.roof && Math.abs(roofD(mx, mz)) < 0.5)) wall(i + u0, j + v0, i + u1, j + v1, -plane[1], -plane[2], KERB, -0.02, M.GRANITE, c.hill && low !== 1, low === 3 ? 1 : low);
        }
        if (o.mat !== VOID) emit(NEG, nn, i, j, o.mat, low);
        for (let q = 0; q < np * 2; q++) cur[q] = POS[q]; n = np;
      }
    };
    const TRI = [[0, 0, 1, 0, 0, 1], [1, 1, 0, 1, 1, 0]];
    const meshRow = (j) => { for (let i = 0; i < NC; i++) {
      if (cellCls[(J0 + j) * (W - 1) + I0 + i] !== MIXED) continue; const k = j * N + i, X = ox + i * S, Z = oz + j * S;
      for (let up = 0; up < 2; up++) {
        cur.set(TRI[up]);
        if (c.roof && Math.abs(cutD(X + S / 2, Z + S / 2)) < S * 1.5) {                                          // cut along the portal line first: roof above, road level in front
          setPlane(cutD(X, Z), cutD(X + S, Z), cutD(X, Z + S), cutD(X + S, Z + S), up); split(cur, 3); const P2 = POS.slice(0, np * 2), n1 = nn, n2 = np; let mx = 0, mz = 0; for (let q = 0; q < n2; q++) { mx += P2[q * 2] / n2; mz += P2[q * 2 + 1] / n2; }
          cur.set(NEG.subarray(0, n1 * 2)); run(n1, i, j, k, up, 3); cur.set(P2); run(n2, i, j, k, up, lowZone(X + mx * S, Z + mz * S) ? 1 : 2);
        } else run(3, i, j, k, up, c.roof && lowZone(X + S / 2, Z + S / 2) ? 1 : 0);
      }
    } };
    for (let j = 0; j < NC; j++) { if (c.hill || j % 3 === 0) yield; meshRow(j); }
    let nr = 0;
    // rectangles pick up every vertex a neighbour uses on their border, so there are no T-junction cracks
    const ring = [], ids = [], at = (a, b) => used[(J0 + b) * W + I0 + a];
    for (const [i, j, w, h, mat] of c.rects) {
      if (++nr % 60 === 0) yield; ring.length = 0;
      for (let a = 0; a < w; a++) if (!a || at(i + a, j)) ring.push(i + a, j); for (let b = 0; b < h; b++) if (!b || at(i + w, j + b)) ring.push(i + w, j + b);
      for (let a = w; a > 0; a--) if (a === w || at(i + a, j + h)) ring.push(i + a, j + h); for (let b = h; b > 0; b--) if (b === h || at(i, j + b)) ring.push(i, j + b);
      const n = ring.length / 2, low = c.roof && lowZone(ox + (i + w / 2) * S, oz + (j + h / 2) * S) ? 1 : 0;
      for (let q = 0; q < n; q++) ids[q] = vert(ring[q * 2], ring[q * 2 + 1], mat, low);
      if (n === 4) idx.push(ids[0], ids[2], ids[1], ids[0], ids[3], ids[2]); else { const m = vert(i + w / 2, j + h / 2, mat, low); for (let q = 0; q < n; q++) idx.push(m, ids[(q + 1) % n], ids[q]); }
    }
    slotBuf.push(slot); yield; return { cx, cz, x: ox + CHUNK / 2, z: oz + CHUNK / 2, hill: c.hill, positions: pos.slice(0, pn), normals: new Int8Array(nor), index: nv > 65535 ? new Uint32Array(idx) : new Uint16Array(idx) };
  }
  /** Boot pass: classify everything (fills the lattices that queries, textures and seams rely on) and build the coarse far mesh of every chunk.
   *  Far meshes know only land and water; the shader looks the surface up in the class texture. Two rows at a time, because neighbours mark shared vertices. */
  const records = [];
  function prepare() {
    let prev = []; const farList = (c) => ({ ...c, list: [c.list[0], { f: null, mat: M.FAR }] });
    for (let cz = 0; cz <= nz; cz++) {
      const row = []; if (cz < nz) for (let cx = 0; cx < nx; cx++) { const c = chunkFields(cx, cz); if (c) { classify(c); const f = farList(c); classify(f, farL, true); release(c, c.list[0].f); f.mine = [c.list[0].f]; row.push(f); } }
      for (const f of prev) records.push({ cx: f.cx, cz: f.cz, x: f.ox + CHUNK / 2, z: f.oz + CHUNK / 2, hill: f.hill, far: meshChunk(f, farL) }); for (const f of prev) release(f); prev = row;
    }
    return records;
  }
  /** Full-detail mesh of one chunk, on demand. */
  function* detailSteps(cx, cz) { let c = null; try { c = yield* fieldSteps(cx, cz); yield; classify(c); return yield* meshSteps(c); } finally { if (c) release(c); } }
  const detail = (cx, cz) => drain(detailSteps(cx, cz));
  /** Everything at once (tests). */
  function build() { if (!records.length) prepare(); chunks.length = 0; for (const r of records) chunks.push(detail(r.cx, r.cz)); return chunks; }

  /** Footpaths and the cycle path are narrower than the lattice can draw, so they are exact ribbons laid a hair above the ground: [{mat, pts:[[x,z,s]], hw}] cut where they meet roads or water. */
  function pathRibbons() {
    const out = [];
    for (const p of paths) {
      const hw = p.width / 2, mat = p.kind === 'cycle' ? M.CYCLE : M.PATH, P = p.pts, n = P.length; let run = null, s = 0; const flush = () => { if (run && run.pts.length > 1) out.push(run); run = null; };
      for (let i = 1; i < n; i++) {
        const [ax, az] = P[i - 1], [bx, bz] = P[i], l = Math.hypot(bx - ax, bz - az); if (l < 0.02) continue; const k = Math.max(1, Math.ceil(l / 1.5)), rx = -(bz - az) / l * hw, rz = (bx - ax) / l * hw;
        for (let q = i === 1 ? 0 : 1; q <= k; q++) { const x = ax + (bx - ax) * q / k, z = az + (bz - az) * q / k, ok = [0, 1, -1].every((e) => roadDist(x + rx * e, z + rz * e) > 0.2 && waterDist(x + rx * e, z + rz * e) > 0.35) && mapq.heightAt(x, z, 99) < 0.02; if (!ok) flush(); else { if (!run) run = { mat, hw, pts: [] }; run.pts.push([x, z, s + l * q / k]); } } s += l;
      }
      flush();
    }
    return out;
  }
  // ------------------------------------------------------------------ queries
  const lat = (buf, x, z) => {                                                                            // same triangle split as the mesh
    const u = (x - x0) / S, v = (z - z0) / S; if (!(u >= 0 && v >= 0 && u < W - 1 && v < H - 1)) return buf === voids ? -REACH : REACH;
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * W + i, f10 = buf[k + 1], f01 = buf[k + W];
    if (a + b <= 1) { const f = buf[k]; return (f + (f10 - f) * a + (f01 - f) * b) / Q; } const f = buf[k + W + 1]; return (f + (f01 - f) * (1 - a) + (f10 - f) * (1 - b)) / Q;
  };
  const roadDist = (x, z) => lat(road, x, z), waterDist = (x, z) => lat(voids, x, z);
  /** Height of the bare ground (no bridges, platforms, ramps). Over water: the bed. */
  function groundHeight(x, z, yHint) {
    if (x > tbox[0] && x < tbox[2] && z > tbox[1] && z < tbox[3]) {
      const t = tunnelT(x, z), c = Math.abs(tunnelC(x, z));
      if (c < ROOFW && t > -9 && t < TL + 9) { if (t < 0 || t > TL) return lat(road, x, z) > 0 ? KERB : 0; if (yHint !== undefined && yHint < 7) return c > 9 ? KERB : 0; }
    }
    if (lat(voids, x, z) < 0) return mapq.waterAt(x, z) ? POOLBED : SEABED;
    return topHeight(x, z) + (lat(road, x, z) > 0 || onMedian(x, z) ? KERB : 0);
  }
  return { x0, z0, W, H, Q, nx, nz, road, voids, ang, cls, aux, flat, chunks, records, prepare, detail, detailSteps, build, pathRibbons, roadDist, waterDist, groundHeight, topHeight, endInfo, trimmed, arms, medians, onMedian, lots, parking, fillets,
    angAt: (x, z) => { const i = Math.round((x - x0) / S), j = Math.round((z - z0) / S); return i < 0 || j < 0 || i >= W || j >= H ? 0 : ang[j * W + i] / 256 * Math.PI; },
    classAt: (x, z) => { const i = Math.round((x - x0) / S), j = Math.round((z - z0) / S); return i < 0 || j < 0 || i >= W || j >= H ? 255 : cls[j * W + i]; },
    tunnel: { t: tunnelT, c: tunnelC, len: TL, dx: tx, dz: tz, a: T.a, b: T.b, half: T.halfWidth, clearH: T.clearH, roofW: ROOFW } };
}
