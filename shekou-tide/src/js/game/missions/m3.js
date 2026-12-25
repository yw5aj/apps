// 3 海鸥车队 — verb: please the lunatic in the back. Three fares, three rules (fast / no left turns / keep it wild), then a race the dispatcher joins herself.
import { shots, reactions, medalOf, clock, par } from './barks.js';
import { wrapPi } from '../../core/util.js';
export default {
  id: 'm3', rides: { taxi: ['taxi', { name: '海鸥 07' }] }, name: '海鸥车队', desc: '芳姐只跟准时的人说话。先开三单，再跑一场。', where: 'depot',
  stages: [
    { name: '调度台', *run(m, d) {
      const P = m.places, k = m.kit, b = P.at('depot'), a = P.walk(b, 9); m.npc('fang', { role: 'fang', x: a.x, z: a.z, yaw: b.yaw, anim: 'talk', name: '芳姐' }); m.car('taxi', 'taxi', P.road(b, P.at('grid')), { name: '海鸥 07' });
      yield* m.use(a, '找芳姐', '打招呼', { r: 3.4 });
      yield* m.talk(['芳姐|你迟到了四秒。', '林潮|我们没约时间啊。', '芳姐|所以才四秒。', '林潮|芳姐，这张照片里是你吧？', '芳姐|……谁给你的？那个比划手的？', '芳姐|想听故事？先帮我跑三单。', '芳姐|都是别的司机不肯接的。', '林潮|为什么不肯接？', '芳姐|他们有常识。上车，零七号。'], { npc: m.npcs.fang, shots: shots(a, k.face(a, k.pos)) });
      yield* m.board('taxi', '上零七号车'); d.tips = 0; d.stars = 0;
    } },
    { name: '赶船的阿姨', ride: 'taxi', *run(m, d) {
      const P = m.places, k = m.kit, goal = P.road('ferry', P.at('grid')); yield* pick(m, 'depot', '赶船的阿姨', ['阿姨|后生仔！船九分钟后开！', '阿姨|我姐妹在船上，票在我这儿！']); calm(m);
      let joy = 0.6; const R = reactions(m, () => '客'), L = P.len(P.route(k.pos, goal)), T = m.timer(par(L, 12.5) + 22, { label: '开船', fail: '船开了。阿姨的姐妹在甲板上跳脚。' });
      m.on('near:miss', () => { joy += 0.12; d.tips = (d.tips || 0) + 8; T.left += 0.6; m.toast('惊险！小费 +8'); });
      m.banter(['阿姨|你开快点，我不怕！', '阿姨|我年轻时骑摩托送过海鲜。', '林潮|阿姨您系好安全带。', '阿姨|系着呢！是它跟不上我！', '阿姨|超他！超他！他开得像在散步！', '芳姐|零七号，客人在尖叫？', '林潮|她在加油。', '芳姐|哦，那是周阿姨。继续。']);
      yield* m.goto(goal, { text: '赶在开船前到邮轮中心', sub: '擦身而过有小费，还能抢回时间', r: 11, stop: true, car: 'taxi', label: '邮轮中心', while: () => { R.tick(); joy -= m.dt * (k.speed < 9 ? 0.05 : 0.012); joy = k.clamp(joy); m.meter('阿姨的兴致', joy); } });
      d.left1 = T.left; m.noTimer(); d.stars = (d.stars || 0) + (T.left > 22 ? 2 : 1); d.tips = (d.tips || 0) + Math.round(joy * 60); m.pay(120, '赶船的阿姨'); yield* m.say(['阿姨|到了！后生仔，你结婚没有？', '林潮|您船要开了。', '阿姨|对对对！电话上聊！']);
    } },
    { name: '不左转先生', ride: 'taxi', *run(m, d) {
      const P = m.places, k = m.kit, goal = P.road('culture'); yield* pick(m, 'ferry', '抱罗盘的先生', ['罗先生|空车？空车好。空，是大吉。', '罗先生|师傅，今日黄历：不宜左转。', '林潮|……整天？', '罗先生|整天。导航关了，它只会叫你左转。']);
      const way = () => P.rightOnly(k.pos, goal, k.yaw) || P.route(k.pos, goal), L = P.len(way());
      const limit = 1.25 + 0.12 * m.help; let strikes = 0, acc = 0, prev = k.yaw, cool = 0; const R = reactions(m, () => '客', { every: 14 }), T = m.timer(par(L, 11) + 34, { label: '吉时', on: () => { d.lateLuo = true; m.nudge('罗先生|吉时过了。……下一个吉时也行。'); m.noTimer(); } });
      m.banter(['罗先生|直走是财，右转是福。', '林潮|那左转是什么？', '罗先生|左转是我前老板的公司。', '林潮|……这也是黄历上写的？', '罗先生|我自己补上去的。', '小满|给你画了条只往右的线，别说是我。', '芳姐|他上次绕了一圈，去了三个区。']);
      yield* m.goto(goal, { text: '不许左转，送到地方', sub: '跟着线走，左弯就绕过去', path: way, r: 11, stop: true, car: 'taxi', label: '目的地', while: () => {
        R.tick(); cool -= m.dt; const y = k.yaw, dy = wrapPi(y - prev); prev = y; if (k.speed > 3) acc += dy; acc *= Math.exp(-m.dt * 0.32); if (acc < -0.5) acc = -0.5;    // +yaw = left in this map
        m.meter('左倾', Math.max(0, acc / limit), { color: '#7fe3d4', bad: 2, danger: acc > 0.7 });
        if (acc > limit && cool <= 0) { strikes++; cool = 6; acc = 0; m.sfx('bad'); m.progress(strikes, 3, '左转'); if (strikes >= 3) m.fail('罗先生在路口下了车，往右走了。'); else if (strikes === 1) m.banter(['罗先生|左了！……这次算「避让」。', '小满|跟着我画的线走，它一次都不左。'], { prio: 2 }); else m.nudge('罗先生|又左！最后一次！我数着呢！'); }
      } });
      m.noTimer(); m.noMeter('左倾'); m.noProgress(); d.stars = (d.stars || 0) + (strikes === 0 ? 2 : 1); d.tips = (d.tips || 0) + (strikes === 0 ? 88 : 28); m.pay(100, '不左转先生'); yield* m.say(strikes === 0 ? ['罗先生|一次没左！你命里带右！', '罗先生|八十八，图个吉利。'] : ['罗先生|左了，但到了。这趟不算。']);
    } },
    { name: '直播中', ride: 'taxi', *run(m, d) {
      const P = m.places, k = m.kit, goal = P.road('ferry', P.at('mall')); yield* pick(m, 'culture', '举手机的女孩', ['豆豆|家人们！上车了！今天坐过山车！', '林潮|这是出租车。', '豆豆|家人们，司机还会讲笑话！']); calm(m);
      let hype = 0.65, fans = 230, low = 0; const R = reactions(m, () => '客', { every: 16 }), add = (x, w) => { hype = k.clamp(hype + x); fans += Math.round(x * 900); if (w) m.toast(w); };
      m.on('drift', (e) => add(Math.min(0.3, 0.08 + (e.score || 0) / 1500), '漂移！弹幕炸了')); m.on('near:miss', () => add(0.1, '擦边！')); m.on('air', (e) => (e.time || 0) > 0.35 && add(0.25, '起飞！')); m.on('prop:break', () => add(0.035)); m.on('vehicle:crash', (e) => e.v === k.car && add(-0.06));
      m.banter(['豆豆|家人们，热度掉了我就要讲故事了。', '豆豆|别逼我讲故事。', '林潮|你想要什么效果？', '豆豆|横着走！擦着过！飞起来！', '豆豆|有人刷了一只大海鸥！', '芳姐|零七号，你上热搜了。', '林潮|好事坏事？', '芳姐|车牌很清楚。你说呢。']);
      yield* m.goto(goal, { text: '保持热度，开到邮轮中心', sub: '漂移、擦身、飞跃都涨热度', r: 12, stop: true, car: 'taxi', label: '邮轮中心', while: () => {
        R.tick(); hype = k.clamp(hype - m.dt * 0.017); m.meter('热度', hype, { color: '#ff8fb8', bad: 0.25 }); m.progress(fans, 0, '观众'); if (hype <= 0) { low += m.dt; m.objective.hint = `快冷场了（${Math.ceil(9 - low)}）`; if (low > 9) m.fail('直播间只剩她妈妈了。'); } else { if (low) m.objective.hint = ''; low = 0; } } });
      m.noMeter('热度'); m.noProgress(); d.fans = fans; d.stars = (d.stars || 0) + (hype > 0.55 ? 2 : 1); d.tips = (d.tips || 0) + Math.round(hype * 90); m.pay(120, '豆豆的直播'); yield* m.say(['豆豆|家人们！到了！我腿还在抖！', '豆豆|司机大哥，你叫什么？', '林潮|零七号。', '豆豆|哇，好酷。家人们他好酷。']);
    } },
    { name: '太子湾大奖赛', at: 'ferry', ride: 'taxi', *run(m, d) {
      const P = m.places, k = m.kit, st = P.road('ferry', P.at('mall')); if (!d.grid) { yield* m.goto(st, { text: '开到起点，芳姐在等', r: 10, stop: true, car: 'taxi', label: '起点', clean: true });
      yield* m.talk(['芳姐|三单跑完，没人投诉。奇怪。', '芳姐|最后一关，跟我的人跑一场。', '芳姐|赢了，照片的事我讲给你听。', '林潮|输了呢？', '芳姐|输了你洗车。三十八辆。'], { hold: true }); d.grid = true; m.host.checkpointNow(m); } calm(m);
      const loop = P.routeVia([st, P.at('mall'), st]), G = P.gates(loop, 105), R = reactions(m, () => '芳姐', { every: 11 }), riv = [];
      const c = Math.cos(st.yaw), s = Math.sin(st.yaw); ['阿豪', '四眼', '肥仔'].forEach((n, i) => { const v = m.tempCar(i === 1 ? 'taxi_ev' : 'taxi', { x: st.x - s * (8 + i * 7), z: st.z - c * (8 + i * 7), yaw: st.yaw }, { driver: 'ai', name: n }); if (v) riv.push({ v, speed: 9.4 + i * 0.8 }); });
      m.banter(['阿豪|零七号，我后备箱还有客人，让让！', '四眼|我导航说你会输。', '芳姐|老陈那边我打过招呼了，放开跑。']);
      let joined = false; const res = yield* m.race(G, { rivals: riv, car: 'taxi', text: '跑赢海鸥车队', speed: 20, on: (i, n) => {
        if (i > n * 0.55 && !joined) { joined = true; const q = P.along(P.route(G[i], G[Math.min(n - 1, i + 1)]), 25); const v = m.tempCar('taxi', q, { color: 0xc23b3b, driver: 'ai', name: '芳姐' }); if (v) k.drive(v, P.routeVia([q, ...G.slice(i + 1)]), { speed: 11.5, mode: 'race' }); m.banter(['芳姐|闲着也是闲着。我也下场。', '林潮|你不是在调度台吗？！', '芳姐|无线的。九几年就无线了。']); } R.quiet(5); } });
      if (!res) return; if (res.place > 3) return m.fail(`第 ${res.place} 名。三十八辆车在等你洗。`);
      d.place = res.place; d.race = res.time; const p = P.walk(k.pos, 9); m.npc('fang', { role: 'fang', x: p.x, z: p.z, yaw: k.face(p, k.pos), anim: 'cheer', name: '芳姐' });
      yield* m.talk([['芳姐|第一。……比我当年慢一点。', '芳姐|第二。第一是我教的，算你过。', '芳姐|第三。算你过。车先洗十辆，剩下的记账。'][res.place - 1], '芳姐|那年我们四个，在水边埋了个铁盒。', '芳姐|海图撕成四片，一人一片。', '芳姐|谁先离开蛇口，谁就输。', '林潮|输什么？', '芳姐|请另外三个喝糖水，喝一辈子。', '林潮|谁先走的？', '芳姐|老魏。上了吊机，三十米高。', '芳姐|离地三十米，那还不叫走？', '芳姐|我这片塞在发票机里，拿去。', '芳姐|第二片在高俊手上。他当藏宝图。'], { npc: m.npcs.fang, shots: shots(p, k.face(p, k.pos)) });
      d.stars ??= 0; d.tips ??= 0; d.fans ??= 0; const score = Math.round(d.stars * 90 + [350, 220, 80][res.place - 1] + Math.min(250, d.tips)); return { score, medal: medalOf(score, [0, 620, 900]), money: 800 + d.tips, lines: [['海图', '第一片 / 共四片'], ['名次', `第 ${res.place}`], ['乘客星数', `${d.stars} / 6`], ['直播观众', String(d.fans)], ['小费', '¥' + d.tips]], unlocks: ['taxi', 'gig:taxi', 'race:grid', 'race:wanghai'] };
    } },
  ],
};
/** 芳姐 has had a word: nobody writes tickets while a fare asks for drifting or the fleet is racing */
function calm(m) { const w = m.ctx.wanted; if (!w) return; w.muted = true; m.later(() => { w.muted = false; }); }
function* pick(m, place, who, lines) {
  if (m.data.picked === place) return; const P = m.places, k = m.kit, here = k.car && k.dist(P.road(place)) < 45, at = here ? { x: k.pos.x, z: k.pos.z } : P.road(place), w = P.walk(at, 8); m.npc('fare', { role: 'customer', x: w.x, z: w.z, yaw: w.yaw, anim: 'wave', name: who }); m.banter([here ? '芳姐|别熄火。下一位已经在招手了。' : '芳姐|零七号，去接' + who + '。']); if (m.stage === 1) m.banter(['林潮|照片里真是你？你在船上唱过歌？', '芳姐|唱过。甲板上，风大，全靠嗓门。', '林潮|唱什么？', '芳姐|唱给浪听的。你专心看路。']);
  yield* m.goto(at, { text: '去接' + who, r: 9, stop: true, car: 'taxi', label: who, clean: true, kind: 'person' }); k.board(m.npcs.fare, k.car, 2); m.later(() => m.dropNpc('fare')); m.sfx('door'); yield* m.say(lines); m.data.picked = place; m.host.checkpointNow(m);
}
