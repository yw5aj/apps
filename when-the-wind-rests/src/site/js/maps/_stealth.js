// 静音楼的潜行与月光：管家（视野画在地上）、声音圈、会响的地砖、镜子折月光。只被 hotel.js 用。
import { THREE, lerp, clamp, ss, shader, mesh, G, lump, textTex, FONT, stagecraft } from './_lake.js'

const cross = (ax, az, bx, bz) => ax * bz - az * bx
/** 射线 (x,z)+(dx,dz)*t 撞到线段 s=[x0,z0,x1,z1] 的距离 t（单位方向），没撞到 = 1e9 */
export function hitSeg(x, z, dx, dz, s) { const ex = s[2] - s[0], ez = s[3] - s[1], q = cross(dx, dz, ex, ez); if (Math.abs(q) < 1e-6) return 1e9; const wx = s[0] - x, wz = s[1] - z, t = cross(wx, wz, ex, ez) / q, u = cross(wx, wz, dx, dz) / q; return t > .01 && u >= 0 && u <= 1 ? t : 1e9 }

const SIGNS = ['您的脚步声已计入账单。', '请像灰尘一样移动。', '您刚才，活着的声音有点大。', '本楼层禁止心跳超过 60。', '我们没有生气。我们从不生气。请回。', '您的影子，拖地了。']

export class Stealth {
  /** o:{ctx, segs(挡视线的墙), scaled} */
  constructor(ctx, segs) { Object.assign(this, { ctx, eng: ctx.eng, segs, guards: [], rings: [], tiles: [], level: 11, caught: 0, busy: false, cp: null }); this._noiseRings(); ctx.onUpdate(dt => this.update(dt)); this.offStep = this.eng.on('step', e => { if (e.run) this.noise(e.x, e.z, 4.4, .8) }); this.eng.on('unmap', () => this.offStep?.()) }
  // ───── 声音圈：一圈圈刀刻的墨线荡开 ─────
  _noiseRings() {
    for (let i = 0; i < 5; i++) { const m = mesh(new THREE.PlaneGeometry(2, 2, 1, 16).rotateX(-Math.PI / 2), shader({ transparent: true, depthWrite: false, u: { k: { value: 1 }, c: { value: new THREE.Color('#c8402f') } }, v: 'varying vec2 vP;', vm: 'vP=position.xz;', f: `varying vec2 vP; uniform float k; uniform vec3 c; void main(){ float r=length(vP), a=atan(vP.y,vP.x); float w=.012*sin(a*9.)+.02*(texture2D(tN,vP*.35).b-.5); float e=k; float s=0.; for(int i=0;i<3;i++){ float q=e-float(i)*.16; s=max(s,smoothstep(.022,.008,abs(r-q+w))*step(0.,q)*(1.-float(i)*.28)); } float cut=step(.16,fract(a*7.6394+k*2.)); s*=mix(1.,cut,.55); gl_FragColor=vec4(c,s*(1.-k*k)*step(r,1.)); }` }), { visible: false, renderOrder: 9 }); m.position.y = .05; this.ctx.scene.add(m); this.rings.push({ m, t: 9 }) }
  }
  /** 发出声音：半径 R 内的管家会过来看看 */
  noise(x, z, R, loud = 1, sec) {
    const g = this.rings.find(r => r.t > 1) || this.rings[0]; g.t = 0; g.m.position.set(x, .06, z); g.m.scale.setScalar(R); g.m.visible = true; this.level = Math.max(this.level, 24 + loud * 40)
    if (this.busy) return; for (const q of this.guards) if (q.on && Math.hypot(q.n.x - x, q.n.z - z) < R + .3 && !q.asleep) q.hear(x, z, sec)
  }
  guard(o) { const g = new Guard(this, o); this.guards.push(g); return g }
  tile(x, z, w = 1, d = 1) { this.tiles.push({ x, z, w, d, in: false }) }
  /** 视线：到第一堵墙的距离 */
  ray(x, z, a, max) { const dx = Math.sin(a), dz = Math.cos(a); let t = max; for (const s of this.segs) t = Math.min(t, hitSeg(x, z, dx, dz, s)); return t }
  sees(a, b, max = 9) { const d = Math.hypot(b.x - a.x, b.z - a.z); return d < max && this.ray(a.x, a.z, Math.atan2(b.x - a.x, b.z - a.z), d + .01) >= d - .02 }
  get live() { const g = window.game; return !this.busy && !g.story.running && g.mode === 'explore' && this.eng.player.enabled }
  update(dt) {
    for (const r of this.rings) if (r.t < 1.05) { r.t += dt * 1.15; r.m.material.uniforms.k.value = Math.min(1, r.t); if (r.t > 1) r.m.visible = false }
    const p = this.eng.player; this.level += (11 + (p.moving ? 9 : 0) - this.level) * (1 - Math.exp(-dt * 1.6))
    if (p.path && p.pathRun) p.pathRun = false                     // 点地走路在这里一律轻手轻脚；想跑要按着跑
    if (this.live) for (const t of this.tiles) { const i = Math.abs(p.x - t.x) < t.w / 2 && Math.abs(p.z - t.z) < t.d / 2; if (i && !t.in) { this.noise(t.x, t.z, 6.2, 1.1); window.game.audio.sfx('stone_crack', { vol: .5, rate: 1.6 }); if (!this.tipT) { this.tipT = 1; window.game.ui.toast('那几块颜色深的砖，是空心的') } } t.in = i }
    for (const g of this.guards) g.update(dt)
  }
  async catch(guard) { // 被发现：先客气，再给你选
    if (this.busy) return; this.busy = true; const g = window.game, T = stagecraft(g), p = this.eng.player; g.world.lock(true); g.ui.hud.hide('caught'); p.stop(); guard.n.stop(); guard.n.lookAt(p); p.lookAt(guard.n); this.caught++
    T.sfx('silence'); await g.ui.emote('!', () => { const o = guard.n.obj.position; return this.eng.project({ x: o.x, y: 1.9, z: o.z }) }); const say = t => g.ui.dialog.say({ who: '静音管家', id: 'monk', expr: 'smile', text: `（他举起牌子）${t}` })
    await say(SIGNS[(this.caught - 1) % SIGNS.length]); const k = await g.ui.choice('', ['客客气气地跟他走', '在他牌子背面写：不']); await g.ui.dialog.close(); let win = false
    if (k === 1) { const r = await g.battle(guard.troop, {}); if (r.win) { win = true; S_flags()['won:hotel:' + guard.id] = 1; guard.remove(); g.ui.toast('他把牌子放下，去找地方坐了') } }
    if (!win) { await g.ui.fade('out', .35); if (this.cp) p.teleport(this.cp.x, this.cp.z, this.cp.f || 'n'); for (const q of this.guards) q.reset(); this.eng.cam.snap(); this.level = 11; await g.ui.fade('in', .4); g.ui.toast(['他替您整了整衣领，送回了门口', '他还给您倒了杯水。没有声音的那种', '他鞠了个躬，九十度，很标准'][this.caught % 3]); if (this.caught === 3) setTimeout(() => g.ui.toast('贴着矮墙走。红线扫不到墙后面', 4200), 2600) }
    g.ui.hud.show('caught'); this.busy = false; g.world.lock(false); if (win) g.world.quietSave()
  }
}
const S_flags = () => window.game.S.flags

class Guard {
  constructor(st, o) {
    this.st = st; Object.assign(this, { id: o.id, path: o.path, troop: o.troop || 'yue_1', len: o.len || 4.6, half: o.half || .52, wait: o.wait ?? 1.1, on: true, i: 0, w: 0, alert: 0, susp: 0, asleep: 0, face: o.face, speed: o.speed || 1.2 })
    const [x, z] = this.path[0], n = this.n = st.ctx.npc({ id: o.id, char: 'monk', name: '静音管家', x, z, face: o.face ?? 's', solid: false, talkR: .95, label: '拍拍肩' }); n.speed = this.speed; n.it.verb = '拍拍肩'; n.it.turn = false
    const board = lump([[G.box(.42, .3, .02), '#f4f1e8'], [G.box(.34, .018, .024), '#9aa3a2', { p: [0, .05, 0] }], [G.box(.24, .018, .024), '#9aa3a2', { p: [-.05, -.02, 0] }], [G.box(.025, .3, .02), '#c9cdcb', { p: [0, -.28, 0] }]]); board.position.set(0, .22, .06); n.char.attach?.('handR', board)
    // 视野扇面：13 根射线，碰墙就短
    const K = this.K = 16, geo = new THREE.BufferGeometry(), I = []; for (let i = 0; i < K; i++) I.push(0, i + 1, i + 2); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((K + 2) * 3), 3)); geo.setAttribute('q', new THREE.BufferAttribute(new Float32Array((K + 2) * 2), 2)); geo.setIndex(I); this.u = { k: { value: 0 }, L: { value: this.len } }
    this.fan = mesh(geo, shader({ transparent: true, depthWrite: false, side: THREE.DoubleSide, u: this.u, v: 'attribute vec2 q; varying vec2 vQ;', vm: 'vQ=q;', f: `varying vec2 vQ; uniform float k,L; void main(){ float r=vQ.y/L, e=min(1.-abs(vQ.x),1.); vec3 a=mix(vec3(1.,.74,.34),vec3(1.,.20,.08),smoothstep(.05,.6,k)); float hatch=smoothstep(.30,.42,abs(fract(vQ.y*2.4-eTime*.35)-.5)+.05*sin(vQ.x*30.)); float rim=smoothstep(.07,.02,e)+smoothstep(.965,.985,r); float al=(.10+.20*hatch*(1.-r*.6))+rim*.5; al*=.75+.6*k; gl_FragColor=vec4(a,clamp(al,0.,.85)); }` }), { renderOrder: 8, frustumCulled: false }); st.ctx.scene.add(this.fan)
  }
  hear(x, z, sec = 5.5) { if (this.susp <= 0) { window.game.ui.emote('?', () => { const o = this.n.obj.position; return this.st.eng.project({ x: o.x, y: 1.9, z: o.z }) }) } this.susp = sec; this.n.speed = 1.75; this.n.moveTo(x, z) }
  sleep(sec) { if (!this.asleep) { this.n.stop(); this.n.play('sitGround', { loop: true }); this.n.char.face('closed'); window.game.ui.emote('zzz', () => { const o = this.n.obj.position; return this.st.eng.project({ x: o.x, y: 1.6, z: o.z }) }) } this.asleep = sec }
  reset() { this.n.stop(); this.n.unhold(); this.n.char.face('normal'); this.asleep = this.alert = this.susp = 0; this.i = 0; this.n.speed = this.speed; this.n.teleport(...this.path[0], this.face ?? 's') }
  remove() { this.on = false; this.fan.visible = false; this.n.remove() }
  update(dt) {
    if (!this.on) return; const n = this.n, st = this.st, p = st.eng.player, near = Math.abs(p.x - n.x) < 20 && Math.abs(p.z - n.z) < 16; this.fan.visible = near && !this.asleep; if (!near) return
    if (!st.live) { if (!st.busy && n.path && window.game.story.running) n.stop(); this._draw(); return }
    if (this.asleep) { this.asleep -= dt; if (this.asleep <= 0) { this.asleep = 0; n.unhold(); n.char.face('surprised'); setTimeout(() => n.char.face('normal'), 900) } return }
    if (this.susp > 0) { this.susp -= dt; if (!n.path) n.want += Math.sin(this.susp * 2.2) * dt * 1.6; if (this.susp <= 0) n.speed = this.speed }
    else if (!n.path) { this.w -= dt; if (this.w <= 0) { if (this.path.length > 1) { this.i = (this.i + 1) % this.path.length; const [x, z] = this.path[this.i]; n.moveTo(x, z).then(() => { this.w = this.wait }); this.w = 99 } else { const [x, z] = this.path[0]; if (Math.hypot(n.x - x, n.z - z) > .3) n.moveTo(x, z).then(() => { this.w = 0; n.face(this.face) }); else { n.face(this.face); this.w = .5 } } } } else if (this.w > 90 && !n.path) this.w = 0
    if (this.w > 90 && !n.path) this.w = .2
    const dx = p.x - n.x, dz = p.z - n.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, dz), da = Math.abs(((a - n.angle + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI), see = d < this.len && (da < this.half || d < .75 && da < 1.7) && st.sees(n, p, this.len + 1)
    this.alert = clamp(this.alert + (see ? dt * lerp(2.6, 1.1, clamp(d / this.len)) : -dt * .8), 0, 1.01); if (see && this.alert > .3 && this.susp <= 0) this.hear(p.x, p.z)
    if (this.alert > 1) { this.alert = 0; st.catch(this) } this._draw()
  }
  _draw() {
    this.u.k.value = Math.max(this.alert, this.susp > 0 ? .3 : 0); const P = this.fan.geometry.attributes.position, Q = this.fan.geometry.attributes.q, n = this.n; P.setXYZ(0, n.x, .045, n.z); Q.setXY(0, 0, 0)
    for (let i = 0; i <= this.K; i++) { const u = i / this.K * 2 - 1, a = n.angle + u * this.half, r = this.st.ray(n.x, n.z, a, this.len); P.setXYZ(i + 1, n.x + Math.sin(a) * r, .045, n.z + Math.cos(a) * r); Q.setXY(i + 1, u, r) } P.needsUpdate = Q.needsUpdate = true
  }
}

// ═════════ 月光与镜子 ═════════
const H = 1.3
export class Moonbeams {
  constructor(ctx, stealth) { this.ctx = ctx; this.st = stealth; this.src = []; this.mirrors = []; this.goals = []; this.pool = []; this.group = new THREE.Group(); ctx.scene.add(this.group)
    const bm = uK => shader({ u: { uK: { value: uK } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, v: 'varying vec2 vU; varying vec2 vS;', vm: 'vU=uv; vS=vec2(length(modelMatrix[0].xyz),0.);', f: 'varying vec2 vU,vS; uniform float uK; void main(){ float e=max(0.,1.-abs(vU.y*2.-1.)); float n=texture2D(tN,vec2(vU.x*vS.x*.08-eTime*.02,vU.y*.3+eTime*.01)).r; float a=pow(e,1.6)*(.45+.75*n)*smoothstep(0.,.02,vU.x); gl_FragColor=vec4(vec3(.62,.80,1.)*a*uK,1.); }' })
    this.mat = bm(.42); this.fmat = bm(.20); this.pmat = shader({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, v: 'varying vec2 vU;', vm: 'vU=uv*2.-1.;', f: 'varying vec2 vU; void main(){ float r=length(vU); gl_FragColor=vec4(vec3(.6,.8,1.)*pow(max(0.,1.-r),2.)*.4,1.); }' })
    ctx.onUpdate((dt, t) => this.update(dt, t)) }
  /** 月光源：从 (x,z) 朝 (dx,dz)。zone 之外不算 */
  source(o) { this.src.push({ on: true, ...o }) }
  mirror({ id, x, z, k = 0, step = 45, fixed }) {
    const { ctx } = this, o = new THREE.Group(), glass = mesh(new THREE.PlaneGeometry(1.24, 1.9), shader({ side: THREE.DoubleSide, v: 'varying vec2 vU; varying vec3 vN;', vm: 'vU=uv; vN=mat3(modelMatrix)*normal;', u: { hit: { value: 0 } }, f: 'varying vec2 vU; varying vec3 vN; uniform float hit; void main(){ vec3 V=normalize(vW-cameraPosition), R=reflect(V,normalize(vN)); float s=sin((R.x*3.+vU.x*2.+vU.y*1.6)*3.1); vec3 c=mix(vec3(.16,.24,.36),vec3(.62,.74,.86),.4+.3*s+.3*vU.y); c+=vec3(.6,.85,1.1)*hit*(1.-length(vU-.5)); vec2 e=min(vU,1.-vU); c=mix(vec3(.93,.92,.88),c,smoothstep(.02,.035,min(e.x,e.y))); gl_FragColor=vec4(c,1.); }' })); glass.position.y = 1.08
    const fr = lump([[G.box(1.36, .06, .07), '#e9e6dd', { p: [0, 2.05, 0] }], [G.box(1.36, .06, .07), '#e9e6dd', { p: [0, .11, 0] }], [G.box(.06, 1.98, .07), '#e9e6dd', { p: [.66, 1.08, 0] }], [G.box(.06, 1.98, .07), '#e9e6dd', { p: [-.66, 1.08, 0] }], [G.cyl(.42, .48, .08, 24), '#dcd8cc', { p: [0, .04, 0] }]]); o.add(glass, fr)
    ctx.add(o, x, z, 0, 1, { y: 0 }); ctx.collider({ type: 'circle', x, z, r: .5 }); const m = { id, x, z, o, a: k * step * Math.PI / 180, to: k * step * Math.PI / 180, step: step * Math.PI / 180, u: glass.material.uniforms.hit, hit: 0 }; o.rotation.y = m.a; this.mirrors.push(m)
    if (!fixed) ctx.interact({ id: 'mirror', x, z, r: 1.7, label: '推', verb: '转一转', name: '镜子', turn: false, m })
    return m
  }
  goal({ id, x, z, r = .55, on }) { // 月闸：一朵石莲，照到就开
    const g = lump([[G.cyl(.34, .42, .9, 20), '#ecebe5', { p: [0, .45, 0] }], ...Array.from({ length: 8 }, (_, i) => [G.ball(.13, 8), '#d8e2ea', { p: [Math.sin(i * .785) * .2, 1.02, Math.cos(i * .785) * .2], s: [1, 1.5, .6], r: [0, i * .785, 0] }])]), b = mesh(G.ball(.17, 14), new THREE.MeshBasicMaterial({ color: '#33465c', fog: false })); b.position.y = 1.14; g.add(b); this.ctx.add(g, x, z, 0, 1, { y: 0 }); this.ctx.collider({ type: 'circle', x, z, r: .42 }); const q = { id, x, z, r, on, k: 0, b, done: false }; g.userData.lights = [q.l = { x: 0, y: 1.3, z: .3, color: '#bcdcff', intensity: 0, range: 5, always: 1 }]; this.ctx.eng._scan(g); this.goals.push(q); return q
  }
  turn(m) { m.to += m.step; window.game.audio.sfx('step_stone', { vol: .7, rate: .7 }) }
  update(dt, t) {
    for (const m of this.mirrors) { m.a += (m.to - m.a) * (1 - Math.exp(-dt * 9)); if (Math.abs(m.to - m.a) < .002) m.a = m.to; m.o.rotation.y = m.a; m.hit = 0 }
    for (const g of this.goals) g.hit = false; let n = 0; const p = this.ctx.eng.player; this.lit = []
    for (const s of this.src) {
      if (!s.on || Math.abs(p.x - s.x) > 24 || Math.abs(p.z - s.z) > 18) continue; let { x, z, dx, dz } = s, last = null
      for (let b = 0; b < 6; b++) {
        let best = s.max || 24, hit = null, kind = 0
        for (const w of s.walls || []) { const q = hitSeg(x, z, dx, dz, w); if (q < best) { best = q; hit = w; kind = 0 } }
        for (const m of this.mirrors) { if (m === last) continue; const c = Math.cos(m.a) * .62, q = -Math.sin(m.a) * .62, h = hitSeg(x, z, dx, dz, [m.x - c, m.z - q, m.x + c, m.z + q]); if (h < best) { best = h; hit = m; kind = 1 } }
        for (const g of this.goals) { const wx = g.x - x, wz = g.z - z, u = wx * dx + wz * dz, d = Math.abs(cross(dx, dz, wx, wz)); if (u > 0 && u < best && d < g.r) { best = u; hit = g; kind = 2 } }
        const ex = x + dx * best, ez = z + dz * best; this._beam(n++, x, z, ex, ez, !kind); this.lit.push([x, z, ex, ez]); if (!kind) break; if (kind === 2) { hit.hit = true; break }
        hit.hit = 1; const nx = Math.sin(hit.a), nz = Math.cos(hit.a), dn = dx * nx + dz * nz; if (Math.abs(dn) < .12) break; dx -= 2 * dn * nx; dz -= 2 * dn * nz; const l = Math.hypot(dx, dz); dx /= l; dz /= l; x = hit.x; z = hit.z; last = hit; s.x === hit.x
      }
    }
    for (; n < this.pool.length; n++) this.pool[n].g.visible = this.pool[n].s.visible = false
    for (const m of this.mirrors) m.u.value += ((m.hit ? 1 : 0) - m.u.value) * (1 - Math.exp(-dt * 8))
    for (const g of this.goals) { g.k = clamp(g.k + (g.hit || g.done ? dt * 1.3 : -dt)); g.b.material.color.setRGB(lerp(.04, 1.5, g.k), lerp(.07, 1.9, g.k), lerp(.12, 2.4, g.k)); const l = this.ctx.eng.lights.lamps.find(q => q.obj?.children?.includes(g.b)); if (l) l.intensity = g.k * 1.1; if (g.k >= 1 && !g.done && this.st.live) { g.done = true; g.on?.() } }
    // 照到管家：他三年没睡过好觉了
    for (const q of this.st.guards) if (q.on && this.lit.some(([a, b, c, d]) => segDist(q.n.x, q.n.z, a, b, c, d) < .5)) q.sleep(6)
  }
  _beam(i, x0, z0, x1, z1, end) {   // end：打在墙上，光到此为止，墙根落一小块
    const B = this.pool[i] ||= (() => { const g = new THREE.Group(), a = mesh(new THREE.PlaneGeometry(1, .42).translate(.5, 0, 0).rotateX(-Math.PI / 2), this.mat), b = mesh(new THREE.PlaneGeometry(1, .5).translate(.5, 0, 0), this.mat), f = mesh(new THREE.PlaneGeometry(1, 1.5).translate(.5, 0, 0).rotateX(-Math.PI / 2), this.fmat); f.position.y = -H + .05; a.renderOrder = b.renderOrder = 20; f.renderOrder = 7; g.add(a, b, f); for (const m of [a, b, f]) m.frustumCulled = false; const s = mesh(new THREE.PlaneGeometry(1.6, 1.6).rotateX(-Math.PI / 2), this.pmat); s.renderOrder = 8; s.frustumCulled = false; this.group.add(g, s); return { g, s } })()
    const L = Math.hypot(x1 - x0, z1 - z0); B.g.visible = L > .05; B.g.position.set(x0, H, z0); B.g.rotation.y = -Math.atan2(z1 - z0, x1 - x0); B.g.scale.set(L, 1, 1); B.s.visible = !!end && L > 1; if (B.s.visible) B.s.position.set(x1 - (x1 - x0) / L * .6, .056, z1 - (z1 - z0) / L * .6), B.s.scale.setScalar(.72)
  }
}
export function segDist(px, pz, x0, z0, x1, z1) { const dx = x1 - x0, dz = z1 - z0, t = clamp(((px - x0) * dx + (pz - z0) * dz) / (dx * dx + dz * dz || 1)); return Math.hypot(x0 + dx * t - px, z0 + dz * t - pz) }
export { ss, textTex, FONT }
