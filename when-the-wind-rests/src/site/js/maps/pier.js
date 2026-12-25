// 龙龛码头（才村码头）。全作出场最多的地方：正午初到、月夜、无风镜湖、大风劈湖、雨后清晨、晴天发呆。
// 布局（北=湖）：岸上一条东西向石板路；曲桥 A(6,4→-9) → 转角平台 → B 往西 → C(-3,-9→-21) → 尽头平台。
// 大风夜，湖从 x=-12 的滩口分开，露出一条往北往下的路。
import * as THREE from 'three'
import { S, setFlag, addItem } from '../state.js'
import { weekMontage } from './_week.js'
import { handCalls } from './_hand.js'
import { murmurs } from './_west.js'
import { birds, windLines, Leaf, boardingTex, canvasTex, font, seaRift, cue, tween, lerp, clamp, ss } from './_coast.js'
import { hand, holdTwo, poseHand } from './_hand.js'
import { tagAlong, dressAnai, stagecraft, hold, fitDist } from './_lake.js'

const LEVEL = -.25, DECK = .30, RX = -12, RZ = 3.4                // 水面、桥面、路口
const floorY = z => -.02 - .135 * Math.max(0, RZ - z)            // 湖底那条路的高度
const END = { x: -3, z: -23.6 }                                  // 尽头平台中心
let M = {}                                                       // 当前这次载入的活物件（换图重建）

/** 这次进来是哪一种天 */
function modeOf(s, spawn) {
  const f = s.flags
  if (spawn === 'arrive') return 'noon'
  if (['night', 'gale', 'rain', 'after'].includes(spawn)) return spawn
  if (f.c5_luo) return 'after'
  if (f.c5_rain) return 'rain'
  if (f.c4_done) return 'gale'
  if (f.c3_done || s.ch === 4) return 'still'
  if (f.c1_tea && !f.c1_done) return 'night'
  if (s.ch >= 2) return 'golden'
  return 'noon'
}
const TODS = { noon: 'noon', night: 'moon', still: 'overcast', gale: 'moon', rain: 'dawn', after: 'noon', golden: 'golden' }
/** 剧本里 !tod 用的是通用预设，这里换成本图调过的版本 */
const LOOK = {
  noon: { base: 'noon', light: [222, 52], lightInt: 4.1, zenith: '#1565d8', horizon: '#b9e6fb', clouds: .12, deep: '#0672b4', shallow: '#46dccb', reflect: .74, sun: [344, 26], glowInt: .5, rough: .27, exposure: 1.06, contrast: 1.1, fogDen: .0028, mist: .06, bloom: .36, saturation: 1.18 },
  moon: { base: 'moon', sun: [354, 4.7], sunSize: 1.15, deep: '#0c2552', shallow: '#4a86a6', lightInt: 2.0, exposure: 1.1, clouds: .12, glowInt: .42 },
  gale: { base: 'moon', sun: [336, 11], sunSize: 1.1, light: [205, 44], lightInt: 2.0, lightCol: '#c3d6ff', deep: '#0e2f5c', shallow: '#4f98b0', clouds: .5, stars: .5, exposure: 1.2, glow: '#a8c8ff', glowInt: .4, mist: .2, wet: .75, rough: .26, fogDen: .0045, bloom: .55 },
  overcast: { base: 'overcast', clouds: .5, rough: .06, deep: '#6d8794', shallow: '#a3b9b4', reflect: 1.05, horizon: '#dfe5e6', zenith: '#9fb0bd', wet: 0, mist: .3, mistH: 2, fogDen: .0055, glowInt: 0, exposure: 1.06, lamp: 0 },
  rain: { base: 'dawn', light: [140, 30], lightCol: '#ffd9bc', lightInt: 2.1, sun: [24, 4], sunSize: 0, glowInt: .5, hemiInt: 2.0, zenith: '#8fa9c6', horizon: '#f6d3bd', clouds: .8, cloudShadow: 0, fog: '#dcd6da', fogDen: .0075, mist: .55, mistH: 3, wet: .9, rough: .22, deep: '#5f8ba0', shallow: '#a6cbc4', saturation: 1.04, lamp: .35 },
}

export default {
  id: 'pier', name: '才村码头', sub: '洱海', place: 'caicun', size: [72, 60], center: [0, -4],
  camera: { dist: 17, pitch: 37, horizon: .25 },
  tod: (s, sp) => TODS[M.mode = modeOf(s, sp)],
  wind: () => ({ noon: [1, 0, .6], night: [1, 0, .7], still: [0, 0, 0], gale: [1, 0, 2.6], rain: [0, 0, .05], after: [.3, 0, .2], golden: [1, 0, .45] })[M.mode],
  music: () => ({ night: 'erhai_night', still: 'none', gale: 'gale', rain: 'reunion_soft' })[M.mode] || 'erhai',
  amb: () => ({ night: ['lake_night'], still: ['still'], gale: ['gale'], rain: ['rain'] })[M.mode] || ['lake', 'birds'],
  spawns: {
    default: { x: 4, z: 7.4, face: 'n' }, arrive: { x: 13.4, z: 8.2, face: 'w' }, night: { x: -3, z: -20.4, face: 'n' },
    gale: { x: -7.6, z: 5.6, face: 'n' }, rain: { x: -7.2, z: 5.4, face: 'n' }, after: { x: -3.7, z: -23.1, face: 'n' }, town: { x: -25.4, z: 13, face: 'n' },
  },
  points: {
    car: [15.3, 8.75, 'w'], car_door: [17.9, 9.2, 's'], water: [-.7, -32], side: [-4.1, -24.7, 'n'], wrist: [-3.2, -25], nt1: [-3.9, -24.6], moonw: [-3.4, -31], pier_end: [-2.3, -25.3, 'n'], bench: [-5.2, -24.3, 'n'], sea_gate: [RX, 1.2], edge_c: [RX - .1, 1.9], edge_zy: [RX - .1, 1.15, -1.9], edge_xm: [RX + .85, 1.5, -1.7], edge_anai: [RX + 1.75, 2.35, -1.6],
    crowd: [-3.6, 6.2], pier_in: [1.5, 7.2, 'w'], pier_mid: [-8.9, 5.0, 'e'],
  },

  build(ctx) {
    const { THREE, env, scene, eng, rng, kit } = ctx, P = kit.place, { fbm2 } = env, smooth = env.smoothstep
    const mode = M.mode || 'noon', dark = mode === 'night' || mode === 'gale', gale = mode === 'gale', open = gale && !!S.flags.c5_pier
    M = { mode, ctx, eng, ups: [] }
    // 剧本里的 !tod 名字 → 本图的光
    const look = { noon: 'noon', moon: gale ? 'gale' : 'moon', overcast: 'overcast', dawn: 'rain' }
    const onTod = n => { if (eng.map?.id === 'pier' && look[n]) { eng.lights.set(LOOK[look[n]]); eng.lights.name = n } }
    M.offTod = eng.on('tod', onTod); eng.lights.set(LOOK[look[TODS[mode]]] || TODS[mode])

    // ── 地形 ──
    const shore = x => 2.4 + (fbm2(x * .11, 1, 2, 3) - .5) * 2.4 - 7 * smooth(-20.5, -25, x) - 4.5 * smooth(17, 22, x)
    const lake = (x, z) => { const d = z - shore(x); return d > 0 ? smooth(0, 4.2, d) * .42 + smooth(8, 16, d) * .5 + (fbm2(x * .3, z * .3, 4, 2) - .5) * .12 * smooth(1, 3, d) - .08 : Math.max(-2.7, d * .2 - Math.pow(-d, 1.25) * .06 - .08) }
    const height = !gale ? lake : (x, z) => { const k = smooth(7.5, 3.2, Math.abs(x - RX) - clamp((RZ - z) / 60) * 5) * smooth(RZ + 1.6, RZ - .6, z), y = lake(x, z); return lerp(y, floorY(z) + (fbm2(x * .6, z * .6, 8, 2) - .5) * .22, k) }
    ctx.height(height)
    const road = [[-40, 8.8], [-30, 7.8], [-20, 7.7], [-8, 7.2], [4, 7.0], [14, 7.8], [24, 8.8], [40, 9.2]], lane = [[-25.5, 7.8], [-26, 13], [-25, 19], [-26, 28]], toPier = [[6, 7], [6, 3.6]], toBeach = [[-9.5, 7.2], [-11.4, 4.6]]
    const lanes = [road, lane, toPier], dRoad = (x, z) => Math.min(...lanes.map(l => env.distToPath(l, x, z)))
    scene.add(env.makeGround({
      layers: ['grass', 'dirt', 'sand', 'gravel', 'concrete'], ...(gale ? { size: [96, 116], center: [0, -24] } : {}), splatRes: gale ? 2.4 : 3, seg: gale ? .95 : .85, tint: { sand: gale ? '#6d6a62' : '#efe0bd', gravel: gale ? '#7e858a' : '#d8d3c4' },
      splat: (x, z) => {
        const d = z - shore(x), n = fbm2(x * .5, z * .5, 6, 3), beach = smooth(-22, -18, x) * smooth(-3.5, -7, x), sand = 1 - smooth(.4 + beach * 1.8, 2 + beach * 2.4, d + (n - .5) * 2), r = dRoad(x, z), park = smooth(4.6, 3.6, Math.hypot((x - 17.4) * .62, z - 10.4))
        const dirt = Math.max((1 - smooth(1.4, 2.4, r)) * .8, smooth(.6, .74, fbm2(x * .16, z * .16, 9, 3)) * .55, (1 - smooth(.6, 1.6, env.distToPath(toBeach, x, z))) * .9)
        if (gale) { const k = smooth(8, 4, Math.abs(x - RX) - clamp((RZ - z) / 60) * 5) * smooth(RZ + 1, RZ - 1.5, z); if (k > 0) return { sand: 1.1 * (1 - k * .4), gravel: k * smooth(.42, .6, n) * 1.6, dirt: k * smooth(.5, .7, fbm2(x * .3, z * .3, 3, 2)) * 1.2, grass: (1 - k) * (1 - sand) } }
        return { sand: sand * 1.4, gravel: sand * smooth(.5, .68, n) * 1.2, concrete: park * 2, dirt: dirt * (1 - sand) * (1 - park), grass: (1 - sand) * (1 - dirt) * (1 - park) }
      },
    }))
    scene.add(env.makePath({ points: road, width: 3, mat: 'bluestone' }), env.makePath({ points: lane, width: 2.5, mat: 'slab', order: -1 }), env.makePath({ points: toPier, width: 2.4, mat: 'slab', y: .04, order: 1 }))

    // ── 曲桥 ──
    const posts = [], deck = zigzag(kit, posts); ctx.add(deck, 0, 0, 0, 1, { y: 0 })
    for (const [x, z, w, d] of DECKS) ctx.platform({ x, z, w, d, y: DECK, surface: 'wood' })
    for (const r of RAILS) ctx.wall(...r, .1)

    // ── 水 ──
    const rocks = []; for (let i = 0; i < 34; i++) { const x = rng() * 66 - 33, z = shore(x) + rng() * 2.4 - 1.9; if (Math.abs(x - 6) < 3 || (x > -19 && x < -5.5)) continue; rocks.push({ x, z, y: height(x, z) - .1, rot: rng() * 6, s: .3 + rng() * rng() * .8 }) }
    const water = M.water = env.makeWater({ level: LEVEL, height: lake, posts: [...posts, ...rocks.map(r => ({ x: r.x, z: r.z, r: r.s * .6 }))], clarity: mode === 'still' ? 1.5 : 1.25, swell: gale ? 1.35 : 1, foam: gale ? .8 : 1 })
    if (!gale) water.material.fragmentShader = water.material.fragmentShader.replace('wn=eWind.z;', 'wn=min(eWind.z,.62);')   // 阵风时水还得是蓝的
    if (gale) { M.rift = seaRift(water, { cx: RX, z0: RZ, len: 84, hw: 2.7, floor: floorY, level: LEVEL, heap: 2.5 }); scene.add(M.rift.wall) }
    scene.add(water, env.makeSky({ cirrus: mode === 'noon' ? .25 : mode === 'night' ? .2 : 1 }))
    scene.add(env.makeMountains({ near: -330, far: -1000, height: [17, 118], snow: S.ch >= 3 ? .46 : .56, seed: 7, x: MTX, belt: mode !== 'noon' }), env.makeFarShore({ z: -215, villages: 7, houses: 12, trees: 220 }))
    // 她在码头的时候，天上一片云都没有
    if (mode === 'golden' || mode === 'after' || mode === 'rain') { M.clouds = env.makeClouds({ count: mode === 'rain' ? 9 : 7, y: mode === 'rain' ? [40, 90] : [70, 128] }); scene.add(M.clouds) }
    if (gale) { M.cloud = env.makeClouds({ list: [{ x: -28, y: 22, z: -520, w: 330, h: 105, seed: .37, haze: 0 }, { x: -40, y: 14, z: -500, w: 210, h: 52, seed: .71, haze: 0 }], drift: .1 }); const m = M.cloud.material; m.fragmentShader = m.fragmentShader.replace('gl_FragColor=vec4(c,a*', 'c=mix(c,vec3(1.15,1.25,1.5),.5)*(1.05+.12*sin(eTime*1.3)); gl_FragColor=vec4(c,a*'); scene.add(M.cloud) }

    // ── 岸上：房子、树、摊 ──
    const y = (x, z) => height(x, z), at = (o, x, z, r = 0, s = 1) => P(o, x, z, r, y(x, z), s), st = []
    st.push(at(kit.house({ w: 6.4, floors: 2, seed: 5, bougain: '#d8487a', couplet: '水光山色地|风月有情天|四时好景', foot: 'pebble' }), -31.6, 1.6), at(kit.house({ shop: '海边咖啡', kind: 'cafe', w: 5.6, seed: 8, signStyle: 'white', awning: true }), -24.6, 2.2))
    st.push(at(kit.parasolSet({ color: '#f3ecdc', color2: '#3f74b5' }), -22.4, 5.5), at(kit.cafeTableSet({}), -27.6, 5.5))
    st.push(at(kit.banyan({ seed: 4, ribbons: true }), 21.4, 3.4), at(kit.hackberry({ seed: 3 }), 30, 5.4), at(kit.willow({ seed: 2 }), -20.6, 6.0, 0, 1), at(kit.poplar({ seed: 2 }), 33, 3), at(kit.poplar({ seed: 5, h: 10 }), 34.6, 5))
    st.push(at(kit.milkTeaStall({ sign: '有风奶茶' }), 16.2, 5.2, -.1), at(kit.noticeBoard({ title: '码头告示', w: 1.6 }), 3.7, 4.7, .1), at(kit.streetLamp({}), 8.3, 5.2), at(kit.streetLamp({ seed: 2 }), -5.4, 5.6), at(kit.streetLamp({ seed: 3 }), -18, 6), at(kit.bins({ n: 2 }), 13.6, 5.3))
    st.push(at(kit.signpost({ texts: [['大理古城', 'l'], ['喜洲', 'r'], ['发呆', 'r']] }), -23.2, 9.8), at(kit.standSign({ text: '热水免费', sub: '洱海风大|抓好帽子', style: 'black' }), 14.3, 6.1, -.1), at(kit.bicycle({ seed: 2 }), 1.4, 5.2, 1.3), at(kit.bicycle({ seed: 4 }), .5, 5.3, 1.45), at(kit.ebike({ color: '#7fb0a4' }), 10.4, 5.3, 1.2))
    if (!gale) for (let i = 0; i < 5; i++) st.push(at(kit.streamer({ seed: i, color: ['#e8573a', '#e0a83a', '#3f74b5', '#f3ecdc', '#4f9a5a'][i] }), -17.4 + i * 1.15, 3.1 - (i % 2) * .3))
    st.push(at(kit.reeds({ seed: 2 }), 2.8, 1.4), at(kit.reeds({ seed: 5 }), 10.4, .9), at(kit.reeds({ seed: 8 }), 13.6, .6), at(kit.reeds({ seed: 9 }), -4.6, 1.1), at(kit.potRow({ n: 4 }), -28.8, 4.6), at(kit.stoneStool({}), 18.2, 6.2), at(kit.stoneTable({}), 19.6, 6.5), at(kit.basket({ fill: 'plum' }), 17.9, 6.1), at(kit.rocks({ seed: 3 }), 8.4, 2.6))
    // 南边：矮墙、油菜花、花，做前景
    st.push(at(kit.crop({ kind: 'rape', w: 7, d: 4 }), -6, 14), at(kit.crop({ kind: 'rape', w: 7, d: 4, seed: 3 }), 1.4, 14.4), at(kit.crop({ kind: 'veg', w: 6, d: 4 }), 8.6, 14.4), at(kit.cosmos({ n: 14, spread: 1.6 }), -12.6, 10.2), at(kit.cosmos({ n: 12, spread: 1.4, seed: 4 }), 10.6, 10.4), at(kit.wall({ len: 4, h: .9, style: 'pebble', seed: 2 }), -17.5, 10.8, -.05))
    const g = kit.mergeStatic(st, { chunk: 30 }); ctx.add(g, 0, 0, 0, 1, { y: 0 })
    // 主角南边的高件：会挡就淡出
    for (const [o, x, z, s] of [[kit.tree({ seed: 6, h: 4.6 }), -32, 13.5, 1], [kit.camelliaTree({ seed: 2 }), 7.6, 12.2, 1], [kit.tree({ seed: 9, h: 5 }), 24, 14, 1]]) ctx.add(o, x, z, 0, s, { occluder: true })
    ctx.add(kit.instanced(kit.rock, rocks, { variants: 2, args: { moss: .5 } }), 0, 0, 0, 1, { y: 0, collide: false })
    // 站在水里的树：洱海的签名
    const wt = [P(kit.waterTree({ seed: 2, h: 5.4, leaves: .8 }), -9.2, -5.2, 0, LEVEL), P(kit.waterTree({ seed: 7, h: 4.2, leaves: .5 }), -7, -9.4, 1, LEVEL), P(kit.waterTree({ seed: 5, h: 6, leaves: .7 }), 13.8, -8.6, 2, LEVEL), P(kit.waterTree({ seed: 3, h: 4.6, leaves: .4 }), 17.6, -13.2, 1, LEVEL), P(kit.waterTree({ seed: 8, h: 5, leaves: .7 }), 5.4, -19.5, 0, LEVEL)]
    if (gale) wt.splice(0, 2, P(kit.waterTree({ seed: 2, h: 5.4, leaves: .8 }), 1.5, -4.4, 0, LEVEL))
    wt.push(P(kit.cormorantRack({}), 10.4, -5.4, .3, LEVEL), P(kit.ottelia({ seed: 2 }), 2.6, -2.6, 0, LEVEL), P(kit.ottelia({ seed: 4 }), 9.6, -1.6, 0, LEVEL), P(kit.ottelia({ seed: 6 }), -.2, -5.6, 0, LEVEL))
    ctx.add(kit.mergeStatic(wt, { chunk: 40 }), 0, 0, 0, 1, { y: 0, collide: false })
    // 船
    const boats = [[8.2, -5.8, .25, '#3f7f8f', true], [-.6, -18.2, -.3, '#a8553c', false], [2.2, -25.4, 1.2, '#3a6a56', true]]
    if (!gale) for (const [x, z, r, color, canopy] of boats) ctx.add(kit.fishingBoat({ color, canopy, seed: x | 0 }), x, z, r, 1, { y: LEVEL, collide: false })
    for (const [x, z, c] of [[10, -17, '#e8573a'], [-13, -20, '#e0a83a'], [-1, -34, '#e8573a']]) if ((!gale || x > 0) && !(mode === 'still' && x === -1)) ctx.add(kit.buoy({ color: c, seed: x + 40 }), x, z, 0, 1, { y: LEVEL, collide: false })

    // 草和花
    const land = (x, z) => smooth(1.4, 3.2, z - shore(x)) * smooth(1.5, 2.3, dRoad(x, z)) * smooth(3.6, 4.6, Math.hypot((x - 17.4) * .62, z - 10.4)) * (1 - smooth(-20, -17, x) * smooth(-6, -9, x) * smooth(6.4, 5, z))
    scene.add(env.makeGrass({ area: { x: 0, z: 12, w: 72, d: 22 }, density: 5, height: .28, mask: (x, z) => land(x, z) * (.35 + .65 * smooth(.3, .55, fbm2(x * .3, z * .3, 12, 2))), flowers: { density: .5, colors: ['#f3b3cb', '#f4d560'] } }))
    scene.add(env.makeGrass({ area: { x: 0, z: -1, w: 72, d: 14 }, density: 2.2, height: 1.15, blades: 5, spread: .2, stiff: 1.3, seed: 4, colors: ['#6b7434', '#b3aa55', '#ead9a0'], mask: (x, z) => { const d = z - shore(x); return Math.abs(x - 6) < 3 || (x > -19 && x < -7) ? 0 : smooth(-2, -.7, d) * (1 - smooth(.3, 1.4, d)) * smooth(.46, .6, fbm2(x * .2, 3, 14, 2)) } }))

    // ── 空气 ──
    ctx.add(windLines({ n: mode === 'gale' ? 26 : 15, gain: gale ? 1.2 : .9 }), 0, 0, 0, 1, { y: 0 })
    // 海鸥要冬月底才到：终章以后才有。之前是白鹭
    if (mode === 'after') scene.add(birds({ n: 26, center: [-2, 5.5, -34], r: 13, spread: 9, size: .46, speed: .2, seed: 2 }), birds({ n: 9, center: [4, 3.6, -18], r: 9, size: .44, speed: .26, seed: 5 }))
    else if (!dark && mode !== 'rain') scene.add(birds({ n: 5, center: [3, 6.5, -44], r: 17, size: .62, speed: .09, flap: 3.6, spread: 5, tip: '#f7f7f2', seed: 3 }))
    if (mode === 'golden' || mode === 'noon') eng.fx.weather('motes', .5, .1); if (mode === 'night') eng.fx.weather('fireflies', .6, .1); if (gale) eng.fx.weather('leaves', .7, .1); if (mode === 'rain') eng.fx.weather('rain', .6, 0)
    jumpingFish(ctx, mode)

    // ── 能看能摸的 ──
    ctx.interact({ id: 'look_gaoshipai', x: 3.7, z: 5.5, r: 1.2, label: '看看', name: '码头告示' })
    ctx.interact({ id: 'look_zhuangzi', x: -.35, z: -25.5, r: 1.0, label: '看看', name: '木桩' })
    ctx.interact({ id: 'stone', x: -14.6, z: 3.9, r: 1.5, label: '捡起来', name: '扁石头', h: .3 })
    ctx.interact({ id: 'scope', x: -5.7, z: -21.9, r: 1.1, label: '看看', name: '望远镜' })
    ctx.interact({ id: 'tea', x: 16.2, z: 6.6, r: 1.4, label: '看看', name: '奶茶摊' })
    ctx.add(telescope(kit), -5.9, -22.2, Math.PI + .5, 1, { y: DECK })
    ctx.add(kit.bench({}), -5.2, -24.35, Math.PI, 1, { y: DECK }); if (mode !== 'gale') ctx.bench({ id: 'caicun', x: -5.2, z: -24.3, y: .05, face: 'n', view: { pull: 1.15 } })
    if (!S.flags.pier_money && !gale) { ctx.add(coin(kit), 19.0, 5.7, 0, 1); ctx.interact({ id: 'coin', x: 19, z: 5.8, r: 1, label: '捡起来', name: '石凳底下' }) }
    ctx.trigger({ id: 'chase1', x: 6, z: 1.7, w: 3, d: 1.6 }); ctx.trigger({ id: 'chase2', x: 6, z: -6.6, w: 3, d: 1.4 }); ctx.trigger({ id: 'ayun', x: -3, z: -20.7, w: 3, d: 1.4 })
    ctx.trigger({ id: 'town', x: -25.8, z: 22.2, w: 6, d: 3 })
    if (gale) { ctx.trigger({ id: 'edge', x: RX, z: .8, w: 5.4, d: 1.6 }); ctx.trigger({ id: 'deep', x: RX, z: -24, w: 7, d: 3 }) }

    people(ctx, mode, open)
    if (gale) gorge(ctx, open)
    if (mode === 'noon' && !S.flags.c1_ayun) passSetup(ctx)
    if (mode === 'after') { egret(ctx, -.4, -27.4, LEVEL + .62); egret(ctx, 8.4, -11.3, DECK + .75) } else if (!gale) { egret(ctx, 12.2, -3.4, LEVEL - .12); egret(ctx, -8.4, -1.2, LEVEL - .1); egret(ctx, 15.6, -5.8, LEVEL - .15) }
    ctx.onUpdate((dt, t) => { for (const f of M.ups) f(dt, t) })
  },

  on: {
    enter: [
      { scene: 'ch1_arrive', if: '!c1_arrive && !c1_ayun && ch<=1' }, { scene: 'ch1_night', if: 'c1_tea && !c1_done' }, { scene: 'ch4_busy', if: 'c4_letter4 && !c4_busy' },
      { scene: 'ch5_pier', if: 'c4_done && !c5_pier' }, { scene: 'ch5_shore', if: 'c5_rain && !c5_shore' }, { scene: 'ch5_sitting', if: 'c5_zhouyi && !c5_week', once: false },
    ],
    trigger: {
      chase1: { scene: 'ch1_chase1', if: 'c1_arrive && !c1_chase1' }, chase2: { scene: 'ch1_chase2', if: 'c1_chase1 && !c1_chase2' }, ayun: { scene: 'ch1_ayun', if: 'c1_chase2 && !c1_ayun' },
      edge: { scene: 'ch5_luo_edge', if: 'c5_pier && !c5_luo_edge' }, deep: { do: g => g.gotoMap('seabed', 'default'), if: 'c5_luo_edge', once: false },
      town: { do: leaveTown, once: false },
    },
    talk: {
      ayun: [{ scene: 'ch4_busy', if: 'c4_letter4 && !c4_busy' }, 'npc_ayun_1'],
      luozong: [{ scene: 'ch5_luo', if: 'c5_shore && !c5_luo' }],
      钓鱼大叔: (g, it) => say(g, it, '钓鱼大叔', pick('uncle', ['我钓了三个小时。鱼没钓着，挺好的。', '那边那个姑娘天天来。……哪个姑娘？', '水里有块石头像骡子，我爷爷讲的。'])),
      摄影师: 'npc_xiezhen_1', 新娘: 'npc_xiezhen_1',
      大姐: (g, it) => say(g, it, '奶茶大姐', S.ch >= 5 ? '今天不刮了？那我把杯盖省了。' : S.ch === 4 ? '没得风，我招牌上那两个字，白写了。' : '杯盖要按紧。上一位的吸管，现在应该到海东了。'),
    },
    interact: {
      stone: skipStone, scope: telescopeLook, tea: (g, it) => say(g, null, '奶茶大姐', S.ch >= 5 ? '今天不刮了？那我把杯盖省了。' : S.ch === 4 ? '没得风，我招牌上那两个字，白写了。' : '杯盖要按紧。上一位的吸管，现在应该到海东了。'),
      coin: async (g, it) => { setFlag('pier_money', 1); it.remove(); M.coin && M.ctx.remove(M.coin); S.money += 12; g.ui.snd('coin'); g.ui.hud.refresh?.(); g.ui.toast('石凳底下有十二块钱。零的。') },
    },
  },

  calls: {
    ...handCalls,
    // 第一眼洱海：一整片蓝先给足，再盖章名，再说正事。点一下就过
    erhai_open: async g => {
      const { eng } = g; if (g.skipping()) return
      g.stage.setLift(false); const tall = innerHeight > innerWidth
      eng.cam.focus({ x: 9, y: 0, z: -10 }, { dist: 17, pitch: 27, horizon: tall ? .33 : .37, time: .01 }); await g.wait(.12); g.ui.fade('in', 1.6)
      eng.cam.focus({ x: -1, y: 0, z: -21 }, { dist: tall ? 24 : 27, pitch: 24, horizon: tall ? .40 : .43, time: 7.5 })
      setTimeout(() => g.audio.sfx('gust', { vol: .6 }), 900); setTimeout(() => g.audio.sfx('bird', { vol: .5, far: true }), 2300)
      await g.hold(6)
      setTimeout(() => { eng.cam.release(.01); g.stage.setLift(true) }, 750)                                  // 章名的纸盖住以后，镜头悄悄回到他身上
    },
    // 掏出登机牌，看一眼，没了
    boardingpass_fly: async g => {
      const L = M.pass, p = g.eng.player; if (!L) return
      p.play('phone', { loop: true }); L.put(p.x - .22, p.pos.y + 1.02, p.z + .2, .3); if (!g.opts.fast) await g.wait(.7)
      p.play('surprised'); g.audio.sfx('paper_fly'); gustProps(g, 12.4, 5.6)
      const go = L.fly([7.28, DECK + .78, -.6], g.opts.fast ? .01 : 3.4, { mids: [[p.x - 1.2, 2.9, p.z - .8], [11.2, 3.3, 5.6], [9.6, 1.7, 7.6], [7.6, 2.8, 5.0]], loop: 1, yaw: -.4 })
      if (!g.opts.fast) { g.eng.cam.focus({ x: 9.4, y: .4, z: 3.4 }, { dist: 18.5, time: 1.4 }); await Promise.race([go, g.wait(4)]); g.eng.cam.release(1.1) } else L.finish()
      p.unhold(); M.stage = 1
    },
    boardingpass_hop: async g => {
      const L = M.pass; if (!L) return; const f = g.opts.fast; g.audio.sfx('paper_fly')
      if (!S.flags.c1_chase1) { // 第一次：从栏杆上跳走，点一下荷塘，落在另一边栏杆
        hand(g, 'zhouyi'); const go = L.fly([4.72, DECK + .78, -3.7], f ? .01 : 1.5, { mids: [[7.6, 1.9, -1.6], [6.2, 2.5, -2.6]], loop: 1, yaw: .5 }); f ? L.finish() : await go; M.stage = 2
      } else { // 第二次：带着大叔的帽子一起，斜着飞过水面
        gustProps(g, 7.4, -9.6); M.hat?.go(g); const go = L.fly([-1.78, DECK + .78, -12.2], f ? .01 : 2.7, { mids: [[6.6, 2.6, -10.2], [3.4, 1.5, -13.4], [.6, 2.6, -14.2]], loop: 2, yaw: -.5 })
        if (f) L.finish(); else { g.eng.cam.focus({ x: 3.4, y: .2, z: -10 }, { dist: 18, time: 1.1 }); await go; g.eng.cam.release(1) } M.stage = 4
      }
    },
    ayun_fade3: g => { S.flags.ayun_op = .3; const a = g.stage.find('ayun'); a?.char?.setOpacity?.(.3, g.opts.fast ? 0 : 1.5); a && (a.blob = .15) },
    sea_opens: seaOpens,
    async luo_by(g) { // 在他旁边坐下，两个人都看着湖
      const T = stagecraft(g), p = T.eng.player, l = g.stage.find('luozong'), x = hold(g, 'xiaoman'); if (!l) return; const X = l.x + 1.15, Z0 = l.z + .1; if (T.fast) p.teleport(X, Z0, Math.PI); else { x?.moveTo(l.x + 3.4, l.z + 2.6, { speed: 2 }).then(() => x.face(Math.PI)); await Promise.race([p.moveTo(X, Z0, { direct: true, speed: 1.6 }), T.wait(2.5)]); p.stop() } p.face(Math.PI + .2); p._keep = true; p.play('sitGround', { loop: true, fade: .5 }); T.cam({ x: l.x + .55, y: l.pos.y - .1, z: l.z }, { dist: fitDist(T.eng, 3.1, 6.2), pitch: 21, horizon: .30, time: 3 }); await T.wait(1.4)
    },
    luo_turn(g) { const T = stagecraft(g), p = T.eng.player, l = g.stage.find('luozong'); if (!l) return; l.face(1.15); p.face(-1.0); l.char.look?.(p.char); p.char.look?.(l.char); return T.wait(.5) },
    async luo_drink(g) { // 手心朝上伸进雨里，停住，低头看，再送到嘴边。慢，不笑
      const T = stagecraft(g), l = g.stage.find('luozong'); if (!l || T.fast) return; l.face(.7); l.char.face?.('quiet'); l.char.look?.(null); T.cam({ x: l.x + .15, y: l.pos.y, z: l.z }, { dist: fitDist(T.eng, 1.7, 4), pitch: 18, horizon: .27, time: 2 })
      const H = poseHand(l, 'R'); H.p = [.27, .15, .20]; H.wy = -150; H.wx = -14; H.g = 12; await T.tween(1.4, k => { H.k = k }); const h = new THREE.Vector3(), at = () => l.char.rig.i.handR.node.getWorldPosition(h)
      l.char.look?.({ x: l.x + Math.sin(.7) * .5, y: l.pos.y + .55, z: l.z + Math.cos(.7) * .5 }); for (let i = 0; i < 4; i++) { at(); T.sfx('drip', { vol: .45 }); T.eng.fx.burst('splash', { x: h.x, y: h.y + .04, z: h.z }, { n: 2, scale: .4 }); await T.wait(.42) }
      T.wait(1.6).then(async () => { const a = [...H.p]; await T.tween(1.3, k => { H.p = [lerp(a[0], .012, k), lerp(a[1], .205, k), lerp(a[2], .185, k)]; H.wx = lerp(-14, 30, k); H.look = -8 * k }); await T.wait(1.1); l.char.look?.(null); await T.tween(1.2, k => { H.k = 1 - k; H.look = -8 * (1 - k) }) })
    },
    luo_alone(g) { const T = stagecraft(g), l = g.stage.find('luozong'); if (!l) return; l.char.look?.(null); l.face(Math.PI - .25); T.cam({ x: l.x + .4, y: l.pos.y, z: l.z - .6 }, { dist: fitDist(T.eng, 5, 9.5), pitch: 18, horizon: .34, time: 6 }) },
    // —— 第四章：她在码头尽头忙着 ——
    busy_place(g) { // 黑场里站好：她对着湖，两个人在她身后
      const T = stagecraft(g), a = g.stage.find('ayun'), x = hold(g, 'xiaoman'); T.eng.player.teleport(-3.55, -23.9, Math.PI - .5); x?.teleport(-4.35, -23.2, Math.PI - .7); if (x) x._keep = true
      if (a) { a.teleport(-2.2, -25.2, Math.PI); a._keep = true; a.play('cast', { loop: true, speed: .18 }) } if (T.fast) return; T.cut({ x: -2.8, z: -24.2 }, { dist: fitDist(T.eng, 7, 12), pitch: 26, horizon: .3 }); T.cam({ x: -2.95, z: -24.3 }, { dist: fitDist(T.eng, 3.6, 6.6), pitch: 21, horizon: .27, time: 9 })
    },
    busy_turn(g, on) { // 1=回头看他们  0=又转回去看湖
      const T = stagecraft(g), a = g.stage.find('ayun'), p = T.eng.player; if (!a) return; if (+on) { a.play('umbrella', { loop: true }); a.lookAt(p); a.char.look?.(p.char) } else { a.char.look?.(null); a.face(Math.PI); a.play('cast', { loop: true, speed: .18 }) } return T.wait(.5)
    },
    async busy_letter(g) { const T = stagecraft(g), p = T.eng.player, a = g.stage.find('ayun'); if (T.fast) return; await Promise.race([p.moveTo(-2.95, -24.6, { direct: true, speed: 1.2 }), T.wait(1.5)]); p.stop(); p.lookAt(a); p.play('give', { speed: .7 }); await T.wait(.8) },
    async busy_push(g) { // 又使了一次劲：湖边一道很小的纹，走了一步，没有了。她又淡了一点
      const T = stagecraft(g), a = g.stage.find('ayun'); if (!a) return; if (!T.fast) { a.play('cast', { loop: true, speed: .6 }); T.cam({ x: -2.5, z: -26 }, { dist: fitDist(T.eng, 4.2, 7.6), pitch: 23, horizon: .27, time: 1.6 }); await T.wait(1); for (let i = 0; i < 2; i++) { T.eng.fx.burst('ring', { x: -2.2, y: LEVEL + .04, z: -27.4 - i * .5 }, { n: 1, scale: 3.2 - i, spread: .01 }); T.sfx('drip', { vol: .35 }); await T.wait(.8) } a.play('cast', { loop: true, speed: .18 }) } a.char.setOpacity?.(.2, T.fast ? 0 : 1.6); S.flags.ayun_op = .22
    },
    busy_end(g) { const T = stagecraft(g), a = g.stage.find('ayun'), x = g.stage.find('xiaoman'); for (const q of [a, x]) if (q) q._keep = false; a?.char.look?.(null); T.eng.cam.release(2) },
    // —— 雨后的早上 ——
    shore_one(g, id) { const T = stagecraft(g), a = T.find(id); if (!a || T.fast) return; T.cam({ x: a.x, z: a.z }, { dist: fitDist(T.eng, 3, 6.4), pitch: 27, horizon: .24, time: 2 }); if (id === 'sufen') M.wet = 1; if (id === 'dapeng') { a.face(.35); a.play('cheer', {}) } return T.wait(1) },
    async shore_two(g) { // 两个人同时转过头
      const T = stagecraft(g), p = T.eng.player, x = hold(g, 'xiaoman'); if (!x || T.fast) return; x._keep = true; await Promise.race([x.moveTo(p.x + 1.05, p.z + .1, { direct: true, speed: 1.6 }), T.wait(2)]); x.stop(); p.face(.3); x.face(-.3); T.cam({ x: p.x + .5, z: p.z }, { dist: fitDist(T.eng, 2.5, 5), pitch: 22, horizon: .24, time: 2.6 }); await T.wait(1.2); p.face(.7); p.char.look?.(x.char); await T.wait(.35); x.face(-.7); x.char.look?.(p.char); await T.wait(.6)
    },
    async shore_palm(g) { // 小满低头看左手，字没了
      const T = stagecraft(g), p = T.eng.player, x = T.find('xiaoman'); if (!x || T.fast) return; x.face(-.15); x.play('phone', { loop: true, speed: .4 }); x.char.prop?.('phone', false); x.char.look?.({ x: x.x, y: .4, z: x.z + .6 }); p.face(.2); p.char.look?.({ x: -4, y: 1.2, z: 16 }); await T.wait(1)
    },
    shore_end(g) { const T = stagecraft(g), x = T.find('xiaoman'); if (x) { x._keep = false; x.unhold(); x.char.look?.(null) } T.eng.player.char.look?.(null); T.eng.cam.release(2.5) },
    // —— 阿奶自己来送 ——
    anai_in(g) { const T = stagecraft(g), a = M.anai; luoSit(g); if (T.fast) return; T.cam({ x: -6.4, z: 5.4 }, { dist: fitDist(T.eng, 4.6, 9), pitch: 29, horizon: .24, time: 1.6 }); T.wait(1.4).then(() => T.cam({ x: -8.4, z: 5.2 }, { dist: fitDist(T.eng, 3.4, 6.6), pitch: 24, horizon: .22, time: 3.4 })); for (const id of ['zhouyi', 'xiaoman']) T.find(id)?.lookAt?.({ x: -5, z: 6 }); return T.wait(.3) },
    async tie_shoe(g) { // 小满蹲下去，给她把鞋带重新系一遍，打个死结
      const T = stagecraft(g), a = M.anai, x = hold(g, 'xiaoman'); if (!x || T.fast) return; await Promise.race([x.moveTo(a.x + .62, a.z + .12, { direct: true, speed: 2 }), T.wait(2.5)]); x.stop(); x.lookAt(a); x._keep = true; x.play('kneel', { loop: true }); x.char.look?.({ x: a.x, y: .1, z: a.z }); a.char.look?.({ x: x.x, y: .5, z: x.z }); T.cam({ x: a.x + .3, y: a.pos.y - .1, z: a.z }, { dist: fitDist(T.eng, 2.2, 4.8), pitch: 22, horizon: .2, time: 1.6 }); await T.wait(1.1); for (let i = 0; i < 3; i++) { T.sfx('cloth', { vol: .5, rate: 1.1 + i * .15 }); await T.wait(.42) }
    },
    async headset(g) { // 周逸递耳机。阿奶戴上：满世界的风一下子没了
      const T = stagecraft(g), a = M.anai, x = T.find('xiaoman'), p = T.eng.player; if (x) { x._keep = false; x.unhold(); x.char.look?.(null) } a.char.look?.(null); if (T.fast) { M.gear.phones.visible = true; return } x?.moveTo(a.x - .75, a.z + .3, { direct: true, speed: 1.6 }).then(() => x.lookAt(a)); await Promise.race([p.moveTo(a.x + .8, a.z - .05, { direct: true, speed: 1.8 }), T.wait(2.5)]); p.stop(); p.lookAt(a); a.lookAt(p); T.cam({ x: a.x + .4, z: a.z }, { dist: fitDist(T.eng, 2.4, 5), pitch: 21, horizon: .2, time: 1.2 }); hand(g, 'zhouyi', 'phones', 1.6); await T.wait(.9)
    },
    async headset_on(g) { const T = stagecraft(g), a = M.anai; M.gear.phones.visible = true; if (T.fast) return; a.play('nod', {}); T.sfx('switch', { vol: .4 }); g.audio.setMuffle(.92, .12); a.char.face('closed'); await T.wait(.5); a.char.face('surprised'); a.face(.2); await T.wait(.6) },
    headset_off(g) { g.audio.setMuffle(0, 1.2); const T = stagecraft(g), a = M.anai; a?.char.face('normal'); T.eng.cam.release(1.8) },
    sit_afternoon: sitAfternoon, week_montage: weekMontage,
  },
}

// ───────── 桥 ─────────
const MTX = 29                                                  // 让玉局峰落在她头顶正后方
const DECKS = [[6, -2.6, 2.4, 13.6], [6.2, -10.4, 5, 4], [1.2, -10.4, 6.4, 2.4], [-3, -10.4, 3, 2.8], [-3, -16.2, 2.4, 9.4], [-3, -23.7, 7.4, 5.6]]
// 栏杆（也是挡人的线）：[x0,z0,x1,z1]
const RAILS = [[7.2, 1.4, 7.2, -8.4], [4.8, 1.4, 4.8, -9.2], [8.7, -8.5, 8.7, -12.3], [8.6, -12.4, 3.8, -12.4], [3.6, -9.2, -1.5, -9.2], [3.6, -11.6, -1.6, -11.6], [-4.5, -9.1, -4.5, -11.7], [-1.8, -11.9, -1.8, -20.8], [-4.2, -11.9, -4.2, -20.8]]
function zigzag(kit, posts) {
  const c = new kit.Clay(11), R = c.rng, mix = kit.mix
  const plank = (x, z, w, d, along) => { const L = along ? d : w, n = Math.round(L / .25); for (let i = 0; i < n; i++) { const v = R(), t = -L / 2 + (i + .5) * L / n, W = (along ? w : d) + R.range(-.08, .08); c.box(along ? W : L / n - .02, .065, along ? L / n - .02 : W, { p: [x + (along ? R.range(-.03, .03) : t), DECK - .065 + R.range(-.012, .006), z + (along ? t : R.range(-.03, .03))], r: [0, R.range(-.01, .01), R.range(-.006, .006)], c: mix('#b39a78', v > .8 ? '#cdb893' : '#94795a', v), l: 'wood', uv: .7, bev: .013 }) } for (const s of [-1, 1]) along ? c.box(.13, .16, d, { p: [x + s * (w / 2 - .2), DECK - .23, z], c: '#6d563f', l: 'wood', bev: .02 }) : c.box(w, .16, .13, { p: [x, DECK - .23, z + s * (d / 2 - .2)], c: '#6d563f', l: 'wood', bev: .02 }) }
  const VIS = [[6, -2.1, 2.4, 12.6], [6.2, -10.4, 5, 4], [1.1, -10.4, 5.2, 2.4], [-3, -10.4, 3, 2.8], [-3, -16.35, 2.4, 9.1], DECKS[5]]   // 画面用：互不重叠
  VIS.forEach(([x, z, w, d], i) => plank(x, z, w, d, i !== 2 && i !== 1))
  const post = (x, z, top, rope) => { const cc = mix('#8a7258', '#6d5a45', R()); posts.push({ x, z, r: .12 }); c.cyl(.1, .09, 2 + DECK + top, 8, { p: [x, -2, z], r: [R.range(-.02, .02), 0, R.range(-.02, .02)], l: 'wood', uv: .8, bev: .02, cf: (X, y) => y < 1.86 ? '#46503c' : y < 1.98 ? '#6a6650' : cc }); if (rope) for (let i = 0; i < 3; i++) c.lathe([[.105, 0], [.13, .022], [.105, .044]], 9, { p: [x, DECK + top * .45 + i * .045, z], c: '#d8c49a' }) }
  for (const [x0, z0, x1, z1] of RAILS) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.9)); for (let i = 0; i <= n; i++) { const k = i / n; post(lerp(x0, x1, k), lerp(z0, z1, k), .62, i % 2 === 0) } for (const h of [.52, .28]) c.tube(Array.from({ length: n * 4 + 1 }, (_, i) => { const k = i / (n * 4), s = (i % 4) / 4; return [lerp(x0, x1, k), DECK + h - Math.sin(s * Math.PI) * .07, lerp(z0, z1, k)] }), h > .4 ? .026 : .02, 5, { c: '#d3c096' }) }
  const [ex, ez, ew, ed] = DECKS[5]; for (const [a, b] of [[-1, 1], [1, 1], [-1, 0], [1, 0], [-1, -1], [-.34, -1], [1, -1]]) post(ex + a * (ew / 2 - .05), ez + b * (ed / 2 - .05), a === 1 && b === -1 ? .4 : .5, true)
  // 磨得发亮的那根桩（她总把手搭在上面）
  posts.push({ x: -.35, z: -26.2, r: .16 }); c.cyl(.15, .14, 3.1, 12, { p: [-.35, -2, -26.2], l: 'wood', bev: .05, cf: (X, y) => y > 2.9 ? '#e2c79a' : y < 1.86 ? '#46503c' : '#8a7258', ro: .5 })
  // 尽头的灯
  const lx = ex + ew / 2 - .25, lz = ez - ed / 2 + .3; c.tube([[lx, DECK, lz], [lx, DECK + 2.1, lz], [lx - .2, DECK + 2.3, lz], [lx - .5, DECK + 2.24, lz]], .04, 6, { c: '#6d563f', l: 'wood', div: 9 }); c.lathe([[0, -.42], [.1, -.4], [.17, -.24], [.17, -.14], [.1, 0], [0, .02]], 12, { p: [lx - .5, DECK + 2.18, lz], c: '#f3c46a', g: 2.2 }); c.light(lx - .5, DECK + 1.95, lz, '#ffc878', 1.2, 7)
  const px = 8.45, pz = -8.75; c.tube([[px, DECK, pz], [px, DECK + 2, pz], [px - .4, DECK + 2.15, pz]], .035, 6, { c: '#6d563f', l: 'wood', div: 6 }); c.lathe([[0, -.42], [.1, -.4], [.17, -.24], [.17, -.14], [.1, 0], [0, .02]], 12, { p: [px - .4, DECK + 2.1, pz], c: '#e9654a', g: 2.2 }); c.light(px - .4, DECK + 1.9, pz, '#ffae6a', 1, 6)
  return c.build('zigzag')
}
function telescope(kit) { const c = new kit.Clay(3); c.cyl(.12, .07, .9, 10, { c: '#2f5f6a', ro: .5 }); c.box(.16, .12, .16, { p: [0, .9, 0], c: '#24484f' }); c.at([0, 1.12, 0], [-.12, 0, 0], () => { c.cyl(.1, .1, .62, 12, { p: [0, 0, -.32], r: [1.571, 0, 0], c: '#3f7f8f', ro: .4 }); c.cyl(.125, .125, .08, 12, { p: [0, 0, .28], r: [1.571, 0, 0], c: '#e0c27a', ro: .35 }) }); return c.build('scope') }
function coin(kit) { const c = new kit.Clay(3); for (let i = 0; i < 3; i++) c.cyl(.05, .05, .012, 10, { p: [i * .07, .01 + i * .004, (i % 2) * .06], c: '#ffdf8a', e: .5, ro: .3 }); return M.coin = c.build('coin') }
function strawHat(kit, color = '#e2c37c') { const c = new kit.Clay(5); c.lathe([[.33, 0], [.34, .012], [.17, .05], [.15, .17], [.06, .22], [0, .225]], 16, { c: color, l: 'weave', uv: 3 }); c.lathe([[.17, .05], [.166, .09]], 16, { c: '#c8402f' }); return c.build('hat') }

// ───────── 水面上的动静 ─────────
function jumpingFish(ctx, mode) {
  if (mode === 'gale') return; const { eng, kit } = ctx, c = new kit.Clay(4); c.blob(.045, .06, .17, { c: '#c9d6da', ro: .25, seg: 8 }); c.extrude([[0, 0], [.07, .06], [.07, -.06]], .012, { p: [0, 0, -.16], r: [0, 1.57, 0], c: '#9fb4ba' })
  const f = c.build('fish'); f.visible = false; ctx.scene.add(f); let t = 3, v = null; const rate = mode === 'still' ? 14 : mode === 'night' ? 5 : 6
  M.ups.push(dt => { t -= dt; if (v) { v.t += dt * 1.5; const k = v.t; f.position.set(v.x + v.d * k * 1.1, LEVEL + Math.sin(k * Math.PI) * .75, v.z); f.rotation.set(Math.cos(k * Math.PI) * -1.1, v.d > 0 ? 1.57 : -1.57, 0, 'YXZ'); if (k >= 1) { splash(eng, f.position.x, v.z); f.visible = false; v = null; t = rate * (.5 + Math.random()) } } else if (t < 0) { const p = eng.player; v = { x: p.x + (Math.random() - .5) * 13, z: p.z - 5 - Math.random() * 8, d: Math.random() < .5 ? 1 : -1, t: 0 }; if (ctx.heightAt(v.x, v.z) > -1) { v = null; t = .6; return } f.visible = true; splash(eng, v.x, v.z) } })
}
const splash = (eng, x, z, n = 8, y = LEVEL) => { eng.fx.burst('splash', { x, y: y + .05, z }, { n }); eng.fx.burst('ring', { x, y: y + .04, z }, { n: 1, scale: 1.5 }) }
/** 白鹭：站着，走近了就飞 */
function egret(ctx, x, z, y) {
  const { kit, eng } = ctx, c = new kit.Clay(x * 3 | 0 + 7), W = '#fbfbf6'; c.blob(.1, .095, .2, { p: [0, .46, -.02], r: [-.35, 0, 0], c: W, seg: 9 }); c.tube([[0, .5, .12], [0, .62, .2], [0, .76, .13], [0, .86, .17]], t => .036 - .012 * t, 6, { c: W, div: 8 }); c.blob(.042, .04, .06, { p: [0, .88, .19], c: W, seg: 7 }); c.cyl(.012, .003, .16, 5, { p: [0, .88, .23], r: [1.62, 0, 0], c: '#3a3a38' }); for (const s of [-1, 1]) c.tube([[s * .035, .4, 0], [s * .035, .2, .02], [s * .035, 0, 0]], .009, 4, { c: '#2f2f2c' })
  const o = c.build('egret'), base = o; const wing = s => { const w = new kit.Clay(2); w.grid((u, v) => [s * u * .62, .02 * Math.sin(u * 3), (v - .5) * .26 * (1 - u * .7) - u * .07], 6, 2, { c: W }); w.grid((u, v) => [s * u * .62, .02 * Math.sin(u * 3) - .004, (.5 - v) * .26 * (1 - u * .7) - u * .07], 6, 2, { c: W }); const m = w.build('w'); m.position.set(s * .06, .52, 0); m.visible = false; base.add(m); return m }, wl = wing(-1), wr = wing(1)
  const face = Math.random() * 6; ctx.add(o, x, z, face, 1, { y, collide: false }); let fly = 0, vx = 0, back = 0
  M.ups.push((dt, t) => { const p = eng.player, d = Math.hypot(p.x - o.position.x, p.z - o.position.z)
    if (!fly && d < 3.4) { fly = .001; vx = p.x < x ? 1 : -1; o.rotation.set(0, vx * 1.9, 0); wl.visible = wr.visible = true; globalThis.game?.audio.sfx('cloth', { vol: .35 }) }
    if (fly) { fly += dt; o.position.x += vx * (1.2 + fly) * dt; o.position.y += (1.6 - fly * .12) * dt; o.position.z -= (1.5 + fly * .8) * dt; const a = Math.sin(fly * 13) * .85; wl.rotation.z = -a; wr.rotation.z = a; o.rotation.x = .25; if (fly > 7) { o.visible = false; back += dt; if (back > 25 && Math.hypot(p.x - x, p.z - z) > 11) { o.position.set(x, y, z); o.rotation.set(0, face, 0); o.visible = true; fly = back = 0; wl.visible = wr.visible = false } } } else o.rotation.x = Math.max(0, Math.sin(t * .35 + x)) ** 20 * .5 })
  return o
}
/** 阵风经过：附近的东西都动一下 */
function gustProps(g, x, z) { const fx = g.eng.fx; fx.burst('leaf', { x, y: 1.2, z }, { n: 16, dir: [2.4, .6, -.6], spread: 1.6 }); fx.burst('paper', { x: x - .5, y: 1.1, z }, { n: 9, dir: [2, 1.2, 0], spread: .5, color: '#fbf8ee' }); g.audio.sfx('gust', { vol: .8 }) }

// ───────── 追登机牌 ─────────
function passSetup(ctx) {
  const { eng, kit } = ctx, L = M.pass = new Leaf(eng, boardingTex(), { w: .82, h: .36 }).addTo(ctx), f = S.flags, game = globalThis.game
  M.stage = 0
  if (f.c1_chase2) { L.put(-1.78, DECK + .78, -12.2, -.5); M.stage = 4 } else if (f.c1_chase1) { L.put(4.72, DECK + .78, -3.7, .5); M.stage = 2 } else if (f.c1_arrive) { L.put(7.28, DECK + .78, -.6, -.4); M.stage = 1 }
  // 小跳：到了跟前就再走一段。每段给玩家"差一点"的感觉
  const HOPS = { 2: { to: [7.75, DECK + 1.28, -10.6], mids: [[5.6, 2.2, -5.4], [7.4, 2.7, -8]], next: 3, r: 2.2, t: 1.6 }, 4: { to: [-4.22, DECK + .78, -15.4], mids: [[-2.2, 2.1, -13.4]], next: 5, r: 2.4, t: 1.2, yaw: .4 }, 5: { to: [-1.78, DECK + .78, -18.6], mids: [[-3.4, 2.4, -17]], next: 6, r: 2.3, t: 1.2, yaw: -.4 }, 6: { to: [-2.05, DECK + .03, -24.95], mids: [[-2.6, 2.6, -20.4], [-4.2, 1.6, -22.8]], next: 7, r: 2.5, t: 2, flat: true, yaw: .3 } }
  let near = 0
  M.ups.push(dt => {
    L.update(dt); const h = HOPS[M.stage], p = eng.player; near -= dt
    if (h && L.mode === 'perch' && !game?.story.running && (M.stage !== 2 || f.c1_chase1) && (M.stage < 4 || f.c1_chase2)) {
      const d = Math.hypot(p.x - L.p.x, p.z - L.p.z)
      if (d < h.r) { const n = M.stage; M.stage = h.next; L.fly(h.to, h.t, { mids: h.mids, loop: 1, yaw: h.yaw || 0, flat: h.flat }); game?.audio.sfx('paper_fly', { vol: .8 }); eng.fx.burst('dust', { x: p.x, y: DECK + .3, z: p.z }, { n: 4 }); if (d < 1.35 && near < 0) { near = 9; game?.ui.toast('差一点。') } }
    }
  })
  // 大叔的草帽
  const hat = strawHat(kit), H = M.hat = { fly: null, float: false }; const uncle = eng.npcs.get('钓鱼大叔')
  if (uncle && !f.c1_chase2) { hat.position.set(0, -.16, 0); hat.scale.setScalar(1.05); uncle.char.attach?.('head', hat); H.go = g => { const w = new THREE.Vector3(); hat.updateWorldMatrix(true, false); w.setFromMatrixPosition(hat.matrixWorld); hat.removeFromParent(); hat.scale.setScalar(1); hat.position.copy(w); ctx.scene.add(hat); H.c = new THREE.CatmullRomCurve3([w, new THREE.Vector3(7, 3.3, -11.6), new THREE.Vector3(3.6, 2.2, -14.6), new THREE.Vector3(.8, LEVEL + .04, -15.4)]); H.t = 0; uncle.play('surprised').then(() => uncle.play('wave')) } } else { hat.position.set(.8, LEVEL + .03, -15.4); hat.rotation.x = 3.0; ctx.scene.add(hat); H.float = true }
  M.ups.push((dt, t) => { if (H.c) { H.t += dt / 3; const k = Math.min(1, H.t); H.c.getPointAt(k, hat.position); hat.rotation.set(k * 9.2, k * 14, Math.sin(k * 9)); if (k >= 1) { H.c = null; H.float = true; splash(eng, hat.position.x, hat.position.z) } } if (H.float) { hat.position.y = LEVEL + .03 + Math.sin(t * 1.3) * .02; hat.rotation.set(3.05 + Math.sin(t) * .06, t * .15, 0) } })
  // 演出跟着对白走：车开走；她弯腰捡起来
  if (game) cue(game, [[/用伞尖轻轻按住/, () => { L.finish(); if (M.stage < 7) { L.put(-2.05, DECK + .03, -24.95, .3); L.flat = true; M.stage = 7 } L.mode = 'perch'; eng.setWind(1, 0, .8, .5) }], [/她把登机牌捡起来/, () => { const a = eng.npcs.get('ayun'); a.play('pickup').then(() => { a.char.prop?.('letter', true) }); setTimeout(() => L.show(false), 620) }], [/打什么伞/, () => { eng.npcs.get('ayun').char.prop?.('letter', false) }]])
}

// ───────── 人 ─────────
function people(ctx, mode, open) {
  const { kit, eng } = ctx, f = S.flags, npc = o => ctx.npc(o)
  if (mode === 'noon' || mode === 'golden' || mode === 'after' || mode === 'still') {
    // 钓鱼大叔 + 摸鱼（永远背对着湖）
    npc({ id: '钓鱼大叔', name: '钓鱼大叔', char: 'villager4', x: 7.55, z: -11.35, face: 's', idle: 'idle', turn: false }); const u = eng.npcs.get('钓鱼大叔'); u.angle = u.want = Math.PI * .86; u.setIdle('sit'); u.char.play?.('sit', { loop: true, seat: .36 }); u.hold = true; u.solid = true
    const rod = new kit.Clay(8); rod.tube([[0, 0, 0], [.1, .5, -.9], [.25, .86, -1.9], [.42, .92, -2.8]], t => .018 - .012 * t, 5, { c: '#6a4a2c', div: 14 }); rod.tube([[.42, .92, -2.8], [.44, -.6, -2.95]], .003, 3, { c: '#e8e8e2' }); rod.blob(.035, .05, .035, { p: [.44, -.56, -2.95], c: '#e8573a', seg: 7 })
    ctx.add(rod.build('rod'), 7.35, -11.75, 0, 1, { y: DECK + .62, collide: false }); const t = new kit.Clay(2); t.cyl(.15, .13, .27, 12, { p: [0, 0, 0], c: '#3f74b5', ro: .5 }); t.cyl(.16, .16, .03, 12, { p: [0, .27, 0], c: '#e9e4d6' }); t.blob(.07, .05, .06, { p: [.01, .33, 0], c: '#9a9a94', noise: .3, seg: 7 }); t.box(.4, .34, .34, { p: [.85, 0, .15], c: '#7a5a3c', l: 'wood' }); ctx.add(t.build('bucket'), 6.7, -11.5, 0, 1, { y: DECK })
    npc({ id: 'cat_moyu', char: 'cat', opts: { color: 'tabby' }, x: 6.1, z: -11.6, face: 's', idle: 'sit' })
    npc({ id: '大姐', name: '奶茶大姐', char: 'villager2', x: 16.2, z: 4.5, face: 's', solid: false })
  }
  if (mode === 'noon' || mode === 'golden') {
    if (S.ch <= 2) { // 婚纱照
      ctx.add(kit.weddingArch({}), -12.6, 3.0, 0, 1); ctx.add(kit.photoProps({}), -9.6, 5.9, -2.4, 1)
      npc({ id: '新娘', name: '新娘', char: 'tourist1', opts: { recolor: { dress: { hue: 0, sat: .05, val: 1.5 }, shawl: { hue: 0, sat: .05, val: 2.6 } } }, x: -12.9, z: 3.6, face: 's', idle: 'idle' }); npc({ id: '摄影师', name: '摄影师', char: 'tourist2', opts: { palette: 3 }, x: -10.7, z: 5.6, face: -2.4, idle: 'phone' })
      veil(ctx, eng.npcs.get('新娘'))
    }
    stroll(ctx, 'w1', 'tourist3', [[-16, 7.6], [14, 7.9]], { palette: 1 }); stroll(ctx, 'w2', 'child1', [[-3, 6.6], [2, 7.4], [-1, 8.2], [-6, 7.4]], {}, 3.4); stroll(ctx, 'w3', 'tourist4', [[20, 9.6], [4, 9.0], [-20, 8.4]], { palette: 2 })
  }
  if (mode === 'noon') {
    if (!f.c1_arrive) { M.car = car(kit, '#f4f5f3'); ctx.add(M.car.obj, 17.2, 10.6, -Math.PI / 2, 1); npc({ id: 'driver', name: '师傅', char: 'villager3', x: 15.3, z: 8.75, face: 'w' }); let v = 0; M.ups.push(dt => { const c = M.car; if (c.leave === undefined) { if (eng.npcs.get('driver')?.visible === false) c.leave = .4; return } if ((c.leave -= dt) > 0) return; v = Math.min(9, v + dt * 3.2); c.obj.position.x += v * dt; c.roll(v * dt); c.obj.rotation.y = Math.PI / 2 }) ; M.car.obj.rotation.y = Math.PI / 2 }
    npc({ id: 'ayun', name: f.c1_ayun ? '阿云' : '撑伞的姑娘', char: 'ayun', x: -2.3, z: -25.3, face: 'n', idle: 'umbrella' })
  }
  if (mode === 'night') { npc({ id: 'ayun', name: '阿云', char: 'ayun', x: -2.3, z: -25.3, face: 'n', idle: 'umbrella' }); npc({ id: 'cat_moyu', char: 'cat', opts: { color: 'tabby' }, x: 6.1, z: -11.6, face: 's', idle: 'sit' }) }
  if (mode === 'still') { if (f.c4_letter4 && !f.c4_busy) { const a = npc({ id: 'ayun', name: '阿云', char: 'ayun', x: -2.3, z: -25.3, face: 'n', idle: 'cast' }); a.setIdle('umbrella'); a.char.setOpacity?.(.3); a.blob = .15
    let k = 0; ctx.onUpdate(() => { const g = window.game, e = ctx.eng; if (k || !S.flags.c4_busy || g.story.running || g.mode !== 'explore') return; k = 1; const q = { x: a.x, z: a.z, a: a.angle }; a.remove(); g.onParty(); e.followers.list.find(f => f.id === 'ayun')?.teleport(q.x, q.z, q.a) }) }   /* 说好同去：站着的人变成跟着的人 */ stroll(ctx, 'w1', 'tourist2', [[-10, 6.8], [4, 7.4]], { palette: 1 }) }
  if (mode === 'after') { stroll(ctx, 'w1', 'tourist1', [[-14, 7.4], [12, 7.8]], { palette: 2 }); stroll(ctx, 'w2', 'child2', [[1, 6.6], [6, 7.6], [-3, 7.2]], {}, 3.2); npc({ id: 'c1', name: '', char: 'child1', x: 1.6, z: -10, face: 'n', idle: 'cheer', talk: false }) }
  if (mode === 'gale') crowd(ctx, [['akun', -4.6, 5.2, .4, 'lean'], ['dapeng', -5.45, 6.05, -2.2, 'guard'], ['sufen', -2.8, 6.2, -2.4, 'guard'], ['luyiming', -14.9, 6.2, 2.6, 'guard'], ['tourist1', -17, 5.6, 2.4, 'guard'], ['tourist3', -16, 6.9, 2.6, 'phone'], ['villager2', -6.4, 7.6, -2.6, 'point'], ['villager4', 0.4, 6.4, -2.2, 'idle'], ['child1', -2.2, 6.9, -2.4, 'guard'], ['child2', -3.5, 6.9, -2.4, 'guard']], true), murmurs(ctx, 'bark_gale', ['tourist1', 'tourist3', 'villager2', 'villager4'], { every: [7, 13], skip: open ? null : /湖打开/ })
  if (mode === 'gale') { const l = eng.npcs.get('luyiming'), c = l && npc({ id: 'mao_chanding', char: 'cat', opts: { color: 'siamese' }, x: l.x, z: l.z, y: .5, face: 0, idle: 'sit', talk: false, solid: false, blob: 0 }); if (c) M.ups.push(() => { c.x = l.x + Math.sin(l.angle) * .27; c.z = l.z + Math.cos(l.angle) * .27; c.angle = c.want = l.angle + .5 }) }   // 他抱着的那只布偶猫
  if (mode === 'rain') crowd(ctx, [['akun', -4.6, 5.4, -2.7, 'idle'], ['dapeng', -9.4, 6.7, 2.9, 'idle'], ['sufen', -3.4, 3.7, -2.9, 'cheer'], ['luyiming', -15.4, 6.5, 2.8, 'idle'], ['tourist1', -17.2, 5.8, 2.8, 'idle'], ['tourist3', .2, 6.4, -2.8, 'idle'], ['villager2', -1.6, 5.4, -2.9, 'idle'], ['anai', -10.7, 6.5, 2.9, 'idle', { palette: 1 }], ['child1', -2.5, 4.4, -2.9, 'idle']], false)
  if (mode === 'gale') { // 罗总坐在路口的泥地上，鞋整整齐齐
    if (!f.c5_luo_edge || true) { const a = npc({ id: 'luozong', name: '罗总', char: 'luozong', opts: { recolor: BAREFOOT }, x: RX - 1.15, z: 1.5, face: .7, talk: false }); a.setIdle('sitGround'); keepSeat(ctx, a); M.luoShoes = shoes(ctx, RX - 1.75, 1.9); M.luoShoes.visible = open; M.luo = a; M.luo0 = null
    if (!open) { const b = M.luo0 = npc({ id: 'luozong_shod', name: '罗总', char: 'luozong', x: RX - 2.5, z: 4.1, face: 'n', talk: false }); b._keep = true }   // 一开头就站在水边，看着湖
    // 阿奶：旧邮差绿制服、木匣、小马扎。剧情里从人堆里走出来，之后一路跟着（读档也在）
    M.anai = tagAlong(ctx, globalThis.game, { id: 'anai', char: 'anai', opts: { palette: 1 }, name: '阿奶', x: -8.6, z: 6.6, face: 'n', gap: 2.6 }); M.gear = dressAnai(M.anai.char, { phones: open }); M.anai.visible = M.anai.obj.visible = open; a.visible = open; a.obj.visible = open }
  }
  if (mode === 'rain') { const a = npc({ id: 'luozong', name: '罗总', char: 'luozong', opts: { recolor: BAREFOOT }, x: -12.4, z: 3.9, face: Math.PI - .25, talk: !f.c5_luo }); a.setIdle('sitGround'); keepSeat(ctx, a); shoes(ctx, -13.1, 4.2); const u = new kit.Clay(3); u.lathe([[0, 0], [.03, .02], [.085, .42], [.075, .5], [.03, .54]], 10, { p: [-.36, 0, 0], r: [0, 0, -1.571], c: '#8c3a30', l: 'fabric', uv: 3 }); u.tube([[.16, 0, 0], [.34, 0, 0], [.4, -.03, 0], [.38, -.09, 0]], .022, 6, { c: '#d9b27a', l: 'wood', div: 8 }); { const m = u.build('fineUmbrella'); m.position.set(.02, .265, .08); m.rotation.set(.1, 0, 0); m.scale.setScalar(.9); a.obj.add(m) }
    // 素芬举的那块白布
    const s = eng.npcs.get('sufen'); s._keep = true; s.want = s.angle = .62; s.play('idle', { loop: true }); s.char.look?.({ x: s.x + .9, y: 3.2, z: s.z + 1.6 })
    const W = .46, H0 = .44, cv = document.createElement('canvas'); cv.width = cv.height = 160; const q = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; q.fillStyle = '#fdfdfa'; q.fillRect(0, 0, 160, 160); q.fillStyle = 'rgba(210,212,210,.35)'; for (let i = 0; i < 160; i += 4) q.fillRect(i, 0, 1, 160)
    const geo = new THREE.PlaneGeometry(W, H0, 10, 8), P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) / W, v = .5 - P.getY(i) / H0; P.setZ(i, Math.sin(u * 9) * .014 * (.3 + v) + v * .02); P.setY(i, P.getY(i) - Math.cos(u * 3.14) * .035 * (1 - v)) } geo.computeVertexNormals()
    const cloth = M.dayCloth = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tx, side: THREE.DoubleSide, roughness: .95, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: .22 })); cloth.castShadow = true; ctx.scene.add(cloth); let h2 = null, n = 0, acc = 0
    M.ups.push(dt => { if (!h2) { if (!s.char.rig) return; h2 = holdTwo(s, cloth, { w: W / 2 - .02, y: .135, z: .235, tilt: -.5, up: -.165, out: .125, g: 62, wx: 0, look: -8 }); if (h2) h2.k = 1 } if (!M.wet || n > 420) return; acc += dt; if (acc < .25) return; acc = 0   // 雨一点一点洇开：今天的颜色
      for (let i = 0; i < 9; i++, n++) { const x = Math.random() * 160, y = Math.random() * 160, r = 3 + Math.random() * 13, g = q.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(126,158,186,.20)'); g.addColorStop(.75, 'rgba(126,158,186,.13)'); g.addColorStop(1, 'rgba(126,158,186,0)'); q.fillStyle = g; q.fillRect(x - r, y - r, r * 2, r * 2) } tx.needsUpdate = true }) }
  // 远处一条慢船
  if (mode !== 'gale' && mode !== 'rain') { const b = kit.fishingBoat({ seed: 9, color: '#54707a', canopy: mode !== 'noon' }); ctx.add(b, 24, -40, 1.6, 1.3, { y: LEVEL, collide: false }); M.ups.push(dt => { b.position.x -= dt * (mode === 'still' ? .12 : .35); if (b.position.x < -44) b.position.x = 44 }) }
}
/** 来回散步的路人 */
function stroll(ctx, id, char, pts, opts, speed = 1.3) { const a = ctx.npc({ id, char, opts, x: pts[0][0], z: pts[0][1], talk: false, solid: false }); a.speed = speed; let i = 0, w = Math.random() * 3; M.ups.push(dt => { if (a.path || a.hold || a.free || globalThis.game?.story?.running) return; if ((w -= dt) > 0) return; i = (i + 1) % pts.length; w = speed > 2 ? .3 : 2 + Math.random() * 4; a.moveTo(pts[i][0], pts[i][1], { direct: true, speed }) }); return a }
function crowd(ctx, list, windy) { for (const [c, x, z, r, anim, opts] of list) { const a = ctx.npc({ id: c, char: c, opts, x, z, face: r, talk: false, solid: c !== 'child1' && c !== 'child2' }); a.char.t = Math.random() * 3; if (anim !== 'idle') a.setIdle(anim) }
  const { kit, eng } = ctx; if (!windy) return
  // 一匹布把三个小孩和一条狗捆在一起
  const c = new kit.Clay(9); c.grid((u, v) => { const a = u * 6.283; return [Math.sin(a) * (.95 + .05 * Math.sin(a * 5)), .35 + v * .42 + Math.sin(a * 3) * .04, Math.cos(a) * .52] }, 30, 3, { c: '#34699f', l: 'dye:butterfly', rect: [0, 0, 5, .8] }); c.grid((u, v) => [.9 + u * 2.6, .75 - v * .5 + Math.sin(u * 7) * .1, .1 + Math.sin(u * 5) * .2], 14, 3, { c: '#34699f', l: 'dye:butterfly', rect: [0, 0, 3, .8], bend: x => x * .15, fl: x => .3 }); c.grid((u, v) => [.9 + (1 - u) * 2.6, .75 - v * .5 + Math.sin((1 - u) * 7) * .1, .09 + Math.sin((1 - u) * 5) * .2], 14, 3, { c: '#34699f', l: 'dye:butterfly', rect: [0, 0, 3, .8], bend: x => x * .15, fl: x => .3 }); ctx.add(c.build('wrap'), -2.85, 6.75, 0, 1, { collide: false })
  // 满天乱飞的东西：炉子、帽子、雨棚、报纸
  const things = [kit.brazier({ teapot: false, s: .8 }), strawHat(kit), strawHat(kit, '#c8583f'), kit.paperUmbrella({ color: '#c8583f', s: .8 }), kit.standSign({ text: '热水免费' })]; things.forEach((o, i) => { ctx.add(o, 0, 0, 0, 1, { y: 0, collide: false }); const ph = i * 3.1; M.ups.push((dt, t) => { const T = 11 + i * 2.3, k = ((t + ph * 2) % T) / T; o.position.set(-34 + k * 74, 3.2 + i * .75 + Math.sin(t * 1.3 + ph) * 1.1, 1.5 - i * 1.7 + Math.sin(t * .8 + ph) * 2); o.rotation.set(t * (1.6 + i * .3), t * 1.1 + ph, t * .7) }) }) }
/** 坐在地上连说两句，第二句会忽然站起来：把"坐着说"补回去 */
const keepSeat = (ctx, a) => ctx.onUpdate(() => { const c = a.char, o = c?.playing?.o; if (o && !o.base && c.clip?.name === 'talk' && a.idle === 'sitGround') o.base = 'sitGround' })
/** 鞋放在旁边，脚上就是光的：把鞋染成皮肤色 */
const BAREFOOT = { shoe: { a: [2.94, 3.14, 2.83], rough: .62, sss: 1 }, sole: { a: [4.59, 4.42, 3.84], rough: .62, sss: 1 } }
function shoes(ctx, x, z) { const c = new ctx.kit.Clay(3); for (const s of [-1, 1]) { c.blob(.05, .045, .13, { p: [s * .065, .045, 0], c: '#2a211c', seg: 9, ro: .3, cut: -.8 }); c.blob(.036, .02, .06, { p: [s * .065, .082, -.05], c: '#0f0c0a', seg: 7 }) } const o = c.build('shoes'); ctx.add(o, x, z, .2, 1, { collide: false }); return o }
function veil(ctx, a) { const c = new ctx.kit.Clay(4); for (const s of [0, 1]) c.grid((u, v) => { const k = s ? 1 - u : u; return [(k - .5) * (.34 + v * .5), .02 - v * .95, -.10 - v * .16 - s * .006] }, 8, 8, { c: '#ffffff', l: 'fabric', bend: (x, y) => Math.max(0, -y) * .8, fl: (x, y) => Math.max(0, -y) * .16 }); c.lathe([[.0, 0], [.12, 0], [.13, .03], [0, .04]], 12, { p: [0, 0, 0], c: '#fff' }); const o = c.build('veil'); o.position.y = -.12; a.char.attach?.('head', o) }
/** 网约车。车头 +Z */
function car(kit, color) {
  const c = new kit.Clay(6), g = new THREE.Group(), glass = '#22313c'; c.hit('box', 0, 0, 1.9, 4.1)
  c.box(1.76, .56, 3.9, { p: [0, .3, 0], c: color, bev: .22, ro: .25, tz: .96 }); c.box(1.6, .62, 2.75, { p: [0, .78, -.42], c: color, bev: .22, tx: .82, tz: .72, ro: .25 }); c.box(1.36, .4, 2.79, { p: [0, .86, -.42], c: glass, bev: .08, tx: .84, tz: .74, ro: .12 }); c.box(1.64, .38, 2.1, { p: [0, .87, -.42], c: glass, bev: .08, tx: .85, tz: .8, ro: .12 }); for (const z of [-.95, -.1]) c.box(1.63, .42, .09, { p: [0, .84, z], c: color, tx: .85, bev: .02 })
  for (const s of [-1, 1]) { c.box(.34, .13, .06, { p: [s * .6, .55, 1.98], c: '#fffbe8', e: .3, bev: .03 }); c.box(.34, .11, .06, { p: [s * .6, .58, -1.99], c: '#c8402f', bev: .03 }); c.box(.1, .1, .16, { p: [s * .9, .9, .62], c: color, bev: .03 }) } c.box(.5, .13, .03, { p: [0, .42, 2.0], c: '#2f6fb0' }); c.box(1.74, .12, 3.96, { p: [0, .26, 0], c: '#2b2f33', bev: .04 })
  g.add(c.build('car')); const wheels = []; for (const [x, z] of [[-.78, 1.25], [.78, 1.25], [-.78, -1.25], [.78, -1.25]]) { const w = new kit.Clay(2); w.cyl(.31, .31, .2, 16, { r: [0, 0, 1.571], p: [.1, 0, 0], c: '#26282b' }); w.cyl(.17, .17, .22, 8, { r: [0, 0, 1.571], p: [.11, 0, 0], c: '#c9ced1', ro: .4 }); const m = w.build('wheel'); m.position.set(x, .31, z); g.add(m); wheels.push(m) }
  g.userData.colliders = c.colliders; return { obj: g, roll: d => wheels.forEach(w => { w.rotation.x += d / .31 }) }
}

// ───────── 大风夜：湖开 ─────────
function gorge(ctx, open) {
  const { kit, eng, scene } = ctx, L = []
  for (let z = -1; z > -62; z -= 2.6) for (const s of [-1, 1]) { const w = M.rift.hwAt(z), k = Math.random(), x = RX + s * (w * .82 + k * .5), y = floorY(z); L.push(kit.place(k < .4 ? kit.seaweed({ seed: z * 7 | 0, n: 4, h: .9 }) : k < .7 ? kit.seaBed({ seed: z * 3 | 0, r: .8, n: 8 }) : kit.rock({ seed: z * 5 | 0, s: .3 + k * .3, moss: .8 }), x, z, k * 6, y)) }
  for (const [z, x] of [[-6, .9], [-12, -1.3], [-19, 1.5], [-27, -1.4], [-36, 1.6]]) L.push(kit.place(kit.shell({ kind: 2, s: 1.6, seed: -z }), RX + x, z, 1, floorY(z)))
  L.push(kit.place(kit.glowPlant({ seed: 2 }), RX - 2, -9, 0, floorY(-9)), kit.place(kit.glowPlant({ seed: 4 }), RX + 2.1, -15.5, 0, floorY(-15.5)), kit.place(kit.glowPlant({ seed: 5, color: '#8fb8ff' }), RX - 2.3, -22, 0, floorY(-22)), kit.place(kit.glowPlant({ seed: 7 }), RX + 2.6, -31, 0, floorY(-31)))
  const g = M.gorge = kit.mergeStatic(L, { chunk: 40 }); g.userData.colliders = []; const lights = g.userData.lights; g.userData.lights = null; ctx.add(g, 0, 0, 0, 1, { y: 0 }); g.visible = open; M.lit = () => lights.forEach(l => eng.lights.addLamp(l)); if (open) M.lit()
  // 路的尽头：一层层发着光的水雾，看不到底
  const mist = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uO: { value: 0 } },
    vertexShader: '#include <common>\nvarying vec2 vU; varying float vI; void main(){ vU=uv; vI=float(gl_InstanceID); vec3 transformed=position;\n#include <project_vertex>\n}',
    fragmentShader: ctx.env.ENV_GLSL + `varying vec2 vU; varying float vI; uniform float uO; void main(){ vec2 p=vU-.5; float t=eTime; float s=.5+.5*sin(p.x*9.+t*.5+vI*2.)*sin(p.y*7.-t*.4+vI); float g=exp(-dot(p*vec2(2.1,1.7),p*vec2(2.1,1.7))*3.); vec3 c=mix(vec3(.012,.05,.10),vec3(.22,.62,.72),g*(.35+.4*s)*min(1.,vI*.2+.15)); float a=(vI>7.5?1.:.16+.05*s)*uO*smoothstep(1.,.86,vU.y); gl_FragColor=vec4(c,a); }` }), 9)
  const mm = new THREE.Matrix4(); for (let i = 0; i < 9; i++) { const z = RZ - 26 - i * 7, w = M.rift.hwAt(z) * 2 + 1, y0 = floorY(z) - .5, h = LEVEL + 2.2 - y0; mm.makeScale(w, h, 1).setPosition(RX, y0 + h / 2, z); mist.setMatrixAt(i, mm) } mist.frustumCulled = false; mist.renderOrder = -21; scene.add(mist); M.ups.push(() => { mist.material.uniforms.uO.value = ss(.6, 1, M.rift.k); mist.visible = M.rift.k > .5 })
  M.ups.push((dt, t) => { if (M.rift.k > .5 && Math.random() < dt * 5) { const z = RZ - 4 - Math.random() * 40, s = Math.random() < .5 ? -1 : 1; eng.fx.burst('splash', { x: RX + s * M.rift.hwAt(z), y: LEVEL + 1.5 * clamp((RZ - z) / 24), z }, { n: 4, dir: [-s * .6, .6, 0] }) } })
  const path = () => { ctx.platform({ x: RX, z: (RZ - 34) / 2, w: 4.3, d: RZ + 34, y: floorY(-34), y2: floorY(RZ), surface: 'dirt' }); ctx.wall(RX - 2.5, 1.2, RX - 2.5, -34, .3); ctx.wall(RX + 2.5, 1.2, RX + 2.5, -34, .3); eng.nav._build() }
  M.openPath = path; if (open) { M.rift.set(1); path() }
}
/** 罗总自己走到路口，弯腰把鞋脱了，摆整齐，坐下。镜头这时候在阿奶那边 */
async function luoSit(g) {
  const a = M.luo, b = M.luo0; if (!a || a.visible) return; const T = stagecraft(g), seat = () => { M.luo0 = null; if (b) { b.visible = b.obj.visible = false; b.on = false } a.visible = a.obj.visible = true; M.luoShoes.visible = true }
  if (!b || T.fast) return seat(); b.char.look?.(null); b._keep = false; for (const [x, z] of [[RX - 1.9, 2.6], [RX - 1.15, 1.5]]) await Promise.race([b.moveTo(x, z, { direct: true, speed: 1.5 }), T.wait(2.4)]); if (!M.luo0) return; b.stop(); b.face(.7); b.play('kneel', { loop: true, fade: .4 }); await T.wait(1.9); if (M.luo0) seat()
}
async function seaOpens(g) {
  const { eng, audio } = g, R = M.rift; if (!R || R.k >= 1) return; const fast = g.opts.fast; M.gorge.visible = true; setTimeout(() => M.lit?.(), fast ? 0 : 7000)
  for (const n of eng.npcs.values()) n.char.look?.({ x: RX, y: 0, z: -8 })
  eng.cam.focus({ x: RX + .6, y: -.4, z: -3.2 }, { dist: 24, pitch: 33, horizon: .3, time: fast ? .01 : 6 })
  audio.stop?.(1.5); audio.sfx('water_far'); if (!fast) await g.wait(1.6); audio.sfx('sea_open')
  let nx = 0; await tween(g, 11, (k, t) => { R.set(k); if (t > nx) { nx += .035; for (let i = 0; i < 3; i++) { const z = RZ - (1 - t) * 60 - Math.random() * 14, s = Math.random() < .5 ? -1 : 1; if (z < RZ) eng.fx.burst('splash', { x: RX + s * R.hwAt(z) * k, y: LEVEL + .6, z }, { n: 9, scale: 2.2, speed: 1.5, dir: [s * 1.4, 1.2, 0], life: 1.6 }) } if (Math.random() < .3) audio.sfx('splash', { vol: .4, rate: .6 + Math.random() * .3 }) } }, t => t * t * (3 - 2 * t))
  R.set(1); M.openPath(); if (fast) luoSit(g)
  eng.cam.focus({ x: RX, y: -.6, z: -5.5 }, { dist: 20, pitch: 30, horizon: .33, time: fast ? .01 : 7 })
}

// ───────── 晴天：坐一下午 ─────────
function sitAfternoon(g) {
  const { eng } = g, fast = g.opts.fast; if (fast) return
  eng.lights.set({ ...LOOK.noon, clouds: .5, light: [138, 40], sun: [22, 22], cloudShadow: .35 }); eng.lights.set({ ...LOOK.noon, clouds: .5, light: [236, 38], sun: [342, 14], lightCol: '#ffe2b4', cloudShadow: .35 }, 17)
  eng.cam.pullBack(.9, 9); let t = 0; const map = eng.map, off = eng.onUpdate(dt => { t += dt; const k = ss(0, 2, t) * (1 - ss(19, 24, t)); eng.clock.t += dt * 2.2 * k; if (M.clouds) M.clouds.position.x += dt * 26 * k; if (t > 24 || eng.map !== map) off() })
}

// ───────── 小互动 ─────────
let pickN = {}
const pick = (k, L) => L[(pickN[k] = (pickN[k] ?? -1) + 1) % L.length]
async function say(g, it, who, text) { g.ui.hud.hide('story'); await g.ui.dialog.say({ who, id: it?.id || who, expr: 'normal', text }); await g.ui.dialog.close(); g.ui.hud.show('story') }
/** 打水漂。风越小跳得越多 */
async function skipStone(g, it) {
  const { eng } = g, p = eng.player, w = eng.wind.strength, night = M.mode === 'night', calm = M.mode === 'still'; if (M.mode === 'gale') return g.ui.toast('石头自己飞走了。')
  await p.play('pickup'); const n = calm ? 14 + Math.random() * 8 | 0 : Math.max(1, Math.round((2 + Math.random() * 6) * (1.15 - Math.min(.6, w * .5)))); p.face('n'); p.play('attack'); await g.wait(.45)
  const o = new THREE.Mesh(M.stoneG ??= new THREE.SphereGeometry(.07, 8, 6).scale(1, .4, 1), M.stoneM ??= new THREE.MeshStandardMaterial({ color: '#8a8d8c' })); M.ctx.scene.add(o); let x = p.x, z = p.z - .4, y = .7, step = 3.4, vx = (Math.random() - .5) * .3; g.audio.sfx('swing', { vol: .5 })
  for (let i = 0; i <= n; i++) { const x1 = x + vx * step, z1 = z - step, y0 = i ? LEVEL : y, h = i ? .55 * Math.pow(.86, i) : .1; await tween(g, Math.max(.07, .34 * Math.pow(.9, i)), k => { o.position.set(lerp(x, x1, k), lerp(y0, LEVEL, k) + Math.sin(k * Math.PI) * h, lerp(z, z1, k)); o.rotation.y += .5 }, k => k); x = x1; z = z1; step *= .84; splash(eng, x, z, i === n ? 9 : 4); g.audio.sfx('drip', { vol: .5, rate: 1 + i * .05 }) }
  o.removeFromParent(); const best = S.flags.skip_best || 0; if (n > best) setFlag('skip_best', n)
  g.ui.toast(night ? '听见响了。没看清几下。' : n > best && best ? `${n} 下。比上回多。` : calm && n > 12 ? `${n} 下。水面太平了，它停不下来。` : n === 1 ? '一下。它不想走。' : `${n} 下。`)
}
/** 望远镜：看玉局峰。云在不在，看是哪一章 */
async function telescopeLook(g) {
  const { eng, ui } = g, m = M.mode; g.audio.sfx('coin'); const v = document.createElement('div'); v.style.cssText = 'position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .5s;background:radial-gradient(circle at 50% 42%,transparent 0 33vmin,#0b0d10 34vmin)'; ui.root.prepend(v); requestAnimationFrame(() => { v.style.opacity = 1 })
  const fov = eng.cam.base.fov; await Promise.all([eng.cam.focus({ x: MTX * .05, y: 4.5, z: -44 }, { dist: 9, pitch: 14, horizon: .5, time: g.opts.fast ? .01 : 1.8 })])
  const t = { noon: S.flags.c1_ayun ? '山顶上干干净净。转了一圈，镜头里只有码头尽头那把伞。' : '山顶上一片云也没有。', night: '月亮很大。山顶上还是没有云。', golden: '最高的那座叫玉局峰。山顶上没有云，标牌上画着有。', still: '湖面像贴上去的。山顶上没有云。', gale: '什么都在飞。', rain: '全是雨。', after: '山顶上有一点云，很普通的那种。看了一会儿，它走了。' }[m]
  ui.hud.hide('story'); await ui.dialog.narrate(t); await ui.dialog.close(); ui.hud.show('story'); v.style.opacity = 0; setTimeout(() => v.remove(), 600); await eng.cam.release(g.opts.fast ? .01 : 1.4); eng.cam.base.fov = fov
}
async function leaveTown(g) {
  const f = S.flags, p = g.eng.player, back = () => p.moveTo(-25.8, 18.6, { direct: true })
  if (!f.c1_ayun && S.ch < 2) { g.ui.toast('登机牌还没追回来。'); return back() } if (M.mode === 'gale') { g.ui.toast('路上全是往湖边跑的人，挤不过去。'); return back() } if (M.mode === 'rain') { g.ui.toast('罗总还一个人坐在滩上。'); return back() } if (M.mode === 'night') return back()
  return g.gotoMap('oldtown', 'default')
}
