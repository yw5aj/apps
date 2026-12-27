// 有信慢递铺里的家什：屋壳、信格、甲马墙、座钟、木匣、回执板、饭桌……
import * as THREE from 'three'
import * as kit from '../kit/index.js'
import { S } from '../state.js'
import { bowlP } from './_town_parts.js'
import { panel, text } from './_ch3.js'
import { DISHES, setting, mixian } from './_dishes.js'
const { Clay, PAL, make } = kit, DYE = kit.DYE || { indigo: '#1f4f8a' }, wood = (c, w, h, d, p, col = '#8f5d38', o = {}) => c.box(w, h, d, { p, c: col, l: 'wood', uv: .7, bev: .015, ...o })

/** 屋顶的剖面：后墙往北一面瓦坡 + 正脊；前墙只留半截矮墙和门槛，镜头才看得进去 */
export const shell = make('shopShell', (c, { w = 9, d = 6, h = 3 } = {}) => {
  kit.slopeP(c, { w: w + .9, run: 2.3, rise: 1.35, y: h + .02, z: -d / 2 + .42, lift: .2, ridgeLift: .12, nv: 4 }); kit.ridgeP(c, { w: w + .8, y: h + 1.37, z: -d / 2 - 1.9, ridgeLift: .16, horn: .4, center: false })
  for (const [a, b] of [[-w / 2, -1], [.65, w / 2]]) { const L = b - a, x = (a + b) / 2; c.hit('box', x, d / 2, L, .24); c.box(L, .5, .24, { p: [x, 0, d / 2], c: '#efe6d3', l: 'plaster', uv: .5, bev: .03, sh: [0, .76, .5, 1] }); c.box(L + .04, .07, .32, { p: [x, .5, d / 2], c: '#a8754a', l: 'wood', bev: .02 }) }
  c.grid((u, v) => [(u - .5) * (w - .02), .012, (.5 - v) * (d - .02)], 14, 14, { c: '#b98a5c', l: 'plank', uv: .42, uvw: [w, d], sh: (x, y, z) => .72 + .28 * Math.min(1, (z + d / 2) / 1.1) })   // 地板要分格：远处世界会往下弯
  // 朝院子那面山墙：粉墙、石脚、墙帽，挂着草帽、蒜辫和一把二胡
  const X = w / 2 + .27; for (const [a, b] of [[-d / 2, -.75], [.75, d / 2]]) { const L = b - a, z = (a + b) / 2; c.box(.05, h, L, { p: [X, 0, z], c: '#fbf5e8', l: 'plaster', uv: .5, bev: 0, sh: [0, .8, .9, 1] }); c.box(.1, .5, L + .04, { p: [X + .02, 0, z], c: '#cfc6b4', l: 'ashlar', uv: .6, bev: .02 }) } c.box(.05, .7, 1.6, { p: [X, 2.35, 0], c: '#fbf5e8', l: 'plaster', bev: 0 })
  for (const s of [-1, 1]) c.box(.46, .13, d + .3, { p: [s * (w / 2 + .12), h, 0], c: '#8b9395', l: 'roof', uv: .5, bev: .04 })
  for (const [z, y] of [[1.5, 1.9], [2.2, 1.65]]) c.lathe([[0, .12], [.1, .11], [.12, .02], [.27, 0], [.27, .012], [.1, .03]], 14, { p: [X + .04, y, z], r: [0, 0, -1.5], c: '#d9b56a', l: 'weave', uv: 2 })
  for (const z of [-1.35, -1.6, -1.85]) for (let i = 0; i < 9; i++) c.blob(.05, .06, .05, { p: [X + .07, 2.1 - i * .1, z + (i % 2 ? .035 : -.035)], c: z === -1.6 ? '#e9a93a' : z < -1.7 ? '#b5281e' : '#f3ecdc', seg: 6, rings: 4 })
  for (const x of [-1.06, .71]) { wood(c, .17, 1.02, .29, [x, 0, d / 2], PAL.woodRed); c.lathe([[0, 0], [.09, .01], [.11, .1], [.06, .18], [0, .22]], 9, { p: [x, 1.02, d / 2], c: PAL.stone, l: 'rock' }) }
  c.box(1.62, .075, .3, { p: [-.175, 0, d / 2], c: '#7a4d30', l: 'wood', bev: .03 })                               // 门槛
  c.box(1.9, .05, .8, { p: [-.175, -.02, d / 2 + .6], c: '#cfc6b4', l: 'flag', uv: .6, bev: .02 })
})
/** 后墙那一面：甲马贴满、横梁、腰线 */
export const jiamaWall = make('jiamaWall', (c, { w = 2, h = 2, s = .3 } = {}) => {
  const R = c.rng, nx = Math.floor(w / (s * 1.08)), ny = Math.floor(h / (s * 1.66)); wood(c, w + .12, h + .12, .04, [0, -.06, 0], '#5a3823')
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = ((i + .5) / nx - .5) * w, y = (j + .5) / ny * h, k = R.range(.92, 1.04); c.quad(s * k, s * 1.56 * k, { p: [x, y - s * .78, .035 + R() * .015], r: [R.range(-.04, .02), R.range(-.08, .08), R.range(-.05, .05)], l: 'papers', rect: kit.JIAMA[(i * 5 + j * 3) % 16], fl: .008, bend: .015, ph: R(), g: .1 }) }
})
/** 没有名字的那张：印着一朵云 */
export const cloudJiama = make('cloudJiama', (c) => c.quad(.3, .46, { p: [0, 0, 0], r: [0, 0, .04], l: 'sign', g: .1, rect: kit.signRect('cloudjm', 96, 148, (x, W, H) => { x.fillStyle = '#efe2c0'; x.fillRect(-3, -3, W + 6, H + 6); x.strokeStyle = '#1c1a1a'; x.lineWidth = 5; x.strokeRect(6, 6, W - 12, H - 12); x.fillStyle = '#1f3a5f'; for (const [a, b, r] of [[34, 70, 17], [52, 60, 21], [68, 72, 15], [48, 80, 18]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill() } x.strokeStyle = '#efe2c0'; x.lineWidth = 3; x.beginPath(); x.arc(50, 66, 9, 0, 4.5); x.stroke(); x.beginPath(); x.moveTo(52, 58); x.lineTo(60, 72); x.lineTo(54, 74); x.stroke(); x.fillStyle = '#c8402f'; x.fillRect(38, 112, 22, 22) }) }))
/** 座钟：钟摆真的在摆 */
export function clock() {
  const c = new Clay(3), g = new THREE.Group(); c.hit('box', 0, 0, .56, .36); wood(c, .6, .34, .38, [0, 0, 0], '#5a3422'); wood(c, .46, 1.1, .3, [0, .34, 0], '#6b3f28'); wood(c, .6, .52, .38, [0, 1.44, 0], '#5a3422'); c.extrude([[-.34, 0], [.34, 0], [.2, .1], [0, .24], [-.2, .1]], .36, { p: [0, 1.96, 0], c: '#6b3f28', l: 'wood' }); c.blob(.045, .06, .045, { p: [0, 2.24, 0], c: PAL.gold, seg: 8 })
  c.quad(.3, .88, { p: [0, .45, .155], c: '#241812' }); c.lathe([[0, 0], [.2, 0], [.21, .012], [.19, .02]], 24, { p: [0, 1.7, .19], r: [Math.PI / 2, 0, 0], c: PAL.gold, ro: .35 }); c.quad(.36, .36, { p: [0, 1.52, .205], l: 'sign', g: .25, rect: kit.clockRect(true) }); g.add(c.build('clock')); g.userData.colliders = [{ type: 'box', x: 0, z: 0, w: .6, d: .38 }]
  const p = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#d9ae58', roughness: .3, metalness: .3 }), a = new THREE.Mesh(new THREE.BoxGeometry(.016, .56, .012).translate(0, -.28, 0), m), b = new THREE.Mesh(new THREE.CylinderGeometry(.085, .085, .02, 20).rotateX(1.57).translate(0, -.6, 0), m); p.add(a, b); p.position.set(0, 1.32, .175); g.add(p); g.userData.update = (dt, t) => { p.rotation.z = Math.sin(t * 3.14) * .16 }; return g
}
/** 小木匣。open 0..1 */
export function box() {
  const g = new THREE.Group(), c = new Clay(2); wood(c, .4, .15, .26, [0, 0, 0], '#6b2f22', { ro: .35 }); for (const s of [-1, 1]) c.box(.03, .155, .27, { p: [s * .15, 0, 0], c: PAL.gold, ro: .35, bev: .004 }); g.add(c.build('box')); const l = new THREE.Group(), k = new Clay(4); wood(k, .42, .05, .28, [0, 0, .13], '#7a3828', { ro: .3 }); k.box(.05, .06, .02, { p: [0, -.03, .275], c: PAL.gold, ro: .3, bev: .005 }); l.add(k.build('lid')); l.position.set(0, .15, -.13); g.add(l); g.userData.lid = l; return g
}
/** 价目牌 */
export const priceSign = () => panel(.95, .62, 380, (c, W, H) => { c.fillStyle = '#efe2c0'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c8402f'; c.lineWidth = 5; c.strokeRect(10, 10, W - 20, H - 20); [['慢递', '八毛起'], ['退件', '八毛'], ['加急', '不办'], ['催一次', '加八毛']].forEach(([a, b], i) => { text(c, a, 34, 48 + i * 52, 34, '#1c1a1a', { align: 'left' }); text(c, b, W - 34, 48 + i * 52, 34, i > 1 ? '#c8402f' : '#1c1a1a', { align: 'right' }) }) }, { frame: '#5a3823' }).obj
/** 回执板：每送到一封就多一张。两个字越写越不一样 */
export function receiptBoard() {
  const F = S.flags, R = [F.c1_song && ['阿坤', '收到', '#28507d', 1], F.c2_letter && ['杨素芬', '收到', '#1f3a5f', 0, 1], F.c3_letter && ['陆一鸣', '收到。', '#33302e'], F.c5_rain && ['石骡子', '', '#5a7a86', 0, 0, 1], F.c5_zhouyi && ['周逸', '收到', '#1c1a1a']].filter(Boolean)
  return panel(1.5, 1.05, 600, (c, W, H) => {
    c.fillStyle = '#b98a57'; c.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${i % 2 ? '70,40,20' : '240,210,160'},.12)`; c.fillRect(Math.random() * W, Math.random() * H, 5, 3) } text(c, '回　执', W / 2, 34, 34, '#4a2a18')
    if (!R.length) { c.strokeStyle = 'rgba(70,40,20,.4)'; c.setLineDash([9, 8]); c.lineWidth = 3; for (let i = 0; i < 4; i++) c.strokeRect(40 + (i % 2) * 268, 72 + (i / 2 | 0) * 170, 236, 146); c.setLineDash([]) }
    R.forEach(([n, t, col, rest, hand, wet], i) => { c.save(); c.translate(158 + (i % 2) * 280 + (i === 4 ? 140 : 0), 142 + (i / 2 | 0) * 150 - (i === 4 ? 60 : 0)); c.rotate([-.05, .04, .03, -.04, -.08][i]); c.fillStyle = 'rgba(40,20,8,.35)'; c.fillRect(-112, -60, 232, 132); c.fillStyle = wet ? '#d5dfe0' : '#f5edd9'; c.fillRect(-117, -66, 232, 132); c.strokeStyle = '#c8402f'; c.lineWidth = 2; c.strokeRect(-107, -56, 212, 112); text(c, n + ' 收', -98, -34, 24, '#7a6f5e', { align: 'left' }); if (wet) { c.fillStyle = 'rgba(70,110,125,.35)'; for (let k = 0; k < 7; k++) { c.beginPath(); c.arc(-70 + k * 24, 10 + (k % 3) * 11, 9 + k % 4 * 3, 0, 7); c.fill() } } text(c, t, rest ? -12 : 0, 14, 54, col); if (rest) { c.strokeStyle = col; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(68, -12); c.lineTo(82, 4); c.lineTo(70, 18); c.lineTo(84, 34); c.quadraticCurveTo(62, 28, 74, 46); c.stroke() } if (hand) { c.fillStyle = 'rgba(31,58,95,.55)'; for (const [a, b] of [[78, 30], [92, 22]]) { c.beginPath(); c.ellipse(a, b, 9, 13, .4, 0, 7); c.fill() } } c.fillStyle = '#c8402f'; c.beginPath(); c.arc(0, -62, 8, 0, 7); c.fill(); c.restore() })
  }, { frame: '#6b4429', foot: .62 }).obj
}
/** 上阁楼的木梯 */
export const stairs = make('loftStairs', (c, { n = 9 } = {}) => { c.hit('box', 0, -1.35, 1, 2.7); for (let i = 0; i < n; i++) wood(c, .9, .05, .3, [0, .28 * (i + 1), -.28 * i - .1], i % 2 ? '#a8754a' : '#9c6b42'); for (const s of [-1, 1]) { c.tube([[s * .47, .1, .1], [s * .47, .28 * n + .1, -.28 * n]], .05, 4, { c: '#7d5236' }); for (let i = 0; i < 4; i++) wood(c, .04, .75, .04, [s * .47, .4 + i * .62, -.2 - i * .62], '#7d5236'); c.tube([[s * .47, .95, 0], [s * .47, .95 + .28 * (n - 1), -.28 * (n - 1)]], .03, 5, { c: '#94613d' }) } })
/** 麻将桌：三边磨白，北边（阿奶那边）是新的 */
export const mahjong = make('mahjong', (c) => {
  c.hit('box', 0, 0, 1.05, 1.05); wood(c, 1.04, .06, 1.04, [0, .72, 0], '#7a4a30'); c.box(.86, .012, .86, { p: [0, .78, 0], c: '#3f6d58', l: 'fabric', bev: .004 }); for (const [x, z, w, d] of [[0, .48, .5, .06], [-.48, 0, .06, .5], [.48, 0, .06, .5]]) c.box(w, .008, d, { p: [x, .782, z], c: '#d9c4a0', bev: .003 }); for (const x of [-1, 1]) for (const z of [-1, 1]) wood(c, .07, .72, .07, [x * .45, 0, z * .45], '#5a3422')
  const R = c.rng, tile = (x, z, r, up) => c.at([x, .792, z], [0, r, 0], () => { up ? c.box(.034, .05, .024, { c: '#f6f1e2', bev: .006, ro: .3 }) : c.box(.036, .024, .05, { c: '#f6f1e2', bev: .006, ro: .3 }); if (!up) c.box(.016, .002, .02, { p: [0, .024, 0], c: R.pick(['#c8402f', '#2f7d4f', '#24446f']), bev: 0 }) })
  for (let k = 0; k < 4; k++) c.at([0, 0, 0], [0, k * Math.PI / 2, 0], () => { for (let i = 0; i < 13; i++) tile((i - 6) * .037, .34, 0, true) }); for (let i = 0; i < 22; i++) tile(R.range(-.2, .2), R.range(-.2, .2), R() * 6, false)
})
/** 小矮桌：砂罐、茶盅 */
/** 茶桌上那把壶，单独一件：尾声里阿奶要拿它添茶、端着它进屋 */
export const teaPot = make('teaPot', c => { c.lathe([[0, 0], [.08, .01], [.11, .07], [.07, .14], [.05, .17], [.055, .19], [0, .18]], 12, { p: [0, .52, 0], c: '#4a2f22', ro: .7 }) })
/** 洗碗的架子：木架上一只搪瓷盆，半盆水，边上搭着抹布 */
export const washStand = make('washStand', c => { c.hit('circle', 0, 0, .24); c.box(.74, .05, .44, { p: [.06, .45, 0], c: '#a8754a', l: 'wood' }); for (const x of [-.26, .38]) for (const z of [-.17, .17]) c.box(.05, .45, .05, { p: [x, 0, z], c: '#7e4b30' }); c.box(.6, .03, .36, { p: [.06, .16, 0], c: '#8a5c38', l: 'wood' })
  c.lathe([[0, 0], [.15, 0], [.235, .13], [.25, .135], [.235, .118], [.2, .09], [0, .09]], 24, { p: [-.05, .5, -.03], c: '#f2efe4', ro: .35 }); c.lathe([[.238, .132], [.253, .14], [.238, .146]], 24, { p: [-.05, .5, -.03], c: '#3f6fa0', ro: .4 }); c.cyl(.205, .205, .006, 24, { p: [-.05, .593, -.03], c: '#a9d3da', ro: .08 }); c.box(.02, .2, .22, { p: [.44, .31, .06], c: '#e6d9b8' }) })
export const teaCup = make('teaCup', c => { c.lathe([[0, 0], [.03, 0], [.03, .008], [.056, .05], [.06, .066], [.054, .066], [.048, .046], [0, .044]], 18, { c: '#e3ebe2', ro: .3 }); c.lathe([[.0575, .056], [.0615, .0665], [.0585, .068]], 18, { c: '#4f7f97', ro: .35 }); c.cyl(.05, .05, .003, 16, { p: [0, .048, 0], c: '#a4632c', ro: .15 }) })   // 青白瓷小茶碗
export const teaLow = make('teaLow', (c, { cups = 3, soup = false, bare = false, pot = true } = {}) => { c.hit('circle', 0, 0, .52); c.cyl(.52, .52, .06, 18, { p: [0, .46, 0], c: '#a8754a', l: 'wood' }); for (let i = 0; i < 4; i++) { const a = i * 1.57 + .78; c.tube([[Math.sin(a) * .42, 0, Math.cos(a) * .42], [Math.sin(a) * .3, .46, Math.cos(a) * .3]], .03, 5, { c: '#7e4b30' }) } if (soup) for (let i = 0; i < 3; i++) c.at([[-.25, 0, .3][i], .52, [.05, -.24, .08][i]], 1.25, () => mixian(c, c.rng, '#cf8a48')); else if (!bare) { for (let i = 0; i < cups; i++) { const a = i * 2.1 - .8; c.lathe([[0, 0], [.022, 0], [.04, .045], [.036, .045], [0, .02]], 10, { p: [Math.sin(a) * .28, .52, Math.cos(a) * .28], c: '#6b3a26', ro: .4 }) } if (pot) c.lathe([[0, 0], [.08, .01], [.11, .07], [.07, .14], [.05, .17], [.055, .19], [0, .18]], 12, { p: [0, .52, 0], c: '#4a2f22', ro: .7 }) } })
/** 院宴的长桌：酸辣鱼、生皮、凉鸡、炒饵块、见手青，加乳扇、树花。菜在 _dishes.js */
export const FEAST = { suanlayu: [-.95, .02], shengpi: [-.28, -.17], liangji: [.36, .17], erkuai: [.93, -.18], jianshouqing: [1.44, .13], rushan: [-1.50, -.12], shuhua: [-.30, .37], peanuts: [.42, -.34] }
export const feastTable = make('feastTable', (c, { w = 3.8, d = 1.42 } = {}) => {
  c.hit('box', 0, 0, w, d); const R = c.rng, y = .765
  for (const s of [-1, 1]) { const col = s < 0 ? '#c79561' : '#b27f50', W = w / 2 + .002; for (let i = 0; i < 5; i++) c.box(W, .058, d / 5 - .004, { p: [s * w / 4, .707, (i - 2) * d / 5], c: kit.mix(col, '#8a5a36', i % 2 * .18), l: 'wood', uv: .7, bev: .016 }); c.box(W - .16, .085, .05, { p: [s * w / 4, .62, d / 2 - .1], c: '#7e4b30', l: 'wood' }); for (const a of [-1, 1]) for (const b of [-1, 1]) c.cyl(.034, .046, .7, 9, { p: [s * w / 4 + a * (w / 4 - .13), 0, b * (d / 2 - .11)], c: '#7e4b30', l: 'wood' }) }
  c.box(w + .02, .006, .56, { p: [0, .764, 0], c: DYE.indigo, l: 'dye:dots', uv: 1.6, bev: .002 }); for (const s of [-1, 1]) { c.box(w + .02, .007, .014, { p: [0, .764, s * .272], c: '#f3f0e4', bev: 0 }); c.box(.006, .22, .56, { p: [s * (w / 2 + .012), .548, 0], c: DYE.indigo, l: 'dye:dots', uv: 1.6, bev: 0 }) }   // 扎染桌旗
  for (const k in FEAST) c.at([FEAST[k][0], y + .006, FEAST[k][1]], [0, 0, 0], () => DISHES[k](c, R))
  for (const [x, z, a] of [[-1.62, .50, .5], [-1.42, -.55, 3.14], [-.62, -.57, 3.14], [.02, -.57, 3.14], [1.36, -.57, 3.14], [-1.0, .56, 0], [1.06, .57, 0], [1.72, -.36, 4.4]]) setting(c, R, x, y, z, a)
  setting(c, R, .05, y, .56, 0, true)                              // 空着的那一副碗筷
  for (const [x, z] of [[-1.15, -.42], [.72, .53], [.66, -.50]]) { c.lathe([[0, 0], [.036, 0], [.038, .12], [.014, .165], [.014, .205], [.018, .206], [.018, .215], [0, .215]], 12, { p: [x, y, z], c: '#4f8a5a', ro: .16, e: .03 }); c.lathe([[.0385, .035], [.0385, .095]], 12, { p: [x, y, z], c: '#f3e2b8' }); c.lathe([[0, 0], [.018, 0], [.026, .034], [.022, .034], [0, .012]], 10, { p: [x + .09, y, z + .03], c: '#f6f1e6', ro: .3 }) }
})
/** 油纸上的四十一个路口（跟第四章那张是同一张：格子、折线、红点、甘蔗） */
export function oilMap() {
  const PTS = [[94, 420], [150, 420], [150, 330], [262, 318], [262, 226], [372, 214], [372, 120], [498, 108]]
  const cv = document.createElement('canvas'); cv.width = 560; cv.height = 480; const x = cv.getContext('2d'); x.fillStyle = '#e9d7ae'; x.fillRect(4, 6, 552, 468); for (const [a, b, r] of [[440, 380, 62], [112, 96, 40], [330, 60, 26]]) { const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, 'rgba(168,122,48,.45)'); g.addColorStop(1, 'rgba(168,122,48,0)'); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2) }
  x.strokeStyle = 'rgba(150,110,60,.6)'; x.lineWidth = 2; x.beginPath(); x.moveTo(187, 8); x.lineTo(190, 472); x.moveTo(8, 238); x.lineTo(552, 232); x.stroke(); x.strokeStyle = '#1f3a5f'; x.lineWidth = 6; x.lineJoin = 'round'; x.beginPath(); PTS.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.stroke(); x.fillStyle = '#c8402f'; for (const [a, b] of [[150, 420], [150, 330], [262, 226], [372, 214]]) { x.beginPath(); x.arc(a, b, 11, 0, 7); x.fill() } let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 37; i++) { x.beginPath(); x.arc(36 + r() * 480, 36 + r() * 400, 5, 0, 7); x.fill() } x.strokeStyle = '#5d7a52'; x.lineWidth = 7; x.beginPath(); x.moveTo(196, 372); x.lineTo(214, 296); x.stroke()
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.46, 8, 8).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, color: '#a89a80', roughness: .9, side: THREE.DoubleSide })), P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, .02 + Math.abs(Math.sin(P.getX(i) * 5) * Math.cos(P.getZ(i) * 4)) * .02); m.geometry.computeVertexNormals(); m.receiveShadow = true; const g = new THREE.Group(); g.add(m); const c = new Clay(3); c.box(.2, .06, .1, { p: [-.75, .02, -.62], c: '#b5553c', l: 'brick' }); c.box(.16, .07, .12, { p: [.74, .02, -.6], c: '#5f8f86' }); c.tube([[-.84, .05, .5], [-.62, .05, .7]], .02, 5, { c: '#8b9092', ro: .3 }); g.add(c.build('weights')); return g
}
/** 地上的落花 */
export const fallen = make('fallen', (c, { n = 90, r = 2.4 } = {}) => { const R = c.rng; for (let i = 0; i < n; i++) { const a = R() * 6.28, q = Math.sqrt(R()) * r, s = R.range(.03, .06); c.grid((u, v) => [(u - .5) * s * 2, .008 + (v - .5) * (v - .5) * .02, (v - .5) * s * 1.6], 1, 2, { p: [Math.sin(a) * q, 0, Math.cos(a) * q * .75], r: [0, R() * 6, 0], c: R.pick(['#f6c3cf', '#e88aa4', '#fde3e8']) }) } })
