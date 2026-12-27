// 双廊渔村：段三爷的小码头。没有风的黄昏 → 月夜。对岸半岛上那座白楼亮着冷光。
import { S } from '../state.js'
import { THREE, lerp, clamp, ss, addTod, stagecraft, hold, shader, mesh, lump, G, glowDot, rngOf, fitDist } from './_lake.js'
import { murmurs } from './_west.js'
import { stallRule } from './_stall.js'

addTod('duskstill', { base: 'dusk', stars: .5, clouds: .25 })
const noWind = () => S.flags.c3_done && !S.flags.c4_done, night = () => S.flags.c4_duan && !S.flags.c4_done
const Y0 = -.5                                                   // 水面
const quayZ = x => -4.4 + .5 * Math.sin(x * .3) - ss(9, 20, x) * 2.2 + ss(-12, -22, x) * 1.2   // 岸线

const def = {
  id: 'shuanglang', name: '双廊', sub: '渔村', place: 'haidong', size: [52, 40], center: [0, -2], seed: 12,
  tod: () => night() ? 'moon' : S.flags.c5_shore ? 'dusk' : 'golden', wind: () => noWind() ? [0, 0, 0] : [1, 0, .4], music: 'shuanglang', amb: () => noWind() ? ['still_harbor'] : ['lake', 'birds'],
  camera: { dist: 16.5, pitch: 37, horizon: .25 }, bounds: { x0: -15, x1: 15, z0: -13, z1: 7 },
  spawns: { default: { x: -9, z: 1.4, face: 'e' } },
  points: { boat: [4.6, -13] },
  build(ctx) { return def._build(ctx) },
  _build(ctx) {
    const { eng, scene, kit, env } = ctx, P = kit.place, r = rngOf(4); this.ctx = ctx
    ctx.height((x, z) => { const d = z - quayZ(x); return d > 0 ? .02 + ss(9, 15, z) * .5 : Math.max(-3.4, -1.0 + d * .3) })
    // ── 石板埠头 ──
    const alley = [[-26, 2.8], [-15, 2.5], [-6, 1.2], [4, .2], [13, -.6], [21, -1.4]], back = [[-8.4, 1.6], [-9.2, 7], [-8, 14]]
    scene.add(env.makeGround({ layers: ['cobble', 'slab', 'dirt', 'gravel', 'grass'], outer: 'gravel', splat: (x, z) => { const d = z - quayZ(x), n = env.fbm2(x * .4, z * .4, 6, 3), a = Math.min(env.distToPath(alley, x, z), env.distToPath(back, x, z)); return d < .1 ? { gravel: 1 } : { cobble: 1, slab: ss(2.2, 1.2, a) * 2, dirt: ss(.6, .75, n) * .7, grass: ss(.62, .72, env.fbm2(x * .3, z * .3, 3, 3)) * ss(5, 9, z) * 1.6 } } }))
    // 埠头的石沿与两级下水的石阶
    const edge = []; for (let x = -25; x < 26; x += 1.05) { if (Math.abs(x - 3) < 1.4) continue; const z = quayZ(x + .5), a = Math.atan2(-(quayZ(x + 1.05) - quayZ(x)), 1.05), c = new kit.Clay(x * 9 + 300 | 0); c.box(1.02, .62, .55, { p: [0, -.5, 0], c: ['#8f918c', '#9d9d95', '#83878a'][Math.abs(x * 7 | 0) % 3], l: 'rock', bev: .05, j: .02 }); edge.push(P(c.build('edge'), x + .5, z, a, 0)) }
    // ── 房子：左右两簇，中间留给湖 ──
    const items = [...edge,
      P(kit.house({ floors: 2, w: 6.4, seed: 5, bougain: true, couplet: '一网明月|半船清风|渔家' }), -17.4, -1.6, .10), P(kit.house({ shop: '码头小卖部', kind: 'grocery', w: 5.4, seed: 9 }), -11.2, -1.4, .04), P(kit.windChime({ kind: 'shell' }), -9.1, 1.15), P(kit.strawStool({}), -7.9, .75), P(kit.wall({ len: 3.2, style: 'pebble', vine: true, h: 1.5 }), -7.1, -2.6), P(kit.house({ shop: '船家小馆', kind: 'tea', w: 5.6, seed: 3, banner: '鱼' }), 18.6, -3.6, -.16), P(kit.wall({ len: 3.4, style: 'pebble', h: 1.4 }), 13.9, -3.7, -.12),
      P(kit.lantern({ p: [0, 2.5, 0], s: .9, text: '渔' }), -8.6, -1.1), P(kit.streetLamp({ style: 'old' }), -.9, -3.7), P(kit.streetLamp({ style: 'old' }), 9.4, -4), P(kit.streetLamp({ style: 'old' }), -14.2, 4.4),
      P(kit.basket({ fill: 'empty', seed: 2 }), -4.9, -2.4), P(kit.basket({ fill: 'cloth', seed: 4 }), 7.9, -3.4), P(kit.pot({ kind: 'camellia' }), -14.2, .6), P(kit.pot({ kind: 'herb' }), -13.5, .7), P(kit.potRow({ n: 4, w: 2.2 }), 16.2, -1.3, -.16), P(kit.bins({ n: 2 }), -21, 1), P(kit.bicycle({ style: 'post' }), 13, -2.7, .3), P(kit.stoneStool({}), 7.4, -.4), P(kit.stoneStool({}), 9.6, -.2),
      P(kit.rocks({ s: .7, n: 5, r: 1.6 }), -21, -6.4, 0, -.9), P(kit.rocks({ s: .8, n: 5, r: 1.8, seed: 5 }), 22, -9.6, 1, -.9), P(kit.rocks({ s: .5, n: 4, r: 1.2, seed: 8 }), 12, -7.6, 2, -.95), P(kit.ebike({ color: '#c9b458' }), 11.6, 2.8, 1.9)]
    ctx.add(kit.mergeStatic(items), 0, 0, 0, 1, { y: 0 })
    this._racks(ctx)
    // ── 码头 ──
    const PX = 3, pierZ = -4.2, dk = kit.pier({ len: 10, w: 2.1, h: .56, platform: true, lamp: true }); const posts = [[2, -6], [4, -6], [2, -9], [4, -9], [2, -12], [4, -12]].map(([x, z]) => ({ x, z, r: .12 })); ctx.add(dk, PX, pierZ, 0, 1, { y: Y0 }); kit.addPlatforms(ctx, dk); ctx.platform({ x: PX, z: pierZ + .3, w: 2.2, d: 1.6, y: .05 })
    // ── 段三爷的船、主任、别的船 ──
    const boat = this.boat = kit.fishingBoat({ len: 4.8, canopy: false, seed: 6, color: '#2f6d7c', bob: false }); ctx.add(boat, 5.35, -11.2, 0, 1, { y: Y0 + .04, collide: false }); boat.userData.home = boat.position.clone()
    for (const [x, z, a, s] of [[-3.4, -8.4, .5, 3], [-7.6, -7.4, -.25, 4], [11.6, -10, 1.9, 5], [15.6, -12.4, .3, 7]]) ctx.add(kit.fishingBoat({ seed: s, len: 3.8, canopy: s % 2 === 0, color: ['#8a5a3c', '#3f7f8f', '#b0583c'][s % 3], bob: !noWind() }), x, z, a, 1, { y: Y0 + .04, collide: false })
    for (const [x, z] of [[-1, -15], [9, -17], [-10, -14]]) ctx.add(kit.buoy({}), x, z, 0, 1, { y: Y0, collide: false })
    ctx.add(kit.cormorantRack({ w: 1.9, h: .95 }), 1.35, -13.5, 0, 1, { y: .02 + Y0 + .5 })
    if (!S.flags.c4_boat || S.flags.c4_done) {
      this.sy = ctx.npc({ id: 'duansanye', char: 'duansanye', name: '段三爷', x: 3.75, z: -11.5, face: 's', idle: 'work', talkR: 1.7 })
      this.co = ctx.npc({ id: 'cormorant', char: 'cormorant', name: '主任', x: 3.6, z: -13.5, face: .5, solid: true, r: .2, blob: .25 })
      const band = lump([[G.torus(.052, .016, 12), '#d0382c', { r: [1.57, 0, 0] }], [G.box(.03, .11, .012), '#d0382c', { p: [.02, -.05, .06], r: [.2, 0, .2] }]]); this.co.char.attach?.('neck', band); band.position.y = .02
      ctx.npc({ id: 'cat_yueliang', char: 'cat', opts: { color: 'tuxedo' }, x: 2.35, z: -10.6, face: 2.7, idle: 'sit', solid: false, blob: .24 })
    }
    ctx.interact({ id: 'look_kaoqin', x: 4, z: -9.9, r: 1.1, label: '看看', name: '考勤表' }); ctx.interact({ id: 'look_yuwang', x: -2.6, z: -2.2, r: 1.5, label: '看看', name: '渔网' })
    const kq = lump([[G.box(.42, .34, .02), '#f0e8d2'], [G.box(.42, .05, .024), '#b8432f', { p: [0, .13, 0] }], ...Array.from({ length: 12 }, (_, i) => [G.box(.03, .03, .024), '#2f5f8f', { p: [-.15 + (i % 6) * .06, .04 - (i / 6 | 0) * .09, .002] }])]); kq.position.set(-.5, .52, .75); kq.rotation.set(-.3, .5, 0); boat.add(kq)
    const lamp = lump([[G.cyl(.02, .02, .9, 5), '#6b4f34', { p: [0, .45, 0] }], [G.box(.16, .2, .16), '#ffd98a', { p: [0, .98, 0] }], [G.cyl(.02, .15, .1, 4), '#4a3626', { p: [0, 1.13, 0], r: [0, .78, 0] }]]); lamp.position.set(.42, .3, -1.95); lamp.userData.lights = [{ x: 0, y: 1, z: 0, color: '#ffb866', intensity: .55, range: 5, halo: .4 }]; boat.add(lamp); eng._scan(lamp)
    // 酸辣鱼的桌子
    ctx.add(this._table(), 8.5, -.35)
    ctx.interact({ id: 'fishpot', x: 8.5, z: -.35, r: 1.4, label: '尝尝', name: '酸辣鱼' })
    ctx.interact({ id: 'jar', x: -4.9, z: -2.4, r: 1.1, label: '翻翻', name: '空鱼篓', if: 0 })
    // 发呆：石埠边（凳子要落在岸上：岸线在 z≈-4）
    ctx.add(kit.bench({ style: 'stone' }), 6.0, -3.15, Math.PI); ctx.bench({ id: 'yucun', x: 6.0, z: -3.15, face: 'n', open: true, view: { pull: 1 } })
    // 村里人
    ctx.npc({ id: 'nv', char: 'villager2', name: '补网的大嬢', x: -.9, z: -1.7, face: -.9, idle: 'work' }); ctx.npc({ id: 'child', char: 'child1', name: '小孩', x: -6.2, z: 3.4, face: 'n', idle: 'idle' }); ctx.npc({ id: 'chunsao', char: 'villager1', opts: { palette: 2 }, name: '春嫂', x: -12.7, z: 1.45, face: .5, talkR: 1.4 }); ctx.interact({ id: 'stall_matou', x: -10.7, z: 1.5, r: 1.15, h: 1.3, label: '买点', name: '码头小卖部' })
    ctx.npc({ id: 'laoyang', char: 'villager3', name: '老杨', x: -7.9, z: .75, face: .3, idle: 'sit', seat: .3, blob: .3 })
    if (!night()) ctx.npc({ id: 'paizhao', char: 'tourist1', opts: { palette: 1 }, name: '拍照的姑娘', x: 11.3, z: -4.0, face: 'n', idle: 'photo' })
    murmurs(ctx, 'bark_shuanglang', ['nv', 'laoyang'])
    // ── 湖、山、对岸 ──
    this.water = env.makeWater({ level: Y0, posts, swell: noWind() ? .35 : 1, foam: noWind() ? .35 : 1 }); scene.add(this.water)
    scene.add(env.makeSky(), env.makeMountains({ layers: 4, near: -520, height: [18, 84], snow: .6 }), env.makeFarShore({ z: -330, villages: 6, houses: 12, trees: 170 }), env.makeClouds({ count: 4, y: [70, 130] }))
    this.isle = this._isle(ctx); scene.add(this.isle)
    scene.add(kit.instanced(kit.reeds, Array.from({ length: 14 }, () => { const x = r() < .5 ? -15 - r() * 9 : 15 + r() * 9; return { x, y: -.9, z: quayZ(x) - .7 - r() * 1.4, rot: r() * 6, s: .8 + r() * .5 } }), { variants: 2 }))
    ctx.add(kit.hackberry({ s: 1, seed: 3, dens: .6 }), -20.6, 7.4, 0, 1, { occluder: true })
    if (night()) eng.fx.weather('fireflies', .35, 0)
    ctx.trigger({ id: 'exit_w', x: -24.6, z: 2.6, w: 1.6, d: 5 }); ctx.interact({ id: 'exit', x: -23, z: 2.7, r: 1.7, label: '回去', name: '去别处' })
    // 阿云淡着
    if (S.flags.c4_busy && !S.flags.c4_done) fadeAyun(ctx)
  },
  /** 晾鱼架、渔网 */
  _racks(ctx) {
    const { kit } = ctx, r = rngOf(2)
    const fishRack = () => { const c = new kit.Clay(3); c.hit('box', 0, 0, 2.9, .3); for (const s of [-1, 1]) { c.cyl(.05, .045, 1.9, 6, { p: [s * 1.4, 0, .22], r: [-.12, 0, 0], c: '#8d7759', l: 'wood' }); c.cyl(.05, .045, 1.9, 6, { p: [s * 1.4, 0, -.22], r: [.12, 0, 0], c: '#8d7759', l: 'wood' }) } for (const y of [1.78, 1.12]) { c.tube([[-1.55, y, 0], [1.55, y, 0]], .028, 5, { c: '#a08a62', l: 'wood' }); for (let i = 0; i < 11; i++) { const x = -1.3 + i * .26, L = r.range?.(.3, .4) ?? .3 + r() * .12; c.blob(.055, L / 2, .03, { p: [x, y - .06 - L / 2, 0], c: i % 3 ? '#c9b78f' : '#b79c74', seg: 7, bend: (X, Y) => .06 * (1 - Y) }); c.box(.10, .07, .012, { p: [x, y - .13 - L, 0], c: '#a88c66', bev: .004 }) } } return c.build('fishRack') }
    const net = (w, seed) => { const c = new kit.Clay(seed); c.hit('box', 0, 0, w, .3); for (const s of [-1, 1]) c.cyl(.06, .05, 2.2, 6, { p: [s * w / 2, 0, 0], c: '#7d6a52', l: 'wood' }); c.tube([[-w / 2, 2.12, 0], [0, 2.02, 0], [w / 2, 2.12, 0]], .02, 5, { c: '#cbb58a' }); c.grid((u, v) => [(u - .5) * w * .96, lerp(.12, 2.06 - .1 * Math.sin(u * 3.14), v), .10 * Math.sin(u * 9) * (1 - v) + .25 * (1 - v) ** 2], 12, 7, { l: 'net', rect: [0, 0, w * .7, 1.4], c: '#9fc0b0', bend: (x, y) => (2.1 - y) * .16, nfn: () => [0, .3, .95] }); for (let i = 0; i < 9; i++) c.blob(.05, .05, .05, { p: [-w / 2 + .3 + i * (w - .6) / 8, .16, .28], c: i % 2 ? '#e8573a' : '#f3ecdc', seg: 7 }); return c.build('net') }
    ctx.add(kit.mergeStatic([kit.place(net(3.6, 4), -2.6, -3, .05), kit.place(net(2.8, 6), 12.2, .8, -.5), kit.place(fishRack(), -5.9, .2, .25), kit.place(fishRack(), 15.2, 1.6, -.3)]), 0, 0, 0, 1, { y: 0 })
  },
  _table() {
    const { kit } = this.ctx, g = new THREE.Group(), t = lump([[G.cyl(.62, .62, .05, 22), '#a8744a', { p: [0, .5, 0] }], [G.cyl(.09, .13, .5, 8), '#6d4a30', { p: [0, .25, 0] }], [G.cyl(.36, .26, .16, 20), '#33302e', { p: [0, .61, 0] }], [G.cyl(.32, .32, .01, 20), '#c8472a', { p: [0, .68, 0] }], ...[0, 1, 2, 3, 4].map(i => [G.box(.13, .03, .06), i % 2 ? '#f0d9a0' : '#e9efe6', { p: [Math.cos(i * 1.3) * .17, .69, Math.sin(i * 1.3) * .17], r: [0, i, .1] }]), ...[0, 1, 2, 3].map(i => [G.cyl(.09, .055, .06, 12), '#f3efe4', { p: [Math.cos(i * 1.57 + .5) * .5, .56, Math.sin(i * 1.57 + .5) * .5] }])]); g.add(t)
    g.userData.colliders = [{ type: 'circle', x: 0, z: 0, r: .62 }]; let a = 0; g.userData.update = dt => { if ((a += dt) > .5 && !night()) { a = 0; this.ctx.eng.fx.burst('smoke', { x: g.position.x, y: .8, z: g.position.z }, { n: 1, scale: .6 }) } }; void kit; return g
  },
  /** 对岸：罗荃半岛、塔、静音楼。冷得很整齐的光 */
  _isle(ctx) {
    const { env } = ctx, g = new THREE.Group(), r = rngOf(9), geo = new THREE.PlaneGeometry(150, 46, 60, 16).rotateX(-Math.PI / 2), p = geo.attributes.position
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), u = x / 75, k = Math.max(0, 1 - u * u) ** .8 * ss(23, 6, z) * ss(-23, -4, z); p.setY(i, -1.5 + k * (13 + 5 * Math.sin(x * .05 + 1)) + (env.fbm2(x * .12, z * .12, 4, 3) - .5) * 5 * k) } geo.computeVertexNormals()
    const land = shader({ v: 'varying vec3 vN;', vm: 'vN=normal;', f: 'varying vec3 vN; void main(){ float n=texture2D(tN,vW.xz*.03).r,m=texture2D(tN,vW.xz*.12).b; vec3 c=mix(vec3(.10,.15,.08),vec3(.26,.27,.20),smoothstep(.5,.8,n)); c*=.6+.7*m; vec3 l=c*(eAmb*2.4+eLightCol*max(0.,dot(normalize(vN),eLightDir))*.4); l=envFog(l,vD*.5,vW,vW-cameraPosition); gl_FragColor=vec4(l,1.); }' }); g.add(mesh(geo, land))
    const lit = shader({ v: 'attribute vec3 color; varying vec3 vC,vL,vN;', vm: 'vC=color; vL=position; vN=normal;', f: `varying vec3 vC,vL,vN; void main(){ vec3 l=vC*(eAmb*2.6+eLightCol*max(0.,dot(normalize(vN),eLightDir))*.38); float w=0.; if(vC.b>.85&&abs(vN.y)<.3){ vec2 q=vec2((vL.x+vL.z)*.62,vL.y*.62); vec2 f=abs(fract(q)-.5); float h=fract(sin(dot(floor(q),vec2(12.9,78.2)))*4375.5); w=step(max(f.x*1.25,f.y*1.6),.36)*eLamp*(h>.45?.75:.10); } l=envFog(l,vD*.5,vW,vW-cameraPosition); l=mix(l,vec3(.80,1.02,1.12),w*.92); gl_FragColor=vec4(l,1.); }` })
    g.add(lump([[G.box(30, 6, 9), '#f4f7f8', { p: [4, 13, 4] }], [G.box(22, 5, 8), '#f4f7f8', { p: [7, 18.5, 3] }], [G.box(13, 6.4, 7), '#f4f7f8', { p: [10, 24, 2] }], [G.box(31, .5, 10), '#9fb0b4', { p: [4, 16.2, 4] }], [G.box(23, .5, 9), '#9fb0b4', { p: [7, 21.2, 3] }], [G.box(14.5, .5, 8), '#9fb0b4', { p: [10, 27.4, 2] }]], lit))
    const tw = []; for (let i = 0; i < 9; i++) { const w = 3.4 - i * .28; tw.push([G.box(w, 1.5, w), '#cfc8b4', { p: [-34, 13 + i * 1.75, 4] }], [G.box(w + .9, .28, w + .9), '#6d6a60', { p: [-34, 13.9 + i * 1.75, 4] }]) } g.add(lump(tw, lit))
    const tr = [], ico = new THREE.IcosahedronGeometry(1, 1); for (let i = 0; i < 300; i++) { const x = (r() - .5) * 128, z = 2 + r() * 14, u = x / 75; if (Math.abs(x - 6) < 18 && z < 11) continue; const k = 1 + r() * 1.1; tr.push([ico, ['#2b3a24', '#34452b', '#3f4d2f'][i % 3], { p: [x, -1 + Math.max(0, 1 - u * u) ** .8 * ss(23, 6, z) * 12 + k * .6, z], s: [k, k * 1.25, k] }]) } g.add(lump(tr, lit))   // 树和山用同一套远雾，不然傍晚会糊成一片片土黄
    const gl = glowDot('#bfe9ff', 46, night() ? .32 : .06); gl.position.set(7, 19, 9); g.add(gl); g.scale.set(1, .82, 1); g.position.set(26, Y0, -245); return g
  },

  on: {
    enter: [],
    trigger: { exit_w: { do: leave, once: false } },
    talk: {
      duansanye: [{ scene: 'npc_duansanye_5', if: 'c5_shore' }, { scene: 'npc_duansanye_4', if: 'c4_done' }, { scene: 'ch4_boat', if: 'c4_duan && !c4_boat' }, { scene: 'ch4_duan', if: 'c4_busy && !c4_duan' }, { scene: 'npc_duansanye_4' }],
      cormorant: { scene: 'npc_zhuren' },
      nv: g => line(g, '补网的大嬢', noWind() ? '没风，网都不用压石头了。清闲得心慌。' : '听见没？桨叶子在敲船帮。这才像个码头。'),
      chunsao: chat('春嫂', ['风铃好几天没响了。来了人我都不晓得，下回你咳一声。', '电风扇昨天卖脱两台。往年一年都卖不脱一台。'], ['听见没？响了。你还没走到门口，我就晓得来人了。', '电风扇退给厂家了。厂家问我哪点坏，我说风回来了。']),
      laoyang: chat('老杨', ['打了三十年鱼，我就会一样：看风。这几天抬起头，不晓得看哪样。', '段三爷说他退休了。天天八点站到那儿，那叫返聘。'], ['东南风，三级，下半天要转。你看，我又有用了。', '网我不下了。风还是要看的。']),
      paizhao: chat('拍照的姑娘', ['你看这个倒影，一点都不用修。……就是拍出来像修过的。', '我等了一早上，水动都不动。我还以为手机卡了。'], ['风太大，头发全糊脸上了。你看，这张最好。', '倒影没有了。没事，本来也不是来看倒影的。']),
      child: g => line(g, '小孩', noWind() ? '我打水漂，打了十四下。水太平了，不算数。' : '今天只打了三下。但是有浪！'),
    },
    interact: {
      exit: leave,
      stall_matou: g => { if (!noWind()) g.ui.snd('windchime'); return STALL(g) },
      fishpot: g => g.ui.toast(S.flags.c4_duan ? '锅底还剩一片木瓜。周逸捞走了' : '汤还没开。段三爷说：主任说，急不得'),
      jar: async g => { if (S.flags.sl_jar) return g.ui.toast('真的空了'); S.flags.sl_jar = 1; g.story && (S.money += 12); g.ui.snd('coin'); g.ui.toast('鱼篓底下压着十二块钱，和一张字条：买盐。先欠着', 3600); g.ui.hud.refresh?.() },
    },
  },
  calls: {
    // —— 向主任汇报 ——
    duan_place(g) { // 黑场里站好：五个人挤在码头头上，主任站正中
      const T = stagecraft(g), put = (id, x, z, f) => { const a = hold(g, id); if (!a) return; a.teleport(x, z, f); a._keep = true; a.char?.look?.(null) }
      put('zhouyi', 2.2, -11.55, 1.2); put('xiaoman', 2.35, -12.55, .75); put('duansanye', 3.8, -11.6, -.5); put('cormorant', 3.02, -12.0, .1); put('ayun', 3.5, -12.95, -.2)
      { const d = g.stage.find('duansanye'), st = def.sanyeSt = def.ctx.kit.strawStool({}); st.position.set(3.8, T.eng.nav.heightAt(3.8, -11.6), -11.6); def.ctx.scene.add(st); d?.play('sit', { loop: true, fade: 0, seat: .3 }) }   // 老头是坐着的
      T.cut({ x: 3, z: -11 }, { dist: fitDist(T.eng, 7, 12), pitch: 27, horizon: .26 }); T.cam({ x: 3.0, z: -11.9 }, { dist: fitDist(T.eng, 3, 5.8), pitch: 21, horizon: .24, time: 5 })
    },
    zhuren(g, what = 'look') { // 主任的特写：看他一眼 / 把头转开 / 点头
      const T = stagecraft(g), c = g.stage.find('cormorant'), p = T.eng.player; if (!c || T.fast) return; T.cam({ x: c.x - .15, y: c.pos.y - .1, z: c.z }, { dist: fitDist(T.eng, 1.7, 3.5), pitch: 15, horizon: .22, time: what === 'look' ? 1.2 : .9 })
      if (what === 'look') { c.char.look?.(p.char); return T.wait(1.4) } if (what === 'away') { c.char.look?.(null); c.face(2.0); return T.wait(1.3) }
      c.face(-.7); c.char.look?.(p.char); return T.wait(1.1).then(() => { c.play('nod', {}); T.sfx('cormorant', { vol: .5 }); return T.wait(1.3) })
    },
    duan_all(g) { const T = stagecraft(g); T.cam({ x: 3.0, z: -11.9 }, { dist: fitDist(T.eng, 3, 5.8), pitch: 21, horizon: .24, time: 1.3 }) },
    dinner_place(g) { // 天擦黑，围着一口锅
      def.sanyeSt?.removeFromParent(); def.sanyeSt = null
      const T = stagecraft(g), k = def.ctx.kit, put = (id, x, z, f, sit = true) => { const a = hold(g, id); if (!a) return; a.teleport(x, z, f); a._keep = true; a.char?.look?.(null); if (sit) { const st = k.strawStool({}); st.position.set(x, T.eng.nav.heightAt(x, z), z); def.ctx.scene.add(st); a.play('sit', { loop: true, fade: 0, seat: .3 }) } else a.play(id === 'ayun' ? 'umbrella' : 'idle', { loop: true }) }
      put('zhouyi', 7.55, -.15, 1.15); put('xiaoman', 7.75, -1.15, .7); put('duansanye', 9.3, -1.05, -.6); put('cormorant', 9.45, .05, -1.3, false); put('ayun', 8.5, -1.75, 0, false); T.cut({ x: 8.5, z: -.5 }, { dist: fitDist(T.eng, 3.6, 6.4), pitch: 25, horizon: .2 })
    },
    dinner_warm(g) { // "那石头是温的。"阿云把头转过来了
      const T = stagecraft(g), a = g.stage.find('ayun'), d = g.stage.find('duansanye'); if (T.fast) return; T.cam({ x: 8.75, z: -1.2 }, { dist: fitDist(T.eng, 2.1, 4.4), pitch: 18, horizon: .22, time: 2 }); a?.char.look?.(d?.char); a?.face(.5); return T.wait(1.2)
    },
    dinner_end(g) { for (const id of ['zhouyi', 'xiaoman', 'duansanye', 'cormorant', 'ayun']) { const a = g.stage.find(id); if (a) { a._keep = false; a.char?.look?.(null); a.unhold() } } const T = stagecraft(g); T.find('duansanye')?.teleport(3.75, -11.5, 0); T.find('cormorant')?.teleport(3.6, -13.5, .5); T.eng.player.teleport(3.75, -10.5, Math.PI); T.eng.cam.release(.01) },
    async boat_ride(g) { // 镜湖夜航：人上船，桨碎月亮，月亮又合上；对岸慢慢大起来。返回后船继续滑，对话在船上说
      const T = stagecraft(g), e = T.eng, b = def.boat, p = e.player, ctx = def.ctx, R = Math.PI - .8, cR = Math.cos(R), sR = Math.sin(R); if (T.fast) return   // 船身斜着走，五个人才不会叠成一摞
      await g.ui.fade('out', .6)
      e.cam.setBounds(null); e.fx.weather('fireflies', 0, .1); e.setWind(0, 0, 0, 0); def.water.userData.set({ swell: .3, foam: .2 }); g.audio.music('erhai_night', { fade: 3 }); g.audio.ambience(['night'])
      const map = e.mapRoot, seat = [['duansanye', 0, .22, -1.72, 0, 'work'], ['zhouyi', -.18, .28, .35, 2.7, 'sit'], ['xiaoman', .26, .28, 1.05, 3.6, 'sit'], ['ayun', .02, .22, 1.62, Math.PI, 'umbrella'], ['cormorant', 0, .52, 2.12, Math.PI, 'idle']]
      const A = seat.map(([id, x, y, z, f, an]) => { const a = hold(g, id); if (!a) return; a.stop(); const was = [a.solid, a.on, a.yOff]; a.solid = a.on = false; a._keep = true; a.play(an, { loop: true, seat: .26 }); return { a, x, y, z, f, was } }).filter(Boolean)
      for (const id of ['cat_yueliang']) { const c = T.find(id); if (c) c.visible = c.obj.visible = false }
      const st = { x: 7.7, z: -20.2, t: 0, v: 1.25 }; b.rotation.y = R; b.traverse(o => { if (o.name === 'canopy') o.visible = false })
      const oar = lump([[G.cyl(.022, .026, 2.4, 6), '#a5804f'], [G.box(.16, .5, .03), '#a5804f', { p: [0, -1.35, 0] }]]); b.add(oar)
      const isle0 = def.isle.position.clone(); let lastRing = 0, glide = 0
      const step = dt => { // 每一桨 2.6 秒：入水、划、出水
        st.t += dt; const ph = st.t % 2.6 / 2.6, row = glide < 1 ? 1 : 0; st.v = lerp(st.v, row ? 1.15 + .5 * Math.max(0, Math.sin(ph * 6.283)) : .5, 1 - Math.exp(-dt * .7)); st.z -= st.v * dt * .55; st.x += st.v * dt * .2
        def.isle.position.z = isle0.z + Math.min(58, st.t * 1.1); def.isle.position.x = isle0.x - Math.min(16, st.t * .3)
        const y = Y0 + .05 + Math.sin(st.t * 1.1) * .012; b.position.set(st.x, y, st.z); b.rotation.set(Math.sin(st.t * .9) * .008, R, Math.sin(st.t * 1.3) * .016 * (1 + row))
        oar.position.set(.72, .55, 1.0); oar.rotation.set(Math.sin(ph * 6.283) * .55 * row, 0, .55 + Math.max(0, -Math.cos(ph * 6.283)) * .28 * row + (1 - row) * .5)
        for (const q of A) { const x = st.x + q.x * cR + q.z * sR, z = st.z - q.x * sR + q.z * cR; q.a.x = x; q.a.z = z; q.a.stop(); q.a.want = q.a.angle = q.f + R; q.a.yOff = 0; const o = q.a.obj.position; q.a.yOff = y + q.y - e.nav.heightAt(x, z); o.set(x, y + q.y, z) }
        if (row && st.t - lastRing > 1.3) { lastRing = st.t; const rx = st.x + 1.5 * cR + .9 * sR, rz = st.z - 1.5 * sR + .9 * cR; for (let i = 0; i < 3; i++) e.fx.burst('ring', { x: rx, y: Y0 + .03, z: rz + i * .1 }, { n: 1, scale: .7 + i * .5, life: 2 }); e.fx.burst('splash', { x: rx, y: Y0 + .05, z: rz }, { n: 5, scale: .7 }); T.sfx('oar', { vol: .6 }); def.water.userData.set({ swell: .9 }); T.tween(1.2, k => def.water.userData.set({ swell: lerp(.9, .3, k) })) }  // 桨下去，月亮碎；桨起来，又合上
      }
      step(.01); for (const q of A) q.a.sync(0, true); const off = e.onUpdate(dt => { if (e.mapRoot !== map) { off(); return } step(dt) })
      const foc = { x: st.x, y: Y0 + .5, z: st.z }; e.cam.foc = null; e.cam.follow({ position: { get x() { return st.x + .3 }, get y() { return Y0 + .25 }, get z() { return st.z + .5 } } }, true); e.cam.snap(); void foc
      e.cam.config({ dist: 12.5, pitch: 27, horizon: .34 }); await g.ui.fade('in', 1.2); await T.wait(6.5)
      T.wait(16).then(() => { glide = 1 })                            // 过一会儿把桨收了，让船自己滑
      const un = e.on?.('unmap', () => { e.cam.follow(p.obj, true); for (const { a, was } of A) { [a.solid, a.on, a.yOff] = was; a._keep = false; a.unhold() }; un?.() })   // 下船：船上抬高的那一截还回去，不然到了静音楼周逸还浮在半空
    },
  },
}
async function leave(g) { // 走回去：没有专门的路，打开地图让玩家选
  const p = g.eng.player; if (S.flags.c4_busy && !S.flags.c4_done) { g.ui.toast('船还等着呢'); p.teleport(-21.6, 2.6, 'e'); return }
  p.teleport(-21.6, 2.6, 'e'); g.ui.toast('打开邮包里的地图，想去哪儿就去哪儿')
}
const STALL = stallRule(() => ({ id: 'matou', title: '码头小卖部', color: '#2f5f6f', tactic: 'shu', say: noWind() ? ['风铃不响，来了人我都不晓得。', '去对岸？带点吃的，那边吃东西不准出声。', '电风扇还剩一台，不卖了，我自己吹。'] : ['风铃一响，我就晓得来人了。', '坐会儿再走嘛，又没人撵你。', '船票没有，零食管够。'], goods: ['tudou', 'suanlayu', 'huiweicha', 'huajiao', 'binggun', 'chongdianbao', 'xingjun'] }))
/** 村里人：没风一套话，有风一套话，轮着说 */
function chat(who, still, windy) { let i = 0; return g => { const l = noWind() ? still : windy; return line(g, who, l[i++ % l.length]) } }
const line = async (g, who, text) => { await g.ui.dialog.say({ who, id: who, expr: 'normal', text }); await g.ui.dialog.close() }
/** 第四章里阿云只剩淡淡一层，直到风回来 */
export function fadeAyun(ctx, a = .36) { let t = 0; ctx.onUpdate(dt => { if ((t += dt) < .4 || def._bright) return; t = 0; const y = ctx.eng.followers.list.find(f => f.id === 'ayun'); if (y?.char?.setOpacity && Math.abs((y.char.opacity ?? 1) - a) > .01 && !S.flags.c4_bright) { y.char.setOpacity(a); y.char.setGlow?.('#cfe0ff', .3) } }) }
export default def
