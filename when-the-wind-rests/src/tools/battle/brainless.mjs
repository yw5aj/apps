// 找无脑最优解：node tools/battle/brainless.mjs [前缀] [场数]。各种偷懒打法 vs 合理玩家，看胜率/轮数/余血
import { Battle, TROOPS, SKILLS, COMBOS } from '../../site/js/battle/core.js';
import { decide, gradeOf } from '../../site/js/battle/ai.js';
import { KIT, partyFor } from './sim.mjs';
const [, , pre = '', N = 120] = process.argv, weakest = (b, u) => b.foes(u).reduce((a, c) => (c.hp < a.hp ? c : a)).uid;
const best = (b, u, id) => { let t = null, v = -1; for (const f of b.foes(u)) { const h = b.preview(u, { kind: 'skill', id, target: f.uid }).hits[f.uid]; if (h && h.n / f.hp > v) { v = h.n / f.hp; t = f.uid; } } return t; };
const ok = (b, u, a) => !b.cannot(u, a);
export const LAZY = {
  只会打: (b, u) => ({ kind: 'skill', id: u.skills[0], target: weakest(b, u) }),
  打加歇: (b, u) => (u.bang >= 65 ? { kind: 'rest' } : { kind: 'skill', id: u.skills[0], target: best(b, u, u.skills[0]) }),
  群攻连发: (b, u) => { if (u.bang >= 65) return { kind: 'rest' }; const id = u.skills.filter(k => SKILLS[k].power && SKILLS[k].to === 'enemies' && ok(b, u, { kind: 'skill', id: k })).pop() || u.skills[0]; return { kind: 'skill', id, target: weakest(b, u) }; },
  合击连发: (b, u) => { for (const id of ['fenghuaxueyue', ...b.combosOf(u)]) if (COMBOS[id].who.includes(u.id) && b.combosOf(u).includes(id) && ok(b, u, { kind: 'combo', id })) return { kind: 'combo', id, target: weakest(b, u) }; return b.xian < 2 && u.bang > 20 ? { kind: 'rest' } : { kind: 'skill', id: u.skills[0], target: weakest(b, u) }; },
  歇一打一: (b, u) => (u.mem.last === 'rest:' || !u.mem.last ? { kind: 'skill', id: u.skills[0], target: best(b, u, u.skills[0]) } : { kind: 'rest' }),
  收到流: (b, u) => (u.id === 'zhouyi' && u.skills.includes('shoudao') ? (u.bang >= 70 ? { kind: 'rest' } : { kind: 'skill', id: 'shoudao' }) : LAZY.打加歇(b, u)),
  合理: (b, u) => decide(b, u, 'sensible'), 自动: (b, u) => decide(b, u, 'auto'),
};
const A = Object.entries(LAZY); console.log(''.padEnd(14), A.map(([k]) => k.padEnd(9)).join(''));
for (const id of Object.keys(TROOPS).filter(k => k.startsWith(pre))) {
  const t = TROOPS[id], k = KIT[t.ch], row = A.map(([, f]) => { let w = 0, r = 0, h = 0; for (let i = 0; i < N; i++) { const b = new Battle({ troop: id, party: partyFor(t), inv: { ...k.inv }, jiama: k.jm, seed: i * 7919 + 13 }); let g = 0; while (!b.over && g++ < 700) { const u = b.next(); if (!u) continue; if (u.side === 'p') { b.playerAct(f(b, u), gradeOf('sensible', b.rng)); if (b.log.some(e => e.t === 'deny')) { b.take(); b.playerAct({ kind: 'rest' }, 1); } } else b.enemyAct(u, gradeOf('sensible', b.rng)); b.take(); } if (b.over === 'win') { w++; r += b.acts / b.partySize; h += b.party.reduce((s, p) => s + p.hp / p.maxHp, 0) / b.partySize; } } return `${Math.round(w / N * 100)}/${(r / (w || 1)).toFixed(1)}/${Math.round(h / (w || 1) * 100)}`; });
  console.log(id.padEnd(14), row.map(x => x.padEnd(12)).join(''));
}
