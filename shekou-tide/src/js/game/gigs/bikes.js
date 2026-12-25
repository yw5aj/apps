// 小鲸单车 side work: 海边骑行 (a sunset ride or a time trial along the seafront), 小鲸搬运工 (a flatbed, a pile and a frame far away — or a fallen
// row to put back up) and 周三夜骑 (four strangers with bells). Everything rides on ctx.sharedbikes; parked bikes are the real ones from the street.
import { medalOf, clock } from '../missions/barks.js';
import { clamp, wrapPi } from '../../core/util.js';
const REST = { score: 1, medal: 0, money: 0, lines: [['小鲸', '今天休息']] };
const bikes = (m) => m.ctx.sharedbikes?.cyclists ? m.ctx.sharedbikes : null;

/** On a shared bike, one way or another: scan one nearby, or a lent one if the street is empty. */
function* saddle(m, sb, text = '扫码骑走一辆小鲸') {
  if (sb.riding) return; const k = m.kit; if (k.car) { m.show('先下车', null); yield* m.until(() => !k.car, 25); if (k.car) k.unseat(); } const it = sb.nearestItem(k.pos.x, k.pos.z, 45, ['bike'], (i) => !sb.faultOf(i) && Math.abs(i.lean || 0) < 0.5); if (!it) { sb.lend(); return; }
  const mk = m.mark({ x: it.x, z: it.z, kind: 'car', label: '小鲸单车' }); m.show(text, mk); yield* m.until(() => sb.riding, 40); m.unmark(mk); m.show(''); if (!sb.riding) { if (k.car) k.unseat(true); sb.lend(); }
}
/** Keep the rider on two wheels: a fall or a stroll is fine for a while. */
const stayOn = (m, sb) => m.guard({ cond: () => !sb.riding, nudge: '林潮|车呢？车在后面。', grace: 30, hint: '回到单车上', fail: '人走了，车还在看海。' });
const tidy = (m, sb) => m.later(() => { sb.hold(false); sb.freeze(false); });

// ─────────────────────────────────────────────────────────────── 海边骑行
const VIEW = [
  { f: 0.12, name: '滨海公园', say: ['林潮|风是咸的，路是平的。', '小满|（语音）你怎么还没到？', '林潮|在路上。很慢地在路上。'] }, { f: 0.32, name: '艺术中心海边', say: ['钓鱼佬|小声点，它在考虑。', '林潮|谁？', '钓鱼佬|鱼。考虑一上午了。'] }, { f: 0.52, name: '游艇会', say: ['林潮|那么多船，今天没一条出门。', '林潮|我这条有轮子。'] },
  { f: 0.74, name: '太子湾公园', say: ['遛狗的阿姨|慢点骑，夕阳不收超时费。', '林潮|单车收。', '遛狗的阿姨|那你骑快点。'] }, { f: 1, name: '湾口', say: ['林潮|到头了。', '林潮|再往前，就得换船了。'] },
];
export const seaside = {
  id: 'bikeride', name: '海边骑行', kind: 'gig', icon: 'bike', where: 'bikepark', desc: '一条路，一片海，一辆小鲸。慢慢骑，或者跟自己较个劲。', unlock: 'gig:bikeride',
  stages: [{ name: '海边', *run(m, d) {
    const sb = bikes(m); if (!sb) return REST; tidy(m, sb); const T = sb.cyclists.tracks[0], s0 = 1350, s1 = 2550, L = s1 - s0, at = (f, off = 0) => { const p = T.at(s0 + L * f, off); return { x: p.x, z: p.z, yaw: p.yaw }; }; const st = at(0); yield* m.goto(st, { text: '去滨海公园的起点', r: 14, label: '起点', kind: 'gig' });
    const mode = yield* m.choice('今天怎么骑？', ['慢慢骑，看夕阳', '计时挑战', '下次再说'], { secs: 20, def: 0 }); if (mode === 2) return REST; yield* saddle(m, sb); d.mode = mode; const x0 = m.ctx.sharedbikes; void x0; stayOn(m, sb); sb.hold(true); return mode ? yield* trial(m, sb, d, at, L) : yield* sunset(m, sb, d, at, L);
  } }],
  settle: (d) => d.seen ? { score: 100 + d.seen * 40, medal: Math.min(2, d.seen >> 1), lines: [['看过的地方', d.seen + ' / 5']] } : { score: 0 },
};
function* sunset(m, sb, d, at, L) {
  const ctx = m.ctx, t0 = Math.abs(ctx.tod - 17.6) < 1.2 ? ctx.tod : 17.5; ctx.tod = t0; m.kit.weather('clear', 6); let bells = 0, off = 0, tricks = 0; m.on('bike:bell', (e) => { if (e.mine) bells++; }); m.on('bike:trick', (e) => { tricks++; if (e.name === '大撒把') off += parseFloat(e.detail) || 0; }); m.nudge('小满|（语音）不赶时间。真的。糖水给你温着。'); d.seen = 0;
  for (let i = 0; i < VIEW.length; i++) {
    const v = VIEW[i], p = at(v.f), a = i ? VIEW[i - 1].f : 0, mk = m.mark({ ...p, kind: 'gate', label: v.name, last: i === VIEW.length - 1 }); m.progress(i, VIEW.length, '看过');
    while (m.kit.dist(p) > 6.5) { const q = clamp(1 - m.kit.dist(p) / (L * (v.f - a) || 1)); ctx.tod += (t0 + 0.95 * (a + (v.f - a) * q) - ctx.tod) * Math.min(1, m.dt * 0.5); m.show(`沿着海边骑：${v.name}`, mk, sb.riding && m.kit.speed > 7.5 ? '不急，太阳也没急' : '松开脚蹬，它会自己滑一段'); yield; }
    m.unmark(mk); m.sfx('gate'); d.seen++; m.banter(v.say);
  }
  m.progress(5, 5, '看过'); yield* m.wait(1.5); m.show('停下来看一会儿', null, '按住刹车，脚放下来'); yield* m.until(() => m.kit.speed < 0.6, 14); yield* m.wait(2.2); yield* m.say(['林潮|今天的太阳，下班也挺准时。', '小满|（语音）糖水凉了。', '林潮|凉的好喝。']); const falls = sb.rent?.falls || 0;
  return { score: 300 + bells * 5 + Math.round(off * 20) + tricks * 10, medal: falls > 2 ? 2 : 3, money: 180, lines: [['看过的地方', '5 / 5'], ['大撒把', off.toFixed(1) + ' 秒'], ['打铃', bells + ' 下'], ['摔跤', falls ? falls + ' 次' : '没有']] };
}
function* trial(m, sb, d, at, L) {
  const N = 12, G = Array.from({ length: N }, (_, i) => at((i + 1) / N, i % 2 ? 0.7 : -0.7)); sb.freeze(true); yield* m.say(['周教练|单车挑战？好！腿借来了没有？', '林潮|自带的。']); for (const w of ['3', '2', '1']) { m.toast(w, 'count'); m.sfx('count'); m.show('预备……', null, '按住 {boost} 站起来冲，累了就坐下'); yield* m.wait(0.75); } sb.freeze(false); m.toast('走！', 'count'); m.sfx('go');
  const a = m.mark({ ...G[0], kind: 'gate', label: '' }), b = m.mark({ ...G[1], kind: 'gate', label: '', next: true }), gold = L / 7.5, silver = L / 6.6, bronze = L / 4.8; let t = 0; d.seen = 0;
  for (let i = 0; i < N; i++) { Object.assign(a, G[i], { last: i === N - 1 }); b.hidden = i === N - 1; if (i < N - 1) Object.assign(b, G[i + 1]); const ahead = () => { const par = gold * (i + 1 - clamp(m.kit.dist(G[i]) / (L / N))) / N; return par - t; }; while (m.kit.dist(G[i]) > 4.2) { t += m.dt; const q = ahead(); m.show('冲过每个检查点', a, q >= 0 ? `比金牌线快 ${q.toFixed(1)} 秒` : `比金牌线慢 ${(-q).toFixed(1)} 秒`); m.progress(i, N, clock(t)); yield; } m.sfx(i === N - 1 ? 'finish' : 'gate'); d.seen = Math.floor(i / 3); if (i === 5) m.banter(['周教练|一半了！剩下的一半也是路！']); }
  m.progress(N, N, clock(t)); const medal = t <= gold ? 3 : t <= silver ? 2 : t <= bronze ? 1 : 0; yield* m.say([['周教练|骑完就是赢。下次穿短裤。', '周教练|铜的！它也会反光！', '周教练|银牌！腿在笑！', '周教练|金牌！这车是不是没锁速？'][medal]]); return { score: Math.round(1e5 / t), medal, time: t, money: [60, 160, 280, 420][medal], lines: [['用时', clock(t) + '.' + Math.floor(t * 10 % 10)], ['金牌线', clock(gold)], ['摔跤', (sb.rent?.falls || 0) + ' 次']] };
}

// ─────────────────────────────────────────────────────────────── 小鲸搬运工
const DROPS = ['运维阿坤|掉了一辆！它想回家！', '运维阿坤|后面那辆在路上晒太阳。', '运维阿坤|你开车像洗衣机，慢点！'], LOADS = ['运维阿坤|轻拿轻放，刹车我上礼拜刚修的。', '运维阿坤|叠稳点，上回塌了一车。', '运维阿坤|再来一辆，压不坏。……应该。'];
export const mover = {
  id: 'bikemover', name: '小鲸搬运工', kind: 'gig', icon: 'bike', where: 'bikeyard', desc: '单车总往一个地方挤。开小卡把它们搬回框里，叠多高你说了算。', unlock: 'gig:bikemover',
  stages: [{ name: '搬车', *run(m, d) {
    const sb = bikes(m), k = m.kit; if (!sb?.frames) return REST; tidy(m, sb); const P = m.places, y = P.at('bikeyard'); yield* m.goto(y, { text: '去地铁站找运维阿坤', r: 16, label: '小鲸运维', kind: 'gig' }); if (sb.rent) sb.quit('street');
    const pick = yield* m.choice('阿坤：「两件事，你挑一件。」', ['开小卡，把这一堆搬回框里', '把倒掉的单车扶起来', '下次再说'], { secs: 20, def: 1 }); if (pick === 2) return REST; if (k.car && !pick) { k.unseat(); yield* m.wait(0.3); } sb.hold(true); return pick ? yield* upright(m, sb, d) : yield* haul(m, sb, d);
  } }],
  settle: (d) => d.done ? { score: d.done * 20, medal: medalOf(d.done, [3, 6, 9]), lines: [['归位', d.done + ' 辆']] } : { score: 0 },
};
const near = (m, p, r) => m.kit.dist(p) < r;
/** One press of E at something; keeps the prompt honest while it is out of reach. */
function pressed(m, ok, text) { m.host.prompt = ok ? { key: 'interact', text } : null; if (ok && m.ctx.input?.pressed?.('interact')) { m.ctx.input.consume?.('interact'); m.host.prompt = null; return true; } return false; }

function* haul(m, sb, d) {
  const ctx = m.ctx, k = m.kit, P = m.places, props = ctx.props, T3 = ctx.THREE, start = { x: k.pos.x, z: k.pos.z }, fine = (f) => { const D = Math.hypot(f.x - start.x, f.z - start.z), r = P.road(f); return D > 110 && D < 420 && Math.hypot(r.x - f.x, r.z - f.z) < 13; }, F = sb.frames.nearest(start.x, start.z, 420, fine) || sb.frames.nearest(start.x, start.z); if (!F) return REST;
  // the bikes this frame should have are all lying here
  const mine = []; props.eachNear(F.x, F.z, F.half + 1, ['bike'], (it) => { if (mine.length < 6 && !it.away) mine.push(it); }); const slots = mine.map((it) => ({ x: it.x, y: it.y, z: it.z, yaw: it.yaw })), N = mine.length; if (N < 3) return yield* upright(m, sb, d); const road = P.road(start), out = [], heap = P.walk(road, 9), y0 = ctx.ground?.standHeight?.(heap.x, heap.z, 1) ?? 0;
  mine.forEach((it, i) => { const a = i * 2.4, r = 0.5 + i * 0.33; it.home = slots[i]; let x = heap.x + Math.cos(a) * r, z = heap.z + Math.sin(a) * r; if (ctx.colliders.circle(x, z, 0.3, y0 + 0.3, [], 1).some((h) => !h.obj.breakable)) { x = heap.x; z = heap.z; } props.park(it, { x, y: y0 + (i % 3) * 0.05, z, yaw: a, lean: (i % 2 ? 1 : -1) * 1.22 }); });
  let ahead = road; for (let s = 1; s < 18; s++) { ahead = { x: road.x + Math.sin(road.yaw) * s, z: road.z + Math.cos(road.yaw) * s, yaw: road.yaw }; if ((heap.x - ahead.x) * Math.sin(road.yaw) + (heap.z - ahead.z) * Math.cos(road.yaw) < -5.2) break; }                              // the tail a few steps from the pile, never on top of it
  m.car('truck', 'minitruck', ahead, { color: 0xbfdc2a, name: '小鲸运维车' }); const truck = m.cars.truck, stack = [], carried = { it: null, mesh: null }; let sway = 0, vel = 0, sv = 0, drops = 0, tall = 0, carryT = 0, cool = 0;
  const M = new T3.Matrix4(), Q = new T3.Quaternion(), Q2 = new T3.Quaternion(), V = new T3.Vector3(), one = new T3.Vector3(1, 1, 1), Z = new T3.Vector3(0, 0, 1), Y = new T3.Vector3(0, 1, 0), hand = (on) => { const c = ctx.player?.char; c?.setOverlay?.(on ? 'carry' : null); };
  const lift = (it) => { props.take(it); carried.it = it; carried.mesh = sb.draw.loose(); carryT = 0; hand(true); m.sfx('bike_unlock'); }, release = () => { carried.mesh?.free(); carried.it = carried.mesh = null; hand(false); };
  const pushOn = () => { stack.push({ it: carried.it, mesh: carried.mesh, wob: 0 }); carried.it = carried.mesh = null; hand(false); vel += (m.rng() - 0.5) * 1.6; tall = Math.max(tall, stack.length); m.sfx('bike_land'); }, popOff = () => { const s = stack.pop(); carried.it = s.it; carried.mesh = s.mesh; carryT = 0; hand(true); m.sfx('bike_unlock'); };
  const slip = () => { const s = stack.pop(), side = Math.sign(sway) || 1, c = Math.cos(truck.yaw), n = Math.sin(truck.yaw); s.mesh.free(); const x = truck.pos.x - n * 2.4 - c * side * 1.4 * -1, z = truck.pos.z - c * 2.4 + n * side * 1.4 * -1; props.park(s.it, { x, z, yaw: truck.yaw + 1.2 }); props.tumble(s.it, Math.max(2, truck.speed * 0.5), truck.vel.x, truck.vel.z); drops++; sway *= -0.4; vel = 0; cool = 1.2; m.bark('drop', DROPS); m.sfx('bike_crash', { x, z }); };
  m.later(() => { release(); m.host.prompt = null; for (const s of stack.splice(0)) { s.mesh.free(); if (s.it.away) props.park(s.it, s.it.home); } for (const it of mine) if (it.away) props.park(it, it.home); });
  const show = (dt) => { // the joke: a tower of bikes on one spring
    cool -= dt; carryT += dt; if (k.alive(truck)) { const sp = truck.speed, lat = -(truck.yawRate || 0) * (truck.forwardSpeed ?? sp), lon = (sp - sv) / Math.max(dt, 1e-3); sv = sp; const n = stack.length, load = 0.35 + n * 0.12; vel += (-sway * (26 - n * 1.6) - vel * 2.1 + (clamp(lat, -9, 9) * 0.62 + Math.sin(ctx.clock.t * 3.1) * clamp(sp / 9) * 0.5) * load + clamp(lon, -8, 8) * 0.06) * dt; sway = clamp(sway + vel * dt, -0.9, 0.9); if (Math.abs(sway) > 0.4 && n && cool <= 0) slip(); truck.group.updateMatrixWorld();
      stack.forEach((s, i) => { const h = 0.8 + i * 0.185, lean = sway * (0.35 + i * 0.16), flip = i % 2; Q.setFromAxisAngle(Y, flip ? Math.PI + 0.12 * i : -0.09 * i).multiply(Q2.setFromAxisAngle(Z, Math.PI / 2)); Q.premultiply(Q2.setFromAxisAngle(Z, -lean * 0.6)); V.set((flip ? -0.5 : 0.5) + Math.sin(lean) * h * 0.5, h + Math.abs(Math.sin(ctx.clock.t * 11 + i)) * 0.01 * clamp(truck.speed / 8), -0.95 + (i % 3 - 1) * 0.1); s.mesh.set(M.compose(V, Q, one).premultiply(truck.group.matrixWorld)); }); }
    if (carried.mesh) { const p = ctx.player, a = p.yaw, e = Math.min(1, carryT * 4); Q.setFromAxisAngle(Y, a + Math.PI / 2); V.set(p.pos.x + Math.sin(a) * 0.62, p.pos.y + 0.36 * e + 0.02 * Math.sin(ctx.clock.t * 9), p.pos.z + Math.cos(a) * 0.62); carried.mesh.set(M.compose(V, Q, one)); }
  };
  const tail = () => ({ x: truck.pos.x - Math.sin(truck.yaw) * 2.9, z: truck.pos.z - Math.cos(truck.yaw) * 2.9 }), loose = () => mine.filter((it) => !it.away && !it.put), nearest = (l) => l.reduce((b, it) => { const w = props.whereIs(it), D = Math.hypot(w.x - k.pos.x, w.z - k.pos.z); return !b || D < b.d ? { it, d: D, x: w.x, z: w.z } : b; }, null);
  yield* m.say(['运维阿坤|昨晚大家都在这儿下车。', '林潮|那边的框呢？', '运维阿坤|空得能听见回声。']); m.nudge('运维阿坤|搬上来叠好，转弯别像甩毛巾。'); const mk = m.mark({ x: heap.x, z: heap.z, kind: 'car', label: '' }); d.done = 0;
  // ── load, drive, unload: one loop, so any order works and a lost bike can be fetched at any time
  for (;;) {
    const dt = m.dt, l = loose(), foot = !k.car; show(dt); if (!k.alive(truck)) { m.fail('car'); return REST; } const t = tail(), here = near(m, F, 26), left = N - d.done; m.progress(d.done, N, '归位'); m.meter('平衡', 1 - Math.abs(sway) / 0.4, { color: Math.abs(sway) > 0.24 ? '#ff7a59' : '#7fe3d4', bad: 0.35 }); if (!left) break;
    if (carried.it) {
      const free = slots.map((s, i) => ({ ...s, i, d: Math.hypot(s.x - k.pos.x, s.z - k.pos.z) })).filter((s) => !slots[s.i].full).sort((a, b) => a.d - b.d)[0], dT = Math.hypot(t.x - k.pos.x, t.z - k.pos.z); mk.kind = 'objective';
      if (free && free.d < 1.9) { slots[free.i].full = true; const it = carried.it; release(); it.put = true; props.park(it, slots[free.i]); d.done++; m.sfx('bike_lock', { x: it.x, z: it.z }); m.pay(18, '单车归位'); if (d.done === 1) m.bark('in', ['运维阿坤|对，就是这个框。画了三年，第一次有人用。']); }
      else if (here) { mk.x = free.x; mk.z = free.z; m.show('放进白框里', mk); } else { mk.x = t.x; mk.z = t.z; m.show('搬到车斗后面', mk); if (dT < 2.4 && carryT > 0.35) { pushOn(); if (stack.length % 2) m.bark('load', LOADS); } }
      m.host.prompt = null; yield; continue;
    }
    const n = nearest(l), dT = Math.hypot(t.x - k.pos.x, t.z - k.pos.z);
    if (foot && here && stack.length && dT < 3) { mk.x = t.x; mk.z = t.z; m.show('从车斗搬下来', mk); if (pressed(m, true, `搬下来（还有 ${stack.length} 辆）`)) popOff(); }
    else if (n && (n.d < 34 || !stack.length) && !(here && stack.length)) { mk.x = n.x; mk.z = n.z; m.show(foot ? '把单车搬上小卡' : n.d < 40 ? '下车，去搬单车' : '回去捡掉下的那辆', mk, `车上 ${stack.length} 辆，地上 ${l.length} 辆`); if (pressed(m, foot && n.d < 2.2, '搬起来')) lift(n.it); }
    else if (stack.length && !here) { if (foot) { mk.x = truck.pos.x; mk.z = truck.pos.z; m.show('上小卡，开去停放框', mk); } else { mk.x = F.x; mk.z = F.z; m.show('开稳点，送到停放框', mk, drops ? `掉了 ${drops} 次` : '叠得越高，晃得越欢'); } m.host.prompt = null; }
    else if (stack.length) { mk.x = t.x; mk.z = t.z; m.show(foot ? '去车斗后面搬下来' : '停好，下车搬进框里', mk); m.host.prompt = null; }
    else { m.host.prompt = null; }
    yield;
  }
  m.unmark(mk); m.noMeter('平衡'); yield* m.say(drops ? ['运维阿坤|到了。路上那几辆，算它们早退。', '林潮|它们自己跳的。'] : ['运维阿坤|一辆没掉？你以前搬过豆腐？', '林潮|搬过糖水。']); const medal = drops === 0 && tall >= Math.min(5, N) ? 3 : drops <= 2 ? 2 : 1; return { score: d.done * 40 + tall * 15 - drops * 20 + 100, medal, money: 120 + tall * 15 + (drops ? 0 : 80), lines: [['归位', `${d.done} 辆`], ['最高叠到', `${tall} 层`], ['路上掉了', drops ? `${drops} 辆` : '没有']] };
}
function* upright(m, sb, d) {
  const ctx = m.ctx, k = m.kit, props = ctx.props, start = { x: k.pos.x, z: k.pos.z }, used = new Set(), rows = []; for (let i = 0; i < 3; i++) { const from = rows[rows.length - 1]?.F || start, F = sb.frames.nearest(from.x, from.z, 260, (f) => !used.has(f)); if (!F) break; used.add(F); const L = []; props.eachNear(F.x, F.z, F.half + 1, ['bike', 'whalee'], (it) => { if (!it.away && it.state === 0) L.push(it); }); if (L.length < 3) { i--; if (used.size > 12) break; continue; } rows.push({ F, L }); }
  if (!rows.length) return REST; const topple = (r) => { r.L.forEach((it, i) => { it.home = { x: it.x, y: it.y, z: it.z, yaw: it.yaw }; props.park(it, { ...it.home, lean: 1.16 + (i % 3) * 0.05 }); it.fell2 = true; }); m.sfx('bike_crash', { x: r.F.x, z: r.F.z }); }; rows.forEach(topple); const all = rows.flatMap((r) => r.L); m.later(() => { m.host.prompt = null; for (const it of all) if (it.fell2) { it.fell2 = false; if (!it.away) props.park(it, it.home); } });
  const len = rows.reduce((a, r, i) => a + Math.hypot(r.F.x - (rows[i - 1]?.F || start).x, r.F.z - (rows[i - 1]?.F || start).z), 0); yield* m.say(['运维阿坤|昨晚风大，倒了一排又一排。', '林潮|扶一辆多少钱？', '运维阿坤|三块。连着扶，再加。']); m.timer(len / 3.4 + all.length * 1.9 + 14, { label: '早高峰前' }); const mk = m.mark({ x: rows[0].F.x, z: rows[0].F.z, kind: 'objective', label: '' }); let chain = 0, ct = 0, best = 0, tip = 0; d.done = 0; const rising = [];
  while (!m.expired) {
    ct -= m.dt; if (ct <= 0) chain = 0; const L = all.filter((it) => it.fell2 && !it.away && !it.rise); for (const it of [...rising]) { it.rise = Math.min(1, it.rise + m.dt * 4.5); it.lean = it.lean0 * (1 - it.rise * it.rise); props.refresh?.(); if (it.rise >= 1) { rising.splice(rising.indexOf(it), 1); it.rise = 0; it.fell2 = false; props.park(it, it.home); } } if (!L.length && !rising.length) break;
    let b = null, bd = 1e9; for (const it of L) { const D = k.dist(it); if (D < bd) { bd = D; b = it; } } if (b) { mk.x = b.x; mk.z = b.z; m.show('把倒掉的单车扶起来', mk, chain > 1 ? `连扶 ×${chain}` : '一辆接一辆，别停'); if (pressed(m, bd < 2.1 && !k.car, chain > 1 ? `扶起来 ×${chain + 1}` : '扶起来')) { b.lean0 = b.lean; b.rise = 0.01; rising.push(b); d.done++; chain++; best = Math.max(best, chain); ct = 2.6; const y = 3 + Math.min(5, chain >> 1); tip += y; m.pay(y, chain > 2 ? `连扶 ×${chain}` : '扶车'); m.sfx('bike_land', { x: b.x, z: b.z, pitch: 1 + Math.min(0.5, chain * 0.04) }); } } m.progress(d.done, all.length, '扶起'); yield;
  }
  m.unmark(mk); m.noTimer(); const f = d.done / all.length, medal = f >= 1 ? 3 : f > 0.7 ? 2 : f > 0.35 ? 1 : 0; yield* m.say([medal === 3 ? '运维阿坤|整整齐齐。我想拍照。' : '运维阿坤|剩下的我来。你手都黑了。', '林潮|风今晚还来吗？', '运维阿坤|来。它又不用打卡。']); return { score: d.done * 20 + best * 10, medal, money: medal * 40, lines: [['扶起', `${d.done} / ${all.length}`], ['最长连扶', '×' + best], ['小费', '¥' + tip]] };
}

// ─────────────────────────────────────────────────────────────── 周三夜骑
const CALLS = [
  { id: 'bell', text: '领骑喊：打铃！', hint: '按 {horn}', say: ['领骑阿岚|前面有人！一起打铃！', '领骑阿岚|铃声走起！'], secs: 3.2 }, { id: 'hands', text: '领骑喊：大撒把！', hint: '松开踏板和方向，滑起来', say: ['领骑阿岚|下一段，手松开！', '领骑阿岚|别怕，车自己会走！'], secs: 8 }, { id: 'hop', text: '领骑喊：跳一下！', hint: '按 {handbrake}', say: ['领骑阿岚|有砖缝，跳！', '领骑阿岚|预备——跳！'], secs: 3 }, { id: 'sprint', text: '领骑喊：冲到前面！', hint: '按住 {boost}，超过领骑', say: ['领骑阿岚|谁先到下一盏灯？', '领骑阿岚|腿还醒着吗？冲！'], secs: 9 },
];
export const nightride = {
  id: 'bikegroup', name: '周三夜骑', kind: 'gig', icon: 'bike', where: 'bikepark', desc: '四个陌生人，五副铃铛。跟上队伍，听领骑的口令。', unlock: 'gig:bikegroup',
  stages: [{ name: '夜骑', *run(m, d) {
    const sb = bikes(m), k = m.kit, ctx = m.ctx; if (!sb) return REST; tidy(m, sb); const T = sb.cyclists.tracks[0], s0 = 1340, s1 = 2600, st = T.at(s0); yield* m.goto({ x: st.x, z: st.z }, { text: '去滨海公园和夜骑团碰头', r: 14, label: '夜骑团', kind: 'gig' }); if (ctx.tod < 18.6 && ctx.tod > 5) ctx.tod = 19.4; yield* saddle(m, sb);
    sb.cyclists.ambient = false; sb.cyclists.clear(); m.later(() => { sb.cyclists.ambient = true; for (const c of crew) { c.keep = false; c.sprint = false; } }); const who = [['领骑阿岚', 'youth'], ['程序员小谷', 'office'], ['退休的梁伯', 'grandparent'], ['护目镜同学', 'student']], here = () => T.project(k.pos.x, k.pos.z).s, crew = []; for (let i = 0; i < who.length; i++) { const p = sb.cyclists.spawn({ track: T, s: here() + 9 - i * 2.6 + (i > 1 ? 1.2 : 0), dir: 1, off: i % 2 ? -0.75 : 0.75, speed: 0, role: who[i][1], name: who[i][0], keep: true, seed: 71 + i }); p.want = 0; crew.push(p); }
    sb.hold(true); stayOn(m, sb); sb.freeze(true); yield* m.say(['领骑阿岚|规矩就一条：别丢下梁伯。', '退休的梁伯|规矩是我定的，你们别丢下我。', '程序员小谷|我膝盖说它在线，我不太信。']); sb.freeze(false); const lead = crew[0]; let bond = 0.7, call = null, ct = 0, next = 7, ok = 0, asked = 0, heard = false, hop = false, last = null, chat = 16; m.on('bike:bell', (e) => { if (e.mine) heard = true; }); m.on('bike:trick', () => { hop = hop || !sb.riding?.onGround; }); d.done = 0;
    const TALK = [['退休的梁伯|我年轻时骑车去广州。', '护目镜同学|骑了多久？', '退休的梁伯|骑到不年轻。'], ['程序员小谷|我手机说我今天走了零步。', '领骑阿岚|它不认识轮子。'], ['护目镜同学|海那边的灯，是不是也有人在骑？', '领骑阿岚|有。他们也在看我们。']]; let ti = 0, end = false;
    while (!end) {
      const dt = m.dt, s = here(), gap = lead.s - s, sp = k.speed, late = crew.reduce((a, c) => Math.min(a, c.s), 1e9); end = s > s1 - 12;
      // the crew waits for stragglers and never runs away
      crew.forEach((c, i) => { const slot = i * 2.7 + (i > 1 ? 1 : 0), tgt = Math.max(4.4, Math.min(5.6, sp + 0.8)); c.want = clamp(tgt + (s + 6 - slot - c.s) * 0.35, 1.6, call?.id === 'sprint' ? 8.2 : 6.6); c.sprint = call?.id === 'sprint' && c.want > 6; }); void late; const near2 = Math.abs(gap - 3) < 16; bond = clamp(bond + dt * (near2 ? 0.02 : -0.06)); m.meter('队伍', bond, { color: '#bfdc2a', bad: 0.25 });
      if (bond <= 0.01) { m.fail('队伍拐弯了，你没拐。'); return REST; } chat -= dt; next -= dt; const f = clamp((s - s0) / (s1 - s0)); m.progress(Math.round(f * 100), 100, '夜路');
      if (!call && next < 0 && f < 0.93) { do call = CALLS[Math.floor(m.rng() * CALLS.length)]; while (call === last); last = call; ct = call.secs; heard = hop = false; asked++; const L = m.rng.pick ? m.rng.pick(call.say) : call.say[0]; m.nudge(L); m.air0 = 0; }
      if (call) { ct -= dt; const v = sb.riding, r = sb.rent?.ride, done = call.id === 'bell' ? heard : call.id === 'hands' ? (r?.offT || 0) > 0.5 : call.id === 'hop' ? !!v && !v.onGround && r.air > 0.12 : s > lead.s + 1.5; if (call.id === 'bell' && !call.rung) { call.rung = true; crew.forEach((c, i) => { c.answer = 0.2 + i * 0.22; }); } m.show(call.text, null, `${call.hint}（${Math.ceil(Math.max(0, ct))}）`); if (done || ct <= 0) { call.rung = false; if (done) { ok++; d.done = ok; bond = clamp(bond + 0.18); m.sfx('good'); m.toast(['整齐！', '漂亮！', '梁伯鼓掌了'][ok % 3], 'bike'); } else { bond = clamp(bond - 0.05); m.sfx('bad'); } call = null; next = 8 + m.rng() * 5; } }
      else { m.show(gap > 14 ? '跟上夜骑团' : '跟着队伍骑', { x: lead.pos.x, z: lead.pos.z }, gap < -12 ? '你冲太前了，等等梁伯' : ''); if (chat < 0 && ti < TALK.length && next > 3) { chat = 20; m.banter(TALK[ti++]); } } yield;
    }
    for (const c of crew) c.want = 0; m.noMeter('队伍'); yield* m.say(['领骑阿岚|收队！今晚一个没丢！', '退休的梁伯|我说了，规矩是我定的。', '程序员小谷|膝盖下线了。']); const medal = medalOf(ok / Math.max(1, asked), [0.34, 0.6, 0.85]); return { score: 200 + ok * 60 + Math.round(bond * 100), medal: Math.max(1, medal), money: 150 + ok * 25, lines: [['口令', `${ok} / ${asked}`], ['队伍', bond > 0.8 ? '形影不离' : bond > 0.5 ? '有说有笑' : '勉强同行'], ['铃声', '很多']] };
  } }],
  settle: (d) => d.done ? { score: 80 + d.done * 40, medal: 1, lines: [['口令', d.done + ' 次']] } : { score: 0 },
};
void wrapPi;
