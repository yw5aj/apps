// 明华轮 — a 168 m white liner of 1962, for ever moored in a lagoon it can no longer leave.
// Local frame: +z bow, +x port (the plaza side), y = 0 is the plaza. Main deck about 6.4 m up with a real sheer line.
import * as THREE from 'three';
import { Geo, M, PAT, mat, vary, frame, inside } from './kit.js';
import { cafe, bench, lifebuoy, planter, stairs, sail, parasol, CLOTH, vec } from './furniture.js';

export const L2 = 84, BEAM = 10.6, WATER = -0.7;
const lerp = (a, b, t) => a + (b - a) * t, cl = (v) => Math.min(1, Math.max(0, v));
/** Height of the weather deck along the ship (sheer). */
export const deckY = (z) => 6.4 + 2.9 * cl((z - 18) / 66) ** 1.9 + 0.9 * cl((-z - 34) / 50) ** 2;
const bulwark = (z) => 1.12 * cl((z - 45) / 3.5);
/** Half breadth at station t (0 stern … 1 bow) for level l (0 waterline … 1 deck edge). */
function halfB(t, l) {
  l = cl(l); if (t < 0.17) { const a = 1 - t / 0.17; return BEAM * Math.max(0, 1 - a ** lerp(1.9, 2.3, l)) ** lerp(0.95, 0.5, l); }
  const tf = lerp(0.5, 0.66, l); if (t > tf) return BEAM * (1 - ((t - tf) / (1 - tf)) ** lerp(1.55, 2.35, l)); return BEAM;
}
const zAt = (t, l) => { const q = cl(1 - l); return lerp(-L2 + 5.5 * q ** 1.5, L2 - 10 * q ** 1.15, t); };
/** Deck-edge half breadth at ship station z. */
export const edge = (z) => halfB((z + L2) / (2 * L2), 1);
const dist = (u) => { const c = 0.5 - 0.5 * Math.cos(u * Math.PI); return lerp(u, c, 0.75); };
function hullPoint(u, l, side, lift = 0) { const t = dist(u), z = zAt(t, l); const y = WATER + l * (deckY(z) - WATER) + lift * bulwark(z); return [side * (halfB(t, l) + lift * bulwark(z) * 0.12 * cl(halfB(t, l))), y, z]; }
/** Outline of a deck at station range, following the hull with a margin. */
export function deckPoly(z0, z1, margin = 0, maxW = 99, n = 46) { const a = [], b = []; for (let i = 0; i <= n; i++) { const z = lerp(z0, z1, i / n), w = Math.min(maxW, Math.max(0.02, edge(z) - margin)); a.push([w, z]); b.unshift([-w, z]); } return [...a, ...b]; }
/** Deck-house outline: straight sides with rounded front/back. */
export function house(z0, z1, hw, rf, ra, n = 9) { const p = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; p.push([hw * Math.cos(a) ** 0.75, z1 - rf + rf * Math.sin(a)]); } for (let i = n - 1; i >= 0; i--) { const a = i / n * Math.PI / 2; p.push([-hw * Math.cos(a) ** 0.75, z1 - rf + rf * Math.sin(a)]); } for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; p.push([-hw * Math.cos(a) ** 0.75, z0 + ra - ra * Math.sin(a)]); } for (let i = n - 1; i >= 0; i--) { const a = i / n * Math.PI / 2; p.push([hw * Math.cos(a) ** 0.75, z0 + ra - ra * Math.sin(a)]); } return p; }

const D1 = 9.35, D2 = 12.15, D3 = 14.85, D4 = 17.55;
const T1 = house(-59, 41, 7.5, 6, 4), T2 = house(-49, 36.5, 7.7, 6, 3), T3 = house(-41, 33.5, 6.3, 5, 3), T4 = house(10, 31.5, 6.4, 3.4, 1.2);
const S1 = deckPoly(-61, 43.5, 0.15, 10.4), S2 = deckPoly(-53, 38, 0.2, 10.3), S3 = house(-43, 35.5, 7.6, 5, 3), S4 = house(9, 33.6, 7.4, 4, 1.5);
const cabin = (p) => vary(M.white, { pat: PAT.cabins, p });
const deckTop = M.teak;
export const GANG = { z: -40, x: 23.4, w: 2.6, foot: -56.5, y: 0 }; GANG.y = deckY(GANG.z);

export function buildShip(site, poly) {
  // Fit: centre and axis from the map, true dimensions from the drawings. Bow = the pointier end, towards the north-east.
  const o = site.fit; const F = site.setFrame(frame(o.cx, o.cz, o.yaw));
  const { base: B, detail: D, fine: N, signs: S, glows: G, decks, colliders: K } = site; void poly;
  const warmW = [1.0, 0.72, 0.42], hullW = [0.95, 0.86, 0.72], lights = [];
  for (let z = -78; z <= 74; z += 13) for (const s of [-1, 1]) lights.push({ p: [s * (edge(z) + 5.5), -0.6, z], c: hullW.map((v) => v * 1.25), r: 15 });
  for (let z = -56; z <= 40; z += 8) for (const s of [-1, 1]) { lights.push({ p: [s * 8.9, D1 - 0.35, z], c: warmW, r: 7 }); if (z > -50 && z < 36) lights.push({ p: [s * 9, D2 - 0.35, z], c: warmW, r: 6 }); if (z > -40 && z < 34) lights.push({ p: [s * 7.3, D3 - 0.3, z], c: warmW, r: 5.5 }); }
  lights.push({ p: [9, 16, -8], c: [0.8, 0.85, 1], r: 17 }, { p: [-9, 16, -8], c: [0.8, 0.85, 1], r: 17 }, { p: [0, 9, 62], c: warmW, r: 20 }, { p: [0, 11, -70], c: warmW, r: 18 }, { p: [0, D4 + 1, 26], c: [0.9, 0.9, 1], r: 16 }, { p: [18, 5, -48], c: warmW, r: 15 });
  site.floods(lights);

  // ---- hull -----------------------------------------------------------------------------------------------------------------------
  const rows = [[-0.32, 0.0, 3, M.boot], [0.0, 0.075, 1, M.boot], [0.075, 0.79, 8, M.whiteHull], [0.79, 0.845, 1, M.navy], [0.845, 1, 2, M.whiteHull]];
  for (const side of [1, -1]) {
    for (const [l0, l1, nv, s] of rows) B.grid(68, nv, (u, v) => hullPoint(side > 0 ? 1 - u : u, lerp(l0, l1, v), side), s, { uvw: true });
    B.grid(26, 1, (u, v) => { const q = 0.62 + 0.38 * u; return hullPoint(side > 0 ? 1.62 - q : q, 1, side, v); }, M.whiteHull, { uvw: true });                 // bow bulwark, outside
    B.grid(26, 1, (u, v) => { const q = 0.62 + 0.38 * u; const p = hullPoint(side > 0 ? 1.62 - q : q, 1, side, v); p[0] -= side * Math.min(0.12, Math.abs(p[0])); return p; }, M.offWhite, { uvw: true, inside: true });
    D.pipe(Array.from({ length: 15 }, (_, i) => { const p = hullPoint(0.745 + i / 14 * 0.255, 1, side, 1); return p; }), 0.07, M.teakDark, 5);
    // rubbing strake + deck edge gutter
    D.pipe(Array.from({ length: 40 }, (_, i) => { const p = hullPoint(i / 39 * 0.985 + 0.004, 0.79, side); p[0] += side * 0.03; return p; }), 0.055, M.white, 4);
  }
  // main deck
  const main = deckPoly(-L2 + 0.05, L2 - 0.1, 0.02, 99, 64); B.face(main, (x, z) => deckY(z), deckTop); decks.add(F.poly(main), (x, z) => deckY(F.inv(x, z)[1]), { y: 6.4, tag: 'minghua' });
  K.addPoly(F.poly(deckPoly(-L2, L2, 0, 99, 22)), { y0: -5, h: 5 + 6.2, tag: 'ship' });

  // portholes: two rows, following the plating
  for (const side of [1, -1]) for (const [l, z0, z1, r] of [[0.62, -66, 62, 0.21], [0.35, -58, 50, 0.19]]) for (let z = z0; z <= z1; z += 2.45) {
    const k = Math.round((z - z0) / 2.45); if (k % 9 === 8) continue; const t = solveT(z, l), b = halfB(t, l), y = WATER + l * (deckY(z) - WATER), e = 0.4, bz = halfB(solveT(z + e, l), l), n = Math.atan2(side * 1, -(bz - b) / e); // facing
    const lean = Math.atan((halfB(solveT(z, l + 0.04), l + 0.04) - halfB(solveT(z, l - 0.04), l - 0.04)) / 0.08 / (deckY(z) - WATER)); porthole(D, side * (b + 0.02), y, z, n, lean, r, (k * 7 + (side > 0 ? 3 : 0) + Math.round(l * 10)) % 5 < 3);
  }
  // shell door + accommodation port, anchors, hawse, draught marks
  for (const side of [1, -1]) {
    for (const z of [-18, 22]) { D.box(side * BEAM, 2.4, z, 0.05, 2.1, 1.5, vary(M.white, { k: 0.86 })); D.box(side * (BEAM + 0.01), 2.32, z, 0.09, 0.07, 1.7, M.steel); }
    const z = 70, l = 0.7, b = halfB(solveT(z, l), l), y = WATER + l * (deckY(z) - WATER); D.at(side * (b + 0.08), y, z, side * 1.25, () => { D.cyl(0, 0.1, 0, 0.34, 0.34, 0.1, 10, M.dark); D.box(0, -1.5, 0.1, 0.16, 1.7, 0.16, M.black); D.bar(-0.62, -0.95, 0.12, 0, -1.55, 0.16, 0.1, M.black, 5); D.bar(0.62, -0.95, 0.12, 0, -1.55, 0.16, 0.1, M.black, 5); D.box(0, 0.05, 0.12, 0.7, 0.12, 0.12, M.black); });
  }

  // ---- superstructure --------------------------------------------------------------------------------------------------------------
  const tier = (P, y0, y1, p) => { B.walls(P, y0, y1, cabin(p), { v0: Math.max(y0, y1 - 2.85), smooth: true }); };
  tier(T1, 6.2, D1, 0.21); tier(T2, D1, D2, 0.47); tier(T3, D2, D3, 0.66);
  B.walls(T4, D3, D4, M.white, { smooth: true });
  const slab = (P, y, top, th = 0.2) => { B.prism(P, y - th, y, M.white, top, vary(M.white, { k: 0.8 })); };
  slab(S1, D1, deckTop, 0.24); slab(S2, D2, deckTop, 0.24); slab(S3, D3, vary(M.offWhite, { k: 0.8 })); slab(S4, D4, vary(M.offWhite, { k: 0.8 }));
  // thin navy pinstripe on the slab edges makes the tiers read from far away
  B.walls(S1.map(([x, z]) => [x * 1.002, z]), D1 - 0.2, D1 - 0.11, M.navy); B.walls(S2.map(([x, z]) => [x * 1.002, z]), D2 - 0.2, D2 - 0.11, M.navy);
  // bridge front: raked wheelhouse windows, wings
  { const P = house(12, 31.9, 6.6, 3.5, 1.2, 9); B.walls(P, D3 + 1.05, D3 + 2.05, M.glassDark, { smooth: true, v0: D3 + 1.05 }); for (let i = 0; i < P.length; i++) { const [x, z] = P[i]; if (z > 14) D.bar(x * 1.004, D3 + 1.0, z + 0.02, x * 1.004, D3 + 2.1, z + 0.02, 0.05, M.white); }
    for (const s of [1, -1]) { B.box(s * 8.6, D3, 27.6, 4.6, 0.16, 3, M.white, { top: deckTop }); B.box(s * 8.6, D3 + 0.16, 29.05, 4.6, 1.05, 0.1, M.white); B.box(s * 10.85, D3 + 0.16, 27.6, 0.1, 1.05, 3, M.white); B.box(s * 8.6, D3 + 0.16, 26.15, 4.6, 1.05, 0.1, M.white); D.box(s * 10.2, D3 + 1.1, 28.4, 0.45, 0.5, 0.45, M.navy); D.box(s * 9.9, D2, 27.6, 0.18, D3 - D2, 0.18, M.white); } }
  // doors
  for (const [z, s] of [[-52, 1], [-30, 1], [-8, 1], [14, 1], [30, 1], [-44, -1], [-20, -1], [4, -1], [26, -1]]) for (const y of [6.4, D1]) { if (y > 7 && (z < -46 || z > 32)) continue; const hw = y > 7 ? 7.7 : 7.5; D.box(s * hw, y, z, 0.1, 2.1, 1.0, M.teakDark); D.box(s * (hw + 0.03), y + 1.25, z, 0.09, 0.5, 0.45, M.glassDark); N.box(s * (hw + 0.08), y + 1.0, z + 0.36, 0.04, 0.16, 0.04, M.brass); D.box(s * (hw + 0.06), y + 2.2, z, 0.1, 0.1, 0.5, M.warm); G.add(...F3(F, s * (hw + 0.25), y + 2.2, z), '#ffc27a', 0.7); }
  K.addPoly(F.poly(T1), { y0: 6, h: 3.2, tag: 'ship-house' }); K.addPoly(F.poly(T2), { y0: D1 - 0.2, h: 2.9, tag: 'ship-house' }); K.addPoly(F.poly(T3), { y0: D2 - 0.2, h: 5, tag: 'ship-house' });
  // promenade: stanchions, ceiling lamps, benches, lifebuoys, rail
  for (const s of [1, -1]) {
    for (let z = -58; z <= 42; z += 5) { const x = s * (Math.min(10.4, edge(z) - 0.15) - 0.14); D.bar(x, deckY(z), z, x, D1 - 0.2, z, 0.06, M.white, 6); if (z > -52 && z < 37) D.bar(x, D1, z, x, D2 - 0.2, z, 0.055, M.white, 6); }
    for (let z = -55.5; z <= 40; z += 5) { D.cyl(s * 8.9, D1 - 0.32, z, 0.14, 0.17, 0.08, 8, M.warm, { bottom: true }); G.add(...F3(F, s * 8.9, D1 - 0.36, z), '#ffc07a', 0.95); if (z > -48 && z < 35) G.add(...F3(F, s * 9, D2 - 0.36, z), '#ffc07a', 0.8); }
    for (let z = -49; z <= 34; z += 13.5) { bench(N, s * 7.85, deckY(z), z, s > 0 ? Math.PI / 2 : -Math.PI / 2, 1.9); if (z < 26) bench(N, s * 8.1, D1, z + 4, s > 0 ? Math.PI / 2 : -Math.PI / 2, 1.7); }
    for (let z = -46; z <= 34; z += 20) lifebuoy(N, s * (Math.min(10.4, edge(z)) + 0.0), deckY(z) + 0.62, z + 2, Math.PI / 2);
  }
  // rails: main deck (gap at the gangway), upper decks
  const railPts = (z0, z1, s, m, yf, n) => Array.from({ length: n + 1 }, (_, i) => { const z = lerp(z0, z1, i / n); return [s * (Math.min(yf === deckY ? 99 : 10.4, edge(z)) - m), yf(z), z]; });
  const cR = (pts) => { for (let i = 1; i < pts.length; i++) wallSeg(K, F, pts[i - 1], pts[i], 1.15); };
  const g2 = GANG.w / 2 + 0.05, runs = [[1, -76, GANG.z - g2], [1, GANG.z + g2, 46], [-1, -76, 46]];
  for (const [s, a, b] of runs) { const n = Math.max(4, Math.round((b - a) / 9)), pts = railPts(a, b, s, 0.1, deckY, n); D.rail(pts, { step: 1.75, top: M.teakDark, bars: 3, r: 0.024 }); cR(pts); }
  { const pts = []; for (let i = 0; i <= 16; i++) { const a = -1 + i / 16 * 2, t = 0.0476 * Math.abs(a) ** 2.0; const z = -L2 + 168 * t + 0.12; pts.push([Math.sign(a) * Math.max(0, halfB(t, 1) - 0.1), deckY(z), z]); } D.rail(pts, { step: 1.5, top: M.teakDark, bars: 3, r: 0.024 }); cR(pts); }
  { const pts = [...railPts(44.5, L2 - 1.2, 1, 0.22, deckY, 9), ...railPts(44.5, L2 - 1.2, -1, 0.22, deckY, 9).reverse()]; cR(pts); }
  const slabRail = (P, y, stepy, keep, col) => { let run = []; const flush = () => { if (run.length > 1) { D.rail(run, { step: stepy, top: M.teakDark, bars: 2, r: 0.022 }); if (col) cR(run); } run = []; }; for (const q of [...P, P[0]]) { const p = [q[0] * 0.988, y, q[1] - Math.sign(q[1]) * 0.12]; if (keep(p)) run.push(p); else flush(); } flush(); };
  slabRail(thin(S1, 3), D1, 1.9, () => true, false); slabRail(thin(S2, 3), D2, 1.9, () => true, false); slabRail(thin(S4, 2), D4, 2, (p) => p[2] < 34, false);
  { const st = [[10.2, -53], [10.2, -60.9], [6.1, -60.9]], q = [[4.3, -60.9], [-10.0, -60.9], [-10.2, -53]]; for (const r of [st, q]) cR(r.map(([x, z]) => [x, D1, z])); for (const s of [1, -1]) { cR([[s * 10.2, D1, -53], [s * 10.2, D1, 36]]); cR([[s * 10.2, D1, 36], [s * 8, D1, 43]]); } cR([[8, D1, 43], [-8, D1, 43]]); }
  decks.add(F.poly(S1), D1, { tag: 'minghua' });
  // aft companionway from the lido to the terrace above
  { const z0 = -66.8, y0 = deckY(z0), run = 5.7; for (const g of [D]) g.at(5.2, y0, z0, 0, () => stairs(g, 1.5, D1 - y0, run, { s: M.teak, rail: g, railS: M.white })); decks.ramp(F(5.2, z0), y0, F(5.2, z0 + run + 0.4), D1, 1.6); }
  // tier fronts: a little jackstaff light + forward windows glow handled by the pattern

  // ---- boat deck: five boats a side in davits --------------------------------------------------------------------------------------------
  for (const s of [1, -1]) for (let i = 0; i < 6; i++) { const z = -34 + i * 9.2; boat(D, s * 9.35, D2 + 1.25, z, s); }
  // skylights, vents, deck lockers, rafts
  for (const [x, z, h, r] of [[4.6, -30, 1.7, 0.42], [-4.6, -30, 1.7, 0.42], [4.6, 5, 1.6, 0.4], [-4.6, 5, 1.6, 0.4], [3.6, 48.5, 2.1, 0.46], [-3.6, 48.5, 2.1, 0.46], [2.6, 63, 1.5, 0.34], [-2.6, 63, 1.5, 0.34]]) cowl(D, x, z > 45 ? deckY(z) : D3, z, h, r, z > 0 ? 0 : Math.PI);
  for (let i = 0; i < 3; i++) { D.box(0, D3, -34.5 + i * 3.3, 3.2, 0.55, 1.9, M.offWhite); D.box(0, D3 + 0.55, -34.5 + i * 3.3, 2.8, 0.1, 1.6, M.glassDark); }
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) D.at(s * 5.6, D3 + 0.75, 1.5 + i * 1.9, 0, () => { D.cyl(0, -0.45, 0, 0.36, 0.36, 0.9, 9, M.white); D.box(0, -0.75, 0, 0.9, 0.3, 0.5, M.dark); }, 1, 1, 1, 0, Math.PI / 2 * 0);

  // ---- funnel: raked, teardrop plan ------------------------------------------------------------------------------------------------------
  { const ring = (a, k, y) => { const c = Math.cos(a), q = Math.sin(a), len = q > 0 ? 3.7 : 5.0; return [c * 2.75 * k * (1 - 0.18 * Math.max(0, -q)), y, -8 + q * len * k - (y - D3) * 0.32]; };
    const bands = [[D3, 17.6, M.white], [17.6, 21.2, M.navy], [21.2, 21.75, M.white], [21.75, 22.3, mat('#d8442f', 0.45)], [22.3, 22.85, M.white], [22.85, 25.4, M.navy], [25.4, 26.9, M.black]], K2 = (y) => 1 - 0.13 * cl((y - D3) / 12);
    for (const [y0, y1, s] of bands) B.grid(26, 2, (u, v) => ring(-u * Math.PI * 2, K2(lerp(y0, y1, v)) + (s === M.black ? 0.03 : 0), lerp(y0, y1, v)), vary(s, { rough: 0.38 }), { closed: true });
    const top = Array.from({ length: 26 }, (_, i) => { const p = ring(i / 26 * Math.PI * 2, K2(26.4) * 0.97, 26.6); return [p[0], p[2]]; }); B.face(top, 26.55, M.black); for (const [x, z] of [[0.7, -10.6], [-0.7, -10.6], [0, -12.6]]) D.cyl(x, 26.4, z, 0.42, 0.42, 1.0, 9, M.dark, { open: false });
    B.box(0, D3, -8.4, 6.6, 1.3, 11.5, M.white); for (const s of [1, -1]) { for (let i = 0; i < 4; i++) D.box(s * 3.32, D3 + 0.35, -12 + i * 2.5, 0.05, 0.6, 1.5, mat('#666c70', 0.7, 0.2, 0, PAT.shutter)); }
    // crest: three rising waves, our own device
    for (const s of [1, -1]) for (let k = 0; k < 3; k++) { const pts = Array.from({ length: 9 }, (_, i) => { const zz = -1.7 + i * 0.42, y = 18.35 + k * 0.72 + Math.sin(i * 0.9 + k * 0.8) * 0.2; const x = 2.75 * K2(y) * Math.sqrt(Math.max(0, 1 - (zz / (4.4 * K2(y))) ** 2)) + 0.05; return [s * x, y, -8 + zz - (y - D3) * 0.32 - 0.3]; }); B.pipe(pts, 0.13, M.white, 4); }
    D.pipe([[0.0, D3 + 1.3, -2.2], [0, 24.5, -7.2]], 0.05, M.white); for (let i = 0; i < 26; i++) N.box(0, D3 + 1.6 + i * 0.36, -2.35 - i * 0.185, 0.42, 0.03, 0.03, M.white);
    site.funnelTop = F3(F, 0, 27.4, -12); }

  // ---- masts, dressing lines ------------------------------------------------------------------------------------------------------------
  const fm = [0, 37.5, 17.2]; B.cyl(0, D4, 21, 0.42, 0.42, 0.6, 8, M.white); B.bar(0, D4, 21, ...fm, 0.24, M.white, 8); B.bar(1.9, D4, 23.6, 0, 27.6, 19.2, 0.12, M.white, 6); B.bar(-1.9, D4, 23.6, 0, 27.6, 19.2, 0.12, M.white, 6);
  D.bar(-3.4, 30.8, 18.8, 3.4, 30.8, 18.8, 0.07, M.white, 6); D.bar(-1.6, 34, 18.1, 1.6, 34, 18.1, 0.05, M.white, 6); D.box(0, 26.3, 19.9, 1.7, 0.12, 1.7, M.white); D.rail([[-0.85, 26.4, 19.05], [0.85, 26.4, 19.05], [0.85, 26.4, 20.75], [-0.85, 26.4, 20.75], [-0.85, 26.4, 19.05]], { h: 0.9, bars: 1, step: 0.9 });
  D.cyl(0, 26.4, 20.5, 0.12, 0.12, 0.7, 6, M.white); D.box(0, 27.1, 20.5, 2.3, 0.22, 0.16, M.white, { yaw: 0.5 }); D.cyl(0, 24, 21.2, 0.24, 0.24, 0.3, 8, M.white);
  const am = [0, 31.5, -50.5]; B.bar(0, D2, -47.6, ...am, 0.19, M.white, 8); D.bar(-2.2, 27.5, -49.9, 2.2, 27.5, -49.9, 0.055, M.white, 5);
  for (const s of [1, -1]) { D.bar(s * 6, D4, 14, ...fm, 0.018, M.dark, 3); D.bar(s * 6, D2, -40, ...am, 0.018, M.dark, 3); }
  // foredeck: kingposts with derricks, hatch, windlass, capstans, bell
  { const z = 54.5, y = deckY(z); for (const s of [1, -1]) { B.cyl(s * 3.1, y, z, 0.34, 0.27, 9.2, 10, M.white); B.bar(s * 3.1, y + 1.4, z + 0.3, s * 1.1, y + 6.6, z + 9.6, 0.13, vary(M.cream, {}), 6); D.bar(s * 1.1, y + 6.6, z + 9.6, s * 3.1, y + 9.1, z, 0.02, M.dark, 3); D.cyl(s * 3.1, y, z, 0.62, 0.62, 0.5, 10, M.galv); D.at(s * 4.2, y + 0.45, z - 2.4, 0, () => { D.box(0, -0.45, 0, 1.0, 0.35, 1.1, M.galv); D.cyl(-0.0, -0.1, 0, 0.34, 0.34, 0.5, 9, M.dark); }); } B.bar(-3.1, y + 9.1, z, 3.1, y + 9.1, z, 0.15, M.white, 6);
    B.box(0, deckY(61.5) - 0.1, 61, 4.6, 1.0, 6, M.offWhite, { top: mat('#4c6a63', 0.9) }); for (const q of [-1.6, 0, 1.6]) D.box(0, deckY(61.5) + 0.9, 61 + q, 4.7, 0.07, 0.1, M.wood);
    const w = deckY(71); D.box(0, w, 71, 3.0, 0.3, 1.6, M.galv); for (const s of [1, -1]) { D.at(s * 0.9, w + 0.75, 71, 0, () => { D.bar(-0.55, 0, 0, 0.55, 0, 0, 0.48, M.dark, 10); D.bar(-0.7, 0, 0, 0.7, 0, 0, 0.3, M.galv, 8); }); D.cyl(s * 1.9, w, 74, 0.36, 0.26, 0.8, 9, M.galv); D.pipe([[s * 0.9, w + 0.55, 72], [s * 1.3, w + 0.12, 74], [s * 2.0, w + 0.05, 75.3]], 0.09, M.black, 5); for (const q of [48, 78]) { const xx = edge(q) - 0.75; D.cyl(s * xx, deckY(q), q, 0.17, 0.17, 0.55, 8, M.dark); D.cyl(s * xx, deckY(q), q + 0.7, 0.17, 0.17, 0.55, 8, M.dark); } }
    B.bar(0, deckY(80), 80.8, 0, deckY(80) + 5.4, 82.2, 0.06, M.white, 6); D.bar(0, deckY(76), 76.8, 0, deckY(76) + 1.6, 76.8, 0.05, M.brass, 5); D.cyl(0, deckY(76) + 1.2, 76.8, 0.24, 0.13, 0.32, 9, M.brass);
    for (const [x, zz, h] of [[-3.4, 66.8, 0.8], [3.4, 66.8, 0.8]]) K.addCircle(...F(x, zz), 0.5, { y0: 6, h: 3 }); K.addBox(...F(0, 61), 2.4, 3.1, F.yaw, { y0: 5.5, h: 4 }); K.addBox(...F(0, 71), 1.9, 1.1, F.yaw, { y0: 5.5, h: 4.4 }); for (const s of [1, -1]) K.addCircle(...F(s * 3.1, 54.5), 0.65, { y0: 5.5, h: 12 }); }
  B.bar(0, deckY(-82), -82.6, 0, deckY(-82) + 4.6, -84.4, 0.055, M.teakDark, 6);
  // signal flags fore and aft
  const FL = ['#d5392b', '#f3c531', '#f4f1e8', '#1f5fa8', '#2a8f6a', '#f07f2e'].map((h) => mat(h, 0.85)); let fk = 0;
  const flagLine = (a, b, sag, step) => { const Ld = Math.hypot(...a.map((v, i) => v - b[i])), n = Math.round(Ld / step), P = (t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), lerp(a[2], b[2], t)]; D.pipe(Array.from({ length: 11 }, (_, i) => P(i / 10)), 0.02, M.dark, 3);
    for (let i = 1; i < n; i++) { const p = P(i / n), q = P((i + 0.62) / n), s = FL[fk++ % 6], h = fk % 3 ? 0.62 : 0.85, sw = Math.sin(fk * 1.7) * 0.18; const A = vec({ x: p[0], y: p[1], z: p[2] }), Bv = vec({ x: q[0], y: q[1], z: q[2] }), c = vec({ x: q[0] + sw, y: q[1] - (fk % 4 ? h : h * 0.55), z: q[2] }), d = vec({ x: p[0] + sw, y: p[1] - (fk % 4 ? h : h * 0.95), z: p[2] }); D.quad(d, c, Bv, A, s); D.quad(c, d, A, Bv, s); }
    for (let i = 0; i <= Ld / 1.5; i++) { const p = P(i * 1.5 / Ld); G.add(...F3(F, ...p), '#ffd9a0', 0.42); } };
  flagLine([0, deckY(80) + 5.3, 82.1], fm, 2.2, 1.25); flagLine(fm, am, 5.5, 1.25); flagLine(am, [0, deckY(-82) + 4.6, -84.3], 1.5, 1.25);

  // ---- aft lido: pool, bar, café, sail canopy ------------------------------------------------------------------------------------------------
  { const z = -72, y = deckY(z); const Pp = house(-76.2, -69.4, 2.3, 1.6, 1.6, 5); B.prism(Pp.map(([x, q]) => [x * 1.18, (q + 72.8) * 1.12 - 72.8]), y - 0.1, y + 0.42, mat('#dfe6e6', 0.4, 0, 0, PAT.tiles, 0.2), M.teak); B.face(Pp, y + 0.44, mat('#1f98a8', 0.05, 0, 0.09)); K.addPoly(F.poly(Pp.map(([x, q]) => [x * 1.2, q])), { y0: 6, h: 1.7 });
    for (const [x, q, c] of [[6.2, -69.3, 0], [-6.4, -69.0, 1], [-5.6, -74.2, 2], [5.4, -74.6, 4], [0.5, -79.4, 0], [-6.9, -64.6, 1]]) { cafe(N, x, deckY(q), q, q * 1.3, { seats: 4 }); parasol(D, x, deckY(q), q, 1.55, CLOTH[c], 2.45); K.addCircle(...F(x, q), 0.45, { y0: 6, h: 2 }); G.add(...F3(F, x, deckY(q) + 0.95, q), '#ffb45e', 0.5); }
    for (const q of [-46, -37.5, -22, -14, 0, 10, 20]) for (const s of [-1]) cafe(N, s * 9.1, deckY(q), q, q, { seats: 2 });
    for (const [x, q] of [[8.1, -57], [-8.1, -57], [3, -56.2], [-3, -56.2], [0, -54]]) { cafe(N, x, D1, q, q + x, { seats: 3 }); if (Math.abs(x) > 2) parasol(D, x, D1, q, 1.4, CLOTH[(Math.abs(q | 0) + 1) % 4], 2.4); }
    B.box(-2.4, deckY(-62), -61.4, 4.4, 1.12, 0.8, M.teakDark, { top: M.white }); D.box(-2.4, deckY(-62) + 2.4, -61, 5, 0.12, 2.2, M.navy); K.addBox(...F(-2.4, -61.4), 2.2, 0.45, F.yaw, { y0: 6, h: 2 }); for (const x of [-4.8, 0]) D.bar(x, deckY(-62), -61.9, x, deckY(-62) + 2.4, -61.9, 0.05, M.white, 6); for (let i = 0; i < 9; i++) N.cyl(-4 + i * 0.4, deckY(-62) + 1.12, -61.5, 0.04, 0.03, 0.2 + (i % 3) * 0.05, 6, [M.brass, M.glassDark, mat('#1f7a4d', 0.1), mat('#b8622a', 0.2)][i % 4]);
    G.festoon(F3(F, 4, D2 - 0.6, -52), F3(F, 7.6, deckY(-79) + 2.9, -78), 0.5, 0.7, '#ffcb82', 0.4); G.festoon(F3(F, -4, D2 - 0.6, -52), F3(F, -7.6, deckY(-79) + 2.9, -78), 0.5, 0.7, '#ffcb82', 0.4); G.festoon(F3(F, 0, D2 - 0.6, -52), F3(F, 0, deckY(-82) + 3.6, -84), 0.9, 0.7, '#ffcb82', 0.4); for (const s of [1, -1]) D.bar(s * 7.6, deckY(-78), -78, s * 7.6, deckY(-79) + 3, -78, 0.045, M.white, 6);
    sail(D, [[-8.4, D1 + 2.5, -53.4], [8.4, D1 + 2.5, -53.4], [6.6, D1 + 2.9, -60.4], [-6.6, D1 + 2.9, -60.4]], mat('#efe5cf', 0.9)); for (const s of [1, -1]) D.bar(s * 6.6, D1, -60.5, s * 6.6, D1 + 3, -60.5, 0.06, M.white, 6); }
  for (const [x, z] of [[8.9, 43.5], [-8.9, 43.5]]) planter(N, x * 0.86, deckY(z), z, 1.6, 0.6);

  // ---- roof sign: four red characters on a truss, both faces --------------------------------------------------------------------------------
  { const chars = [...'海上世界'], w = 6.0, y = D3 + 1.1; for (const s of [1, -1]) { const x = s * 4.6; for (let i = 0; i < 5; i++) { const z = -41 + i * 6; D.bar(x, D3, z, x, y + 6, z, 0.07, M.dark); D.bar(x, y + 5, z, x - s * 2.4, D3, z, 0.05, M.dark); } for (const h of [0.2, 3, 5.9]) D.bar(x, y + h, -41, x, y + h, -17, 0.05, M.dark);
      chars.forEach((c, i) => { const t = S.text(c, { h: 190, w: 190, fg: '#ff2a1a', weight: 900, fill: 0.92 }), z = -38 + (s > 0 ? 3 - i : i) * w; for (let k = 0; k < 6; k++) S.put(t, x + s * (0.12 + k * 0.05), y + 3.05, z, s * Math.PI / 2, 5.9, 5.9, { em: k === 5 ? 1.5 : 0.25, day: k === 5 ? 0.12 : 0, m: F.m }); G.add(...F3(F, x + s * 1.2, y + 3, z), '#ff3a22', 7); });
    } }
  // names on the bow and the stern
  for (const s of [1, -1]) for (const [ch, dz] of [['明', s > 0 ? 1.05 : -1.05], ['华', s > 0 ? -1.05 : 1.05]]) { const z = 58.5 + dz, l = 0.915, t = solveT(z, l), b = halfB(t, l), slope = (halfB(solveT(z + 1, l), l) - halfB(solveT(z - 1, l), l)) / 2, y = WATER + l * (deckY(z) - WATER), flare = (halfB(solveT(z, 0.99), 0.99) - halfB(solveT(z, 0.85), 0.85)) / 0.14 / (deckY(z) - WATER); S.put(S.text(ch, { h: 110, w: 110, fg: '#17335c', weight: 900, fill: 0.85 }), s * (b + 0.32), y, z, Math.atan2(s, -slope), 1.35, 1.35, { em: 0.25, tilt: Math.atan(flare) * 0.9, m: F.m }); }
  S.put(S.text('明华轮 · 蛇口', { h: 72, fg: '#17335c', weight: 900 }), 0, 5.05, -83.55, Math.PI, 5.6, 0.78, { em: 0.3, m: F.m });

  // ---- outline lights: deck edges and superstructure -------------------------------------------------------------------------------------------
  for (const s of [1, -1]) { for (let z = -80; z < 82; z += 1.6) G.add(...F3(F, s * (edge(z) + 0.1), deckY(z) + bulwark(z) - 0.12, z), '#ffd08a', 0.34); for (let z = -52; z < 38; z += 1.6) G.add(...F3(F, s * (Math.min(10.4, edge(z)) + 0.05), D2 - 0.12, z), '#ffd08a', 0.32); for (let z = -40; z < 34; z += 1.8) G.add(...F3(F, s * 7.65, D3 - 0.1, z), '#ffe0b0', 0.3); }
  G.add(...F3(F, ...fm), '#ffffff', 1.4); G.add(...F3(F, 0, 34.3, 18), '#ff3b2a', 0.9, 0.2); G.add(...F3(F, 10.9, D3 + 1.4, 28.6), '#ff3322', 1); G.add(...F3(F, -10.9, D3 + 1.4, 28.6), '#30ff80', 1);

  // ---- gangway: stair tower on the quay, truss bridge to the promenade ----------------------------------------------------------------------------
  { const { x, z, foot, y, w } = GANG, run = z - w / 2 - foot, xi = edge(z) - 0.1;
    D.at(x, 0, foot, 0, () => stairs(D, w, y, run, { s: mat('#cfc6b4', 0.8), rail: D, railS: M.white })); B.box(x, y - 0.2, z, w + 0.2, 0.2, w + 0.1, M.white, { top: M.teak });
    for (const [a, b] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]]) B.bar(x + a, 0, z + b, x + a, y - 0.15, z + b, 0.11, M.white, 6); for (let i = 1; i < 4; i++) for (const q of [-1.2, 1.2]) D.bar(x + q, 0, foot + run * i / 4, x + q, y * i / 4 - 0.1, foot + run * i / 4, 0.07, M.white, 6);
    B.box((x - w / 2 + xi) / 2, y - 0.18, z, x - w / 2 - xi + 0.3, 0.18, w, M.white, { top: M.teak }); for (const q of [-1, 1]) { const zz = z + q * (w / 2 - 0.05); D.rail([[xi, y, zz], [x - w / 2, y, zz]], { step: 1.4, top: M.teakDark }); const n = 7, X = (i) => lerp(xi, x - w / 2, i / n); for (let i = 0; i < n; i++) D.bar(X(i), y - (i % 2 ? 0.95 : 0.1), zz, X(i + 1), y - (i % 2 ? 0.1 : 0.95), zz, 0.045, M.white); D.bar(X(1), y - 0.95, zz, X(n - 1), y - 0.95, zz, 0.05, M.white); cR([[xi, y, zz], [x - w / 2, y, zz]]); }
    D.rail([[x + w / 2, y, z - w / 2], [x + w / 2, y, z + w / 2], [x - w / 2, y, z + w / 2]], { step: 1.3, top: M.teakDark }); cR([[x + w / 2, y, z - w / 2], [x + w / 2, y, z + w / 2], [x - w / 2, y, z + w / 2]]);
    decks.add(F.poly([[xi - 0.4, z - w / 2], [x + w / 2, z - w / 2], [x + w / 2, z + w / 2], [xi - 0.4, z + w / 2]]), y, { tag: 'gangway' }); decks.ramp(F(x, foot - 0.1), 0, F(x, z - w / 2 + 0.1), y, w, { tag: 'gangway' });
    for (const q of [-1, 1]) { const N2 = 5; for (let i = 0; i < N2; i++) wallSeg(K, F, [x + q * w / 2, y * i / N2, foot + run * i / N2], [x + q * w / 2, y * (i + 1) / N2, foot + run * (i + 1) / N2], 1.1 + y / N2); }
    // arch over the foot
    const zz = foot - 0.6; for (const q of [-1, 1]) { B.box(x + q * 1.75, 0, zz, 0.4, 3.3, 0.4, M.navy); G.add(...F3(F, x + q * 1.75, 3.6, zz), '#ffd08a', 1.6); D.cyl(x + q * 1.75, 3.3, zz, 0.18, 0.18, 0.4, 8, M.warm); K.addBox(...F(x + q * 1.75, zz), 0.25, 0.25, F.yaw, { h: 9 }); } B.box(x, 2.75, zz, 3.4, 0.62, 0.28, M.navy); for (const r of [0, Math.PI]) S.put(S.text('明华轮 · 登船口', { h: 72, fg: '#ffe2ae', weight: 700 }), x, 3.06, zz + (r ? -0.16 : 0.16), r, 2.9, 0.46, { em: 1, day: 0.15, m: F.m });
    for (let i = 0; i <= 10; i++) for (const q of [-1, 1]) G.add(...F3(F, x + q * 1.3, y * i / 10 + 0.12, foot + run * i / 10), '#ffc27a', 0.3); }
  site.places.minghua = { x: F(GANG.x, GANG.foot - 3)[0], z: F(GANG.x, GANG.foot - 3)[1], yaw: F.yaw }; const c = F(5.8, -71.8); site.places.minghua_deck = { x: c[0], z: c[1], y: deckY(-71.8), yaw: F.yaw + Math.PI }; const b = F(0, 76); site.places.minghua_bow = { x: b[0], z: b[1], y: deckY(76), yaw: F.yaw }; void Geo; void inside; void THREE;
}

const _v = new THREE.Vector3(); void _v;
export const F3 = (F, x, y, z) => { const p = F(x, z); return [p[0], y, p[1]]; };
const thin = (P, k) => P.filter((_, i) => i % k === 0 || i === P.length - 1 || i === P.length / 2 || i === P.length / 2 - 1);
function solveT(z, l) { const a = zAt(0, l), b = zAt(1, l); return cl((z - a) / (b - a)); }
export function wallSeg(K, F, a, b, h) { const A = F(a[0], a[2]), B = F(b[0], b[2]), dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz); if (L < 0.05) return; K.addBox((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, 0.06, L / 2, Math.atan2(dx, dz), { y0: Math.min(a[1], b[1]) - 0.2, h: h + 0.2 + Math.abs(a[1] - b[1]) * 0, tag: 'rail', low: true }); }
function porthole(g, x, y, z, yaw, lean, r, lit) { g.at(x, y, z, yaw, () => { const n = 9; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, P = (t, q, d) => vec({ x: Math.cos(t) * q, y: Math.sin(t) * q, z: d }); g.quad(P(a, r * 1.32, 0.02), P(b, r * 1.32, 0.02), P(b, r, 0.07), P(a, r, 0.07), M.brass); } const s = lit ? PL : PD, c = g.vert(0, 0, 0.035, 0, 0, 1, 0, 0, s), f = g.n; for (let i = 0; i <= n; i++) { const a = i / n * 6.2832; g.vert(Math.cos(a) * r, Math.sin(a) * r, 0.035, 0, 0, 1, 0, 0, s); } for (let i = 0; i < n; i++) g.tri(c, f + i, f + i + 1); }, 1, 1, 1, lean); }
const PD = mat('#1c262c', 0.06), PL = mat('#8a6b42', 0.12, 0, 0.42);
function boat(g, x, y, z, s) {
  const l = 3.7, b = 1.15, sh = (u, v) => { const t = u * 2 - 1, w = b * (1 - Math.abs(t) ** 2.4), a = v * Math.PI; return [-Math.cos(a) * w, -Math.sin(a) * 1.0 * (1 - 0.25 * t * t) + 0.18 * t * t, t * l]; };
  g.at(x, y, z, 0, () => { g.grid(10, 7, sh, M.white, { inside: true }); g.grid(10, 4, (u, v) => { const t = u * 2 - 1, w = b * (1 - Math.abs(t) ** 2.4), a = v * Math.PI; return [-Math.cos(a) * w * 1.03, Math.sin(a) * 0.5 * (1 - 0.5 * t * t) + 0.18 * t * t, t * l]; }, mat('#d9692b', 0.8)); g.pipe([[b * 1.02 * s, 0.05, -2.6], [b * 1.09 * s, 0.02, 0], [b * 1.02 * s, 0.05, 2.6]], 0.05, M.teakDark, 4);
    for (const q of [-2.5, 2.5]) { g.pipe([[-s * 1.9, -1.2, q], [-s * 1.9, 0.6, q], [-s * 1.5, 1.7, q], [-s * 0.6, 2.2, q], [0.1 * s, 2.05, q]], 0.1, M.white, 6); g.bar(0.1 * s, 2.0, q, 0.1 * s, 0.5, q, 0.025, M.dark, 3); } });
}
function cowl(g, x, y, z, h, r, yaw) { g.at(x, y, z, yaw, () => { g.cyl(0, 0, 0, r * 0.62, r * 0.62, h * 0.7, 9, M.white, { open: true }); const n = 5; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 0.55, b = (i + 1) / n * Math.PI * 0.55, R = r * 1.1, P = (t) => [0, h * 0.7 + Math.sin(t) * R, R - Math.cos(t) * R], q = (t) => r * (0.62 + 0.55 * t / (Math.PI * 0.55)); const A = P(a), B = P(b); g.grid(14, 1, (u, v) => { const an = -u * 6.2832, t = v ? b : a, c = v ? B : A, rr = q(t); return [Math.cos(an) * rr, c[1] - Math.sin(an) * rr * Math.sin(t), c[2] + Math.sin(an) * rr * Math.cos(t)]; }, i === n - 1 ? M.red : M.white, { closed: true }); if (i === n - 1) g.grid(14, 1, (u, v) => { const an = -u * 6.2832, rr = q(b) * (v ? 0.01 : 0.96), c = B; return [Math.cos(an) * rr, c[1] - Math.sin(an) * rr * Math.sin(b), c[2] - (v ? 0.25 : 0) + Math.sin(an) * rr * Math.cos(b)]; }, M.red); } }); }
