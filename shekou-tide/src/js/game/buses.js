// 蛇口巴士: four lines that really run. This file ties the parts together and holds the player's side of it: getting on, riding, getting off.
//   buses_lines    routes, timetable, countdown wording        buses_service  simulated ⇄ physical buses, stops, headways
//   buses_people   queues and passengers                       buses_ride     the passenger's body and camera (shared with ridehail.js)
//   buses_view     stop boards, bay paint, LED strip, HUD      buses_model    the vehicles themselves
// Public: ctx.buses = { net, lines, stops, service, serving, riding, arrivals(stop), nearestStop(x, z, r), board(b), alight(), skipTo(i), passenger, hail, stats() }
import { Vector3 } from 'three';
import { clamp, wrapPi } from '../core/util.js';
import { drawBusAtlas } from '../actors/vehicle_material.js';
import { createNetwork, etaText, secondsTo, wrap } from './buses_lines.js';
import { createService } from './buses_service.js';
import { createPeople } from './buses_people.js';
import { createPassenger } from './buses_ride.js';
import { createBays, createBoards, createRideHud, createSign } from './buses_view.js';
import { createRidehail } from './ridehail.js';
import { CHAT, DECK, DECK_NIGHT, DRIVER, JOLT, RAINY, SAY, SEAT, STOLEN, STOLEN_OFF } from './buses_text.js';

const FARE = 2, camL = new Vector3();
export function createBuses(ctx) {
  if (!ctx.traffic || !ctx.vehicles || !ctx.MAP) return { update() {} };
  const { bus } = ctx, rng = ctx.rng(1 + Math.floor((ctx.rand?.() ?? 0.5) * 1e9)), net = createNetwork(ctx.MAP, ctx.traffic.graph, (ctx.props?.items || []).filter((i) => i.kind === 'busstop')); try { drawBusAtlas(net.lines); } catch (e) { console.warn('[buses] atlas', e); }
  const orphans = []; let R = null, bell = false, talkT = 6, script = null, scriptT = 0, seatEv = null, door = null, busyFade = false, jolt = 0, annT = 0, nearT = 0, atStop = null, saidHidden = -99; const live = [], extra = [], timers = [], later = (secs, fn) => { timers.push({ t: secs, fn }); };
  const say = (line, dur) => { const [who, text] = line.includes('|') ? line.split('|') : ['', line]; bus.emit('subtitle', { who, text, dur: dur || clamp(1.3 + text.length * 0.11, 1.8, 4.6), bark: true }); }, bags = new Map();
  const pick = (L) => { let b = bags.get(L); if (!b?.length) bags.set(L, b = L.map((_, i) => i).sort(() => rng() - 0.5)); return L[b.pop()]; };
  const toast = (text, icon = 'bus') => bus.emit('toast', { text, icon }), sfx = (n, v, o = {}) => ctx.audio?.play?.(n, { x: v?.pos.x, z: v?.pos.z, ...o }), money = (d, why) => { ctx.state.money = Math.max(0, (ctx.state.money || 0) + d); bus.emit('money', { delta: d, total: ctx.state.money, why }); };
  const stat = (k, n = 1) => { const s = ctx.state.stats ||= {}; s[k] = (s[k] || 0) + n; };

  let people = null; const service = createService(ctx, net, {
    keep: (b) => R?.b === b,
    real(b) { people.attach(b); }, unreal(b) { if (R?.b === b) leave(true); people.detach(b); },
    stolen(b, v) { orphans.push({ v, line: b.line, riders: b.riders, next: b.next, dwell: null, t: 0, sayT: 1.2, mine: null }); b.riders = []; },
    arrive(b, stop) { sfx('hiss', b.v, { vol: 0.5 }); if (R?.b === b) { say('|' + SAY.arrive(stop.name)); annT = 0; } },
    open(b, stop, resumed) { b.v.openT = 1; people.open(b, stop, resumed); sfx('hiss', b.v, { vol: 0.6, pitch: 1.2 }); if (R?.b === b) { bell = false; sfx('bell', null, { vol: 0.3 }); } },
    busy(b, d) { const p = ctx.player, D = d.t < 24 && !d.done && !R && p && !p.vehicle && p.state === 'foot' ? near(b, 0) : 99; if (D < 7 && D > 0) { if (!d.waved && D > 2.4) { d.waved = true; say(pick(DRIVER.wait)); } return D < 2.4 ? d.t < 16 : true; } if (R?.b === b && door) return true; return people.busy(b, d); },
    close(b) { b.v.openT = 0; people.close(b); sfx('hiss', b.v, { vol: 0.5, pitch: 0.85 }); },
    leave(b, stop) { b.v.openT = 0; if (R?.b === b) { const n = b.line.stops[b.next], last = n.lines.length > 1; sfx('gate', null, { vol: 0.35, pitch: 0.8 }); say('|' + SAY.next(n.name, b.line, last), 4.2); R.stops = (R.stops || 0) + 1; planEvent(); if (R.stops === b.line.stops.length) { stat('busLoops'); later(5, () => R?.b === b && say(DRIVER.loop[0])); } } },
    tick(b, dt) { ease(b.v, dt); },
  });
  people = createPeople(ctx, service); const ride = createPassenger(ctx), sign = ctx.scene && globalThis.document ? createSign(ctx) : null, hud = createRideHud(ctx); let bays = null, boards = null; if (globalThis.document && ctx.renderer) { bays = createBays(ctx, net.stops); boards = createBoards(ctx, service); }

  /** Doors, kneeling and the slow rock of a loaded bus. */
  function ease(v, dt) {
    if (v.openT > 0) v.doorT = 0.2; const k = 1 - Math.exp(-2.6 * dt); v.kneel = (v.kneel || 0) + ((v.openT > 0 ? 1 : 0) - (v.kneel || 0)) * k; const load = clamp((v.service?.riders?.length ?? v.load0 ?? 10) / 28, 0.2, 1.2), a = clamp((v.yawRate || 0) * (v.speed || 0), -6, 6); v.swV = (v.swV || 0) + (-(v.sway || 0) * 17 - (v.swV || 0) * 2.1 + a * 0.055 * load) * dt; v.sway = clamp((v.sway || 0) + v.swV * dt, -0.05, 0.05);
  }
  const doorPos = (b, i, off = 0.62) => people.doorOut(b, i, off);
  /** How far the player stands from door i of a bus with open doors, or 99. */
  function near(b, i) { const p = ctx.player, a = doorPos(b, i, 0.6); return Math.abs(p.pos.y - b.v.pos.y) > 1.6 ? 99 : Math.hypot(a.x - p.pos.x, a.z - p.pos.z); }
  const free = () => { const p = ctx.player; return p && !p.vehicle && !p.mount && p.control && p.state === 'foot' && ctx.state.mode === 'play' && !busyFade; };

  // ------------------------------------------------------------------ on
  function board(b, i = 0) {
    const p = ctx.player, v = b.v; if (!v || R || p.mount) return false; const M = v.model.bus, D = M.doors[i], paid = (ctx.state.money || 0) >= FARE; if (paid) { money(-FARE, `${b.line.no}路车票`); sfx('chirp', null, { vol: 0.55, pitch: 1.5 }); } else say(pick(DRIVER.broke));
    const w = ctx.wanted, hot = (w?.level || 0) > 0, seen = hot && !!w.seen; R = { b, t: 0, d0: b.dwell, stops: 0, seenT: seen ? 0 : null, line: b.line }; b.ride = null;
    const ok = ride.start(v, { kind: 'bus', lx: i ? -0.7 : -0.45, lz: D.z - (i ? 0 : 0.25), ly: M.FL, yaw: i ? Math.PI / 2 : 2.4, zones: M.zones, strap: true, box: { x0: -1.05, x1: 1.05, z0: -5.0, z1: 4.95, y0: M.FL + 0.3, y1: M.ceil - 0.1 }, open: (s) => M.two && s.ly + (s.seat ? -0.45 : 0) > 2, near: 1.35, far: 3.0, out: M.two ? 15 : 13.5, from: { x: p.pos.x, y: p.pos.y, z: p.pos.z }, onEnd: ended, onLost() { toast('车趴窝了，下来走两步'); } });
    if (!ok) { R = null; return false; } b.ride = ride.s; service.quiet = false; ctx.state.transit = { kind: 'bus', line: b.line.no, next: b.line.stops[b.next].name, inside: true, hidden: hot && !seen }; if (hot && !seen) say(DRIVER.wanted[0]); else if (i) say(pick(DRIVER.back)); else if (paid) say(pick((ctx.sun?.night ?? 0) > 0.6 ? DRIVER.night : (ctx.tod ?? 12) < 10.5 ? DRIVER.hello : DRIVER.hello.slice(0, 2))); talkT = 7; stat('busRides'); bus.emit('transit', { kind: 'bus', line: b.line.no, on: true }); return true;
  }
  function ended() { const b = R?.b; if (b) { b.ride = null; b.mine = null; for (const r of b.riders) if (r.hid) { r.hid = false; r.char?.setVisible(true); } } R = null; bell = false; door = null; seatEv = null; script = null; if (ctx.state.transit?.kind === 'bus') ctx.state.transit = null; if (ctx.player) ctx.player.prompt = null; hud.set(null); sign?.show(null); bus.emit('transit', { kind: 'bus', on: false }); }
  /** Off through the open back door. now = without the walk (teleports, bus put away). */
  function leave(now) {
    if (!R) return; const b = R.b; if (now || !b.v || b.v.removed) { ride.stop(null, 'out'); return; } if (door) return; const M = b.v.model.bus, s = ride.s, up = M.two && s.ly > 1.6, i = !up && Math.abs(s.lz - M.doors[0].z) < Math.abs(s.lz - M.doors[1].z) && s.lz > 2 ? 0 : 1, D = M.doors[i], z0 = s.seat ? s.seat.z : s.lz; if (s.seat) ride.stand(s.lx, s.lz, s.seat.floor); b.mine = null; door = { t: 0 };
    const p = up ? [[0, M.upper, clamp(z0, -4.9, 4.9)], [0, M.upper, 1.3], [0.86, M.upper, 1.33], [0.86, M.FL, 3.42], [0.1, M.FL, 3.43]] : [[0, M.floorAt(z0 - 0.1), clamp(z0, -4.4, 4.2)]]; ride.go([...p, [0, M.FL, D.z], [-0.95, M.FL, D.z]], () => { if (!R) return; const a = doorPos(b, i, 0.75); const yw = b.v.yaw; ride.stop(a, 'out'); ctx.cam?.face?.(yw); say(pick(DRIVER.off)); if (b.dwell) b.dwell.done = true; });
  }

  // ------------------------------------------------------------------ small kindnesses
  function planEvent() { if (!R || seatEv || rng() > 0.5) return; seatEv = { st: 'want', t: 0 }; }
  function kindness(dt) {
    const e = seatEv, b = R.b; if (!e) return; e.t += dt;
    if (e.st === 'want') { // the next stop brings somebody who would rather sit
      if (e.t > 90) { seatEv = null; return; } if (!b.dwell || b.dwell.stage !== 1 || b.dwell.t < 2 || (ctx.characters?.free?.() ?? 0) < 4 || ride.s.ly > 1.6) return; const r = people.mk({ role: 'grandparent', seed: 7 + Math.floor(rng() * 8) * 7, to: wrap(b.next + 3, b.line.stopAt.length), stand: true }), S = ride.s, M = b.v.model.bus, mineSeat = S.seat; r.spot = { x: mineSeat ? clamp(mineSeat.x * 0.2, -0.16, 0.16) : 0.05, z: mineSeat ? clamp(mineSeat.z + 0.15, -4, 3) : 1.2, y: M.floorAt(mineSeat ? mineSeat.z : 1) }; b.riders.push(r); people.dress(b, r); people.walkIn(b, r); e.r = r; e.st = 'come'; e.t = 0; return;
    }
    if (!b.riders.includes(e.r)) { seatEv = null; return; } if (e.st === 'come') { if (e.r.st === 'stand') { e.st = 'ask'; e.t = 0; say(pick(SEAT.ask)); e.r.char?.setOverlay('strap'); } return; }
    if (e.st === 'ask' && e.t > (ride.s.seat && !ride.s.seat.up ? 11 : 3)) { // somebody else is quicker
      const o = people.someone(b, (q) => q.st === 'sit' && q.role !== 'grandparent' && q.role !== 'parent' && !q.seat.up); if (!o) { seatEv = null; return; } const s = o.seat; o.seat = null; o.spot = { x: clamp(s.x * 0.25, -0.2, 0.2), z: s.z + 0.35, y: s.floor }; o.stand = true; o.x = o.spot.x; o.z = o.spot.z; o.y = s.floor; people.settle(o); people.pose(b, o, true); sitDown(b, e.r, s); say(pick(SEAT.other)); script = [pick(SEAT.thanks2)]; scriptT = 2.4; seatEv = null;
    }
  }
  function sitDown(b, r, s) { r.seat = s; r.spot = null; r.stand = false; people.settle(r); r.char?.setOverlay(null); people.pose(b, r, true); }
  function giveSeat() { const b = R.b, e = seatEv, s = ride.s.seat; if (!e?.r || !s) return; ride.stand(clamp(s.x * 0.25, -0.2, 0.2), s.z + 0.5, s.floor); ride.s.strap = true; b.mine = null; const r = e.r; seatEv = null; later(0.45, () => { if (b.riders?.includes(r)) sitDown(b, r, s); }); script = [...pick(SEAT.thanks)]; scriptT = 0.6; const gift = 6 + Math.floor(rng() * 5); later(3.8, () => { money(gift, '婆婆硬塞的利是'); stat('kindness'); if (R) say(DRIVER.kind[0]); }); }

  // ------------------------------------------------------------------ while aboard
  function freeSeat() { const s = ride.s; if (!s || s.seat || s.move) return null; let best = null, bd = 0.98; const a = s.cy; for (const q of s.v.model.bus.seats) { if (Math.abs(q.floor - s.ly) > 0.4 || people.taken(R.b, q)) continue; const dx = q.x - s.lx, dz = q.z - s.lz, d = Math.hypot(dx, dz) - 0.25 * Math.cos(wrapPi(Math.atan2(dx, dz) - a)); if (d < bd) { bd = d; best = q; } } return best; }
  function aboard(dt) {
    const b = R.b, v = b.v, I = ctx.input, L = b.line, s = ride.s, st = L.stops[b.next], M = v.model.bus; R.t += dt; if (b.dwell !== R.d0) R.d0 = null; else if (R.d0?.stage === 1 && R.t > 5 && !door && !seatEv) R.d0.t = Math.max(R.d0.t, 20);   /* you are in: no standing about with the doors open */ const openNow = b.dwell?.stage === 1 && v.door > 0.7, here = b.dwell ? b.dwell.stop : null, T = ctx.state.transit, live = ctx.state.mode === 'play' && I.enabled !== false && !busyFade; if (T) T.next = st.name;
    if (T && !T.hidden && (ctx.wanted?.level || 0) > 0 && !ctx.wanted.seen && R.t > 6) { T.hidden = true; if (ctx.clock.t - saidHidden > 60) { saidHidden = ctx.clock.t; say(DRIVER.wanted[0]); } }
    // standing passengers keep their distance
    if (!s.seat && !s.move) for (const r of b.riders) if (r.char && r.st !== 'sit' && Math.abs(r.y - s.ly) < 0.5) { const dx = s.lx - r.x, dz = s.lz - r.z, d = Math.hypot(dx, dz); if (d < 0.5 && (s.walk || 0) > 0.2) { if (r.st === 'stand' && Math.abs(r.x) < 0.34) { r.x += (dx > 0 ? -1 : 1) * 0.02; r.char.group.position.x = r.x; } } else if (d < 0.36 && d > 1e-3) { s.lx = clamp(s.lx + dx / d * (0.36 - d) * 0.3, -1, 1); s.lz += dz / d * (0.36 - d) * 0.3; } }
    const cl = v.group.worldToLocal(camL.copy(ctx.camera.position)); for (const r of b.riders) if (r.char) { const o = r.st === 'sit' && r.seat ? r.seat : r, hid = Math.hypot(o.x - cl.x, o.z - cl.z) < (r.hid ? 0.5 : 0.42) && Math.abs(cl.y - o.y - 0.6) < 1.1; if (hid !== !!r.hid) { r.hid = hid; r.char.setVisible(!hid); } }   // nobody's head around the lens
    const q = freeSeat(), ask = seatEv?.st === 'ask' && s.seat && !s.seat.up; let prompt = null, act = null; if (!door && live && !s.move) { if (ask) { prompt = '让座'; act = giveSeat; } else if (q) { prompt = q.love ? '坐下 · 爱心专座' : q.up ? '坐下 · 露天观景位' : q.window ? '坐下 · 靠窗' : '坐下'; act = () => { b.mine = q; ride.sit(q); s.home = homeYaw(q); s.homeP = q.up ? -0.1 : -0.04; stat('busSeats'); }; } else if (s.seat) { prompt = '站起来'; act = () => { const o = s.seat; b.mine = null; ride.stand(clamp(o.x * 0.2, -0.2, 0.2), clamp(o.z + 0.2, -4.9, 4.9), o.floor); s.strap = true; }; } }
    const quiet = prompt === '站起来' && !ctx.ui?.touch; ctx.player.prompt = prompt && !quiet ? { key: 'interact', text: prompt } : null; if (live && I.pressed('interact')) { I.consume('interact'); if (act) act(); }
    if (live && I.pressed('enter')) { I.consume('enter'); if (openNow) leave(); else if (!door) { if (v.speed < 0.6 && !bell && b.dwell && b.dwell.stage === 2) say(DRIVER.stay[0]); bell = true; sfx('bell', null, { vol: 0.7, pitch: 1.25 }); toast(`已按铃 · ${st.name}下车`, 'bell'); } }
    if (live && I.pressed('jump')) { I.consume('jump'); if (!door) askSkip(); }
    // speech: announcements first, then the passengers
    annT += dt; if (!b.dwell && !R.said && b.line.stopAt[b.next].e === b.k && annT > 6) { R.said = true; } if (b.dwell) R.said = false; kindness(dt); if (!R) return; talkT -= dt; if (script) { scriptT -= dt; if (scriptT <= 0) { const l = script.shift(); talk(l); scriptT = 1.5 + l.length * 0.1; if (!script.length) { script = null; talkT = 9 + rng() * 9; } } } else if (talkT <= 0 && !ctx.missions?.speaking) { const deck = M.two && s.ly > 1.6, wet = (ctx.weather?.rain || 0) > 0.3, night = (ctx.sun?.night || 0) > 0.6, c = deck ? [pick(night ? DECK_NIGHT : DECK)] : wet && rng() < 0.5 ? [pick(RAINY)] : [...pick(CHAT)]; script = c; scriptT = 0; }
    const g = Math.hypot(s.gx, s.gz); jolt = Math.max(0, jolt - dt); if (g > 5.2 && jolt <= 0 && R.t > 3) { jolt = 14; script = null; say(pick(JOLT)); ctx.cam?.shake?.(0.15); }
    sign?.show(v, b.dwell && b.dwell.stage < 2 ? `${here.name} 到了　请从后门下车` : `下一站：${st.name}　${L.no}路 ${L.name}`); sign?.update(dt); v.ridden = true;
    const n = L.stopAt.length, i0 = wrap(b.next - 1, n), show = Math.min(6, n - 1), a = L.stopAt[i0].s, idx = [...Array(show + 1).keys()].map((k) => wrap(i0 + k, n)), len = wrap(L.stopAt[idx[show]].s - a, L.len), P = (x) => clamp(wrap(x - a, L.len) / len), sec = secondsTo(L, b.s, b.next, 0), pos = b.dwell ? P(L.stopAt[b.next].s) : clamp(P(b.s) > 0.98 && wrap(b.s - a, L.len) > len ? 0 : P(b.s));
    hud.set({ no: L.no, css: L.css, sub: b.dwell ? '到站' : '下一站', next: st.name, eta: b.dwell ? (openNow ? '车门开着' : '') : etaText(sec).replace('还有', '约'), dots: idx.map((k) => P(L.stopAt[k].s)), at: idx.indexOf(b.next), p: pos, keys: [['enter', openNow ? '下车' : bell ? '已按铃' : '按铃', openNow], ['jump', '快进'], ...(quiet ? [['interact', '站起来']] : []), ['camera', { shoulder: '看窗外', window: '看车外', outside: '回车里' }[s.view]], ...(M.two && s.ly < 1.5 && !s.seat ? [['move', '往里走，上二层']] : [])] });
    if (ctx.state.transit) { ctx.state.transit.leave = openNow ? '下车' : '按铃'; }
  }
  const homeYaw = (q) => { const side = Math.sign(q.x) || 1; return q.up ? side * 0.75 : side * 0.95; };
  function talk(l) { const who = l.split('|')[0], r = R && people.someone(R.b); if (r?.char) r.char.say(1.5); void who; say(l); }

  // ------------------------------------------------------------------ skipping ahead
  function askSkip() {
    const b = R.b, L = b.line, n = L.stopAt.length, first = b.dwell ? 1 : 0, ids = [...Array(Math.min(5, n - 1)).keys()].map((k) => wrap(b.next + first + k, n)); if (!ctx.ui?.choice) return skipTo(ids[0]); ctx.ui.choice('快进到哪一站？', [...ids.map((i) => L.stops[i].name), '慢慢坐']).then((i) => { if (typeof i !== 'number') i = ids.findIndex((k) => L.stops[k].name === i); if (i >= 0 && i < ids.length && R?.b === b) skipTo(ids[i]); });
  }
  async function skipTo(i) {
    if (!R || busyFade) return false; const b = R.b, L = b.line; busyFade = true; try { await ctx.ui?.fade?.(1, 0.45); if (R?.b !== b || !b.v) return false; const sec = secondsTo(L, b.s, i, 0), q = L.stopAt[i], stop = q.stop, g = stop.link.segs[stop.link.lanes - 1], s = Math.max(7, stop.s - 17), p = ctx.traffic.graph.segAt(g, s, {}); for (const r of [...b.riders]) if (r.st === 'in' || r.st === 'out' || rng() < 0.4) { people.strip(r); b.riders.splice(b.riders.indexOf(r), 1); } seatEv = null; script = null; if (b.dwell) { people.close(b); b.dwell = null; b.v.openT = 0; }
      b.next = i; b.k = q.e; b.lost = false; service.skip(Math.max(0, sec - 6)); if (!ctx.state.freezeTime) ctx.tod = (ctx.tod + sec / 60) % 24; const t = ctx.clock.t; ctx.focus.set(p.x, 0, p.z); for (const o of [...service.buses]) if (o !== b && o.v && Math.hypot(o.v.pos.x - p.x, o.v.pos.z - p.z) < 18) service.retire(o); ctx.traffic.clearAround(p.x, p.z, 22); ctx.vehicles.place(b.v, p.x, p.z, Math.atan2(p.fx, p.fz)); b.s = L.entries[q.e].s0 + s; b.tt = wrap(q.t - 4, L.time); ctx.traffic.reseat(b.c, g, s); service.quiet = true; people.fill(b, 8 + Math.floor(rng() * 9)); void t; await new Promise((r) => setTimeout(r, 350)); return true;
    } finally { await ctx.ui?.fade?.(0, 0.6); service.quiet = false; busyFade = false; }
  }
  async function waitSkip(stop, r) { if (busyFade) return; busyFade = true; const p = ctx.player, a = people.benchAt(stop), y = ctx.ground?.standHeight?.(a.x, a.z, 2) ?? p.pos.y; try { p.setControl(false); await ctx.ui?.fade?.(1, 0.4); service.skip(Math.max(0, r.sec - 13)); if (!ctx.state.freezeTime) ctx.tod = (ctx.tod + Math.max(0, r.sec - 13) / 60) % 24; void a; void y; await new Promise((q) => setTimeout(q, 300)); } finally { p.setControl(true); await ctx.ui?.fade?.(0, 0.5); busyFade = false; } }

  // ------------------------------------------------------------------ buses somebody else is driving now
  function stray(dt) {
    for (let i = orphans.length - 1; i >= 0; i--) { const o = orphans[i], v = o.v; o.t += dt; if (v.removed || !o.riders.length) { people.detach(o); orphans.splice(i, 1); v.openT = 0; continue; } const mine = v.driver === 'player'; ease(v, dt); o.sayT -= dt; if (mine && o.sayT <= 0 && !ctx.missions?.speaking) { o.sayT = 6 + rng() * 5; say(pick(STOLEN)); }
      const still = v.speed < 0.5 && o.t > 2; o.stT = still ? (o.stT || 0) + dt : 0; if (o.stT > 0.6) { v.openT = 1; if (v.door > 0.7 && (o.offT = (o.offT || 0) - dt) <= 0) { o.offT = 0.5; const r = o.riders.find((q) => q.st === 'sit' || q.st === 'stand'); if (r) { if (rng() < 0.3) say(pick(STOLEN_OFF)); people.leaveAt(o, r, o.riders.length % 2); } } } else v.openT = 0; if (!mine && !still && o.t > 30 && v.camD > 120) { people.detach(o); orphans.splice(i, 1); } }
  }

  // ------------------------------------------------------------------ frame
  const hail = createRidehail(ctx, { ride, people, say, pick, toast, sfx, money, stat, hud, rng, later });
  function onFoot(dt) {
    const p = ctx.player, I = ctx.input; if (!free()) { if (atStop && p) { p.prompt = null; atStop = null; } return; } let hit = null, bd = 3.2, di = 0, open = null, od = 11; for (const b of service.buses) { if (!b.v || b.dwell?.stage !== 1 || b.dwell.done || b.v.door < 0.6) continue; for (const i of [0, 1]) { const d = near(b, i); if (d < od) { od = d; open = b; } if (d < bd - (i ? 0.5 : 0)) { bd = d; hit = b; di = i; } } }
    nearT -= dt; if (hit) { atStop = 'bus'; p.prompt = { key: 'interact', text: `上车 · ${hit.line.no}路 ${hit.line.name} ¥${FARE}` }; if (I.pressed('interact')) { I.consume('interact'); p.prompt = null; atStop = null; board(hit, di); } return; }
    if (open) { atStop = 'door'; p.prompt = { key: 'move', text: `${open.line.no}路到站了，走到车门口上车 ¥${FARE}` }; return; }   // the bus you waited for: say so, or the only offer on screen is to steal it
    if (nearT <= 0) { nearT = 0.3; const s = api.nearestStop(p.pos.x, p.pos.z, 4.2), r = s && p.speed < 2.5 && !(ctx.wanted?.level > 0) ? service.arrivals(s)[0] : null; onFoot.s = r ? { s, r } : null; } const w = onFoot.s; if (w && w.r.sec > 24 && !ctx.missions?.objective?.timer) { atStop = 'wait'; p.prompt = { key: 'interact', text: `坐下等车 · ${w.r.line.no}路${etaText(w.r.sec)}` }; if (I.pressed('interact')) { I.consume('interact'); p.prompt = null; atStop = null; waitSkip(w.s, w.r); } } else if (atStop) { p.prompt = null; atStop = null; }
  }
  const api = {
    net, lines: net.lines, stops: net.stops, service, people, passenger: ride, hail, get serving() { return ctx.traffic.enabled; }, get riding() { return R?.b || null; }, get bell() { return bell; }, get seatEvent() { return seatEv; }, set seatEvent(e) { seatEv = e; }, ride, orphans, extra,
    arrivals: (s) => service.arrivals(s).map((r) => ({ ...r, text: etaText(r.sec) })), nearestStop(x, z, r = 60) { let b = null, bd = r; for (const s of net.stops) { if (!s.lines.length) continue; const d = Math.hypot(s.x - x, s.z - z); if (d < bd) { bd = d; b = s; } } return b; },
    board, alight: leave, skipTo, waitSkip, say, pick, ease, stats: () => ({ ...service.stats, real: service.buses.filter((b) => b.v).length, ...people.stats() }),
    phoneApp: () => ({ id: 'bus', name: '巴士', icon: 'bus', items: phoneRows() }),
    update(dt) {
      if (dt <= 0) return; if (ctx.state.mode === 'title') return; for (let i = timers.length - 1; i >= 0; i--) if ((timers[i].t -= dt) <= 0) timers.splice(i, 1)[0].fn(); service.update(dt); if (R && ride.s && R.b.v) aboard(dt); else if (R && !ride.s) ended(); if (!R) onFoot(dt); hail.update(dt); live.length = 0; for (const b of service.buses) if (b.v) live.push(b); for (const o of orphans) live.push(o); for (const o of extra) live.push(o); people.update(dt, live); stray(dt); boards?.update(dt);
    },
    dispose() { people.clear(); bays?.removeFromParent(); },
  };
  function phoneRows() { const p = ctx.player?.pos || ctx.focus, l = net.stops.filter((s) => s.lines.length).map((s) => [Math.hypot(s.x - p.x, s.z - p.z), s]).sort((a, b) => a[0] - b[0]).slice(0, 4), out = []; for (const [d, s] of l) for (const r of service.arrivals(s).slice(0, 3)) out.push({ title: `${r.line.no}路 ${r.line.name}`, sub: `${s.name}（${Math.round(d)} 米） · ${etaText(r.sec)} · 点一下导航到站`, action: () => ctx.ui?.setWaypoint?.(s.x, s.z, s.name) }); return out; }
  bus.on('save:loaded', () => { if (R) leave(true); }); bus.on('mission:start', () => { if (busyFade) busyFade = false; });
  return api;
}
