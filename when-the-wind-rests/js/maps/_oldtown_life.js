// 古城里的活物：摊子和摊主、路人、猫、支线、闲话，以及"什么时候播哪段"。布景见 oldtown.js
import { S, setFlag } from '../state.js'
import * as T from './_town_parts.js'
import { live } from './_town_parts.js'
import { barker, skits, stroller, pickup, pickRules, pinwheels, G } from './_ch3.js'
import { stallRule } from './_stall.js'
import { lump, G as P3 } from './_lake.js'

const f = () => S.flags, has = id => S.party.some(p => p.id === id)
// 贴地小物：名字 [x, z]
export const SPOT = { dapeng: [19.7, -1.7], dajie: [-2.2, -.2], akun: [3.7, -1.4], market: [-27.2, -2] }

/** 风火轮什么时候停在南门 */
export const trikeHere = () => f().c1_print && !(f().c3_tanpai && !f().c4_letter4)

export function populate(ctx, { m, night, put, Y }) {
  const { kit, eng } = ctx, F = f(), P = kit.place, day = !night, still = m.startsWith('nowind'), dawn = m === 'dawn' || m === 'leave'
  if (S.ch >= 1 && !F.pocket) { setFlag('pocket', 1); S.money += 120 }   // 他兜里总归有点钱
  const who = []                                                   // 会说闲话的路人
  const npc = (id, char, x, z, face, o = {}) => ctx.npc({ id, char, x, z, face, talk: false, ...o })
  const extra = (char, x, z, face, o = {}) => { const a = npc('x_' + char + '_' + who.length, char, x, z, face, { opts: { palette: who.length % 4 }, ...o }); who.push(a); return a }
  const walker = (char, pts, o = {}) => { const a = stroller(ctx, { id: 'w_' + char + '_' + who.length, char, opts: { palette: (who.length + 1) % 4 }, r: .2, ...o }, pts, { pause: o.pause ?? 2.2, speed: o.speed ?? 1.2 }); who.push(a); return a }
  const look = (id, x, z, r = 1.3, o = {}) => ctx.interact({ id, x, z, r, label: '看看', ...o })

  // ───── 南门广场 ─────
  put(kit.rushanStall({}), ...SPOT.dapeng, .12); put(T.fridge(), 17.9, -2.2, .1); put(T.lowTable({ bowls: 2 }), 20.15, .85); put(kit.strawStool({}), 19.45, 1.1); T.live.stool = null; if (S.ch === 4 && !F.c4_dapeng) { const o = T.live.stool = T.stool3(); ctx.add(o, 20.7, -1.12, 0, .92, { collide: false }) } else put(T.stool3(), 21, .55)
  if (m !== 'leave') { ctx.npc({ id: 'dapeng', char: 'dapeng', name: '大鹏', x: 21.25, z: -1.15, face: 's', talkR: 1.9 }); ctx.interact({ id: 'stall_dapeng', x: 19.6, z: -.7, r: 1.15, h: 1.3, label: '买点', name: '乳扇' }) }
  if (S.ch >= 2 && !night) look('side_junzi', 17.8, -1.5, 1, { name: '冰柜', turn: false })
  if (day) { ctx.npc({ id: 'npc_nanmen_dashu', char: 'villager4', name: '大叔', x: 28, z: -2.7, face: 'n', idle: 'think' }) }
  if (m === 'noon' && S.ch <= 1) { ctx.npc({ id: 'npc_xiezhen_1', char: 'tourist4', name: '摄影师', x: 29.6, z: 3.6, face: 'e', idle: 'phone' }); npc('bride', 'tourist1', 31.4, 3, 'w', { opts: { palette: 1 } }); npc('groom', 'tourist2', 32.1, 3.5, 'w', { opts: { palette: 3 } }); put(kit.photoProps({}), 30.4, 5, -.8, 0, .8) }
  if (F.c1_print && !night && m !== 'leave') { ctx.npc({ id: 'side_postcard_girl', char: 'tourist3', name: '姑娘', x: 18.05, z: -3.35, face: 'w', idle: F.side_pg_a ? 'eat' : 'lean', talkR: 1.2, solid: false }) }
  look('look_youtong', 17.4, -2.9, 1, { name: '邮筒' }); look('look_haibao', 32, 2.9, 1.3, { name: '海报' })
  if (trikeHere() || m === 'leave') { const t = kit.fenghuolun({ seed: 2, mended: m === 'leave' }); t.traverse(q => { if (q.userData.lights) q.userData.lights = q.userData.lights.slice(0, 1).map(l => ({ ...l, intensity: .5 })) }); ctx.add(t, 30, -1.5, -1.05); ctx.interact({ id: 'trike', x: 29.4, z: -.7, r: 1.5, h: 1.4, label: '上车', name: '风火轮' }) }
  if (m !== 'leave' && !night) { put(kit.milkTeaStall({}), 32.6, 1, -1.15); npc('milk', 'villager1', 33.4, .4, -1.1, { opts: { palette: 1 } }); put(kit.stoneTable({}), 28.2, 6.6); for (const a of [0, 1.57, 3.14, 4.71]) put(kit.stoneStool({ s: .9 }), 28.2 + Math.sin(a) * 1.05, 6.6 + Math.cos(a) * 1.05); npc('chess1', 'villager4', 27.15, 6.6, 'e', { idle: 'sit', solid: false, opts: { palette: 1 } }); npc('chess2', 'villager3', 29.25, 6.6, 'w', { idle: 'sit', solid: false }) }
  put(kit.basket({ fill: 'plum' }), 24.2, 7.6); put(kit.basket({ fill: 'rice' }), 23.5, 7.9); put(T.flowerCart(), 22.6, 6.7, .5)
  put(kit.bench({ style: 'stone' }), 31.9, -3.9, 0); if (day) ctx.bench({ id: 'nanmen', x: 31.9, z: -3.75, face: 's', view: { pull: .75, x: 27, z: .5, tod: still ? undefined : 'golden' } })
  ctx.npc({ id: 'cat_fapiao', char: 'cat', opts: { color: 'orangewhite' }, x: 28.7, z: -3.9, face: 's', idle: 'sit', r: .18 })

  // ───── 人民路上段：杂货、饵块 ─────
  put(T.erkuaiStall(), ...SPOT.dajie, .3);   /* 在慢递铺出来去找阿坤的路上：ch1_walk 要用 */
   if (m !== 'leave') { ctx.npc({ id: 'npc_dajie', char: 'villager2', name: '烤饵块的大姐', x: -3.2, z: -.8, face: .5, talkR: 1.5 }); ctx.interact({ id: 'stall_dajie', x: -1.8, z: .65, r: 1.05, h: 1.2, label: '买点', name: '饵块' }) }
  put(kit.standSign({ text: '来都来了', sub: '进来坐坐|　' }), 11, -1.25, .12); ctx.interact({ id: 'stall_zahuo', x: 13.2, z: -.75, r: 1.1, h: 1.3, label: '买点', name: '来都来了杂货' })
  if (F.c3_done) { // 店门口的衣架：秋裤（红的、深红的）、草帽、拖鞋
    const L = (x, c) => [[P3.box(.2, .1, .035), c, { p: [x, 1.18, 0] }], [P3.box(.085, .62, .03), c, { p: [x - .055, .84, 0], r: [0, 0, -.03] }], [P3.box(.085, .62, .03), c, { p: [x + .055, .84, 0], r: [0, 0, .03] }]]
    ctx.add(lump([[P3.cyl(.018, .018, 1.3, 6), '#7a5232', { p: [-.55, .65, 0] }], [P3.cyl(.018, .018, 1.3, 6), '#7a5232', { p: [.55, .65, 0] }], [P3.cyl(.016, .016, 1.2, 6), '#8a6240', { p: [0, 1.29, 0], r: [0, 0, 1.571] }], ...L(-.36, '#d8382f'), ...L(-.1, '#8e1f24'), [P3.cyl(.17, .17, .014, 18), '#e3c885', { p: [.24, 1.08, .03], r: [1.45, 0, 0] }], [P3.cyl(.075, .09, .08, 14), '#d9bb74', { p: [.24, 1.09, .06], r: [1.45, 0, 0] }], [P3.box(.07, .02, .19), '#3f7fae', { p: [.22, .72, .02], r: [1.4, 0, 0] }], [P3.box(.07, .02, .19), '#3f7fae', { p: [.31, .72, .02], r: [1.4, 0, 0] }]]), 13.15, -1.12, .05, 1, { collide: false })
  }
  if (F.c3_done && !F.qiuku) look('ch3_qiuku', 12, -.9, .9, { name: '秋裤' })
  ctx.npc({ id: 'cat_erkuai', char: 'cat', opts: { color: 'white' }, x: 13.15, z: .95, face: 'e', idle: 'sleep', r: .16 })

  // ───── 街心空场：阿坤 ─────
  put(kit.speaker({ h: .46 }), 5, -1.9, -.2); put(kit.speaker({ seed: 2 }), 2.35, -2.05, .2); put(kit.guitarCase({}), 4.7, -.35, .35); put(kit.micStand({}), 3.72, -.75)
  put(kit.standSign({ text: '点歌', sub: '三首 三十|只有三首', style: 'paper' }), 1.5, -1.5, .25); look('look_gedan', 1.6, -1, .9, { name: '歌单' })
  if (m !== 'leave') { const a = ctx.npc({ id: 'akun', char: 'akun', name: '阿坤', x: SPOT.akun[0], z: SPOT.akun[1], face: 's', talkR: 2.1, idle: night && !F.c1_song ? 'idle' : 'strum' }); a.home = SPOT.akun }
  ctx.npc({ id: 'cat_laolai', char: 'cat', opts: { color: 'orange' }, x: 5.55, z: -1.75, face: 's', idle: 'sleep', r: .16 })
  put(T.raincoats({ sold: !!F.c5_shore }), 6.15, -2.35, -.05); if (!night) ctx.npc({ id: 'side_yuyi', char: 'villager3', name: '雨衣老板', x: 6.7, z: -1.5, face: 's', idle: 'idle', opts: { palette: 1 } })
  if (!night) {
    put(T.trinketTable({ kind: 'comb' }), .55, -2.2, .08); put(T.trinketTable({ kind: 'fan', color: '#a8432a' }), 14.3, .2, -.2); npc('comb', 'villager1', .5, -2.75, 's', { idle: still ? 'cheer' : 'idle' }); who.push(npc('fan', 'villager2', 15.25, .1, 's', { opts: { palette: 1 } }))
  }
  ctx.bench({ id: 'renmin', x: 3.5, z: 5.5, y: -.04, face: 'n', open: true, view: { pull: 1, tod: night || still ? undefined : 'golden' } })

  // ───── 人民路中下段：茶馆、咖啡鲜花饼、客栈 ─────
  put(kit.parasolSet({ color2: '#24446f' }), -5.3, .5, .4); ctx.interact({ id: 'stall_tea', x: -3.8, z: .35, r: 1, h: 1.3, label: '买点', name: '三道茶' }); if (!dawn && !night) extra('tourist4', -4.55, .55, 'w', { idle: 'sit' })
  ctx.interact({ id: 'stall_hua', x: -12.4, z: -.75, r: 1.15, h: 1.3, label: '买点', name: '鲜花饼' }); if (!night) npc('hua', 'villager1', -14.6, -.85, 's', { opts: { palette: 2 }, idle: 'wave' })
  put(kit.cafeTableSet({}), -11, .1, .5); { const c = ctx.npc({ id: 'cat_jingli', char: 'cat', opts: { color: 'cow' }, x: -10.6, z: 1, face: 's', solid: false, r: .16 }); const beat = [[-10.6, 1], [-14.8, .3], [-18, .1], [-14.4, 1.2]]; let i = 1, t = 6; ctx.onUpdate(dt => { if (c.path || G().story.running || (t -= dt) > 0) return; const q = beat[i++ % 4]; t = 7; c.moveTo(...q, { direct: true, speed: .8 }) }) }
  if (F.c1_print && !night && m !== 'leave') ctx.npc({ id: 'side_kite', char: 'child2', name: '小孩', x: -7.5, z: 1.1, face: 's', idle: F.side_kite_c ? 'cheer' : 'idle' })
  if (F.c1_print && !night) ctx.npc({ id: 'side_review', char: 'villager3', name: '客栈老板', x: -17.7, z: -.75, face: 's', idle: 'phone' })
  put(T.wallPaper({ lines: ['寻猫启事', '花的　胆小', '爱吃鱼'], big: 40 }), -19.05, -1.37, 0, .35); look('side_wubai', -19, -.8, 1, { name: '寻猫启事' })
  if (!night) hen(ctx, -18.6, .4)
  put(kit.chair({}), -21, -1, .2); if (!night) npc('barber', 'villager4', -21, -.95, 's', { idle: 'sit', opts: { palette: 1 }, solid: false }); put(kit.banner({ text: '剃头', color: '#f3ecdc', fg: '#1c1a1a', y: 2.5, h: .95, w: .5, pole: true }), -21.7, -.7)
  // 纸风车小孩（没有风的那几天，站着等）
  if (still) { const c = extra('child1', -5.7, 1.7, 'e', { idle: 'guard' }); const w = pinwheels(ctx, [{ x: -5.42, y: Y(-5.7, 1.7) + .55, z: 1.86, h: .42, s: 1 }]); ctx.add(w, 0, 0, 0, 1, { y: 0 }); void c }
  ctx.add(pinwheels(ctx, [0, 1, 2, 3, 4].map(i => ({ x: 14.6 + i * .2, y: Y(15, -1), z: -1.25, h: .9 + (i % 2) * .22, s: .85 }))), 0, 0, 0, 1, { y: 0 })

  // ───── 菜市场 ─────
  const busy = m === 'dawn'
  // 嬢嬢的摊：周逸帮她挪完，菜当场就卖空（剧本 !call market_sold）
  if (busy && !F.c2_market) { const full = ctx.add(kit.marketStall({ kind: 'veg', w: 2.4 }), ...SPOT.market), bare = ctx.add(kit.marketStall({ kind: 'empty', w: 2.4 }), ...SPOT.market, 0, 1, { collide: false }); bare.visible = false; live.sold = () => { full.visible = false; bare.visible = true } } else put(kit.marketStall({ kind: busy && F.market_opt ? 'empty' : 'veg', w: 2.4 }), ...SPOT.market)
  put(kit.marketStall({ kind: 'mushroom', w: 2.2, seed: 3 }), -31.2, -4.4, .1)
  put(T.tofuStall(), -30.9, -.9, .25); if (!night) put(kit.tricycle({}), -24.4, -4.6, .5); put(kit.basket({ fill: 'plum' }), -28.4, -5.3); put(kit.basket({ fill: 'chili', flat: true }), -27.6, -5.5); put(kit.basket({ fill: 'veg' }), -25.8, -5.4); put(kit.basket({ fill: 'cheese', flat: true }), -29.2, -5.5)
  if (!night) { ctx.npc({ id: 'npc_niangniang', char: 'villager2', name: '卖菜嬢嬢', x: -27.1, z: -3, face: 's', talkR: 2.3, opts: { palette: 2 } }); ctx.npc({ id: 'npc_doufu', char: 'villager3', name: '卖豆腐的', x: -30.75, z: -1.75, face: 's', talkR: 2, opts: { palette: 2 } }); npc('jun', 'villager1', -31.2, -5.3, 's', { opts: { palette: 1 } }); ctx.interact({ id: 'stall_market', x: -26.2, z: -.95, r: 1.05, h: 1, label: '买点', name: '菜摊' }) }

  // ───── 背街、慢递铺门口 ─────
  put(kit.jiamaStall({}), 2.7, -14.9, 0); ctx.npc({ id: 'qizhen', char: 'villager4', name: '甲马摊主', x: 1.35, z: -14.6, face: 's', opts: { palette: 2 }, talk: false }); ctx.interact({ id: 'stall_jiama', x: 2.7, z: -14, r: 1.15, h: 1.2, label: '买点', name: '甲马纸墨' })
  look('look_shangmen', -5.2, -17, 1.1, { name: '告示' }); look('look_jing', -1.5, -15.6, 1.1, { name: '老井' })
  ctx.interact({ id: 'to_shop', x: -11.1, z: -18.5, r: 1.15, h: 1.5, label: '进去', name: '有信慢递' }); ctx.trigger({ id: 'to_shop', x: -11.1, z: -18.35, w: 1.5, d: .5 })
  ctx.add(T.foldWall(ctx), 9.2, -16, 0, 1, { y: Y(9.2, -15.4) }); put(kit.lantern({ p: [0, 2.7, 0] }), 7.5, -15.72)

  // ───── 来来往往的人 ─────
  if (m === 'noon' || m === 'dusk' || m === 'after') {
    walker('tourist1', [[24, 4], [14, 3.4], [2, 3.6], [10, 4.2]]); walker('tourist2', [[-13, 3], [-3, 3.4], [6, 2.9], [-6, 3.8]], { speed: 1.35 }); walker('tourist3', [[20, 5], [27, 5.4], [31, 1]]); walker('villager1', [[-20, 3.8], [-28, 2.5], [-14, 3.9]], { opts: { palette: 0 } })
    walker('child1', [[9, 4.2], [18.6, 3.2], [22, 5.6]], { speed: 2, pause: 1 }); walker('villager3', [[-23, -13.4], [-14, -13.2], [-3, -13.6]])
    extra('tourist2', 5.4, 1.4, 'n', { idle: 'listen', opts: { palette: 2 } }); extra('tourist4', .9, 1.5, 'n', { idle: 'phone', opts: { palette: 3 } })
  } else if (busy) {
    walker('villager1', [[-25, 1], [-29.5, .8], [-32, -2.6], [-29, -3.2]], { speed: 1 }); walker('villager2', [[-32, 3], [-26, 2.6], [-23.4, -6]]); walker('villager4', [[-28.6, 3.4], [-24.4, 3], [-19, 3.4]]); walker('tourist2', [[-18, 2.8], [-26, 3.6], [-31, 1.2]])
    extra('villager3', -28.4, -.7, 'n', { idle: 'point' }); extra('villager1', -31.3, .4, 'n', { idle: 'think', opts: { palette: 3 } }); extra('villager2', -32.2, -3.1, 'n', { idle: 'pickup', opts: { palette: 0 } }); walker('tourist1', [[10, 3.4], [24, 3], [18, 5]])
  } else if (still) {
    walker('tourist1', [[13, 3.2], [2, 3.6], [8, 4.2]], { speed: .85 }); walker('tourist3', [[-12, 3.4], [-3, 3.8], [-18, 3.2]], { speed: .85 }); extra('tourist2', 20, 3.6, 'w', { idle: 'phone' }); extra('tourist4', 24, 4.4, 'w', { idle: 'idle' })
  } else if (m === 'leave') { walker('villager1', [[20, 4.6], [6, 3.4]]); walker('villager4', [[31, 5], [22, 6]]) }
  // 夜里：听歌的人围成半圈，中间留出一条缝给镜头
  if (night) {
    const R = [['tourist1', -.9, 1.5], ['tourist2', .1, 2.5], ['villager1', 1, 3.1], ['tourist4', 5.6, 3.05], ['child1', 6.2, 1.9], ['tourist3', 6.75, .7], ['villager3', 7, 2.7], ['villager2', .3, 3.9], ['villager4', 4.5, 3.9]]
    for (const [c, x, z] of R) { const a = extra(c, x, z, Math.atan2(3.7 - x, -1.2 - z), { idle: c[0] === 't' ? 'listen' : 'idle' }); a.crowd = true ; a.char.ready?.then?.(() => { if (a.char.mesh) a.char.mesh.castShadow = false }) }   // 夜里影子看不见，省一遍
    npc('fan_girl', 'tourist3', -2, -.85, 'e', { idle: 'kneel', opts: { palette: 2 } })
    ctx.lamp({ x: 3.7, y: Y(3.7, 0) + 2.9, z: .3, color: '#ffbe78', intensity: 2, range: 8.5, halo: 0 })
    T.banners(ctx, [[-7.2, .1, '茶', '#24446f'], [-1.9, 1.9, '酒', '#c8402f'], [-.35, -2.2, '歌', '#24446f'], [1.4, -2.7, '风', '#5d7a52'], [5.9, -2.75, '花', '#c8402f'], [7.5, -1.7, '雪', '#24446f'], [8.7, 1.4, '月', '#a8762a'], [11, .3, '银', '#24446f']])
  }
  if (m === 'after' || m === 'leave') T.puddles(ctx, [[8, 3.4, 1.1], [-3, 2.2, .8], [22, 4, 1.3], [27, 1.8, .7], [-13, 3.2, 1]])
  // 冒热气的、冒烟的
  const steam = (x, z, y, o) => ctx.add(T.steam({ still, ...o }), x, z, 0, 1, { y: Y(x, z) + y })
  if (m !== 'leave') { steam(19.4, -1.5, 1.1, { smoke: true, n: 9 }); steam(14.2, .4, .95, { smoke: true, n: 6 }) } steam(-12.6, -1.5, 1.5, { n: 6 }); if (!night) steam(-31.2, -1.1, .9, { n: 7 }); steam(-17, -4, 6.2, { smoke: true, n: 9, rise: 3.4, size: .8 }); steam(16.4, -17.8, 4.4, { smoke: true, n: 9, rise: 3.4, size: .8 })

  // ───── 小秘密 ─────
  pickup(ctx, { id: 'ot1', x: -.6, z: -13.2, give: { item: 'xinzhi', n: 1 } }); pickup(ctx, { id: 'ot2', x: 12.1, z: -12.6, give: { money: 12 }, color: '#ffd76a' }); pickup(ctx, { id: 'ot3', x: -33.4, z: -3.2, give: { item: 'zhizi', n: 1 } }); pickup(ctx, { id: 'ot4', x: 33.3, z: 7.6, give: { money: 8 }, color: '#ffd76a' }); pickup(ctx, { id: 'ot5', x: 24.2, z: -9.6, give: { item: 'fengche', n: 1 } }); pickup(ctx, { id: 'ot6', x: -25.6, z: -14.6, give: { item: 'dianlan', n: 1 } })

  // ───── 触发 ─────
  const tr = (id, x, z, w, d) => ctx.trigger({ id, x, z, w, d })
  tr('renmin', -5.9, 2.2, 1.4, 7); tr('renmin', 9.6, 2.4, 1.6, 7); tr('street4', 4, 2, 7, 7); tr('market', -24.4, 0, 2.4, 11); tr('gate_out', 25, -9.4, 3.2, 1.6)

  // ───── 闲话 ─────
  const ch = S.ch, pool = busy ? 'bark_market' : ch >= 5 ? 'bark_oldtown_5' : ch === 4 ? 'bark_oldtown_4' : ch >= 2 ? 'bark_oldtown_2' : 'bark_oldtown_1'
  barker(ctx, pool, () => who, { every: night ? 9 : 5.5, range: 8.5 })
  skits(ctx, [
    { id: 'skit_shoes', x: 4, z: 3, r: 6, who: 'xiaoman', if: () => S.ch === 1 && f().c1_walk && has('xiaoman') }, { id: 'skit_erkuai', x: -2, z: 2, r: 3, who: 'xiaoman', if: () => S.ch === 1 && f().c1_walk && has('xiaoman') },
    { id: 'skit_nowind', x: -5, z: 2, r: 6, who: 'zhouyi', if: () => still && f().c4_street }, { id: 'skit_dapeng_road', x: 20, z: 1.5, r: 5, who: 'dapeng', if: () => f().c4_map && S.ch === 4 },
  ])
  cullFar(ctx)
  // 行李箱：第一次进城一路哐啷哐啷
  if (S.ch <= 1 && !F.c1_shop) suitcase(ctx)
}

/** 画面外的人不画也不算动作（街上二十来号人，省一半） */
export function cullFar(ctx, r = 13) {
  const { eng } = ctx; let t = 0
  ctx.onUpdate(dt => { if ((t -= dt) > 0) return; t = .2; const c = eng.cam.cur, R = r + eng.cam.pull * 9 + Math.max(0, c.dist - 17) * .6; for (const a of eng.npcs.values()) { const o = a.char?.inner; if (o) o.visible = Math.abs(a.x - c.x) < R && a.z - c.z < 9 && c.z - a.z < 24 } })
}
/** 小红：满地找吃的，没有年假 */
function hen(ctx, x, z) {
  const g = T.hen(); ctx.add(g, x, z); let tx = x, tz = z, t = 1, a = 0, peck = 0
  ctx.onUpdate((dt, T0) => {
    const dx = tx - g.position.x, dz = tz - g.position.z, d = Math.hypot(dx, dz), p = ctx.eng.player, sc = Math.hypot(p.x - g.position.x, p.z - g.position.z) < 1.1
    if (sc && d < .4) { tx = Math.max(-21, Math.min(-16.8, g.position.x + (g.position.x - p.x) * 2)); tz = Math.max(-.6, Math.min(3, g.position.z + (g.position.z - p.z) * 2)) }
    if (d > .06) { const s = Math.min(d, (sc ? 2.4 : .7) * dt); g.position.x += dx / d * s; g.position.z += dz / d * s; a = Math.atan2(dx, dz); g.position.y = ctx.heightAt(g.position.x, g.position.z) + Math.abs(Math.sin(T0 * 14)) * .03; g.children[0].rotation.x = Math.sin(T0 * 14) * .08 } else { peck += dt; g.children[0].rotation.x = Math.max(0, Math.sin(peck * 5)) * .7; if ((t -= dt) < 0) { t = 1.5 + Math.random() * 3; tx = -21 + Math.random() * 4; tz = -.4 + Math.random() * 3 } }
    g.rotation.y += Math.atan2(Math.sin(a - g.rotation.y), Math.cos(a - g.rotation.y)) * Math.min(1, dt * 8)
  })
}
/** 跟在主角身后的行李箱 */
function suitcase(ctx) {
  const g = ctx.kit.suitcase({}), p = ctx.eng.player; g.userData.colliders = null; ctx.add(g, p.x, p.z + .8, 0, 1, { collide: false }); g.rotation.order = 'YXZ'; let snd = 0
  ctx.onUpdate((dt, t) => {
    let dx = p.x - g.position.x, dz = p.z - g.position.z, d = Math.hypot(dx, dz); if (d > 5) { g.position.set(p.x - .5, 0, p.z + .5); d = .7 } const mv = Math.max(0, d - .62); g.position.x += dx / (d || 1) * mv; g.position.z += dz / (d || 1) * mv
    const v = mv / Math.max(dt, .001), go = v > .3; g.position.y = ctx.heightAt(g.position.x, g.position.z) + (go ? Math.abs(Math.sin(t * 31)) * .018 : 0); g.rotation.y = Math.atan2(dx, dz); const w = go ? .5 : 0; g.rotation.x += (w - g.rotation.x) * Math.min(1, dt * 10); g.rotation.z = go ? Math.sin(t * 23) * .03 : 0
    if (go && (snd -= dt) < 0) { snd = 1.45; try { G().audio.sfx('luggage', { vol: .5 }) } catch {} }
  })
}

// ══════════ 剧情派发 ══════════
/** npc_<id>_<章>：没有当前章的就用最近的前一章 */
const byCh = (id, chs) => [...chs].sort((a, b) => b - a).map((c, i, L) => ({ scene: `npc_${id}_${c}`, if: i < L.length - 1 ? `ch>=${c}` : '' }))
const G2 = (id, sp) => g => g.gotoMap(id, sp)
const openMap = g => { setTimeout(() => g.openMenu('map'), 80) }
export const rules = {
  enter: [
    { scene: 'ch1_nanmen', if: 'c1_ayun && !c1_nanmen' }, { scene: 'ch1_letter', if: 'c1_boss && !c1_song' }, { scene: 'ch4_down', if: 'c3_done && !c4_down' }, { scene: 'ch5_leave', if: 'c5_feast && !c5_leave' },
    { do: G2('maze_wind', 'start'), if: 'c1_kailu && !c1_boss', once: false },
  ],
  trigger: {
    to_shop: { do: G2('shop', 'default'), once: false },
    renmin: { scene: 'ch1_walk', if: 'c1_print && !c1_walk', ch: 1 },
    street4: { scene: 'ch4_street', if: 'c4_down && !c4_dapeng && !c4_street' },
    market: { scene: 'ch2_market', if: 'c2_morning && !c2_market' },
    gate_out: [
      { do: async g => { g.ui.toast('先把信送了再说'); await g.eng.player.moveTo(25, -5) }, if: 'c1_nanmen && !c1_shop || c4_down && !c4_dapeng', once: false },
      { do: openMap, once: false },
    ],
  },
  talk: {
    dapeng: [{ do: sitThen('ch4_dapeng'), if: 'c4_down && !c4_dapeng' }, ...byCh('dapeng', [1, 2, 4, 5])],
    akun: [{ scene: 'ch1_akun', if: 'c1_print && !c1_akun' }, ...byCh('akun', [1, 2, 4, 5])],
    npc_niangniang: 'npc_niangniang',
  },
  interact: {
    to_shop: G2('shop', 'default'),
    trike: [{ do: G2('erhai_road', 'default'), if: 'c2_market && !c2_ride' }, { do: g => g.ui.toast('先去菜市场，买三样东西'), if: 'ch>=2 && !c2_market' }, { do: g => g.ui.toast('车还烫着。小满说先送信'), if: '!c1_song' }, openMap],
    stall_dapeng: stallRule({ id: 'dapeng', title: '大鹏烤乳扇', char: 'dapeng', pool: 'shop_dapeng', color: '#a8581f', tactic: 'zou', goods: ['rushan', 'bingfen', 'meishi', 'xingjun'] }),
    stall_dajie: stallRule({ id: 'dajie', title: '烤饵块', color: '#7a4a28', tactic: 'shu', say: ['抹酱还是抹蜂蜜？', '夹根油条，管到晚上。', '瘦的嘛，多吃一个。'], goods: ['erkuai', 'baba', 'fengmi'] }),
    stall_zahuo: stallRule({ id: 'zahuo', title: '来都来了', color: '#1f3a5f', tactic: 'bi', say: ['来都来了，看看嘛。', '我还有一家，也叫这个名字。', '耳机要不要？这条街吵得很。'], goods: ['fengche', 'yingguang', 'shancha', 'binggun', 'erji', 'chongdianbao', 'xingjun'] }),
    stall_tea: stallRule({ id: 'tea', title: '三道茶', color: '#5a4030', tactic: 'kua', say: ['一苦，二甜，三回味。莫喝反了。', '坐。茶要等一下。', '先喝苦的，后头才晓得甜。'], goods: ['kucha', 'tiancha', 'huiweicha', 'kudingcha'] }),
    stall_hua: stallRule({ id: 'hua', title: '鲜花饼', color: '#a83a44', tactic: 'kua', say: ['现烤的，昨天现烤的。', '买三盒送一个袋子。', '办公室分一分，刚好剩两盒。'], goods: ['xianhuabing', 'diaomei', 'bingfen', 'meishi'] }),
    stall_market: stallRule({ id: 'market', title: '北门菜市', pool: 'shop_market', color: '#3f6a44', tactic: 'bi', goods: ['kugua', 'yuxingcao', 'huajiao', 'fengmi', 'junzi', 'suanlayu', ['taihua', 7]] }),
    stall_jiama: stallRule(() => ({ id: 'jiama', title: '甲马纸墨', pool: 'shop_qizhen', color: '#1f3a5f', tactic: 'shu', goods: [...jiamaGoods(), 'mianzhi', 'huangzhi', 'xinzhi', 'songyan', 'guodi', 'zhusha', 'zhizi', 'dianlan', 'taihua'] })),
    ...pickRules(['ot1', 'ot2', 'ot3', 'ot4', 'ot5', 'ot6']),
  },
}
/** 甲马摊每章上几张新的；剧情和纸包里本该拿到、却错过了的，往后也能在这儿补上 */
const JIAMA_BY_CH = [[], ['lushen', 'jiaohun', 'caomasheng'], ['qiaolu', 'mabo', 'xiaoren', 'benzhu', 'zhuihun'], ['longwang', 'shuishen', 'mishen', 'yudai', 'zaojun', 'shushen'], ['jinma', 'biji', 'wangfu', 'shiluo', 'shanshen']]
const JIAMA_LATE = { fengbo: 'c1_song', huashen: 'c2_letter', xueshan: 'c3_done', yuegong: 'c4_boat' }
function jiamaGoods() {
  if (!S.flags.c1_print) return []
  const l = JIAMA_BY_CH.flatMap((a, ch) => ch <= S.ch ? a.map(id => [id, 50 + ch * 30]) : []); for (const id in JIAMA_LATE) if (S.flags[JIAMA_LATE[id]]) l.push([id, 60])
  return l.filter(([id]) => !S.jiama.owned[id]).slice(0, 8).map(([id, p]) => ['jiama:' + id, p])
}
/** 大鹏勾出一张小板凳：先走到凳子边再开戏 */
/** 大鹏拿脚把摊子底下的小板凳推过来 */
export function pushStool(g, snap) {
  const o = T.live.stool; if (!o) return; T.live.stool = null; const y0 = o.position.y, x0 = o.position.x, z0 = o.position.z, set = k => o.position.set(x0 + (21 - x0) * k, y0, z0 + (.55 - z0) * k); if (snap || g.opts.fast) return set(1)
  g.audio.sfx('step_stone', { vol: .5, rate: .8 }); let t = 0; const off = g.eng.onUpdate(dt => { t = Math.min(1, t + dt / .75); set(1 - (1 - t) ** 3); if (t >= 1) off() }); return g.wait(.9)
}
function sitThen(scene) { return async g => { pushStool(g, true); await g.stage.move('zhouyi', ['@dapeng_stool', 'walk']); await g.startScene(scene) } }
