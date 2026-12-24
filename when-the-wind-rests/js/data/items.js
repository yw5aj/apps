// 道具。taste: ku 苦 / tian 甜 / wei 回味 / null；to: ally/party/enemy/enemies/self
// 战斗里按 苦→甜→回味 吃，触发【三道茶】。price 参考价；use(b,u,targets,k) k=效果倍率(小满1.5)
const H = (p, bang = 0) => (b, u, ts, k) => ts.forEach(t => { b.heal(t, p * k, u, true); if (bang) b.addBang(t, -Math.round(bang * k)); });
export const TASTE = { ku: '苦', tian: '甜', wei: '回味' };
export const ITEMS = {
  kucha:     { name: '烤苦茶', taste: 'ku', to: 'ally', price: 12, desc: '绷降三十五。', flavor: '罐子烤得噼啪响，喝下去人也噼啪响。', use: H(.08, 35) },
  meishi:    { name: '冰美式', taste: 'ku', to: 'ally', price: 18, desc: '立刻轮到他，但绷加十五。', flavor: '南山带来的习惯。凉茶治上火，它治上班。',
    use: (b, u, ts) => ts.forEach(t => { b.clearStatus(t, 'kun'); b.pull(t); b.addBang(t, 15); }) },
  kugua:     { name: '凉拌苦瓜', taste: 'ku', to: 'party', price: 30, desc: '全队绷降十八。', flavor: '没人爱吃。每次都光盘。', use: H(.05, 18) },
  yuxingcao: { name: '折耳根', taste: 'ku', to: 'enemy', price: 15, desc: '塞给敌人：困一回合。头目只会愣半轮。', flavor: '爱的人很爱。它显然不是。',
    use: (b, u, ts) => ts.forEach(t => b.stun(t)) },
  kudingcha: { name: '苍山苦丁', taste: 'ku', to: 'ally', price: 26, desc: '绷清零，解除困、烦。', flavor: '一口下去，前半生都清楚了。', use: (b, u, ts) => ts.forEach(t => { b.addBang(t, -100); b.cleanse(t); }) },

  rushan:    { name: '烤乳扇', taste: 'tian', to: 'ally', price: 14, desc: '回四成心力。', flavor: '大鹏烤的。卷起来像一封信。', use: H(.4) },
  baba:      { name: '喜洲粑粑', taste: 'tian', to: 'ally', price: 20, desc: '回六成心力，绷降十。', flavor: '甜的咸的？这是个能打起来的问题。', use: H(.6, 10) },
  xianhuabing:{ name: '鲜花饼', taste: 'tian', to: 'party', price: 32, desc: '全队回两成五心力。', flavor: '每个游客买三盒。每个办公室剩两盒。', use: H(.25) },
  tiancha:   { name: '核桃甜茶', taste: 'tian', to: 'party', price: 38, desc: '全队回两成心力，绷降十。', flavor: '红糖、核桃、乳扇丝。第二道。', use: H(.2, 10) },
  diaomei:   { name: '雕梅', taste: 'tian', to: 'ally', price: 16, desc: '回两成五心力，闲加一。', flavor: '一颗梅子上刻一朵花。闲人干的，所以加闲。', use: (b, u, ts, k) => { H(.25)(b, u, ts, k); b.addXian(1); } },
  bingfen:   { name: '玫瑰冰粉', taste: 'tian', to: 'ally', price: 12, desc: '回三成心力，解除烦。', flavor: '晃一下，心也晃一下。', use: (b, u, ts, k) => { H(.3)(b, u, ts, k); ts.forEach(t => b.cleanse(t)); } },

  huiweicha: { name: '回味茶', taste: 'wei', to: 'party', price: 45, desc: '全队回一成五，绷降十五。', flavor: '蜂蜜、花椒、姜。第三道。喝完要坐一会儿。', use: H(.15, 15) },
  suanlayu:  { name: '酸辣鱼', taste: 'wei', to: 'party', price: 48, desc: '全队回三成心力。', flavor: '段三爷说鱼是买的。「主任」不信。', use: H(.3) },
  junzi:     { name: '炒菌子', taste: 'wei', to: 'ally', price: 28, desc: '回五成。有两成机会看见小人：攻击翻倍，但困一回合。', flavor: '炒熟，炒熟，炒熟。', use: (b, u, ts, k) => { H(.5)(b, u, ts, k); ts.forEach(t => { if (b.rng() < .2) { b.addStatus(t, 'jin', 9); b.addStatus(t, 'kun', 1); b.say(t, '好多小人……在跳舞……'); } }); } },
  erkuai:    { name: '烤饵块', taste: 'wei', to: 'ally', price: 15, desc: '回三成五心力，护两回合。', flavor: '抹酱，夹油条。扛饿，也扛揍。', use: (b, u, ts, k) => { H(.35)(b, u, ts, k); ts.forEach(t => b.addStatus(t, 'hu', 2)); } },
  tudou:     { name: '烤土豆', taste: 'wei', to: 'ally', price: 10, desc: '回三成心力，绷降十。', flavor: '用纸包着，还烫手。掰开冒白气。', use: H(.3, 10) },
  huajiao:   { name: '一把花椒', taste: 'wei', to: 'enemies', price: 24, desc: '撒出去：敌方全体往后推三成。', flavor: '第三道茶里那几粒。单独吃是武器。', use: (b, u, ts) => ts.forEach(t => b.delay(t, .3)) },
  fengmi:    { name: '野蜂蜜', taste: 'wei', to: 'ally', price: 22, desc: '回两成五，接下来两回合出招耗时减半。', flavor: '蜂也是要排班的。', use: (b, u, ts, k) => { H(.25)(b, u, ts, k); ts.forEach(t => b.addStatus(t, 'kuai', 2)); } },

  binggun:   { name: '苍山雪冰棍', el: 'xue', to: 'enemy', price: 20, desc: '扔过去：雪属性伤害，打掉一个结。', flavor: '其实是冰箱里的。包装纸上印着苍山。', use: (b, u, ts, k) => ts.forEach(t => b.itemHit(u, t, 'xue', 1.5 * k)) },
  yingguang: { name: '月亮灯', el: 'yue', to: 'enemy', price: 20, desc: '月属性伤害，打掉一个结。', flavor: '古城九块九，还送电池。', use: (b, u, ts, k) => ts.forEach(t => b.itemHit(u, t, 'yue', 1.5 * k)) },
  fengche:   { name: '纸风车', el: 'feng', to: 'enemy', price: 20, desc: '风属性伤害，打掉一个结。', flavor: '不吹自转。阿云在旁边装没事。', use: (b, u, ts, k) => ts.forEach(t => b.itemHit(u, t, 'feng', 1.5 * k)) },
  shancha:   { name: '山茶花束', el: 'hua', to: 'enemy', price: 20, desc: '花属性伤害，打掉一个结。', flavor: '送出去的姿势比较重。', use: (b, u, ts, k) => ts.forEach(t => b.itemHit(u, t, 'hua', 1.5 * k)) },

  erji:      { name: '降噪耳机', to: 'party', price: 60, desc: '全队三回合免疫「催」。', flavor: '他摘下来了，但没扔。偶尔还是要用的。', use: (b, u, ts) => ts.forEach(t => b.addStatus(t, 'yidu', 3)) },
  chongdianbao: { name: '充电宝', to: 'self', price: 40, desc: '闲加二。', flavor: '给手机充的。人看着它充，也算歇。', use: b => b.addXian(2) },
  majiang:   { name: '一张红中', to: 'party', price: 80, desc: '全队立刻轮到。', flavor: '阿奶塞的：「关键时候，打出去。」', use: (b, u, ts) => ts.forEach(t => b.pull(t)) },
  xingjun:   { name: '清凉油', to: 'ally', price: 24, revive: true, desc: '把倒下或崩掉的人叫起来，回五成心力。', flavor: '抹太阳穴。千万别揉眼睛。', use: (b, u, ts, k) => ts.forEach(t => b.revive(t, Math.min(1, .5 * k))) },
  jiqipiao:  { name: '过期登机牌', to: 'self', price: 0, key: true, desc: '必定逃走。用不坏。', flavor: '九点整那班。已经飞走好几回了。', use: b => b.forceFlee() },
};
