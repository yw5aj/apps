// 2 趁热 — verb: carry. Smooth speed wins: soup slops with jerk, not with km/h. Loop: read the bend, brake early, roll through, glance at the bowl.
import { shots, reactions, medalOf, clock, par } from './barks.js';
export default {
  id: 'm2', rides: { van: ['van', { color: 0xd9d2c0, name: '小面' }] }, name: '趁热', desc: '五碗糖水，趁热送到。快可以，猛不行。', where: 'bingji',
  stages: [
    { name: '装车', *run(m, d) {
      const P = m.places, k = m.kit, b = P.at('bingji'), a = P.walk(b, 8); m.npc('bing', { role: 'bing', x: a.x, z: a.z, yaw: b.yaw, anim: 'idle', name: '炳叔' }); m.car('van', 'van', P.road(b, P.at('mall')), { color: 0xd9d2c0, name: '小面' });
      yield* m.use(a, '找炳叔说话', '说话', { r: 3.4 });
      yield* m.talk(['炳叔|来得正好。五碗，趁热。', '林潮|我回来是度假的。', '炳叔|度啊。开着车度。', '炳叔|记住，汤怕的不是快，是急。', '林潮|这话听着像在说人。', '炳叔|说汤。人我懒得说。', '小满|洒了要重做，重做要挨骂。', '小满|早点松油门，弯里别碰刹车。'], { npc: m.npcs.bing, shots: shots(a, k.face(a, k.pos)) });
      yield* m.board('van', '上车，汤已经在后面了'); d.soup = 1; d.warm = []; d.drops = 0; d.t0 = m.time;
    } },
    { name: '前两碗', ride: 'van', *run(m, d) {
      const S = m.soup({ label: '汤' }); S.v = d.soup ?? 1; d.warm ??= []; d.drops ??= 0; d.t0 ??= m.time; const R = reactions(m, () => '炳叔', { every: 12 });
      if (!d.first) yield* drop(m, d, S, R, { place: 'arts', who: '保安', text: '第一碗：艺术中心的保安', lines: ['保安|停这里不行的……是糖水啊？', '保安|停吧停吧，我帮你看着。'], pay: 60, banter: ['林潮|炳叔，店开得好好的，关什么？', '炳叔|看路。', '林潮|是不是租金涨了？', '炳叔|看汤。', '林潮|那你准备去哪？', '炳叔|看路，也看汤。'] });
      if (!d.first) { d.first = true; m.host.checkpointNow(m); }
      yield* drop(m, d, S, R, { place: 'yacht', who: '高俊', text: '第二碗：游艇会，备注「去糖」', lines: ['高俊|我点的糖水，去糖。', '林潮|去了糖，那就是水。', '高俊|格局打开。水是最初的糖水。', '林潮|三十八块。', '高俊|痛点，就是起点。扫码。'], pay: 38, banter: ['小满|下一单备注：糖水，去糖。', '林潮|……他来真的？', '小满|他还给水打过差评。', '小满|理由是「缺乏记忆点」。'] });
      d.soup = S.v;
    } },
    { name: '会跑的客人', ride: 'van', *run(m, d) {
      const P = m.places, k = m.kit, S = m.soup({ label: '汤' }); S.v = d.soup ?? 1; d.warm ??= []; d.drops ??= 0; d.t0 ??= m.time; const R = reactions(m, () => '小满', { every: 12 });
      m.banter(['小满|第三位是跑步的周教练。', '小满|他不停的。他说停了就凉了。', '林潮|到底是他凉还是汤凉？', '小满|并排开，开稳，递给他就行。']);
      const from = P.road('park'), path = P.route(from, P.at('hotel')); const len = Math.min(P.len(path), 420); let s = Math.min(30, len * 0.2), dir = 1, held = 0; const at = P.along(path, s), n = m.npc('coach', { role: 'runner', x: at.x, z: at.z, yaw: at.yaw, anim: 'run', name: '周教练' });
      const pos = { x: at.x, z: at.z }, mk = m.mark({ x: at.x, z: at.z, kind: 'person', label: '周教练' }); let close = false, T = null;
      while (held < 3) {                                                       // hand the bowl over at running pace
        s += dir * 4.6 * m.dt; if (s > len - 6) dir = -1; if (s < 6) dir = 1; const q = P.along(path, s), sx = Math.cos(q.yaw) * -5, sz = Math.sin(q.yaw) * 5; pos.x = q.x + sx; pos.z = q.z + sz; mk.x = pos.x; mk.z = pos.z;
        if (n) { const g = k.npcPos(n); if (n.moveTo) n.moveTo(pos.x, pos.z, 'run'); else if (g) { g.x = pos.x; g.z = pos.z; if (n.group) n.group.rotation.y = dir > 0 ? q.yaw : q.yaw + Math.PI; } }
        const dd = k.dist(pos); if (dd < 70 && !T) { T = m.timer(60, { label: '周教练', on: () => { d.missed = true; } }); m.banter(['周教练|不能停！心率一百四十八！', '林潮|大哥，你的糖水！', '周教练|并排！保持节奏！三、二、一！']); }
        if (dd < 9 && k.car && k.speed < 11) held += m.dt * (k.speed > 1.2 || dd < 5 ? 1 : 0.4); else held = Math.max(0, held - m.dt * 0.3); if (dd < 9 !== close) { close = dd < 9; if (close) m.toast('保持并排'); }
        m.progress(Math.floor(held), 3, '递碗'); m.show('和周教练并排，把糖水递过去', mk, '车速慢一点，靠近一点'); S.tick(); R.tick(); if (d.missed) break; if (!k.car && k.dist(m.cars.van?.pos || pos) > 160) return m.fail('left'); yield;
      }
      m.unmark(mk); m.noTimer(); m.noProgress(); if (!d.missed) { d.drops++; d.warm.push(S.v); m.pay(70, '周教练的糖水'); yield* m.say(['周教练|接住了！补碳水！谢了！', '林潮|他喝东西都不停的？', '小满|他结婚那天也没停。']); } else yield* m.say(['周教练|超出心率区间了！改天！', '小满|他跑远了。下一碗下一碗。']);
      d.soup = S.v; m.dropNpc('coach');
    } },
    { name: '堵住的路', ride: 'van', *run(m, d) {
      const P = m.places, k = m.kit, S = m.soup({ label: '汤' }); S.v = d.soup ?? 1; d.warm ??= []; d.drops ??= 0; d.t0 ??= m.time; const R = reactions(m, () => '炳叔', { every: 12 }), goal = P.road('hotel', P.at('bingji'));
      const L = P.len(P.route(k.pos, goal)); m.timer(par(L, 12.5) + 24, { label: '第四碗', on: () => { d.cold = true; m.nudge('小满|凉了一半。……就说是冰镇的。'); m.noTimer(); } });
      m.banter(['小满|高俊的宣传车队出来了，占着大路。', '小满|能绕就绕，别跟喇叭车讲道理。', '高俊|海珀一号！离海零距离！', '林潮|离海零距离，那不就是在海里？', '炳叔|他舅舅听了要打人。']);
      const cars = []; const r = P.route(goal, k.pos), l = P.len(r); for (let i = 0; i < 3; i++) { const q = P.along(r, l * 0.35 + i * 15); const v = m.tempCar(i === 1 ? 'mpv' : 'suv', q, { color: 0xff5a2a, driver: 'ai' }); if (v) { k.drive(v, P.route(q, k.pos), { speed: 6, mode: 'normal' }); cars.push(v); } }
      yield* m.goto(goal, { text: '第四碗：听涛酒店门口，绕开车队', r: 9, stop: true, car: 'van', label: '听涛酒店', while: () => { S.tick(); R.tick(); } }); m.noTimer(); d.drops++; d.warm.push(d.cold ? S.v * 0.6 : S.v); m.pay(80, '听涛酒店');
      yield* m.talk(['前台|您好，员工通道在——是炳记？', '前台|走正门！快！经理都在等！', '林潮|你们酒店没有甜品吗？', '前台|有。所以才点你们的。']); d.soup = S.v;
    } },
    { name: '甲板上的客人', at: 'gangway', *run(m, d) {
      const P = m.places, k = m.kit, S = m.soup({ label: '汤' }); S.v = d.soup ?? 1; d.warm ??= []; d.drops ??= 0; d.t0 ??= m.time; const R = reactions(m, () => '炳叔', { every: 14 }), gw = P.at('gangway'), deck = P.at('deck');
      m.banter(['炳叔|最后一碗，送上明华轮。', '炳叔|甲板上，有个比划手的老头。', '林潮|比划什么？', '炳叔|没人知道。四十年了。', '林潮|这船真的开过吗？', '炳叔|开过。那时候窗外是浪，不是商场。']);
      yield* m.goto(P.road(gw), { text: '第五碗：开到明华轮边上', r: 14, stop: true, car: 'van', label: '明华轮', while: () => { S.tick(); R.tick(); } });
      m.npc('wei', { role: 'wei', x: deck.x, z: deck.z, y: deck.y, yaw: deck.yaw, anim: 'sit', name: '老魏' }); S.reset(); d.soup = S.v; const T = m.timer(80, { label: '趁热', on: () => { d.cool5 = true; m.noTimer(); } });
      const off = m.on('ped:hit', () => S.spill(0.1)); m.nudge('炳叔|端着走，别跑。跑了就剩碗。');
      const carry = () => { S.tick(); if (!k.car && k.speed > 5.2) S.spill(m.dt * 0.05); };
      yield* m.goto(gw, { text: '端着碗，走到舷梯口', sub: '冲刺和跳跃都会洒', r: 4.5, foot: true, label: '舷梯', back: '', while: carry });
      yield* m.goto(deck, { text: '端着碗走上甲板', sub: '冲刺和跳跃都会洒', r: 4, foot: true, label: '比划手的老头', back: '', while: carry }); off(); d.t1 = m.time; m.noTimer(); m.noMeter('汤'); d.drops++; d.warm.push(d.cool5 ? S.v * 0.7 : S.v); d.soup = S.v;
      yield* m.talk([{ who: '老魏', text: '（掌心朝下，慢慢压）', dur: 1.8, sign: 'down' }, '林潮|……您是要我坐下？', '老魏|是叫你把汤放低。轻点。吊装规矩。', '老魏|我叫老魏，开了三十年吊机。', { who: '老魏', text: '（竖起大拇指，转了一圈）', dur: 1.8, sign: 'circle' }, '林潮|这个是「好喝」？', '老魏|是「再来一碗」。', '老魏|嘴会骗人，手不会。记住了。', '老魏|没零钱，这张照片抵。', '林潮|四个小孩，一个铁盒……中间是炳叔？', '老魏|旁边最凶那个，现在管出租车。', '老魏|问她去。我嘴笨，手也说不清。'], { npc: m.npcs.wei, shots: shots(deck, deck.yaw + 0.4, { y: deck.y || k.pos.y || 0 }) });
      const avg = d.warm.reduce((a, b) => a + b, 0) / Math.max(1, d.warm.length), time = d.t1 - d.t0, score = Math.round(avg * 800 + d.drops * 60 - Math.max(0, time - 330) * 0.8);
      return { score, medal: medalOf(score, [0, 620, 860]), money: 500 + Math.round(avg * 300), lines: [['送到', d.drops + ' / 5 碗'], ['汤还剩', Math.round(avg * 100) + '%'], ['用时', clock(time)]], unlocks: ['gig:photo'] };
    } },
  ],
};
/** one door-to-door bowl by car */
function* drop(m, d, S, R, o) {
  const P = m.places, k = m.kit, at = P.road(o.place), L = P.len(P.route(k.pos, at)), n = P.walk(at, 9); let cold = false; m.npc('cust', { role: 'customer', x: n.x, z: n.z, yaw: n.yaw, anim: 'wave', name: o.who });
  m.timer(par(L, 12) + 18, { label: '趁热', on: () => { cold = true; m.nudge('炳叔|凉了。下一碗快点，稳点。'); m.noTimer(); } }); m.banter(o.banter);
  yield* m.goto(at, { text: o.text, r: 9, stop: true, car: 'van', label: o.who, clean: false, while: () => { S.tick(); R.tick(); if (S.v < 0.05 && !d.refill) { d.refill = true; S.v = 0.6; m.nudge('炳叔|洒光了？……后面还有一锅。就一锅。'); } else if (S.v <= 0) m.fail('汤洒光了。炳叔在电话里没说话。'); } });
  m.noTimer(); k.anim(m.npcs.cust, 'cheer'); d.drops++; d.warm.push(cold ? S.v * 0.6 : S.v); m.pay(o.pay, o.text); m.sfx('deliver'); yield* m.say(o.lines); m.later(() => m.dropNpc('cust')); d.soup = S.v;
}
