// The service itself: every line runs 2–3 buses round its loop, always. Near the player a bus is a real vehicle with a traffic brain; out of
// range it is a point moving on the timetable. Both live on the same loop coordinate, so a countdown at a stop is where the bus really is.
//   b = { line, slot, s (m along the loop), tt (timetable s), v|null, c (brain), k (entry), next (stopAt index), dwell: null|{t, stage, i}, delay }
import { clamp } from '../core/util.js';
import { DWELL, entryAt, laneFor, placeAt, poseAt, routeLinks, secondsTo, timeAt, turnTo, wrap } from './buses_lines.js';

const NEAR = 225, FAR = 262, d2 = (a, b) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2;

export function createService(ctx, net, hooks = {}) {
  const graph = ctx.traffic.graph, buses = [], P = {}, stats = { spawned: 0, retired: 0, stops: 0, missed: 0, detours: 0, lost: 0, held: 0 }; let T = 0, fresh = 2, tick = 0, fx = null, fz = 0;
  for (const L of net.lines) { L.head = L.time / L.n; for (let i = 0; i < L.n; i++) { const tt = wrap(i * L.head + L.id * 37 + 11, L.time), b = { id: buses.length, line: L, slot: i, off: tt, tt, s: placeAt(L, tt), v: null, c: null, k: 0, next: 0, dwell: null, delay: 0, taken: 0, coolT: 0, lostT: 0, still: 0, log: [] }; aim(b); buses.push(b); } }
  const awake = (b) => b.slot === 0 || !(ctx.tod > 0.5 && ctx.tod < 5.5);            // one night bus per line keeps going
  /** Next stop from the timetable position. */
  function aim(b) { const L = b.line; b.next = 0; for (const q of L.stopAt) if (q.t + DWELL + 4.9 > b.tt) { b.next = q.i; return; } }
  const lag = (b) => { const want = wrap(T + b.off, b.line.time), d = wrap(want - b.tt, b.line.time); return d > b.line.time / 2 ? d - b.line.time : d; };   // > 0: late

  // ------------------------------------------------------------------ simulated
  function coast(b, dt) {
    const L = b.line; b.delay = lag(b); b.tt = wrap(b.tt + dt * clamp(1 + b.delay * 0.012, 0.75, 1.3), L.time); b.s = placeAt(L, b.tt); aim(b);
  }
  // ------------------------------------------------------------------ becoming real
  function tryReal(b, f, D) {
    const L = b.line, q = poseAt(L, b.s, P), e = q.e; if (!q.onLane) return false; const st = L.stopAt[b.next], here = st.e === e.i && st.s - e.s0 - q.d < 70 && st.s - e.s0 - q.d > -1, seg = here ? e.link.segs[e.link.lanes - 1] : e.seg, s = q.d * seg.len / e.lane;
    if (seg.len < 22 || s < 7.5 || s > seg.len - 9) return false; graph.segAt(seg, s, P); if (seg.parked?.some((p) => Math.abs(p.s - s) < 9)) return false;
    if (fresh <= 0 && D < 190 && ctx.traffic.visible(P.x, P.z)) return false; if (D < 16 && fresh <= 0) return false; for (const o of ctx.vehicles.list) if (d2(o.pos, P) < (o.halfL + 8.5) ** 2) return false; const pl = ctx.player; if (pl) { const dx = pl.pos.x - P.x, dz = pl.pos.z - P.z; if (Math.abs(dx * -P.fz + dz * P.fx) < 2.2 && Math.abs(dx * P.fx + dz * P.fz) < 9) return false; }
    const near = here && st.s - e.s0 - q.d < 24, lat = near ? seg.kerb - 1.27 - 0.15 : 0, atStop = here && Math.abs(st.s - e.s0 - q.d) < 1.5, sp = atStop ? 0 : Math.min(7, Math.sqrt(2.4 * Math.max(0, seg.len - s - 12)), here ? Math.sqrt(2 * Math.max(0, st.s - e.s0 - q.d)) : 9);
    const v = ctx.vehicles.spawn(L.type, { x: P.x - P.fz * lat, z: P.z + P.fx * lat, y: seg.link.tunnel ? 0.5 : undefined, yaw: Math.atan2(P.fx, P.fz), driver: 'ai', speed: sp, color: L.color }); if (!v) return false;
    v.livery = L.id; v.service = b; v.name = `${L.no}路`; v.dirt = 0.06 + b.slot * 0.03; v.persistent = false; b.v = v; b.k = e.i; b.lost = false; b.dwell = null; b.still = 0; b.c = ctx.traffic.enlist(v, seg, s, planFor(b)); if (b.c) b.c.lat = b.c.cmd = lat; if (!b.c) { ctx.vehicles.remove(v); b.v = null; return false; }
    if (atStop) { const t = clamp(b.tt - st.t, 0, DWELL - 1); b.dwell = { t, stage: 1, st: t, i: b.next, stop: st.stop }; }
    stats.spawned++; hooks.real?.(b); if (b.dwell) hooks.open?.(b, st.stop, true); return true;
  }
  function retire(b, remove = true) { const v = b.v; if (!v) return; hooks.unreal?.(b); if (remove && !v.removed) { const i = ctx.traffic.cars.indexOf(b.c); if (i >= 0) { ctx.traffic.dismiss?.(b.c); } if (!v.removed) ctx.vehicles.remove(v); } v.service = null; b.v = b.c = null; b.dwell = null; stats.retired++; }

  // ------------------------------------------------------------------ what the traffic brain asks a line bus
  function planFor(b) {
    const L = b.line, E = L.entries, at = (i) => E[wrap(i, E.length)];
    const sync = (c) => { const l = c.seg.kind === 'lane' ? c.seg.link : null; if (!l || at(b.k).link === l) return; for (let i = 1; i < 6; i++) if (at(b.k + i).link === l) { b.k = wrap(b.k + i, E.length); b.lost = false; return; } if (!b.lost) stats.detours++; b.lost = true; for (let i = 0; i < E.length; i++) { const e = at(L.stopAt[b.next].e - i); if (e.link === l) { b.k = e.i; b.lost = false; return; } if (e.i === L.stopAt[wrap(b.next - 1, L.stopAt.length)].e) break; } };
    return {
      bus: b,
      next(c) {
        sync(c); const g = c.seg, st = L.stopAt[b.next]; if (!b.lost) { const k = turnTo(g, at(b.k + 1).link); if (k) return k; }
        // wrong lane or off the route: the quickest way back to the next stop
        const goal = b.lost || st.e === b.k ? st.stop.link : at(b.k + 1).link; let best = null, bc = 1e9; for (const k of g.next) { const r = routeLinks(graph, k.to.link, goal); if (!r) continue; let q = k.turn === 'u' ? 60 : 0; for (const l of r) q += l.len / l.speed; if (q < bc) { bc = q; best = k; } } return best;
      },
      lane(c) { const g = c.seg, st = L.stopAt[b.next]; if (!b.lost && st.e === b.k && st.stop.link === g.link) return g.link.lanes - 1; if (b.lost) return null; return laneFor(g, at(b.k + 1).link); },
      stop(c) { const st = L.stopAt[b.next]; if (b.lost || st.e !== b.k || c.seg.link !== st.stop.link) return null; return st.stop.s * c.seg.len / st.stop.link.segs[st.stop.link.lanes - 1].len - c.s; },
      dwell(c, dt) { return serve(b, dt); },
    };
  }
  /** At the kerb. stage 0 settle → 1 doors open → 2 doors closing → gone. */
  function serve(b, dt) {
    const L = b.line, v = b.v; let d = b.dwell; if (!d) { d = b.dwell = { t: 0, stage: 0, st: 0, i: b.next, stop: L.stopAt[b.next].stop }; stats.stops++; b.log.push([T, b.next, lag(b)]); if (b.log.length > 40) b.log.shift(); hooks.arrive?.(b, d.stop); }
    d.t += dt; d.st += dt; if (d.stage === 0 && d.st > 0.5) { d.stage = 1; d.st = 0; hooks.open?.(b, d.stop); }
    else if (d.stage === 1) { const min = clamp(DWELL - 2.5 - lag(b) * 0.3, 7, DWELL + 8); if ((d.t > min && !hooks.busy?.(b, d)) || d.t > 34) { d.stage = 2; d.st = 0; hooks.close?.(b, d.stop); } }
    else if (d.stage === 2 && d.st > 1.5) { b.next = wrap(b.next + 1, L.stopAt.length); b.dwell = null; hooks.leave?.(b, d.stop); return true; } return false;
  }
  // ------------------------------------------------------------------ real buses: where they are on the loop
  function track(b, dt) {
    const v = b.v, c = b.c, L = b.line; if (v.removed || !ctx.traffic.cars.includes(c)) { const taken = v.driver === 'player' || v.borrowed; stats.lost++; if (taken) { hooks.stolen?.(b, v); b.taken = 1; } retire(b, !taken); v.service = null; b.coolT = taken ? 25 : 0.4; return; }
    if (v.driver !== 'ai') return; const e = L.entries[b.k], g = c.seg, was = b.s;
    if (!b.lost) { if (g.kind === 'lane' && g.link === e.link) b.s = e.s0 + clamp(c.s / g.len) * e.lane; else if (g.kind !== 'lane' && c.prev?.link === e.link) b.s = e.s0 + e.lane + clamp(c.s / g.len) * (e.len - e.lane) * 0.999; }
    const st = L.stopAt[b.next]; if (!b.dwell && !b.lost) { const gone = wrap(b.s - st.s, L.len); if (gone > 8 && gone < L.len / 2) { stats.missed++; b.next = wrap(b.next + 1, L.stopAt.length); hooks.missed?.(b, st.stop); } }
    b.tt = b.dwell ? wrap(st.t + Math.min(b.dwell.t, DWELL + 4.8), L.time) : timeAt(L, b.s); b.delay = lag(b); b.still = Math.abs(b.s - was) < 0.02 * dt * 60 && !b.dwell ? b.still + dt : 0;
  }
  function update(dt) {
    T += dt; tick++; const f = ctx.state?.freeCam ? ctx.focus : ctx.player?.pos || ctx.focus; if (fx === null || Math.hypot(f.x - fx, f.z - fz) > 90) fresh = 1.2; fx = f.x; fz = f.z; fresh -= dt;
    for (const b of buses) {
      if (b.v) { track(b, dt); if (!b.v) continue; const D = Math.sqrt(d2(b.v.pos, f)); if (D > FAR && !hooks.keep?.(b) && (D > 330 || !ctx.traffic.visible(b.v.pos.x, b.v.pos.z))) { retire(b); b.s = placeAt(b.line, b.tt); } else { hooks.tick?.(b, dt); if (b.v.driver === 'ai' && b.v.type === 'patrol') retire(b); } continue; }
      if (b.coolT > 0) b.coolT -= dt; if ((tick + b.id) % 6 && fresh <= 0) { b.pend = (b.pend || 0) + dt; continue; } const step = (b.pend || 0) + dt; b.pend = 0; if (!awake(b)) { coast(b, step); continue; }
      poseAt(b.line, b.s, P); const D = Math.sqrt(d2(P, f)); if (D < NEAR && b.coolT <= 0 && ctx.traffic.enabled && tryReal(b, f, D)) continue;
      if (D < 150 && b.coolT <= 0 && P.onLane && ctx.traffic.visible(P.x, P.z)) { stats.held++; if ((b.wait = (b.wait || 0) + step) < 9) continue; } else b.wait = 0; coast(b, step);          // never slide through the picture as nothing
    }
  }
  /** Next buses at a stop, soonest first: [{line, sec, b, i}] (one per line unless all is set). */
  function arrivals(stop, all = false) {
    const out = []; for (const L of stop.lines) { let best = null; for (const q of L.stopAt) { if (q.stop !== stop) continue; for (const b of buses) { if (b.line !== L || b.taken || !awake(b)) continue; let sec; if (b.dwell && b.dwell.i === q.i) sec = b.dwell.stage < 2 ? 0 : L.time; else { sec = secondsTo(L, b.s, q.i, b.dwell ? Math.max(1.5, DWELL + 3 - b.dwell.t) : 0); if (!b.v && b.tt > q.t && b.tt < q.t + DWELL) sec = 0; } const r = { line: L, sec: sec * (L.pace || 1), b, i: q.i, here: sec === 0 }; if (all) out.push(r); else if (!best || r.sec < best.sec) best = r; } } if (best) out.push(best); } return out.sort((a, b) => a.sec - b.sec);
  }
  return { net, buses, stats, update, arrivals, retire, lag, aim, get time() { return T; }, awake,
    /** Bring a simulated bus to `sec` seconds before stop index i (gigs, tests, photo stories). */
    put(b, i, sec = 6) { if (b.v) retire(b); const L = b.line; b.tt = wrap(L.stopAt[i].t - sec, L.time); b.s = placeAt(L, b.tt); b.off = wrap(b.tt - T, L.time); b.coolT = 0; aim(b); fresh = 1.2; poseAt(L, b.s, P); const x = P.x, z = P.z; for (const o of buses) if (o !== b && o.v && Math.hypot(o.v.pos.x - x, o.v.pos.z - z) < 45) { retire(o); o.coolT = 12; } ctx.traffic.clearAround(x, z, 24); return b; }, freshen() { fresh = 0.6; },
    /** Let the clock run without watching (skipping a wait): everybody advances, real buses are put away first. */
    skip(sec) { for (const b of buses) if (b.v && !hooks.keep?.(b)) { retire(b); } for (let left = sec; left > 0; left -= 1) { const h = Math.min(1, left); T += h; for (const b of buses) if (!b.v) { coast(b, h); } } fresh = 1; } };
}
