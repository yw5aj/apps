// 成长表：等级、经验、三人属性。数值含义见 docs/BATTLE.md
export const MAX_LV = 20;

/** 从 lv 升到 lv+1 需要的经验 */
export const expNeed = lv => Math.round(28 * Math.pow(lv, 1.3) + 12);

// base=1级，grow=每级成长
export const HEROES = {
  zhouyi: { name: '周逸', el: 'yue', join: 1, hp: [118, 15], atk: [20, 3.1], def: [12, 2.2], spd: [100, 0.8],
    role: '控场·反击', portrait: 'zhouyi' },
  xiaoman: { name: '小满', el: 'hua', join: 2, hp: [106, 13], atk: [22, 3.5], def: [9, 1.8], spd: [95, 0.8],
    role: '爆发·道具', portrait: 'xiaoman' },
  ayun: { name: '阿云', el: 'feng', join: 3, hp: [96, 12], atk: [18, 2.9], def: [8, 1.7], spd: [110, 1.0],
    role: '加速·照应', portrait: 'ayun' },
};

/** 某角色某等级的基础属性 */
export function statsAt(id, lv) {
  const h = HEROES[id]; const at = ([b, g]) => Math.round(b + g * (lv - 1));
  return { hp: at(h.hp), atk: b2(h.atk, lv), def: at(h.def), spd: at(h.spd) };
}
const b2 = ([b, g], lv) => +(b + g * (lv - 1)).toFixed(1);

/**
 * 给一个 {id,lv,exp} 加经验，原地修改；返回升到的每一级 [lv,...]（空=没升）。
 */
export function gainExp(m, n) {
  const ups = []; m.exp = (m.exp || 0) + n;
  while (m.lv < MAX_LV && m.exp >= expNeed(m.lv)) { m.exp -= expNeed(m.lv); m.lv++; ups.push(m.lv); }
  if (m.lv >= MAX_LV) m.exp = 0;
  return ups;
}

/** 落后的人多拿，领先的人少拿，免得玩家刷级或掉队 */
export const expFor = (base, troopLv, lv) =>
  Math.round(base * Math.min(2.2, Math.max(0.25, 1 + 0.3 * (troopLv - lv))));

/** 难度：hp/atk 敌方倍率；win 判定窗倍率；cap 单下最多打掉几成心力（不许满血秒人） */
export const DIFFICULTY = {
  easy:     { name: '轻松', hp: 0.82, atk: 0.6, cui: 0.6, win: 1.5, cap: .55, desc: '看剧情的。敌人都没睡醒。' },
  standard: { name: '标准', hp: 1, atk: 1, cui: 1, win: 1, cap: .72, desc: '该歇就歇，刚刚好。' },
  hard:     { name: '硬核', hp: 1.15, atk: 1.35, cui: 1.25, help: 0, win: 0.75, cap: 1.5, desc: '周一早高峰。' },
};
