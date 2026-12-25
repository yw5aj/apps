// 喜洲稻田（西半）+ 周城杨家染坊（东半）。一条石板路串起来。
//   x -34…1  稻田，路在南边 z≈4；粑粑炉子在最西头；田边长椅 = 第二章夜里两个人坐的地方
//   x  4…32  三坊一照壁的院子，门楼朝南（x=9,z=0），正房堂屋敞着，里头是那面柜子
// 院子有两副样子：来的时候满院一模一样的蓝；信拆开以后，一块一个样。全按旗标在 build 里决定。
import { goldRice, murmurs, stroll, skit } from './_west.js'
import { Scatter } from './ride/strip.js'
import { duck, puddle } from './ride/props.js'
import { makeCabinet, cabinetOpen, colorDrain, colorReturns, veilOff, datesOff } from './dye/cabinet.js'
import { paintCloth } from './dye/cloth.js'
import { touchCalls, touchOff } from './dye/touch.js'
import workshop, { gallery } from './dye/workshop.js'
import { stagecraft, lump, G as GEO, THREE } from './_lake.js'
import { burnJiama, tuneTod } from './_ch3.js'
import { registerMinigame } from '../game/minigames.js'
import { handCalls } from './_hand.js'
import { S } from '../state.js'

registerMinigame('zharan', workshop)

const HX = 17, HZ = -14.8, FY = .3                                    // 堂屋中心、台基高
const RIDGE = [-6.6, -5]                                              // 田埂
const P = { gate: { x: 9, z: 1.5, face: 's' }, gate_in: { x: 9, z: -2.4, face: 'n' }, yard: { x: 15.6, z: -5.6, face: 'n' }, cabinet: { x: HX - .5, z: HZ - .25, face: 'n' }, inroom: { x: HX + .9, z: HZ - .3, face: 'n' }, hall_door: { x: HX - 2.6, z: HZ + 1.2, face: 'n' }, threshold: { x: HX, z: HZ + 2.62, face: 's' }, vat: { x: 13.5, z: -7.1, face: 'n' }, rope: { x: 17.4, z: -6.9, face: 'n' }, rope2: { x: 16.1, z: -6.2, face: 'e' }, bench: { x: -2.9, z: .72, face: 2.75 }, bench2: { x: -1.95, z: .72, face: -2.75 }, field: { x: -5.8, z: -6.4, face: 'n' }, stall: { x: -28.4, z: 2.6, face: 'n' },
  ay_door: { x: HX - 1.2, z: HZ + 1.95, face: 'n' }, tie_vat: { x: 14.6, z: -7.7 }, tie_dip: { x: 14.98, z: -8.55, face: -2.2 }, tie_xm: { x: 13.0, z: -7.5, face: 'e' }, tie_ay: { x: 16.2, z: -7.5, face: 'w' }, tie_sit: { x: 13.75, z: -8.35, face: .4 }, tie_cat: { x: 12.2, z: -6.6 }, hall_in: { x: HX + .3, z: HZ - .3, face: 'n' }, hall_c: { x: HX - .6, z: HZ + 1.6 }, cab_day: { x: HX - .1, y: 1.15, z: HZ - .8 }, hall_mid: { x: HX - .9, z: HZ + .3 }, rope_c: { x: 16.4, z: -6.6 },
  // 第一次进院那场戏的站位和机位
  xz_sign: { x: -22.4, z: 2.4 }, xz_mid: { x: -26.9, z: 3.5 }, yard_far: { x: 13, z: -5 }, yard_mid: { x: 15.4, z: -6.8 }, desk_c: { x: 19.2, z: -8.4 }, desk_f: { x: 19.55, z: -8.6, face: 'n' }, desk_l: { x: 18.4, z: -8.5, face: 'e' }, desk_r: { x: 20.3, z: -8.4, face: 'n' }, by_vat: { x: 15.9, z: -7.5, face: 'n' }, kitchen: { x: 25.2, z: -12, face: 'n' }, kitchen_c: { x: 22.4, z: -9.6 }, ay_look: { x: 21.2, z: -5.4, face: 'w' }, ay_look_c: { x: 19.9, z: -6.2 }, behind: { x: 23, z: -4, face: 'n' }, chair_side: { x: 17.6, z: -5.9, face: 'w' }, chair_c: { x: 17.6, z: -5.8 } }
let cab = null, roof = null, line = null, ducks = null, swap = null, cur = 'default', wet = null, extra = [], deskBits = null, bchair = null

const after = () => !!S.flags.c2_letter, dusk = () => !!S.flags.c2_boss && !S.flags.c2_done
const height = (x, z) => { let y = 0; const nz = Math.sin(x * .3) * .03 + Math.sin(z * .4 + x * .1) * .03; if (x < 1.6 && z < 1.2 && z > -21) { const r = Math.min(1, Math.max(0, (Math.abs(x - (RIDGE[0] + RIDGE[1]) / 2) - .8) / .35)), c = Math.min(1, Math.max(0, (Math.abs(z + 6.3) - .65) / .35)); y -= .16 * Math.min(1, (1.2 - z) / .8) * (x > -14.5 && x < 1 ? Math.min(r, c) : r) } if (z < -21) { const k = Math.min(1, (-21 - z) / 16); y -= 1.75 * k * k * (3 - 2 * k) + (z < -37 ? Math.min(1.5, (-37 - z) * .15) : 0) } return y + nz * (z > 1.2 && z < 7 || x > 3.5 && z > -18 ? 0 : 1) }

const def = {
  id: 'zhoucheng', place: 'zhoucheng', size: [72, 40], bounds: { x0: -29, x1: 27, z0: -13, z1: 4 }, camera: { dist: 16.5, pitch: 37, horizon: .255 }, wind: [1, 0, .45],
  name: (S, sp) => sp === 'ranfang_dusk' || S.flags.c2_xizhou && !S.flags.c2_done ? '周城' : '喜洲', sub: '稻田　染坊', points: P,
  tod: (S, sp) => { cur = sp; return S.ch >= 3 ? 'golden' : S.flags.c2_tie && !S.flags.c2_done ? 'dusk' : dusk() ? 'golden' : 'noon' },
  music: S => S.flags.c2_tea && !S.flags.c2_done ? 'ranfang_night' : S.flags.c2_xizhou && !S.flags.c2_done ? 'ranfang' : 'xizhou', amb: S => S.flags.c2_xizhou && !S.flags.c2_done ? 'yard' : 'field',
  spawns: { default: { x: 9, z: 3.6, face: 'n' }, xizhou: { x: -27.4, z: 3.4, face: 'n' }, road: { x: -31.5, z: 4, face: 'e' }, ranfang_dusk: { x: 15.2, z: -10.6, face: 'e' } },

  build(ctx) {
    const { THREE, kit, env, scene, eng } = ctx, { smoothstep: ss, fbm2 } = env, R = kit.makeRng(9), PL = (o, x, z, r = 0, y, s = 1) => kit.place(o, x, z, r, y ?? height(x, z), s)
    tuneTod(ctx, { golden: { light: [232, 33], lightCol: '#ffb56e', lightInt: 4.5, hemiInt: 2.15, sun: [348, 5.4], fogDen: .003 }, dusk: { hemiInt: 2, lightInt: 1.5, light: [240, 34], sun: [345, -1.5], fogDen: .0036 }, moon: { light: [205, 40], lightInt: 2, hemiInt: 1.5, sun: [352, 6], fogDen: .0042, fogStart: 28, mist: .24 }, noon: { fogDen: .0028 } }); eng.setTimeOfDay(eng.lights.name); ctx.height(height); extra = []; wet = null; veilOff(); datesOff(); touchOff()
    // ── 地 ──
    const road = [[-44, 4.2], [-30, 4], [-18, 3.5], [-6, 3.9], [4, 4.2], [12, 4], [24, 4.3], [44, 4]], yard = (x, z) => x > 4 && x < 32 && z < -.1 && z > -18.5
    const rice = (x, z) => x < 1.4 && x > -24.5 && z < .3 && z > -20
    scene.add(env.makeGround({ size: [140, 64], center: [0, -20], seg: .8, layers: ['grass', 'dirt', 'paddy', 'slab', 'gravel', 'sand', 'cobble'], apron: 0, tint: { paddy: '#e6c98a' }, splatRes: 3,
      splat: (x, z) => { const n = fbm2(x * .3, z * .3, 6, 3), r = env.distToPath(road, x, z), rp = 1 - ss(1.5, 2.1, r); if (yard(x, z)) return { slab: 1, cobble: ss(.55, .7, n) * .5, dirt: .08 }; if (z < -20) return { paddy: 1, grass: ss(.5, .62, n) * 1.2, sand: ss(-34, -38, z) }; if (rice(x, z)) return { paddy: 1, dirt: Math.abs(x + 5.8) < .8 || Math.abs(z + 6.3) < .6 ? 3 : .1, grass: Math.abs(x + 5.8) < .9 ? .8 : 0 }; return { grass: (1 - rp) * (1 - ss(.55, .75, n) * .6), dirt: ss(.5, .72, n) * .7 * (1 - rp) + rp * .4, gravel: rp * .5, slab: x > 2 && z > 0 && z < 6 ? .4 : 0 } } }))
    scene.add(env.makePath({ points: road, width: 3, mat: 'slab', edge: .35 }), env.makePath({ points: [[9, 4], [9, -.4]], width: 2.4, mat: 'slab', order: 1, edge: .2 }))
    scene.add(env.makeWater({ rect: { x: 0, z: -62, w: 190, d: 60 }, level: -1.55, seg: 3, reflect: false, height: (x, z) => z < -37 ? -4 : height(x, z) }), env.makeSky(), env.makeFarShore({ z: -210, y: -1.4, villages: 6, trees: 330 }), env.makeMountains({ height: [18, 118], snow: .55, seed: 11 }), env.makeClouds({ count: 6 }))
    // ── 稻田 ──
    const F = new Scatter(ctx); F.def('rice', o => goldRice(kit, o), { w: 5.3, d: 3.3, gap: .29 }, 3).def('sheaf', o => sheaf(kit, o), {}, 2).def('tree', kit.tree, { h: 5 }, 3).def('poplar', kit.poplar, { autumn: 1, h: 8 }, 2).def('veg', kit.crop, { kind: 'veg', w: 5, d: 3 }, 2).def('reed', kit.reeds, {}, 2).def('cos', kit.cosmos, {}, 3)
    for (let j = 0; j < 6; j++) { const z = -1.45 - j * 3.28 - (j > 1 ? .55 : 0) - (j === 1 ? -.05 : 0); for (const x of [-22, -16.6, -11.2, -7.0 - 2.2, -1.75]) { if (x === -9.2) { continue } F.put('rice', x + (x < -7 ? -.1 : -.1), z) } F.put('rice', x0(j), z) }
    function x0() { return -9.2 + .0 }
    for (let i = 0; i < 46; i++) { const x = -48 + R() * 96, z = -23 - R() * 11; F.put('sheaf', x, z, { rot: R() * 6, s: .9 + R() * .3, y: height(x, z) }) } for (let i = 0; i < 20; i++) { const x = -56 + i * 6 + R() * 3; F.put(i % 3 ? 'tree' : 'poplar', x, -34 + R() * 3.5, { y: height(x, -34), s: .8 + R() * .4, rot: R() * 6 }) } for (let i = 0; i < 24; i++) F.put('reed', -50 + i * 4.4 + R() * 2, -37.5, { y: -1.7, s: 1.3 })
    for (let i = 0; i < 40; i++) { const x = -33 + i * 1.7; F.put('cos', x, 7.3 + R() * 1.4, { y: 0, rot: R() * 6, s: .6 + R() * .3 }) } for (let i = 0; i < 9; i++) F.put('veg', -30 + i * 7.5, 11, { y: 0 })
    for (const k of F.kinds.values()) for (const t of k.list) if (k.args.gap) t.y = height(t.x, t.z)
    F.build(scene)
    scene.add(env.makeGrass({ area: { x: 0, z: 1, w: 74, d: 20 }, density: 4.5, height: .26, flowers: { density: .4, colors: ['#f0a9c4', '#f6efdc'] }, mask: (x, z) => { const r = env.distToPath(road, x, z); if (r < 1.7 || rice(x, z) && Math.abs(x + 5.8) > .9 || yard(x, z) || z < -.3 && x > 1.4 || Math.abs(x - 9) < 1.4 && z < 4 && z > -1) return 0; return ss(1.7, 2.4, r) * (.3 + .7 * ss(.35, .6, fbm2(x * .3, z * .3, 12, 2))) } }))
    // ── 静物 ──
    const L = [], add = (...a) => L.push(PL(...a))
    // 喜洲西头
    add(kit.shopFront({ sign: '喜洲粑粑', kind: 'noodle', w: 5.6, signStyle: 'red', banner: '粑粑' }), -29.4, -1.6); add(oven(kit), -27.6, 1.5); add(kit.longBench ? kit.longBench({}) : kit.stoneStool({}), -31.2, 1.7); add(kit.house({ w: 6, floors: 2, seed: 5, bougain: true }), -35.6, -2.4); add(kit.hackberry({ autumn: 1, s: .8 }), -25.6, -4.6)
    add(kit.standSign({ text: '本田不收割|供拍照', sub: '十块|躺下另算', style: 'paper' }), -21.2, 1.75, .15); add(kit.bicycle({ color: '#3f86b8' }), -24.2, 1.7, .4); add(kit.basket({ fill: 'rice', flat: true }), -17.4, 1.75); add(kit.basket({ fill: 'rice', flat: true, seed: 3 }), -16.3, 1.6); add(kit.bench({ len: 2.3 }), -2.45, .62, Math.PI); add(kit.pot({ kind: 'camellia' }), .1, .8); add(kit.signpost({ texts: [['周城　染坊', 'r'], ['环海路', 'l']] }), 2.4, 1.6)
    // 院墙、门楼、照壁
    for (const [x, w] of [[5.3, 3.4], [14.6, 8.2], [22.9, 8.2], [29.6, 5]]) add(kit.wall({ len: w, h: 1.35, seed: x | 0 }), x, 0); for (const z of [-4.2, -8.6, -13]) { add(kit.wall({ len: 4.4, h: 1.9, seed: -z | 0 }), 4, z + 2, Math.PI / 2); add(kit.wall({ len: 4.4, h: 2.2, seed: -z | 0 }), 32.2, z + 2, Math.PI / 2) } add(kit.wall({ len: 4.2, h: 2.2 }), 32.2, -15.2, Math.PI / 2)
    add(kit.zhaobi({ w: 6.6, h: 3.7, text: '清白传家' }), 8.3, -14.9); add(kit.house({ w: 6.2, seed: 8, old: true, couplet: '蓝出一缸水|花开千层布|耕读传家' }), 26.4, -15.6); add(kit.house({ w: 6, floors: 2, seed: 14 }), 33.5, -19.6); add(kit.house({ w: 5.4, seed: 21 }), 4, -21.6); add(kit.house({ w: 6, seed: 22, floors: 2 }), 11, -23.6); add(kit.house({ w: 5.6, seed: 24 }), 21, -23)
    // 晒台：上得去
    add(terrace(kit), 28.7, -6.6)
    // 缸、桌、盆
    for (const [x, z, s] of [[12.1, -8.5, 1.05], [14.2, -9.1, .68], [17, -8.6, 1.05]]) add(kit.dyeVat({ s, seed: x | 0, color: '#1b3a66', cloth: false }), x, z); add(new kit.Clay(5).box(.42, .16, .74, { c: '#8d8a80', l: 'rock', bev: .03 }).build('step'), 14.86, -9.1); /* 素芬垫脚的石头，不然手够不进缸 */ add(kit.dyeVat({ wood: false, s: .8, color: '#2c6a8a', cloth: false }), 10.4, -7.7); for (const [x, z, k] of [[7, -11.7, 'camellia'], [9.7, -11.7, 'orchid'], [13.2, -12, 'camellia'], [21, -12, 'camellia'], [22.6, -12.6, 'bamboo'], [30.8, -12, 'herb'], [5, -1.2, 'camellia'], [7, -1, 'succulent'], [11.6, -1, 'orchid']]) add(kit.pot({ kind: k, seed: x | 0, s: 1.25 }), x, z)
    add(kit.table({ w: 1.5, d: .8, props: 'letters' }), 19.7, -9.4); deskBits = deskThings(ctx); bchair = ctx.add(bambooChair(), ...CHAIR0, 1, { collide: false }); add(kit.stoneTable({ chess: false }), 20.8, -5.8); add(kit.teaSet({}), 20.8, -5.8, 0, .74); for (const [x, z] of [[19.6, -5.7], [22, -5.7], [20.8, -4.7]]) add(kit.strawStool({ seed: x | 0 }), x, z); add(kit.brazier({}), 22.4, -4.5); add(kit.basket({ fill: 'cloth' }), 18.4, -10.6); add(kit.basket({ fill: 'cloth', seed: 3 }), 11, -10.4); add(kit.well({}), 6.6, -5.6); add(kit.yardJunk({}), 30.4, -13); add(kit.bougainvillea({ h: 3.4, w: 2.6 }), 30.9, -1.1); add(kit.stoneLantern({}), 12.2, -12.6)
    add(kit.camelliaTree({ s: .9 }), 22.7, -11.6); add(kit.camelliaTree({ s: .7, seed: 4 }), 6, -9.4)
    const M = kit.mergeStatic(L, { chunk: 22 }); ctx.add(M, 0, 0, 0, 1, { y: 0 }); kit.addPlatforms(ctx, M)
    const gate = kit.gateHouse({ w: 4.2, h: 4, text: '杨家染坊' }); ctx.add(gate, 9, 0, 0, 1, { occluder: true })
    hall(ctx)
    // ── 布 ──
    const lateR = [[7.2, -3.6, 3, ['sky', 'deep', 'pale'], ['butterfly', 'flowers', 'rings'], 5], [13.6, -2.7, 3, ['mid', 'pale', 'indigo'], ['waves', 'dots', 'butterfly'], 2], [25.6, -2.6, 3, ['deep', 'sky', 'mid'], ['rings', 'net', 'flowers'], 7], [8.2, -7.9, 2, ['indigo', 'pale'], ['dots', 'strips'], 9]], sameR = [[7.2, -3.6, 3], [13.6, -2.7, 3], [24.6, -2.8, 3], [8.2, -7.9, 2], [26.8, -10.8, 3]].map(q => [...q, ['mid'], ['flowers'], 3])
    const hang = (L, show) => L.map(([x, z, n, colors, patterns, seed]) => { const o = ctx.add(kit.dyeRack({ n, colors, patterns, seed, w: 1.25, h: 1.75, y: 2.25 }), x, z, 0, 1, { occluder: z > -5, collide: show }); o.visible = show; return o })
    const now = hang(after() ? lateR : sameR, true); swap = null
    if (cur === 'ranfang_dusk' && !after()) { const next = hang(lateR, false); swap = () => { now.forEach(o => o.visible = false); next.forEach(o => o.visible = true); swap = null } }
    // 房顶晒台上和墙外竹竿上的长布
    for (const [x, z, c, p, h] of [[26.5, -8.6, 'pale', 'waves', 2.1], [28.6, -8.7, after() ? 'deep' : 'mid', 'butterfly', 2.1], [30.7, -8.6, after() ? 'sky' : 'mid', 'rings', 2]]) ctx.add(kit.dyeCloth({ color: c, pattern: p, h, y: 2.5, w: 1.7, solid: false }), x, z, 0, 1, { y: 2.3 })
    if (after() || cur === 'ranfang_dusk') { line = hangLine(ctx) } else line = null
    // ── 出入 ──
    ctx.walkable((x, z) => { if (z > 6.4 || z < -17.6) return false; if (x < 1.6 && z < .4) return Math.hypot(x + 5.8, z + 6.3) < 1.7 || Math.abs(x + 5.8) < .8 && z > -13 || Math.abs(x + 5.8) < 1.8 && z > -.5 || Math.abs(z + 6.3) < .6 && x > -14.6 && x < -5 || x < -25 && z > -.2; return true })
    ctx.trigger({ id: 'west', x: -35, z: 4, w: 1.6, d: 6 }); ctx.trigger({ id: 'yard_in', x: 9, z: -2, w: 2.4, d: 1.4 }); ctx.trigger({ id: 'field', x: -2.4, z: 2.2, w: 5.5, d: 2.6 })
    ctx.bench({ id: 'daotian', x: -2.45, z: .72, face: 'n', view: { pull: .9, x: -5, z: -2, dist: 16 } }); ctx.bench({ id: 'shaibu', x: 28.7, z: -5.2, y: 0, face: 'w', anim: 'sitGround', view: { pull: .9, x: 19, z: -8, dist: 19 } })
    // ── 能看的 ──
    ctx.interact({ id: 'look_zhaobi', x: 8.3, z: -13.6, r: 1.7, label: '看看', name: '照壁' }); ctx.interact({ id: 'look_rangang', x: 14.2, z: -8, r: 1.35, label: '看看', name: '染缸' })
    ctx.interact({ id: 'well', x: 6.6, z: -5.6, r: 1.6, label: '照照', name: '井', text: '井里有一小片天，一张脸，和一只漂着的蓝线头。' }); const desk = ctx.interact({ id: 'desk', x: 19.7, z: -8.8, r: 1.4, label: '看看', name: '那儿', text: '' }), deskText = () => after() ? '桌子空出来一大块。护手霜拆了，挤得很小心，只有一个小坑。' + (S.flags.c2_tea ? '边上倒扣着四只茶碗，碗底朝天，对得整整齐齐。' : '') : '账单、半个馒头、一盒没拆的护手霜、去年的日历。放在最上头的，是阿云的半个梨。'
    ctx.interact({ id: 'sign', x: -21.2, z: 1.75, r: 1.4, label: '看看', name: '牌子', text: '本田不收割，供拍照，十块。底下拿粉笔补了一行：麻雀免票。' }); ctx.interact({ id: 'oven', x: -27.6, z: 1.5, r: 1.6, label: '看看', name: '粑粑炉子', text: '上头一盘炭，下头一盘炭，饼在中间。烤粑粑的人说，急的是火，不是饼。' })
    // 这几样要等剧情走到才有；同一次进图里旗标会变，所以每帧看一眼，不能只在 build 里定
    const later = [[ctx.interact({ id: 'zharan', x: 12.1, z: -7.5, r: 1.6, label: '拿起', name: '白布' }), () => S.flags.c2_tie || S.flags.c2_done], [ctx.interact({ id: 'cabinet', x: HX, z: HZ - .6, r: 1.8, label: '打开', name: '柜子' }), after], [ctx.interact({ id: 'tea', x: 20.8, z: -5.5, r: 2.3, label: '坐下', name: '茶桌' }), () => S.flags.c2_tie && !S.flags.c2_tea]]
    const gateIt = () => { desk.text = deskText(); later.forEach(([it, ok]) => { it.on = !!ok() }) }; gateIt(); ctx.onUpdate(gateIt)
    if (S.cloths?.length) ctx.interact({ id: 'mycloth', x: 18.6, z: -6.7, r: 1.4, label: '看看', name: '晾着的布' })
    // ── 人 ──
    const N = o => ctx.npc(o)
    if (cur !== 'ranfang_dusk' || after()) { const s = N({ id: 'sufen', char: 'sufen', name: '素芬', ...(after() ? { x: 18.3, z: -7.3, face: 's' } : { x: 14.75, z: -9.1, y: .16, face: 'w', solid: false }) }); if (!after()) { s.setIdle('vat'); const u = ctx.onUpdate(() => { if (Math.hypot(s.x - 14.75, s.z + 9.1) > .12) { s.yOff = 0; s.setIdle('work'); u?.() } }) } }   /* 离开缸边就不再伸着手 */ else { const s = N({ id: 'sufen', char: 'sufen', name: '素芬', ...P.threshold, solid: false }); s.play('sit', { loop: true, seat: .3 }) }
    N({ id: '二叔', char: 'duansanye', name: '二叔', x: -20, z: 2, face: 's' }); const cook = N({ id: 'cook', char: 'villager2', x: -27.6, z: .55, face: 's', talk: false }); cook.setIdle('work')
    const q1 = N({ id: 'q1', char: 'tourist2', x: -26.3, z: 2.1, face: 'w', talk: false }), q2 = N({ id: 'q2', char: 'tourist4', x: -25.4, z: 2.3, face: 'w', talk: false }), v1 = N({ id: 'v1', char: 'villager4', x: -10, z: 4.6, talk: false }), v2 = N({ id: 'v2', char: 'villager1', x: 20, z: 4.4, talk: false }); q2.setIdle('phone')
    stroll(ctx, v1, [[-22, 4.6, .5], [3, 4.8, 1]]); stroll(ctx, v2, [[31, 4.5, 1], [12.4, 3.2, 2, 'n']], { speed: .9 }); murmurs(ctx, 'bark_xizhou', [q1, q2, v1]); murmurs(ctx, 'bark_zhoucheng', [v2])
    if ((S.flags.c2_xizhou || S.ch === 2) && !dusk() || S.flags.c2_done) { // 婚纱照
      N({ id: '摄影师', char: 'tourist3', name: '摄影师', x: -12.2, z: 2.4, face: 'n' }).setIdle('phone'); N({ id: '新郎', char: 'tourist2', opts: { palette: 3 }, name: '新郎', x: -12.9, z: .9, face: 'e', talk: false }); const b = N({ id: '新娘', char: 'tourist1', name: '新娘', x: -11.7, z: .9, face: 'w', talk: false }); b.char.attach('head', veil(kit)) }
    N({ id: 'cat_landian', char: 'cat', opts: { color: 'blue' }, x: 10.9, z: -6.5, face: 's' }); N({ id: 'cat_daoshu', char: 'cat', opts: { color: 'tortie' }, x: -11.6, z: -6.3, face: 'n' })
    if (S.ch === 2) skit(ctx, 'skit_name', 'xiaoman', -14, 4, 2.4, 'c2_xizhou && !c2_sufen')
    // 鸭子：路边的小水塘
    const pd = puddle(THREE, 2); ctx.add(pd, -8.8, 6.1, 0, 1.7, { y: .05, collide: false }); ducks = Array.from({ length: 7 }, (_, i) => { const m = duck(kit, THREE, i === 6 ? 1.05 : .95 + i % 3 * .05); ctx.add(m, 0, 0); m.userData.i = i; return m })
    ctx.onUpdate((dt, t) => ducks.forEach((m, i) => { const a = t * .12 + i * .52, r = i === 6 ? 2.7 : 2.1 + .25 * Math.sin(i * 3), x = -8.8 + Math.cos(a) * r, z = 6.0 + Math.sin(a) * r * .32; m.position.set(x, .04, z); m.rotation.y = Math.atan2(-Math.sin(a) * r, Math.cos(a) * r * .32) + (i === 6 ? .5 * Math.sin(t * 5) : 0); m.userData.waddle(t * 7 + i, i === 6 ? 1.6 : .8) }))
    // 炊烟、炉子的烟
    let sm = 0; ctx.onUpdate(dt => { if ((sm -= dt) < 0) { sm = .5; eng.fx.burst('smoke', { x: 28, y: 5.2, z: -15.6 }, { n: 1, scale: 1.4 }); eng.fx.burst('smoke', { x: -27.6, y: 1.5, z: 1.5 }, { n: 1, scale: .7 }) } })
    // 走进堂屋：屋顶淡开，看得见柜子
    let fade = 1; ctx.onUpdate(dt => { const p = eng.player, inn = p.z < HZ + 2.4 && Math.abs(p.x - HX) < 5 || roof.userData.force; const w = inn ? 0 : 1; if (fade !== w) { fade += Math.sign(w - fade) * Math.min(Math.abs(w - fade), dt * 2.2); roof.userData.setFade(fade); roof.visible = fade > .01 } })
    cab.userData.setLit(after() || S.ch > 2)
  },

  on: {
    enter: [{ scene: 'ch2_xizhou', if: 'c2_stop && !c2_xizhou' }, { scene: 'ch2_cabinet', if: 'c2_boss && !c2_letter' }],
    trigger: {
      yard_in: { scene: 'ch2_sufen', if: 'c2_xizhou && !c2_sufen' }, field: { scene: 'ch2_night', if: 'c2_tea && !c2_done' },
      west: g => { if (S.flags.c2_done || !S.flags.c2_stop) return g.gotoMap('erhai_road', 'east'); g.ui.toast(S.flags.c2_letter ? '天都要黑了，明天再走' : '信还没送呢'); return g.eng.player.moveTo(-32, 4) },
    },
    talk: {
      sufen: [{ scene: 'ch2_sufen', if: 'c2_xizhou && !c2_sufen' }, { scene: 'ch2_tie', if: 'c2_letter && !c2_tie', once: true }, { scene: 'npc_sufen_5', if: 'ch>=5' }, { scene: 'npc_sufen_4', if: 'ch>=4 && !c4_luo' }, 'npc_sufen_2'],
      二叔: 'npc_erge_2', 摄影师: { scene: 'side_xiezhen', once: false },
    },
    interact: {
      tea: { scene: 'ch2_tea', if: 'c2_tie && !c2_tea' },
      zharan: async g => { let r; do { r = await g.minigame('zharan'); if (S.flags.cloth_n === 1) g.ui.toast('你的布晾在院里了。图鉴的「布」页也能看') } while (r?.again); reline(g) },
      mycloth: g => gallery(g),
      cabinet: async g => { const n = S.cloths?.length, i = await g.ui.choice('一格一天。', ['随手拉开一格', ...(n ? ['看看自己扎的'] : []), '关上']); if (i === 0) await drawer(g); else if (n && i === 1) await gallery(g) },
    },
  },

  calls: {
    ...handCalls, ...touchCalls,
    xizhou_cast: g => { g.eng.npcs.get('q1')?.teleport(-25.6, 1.9, 'w'); g.eng.npcs.get('q2')?.teleport(-24.7, 2.1, 'w'); place(g, { zhouyi: [-27.2, 3.5, 'w'], xiaoman: [-28.5, 3.3, 'e'], ayun: [-25.8, 3.7, 'w'] }, { x: -26.9, z: 3.5, dist: 14.5 }); pocketLetter(g, true) },
    /** 往「那儿」又放了一样：pear 半个梨 / bowl 一碗饭 */
    desk_add: (g, what) => { if (deskBits?.[what]) deskBits[what].visible = true },
    /** 信从围裙口袋里拿出来了 */
    pocket_out: g => pocketLetter(g, false),
    ducks: g => { g.eng.npcs.get('v1')?.teleport(-19, 4.8, 'w'); place(g, { zhouyi: [-9.6, 4.5, 's'], xiaoman: [-8.3, 4.4, 's'], ayun: [-6.6, 4.3, 's'] }, { x: -8.6, z: 4.4, dist: 13 }) },
    yard_cast: async g => { await g.ui.fade('out', .4); place(g, { zhouyi: [13.2, -6.5, 'n'], xiaoman: [15.2, -6.9, 'n'], ayun: [17.6, -6.3, 'w'] }, { x: 15.2, z: -7.4, dist: 15 }) },
    chair: g => carryChair(g),
    burn_jiama: g => burnJiama(g, { x: 15.2, z: -7.6 }),
    dusk_cast: g => { roof.userData.force = true; place(g, { zhouyi: [14.9, -11.1, 'e'], xiaoman: [15.9, -11.0, 'e'], ayun: [19.6, -11, 'w'] }, { x: HX, z: HZ + 2.6, dist: 12.5 }) },
    sufen_in: async g => { const s = g.stage.find('sufen'); if (!s) return; s.unhold(); s.yOff = 0; await g.stage.move('sufen', ['@inroom', 'walk']); s.play('work', { loop: true }) },
    cabinet_open: async g => { g.stage.move('zhouyi', [String(HX + 2), String(HZ + .7), 'walk']).then(() => g.stage.find('zhouyi')?.face(-2.6)); g.stage.find('sufen')?.unhold(); await cabinetOpen(g, cab, { x: HX - .2, z: HZ - .9 }) },
    color_drain: async g => { datesOff(); const T = stagecraft(g); wet?.removeFromParent(); g.stage.move('zhouyi', ['@vat', 'walk']); colorDrain(g); T.cam({ x: 14.6, z: -8.4 }, { dist: 14, time: 3.2 }); await T.wait(2.4) },
    /** 素芬把今天的布头挂上绳子 */
    hang_wet: async g => { const T = stagecraft(g); await Promise.all([g.stage.move('sufen', ['@rope', 'walk']), g.stage.move('xiaoman', ['@rope2', 'walk']), g.stage.move('ayun', ['20', '-7.4', 'walk'])]); const a = g.stage.find('sufen'); handCalls.hand(g, 'sufen', 'cloth', 1.3); await T.wait(.7); wet = rag(g.eng.ctx, { base: '#3f97e2', plain: true, s: 20 }, .85); g.eng.ctx.add(wet, 17.4, -7.75, 0, 1, { y: 1.98, collide: false }); T.sfx('cloth'); roof.userData.force = false },
    color_returns: g => { setTimeout(() => swap?.(), g.opts.fast ? 0 : 5200); return colorReturns(g, { x: 17.4, y: 1.6, z: -7.75 }, [{ x: 22.7, y: 2.4, z: -11.2, c: '#e0433a' }, { x: 13.2, y: 1, z: -12, c: '#e0433a' }, { x: 21, y: 1, z: -12, c: '#f2b8c6' }, { x: 6, y: 2, z: -9, c: '#e0433a' }, { x: 9, y: 2.6, z: -.5, c: '#e85f96' }]) },
    tie_cast: async g => { await g.ui.fade('out', .4); place(g, { zhouyi: [15.7, -6.9, 'e'], xiaoman: [11.7, -6.3, 'w'], ayun: [19.4, -6.2, 'w'], sufen: [17, -7.0, 'w'] }, { x: 15.4, z: -7.2, dist: 13.5 }); await g.ui.fade('in', .6) },
    /** 素芬在小缸的缸沿上坐下 / 站起来 */
    vat_sit: g => { const s = g.stage.find('sufen'); if (!s) return; s.teleport(14.02, -8.72, .5); s.play('sit', { loop: true, seat: .6 }) },
    vat_up: g => { const s = g.stage.find('sufen'); if (!s) return; s.unhold(); s.teleport(13.75, -8.3, .5) },
    /** 他扎的那块布，举在大家眼前 */
    tie_show: g => { tieOff(); const c = S.cloths?.at(-1); if (!c || g.opts.fast) return; const cv = paintCloth(c, 384), w = Math.min(innerWidth * .62, innerHeight * .4); cv.style.cssText = `position:absolute;left:50%;top:calc(8vh + var(--st,0px));width:${w}px;height:${w}px;margin-left:${-w / 2}px;z-index:13;pointer-events:none;transform:rotate(-2deg);box-shadow:0 12px 26px rgba(20,10,4,.5);transition:opacity .6s,transform .8s`; g.ui.root.append(cv); shown = cv },
    tie_hide: g => { tieOff(); reline(g) },
    tea_cast: async g => { await g.ui.fade('out', .5); g.eng.setTimeOfDay('dusk', 0); place(g, { zhouyi: [19.6, -5.7, 'e'], xiaoman: [22, -5.7, 'w'], ayun: [18.5, -7.1, 'e'], sufen: [20.6, -7.2, 's'] }, { x: 20.4, z: -7, dist: 12.4 }); for (const i of ['zhouyi', 'xiaoman']) sit(g, i, .33); await g.ui.fade('in', .8) },
    /** 田边夜里：两张背影，一把伞，月亮在湖上 */
    night_cast: g => { place(g, { zhouyi: [-5.4, 3.3, 'e'], xiaoman: [.3, 2.7, 'w'], ayun: [P.field.x, P.field.z, 'n'] }, null); const e = g.eng; e.fx.weather('fireflies', .16, 3); e.cam.focus({ x: -3.4, z: -.6 }, { dist: 15.4, pitch: 32, horizon: .36, time: .01 }); g.eng.npcs.get('sufen')?.teleport(12, -3, 's'); for (const id of ['摄影师', '新郎', '新娘', '二叔', 'v1', 'v2']) { const a = e.npcs.get(id); if (a) a.visible = false } },
    /** 两个人一人绕椅子一头，走到正面坐下 */
    night_walk: async g => { if (g.opts.fast) return; const T = stagecraft(g), go = (id, p, w) => T.wait(w).then(() => g.stage.find(id)?.seatAt({ x: p.x, z: p.z, face: 'n' }, { speed: 1.9 })).then(() => sit(g, id, .43, p)); await Promise.race([Promise.all([go('xiaoman', P.bench2, 0), go('zhouyi', P.bench, .7)]), T.wait(9)]) },
    /** 她站起来，从自己那头绕出去 */
    night_up: g => { const a = g.stage.find('xiaoman'); if (!a) return; a.unhold(); a._seat = { x: a.x, z: a.z, face: 'n' } },
    /** 镜头慢慢放远，像多看了一会儿 */
    night_sit: g => { sit(g, 'zhouyi', .43, P.bench); sit(g, 'xiaoman', .43, P.bench2); g.eng.cam.focus({ x: -3.2, z: -1.6 }, { dist: 14.4, pitch: 30, horizon: .37, time: g.opts.fast ? .01 : 9 }) },
    night_gust: g => { g.eng.setWind(.35, -1, 1.35, 1.2); g.audio.sfx('gust', { vol: .5 }); setTimeout(() => g.eng.setWind(1, -.2, .35, 4), g.opts.fast ? 0 : 2600) },
  },
}
export default def

// ───────── 演出小工具 ─────────
/** 竹椅：座高 .42，面朝 +z。平时靠在南墙根 */
const CHAIR0 = [17.6, -.95, Math.PI], CHAIR1 = [19.06, -4.72]
function bambooChair() {
  const A = '#b7b05a', B = '#7d7a38', C = '#d2cb86', L = [], rod = (r, h, p, rot, c = A) => L.push([GEO.cyl(r, r, h, 8), c, { p, r: rot }]), knot = (r, p, rot) => L.push([GEO.cyl(r * 1.18, r * 1.18, .014, 8), B, { p, r: rot }]), X = [0, 0, Math.PI / 2], Z = [Math.PI / 2, 0, 0]
  for (const s of [-1, 1]) {
    rod(.021, .43, [s * .19, .215, .18]); rod(.021, .92, [s * .19, .458, -.205], [-.06, 0, 0]); for (const y of [.13, .3]) { knot(.021, [s * .19, y, .18]); knot(.021, [s * .19, y, -.186], [-.06, 0, 0]) } knot(.021, [s * .19, .66, -.217], [-.06, 0, 0])
    rod(.017, .4, [s * .19, .405, -.005], Z); rod(.012, .38, [s * .19, .17, -.005], Z)
  }
  for (const z of [.18, -.19]) { rod(.019, .42, [0, .405, z], X); rod(.012, .38, [0, z > 0 ? .19 : .15, z], X) }
  for (let i = 0; i < 11; i++) rod(.0165, .39, [0, .424, .165 - i * .033], X, i % 3 ? C : '#c2ba6c')                        // 竹条椅面
  rod(.021, .44, [0, .905, -.232], X); rod(.014, .38, [0, .6, -.213], X); for (let i = -3; i <= 3; i++) rod(.0105, .3, [i * .046, .755, -.222], [-.06, 0, 0], i % 2 ? C : A)
  return lump(L, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55 }))
}
/** 罗总走到墙边，端起竹椅走回来放下，掏手帕擦一遍椅面，再把椅子转向阿云 */
async function carryChair(g) {
  const T = stagecraft(g), a = g.stage.find('luozong'), c = bchair; if (!c) return
  const map = g.eng.mapRoot, root = c.parent, y1 = g.eng.nav.heightAt(CHAIR1[0], CHAIR1[1]), rest = () => { if (c.parent !== root) root.attach(c); c.position.set(CHAIR1[0], y1, CHAIR1[1]); c.rotation.set(0, -.45, 0) }
  if (!a?.char || T.fast) return rest()
  const ch = a.char, old = ch.hook, go = async (x, z, o, sec) => { if (await Promise.race([a.moveTo(x, z, o), T.wait(sec).then(() => 0)]) !== true && g.eng.mapRoot === map) a.teleport(x, z) }
  c.rotation.reorder('YXZ')
  let grip = 0, lean = 0, wipe = 0, t = 0
  // 只管上半身：grip 两手端着椅子；lean 弯腰；wipe 右手攥着手帕在椅面上来回
  ch.hook = (P, dt, cl) => { old?.(P, dt, cl); t += dt; const L = (k, v, w) => { P[k] += (v - P[k]) * w }
    P.hrx += (9 + 9 * wipe) * lean; P.sx += (15 + 8 * wipe) * lean; P.cx += (13 + 6 * wipe) * lean; P.nx += (6 - 10 * wipe) * lean; P.hz -= .03 * lean; P.hy -= .045 * wipe
    for (const s of 'LR') { L('k' + s, 1, grip); L('t' + s + 'x', .165, grip); L('t' + s + 'y', -.035 - .05 * lean, grip); L('t' + s + 'z', .215, grip); L('p' + s + 'x', .8, grip); L('p' + s + 'y', -.7, grip); L('p' + s + 'z', -.3, grip); L('g' + s, 50, grip) }
    if (wipe) { L('kR', 1, wipe); L('tRx', -.015 + .055 * Math.sin(t * 9), wipe); L('tRy', .005 + .02 * Math.cos(t * 4.5), wipe); L('tRz', .262, wipe); L('pRx', .9, wipe); L('pRy', -.3, wipe); L('pRz', -.4, wipe); L('gR', 24, wipe) } }
  try {
    T.cam({ x: 17.7, z: -3.9 }, { dist: 12, time: 1.3 })
    await go(CHAIR0[0], CHAIR0[1] - .56, { speed: 2.9 }, 4); a.face('s'); a.play('idle', { loop: true })
    await T.tween(.35, k => { lean = k; grip = k }); T.sfx('step_wood', { vol: .35 })
    a.obj.attach(c); const p0 = c.position.clone(), r0 = c.rotation.y, turn = Math.atan2(Math.sin(Math.PI - r0), Math.cos(Math.PI - r0))
    await T.tween(.4, k => { lean = 1 - k; c.position.set(p0.x * (1 - k), p0.y + (.36 - p0.y) * k, p0.z + (.43 - p0.z) * k); c.rotation.set(.12 * k, r0 + turn * k, 0) })
    a.unhold(); T.cam({ x: 18, z: -5.4 }, { dist: 11, time: 1.8 })
    await go(CHAIR1[0] + .46, CHAIR1[1], { speed: 2.3 }, 5); a.face('w'); a.play('idle', { loop: true }); await T.wait(.35)
    root.attach(c); const q = c.position.clone(), ry = c.rotation.y, rx = c.rotation.x
    await T.tween(.4, k => { lean = k; c.position.set(q.x + (CHAIR1[0] - q.x) * k, q.y + (y1 - q.y) * k, q.z + (CHAIR1[1] - q.z) * k); c.rotation.set(rx * (1 - k), ry, 0) }); T.sfx('step_wood', { vol: .6 })
    await T.tween(.3, k => { grip = 1 - k; lean = 1 - .7 * k })
    handCalls.hand(g, 'luozong', 'white', 2.6, 'keep'); await T.tween(.3, k => { wipe = k; lean = .3 + .7 * k }); T.sfx('cloth', { vol: .35 })
    await T.wait(.8); T.sfx('cloth', { vol: .25 }); await T.wait(.7); await T.tween(.35, k => { wipe = 1 - k; lean = 1 - k }); handCalls.hand_off(g, 'luozong')
    const r1 = c.rotation.y, d = Math.atan2(Math.sin(-.45 - r1), Math.cos(-.45 - r1)); await T.tween(.35, k => { c.rotation.y = r1 + d * k }); T.sfx('step_wood', { vol: .35 })
  } finally { ch.hook = old; a.unhold(); rest() }
}
/** 「那儿」桌上的东西：半个馒头、一盒没拆的护手霜、手机、去年的日历；梨和饭是后来放上去的 */
function deskThings(ctx) {
  const X = 19.7, Z = -9.4, Y = .745, at = (parts, dx, dz, r = 0) => { const m = lump(parts); ctx.add(m, X + dx, Z + dz, r, 1, { y: Y, collide: false }); return m }
  at([[GEO.ball(.075, 12), '#fbf5e6', { p: [0, .035, 0], s: [1, .72, .8] }], [GEO.cyl(.1, .07, .018, 16), '#dfe6e8', { p: [0, .006, 0] }]], -.56, .2)
  at([[GEO.box(.17, .07, .07), '#7fb58a', { p: [0, .035, 0] }], [GEO.box(.1, .072, .072), '#f6f3ea', { p: [0, .035, 0] }]], -.52, -.16, .3)
  at([[GEO.box(.1, .014, .19), '#23262c', { p: [0, .02, 0] }], [GEO.box(.086, .004, .17), '#8fd0ff', { p: [0, .029, 0] }]], .28, .24, -.25)
  at([[GEO.box(.24, .2, .02), '#f7f1e2', { p: [0, .11, 0], r: [-.28, 0, 0] }], [GEO.box(.24, .05, .024), '#c8402f', { p: [0, .195, -.025], r: [-.28, 0, 0] }]], .6, -.2, -.2)
  const on = !!S.flags.c2_sufen && !after()
  const pear = at([[GEO.ball(.055, 10), '#d9c25a', { p: [0, .035, 0], s: [1, .7, 1] }], [GEO.ball(.034, 8), '#d9c25a', { p: [.055, .028, 0], s: [1, .8, 1] }], [GEO.cyl(.04, .04, .006, 12), '#f8f1d2', { p: [0, .068, 0] }]], -.3, .28)
  const bowl = at([[GEO.cyl(.11, .06, .085, 16), '#e9e2cf', { p: [0, .045, 0] }], [GEO.ball(.098, 12), '#fdfaf0', { p: [0, .085, 0], s: [1, .55, 1] }], [GEO.box(.09, .03, .05), '#6f9a4a', { p: [.02, .135, .01] }], [GEO.cyl(.005, .005, .26, 5), '#8a5a34', { p: [.06, .12, .05], r: [0, .4, 1.35] }]], .52, .2)
  // 周逸洗好的几只茶碗，倒扣成一摞
  const cup = (y, x = 0) => [[GEO.cyl(.05, .088, .062, 18), '#e6dfcb', { p: [x, y + .031, 0] }], [GEO.cyl(.034, .034, .014, 14), '#cfc6ad', { p: [x, y + .067, 0] }], [GEO.cyl(.089, .089, .008, 18), '#3f6fa3', { p: [x, y + .008, 0] }]]
  const cups = at([...cup(0), ...cup(.045), ...cup(.09), ...cup(0, .2)], -.12, .24, .2); cups.visible = !!S.flags.c2_tea
  pear.visible = bowl.visible = on; return { pear, bowl, cups }
}
/** 小满围裙口袋里露出来的信封角（这场戏完了自己收走） */
let corner = null
function pocketLetter(g, on) {
  corner?.off(); corner = null; const c = on && g.stage.find('xiaoman')?.char; if (!c) return
  const m = lump([[GEO.box(.1, .085, .008), '#e9dcc0', { r: [-.12, .1, .3] }]]); m.position.set(.06, .03, .125); c.attach?.('hips', m)
  const un = g.eng.onUpdate(() => { if (!g.story.running) corner?.off() }); corner = { off() { un(); m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); corner = null } }
}
/** 一次摆好几个人；cam 给了就把镜头也放过去 */
function place(g, who, cam) {
  const e = g.eng; if (who.zhouyi) { const [x, z, f] = who.zhouyi; e.player.unhold?.(); e.player.yOff = 0; e.player.teleport(x, z, f) }
  for (const id in who) { if (id === 'zhouyi') continue; const a = g.stage.find(id), [x, z, f] = who[id]; if (!a) continue; a.free = true; a.unhold?.(); a.yOff = 0; a.setIdle?.('idle'); a.teleport(x, z, f) }
  if (cam) { e.cam.follow(e.player.obj, true); e.cam.focus({ x: cam.x, z: cam.z }, { dist: cam.dist, time: .01 }) }
}
let shown = null
const tieOff = () => { const c = shown; shown = null; if (!c) return; c.style.opacity = 0; c.style.transform = 'translateY(30px) scale(.6)'; setTimeout(() => c.remove(), 800) }
function sit(g, id, seat, p) { const a = g.stage.find(id); if (!a) return; if (p) a.teleport(p.x, p.z, p.face); a.play('sit', { loop: true, seat }) }
const DRAWER = ['"零六年七月。她考了双百，买了西瓜。天热。"', '"零九年正月。下霜，手裂了。蓝得脆。"', '"一三年春。山茶开得早。她说要去深圳看海，我说洱海不是海？"', '"一八年十月。订单五十条，都要不一样的。高兴。"', '"二一年中秋。月亮好。多染了一块，没地方寄。"', '"二二年谷雨。没下雨。"', '"九八年腊月。她会笑了。对着缸笑。"', '"二五年立夏。她骂了我一天。晚上饭多煮了半升，吃完了。"']
async function drawer(g) { const n = S.flags.drawer_n || 0; S.flags.drawer_n = n + 1; g.audio.sfx('door_open', { vol: .3 }); await g.ui.dialog.narrate(DRAWER[n % DRAWER.length]); await g.ui.dialog.close() }

// ───────── 件 ─────────
/** 堂屋：正面敞着，后墙一整面柜子。屋顶单独一件，走进去就淡开 */
function hall(ctx) {
  const { THREE, kit } = ctx, W = 9.4, D = 4.6, c = new kit.Clay(31), wall = '#ece6d8', H = 3.35
  c.box(W + .5, FY, D + .9, { p: [0, 0, .25], c: '#b9b2a2', l: 'rock', bev: .04 }); c.box(W - .2, .02, D - .1, { p: [0, FY, 0], c: '#a5744a', l: 'plank', uv: .7, bev: 0 }); c.box(3.6, FY / 2, .5, { p: [0, 0, D / 2 + .94], c: '#c4bdac', l: 'rock', bev: .03 }); c.deck(0, .25, W + .5, D + .9, FY, undefined, 0, 'wood'); c.deck(0, D / 2 + .94, 3.6, .5, FY / 2, undefined, 0, 'stone')
  c.box(W, H, .22, { p: [0, FY, -D / 2 + .05], c: '#d9cfb8', l: 'plaster' }); for (const s of [-1, 1]) { c.box(.24, H, D, { p: [s * (W / 2 - .05), FY, 0], c: wall, l: 'plaster' }); c.hit('box', s * (W / 2 - .05), 0, .3, D) } c.hit('box', 0, -D / 2, W, .3)
  c.box(3.4, .1, .16, { p: [0, FY, D / 2 - .12], c: '#6b442c', l: 'wood' })                                    // 门槛
  for (const x of [-W / 2 + .25, -1.85, 1.85, W / 2 - .25]) { kit.columnP(c, x, D / 2 - .1, H, { y: FY, color: '#7a3b26', r: .12 }); c.hit('circle', x, D / 2 - .1, .16) }
  // 两边的格子门折到柱子旁，中间敞着
  for (const s of [-1, 1]) for (const k of [0, 1]) c.at([s * (2.1 + k * .62), FY, D / 2 - .2 - k * .02], [0, s * (.25 + k * .1), 0], () => { c.box(.58, 2.3, .06, { c: '#7d4a2e', l: 'wood', bev: .01 }); for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) c.box(.12, .2, .07, { p: [(i - 1) * .16, 1 + j * .24, 0], c: '#f0e2bf', g: .7, e: .05, bev: 0 }) })
  for (const s of [-1, 1]) c.hit('box', s * 2.42, D / 2 - .21, 1.2, .24)                                   // 折起来的格子门也是实的，人得从中间走
  c.box(.5, .42, .5, { p: [3.7, FY, .9], c: '#8a5c38', l: 'wood' }); c.box(1.1, .75, .5, { p: [-3.7, FY, 1], c: '#7d4a2e', l: 'wood' }); kit.potP(c, { p: [-3.7, FY + .75, 1], s: .8, kind: 'orchid' }); c.light(0, 2.7, .6, '#ffb765', 1.5, 7); kit.lanternP(c, { p: [-3, H + .1, .7], s: .8, drop: .3, color: '#f0c46a' })
  const b = c.build('hall'); ctx.add(b, HX, HZ, 0, 1, { y: 0 }); kit.addPlatforms(ctx, b)
  const r = new kit.Clay(32); r.box(W, .3, .2, { p: [0, FY + H - .55, D / 2 - .1], c: '#7a3b26', l: 'wood' }); for (let i = 0; i < 22; i++) r.box(.03, .34, .05, { p: [(i / 21 - .5) * (W - .4), FY + H - .9, D / 2 - .1], c: '#8a5c38', bev: 0 }); r.box(W, .05, .08, { p: [0, FY + H - .92, D / 2 - .1], c: '#8a5c38', l: 'wood' }); kit.gableRoofP(r, { w: W, d: D, y: FY + H, rise: 1.6 }); kit.boardP(r, '染', { p: [0, FY + H - .35, D / 2 + .1], w: .8, h: .62, style: 'dark' })
  for (const x of [-3, 3]) kit.lanternP(r, { p: [x, FY + H - .1, D / 2 + .5], s: .9, drop: .25 }); roof = r.build('hallRoof'); kit.makeFadable(roof); ctx.add(roof, HX, HZ, 0, 1, { y: 0 })
  cab = makeCabinet(ctx); ctx.add(cab, HX, HZ - D / 2 + .42, 0, 1, { y: FY })
}
/** 晒台：平顶小屋，外楼梯 */
function terrace(kit) {
  const c = new kit.Clay(6), H = 2.3, W = 5.6, D = 4.6; c.box(W, H, D, { p: [0, 0, 0], c: '#ece6d8', l: 'plaster', bev: .04 }); c.box(W + .2, .12, D + .2, { p: [0, H - .1, 0], c: '#b7ae9c', l: 'rock' }); c.box(W + .05, .5, .05, { p: [0, .02, D / 2 + .01], c: '#9a9488', l: 'rock' }); c.at([1.2, 0, D / 2 + .02], () => { c.box(1, 1.8, .05, { c: '#6b442c', l: 'wood' }) }); c.box(1, .8, .05, { p: [-1, 1, D / 2 + .02], c: '#7d4a2e', l: 'wood' }); c.box(.8, .6, .06, { p: [-1, 1.1, D / 2 + .02], c: '#ffe6b0', g: 1.4, bev: 0 })
  for (const [x, z, w, d] of [[0, D / 2, W, .12], [W / 2, 0, .12, D], [0, -D / 2, W, .12]]) { c.box(w, .42, d, { p: [x, H, z], c: '#e4ddcd', l: 'plaster', bev: .02 }); c.hit('box', x, z, w, d) }
  const n = 8, rh = H / n; for (let i = 0; i < n; i++) { const x = -W / 2 - .3 - i * .42, y = H - rh * (i + 1); if (y > .05) c.box(.44, y, 1.3, { p: [x + .02, 0, -1.2], c: '#b7ae9c', l: 'rock', bev: .02 }) } c.deck(0, 0, W, D, H, undefined, 0, 'stone'); for (let i = 0; i < n - 1; i++) c.deck(-W / 2 - .28 - i * .42, -1.2, .46, 1.3, H - rh * (i + 1), undefined, 0, 'stone')
  c.hit('box', 0, D / 2 + .15, W, .1); c.hit('box', -W / 2 - .06, .95, .1, D - 1.9); for (const z of [-1.9, -.5]) c.hit('box', -W / 2 - 1.6, z, 3, .08)
  kit.potP(c, { p: [2.3, H, 1.8], s: 1.1, kind: 'herb' }); kit.potP(c, { p: [-2.2, H, 1.8], s: 1, kind: 'succulent' }); return c.build('terrace')
}
function sheaf(kit, { seed }) { const c = new kit.Clay(seed); for (let i = 0; i < 7; i++) { const a = i * .9; c.tube([[Math.cos(a) * .34, 0, Math.sin(a) * .34], [Math.cos(a) * .08, .6, Math.sin(a) * .08], [Math.cos(a) * .22, .98, Math.sin(a) * .22]], .085, 4, { c: i % 2 ? '#d9b765' : '#c49a45' }) } return c.build('sheaf') }
/** 喜洲粑粑炉子：下一层炭、中间饼、上一层炭 */
function oven(kit) { const c = new kit.Clay(5); c.hit('circle', 0, 0, .62); c.lathe([[.5, 0], [.56, .1], [.5, .62], [.56, .68], [.54, .74]], 18, { c: '#6d5648', l: 'plaster' }); c.lathe([[0, .7], [.5, .7]], 18, { c: '#ff7a2c', g: 2.2, e: .35 }); c.lathe([[.0, .8], [.54, .8], [.57, .86]], 18, { c: '#38322e', ro: .5 }); for (let i = 0; i < 5; i++) { const a = i * 1.257; c.blob(.15, .045, .15, { p: [Math.cos(a) * .3, .88, Math.sin(a) * .3], c: '#e2a24a', noise: .05, seg: 18 }); for (let k = 0; k < 9; k++) { const q = k * 2.4 + i, d = Math.sqrt(k / 9) * .11; c.blob(k % 3 ? .017 : .026, .008, k % 3 ? .01 : .022, { p: [Math.cos(a) * .3 + Math.cos(q) * d, .924 - d * d * 1.6, Math.sin(a) * .3 + Math.sin(q) * d], r: [0, q, 0], c: k % 3 ? (k % 2 ? '#5f8f35' : '#86ad4c') : '#a5642a', seg: 6 }) } } for (const a of [0, 2.1, 4.2]) c.tube([[Math.cos(a) * .54, .8, Math.sin(a) * .54], [Math.cos(a) * .54, 1.24, Math.sin(a) * .54]], .018, 4, { c: '#38322e' }); c.lathe([[0, 1.22], [.5, 1.22], [.56, 1.3]], 18, { c: '#38322e', ro: .5 }); for (let i = 0; i < 16; i++) { const a = i * 2.4, d = Math.sqrt(i / 16) * .44; c.blob(.075, .05, .07, { p: [Math.cos(a) * d, 1.3, Math.sin(a) * d], c: i % 3 ? '#ff6a22' : '#3a2a24', g: i % 3 ? 2 : 0, e: i % 3 ? .4 : 0, noise: .22, seg: 7 }) } c.light(0, 1.2, .4, '#ff8a3c', 1.2, 5); return c.build('oven') }
function veil(kit) { const c = new kit.Clay(2); c.grid((u, v) => { const a = (u - .5) * 2.6; return [Math.sin(a) * (.3 + .16 * (1 - v)), -.75 + v * .72, -Math.cos(a) * (.27 + .2 * (1 - v))] }, 10, 4, { c: '#ffffff', a: .75, m: 'glass', ro: .9, bend: (x, y) => Math.max(0, -y) * .5, fl: .06 }); for (let i = 0; i < 5; i++) c.blob(.045, .045, .045, { p: [(i - 2) * .09, .02, .02], c: i % 2 ? '#f6c6d2' : '#fff', seg: 6 }); return c.build('veil') }

// ───────── 自己扎的布晾在绳子上 ─────────
/** 一块会飘的布（画布贴图） */
function rag(ctx, o, s = 1.15) {
  const { THREE } = ctx, t = new THREE.CanvasTexture(paintCloth(o, 256)); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: .95 }), g = new THREE.PlaneGeometry(s, s, 8, 8).translate(0, -s / 2, 0)
  m.onBeforeCompile = q => { q.vertexShader = q.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position; { vec2 w=windAt((modelMatrix*vec4(position,1.)).xz); float k=-position.y; transformed.x+=w.x*k*.16; transformed.z+=w.x*k*.3*sin(position.x*5.+uEnv[1].y*3.)+w.y*k*.4; transformed.y+=dot(w,w)*k*.08; }') }
  const o3 = new THREE.Mesh(g, m); o3.castShadow = o3.receiveShadow = true; return o3
}
function hangLine(ctx) {
  const { THREE, kit } = ctx, G = new THREE.Group(), c = new kit.Clay(2); for (const x of [-2.6, 2.6]) for (const k of [-1, 1]) c.tube([[x, 0, k * .45], [x, 2.15, -k * .05]], .035, 6, { c: '#b7a25f' }); c.tube([[-2.8, 2.05, 0], [0, 1.98, 0], [2.8, 2.05, 0]], .014, 4, { c: '#d9c8a0', div: 10 }); G.add(c.build('line')); ctx.add(G, 18.2, -7.8, 0, 1, { y: 0 }); G.userData.rags = []; fill(ctx, G); return G
}
function fill(ctx, G) { G.userData.rags.forEach(r => { r.removeFromParent(); r.material.map.dispose(); r.material.dispose(); r.geometry.dispose() }); const L = after() ? [{ base: '#3f97e2', plain: true, s: 20, k: .85 }, ...(S.cloths || []).slice(-3)] : []; G.userData.rags = L.map((o, i) => { const r = rag(ctx, o, o.k || .98); r.position.set(-.8 + (i ? .1 + i * 1.02 - .1 : 0) , 1.98, .03); if (i) r.position.x = -.75 + i * 1.05; G.add(r); return r }) }
function reline(g) { if (line) fill(g.eng.ctx, line); if (S.cloths?.length && !g.eng.interactables.some(i => i.id === 'mycloth')) g.eng.ctx.interact({ id: 'mycloth', x: 18.6, z: -6.7, r: 1.4, label: '看看', name: '晾着的布' }) }
