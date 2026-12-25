// 古城的演出：烧甲马墙折进去、声音回来、见手青小人
import * as THREE from 'three'
import { tween, sfx, cam, fadeAyun } from './_ch3.js'
import { jiamaArt } from '../art/index.js'
import { live } from './_town_parts.js'
import { createChar } from '../chars/index.js'
import { handCalls } from './_hand.js'
const lin = t => t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }

// ───────── 烧甲马 ─────────
/** 纸在手里从下往上烧；灰不往天上飘，往墙里飘；墙从正中起一道折，像翻页一样折进去 */
async function burn(game) {
  const eng = game.eng, a = game.stage.find('xiaoman') || eng.player, wall = eng.mapRoot.getObjectByName('foldWall'), wx = 9.2, wz = -15.9
  const t = new THREE.CanvasTexture(jiamaArt('kailu')); t.colorSpace = THREE.SRGBColorSpace
  const u = { t: { value: t }, k: { value: 0 } }, m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; vec3 transformed=position; transformed.z+=sin(uv.y*3.)*.05;\n#include <project_vertex>\n}',
    fragmentShader: `uniform sampler2D t; uniform float k; varying vec2 vUv; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
      void main(){ float e=vUv.y+(n(vUv*7.)-.5)*.35+(n(vUv*23.)-.5)*.1-k*1.35+.18; if(e<0.) discard; vec3 c=texture2D(t,vUv).rgb; c=mix(vec3(.05,.03,.02),c,smoothstep(.03,.16,e)); c+=vec3(3.4,1.2,.28)*smoothstep(.055,.0,e); gl_FragColor=vec4(c,1.); }` })
  const q = new THREE.Mesh(new THREE.PlaneGeometry(.5, .75), m), px = (a.x + eng.player.x) / 2, pz = Math.min(a.z, eng.player.z) - .35, y0 = eng.nav.heightAt(px, pz); q.position.set(px, y0 + 1.25, pz); q.rotation.x = -.3; eng.scene.add(q)
  const off = eng.lights.addLamp({ x: px, y: y0 + 1.4, z: pz + .3, color: '#ff9a48', intensity: 0, range: 6.5, halo: .7 }), L = eng.lights.lamps[eng.lights.lamps.length - 1]
  cam({ x: wx, z: wz + 2.2, y: y0 }, { dist: 11.5, time: 2.2, horizon: .16 }); sfx('burn'); let acc = 0
  // 一粒粒灰往墙里走
  const N = 90, ash = new THREE.InstancedMesh(new THREE.PlaneGeometry(.06, .05), new THREE.MeshBasicMaterial({ color: '#2b2523', side: THREE.DoubleSide }), N), P = Array.from({ length: N }, (_, i) => ({ b: i / N * 1.9, x: (Math.random() - .5) * .4, y: Math.random(), s: .6 + Math.random(), r: Math.random() * 6 })), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), Sx = new THREE.Vector3(); ash.frustumCulled = false; eng.scene.add(ash); let T = 0
  const put = dt => { T += dt; P.forEach((p, i) => { const k = clamp((T - p.b) / 1.5), e = k * k; V.set(q.position.x + p.x + (wx - q.position.x) * e + Math.sin(T * 3 + p.r) * .12 * (1 - e), q.position.y - .3 + p.y * .6 + Math.sin(k * 3) * .35 * p.s, q.position.z + (wz - 1 - q.position.z) * e); E.set(T * 3 + p.r, T * 2, p.r); const s = k <= 0 || k >= 1 ? 0 : p.s; M.compose(V, Q.setFromEuler(E), Sx.set(s, s, s)); ash.setMatrixAt(i, M) }); ash.instanceMatrix.needsUpdate = true }
  await tween(1.9, (k, dt) => { u.k.value = k; L.intensity = Math.sin(Math.min(1, k * 1.05) * Math.PI) * 1.1; put(dt); if ((acc += dt) > .07 && k < .9) { acc = 0; eng.fx.burst('spark', { x: q.position.x + (Math.random() - .5) * .35, y: q.position.y - .35 + k * .75, z: q.position.z }, { n: 1, scale: .35, speed: .35 }) } }, lin)
  eng.scene.remove(q); q.geometry.dispose(); m.dispose(); t.dispose()
  sfx('paper_ash'); await tween(1.1, (k, dt) => { put(dt); L.intensity = .25 * (1 - k); wall?.userData.crease(k) })
  // 折进去：里头的光先从缝里漏出来
  const off2 = eng.lights.addLamp({ x: wx, y: y0 + 1.5, z: wz - .4, color: '#fff0d0', intensity: 0, range: 8, halo: .3 }), L2 = eng.lights.lamps[eng.lights.lamps.length - 1]
  sfx('page'); setTimeout(() => sfx('paper_fly'), 300); eng.setWind(0, -1, .9, 1)
  await tween(2.1, (k, dt) => { put(dt); wall?.userData.fold(k); L2.intensity = k * 2.2; if (k > .1 && Math.random() < .5) eng.fx.burst('paper', { x: wx + (Math.random() - .5) * 2, y: y0 + 1 + Math.random(), z: wz + .4 }, { n: 1, speed: .5 }) })
  eng.scene.remove(ash); ash.geometry.dispose(); ash.material.dispose(); off(); void off2
}

// ───────── 声音回来 ─────────
/** 先全静半秒；再一样一样进来，每一样都看得见它从哪儿来；最后风从街口把布幌一面一面翻过去，灯跟着亮，主题曲整条进来 */
async function soundReturns(game) {
  const eng = game.eng, A = game.audio, fast = game.opts.fast, wait = s => tween(s, null), Y = (x, z) => eng.nav.heightAt(x, z)
  const lamps = eng.lights.lamps.filter(l => l.intensity > 0).map(l => ({ l, i: l.intensity, x: l.p?.x ?? l.x }))
  A.stop?.(.15); A.ambience?.([]); eng.setWind(-1, 0, 0, .3); sfx('silence', { vol: .5 }); eng.setGrade({ saturation: .42, vignette: .16 }, .6)
  tween(.6, k => lamps.forEach(o => { o.l.intensity = o.i * (1 - .55 * k) })); cam({ x: 3.6, z: 1.9 }, { dist: 13.5, time: 1.6 }); await wait(1.5)
  // 一声一圈
  const ring = (x, z, y = .06, n = 1, s = 1) => { for (let i = 0; i < n; i++) setTimeout(() => eng.fx.burst('ring', { x, y: Y(x, z) + y, z }, { scale: 1.6 * s }), fast ? 0 : i * 170) }
  const hear = async (id, x, z, o = {}) => { sfx(id, { pan: clamp((x - 3.6) / 8, -1, 1), vol: o.vol ?? .9, rate: o.rate, far: o.far }); ring(x, z, o.y, o.n || 1, o.s) }
  const w = eng.npcs.get('fan_girl')
  await hear('step_stone', -.9, 3.4); await wait(.34); await hear('step_stone', -1.7, 3.5); await wait(.34); await hear('step_stone', -2.5, 3.5); await wait(.6)   // 一双拖鞋
  await hear('cup', -3.9, -.9, { y: 1.1, n: 2 }); await wait(.45); await hear('cup', -3.4, -.9, { y: 1.1, rate: 1.12 }); await wait(.7)                              // 有人洗碗
  await hear('dog', 12.5, 3.8, { far: 1, n: 2, s: 1.4 }); await wait(.95); if (w) game.stage.emote?.('fan_girl', '♪')
  // 风来了：从东头（画面右）往西一路翻
  sfx('gust'); eng.setGrade({ saturation: 1.08, vignette: 0 }, 2.4); eng.setWind(-1, .05, 1.35, .9); eng.fx.weather('leaves', .5, .8)
  eng.cam.pullBack(.34, fast ? .01 : 5); let x = 15; const flips = [...(live.flips)].sort((a, b) => b.x - a.x), done = new Set()
  A.setMuffle?.(0, .4); A.music?.('theme', { fade: .6 }); A.ambience?.(['town_night', 'night'])
  await tween(3.4, (k, dt) => {
    x = 15 - k * 26
    for (const b of flips) if (!done.has(b) && x < b.x) { done.add(b); b.push = 1; sfx('cloth', { pan: clamp((b.x - 3) / 8, -1, 1), rate: .8 + (done.size * .37 % .5) }); eng.fx.burst('petal', { x: b.x, y: Y(b.x, b.z) + 2.2, z: b.z }, { n: 5, dir: [-1, .2, 0] }) }
    for (const o of lamps) { const d = o.x - x, g = Math.exp(-d * d * .16); o.l.intensity = o.i * (d > 0 ? 1.12 : .45) + o.i * g * 1.3 }
    if (Math.random() < dt * 14) eng.fx.burst('petal', { x: x + Math.random() * 2, y: Y(clamp(x, -30, 30), 1) + 1 + Math.random() * 2.4, z: -1 + Math.random() * 4 }, { n: 1, speed: 1.4 })
  }, lin)
  for (const a of eng.npcs.values()) if (a.crowd && Math.random() < .55) a.play('cheer', { loop: false })
  tween(1.6, k => lamps.forEach(o => { o.l.intensity = o.i * (1.12 + (1 - k) * .15) })); eng.setWind(-1, .1, .45, 3); eng.setGrade({ saturation: .92, vignette: 0 }, 4); setTimeout(() => eng.fx.weather('leaves', .12, 3), 1500)
}

// ───────── 见手青小人 ─────────
let tiny = []
async function tinyPeople(game) {
  const eng = game.eng, x0 = 22.6, z0 = .1, y0 = eng.nav.heightAt(x0, z0) + .47; tiny = []
  eng.setGrade({ saturation: 1.5, warmth: .1 }, 1); cam({ x: x0, z: z0 + .2, y: y0 - .45 }, { dist: 5.2, time: 1.6, horizon: 0 })
  for (let i = 0; i < 7; i++) { const c = createChar('worker' + (i % 4 + 1), { palette: i >> 2 }), g = new THREE.Group(); g.add(c.obj); g.scale.setScalar(.001); g.position.set(x0 + (i - 3) * .115, y0, z0 + .2 - Math.abs(i - 3) * .035); eng.mapRoot.add(g); tiny.push({ c, g }) }
  const off = eng.onUpdate(dt => tiny.forEach(t => t.c.update(dt))); tiny.off = off; eng.on && void 0
  for (const [i, t] of tiny.entries()) { sfx('ui_move', { rate: 1.5 + i * .06 }); tween(.35, k => t.g.scale.setScalar(.17 * (k + Math.sin(k * 3.14) * .3))); await tween(.12, null) }
  await tween(.5, null); tiny.forEach((t, i) => t.c.play(i === 3 ? 'talk' : 'nod', { loop: true }))
}
async function tinyEnd(game) {
  const eng = game.eng
  for (const t of tiny) { t.c.play('run', { loop: true }); t.g.rotation.y = 1.57; const p = t.g.position.clone(); tween(.9, k => { const e = clamp((k - .45) / .55); t.g.position.set(p.x + .1 + k * .75, p.y + Math.sin(e * 3.14) * .16 - e * e * .5, p.z); if (k >= 1) t.g.visible = false }, lin); setTimeout(() => sfx('ui_move', { rate: 1.9 }), 700); await tween(.24, null) }
  await tween(1, null); tiny.off?.(); for (const t of tiny) { t.g.removeFromParent(); t.c.dispose?.() } tiny = []; eng.setGrade({ saturation: 1, warmth: 0 }, 1.2); eng.cam.release(game.opts.fast ? .01 : 1.2)
}
// ───────── 塞进怀里的手鼓 ─────────
let drum = null
/** 「我敲一遍给你」：咚　咚哒　咚咚哒　空　咚哒，字跟着亮。记住那一下空，后面唱歌要用 */
async function akunDemo(game) {
  const { ui } = game, P = [['咚', 0], ['咚', 4], ['哒', 5], ['咚', 8], ['咚', 9], ['哒', 10], ['空', 12], ['咚', 14], ['哒', 15]], E8 = 60 / 88 / 2, el = document.createElement('div'), a = game.stage.find('akun'); el.className = 'akdemo'
  el.innerHTML = P.map(([c, at], i) => `<b class="${c === '哒' ? 'da' : c === '空' ? 'kong' : 'dong'}" style="margin-left:${i && at - P[i - 1][1] > 1 ? .8 : .1}em">${c}</b>`).join(''); ui.root.append(el); const B = [...el.children]
  game.eng.cam.focus({ x: 4.4, z: -.7 }, { dist: 9.5, time: 1 }); await game.hold(.7); let skip = false
  for (let i = 0; i < P.length && !skip; i++) { const [c, at] = P[i]; if (c === '空') { a?.char?.face?.('closed'); B[i].classList.add('on') } else { sfx(c === '咚' ? 'dong' : 'da', { vol: .9, rate: c === '咚' ? .8 : 1.45 }); B[i].classList.add('on') } skip = await game.hold(((P[i + 1]?.[1] ?? 18) - at) * E8) }
  B.forEach(b => b.classList.add('on')); await game.hold(.7); el.classList.add('bye'); setTimeout(() => el.remove(), 500)
}
/** how='drum'：只要鼓，不去下阿坤那首的伴奏（阿木那几关用） */
function drumOn(game, how) {
  if (how !== 'drum') game.audio.akunTrack?.().catch(() => {})
  const c = new THREE.Group(), m = (g, col, y, o = {}) => { const q = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: col, roughness: .7, ...o })); q.position.y = y; q.castShadow = true; c.add(q); return q }
  m(new THREE.CylinderGeometry(.15, .09, .2, 14), '#8a5233', .1); m(new THREE.CylinderGeometry(.075, .11, .15, 14), '#7a4529', -.07); m(new THREE.CylinderGeometry(.152, .152, .025, 16), '#f0e2c4', .205); m(new THREE.TorusGeometry(.152, .012, 6, 18).rotateX(1.57), '#c8402f', .18)
  c.position.set(0, -.12, .24); c.rotation.x = .5; drum = c; game.eng.player.char?.attach?.('chest', c); game.eng.player.play('strum', { loop: true })?.catch?.(() => {}); setTimeout(() => game.eng.player.unhold(), 900)
}
function drumOff(game) { drum?.parent?.remove(drum); drum = null; game.eng.player.unhold() }
/** 有人从阿云身上走了过去；走出几步，回头愣了一下 */
async function passThrough(game) {
  const pl = game.eng.player
  const y = game.stage.find('ayun'); if (!y || game.opts.fast) return
  const sd = pl.x > y.x ? -1 : 1, a = game.eng.addNpc({ id: 'passer', char: 'tourist2', opts: { palette: 1 }, x: y.x + sd * 1.3, z: y.z + 2.6, face: 'n', talk: false, solid: false }); a.thru = true; y.on = false; a.char?.setOpacity?.(0); a.char?.setOpacity?.(1, .5)
  ;(async () => { await a.moveTo(y.x, y.z, { direct: true, speed: 1.7 }); await a.moveTo(y.x - sd * .45, y.z - .95, { direct: true, speed: 1.7 }); a.thru = false; a.lookAt(y); await tween(.4, null); game.stage.emote('passer', '?'); await tween(2.6, null); await a.moveTo(y.x - sd * 6, y.z - 1.0, { direct: true, speed: 2 }); a.remove() })()
  await tween(.9, null)
}
export const calls = { ...handCalls, pass_through: passThrough, market_sold: () => { live.sold?.() }, akun_demo: akunDemo, drum_on: drumOn, drum_off: drumOff, burn_jiama: burn, sound_returns: soundReturns, tiny_people: tinyPeople, tiny_people_end: tinyEnd, ayun_fade2: g => fadeAyun(g, .45) }
