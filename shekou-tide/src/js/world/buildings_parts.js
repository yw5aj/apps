// Reusable pieces: façade runs along (curved) walls, balconies, shopfronts, roofs, parapets, rooftop clutter.
import { insetPoly, triangulate, orient, polyArea } from './geo.js';
import { pointInPoly, clamp } from '../core/util.js';
import { ST, S, SCR, PAT, EM, frame, tint, shadeOf } from './buildings_write.js';
import { SIGNS, SIGN_ROOM, BLADES, signRect, bladeRect, roofRect, extraRect, wideRect, EXTRA } from './buildings_atlas.js';

/** Split an oriented footprint into chains: straight walls, or smooth curves whose turns stay below `maxTurn`. */
export function makeChains(poly, maxTurn = 0.5) {
  const n = poly.length, E = poly.map((a, i) => { const b = poly[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6; return { x: a[0], z: a[1], ex: b[0], ez: b[1], tx: (b[0] - a[0]) / L, tz: (b[1] - a[1]) / L, L }; });
  const turn = (i) => { const p = E[(i + n - 1) % n], q = E[i]; return Math.atan2(p.tx * q.tz - p.tz * q.tx, p.tx * q.tx + p.tz * q.tz); };   // at vertex i
  const hard = E.map((_, i) => Math.abs(turn(i)) > maxTurn); let start = hard.indexOf(true); const closed = start < 0; if (closed) start = 0; const out = []; let cur = null;
  for (let k = 0; k < n; k++) {
    const i = (start + k) % n; if (!cur || (hard[i] && k > 0)) { cur = { segs: [], L: 0, closed }; out.push(cur); }
    const e = E[i], s = { ...e, nx: -e.tz, nz: e.tx, s0: cur.L, idx: i }; s.ax = s.bx = s.nx; s.az = s.bz = s.nz;
    const p = cur.segs.at(-1); if (p) { const mx = p.nx + s.nx, mz = p.nz + s.nz, l = Math.hypot(mx, mz) || 1; p.bx = s.ax = mx / l; p.bz = s.az = mz / l; } cur.segs.push(s); cur.L += e.L;
  }
  for (const c of out) {
    const f = c.segs[0], l = c.segs.at(-1); if (closed) { const mx = f.nx + l.nx, mz = f.nz + l.nz, q = Math.hypot(mx, mz) || 1; f.ax = l.bx = mx / q; f.az = l.bz = mz / q; }
    c.straight = c.segs.length === 1; const m = at(c, c.L / 2); c.mx = m.x; c.mz = m.z; c.nx = m.nx; c.nz = m.nz;
  }
  return out;
}
export function at(c, s) {
  s = clamp(s, 0, c.L); let g = c.segs[0]; for (const q of c.segs) if (q.s0 <= s + 1e-6) g = q; const t = s - g.s0, k = t / g.L; let nx = g.ax + (g.bx - g.ax) * k, nz = g.az + (g.bz - g.az) * k; const l = Math.hypot(nx, nz) || 1;
  return { x: g.x + g.tx * t, z: g.z + g.tz * t, nx: nx / l, nz: nz / l, tx: nz / l, tz: -nx / l };
}
/** Straight frame spanning s0..s1 of a chain (the chord on curves). */
export function frameOn(c, s0, s1, y = 0) { const a = at(c, s0), b = at(c, s1), L = Math.hypot(b.x - a.x, b.z - a.z) || 1; const f = frame(a.x, a.z, (b.x - a.x) / L, (b.z - a.z) / L, y); f.L = L; return f; }
/** Parallel copy of part of a straight chain moved inwards by d. */
export function shiftChain(c, d, s0 = 0, s1 = c.L) {
  const a = at(c, s0), n = c.segs[0], g = { ...n, x: a.x - n.nx * d, z: a.z - n.nz * d, L: s1 - s0, s0: 0, ex: undefined, ez: undefined }; g.ax = g.bx = n.nx; g.az = g.bz = n.nz;
  const m = { x: g.x + g.tx * g.L / 2, z: g.z + g.tz * g.L / 2 }; return { segs: [g], L: g.L, straight: true, mx: m.x, mz: m.z, nx: n.nx, nz: n.nz };
}

/** Emit a façade run: n bays × nf floors between s0 and s1. Each run gets its own column numbers so windows never repeat. */
export function run(B, c, s0, s1, y0, y1, type, n, nf, { shade = 1, v0 = 0, room = 0 } = {}) {
  n = Math.max(1, Math.round(n)); const base = B.col; B.col += Math.ceil((n + 1) / 60) * 60; if (!B.W.shell || s1 - s0 < 0.02 || y1 <= y0) return;
  const px = (g, s) => s >= g.s0 + g.L - 1e-4 && g.ex !== undefined ? g.ex : g.x + g.tx * (s - g.s0), pz = (g, s) => s >= g.s0 + g.L - 1e-4 && g.ez !== undefined ? g.ez : g.z + g.tz * (s - g.s0), cw = (s1 - s0) / n, ch = (y1 - y0) / nf;
  for (const g of c.segs) {
    const a = Math.max(s0, g.s0), b = Math.min(s1, g.s0 + g.L); if (b - a < 0.01) continue; const ka = (a - g.s0) / g.L, kb = (b - g.s0) / g.L, dx = g.bx - g.ax, dz = g.bz - g.az;
    B.W.wall(px(g, a), pz(g, a), px(g, b), pz(g, b), y0, y1, g.ax + dx * ka, g.az + dz * ka, g.ax + dx * kb, g.az + dz * kb, type, B.id, base, shade + room * 2, (a - s0) / cw, (b - s0) / cw, v0, v0 + nf, cw, ch);
  }
}
/** Lay tokens [{t, w, ...}] along s0..s1, stretched to fit. */
export function layTokens(list, s0, s1) { const W = list.reduce((a, t) => a + t.w, 0), k = (s1 - s0) / W; let s = s0; return list.map((t) => { const q = { ...t, s0: s, s1: s + t.w * k }; s = q.s1; return q; }); }

// ── balconies ──
const arc = (cx, cz, a0, a1, r, seg) => { const o = []; for (let i = 0; i <= seg; i++) { const a = a0 + (a1 - a0) * i / seg; o.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } return o; };
/** Outline of a balcony in (u,o) wall coordinates, left → right. */
function profile(L, d, shape) {
  if (shape === 'round') { const r = Math.min(d * 0.85, L * 0.4); return [[0, 0], [0, d - r], ...arc(r, d - r, Math.PI, Math.PI / 2, r, 3).slice(1), ...arc(L - r, d - r, Math.PI / 2, 0, r, 3), [L, 0]]; }
  if (shape === 'bow') { const o = [[0, 0]]; for (let i = 0; i <= 6; i++) { const t = i / 6; o.push([L * t, d * (0.45 + 0.55 * Math.sin(Math.PI * t))]); } o.push([L, 0]); return o; }
  if (shape === 'skew') return [[0, 0], [0, d * 0.5], [L * 0.3, d], [L, d], [L, 0]];
  return [[0, 0], [0, d], [L, d], [L, 0]];
}
/** A stack of identical balconies at heights ys. rail: 'glass' | 'solid' | 'rail' | 'half'. */
export function balconyStack(W, c, s0, s1, ys, { depth = 1.5, shape = 'rect', rail = 'glass', slab = ST.white, solid = ST.white, glass = [150, 190, 190], metal = [70, 74, 78], slabH = 0.16, lamp = null } = {}) {
  const F = frameOn(c, s0, s1), P = profile(F.L, depth, shape).map(([u, o]) => [F.ox + F.tx * u + F.nx * o, F.oz + F.tz * u + F.nz * o]), n = P.length, N = [], walled = rail === 'solid' || rail === 'half', e = 0.1, slabTop = shadeOf(slab, 0.8), slabLow = shadeOf(slab, 0.92), innerSt = shadeOf(solid, 0.9);
  for (let i = 0; i < n - 1; i++) { const a = P[i], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; N.push([-(b[1] - a[1]) / L, 0, (b[0] - a[0]) / L]); }
  const up = [0, 1, 0], edge = walled ? solid : slab, lift = rail === 'solid' ? 0.95 : rail === 'half' ? 0.45 : 0.04;
  ys.forEach((y, f) => {
    const y0 = y - slabH, y1 = y + lift;
    for (let i = 0; i < n - 1; i++) {
      const a = P[i], b = P[i + 1], q = N[i]; W.dquad([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], q, edge);
      if (walled) { const ax = a[0] - q[0] * e, az = a[1] - q[2] * e, bx = b[0] - q[0] * e, bz = b[1] - q[2] * e; W.dquad([[bx, y, bz], [ax, y, az], [ax, y1, az], [bx, y1, bz]], [-q[0], 0, -q[2]], innerSt); W.dquad([[a[0], y1, a[1]], [b[0], y1, b[1]], [bx, y1, bz], [ax, y1, az]], up, solid); }
      if (rail === 'glass' || rail === 'half') W.pane(a, b, y1, y + 1.08, SCR.glass, glass, 0.32); else if (rail === 'rail') W.pane(a, b, y, y + 1.08, SCR.rail, metal, 1);
    }
    W.fan(P, y, 1, slabTop); W.fan(P, y0, -1, slabLow);
    if (lamp && lamp(f)) W.box({ ...F, y: y0 - 0.05 }, F.L / 2 - 0.14, F.L / 2 + 0.14, 0, 0.05, depth * 0.5 - 0.14, depth * 0.5 + 0.14, ST.lampWarm, 61);
  });
}
/** Slab bands that wrap a whole footprint, with rounded outer corners: the sweeping white ribbons of newer seaside towers. */
export function ringStack(W, poly, ys, { out = 1.3, slabH = 0.5, up = 0.12, st = ST.white, glass = null, seg = 3, wave = null } = {}) {
  const n = poly.length, I = [], O = [], topSt = shadeOf(st, 0.85);
  for (let i = 0; i < n; i++) {
    const a = poly[(i + n - 1) % n], b = poly[i], c = poly[(i + 1) % n], l1 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, l2 = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, n1 = [-(b[1] - a[1]) / l1, (b[0] - a[0]) / l1], n2 = [-(c[1] - b[1]) / l2, (c[0] - b[0]) / l2];
    const convex = (b[0] - a[0]) * n2[0] + (b[1] - a[1]) * n2[1] > 0, dt = n1[0] * n2[0] + n1[1] * n2[1];
    if (convex && dt < 0.95) for (let k = 0; k <= seg; k++) { const t = k / seg, x = n1[0] * (1 - t) + n2[0] * t, z = n1[1] * (1 - t) + n2[1] * t, l = Math.hypot(x, z) || 1; I.push(b); O.push([x / l, z / l]); }
    else { const k = 1 / Math.max(0.5, 1 + dt); I.push(b); O.push([(n1[0] + n2[0]) * k, (n1[1] + n2[1]) * k]); }
  }
  const m = I.length, Q = new Array(m);
  ys.forEach((y, f) => {
    const d = out * (wave ? wave(f) : 1), y0 = y - slabH, y1 = y + up; for (let i = 0; i < m; i++) Q[i] = [I[i][0] + O[i][0] * d, I[i][1] + O[i][1] * d];
    for (let i = 0; i < m; i++) {
      const j = (i + 1) % m, a = Q[i], b = Q[j], p = I[i], r = I[j], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.01) continue; const q = [-(b[1] - a[1]) / L, 0, (b[0] - a[0]) / L];
      W.dquad([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], q, st); W.dquad([[p[0], y0, p[1]], [r[0], y0, r[1]], [b[0], y0, b[1]], [a[0], y0, a[1]]], [0, -1, 0], st); W.dquad([[a[0], y1, a[1]], [b[0], y1, b[1]], [r[0], y1, r[1]], [p[0], y1, p[1]]], [0, 1, 0], topSt);
      if (glass) W.pane([a[0] - q[0] * 0.08, a[1] - q[2] * 0.08], [b[0] - q[0] * 0.08, b[1] - q[2] * 0.08], y1, y + 1.12, SCR.glass, glass, 0.3);
    }
  });
}
/** Thin band that follows a footprint at each height (string courses, LED edges, copings). */
export function bandStack(W, poly, ys, o, h, st, top = true) {
  const q = insetPoly(poly, -o); if (!q) return; const n = poly.length;
  for (const y of ys) for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = q[i], b = q[j], A = poly[i], C = poly[j], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.05) continue;
    W.dquad([[a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + h, b[1]], [a[0], y + h, a[1]]], [-(b[1] - a[1]) / L, 0, (b[0] - a[0]) / L], st); W.dquad([[A[0], y, A[1]], [C[0], y, C[1]], [b[0], y, b[1]], [a[0], y, a[1]]], [0, -1, 0], st);
    if (top) W.dquad([[a[0], y + h, a[1]], [b[0], y + h, b[1]], [C[0], y + h, C[1]], [A[0], y + h, A[1]]], [0, 1, 0], st);
  }
}

// ── roofs ──
export function flatRoof(B, poly, y, type = 'roof', down = false) {
  if (!B.W.shell) return; const t = triangulate(poly); let idx = t.idx; if (down) { idx = []; for (let i = 0; i < t.idx.length; i += 3) idx.push(t.idx[i], t.idx[i + 2], t.idx[i + 1]); }
  B.W.roofTris(t.pts.map(([x, z]) => [x, y, z]), idx, [0, down ? -1 : 1, 0], type, B.id, B.obb.cx, B.obb.cz, 1, B.obb.ux, B.obb.uz);
}
/** Parapet: outer face, inner face and coping. Returns the inner outline. */
export function parapet(B, poly, y, h = 1.1, { t = 0.22, type = 'blank', st = ST.white, inner = 'blank' } = {}) {
  const inn = insetPoly(poly, t), W = B.W; if (!W.shell) return inn; for (const c of makeChains(poly)) run(B, c, 0, c.L, y, y + h, type, c.L / 3, 1); if (!inn) return null;
  for (const c of makeChains([...inn].reverse())) { for (const g of c.segs) W.wall(g.x, g.z, g.x + g.tx * g.L, g.z + g.tz * g.L, y, y + h, g.ax, g.az, g.bx, g.bz, inner, B.id, 0, 0.85, 0, g.L / 3, 0, 1, 3, h); }
  const n = poly.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = poly[i], b = poly[j], c = inn[j], d = inn[i]; W.dquad([[a[0], y + h, a[1]], [b[0], y + h, b[1]], [c[0], y + h, c[1]], [d[0], y + h, d[1]]], [0, 1, 0], st); } return inn;
}
export const rectPoly = (cx, cz, ux, uz, hx, hz) => orient([[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]].map(([a, b]) => [cx + a * ux - b * uz, cz + a * uz + b * ux]));
/** Small block on a roof (lift core, plant room), shrunk until it fits. Returns its polygon or null. */
export function roofBlock(B, poly, cx, cz, hx, hz, y, h, type = 'blank') {
  const o = B.obb; let r = null; for (let k = 0; k < 5; k++) { const q = rectPoly(cx, cz, o.ux, o.uz, hx, hz); if (q.every(([x, z]) => pointInPoly(x, z, poly))) { r = q; break; } hx *= 0.8; hz *= 0.8; } if (!r) return null;
  for (const c of makeChains(r)) run(B, c, 0, c.L, y, y + h, type, c.L / 3, Math.max(1, Math.round(h / 3))); flatRoof(B, r, y + h); return r;
}
/** Random points on a roof that keep clear of its edge and of blocks. */
export function roofSpots(poly, obb, rng, n, margin, avoid = []) {
  const inn = insetPoly(poly, margin), out = []; if (!inn) return out;
  for (let k = 0; k < n * 6 && out.length < n; k++) { const a = (rng() * 2 - 1) * obb.hx, b = (rng() * 2 - 1) * obb.hz, x = obb.cx + a * obb.ux - b * obb.uz, z = obb.cz + a * obb.uz + b * obb.ux; if (!pointInPoly(x, z, inn) || avoid.some((q) => q && pointInPoly(x, z, q)) || out.some((p) => (p[0] - x) ** 2 + (p[1] - z) ** 2 < 14)) continue; out.push([x, z]); }
  return out;
}
const SHED = tint([0.72, 0.68, 0.6]), PAD = S(70, 110, 84, 0.9);
export function roofClutter(B, poly, y, avoid, kind) {
  const W = B.W, q = B.q, o = B.obb, area = Math.abs(polyArea(poly)), n = Math.min(kind === 'office' ? 14 : 9, 2 + Math.floor(area / 90));
  for (const [x, z] of roofSpots(poly, o, q, n, 1.8, avoid)) {
    const f = frame(x, z, o.ux, o.uz, y), t = q();
    if (kind !== 'office') {
      if (t < 0.34) { W.box(f, -0.9, 0.9, 0, 0.4, -0.9, 0.9, ST.concrete, 29); W.cyl(x, z, 0.75, 0.75, y + 0.4, y + 2.3, ST.tank, 10); W.cyl(x, z, 0.75, 0.1, y + 2.3, y + 2.6, ST.tank, 10, false); }
      else if (t < 0.6) { W.slope(f, -1, 1, -0.8, 1.35, 0.7, 0.35, ST.solar); W.box(f, -1.1, 1.1, 1.3, 1.65, -1.05, -0.7, ST.tank, 63); W.box(f, -1, -0.95, 0, 1.3, -0.9, -0.85, ST.steel, 15); W.box(f, 0.95, 1, 0, 1.3, -0.9, -0.85, ST.steel, 15); }
      else if (t < 0.8 && kind === 'old') { W.box(f, -1.8, 1.8, 0, 2.2, -1.3, 1.3, SHED, 15); W.slope(f, -2.1, 2.1, -1.6, 2.7, 1.7, 2.2, q() < 0.6 ? ST.blueTin : ST.greyTin); W.box(f, -0.5, 0.4, 0, 1.9, 1.3, 1.34, ST.wood, 1); }
      else if (t < 0.9) { W.box(f, -1.6, 1.6, 0, 0.45, -0.5, 0.5, ST.concrete, 29); W.box(f, -1.5, 1.5, 0.4, 1, -0.4, 0.4, q() < 0.3 ? ST.flower : ST.leaf, 31); }
      else { W.cyl(x, z, 0.03, 0.02, y, y + 3.6, ST.steel, 4, false); W.box(f, -0.6, 0.6, 3.1, 3.14, -0.03, 0.03, ST.steel, 63); W.box(f, -0.4, 0.4, 3.45, 3.49, -0.03, 0.03, ST.steel, 63); }
    } else if (t < 0.45) { const w = 1.5 + q() * 1.3, h = 1.7 + q(); W.box(f, -w, w, 0.25, h, -1.1, 1.1, { ...ST.alu, pat: PAT.atlas }, 3, extraRect(EXTRA.vent)); W.box(f, -w, w, 0.25, h, -1.1, 1.1, ST.alu, 28); for (const s of [-0.5, 0.5]) W.cyl(x + o.ux * w * s, z + o.uz * w * s, 0.75, 0.68, y + h, y + h + 0.35, ST.dark, 10); }
    else if (t < 0.75) { const L = 2 + q() * 4; W.box(f, -L, L, 0.35, 1.05, -0.4, 0.4, ST.alu, 63); W.box(f, L - 0.8, L, 0.35, 1.9, -0.4, 0.4, ST.alu, 29); }
    else { W.box(f, -1.1, 1.1, 0, 1.5, -1.1, 1.1, ST.concrete, 29); W.box(f, -0.9, 0.9, 1.5, 1.55, -0.9, 0.9, ST.dark, 16); }
  }
}
export function beacons(B, poly, y) {
  const st = { ...ST.beacon, ph: B.seedF }, o = B.obb, W = B.W; let lo = null, hi = null, v0 = 1e9, v1 = -1e9; for (const p of poly) { const v = p[0] * o.ux + p[1] * o.uz; if (v < v0) { v0 = v; lo = p; } if (v > v1) { v1 = v; hi = p; } }
  for (const p of [lo, hi]) { const x = p[0] + (o.cx - p[0]) * 0.04, z = p[1] + (o.cz - p[1]) * 0.04; W.cyl(x, z, 0.06, 0.06, y, y + 1.6, ST.steel, 4, false); W.cyl(x, z, 0.32, 0.26, y + 1.6, y + 2.2, st, 6); }
}
export function helipad(B, x, z, y) { const W = B.W; W.cyl(x, z, 8, 8, y, y + 0.6, ST.concrete, 24); W.cyl(x, z, 7.6, 7.6, y + 0.6, y + 0.62, PAD, 24); const f = frame(x, z, B.obb.ux, B.obb.uz, y + 0.63); W.box(f, -2.4, -1.6, 0, 0.02, -3, 3, ST.white, 16); W.box(f, 1.6, 2.4, 0, 0.02, -3, 3, ST.white, 16); W.box(f, -1.6, 1.6, 0, 0.02, -0.4, 0.4, ST.white, 16); }

/** Channel letters standing on a roof edge or on a wall, lit at night. Shell level only. */
export function letters(B, c, sMid, y, h, off = 0.35, back = false, colour = [255, 244, 224]) {
  const i = B.nameIdx; if (B.lvl !== 'shell' || i < 0 || !c) return; let w = h * 512 / 96; if (w > c.L - 1) { w = c.L - 1; h = w * 96 / 512; } const s0 = clamp(sMid - w / 2, 0, c.L - w), F = frameOn(c, s0, s0 + w), mid = F.L / 2, st = S(...colour, 0.5, 0, PAT.cutout, EM.sign, 0.3), R = roofRect(i);
  if (back) B.W.box(F, mid - w / 2 - 0.5, mid + w / 2 + 0.5, y - 0.35, y + h + 0.35, 0, off - 0.06, ST.dark, 61);
  B.W.box(F, mid - w / 2, mid + w / 2, y, y + h, off - 0.02, off, st, 1, R); if (back) return; for (let k = 0; k < 5; k++) { const u = mid - w / 2 + w * (k + 0.5) / 5; B.W.box(F, u - 0.05, u + 0.05, y - 0.3, y + h * 0.9, off - 0.2, off - 0.08, ST.steel, 13); }
}

// ── shopfronts ──
const SIGN_GLOW = ['#ffcf8a', '#ffe2ae', '#ff9a6a', '#cfe4ff', '#ffb566'], AWN = [[190, 40, 36], [34, 110, 82], [36, 78, 140], [214, 148, 40]], CRATES = [S(40, 110, 170, 0.6), S(196, 60, 40, 0.6), S(150, 110, 70, 0.9), S(230, 180, 40, 0.6)], CREAM = S(236, 232, 222, 0.9), PAPER = S(255, 255, 255, 0.6, 0, PAT.atlas);
/** Shops between s0 and s1 at ground level: glass, pilasters, light-box signs, awnings, clutter. gh = clear storey height. */
export function shopfront(B, c, s0, s1, y, gh, { pil = 'stone' } = {}) {
  const W = B.W, L = s1 - s0, n = Math.max(1, Math.round(L / 5.4)), w = L / n, r = B.r, q = B.q, signH = Math.min(1.02, gh - 3.0), p = 0.22, g1 = y + gh - signH - 0.16;
  for (let i = 0; i < n; i++) {
    const a = s0 + i * w, b = a + w, k = B.signs[(B.signAt++) % B.signs.length], closed = r() < 0.09, flick = r();
    run(B, c, a, a + p, y, y + gh, pil, 1, 1); const cell = B.col; run(B, c, a + p, b - p, y, g1, closed ? 'shutter' : 'shop', w / 5, 1, { room: 1 + SIGN_ROOM[k] }); run(B, c, b - p, b, y, y + gh, pil, 1, 1); run(B, c, a + p, b - p, g1, y + gh, pil, w / 3, 1, { shade: 0.8 });
    if (B.fronts) { const e = at(c, (a + b) / 2); B.fronts.push({ x: e.x, z: e.z, nx: e.nx, nz: e.nz, y, w: w - 2 * p, h: g1 - y, closed, rank: (Math.round(cell / 60) * 7 + B.id * 5) % 17 / 17 }); }   // rank: the façade shader works out the same number (uSeason)
    if (B.lvl === 'shell') {
      const F = frameOn(c, a, b), sw = Math.min(w - 0.3, signH * 5.33), m = F.L / 2; W.box(F, m - sw / 2, m + sw / 2, g1 + 0.08, g1 + 0.08 + sw / 5.33, 0, 0.24, S(200, 200, 200, 0.45, 0, PAT.atlas, closed ? EM.none : EM.sign, flick < 0.05 ? 1 : flick * 0.9), 61, signRect(k));
      if (!closed && i % 2 === 0) { const e = at(c, (a + b) / 2); B.glow(e.x + e.nx * 2, e.z + e.nz * 2, 8, SIGN_GLOW[k % SIGN_GLOW.length], 0.7); }
    }
    if (B.lvl !== 'near') continue;
    const F = frameOn(c, a, b, y), m = F.L, t = q(), hy = gh - signH;
    W.box(F, 0, m, 0, 0.12, 0, 0.35, ST.concrete, 29);                             // threshold step
    if (!closed) W.box(F, 0.35, m - 0.35, hy - 0.13, hy - 0.08, 0.02, 0.22, q() < 0.5 ? ST.lampWarm : ST.lampCool, 33);
    if (t < 0.24 && !closed) { const col = S(...q.pick(AWN), 0.9), N = Math.max(3, Math.round(m / 0.5)); for (let j = 0; j < N; j++) { const st = j % 2 ? CREAM : col, u0 = 0.1 + (m - 0.2) * j / N, u1 = 0.1 + (m - 0.2) * (j + 1) / N; W.slope(F, u0, u1, 0.02, hy - 0.1, 1.5, hy - 0.65, st); W.box(F, u0, u1, hy - 0.88, hy - 0.65, 1.48, 1.5, st, 3); } }
    if (q() < 0.6) { const u = q() < 0.5 ? 0.4 : m - 1.3, e = q.pick([EXTRA.posterA, EXTRA.posterB, EXTRA.menu, EXTRA.clothes]); W.box(F, u, u + 0.9, 0.8, 1.6, 0.02, 0.05, PAPER, 1, extraRect(e)); }
    if (q() < 0.32) { const u = 0.6 + q() * (m - 1.8); W.box(F, u, u + 0.62, 0.12, 1.08, 0.75, 0.82, PAPER, 3, extraRect(q() < 0.5 ? EXTRA.board : EXTRA.menu)); W.box(F, u, u + 0.62, 0, 1.05, 0.7, 0.74, ST.wood, 13); }
    if (q() < 0.3) { const u = 0.3 + q() * (m - 1.4); for (let j = 0; j < 3; j++) W.box(F, u + (j % 2) * 0.06, u + 0.55, j * 0.3, j * 0.3 + 0.28, 0.4, 0.8, q.pick(CRATES), 61); }
    if (q() < 0.3) { const u = q() < 0.5 ? 0.45 : m - 0.45, px = F.ox + F.tx * u + F.nx * 0.6, pz = F.oz + F.tz * u + F.nz * 0.6; W.cyl(px, pz, 0.2, 0.26, y, y + 0.45, q.pick([ST.concrete, ST.dark, CRATES[2]]), 8); W.cyl(px, pz, 0.34, 0.12, y + 0.45, y + 1.3, ST.leaf, 7); }
  }
}
/** Blade signs hung off the wall above the shops (near level). */
export function blades(B, c, s0, s1, y, chance) {
  const q = B.q, W = B.W;
  for (let s = s0 + 1.2; s < s1 - 1; s += 5.5 + q() * 6) {
    if (q() > chance) continue; const p = at(c, s), k = q.int(0, BLADES.length - 1), h = 2.2 + q() * 1.6, w = h * 128 / 304, F = frame(p.x, p.z, p.nx, p.nz, y + q() * 1.4);   // u points out of the wall here
    W.box(F, 0.35, 0.35 + w, 0, h, -0.09, 0.09, S(255, 255, 255, 0.5, 0, PAT.atlas, EM.sign, q() < 0.08 ? 1 : 0.5), 63, bladeRect(k)); W.box(F, 0, 0.36, 0.3, 0.36, -0.02, 0.02, ST.steel, 61); W.box(F, 0, 0.36, h - 0.4, h - 0.34, -0.02, 0.02, ST.steel, 61);
  }
}
const ACF = { ...ST.ac, pat: PAT.atlas };
/** Split air-conditioner on rusty brackets. u = left edge in the frame. */
export function acUnit(W, F, u, y, o = 0.05, w = 0.86) { W.box(F, u, u + w, y, y + 0.62, o, o + 0.34, ACF, 1, extraRect(EXTRA.fan)); W.box(F, u, u + w, y, y + 0.62, o, o + 0.34, ST.ac, 60); for (const k of [0.1, w - 0.13]) { W.box(F, u + k, u + k + 0.03, y - 0.04, y, 0, o + 0.36, ST.rust, 61); W.box(F, u + k, u + k + 0.03, y - 0.28, y, 0, 0.03, ST.rust, 13); } }
const POT = S(150, 74, 46, 0.9), GARM = [S(226, 226, 222, 1), S(70, 100, 160, 1), S(190, 60, 66, 1), S(238, 196, 90, 1), S(60, 66, 78, 1), S(130, 170, 150, 1), S(232, 170, 180, 1), S(120, 150, 200, 1)];
/** 防盗网: a bar cage over a window with a tin lid and, often, laundry or plants inside. */
export function cage(W, F, u0, u1, y0, y1, d, q) {
  const V = (u, o) => [F.ox + F.tx * u + F.nx * o, F.oz + F.tz * u + F.nz * o], a = V(u0, 0), b = V(u0, d), c = V(u1, d), e = V(u1, 0), col = q() < 0.7 ? [206, 208, 208] : [120, 96, 78], Y0 = y0 + F.y, Y1 = y1 + F.y;
  W.pane(a, b, Y0, Y1, SCR.bars, col, 1); W.pane(b, c, Y0, Y1, SCR.bars, col, 1); W.pane(c, e, Y0, Y1, SCR.bars, col, 1); W.box(F, u0, u1, y0 - 0.03, y0, 0.02, d, ST.steel, 61); W.slope(F, u0 - 0.08, u1 + 0.08, 0, y1 + 0.16, d + 0.16, y1 + 0.02, q() < 0.5 ? ST.greyTin : ST.blueTin);
  const t = q(); if (t < 0.3) for (let k = 0, n = 2 + (q() * 3 | 0); k < n; k++) { const p = V(u0 + 0.25 + (u1 - u0 - 0.5) * k / Math.max(1, n - 1), d * 0.6); W.cyl(p[0], p[1], 0.09, 0.12, Y0, Y0 + 0.2, POT, 6); W.cyl(p[0], p[1], 0.2, 0.05, Y0 + 0.2, Y0 + 0.55, q() < 0.25 ? ST.flower : ST.leaf, 5); }
  else if (t < 0.55) laundry(W, F, u0 + 0.1, u1 - 0.1, y1 - 0.15, d * 0.65, q);
}
/** Clothes on a pole. */
export function laundry(W, F, u0, u1, y, o, q) {
  W.box(F, u0, u1, y, y + 0.03, o - 0.015, o + 0.015, ST.alu, 61); let u = u0 + 0.05 + q() * 0.2;
  while (u < u1 - 0.4) { const w = 0.36 + q() * 0.3, h = 0.45 + q() * 0.45, t = q.pick(GARM); W.box(F, u + w * 0.15, u + w * 0.85, y - h, y, o - 0.02, o + 0.02, t, 15); if (q() < 0.6) { W.box(F, u, u + w * 0.17, y - h * 0.42, y - 0.02, o - 0.02, o + 0.02, t, 15); W.box(F, u + w * 0.83, u + w, y - h * 0.42, y - 0.02, o - 0.02, o + 0.02, t, 15); } u += w + 0.08 + q() * 0.25; }
}
export { wideRect, SIGNS };
