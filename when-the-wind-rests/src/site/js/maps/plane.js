// 飞机客舱（清晨，三万英尺）→ 打盹 → 梦：座位还在，机舱一片片折开，四周全是纸。
// 布局：座位朝右（东），舷窗在远处（北墙）。周逸坐靠过道 (0,-.35)，大叔靠窗 (0,-1.05)。
import { hand } from './_hand.js'
import * as THREE from 'three'
import { S } from '../state.js'
import { canvasTex, font, tween, cue, lerp, clamp, ss } from './_coast.js'

let M = {}
const ROWS = [-3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.6], SEAT = .47
const CABIN = { dist: 7.7, pitch: 29, vista: 0, wide: 3.7 }, DREAM = { dist: 17, pitch: 33, horizon: .26 }
const MORNING = { base: 'dawn', light: [222, 40], lightCol: '#ffd2a4', lightInt: 2.7, hemiInt: 1.9, hemiSky: '#c9d6f2', hemiGround: '#c9a48e', fogDen: 0, mist: 0, exposure: 1.02, bloom: .5, vignette: .24, saturation: 1.02, lamp: .5, contrast: 1.06 }

export default {
  id: 'plane', name: '三万英尺', size: [40, 40], camera: CABIN, bounds: null, tod: 'dawn', wind: [1, 0, .05], music: 'none', amb: ['plane'], noSave: true, noTravel: true, solo: true,
  spawns: { default: { x: .02, z: -.35, face: 'e' } }, points: { seat: [0, -.35, 'e'] },

  build(ctx) {
    const { eng, kit, scene } = ctx; M = { ctx, eng, ups: [], dream: false }
    ctx.height(() => 0)
    eng.on('tod', n => { if (eng.map?.id !== 'plane') return; if (n === 'dawn') eng.lights.set(MORNING) })
    eng.lights.set(MORNING)
    const root = M.cabin = new THREE.Group(); scene.add(root)
    sky(root); shell(ctx, root); seats(ctx, root)
    ctx.npc({ id: '大叔', name: '大叔', char: 'villager3', x: .26, z: -1.09, face: 1.25, talk: false, solid: false }); M.uncle = eng.npcs.get('大叔'); M.uncle.setIdle('sit'); M.uncle.yOff = SEAT - .40
    for (const [i, x, z, c, p, a] of [[0, 1.22, -1.07, 'tourist3', 1, 'sleepSit'], [1, -1.18, -.35, 'tourist1', 2, 'sleepSit'], [2, 2.42, -.35, 'villager2', 1, 'sit'], [3, -2.38, -1.07, 'tourist2', 1, 'phone'], [4, 3.62, -1.07, 'child1', undefined, 'sleepSit']]) { const n = ctx.npc({ id: 'pax' + i, char: c, opts: p ? { palette: p } : undefined, x, z, face: 'e', talk: false, solid: false }); n.setIdle(a); n.yOff = SEAT - .40; if (a === 'phone') n.setIdle('sit') }
    eng.player.yOff = SEAT - .40
    const un = eng.on?.('unmap', () => { eng.player.yOff = 0; un?.() })   // 下了飞机就踩回地上，不然后面一路都浮着七厘米
    // 笔记本电脑
    const c = new kit.Clay(2); c.box(.3, .015, .22, { c: '#8f979c', bev: .004, ro: .35 }); c.at([.15, .012, 0], [0, 0, -.28], () => { c.box(.012, .21, .3, { c: '#8f979c', bev: .004, ro: .35 }) }); c.at([.143, .02, 0], [0, 0, -.28], () => c.quad(.27, .18, { p: [-.002, .008, 0], r: [0, -1.571, 0], c: '#dfeeff', e: .9 })); M.laptop = c.build('laptop'); M.laptop.position.set(.44, .735, -.35); root.add(M.laptop)
    dreamWorld(ctx)
    // 睡着的时候电脑自己暗下去；大叔拉遮光板
    const g = globalThis.game
    if (g) cue(g, [[/你看……/, () => { M.uncle.play('point') }], [/遮光板拉下来一半/, () => { hand(g, '大叔'); tween(g, 1.1, k => { M.shade.position.y = lerp(.36, .19, k); M.beam && (M.beam.material.uniforms.k.value = lerp(.5, .2, k)) }) }]])
    M.offs = [ctx.onUpdate((dt, t) => { for (const f of M.ups) f(dt, t); eng.player.yOff = M.dream && M.stand ? 0 : SEAT - .40; const b = Math.sin(t * .7) * .012 + Math.sin(t * 1.9) * .005; if (!M.dream) root.position.y = b })]
  },
  on: { enter: { scene: 'ch0_plane', if: '!c0_plane' } },
  calls: { dream_stage: dreamStage, dream_answer: dreamAnswer, plane_wake: planeWake },
}

// ───────── 舷窗外：云海日出 ─────────
function sky(root) {
  const m = new THREE.ShaderMaterial({
    vertexShader: '#include <common>\nvarying vec2 vU; void main(){ vU=uv; vec3 transformed=position;\n#include <project_vertex>\n}',
    fragmentShader: M.ctx.env.ENV_GLSL + `uniform sampler2D tN; varying vec2 vU; void main(){ vec2 u=vU*vec2(6.,1.); float t=eTime; vec3 c=mix(vec3(1.,.62,.36),vec3(.28,.48,.86),smoothstep(.45,1.,vU.y)); c=mix(vec3(1.25,.80,.48),c,smoothstep(.0,.18,abs(vU.y-.5)));
      for(int i=0;i<3;i++){ float f=float(i); float s=.02+f*.03; float n=texture2D(tN,vec2(u.x*.12*(1.+f*.6)+t*s*.35,vU.y*.35+f*.3)).r*.65+texture2D(tN,vec2(u.x*.4+t*s,vU.y*.9+f*.5)).b*.35; float top=.50-f*.12+n*.17-.08; float a=smoothstep(top+.03,top-.03,vU.y); vec3 k=mix(vec3(.62,.55,.72),vec3(1.2,.92,.78),smoothstep(top-.16,top,vU.y+n*.08-.04)); c=mix(c,k*(1.-f*.05),a); }
      c=mix(vec3(dot(c,vec3(.33))),c,1.35); gl_FragColor=vec4(c*.72,1.); }`, uniforms: { tN: { value: M.ctx.env.noiseTex() } },
  })
  const q = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.6), m); q.position.set(0, .9, -3.0); root.add(q); M.sky = q
}
/** 机舱壳：分成五段，梦里一段段翻开 */
function shell(ctx, root) {
  const { kit } = ctx; M.panels = []
  const winShape = (w, h, r) => { const s = new THREE.Path(); s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h); return s }
  const wallM = new THREE.MeshStandardMaterial({ color: '#efeee9', roughness: .55 }), rimM = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .35 })
  for (const x of ROWS) { // 每排一块墙板，带一扇大舷窗
    const P = new THREE.Group(); P.position.set(x, 0, -1.55)
    const s = new THREE.Shape(); s.moveTo(-.6, 0); s.lineTo(.6, 0); s.lineTo(.6, 1.72); s.lineTo(-.6, 1.72); const hole = winShape(.2, .27, .15); const W = winShape(.2, .27, .15).getPoints(6).map(p => new THREE.Vector2(p.x + .12, p.y + 1.16)); s.holes.push(new THREE.Path(W))
    const w = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: false }), wallM); w.position.z = -.1; w.receiveShadow = true; P.add(w)
    const o = new THREE.Shape(winShape(.255, .325, .19).getPoints(6)); o.holes.push(new THREE.Path(hole.getPoints(6))); const rim = new THREE.Mesh(new THREE.ExtrudeGeometry(o, { depth: .035, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }), rimM); rim.position.set(.12, 1.16, 0); P.add(rim)
    const sh = new THREE.Mesh(new THREE.BoxGeometry(.4, .56, .015), rimM); sh.position.set(.12, 1.16 + (x === 0 ? .36 : [.5, .3, .56, 0, .56, .42, .22][ROWS.indexOf(x)]), -.05); const clip = new THREE.Group(); clip.add(sh); P.add(clip); if (x === 0) { M.shade = { position: { set y(v) { sh.position.y = 1.16 + v }, get y() { return sh.position.y - 1.16 } } } }
    const c = new kit.Clay(5); c.box(1.19, .34, .5, { p: [0, 1.86, .12], c: '#f6f6f2', bev: .11, ro: .4 }); c.box(1.17, .02, .04, { p: [0, 1.9, .375], c: '#c3c8ca' }); c.box(.1, .03, .02, { p: [0, 1.95, .38], c: '#9aa3a8' }); c.box(1.19, .024, .06, { p: [0, 1.84, .34], c: '#cfe4ff', e: 1.2 }); c.box(1.19, .3, .08, { p: [0, 0, .03], c: '#aab6c2', bev: .02 }); c.box(.16, .05, .05, { p: [-.2, 1.835, .22], c: '#e9ecec' }); P.add(c.build('bin')); root.add(P); M.panels.push(P)
  }
  const f = new kit.Clay(7); f.box(12, .1, 6.6, { p: [0, -.1, 1.4], c: '#4a5f80', l: 'carpet', uv: .9 }); f.box(9.4, .012, .05, { p: [0, 0, .32], c: '#ffe2a0', e: .5 }); f.box(9.4, .012, .05, { p: [0, 0, 1.02], c: '#ffe2a0', e: .5 }); M.floor = f.build('floor'); root.add(M.floor)
  // 行李架上面的弧形顶板；两头的隔帘
  const top = new kit.Clay(8); top.grid((u, v) => [(u - .5) * 12, 2.02 + Math.sin(v * 1.5) * 1.5, -1.62 + (1 - Math.cos(v * 1.5)) * .5], 2, 8, { c: '#e9e7e2', ro: .6 }); for (const s of [-1, 1]) { top.box(.08, 2.3, 1.7, { p: [s * 4.35, 0, -.75], c: '#dfe2e2', bev: .03 }); top.grid((u, v) => [s * 4.3 - s * .02 + Math.sin(u * 30) * .03, v * 2, .1 + u * .9], 24, 2, { c: '#24446f', l: 'fabric' }) } M.top = top.build('top'); root.add(M.top)
  // 每扇窗斜射进来的光柱
  const g = new THREE.BufferGeometry(), V = [], U = [], I = []; for (const x of ROWS) { if (x === ROWS[2] || x === ROWS[4]) continue; const a = V.length / 3, wx = x + .12; V.push(wx - .19, 1.42, -1.5, wx + .19, 1.42, -1.5, wx + .19, .92, -1.5, wx - .19, .92, -1.5, wx - .95, .55, 1.0, wx - .35, .55, 1.0, wx - .35, 0, .6, wx - .95, 0, .6); U.push(0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1); I.push(a, a + 1, a + 5, a, a + 5, a + 4, a + 3, a + 2, a + 6, a + 3, a + 6, a + 7, a, a + 3, a + 7, a, a + 7, a + 4, a + 1, a + 2, a + 6, a + 1, a + 6, a + 5) }
  g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I)
  M.beam = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: .5 } }, vertexShader: '#include <common>\nvarying float vA; void main(){ vA=uv.x; vec3 transformed=position;\n#include <project_vertex>\n}', fragmentShader: 'uniform float k; varying float vA; void main(){ gl_FragColor=vec4(vec3(1.,.66,.36)*k*.34*(1.-vA)*(1.-vA),1.); }' })); M.beam.renderOrder = 40; root.add(M.beam)
}
function seats(ctx, root) {
  const { kit } = ctx, L = [], low = []
  const seat = (blue, front) => { const c = new kit.Clay(3), col = blue ? '#2f5f8f' : '#35689a'; c.box(.46, .13, .48, { p: [.02, SEAT - .13, 0], c: col, l: 'fabric', bev: .05 }); if (!front) { c.at([-.2, SEAT - .02, 0], [0, 0, .16], () => { c.box(.12, .72, .46, { c: col, l: 'fabric', bev: .05 }); c.box(.06, .24, .36, { p: [.055, .46, 0], c: '#f3ecdc', l: 'fabric', bev: .025 }); c.box(.03, .2, .36, { p: [-.07, .1, 0], c: '#c9ced1', bev: .01 }) }) } else c.box(.12, .34, .46, { p: [-.24, SEAT - .02, 0], c: col, l: 'fabric', bev: .05 }); for (const s of [-1, 1]) { c.box(.36, .045, .05, { p: [.02, .64, s * .26], c: '#c9ced1', bev: .018 }); c.box(.05, .34, .03, { p: [0, 0, s * .2], c: '#8b9499' }) } return c.build('seat') }
  for (const x of ROWS) for (const z of [-1.07, -.35]) { if (x === 1.2 && z === -.35) { L.push(kit.place(seat(0), x, z)); const t = new kit.Clay(4); t.box(.3, .02, .44, { p: [-.76, .715, 0], c: '#d9dddf', bev: .008, ro: .4 }); L.push(kit.place(t.build('tray'), x, z)); continue } L.push(kit.place(seat(x > 1), x, z)) }
  for (const x of ROWS) if (x % 2.4 !== 0 || x === 0) for (const z of [1.55]) low.push(kit.place(seat(1, true), x, z))
  const m = kit.mergeStatic([...L, ...low], { chunk: 60 }); root.add(m); M.seats = m; ctx.eng._scan(m)
}

// ───────── 梦 ─────────
const WORDS = ['在吗', '在吗', '在吗', '急', '在？', '在吗', '尽快', '在吗']
function sheetTex() { return canvasTex(1024, 512, (x, W, H) => { for (let i = 0; i < 8; i++) { const a = (i % 4) * 256, b = (i >> 2) * 256; x.fillStyle = ['#f8f1df', '#f3e9d0', '#fbf6ea', '#efe3c6'][i % 4]; x.fillRect(a, b, 256, 256); x.strokeStyle = '#1c1a1a'; x.lineWidth = 7; x.strokeRect(a + 14, b + 14, 228, 228); x.fillStyle = i === 3 || i === 6 ? '#c8402f' : '#1c1a1a'; x.textAlign = 'center'; x.textBaseline = 'middle'; const s = WORDS[i]; x.font = font(s.length > 1 ? 104 : 150, 1); x.fillText(s, a + 128, b + 132); x.fillStyle = 'rgba(28,26,26,.35)'; for (let k = 0; k < 4; k++) x.fillRect(a + 34, b + 204 + k * 6, 80 + (k * 53 % 90), 2) } }) }
/** 天上往下掉的纸。mode: fall 飘落 | stop 停在半空、转过来看他 | gather 卷成一团 */
function makeSheets(n) {
  const g = new THREE.PlaneGeometry(1, 1, 3, 3), im = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ map: sheetTex(), side: THREE.DoubleSide, roughness: .9 }), n)
  const uvo = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2); for (let i = 0; i < n; i++) uvo.setXY(i, (i * 5 % 4) / 4, (i * 3 % 2) / 2); g.setAttribute('uvo', uvo)
  im.material.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 uvo;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv=uv*vec2(.25,.5)+uvo;').replace('#include <begin_vertex>', 'vec3 transformed=position; transformed.z+=sin(position.x*3.+eTime*3.+uvo.x*20.)*.09;') }
  im.castShadow = true; im.receiveShadow = false /* 薄纸片接自己的影子会一闪一闪 */; im.frustumCulled = false; const R = Math.random, L = Array.from({ length: n }, (_, i) => ({ x: (R() - .5) * 34, y: R() * 17, z: -16 + R() * 21, s: .5 + R() * .55, v: .8 + R() * .9, a: R() * 6.3, b: R() * 6.3, w: .6 + R() * 1.6, q: new THREE.Quaternion(), land: 0 }))
  const m = new THREE.Matrix4(), p = new THREE.Vector3(), sc = new THREE.Vector3(), E = new THREE.Euler(), q2 = new THREE.Quaternion(), look = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0); im.userData = { mode: 'fall', k: 0 }
  const face = new THREE.Vector3(); im.tick = (dt, t) => { const U = im.userData; U.k += dt; for (let i = 0; i < n; i++) { const o = L[i]
    if (U.mode === 'fall') { if (o.land > 0) { if ((o.land -= dt) <= 0) { o.y = 14 + R() * 4; o.x = (R() - .5) * 34; o.z = -16 + R() * 21; o.land = 0; o.g = 0 } } else { o.y -= o.v * dt; o.x += Math.sin(t * o.w + o.a) * .9 * dt; o.z += Math.cos(t * o.w * .8 + o.b) * .5 * dt; E.set(o.a + t * o.w, o.b + t * .5, Math.sin(t * o.w + o.b) * .8); o.q.setFromEuler(E); const fl = ss(1.5, .13, o.y); if (fl > 0) { E.set(-Math.PI / 2, 0, o.b); o.q.slerp(q2.setFromEuler(E), fl) } /* 快落地时慢慢放平 */ if (o.y < .13) { o.y = .115 + i % 9 * .004; /* 纸会起伏 ±.09，贴着地就会一块块钻进地里 */ o.land = 5 + R() * 9 } } }
    else if (U.mode === 'stop') { face.set(M.eng.player.x, 1.2, M.eng.player.z); p.set(o.x, o.y, o.z); look.lookAt(face, p, up); q2.setFromRotationMatrix(look); o.q.slerp(q2, 1 - Math.exp(-dt * 7)); if (o.land > 0) { o.y = Math.min(1 + (i % 7) * .5, o.y + dt * 6) } }
    else { const T = U.to, k = ss(0, 1.5, U.k - (i % 40) * .012), a = i * 2.4 + U.k * (5 + i % 5), r = lerp(Math.hypot(o.x - T.x, o.z - T.z), .35 + (i % 17) * .12, k); const h = (i % 60) / 60 * 4.6; o.x = lerp(o.x, T.x + Math.cos(a) * r, k * .16); o.z = lerp(o.z, T.z + Math.sin(a) * r * .6, k * .16); o.y = lerp(o.y, h, k * .12); E.set(a, a * 1.3, a); o.q.setFromEuler(E) }
    p.set(o.x, o.y, o.z); o.g = Math.min(1, (o.g ?? 1) + dt * 2); sc.setScalar(Math.max(.001, o.s * o.g * (U.mode === 'fall' && o.land > 0 ? Math.min(1, o.land * 2) : 1)) * (U.mode === 'gather' ? 1 - ss(1.7, 2.3, U.k) * .75 : 1)); im.setMatrixAt(i, m.compose(p, o.q, sc)) } im.instanceMatrix.needsUpdate = true }
  return im
}
function dreamWorld(ctx) {
  const { kit, env, eng, scene } = ctx, P = kit.place, D = M.world = new THREE.Group(); D.visible = false; scene.add(D)
  D.add(env.makeGround({ size: [60, 60], layers: ['paper'], splat: () => ({ paper: 1 }), apron: 260, height: () => 0, seg: 2.5, tint: { paper: '#f0e4c8' } })); const sk = env.makeSky({ cirrus: 0 }); D.add(sk)
  D.add(env.makeMountains({ near: -170, far: -620, height: [16, 92], snow: 0, seed: 4, belt: true, layers: 4 }))
  const L = [], B = (t, x, z, s, side, badge, y = 0) => L.push(P(kit.giantBubble({ text: t, side, badge }), x, z, (x > 0 ? -.2 : .2), y, s))
  B('在吗', -7.4, -5.4, 1.5, 'l', ''); B('在吗', 7.2, -7.2, 1.9, 'r', '99+'); B('急', -11.5, -12, 2.3, 'l', ''); B('收到', 10.8, -3.4, 1.1, 'r', ''); B('尽快', 3.4, -15, 2.6, 'r', ''); B('在？', -4.6, -17.5, 3, 'l', '')
  L.push(P(kit.giantPhone({ h: 6.4, text: '99+' }), -1.2, -11.8, .08), P(kit.giantClock({ r: 2.2 }), 12.4, -11, -.25), P(kit.woodcutWave({ len: 15, h: 1.3 }), -9.6, 3.2, .12), P(kit.woodcutWave({ len: 15, h: 1.1, seed: 4 }), 10.4, 3.9, -.12), P(kit.paperWall({ text: '第七页', len: 4 }), -11.6, -2, .4))
  for (let i = 0; i < 9; i++) L.push(P(kit.paperCloud({ seed: i, w: 3 + i % 3 }), -16 + i * 4.1, -14 - (i % 3) * 3, 0, 5.4 + (i % 4) * 1.4)); for (let i = 0; i < 7; i++) L.push(P(kit.paperCrane({ seed: i, s: 1.2 + i % 3 * .5 }), -10 + i * 3.3, -6 - (i % 2) * 5, i, 3.6 + (i % 3) * 1.1))
  const g = kit.mergeStatic(L, { chunk: 60 }); g.userData.colliders = []; g.userData.lights = []; D.add(g); eng._scan(D); for (const m of [sk]) m.visible = true
  M.sheets = makeSheets(eng.Q.fx < .6 ? 110 : 190); D.add(M.sheets); M.ups.push((dt, t) => { if (D.visible) M.sheets.tick(dt, t) })
}
/** 黑场里开始：先还是机舱，可是颜色成了纸；然后墙一片片往外倒，露出无边的纸世界 */
async function dreamStage(g) {
  const { eng } = M, f = g.opts.fast; M.dream = true; M.cabin.position.y = 0; for (const n of eng.npcs.values()) { n.visible = false; n.obj.visible = false }
  M.top.visible = M.beam.visible = M.sky.visible = M.laptop.visible = false; M.world.visible = true; eng.player.unhold(); eng.player.play('sit', { loop: true }); eng.setWind(1, .2, .5, 1)
  eng.cam.config(CABIN); eng.cam.snap(); if (f) { eng.cam.config(DREAM); M.panels.forEach(p => { p.visible = false }); return }
  await g.wait(.3); g.ui.fade('in', 1); await g.wait(1.5)
  // 机舱板：从他身边往两头，一块块翻倒、折走
  eng.cam.config(DREAM); eng.cam.base.dist = CABIN.dist; eng.cam.snap(); eng.cam.base = { ...eng.cam.base, dist: CABIN.dist }
  eng.cam.focus({ x: 0, y: 0, z: -.6 }, { dist: 18.5, pitch: 31, horizon: .28, time: 4.6 }); g.audio.sfx('paper_tear')
  const order = [3, 2, 4, 1, 5, 0, 6]; order.forEach((i, n) => { const p = M.panels[i], t0 = .15 + n * .26; tween(g, t0 + 1.15, (_, t) => { const s = t * (t0 + 1.15) - t0, k = clamp(s / 1.15), e = k * k; p.rotation.x = -e * 1.62; p.position.y = Math.sin(k * Math.PI) * .7; p.position.z = -1.55 - e * 1.4; p.scale.y = 1 - ss(.75, 1, k) * .97 ; if (k >= 1) p.visible = false }).then(() => eng.fx.burst('paper', { x: p.position.x, y: .2, z: -3.6 }, { n: 7, scale: 1.4 })); setTimeout(() => g.audio.sfx('page', { vol: .6, rate: .8 + n * .05 }), t0 * 1000) })
  await g.wait(4.2)
}
/** 「在。」——所有的纸一起停住，转过来看他，然后卷成一个大家伙 */
async function dreamAnswer(g) {
  const { eng } = M, U = M.sheets.userData; if (g.opts.fast) return; U.mode = 'stop'; U.k = 0; g.audio.sfx('silence'); eng.setWind(1, 0, 0, .2); await g.wait(1.5)
  U.mode = 'gather'; U.k = 0; U.to = { x: 3.6, z: -4.6 }; g.audio.sfx('gust'); eng.player.lookAt(U.to); eng.cam.focus({ x: 1.7, y: .3, z: -2.6 }, { dist: 14, pitch: 28, horizon: .27, time: 1.8 })
  let art = null; try { const { paper } = await import('../art/index.js'), c = paper('weidu', 'idle'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const h = 5.2, w = h * c.width / c.height; art = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), new THREE.MeshStandardMaterial({ map: t, alphaTest: .5, side: THREE.DoubleSide, roughness: .9 })); art.castShadow = true; art.position.set(3.6, -.1, -4.6); art.scale.set(1, .001, 1); M.world.add(art) } catch (e) { console.warn('[plane] 纸怪没画出来', e.message) }
  await g.wait(1.3); if (art) tween(g, .9, k => { const e = 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2; art.scale.set(1 + (1 - k) * .3, Math.max(.001, e), 1); art.rotation.y = (1 - k) * 1.2 - .12 }, k => k)
  await g.wait(.75); M.sheets.visible = false; eng.fx.burst('paper', { x: 3.6, y: 2.2, z: -4.2 }, { n: 60, spread: 1.8, speed: 2.2, scale: 1.6 }); eng.cam.shake(3)
}
/** 醒了：落地前的客舱，旁边的座位空了，小桌板上一包瓜子 */
async function planeWake(g) {
  const { eng, ctx } = M, { kit } = ctx; M.dream = false; M.world.visible = false; M.top.visible = M.beam.visible = M.sky.visible = true; M.laptop.visible = false; M.panels.forEach(p => { p.visible = true; p.rotation.x = 0; p.scale.y = 1; p.position.y = 0; p.position.z = -1.55 })
  for (const [id, n] of eng.npcs) { const v = id !== '大叔' && id !== 'pax0'; n.visible = v; n.obj.visible = v } M.shade.position.y = .54; M.beam.material.uniforms.k.value = .8
  const c = new kit.Clay(5), R = c.rng; c.box(.2, .012, .2, { r: [0, .4, 0], c: '#fbfaf4', l: 'fabric' }); c.blob(.075, .05, .07, { p: [0, .035, 0], c: '#fbfaf4', l: 'fabric', noise: .5, seg: 9 }); for (let i = 0; i < 12; i++) c.blob(.011, .006, .02, { p: [R.range(-.1, .1), .018, R.range(.06, .14)], r: [0, R() * 6, 0], c: i % 3 ? '#2b2622' : '#e9e2d2', seg: 5 }); const t = new kit.Clay(4); t.box(.3, .02, .44, { p: [0, -.02, 0], c: '#d9dddf', bev: .008, ro: .4 }); const o = c.build('guazi'), tr = t.build('tray2'); o.position.set(.44, .737, -1.0); tr.position.set(.44, .737, -1.07); M.cabin.add(o, tr)
  eng.cam.config({ ...CABIN, dist: 6.6, pitch: 30 }); eng.cam.snap(); eng.lights.set({ ...MORNING, light: [215, 48], lightCol: '#fff0d6', lightInt: 3.4, hemiInt: 1.9, warmth: 0, exposure: 1.1 }); eng.player.unhold(); eng.player.play('sit', { loop: true }); eng.player.char?.face?.('surprised')
}
