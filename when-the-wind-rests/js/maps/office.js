// 深圳南山，十九楼。序章的深夜加班；终章回来的那一天、一月的评审、雨天收明信片。
// 布局（窗在北）：x -11..11，z -6.2..6。落地窗 x -11..4.6；右侧核心筒：大屏、灯箱、电梯。
// 周逸的工位在中间那一岛的北排，背对海、脸朝镜头：屏幕光正好打在脸上。
import * as THREE from 'three'
import { S, setFlag } from '../state.js'
import { canvasTex, font, makeSet, cue, tween, windLines, lerp, clamp, ss } from './_coast.js'
import { stagecraft, fitDist, hold } from './_lake.js'
import { hand, handOff } from './_hand.js'
import { bayWindow, crossroad, bayWalk, lobby, stool } from './_sz.js'

let M = {}
const SEAT = { x: -1, z: -3.42 }, MT = 60                         // 评审室放在 x=60，互不相见
const tall = () => innerHeight > innerWidth, CAM = { dist: 13.2, pitch: 34, vista: 0, wide: 5.6, get at() { return tall() ? .43 : undefined } }   // 竖屏把人往上放一点，少看天花板上的黑
const BND = () => tall() ? { x0: -8.9, x1: 8.9, z0: -3.4, z1: 2.4 } : { x0: -7.2, x1: 7.2, z0: -4, z1: 2.4 }
const NIGHT = { base: 'office', light: [196, 62], lightCol: '#cfe6ff', lightInt: 1.35, hemiSky: '#a3bfe4', hemiGround: '#5a6078', hemiInt: 1.4, exposure: 1.12, saturation: .95, contrast: 1.08, vignette: .34, bloom: .55, bloomThr: .92, fogDen: 0, lamp: 1, warmth: -.03 }
const DAY = { base: 'office', light: [160, 48], lightCol: '#fff3df', lightInt: 3.0, hemiSky: '#dcebf6', hemiGround: '#a9a69c', hemiInt: 1.9, exposure: 1.16, saturation: 1.12, contrast: 1.03, vignette: .12, bloom: .3, fogDen: 0, lamp: .25, warmth: .01 }
const MEET = { ...NIGHT, lightInt: 1.5, hemiInt: 1.5, hemiSky: '#c9cfd6', hemiGround: '#6b6560', lightCol: '#ffe9c9', warmth: .02 }
const STREET = { base: 'noon', light: [214, 50], lightInt: 3.9, zenith: '#2f86dd', horizon: '#c9e4f2', clouds: .35, saturation: 1.1, fog: '#cfe2ea', fogDen: .0042, sunSize: 0 }
const BAY = { base: 'night', light: [228, 46], lightInt: 1.3, zenith: '#0b1534', horizon: '#4a4a78', glow: '#ffb27a', glowInt: .25, sun: [350, 3], sunSize: 0, stars: .35, deep: '#0c1a38', shallow: '#22405c', lamp: 1, exposure: 1.12 }
const RAINY = { base: 'overcast', wet: .95, lamp: .85, exposure: 1.02, lightInt: 1.2, fogDen: .008, zenith: '#7f93a6', horizon: '#c4ced4', warmth: -.01 }

export default {
  id: 'office', name: '南山科技园', sub: '十九楼', size: [22.4, 12.6], camera: CAM, get bounds() { return BND() }, noTravel: true, solo: true,
  tod: (s, sp) => { M.spawn = sp === 'default' && s.flags.c5_win && !s.flags.c5_wiped ? 'day' : sp; return 'office' }   /* 尾声擦白板之前读档：还是那个白天 */, wind: [1, 0, .08], music: 'office', amb: ['office_hum'],
  spawns: { default: { ...SEAT, face: 's' }, day: { x: -.9, z: 2.3, face: 'n' }, rain: { ...SEAT, face: 's' } },
  points: { desk: [SEAT.x, SEAT.z, 's'], window: [-1.6, -5.0, 'n'], baiban: [-4.7, .35, 'n'], printer: [-9.3, -3.9, 'n'], door_out: [.4, 3.5, 's'], lobby_in: [.4, -2.6, 's'], plant: [2.1, -4.3, 'n'], sun: [1.6, -5.0, 'n'] },

  build(ctx) {
    const { eng } = ctx, spawn = S.flags.c5_done && M.spawn === 'default' ? 'day' : M.spawn || 'default'
    M = { spawn, ctx, eng, ups: [], light: 'office', sets: {} }; ctx.height(() => 0)
    eng.on('tod', n => { if (eng.map?.id === 'office') relight(n) })
    M.sets.office = makeSet(ctx, 'office', (add, g, npc) => office(ctx, add, g, npc))
    if (spawn === 'day') {
      M.sets.meet = makeSet(ctx, 'meet', (add, g, npc) => meeting(ctx, add, g, npc)); M.sets.street = makeSet(ctx, 'street', (add, g, npc) => { M.cross = crossroad(ctx, add, g, npc) })
      M.sets.bay = makeSet(ctx, 'bay', (add, g, npc) => { M.bay = bayWalk(ctx, add, g, npc) }); M.day = 1; use(S.flags.c5_win && !S.flags.c5_wiped ? 'office' : 'street')
    } else if (spawn === 'rain') { M.sets.lobby = makeSet(ctx, 'lobby', (add, g, npc) => { M.lobby = lobby(ctx, add, g, npc) }); M.day = 0; use('office'); eng.fx.weather('none') } else use('office')
    eng.nav.waterLevel = -5
    ctx.onUpdate((dt, t) => { for (const f of M.ups) f(dt, t); if (M.at === 'office' && eng.fx.wx.rain) eng.fx.clear(); if (M.at === 'street') M.cross.tick(dt); if (M.at === 'lobby') M.lobby.tick(dt) })
    script()
  },

  on: {
    enter: [{ scene: 'ch0_open', if: '!c0_open && ch<=0' }],
    interact: {
      printer: [{ scene: 'ch0_print', if: 'c0_open && !c0_print' }, g => g.ui.toast('打印机：请添加纸张（A4）。')],
      desk: [{ do: async g => { if (!S.seen.ch0_zhoubao) await g.startScene('ch0_zhoubao'); seatPlayer(); await g.startScene('ch0_shoudao') }, if: 'c0_print && !c0_shoudao' }, 'look_bianlitie'],
      wipe: 'ch5_wipe', look_coffee0: 'look_coffee0', look_biaoyu: 'look_biaoyu', elevator: (g) => g.ui.toast('电梯：32。没动。'),
      neighbor: g => g.ui.toast('隔壁工位的便利贴写着：别关机，在跑数。落款是去年。'), bigscreen: g => g.ui.toast('大屏：平均送达 28 分 41 秒。后面还有两位小数，一直在跳。'),
      clock: g => g.ui.toast('墙上的钟停在七点。没人发现，也可能是没人在七点看过它。'), sofa: g => g.ui.toast('沙发上有个人形的坑。毯子叠得很整齐。'),
    },
    trigger: { zhoubao: { scene: 'ch0_zhoubao', if: 'c0_print && !c0_shoudao && !c0_zhoubao' } },
    talk: { xiaolin: 'npc_xiaolin_0', rider: { scene: 'npc_qishou_0', once: true } },
  },

  calls: {
    crossroad_open: g => { const X = M.cross; X.run = true; X.rate = 1; if (tall()) { g.eng.player.teleport(2.75, 2.1, 'n'); shot(g, { x: 3.05, y: 1.1, z: 1.4 }, 5, 7.5, 24, .01); return shot(g, { x: 3.2, y: 1.2, z: 1.2 }, 4.4, 7, 23, 9) } g.eng.cam.focus({ x: -.6, y: .5, z: 1.2 }, { dist: 14.5, pitch: 30, horizon: .30, time: g.opts.fast ? .01 : 3.5 }) },
    crossroad_voice: g => { const p = g.eng.player; p.face(.55); p.play('phone', { loop: true }); shot(g, { x: p.x + .1, y: .5, z: p.z }, 2.3, 4.6, 19, 2.4) },
    crossroad_wide: g => { const p = g.eng.player; p.play('idle', { loop: true }); p.face('n'); p.char.face('smile'); shot(g, tall() ? { x: 3.2, y: 1.1, z: .6 } : { x: 1, y: .8, z: 1 }, tall() ? 5.4 : 9, 8, 25, 1.6) },
    /** 评审和那天晚上的机位 */
    rv_shot(g, k) {
      const N = M.eng.npcs, K = N.get('老K'), p = g.eng.player, T = { map: [{ x: MT - .1, y: 1.5, z: -2.6 }, 4.2, 6.4, 14, 5], cane: [{ x: MT - .55, y: 1.15, z: -3 }, 1.9, 4, 10, 2.2], me: [{ x: MT - 1.75, y: .65, z: -1.6 }, 2.2, 4.3, 16, 1.8], k: [{ x: MT + 2.35, y: .5, z: .75 }, 2.6, 4.6, 19, 1.8], all: [{ x: MT + .2, y: .6, z: -.4 }, 6, 9, 22, 2.4], slow: [{ x: MT - 1.8, y: .72, z: -1.6 }, 1.6, 3.5, 14, 9], desk: [{ x: SEAT.x, y: .5, z: -3.1 }, 2.3, 4.5, 20, .01], desk2: [{ x: SEAT.x, y: .55, z: -3.2 }, 1.9, 3.9, 19, 10], lin: [{ x: -.45, y: .5, z: -3.45 }, 2.5, 4.6, 20, 1.8] }[k]
      if (k === 'k' && K) { K.lookAt(p); K.char.face(g._kf || 'deadpan') } if (k === 'me' || k === 'slow') p.face(k === 'me' ? .7 : .9); shot(g, ...T)
    },
    rv_k(g, f) { const K = M.eng.npcs.get('老K'); g._kf = f; K?.char.face(f) },
    rv_lin(g) { const a = hold(g, 'xiaolin'), p = hold(g, 'zhouyi'); a.char.face('tired'); a.setIdle('idle'); a.play('idle', { loop: true }); a.teleport(1.2, -3.95, -1.5); p.char.face('normal'); return Promise.race([a.moveTo(.1, -3.88, { direct: true, speed: 1.7 }), stagecraft(g).wait(1.2)]).then(() => { a.stop(); a.face(-1.1) }) },
    rv_stool(g) { const p = hold(g, 'zhouyi'), a = hold(g, 'xiaolin'); p.unhold(); hand(g, 'zhouyi'); p.lookAt(a); const o = stool(M.ctx.kit); if (o) { o.scale.setScalar(.8); p.char.attach?.('handR', o); M.st = o; stagecraft(g).wait(9).then(() => o.removeFromParent()) } a.char.face('surprised'); g.audio.sfx('wood', { vol: .5 }) },
    /** 回到工位：人站在桌子里侧，脸朝我们 */
    back_place: g => { const p = g.eng.player; p.teleport(SEAT.x, -3.72, 's'); shot(g, { x: -.9, y: .45, z: -3.1 }, 2.6, 4.8, 22, .01); shot(g, { x: -.9, y: .5, z: -3.2 }, 2.1, 4.2, 21, 6) },
    back_lin: g => { const p = hold(g, 'zhouyi'), a = hold(g, 'xiaolin'); shot(g, { x: -.5, y: .5, z: -3.5 }, 2.5, 4.6, 20, 1.8); a.char.face('surprised'); return Promise.race([a.moveTo(.08, -3.95, { speed: 2.4 }), stagecraft(g).wait(1.6)]).then(() => { a.stop(); a.teleport(.08, -3.85, -1.2); p.lookAt(a) }) },
    back_sleeve: g => { const p = g.eng.player; p.play('rub_wrist', {}); p.char.face('smile') },
    back_plant: g => { const a = hold(g, 'xiaolin'), p = g.eng.player; a.char.face('normal'); a.moveTo(2.05, -4.35, { speed: 2.4 }).then(() => { a.face(2.35); hand(g, 'xiaolin', 'pot', 60, 'keep'); a.play('give', { loop: true, speed: .012 }); a.char.t = .75 }); g.audio.sfx('pour', { vol: .35 }); shot(g, { x: 1.95, y: .55, z: -4.45 }, 2.3, 4.3, 20, 1.8); p.moveTo(.75, -4.35, { speed: 1.6 }).then(() => p.lookAt(a)); return stagecraft(g).wait(1.2) },
    back_know: g => { const a = hold(g, 'xiaolin'), p = g.eng.player; handOff(g, 'xiaolin'); a.play('idle', { loop: true }); a.lookAt(p); a.char.face('smile'); p.char.face('surprised'); shot(g, { x: 1.5, y: .5, z: -4.4 }, 2.5, 4.5, 20, 1.6) },
    back_window: g => { shot(g, { x: -1.6, y: .7, z: -5 }, 3, 5.2, 16, 1.5) },
    back_free: g => { const a = hold(g, 'xiaolin'); a.char.face('normal'); a.unhold?.(); g.eng.player.unhold?.(); g.eng.cam.release(1.4) },
    async wipe_board(g) { // 玩家自己擦
      const T = stagecraft(g), p = g.eng.player; if (!T.fast) { await Promise.race([p.moveTo(-4.35, .3, { direct: true, speed: 1.8 }), T.wait(1.2)]); p.stop(); p.face('n'); shot(g, { x: -4.5, y: .8, z: -.5 }, 2.4, 4.4, 15, 1.1); g.audio.sfx('pour', { vol: .3 }); await T.wait(1) } await (await import('../ui/mini/wipe.js')).default(g, { draw: M.wbDraw }); M.wiped = 1; M.wipe?.(); setFlag('c5_wiped', 1)
    },
    wipe_after: g => { const p = g.eng.player; p.face(.5); p.play('rub_wrist', {}); p.char.face('smile'); shot(g, { x: -4.45, y: .62, z: -.2 }, 2.6, 4.6, 18, 2) },
    wipe_phone: g => { const p = g.eng.player; p.face(.45); p.char.face('normal'); p.play('phone', { loop: true }) },
    crossroad_green: g => { M.cross.n = 0; M.cross.go(); g.audio.sfx('ebike_start') },
    crossroad_close: async g => { await g.ui.fade('out', .9); use('office') },
    review_on: () => { use('meet') }, review_off: () => { M.day = 0; use('office'); seatPlayer() },
    bay_walk: async g => { if (!g.ui.isBlack()) await g.ui.fade('out', .8); use('bay'); if (tall()) { shot(g, { x: 0, y: .5, z: .2 }, 5.4, 8.6, 25, .01) } },
    bay_close: g => shot(g, { x: .15, y: .35, z: .9 }, 2.8, 4.8, 20, 3.5), bay_far: g => shot(g, { x: .2, y: .9, z: -.6 }, tall() ? 6 : 11, 9, 20, 7),
    lobby_in: g => { use('lobby'); hand(g, 'zhouyi', 'card', 90, 'keep'); g.eng.player.play('give', { loop: true, speed: .012 }); if (g.eng.player.char) g.eng.player.char.t = .75; if (tall()) shot(g, { x: .4, y: .6, z: -1.6 }, 4.6, 7.4, 20, .01) },
    lobby_out: g => shot(g, { x: .4, y: .5, z: 2.6 }, 4.8, 7.8, 22, 3),
    async rain_stand(g) { // 站着。让雨落在脸上
      const T = stagecraft(g), p = hold(g, 'zhouyi'); if (T.fast) return; shot(g, { x: p.x, y: .72, z: p.z }, 1.9, 3.8, 15, 9); p.face(.12); await T.wait(2); p.char.look?.({ x: p.x + .3, y: 3.2, z: p.z + 2.2 }); await T.wait(1.6); p.char.face('closed'); await T.wait(1.8); p.char.face('content'); g.audio.sfx('drip', { vol: .4 }); await T.wait(3)
    },
    chair_spin: () => { spinChair() },
  },
}

const shot = (g, p, w, min, pitch, time) => { const e = g.eng, o = { dist: fitDist(e, w, min), pitch, time: g.opts.fast ? .01 : time }; e.cam.focus(p, o) }

// ───────── 场面切换 ─────────
function relight(n) {
  const L = M.eng.lights, k = M.at === 'street' ? STREET : M.at === 'bay' ? BAY : M.at === 'lobby' ? RAINY : M.at === 'meet' ? MEET : M.day ? DAY : M.spawn === 'rain' ? { ...DAY, lightInt: 1.6, hemiInt: 1.7, saturation: .95 } : NIGHT
  L.set(k); L.name = n || 'office'
}
function use(name) {
  const { eng } = M, p = eng.player; M.at = name; for (const k in M.sets) M.sets[k].show(k === name)
  const C = { office: [CAM, BND()], meet: [{ dist: 11.5, pitch: 30, vista: 0 }, null], street: [{ dist: 16, pitch: 33, horizon: .27 }, null], bay: [{ dist: 13, pitch: 33, horizon: .30 }, null], lobby: [{ dist: 13.5, pitch: 26, vista: 0 }, null] }[name]
  p.unhold(); p.yOff = 0; if (name === 'street') p.teleport(-.9, 2.3, 'n'); if (name === 'meet') p.teleport(MT - 1.9, -1.55, .5); if (name === 'bay') p.teleport(-.55, 1.0, 'n'); if (name === 'lobby') p.teleport(.4, -2.6, 's')
  if (name === 'office') { if (M.day) { p.teleport(-1, -.9, 'n') } else p.teleport(SEAT.x, SEAT.z, 's'); M.win?.day(M.day ? 1 : M.spawn === 'rain' ? .62 : 0) }
  if (name === 'bay') { const b = eng.npcs.get('xiaolin'); b.visible = b.obj.visible = true; b.teleport(.5, 1.05, 'n'); b.setIdle('sit'); b.char.play('sit', { loop: true, seat: .25 }); b.hold = true }
  eng.cam.config(C[0]); eng.cam.setBounds(C[1]); eng.cam.follow(p.obj, true); eng.cam.snap(); if (name === 'street') eng.cam.focus({ x: -.6, y: .5, z: 1.6 }, { dist: 16, pitch: 32, horizon: .27, time: .01 }); if (name === 'lobby') eng.cam.focus({ x: .4, y: .5, z: -.2 }, { dist: 13.5, pitch: 25, time: .01 }); if (name === 'bay') eng.cam.focus({ x: 0, y: .3, z: .4 }, { dist: 12.5, pitch: 32, horizon: .3, time: .01 })
  relight(); eng.fx.weather(name === 'lobby' ? 'rain' : 'none', .6, 0)
}
const seatPlayer = () => { M.eng.player.teleport(SEAT.x, SEAT.z, 's') }

// ───────── 跟着对白走的小动作 ─────────
function script() {
  const g = globalThis.game; if (!g) return; const { eng } = M, f = S.flags
  if (M.spawn === 'default') {
    if (!f.c0_ticket) cue(g, [[/【P0】异常工单/, () => { M.alarm = 1 }], [/闭个环/, () => { M.alarm = .55 }], [/WiFi/, () => { M.alarm = 0 }]])
    cue(g, [[/电梯门开了，一整箱人/, () => lift(1)], [/^谢谢哥/, () => runOff()], [/我下一单/, () => runOff()]])
  }
  if (M.spawn === 'day') cue(g, [
    [/他点开一条语音/, () => { M.cross.rate = 1 }], [/从头听到了尾/, () => { M.cross.rate = 26; M.cross.floor = 3 }], [/三，二，一/, () => { M.cross.floor = 0; M.cross.rate = 2.4 }],
    [/小林端着水壶/, () => { const a = eng.npcs.get('xiaolin'); a.setIdle('give') }], [/倒在纸巾上/, () => { M.wiped = 1; M.wipe?.() }],
    [/^你坐。我站惯了/, () => { }], [/轮流坐/, () => { const a = eng.npcs.get('xiaolin'), p = eng.player; a.hold = false; a.setIdle('idle'); a.moveTo(1.35, 1.0, { direct: true }).then(() => a.face('n')); setTimeout(() => { p.moveTo(.5, 1.05, { direct: true }).then(() => { p.face('n'); p.play('sit', { loop: true, seat: .25 }) }) }, 900) }],
  ])
  if (M.spawn === 'rain') cue(g, [[/楼下有你的信/, () => { spinChair(); eng.player.teleport(9.4, -4.9, 'e'); eng.cam.focus({ x: SEAT.x, y: .4, z: SEAT.z }, { dist: 8.6, time: .01 }) }]])
}
function spinChair() { let v = 9; M.eng.cam.focus({ x: SEAT.x, y: .4, z: SEAT.z }, { dist: 8.6, time: .01 }); M.ups.push(dt => { if (v > .02) { v *= Math.exp(-dt * .55); M.chair.rotation.y += v * dt } }) }
function lift(open) { const D = M.lift; if (!D) return; const a = { k: 0 }; let t = 0; M.ups.push(dt => { if (t > 4.4) return; t += dt; const k = ss(0, .8, t) * (1 - ss(3.2, 4.2, t)); D[0].position.x = -.42 - k * .72; D[1].position.x = .42 + k * .72 }) }
function runOff() { const r = M.eng.npcs.get('rider'); if (r) { if (r.it) r.it.on = false; r.moveTo(10.4, -3.2, { run: true, direct: true }).then(() => r.remove()) } }

// ───────── 十九楼 ─────────
function office(ctx, add, group, npc) {
  const { kit, eng } = ctx, P = kit.place, f = S.flags, day = M.spawn !== 'default', st = []
  // 地毯、侧墙、核心筒
  const c = new kit.Clay(3); c.box(24, .1, 14.6, { p: [0, -.1, .9], c: '#5f6d7c', l: 'carpet', uv: .8 }); for (let i = 0; i < 5; i++) c.box(1.2, .006, 14, { p: [-9 + i * 4.6, 0, 1], c: '#56636f', l: 'carpet', uv: .8, bev: 0 }); c.box(.2, 3.5, 13, { p: [-11.3, 0, .2], c: '#dfe4e6', l: 'plaster' }); c.box(.2, 3.5, 13, { p: [11.3, 0, .2], c: '#dfe4e6', l: 'plaster' }); c.box(6.7, 3.5, .2, { p: [7.95, 0, -6.25], c: '#d3d9dc', l: 'plaster' }); c.box(6.7, .14, .05, { p: [7.95, 0, -6.12], c: '#9aa3a8' }); c.box(.3, 3.5, .5, { p: [4.7, 0, -6.1], c: '#c6cdd1' })
  c.box(24, 7, .2, { p: [0, 3.5, -6.4], c: '#1a2230' }); // 竖屏时窗户上面不露黑
  // 吊顶灯带：只有一半亮着
  for (const [x, z, on] of [[-1, -2.3, 1], [-7.2, -2.3, 0], [4.6, -2.3, 0], [-9.2, -4.6, 1], [8.6, -4.4, 1]]) st.push(P(kit.tubeLight({ w: 2.2, y: 3.35, on: !!on }), x, z))
  st.push(c.build('shell'))
  // 工位岛。北排的人脸朝镜头，南排的屏幕朝镜头
  const isl = (cx, n, z, o = {}) => { for (let i = 0; i < n; i++) { const x = cx + (i - (n - 1) / 2) * 1.55; if (!(o.skipN === i)) st.push(P(kit.desk({ style: i % 2 ? 'mess' : 'tidy', screens: 1 + (i + n) % 2, seed: i + cx | 0 }), x, z - .39, Math.PI)); st.push(P(kit.desk({ style: i % 2 ? 'tidy' : 'mess', screens: 1 + i % 2, partition: false, seed: i * 3 + cx | 0 }), x, z + .39)) } ctx.collider(cx, z, n * 1.55, 1.56) }
  isl(-1, 3, -2.3, { skipN: 1 }); isl(-7.6, 2, -2.3); isl(4.9, 2, -2.3); isl(-7.2, 3, 2.9); isl(.6, 3, 2.9); isl(6.9, 2, 2.9)
  st.push(P(myDesk(kit), SEAT.x, -2.69, Math.PI))
  const chair = (x, z, r, o = {}) => st.push(P(kit.officeChair(o), x, z, r)); chair(.55, -3.3, .5, { coat: 'jacket' }); chair(-8.4, -3.3, .3); chair(-6.8, -3.25, -.2, { coat: 'shirt' }); chair(4.1, -3.3, -.3); chair(5.7, -3.2, .4); chair(-7.6, -1.35, 3.4); chair(-1.95, -.95, 2.2, { coat: 'jacket' }); chair(4.2, -1.3, 3.0); chair(.55, -1.28, 3.14); chair(-8.7, 3.95, 3.1); chair(-5.6, 4, 2.9); chair(.6, 3.95, 3.3); chair(2.2, 4, 3.1); chair(7.6, 3.95, 3)
  M.chair = kit.officeChair({ coat: '' }); add(M.chair, SEAT.x, SEAT.z - .02)
  // 东西
  st.push(P(kit.printer({}), -9.6, -4.7, 0), P(kit.parcels({ n: 5, w: 1.1 }), -10.5, -2.2, 1.57), P(kit.sofa({}), 9.7, 1.2, -1.45), P(kit.waterCooler({}), 6.4, -5.75), P(kit.pothos({}), 2.0, -5.0), P(kit.pothos({ seed: 3 }), 2.75, -5.15), P(kit.bins({ n: 2 }), 7.4, -5.8), P(pantry(kit), -10.1, .7, Math.PI / 2 - 0), P(kit.suitcase({ color: '#6d7f8c' }), 1.4, -3.5, .4))
  const g = kit.mergeStatic(st, { chunk: 60 }); add(g, 0, 0, 0, 1, { y: 0, collide: true }); wb(ctx, add); for (const [x, z, w, d] of [[-10.1, .7, .8, 2.2], [11.2, 0, .3, 13], [-11.2, 0, .3, 13], [8, -6.1, 7, .4]]) ctx.collider(x, z, w, d)
  // 窗
  M.win = bayWindow(ctx, add, { x0: -11.2, x1: 4.6, z: -6.2 })
  // 屏幕前的光：打在脸上
  ctx.lamp({ x: SEAT.x - .02, y: .98, z: -2.72, color: '#c4dcf2', intensity: .0045, range: 2.6, halo: 0, always: .8, flicker: 2, obj: M.chair.parent }); const lamp = eng.lights.lamps.at(-1); lamp.obj = null
  add(cityGlow(), -3.3, -5.4, 0, 1, { y: .012 })
  // 几盏没关的台灯：冷光里的一点暖
  for (const [x, z] of [[-3.05, -2.72], [4.75, -1.95], [-8.95, 2.45], [2.75, 2.5]]) { const d = new kit.Clay(3); d.cyl(.07, .06, .02, 12, { c: '#2b3036' }); d.tube([[0, .02, 0], [-.05, .22, 0], [.06, .38, 0]], .009, 5, { c: '#c9ced1', div: 8 }); d.lathe([[.085, 0], [.05, .06], [.02, .08]], 12, { p: [.09, .32, 0], c: '#e0a83a', ro: .4 }); d.blob(.035, .025, .035, { p: [.09, .325, 0], c: '#fff0c0', e: 2.2, seg: 8 }); d.light(.09, .28, .05, '#ffc070', .22, 3); add(d.build('lamp'), x, z, 0, 1, { y: .73 }) }
  // 大屏、灯箱、电梯、钟
  bigScreen(ctx, add); lightbox(add); elevator(ctx, add)
  const ck = kit.wallDecor({ type: 'clock', w: .5, y: 2.9 }); add(ck, 8.05, -6.1)
  // 人
  if (M.spawn !== 'rain') { const x = npc({ id: 'xiaolin', name: '小林', char: 'xiaolin', x: day ? 2.05 : -2.55, z: day ? -4.35 : -3.38, face: day ? 'n' : .35, talk: true, solid: false }); if (!day) { x.setIdle('sit'); blanket(kit, x) } }
  for (const [i, x, z, r, id, rc, a] of [[0, .55, -1.3, Math.PI, 'zhouyi', { jacket: { hue: 150, sat: .8, val: .8 }, shirt: { hue: 0, sat: 1, val: 1 }, hair: { hue: 10, sat: 1.4, val: 1.7 } }, 'typing'], [1, -7.6, -1.33, Math.PI, 'xiaolin', { hoodie: { hue: 170, sat: .7, val: .7 }, hair: { hue: 10, sat: 1, val: .7 } }, 'typing'], [2, 4.1, -3.33, 0, 'xiaolin', { hoodie: { hue: -60, sat: .8, val: .9 }, hair: { hue: 12, sat: 1, val: 1.5 } }, 'sleepSit'], [3, .6, 3.98, Math.PI, 'zhouyi', { jacket: { hue: -140, sat: 1.2, val: .75 }, hair: { hue: 0, sat: 1, val: .9 } }, 'typing'], [4, -6.8, -3.3, 0, 'zhouyi', { jacket: { hue: 30, sat: .5, val: 1.3 }, hair: { hue: 0, sat: 1, val: .8 } }, 'phone']]) { const n = npc({ id: 'co' + i, char: id, opts: { variant: 'nobag', recolor: rc }, x, z, face: r }); n.setIdle(a === 'phone' ? 'sit' : a) }
  if (!day && f.c0_print && !f.c0_rider) spawnRider(npc); M.npc = npc
  // 互动
  const it = o => { const i = ctx.interact(o); M.ups.push(() => { i.on = M.at === 'office' && (!o.when || o.when()) }); return i }
  ctx.trigger({ id: 'zhoubao', x: -4.4, z: -4.4, w: 1.2, d: 3.2 }); it({ id: 'printer', x: -9.5, z: -3.95, r: 1.3, label: '拿起', name: '打印件', when: () => S.flags.c0_open && !S.flags.c0_print || M.spawn !== 'default' }); it({ id: 'desk', x: SEAT.x, z: SEAT.z, r: .95, label: '坐下', name: '工位', when: () => S.flags.c0_print }); it({ id: 'look_bianlitie', x: -.15, z: -3.45, r: .75, label: '看看', name: '便利贴', when: () => !S.flags.c0_print && S.flags.c0_open || S.flags.c0_shoudao })
  const wip = () => S.flags.c5_win && !S.flags.c5_wiped; it({ id: 'look_baiban', x: -4.55, z: .25, r: 1.3, label: '看看', name: '白板', when: () => !wip() }); it({ id: 'wipe', x: -4.55, z: .25, r: 1.7, label: '擦掉', verb: '擦掉', name: '白板', when: wip }); it({ id: 'look_lvluo', x: 2.35, z: -4.6, r: 1.1, label: '看看', name: '绿萝' }); it({ id: 'look_window0', x: -2.4, z: -5.3, r: 1.5, label: '看看', name: '窗外' }); it({ id: 'look_coffee0', x: -9.4, z: .7, r: 1.2, label: '看看', name: '咖啡机' }); it({ id: 'look_biaoyu', x: 7.95, z: -5.4, r: .9, label: '看看', name: '灯箱' }); it({ id: 'elevator', x: 9.75, z: -5.3, r: 1, label: '等等', name: '电梯' }); it({ id: 'bigscreen', x: 6, z: -5.0, r: .9, label: '看看', name: '大屏' }); it({ id: 'neighbor', x: -5.0, z: -2.2, r: .8, label: '看看', name: '隔壁工位' }); it({ id: 'sofa', x: 9.2, z: 1.2, r: 1.1, label: '看看', name: '沙发' })
  // 打印机一直在吐纸（没拿之前）
  const pap = new THREE.Mesh(new THREE.PlaneGeometry(.2, .28).rotateX(-1.45), new THREE.MeshStandardMaterial({ color: '#fbfaf5', side: 2 })); add(pap, -9.6, -4.32, 0, 1, { y: .66 }); M.ups.push((dt, t) => { const k = (t * .45) % 1; pap.position.z = -4.52 + Math.min(1, k * 1.8) * .22; pap.visible = !S.flags.c0_print; if (S.flags.c0_print && !S.flags.c0_rider && M.spawn === 'default' && !eng.npcs.get('rider') && !M.riderDone) { M.riderDone = 1; spawnRider(M.npc) } })
}
function spawnRider(npc) { M.riderDone = 1; const { kit } = M.ctx, a = npc({ id: 'rider', name: '骑手', char: 'xiaolin', opts: { recolor: { hoodie: { hue: -125, sat: 1.5, val: .95 }, hair: { hue: 0, sat: .6, val: .4 } } }, x: 8.9, z: -4.6, face: -.5, talk: true, solid: false, talkR: 1.5 }); a.setIdle('phone'); const c = new kit.Clay(2); c.blob(.235, .215, .245, { c: '#f0b52c', ro: .3, seg: 16, cut: -.35 }); c.box(.3, .03, .12, { p: [0, -.04, .2], c: '#22282b', bev: .01 }); const h = c.build('helmet'); h.position.y = -.165; h.scale.setScalar(1.33); a.char.attach?.('head', h); const b = new kit.Clay(3); b.box(.24, .26, .18, { p: [0, -.36, 0], c: '#d9b27a', bev: .02 }); b.tube([[-.07, -.1, 0], [0, 0, 0], [.07, -.1, 0]], .008, 4, { c: '#8a5c38' }); a.char.attach?.('handL', b.build('soup')); return a }
/** 周逸的桌子：两块屏分开摆成八字，中间留给脸。最底下那张便利贴卷了边 */
function myDesk(kit) {
  const c = new kit.Clay(5), h = .73, R = c.rng; c.box(1.53, .04, .76, { p: [0, h - .04, 0], c: '#efeae0', bev: .012, ro: .5 }); for (const s of [-1, 1]) c.box(.045, h - .04, .66, { p: [s * .72, 0, 0], c: '#a9b1b6', bev: .012 }); c.box(1.53, .3, .045, { p: [0, h - .04, -.375], c: '#6f8fa3', l: 'fabric', uv: 1.6, bev: .015 })
  kit.monitor; for (const [s, k] of [[-1, 1], [1, 2]]) c.at([s * .47, h, -.12], [0, -s * .42, 0], () => { c.box(.2, .02, .15, { c: '#3a3f44', bev: .008 }); c.box(.05, .16, .03, { p: [0, 0, -.03], c: '#3a3f44' }); c.box(.56, .34, .03, { p: [0, .1, 0], c: '#23272b', bev: .012 }); c.quad(.53, .31, { p: [0, .115, .0165], c: '#cfe8ff', e: 1 }) })
  c.box(.42, .02, .13, { p: [0, h, .16], c: '#e6e9ea', bev: .006 }); c.blob(.03, .018, .048, { p: [.3, h + .012, .17], c: '#e6e9ea', seg: 8 }); c.lathe([[0, 0], [.032, 0], [.034, .13], [.014, .18], [.016, .215], [0, .216]], 9, { p: [.62, h, .22], c: '#a8322a', ro: .35 }); c.tube([[-.66, h + .03, .24], [-.42, h + .03, .3]], .028, 7, { c: '#2f4f74', l: 'fabric' }); for (let i = 0; i < 3; i++) c.lathe([[0, 0], [.034, 0], [.046, .12], [.048, .128], [0, .13]], 9, { p: [.12 + i * .1, h, -.24 + (i % 2) * .06], c: ['#7a4f33', '#f1ead9', '#8a5a3a'][i], ro: .6 })
  for (let i = 0; i < 9; i++) c.quad(.2, .28, { p: [-.2, h + .004 + i * .005, .06], r: [-1.57, 0, R.range(-.25, .25)], c: '#fbfaf5' }); for (let i = 0; i < 9; i++) c.quad(.075, .075, { p: [.76 - .001 * i, h + .17 + (i % 3) * .085, -.30 + (i / 3 | 0) * .085], r: [0, 1.4 + R.range(-.1, .1), R.range(-.2, .2)], c: ['#ffe06a', '#ff9a8a', '#9ad8b0', '#8ac0ea'][i % 4] }); for (let i = 0; i < 6; i++) c.quad(.08, .08, { p: [-.62 + i * .25, h + .13 + (i % 2) * .02, -.399], r: [0, Math.PI, R.range(-.15, .15)], c: ['#ffe06a', '#ff9a8a', '#9ad8b0'][i % 3] })
  return c.build('myDesk')
}
function pantry(kit) { const c = new kit.Clay(8); c.box(2.1, .88, .62, { c: '#c9ced1', bev: .02, ro: .5 }); c.box(2.16, .05, .68, { p: [0, .88, 0], c: '#f1efe8', bev: .012, ro: .3 }); c.box(.42, .5, .4, { p: [-.5, .93, -.05], c: '#2b3036', bev: .04, ro: .35 }); c.box(.26, .12, .02, { p: [-.5, 1.24, .16], c: '#9fe0ff', e: 1.2 }); c.box(.3, .03, .16, { p: [-.5, .95, .2], c: '#6d7780' }); for (let i = 0; i < 12; i++) c.lathe([[0, 0], [.034, 0], [.044, .1], [0, .1]], 8, { p: [.05 + (i % 6) * .1, .93 + (i > 5 ? .1 : 0), .02], c: i % 3 ? '#f1ead9' : '#7a4f33' }); for (let i = 0; i < 4; i++) c.box(.12, .22, .12, { p: [.75, .93, -.18 + i * .13], c: ['#e0a83a', '#c8583f', '#5d7a52', '#3f74b5'][i], bev: .01 }); c.light(-.5, 1.4, .5, '#bfe6ff', .5, 3); return c.build('pantry') }
/** 白板。第三条写了两年 */
function wb(ctx, add) {
  const { kit } = ctx; M.wbTex = null; const draw = M.wbDraw = wiped => (x, W, H) => { x.fillStyle = '#fbfbf8'; x.fillRect(0, 0, W, H); x.fillStyle = '#c8402f'; x.font = font(46, 1); x.fillText('再快一分钟 · 二期遗留', 26, 58); x.strokeStyle = '#c8402f'; x.lineWidth = 5; x.beginPath(); x.moveTo(26, 74); x.quadraticCurveTo(230, 86, 470, 72); x.stroke(); x.fillStyle = '#2a3a55'; x.font = font(34); x.fillText('1. 台风天系数（已上线）', 30, 132); x.fillText('2. 等电梯时长', 30, 190); x.fillText('3. 等红绿灯时长', 30, 248); if (!wiped) { x.fillStyle = '#7f8794'; x.fillText('（低优，暂缓）', 292, 248) } else { x.fillStyle = 'rgba(160,180,200,.22)'; x.beginPath(); x.ellipse(400, 238, 130, 26, -.05, 0, 7); x.fill() } x.strokeStyle = '#2f5f9a'; x.lineWidth = 4; x.beginPath(); x.moveTo(40, 380); x.lineTo(40, 290); x.moveTo(40, 380); x.lineTo(250, 380); x.stroke(); x.strokeStyle = '#c8402f'; x.beginPath(); x.moveTo(46, 298); x.bezierCurveTo(90, 310, 120, 366, 246, 372); x.stroke(); x.fillStyle = '#c8402f'; x.font = font(26); x.fillText('← 还能再压', 262, 352); x.fillStyle = '#5d7a52'; x.fillText('小林：仓鼠能送外卖吗', 330, 396) }
  const c = new kit.Clay(4); for (const s of [-1, 1]) { c.box(.045, 1.95, .065, { p: [s * 1.05, .05, 0], c: '#9aa3a8' }); c.box(.05, .05, .52, { p: [s * 1.05, .04, 0], c: '#9aa3a8' }) } c.box(2.14, 1.42, .045, { p: [0, .66, 0], c: '#c9ced1', bev: .012 }); c.box(1, .03, .08, { p: [0, .66, .05], c: '#9aa3a8' }); add(c.build('wb'), -4.55, -.75, .06); ctx.collider(-4.55, -.75, 2.2, .5)
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.04, 1.32), new THREE.MeshStandardMaterial({ map: canvasTex(660, 427, draw(!!(S.flags.c5_done || S.flags.c5_wiped))), roughness: .35 })); add(m, -4.55 + .0015, -.722, .06, 1, { y: 1.37 }); M.wipe = () => { m.material.map = canvasTex(660, 427, draw(true)); m.material.needsUpdate = true }
}
function blanket(kit, a) { const c = new kit.Clay(6); c.grid((u, v) => { const an = lerp(-2.5, 2.5, u); return [Math.sin(an) * (.155 + v * .05), .02 - v * .3, Math.cos(an) * -(.125 + v * .05)] }, 14, 4, { c: '#b9744f', l: 'fabric', uvw: [2, 1] }); c.grid((u, v) => { const an = lerp(2.5, -2.5, u); return [Math.sin(an) * (.15 + v * .05), .02 - v * .3, Math.cos(an) * -(.12 + v * .05)] }, 14, 4, { c: '#a8643f', l: 'fabric', uvw: [2, 1] }); a.char.attach?.('chest', c.build('blanket')) }
/** 地毯上那片从窗外漫进来的城市光 */
function cityGlow() { const m = new THREE.Mesh(new THREE.PlaneGeometry(16, 3.4).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: '#include <common>\nvarying vec2 vU; void main(){ vU=uv; vec3 transformed=position;\n#include <project_vertex>\n}', fragmentShader: M.ctx.env.ENV_GLSL + 'varying vec2 vU; void main(){ float b=.5+.5*sin(vU.x*56.); float bar=smoothstep(.02,.2,b); vec3 c=mix(vec3(.10,.16,.34),vec3(.34,.20,.14),.5+.5*sin(vU.x*7.+1.)); gl_FragColor=vec4(c*bar*pow(max(vU.y,0.),1.7)*1.1*eLamp,1.); }' })); m.renderOrder = 4; return m }
function bigScreen(ctx, add) {
  const { kit } = ctx, W = 2.7, H = 1.52; const c = new kit.Clay(2); c.box(W + .1, H + .1, .08, { c: '#15191c', bev: .015, ro: .4 }); add(c.build('bs'), 6.1, -6.08, 0, 1, { y: 1.42 })
  const cv = document.createElement('canvas'); cv.width = 540; cv.height = 304; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: t })); add(m, 6.1, -6.03, 0, 1, { y: 2.23 }); let acc = 9, n = 0; const R = Math.random, hist = Array.from({ length: 44 }, () => .3 + R() * .5)
  const draw = () => { const x = cv.getContext('2d'), a = M.alarm; x.fillStyle = a ? '#2a0d10' : '#0b1c2a'; x.fillRect(0, 0, 540, 304); x.fillStyle = '#9fc4d8'; x.font = font(20); x.fillText('再快一分钟 · 实时', 20, 32); x.textAlign = 'right'; x.fillText(M.day ? '10:26' : '23:' + (47 + (n / 60 | 0)), 520, 32); x.textAlign = 'left'; x.fillStyle = a ? '#ff6a58' : '#7fe8d0'; x.font = '700 62px ui-monospace,monospace'; x.fillText(a ? 'P0 × 1' : `28:41.${String(10 + R() * 89 | 0)}`, 20, 102); x.fillStyle = '#6f93a8'; x.font = font(17); x.fillText(a ? '订单 #0000001　已配送 3650 天' : '平均送达　目标 27:46', 22, 130)
    hist.push(clamp(hist.at(-1) + (R() - .53) * .16, .12, .95)); hist.shift(); x.strokeStyle = a ? '#ff6a58' : '#4fb0d8'; x.lineWidth = 3; x.beginPath(); hist.forEach((v, i) => x.lineTo(20 + i * 8, 284 - v * 120)); x.stroke(); for (let i = 0; i < 9; i++) { x.fillStyle = ['#2f6f8a', '#3f8fa8', '#e0a83a'][i % 3]; const h = 30 + R() * 90; x.fillRect(390 + i * 15, 284 - h, 10, h) } t.needsUpdate = true }
  draw(); const lamp = { x: 1.7, y: 1.9, z: -4.6, color: '#ff4a38', intensity: 0, range: 9, halo: 0 }; ctx.eng.lights.addLamp(lamp); const L = ctx.eng.lights.lamps.at(-1); M.ups.push((dt, tt) => { if ((acc += dt) > .5) { acc = 0; n++; if (M.at === 'office') draw() } M.al = (M.al || 0) + ((M.alarm || 0) - (M.al || 0)) * Math.min(1, dt * 2); L.intensity = M.al * (1.1 + .7 * Math.sin(tt * 2.4)) })
}
function lightbox(add) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.62, 1.9), new THREE.MeshBasicMaterial({ map: canvasTex(186, 570, (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#a9d4ea'); g.addColorStop(1, '#5fa0c8'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#fbffff'; x.textAlign = 'center'; x.font = font(48, 1);[...'来了'].forEach((c, i) => x.fillText(c, 128, 80 + i * 56)); [...'就是深圳人'].forEach((c, i) => x.fillText(c, 62, 150 + i * 58)); x.font = font(17); x.fillText('访客须知', W / 2, 500); x.fillRect(30, 516, 126, 2); x.fillRect(30, 528, 100, 2) }) })); add(m, 7.95, -6.12, 0, 1, { y: 1.55 }) }
function elevator(ctx, add) {
  const { kit } = ctx, c = new kit.Clay(4); c.box(2.0, 2.65, .1, { p: [0, 0, 0], c: '#8f999f', bev: .02, ro: .35 }); c.box(1.72, 2.3, .06, { p: [0, 0, .05], c: '#e9d9b8', e: .5 }); c.box(.1, .26, .03, { p: [1.16, 1.05, .1], c: '#c9ced1' }); for (const y of [1.12, 1.22]) c.cyl(.025, .025, .02, 10, { p: [1.16, y, .12], r: [1.571, 0, 0], c: '#ffd890', e: 1 }); add(c.build('lift'), 9.75, -6.16)
  // 一整箱人：剪影
  const box = new kit.Clay(9); for (let i = 0; i < 6; i++) { const x = -.62 + i * .25, y = i % 2 * .12; box.blob(.13, .3, .06, { p: [x, .95 + y, 0], c: ['#3a4a5a', '#5a4a4a', '#4a5a4a'][i % 3], seg: 9 }); box.blob(.13, .14, .06, { p: [x, 1.38 + y, .02], c: '#d9b090', seg: 9 }); box.blob(.135, .08, .065, { p: [x, 1.46 + y, .01], c: '#2a2320', seg: 9 }) } add(box.build('people'), 9.75, -6.04)
  const door = () => { const d = new kit.Clay(3); d.box(.86, 2.3, .05, { c: '#b9c2c7', ro: .3, bev: .008 }); d.box(.02, 2.2, .055, { p: [.2, .04, 0], c: '#a9b2b8' }); return d.build('door') }, g = new THREE.Group(); M.lift = [door(), door()]; M.lift[0].position.x = -.42; M.lift[1].position.x = .42; g.add(...M.lift); add(g, 9.75, -5.99)
  const n = new THREE.Mesh(new THREE.PlaneGeometry(.42, .2), new THREE.MeshBasicMaterial({ map: canvasTex(126, 60, (x, W, H) => { x.fillStyle = '#1a0f0c'; x.fillRect(0, 0, W, H); x.fillStyle = '#ff7a3a'; x.font = '700 46px monospace'; x.textAlign = 'center'; x.fillText('32', W / 2, 46) }) })); add(n, 9.75, -6.08, 0, 1, { y: 2.8 })
}

// ───────── 一月，第四次评审 ─────────
function oilMap() { return canvasTex(1120, 960, (x, W, H) => { x.scale(2, 2); const R = M.ctx.env.rngOf(41); x.fillStyle = '#20262b'; x.fillRect(0, 0, 560, 480); const poly = [[12, 20], [180, 9], [356, 18], [548, 8], [541, 160], [552, 318], [544, 470], [372, 462], [190, 473], [9, 466], [17, 300], [8, 150]]; x.beginPath(); poly.forEach(p => x.lineTo(...p)); x.closePath(); x.fillStyle = '#e9d7ae'; x.fill(); x.clip(); for (const [a, b, r] of [[440, 380, 62], [112, 96, 40], [330, 60, 26]]) { const g = x.createRadialGradient(a, b, 2, a, b, r); g.addColorStop(0, 'rgba(168,122,48,.4)'); g.addColorStop(1, 'rgba(168,122,48,0)'); x.fillStyle = g; x.fillRect(a - r, b - r, 2 * r, 2 * r) }
  x.strokeStyle = 'rgba(183,151,92,.7)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(185, 10); x.lineTo(190, 472); x.moveTo(10, 238); x.lineTo(550, 232); x.stroke(); const PT = [[94, 420], [150, 420], [150, 330], [262, 318], [262, 226], [372, 214], [372, 120], [498, 108]]; x.strokeStyle = '#1f3a5f'; x.lineWidth = 5; x.lineJoin = 'round'; x.beginPath(); PT.forEach(p => x.lineTo(...p)); x.stroke()
  const dot = (a, b, r, s, px, dx, dy) => { x.fillStyle = '#c8402f'; x.strokeStyle = '#1c1a1a'; x.lineWidth = r > 6 ? 2.6 : 1.4; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.stroke(); x.font = font(px, 1); x.fillText(s, a + dx, b + dy) }; for (let i = 0; i < 37; i++) { const a = 36 + R() * 480; let b = 36 + R() * 400; if (a < 170 && b < 165) b += 170; dot(a, b, 4.6, 20 + R() * 70 | 0, 13, 8, 5) } dot(150, 420, 10, 40, 25, 16, 26); dot(150, 330, 10, 55, 25, -40, -16); dot(262, 226, 10, 35, 25, -40, -12); dot(372, 214, 13, 78, 38, 20, 32)
  x.strokeStyle = '#5d7a52'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(196, 372); x.lineTo(214, 296); x.stroke(); x.lineWidth = 3; x.beginPath(); x.moveTo(214, 296); x.quadraticCurveTo(226, 276, 238, 282); x.moveTo(214, 296); x.quadraticCurveTo(208, 276, 196, 276); x.stroke(); x.fillStyle = '#1f3a5f'; x.font = font(40, 1); x.fillText('58', 64, 146) }) }
function meeting(ctx, add, g, npc) {
  const { kit } = ctx, P = kit.place, S2 = [], X = MT; const c = new kit.Clay(3); c.box(13, .1, 9, { p: [0, -.1, .5], c: '#59616b', l: 'carpet', uv: .8 }); c.box(13, 7.6, .2, { p: [0, 0, -3.5], c: '#cfd3d2', l: 'plaster' }); c.box(.2, 3.6, 8, { p: [-5.6, 0, .4], c: '#bfc6c8', l: 'plaster' }); c.box(.2, 3.6, 8, { p: [5.6, 0, .4], c: '#bfc6c8', l: 'plaster' }); c.box(3.9, 3.26, .06, { p: [0, .5, -3.36], c: '#efefec', bev: .01 }); c.box(4, .1, .12, { p: [0, 3.72 - .1, -3.34], c: '#7d868b' }); c.box(4.4, .07, 1.5, { p: [0, .7, .9], c: '#8a6a4c', l: 'wood', bev: .03, ro: .35 }); for (const s of [-1, 1]) c.box(.5, .7, .9, { p: [s * 1.5, 0, .9], c: '#4a4f54', bev: .02 })
  for (let i = 0; i < 4; i++) { const x = -1.6 + i * 1.05; c.box(.3, .015, .2, { p: [x, .77, .62 + (i % 2) * .5], c: '#8f979c', bev: .004 }); c.lathe([[0, 0], [.034, 0], [.044, .1], [0, .1]], 9, { p: [x + .28, .77, .7 + (i % 2) * .3], c: '#f1ead9' }) } c.box(.3, .12, .26, { p: [.1, 2.95, 1.2], c: '#e9ecec', bev: .03 }); S2.push(P(c.build('room'), X, 0)); for (let i = 0; i < 3; i++) S2.push(P(kit.officeChair({ seed: i }), X - 1.5 + i * 1.5, 2.05, Math.PI)); S2.push(P(kit.officeChair({}), X + 2.75, .9, -1.57), P(kit.pothos({ seed: 5 }), X - 5, -2.8)); const m = kit.mergeStatic(S2, { chunk: 90 }); m.userData.colliders = []; add(m, 0, 0, 0, 1, { y: 0 })
  const s = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 3), new THREE.MeshBasicMaterial({ map: oilMap() })); add(s, X, -3.32, 0, 1, { y: 2.13 }); s.material.color.setScalar(1.05)
  // 投影机的光
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute([.1, 3, 1.0, -1.7, 3.6, -3.3, 1.7, 3.6, -3.3, 1.7, .7, -3.3, -1.7, .7, -3.3], 3)); bg.setIndex([0, 1, 2, 0, 3, 4, 0, 4, 1, 0, 2, 3]); add(new THREE.Mesh(bg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: THREE.AdditiveBlending, vertexShader: '#include <common>\nvarying float vZ; void main(){ vZ=position.z; vec3 transformed=position;\n#include <project_vertex>\n}', fragmentShader: 'varying float vZ; void main(){ gl_FragColor=vec4(vec3(1.,.9,.7)*.045*(1.-(1.-vZ)/4.6*.7),1.); }' })), X, 0, 0, 1, { y: 0 }); ctx.eng.lights.addLamp({ x: X, y: 2, z: -2.2, color: '#ffe2ae', intensity: .9, range: 5, halo: 0 }); ctx.eng.lights.addLamp({ x: X + 1.6, y: 1.9, z: 2, color: '#ffe8cc', intensity: .7, range: 4.5, halo: 0 })
  const K = [['老K', 2.75, .9, -1.57, 'zhouyi', { jacket: { hue: 0, sat: .3, val: .45 }, shirt: { hue: -160, sat: 2, val: .8 }, hair: { hue: 0, sat: .3, val: 1.6 } }], ['m1', -1.5, 2.02, Math.PI, 'xiaolin', { hoodie: { hue: 170, sat: .7, val: .7 } }], ['m2', 0, 2.02, Math.PI, 'zhouyi', { jacket: { hue: 150, sat: .8, val: .8 } }], ['m3', 1.5, 2.02, Math.PI, 'xiaolin', { hoodie: { hue: -60, sat: .8, val: .9 }, hair: { hue: 12, sat: 1, val: 1.5 } }]]; for (const [id, x, z, r, ch, rc] of K) { const a = npc({ id, name: id, char: ch, opts: { variant: 'nobag', recolor: rc }, x: X + x, z, face: r }); a.setIdle('sit') }
}
