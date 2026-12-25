// Spatial queries over MAP: land/sea, surfaces, roads, routing, terrain height. Pure JS (runs in node and the browser).
// Everything heavy is built once in createMapQuery(); afterwards all calls are allocation-light and O(1)-ish.

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const SIDEWALK = { primary: 4, secondary: 3.6, street: 3, service: 1.8, path: 0 };
const AREA_SURFACE = { park: 'grass', forest: 'forest', grass: 'grass', plaza: 'plaza', pitch: 'grass', residential: 'grass', commercial: 'plaza',
  port: 'plaza', school: 'plaza', construction: 'sand', sand: 'sand' };

function polyBounds(poly) {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const [x, z] of poly) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
  return { x0, x1, z0, z1 };
}
/** Edges of a long outline sorted into horizontal bands: a test then looks at a few edges instead of hundreds. Kept on the array itself, invisible to loops. */
function bandsOf(poly) {
  let z0 = Infinity, z1 = -Infinity; for (const p of poly) { if (p[1] < z0) z0 = p[1]; if (p[1] > z1) z1 = p[1]; } const n = Math.min(256, poly.length), h = (z1 - z0) / n || 1, lists = Array.from({ length: n }, () => []);
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if (a[1] === b[1]) continue; const k1 = Math.min(n - 1, Math.floor((Math.max(a[1], b[1]) - z0) / h)); for (let k = Math.max(0, Math.floor((Math.min(a[1], b[1]) - z0) / h)); k <= k1; k++) lists[k].push(a[0], a[1], b[0], b[1]); }
  const B = { z0, z1, h, n, len: poly.length, l: lists.map((l) => Float64Array.from(l)) }; Object.defineProperty(poly, '__bands', { value: B, enumerable: false, configurable: true }); return B;
}
function inPoly(poly, x, z) {
  let c = false;
  if (poly.length > 14) {
    let B = poly.__bands; if (!B || B.len !== poly.length) B = bandsOf(poly); if (z < B.z0 || z > B.z1) return false; const L = B.l[Math.min(B.n - 1, Math.floor((z - B.z0) / B.h))];
    for (let i = 0; i < L.length; i += 4) { const az = L[i + 1], bz = L[i + 3]; if ((az > z) !== (bz > z) && x < (L[i + 2] - L[i]) * (z - az) / (bz - az) + L[i]) c = !c; } return c;
  }
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
  }
  return c;
}
function polyArea(p) { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return Math.abs(s / 2); }

/** Uniform hash of items by bounding box. */
class Grid {
  constructor(size) { this.s = size; this.m = new Map(); }
  add(b, item) {
    const s = this.s;
    for (let i = Math.floor(b.x0 / s); i <= Math.floor(b.x1 / s); i++) for (let j = Math.floor(b.z0 / s); j <= Math.floor(b.z1 / s); j++) {
      const k = (i + 512) * 4096 + j + 512; const l = this.m.get(k); if (l) l.push(item); else this.m.set(k, [item]);
    }
  }
  at(x, z) { return this.m.get((Math.floor(x / this.s) + 512) * 4096 + Math.floor(z / this.s) + 512) || EMPTY; }
}
const EMPTY = [];

export function createMapQuery(MAP) {
  // ---------------------------------------------------------------- polygons
  const polyGrid = (list, polyOf = o => o.poly, pad = 0) => {
    const g = new Grid(32);
    for (const o of list) { const b = polyBounds(polyOf(o)); b.x0 -= pad; b.z0 -= pad; b.x1 += pad; b.z1 += pad; g.add(b, o); } return g;
  };
  const gBuild = polyGrid(MAP.buildings), gPier = polyGrid(MAP.piers), gWater = polyGrid(MAP.water);
  const areaSize = new Map(MAP.areas.map(a => [a, polyArea(a.poly)])), gArea = polyGrid(MAP.areas);
  const hit = (g, x, z) => { for (const o of g.at(x, z)) if (inPoly(o.poly, x, z)) return o; return null; };
  const buildingAt = (x, z) => hit(gBuild, x, z), pierAt = (x, z) => hit(gPier, x, z), waterAt = (x, z) => hit(gWater, x, z);
  function areaAt(x, z) {                     // smallest area wins (a pitch inside a park)
    let best = null, s = 1e12;
    for (const a of gArea.at(x, z)) {
      const v = areaSize.get(a); if (v >= s || !inPoly(a.poly, x, z)) continue;
      if (a.holes && a.holes.some(h => inPoly(h, x, z))) continue;
      best = a; s = v;
    }
    return best;
  }

  // ---------------------------------------------------------------- coast: exact point-in-land by z bands, exact distance by segment hash
  const rings = []; for (const l of MAP.land) { rings.push(l.outer); for (const h of l.holes) rings.push(h); }
  const lb = rings.map(polyBounds).reduce((a, b) => ({ x0: Math.min(a.x0, b.x0), x1: Math.max(a.x1, b.x1), z0: Math.min(a.z0, b.z0), z1: Math.max(a.z1, b.z1) }));
  const BAND = 8, bands = Array.from({ length: Math.ceil((lb.z1 - lb.z0) / BAND) + 1 }, () => []);
  const coastSegs = [], gCoast = new Grid(24), CLAMP = 60;
  const addRing = (r, land) => {
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [ax, az] = r[j], [bx, bz] = r[i], seg = { ax, az, bx, bz };
      if (land) for (let k = Math.floor((Math.min(az, bz) - lb.z0) / BAND); k <= Math.floor((Math.max(az, bz) - lb.z0) / BAND); k++) bands[k].push(seg);
      coastSegs.push(seg);
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 24));      // short pieces keep the hash tight
      for (let q = 0; q < n; q++) {
        const p = { ax: ax + (bx - ax) * q / n, az: az + (bz - az) * q / n, bx: ax + (bx - ax) * (q + 1) / n, bz: az + (bz - az) * (q + 1) / n };
        gCoast.add({ x0: Math.min(p.ax, p.bx), x1: Math.max(p.ax, p.bx), z0: Math.min(p.az, p.bz), z1: Math.max(p.az, p.bz) }, p);
      }
    }
  };
  for (const r of rings) addRing(r, true);
  for (const p of MAP.piers) addRing(p.poly, false);
  function onMainland(x, z) {
    if (!(x >= lb.x0 && x <= lb.x1 && z >= lb.z0 && z <= lb.z1)) return false;                   // also catches NaN
    let c = false;
    for (const s of bands[Math.floor((z - lb.z0) / BAND)]) if ((s.az > z) !== (s.bz > z) && x < (s.bx - s.ax) * (z - s.az) / (s.bz - s.az) + s.ax) c = !c;
    return c;
  }
  /** Walkable ground incl. piers and breakwater (inland pools still count as land; see surfaceAt). */
  const isLand = (x, z) => onMainland(x, z) || pierAt(x, z) !== null;
  const segD2 = (s, x, z) => {
    const dx = s.bx - s.ax, dz = s.bz - s.az, l = dx * dx + dz * dz, t = l ? clamp(((x - s.ax) * dx + (z - s.az) * dz) / l, 0, 1) : 0;
    const ex = s.ax + dx * t - x, ez = s.az + dz * t - z; return ex * ex + ez * ez;
  };
  function coastDist(x, z) {
    const land = isLand(x, z), i0 = Math.floor(x / 24), j0 = Math.floor(z / 24); let best = CLAMP * CLAMP;
    for (let ring = 0; ring <= 3; ring++) {
      const reach = ring === 0 ? 0 : Math.min(x - (i0 - ring + 1) * 24, (i0 + ring) * 24 - x, z - (j0 - ring + 1) * 24, (j0 + ring) * 24 - z);
      if (ring && reach > 0 && reach * reach > best) break;
      for (let i = i0 - ring; i <= i0 + ring; i++) for (let j = j0 - ring; j <= j0 + ring; j++) {
        if (Math.max(Math.abs(i - i0), Math.abs(j - j0)) !== ring) continue;
        const l = gCoast.m.get((i + 512) * 4096 + j + 512); if (!l) continue;
        for (const s of l) {
          const d = segD2(s, x, z); if (d >= best) continue;
          if (land && onSeam(s, x, z)) continue;
          best = d;
        }
      }
    }
    const d = Math.sqrt(best); return land ? d : -d;
  }
  // where a pier joins the quay the shared border is not a coast: both sides of the nearest point are walkable
  function onSeam(s, x, z) {
    const dx = s.bx - s.ax, dz = s.bz - s.az, l = dx * dx + dz * dz || 1, t = clamp(((x - s.ax) * dx + (z - s.az) * dz) / l, 0, 1), L = Math.sqrt(l);
    const px = s.ax + dx * t, pz = s.az + dz * t, nx = -dz / L, nz = dx / L;
    return isLand(px + nx * 1.2, pz + nz * 1.2) && isLand(px - nx * 1.2, pz - nz * 1.2);
  }

  // ---------------------------------------------------------------- roads
  const edges = MAP.edges, nodes = MAP.nodes, gRoad = new Grid(20), info = [];
  for (const e of edges) {
    const n = e.pts.length, cum = new Float64Array(n), tx = new Float64Array(n), tz = new Float64Array(n), cls = MAP.roads[e.road].cls;
    for (let i = 1; i < n; i++) cum[i] = cum[i - 1] + Math.hypot(e.pts[i][0] - e.pts[i - 1][0], e.pts[i][1] - e.pts[i - 1][1]);
    for (let i = 0; i < n; i++) {               // smoothed unit tangents at the vertices
      let x = 0, z = 0;
      if (i > 0) { const l = cum[i] - cum[i - 1] || 1; x += (e.pts[i][0] - e.pts[i - 1][0]) / l; z += (e.pts[i][1] - e.pts[i - 1][1]) / l; }
      if (i < n - 1) { const l = cum[i + 1] - cum[i] || 1; x += (e.pts[i + 1][0] - e.pts[i][0]) / l; z += (e.pts[i + 1][1] - e.pts[i][1]) / l; }
      const l = Math.hypot(x, z) || 1; tx[i] = x / l; tz[i] = z / l;
    }
    const f = { cum, tx, tz, len: cum[n - 1], cls, walk: SIDEWALK[cls] }; info[e.id] = f;
    for (let i = 1; i < n; i++) {
      const a = e.pts[i - 1], b = e.pts[i], s = { ax: a[0], az: a[1], bx: b[0], bz: b[1], e, i: i - 1 }, p = e.width / 2 + f.walk;
      gRoad.add({ x0: Math.min(a[0], b[0]) - p, x1: Math.max(a[0], b[0]) + p, z0: Math.min(a[1], b[1]) - p, z1: Math.max(a[1], b[1]) + p }, s);
    }
  }
  const E = e => typeof e === 'number' ? edges[e] : e;
  const underHill = (x, z, yHint) => yHint !== undefined && yHint < 7 && inTunnel(x, z);
  /** Road whose carriageway covers the point, or null. yHint picks tunnel (<7) or hill surface (default: hill). */
  function roadAt(x, z, yHint) {
    let best = null, bd = 1e9; const low = underHill(x, z, yHint), above = !low && inTunnel(x, z);
    for (const s of gRoad.at(x, z)) {
      if (above && s.e.tunnel || low && s.e.hill) continue;
      const d = Math.sqrt(segD2(s, x, z)) - s.e.width / 2; if (d < bd) { bd = d; best = s.e; }
    }
    return bd <= 0 ? best : null;
  }
  function kerbDist(x, z, yHint) {              // <0 on a carriageway, else distance to the nearest kerb minus sidewalk width <0 on a sidewalk
    let road = 1e9, walk = 1e9; const low = underHill(x, z, yHint), above = !low && inTunnel(x, z);
    for (const s of gRoad.at(x, z)) {
      if (above && s.e.tunnel || low && s.e.hill) continue;
      const d = Math.sqrt(segD2(s, x, z)) - s.e.width / 2; if (d < road) road = d; if (d - info[s.e.id].walk < walk) walk = d - info[s.e.id].walk;
    }
    return [road, walk];
  }
  function surfaceAt(x, z, yHint) {
    const land = onMainland(x, z), pier = pierAt(x, z);
    if (!land && !pier) return 'water';
    const [r, w] = kerbDist(x, z, yHint); if (r <= 0) return 'road';
    if (pier) return 'pier';
    if (waterAt(x, z)) return 'water';
    if (w <= 0) return 'sidewalk';
    const a = areaAt(x, z); return a ? AREA_SURFACE[a.kind] : 'plaza';
  }

  const ringCache = new Map();
  /** Nearest graph edge. filter(edge) optional. t = metres from edge.a, dirX/dirZ = unit direction a->b. */
  const nearCells = new Map(), HD = 10 * Math.SQRT2 + 0.01;
  /** Segments that can be the nearest one for some point of a 20 m cell, worked out on the first visit: a query then looks at a handful. */
  function candidates(i0, j0, ck) {
    const cx = i0 * 20 + 10, cz = j0 * 20 + 10, out = []; let d0 = 1e12;
    for (let ring = 0; ring < 120; ring++) {
      if (d0 < 1e12 && (ring - 1) * 20 > d0 + 2 * HD) break;
      for (let i = i0 - ring; i <= i0 + ring; i++) for (let j = j0 - ring; j <= j0 + ring; j += (i === i0 - ring || i === i0 + ring || ring === 0) ? 1 : 2 * ring) { const l = gRoad.m.get((i + 512) * 4096 + j + 512); if (l) for (const q of l) { const d = Math.sqrt(segD2(q, cx, cz)); if (d < d0) d0 = d; if (d <= d0 + 2 * HD && !out.includes(q)) out.push(q); } }
    }
    const list = out.filter((q) => Math.sqrt(segD2(q, cx, cz)) <= d0 + 2 * HD); nearCells.set(ck, list); return list;
  }
  function nearestEdge(x, z, filter) {
    if (!filter && x > -4000 && x < 4000 && z > -4000 && z < 4000) {
      const i = Math.floor(x / 20), j = Math.floor(z / 20), ck = (i + 512) * 4096 + j + 512, L = nearCells.get(ck) || candidates(i, j, ck); let best = 1e12, bs = null; for (let k = 0; k < L.length; k++) { const d = segD2(L[k], x, z); if (d < best) { best = d; bs = L[k]; } } return bs ? edgePoint(bs, x, z, best) : null;
    }
    let best = 1e12, bs = null, first = -1; const i0 = Math.floor(x / 20), j0 = Math.floor(z / 20);
    const ck = (i0 + 512) * 4096 + j0 + 512, r0 = filter ? 0 : ringCache.get(ck) || 0;       // skip rings known to be empty (open sea)
    for (let ring = r0; ring < 120; ring++) {
      if (bs && (ring - 1) * 20 > Math.sqrt(best)) break;
      for (let i = i0 - ring; i <= i0 + ring; i++) for (let j = j0 - ring; j <= j0 + ring; j += (i === i0 - ring || i === i0 + ring || ring === 0) ? 1 : 2 * ring) {
        const l = gRoad.m.get((i + 512) * 4096 + j + 512); if (!l) continue;
        for (const s of l) { const d = segD2(s, x, z); if (d < best && (!filter || filter(s.e))) { best = d; bs = s; } }
      }
      if (bs && first < 0) first = ring;
    }
    if (!filter && first > 0 && !r0) ringCache.set(ck, first);
    return bs ? edgePoint(bs, x, z, best) : null;
  }
  function edgePoint(bs, x, z, best) {
    const dx = bs.bx - bs.ax, dz = bs.bz - bs.az, l = Math.hypot(dx, dz) || 1, t = clamp(((x - bs.ax) * dx + (z - bs.az) * dz) / (l * l), 0, 1);
    return { edge: bs.e, t: info[bs.e.id].cum[bs.i] + t * l, x: bs.ax + dx * t, z: bs.az + dz * t, dist: Math.sqrt(best), dirX: dx / l, dirZ: dz / l };
  }
  const nearestRoadPoint = (x, z) => { const n = nearestEdge(x, z); return n && { x: n.x, z: n.z, yaw: Math.atan2(n.dirX, n.dirZ), edge: n.edge, t: n.t, dist: n.dist }; };

  /** Centreline sample at s metres from edge.a; tangent is interpolated so headings never jump. */
  function sampleEdge(edge, s, out = {}) {
    const e = E(edge), f = info[e.id], c = f.cum; s = clamp(s, 0, f.len);
    let lo = 0, hi = c.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] <= s) lo = m; else hi = m; }
    const u = (s - c[lo]) / (c[hi] - c[lo] || 1), a = e.pts[lo], b = e.pts[hi]; let x = f.tx[lo] + (f.tx[hi] - f.tx[lo]) * u, z = f.tz[lo] + (f.tz[hi] - f.tz[lo]) * u; const l = Math.hypot(x, z) || 1;
    out.x = a[0] + (b[0] - a[0]) * u; out.z = a[1] + (b[1] - a[1]) * u; out.dirX = x / l; out.dirZ = z / l; return out;
  }
  const laneCount = (edge, dir) => { const e = E(edge); return dir > 0 ? e.lanesF : e.lanesB; };
  /** Offset of a lane centre to the right of the centreline (in travel direction). Lane 0 is next to the centre line. */
  function laneOffset(edge, dir, lane) {
    const e = E(edge), n = laneCount(e, dir), edgeGap = 0.35;
    if (!e.lanesF || !e.lanesB) { const w = (e.width - 2 * edgeGap) / n; return -e.width / 2 + edgeGap + (clamp(lane, 0, n - 1) + 0.5) * w; }
    const m = (e.median || 0) / 2, w = (e.width / 2 - edgeGap - m) / n; return m + (clamp(lane, 0, n - 1) + 0.5) * w;
  }
  const tmp = {};
  /** Pose in a lane, s metres after the start of travel. dir +1: a->b, -1: b->a. Right-hand traffic. */
  function lanePose(edge, dir, lane, s, out = {}) {
    const e = E(edge), p = sampleEdge(e, dir > 0 ? s : info[e.id].len - s, tmp), o = laneOffset(e, dir, lane), dx = p.dirX * dir, dz = p.dirZ * dir;
    out.x = p.x - dz * o; out.z = p.z + dx * o; out.yaw = Math.atan2(dx, dz); return out;
  }

  // ---------------------------------------------------------------- routing (A* on travel time, one-way aware)
  const adj = nodes.map(() => []);
  for (const e of edges) { if (e.lanesF) adj[e.a].push({ to: e.b, e, dir: 1 }); if (e.lanesB) adj[e.b].push({ to: e.a, e, dir: -1 }); }
  const VMAX = Math.max(...edges.map(e => e.speed)), cost = (e, len) => len / Math.min(e.speed, 14);
  const vis = new Int32Array(nodes.length), gs = new Float64Array(nodes.length), from = new Array(nodes.length); let stamp = 0;
  function subPts(e, s0, s1) {                  // polyline between two arc positions, in travel order
    const c = info[e.id].cum, p = sampleEdge(e, s0, {}), q = sampleEdge(e, s1, {}), mid = [];
    for (let i = 0; i < c.length; i++) if (c[i] > Math.min(s0, s1) + .01 && c[i] < Math.max(s0, s1) - .01) mid.push(e.pts[i]);
    if (s1 < s0) mid.reverse(); return [[p.x, p.z], ...mid, [q.x, q.z]];
  }
  /** {pts, legs:[{edge,dir,from,to}], len} along road centrelines, or null. */
  function routeInfo(x0, z0, x1, z1) {
    const A = nearestEdge(x0, z0), B = nearestEdge(x1, z1); if (!A || !B) return null;
    const ea = A.edge, eb = B.edge, la = info[ea.id].len, lb2 = info[eb.id].len;
    const legs = []; let direct = Infinity;
    if (ea === eb && (B.t >= A.t ? ea.lanesF : ea.lanesB)) direct = cost(ea, Math.abs(B.t - A.t));
    stamp++; const heap = [], push = (f, n) => { let i = heap.length; heap.push([f, n]); while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= heap[i][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return t; };
    const h = n => Math.hypot(nodes[n].x - B.x, nodes[n].z - B.z) / Math.min(VMAX, 14);
    const relax = (n, g, f) => { if (vis[n] !== stamp || g < gs[n]) { vis[n] = stamp; gs[n] = g; from[n] = f; push(g + h(n), n); } };
    if (ea.lanesF) relax(ea.b, cost(ea, la - A.t), { prev: -1, dir: 1 });
    if (ea.lanesB) relax(ea.a, cost(ea, A.t), { prev: -1, dir: -1 });
    let goal = -1, gd = 1, gbest = direct;
    while (heap.length) {
      const [f, n] = pop(); if (f >= gbest) break; if (f > gs[n] + h(n) + 1e-9) continue;
      if (n === eb.a && eb.lanesF && gs[n] + cost(eb, B.t) < gbest) { gbest = gs[n] + cost(eb, B.t); goal = n; gd = 1; }
      if (n === eb.b && eb.lanesB && gs[n] + cost(eb, lb2 - B.t) < gbest) { gbest = gs[n] + cost(eb, lb2 - B.t); goal = n; gd = -1; }
      for (const a of adj[n]) relax(a.to, gs[n] + cost(a.e, info[a.e.id].len) + 0.8, { prev: n, dir: a.dir, e: a.e });
    }
    if (goal < 0) { if (direct === Infinity) return null; legs.push({ edge: ea, dir: B.t >= A.t ? 1 : -1, from: A.t, to: B.t }); }
    else {
      legs.push({ edge: eb, dir: gd, from: gd > 0 ? 0 : lb2, to: B.t });
      let n = goal; for (;;) { const f = from[n]; if (f.prev < 0) { legs.push({ edge: ea, dir: f.dir, from: A.t, to: f.dir > 0 ? la : 0 }); break; } const l = info[f.e.id].len; legs.push({ edge: f.e, dir: f.dir, from: f.dir > 0 ? 0 : l, to: f.dir > 0 ? l : 0 }); n = f.prev; }
      legs.reverse();
    }
    const pts = []; let len = 0;
    for (const l of legs) { len += Math.abs(l.to - l.from); for (const p of subPts(l.edge, l.from, l.to)) { const q = pts[pts.length - 1]; if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > .05) pts.push([p[0], p[1]]); } }
    return { pts, legs, len };
  }
  const route = (x0, z0, x1, z1) => { const r = routeInfo(x0, z0, x1, z1); return r ? r.pts : []; };

  // ---------------------------------------------------------------- terrain
  const H = MAP.hill, T = MAP.tunnel, tdx0 = T.b[0] - T.a[0], tdz0 = T.b[1] - T.a[1], TL = Math.hypot(tdx0, tdz0), tdx = tdx0 / TL, tdz = tdz0 / TL;
  const hb = polyBounds(H.poly);
  /** Inside the tunnel tube seen from above (a little longer than the tube so the portals never catch a car). */
  function inTunnel(x, z) {
    const px = x - T.a[0], pz = z - T.a[1], t = px * tdx + pz * tdz; if (t < -5 || t > TL + 5) return false;
    return Math.abs(px * tdz - pz * tdx) <= T.halfWidth;
  }
  const hr = H.road, hseg = []; for (let i = 1; i < hr.length; i++) hseg.push({ ax: hr[i - 1][0], az: hr[i - 1][1], bx: hr[i][0], bz: hr[i][1], h0: hr[i - 1][2], h1: hr[i][2] });
  const gHill = new Grid(16); for (const s of hseg) gHill.add({ x0: Math.min(s.ax, s.bx) - 18, x1: Math.max(s.ax, s.bx) + 18, z0: Math.min(s.az, s.bz) - 18, z1: Math.max(s.az, s.bz) + 18 }, s);
  function hillRoad(x, z) {                     // nearest point of the hill road: {d, h}
    let best = 18 * 18, h = 0, ok = false;
    for (const s of gHill.at(x, z)) {
      const dx = s.bx - s.ax, dz = s.bz - s.az, l = dx * dx + dz * dz || 1, t = clamp(((x - s.ax) * dx + (z - s.az) * dz) / l, 0, 1), ex = s.ax + dx * t - x, ez = s.az + dz * t - z, d = ex * ex + ez * ez;
      if (d < best) { best = d; h = s.h0 + (s.h1 - s.h0) * t; ok = true; }
    }
    let d = Math.sqrt(best); const ld = Math.max(0, Math.hypot(x - H.loop[0], z - H.loop[1]) - H.loop[2]);
    if (ld < d) { const w = smooth(0, 12, d); h = ok ? h + (H.top - h) * w : H.top; d = ld; ok = true; }
    return ok ? { d, h } : null;
  }
  /** Height of the 观海路 carriageway (flat across its width) or null when the point is not on it. */
  function hillRoadHeight(x, z) { const r = hillRoad(x, z); return r && r.d <= H.roadWidth / 2 + 0.3 ? r.h : null; }

  const polyDist = (poly, x, z) => { let b = 1e12; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const d = segD2({ ax: poly[j][0], az: poly[j][1], bx: poly[i][0], bz: poly[i][1] }, x, z); if (d < b) b = d; } return Math.sqrt(b); };
  const SLOPE = 0.95, CELL = 2, mw = Math.ceil((hb.x1 - hb.x0) / CELL) + 3, mh = Math.ceil((hb.z1 - hb.z0) / CELL) + 3, mx = hb.x0 - CELL, mz = hb.z0 - CELL, mound = new Float32Array(mw * mh);
  for (let j = 0; j < mh; j++) for (let i = 0; i < mw; i++) {
    const x = mx + i * CELL, z = mz + j * CELL; if (!inPoly(H.poly, x, z)) continue;
    const d = polyDist(H.poly, x, z); let h = H.peak * (1 - Math.pow(1 - clamp(d / 46, 0, 1), 1.9)) * smooth(0, 7, d);
    const ld = Math.hypot(x - H.lookout[0], z - H.lookout[1]); h += (H.top - h) * (1 - smooth(H.lookout[2], H.lookout[2] + 14, ld)) * smooth(0, 10, d);   // flat terrace under the lookout
    { const va = Math.atan2(x - H.lookout[0], z - H.lookout[1]), w = smooth(0.85, 1.15, va) * (1 - smooth(2.6, 2.95, va)) * smooth(H.lookout[2] - 2, H.lookout[2] + 3, ld), v = H.top - 0.3 - 0.13 * Math.max(0, ld - H.lookout[2]); if (w > 0 && h > v) h += (Math.max(v, 0) - h) * w; }   // the brow is cut back towards the bay and 海上世界, otherwise there is no view
    const px = x - T.a[0], pz = z - T.a[1], t = px * tdx + pz * tdz, c = Math.abs(px * tdz - pz * tdx) - T.halfWidth;                          // enough cover on the tunnel roof
    if (t > -1 && t < TL + 1) h = Math.max(h, 8.5 * (1 - smooth(1, 11, c)));
    let cap = H.top + SLOPE * Math.max(0, Math.hypot(x - H.loop[0], z - H.loop[1]) - H.loop[2] - 5);                                          // cuttings are never steeper than SLOPE
    for (const s of hseg) { const c2 = (s.h0 + s.h1) / 2 + SLOPE * (Math.sqrt(segD2(s, x, z)) - 5); if (c2 < cap) cap = c2; }
    h = Math.min(h, Math.max(cap, 0));
    const r = hillRoad(x, z); if (r) h = r.h + (h - r.h) * smooth(H.roadWidth / 2 + 1.5, 16, r.d) ;
    mound[j * mw + i] = h;
  }
  const lerpGrid = (g, w, h, x0, z0, c, x, z) => {
    const u = (x - x0) / c, v = (z - z0) / c, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= w - 1 || j >= h - 1) return 0;
    const a = u - i, b = v - j, k = j * w + i; return (g[k] * (1 - a) + g[k + 1] * a) * (1 - b) + (g[k + w] * (1 - a) + g[k + w + 1] * a) * b;
  };
  // forest hills in the NW: rise with the distance to anything flat (roads, buildings, forest border)
  const FC = 4, forests = MAP.areas.filter(a => a.kind === 'forest' && a.name !== '微波山' && !inPoly(a.poly, H.lookout[0], H.lookout[1]) && a.poly.some(p => p[0] < -300 && p[1] < 0));
  const fb = { x0: MAP.bounds.minX - 60, x1: -200, z0: MAP.bounds.minZ - 60, z1: -560 }, fw = Math.ceil((fb.x1 - fb.x0) / FC) + 1, fh = Math.ceil((fb.z1 - fb.z0) / FC) + 1, fd = new Float32Array(fw * fh).fill(0);
  const fbs = forests.map(a => ({ a, b: polyBounds(a.poly) }));
  for (let j = 0; j < fh; j++) {
    const z = fb.z0 + j * FC;
    for (const { a, b } of fbs) {
      if (z < b.z0 || z > b.z1) continue; const xs = [];
      for (const poly of [a.poly, ...(a.holes || [])]) for (let i = 0, k = poly.length - 1; i < poly.length; k = i++) { const p = poly[i], q = poly[k]; if ((p[1] > z) !== (q[1] > z)) xs.push((q[0] - p[0]) * (z - p[1]) / (q[1] - p[1]) + p[0]); }
      xs.sort((m, n) => m - n); for (let q = 0; q + 1 < xs.length; q += 2) for (let i = Math.max(0, Math.ceil((xs[q] - fb.x0) / FC)); i <= Math.min(fw - 1, Math.floor((xs[q + 1] - fb.x0) / FC)); i++) fd[j * fw + i] = 1e4;
    }
  }
  const stampFlat = (x0, z0, x1, z1, test) => { for (let j = Math.max(0, Math.floor((z0 - fb.z0) / FC)); j <= Math.min(fh - 1, Math.ceil((z1 - fb.z0) / FC)); j++) for (let i = Math.max(0, Math.floor((x0 - fb.x0) / FC)); i <= Math.min(fw - 1, Math.ceil((x1 - fb.x0) / FC)); i++) if (fd[j * fw + i] && test(fb.x0 + i * FC, fb.z0 + j * FC)) fd[j * fw + i] = 0; };
  for (const e of edges) { const p = e.width / 2 + 7; for (let i = 1; i < e.pts.length; i++) { const s = { ax: e.pts[i - 1][0], az: e.pts[i - 1][1], bx: e.pts[i][0], bz: e.pts[i][1] }; if (Math.min(s.ax, s.bx) > fb.x1 + p || Math.min(s.az, s.bz) > fb.z1 + p) continue; stampFlat(Math.min(s.ax, s.bx) - p, Math.min(s.az, s.bz) - p, Math.max(s.ax, s.bx) + p, Math.max(s.az, s.bz) + p, (x, z) => segD2(s, x, z) < p * p); } }
  for (const b of MAP.buildings) { const q = polyBounds(b.poly); if (q.x0 < fb.x1 && q.z0 < fb.z1) stampFlat(q.x0 - 6, q.z0 - 6, q.x1 + 6, q.z1 + 6, () => true); }
  const D2 = Math.SQRT2;                        // chamfer distance, two passes
  for (let j = 0; j < fh; j++) for (let i = 0; i < fw; i++) { const k = j * fw + i; if (!fd[k]) continue; let v = fd[k]; if (i) v = Math.min(v, fd[k - 1] + 1); if (j) { v = Math.min(v, fd[k - fw] + 1); if (i) v = Math.min(v, fd[k - fw - 1] + D2); if (i < fw - 1) v = Math.min(v, fd[k - fw + 1] + D2); } fd[k] = v; }
  for (let j = fh - 1; j >= 0; j--) for (let i = fw - 1; i >= 0; i--) { const k = j * fw + i; if (!fd[k]) continue; let v = fd[k]; if (i < fw - 1) v = Math.min(v, fd[k + 1] + 1); if (j < fh - 1) { v = Math.min(v, fd[k + fw] + 1); if (i) v = Math.min(v, fd[k + fw - 1] + D2); if (i < fw - 1) v = Math.min(v, fd[k + fw + 1] + D2); } fd[k] = v; }
  for (let k = 0; k < fd.length; k++) fd[k] = 25 * smooth(0, 78, Math.min(fd[k], 100) * FC);

  /** Ground height. On 微波山 the hill surface, unless yHint < 7 inside the tunnel tube (then the tunnel floor, 0). */
  function heightAt(x, z, yHint) {
    if (x > hb.x0 - 4 && x < hb.x1 + 4 && z > hb.z0 - 4 && z < hb.z1 + 4) {
      if (underHill(x, z, yHint)) return 0;
      const r = hillRoad(x, z), g = lerpGrid(mound, mw, mh, mx, mz, CELL, x, z), w = H.roadWidth / 2;
      if (r && r.d < w + 1.5) return r.d <= w + .3 ? r.h : r.h + (g - r.h) * (r.d - w - .3) / 1.2;
      return g;
    }
    if (x < fb.x1 && z < fb.z1) return lerpGrid(fd, fw, fh, fb.x0, fb.z0, FC, x, z);
    return 0;
  }
  function normalAt(x, z, yHint, out = {}) {
    const e = 0.6, a = (heightAt(x - e, z, yHint) - heightAt(x + e, z, yHint)) / (2 * e), b = (heightAt(x, z - e, yHint) - heightAt(x, z + e, yHint)) / (2 * e), l = 1 / Math.hypot(a, 1, b);
    out.x = a * l; out.y = l; out.z = b * l; return out;
  }

  // ---------------------------------------------------------------- pedestrians
  const isWalkable = (x, z) => isLand(x, z) && !waterAt(x, z) && !buildingAt(x, z) && !roadAt(x, z);
  function sidewalkOf(ed, t, side, out = {}) {  // point on the pavement beside an edge, side +1 = right of a->b
    const p = sampleEdge(ed, t, tmp), o = side * (ed.width / 2 + Math.max(1.1, info[ed.id].walk / 2)); out.x = p.x - p.dirZ * o; out.z = p.z + p.dirX * o; out.yaw = Math.atan2(p.dirX * side, p.dirZ * side); out.edge = ed; return out;
  }
  /** Random pavement point within r of (nearX, nearZ); falls back to the closest walkable spot. rng() -> 0..1 */
  function randomSidewalkPoint(rng, nearX, nearZ, r) {
    for (let k = 0; k < 40; k++) {
      const a = rng() * Math.PI * 2, d = Math.sqrt(rng()) * r, n = nearestEdge(nearX + Math.cos(a) * d, nearZ + Math.sin(a) * d, e => !e.tunnel); if (!n) continue;
      const side = rng() < .5 ? 1 : -1, p = sidewalkOf(n.edge, n.t, side); if (Math.hypot(p.x - nearX, p.z - nearZ) <= r && isWalkable(p.x, p.z)) return p;
    }
    for (let d = 0; d < r + 200; d += 2) for (let a = 0; a < 6.28; a += 2 / Math.max(2, d)) { const x = nearX + Math.cos(a) * d, z = nearZ + Math.sin(a) * d; if (isWalkable(x, z)) return { x, z, yaw: a, edge: null }; }
    return { x: nearX, z: nearZ, yaw: 0, edge: null };
  }

  const nodeEdges = nodes.map(n => edges.filter(e => e.a === n.id || e.b === n.id));
  return { isLand, isMainland: onMainland, coastDist, surfaceAt, roadAt, nearestEdge, nearestRoadPoint, sampleEdge, lanePose, laneOffset, laneCount, route, routeInfo, randomSidewalkPoint, sidewalkOf,
    heightAt, normalAt, hillRoadHeight, inTunnel, buildingAt, pierAt, waterAt, areaAt, isWalkable, outEdges: n => adj[n], nodeEdges: n => nodeEdges[n], edgeLength: e => info[E(e).id].len };
}
