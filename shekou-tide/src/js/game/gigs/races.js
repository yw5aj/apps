// 街头赛 ×5 — two on tarmac, one up the hill, one on the water, one on foot. Gates are laid on the real road graph, medals come from the route length.
import { reactions, medalOf, clock } from '../missions/barks.js';
const DEF = [
  { id: 'grid', name: '太子湾方格赛', where: 'grid', desc: '直角弯一个接一个，会甩的人赢。', via: ['grid', 'mall', 'ferry', 'square', 'grid'], step: 105, rivals: ['taxi', 'hatch', 'roadster'], pace: 13.5, rival: 15.5, talk: ['阿豪|这几条街我闭眼开。', '林潮|那你现在睁开，谢谢。', '四眼|导航说：建议认输。'], prize: 600 },
  { id: 'wanghai', name: '望海路冲刺', where: 'square', desc: '从街心公园一路冲到海上世界。', via: ['square', 'culture', 'seapark', 'plaza'], step: 130, rivals: ['sedan', 'roadster', 'sport'], pace: 14.4, rival: 16.5, talk: ['车手阿May|望海路，看海算你输。', '林潮|海又不收费。', '车手阿May|我收。'], prize: 800 },
  { id: 'hill', name: '微波山爬坡', where: 'hotel', desc: '一条小路盘到山顶，弯一个比一个急。', via: ['hotel', 'lookout'], step: 62, rivals: ['hatch', 'suv'], pace: 16.5, r: 9, talk: ['山友老徐|我每天跑步上去，比你快。', '林潮|那你下来跑一次看看？', '山友老徐|下来用滚的。'], prize: 900 },
  { id: 'boat', name: '海湾绕标', where: 'dock', desc: '水面没有刹车，提前想好再转。', boat: true, sea: [[70, 60], [200, 185], [335, 160], [440, 20], [455, -130], [400, -295], [250, -255], [115, -245]], rivals: ['jetski', 'speedboat'], pace: 16.5, r: 15, talk: ['艇长阿芬|浪大的地方，胆子要更大。', '林潮|浪小的地方呢？', '艇长阿芬|油门更大。'], prize: 1000 },
  { id: 'foot', name: '滨海晨跑', where: 'jog', desc: '用脚跑。体力会见底，留一口气给终点。', foot: true, walk: true, pace: 5.1, r: 5, talk: ['周教练|今天不送糖水？那就跑！', '林潮|我就是路过。', '周教练|路过也算热身！三、二——'], prize: 500 },
];
export const races = DEF.map((D) => ({
  id: 'race:' + D.id, name: D.name, kind: 'gig', race: D.id, icon: 'race', where: D.where, desc: D.desc, unlock: 'race:' + D.id, rides: { boat: ['speedboat', {}], car: ['hatch', {}] },
  stages: [
    { name: '起点', *run(m, d) {
      const P = m.places, k = m.kit, s = D.boat ? { ...P.sea(...D.sea[0], 10), yaw: 0.6 } : D.foot ? jogLine(m)[0] : P.road(D.via[0], P.at(D.via[1])), own = k.car && !!k.car.isBoat === !!D.boat && !k.car.spec?.pedal && k.alive(k.car);
      if (k.dist(s) > 30 || (!D.foot && !own)) m.cut(); if (!D.boat) m.ctx.traffic?.clearAround?.(s.x, s.z, 28);       // straight to the line in whatever you came in; the commute is not the race
      if (D.foot) { if (k.car) k.unseat(true); if (k.dist(s) > 6) k.place(s.x, s.z, s.yaw); }
      else if (own) { if (k.dist(s) > 12) k.place(s.x, s.z, s.yaw); }
      else { const key = D.boat ? 'boat' : 'car'; if (k.car) k.unseat(true); m.car(key, D.boat ? 'speedboat' : 'hatch', s, {}); k.seat(m.cars[key]); if (!D.boat) m.nudge('小满|没车？借你一辆蚝仔，别还得太难看。'); }
      m.show('听他把话说完', null); yield* m.say(D.talk); d.ready = true;
    } },
    { name: '比赛', *run(m, d) {
      const P = m.places, k = m.kit; let G; const R = D.foot ? null : reactions(m, () => '小满', { every: 12 }); m.later(() => {});
      if (D.boat) G = D.sea.slice(1).map(([x, z]) => P.sea(x, z, 14)); else if (D.foot) G = jogLine(m).slice(1); else G = P.gates(P.routeVia([k.pos, ...D.via.slice(1).map((n) => P.at(n))]), D.step);
      for (let i = 0; i < G.length; i++) { const a = i ? G[i - 1] : k.pos; G[i].yaw ??= Math.atan2(G[i].x - a.x, G[i].z - a.z); } let L = 0, prev = k.pos; for (const g of G) { L += Math.hypot(g.x - prev.x, g.z - prev.z); prev = g; } const riv = [];
      if (D.foot) { const n = m.npc('coach', { role: 'runner', x: k.pos.x + 1.5, z: k.pos.z, yaw: k.yaw, anim: 'run', name: '周教练' }); if (n) riv.push(runner(m, n, G, 4.75)); } else (D.rivals || []).forEach((t, i) => { const s = Math.sin(k.yaw), c = Math.cos(k.yaw), q = { x: k.pos.x - s * (8 + i * 7) + c * (i % 2 ? 2 : -2), z: k.pos.z - c * (8 + i * 7) - s * (i % 2 ? 2 : -2), yaw: k.yaw }, v = m.tempCar(t, D.boat ? { ...P.sea(q.x, q.z, 6), yaw: k.yaw } : q, { driver: 'ai' }); if (v) riv.push({ v, speed: (D.rival || D.pace + 1.5) + i * 1.2 }); });
      m.guard({ cond: () => !D.foot && !k.car, nudge: '小满|车在后面呢！', grace: 20, hint: '回到车上', fail: '人走了，车还在原地。' }); const boats = D.boat ? riv.map((q) => ({ ...q, i: 0 })) : [];
      if (D.boat) m.guard({ cond: () => { for (const b of boats) { const g = G[Math.min(G.length - 1, b.i)]; if (!k.alive(b.v)) continue; k.steer(b.v, g.x, g.z, b.speed); if (Math.hypot(b.v.pos.x - g.x, b.v.pos.z - g.z) < 18) b.i++; } return false; } }); if (D.foot) m.guard({ cond: () => { for (const q of riv) q.step(); return false; } });
      const res = yield* m.race(G, { r: D.r || 11, rivals: riv, water: D.boat || D.foot, text: D.foot ? '跑过每个检查点' : '冲过每个检查点', speed: D.pace, on: () => R?.quiet(3) }); if (!res) return; const gold = L / D.pace, medal = res.time <= gold && res.place === 1 ? 3 : res.time <= gold * 1.2 && res.place <= 2 ? 2 : res.time <= gold * 1.6 ? 1 : 0;
      yield* m.say([['小满|跑完了！跑完就不算白跑。', '小满|铜的！可以垫桌脚！', '小满|银牌！离金的就差一个弯！', '小满|金牌！我截图了！发了！'][medal]]); void medalOf; return { score: Math.round(1e5 / res.time), medal, time: res.time, money: Math.round(D.prize * [0.15, 0.4, 0.7, 1][medal]), lines: [['用时', clock(res.time) + '.' + Math.floor(res.time * 10 % 10)], ['名次', `${res.place} / ${riv.length + 1}`], ['金牌线', clock(gold)], ['银牌线', clock(gold * 1.2)]] };
    } },
  ],
}));
/** the seafront path, a gate every 50 m: fixed, so times can be compared */
function jogLine(m) { const P = m.places, p = (m.ctx.MAP?.paths || []).find((q) => q.id === 7)?.pts, out = []; if (!p) { const a = P.at('jog'); for (let i = 0; i < 9; i++) out.push({ x: a.x + Math.sin(i) * 25, z: a.z + Math.cos(i) * 25, yaw: 0 }); return out; } for (let i = 0; i <= 8; i++) out.push(P.along(p, 235 + i * 50)); return out; }
/** a person on foot as a rival: same shape as a car for the race step */
function runner(m, n, G, speed) { const pos = { x: m.kit.pos.x + 1.5, z: m.kit.pos.z, y: 0 }, v = { pos, vel: { x: 0, z: 0 }, input: {}, health: 100, npc: true }; let i = 0; m.kit.alive.call; return { v, speed, step() { const g = G[i]; if (!g) return; const dx = g.x - pos.x, dz = g.z - pos.z, d = Math.hypot(dx, dz); if (d < 3) { i++; return; } const s = Math.min(d, speed * m.dt); pos.x += dx / d * s; pos.z += dz / d * s; if (n.moveTo) n.moveTo(pos.x, pos.z, 'run'); else { const q = m.kit.npcPos(n); if (q) { q.x = pos.x; q.z = pos.z; } if (n.group) n.group.rotation.y = Math.atan2(dx, dz); } } }; }
