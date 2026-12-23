// 两座纸境（循环巷 / 染布阵）共用的零件：纸片人、有性格的明雷、宝箱、翻页转场、风（灯笼/飘带/落叶/墨线）、分级提示。
import * as THREE from 'three'
import { paper } from '../art/index.js'
import { folk } from './_folk.js'
import { S, addItem, addJiama, setFlag } from '../state.js'

export const G = () => window.game                                  // 运行时才用（build 里还没有流程对象可传）
const idle = () => { const g = G(); return g && g.mode === 'explore' && g.world?.free() }
export const say = (t, ms = 3200) => G()?.ui.toast(t, ms)
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt))

// ───────── 立起来的纸片 ─────────
/** 从 canvas 做一张立着的纸片。h = 画面整高（米），foot = 画里脚底离下缘的比例 */
export function card(canvas, h, foot = 0) {
  const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  const m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: .42, alphaTest: .5, side: THREE.DoubleSide, roughness: 1, metalness: 0 })
  m.defines = { ...m.defines, ENV_ACTOR: '' }                       // 打上人物标记：纸境后期保留它的颜色
  const w = h * canvas.width / canvas.height, g = new THREE.PlaneGeometry(w, h).translate(0, h / 2 - foot * h, 0), o = new THREE.Mesh(g, m)
  o.castShadow = true; o.receiveShadow = false; o.userData.w = w; o.userData.h = h; return o
}
/** 纸片当角色用：永远大致正对镜头，走路像皮影一样一颠一颠 */
export function cardChar(canvas, h, foot = .04, { rock = 1 } = {}) {
  const obj = new THREE.Group(), m = card(canvas, h, foot); obj.add(m)
  let t = Math.random() * 9, yaw = 0, mv = 0, anim = 'idle', lx = null, lz = 0
  const c = {
    obj, mesh: m, height: h * .92, flat: 0, spin: 0,
    play(n) { anim = n; return Promise.resolve() }, face() { }, look() { }, setSpeed() { },
    update(dt) {
      const p = obj.parent; t += dt; const a = p ? p.rotation.y : 0
      if (p) { const v = lx === null ? 0 : Math.hypot(p.position.x - lx, p.position.z - lz) / Math.max(dt, 1e-3); lx = p.position.x; lz = p.position.z; mv = damp(mv, v > .15 && v < 12 ? Math.min(1, v / 2) : 0, 9, dt) }
      yaw = damp(yaw, Math.sin(a) * .42, 7, dt); obj.rotation.y = -a + yaw + c.spin
      m.rotation.z = Math.sin(t * 9) * .1 * mv * rock + Math.sin(t * 1.3) * .018 + (anim === 'talk' ? Math.sin(t * 7) * .03 : 0)
      m.position.y = Math.abs(Math.sin(t * 9)) * .1 * mv; m.rotation.x = -.06 - c.flat
    },
    dispose() { m.material.map.dispose(); m.material.dispose(); m.geometry.dispose() },
  }
  return c
}
/** 剧情里的纸片人：folkNpc(ctx, 'listener', {id,x,z,h}) 。lines = 之后再搭话时说的几句 */
export function folkNpc(ctx, art, o) {
  const a = ctx.npc({ solid: false, talk: !!o.lines, ...o, char: cardChar(folk(art), o.h || 1.75, .04) }); a.turnK = 6
  if (a.it && o.lines) { a.it.turn = false; let i = 0; Object.defineProperty(a.it, 'text', { get: () => o.lines[i++ % o.lines.length] }) }
  return a
}

// ───────── 明雷：各有各的走法 ─────────
/**
 * foe(ctx, {id, troop, art, x, z, ai, ...})
 *  stand  站着等你，看见就慢慢贴上来        dash  急着赶路，来回冲，从不看人
 *  circle 绕着一个点转圈（r, w）            mirror 永远想跟你对齐（axis 'x'|'z', range）
 *  trail  倒着走你的脚印                    charge 看见你先蓄力，再笔直冲一段，冲完喘气
 *  zig    折线靠近
 */
export function foe(ctx, o) {
  const cv = paper(o.art, 'idle', { scale: .6 }), H = (o.h || 1.7), c = cardChar(cv, H, .035)
  const e = ctx.enemy({ patrol: null, sight: 0, ...(o.ai === 'stand' ? { sight: 4.2, chase: 2.3 } : {}), ...o, char: c, touch: o.touch ?? .85 })
  const base = e.update.bind(e), eng = ctx.eng, home = { x: o.x, z: o.z }; let t = Math.random() * 6, st = 'wait', tm = 0, vx = 0, vz = 0, on = false
  e.artId = o.art
  const near = () => { const p = eng.player; return Math.hypot(p.x - e.x, p.z - e.z) }
  const go = (x, z, sp, dt) => { const dx = x - e.x, dz = z - e.z, d = Math.hypot(dx, dz); if (d < .04) return 0; const k = Math.min(1, sp * dt / d), ox = e.x, oz = e.z; eng.nav.move(e, dx * k, dz * k, .28, e); e.want = Math.atan2(e.x - ox, e.z - oz); return Math.hypot(e.x - ox, e.z - oz) / dt }
  const spot = () => { if (!on) { on = true; eng.emit('enemySee', e) } }
  e.update = dt => {
    if (e.alive && !e.visible) { e.obj.visible = false; e.cool = Math.max(e.cool, 1); return }   // 还没登场的（或在别的岛上）：看不见就碰不着
    t += dt; const p = eng.player, d = near(), free = p.enabled && e.cool <= 0 && e.alive && eng.eng !== 0
    if (free && e.awake !== false) switch (o.ai) {
      case 'dash': { const P = o.path, q = P[e.pi % P.length]; if (tm > 0) { tm -= dt; break } if (go(q[0], q[1], o.v || 4.4, dt) < .05) { e.pi++; tm = o.rest ?? .5 } break }
      case 'circle': { const a = t * (o.w || .8), R = o.r || 2; go(o.x + Math.cos(a) * R, o.z + Math.sin(a) * R * (o.ry || 1), 4, dt); break }
      case 'mirror': { const k = o.axis || 'x', R = o.range || 3, inR = d < (o.see || 9); if (inR) spot(); else on = false; const to = inR ? clamp(p[k], home[k] - R, home[k] + R) : home[k]; if (Math.abs(to - e[k]) > .06) go(k === 'x' ? to : e.x, k === 'x' ? e.z : to, o.v || 2.7, dt); if (inR) e.want = Math.atan2(p.x - e.x, p.z - e.z); break }
      case 'trail': { if (d > 11) { on = false; break } const T = p.trail; if (d < 7) spot(); if (!on) break; const q = T[Math.min(T.length - 1, o.lag || 34)]; if (q && T.length > 6) { go(q.x, q.z, o.v || 2.9, dt); e.want += Math.PI } break } // 倒着走：背对着去路
      case 'charge': {
        tm -= dt
        if (st === 'wait') { if (d < (o.see || 5.5)) { spot(); st = 'aim'; tm = .75 } else if (on && d > 9) on = false }
        else if (st === 'aim') { e.want = Math.atan2(p.x - e.x, p.z - e.z); c.mesh.scale.y = 1 - .16 * Math.sin(Math.min(1, (.75 - tm) / .5) * 1.57); if (tm <= 0) { st = 'run'; tm = .95; vx = (p.x - e.x) / d; vz = (p.z - e.z) / d } }
        else if (st === 'run') { c.mesh.scale.y = damp(c.mesh.scale.y, 1.08, 12, dt); if (go(e.x + vx, e.z + vz, 6.2, dt) < 1 || tm <= 0) { st = 'puff'; tm = 2.4 } }
        else { c.mesh.scale.y = 1 + Math.sin(t * 7) * .04; if (tm <= 0) { c.mesh.scale.y = 1; st = 'wait' } } break
      }
      case 'zig': { if (d > (o.see || 5.5) * (on ? 1.5 : 1) || Math.hypot(e.x - home.x, e.z - home.z) > 6) { on = false; go(home.x, home.z, 1.6, dt); break } spot(); const a = Math.atan2(p.x - e.x, p.z - e.z) + (Math.floor(t / .6) % 2 ? .85 : -.85); go(e.x + Math.sin(a) * 2, e.z + Math.cos(a) * 2, o.v || 3, dt); break }
    }
    base(dt)
  }
  return e
}
/** 看见主角时头顶冒个记号（整局只挂一次） */
export function hookFoes(eng) { if (eng.__mazeSee) return; eng.__mazeSee = true; eng.on('enemySee', e => { const g = G(); if (!g || !e.artId || !idle()) return; g.ui.emote('!', () => eng.project({ x: e.x, y: (e.char?.height || 1.6) + .1, z: e.z })) }) }

// ───────── 宝箱：一只捆着绳的包裹 ─────────
const parcel = (kit, big) => { const c = new kit.Clay(5), w = big ? .95 : .72, h = big ? .6 : .46, d = big ? .7 : .54; c.box(w, h, d, { c: '#d8ab66', l: 'pwood', uv: .7, bev: .02 }); for (const [a, b, p] of [[w + .02, .07, [0, h * .5 - .035, d / 2 + .004]], [.07, h, [0, 0, d / 2 + .004]]]) c.box(a, b, .02, { p, c: '#2c2622' }); c.box(.07, .02, d + .02, { p: [0, h, 0], c: '#2c2622' }); c.box(w + .02, .02, .07, { p: [0, h, 0], c: '#2c2622' }); c.cyl(.12, .12, .03, 14, { p: [0, h * .5, d / 2 + .01], r: [Math.PI / 2, 0, 0], c: '#c8402f' }); for (const s of [-1, 1]) c.tube([[0, h + .02, 0], [s * .14, h + .15, .03], [s * .24, h + .06, .06], [s * .04, h + .02, 0]], .016, 5, { c: '#c8402f' }); return c.build('parcel') }
/** chest(ctx, {id, x, z, items:{kucha:2}, money, jiama, stamp, big, text}) */
export function chest(ctx, o) {
  const key = `got:${ctx.eng.map.id}:${o.id}`; if (S.flags[key]) return null
  const m = ctx.add(parcel(ctx.kit, o.big), o.x, o.z, o.rot || 0, 1, { parent: o.parent }), rm = ctx.collider({ type: 'circle', x: o.x, z: o.z, r: .34 })
  const it = ctx.interact({ id: 'chest_' + o.id, x: o.x, z: o.z, r: 1.25, label: '打开', h: .7 })
  it.open = async g => {
    if (S.flags[key]) return; setFlag(key); it.remove(); rm(); g.ui.snd('open'); g.eng.fx.burst('paper', { x: o.x, y: .5, z: o.z }, { n: 16 })
    const t0 = performance.now(); (function f() { const k = (performance.now() - t0) / 260; if (k >= 1 || !m.parent) return ctx.remove(m); m.scale.setScalar(1 + .25 * Math.sin(k * 3) - k * .6); requestAnimationFrame(f) })()
    if (o.text) await g.ui.dialog.narrate(o.text).then(() => g.ui.dialog.close())
    for (const [k, n] of Object.entries(o.items || {})) { addItem(k, n); if (k in g.ui.data.materials) say(`${g.ui.data.materials[k].name} ×${n}`, 2600); else await g.ui.gotItem(k, n) }
    if (o.money) { S.money += o.money; g.ui.snd('item'); say(`捡到 ${o.money} 块钱`, 2600) }
    if (o.jiama) { addJiama(o.jiama); await g.ui.gotJiama(o.jiama) }
    if (o.stamp) await g.collect('stamps', o.stamp)
  }
  return it
}
/** 把 ctx 里造的 chest_* 统一接到规则上：on.interact 里展开 ...chestRules(ids) */
export const chestRules = ids => Object.fromEntries(ids.map(i => ['chest_' + i, { do: (g, it) => it.open(g), once: false }]))

// ───────── 翻页转场：一张纸顺着走的方向刮过去 ─────────
let page
export async function flip(g, dir, mid) {
  if (g.opts.fast) { await mid(); return }
  if (!page) { page = document.createElement('div'); page.style.cssText = 'position:absolute;inset:-6%;z-index:4;pointer-events:none;background:linear-gradient(90deg,rgba(20,26,36,.55),transparent 3%,transparent 97%,rgba(20,26,36,.55)),repeating-linear-gradient(3deg,rgba(60,50,40,.05) 0 2px,transparent 2px 9px),#efe6d2;box-shadow:0 0 60px rgba(20,16,10,.55);transform:translateX(-200%)' }
  g.ui.root.append(page); const [x, z] = { e: [1, 0], w: [-1, 0], n: [0, -1], s: [0, 1] }[dir] || [1, 0], T = k => `translate(${-x * k}%,${-z * k}%) rotate(${x * -2 * k / 115}deg)`
  g.audio.sfx?.('paper_big', { vol: .7 })
  // 画面往走的反方向移：纸从前面迎上来
  await page.animate([{ transform: T(-118) }, { transform: T(0) }], { duration: 270, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'forwards' }).finished
  await mid(); await new Promise(r => setTimeout(r, 60))
  await page.animate([{ transform: T(0) }, { transform: T(118) }], { duration: 330, easing: 'cubic-bezier(.2,.5,.4,1)', fill: 'forwards' }).finished
  page.remove()
}

// ───────── 分级提示 ─────────
/** 卡住计时：hints(ctx, () => [key, [[60,'…'],[120,'…', fn]]])。key 变了就重新数；只数能自由走动的时间 */
export function hints(ctx, get) {
  let key = null, t = 0, n = 0; const step = dt => { const h = get(); if (!h) { key = null; return } if (h[0] !== key) { key = h[0]; t = n = 0 } if (!idle()) return; t += dt; const q = h[1][n]; if (q && t >= q[0]) { n++; if (q[1]) say(q[1], 5200); q[2]?.() } }
  ctx.onUpdate(step); return { skip(sec) { t += sec }, reset() { t = n = 0 }, get t() { return t } }
}

// ───────── 风 ─────────
/** 挂着的东西（灯笼、飘带、矮布幌）：一次画完，每个按风向整个歪过去。
 *  geo 的挂点在原点、往下垂；list [{x,y,z,s,rot,k,when}]；wind(item)->{x,z,s}；amt 风力→倾角 */
export function swingers(ctx, mesh, list, wind, { amt = 1, max = 1.35, name = 'swing', lag = 5, color, follow, off = 0 } = {}) {
  const im = new THREE.InstancedMesh(mesh.geometry, mesh.material, list.length), q = new THREE.Quaternion(), qy = new THREE.Quaternion(), ax = new THREE.Vector3(), M = new THREE.Matrix4(), P = new THREE.Vector3(), Sc = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), MF = new THREE.Matrix4()
  im.castShadow = true; im.frustumCulled = false; im.name = name; if (mesh.customDepthMaterial) im.customDepthMaterial = mesh.customDepthMaterial
  if (color) list.forEach((l, i) => im.setColorAt(i, new THREE.Color(color(l))))
  const st = list.map(() => ({ x: 0, z: 0 }))
  const up8 = (dt, t) => {
    if (!vis(im)) return
    list.forEach((l, i) => {
      const w = wind(l), s = st[i], g = 1 + .16 * Math.sin(t * 2.1 + i * 1.7 + l.x * .3) + .08 * Math.sin(t * 5.3 + i * 2.9), k = w.s * g; s.x = damp(s.x, w.x * k, lag, dt || .016); s.z = damp(s.z, w.z * k, lag, dt || .016)
      const L = Math.hypot(s.x, s.z), a = max * (1 - Math.exp(-L * amt * (l.k || 1) * 1.3)) + Math.sin(t * 1.4 + i) * .03; ax.set(-s.z / (L || 1), 0, s.x / (L || 1)); q.setFromAxisAngle(ax, a)
      const on = l.when ? l.when() : true; Sc.setScalar(on ? l.s || 1 : 0); if (follow) { follow.getMatrixAt(i, MF); P.set(0, on ? off : 0, 0).applyMatrix4(MF) } else P.set(l.x, l.y, l.z); if (l.rot) q.multiply(qy.setFromAxisAngle(up, l.rot)); im.setMatrixAt(i, M.compose(P, q, Sc))
    }); im.instanceMatrix.needsUpdate = true
  }
  ctx.onUpdate(up8); up8(1, 0); return im
}
const vis = o => { while (o) { if (!o.visible) return false; o = o.parent } return true }
/** 贴地的落叶和纸屑：跟着主角的一小块区域，按 wind(x,z)->{x,z,s} 打着滚跑 */
export function groundLeaves(ctx, wind, { n = 80, w = 24, d = 17, colors = ['#d2643c', '#e3ae48', '#c8402f', '#e9dfc8'], on = () => true } = {}) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, .02, -.15, .075, .035, 0, 0, .0, .17, -.075, .035, 0], 3)); g.setIndex([0, 3, 1, 1, 3, 2]); g.computeVertexNormals()
  const m = new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.DoubleSide }); m.defines = { ...m.defines, ENV_ACTOR: '' }
  const im = new THREE.InstancedMesh(g, m, n), P = Array.from({ length: n }, () => ({ x: (Math.random() - .5) * w, z: (Math.random() - .5) * d, y: 0, r: Math.random() * 6, sp: .7 + Math.random() * .7, ph: Math.random() * 6, s: .8 + Math.random() * .8 })), c = new THREE.Color()
  P.forEach((_, i) => im.setColorAt(i, c.set(colors[i % colors.length]))); im.frustumCulled = false; im.castShadow = false; im.name = 'leaves'
  const M = new THREE.Matrix4(), E = new THREE.Euler(), q = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3(), wrap = (v, c, w) => { while (v - c > w / 2) v -= w; while (v - c < -w / 2) v += w; return v }
  ctx.onUpdate((dt, t) => {
    im.visible = on(); if (!im.visible) return; const f = ctx.eng.player
    P.forEach((p, i) => { const k = wind(p.x, p.z), g = .55 + .45 * Math.sin(t * 1.3 + p.ph + (p.x * k.x + p.z * k.z) * .3), v = k.s * p.sp * (1.1 + 2.6 * g); p.x = wrap(p.x + (k.x * v + Math.sin(t * 2 + p.ph) * .12) * dt, f.x, w); p.z = wrap(p.z + (k.z * v + Math.cos(t * 1.7 + p.ph) * .1) * dt, f.z - 2, d); p.r += v * dt * 2.2
      p.y = .03 + Math.max(0, Math.sin(t * 3 * p.sp + p.ph)) * .2 * k.s * g; E.set(Math.sin(p.r * 1.3) * .9 * k.s, p.r, Math.cos(p.r) * .9 * k.s); im.setMatrixAt(i, M.compose(V.set(p.x, p.y, p.z), q.setFromEuler(E), Sc.setScalar(p.s))) }); im.instanceMatrix.needsUpdate = true
  })
  ctx.scene.add(im); im.shift = (dx, dz) => P.forEach(p => { p.x += dx; p.z += dz }); return im
}
/** 高处的风：几笔带卷的墨线，顺着真风划过去（像版画里的云纹） */
export function inkGusts(ctx, wind, { n = 9, y = [2.6, 4.6], on = () => true } = {}) {
  const N = 40, pos = [], U = [], I = []
  for (let i = 0; i <= N; i++) { const u = i / N, k = u < .78 ? 0 : (u - .78) / .22, a = k * 6.6, r = .42 * (1 - k * .72), x = u < .78 ? u / .78 * 4.6 : 4.6 + Math.sin(a) * r, z = u < .78 ? .16 * Math.sin(u * 7) : .16 * Math.sin(.78 * 7) - r + Math.cos(a) * r + (k ? 0 : 0) + .42 * k * .72 * .0, wd = .035 * Math.sin(Math.min(1, u * 1.02) * 3.05) + .008; const nx = u < .78 ? 0 : -Math.sin(a), nz = u < .78 ? 1 : -Math.cos(a) * -1; pos.push(x - nx * wd, 0, z - nz * wd, x + nx * wd, 0, z + nz * wd); U.push(u, u); if (i) { const b = i * 2; I.push(b - 2, b, b - 1, b - 1, b, b + 1) } }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('u', new THREE.Float32BufferAttribute(U, 1)); g.setIndex(I); g.setAttribute('r', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n * 4 }, () => Math.random())), 4)); g.instanceCount = n
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { d: { value: new THREE.Vector2(1, 0) }, c: { value: new THREE.Vector3() }, T: { value: 0 }, s: { value: 1 }, y: { value: new THREE.Vector2(...y) } },
    vertexShader: `#include <common>
      attribute float u; attribute vec4 r; uniform vec2 d,y; uniform vec3 c; uniform float T; varying vec2 vA;
      void main(){ float q=T*(.22+.12*r.w)+r.x*7.; float id=floor(q); q=fract(q); vec3 h=fract(sin(vec3(r.y,r.z,r.w)*91.7+id*vec3(12.9,78.2,37.7))*vec3(437.5,218.3,921.1));
        vec2 o=(h.xy-.5)*vec2(17.,11.)+c.xz+d*(q-.5)*3.-d*2.5; float m=r.w>.5?1.:-1.; vec2 p=d*position.x+vec2(-d.y,d.x)*position.z*m; vA=vec2(u,q);
        vec3 transformed=vec3(o.x+p.x, c.y+mix(y.x,y.y,h.z), o.y+p.y-2.); #include <project_vertex>
      }`.replace('#include <project_vertex>', '\n#include <project_vertex>\n'),
    fragmentShader: `uniform float s; varying vec2 vA; void main(){ float h=vA.y*1.7; float a=smoothstep(h-.75,h-.2,vA.x)*(1.-smoothstep(h-.06,h,vA.x))*smoothstep(1.,.8,vA.y); gl_FragColor=vec4(.05,.09,.16,a*s*.85); if(a<.02) discard; }` })
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 45; o.name = 'gusts'
  ctx.onUpdate(dt => { const w = wind(), u = m.uniforms; o.visible = on() && w.s > .1; u.d.value.set(w.x, w.z); u.s.value = clamp(w.s * 1.3); u.T.value += dt * (.5 + w.s); const p = ctx.eng.player; u.c.value.set(p.x, 0, p.z) })
  ctx.scene.add(o); return o
}

/** 蓝不许褪：给一组布换上带「人物标记」的材质，纸境后期会保留它们的真颜色 */
export function vivid(kit, group) {
  let mat = null; group.traverse(o => { if (!o.isMesh) return; if (!mat) { const tmp = new THREE.Mesh(o.geometry, kit.material('solid')); kit.makeFadable(tmp); mat = tmp.material; mat.defines = { ...mat.defines, ENV_ACTOR: '' } } if (o.material === kit.material('solid')) o.material = mat }); return group
}
export const vividMat = kit => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BufferGeometry(), kit.material('solid'))); vivid(kit, g); return g.children[0].material }

/** 坐一会儿：心力回满 + 存档（不占图鉴的发呆点） */
export async function rest(g, it, line) {
  g.ui.hud.hide('rest'); const stand = await g.eng.sit(it, { time: g.opts.fast ? .01 : 4 })
  await g.wait(1.2); S.party.forEach(m => { m.hp = null }); g.ui.hud.party(); g.eng.fx.burst('star', { x: it.x, y: 1.4, z: it.z }, { n: 8 }); g.audio.sfx?.('heal')
  if (line) { await g.ui.dialog.narrate(line); await g.ui.dialog.close() } else await g.wait(1)
  await stand(); g.ui.hud.show('rest'); g.world.autosave(); say('心力回满　已存档')
}
/** 途中闲话：站住不动时，头顶冒「…」。list [[场景, 条件函数, 角色]] */
export function skits(ctx, list) {
  let still = 0; const it = ctx.interact({ id: 'skit', x: 999, z: 999, r: 1.15, label: '说话', name: '…', h: 1.75, turn: false }); it.on = false
  ctx.onUpdate(dt => {
    const g = G(); if (!g || !idle()) { if (it.on && g?.story?.running) it.on = false; return } const p = ctx.eng.player; still = p.moving ? 0 : still + dt
    const q = list.find(([id, f, who]) => !S.seen[id] && f(S) && ctx.eng.followers.list.some(a => a.id === who)); if (!q || still < .9 || (ctx.eng.near && ctx.eng.near !== it)) { it.on = false; return }
    const a = ctx.eng.followers.list.find(a => a.id === q[2]); it.x = a.x; it.z = a.z; it.scene = q[0]; it.on = true
  }); return it
}
export { folk, idle }
