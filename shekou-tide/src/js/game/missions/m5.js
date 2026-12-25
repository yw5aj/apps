// 5 老魏的手势 — verb: carve. The boat slides, crates bob, jet boats lean on you, an old man on the bow points the way.
import { shots, reactions, medalOf, clock } from './barks.js';
export default {
  id: 'm5', rides: { boat: ['speedboat', { color: 0xf2f2ea, name: '飞鱼' }] }, name: '老魏的手势', desc: '六只箱子在海上漂。老魏负责比划，你负责开。', where: 'dock',
  stages: [
    { name: '码头', *run(m, d) {
      const P = m.places, k = m.kit, b = P.at('dock'), a = P.walk(b, 10), sea = P.sea(b.x, b.z, 4); m.npc('wei', { role: 'wei', x: a.x, z: a.z, yaw: b.yaw, anim: 'wave', name: '老魏' }); m.car('boat', 'speedboat', { x: sea.x, z: sea.z, yaw: b.yaw }, { color: 0xf2f2ea, name: '飞鱼' });
      yield* m.use(a, '去游艇会码头找老魏', '打招呼', { r: 3.6 });
      yield* m.talk(['老魏|来了？昨晚风大，我的货漂走了。', '老魏|六只箱子。帮我捞，我就给你讲。', '林潮|箱子里是什么？', '老魏|很重要的东西。', '林潮|海图？', '老魏|我说了，很重要。', '老魏|我站船头比划，你看手，别听嘴。', { who: '老魏', text: '（指左边）这是左。', dur: 1.6, sign: 'left' }, { who: '老魏', text: '（指右边）这是右。', dur: 1.6, sign: 'right' }, { who: '老魏', text: '（手心往上托）这是——起吊！', dur: 2, sign: 'up' }, '林潮|船上哪来的起吊？', '老魏|到时候你就知道了。'], { npc: m.npcs.wei, shots: shots(a, k.face(a, k.pos)) });
      k.board(m.npcs.wei, m.cars.boat, 1); yield* m.board('boat', '上船，站稳', { r: 400 }); d.t0 = m.time; d.hits = 0; d.good = 0;
    } },
    { name: '六只箱子', ride: 'boat', *run(m, d) {
      const P = m.places, k = m.kit, R = reactions(m, () => '老魏', { every: 11 }), pts = [[90, 75], [200, 185], [100, 290], [290, 165], [250, 330], [400, 240]].map(([x, z]) => ({ ...P.sea(x, z, 14), ph: m.rng() * 6 }));
      m.stay(() => m.cars.boat?.pos || k.pos, 90, '老魏|人呢？我不会开船，只会比划！', '老魏一个人在海上比划了一下午。');
      m.banter(['老魏|水上不讲车道，讲人情。', '林潮|老魏，谁最先离开蛇口的？', '老魏|海生。搬去有电梯的楼了。', '林潮|芳姐说是你。她说吊机离地三十米。', '老魏|离地怎么算离开？我天天看着！', '老魏|三十米高，看得最清楚。', '老魏|底下那些大石头，都是我吊下去的。']);
      const jets = []; let wave = 0, sinceSign = 0; const T = m.timer(150, { label: '潮水', on: () => { d.slow = true; m.nudge('老魏|潮水转了，箱子要漂去珠海了。'); m.noTimer(); } });
      const send = (n) => { for (let i = 0; i < n; i++) { const a = m.rng() * 6.28, q = P.sea(k.pos.x + Math.cos(a) * 95, k.pos.z + Math.sin(a) * 95, 10), v = m.tempCar('jetski', { ...q, yaw: k.face(q, k.pos) }, { color: 0xff5a2a, driver: 'ai' }); if (v) jets.push({ v, t: 0, back: 0 }); } };
      const offc = m.on('vehicle:crash', (e) => { if (e.v !== m.cars.boat && e.other !== m.cars.boat) return; const j = jets.find((q) => q.v === e.other || q.v === e.v); if (j) { j.back = 3.4; d.hits = (d.hits || 0) + 1; if (d.hits === 1) m.bark('hit', ['老魏|撞我？我撞过万吨轮！']); } });
      yield* m.collect(pts, { r: 7.5, text: '捞起漂走的箱子', label: '箱子', mesh: 'crate', unit: '箱子',
        move: (p, dt) => { p.ph += dt; p.x += Math.cos(p.ph * 0.4) * dt * 0.8; p.z += Math.sin(p.ph * 0.3) * dt * 0.8; },
        on: (p, i, got) => {
          m.sfx('splash_small'); if (got === 1) m.nudge('老魏|轻点！里面的东西怕磕！'); if (got === 2 && !wave) { wave = 1; send(1); m.banter(['高俊|前面的船！那是我的水域！', '林潮|水域还有你的？', '高俊|心有多大，水域就有多大！', '老魏|这小子坐过我的吊机，叫了一路。']); }
          if (got === 4 && wave === 1) { wave = 2; send(2); m.banter(['高俊|第二梯队！上！要有狼性！', '摩托艇手|老板，我们是按小时算的。', '高俊|那就给我按小时狼性！']); } if (got === 5) m.nudge('老魏|最后一只！那只最重要！');
        },
        while: () => {
          if (!k.alive(m.cars.boat)) return m.fail('船漏了。老魏正在用手势形容它有多漏。'); R.tick(); sinceSign += m.dt; const b = k.car, o = m.objective.target;
          if (b && o && sinceSign > 7 && k.dist(o) > 40 && !m.dlg.current) { sinceSign = 0; const a = Math.atan2(o.x - b.pos.x, o.z - b.pos.z), e = P.turn(b.yaw, a), s = Math.abs(e) < 0.35 ? 'up' : e > 0 ? 'left' : 'right'; m.dlg.say([{ who: '老魏', text: { left: '（指左边）', right: '（指右边）', up: '（往前一劈）' }[s], dur: 1.2, sign: s === 'up' ? 'ahead' : s }], { prio: 2, queue: false, tag: 'm' }); }
          for (const j of jets) { if (!k.alive(j.v)) continue; j.back -= m.dt; const bx = k.pos.x + (b?.vel?.x || 0) * 0.7, bz = k.pos.z + (b?.vel?.z || 0) * 0.7; if (j.back > 0) k.steer(j.v, j.v.pos.x * 2 - bx, j.v.pos.z * 2 - bz, 12); else k.steer(j.v, bx, bz, 17); }
        } }); offc(); d.left = d.slow ? 0 : T.left; m.noTimer();
      yield* m.say(['林潮|六只齐了。现在能讲了吧？', '老魏|高俊的人堵在口子上，先回去。', '老魏|走浮标。左一个，右一个，跟我的手。']);
    } },
    { name: '浮标', ride: 'boat', *run(m, d) {
      const P = m.places, k = m.kit, from = { x: k.pos.x, z: k.pos.z }, line = [[400, 285], [366, 322], [330, 284], [294, 324], [258, 284], [226, 318], [205, 235]], G = line.map(([x, z], i) => ({ ...P.sea(x, z, 12), yaw: i ? Math.atan2(x - line[i - 1][0], z - line[i - 1][1]) : -1.57, sea: true })), n = G.length; G.forEach((g, i) => { const a = i ? G[i - 1] : from, b = G[i + 1] || g; g.side = i < n - 1 && P.turn(Math.atan2(g.x - a.x, g.z - a.z), Math.atan2(b.x - g.x, b.z - g.z)) > 0 ? 'left' : 'right'; });
      const j = m.tempCar('jetski', { ...P.sea(from.x - 40, from.z, 8), yaw: 0 }, { color: 0xff5a2a, driver: 'ai' }); let ch = 0; m.guard({ cond: () => k.car !== m.cars.boat, nudge: '老魏|回船上来！泳姿不错，但是回来！', grace: 25, hint: '回到船上', fail: 'swim' });
      const off = m.on('vehicle:crash', (e) => { if (e.v === m.cars.boat || e.other === m.cars.boat) d.hits = (d.hits || 0) + 1; });
      const res = yield* m.race(G, { r: 13, text: '绕浮标，看老魏的手', car: 'boat', water: true, countdown: false, on: (i) => { const g = G[i - 1]; if (g && i < n) m.dlg.say([{ who: '老魏', text: g.side === 'left' ? '（指左边）' : '（指右边）', dur: 0.9, sign: g.side }], { prio: 2, queue: false, tag: 'm' }); if (j && k.alive(j)) { ch++; k.steer(j, k.pos.x, k.pos.z, 18); } } });
      off(); if (!res) return; d.slalom = res.time;
    } },
    { name: '起吊', ride: 'boat', *run(m, d) {
      const P = m.places, k = m.kit, ramp = { x: 200, z: 124, yaw: Math.PI };
      m.banter(['高俊|出口封住了！看你们往哪飞！', '老魏|他说飞？', '林潮|老魏，别——', { who: '老魏', text: '（手心往上托）起吊！', dur: 1.8, sign: 'up' }, '老魏|踩到底，对准那块斜板！']);
      const mk = m.mark({ x: ramp.x, z: ramp.z, yaw: ramp.yaw, kind: 'gate', label: '起吊', mesh: 'ramp' }); let done = false, miss = 0, near = 1e9; m.guard({ cond: () => k.car !== m.cars.boat, nudge: '老魏|跳船？还没到时候！', grace: 25, hint: '回到船上', fail: 'swim' });
      while (!done) { const v = m.cars.boat; if (!k.alive(v)) return m.fail('船漏了。老魏说他早就比划过了。'); m.show('全速冲上斜板，飞过防波堤', mk, '按住冲刺，速度够才飞得起来'); const dd = k.dist(ramp), sp = k.speed; m.meter('速度', sp / 18, { color: '#7fe3d4', bad: 0.8 });
        if (dd < 8 && k.car === v) { if (sp > 14) { if (v.vel) v.vel.y = 10.5; v.pos.y += 0.3; m.sfx('jump'); done = true; } else if (near > 8) { miss++; m.nudge(miss === 1 ? '老魏|太慢！吊机也要先助跑！' : '老魏|再来！退远一点，踩到底！'); if (miss >= 3) { done = true; m.nudge('老魏|算了，我跟守门的认识，走侧门。'); d.side = true; } } } near = dd; yield; }
      m.unmark(mk); m.noMeter('速度'); if (!d.side) { const c = m.ctx.clock; if (c) c.scale = 0.45; yield* m.wait(0.55); if (c) c.scale = 1; m.bark('fly', ['老魏|起吊——！三十年没这么高了！']); m.pay(200, '飞越防波堤'); d.fly = true; yield* m.wait(1.6); m.toast('高俊的摩托艇在堤外面排起了队'); }
    } },
    { name: '很重要的东西', ride: 'boat', *run(m, d) {
      const P = m.places, k = m.kit, s = P.sea(P.at('dock').x, P.at('dock').z, 4); yield* m.goto(s, { text: '回游艇会靠岸', r: 14, stop: true, car: 'boat', label: '码头', clean: true }); d.t1 = m.time;
      const a = P.walk('dock', 10); m.npc('wei', { role: 'wei', x: a.x, z: a.z, yaw: k.face(a, k.pos), anim: 'cheer', name: '老魏' });
      yield* m.talk(['林潮|好了，开箱。', '林潮|……象棋？', '老魏|还有鱼竿、折凳、半瓶辣酱。', '林潮|海图呢？！', '老魏|海图？在我保温杯盖子里啊。', '老魏|我天天带着。掉了怎么办。', '林潮|那我们刚才在捞什么？！', '老魏|棋。少一个「帅」，下不成。', '老魏|四十年前就约好，四个人下一盘。', '林潮|象棋是两个人下的。', '老魏|另外两个负责吵。', { who: '老魏', text: '（食指点了点胸口）', dur: 1.6, sign: 'fist' }, '林潮|这个是什么意思？', '老魏|「东西一直在身上」。', '老魏|最后一片在海生那儿。他不肯见人。', '老魏|但他侄子藏不住事。你跟着他。'], { npc: m.npcs.wei, shots: shots(a, k.face(a, k.pos)) });
      d.hits ??= 0; d.t0 ??= 0; const score = Math.round(500 + (d.left || 0) * 3 + (d.fly ? 200 : 0) + Math.max(0, 40 - (d.slalom || 40)) * 5 - d.hits * 14); return { score, medal: medalOf(score, [0, 640, 880]), money: 1400, lines: [['海图', '第三片 / 共四片'], ['箱子', '6 / 6'], ['飞越防波堤', d.fly ? '起吊成功' : '走了侧门'], ['被撞', d.hits + ' 次'], ['用时', clock(d.t1 - d.t0)]], unlocks: ['speedboat', 'race:boat'] };
    } },
  ],
};
