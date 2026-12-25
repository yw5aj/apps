// Sculpted heads: a smooth-union distance field is "ray-cast" onto a latitude/longitude grid, which gives organic shapes with clean
// topology, a real mouth slit driven by the jaw bone, eyeballs behind moving lids, ears, brows, and hair shells with locks.
import { B } from './char_rig.js';
import { S, L, TAU, mix, sat, sm, gauss } from './char_geo.js';
const { sin, cos, sqrt, abs, max, min, PI, hypot, exp } = Math;
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const ell = (x, y, z, cx, cy, cz, rx, ry, rz) => { x -= cx; y -= cy; z -= cz; const a = sqrt((x / rx) ** 2 + (y / ry) ** 2 + (z / rz) ** 2), b = sqrt((x / rx / rx) ** 2 + (y / ry / ry) ** 2 + (z / rz / rz) ** 2); return b < 1e-9 ? -min(rx, ry, rz) : a * (a - 1) / b; };
const cap = (x, y, z, ax, ay, az, bx, by, bz, r0, r1) => { const ux = bx - ax, uy = by - ay, uz = bz - az, t = sat(((x - ax) * ux + (y - ay) * uy + (z - az) * uz) / (ux * ux + uy * uy + uz * uz)); return hypot(x - ax - ux * t, y - ay - uy * t, z - az - uz * t) - mix(r0, r1, t); };

export const FACE0 = { jaw: 1, chin: 1, cheek: 1, brow: 1, nose: 1, noseW: 1, bridge: 1, lips: 1, mouthW: 1, eye: 1.06, eyeGap: 0.96, eyeTilt: 0.06, lidDrop: 0.2, round: 0, smile: 0.85, ear: 1, age: 0, kid: 0, long: 1, browT: 0.92, browA: 0.1, fem: 0 };
/** Distance to the head surface in centimetres; origin at the head centre, +z out of the face. */
function headField(f) {
  const jr = (5.75 - 0.35 * f.fem) * f.jaw + f.round * 0.7, ch = f.chin, ck = f.cheek + f.round * 0.12, yL = f.long, kid = f.kid, ex = 3.2 * f.eyeGap, ey = EYE_Y - kid * 0.9;
  return (x, y, z) => {
    const ax = abs(x); let d = ell(x, y, z, 0, 2.7, -1.3, 7.55, 8.3, 9.2);
    d = smin(d, ell(x, y, z, 0, -3.9 * yL, 1.9, jr, 6.7 * yL, 6.5), 3.2);                                               // facial mass
    d = smin(d, ell(ax, y, z, 3.6 * f.jaw, -5.6 * yL, 0.6, 1.9, 2.6, 3.4), 2.6);                                       // jaw angle
    d = smin(d, ell(x, y, z, 0, (-9.0 + kid * 0.7) * yL, 5.5 * ch, 1.9 * f.jaw, 1.55, 1.8), 2.4);                       // chin
    d = smin(d, ell(ax, y, z, 3.9, -1.9 - f.age * 0.5, 5.2, 2.3 * ck, 1.9 * ck, 2.1), 2.2);                           // cheekbone
    d = smin(d, ell(x, y, z, 0, -5.7 * yL, 6.3, 2.8, 2.3, 2.0), 1.8);                                                 // muzzle
    d = smin(d, cap(ax, y, z, 0.9, ey + 1.95, 7.5, 4.6, ey + 2.1, 5.3, 0.95 * f.brow, 0.75 * f.brow), 1.7);           // brow ridge
    d = smax(d, -ell(ax, y, z, ex, ey - 0.05, 9.0, 2.2, 1.45, 1.95), 1.5);                                             // eye socket
    const nl = f.nose, nw = f.noseW, ny = -2.55 * yL;                                                                 // nose: bridge, ball, wings, underside
    d = smin(d, cap(x, y, z, 0, ey + 0.9, 7.55 * f.bridge, 0, ny + 0.55, 8.15 + 1.0 * nl, 0.62, 0.78 * nw), 1.35);
    d = smin(d, ell(x, y, z, 0, ny, 8.35 + 1.05 * nl, 0.98 * nw, 0.86, 0.98), 0.75); d = smin(d, ell(ax, y, z, 1.05 * nw, ny - 0.18, 8.15 + 0.4 * nl, 0.62, 0.55, 0.85), 0.55);
    const my = MOUTH_Y * yL, mw = 2.62 * f.mouthW, crn = f.smile * 0.72, la = sat(ax / mw), ly = my + crn * la * la, lz = 8.35 - 1.35 * la * la, lt = f.lips * sqrt(max(0, 1 - la * la * 0.96));
    if (ax < mw + 1.2) { d = smin(d, hypot(ax > mw ? ax - mw : 0, (y - ly - 0.32 * lt) / 1, z - lz + 0.34) - 0.45 * lt - 0.04, 0.6); d = smin(d, hypot(ax > mw ? ax - mw : 0, y - ly + 0.40 * lt, z - lz + 0.42) - 0.52 * lt - 0.04, 0.6); d = smax(d, -(hypot(ax > mw ? ax - mw : 0, (y - ly) * 1.3, z - lz - 0.30) - 0.24 * (1 - 0.9 * la * la)), 0.32); }
    if (f.age > 5) { const nlf = hypot(ax - 2.9 - (y - ny) * -0.42, z - 7.0) - 0.28; d = smax(d, -max(nlf, abs(y + 4.2) - 1.7), 0.7 * f.age + 0.05); }
    return d;
  };
}
export const EYE_Y = 0.15, MOUTH_Y = -5.75, OY = -1.0;
const cache = new Map();
function caster(f) {
  const key = JSON.stringify(f); let c = cache.get(key); if (c) return c; const sd = headField(f);
  c = (dx, dy, dz) => { let t = 13.5, d; for (let i = 0; i < 22; i++) { d = sd(dx * t, OY + dy * t, dz * t); if (abs(d) < 0.008) break; t -= d * 0.82; if (t < 2) { t = 2; break; } } return t; };
  cache.set(key, c); return c;
}
/** Longitudes are denser on the face, latitudes denser between chin and brow; row `mr` runs exactly along the mouth. */
function headGrid(lod, f) {
  const nu = [52, 24, 12][lod], rows = []; const A = [[-1.5708, -1.12, [7, 3, 1]], [-1.12, 0, [15, 6, 2]], [0, 0.42, [12, 5, 2]], [0.42, 1.5708, [9, 4, 2]]];
  // latitudes are stored relative to the mouth: 0 = mouth line elevation
  const mEl = Math.atan2(MOUTH_Y * f.long - OY, 8.1); for (const [a, b, n] of [[-PI / 2, mEl - 0.42, [6, 2, 1]], [mEl - 0.42, mEl, [9, 3, 1]], [mEl, 0.34, [18, 6, 2]], [0.34, PI / 2, [9, 4, 2]]]) for (let i = 0; i < n[lod]; i++) rows.push(mix(a, b, i / n[lod])); rows.push(PI / 2); void A;
  const lons = []; for (let i = 0; i <= nu; i++) { const t = i / nu * 2 - 1; lons.push(PI * (0.42 * t + 0.58 * t * t * t)); }
  return { nu, rows, lons, mr: rows.findIndex((r) => abs(r - mEl) < 1e-6), mEl };
}
/** Adds a head (skin, eyes, lids, mouth, ears, brows) and registers the facial pivots on the skeleton. All sizes follow sk.hs. */
export function addHead(...a) { const g = headSteps(...a); let r; while (!(r = g.next()).done); return r.value; }
/** The same with places to stop (core/budget.js). */
export function* headSteps(mb, sk, face, lod, o = {}) {
  const f = { ...FACE0, ...face }, s = 0.01 * sk.hs * 1.015, cy = sk.h - 11.0 * s, cz = 0.012 * sk.hs, cast = caster(f), G = headGrid(lod, f), r = sk.rest, ex = 3.2 * f.eyeGap, ey = EYE_Y - f.kid * 0.9, er = 1.5 * f.eye;
  const H = { s, cy, cz, cast, f, hat: !!o.hat, X: (x) => x * s, Y: (y) => cy + y * s, Z: (z) => cz + z * s }, hitZ = (x, y) => surfZ(cast, x, y), ez = hitZ(ex, ey) - er * 0.50;
  const piv = (b, x, y, z) => { r[b * 3] = H.X(x); r[b * 3 + 1] = H.Y(y); r[b * 3 + 2] = H.Z(z); }; piv(B.jaw, 0, -2.2, 0.5); piv(B.lids, 0, ey, ez); piv(B.eyeL, ex, ey, ez); piv(B.eyeR, -ex, ey, ez); piv(B.brows, 0, ey + 2, 7); H.ez = ez; H.ey = ey; H.ex = ex; H.er = er;
  const mw = 2.5 * f.mouthW, nr = G.rows.length, rowOf = []; for (let j = 0; j < nr; j++) { rowOf.push([j, 0]); if (j === G.mr && lod < 2) rowOf.push([j, 1]); }                       // the mouth row exists twice: lower lip copy, upper lip copy
  const jawAt = (x, y, lower) => { const ax = abs(x), my = MOUTH_Y * f.long; if (lower === 1) return 0; const corner = 1 - sm(0.55, 1.02, ax / mw), down = sm(0, 2.4, my - y), side = 1 - sm(3.2, 6.8, ax); return sat(max(corner * (y <= my + 0.6 ? 1 : 0), down * side)); };
  mb.grid(G.nu, rowOf.length - 1, (u, v, p, i, j) => {
    const [jr, up] = rowOf[j], lon = G.lons[i], la = G.rows[jr]; let el = la; const fr = max(0, cos(lon)); const near = exp(-(((la - G.mEl) / 0.22) ** 2)); el += near * f.smile * 0.08 * sat((lon * 8 / mw) ** 2 * 1.0) * (abs(lon) < 0.6 ? 1 : max(0, 1 - (abs(lon) - 0.6) * 3));
    const ce = cos(el), dx = sin(lon) * ce, dy = sin(el), dz = cos(lon) * ce, t = cast(dx, dy, dz), x = dx * t, y = OY + dy * t, z = dz * t; p.x = H.X(x); p.y = H.Y(y); p.z = H.Z(z); p.u = 0.5 + lon / 3.6; p.v = (y + 12) / 24; if (p.u < 0.01) p.u = 0.01; if (p.u > 0.99) p.u = 0.99;
    const front = sm(0.1, 0.6, fr), sock = gauss(abs(x) - ex, 1.7) * gauss(y - ey, 1.15) * front; p.ao = 1 - 0.34 * sock - 0.25 * sm(-8.5, -11, y) - 0.3 * gauss(y - (-3.6 * f.long), 0.35) * gauss(x, 1.3) * front - (jr === G.mr && abs(x) < mw ? 0.35 : 0);
    p.blush = front * (0.55 * gauss(abs(x) - 4.0, 1.7) * gauss(y + 2.6, 1.5) + 0.4 * gauss(x, 1.0) * gauss(y + 2.5, 0.9)); const jw = lod < 2 ? jawAt(x, y, jr === G.mr ? up : jr > G.mr ? 1 : 0) : 0, nk = sm(-9.2, -11.5, y) * (z < 3 ? 1 : 0); p.b[0] = B.head; p.b[1] = B.jaw; p.b[2] = B.neck; p.w[0] = (1 - jw) * (1 - nk * 0.5); p.w[1] = jw; p.w[2] = nk * 0.5;
  }, { wrapU: true, pole0: true, pole1: true, slot: S.skin, slot2: S.lip, layer: L.FACE, pat: true, skip: lod < 2 ? (i, j) => rowOf[j][0] === rowOf[j + 1][0] : undefined });
  yield; if (lod < 2) {                                                                // mouth cavity + teeth
    const my = MOUTH_Y * f.long, zAt = (a) => hitZ(a * mw, my + f.smile * 0.5 * a * a) - 0.72 - 0.35 * a * a; mb.grid(8, 3, (u, v, p) => { const a = (u - 0.5) * 2, zt = hitZ(a * mw * 0.75, my + 1.5), zb = hitZ(a * mw * 0.75, my - 1.7); p.x = H.X(a * mw * 0.75); p.y = H.Y(my + (0.5 - v) * 1.7 * (1 - 0.6 * a * a) + f.smile * 0.5 * a * a); p.z = H.Z(mix(zt, zb, v) - 0.75 - 0.35 * sin(v * PI)); p.b[0] = B.head; p.b[1] = B.jaw; p.w[0] = 1 - v; p.w[1] = v; p.ao = 0.5; }, { slot: S.lip, slot2: S.black, layer: L.plain, flip: true });
    mb.grid(8, 2, (u, v, p) => { const a = (u - 0.5) * 2; p.x = H.X(a * mw * 0.66); p.y = H.Y(my + 0.6 - v * 0.62 + f.smile * 0.5 * a * a * 0.44); p.z = H.Z(zAt(a * 0.66) + 0.12 - 0.2 * a * a); p.b[0] = B.head; p.w[0] = 1; p.ao = 0.86 - 0.3 * abs(a); }, { slot: S.white, layer: L.plain, flip: true, rough: -0.35 });
  }
  for (const g of [1, -1]) {
    yield; const bone = g > 0 ? B.eyeL : B.eyeR; if (lod < 2) mb.ball(H.X(g * ex), H.Y(ey), H.Z(ez), er * s, er * s, er * s, [16, 8][lod], [10, 6][lod], { slot: S.white, slot2: S.iris, layer: L.EYE, fn: (u, v, p) => { p.b[0] = p.b[1] = bone; p.u = (p.x - H.X(g * ex)) / (er * s) * 0.5 + 0.5; p.v = (p.y - H.Y(ey)) / (er * s) * 0.5 + 0.5; if (p.z < H.Z(ez)) p.u = -1; } });
    else mb.ball(H.X(g * ex), H.Y(ey), H.Z(ez + 1.1), 1.2 * s, 0.7 * s, 0.9 * s, 6, 4, { slot: S.black, layer: L.plain, fn: (u, v, p) => { p.b[0] = B.head; } });
    if (lod < 2) lids(mb, H, g, lod);
    if (lod < 2) brow(mb, H, g, lod, hitZ);
    if (f.ear && lod < 2) ear(mb, H, g, lod);
  }
  void o; return H;
}
/** Surface depth z of the face at frontal position (x,y): marches along +z through the same caster. */
function surfZ(cast, x, y) { let z = 7; for (let i = 0; i < 9; i++) { const l = hypot(x, y - OY, z), t = cast(x / l, (y - OY) / l, z / l); z += (t - l) * 1.05; if (z < 0) return 0; } return z; }
function lids(mb, H, g, lod) {
  const { s, f, ex, ey, ez, er } = H, tilt = f.eyeTilt * g, R = er * 1.055, nu = [14, 8][lod], half = 1.38;
  // each lid is a shell band around the eyeball between the lash line and the socket; `edge` is the lash-line elevation
  for (const up of [1, 0]) {
    const drop = f.lidDrop, edge = (a) => up ? mix(0.62, -0.05, abs(a) ** 2.3) - drop * 0.62 + a * g * tilt : mix(-0.52, -0.02, abs(a) ** 2.2) + a * g * tilt + f.smile * 0.1, far = up ? 1.25 : -1.2;
    const at = (a, el, rr, p) => { const lo = a * half * (1 - 0.02), ce = cos(el); p.x = H.X(g * ex + sin(lo) * ce * rr); p.y = H.Y(ey + sin(el) * rr); p.z = H.Z(ez + cos(lo) * ce * rr); };
    mb.grid(nu, 4, (u, v, p) => { const a = (u - 0.5) * 2, e = edge(a), el = v < 0.3 ? e : mix(e, far, (v - 0.3) / 0.7), rr = v < 0.1 ? er * 0.99 : R * (1 + 0.045 * sm(0.3, 1, v)); at(a, el, rr, p); p.b[0] = up ? B.lids : B.head; p.b[1] = B.head; const top = up ? sm(0.55, 1, v) : 0; p.w[0] = 1 - top; p.w[1] = top; p.ao = up ? 0.74 + 0.26 * v : 0.9; p.blush = 0.16; }, { slot: S.skin, layer: L.skin, flip: !up });
    const w = up ? 0.13 + f.fem * 0.06 : 0.045; if (lod === 0 || up) mb.grid(nu, 2, (u, v, p) => { const a = (u - 0.5) * 2, e = edge(a), th = w * (1 - 0.55 * abs(a) ** 3) * (1 + (up ? f.fem * 0.8 * sm(0.2, 1, a * g) : 0)); at(a * (up ? 1 + 0.03 * f.fem * (a * g > 0 ? 1 : 0) : 1), e + (up ? th * v - 0.05 : -th * v), R * (1.012 + 0.03 * (1 - v) * up), p); p.b[0] = up ? B.lids : B.head; p.w[0] = 1; }, { slot: up ? S.black : S.skin, slot2: S.black, layer: L.plain, flip: !up, bone: up ? B.lids : B.head, w: up ? undefined : (p) => { p.mix = 0.55; } });
  }
}
function brow(mb, H, g, lod, hitZ) {
  const { f, ex, ey } = H, n = [9, 4][lod], T = 0.36 * f.browT; if (T <= 0) return; const pts = [];
  for (let i = 0; i <= 5; i++) { const t = i / 5, x = mix(1.25, 5.15, t) * (0.9 + 0.1 * f.eyeGap), y = ey + 2.42 + 0.42 * sin(t * PI * 0.8) - 0.12 * t * t * (1 + f.age * 0.6) + f.browA * (0.5 - t) * -1.1 + (f.fem ? 0.16 : 0); pts.push([H.X(g * x), H.Y(y), H.Z(hitZ(x, y) + 0.10), T * H.s * (1.05 - 0.75 * t * t) * (t < 0.1 ? 0.75 : 1), 0.22 * H.s]); }
  mb.tube(pts, [6, 4][lod], n, { slot: S.hair, layer: L.hair, bone: B.brows, up: [0, 0, 1], round: 8, rv: 0.3, ru: 0.4, fn: (u, v, p) => { p.b[0] = B.brows; } });
}
function ear(mb, H, g, lod) {
  const { s, cast } = H, side = cast(g, 0, -0.06), cx = side - 0.45, k = H.f.ear, n = [14, 7][lod];
  mb.grid(n, [6, 3][lod], (u, v, p) => { const a = u * TAU, e = 1 - 0.18 * max(0, -cos(a)), rr = [0.55, 1.0, 1.06, 0.93, 0.72, 0.36, 0][Math.round(v * 6)] ?? 0, out = [0, 0.55, 1.25, 1.42, 0.98, 0.62, 0.5][Math.round(v * 6)] ?? 0; const y = cos(a) * 3.05 * rr * e * k, z = sin(a) * 1.75 * rr * (1 - 0.22 * max(0, -cos(a))) * k; p.x = H.X(g * (cx + out * 0.9 - 0.32 * z * 0.6)); p.y = H.Y(-0.75 + y); p.z = H.Z(-0.7 + z * 0.92 - y * 0.18 * -1 - out * 0.25); p.b[0] = B.head; p.w[0] = 1; p.ao = v > 0.6 ? 0.62 : 1; p.blush = 0.32; }, { wrapU: true, pole1: true, slot: S.skin, layer: L.skin, flip: g > 0, bone: B.head });
  void s;
}

// ---- hair -------------------------------------------------------------------------------------------------------------------------
/** Hair cap: head surface pushed out by thick(lon, lat); where that is ≤ 0 the shell sinks under the skin and forms the hairline. */
function shell(mb, H, lod, thick, o = {}) {
  const nu = [44, 20, 12][lod], nv = [20, 9, 5][lod];
  mb.grid(nu, nv, (u, v, p) => { const lon = (u - 0.5) * TAU, el = mix(o.lo ?? -0.85, PI / 2, v ** 0.9), ce = cos(el), dx = sin(lon) * ce, dy = sin(el), dz = cos(lon) * ce, t = H.cast(dx, dy, dz), th0 = thick(lon, el, u, v), th = th0 > 0 && H.hat ? min(th0, 0.35 + 0.65 * sm(0.25, -0.1, el) * th0) : th0, rr = t + (th > 0 ? th : max(-0.7, th * 2)); p.x = H.X(dx * rr); p.y = H.Y(OY + dy * rr); p.z = H.Z(dz * rr); p.u = u * 4; p.v = v * 1.5; p.b[0] = B.head; p.w[0] = 1; p.ao = 0.72 + 0.28 * sm(0, 0.9, th) * sm(-0.5, 0.3, el); }, { wrapU: true, pole1: true, slot: o.slot ?? S.hair, slot2: o.slot2, layer: o.layer ?? L.hair, bone: B.head, rough: o.rough ?? 0 });
}
/** Front hairline elevation as a function of longitude; side burns and nape fall lower. */
const hairline = (lon, h0) => { const h = { ...h0, top: h0.top + (h0.low ? 0 : 0.2) }, a = abs(lon), jag = 0.035 * sin(lon * 23) + 0.022 * sin(lon * 41 + 1); return jag + (a < 0.75 ? h.top - (h.peak ?? 0) * gauss(a, 0.16) * 0.12 + (h.rec ?? 0) * gauss(a - 0.52, 0.2) * 0.35 : a < 1.75 ? mix(h.top - 0.06, h.side, sm(0.72, 1.12, a)) : mix(h.side + 0.28, h.nape, sm(1.72, 2.05, a))); };
const capThick = (h, vol) => (lon, el, u, v) => { const line = hairline(lon, h), e = (el - line); const t = sm(-0.02, h.soft ?? 0.3, e); return e < -0.015 ? -1 : mix(h.edge ?? 0.05, vol(lon, el), t) + (h.clump ?? 0.1) * sin(lon * (h.freq ?? 13) + sin(el * 5) * 1.3) * t; };
/** A tapered, slightly flattened lock along points given in head centimetres: [x,y,z,width]. */
function lock(mb, H, pts, lod, o = {}) { if (H.hat && !o.bone && pts[0][1] > 4) return; const n = pts.length - 1, lift = o.lift ?? 1.9, q = pts.map((a, i) => { let [x, y, z] = a; if (lift) { const dy = y - OY, R = hypot(x, dy, z) || 1, t = H.cast(x / R, dy / R, z / R) + lift * (i === n ? 0.45 : i === 0 ? 0.75 : 1); if (R < t && y > -6) { x *= t / R; y = OY + dy * t / R; z *= t / R; } } return [H.X(x), H.Y(y), H.Z(z), a[3] * H.s, (a[4] ?? a[3] * 0.5) * H.s]; }); mb.tube(q, [7, 4, 3][lod], [8, 4, 2][lod], { slot: S.hair, layer: L.hair, round: 6, up: o.up ?? [0, 0, 1], ru: 0.8, rv: 1, bone: B.head, rough: o.rough ?? 0, fn: (u, v, p) => { p.b[0] = B.head; p.b[1] = o.bone ?? B.head; p.w[0] = 1 - (o.bone ? sat(v) : 0); p.w[1] = o.bone ? sat(v) : 0; p.ao = 0.8 + 0.2 * v; } }); }
/** Curtain of hair hanging from the crown round the back: arc from -span to +span, falling to `len` cm below the crown. */
function curtain(mb, H, lod, { span = 2.1, len = 20, flare = 0, wave = 0, thick = 1.5, curl = 0, part = 0 }) {
  const nu = [36, 16, 10][lod], nv = [14, 7, 4][lod];
  for (const inner of lod < 2 ? [0, 1] : [0]) mb.grid(nu, nv, (u, v, p) => {
    const a = (u - 0.5) * 2, lon = PI + a * span, el0 = 0.95, y0 = 6.0, y = y0 - v * len, el = max(-0.42, mix(el0, -0.5, sat(v * len / 11))), ce = cos(el), t = H.cast(sin(lon) * ce, sin(el), cos(lon) * ce); let rad = t * ce + thick * (1 - 0.35 * v) * (inner ? 0.25 : 1); const drop = sat((v * len - 9) / 12); rad = mix(rad, 7.4 + flare * v, drop) + wave * sin(v * 9 + a * 3) * v + (inner ? 0 : 0.16 * sin(a * 23 + v * 2)) - curl * sm(0.75, 1, v) * 1.6;
    const on = H.drape ? sm(-10.5, -16, y) : 0; rad += on * ((inner ? 3.8 : 4.8) + 3 * sm(-16, -23, y)) * (0.25 + 0.75 * (0.5 - 0.5 * cos(lon)) ** 2);                    // long hair lies on the shoulders and back instead of inside the shirt
    const edge = 1 - 0.35 * abs(a) ** 8; p.x = H.X(sin(lon) * rad * 0.98); p.z = H.Z(cos(lon) * rad * (abs(a) > 0.8 ? 1 : 1.02) * edge); p.y = H.Y(y + part * abs(a)); const hw = sm(0.3, 1, v); p.b[0] = B.head; p.b[1] = B.hair; p.b[2] = B.chest; p.w[2] = on * 0.7; p.w[0] = (1 - hw * 0.8) * (1 - p.w[2]); p.w[1] = hw * 0.8 * (1 - p.w[2]); p.u = u * 4; p.v = v * len / 14; p.ao = inner ? 0.45 : 0.75 + 0.25 * v;
  }, { slot: S.hair, layer: L.hair, flip: inner === 1 });
}
const VOL = (top, side, back = side) => (lon, el) => mix(abs(lon) > 1.9 ? back : side, top, sm(0.35, 1.15, el));
/** Named hair styles. */
export const HAIR = {
  none() {},
  crop(mb, H, lod) { shell(mb, H, lod, capThick({ top: 0.62, side: -0.28, nape: -0.5, peak: 0.4, clump: 0.07 }, VOL(1.35, 0.55, 0.7))); if (lod < 2) for (let i = -3; i <= 3; i++) lock(mb, H, [[i * 1.25, 7.4, 5.6, 1.0], [i * 1.45 + 0.3, 7.7, 7.2, 0.95], [i * 1.6 + 0.9, 6.6 - abs(i) * 0.15, 8.1 - abs(i) * 0.42, 0.18]], lod); },
  tousled(mb, H, lod) {                                                                // 阿潮: longer on top, wind-swept to one side
    shell(mb, H, lod, capThick({ top: 0.6, side: -0.34, nape: -0.72, peak: 0.2, clump: 0.2, freq: 11 }, VOL(2.3, 1.05, 1.5)), { lo: -1 }); const R = [[-4.4, 5.0], [-3.1, 6.4], [-1.7, 7.0], [-0.1, 7.2], [1.5, 7.0], [3.0, 6.4], [4.2, 5.4]];
    for (const [i, [x, y]] of R.entries()) lock(mb, H, [[x * 0.8, y + 2.6, 4.2, 1.35], [x + 0.6, y + 1.9, 7.6 - abs(x) * 0.3, 1.3], [x + 1.7, y - 0.4 - (i % 2) * 0.8, 9.0 - abs(x + 1.2) * 0.55, 0.85], [x + 2.2, y - 2.0 - (i % 3) * 0.6, 8.7 - abs(x + 1.8) * 0.62, 0.12]], lod);
    if (lod < 2) for (let i = 0; i < 9; i++) { const a = PI + (i - 4) * 0.42, r = 8.3; lock(mb, H, [[sin(a) * r * 0.72, 5.5, cos(a) * r * 0.85 - 1, 1.2], [sin(a) * r * 0.98, 1.0, cos(a) * r * 1.12 - 1.1, 1.35], [sin(a) * r * 0.86, -4.6 - (i % 2), cos(a) * r * 1.02 - 1.2, 0.2]], lod, { up: [sin(a), 0, cos(a)] }); } },
  gel(mb, H, lod) {                                                                    // 高俊: hard, glossy, swept up and back
    shell(mb, H, lod, capThick({ top: 0.66, side: -0.1, nape: -0.42, peak: 0.5, clump: 0.12, freq: 17, soft: 0.2 }, VOL(1.9, 0.35, 0.45)), { rough: -0.34 }); for (let i = -4; i <= 4; i++) lock(mb, H, [[i * 1.0, 6.4, 7.5 - abs(i) * 0.26, 0.95], [i * 1.08, 9.6 - abs(i) * 0.18, 7.6 - abs(i) * 0.3, 1.12], [i * 1.05, 11.3 - abs(i) * 0.25, 3.8, 1.15], [i * 0.9, 10.0, -2.8, 0.25]], lod, { rough: -0.34 }); },
  silver(mb, H, lod) { shell(mb, H, lod, capThick({ top: 0.7, side: -0.2, nape: -0.55, rec: 0.75, clump: 0.1, freq: 15 }, VOL(1.7, 0.8, 0.95)), { rough: -0.12 }); for (let i = -3; i <= 3; i++) lock(mb, H, [[i * 1.35 + 0.4, 7.1, 6.8 - abs(i) * 0.35, 0.8], [i * 1.5 - 0.2, 9.2, 5.4 - abs(i) * 0.2, 1.15], [i * 1.6 - 0.9, 9.4 - abs(i) * 0.4, 0.4, 1.0], [i * 1.6 - 1.4, 7.6, -4.6, 0.2]], lod, { rough: -0.1 }); },
  buzz(mb, H, lod) { shell(mb, H, lod, capThick({ top: 0.7, side: -0.18, nape: -0.45, rec: 0.9, edge: 0.05, clump: 0.0 }, VOL(0.42, 0.28))); },
  bald(mb, H, lod) { shell(mb, H, lod, (lon, el) => { const a = abs(lon); return a > 1.25 && el < 0.55 - gauss(a - PI, 0.8) * 0.12 && el > (a < 1.9 ? -0.16 : -0.5) ? 0.38 * sm(0.55, 0.3, el) + 0.08 : -1; }); },
  bowl(mb, H, lod) { shell(mb, H, lod, capThick({ low: 1, top: 0.42, side: -0.3, nape: -0.5, edge: 0.8, soft: 0.5, clump: 0.09, freq: 19 }, VOL(1.6, 1.35, 1.2))); },
  pony(mb, H, lod) { shell(mb, H, lod, capThick({ top: 0.66, side: -0.22, nape: -0.55, peak: 0.3, clump: 0.07, freq: 22 }, VOL(0.95, 0.5, 0.6))); fringe(mb, H, lod, 0.6); lock(mb, H, [[0, 4.8, -9.6, 1.5, 1.5], [0, 5.0, -12.6, 2.0, 1.8], [0, 0.5, -14.8, 2.3, 2.0], [0.2, -6, -14.0, 1.7, 1.4], [0.4, -11, -12.4, 0.25, 0.25]], lod, { bone: B.hair }); },
  lowtail(mb, H, lod) { shell(mb, H, lod, capThick({ top: 0.64, side: -0.3, nape: -0.75, clump: 0.08, freq: 20 }, VOL(1.0, 0.7, 0.85)), { lo: -1 }); lock(mb, H, [[0, -5.0, -8.4, 1.3, 1.3], [0, -7.2, -10.2, 1.8, 1.7], [0.1, -12, -10.0, 1.6, 1.3], [0.2, -17, -9.2, 0.2, 0.2]], lod, { bone: B.hair }); },
  bun(mb, H, lod) { shell(mb, H, lod, capThick({ top: 0.66, side: -0.22, nape: -0.55, clump: 0.08, freq: 22 }, VOL(1.05, 0.55, 0.7))); mb.ball(H.X(0), H.Y(6.6), H.Z(-9.3), 3.1 * H.s, 2.9 * H.s, 2.8 * H.s, [14, 8, 6][lod], [9, 5, 4][lod], { slot: S.hair, layer: L.hair, bone: B.head, ru: 3, fn: (u, v, p) => { p.b[0] = B.head; } }); fringe(mb, H, lod, 0.5); },
  bob(mb, H, lod) { shell(mb, H, lod, capThick({ top: 0.5, side: -0.1, nape: 0.1, clump: 0.06, freq: 20 }, VOL(1.7, 1.5, 1.6))); curtain(mb, H, lod, { span: 1.98, len: 15.5, thick: 1.9, curl: 1 }); fringe(mb, H, lod, 1); },
  long(mb, H, lod) { shell(mb, H, lod, capThick({ top: 0.6, side: 0.0, nape: 0.1, clump: 0.07, freq: 18 }, VOL(1.6, 1.4, 1.6))); curtain(mb, H, lod, { span: 1.95, len: 29, thick: 1.8, wave: 0.35, flare: 1.2 }); sweep(mb, H, lod); },
  wavy(mb, H, lod) { shell(mb, H, lod, capThick({ top: 0.6, side: 0.0, nape: 0.1, clump: 0.16, freq: 14 }, VOL(1.9, 1.6, 1.8))); curtain(mb, H, lod, { span: 1.98, len: 24, thick: 2.2, wave: 0.9, flare: 2.6 }); sweep(mb, H, lod); },
  perm(mb, H, lod) {                                                                   // 芳姐 and her generation: proud, round, sprayed in place
    const bump = (lon, el) => 0.42 * sin(lon * 9 + sin(el * 7) * 1.4) * cos(el * 11 + cos(lon * 5)); shell(mb, H, lod, (lon, el) => { const line = hairline(lon, { top: 0.56, side: -0.42, nape: -0.7 }), e = el - line; return e < -0.02 ? -1 : mix(0.9, mix(3.4, 4.0, sm(0.2, 1.2, el)), sm(0, 0.35, e)) + bump(lon, el) * sm(0, 0.2, e) + 0.6 * gauss(lon - 0.5, 0.5) * gauss(el - 0.95, 0.4); }, { lo: -0.95 }); if (lod === 0) for (let i = 0; i < 7; i++) { const x = -4.2 + i * 1.4; lock(mb, H, [[x, 8.4, 6.8 - abs(x) * 0.3, 1.2], [x + 0.6, 7.6, 9.0 - abs(x) * 0.4, 1.25], [x + 1.4, 5.9, 8.7 - abs(x) * 0.42, 0.7], [x + 1.7, 6.6, 7.4 - abs(x) * 0.4, 0.2]], lod); } },
  curlyshort(mb, H, lod) { shell(mb, H, lod, (lon, el) => { const e = el - hairline(lon, { top: 0.62, side: -0.25, nape: -0.55, rec: 0.3 }); return e < -0.02 ? -1 : mix(0.35, 1.7, sm(0, 0.3, e)) + 0.45 * sin(lon * 12 + el * 5) * sin(el * 14 + lon * 3) * sm(0, 0.2, e); }); },
};
function fringe(mb, H, lod, k) { if (lod === 2 || !k) return; const n = 7; for (let i = 0; i < n; i++) { const x = mix(-4.6, 4.6, i / (n - 1)), z = 8.7 - x * x * 0.105; lock(mb, H, [[x * 0.7, 8.2, z - 3.0, 1.0], [x * 0.95, 6.8, z - 0.3, 1.15], [x * 1.05, 4.6, z + 0.35, 1.0], [x * 1.08, 6.6 - 3.9 * k - (i % 2) * 0.3, z + 0.2, 0.25]], lod); } }
function sweep(mb, H, lod) { if (lod === 2) return; for (const g of [1, -1]) for (let i = 0; i < 3; i++) lock(mb, H, [[g * 0.6, 8.6 - i * 0.2, 5.6 - i, 1.0], [g * (3.4 + i * 0.7), 7.4 - i * 0.4, 6.4 - i, 1.45], [g * (6.6 + i * 0.35), 3.2, 4.6 - i * 1.2, 1.35], [g * (7.4 + i * 0.1), -3.5, 2.6 - i * 1.3, 1.0], [g * 6.9, -9 - i * 2, 2.0 - i, 0.2]], lod, { up: [g, 0, 0.4] }); }

// ---- things worn on the head --------------------------------------------------------------------------------------------------------
const domeR = 9.6;
export const HAT = {
  cap(mb, H, lod, o = {}) { dome(mb, H, lod, { ry: 7.6, y: 3.6, slot: S.hat }); visor(mb, H, lod, o.back ? PI : 0, 1.15, 6.4); },
  bucket(mb, H, lod) { dome(mb, H, lod, { ry: 6.9, y: 3.6, slot: S.hat, flat: 0.5 }); brim(mb, H, lod, 9.7, 13.6, 3.7, -2.3, S.hat); },
  sun(mb, H, lod) { dome(mb, H, lod, { ry: 6.8, y: 4.0, slot: S.hat, layer: L.straw, flat: 0.4 }); brim(mb, H, lod, 9.5, 18.5, 4.2, -1.6, S.hat, L.straw); band(mb, H, lod, 9.85, 5.0, 1.5, S.hat2); },
  hard(mb, H, lod) { dome(mb, H, lod, { ry: 8.6, y: 3.6, slot: S.hat, r: 10.4, rough: -0.2 }); brim(mb, H, lod, 10.2, 12.6, 3.8, -0.5, S.hat); mb.box(H.X(0), H.Y(11.2), H.Z(-0.6), 1.3 * H.s, 1.2 * H.s, 7.6 * H.s, { slot: S.hat, bone: B.head, n: 0.6, rough: -0.2, w: (p) => { p.b[0] = B.head; } }); },
  peaked(mb, H, lod) { dome(mb, H, lod, { ry: 6.4, y: 4.2, slot: S.hat, r: 10.6, flat: 0.6 }); band(mb, H, lod, 9.95, 3.6, 2.6, S.hat2); visor(mb, H, lod, 0, 1.05, 4.6, S.black, 0.25); mb.ball(H.X(0), H.Y(6.4), H.Z(9.9), 1.0 * H.s, 1.2 * H.s, 0.4 * H.s, 8, 5, { slot: S.metal, bone: B.head, rough: -0.3, w: (p) => { p.b[0] = B.head; } }); },
  sailor(mb, H, lod) { dome(mb, H, lod, { ry: 5.4, y: 5.0, slot: S.hat, r: 10.3, flat: 0.7 }); band(mb, H, lod, 9.8, 4.4, 1.9, S.hat2); },
  helmet(mb, H, lod, o = {}) {                                                          // half helmet with a liner lip and strap; `fin` is the delivery firm's mascot detail
    dome(mb, H, lod, { ry: 10.4, y: 2.2, slot: S.hat, r: 11.0, rough: -0.28, low: -0.12 }); band(mb, H, lod, 11.15, 1.9, 0.9, S.hat2); visor(mb, H, lod, 0, 1.0, 4.4, S.hat2, 0.05, 2.3, 10.9);
    if (o.fin) mb.grid(6, 8, (u, v, p) => { const a = u * TAU, t = v, h = 1.9 * sin(t * PI) ** 0.7 * (0.35 + t); p.x = H.X(cos(a) * 1.0 * (1 - 0.6 * (sin(a) > 0 ? 1 : 0))); p.y = H.Y(11.9 - 0.9 * (t - 0.4) ** 2 * 9 + (sin(a) > 0 ? h : 0)); p.z = H.Z(mix(5, -9, t) - (sin(a) > 0 ? 2.5 * t : 0)); p.b[0] = B.head; }, { wrapU: true, slot: S.hat2, bone: B.head, rough: -0.2 });
    if (lod < 2) for (const g of [1, -1]) mb.tube([[H.X(g * 8.6), H.Y(1.5), H.Z(1), 0.5 * H.s, 0.2 * H.s], [H.X(g * 7.4), H.Y(-5), H.Z(2.4), 0.5 * H.s, 0.2 * H.s], [H.X(g * 2.0), H.Y(-10.3), H.Z(4.4), 0.5 * H.s, 0.2 * H.s]], 4, 6, { slot: S.black, bone: B.head, up: [g, 0, 0], fn: (u, v, p) => { p.b[0] = B.head; } }); },
  headband(mb, H, lod) { band(mb, H, lod, 0, 5.2, 1.5, S.hat); },
};
function dome(mb, H, lod, o) { const r = o.r ?? domeR; mb.grid([28, 14, 9][lod], [10, 6, 3][lod], (u, v, p) => { const a = u * TAU, f = v * PI / 2, c = cos(f) ** (o.flat ? 1 - o.flat * 0.6 : 1), sn = sin(f) ** (o.flat ? 1 : 1), y = o.y + (v === 0 ? (o.low ?? 0) * 8 : 0) + sn * o.ry; p.x = H.X(sin(a) * c * r * 0.875); p.z = H.Z(cos(a) * c * r * 1.03 - 0.9); p.y = H.Y(y); p.u = u * 3; p.v = v; p.b[0] = B.head; p.ao = 0.85 + 0.15 * v; if (o.slot === S.hat && lod === 0 && !o.rough) { const seam = abs(((u * 6) % 1) - 0.5); if (seam > 0.46) { p.ao *= 0.8; } } }, { wrapU: true, pole1: true, slot: o.slot, layer: o.layer ?? (o.rough ? L.plain : L.cotton), bone: B.head, rough: o.rough ?? 0 }); }
function brim(mb, H, lod, r0, r1, y, dy, slot, layer = L.cotton) { mb.grid([28, 14, 9][lod], 5, (u, v, p) => { const a = u * TAU, t = [0, 0.5, 1, 1, 0.5, 0][Math.round(v * 5)], under = v > 0.5 ? 1 : 0, r = mix(r0, r1, t); p.x = H.X(sin(a) * r * mix(0.875, 0.95, t)); p.z = H.Z(cos(a) * r * 1.02 - 0.9 * (1 - t)); p.y = H.Y(y + dy * t + 0.35 * sin(a * 2 + 1) * t - under * 0.25); p.u = u * 6; p.v = t; p.b[0] = B.head; p.ao = under ? 0.55 : 1; }, { wrapU: true, slot, layer, bone: B.head }); }
function band(mb, H, lod, r, y, hh, slot, layer = L.plain) { mb.grid([26, 14, 8][lod], 3, (u, v, p) => { const a = (u - 0.5) * TAU; let rr = r; if (!r) { const e = 0.45; rr = H.cast(sin(a) * cos(e), sin(e), cos(a) * cos(e)) * cos(e) + 0.7; p.x = H.X(sin(a) * rr); p.z = H.Z(cos(a) * rr); } else { p.x = H.X(sin(a) * rr * 0.875); p.z = H.Z(cos(a) * rr * 1.03 - 0.9); } p.y = H.Y(y + [-0.5, -0.45, 0.45, 0.5][Math.round(v * 3)] * hh); if (v === 0 || v === 1) { p.x *= 0.96; } p.b[0] = B.head; }, { wrapU: true, slot, layer, bone: B.head }); }
function visor(mb, H, lod, yaw, half, len, slot = S.hat, drop = 0.35, y0 = 3.8, r = 9.5) { mb.grid([14, 8, 5][lod], 5, (u, v, p) => { const a = (u - 0.5) * 2 * half, t = [0, 0.5, 1, 1, 0.5, 0][Math.round(v * 5)], un = v > 0.5 ? 1 : 0, l = len * cos((u - 0.5) * PI) ** 0.6 * t, x = sin(a) * r * 0.875, z = cos(a) * r * 1.03 - 0.9 + l, y = y0 - drop * l * 0.6 - un * 0.35 - 0.9 * (x / 8) ** 2 * t; const c = cos(yaw), s = sin(yaw); p.x = H.X(x * c + z * s); p.z = H.Z(-x * s + z * c); p.y = H.Y(y); p.u = u; p.v = t; p.b[0] = B.head; p.ao = un ? 0.6 : 1; }, { slot, layer: L.plain, bone: B.head }); }

/** Glasses, moustache, earrings, headset, headphones. */
export const WEAR = {
  glasses(mb, H, lod, o = {}) {
    if (lod === 2) return; const { ex, ey, ez, er } = H, z = ez + er + 0.75, rx = o.big ? 2.75 : 2.35, ry = o.big ? 2.3 : 1.75, up = o.onHead ? 1 : 0; const tr = (x, y, zz, p) => { if (up) { p.x = H.X(x * 1.06); p.y = H.Y(8.6 + (zz - z) * 0.5 + (y - ey) * 0.62); p.z = H.Z(7.0 + (zz - z) * 0.9 - (y - ey) * 0.75 + 1.4); } else { p.x = H.X(x); p.y = H.Y(y); p.z = H.Z(zz); } p.b[0] = B.head; p.w[0] = 1; };
    const sq = (v, n) => Math.sign(v) * abs(v) ** n, n = o.round ? 1 : 0.7;
    for (const g of [1, -1]) {
      mb.grid([20, 10][lod], 4, (u, v, p) => { const a = u * TAU, b = v * TAU, w = 0.2, r = 1 + cos(b) * w / rx; tr(g * ex * 1.02 + sq(cos(a), n) * rx * r, ey - 0.12 + sq(sin(a), n) * ry * (1 + cos(b) * w / ry), z + sin(b) * w - 0.12 * (cos(a) * g > 0 ? cos(a) * cos(a) * 4 : 0), p); }, { wrapU: true, slot: o.frame ?? S.black, bone: B.head, rough: -0.25, flip: true });
      if (o.dark) mb.grid([16, 8][lod], 2, (u, v, p) => { const a = u * TAU; tr(g * ex * 1.02 + sq(cos(a), n) * rx * v, ey - 0.12 + sq(sin(a), n) * ry * v, z + 0.05 - 0.12 * (cos(a) * g > 0 ? cos(a) * cos(a) * 4 : 0) * v, p); p.mix = 0; p.ao = 0.7 + 0.5 * sin(a) * v; }, { slot: S.black, bone: B.head, rough: -0.45 });
      if (!up) mb.tube([[H.X(g * (ex + rx)), H.Y(ey + 0.6), H.Z(z - 0.5), 0.16 * H.s], [H.X(g * 7.4), H.Y(ey + 0.5), H.Z(3.6), 0.16 * H.s], [H.X(g * 7.7), H.Y(ey + 0.2), H.Z(-0.6), 0.16 * H.s]], 4, 5, { slot: o.frame ?? S.black, bone: B.head, fn: (u, v, p) => { p.b[0] = B.head; } });
    }
    mb.grid(6, 4, (u, v, p) => { const b = v * TAU, x = mix(-(ex - rx), ex - rx, u); tr(x * 1.05, ey + 0.35 + 0.25 * cos(u * PI - PI / 2) + cos(b) * 0.14, z + 0.1 + sin(b) * 0.14, p); }, { slot: o.frame ?? S.black, bone: B.head });
  },
  stache(mb, H, lod) { if (lod === 2) return; for (const g of [1, -1]) lock(mb, H, [[g * 0.1, -4.35, 9.05, 0.42, 0.4], [g * 1.3, -4.45, 8.85, 0.5, 0.42], [g * 2.7, -5.1, 7.9, 0.14, 0.14]], lod, { lift: 0.12 }); },
  goatee(mb, H, lod) { if (lod === 2) return; lock(mb, H, [[-1.2, -8.2, 7.4, 0.5], [0, -8.8, 7.7, 1.0, 0.6], [1.2, -8.2, 7.4, 0.5]], lod, { lift: 0.15 }); },
  beard(mb, H, lod) { const g0 = [22, 12, 8][lod]; mb.grid(g0, [8, 5, 3][lod], (u, v, p) => { const lon = (u - 0.5) * 2.9, el = mix(-1.15, -0.62 + 0.62 * sat((abs(lon) - 0.55) / 0.8), v), ce = cos(el), t = H.cast(sin(lon) * ce, sin(el), cos(lon) * ce), th = 0.75 * sin(PI * min(1, v * 0.9 + 0.1)) ** 0.6 * sm(1.45, 1.1, abs(lon)) + (v > 0.95 ? -0.5 : 0) + 0.08 * sin(lon * 24); p.x = H.X(sin(lon) * ce * (t + th)); p.y = H.Y(OY + sin(el) * (t + th)); p.z = H.Z(cos(lon) * ce * (t + th)); p.u = u * 2; p.v = v; p.b[0] = B.jaw; p.b[1] = B.head; const hw = sm(0.7, 1.3, abs(lon)); p.w[0] = 1 - hw; p.w[1] = hw; }, { slot: S.hair, layer: L.hair }); },
  earring(mb, H, lod) { if (lod) return; for (const g of [1, -1]) mb.ball(H.X(g * 7.75), H.Y(-4.6), H.Z(-0.1), 0.45 * H.s, 0.75 * H.s, 0.45 * H.s, 8, 6, { slot: S.metal, bone: B.head, rough: -0.4, fn: (u, v, p) => { p.b[0] = B.head; } }); },
  headset(mb, H, lod) { if (lod === 2) return; arch(mb, H, 0.35); ear2(mb, H, 1, 1.5, S.black); mb.tube([[H.X(7.9), H.Y(-1.6), H.Z(0.6), 0.2 * H.s], [H.X(7.0), H.Y(-4.6), H.Z(4.6), 0.18 * H.s], [H.X(3.6), H.Y(-6.0), H.Z(8.4), 0.18 * H.s]], 5, 8, { slot: S.black, bone: B.head, fn: (u, v, p) => { p.b[0] = B.head; } }); mb.ball(H.X(3.3), H.Y(-6.0), H.Z(8.7), 0.6 * H.s, 0.5 * H.s, 0.6 * H.s, 8, 6, { slot: S.black, bone: B.head, fn: (u, v, p) => { p.b[0] = B.head; } }); },
  phones(mb, H, lod) { if (lod === 2) return; arch(mb, H, 0.7); for (const g of [1, -1]) ear2(mb, H, g, 2.6, S.bag2); },
};
function arch(mb, H, w) { mb.tube([-1, -0.62, 0, 0.62, 1].map((a) => { const t = a * 1.62; return [H.X(sin(t) * 8.7), H.Y(-0.4 + cos(t) * 11.6), H.Z(-0.6), w * H.s, 0.3 * H.s]; }), 6, 14, { slot: S.black, bone: B.head, up: [1, 0, 0], fn: (u, v, p) => { p.b[0] = B.head; } }); }
function ear2(mb, H, g, r, slot) { mb.ball(H.X(g * 8.3), H.Y(-0.9), H.Z(-0.6), 1.0 * H.s, r * 1.1 * H.s, r * H.s, 12, 8, { slot, bone: B.head, rough: -0.15, fn: (u, v, p) => { p.b[0] = B.head; } }); }
