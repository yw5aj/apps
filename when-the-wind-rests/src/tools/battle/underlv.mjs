// 绕开明雷、等级不够时头目还打得过吗：node tools/battle/underlv.mjs [前缀] [场数]
import { TROOPS } from '../../site/js/battle/core.js'; import { stat, partyFor } from './sim.mjs';
const pre = process.argv[2] || 'boss', N = +(process.argv[3] || 150);
console.log('troop'.padEnd(15), [0, -1, -2, -3].map(d => (d ? d + '级' : '推荐').padEnd(16)).join(''), ' 胜率%/轮数/余血%');
for (const id of Object.keys(TROOPS).filter(k => k.startsWith(pre))) console.log(id.padEnd(15), [0, 1, 2, 3].map(d => { const s = stat(id, 'sensible', N, { party: partyFor(TROOPS[id], Math.max(1, TROOPS[id].lv - d)) }); return `${(s.w * 100).toFixed(0)}/${s.r.toFixed(1)}/${(s.h * 100).toFixed(0)}`.padEnd(18); }).join(''));
