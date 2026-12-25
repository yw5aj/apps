// 6 跟车 — verb: hold the distance. A terrible driver is the hardest thing in the world to follow.
import { shots, reactions, medalOf, clock } from './barks.js';
export default {
  id: 'm6', rides: { van: ['van', { color: 0xd9d2c0, name: '小面' }] }, name: '跟车', desc: '高俊晚上总往山上开。跟上去，别让他看见。', where: 'hotel', tod: 20.6,
  stages: [
    { name: '等他出门', *run(m, d) {
      const P = m.places, k = m.kit; m.ctx.tod = 20.6; const h = P.road('hotel'), start = P.route(h, P.at('lookout')), a = P.along(start, 40), back = P.road({ x: h.x, z: h.z }, a); if (k.dist(h) > 40 || !k.car) { m.car('van', 'van', back, { color: 0xd9d2c0, name: '小面' }); }
      m.banter(['小满|他每晚九点上微波山，雷打不动。', '小满|导航都说他是山的人。', '林潮|他去干什么？', '小满|不知道。会不会是健身？', '小满|不可能。他坐电梯都要助理按。']);
      if (m.cars.van) yield* m.board('van', '上小面'); d.own = !m.cars.van;
      yield* m.goto(back, { text: '去听涛酒店对面等着', r: 12, stop: true, label: '等人', clean: true }); m.objective.hint = ''; d.t0 = m.time;
      yield* m.say(['高俊|今晚的风，有上市的味道。', '小满|他出来了。跟上，别太近。', '小满|关掉车灯，他就更看不见你。']);
      if (m.ctx.input?.device !== 'touch') m.toast('按 L 关车灯，更不容易被发现');
    } },
    { name: '微波山', anyRide: 'van', *run(m, d) {
      const P = m.places, k = m.kit, look = P.at('lookout'), sx = P.road(k.pos, look), route = P.route(sx, look), L = P.len(route), R = reactions(m, () => '小满', { every: 13 }), g0 = P.along(route, 34);
      const v = m.car('gt', 'sport', g0, { color: 0xff5a2a, driver: 'ai', name: '海珀 GT' }); if (!v) return; let acc = 0, done = 0, mode = '', t = 0, i = 0, worst = 0; const go = (sp) => { mode = 'go'; k.drive(v, [[v.pos.x, v.pos.z], ...P.route(v.pos, look).slice(1)], { speed: sp, mode: 'normal', arrive: 10 }); }; go(12);
      const plan = [[0.18, 'stop', ['小满|他停下了！刹车！', '高俊|这个角度，光线，绝了。', '小满|他在自拍。对着一个垃圾桶。']], [0.4, 'crawl', ['小满|怎么这么慢？', '小满|他在听自己的录音，感动了。', '高俊|说得太好了……我说得太好了。']], [0.6, 'back', ['小满|倒车！他在倒车！躲开！', '高俊|刚才那个路灯，对我笑了一下。', '林潮|这人到底会不会开车？', '小满|驾照考了六次。第六次考官请假。']], [0.8, 'fast', ['小满|他突然加速了！', '高俊|狼性！——哎，松鼠！', '小满|又慢了。算他还有良心。']]];
      m.banter(['林潮|他开车一直这样？', '小满|转弯不打灯，直行打双闪。', '小满|他说这叫「让市场猜」。']);
      const ok = yield* m.tail(v, { near: 18, far: 82, label: '高俊', text: '跟着高俊上山', seen: '高俊回头冲你比了个大拇指。露馅了。', lost: '跟丢了。山上只剩松鼠。', done: () => d.arrived && k.dist(look) < 75, while: (_, dist, sus) => {
        worst = Math.max(worst, sus); R.tick(); if ((acc -= m.dt) <= 0) { acc = 0.6; done = 1 - P.len(P.route(v.pos, look)) / Math.max(1, L); } t -= m.dt; if (P.atTop(v.pos) && Math.hypot(v.pos.x - look.x, v.pos.z - look.z) < 42) { if (!d.arrived) k.halt(v); d.arrived = true; }
        if (i < plan.length && done > plan[i][0] && mode === 'go') { const [, what, say] = plan[i++]; mode = what; m.banter(say); if (what === 'stop') { k.halt(v); t = 5; } else if (what === 'crawl') { k.drive(v, P.route(v.pos, look), { speed: 4.5, mode: 'normal' }); mode = what; t = 8; } else if (what === 'back') { k.halt(v); t = 4.2; } else { k.drive(v, P.route(v.pos, look), { speed: 17, mode: 'normal' }); mode = what; t = 6; } }
        if (mode === 'back' && t > 0.8 && v.input) { v.input.handbrake = false; v.input.throttle = 0; v.input.brake = 0.55; } if (mode !== 'go' && t <= 0) go(12); v.health = 100; if (!k.alive(v)) m.fail('高俊的车坏了。他打电话叫了三个助理。');
        if (!k.car && m.stageTime > 12) m.objective.hint = '你需要一辆车'; } });
      if (!ok) return; d.worst = worst; k.halt(v); yield* m.say(['小满|到顶了。停车，走过去。', '小满|小声点。这山上连风都八卦。']);
    } },
    { name: '观景台', at: 'lookout', *run(m, d) {
      const P = m.places, k = m.kit, look = P.at('lookout'), jp = { x: look.x, z: look.z, yaw: look.yaw + Math.PI, y: look.y }; m.npc('jun', { role: 'jun', x: jp.x, z: jp.z, y: jp.y, yaw: jp.yaw, anim: 'phone', name: '高俊' });
      if (k.car) yield* m.goto(P.road(look), { text: '停在路口，下车走过去', sub: '再近他就听见车声了', r: 13, stop: true, label: '停这儿' });
      let hear = 0, sus = 0, i = 0;
      const lines = ['高俊|舅舅，我练好了，您听听。', '高俊|咳。尊敬的董事长——太硬。', '高俊|舅舅！想您了！——太软。', '高俊|炳记那块地，我谈下来了……算是吧。', '高俊|什么？您不同意拆？', '高俊|租金？什么租金？', '高俊|……十年？您替他交了十年房租？', '高俊|备注还写「糖水钱」？', '高俊|那您怎么不自己去喝一碗呢？', '高俊|喂？舅舅？……挂了。他也挂我。'];
      const mk = m.mark({ x: jp.x, z: jp.z, kind: 'person', label: '高俊' }); let conv = null;
      while (hear < 1) { const dd = k.dist(jp), inEar = dd < 13 && dd > 4.5 && !k.car, loud = k.speed > 3.4 && dd < 16; sus = k.clamp(sus + m.dt * (dd < 4.5 ? 0.7 : loud ? 0.28 : k.car && dd < 22 ? 0.3 : -0.16)); if (inEar) hear = k.clamp(hear + m.dt / 27);
        if (inEar && (!conv || conv.done) && i < lines.length) conv = m.dlg.say([lines[i++]], { prio: 3, tag: 'm' }); m.meter('听清', hear, { color: '#7fe3d4', bad: 0 }); m.meter('起疑', sus, { color: '#ff7a59', bad: 2, danger: sus > 0.6 }); m.show(k.car ? '下车，走过去' : inEar ? '别动，听他说什么' : '慢慢走近，躲在圈外听', mk, dd < 4.5 ? '太近了！退一点' : '走，别跑'); if (sus >= 1) return m.fail('高俊转过身：「你是来听课的吗？」'); yield; }
      while (i < lines.length || (conv && !conv.done)) { if ((!conv || conv.done) && i < lines.length) conv = m.dlg.say([lines[i++]], { prio: 3, tag: 'm' }); yield; }
      m.unmark(mk); m.noMeter('听清'); m.noMeter('起疑'); d.sus2 = sus; k.anim(m.npcs.jun, 'wave');
      yield* m.talk(['高俊|谁在那儿？！', '林潮|……路人。看风景。', '高俊|太好了，路人！帮我拍一条。', '高俊|不露脸，拍背影，要有破碎感。', '小满|他没认出你？你开走过他的车哎。'], { npc: m.npcs.jun, shots: shots(jp, k.face(jp, k.pos), { y: jp.y || k.pos.y || 0 }) });
      const c = yield* m.choice('怎么拍？', ['认真拍，把灯光也调好', '拍了三分钟，全是他的鞋', '拍的时候问：你舅舅人怎么样？']); d.film = c;
      yield* m.talk([['高俊|哇，你懂我。加个好友？', '林潮|下次一定。'], ['高俊|鞋也好！鞋是脚踏实地！', '林潮|……你真的很难被打击。'], ['高俊|舅舅啊？他有四只碗，从来只用一只。', '高俊|问他，他说「习惯」。怪人。', '林潮|……这话我在哪听过。']][c], { npc: m.npcs.jun });
      yield* m.say(['小满|所以炳叔的房租，是高海生交的？', '林潮|交了十年，一次都没进过门。', '小满|这叫什么？匿名外卖？', '林潮|叫不好意思。', '小满|坏消息。高俊刚发了条动态。', '小满|「明早五点，拆出未来」。配图是炳记。']);
      d.t1 = m.time; d.worst ??= 1; d.t0 ??= 0; const score = Math.round((1 - d.worst) * 600 + (1 - d.sus2) * 200 + (c === 2 ? 100 : 60) + Math.max(0, 200 - (d.t1 - d.t0) * 0.3)); return { score, medal: medalOf(score, [0, 560, 780]), money: 1500, lines: [['最高起疑', Math.round(d.worst * 100) + '%'], ['跟踪距离', d.worst < 0.35 ? '教科书' : d.worst < 0.7 ? '还行' : '贴脸'], ['拍摄作品', ['《背影》', '《鞋》', '《舅舅》'][c]], ['用时', clock(d.t1 - d.t0)]], unlocks: ['roadster', 'race:foot'] };
    } },
  ],
};
