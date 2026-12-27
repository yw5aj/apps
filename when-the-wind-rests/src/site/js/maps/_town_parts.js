// 古城和铺子用的小零件（kit 里没有的）。都用 kit 的 Clay 捏，能跟着 mergeStatic 合批。
import { mixian } from './_dishes.js'
import * as THREE from 'three'
import * as kit from '../kit/index.js'
import { ENV_GLSL, noiseTex } from '../engine/env.js'
const { Clay, PAL, make } = kit

/** 房基：填住坡上房子底下的空 */
export const foundation = make('foundation', (c, { w = 5, d = 4, h = 2.62 } = {}) => c.box(w, h, d, { c: '#b9b1a2', l: 'ashlar', uv: .45, bev: .03, skip: 'b' }))
/** 城墙一段 */
export const rampart = make('rampart', (c, { w = 8, h = 5, d = 5 } = {}) => {
  c.hit('box', 0, 0, w, d); c.box(w, h, d, { c: '#b9bdb9', l: 'brick', uv: .42, sh: [0, .74, 2.4, 1.02] }); c.box(w, .9, d + .3, { c: '#c6bda9', l: 'ashlar', uv: .42, bev: .05 })
  const n = Math.round(w / .98); for (let i = 0; i < n; i++) c.box(.62, .62, .34, { p: [((i + .5) / n - .5) * w, h + .3, d / 2 - .12], c: '#b3b8b4', l: 'brick', uv: .5 }); c.box(w, .3, .32, { p: [0, h, d / 2 - .12], c: '#a9aeaa', l: 'brick', uv: .5 })
})
export const pole = make('pole', (c, { h = 4 } = {}) => { c.hit('circle', 0, 0, .1); c.cyl(.06, .045, h, 7, { c: PAL.wood, l: 'wood' }); c.blob(.07, .07, .07, { p: [0, h, 0], c: PAL.gold, seg: 7 }) })
/** 石栏杆 */
export const balustrade = make('balustrade', (c, { w = 7 } = {}) => {
  c.hit('box', 0, 0, w, .3); const n = Math.round(w / 1.2), s = { l: 'rock', uv: .7, c: '#cfc8b8' }
  c.box(w, .14, .34, { ...s, bev: .03 }); c.box(w - .1, .1, .2, { ...s, p: [0, .72, 0], bev: .03 })
  for (let i = 0; i <= n; i++) { const x = (i / n - .5) * (w - .2); c.box(.2, .95, .2, { ...s, p: [x, .05, 0], bev: .03 }); c.lathe([[0, 0], [.1, .02], [.12, .1], [.07, .2], [0, .24]], 8, { ...s, p: [x, .98, 0] }) }
  for (let i = 0; i < n; i++) c.box((w - .2) / n - .26, .46, .07, { p: [((i + .5) / n - .5) * (w - .2), .2, 0], c: '#d9d3c5', l: 'ashlar', uv: 1.1, bev: .02 })
})
/** 三级看台一样的石阶：发呆点。面朝局部 -Z 坐（摆的时候转 180°） */
export const tierSeat = make('tierSeat', (c, { w = 5 } = {}) => {
  c.hit('box', 0, -.35, w, 1.5)
  for (let i = 0; i < 3; i++) c.box(w - i * .5, .4 + i * .36, .62, { p: [0, 0, .28 - i * .6], c: i % 2 ? '#d2cabb' : '#c9c1b1', l: 'ashlar', uv: .55, bev: .04, sh: [0, .74, .4, 1.03] })
  for (const s of [-1, 1]) kit.potP?.(c, { p: [s * (w / 2 - .7), 1.12, -.95], s: .9, kind: s > 0 ? 'camellia' : 'herb' })
})
/** 菜市场大棚：木柱 + 灰瓦长顶 + 一墙干辣椒玉米 */
export const marketShed = make('marketShed', (c, { w = 10, d = 3.4, h = 3 } = {}) => {
  c.hit('box', 0, -d / 2 - .3, w, .5)
  c.box(w, h + .5, .24, { p: [0, 0, -d / 2 - .2], c: PAL.wallOld, l: 'plaster', uv: .45, sh: [0, .74, .9, 1] }); c.box(w + .1, .7, .3, { p: [0, 0, -d / 2 - .18], c: '#cfc3b0', l: 'pebble', uv: .5 })
  const n = 4; for (let i = 0; i <= n; i++) { const x = (i / n - .5) * (w - .3); c.hit('circle', x, d / 2, .14); kit.columnP(c, x, d / 2, h, { r: .11, color: '#8a5a3a' }); c.tube([[x, h - .1, d / 2], [x, h + .9, -d / 2]], .06, 5, { c: PAL.woodDark }) }
  c.box(w, .16, .14, { p: [0, h - .1, d / 2], c: PAL.wood, l: 'wood' })
  kit.slopeP(c, { w: w + .8, run: d + .9, rise: 1.25, y: h, z: d / 2 + .6, lift: .12, ridgeLift: .05, nv: 4 }); c.box(w + .8, .2, .24, { p: [0, h + 1.2, -d / 2 - .25], c: '#e8e2d3', l: 'plaster' })
  const R = c.rng // 一整面墙的干辣椒、玉米、蒜辫
  for (let i = 0; i < 30; i++) { const x = (i / 29 - .5) * (w - .7), k = i % 5, y0 = 2.62 + R.range(-.06, .06), L = k === 4 ? .8 : R.range(1.1, 1.6), col = k === 4 ? '#f3ecdc' : k === 2 ? '#e9a93a' : '#b5281e', m = Math.round(L / .11)
    c.tube([[x, y0 + .1, -d / 2 + .05], [x, y0 - L, -d / 2 + .05]], .012, 3, { c: PAL.rope }); for (let j = 0; j < m; j++) for (const s of [-1, 1]) c.blob(k === 2 ? .045 : k === 4 ? .055 : .028, k === 2 ? .085 : .06, .03, { p: [x + s * R.range(.03, .07), y0 - j * .11, -d / 2 + .08], r: [0, 0, s * .5], c: col, seg: 5, rings: 3, ro: .5 }) }
  for (const s of [-.3, .3]) kit.lanternP(c, { p: [s * w, h - .05, d / 2 + .1], s: .9, color: '#f0c46a' }); kit.boardP(c, '北门菜市', { p: [0, h + .1, d / 2 + .5], w: 2.2, h: .56, style: 'green' })
})
/** 雨衣架：一排彩色雨衣 */
export const raincoats = make('raincoats', (c, { n = 7, sold = false } = {}) => {
  c.hit('box', 0, 0, 2.3, .5); for (const s of [-1, 1]) c.tube([[s * 1.1, 0, 0], [s * 1.1, 2.05, 0]], .03, 6, { c: '#8a6a4a' }); c.tube([[-1.2, 2, 0], [1.2, 2, 0]], .025, 6, { c: '#8a6a4a' })
  kit.boardP(c, '雨衣', { p: [0, 2.06, .02], w: .9, h: .38, style: 'paper', tilt: 0 }); c.box(1.5, .34, .5, { p: [0, 0, .1], c: '#6d8fa0', l: 'plank' })
  const C = ['#e8b83a', '#c8402f', '#3f74b5', '#5d9a62', '#e88ac0', '#f3ecdc', '#7a5aa0']
  if (!sold) for (let i = 0; i < n; i++) { const x = (i / (n - 1) - .5) * 2, col = C[i % 7], ph = c.rng()
    c.at([x, 1.96, 0], [0, .5, 0], () => { const o = { c: col, ro: .3, ph, bend: (a, y) => Math.max(0, -y) * .35, fl: .05 }; c.grid((u, v) => { const y = -v * 1.25, r = .1 + v * .17 + (v < .2 ? .06 : 0), a = u * 6.283; return [Math.sin(a) * r * 1.2, y, Math.cos(a) * r * .5] }, 12, 5, { ...o, wrapU: true, s: [1, 1, 1] }); c.blob(.1, .12, .07, { p: [0, .02, 0], ...o, seg: 8 }) }) }
})
/** 梳子/扇子小摊 */
export const trinketTable = make('trinketTable', (c, { kind = 'comb', color = '#24446f' } = {}) => {
  c.hit('box', 0, 0, 1.2, .7); c.box(1.2, .66, .62, { c: color, l: 'fabric', uv: 1, bev: .03, sh: [0, .75, .6, 1.02] }); c.box(1.26, .05, .7, { p: [0, .66, 0], c: '#b98a57', l: 'wood' }); const R = c.rng
  if (kind === 'comb') for (let i = 0; i < 14; i++) c.box(.13, .02, .06, { p: [-.48 + (i % 7) * .16, .715, -.12 + (i / 7 | 0) * .22], r: [0, R.range(-.2, .2), 0], c: ['#c98a4a', '#8a5a34', '#5a3a28', '#d9b27a'][i % 4], ro: .4 })
  else for (let i = 0; i < 9; i++) c.at([-.46 + (i % 5) * .23, .74 + (i > 4 ? .02 : 0), i > 4 ? .16 : -.12], [-.9, R.range(-.3, .3), 0], () => c.grid((u, v) => { const a = (u - .5) * 2.2, r = .05 + v * .15; return [Math.sin(a) * r, Math.cos(a) * r, (Math.round(u * 8) % 2) * .012] }, 8, 1, { c: ['#f3ecdc', '#c8402f', '#e0a83a', '#8fb0c8'][i % 4], ro: .8 }))
  for (const s of [-1, 1]) c.tube([[s * .58, 0, -.3], [s * .58, 1.75, -.3]], .022, 5, { c: PAL.wood }); kit.clothP(c, { p: [0, 1.75, -.3], w: 1.1, h: .42, color, text: kind === 'comb' ? '黄杨木梳' : '大理扇子' })
})
/** 大鹏的冰柜 */
export const fridge = make('fridge', (c) => { c.hit('box', 0, 0, .95, .6); c.box(.95, .82, .6, { c: '#e9eef0', bev: .05, ro: .35 }); c.box(.9, .06, .56, { p: [0, .82, 0], c: '#9fc0cc', ro: .15 }); c.box(.97, .12, .02, { p: [0, .5, .3], c: '#3f74b5' }); kit.boardP(c, '见手青', { p: [0, .12, .315], w: .6, h: .28, style: 'paper', tilt: 0 }) })
/** 一碗米线 / 小矮桌 */
export const lowTable = make('lowTable', (c, { bowls = 2, r = .42 } = {}) => { c.hit('circle', 0, 0, r); c.cyl(r, r, .05, 14, { p: [0, .42, 0], c: '#a8754a', l: 'wood' }); for (let i = 0; i < 4; i++) { const a = i * 1.57 + .78; c.tube([[Math.sin(a) * r * .8, 0, Math.cos(a) * r * .8], [Math.sin(a) * r * .5, .42, Math.cos(a) * r * .5]], .025, 5, { c: '#7e4b30' }) } for (let i = 0; i < bowls; i++) { const a = i * 2.4; c.at([Math.sin(a) * r * .5, .47, Math.cos(a) * r * .5], 1.05, () => mixian(c, c.rng, i % 2 ? '#dba052' : '#b8432a')) } })
export function bowlP(c, p, soup = '#c9692e', s = 1) { c.lathe([[0, 0], [.05, 0], [.055, .02], [.11, .075], [.105, .078], [.09, .06], [0, .055]], 12, { p, s, c: '#f3efe4', ro: .35 }); c.lathe([[0, 0], [.092, 0]], 12, { p: [p[0], p[1] + .062 * s, p[2]], s, c: soup, ro: .3 }) }
/** 墙上贴的纸 */
export const wallPaper = make('wallPaper', (c, { lines = ['寻猫'], w = .5, h = .7, y = 1.2, color = '#f3e9cf', fg = '#1c1a1a', big = 34 } = {}) => c.quad(w, h, { p: [0, y, .03], r: [0, 0, .03], l: 'sign', rect: kit.signRect('wp|' + lines.join() + color, 200, 200 * h / w | 0, (x, W, H) => { x.fillStyle = color; x.fillRect(-3, -3, W + 6, H + 6); lines.forEach((t, i) => kit.brushText(x, t, W / 2, 30 + i * (H - 30) / lines.length, i ? big * .6 : big, fg, { spacing: 1.05 })) }), fl: .02, bend: .02 }))
/** 会走的母鸡小红 */
export function hen() {
  const c = new Clay(3); c.blob(.17, .15, .22, { p: [0, .26, 0], c: '#a8482a', seg: 10 }); c.blob(.09, .11, .09, { p: [0, .42, .17], c: '#b9562f', seg: 8 }); c.blob(.03, .05, .06, { p: [0, .53, .17], c: '#d8322a', seg: 6 }); c.blob(.025, .02, .05, { p: [0, .42, .27], c: '#e8b03a', seg: 5 })
  for (const s of [-1, 1]) { c.blob(.012, .014, .012, { p: [s * .07, .45, .22], c: '#15100e', seg: 5 }); c.tube([[s * .06, .14, 0], [s * .06, .01, .02]], .012, 4, { c: '#e0a03a' }); c.blob(.04, .09, .14, { p: [s * .16, .28, -.02], c: '#8a3520', seg: 7 }) } for (let i = 0; i < 4; i++) c.blob(.025, .12, .04, { p: [(i - 1.5) * .035, .4, -.23], r: [-.5, 0, 0], c: i % 2 ? '#5a2a1c' : '#2c4038', seg: 5 })
  const m = c.build('hen'), g = new THREE.Group(); g.add(m); return g
}
/** 单独能动的布幌（sound_returns 用）：g.flip = 0..1 被风掀起的角度 */
export function flipBanner({ text = '茶', color = '#24446f', fg = '#f3ecdc', w = .62, h = 1.5, y = 3.1 } = {}) {
  const g = new THREE.Group(), b = kit.banner({ text, color, fg, w, h, y: 0 }), p = new THREE.Group(); p.position.y = y; p.add(b); g.add(p)
  const c = new Clay(1); c.cyl(.05, .04, y + .3, 7, { p: [-w / 2 - .14, 0, 0], c: PAL.wood, l: 'wood' }); c.tube([[-w / 2 - .14, y + .02, 0], [w / 2 + .1, y + .02, 0]], .025, 6, { c: PAL.wood }); c.hit('circle', -w / 2 - .14, 0, .1); const s = c.build('bpole'); g.add(s)
  g.userData.colliders = s.userData.colliders; g.userData.hinge = p; return g
}

// ───────── 水 ─────────
/** 街边的小水渠：石边 + 一条会流的亮水。沿 X，水往 -X（下坡）流 */
export function channel({ len = 6, w = .62 } = {}) {
  const c = new Clay(len * 7 | 0), n = Math.max(2, Math.round(len / .62)), g = new THREE.Group()
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) c.box(len / n * .97, .16, .2, { p: [((i + .5) / n - .5) * len, 0, s * (w / 2 + .08)], c: i % 3 ? '#cbc3b2' : '#b9b2a4', l: 'rock', uv: .8, bev: .035, j: .012 })
  for (const x of [-len * .22, len * .3]) c.box(.7, .1, w + .5, { p: [x, .12, 0], c: '#c6bfb0', l: 'flag', uv: .6, bev: .03 }) // 过水石板
  for (let i = 0; i < len; i++) c.leaves((c.rng() - .5) * len, .16, w / 2 + .12, .16, .1, .1, 5, .2, { l: 'leafS', c: '#4f7d3d', c2: '#a3b957' })
  g.add(c.build('channel')); g.userData.colliders = [{ type: 'box', x: 0, z: .1, w: len, d: w + .4 }]
  const m = new THREE.ShaderMaterial({ uniforms: { tN: { value: noiseTex() } }, vertexShader: '#include <common>\nvarying vec3 vW; void main(){ vec3 transformed=position;\n#include <project_vertex>\nvW=envWorld; }',
    fragmentShader: ENV_GLSL + 'uniform sampler2D tN; varying vec3 vW; void main(){ vec2 p=vW.xz; float a=texture2D(tN,vec2(p.x*.11+eTime*.09,p.y*.5)).r, b=texture2D(tN,vec2(p.x*.34+eTime*.17,p.y*.9+a*.2)).b; float k=smoothstep(.5,.72,a*.5+b*.5); vec3 c=mix(vec3(.05,.085,.08)*(eAmb*2.+.35),mix(eHorizon,eZenith,.2)*.8,.12+.34*k); c+=eLightCol*smoothstep(.7,.84,b)*.05+vec3(1.,.62,.3)*eLamp*smoothstep(.58,.74,b)*.4; gl_FragColor=vec4(envFog(c,length(vW-cameraPosition),vW,vW-cameraPosition),1.); }' })
  const q = new THREE.Mesh(new THREE.PlaneGeometry(len, w).rotateX(-Math.PI / 2), m); q.position.y = .06; g.add(q); return g
}

// ───────── 夜里湿石板上的灯影 ─────────
/** 每盏灯在地上拖一条被石缝打碎的暖光（假反射，一个 draw call）。lights 用 mergeStatic 汇总的世界坐标 */
export function wetGlow(ctx, lights, k = 1) {
  const L = lights.filter(l => l.z > -20 && l.z < 9), n = L.length, g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1, 1, 8).rotateX(-Math.PI / 2)
  for (const a in q.attributes) g.setAttribute(a, q.attributes[a]); g.setIndex(q.index); g.instanceCount = n
  const A = [], C = [], col = new THREE.Color()
  for (const l of L) { const gy = ctx.heightAt(l.x, l.z), h = Math.max(.3, l.y - gy), big = Math.min(1.5, .5 + (l.intensity || 1) * .4), z = l.z + h * .55 + .4; A.push(l.x, ctx.heightAt(l.x, Math.min(z, 5)) + .035, z, h); col.set(l.color || '#ffb066'); C.push(col.r * big, col.g * big, col.b * big, .75 + big * .25) }
  g.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('iC', new THREE.InstancedBufferAttribute(new Float32Array(C), 4))
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { tN: { value: noiseTex() }, uK: { value: k } },
    vertexShader: '#include <common>\nattribute vec4 iA,iC; varying vec2 vU; varying vec3 vC,vW; void main(){ vU=uv*2.-1.; vC=iC.rgb; vec3 transformed=vec3(iA.x+position.x*iC.w*1.5,iA.y,iA.z+position.z*(1.9+iA.w*.75));\n#include <project_vertex>\nvW=envWorld; }',
    fragmentShader: ENV_GLSL + 'uniform sampler2D tN; uniform float uK; varying vec2 vU; varying vec3 vC,vW; void main(){ vec2 p=vW.xz; float w=(texture2D(tN,p*.35).r-.5)*.5; float x=vU.x+w; float core=exp(-x*x*9.)*(1.-vU.y*vU.y); float br=smoothstep(.36,.62,texture2D(tN,p*vec2(.21,.62)).r*.55+texture2D(tN,p*vec2(.6,1.7)+.3).b*.45); float a=core*(.16+br*1.15)+exp(-x*x*3.)*pow(1.-abs(vU.y),2.)*.09; gl_FragColor=vec4(vC*a*eLamp*uK,1.); }' })
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 4; o.name = 'wetGlow'; o.userData.noReflect = true; ctx.scene.add(o); return o
}

// ───────── 摊子和家什 ─────────
export const stool3 = make('stool3', (c) => { for (const x of [0]) { c.box(.42, .05, .26, { p: [x, .4, 0], c: '#a8754a', l: 'wood' }); for (const a of [-1, 1]) for (const b of [-1, 1]) c.box(.045, .4, .045, { p: [x + a * .16, 0, b * .08], c: '#7e4b30' }) } })
/** 烤饵块摊：炭盆、铁网、一摞白饼、酱碗 */
export const erkuaiStall = make('erkuaiStall', (c) => {
  kit.stallBase(c, { w: 1.7, d: .9, color: '#5d7a52', color2: '#fbf4e6', sign: '烤饵块', signStyle: 'wood', counter: '#8a5c3c' }); const R = c.rng, y = .91
  c.box(.8, .14, .42, { p: [-.34, y, .1], c: '#3b3a39', l: 'metal' }); for (let i = 0; i < 16; i++) c.blob(.05, .03, .05, { p: [-.34 + R.range(-.32, .32), y + .12, .1 + R.range(-.14, .14)], c: '#ff7a2a', e: 1.2, seg: 5, rings: 3 }); for (let i = 0; i < 9; i++) c.tube([[-.7 + i * .09, y + .17, -.12], [-.7 + i * .09, y + .17, .32]], .006, 3, { c: '#777' })
  for (const [x, z, k] of [[-.55, .02, 0], [-.3, .16, .4], [-.08, 0, .8]]) c.cyl(.13, .13, .025, 14, { p: [x, y + .18, z], c: kit.mix('#fbf6ea', '#d99a4a', k) }); for (let i = 0; i < 7; i++) c.cyl(.13, .13, .024, 14, { p: [.32, y + i * .026, -.12], c: '#fbf6ea' })
  for (const [x, z, k] of [[.62, .2, '#8a2a18'], [.62, -.05, '#5a3218'], [.4, .24, '#e0b04a']]) { c.lathe([[0, 0], [.07, 0], [.09, .08], [.08, .08], [0, .04]], 10, { p: [x, y, z], c: '#f3efe4' }); c.lathe([[0, .06], [.078, .06]], 10, { p: [x, y, z], c: k, ro: .3 }) }
})
/** 豆腐摊 */
export const tofuStall = make('tofuStall', (c) => { c.hit('box', 0, 0, 1.9, .8); c.box(1.9, .62, .74, { c: '#8a5c3c', l: 'plank', uv: .8, sh: [0, .75, .6, 1.02] }); c.box(1.98, .05, .82, { p: [0, .62, 0], c: '#c99a66', l: 'wood' }); for (let i = 0; i < 3; i++) { c.box(.5, .09, .5, { p: [-.62 + i * .6, .67, 0], c: '#a8794c', l: 'wood' }); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (a * 3 + b + i * 2 < 10) c.box(.145, .11, .145, { p: [-.62 + i * .6 + (a - 1) * .155, .75, (b - 1) * .155], c: i === 1 ? '#e8d9b0' : '#fbf7ea', bev: .02 }) } kit.boardP(c, '豆腐', { p: [.55, .18, .38], w: .7, h: .36, style: 'paper', tilt: 0 }) })

// ───────── 热气和烟 ─────────
/** 一缕热气/炊烟。still=没有风：升到 top 就停在那儿，越积越平 */
export function steam({ n = 7, rise = 1.7, size = .42, smoke = false, still = false } = {}) {
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2); g.setAttribute('position', q.attributes.position); g.setIndex(q.index); g.instanceCount = still ? n + 6 : n
  g.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: (n + 6) * 2 }, (_, i) => i % 2 ? Math.random() : (i / 2) / (still ? n + 6 : n))), 2))
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { tN: { value: noiseTex() }, uP: { value: new THREE.Vector4(rise, size, smoke ? .3 : .24, still ? 1 : 0) }, uC: { value: new THREE.Color(smoke ? '#b9b6b2' : '#f4f2ec') } },
    vertexShader: `#include <common>\nattribute vec2 aS; uniform vec4 uP; varying vec2 vP; varying float vA,vR;
      void main(){ float t=fract(aS.x+eTime*(uP.w>.5?.05:.16)*(.8+.4*aS.y)); vec3 o=(modelMatrix*vec4(0.,0.,0.,1.)).xyz; float k=t; o.y+=uP.w>.5?uP.x*(1.-pow(1.-t,3.))*1.05:uP.x*t; vec2 w=windAt(o.xz); o.xz+=w*t*t*2.2; float flat_=uP.w>.5?smoothstep(.35,1.,t):0.; o.x+=(aS.y-.5)*(.18+flat_*2.2)*uP.x*.6+sin(eTime*.7+aS.y*20.)*.08*t; vR=aS.y;
        vA=smoothstep(0.,.12,t)*(uP.w>.5?smoothstep(1.,.8,t):pow(1.-t,1.3)); vP=position.xy; float s=uP.y*(.35+t*1.1)*(1.+flat_*.9); vec4 v=viewMatrix*vec4(vistaBend(o),1.); v.xy+=position.xy*s*vec2(1.,1.-flat_*.45); gl_Position=projectionMatrix*v; }`,
    fragmentShader: ENV_GLSL + 'uniform sampler2D tN; uniform vec4 uP; uniform vec3 uC; varying vec2 vP; varying float vA,vR; void main(){ float r=length(vP); float n=texture2D(tN,vP*.22+vR*3.+vec2(0.,-eTime*.03)).r; float a=smoothstep(1.,.15,r+(n-.5)*.9)*vA*uP.z; vec3 c=uC*(eAmb*1.7+eLightCol*.16+vec3(1.,.6,.3)*eLamp*.12); gl_FragColor=vec4(c,a); }' })
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 12; o.name = 'steam'; o.userData.noReflect = true; return o
}
/** 雨后的水洼：映着天 */
export function puddles(ctx, list) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { tN: { value: noiseTex() } }, vertexShader: '#include <common>\nvarying vec2 vP; varying vec3 vW; void main(){ vP=position.xz; vec3 transformed=position;\n#include <project_vertex>\nvW=envWorld; }',
    fragmentShader: ENV_GLSL + 'uniform sampler2D tN; varying vec2 vP; varying vec3 vW; void main(){ float r=length(vP)+(texture2D(tN,vW.xz*.12).r-.5)*.9; float a=smoothstep(.95,.78,r); float n=texture2D(tN,vW.xz*.3+eDrift.xy*.05).b; vec3 c=mix(eHorizon,eZenith,.25+.5*n)*(.9+.2*smoothstep(.9,.6,r)); float up=normalize(cameraPosition-vW).y,fr=.16+.84*pow(1.-clamp(up,0.,1.),2.2); c=mix(c*.10,c,fr)+eGlow.rgb*eGlow.w*.06*smoothstep(.6,.75,n); gl_FragColor=vec4(c,smoothstep(.98,.70,r)*mix(.42,.66,fr)); }' })
  for (const [x, z, s] of list) { const o = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4, 1, 6).rotateX(-Math.PI / 2), m); o.scale.set(s * 1.4, 1, s * .8); ctx.scene.add(o); o.position.set(x, ctx.heightAt(x, z) + .03, z); o.renderOrder = 3 }
}

// ───────── 布幌一面一面翻 ─────────
/** 夜里那几面单独能动的布幌。live.flips=[{pivot,x,z,k}]，k 是被风掀起的弧度 */
export const live = { flips: [] }                                  // 当前这张图里演出要用的活件（game.mapDef 是拷贝，别往上挂）
export function banners(ctx, list) {
  live.flips = list.map(([x, z, text, color], i) => { const g = flipBanner({ text, color, y: 2.75 + (i % 3) * .16, h: 1.25 + (i % 2) * .2 }); ctx.add(g, x, z, (i % 3 - 1) * .12); return { p: g.userData.hinge, x, z, k: 0, v: 0, push: 0 } })
  ctx.onUpdate(dt => { for (const b of live.flips) { b.push = Math.max(0, b.push - dt * 1.5); const a = b.push * 26 - b.k * 22 - b.v * 3.2; b.v += a * Math.min(dt, .04); b.k += b.v * Math.min(dt, .04); b.p.rotation.x = -b.k; b.p.rotation.z = -b.k * .25 } })
}

// ───────── 会折进去的墙 ─────────
/** 死胡同尽头那面墙：平时严丝合缝，烧了甲马以后从中间折进去。userData.fold(0..1)、crease(0..1) */
export function foldWall() {
  const W = 3.6, H = 2.7, g = new THREE.Group(), c = new Clay(5)
  c.hit('box', 0, 0, W, .4); c.box(.5, H, .5, { p: [-W / 2, 0, 0], c: PAL.brick, l: 'brick', uv: .55 }); c.box(.5, H, .5, { p: [W / 2, 0, 0], c: PAL.brick, l: 'brick', uv: .55 }); kit.pentP(c, { w: W + .7, run: .42, rise: .3, y: H - .02, z: 0, lift: .08 })
  const s = c.build('foldFrame'); g.add(s); g.userData.colliders = s.userData.colliders
  // 墙后面：一张发亮的纸，画着另一条巷子
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 384; const x = cv.getContext('2d'); x.fillStyle = '#f3ecdc'; x.fillRect(0, 0, 512, 384); x.fillStyle = '#1f3a5f'
  for (const s2 of [-1, 1]) for (let i = 0; i < 4; i++) { const k = 1 - i * .2, X = 256 + s2 * (40 + 190 * k), t = 190 - 170 * k; x.fillRect(X - 34 * k, t, 68 * k, 194 + 160 * k - t); x.fillStyle = i % 2 ? '#c8402f' : '#e0a83a'; x.fillRect(X - s2 * 40 * k - 8 * k, 160 - 40 * k, 16 * k, 26 * k); x.fillStyle = '#1f3a5f' } x.beginPath(); x.arc(256, 92, 34, 0, 7); x.fillStyle = '#c8402f'; x.fill(); x.fillStyle = '#e8dcc0'; x.beginPath(); x.moveTo(236, 192); x.lineTo(276, 192); x.lineTo(420, 384); x.lineTo(92, 384); x.fill(); x.strokeStyle = '#1f3a5f'; x.lineWidth = 3; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(256 - 14 - i * i * 2, 200 + i * i * 2.4); x.lineTo(256 + 14 + i * i * 2, 200 + i * i * 2.4); x.stroke() }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const back = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.1, H - .25), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); back.position.set(0, H / 2 - .14, -1.35); back.visible = false; g.add(back)
  const u = { uF: { value: 0 }, uK: { value: 0 } }, mat = new THREE.MeshStandardMaterial({ color: '#efe9da', roughness: .95, side: THREE.DoubleSide })
  mat.onBeforeCompile = q => { Object.assign(q.uniforms, u); q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nuniform float uF,uK; varying vec2 vQ;').replace('#include <begin_vertex>', `vec3 transformed=position; vQ=uv; { float d=1.-abs(uv.x*2.-1.); float a=uF*1.42; float w=${(W / 2).toFixed(2)}; float s=sign(position.x); float e=(1.-abs(position.x)/w)*w; transformed.x=s*(w-e*cos(a)); transformed.z-=e*sin(a)+d*d*uK*.28*(1.-uF); transformed.z+=sin(uv.y*9.+uv.x*7.)*.05*uK*d; }`); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uF,uK; varying vec2 vQ;').replace('#include <map_fragment>', 'float cr=abs(vQ.x-.5); diffuseColor.rgb*=mix(1.,.55,smoothstep(.12,.0,cr)*uK); diffuseColor.rgb*=1.-.35*uF*smoothstep(.0,.5,.5-cr); { float n=fract(sin(dot(floor(vQ*vec2(60.,44.)),vec2(12.9,78.2)))*4375.5); diffuseColor.rgb*=.95+.05*n; float st=step(vQ.y,.17); vec2 b=vec2(vQ.x*9.+floor(vQ.y*12.)*.5,vQ.y*12.); vec2 fb=fract(b); float g=smoothstep(.0,.06,min(fb.x,1.-fb.x))*smoothstep(.0,.08,min(fb.y,1.-fb.y)); diffuseColor.rgb=mix(diffuseColor.rgb*mix(.82,1.,smoothstep(.17,.5,vQ.y))*mix(1.,.8,smoothstep(.86,1.,vQ.y)),vec3(.52,.49,.43)*(.7+.3*g)*(.85+.3*fract(sin(dot(floor(b),vec2(3.1,7.7)))*91.)),st); }') }; mat.customProgramCacheKey = () => 'foldwall'
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(W, H, 40, 10).translate(0, H / 2, 0), mat); wall.position.z = .08; wall.receiveShadow = true; g.add(wall)
  g.name = 'foldWall'; g.userData.crease = k => { u.uK.value = k }; g.userData.fold = k => { u.uF.value = k; back.visible = k > .01 }; return g
}
/** 卖花的手推车：一桶一桶玫瑰、满天星、向日葵 */
export const flowerCart = make('flowerCart', (c) => {
  c.hit('box', 0, 0, 1.7, .9); const R = c.rng; c.box(1.6, .1, .8, { p: [0, .42, 0], c: '#5f8f86', l: 'plank' }); c.box(1.6, .16, .04, { p: [0, .5, .4], c: '#5f8f86', l: 'plank' }); for (const s of [-1, 1]) { c.at([s * .84, .28, -.05], () => kit.wheelP(c, { r: .28, w: .05, hub: '#b58253' })); c.tube([[s * .5, .46, -.38], [s * .5, .8, -.85]], .025, 5, { c: PAL.wood }) }
  const C = ['#d8324a', '#f3f0e6', '#f0b93a', '#e88ac0', '#b070c0', '#f08a5a']; for (let i = 0; i < 6; i++) { const x = -.55 + (i % 3) * .55, z = i < 3 ? .16 : -.2, y = .52; c.lathe([[0, 0], [.13, 0], [.16, .3], [.14, .3], [0, .25]], 10, { p: [x, y, z], c: '#aebfc4', l: 'metal', ro: .4 }); c.leaves(x, y + .42, z, .17, .12, .15, 8, .22, { l: 'leafS', c: '#4f7d3d', c2: '#8fb055' }); for (let k = 0; k < 13; k++) { const a = R() * 6.28, r = Math.sqrt(R()) * .2; c.blob(.045, .04, .045, { p: [x + Math.sin(a) * r, y + .52 + R() * .12 - r * .4, z + Math.cos(a) * r], c: C[i], seg: 5, rings: 3 }) } }
})
/** 露天的一只碗，半碗雨水、一小块乳扇 */
export const bowlOut = make('bowlOut', (c) => { c.cyl(.2, .22, .3, 10, { c: '#cfc8b9', l: 'rock' }); bowlP(c, [0, .3, 0], '#9fc0cc', 1.4); c.box(.05, .015, .07, { p: [.03, .39, .02], r: [0, .5, 0], c: '#f3e2a0', bev: .004 }) })
