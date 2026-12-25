// Shorter town jobs: 冲摊挑战, 追逃单, 糖水餐车.
import { reactions, medalOf, par } from '../missions/barks.js'; import { pick } from './taxi.js';
export const smash = {
  id: 'smash', name: '冲摊挑战', kind: 'gig', icon: 'smash', where: 'bars', desc: '九十秒，撞翻一切可以撞翻的。摊主们都投了保，很期待你。', unlock: 'gig:smash', rides: { car: ['minitruck', {}] },
  stages: [{ name: '九十秒', *run(m, d) {
    const k = m.kit, P = m.places; if (!k.car) { m.car('car', 'minitruck', P.road(k.pos), {}); yield* m.board('car', '上码头小卡'); } yield* m.say(['张老板|来来来！我这摊子要换新的！', '张老板|往这儿撞！保险明天到期！']); const W = { stall: 60, hydrant: 50, hoarding: 40, bench: 30, umbrella: 30, bike: 25, sign: 20, bin: 15, cone: 10, box: 10, misc: 15 };   // by prop family
    let score = 0, chain = 0, heat = 0; const names = []; m.on('prop:break', (e) => { if (e.sim && k.car?.sim && e.sim !== k.car.sim) return; const w = W[e.family] ?? W[e.kind] ?? 15; chain++; heat = 2.6; const x = 1 + Math.min(9, Math.floor(chain / 4)); score += w * x; d.n = (d.n || 0) + 1; d.maxChain = Math.max(d.maxChain || 0, chain); if (chain % 8 === 0) { m.toast(`连撞 ${chain}！×${x}`); m.sfx('combo', { pitch: 1 + chain / 40 }); } if (names.length < 3) names.push(e.kind); }); m.on('air', (e) => { if ((e.time || 0) > 0.5) { score += 100; heat = 3; m.toast('腾空 +100'); } });
    m.stay({ x: k.pos.x, z: k.pos.z }, 420, '张老板|摊子在这边！你去哪？'); const T = m.timer(90, { label: '剩余' }), R = reactions(m, () => '小满', { every: 12 });
    while (T.left > 0) { heat -= m.dt; if (heat <= 0) chain = 0; R.tick(); m.meter('连撞', heat / 2.6, { color: '#ff7a59', bad: 0 }); m.show(`得分 ${score}`, null, chain > 2 ? `连撞 ${chain}` : '别停，连着撞分更高'); m.progress(score, 3000, '金牌'); yield; }
    d.score = score; const medal = medalOf(score, [500, 1500, 3000]); yield* m.say([['张老板|就这？我自己拆都比你快。'], ['张老板|不错，明天进新货！'], ['张老板|漂亮！那把伞我恨了三年！'], ['张老板|艺术！我要把现场留着！']][medal]); return { score, medal, money: 100 + Math.round(score / 6), lines: [['得分', String(score)], ['撞翻', (d.n || 0) + ' 件'], ['最长连撞', String(d.maxChain || 0)]] };
  } }],
};
const RUN = [{ n: '充电宝大王', t: 'sedan', l: ['逃单的|我只是忘了还！忘了六十个！', '逃单的|我手机还剩百分之二！等我充完！'], e: '逃单的|还你还你！还满电呢！', s: 17 }, { n: '停车费刺客', t: 'suv', l: ['逃单的|停了三年，哪有不打折的！', '逃单的|我以为那是我家！'], e: '逃单的|行，我交。能开发票吗？', s: 18 }, { n: '吃霸王餐的美食家', t: 'hatch', l: ['逃单的|那盘牛河没锅气！我不服！', '逃单的|我可以写差评，我不能付钱！'], e: '逃单的|其实很好吃……我就是紧张。', s: 19 }, { n: '借了梯子的邻居', t: 'minitruck', l: ['逃单的|梯子我还要用！', '逃单的|再借两年！就两年！'], e: '逃单的|给给给。你家灯泡我换好了。', s: 16 }, { n: '高俊', t: 'roadster', l: ['高俊|我不是逃单！我是延迟满足！', '高俊|付款，是昨天的思维！'], e: '高俊|……能刷脸吗？能不能便宜点？', s: 20 }];
export const tow = {
  id: 'tow', name: '追逃单', kind: 'gig', icon: 'tow', where: 'depot', desc: '芳姐的账本上有几个名字。追上，碰停，收钱，讲道理。', unlock: 'gig:tow', rides: { car: ['taxi', {}] },
  stages: [{ name: '追', *run(m, d) {
    const k = m.kit, P = m.places; d.n = 0; d.earned = 0; const bag = [...RUN].sort(() => m.rng() - 0.5); if (!k.car) { m.car('car', 'taxi', P.road(k.pos), {}); yield* m.board('car', '上车'); }
    for (const Q of bag) {
      const at = P.road(pick(m, k.pos, 90, 190)), v = m.tempCar(Q.t, at, { driver: 'ai', name: Q.n }); if (!v) return tow.settle(d); let t = -1e9, warned = false; const flee = () => { const a = Math.atan2(v.pos.x - k.pos.x, v.pos.z - k.pos.z) + (m.rng() - 0.5) * 1.6, g = P.road(P.walk({ x: v.pos.x + Math.sin(a) * 480, z: v.pos.z + Math.cos(a) * 480 }, 60, m.rng)); k.drive(v, P.route(v.pos, g), { speed: Q.s - 2.5 + d.n * 0.5, mode: 'flee', stop: false, rubber: () => k.dist(v.pos) - 25 }); };
      m.banter(['芳姐|目标：' + Q.n + '。', '芳姐|碰停就行，别碰散。']); const R = reactions(m, () => '芳姐', { every: 13 }), T = m.timer(110, { label: '别让他跑了', on: () => { gone = true; } }); let gone = false;
      const ok = yield* m.ram(v, { hits: 3, text: `追上${Q.n}，碰停`, label: Q.n, quit: () => gone || (warned && k.dist(v.pos) > 330), onHit: (n) => { m.bark('run' + Q.n, Q.l); void n; }, while: (_, dd) => { R.tick(); t += m.dt; if (dd < 60 && !warned) { warned = true; t = 1e9; m.bark('see' + Q.n, Q.l); } if (t > 15 && (dd < 130 || t > 40)) { t = 0; flee(); } } });
      if (!ok) { m.noTimer(); k.release(v); d.miss = (d.miss || 0) + 1; yield* m.say([d.miss > 2 ? '芳姐|跑了三个。今天先收，账本锁着呢。' : m.rng.pick(['芳姐|跑了。画个叉，下一个。', '芳姐|让他跑。蛇口就一个出口。'])]); if (d.miss > 2) return tow.settle(d); continue; } k.halt(v); const fee = 160 + d.n * 60 + Math.round(T.left); m.noTimer(); d.n++; d.earned += fee; m.host.gigScore(m, d.earned); yield* m.say([Q.e, m.rng.pick(['芳姐|收到。账本上划掉一个。', '芳姐|他妈妈我认识。我不会说的。', '芳姐|下一个。蛇口就这么大。'])]); m.pay(fee, '追回 ' + Q.n); k.release(v); m.progress(d.n, bag.length, '追回');
    }
    yield* m.say(['芳姐|账本清了。二十年头一回。', '芳姐|剩一页，写着我自己。不用追。']); return tow.settle(d);
  } }],
  settle: (d) => ({ score: d.earned || 0, medal: medalOf(d.n || 0, [1, 3, 5]), lines: [['追回', `${d.n || 0} / 5`], ['收入', '¥' + (d.earned || 0)]] }),
};
const BASE = ['红豆沙', '绿豆沙', '芝麻糊', '马蹄爽'], SUGAR = ['少糖', '正常糖', '加糖'], TOP = ['加陈皮', '加丸子', '加椰奶'];
export const dessert = {
  id: 'dessert', name: '糖水餐车', kind: 'gig', icon: 'food', where: 'bingji', desc: '开着炳记到处摆摊。记住每个人要什么，汤别洒。', unlock: 'gig:dessert', rides: { cart: ['dessert', { name: '糖水车' }] },
  stages: [{ name: '出摊', *run(m, d) {
    const k = m.kit, P = m.places; d.served = 0; d.right = 0; d.earned = 0; if (k.car?.type !== 'dessert') { m.car('cart', 'dessert', P.road(k.pos), { name: '糖水车' }); yield* m.board('cart', '上糖水车', { r: 260 }); } else { m.cars.cart = k.car; m.carSpec.cart = { type: 'dessert', opts: {} }; } const S = m.soup({ label: '锅' }), R = reactions(m, () => '炳叔', { every: 14 }), stops = ['plaza', 'seapark', 'mall', 'park', 'square', 'bars'].sort(() => m.rng() - 0.5);
    m.banter(['炳叔|出摊三件事：汤要热，嘴要甜，车要稳。', '林潮|您嘴什么时候甜过？', '炳叔|所以要你开。']);
    for (let i = 0; i < 4; i++) {
      const at = P.road(stops[i]); yield* m.goto(at, { text: `第 ${i + 1} 站：去摆摊`, r: 11, stop: true, car: 'cart', label: '摆摊', kind: 'gig', clean: true, while: () => { S.tick(); R.tick(); } }); const n = 2 + Math.min(2, i), orders = Array.from({ length: n }, (_, j) => ({ who: ['小朋友', '遛狗的', '加班的', '唱歌的'][j], b: m.rng.pick(BASE), s: m.rng.pick(SUGAR), t: m.rng.pick(TOP) })); yield* m.say(orders.map((o) => `${o.who}|${o.b}，${o.s}，${o.t}。`)); m.show('照着刚才说的做', null);
      for (const o of orders) { const right = `${o.b}·${o.s}·${o.t}`, opts = [right]; while (opts.length < 3) { const x = `${m.rng.pick(BASE)}·${m.rng() < 0.6 ? o.s : m.rng.pick(SUGAR)}·${m.rng.pick(TOP)}`; if (!opts.includes(x)) opts.push(x); } opts.sort(() => m.rng() - 0.5); const c = yield* m.choice(`${o.who}要的是？`, opts), ok = opts[c] === right, pay = ok ? Math.round(20 + 30 * S.v + i * 6) : 6; d.served++; if (ok) d.right++; d.earned += pay; m.host.gigScore(m, d.earned); m.pay(pay, ok ? '做对了' : '做错了，也喝了'); m.sfx(ok ? 'good' : 'bad'); yield* m.say([ok ? m.rng.pick([`${o.who}|就是这个味道！`, `${o.who}|哇，你记得我！`, `${o.who}|船上那家？我小时候喝过。`]) : m.rng.pick([`${o.who}|这不是我点的……但是好喝。`, '炳叔|错了。没事，他不敢说。'])]); }
    }
    yield* m.say(['炳叔|锅空了，收摊。', '炳叔|剩一碗，给你的。坐下喝。']); return dessert.settle(d);
  } }],
  settle: (d) => ({ score: d.earned || 0, medal: medalOf(d.served ? d.right / d.served : 0, [0.4, 0.75, 1]), lines: [['出了', (d.served || 0) + ' 碗'], ['做对', (d.right || 0) + ' 碗'], ['收入', '¥' + (d.earned || 0)]] }),
}; void par;
