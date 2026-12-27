// 有信慢递：左边铺子（去掉前墙和屋顶看进去），右边小院。全作的家。
// 坐标：铺子 x -9.9…-0.9, z -4.2…1.8；后门在 (-0.9,-1.2)；小院 x -0.6…10, z -6…3.6；门外一小条街 z 2…4.6
import { S, setFlag } from '../state.js'
import * as THREE from 'three'
import * as U from './_shop_parts.js'
import * as T from './_town_parts.js'
import { tuneTod, tween, sfx, skits, pickup, pickRules, G } from './_ch3.js'
import { cullFar } from './_oldtown_life.js'
import { EP, setupEp } from './_ep.js'
import { handCalls, poseHand } from './_hand.js'
import { Clay } from '../kit/index.js'

const f = () => S.flags, has = id => S.party.some(p => p.id === id)
const RX = -5.4, RZ = -1.2                                          // 铺子中心
let spawn = 'default', cur = {}                                     // cur：演出要用的活件

/** 这会儿是什么时候 */
function mood(sp) {
  const F = f()
  if (sp === 'feast' || sp === 'future' || sp === 'morning' || sp === 'after_rain') return sp
  if (F.c5_feast && !F.c5_done) return 'feast'
  if (F.c1_song && !F.c1_tea) return 'night'
  if (F.c4_map && !F.c4_letter4) return 'fix'
  if (F.c1_done && !F.c2_morning) return 'morning'
  if (F.c5_luo && !F.c5_tea) return 'after_rain'
  if (F.c3_dingfeng && !F.c4_done) return 'nowind'
  return 'day'
}
const TODS = { day: 'noon', night: 'night', fix: 'night', feast: 'night', future: 'dusk', morning: 'dawn', after_rain: 'dawn', nowind: 'overcast' }
const V = { fogDen: .0018, mist: .06 }
const TUNE = {
  noon: { ...V, light: [214, 52], lightInt: 4.2, hemiInt: 1.75, exposure: 1.12, clouds: .38 },
  dawn: { fogDen: .003, mist: .16, light: [132, 27], lightInt: 4.1, hemiInt: 1.9, exposure: 1.12 },
  night: { fogDen: .0045, mist: .08, lightInt: .95, hemiInt: 1.35, hemiSky: '#6480cc', hemiGround: '#5c4658', exposure: 1.12, bloom: .7, vignette: .2, wet: .25, horizon: '#38548e', zenith: '#0b1840' },
  dusk: { fogDen: .003, mist: .1, exposure: 1.14, hemiInt: 1.8 }, overcast: { fogDen: .004, mist: .14, exposure: 1.14, hemiInt: 2.1, wet: .1 },
}
const has3 = m => ['night', 'fix', 'feast', 'future'].includes(m)

const def = {
  id: 'shop', name: '有信慢递', sub: '不急', place: 'shop', size: [30, 22], center: [0, -1],
  camera: { dist: 14.6, pitch: 39, horizon: .13, wide: 6.6 }, bounds: { x0: -6.2, x1: 5.6, z0: -3.2, z1: 1.2 },
  tod: (_, sp) => { spawn = sp || 'default'; return TODS[mood(spawn)] },
  wind: (_, sp) => mood(sp) === 'nowind' || mood(sp) === 'fix' ? [1, 0, 0] : [1, .1, .3],
  music: (_, sp) => ({ night: 'shop_night', fix: 'shop_night', feast: 'feast', future: 'shop_night' })[mood(sp)] || 'shop', amb: (_, sp) => has3(mood(sp)) ? ['crickets'] : ['shop'],
  spawns: {
    default: { x: -5.6, z: .9, face: 'n' }, street: { x: -5.6, z: 3.2, face: 'n' }, morning: { x: -9.1, z: -.7, face: 's' }, after_rain: { x: -6.25, z: 2.75, face: 2.5 },
    feast: { x: 2.05, z: .15, face: 1.35 }, future: { x: -5.6, z: 2.8, face: 'n' }, yard: { x: .4, z: -1.2, face: 'e' },
  },
  points: {
    door: { x: -6.25, z: 2.75, face: 2.5 }, door_in: { x: -5.55, z: 1.92, face: 's' }, counter: { x: -4.7, z: -1.05, face: 'n' }, counter_w: { x: -5.5, z: -1.08, face: 2.75 }, fix_in: { x: -3.45, z: -2.82, face: 's' }, shelf_in: { x: -2.75, z: -3.0, face: 2.5 }, counter_l: { x: -5.5, z: -1.1, face: .5 }, counter2: { x: -3.5, z: -1, face: 'n' }, counter_in: { x: -4.7, z: -2.85, face: 's' }, backdoor: { x: -1.3, z: -1.3, face: 'w' }, stairs: { x: -9.1, z: -.7, face: 's' },
    letter: { x: -4.25, z: -1.6, y: .9 }, table: { x: 3.15, z: .05, face: 1.2 }, table2: { x: 5.25, z: .1, face: -1.2 }, tea_back: { x: 3.55, z: -1.55, face: .5 }, table3: { x: 4.2, z: -1, face: 's' },
    wash: { x: 2.05, z: 1.75, face: -1.3 }, wash_cam: { x: 3.3, z: 1 }, pr_xm: { x: 7.9, z: 1.7, face: -2.6 }, pr_zy: { x: 6.55, z: 1.85, face: 1.6 }, pr_cam: { x: 7.1, z: 1.3 }, pr_an: { x: 6.1, z: .55, face: 'e' }, door_cam: { x: -5.4, z: 2.7 }, fix3: { x: 4.85, z: 1.38, face: -.75 }, fix4: { x: 3.95, z: 1.38, face: .75 }, fix0: { x: 1.2, z: .2, face: 'e' }, fix1: { x: 3.3, z: 1.6, face: 1.2 }, fix2: { x: 5.5, z: 1.5, face: -1.3 }, fix_cam: { x: 4.4, z: 1.7 }, tea_cam: { x: 4.2, z: .7 }, feast_door: { x: -.2, z: -1.2, face: 'e' }, feast_luo: { x: 7.7, z: 1.5, face: -2 }, feast_cam: { x: 4.4, z: 1 },
  },
  async build(ctx) {
    const { kit, env, scene, eng } = ctx, P = kit.place, m = mood(spawn), F = f(), night = has3(m), list = [], put = (o, x, z, r = 0, y = 0, s = 1) => { list.push(P(o, x, z, r, y, s)); return o }
    cur = { mood: m }; tuneTod(ctx, TUNE); eng.setTimeOfDay(TODS[m]); kit.setSnow?.(0)
    const feast = m === 'feast', done = +F.delivered || 0, inYard = (x, z) => x > -.75 && x < 10 && z > -5.9 && z < 3.4
    ctx.height(() => 0)
    ctx.walkable((x, z) => (x > -9.9 && x < -.85 && z > -4.1 && z < 2) || inYard(x, z) || (x > -1.5 && x < 0 && z > -1.75 && z < -.65) || (x > -10.4 && x < -.8 && z > 1.6 && z < 4.7))

    // ── 地 ──
    scene.add(env.makeGround({ layers: ['grass', 'slab', 'cobble', 'planks', 'dirt'], size: [46, 36], center: [0, -3], apron: 160, farY: -9, seg: .7, height: (x, z) => x > -9.6 && x < -1.2 && z > -4 && z < 1.4 ? -.9 : -Math.max(0, -z - 10) * .3, warp: .12, tint: { slab: '#fff0da', cobble: '#eee2cf', dirt: '#cdbb9d' },
      splat: (x, z) => { const y = inYard(x, z), st = z > 1.9 && z < 9.6 && x < -.6 || z > 3.7 && z < 9.6, path = y && Math.abs(z + 1.2 - Math.sin(x * .5) * .4) < .8; return y ? { slab: path ? 1.6 : 1, cobble: path ? 0 : .7 } : st ? { slab: 1, cobble: z > 6.4 ? 1.5 : 0 } : x > -10 && x < -.7 && z > -4.4 && z < 2 ? { planks: 1 } : { grass: .7, dirt: .6 } } }))

    // ── 铺子 ──
    put(kit.room({ w: 9, d: 6, h: 3, windows: 0, door: 'r', beams: true }), RX, RZ); put(U.shell({}), RX, RZ)
    put(U.jiamaWall({ w: 1.95, h: 1.75 }), -7.85, -4.14, 0, 1.12); put(U.cloudJiama(), -8.62, -4.06, 0, 2.36); put(kit.letterWall({ w: 1.9, h: .82, cell: .32, empty: .3 }), -7.85, -3.95)          // 甲马墙，底下是退件架
    list.push(P(T.wallPaper({ lines: ['退件'], w: .42, h: .2, y: 0, big: 26 }), -7.85, -3.76, 0, .98))
    ctx.add(U.clock(), -6.45, -3.98); put(kit.letterWall({ w: 3.6, h: 2.25 }), -4.1, -3.98); put(kit.shelf({ w: 1.15, h: 2.12, fill: 'mixed', rows: 5 }), -1.62, -3.98)
    put(kit.counter({ w: 3.3 }), -4.7, -1.98); put(U.stairs(), -9.36, -1.35); put(kit.rug({ w: 2.6, d: 1.5 }), -5.2, .25); put(kit.parcels({ n: 7, w: 1.5 }), -2.1, .95, -.1); put(kit.catHouse({ name: '周二' }), -8.9, 1.2, .5)
    const pr = U.priceSign(); ctx.add(pr, -5.6, -1.62, 0, .62, { y: .16, collide: false }); ctx.add(U.receiptBoard(), -1.75, -2.55, -.5); if (F.c1_nanmen && !F.c1_shop) { const t0 = kit.cherry({ s: .62, seed: 8 }); ctx.add(t0, -8.95, 3.25); put(U.fallen({ n: 26, r: 1.2 }), -8.4, 3.3, 0, .02); cur.bagOut = ctx.add(kit.suitcase({}), -8.35, 3.05, .35) } else put(kit.suitcase({}), -7.1, 1.1, .3)   // 第一次来：箱子靠着门口那棵冬樱花
    list.push(P(jm(kit, 5.6, .2), -3.9, -3.78, 0, 2.93))
    put(kit.lantern({ color: '#f3dfae', p: [0, 0, 0], long: true }), -4.7, -1.9, 0, 3.05); put(kit.windChime({ y: 2.55, kind: 'bamboo' }), -1.3, -1.7); put(kit.pot({ kind: 'orchid' }), -6.95, -2.6)
    if (!feast) { put(kit.strawStool({ s: 1.2 }), -2.75, -.55); if (F.c1_nanmen && !F.c1_shop) { const s3 = cur.stool = T.stool3(); ctx.add(s3, -3.95, -2.0, .35, 1, { y: .955, collide: false }) } else if (S.ch <= 1 && !F.c1_print) put(T.stool3(), -3.5, .1, .6) }
    // 最高处的小木匣：第四章拿下来了，后来空了
    const box = cur.box = U.box(); ctx.add(box, -1.62, -3.95, .1, 1, { y: 2.13 }); if (m === 'feast' || F.c5_letter) box.userData.lid.rotation.x = -1.1

    // ── 小院 ──
    const rain = !!F.c5_shore                                       // 雨打掉一半
    const tree = kit.cherry({ s: .92, seed: 5, ...(rain ? { color: '#d98aa0', color2: '#f3dde0' } : {}) }); ctx.add(tree, 1.5, -4.5); put(U.fallen({ n: rain ? 420 : 40 + done * 45, r: rain ? 3.4 : 2.3 }), 2.2, -3.2, 0, .02)
    put(kit.wall({ len: 5.4, h: 2.1, win: 2 }), 1.9, -6.1); put(kit.house({ w: 5.4, d: 3.2, style: 'wood', seed: 11, lantern: false }), 7.4, -7.3); put(kit.wall({ len: 10, h: 2, vine: '#c22f7c' }), 10.2, -1.2, Math.PI / 2); put(kit.wall({ len: 3.6, h: 2 }), -.75, -4, Math.PI / 2)
    list.push(P(jm(kit, 5, .26), 7.4, -5.1, 0, 2.86), P(jm(kit, 4.6, .22), 7.4, -5.3, 0, 2.5)); for (const x of [5.2, 9.6]) put(kit.lantern({ text: x < 6 ? '有' : '信', p: [0, 0, 0] }), x, -5.05, 0, 2.95)
    put(kit.fence({ len: 9.8, h: .6, style: 'bamboo' }), 4.7, 3.8); put(kit.wall({ len: 2, h: 1.1, band: false }), -.75, 2.8, Math.PI / 2); put(kit.potRow({ n: 6, w: 3.4 }), 3.4, 3.3); spawn === 'after_rain' ? put(U.washStand({}), 1.35, 1.7, -.87) : put(kit.dyeVat({ color: '#9cc6cf', s: .62, cloth: false }), 1.35, 1.7);   /* 洗碗的水缸 */ put(kit.potRow({ n: 5, w: 2.6, seed: 4 }), 8, 3.25)
    put(kit.dyeRack({ n: 3, w: 1.05, h: 1.6, y: 2.25, ...(done >= 2 ? { colors: ['sky', 'mid', 'pale'], patterns: ['butterfly', 'rings', 'flowers'] } : {}) }), 9.1, -1.6, -1.15); put(kit.bambooGrove({ n: 7, r: .6, h: 4 }), 9.4, -4.6); put(kit.stoneLantern({}), -.1, -5.3)
    if (!F.c5_leave || true) put(kit.bicycle({ style: 'post' }), .15, 1.6, 1.25)
    if (!feast) {
      put(U.mahjong({}), 6.7, -3.6, .12); for (const [x, z] of [[6.7, -2.65], [5.75, -3.7], [7.65, -3.5], [6.7, -4.5]]) put(kit.strawStool({ seed: x * 9 | 0 }), x, z)
      cur.soup = null
      if (m !== 'fix') {
        if (m === 'day' && F.c1_shop && !F.c1_eat || spawn === 'default' && !F.c1_shop) { cur.soup = U.teaLow({ soup: true }); cur.bare = U.teaLow({ bare: true }); ctx.add(cur.soup, 4.2, .1); ctx.add(cur.bare, 4.2, .1, 0, 1, { collide: false }); cur.bare.visible = false } else if (spawn === 'after_rain') { put(U.teaLow({ pot: false, cups: 0 }), 4.2, .1); ctx.teaCups = {}; for (const [id, x, z] of [['zhouyi', -.27, .03], ['xiaoman', .27, .03], ['anai', 0, -.27]]) { const c = ctx.teaCups[id] = U.teaCup({}); ctx.add(c, 4.2 + x, .1 + z, 0, 1, { y: .52, collide: false }); c.userData.home = c.position.clone() } ctx.teaPot = U.teaPot({}); ctx.add(ctx.teaPot, 4.2, .1, 0, 1, { collide: false }) } else put(U.teaLow({}), 4.2, .1);
        for (const [x, z] of [[3.15, .05], [5.25, .1], [4.2, -1]]) put(kit.strawStool({ s: 1.28 }), x, z) }
      else for (const [x, z] of [[1.2, 1.9], [1.5, 2.3]]) put(kit.strawStool({ s: 1.28 }), x, z)
      if (m !== 'fix') put(kit.table({ props: 'jiama', w: 1.6 }), 7.4, .75, -.25); put(kit.bench({ len: 1.5 }), 2.4, -3.1)
      for (let i = 0; i < Math.min(4, done); i++) put(kit.strawStool({ s: 1.1, seed: 20 + i }), 8.9 - i * .5, 2.3 + (i % 2) * .35)   // 每送到一封，院里多一张凳子
      ctx.bench({ id: 'xiaoyuan', x: 2.4, z: -2.95, face: 's', view: { pull: .45, x: 3, z: -.6, tod: night ? undefined : 'golden' } })
    }
    ctx.add(kit.brazier({ s: .8 }), feast ? 8.6 : 5.9, feast ? -2.6 : -1.35); const st = (x, z, y, o) => ctx.add(T.steam({ still: m === 'nowind' || m === 'fix', ...o }), x, z, 0, 1, { y }); st(feast ? 8.6 : 5.9, feast ? -2.6 : -1.35, .75, { n: 6 })
    if (F.c5_week && !feast) { put(T.bowlOut(), 6.6, 2.6); look(ctx, 'look_kongwan', 6.6, 2.5, '一只碗') }
    // 灯
    const lamp = (x, y, z, i, o = {}) => ctx.lamp({ x, y, z, color: '#ffc07a', intensity: i, range: 8, halo: 0, ...o })
    if (night) { lamp(-4.7, 2.3, -1.2, 1.7); lamp(-7.6, 2.2, -2.4, .8); if (feast) { lamp(4.4, 1.9, 2.3, 1.7, { range: 9 }); lamp(1.1, 1.7, .5, .7, { range: 5 }); lamp(3.2, 2.5, .9, 1.5, { range: 9 }); lamp(5.7, 2.5, .9, 1.5, { range: 9 }) } else lamp(4.2, 2.6, -.2, 1.35, { range: 9 }); lamp(7, 2.2, -3.9, .8); put(kit.lantern({ p: [0, 0, 0], color: '#f0c46a' }), 2.9, -3.1, 0, 2.7) }
    if (feast) lights(ctx, kit, list)

    // ── 门外的一条街和远景 ──
    put(kit.postbox({ text: '慢递' }), -7.4, 2.5, .1); put(kit.pot({ kind: 'camellia', s: 1.1 }), -3.9, 2.4); put(kit.pot({ kind: 'herb' }), -3.4, 2.5); put(kit.standSign({ text: '本店不急', sub: '急件出门左转|也不一定快' }), -8.5, 2.6, .2)
    put(kit.tree({ seed: 4, h: 5.6 }), -11.6, -5.4); put(kit.bougainvillea({ h: 3, w: 1.7 }), -10.5, 1.2, .2); put(kit.house({ w: 6, seed: 9, d: 4 }), -14.6, -3.2); put(kit.bush({ flower: '#e2607a' }), 11.6, 2.4); put(kit.hackberry({ seed: 6, autumn: 1, s: .9 }), 12.6, -6.6)

    for (const [x, len] of [[-9, 7], [-1, 7], [7, 7]]) put(kit.wall({ len, h: 1, band: false, style: 'pebble' }), x, 9.4); put(kit.bush({ seed: 3, flower: '#f0c65a' }), -6, 8.8); put(kit.bush({ seed: 4, flower: '#e2607a' }), 3.4, 8.7); put(kit.cosmos({ n: 12, spread: 1.4 }), -2.4, 8.6)
    people(ctx, m, { night, feast, put })
    if (feast) feastSet(ctx, { put, st }); setupEp(ctx)
    if (m === 'fix') fixSet(ctx, kit)
    const big = kit.mergeStatic(list, { chunk: 60, name: 'shop' }); ctx.add(big, 0, 0, 0, 1, { y: 0 })
    if (night) T.wetGlow(ctx, big.userData.lights.filter(l => l.x > -1 && l.z < 3), .3)
    cullFar(ctx, 15)
    scene.add(env.makeFarShore({ z: -24, y: -5.6, width: 180, depth: 7, height: 1.2, villages: 6, houses: 14, trees: 0, seed: 9 })); scene.add(kit.instanced(kit.tree, [[-17, -13], [-9, -15], [-3, -12.5], [4.5, -14], [11, -12], [17, -15]].map(([x, z], i) => ({ x, z, y: Math.min(0, (z + 10) * .3), rot: i * 1.7, s: .8 + (i % 3) * .16 })), { variants: 2 })); scene.add(env.makeWater({ rect: { x: 0, z: -120, w: 400, d: 180 }, level: -5.8, far: 800, height: () => -12, seg: 8, res: .4, reflect: false })); eng.nav.waterLevel = -Infinity
    scene.add(env.makeFarShore({ z: -300, y: -5.6, width: 700, villages: 8, houses: 12, trees: 130, seed: 3 }), env.makeSky(), env.makeMountains({ near: -400, far: -1000, height: [34, 185], y: -7, snow: .5, belt: false, layers: 4, seed: 11 }), env.makeClouds({ count: 5, y: [150, 240], h: [30, 55] }))

    // ── 看看、触发 ──
    look(ctx, 'look_jiamuqiang', -7.85, -3.1, '甲马墙', 1.2); look(ctx, 'look_tuijianjia', -7.3, -3, '退件架', .8); look(ctx, 'look_jiamubiao', -5.8, -1.1, '价目表', .85); look(ctx, 'look_zixingche', .4, 1.4, '自行车', 1.1); if (!feast) look(ctx, 'look_majiangzhuo', 6.7, -3, '麻将桌', 1.4)
    if (!feast && m !== 'fix') ctx.interact({ id: 'print_desk', x: 7.3, z: 1.4, r: 1.15, h: 1, label: '看看', name: '印台' })
    ctx.interact({ id: 'receipts', x: -2, z: -2.1, r: 1, h: 1.6, label: '看看', name: '回执板' }); ctx.interact({ id: 'clock', x: -6.4, z: -3.2, r: .8, h: 2, label: '听听', name: '座钟' })
    ctx.interact({ id: 'out', x: -5.6, z: 3.9, r: 1, h: .6, label: '出去', name: '人民路' }); ctx.trigger({ id: 'out', x: -5.6, z: 4.55, w: 9, d: .5 }); ctx.trigger({ id: 'yard', x: .4, z: -1.2, w: 1.6, d: 2.4 })
    pickup(ctx, { id: 'sh1', x: 9.4, z: 2.9, give: { item: 'mianzhi', n: 1 } }); pickup(ctx, { id: 'sh2', x: -8.9, z: -.1, y: .1, give: { item: 'songyan', n: 1 } })
    skits(ctx, [{ id: 'cats_all', x: -2, z: -1, r: 30, who: 'xiaoman', if: () => f().allcats && has('xiaoman') && S.ch >= 3 }])
    if (m === 'future') { eng.player.visible = false; const off = eng.on('unmap', () => { off?.(); eng.player.visible = true }) }
    if (feast) { let k = 0; const o = ctx.onUpdate(() => { if (k++ === 2) { eng.player.play('sit', { loop: true }); o?.() } }) }
  },
  on: {
    enter: [
      { scene: 'ch1_shop', if: 'c1_nanmen && !c1_shop' }, { scene: 'ch1_tea', if: 'c1_song && !c1_tea' }, { scene: 'ch2_morning', if: 'c1_done && !c2_morning' }, { scene: 'ch5_tea', if: 'c5_luo && !c5_tea' }, 
      { do: g => g.gotoMap('oldtown', 'leave'), if: 'c5_feast && !c5_leave', once: false },
    ],
    trigger: { out: { do: g => g.gotoMap('oldtown', 'shop'), once: false }, yard: { scene: 'ch4_xiaoman', if: 'c4_map && !c4_xiaoman' } },
    talk: {
      xiaoman: [{ scene: 'ch1_print', if: 'c1_eat && !c1_print' }, { scene: 'ch4_xiaoman', if: 'c4_map && !c4_xiaoman' }, { scene: 'cats_all', if: 'allcats && ch>=3 && !seen:cats_all' }, { scene: 'npc_xiaoman_5', if: 'ch>=5' }, { scene: 'npc_xiaoman_2', if: 'ch>=2' }, 'npc_xiaoman_1'],
      anai: [{ scene: 'ch4_letter4', if: 'c4_xiaoman && !c4_letter4', once: false }, { scene: 'npc_anai_5', if: 'ch>=5' }, { scene: 'npc_anai_4', if: 'ch>=4' }, { scene: 'npc_anai_2', if: 'ch>=2' }, 'npc_anai_1'],
    },
    interact: {
      out: g => g.gotoMap('oldtown', 'shop'), print_desk: [{ scene: 'ch1_print', if: 'c1_eat && !c1_print' }, { do: g => { setTimeout(() => g.openMenu('jiama'), 80) }, if: 'c1_print' }, g => g.ui.toast('墨还没干')],
      look_majiangzhuo: [{ scene: 'side_majiang', if: 'c2_done && !c3_dingfeng || c4_letter4' }, 'look_majiangzhuo'],
      receipts: async g => { const n = +f().delivered || 0; await g.ui.dialog.narrate(n ? `回执板。钉着 ${n} 张。${['', '第一张后头画着一个休止符。', '第二张上有两个蓝指头印。', '第三张写得很慢，最后还点了个句号。', '有一张是湿的，没有字。'][Math.min(4, n)]}` : '回执板。四个空框，钉子都备好了。'); await g.ui.dialog.close() },
      clock: async g => { sfx('bell_temple', { vol: .35, rate: 1.6 }); await g.ui.dialog.narrate('座钟慢十一分钟。底下贴着一张条：别调。'); await g.ui.dialog.close() },
      ...pickRules(['sh1', 'sh2']),
    },
    bench: { xiaoyuan: [{ scene: 'benches_all', if: 'benches>=12 && !seen:benches_all' }, 'bench_xiaoyuan'] },
  },
  calls: {
    ...EP, ...handCalls,
    /** 修车那晚吃完：小满站起来看手心（她在这儿的待机是坐地上），周逸也起来，走到她跟前 */
    fix_up: async g => {
      const x = g.stage.find('xiaoman'), p = g.eng.player; if (!x) return
      if (x.setIdle) x.setIdle('idle'); for (const a of [x, p]) { a.play('idle', { loop: true }); a.unhold() }
      if (g.opts.fast) return; await Promise.race([p.moveTo(x.x - .75, x.z + .12, { direct: true, speed: 1.8 }), tween(2.2, null)]); p.stop(); p.lookAt(x); x.lookAt(p)
    },
    /** 小满放下扳手，站直 */
    xm_stop: g => { const a = g.stage.find('xiaoman'); a?.setIdle('idle'); a?.unhold() },
    /** 她一敲，凳子腿断了：一歪 */
    stool_break: async g => { const s = cur.stool; if (!s) return; g.stage.anim('xiaoman', 'attack'); await tween(.42, null); sfx('wrench'); g.eng.fx.burst('spark', { x: -3.8, y: 1.25, z: -1.95 }, { n: 5, scale: .5 }); const y = s.position.y; tween(.3, k => { s.rotation.z = -.42 * k; s.position.y = y - .01 * k }) },
    /** 三只碗洗了，桌上就没有了 */
    bowls_off: () => { if (cur.soup) { cur.soup.visible = false; cur.bare.visible = true } },
    cat_yield: g => catYield(g), cat_lap: g => { const c = cur.cat, p = g.eng.player; c.yOff = .52; c.teleport(p.x + .16, p.z + .12, 1.2); c.play('sleep', { loop: true }) },
    box_down: () => { cur.box.position.set(-4.1, .985, -1.92); cur.box.scale.setScalar(1.15) }, box_open: g => { tween(1.6, k => { cur.box.userData.lid.rotation.x = -1.75 * k; }); g.eng.fx.burst('star', { x: -4.1, y: 1.2, z: -1.8 }, { n: 5, scale: .7 }) },
    oilmap_down: g => { if (cur.oil) { cur.oil.visible = true; sfx('page'); return tween(.5, k => cur.oil.scale.set(.2 + .8 * k, 1, k)) } void g }, roof_on: roofOn, roof_off: roofOff, roof_shells: g => { void roofShells(g) }, roof_pour: g => { void roofPour(g) },
  },
}
export default def

const look = (ctx, id, x, z, name, r = 1.1) => ctx.interact({ id, x, z, r, label: '看看', name })
const jm = (kit, w, s) => { const c = new kit.Clay(w * 31 | 0); kit.jiamaString(c, { p: [0, 0, 0], w, s, sag: .05 }); return c.build('jm') }

// ───────── 人和猫 ─────────
function people(ctx, m, { feast }) {
  const F = f(), eng = ctx.eng, first = !F.c1_shop && !!F.c1_nanmen, npc = (id, char, name, x, z, face, o = {}) => ctx.npc({ id, char, name, x, z, face, ...o })
  if (feast) return
  const a = npc('anai', 'anai', '董阿奶', ...(m === 'day' && F.c1_shop && !F.c1_print ? [6.1, .55, 'e'] : [-4.7, -2.85, 's']), { talkR: 2 }); if (first) { a.visible = false; a.obj.visible = false; a.it.on = false }
  // 小满：没入队、或者在后院修车的时候，本人在这儿
  if (!has('xiaoman') && (S.ch <= 1 || F.c4_map || F.c5_done)) {
    const [x, z, fc, idle] = first ? [-3.45, -2.82, 's', 'work'] : m === 'fix' ? [5.5, 1.5, -1.3, 'sitGround'] : [7.9, 1.7, -2.6, 'idle']; const x1 = npc('xiaoman', 'xiaoman', '小满', x, z, fc, { idle })
    // 入队以后：不演戏了就从"站着的人"变成"跟着的人"
    let k = 0; ctx.onUpdate(() => { const g = G(); if (k || g.story.running || g.mode !== 'explore' || !has('xiaoman')) return; k = 1; const p = { x: x1.x, z: x1.z, a: x1.angle }; x1.remove(); g.onParty(); const q = eng.followers.list.find(q => q.id === 'xiaoman'); q?.teleport(p.x, p.z, p.a) })
  }
  // 周二
  const door = first || m === 'after_rain', c = cur.cat = ctx.npc({ id: 'mao_zhouer', char: 'cat', opts: { color: 'calico' }, x: door ? -5.55 : m === 'fix' ? 5 : -3.35, z: door ? 1.92 : m === 'fix' ? 2.3 : -1.95, y: door ? .06 : m === 'fix' ? 0 : .98, face: door ? 1.57 : 's', idle: 'sleep', talk: false, r: .22, solid: door })
  const it = ctx.interact({ id: 'cat_zhouer', x: 0, z: 0, r: door ? 1 : 1.35, h: .5, label: '摸摸' }); it.npc = c; it.kind = 'npc'; it.pos = () => c; const h0 = c.yOff; ctx.onUpdate(() => { it.h = c.yOff + .4; void h0 })
}
/** 站起来，伸个懒腰，慢慢走开；路过他，踩他鞋一脚 */
async function catYield(game) {
  const c = cur.cat, p = game.eng.player; if (!c) return; c.unhold(); c.on = false; c.setIdle('idle'); sfx('cat_meow', { vol: .6 }); await Promise.race([c.play('stretch', {}), tween(2.4, null)]); c.unhold()
  const go = (x, z) => Promise.race([c.moveTo(x, z, { direct: true, speed: .95 }), tween(3, null)]); await go(p.x + .16, p.z - .22); c.yOff = .05; sfx('step_grass'); game.stage.emote('zhouyi', '!'); p.play('surprised')?.catch?.(() => {}); await tween(.45, null); c.yOff = 0
  go(-7.6, 2.95).then(() => { c.face('s'); c.setIdle('sit') })
}

// ───────── 屋顶 ─────────
const ROOF = [['zhouyi', -6.3, .12], ['xiaoman', -5.35, 0], ['dapeng', -4.35, -.12]]
let back = null
function roofOn(game) {
  const e = game.eng; back = []
  for (const [id, x, a] of ROOF) { let n = game.stage.find(id); if (!n) n = e.addNpc({ id, char: id, x, z: -5.2, talk: false }); if (e.followers.list.includes(n)) n.free = true; n.visible = true; n.yOff = 3.66; n.teleport(x, -5.15, a); n.play('sitGround', { loop: true }); n.blob0 = n.blob; back.push(n) }
  // 剧本接下来的 !anim sit：座高改成 0，还是坐在瓦上
  for (const n of back) { const play = n.play.bind(n); n._play0 = play; n.play = (k, o) => play(k === 'sit' ? 'sitGround' : k, o) }
  e.cam.focus({ x: -5.35, y: 2.95, z: -4.6 }, { dist: 12.5, time: .01, horizon: .3 }); e.setGrade({ saturation: 1 }, 0); const L = e.lights.addLamp({ x: -5.4, y: 5.2, z: -3.4, color: '#a8c0ff', intensity: .9, range: 9, halo: 0 }); back.off = L; const an = game.stage.find('anai'); if (an) { back.an = [an, an.x, an.z, an.angle]; an.teleport(-6.05, -2.85, .1) } /* 底下那盏灯别挡着她的脸 */ const dp = back.find(n => n.id === 'dapeng'); if (dp) back.bag = seedBag(dp)
}
let tileY = z => 3.66 - (z + 5.15) * .587
/** 量一量瓦面实际多高（瓦缝是凹的） */
function measureTiles(game, X) {
  const r = new THREE.Raycaster(), D = new THREE.Vector3(0, -1, 0), O = new THREE.Vector3(), L = []; r.layers.enableAll(); r.camera = game.eng.camera; r.far = 3; game.eng.mapRoot.children.forEach(o => { if (o !== game.eng.actorRoot && o.visible) L.push(o) })
  const Y = Array.from({ length: 16 }, (_, i) => { r.set(O.set(X, 5.2, -5.1 + i * .08), D); const h = r.intersectObjects(L, true).find(h => h.object.isMesh && !h.object.material.transparent); return h ? h.point.y : null }); tileY = z => { const i = Math.max(0, Math.min(15, Math.round((z + 5.1) / .08))); return (Y[i] ?? 3.66 - (z + 5.15) * .587) + .014 }
}
/** 大鹏怀里那袋瓜子 */
function seedBag(n) {
  const c = new Clay(6), R = c.rng; c.lathe([[0, 0], [.055, 0], [.066, .06], [.062, .12], [.070, .150], [.058, .146], [.05, .10], [0, .095]], 10, { c: '#c39a66', ro: .9 }); for (let i = 0; i < 22; i++) { const a = R() * 6.28, q = Math.sqrt(R()) * .048; c.blob(.0065, .004, .011, { p: [Math.sin(a) * q, .108 + R() * .012, Math.cos(a) * q], r: [R.range(-.5, .5), R() * 6, 0], c: i % 4 ? '#2b2622' : '#e9e2d0', seg: 5, rings: 3 }) }
  const o = c.build('seedBag'); n.char.attach?.('chest', o); o.position.set(.02, -.17, .17); return o
}
/** 瓜子壳一颗一颗排在瓦缝里，排得很直；第十几颗，停下来，拨乱 */
async function roofShells(game) {
  if (!back || game.opts.fast) return; const e = game.eng, p = e.player, X = -5.98, H = poseHand(p, 'L'); measureTiles(game, X); H.g = 40; H.wx = 20; e.cam.focus({ x: -6.02, y: 3.0, z: -4.62 }, { dist: 5.2, time: 1.6, pitch: 34, horizon: .2 })
  const N = 13, geo = new THREE.SphereGeometry(.026, 7, 5).scale(.62, .34, 1.15), im = back.shells = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: '#efe6d2', roughness: .7, emissive: '#4a4436', emissiveIntensity: .5 }), N), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1), E0 = new THREE.Euler(); im.frustumCulled = false; im.count = 0; e.scene.add(im)
  const at = i => -4.86 + i * .052, put = (i, dx, dz, r, dy = 0) => { const z = at(i) + dz; im.setMatrixAt(i, M.compose(V.set(X + dx, tileY(z) + dy, z), Q.setFromEuler(E0.set(.53, r, 0)), S1)) }
  p.char.look?.({ x: X, y: 3.5, z: -4.6 }); await tween(1.2, null); const tile = [.17, -.17, .20], mouth = [.02, .19, .17]
  for (let i = 0; i < N; i++) { const f = i < 2 ? .34 : .19; await tween(f, k => { H.k = Math.max(H.k, k); H.p = mouth.map((m, j) => m + (tile[j] - m) * k) }); put(i, 0, 0, 0); im.count = i + 1; im.instanceMatrix.needsUpdate = true; if (i % 3 === 0) sfx('tick', { vol: .25 }); if (i < N - 1) await tween(f * .8, k => { H.p = tile.map((m, j) => m + (mouth[j] - m) * k) }) }
  await tween(1.5, null); sfx('step_stone', { vol: .3, rate: 1.7 }); const D = Array.from({ length: N }, () => [(Math.random() - .5) * .26, (Math.random() - .3) * .16, (Math.random() - .5) * 3])
  await tween(.5, k => { H.p = [.17 + .05 * Math.sin(k * 9), -.17, .20]; for (let i = 0; i < N; i++) put(i, D[i][0] * k, D[i][1] * k, D[i][2] * k, .05 * Math.sin(k * 3.14)); im.instanceMatrix.needsUpdate = true }); tween(.8, k => { H.k = 1 - k }); await tween(.9, null); if (back) e.cam.focus({ x: -5.35, y: 2.95, z: -4.6 }, { dist: 9.5, time: 1.8, horizon: .29 })
}
/** 大鹏把瓜子往他那边倒了一把 */
async function roofPour(game) {
  if (!back || game.opts.fast) return; const e = game.eng, d = game.stage.find('dapeng'); if (!d) return; e.cam.focus({ x: -5.35, y: 2.95, z: -4.6 }, { dist: 8.5, time: 1.6, horizon: .28 }); const H = poseHand(d, 'R'); H.g = 60; await tween(.9, k => { H.k = k; H.p = [.24, .02, .22] }); sfx('step_grass', { vol: .4 })
  const N = 16, im = back.seeds = new THREE.InstancedMesh(new THREE.SphereGeometry(.017, 6, 4).scale(.6, .4, 1.1), new THREE.MeshStandardMaterial({ color: '#3a342e', roughness: .7 }), N), M = new THREE.Matrix4(); im.frustumCulled = false; e.scene.add(im); const B = Array.from({ length: N }, () => [-4.86 + (Math.random() - .5) * .16, -4.80 + (Math.random() - .5) * .16, Math.random() * 6])
  await tween(.7, k => { B.forEach(([x, z, r], i) => im.setMatrixAt(i, M.makeRotationY(r).setPosition(x, tileY(z) + .32 * (1 - k * k), z))); im.instanceMatrix.needsUpdate = true }); tween(.9, k => { H.k = 1 - k })
}
function roofOff(game) { if (!back) return; back.off?.(); for (const o of [back.shells, back.seeds]) if (o) { o.removeFromParent(); o.geometry.dispose(); o.material.dispose(); o.dispose() } back.bag?.removeFromParent(); if (back.an) back.an[0].teleport(...back.an.slice(1)); game.eng.player.char.look?.(null); for (const n of back) { delete n.play; n.yOff = 0; n.unhold(); if (n.id === 'dapeng') n.remove?.(); else n.teleport(-4.7, -.4, 'n') } back = null; game.eng.cam.release(.01) }

// ───────── 修车那一晚 ─────────
function fixSet(ctx, kit) {
  const t = kit.fenghuolun({ canopy: false, load: false }); t.traverse(q => { if (q.userData.lights) q.userData.lights = [] }); const g = new THREE.Group(); t.rotation.z = Math.PI; t.position.y = 1.18; g.add(t); g.userData.colliders = [{ type: 'box', x: 0, z: 0, w: 1.3, d: 2.7 }]; ctx.add(g, 7.3, 1.1, .75)
  let k = 0; t.traverse(q => { if (/wheel/i.test(q.name)) { const s = q; ctx.onUpdate(dt => { k += dt; s.rotation.x += dt * .5 }) } })
  cur.oil = U.oilMap(); ctx.add(cur.oil, 4.35, 2.05, -.06); cur.oil.visible = !!f().c4_xiaoman; ctx.add(kit.streetLamp({ h: 2.1 }), 5.7, -.2); ctx.lamp({ x: 4.9, y: 1.9, z: 1.2, color: '#ffc07a', intensity: 1.5, range: 7, halo: 0 })
}

// ───────── 院宴 ─────────
function lights(ctx, kit, list) {
  const P = kit.place, S2 = (x0, z0, x1, z1, h, n, s, o) => list.push(P(kit.lanternString({ w: Math.hypot(x1 - x0, z1 - z0), h, n, seed: s, ...o }), (x0 + x1) / 2, (z0 + z1) / 2, -Math.atan2(z1 - z0, x1 - x0)))
  S2(-.6, -4.6, 9.8, -2.2, 3.5, 20, 1, { bulbs: true, sag: .4 }); S2(-.6, .9, 9.9, -3.4, 3.7, 20, 2, { bulbs: true, sag: .4 }); S2(-.4, -5.6, 5, -5.5, 3, 6, 3); for (const [x, z] of [[-.6, -4.6], [9.9, -2.4], [-.6, 1]]) list.push(P(T.pole({ h: 3.7 }), x, z))
}
function feastSet(ctx, { put, st }) {
  const F = f(), { kit, eng } = ctx, X = 4.4, Z = .15; put(U.feastTable({}), X, Z); st(X - .95, Z, .90, { n: 5, size: .15, rise: .55 }); st(X + 1.44, Z + .13, .92, { n: 5, size: .15, rise: .5 })
  const seat = (id, char, x, z, face, o = {}) => { put(kit.strawStool({ s: 1.28, seed: x * 7 + z * 3 | 0 }), x, z); return ctx.npc({ id, char, x, z, face, idle: 'sit', talk: false, solid: false, ...o }) }
  put(kit.strawStool({ s: 1.28 }), 2.05, .15)                      // 周逸：桌子西头
  const who = [seat('xiaoman', 'xiaoman', 2.95, -1.05, -.1, { expr: 'laugh' }), seat('luyiming', 'luyiming', 3.4, 1.45, 2.8), seat('anai', 'anai', 4.75, -1.12, 0), seat('duansanye', 'duansanye', 5.75, -1.08, -.15), seat('akun', 'akun', 6.75, .55, -1.5), seat('dapeng', 'dapeng', 6.65, -.55, -1.1, { expr: 'laugh' })]
  who.push(ctx.npc({ id: 'sufen', char: 'sufen', x: 3.9, z: -1.3, face: .1, talk: false, idle: 'give' })); put(kit.strawStool({ s: 1.28 }), 4.45, 1.45)   // 空着的位子
  if (F.market_opt) seat('niangniang', 'villager2', 5.5, 1.45, 3, { opts: { palette: 2 } })
  put(kit.chair({}), 5.75, -2, Math.PI); ctx.npc({ id: 'cormorant', char: 'cormorant', x: 5.75, z: -1.86, y: .86, face: 0, talk: false, solid: false }); put(kit.strawStool({ s: .8 }), 7.7, 1.5)
  cur.cat = ctx.npc({ id: 'mao_zhouer', char: 'cat', opts: { color: 'calico' }, x: 3.6, z: 2.1, face: -2.4, idle: 'sit', talk: false, solid: false })
  let t = 1; ctx.onUpdate(dt => { if ((t -= dt) > 0) return; t = 1.4 + Math.random() * 1.6; const a = who[Math.random() * who.length | 0]; if (a.hold || a.path) return; if (a.id === 'sufen') return; a.lookAt(who[Math.random() * who.length | 0]); setTimeout(() => a.face(a.angle0 ?? a.want), 900); a.char?.face?.(['smile', 'laugh', 'normal', 'smile'][Math.random() * 4 | 0]) }); for (const a of who) { a.angle0 = a.angle; a.char?.face?.('smile') }
  void eng
}
void setFlag
