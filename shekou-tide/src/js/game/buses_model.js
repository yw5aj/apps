// The two line buses: an 11 m electric city bus and an open-top double-decker for the sea-front line. Original design, invented livery.
// buildBus(two) → the same record vehicleModels.js makes for cars, plus:
//   inside  cabin mesh, drawn only from close by or while riding;  win  painted window cards that stand in for it further away
//   bus     { seats, zones, doors, stand, two, ceil, sign } in the bus's own space for walking, sitting and the cameras (see buses_ride.js)
// Local space as for cars: +z forward, +x = left. The doors are on the right (−x), as they should be in a country that drives on the right.
import { Builder, MAT, LAMP, curve, mat, move, rotX, rotY, rotZ } from '../actors/vehicle_geo.js';
import { SPECS } from '../actors/vehicle_specs.js';
import { BUS_REGION as A, ROW } from './buses_atlas.js';

const { sin, cos, abs, sign, max, min, PI, hypot } = Math, lerp = (a, b, t) => a + (b - a) * t, spow = (v, e) => sign(v) * abs(v) ** e;
const IN = (h, rough = 0.6, metal = 0) => mat(h, rough, metal, { lamp: LAMP.inside });
const C = {
  wall: IN(0xdfe3df, 0.55), ceil: IN(0xeef0ec, 0.6), floor: IN(0x59646a, 0.75), step: IN(0xf0b51e, 0.6), seat: IN(0x1f7f88, 0.55), seat2: IN(0x17656d, 0.6), love: IN(0xe58a2f, 0.55), love2: IN(0xc56f1d, 0.6), pole: IN(0xf3bd1c, 0.32, 0.1), strap: IN(0x2d3338, 0.7), ring: IN(0xf6f3e6, 0.35), dark: IN(0x23282c, 0.6), steel: IN(0xaeb6ba, 0.35, 0.6), card: IN(0xffffff, 0.6), tube: mat(0xffffff, 0.4, 0, { lamp: LAMP.tube }), screen: mat(0xffffff, 0.3, 0, { lamp: LAMP.cabin }), wood: IN(0xb98a57, 0.6),
};
const CREAM = mat(0xf2ede0, 0.34, 0.08), LED = mat(0x060606, 0.4, 0, { lamp: LAMP.sign }), WIN = mat(0x0a0d10, 0.07, 0, { lamp: LAMP.pane }), SHEET = mat(0xffffff, 0.34, 0.1, { paint: 1 }), PANE = { ...MAT.glass, lamp: LAMP.inside };   // PANE: the same glass seen from the seats
const SG = [A.sign[0], A.sign[1], lerp(A.sign[0], A.sign[2], 0.6), A.sign[3]];                       // number and name; the small print stays on the sheet
const quadUV = (r) => [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]];
/** Rows picked by v.livery in the shader (line number signs, route strips). */
const rowUV = (r) => quadUV(r).map(([u, v]) => [u + 4 + (r === A.strip ? 2 : 0), v]);

export function buildBus(two) {
  const s = SPECS[two ? 'busdd' : 'bus'], zf = s.a, zr = -s.b, R = s.wheelR * 1.13, hub = s.wheelR, out = { type: two ? 'busdd' : 'bus', seats: [], lamps: { head: [0.95, 0.8], tail: [1.08, 1.2] }, wheelKind: 'steel' };
  const Z0 = -5.35, Z1 = 4.75, SILL = 0.3, BELT = 1.24, WT = two ? 2.02 : 2.5, FL = 0.37, F2 = 2.36, TOP = two ? 3.3 : 3.1;
  const W = curve(two ? [[0.3, 1.225], [0.42, 1.262], [0.9, 1.27], [2.1, 1.262], [2.5, 1.258], [3.32, 1.235]] : [[0.3, 1.225], [0.42, 1.262], [0.9, 1.27], [1.3, 1.27], [2.5, 1.236], [2.68, 1.222]]);
  // caps: superellipse in plan, depth changes with height (raked screen)
  const DF = curve(two ? [[0.3, 0.76], [0.55, 0.85], [1.2, 0.83], [2.1, 0.76], [2.5, 0.76], [3.3, 0.66], [3.9, 0.5]] : [[0.3, 0.76], [0.55, 0.85], [1.2, 0.83], [2.5, 0.64], [2.85, 0.52], [3.1, 0.2]]), DR = curve(two ? [[0.3, 0.17], [0.6, 0.25], [3.3, 0.2]] : [[0.3, 0.17], [0.6, 0.25], [2.5, 0.22], [2.85, 0.16], [3.1, 0.04]]), NP = 4.4;
  const roofIn = (y) => two ? 1 : y <= 2.68 ? 1 : 1 - ((y - 2.68) / 0.42) ** 2.6 * 0.42;           // cap shrinks towards the crown
  const cap = (fr, x, y, off = 0) => { const w = W(min(y, two ? 3.32 : 2.68)) * roofIn(y), q = min(1, abs(x) / w), d = q > 0.99995 ? 0 : (1 - q ** NP) ** (1 / NP), D = fr ? DF(y) : DR(y); if (!off) return [x, y, fr ? Z1 + D * d : Z0 - D * d]; const g = 0.02, p = cap(fr, x, y), px = cap(fr, sign(x || 1) * max(0, abs(x) - g), y), dx = (p[2] - px[2]) / (p[0] - px[0] || g), n = hypot(dx, 1), f = fr ? 1 : -1; return [p[0] - dx / n * off * f, y, p[2] + off / n * f]; };
  const capSheet = (b, fr, y0, y1, m, { nu = 16, nv = 3, off = 0, x0 = -1, x1 = 1, uv, dir } = {}) => b.sheet(nu, nv, (u, v) => { const y = lerp(y0, y1, v), w = W(min(y, two ? 3.32 : 2.68)) * roofIn(y), a = lerp(x0, x1, u) * PI / 2, x = w * spow(sin(a), 2 / NP); return cap(fr, x, y, off); }, m, { dir: dir || [0, 0, fr ? 1 : -1], uv });
  /** Patch between metres on a cap; Q = [x0,x1,y0,y1], `round` 0..1 rounds its outline. */
  const capPatch = (b, fr, [x0, x1, y0, y1], m, { off = 0.006, nu = 6, nv = 3, round = 0, uv = null } = {}) => b.sheet(nu, nv, (u, v) => { const a = u * 2 - 1, c = v * 2 - 1, U = a * Math.sqrt(1 - round * c * c / 2), V = c * Math.sqrt(1 - round * a * a / 2); return cap(fr, lerp(x0, x1, U / 2 + 0.5), lerp(y0, y1, V / 2 + 0.5), off); }, m, { dir: [0, 0, fr ? 1 : -1], uv: uv && ((u, v) => [lerp(uv[0], uv[2], fr ? u : 1 - u), lerp(uv[1], uv[3], v)]) });

  const DOORS = [{ z0: 3.55, z1: 4.7, y1: two ? 2.06 : 2.42 }, { z0: -0.88, z1: 0.42, y1: two ? 2.06 : 2.42 }];
  const LEFTW = two ? [[-5.2, -4.0], [-3.92, -2.6], [-2.52, -1.2], [-1.12, 0.2], [0.28, 1.6], [1.68, 2.98], [3.62, 4.7]] : [[-5.2, -4.0], [-3.92, -2.6], [-2.52, -1.2], [-1.12, 0.2], [0.28, 1.6], [1.68, 3.2], [3.32, 4.7]], RIGHTW = [[-5.2, -4.0], [-3.92, -2.6], [-2.52, -0.98], [0.52, 1.9], [1.98, 3.45]];
  const low = (z) => { let y = SILL; for (const a of [zf, zr]) { const d = abs(z - a); if (d < R) y = max(y, hub + Math.sqrt(R * R - d * d)); } return y; };

  function shell(lod) {
    const b = new Builder(), g = lod ? null : new Builder(), w = lod ? b : new Builder(), hi = !lod, far = lod === 2;   // w: painted panes, used whenever the cabin itself is not drawn
    // ---- sides below the belt, with arches and door openings
    for (const q of [1, -1]) {
      const cuts = [[Z0, zr - R], [zr + R, zf - R], [zf + R, Z1]], holes = q < 0 ? DOORS : [], put = (za, zb, ya, yb, m = MAT.paint, nz = hi ? max(1, Math.ceil((zb - za) / 0.9)) : 1, ny = hi ? 3 : 1) => { if (zb - za > 0.01) b.sheet(nz, ny, (u, v) => { const y = lerp(ya, yb, v); return [q * W(y), y, lerp(za, zb, u)]; }, m, { dir: [q, 0, 0] }); };
      for (const [a, c] of cuts) { let z = a; for (const h of [...holes].sort((m, n) => m.z0 - n.z0)) { if (h.z1 < a || h.z0 > c) continue; put(z, h.z0, SILL, BELT); z = h.z1; } put(z, c, SILL, BELT); }
      for (const a of [zf, zr]) {
        const n = far ? 4 : hi ? 14 : 7; b.sheet(n, hi ? 2 : 1, (u, v) => { const z = a - R * cos(PI * u), y = lerp(low(a - R * cos(PI * u) * 0.9999), BELT, v); return [q * W(y), y, z]; }, MAT.paint, { dir: [q, 0, 0] });
        if (!far) b.sheet(n, 1, (u, v) => { const t = PI * u, z = a - R * cos(t), y = hub + R * sin(t); return [q * (W(max(0.4, y)) + 0.004 - v * 0.42), y, z]; }, MAT.well, { dir: [0, -1, 0] }); if (hi) b.sheet(n, 1, (u, v) => { const t = PI * u, r = R + v * 0.05, z = a - r * cos(t), y = hub + r * sin(t); return [q * (W(max(0.4, y)) + 0.008), y, z]; }, MAT.black, { dir: [q, 0, 0] });
        b.flat([[q * 0.83, SILL, a - R], [q * 0.83, SILL, a + R], [q * 0.83, hub + R, a + R], [q * 0.83, hub + R, a - R]], MAT.well, [q, 0, 0]);
      }
      if (hi) { put(zr + R + 0.1, zf - R - 0.1, SILL - 0.02, SILL + 0.09, MAT.plastic, 1, 1); }
      // ---- window band: black pillars and rails behind flush glass
      const panes = q > 0 ? LEFTW : RIGHTW, band = (ya, yb, bays, deck) => {
        const edges = [Z0, ...bays.flat(), Z1]; for (let i = 0; i < edges.length; i += 2) { let za = edges[i], zb = edges[i + 1]; if (q < 0 && !deck) for (const h of holes) { if (h.z0 >= za - 0.02 && h.z1 <= zb + 0.02) { put(za, h.z0, ya, yb, MAT.gloss, 1, 1); za = h.z1; } } put(za, zb, ya, yb, MAT.gloss, 1, 1); }
        for (const [za, zb] of bays) { if (g) { g.sheet(1, 1, (u, v) => { const y = lerp(ya, yb, v); return [q * (W(y) + 0.006), y, lerp(za - 0.03, zb + 0.03, u)]; }, MAT.glass, { dir: [q, 0, 0] }); g.sheet(1, 1, (u, v) => { const y = lerp(ya, yb, v); return [q * (W(y) - 0.012), y, lerp(za, zb, u)]; }, PANE, { dir: [-q, 0, 0] }); if (!far && (zb - za) > 1.1 && !deck) for (const y of [yb - 0.36]) b.sheet(1, 1, (u, v) => [q * (W(y) + 0.009), y + v * 0.022, lerp(za, zb, u)], MAT.black, { dir: [q, 0, 0] }); } w.sheet(1, 1, (u, v) => { const y = lerp(ya, yb, v); return [q * (W(y) + 0.004), y, lerp(za, zb, u)]; }, WIN, { dir: [q, 0, 0], uv: (u, v) => { const r = A.cabin, k = (lerp(za, zb, u) - Z0) / (Z1 - Z0); return [lerp(r[0], r[2], q > 0 ? 1 - k : k), lerp(r[1], r[3], v)]; } }); }
      };
      band(BELT, WT, panes, 0);
      if (two) {
        put(Z0, Z1, WT, 2.72, MAT.paint, hi ? 8 : 1, 1); put(Z0, Z1, 2.72, 2.98, CREAM, hi ? 8 : 1, 1);
        if (hi) { g.sheet(8, 1, (u, v) => { const y = lerp(2.98, 3.42, v); return [q * (1.246 - v * 0.012), y, lerp(Z0 + 0.1, Z1 - 0.1, u)]; }, MAT.glass, { dir: [q, 0, 0] }); g.sheet(8, 1, (u, v) => { const y = lerp(2.98, 3.42, v); return [q * (1.234 - v * 0.012), y, lerp(Z0 + 0.1, Z1 - 0.1, u)]; }, PANE, { dir: [-q, 0, 0] }); for (let i = 0; i <= 8; i++) { const z = lerp(Z0 + 0.1, Z1 - 0.1, i / 8); b.box(q * 1.235, 3.2, z, 0.035, 0.46, 0.05, 0.012, MAT.steel); } }
        b.tube([[q * 1.232, 3.44, Z0 + 0.06], [q * 1.232, 3.44, Z1 - 0.1]], 0.028, MAT.yellow, hi ? 8 : 4); b.sheet(1, 1, (u, v) => [q * (1.258 - v * 0.09), 2.98, lerp(Z0, Z1, u)], CREAM, { dir: [0, 1, 0] }); b.sheet(1, 1, (u, v) => [q * 1.17, lerp(F2, 2.98, v), lerp(Z0, Z1, u)], CREAM, { dir: [-q, 0, 0] });
      } else {
        put(Z0, Z1, WT, 2.68, MAT.paint, hi ? 8 : 1, 1); b.sheet(hi ? 8 : 1, far ? 2 : hi ? 7 : 4, (u, v) => { const a = v * PI / 2, y = 2.68 + 0.42 * sin(a) ** 0.9, x = 1.222 * cos(a) ** 0.42; return [q * x, y, lerp(Z0, Z1, u)]; }, MAT.paint, { dir: [q * 0.4, 1, 0] });
      }
      // livery: a cream wave rolling along the flank, the name of the fleet, the line number
      if (!far) { const o = 0.007, r = A.wave; for (const [za, zb] of q < 0 ? [[-2.45, -0.95], [0.5, 2.2]] : [[-2.45, 2.2]]) b.sheet(hi ? 8 : 2, hi ? 3 : 1, (u, v) => { const y = lerp(0.42, BELT - 0.03, v); return [q * (W(y) + o), y, lerp(za, zb, u)]; }, SHEET, { dir: [q, 0, 0], uv: (u, v) => { const k = (lerp(za, zb, u) + 2.45) / 4.65; return [lerp(r[0], r[2], q > 0 ? 1 - k : k), lerp(r[1], r[3], v)]; } }); const ad = two ? [-4.6, 3.2, 2.14, 2.66, 'long'] : null; if (ad) b.sheet(6, 1, (u, v) => { const y = lerp(ad[2], ad[3], v); return [q * (W(y) + o), y, lerp(ad[0], ad[1], u)]; }, SHEET, { dir: [q, 0, 0], uv: (u, v) => { const r = A.long; return [lerp(r[0], r[2], q > 0 ? 1 - u : u), lerp(r[1], r[3], v)]; } }); }
      if (hi) { for (const z of [-4.6, -1.0 + (q > 0 ? 0 : -0.35), 2.05]) b.box(q * (W(0.62) + 0.004), 0.62, z, 0.02, 0.045, 0.1, 0.01, MAT.ind); b.box(q * (W(1.0) + 0.006), 1.05, zf + 0.62, 0.02, 0.05, 0.12, 0.01, q > 0 ? MAT.ind : { ...MAT.ind, lamp: LAMP.indR }); }
    }
    // ---- the crown of the single-decker is closed by the two side sheets; both ends next
    const N = far ? 4 : hi ? 18 : 8;
    capSheet(b, 1, SILL, 0.46, MAT.plastic, { nu: N, nv: 1 }); capSheet(b, 1, 0.46, 1.16, MAT.paint, { nu: N, nv: hi ? 4 : 1 }); capSheet(b, 0, SILL, 0.46, MAT.plastic, { nu: N, nv: 1 }); capSheet(b, 0, 0.46, two ? 2.98 : 2.68, MAT.paint, { nu: N, nv: hi ? 6 : 2 });
    const wsT = two ? 2.1 : 2.52; if (g) { capSheet(g, 1, 1.16, wsT, MAT.glass, { nu: N, nv: 4, x0: -0.86, x1: 0.86, off: 0.004 }); capSheet(g, 1, 1.16, wsT, PANE, { nu: N, nv: 4, x0: -0.86, x1: 0.86, off: -0.01, dir: [0, 0, -1] }); } capSheet(w, 1, 1.16, wsT, WIN, { nu: N, nv: 1, uv: (u, v) => { const r = A.front; return [lerp(r[0], r[2], u), lerp(r[1], r[3], v)]; } });
    if (hi) for (const e of [-1, 1]) capSheet(b, 1, 1.16, wsT, MAT.gloss, { nu: 4, nv: 3, x0: e * 0.84, x1: e }); if (hi) { capSheet(b, 1, 1.16, 1.21, MAT.gloss, { nu: N, nv: 1, off: 0.006 }); capSheet(b, 1, wsT - 0.05, wsT, MAT.gloss, { nu: N, nv: 1, off: 0.006 }); }
    if (two) {
      capSheet(b, 1, wsT, 2.5, MAT.gloss, { nu: N, nv: 2 }); capSheet(b, 1, 2.5, 2.98, MAT.paint, { nu: N, nv: 2 }); if (g) { capSheet(g, 1, 2.98, 3.88, MAT.glass, { nu: N, nv: 3, x0: -0.96, x1: 0.96 }); capSheet(g, 1, 2.98, 3.88, PANE, { nu: N, nv: 3, x0: -0.96, x1: 0.96, off: -0.01, dir: [0, 0, -1] }); const P = []; for (let i = 0; i <= 16; i++) { const a = lerp(-0.96, 0.96, i / 16) * PI / 2; P.push(cap(1, W(3.3) * spow(sin(a), 2 / NP), 3.89)); } b.tube(P, 0.024, MAT.yellow, 6); for (const e of [-1, 1]) b.tube([cap(1, e * 1.19, 3.89), [e * 1.232, 3.44, Z1 - 0.1]], 0.024, MAT.yellow, 6); }
      b.sheet(N, 1, (u, v) => { const a = lerp(-1, 1, u) * PI / 2, x = W(2.98) * spow(sin(a), 2 / NP), p = cap(1, x, 2.98); return [p[0] * (1 - v * 0.06), 2.98, p[2] - v * 0.09]; }, CREAM, { dir: [0, 1, 0] }); capSheet(b, 1, F2, 2.98, CREAM, { nu: N, nv: 1, off: -0.09, dir: [0, 0, -1] }); capSheet(b, 0, F2, 2.98, CREAM, { nu: N, nv: 1, off: -0.09, dir: [0, 0, 1] });
      b.sheet(N, 1, (u, v) => { const a = lerp(-1, 1, u) * PI / 2, x = W(2.98) * spow(sin(a), 2 / NP), p = cap(0, x, 2.98); return [p[0] * (1 - v * 0.06), 2.98, p[2] + v * 0.09]; }, CREAM, { dir: [0, 1, 0] }); if (hi) { const P = []; for (let i = 0; i <= 14; i++) P.push(cap(0, W(3.3) * spow(sin(lerp(-1, 1, i / 14) * PI / 2), 2 / NP) * 0.98, 3.44)); b.tube(P, 0.028, MAT.yellow, 8); for (const x of [-1, -0.5, 0, 0.5, 1]) { const p = cap(0, x, 2.98); b.box(x, 3.2, p[2] + 0.04, 0.05, 0.46, 0.035, 0.012, MAT.steel); } }
      // upper floor seen from below and outside
      b.flat([[-1.17, F2, Z0], [1.17, F2, Z0], [1.17, F2, 1.35], [-1.17, F2, 1.35]], CREAM, [0, 1, 0]); if (!hi) b.flat([[-1.17, F2, 1.35], [1.17, F2, 1.35], [1.17, F2, Z1 + 0.6], [-1.17, F2, Z1 + 0.6]], CREAM, [0, 1, 0]);
      if (!hi) for (const z of UP) for (const x of [0.92, 0.47, -0.47, -0.92]) { b.flat([[x - 0.2, F2 + 0.45, z - 0.2], [x + 0.2, F2 + 0.45, z - 0.2], [x + 0.2, F2 + 0.45, z + 0.2], [x - 0.2, F2 + 0.45, z + 0.2]], C.seat, [0, 1, 0]); if (!far) b.box(x, F2 + 0.72, z - 0.24, 0.4, 0.6, 0.06, 0.03, C.seat2); }
    } else {
      capSheet(b, 1, wsT, 2.86, MAT.gloss, { nu: N, nv: 2 }); capSheet(b, 1, 2.86, 3.098, MAT.paint, { nu: N, nv: hi ? 4 : 2 }); capSheet(b, 0, 2.68, 3.098, MAT.paint, { nu: N, nv: hi ? 4 : 2 });
      // crown between the caps and the middle of the roof
      for (const fr of [0, 1]) b.sheet(N, 1, (u, v) => { const a = lerp(-1, 1, u) * PI / 2, y = 3.098, p = cap(fr, W(2.68) * roofIn(y) * spow(sin(a), 2 / NP), y); return [p[0], lerp(p[1], 3.1, v), lerp(p[2], fr ? Z1 - 0.02 : Z0 + 0.02, v)]; }, MAT.paint, { dir: [0, 1, 0] });
      const pod = (z, l, h, m) => b.box(0, 3.08 + h / 2, z, 1.72, h, l, hi ? 0.07 : 0.05, m); pod(-3.3, 2.6, 0.24, CREAM); pod(0.1, 2.7, 0.2, CREAM); pod(3.1, 1.6, 0.16, CREAM); if (hi) { for (const x of [-0.42, 0.42]) b.lathe([[3.33, 0.001], [3.33, 0.3], [3.3, 0.33]], 18, MAT.black, { axis: 'y' }) && b.i.length; }
    }
    // ---- face: a wide smile of lamps, bumper, number and line sign
    const sy = two ? [2.16, 2.44] : [2.57, 2.83], P = (fr, q, m, o) => capPatch(b, fr, q, m, hi ? o : { ...o, nu: 2, nv: 1 }); if (!far) P(1, [-0.98, 0.98, ...sy], LED, { nu: 10, nv: 1, off: 0.01, uv: null }); { const r = SG, n = far ? 2 : hi ? 10 : 3; b.sheet(n, 1, (u, v) => cap(1, lerp(-0.96, 0.96, u), lerp(sy[0] + 0.02, sy[1] - 0.02, v), 0.014), LED, { dir: [0, 0, 1], uv: (u, v) => [4 + lerp(r[0], r[2], u), lerp(r[1], r[3], v)] }); }
    for (const e of [1, -1]) { const ind = e > 0 ? MAT.ind : { ...MAT.ind, lamp: LAMP.indR }; const Q = (a, c, y0, y1) => e > 0 ? [a, c, y0, y1] : [-c, -a, y0, y1];
      P(1, Q(0.56, 1.21, 0.62, 0.94), MAT.gloss, { nu: 10, nv: 4, round: 0.45 }); P(1, Q(0.64, 0.84, 0.69, 0.87), MAT.chrome, { nu: 8, nv: 6, round: 0.9, off: 0.01 }); P(1, Q(0.67, 0.81, 0.715, 0.845), MAT.head, { nu: 8, nv: 6, round: 0.9, off: 0.016 }); if (hi) { P(1, Q(0.89, 1.05, 0.71, 0.85), MAT.chrome, { nu: 6, nv: 6, round: 0.9, off: 0.01 }); P(1, Q(0.915, 1.025, 0.73, 0.83), MAT.head, { nu: 6, nv: 6, round: 0.9, off: 0.016 }); P(1, Q(0.6, 1.2, 0.895, 0.915), MAT.drl, { nu: 12, nv: 1, off: 0.013 }); P(1, Q(1.1, 1.2, 0.68, 0.86), ind, { nu: 4, nv: 2, round: 0.4, off: 0.012 }); P(1, Q(0.6, 0.86, 0.36, 0.43), MAT.head, { nu: 4, nv: 2, round: 0.5, off: 0.01 }); }
      P(0, Q(0.98, 1.17, 0.86, 1.62), MAT.gloss, { nu: 5, nv: 6, round: 0.35 }); P(0, Q(1.0, 1.15, 1.24, 1.58), MAT.tail, { nu: 4, nv: 3, round: 0.4, off: 0.012 }); P(0, Q(1.0, 1.15, 1.05, 1.21), ind, { nu: 4, nv: 2, round: 0.4, off: 0.012 }); P(0, Q(1.0, 1.15, 0.89, 1.02), MAT.rev, { nu: 4, nv: 2, round: 0.4, off: 0.012 }); }
    if (hi) { P(1, [-0.46, 0.46, 0.66, 0.9], SHEET, { nu: 10, nv: 3, off: 0.007, uv: A.name }); capSheet(b, 1, 0.5, 0.515, MAT.black, { nu: N, nv: 1, off: 0.004 }); P(1, [-0.55, 0.55, 0.36, 0.44], MAT.black, { nu: 8, nv: 1, off: 0.006 });
      // rear: engine door, louvres, window with the line number
      P(0, [-0.78, 0.78, 0.58, 1.34], MAT.seam, { nu: 8, nv: 3, round: 0.06, off: 0.003 }); P(0, [-0.77, 0.77, 0.59, 1.33], MAT.paint, { nu: 8, nv: 3, round: 0.06, off: 0.006 }); for (let i = 0; i < 6; i++) P(0, [-0.6, 0.6, 1.02 + i * 0.045, 1.04 + i * 0.045], MAT.black, { nu: 6, nv: 1, off: 0.01 }); P(0, [-0.5, 0.5, 0.72, 0.94], SHEET, { nu: 6, nv: 2, off: 0.01, uv: A.rear });
    }
    if (!two) { P(0, [-0.95, 0.95, 1.62, 2.44], MAT.gloss, { nu: 10, nv: 3, round: 0.12, off: 0.006 }); if (!far) { const r = SG; b.sheet(hi ? 6 : 2, 1, (u, v) => cap(0, lerp(-0.72, 0.72, u), lerp(2.16, 2.36, v), 0.012), LED, { dir: [0, 0, -1], uv: (u, v) => [4 + lerp(r[2], r[0], u), lerp(r[1], r[3], v)] }); } }
    else { P(0, [-0.95, 0.95, 1.42, 1.98], MAT.gloss, { nu: 10, nv: 3, round: 0.12, off: 0.006 }); if (!far) { const r = SG; b.sheet(hi ? 6 : 2, 1, (u, v) => cap(0, lerp(-0.8, 0.8, u), lerp(2.2, 2.42, v), 0.01), LED, { dir: [0, 0, -1], uv: (u, v) => [4 + lerp(r[2], r[0], u), lerp(r[1], r[3], v)] }); } }
    if (hi) for (const [fr, y] of [[1, 0.545], [0, 0.52]]) { const p = cap(fr, 0, y), d = fr ? 1 : -1, z = p[2] + d * 0.02, x = 0.24, k = 0.077, [u0, v0, u1, v1] = A.plate; b.box(0, y, z - d * 0.008, 0.52, 0.18, 0.014, 0.005, MAT.black); b.flat([[-x * d, y - k, z], [x * d, y - k, z], [x * d, y + k, z], [-x * d, y + k, z]], MAT.white, [0, 0, d], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); }
    // ---- side sign by the front door, mirrors, wipers
    if (!far) { const r = SG, y0 = two ? 2.14 : 2.53, y1 = y0 + 0.17; if (!two) b.sheet(1, 1, (u, v) => { const y = lerp(y0, y1, v); return [-(W(y) + 0.008), y, lerp(1.9, 3.3, u)]; }, LED, { dir: [-1, 0, 0], uv: (u, v) => [4 + lerp(r[0], r[2], u), lerp(r[1], r[3], v)] }); }
    if (!far) { const y = two ? 2.08 : 2.5; for (const e of [1, -1]) { b.tube([[e * 1.02, y + 0.12, 5.28], [e * 1.3, y + 0.16, 5.62], [e * 1.36, y - 0.1, 5.68]], 0.024, MAT.black, hi ? 7 : 3); b.box(e * 1.36, y - 0.3, 5.68, 0.23, 0.46, 0.11, 0.05, MAT.black); b.flat([[e * 1.36 - 0.09, y - 0.49, 5.622], [e * 1.36 + 0.09, y - 0.49, 5.622], [e * 1.36 + 0.09, y - 0.11, 5.622], [e * 1.36 - 0.09, y - 0.11, 5.622]], MAT.chrome, [0, 0, -1]); } if (hi) for (const [x0, x1] of [[0.12, 0.92], [-0.9, -0.1]]) { const p = [0, 1, 2, 3, 4].map((i) => cap(1, lerp(x0, x1, i / 4), 1.2 + 0.05 * i / 4 + 0.02, 0.03)); b.tube(p, 0.009, MAT.black, 5); } }
    // ---- doors: two plug leaves each, sliding out and apart (parts 3 and 4 in the shader)
    for (const d of DOORS) {
      const m = (d.z0 + d.z1) / 2, y0 = SILL + 0.05; for (const [za, zb, part] of [[d.z0 + 0.01, m - 0.004, 4], [m + 0.004, d.z1 - 0.01, 3]]) {
        b.part = part; const x = (y) => -(W(y) + 0.006), fr = (z0, z1, a, c, mt = MAT.gloss, off = 0) => b.sheet(1, hi ? 3 : 1, (u, v) => { const y = lerp(a, c, v); return [x(y) - off, y, lerp(z0, z1, u)]; }, mt, { dir: [-1, 0, 0] });
        if (!hi) { fr(za, zb, y0, d.y1, MAT.gloss); if (lod === 1) { const r = A.cabin; b.sheet(1, 1, (u, v) => { const y = lerp(0.75, d.y1 - 0.1, v); return [x(y) - 0.004, y, lerp(za + 0.05, zb - 0.05, u)]; }, WIN, { dir: [-1, 0, 0], uv: (u, v) => [lerp(r[0], r[2], 0.42 + u * 0.03), lerp(r[1], r[3], v)] }); } }
        else { const e = 0.05; fr(za, za + e, y0, d.y1); fr(zb - e, zb, y0, d.y1); fr(za + e, zb - e, y0, y0 + 0.1); fr(za + e, zb - e, d.y1 - 0.07, d.y1); fr(za + e, zb - e, 0.98, 1.03); g.part = part; g.sheet(1, 1, (u, v) => { const y = lerp(y0 + 0.1, d.y1 - 0.07, v); return [x(y) + 0.004, y, lerp(za + e, zb - e, u)]; }, MAT.glass, { dir: [-1, 0, 0] }); g.sheet(1, 1, (u, v) => { const y = lerp(y0 + 0.1, d.y1 - 0.07, v); return [x(y) + 0.02, y, lerp(za + e, zb - e, u)]; }, PANE, { dir: [1, 0, 0] }); g.part = 0; w.part = part; { const r = A.cabin; w.sheet(1, 1, (u, v) => { const y = lerp(y0 + 0.1, d.y1 - 0.07, v); return [x(y) + 0.003, y, lerp(za + e, zb - e, u)]; }, WIN, { dir: [-1, 0, 0], uv: (u, v) => [lerp(r[0], r[2], 0.42 + u * 0.03), lerp(r[1], r[3], v)] }); } w.part = 0;
          b.sheet(1, 1, (u, v) => { const y = lerp(y0, d.y1, v); return [x(y) + 0.03, y, lerp(za, za + e, u)]; }, C.dark, { dir: [1, 0, 0] }); b.sheet(1, 1, (u, v) => { const y = lerp(y0, d.y1, v); return [x(y) + 0.03, y, lerp(zb - e, zb, u)]; }, C.dark, { dir: [1, 0, 0] }); b.tube([[-1.2, 0.9, part === 3 ? za + 0.1 : zb - 0.1], [-1.2, 1.5, part === 3 ? za + 0.1 : zb - 0.1]], 0.013, C.pole, 6); }
        b.part = 0;
      }
      // the opening itself
      const x0 = -(W(0.5) + 0.001); b.sheet(1, 1, (u, v) => [-(W(lerp(d.y1, WT, v)) + 0.001), lerp(d.y1, max(WT, d.y1 + 0.01), v), lerp(d.z0, d.z1, u)], MAT.gloss, { dir: [-1, 0, 0] }); b.flat([[x0, SILL, d.z0], [x0, SILL, d.z1], [x0, FL, d.z1], [x0, FL, d.z0]], C.step, [-1, 0, 0]);
      if (hi) for (const z of [d.z0, d.z1]) b.flat([[x0, SILL, z], [x0 + 0.1, SILL, z], [x0 + 0.13, d.y1, z], [x0 + 0.03, d.y1, z]], C.dark, [0, 0, z === d.z0 ? 1 : -1]);
    }
    b.flat([[-1.2, SILL + 0.01, Z0], [1.2, SILL + 0.01, Z0], [1.2, SILL + 0.01, Z1 + 0.5], [-1.2, SILL + 0.01, Z1 + 0.5]], MAT.under, [0, -1, 0]);
    return { b, g, w };
  }

  // ---------------------------------------------------------------- cabin
  const FR = 0.62, rearY = (z) => two ? FL : z > -1.78 ? FL : z < -2.02 ? FR : lerp(FL, FR, (-1.78 - z) / 0.24), CE = two ? 2.22 : 2.62;   // floor height, ceiling
  const S = []; const add = (x, z, y, o = {}) => S.push({ x, y: y + 0.45, z, floor: y, yaw: 0, ...o });
  for (const z of [1.66, 0.9]) { add(-0.9, z, FL, { love: 1, window: 1 }); if (!two || z < 1.2) add(0.9, z, FL, { love: 1, window: 1 }); }
  for (const z of two ? [-1.5, -2.3, -3.1, -3.9] : [-1.4, -2.4, -3.2, -4.0]) for (const x of [0.95, 0.5, -0.5, -0.95]) add(x, z, rearY(z - 0.1), { window: abs(x) > 0.8 ? 1 : 0 }); for (const x of [0.96, 0.48, 0, -0.48, -0.96]) add(x, -4.85, rearY(-4.9), { window: abs(x) > 0.8 ? 1 : 0 });
  if (two) for (const z of UP) for (const x of z > 1.5 ? [-0.47, -0.92] : [0.92, 0.47, -0.47, -0.92]) add(x, z, F2, { up: 1, window: abs(x) > 0.8 ? 1 : 0 }); if (two) for (const x of [0.92, 0.47]) add(x, 4.55, F2, { up: 1, window: x > 0.8 ? 1 : 0 });
  const chair = (b, s, m, m2) => { const y = s.y; b.box(s.x, y - 0.045, s.z + 0.03, 0.42, 0.09, 0.42, 0.035, m); b.at([move(s.x, y + 0.02, s.z - 0.2), rotX(-0.16)], () => { b.box(0, 0.28, 0, 0.42, 0.56, 0.06, 0.03, m); b.box(0, 0.3, -0.033, 0.36, 0.44, 0.02, 0.01, m2); }); b.box(s.x, (s.floor + y) / 2 - 0.04, s.z, 0.07, y - s.floor - 0.06, 0.24, 0.02, C.dark); if (abs(s.x) < 0.6 && abs(s.x) > 0.3) b.tube([[s.x - sign(s.x) * 0.17, y + 0.46, s.z - 0.31], [s.x - sign(s.x) * 0.2, y + 0.62, s.z - 0.33], [s.x + sign(s.x) * 0.02, y + 0.62, s.z - 0.33]], 0.013, C.pole, 5); };
  function cabin() {
    const b = new Builder(), wall = (q, za, zb, ya, yb, m, n = 1) => b.sheet(n, 1, (u, v) => { const y = lerp(ya, yb, v); return [q * (W(y) - 0.05), y, lerp(za, zb, u)]; }, m, { dir: [-q, 0, 0] });
    // floor with the step, wheel boxes
    b.flat([[-1.2, FL, two ? Z0 : -1.78], [1.2, FL, two ? Z0 : -1.78], [1.2, FL, Z1 + 0.55], [-1.2, FL, Z1 + 0.55]], C.floor, [0, 1, 0]); if (!two) { b.flat([[-1.2, FR, Z0 - 0.1], [1.2, FR, Z0 - 0.1], [1.2, FR, -1.9], [-1.2, FR, -1.9]], C.floor, [0, 1, 0]); b.flat([[-1.2, FL, -1.9], [1.2, FL, -1.9], [1.2, FR, -1.9], [-1.2, FR, -1.9]], C.wall, [0, 0, 1]); b.box(0, FR - 0.012, -1.905, 2.3, 0.045, 0.05, 0.01, C.step); }
    for (const a of [zf, zr]) for (const q of [1, -1]) { const x = q * 0.8, X = q * 1.23, y = hub + R + 0.03, za = a - R - 0.03, zb = a + R + 0.03; b.flat([[x, FL, za], [x, FL, zb], [x, y, zb], [x, y, za]], C.wall, [-q, 0, 0]); b.flat([[x, y, za], [X, y, za], [X, y, zb], [x, y, zb]], C.wall, [0, 1, 0]); for (const [z, d] of [[za, -1], [zb, 1]]) b.flat([[x, FL, z], [X, FL, z], [X, y, z], [x, y, z]], C.wall, [0, 0, d]); b.tube([[x, y, za], [x, y, zb]], 0.012, C.step, 5); }
    for (const d of DOORS) { b.box(-1.17, FL + 0.004, (d.z0 + d.z1) / 2, 0.09, 0.02, d.z1 - d.z0, 0.006, C.step); }
    // walls
    for (const q of [1, -1]) { const panes = q > 0 ? LEFTW : RIGHTW, holes = q < 0 ? DOORS : []; let z = Z0; for (const h of [...holes].sort((m, n) => m.z0 - n.z0)) { wall(q, z, h.z0, FL, BELT, C.wall, 3); z = h.z1; } wall(q, z, Z1 + 0.02, FL, BELT, C.wall, 3);
      const edges = [Z0, ...panes.flat(), Z1]; for (let i = 0; i < edges.length; i += 2) { let za = edges[i], zb = edges[i + 1]; for (const h of holes) if (h.z0 >= za - 0.02 && h.z1 <= zb + 0.02) { wall(q, za, h.z0, BELT, WT, C.wall); za = h.z1; } wall(q, za, zb, BELT, WT, C.wall); } b.sheet(1, 1, (u, v) => [q * (W(BELT) - 0.05 + v * 0.045), BELT, lerp(Z0, q < 0 ? -0.9 : 4.7, u)], C.wall, { dir: [0, 1, 0] });
      // cove with adverts and the route strip above the windows
      const cv = (za, zb, m, uv, o = 0) => b.sheet(1, 1, (u, v) => [q * (lerp(W(WT) - 0.055, W(WT) - (two ? 0.17 : 0.27), v) - o), lerp(WT - 0.01, CE, v) - o * 0.6, lerp(za, zb, u)], m, { dir: [-q, -0.6, 0], uv: uv && ((u, v) => [lerp(uv[0], uv[2], q > 0 ? u : 1 - u), lerp(uv[1], uv[3], v)]) }); cv(Z0, Z1 + 0.02, C.wall); const ads = ['ad0', 'ad1', 'ad2', 'ad3', 'ad1', 'ad0']; if (!two) for (let i = 0; i < 6; i++) { const za = -4.9 + i * 1.62 + (q > 0 ? 0.2 : 0); if (!(q < 0 && i === 3) && !(q > 0 && i === 2)) cv(za, za + 0.62, C.card, A[ads[(i + (q > 0 ? 2 : 0)) % 6]], 0.006); } const r = A.strip, k = q > 0 ? 0 : 0; void k; const sz = q > 0 ? (two ? [-3, 0.4] : [-1.5, 1.4]) : (two ? [0.6, 3.4] : [0.55, 3.0]); b.sheet(4, 1, (u, v) => { const t = lerp(0.12, 0.9, v); return [q * (lerp(W(WT) - 0.055, W(WT) - (two ? 0.17 : 0.27), t) - 0.008), lerp(WT - 0.01, CE, t) - 0.005, lerp(sz[0], sz[1], u)]; }, C.card, { dir: [-q, -0.6, 0], uv: (u, v) => [6 + lerp(r[0], r[2], q > 0 ? u : 1 - u), lerp(r[1], r[3], v)] });
    }
    // ceiling with two light strips, the back wall
    const cw = W(WT) - (two ? 0.17 : 0.27); if (two) { b.flat([[-cw, CE, Z0 - 0.1], [cw, CE, Z0 - 0.1], [cw, CE, 1.35], [-cw, CE, 1.35]], C.ceil, [0, -1, 0]); b.flat([[-cw, CE, 1.35], [0.5, CE, 1.35], [0.5, CE, 3.5], [-cw, CE, 3.5]], C.ceil, [0, -1, 0]); b.flat([[-cw, CE, 3.5], [cw, CE, 3.5], [cw, CE, Z1 + 0.6], [-cw, CE, Z1 + 0.6]], C.ceil, [0, -1, 0]); } else b.flat([[-cw, CE, Z0 - 0.15], [cw, CE, Z0 - 0.15], [cw, CE, Z1 + 0.6], [-cw, CE, Z1 + 0.6]], C.ceil, [0, -1, 0]);
    for (const x of two ? [-0.55] : [-0.62, 0.62]) for (let i = 0; i < 6; i++) b.box(x, CE - 0.008, -4.5 + i * 1.65, 0.13, 0.02, 1.35, 0.008, C.tube); if (two) for (let i = 0; i < 3; i++) b.box(0.62, CE - 0.008, -4.2 + i * 1.65, 0.13, 0.02, 1.35, 0.008, C.tube);
    b.flat([[-1.2, FL, Z0 - 0.12], [1.2, FL, Z0 - 0.12], [1.2, CE, Z0 - 0.12], [-1.2, CE, Z0 - 0.12]], C.wall, [0, 0, 1]); if (!two) b.flat([[-0.9, 1.64, Z0 - 0.11], [0.9, 1.64, Z0 - 0.11], [0.9, 2.42, Z0 - 0.11], [-0.9, 2.42, Z0 - 0.11]], C.dark, [0, 0, 1]);
    for (const s of S) if (!s.up) chair(b, s, s.love ? C.love : C.seat, s.love ? C.love2 : C.seat2);
    // stickers over the courtesy seats
    for (const q of [1, -1]) { const r = A.love, y0 = BELT + 0.02, y1 = y0 + 0.2, za = q > 0 ? 0.62 : 0.72, zb = za + 0.7; b.sheet(1, 1, (u, v) => [q * (W(1.3) - 0.056), lerp(1.0, 1.2, v), lerp(za, zb, u)], C.card, { dir: [-q, 0, 0], uv: (u, v) => [lerp(r[0], r[2], q > 0 ? u : 1 - u), lerp(r[1], r[3], v)] }); void y1; }
    // poles, rails, straps
    const RY = two ? 1.98 : 2.12, pole = (x, z, y0 = rearY(z), y1 = CE) => b.tube([[x, y0, z], [x, y1, z]], 0.017, C.pole, 7, false); const rl = two ? [-0.36] : [-0.42, 0.42]; for (const x of rl) { b.tube([[x, RY + 0.1, -4.4], [x, RY + 0.1, 3.3]], 0.016, C.pole, 7); for (const z of [-4.3, -1.8, 0.6, 3.2]) b.tube([[x, RY + 0.1, z], [x, CE, z]], 0.012, C.pole, 5, false); }
    for (const [x, z] of [[-0.27, 1.3], [0.27, 1.3], [-0.27, -1.75], [0.27, -1.75], [-0.27, -3.55], [0.27, -3.55], [-0.62, 0.5], [-0.62, -0.95], [-0.5, 3.4], [0.45, two ? 1.25 : 2.1]]) pole(x, z); pole(-0.62, -0.23); pole(0.62, -0.23); b.tube([[1.1, 1.05, -0.95], [1.1, 1.05, 0.4]], 0.015, C.pole, 6); b.box(1.12, 1.0, -0.95, 0.08, 0.7, 0.4, 0.04, C.seat2);
    for (const x of rl) for (let i = 0; i < 11; i++) { const z = -4.0 + i * 0.68; if (abs(z + 0.95) < 0.2) continue; b.box(x, RY + 0.02, z, 0.004, 0.17, 0.03, 0.002, C.strap); b.at([move(x, RY - 0.135, z), rotY((i * 2.4) % 0.5 - 0.25)], () => { const P = []; for (let k = 0; k <= 22; k++) { const a = k / 22 * 2 * PI; P.push([sin(a) * 0.05 * (1 + 0.25 * cos(a)) , cos(a) * 0.055, 0]); } b.tube(P, 0.0085, C.ring, 6, false); b.box(0, 0.062, 0, 0.05, 0.03, 0.035, 0.008, C.dark); }); }
    // cab: seat, dash, shield, fare machine
    b.box(0.66, 0.62, 4.0, 0.56, 0.5, 0.56, 0.06, C.dark); b.at([move(0.62, 1.08, 4.03), rotX(-0.12)], () => { b.box(0, 0.32, 0, 0.5, 0.72, 0.13, 0.05, C.dark); b.box(0, 0.76, 0.01, 0.3, 0.18, 0.1, 0.04, C.dark); }); b.box(0.62, 0.99, 4.27, 0.5, 0.13, 0.48, 0.05, C.dark);
    b.sheet(8, 5, (u, v) => { const a = v * 2.2, x = lerp(-0.25, 1.17, u); return [x, 1.12 + cos(a) * 0.1 - v * 0.34, lerp(5.42, 4.98, v) - sin(a) * 0.1]; }, C.dark, { dir: [0, 1, -0.6] }); b.sheet(1, 1, (u, v) => [lerp(-1.1, 1.17, u), lerp(FL, 1.14, v), 5.44], C.dark, { dir: [0, 0, -1] }); { const r = A.dash; b.at([move(0.62, 1.2, 5.0), rotX(-0.5)], () => b.flat([[0.23, -0.07, 0], [-0.23, -0.07, 0], [-0.23, 0.07, 0], [0.23, 0.07, 0]], C.screen, [0, 0, -1], quadUV(r))); }
    // half-height cab door and wall behind the driver
    b.box(0.22, 0.82, 4.35, 0.03, 0.9, 1.1, 0.012, C.love); b.box(0.7, 0.92, 3.62, 0.98, 1.1, 0.035, 0.012, C.wall); b.tube([[0.22, 1.27, 3.8], [0.22, 1.27, 4.9]], 0.016, C.pole, 6); b.flat([[0.26, 0.55, 3.6], [1.1, 0.55, 3.6], [1.1, 1.18, 3.6], [0.26, 1.18, 3.6]], C.card, [0, 0, -1], quadUV(A.rules).map((q, i, a) => a[[1, 0, 3, 2][i]]));
    b.box(0.02, 0.86, 4.62, 0.3, 0.98, 0.32, 0.03, C.steel); b.box(0.02, 1.42, 4.6, 0.24, 0.16, 0.12, 0.03, C.dark); b.at([move(-0.105, 1.42, 4.6)], () => b.flat([[0, -0.06, -0.05], [0, -0.06, 0.05], [0, 0.06, 0.05], [0, 0.06, -0.05]], C.screen, [-1, 0, 0], quadUV(A.reader)));
    // sign box over the aisle; the text itself is a live canvas (buses.js)
    b.box(-0.2, CE - (two ? 0.1 : 0.17), two ? 3.72 : 3.45, 1.24, 0.2, 0.07, 0.02, C.dark); for (const [x, z] of [[-0.62, 0.52], [0.62, -0.3], [-0.27, -1.75], [0.27, -3.55]]) { b.box(x + 0.02, 1.38, z, 0.05, 0.09, 0.05, 0.012, C.love2); b.box(x + 0.02, 1.39, z - 0.028, 0.03, 0.03, 0.012, 0.005, mat(0xd8261c, 0.4, 0, { lamp: LAMP.inside })); }
    if (two) {
      // staircase up along the left wall behind the cab, seven steps
      for (let i = 0; i < 8; i++) { const y = FL + (F2 - FL) * (i + 1) / 8, z = 3.36 - i * 0.255; b.box(0.86, y - 0.03, z - 0.127, 0.62, 0.06, 0.29, 0.01, C.floor); b.box(0.86, y - 0.01, z + 0.01, 0.62, 0.035, 0.03, 0.008, C.step); b.box(0.86, y - 0.14, z - 0.255, 0.62, 0.2, 0.015, 0.004, C.wall); }
      b.tube([[0.54, 1.3, 3.45], [0.54, 3.25, 1.5]], 0.017, C.pole, 6); b.sheet(1, 1, (u, v) => [0.545, lerp(FL + u * 2, FL + u * 2 + 0.05, v) , lerp(3.4, 1.4, u)], C.wall, { dir: [-1, 0, 0], double: true });
      // open deck: planks, seats, rail round the stairwell
      for (let i = 0; i < 13; i++) { const x = lerp(-1.11, 1.11, i / 12); const hole = x > 0.5; for (const [za, zb] of hole ? [[Z0, 1.35], [3.42, Z1 + 0.6]] : [[Z0, Z1 + 0.6]]) b.box(x, F2 + 0.004, (za + zb) / 2, 0.17, 0.02, zb - za, 0.004, C.wood); }
      for (const s of S) if (s.up) chair(b, s, C.seat, C.seat2); b.tube([[0.5, F2, 3.42], [0.5, F2 + 0.92, 3.42], [0.5, F2 + 0.92, 1.6], [0.5, F2, 1.6]], 0.02, C.pole, 6); b.tube([[0.5, F2 + 0.92, 3.42], [1.15, F2 + 0.92, 3.42], [1.15, F2, 3.42]], 0.02, C.pole, 6); b.tube([[0.5, F2 + 0.5, 3.42], [0.5, F2 + 0.5, 1.6]], 0.014, C.pole, 6);
      for (let i = 0; i < 16; i++) for (const q of [1, -1]) b.ellipsoid(q * 1.2, 3.4 - 0.07 * abs(sin(i * 1.571 + 0.785)) - 0.02, -5.1 + i * 0.62, 0.022, 0.03, 0.022, C.tube, 6, 4);
    }
    return b;
  }

  const hi = shell(0), l1 = shell(1), l2 = shell(2); out.body = hi.b; out.glass = hi.g; out.win = hi.w; out.low = l1.b; out.far = l2.b; out.inside = cabin();
  { // steering wheel (part 2) sits in the body so it turns with the wheels
    const x = 0.62, y = 1.3, z = 4.72, r = 0.23, t = 1.02; const b = hi.b; b.part = 2; b.at([move(x, y, z), rotX(-t)], () => { const P = []; for (let i = 0; i <= 18; i++) P.push([cos(i / 18 * 2 * PI) * r, sin(i / 18 * 2 * PI) * r, 0]); b.tube(P, 0.015, MAT.black, 5, false); b.box(0, 0, 0, 0.14, 0.12, 0.05, 0.02, MAT.black); b.box(0, 0, 0, r * 1.9, 0.04, 0.02, 0.008, MAT.dark); }); b.part = 0; Object.assign(out, { axisP: [x, y, z], axisD: [0, sin(t), cos(t)], axisK: -3.2 });
  }
  out.seats = [{ x: 0.62, y: 1.05, z: 4.25 }, ...S.map((q) => ({ x: q.x, y: q.y, z: q.z }))]; out.seatY = 1.05; out.hinge = [0, 0, 0]; out.doorX = W(1); out.hasDoor = true; out.doorRate = 2.6; out.hood = [two ? 1.95 : 2.05, 5.72];
  const tw = 0.3, x = 1.27 - tw / 2 - 0.05; out.wheels = [[x, hub, zf], [-x, hub, zf], [x, hub, zr], [-x, hub, zr]].map((p) => ({ p, r: hub, w: tw, steer: p[2] > 0, dual: p[2] < 0 }));
  // ---- walking space: rectangles the feet may use; ramps join heights along z
  const zones = [{ x0: -1.0, x1: 0.02, z0: 3.5, z1: 4.75, y: FL }, { x0: -0.25, x1: 0.25, z0: two ? -4.55 : -1.78, z1: 4.6, y: FL }, { x0: -1.0, x1: 1.0, z0: -0.86, z1: 0.4, y: FL }, { x0: -0.6, x1: 0.25, z0: 1.95, z1: 3.6, y: FL }];
  if (!two) zones.push({ x0: -0.25, x1: 0.25, z0: -2.02, z1: -1.78, y: FR, y1: FL }, { x0: -0.25, x1: 0.25, z0: -4.4, z1: -2.02, y: FR });
  else zones.push({ x0: -0.3, x1: 1.1, z0: 3.32, z1: 3.55, y: FL }, { x0: 0.6, x1: 1.12, z0: 1.4, z1: 3.36, y: F2, y1: FL }, { x0: -0.25, x1: 1.12, z0: 1.18, z1: 1.42, y: F2 }, { x0: -0.25, x1: 0.25, z0: -5.0, z1: 5.1, y: F2 }, { x0: -1.0, x1: 1.0, z0: 4.95, z1: 5.2, y: F2 });
  out.bus = { two, seats: S, zones, doors: DOORS.map((d) => ({ z: (d.z0 + d.z1) / 2, w: d.z1 - d.z0 })), ceil: CE, upper: F2, floorAt: rearY, FL, sign: { x: -0.2, y: CE - (two ? 0.1 : 0.17), z: (two ? 3.72 : 3.45) - 0.037, w: 1.18, h: 0.16 }, stand: [[-0.1, 3.0], [0.1, 2.3], [-0.1, 1.55], [0.7, 0.1], [0.8, -0.5], [-0.12, 0.7], [0.1, -1.3], [-0.3, -0.3], [0.1, 0.2], [-0.1, -2.6]].map(([x, z]) => ({ x, z, y: rearY(z) })) };
  return out;
}
const UP = [-4.6, -3.75, -2.9, -2.05, -1.2, -0.35, 0.5, 2.0, 2.85, 3.7];
void rotZ; void ROW;
