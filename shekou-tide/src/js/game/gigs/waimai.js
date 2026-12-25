// 小满外卖 — stacked orders with their own clocks. The puzzle is the order you drop them in; the bike slips through where cars cannot.
import { reactions, par, medalOf } from '../missions/barks.js'; import { pick } from './taxi.js';
const FOOD = ['双拼糖水', '炒牛河', '艇仔粥', '热狗，不要狗', '一整只烧鹅', '四杯冻柠茶', '生日蛋糕（写错名字）', '一颗西瓜', '肠粉，多酱', '半打椰子', '麻辣烫，微微微辣', '二十个包子'];
const NOTE = ['备注：别敲门，猫在睡。', '备注：请大声敲门，我在睡。', '备注：帮我骂楼上一句。', '备注：放门口，但要放得好看。', '备注：我在减肥，别告诉别人。', '备注：到了学一声海鸥。', '备注：如果是帅哥，说我不在。', '备注：葱放旁边，别放心上。'];
const THX = ['谢谢！……怎么是一张脸？我以为是无人机。', '这么快！你是不是住我家楼下？', '汤没洒？你是杂技团的吧。', '正好饿到会背菜谱。', '海鸥叫得真像。', '哇，还热。五星，字我慢慢打。'], LATE = ['我已经吃了隔壁的了。……也行，再吃一顿。', '面坨了。夹一筷子，整碗都起来了。', '你是走来的吗？背着车走来的？'];
export const waimai = {
  id: 'waimai', name: '小满外卖', kind: 'gig', icon: 'food', where: 'bingji', desc: '一次接几单，先送哪单你说了算。准时越多，波次越大。', unlock: 'gig:waimai', rides: { bike: ['ebike', { name: '小满电驴' }] },
  stages: [{ name: '送餐', *run(m, d) {
    const P = m.places, k = m.kit; d.wave = 0; d.ontime = 0; d.total = 0; d.earned = 0; if (!k.car) { m.car('bike', 'ebike', P.road(k.pos), { name: '小满电驴' }); m.nudge('小满|电驴借你，刹车要早点捏。再早一点。'); yield* m.board('bike', '骑上小满的电驴', { r: 260 }); }
    const R = reactions(m, () => '小满', { every: 15 }); let miss = 0;
    while (miss < 3) {
      d.wave++; const n = Math.min(5, 1 + d.wave), shop = P.road(pick(m, k.pos, 60, 220)); yield* m.goto(shop, { text: `第 ${d.wave} 波：去店里取 ${n} 单`, r: 9, stop: true, label: '取餐', kind: 'gig', while: () => R.tick() }); m.sfx('pickup'); const list = []; let at = shop, budget = 0;
      for (let i = 0; i < n; i++) { const s = pick(m, shop, 130, 420), r = P.road(s); budget = Math.max(budget, 0) + par(P.len(P.route(at, r)), 11.5) + 7; at = r; list.push({ x: r.x, z: r.z, food: m.rng.pick(FOOD), left: budget + 14, mk: m.mark({ x: r.x, z: r.z, kind: 'delivery', label: '' }) }); }
      m.banter([`小满|${n} 单：${list[0].food}打头。`, '小满|' + m.rng.pick(NOTE)]); let done = 0;
      while (list.length) {
        let near = null, nd = 1e9, urgent = null; for (const o of list) { o.left -= m.dt; o.mk.label = `${o.food} ${Math.max(0, Math.ceil(o.left))}秒`; o.mk.color = o.left < 12 ? 0xff4b3a : undefined; const dd = k.dist(o); if (dd < nd) { nd = dd; near = o; } if (!urgent || o.left < urgent.left) urgent = o; }
        R.tick(); m.show(nd < 45 ? `送到：${near.food}` : `最急的一单：${urgent.food}`, (nd < 45 ? near : urgent).mk, `还有 ${list.length} 单，顺序你定`); m.objective.timer = { left: Math.max(0, urgent.left), total: 60, label: '最急' }; m.progress(done, n, `第 ${d.wave} 波`);
        if (nd < 8 && k.speed < 2.5) { const o = near, ok = o.left > 0; list.splice(list.indexOf(o), 1); m.unmark(o.mk); done++; d.total++; if (ok) d.ontime++; else miss++; const pay = ok ? Math.round(26 + d.wave * 6 + Math.min(20, o.left * 0.6)) : 8; d.earned += pay; m.host.gigScore(m, d.earned); m.pay(pay, ok ? '准时送达' : '迟到，扣了点'); m.sfx(ok ? 'deliver' : 'bad'); m.bark(ok ? 'thx' : 'late', (ok ? THX : LATE).map((x) => '顾客|' + x)); if (miss >= 3) break; } yield;
      }
      for (const o of list) m.unmark(o.mk); m.objective.timer = null; if (miss < 3) { const bonus = d.wave * 40; d.earned += bonus; m.pay(bonus, `第 ${d.wave} 波完成`); yield* m.say([m.rng.pick(['小满|全送完？你是章鱼吧。', '小满|这波可以吹三天。', '小满|平台说你是机器人，我说不是。', '小满|下一波更多。别怪我，怪晚饭。'])]); }
    }
    yield* m.say(['小满|三单迟到，平台请你休息一下。', '小满|没事，平台自己也常常掉线。']); return waimai.settle(d);
  } }],
  settle: (d) => ({ score: d.earned || 0, medal: medalOf(d.wave || 0, [2, 4, 6]), lines: [['波次', '第 ' + (d.wave || 0) + ' 波'], ['准时', `${d.ontime || 0} / ${d.total || 0}`], ['收入', '¥' + (d.earned || 0)]] }),
};
