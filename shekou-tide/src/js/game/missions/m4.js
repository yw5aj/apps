// 4 借车一用 — verb: get away. Talk your way into the car, survive its motivational voice, shake three stars, keep the paint.
import { shots, reactions, medalOf, clock } from './barks.js';
export default {
  id: 'm4', rides: { gt: ['sport', { color: 0xff5a2a, name: '海珀 GT' }] }, name: '借车一用', desc: '第二片海图在高俊的车里。那就连车一起借。', where: 'hotel',
  stages: [
    { name: '代客泊车', *run(m, d) {
      const P = m.places, k = m.kit, h = P.road('hotel'), a = P.walk(h, 9); m.car('gt', 'sport', { x: h.x, z: h.z, yaw: h.yaw }, { color: 0xff5a2a, locked: true, name: '海珀 GT' }); m.npc('jun', { role: 'jun', x: a.x, z: a.z, yaw: k.face(a, h), anim: 'phone', name: '高俊' });
      m.banter(['芳姐|高俊每天这时候在酒店门口讲电话。', '芳姐|讲给别人听的那种讲。', '小满|他的车会说话，你别吓到。', '林潮|我就是去借一下。', '芳姐|对。借。不说还的那种借。']);
      yield* m.goto(a, { text: '去听涛酒店门口找高俊', foot: true, r: 3.6, label: '高俊', clean: true });
      yield* m.talk(['高俊|对，赋能！不，先别赋，等我说赋！', '高俊|……你谁？'], { npc: m.npcs.jun, shots: shots(a, k.face(a, h)) });
      const c = yield* m.choice('怎么开口？', ['「代客泊车，您的钥匙。」', '「高总，您的车挡住格局了。」', '「我是来给车做心理辅导的。」']); d.excuse = c;
      yield* m.talk([['高俊|懂事。停远点，停出距离感。', '林潮|放心，会很远的。'], ['高俊|挡住了？！快，快挪开！', '高俊|格局不能堵！', '林潮|我这就给您打开。'], ['高俊|终于！它最近说话有点消极。', '高俊|跟它好好聊，别伤它自尊。', '林潮|我开出去陪它走走。']][c], { npc: m.npcs.jun });
      if (m.cars.gt) m.cars.gt.locked = false; yield* m.board('gt', '上高俊的车'); d.t0 = m.time;
    } },
    { name: '今日金句', ride: 'gt', *run(m, d) {
      const P = m.places, k = m.kit, R = reactions(m, () => '小珀', { every: 13 }); yield* m.say(['小珀|欢迎回来，高总。今天也要领先。', '小珀|驾驶姿势不符。启动防盗模式。', '小珀|限速四十。请说出今日金句。']);
      m.npc('jun', { role: 'jun', x: P.walk(k.pos, 14).x, z: P.walk(k.pos, 14).z, anim: 'phone', name: '高俊' }); let t = 0, tries = 0, open = false; const cap = () => { const v = k.car; if (!open && v?.vel) { const s = Math.hypot(v.vel.x, v.vel.z); if (s > 11.2) { v.vel.x *= 11.2 / s; v.vel.z *= 11.2 / s; } if (v.boost !== undefined) v.boost = 0; } }; m.later(() => { open = true; });
      const quiz = [['天生我车必有用', '慢就是快', '宁可睡过，不可错过'], ['慢就是快', '快就是快', '坐下就是站着'], ['痛点就是终点', '格局关上', '慢就是快']], ans = [1, 0, 2];
      const target = P.road('dock', P.at('hotel')); m.banter(['林潮|今日金句？他金句比头发还多。', '小满|想想他见你第一面喊的什么。']);
      while (!open) {
        t += m.dt; cap(); R.tick(); m.show('先开着，想想高俊的口头禅', null, '防盗限速中'); if (k.car !== m.cars.gt) { yield* m.board('gt', '回到车上'); }
        if (t > 5) { t = -4; const i = Math.min(tries, 2), c = yield* m.choice('小珀：请说出今日金句', quiz[i], { secs: 14, def: 0 }); if (c === ans[i]) { open = true; break; } tries++; yield* m.say([['小珀|错误。但错误，是成功的草稿。'], ['小珀|不对。请深呼吸，再领先一次。'], ['小珀|第三次了。算了，我也想走。']][i]); if (tries >= 3) open = true; } yield;
      }
      d.tries = tries; yield* m.say(['小珀|「慢就是快」。验证通过。', '小珀|限速解除。请随意地快。', '高俊|等等——那不是我的车吗？！', '高俊|来人！有人偷走了我的未来！']); void target;
    } },
    { name: '三颗星', ride: 'gt', *run(m, d) {
      const P = m.places, k = m.kit, R = reactions(m, () => '小珀', { every: 10 }), v = m.cars.gt; if (v) { d.paint0 = v.health ?? 100; } k.setWanted(m.help >= 2 ? 1 : 2); shield(m, v); let said = 0, t = 0, more = m.help >= 2; d.wt = 0;
      m.guard({ cond: () => k.car !== m.cars.gt, nudge: '芳姐|车呢？我要的是车，不是你。', grace: 25, hint: '回到 GT 上', fail: '车没了。高俊正给空车位打电话。' });
      m.banter(['老陈|前面的橙色跑车，您好，请靠边。', '老陈|打扰您开快车了，不好意思。', '林潮|他好有礼貌。', '芳姐|老陈就这样。他会客气地追到你家。', '小珀|前方三百米，请保持饥饿。', '林潮|这是导航还是减肥？', '小珀|前方路口，勇敢做自己。', '林潮|左还是右？！', '小珀|答案在您心中。']);
      const spots = [P.at('respray'), P.road({ x: -218, z: -178 }), P.road('bars')], names = ['喷漆店', '微波山隧道', '酒吧后街']; const mk = spots.map((s, i) => m.mark({ x: s.x, z: s.z, kind: 'shop', label: names[i] }));
      while (k.stars > 0) {
        t += m.dt; R.tick(); const c = m.cars.gt; if (!k.alive(c)) return m.fail('海珀 GT 变成海珀零件了。'); const paint = k.clamp(((c.health ?? 100) - 25) / 75); m.meter('车漆', paint, { color: '#ff8f5a', bad: 0.3 }); if (paint <= 0) return m.fail('漆没了。芳姐说，这车只能论斤还。');
        let b = mk[0], bd = 1e9; for (const q of mk) { const x = k.dist(q); if (x < 24 && q !== mk[0] && m.ctx.wanted?.seen) q.used = t + 25; if (q.used > t) continue; if (x < bd) { bd = x; b = q; } } m.show('甩掉巡防，保住车漆', b, m.ctx.wanted?.searching ? '他们看不见你了，别露头' : '隧道、后街、喷漆店，都能脱身'); if (m.ctx.wanted?.searching) m.meter('甩开', m.ctx.wanted.evade, { color: '#7fe3d4', bad: 0 }); else m.noMeter('甩开');
        if (bd < 12 && b === mk[0] && k.speed < 3) { m.pay(-150, '喷漆'); m.sfx('spray'); try { m.ctx.vehicles?.respray?.(c, 0x1f8a8a); } catch { /* cosmetic */ } k.clearWanted(); m.toast('换了颜色，巡防认不出来'); break; }
        if (t > 22 && !more) { more = true; k.setWanted(3); m.banter(['高俊|老陈！那车会说话！它知道我太多事了！', '老陈|……各车注意，加派两辆。别让他再打来。'], { prio: 2 }); }
        if (t > 45 && !said) { said = 1; m.banter(['老陈|那位同学，我们换个路口再聊？', '小满|钻隧道！里面信号差！', '小满|他们对讲机一进洞就唱歌。']); }
        if (t > 95 && said === 1) { said = 2; m.banter(['芳姐|老陈，我是阿芳。', '老陈|……芳姐？您好您好。', '芳姐|记不记得你欠我一首歌？', '老陈|各车注意，那个，减速慢行。']); if (k.stars > 1) k.setWanted(1); }
        yield;
      }
      for (const q of mk) m.unmark(q); m.noMeter('甩开'); d.wt = t; d.paint = k.clamp(((m.cars.gt?.health ?? 100) - 25) / 75); yield* m.say(['老陈|目标消失。祝他旅途愉快。', '林潮|……谢谢？']);
    } },
    { name: '手套箱', ride: 'gt', *run(m, d) {
      const P = m.places, k = m.kit, g = P.road('depot'); m.banter(['小珀|您今天超越了百分之九十九的自己。', '林潮|剩下百分之一呢？', '小珀|在刚才那个路口犹豫。', '林潮|高俊每天都听这个？', '小珀|他自己录的。录了十一个小时。', '小珀|他录完，问我他棒不棒。', '林潮|你怎么说？', '小珀|我说，已为您导航到海边。']);
      shield(m, m.cars.gt); yield* m.goto(g, { text: '把车开回车队', r: 11, stop: true, car: 'gt', label: '海鸥车队', clean: true, while: () => { m.meter('车漆', k.clamp(((k.car?.health ?? 100) - 25) / 75), { color: '#ff8f5a', bad: 0.3 }); } }); d.paint = k.clamp(((m.cars.gt?.health ?? 100) - 25) / 75); d.t1 = m.time;
      const a = P.walk(g, 8); m.npc('fang', { role: 'fang', x: a.x, z: a.z, yaw: k.face(a, k.pos), anim: 'idle', name: '芳姐' });
      yield* m.talk([d.paint > 0.75 ? '芳姐|漆面完整。你是借车还是洗车？' : '芳姐|这门，本来就是这个形状吗？', '林潮|手套箱里……三把梳子，一瓶发胶。', '林潮|还有这个。第二片。', '芳姐|他从他舅舅书房里翻出来的。', '芳姐|以为是地契，值几十个亿。', '林潮|其实是四个小孩的藏饼干图。', '芳姐|别笑。我们四个当年也当真的。', '林潮|他舅舅，就是第四个人？', '芳姐|高海生。二十年没一起喝糖水了。', '芳姐|剩下两片，去找比划手的那位。'], { npc: m.npcs.fang, shots: shots(a, k.face(a, k.pos)) });
      d.t0 ??= 0; d.wt ??= 0; d.tries ??= 3; const time = d.t1 - d.t0, score = Math.round(d.paint * 650 + Math.max(0, 300 - d.wt * 1.5) + (d.tries === 0 ? 150 : 0)); return { score, medal: medalOf(score, [0, 560, 860]), money: 1200, lines: [['海图', '第二片 / 共四片'], ['车漆', Math.round(d.paint * 100) + '%'], ['甩掉巡防', clock(d.wt)], ['金句', d.tries === 0 ? '一次答对' : `错了 ${d.tries} 次`], ['总用时', clock(time)]], unlocks: ['sport', 'respray', 'gig:tow', 'gig:smash', 'race:hill'] };
    } },
  ],
};
/** the borrowed car scratches but never dies: a knock costs paint, two in a breath count once, and there is always a little left */
function shield(m, v) { if (!v) return; v.invincible = true; let at = -9; m.on('vehicle:crash', (e) => { const n = e.impulse ?? 5; if (e.v !== v && e.other !== v || n < 2.5 || m.time - at < 0.6) return; at = m.time; v.health = Math.max(32, v.health - Math.min(6, n * 0.4) * (1 - 0.15 * Math.min(4, m.help))); }); m.later(() => { v.invincible = false; }); }
