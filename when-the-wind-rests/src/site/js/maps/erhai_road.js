// 环洱海骑行道。西头接南门，东头接喜洲。
//   · 起点 X0：第二章上车（ch2_ride）→ 小游戏 ride1（./ride/game.js）→ 开到大青树下（ch2_stop 合影）
//   · 大青树停车点：平时能走动的只有这一小片。发呆点、下棋的老头、打水漂、自助海棠果；上车可以再骑一趟刷分
//   · spawn 'ride'：直接开跑（南门重玩用）；'leave'：尾声去机场
import { buildStrip, X0, X1, HALF, roadZ, elev, height } from './ride/strip.js'
import { createRide, Trike } from './ride/game.js'
import * as photo from './ride/photo.js'
import * as K from './ride/props.js'
import { stroll, murmurs, skit } from './_west.js'
import { stagecraft, fitDist } from './_lake.js'
import { registerMinigame } from '../game/minigames.js'
import { S, addItem } from '../state.js'

let ride = null, trike = null, cur = 'default', ducks = [], bird = null
const first = () => !!S.flags.c2_market && !S.flags.c2_ride           // 还没骑过那一趟
const go = (g, id, sp) => g.gotoMap(id, sp)
const Z0 = roadZ(X0)
const STORY = [{ scene: 'ch2_ride', if: 'c2_market && !c2_ride' }, { scene: 'ch2_stop', if: 'c2_ride && !c2_stop' }]
const REPLAY = { do: async g => { await g.minigame('ride1', { replay: true }); await g.gotoMap('erhai_road', 'stop', { quiet: true }) }, once: false }

registerMinigame('ride1', async (game, o) => {
  if (!ride || game.eng.stub) return { score: .8 }
  if (!game.ui.isBlack()) await game.ui.fade('out', .35)
  return ride.run(game, o)
})

const def = {
  id: 'erhai_road', name: '环洱海骑行道', sub: '大青树', place: 'xizhou', size: [50, 22], center: [2, 1], get bounds() { return first() ? null : { x0: -13, x1: 17, z0: -4, z1: 3 } },
  camera: { dist: 16.5, pitch: 36, horizon: .275 }, wind: [1, 0, .5], amb: ['lake', 'birds'],
  tod: (S, sp) => { cur = sp; return sp === 'leave' ? 'dawn' : S.ch >= 3 ? 'golden' : 'noon' },
  music: (S, sp) => sp === 'ride' || first() ? 'ride' : 'erhai',
  get spawns() { const at = { x: X0 - 2.1, z: Z0 + 1.7, face: 'e' }, stop = { x: -1.4, z: 1.2, face: 'n' }; return { default: first() ? at : stop, ride: at, leave: { x: X1 - 20, z: 2, face: 'e' }, stop, east: { x: 20, z: 1.4, face: 'w' } } },
  get points() { return first() ? { stop_mid: { x: .6, z: -2.6 }, sign: { x: X0 - .3, z: Z0 + .9 }, trike: { x: X0 + .5, z: Z0 + 1.75, face: 'w' } } : { stop_mid: { x: .6, z: -2.6 }, trike: { x: X1 + 2.6, z: .7, face: 'w' } } },
  trikeRoot: () => trike?.root,

  build(ctx) {
    const { THREE, kit, eng, scene, env } = ctx; ({ bird } = buildStrip(ctx))
    ride = createRide(ctx); trike = ride.trike = new Trike(ctx, cur === 'leave')
    if (first() || cur === 'ride') { trike.x = X0; trike.d = 0 } if (cur === 'leave') trike.x = X1 - 26
    trike.sync(0); bird.x = trike.x - 6
    ctx.onUpdate(() => { const c = eng.cam.cur.x; if (Math.abs(c - bird.x) > 60) bird.x = c - 26; bird.x += eng.clock.dt * (2.2 + (game?.ride?.v || 0) * .92); if (bird.x > c + 34) bird.x = c - 34 })
    // ── 停车点 ──
    const P = (o, x, z, r = 0, s = 1) => kit.place(o, x, z, r, height(x, z) - .02, s), L = []
    for (const [x, z, s] of [[-14.2, -7.4, .94], [17.6, -7.6, .98], [-33, -7, .9], [38, -7.2, 1]]) L.push(P(kit.banyan({ seed: 3 + Math.abs(x | 0), s, seat: true, ribbons: x > 0 }), x, z))
    L.push(P(kit.stoneTable({ chess: true }), -9.6, -5.2, .2), P(kit.stoneStool({}), -10.7, -5.1), P(kit.stoneStool({ seed: 2 }), -8.5, -5.3), P(kit.signpost({ texts: [['喜洲　周城', 'r'], ['大理古城', 'l']] }), 5.2, -3.7), P(kit.bench({ len: 2 }), 9.4, -7.6, Math.PI))
    L.push(P(kit.basket({ fill: 'plum', s: 1.1 }), 12.6, -4.6, .3), P(kit.basket({ fill: 'plum', flat: true, seed: 5 }), 13.5, -4.3), P(kit.standSign({ text: '海棠果|两块一包', sub: '钱放盒子里|不找', style: 'black' }), 11.7, -4.4, .25), P(kit.fishingBoat({ color: '#3f6d7c', seed: 9 }), -1.5, -12.4, .35))
    L.at(-1).position.y = -.25; L.push(P(kit.rocks({ n: 6, r: 1.5 }), 4.4, -9.4), P(kit.rocks({ seed: 4, r: 1.2 }), -5.4, -9.7), P(kit.reeds({}), -8.6, -10.4), P(kit.reeds({ seed: 3 }), 8.2, -10.6), P(kit.reeds({ seed: 5 }), 12.4, -10.2), P(kit.bicycle({}), 7.4, -4.1, .5), P(kit.bicycle({ color: '#c8402f', seed: 3 }), 8.2, -4.2, .62), P(kit.streetLamp({ style: 'old' }), 1.9, -3.9))
    for (let i = 0; i < 9; i++) L.push(P(kit.crop({ kind: 'veg', w: 5, d: 2.4, seed: i }), -22 + i * 6, 6.3)); for (let i = 0; i < 24; i++) L.push(P(kit.cosmos({ seed: i % 5, s: .75 }), -24 + i * 2.2 + ctx.rng(), 4 + ctx.rng() * .7, ctx.rng() * 6))
    const M = kit.mergeStatic(L, { chunk: 22 }); ctx.add(M, 0, 0, 0, 1, { y: 0 })
    ctx.collider(2, 4.4, 50, 1); for (const [x, z] of [[4.4, -9.4], [-5.4, -9.7]]) ctx.collider({ type: 'circle', x, z, r: .9 })
    for (let i = -7; i < 9; i++) { if (i > -2 && i < 3) continue; const e = new kit.Clay(i + 40); e.box(.3, .5, .3, { c: '#d8d2c2', l: 'rock', bev: .05 }); ctx.add(e.build('stub'), i * 3, -8.3) }
    // 停着的车
    if (!first() && cur !== 'leave') { ctx.interact({ id: 'trike', x: X1, z: roadZ(X1) - 1.2, r: 2.1, h: .9, y: 1.7, label: '上车', name: '风火轮' }); ctx.collider(X1, roadZ(X1) - 1.2, 2.8, 1.25) }
    // 人
    ctx.npc({ id: '李大爷', char: 'villager4', x: -10.7, z: -5.1, face: 'e', name: '李大爷', solid: false }).play('sit', { loop: true, seat: .42 }); ctx.npc({ id: '张大爷', char: 'villager3', x: -8.5, z: -5.3, face: 'w', name: '张大爷', solid: false }).play('sit', { loop: true, seat: .42 }); for (const n of ['李大爷', '张大爷']) eng.npcs.get(n)._keep = true
    if (cur !== 'leave') { const a = ctx.npc({ id: 'yk1', char: 'tourist2', x: 13, z: 1.3, talk: false }), b = ctx.npc({ id: 'yk2', char: 'tourist4', x: 3, z: -8, face: 'n', talk: false }); stroll(ctx, a, [[-18, 1.5, .2], [22, 1.2, 1]], { speed: 1.5 }); b.setIdle('phone'); murmurs(ctx, 'bark_pier', [a, b]) }
    if (S.flags.side_chess_b) ctx.add(kit.strawStool({}), -9.5, -4.1)
    ctx.bench({ id: 'dashu', x: 9.4, z: -7.5, face: 'n', view: { pull: 1, x: 7, z: -8.5, dist: 17 } })
    ctx.interact({ id: 'skip', x: 1, z: -9.2, r: 1.5, label: '捡起来', name: '扁石头' })
    ctx.interact({ id: 'fruit', x: 12.9, z: -4.4, r: 1.6, label: '尝尝', name: '海棠果' })
    ctx.trigger({ id: 'to_east', x: 26, z: 0, w: 1.6, d: 8 }); ctx.trigger({ id: 'to_west', x: -22, z: 0, w: 1.6, d: 8 })
    // 田埂上的七只鸭子（加一只小的）
    ducks = Array.from({ length: 8 }, (_, i) => { const m = K.duck(kit, THREE, i === 7 ? .5 : i === 6 ? 1.05 : 1); m.visible = false; ctx.add(m, 0, 0); return m })
    ctx.onUpdate((dt, t) => ducks.forEach((m, i) => { if (!m.visible) return; const v = i < 6 ? 1 : i === 6 ? .8 : 1.2; m.userData.dx = (m.userData.dx || 0) + dt * .42; const x = m.userData.x0 + m.userData.dx; m.position.set(x, height(x, -3.6) + .02, -3.6 + (i === 6 ? .16 * Math.sin(t * 2) : 0)); m.rotation.y = Math.PI / 2 + (i === 6 ? .35 * Math.sin(t * 2) : 0); m.userData.waddle(t * 9 + i, v) }))
  },

  on: {
    get enter() { return cur === 'ride' && !first() ? REPLAY : STORY },
    trigger: { to_east: g => go(g, 'zhoucheng', 'road'), to_west: g => go(g, 'oldtown', 'gate') },
    talk: { 李大爷: { scene: 'side_chess', once: false }, 张大爷: { scene: 'side_chess', once: false } },
    interact: { trike: board, skip: skipStone, fruit },
  },
  calls: {
    /** 上车前：阿云已经站在车斗里了 */
ride_ready: g => { g.eng.player.teleport(X0 - 2.1, Z0 + 1.7, 'e'); trike.x = X0; trike.d = 0; trike.sync(0); trike.board(g.stage.find('ayun'), 'stand'); const x = g.stage.find('xiaoman'); if (x) { x.free = true; x.teleport(X0 + .5, Z0 + 1.75, 'w') } },
    /** 停车：三个人散在湖边，风火轮在旁边 */
    stop_ready: async g => {
      const { eng, stage } = g; trikeHome(); const a = stage.find('ayun'), x = stage.find('xiaoman'); eng.player.teleport(-1.3, -2.6, 's')
      if (a) { a.free = true; a.teleport(.4, -3.2, 's') } if (x) { x.free = true; x.teleport(2, -2.5, 's') }
      eng.cam.follow(eng.player.obj, true); eng.cam.focus({ x: -2.9, z: -2.4 }, { dist: 15.5, time: .01 })   /* 先让人看见停着的车 */; await g.ui.fade('in', .7)
    },
    photo: async (g, k) => { if (k !== 'fixed') photo.flash(g); await photo.show(g, k === 'fixed') },
    photo_off: () => photo.hide(),
    /** 尾声：车慢慢滑过来，停一下 */
    leave_roll: async g => {
      const { eng } = g, T = stagecraft(g), x = g.stage.find('xiaoman') || eng.addNpc({ id: 'xiaoman', char: 'xiaoman', x: X1, z: 0, talk: false }); trike.empty(); trike.x = X1 - 17; trike.d = -.9; trike.board(x, 'driver'); trike.board(eng.player, 'near'); eng.followers.list.forEach(f => { if (f !== x) { f.visible = false; f.free = true } })
      const tg = { position: { x: 0, y: .3, z: 0 } }; g._leaveTg = tg; const aim = () => { tg.position.x = trike.x + 1.6; tg.position.z = -1.2 }; aim(); eng.cam.setBounds(null); eng.cam.follow(tg, true); g._leaveAim = aim
      const x0 = trike.x; T.tween(7.5, k => { const q = x0 + 17 * k; trike.car.userData.roll(q - trike.x); trike.x = q; trike.sync(0); aim() }, t => 1 - (1 - t) ** 2.2); await T.wait(2.4)
    },
    leave_close: (g, k) => { const T = stagecraft(g), t = +k || 1; T.cam({ x: trike.x + .15, y: .75, z: .1 }, { dist: fitDist(g.eng, t > 1 ? 2.3 : 3.1, t > 1 ? 4.4 : 5.6), pitch: 21, time: 3 }) }, leave_wide: g => g.eng.cam.release(2.5),
    leave_ducks: g => { ducks.forEach((m, i) => { m.visible = true; m.userData.dx = 0; m.userData.x0 = X1 + 4 - i * .62 - (i === 6 ? .5 : i === 7 ? .7 : 0) }) },
    leave_go: async g => { const T = stagecraft(g); let v = 0; const map = g.eng.mapRoot; g.audio.sfx('ebike_start'); const off = g.eng.onUpdate(dt => { if (g.eng.mapRoot !== map) return off(); v = Math.min(8, v + dt * 2.6); trike.car.userData.roll(v * dt); trike.x += v * dt; trike.sync(dt); g._leaveTg.position.x += Math.max(0, v - 3) * dt * .8 }); await T.wait(1.6) },
  },
}
export default def

function trikeHome() { trike.empty(); trike.x = X1; trike.d = -1.2; trike.yaw = Math.PI / 2; trike.roll = trike.pitch = trike.hop = 0; trike.sync(0) }

async function board(g) {
  const best = S.flags.ride_best, i = await g.ui.choice(best ? `风火轮。最好成绩 ${best}。` : '风火轮。', ['从南门再骑一趟', '往喜洲、周城', '回古城', '不走'], { noLog: true })
  if (i === 0) return go(g, 'erhai_road', 'ride'); if (i === 1) return go(g, 'zhoucheng', 'road'); if (i === 2) return go(g, 'oldtown', 'gate')
}

/** 打水漂。阿云在场的话，石头会多跳几下 */
async function skipStone(g) {
  const T = stagecraft(g), { eng } = g, { THREE } = eng.ctx, p = eng.player, ay = g.stage.find('ayun'), help = ay && Math.random() < .45
  p.lookAt({ x: 1, z: -20 }); p.play('attack', {}); await T.wait(.35); T.sfx('swing', { vol: .5 })
  const n = 1 + Math.floor(Math.random() * Math.random() * 7) + (help ? 5 : 0), m = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 5).scale(1, .4, 1), new THREE.MeshStandardMaterial({ color: '#5d625f' })); m.castShadow = true; eng.scene.add(m)
  let x = p.x, z = p.z, L = 3.4, y0 = 1; if (help) { eng.setWind(0, -1, 1, .4); ay.play('cast', {}) }
  for (let i = 0; i <= n; i++) { const x0 = x, z0 = z, l = i ? L : -11.8 - z; await T.tween(i ? .1 + L * .07 : .42, k => { m.position.set(x0 + .3 * k, (i ? 0 : (1 - k) * y0) - .2 + Math.sin(k * Math.PI) * L * .2, z0 - Math.abs(l) * k); m.rotation.y += .5 }, t => t); x += .3; z -= Math.abs(l); eng.fx.burst('ring', { x, y: -.2, z }, { n: 1, scale: 2.4 }); eng.fx.burst('splash', { x, y: -.2, z }, { n: 5 }); T.sfx(i === n ? 'splash' : 'drip', { rate: 1 + i * .06, vol: .6 }); L *= .86 }
  m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); if (help) eng.setWind(1, 0, .5, 1)
  const b = S.flags.skip_best || 0; if (n > b) S.flags.skip_best = n; g.ui.toast(help ? `${n} 下。阿云在旁边装没事。` : n === 1 ? '一下。算是扔进去的。' : `${n} 下${n > b && b ? '，新纪录' : ''}`)
}
async function fruit(g) {
  if (S.flags.fruit_n >= 3) return g.ui.toast('盒子满了，筐见底了。')
  const i = await g.ui.choice('没有人看摊。盒子里有几张零钱。', ['放两块，拿一包', '不拿']); if (i) return
  if (S.money < 2) return g.ui.toast('兜里没有零钱。'); S.money -= 2; S.flags.fruit_n = (S.flags.fruit_n || 0) + 1; addItem('diaomei', 1); g.audio.sfx('coin'); await g.ui.gotItem('diaomei', 1)
}
