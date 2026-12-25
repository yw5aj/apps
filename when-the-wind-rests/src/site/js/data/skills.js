// 招式。字段说明：
// who 谁的 | el 属性 feng/hua/xue/yue/null | to 目标 enemy/enemies/ally/party/self
// power 威力(×攻击) hits 段数 | bang 自己涨的绷 | xian 耗闲 | time 耗时倍率(1=正常,越小越快再轮到)
// knot 额外打掉的结 | lv 自动学会的等级 | plot 剧情解锁标记(剧情可提前给,到 lv 也会自动会)
// fx 演出名 | do(b,u,targets,ctx) 特殊效果，在伤害之后执行
export const EL = {
  feng: { name: '风', color: '#5d7a52', beats: 'hua' },
  hua:  { name: '花', color: '#c8402f', beats: 'xue' },
  xue:  { name: '雪', color: '#7f9bb0', beats: 'yue' },
  yue:  { name: '月', color: '#e0a83a', beats: 'feng' },
};
/** 哪个属性克它 */
export const weakOf = el => Object.keys(EL).find(k => EL[k].beats === el) || null;

export const SKILLS = {
  // ───────── 周逸：月。先是黑话，后来是人话 ─────────
  gongpai: { who: 'zhouyi', name: '甩工牌', el: 'yue', to: 'enemy', power: 1, bang: 14, time: 1, lv: 1, basic: true, fx: 'slash',
    desc: '用工牌抽它。', flavor: '挂绳是公司发的，结实。' },
  duiqi: { who: 'zhouyi', name: '对齐', el: 'yue', to: 'enemy', power: .85, bang: 17, time: 1, lv: 1, fx: 'grid',
    desc: '打一下，并把口径对齐：下一个打它的人必定打中弱点。', flavor: '「我们先对齐一下。」没人知道对齐了什么，但有用。',
    do: (b, u, ts) => ts.forEach(t => b.addStatus(t, 'qi', 2)) },
  shoudao: { who: 'zhouyi', name: '收到', el: 'yue', to: 'self', bang: 14, time: .9, lv: 2, fx: 'stance',
    desc: '摆好架势到下回合：单体攻击都冲他来，伤害减四成五，每挨一下还一下。', flavor: '条件反射，十年功力。',
    do: (b, u) => b.addStatus(u, 'shoudao', 1) },
  paiqi: { who: 'zhouyi', name: '排期', el: 'yue', to: 'enemy', power: .6, bang: 20, time: .9, lv: 3, fx: 'calendar',
    desc: '把它的行动往后推大半轮（头目小半轮）。急单的倒计时也加一。', flavor: '「这个排到下周。」「哪个下周？」「下周。」',
    do: (b, u, ts) => ts.forEach(t => { b.delay(t, .65); if ('fuse' in t.mem) { t.mem.fuse++; b.refreshIntent(t); } }) },
  shuaiguo: { who: 'zhouyi', name: '甩锅', el: null, to: 'enemy', bang: 20, time: .75, lv: 5, fx: 'pot',
    desc: '让它这回合的招打向自己人。没有别人时打自己。头目只会被甩掉一半力道。', flavor: '锅是圆的，所以能滚。',
    do: (b, u, ts) => ts.forEach(t => b.addStatus(t, 'guo', 1)) },
  lengchuli: { who: 'zhouyi', name: '冷处理', el: 'xue', to: 'enemy', power: 1.35, bang: 24, time: 1, lv: 7, fx: 'snow',
    desc: '雪属性重击，并抹掉它身上的强化。', flavor: '先放一放。放着放着就凉了。',
    do: (b, u, ts) => ts.forEach(t => b.dispel(t)) },
  fadai: { who: 'zhouyi', name: '发呆', el: null, to: 'self', bang: 0, time: 1.1, lv: 9, plot: 'ch3', restLike: true, fx: 'rest',
    desc: '深深歇一口：绷清掉八十，闲加二，回两成心力，烦心事全忘。', flavor: '什么也没想。真的什么也没想。',
    do: (b, u) => { b.addBang(u, -80); b.addXian(2); b.heal(u, .2, u); b.cleanse(u); b.onRest(u); } },
  yidubuhui: { who: 'zhouyi', name: '已读不回', el: null, to: 'party', bang: 14, time: .9, lv: 10, plot: 'ch4', fx: 'mute',
    desc: '三回合内全队免疫「催」。谁催，谁自己掉一个结。', flavor: '看见了。就是看见了。',
    do: (b, u, ts) => ts.forEach(t => b.addStatus(t, 'yidu', 3)) },
  xiaban: { who: 'zhouyi', name: '下班', el: 'yue', to: 'enemies', power: 2.3, bang: 0, xian: 3, time: 1.2, lv: 12, plot: 'ch4', knot: 1, fx: 'moonfall',
    desc: '关灯，走人。全体月属性大伤害，并多打掉一个结；自己的绷清零。', flavor: '六点整。他站起来了。全场安静。',
    do: (b, u) => b.addBang(u, -100) },

  // ───────── 小满：花。扳手、染布、算账 ─────────
  banshou: { who: 'xiaoman', name: '抡扳手', el: 'hua', to: 'enemy', power: 1.05, bang: 15, time: 1, lv: 1, basic: true, fx: 'smash',
    desc: '十七号两用扳手，专治各种松动。', flavor: '修风火轮也是这把。' },
  zharan: { who: 'xiaoman', name: '扎染·浸', el: 'hua', to: 'enemy', power: .75, bang: 14, time: .85, lv: 1, fx: 'dye',
    desc: '浸一次，叠一层蓝（最多三浸）。每层让它多受一成二的伤。', flavor: '头一遍都浅。急不得。',
    do: (b, u, ts) => ts.forEach(t => b.addStain(t, 1)) },
  fenghuolun: { who: 'xiaoman', name: '风火轮', el: 'hua', to: 'enemies', power: .8, bang: 26, time: 1.1, lv: 2, fx: 'ram',
    desc: '电三轮横着过去，全体有份。', flavor: '限速二十五。她说那是「建议」。' },
  kanjia: { who: 'xiaoman', name: '讨价还价', el: 'hua', to: 'enemy', power: .35, bang: 11, time: .65, lv: 4, fx: 'coin',
    desc: '出手快。它的攻击打七五折，三回合；顺手摸点东西。', flavor: '「一百？二十。」「……四十？」「十五。」',
    do: (b, u, ts) => ts.forEach(t => { b.addStatus(t, 'kan', 3); b.pilfer(u, t); }) },
  chaixian: { who: 'xiaoman', name: '拆线', el: 'hua', to: 'enemy', power: .9, bang: 28, time: 1.1, lv: 5, fx: 'unthread',
    desc: '把几层蓝一次拆开：每浸一次加九成威力。三浸时直接扯掉两个结。', flavor: '扎了三天，拆就一下。好看全在这一下。',
    pre: (b, u, t) => ({ power: .9 + .9 * (t.st.ran?.v || 0), knot: (t.st.ran?.v || 0) >= 3 ? 2 : 0 }),
    do: (b, u, ts) => ts.forEach(t => b.clearStatus(t, 'ran')) },
  baiyizhuo: { who: 'xiaoman', name: '摆一桌', el: null, to: 'party', bang: 4, xian: 1, time: 1, lv: 7, fx: 'feast',
    desc: '全队回两成五心力，绷各降十五。', flavor: '折叠桌，折叠凳，不折叠的饭量。',
    do: (b, u, ts) => ts.forEach(t => { b.heal(t, .25, u); b.addBang(t, -15); }) },
  jizhang: { who: 'xiaoman', name: '记账', el: null, to: 'self', bang: 8, time: .6, lv: 8, fx: 'ledger',
    desc: '记下接下来全队挨的每一笔。她下一次出手，连本带利一起还。', flavor: '本子是笑着掏出来的。最吓人的就是这个。',
    do: (b, u) => { b.addStatus(u, 'zhang', 9); u.mem.zhang = 0; } },
  qianlan: { who: 'xiaoman', name: '一千种蓝', el: 'hua', els: ['hua', 'feng', 'xue', 'yue'], to: 'enemy', power: .85, hits: 4, bang: 16, xian: 3, time: 1.2, lv: 11, plot: 'ch2', fx: 'blues',
    desc: '四块布，四种属性，依次抽过去。总有一块克它。', flavor: '「你说的蓝，是哪一种？」',
    do: (b, u, ts) => ts.forEach(t => b.addStain(t, 1)) },

  // ───────── 阿云：风。吹一吹，快了快了 ─────────
  hu: { who: 'ayun', name: '呼——', el: 'feng', to: 'enemy', power: .9, bang: 11, time: .9, lv: 1, basic: true, fx: 'gust',
    desc: '吹它一下。轻轻的。她觉得轻轻的。', flavor: '隔壁三桌的菜单都飞了。' },
  chuichui: { who: 'ayun', name: '吹吹就好', el: null, to: 'ally', bang: 11, time: .9, lv: 1, fx: 'heal',
    desc: '给一个人回三成五心力，绷降二十。', flavor: '她对谁都这么吹。包括摔了的手机。',
    do: (b, u, ts) => ts.forEach(t => { b.heal(t, .35, u); b.addBang(t, -20); }) },
  jiesan: { who: 'ayun', name: '借伞', el: null, to: 'ally', bang: 11, time: .8, lv: 3, fx: 'umbrella',
    desc: '把伞借给一个人，完全挡下一次攻击。', flavor: '「记得还。」她说。一千年来没人还过。',
    do: (b, u, ts) => ts.forEach(t => b.addStatus(t, 'san', 9)) },
  luoyu: { who: 'ayun', name: '小雨', el: null, to: 'party', bang: 18, time: 1.1, lv: 5, fx: 'rain',
    desc: '下一阵小雨，全队回两成二心力，洗掉困和烦。', flavor: '只下在这一小块。旁边是晴的。',
    do: (b, u, ts) => ts.forEach(t => { b.heal(t, .22, u); b.cleanse(t); }) },
  chuisan: { who: 'ayun', name: '吹散', el: 'feng', to: 'enemies', power: .75, bang: 25, time: 1, lv: 4, fx: 'gale',
    desc: '一阵横风，全体受伤，强化统统吹掉。', flavor: '「我没用力。」',
    do: (b, u, ts) => ts.forEach(t => b.dispel(t)) },
  kuaile: { who: 'ayun', name: '快了快了', el: null, to: 'party', bang: 8, xian: 2, time: 1, lv: 7, fx: 'hurry',
    desc: '队友马上再动一次——可是每人涨绷二十。', flavor: '她说了一千二百年。每次都是真心的。',
    do: (b, u, ts) => ts.forEach(t => { if (t !== u) { b.pull(t); b.addBang(t, 20); } }) },
  yujuxue: { who: 'ayun', name: '玉局峰的雪', el: 'xue', to: 'enemies', power: 1.05, bang: 27, time: 1.1, lv: 9, plot: 'ch3', fx: 'snowfall',
    desc: '全体雪属性伤害，把每个都往后推一小步。', flavor: '山上的，新鲜的，早上刚下的。',
    do: (b, u, ts) => ts.forEach(t => b.delay(t, .2)) },
  fengyan: { who: 'ayun', name: '风眼', el: null, to: 'party', bang: 0, xian: 2, time: .9, lv: 11, plot: 'ch4', fx: 'eye',
    desc: '两回合内，全队出招不涨绷，伤害减三成。', flavor: '风最大的地方，中间是不刮风的。',
    do: (b, u, ts) => ts.forEach(t => { b.addStatus(t, 'fengyan', 2); b.addStatus(t, 'hu', 2); }) },
  chuihai: { who: 'ayun', name: '吹海', el: 'feng', to: 'enemies', power: 2.6, bang: 30, xian: 3, time: 1.3, lv: 13, knot: 1, fx: 'seasplit',
    desc: '风属性，全体巨大伤害，多打掉一个结，全体往后推。', flavor: '她吹这个，已经很熟了。',
    do: (b, u, ts) => ts.forEach(t => b.delay(t, .3)) },
};

// ───────── 合击：在其中任一人的回合发动，另外的人得醒着、站着 ─────────
export const COMBOS = {
  luxian: { name: '最优路线', who: ['zhouyi', 'xiaoman'], els: ['yue', 'hua'], to: 'enemy', power: 1.5, hits: 2, bang: 10, xian: 2, time: 1.1, lv: 3, fx: 'route', delay: .5,
    desc: '周逸指路，小满踩油门。月、花两段，打完它往后退半轮（头目少些）。', flavor: '「前方直行！」「前方是河！」' },
  liangbu: { name: '晾布', who: ['xiaoman', 'ayun'], els: ['hua', 'feng'], to: 'enemies', power: .85, hits: 2, bang: 10, xian: 2, time: 1.1, lv: 4, fx: 'cloth', stain: 1,
    desc: '一整排湿布迎风抖开。花、风两段打全体，每个浸一次。', flavor: '在周城，这叫天气好。' },
  haidiyue: { name: '海底月', who: ['zhouyi', 'ayun'], els: ['yue', 'feng'], to: 'enemy', power: 1.35, hits: 2, bang: 10, xian: 2, time: 1.1, lv: 4, fx: 'seamoon', drain: .3,
    desc: '风分开水，月亮在下面。月、风两段，伤害的三成化成全队心力。', flavor: '「看得清吗？」「看得清。」' },
  fenghuaxueyue: { name: '风花雪月', who: ['zhouyi', 'xiaoman', 'ayun'], els: ['feng', 'hua', 'xue', 'yue'], to: 'enemies', power: .95, hits: 4, bang: 0, xian: 5, time: 1.2, lv: 8, fx: 'fhxy', relax: 35,
    desc: '五格闲全用掉。四种属性轮番落到全体头上，全队绷各降三十五。', flavor: '下关风，上关花，苍山雪，洱海月。门票零元。' },
};

/** 某人当前会的招（lv 到了或剧情给过） */
export const skillsOf = (id, lv, extra = []) =>
  Object.entries(SKILLS).filter(([k, s]) => s.who === id && (s.lv <= lv || extra.includes(k))).map(([k]) => k);
/** 某级新学会的招 */
export const learnAt = (id, lv) => Object.entries(SKILLS).filter(([, s]) => s.who === id && s.lv === lv).map(([k]) => k);

// 状态表：图标字、名字、说明、好坏
export const STATUS = {
  qi:      { ch: '齐', name: '口径一致', bad: true, desc: '下一次挨打必定算打中弱点。' },
  ran:     { ch: '浸', name: '浸染', bad: true, desc: '每浸一次，多受一成二伤害。' },
  kan:     { ch: '折', name: '砍价', bad: true, desc: '攻击打七五折。' },
  guo:     { ch: '锅', name: '背锅', bad: true, desc: '下一招打向自己人。' },
  kun:     { ch: '困', name: '困', bad: true, desc: '下回合睁不开眼。' },
  fan:     { ch: '烦', name: '烦', bad: true, desc: '每回合涨绷十。' },
  jing:    { ch: '嘘', name: '静音', bad: true, desc: '只能普攻、歇、吃东西。' },
  ding:    { ch: '定', name: '定', bad: true, desc: '被叫停了。一回合动不了。' },
  dian:    { ch: '点', name: '被点歌', bad: true, desc: '下回合得重复上一招，否则涨绷十八。' },
  huan:    { ch: '还', name: '还手', desc: '谁打他，他当场还一下。' },
  shoudao: { ch: '收', name: '收到', desc: '替大家挨打，减伤，挨一下还一下。' },
  san:     { ch: '伞', name: '伞', desc: '完全挡下一次攻击。' },
  hu:      { ch: '护', name: '护', desc: '受伤减三成。' },
  yidu:    { ch: '读', name: '已读不回', desc: '催不动。' },
  fengyan: { ch: '眼', name: '风眼', desc: '出招不涨绷。' },
  zhang:   { ch: '账', name: '记账', desc: '挨的打都记着呢。' },
  kuai:    { ch: '快', name: '脚快', desc: '耗时减半。' },
  jin:     { ch: '劲', name: '憋着劲', desc: '下一次攻击翻倍。' },
  zhuang:  { ch: '涨', name: '上头', desc: '攻击提高。' },
};
