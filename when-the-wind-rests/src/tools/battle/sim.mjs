// 平衡模拟：node tools/battle/sim.mjs [troop前缀] [场数] [难度]
import { Battle, TROOPS } from '../../site/js/battle/core.js';
import { decide, gradeOf } from '../../site/js/battle/ai.js';
const [, , pre = '', N = 400, diff = 'standard'] = process.argv;
import { KIT } from '../../site/dev/battle-kit.js'; // 各章大概会带的东西
export { KIT };
export const partyFor = (t, lv = t.lv) => (Array.isArray(t.party) ? t.party : ['zhouyi', 'xiaoman', 'ayun'].slice(0, t.party || 3)).map(id => ({ id, lv }));
export function run(id, style, seed, o = {}) {
  const t = TROOPS[id], k = KIT[t.ch], b = new Battle({ troop: id, party: o.party || partyFor(t, o.lv), inv: { ...k.inv }, jiama: o.jm || k.jm, difficulty: o.diff || diff, seed }); let g = 0;
  while (!b.over && g++ < 900) {
    const u = b.next(); if (!u) continue;
    if (u.side === 'p') { b.playerAct(decide(b, u, style), gradeOf(style, b.rng)); if (b.log.some(e => e.t === 'deny')) { b.take(); b.playerAct({ kind: 'rest' }, 1); } } else b.enemyAct(u, gradeOf(style, b.rng)); o.on?.(b, b.log); b.take();
  } return b;
}
export function stat(id, style, n = +N, o) {
  let w = 0, h = 0, c = 0, stuck = 0, big = 0, kos = 0; const rs = [];
  for (let i = 0; i < n; i++) { const b = run(id, style, i * 7919 + 13, { ...o, on: (b, l) => l.forEach(e => { if (e.t === 'dmg' && e.u[0] === 'p') big = Math.max(big, e.n / b.unit(e.u).maxHp); if (e.t === 'ko') kos++; }) }); if (b.over === 'win') { w++; rs.push(b.acts / b.partySize); h += b.party.reduce((s, p) => s + p.hp / p.maxHp, 0) / b.partySize; } if (!b.over) stuck++; c += b.acts; }
  rs.sort((a, z) => a - z); return { w: w / n, r: rs.reduce((a, z) => a + z, 0) / (rs.length || 1), p90: rs[Math.floor(rs.length * .9)] || 0, h: h / (w || 1), c: c / n, stuck, big, ko: kos / n };
}
if (process.argv[1].endsWith('sim.mjs')) {
  console.log('troop'.padEnd(16), 'lv  合理胜率 轮数(p90) 余血 动作数 | 乱按胜率 轮数');
  for (const id of Object.keys(TROOPS).filter(k => k.startsWith(pre))) {
    const s = stat(id, 'sensible'), m = stat(id, 'masher');
    console.log(id.padEnd(16), String(TROOPS[id].lv).padEnd(3), (s.w * 100).toFixed(1).padStart(6) + '%', s.r.toFixed(1).padStart(5) + '(' + s.p90.toFixed(1) + ')', (s.h * 100).toFixed(0).padStart(4) + '%', s.c.toFixed(1).padStart(6), '最重一下', (s.big * 100).toFixed(0) + '%', '倒', s.ko.toFixed(2), ' | ', (m.w * 100).toFixed(1).padStart(5) + '%', m.r.toFixed(1), s.stuck || m.stuck ? 'STUCK ' + s.stuck + '/' + m.stuck : '');
  }
}
