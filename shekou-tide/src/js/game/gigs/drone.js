// 潮送飞手 — fly the lunch. Six hand-made routes and a night shift that ends when the clock does. The run itself is scored in drones_routes.js.
import { medalOf, clock } from '../missions/barks.js';
import { ROUTES, RouteRun, makeTarget, layGates, corridorGates } from '../drones_routes.js';
import { MENU, NOTES, THANKS, CRASH, WOW } from '../drones_notes.js';
const NIGHT = [2500, 6000, 11000], PAY = [60, 160, 300, 520];
/** Medals of the six routes and the night shift, packed two bits each into one number of the save. */
export const readMedals = (ctx) => { const v = ctx.state.stats?.droneMedals || 0; return Array.from({ length: 7 }, (_, i) => Math.floor(v / 4 ** i) % 4); };
function keep(ctx, i, medal, score) { const S = ctx.state.stats, m = readMedals(ctx), k = 'droneBest' + i, best = !(S[k] >= score); if (best) S[k] = Math.round(score); if (medal > m[i]) { m[i] = medal; S.droneMedals = m.reduce((a, x, j) => a + x * 4 ** j, 0); } return best; }

export const drone = {
  id: 'drone', name: '潮送飞手', kind: 'gig', icon: 'delivery', where: 'dronepad', desc: '小潮飞送缺飞手。六条航线，一个夜班。汤不能洒，楼不能撞，人不能偷看。',
  stages: [{ name: '飞', *run(m, d) {
    const { ctx } = m, D = ctx.drones, P = D?.pilot; if (!P) { yield* m.say(['小满|今天不飞，全体充电。']); return { score: 0 }; } const k = m.kit; if (k.car) k.unseat(true);
    let i = d.route ?? D.pick; D.pick = undefined; if (i === undefined) { const md = readMedals(ctx), L = ROUTES.map((r, q) => `${r.name}（${r.tag}）${['', ' 铜', ' 银', ' 金'][md[q]]}`); i = yield* m.choice('今天飞哪一单？', [...L, '夜班不收工']); } d.route = i;
    m.later(() => { D.run?.dispose?.(); D.run = null; P.windAdd = 0; if (P.active) P.end(); if (d.v) { k.release(d.v); d.v = null; } }); const talk = (l) => m.banter(l), react = () => { let cool = 3; m.on('drone:bump', (e) => { if (e.v > 3.5 && cool <= 0) { cool = 9; m.bark('crash', CRASH.map((t) => '小满|' + t)); } }); m.on('drone:near', (e) => { if (cool <= 0 && e.points > 85) { cool = 11; m.bark('wow', WOW.map((t) => '小满|' + t)); } }); return () => { cool -= m.dt; }; }, tick = react();
    if (i >= ROUTES.length) return yield* night(m, d, D, P, tick, talk);
    const R = ROUTES[i], pad = D.sites.pads.find((p) => p.id === R.pad); m.sfx('ui_ok'); P.begin({ pad, parcel: true, mode: 'job' }); P.windAdd = R.wind;
    let T = R.target; if (T.bus) { d.v = busOnRound(m); T = { vehicle: d.v, name: '巴士车顶', r: 1.2, long: 2.6 }; } else if (T.boat) { d.v = boatOnRound(m); T = { vehicle: d.v, name: '明珠号船顶', r: 1.3, long: 1.6 }; }
    const run = D.run = new RouteRun(ctx, P, { gates: layGates(ctx, R.gates), target: makeTarget(ctx, D.space, D.sites, T), par: R.par }); m.dlg.say([`${R.who.split(' · ')[1]}|${R.note}`], { prio: 1, tag: 'm' });
    const mk = m.mark({ x: 0, z: 0, y: 0, kind: 'delivery', label: '', water: true, hidden: false, ring: 0.01 }); aim(mk, run); P.aim = Math.atan2(run.gates[0].x - P.s.x, run.gates[0].z - P.s.z);
    while (P.active && P.s.landed) { run.t = 0; m.show('{jump} 起飞', mk, R.item + ' → ' + R.who); d.v && steer(m, d); yield; }
    let r = null; while (!r) { if (!P.active) { m.fail('quit'); return; } d.v && steer(m, d); tick(); r = run.update(m.dt); aim(mk, run); hud(m, run, P, mk, `${R.name} · ${clock(run.t)}`); if (d.v && !k.alive(d.v)) { m.fail('收货的开走了。下一班见。'); return; } yield; }
    m.noMeter('汤'); m.sfx('deliver'); m.noProgress(); const medal = medalOf(r.score, R.medals), first = keep(ctx, i, medal, r.score); if (run.target.kiosk) D.fleet.boxes[run.target.kiosk.index].wait = 0; P.take(); if (run.target.kiosk) { const b = D.fleet.boxes[run.target.kiosk.index]; b.parcel = 1; b.sink = 1; b.cell = 4; b.wait = 1; }
    m.show('漂亮，收工', null); yield* m.say([`${R.who.split(' · ')[1]}|${m.rng.pick(THANKS[medal])}`]); return { score: r.score, medal, money: PAY[medal], lines: card(r, run, R.medals, first) };
  } }],
  settle(d) { return d.night ? { score: d.score || 0, medal: medalOf(d.score || 0, NIGHT), money: 0, lines: [['送达', `${d.n || 0} 单`], ['总分', String(d.score || 0)]] } : { score: 0 }; },
};
function aim(mk, run) { const g = run.goal; mk.x = g.x; mk.y = g.y; mk.z = g.z; }
function hud(m, run, P, mk, sub) { const left = run.gates.length - run.i, T = run.target, near = !left && Math.hypot(T.x - P.s.x, T.z - P.s.z) < 12; m.show(P.s.landed && P.p && !P.p.ground ? '包裹挂在边上了，升起来重新对准' : left ? '穿过光圈' : P.canDrop ? '对准了就放，{interact} 松绳' : near ? '慢慢降，让包裹先碰到落点' : `送到${T.name}`, mk, sub); m.progress(run.i, run.gates.length, '光圈'); m.meter('汤', run.health, { color: '#ffd27a', bad: 0.35, slosh: P.p?.slosh || 0 }); }
const card = (r, run, md, best) => [['用时', clock(r.t)], ['落点', r.off < 0.32 ? '正中靶心' : `偏 ${(r.off * 100).toFixed(0)} 厘米`], ['汤还剩', Math.round(r.health * 100) + '%'], ['光圈', `${run.passed} / ${run.gates.length}`], ['空中加分', String(r.air)], ['总分', r.score + (best ? ' 新纪录' : '')], ['金牌线', String(md[2])]];

// ── moving customers ──
const LOOP = [[-262, 40], [-330, 0], [-390, 45], [-330, 130], [-262, 40]];
function busOnRound(m) { const P = m.places, a = P.road({ x: -262, z: 20 }, { x: -200, z: -60 }), v = m.kit.spawn('bus', a, { driver: 'ai', name: '老梁的巴士' }); if (v) { v.invincible = true; const far = [P.at('mall'), P.at('square'), P.at('grid'), P.at('culture')]; m.kit.drive(v, P.routeVia([a, { x: -350, z: 190 }, ...far, a]), { speed: 6.2, mode: 'normal', loop: true, stop: false }); } return v; }
const SEA = [[262, 74], [306, 50], [334, 20], [348, -16], [330, 34], [288, 68]];
function boatOnRound(m) { const s = m.places.sea(300, 52, 9), v = m.kit.spawn('oldboat', { x: s.x, z: s.z, yaw: Math.PI / 2 }, { driver: 'ai', name: '明珠号' }); if (v) v.invincible = true; return v; }
function steer(m, d) { const v = d.v; if (!v?.isBoat) return; d.leg ??= 0; const q = SEA[d.leg % SEA.length]; m.kit.steer(v, q[0], q[1], 2.6); if (Math.hypot(v.pos.x - q[0], v.pos.z - q[1]) < 14) d.leg++; }

// ── night shift ──
function* night(m, d, D, P, tick, talk) {
  const { ctx } = m, S = D.sites; d.night = true; d.n = 0; d.score = 0; let pad = S.pads[m.rng.int(0, S.pads.length - 1)], from = pad; P.begin({ pad, parcel: true, mode: 'job' }); const T = m.timer(75, { label: '下班倒数' }), mk = m.mark({ x: 0, z: 0, y: 0, kind: 'delivery', label: '', water: true, ring: 0.01 }); T.held = true; talk(['小满|夜班规矩：送一单，加一段时间。', '小满|电不够就回起降坪，落稳自动换。']);
  for (;;) {
    const L = S.kiosks.filter((q) => q !== from).sort((a, b) => Math.hypot(a.x - P.s.x, a.z - P.s.z) - Math.hypot(b.x - P.s.x, b.z - P.s.z)), kiosk = L[Math.min(L.length - 1, 1 + m.rng.int(0, Math.min(5, 2 + d.n)))], dist = Math.hypot(kiosk.x - P.s.x, kiosk.z - P.s.z), gates = layGates(ctx, corridorGates(D.space, from.top ? from : pad, kiosk, dist > 260 ? 3 : 2)); P.windAdd = Math.min(0.42, d.n * 0.04); const run = D.run = new RouteRun(ctx, P, { gates, target: makeTarget(ctx, D.space, S, { kiosk }), par: 20 + dist / 9 }); m.dlg.say([`${kiosk.name}的客人|备注：${m.rng.pick(NOTES)}`], { prio: 1, tag: 'm' }); let r = null;
    while (!r) { if (!P.active) return drone.settle(d); if (!P.s.landed || run.t > 0.2) T.held = false; if (T.left <= 0) { m.sfx('finish'); const s = drone.settle(d); if (s.medal) keep(ctx, 6, s.medal, s.score); m.show('下班', null); yield* m.say([d.n > 5 ? '小满|你这哪是飞手，你是候鸟。' : '小满|下班！把无人机哄睡着再走。']); return { ...s, money: 40 * d.n + Math.round(d.score / 20) }; } tick(); r = run.update(m.dt); aim(mk, run); hud(m, run, P, mk, `第 ${d.n + 1} 单 · ${d.score} 分`); yield; }
    d.n++; d.score += r.score; const more = Math.round((13 + dist / 13 + r.precision / 70) * Math.max(0.6, 1.05 - 0.05 * d.n)); m.addTime(more); m.sfx('deliver'); m.toast(`送达 +${r.score}，加 ${more} 秒`, 'check'); { const b = D.fleet.boxes[kiosk.index]; b.parcel = 1; b.sink = 1; b.wait = 2; } run.dispose(); P.take(); from = kiosk;
    pad = S.pads.slice().sort((a, b) => Math.hypot(a.x - P.s.x, a.z - P.s.z) - Math.hypot(b.x - P.s.x, b.z - P.s.z))[d.n % 2]; D.fleet.reserve(pad); const back = D.run = new RouteRun(ctx, P, { gates: layGates(ctx, corridorGates(D.space, kiosk, pad, 2)), target: makeTarget(ctx, D.space, S, { pad }), par: 40 }); let home = null;
    while (!home && T.left > 0) { if (!P.active) return drone.settle(d); tick(); home = back.update(m.dt); aim(mk, back); m.show(back.i < back.gates.length ? `回${pad.name}取下一单` : '落到坪上，换电取餐', mk, `已送 ${d.n} 单 · ${d.score + back.points} 分`); m.progress(back.i, back.gates.length, '光圈'); yield; } d.score += back.points; back.dispose(); D.run = null;
    if (T.left > 0) { P.s.battery = 1; P.give(); P.mark(); m.sfx('pickup'); m.toast('电满了，新的一单挂好了', 'package'); m.addTime(6); from = pad; }
  }
}
