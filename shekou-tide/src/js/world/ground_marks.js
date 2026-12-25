// Everything painted on or let into the carriageway: lines, zebras, arrows, characters, wheel-track polish, trench patches, covers, gullies, stains, courts.
// Pure geometry (typed arrays per chunk); ground_mat.js turns (kind, uv in metres) into crisp anti-aliased paint.
import { makeRng } from '../core/util.js';
import { CHUNK, KERB } from './ground_field.js';

export const GLYPHS = ['up', 'left', 'right', 'upleft', 'upright', 'leftright', '公', '交', '专', '用', '慢', '学', '校', 'bike', '限', '时'];
const LIFT = 0.012, RANK = { 5: 0, 8: 1, 6: 2, 7: 3, 9: 3, 12: 2 };

/** Paint the 4×4 glyph sheet on a square canvas context (white on black). Arrows and characters are drawn undistorted; the road quads stretch them. */
export function drawGlyphs(g, size) {
  const c = size / 4; g.fillStyle = '#000'; g.fillRect(0, 0, size, size); g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const poly = (...p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x * c, y * c) : g.moveTo(x * c, y * c)); g.closePath(); g.fill(); };
  const head = (x, y, a, r = 0.17) => { g.save(); g.translate(x * c, y * c); g.rotate(a); g.beginPath(); g.moveTo(0, -r * 1.5 * c); g.lineTo(r * c, 0); g.lineTo(-r * c, 0); g.closePath(); g.fill(); g.restore(); };
  const stem = (y0 = 0.94, y1 = 0.3) => poly([0.46, y0], [0.54, y0], [0.54, y1], [0.46, y1]), side = (s, y = 0.52) => { g.lineWidth = 0.09 * c; g.lineCap = 'butt'; g.beginPath(); g.moveTo(0.5 * c, 0.94 * c); g.lineTo(0.5 * c, (y + 0.16) * c); g.quadraticCurveTo(0.5 * c, y * c, (0.5 + s * 0.17) * c, y * c); g.stroke(); head(0.5 + s * 0.16, y, s * Math.PI / 2, 0.15); };
  const draw = { up() { stem(); head(0.5, 0.32, 0); }, left() { side(-1); }, right() { side(1); }, upleft() { stem(); head(0.5, 0.3, 0, 0.15); side(-1, 0.6); }, upright() { stem(); head(0.5, 0.3, 0, 0.15); side(1, 0.6); }, leftright() { side(-1); side(1); },
    bike() { g.lineWidth = 0.045 * c; for (const x of [0.27, 0.73]) { g.beginPath(); g.arc(x * c, 0.62 * c, 0.16 * c, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(0.27 * c, 0.62 * c); g.lineTo(0.4 * c, 0.38 * c); g.lineTo(0.66 * c, 0.38 * c); g.lineTo(0.5 * c, 0.62 * c); g.lineTo(0.27 * c, 0.62 * c); g.moveTo(0.5 * c, 0.62 * c); g.lineTo(0.38 * c, 0.3 * c); g.moveTo(0.31 * c, 0.3 * c); g.lineTo(0.46 * c, 0.3 * c); g.moveTo(0.73 * c, 0.62 * c); g.lineTo(0.63 * c, 0.27 * c); g.lineTo(0.74 * c, 0.27 * c); g.stroke(); } };
  GLYPHS.forEach((k, i) => { g.save(); g.translate((i % 4) * c, Math.floor(i / 4) * c); g.beginPath(); g.rect(0, 0, c, c); g.clip(); if (draw[k]) draw[k](); else { g.font = `900 ${c * 0.86}px "PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif`; g.fillText(k, c / 2, c * 0.53); } g.restore(); });
}

export function buildMarks(MAP, mapq, F, yards = []) {
  const out = new Map(), rng = makeRng(2024), crossings = [], stopLines = [], P = {}, areaOf = MAP.roads;
  const bucket = (x, z, rank) => { const k = `${Math.floor((x - F.x0) / CHUNK)},${Math.floor((z - F.z0) / CHUNK)}`; let b = out.get(k); if (!b) out.set(k, b = []); let r = b[rank]; if (!r) r = b[rank] = { pos: [], uv: [], kind: [], idx: [] }; return r; };
  /** quad from four ground points (a,b on one side; d,c opposite) */
  const quad = (y, a, b, c, d, ua, ub, uc, ud, kind) => {
    const r = bucket((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, RANK[kind[0]] ?? 4), n = r.pos.length / 3; r.pos.push(a[0], y, a[1], b[0], y, b[1], c[0], y, c[1], d[0], y, d[1]); r.uv.push(...ua, ...ub, ...uc, ...ud); for (let i = 0; i < 4; i++) r.kind.push(...kind);
    const ar = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (ar > 0) r.idx.push(n, n + 2, n + 1, n, n + 3, n + 2); else r.idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
  };
  /** ribbon through points [{x,z,rx,rz,s}] (r = unit right), centred at lateral offset */
  const strip = (pts, off, hw, kind, y = LIFT, v0 = 0) => { for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i], at = (o, l) => [o.x + o.rx * l, o.z + o.rz * l]; quad(y, at(p, off - hw), at(p, off + hw), at(q, off + hw), at(q, off - hw), [-hw, p.s - v0], [hw, p.s - v0], [hw, q.s - v0], [-hw, q.s - v0], kind); } };
  const along = (e, s0, s1) => {                                             // samples dense enough on bends
    const res = [], add = (s) => { mapq.sampleEdge(e, s, P); res.push({ x: P.x, z: P.z, rx: -P.dirZ, rz: P.dirX, s, dx: P.dirX, dz: P.dirZ }); }; add(s0); let cum = 0; const stops = [];
    for (let i = 1; i < e.pts.length; i++) { cum += Math.hypot(e.pts[i][0] - e.pts[i - 1][0], e.pts[i][1] - e.pts[i - 1][1]); if (cum > s0 + 0.3 && cum < s1 - 0.3) stops.push(cum); } stops.push(s1);
    let prev = s0; for (const s of stops) { mapq.sampleEdge(e, s, P); const a = res[res.length - 1], bend = a.dx * P.dirX + a.dz * P.dirZ < 0.9998, n = bend ? Math.ceil((s - prev) / 5) : 1; for (let k = 1; k <= n; k++) add(prev + (s - prev) * k / n); prev = s; } return res;
  };
  const glyphQuad = (name, x, z, dx, dz, w, l, y = LIFT) => {                  // dx,dz = reading direction (away from the driver)
    const i = GLYPHS.indexOf(name), u = (i % 4) / 4, v = 1 - Math.floor(i / 4) / 4, rx = -dz, rz = dx, m = 0.004, at = (a, b) => [x + rx * a + dx * b, z + rz * a + dz * b];
    quad(y, at(-w / 2, -l / 2), at(w / 2, -l / 2), at(w / 2, l / 2), at(-w / 2, l / 2), [u + m, v - 0.25 + m], [u + 0.25 - m, v - 0.25 + m], [u + 0.25 - m, v - m], [u + m, v - m], [4, 0, 0, 0]);
  };
  const rect = (x, z, dx, dz, w, l, kind, y = LIFT) => { const rx = -dz, rz = dx, at = (a, b) => [x + rx * a + dx * b, z + rz * a + dz * b], h = w / 2, k = l / 2; quad(y, at(-h, -k), at(h, -k), at(h, k), at(-h, k), [-h, -k], [h, -k], [h, k], [-h, k], kind); };
  const line = (ax, az, bx, bz, hw = 0.06, y = LIFT, yellow = false) => { const l = Math.hypot(bx - ax, bz - az) || 1, dx = (bx - ax) / l, dz = (bz - az) / l, m = hw + 0.03; strip([{ x: ax, z: az, rx: -dz, rz: dx, s: 0 }, { x: bx, z: bz, rx: -dz, rz: dx, s: l }], 0, m, [1, hw, 0, yellow ? -1 : 0], y); };

  // which turns does a lane allow at the junction it arrives at?
  const turns = (e, dir) => { const n = dir > 0 ? e.b : e.a, me = F.arms[n].find((a) => a.e === e && a.end === (dir > 0 ? 1 : 0)), t = { l: false, r: false, s: false }; if (!me) return t; const inD = me.a + Math.PI; for (const o of F.arms[n]) { if (o === me) continue; if (!(o.end ? o.e.lanesB : o.e.lanesF)) continue; let d = o.a - inD; d = Math.atan2(Math.sin(d), Math.cos(d)); if (d > 0.6) t.r = true; else if (d < -0.6) t.l = true; else t.s = true; } return t; };

  for (const e of MAP.edges) {
    const road = areaOf[e.road], cls = road.cls; if (e.hill || cls === 'path') continue; const L = mapq.edgeLength(e), A = F.endInfo(e, 0), B = F.endInfo(e, 1), w2 = e.width / 2;
    const off = (i) => i.deg < 3 ? 0 : i.back + (i.zebra ? 6.3 : 0.8), s0 = Math.min(off(A), L * 0.48), s1 = L - Math.min(off(B), L * 0.48); const total = e.lanesF + e.lanesB, painted = !road.loop && e.width >= 7.5 && s1 - s0 > 6;
    // wheel tracks run right through to the stop line and a little beyond
    const w0 = A.deg < 3 ? 0 : Math.max(0, A.back - 1), w1 = L - (B.deg < 3 ? 0 : Math.max(0, B.back - 1));
    if (!road.loop && w1 - w0 > 8) { const mid = along(e, w0, w1); for (const dir of [1, -1]) for (let i = 0; i < mapq.laneCount(e, dir); i++) { const o = mapq.laneOffset(e, dir, i) * dir; strip(mid, o, 1.5, [5, 0, w1 - w0, Math.floor(rng() * 50)], LIFT * 0.5, w0); } }
    if (painted) {
      const span = along(e, s0, s1), solid = (a) => Math.min(26, (s1 - s0) * 0.3) * (a ? 1 : 1), yl = (o) => strip(span, o, 0.11, [1, 0.075, 0, -1]);
      if (e.lanesF && e.lanesB) {
        if (e.median) { yl(e.median / 2 + 0.28); yl(-e.median / 2 - 0.28); } else if (total >= 4) { yl(0.16); yl(-0.16); }
        else { const a = A.deg >= 3 ? solid() : 0, b = B.deg >= 3 ? solid() : 0; if (a) strip(along(e, s0, s0 + a), 0, 0.11, [1, 0.075, 0, -1]); if (b) strip(along(e, s1 - b, s1), 0, 0.11, [1, 0.075, 0, -1]); strip(along(e, s0 + a, s1 - b), 0, 0.11, [2, 4, 10, -0.075]); }
      }
      for (const dir of [1, -1]) {
        const n = mapq.laneCount(e, dir), end = dir > 0 ? B : A, hold = end.deg >= 3 ? solid() : 0;
        for (let i = 0; i + 1 < n; i++) { const o = (mapq.laneOffset(e, dir, i) + mapq.laneOffset(e, dir, i + 1)) / 2 * dir, a = dir > 0 ? s0 : s0 + hold, b = dir > 0 ? s1 - hold : s1; strip(along(e, a, b), o, 0.11, [2, 4, 10, 0.075]); if (hold) strip(dir > 0 ? along(e, s1 - hold, s1) : along(e, s0, s0 + hold), o, 0.11, [1, 0.075, 0, 0]); }
        if (cls === 'primary') strip(span, (w2 - 0.32) * dir, 0.11, [1, 0.075, 0, 0]);
        if (n > 1 && end.deg >= 3 && s1 - s0 > 30) {                          // lane arrows
          const t = turns(e, dir);
          for (let i = 0; i < n; i++) for (const back of s1 - s0 > 80 ? [7, 40] : [7]) {
            const first = i === 0, last = i === n - 1; let g = t.s ? 'up' : t.l && t.r ? (first ? 'left' : last ? 'right' : 'leftright') : t.l ? 'left' : 'right'; if (t.s && first && t.l) g = n > 2 ? 'left' : 'upleft'; if (t.s && last && t.r) g = 'upright';
            const s = dir > 0 ? s1 - back : s0 + back; mapq.sampleEdge(e, s, P); const o = mapq.laneOffset(e, dir, i) * dir; glyphQuad(g, P.x - P.dirZ * o, P.z + P.dirX * o, P.dirX * dir, P.dirZ * dir, 1.9, 5.4);
          }
          if (cls === 'primary' && s1 - s0 > 150) ['公', '交', '专', '用'].forEach((ch, k) => { const run = (s1 - s0) * 0.5 - 6 + k * 3.3, s = dir > 0 ? s0 + run : s1 - run; mapq.sampleEdge(e, s, P); if ((MAP.stops || []).some((q) => (q.x - P.x) ** 2 + (q.z - P.z) ** 2 < 420)) return; const o = mapq.laneOffset(e, dir, n - 1) * dir; glyphQuad(ch, P.x - P.dirZ * o, P.z + P.dirX * o, P.dirX * dir, P.dirZ * dir, 1.7, 2.7); });
        }
      }
    }
    for (const [I, end] of [[A, 0], [B, 1]]) if (I.zebra && L > 34) {
      const at = I.back + 2.2, s = end ? L - at : at; mapq.sampleEdge(e, s, P); const m = end ? 1 : -1, dx = P.dirX * m, dz = P.dirZ * m;      // m points into the junction
      rect(P.x, P.z, dx, dz, e.width - 0.7, 3.4, [3, 0, 1.6, 0]); crossings.push({ x: P.x, z: P.z, yaw: Math.atan2(-dz, dx), width: 3.2, len: e.width, edge: e.id, node: end ? e.b : e.a, dx: -dz, dz: dx });
      const ss = end ? L - I.back - 5.3 : I.back + 5.3, n = end ? e.lanesF : e.lanesB; if (n) { mapq.sampleEdge(e, ss, P); const c = e.lanesF && e.lanesB ? (w2 + (e.median || 0) / 2) / 2 : 0, wd = e.lanesF && e.lanesB ? w2 - (e.median || 0) / 2 - 0.4 : e.width - 0.7, o = c * (end ? 1 : -1); const x = P.x - P.dirZ * o, z = P.z + P.dirX * o; line(x + P.dirZ * wd / 2, z - P.dirX * wd / 2, x - P.dirZ * wd / 2, z + P.dirX * wd / 2, 0.18); stopLines.push({ x, z, edge: e.id, dir: end ? 1 : -1 }); }
      for (const k of [1, -1]) { mapq.sampleEdge(e, s, P); const o = (w2 + 0.52) * k, x = P.x - P.dirZ * o, z = P.z + P.dirX * o; if (F.classAt(x, z) === 1 && F.roadDist(x, z) > 0.34) rect(x, z, P.dirX, P.dirZ, 0.6, 3.0, [11, 0, 0, 0], KERB + LIFT); }
    }
    // wear and ironmongery
    const dens = road.tunnel ? 0.4 : 1;
    for (let s = 6 + rng() * 20; s < L - 6; s += (14 + rng() * 34) / dens) {
      mapq.sampleEdge(e, s, P); const o = (rng() * 2 - 1) * (w2 - 1.4), x = P.x - P.dirZ * o, z = P.z + P.dirX * o, r = rng(); if (F.roadDist(x, z) > -0.7 || F.onMedian(x, z)) continue;
      if (r < 0.34) { const w = 0.7 + rng() * 1.5, l = r < 0.12 ? Math.min(12 + rng() * 16, L * 0.4) : 1.2 + rng() * 4; if (s + l / 2 < L - 3 && s - l / 2 > 3) rect(x, z, P.dirX, P.dirZ, w, l, [6, w, l, Math.floor(rng() * 97)]); }
      else if (r < 0.62) { const R = 0.34; rect(x, z, P.dirX, P.dirZ, R * 2.6, R * 2.6, [7, R, 0, 0]); } else if (r < 0.9) { const R = 0.35 + rng() * 0.8; rect(x, z, P.dirX, P.dirZ, R * 2, R * 2, [8, R, Math.floor(rng() * 60), 0]); }
    }
    for (let s = 12, k = 0; s < L - 10; s += 26, k++) { const d = k % 2 ? 1 : -1; mapq.sampleEdge(e, s, P); const o = (w2 - 0.24) * d, x = P.x - P.dirZ * o, z = P.z + P.dirX * o, rd = F.roadDist(x, z); if (rd < -0.1 && rd > -0.4) rect(x, z, P.dirX, P.dirZ, 0.32, 0.62, [9, 0.32, 0.62, 0]); }
  }
  // life in the junctions: polished turning paths, rubber arcs, guide dashes for left turns, no-stopping boxes, covers and oil where cars wait
  for (const [ni, n] of MAP.nodes.entries()) {
    const arms = F.arms[ni]; if (arms.length < 3 || mapq.inTunnel(n.x, n.z) || mapq.heightAt(n.x, n.z, 99) > 0.05) continue; const r = makeRng(5200 + ni), big = arms.filter((a) => a.w >= 5).length >= 3;
    const pt = (a, inbound) => { const ox = Math.cos(a.a), oz = Math.sin(a.a), dx = inbound ? -ox : ox, dz = inbound ? -oz : oz, off = Math.min(a.w * 0.5, inbound ? 2.1 : a.w - 1.9), d = Math.max(3, a.back); return { x: n.x + ox * d - dz * off, z: n.z + oz * d + dx * off, sx: -dz * off, sz: dx * off }; };
    const arc = (a, b, lat = 0) => { const p = pt(a, true), q = pt(b, false), cx = n.x + p.sx + q.sx, cz = n.z + p.sz + q.sz, out = []; let s = 0, px = p.x, pz = p.z; for (let k = 0; k <= 9; k++) { const t = k / 9, u = 1 - t, x = u * u * p.x + 2 * u * t * cx + t * t * q.x, z = u * u * p.z + 2 * u * t * cz + t * t * q.z; let dx = u * (cx - p.x) + t * (q.x - cx), dz = u * (cz - p.z) + t * (q.z - cz); const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; s += Math.hypot(x - px, z - pz); px = x; pz = z; out.push({ x: x - dz * lat, z: z + dx * lat, rx: -dz, rz: dx, s }); } return out; };
    const safe = (pts) => pts.every((p) => F.roadDist(p.x, p.z) < -0.35 && !F.onMedian(p.x, p.z)), rubber = (pts, hw, a) => { for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i], at = (o, l) => [o.x + o.rx * l, o.z + o.rz * l], k = [12, a * Math.min(1, i / 2, (pts.length - i) / 3), 1e6, 0]; quad(LIFT * 0.7, at(p, -hw), at(p, hw), at(q, hw), at(q, -hw), [-1, p.s], [1, p.s], [1, q.s], [-1, q.s], k); } };
    let paths = 0; for (const a of arms) { if (!(a.end ? a.e.lanesF : a.e.lanesB)) continue; for (const b of arms) {
      if (a === b || !(b.end ? b.e.lanesB : b.e.lanesF)) continue; let t = b.a - (a.a + Math.PI); t = Math.atan2(Math.sin(t), Math.cos(t)); const main = arc(a, b); if (!safe(main)) continue; const L = main[main.length - 1].s;
      if (paths < 7 && L > 7) { paths++; strip(main, 0, 1.5, [5, 0, L, Math.floor(r() * 50)], LIFT * 0.45); }
      if (n.signal && big && t < -0.7 && a.w >= 5 && L > 14) { const g = arc(a, b, -1.75); if (safe(g)) strip(g, 0, 0.1, [2, 1, 2.2, 0.06]); }
      if (r() < (big ? 0.3 : 0.12) && Math.abs(t) > 0.5) { const j = Math.floor(r() * 3), w = r() * 0.6 - 0.3; for (const s of [-0.76, 0.76]) { const g = arc(a, b, w + s).slice(j, j + 5 + Math.floor(r() * 3)); if (safe(g)) rubber(g, 0.11, 0.22 + r() * 0.2); } }
    } }
    for (const a of arms) if (a.end ? a.e.lanesF : a.e.lanesB) for (let k = 0; k < (big ? 3 : 1); k++) { const ox = Math.cos(a.a), oz = Math.sin(a.a), d = a.back + 7 + r() * 9, off = Math.min(a.w - 1.6, 1.9 + (k % 2) * 3.2) + r() * 0.5, x = n.x + ox * d + oz * off, z = n.z + oz * d - ox * off, R = 0.3 + r() * 0.55; if (F.roadDist(x, z) < -0.9 && !F.onMedian(x, z)) rect(x, z, ox, oz, R * 2, R * 2, [8, R, Math.floor(r() * 60), 0]); }
    const R0 = Math.min(...arms.map((a) => a.back)), ang = arms[0].a, dx = Math.cos(ang), dz = Math.sin(ang); for (let k = 0; k < (big ? 3 : 1); k++) { const q = r() * 6.28, d = 1.5 + r() * Math.max(1, R0 * 0.8), x = n.x + Math.cos(q) * d, z = n.z + Math.sin(q) * d; if (F.roadDist(x, z) < -0.8 && !F.onMedian(x, z)) rect(x, z, dx, dz, 0.88, 0.88, [7, 0.34, 0, 0]); }
    if (big && r() < 0.5) { const x = n.x + (r() - 0.5) * 5, z = n.z + (r() - 0.5) * 5, w = 1 + r() * 1.6, l = 2 + r() * 4; if (F.roadDist(x, z) < -3 && !F.onMedian(x, z)) rect(x, z, dx, dz, w, l, [6, w, l, Math.floor(r() * 97)]); }
    if (n.signal && arms.length >= 4 && big && r() < 0.45) { const hw = Math.min(...arms.map((a) => a.w)) * 0.86, ok = [[-1, -1], [1, -1], [1, 1], [-1, 1]].every(([p, q]) => { const x = n.x + dx * hw * p - dz * hw * q, z = n.z + dz * hw * p + dx * hw * q; return F.roadDist(x, z) < -0.5 && !F.onMedian(x, z); }); if (ok) rect(n.x, n.z, dx, dz, hw * 2, hw * 2, [10, hw * 2, hw * 2, -1]); }
  }
  for (const l of F.lots) {                                                    // parking bays
    const s = Math.sin(l.yaw), c = Math.cos(l.yaw); for (let i = 0; i <= l.bays; i++) { const u = -l.len / 2 + 2.6 * i + (i === 0 ? 0.08 : i === l.bays ? -0.08 : 0), x = l.x + l.dirX * u, z = l.z + l.dirZ * u; line(x - s * 2.2, z - c * 2.2, x + s * 2.6, z + c * 2.6, 0.055); }
    if (rng() < 0.7) { const u = l.len * (rng() - 0.5) * 0.7; rect(l.x + l.dirX * u, l.z + l.dirZ * u, s, c, 1.3, 1.3, [8, 0.65, Math.floor(rng() * 60), 0]); }
  }
  // open forecourts
  for (const y of yards) {
    const Y1 = KERB + LIFT, at = (u, v) => [y.x + y.dx * u - y.dz * v, y.z + y.dz * u + y.dx * v], ln = (a, b, c, d, w = 0.055, yel) => line(...at(a, b), ...at(c, d), w, Y1, yel), r2 = makeRng(y.seed);
    if (y.kind === 'bays') { for (const s of [1, -1]) { for (let i = 0; i <= 6; i++) ln(-7.8 + i * 2.6, s * 2.4, -7.8 + i * 2.6, s * 7.3); ln(-7.8, s * 7.3, 7.8, s * 7.3); for (let i = 0; i < 6; i++) if (r2() < 0.4) { const p = at(-6.5 + i * 2.6, s * (4 + r2() * 1.6)), R = 0.3 + r2() * 0.45; rect(p[0], p[1], y.dx, y.dz, R * 2, R * 2, [8, R, Math.floor(r2() * 60), 0], Y1); } } const g = at(0, 0); glyphQuad('up', g[0], g[1], y.dx, y.dz, 1.3, 3.4, Y1); }
    else if (y.kind === 'hatch') { const p = at(0, 0); rect(p[0], p[1], y.dx, y.dz, 5.2, 11, [10, 5.2, 11, 0], Y1); }
    for (let i = 0; i < 2; i++) { const p = at((r2() - 0.5) * 16, (r2() - 0.5) * 13); if (r2() < 0.6) rect(p[0], p[1], y.dx, y.dz, 0.88, 0.88, [7, 0.34, 0, 0], Y1); }
  }
  // sports pitches
  const Y = KERB + LIFT;
  for (const a of MAP.areas) if (a.kind === 'pitch') {
    let bl = 0, ang = 0; a.poly.forEach((p, i) => { const q = a.poly[(i + 1) % a.poly.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > bl) { bl = l; ang = Math.atan2(q[1] - p[1], q[0] - p[0]); } });
    const c = Math.cos(ang), s = Math.sin(ang); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const [x, z] of a.poly) { const u = x * c + z * s, v = -x * s + z * c; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    let mu = (u0 + u1) / 2, mv = (v0 + v1) / 2; { // largest box with these proportions that really lies on the pitch
      const fits = (cu, cv, k) => { for (const p of [-1, -0.5, 0, 0.5, 1]) for (const q of [-1, 0, 1]) for (const [a0, b0] of [[p, q], [q, p]]) { const u = cu + a0 * k * (u1 - u0) / 2, v = cv + b0 * k * (v1 - v0) / 2; if (F.classAt(u * c - v * s, u * s + v * c) !== 11) return false; } return true; };
      let best = 0, bu = mu, bv = mv; for (let k = 1; k > 0.4 && !best; k -= 0.06) for (const p of [0, -1, 1]) for (const q of [0, -1, 1]) if (!best) { const cu = mu + p * (1 - k) * (u1 - u0) / 2, cv = mv + q * (1 - k) * (v1 - v0) / 2; if (fits(cu, cv, k)) { best = k; bu = cu; bv = cv; } } if (!best) continue; const hw = best * (u1 - u0) / 2, hh = best * (v1 - v0) / 2; mu = bu; mv = bv; u0 = mu - hw; u1 = mu + hw; v0 = mv - hh; v1 = mv + hh; }
    let hu = (u1 - u0) / 2 - 0.8, hv = (v1 - v0) / 2 - 0.8; if (hu < 5 || hv < 3.5) continue; const at = (u, v) => [(mu + u) * c - (mv + v) * s, (mu + u) * s + (mv + v) * c], ln = (a0, b0, a1, b1) => line(...at(a0, b0), ...at(a1, b1), 0.05, Y), big = hu * hv * 4 > 1200; if (!big) { hu = Math.min(hu, 14); hv = Math.min(hv, 7.5); }
    const box = (a0, b0, a1, b1) => { ln(a0, b0, a1, b0); ln(a1, b0, a1, b1); ln(a1, b1, a0, b1); ln(a0, b1, a0, b0); }, arc = (cu, cv, r, t0, t1) => { const n = Math.ceil(Math.abs(t1 - t0) * 5); for (let i = 0; i < n; i++) { const p = t0 + (t1 - t0) * i / n, q = t0 + (t1 - t0) * (i + 1) / n; ln(cu + r * Math.cos(p), cv + r * Math.sin(p), cu + r * Math.cos(q), cv + r * Math.sin(q)); } };
    box(-hu, -hv, hu, hv); ln(0, -hv, 0, hv); arc(0, 0, Math.min(big ? 7 : 1.8, hv * 0.5), 0, Math.PI * 2);
    for (const k of [1, -1]) { if (big) { const pu = Math.min(12, hu * 0.35), pv = Math.min(15, hv * 0.65); box(k * hu, -pv, k * (hu - pu), pv); box(k * hu, -pv * 0.45, k * (hu - pu * 0.35), pv * 0.45); } else { box(k * hu, -2.45, k * (hu - 5.8), 2.45); arc(k * (hu - 5.8), 0, 1.8, k > 0 ? Math.PI / 2 : -Math.PI / 2, k > 0 ? Math.PI * 1.5 : Math.PI / 2); if (hv > 6.8) arc(k * (hu - 1.575), 0, 6.75, k > 0 ? Math.PI / 2 : -Math.PI / 2, k > 0 ? Math.PI * 1.5 : Math.PI / 2); } }
  }
  // seaside cycle path: dashed centre and a bicycle every now and then
  for (const p of MAP.paths) if (p.kind === 'cycle') {
    let s = 0, next = 14; for (let i = 1; i < p.pts.length; i++) {
      const [ax, az] = p.pts[i - 1], [bx, bz] = p.pts[i], l = Math.hypot(bx - ax, bz - az); if (l < 0.01) continue; const dx = (bx - ax) / l, dz = (bz - az) / l, mx = (ax + bx) / 2, mz = (az + bz) / 2;
      if (F.classAt(mx, mz) === 9 && F.classAt(ax, az) === 9 && F.classAt(bx, bz) === 9) { strip([{ x: ax, z: az, rx: -dz, rz: dx, s }, { x: bx, z: bz, rx: -dz, rz: dx, s: s + l }], 0, 0.08, [2, 1.2, 3, 0.045], Y); if (s + l > next && l > 2.2) { glyphQuad('bike', mx - dz * 0.75, mz + dx * 0.75, dx, dz, 0.95, 1.5, Y); glyphQuad('bike', mx + dz * 0.75, mz - dx * 0.75, -dx, -dz, 0.95, 1.5, Y); next = s + 55; } } s += l;
    }
  }
  const chunks = [];
  for (const [key, ranks] of out) {
    let nv = 0, ni = 0; for (const r of ranks) if (r) { nv += r.pos.length / 3; ni += r.idx.length; } const pos = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), kind = new Float32Array(nv * 4), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, k = 0;
    for (const r of ranks) if (r) { pos.set(r.pos, v * 3); uv.set(r.uv, v * 2); kind.set(r.kind, v * 4); for (const i of r.idx) idx[k++] = i + v; v += r.pos.length / 3; } chunks.push({ key, pos, uv, kind, idx });
  }
  return { chunks, crossings, stopLines };
}
