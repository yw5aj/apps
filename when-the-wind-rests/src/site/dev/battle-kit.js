// 各章合理装备：模拟器 tools/battle/sim.mjs 和测试页 dev/battle.html?kit 共用
const J = (z, x, a) => ({ zhouyi: z, xiaoman: x, ayun: a });
export const KIT = { // 各章大概会带的东西
  0: { inv: {}, jm: [] }, 1: { inv: { kucha: 2, rushan: 3 }, jm: J(['kailu'], [], []) }, 2: { inv: { kucha: 2, rushan: 2, xianhuabing: 1, binggun: 1, huiweicha: 1 }, jm: J(['kailu'], ['huashen'], ['fengbo']) },
  3: { inv: { kucha: 2, baba: 2, xianhuabing: 1, huiweicha: 1, xingjun: 1 }, jm: J(['yuegong', 'kailu'], ['huashen', 'zaojun'], ['fengbo', 'shuishen']) }, 4: { inv: { kudingcha: 1, baba: 2, tiancha: 1, binggun: 2, huiweicha: 1, xingjun: 1 }, jm: J(['xueshan', 'shanshen'], ['huashen', 'zhuihun'], ['fengbo', 'benzhu']) },
  5: { inv: { kudingcha: 1, baba: 3, tiancha: 1, huiweicha: 1, xingjun: 1 }, jm: J(['xueshan', 'shanshen', 'yuegong'], ['huashen', 'zhuihun', 'jinma'], ['fengbo', 'benzhu', 'wangfu']) } };
