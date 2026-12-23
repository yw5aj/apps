// 深圳：窗外的夜景（三层视差）、深南大道路口、深圳湾栈道、大楼门口。给 office.js 用。
import * as THREE from 'three'
import * as env from '../engine/env.js'
import { canvasTex, font, lerp, clamp, ss } from './_coast.js'

const rng = s => env.rngOf(s)
// ───────── 窗外 ─────────
/** 海湾：天、对岸的山、跨海大桥、暗海。hz=海平线在图里的高度比例（从上往下） */
function paintBay(day) {
  return (x, W, H) => {
    const R = rng(77), h0 = H * .40; let g = x.createLinearGradient(0, 0, 0, h0); (day ? [['#5fa4dc', 0], ['#bfe0f0', 1]] : [['#0a1230', 0], ['#26305c', .65], ['#7a5c70', 1]]).forEach(([c, k]) => g.addColorStop(k, c)); x.fillStyle = g; x.fillRect(0, 0, W, h0 + 2)
    for (let i = 0; i < 46; i++) { x.fillStyle = day ? `rgba(255,255,255,${.10 + R() * .2})` : `rgba(160,140,175,${.04 + R() * .06})`; x.beginPath(); x.ellipse(R() * W, h0 * (.2 + R() * .6), 60 + R() * 120, 4 + R() * 9, 0, 0, 7); x.fill() }
    for (let k = 0; k < 2; k++) { x.fillStyle = day ? ['#8fb0c4', '#6f95a8'][k] : ['#1d2446', '#121936'][k]; x.beginPath(); x.moveTo(0, h0 + 2); for (let i = 0; i <= 80; i++) x.lineTo(i / 80 * W, h0 - 4 - (30 - k * 12) * (.35 + .65 * env.fbm2(i * .16 + k * 9, 2, 5, 3))); x.lineTo(W, h0 + 2); x.fill() }
    if (!day) for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(255,${200 + R() * 40 | 0},150,${.3 + R() * .6})`; x.fillRect(R() * W, h0 - 1 - R() * R() * 9, 2, 1.8) }
    g = x.createLinearGradient(0, h0, 0, H); (day ? [['#9cc8d6', 0], ['#3f8aa6', .3], ['#2f7590', 1]] : [['#38406c', 0], ['#141d40', .22], ['#090f24', 1]]).forEach(([c, k]) => g.addColorStop(k, c)); x.fillStyle = g; x.fillRect(0, h0, W, H - h0)
    for (let i = 0; i < 700; i++) { const y = h0 + 4 + R() * R() * H * .4; x.fillStyle = day ? `rgba(255,255,255,${.05 + R() * .12})` : `rgba(${R() > .5 ? '255,205,140' : '140,170,225'},${.05 + R() * .16})`; x.fillRect(R() * W, y, 6 + R() * 26, 1.3) }
    const by = q => h0 + 46 - 40 * Math.sin(q / W * 2.7 + .2); x.lineWidth = 4; x.strokeStyle = day ? '#e9eef0' : '#9298b8'; x.beginPath(); for (let q = 0; q <= W; q += 8) x.lineTo(q, by(q)); x.stroke(); for (let q = 0; q < W; q += 26) { x.fillStyle = day ? '#cfd8dc' : '#3b4364'; x.fillRect(q, by(q), 3, 16) }
    for (const q of [W * .40, W * .47]) { const y = by(q); x.strokeStyle = day ? '#f5f7f7' : '#d3d6ec'; x.lineWidth = 5; x.beginPath(); x.moveTo(q, y + 5); x.lineTo(q + 6, y - 74); x.stroke(); x.lineWidth = 1; for (let k = 1; k < 11; k++) for (const s of [-1, 1]) { x.beginPath(); x.moveTo(q + 6, y - 74 + k * 3); x.lineTo(q + s * k * 10, by(q + s * k * 10)); x.stroke() } if (!day) { x.fillStyle = '#ff5a48'; x.fillRect(q + 3, y - 80, 6, 6) } }
    if (!day) for (let q = 4; q < W; q += 11) { x.fillStyle = '#ffe2a2'; x.fillRect(q, by(q) - 5, 4, 4); x.fillStyle = 'rgba(255,214,130,.22)'; x.fillRect(q, by(q) + 12, 4, 26) }
  }
}
/** 一排楼。near=1 近景：楼大窗大 */
function paintTowers(day, near, seed) {
  return (x, W, H) => {
    const R = rng(seed); x.clearRect(0, 0, W, H); const n = near ? 9 : 34
    for (let i = 0; i < n; i++) {
      const w = near ? 130 + R() * 120 : 46 + R() * 62, cx = near ? [60, 250, 430, 1010, 1210, 1400, 1640, 1830, 2010][i] : (i + .5 + (R() - .5) * .5) / n * W, gap = near ? 1 : clamp(Math.abs(cx - W * .43) / (W * .13)), h = H * (near ? .34 + R() * .46 : (.30 + R() * .40) * lerp(.55, 1, gap)), y = H - h, X = cx - w / 2
      const g = x.createLinearGradient(X, 0, X + w, 0); (day ? [['#7f9fb4', 0], ['#b9d2de', .6], ['#5f8096', 1]] : near ? [['#0b1124', 0], ['#1b2747', .7], ['#090d1c', 1]] : [['#182242', 0], ['#2b3b68', .7], ['#0e1529', 1]]).forEach(([c, k]) => g.addColorStop(k, c)); x.fillStyle = g
      const top = R() * 4 | 0; x.beginPath(); x.moveTo(X, H); x.lineTo(X, y + (top === 1 ? 26 : 0)); top === 2 ? x.quadraticCurveTo(cx, y - 26, X + w, y) : top === 3 ? (x.lineTo(X + w * .3, y - 18), x.lineTo(X + w * .7, y - 18), x.lineTo(X + w, y)) : x.lineTo(X + w, y); x.lineTo(X + w, H); x.fill()
      const sx = near ? 15 : 7, sy = near ? 19 : 8, lit = .16 + R() * .34, warm = R(); for (let b = y + 20; b < H - 3; b += sy) { const row = R(); if (!day && row < .07) { x.fillStyle = 'rgba(190,222,255,.85)'; x.fillRect(X + 5, b, w - 10, sy * .5); continue } for (let a = X + 5; a < X + w - 6; a += sx) if (day ? R() < .7 : R() < lit) { x.globalAlpha = day ? .3 + R() * .4 : .4 + R() * .6; x.fillStyle = day ? '#dff0f7' : R() < .3 + warm * .5 ? '#ffd48c' : '#cfe6ff'; x.fillRect(a, b, sx * .66, sy * .52) } x.globalAlpha = 1 }
      if (!day && R() > .5) { x.fillStyle = ['#46d4ea', '#ff6fa0', '#8f8bff', '#ffb84a'][R() * 4 | 0]; x.fillRect(X + w - 7, y + 14, 3, h * .8) } if (!day) { x.fillStyle = '#ff4433'; x.fillRect(cx - 2, y - (top > 1 ? 26 : 6), 5, 5) }
    }
  }
}
/** 落地窗：x0..x1，放在 z。返回 {day(k)} 0=夜 1=昼 */
export function bayWindow(ctx, add, { x0, x1, z, h = 3.5 }) {
  const { kit } = ctx, W = x1 - x0, cx = (x0 + x1) / 2, L = []
  const layer = (paint, w, hh, y, dz, tw, cars) => {
    const m = new THREE.ShaderMaterial({ transparent: true, uniforms: { a: { value: canvasTex(2048, 512, paint(false)) }, b: { value: null }, d: { value: 0 }, tN: { value: env.noiseTex() }, uC: { value: cars || 0 } }, vertexShader: '#include <common>\nvarying vec2 vU; void main(){ vU=uv; vec3 transformed=position;\n#include <project_vertex>\n}',
      fragmentShader: env.ENV_GLSL + `uniform sampler2D a,b,tN; uniform float d,uC; varying vec2 vU; void main(){ vec4 c=texture2D(a,vU); if(d>.01) c=mix(c,texture2D(b,vU),d); if(c.a<.5) discard; float l=max(c.r,max(c.g,c.b)); vec2 cell=floor(vU*vec2(290.,64.)); float r=fract(sin(dot(cell,vec2(12.98,78.2)))*43758.5); float tw=1.; if(r>.93) tw=.35+.65*smoothstep(-.2,.3,sin(eTime*(.15+r*.5)+r*90.)); float red=step(.8,c.r)*step(c.g,.4); tw*=mix(1.,.25+.75*smoothstep(-.3,.6,sin(eTime*1.9+cell.x)),red); if(d>.01) tw=1.; vec3 o=pow(c.rgb,vec3(1.35))*mix(${tw}*tw,1.1,d);
        if(uC>.5&&d<.5){ float v=(vU.y-.02)/.22; if(v>0.&&v<1.){ float xx=vU.x-(.335+.10*v*v); float wd=mix(.028,.004,v); float s=xx/wd; if(abs(s)<1.){ float ln=fract(s*2.5); float mv=s<0.?1.:-1.; float p=pow(v,.45)*9.+eTime*.22*mv+floor(s*2.5)*.37; float k=smoothstep(.72,.95,fract(p*2.3))*smoothstep(.5,.2,abs(ln-.5)); o+=mix(vec3(2.2,.35,.2),vec3(2.2,1.9,1.3),step(0.,s))*k+vec3(.05,.045,.05); } } }
        gl_FragColor=vec4(o,1.); }` })
    const q = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), m); q.position.set(cx, y, z - dz); q.userData.noReflect = true; add(q, q.position.x, q.position.z, 0, 1, { y }); L.push([m, paint]); return q
  }
  layer(paintBay, W * 1.75, W * 1.75 / 4.6, .15, 4.6, '1.9'); layer(d => paintTowers(d, 0, 12), W * 1.5, W * 1.5 / 4.6, -.35, 2.9, '1.9', 1); layer(d => paintTowers(d, 1, 5), W * 1.28, W * 1.28 / 5.6, -1.0, 1.3, '1.7')
  const c = new kit.Clay(4), n = Math.round(W / 1.75), F = '#2c343c'; for (let i = 0; i <= n; i++) c.box(.075, h, .14, { p: [(i / n - .5) * W, 0, 0], c: F, ro: .4, bev: .012 }); for (const y of [0, .92, h - .12]) c.box(W, y === .92 ? .04 : .12, .14, { p: [0, y, 0], c: F, ro: .4, bev: .012 }); c.box(W, .1, .5, { p: [0, 0, .25], c: '#6d7780', bev: .02 }); c.quad(W, h, { p: [0, 0, -.02], c: '#8fc0ea', a: .06, m: 'glass', ro: .05 }); add(c.build('mullion'), cx, z)
  ctx.collider(cx, z + .1, W, .9)
  return { day(k) { for (const [m, p] of L) { if (k > 0 && !m.uniforms.b.value) m.uniforms.b.value = canvasTex(2048, 512, p(true)); m.uniforms.d.value = k } } }
}

// ───────── 深南大道，等灯 ─────────
function towers3D(day) {
  const g = new THREE.Group(), R = rng(31), tex = [0, 1, 2].map(k => canvasTex(256, 256, (x, W, H) => { x.fillStyle = ['#8fb3c9', '#c9d3d6', '#6f95ad'][k]; x.fillRect(0, 0, W, H); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.fillStyle = k === 1 ? ['#5f8398', '#7fa3b6', '#4f7488'][(i * 3 + j * 5) % 3] : ['#a9cfe0', '#9cc6da', '#b6d8e6', '#8fbbd0'][(i * 7 + j * 3 + (i * j) % 3) % 4]; x.fillRect(i * 32 + (k === 2 ? 0 : 4), j * 32 + 5, k === 2 ? 32 : 24, 23) } }))
  tex.forEach(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping })
  const geos = [[], [], []], put = (k, x, z, w, h, d) => { const b = new THREE.BoxGeometry(w, h, d).toNonIndexed(), u = b.attributes.uv, n = b.attributes.normal; for (let i = 0; i < u.count; i++) { const s = Math.abs(n.getX(i)) > .5 ? d : w; Math.abs(n.getY(i)) > .5 ? u.setXY(i, .01, .01) : u.setXY(i, u.getX(i) * Math.round(s / 5), u.getY(i) * Math.round(h / 6)) } b.translate(x, h / 2, z); geos[k].push(b) }
  for (let i = 0; i < 26; i++) { const x = -98 + i * 7.8 + R() * 3, near = i % 3 === 0; put(i % 3, x, near ? -34 - R() * 8 : -60 - R() * 40, 6 + R() * 6, near ? 12 + R() * 14 : 26 + R() * 34, 8) } put(0, -22, -78, 9, 78, 9); put(2, 26, -66, 8, 52, 8); put(2, 36, -68, 8, 60, 8)
  geos.forEach((L, k) => { const n = L.reduce((s, b) => s + b.attributes.position.count, 0), o = new THREE.BufferGeometry(); for (const [a, s] of [['position', 3], ['normal', 3], ['uv', 2]]) { const A = new Float32Array(n * s); let p = 0; for (const b of L) { A.set(b.attributes[a].array, p); p += b.attributes[a].array.length } o.setAttribute(a, new THREE.BufferAttribute(A, s)) } const m = new THREE.Mesh(o, new THREE.MeshStandardMaterial({ map: tex[k], roughness: .25 })); m.receiveShadow = true; m.frustumCulled = false; g.add(m) })
  return g
}
export function sedan(kit, color, bus) {
  const c = new kit.Clay(6), G = '#26343e'; if (bus) { c.box(2.3, 2.3, 8.4, { p: [0, .35, 0], c: color, bev: .2, ro: .35 }); c.box(2.34, .85, 7.8, { p: [0, 1.45, 0], c: G, bev: .06, ro: .15 }); c.box(2.36, .22, 8, { p: [0, .8, 0], c: '#f3ecdc', bev: .02 }) } else { c.box(1.76, .56, 3.9, { p: [0, .3, 0], c: color, bev: .22, ro: .25, tz: .96 }); c.box(1.6, .62, 2.5, { p: [0, .78, -.3], c: color, bev: .22, tx: .82, tz: .72, ro: .25 }); c.box(1.36, .4, 2.54, { p: [0, .86, -.3], c: G, bev: .08, tx: .84, tz: .74, ro: .12 }); c.box(1.64, .38, 1.9, { p: [0, .87, -.3], c: G, bev: .08, tx: .85, tz: .8, ro: .12 }) }
  const L = bus ? 2.7 : 1.25; for (const s of [-1, 1]) for (const z of [-L, L]) c.cyl(.33, .33, .22, 14, { p: [s * (bus ? 1.1 : .82) + .11, .33, z], r: [0, 0, 1.571], c: '#23262a' }); return c.build('car')
}
/** 路口。返回控制器：go() 绿灯；n 倒计时数字 */
export function crossroad(ctx, add, group, npc) {
  const { kit, eng } = ctx, P = kit.place, X = { n: 78, green: false }
  const g = env.makeGround({ size: [60, 46], center: [0, -6], layers: ['concrete', 'bluestone', 'grass'], splat: (x, z) => z > 1.1 || (z < -12.6 && z > -17) ? { bluestone: 1 } : z < -17 ? { grass: 1 } : Math.abs(z + 5.75) < .62 && Math.abs(x) > 3.6 ? { grass: 1 } : { concrete: 1 }, outer: 'concrete', apron: 120, height: () => 0, seg: 2, tint: { concrete: '#8d9196', bluestone: '#fff6e8' } }); add(g, 0, 0, 0, 1, { y: 0 }); add(env.makeSky({ cirrus: 1 }), 0, 0); add(env.makeClouds({ count: 6, y: [90, 150] }), 0, 0, 0, 1, { y: 0 }); add(towers3D(), 0, 0, 0, 1, { y: 0 })
  // 斑马线、停止线、车道线
  const l = new kit.Clay(2), W = '#f4f2ea'; for (let i = 0; i < 7; i++) for (let k = 0; k < 14; k++) l.box(.52, .02, .84, { p: [-3 + i, .006, .06 - k * .84 - .42], c: W, bev: 0, skip: 'bk' }); /* 切短：长条跟不上地面的弯 */ for (const z of [-3.4, -8.2, .55, -12.1]) for (let i = 0; i < 16; i++) { const x = -30 + i * 4; if (Math.abs(x) > 4.4) l.box(z === .55 || z === -12.1 ? 4 : 1.8, .012, .12, { p: [x, .004, z], c: W, bev: 0 }) } l.box(60, .16, .3, { p: [0, 0, 1.05], c: '#c9c6bd', bev: .03 }); l.box(60, .16, .3, { p: [0, 0, -12.7], c: '#c9c6bd', bev: .03 }); add(l.build('lines'), 0, 0, 0, 1, { y: 0 })
  const S = []; for (let i = 0; i < 12; i++) { const x = -26 + i * 4.6; if (Math.abs(x) > 4.5) S.push(P(kit.bush({ flower: '#e2487a', s: .8, seed: i }), x, -5.75)); S.push(P(kit.tree({ h: 5.6, seed: i, c1: '#3f6f34', c2: '#8fb84e' }), x + 1, -15.2)) } for (const x of [-10.5, 9.8]) S.push(P(kit.tree({ h: 5.2, seed: x | 0, c1: '#3f6f34', c2: '#8fb84e' }), x, 3.4)); S.push(P(kit.bins({ n: 2 }), 7.4, 2.4), P(kit.streetLamp({ style: 'modern', h: 5 }), -7.2, 1.9), P(kit.streetLamp({ style: 'modern', h: 5 }), 13, 1.9), P(kit.ebike({ color: '#7fc0a4' }), 8.8, 3.4, 1.4), P(kit.ebike({ color: '#e0a83a' }), 9.6, 3.5, 1.5), P(kit.bicycle({ seed: 3 }), 10.6, 3.5, 1.5))
  const m = kit.mergeStatic(S, { chunk: 80 }); m.userData.colliders = []; m.userData.lights = []; add(m, 0, 0, 0, 1, { y: 0 })
  // 路牌
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.1, .8), new THREE.MeshStandardMaterial({ map: canvasTex(620, 160, (x, w, h) => { x.fillStyle = '#1d5f9e'; x.fillRect(0, 0, w, h); x.strokeStyle = '#fff'; x.lineWidth = 7; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = font(74, 1); x.fillText('深南大道', w / 2, 84); x.font = font(32); x.fillText('SHENNAN BLVD　科苑路口', w / 2, 132) }), roughness: .5 })); add(sg, -5.6, -.05, 0, 1, { y: 3.4 })
  const p = new kit.Clay(3); p.cyl(.07, .06, 4, 8, { p: [-5.6, 0, -.12], c: '#aab2b6' }); p.cyl(.09, .07, 3.5, 8, { p: [4.9, 0, .5], c: '#4a5358' }); p.box(1.15, 1.5, .3, { p: [4.9, 2.5, .5], c: '#22282b', bev: .06 }); add(p.build('poles'), 0, 0, 0, 1, { y: 0 })
  // 红绿灯：上面的小人，下面的数字
  const cv = document.createElement('canvas'); cv.width = 230; cv.height = 300; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const face = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 1.36), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); add(face, 4.9, .662, 0, 1, { y: 3.26 })
  const draw = () => { const x = cv.getContext('2d'), c = X.green ? '#3df08a' : '#ff4a35'; x.fillStyle = '#0c0f10'; x.fillRect(0, 0, 230, 300); x.shadowColor = c; x.shadowBlur = 18; x.fillStyle = c; x.beginPath(); x.arc(115, 40, 17, 0, 7); x.fill(); x.lineWidth = 17; x.lineCap = 'round'; x.strokeStyle = c; const L = X.green ? [[115, 66, 112, 104], [112, 104, 88, 138], [112, 104, 138, 136], [113, 74, 86, 98], [113, 74, 140, 94]] : [[115, 66, 115, 104], [106, 104, 104, 140], [124, 104, 126, 140], [98, 72, 96, 104], [132, 72, 134, 104]]; for (const [a, b, d, e] of L) { x.beginPath(); x.moveTo(a, b); x.lineTo(d, e); x.stroke() } x.font = '700 136px ui-monospace,Menlo,monospace'; x.textAlign = 'center'; x.fillText(String(Math.max(0, Math.ceil(X.n))), 115, 276); tx.needsUpdate = true }
  draw(); let last = 78
  // 骑手一排
  const riders = [['rider', 0], ['rider2', 1], ['rider', 3], ['rider2', 2], ['rider2', 0], ['rider', 1], ['rider', 2]].map(([id, palette], i) => {
    const x = [-5.4, -4.1, -2.9, 1.1, 2.3, 3.5, 6.1][i], z = -.15 + (i * 37 % 5) * .12, b = kit.ebike({ delivery: true, seed: i }); add(b, x, z, Math.PI, 1, { y: 0 }); const a = npc({ id: 'rider' + i, char: id, opts: { palette }, x, z: z + .3, face: 'n' }); a.setIdle('ride'); a.yOff = .2; a.blob = 0; return { a, b, x, z, v: 0, d: .1 + (i * 53 % 7) * .09 } })
  // 横向车流
  const cars = [['#e9ecec', 0], ['#2f4f6a', 0], ['#4fae9a', 1], ['#c8483a', 0], ['#d9c9a0', 0], ['#3a3f45', 0]].map(([c, bus], i) => { const o = sedan(kit, c, bus), dir = i % 2 ? -1 : 1; add(o, 0, 0, dir > 0 ? 1.571 : -1.571, 1, { y: 0 }); return { o, dir, lane: dir > 0 ? (i % 4 === 0 ? -1.6 : -4.2) : (i % 4 === 1 ? -7.4 : -10.2), x: -32 + i * 12, v: 9 + i % 3 } })
  X.tick = dt => {
    if (!X.green && X.run) { X.n = Math.max(X.floor ?? 4, X.n - dt * (X.rate || 1)) } if (X.green) X.n = Math.max(0, X.n - dt); if (Math.ceil(X.n) !== last) { last = Math.ceil(X.n); draw() }
    for (const c of cars) { const stop = X.green || X.n < 2; let v = c.v; if (stop) { const line = c.dir > 0 ? -7.5 : 7.5, d = (line - c.x) * c.dir; if (d > 0) { const block = cars.filter(q => q !== c && q.lane === c.lane && (q.x - c.x) * c.dir > 0 && (line - q.x) * q.dir > -.1).length; v = Math.min(c.v, Math.max(0, (d - block * 6.5) * 1.5)) } } c.x += c.dir * v * dt; if (c.x * c.dir > 38) c.x = -38 * c.dir; c.o.position.set(c.x, 0, c.lane) }
    if (X.green) for (const r of riders) { if ((r.d -= dt) > 0) continue; r.v = Math.min(6.4, r.v + dt * 4.6); r.z -= r.v * dt; r.b.userData.roll?.(r.v * dt); r.b.position.z = r.z; r.a.z = r.z + .3; if (r.z < -46) { r.b.visible = false; r.a.visible = false } }
  }
  X.go = () => { X.green = true; X.n = 40; last = -1 }; X.redraw = draw; return X
}

// ───────── 深圳湾的夜 ─────────
export function bayWalk(ctx, add, group, npc) {
  const { kit } = ctx, P = kit.place, S = []
  const g = env.makeGround({ size: [60, 26], center: [0, 6], layers: ['bluestone', 'grass', 'gravel'], splat: (x, z) => z > 5.6 ? { grass: 1 } : z < -.6 ? { gravel: 1 } : { bluestone: 1 }, height: (x, z) => z > -.5 ? 0 : -(-.5 - z) * .8, seg: 1, tint: { bluestone: '#f0e8dc' } }); add(g, 0, 0, 0, 1, { y: 0 })
  const w = env.makeWater({ rect: { x: 0, z: -14, w: 80, d: 36 }, level: -.75, height: (x, z) => z > -.5 ? 0 : -(-.5 - z) * .8, far: 900 }); add(w, 0, 0, 0, 1, { y: -.75 }); w.userData.water.level = -.75; add(env.makeSky({ cirrus: .5 }), 0, 0)
  // 对岸：山、桥、楼，一整条灯
  const far = (paint, W, H, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.ShaderMaterial({ transparent: true, uniforms: { a: { value: canvasTex(2048, 256, paint) } }, vertexShader: '#include <common>\nvarying vec2 vU; void main(){ vU=uv; vec3 transformed=position;\n#include <project_vertex>\n}', fragmentShader: env.ENV_GLSL + 'uniform sampler2D a; varying vec2 vU; void main(){ vec4 c=texture2D(a,vU); if(c.a<.3) discard; vec2 k=floor(vU*vec2(420.,40.)); float r=fract(sin(dot(k,vec2(12.98,78.2)))*43758.5); float tw=r>.9?.5+.5*sin(eTime*(.6+r*2.)+r*80.):1.; gl_FragColor=vec4(c.rgb*c.rgb*1.7*tw,1.); }' })); m.frustumCulled = false; add(m, 0, z, 0, 1, { y }) }
  far((x, W, H) => { const R = rng(9); x.fillStyle = '#1b2547'; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 120; i++) x.lineTo(i / 120 * W, H - 34 - 120 * env.fbm2(i * .09, 3, 4, 4)); x.lineTo(W, H); x.fill(); for (let i = 0; i < 420; i++) { x.fillStyle = `rgba(255,${190 + R() * 50 | 0},${130 + R() * 60 | 0},${.4 + R() * .6})`; x.fillRect(R() * W, H - 4 - R() * R() * 34, 2.4, 2.4) } const by = q => H - 34 - 26 * Math.sin(q / W * 3.1); for (let q = 0; q < W; q += 10) { x.fillStyle = '#ffe0a0'; x.fillRect(q, by(q), 3.4, 3.4); x.fillStyle = '#4a5378'; x.fillRect(q, by(q) + 4, 10, 2) } for (const q of [W * .56, W * .62]) { x.strokeStyle = '#cfd4ee'; x.lineWidth = 3; x.beginPath(); x.moveTo(q, by(q) + 6); x.lineTo(q + 3, by(q) - 60); x.stroke(); x.lineWidth = .8; for (let k = 1; k < 10; k++) for (const s of [-1, 1]) { x.beginPath(); x.moveTo(q + 3, by(q) - 60 + k * 3); x.lineTo(q + s * k * 8, by(q + s * k * 8)); x.stroke() } } }, 520, 46, 21, -330)
  far((x, W, H) => { const R = rng(4); for (let i = 0; i < 22; i++) { const w = 24 + R() * 40, cx = R() * W * .24, h = 60 + R() * 170; x.fillStyle = ['#18213f', '#222e54', '#121a33'][i % 3]; x.fillRect(cx, H - h, w, h); for (let b = H - h + 8; b < H; b += 8) for (let a = cx + 3; a < cx + w - 4; a += 6) if (R() < .36) { x.fillStyle = R() > .4 ? '#ffd890' : '#bfe2ff'; x.fillRect(a, b, 4, 4) } } }, 520, 74, 35, -300)
  const c = new kit.Clay(5); for (let i = 0; i < 21; i++) c.cyl(.035, .03, 1.02, 6, { p: [-20 + i * 2, 0, -.35], c: '#d3d8d8', ro: .35 }); for (const y of [1, .62, .3]) c.tube([[-20.4, y, -.35], [20.4, y, -.35]], y === 1 ? .045 : .016, 6, { c: y === 1 ? '#a9835c' : '#c9cfcf', l: y === 1 ? 'wood' : null }); S.push(c.build('rail'))
  for (const x of [-9, 0.8, 10.5]) S.push(P(kit.streetLamp({ style: 'modern', h: 3.8, seed: x | 0 }), x + 3, 4.6)); for (let i = 0; i < 9; i++) S.push(P(kit.bush({ s: 1 + i % 3 * .3, seed: i, c1: '#1f4630', c2: '#4a7a48' }), -14 + i * 3.6, 6.6 + (i % 2) * .6)); for (const x of [-11.5, 8.6]) S.push(P(kit.waterTree({ h: 3.6, leaves: 1, seed: x | 0 }), x, -3.2, 0, -.75)); S.push(P(kit.tree({ h: 5, seed: 3 }), -7.4, 6.2), P(kit.bench({}), -5.6, 3.6, Math.PI))
  const m = kit.mergeStatic(S, { chunk: 60 }); m.userData.colliders = []; add(m, 0, 0, 0, 1, { y: 0 }); const st = stool(kit); add(st, .5, 1.05, 0, 1, { y: 0 }); return { stool: st }
}
/** 小马扎 */
export function stool(kit) { const c = new kit.Clay(3); for (const z of [-.12, .12]) for (const s of [-1, 1]) c.tube([[s * .15, 0, z], [-s * .14, .25, z]], .013, 5, { c: '#8a5c38', l: 'wood' }); for (const s of [-1, 1]) c.tube([[s * .14, .25, -.15], [s * .14, .25, .15]], .014, 5, { c: '#8a5c38', l: 'wood' }); c.grid((u, v) => [(u - .5) * .29, .26 - Math.sin(u * 3.14) * .025, (.5 - v) * .27], 6, 2, { c: '#3f6f5a', l: 'fabric', uv: 3 }); return c.build('mazha') }

// ───────── 大楼门口，下雨 ─────────
export function lobby(ctx, add, group, npc) {
  const { kit } = ctx, P = kit.place, S = []
  add(env.makeGround({ size: [44, 30], center: [0, 0], layers: ['bluestone', 'concrete', 'grass'], splat: (x, z) => z > 6.2 ? { concrete: 1 } : { bluestone: 1 }, height: () => 0, seg: 2, apron: 60, outer: 'concrete', tint: { bluestone: '#eef0ee' } }), 0, 0, 0, 1, { y: 0 })
  const c = new kit.Clay(6), F = '#39434b'; c.box(26, .06, 5.6, { p: [0, 0, -3.9], c: '#e9e6de', l: 'floor', uv: .3, ro: .12, bev: .01 }); c.box(26, 5.4, .2, { p: [0, 0, -6.7], c: '#cfc9bd', l: 'plaster' }); c.box(9, 4.2, .1, { p: [0, 0, -6.55], c: '#a8784c', l: 'plank', uv: .5 }); c.box(3.4, 1.05, .8, { p: [0, .06, -5.2], c: '#f3f1ea', bev: .05 }); c.box(3.5, .06, .9, { p: [0, 1.1, -5.2], c: '#8a6a48', l: 'wood' }); c.box(3.2, .04, .06, { p: [0, .12, -4.78], c: '#ffe2b0', e: 1.6 }); for (let i = 0; i < 9; i++) c.box(1, .03, .2, { p: [-5.6 + i * 1.4, 4.1, -4], c: '#fff4dc', e: 1.4 })
  for (let i = -8; i <= 8; i++) { const x = i * 1.55; if (Math.abs(x) < 1.6) continue; c.box(.09, 4.4, .16, { p: [x, 0, -1.1], c: F, ro: .35, bev: .015 }) } for (const y of [0, 2.7, 4.4]) for (const s of [-1, 1]) c.box(11, .12, .16, { p: [s * 7.1, y, -1.1], c: F, ro: .35, bev: .015 }); c.box(3.4, .14, .18, { p: [0, 2.7, -1.1], c: F }); for (const s of [-1, 1]) c.quad(11, 4.4, { p: [s * 7.1, 0, -1.08], c: '#a9cde0', a: .16, m: 'glass', ro: .04 }); c.box(26, .5, 2.3, { p: [0, 4.5, -.1], c: '#59646c', bev: .05, ro: .4 }); c.box(6, .16, 2.6, { p: [0, 2.95, .1], c: '#4a545c', bev: .04, ro: .4 }); for (const s of [-1, 1]) c.cyl(.07, .07, 2.95, 10, { p: [s * 2.7, 0, 1.2], c: '#9aa3a8', ro: .3 }); c.light(0, 2.6, -2.6, '#ffe2b4', 1.6, 9); c.light(0, 2.7, .6, '#ffe8c4', 1, 6)
  S.push(c.build('lobby')); const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.6, .54), new THREE.MeshBasicMaterial({ map: canvasTex(720, 108, (x, w, h) => { x.fillStyle = '#3f7fae'; x.fillRect(0, 0, w, h); x.fillStyle = '#f6fbff'; x.textAlign = 'center'; x.font = font(56, 1); x.fillText('来了，就是深圳人', w / 2, 74) }) })); add(sign, 0, 1.42, 0, 1, { y: 3.36 })
  for (const s of [-1, 1]) S.push(P(kit.pot({ kind: 'bamboo', s: 1.5 }), s * 2.9, -.3), P(kit.pot({ kind: 'bamboo', s: 1.3 }), s * 6.4, .2)); S.push(P(kit.bins({ n: 2 }), 7.8, .6), P(kit.streetLamp({ style: 'modern', h: 4 }), -8, 5), P(kit.ebike({ delivery: true }), 5, 1.4, 2.2), P(kit.standSign({ text: '小心地滑' , style: 'paper' }), 1.75, -.55, -.3)); const m = kit.mergeStatic(S, { chunk: 60 }); m.userData.colliders = []; add(m, 0, 0, 0, 1, { y: 0 })
  // 都在跑，都打着伞
  const U = ['#2b3440', '#c8583f', '#3f74b5', '#e0a83a'].map((col, i) => { const a = npc({ id: 'run' + i, char: ['worker4', 'worker3', 'worker1', 'worker2'][i], opts: { palette: [1, 2, 1, 1][i] }, x: -14 + i * 7, z: 3.6 + (i % 3) * .9, face: i % 2 ? 'w' : 'e' }); a.setIdle('run'); const u = kit.paperUmbrella({ color: col, s: 1 }); add(u, 0, 0, 0, 1, { y: 0 }); return { a, u, dir: i % 2 ? -1 : 1, v: 3.4 + i * .35 } })
  return { tick(dt) { for (const r of U) { r.a.x += r.dir * r.v * dt; if (r.a.x * r.dir > 14) r.a.x = -14 * r.dir; r.u.position.set(r.a.x + r.dir * .16, .82, r.a.z + .02); r.u.rotation.set(0, 0, -r.dir * .28) } } }
}
