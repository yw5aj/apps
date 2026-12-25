// 代班司机 — drive a real line for a few stops with a real load of opinions. Loop: glide, line up with the yellow box, door, listen, go.
// Smoothness fills the mood, precision and the clock fill the wallet. Three shifts: a shuttle to learn on, a full rush-hour bus, the last double-decker.
import { clamp } from '../../core/util.js';
import { medalOf } from '../missions/barks.js';
import { hold } from '../../actors/traffic_driver.js';
import { SHIFT } from '../buses_text.js';
export const SHIFTS = [
  { id: 0, name: '早班 · 接驳线', no: '港4', from: '邮轮中心', legs: 4, load: 5, time: 1.5, jerk: 0.8, medals: [80, 135, 180], say: '芳姐|港四路，人少路宽。记住：车上每个人，都带着一杯豆浆。' },
  { id: 1, name: '晚高峰 · 海上世界', no: '湾2', from: '居海路口', legs: 5, load: 24, time: 1.25, jerk: 1, medals: [150, 225, 290], say: '芳姐|湾二路，塞满了。刹车踩重一点，后排能走到前排来。' },
  { id: 2, name: '末班 · 双层海景', no: '海3', from: '海上世界', legs: 4, load: 22, time: 1.2, jerk: 1.25, medals: [140, 200, 245], say: '芳姐|双层的，楼上没顶。转弯慢点，别把乘客甩成风筝。' },
];
const MEDAL = ['', '铜', '银', '金'];
export const busdriver = {
  id: 'busdriver', name: '代班司机', kind: 'gig', icon: 'stop', where: 'ferry', desc: '真线路，真乘客。开稳、停准、赶点。三个班次，各有奖牌。', unlock: 'gig:bus', rides: {},
  stages: [{ name: '出车', *run(m, d) {
    const B = m.ctx.buses, k = m.kit, P = m.places, ctx = m.ctx; if (!B?.lines) { m.fail('车队今天放假。'); return {}; } const best = ctx.state.stats ||= {}; d.total = 0; d.on = 0; d.bay = 0; d.stops = 0; d.mood = 0;
    const pickN = yield* m.choice('今天代哪一班？', SHIFTS.map((s) => s.name + (best['bus' + s.id] ? `（${MEDAL[best['bus' + s.id]]}）` : ''))), S = SHIFTS[pickN]; d.shift = S.id; const L = B.lines.find((l) => l.no === S.no), i0 = Math.max(0, L.stops.findIndex((s) => s.key === S.from)), st0 = L.stops[i0], T = ctx.traffic, seat = (st) => { const g = st.link.segs[st.link.lanes - 1], p = T.graph.segAt(g, st.s, {}), o = g.kerb - 1.27 - 0.2; return { x: p.x - p.fz * o, z: p.z + p.fx * o, yaw: Math.atan2(p.fx, p.fz), fx: p.fx, fz: p.fz }; };
    // in the seat within seconds: the bus stands at the first stop with its doors shut
    let faded = false; ctx.ui?.fade?.(1, 0.35)?.then?.(() => { faded = true; }); yield* m.until(() => faded || !ctx.ui?.fade, 1); const p0 = seat(st0); if (k.car) k.unseat(true); k.place(st0.x - Math.sin(st0.yaw) * 2, st0.z - Math.cos(st0.yaw) * 2, st0.yaw); for (const b of B.service.buses) if (b.v && Math.hypot(b.v.pos.x - p0.x, b.v.pos.z - p0.z) < 45) B.service.retire(b); T.clearAround(p0.x, p0.z, 34); yield; T.clearAround(p0.x, p0.z, 34);
    const v = m.car('bus', L.type, p0, { name: `${L.no}路 代班`, color: L.color }); v.livery = 5; k.seat(v); v.autopilot = false; const o = { v, line: L, riders: [], next: i0, dwell: null, mine: null }; B.people.attach(o, S.load); B.extra.push(o); m.later(() => { const i = B.extra.indexOf(o); if (i >= 0) B.extra.splice(i, 1); v.openT = 0; v.autopilot = false; v.kneel = v.sway = 0; B.people.close(o); B.people.detach(o); v.livery = 6; }); ctx.ui?.fade?.(0, 0.5); ctx.cam?.setView?.('far');
    let mood = 0.7, cool = 3, smooth = 0, px = v.vel.x, pz = v.vel.z, ax = 0, az = 0, hot = 0, last = '', ev = { crash: 0 }; const said = (key, force) => { if (cool > 0 && !force) return; cool = 6; const pool = SHIFT[key]; if (!pool) return; let l; do { l = m.rng.pick(pool); } while (l === last && pool.length > 1); last = l; m.dlg.say([l], { prio: 2, queue: false, tag: 'm' }); };
    m.on('vehicle:crash', (e) => { if (e.v !== v && e.other !== v) return; const f = e.impulse ?? 3; if (f < 1.6) return; ev.crash++; mood = clamp(mood - clamp(f * 0.022, 0.03, 0.2)); said('crash', f > 4); }); m.on('horn', (e) => { if (e?.v === v && m.rng() < 0.3) said('honk'); });
    m.guard({ cond: () => k.car !== v, nudge: '芳姐|司机呢？车上二十双眼睛在找你。', grace: 22, hint: '回到驾驶座，不然算收工', fail: 'quit' });
    const feel = () => { // what the passengers feel: speed changes, not speed
      const dt = Math.max(1 / 240, m.dt), nx = (v.vel.x - px) / dt, nz = (v.vel.z - pz) / dt; px = v.vel.x; pz = v.vel.z; if (Math.hypot(nx, nz) > 60) return; const a = 1 - Math.exp(-dt * 6); ax += (nx - ax) * a; az += (nz - az) * a; const s = Math.sin(v.yaw), c = Math.cos(v.yaw), lon = ax * s + az * c, lat = ax * c - az * s, over = Math.max(0, Math.abs(lon) - 3.4) / 4 + Math.max(0, Math.abs(lat) - 4.4) / 5; cool -= dt; B.ease(v, dt); v.load0 = o.riders.length;
      if (over > 0) { mood = clamp(mood - over * dt * 0.42 * S.jerk); smooth = 0; hot += dt; if (hot > 0.22) { hot = -2.5; said(Math.abs(lat) - 4.4 > Math.abs(lon) - 3.4 ? 'turn' : 'jerk'); } } else { hot = Math.min(0, hot + dt); if (v.speed > 4) { smooth += dt; mood = clamp(mood + dt * 0.011); if (smooth > 22) { smooth = 0; mood = clamp(mood + 0.06); said('smooth'); } } } if (v.speed > 17.5) { mood = clamp(mood - dt * 0.02); if (m.rng() < dt * 0.15) said('fast'); } m.meter('乘客心情', mood, { color: mood > 0.6 ? '#7fe3a8' : '#ffd27a', slosh: clamp(over) });
    };
    const lens = (a, b) => { const x = L.stopAt[a], y = L.stopAt[b]; return ((y.s - x.s) % L.len + L.len) % L.len; }, planned = (a, b) => ((L.stopAt[b].t - L.stopAt[a].t) % L.time + L.time) % L.time;
    m.banter([S.say]); yield* serve(st0, i0, true); let left = 0;
    for (let n = 1; n <= S.legs; n++) {
      const i = (i0 + n) % L.stops.length, st = L.stops[i], a = seat(st), t = Math.max(26, planned((i0 + n - 1) % L.stops.length, i) * S.time * 0.92 - 6), clock = m.timer(t, { label: '准点到站', on: () => { m.noTimer(); late = true; said('late', true); } }); let late = false, over = false, hint = 0; o.next = i; const mk = m.mark({ x: a.x, z: a.z, kind: 'objective', label: st.name, r: 5 });
      if (n === S.legs) left = 1; m.progress(n - 1, S.legs, '站');
      for (;;) {
        feel(); const dx = a.x - v.pos.x, dz = a.z - v.pos.z, along = dx * a.fx + dz * a.fz, side = dx * -a.fz + dz * a.fx, D = Math.hypot(dx, dz), face = Math.sin(v.yaw) * a.fx + Math.cos(v.yaw) * a.fz, still = v.speed < 0.55, bay = Math.abs(along) < 7 && side < 2.3 && side > -1.4 && face > 0.86; if (D < 16 && !late) clock.held = true;
        m.show(D < 60 ? `靠边停进黄框 · ${st.name}` : `下一站 · ${st.name}`, mk, D < 40 && face > 0.5 ? along > 1.4 ? `再往前 ${along.toFixed(0)} 米` : along < -1.4 ? `过了 ${(-along).toFixed(0)} 米` : side > 0.6 ? `再贴边 ${side.toFixed(1)} 米` : '位置正好' : `${lens((i0 + n - 1) % L.stops.length, i) > 0 ? Math.round(D) : 0} 米`); m.host.prompt = bay && still ? { key: 'interact', text: '开门' } : null;
        if (bay && still && ctx.input.pressed('interact')) { ctx.input.consume('interact'); const q = Math.max(0, 1 - Math.max(0, Math.abs(along) - 0.7) / 5.5 - Math.max(0, Math.abs(side) - 0.35) / 2.6), onTime = !late, pre = o.riders.length; m.host.prompt = null; m.unmark(mk); const bonus = Math.round(q * 14), fare = Math.round(8 + pre * 0.45), tl = clock.left || 0; m.noTimer(); const sum = Math.round((fare + bonus + (onTime ? 12 + Math.min(8, tl * 0.3) : 0)) * (0.55 + mood * 0.75)); d.total += sum; d.stops++; if (onTime) d.on++; if (q > 0.85) d.bay++; m.toast(q > 0.9 ? '贴边满分' : q > 0.6 ? '停得不错' : '离站台有点远', q > 0.6 ? 'check' : 'dot'); if (q > 0.9) { mood = clamp(mood + 0.05); said('bay', true); } else if (q < 0.4) said('miss', true); else if (onTime && m.rng() < 0.5) said('early'); m.pay(sum, onTime ? '准点到站' : '到站'); m.sfx(onTime ? 'cash' : 'pickup'); m.host.gigScore(m, d.total); d.mood += mood; yield* serve(st, i, false, left); break; }
        if (still && !bay && D < 26 && (hint += m.dt) > 2.4) { hint = -6; m.toast(side > 2.3 ? '太靠外了，往右贴一贴' : along > 0 ? '还没到黄框，再往前一点' : '过头了，慢慢倒回来'); } if (along < -9 && D < 40 && !over) { over = true; mood = clamp(mood - 0.05); said('over', true); } if (v.wrecked || v.removed) { m.fail('car'); return {}; } yield;
      }
    }
    m.noMeter('乘客心情'); const avg = d.stops ? d.mood / d.stops : 0; d.avg = avg; const score = Math.round(d.total), medal = medalOf(score, S.medals); if (medal > (best['bus' + S.id] || 0)) best['bus' + S.id] = medal; yield* m.say([medal === 3 ? '芳姐|乘客打电话来问，能不能天天换你。原来那位听见了。' : medal === 2 ? '芳姐|不错。车还是方的，人还是圆的。' : '芳姐|人都到了，话也都收到了。……有点多。']); return this.settle ? this.settle(d) : busdriver.settle(d);

    /** Doors open, people off, people on, doors shut. The wheel is blocked meanwhile. */
    function* serve(st, i, first, end) {
      v.autopilot = true; hold(v.input); v.openT = 1; m.sfx('hiss'); o.next = i; if (end) for (const r of o.riders) r.to = i; o.dwell = { t: 0, stage: 1, st: 0, i, stop: st }; B.people.open(o, st); if (first) B.people.waits.get(st) || 0; let t = 0, warned = false; const min = first ? 2.2 : 3;
      for (;;) {
        t += m.dt; o.dwell.t += m.dt; hold(v.input); B.ease(v, m.dt); cool -= m.dt; px = v.vel.x; pz = v.vel.z; ax = az = 0; if (end && !o.offs?.length && o.riders.length && t < 13) o.offs = o.riders.filter((r) => r.st === 'sit' || r.st === 'stand').slice(0, 6); const busy = B.people.busy(o, o.dwell) && t < 15; m.show(busy ? '乘客上下车' : '关门，出发', null, `${st.name} · 车上 ${o.riders.length} 人`); const can = t > min && v.door > 0.7; m.host.prompt = can ? { key: 'interact', text: busy ? '关门（还有人）' : '关门' } : null;
        if (can && ctx.input.pressed('interact')) { ctx.input.consume('interact'); if (busy && !warned) { warned = true; mood = clamp(mood - 0.04); m.toast('门夹到书包了，等一等'); } else break; } if (!busy && t > (first ? 5 : 8)) break; yield;
      }
      m.host.prompt = null; B.people.close(o); o.dwell = null; o.next = (i + 1) % L.stops.length; for (const r of o.riders) if (r.to === i) r.to = (i + 2) % L.stops.length; v.openT = 0; m.sfx('hiss', { pitch: 0.85 }); if (o.riders.length > 24 && m.rng() < 0.6) said('full', true); else if (first) said('start', true); for (let q = 0; q < 0.7; q += m.dt) { hold(v.input); B.ease(v, m.dt); yield; } v.autopilot = false; v.input.hold = false; v.input.handbrake = false;
    }
  } }],
  settle: (d) => { const S = SHIFTS[d.shift || 0], sc = Math.round(d.total || 0); return { score: sc, medal: medalOf(sc, S.medals), lines: [['班次', S.name], ['准点', `${d.on || 0} / ${d.stops || 0} 站`], ['贴边满分', (d.bay || 0) + ' 次'], ['乘客心情', Math.round((d.avg ?? (d.stops ? d.mood / d.stops : 0)) * 100) + '%'], ['收入', '¥' + sc]] }; },
};
