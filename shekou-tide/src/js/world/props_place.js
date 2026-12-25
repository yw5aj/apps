// Where everything stands. Pure data (no three.js) so the layout can be tested in node.
// Works on a 1 m raster of the town: roads, buildings, water, paths and what has already been placed.
import { makeRng } from '../core/util.js';
import { KINDS } from './props_kinds.js';

export const ROAD = 1, BUILD = 2, WET = 4, TAKEN = 8, KEEP = 16, PATH = 64;                       // KEEP = ramp run-ups: nothing solid there
const TAU = Math.PI * 2;
const FOOD = [[-262, -640, 60], [-255, -580, 45], [-200, -900, 40], [-46, -936, 60], [26, -797, 40], [-385, 620, 45], [-172, 372, 30], [-300, 660, 40], [-470, 120, 40]];
const TREES = {                                                                                   // species rhythm per road
  太子路: ['banyan'], 南海大道: ['banyan', 'camphor'], 港湾大道: ['banyan', 'camphor', 'camphor'], 望海路: ['royal', 'royal', 'coconut'], 太子湾大道: ['flame', 'camphor'], 邮轮大道: ['royal', 'flame'],
  明华路: ['flame', 'camphor'], 海滨街: ['coconut'], 女娲路: ['flame'], 商海路: ['camphor'], 汇海路: ['flame', 'camphor'], 工业二路: ['banyan', 'camphor'], 工业一路: ['banyan'], 海昌街: ['royal'], 海运路: ['coconut', 'royal'], 沁海路: ['coconut'],
};
/** Stop names that are company or estate names get neutral local ones. */
export const STOP_NAMES = { 中集集团总部: '龟山路口', 太子湾瑞玺: '太子湾西', 太子湾花园城: '港湾花园', 新时代广场: '太子路中' };
const VILLA = /半山|鲸山|听松|云顶|山海|观云|山岚|球场|观澜|育才/;

/** avoid = {circles:[{x,z,r}], polys:[[[x,z]..]..]}: shop fronts, terraces, cranes, containers... built by other modules. */
export function createLayout(MAP, mapq, { seed = 7, foliage = 1, avoid = {} } = {}) {
  const rng = makeRng(seed), B = MAP.bounds, X0 = Math.floor(B.minX) - 4, Z0 = Math.floor(B.minZ) - 4, W = Math.ceil(B.maxX) + 4 - X0, H = Math.ceil(B.maxZ) + 4 - Z0, R = new Uint8Array(W * H).fill(WET);
  // ---------------------------------------------------------------- raster
  const fillPoly = (poly, set, clear = 0, grow = 0) => {
    let z0 = 1e9, z1 = -1e9; for (const p of poly) { z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); } const xs = [];
    for (let j = Math.max(0, Math.floor(z0 - Z0)); j <= Math.min(H - 1, Math.ceil(z1 - Z0)); j++) {
      const z = j + Z0 + 0.5; xs.length = 0;
      for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) { const p = poly[a], q = poly[b]; if ((p[1] > z) !== (q[1] > z)) xs.push((q[0] - p[0]) * (z - p[1]) / (q[1] - p[1]) + p[0]); }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let i = Math.max(0, Math.round(xs[k] - grow - X0)), e = Math.min(W, Math.round(xs[k + 1] + grow - X0)); i < e; i++) R[j * W + i] = (R[j * W + i] | set) & ~clear;
    }
  };
  const line = (pts, half, bit) => {
    for (let k = 1; k < pts.length; k++) {
      const [ax, az] = pts[k - 1], [bx, bz] = pts[k], dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1;
      for (let j = Math.max(0, Math.floor(Math.min(az, bz) - half - Z0)); j <= Math.min(H - 1, Math.ceil(Math.max(az, bz) + half - Z0)); j++)
        for (let i = Math.max(0, Math.floor(Math.min(ax, bx) - half - X0)); i <= Math.min(W - 1, Math.ceil(Math.max(ax, bx) + half - X0)); i++) {
          const x = i + X0 + 0.5, z = j + Z0 + 0.5, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l));
          if ((x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2 <= half * half) R[j * W + i] |= bit;
        }
    }
  };
  for (const l of MAP.land) { fillPoly(l.outer, 0, WET); for (const h of l.holes) fillPoly(h, WET); } for (const p of MAP.piers) fillPoly(p.poly, 0, WET);
  for (const w of MAP.water) fillPoly(w.poly, WET, 0, 1); for (const b of MAP.buildings) if (b.kind !== 'canopy') fillPoly(b.poly, BUILD, 0, 0.5);
  for (const e of MAP.edges) if (!e.tunnel) line(e.pts, e.width / 2 + 0.2, ROAD); for (const r of MAP.roads) if (!r.tunnel) line(r.pts, r.width / 2 + 0.2, ROAD); for (const p of MAP.paths) line(p.pts, p.width / 2, PATH);
  const cell = (x, z) => { const i = Math.floor(x - X0), j = Math.floor(z - Z0); return i < 0 || j < 0 || i >= W || j >= H ? WET : R[j * W + i]; };
  /** Visit the raster cells whose square touches the disc; stops when fn returns true. */
  const disc = (x, z, r, fn) => {
    for (let j = Math.max(0, Math.floor(z - r - Z0)); j <= Math.min(H - 1, Math.floor(z + r - Z0)); j++) for (let i = Math.max(0, Math.floor(x - r - X0)); i <= Math.min(W - 1, Math.floor(x + r - X0)); i++) {
      const dx = Math.max(0, Math.abs(i + X0 + 0.5 - x) - 0.5), dz = Math.max(0, Math.abs(j + Z0 + 0.5 - z) - 0.5); if (dx * dx + dz * dz <= r * r && fn(j * W + i)) return true;
    }
    return false;
  };
  const touches = (x, z, r, bits) => x - r < X0 || z - r < Z0 || x + r >= X0 + W || z + r >= Z0 + H || disc(x, z, r, (k) => (R[k] & bits) !== 0);
  const mark = (x, z, r, bit = TAKEN) => { disc(x, z, r, (k) => { R[k] |= bit; return false; }); };
  const circles = avoid.circles || []; for (const p of avoid.polys || []) fillPoly(p, BUILD, 0, 0.6); for (const c of circles) mark(c.x, c.z, c.r, TAKEN | KEEP);
  /** A crown must not hang in front of a story shop front. */
  const shades = (kind, x, z) => { const m = kind === 'banyan' ? 5 : 2.6; return circles.some((c) => (c.x - x) ** 2 + (c.z - z) ** 2 < (c.r + m) ** 2); };
  /** Exact distance to the nearest kerb is what matters beside a road; the raster is only good to a metre. */
  const offRoad = (x, z, r) => !mapq.roadAt(x, z) && !mapq.roadAt(x + r, z) && !mapq.roadAt(x - r, z) && !mapq.roadAt(x, z + r) && !mapq.roadAt(x, z - r);

  // ---------------------------------------------------------------- output
  const items = [], plates = [], ramps = [], caps = [], photoSpots = [], gates = [], signals = [], warnings = [];
  const groundY = (x, z, walk) => { const h = mapq.heightAt(x, z); return h > 0.02 ? h : walk ? 0.15 : 0; };
  const onWalk = (x, z) => mapq.surfaceAt(x, z) === 'sidewalk';
  /** Put one item down; returns it, or null when the spot is not free. kerb:true = roadside strip, checked exactly instead of by raster. */
  function put(kind, x, z, yaw = 0, o = {}) {
    const K = KINDS[kind]; if (!K) throw new Error('unknown prop ' + kind); const r = o.r ?? K.foot ?? 0.4;
    if (!o.force) {
      if (touches(x, z, Math.max(0.05, o.kerb ? r * 0.5 : r), (o.kerb ? 0 : ROAD) | BUILD | WET | (o.over ? 0 : TAKEN) | (K.soft ? 0 : KEEP))) return null;
      if (o.kerb && !offRoad(x, z, Math.min(r, 0.45))) return null; if (mapq.inTunnel(x, z) || (K.tree && circles.length && shades(kind, x, z))) return null; const b = mapq.buildingAt(x, z); if (b && b.kind !== 'canopy') return null;
    }
    const it = { kind, x, z, y: o.y ?? groundY(x, z, o.kerb || (o.walk ?? onWalk(x, z))), yaw, s: o.s ?? 1, tint: o.tint ?? null, zone: o.zone || null, row: o.row || 0, data: o.data || null };
    items.push(it); if (!o.nomark) mark(x, z, o.kerb ? r * 0.6 : r); return it;
  }
  const yawTo = (dx, dz) => Math.atan2(dx, dz);
  const facing = (x, z) => { const q = mapq.nearestEdge(x, z); return yawTo(q.x - x, q.z - z); };
  const along = (x, z) => { const q = mapq.nearestEdge(x, z); return yawTo(q.dirX, q.dirZ); };
  const scatter = (x, z, r, n, fn, tries = 24) => { let c = 0; for (let k = 0; k < n * tries && c < n; k++) { const a = rng() * TAU, d = Math.sqrt(rng()) * r; if (fn(x + Math.cos(a) * d, z + Math.sin(a) * d)) c++; } return c; };

  // ---------------------------------------------------------------- ramps first: they need long clear corridors
  const clearRun = (x, z, dx, dz, len, half, bits) => { for (let s = 0; s <= len; s += 2) if (touches(x + dx * s, z + dz * s, half, bits)) return s; return len + 1; };
  (function placeRamps() {
    const cand = [], r2 = makeRng(4242), len = 9;
    for (let n = 0; n < 5200; n++) {
      const x = r2.range(B.minX + 40, B.maxX - 40), z = r2.range(B.minZ + 40, B.maxZ - 40); if (touches(x, z, 5, ROAD | BUILD | WET | TAKEN) || mapq.heightAt(x, z) > 0.05) continue;
      const surf = mapq.surfaceAt(x, z); if (surf === 'forest' || surf === 'sidewalk') continue;
      for (let k = 0; k < 3; k++) {
        const yaw = r2() * TAU, dx = Math.sin(yaw), dz = Math.cos(yaw); if ([-5, -2.5, 0, 2.5, 5].some((f) => [-2.6, 2.6].some((l) => { const q = mapq.surfaceAt(x + dx * f + dz * l, z + dz * f - dx * l); return q === 'sidewalk' || q === 'road' || q === 'water'; }))) continue;
        const run = clearRun(x - dx * 5, z - dz * 5, -dx, -dz, 80, 2.6, BUILD | WET | TAKEN); if (run < 42 || clearRun(x, z, dx, dz, 32, 2.4, BUILD) < 32) continue;
        const land = clearRun(x + dx * 30, z + dz * 30, dx, dz, 45, 3, BUILD | WET | TAKEN); if (land < 34) continue;
        let gap = 0, flat = true, kerb = 0, last = 0; for (let s = 6; s < 30; s += 2) if (cell(x + dx * s, z + dz * s) & (WET | ROAD)) gap++;
        for (let s = -40; s < 60; s += 10) if (mapq.heightAt(x + dx * s, z + dz * s) > 0.05) flat = false; for (let s = -44; flat && s <= 60; s += 2) if (mapq.buildingAt(x + dx * s, z + dz * s)) flat = false; if (!flat) continue;
        for (let s = 6; s < run; s += 2) { const c = cell(x - dx * s, z - dz * s) & ROAD; if (c !== last) { kerb++; last = c; } }
        cand.push({ x, z, yaw, gap, score: Math.min(run, 80) * 0.6 + Math.min(land, 45) * 0.4 + gap * 5 - kerb * 2 });
      }
    }
    cand.sort((a, b) => b.score - a.score);
    for (const min of [320, 260, 200, 140, 80]) for (const c of cand) {
      if (ramps.length >= 10) break; if (!ramps.every((r) => Math.hypot(r.x - c.x, r.z - c.z) > min)) continue;
      ramps.push({ id: ramps.length, name: '', x: +c.x.toFixed(1), z: +c.z.toFixed(1), yaw: +c.yaw.toFixed(3), w: 4.4, len, h: c.gap > 2 ? 2.1 : 1.8 });
    }
    for (const r of ramps) {
      const p = MAP.pois.reduce((a, b) => (Math.hypot(b.x - r.x, b.z - r.z) < Math.hypot(a.x - r.x, a.z - r.z) ? b : a)); r.name = p.name + '大飞跃'; if (ramps.some((q) => q !== r && q.name === r.name)) r.name = p.name + '二段跳';
      const dx = Math.sin(r.yaw), dz = Math.cos(r.yaw); r.y = groundY(r.x, r.z, false); for (let s = -62; s <= 62; s++) mark(r.x + dx * s, r.z + dz * s, 3, KEEP); for (let s = -5; s <= 5; s++) mark(r.x + dx * s, r.z + dz * s, 2.6);
      items.push({ kind: 'ramp', x: r.x, z: r.z, y: r.y, yaw: r.yaw, s: 1, sy: r.h / 2, tint: null, row: 0, data: r });
    }
  })();
  for (const w of MAP.water) if (w.kind === 'lagoon') line([...w.poly, w.poly[0]], 3.5, KEEP | TAKEN);              // ship lagoon rim
  for (const b of MAP.buildings) if (b.landmark) line([...b.poly, b.poly[0]], 4, TAKEN);                             // landmark forecourts

  // ---------------------------------------------------------------- crossings: signals, name plates, overhead signs
  const deg = new Map(); for (const e of MAP.edges) for (const id of [e.a, e.b]) deg.set(id, (deg.get(id) || 0) + 1);
  const nodeOf = new Map(MAP.nodes.map((n) => [n.id, n])), roadName = (e) => MAP.roads[e.road].name;
  const dirInto = (e, id) => { const p = e.b === id ? e.pts : [...e.pts].reverse(), b = p[p.length - 1]; let k = p.length - 2; while (k > 0 && Math.hypot(b[0] - p[k][0], b[1] - p[k][1]) < 10) k--; const d = Math.hypot(b[0] - p[k][0], b[1] - p[k][1]) || 1; return [(b[0] - p[k][0]) / d, (b[1] - p[k][1]) / d]; };
  for (const n of MAP.nodes) {
    const arms = MAP.edges.filter((e) => e.a === n.id || e.b === n.id); if (mapq.inTunnel(n.x, n.z) || mapq.heightAt(n.x, n.z) > 0.5) continue;
    if (n.signal) for (const e of arms) {
      if (!(e.b === n.id ? e.lanesF : e.lanesB) || e.tunnel) continue; const [dx, dz] = dirInto(e, n.id), rx = -dz, rz = dx, off = e.width / 2 + 1;   // right-hand kerb, far side of the crossing
      let it = null; for (let lat = off; lat < off + 5 && !it; lat++) for (let s = 3; s < 30 && !it; s++) it = put('signal', n.x + rx * lat + dx * s, n.z + rz * lat + dz * s, yawTo(-dx, -dz), { r: 0.45, kerb: true });
      if (it) { it.data = { node: n.id, dir: [dx, dz] }; signals.push(it); } else warnings.push('signal ' + n.id);
      it = null; for (let s = 6; s < 24 && !it; s++) it = put('pedsignal', n.x - dx * s + rx * off, n.z - dz * s + rz * off, yawTo(dx, dz), { r: 0.35, kerb: true }); if (it) { it.data = { node: n.id, dir: [dx, dz], ped: true }; signals.push(it); }
    }
    if (arms.length >= 3) { const seen = new Set(); for (const e of arms) {
      const name = roadName(e); if (!name || seen.has(name) || e.tunnel) continue; seen.add(name); const [dx, dz] = dirInto(e, n.id), rx = -dz, rz = dx;
      let it = null; for (const side of [-1, 1]) for (let s = 5; s < 26 && !it; s++) { const lat = side * (e.width / 2 + 0.75); it = put('namepost', n.x - dx * s + rx * lat, n.z - dz * s + rz * lat, yawTo(rx, rz), { r: 0.35, kerb: true }); }
      if (it) { it.data = { name }; plates.push({ parent: it, kind: 'name', text: name }); }
    } }
  }
  let gantries = 0;
  for (const e of [...MAP.edges].sort((a, b) => b.width - a.width)) for (const id of [e.b, e.a]) {
    if (gantries >= 16 || e.width < 13 || e.tunnel || e.len < 75 || (deg.get(id) || 0) < 3 || !(e.b === id ? e.lanesF : e.lanesB)) continue; const [dx, dz] = dirInto(e, id), out = { l: null, f: null, r: null };
    for (const o of MAP.edges) { if (o === e || (o.a !== id && o.b !== id)) continue; const [ox, oz] = dirInto(o, id).map((v) => -v), a = Math.atan2(dx * oz - dz * ox, dx * ox + dz * oz), k = a > 0.6 ? 'r' : a < -0.6 ? 'l' : 'f'; if (!out[k]) out[k] = roadName(o); }
    if ([out.l, out.f, out.r].filter(Boolean).length < 2) continue;
    const L = mapq.edgeLength(e), s = Math.min(58, L - 12), p = mapq.sampleEdge(e, e.b === id ? L - s : s, {}), sg = e.b === id ? 1 : -1, ex = p.dirX * sg, ez = p.dirZ * sg; if (mapq.heightAt(p.x, p.z) > 0.3) continue;
    const it = put('gantry', p.x - ez * (e.width / 2 + 0.9), p.z + ex * (e.width / 2 + 0.9), yawTo(-ex, -ez), { r: 0.5, kerb: true }); if (it) { gantries++; it.data = out; plates.push({ parent: it, kind: 'gantry', out }); }
  }

  // ---------------------------------------------------------------- composite pieces
  let rowId = 0; const EB = ['#f2c230', '#f2c230', '#3aa0d8', '#e8e6e0', '#c23b32', '#2c2f36', '#59b38c'], ebTint = () => rng.pick(EB), PAR = ['#d8452f', '#2f6fb0', '#e9b13a', '#2f8f6d', '#f3efe4', '#c94f7c'], STO = ['#d23a2e', '#d23a2e', '#2f73c4', '#2f9e5a'];
  /** Row of parked bikes along `yaw`; each one stands across the row. Messy rows already have a few lying down. */
  function bikeRow(x, z, yaw, n, messy, kind = 'bike', kerb = false) {
    const dx = Math.sin(yaw), dz = Math.cos(yaw), gap = kind === 'bike' ? 0.62 : 0.78, at = (i) => [x + dx * (i - (n - 1) / 2) * gap, z + dz * (i - (n - 1) / 2) * gap];
    for (let i = 0; i < n; i++) { const [bx, bz] = at(i); if (touches(bx, bz, kerb ? 0.45 : 0.85, (kerb ? 0 : ROAD) | BUILD | WET | TAKEN | KEEP) || (kerb && !offRoad(bx, bz, 0.82))) return false; }
    const face = yaw + Math.PI / 2, down = messy ? rng.int(1, Math.max(1, n >> 1)) : 0, id = ++rowId;
    for (let i = 0; i < n; i++) { const [bx, bz] = at(i), j = messy ? 0.16 : 0.03, it = put(kind, bx, bz, face + rng.range(-j, j), { force: true, nomark: true, kerb, tint: kind === 'ebike' ? ebTint() : null }); it.row = id; it.rowI = i; if (i < down) it.lean = 1.18 - i * 0.04; }
    for (let i = 0; i < n; i++) mark(...at(i), kerb ? 0.45 : 0.7); return true;
  }
  /** 大排档 table: parasol, folding table and plastic stools. */
  function diner(x, z, par) {
    if (touches(x, z, 1.75, ROAD | BUILD | WET | TAKEN | KEEP)) return false; const t = rng.pick(STO), a0 = rng() * TAU, n = rng.int(3, 5), o = { over: true, nomark: true };
    if (rng.chance(0.75)) put('parasol', x, z, a0, { ...o, tint: par || rng.pick(PAR) }); put('table', x, z, a0, o);
    for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU + rng.range(-0.25, 0.25); put('stool', x + Math.cos(a) * 0.98, z + Math.sin(a) * 0.98, a, { ...o, tint: t }); } mark(x, z, 1.6); return true;
  }
  function stall(kind, x, z, yaw = facing(x, z), o = {}) {
    if (!put(kind, x, z, yaw, o)) return false; const cx = Math.cos(yaw), sx = -Math.sin(yaw), t = rng.pick(STO), oo = { ...o, over: true, r: 0.25 };
    if (kind === 'fruitstall') for (const s of [-1, 1]) put('crate', x + cx * s * 1.75, z + sx * s * 1.75, yaw, oo); if (kind === 'ricecart' || kind === 'dessertcart') for (let i = 0; i < 3; i++) put('stool', x + cx * (1.7 + i * 0.6), z + sx * (1.7 + i * 0.6), rng() * 6, { ...oo, tint: t }); return true;
  }

  // ---------------------------------------------------------------- bus stops, metro
  for (const st of MAP.stops) {
    const q = mapq.nearestEdge(st.x, st.z, (e) => !e.tunnel); if (!q) continue; const side = ((st.x - q.x) * -q.dirZ + (st.z - q.z) * q.dirX) >= 0 ? 1 : -1; let ok = false;
    for (const sd of [side, -side]) for (const ds of [0, 8, -8, 16, -16, 24, -24, 34, -34]) {
      if (ok) break; const p = mapq.sampleEdge(q.edge, q.t + ds, {}), rx = -p.dirZ * sd, rz = p.dirX * sd, lat = q.edge.width / 2 + 1.5, x = p.x + rx * lat, z = p.z + rz * lat, yaw = yawTo(-rx, -rz); let free = true;
      for (let u = -5; u <= 5; u++) { const ux = x + p.dirX * u, uz = z + p.dirZ * u; if (touches(ux, uz, 0.5, BUILD | WET | TAKEN | KEEP) || !offRoad(ux, uz, 0.8)) free = false; } if (!free) continue;
      ok = true; const it = put('busstop', x, z, yaw, { force: true, nomark: true, kerb: true }), name = STOP_NAMES[st.name] || st.name; it.data = { name }; plates.push({ parent: it, kind: 'stop', text: name });
      put('adbox', x + p.dirX * 4.2, z + p.dirZ * 4.2, yaw, { force: true, nomark: true, kerb: true }); put('bin', x - p.dirX * 4, z - p.dirZ * 4, yaw, { force: true, nomark: true, kerb: true }); for (let u = -5; u <= 5; u++) mark(x + p.dirX * u, z + p.dirZ * u, 0.8);
    }
    if (!ok) warnings.push('stop ' + st.name);
  }
  for (const p of MAP.pois) if (p.kind === 'metro') {
    scatter(p.x, p.z, 16, 1, (x, z) => put('totem', x, z, along(x, z)), 200) || scatter(p.x, p.z, 40, 1, (x, z) => put('totem', x, z, along(x, z)), 300) || warnings.push('totem ' + p.name); scatter(p.x, p.z, 26, 3, (x, z) => bikeRow(x, z, along(x, z), rng.int(7, 12), rng.chance(0.4)), 60);
    scatter(p.x, p.z, 24, 1, (x, z) => put('newsbox', x, z, facing(x, z)), 80); for (const k of ['ricecart', 'flowerstand']) scatter(p.x, p.z, 26, 1, (x, z) => stall(k, x, z), 80);
  }
  // ---------------------------------------------------------------- food streets and plazas
  const paved = (x, z) => { const s = mapq.surfaceAt(x, z); return s !== 'grass' && s !== 'forest'; };
  for (const [fx, fz, fr] of FOOD) {
    const par = rng.pick(PAR); scatter(fx, fz, fr, 1, (x, z) => stall('wokstand', x, z), 60); scatter(fx, fz, fr, 9, (x, z) => paved(x, z) && diner(x, z, rng.chance(0.7) ? par : null));
    for (const k of ['fruitstall', 'ricecart', 'flowerstand', 'dessertcart', 'balloons', 'sodacrates']) scatter(fx, fz, fr, 1, (x, z) => paved(x, z) && stall(k, x, z), 40);
    scatter(fx, fz, fr, 2, (x, z) => bikeRow(x, z, along(x, z), rng.int(4, 7), false, 'ebike'), 20);
  }
  for (const [fx, fz, fr] of FOOD.slice(0, 5)) scatter(fx, fz, fr * 0.8, 6, (x, z) => put('lanternpole', x, z, along(x, z)), 20);
  // ---------------------------------------------------------------- compound gates where a service road leaves a public one
  for (const e of MAP.edges) {
    const rd = MAP.roads[e.road]; if (gates.length >= 12) break; if (rd.cls !== 'service' || e.len < 42 || e.tunnel) continue;
    for (const id of [e.a, e.b]) {
      const n = nodeOf.get(id); if (gates.length >= 12 || !MAP.edges.some((o) => o !== e && (o.a === id || o.b === id) && MAP.roads[o.road].cls !== 'service') || gates.some((g) => Math.hypot(g.x - n.x, g.z - n.z) < 90)) continue;
      const p = mapq.sampleEdge(e, e.a === id ? 17 : mapq.edgeLength(e) - 17, {}), sg = e.a === id ? 1 : -1, dx = p.dirX * sg, dz = p.dirZ * sg, rx = -dz, rz = dx, h = e.width / 2; if (mapq.heightAt(p.x, p.z) > 0.2) continue;
      if (!put('booth', p.x + rx * (h + 1.6), p.z + rz * (h + 1.6), yawTo(-rx, -rz), { kerb: true })) continue; const g = { x: p.x, z: p.z, yaw: yawTo(dx, dz), half: h, arms: [] };
      for (const sd of [1, -1]) { const x = p.x + rx * sd * (h + 0.35), z = p.z + rz * sd * (h + 0.35), yaw = yawTo(-rx * sd, -rz * sd); const arm = { kind: 'gatearm', x, z, y: groundY(x, z, true), yaw, s: 1, sz: (h + 0.15) / 3.5, tint: null, row: 0, data: g }; items.push(arm); g.arms.push(arm); put('gatebox', x, z, yaw, { force: true, kerb: true }); } gates.push(g);
    }
  }

  // ---------------------------------------------------------------- along the kerbs
  const ZONE = { primary: [4, 9, 30], secondary: [3.6, 8.5, 28], street: [3, 8, 27], service: [1.8, 13, 34] };                  // sidewalk width, tree step, lamp step
  const junction = MAP.nodes.filter((n) => (deg.get(n.id) || 0) >= 3), jgrid = new Map(); for (const n of junction) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const k = (Math.floor(n.x / 32) + a) * 4096 + Math.floor(n.z / 32) + b, c = jgrid.get(k); if (c) c.push(n); else jgrid.set(k, [n]); }
  const nearJunction = (x, z, r) => { const c = jgrid.get(Math.floor(x / 32) * 4096 + Math.floor(z / 32)); if (c) for (const n of c) if ((n.x - x) ** 2 + (n.z - z) ** 2 < r * r) return true; return false; };
  const hot = (x, z) => FOOD.some(([a, b, r]) => Math.hypot(a - x, b - z) < r + 70) || MAP.pois.some((p) => p.kind !== 'villa' && p.kind !== 'port' && Math.hypot(p.x - x, p.z - z) < 90);
  const kiosks = items.filter((i) => i.kind === 'newsbox');
  for (const rd of MAP.roads) {
    if (rd.tunnel || rd.cls === 'path') continue; const [walk, treeStep, lampStep] = ZONE[rd.cls] || ZONE.service, svc = rd.cls === 'service', villa = VILLA.test(rd.name), sp = TREES[rd.name] || (svc ? ['camphor', 'flame'] : ['camphor', 'banyan', 'flame']);
    const cum = [0]; for (let i = 1; i < rd.pts.length; i++) cum.push(cum[i - 1] + Math.hypot(rd.pts[i][0] - rd.pts[i - 1][0], rd.pts[i][1] - rd.pts[i - 1][1])); const L = cum[cum.length - 1], w = rd.width / 2; let seg = 0;
    const at = (s) => { while (seg < cum.length - 2 && cum[seg + 1] < s) seg++; while (seg > 0 && cum[seg] > s) seg--; const a = rd.pts[seg], b = rd.pts[seg + 1], l = cum[seg + 1] - cum[seg] || 1, t = (s - cum[seg]) / l; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    for (const side of [1, -1]) {
      let nLamp = side > 0 ? 9 : 9 + lampStep / 2, nTree = side > 0 ? 6 : 9, ti = 0, lastTree = -99;
      for (let s = 4; s < L - 3; s++) {
        const [px, pz, dx, dz] = at(s), rx = -dz * side, rz = dx * side, X = (d) => px + rx * (w + d), Z = (d) => pz + rz * (w + d), toRoad = yawTo(-rx, -rz), fromRoad = yawTo(rx, rz), al = yawTo(dx, dz), K = { kerb: true };
        if (nearJunction(px, pz, w + 7) || mapq.inTunnel(px, pz)) continue; const hill = mapq.heightAt(px, pz) > 0.5;
        if (s >= nLamp) { const it = s - lastTree < 4 && s - nLamp < 6 ? null : put('lamp', X(0.7), Z(0.7), toRoad, K); if (it) { nLamp = s + lampStep; nTree = Math.max(nTree, s + 4); continue; } }
        if (s >= nTree) {
          const k = sp[ti % sp.length], d = svc ? 1.05 : k === 'banyan' ? 1.3 : 1.15, slim = k === 'banyan' && walk < 3.5 ? 0.8 : 1, clear = k === 'banyan' ? 3 : k === 'flame' ? 2.4 : 1.4, f = k === 'banyan' ? 1.5 : k === 'flame' ? 1.25 : 1;
          if (!touches(X(d), Z(d), clear, BUILD)) { const it = put(k, X(d), Z(d), rng() * TAU, { kerb: true, s: rng.range(0.84, 1.12) * (svc ? 0.85 : slim), tint: 'leaf' }); if (it) { ti++; lastTree = s; if (!svc && !hill) put('treepit', X(d), Z(d), al, { force: true, nomark: true, kerb: true }); nTree = s + treeStep * f * rng.range(0.92, 1.1); continue; } }
        }
        if (rng() > (svc ? 0.06 : 0.34) || hill) continue; const h = hot(px, pz), q = rng();                                      // filler: weighted pick, denser where people go
        if (svc) { if (q < 0.25) put('bin', X(0.6), Z(0.6), toRoad, K); else if (q < 0.5) put('ebike', X(0.6), Z(0.6), al, { kerb: true, r: 0.45, tint: ebTint() }); else if (q < 0.62) put('ebox', X(0.75), Z(0.75), toRoad, K); else if (q < 0.85 && villa) put('bougain', X(1.2), Z(1.2), rng() * 6, { kerb: true, tint: 'leaf' }); continue; }
        if (q < 0.17) { const n = rng.int(h ? 6 : 3, h ? 12 : 7); if (bikeRow(X(1.05), Z(1.05), al, n, rng.chance(0.35), 'bike', true)) s += Math.ceil(n * 0.31) + 1; }
        else if (q < 0.28) { const n = rng.int(2, 6); if (bikeRow(X(1.05), Z(1.05), al, n, false, 'ebike', true)) s += Math.ceil(n * 0.4) + 1; }
        else if (q < 0.35) put('bin', X(0.62), Z(0.62), toRoad, K); else if (q < 0.385) put('hydrant', X(0.55), Z(0.55), toRoad, K); else if (q < 0.45) put('ebox', X(0.75), Z(0.75), toRoad, K); else if (q < 0.53) put('bench', X(0.75), Z(0.75), fromRoad, K);
        else if (q < 0.6 && walk >= 3.6) { for (let u = 1.5; u < 12; u += 3) { const [ax, az, ex, ez] = at(Math.min(L, s + u)); if (items.some((b) => b.kind === 'busstop' && (b.x - ax) ** 2 + (b.z - az) ** 2 < 170 + w * w)) continue; const rail = put('rail', ax - ez * side * (w + 0.32), az + ex * side * (w + 0.32), yawTo(ex, ez), { kerb: true, r: 0.2 }); if (rail) for (const v of [-1, 1]) mark(rail.x + ex * v, rail.z + ez * v, 0.1); } s += 12; }
        else if (q < 0.63) { for (let u = 0; u < 5; u++) put('ball', X(0.5) + dx * u * 1.5, Z(0.5) + dz * u * 1.5, 0, K); s += 7; }
        else if (q < 0.7) { if (h && !kiosks.some((k) => (k.x - px) ** 2 + (k.z - pz) ** 2 < 8100)) { const k = put('newsbox', X(1), Z(1), fromRoad, { kerb: true }); if (k) kiosks.push(k); } } else if (q < 0.74) { if (h) put('adbox', X(0.75), Z(0.75), al, K); } else if (q < 0.79) { const pl = put('planter', X(0.8), Z(0.8), al, K); if (pl) pl.kids = [-0.5, 0, 0.5].map((v, i) => put(i === 1 ? 'broad' : 'blooms', pl.x + dx * v, pl.z + dz * v, i * 2, { force: true, nomark: true, y: pl.y + 0.48, s: i === 1 ? 0.65 : 0.72, tint: 'leaf' })); }
        else if (q < 0.84) { for (const u of [0, 1.4]) put('cone', X(0.6) + dx * u, Z(0.6) + dz * u, 0, K); put('barrier', X(0.8) + dx * 3.2, Z(0.8) + dz * 3.2, toRoad, K); }
        else if (q < 0.88) { if (h && walk >= 3.6) stall(rng.pick(['fruitstall', 'ricecart', 'flowerstand', 'dessertcart']), X(1), Z(1), fromRoad, K); } else if (q < 0.91) put('boxes', X(0.75), Z(0.75), rng() * 6, K);
      }
      if (!svc) for (let s = 6; s < L - 6; s += 2) {                                       // clipped hedge at the back of the pavement
        const [px, pz, dx, dz] = at(s), d = w + walk + 0.7, x = px - dz * side * d, z = pz + dx * side * d; if ((Math.floor(s / 26) + (side > 0 ? 0 : 1)) % 3 === 2 || nearJunction(px, pz, w + 6) || touches(x, z, 0.45, ROAD | BUILD | WET | TAKEN) || mapq.surfaceAt(x, z) !== 'grass') continue;
        put(villa || Math.floor(s / 40) % 3 === 0 ? 'bougainhedge' : 'hedge', x, z, yawTo(dx, dz) + Math.PI / 2, { r: 0.45, walk: false });
      }
    }
  }
  for (const e of MAP.edges) {                                                              // planting on raised medians
    if (!e.median || e.tunnel) continue; const L = mapq.edgeLength(e); let k = 0;
    for (let s = 12; s < L - 12; s += 2.02, k++) { const p = mapq.sampleEdge(e, s, {}); if (mapq.inTunnel(p.x, p.z) || mapq.heightAt(p.x, p.z) > 0.3 || nearJunction(p.x, p.z, 15) || cell(p.x, p.z) & KEEP) continue; put(Math.floor(k / 7) % 3 === 1 ? 'bougainhedge' : 'hedge', p.x, p.z, yawTo(p.dirX, p.dirZ) + Math.PI / 2, { force: true, nomark: true, y: 0.15, s: 0.92, zone: 'median' }); }
  }

  // ---------------------------------------------------------------- areas
  const inPoly = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
  const signed = (p) => { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return s; };
  const STEP = { forest: 6.6, park: 10.5, grass: 11.5, residential: 11.5, school: 15, commercial: 17, plaza: 19 };
  for (const a of MAP.areas) {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of a.poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } x0 = Math.max(x0, X0 + 3); z0 = Math.max(z0, Z0 + 3); x1 = Math.min(x1, B.maxX); z1 = Math.min(z1, B.maxZ); if (x1 <= x0 || z1 <= z0) continue;
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, rad = Math.min(400, Math.hypot(x1 - x0, z1 - z0) / 2), step = STEP[a.kind], inside = (fn) => (x, z) => inPoly(x, z, a.poly) && !touches(x, z, 1.2, PATH) && fn(x, z), spin = () => rng() * TAU;
    if (step) for (let z = z0 + step / 2; z < z1; z += step) for (let x = x0 + step / 2; x < x1; x += step) {
      const px = x + rng.range(-0.42, 0.42) * step, pz = z + rng.range(-0.42, 0.42) * step; if (cell(px, pz) & (ROAD | BUILD | WET | PATH | TAKEN) || !inPoly(px, pz, a.poly) || (a.holes && a.holes.some((h) => inPoly(px, pz, h)))) continue; const surf = mapq.surfaceAt(px, pz); if (surf === 'sidewalk' || surf === 'road' || surf === 'water') continue; const cd = a.kind === 'forest' ? 60 : mapq.coastDist(px, pz); if (cd < 7) continue;
      const k = a.kind === 'forest' ? (rng() < 0.72 ? 'camphor' : rng() < 0.7 ? 'banyan' : 'flame') : cd < 34 ? rng.pick(['coconut', 'coconut', 'royal']) : a.kind === 'plaza' ? rng.pick(['royal', 'banyan']) : rng.pick(['camphor', 'flame', 'banyan', 'royal', 'camphor']);
      if (touches(px, pz, a.kind === 'forest' ? 1 : k === 'banyan' ? 4 : 2.2, BUILD | PATH)) continue; put(k, px, pz, spin(), { r: 0.7, s: rng.range(0.78, 1.2), tint: 'leaf', zone: a.kind, walk: false });
      if (a.kind === 'park' || a.kind === 'residential' || a.kind === 'grass') for (let q = 0; q < 2; q++) if (rng.chance(0.6 * Math.min(1, foliage))) put(rng.pick(['strap', 'broad', 'blooms', 'bougain', 'blooms']), px + rng.range(-4.5, 4.5), pz + rng.range(-4.5, 4.5), spin(), { s: rng.range(0.8, 1.35), tint: 'leaf' });
    }
    if (a.kind === 'construction') {                                                        // hoarding round the site, clutter inside
      const P = a.poly, flip = signed(P) > 0 ? Math.PI : 0;
      for (let i = 0; i < P.length; i++) { const [ax, az] = P[i], [bx, bz] = P[(i + 1) % P.length], l = Math.hypot(bx - ax, bz - az), n = Math.floor(l / 3.02); if (n < 1) continue; const dx = (bx - ax) / l, dz = (bz - az) / l, open = l > 40 ? rng.int(4, n - 5) : -9; for (let k = 0; k < n; k++) { const u = (k + 0.5) * l / n; if (Math.abs(k - open) < 2) { if (k !== open) put('cone', ax + dx * u, az + dz * u, 0); continue; } put('hoarding', ax + dx * u, az + dz * u, yawTo(-dz, dx) + flip, { nomark: true }); } }
      for (const [k, n] of [['barrier', 5], ['cone', 6], ['boxes', 4], ['pipes', 3]]) scatter(cx, cz, rad, n, inside((x, z) => put(k, x, z, spin())), 12);
    }
    if (a.kind === 'residential' || a.kind === 'commercial') { const n = Math.min(5, Math.max(1, Math.round((x1 - x0) * (z1 - z0) / 16000))); scatter(cx, cz, rad, n, inside((x, z) => put('locker', x, z, facing(x, z)))); scatter(cx, cz, rad, n, inside((x, z) => put('vending', x, z, facing(x, z)))); scatter(cx, cz, rad, n * 2, inside((x, z) => put('bench', x, z, spin()))); scatter(cx, cz, rad, n, inside((x, z) => bikeRow(x, z, spin(), rng.int(3, 7), false, 'ebike'))); }
    if (a.kind === 'port') for (const [k, n] of [['cone', 26], ['barrier', 18], ['boxes', 14], ['pipes', 8], ['lamp', 14]]) scatter(cx, cz, rad, n, inside((x, z) => put(k, x, z, spin())), 8);
  }
  // ---------------------------------------------------------------- seafront: palms, lamps and benches set back from the edge
  for (const ring of MAP.land.flatMap((l) => [l.outer, ...l.holes])) {
    let acc = 0, k = 0;
    for (let i = 0; i < ring.length; i++) {
      const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % ring.length], l = Math.hypot(bx - ax, bz - az); if (l < 0.01) continue; const dx = (bx - ax) / l, dz = (bz - az) / l;
      for (let u = 7 - acc; u < l; u += 7) {
        k++; const mx = ax + dx * u, mz = az + dz * u; let nx = -dz, nz = dx; if (!mapq.isLand(mx + nx * 4, mz + nz * 4)) { nx = -nx; nz = -nz; } if (!mapq.isLand(mx + nx * 6, mz + nz * 6)) continue;
        const P = (d) => [mx + nx * d, mz + nz * d], surf = mapq.surfaceAt(...P(5)); if (surf === 'road' || surf === 'sidewalk' || surf === 'forest' || surf === 'water') continue; const sea = yawTo(-nx, -nz);
        if (k % 4 === 0) put('promlamp', ...P(5.2), sea + Math.PI); else if (k % 4 === 2) put('bench', ...P(5.6), sea); if (k % 2) put('coconut', ...P(7.6), rng() * TAU, { s: rng.range(0.85, 1.15), tint: 'leaf' }); if (k % 9 === 5) put('bin', ...P(6), sea); if (k % 13 === 7) put('hydrant', ...P(6.4), sea);
      }
      acc = (acc + l) % 7;
    }
  }
  for (const p of MAP.paths) {                                                              // park paths: low lamps, benches, flowers
    if (p.kind === 'bridge' || p.kind === 'pier') continue; let k = 0, acc = 0;
    for (let i = 1; i < p.pts.length; i++) { const [ax, az] = p.pts[i - 1], [bx, bz] = p.pts[i], l = Math.hypot(bx - ax, bz - az) || 1, dx = (bx - ax) / l, dz = (bz - az) / l; for (let u = 9 - acc; u < l; u += 9) { k++; const sd = k % 2 ? 1 : -1, d = p.width / 2 + 0.95, x = ax + dx * u - dz * sd * d, z = az + dz * u + dx * sd * d, face = yawTo(dz * sd, -dx * sd); if (k % 3 === 0) put('promlamp', x, z, face); else if (k % 6 === 1) put('bench', x, z, face, { r: 0.6 }); else if (k % 12 === 4) put('bin', x, z, face); else if (k % 6 === 5) put('blooms', x, z, 0, { tint: 'leaf' }); } acc = (acc + l) % 9; }
  }

  // ---------------------------------------------------------------- photo spots and bottle caps
  const near = (x, z, r = 0.8, max = 30) => { for (let d = 0; d < max; d += 0.8) for (let a = 0; a < TAU; a += 0.9 / Math.max(0.9, d)) { const px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (!touches(px, pz, r, ROAD | BUILD | WET | TAKEN) && mapq.isLand(px, pz)) return [+px.toFixed(1), +pz.toFixed(1)]; } return null; };
  const poi = Object.fromEntries(MAP.pois.map((p) => [p.id, p])), at = (id) => [poi[id].x, poi[id].z], mid = [(MAP.tunnel.a[0] + MAP.tunnel.b[0]) / 2, (MAP.tunnel.a[1] + MAP.tunnel.b[1]) / 2];
  for (const [id, name, x, z, tx, tz, tip] of [
    ['bow', '船头广场', 178, -945, ...at('minghua'), '船头正对着你，等一盏灯亮'], ['fountain', '音乐喷泉', 40, -775, ...at('fountain'), '水柱最高的时候按快门'], ['lookout', '微波山观景台', ...at('lookout'), -110, 300, '整个太子湾都在脚下'], ['breakwater', '防波堤尽头', 905, -462, 1400, -300, '四面都是海风'],
    ['arts', '海边艺术馆', 235, -505, ...at('arts'), '白墙、草坡和一片海'], ['yacht', '游艇会栈桥', 20, -150, 130, -90, '桅杆一根一根数过去'], ['taiziwan', '太子湾草坡', 60, 480, 400, 600, '日出最早照到这里'], ['cruise', '邮轮码头', -165, 850, 250, 1100, '大船靠岸，记得招手']]) {
    const q = near(x, z, 0.9, 60) || [x, z], s = { id, name, x: q[0], z: q[1], y: groundY(q[0], q[1], false), yaw: yawTo(tx - q[0], tz - q[1]), r: 3, look: { x: tx, z: tz }, tip }; photoSpots.push(s); items.push({ kind: 'photospot', x: s.x, z: s.z, y: s.y, yaw: s.yaw, s: 1, tint: null, row: 0, data: s }); mark(s.x, s.z, 1.2);
  }
  const addCap = (x, z, y, hint, min = 55) => { if (caps.length >= 40 || caps.some((c) => Math.hypot(c.x - x, c.z - z) < min)) return false; caps.push({ id: caps.length, x: +x.toFixed(1), z: +z.toFixed(1), y: +y.toFixed(2), hint, taken: false }); return true; };
  const capAt = (x, z, hint, max = 14, min = 55, r = 0.5) => { const q = near(x, z, r, max); return q ? addCap(q[0], q[1], groundY(q[0], q[1], onWalk(q[0], q[1])) + 0.7, hint, min) : false; };
  for (const r of ramps.slice(0, 6)) { const d = r.len / 2 + 9; addCap(r.x + Math.sin(r.yaw) * d, r.z + Math.cos(r.yaw) * d, r.y + r.h + 1.3, `「${r.name}」的半空中，得飞过去`, 20); }
  MAP.piers.filter((p) => p.kind !== 'marina').slice(0, 5).forEach((p, i) => { let best = null; for (const q of p.poly) { const d = Math.hypot(q[0] + 150, q[1] - 250); if (!best || d > best[2]) best = [q[0], q[1], d]; } capAt(best[0], best[1], ['长堤尽头，海风最大的地方', '泊位最里头，靠水的那一侧', '栈桥走到底，别掉下去'][i % 3], 22); });
  capAt(poi.lookout.x + 9, poi.lookout.z + 7, '微波山顶，看完风景低头找', 14); capAt(-262, -300, '微波山的半山腰，树最密的地方', 24); addCap(mid[0], mid[1], 0.8, '隧道正中间，开快了看不见');
  { const alley = [], r3 = makeRng(99), h = ['两栋楼夹着的窄缝里', '空调外机滴水的那条巷子', '楼背后，外卖员抄近道的地方', '住宅楼后墙根，猫常蹲的角落']; let c = 0;           // walkable cells hemmed in by walls
    for (let n = 0; n < 24000 && alley.length < 400; n++) { const x = r3.range(B.minX + 20, B.maxX - 20), z = r3.range(B.minZ + 20, B.maxZ - 20); if (touches(x, z, 0.8, ROAD | BUILD | WET | TAKEN) || !touches(x, z, 3.2, BUILD)) continue; let wall = 0; for (let a = 0; a < 8; a++) { const dx = Math.cos(a * 0.785), dz = Math.sin(a * 0.785); for (let d = 1; d < 9; d++) if (cell(x + dx * d, z + dz * d) & BUILD) { wall++; break; } } if (wall >= 5) alley.push([x, z, wall]); }
    alley.sort((a, b) => b[2] - a[2]); for (const a of alley) if (c < 10 && addCap(a[0], a[1], groundY(a[0], a[1], false) + 0.7, h[c % 4], 150)) c++; }
  const behind = (kind, n, hint, min = 130) => { let c = 0; const L = items.filter((i) => i.kind === kind); for (let k = 0; k < L.length && c < n; k++) { const i = L[(k * 37 + 11) % L.length], a = i.yaw + Math.PI; if (!mapq.inTunnel(i.x, i.z) && capAt(i.x + Math.sin(a) * 1.3, i.z + Math.cos(a) * 1.3, hint, 3, min, 0.35)) c++; } };
  behind('banyan', 5, '老榕树背后，气根垂下来挡着'); behind('locker', 3, '快递柜后面，掉了没人捡'); behind('ebox', 3, '画着花的电箱背后'); behind('hoarding', 3, '工地围挡里侧'); behind('coconut', 4, '海边椰树脚下'); behind('bench', 4, '长椅底下，坐着的人不知道'); behind('vending', 3, '贩卖机旁边，找零的时候滚走的', 90); behind('camphor', 12, '树荫底下，草盖住了一半', 80);
  // ---------------------------------------------------------------- shared bikes: stands along the seafront cycle path, and the electric cousin takes over some rows.
  // Comes last so that nothing above moves.
  for (const p of MAP.paths) if (p.kind === 'cycle' || p.id === 6) { let bx0 = 1e9, bx1 = -1e9, bz0 = 1e9, bz1 = -1e9; const reach = p.width / 2 + 1; for (const [x, z] of p.pts) { bx0 = Math.min(bx0, x - reach); bx1 = Math.max(bx1, x + reach); bz0 = Math.min(bz0, z - reach); bz1 = Math.max(bz1, z + reach); }
   for (const it of [...items]) { if (it.x < bx0 || it.x > bx1 || it.z < bz0 || it.z > bz1) continue;               // nothing solid inside the two riding lanes
    if (it.kind === 'photospot' || it.kind === 'treepit' || it.kind === 'gatearm' || it.kind === 'ramp') continue; const w = p.width / 2 + 0.55; let bd = w, B = null;
    for (let i = 1; i < p.pts.length; i++) { const A = p.pts[i - 1], C = p.pts[i], ax = A[0], az = A[1]; if (it.x < Math.min(ax, C[0]) - w || it.x > Math.max(ax, C[0]) + w || it.z < Math.min(az, C[1]) - w || it.z > Math.max(az, C[1]) + w) continue; const ux = C[0] - ax, uz = C[1] - az, L = ux * ux + uz * uz || 1, t = Math.max(0, Math.min(1, ((it.x - ax) * ux + (it.z - az) * uz) / L)), dx = it.x - ax - ux * t, dz = it.z - az - uz * t, d = Math.hypot(dx, dz); if (d < bd) { bd = d; const l = Math.sqrt(L), s = dx * -uz + dz * ux >= 0 ? 1 : -1; B = [ax + ux * t - uz / l * s * (w + 0.35), az + uz * t + ux / l * s * (w + 0.35), ax + ux * t + uz / l * s * (w + 0.35), az + uz * t - ux / l * s * (w + 0.35)]; } }
    if (!B) continue; const at = !touches(B[0], B[1], 0.2, ROAD | BUILD | WET) ? 0 : !touches(B[2], B[3], 0.2, ROAD | BUILD | WET) ? 2 : -1; if (at >= 0) { it.x = B[at]; it.z = B[at + 1]; } else if (!it.data && !it.row) items.splice(items.indexOf(it), 1);
  } }
  for (const p of MAP.paths) if (p.kind === 'cycle') {
    let acc = 0, next = 14; for (let i = 1; i < p.pts.length; i++) { const [ax, az] = p.pts[i - 1], [bx, bz] = p.pts[i], l = Math.hypot(bx - ax, bz - az) || 1, dx = (bx - ax) / l, dz = (bz - az) / l;
      for (let u = 0; u < l; u += 3) if (acc + u >= next) { for (const sd of [1, -1, 0]) { if (!sd) { next += 9; break; } const d = p.width / 2 + 1.35; if (bikeRow(ax + dx * u - dz * sd * d, az + dz * u + dx * sd * d, yawTo(dx, dz), 5, false)) { next += 175; break; } } } acc += l; }
  }
  // ---------------------------------------------------------------- outdoor rooms: big bare squares get a middle, edges, shade and light.
  // Own random stream and placed after everything else, so nothing above moves. u = across, v = along yaw; a spot that is taken is simply left out.
  { const r4 = makeRng(6161), rooms = [];
    const room = (name, x0, z0, yaw, build, [hw, hl] = [11, 13]) => {
      const s = Math.sin(yaw), c = Math.cos(yaw); let cx = x0, cz = z0, top = -1;                    // slide up to 18 m to where most of the plan falls on free paving
      for (let a = -18; a <= 18; a += 4.5) for (let b = -18; b <= 18; b += 4.5) { let n = -(Math.abs(a) + Math.abs(b)) * 0.3; const X = x0 + a, Z = z0 + b; for (let u = -hw; u <= hw; u += hw / 2) for (let v = -hl; v <= hl; v += hl / 3) if (!touches(X + c * u + s * v, Z - s * u + c * v, 1.2, ROAD | BUILD | WET | TAKEN | KEEP)) n++; if (n > top) { top = n; cx = X; cz = Z; } }
      const P = (u, v) => [cx + c * u + s * v, cz - s * u + c * v]; let n = 0;
      const p = (kind, u, v, a = 0, o = {}) => { const [x, z] = P(u, v); if (caps.some((k) => (k.x - x) ** 2 + (k.z - z) ** 2 < 2.2) || mapq.surfaceAt(x, z) === 'grass' && kind === 'treepit') return null; const it = put(kind, x, z, yaw + a, { walk: false, ...o }); if (it) n++; return it; };
      const tree = (kind, u, v) => { const it = p(kind, u, v, r4() * TAU, { s: r4.range(0.86, 1.08), tint: 'leaf', zone: 'plaza' }); if (it) put('treepit', it.x, it.z, yaw, { force: true, nomark: true, walk: false }); return it; };
      const tub = (u, v, a = 0) => { const it = p('planter', u, v, a); if (it) { const q = yaw + a; it.kids = [-0.5, 0, 0.5].map((k, i) => put(i === 1 ? 'broad' : 'blooms', it.x + Math.sin(q) * k, it.z + Math.cos(q) * k, i * 2, { force: true, nomark: true, y: it.y + 0.48, s: i === 1 ? 0.65 : 0.72, tint: 'leaf' })); } return it; };
      const table = (u, v, col, seats = 4) => { if (!p('table', u, v, r4() * TAU, { r: 1.35 })) return; const [x, z] = P(u, v), a0 = r4() * TAU, o = { over: true, nomark: true, walk: false }, t = r4.pick(STO); if (col) put('parasol', x, z, a0, { ...o, tint: col }); for (let i = 0; i < seats; i++) { const a = a0 + i / seats * TAU + r4.range(-0.2, 0.2); put('stool', x + Math.cos(a) * 0.98, z + Math.sin(a) * 0.98, a, { ...o, tint: t }); } };
      const seat = (u, v, a) => p('bench', u, v, a), lampAt = (u, v) => p('promlamp', u, v);
      const market = (len, col) => {                                                          // two facing rows of stalls, tables and lanterns down the middle
        const kinds = ['fruitstall', 'flowerstand', 'ricecart', 'dessertcart', 'wokstand', 'fruitstall', 'ricecart', 'flowerstand']; let k = 0;
        for (let v = -len / 2 + 2; v <= len / 2 - 2; v += 4.6) for (const sd of [-1, 1]) p(kinds[(k++ * 3 + (sd > 0 ? 1 : 0)) % kinds.length], sd * 5.4, v, sd > 0 ? -Math.PI / 2 : Math.PI / 2);
        for (let v = -len / 2 + 4; v <= len / 2 - 3; v += 7.5) table(r4.range(-0.5, 0.5), v, (v * 2 | 0) % 3 ? col : r4.pick(PAR), r4.int(3, 5));
        for (let v = -len / 2; v <= len / 2 + 0.1; v += len / 3) for (const sd of [-1, 1]) p('lanternpole', sd * 3.4, v); for (const sd of [-1, 1]) { p('balloons', sd * 3, len / 2 + 2.4); p('sodacrates', sd * 6, -len / 2 - 1.2); } p('bin', 0, -len / 2 - 1, 0);
      };
      build({ p, tree, tub, table, seat, lampAt, market }); rooms.push({ name, x: cx, z: cz, n });
    };
    // a shaded square with a ring of benches round a flower bed; hw, hl = half size, trees every `st` metres along the edges
    const grove = (hw, hl, st, kinds, extra) => (R) => {
      let k = 0; for (let v = -hl; v <= hl + 0.1; v += st) for (const sd of [-1, 1]) R.tree(kinds[k++ % kinds.length], sd * hw, v); for (let v = -hl + st / 2; v < hl; v += st) for (const sd of [-1, 1]) R.seat(sd * (hw - 0.6), v, sd > 0 ? -Math.PI / 2 : Math.PI / 2);
      for (const a of [0, 1, 2, 3, 4, 5]) { const t = a / 6 * TAU; R.tub(Math.cos(t) * 3.4, Math.sin(t) * 3.4, -t); } R.tree(kinds[0], 0, 0); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) R.lampAt(u * (hw - 3), v * (hl - 2)); R.p('bin', hw - 2.2, -hl + 1, 0); R.p('bin', -hw + 2.2, hl - 1, Math.PI); extra?.(R);
    };
    room('望海里口袋广场', -225, -95, 0.35, grove(12, 14, 7, ['flame', 'camphor'], (R) => { for (const [u, v] of [[-7, -9], [-3, -11], [6, 9], [2, 11]]) R.table(u, v, '#2f8f6d'); R.p('flowerstand', 7.5, -9, -Math.PI / 2); R.p('dessertcart', -7.5, 8.5, Math.PI / 2); }));
    room('隧道口小憩', -185, -110, 0.35, (R) => { for (const v of [-8, 0, 8]) { R.tree('banyan', 0, v); for (const sd of [-1, 1]) R.seat(sd * 2.4, v, sd > 0 ? Math.PI / 2 : -Math.PI / 2); } R.lampAt(3.5, -4); R.lampAt(-3.5, 4); R.p('vending', 5, 9, Math.PI); }, [4, 9]);
    room('船头市集', 285, -985, 0.1, (R) => R.market(28, '#d8452f'), [6.5, 15]); room('船头树阵', 305, -940, 0.1, grove(10, 10.5, 7, ['royal', 'royal', 'flame']));
    room('滨海草坪市集', 645, -495, 1.45, (R) => { R.market(26, '#2f6fb0'); for (const v of [-15, -8, -1, 6, 13]) for (const sd of [-1, 1]) R.tree('coconut', sd * 11, v); for (const v of [-11, 3]) for (const sd of [-1, 1]) R.seat(sd * 9.5, v, sd > 0 ? -Math.PI / 2 : Math.PI / 2); }, [11, 15]);
    room('太子路林下', -410, -730, 0.2, grove(11, 12, 6.5, ['camphor', 'flame'], (R) => { for (const [u, v] of [[-6, -8], [6, -8], [6, 8], [-6, 8]]) R.table(u, v, '#e9b13a'); }));
    room('船厂大排档', -850, -65, 0, (R) => { R.market(32, '#e9b13a'); for (const v of [-18, -9, 0, 9, 18]) for (const sd of [-1, 1]) R.tree(sd > 0 ? 'banyan' : 'flame', sd * 14, v); for (const v of [-13, 13]) for (const sd of [-1, 1]) R.lampAt(sd * 10, v); for (const v of [-6, -4.8, -3.6, -2.4]) R.p('ebike', 10.5, v, Math.PI / 2, { tint: r4.pick(EB) }); }, [13, 18]);
    room('邮轮候船花园', -365, 730, 0.35, grove(10.5, 13, 6.5, ['royal', 'flame'], (R) => { for (const [u, v] of [[-5, -9], [5, 9]]) R.table(u, v, '#2f6fb0'); R.p('ricecart', 6, -9, -Math.PI / 2); }));
    room('滨海大厦前庭', -435, 765, 0.6, grove(8.5, 9, 6, ['royal', 'camphor']));
    warnings.rooms = rooms; }
  // ---------------------------------------------------------------- villa gardens: a clipped front hedge with a gap for the path, pots by the gate, a tea table on every other lawn
  { const r5 = makeRng(8080); let k = 0; for (const b of MAP.buildings) {
    if (b.kind !== 'villa' && b.kind !== 'townhouse' || b.landmark || b.base > 0.5) continue; const n = b.poly.length; let cx = 0, cz = 0, best = null; for (const [x, z] of b.poly) { cx += x / n; cz += z / n; }
    for (let i = 0; i < n; i++) { const [ax, az] = b.poly[i], [bx, bz] = b.poly[(i + 1) % n], l = Math.hypot(bx - ax, bz - az); if (l < 6) continue; const dx = (bx - ax) / l, dz = (bz - az) / l, mx = (ax + bx) / 2, mz = (az + bz) / 2; let nx = -dz, nz = dx; if ((mx - cx) * nx + (mz - cz) * nz < 0) { nx = -nx; nz = -nz; } if (mapq.surfaceAt(mx + nx * 5, mz + nz * 5) !== 'grass') continue; const e = mapq.nearestEdge(mx, mz), sc = l * 0.4 - e.dist + ((e.x - mx) * nx + (e.z - mz) * nz) / (e.dist || 1) * 8; if (!best || sc > best.sc) best = { sc, mx, mz, dx, dz, nx, nz, l }; }
    if (!best) continue; const { mx, mz, dx, dz, nx, nz, l } = best, at = (u, v) => [mx + dx * u + nx * v, mz + dz * u + nz * v], D = 6.2, half = Math.min(9, l / 2 + 1), along = yawTo(dx, dz) + Math.PI / 2, kind = r5() < 0.4 ? 'bougainhedge' : 'hedge', lawn = (p) => mapq.surfaceAt(...p) === 'grass'; k++;
    for (let u = -half; u <= half; u += 2.02) { if (Math.abs(u) < 1.5) continue; const p = at(u, D); if (lawn(p)) put(kind, ...p, along, { r: 0.45, walk: false }); }
    for (const u of [-1.7, 1.7]) { const p = at(u, D - 1); if (lawn(p)) put('broad', ...p, r5() * TAU, { tint: 'leaf' }); } for (let i = 0; i < 4; i++) { const p = at((i - 1.5) * l / 4.5, 1.6); if (lawn(p)) put(r5.pick(['blooms', 'strap', 'bougain', 'blooms']), ...p, r5() * TAU, { s: r5.range(0.8, 1.2), tint: 'leaf' }); }
    if (k % 2) { const p = at(half * 0.55, 3.8); if (lawn(p) && !touches(...p, 1.6, ROAD | BUILD | WET | TAKEN | KEEP)) { put('parasol', ...p, r5() * TAU, { tint: r5.pick(['#f3efe4', '#2f8f6d', '#c94f7c', '#2f6fb0']) }); put('table', ...p, 0, { over: true, nomark: true }); for (let i = 0; i < 3; i++) { const q = i * 2.1 + 0.4; put('stool', p[0] + Math.cos(q) * 0.98, p[1] + Math.sin(q) * 0.98, q, { over: true, nomark: true, tint: '#f3efe4' }); } } } } }
  { const n = {}; for (const it of items) if (it.kind === 'bike' && it.row && ((it.row * 7) % 6 === 0)) { it.kind = 'whalee'; n[it.row] = 1; } }

  return { items, plates, ramps, caps, photoSpots, gates, signals, warnings, raster: { data: R, W, H, X0, Z0 }, cell, touches };
}
