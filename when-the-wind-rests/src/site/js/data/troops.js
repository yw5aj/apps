// 敌群表。lv 等级；foes 敌人；exp 基础经验；drops [道具,概率]；bg 舞台；party 建议人数/人选
// quiet=打完不弹结算、不化灰（直接接剧情）
// hp/atk 整组倍率来自 balance.js（tools/battle/tune.mjs 自动调）；noFlee 不许跑；restBonus 本场「歇」额外回复；music 曲目
import { expNeed } from './levels.js';
import { BALANCE } from './balance.js';
const N = (lv, foes, drops, o = {}) => ({ lv, foes, exp: Math.round(expNeed(lv) * (o.boss ? .95 : .4) * (o.x || 1)), drops, music: o.boss ? 'boss' : 'battle', ...o });
const W = 'paper:风', H = 'paper:花', X = 'paper:雪', Y = 'paper:月', D = 'paper:梦', S = 'paper:海';

export const TROOPS = {
  // 序章：梦里，周逸一个人
  weidu_0: N(1, ['weidu'], [['meishi', 1]], { ch: 0, bg: D, party: ['zhouyi'], tutorial: 1, bang0: 0, x: 2.5, noFlee: true, name: '未读99+' }),

  // 第一章 循环巷（风）
  feng_1: N(2, ['zaima'], [['kucha', 1]], { ch: 1, bg: W, party: 2, tutorial: 2, bang0: 10, name: '在吗' }),
  feng_2: N(2, ['zaima', 'jidan'], [['rushan', .8]], { ch: 1, bg: W, party: 2, tutorial: 3, name: '在吗·急单' }),
  feng_3: N(3, ['dianbo', 'xunhuan'], [['kucha', .5], ['fengche', .5]], { ch: 1, bg: W, party: 3, name: '点歌台' }),
  feng_4: N(3, ['xunhuan', 'zaima', 'xunhuan'], [['rushan', .6], ['xianhuabing', .4]], { ch: 1, bg: W, party: 3, name: '单曲循环' }),
  feng_5: N(4, ['jidan', 'duiqi', 'jidan'], [['bingfen', .6], ['shancha', .4]], { ch: 1, bg: W, party: 3, name: '急单加急' }),
  feng_6: N(4, ['dianbo', 'fupan', 'zaima'], [['yingguang', .6], ['huiweicha', .3]], { ch: 1, bg: W, party: 3, name: '周会' }),
  boss_xunhuan: N(4, ['xunhuanbofang'], [['huiweicha', 1], ['majiang', 1]], { ch: 1, bg: W, party: 3, boss: true, noFlee: true, name: '循环播放' }),

  // 第二章 染布阵（花）
  hua_1: N(5, ['tongkuan', 'tongkuan'], [['diaomei', .7]], { ch: 2, bg: H, party: 3, name: '撞衫' }),
  hua_2: N(5, ['cuihuo', 'zhekou'], [['tiancha', .5], ['kucha', .5]], { ch: 2, bg: H, party: 3, name: '催货·折扣' }),
  hua_3: N(6, ['tongkuan', 'tongkuan', 'tongkuan'], [['xianhuabing', .6], ['binggun', .5]], { ch: 2, bg: H, party: 3, name: '三人同款' }),
  hua_4: N(6, ['cuihuo', 'jidan', 'cuihuo'], [['kugua', .7], ['erji', .2]], { ch: 2, bg: H, party: 3, name: '三千条' }),
  hua_5: N(7, ['zhekou', 'duiqi', 'tongkuan'], [['baba', .6], ['fengche', .4]], { ch: 2, bg: H, party: 3, name: '清仓' }),
  hua_6: N(7, ['cuihuo', 'fupan', 'tongkuan', 'tongkuan'], [['suanlayu', .5], ['chongdianbao', .3]], { ch: 2, bg: H, party: 3, x: 1.2, name: '大促前夜' }),
  boss_baokuan: N(7, ['baokuan'], [['huiweicha', 1], ['erji', 1]], { ch: 2, bg: H, party: 3, boss: true, noFlee: true, name: '爆款' }),

  // 第三章 云雾径（雪）
  xue_1: N(8, ['daka', 'songchigan'], [['erkuai', .7]], { ch: 3, bg: X, party: 3, name: '早起团' }),
  xue_2: N(8, ['ribao', 'daka'], [['kudingcha', .6], ['shancha', .4]], { ch: 3, bg: X, party: 3, name: '晨会' }),
  xue_3: N(9, ['songchigan', 'fupan', 'songchigan'], [['junzi', .6], ['huajiao', .4]], { ch: 3, bg: X, party: 3, name: '下午茶' }),
  xue_4: N(9, ['daka', 'ribao', 'daka'], [['fengmi', .6], ['meishi', .4]], { ch: 3, bg: X, party: 3, name: '全勤' }),
  xue_5: N(10, ['songchigan', 'ribao', 'zaima', 'daka'], [['suanlayu', .6], ['xingjun', .4]], { ch: 3, bg: X, party: 3, x: 1.2, name: '团建' }),
  boss_tangping: N(10, ['tangpingkpi'], [['huiweicha', 1], ['majiang', 1]], { ch: 3, bg: X, party: 3, boss: true, noFlee: true, name: '躺平KPI' }),

  // 第四章 静音楼（月）
  yue_1: N(11, ['jingyin', 'haoping'], [['binggun', .8]], { ch: 4, bg: Y, party: 3, name: '请勿喧哗' }),
  yue_2: N(11, ['manyidu', 'haoping'], [['tiancha', .6], ['binggun', .4]], { ch: 4, bg: Y, party: 3, name: '回访' }),
  yue_3: N(12, ['jingyin', 'cui', 'jingyin'], [['kudingcha', .6], ['erji', .3]], { ch: 4, bg: Y, party: 3, name: '夜班' }),
  yue_4: N(12, ['haoping', 'manyidu', 'cui'], [['fengmi', .6], ['chongdianbao', .4]], { ch: 4, bg: Y, party: 3, name: '98.6%' }),
  yue_5: N(13, ['jingyin', 'manyidu', 'haoping', 'cui'], [['baba', .7], ['xingjun', .5]], { ch: 4, bg: Y, party: 3, x: 1.2, name: '全体管理层' }),
  boss_luoquan: N(13, ['luoquan'], [['huiweicha', 1], ['majiang', 1]], { ch: 4, bg: Y, party: 3, boss: true, noFlee: true, name: '罗荃' }),

  // 终章 海底
  hai_1: N(14, ['cui', 'cui', 'cui'], [['xingjun', 1], ['suanlayu', 1]], { ch: 5, bg: S, party: 2, name: '催' }),
  boss_jin: N(14, ['zaishidianjin'], [], { ch: 5, bg: S, party: 2, boss: true, noFlee: true, restBonus: .06, music: 'final', quiet: true, name: '再使点劲' }),

  // 支线 / 路上
  road_1: N(3, ['cui', 'zaima'], [['kucha', .6]], { ch: 1, bg: W, party: 2, name: '路上·催' }),
  road_2: N(6, ['zhekou', 'zhekou'], [['diaomei', .6], ['chongdianbao', .2]], { ch: 2, bg: H, party: 3, name: '路上·买一送一' }),
  road_3: N(9, ['fupan', 'duiqi', 'cui'], [['kugua', .6], ['fengmi', .3]], { ch: 3, bg: X, party: 3, name: '路上·季度会' }),
  side_junzi: N(8, ['tongkuan', 'tongkuan', 'tongkuan', 'tongkuan'], [['junzi', 1], ['junzi', .5]], { ch: 3, bg: D, party: 3, name: '好多小人' }),
};
for (const [k, t] of Object.entries(TROOPS)) { const b = BALANCE[k] || [1, 1]; t.hp = b[0]; t.atk = b[1]; }
/** 剧本/地图里可能出现的别名 */
export const ALIAS = { tutorial: 'weidu_0', test: 'feng_1', xunhuan_1: 'feng_1', boss_final: 'boss_jin', boss_baoku: 'boss_baokuan' };
for (const k in ALIAS) Object.defineProperty(TROOPS, k, { get: () => TROOPS[ALIAS[k]], enumerable: false });
