// What each kind of building is made of. Every function runs once per level (shell / mid / near) with the same random stream, so shared decisions
// use B.r and level-only decoration uses B.q.
import { insetPoly, polyArea, orient } from './geo.js';
import { pointInPoly, clamp } from '../core/util.js';
import { ST, S, SCR, PAT, EM, frame, tint, shadeOf } from './buildings_write.js';
import { extraRect, EXTRA } from './buildings_atlas.js';
import { makeChains, at, frameOn, shiftChain, run, layTokens, balconyStack, ringStack, bandStack, flatRoof, parapet, roofBlock, rectPoly, roofSpots, roofClutter, beacons, helipad, letters, shopfront, blades, acUnit, cage, laundry, wideRect } from './buildings_parts.js';

const lin = (h) => [16, 8, 0].map((s) => (((h >> s) & 255) / 255) ** 2.2), sty = (h, ro = 0.8, me = 0) => S((h >> 16) & 255, (h >> 8) & 255, h & 255, ro, me);
const levels = (y, n, fh, k0 = 1) => { const a = []; for (let i = k0; i < n; i++) a.push(y + i * fh); return a; };
const longest = (cs) => cs.reduce((a, c) => c.L > a.L ? c : a, cs[0]);

/** Colour schemes: wall, accent, glass tint, grime. */
const PAL = {
  modern: [[0xf0eee8, 0x5b5f63, 0x6f8e96, 0.1], [0xe6e0d4, 0x6b5a48, 0x74878a, 0.12], [0xd9dcdd, 0x3c4348, 0x6a8a9c, 0.1], [0xc9b79c, 0x4a3d30, 0x7a8784, 0.14], [0xf4f2ee, 0x8d7a5e, 0x6e98a0, 0.1]],
  y2000: [[0xe2c6a8, 0x9c5a3c, 0x4f8f8c, 0.38], [0xeadfc8, 0x7d8f86, 0x4c8a94, 0.34], [0xdba793, 0xe9e2d4, 0x5b9290, 0.4], [0xe9e6dc, 0x54789a, 0x4a86a4, 0.34], [0xd8c7a4, 0x8a4a38, 0x4a8a82, 0.42], [0xe8d2b4, 0xb87a4c, 0x568f94, 0.36]],
  walkup: [[0xe4e0d4, 0xb8b4a6, 0x3f7f7c, 0.75], [0xe0c4b4, 0xc99a86, 0x467f84, 0.8], [0xc9d6c6, 0x9db09c, 0x3d7a70, 0.78], [0xdcd0b2, 0xb09c74, 0x47807c, 0.85], [0xc6d2d8, 0x90a6b2, 0x3f7686, 0.72], [0xd9d6cd, 0x9a5a44, 0x3f7a74, 0.8]],
  office: [[0xc8cccd, 0x2b3034, 0x86a6b0, 0.08], [0xb9b2a4, 0x3b342c, 0x9aa39c, 0.1], [0xdedfdc, 0x474d52, 0x7c9fb4, 0.1], [0x9aa3a8, 0x23282c, 0x7f9c9e, 0.08], [0xd6cbb8, 0x5a4634, 0x8a9a98, 0.12]],
  villa: [[0xefe6d2, 0xf6f2e8, 0x6d8288, 0.3], [0xe3cba6, 0xf2eadb, 0x6a7f80, 0.36], [0xf2eee4, 0xd9d2c4, 0x6c848c, 0.28], [0xd9a98a, 0xf3ead9, 0x6a7c7c, 0.36], [0xe8d8b8, 0xb98d5e, 0x6b8084, 0.34]],
};
function pal(B, name, led = 0) { const p = B.r.pick(PAL[name]), v = 0.94 + B.r() * 0.1; B.palName = name; B.set(lin(p[0]).map((c) => Math.min(0.92, c * v)), lin(p[1]), lin(p[2]), p[3] * (0.7 + 0.6 * B.r()), led, B.r(), B.r() < 0.4 ? 1 : 0); B.wallSt = sty(p[0]); B.accSt = sty(p[1], 0.5, 0.2); return p; }

/** Ground floor of anything with an address: shops where a street passes, otherwise lobby and stone. */
function groundFloor(B, chains, y, gh, { shops = 1, lobbyEvery = true } = {}) {
  let lobby = false; const main = B.streetChain(chains);
  for (const c of chains) {
    const street = B.isStreet(c); if (street && c.L > 5 && B.r() < shops) { shopfront(B, c, 0.3, c.L - 0.3, y, gh); run(B, c, 0, 0.3, y, y + gh, 'stone', 1, 1); run(B, c, c.L - 0.3, c.L, y, y + gh, 'stone', 1, 1); if (B.near) blades(B, c, 1, c.L - 1, y + gh + 0.5, 0.4 * B.bladeK); continue; }
    if (lobbyEvery && !lobby && c === main && c.L > 7) {
      lobby = true; const m = c.L / 2, w = Math.min(4.5, c.L * 0.3); run(B, c, 0, m - w, y, y + gh, 'stone', (m - w) / 3, 1); run(B, c, m - w, m + w, y, y + gh, 'lobby', Math.max(2, w / 1.5), 1); run(B, c, m + w, c.L, y, y + gh, 'stone', (m - w) / 3, 1);
      const F = frameOn(c, m - w - 0.4, m + w + 0.4, y); if (B.lvl === 'mid') { W_canopy(B.W, F, gh); } if (B.lvl === 'shell') B.glow(at(c, m).x + c.nx * 3, at(c, m).z + c.nz * 3, 9, '#ffdca8', 0.7);
    } else if (c.L < 5) run(B, c, 0, c.L, y, y + gh, 'stone', c.L / 3, 1);
    else { const n = Math.max(1, Math.round(c.L / 5.5)); for (const t of layTokens(Array.from({ length: n * 2 + 1 }, (_, i) => ({ w: i % 2 ? 3 : 2.5, g: i % 2 })), 0, c.L)) run(B, c, t.s0, t.s1, y, y + gh, t.g ? 'baseWin' : 'stone', (t.s1 - t.s0) / 3, 1); plantStrip(B, c, y); }
  }
}
/** Clipped hedges and kerbed beds along a wall nobody trades from. */
function plantStrip(B, c, y) { if (B.lvl !== 'mid') return; const q = B.q, W = B.W; for (let s = 0.6; s < c.L - 2; ) { const L = Math.min(c.L - 0.6 - s, 3 + q() * 5); if (q() < 0.72) { const F = frameOn(c, s, s + L, y), h = 0.55 + q() * 0.6; W.box(F, 0, F.L, 0, 0.22, 0.25, 1.35, ST.concrete, 29); W.box(F, 0.12, F.L - 0.12, 0.2, h, 0.35, 1.22, q() < 0.18 ? ST.flower : q() < 0.5 ? ST.leaf : ST.leafDark, 29); if (h < 0.8) W.box(F, 0.3, F.L - 0.3, h, h + 0.5, 0.35, 0.75, ST.leafDark, 29); } s += L + 0.8; } }
function W_canopy(W, F, gh) { W.box(F, 0, F.L, gh - 0.75, gh - 0.4, 0, 3.4, ST.dark, 29); W.box(F, 0.1, F.L - 0.1, gh - 0.78, gh - 0.75, 0.1, 3.3, ST.wood, 32); for (let u = 0.8; u < F.L - 0.5; u += 1.6) W.box(F, u, u + 0.2, gh - 0.8, gh - 0.77, 1.5, 1.7, ST.lampWarm, 32); for (const u of [0.3, F.L - 0.55]) W.box(F, u, u + 0.25, 0, gh - 0.78, 2.9, 3.15, ST.alu, 15); W.box(F, 0.2, F.L - 0.2, 0, 0.16, 0, 2.6, ST.concrete, 29); }

// ───────────────────────── residential towers ─────────────────────────
export function tower(B) {
  const { b, r } = B, modern = B.modern; pal(B, modern ? 'modern' : 'y2000', 0); const fh = 3, gh = 4.8, nf = Math.max(4, Math.round((b.h - gh) / fh)), y = B.y0, y1 = y + gh, top = y1 + nf * fh, chains = makeChains(B.poly);
  const ribbon = modern && r() < 0.5, shape = r.pick(modern ? ['rect', 'round', 'rect'] : ['round', 'bow', 'rect', 'skew']), rail = r.pick(modern ? ['glass', 'glass', 'half'] : ['solid', 'rail', 'half', 'solid', 'glass']), refuge = nf > 22 ? Math.floor(nf * 0.48) : 0, wallT = modern ? 'blank' : r() < 0.6 ? 'blankTile' : 'blank', acc = B.accSt, lampSeed = r();
  const span = (k0, k1) => [y1 + k0 * fh, y1 + k1 * fh, k1 - k0, k0], zones = refuge ? [span(0, refuge), span(refuge + 1, nf)] : [span(0, nf)];
  groundFloor(B, chains, y, gh, { shops: B.inCompound ? 0.25 : 0.9 });
  if (refuge) for (const c of chains) run(B, c, 0, c.L, y1 + refuge * fh, y1 + (refuge + 1) * fh, 'acLouvre', c.L / 3, 1, { v0: refuge, shade: 0.7 });
  const ys = []; for (let i = 1; i < nf; i++) if (i !== refuge) ys.push(y1 + i * fh);
  const lamp = (f) => ((Math.sin(f * 12.99 + lampSeed * 78.2) * 43758.5) % 1 + 1) % 1 < 0.16;
  chains.forEach((c, ci) => {
    if (c.L < 1.7) { for (const [a, e, n, v] of zones) run(B, c, 0, c.L, a, e, wallT, 1, n, { v0: v }); return; }
    if (ribbon) { const pier = c.L > 9 ? 0.5 : 0.2; for (const [a, e, n, v] of zones) { run(B, c, 0, pier, a, e, wallT, 1, n, { v0: v }); run(B, c, pier, c.L - pier, a, e, 'ribbon', c.L / 2.4, n, { v0: v, shade: 0.86 }); run(B, c, c.L - pier, c.L, a, e, wallT, 1, n, { v0: v }); } return; }
    const gable = c.L < 13 && !c.straight ? false : Math.abs(c.nx * B.obb.ux + c.nz * B.obb.uz) > 0.7 && B.obb.hx > B.obb.hz * 1.25; let toks = [];
    if (c.L < 7) toks = [{ t: wallT, w: 0.5 }, { t: 'bed', w: 2.8 }, ...(c.L > 4.6 ? [{ t: 'acLouvre', w: 0.8, ac: 1 }, { t: 'bath', w: 1.5 }] : []), { t: wallT, w: 0.4 }];
    else if (gable) { const n = Math.max(1, Math.round(c.L / 7)); toks.push({ t: wallT, w: 1.6 }); for (let i = 0; i < n; i++) toks.push(...(i % 2 ? [{ t: wallT, w: 1.2 }, { t: 'bed', w: 2.7 }, { t: 'accent', w: 1.4 }, { t: wallT, w: 1.4 }] : [{ t: 'bath', w: 1.6 }, { t: 'acLouvre', w: 0.8, ac: 1 }, { t: 'bedTall', w: 2.6 }, { t: wallT, w: 1.7 }])); }
    else { const n = Math.max(1, Math.round(c.L / 13.5)); for (let i = 0; i < n; i++) { const U = [{ t: wallT, w: 0.5, fin: 1 }, { t: 'bedTall', w: 3 }, { t: 'acLouvre', w: 0.8, ac: 1 }, { t: 'slide', w: 4.8, bal: 1 }, { t: 'bath', w: 1.4 }, { t: 'bed', w: 2.9 }]; toks.push(...(i % 2 ? U.reverse() : U)); } toks.push({ t: wallT, w: 0.5, fin: 1 }); }
    for (const t of layTokens(toks, 0, c.L)) {
      for (const [a, e, n, v] of zones) run(B, c, t.s0, t.s1, a, e, t.t, 1, n, { v0: v, shade: t.bal ? 0.72 : 1 });
      if (B.lvl !== 'mid') continue;
      if (t.bal) balconyStack(B.W, c, t.s0 - 0.15, t.s1 + 0.15, ys, { depth: 1.55, shape, rail, slab: B.wallSt, solid: modern ? B.wallSt : ci % 2 ? acc : B.wallSt, lamp });
      if (t.fin) { const F = frameOn(c, t.s0, t.s1); B.W.box(F, 0, Math.min(0.3, F.L), y1, top + 0.4, 0, modern ? 0.7 : 0.35, modern ? B.wallSt : acc, 29); }
      if (t.ac && !modern) { const F = frameOn(c, t.s0, t.s1); for (const yy of ys) B.W.box(F, 0, F.L, yy - 0.08, yy + 0.02, 0, 0.55, B.wallSt, 61); }
    }
  });
  if (ribbon && B.lvl === 'mid') { const ph = r() * 6; ringStack(B.W, B.poly, ys, { out: 1.35, slabH: 0.42, st: B.wallSt, glass: [160, 190, 196], wave: B.poly.length <= 12 && Math.floor(ph) % 2 ? (f) => 0.75 + 0.45 * Math.sin(f * 0.42 + ph) : null }); }
  if (!modern && B.lvl === 'mid') bandStack(B.W, B.poly, [y1 - 0.25, top - fh * 2, top], 0.18, 0.3, acc);
  crown(B, B.poly, top, chains, modern);
}
function crown(B, poly, y, chains, modern) {
  const { r } = B, o = B.obb, W = B.W, inn = insetPoly(poly, 1.7), pent = inn && Math.abs(polyArea(inn)) > 130 && r() < 0.7; let block = null, ry = y;
  flatRoof(B, poly, y, r() < 0.25 ? 'roofGarden' : 'roof'); parapet(B, poly, y, 1.25, { st: B.wallSt });
  if (pent) { const cs = makeChains(inn); for (const c of cs) { run(B, c, 0, c.L, y, y + 3.4, 'ribbon', c.L / 2.6, 1); } ry = y + 3.4; flatRoof(B, inn, ry); parapet(B, inn, ry, 0.7, { st: B.wallSt }); block = inn; if (B.lvl === 'shell') bandStack(W, inn, [ry - 0.05], 0.9, 0.25, B.wallSt); }
  const rp = pent ? inn : poly, core = roofBlock(B, rp, o.cx, o.cz, clamp(o.hx * 0.35, 2.4, 6), clamp(o.hz * 0.5, 2.2, 4.5), ry, 4.2 + r() * 2), style = r.int(0, 3), h = 4 + r() * 2.5;
  if (B.lvl === 'shell') {
    if (style < 2 && B.b.h > 45) { // roof frame: posts and a ring beam
      const q = insetPoly(poly, 0.5); if (q) { bandStack(W, q, [y + h], 0.3, 0.55, B.wallSt); for (const c of makeChains(q)) for (let s = 0.2; s < c.L; s += Math.max(3.2, c.L / Math.max(1, Math.round(c.L / 5)))) { const p = at(c, s); W.box(frame(p.x, p.z, p.tx, p.tz, y), -0.2, 0.2, 1, h + 0.1, -0.35, 0.1, B.wallSt, 15); } if (modern) bandStack(W, q, [y + h + 0.1], 0.34, 0.12, { ...ST.led, ph: 0.1 }); }
    }
    if (B.b.h > 60) beacons(B, core || rp, ry + (core ? 4.5 : 1));
    if (modern && B.b.h > 70 && B.nameIdx >= 0) { const c = longest(chains); letters(B, c, c.L / 2, y + 1.3, 3, 0.1); }
  } else if (B.lvl === 'mid') roofClutter(B, rp, ry, [core], 'home');
}

// ───────────────────────── 1980s–90s blocks ─────────────────────────
/** Work out an arcade (骑楼) for the main street side. Returns {c, s0, s1, depth} or null. */
export function planArcade(B, chains) { const c = B.streetChain(chains); if (!c || !c.straight || c.L < 13 || !B.isStreet(c) || B.obb.hz < 5.5 || B.seedF > 0.62) return null; const d = 2.7, a = shiftChain(c, d + 2, 0.6, c.L - 0.6), g = a.segs[0]; for (let s = 0; s <= a.L; s += 2) if (!pointInPoly(g.x + g.tx * s, g.z + g.tz * s, B.poly)) return null; return { c, s0: 0.6, s1: c.L - 0.6, depth: d }; }
export function walkup(B) {
  const { b, r, q } = B; pal(B, 'walkup'); const W = B.W, fh = 3, gh = 4, nf = Math.max(2, Math.round((b.h - gh) / fh)), y = B.y0, y1 = y + gh, top = y1 + nf * fh, chains = makeChains(B.poly), arcade = B.arcade, main = B.streetChain(chains), balRail = r.pick(['solid', 'solid', 'rail']), enclosed = 0.35 + r() * 0.4, cageK = 0.35 + r() * 0.5;
  for (const c of chains) {
    if (arcade && c.straight && c.segs[0].idx === arcade.c.segs[0].idx) {
      const inn = shiftChain(c, arcade.depth, arcade.s0, arcade.s1); shopfront(B, inn, 0, inn.L, y, gh - 0.15, { pil: 'blankTile' }); run(B, c, 0, arcade.s0, y, y1, 'blankTile', 1, 1); run(B, c, arcade.s1, c.L, y, y1, 'blankTile', 1, 1);
      const a = at(c, arcade.s0), e = at(c, arcade.s1), ia = at(inn, 0), ie = at(inn, inn.L); for (const [p0, p1] of [[a, ia], [ie, e]]) { const s = { segs: [{ x: p0.x, z: p0.z, tx: (p1.x - p0.x) / arcade.depth, tz: (p1.z - p0.z) / arcade.depth, L: arcade.depth, s0: 0 }], L: arcade.depth }; const g = s.segs[0]; g.ax = g.bx = -g.tz; g.az = g.bz = g.tx; run(B, s, 0, s.L, y, y1, 'blankTile', 1, 1, { shade: 0.7 }); }
      flatRoof(B, orient([[a.x, a.z], [e.x, e.z], [ie.x, ie.z], [ia.x, ia.z]]), y1 - 0.12, 'concrete', true);
      if (B.lvl !== 'near') { if (B.lvl === 'shell') { const n = Math.round((c.L - 1.2) / 5.4), F = frame(at(c, 0).x, at(c, 0).z, c.segs[0].tx, c.segs[0].tz, y); for (let i = 0; i <= n; i++) { const u = arcade.s0 + (arcade.s1 - arcade.s0) * i / n; W.box(F, u - 0.28, u + 0.28, 0, gh, -0.6, -0.02, B.accSt, 15); W.box(F, u - 0.36, u + 0.36, 0, 0.7, -0.68, 0.03, ST.concrete, 31); } W.box(F, arcade.s0, arcade.s1, gh - 0.7, gh - 0.1, -0.42, -0.04, B.wallSt, 35); } }
      else { const F = frameOn(c, 0, c.L, y); for (let u = 3.2; u < c.L - 2; u += 5.4) { W.box(F, u, u + 0.9, gh - 0.2, gh - 0.13, -1.7, -1.5, ST.lampCool, 61); if (q() < 0.4) { const lx = F.ox + F.tx * (u + 1.6) + F.nx * -0.9, lz = F.oz + F.tz * (u + 1.6) + F.nz * -0.9; W.cyl(lx, lz, 0.2, 0.2, y + gh - 0.95, y + gh - 0.45, S(214, 36, 28, 0.7, 0, 0, EM.none), 8); } } blades(B, c, 1, c.L - 1, y1 + 0.4, 0.75 * B.bladeK); }
    } else if (B.isStreet(c) && c.L > 5) { shopfront(B, c, 0.2, c.L - 0.2, y, gh, { pil: 'blankTile' }); run(B, c, 0, 0.2, y, y1, 'blankTile', 1, 1); run(B, c, c.L - 0.2, c.L, y, y1, 'blankTile', 1, 1); if (B.near) blades(B, c, 1, c.L - 1, y1 + 0.3, 0.6 * B.bladeK); }
    else { run(B, c, 0, c.L, y, y1, c.L > 6 ? 'oldWin' : 'blankTile', c.L / 3.2, 1); if (B.near && c.L > 6) { const F = frameOn(c, 0, c.L, y), n = Math.round(c.L / 3.2), w = F.L / n; for (let i = 0; i < n; i++) if (q() < 0.7 && !(c === main && Math.abs(w * (i + 0.5) - c.L / 2) < 2.8)) cage(W, F, w * (i + 0.15), w * (i + 0.85), 1.15, 3.2, 0.3, q); } if (c === main && c.L > 6) { if (B.near) { const F = frameOn(c, c.L / 2 - 1.4, c.L / 2 + 1.4, y); W.box(F, 0.5, 2.3, 0, 2.3, 0.01, 0.06, { ...ST.dark, pat: PAT.atlas }, 13, extraRect(EXTRA.door)); W.box(F, 0, F.L, 2.6, 2.75, 0, 1.3, ST.concrete, 61); W.box(F, 2.4, 2.8, 1.2, 1.9, 0.01, 0.05, S(255, 255, 255, 0.8, 0, PAT.atlas), 1, extraRect(EXTRA.notice)); } } }
    // upper floors
    if (c.L < 2) { run(B, c, 0, c.L, y1, top, 'blankTile', 1, nf); continue; }
    const gable = Math.abs(c.nx * B.obb.ux + c.nz * B.obb.uz) > 0.7 && B.obb.hx > B.obb.hz * 1.3; const toks = [];
    if (gable || c.L < 6) { const n = Math.max(1, Math.round(c.L / 6)); toks.push({ t: 'blankTile', w: 0.9 }); for (let i = 0; i < n; i++) toks.push({ t: 'oldBath', w: 1.6, ac: 1 }, { t: 'blankTile', w: 1.5 }); }
    else { const n = Math.max(1, Math.round(c.L / 11.5)); for (let i = 0; i < n; i++) { const st = i === n >> 1 && c === main; const U = [{ t: 'oldWin', w: 3, win: 1 }, { t: 'oldDoor', w: 3.5, bal: 1 }, { t: 'oldBath', w: 1.5, ac: 1 }, st ? { t: 'breeze', w: 2.6, stair: 1 } : { t: 'oldWin', w: 2.7, win: 1 }]; toks.push(...(i % 2 ? U.reverse() : U)); } }
    const ys = levels(y1, nf, fh, 0);
    for (const t of layTokens(toks, 0, c.L)) {
      run(B, c, t.s0, t.s1, y1, top, t.t, 1, nf, { shade: t.bal ? 0.78 : 1 });
      const F = frameOn(c, t.s0, t.s1);
      if (t.bal && B.lvl === 'mid') balconyStack(W, c, t.s0 + 0.1, t.s1 - 0.1, ys, { depth: 1.15, rail: balRail, slab: B.wallSt, solid: B.wallSt });
      if (!B.near) continue;
      ys.forEach((fy, f) => {
        const x = q();
        if (t.bal) { if (x < enclosed) { const G = { ...F, y: fy }; const a = 0.12, e = F.L - 0.12; cage(W, G, a, e, 0.95, 2.62, 1.15, q); } else if (x < enclosed + 0.35) laundry(W, { ...F, y: fy }, 0.3, F.L - 0.3, 2.45, 0.8, q); }
        if (t.win) { const G = { ...F, y: fy }; if (x < cageK) cage(W, G, F.L * 0.14, F.L * 0.86, 0.82, 2.5, 0.42, q); else W.box(G, F.L * 0.13, F.L * 0.87, 2.44, 2.52, 0, 0.45, B.wallSt, 61); if (q() < 0.62) acUnit(W, G, q() < 0.5 ? F.L * 0.5 - 0.4 : F.L - 0.95, -0.02 + 0.08); }
        if (t.ac && q() < 0.5) acUnit(W, { ...F, y: fy }, 0.1, 0.35);
      });
      if (t.ac || t.win) W.box(F, 0.02, 0.12, B.isStreet(c) ? y1 : y, top, 0.02, 0.12, q() < 0.5 ? ST.white : ST.greyTin, 13); // drain pipe
    }
    if (B.lvl === 'mid' && !gable) { const F = frameOn(c, 0, c.L); if (c.straight) for (const fy of levels(y1, nf, fh, 0)) W.box(F, 0, c.L, fy - 0.1, fy, 0, 0.09, B.accSt, 49); }
  }
  flatRoof(B, B.poly, top); parapet(B, B.poly, top, 1.05, { type: 'blankTile', st: ST.concrete }); const o = B.obb, k = r() * 0.8 - 0.4, block = roofBlock(B, B.poly, o.cx + o.ux * o.hx * k, o.cz + o.uz * o.hx * k, 2.3, 2.6, top, 2.9, 'blankTile'); if (B.lvl === 'mid') roofClutter(B, B.poly, top, [block], 'old');
}

// ───────────────────────── offices ─────────────────────────
function curtainMass(B, poly, y0, nf, fh, type, { fins = 0, bay = 1.5, ledge = 0, finOut = 0.35 } = {}) {
  const y1 = y0 + nf * fh, cs = makeChains(poly), W = B.W; for (const c of cs) run(B, c, 0, c.L, y0, y1, c.L < 1.2 ? 'blankPanel' : type, c.L / bay, nf);
  if (B.lvl === 'mid') { if (fins) for (const c of cs) { const n = Math.max(1, Math.round(c.L / fins)); for (let i = 0; i <= n; i++) { const p = at(c, c.L * i / n); W.box(frame(p.x, p.z, p.tx, p.tz), -0.06, 0.06, y0, y1, 0, finOut, B.accSt, 13); } } if (ledge) bandStack(W, poly, levels(y0, nf, fh), ledge, 0.14, B.wallSt); } return y1;
}
export function office(B) {
  const { b, r } = B, tai = b._tai; const campus = b.h < 62 && B.area > 3500, old = b.h < 46 && !campus && !tai, led = !old && b.h > 55 ? (tai ? r.int(1, 3) : r() < 0.4 ? 1 : 0) : 0; pal(B, 'office', led); const W = B.W, y = B.y0, chains = makeChains(B.poly), fh = 4, gh = 5.2;
  if (old || campus) {
    const nf = Math.max(1, Math.round((b.h - gh) / (old ? 3.6 : fh))), h = old ? 3.6 : fh, type = old ? r.pick(['officeBand', 'officePunch', 'officeBand']) : 'officePunch', y1 = y + gh, top = y1 + nf * h; groundFloor(B, chains, y, gh, { shops: 1 });
    for (const c of chains) { if (c.L < 2.2) run(B, c, 0, c.L, y1, top, 'blankPanel', 1, nf); else { const e = c.L > 12 ? 1.2 : 0.3; run(B, c, 0, e, y1, top, 'blankPanel', 1, nf); run(B, c, e, c.L - e, y1, top, type, c.L / (campus ? 3 : 3.3), nf); run(B, c, c.L - e, c.L, y1, top, 'blankPanel', 1, nf); } if (B.lvl === 'mid' && campus) { const n = Math.round(c.L / 6); for (let i = 0; i <= n; i++) { const p = at(c, c.L * i / Math.max(1, n)); W.box(frame(p.x, p.z, p.tx, p.tz), -0.22, 0.22, y1, top, 0, 0.45, B.wallSt, 13); } }
      if (B.near && old && c.straight) { const F = frameOn(c, 0, c.L); for (let f = 0; f < nf; f++) for (let u = 1.5; u < c.L - 2; u += 3.3) if (B.q() < 0.35) acUnit(W, { ...F, y: y1 + f * h }, u, 0.25); } }
    if (B.lvl === 'mid' && campus) bandStack(W, B.poly, levels(y1, nf, h, 0), 0.5, 0.3, B.wallSt); if (B.lvl === 'mid' && old) bandStack(W, B.poly, levels(y1, nf, h, 0), 0.25, 0.12, B.accSt);
    flatRoof(B, B.poly, top, campus ? 'roofGarden' : 'roof'); parapet(B, B.poly, top, 1.3, { type: 'blankPanel', st: B.wallSt }); const o = B.obb, core = roofBlock(B, B.poly, o.cx, o.cz, 5, 3.5, top, 4, 'metalPanel'); if (B.lvl === 'mid') roofClutter(B, B.poly, top, [core], 'office'); if (B.lvl === 'shell' && b.h > 30 && r() < 0.5 && B.nameIdx >= 0) { const c = B.streetChain(chains); letters(B, c, c.L / 2, top + 1.4, 2.4); } return;
  }
  // towers: podium → shaft → setback → glass crown
  const type = r.pick(['curtain', 'curtainFine', 'curtain', 'curtainFine', 'officePunch']), nfAll = Math.round((b.h - gh) / fh), top = y + gh + nfAll * fh, inP = B.area > 1300 ? insetPoly(B.poly, B.area > 2600 ? 6 : 3) : null, podF = inP ? 3 : 0, py = y + gh + podF * fh; groundFloor(B, chains, y, gh, { shops: 1 }); const fins = r() < 0.65 ? r.pick([1.5, 3, 3, 4.5]) : 0, ledge = r() < 0.35 ? 0.35 : 0;
  let shaft = B.poly; if (inP) { curtainMass(B, B.poly, y + gh, podF, fh, 'officeBand', { bay: 3 }); flatRoof(B, B.poly, py, 'roofGarden'); parapet(B, B.poly, py, 1.2, { type: 'blankPanel', st: B.wallSt }); shaft = inP; if (B.lvl === 'mid') roofClutter(B, B.poly, py, [inP], 'home'); }
  const left = nfAll - podF, cut = b.h > 90 ? Math.floor(left * (0.6 + r() * 0.2)) : left, bay = type === 'officePunch' ? 3 : type === 'curtain' ? 3 : 1.5; let yy = curtainMass(B, shaft, py, cut, fh, type, { fins, bay, ledge, finOut: 0.3 + r() * 0.3 }), head = shaft;
  if (cut < left) { const s2 = insetPoly(shaft, 1.8 + r() * 1.6); if (s2) { flatRoof(B, shaft, yy); parapet(B, shaft, yy, 1.2, { type: 'curtainFine', st: B.accSt }); if (B.lvl === 'shell') bandStack(W, shaft, [yy + 1.2], 0.1, 0.12, { ...ST.led, ph: 0.6 }); head = s2; } yy = curtainMass(B, head, yy, left - cut, fh, type, { fins, bay, ledge }); }
  const ch = 3 + r() * 4.5; flatRoof(B, head, yy); parapet(B, head, yy, ch, { t: 0.35, type: 'curtainFine', st: ST.alu }); const o = B.obb, core = roofBlock(B, head, o.cx, o.cz, clamp(o.hx * 0.4, 3, 8), clamp(o.hz * 0.4, 3, 7), yy, ch + 1.2, 'acLouvre');
  if (B.lvl === 'shell') {
    beacons(B, head, yy + ch); const L = { ...ST.led, ph: led > 1 ? r() * 0.6 + 0.36 : 0.1 }; bandStack(W, head, [yy + ch], 0.12, 0.25, L);
    if (led) for (const c of makeChains(head)) { if (c.L < 8 || c.closed) continue; const p = at(c, 0); W.box(frame(p.x, p.z, p.tx, p.tz), -0.06, 0.12, py, yy + ch, 0, 0.12, L, 13); }
    if (B.nameIdx >= 0) { const c = B.streetChain(makeChains(head)); letters(B, c, c.L / 2, yy + ch - 3.4, 3, 0.5); } if (b.h > 120 && core) helipad(B, o.cx, o.cz, yy + ch + 1.2);
  } else if (B.lvl === 'mid') roofClutter(B, head, yy, [core], 'office');
}

// ───────────────────────── hotels, malls, small shops ─────────────────────────
export function hotel(B) {
  const { b, r } = B; pal(B, 'modern'); const y = B.y0, gh = 5.5, fh = 3.4, nf = Math.max(2, Math.round((b.h - gh) / fh)), y1 = y + gh, top = y1 + nf * fh, chains = makeChains(B.poly), W = B.W, main = B.streetChain(chains); groundFloor(B, chains, y, gh, { shops: 0.4 });
  for (const c of chains) { if (c.L < 2) { run(B, c, 0, c.L, y1, top, 'blankPanel', 1, nf); continue; } run(B, c, 0, c.L, y1, top, 'hotel', c.L / 3.8, nf); if (B.lvl === 'mid') { const n = Math.max(1, Math.round(c.L / 3.8)); for (let i = 0; i <= n; i++) { const p = at(c, c.L * i / n); W.box(frame(p.x, p.z, p.tx, p.tz), -0.14, 0.14, y1, top, 0, 0.75, B.wallSt, 13); } } }
  if (B.lvl === 'mid') bandStack(W, B.poly, levels(y1, nf, fh, 0), 0.8, 0.24, B.wallSt); flatRoof(B, B.poly, top); parapet(B, B.poly, top, 1.8, { type: 'blankPanel', st: B.wallSt }); const o = B.obb, core = roofBlock(B, B.poly, o.cx, o.cz, 6, 4, top, 5, 'metalPanel'); if (B.lvl === 'mid') roofClutter(B, B.poly, top, [core], 'office');
  if (B.lvl === 'shell') { bandStack(W, B.poly, [top + 1.6], 0.12, 0.2, { ...ST.led, ph: 0.12 }); letters(B, main, main.L / 2, top + 1.9, 3); if (b.h > 60) beacons(B, core || B.poly, top + 5); }
}
export function mall(B) {
  const { b, r } = B; pal(B, 'modern'); const y = B.y0, gh = 5.4, W = B.W, chains = makeChains(B.poly), nf = Math.max(1, Math.round((b.h - gh) / 5)), y1 = y + gh, top = y1 + nf * 5; let screens = 0;
  for (const c of chains) {
    if (c.L < 3) { run(B, c, 0, c.L, y, top, 'metalPanel', 1, nf + 1); continue; } if (B.isStreet(c)) { run(B, c, 0, 0.3, y, y1, 'stone', 1, 1); shopfront(B, c, 0.3, c.L - 0.3, y, gh); run(B, c, c.L - 0.3, c.L, y, y1, 'stone', 1, 1); } else run(B, c, 0, c.L, y, y1, c.L > 12 ? 'mall' : 'stone', c.L / 3, 1);
    const n = Math.max(1, Math.round(c.L / 16)); layTokens(Array.from({ length: n * 2 + 1 }, (_, i) => ({ w: i % 2 ? 7 : 9, g: i % 2 })), 0, c.L).forEach((t, i) => {
      run(B, c, t.s0, t.s1, y1, top, t.g ? 'mall' : 'metalPanel', (t.s1 - t.s0) / (t.g ? 2.4 : 1.8), t.g ? nf : nf * 2); const F = frameOn(c, t.s0, t.s1);
      if (B.lvl === 'shell' && !t.g && F.L > 6 && screens < 3 && B.isStreet(c) && i % 4 === 0) { screens++; const h = Math.min(top - y1 - 2, F.L * 0.52); W.box(F, 0.6, F.L - 0.6, y1 + 1, y1 + 1 + h, 0.05, 0.4, { ...ST.screen, ph: r() }, 1, [0, 0, 1, 1]); W.box(F, 0.4, F.L - 0.4, y1 + 0.8, y1 + 1.2 + h, 0, 0.32, ST.dark, 61); const p = at(c, (t.s0 + t.s1) / 2); B.glow(p.x + p.nx * 7, p.z + p.nz * 7, 15, '#9fc4ff', 0.8); }
      else if (B.lvl === 'mid') { if (!t.g) for (let u = 0.6; u < F.L; u += 0.9) W.box(F, u - 0.05, u + 0.05, y1 + 0.4, top - 0.4, 0, 0.35, B.accSt, 13); else W.box(F, -0.2, F.L + 0.2, y1 - 0.15, y1 + 0.2, 0, 2.6, B.wallSt, 61); }
    });
  }
  flatRoof(B, B.poly, top, 'roofGarden'); parapet(B, B.poly, top, 1.4, { type: 'metalPanel', st: B.wallSt }); const o = B.obb, core = roofBlock(B, B.poly, o.cx, o.cz, 9, 6, top, 4.5, 'mall'); if (B.lvl === 'mid') roofClutter(B, B.poly, top, [core], 'office');
  if (B.lvl === 'shell') { bandStack(W, B.poly, [top + 1.3], 0.12, 0.16, { ...ST.led, ph: 0.5 }); const c = B.streetChain(chains); letters(B, c, c.L / 2, top - 3.4, 2.6, 0.6, true); }
}
export function shop(B) {
  const { b, r } = B; const metro = /地铁|站$/.test(b.name || ''), W = B.W, y = B.y0, chains = makeChains(B.poly);
  if (metro) { pal(B, 'modern'); const h = Math.max(3.6, Math.min(b.h, 8) - 0.6); for (const c of chains) run(B, c, 0, c.L, y, y + h, c.L > 3 ? 'lobby' : 'stone', c.L / 2.2, h > 5 ? 2 : 1); flatRoof(B, B.poly, y + h); if (B.lvl === 'shell') { bandStack(W, B.poly, [y + h - 0.1], 1.1, 0.55, ST.white); bandStack(W, B.poly, [y + h - 0.16], 1.0, 0.06, ST.lampCool, false); } return; }
  const brick = r() < 0.4; pal(B, brick ? 'y2000' : 'modern'); if (brick) B.set(lin(r.pick([0x9a5a42, 0x7e4a38, 0xa87c5c])), lin(0x2c2a28), lin(0x6a7f84), 0.35); const gh = b.h < 6.5 ? b.h - 0.6 : 4.2, nf = Math.max(0, Math.round((b.h - gh) / 3.6)), y1 = y + gh, top = y1 + nf * 3.6;
  for (const c of chains) {
    if (c.L > 4 && (B.isStreet(c) || c.L > 10)) shopfront(B, c, 0, c.L, y, gh, { pil: brick ? 'brick' : 'stone' }); else run(B, c, 0, c.L, y, y1, brick ? 'brick' : 'stone', c.L / 3, 1);
    if (nf) { const e = c.L > 5 ? 0.6 : 0, t = brick ? 'brick' : 'blankPanel'; if (e) { run(B, c, 0, e, y1, top, t, 1, nf); run(B, c, c.L - e, c.L, y1, top, t, 1, nf); } run(B, c, e, c.L - e, y1, top, c.L < 3 ? t : brick ? 'brickWin' : 'ribbon', c.L / 3, nf); }
    if (B.near && c.L > 6) { blades(B, c, 0.5, c.L - 0.5, y1 + 0.2, 0.35); if (nf && c.straight) { const F = frameOn(c, 0, c.L, y1); for (let u = 1; u < c.L - 1.5; u += 3) { if (B.q() < 0.35) acUnit(W, F, u, 0.15); } } }
  }
  if (B.lvl === 'shell') bandStack(W, B.poly, [y1 - 0.1, ...(nf ? [top - 0.15] : [])], 0.35, 0.28, brick ? ST.dark : B.wallSt); flatRoof(B, B.poly, top); parapet(B, B.poly, top, 1, { type: brick ? 'brick' : 'blankPanel', st: ST.dark });
  if (B.lvl === 'mid') { roofClutter(B, B.poly, top, [], 'office'); if (r() < 0.6 && nf) terrace(B, B.poly, top); }
}
/** Rooftop bar: umbrellas, planters and string lights. */
function terrace(B, poly, y) { const W = B.W, q = B.q; const P = roofSpots(poly, B.obb, q, 6, 2.2); P.forEach(([x, z], i) => { W.cyl(x, z, 0.03, 0.03, y, y + 2.5, ST.steel, 4, false); W.cyl(x, z, 1.5, 0.05, y + 2.1, y + 2.6, q() < 0.5 ? S(232, 222, 200, 0.9) : S(40, 96, 104, 0.9), 8, false); W.cyl(x, z, 0.45, 0.45, y + 0.7, y + 0.74, ST.wood, 10); if (i) { const p = P[i - 1], n = 7; for (let k = 0; k < n; k++) { const t = k / n; W.cyl(p[0] + (x - p[0]) * t, p[1] + (z - p[1]) * t, 0.05, 0.05, y + 2.9 - Math.sin(t * Math.PI) * 0.5, y + 3.0 - Math.sin(t * Math.PI) * 0.5, ST.lampWarm, 4); } } }); }

// ───────────────────────── school ─────────────────────────
export function school(B) {
  const { b, r } = B; const acc = r.pick([0xd0663a, 0x3a86a8, 0x7aa04a, 0xe0a83a]); B.set(lin(0xf0ece2), lin(acc), lin(0x6f9a9c), 0.3); B.wallSt = sty(0xf0ece2); B.accSt = sty(acc); const W = B.W, fh = 3.7, nf = Math.max(1, Math.round(b.h / fh)), y = B.y0, top = y + nf * fh, chains = makeChains(B.poly), main = longest(chains);
  for (const c of chains) {
    if (c.L < 3) { run(B, c, 0, c.L, y, top, 'blankTile', 1, nf); continue; } const e = Math.min(2.4, c.L * 0.12); run(B, c, 0, e, y, top, 'blankTile', 1, nf); run(B, c, e, c.L - e, y, top, 'school', c.L / 4.2, nf, { shade: c === main ? 0.8 : 1 }); run(B, c, c.L - e, c.L, y, top, 'blankTile', 1, nf);
    if (B.lvl === 'mid' && c.straight && c.L > 14) { const F = frameOn(c, e, c.L - e); if (c === main) balconyStack(W, c, e, c.L - e, levels(y, nf, fh), { depth: 2.2, rail: 'solid', slab: B.wallSt, solid: B.accSt }); else for (let f = 0; f < nf; f++) W.box(F, 0, F.L, y + f * fh + 3.3, y + f * fh + 3.42, 0, 0.7, B.accSt, 61); if (c === main) { const n = Math.round(F.L / 8); for (let i = 0; i <= n; i++) W.box(F, F.L * i / n - 0.2, F.L * i / n + 0.2, y, top + 0.3, 1.8, 2.2, B.wallSt, 15); W.box(F, 0, F.L, top, top + 0.3, 0, 2.4, B.wallSt, 61); } }
  }
  flatRoof(B, B.poly, top); parapet(B, B.poly, top, 1.2, { type: 'blankTile', st: B.accSt }); const o = B.obb; roofBlock(B, B.poly, o.cx, o.cz, 3, 3, top, 3.4, 'blankTile'); if (B.lvl === 'mid') roofClutter(B, B.poly, top, [], 'home');
}

// ───────────────────────── houses with pitched roofs ─────────────────────────
/** Cover a right-angled footprint with up to 5 maximal rectangles in its own axes: [{cx,cz,hx,hz}] in (u,v) of the OBB. */
export function coverRects(poly, o) {
  const P = poly.map(([x, z]) => { const dx = x - o.cx, dz = z - o.cz; return [dx * o.ux + dz * o.uz, -dx * o.uz + dz * o.ux]; }), uniq = (a) => { const s = [...a].sort((x, y) => x - y), out = [s[0]]; for (const v of s) if (v - out.at(-1) > 0.8) out.push(v); return out; }; const U = uniq(P.map((p) => p[0])), V = uniq(P.map((p) => p[1])), nu = U.length - 1, nv = V.length - 1; if (nu < 1 || nv < 1 || nu * nv > 120) return [{ cx: 0, cz: 0, hx: o.hx, hz: o.hz }];
  const inC = []; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) inC[i * nv + j] = pointInPoly((U[i] + U[i + 1]) / 2, (V[j] + V[j + 1]) / 2, P); const rects = [];
  for (let i0 = 0; i0 < nu; i0++) for (let j0 = 0; j0 < nv; j0++) for (let i1 = i0; i1 < nu; i1++) for (let j1 = j0; j1 < nv; j1++) { let ok = true; for (let i = i0; i <= i1 && ok; i++) for (let j = j0; j <= j1; j++) if (!inC[i * nv + j]) { ok = false; break; } if (ok) rects.push({ i0, i1, j0, j1, a: (U[i1 + 1] - U[i0]) * (V[j1 + 1] - V[j0]) }); }
  rects.sort((a, b) => b.a - a.a); const done = new Set(), out = []; for (const q of rects) { let gain = 0; for (let i = q.i0; i <= q.i1; i++) for (let j = q.j0; j <= q.j1; j++) if (!done.has(i * nv + j)) gain += (U[i + 1] - U[i]) * (V[j + 1] - V[j]); if (gain < 5) continue; for (let i = q.i0; i <= q.i1; i++) for (let j = q.j0; j <= q.j1; j++) done.add(i * nv + j); out.push({ cx: (U[q.i0] + U[q.i1 + 1]) / 2, cz: (V[q.j0] + V[q.j1 + 1]) / 2, hx: (U[q.i1 + 1] - U[q.i0]) / 2, hz: (V[q.j1 + 1] - V[q.j0]) / 2 }); if (out.length > 4) break; }
  return out.length ? out : [{ cx: 0, cz: 0, hx: o.hx, hz: o.hz }];
}
/** Hipped (or gabled) roof over a rectangle given in OBB space, with eaves, fascia and soffit. */
function hipRoof(B, rc, y, type, { eave = 0.6, pitch = 0.5, gable = false } = {}) {
  const W = B.W; if (!W.shell) return; const o = B.obb; let { cx, cz, hx, hz } = rc, ux = o.ux, uz = o.uz; const X = cx * ux - cz * uz + o.cx, Z = cx * uz + cz * ux + o.cz; if (hz > hx) { [hx, hz] = [hz, hx]; [ux, uz] = [-uz, ux]; } hx += eave; hz += eave; const h = hz * pitch, rl = gable ? hx : hx - hz, y0 = y - eave * pitch + 0.12;
  const p = (a, b, yy) => [X + a * ux - b * uz, yy, Z + a * uz + b * ux], k = 1 / Math.hypot(1, pitch); const A = p(-hx, -hz, y0), C = p(hx, -hz, y0), D = p(hx, hz, y0), E = p(-hx, hz, y0), R0 = p(-rl, 0, y0 + h), R1 = p(rl, 0, y0 + h);
  // side normals: +b side = (-uz, ux)
  const face = (pts, nx, nz, ax, az) => W.roofTris(pts, pts.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2], [nx * pitch * k, k, nz * pitch * k], type, B.id, B.obb.cx, B.obb.cz, 1, ax, az);
  face([E, D, R1, R0], -uz, ux, ux, uz); face([C, A, R0, R1], uz, -ux, -ux, -uz);
  if (gable) { for (const [a, b, s] of [[D, C, 1], [A, E, -1]]) { const r = s > 0 ? R1 : R0, n = [ux * s, 0, uz * s]; W.dquad([a, b, r, r].map((v) => [v[0] - n[0] * eave, v[1], v[2] - n[2] * eave]), n, B.wallSt); } } else { face([D, C, R1], ux, uz, -uz, ux); face([A, E, R0], -ux, -uz, uz, -ux); }
  for (const [a, b, n] of [[E, D, [-uz, 0, ux]], [D, C, [ux, 0, uz]], [C, A, [uz, 0, -ux]], [A, E, [-ux, 0, -uz]]]) if (!gable || Math.abs(n[0] * ux + n[2] * uz) < 0.5) W.dquad([[a[0], y0 - 0.18, a[2]], [b[0], y0 - 0.18, b[2]], b, a], n, ST.white); W.dquad([[A[0], y0 - 0.18, A[2]], [C[0], y0 - 0.18, C[2]], [D[0], y0 - 0.18, D[2]], [E[0], y0 - 0.18, E[2]]], [0, -1, 0], ST.white);
  const cap = frame(R0[0], R0[2], ux, uz, 0); if (rl > 0.3) W.box(cap, 0, rl * 2, y0 + h - 0.06, y0 + h + 0.1, -0.12, 0.12, type === 'slate' ? ST.dark : S(150, 74, 48, 0.8), 31);
}
export function villa(B) {
  const { b, r, q } = B; pal(B, 'villa'); const W = B.W, fh = 3, nf = clamp(Math.round((b.h - 2) / fh), 2, 3), y = B.y0, top = y + nf * fh, o = B.obb, chains = makeChains(B.poly), front = B.streetChain(chains), slate = B.estate % 3 === 0, type = slate ? 'slate' : 'pantile'; B.roofTint(slate ? 0x59626c : r.pick([0xb4603e, 0xa24e36, 0xc0724a]));
  const rects = coverRects(B.poly, o), flat = r() < 0.12, stone = r() < 0.4;
  for (const c of chains) {
    if (c.L < 1.6) { run(B, c, 0, c.L, y, top, 'blank', 1, nf); continue; } const n = Math.max(1, Math.round(c.L / 3.4)), isF = c === front;
    if (stone) { run(B, c, 0, c.L, y, y + 0.9, 'stone', c.L / 1.5, 1); } const g0 = stone ? y + 0.9 : y;
    if (isF && c.L > 8) { const gw = 3.2, dw = 2.4; run(B, c, 0, 0.6, g0, y + fh, 'blank', 1, 1); if (stone) { run(B, c, 0.6, c.L, y + 0.9, y + fh, 'villa', n, 1); } else { run(B, c, 0.6, 0.6 + gw, y, y + fh, 'blank', 1, 1); run(B, c, 0.6 + gw, c.L, y, y + fh, 'villaDoor', Math.max(1, Math.round((c.L - gw) / 3.2)), 1); }
      if (B.near) { const F = frameOn(c, 0, c.L, y); if (!stone) { W.box(F, 0.8, 3.7, 0, 2.4, 0.01, 0.05, { ...ST.white, pat: PAT.corrugated, r: 205, g: 200, b: 190 }, 1); W.box(F, 0.7, 3.8, 2.4, 2.55, 0, 0.3, B.wallSt, 61); } const m = c.L * 0.62; W.box(F, m - dw / 2 - 0.5, m + dw / 2 + 0.5, 2.75, 3, 0, 1.9, ST.white, 61); for (const s of [-1, 1]) { const px = F.ox + F.tx * (m + s * (dw / 2 + 0.25)) + F.nx * 1.6, pz = F.oz + F.tz * (m + s * (dw / 2 + 0.25)) + F.nz * 1.6; W.cyl(px, pz, 0.17, 0.15, y, y + 2.75, ST.white, 10, false); } W.box(F, m - dw / 2 - 0.4, m + dw / 2 + 0.4, 0, 0.18, 0, 1.8, ST.concrete, 29); W.box(F, m - 0.06, m + 0.06, 2.5, 2.7, 0.9, 1.05, ST.lampWarm, 61); } }
    else run(B, c, 0, c.L, g0, y + fh, 'villa', n, 1);
    run(B, c, 0, c.L, y + fh, top, 'villa', n, nf - 1);
    if (isF && c.L > 7 && B.lvl === 'mid') balconyStack(W, c, c.L * 0.45, c.L * 0.45 + Math.min(4, c.L * 0.45), levels(y, nf, fh), { depth: 1.4, rail: 'rail', slab: ST.white, metal: [52, 50, 48], shape: r() < 0.4 ? 'bow' : 'rect' });
    if (B.near) { const F = frameOn(c, 0, c.L); for (let f = 0; f < nf; f++) for (let i = 0; i < n; i++) { const m = F.L * (i + 0.5) / n, w = F.L / n * 0.34; if (!(isF && f === 0)) W.box(F, m - w, m + w, y + f * fh + 0.5, y + f * fh + 0.6, 0, 0.18, ST.white, 61); if (f && q() < 0.12) acUnit(W, { ...F, y: y + f * fh }, m + w * 0.6, -0.1); } }
  }
  if (B.lvl === 'mid') bandStack(W, B.poly, [y + fh - 0.1], 0.1, 0.2, ST.white);
  if (flat) { flatRoof(B, B.poly, top); parapet(B, B.poly, top, 1); if (B.lvl === 'mid') terrace(B, B.poly, top); }
  else { flatRoof(B, B.poly, top); const pitch = 0.42 + r() * 0.16; for (const rc of rects) hipRoof(B, rc, top, type, { pitch, gable: false }); if (B.near && r() < 0.5) { const rc = rects[0]; W.box(frame(o.cx + rc.cx * o.ux - rc.cz * o.uz, o.cz + rc.cx * o.uz + rc.cz * o.ux, o.ux, o.uz, top), rc.hx * 0.3, rc.hx * 0.3 + 0.9, 0, rc.hz * 0.5 + 1.6, -0.4, 0.4, B.wallSt, 31); } }
  garden(B);
}
/** Garden wall, gate, hedge and shrubs; segments that would touch a road, path or neighbour are left out (B.garden is planned once, colliders included). */
function garden(B) {
  if (!B.near) return; const { q } = B, W = B.W, y = B.y0; for (const g of B.garden) { const F = frame(g.x, g.z, g.tx, g.tz, y), L = g.L; W.box(F, 0, L, 0, 0.75, -0.1, 0.1, g.st, 31); W.pane([g.x, g.z], [g.x + g.tx * L, g.z + g.tz * L], y + 0.75, y + 1.8, SCR.rail, [44, 44, 46], 1); for (let u = 0; u <= L + 0.1; u += L / Math.max(1, Math.round(L / 3))) { W.box(F, u - 0.18, u + 0.18, 0, 1.95, -0.18, 0.18, g.st, 15); W.box(F, u - 0.24, u + 0.24, 1.95, 2.05, -0.24, 0.24, ST.white, 63); } W.box(F, 0.3, L - 0.3, 0.1, 1.3 + q() * 0.5, -0.75, -0.2, q() < 0.25 ? ST.flower : q() < 0.5 ? ST.leaf : ST.leafDark, 31); }
}
export function townhouse(B) {
  const { r, q } = B; const p = B.estate, W = B.W, y = B.y0, fh = 3, solidRail = r() < 0.5, nf = clamp(Math.round((B.b.h - 1) / fh), 2, 4), top = y + nf * fh, chains = makeChains(B.poly), front = B.streetChain(chains); pal(B, p % 2 ? 'villa' : 'y2000'); B.roofTint(p % 2 ? 0xa8563a : 0x6a5148); const brick = r() < 0.35;
  for (const c of chains) { const n = Math.max(1, Math.round(c.L / 3.2)), T = brick ? 'brickWin' : 'villa'; if (c.L < 2) { run(B, c, 0, c.L, y, top, brick ? 'brick' : 'blank', 1, nf); continue; } if (c === front) { run(B, c, 0, c.L, y, y + fh, 'villaDoor', n, 1); run(B, c, 0, c.L, y + fh, top, T, n, nf - 1); if (B.lvl === 'mid') balconyStack(W, c, c.L * 0.1, c.L * 0.9, levels(y, nf, fh).slice(0, 2), { depth: 1.2, rail: solidRail ? 'solid' : 'rail', slab: ST.white, solid: B.wallSt, metal: [50, 48, 46] }); if (B.near) { const F = frameOn(c, 0, c.L, y); W.box(F, 0.2, c.L - 0.2, 0, 0.14, 0, 1.4, ST.concrete, 29); for (const u of [0.2, c.L - 1]) { W.box(F, u, u + 0.8, 0, 0.5, 1.5, 2, ST.concrete, 29); W.box(F, u + 0.05, u + 0.75, 0.45, 1.1 + q() * 0.3, 1.55, 1.95, q() < 0.4 ? ST.flower : ST.leaf, 31); } W.box(F, c.L * 0.5 - 0.08, c.L * 0.5 + 0.08, 2.4, 2.62, 0.02, 0.16, ST.lampWarm, 61); if (q() < 0.6) acUnit(W, F, 0.3, 2.95 + 0.3); } } else { run(B, c, 0, c.L, y, top, T, n, nf); if (B.near) { const F = frameOn(c, 0, c.L, y); for (let f = 1; f < nf; f++) if (q() < 0.6) acUnit(W, F, q() * Math.max(0.1, c.L - 1), f * fh - 0.1); if (q() < 0.4 && nf > 1) cage(W, { ...F, y: y + fh }, c.L / n * 0.16, c.L / n * 0.84, 0.5, 2.6, 0.4, q); } } }
  flatRoof(B, B.poly, top); if (r() < 0.75) for (const rc of coverRects(B.poly, B.obb)) hipRoof(B, rc, top, 'pantile', { pitch: 0.4, eave: 0.4 }); else { parapet(B, B.poly, top, 1); if (B.lvl === 'mid') { roofClutter(B, B.poly, top, [], 'home'); } }
}

// ───────────────────────── port ─────────────────────────
export function warehouse(B) {
  const { b, r } = B; B.set(lin(r.pick([0xc9cfd0, 0xa9bcc6, 0xd8d2c0])), lin(r.pick([0x2f6a9a, 0xb5482e, 0x2f7a5a])), lin(0x7c9094), 0.6, 0, 0, 0); B.wallSt = S(200, 204, 204); const W = B.W, y = B.y0, h = Math.max(7, b.h - 3), top = y + h, chains = makeChains(B.poly), o = B.obb, rect = Math.abs(polyArea(B.poly)) > o.hx * o.hz * 4 * 0.9;
  for (const c of chains) { run(B, c, 0, c.L, y, y + 1.2, 'concrete', c.L / 4, 1); run(B, c, 0, c.L, y + 1.2, top, c.L > 10 ? 'wareWin' : 'corrugated', c.L / 6, 1); if (B.lvl === 'shell' && c.L > 14 && c.straight) { const F = frameOn(c, 0, c.L, y); for (let u = 6; u < c.L - 6; u += 14) { W.box(F, u - 2.2, u + 2.2, 0, 4.6, 0.02, 0.08, { ...ST.blueTin, ph: 0 }, 1); W.box(F, u - 2.8, u + 2.8, 4.8, 5, 0, 2.4, ST.greyTin, 61); W.box(F, u + 2.6, u + 2.9, 3.6, 3.9, 0, 0.3, ST.lampCool, 61); } W.box(F, 0, c.L, h - 1.6, h - 0.9, 0.01, 0.05, sty(0xb5482e), 1); } }
  if (rect) { B.roofTint(0x9aa6aa); hipRoof(B, { cx: 0, cz: 0, hx: o.hx, hz: o.hz }, top, 'metalRoof', { pitch: 0.16, eave: 0.5, gable: true }); } else { flatRoof(B, B.poly, top); parapet(B, B.poly, top, 1, { type: 'corrugated', st: ST.steel }); if (B.lvl === 'mid') roofClutter(B, B.poly, top, [], 'office'); }
}
export function canopy(B) {
  const { b } = B; B.set(lin(0xe8eaea), lin(0x50585c), lin(0x8aa0a4), 0.15); B.wallSt = ST.white; const W = B.W, y = B.y0, top = y + b.h - 0.9, o = B.obb; flatRoof(B, B.poly, top + 0.9); if (B.lvl !== 'shell') return; flatRoof(B, B.poly, top, 'metalPanel', true); bandStack(W, B.poly, [top], 0.25, 0.9, ST.white); bandStack(W, B.poly, [top - 0.04], 0.1, 0.08, { ...ST.led, ph: 0.1 }, false);
  for (const [x, z] of B.columns) { W.cyl(x, z, 0.32, 0.32, y, top - 2, ST.white, 10, false); W.cyl(x, z, 0.32, 1.1, top - 2, top, ST.white, 10, false); } for (let u = -o.hx + 6; u < o.hx - 4; u += 9) { const x = o.cx + o.ux * u, z = o.cz + o.uz * u; if (pointInPoly(x, z, B.poly)) { W.box(frame(x, z, o.ux, o.uz, top - 0.06), -1.2, 1.2, 0, 0.05, -0.12, 0.12, ST.lampCool, 32); B.glow(x, z, 10, '#dfeaff', 0.6); } }
}

// ───────────────────────── construction ─────────────────────────
/** Concrete frame wrapped in green netting with a climbing scaffold, plus a tower crane. */
export function construction(B) {
  const { b, r, q } = B; B.set(lin(0xa8a49a), lin(0x6b6a66), lin(0x55646a), 0.6); B.wallSt = ST.concrete; const W = B.W, y = B.y0, fh = 3.6, nf = Math.max(2, Math.round(b.h / fh)), o = B.obb, done = Math.floor(nf * (0.2 + r() * 0.3)), core = rectPoly(o.cx, o.cz, o.ux, o.uz, Math.min(5, o.hx * 0.35), Math.min(4, o.hz * 0.35));
  for (const c of makeChains(core)) run(B, c, 0, c.L, y, y + nf * fh + 4, 'concrete', c.L / 3, nf); flatRoof(B, core, y + nf * fh + 4, 'concrete');
  const inn = insetPoly(B.poly, 1.2) || B.poly; if (B.lvl === 'shell') {
    for (let f = 1; f <= nf; f++) { const yy = y + f * fh; W.fan(orient(B.poly), yy, 1, ST.concrete); W.fan(orient(B.poly), yy - 0.22, -1, shadeOf(ST.concrete, 0.7)); bandStack(W, inn, [yy - 0.22], 1.2, 0.22, ST.concrete, false); }
    const cols = columnGrid(B.poly, o, 7.5, 1.4); for (const [x, z] of cols) { const F = frame(x, z, o.ux, o.uz, y); W.box(F, -0.35, 0.35, 0, nf * fh, -0.35, 0.35, ST.concrete, 15); for (let k = 0; k < 4; k++) W.box(F, -0.25 + (k % 2) * 0.45, -0.22 + (k % 2) * 0.45, nf * fh, nf * fh + 1.1, -0.25 + (k >> 1) * 0.45, -0.22 + (k >> 1) * 0.45, ST.rust, 15); }
    const n = B.poly.length, out = insetPoly(B.poly, -1.1) || B.poly; for (let i = 0; i < n; i++) { const a = out[i], e = out[(i + 1) % n]; W.pane(a, e, y + done * fh, y + nf * fh + 1.6, SCR.net, r() < 0.8 ? [42, 118, 78] : [40, 92, 140], 0.86); }
    const c = B.streetChain(makeChains(out)), F = frameOn(c, 0, c.L); if (F.L > 14) W.box(F, F.L / 2 - 6, F.L / 2 + 6, y + (nf - 1.6) * fh, y + (nf - 1.6) * fh + 5.2, 0.05, 0.1, S(255, 255, 255, 0.9, 0, PAT.atlas), 1, wideRect(0)); if (B.crane) crane(W, B.crane.x, B.crane.z, y, nf * fh + 16, B.crane.yaw, B.seedF);
  } else if (B.lvl === 'mid') { const out = insetPoly(B.poly, -1.1) || B.poly; for (const c of makeChains(out)) { const F = frameOn(c, 0, c.L); if (!c.straight) continue; for (let u = 0; u <= c.L; u += 3.6) W.box(F, u - 0.03, u + 0.03, y, y + nf * fh + 1.6, 0, 0.06, ST.steel, 13); for (let yy = y + 1.9; yy < y + nf * fh + 1.6; yy += 3.6) W.box(F, 0, c.L, yy, yy + 0.05, 0, 0.05, ST.steel, 49); } }
}
export function columnGrid(poly, o, step, inset) { const P = insetPoly(poly, inset) || poly, out = [], nu = Math.max(1, Math.round(o.hx * 2 / step)), nv = Math.max(1, Math.round(o.hz * 2 / step)); for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const a = -o.hx + inset + 0.1 + (o.hx * 2 - inset * 2 - 0.2) * i / nu, b = -o.hz + inset + 0.1 + (o.hz * 2 - inset * 2 - 0.2) * j / nv, x = o.cx + a * o.ux - b * o.uz, z = o.cz + a * o.uz + b * o.ux; if (pointInPoly(x, z, P)) out.push([x, z]); } return out; }
function crane(W, x, z, y, h, yaw, seed) {
  const ux = Math.sin(yaw), uz = Math.cos(yaw), F = frame(x, z, ux, uz, y), Y = ST.craneYellow, beam = (F2, u0, u1, y0, y1, o0, o1) => W.box(F2, u0, u1, y0, y1, o0, o1, Y, 63); W.box(F, -1.6, 1.6, 0, 0.8, -1.6, 1.6, ST.concrete, 29);
  for (const a of [-0.8, 0.72]) for (const b of [-0.8, 0.72]) beam(F, a, a + 0.08, 0.8, h, b, b + 0.08); const seg = 2.4; for (let k = 0, yy = 0.8; yy < h - 0.1; yy += seg, k++) { beam(F, -0.8, 0.8, yy, yy + 0.06, -0.8, -0.74); beam(F, -0.8, 0.8, yy, yy + 0.06, 0.74, 0.8); beam(F, -0.8, -0.74, yy, yy + 0.06, -0.8, 0.8); beam(F, 0.74, 0.8, yy, yy + 0.06, -0.8, 0.8); const s = k % 2 ? 1 : -1; for (const o of [-0.78, 0.78]) diag(W, F, -0.8 * s, yy, 0.8 * s, yy + seg, o, Y); }
  W.box(F, -1.1, 1.1, h, h + 0.9, -1.1, 1.1, Y, 63); W.box(F, 0.9, 2.1, h + 0.2, h + 2, 1, 2.2, ST.white, 63); W.box(F, 1.95, 2.12, h + 0.9, h + 1.8, 1.1, 2.1, ST.dark, 61); const J = 42; for (const o of [-0.6, 0.55]) beam(F, -12, J, h + 1, h + 1.1, o, o + 0.08); beam(F, -3, J, h + 2.2, h + 2.3, -0.04, 0.04); for (let u = -3, k = 0; u < J - 1; u += 2.2, k++) { diag(W, F, u, h + 1.05, u + 1.1, h + 2.25, -0.3, Y); diag(W, F, u + 2.2, h + 1.05, u + 1.1, h + 2.25, 0.3, Y); }
  beam(F, -0.1, 0.1, h + 1, h + 8, -0.1, 0.1); diag(W, F, 0, h + 8, J * 0.7, h + 2.3, 0, ST.steel, 0.03); diag(W, F, -11, h + 1.1, 0, h + 8, 0, ST.steel, 0.03); W.box(F, -12, -9, h - 0.8, h + 1, -0.9, 0.9, ST.concrete, 63); const t = J * (0.35 + 0.4 * seed); W.box(F, t - 0.8, t + 0.8, h + 0.7, h + 1, -0.7, 0.7, ST.dark, 63); W.box(F, t - 0.02, t + 0.02, h * 0.45, h + 0.7, -0.02, 0.02, ST.dark, 15); W.box(F, t - 0.2, t + 0.2, h * 0.45 - 0.7, h * 0.45, -0.2, 0.2, Y, 63);
  for (const [u, yy] of [[J - 0.2, h + 2.4], [0, h + 8]]) { const px = F.ox + F.tx * u, pz = F.oz + F.tz * u; W.cyl(px, pz, 0.25, 0.2, y + yy, y + yy + 0.45, { ...ST.beacon, ph: seed }, 6); }
}
function diag(W, F, u0, y0, u1, y1, o, st, t = 0.04) { if (u1 < u0) { [u0, u1] = [u1, u0]; [y0, y1] = [y1, y0]; } const P = (u, y, d) => [F.ox + F.tx * u + F.nx * (o + d), y + F.y, F.oz + F.tz * u + F.nz * (o + d)], L = Math.hypot(u1 - u0, y1 - y0), a = -(y1 - y0) / L * t, b = (u1 - u0) / L * t; for (const s of [1, -1]) W.dquad(s > 0 ? [P(u0 - a, y0 - b, 0), P(u1 - a, y1 - b, 0), P(u1 + a, y1 + b, 0), P(u0 + a, y0 + b, 0)] : [P(u1 - a, y1 - b, 0), P(u0 - a, y0 - b, 0), P(u0 + a, y0 + b, 0), P(u1 + a, y1 + b, 0)], [F.nx * s, 0, F.nz * s], st); W.dquad([P(u0, y0, t), P(u1, y1, t), P(u1, y1, -t), P(u0, y0, -t)], [0, 1, 0], st); W.dquad([P(u1, y1, t), P(u0, y0, t), P(u0, y0, -t), P(u1, y1, -t)], [0, -1, 0], st); }

/** Stacks of shipping containers. it: {x,z,yaw,n} */
const BOXC = [0x9c3b2c, 0x2b5d8c, 0x3a7a56, 0xc88a2a, 0x8a8f92, 0x7a3550, 0x2f7f86, 0xb0b4b0].map((h) => { const s = sty(h, 0.6, 0.25); s.pat = PAT.corrugated; return s; });
export function containers(W, list, rng) { const DOOR = ST.dark; for (const { x, z, yaw, n } of list) { const F = frame(x, z, Math.sin(yaw), Math.cos(yaw), 0); for (let k = 0; k < n; k++) { const y = 0.12 + k * 2.62, st = BOXC[rng.int(0, BOXC.length - 1)], j = (rng() - 0.5) * 0.08; W.box(F, -6.05 + j, 6.05 + j, y, y + 2.59, -1.22, 1.22, st, k === n - 1 ? 31 : 15); for (const u of [6.06]) for (const o of [-0.8, -0.4, 0.4, 0.8]) W.box(F, u + j, u + j + 0.04, y + 0.2, y + 2.4, o - 0.025, o + 0.025, DOOR, 8); } } }
export const KINDS = { tower, walkup, office, hotel, mall, shop, school, villa, townhouse, warehouse, canopy, construction };
