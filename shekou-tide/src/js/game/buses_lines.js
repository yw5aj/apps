// Bus network: the four lines, their loops over the real lane graph, and the timetable maths. Pure data + functions, no scene, testable in node.
//   net = createNetwork(MAP, graph, furniture?) → { stops, lines, stopById }
//   line = { no, name, color, type, stops:[stop..], entries:[{link, s0, len, t0, dt}], len, time, stopAt:[{stop, s, t}] }
//   s = metres along the loop, t = seconds along the loop as the timetable sees it (driving + lights + dwell).
import { segAt } from '../actors/traffic_graph.js';

/** Bus centre sits this far behind the middle of the shelter, so the front door opens at its head and the back door inside it. */
export const STOP_BACK = 1.5, DWELL = 12;
const RAW = [
  { no: '潮1', name: '蛇口环线', type: 'bus', color: 0x17949e, css: '#17949e', n: 3, hours: '06:00–23:30', dir: ['海上世界', '南海大道'], stops: ['海上世界南', '海昌街口', '工业三路东', '兴华路口', '南海大道中', '育才学校东', '育才学校南', '蛇口港地铁站', '南海湾酒店', '滨海艺术中心'] },
  { no: '湾2', name: '太子湾—海上世界', type: 'bus', color: 0xe0762a, css: '#e0762a', n: 3, hours: '06:00–23:00', dir: ['太子湾', '海上世界'], stops: ['太子湾地铁站', '居海路口', '望海大厦', '南海湾酒店', '滨海艺术中心', '海上世界南', '工业三路东', '酒吧街', '太子路南', '望海大厦#1', '汇海花园', '海岸购物中心'] },
  { no: '海3', name: '望海路海景线', type: 'busdd', color: 0xe5573d, css: '#e5573d', n: 3, hours: '08:00–24:00', dir: ['邮轮中心', '海上世界'], stops: ['邮轮中心', '海运路东', '海岸购物中心东', '汇海花园#1', '望海路中', '居海路口', '南海湾酒店', '滨海艺术中心', '海上世界南', '海昌街口', '海上世界', '滨海艺术中心#1', '望海大厦#1', '汇海花园', '海岸购物中心'] },
  { no: '港4', name: '邮轮中心接驳', type: 'bus', color: 0x2c62ae, css: '#2c62ae', n: 2, hours: '06:30–23:30', dir: ['邮轮中心', '蛇口港地铁站'], stops: ['邮轮中心', '邮轮大道南', '邮轮大道中', '太子湾地铁站', '汇海花园#1', '蛇口港地铁站', '望海大厦#1', '居海路南', '海岸购物中心'] },
];

/** Which kerb lane a stop belongs to: the pavement must be on the right of the direction of travel. */
export function kerbOf(graph, x, z, reach = 7) {
  let best = null; const P = {};
  for (const l of graph.links) {
    if (l.rank < 1 || l.tunnel || l.edge.hill) continue; const g = l.segs[l.lanes - 1];
    for (let u = 4; u < g.len - 4; u += 1.5) { segAt(g, u, P); const dx = x - P.x, dz = z - P.z, along = Math.abs(dx * P.fx + dz * P.fz), right = dx * -P.fz + dz * P.fx - g.kerb; if (along > 1.2 || right < -0.3 || right > reach) continue; if (!best || right < best.right) best = { link: l, s: u + (dx * P.fx + dz * P.fz), right }; }
  }
  return best;
}

/** Cheapest chain of links from one link to another (both included). Cost is seconds, with a dislike of alleys and U-turns. */
export function routeLinks(graph, from, to, force = false) {
  if (from === to && !force) return [from]; const cost = new Map([[from, 0]]), prev = new Map(), open = new Set([from]), done = new Set(); let first = true;
  while (open.size) {
    let a = null, best = 1e9; for (const l of open) { const c = cost.get(l); if (c < best) { best = c; a = l; } } open.delete(a); if (a === to && !first) break; if (!first || a !== from) done.add(a); first = false;
    const seen = new Set(); for (const g of a.segs) for (const k of g.next) {
      const b = k.to.link; if (seen.has(b) || (done.has(b) && !(b === to && b === from))) continue; if (b.edge.hill) continue; seen.add(b);
      const c = best + b.len / b.speed * (b.rank < 2 ? 1.7 : 1) + (k.turn === 'u' ? 90 : k.turn === 'left' ? 5 : 1.5) + (k.node.signal ? 7 : 0); if (b === from && b === to ? !prev.has(b) || c < cost.get('home') : c < (cost.get(b) ?? 1e9)) { if (b === from) cost.set('home', c); else cost.set(b, c); prev.set(b, a); open.add(b); }
    }
  }
  if (!prev.has(to)) return null; const out = [to]; let q = prev.get(to), guard = 0; while (q !== from && guard++ < 400) { out.unshift(q); q = prev.get(q); } out.unshift(from); return out;
}
/** The turn that leads from this lane to that link, if there is one (kerb-most target lane first). */
export const turnTo = (seg, link) => { let b = null; for (const k of seg.next) if (k.to.link === link && (!b || k.lane > b.lane)) b = k; return b; };
/** Nearest lane of seg.link that has a turn to `link`; null when none has. */
export function laneFor(seg, link) { let b = null; for (const g of seg.link.segs) if (turnTo(g, link) && (b === null || Math.abs(g.lane - seg.lane) < Math.abs(b - seg.lane))) b = g.lane; return b; }

export function createNetwork(MAP, graph, furniture = null) {
  const stops = [], count = {}, byKey = {};
  for (const st of MAP.stops) {
    const n = count[st.name] = (count[st.name] ?? -1) + 1; let x = st.x, z = st.z, yaw = null, item = null, name = st.name === '新时代广场' ? '太子路中' : st.name;
    if (furniture) { let bd = 40; for (const it of furniture) { const d = Math.hypot(it.x - st.x, it.z - st.z); if (d < bd && it.data?.name === name) { bd = d; item = it; } } if (item) { x = item.x; z = item.z; yaw = item.yaw; } }
    const k = kerbOf(graph, x, z); if (!k) continue; const g = k.link.segs[k.link.lanes - 1], p = segAt(g, k.s, {});
    const s = { id: stops.length, key: n ? `${name}#${n}` : name, name, x, z, yaw: yaw ?? Math.atan2(p.fz, -p.fx), item, link: k.link, s: Math.min(g.len - 9, Math.max(9, k.s - STOP_BACK)), fx: p.fx, fz: p.fz, kerb: g.kerb, lines: [] }; stops.push(s); byKey[s.key] = s;
  }
  const lines = []; for (const def of RAW) { const l = buildLine(graph, { ...def, id: lines.length, stops: def.stops.map((k) => { const s = byKey[k]; if (!s) console.warn('[buses] no kerb for stop', def.no, k); return s; }).filter(Boolean) }); if (l) { lines.push(l); for (const s of new Set(l.stops)) s.lines.push(l); } }
  return { stops, lines, byKey };
}

function buildLine(graph, L) {
  const n = L.stops.length, chain = []; for (let i = 0; i < n; i++) { const a = L.stops[i], b = L.stops[(i + 1) % n], same = a.link === b.link, r = routeLinks(graph, a.link, b.link, same && b.s <= a.s); if (!r) { console.warn('[buses] no way from', a.key, 'to', b.key); return null; } if (i === 0) chain.push({ link: a.link, stop: 0 }); for (let j = 1; j < r.length; j++) chain.push({ link: r[j] }); chain[chain.length - 1].stop = (i + 1) % n; }
  chain.pop();                                                                    // back at the first link: the loop closes
  // metres and seconds along the loop. A turn belongs to the link before it.
  L.entries = []; let s0 = 0, t0 = 0; for (let i = 0; i < chain.length; i++) {
    const { link } = chain[i], nx = chain[(i + 1) % chain.length].link, g = link.segs[laneFor(link.segs[link.lanes - 1], nx) ?? link.lanes - 1], k = turnTo(g, nx) || g.next[0], v = Math.min(g.speed, g.vmax) * 0.86, len = g.len + (k?.len || 0), lag = !k?.node.isJunction ? 0 : k.node.signal ? 8.5 : k.turn === 'straight' ? 0.4 : 2.2, dt = g.len / v + (k ? k.len / Math.min(k.speed, v) : 0) + lag;
    L.entries.push({ link, i, seg: g, conn: k, s0, len, lane: g.len, t0, dt, v, lag }); s0 += len; t0 += dt;
  }
  L.len = s0; let extra = 0; L.stopAt = L.stops.map((stop, i) => { const e = L.entries.find((q) => q.link === stop.link && (i === 0 || q.s0 + stop.s > (L.last ?? -1))) || L.entries.find((q) => q.link === stop.link), s = e.s0 + stop.s; L.last = s; return { stop, i, s, e: e.i, t: 0 }; }); delete L.last;
  L.stopAt.sort((a, b) => a.s - b.s); L.stops = L.stopAt.map((q, i) => { q.i = i; return q.stop; });
  L.drive = t0; for (const q of L.stopAt) { q.t = driveTime(L, q.s) + extra; extra += DWELL + 5; } L.time = t0 + extra; L.pts = null; return L;
}
export const wrap = (x, m) => ((x % m) + m) % m;
export function entryAt(L, s) { s = wrap(s, L.len); let lo = 0, hi = L.entries.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (L.entries[m].s0 <= s) lo = m; else hi = m - 1; } return L.entries[lo]; }
/** Seconds of driving from the start of the loop to s, without dwell. Waiting at a light sits at the end of the lane. */
function driveTime(L, s) { const e = entryAt(L, s), d = wrap(s, L.len) - e.s0; return e.t0 + d / e.len * (e.dt - e.lag) + (d >= e.lane ? e.lag : 0); }
/** Timetable seconds at loop position s; a bus exactly at a stop has not started its dwell yet. */
export function timeAt(L, s) { s = wrap(s, L.len); let n = 0; for (const q of L.stopAt) if (q.s < s - 0.01) n++; return driveTime(L, s) + n * (DWELL + 5); }
/** Seconds from loop position s (dwell left, if standing at a stop) to stop index i. */
export function secondsTo(L, s, i, left = 0) { const d = timeAt(L, L.stopAt[i].s) - timeAt(L, s); return (d < -0.5 ? d + L.time : Math.max(0, d)) + (d < -0.5 || d > 0.5 ? left : 0); }
/** Inverse of timeAt: where the timetable puts a bus t seconds into the loop. */
export function placeAt(L, t) { t = wrap(t, L.time); let lo = 0, hi = L.len; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (timeAt(L, m) <= t) lo = m; else hi = m; } return lo; }
/** Next stop index strictly ahead of s. */
export function nextStop(L, s) { s = wrap(s, L.len); for (const q of L.stopAt) if (q.s > s + 0.5) return q.i; return 0; }
/** Lane pose at loop position s. */
export function poseAt(L, s, out = {}) { const e = entryAt(L, s), d = wrap(s, L.len) - e.s0; if (d <= e.lane || !e.conn) segAt(e.seg, Math.min(d, e.lane), out); else segAt(e.conn, d - e.lane, out); out.e = e; out.d = d; out.onLane = d <= e.lane; return out; }
/** 「还有 2 分钟」 */
export function etaText(sec) { return sec === null ? '末班车已过' : sec < 14 ? '进站中' : sec < 50 ? '即将到站' : `还有 ${Math.max(1, Math.round(sec / 60))} 分钟`; }
/** Loop polyline for maps and the strip above the doors. */
export function loopPoints(L, step = 12) { if (L.pts) return L.pts; const out = [], p = {}; for (let s = 0; s < L.len; s += step) { poseAt(L, s, p); out.push([p.x, p.z]); } return L.pts = out; }
