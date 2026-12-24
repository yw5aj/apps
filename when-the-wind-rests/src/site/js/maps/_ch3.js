// 第三章两张图（cangshan / maze_fog）共用的小工具
import * as THREE from 'three'
import { S, setFlag, addItem } from '../state.js'
import { TOD } from '../engine/index.js'
import { rngOf } from '../engine/globals.js'

export const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v
export const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export const ease = t => t * t * t * (t * (t * 6 - 15) + 10), lin = t => t
export const G = () => window.game                                 // 总对象（main.js 挂的）

/** 只在这张图里生效的时间预设微调：剧本照旧写 !tod golden，出图自动还原 */
export function tuneTod(ctx, over) {
  const keep = {}
  for (const k in over) { keep[k] = TOD[k]; TOD[k] = { ...TOD[k], ...over[k] } }
  onLeave(ctx, () => { for (const k in keep) TOD[k] = keep[k] })
}
export function onLeave(ctx, fn) { const off = ctx.eng.on('unmap', () => { off?.(); fn() }) }

/** 跟引擎的钟走的补间；fast 模式直接到终点；中途换图也会 resolve */
export function tween(sec, fn, e = ease) {
  const g = G(), eng = g.eng; if (g.opts.fast || sec <= 0) { fn?.(1, 0); return Promise.resolve() }
  return new Promise(r => {
    let t = 0; const root = eng.mapRoot, off = eng.onUpdate(dt => { if (eng.mapRoot !== root) { off(); return r() } t = Math.min(1, t + dt / sec); fn?.(e(t), dt); if (t >= 1) { off(); r() } })
  })
}
export const sfx = (id, o) => { try { G().audio.sfx(id, o) } catch { } }
export const cam = (p, o = {}) => G().eng.cam.focus(p, { ...o, time: G().opts.fast ? .01 : o.time ?? 1 })

/** 画一块带字的面板。draw(ctx2d,w,h)；glow>0 = 屏幕自发光。返回 {obj, redraw} */
export function panel(w, h, px, draw, { glow = 0, frame = '#3a3430', depth = .06, foot = 0 } = {}) {
  const cv = document.createElement('canvas'); cv.width = px; cv.height = Math.round(px * h / w)
  const c = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4
  const redraw = (d = draw) => { c.save(); c.clearRect(0, 0, cv.width, cv.height); d(c, cv.width, cv.height); c.restore(); tex.needsUpdate = true }
  redraw(); document.fonts?.ready?.then(() => redraw())
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ map: tex, roughness: glow ? .35 : .9, transparent: false, alphaTest: .4 })
  if (glow) { m.emissive = new THREE.Color('#fff'); m.emissiveMap = tex; m.emissiveIntensity = glow }
  const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); f.position.set(0, foot + h / 2, depth / 2 + .012); f.receiveShadow = true
  if (frame) { const b = new THREE.Mesh(new THREE.BoxGeometry(w + .1, h + .1, depth), new THREE.MeshStandardMaterial({ color: frame, roughness: .8 })); b.position.set(0, foot + h / 2, 0); b.castShadow = true; g.add(b) }
  g.add(f); g.userData.face = f; return { obj: g, redraw, mat: m, face: f }
}
export const FONT = 'WenKai,"LXGW WenKai",serif'
export function text(c, s, x, y, size, color = '#1c1a1a', { bold = true, align = 'center' } = {}) { c.font = `${bold ? 700 : 400} ${size}px ${FONT}`; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y) }

/** 纸风车：各转各的，能被一只一只叫停。list:[{x,y,z,s,c}] */
export function pinwheels(ctx, list) {
  const P = [], C = [], N = [], c = new THREE.Color(), put = (a, col) => { for (const v of a) { P.push(...v); c.set(col); C.push(c.r, c.g, c.b); N.push(0, .35, 1) } }
  const blade = (a, col, col2) => { const r = (x, y, z) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z]; put([r(0, 0, .02), r(.27, .02, .0), r(.25, .15, .07)], col); put([r(0, 0, .02), r(.25, .15, .07), r(.12, .2, .03)], col2) }
  const PAL = [['#d2452f', '#f3d9b0'], ['#e8b13c', '#f7ecd0'], ['#3f74a8', '#dfe9ee'], ['#6f9a58', '#eef0d4'], ['#f0ead9', '#e58f7a']]
  const geos = PAL.map(([a, b]) => { P.length = C.length = N.length = 0; for (let i = 0; i < 4; i++) blade(i * 1.571, a, b); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g })
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .9 }), stick = new THREE.CylinderGeometry(.014, .014, 1, 5).translate(0, .5, 0), sm = new THREE.MeshStandardMaterial({ color: '#caa06a', roughness: .8 })
  const root = new THREE.Group(), W = []
  list.forEach((q, i) => {
    const g = new THREE.Group(), h = q.h ?? .5, k = new THREE.Mesh(stick, sm); k.scale.y = h; const v = new THREE.Mesh(geos[(q.c ?? i) % geos.length], mat); v.position.set(0, h, .04); v.castShadow = true; g.add(k, v); g.position.set(q.x, q.y, q.z); g.scale.setScalar(q.s || 1.15); g.rotation.y = q.r || 0; root.add(g)
    W.push({ v, sp: 0, k: .8 + (i * .37 % .5), ph: i * 1.3, brake: null, x: q.x, z: q.z })
  })
  root.userData.update = (dt, t, w) => { for (const p of W) { const want = p.brake !== null ? p.brake : w.strength * 15 * p.k * (.7 + .3 * Math.sin(t * .8 + p.ph)); p.sp += (want - p.sp) * (1 - Math.exp(-dt * (p.brake !== null ? 1.5 : 1.6))); p.v.rotation.z -= p.sp * dt } }
  root.userData.wheels = W; return root
}

/** 地上能捡的小东西。捡过记 flags.got_xxx。give:{item,n}|{jiama}|{money}|{mat} */
export function pickup(ctx, o) {
  const key = 'got_' + o.id; if (S.flags[key]) return null
  const g = new THREE.Group(), col = o.color || '#ffe2a0'
  const e = new THREE.Mesh(new THREE.BoxGeometry(.3, .04, .22), new THREE.MeshStandardMaterial({ color: '#f1e2be', roughness: .9 })); e.rotation.set(.25, .5, .1); e.position.y = .12; e.castShadow = true
  const s = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .014, 12).rotateX(1.57), new THREE.MeshStandardMaterial({ color: '#c8402f', roughness: .5 })); s.position.set(0, .15, .03); s.rotation.set(-1.32, .5, 0); g.add(e, s)
  let t0 = 0; g.userData.update = (dt, t) => { g.position.y = y + Math.sin(t * 2.2 + o.x) * .035; if ((t0 -= dt) < 0) { t0 = 1.1 + Math.random(); ctx.eng.fx.burst('spark', { x: o.x, y: y + .35, z: o.z }, { n: 2, scale: .55, speed: .25, color: col }) } }
  const y = ctx.heightAt(o.x, o.z) + (o.y || 0); ctx.add(g, o.x, o.z, 0, 1, { y })
  const it = ctx.interact({ id: key, x: o.x, z: o.z, r: 1.15, h: .5, label: '捡起来', name: '' })
  PICK.set(key, async game => {
    it.remove(); ctx.remove(g); setFlag(key, 1); await game.eng.player.play?.('pickup', {})?.catch?.(() => { })
    if (o.say) await game.ui.dialog.narrate(o.say)
    if (o.say) await game.ui.dialog.close()
    for (const v of [].concat(o.give)) { if (v.money) { S.money += v.money; game.ui.toast(`捡到 ${v.money} 块钱`); sfx('coin') } else if (v.jiama) { S.jiama.owned[v.jiama] = (S.jiama.owned[v.jiama] || 0) + 1; await game.ui.gotJiama(v.jiama) } else { addItem(v.item, v.n || 1); await game.ui.gotItem(v.item, v.n || 1) } }
  }); return it
}
const PICK = new Map()
/** 给 on.interact 用：把 got_* 的互动接到 pickup 的处理函数上 */
export const pickRules = ids => Object.fromEntries(ids.map(i => ['got_' + i, g => PICK.get('got_' + i)?.(g)]))

/** 头顶飘字：路人闲话。只在能自由走动时出现 */
export function barker(ctx, pool, who, { every = 7, range = 11 } = {}) {
  const live = []; let t = 2.5, bag = []
  const say = (a, s, ms = 3600) => {
    const g = G(), e = document.createElement('div'); e.textContent = s
    e.style.cssText = 'position:absolute;left:0;top:0;z-index:11;pointer-events:none;max-width:15em;padding:.32em .8em;font:400 15px/1.45 WenKai,serif;color:#1c1a1a;background:#f3ecdcee;border:1.5px solid #1c1a1a;border-radius:14px 12px 15px 11px;opacity:0;transition:opacity .35s;will-change:transform'
    g.ui.root.append(e); requestAnimationFrame(() => e.style.opacity = 1); const r = { e, a, w: 0 }; live.push(r)
    setTimeout(() => { e.style.opacity = 0; setTimeout(() => { e.remove(); live.splice(live.indexOf(r), 1) }, 400) }, ms)
  }
  ctx.onUpdate(dt => {
    const g = G(), eng = ctx.eng, busy = g.story.running || g.mode !== 'explore'
    for (const r of live) { r.w ||= r.e.offsetWidth; const p = eng.project({ x: r.a.x, y: r.a.obj.position.y + (r.a.barkY || 1.72), z: r.a.z }); r.e.style.display = p.visible && !busy && p.y > 70 && p.y < innerHeight - 20 ? '' : 'none'; r.e.style.transform = `translate(${clamp(p.x - r.w / 2, 8, innerWidth - r.w - 8)}px,${p.y - 38}px)` }
    if (busy || (t -= dt) > 0) return; const L = who().filter(a => a && a.visible !== false && Math.hypot(a.x - eng.player.x, a.z - eng.player.z) < range && !live.some(r => r.a === a)); if (!L.length) { t = 1; return }
    if (!bag.length) bag = [...(typeof pool === 'string' ? g.ui.pool(pool) : pool)].sort(() => Math.random() - .5); if (!bag.length) return; t = every * (.7 + Math.random() * .6)
    say(L[Math.random() * L.length | 0], bag.pop())
  })
  onLeave(ctx, () => live.forEach(r => r.e.remove())); return say
}

/** 途中闲话 skit_*：走到地方，队友头上冒"…"，按互动就听。list:[{id, x,z,r, who:'xiaoman', if:()=>bool}] */
export function skits(ctx, list) {
  let it = null, cur = null, t = 0
  const off = () => { it?.remove(); it = null; cur = null }
  ctx.onUpdate(dt => {
    const g = G(), eng = ctx.eng, p = eng.player; if (g.story.running || g.mode !== 'explore') { if (cur && S.seen[cur.id]) off(); return }
    if (!cur) { if ((t -= dt) > 0) return; t = .4; const q = list.find(q => !S.seen[q.id] && g.story.has(q.id) && (!q.if || q.if()) && Math.hypot(p.x - q.x, p.z - q.z) < q.r); if (!q) return; const a = g.stage.find(q.who); if (!a) return; cur = q; t = 0; it = ctx.interact({ id: q.id, x: 0, z: 0, r: 1.9, h: 1.7, label: '听听', name: '闲话', turn: false }); it.pos = () => ({ x: a.x, z: a.z }); it.a = a; return }
    // 别抢正经互动物的按钮
    it.on = !eng.interactables.some(q => q !== it && q.on && Math.hypot(q.pos().x - p.x, q.pos().z - p.z) < q.r + .3)
    if ((t -= dt) < 0) { t = 3.4; g.ui.emote('…', () => { const o = it?.a?.obj.position || p.pos; return eng.project({ x: o.x, y: o.y + 1.65, z: o.z }) }, 1400) }
    if (Math.hypot(p.x - cur.x, p.z - cur.z) > cur.r + 4) { off(); t = 1 }
  })
}

/** 来回走的路人 */
export function stroller(ctx, o, pts, { pause = 2.5, speed = 1.15 } = {}) {
  const a = ctx.npc({ solid: false, talk: false, ...o, x: pts[0][0], z: pts[0][1] }); a.speed = speed; let i = 1, t = Math.random() * 2
  // 演戏时停下不走；可要是正好停在主角跟前，就接着往前走，别挡着镜头
  const block = () => { const p = ctx.eng.player, dz = a.z - p.z; return Math.abs(a.x - p.x) < 1.8 && dz > -.5 && dz < 3.4 }
  ctx.onUpdate(dt => { if (a.path || a.hold) return; if (G().story.running) { if (!block()) return; t = 0 } if ((t -= dt) > 0) return; const q = pts[i++ % pts.length]; t = pause * (.5 + Math.random()); a.moveTo(q[0], q[1], { direct: true, speed }) }); return a
}

/** 雪地脚印：环形缓冲的贴地小印子。put(x,z,angle,side) */
export function footprints(ctx, max = 420, { color = '#7f95c4', a = .55 } = {}) {
  const g = new THREE.PlaneGeometry(.17, .33).rotateX(-Math.PI / 2), m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { c: { value: new THREE.Color(color) }, k: { value: a } },
    vertexShader: '#include <common>\nattribute float born; varying vec2 vP; varying float vB; void main(){ vP=vec2(position.x/.085,position.z/.165); vB=clamp((eTime-born)*5.,0.,1.); vec3 transformed=position;\n#include <project_vertex>\n}',
    fragmentShader: `uniform vec3 c; uniform float k; varying vec2 vP; varying float vB; void main(){ vec2 p=vP; float w=.62+.16*p.y*-1.-.22*smoothstep(.1,.45,p.y)*smoothstep(.75,.4,p.y); float d=max(abs(p.x)/w,abs(p.y)/.95); float s=smoothstep(1.,.72,d); float rim=smoothstep(1.25,1.,d)*(1.-s); gl_FragColor=vec4(mix(c*1.9,c*.55,s),(s*k+rim*k*.35)*vB); }`,
  })
  const im = new THREE.InstancedMesh(g, m, max), born = new THREE.InstancedBufferAttribute(new Float32Array(max), 1); g.setAttribute('born', born); im.count = 0; im.frustumCulled = false; im.renderOrder = 4; im.name = 'footprints'
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1); let n = 0
  const put = (x, z, ang, side) => { const i = n++ % max, ox = Math.cos(ang) * .085 * side, oz = -Math.sin(ang) * .085 * side; M.compose(V.set(x + ox, ctx.heightAt(x + ox, z + oz) + .018, z + oz), Q.setFromAxisAngle(Y, ang + side * -.09), one); im.setMatrixAt(i, M); born.setX(i, ctx.eng.clock.t % 7200); im.count = Math.min(max, n); im.instanceMatrix.needsUpdate = born.needsUpdate = true }
  /** 让一个 Actor 边走边留印 */
  const track = act => { let lx = act.x, lz = act.z, side = 1; const r = { on: true }; ctx.onUpdate(() => { const d = Math.hypot(act.x - lx, act.z - lz); if (d > 1.6) { lx = act.x; lz = act.z } else if (d > .36) { if (r.on && act.visible) put(act.x, act.z, Math.atan2(act.x - lx, act.z - lz), side); side = -side; lx = act.x; lz = act.z } }); return r }
  return { mesh: im, put, track, clear: () => { n = 0; im.count = 0 } }
}

/** 阿云变淡：记进旗标，换图读档都接得上（main.onParty 会读 ayun_op） */
export function fadeAyun(game, k, sec = 2.5) { S.flags.ayun_op = k; const a = game.stage.find('ayun'); a?.char?.setOpacity?.(k, game.opts.fast ? 0 : sec); if (a) a.blob = .42 * k; return game.wait(game.opts.fast ? 0 : sec * .6) }

/** 烧甲马：纸在两人之间立起来、从下往上烧掉，灰飘走；最后整个画面像书页一样折过去 */
export async function burnJiama(game, p, id = 'kailu') {
  const eng = game.eng, { jiamaArt } = await import('../art/index.js'), t = new THREE.CanvasTexture(jiamaArt(id)); t.colorSpace = THREE.SRGBColorSpace
  const u = { t: { value: t }, k: { value: 0 }, o: { value: 0 } }, m = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, side: THREE.DoubleSide, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; vec3 transformed=position;\n#include <project_vertex>\n}',
    fragmentShader: `uniform sampler2D t; uniform float k,o; varying vec2 vUv; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
      void main(){ float e=vUv.y+(n(vUv*7.)-.5)*.35+(n(vUv*23.)-.5)*.1-k*1.35+.18; if(e<0.) discard; vec3 c=texture2D(t,vUv).rgb; float a=max(texture2D(t,vUv).a,.96); c=mix(vec3(.05,.03,.02),c,smoothstep(.03,.16,e)); c+=vec3(3.2,1.1,.25)*smoothstep(.05,.0,e); gl_FragColor=vec4(c,a*o); }`,
  })
  const q = new THREE.Mesh(new THREE.PlaneGeometry(.95, 1.42), m); q.position.set(p.x, (p.y ?? eng.nav.heightAt(p.x, p.z)) + 1.9, p.z); q.rotation.x = -.35; q.renderOrder = 30; eng.scene.add(q)
  const lamp = eng.lights.addLamp({ x: p.x, y: q.position.y, z: p.z + .3, color: '#ff9a48', intensity: 0, range: 7, always: 1, halo: .8 }), L = eng.lights.lamps[eng.lights.lamps.length - 1]
  sfx('burn'); await tween(.35, k => { u.o.value = k; q.scale.setScalar(.7 + .3 * k) }); let acc = 0
  await tween(1.7, (k, dt) => { u.k.value = k; L.intensity = Math.sin(Math.min(1, k * 1.1) * Math.PI) * .9; q.position.y += dt * .12; if ((acc += dt) > .06 && k < .92) { acc = 0; eng.fx.burst('ash', { x: p.x + (Math.random() - .5) * .7, y: q.position.y - .7 + k * 1.4, z: p.z }, { n: 2, speed: .5, dir: [0, .5, -.9] }); eng.fx.burst('spark', { x: p.x + (Math.random() - .5) * .7, y: q.position.y - .7 + k * 1.4, z: p.z }, { n: 1, scale: .4, speed: .4 }) } }, lin)
  eng.scene.remove(q); q.geometry.dispose(); m.dispose(); t.dispose(); lamp()
  if (game.opts.fast) return
  // 翻页：一张雪白的纸从右边折过来，盖住世界
  const w = document.createElement('div'); w.style.cssText = 'position:absolute;inset:0;z-index:5;perspective:1500px;overflow:hidden;pointer-events:none'
  w.innerHTML = '<i style="position:absolute;top:-4%;bottom:-4%;left:50%;right:-2%;background:linear-gradient(90deg,#c9d3d6,#eef2f0 12%,#f3f5f2);transform:translateX(105%);transition:transform .5s cubic-bezier(.5,0,.3,1);box-shadow:-18px 0 50px #22394a66"></i><i style="position:absolute;top:-4%;bottom:-4%;left:-2%;right:50%;background:linear-gradient(270deg,#b9c7cc,#e9eeec 14%,#f3f5f2);transform-origin:100% 50%;transform:rotateY(180deg);transition:transform .75s .38s cubic-bezier(.6,0,.25,1);backface-visibility:hidden"></i>'
  game.ui.root.prepend(w); void w.offsetWidth; const [a, b] = w.children; a.style.transform = 'none'; b.style.transform = 'rotateY(0)'; setTimeout(() => w.remove(), 3200); sfx('page'); await game.wait(.75)
}
export { THREE, S, setFlag, rngOf }
