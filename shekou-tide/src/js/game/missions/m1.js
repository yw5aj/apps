// 1 靠岸 — verb: get going. Learn walk → drive → drift by doing. Loop: aim at the next bend, keep the tired engine singing.
import { shots, reactions, medalOf, clock, par } from './barks.js';
export default {
  id: 'm1', rides: { van: ['van', { color: 0xd9d2c0, name: '小面' }] }, name: '靠岸', desc: '回蛇口的第一天。接你的人没来，车来了。', where: 'ferry', tod: 17.9,
  stages: [
    { name: '下船', *run(m, d) {
      const P = m.places, k = m.kit, f = P.at('ferry'), van = P.road(f, P.at('grid')), side = van.yaw + Math.PI / 2;
      m.ctx.tod = 17.9; k.clearWanted();
      m.car('van', 'van', van, { color: 0xd9d2c0, name: '小面' });
      const s = P.walk({ x: van.x - Math.sin(van.yaw) * 20 - Math.sin(side) * 7, z: van.z - Math.cos(van.yaw) * 20 - Math.cos(side) * 7 }, 10); k.place(s.x, s.z, k.face(s, van));
      yield* m.talk(['小满|喂，阿潮？我是小满，来接你的。', '林潮|好，你在哪？', '小满|我在送外卖。', '林潮|……那谁来接我？', '小满|你。车在路边，白色那辆。'], { shots: shots(s, k.face(s, van), { dur: 4 }) });
      const b = m.banter(['林潮|白色？这明明是黄的。', '小满|以前是白的。', '林潮|钥匙呢？', '小满|不用。它自己也不想停着。']);
      yield* m.board('van', '走过去，上车'); d.t0 = m.time; yield* m.until(() => b.done, 3);
    } },
    { name: '小面', ride: 'van', *run(m, d) {
      const P = m.places, k = m.kit, R = reactions(m, () => '小满'); const goal = P.at('bingji'), route = P.route(k.pos, goal), L = P.len(route);
      d.t0 ??= m.time; let eng = 1, stall = 0, stalls = 0, coins = 0, honk = false;
      m.sfx('engine_start'); const tip = m.ctx.input?.device === 'touch' ? '右侧踏板加油，左侧转向' : 'W 油门，A / D 转向';
      m.banter(['小满|先给油。它起步要哄一哄。', '小满|慢了它会熄火，所以别慢。', '林潮|这也叫车？', '小满|炳叔说，这叫有性格。']);
      const tick = (o) => {                                                    // the engine only stays happy while moving
        R.tick(); if (!k.car) return; if (stall > 0) { stall -= m.dt; k.car.input.throttle = 0; if (m.ctx.input?.pressed?.('interact') || m.ctx.input?.pressed?.('horn')) stall = 0; m.host.prompt = stall > 0 ? { key: 'interact', text: '拍一下仪表台' } : null; if (stall <= 0) { eng = 1; m.host.prompt = null; m.sfx('engine_start'); if (o) o.sub = tip; } }
        else { eng = Math.max(0, Math.min(1, eng + (k.speed > 7 ? 0.35 : -0.085) * m.dt)); if (eng === 0) { stall = 2.4; stalls++; m.sfx('stall'); m.nudge(stalls === 1 ? '小满|熄了吧？拍一下仪表台，别跟它客气。' : '小满|再拍。轻点，它记仇。'); } }
        m.meter('小面的心情', eng, { color: '#ffd27a', bad: 0.3 });
      };
      m.later(() => { m.host.prompt = null; });
      // bottle caps lead the eye round the first bends
      const line = []; for (let s = 45; s < Math.min(L * 0.42, 420); s += 26) line.push(P.along(route, s)); const caps = line.map((c) => m.mark({ x: c.x, z: c.z, kind: 'cap', label: '', mesh: 'cap', mini: false }));
      const grab = () => { for (const c of [...caps]) if (k.dist(c) < 4.5) { caps.splice(caps.indexOf(c), 1); m.unmark(c); coins++; m.sfx('cap', { pitch: 1 + coins * 0.05 }); m.pay(5, '路上的瓶盖'); if (coins === 3) m.bark('caps', ['小满|瓶盖别漏！那是我撒的路标。']); } };
      const mid = P.along(route, L * 0.4), late = P.along(route, L * 0.72);
      if (!d.mid) yield* m.goto(mid, { text: '开去炳记糖水', sub: tip, r: 16, car: 'van', label: '炳记方向', back: '回到小面上', while: () => { tick(m.objective); grab(); } });
      if (!d.mid) { d.mid = true; m.host.checkpointNow(m); }
      // complication: the drift lesson and a rival who parks like punctuation
      const gj = m.tempCar('sport', P.along(route, L * 0.4 + 60), { color: 0xff5a2a, driver: 'ai' }); if (gj) k.drive(gj, P.route(gj.pos, goal), { speed: 13, mode: 'normal' });
      m.banter(['小满|前面右手边，看见那辆橙色跑车没？', '小满|那是高俊。海珀置业的二老板。', '林潮|他为什么压着两条道？', '小满|他说这叫「占据赛道」。', '高俊|慢就是快！各位，慢就是快！', '林潮|他在跟谁说话？', '小满|耳机。也可能是自己。']);
      const off = m.on('drift', () => { d.drifted = true; });
      yield* m.goto(late, { text: '转弯时按住手刹，甩过去', sub: m.ctx.input?.device === 'touch' ? '按住「漂移」再打方向' : '空格 = 手刹漂移', r: 16, car: 'van', back: '回到小面上', while: () => { tick(); grab(); if (!honk && k.stars > 0) { honk = true; m.nudge('小满|才回来十分钟，巡防就认识你了。'); } } }); off();
      if (d.drifted) m.bark('dr', ['小满|可以啊！船就是这么开的吧？']); else m.bark('dr', ['小满|没甩？行，稳。以后端碗用得上。']);
      // last call: the pot is closing
      const rest = P.len(P.route(k.pos, goal)); const T = m.timer(Math.max(26, par(rest, 13) + 14), { label: '最后一碗', on: () => { d.late = true; m.nudge('炳叔|七点了。……算了，我把钟拨慢一点。'); m.noTimer(); } });
      m.banter(['炳叔|喂！人呢？锅里剩最后一碗。', '林潮|炳叔？你给我留着！', '炳叔|七点整倒掉。规矩就是规矩。', '小满|他说倒掉，从来没倒过。', '炳叔|小满，我听得见。']);
      const door = P.road(goal); yield* m.goto(door, { text: '七点前赶到炳记', r: 13, stop: true, car: 'van', kind: 'objective', label: '炳记糖水', back: '回到小面上', while: () => { tick(); grab(); } });
      d.left = d.late ? 0 : T.left; m.noTimer(); m.noMeter('小面的心情'); m.host.prompt = null; d.stalls = (d.stalls || 0) + stalls; d.coins = (d.coins || 0) + coins; d.t1 = m.time;
    } },
    { name: '炳记糖水', at: 'bingji', *run(m, d) {
      const P = m.places, k = m.kit, b = P.at('bingji'), a = P.walk(b, 8); m.npc('bing', { role: 'bing', x: a.x, z: a.z, yaw: k.face(a, k.pos), anim: 'wave', name: '炳叔' });
      yield* m.goto(a, { text: '下车，去见炳叔', foot: true, r: 3.4, label: '炳叔' });
      yield* m.talk(['炳叔|回来了？', '林潮|回来了。', '炳叔|瘦了。黑了。头发谁剪的？', '林潮|我也想你，炳叔。', '炳叔|坐。碟子用完了，拿这个盖子垫着。', '林潮|这是饼干盒的盖子吧？盒子呢？', '炳叔|丢了。四十年前。喝你的。',
        '林潮|就我一个人，怎么摆了四只碗？', '炳叔|……习惯。', '炳叔|对了，月底关门。', '林潮|什么？为什么？', '炳叔|门是我的，想关就关。', '小满|他跟谁都这么说，没人信。', '林潮|那艘船，以前离海这么远吗？', '炳叔|喝你的。凉了就不是糖水，是水。'], { npc: m.npcs.bing, shots: shots(a, k.face(a, k.pos)) });
      d.t1 ??= m.time; d.t0 ??= 0; d.coins ??= 0; d.stalls ??= 0; const time = d.t1 - d.t0, score = Math.round(1000 - Math.max(0, time - 60) * 3 + (d.left > 0 ? 250 : 0) + d.coins * 15 - m.stats.crash * 12 + (d.drifted ? 100 : 0) - d.stalls * 30);
      return { score, medal: medalOf(score, [0, 950, 1240]), money: 300, lines: [['车程', clock(time)], ['瓶盖路标', d.coins + ' 个'], ['小面闹脾气', d.stalls + ' 次'], ['赶上最后一碗', d.left > 0 ? '赶上了' : '钟拨慢了']], unlocks: ['van', 'gig:waimai'] };
    } },
  ],
};
