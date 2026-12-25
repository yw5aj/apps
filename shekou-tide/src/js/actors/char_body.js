// Bodies and layered clothes. Everything is lofted from one parametric body: garments are the body plus ease, hanging from its widest
// points, with modelled folds; trims (plackets, pockets, bands, collars) are laid on the garment surface so they always fit.
import { B, A_POSE, warpF, unwarpF } from './char_rig.js';
import { S, L, TAU, mix, sat, sm, gauss, table, torsoW, legW, armW, set2 } from './char_geo.js';
const { sin, cos, abs, max, min, PI, hypot, sqrt, sign } = Math;
const SA = sin(A_POSE), CA = cos(A_POSE), t3 = [0, 0, 0];

/** Body cross-sections keyed by height fraction of the trunk (0 hip joint … 1 skull base): [f, half width, front depth, back depth]. */
function bodyTable(b) {
  const f = b.sex === 'f' ? 1 : 0, be = b.belly ?? 0, fat = b.fat ?? 0, mu = b.muscle ?? 0, w = (m, fm) => mix(m, fm, f) + fat * 0.022;
  return [
    [-0.4, w(0.172, 0.172), 0.098, 0.112], [-0.13, w(0.170, 0.172), 0.098, 0.115], [-0.05, w(0.162, 0.168), 0.097, 0.120], [0.04, w(0.163, 0.170), 0.100 + be * 0.03, 0.128], [0.14, w(0.149, 0.150), 0.102 + be * 0.075, 0.108],
    [0.25, w(0.137, 0.116) + be * 0.022, 0.100 + be * 0.115, 0.088], [0.36, w(0.136, 0.114) + be * 0.022, 0.104 + be * 0.105, 0.092], [0.48, w(0.144, 0.123) + be * 0.012, 0.112 + be * 0.06, 0.104 + mu * 0.006],
    [0.60, w(0.150, 0.129) + mu * 0.007, 0.120 + be * 0.02 + mu * 0.01 + f * 0.004, 0.112], [0.70, w(0.157, 0.136) + mu * 0.007, 0.110 + mu * 0.008, 0.112], [0.775, w(0.160, 0.137), 0.090, 0.102],
    [0.83, w(0.126, 0.105), 0.067, 0.090], [0.87, w(0.070, 0.057), 0.052, 0.072], [0.91, w(0.053, 0.043) + mu * 0.004, 0.047, 0.061], [1.02, w(0.051, 0.0415) + mu * 0.004, 0.047, 0.056],
  ];
}
export function makeBody(sk, b) {
  const rows = bodyTable(b), k = sk.k * (1 + 0.12 * (b.kid ?? 0)), tor = sk.headY - sk.hipY, fy = (y) => unwarpF((y - sk.hipY) / tor), bust = b.sex === 'f' ? (b.bust ?? 0.5) * (1 - (b.kid ?? 0)) : 0;
  /** Surface point for angle a (0 = front, + = left) at height y; e adds ease. */
  const sec = (a, y, e, out) => {
    const f = fy(y); table(rows, f, t3); const s = sin(a), c = cos(a), n = 0.90; let rx = t3[0] * k + e, rz = (c > 0 ? t3[1] : t3[2]) * k + e;
    if (bust && c > 0) rz += bust * 0.036 * k * gauss(f - 0.575, 0.075) * (gauss(abs(a) - 0.5, 0.33) + 0.35 * gauss(a, 0.5));
    if (c < 0) rz += 0.012 * k * gauss(f + 0.03, 0.08) * gauss(PI - abs(a) - 0.45, 0.3) - 0.008 * k * gauss(PI - abs(a), 0.22) * sm(0, 0.3, f) * sm(0.8, 0.6, f);
    out.x = sign(s) * abs(s) ** n * rx; out.z = sign(c) * abs(c) ** n * rz - 0.012 * sk.k * sm(0.3, 0.9, f); out.y = y; return out;
  };
  return { sk, b, k, tor, sec, y: (f) => sk.hipY + tor * warpF(f), f: fy, legR: legTable(b), armR: armTable(b) };
}
const legTable = (b) => { const f = b.sex === 'f' ? 1 : 0, fat = (b.fat ?? 0) * 0.012, m = (b.muscle ?? 0) * 0.005; return [[0, 0.034, 0.036, 0], [0.06, 0.034, 0.038, -0.004], [0.2, 0.041 + fat * 0.3, 0.046, -0.010], [0.33, 0.051 + m + fat * 0.5, 0.057 + m, -0.016], [0.43, 0.050 + fat * 0.4, 0.052, -0.010], [0.5, 0.051 + fat * 0.4, 0.054, 0.001], [0.6, 0.060 + fat, 0.064 + m, 0.003], [0.8, 0.076 + f * 0.003 + fat + m, 0.081 + m, 0.002], [0.95, 0.084 + f * 0.004 + fat + m, 0.092 + m, -0.002], [1.05, 0.082, 0.094, -0.006]]; };
const armTable = (b) => { const f = b.sex === 'f' ? 0.86 : 1, m = (b.muscle ?? 0) * 0.007 + (b.fat ?? 0) * 0.006; return [[-0.08, 0.036, 0.046], [0, 0.046 * f + m, 0.056 * f + m], [0.1, 0.050 * f + m, 0.058 * f + m], [0.28, 0.046 * f + m, 0.052 * f + m], [0.44, 0.040 * f + m * 0.6, 0.043 * f + m * 0.5], [0.53, 0.038 * f, 0.041 * f], [0.62, 0.040 * f + m * 0.5, 0.043 * f + m * 0.5], [0.8, 0.032 * f, 0.034 * f], [0.95, 0.025 * f, 0.0285 * f], [1.05, 0.0245 * f, 0.029 * f]]; };

// ---- garments on the trunk ------------------------------------------------------------------------------------------------------
/** Trunk garment surface between heights y0 (hem) and y1 (neck). Cloth hangs from the widest body section above it. */
export function trunk(body, { y0, y1, ease = 0.012, slope = 0.35, dip = 0, fold = 1, flare = 0, tuck = 0, seed = 1 }) {
  const { k, sec } = body, N = 40, hang = [], q = { x: 0, y: 0, z: 0 }; let mx = 0, mf = 0, mb = 0; const dy = (y1 - y0) / N;
  for (let i = N; i >= 0; i--) { const y = mix(y0, y1, i / N), es = ease * (1 - 0.72 * sm(0.74, 1, i / N)), x = abs(sec(PI / 2, y, es, q).x), f = sec(0, y, es, q).z, b = -sec(PI, y, es, q).z; mx = max(x, mx - slope * dy); mf = max(f, mf - slope * dy); mb = max(b, mb - slope * dy); hang[i] = [mx / x, mf / f, mb / b]; }
  const surf = (a, y, off, out) => {
    const v = sat((y - y0) / (y1 - y0)), yy = y - dip * (0.5 + 0.5 * cos(a)) ** 1.6 * sm(0.72, 1, v), i = min(N - 1, Math.floor(v * N)), t = v * N - i, h0 = hang[i], h1 = hang[i + 1];
    sec(a, yy, ease * (1 - 0.72 * sm(0.74, 1, v)) + off, out); out.x *= mix(h0[0], h1[0], t); out.z *= out.z > 0 ? mix(h0[1], h1[1], t) : mix(h0[2], h1[2], t);
    const lo = 1 - sm(0, 0.55, v), wav = 0.75 * fold * k * (0.0035 * lo * sin(a * 5 + seed) + 0.0022 * lo * sin(a * 9 - y * 22 + seed * 2) + 0.0032 * gauss(body.f(y) - 0.26, 0.12) * sin(y * 95 + 2.2 * cos(a * 2 + seed)) * (0.4 + 0.6 * abs(sin(a)))), m = 1 + flare * lo + wav / 0.14 - tuck * gauss(v, 0.05);
    out.x *= m; out.z *= m; out.y = yy; return out;
  };
  return { surf, y0, y1, body };
}
/** Skirt-like weights below the hips: cloth follows the nearer leg. */
const skirtW = (sk) => { const tw = torsoW(sk), k = sk.k; return (p) => { if (p.y > sk.hipY + 0.03 * k) return tw(p); const t = sm(sk.hipY + 0.03 * k, sk.hipY - 0.16 * k, p.y) * 0.94, l = sm(-0.07 * k, 0.07 * k, p.x), kn = sm(sk.kneeY + 0.05 * k, sk.kneeY - 0.25 * k, p.y) * 0.55, lf = l > 0.5; p.b[0] = B.hips; p.b[1] = B.thighL; p.b[2] = B.thighR; p.b[3] = lf ? B.shinL : B.shinR; p.w[0] = 1 - t; p.w[1] = t * l * (lf ? 1 - kn : 1); p.w[2] = t * (1 - l) * (lf ? 1 : 1 - kn); p.w[3] = t * kn * max(l, 1 - l); }; };
/** Emit a trunk garment. open(v) or number = half opening angle at the front (jackets), th = hem thickness. */
export function emitTrunk(mb, G, lod, o = {}) {
  const { surf, y0, y1, body } = G, sk = body.sk, nu = [30, 16, 10][lod], nv = o.nv ?? [22, 9, 5][lod], open = o.open ?? 0, openAt = typeof open === 'function' ? open : () => open, th = (o.th ?? 0.008) * body.k, w = o.skirt ? skirtW(sk) : torsoW(sk);
  mb.grid(nu, nv + 1, (u, v, p, i, j) => {                                              // row 0 is the hem rolled inside
    const vv = max(0, j - 1) / nv, y = mix(y0, y1, vv), op = openAt(vv), a = op ? op + u * (TAU - 2 * op) : (u - 0.5) * TAU, inner = (j === 0 ? 1 : 0) + (op && (i === 0 || i === nu) ? 1 : 0);
    surf(a, y, (o.off ?? 0) - (o.inner ? 0.009 * sm(0.45, 0.9, abs(a)) : 0) - (inner ? th * 1.4 : 0), p); if (j === 0) p.y += th * 1.1; if (o.hemWave) p.y += o.hemWave * sin(a * 3) * (1 - vv); if (o.hemDrop) p.y += o.hemDrop(a) * (1 - sm(0, 0.35, vv));
    p.u = o.span ? u : u * 2; p.v = o.span ? vv : y / 0.5; p.ao = mix(0.86, 1, sm(0, 0.12, vv)) * (1 - 0.25 * gauss(abs(a) - PI / 2, 0.35) * gauss(body.f(p.y) - 0.68, 0.12)) * (inner ? 0.5 : 1); if (o.mixFn) p.mix = o.mixFn(a, vv);
  }, { wrapU: !open, slot: o.slot ?? S.top, slot2: o.slot2, layer: o.layer ?? L.cotton, pat: o.pat, rough: o.rough, w });
  if (o.skirt && lod < 2) mb.grid([18, 10][lod], [5, 3][lod], (u, v, p) => { surf((u - 0.5) * TAU, mix(y0 + th, min(y1, y0 + 0.30 * body.k), v), (o.off ?? 0) - th * 1.4, p); p.ao = 0.55 - 0.35 * v; }, { wrapU: true, flip: true, slot: o.slot ?? S.top, layer: L.plain, w });       // the inside of the skirt, seen when it swings
}
/** Patch laid on a garment: angles a0..a1, heights ya..yb, raised by off, edges tucked in. */
export function patch(mb, G, lod, a0, a1, ya, yb, o = {}) {
  if (lod === 2 && !o.far) return; const nu = o.nu ?? [8, 4, 3][lod], nv = o.nv ?? [5, 3, 2][lod], sk = G.body.sk, w = o.skirt ? skirtW(sk) : torsoW(sk), full = abs(a1 - a0) > 6.2;
  mb.grid(nu, nv, (u, v, p, i, j) => { const e = (!full && (i === 0 || i === nu)) || j === 0 || j === nv, t = o.taper ? 1 - o.taper * (1 - v) : 1, a = (a0 + a1) / 2 + (u - 0.5) * (a1 - a0) * t + (o.lean ?? 0) * v; G.surf(a, mix(ya, yb, v), (e ? 0.0005 : (o.off ?? 0.004)) * G.body.k, p); if (o.dy) p.y += o.dy(u, v); p.u = u * (o.ru ?? 1); p.v = v * (o.rv ?? 1); p.ao = e ? 0.72 : 1; }, { wrapU: full, slot: o.slot ?? S.top2, slot2: o.slot2, layer: o.layer ?? L.plain, pat: o.pat, rough: o.rough, w });
}
export function button(mb, G, lod, a, y, r = 0.0055, slot = S.top2) { if (lod) return; const c = G.surf(a, y, 0.003 * G.body.k, { x: 0, y: 0, z: 0 }); mb.ball(c.x, c.y, c.z, r, r, r * 0.45, 8, 4, { slot, w: torsoW(G.body.sk), rough: -0.2 }); }
/** Shirt collar: a stand that folds over into two points. */
export function collar(mb, body, lod, o = {}) {
  if (lod === 2) return; const sk = body.sk, k = body.k, y = body.y(o.f ?? 0.865), h = (o.h ?? 0.036) * k, pnt = (o.point ?? 0.035) * k, open = o.open ?? 0.28, w = torsoW(sk), T = { x: 0, y: 0, z: 0 }, top = sk.rest[B.neck * 3 + 1] - 0.03;
  mb.grid([26, 14][lod], 6, (u, v, p) => {
    const a = open + u * (TAU - 2 * open), fr = (0.5 + 0.5 * cos(a)) ** 5, q = Math.round(v * 6), rise = [0, 0.5, 1, 1.05, 0.6, 0.12, 0][q], out = [0.004, 0.005, 0.008, 0.013, 0.02, 0.026, 0.02][q], drop = v > 0.5 ? (v - 0.5) * 2.4 * pnt * fr : 0;
    body.sec(a, y + 0.002, 0, T); const m = 1 + (out * k + (o.ease ?? 0.004) + (v > 0.6 ? fr * 0.012 : 0)) / hypot(T.x, T.z); p.x = T.x * m; p.z = T.z * m + (o.z ?? 0); p.y = y - 0.010 * k + rise * h - 0.018 * k * (0.5 + 0.5 * cos(a)) - drop; p.u = u * 3; p.v = v * 0.4; p.ao = v < 0.3 ? 0.7 : 1;
  }, { slot: o.slot ?? S.top, layer: o.layer ?? L.cotton, w: (p) => { const yy = p.y; p.y = min(yy, top); w(p); p.y = yy; } });
}
/** Ribbed neck band for tees and sweatshirts. */
export function neckband(mb, G, lod, slot = S.top, r = 0.007) { if (lod === 2) return; const T = { x: 0, y: 0, z: 0 }; mb.grid([26, 14][lod], 5, (u, v, p) => { const a = (u - 0.5) * TAU, b = v * TAU; G.surf(a, G.y1, 0, T); const m = 1 + cos(b) * r / hypot(T.x, T.z); p.x = T.x * m; p.z = T.z * m; p.y = T.y + sin(b) * r * 1.3; p.u = u * 6; p.v = v * 0.1; p.ao = 0.9; }, { wrapU: true, slot, layer: L.knit, w: torsoW(G.body.sk) }); }

// ---- sleeves, arms, hands -------------------------------------------------------------------------------------------------------
/** Tube round an arm from s0 to s1 (fractions of arm length). ease is metres at 1.72 m, or a function of t. */
export function sleeve(mb, body, g, lod, s0, s1, o = {}) {
  const sk = body.sk, len = sk.ua + sk.fa, w = armW(sk, g), k = sk.k, nu = [20, 9, 6][lod], nv = o.nv ?? [max(4, Math.round((s1 - s0) * 22)), max(2, Math.round((s1 - s0) * 9)), max(2, Math.round((s1 - s0) * 5))][lod], ea = typeof o.ease === 'function' ? o.ease : () => o.ease ?? 0, x0 = g * sk.sh, y0 = sk.shY, cuff = o.cuff ?? 0, fo = (o.fold ?? 0) * k, r2 = [0, 0];
  mb.grid(nu, nv + (cuff ? 1 : 0), (u, v, p, i, j) => {
    const end = cuff && j === nv + 1, t = min(1, j / nv), f = mix(s0, s1, t), s = f * len - (end ? cuff * 1.6 : 0), a = u * TAU, ca = cos(a), sa = sin(a), dome = s0 < 0 ? sqrt(sat(1 - sat((0.055 - f) / 0.155) ** 2.2)) : 1; table(body.armR, f, r2); let e = ea(t) * k * (0.35 + 0.45 * sm(-0.02, 0.16, f)) - (end ? cuff : 0); if (ca < 0 && f < 0.5) e *= 1 + 0.75 * ca * sm(0.5, 0.36, f);                 // cloth between arm and ribs is pressed flat
    if (fo) e += fo * (0.0042 * gauss(f - 0.535, 0.07) * sin(s * 170 + ca * 1.6) * (0.35 - 0.65 * sa) + 0.0020 * sin(s * 62 + 2.4 * sin(a + g)) * t + 0.0022 * sin(a * 2 + s * 24) * t);
    const n = ca * (r2[0] * k + e) * dome * (ca > 0 ? 1 - 0.10 * (1 - dome) : 1) - (o.sag ?? 0) * max(0, -ca) * t * k; p.x = x0 + g * (SA * s + CA * n); p.y = y0 - CA * s + SA * n; p.z = -0.012 * k + sa * (r2[1] * k + e) * (0.35 + 0.65 * dome); p.u = u * (o.ru ?? 1); p.v = o.span ? t : s / 0.4; p.ao = (end ? 0.45 : 1) * (1 - 0.3 * sm(0.12, 0, f) * (ca < 0 ? 1 : 0.2)); if (o.mixFn) p.mix = o.mixFn(t); w(p, s);
  }, { wrapU: true, slot: o.slot ?? S.top, slot2: o.slot2, layer: o.layer ?? L.cotton, pat: o.pat, rough: o.rough, flip: g < 0 });
}
export function armBand(mb, body, g, lod, f, wid, ease, slot, layer = L.plain, rough = 0) { sleeve(mb, body, g, lod, f - wid / 2, f + wid / 2, { ease, slot, layer, nv: 2, cuff: 0.002, rough }); }
/** Hand in the arm frame: palm loft, four curled fingers, thumb. Far LODs use a mitten. */
export function hand(mb, body, g, lod, o = {}) {
  const sk = body.sk, k = sk.k * (body.b.sex === 'f' ? 0.9 : 1) * (1 + (body.b.kid ?? 0) * 0.05), len = sk.ua + sk.fa, hb = g > 0 ? B.handL : B.handR, fb = hb + 1, fo = hb - 1, ox = g * (sk.sh + SA * len), oy = sk.shY - CA * len, oz = -0.012 * sk.k, slot = o.slot ?? S.skin, layer = o.slot ? L.leather : L.skin, hl = 0.088 * sk.k, flip = g < 0;
  const put = (p, d, n, z) => { p.x = ox + g * (SA * d + CA * n); p.y = oy - CA * d + SA * n; p.z = oz + z; };        // d along fingers, n out of the back of the hand, z to the thumb
  if (lod === 2) { mb.grid(6, 4, (u, v, p) => { const a = u * TAU, r = sin(max(0.02, min(0.98, v)) * PI) ** 0.6; put(p, mix(-0.01, 0.15, v) * k, cos(a) * 0.016 * k * r - 0.012 * v * k, sin(a) * 0.036 * k * r); set2(p, hb, fb, sm(0.5, 0.7, v)); }, { wrapU: true, slot, layer, flip }); return; }
  const pr = [[0, 0.024, 0.017, 0], [0.2, 0.028, 0.018, 0.002], [0.5, 0.037, 0.0165, 0.003], [0.8, 0.0405, 0.0150, 0], [1, 0.0390, 0.0120, -0.001], [1.1, 0.034, 0.006, -0.002]], q = [0, 0, 0];
  mb.grid([14, 8][lod], [8, 4][lod], (u, v, p) => { const a = u * TAU, f = v * 1.1; table(pr, f, q); put(p, f * hl - 0.012 * (1 - v), cos(a) * q[1] * k + 0.002 * k, sin(a) * q[0] * k + q[2] * k); if (v < 0.12) set2(p, hb, fo, (0.12 - v) * 4); else set2(p, hb, fb, sm(0.8, 1, v)); p.ao = 0.94; }, { wrapU: true, pole1: true, slot, layer, flip });
  const F = lod ? [[0, 0.080, 0.034]] : [[0.0285, 0.074, 0.0092], [0.0098, 0.083, 0.0096], [-0.0092, 0.078, 0.0092], [-0.0270, 0.061, 0.0080]];
  for (const [z, l, r] of F) mb.grid(lod ? 8 : 7, lod ? 4 : 7, (u, v, p) => { const a = u * TAU, t = v, th = 0.54 * t, d = hl * 0.96 + l * k * (t - 0.036 * t * t), n = -l * k * 0.2 * t * t - 0.001, e = (t > 0.85 ? sqrt(max(0, 1 - ((t - 0.85) / 0.15) ** 2)) : 1) * (1 - 0.18 * t + (lod ? 0 : 0.05 * gauss(t - 0.42, 0.06))), rn = (lod ? 0.011 : r) * k * e; put(p, d + sin(th) * cos(a) * rn, n + cos(th) * cos(a) * rn, z * k * (1 + 0.1 * t) + sin(a) * r * k * e); set2(p, hb, fb, sm(-0.05, 0.12, v)); p.blush = 0.25 * t; }, { wrapU: true, pole1: true, slot, layer, flip });
  mb.grid(7, 6, (u, v, p) => { const a = u * TAU, t = v, r = (0.0125 - 0.003 * t) * k * (t > 0.8 ? sqrt(max(0, 1 - ((t - 0.8) / 0.2) ** 2)) : 1), d = (0.018 + 0.064 * t) * k, z = (0.018 + 0.036 * sqrt(t) + 0.004 * t) * k, n = (-0.004 - 0.016 * t) * k; put(p, d - sin(a) * r * 0.45, n + cos(a) * r, z + sin(a) * r * 0.9); p.b[0] = hb; p.w[0] = 1; }, { wrapU: true, pole1: true, slot, layer, flip, bone: hb });
}

// ---- legs -----------------------------------------------------------------------------------------------------------------------
/** Tube round a leg between f0 (bottom) and f1 (top) as fractions of hip height. */
export function leg(mb, body, g, lod, f0, f1, o = {}) {
  const sk = body.sk, w = legW(sk, g), k = sk.k * (1 + 0.1 * (body.b.kid ?? 0)), nu = o.arc ? 4 : [20, 9, 6][lod], nv = o.nv ?? [max(4, Math.round((f1 - f0) * 26)), max(2, Math.round((f1 - f0) * 10)), max(2, Math.round((f1 - f0) * 5))][lod], ea = typeof o.ease === 'function' ? o.ease : () => o.ease ?? 0, r3 = [0, 0, 0], cuff = o.cuff ?? 0, H = sk.hipY, sd = o.seed ?? 0, fo = (o.fold ?? 0) * 0.42 * k;
  mb.grid(nu, nv + (cuff ? 1 : 0), (u, v, p, i, j) => {
    const end = cuff && j === 0, t = max(0, j - (cuff ? 1 : 0)) / nv, f = mix(f0, f1, t), y = f * H + (end ? cuff * 1.6 : 0), a = o.arc ? (u - 0.5) * o.arc : u * TAU; table(body.legR, f, r3); let e = ea(t) * k - (end ? cuff : 0) - (o.under ? 0.024 * k * sm(0.915, 0.985, f) : 0) - (o.hem ? 0.026 * k * sm(o.hem - 0.01, o.hem + 0.05, f) : 0);          // under a hanging top the thigh slims where the hem covers it
    if (fo) e += fo * (0.0050 * gauss(f - 0.53, 0.07) * sin(y * 150 + 1.5 * cos(a + sd)) + 0.0065 * gauss(t, 0.10) * sin(y * 120 + 2 * sin(a + g + sd)) + 0.0026 * sm(0.75, 1, t) * sin(a * 3 + y * 45 + sd) + 0.0012 * sin(a * 3 + y * 14));
    if (o.lining) e -= 0.006 * k; p.x = g * (sk.hip + 0.003 * k + cos(a) * (r3[0] * k + e)); p.y = y; p.z = sin(a) * (r3[1] * k + e) + r3[2] * k; p.u = u; p.v = o.span ? t : y / 0.45; p.ao = (end ? 0.45 : 1) * (1 - 0.35 * sm(0.75, 1, t) * sat(-cos(a))); if (o.lining) p.ao = 0.5 * (1 - t); if (o.mixFn) p.mix = o.mixFn(t, a); w(p);
  }, { wrapU: !o.arc, slot: o.slot ?? S.bottom, slot2: o.slot2, layer: o.layer ?? L.cotton, pat: o.pat, rough: o.rough, flip: o.lining ? g < 0 : g > 0 });
}
/** Seat of trousers/shorts between the leg tubes and the waist, plus an optional belt. */
export function seat(mb, body, lod, o = {}) {
  const sk = body.sk, k = sk.k, w = torsoW(sk), y1 = body.y(o.waist ?? 0.17), y0 = sk.hipY - 0.085 * k, e = (o.ease ?? 0.008) * k;
  mb.grid([26, 14, 10][lod], [9, 5, 3][lod], (u, v, p) => { const a = (u - 0.5) * TAU, y = mix(y0, y1, v), r = v < 0.34 ? sqrt(sat(v / 0.34)) * 0.98 + 0.02 : 1; body.sec(a, max(y, sk.hipY - 0.03 * k), o.under ? mix(e, -0.012 * k, sm(sk.hipY - 0.05 * k, sk.hipY + 0.02 * k, y)) : e, p); p.x *= r; p.z *= r; p.y = y; p.u = u * 2; p.v = y / 0.45; p.ao = 0.7 + 0.3 * sm(0, 0.4, v); }, { wrapU: true, pole0: true, slot: o.slot ?? S.bottom, layer: o.layer ?? L.cotton,
    w });
  if (o.belt !== undefined && lod < 2) { const G = { body, surf: (a, y, off, q) => body.sec(a, y, e + off, q) }; patch(mb, G, lod, -PI, PI, y1 - 0.038 * k, y1 + 0.001, { slot: o.belt, nu: [26, 14][lod], nv: 3, off: 0.005, layer: L.leather }); patch(mb, G, lod, -0.14, 0.14, y1 - 0.040 * k, y1 + 0.002, { slot: S.metal, off: 0.010, nv: 4, rough: -0.3 }); }
}

// ---- shoes ----------------------------------------------------------------------------------------------------------------------
const SOLE = [[0, 0.018, 0], [0.04, 0.027, 0], [0.18, 0.032, 0], [0.42, 0.031, 0.002], [0.66, 0.0425, 0.004], [0.8, 0.043, 0.004], [0.93, 0.032, 0.001], [1, 0.012, -0.002]];
const THICK = { sneaker: 0.028, runner: 0.034, leather: 0.018, flip: 0.02, boot: 0.032, heel: 0.012, sandal: 0.022 }, TOP = { sneaker: 0.088, runner: 0.082, leather: 0.082, boot: 0.17, heel: 0.045 };
export function shoe(mb, body, g, lod, kind) {
  const sk = body.sk, k = sk.k * (body.b.sex === 'f' ? 0.93 : 1) * (1 + (body.b.kid ?? 0) * 0.12), fb = g > 0 ? B.footL : B.footR, x0 = g * (sk.hip + 0.002), Lf = (kind === 'leather' || kind === 'boot' ? 0.285 : 0.272) * k, z0 = -0.072 * k, q = [0, 0], hq = [0], sport = kind === 'runner' || kind === 'sneaker', wd = kind === 'flip' ? 1.06 : kind === 'heel' ? 0.86 : 1.04, th = THICK[kind] * k, heelUp = kind === 'heel' ? 0.05 * k : 0, ball = sk.rest[(fb + 1) * 3 + 2];
  const w = (p) => set2(p, fb, fb + 1, sm(-0.02 * k, 0.025 * k, p.z - ball)), lift = (t) => heelUp * (1 - sm(0.25, 0.72, t)) + (sport ? 0.012 * k * sm(0.82, 1, t) + 0.004 * k * sm(0.1, 0, t) : 0.005 * k * sm(0.85, 1, t)), nu = [18, 10, 6][lod], nv = [16, 8, 4][lod];
  mb.grid(nu, nv, (u, v, p) => { const a = u * TAU, t = sat((v * nv - 1) / (nv - 2)), c = cos(a), s = sin(a); table(SOLE, t, q); const hw = q[0] * k * wd * (v === 0 || v === 1 ? 0 : 1); p.x = x0 + g * q[1] * k + sign(c) * abs(c) ** 0.45 * hw * 1.05; p.y = lift(t) + (s > 0 ? th * min(1, s * 6) : 0); p.z = z0 + t * Lf; p.ao = 0.85; p.u = t; p.v = u; }, { slot: kind === 'leather' || kind === 'heel' || kind === 'boot' ? S.black : S.shoe2, layer: L.plain, wrapU: true, w });
  if (kind === 'flip' || kind === 'sandal' || kind === 'heel') foot(mb, body, g, lod, th, lift, x0, z0, Lf, k, w);
  if (kind === 'flip' || kind === 'sandal') { if (lod < 2) for (const d of [-1, 1]) mb.tube([[x0 + g * 0.008 * k, th + 0.018 * k, z0 + 0.80 * Lf, 0.0045 * k, 0.004 * k], [x0 + d * 0.026 * k, th + 0.043 * k, z0 + 0.68 * Lf, 0.0095 * k, 0.003 * k], [x0 + d * 0.040 * k, th + 0.02 * k, z0 + 0.46 * Lf, 0.0095 * k, 0.003 * k], [x0 + d * 0.036 * k, th - 0.004, z0 + 0.40 * Lf, 0.008 * k, 0.003 * k]], 5, 8, { slot: S.shoe, layer: L.plain, up: [0, 1, 0], w }); return; }
  if (kind === 'heel') mb.tube([[x0, 0, z0 + 0.03 * k, 0.009 * k], [x0, heelUp * 0.6, z0 + 0.03 * k, 0.012 * k], [x0, heelUp + th * 0.6, z0 + 0.036 * k, 0.024 * k]], [8, 6, 4][lod], 3, { slot: S.shoe, layer: L.leather, w });
  const topY = TOP[kind] * k, H = [[0, 0.80], [0.05, 0.98], [0.2, 1], [0.34, 0.99], [0.46, 0.80], [0.62, 0.60], [0.78, 0.46], [0.92, 0.33], [1, 0.12]];
  mb.grid(nu, nv, (u, v, p) => { const a = u * PI, t = sat((v * nv - 1) / (nv - 2)), c = cos(a), s = sin(a); table(SOLE, t, q); table(H, t, hq); const ank = sm(0.46, 0.3, t), hw = q[0] * k * wd * (v === 0 || v === 1 ? 0 : 1), ht = topY * (kind === 'heel' ? (t < 0.1 ? 1 : t < 0.62 ? 0.62 : 0.72) : hq[0]), nar = 1 - (0.12 + 0.18 * ank) * s * s; p.x = x0 + g * q[1] * k + sign(c) * abs(c) ** 0.72 * hw * nar; p.y = lift(t) + th * 0.8 + (ht - th * 0.6) * abs(s) ** (ank > 0.5 ? 0.42 : 0.62); p.z = z0 + t * Lf; p.u = t * 2; p.v = u * 1.4; p.ao = 0.8 + 0.2 * s; if (sport) p.mix = t > 0.86 || t < 0.1 ? 1 : 0; }, { slot: S.shoe, slot2: sport ? S.shoe2 : S.shoe, layer: kind === 'runner' ? L.mesh : kind === 'sneaker' ? L.cotton : L.leather, rough: kind === 'leather' ? -0.25 : 0, w });
  if (lod === 0 && (sport || kind === 'boot')) for (let i = 0; i < 5; i++) { const t = 0.42 + i * 0.062, hy = topY * table(H, t, hq)[0]; mb.tube([[x0 - 0.021 * k, hy * 0.93 + 0.001, z0 + t * Lf + 0.003, 0.0032 * k], [x0, hy + th * 0.28 + 0.005 * k, z0 + t * Lf + 0.007 * k, 0.0036 * k], [x0 + 0.021 * k, hy * 0.93 + 0.001, z0 + t * Lf + 0.003, 0.0032 * k]], 5, 4, { slot: S.shoe2, layer: L.plain, w }); }
  if (kind === 'boot' && lod < 2) leg(mb, body, g, lod, 0.10, 0.24, { ease: 0.012, slot: S.shoe, layer: L.leather, cuff: 0.004 });
}
const FOOT = [[0, 0.028], [0.08, 0.060], [0.22, 0.092], [0.36, 0.088], [0.5, 0.062], [0.66, 0.042], [0.82, 0.026], [0.95, 0.018], [1, 0.008]];
function foot(mb, body, g, lod, th, lift, x0, z0, Lf, k, w) {
  const q = [0, 0], hq = [0];
  mb.grid([12, 8, 5][lod], [14, 7, 4][lod], (u, v, p) => { const a = u * PI, t = v * 0.96 + 0.02, c = cos(a), s = sin(a), shut = v === 0 || v === 1 ? 0 : 1; table(SOLE, t, q); table(FOOT, t, hq); p.x = x0 + g * q[1] * k + c * shut * q[0] * k * 0.93 * (1 - 0.25 * s * s); p.y = th + lift(t) - 0.003 + hq[0] * k * abs(s) ** 0.7; p.z = z0 + t * Lf; if (lod === 0 && t > 0.8) p.y -= 0.004 * k * abs(sin((c + 1) * PI * 2.5)) * sm(0.8, 0.95, t); p.blush = sm(0.8, 1, t) * 0.4; }, { slot: S.skin, layer: L.skin, w });
}
/** Neck and upper chest skin shown above a neckline. */
export function neckSkin(mb, body, lod, f0 = 0.72) {
  const sk = body.sk, y0 = body.y(f0), y1 = sk.headY + 0.035 * sk.k;
  mb.grid([20, 10, 7][lod], [12, 6, 4][lod], (u, v, p) => { const a = (u - 0.5) * TAU, y = mix(y0, y1, v), f = body.f(y), nk = sm(0.86, 0.95, f), aa = abs(a); body.sec(a, y, -(0.012 * sm(0.7, 1.3, aa) + (lod ? 0.006 : 0)) * sk.k * sm(0.90, 0.85, f), p); p.z += 0.004 * nk; if (lod === 0) { const m = 1 + nk * 0.05 * gauss(aa - mix(0.25, 1.25, sat((f - 0.86) / 0.16)), 0.16) + 0.06 * gauss(f - 0.855, 0.014) * gauss(aa - 0.75, 0.4); p.x *= m; p.z *= m; } p.u = u * 2; p.v = y / 0.3; p.ao = 1 - 0.42 * sm(0.93, 1, f) * (cos(a) > -0.3 ? 1 : 0.4); p.blush = 0.1; }, { wrapU: true, slot: S.skin, layer: L.skin, w: torsoW(sk) });
}
export const skinArm = (mb, body, g, lod, s0 = 0, s1 = 1.02) => sleeve(mb, body, g, lod, s0, s1, { slot: S.skin, layer: L.skin });
export const skinLeg = (mb, body, g, lod, f0 = 0.06, f1 = 0.7, hem = 0) => leg(mb, body, g, lod, f0, f1, { slot: S.skin, layer: L.skin, hem });
export { skirtW, torsoW as trunkW };

/**
 * Room the arms must leave: outer radius of the clothed trunk with its bags by angle and height, sleeve radii, thigh radii, and the elbow
 * flare at which a hanging arm just clears the outfit. Read by Rig._clear and by the locomotion clips.
 */
export function clearance(mb, body, G, first, strapped = false) {
  const sk = body.sk, k = sk.k, na = 32, y0 = sk.hipY - (G.y0 < sk.hipY - 0.1 * k ? 0.26 : 0.12) * k, y1 = body.y(0.78), ny = 24, dy = (y1 - y0) / (ny - 1), r = new Float32Array(na * ny), q = { x: 0, y: 0, z: 0 }, P = mb.pos, up = (x, y, z, grow) => { const j = Math.round((y - y0) / dy), A = (Math.atan2(x, z) / TAU + 1) * na, R = hypot(x, z); if (j < 0 || j >= ny) return; for (let b = -grow; b <= grow; b++) for (const i of grow ? [Math.floor(A), Math.ceil(A)] : [Math.round(A)]) { const o = max(0, min(ny - 1, j + b)) * na + i % na; if (R > r[o]) r[o] = R; } };
  for (let j = 0; j < ny; j++) for (let i = 0; i < na * 3; i++) { const a = i / na / 3 * TAU, y = y0 + j * dy; body.sec(a, max(y, sk.hipY - 0.06 * k), 0.014 * k, q); up(q.x, y, q.z, 0); if (y >= G.y0 - dy) { G.surf(a, max(y, G.y0), strapped && cos(a) > 0.1 ? 0.020 * k : 0.003, q); up(q.x, y, q.z, 0); } }
  for (let t = first; t < mb.idx.length; t += 3) { const a = mb.idx[t] * 3, b = mb.idx[t + 1] * 3, c = mb.idx[t + 2] * 3, bn = mb.si[mb.idx[t] * 4]; if (bn !== B.chest && bn !== B.hips && bn !== B.spine) continue; for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8 - i; j++) { const u = i / 8, v = j / 8, w = 1 - u - v; up((P[a] * u + P[b] * v + P[c] * w) * 1.05, P[a + 1] * u + P[b + 1] * v + P[c + 1] * w, (P[a + 2] * u + P[b + 2] * v + P[c + 2] * w) * 1.08, 1); } }
  let mx = 0; for (const v of r) mx = max(mx, v); const len = sk.ua + sk.fa, rad = (f0, f1) => { let m = 0.03 * k; for (let i = 0; i < mb.n; i++) { const bn = mb.si[i * 4], bw = mb.si[i * 4 + 1]; if (bn !== B.armL && bn !== B.foreL && !(bn === B.handL && bw === B.foreL)) continue; const dx = P[i * 3] - sk.sh, d2 = P[i * 3 + 1] - sk.shY, s = dx * SA - d2 * CA, n = dx * CA + d2 * SA; if (s > f0 * len && s < f1 * len) m = max(m, hypot(n, P[i * 3 + 2] + 0.012 * k)); } return m; };
  const re = rad(0.44, 0.62), rf = rad(0.62, 0.86), rw = rad(0.86, 1.02), thigh = (y0, y1, f) => { table(body.legR, f, leg); let m = leg[1] * k + 0.016 * k; for (let i = 0; i < mb.n; i++) if ((mb.si[i * 4] === B.thighL || mb.si[i * 4 + 1] === B.thighL || mb.si[i * 4] === B.hips) && P[i * 3 + 1] > y0 && P[i * 3 + 1] < y1 && P[i * 3] > sk.hip) m = max(m, hypot(P[i * 3] - sk.hip, P[i * 3 + 2])); return m; }, leg = [0, 0, 0], span = sk.hipY - sk.kneeY, t0 = thigh(sk.hipY - span * 0.6, sk.hipY - span * 0.12, 0.92), t1 = thigh(sk.kneeY - span * 0.1, sk.kneeY + span * 0.5, 0.56), C = { r, na, ny, y0, dy, max: mx, ru: 0.040 * k, re: re * 0.92, rf: rf * 0.95, rw: rw * 0.95, rh: 0.035 * k, t0, t1, ab: [0, 0] };
  const rowAt = (y) => max(0, min(ny - 1, Math.round((y - y0) / dy))), reach = sk.ua + sk.fa + sk.hl;
  for (const s of [0, 1]) { const ia = s ? na * 3 / 4 : na / 4; let w = 0; for (const f of [0.92, 1.05]) { const j = Math.round((sk.shY - sk.ua * f - y0) / dy); for (const d of [-1, 0, 1]) w = max(w, r[max(0, min(ny - 1, j)) * na + ia + d] * cos(d / na * TAU)); } const lean = (x, len) => Math.asin(max(0, min(0.45, (x - sk.sh) / len))); C.ab[s] = min(0.46, max(0.10, lean(w + C.re, sk.ua), lean(sk.hip + max(t0, t1) + C.rh - 0.01 * k, sk.ua + sk.fa), G.y0 < y0 + 0.02 ? lean(r[rowAt(sk.shY - reach) * na + ia] + C.rh, reach) : 0)); }
  return C;
}
