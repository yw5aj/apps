// Ambient traffic. Every car is a real physics vehicle driven through v.input by a small "brain" that rides the lane graph:
// IDM car following, signals, reserved junction turns, gap acceptance, lane changes, parked-car avoidance, bus stops, taxis, cheeky e-bikes,
// and people who react when you hit or rob them. (vehicles.js runs far cars in a cheap input-driven mode, so the same brain works at any distance.)
//
// Public API
//   density (multiplier), enabled, clearAround(x,z,r), cars (brains), parked, graph
//   h = drive(v, route|null, {speed, mode:'normal'|'race'|'chase'|'flee', loop, stop, water, rubber, boost, skill, arrive, onDone}) → handle
//       h.done, h.failed, h.progress (m), h.remaining, h.setRoute(pts), h.setGoal(x,z,{vx,vz,direct,speed,stop}), h.cancel()
//   stopDriving(v), driverOf(v), release(v) → hand a mission car to ambient traffic, visible(x,z)
// Emits: horn {v}, traffic:stolen {v, occupied, parked}, traffic:react {v, kind}, subtitle {…, bark:true}.
import { clamp, damp, wrapPi, makeRng } from '../core/util.js';
import { engineAccel, dragAccel } from './vehicle_specs.js';
import { createLaneGraph } from './traffic_graph.js';
import { createDriver, hold } from './traffic_driver.js';
import { createAmbientBoats } from './traffic_boats.js';
import { BARKS } from './traffic_barks.js';

const IDM = { // a: accel, b: comfortable braking, T: headway s, s0: standstill gap
  car: { a: 2.3, b: 2.6, T: 1.15, s0: 2.1 }, bus: { a: 1.25, b: 1.9, T: 1.5, s0: 2.6 }, bike: { a: 2.4, b: 3, T: 0.7, s0: 1.1 }, truck: { a: 1.2, b: 2, T: 1.7, s0: 3 },
};
const MIX = {
  day: { sedan: 20, hatch: 12, suv: 14, mpv: 9, van: 6, taxi: 9, taxi_ev: 11, minitruck: 5, truck: 1.6, bus: 4, patrol: 1.3, ebike: 13, scooter: 5, sport: 0.8, roadster: 1.4 },
  night: { sedan: 18, hatch: 10, suv: 14, mpv: 6, van: 3, taxi: 14, taxi_ev: 16, minitruck: 2, truck: 3, bus: 1.6, patrol: 1.6, ebike: 12, scooter: 4, sport: 2.6, roadster: 3 },
};
const PARK = ['sedan', 'sedan', 'hatch', 'hatch', 'suv', 'suv', 'mpv', 'van', 'minitruck', 'sedan', 'roadster', 'taxi_ev', 'hatch', 'suv', 'sport'];
// Busy and quiet corners of the map: [x, z, radius, density, mix multipliers]
const ZONES = [
  [-60, -900, 330, 1.35, { taxi: 2, taxi_ev: 2, sport: 2, roadster: 1.6 }], [-250, -640, 180, 1.25, { ebike: 1.8, taxi: 1.5 }], [-330, 650, 260, 1.05, { taxi: 2.2, taxi_ev: 2, bus: 2 }],
  [-190, 440, 200, 1.2, { mpv: 1.6 }], [-740, 700, 420, 0.7, { truck: 9, minitruck: 3, sport: 0, roadster: 0.2 }], [-600, -520, 220, 0.6, { suv: 1.7, ebike: 0.6, truck: 0 }], [-200, -260, 130, 0.35, { bus: 0, truck: 0 }],
];
/** Traffic volume over the day: two rush hours, a lively evening, a sleepy night. */
export function dayCurve(h) { const g = (c, w) => Math.exp(-(((h - c + 36) % 24 - 12) ** 2) / (2 * w * w)); return clamp(0.26 + 0.62 * g(8.3, 1.5) + 0.42 * g(13, 3) + 0.72 * g(18.2, 1.9) + 0.42 * g(21, 2), 0.24, 1.05); }

const P = { x: 0, z: 0, fx: 0, fz: 1 }, A = { ...P };
const near2 = (p, x, z) => (p.x - x) ** 2 + (p.z - z) ** 2;

export function createTraffic(ctx) {
  const { bus } = ctx, graph = createLaneGraph(ctx.MAP), { segAt, conflictsOf } = graph, rng = (ctx.rng || makeRng)(1 + Math.floor((ctx.rand?.() ?? 0.5) * 1e9));
  const cars = [], byV = new Map(), parked = [], handles = new Map(), obstacles = [], usedSegs = new Set(), pedsOnRoad = [], strays = [], focus = { x: 0, z: 0 };
  let t = 0, spawnT = 0, fillAt = null, nearSegs = [], nearAt = null, pedT = 0, barkT = 0, tick = 0, obsN = 0, justFilled = 0, slots = null;
  const list = () => ctx.vehicles?.list || [], me = () => ctx.player?.vehicle || null, myPos = () => ctx.drones?.flying?.pos || ctx.player?.vehicle?.pos || ctx.player?.pos || ctx.focus;
  const api = { density: 1, enabled: true, graph, cars, parked, handles, stats: { gridlock: 0, spawned: 0, removed: 0 } };

  // ------------------------------------------------------------------ visibility (for spawning and tidying out of sight)
  const solid = (o) => o.tag !== 'prop' && !o.breakable && (o.h ?? 0) > 3;
  function visible(x, z, margin = 0.12) {
    const cam = ctx.camera; let cx, cz, cy = 2, fx = 0, fz = 0, half = 4;
    if (cam?.matrixWorld) { const e = cam.matrixWorld.elements, L = Math.hypot(e[8], e[10]) || 1; cx = e[12]; cy = e[13]; cz = e[14]; fx = -e[8] / L; fz = -e[10] / L; half = Math.atan(Math.tan((cam.fov || 60) * Math.PI / 360) * (cam.aspect || 1.7)) + margin; }
    else { const p = myPos(); cx = p.x; cz = p.z; }
    const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz); if (d < 6) return true; if (d > Math.min(520, ctx.quality?.viewDist || 900)) return false;
    if (half < 3 && Math.acos(clamp((dx * fx + dz * fz) / d, -1, 1)) > half) return false;
    return !ctx.colliders?.ray?.(cx, cz, x, z, cy, 1.4, solid);
  }

  const sigState = (link) => { const n = link.to; if (!n.signal) return 'g'; const f = ctx.props?.signalState; return f ? f(n.id, link.phase) : graph.clockState(link, ctx.clock?.t ?? t); };

  // ------------------------------------------------------------------ brains
  const classOf = (type) => type === 'bus' || type === 'busdd' ? 'bus' : type === 'truck' ? 'truck' : type === 'ebike' || type === 'scooter' ? 'bike' : 'car';
  function pickNext(c) {
    const seg = c.seg; if (seg.kind !== 'lane') return; let best = null, bw = -1; if (c.plan) { const k = c.plan.next(c); if (k) { c.next = k; c.red = false; c.stopDone = false; c.claimT = 0; return; } }   // a line bus knows its way
    for (const k of seg.next) {
      const r = k.link.rank; let w = [0, 0.18, 0.75, 1.1, 1.25][r] || 0.3; if (k.turn === 'u') w *= 0.02; if (k.turn === 'straight') w *= 1.6; if (k.link.edge.hill) w *= 0.3;
      if (c.cls === 'bus' || c.cls === 'truck') w *= r >= 3 ? 1 : r === 2 ? 0.05 : 0.002; if (r < seg.link.rank - 1) w *= 0.5; w *= 0.15 + rng(); if (w > bw) { bw = w; best = k; }
    }
    c.next = best; c.red = c.kind === 'bike' && rng.chance(0.16); c.stopDone = false; c.claimT = 0;
  }
  function release(c) {
    if (c.conn) { const n = c.conn.node, i = n.res.indexOf(c); if (i >= 0) n.res.splice(i, 1); c.conn = null; }
    if (c.claimed) { if (c.claimed.claim === c) c.claimed.claim = null; c.claimed = null; }
  }
  function makeBrain(v, seg, s) {
    const cls = classOf(v.type), c = {
      v, type: v.type, cls, kind: cls === 'bike' ? 'bike' : v.type.startsWith('taxi') ? 'taxi' : cls, idm: IDM[cls], seg, prev: null, s, sp: 0, dist: 0, lat: 0, cmd: 0, next: null, conn: null, claimed: null, claimT: 0,
      hurry: rng.range(0.86, 1.14) * (cls === 'bike' ? 0.72 : 1), temper: rng(), state: 'drive', stT: 0, still: 0, wait: 0, honk: rng.range(0, 3), hornT: 0, lc: rng.range(1, 6), lcDir: 0, pass: null, revT: 0, red: false,
      wob: rng() * 6.28, yieldT: 0, hazard: 0, stopAt: null, pullT: rng.range(8, 50), dwell: 0, jam: 0, stopDone: false, lostT: 0, steer: 0, dtAcc: 0, hits: 0, fleeing: 0, handle: null, npc: null,
    };
    v.ambient = true; c.cmd = baseLat(c); pickNext(c); cars.push(c); byV.set(v, c); return c;
  }
  /** Where in the lane this kind of road user likes to be. Bikes hug the kerb, also through turns. */
  function baseLat(c) { if (c.kind !== 'bike') return 0; const g = c.seg; if (g.kind === 'lane') return g.kerb - 0.75; const a = g.from.kerb - 0.75, b = g.to.kerb - 0.75; return Math.min(1.6, a + (b - a) * clamp(c.s / g.len)); }
  function drop(c, removeV = true) {
    release(c); const i = cars.indexOf(c); if (i >= 0) { cars[i] = cars[cars.length - 1]; cars.pop(); } byV.delete(c.v); if (c.handle) { stopDriving(c.v); c.handle = null; } if (c.npc) { npcGone(c.npc); c.npc = null; } c.v.horn = false;
    if (removeV) { ctx.vehicles?.remove?.(c.v); api.stats.removed++; } else { c.v.indicator = 0; c.v.hasCharacter = false; c.v.input.hold = false; c.v.input.handbrake = false; }
  }

  /** Point on the car's rolling path at arc length s of its current segment (may run into the turn and the lane after it). */
  function pathAt(c, s, out) {
    if (s < 0 && c.prev) return segAt(c.prev, Math.max(0, c.prev.len + s), out); if (s <= c.seg.len) return segAt(c.seg, s, out); s -= c.seg.len;
    const n = c.seg.kind === 'lane' ? c.next : c.seg.to; if (!n) return segAt(c.seg, c.seg.len + s, out); if (s <= n.len || n.kind === 'lane') return segAt(n, Math.min(s, n.len), out); return segAt(n.to, Math.min(s - n.len, n.to.len), out);
  }
  const idm = (c, v, v0, gap, vl) => { const { a, b, T, s0 } = c.idm, free = v0 > 0.1 ? 1 - (v / v0) ** 4 : -1; if (gap > 900) return a * free; const st = s0 + Math.max(0, v * T + v * (v - vl) / (2 * Math.sqrt(a * b))); return a * (free - (st / Math.max(0.3, gap)) ** 2); };

  /** May this car enter its turn now? Reserves the junction if so. */
  function mayEnter(c, dist, sp, sig) {
    const k = c.next, n = k.node; if (c.conn === k) return true; if (!n.isJunction) return true;
    if (sig === 'r') { const cheeky = (c.red && dist < 6 && sp < 5) || (k.turn === 'right' && c.wait > 0.9 && dist < 5); if (!cheeky && !(c.fleeing > 0 && sp > 6)) return false; }
    if (sig === 'y' && dist > sp * sp / 6 + 0.5) return false;
    // never block the box: the lane behind the turn needs room for all of us
    let room = k.to.len; for (const o of k.to.cars) room = Math.min(room, o.s - o.v.halfL + Math.min(8, o.sp * 1.6)); for (const o of n.res) if (o !== c && o.conn?.to === k.to) room -= o.v.halfL * 2 + 2.5;
    if (room < Math.min(c.v.halfL * 2 + 2, k.to.len * 0.9)) return false;
    const conf = conflictsOf(k); if (n.claim && n.claim !== c && n.claim.next && conf.has(n.claim.next)) return false;
    for (const o of n.res) { if (o === c || !o.conn) continue; const q = conf.get(o.conn); if (q && !(o.seg === o.conn && o.s - o.v.halfL > q.otherLast + 0.8)) return false; }
    // give way: oncoming traffic when turning left, the bigger road when there are no lights
    const mine = k.from.link, tClear = (dist + k.len + c.v.halfL * 2) / Math.max(3.5, Math.min(k.speed, sp + 2)), patience = clamp(1 - (c.wait - 5) / 9, 0.15, 1);
    for (const l of n.in) {
      if (l === mine || (n.signal && sigState(l) === 'r')) continue; const prior = n.signal ? (k.turn === 'left' && l.phase === mine.phase) || sig === 'r' : l.rank > mine.rank || (l.rank === mine.rank && k.turn === 'left'); if (!prior) continue;
      for (const s of l.segs) for (const o of s.cars) { if (o === c || !o.next || o.conn || o.sp < 1.5 || !conf.has(o.next) || (n.signal && o.next.turn === 'left' && k.turn === 'left')) continue; if ((s.len - o.s) / Math.max(o.sp, 3) < tClear * 0.85 * patience + 0.4) return false; }
    }
    n.res.push(c); c.conn = k; if (n.claim === c) { n.claim = null; c.claimed = null; } return true;
  }

  const WHO = { taxi: '的士司机', bike: '骑手', bus: '巴士司机' };
  function say(c, kind, force) { if (!force && (barkT > 0 || ctx.missions?.speaking || ctx.state?.mode === 'cutscene')) return; const p = myPos(), L = BARKS[kind]; if (!L || near2(c.v.pos, p.x, p.z) > 900) return; barkT = 9; bus.emit('subtitle', { who: WHO[c.kind] || '司机', text: rng.pick(L), dur: 2.2, bark: true }); }
  const beep = (c, len = 0.35) => { c.v.horn = true; c.hornT = len; bus.emit('horn', { v: c.v, len }); };
  const npcGone = (n) => { try { ctx.peds?.remove?.(n); } catch { /* cosmetic */ } };

  function think(c, dt) {
    const v = c.v, sp = Math.max(0, v.vel.x * Math.sin(v.yaw) + v.vel.z * Math.cos(v.yaw)), inp = v.input, hl = v.halfL, width = v.halfW, fleeing = c.fleeing > 0; c.sp = sp;
    c.dist = Math.sqrt(near2(v.pos, focus.x, focus.z)); c.lc -= dt; c.honk -= dt; if (c.hornT > 0 && (c.hornT -= dt) <= 0) v.horn = false; if (c.yieldT > 0) c.yieldT -= dt;
    // ---- where am I on the path
    for (let k = 0; k < 2; k++) {
      pathAt(c, c.s, P); c.s += (v.pos.x - P.x) * P.fx + (v.pos.z - P.z) * P.fz; if (c.s <= c.seg.len) continue; const n = c.seg.kind === 'lane' ? c.next : c.seg.to; if (!n) continue;
      c.s -= c.seg.len; c.prev = c.seg; c.seg = n; if (n.kind === 'lane') { const k = n.link.segs[n.link.lanes - 1]; if (c.kind === 'bike' && k !== n) { c.cmd += n.off - k.off; c.s *= k.len / n.len; c.seg = k; c.prev = null; release(c); } pickNext(c); } else if (c.conn !== n && n.node.isJunction) { release(c); n.node.res.push(c); c.conn = n; }
    }
    if (c.conn && c.seg.kind === 'lane' && c.prev === c.conn && c.s - hl > 0) release(c);
    pathAt(c, c.s, P); c.lat = (v.pos.x - P.x) * -P.fz + (v.pos.z - P.z) * P.fx; const seg = c.seg, lane = seg.kind === 'lane', link = lane ? seg.link : null, rest = seg.len - c.s;
    if (Math.abs(c.lat - c.cmd) > 3.4 || Math.abs(wrapPi(v.yaw - Math.atan2(P.fx, P.fz))) > 1.25 || c.s < -8) { c.lostT += dt; if (c.lostT > 0.5) return recover(c); } else c.lostT = Math.max(0, c.lostT - dt);

    // ---- desired speed: limit, bends, the turn coming up
    let v0 = Math.min(seg.speed * (fleeing ? 1.7 : c.hurry), seg.vmax * (fleeing ? 1.35 : 1)) * (1 - 0.18 * (ctx.weather?.rain || 0)), stop = 1e9; if (c.yieldT > 0) v0 *= 0.45;
    const nk = lane ? c.next : null; if (nk) { const vt = nk.speed * (fleeing ? 1.3 : 1); v0 = Math.min(v0, Math.sqrt(vt * vt + 3.4 * Math.max(0, rest - 1))); }
    if (c.hazard > 0) { c.hazard -= dt; v.indicator = 2; } else if (nk) v.indicator = rest < 38 && nk.turn === 'left' ? -1 : rest < 38 && nk.turn === 'right' ? 1 : c.lcDir && c.lc > 2.6 ? c.lcDir : 0;

    // ---- junction
    let atLight = false; const line = seg.len - hl - 0.7;                          // stop line for the car's centre
    if (nk && c.s < line + hl + 0.6) {
      const d = line - c.s; if (d < sp * sp / (2 * c.idm.b) + sp * 0.3 + 5) {
        const sig = sigState(link); if (!mayEnter(c, Math.max(0, d), sp, sig)) {
          stop = Math.max(0.05, d + c.idm.s0 * 0.85); atLight = sig !== 'g';
          if (d < 4 && sp < 0.6 && sig !== 'r') { c.claimT += dt; if (c.claimT > 7 && nk.node.isJunction && !nk.node.claim) { nk.node.claim = c; c.claimed = nk.node; } }
        }
      }
    }

    // ---- stops: bus stops, taxis picking somebody up, drivers calming down
    let kerb = false, bay = null; const outer = lane && seg.lane === link.lanes - 1, goal = c.plan && lane ? c.plan.lane(c) : null;
    if (c.plan && lane) { const d = c.plan.stop(c); if (d !== null && d < 60 && d > -7) { const near = outer || d < 12; if (near) { kerb = d < 28; if (d < 45) bay = d; if (d < 45) stop = Math.min(stop, Math.max(0.05, d + c.idm.s0)); if (d < 1.6 && sp < 0.4) { v.indicator = 1; if (c.plan.dwell(c, dt)) { c.lc = 0; } } } } }
    if (outer && c.kind === 'bus' && !c.plan && !c.stopDone) for (const st of link.stops) {
      const d = st.s - c.s; if (d < -4 || d > 45) continue; kerb = d < 26; stop = Math.min(stop, Math.max(0.05, d + c.idm.s0));
      if (d < 1.6 && sp < 0.4) { c.dwell += dt; v.indicator = 1; if (c.dwell > 6 + c.temper * 4) { c.dwell = 0; c.stopDone = true; } } break;
    }
    if (c.kind === 'taxi') {
      c.pullT -= dt; if (c.pullT < 0 && !c.stopAt && outer && !link.tunnel && !link.edge.hill && rest > 60 && seg.kerb > 1.3) c.stopAt = { seg, s: c.s + 32 + rng() * 15, t: 4 + rng() * 5 };
      if (c.stopAt) { if (c.stopAt.seg !== seg) { c.stopAt = null; c.pullT = rng.range(20, 70); } else { const d = c.stopAt.s - c.s; kerb = d < 24; stop = Math.min(stop, Math.max(0.05, d + c.idm.s0)); c.hazard = 0.5; if (d < 1.6 && sp < 0.4 && (c.stopAt.t -= dt) < 0) { c.stopAt = null; c.pullT = rng.range(25, 80); } } }
    }
    if (c.state === 'pull') { kerb = true; c.stT -= dt; v0 = Math.min(v0, c.stT > 5 ? 3.5 : 0.01); c.hazard = 0.5; if (c.stT <= 0) c.state = 'drive'; }

    // ---- where in the lane I would like to be (metres right of its centre)
    let want = baseLat(c); if (c.kind === 'bike') { c.wob += dt; if (c.temper > 0.75) want -= 0.5 + 0.5 * Math.sin(c.wob * 0.7); }
    const med = lane && !link.oneway ? (link.edge.median || 0) / 2 : 0, right = lane ? seg.kerb - width - 0.15 : 1.5, left = lane ? -(seg.off + link.half) + width + 0.2 : -1.5, inner = lane ? (link.oneway ? left : -(seg.off - med) + width + 0.12) : -1.5;
    if (kerb || c.yieldT > 0) want = right - (kerb ? 0 : 0.25);
    let squeeze = 99; const beside = (g, base) => { if (g.parked) for (const p of g.parked) { const d = base + p.s - c.s; if (d < -(p.hl + hl + 1.5) || d > 15 + sp * 2 + p.hl) continue; const lim = p.inner - width; want = Math.min(want, lim - (c.kind === 'bike' ? 0.3 : 0.45)); if (d > 0 && d < p.hl + hl + 3 + sp && c.lat > lim - 0.12) squeeze = Math.min(squeeze, 1.8 + Math.max(0, d - p.hl - hl) * 0.4); } };
    if (lane) beside(seg, 0); else beside(seg.to, seg.len);

    // ---- who is in front
    let acc = idm(c, sp, v0, 1e9, 0), block = null, bgap = 1e9; const look = 14 + sp * 3;
    const take = (gap, vl, o) => { acc = Math.min(acc, idm(c, sp, v0, gap, vl)); if (gap < bgap) { bgap = gap; block = o; } };
    if (squeeze < 99) { acc = Math.min(acc, (squeeze - sp) * 2.5); if (sp < 1 && squeeze < 2.3 && (c.jam += dt) > 0.8) { c.jam = 0; c.revT = 1.5; } } else c.jam = 0;
    if (stop < 900) acc = Math.min(acc, idm(c, sp, v0, stop, 0)); if (bay !== null) { const need = sp * sp / (2 * Math.max(0.3, bay)); if (need > 0.95) acc = Math.min(acc, -need * 1.15); }   // a bus stops on the mark, not after it
    const scan = (s, base) => { for (const o of s.cars) { if (o === c) continue; const d = base + o.s - c.s, w = width + o.v.halfW; if (d <= 0 || d > look + 8 || (Math.abs(o.lat - (s === seg ? c.lat : c.cmd)) > w + 0.12 && Math.abs(o.cmd - c.cmd) > w + 0.05)) continue; take(d - hl - o.v.halfL, o.sp, o); } };
    scan(seg, 0);
    const straddlers = (g, base) => { for (const n of g.link.segs) if (n !== g) for (const o of n.cars) { const d = base + o.s * g.len / n.len - c.s, ol = o.lat + n.off - g.off; if (d > 0 && d < look && Math.abs(ol - (g === seg ? c.lat : c.cmd)) < width + o.v.halfW + 0.15) take(d - hl - o.v.halfL, o.sp, o); } }; // half in my lane
    if (lane) { straddlers(seg, 0); if (nk && rest + nk.len < look) straddlers(nk.to, seg.len + nk.len); } else straddlers(seg.to, seg.len);
    if (nk) { for (const k of seg.next) if (k === nk) scan(k, seg.len); else for (const o of k.cars) if (o.s < o.v.halfL + 4 && rest < look) take(rest + o.s - hl - o.v.halfL, o.sp, o); if (rest + nk.len < look) scan(nk.to, seg.len + nk.len); } else if (!lane && rest < look) scan(seg.to, seg.len);
    // ---- everything that does not ride a lane: the player, patrols, people, stray cars
    const horizon = 7 + sp * 2.3; for (let i = 0; i < obsN; i++) {
      const o = obstacles[i]; if (o.v === v) continue; if (o.ped && c.plan && c.wait > 7) { if (near2(o, v.pos.x, v.pos.z) < 160) acc = Math.min(acc, (1.1 - sp) * 2); continue; }   // somebody stands in the bay: creep, people make room
      const dx = o.x - v.pos.x, dz = o.z - v.pos.z, R = horizon + hl + o.hl; if (dx * dx + dz * dz > R * R || dx * P.fx + dz * P.fz < -hl || Math.abs(o.y - v.pos.y) > 2.5) continue;
      let bd = 1e9, bs = 0, bl = 0, ax = 0, az = 1; for (let s = 0; s <= horizon + hl; s += 2.5) { pathAt(c, c.s + s, A); const ex = o.x - A.x, ez = o.z - A.z, q = ex * ex + ez * ez; if (q < bd) { bd = q; bs = s + ex * A.fx + ez * A.fz; bl = ex * -A.fz + ez * A.fx; ax = A.fx; az = A.fz; } }
      const cs = Math.abs(o.fx * ax + o.fz * az), sn = Math.sqrt(Math.max(0, 1 - cs * cs)), ow = o.hw * cs + o.hl * sn, gap = bs - hl - (o.hl * cs + o.hw * sn); if (gap < -hl) continue;
      const of = o.vx * ax + o.vz * az, ol = o.vx * -az + o.vz * ax, l1 = bl + ol * clamp(gap / Math.max(1, sp - of), 0, 1.6), passing = c.pass?.o === o.key, m = width + ow + (o.ped ? 0.55 : 0.2), ref = passing && sp < 4 ? c.cmd : c.lat;
      if (Math.abs(bl - ref) > m && Math.abs(l1 - ref) > m && Math.sign(bl - ref) === Math.sign(l1 - ref)) continue; if (o.siren && of > sp) continue; take(Math.max(0.1, gap), Math.max(0, of), o);
      if (lane && !o.ped && Math.abs(of) < 0.7 && Math.abs(ol) < 0.7 && gap < 12 && sp < 2.5 && (c.wait > 1.5 + c.temper * 1.7 || passing)) { // somebody is parked in the middle of the road: go round
        const L = bl - m - 0.3, Rr = bl + m + 0.3, pick = Rr <= right ? Rr : L >= inner ? L : L >= left && !link.oneway && !med && link.twin && oncomingClear(c, link.twin, 38) ? L : null;
        if (pick !== null) { if (!passing && gap < 4.5) c.revT = 1.4; c.pass = { o: o.key, lat: pick, t: 9 }; }
      }
    }
    if (c.pass) { c.pass.t -= dt; want = c.pass.lat; acc = Math.min(acc, (4 - sp) * 1.2); const o = c.pass.o, op = o.pos || o; if (c.pass.t < 0 || (op.x - v.pos.x) * P.fx + (op.z - v.pos.z) * P.fz < -hl - 3) c.pass = null; }

    // ---- lane changes
    if (goal !== null && goal !== seg.lane && c.lc > 1.2) c.lc = 1.2;
    if (lane && link.lanes > 1 && c.kind !== 'bike' && c.lc < 0 && !kerb && !c.pass && c.s > 6 && (goal !== null ? goal !== seg.lane && rest > 14 + sp * 2 && sp > 1.2 : rest > 24 + sp * 3.2 && sp > 2.5)) {
      const slow = block && bgap < 12 + sp * 2 && (block.sp ?? block.spd ?? 0) < v0 * 0.72, goKerb = goal !== null ? goal > seg.lane : (c.kind === 'bus' && link.stops.length && !c.stopDone) || (c.kind === 'taxi' && c.pullT < 6);
      if (slow || goKerb || goal !== null || rng.chance(0.2 * dt)) {
        let to = null; const d0 = goKerb || rng.chance(0.5) ? 1 : -1; for (const d of goKerb ? [1] : goal !== null ? [-1] : [d0, -d0]) { const n = link.segs[seg.lane + d]; if (n && laneFree(c, n, sp)) { to = n; c.lcDir = d; break; } }
        if (to) { const f = to.len / seg.len; c.lat += seg.off - to.off; c.cmd += seg.off - to.off; want = baseLat({ ...c, seg: to }); c.s *= f; c.seg = to; c.prev = null; release(c); pickNext(c); c.lc = 4; } else c.lc = 0.7;
      }
    }
    // ---- feet and hands
    const rate = Math.min(1.25, 0.3 + sp * 0.13) * dt; c.cmd += clamp(clamp(want, left, Math.max(right, left)) - c.cmd, -rate, rate);
    acc = clamp(acc, c.dist > 60 ? -5 : -9, c.idm.a * (fleeing ? 2.2 : 1)); c.still = sp < 0.35 && c.state === 'drive' ? c.still + dt : 0;
    if (c.revT > 0) { c.revT -= dt; inp.throttle = 0; inp.hold = inp.handbrake = false; inp.brake = 0.7; inp.steer = 0; c.wait += dt; return; }
    if (sp < 0.7 && acc < 0.2) { hold(inp); c.wait += dt; }
    else {
      inp.hold = inp.handbrake = false; if (acc >= 0) { inp.throttle = clamp((acc + dragAccel(v.spec, sp) + 0.2) / engineAccel(v.spec, sp)); inp.brake = 0; } else { inp.throttle = 0; inp.brake = clamp(-acc / v.spec.brake); }
      if (sp > 1.5) { c.wait = Math.max(0, c.wait - dt * 4); if (sp > 3) c.claimT = 0; } else c.wait += dt;
    }
    const Ld = clamp(3.2 + sp * 0.55, 4.5, 14) * (hl > 3.5 ? 1.35 : 1); pathAt(c, c.s + Ld, A);
    const a = wrapPi(Math.atan2(A.x - A.fz * c.cmd - v.pos.x, A.z + A.fx * c.cmd - v.pos.z) - v.yaw), wr = 2 * Math.sin(clamp(a, -1.4, 1.4)) / Ld * Math.max(3, sp);
    c.steer = damp(c.steer, clamp(-(a * (1.9 - clamp(sp / 45) * 0.8) + (wr - (v.yawRate || 0)) * 0.16), -1, 1), 14, dt); inp.steer = c.steer; inp.boost = false;

    // ---- temper
    if (!block || c.honk > 0) return; const mine = !!block.v && block.v === me();
    if (bgap < 5 && sp < 1.2 && !atLight && c.wait > 1.2 + c.temper * 1.6 && c.dist < 140) { if (mine || block.ped || (block.seg && block.wait > 4 && lane && sigState(link) === 'g')) { beep(c, 0.25 + rng() * 0.6); c.honk = mine ? 1.8 + rng() * 3 : 5 + rng() * 8; if (mine && c.wait > 5) say(c, 'blocked'); if (block.ped && block.player) say(c, 'jaywalk'); } }
    else if (acc < -5.5 && sp > 5 && mine) { beep(c, 0.7); c.honk = 4; say(c, 'cutoff'); }
  }
  function oncomingClear(c, twin, dist) {
    const p = c.v.pos; for (const s of twin.segs) for (const o of s.cars) if (near2(o.v.pos, p.x, p.z) < dist * dist && (o.v.pos.x - p.x) * P.fx + (o.v.pos.z - p.z) * P.fz > -4) return false;
    for (let i = 0; i < obsN; i++) { const o = obstacles[i]; if (o.key !== c.pass?.o && near2(o, p.x, p.z) < dist * dist && o.vx * P.fx + o.vz * P.fz < -2 && (o.x - p.x) * P.fx + (o.z - p.z) * P.fz > 0) return false; } return true;
  }
  function laneFree(c, n, sp) {
    if (n.parked?.length) return false; const s = c.s * n.len / c.seg.len, shift = n.off - c.seg.off, x = c.v.pos.x - P.fz * shift + P.fx * 6, z = c.v.pos.z + P.fx * shift + P.fz * 6;
    for (const o of n.cars) { const d = o.s - s, g = Math.abs(d) - c.v.halfL - o.v.halfL; if (d >= 0 ? g < 4 + sp * 0.5 : g < 4 + Math.max(0, o.sp - sp) * 1.8 + o.sp * 0.25) return false; }
    for (let i = 0; i < obsN; i++) if (near2(obstacles[i], x, z) < 120) return false; return true;
  }

  // ------------------------------------------------------------------ getting lost, getting hit, getting robbed
  function lanePts(seg, s, len) { const pts = []; for (let left = len; left > 0; left -= 5, s += 5) { if (s > seg.len) { const n = seg.kind === 'lane' ? seg.next.find((k) => k.turn === 'straight') || seg.next[0] : seg.to; if (!n) break; s -= seg.len; seg = n; } segAt(seg, Math.min(s, seg.len), P); pts.push([P.x, P.z]); } return pts; }
  const low = (v) => !!ctx.mapq?.inTunnel?.(v.pos.x, v.pos.z) && v.pos.y < 7;
  function recover(c) {
    release(c); const v = c.v, tun = low(v), n = graph.nearestLane(v.pos.x, v.pos.z, v.yaw, 45, (s) => s.link.tunnel || !tun); if (c.handle) { stopDriving(v); c.handle = null; } c.state = 'recover'; c.pass = null; if (!n) { c.stT = 0; hold(v.input); return; }
    c.stT = 25; const pts = [[v.pos.x, v.pos.z], ...lanePts(n.seg, n.s + 9, 70)]; if (pts.length > 1) c.handle = drive(v, pts, { mode: 'cruise', speed: 6.5, keep: true, exact: true, stop: false });
  }
  function recovering(c, dt) {
    const v = c.v; c.stT -= dt; const n = graph.nearestLane(v.pos.x, v.pos.z, v.yaw, 12);
    if (n && Math.abs(n.lat) < 1.1 && Math.sin(v.yaw) * n.fx + Math.cos(v.yaw) * n.fz > 0.94) { stopDriving(v); c.handle = null; c.seg = n.seg; c.s = n.s; c.prev = null; c.lat = c.cmd = n.lat; c.lostT = 0; c.state = 'drive'; c.still = 0; v.indicator = 0; pickNext(c); return; }
    if (c.stT < 0 && c.dist > 40 && !visible(v.pos.x, v.pos.z)) return drop(c); if (!c.handle || c.handle.done || c.stT < -15) recover(c);
  }
  function react(c, sev, byMe) {
    if (c.state === 'stun' || c.state === 'angry' || c.state === 'chase') return; c.hits++;
    if (sev < 1.6) { if (byMe && c.honk < 0) { beep(c, 0.3); c.honk = 2.5; say(c, 'tap'); } return; }
    release(c); if (c.handle) { stopDriving(c.v); c.handle = null; } c.state = 'stun'; c.stT = 0.5 + Math.min(1.1, sev * 0.1); c.byMe = byMe; c.pass = null; c.stopAt = null;
  }
  function afterStun(c) {
    const v = c.v; c.hazard = 3; c.lostT = 0; if (v.wrecked) { c.state = 'dead'; c.stT = 20; return; } if (!c.byMe) { c.state = 'drive'; return; }
    const r = c.temper + (c.hits > 2 ? 0.12 : 0), big = c.kind === 'bus' || c.kind === 'truck'; let kind = big ? (r > 0.6 && !c.plan ? 'angry' : 'calm') : r < 0.26 ? 'calm' : r < 0.6 ? 'flee' : r < 0.84 || !me() ? 'angry' : 'chase'; if (kind === 'angry' && c.dist > 45) kind = 'calm';
    bus.emit('traffic:react', { v, kind });
    if (kind === 'flee') { c.state = 'drive'; c.fleeing = 11; say(c, 'flee'); } else if (kind === 'calm') { c.state = 'pull'; c.stT = 8; say(c, 'calm'); }
    else if (kind === 'chase') { c.state = 'chase'; c.stT = 9 + rng() * 7; c.handle = drive(v, null, { mode: 'chase', speed: Math.min(17, v.spec.vmax * 0.5), keep: true, skill: 0.6 }); say(c, 'chase', true); }
    else { c.state = 'angry'; c.stT = 7 + rng() * 5; hold(v.input); v.openDoor?.(1.2); c.npc = getOut(v); v.hasCharacter = !!c.npc; say(c, 'angry', true); }
  }
  /** The driver steps out and faces the player. */
  function getOut(v) {
    const p = v.doorPoint?.(0) || { x: v.pos.x + Math.cos(v.yaw) * (v.halfW + 0.6), z: v.pos.z - Math.sin(v.yaw) * (v.halfW + 0.6) }, q = myPos();
    try { return ctx.peds?.spawnNPC?.({ role: 'driver', x: p.x, z: p.z, yaw: Math.atan2(q.x - p.x, q.z - p.z), anim: 'wave' }) || null; } catch { return null; }
  }
  function others(c, dt) {
    const v = c.v; c.stT -= dt; c.honk -= dt; c.dist = Math.sqrt(near2(v.pos, focus.x, focus.z)); c.sp = v.speed; if (c.hornT > 0 && (c.hornT -= dt) <= 0) v.horn = false;
    if (c.state === 'stun') { v.input.throttle = 0; v.input.steer *= 0.9; if (v.speed > 1.5) v.input.brake = 0.5; else hold(v.input); if (c.stT <= 0 && !v.flipped) afterStun(c); }
    else if (c.state === 'angry') { hold(v.input); v.indicator = 2; if (c.stT <= 0) { npcGone(c.npc); c.npc = null; v.hasCharacter = false; v.openDoor?.(0.6); c.state = 'drive'; v.indicator = 0; } }
    else if (c.state === 'chase') {
      const m = myPos(), pv = me(), d = Math.sqrt(near2(v.pos, m.x, m.z)); c.handle?.setGoal(m.x, m.z, { vx: pv?.vel.x, vz: pv?.vel.z, direct: d < 25, speed: d < 9 ? 7 + (pv?.speed || 0) : undefined });
      if (c.honk < 0) { beep(c, 0.5); c.honk = 1.2 + rng() * 1.6; } if (c.stT < 0 || d > 90) { say(c, 'giveup'); recover(c); }
    } else if (c.state === 'recover') recovering(c, dt); else if (c.state === 'dead') { hold(v.input); if (c.stT < 0 && !visible(v.pos.x, v.pos.z)) drop(c); }
  }
  const offs = [
    bus.on('vehicle:crash', ({ v, other, impulse }) => { const c = byV.get(v); if (!c) return; const byMe = !!other && (other === me() || other.driver === 'player'); if (impulse >= (byMe ? 0.8 : 2.5)) react(c, impulse, byMe); }),
    bus.on('vehicle:enter', ({ v }) => {
      if (handles.has(v)) stopDriving(v); const c = byV.get(v), i = parked.findIndex((p) => p.v === v);
      if (c) { const n = c.npc || (ctx.peds?.ejectDriver ? null : getOut(v)); c.npc = null; drop(c, false); v.borrowed = true; if (n) strays.push({ n, t: 14 }); say(c, 'robbed', true); bus.emit('traffic:stolen', { v, occupied: true, parked: false }); }
      else if (i >= 0) { unpark(parked[i]); parked.splice(i, 1); v.borrowed = true; bus.emit('traffic:stolen', { v, occupied: false, parked: true }); }
    }),
    bus.on('horn', ({ v }) => { if (v !== me()) return; const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw); for (const c of cars) { if (c.dist > 32 || c.state !== 'drive') continue; const dx = c.v.pos.x - v.pos.x, dz = c.v.pos.z - v.pos.z; if (dx * fx + dz * fz > 0.7 * Math.hypot(dx, dz)) c.yieldT = 2.2; } }),
  ];

  // ------------------------------------------------------------------ population
  function zoneAt(x, z) { for (const q of ZONES) if ((q[0] - x) ** 2 + (q[1] - z) ** 2 < q[2] * q[2]) return { d: q[3], m: q[4] }; return { d: 1, m: null }; }
  function pickType(seg, z) {
    const mix = (ctx.sun?.night ?? 0) > 0.5 ? MIX.night : MIX.day, big = seg.link.rank < 3 || seg.link.edge.hill, bikes = seg.lane === seg.link.lanes - 1 && !seg.link.tunnel, buses = cars.reduce((n, c) => n + (c.type === 'bus'), 0);
    const pat = cars.some((c) => c.type === 'patrol') || (ctx.wanted?.level > 0), w = (k) => ((k === 'patrol' && pat) || ((k === 'bus' || k === 'truck') && big) || (k === 'bus' && (ctx.buses?.serving || buses >= 3 || ctx.tod < 5.5 || ctx.tod > 23.5)) || ((k === 'ebike' || k === 'scooter') && !bikes) ? 0 : mix[k] * (z.m?.[k] ?? 1));
    let sum = 0; for (const k in mix) sum += w(k); let u = rng() * sum; for (const k in mix) { u -= w(k); if (u <= 0) return k; } return 'sedan';
  }
  function refreshNear() {
    nearAt = { x: focus.x, z: focus.z }; nearSegs = graph.laneSegs.filter((s) => { for (let u = 0; u <= s.len; u += 25) if (near2(segAt(s, u, P), focus.x, focus.z) < 62500) return true; return false; });
    let W = 0; for (const s of nearSegs) { W += s.len * [0, 0.1, 0.62, 1.05, 1.2][s.link.rank] * (s.link.edge.hill ? 0.3 : 1); s.wsum = W; }
  }
  function trySpawn(fill) {
    if (!nearSegs.length) return false; const u = rng() * nearSegs[nearSegs.length - 1].wsum, seg = nearSegs.find((s) => s.wsum >= u); if (!seg || seg.len < 16) return false;
    const s = rng.range(7, seg.len - 8), { x, z, fx, fz } = segAt(seg, s, P), d = Math.sqrt(near2(P, focus.x, focus.z)); if (d > 245 || d < (fill ? 24 : 75)) return false;
    const zn = zoneAt(x, z); if (!rng.chance(zn.d / 1.4) || (!fill && d < 215 && visible(x, z))) return false;
    for (const o of list()) if (near2(o.pos, x, z) < (o.halfL + 9) ** 2) return false; if (seg.parked?.some((p) => Math.abs(p.s - s) < 7)) return false; for (const o of seg.cars) if (Math.abs(o.s - s) < 14) return false;
    const type = pickType(seg, zn); if (type === 'bus' && s < 12) return false; const speed = Math.min(seg.speed * 0.85, seg.vmax, Math.sqrt(3.6 * Math.max(0, seg.len - s - 8)) + 1), lat = classOf(type) === 'bike' ? seg.kerb - 0.75 : 0;
    const v = ctx.vehicles?.spawn?.(type, { x: x - fz * lat, z: z + fx * lat, y: seg.link.tunnel ? 0.5 : undefined, yaw: Math.atan2(fx, fz), driver: 'ai', speed }); if (!v) return false; if (v.speed < 0.1) { v.vel.x = fx * speed; v.vel.z = fz * speed; }
    const c = makeBrain(v, seg, s); c.sp = speed; c.lat = lat; c.dist = d; seg.cars.push(c); usedSegs.add(seg); api.stats.spawned++; return true;
  }
  // ---- parked cars: the bays the ground module paints, plus kerbside spots on wide streets
  function makeSlots() {
    slots = []; const bays = ctx.ground?.parking || ctx.ground?.field?.parking || []; for (const b of bays) slots.push({ x: b.x, z: b.z, yaw: b.yaw + (rng.chance(0.3) ? Math.PI : 0), bay: true });
    for (const l of graph.links) {
      if (l.rank !== 2 || l.edge.width < 10 || l.tunnel || l.edge.hill || l.lanes !== 1 || l.oneway) continue; const s = l.segs[0]; let run = 0;
      for (let u = 26; u < s.len - 20; u += 6.4) {
        if (run <= 0) { if (!rng.chance(0.16)) continue; run = rng.int(1, 4); } run--; segAt(s, u, P); const lat = s.kerb - 1.1, x = P.x - P.fz * lat, z = P.z + P.fx * lat;
        if (l.stops.some((q) => Math.abs(q.s - u) < 18) || bays.some((b) => near2(b, x, z) < 81)) continue; slots.push({ x, z, yaw: Math.atan2(P.fx, P.fz), seg: s, s: u, kerb: s.kerb });
      }
    }
  }
  function unpark(p) { if (p.block) { const a = p.slot.seg.parked, i = a.indexOf(p.block); if (i >= 0) a.splice(i, 1); p.block = null; } p.slot.used = null; }
  function parkTick(fill) {
    if (!slots) makeSlots();
    for (let i = parked.length - 1; i >= 0; i--) {
      const p = parked[i], v = p.v; if (v.removed || v.driver || v.mission || v.persistent) { unpark(p); parked.splice(i, 1); continue; } p.moved ||= near2(v.pos, p.slot.x, p.slot.z) > 0.6; if (p.moved && p.block) unpark(p);
      const d = Math.sqrt(near2(v.pos, focus.x, focus.z)); if (d > 230 || (d > 110 && (p.moved || parked.length > maxParked()) && !visible(v.pos.x, v.pos.z))) { unpark(p); parked.splice(i, 1); ctx.vehicles.remove(v); }
    }
    for (let k = 0; k < (fill ? 400 : 10) && slots.length && parked.length < maxParked(); k++) {
      const s = rng.pick(slots), d = Math.sqrt(near2(s, focus.x, focus.z)); if (s.used || d > 200 || d < 14 || (!fill && d < 180 && visible(s.x, s.z)) || list().some((o) => near2(o.pos, s.x, s.z) < (o.halfL + (s.bay ? 0.2 : 5)) ** 2)) continue;
      const v = ctx.vehicles?.spawn?.(rng.pick(PARK), { x: s.x, z: s.z, yaw: s.yaw + rng.range(-0.03, 0.03), driver: null }); if (!v) return; v.ambient = true; s.used = v;
      const p = { v, slot: s, block: null, moved: false }; if (s.seg) { p.block = { s: s.s, hl: v.halfL, inner: s.kerb - 1.1 - v.halfW }; (s.seg.parked ||= []).push(p.block); } v.parkedAs = p; parked.push(p);
    }
  }
  const maxCars = () => Math.round((ctx.quality?.carMax ?? 40) * 0.72 * api.density * (ctx.seasons?.carFlow ? ctx.seasons.carFlow(focus.x, focus.z) : dayCurve(ctx.tod ?? 17)) * (0.75 + 0.35 * zoneAt(focus.x, focus.z).d)), maxParked = () => Math.round((ctx.quality?.carMax ?? 40) * 0.26 * Math.min(1, api.density) * (ctx.seasons?.parkScale ?? 1));
  function population(dt) {
    const f = ctx.state?.freeCam ? ctx.focus : myPos(), far = !fillAt || near2(fillAt, f.x, f.z) > 28900; focus.x = f.x; focus.z = f.z; fillAt = { x: f.x, z: f.z }; if (!nearAt || near2(nearAt, f.x, f.z) > 1600) refreshNear();
    if (!api.enabled) return; const max = maxCars(); if (far) { for (const c of [...cars]) if (near2(c.v.pos, f.x, f.z) > 84100 && !c.v.mission) drop(c); for (let g = 0; cars.length < max && g < 900; g++) trySpawn(true); parkTick(true); return; }
    spawnT -= dt; if (spawnT > 0) return; spawnT = 0.22;
    for (const c of [...cars]) {
      const v = c.v, d = c.dist; if (v.mission || v.persistent) continue; if (d > 290) { drop(c); continue; }
      if (d > 45 && (c.still > 48 || v.wrecked || v.sinking || (cars.length > max && d > 110 && !v.service)) && !visible(v.pos.x, v.pos.z)) { if (c.still > 48) api.stats.gridlock++; drop(c); }
    }
    for (let g = 0; cars.length < max && g < 14; g++) if (trySpawn(false)) break; parkTick(false);
    for (const v of list()) if (v.borrowed && !v.driver && !v.owned && !v.mission && !v.persistent && near2(v.pos, f.x, f.z) > 52900) { ctx.vehicles.remove(v); break; } // borrowed and left somewhere
  }

  // ------------------------------------------------------------------ obstacles the brains must respect
  const obstacle = () => obstacles[obsN++] || (obstacles[obsN - 1] = { x: 0, y: 0, z: 0, vx: 0, vz: 0, fx: 0, fz: 1, hw: 1, hl: 2, v: null, key: null, ped: false, player: false, siren: false, spd: 0 });
  const roadPed = (p) => (ctx.mapq?.surfaceAt?.(p.x, p.z, p.y) ?? 'road') === 'road';
  function pedObs(q, vel, key, player) { const o = obstacle(); o.x = q.x; o.y = q.y || 0; o.z = q.z; o.vx = vel?.x || 0; o.vz = vel?.z || 0; o.fx = 0; o.fz = 1; o.hw = o.hl = 0.35; o.v = null; o.key = key; o.ped = true; o.player = player; o.siren = false; o.spd = 0; }
  function gather(dt) {
    obsN = 0; for (const v of list()) {
      const c = byV.get(v); if ((c && v.driver && (c.state === 'drive' || c.state === 'pull')) || v.isBoat || v.noCollide || (v.parkedAs && !v.parkedAs.moved && !v.driver && !v.borrowed) || near2(v.pos, focus.x, focus.z) > 72900) continue;
      const o = obstacle(); o.x = v.pos.x; o.y = v.pos.y; o.z = v.pos.z; o.vx = v.vel.x; o.vz = v.vel.z; o.fx = Math.sin(v.yaw); o.fz = Math.cos(v.yaw); o.hw = v.halfW; o.hl = v.halfL; o.v = o.key = v; o.ped = false; o.player = v.driver === 'player'; o.siren = !!v.siren; o.spd = v.speed;
    }
    const pl = ctx.player; if (pl?.pos && !pl.vehicle && !pl.mount && roadPed(pl.pos)) pedObs(pl.pos, pl.vel, pl, true);
    pedT -= dt; if (pedT <= 0) { pedT = 0.2; pedsOnRoad.length = 0; for (const p of ctx.peds?.list || []) { const q = p.pos || p.group?.position; if (q && !p.vehicle && near2(q, focus.x, focus.z) < 16000 && roadPed(q)) pedsOnRoad.push(p); } } for (const p of pedsOnRoad) pedObs(p.pos || p.group.position, p.vel, p, false);
  }

  // ------------------------------------------------------------------ reusable drivers
  const env = { graph, visible: (x, z) => visible(x, z), warp: (v, x, z, yaw) => { if (ctx.vehicles?.place) ctx.vehicles.place(v, x, z, yaw, v.pos.y); else { v.pos.x = x; v.pos.z = z; v.yaw = yaw; } } };
  function drive(v, route, opts = {}) {
    if (!v) return null; const c = byV.get(v); if (c && !opts.keep) drop(c, false); const old = handles.get(v); if (old) old.done = true; const water = opts.water || v.isBoat;
    const h = createDriver(ctx, v, null, { ...opts, water }, water ? { ...env, graph: null } : env); if (route) h.setRoute(route); if (v.driver === 'player') { v.autopilot = true; h.pilot = true; } v.asleep = false; handles.set(v, h); return h;
  }
  function stopDriving(v) { const h = handles.get(v); if (!h) return; handles.delete(v); if (h.pilot) v.autopilot = false; if (!h.done) h.cancel(); }
  function adopt(v) { if (!v || byV.has(v) || v.removed || v.isBoat) return null; stopDriving(v); v.driver = 'ai'; const n = graph.nearestLane(v.pos.x, v.pos.z, v.yaw, 60); if (!n) return null; const c = makeBrain(v, n.seg, n.s); c.lat = c.cmd = n.lat; if (Math.abs(n.lat) > 1.2) recover(c); return c; }

  /** Put a line bus on lane `seg` at s. plan = { next(c) → turn, lane(c) → lane index|null, stop(c) → metres to the bay|null, dwell(c, dt) → true when done } (see game/buses.js). */
  function enlist(v, seg, s, plan) { if (!v || byV.has(v)) return null; v.driver = 'ai'; const n = seg.cars.length, c = makeBrain(v, seg, s); c.plan = plan; c.temper = 0.4; c.hurry = 1; c.sp = v.speed; c.dist = Math.sqrt(near2(v.pos, focus.x, focus.z)); pickNext(c); seg.cars.push(c); usedSegs.add(seg); void n; return c; }

  const boats = createAmbientBoats(ctx, { drive, stopDriving, rng, visible });
  return Object.assign(api, {
    drive, stopDriving, visible, enlist, dismiss: (c) => drop(c, true), /** Same car, somewhere else on the road. */ reseat(c, seg, s) { release(c); c.seg = seg; c.s = s; c.prev = null; c.lat = c.cmd = c.lostT = c.still = c.wait = c.revT = c.stT = 0; c.pass = null; c.state = 'drive'; if (c.handle) { stopDriving(c.v); c.handle = null; } pickNext(c); }, laneRoom(seg, s, r) { for (const c of cars) if (c.seg === seg && Math.abs(c.s - s) < r) return false; return true; }, release: adopt, driverOf: (v) => handles.get(v) || null, brainOf: (v) => byV.get(v) || null, boats, sigState, dayCurve,
    clearAround(x, z, r) { for (const c of [...cars]) if (!c.v.mission && !c.v.persistent && near2(c.v.pos, x, z) < r * r) drop(c); for (let i = parked.length - 1; i >= 0; i--) if (near2(parked[i].v.pos, x, z) < r * r) { unpark(parked[i]); ctx.vehicles.remove(parked[i].v); parked.splice(i, 1); } },
    clear() { api.clearAround(focus.x, focus.z, 1e5); }, refill() { fillAt = null; }, dispose() { offs.forEach((f) => f()); },
    update(dt) {
      if (dt <= 0) return; t += dt; tick++; barkT -= dt; population(dt); gather(dt); for (const s of usedSegs) s.cars.length = 0; usedSegs.clear();
      for (let i = cars.length - 1; i >= 0; i--) { const c = cars[i]; if (c.v.removed || c.v.driver === 'player') { drop(c, false); continue; } if (!c.v.driver) { hold(c.v.input); release(c); c.takenT = (c.takenT || 0) + dt; if (c.takenT > 5) { drop(c, false); c.v.borrowed = true; } continue; } if (c.state === 'drive' || c.state === 'pull') { c.seg.cars.push(c); usedSegs.add(c.seg); } }
      for (const v of list()) if (v.siren) for (const c of cars) if (c.yieldT < 0.5 && near2(c.v.pos, v.pos.x, v.pos.z) < 2000 && (c.v.pos.x - v.pos.x) * v.vel.x + (c.v.pos.z - v.pos.z) * v.vel.z > 0) c.yieldT = 1.6;
      for (let i = cars.length - 1; i >= 0; i--) {
        const c = cars[i]; if (!c || !c.v.driver) continue; c.dtAcc += dt; const every = c.dist > 170 ? 4 : c.dist > 80 ? 2 : 1; if ((tick + c.v.id) % every) continue; const d = c.dtAcc; c.dtAcc = 0; if (c.fleeing > 0) c.fleeing -= d;
        if (c.state === 'drive' || c.state === 'pull') think(c, d); else others(c, d);
      }
      for (const [v, h] of handles) { if (v.removed) handles.delete(v); else if (h.paused) continue; else if (h.done) { if (h.pilot) v.autopilot = false; handles.delete(v); } else h.update(dt); }
      for (let i = strays.length - 1; i >= 0; i--) if ((strays[i].t -= dt) < 0) { npcGone(strays[i].n); strays.splice(i, 1); }
      boats.update(dt);
    },
  });
}
