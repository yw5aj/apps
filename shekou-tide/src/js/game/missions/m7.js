// 7 拦路 — verb: get in the way. Three trucks, three different answers: ram it, fool it, wave it down.
import { shots, reactions, medalOf, clock } from './barks.js';
const FAR = 700;
export default {
  id: 'm7', rides: { van: ['van', { color: 0xd9d2c0, name: '小面' }] }, name: '拦路', desc: '天亮之前，三辆泥头车开向炳记。拦住它们。', where: 'bingji', tod: 4.9,
  stages: [
    { name: '第一辆：撞', *run(m, d) {
      const P = m.places, k = m.kit, b = P.at('bingji'); m.ctx.tod = 4.9; if (!k.car) m.car('van', 'van', P.road(k.pos), { color: 0xd9d2c0, name: '小面' });
      yield* m.say(['小满|五点差五分！第一辆已经出发了！', '芳姐|我的人在路上，你先顶住。', '炳叔|吵什么。我在搓丸子。', '林潮|炳叔，有人要来拆店！', '炳叔|让他们排队。']); if (m.cars.van) yield* m.board('van', '上车');
      d.t0 = m.time; const R = reactions(m, () => '小满', { every: 11 }), v = truck(m, 'square', b, 9.5); if (!v) return; const near = approach(m, v, b, d);
      m.banter(['司机甲|我就是个开车的，别难为我啊！', '林潮|那你停下！', '司机甲|停下要扣钱的！', '小满|撞它屁股，别撞脸，脸硬。', '高俊|各位！今天我们拆的不是店，是边界！']);
      const ok = yield* m.ram(v, { hits: 3, label: '第一辆', text: '撞停第一辆泥头车', while: () => { R.tick(); near(); }, onHit: (n, N) => { if (n < N) k.drive(v, P.route(v.pos, b), { speed: 9.5 - n * 2, mode: 'normal' }); if (n < N) m.bark('t1', ['司机甲|哎！我车贷还没还完！', '司机甲|好好说话行不行！', '司机甲|你这面包车是铁打的？']); } });
      if (!ok) return; k.halt(v); m.noMeter('离炳记'); m.sfx('hiss'); yield* m.say(['司机甲|行行行，我停。正好没吃早饭。', '林潮|前面左转，炳记，报我名字。', '司机甲|……那不就是我要拆的店？', '林潮|所以先吃再说。']); d.one = m.time - d.t0;
    } },
    { name: '第二辆：骗', anyRide: 'van', *run(m, d) {
      const P = m.places, k = m.kit, b = P.at('bingji'), zone = P.road('roadworks'), R = reactions(m, () => '小满', { every: 12 }), v = truck(m, 'grid', b, 10); if (!v) return; let hooked = false, cold = 0, t = 0, met = false; const near = approach(m, v, b, d, () => !hooked), mk = m.mark({ x: v.pos.x, z: v.pos.z, kind: 'danger', label: '第二辆' }), mz = m.mark({ x: zone.x, z: zone.z, kind: 'objective', label: '修路工地', hidden: true });
      m.banter(['小满|第二个司机是新手，只会跟导航。', '小满|他导航坏了，现在谁带路他跟谁。', '林潮|那我带路。', '小满|开到他前面，按喇叭，热情一点。', '小满|南海大道在修路，进去就出不来。']); let honk = false; m.on('horn', () => { honk = true; });
      for (;;) {
        t += m.dt; R.tick(); if (!k.alive(v)) break; mk.x = v.pos.x; mk.z = v.pos.z; const s = k.seenFrom(v), front = s.ahead > 5 && s.dist < 42 && Math.abs(s.side) < 22, h = honk || m.ctx.input?.pressed?.('horn'); honk = false;
        if (!hooked) { near(); m.show('开到第二辆前面，按喇叭带路', mk, front ? (m.ctx.input?.device === 'touch' ? '就是现在，按喇叭！' : '就是现在，按 H！') : '超到它前面去'); if (s.dist < 130) met = true; if (met && s.dist > 330) return m.fail('第二辆自己找到了炳记。导航忽然好了。'); if (h && front) { hooked = true; cold = 0; m.sfx('truck_horn'); m.banter(['司机乙|师傅！你也去炳记啊？跟你走！', '林潮|对对对！我熟！', '司机乙|太好了，我导航一直叫我掉头！', '司机乙|它说我的人生需要掉头！', '小满|别太快，他会跟丢。别太慢，他会超车。', '司机乙|师傅你开得真稳，我加你好友？', '林潮|前面路有点颠，别怕，正常的！']); } }
        else { mz.hidden = false; const pv = k.car?.vel || { x: 0, z: 0 }; k.hunt(v, { x: k.pos.x - Math.sin(k.yaw) * 12, z: k.pos.z - Math.cos(k.yaw) * 12 }, { speed: Math.min(16, 8 + s.dist * 0.3), vx: pv.x, vz: pv.z, mode: 'chase' }); cold = k.clamp(cold + m.dt * (s.dist > 62 ? 0.16 : -0.3)); m.meter('他还跟着', 1 - cold, { color: '#7fe3d4', bad: 0.35 }); m.show('把他带进修路工地', mz, s.dist > 48 ? '他快跟丢了，慢一点' : '稳住，带进去'); if (cold >= 1) { hooked = false; cold = 0; m.noMeter('他还跟着'); mz.hidden = true; k.drive(v, P.route(v.pos, b), { speed: 10, mode: 'normal' }); m.nudge('司机乙|师傅你人呢？那我自己找了啊！'); }
          if (Math.hypot(v.pos.x - zone.x, v.pos.z - zone.z) < 30 || (k.dist(zone) < 12 && s.dist < 45)) break; } yield;
      }
      m.unmark(mk); m.unmark(mz); k.halt(v); m.noMeter('他还跟着'); m.noMeter('离炳记'); m.sfx('crash_soft', { x: zone.x, z: zone.z }); d.two = t; m.pay(200, '带路费'); yield* m.say(['司机乙|师傅！这路怎么没有路啊！', '林潮|修好就有了！大概明年！', '司机乙|……那我先睡会儿。谢谢师傅！']);
    } },
    { name: '第三辆：比划', anyRide: 'van', *run(m, d) {
      const P = m.places, k = m.kit, b = P.at('bingji'), door = P.road(b), rt = P.route(P.at('ferry'), b), L = P.len(rt), stopAt = P.along(rt, Math.max(20, L - 95)), v = truck(m, null, b, 9.5, P.along(rt, Math.max(0, L - 640))); if (!v) return; const near = approach(m, v, b, d); void door;
      m.banter(['小满|第三辆不一样。开车的是老江湖。', '小满|撞不停，也骗不走。', '老魏|他姓郭，我徒弟。学艺三年，迷路两年。', '老魏|他只认一样东西。', '林潮|钱？', '老魏|手势。']);
      yield* m.goto(stopAt, { text: '抢先到路口，下车拦住它', r: 9, foot: false, stop: true, label: '路口', while: near });
      if (k.car) m.show('下车，站到路中间', { x: stopAt.x, z: stopAt.z }); m.guard({ cond: () => k.dist(stopAt) > 60, nudge: '老魏|你往哪跑？路口！', grace: 12, hint: '回到路口', fail: '第三辆从空荡荡的路口开了过去。' }); yield* m.until(() => { near(); return !k.car || m.stageTime > 60 && k.speed < 1; });
      k.halt(v); m.noMeter('离炳记'); yield* m.say(['司机郭|让开！我赶时间！', '老魏|照我教的比。先叫他看你。']);
      const seq = [['wave', '先让他注意你', ['（两手举过头，交叉挥）', '（两手插兜，吹口哨）', '（假装在打电话）']], ['down', '叫他把斗放下来', ['（竖起大拇指）', '（掌心朝下，慢慢压）', '（指天）']], ['fist', '叫他停', ['（比心）', '（转圈）', '（右手握拳，举着不动）']]], right = [0, 1, 2]; let wrong = 0;
      for (let i = 0; i < 3; i++) { for (;;) { const c = yield* m.choice('老魏：' + seq[i][1], seq[i][2], {}); if (c === right[i]) { m.ctx.bus.emit('sign', { who: '林潮', sign: seq[i][0], text: seq[i][2][c] }); m.sfx('good'); yield* m.say([['司机郭|……等等，这手势？'], ['司机郭|谁教你的？腰那么直，像我师父。'], ['司机郭|拳头！停！停停停！']][i]); break; } wrong++; yield* m.say([m.rng.pick(['司机郭|你在跳舞吗？', '司机郭|小伙子，你没事吧？', '老魏|错了！那是「中午吃什么」！', '老魏|不对！那是跟海鸥打招呼！'])]); } }
      d.wrong = wrong; k.halt(v); yield* m.say(['司机郭|吊装规矩：拳头举着，天塌也不动。', '老魏|小郭啊。', '司机郭|师、师父？！我不知道是您的店！', '老魏|不是我的店。是我的碗。']);
    } },
    { name: '第四只碗', at: 'bingji', *run(m, d) {
      const P = m.places, k = m.kit, b = P.at('bingji'), a = P.walk(b, 8); m.ctx.tod = 5.9; m.npc('bing', { role: 'bing', x: a.x, z: a.z, yaw: b.yaw, anim: 'idle', name: '炳叔' }); m.npc('hai', { role: 'hai', x: a.x + 1.8, z: a.z + 1.2, yaw: k.face({ x: a.x + 1.8, z: a.z + 1.2 }, a), anim: 'idle', name: '高海生' }); [['jun', '高俊', 3.3, 0.5], ['fang', '芳姐', -0.6, 2.4], ['wei', '老魏', -1.9, 1.7]].forEach(([r, n, x, z]) => { const q = { x: a.x + x, z: a.z + z }; m.npc(r, { role: r, ...q, yaw: k.face(q, a), anim: 'idle', name: n }); });
      yield* m.goto(a, { text: '回炳记门口', r: 7, label: '炳记糖水' }); d.t1 = m.time;
      yield* m.talk(['高俊|舅舅！您怎么来了？我正要给您惊喜！', '高海生|单子不是我签的。让他们回去。', '高俊|可是那片海图！地契！几十个亿！', '高海生|那是四个小孩画的。我画的船。', '高俊|……那艘像鞋的，是船？', '高海生|（看着炳叔）还开着呢。', '炳叔|月底就关。你来晚了。', '高海生|能给一碗吗？', '炳叔|没了。', '炳叔|……只剩一碗。摆了十年，天天摆。', '高海生|多少钱？', '炳叔|你不是每个月都在付？', '高海生|……你早就知道？', '炳叔|备注写「糖水钱」。蛇口就你这么笨。', '高海生|是我先走的。规矩，我请。', '炳叔|甜不甜？', '高海生|甜。跟以前一样，太甜了。', '高海生|（掏出一张旧纸）第四片。', '高海生|我一直不敢拿出来。怕凑不齐人。', '芳姐|人齐了。你迟到二十年。', '老魏|今晚去挖。带铲子，也带棋。'], { npc: [m.npcs.bing, m.npcs.hai], shots: shots(a, b.yaw) });
      d.wrong ??= 9; d.t0 ??= 0; const time = d.t1 - d.t0, score = Math.round(950 - time * 1.1 - d.wrong * 50 + (d.min ?? 0.3) * 300); return { score, medal: medalOf(score, [0, 560, 840]), money: 2000, lines: [['海图', '四片齐了'], ['泥头车', '3 / 3 拦下'], ['最近距离炳记', Math.round((d.min ?? 0.3) * FAR) + ' 米'], ['比划错误', d.wrong + ' 次'], ['用时', clock(time)]], unlocks: ['minitruck'] };
    } },
  ],
};
function truck(m, from, to, speed, pose) { const P = m.places, k = m.kit; let q = pose; if (!q) { const r = P.route(P.at(from), to), L = P.len(r); q = P.along(r, Math.max(0, L - FAR)); } const v = m.tempCar('truck', q, { driver: 'ai', name: '泥头车' }); if (v) k.drive(v, P.route(q, to), { speed, mode: 'normal' }); return v; }
/** the shop's distance meter: the truck arriving is the fail state */
function approach(m, v, b, d, on = () => true) { let acc = 0, left = 1; return () => { if (!on()) return; if ((acc -= m.dt) <= 0) { acc = 0.4; left = m.places.len(m.places.route(v.pos, b)); d.min = Math.min(d.min ?? 1, left / FAR); } m.meter('离炳记', left / FAR, { color: '#ff7a59', bad: 0.3 }); if (left < 32) m.fail('泥头车开到了门口。炳叔端着锅出来了。'); }; }
