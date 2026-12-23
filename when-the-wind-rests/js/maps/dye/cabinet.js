// 素芬的柜子：一整面墙，三百三十格，每格几块蓝布头。每天看天染一块，从小满出生那天起。
// 灯不是灯，是颜色自己亮起来。cabinet_open 的节奏：先一格、一格、一格……再一整片涨过去。
import { h } from '../../ui/dom.js'
import { swatch } from './cloth.js'
import { stagecraft } from '../_lake.js'

export const COLS = 30, ROWS = 11
const N = COLS * ROWS, GONE = 219                                    // 第 219 格：八月三十一，没开缸
/** 第 i 格那天的天 */
function blueOf(THREE, i, R) {
  const c = new THREE.Color(), yr = i / N * 27.5, sea = Math.sin(yr * 6.283 * 1.0 + .6)
  let H = .598 + (R() - .5) * .04 + sea * .012, S = .58 + R() * .26, L = .27 + (R() - .5) * .26 + sea * .05
  if (i > 158 && i < 178) { L = .17 + R() * .05 - (i % 3) * .01; S = .62 }                       // 跟我吵。染深了
  if (i === GONE - 1) { L = .13; S = .5 } if (i > GONE && i < GONE + 9) { L = .62 - (i - GONE) * .025; S = .26 } // 走了以后，淡了一阵
  if (i > 268 && i < 276) { L = .3; S = .16 }                                                    // 三个月没打电话
  if (R() < .06) { L = .7; S = .36 }                                                            // 有几天，天没什么力气
  return i === GONE ? c.set('#f1ede0') : c.setHSL(H, S, L)
}

/** 建柜子。返回 Group，原点=底边中点，朝 +Z；userData.open(sec) / setLit(bool) */
export function makeCabinet(ctx, { w = 7.3, h: hh = 2.72 } = {}) {
  const { THREE, kit } = ctx, G = new THREE.Group(), cw = w / COLS, ch = hh / ROWS, d = .4, c = new kit.Clay(8), dark = '#4a2f20', mid = '#6b442c'
  c.box(w + .24, .16, d + .1, { p: [0, 0, 0], c: dark, l: 'wood' }); c.box(w + .3, .14, d + .16, { p: [0, .16 + hh, 0], c: dark, l: 'wood', bev: .03 }); c.box(w, hh, .04, { p: [0, .16, -d / 2], c: '#2a1a12', l: 'wood', bev: 0 })
  for (const s of [-1, 1]) c.box(.12, hh, d + .06, { p: [s * (w / 2 + .06), .16, 0], c: dark, l: 'wood' })
  for (let i = 1; i < COLS; i++) c.box(i % 5 ? .02 : .045, hh, d - .02, { p: [-w / 2 + i * cw, .16, 0], c: i % 5 ? mid : dark, l: 'wood', bev: 0 }); for (let j = 0; j <= ROWS; j++) c.box(w, .022, d - .01, { p: [0, .16 + j * ch - .011, 0], c: mid, l: 'wood', bev: 0 })
  G.add(c.build('cabinet'))
  const R = kit.makeRng(1998), K = 3, geo = new THREE.BoxGeometry(cw * .8, ch * .2, d * .72, 1, 1, 1), n = N * K, T = new Float32Array(n), uni = { uT: { value: -1 }, uLit: { value: 0 } }
  const mat = new THREE.MeshStandardMaterial({ roughness: .92 }); mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, uni); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aT; varying float vT; varying vec3 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvT=aT; vL=position;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vT; varying vec3 vL; uniform float uT,uLit; float kk,pp;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nkk=max(uLit,smoothstep(vT,vT+.12,uT)); pp=step(vT,uT)*exp(-(uT-vT)*1.5)*(1.-uLit); float g=dot(diffuseColor.rgb,vec3(.3,.5,.2)); diffuseColor.rgb=mix(vec3(g)*.3+vec3(.018,.014,.01),diffuseColor.rgb*(1.05+.1*sin(vL.x*160.)),kk);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*(kk*.14+pp*1.9)+vec3(.10,.16,.26)*pp*.35;') }
  mat.customProgramCacheKey = () => 'cabinet'
  const im = new THREE.InstancedMesh(geo, mat, n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color()
  const tags = new kit.Clay(3), t0 = i => { // 每格亮起的时刻（秒）：前九格一格一格来，后面越涨越快
    if (i < 9) return [0, .62, 1.12, 1.54, 1.88, 2.16, 2.4, 2.6, 2.76][i]; const x = i % COLS, y = i / COLS | 0; return 2.8 + Math.hypot(x - 8, (y) * 2.1) * .092 + R() * .22 }
  for (let i = 0; i < N; i++) {
    const x = -w / 2 + (i % COLS + .5) * cw, y = .16 + hh - (Math.floor(i / COLS) + 1) * ch + .012, b = blueOf(THREE, i, R), t = t0(i)
    for (let k = 0; k < K; k++) { const id = i * K + k; e.set(0, (R() - .5) * .16, 0); M.compose(new THREE.Vector3(x + (R() - .5) * .02, y + ch * (.13 + k * .225), .02 + (R() - .5) * .05), q.setFromEuler(e), new THREE.Vector3(1 - R() * .1, .85 + R() * .3, 1)); im.setMatrixAt(id, M); im.setColorAt(id, col.copy(b).multiplyScalar(k ? .9 + R() * .22 : 1)); T[id] = t + k * .05 }
    tags.quad(cw * .3, ch * .3, { p: [x + (R() - .5) * cw * .25, y + ch * .1, d / 2 - .015], r: [-.15, 0, (R() - .5) * .3], c: '#efe7d2' })
  }
  im.castShadow = false; im.receiveShadow = true; geo.setAttribute('aT', new THREE.InstancedBufferAttribute(T, 1)); G.add(im, tags.build('tags', { cast: false }))
  G.userData.uni = uni; G.userData.setLit = v => { uni.uLit.value = v ? 1 : 0 }
  G.userData.cell = i => new THREE.Vector3(-w / 2 + (i % COLS + .5) * cw, .16 + hh - (Math.floor(i / COLS) + .5) * ch, d / 2)
  G.userData.colliders = [{ type: 'box', x: 0, z: 0, w: w + .3, d: .6 }]
  return G
}

/** !call cabinet_open */
export async function cabinetOpen(game, cab, at) {
  const T = stagecraft(game), u = cab.userData.uni; u.uT.value = -.05; u.uLit.value = 0
  if (T.fast) { cab.userData.setLit(1); dates(game); return }
  const NOTE = [1, 1.122, 1.26, 1.498, 1.682, 2, 2.245, 2.52, 2.997], when = [0, .62, 1.12, 1.54, 1.88, 2.16, 2.4, 2.6, 2.76]; let n = 0, flood = 0
  T.cam({ x: at.x, y: .75, z: at.z }, { dist: 9.4, pitch: 26, time: 6.6 })
  await T.tween(6.8, (k, dt) => {
    const t = u.uT.value = k * 6.8; while (n < 9 && t >= when[n]) { T.sfx('bell_wind', { vol: .34, rate: NOTE[n] * .8 }); n++ }
    if (t > 2.8 && (flood -= dt) <= 0 && t < 5.6) { flood = .1; T.sfx('bell_wind', { vol: .1, rate: NOTE[Math.random() * 9 | 0] * (1 + (t > 4 ? 1 : 0)) }) }
  }, t => t)
  cab.userData.setLit(1); dates(game)
}

// ───────── 纸条上念到哪一天，就有哪一块布挂上来 ─────────
const DAYS = [
  [/九八年五月二十一/, { c: '#4d84b8', kind: 'hand', label: '九八.五.廿一' }], [/^.?五月二十二/, { c: '#7f9db4', label: '五月廿二' }], [/九九年六月/, { c: '#3f7fbe', label: '九九.六.三' }], [/零四年九月/, { c: '#2f6fae', label: '零四.九.一' }], [/^.?九月二日/, { c: '#5a94c4', label: '九月二日' }],
  [/一二年冬月/, { c: '#20416e', label: '一二.冬月' }], [/^.?第二天/, { c: '#152c50', label: '第二天' }], [/一六年八月三十/, { c: '#0f2140', label: '一六.八.卅' }], [/^.?八月三十一/, { c: '#f1ede0', label: '八月卅一', white: 1 }],
  [/^.?九月一。/, { c: '#a7bccb', label: '九月一' }], [/二零年三月/, { c: '#6f9fc4', label: '二零.三' }], [/二三年九月/, { c: '#3a5674', kind: 'storm', label: '二三.九' }], [/二四年春/, { c: '#77858f', label: '二四.春' }], [/二四年六月/, { c: '#3d86cf', label: '二四.六.九' }],
]
let row = null
function dates(game) {
  datesOff(); const log = game.ui.dialog.log, W = Math.round(Math.min(96, innerWidth / 6.2, innerHeight * .17)), line = h('div.dl'), el = h('div.dates', h('u'), line); let seen = log.length, k = 0
  if (!document.getElementById('dates-css')) document.head.append(h('style', { id: 'dates-css', html: `@media (max-aspect-ratio:1/1){.dates{top:calc(7.5vh + var(--st))!important}}.dates{left:0;right:0;top:calc(3.5vh + var(--st));z-index:13;pointer-events:none;overflow:visible;transition:opacity 1s}.dates.bye{opacity:0}.dates u{position:absolute;left:-2%;right:-2%;top:5px;height:3px;background:#a88a5c;box-shadow:0 1px 2px rgba(0,0,0,.5);opacity:0;transition:opacity 1s}.dates.on u{opacity:1}.dl{display:flex;justify-content:center;gap:8px;height:0}.dl>div{flex:none;animation:hang 1s cubic-bezier(.2,1.2,.4,1);transform-origin:50% 0;transition:margin .7s,opacity .7s,width .7s;position:relative}.dl>div::before{content:'';position:absolute;left:50%;top:-3px;width:7px;height:17px;margin-left:-4px;background:#d9b88a;box-shadow:0 1px 2px rgba(0,0,0,.5);z-index:1}.dl>div.out{opacity:0;margin-left:calc(-1px * var(--w) - 8px)}@keyframes hang{0%{opacity:0;transform:translateY(-40px) rotate(8deg)}60%{transform:rotate(-4deg)}}` }))
  game.ui.root.append(el); const max = Math.max(3, Math.min(7, Math.floor(innerWidth / (W + 10)) - 1)), map = game.eng.mapRoot
  const id = setInterval(() => {
    if (game.eng.mapRoot !== map) return datesOff()
    for (; seen < log.length; seen++) { const t = log[seen].text || ''; if (!log[seen].narr) { if (/不一样/.test(t)) datesOff(); continue } const i = DAYS.findIndex(([q], j) => j >= k && q.test(t)); if (i < 0) continue; k = i + 1; el.classList.add('on'); const c = h('div', { style: { '--w': W } }, swatch({ ...DAYS[i][1], s: i + 1 }, W)); c.firstChild.style.width = W + 'px'; line.append(c); const L = [...line.children].filter(x => !x.classList.contains('out')); if (L.length > max) { L[0].classList.add('out'); setTimeout(() => L[0].remove(), 750) } if (!game.opts.fast) game.audio.sfx('cloth', { vol: .4 }) }
  }, 90)
  row = { el, id }
}
export function datesOff() { if (!row) return; clearInterval(row.id); const { el } = row; row = null; el.classList.add('bye'); setTimeout(() => el.remove(), 1000) }

// ───────── 颜色：先一点点漏掉，再从那块湿布上涨回来 ─────────
let veil = null
function mkVeil() { veil?.remove(); veil = h('div', { id: 'veil', style: { position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 4 } }); document.body.insertBefore(veil, document.getElementById('ui')); return veil }
const filt = (e, v) => { e.style.backdropFilter = e.style.webkitBackdropFilter = `saturate(${v.toFixed(3)}) brightness(${(.94 + v * .06).toFixed(3)})` }
/** !call color_drain：他站在缸边。世界还是那个灰扑扑的世界——这回看得出来了 */
export function colorDrain(game) { if (game.opts.fast) return; const e = mkVeil(), T = stagecraft(game); T.tween(4.5, k => { if (e.isConnected) filt(e, 1 - k * .82) }) }
/** !call color_returns：p = 湿布的位置 */
export async function colorReturns(game, p, hot = []) {
  const T = stagecraft(game), { eng } = game; if (T.fast) { veil?.remove(); veil = null; return }
  const e = veil?.isConnected ? veil : mkVeil(), rings = [0, 1, 2].map(i => { const r = h('div', { style: { position: 'absolute', left: 0, top: 0, width: '200px', height: '200px', margin: '-100px 0 0 -100px', borderRadius: '50%', border: `${3 - i * .6}px solid rgba(170,215,255,.9)`, boxShadow: '0 0 26px 8px rgba(80,150,230,.45),inset 0 0 26px 8px rgba(80,150,230,.35)', opacity: 0 } }); document.body.insertBefore(r, document.getElementById('ui')); return r })
  T.cam({ x: p.x - .4, z: p.z + .4 }, { dist: 14.5, pitch: 35, time: 2.4 }); await T.wait(1.5); T.sfx('drip', { vol: .8 }); await T.wait(.9)
  eng.fx.burst('ring', { x: p.x, y: .05, z: p.z }, { n: 1, scale: 2 }); T.sfx('skill_flower', { vol: .5 }); eng.setWind(1, -.2, .9, 2); const done = hot.map(() => 0), big = Math.hypot(innerWidth, innerHeight)
  const main = T.tween(5.4, k => {
    const s = eng.project(p), R = 30 + big * 1.15 * k; for (const v of ['maskImage', 'webkitMaskImage']) e.style[v] = `radial-gradient(circle at ${s.x.toFixed(0)}px ${s.y.toFixed(0)}px,transparent ${Math.max(0, R * .82 - 40).toFixed(0)}px,#000 ${R.toFixed(0)}px)`; filt(e, .18)
    rings.forEach((r, i) => { const q = Math.max(0, R - i * 90 * (1 + k)); r.style.transform = `translate(${s.x}px,${s.y}px) scale(${q / 100})`; r.style.borderWidth = `${Math.max(.02, (3 - i * .7) / Math.max(1, q / 100))}px`; r.style.opacity = q > 5 ? (1 - k) * .8 / (i + 1) : 0 })
    hot.forEach((o, i) => { if (done[i]) return; const a = eng.project(o); if (Math.hypot(a.x - s.x, a.y - s.y) < R * .85) { done[i] = 1; eng.fx.burst('petal', o, { n: 14, spread: .5, color: o.c }); T.sfx('bell_wind', { vol: .22, rate: 1 + i * .13 }) } })
  }, t => t * t * (3 - 2 * t))
  main.then(() => { rings.forEach(r => r.remove()); e.remove(); if (veil === e) veil = null; eng.setWind(1, 0, .35, 3) }); await T.wait(2.6)
}
export const veilOff = () => { veil?.remove(); veil = null }
