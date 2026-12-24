// 自动调平：给每组敌人找 hp/atk 倍率，写进 site/js/data/balance.js。改了技能/敌人之后重跑一次。
// 目标：普通战合理玩家 ~5 轮、乱按胜率 ~72%（合理 ≥97% 优先）；头目 ~14 轮、合理胜率 ≥95%。
import fs from 'fs'; import { TROOPS } from '../../site/js/data/troops.js'; import { stat } from './sim.mjs';
const only = process.argv[2] || '', N = +(process.argv[3] || 160), f = new URL('../../site/js/data/balance.js', import.meta.url);
const GOAL = { weidu_0: { r: 5, mash: .97 }, feng_1: { r: 3.6, mash: .95 }, feng_2: { r: 4, mash: .9 }, feng_3: { r: 4.4, mash: .85 }, hai_1: { r: 4.6, mash: .7 }, boss_xunhuan: { r: 12.5 }, boss_tangping: { r: 15.5 }, boss_luoquan: { r: 16 } };
for (const [id, t] of Object.entries(TROOPS)) {
  if (!id.startsWith(only)) continue; const g = { r: t.boss ? 13.5 : t.foes.length <= 2 ? 5 : 4.9, mash: .72, ...(GOAL[id] || {}) };
  for (let k = 0; k < 3; k++) {
    if (id !== 'boss_jin') { let a = .3, z = 7; for (let i = 0; i < 7; i++) { t.hp = (a + z) / 2; if (stat(id, 'sensible', N / 2).r < g.r) a = t.hp; else z = t.hp; } }
    let a = .5, z = 1.8; for (let i = 0; i < 7; i++) { t.atk = (a + z) / 2; const easy = t.boss ? stat(id, 'sensible', N).w > .95 && stat(id, 'sensible', N).h > .5 : stat(id, 'masher', N).w > g.mash && stat(id, 'sensible', N).w > .975; if (easy) a = t.atk; else z = t.atk; } t.atk = a;
  }
  t.hp = +t.hp.toFixed(2); t.atk = +t.atk.toFixed(2); console.log(id, t.hp, t.atk);
}
fs.writeFileSync(f, '// 由 tools/battle/tune.mjs 生成：敌群 [血量倍率, 攻击倍率]。可以手改，但重跑会覆盖。\nexport const BALANCE = {\n' + Object.entries(TROOPS).map(([k, t]) => `  ${k}: [${t.hp}, ${t.atk}],`).join('\n') + '\n};\n');
