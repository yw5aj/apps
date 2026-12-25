// Lane graph built from MAP.nodes / MAP.edges: every lane and every turn through a junction is a "segment" with its own
// arc-length parametrisation. Ambient cars ride segments; signals, conflicts and priorities live on the nodes.
// Right-hand traffic: the right of a heading (fx,fz) is (-fz, fx).
import { clamp } from '../core/util.js';

const RANK = { primary: 4, secondary: 3, street: 2, service: 1, path: 0 };
const TMP = { x: 0, z: 0, fx: 0, fz: 1 };

export function polyCum(pts) { const c = new Float32Array(pts.length); for (let i = 1; i < pts.length; i++) c[i] = c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return c; }

/** Sub-polyline between arc lengths a..b. */
export function cutPoly(pts, a, b) {
  const cum = polyCum(pts), L = cum[cum.length - 1]; a = clamp(a, 0, L); b = clamp(b, a, L);
  const at = (s) => { let i = 1; while (i < cum.length - 1 && cum[i] < s) i++; const k = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]; };
  const out = [at(a)]; for (let i = 0; i < pts.length; i++) if (cum[i] > a + 0.05 && cum[i] < b - 0.05) out.push(pts[i]); out.push(at(b)); return out;
}

/** Offset to the right by d with mitred joints (clamped so tight bends do not spike). */
export function offsetPoly(pts, d) {
  const n = pts.length, out = [];
  for (let i = 0; i < n; i++) {
    const p = pts[Math.max(0, i - 1)], q = pts[i], r = pts[Math.min(n - 1, i + 1)];
    let ax = q[0] - p[0], az = q[1] - p[1], bx = r[0] - q[0], bz = r[1] - q[1]; const la = Math.hypot(ax, az), lb = Math.hypot(bx, bz);
    if (la < 1e-6) { ax = bx / lb; az = bz / lb; } else { ax /= la; az /= la; } if (lb < 1e-6) { bx = ax; bz = az; } else { bx /= lb; bz /= lb; }
    let tx = ax + bx, tz = az + bz; const tl = Math.hypot(tx, tz); if (tl < 0.2) { tx = bx; tz = bz; } else { tx /= tl; tz /= tl; }
    const m = 1 / Math.max(0.55, tx * bx + tz * bz); out.push([q[0] - tz * d * m, q[1] + tx * d * m]);
  }
  return out;
}

/** Corner cutting that keeps the ends; turns polyline vertices into drivable bends. */
function roundCorners(pts, r = 5) {
  if (pts.length < 3) return pts; const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i - 1], q = pts[i], s = pts[i + 1], la = Math.hypot(q[0] - p[0], q[1] - p[1]), lb = Math.hypot(s[0] - q[0], s[1] - q[1]); if (la < 0.01 || lb < 0.01) continue;
    const c = ((q[0] - p[0]) * (s[0] - q[0]) + (q[1] - p[1]) * (s[1] - q[1])) / (la * lb); if (c > 0.999) { out.push(q); continue; }
    const t = Math.min(r * (1.4 - c * 0.6), la * 0.45, lb * 0.45), a = [q[0] + (p[0] - q[0]) * t / la, q[1] + (p[1] - q[1]) * t / la], b = [q[0] + (s[0] - q[0]) * t / lb, q[1] + (s[1] - q[1]) * t / lb];
    const N = c > 0.9 ? 3 : 6; for (let k = 0; k <= N; k++) { const u = k / N, w = 1 - u; out.push([w * w * a[0] + 2 * w * u * q[0] + u * u * b[0], w * w * a[1] + 2 * w * u * q[1] + u * u * b[1]]); }
  }
  out.push(pts[pts.length - 1]); return out;
}

/** Position + unit tangent at arc length s of a segment (extrapolates past the ends). */
export function segAt(seg, s, out = TMP) {
  const { xs, zs, cum } = seg, n = xs.length; let lo = 1, hi = n - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < s) lo = m + 1; else hi = m; }
  const i = lo, d = cum[i] - cum[i - 1] || 1e-6, fx = (xs[i] - xs[i - 1]) / d, fz = (zs[i] - zs[i - 1]) / d, k = s - cum[i - 1];
  out.x = xs[i - 1] + fx * k; out.z = zs[i - 1] + fz * k; out.fx = fx; out.fz = fz; return out;
}

function fillSeg(seg, pts) {
  const clean = [pts[0]]; for (const p of pts) { const q = clean[clean.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.02) clean.push(p); }
  if (clean.length < 2) clean.push([clean[0][0] + 0.05, clean[0][1]]);
  const n = clean.length; seg.xs = new Float32Array(n); seg.zs = new Float32Array(n); for (let i = 0; i < n; i++) { seg.xs[i] = clean[i][0]; seg.zs[i] = clean[i][1]; }
  seg.cum = polyCum(clean); seg.len = seg.cum[n - 1];
  // Tightest bend → speed cap. Heading change over ±3 m windows so vertex noise does not matter.
  let k = 0; const a = { x: 0, z: 0, fx: 0, fz: 0 }, b = { ...a }; for (let s = 0; s <= seg.len; s += 1.5) { segAt(seg, Math.max(0, s - 2.5), a); segAt(seg, Math.min(seg.len, s + 2.5), b); const w = Math.min(seg.len, s + 2.5) - Math.max(0, s - 2.5); if (w > 2) k = Math.max(k, Math.abs(Math.atan2(a.fx * b.fz - a.fz * b.fx, a.fx * b.fx + a.fz * b.fz)) / w); }
  seg.kappa = k; seg.vmax = Math.max(3.2, Math.sqrt(2.6 / Math.max(k, 1e-4))); return seg;
}

const bez = (a, ta, b, tb, n) => { // cubic with handles scaled by the turn, so 90° turns are near-circular arcs
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]), c = ta[0] * tb[0] + ta[1] * tb[1], h = d * (c < -0.7 ? 0.95 : 0.36 + 0.05 * (1 - c)), out = [];
  for (let i = 0; i <= n; i++) { const u = i / n, w = 1 - u, A = w * w * w, B = 3 * w * w * u, C = 3 * w * u * u, D = u * u * u; out.push([A * a[0] + B * (a[0] + ta[0] * h) + C * (b[0] - tb[0] * h) + D * b[0], A * a[1] + B * (a[1] + ta[1] * h) + C * (b[1] - tb[1] * h) + D * b[1]]); }
  return out;
};

export function createLaneGraph(MAP) {
  const nodes = new Map(), links = [], segs = []; const roads = new Map((MAP.roads || []).map((r) => [r.id, r]));
  for (const n of MAP.nodes) nodes.set(n.id, { id: n.id, x: n.x, z: n.z, signal: !!n.signal, ref: n, in: [], out: [], conns: [], res: [], edges: [], group: null });
  for (const e of MAP.edges) {
    if (!(e.len > 0.5) || !nodes.has(e.a) || !nodes.has(e.b)) continue; const road = roads.get(e.road) || {}; const cls = road.cls || 'street'; if (cls === 'path') continue;
    const F = e.lanesF || 0, B = e.lanesB || 0, tot = Math.max(1, F + B), med = F && B ? e.median || 0 : 0, G = 0.35; nodes.get(e.a).edges.push(e); nodes.get(e.b).edges.push(e);
    for (const dir of [1, -1]) {
      const lanes = dir > 0 ? F : B, other = dir > 0 ? B : F; if (!lanes) continue; const laneW = other ? (e.width / 2 - G - med / 2) / lanes : (e.width - 2 * G) / lanes;
      links.push({ id: links.length, edge: e, dir, lanes, laneW, half: e.width / 2, divider: other ? med / 2 : -e.width / 2 + G, from: nodes.get(dir > 0 ? e.a : e.b), to: nodes.get(dir > 0 ? e.b : e.a),
        center: dir > 0 ? e.pts : [...e.pts].reverse(), len: e.len, speed: e.speed || 12, cls, rank: RANK[cls] ?? 2, tunnel: !!(e.tunnel || road.tunnel), oneway: !other, segs: [], stops: [], twin: null, name: road.name || '' });
    }
  }
  for (const l of links) { l.from.out.push(l); l.to.in.push(l); } for (const l of links) l.twin = links.find((m) => m !== l && m.edge === l.edge) || null;
  // Heading of a link where it meets a node, measured 8 m out so tiny kinks at the node do not matter.
  const endDir = (l, atEnd) => { const p = l.center, c = polyCum(p), L = c[c.length - 1], w = Math.min(8, L); const cut = atEnd ? cutPoly(p, L - w, L) : cutPoly(p, 0, w); const a = cut[0], b = cut[cut.length - 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
  for (const l of links) { l.dirIn = endDir(l, false); l.dirOut = endDir(l, true); }
  for (const n of nodes.values()) {
    n.arms = new Set(n.edges.map((e) => e.id)).size; n.isJunction = n.arms > 2 || n.signal; n.rank = Math.max(0, ...n.in.map((l) => l.rank), ...n.out.map((l) => l.rank));
    // How far back lanes stop: half the width of whatever crosses, seen at that angle.
    n.setback = (l, atEnd) => { const d = atEnd ? l.dirOut : [-l.dirIn[0], -l.dirIn[1]]; let r = n.arms > 2 ? 3 : 2.5; for (const o of [...n.in, ...n.out]) { if (o.edge === l.edge) continue; const e = n.in.includes(o) ? o.dirOut : o.dirIn, sin = Math.abs(d[0] * e[1] - d[1] * e[0]); if (n.arms <= 2) r = Math.max(r, Math.min(7, 3 + sin * 6)); else { if (sin > 0.35) r = Math.max(r, o.half + 3.2); const s = n.in.includes(o) ? -1 : 1, away = -(d[0] * e[0] + d[1] * e[1]) * s; if (away > 0.35) r = Math.max(r, Math.min(26, (l.half + o.half * 0.8) / Math.max(0.25, sin))); } } return r; };
  }
  const mk = (o) => { const s = { id: segs.length, cars: [], next: [], prev: [], ...o }; segs.push(s); return s; };
  for (const l of links) {
    const cum = polyCum(l.center), L = cum[cum.length - 1]; let a = l.from.setback(l, false), b = l.to.setback(l, true); const cap = L * 0.44; a = Math.min(a, cap); b = Math.min(b, cap);
    const mid = roundCorners(cutPoly(l.center, a, L - b), 6); l.trimA = a; l.trimB = b;
    for (let i = 0; i < l.lanes; i++) { const off = l.divider + (i + 0.5) * l.laneW; l.segs.push(fillSeg(mk({ kind: 'lane', link: l, lane: i, node: l.to, off, speed: l.speed, kerb: l.half - off, inner: l.oneway ? off + l.half : off - l.divider }), offsetPoly(mid, off))); }
  }
  // Connectors.
  const turnOf = (a, b) => Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]); // + = right (z is south)
  const endPose = (seg, end) => { const p = segAt(seg, end ? seg.len : 0, {}); return [[p.x, p.z], [p.fx, p.fz]]; };
  const connect = (n, a, b, turn) => {
    if (a.next.some((c) => c.to === b)) return; const [p, tp] = endPose(a, true), [q, tq] = endPose(b, false); const kind = Math.abs(turn) > 2.6 ? 'u' : turn > 0.45 ? 'right' : turn < -0.45 ? 'left' : 'straight';
    const c = fillSeg(mk({ kind: 'conn', node: n, from: a, to: b, turn: kind, angle: turn, link: b.link, lane: b.lane, speed: Math.min(a.link.speed, b.link.speed), conflicts: null }), bez(p, tp, q, tq, kind === 'straight' ? 6 : 12));
    c.speed = Math.min(c.speed, Math.max(kind === 'u' ? 2.6 : 4, c.vmax)); a.next.push(c); b.prev.push(c); n.conns.push(c); c.next.push(b); c.prev.push(a);
  };
  for (const n of nodes.values()) for (const l of n.in) {
    const outs = n.out.filter((o) => o.edge !== l.edge).map((o) => ({ o, t: turnOf(l.dirOut, o.dirIn) })).filter((o) => Math.abs(o.t) < 2.75); if (!outs.length) for (const o of n.out) outs.push({ o, t: o.edge === l.edge ? -Math.PI : turnOf(l.dirOut, o.dirIn) });
    for (const { o, t } of outs) {
      const N = l.lanes, M = o.lanes;
      if (t > 0.45) connect(n, l.segs[N - 1], o.segs[M - 1], t); else if (t < -0.45) { connect(n, l.segs[0], o.segs[0], t); if (N > 2 && M > 1) connect(n, l.segs[1], o.segs[1], t); }
      else for (let i = 0; i < N; i++) connect(n, l.segs[i], o.segs[Math.max(0, Math.min(M - 1, N - 1 - i < M ? M - 1 - (N - 1 - i) : 0))], t); // keep kerb alignment
    }
    // No lane may be a trap: give an orphan lane the nearest-angle exit.
    if (outs.length) for (let i = 0; i < l.lanes; i++) if (!l.segs[i].next.length) { const best = i === 0 ? outs.reduce((a, b) => (b.t < a.t ? b : a)) : outs.reduce((a, b) => (b.t > a.t ? b : a)); connect(n, l.segs[i], best.o.segs[clamp(i, 0, best.o.lanes - 1)], best.t); }
  }
  for (const s of segs) if (s.kind === 'lane') s.dead = !s.next.length;
  // Two connectors conflict when their centrelines come within a car's width. Lazily computed per connector.
  const P = {}, Q = {};
  const conflictsOf = (c) => {
    if (c.conflicts) return c.conflicts; c.conflicts = new Map();
    for (const d of c.node.conns) {
      if (d === c || d.from === c.from) continue; let first = -1, last = -1, dl = -1; // from the same lane they only diverge: car-following covers it
      for (let s = 0; s <= c.len; s += 1) { segAt(c, s, P); for (let u = 0; u <= d.len; u += 1) { segAt(d, u, Q); if ((P.x - Q.x) ** 2 + (P.z - Q.z) ** 2 < 6.6) { if (first < 0) first = s; last = s; dl = Math.max(dl, u); } } }
      if (first >= 0) c.conflicts.set(d, { first, last, otherLast: dl });
    }
    return c.conflicts;
  };
  // Signal nodes of one big crossing (dual carriageways) act together.
  const sig = [...nodes.values()].filter((n) => n.signal); let g = 0;
  for (const n of sig) if (!n.group) { const q = [n]; n.group = { id: g++, nodes: q, x: 0, z: 0 }; for (let i = 0; i < q.length; i++) for (const m of sig) if (!m.group && Math.hypot(m.x - q[i].x, m.z - q[i].z) < 34) { m.group = n.group; q.push(m); } for (const m of q) { n.group.x += m.x / q.length; n.group.z += m.z / q.length; } }
  for (const n of sig) { // main axis of the crossing = heading of its widest arm
    const arms = n.group.nodes.flatMap((m) => m.in); const main = arms.reduce((a, b) => (b.rank * 10 + b.half > a.rank * 10 + a.half ? b : a), arms[0]); if (main) n.group.axis = Math.atan2(main.dirOut[0], main.dirOut[1]);
  }
  const phaseOf = (link) => { const n = link.to; if (!n.group) return 0; const a = Math.atan2(link.dirOut[0], link.dirOut[1]) - (n.group.axis || 0); return Math.abs(Math.cos(a)) >= Math.SQRT1_2 ? 0 : 1; };
  for (const l of links) l.phase = l.to.signal ? phaseOf(l) : 0;
  /** Built-in signal clock, used when props has none. 30 s green per axis, 3 s amber, 2 s all red. */
  const clockState = (link, t) => { const C = 62, u = (((t + link.to.group.id * 17.3 - link.phase * 31) % C) + C) % C; return u < 25 ? 'g' : u < 28 ? 'y' : 'r'; };
  for (const st of MAP.stops || []) {
    let best = null; for (const l of links) { if (l.rank < 2 && !l.name) continue; const s = l.segs[l.lanes - 1]; for (let u = 14; u < s.len - 14; u += 4) { segAt(s, u, P); const d = Math.hypot(P.x - st.x, P.z - st.z) + ((st.x - P.x) * -P.fz + (st.z - P.z) * P.fx < 0 ? 12 : 0); if (d < 26 && (!best || d < best.d)) best = { d, l, s: u, name: st.name }; } }
    if (best) best.l.stops.push({ s: best.s, name: best.name });
  }
  const laneSegs = segs.filter((s) => s.kind === 'lane');
  // Coarse spatial index for "which lane is here".
  const CELL = 40, grid = new Map(); const gk = (x, z) => Math.floor(x / CELL) * 4099 + Math.floor(z / CELL);
  for (const s of laneSegs) for (let u = 0; ; u += 10) { segAt(s, Math.min(u, s.len), P); const k = gk(P.x, P.z); let c = grid.get(k); if (!c) grid.set(k, c = new Set()); c.add(s); if (u >= s.len) break; }
  for (const s of laneSegs) { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let k = 0; k < s.xs.length; k++) { a = Math.min(a, s.xs[k]); b = Math.max(b, s.xs[k]); c = Math.min(c, s.zs[k]); d = Math.max(d, s.zs[k]); } s.box = [a, b, c, d]; s.asked = 0; } let asked = 0;
  /** Closest lane position. If yaw is given, lanes pointing the wrong way cost extra. */
  const nearestLane = (x, z, yaw, r = 40, filter) => {
    let bs = null, bk = 0, bt = 0, bd = 1e9; const R = Math.ceil(r / CELL), hx = yaw === undefined ? 0 : Math.sin(yaw), hz = yaw === undefined ? 0 : Math.cos(yaw), me = ++asked;
    for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) { const cell = grid.get(gk(x + i * CELL, z + j * CELL)); if (cell) for (const s of cell) {
      if (s.asked === me) continue; s.asked = me; const b = s.box, ox = Math.max(b[0] - x, 0, x - b[1]), oz = Math.max(b[2] - z, 0, z - b[3]); if (ox * ox + oz * oz >= bd * bd || (filter && !filter(s))) continue;   // hundreds of calls per planned route: no allocation in here
      for (let k = 1; k < s.xs.length; k++) { const ax = s.xs[k - 1], az = s.zs[k - 1], dx = s.xs[k] - ax, dz = s.zs[k] - az, L = dx * dx + dz * dz || 1e-9, t = clamp(((x - ax) * dx + (z - az) * dz) / L), ex = x - ax - dx * t, ez = z - az - dz * t; let d = Math.sqrt(ex * ex + ez * ez); if (d >= bd) continue; if (yaw !== undefined) d += (1 - (dx * hx + dz * hz) / Math.sqrt(L)) * 6; if (d < bd) { bd = d; bs = s; bk = k; bt = t; } }
    } }
    if (!bs) return null; const ax = bs.xs[bk - 1], az = bs.zs[bk - 1], dx = bs.xs[bk] - ax, dz = bs.zs[bk] - az, l = Math.sqrt(dx * dx + dz * dz || 1e-9), px = ax + dx * bt, pz = az + dz * bt, best = { seg: bs, s: bs.cum[bk - 1] + bt * l, x: px, z: pz, dist: Math.hypot(x - px, z - pz), lat: ((x - px) * -dz + (z - pz) * dx) / l, fx: dx / l, fz: dz / l };
    return best && best.dist <= r ? best : null;
  };
  return { nodes, links, segs, laneSegs, segAt, conflictsOf, clockState, nearestLane, turnOf };
}
