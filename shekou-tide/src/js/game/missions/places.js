// Named places. Order of trust: ctx.landmarks.places → MAP.pois → fixed fallback coordinates; then snapped to where a car or a person can really be.
import { wrapPi } from '../../core/util.js';
const FALLBACK = {                                                              // name: [x, z, yaw, poi id/name, aliases in landmarks.places]
  ferry: [-352, 716, 2.6, /^cruise$/, ['cruise_door', 'cruise', 'terminal', 'ferry_landing']],
  bingji: [-205, -585, 1.6, /炳记/, ['bingji']],
  depot: [-424, -100, 0.8, /metro_shekougang/, ['taxi', 'taxiDepot', 'taxi_depot', 'depot']],
  hotel: [-37, -385, 0.4, /none/, ['hotel', 'valet', 'hotel_forecourt', 'hotelForecourt', 'hotel_main']],
  respray: [-431, 300, 0, /respray/, ['respray']],
  garage: [-250, -640, 0, /barstreet/, ['garage']],
  yacht: [37, -90, 1, /^yacht$/, ['yacht', 'yacht_club', 'yachtClub']],
  dock: [63, -28, 0.35, /none/, ['boat_slip', 'boatSlip']],
  lookout: [-207, -259, 3.1, /^lookout$/, ['lookout']],
  ship: [79, -884, 0, /^minghua$/, ['ship', 'fountain_view', 'minghua']],
  deck: [79, -870, 0, /^minghua$/, ['deck', 'minghua_deck', 'ship_deck']],
  gangway: [50, -805, 0, /^chuanwei$/, ['gangway', 'minghua', 'ship_gangway']],
  dig: [110, -770, 0, /none/, ['dig']],
  fountain: [124, -797, 0, /^fountain$/, ['fountain', 'lagoon']],
  arts: [166, -548, 0, /^arts$/, ['arts', 'arts_centre']],
  mall: [-186, 447, 0, /^mall_coast$/, ['mall', 'mall_coast', 'coastMall']],
  breakwater: [440, -60, 0, /none/, ['breakwater_tip', 'lighthouse', 'breakwater']],
  cruisepier: [-109, 909, 0, /^pier3$/, ['cruisePier', 'pier', 'cruise_pier']],
  sculpture: [150, -610, 0, /none/, ['sculpture', 'wave']],
  towers: [-44, -643, 0, /none/, ['towers', 'twin_towers']],
  roadworks: [-371, -416, 0, /none/, ['roadworks']],
  grid: [-431, 330, 0, /^metro_taiziwan$/, []],
  jog: [-34, 126, -1.0, /none/, []],
  park: [-39, 125, 0, /^park_taiziwan$/, []],
  seapark: [252, -541, 0, /^park_haibin$/, []],
  plaza: [-46, -936, 0, /^haishangshijie$/, ['plaza']],
  dronepad: [14, -768, 0, /none/, ['dronepad']],
  depot2: [-450, 40, 0, /none/, []],
  bikepark: [296, -495, 4, /none/, ['bikepark']], bikeyard: [-431, 338, 0, /^metro_taiziwan$/, ['bikeyard']],   // shared bikes: start of the seafront ride, the messy pile
  culture: [-283, 202, 0, /^culture$/, []],
  square: [-553, 56, 0, /^metro_square$/, []],
  villas: [-590, -528, 0, /^villas$/, []], school: [-624, -444, 0, /^school$/, []], bars: [-260, -631, 0, /^barstreet$/, []],
};
export function createPlaces(ctx) {
  const q = ctx.mapq, cache = new Map(); let seen = null;
  // 微波山's switchback is terrain, not part of the street graph, so routes to the top are stitched on by hand
  const hill = ctx.MAP?.hill?.road?.length > 4 ? ctx.MAP.hill.road : null, onHill = (p) => { if (!hill) return -1; let b = -1, bd = 14; for (let i = 0; i < hill.length; i++) { const d = Math.hypot(hill[i][0] - p.x, hill[i][1] - p.z); if (d < bd) { bd = d; b = i; } } const k = ctx.MAP.hill.lookout; if (b < 0 && k && Math.hypot(k[0] - p.x, k[1] - p.z) < 34) b = hill.length - 1; return b; };
  const high = (p, i) => i >= 0 && (p.y !== undefined ? p.y > hill[i][2] - 7 && (i > 12 || p.y > 1.2) : i > 12 && !q.inTunnel?.(p.x, p.z));          // no height given: only the tunnel is ambiguous
  const raw = (name) => {
    const f = FALLBACK[name], pl = ctx.landmarks?.places || {};
    for (const k of name === 'dock' ? f[4] : [name, ...(f?.[4] || [])])   // the marina's own dock is boxed in by jetties; ours faces open water
      { const p = pl[k]; if (p && Number.isFinite(p.x) && Number.isFinite(p.z)) return { ...p, src: 'landmark' }; }
    if (f) { const p = (ctx.MAP?.pois || []).find((p) => f[3].test(p.id || '') || f[3].test(p.name || '')); if (p) return { x: p.x, z: p.z, yaw: p.yaw, src: 'poi' }; return { x: f[0], z: f[1], yaw: f[2], src: 'fallback' }; }
    return { x: 0, z: 0, yaw: 0, src: 'none' };
  };
  const api = {
    names: Object.keys(FALLBACK),
    at(name) { if (seen !== ctx.landmarks?.places) { cache.clear(); seen = ctx.landmarks?.places; } let p = cache.get(name); if (!p) { p = raw(name); p.yaw ??= 0; if (name === 'lookout') p.y ??= q.heightAt?.(p.x, p.z, 60) ?? 30; p.name = name; cache.set(name, p); } return p; },
    /** a pose in the right-hand lane of the nearest road, heading `toward` {x,z} when given */
    road(p, toward) {
      p = typeof p === 'string' ? api.at(p) : p; const hi = onHill(p); if (high(p, hi)) { const a = hill[Math.max(0, hi - 1)], b = hill[Math.min(hill.length - 1, hi + 1)]; return { x: hill[hi][0], z: hill[hi][1], y: hill[hi][2], yaw: Math.atan2(b[0] - a[0], b[1] - a[1]) }; } const e = q.nearestEdge?.(p.x, p.z); if (!e) return { x: p.x, z: p.z, yaw: p.yaw || 0 };
      let dx = e.dirX ?? 0, dz = e.dirZ ?? 1, dir = 1; const oneway = e.edge && !e.edge.lanesB;
      if (toward && !oneway && dx * (toward.x - e.x) + dz * (toward.z - e.z) < 0) dir = -1;
      const lanes = Math.max(1, (dir > 0 ? e.edge?.lanesF : e.edge?.lanesB) || 1);
      if (q.lanePose && e.edge) { const t = e.t ?? 0.5, len = e.edge.len || 1, s = t <= 1 ? t * len : t; try { const l = q.lanePose(e.edge, dir, lanes - 1, dir > 0 ? s : len - s); if (l && Number.isFinite(l.x) && Math.hypot(l.x - e.x, l.z - e.z) < 25) return { x: l.x, z: l.z, yaw: l.yaw }; } catch { /* fall through */ } }
      dx *= dir; dz *= dir; const off = Math.min(3, (e.edge?.width || 8) / 4); return { x: e.x - dz * off, z: e.z + dx * off, yaw: Math.atan2(dx, dz) };
    },
    /** a spot somebody can stand on, near p */
    walk(p, r = 14, rng = ctx.rand) {
      p = typeof p === 'string' ? api.at(p) : p; let s = null, spare = null; const C = ctx.colliders, solid = (o) => !o.breakable && o.tag !== 'player', road = C?.ray ? api.road(p) : null;
      for (let i = 0; i < 9 && !s; i++) {                                     // free to stand on, and nothing solid between it and the road
        let c = null; try { c = q.randomSidewalkPoint?.(rng, p.x, p.z, r); } catch { /* none */ } if (Array.isArray(c)) c = { x: c[0], z: c[1] }; if (!c || !Number.isFinite(c.x)) continue;
        if (!C?.circle || !road) { s = c; break; } if (C.circle(c.x, c.z, 0.55, 0.3, []).some((h) => solid(h.obj))) continue; spare ||= c; if (!C.ray(road.x, road.z, c.x, c.z, 0.8, 0.8, solid)) s = c;
      }
      s ||= spare;
      return s && Number.isFinite(s.x) ? { x: s.x, z: s.z, yaw: Math.atan2(p.x - s.x, p.z - s.z) } : { x: p.x, z: p.z, yaw: p.yaw || 0 };
    },
    route(a, b) {
      const ha = onHill(a), hb = onHill(b), A = high(a, ha), B = high(b, hb), pt = (h) => [h[0], h[1], h[2]]; if (hill && (A || B)) { if (A && B) { const s = hill.slice(Math.min(ha, hb), Math.max(ha, hb) + 1).map(pt); if (ha > hb) s.reverse(); return s.length > 1 ? s : [[a.x, a.z], [b.x, b.z]]; } const foot = { x: hill[0][0], z: hill[0][1], y: 0 }; if (B) return [...api.route(a, foot), ...hill.slice(1, hb + 1).map(pt)]; return [...hill.slice(1, ha + 1).map(pt).reverse(), ...api.route(foot, b)]; }
      let r = null; try { r = q.route?.(a.x, a.z, b.x, b.z); } catch { /* none */ } return r && r.length > 1 ? r.map((p) => Array.isArray(p) ? [p[0], p[1]] : [p.x, p.z]) : [[a.x, a.z], [b.x, b.z]]; },
    /** a way there without a single left turn, for passengers with principles; null when the streets do not allow it */
    rightOnly(a, b, yaw) {
      const E = ctx.MAP?.edges, A = q.nearestEdge?.(a.x, a.z), B = q.nearestEdge?.(b.x, b.z); if (!E || !A?.edge || !B?.edge) return null; const pts = (e, d) => d > 0 ? e.pts : [...e.pts].reverse(), len = (e) => q.edgeLength?.(e) ?? e.len;
      const ang = (P, end) => { let L = 0; if (end) { let i = P.length - 1; const p = P[i]; while (i > 0 && L < 9) { L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); i--; } return Math.atan2(p[0] - P[i][0], p[1] - P[i][1]); } let i = 0; const p = P[0]; while (i < P.length - 1 && L < 9) { L += Math.hypot(P[i][0] - P[i + 1][0], P[i][1] - P[i + 1][1]); i++; } return Math.atan2(P[i][0] - p[0], P[i][1] - p[1]); };
      const at = (e, d) => e.id + (d > 0 ? '+' : '-'), dist = new Map(), from = new Map(), open = []; for (const d of [1, -1]) { if (!(d > 0 ? A.edge.lanesF : A.edge.lanesB)) continue; const h = Math.atan2(A.dirX * d, A.dirZ * d); if (yaw !== undefined && Math.abs(wrapPi(h - yaw)) > 1.7) continue; const c = d > 0 ? len(A.edge) - A.t : A.t; dist.set(at(A.edge, d), c); open.push([c, A.edge, d]); }
      const same = A.edge === B.edge && open.find((o) => (B.t - A.t) * o[2] > 0); let goal = same || null; const shut = new Set();
      while (!goal && open.length) { open.sort((x, y) => y[0] - x[0]); const [c, e, d] = open.pop(), k = at(e, d); if (shut.has(k)) continue; shut.add(k); if (e === B.edge && from.has(k)) { goal = [c, e, d]; break; } const h = ang(pts(e, d), true); for (const n of E) { for (const nd of [1, -1]) { if ((nd > 0 ? n.a : n.b) !== (d > 0 ? e.b : e.a) || !(nd > 0 ? n.lanesF : n.lanesB)) continue; const t = wrapPi(ang(pts(n, nd), false) - h); if (t > 0.42 || Math.abs(t) > 2.6) continue; const nk = at(n, nd), nc = c + len(n) + 6; if (nc < (dist.get(nk) ?? 1e9)) { dist.set(nk, nc); from.set(nk, [e, d]); open.push([nc, n, nd]); } } } }
      if (!goal) return null; const legs = []; if (same) legs.push([A.edge, goal[2]]); else for (let s = [goal[1], goal[2]]; s; s = from.get(at(...s))) legs.unshift(s); const out = [[A.x, A.z]], cut = (e, d, s0, s1) => { const P = pts(e, d); let L = 0; for (const [i, p] of P.entries()) { if (i) L += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); if (L > s0 && L < s1) out.push([p[0], p[1]]); } };
      legs.forEach(([e, d], i) => { const L = len(e); cut(e, d, i ? -1 : d > 0 ? A.t : L - A.t, i < legs.length - 1 ? L + 1 : d > 0 ? B.t : L - B.t); }); out.push([B.x, B.z]); return out;
    },
    routeVia(list) { const out = []; for (let i = 1; i < list.length; i++) { const r = api.route(list[i - 1], list[i]); out.push(...(i > 1 ? r.slice(1) : r)); } return out; },
    len(pts) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; },
    along(pts, s) { for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i], L = Math.hypot(bx - ax, bz - az); if (s <= L || i === pts.length - 1) { const t = L ? Math.min(1, Math.max(0, s / L)) : 0; const ay = pts[i - 1][2], by = pts[i][2], o = { x: ax + (bx - ax) * t, z: az + (bz - az) * t, yaw: Math.atan2(bx - ax, bz - az) }; if (by > 1) o.y = (ay || 0) + (by - (ay || 0)) * t; return o; } s -= L; } return { x: pts[0][0], z: pts[0][1], yaw: 0 }; },
    /** race gates every `step` metres along a route, never two in the same spot */
    gates(pts, step = 90, first = step) { const L = api.len(pts), out = []; for (let s = first; s < L - step * 0.4; s += step) out.push(api.along(pts, s)); const e = api.along(pts, L); out.push(e); return out; },
    /** follow the open water: nudges a point away from land until it floats */
    sea(x, z, clear = 9) { if (!q.coastDist) return { x, z }; for (let r = 0; r < 260; r += 10) for (let a = 0; a < (r ? 12 : 1); a++) { const X = x + Math.cos(a * Math.PI / 6) * r, Z = z + Math.sin(a * Math.PI / 6) * r; if (!q.isLand(X, Z) && q.coastDist(X, Z) < -clear) return { x: X, z: Z }; } return { x, z }; },
    /** on the upper half of the hill road (not in the tunnel below it) */
    atTop: (p) => { const h = onHill(p); return h > (hill ? hill.length * 0.8 : 0) && high(p, h); },
    turn: (a, b) => wrapPi(b - a),
  };
  return api;
}
