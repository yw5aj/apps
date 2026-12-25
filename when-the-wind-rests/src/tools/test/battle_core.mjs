// 战斗纯逻辑测试：node tools/test/battle_core.mjs   （battle.py 会调用它）
// 每条一行 ✓/✗。△ 已知问题 = 游戏真 bug，断言写的是该有的样子；没修之前不拦发版（跟 puzzle.py 一样），修好了会变 ✓。
import { Battle, SKILLS, COMBOS, ITEMS, JIAMA, TROOPS, ENEMIES, STATUS, TUNE } from '../../site/js/battle/core.js';
import { SETS } from '../../site/js/data/jiama.js';
import { run, partyFor } from '../battle/sim.mjs';

let pass = 0, fail = 0, known = 0;
const ok = (c, name, d) => { c ? pass++ : fail++; console.log((c ? '✓ ' : '✗ ') + name + (c || d === undefined ? '' : '　→ ' + (typeof d === 'string' ? d : JSON.stringify(d)))); return !!c; };
const bug = (c, name, d) => { if (c) { pass++; console.log('✓ ' + name + '（已知问题已修好，可以改回普通检查）'); } else { known++; console.log('△ 已知问题：' + name + (d === undefined ? '' : '　→ ' + (typeof d === 'string' ? d : JSON.stringify(d)))); } };
const near = (a, b, e = .011) => Math.abs(a - b) <= e;
const guard = (name, f) => { try { f(); } catch (e) { ok(false, name + ' 抛错', String(e.stack).split('\n').slice(0, 3).join(' | ')); } };

// ───── 小工具：把回合交给指定的人，随机数钉死在 .5（伤害浮动正好 ×1）─────
const P3 = (lv = 13) => ['zhouyi', 'xiaoman', 'ayun'].map(id => ({ id, lv }));
/** 默认敌人：催（风，三个结，被打时没有额外反应），血厚打不死 */
function mk(o = {}) {
  const b = new Battle({ troop: { id: 'test', lv: 13, foes: o.foes || ['cui'], ch: 1, hp: o.hpx ?? 40, atk: 1, exp: 100, drops: [], boss: o.boss, tutorial: 0, bang0: 0, ...o.troop }, party: o.party || P3(), inv: o.inv || {}, jiama: o.jm || {}, difficulty: o.diff || 'standard', seed: 7, tea: o.tea });
  b.rng = () => o.rng ?? .5; b.party.forEach(p => { p.bang = 0; }); b.xian = 0; b.take(); return b;
}
const Z = b => b.hero('zhouyi'), M = b => b.hero('xiaoman'), Y = b => b.hero('ayun');
/** 轮到 u：别人都往后排，返回 next() 的结果 */
function give(b, u) { b.units.forEach(x => { x.av = x === u ? 0 : Math.max(x.av, 50); }); return b.next(); }
/** 让某人做一件事，返回这一下产生的事件 */
function act(b, u, a, grade = 1) { const r = give(b, u); if (r !== u) throw new Error(u.name + ' 没轮到'); b.take(); b.playerAct(a, grade); return b.take(); }
function foeAct(b, e, id, target, grade = 0) { if (id) { b.setIntent(e, id); if (target) e.intent.target = target.uid; } if (give(b, e) !== e) throw new Error('敌人没轮到'); b.take(); b.enemyAct(e, grade); return b.take(); }
const dmg = (l, uid) => l.filter(e => e.t === 'dmg' && (!uid || e.u === uid)).reduce((s, e) => s + e.n, 0);
const has = (l, t, f = () => true) => l.some(e => e.t === t && f(e));
const half = b => b.party.forEach(p => { p.hp = Math.round(p.maxHp * .3); });
const healed = (b, f) => { half(b); const h = b.party.map(p => p.hp); f(); return b.party.map((p, i) => +((p.hp - h[i]) / p.maxHp).toFixed(3)); };
/** 敌人行动被推后了几轮 */
const pushed = (b, e, f) => { const a = e.av; let d = 0; const o = b.delay.bind(b); b.delay = (u, k) => { const x = u.av; o(u, k); if (u === e) d += (u.av - x) / b.gap(u); }; f(); b.delay = o; return d; };
const E = b => b.enemies[0];
/** 伤害倍率（没按准、绷 0），除掉攻击力 */
const mul = (b, u, e, el = null, bang = 0) => b.factor(u, e, { el, power: 1, bang, grade: 0 }).m / u.atk;
const says = (desc, ...w) => w.every(x => desc.includes(x));

console.log('── 一、每组敌人 × 三种难度，都打得完 ──');
{ // 目标胜率：BATTLE.md 小怪 100%、头目约 97%（标准）。轻松不该更难；硬核允许输，但要打得完
  const N = 40, NB = 120, bad = []; let games = 0; const used = { skill: new Set(), combo: new Set() };
  const finite = b => b.units.every(u => [u.hp, u.bang, u.av, u.maxHp, u.atk].every(Number.isFinite)) && [b.xian, b.loot.money].every(Number.isFinite);
  const table = {};
  for (const id of Object.keys(TROOPS)) for (const diff of ['easy', 'standard', 'hard']) for (const style of ['sensible', 'masher']) {
    const boss = TROOPS[id].boss, n = style === 'masher' ? 12 : boss && diff === 'standard' ? NB : N; let win = 0, stuck = 0, nan = 0, range = 0;
    for (let i = 0; i < n; i++) {
      const b = run(id, style, i * 7919 + 13, { diff, on: (b, l) => { if (!finite(b) || l.some(e => 'n' in e && typeof e.n === 'number' && !Number.isFinite(e.n))) nan++; if (b.party.some(p => p.hp < 0 || p.hp > p.maxHp || p.bang < 0 || p.bang > 100) || b.xian < 0 || b.xian > 5 || b.enemies.some(e => e.hp < 0 || e.hp > e.maxHp || e.knots < 0)) range++; l.forEach(e => e.t === 'act' && used[e.a.kind]?.add(e.a.id)); } });
      games++; if (!b.over) stuck++; if (b.over === 'win') win++; const r = b.result(); if (![r.exp, r.money, ...Object.values(r.expEach), ...Object.values(r.hp)].every(Number.isFinite)) nan++;
    }
    if (stuck || nan || range) bad.push({ id, diff, style, stuck, nan, range }); if (style === 'sensible') table[id + diff] = win / n;
  }
  ok(!bad.length, `${games} 场全部有结果：不锁死、不出 NaN、血/绷/闲都在范围内`, bad.slice(0, 5));
  const ids = Object.keys(TROOPS), w = (d, f) => ids.filter(f).map(i => [i, table[i + d]]);
  const B = i => TROOPS[i].boss, mn = l => l.reduce((a, c) => (c[1] < a[1] ? c : a));
  ok(mn(w('standard', i => !B(i)))[1] >= .97, '标准难度：每组小怪合理玩家胜率 ≥97%（目标 100%）', mn(w('standard', i => !B(i))));
  ok(mn(w('standard', B))[1] >= .9, '标准难度：每个头目胜率 ≥90%（目标 96～100%）', mn(w('standard', B)));
  ok(mn(w('easy', () => true))[1] >= .97, '轻松难度：谁都打得过（≥97%）', mn(w('easy', () => true)));
  ok(mn(w('hard', i => !B(i)))[1] >= .8, '硬核难度：小怪仍 ≥80%', mn(w('hard', i => !B(i))));
  ok(mn(w('hard', B))[1] >= .3, '硬核难度：头目难，但不是打不过（≥30%）', mn(w('hard', B)));
  const mash = ['boss_xunhuan', 'boss_baokuan', 'boss_tangping', 'boss_luoquan'].map(id => { let n = 0; for (let i = 0; i < 40; i++) n += run(id, 'masher', i * 101 + 5, { diff: 'standard' }).over === 'win'; return [id, n / 40]; });
  ok(mash.every(x => x[1] <= .15), '标准难度：头目不能靠乱按过（≤15%）', mash);
}

console.log('── 二、规则 ──');
guard('克制', () => {
  const cyc = { feng: 'cui', hua: 'haoping', xue: 'daka', yue: 'jingyin' }, beats = { feng: 'hua', hua: 'xue', xue: 'yue', yue: 'feng' }, bad = [];
  for (const el in beats) for (const te in cyc) { const b = mk({ foes: [cyc[te]] }), e = b.enemies[0], f = b.factor(Z(b), e, { el, power: 1, bang: 0, grade: 0 }), want = beats[el] === te ? 1.35 : beats[te] === el ? .65 : 1; if (!near(f.m / Z(b).atk, want, .001) || !!f.weak !== (want > 1)) bad.push([el, te, f.m / Z(b).atk]); }
  ok(!bad.length, '克制：风>花>雪>月>风，克 ×1.35、被抵 ×0.65，其余 ×1（16 种组合）', bad);
  const b = mk(), e = b.enemies[0]; let l = act(b, Z(b), { kind: 'skill', id: 'gongpai', target: e.uid }); const w = e.knots; act(b, M(b), { kind: 'skill', id: 'banshou', target: e.uid });
  ok(w === 2 && e.knots === 2 && has(l, 'dmg', x => x.weak), '打中弱点掉一个结，打不中不掉');
});
guard('按准', () => {
  const at = [0, 1, 2].map(g => { const b = mk(); return dmg(act(b, Z(b), { kind: 'skill', id: 'gongpai', target: b.enemies[0].uid }, g)); });
  ok(near(at[1] / at[0], 1.12, .02) && near(at[2] / at[0], 1.25, .02), '按准进攻 ×1 / 1.12 / 1.25', at);
  const df = [0, 1, 2].map(g => { const b = mk(); Z(b).bang = 40; b.party.forEach(p => { p.hp = p.maxHp; }); const l = foeAct(b, b.enemies[0], 'zai', Z(b), g); return [dmg(l, 'p0'), Z(b).bang]; });
  ok(near(df[1][0] / df[0][0], .78, .03) && near(df[2][0] / df[0][0], .55, .03), '按准防守 ×1 / .78 / .55', df);
  ok(df[2][1] === 40 - 7 + 6 && df[0][1] === 52, '防准：绷 −7，「催」只涨一半', df);
  const b = mk({ hpx: 400 }); let x = 0; for (let i = 0; i < 3; i++) x = act(b, Z(b), { kind: 'skill', id: 'gongpai', target: 'e0' }, 2).some(e => e.t === 'streak'); ok(x, '每三个「准」闲 +1');
});
guard('绷与崩', () => {
  const d = [0, 100].map(g => { const b = mk(), f = b.factor(Z(b), b.enemies[0], { el: null, power: 1, bang: g }); return f.m; }); ok(near(d[1] / d[0], 1.6, .001), '绷满伤害 +60%');
  const b = mk(), z = Z(b), e = b.enemies[0]; z.bang = 95; z.av = 0; const l = act(b, z, { kind: 'skill', id: 'gongpai', target: e.uid }); ok(z.collapsed === 2 && has(l, 'collapse'), '绷到 100 就崩');
  const n0 = (() => { const c = mk(); return dmg(foeAct(c, c.enemies[0], 'zai', Z(c)), 'p0'); })(); z.hp = z.maxHp; ok(near(dmg(foeAct(b, e, 'zai', z), 'p0') / n0, 1.8, .03), '崩着挨打 ×1.8');
  const s1 = give(b, z), s2 = give(b, z), s3 = give(b, z); ok(s1 === null && s2 === null && s3 === z && z.bang === 30 && !z.collapsed, '崩了躺两回合，起来时绷 30', [!!s1, !!s2, !!s3, z.bang]);
});
guard('松动', () => {
  const b = mk(), e = b.enemies[0]; b.setIntent(e, 'zai'); e.av = 10; const a0 = e.av; b.knock(e, 3); const l = b.take(); ok(e.loose && e.intent === null && e.av > a0 && b.xian === 1 && has(l, 'break'), '结清零=松动：意图取消、行动推后、闲 +1');
  ok(near(mul(b, Z(b), e), 1.5, .001), '松动时受伤 ×1.5'); ok(give(b, e) === null && !e.loose && e.knots === e.maxKnots && e.intent, '下回合它收紧：结补满、重新有意图');
});
guard('顶着', () => {
  const b = mk(), e = b.enemies[0]; M(b).bang = 70; act(b, M(b), { kind: 'skill', id: 'banshou', target: e.uid }); ok(e.knots === 2, '绷 ≥70 出手，多掉一个结'); const c = mk(); M(c).bang = 69; act(c, M(c), { kind: 'skill', id: 'banshou', target: 'e0' }); ok(c.enemies[0].knots === 3, '绷 69 不多掉');
  const t = mk(); half(t); Z(t).bang = 80; const h = Z(t).hp; act(t, Z(t), { kind: 'rest' }); ok(Z(t).bang === 30 && t.xian === 2 && near((Z(t).hp - h) / Z(t).maxHp, .1), '歇：绷 −50、心力 +10%；绷 ≥70 时闲给两格', [Z(t).bang, t.xian]); act(t, M(t), { kind: 'rest' }); ok(t.xian === 3, '平时歇，闲给一格');
});
guard('三道茶', () => {
  const b = mk({ inv: { kucha: 1, rushan: 1, huiweicha: 1 }, boss: 1 }), z = Z(b); act(b, z, { kind: 'item', id: 'kucha', target: 'p0' }); ok(b.tea.join() === 'ku', '喝苦的，进度一格'); act(b, z, { kind: 'item', id: 'rushan', target: 'p0' }); half(b); b.party.forEach(p => { p.bang = 80; }); b.xian = 0;
  const h = M(b).hp; const l = act(b, z, { kind: 'item', id: 'huiweicha' }); ok(has(l, 'tea') && near((M(b).hp - h) / M(b).maxHp, .15 + .4, .015) && M(b).bang === 25 && b.xian === 2 && M(b).st.hu && !b.tea.length, '苦→甜→回味：全队回四成、绷 −40、护、闲 +2（另加回味茶本身）', [(M(b).hp - h) / M(b).maxHp, M(b).bang, b.xian]);
  const c = mk({ inv: { rushan: 1, kucha: 1 }, tea: ['ku'], boss: 1 }); ok(c.tea.join() === 'ku', '进度能从上一场带进来'); act(c, Z(c), { kind: 'item', id: 'kucha', target: 'p0' }); ok(c.tea.join() === 'ku', '顺序错了从苦重来');
  const w = mk({ inv: { kucha: 1 }, hpx: .01 }); act(w, Z(w), { kind: 'item', id: 'kucha', target: 'p0' }); w.knock(w.enemies[0], 9); act(w, Z(w), { kind: 'skill', id: 'gongpai', target: 'e0' }); ok(w.over === 'win' && w.result().tea.join() === 'ku', '赢了：没喝完的茶记进结果');
});
guard('顺手吃', () => {
  const b = mk({ inv: { rushan: 3, binggun: 1 } }), z = Z(b); give(b, z); b.playerAct({ kind: 'item', id: 'rushan', target: 'p0' }); ok(b.actor === z, '小怪战吃第一口不占回合'); b.playerAct({ kind: 'item', id: 'rushan', target: 'p0' }); ok(b.actor !== z, '第二口占回合'); const c = mk({ inv: { rushan: 1 }, boss: 1 }); give(c, Z(c)); c.playerAct({ kind: 'item', id: 'rushan', target: 'p0' }); ok(c.actor === null, '头目战吃东西照常占回合');
});
guard('合击规则', () => {
  const b = mk({ hpx: 400 }), z = Z(b); give(b, z); ok(b.cannot(z, { kind: 'combo', id: 'luxian' }) === '闲不够', '闲不够不能合'); b.xian = 3; M(b).collapsed = 1; ok(/起不来/.test(b.cannot(z, { kind: 'combo', id: 'luxian' })), '搭档崩着不能合'); M(b).collapsed = 0;
  b.playerAct({ kind: 'combo', id: 'luxian', target: 'e0' }, 2); ok(b.xian === 2, '合击花两格，全准返一格', b.xian); ok(b.cost({ kind: 'combo', id: 'luxian' }) === 3 && b.cost({ kind: 'combo', id: 'haidiyue' }) === 2, '同一个合击连着用贵一格，换一个不贵');
  const f = mk({ hpx: 400 }); f.xian = 5; const fl = act(f, Z(f), { kind: 'combo', id: 'fenghuaxueyue' }, 2); bug(has(fl, 'moqi') && f.xian === 1, `「风花雪月」全按准，画面写「有默契！闲+1」，实际闲是 ${f.xian}（core.js playerAct 先加后扣，满五格时加的那格被封顶吃掉；三个准的 +1 也一样）`);
  const c = mk({ party: P3(3) }); c.xian = 5; give(c, Y(c)); ok(!c.combosOf(Y(c)).length, '等级不到，没有这个默契');
});
guard('焚甲马规则', () => {
  const b = mk({ jm: { zhouyi: ['qiaolu', 'biji'] } }), z = Z(b); give(b, z); b.playerAct({ kind: 'burn', id: 'qiaolu' }); ok(b.actor === z && b.xian === 3, '焚甲马不占回合'); ok(b.cannot(z, { kind: 'burn', id: 'qiaolu' }) === '已经焚了' && b.cannot(z, { kind: 'burn', id: 'biji' }) === '一回合焚一张', '一回合一张、一场一次'); ok(b.pas('comboCheap') === 1, '焚掉后被动还在');
  act(b, z, { kind: 'rest' }); give(b, z); ok(b.cannot(z, { kind: 'burn', id: 'biji' }) === null, '下回合能焚另一张');
});
guard('动静大', () => {
  const b = mk({ foes: ['jingyin'], hpx: 400 }); let l = act(b, Z(b), { kind: 'skill', id: 'gongpai', target: 'e0' }); const quiet = !has(l, 'counter'); l = act(b, M(b), { kind: 'skill', id: 'fenghuolun' }); ok(quiet && has(l, 'counter') && M(b).st.jing, '静音：普攻没事，涨绷 ≥18 的招会被嘘'); give(b, M(b)); ok(b.cannot(M(b), { kind: 'skill', id: 'fenghuolun' }) === '嘘——' && !b.cannot(M(b), { kind: 'skill', id: 'banshou' }), '被嘘以后只能普攻');
});
guard('封顶', () => {
  const cap = d => { const b = mk({ diff: d }), z = Z(b); b.enemies[0].atk = 1e5; b.lastStand = false; return dmg(foeAct(b, b.enemies[0], 'zai', z), 'p0') / z.maxHp; }; ok(near(cap('easy'), .55) && near(cap('standard'), .72) && cap('hard') >= 1, '单下伤害封顶：轻松 55%、标准 72%、硬核不封', [cap('easy'), cap('standard'), cap('hard')]);
});
guard('再使点劲', () => {
  const play = (rest, n = 200) => { const b = new Battle({ troop: 'boss_jin', party: partyFor(TROOPS.boss_jin), seed: 3 }); let g = 0; while (!b.over && g++ < n) { const u = b.next(); if (!u) continue; if (u.side === 'p') { b.party.forEach(p => { p.hp = p.maxHp; }); b.playerAct(rest || u.bang > 80 && rest === null ? { kind: 'rest' } : { kind: 'skill', id: u.skills[0], target: 'e0' }, 2); if (!rest) u.bang = 0; } else b.enemyAct(u, 1); b.take(); } return b; };
  const hit = play(false), r = play(true); ok(!hit.over && hit.enemies[0].hp > 0 && hit.enemies[0].mem.jin >= 100, '「再使点劲」：光打，200 手也打不倒，劲只涨不落', [hit.over, hit.enemies[0].mem.jin]); ok(r.over === 'win' && r.enemies[0].mem.jin === 0, '「再使点劲」：一直歇，劲归零就松手', [r.over, r.acts]);
  const b = new Battle({ troop: 'boss_jin', party: partyFor(TROOPS.boss_jin), seed: 3 }), e = b.enemies[0], j = e.mem.jin; act(b, b.party[0], { kind: 'rest' }, 0); ok(e.mem.jin < j, '歇一下，劲就少一点（呼吸圈没按上也算）'); const k = e.mem.jin; act(b, b.party[1], { kind: 'skill', id: 'banshou', target: 'e0' }); ok(near(e.mem.jin, k + 7), '打一下，劲 +7');
});
guard('头目续打', () => { const b = new Battle({ troop: 'boss_xunhuan', party: P3(4), resume: 2, seed: 1 }); ok(b.boss.phase === 2 && b.boss.hp / b.boss.maxHp <= .461 && b.enemies.filter(e => !e.down).length === 3, '头目输了接着打：从第三段起，点歌客也在场', [b.boss.phase, b.enemies.length]); });
guard('逃跑', () => {
  const b = mk({ rng: .1 }); act(b, Z(b), { kind: 'flee' }); ok(b.over === 'fled', '小怪战能溜'); const c = mk({ rng: .9 }); act(c, Z(c), { kind: 'flee' }); ok(!c.over, '也会没跑掉'); ok(Object.keys(TROOPS).filter(k => TROOPS[k].boss || k === 'weidu_0').every(k => { const x = new Battle({ troop: k, party: P3(5), seed: 1 }); return x.cannot(x.party[0], { kind: 'flee' }); }), '头目战和教学战不许溜');
  const t = new Battle({ troop: 'weidu_0', party: [{ id: 'zhouyi', lv: 1 }], inv: { jiqipiao: 1 }, seed: 1 }); bug(!!t.cannot(t.party[0], { kind: 'item', id: 'jiqipiao' }), '教学战标了 noFlee，拿登机牌却能溜（core.js cannot 只看有没有头目）');
});
guard('敌人自述', () => {
  const T = Object.fromEntries(Object.entries(ENEMIES).map(([k, d]) => [k, d.tip])), b1 = mk({ foes: ['haoping', 'daka'], hpx: 400 }), e = b1.enemies[0]; let stars = 0, n = 0; while (n++ < 9) { const m = e.intent.id; if (m === 'shua') { stars = e.mem.star; break; } foeAct(b1, e); }
  bug(stars === 5, `好评说「攒到五颗就刷屏」，实际 ${stars} 颗就刷（enemies.js haoping.plan 的 star >= 4）`, T.haoping);
  const s = mk({ foes: ['songchigan'] }), se = s.enemies[0]; ok(near(mul(s, Z(s), se), .4), '松弛感：打它只有四成伤'); act(s, Z(s), { kind: 'rest' }); ok(se.loose, '松弛感：真的歇一下，它就松');
  const d = mk({ foes: ['daka', 'cui'], hpx: 400 }), de = d.enemies[0]; act(d, Z(d), { kind: 'skill', id: 'gongpai', target: de.uid }); act(d, Z(d), { kind: 'skill', id: 'gongpai', target: de.uid }); ok(de.intent?.id === 'chi', '打卡：轮到它之前打两下，它迟到');
  const r = mk({ foes: ['ribao'] }), re = r.enemies[0]; act(r, Z(r), { kind: 'rest' }); ok(re.intent.id === 'wu', '日报：都歇着，没得写'); foeAct(r, re); ok(re.loose, '日报：今日无事，自己松了');
  const m = mk({ foes: ['manyidu'], hpx: 400 }), me = m.enemies[0]; ['gongpai', 'banshou', 'hu'].forEach((k, i) => act(m, m.party[i], { kind: 'skill', id: k, target: 'e0' })); ok(me.loose, '满意度：三个人各打一下，它崩');
  const j = mk({ foes: ['jidan', 'cui'] }), je = j.enemies[0]; let k = 0; while (!je.down && k++ < 9) foeAct(j, je); ok(je.gone && k === 3, '急单：倒计时三下就炸、自己跑掉', k);
  const x = new Battle({ troop: 'feng_1', party: P3(2), seed: 1 }), xe = x.enemies[0], seq = []; for (let i = 0; i < 3; i++) { seq.push(xe.intent.id); foeAct(x, xe); } ok(seq.join() === 'zaima1,zaima2,shuoshi', '在吗：第三回合才说事');
  const z = mk({ foes: ['zhekou', 'cui'], hpx: 400 }), ze = z.enemies[0]; let h = 0; while (ze.intent?.id !== 'pao' && h++ < 12) { act(z, Z(z), { kind: 'skill', id: 'gongpai', target: ze.uid }); if (ze.loose) give(z, ze); } ok(ze.mem.zhe === 2, '折扣：打到三折以下就清仓', ze.mem.zhe);
});

console.log('── 三、每个招：真的用一次，跟描述对数 ──');
/** id: [描述里必须写着的词, 量出来对不对(返回 [真假, 实测])] */
const SK = {
  gongpai: [[], b => { const n = dmg(act(b, Z(b), { kind: 'skill', id: 'gongpai', target: 'e0' }), 'e0'); return [n > 0, n]; }],
  duiqi: [['下一个', '弱点'], b => { act(b, Z(b), { kind: 'skill', id: 'duiqi', target: 'e0' }); const l = act(b, M(b), { kind: 'skill', id: 'banshou', target: 'e0' }), l2 = act(b, M(b), { kind: 'skill', id: 'banshou', target: 'e0' }); return [has(l, 'dmg', e => e.weak) && !has(l2, 'dmg', e => e.weak)]; }],
  shoudao: [['四成五', '还一下'], b => { const c = mk(); const n = dmg(foeAct(c, E(c), 'zai', Z(c)), 'p0'); act(b, Z(b), { kind: 'skill', id: 'shoudao' }); Z(b).bang = 0; const l = foeAct(b, E(b), 'zai', Y(b)); return [near(dmg(l, 'p0') / n, .55, .03) && !dmg(l, 'p2') && has(l, 'riposte') && dmg(l, 'e0') > 0, dmg(l, 'p0') / n]; }],
  paiqi: [['大半轮', '倒计时也加一'], b => { const d = pushed(b, E(b), () => act(b, Z(b), { kind: 'skill', id: 'paiqi', target: 'e0' })); const c = mk({ foes: ['jidan'] }), f = E(c).mem.fuse; act(c, Z(c), { kind: 'skill', id: 'paiqi', target: 'e0' }); return [d > .5 && d < 1 && E(c).mem.fuse === f + 1, d]; }],
  shuaiguo: [['打向自己人', '打自己', '一半'], () => {
    const b = mk({ foes: ['cui', 'cui'] }); act(b, Z(b), { kind: 'skill', id: 'shuaiguo', target: 'e0' }); const l = foeAct(b, E(b), 'zai', Z(b)), c = mk(); act(c, Z(c), { kind: 'skill', id: 'shuaiguo', target: 'e0' }); const k = foeAct(c, E(c), 'zai', Z(c));
    const B = g => { const x = mk({ foes: ['luoquan'], boss: 1 }); if (g) act(x, Z(x), { kind: 'skill', id: 'shuaiguo', target: 'e0' }); return dmg(foeAct(x, E(x), 'liaoyu', M(x)), 'p1'); }; return [dmg(l, 'e1') > 0 && !dmg(l, 'p0') && dmg(k, 'e0') > 0 && near(B(1) / B(0), .5, .02), [dmg(l, 'e1'), dmg(k, 'e0'), B(1) / B(0)]]; }],
  lengchuli: [['雪', '抹掉'], () => { const b = mk({ foes: ['jingyin'] }), e = E(b); b.rage(e, .5); b.addStatus(e, 'hu', 3); const l = act(b, Z(b), { kind: 'skill', id: 'lengchuli', target: 'e0' }); return [has(l, 'dmg', x => x.weak && x.el === 'xue') && !e.mem.rage && !e.st.hu && !e.st.zhuang]; }],
  fadai: [['清掉八十', '闲加二', '两成'], b => { Z(b).bang = 80; b.addStatus(Z(b), 'fan', 3); half(b); const h = Z(b).hp; act(b, Z(b), { kind: 'skill', id: 'fadai' }); return [Z(b).bang === 10 && b.xian === 2 && near((Z(b).hp - h) / Z(b).maxHp, .2) && !Z(b).st.fan, [Z(b).bang, b.xian]]; }], // 「烦」回合开始先 +10
  yidubuhui: [['三回合', '免疫', '一个结'], b => { act(b, Z(b), { kind: 'skill', id: 'yidubuhui' }); const g = M(b).bang, k = E(b).knots; foeAct(b, E(b), 'zai', M(b)); const good = M(b).bang === g && E(b).knots === k - 1; let n = 0; while (M(b).st.yidu && n < 9) { act(b, M(b), { kind: 'rest' }); n++; } return [good && n === 3, n]; }],
  xiaban: [['全体', '多打掉一个结', '清零'], () => { const b = mk({ foes: ['daka', 'cui'], hpx: 400 }); b.xian = 3; Z(b).bang = 50; const l = act(b, Z(b), { kind: 'skill', id: 'xiaban' }); return [dmg(l, 'e0') > 0 && dmg(l, 'e1') > 0 && Z(b).bang === 0 && b.enemies[1].knots === 1 && b.enemies[0].knots === 2 && b.xian === 0, [b.enemies.map(e => e.knots), b.xian]]; }],
  banshou: [[], b => { const n = dmg(act(b, M(b), { kind: 'skill', id: 'banshou', target: 'e0' }), 'e0'); return [n > 0, n]; }],
  zharan: [['最多三浸', '一成二'], b => { const f = () => b.factor(Z(b), E(b), { el: null, power: 1, bang: 0 }).m, a = f(), r = []; for (let i = 0; i < 4; i++) { act(b, M(b), { kind: 'skill', id: 'zharan', target: 'e0' }); if (E(b).loose) give(b, E(b)); r.push(+(f() / a).toFixed(2)); } return [r.join() === '1.12,1.24,1.36,1.36', r]; }],
  fenghuolun: [['全体'], () => { const b = mk({ foes: ['cui', 'cui', 'cui'] }), l = act(b, M(b), { kind: 'skill', id: 'fenghuolun' }); return [b.enemies.every(e => dmg(l, e.uid) > 0)]; }],
  kanjia: [['七五折', '三回合', '摸点东西'], b => { const c = mk(), n = dmg(foeAct(c, E(c), 'zai', Z(c)), 'p0'), l = act(b, M(b), { kind: 'skill', id: 'kanjia', target: 'e0' }), r = []; for (let i = 0; i < 4; i++) { Z(b).hp = Z(b).maxHp; r.push(+(dmg(foeAct(b, E(b), 'zai', Z(b)), 'p0') / n).toFixed(2)); } return [r.slice(0, 3).every(x => near(x, .75, .03)) && near(r[3], 1, .03) && has(l, 'steal') && b.loot.money > 0, r]; }],
  chaixian: [['每浸一次加九成', '两个结'], () => { const f = n => { const b = mk({ hpx: 400 }); if (n) b.addStain(E(b), n); const l = act(b, M(b), { kind: 'skill', id: 'chaixian', target: 'e0' }); return [dmg(l, 'e0') / (1 + .12 * n), E(b).knots, !!E(b).st.ran]; }, r = [0, 1, 2, 3].map(f); return [near(r[1][0] / r[0][0], 2, .03) && near(r[3][0] / r[0][0], 4, .05) && r[2][1] === 3 && r[3][1] === 1 && !r[3][2], r]; }],
  baiyizhuo: [['两成五', '降十五'], b => { b.xian = 1; b.party.forEach(p => { p.bang = 50; }); const h = healed(b, () => act(b, M(b), { kind: 'skill', id: 'baiyizhuo' })); return [h.every(x => near(x, .25)) && Z(b).bang === 35, [h, Z(b).bang]]; }],
  jizhang: [['每一笔', '连本带利'], b => { act(b, M(b), { kind: 'skill', id: 'jizhang' }); const n = dmg(foeAct(b, E(b), 'jin')); const l = act(b, M(b), { kind: 'skill', id: 'banshou', target: 'e0' }), d = l.find(e => e.t === 'dmg' && e.debt); return [n > 0 && d && near(d.n / n, 1.5, .02) && !M(b).st.zhang, [n, d?.n]]; }],
  qianlan: [['四种属性', '总有一块克它'], () => { const r = ['cui', 'haoping', 'daka', 'jingyin'].map(id => { const b = mk({ foes: [id], hpx: 400 }); b.xian = 3; const l = act(b, M(b), { kind: 'skill', id: 'qianlan', target: 'e0' }).filter(e => e.t === 'dmg' && e.u === 'e0'); return new Set(l.map(e => e.el)).size === 4 && l.some(e => e.weak); }); return [r.every(Boolean), r]; }],
  hu: [[], b => { const n = dmg(act(b, Y(b), { kind: 'skill', id: 'hu', target: 'e0' }), 'e0'); return [n > 0, n]; }],
  chuichui: [['三成五', '降二十'], b => { Z(b).bang = 50; const h = healed(b, () => act(b, Y(b), { kind: 'skill', id: 'chuichui', target: 'p0' })); return [near(h[0], .35) && !h[1] && Z(b).bang === 30, [h, Z(b).bang]]; }],
  jiesan: [['完全挡下一次'], b => { act(b, Y(b), { kind: 'skill', id: 'jiesan', target: 'p0' }); const a = foeAct(b, E(b), 'zai', Z(b)), c = foeAct(b, E(b), 'zai', Z(b)); return [!dmg(a, 'p0') && has(a, 'block') && dmg(c, 'p0') > 0]; }],
  luoyu: [['两成二', '困和烦'], b => { b.addStatus(M(b), 'kun', 1); b.addStatus(Z(b), 'fan', 3); const h = healed(b, () => act(b, Y(b), { kind: 'skill', id: 'luoyu' })); return [h.every(x => near(x, .22)) && !M(b).st.kun && !Z(b).st.fan, h]; }],
  chuisan: [['全体', '吹掉'], () => { const b = mk({ foes: ['cui', 'cui'] }); b.enemies.forEach(e => b.rage(e, .3)); const l = act(b, Y(b), { kind: 'skill', id: 'chuisan' }); return [b.enemies.every(e => dmg(l, e.uid) > 0 && !e.mem.rage)]; }],
  kuaile: [['马上再动', '二十'], b => { b.xian = 2; act(b, Y(b), { kind: 'skill', id: 'kuaile' }); return [Z(b).av === 0 && M(b).av === 0 && Z(b).bang === 20 && M(b).bang === 20 && b.next().side === 'p', [Z(b).bang, M(b).bang]]; }],
  yujuxue: [['全体', '雪', '往后推一小步'], () => { const b = mk({ foes: ['jingyin', 'cui'] }); let l; const d = pushed(b, b.enemies[1], () => { l = act(b, Y(b), { kind: 'skill', id: 'yujuxue' }); }); return [b.enemies.every(e => dmg(l, e.uid) > 0) && near(d, .2), d]; }],
  fengyan: [['两回合', '不涨绷', '三成'], b => { const c = mk(), n = dmg(foeAct(c, E(c), 'zai', Z(c)), 'p0'); b.xian = 2; act(b, Y(b), { kind: 'skill', id: 'fengyan' }); const r = dmg(foeAct(b, E(b), 'zai', Z(b)), 'p0') / n, g = []; for (let i = 0; i < 3; i++) { const a = M(b).bang; act(b, M(b), { kind: 'skill', id: 'banshou', target: 'e0' }); g.push(M(b).bang - a); } return [near(r, .7, .03) && g.join() === '0,0,15', [r, g]]; }],
  chuihai: [['全体', '多打掉一个结', '往后推'], () => { const b = mk({ foes: ['cui', 'cui'], hpx: 400 }); b.xian = 3; let l; const d = pushed(b, E(b), () => { l = act(b, Y(b), { kind: 'skill', id: 'chuihai' }); }); return [b.enemies.every(e => dmg(l, e.uid) > 0 && e.knots === 2) && near(d, .3), d]; }],
};
const CO = {
  luxian: [['往后退半轮'], b => { b.xian = 2; let l; const d = pushed(b, E(b), () => { l = act(b, Z(b), { kind: 'combo', id: 'luxian', target: 'e0' }); }); return [l.filter(e => e.t === 'dmg').map(e => e.el).join() === 'yue,hua' && near(d, .5) && b.xian === 0, d]; }],
  liangbu: [['全体', '每个浸一次'], () => { const b = mk({ foes: ['cui', 'cui'] }); b.xian = 2; const l = act(b, M(b), { kind: 'combo', id: 'liangbu' }); return [b.enemies.every(e => l.filter(x => x.t === 'dmg' && x.u === e.uid).length === 2 && e.st.ran?.v === 1)]; }],
  haidiyue: [['三成化成全队心力'], b => { b.xian = 2; half(b); const h = b.party.map(p => p.hp), l = act(b, Y(b), { kind: 'combo', id: 'haidiyue', target: 'e0' }), g = b.party.reduce((s, p, i) => s + p.hp - h[i], 0); return [near(g / dmg(l, 'e0'), .3, .02), g / dmg(l, 'e0')]; }],
  fenghuaxueyue: [['五格', '四种属性', '三十五'], () => { const b = mk({ foes: ['cui', 'cui'], hpx: 400 }); b.xian = 5; b.party.forEach(p => { p.bang = 60; }); const l = act(b, Z(b), { kind: 'combo', id: 'fenghuaxueyue' }); return [b.xian === 0 && b.enemies.every(e => new Set(l.filter(x => x.t === 'dmg' && x.u === e.uid).map(x => x.el)).size === 4) && b.party.every(p => p.bang === 25), b.party.map(p => p.bang)]; }],
};
function table(title, T, src, name, desc) {
  const miss = Object.keys(src).filter(k => !T[k]); ok(!miss.length, `${title}：${Object.keys(src).length} 个都有对数的测试`, miss);
  for (const k in T) guard(src[k]?.name || k, () => { const d = desc(src[k]), w = says(d, ...T[k][0]), [r, got] = T[k][1](mk()); ok(w && r, `${name}「${src[k].name}」：${d}`, w ? { 实测: got } : '描述改了，跟测试对不上：' + T[k][0]); });
}
table('招式', SK, SKILLS, '招', s => s.desc); table('合击', CO, COMBOS, '合', s => s.desc);
guard('推头目', () => { const b = mk({ foes: ['luoquan'], boss: 1 }), d = pushed(b, E(b), () => act(b, Z(b), { kind: 'skill', id: 'paiqi', target: 'e0' })); bug(d >= .5 || /头目/.test(SKILLS.paiqi.desc), `「排期」写推后大半轮，对头目只推 ${d.toFixed(2)} 轮，描述没提（core.js delay 头目 ×0.6；最优路线同理）`); });
guard('记账反击', () => { const b = mk({ foes: ['jingyin'], hpx: 400 }); act(b, M(b), { kind: 'skill', id: 'jizhang' }); const n = dmg(act(b, Z(b), { kind: 'skill', id: 'lengchuli', target: 'e0' }), 'p0'); bug(n > 0 && M(b).mem.zhang === n, '「记账」说每一笔都记，静音「嘘」的反击没记上（core.js counter 没累加 mem.zhang）', [n, M(b).mem.zhang]); });

console.log('── 四、每样道具：真的吃/扔一次，跟描述对数 ──');
const it = (o, id, who, f) => { const b = mk({ inv: { [id]: 2 }, boss: 1, ...o }), u = who === 'M' ? M(b) : Z(b); return f(b, t => act(b, u, { kind: 'item', id, target: t })); };
/** 回血/降绷类：[目标数, 回血, 降绷] */
const food = (all, h, g, extra) => id => it({}, id, 'Z', (b, use) => { b.party.forEach(p => { p.bang = 90; }); const r = healed(b, () => use('p1')), d = b.party.map(p => 90 - p.bang), w = i => all || i === 1; return [r.every((x, i) => near(x, w(i) ? h : 0)) && d.every((x, i) => x === (w(i) ? g : 0)) && b.count(id) === 1 && (!extra || extra(b)), [r, d]]; });
const toss = (el, foe) => id => it({ foes: [foe], hpx: 400, boss: 0 }, id, 'Z', (b, use) => { const k = E(b).knots, l = use('e0'); const c = mk({ foes: ['weidu'], inv: { [id]: 1 }, hpx: 400 }), k2 = E(c).knots; act(c, Z(c), { kind: 'item', id, target: 'e0' }); return [has(l, 'dmg', e => e.weak && e.el === el) && k - E(b).knots === 1 && k2 - E(c).knots === 1, [k - E(b).knots, k2 - E(c).knots]]; });
const IT = {
  kucha: [['降三十五'], food(0, .08, 35)], kugua: [['全队', '降十八'], food(1, .05, 18)], rushan: [['四成'], food(0, .4, 0)], baba: [['六成', '降十'], food(0, .6, 10)], xianhuabing: [['全队', '两成五'], food(1, .25, 0)], tiancha: [['全队', '两成', '降十'], food(1, .2, 10)],
  diaomei: [['两成五', '闲加一'], food(0, .25, 0, b => b.xian === 1)], bingfen: [['三成', '解除烦'], id => it({}, id, 'Z', (b, use) => { b.addStatus(M(b), 'fan', 3); const h = healed(b, () => use('p1')); return [near(h[1], .3) && !M(b).st.fan, h]; })],
  huiweicha: [['一成五', '降十五'], food(1, .15, 15)], suanlayu: [['全队', '三成'], food(1, .3, 0)], tudou: [['三成', '降十'], food(0, .3, 10)], erkuai: [['三成五', '护两回合'], food(0, .35, 0, b => { let n = 0; while (M(b).st.hu && n < 9) { act(b, M(b), { kind: 'rest' }); n++; } return n === 2; })],
  junzi: [['五成', '两成机会', '攻击翻倍', '困一回合'], id => { const lucky = r => it({ rng: r }, id, 'Z', (b, use) => { const h = healed(b, () => use('p1')); return [near(h[1], .5), !!M(b).st.jin, !!M(b).st.kun, b]; }), a = lucky(.19), c = lucky(.21), b = a[3]; b.rng = () => .5; const skip = give(b, M(b)) === null, d = dmg(act(b, M(b), { kind: 'skill', id: 'banshou', target: 'e0' }), 'e0'), e = mk(), n = dmg(act(e, M(e), { kind: 'skill', id: 'banshou', target: 'e0' }), 'e0'); return [a[0] && a[1] && a[2] && !c[1] && !c[2] && skip && near(d / n, 2, .03), [d / n, skip]]; }],
  meishi: [['立刻轮到', '加十五'], id => it({}, id, 'Z', (b, use) => { M(b).av = 80; use('p1'); return [M(b).av === 0 && M(b).bang === 15 && b.next() === M(b), M(b).bang]; })],
  yuxingcao: [['困一回合', '头目只会愣半轮'], id => { const s = it({}, id, 'Z', (b, use) => { use('e0'); return [give(b, E(b)) === null, give(b, E(b)) === E(b)]; }), d = it({ foes: ['luoquan'] }, id, 'Z', (b, use) => pushed(b, E(b), () => use('e0'))); return [s[0] && s[1] && near(d, .5, .05), [s, d]]; }],
  kudingcha: [['绷清零', '困、烦'], id => it({}, id, 'Z', (b, use) => { M(b).bang = 88; b.addStatus(M(b), 'kun', 1); b.addStatus(M(b), 'fan', 2); use('p1'); return [M(b).bang === 0 && !M(b).st.kun && !M(b).st.fan, M(b).bang]; })],
  huajiao: [['全体', '往后推三成'], id => it({ foes: ['cui', 'cui'] }, id, 'Z', (b, use) => { const d = pushed(b, b.enemies[1], () => use()); return [near(d, .3), d]; })],
  fengmi: [['两成五', '两回合', '减半'], id => it({}, id, 'Z', (b, use) => { const h = healed(b, () => use('p1')), t = []; for (let i = 0; i < 3; i++) { act(b, M(b), { kind: 'skill', id: 'banshou', target: 'e0' }); t.push(+(M(b).av / b.gap(M(b))).toFixed(2)); } return [near(h[1], .25) && t.join() === '0.5,0.5,1', [h[1], t]]; })],
  binggun: [['雪', '一个结'], toss('xue', 'jingyin')], yingguang: [['月', '一个结'], toss('yue', 'cui')], fengche: [['风', '一个结'], toss('feng', 'haoping')], shancha: [['花', '一个结'], toss('hua', 'daka')],
  erji: [['全队', '三回合', '免疫'], id => it({}, id, 'Z', (b, use) => { use(); const g = Y(b).bang; foeAct(b, E(b), 'zai', Y(b)); const good = Y(b).bang === g; let n = 0; while (Y(b).st.yidu && n < 9) { act(b, Y(b), { kind: 'rest' }); n++; } return [good && n === 3, n]; })],
  chongdianbao: [['闲加二'], id => it({}, id, 'Z', (b, use) => { use(); return [b.xian === 2, b.xian]; })],
  majiang: [['全队立刻轮到'], id => it({}, id, 'Z', (b, use) => { use(); return [b.party.every(p => p.av === 0), b.party.map(p => p.av)]; })],
  xingjun: [['倒下或崩掉', '五成'], id => { const a = it({}, id, 'Z', (b, use) => { b.lastStand = false; b.hurt(M(b), 1e6); use('p1'); return [!M(b).down, M(b).hp / M(b).maxHp]; }), c = it({}, id, 'Z', (b, use) => { b.addBang(M(b), 100); M(b).hp = Math.round(M(b).maxHp * .3); use('p1'); return [!M(b).collapsed, M(b).hp / M(b).maxHp]; }); return [a[0] && near(a[1], .5) && c[0] && near(c[1], .8), [a, c]]; }],
  jiqipiao: [['必定逃走', '用不坏'], id => it({ boss: 0, rng: .999 }, id, 'Z', (b, use) => { use(); return [b.over === 'fled' && b.count(id) === 2, b.over]; })],
};
{ const miss = Object.keys(ITEMS).filter(k => !IT[k]); ok(!miss.length, `道具：${Object.keys(ITEMS).length} 样都有对数的测试`, miss);
  for (const k in IT) guard(k, () => { const w = says(ITEMS[k].desc, ...IT[k][0]), [r, got] = IT[k][1](k); ok(w && r, `道具「${ITEMS[k].name}」：${ITEMS[k].desc}`, w ? { 实测: got } : '描述改了，跟测试对不上'); }); }
guard('小满吃喝', () => { const h = it({}, 'rushan', 'M', (b, use) => healed(b, () => use('p1'))); ok(near(h[1], .6), '小满用道具效果 ×1.5', h); });
guard('同款', () => { const b = mk({ foes: ['tongkuan', 'tongkuan'], inv: { binggun: 1 }, hpx: 400 }); b.enemies.forEach(e => { e.mem.learned = 'xue'; }); const k = E(b).knots, pv = b.preview(Z(b), { kind: 'item', id: 'binggun', target: 'e0' }).hits.e0.knots; act(b, Z(b), { kind: 'item', id: 'binggun', target: 'e0' }); bug(k - E(b).knots === 1, `雪冰棍写「打掉一个结」，同款学会雪以后掉 ${k - E(b).knots} 个（预览还显示掉 ${pv} 个；core.js itemHit 用 weakTo，没算 resist）`); });
guard('清凉油空用', () => { const b = mk({ inv: { xingjun: 1 }, boss: 1 }); give(b, Z(b)); const a = { kind: 'item', id: 'xingjun', target: 'p1' }; const c = b.cannot(Z(b), a); half(b); const h = M(b).hp; if (!c) b.playerAct(a); bug(!!c || M(b).hp > h || b.count('xingjun') === 1, '没人倒下也能用清凉油：东西没了、回合没了、什么都没发生（core.js cannot/revive）'); });
guard('逃跑丢茶', () => { const b = mk({ inv: { kucha: 1 }, rng: .1 }); act(b, Z(b), { kind: 'item', id: 'kucha', target: 'p0' }); act(b, Z(b), { kind: 'flee' }); ok(b.over === 'fled' && b.result().used.kucha === 1 && b.result().tea.join() === 'ku', '逃跑：结果里带着用掉的道具和茶的进度'); });

console.log('── 五、每张甲马：被动 + 焚，跟描述对数 ──');
const jm = (id, o = {}, f) => { const b = mk({ jm: { zhouyi: [].concat(id) }, ...o }); return f(b, t => { give(b, Z(b)); b.take(); b.playerAct({ kind: 'burn', id: [].concat(id)[0], target: t }); return b.take(); }, mk({ ...o })); };
const both = (p, q) => id => { const a = jm(id, p[0], p[1]), c = jm(id, q[0], q[1]); return [a[0] && c[0], { 被动: a, 焚: c }]; };
const elem = (el, foe, n = 1, extra = () => true) => both([{ foes: [foe] }, (b, _, c) => { const f = x => x.factor(Z(x), E(x), { el, power: 1, bang: 0 }).m, r = f(b) / f(c); return [near(r, 1.2, .005), r]; }], [{ foes: [foe, foe], hpx: 400 }, (b, burn) => { const l = burn(); return [b.enemies.every(e => l.some(x => x.t === 'dmg' && x.u === e.uid && x.el === el)) && extra(b, l), l.filter(e => e.t === 'dmg').length]; }]);
const hitZ = (b, u = Z(b)) => { u.hp = u.maxHp; return dmg(foeAct(b, E(b), 'zai', u), u.uid); };
const J = {
  kailu: [['抢先一步', '大半轮'], both([{}, () => { const f = jm => { const b = new Battle({ troop: 'feng_3', party: P3(3), jiama: jm, seed: 5 }); return b.party.map(p => p.av); }, a = f({ zhouyi: ['kailu'] }), c = f({}); return [a.every((x, i) => x < c[i]), [a, c]]; }], [{}, (b, burn) => { const g = b.party.map(p => b.gap(p)); b.party.forEach(p => { p.av = 200; }); const a = [M(b), Y(b)].map(p => p.av); burn(); const d = [M(b), Y(b)].map((p, i) => (a[i] - p.av) / g[i + 1]); return [d.every(x => x > .5 && x < 1), d]; }])],
  zhuihun: [['多打两成五', '全部打掉', '头目掉三个'], both([{}, (b, _, c) => { const f = x => { E(x).loose = true; return mul(x, Z(x), E(x)); }, r = f(b) / f(c); return [r > 1.1, r]; }], [{ foes: ['weidu'] }, (b, burn) => { burn('e0'); const x = jm('zhuihun', { foes: ['luoquan'], boss: 1 }, (q, bn) => { bn('e0'); return E(q).maxKnots - E(q).knots; }); return [E(b).loose && x === 3, x]; }])],
  fengbo: [['风', '两成', '全体'], elem('feng', 'jingyin')], huashen: [['花', '两成', '各浸一次'], elem('hua', 'jingyin', 1, b => b.enemies.every(e => e.st.ran?.v === 1))], yuegong: [['月', '两成', '全体'], elem('yue', 'haoping')],
  xueshan: [['两成', '普攻', '推两成'], id => { const a = elem('xue', 'cui')(id), d = jm(id, { hpx: 400 }, (b, burn) => pushed(b, E(b), () => burn())), k = jm(id, { foes: ['jingyin'], hpx: 400 }, b => has(act(b, Z(b), { kind: 'skill', id: 'gongpai', target: 'e0' }), 'dmg', e => e.weak)); return [a[0] && near(d, .2) && k, [a, d, k]]; }],
  benzhu: [['每场一次', '留一口气', '五成'], both([{}, b => { b.hurt(Z(b), 1e6); const a = Z(b).hp; b.hurt(M(b), 1e6); return [a === 1 && M(b).down, a]; }], [{}, (b, burn) => { const h = healed(b, () => burn()); return [h.every(x => near(x, .5)), h]; }])],
  zaojun: [['加三成', '三道茶'], both([{ inv: { rushan: 1 } }, b => { const h = healed(b, () => act(b, Z(b), { kind: 'item', id: 'rushan', target: 'p0' })); return [near(h[0], .52), h]; }], [{}, (b, burn) => { b.party.forEach(p => { p.bang = 60; }); const h = healed(b, () => burn()); return [h.every(x => near(x, .4)) && b.party.every(p => p.bang === 20 && p.st.hu) && b.xian === 2, h]; }])],
  caomasheng: [['全队', '百分之八', '两回合', '减半'], both([{}, (b, _, c) => { const r = b.party.map((p, i) => c.gap(c.party[i]) / b.gap(p)); return [r.every(x => near(x, 1.08, .001)), r]; }], [{}, (b, burn) => { burn(); const t = []; for (let i = 0; i < 3; i++) { act(b, M(b), { kind: 'skill', id: 'banshou', target: 'e0' }); t.push(+(M(b).av / b.gap(M(b))).toFixed(2)); } return [t.join() === '0.5,0.5,1', t]; }])],
  longwang: [['百分之四', '半轮', '头目少一些'], both([{}, b => { half(b); const h = Z(b).hp; give(b, Z(b)); return [near((Z(b).hp - h) / Z(b).maxHp, .04), 0]; }], [{ foes: ['cui', 'cui'] }, (b, burn) => { const d = pushed(b, b.enemies[1], () => burn()); return [near(d, .5), d]; }])],
  qiaolu: [['少耗一格', '加三'], both([{}, b => [b.cost({ kind: 'combo', id: 'luxian' }) === 1, 0]], [{}, (b, burn) => { burn(); return [b.xian === 3, b.xian]; }])],
  jiaohun: [['只躺一回合', '回四成', '绷清零'], both([{}, b => { b.addBang(Z(b), 100); return [give(b, Z(b)) === null && give(b, Z(b)) === Z(b), 0]; }], [{}, (b, burn) => { b.lastStand = false; b.hurt(M(b), 1e6); b.addBang(Y(b), 100); burn(); return [!M(b).down && near(M(b).hp / M(b).maxHp, .4) && !Y(b).collapsed && Y(b).bang === 0, M(b).hp / M(b).maxHp]; }])],
  mabo: [['加三成', '一整轮', '小半轮'], both([{}, b => { const d = pushed(b, E(b), () => b.delay(E(b), .5)); return [near(d, .65), d]; }], [{}, (b, burn) => { const d = pushed(b, E(b), () => burn('e0')), x = jm('mabo', { foes: ['luoquan'], boss: 1 }, (q, bn) => pushed(q, E(q), () => bn('e0'))); return [d >= 1 && x > .3 && x < .5, [d, x]]; }])],
  shuishen: [['两成五', '三成', '坏状态'], both([{ inv: { rushan: 1 } }, b => { const h = healed(b, () => act(b, Z(b), { kind: 'item', id: 'rushan', target: 'p0' })); return [near(h[0], .5), h]; }], [{}, (b, burn) => { b.addStatus(M(b), 'jing', 2); const h = healed(b, () => burn()); return [near(h[1], .3) && !M(b).st.jing, h]; }])],
  shushen: [['全队少受一成', '各挡一次'], both([{}, (b, _, c) => { const r = hitZ(b, M(b)) / hitZ(c, M(c)); return [near(r, .9, .03), r]; }], [{}, (b, burn) => { burn(); const l = foeAct(b, E(b), 'jin'); return [!dmg(l) && l.filter(e => e.t === 'block').length === 3, l.length]; }])],
  lushen: [['逃跑必成', '多一成', '作废', '轻的'], both([{ rng: .999 }, (b, _, c) => { act(b, Z(b), { kind: 'flee' }); const w = jm('lushen', {}, q => { q.enemies.forEach(e => { e.down = true; }); q.over = 'win'; return q.result().exp; }); return [b.over === 'fled' && w >= 110, w]; }], [{ foes: ['zaima'] }, (b, burn) => { b.setIntent(E(b), 'shuoshi'); burn(); return [E(b).intent.id === 'zaima1', E(b).intent.id]; }])],
  mishen: [['一成机会打空', '困一回合', '半轮'], both([{}, b => { b.rng = () => .09; const a = dmg(foeAct(b, E(b), 'zai', Z(b)), 'p0'); b.rng = () => .11; return [!a && dmg(foeAct(b, E(b), 'zai', Z(b)), 'p0') > 0, a]; }], [{}, (b, burn) => { burn('e0'); const x = jm('mishen', { foes: ['luoquan'], boss: 1 }, (q, bn) => pushed(q, E(q), () => bn('e0'))); return [give(b, E(b)) === null && near(x, .5, .05), x]; }])],
  shanshen: [['不到三十', '两成五', '两回合少受三成', '还一次手'], both([{}, (b, _, c) => { Z(b).bang = Z(c).bang = 29; const a = hitZ(b) / hitZ(c); Z(b).bang = Z(c).bang = 30; const d = hitZ(b) / hitZ(c); return [near(a, .75, .03) && near(d, 1, .03), [a, d]]; }], [{}, (b, burn) => { burn(); return [b.party.every(p => p.st.hu) && b.party.every(p => p.st.shoudao) && has(foeAct(b, E(b), 'zai', Z(b)), 'riposte'), 0]; }])],
  xiaoren: [['少四成', '七五折'], both([{}, b => { foeAct(b, E(b), 'zai', Z(b)); return [Z(b).bang === Math.round(12 * .6), Z(b).bang]; }], [{}, (b, burn, c) => { burn('e0'); for (let i = 0; i < 5; i++) foeAct(b, E(b), 'zai', M(b)); M(b).bang = M(c).bang; const r = hitZ(b, M(b)) / hitZ(c, M(c)); return [near(r, .75, .03), r]; }])],
  jinma: [['六十以上', '两成', '翻倍'], both([{}, (b, _, c) => { const f = (x, g) => x.factor(Z(x), E(x), { el: null, power: 1, bang: g }).m; return [near(f(b, 60) / f(c, 60), 1.2) && near(f(b, 59) / f(c, 59), 1), 0]; }], [{ hpx: 400 }, (b, burn, c) => { burn(); const f = x => { const n = dmg(act(x, M(x), { kind: 'skill', id: 'banshou', target: 'e0' })); M(x).bang = 0; return n; }, r = [f(b) / f(c), f(b) / f(c)]; return [near(r[0], 2, .02) && near(r[1], 1, .02), r]; }])],
  biji: [['八分', '十二', '降五十', '闲加一'], both([{}, b => { half(b); Z(b).bang = 65; const h = Z(b).hp; act(b, Z(b), { kind: 'rest' }); return [Z(b).bang === 3 && near((Z(b).hp - h) / Z(b).maxHp, .18), Z(b).bang]; }], [{}, (b, burn) => { b.party.forEach(p => { p.bang = 70; }); burn(); return [b.party.every(p => p.bang === 20) && b.xian === 1, b.xian]; }])],
  yudai: [['两回合', '三成', '不涨绷'], both([{}, (b, _, c) => { const r = hitZ(b, M(b)) / hitZ(c, M(c)); let n = 0; while (Y(b).st.hu && n < 9) { act(b, Y(b), { kind: 'rest' }); n++; } return [near(r, .7, .03) && n === 2, [r, n]]; }], [{}, (b, burn) => { burn(); act(b, M(b), { kind: 'skill', id: 'banshou', target: 'e0' }); const a = M(b).bang; act(b, M(b), { kind: 'skill', id: 'banshou', target: 'e0' }); const c = M(b).bang; act(b, M(b), { kind: 'skill', id: 'banshou', target: 'e0' }); return [a === 0 && c === 0 && M(b).bang === 15, [a, c, M(b).bang]]; }])],
  wangfu: [['一成', '两段'], both([{}, b => { const h = healed(b, () => b.knock(E(b), 9)); return [h.every(x => near(x, .1)), h]; }], [{ hpx: 400 }, (b, burn) => { const l = burn('e0').filter(e => e.t === 'dmg'); return [l.map(e => e.el).join() === 'feng,xue', l.length]; }])],
  shiluo: [['减半', '三次'], both([{}, (b, _, c) => { act(b, Z(b), { kind: 'rest' }); act(c, Z(c), { kind: 'rest' }); const r = hitZ(b) / hitZ(c); give(b, Z(b)); give(c, Z(c)); Z(b).bang = Z(c).bang = 0; const q = hitZ(b) / hitZ(c); return [near(r, .5, .03) && near(q, 1, .03), [r, q]]; }], [{}, (b, burn) => { burn(); const n = [0, 0, 0, 0].map(() => dmg(foeAct(b, E(b), 'zai', Z(b)), 'p0')); return [!n[0] && !n[1] && !n[2] && n[3] > 0, n]; }])],
};
{ const miss = Object.keys(JIAMA).filter(k => !J[k]); ok(!miss.length, `甲马：${Object.keys(JIAMA).length} 张都有对数的测试`, miss);
  for (const k in J) guard(k, () => { const d = JIAMA[k].pdesc + '／焚：' + JIAMA[k].bdesc, w = says(d, ...J[k][0]), [r, got] = J[k][1](k); ok(w && r, `甲马「${JIAMA[k].name}」：${d}`, w ? { 实测: got } : '描述改了，跟测试对不上'); }); }
guard('小人被砍价盖掉', () => { const b = mk({ jm: { zhouyi: ['xiaoren'] }, hpx: 400 }); give(b, Z(b)); b.playerAct({ kind: 'burn', id: 'xiaoren', target: 'e0' }); act(b, M(b), { kind: 'skill', id: 'kanjia', target: 'e0' }); for (let i = 0; i < 3; i++) foeAct(b, E(b), 'zai', Y(b)); bug(!!E(b).st.kan, '焚「小人」写整场七五折，之后小满再「讨价还价」，三回合后折扣整个没了（core.js addStatus 用短的盖掉长的）'); });
guard('开路自己', () => { const b = mk({ jm: { zhouyi: ['kailu'] } }), z = Z(b), c = mk(); const f = (x, burn) => { give(x, Z(x)); if (burn) x.playerAct({ kind: 'burn', id: 'kailu' }); x.playerAct({ kind: 'skill', id: 'gongpai', target: 'e0' }); return Z(x).av / x.gap(Z(x)); }, r = [f(b, 1), f(c, 0)]; bug(r[0] < r[1] - .3, '焚「开路」写全队往前赶大半轮，焚的人自己一点没赶到（core.js delay 对正在行动的人无效）', r); });
guard('路神对头目', () => { const b = mk({ foes: ['luoquan'], boss: 1, jm: { zhouyi: ['lushen'] } }); b.setIntent(E(b), 'doutingxia'); give(b, Z(b)); b.playerAct({ kind: 'burn', id: 'lushen' }); bug(E(b).intent.id !== 'doutingxia' || /头目/.test(JIAMA.lushen.bdesc), '焚「路神」写敌人的打算全部作废，对头目只是推后一点，大招照放，描述没提（core.js scramble）'); });
guard('山神还手', () => { const b = mk({ jm: { zhouyi: ['shanshen'] }, hpx: 400 }); give(b, Z(b)); b.playerAct({ kind: 'burn', id: 'shanshen' }); const n = [0, 0, 0].map(() => has(foeAct(b, E(b), 'zai', M(b)), 'riposte', e => e.u === 'p0') ? 1 : 0).reduce((a, c) => a + c); bug(n === 1, `焚「山神」写各还一次手，实际把单体攻击全引到第一个人身上，三下还了 ${n} 次、别人一次没还（jiama.js shanshen 借用了「收到」）`); });
guard('加成是加还是乘', () => {
  const b = mk({ jm: { zhouyi: ['zhuihun'] } }), c = mk(); E(b).loose = E(c).loose = true; const r = mul(b, Z(b), E(b)) / mul(c, Z(c), E(c)); bug(near(r, 1.25), `「追魂」写对松动的多打两成五，实际只多 ${Math.round((r - 1) * 100)}%（core.js factor 里 1.5+0.25，不是 ×1.25）`);
  const d = mk({ jm: { zhouyi: ['fengbo', 'huashen', 'xueshan'] } }), q = mul(d, Z(d), E(d), 'yue') / mul(mk(), Z(c), E(mk()), 'yue'); bug(near(q, 1.2), `凑对「风花雪月·三缺一」写打中弱点多打两成，实际多 ${Math.round((q - 1) * 100)}%（同一处，1.35+0.2）`);
});
guard('急单掉落', () => { const b = mk({ foes: ['jidan'], troop: { drops: [['kucha', 1]] } }); let k = 0; while (!b.over && k++ < 9) { b.party.forEach(p => { p.hp = p.maxHp; }); foeAct(b, E(b)); } const r = b.result(); bug(r.win && !r.drops.kucha, `急单说炸了就没有掉落，实际让它炸，照样算赢、掉落 ${JSON.stringify(r.drops)}、心得 ${r.exp} 全给（core.js result 不看是谁跑掉的）`); });
console.log('── 预估 ──');
guard('预估', () => { // 名牌上写的「−N / 能打松」要和真打出来的一样
  const badN = [], badK = []; let n = 0; const foes = Object.keys(ENEMIES).filter(k => !['zaishidianjin', 'baokuan_fen', 'songchigan', 'manyidu'].includes(k)); // 这四个挨打时另有机关
  for (const id of foes) for (const [kind, src] of [['skill', SKILLS], ['combo', COMBOS], ['item', ITEMS]]) for (const k in src) for (const v of [0, 1, 2]) {
    if (kind === 'item' ? !src[k].el : !src[k].power) continue; const b = mk({ foes: [id], hpx: 400, inv: { [k]: 1 }, boss: ENEMIES[id].boss }), e = E(b), u = b.hero(src[k].who?.[0]?.length > 1 ? src[k].who[0] : src[k].who || 'zhouyi');
    b.xian = 5; b.party.forEach(p => { p.bang = v * 36; }); if (v === 1) b.addStain(e, 3); if (v === 2) b.addStatus(e, 'qi', 2); const a = { kind, id: k, target: 'e0' }; if (give(b, u) !== u) continue; b.take(); const p = b.preview(u, a).hits.e0, k0 = e.knots; b.playerAct(a, 1); const l = b.take(), d = dmg(l, 'e0'), kn = l.find(x => x.t === 'knot'); n++;
    if (Math.abs(d - p.n) > Math.max(4, p.n * .03)) badN.push([ENEMIES[id].name, src[k].name, v, '写' + p.n, '打' + d]); if ((kn?.n || 0) !== p.knots || !!p.breaks !== (k0 > 0 && has(l, 'break'))) badK.push([ENEMIES[id].name, src[k].name, v, '写' + p.knots, '掉' + (kn?.n || 0)]);
  }
  const A = l => l.filter(x => x[2] < 2), Q = l => l.filter(x => x[2] === 2);
  ok(!A(badN).length, `名牌上预告的伤害和真打出来的一致（${n} 种组合）`, [A(badN).length, ...A(badN).slice(0, 12)]); ok(!A(badK).length, '预告掉几个结、能不能打松，和真打的一致', [A(badK).length, ...A(badK).slice(0, 12)]);
  bug(!Q(badN).length && !Q(badK).length, `「对齐」之后再用多段的招/合击，名牌预告偏高，写「能打松」却没松（core.js preview 每段都按打中弱点算，真打只有第一段算）`, [Q(badN).length, Q(badK).length, ...Q(badN).slice(0, 3), ...Q(badK).slice(0, 3)]);
});
const ST = {
  sijing: ['weakDmg', () => { const f = j => { const b = mk({ jm: { zhouyi: j }, hpx: 400 }), l = act(b, Z(b), { kind: 'skill', id: 'gongpai', target: 'e0' }); return [E(b).maxKnots - E(b).knots, mul(b, Z(b), E(b), 'yue')]; }, a = f(['fengbo', 'huashen', 'xueshan']); return [a[0] === 2 && a[1] > 1.5, a]; }],
  jinmabiji: ['tenseRest', () => { const b = mk({ jm: { zhouyi: ['jinma', 'biji'] } }); Z(b).bang = 60; act(b, Z(b), { kind: 'rest' }); return [b.xian === 2, b.xian]; }],
  chongfeng: ['restTeam', () => { const b = mk({ jm: { zhouyi: ['wangfu', 'shiluo'] } }), h = healed(b, () => act(b, Z(b), { kind: 'rest' })); return [near(h[1], .06) && near(h[2], .06), h]; }],
  chamadao: ['spd', () => { const b = mk({ jm: { zhouyi: ['caomasheng', 'mabo'] } }), c = mk(); const r = c.gap(Z(c)) / b.gap(Z(b)), d = pushed(b, E(b), () => b.delay(E(b), 1)); return [near(r, 1.13) && near(d, 1.5), [r, d]]; }],
  shanshui: ['regen', () => { const b = mk({ jm: { zhouyi: ['shanshen', 'shuishen'] } }), c = mk(); const r = hitZ(b) / hitZ(c); half(b); const h = Z(b).hp; give(b, Z(b)); return [near(r, .65, .03) && Z(b).hp > h, r]; }],
  zhaohun: ['looseXian', () => { const b = mk({ jm: { zhouyi: ['jiaohun', 'zhuihun'] } }); b.knock(E(b), 9); return [b.xian === 2, b.xian]; }],
  xiyan: ['itemFast', () => { const b = mk({ jm: { zhouyi: ['zaojun', 'qiaolu'] }, inv: { chongdianbao: 1 } }); act(b, Z(b), { kind: 'item', id: 'chongdianbao' }); const t = Z(b).av / b.gap(Z(b)); return [t < .2, t]; }],
  duanlu: ['startXian', () => { const b = new Battle({ troop: 'feng_3', party: P3(3), jiama: { zhouyi: ['kailu', 'lushen'] }, seed: 1 }); return [b.xian === 2, b.xian]; }],
  fangxiaoren: ['def', () => { const b = mk({ jm: { zhouyi: ['xiaoren', 'benzhu'] } }), c = mk(), r = hitZ(b, Y(b)) / hitZ(c, Y(c)); return [near(r, .92, .03), r]; }],
};
{ const miss = SETS.filter(s => !ST[s.id]).map(s => s.id); ok(!miss.length, `凑对：${SETS.length} 组都有测试`, miss); for (const s of SETS) guard(s.id, () => { const [r, got] = ST[s.id][1](); ok(r && s.passive[ST[s.id][0]], `凑对「${s.name}」：${s.desc}`, { 实测: got }); }); }

console.log(`通过 ${pass} 失败 ${fail} 已知问题 ${known}`);
process.exit(fail ? 1 : 0);
