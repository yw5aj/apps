// 纸怪。属性：hp/atk 是基准倍率（基准随等级走，见 core.js 的 enemyBase），knots 结数，el 属性。
// tip 是给玩家看的一句话机制；last 是散成纸灰时没说出口的话。
// moves.x: {name, kind, to, power, hits, cui, st, say, note}  kind: atk/heavy/all/cui/buff/charge/heal/ding/none
// plan(b,e) 返回招式 id（可同时改 e.mem）；其余 hook 见 core.js「钩子」一节。
const pick = (b, a) => a[Math.floor(b.rng() * a.length)];
const turn = e => (e.mem.t = (e.mem.t || 0) + 1);

import { EL } from './skills.js';
export const ENEMIES = {
  // ───────── 序章 ─────────
  weidu: { name: '未读99+', el: 'feng', hp: 2.6, atk: .85, spd: 88, knots: 3, tip: '憋足四下就全员弹窗。它「正在输入」时，打掉结就能打断。',
    last: ['其实只有一条是找你的。', '那条是：吃饭了吗。'],
    moves: {
      tan: { name: '弹窗', kind: 'atk', to: 'one', power: .8, cui: 5, say: ['叮！', '叮叮！'] },
      lian: { name: '连环弹窗', kind: 'atk', to: 'one', power: .36, hits: 3, cui: 7, say: ['叮叮叮叮叮！'] },
      shuru: { name: '正在输入……', kind: 'charge', to: 'none', say: ['对方正在输入……', '对方还在输入……'] },
      quanyuan: { name: '@所有人', kind: 'heavy', to: 'all', power: 1.9, cui: 14, say: ['@所有人 在群里回复「收到」！！'] },
    },
    plan: (b, e) => ['tan', 'lian', 'shuru', 'quanyuan'][(turn(e) - 1) % 4], onBreak: (b, e) => { e.mem.t = 0; } },

  // ───────── 第一章 风 ─────────
  zaima: { name: '在吗', el: 'feng', hp: .95, atk: .95, spd: 96, knots: 2, tip: '不说什么事。第三回合才说，说出来就很重。打松它，它就得重新「在吗」。',
    last: ['其实没什么事。', '你在，就好。'],
    moves: {
      zaima1: { name: '在吗', kind: 'cui', to: 'one', cui: 6, say: ['在吗'] },
      zaima2: { name: '在吗？？', kind: 'cui', to: 'one', cui: 10, say: ['在吗？？', '看到回一下'] },
      shuoshi: { name: '是这样的……', kind: 'heavy', to: 'one', power: 2.2, cui: 14, say: ['在的话，帮我看个东西，不急，今天就行'] },
    },
    plan: (b, e) => ['zaima1', 'zaima2', 'shuoshi'][(turn(e) - 1) % 3], onBreak: (b, e) => { e.mem.t = 0; } },
  jidan: { name: '急单', el: 'hua', hp: .8, atk: .9, spd: 92, knots: 2, tip: '倒计时归零就炸，全队遭殃，还没有掉落。先解决它，或者给它「排期」。',
    last: ['超时三十秒，其实也没人骂。', '那碗面是给自己点的。'],
    init: (b, e) => { e.mem.fuse = 3; },
    moves: {
      cui: { name: '还剩{fuse}', kind: 'cui', to: 'one', power: .4, cui: 6, say: ['要超时了要超时了', '骑手已接单！骑手已接单！'] },
      zha: { name: '超时！！', kind: 'heavy', to: 'all', power: 1.55, cui: 20, say: ['您的订单已超时！！！'], do: (b, e) => { b.blown = true; b.escape(e, '炸成了一地小票'); } },
    },
    plan: (b, e) => (--e.mem.fuse <= 0 ? 'zha' : 'cui'), replan: (b, e) => (e.mem.fuse <= 0 ? 'zha' : 'cui'),
    onBreak: (b, e) => { e.mem.fuse += 2; }, badge: e => '⏳' + Math.max(0, e.mem.fuse) },
  dianbo: { name: '点歌客', el: 'hua', hp: 1, atk: .85, spd: 90, knots: 3, tip: '点到谁，谁下回合得原样再来一遍，否则涨绷。再来一遍，它自己乐松。',
    last: ['我想听的那首，歌单上没有。', '我点的都是别人爱听的。'],
    moves: {
      dian: { name: '再来一遍！', kind: 'cui', to: 'one', power: .45, st: ['dian', 2], say: ['就刚才那个！再来一遍！', '老规矩，那三首！'] },
      qihong: { name: '起哄', kind: 'atk', to: 'one', power: 1.05, say: ['哦——哦——哦——！'] },
    },
    plan: (b, e) => (turn(e) % 2 ? 'dian' : 'qihong') },
  xunhuan: { name: '单曲循环', el: 'feng', hp: 1.1, atk: .85, spd: 98, knots: 3, tip: '每转完一圈就更响一截。打松它，唱针归零。',
    last: ['我只是怕下一首不好听。', '第一遍的时候，是真的喜欢。'],
    moves: {
      a: { name: '主歌', kind: 'atk', to: 'one', power: .85, say: ['♪ 啦——'] },
      b: { name: '副歌', kind: 'all', to: 'all', power: .5, say: ['♪ 啦啦啦——啦——'], do: (b, e) => b.rage(e, .18) },
    },
    plan: (b, e) => (turn(e) % 2 ? 'a' : 'b'), onBreak: (b, e) => { e.mem.t = 0; e.mem.rage = 0; b.clearStatus(e, 'zhuang'); } },
  duiqi: { name: '对齐', el: 'yue', hp: 1.05, atk: .9, spd: 84, knots: 3, tip: '每回合把大家的血量拉平。要么一起打，要么先打它。',
    last: ['我也不知道要对齐什么。', '大家不一样高，挺好的。'],
    moves: {
      la: { name: '拉齐一下', kind: 'heal', to: 'one', power: .7, say: ['我们拉齐一下颗粒度', '同步，同步一下'], do: (b, e) => { b.emit({ t: 'word', u: e.uid, text: '拉齐了' }); b.levelHp(e); } },
      zi: { name: '跟自己对齐', kind: 'atk', to: 'one', power: 1.15, say: ['那我……跟自己对齐一下'] },
    },
    plan: (b, e) => (b.allies(e).length > 1 ? 'la' : 'zi') },
  fupan: { name: '复盘', el: 'xue', hp: 1.15, atk: 1, spd: 86, knots: 3, tip: '你上回合怎么打它，它就怎么打回来。轻轻打，或者干脆别理它。',
    last: ['要是当时那样就好了。', '其实当时已经很好了。'],
    moves: {
      fu: { name: '复盘「{fu}」', kind: 'atk', to: 'one', power: 1, say: ['我们来复盘一下刚才那一下', '这个动作，沉淀一下'] },
      kong: { name: '没东西可复盘', kind: 'none', to: 'none', say: ['……上周没有数据'], do: (b, e) => b.knock(e, 1) },
    },
    plan: (b, e) => { const h = e.mem.hitBy; e.mem.hitBy = null; e.mem.replay = h; return h ? 'fu' : 'kong'; },
    // 挨打后立刻更新意图，让玩家看见「会被怎么还回来」
    onHit: (b, e, i) => { const p = Math.min(2.3, Math.max(.55, i.power * .95)); if (!e.mem.hitBy || p >= e.mem.hitBy.power) e.mem.hitBy = { name: i.name, power: p, by: i.src.uid }; b.refreshIntent(e); },
    replan: (b, e) => { if (e.mem.hitBy) { e.mem.replay = e.mem.hitBy; e.mem.hitBy = null; } return e.mem.replay ? 'fu' : 'kong'; },
    tune: (e, mv) => (mv.id === 'fu' && e.mem.replay ? { power: e.mem.replay.power, target: e.mem.replay.by } : null) },
  xunhuanbofang: { name: '循环播放', boss: true, el: 'feng', hp: 9.2, atk: .98, spd: 104, knots: 5, tip: '三拍一循环。第三拍是空拍——它换气的时候，打它最疼。有人喊「安可」，它就越唱越来劲。',
    last: ['下一首……是什么来着？'],
    lines: { start: '♪ 欢迎收听。本店只有三首歌。', p1: '怎么不鼓掌？我倒着唱一遍！', p2: '安可！有人喊安可了！——是你俩喊的吧？', p3: '卡、卡、卡、卡带了——这句好，这句大家爱听——' },
    moves: {
      m1: { name: '①主歌', kind: 'atk', to: 'one', power: 1.15, cui: 5, say: ['♪ 大理的风——吹啊吹——'] },
      m2: { name: '②副歌', kind: 'all', to: 'all', power: .8, cui: 6, say: ['♪ 吹到人民路——啊——路——'] },
      m3: { name: '③空拍', kind: 'charge', to: 'none', say: ['♪ ……（换气）……'], do: (b, e) => b.heal(e, .015, e) },
      ka: { name: '卡带', kind: 'atk', to: 'rand', power: .55, hits: 3, cui: 8, say: ['♪ 吹啊吹啊吹啊吹啊吹——'], do: (b, e) => b.rage(e, .1) },
    },
    plan: (b, e) => {
      const i = turn(e) - 1;
      if (e.phase >= 3) return ['ka', 'ka', 'm3'][i % 3];
      return (e.phase === 1 ? ['m2', 'm1', 'm3'] : ['m1', 'm2', 'm3'])[i % 3];
    },
    phases: [.7, .46, .22], onPhase: (b, e, p) => {
      e.mem.t = 0; e.mem.rage = 0; if (p === 1) b.haste(e, .12);
      if (p === 2) { const l = [0, 1].map(() => { const f = b.spawn('dianbo', {}); f.maxHp = f.hp = Math.round(f.hp * .38); f.knots = f.maxKnots = 2; return f; }); b.seat([l[0], e, l[1]]); } // 安可：两个点歌客冲上台
      if (p === 3) b.allies(e).forEach(o => o !== e && b.escape(o, '散场了', false));
    },
    // 有人捧场就越唱越响；捧场的都没了，当场冷场
    onRound: (b, e) => { if (e.phase === 2 && b.allies(e).length > 1 && !e.loose) { b.rage(e, .06); b.emit({ t: 'word', u: e.uid, text: '安可！安可！' }); } },
    onAllyGone: (b, e) => { if (e.phase === 2 && b.allies(e).length === 1 && !e.loose && !b.over) { b.say(e, '……怎么没人喊了？'); b.knock(e, 99); } },
    open: e => e.intent?.id === 'm3', openDesc: '空拍！受伤加六成，掉结加倍', // 空拍破绽
    onBreak: (b, e) => { e.mem.t = 0; e.mem.rage = 0; b.clearStatus(e, 'zhuang'); b.say(e, '♪ 吱——跳针了——'); } },

  // ───────── 第二章 花 ─────────
  tongkuan: { name: '同款', el: 'yue', hp: .8, atk: .82, spd: 94, knots: 3, tip: '打一个，别的全学会了：同一种属性打第二下就不疼。换着花样来。',
    last: ['链接发我。不，不用发了。', '我自己那件，其实更好看。'],
    moves: {
      zhuang: { name: '撞衫', kind: 'atk', to: 'one', power: .95, say: ['你也买了这个？！', '求链接！'] },
      pin: { name: '凑单', kind: 'atk', to: 'rand', power: .5, hits: 2, cui: 4, say: ['还差一件包邮！'] },
    },
    plan: b => (b.rng() < .6 ? 'zhuang' : 'pin'),
    resist: (b, e, el) => (e.mem.learned === el ? { mul: .4, why: '学会了' } : null),
    onHit: (b, e, i) => { if (i.el) { const l = b.allies(e).filter(o => o.id === 'tongkuan' && o.mem.learned !== i.el); l.forEach(o => { o.mem.learned = i.el; }); if (l.length) b.emit({ t: 'word', u: l[l.length - 1].uid, text: '都学会「' + EL[i.el].name + '」了' }); } },
    badge: (e, EL) => (e.mem.learned ? '防' + EL[e.mem.learned].name : '') },
  cuihuo: { name: '催货', el: 'hua', hp: 1, atk: .95, spd: 98, knots: 3, tip: '专门涨全队的绷，还催同伴快点动。谁绷得高，它打谁更疼。',
    last: ['我上面也有人催我。', '晚一天，真的会怎样吗？'],
    moves: {
      cui: { name: '发了吗发了吗', kind: 'cui', to: 'all', cui: 11, say: ['亲，发了吗发了吗发了吗', '三千条！三千条！'], do: (b, e) => b.allies(e).forEach(o => o !== e && b.delay(o, -.25)) },
      biao: { name: '加急', kind: 'atk', to: 'tense', power: .8, say: ['加急！加急！'], bangPow: .8 },
    },
    plan: (b, e) => (turn(e) % 2 ? 'cui' : 'biao') },
  zhekou: { name: '折扣', el: 'yue', hp: 1.45, atk: 1.35, spd: 80, knots: 3, tip: '越打越便宜：打一下降一折，它越弱，掉得越多。降到三折以下就清仓跑路。',
    last: ['原价……从来没卖出去过。', '我到底值多少？'],
    init: (b, e) => { e.mem.zhe = 10; },
    moves: {
      yuan: { name: '{zhe}折', kind: 'atk', to: 'one', power: 1.25, say: ['最后一天！最后一天！（第三百天）', '原价九九八！'] },
      pao: { name: '清仓跑路', kind: 'none', to: 'none', say: ['清仓！老板跑路了！'], do: (b, e) => b.escape(e, '卷着招牌跑了') },
    },
    plan: (b, e) => (e.mem.zhe <= 2 ? 'pao' : 'yuan'), replan: (b, e) => (e.mem.zhe <= 2 ? 'pao' : 'yuan'),
    onHit: (b, e) => { e.mem.zhe = Math.max(1, e.mem.zhe - 1); e.mem.loot = 1 + (10 - e.mem.zhe) * .35; b.refreshIntent(e); },
    tune: (e, mv) => (mv.id === 'yuan' ? { power: 1.25 * e.mem.zhe / 10 } : null), badge: e => (e.mem.zhe >= 10 ? '原价' : e.mem.zhe + '折') },
  baokuan: { name: '爆款', boss: true, el: 'hua', hp: 10, atk: .92, spd: 102, knots: 5, tip: '一千张一样的脸。真的那张，销量总是差一点。',
    last: ['我最早……是一块谁也没见过的蓝。'],
    lines: { start: '家人们！全网同款！三、二、一——上链接！', p1: '怎么才卖一件？给我铺满！！', p2: '还有人没穿上？所有人，都得一样！' },
    init: (b, e) => { e.mem.sold = '已售3000+'; },
    moves: {
      shang: { name: '上链接', kind: 'atk', to: 'one', power: 1.2, cui: 5, say: ['上链接！', '只有今天！'] },
      tonglan: { name: '同一种蓝', kind: 'all', to: 'all', power: .75, cui: 6, say: ['统一发货！不挑色！'] },
      renao: { name: '抢购', kind: 'atk', to: 'rand', power: .31, hits: 2, cui: 4, say: ['抢！', '抢到就是赚到！'] },
      pu: { name: '铺货', kind: 'buff', to: 'none', say: ['补货！！'], do: (b, e) => splitClones(b, e) },
    },
    plan: (b, e) => {
      if (e.mem.wantSplit) { e.mem.wantSplit = false; return 'pu'; }
      if (b.allies(e).length > 1) return 'renao';
      return turn(e) % 2 ? 'shang' : 'tonglan';
    },
    phases: [.72, .36], onPhase: (b, e) => { e.mem.wantSplit = e.loose; if (!e.loose) { b.scrambleTo(e, 'pu'); b.delay(e, -.9); } },
    // 有分身时：真身挨打更疼；分身没了会「断货」自己松掉
    dmgTaken: (b, e) => (b.allies(e).length > 1 ? 1.35 : 1),
    onAllyGone: (b, e) => { if (b.allies(e).length === 1 && !e.loose) { b.say(e, '断、断货了？！'); b.knock(e, 99); } },
    onHit: (b, e) => { if (b.allies(e).length > 1 && !e.mem.found) { e.mem.found = true; b.say(e, '你、你怎么认出来的？'); } },
    badge: e => e.mem.sold },
  baokuan_fen: { name: '爆款', el: 'hua', hp: .62, atk: .92, spd: 96, knots: 1, clone: true, art: 'baokuan', tip: '一模一样。打错了，它会涨你的绷。', last: ['同款+1'],
    moves: { renao: { name: '抢购', kind: 'atk', to: 'rand', power: .31, hits: 2, cui: 4, say: ['抢！'] } },
    plan: () => 'renao', onHit: (b, e, i) => { if (!e.mem.fooled) { e.mem.fooled = 1; b.addBang(i.src, 8); b.say(e, pick(b, ['我也是真的！', '都一样，都一样！', '亲，认错了哦'])); } },
    badge: e => e.mem.sold },

  // ───────── 第三章 雪 ─────────
  daka: { name: '打卡', el: 'xue', hp: 1.1, atk: .95, spd: 92, knots: 3, tip: '轮到它之前打它两下，它就迟到，全勤没了。不然它越来越来劲。',
    last: ['我打了一千天。没人看过。', '断掉那天，天气很好。'],
    moves: {
      ka: { name: '打卡 {n}/2', kind: 'buff', to: 'one', power: 1, say: ['早安！第412天！', '六点整。自律给我自由。'],
        do: (b, e) => { b.rage(e, .2); b.addStatus(e, 'hu', 1); } },
      chi: { name: '迟到了', kind: 'none', to: 'none', say: ['六点零一？！我的全勤！！'], do: (b, e) => { e.mem.rage = 0; b.clearStatus(e, 'zhuang'); b.knock(e, 1); } },
    },
    plan: (b, e) => { e.mem.n = 0; return 'ka'; }, replan: (b, e) => ((e.mem.n || 0) >= 2 ? 'chi' : 'ka'),
    onHit: (b, e) => { e.mem.n = (e.mem.n || 0) + 1; b.refreshIntent(e); } },
  songchigan: { name: '松弛感', el: 'yue', hp: .95, atk: .9, spd: 86, knots: 2, tip: '它在假装不绷，打它只有四成伤。你真的「歇」一下，它当场破防。',
    last: ['拍了四十张才像没在摆。', '我背很酸。'],
    moves: {
      suiyi: { name: '随便拍拍', kind: 'cui', to: 'all', power: .35, cui: 7, say: ['随手拍的～没修～', '周末就该这样～你们呢？'] },
      kafei: { name: '举着咖啡', kind: 'atk', to: 'one', power: 1.05, say: ['（保持不动）（手在抖）'] },
    },
    plan: (b, e) => (turn(e) % 2 ? 'kafei' : 'suiyi'), dmgTaken: (b, e) => (e.loose ? 1 : .4), softWhy: '装松', noKnot: true,
    onPartyRest: (b, e) => { if (!e.loose) { b.say(e, pick(b, ['你、你怎么真的在歇？！', '这个姿势你练了多久？', '不可能，你都没拍照！'])); b.knock(e, 99); } } },
  ribao: { name: '日报', el: 'hua', hp: 1.05, atk: .9, spd: 78, knots: 2, tip: '你们做了几件事，它就写几条、打几下。都歇着，它没得写。',
    last: ['今日完成：无。', '今日最好的事没写进去。'],
    moves: {
      xie: { name: '日报 ×{n}', kind: 'atk', to: 'rand', power: .4, cui: 2, say: ['今日完成：一、二、三……', '请按「抄送」键'] },
      wu: { name: '今日无事', kind: 'none', to: 'none', say: ['……今日无事？无事？？'], do: (b, e) => b.knock(e, 99) },
    },
    plan: (b, e) => { e.mem.n = 0; return 'wu'; }, replan: (b, e) => (e.mem.n > 0 ? 'xie' : 'wu'),
    onPartyAct: (b, e, a) => { if (!a.rest && !a.free) { e.mem.n = Math.min(6, (e.mem.n || 0) + 1); b.refreshIntent(e); } },
    tune: (e, mv) => (mv.id === 'xie' ? { hits: e.mem.n } : null) },
  tangpingkpi: { name: '躺平KPI', boss: true, el: 'xue', hp: 10.5, atk: 1, spd: 100, knots: 6, tip: '它歇是为了进度条。条满了放大招。你真的歇一口，它就忘了打卡。',
    last: ['……几点了？算了。不看了。'],
    lines: { start: '欢迎来到松弛感训练营。请先签到。', p1: '你们太紧绷了！第二阶段：强制放松！', p2: '我！很！松！弛！' },
    init: (b, e) => { e.mem.kpi = 20; e.gauge = { name: '松弛达标率', get: () => e.mem.kpi }; },
    moves: {
      mingxiang: { name: '冥想打卡', kind: 'heal', to: 'none', say: ['吸——（看表）呼——（记录）', '今日松弛：第三次。优秀。'], do: (b, e) => { b.heal(e, .025, e); b.kpi(e, e.phase ? 32 : 26); } },
      ribao: { name: '松弛感日报', kind: 'atk', to: 'one', power: 1.2, cui: 10, say: ['我都这么松弛了，你怎么还没有？'], do: (b, e) => b.kpi(e, 14) },
      biesong: { name: '集体拉伸', kind: 'all', to: 'all', power: .72, cui: 8, say: ['一起来！手举高！不许笑！'], do: (b, e) => b.kpi(e, 14) },
      riluo: { name: '日落复盘', kind: 'heavy', to: 'all', power: 2.1, cui: 22, say: ['日落了！！请每人用三个词总结今天的松弛！！'], do: (b, e) => b.kpi(e, -100) },
      buzhuang: { name: '不装了', kind: 'atk', to: 'rand', power: .68, hits: 3, cui: 4, say: ['我五点就醒了！！每天！！', '你们凭什么睡得着！！'] },
      gun: { name: '满地打滚', kind: 'all', to: 'all', power: .85, cui: 6, say: ['我不躺了！躺着也累！！'] },
    },
    plan: (b, e) => {
      if (e.phase >= 2) return turn(e) % 2 ? 'buzhuang' : 'gun';
      if (e.mem.kpi >= 100) return 'riluo';
      return ['mingxiang', 'ribao', 'mingxiang', 'biesong'][(turn(e) - 1) % 4];
    },
    replan: (b, e) => (e.intent?.id === 'riluo' && e.mem.kpi < 100 ? 'ribao' : e.intent?.id),
    phases: [.62, .3], onPhase: (b, e, p) => { if (p === 2) { e.mem.kpi = 0; e.gauge = null; } },
    dmgTaken: (b, e) => (e.phase >= 2 ? 1.25 : 1),
    onPartyRest: (b, e) => { if (e.phase < 2) { b.kpi(e, -18); b.once(e, 'seeRest', () => b.say(e, '……他歇着的时候，怎么没有看表？')); b.refreshIntent(e); } },
    onBreak: (b, e) => { if (e.phase < 2) b.kpi(e, -40); } },

  // ───────── 第四章 月 ─────────
  jingyin: { name: '静音', el: 'yue', hp: 1.05, atk: 1, spd: 100, knots: 3, tip: '动静大（涨绷十八以上的招、合击）会被它「嘘」一下。轻手轻脚就没事。',
    last: ['我有一句话，憋了很久。', '啊——。（很小声）'],
    moves: {
      xu: { name: '嘘——', kind: 'atk', to: 'one', power: .85, st: ['jing', 1], say: ['嘘——'] },
      tie: { name: '贴封条', kind: 'atk', to: 'one', power: 1.15, say: ['（指了指墙上的牌子）'] },
    },
    plan: (b, e) => (turn(e) % 2 ? 'tie' : 'xu'),
    onPartyAct: (b, e, a) => { if (a.loud && !e.loose && !b.over) { b.say(e, '嘘！！'); b.counter(e, a.src, .7, ['jing', 1]); } } },
  haoping: { name: '好评', el: 'hua', hp: .95, atk: .85, spd: 94, knots: 3, tip: '给同伴一颗颗发星星，攒到四颗就集体刷屏。打它一下掉一颗。',
    last: ['亲，其实一般。', '第一次有人问我：你觉得呢？'],
    init: (b, e) => { e.mem.star = 1; },
    moves: {
      xing: { name: '五星好评', kind: 'buff', to: 'one', power: .7, say: ['亲，五星好评哦～', '服务很好下次还来～'], do: (b, e) => { e.mem.star++; b.allies(e).forEach(o => { b.heal(o, .06, e); if (o !== e) b.rage(o, .08); }); } },
      shua: { name: '刷屏', kind: 'heavy', to: 'all', power: 1.4, cui: 12, say: ['★★★★★★★★★★★★'], do: (b, e) => { e.mem.star = 0; } },
    },
    plan: (b, e) => (e.mem.star >= 4 ? 'shua' : 'xing'), replan: (b, e) => (e.mem.star >= 4 ? 'shua' : 'xing'),
    onHit: (b, e) => { e.mem.star = Math.max(0, e.mem.star - 1); b.refreshIntent(e); }, badge: e => '★'.repeat(e.mem.star) || '☆' },
  manyidu: { name: '满意度', el: 'yue', hp: 1.05, atk: 1, spd: 88, knots: 2, tip: '98.6%，打它只有一半伤。要全队每人都给它一个差评，它才崩。',
    last: ['剩下那1.4%，都是谁啊。', '那个人后来，还好吗？'],
    init: (b, e) => { e.mem.bad = {}; },
    moves: {
      diaoyan: { name: '满意度调研', kind: 'atk', to: 'one', power: 1.1, cui: 8, say: ['请问您满意吗？请选「非常满意」或「满意」'] },
      huifang: { name: '电话回访', kind: 'all', to: 'all', power: .6, cui: 5, say: ['您好，占用您三十秒～', '您好，刚才那通断了～'] },
    },
    plan: (b, e) => (turn(e) % 2 ? 'diaoyan' : 'huifang'), dmgTaken: (b, e) => (e.loose ? 1 : .55), softWhy: '98.6%',
    onHit: (b, e, i) => { if (e.loose || i.src.side !== 'p') return; if (!e.mem.bad[i.src.uid]) { e.mem.bad[i.src.uid] = 1; b.emit({ t: 'word', u: e.uid, text: '差评 ' + Object.keys(e.mem.bad).length + '/' + b.foes(e).filter(p => !p.collapsed).length }); }
      if (b.foes(e).filter(p => !p.collapsed).every(p => e.mem.bad[p.uid])) { e.mem.bad = {}; b.say(e, '差、差评？？三个？？'); b.knock(e, 99); } },
    badge: e => '差评' + Object.keys(e.mem.bad).length },
  cui: { name: '催', el: 'feng', hp: 1.05, atk: .95, spd: 92, knots: 3, tip: '大家一起攒出来的。每回合都比上回合更快。别拖。',
    last: ['我也不知道在赶什么。', '到了，然后呢？'],
    moves: {
      zai: { name: '好了吗', kind: 'cui', to: 'one', power: .75, cui: 12, say: ['好了吗', '进度怎么样了', '今晚能给吗'], do: (b, e) => b.haste(e, .13) },
      jin: { name: '尽快', kind: 'cui', to: 'all', power: .4, cui: 8, say: ['尽快。', '越快越好。', '最好昨天。'], do: (b, e) => b.haste(e, .13) },
    },
    plan: (b, e) => (turn(e) % 3 ? 'zai' : 'jin') },
  luoquan: { name: '罗荃', boss: true, el: 'yue', hp: 12, atk: 1.02, spd: 104, knots: 6, tip: '他会「定」住人。可是已经在歇的人，没什么可定的。',
    last: ['……那我呢。谁来叫停我？'],
    lines: { start: '别紧张。我是来帮你们停下来的。', p1: '她吹了一千二百年。你们谁，心疼过她？', p2: '她醒过来会恨我。恨我，也比再吹三个月好。' },
    moves: {
      liaoyu: { name: '高效疗愈', kind: 'atk', to: 'one', power: 1.25, cui: 6, say: ['放松。疼是正常的。', '深呼吸。这一步大家都会抗拒。'] },
      ding: { name: '定', kind: 'ding', to: 'tense', power: .5, say: ['您太累了。我替您停。'] , do: (b, e, ts) => ts.forEach(t => b.freeze(e, t)) },
      wufeng: { name: '无风', kind: 'all', to: 'all', power: .85, cui: 5, say: ['三百六十五天，水面如镜。多好拍。'] },
      dingfeng: { name: '定风', kind: 'buff', to: 'all', power: .55, say: ['风停了，她就能歇了。我说错了吗？'], do: (b, e) => b.setField('dingfeng', 3) },
      doutingxia: { name: '都停下', kind: 'heavy', to: 'all', power: 1.55, cui: 12, say: ['停下。停下。都给我——停下！'] },
      xin: { name: '重新评估', kind: 'charge', to: 'none', say: ['稍等。我更新一下方案。（他的手串在抖）'] },
    },
    plan: (b, e) => {
      const i = turn(e) - 1;
      if (e.phase >= 2) return ['ding', 'xin', 'doutingxia', 'liaoyu'][i % 4];
      if (e.phase === 1) return ['dingfeng', 'ding', 'liaoyu', 'wufeng'][i % 4];
      return ['liaoyu', 'ding', 'wufeng'][i % 3];
    },
    phases: [.66, .32], onPhase: (b, e) => { e.mem.t = 0; }, onBreak: (b) => b.setField(null) },

  // ───────── 终章 ─────────
  zaishidianjin: { name: '再使点劲', boss: true, haste: 1.3, el: 'feng', hp: 12, atk: .82, spd: 98, knots: 9, tip: '她闭着眼睛。你使劲，她也使劲。',
    last: ['……（她喘了一口气。）'],
    lines: { start: '快了，快了。再使点劲。', p1: '再一下。', p2: '快了……快……了……' },
    init: (b, e) => { e.mem.jin = 100; e.mem.streak = 0; e.mem.hint = 0; e.gauge = { name: '劲', get: () => e.mem.jin }; },
    moves: {
      chui: { name: '再吹一口', kind: 'atk', to: 'one', power: 1.05, cui: 5, say: ['再使点劲。', '就差一点。', '再一下。'] },
      julang: { name: '推浪', kind: 'all', to: 'all', power: .7, cui: 6, say: ['快了——', '再一下——'] },
      yao: { name: '咬着牙', kind: 'buff', to: 'none', say: ['……（她的手在抖）'], do: (b, e) => b.jin(e, 6) },
    },
    plan: (b, e) => ['chui', 'julang', 'yao'][(turn(e) - 1) % 3],
    tune: (e, mv) => (mv.power ? { power: mv.power * (.45 + .6 * e.mem.jin / 100) } : null),
    unbeatable: true, noKnot: true, // 打不倒，也打不松
    onHit: (b, e, i) => { b.jin(e, 7); e.mem.streak = 0; b.once(e, 'hit' + Math.min(3, (e.mem.hits = (e.mem.hits || 0) + 1)), () => b.say(e, ['再使点劲。', '对，再使点劲。', '就差一点。'][e.mem.hits - 1] || '再一下。')); },
    onPartyRest: (b, e) => {
      const s = ++e.mem.streak; b.jin(e, -(3 + Math.min(4.5, s * .8) + (b.restGrade || 0) * .8) * (b.round >= 14 ? 2 : 1)); // 跟她一口气喘上了，松得快些；拖太久就放水，不卡人
      const l = { 2: '……再一下。', 4: '（喘）……就差一点。', 7: '……呼……呼……', 10: '……快……' }[s];
      if (l) b.once(e, 'rest' + s, () => b.say(e, l));
    },
    onPartyAct: (b, e, a) => { if (!a.rest && !a.free && !a.hit) e.mem.streak = Math.max(0, e.mem.streak - 1); },
    // 渐进提示：越久越直白
    onRound: (b, e, r) => {
      const h = [[2, 'xiaoman', '……咱们一使劲，她也使劲。'], [4, 'zhouyi', '（喘）等等。……我喘一口。'], [6, 'xiaoman', '你一坐下，她手就慢了。……你再坐一下试试？'], [8, 'xiaoman', '阿奶坐那儿半天了。……咱也坐。都坐。']];
      h.forEach(([n, who, t], i) => { if (r >= n && e.mem.hint <= i && e.mem.jin > 45) { e.mem.hint = i + 1; b.say(who, t); if (i >= 2) b.emit({ t: 'hint', key: 'rest' }); } });
    } },
};

/** 爆款分身：一个真身三张假的，销量不一样 */
function splitClones(b, e) {
  const n = b.partySize >= 3 ? 3 : 2; const late = e.phase >= 2;
  b.allies(e).forEach(o => o !== e && b.escape(o, '', true));
  const fake = late ? '已售3000+' : '已售3000+'; e.mem.sold = late ? '已售3000' : '已售2999'; e.mem.found = false;
  for (let i = 0; i < n; i++) b.spawn('baokuan_fen', { sold: fake, after: Math.floor(b.rng() * (n + 1)) });
  b.shuffleSeats(e);
  b.say(e, late ? '来，再认一次？' : '猜猜，哪个是我？');
}
