// DRONES · what the air is made of: solid things, floors and roofs under a point, obstacles only a flyer can touch (bridge decks, masts), and the
// places of the invented operator 「小潮飞送」: six launch pads, ten pickup kiosks and the corridors between them.
import { createColliders } from '../core/colliders.js';
import { clamp } from '../core/util.js';

export const PADS = [
  { id: 'plaza', name: '海上世界起降坪', x: 150, z: -800, note: '喷泉边上，风里有水汽' },
  { id: 'haibin', name: '滨海公园起降坪', x: 236, z: -566, note: '草坡和海，最适合练手' },
  { id: 'podium', name: '裙楼屋顶站', x: -66, z: -697, roof: true, note: '抬头就是双塔' },
  { id: 'port', name: '潮湾天地屋顶站', x: -372, z: -70, roof: true, note: '看得见码头吊机' },
  { id: 'park', name: '太子湾公园起降坪', x: -30, z: 122, note: '海风直接吹过来' },
  { id: 'hotel', name: '星海湾楼顶站', x: -302, z: 590, roof: true, note: '全城最高的一站' },
];
export const KIOSKS = [
  { id: 'ring', name: '环船广场', x: 172, z: -905 }, { id: 'bars', name: '酒吧街口', x: -262, z: -652 }, { id: 'metro', name: '海上世界地铁口', x: -100, z: -962 }, { id: 'arts', name: '滨海艺术中心', x: 178, z: -600 }, { id: 'tower', name: '双塔楼下', x: -96, z: -590 },
  { id: 'station', name: '蛇口港地铁口', x: -262, z: -92 }, { id: 'yacht', name: '游艇会门口', x: 40, z: -196 }, { id: 'culture', name: '海角文化馆', x: -205, z: 172 }, { id: 'mall', name: '海岸购物中心', x: -196, z: 432 }, { id: 'cruise', name: '邮轮中心', x: -318, z: 690 },
];
export const PAD_H = 0.42, KIOSK_H = 2.62;                                       // landing surfaces above the ground the thing stands on
const DECK = 1.75;                                                              // pads on roofs stand on legs over the pipes and tanks

export function createAirspace(ctx) {
  const C = ctx.colliders, air = createColliders(), out = [], out2 = [], hits = [], pool = Array.from({ length: 16 }, () => ({ nx: 0, ny: 0, nz: 0, depth: 0, obj: null, v: null })), near = []; let nh = 0;
  const sea = ctx.MAP?.seaY ?? -1.6;
  buildOverhead(ctx, air);

  const light = (o) => o.breakable && (o.mass ?? 50) < 60;                      // cones, stools, parasols: the wash blows past them
  const push = (nx, ny, nz, depth, obj, v = null) => { if (nh >= pool.length) return; const c = pool[nh]; hits[nh++] = c; c.nx = nx; c.ny = ny; c.nz = nz; c.depth = depth; c.obj = obj; c.v = v; };
  function solidList(list, y, half) {
    for (const c of list) { const o = c.obj; if (light(o)) continue; const up = o.y0 + o.h - (y - half), down = y + half - o.y0; if (up < 0.55) continue; if (down < 0.7 && down < c.depth + 0.4) push(0, -1, 0, down, o); else push(c.nx, 0, c.nz, Math.min(c.depth, 0.8), o); }
  }
  /** Cars, buses and boats near the flyer; refreshed once per frame. */
  function begin(x, z) { near.length = 0; for (const v of ctx.vehicles?.list || []) { const dx = v.pos.x - x, dz = v.pos.z - z; if (dx * dx + dz * dz < 900 && !v.removed) near.push(v); } }
  const api = {
    air, near, begin, wind: { x: 0, z: 0, v: 0 },
    contacts(x, y, z, r, small) {
      const half = small ? 0.2 : 0.26; nh = 0; C.circle(x, z, r, y - half, out, half * 2); solidList(out, y, half); air.circle(x, z, r, y - half, out, half * 2); solidList(out, y, half);
      for (const v of near) { const top = v.pos.y + v.h; if (y - half > top - 0.4 || y + half < v.pos.y) continue; const s = Math.sin(v.yaw), c = Math.cos(v.yaw), dx = x - v.pos.x, dz = z - v.pos.z, lx = dx * c - dz * s, lz = dx * s + dz * c, ex = v.halfW + r - Math.abs(lx), ez = v.halfL + r - Math.abs(lz); if (ex <= 0 || ez <= 0) continue; if (ex < ez) { const q = Math.sign(lx) || 1; push(q * c, 0, -q * s, Math.min(ex, 0.8), v, v); } else { const q = Math.sign(lz) || 1; push(q * s, 0, q * c, Math.min(ez, 0.8), v, v); } }
      hits.length = nh; return hits;
    },
    /** Highest thing to stand on under (x, z) that is not above y. */
    floor(x, y, z, o) {
      let h = ctx.ground?.standHeight ? ctx.ground.standHeight(x, z, y - 0.2) : ctx.mapq?.heightAt?.(x, z, y) ?? 0; o.vx = o.vz = 0; o.ref = null; if (!Number.isFinite(h)) h = -9; const wet = ctx.ground?.waterDist ? ctx.ground.waterDist(x, z) < 0 : !(ctx.mapq?.isLand?.(x, z) ?? true);
      if (h < 0.05 && (wet || ctx.mapq?.waterAt?.(x, z))) { const w = ctx.water?.heightAt?.(x, z, ctx.clock?.t || 0) ?? sea; if (h < w + 0.4) { h = Math.max(w, -9); o.ref = 'water'; } }
      C.circle(x, z, 0.3, -6, out, y + 6.15); for (const c of out) { const q = c.obj, t = q.y0 + q.h; if (t > h && t <= y + 0.15 && !light(q) && !(q.type === 1 && q.r < 0.5)) { h = t; o.ref = q; } }
      air.circle(x, z, 0.3, -6, out, y + 6.15); for (const c of out) { const q = c.obj, t = q.y0 + q.h; if (t > h && t <= y + 0.15) { h = t; o.ref = q; } }
      for (const v of near) { const t = v.pos.y + v.h; if (t <= h || t > y + 0.15) continue; const s = Math.sin(v.yaw), c = Math.cos(v.yaw), dx = x - v.pos.x, dz = z - v.pos.z; if (Math.abs(dx * c - dz * s) < v.halfW + 0.1 && Math.abs(dx * s + dz * c) < v.halfL + 0.1) { h = t; o.ref = v; o.vx = v.vel.x; o.vz = v.vel.z; } }
      o.y = h; return o;
    },
    /** Distance to the nearest solid thing at this height within r, and what it is. */
    clearance(x, y, z, r = 3) { let best = r, ref = null; for (const K of [C, air]) { K.circle(x, z, r, y - 0.3, out2, 0.6); for (const c of out2) { if (c.obj.breakable && !(c.obj.h > 3)) continue; const d = r - c.depth; if (d < best) { best = d; ref = c.obj; } } } for (const v of near) { if (y > v.pos.y + v.h + 0.8) continue; const s = Math.sin(v.yaw), c = Math.cos(v.yaw), dx = x - v.pos.x, dz = z - v.pos.z, d = Math.hypot(Math.max(0, Math.abs(dx * c - dz * s) - v.halfW), Math.max(0, Math.abs(dx * s + dz * c) - v.halfL)); if (d < best) { best = d; ref = v; } } R.d = best; R.ref = ref; return R; },
    /** Something overhead within reach: a bridge deck, a canopy. */
    under(x, y, z, reach = 6) { air.circle(x, z, 0.4, y + 0.4, out2, reach); for (const c of out2) if (c.obj.y0 > y + 0.3) return c.obj; return null; },
    /** Top of everything solid round a point (for planning corridors). */
    top(x, z, r = 4) { let h = Math.max(0, ctx.mapq?.heightAt?.(x, z, 200) || 0); for (const K of [C, air]) { K.circle(x, z, r, -4, out2, 400); for (const c of out2) if (!c.obj.breakable || c.obj.h > 6) h = Math.max(h, c.obj.y0 + c.obj.h); } return h; },
  }; const R = { d: 0, ref: null };
  return api;
}

/** Obstacles nobody on the ground can reach, so nobody else has made colliders for them. */
function buildOverhead(ctx, air) {
  const deck = (p, y0, h) => { for (let i = 1; i < p.pts.length; i++) { const [ax, az] = p.pts[i - 1], [bx, bz] = p.pts[i], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz); if (L > 0.1) air.addBox((ax + bx) / 2, (az + bz) / 2, p.width / 2 + 0.2, L / 2 + 0.1, Math.atan2(dx, dz), { y0, h, tag: 'skybridge', ref: p }); } };
  for (const p of ctx.MAP?.paths || []) { if (p.kind !== 'bridge') continue; if (p.id === 28) deck(p, 4.3, 1.5); else if (p.id === 29) { let L = 0; const s = p.pts.map((q, i) => (i ? L += Math.hypot(q[0] - p.pts[i - 1][0], q[1] - p.pts[i - 1][1]) : 0)); for (let i = 1; i < p.pts.length; i++) { const y = 5.9 * clamp((L - s[i]) / 62); if (y > 2) deck({ ...p, pts: [p.pts[i - 1], p.pts[i]] }, y - 0.7, 0.8); } } else if (p.id > 29) deck(p, p.id === 32 ? 5.9 : 6.9, 3.8); }
  const S = ctx.landmarks?.sites?.find((s) => s.name === 'minghua')?.fit; if (S) { const s = Math.sin(S.yaw), c = Math.cos(S.yaw), at = (x, z) => [S.cx + x * c + z * s, S.cz - x * s + z * c], pole = (x, z, r, y0, y1) => air.addCircle(...at(x, z), r, { y0, h: y1 - y0, tag: 'mast' }), bar = (x, z, hx, hz, y0, h) => air.addBox(...at(x, z), hx, hz, S.yaw, { y0, h, tag: 'mast' });
    pole(0, 19.6, 0.34, 14, 26); pole(0, 18, 0.3, 26, 37.5); bar(0, 18.8, 3.4, 0.16, 30.6, 0.4); bar(0, 19.9, 0.9, 0.9, 26.1, 1.4); pole(0, -49, 0.3, 11, 31.5); bar(0, -49.9, 2.2, 0.16, 27.3, 0.4); bar(0, -10.6, 2.5, 4.4, 12, 15.2); bar(0, 54.5, 3.1, 0.2, 15.4, 0.5); }
}

/** Put pads and kiosks where they really fit: open sky, no tree above, off the road, facing the street. */
export function placeSites(ctx, space) {
  const C = ctx.colliders, q = ctx.mapq, G = ctx.ground, clear = ctx.landmarks?.keepClear || [], probe = [], used = [];
  const okAt = (x, z, r, sky, lax) => {
    if (q?.isLand && !q.isLand(x, z) || q?.waterAt?.(x, z)) return false; const sf = q?.surfaceAt?.(x, z); if (sf === 'road' || sf === 'water') return false; if (!lax && sf === 'forest') return false; const rd = G?.roadDist?.(x, z); if (rd !== undefined && rd < r + 0.7) return false;
    for (const k of clear) if ((k.x - x) ** 2 + (k.z - z) ** 2 < (k.r + r) ** 2) return false; for (const u of used) if ((u.x - x) ** 2 + (u.z - z) ** 2 < 400) return false; for (const c of ctx.ground?.crossings || []) if ((c.x - x) ** 2 + (c.z - z) ** 2 < (r + 4) ** 2) return false;
    C.circle(x, z, r, 0.1, probe, 3); if (probe.length) return false; C.circle(x, z, sky, 2, probe, 300); if (probe.some((c) => c.obj.h > 4)) return false; let lo = 1e9, hi = -1e9; for (let i = 0; i < 6; i++) { const h = G?.standHeight?.(x + Math.cos(i) * r, z + Math.sin(i) * r, 60) ?? 0; lo = Math.min(lo, h); hi = Math.max(hi, h); } return hi - lo < 0.25;
  };
  const settle = (x, z, r, sky) => { for (const lax of [false, true]) for (let d = 0; d < 70; d += 1.5) { const n = Math.max(1, Math.round(d * 1.6)); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + d, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; if (okAt(X, Z, r, sky, lax)) return { x: X, z: Z }; } } return { x, z }; };
  const faceRoad = (p) => { const e = q?.nearestEdge?.(p.x, p.z); return e ? Math.atan2(e.x - p.x, e.z - p.z) : 0; };
  const pads = PADS.map((d, i) => { const o = { ...d, index: i, kind: 'pad' }; if (d.roof) { o.y = space.top(d.x, d.z, 1.5) + DECK - PAD_H; o.yaw = 0.4 * i; } else { Object.assign(o, settle(d.x, d.z, 2.9, 11)); o.y = G?.standHeight?.(o.x, o.z, 60) ?? 0; o.yaw = faceRoad(o); } o.top = o.y + PAD_H; used.push(o); return o; });
  const kiosks = KIOSKS.map((d, i) => { const o = { ...d, index: i, kind: 'kiosk', ...settle(d.x, d.z, 1.9, 7.5) }; o.y = G?.standHeight?.(o.x, o.z, 60) ?? 0; o.yaw = faceRoad(o); o.top = o.y + KIOSK_H; used.push(o); return o; });
  for (const p of pads) p.cid = C.addCircle(p.x, p.z, 2.25, { y0: p.y - 2, h: 2 + PAD_H, tag: 'pad' }); const s = 1.12, t = 0.5; for (const k of kiosks) k.cid = C.addBox(k.x, k.z, s, t, k.yaw, { y0: k.y - 1, h: 1 + KIOSK_H - 0.2, tag: 'kiosk' }), k.rid = space.air.addBox(k.x, k.z, 1.3, 1.3, k.yaw, { y0: k.y + KIOSK_H - 0.22, h: 0.22, tag: 'kiosk' });
  return { pads, kiosks, all: [...pads, ...kiosks] };
}

/** Straight up, along a lane well above the roofs, straight down. Bends once when that saves a lot of climbing. */
export function planCorridor(space, a, b, lane = 0) {
  const peak = (ax, az, bx, bz, lim = 1e9) => { const L = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.ceil(L / 9)); let h = 0; for (let i = 0; i <= n; i++) { h = Math.max(h, space.top(ax + (bx - ax) * i / n, az + (bz - az) * i / n, 6)); if (h >= lim) return h; } return h; };   // lim: this way cannot win any more
  const dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1; let best = null; for (const o of [0, 0.16, -0.16, 0.3, -0.3, 0.5, -0.5, 0.8, -0.8]) { const mx = (a.x + b.x) / 2 - dz * o, mz = (a.z + b.z) / 2 + dx * o, lim = best ? best.cost - Math.abs(o) * L * 0.2 : 1e9, h = o ? Math.max(peak(a.x, a.z, mx, mz, lim), peak(mx, mz, b.x, b.z, lim)) : peak(a.x, a.z, b.x, b.z), cost = h + Math.abs(o) * L * 0.2 + (h > 125 ? 1000 : 0); if (!best || cost < best.cost) best = { cost, h, o, mx, mz }; }
  const y = clamp(Math.max(best.h + 9, 34) + lane * 3.5, 30, 165), pts = [[a.x, a.top, a.z], [a.x, y, a.z]]; if (best.o) pts.push([best.mx, y, best.mz]); pts.push([b.x, y, b.z], [b.x, b.top, b.z]); return pts;
}
