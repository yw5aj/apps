// 尾声·三道茶的分镜：桌边的近景、那封信、今年三月阿奶坐在大堂里的那个下午。只被 shop.js 用。
import { hand, handOff, holdTwo } from './_hand.js'
import { THREE, lerp, clamp, stagecraft, hold, lump, mesh, G, textTex, FONT, fitDist, shader } from './_lake.js'

const low = () => innerWidth > innerHeight ? .34 : 0   // 横屏把人抬高一点，给字幕让地方
const MX = 70                                        // 回忆里的大堂放在 x=70，平时看不见
let E = {}
/** 坐着，两只手举在胸前拿东西（自带的那封信不亮） */
const both = (g, id) => { const a = g.stage.find(id); if (!a?.char) return; hand(g, id, 'none', 60, 'keep'); a.play('give', { loop: true, speed: .012, fade: .5 }); a.char.t = .75 }
const CUP = { w: .078, y: -.085, z: .215, tilt: 0, up: -.012, out: .012, turn: 0, look: 3 }, CUPUP = { w: .076, y: .14, z: .19, tilt: -.15, up: -.012, out: .012, turn: 0, look: 2 }   // 捧在胸前 / 送到嘴边
const put = (g, id, x, z, f) => { const a = hold(g, id); if (a) { a.stop(); a.teleport(x, z, f) } return a }
/** 那封信：牛皮纸，十个红戳 */
function envelope(s = 1) {
  const t = textTex(512, 320, (g, w, h) => { g.setTransform(2, 0, 0, 2, 0, 0); w /= 2; h /= 2; g.fillStyle = '#d8b67c'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(170,70,50,.5)'; g.lineWidth = 2; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#f4ead0'; g.fillRect(200, 14, 40, 48); g.fillStyle = '#1c1a1a'; g.fillRect(210, 26, 20, 24); g.font = `700 24px ${FONT}`; g.fillText('周逸　收', 40, 84); g.strokeStyle = g.fillStyle = '#c8402f'; for (let i = 0; i < 10; i++) { g.save(); g.translate(36 + (i * 47) % 128, 98 + (i * 29) % 46); g.rotate(((i * 37) % 10 - 5) * .06); g.globalAlpha = .8; g.strokeRect(-24, -8, 48, 16); g.fillRect(-18, -2, 36, 4); g.restore() }
    // 右下角那块油渍：粑粑的油，圆的，透亮
    g.save(); g.translate(212, 118); for (const [r, a, c] of [[29, .62, '92,54,16'], [24, .66, '255,224,146']]) { const q = g.createRadialGradient(0, 0, r * .55, 0, 0, r); q.addColorStop(0, `rgba(${c},${a * .75})`); q.addColorStop(.86, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.beginPath(); for (let i = 0; i <= 28; i++) { const k = i / 28 * 6.2832, d = r * (1 + .035 * Math.sin(k * 3 + 1) + .02 * Math.sin(k * 5)); g.lineTo(Math.cos(k) * d, Math.sin(k) * d) } g.fill() } g.strokeStyle = 'rgba(104,62,20,.55)'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 25, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,250,225,.55)'; g.beginPath(); g.ellipse(-6, -7, 6, 3.4, -.6, 0, 7); g.fill(); g.restore() })
  const o = new THREE.Group(), f = mesh(new THREE.PlaneGeometry(.34, .21).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, roughness: .9 })); f.position.y = .008; f.receiveShadow = true; o.add(lump([[G.box(.345, .012, .215), '#c8a469']]), f); o.scale.setScalar(s); return o
}

export function setupEp(ctx) {
  E = { ctx }; const { scene } = ctx
  E.env = envelope(); E.env.visible = false; scene.add(E.env)
  E.sheet = mesh(new THREE.PlaneGeometry(.30, .40), new THREE.MeshStandardMaterial({ color: '#fbf5e4', side: 2, roughness: .95, map: textTex(150, 200, (g, w, h) => { g.fillStyle = '#fbf5e4'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(70,60,60,.4)'; g.lineWidth = 2; for (let k = 0; k < 11; k++) { g.beginPath(); g.moveTo(14, 20 + k * 16); g.lineTo(k % 4 === 3 ? 70 : 134, 20 + k * 16); g.stroke() } }) })); E.sheet.castShadow = true; E.sheet.visible = false; scene.add(E.sheet)
}
/** 大堂：冷白的灯、一排沙发、一块蓝牌子。她坐在最边上 */
function buildMem() {
  if (E.mem) return E.mem; const { ctx } = E, { kit, scene, eng } = ctx, m = E.mem = new THREE.Group(), c = new kit.Clay(7); m.position.x = MX
  c.box(22, .1, 14, { p: [0, -.1, .5], c: '#e7e4dc', l: 'floor', uv: .3, ro: .16, bev: 0 }); c.box(22, 7.5, .2, { p: [0, 0, -4], c: '#cdc8bd', l: 'plaster' }); c.box(8.4, 4.4, .1, { p: [-.6, 0, -3.86], c: '#a8784c', l: 'plank', uv: .5 }); c.box(3.2, 1.02, .75, { p: [-2.7, 0, -2.9], c: '#f3f1ea', bev: .05 }); c.box(3.3, .06, .85, { p: [-2.7, 1.02, -2.9], c: '#8a6a48', l: 'wood' }); c.box(3, .04, .05, { p: [-2.7, .1, -2.5], c: '#ffe2b0', e: 1.4 }); for (let i = 0; i < 5; i++) c.box(1.3, .03, .2, { p: [-5.6 + i * 2.6, 4.5, -3.2], c: '#fff4dc', e: 1.2 })
  c.box(2, 2.7, .1, { p: [4.9, 0, -3.88], c: '#8f999f', bev: .02, ro: .35 }); for (const s of [-1, 1]) c.box(.84, 2.35, .06, { p: [4.9 + s * .43, 0, -3.8], c: '#b9c2c7', ro: .3, bev: .008 })
  m.add(c.build('memlobby')); const sg = mesh(new THREE.PlaneGeometry(3, .467), new THREE.MeshBasicMaterial({ map: textTex(720, 112, (g, w, h) => { g.fillStyle = '#3f7fae'; g.fillRect(0, 0, w, h); g.fillStyle = '#f6fbff'; g.textAlign = 'center'; g.font = `700 58px ${FONT}`; g.fillText('来了，就是深圳人', w / 2, 76) }) })); sg.position.set(-.35, 2.15, -3.78); m.add(sg)
  const P = (o, x, z, r = 0) => { o.position.set(x, 0, z); o.rotation.y = r; m.add(o); return o }; P(kit.sofa({}), .7, -1.9, 0); P(kit.pot({ kind: 'bamboo', s: 1.3 }), 2.9, -3.1); P(kit.pot({ kind: 'bamboo', s: 1.2 }), -6.2, -2.4)
  const win = E.win = mesh(new THREE.PlaneGeometry(2.6, 3.4, 1, 8).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffe3a8', transparent: true, opacity: .2, depthWrite: false, blending: THREE.AdditiveBlending })); win.position.set(-4, .012, .8); m.add(win); scene.add(m)
  const npc = (o) => { const a = eng.addNpc({ talk: false, solid: false, ...o }); a._keep = true; return a }; E.gran = npc({ id: 'mem_anai', char: 'anai', x: MX + .35, z: -1.72, face: .25 }); E.busy = npc({ id: 'mem_zy', char: 'zhouyi', opts: { variant: 'nobag' }, x: MX + 5.6, z: .3, face: -1.57 }); E.desk = npc({ id: 'mem_desk', char: 'worker1', opts: { palette: 2 }, x: MX - 2.2, z: -3.42, face: .4 }); E.desk.yOff = .34
  E.gran.char.attach?.('chest', E.box = lump([[G.box(.2, .15, .1), '#8a5a34', { p: [0, 0, 0] }], [G.box(.21, .03, .11), '#6d4426', { p: [0, .08, 0] }]])); E.box.position.set(0, -.17, .2); E.lamp = { x: MX, y: 3, z: -.6, color: '#fff0d8', intensity: 1.3, range: 12, halo: 0, always: 1 }; eng.lights.addLamp(E.lamp); E.L = eng.lights.lamps.at(-1)
  const cp = E.cup = lump([[G.cyl(.032, .024, .085, 10), '#f1ead9'], [G.cyl(.034, .034, .012, 10), '#6d4426', { p: [0, .045, 0] }]]); cp.position.set(0, -.03, .05); E.busy.char.attach?.('handR', cp); return m
}
const memWalk = (T, from, to, sec, z = .35) => { const b = E.busy; b.visible = b.obj.visible = true; const f = to > from ? 1.57 : -1.57; b.teleport(MX + from, z, f); const v = Math.abs(to - from) / sec, run = v > 2.2; b.play(run ? 'run' : 'walk', { loop: true, fade: .1, speed: clamp(v / (run ? 4.2 : 1.9), .6, 1.4) }); return T.tween(sec, k => { b.x = MX + lerp(from, to, k); b.want = b.angle = f }, x => x) }   // 动作要用 play 定住：_play 每帧会被待机盖掉，人就成了飘过去

/** 就地起身、坐下：身子平滑挪过去，不跳 */
const slide = (T, a, x, z, sec) => { a.stop?.(); const x0 = a.x, z0 = a.z; return T.tween(sec, k => { a.x = lerp(x0, x, k); a.z = lerp(z0, z, k) }) }
export const EP = {
  /** 机位：all 桌边 / tea 三碗茶 / anai / zy / xm / letter 信 / door / counter */
  ep_shot(g, k, sec) {
    const T = stagecraft(g), e = T.eng, [x, y, z, w, min, pitch, time] = { door: [-5.7, .3, 2.5, 3, 5, 26, .1], counter: [-4.75, .45, -1.7, 2.7, 4.8, 24, 1.6], all: [4.2, .15, 0, 3.4, 5.6, 28, 2.4], cut: [4.2, .15, 0, 3.4, 5.6, 28, 0], tea: [4.2, .4, .05, 1.25, 3.2, 36, 2.2], anai: [4.2, .5, -.85, 1.9, 3.7, 20, 1.6], zy: [3.3, .42, .1, 1.9, 3.7, 20, 1.8], xm: [5.05, .42, .1, 1.9, 3.7, 20, 1.6], letter: [3.6, .5, .12, 1.15, 3.1, 40, 2], alone: [3.3, .4, -.1, 3, 5.2, 24, 5], stain: [3.12, .74, .12, .62, 1.75, 33, 1.5] }[k]
    const Y = y - low() * .7, o = { dist: fitDist(e, w, min), pitch, time: +sec || time }; if (k === 'stain' && E.env) { const v = E.env.getWorldPosition(new THREE.Vector3()); return T.cam({ x: v.x - .04, y: v.y - .12 - low() * .8, z: v.z }, { ...o, dist: Math.max(o.dist, 3), horizon: 0 }) }   // 对着信封本身，竖屏也要看得见那块油渍
    if (!time) return T.cut({ x, y: Y, z }, o); T.cam({ x, y: Y, z }, o)
  },
  ep_tea(g) { for (const id of ['zhouyi', 'xiaoman', 'anai']) { const a = hold(g, id); if (a) a.char.face(id === 'anai' ? 'normal' : 'smile'); EP._cup(g, id, 1, .01) } EP._idleSip(g) },
  /** 茶碗：端起来捧在手里（on=1），放回桌上（on=0）。三个人各有一只 */
  _cup(g, id, on, sec = .6) {
    const T = stagecraft(g), c = E.ctx?.teaCups?.[id], a = g.stage.find(id), H0 = E.cups?.[id]; E.cups ??= {}; if (T.fast || !c || !a) return
    if (!on) { if (!H0) return; E.cups[id] = null; const p = c.position.clone(), q = c.quaternion.clone(); H0.drop(); T.sfx('cup', { vol: .25 }); return T.tween(sec, k => { c.position.lerpVectors(p, c.userData.home, k); c.position.y += .05 * Math.sin(k * 3.14); c.quaternion.copy(q).slerp(new THREE.Quaternion(), k) }) }
    if (H0) return; const H = E.cups[id] = holdTwo(a, c, { ...CUP }); return H && T.tween(sec, k => { H.k = k })
  },
  /** 喝一口：送到嘴边，抬一下，放下来还捧着 */
  async ep_sip(g, id = 'zhouyi') {
    const T = stagecraft(g), H = E.cups?.[id]; if (T.fast) return; if (!H) { await EP._cup(g, id, 1); return EP.ep_sip(g, id) } if (H.sip) return; H.sip = 1; const a = g.stage.find(id), o = H.o, S = CUPUP, go = (A, B, k) => { for (const n in CUP) o[n] = lerp(A[n], B[n], k) }
    await T.tween(.75, k => go(CUP, S, k)); await T.tween(.35, k => { o.tilt = lerp(S.tilt, -.75, k); o.look = lerp(S.look, -7, k) }); await T.wait(.55); await T.tween(.3, k => { o.tilt = lerp(-.75, S.tilt, k); o.look = lerp(-7, S.look, k) }); await T.tween(.7, k => go(S, CUP, k)); H.sip = 0; void a
  },
  /** 小满和阿奶不说话的时候，隔一会儿自己喝一口 */
  _idleSip(g) { const T = stagecraft(g); if (T.fast || E.sipOff) return; const n = { xiaoman: 9, anai: 13 }; E.sipOff = T.eng.onUpdate(dt => { for (const id in n) if (E.cups?.[id] && (n[id] -= dt) < 0) { n[id] = 9 + Math.random() * 7; EP.ep_sip(g, id) } }) },
  ep_sips(g) { EP.ep_sip(g, 'xiaoman'); const T = stagecraft(g); T.wait(.7).then(() => EP.ep_sip(g, 'anai')); T.wait(1.3).then(() => EP.ep_sip(g, 'zhouyi')) },
  ep_face(g, id, f) { g.stage.find(id)?.char.face(f) },
  /** 信：counter 搁在柜台上；table 桌上；off */
  ep_env(g, w) { const T = stagecraft(g), v = E.env; if (!v) return; if (w === 'off') { E.h2?.drop(); return void (v.visible = false) } v.visible = true; if (w === 'held') return EP._held(g, v); const [x, y, z, r, s] = w === 'counter' ? [-4.62, .985, -1.95, .12, 1.15] : [3.83, .53, .12, .25, 1]; if (E.held) { E.held = 0; E.h2?.drop() } v.scale.setScalar(s); v.rotation.set(0, r, 0); T.sfx('envelope', { vol: .6 }); return T.tween(.7, k => v.position.set(x, y + .12 * (1 - k), lerp(w === 'counter' ? -2.4 : z - .3, z, k))) },
  /** 他把信拿起来，两只手捧着看 */
  _held(g, v) { const T = stagecraft(g), p = g.eng.player; if (T.fast) return; EP._cup(g, 'zhouyi', 0, .4); E.held = 1; EP._sitTalk(p); v.scale.setScalar(.8); T.sfx('envelope', { vol: .5 }); const H = E.h2 = holdTwo(p, v, { w: .125, y: -.045, z: .225, tilt: .98, up: .015, out: .035, turn: -.55, look: 9 }); return H && T.tween(.9, k => { H.k = k }) },
  _sitTalk(p) { if (!/^(sit|sitGround)$/.test(p.char.clip?.name)) p.play('sit', { loop: true, fade: .4 }) },
  /** 阿奶添茶：桌上那把壶到了她手里，添完放回去 */
  async ep_pour(g) { const p = E.ctx?.teaPot, T = stagecraft(g); if (T.fast) return void hand(g, 'anai', 'pot', 2); EP._cup(g, 'zhouyi', 0); await EP._cup(g, 'anai', 0, .5); hand(g, 'anai', 'pot', 2); if (!p) return; p.visible = false; T.wait(2).then(() => { p.visible = true; return T.wait(.8) }).then(() => { if (g.stage.find('anai')?.char?.clip?.name === 'sit') EP._cup(g, 'anai', 1) }) },
  async ep_mem(g) { // 今年三月。她穿着棉袄，坐在那块牌子底下
    const T = stagecraft(g), e = T.eng; if (T.fast) return; await g.ui.fade('out', .5); buildMem(); E.mem.visible = true; for (const a of [E.gran, E.desk]) a.visible = a.obj.visible = true; E.busy.visible = E.busy.obj.visible = false; E.gran.teleport(MX + .35, -1.72, .15); E.gran.play('sit', { loop: true, seat: .42 }); E.gran.char.face('normal'); E.gran.char.look?.({ x: MX - 2.6, y: 1.3, z: -2.6 }); E.desk.play('idle', { loop: true }); E.desk.char.face('laugh'); E.L.intensity = 1.3
    e.setGrade({ saturation: .62, exposure: 1.05, warmth: .02 }, .01); T.cut({ x: MX - .9, y: .5 - low(), z: -1.4 }, { dist: fitDist(e, 5, 8), pitch: 20 }); T.cam({ x: MX - .5, y: .45 - low(), z: -1.3 }, { dist: fitDist(e, 4.2, 7), pitch: 20, time: 8 }); await T.wait(.3); await g.ui.fade('in', .7)
  },
  ep_pass(g) { // 一个下午，他从她跟前过了三回。地上那块太阳从左边挪到右边
    const T = stagecraft(g), a = E.gran; if (T.fast || !E.mem) return; E.desk.char.face('normal'); T.cam({ x: MX + .2, y: .4 - low(), z: -.9 }, { dist: fitDist(T.eng, 3.6, 6), pitch: 20, time: 3 }); T.tween(8.2, k => { E.win.position.x = lerp(-4, 3.4, k) }, x => x); (async () => { for (let i = 0; i < 3; i++) { const go = memWalk(T, i % 2 ? -4.2 : 4.6, i % 2 ? 4.6 : -4.2, 2.05, .15 + i * .12); a.char.look?.(E.busy.obj.position); await go; await T.wait(.7) } E.busy.visible = E.busy.obj.visible = false; a.char.look?.(null) })(); return T.wait(3.4)
  },
  async ep_called(g) { // 她站起来，把信举着；他接着电话走过去，点了点头
    const T = stagecraft(g), a = E.gran, b = E.busy; if (T.fast || !E.mem) return; T.cam({ x: MX + .25, y: .5 - low(), z: -.7 }, { dist: fitDist(T.eng, 2.6, 4.6), pitch: 18, time: 2.6 }); a.play('idle', { loop: true }); slide(T, a, MX + .4, -1.0, .6); a.face(.2); a.char.face('smile'); if (!E.hand) { E.hand = envelope(.72); E.hand.children[0].rotation.x = E.hand.children[1].rotation.x = 0; E.hand.rotation.x = 1.2; E.hand.position.set(0, -.02, .1); a.char.attach?.('handR', E.hand) } E.hand.visible = true; if (a.char.props) delete a.char.props.letter; a.play('give', { loop: true, speed: .012 }); a.char.t = .75; void b; await T.wait(1)
  },
  async ep_shoudao(g) { const T = stagecraft(g), a = E.gran, b = E.busy; if (T.fast || !E.mem) return; b.visible = b.obj.visible = true; b.char.face('tired'); const run = memWalk(T, 5.2, .95, 1.4, -.05).then(() => b.play('nod', {})).then(() => {}); void run; a.char.look?.(b.obj.position); await T.wait(1.9) },
  async ep_past(g) { const T = stagecraft(g), a = E.gran, b = E.busy; if (T.fast || !E.mem) return; b.stop?.(); memWalk(T, .95, -5.2, 2.1, -.05).then(() => { b.visible = b.obj.visible = false }); await T.wait(1.6); a.play('idle', { loop: true }); a.char.face('normal'); a.char.look?.(null); a.face(-.9); T.cam({ x: MX + .3, y: .35 - low(), z: -1 }, { dist: fitDist(T.eng, 4.6, 7.4), pitch: 21, time: 5 }); await T.wait(2.2); E.hand && (E.hand.visible = false); a.face(0); a.play('sit', { loop: true, seat: .42 }); slide(T, a, MX + .35, -1.72, .55); await T.wait(1.2) },
  async ep_back(g) { const T = stagecraft(g), e = T.eng; if (T.fast || !E.mem) return; await g.ui.fade('out', .7); E.mem.visible = false; for (const a of [E.gran, E.busy, E.desk]) a.visible = a.obj.visible = false; E.L.intensity = 0; e.setGrade({ saturation: 1, exposure: 1, warmth: 0 }, .01); EP.ep_env(g, 'table'); EP.ep_shot(g, 'cut'); g.stage.find('zhouyi')?.char.face('sad'); EP.ep_shot(g, 'zy', 4); await T.wait(.8); await g.ui.fade('in', .9) },
  /** 他把信举高了，挡住了脸；放下来 */
  ep_sheet(g, up) { // 先在胸前看；再举高，挡在脸前面一掌远。两只手一直捏着两边
    const T = stagecraft(g), p = g.eng.player, s = E.sheet; if (!s) return; if (T.fast) return void (s.visible = false)
    if (up === '1') { E.held = 0; E.h2?.drop(); if (E.env) { E.env.visible = true; E.env.scale.setScalar(1); E.env.position.set(3.83, .53, .12); E.env.rotation.set(0, .25, 0) }
      s.visible = false; EP._sitTalk(p); p.char.face('smile'); const LOW = { w: .135, y: -.06, z: .225, tilt: -.62, up: .07, out: .05, turn: 0, look: 12 }, H = E.h2 = holdTwo(p, s, { ...LOW }); s.visible = true; s.scale.setScalar(.92)
      return T.tween(.7, k => { H.k = k }).then(() => T.wait(1.3)).then(() => T.tween(1.6, k => { const L = (a, b) => lerp(a, b, k); Object.assign(H.o, { w: L(LOW.w, .125), y: L(LOW.y, .255), z: L(LOW.z, .235), tilt: L(LOW.tilt, -.12), up: L(LOW.up, .05), out: L(LOW.out, .078), look: L(12, 16) }) })) }
    const H = E.h2; if (!H) return void (s.visible = false); const o = { ...H.o }; return T.tween(1.4, k => { Object.assign(H.o, { y: lerp(o.y, -.13, k), tilt: lerp(o.tilt, -1.2, k), up: lerp(o.up, .02, k) }) }).then(() => { s.visible = false; H.drop(); E.h2 = null; p.char.look?.(null) })
  },
  ep_tremble(g) { const T = stagecraft(g), p = g.eng.player, o = p.char.obj; if (T.fast) return; let t = 0; T.sfx('cloth', { vol: .25 }); return T.tween(4.2, (k, dt) => { t += dt; const a = Math.sin(Math.min(1, k) * 3.14); o.rotation.x = .05 * a; o.position.y = .006 * a * Math.max(0, Math.sin(t * 7.5)) }, x => x).then(() => { o.rotation.x = 0; o.position.y = 0 }) },
  async ep_wash(g) { // 站起来，把三只茶碗洗了
    E.sipOff?.(); E.sipOff = null; for (const k in E.cups) E.cups[k]?.drop(); E.cups = {}; const T = stagecraft(g), p = hold(g, 'zhouyi'), c = g.stage.find('mao_zhouer') || g.eng.npcs.get('mao_zhouer'), q = [1.671, 1.429]; E.h2?.drop(); if (E.env) E.env.visible = false; if (c) { c.unhold?.(); c.yOff = 0; Promise.resolve(T.fast ? c.teleport(p.x - .35, p.z + .5, .8) : g.stage.ghost(c, { x: p.x - .35, z: p.z + .5, face: .8 })).then(() => c.play('sleep', { loop: true })) } p.play('idle', { loop: true }); p.char.look?.(null); p.char.face('normal'); if (T.fast) return void p.teleport(q[0], q[1], .0); T.cam({ x: 1.75, y: .42 - low() * .5, z: 1.3 }, { dist: fitDist(T.eng, 2.4, 4.4), pitch: 25, time: 2 }); await Promise.race([p.moveTo(q[0], q[1], { speed: 1.6 }), T.wait(2.6)]); p.stop(); p.teleport(q[0], q[1], -.87); EP._wash(g, p); await T.wait(1.8)
  },
  /** 一只一只洗：碗拿在胸前，在盆里转两圈，提起来，扣在架子边上 */
  async _wash(g, p) {
    const T = stagecraft(g), C = ['zhouyi', 'xiaoman', 'anai'].map(k => E.ctx.teaCups?.[k]).filter(Boolean), W = E.washing = {}, spot = i => { const a = -.87, x = .3, z = -.14 + i * .14; return new THREE.Vector3(1.35 + x * Math.cos(a) + z * Math.sin(a), .5, 1.7 - x * Math.sin(a) + z * Math.cos(a)) }, set = (c, i) => { c.position.copy(spot(i)); c.position.y += .068; c.rotation.set(3.1416, 0, 0) }
    C.forEach((c, i) => { c.visible = i > 0; if (i) { c.position.copy(spot(i)); c.rotation.set(0, 0, 0) } })
    for (let i = 0; i < C.length && !W.stop; i++) {
      const c = C[i]; c.visible = true; p.char.look?.(null); const H = holdTwo(p, c, { w: .082, y: -.045, z: .285, tilt: .5, up: .0, out: .02, turn: 0, look: 14 }); if (!H) break; W.H = H; H.k = i ? 0 : 1
      T.sfx('pour', { vol: .3, rate: 1.1 }); await T.tween(.35, k => { H.k = Math.max(H.k, k) })
      await T.tween(1.5, k => { const a = k * 12.6; H.o.y = -.045 + .02 * Math.sin(a); H.o.w = .082 + .012 * Math.cos(a); H.o.turn = .5 * Math.sin(a) }, x => x)
      await T.tween(.4, k => { H.o.y = lerp(-.045, .08, k); H.o.tilt = lerp(.5, 1.2, k) }); if (W.stop) break; H.drop(); W.H = null; const f = c.position.clone(), t = spot(i); t.y += .068; T.sfx('cup', { vol: .3 }); c.rotation.set(1.2, 0, 0); await T.tween(.35, k => { c.position.lerpVectors(f, t, k); c.rotation.x = lerp(1.2, 3.1416, k) })
    }
    W.H?.drop(); C.forEach((c, i) => { c.visible = true; set(c, i) })
  },
  ep_xm(g) { if (E.washing) E.washing.stop = 1; const T = stagecraft(g), x = hold(g, 'xiaoman'), p = hold(g, 'zhouyi'); if (!x) return; x.visible = x.obj.visible = true; x.stop(); if (T.fast) x.teleport(1.35, -.35, .9); else { x.teleport(.35, -1.05, 1); x.moveTo(1.35, -.35, { direct: true, speed: 1.8 }).then(() => x.lookAt(p)) } p.play('idle', { loop: true }); p.lookAt(x); x.lookAt(p); void T },
  async ep_leave(g) { // 阿奶先起身；小满走到一半，又回来，把周二搁在他膝盖上
    const T = stagecraft(g), a = hold(g, 'anai'), x = hold(g, 'xiaoman'), p = g.eng.player; if (T.fast || !a || !x) return void g.mapDef.calls.cat_lap(g); E.sipOff?.(); E.sipOff = null; for (const id of ['zhouyi', 'xiaoman', 'anai']) EP._cup(g, id, 0); EP.ep_shot(g, 'all', 3); await T.wait(.6); a.play('idle', { loop: true }); if (E.ctx.teaPot) E.ctx.teaPot.visible = false; hand(g, 'anai', 'pot', 9, 'keep'); a._keep = x._keep = true; a.moveTo(.9, -1.5, { speed: 1.2 }); const c = g.eng.npcs.get('mao_zhouer'); if (c) { c.unhold?.(); c.yOff = 0; c.moveTo(2.75, 1.95, { speed: 2.6 }) } await T.wait(1.5);   // 周二自己先溜达过来
    x.play('idle', { loop: true }); await Promise.race([x.moveTo(4.6, 1.35, { direct: true, speed: 1.7 }).then(() => x.moveTo(2.4, 1.5, { direct: true, speed: 1.7 })), T.wait(4)]); x.stop(); x.face(.5); let off = null; if (c) { if (Math.hypot(c.x - x.x, c.z - x.z) > .9) await g.stage.ghost(c, { x: 2.75, z: 1.95 }); c.stop?.(); x.lookAt(c); await T.wait(.35); hand(g, 'xiaoman', 'none', 6); c.solid = c.on = false; let k = 0; const x0 = c.x, z0 = c.z; off = T.eng.onUpdate(dt => { k = Math.min(1, k + dt * 2.6); const s = Math.sin(x.angle), q = Math.cos(x.angle), e = k * k * (3 - 2 * k); c.x = lerp(x0, x.x + s * .27, e); c.z = lerp(z0, x.z + q * .27, e); c.yOff = .4 * e; c.angle = c.want = x.angle + 1.57; c.vel = 0 }) } await T.wait(.8); await Promise.race([x.moveTo(p.x + .15, p.z + .72, { direct: true, speed: 1.5 }), T.wait(1.6)]); x.stop(); x.lookAt(p); hand(g, 'xiaoman'); await T.wait(.6); off?.(); g.mapDef.calls.cat_lap(g); T.sfx('cat_purr', { vol: .5 }); await T.wait(1.2); x.moveTo(.8, -1.2, { speed: 1.7 }); await T.wait(2)
  },
  /** 最后一场：灯下，柜台后面，她抬头看着屏幕外面 */
  ep_you(g, k) {
    const T = stagecraft(g), a = hold(g, 'anai'); if (!a) return; a._keep = true; const S2 = { x: -4.6, y: .62 - low() * .3, z: -2.3 }, sh = (w, m, p, t) => T.cam({ ...S2 }, { dist: fitDist(T.eng, w, m), pitch: p, time: t })
    if (k === 'in') { a.teleport(-4.6, -2.72, 0); a.yOff = .2; a.char.face('normal'); a.char.look?.({ x: -4.6, y: .9, z: -1.9 }); if (!E.blank) { E.blank = lump([[G.box(.3, .006, .38), '#cdbf9e'], [G.cyl(.009, .009, .24, 7), '#c8402f', { p: [.23, .012, 0], r: [1.57, 0, .2] }]]); E.blank.position.set(-4.6, .99, -1.98); E.ctx.scene.add(E.blank) } E.blank.visible = true; T.cut({ ...S2 }, { dist: fitDist(T.eng, 4.2, 7), pitch: 24 }); return void sh(2.5, 4.6, 20, 7) }
    if (k === 'look') { const c = T.eng.cam.camera?.position; a.char.look?.(c ? { x: a.x, y: 1.6, z: a.z + 5 } : null); sh(1.9, 3.8, 17, 4); return T.wait(1).then(() => a.char.face('smile')) }
    if (k === 'done') { if (E.blank) E.blank.visible = false; a.play('nod', {}); a.char.face('content'); return T.wait(.6) }
  },
  ep_clear() { E.h2?.drop(); if (E.sheet) E.sheet.visible = false; if (E.env) E.env.visible = false },
}


const shots = (T, tab) => (k, sec) => { const [x, y, z, w, min, pitch, time] = tab[k], o = { dist: fitDist(T.eng, w, min), pitch, time: +sec || time }, p = { x, y: y - low() * 1.15 + (T.eng.nav.heightAt(x, z) || 0), z }; return sec === 'cut' ? T.cut(p, o) : void T.cam(p, o) }

// ═════════ 走的前一天晚上：两张桌子拼起来 ═════════
const FS = { wide: [4.4, .1, .2, 6.4, 10, 30, 3], sufen: [4.1, .5, -1, 2.3, 4.4, 20, 1.6], boss: [5.75, .75, -1.6, 2, 4, 19, 1.8], dapeng: [6.5, .5, -.2, 2.2, 4.2, 21, 1.5], lu: [2.2, .3, .7, 3.2, 5.2, 24, 1.4], akun: [6.6, .45, .5, 2, 4, 20, 1.5], anai: [4.75, .55, -1, 2, 3.9, 19, 1.5], dish: [3.62, .8, .2, 1.3, 2.35, 50, .01], dish2: [5.15, .8, .2, 1.3, 2.35, 50, 5.5], dish3: [5.84, .85, .28, .95, 1.9, 48, 1.6], zy: [2.35, .5, .1, 1.9, 3.9, 21, 1.6], door: [.35, .4, -1, 3, 5.2, 22, 1.8], box: [.3, .3, -.95, 2, 4, 26, 1.8], luo: [7.2, .4, 1.2, 2.4, 4.4, 22, 1.8], bowl: [4.45, .82, 1.12, .8, 2.1, 44, 3], pair: [2.5, .5, -.35, 2, 4, 20, 1.8], nm: [5.2, .5, 1.2, 2.4, 4.4, 24, 1.5] }
Object.assign(EP, {
  fe_shot(g, k, sec) { return shots(stagecraft(g), FS)(k, sec) },
  fe_place(g) { const l = hold(g, 'luyiming'); if (l) { l._seat = { x: l.x, z: l.z, a: l.angle }; l.stop(); l.play('idle', { loop: true }); l.teleport(.2, -2.7, .6) } { const s = g.stage.find('sufen'); if (s) { s._home = { x: s.x, z: s.z, a: s.angle }; s.teleport(s.x, s.z - .42, s.angle); hand(g, 'sufen', 'dish', 900, 'keep'); s.play('give', { loop: true, speed: 0 }); if (s.char) s.char.t = .9 } }   /* 素芬端着一盘菜 */ g.eng.setGrade({ exposure: 1.38, warmth: .09 }, .01); EP.fe_shot(g, 'wide', 'cut') },
  async fe_lu(g) { // 真的来了，跑着的
    const T = stagecraft(g), l = hold(g, 'luyiming'), s = l?._seat; if (!l || !s) return; if (!T.fast) { l.char.face('surprised'); await Promise.race([l.moveTo(1.5, .9, { run: true, direct: true }).then(() => l.moveTo(s.x - .3, s.z + .3, { run: true, direct: true })), T.wait(2.6)]) } l.stop(); l.teleport(s.x, s.z, s.a); l.play('sit', { loop: true, seat: .42 }); l.char.face('smile')
  },
  fe_door(g) { // 罗总站在外头，提着一箱东西
    const l = hold(g, 'luozong'); if (!l) return; l._keep = true; l.char.face('normal'); const b = E.crate = lump([[G.box(.42, .3, .3), '#a8845a', { p: [0, 0, 0] }], ...[-.11, .11].flatMap(x => [[G.box(.16, .03, .2), '#d9b27a', { p: [x, .17, 0] }], [G.box(.02, .1, .02), '#8a5c38', { p: [x - .06, .22, .07], r: [.3, 0, 0] }], [G.box(.02, .1, .02), '#8a5c38', { p: [x + .06, .22, -.07], r: [-.3, 0, 0] }]])]); l.char.attach?.('chest', b); b.position.set(0, -.2, .27); stagecraft(g).sfx('door_open', { vol: .4 })
  },
  async fe_xm(g) { // 小满放下筷子，走过去，低头看那个箱子
    const T = stagecraft(g), x = hold(g, 'xiaoman'), l = g.stage.find('luozong'); if (!x || T.fast) return; x._seat = { x: x.x, z: x.z, a: x.angle }; x._idle ??= x.idle; x.setIdle('idle'); x.play('idle', { loop: true }); const D = { direct: true, speed: 2.2 }; await Promise.race([x.moveTo(2.2, -1.5, D).then(() => x.moveTo(.68, -.95, D)), T.wait(3)]); x.stop(); x.lookAt(l); x.char.look?.({ x: l.x, y: .5, z: l.z }); await T.wait(.3)
  },
  fe_back(g) { const x = g.stage.find('xiaoman'), a = g.stage.find('anai'); if (!x || !a) return; x.char.look?.(null); x.lookAt(a) },
  async fe_luo(g) { // 坐在最边上，膝盖顶着下巴
    const T = stagecraft(g), l = hold(g, 'luozong'), x = hold(g, 'xiaoman'), s = x?._seat; { const f = g.stage.find('sufen'); if (f) { handOff(g, 'sufen'); f.setIdle('idle'); f.unhold(); if (f._home) { f.teleport(f._home.x, f._home.z, f._home.a); f._home = null } } } if (E.crate) { E.crate.removeFromParent(); E.crate.position.set(-.05, .16, -.55); E.ctx.scene.add(E.crate) } if (s) { const f = () => { x.stop(); x.teleport(s.x, s.z, s.a); if (x._idle) x.setIdle(x._idle); x.play('sit', { loop: true, seat: .42 }) }; T.fast ? f() : Promise.race([x.moveTo(s.x - .5, s.z - .45, { direct: true, speed: 2.2 }), T.wait(2.6)]).then(f) } if (!l) return; if (!T.fast) await Promise.race([l.moveTo(1.2, 2.35, { speed: 2.3 }).then(() => l.moveTo(7.9, 2.3, { speed: 2.6 })), T.wait(4.6)]); l.stop(); l.teleport(7.7, 1.5, -.95); l.play('sit', { loop: true, seat: .27 })
  },
  fe_bowl(g) { // 雨落进那只空碗里：一圈，一圈，一圈
    const T = stagecraft(g); if (T.fast) return; const r = mesh(new THREE.PlaneGeometry(.17, .17).rotateX(-Math.PI / 2), shader({ transparent: true, depthWrite: false, u: { k: { value: 0 } }, v: 'varying vec2 vU;', vm: 'vU=uv*2.-1.;', f: 'varying vec2 vU; uniform float k; void main(){ float r=length(vU); float a=smoothstep(.12,.0,abs(r-k*.9))+.6*smoothstep(.1,.0,abs(r-k*.5)); gl_FragColor=vec4(1.,.92,.75,a*(1.-k)*step(r,.95)); }' }), { renderOrder: 12 }); const b = E.bowl || [4.45, .842, .71]; r.position.set(...b); E.ctx.scene.add(r); (async () => { for (let i = 0; i < 3; i++) { T.sfx('drip', { vol: .55, rate: 1.25 + i * .06 }); await T.tween(1.1, k => { r.material.uniforms.k.value = k }, x => x); await T.wait(.35) } r.removeFromParent() })(); return T.wait(.6)
  },
  /** 第四十二串：大鹏往那只空碗里放了一串乳扇 */
  fe_put(g) { const T = stagecraft(g), b = E.bowl || [4.45, .842, .71], o = lump([[G.cyl(.008, .008, .24, 6), '#b98a52', { p: [0, 0, 0] }], [G.cyl(.034, .028, .13, 9), '#f3dfae', { p: [0, .05, 0] }], [G.cyl(.022, .022, .14, 8), '#c0455a', { p: [0, .05, 0] }]]); o.rotation.set(.5, 0, -1.05); E.ctx.scene.add(o); const d = g.stage.find('dapeng'); d?.lookAt?.({ x: b[0], z: b[2] }); T.sfx('cup', { vol: .4 }); return T.tween(.6, k => o.position.set(b[0] - .02, b[1] + .05 + .3 * (1 - k), b[2])) },
  fe_pair(g) { const x = hold(g, 'xiaoman'), p = hold(g, 'zhouyi'); if (!x) return; x.lookAt(p); p.lookAt(x); x.char.face('normal') },
})

// ═════════ 南门：走的那天早上 ═════════
const LV = { all: [26.6, .2, .3, 5, 8, 27, 3], dp: [26.3, .45, .95, 2.4, 4.4, 21, 1.6], akun: [26.2, .45, 1.6, 2.4, 4.4, 21, 1.6], anai: [26.9, .45, -.1, 2.2, 4.1, 20, 1.6], back: [24.6, .3, .4, 5.4, 8.2, 26, 2.6], lone: [21.9, -.1, .6, 3.6, 6, 23, 3], sign: [30.5, .5, -1.15, 2.6, 4.2, 20, .01], trike: [28, .3, .2, 3.8, 6.2, 24, 2] }
export const LEAVE = {
  lv_shot(g, k, sec) { return shots(stagecraft(g), LV)(k, sec) },
  lv_place(g) { g.eng.setGrade({ exposure: 1, warmth: 0 }, .01); const put2 = (id, x, z, f) => { const a = hold(g, id); if (a) { a.stop(); a.teleport(x, z, f); a._keep = true } }; put2('zhouyi', 27.3, .55, -1.57); put2('dapeng', 25.95, .95, 1.4); put2('akun', 25.7, 2, 1.1); put2('anai', 26.35, -.75, .95); put2('xiaoman', 28.5, .2, -1.4); LEAVE.lv_shot(g, 'sign', 'cut') },
  lv_give(g, id) { const T = stagecraft(g), a = hold(g, id), p = hold(g, 'zhouyi'); if (!a) return; p.lookAt(a); a.lookAt(p); hand(g, id, 'rushan', 1.8); T.sfx('cloth', { vol: .4 }); return T.wait(.8) },
  async lv_bag(g) { const T = stagecraft(g), a = hold(g, 'anai'), p = hold(g, 'zhouyi'); if (!T.fast) { await Promise.race([a.moveTo(26.45, .3, { direct: true, speed: 1.8 }), T.wait(1)]); a.stop() } p.lookAt(a); a.lookAt(p); hand(g, 'zhouyi'); T.sfx('cloth', { vol: .5 }); return T.wait(.8) },
  lv_stool(g) { const T = stagecraft(g), a = hold(g, 'anai'), p = hold(g, 'zhouyi'), st = lump([[G.box(.035, .30, .03), '#a87a4c', { p: [0, 0, .03] }], [G.box(.035, .30, .03), '#a87a4c', { p: [0, 0, -.03] }], [G.box(.045, .06, .10), '#c8583f', { p: [0, .12, 0] }], [G.box(.045, .06, .10), '#f1ead9', { p: [0, .06, 0] }]]); hand(g, 'anai'); return T.wait(.7).then(() => { p.char.attach?.('chest', E.gift = st); st.position.set(-.05, -.12, .19); st.rotation.set(0, .2, 1.1); T.sfx('wood', { vol: .5 }); p.char.face('surprised') }) },
  async lv_go(g) { // 她转身就走，一次都没有回头。走到巷口，拿袖子擦了一下脸
    const T = stagecraft(g), a = hold(g, 'anai'), p = hold(g, 'zhouyi'); if (!a) return; p.char.face('sad'); a._keep = true; if (T.fast) return; const go = (x, z) => a.moveTo(x, z, { direct: true, speed: 2.7 }); LEAVE.lv_shot(g, 'back'); await Promise.race([go(24.6, -.2), T.wait(1.6)]); LEAVE.lv_shot(g, 'lone'); await Promise.race([go(22.3, -.3), T.wait(2)]); a.stop(); a.face(-1.57); await T.wait(.5); a.play('cry', { loop: true }); await T.wait(.6)
  },
  async lv_gone(g) { E.gift?.removeFromParent(); E.gift = null; const T = stagecraft(g), a = hold(g, 'anai'); if (!a || T.fast) return; a.play('idle', { loop: true }); await T.wait(.5); a.moveTo(19.4, -.35, { direct: true, speed: 2.6 }).then(ok => ok && a.moveTo(16.2, -.1, { direct: true, speed: 2.6 })); await T.wait(2.2) },
}
