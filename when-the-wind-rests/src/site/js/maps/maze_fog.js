// 纸境·云雾径（第三章）。核心：越走雾越浓，站着不动雾才散。
//   一 松林：三岔口，站住才看得见雪上的光脚印      二 羊道：跟着数走；星石：站住记住哪些是真的
//   三 木头人：钟声一响，三个人一起停；钟在哪边，路就在哪边
// 雾本身是引擎的 uEnv[19]（围着主角的一圈），这里每帧按"站了多久"推它。平面图和答案在 _fog_logic.js
import { THREE, S, setFlag, G, lerp, clamp, ss, ease, tuneTod, onLeave, tween, sfx, panel, text, rngOf } from './_ch3.js'
import { ENV, E, ENV_GLSL, noiseTex } from '../engine/globals.js'
import { card, cardChar, folkNpc, chest, chestRules, hints, rest, skits, hookFoes, say } from './_maze.js'
import { folk } from './_folk.js'
import './_fog_folk.js'
import { paper } from '../art/index.js'
import { TROOPS } from '../data/troops.js'
import { sdf, SHEEP, sheepRight, PADS, padPos, isReal, hasPad, GATES, BELL, CHECK } from './_fog_logic.js'

let M = null                                                       // 这张图活着时的状态
const V = E.veil, f = k => S.flags[k] || 0
const CPS = [{ x: 0, z: 55.2 }, { x: 2.8, z: 20.6 }, { x: 0, z: -9.2 }, { x: 0, z: -26 }, { x: 0, z: -35.8 }, { x: 0, z: -62.4 }]
const cp = n => { if (f('c3f_cp') >= n) return; setFlag('c3f_cp', n); def.spawns.start = { ...CPS[n], face: 'n' }; if (n > 1) G().world.autosave() }

const POINTS = { in_zy: { x: 0, z: 51.4, face: 'n' }, in_xm: { x: -1, z: 52.5, face: 'n' }, in_yun: { x: 1.1, z: 52.6, face: 'n' }, boss: { x: 0, z: -76, y: 1.6 }, boss_zy: { x: -1.2, z: -70.6, face: 'n' }, boss_xm: { x: 1.1, z: -70.2, face: 'n' }, boss_yun: { x: 3, z: -70.8, face: 'n' }, boss_lu: { x: .3, z: -72.6, face: .3 }, calls: { x: 0, z: 24.4 }, calls_zy: { x: -1, z: 26.6, face: 'n' }, calls_yun: { x: -2.5, z: 27.2, face: 'n' }, sheep_yun: { x: 1.9, z: 14.3, face: -2.6 }, calls_xm: { x: .7, z: 27, face: 'n' }, sheep: { x: .4, z: 12.2 }, sheep_zy: { x: -1.1, z: 13.2, face: 'n' }, sheep_xm: { x: -2.2, z: 12.6, face: 'n' }, seat_cam: { x: 0, z: -31.8 }, seat_zy: { x: -.45, z: -31.55, face: 's' }, seat_xm: { x: .45, z: -31.55, face: 's' }, seat_yun: { x: 1.75, z: -31.4, face: 's' }, xm_away: { x: .7, z: -65.6, face: 'n' }, yun_away: { x: -2.6, z: -60.6, face: 'n' }, xm_front: { x: .5, z: -35.4, face: 'n' }, dad: { x: 1.6, z: 25 }, boss_low: { x: 0, z: -74.6, y: 1.2 }, xm_zy: { x: -.3, z: -62.6, face: 'n' } }

const def = {
  id: 'maze_fog', name: '云雾径', maze: true, noTravel: true, battleBg: 'paper:雪', size: [60, 142], center: [0, -10], seed: 41,
  tod: 'paper:雪', wind: [.1, 0, .12], music: 'maze_fog', amb: 'paper', camera: { dist: 17, pitch: 38, horizon: .3 }, bounds: null,
  spawns: { default: { x: 0, z: 55.2, face: 'n' }, start: { x: 0, z: 55.2, face: 'n' } }, points: POINTS,

  build(ctx) {
    const { eng } = ctx; hookFoes(eng); tuneTod(ctx, { 'paper:雪': { fogDen: .0032, fogStart: 30, mist: .12, light: [226, 40], sunSize: 0, vignette: .1 } }); eng.setTimeOfDay('paper:雪')
    def.spawns.start = { ...CPS[f('c3f_cp')], face: 'n' }
    const here = M = { open: 0, far: 0, still: 0, force: null, foes: [], t: 0, zone: '', bell: 0 }; onLeave(ctx, () => { ENV.fill(0, V, V + 4); if (M === here) M = null; G().audio.setLayers?.(99); G().audio.setMuffle?.(S.muffle || 0, .5) })
    terrain(ctx); backdrop(ctx); woods(ctx); sheepRoad(ctx); starStones(ctx); restStop(ctx); plaza(ctx); bossField(ctx); trailMarks(ctx); mobs(ctx); fogDriver(ctx); rings(ctx); glimpses(ctx); helpers(ctx)
  },

  on: {
    enter: { scene: 'ch3_maze_in', if: '!c3_maze_in', once: false },
    trigger: {
      calls: { scene: 'ch3_maze_calls', if: 'c3_maze_in' }, sheep: { scene: 'ch3_maze_sheep', if: 'c3_maze_in' }, bench: { scene: 'ch3_maze_bench', if: 'c3_maze_in && !c3_maze_bench' },
      xiaoman: { scene: 'ch3_maze_xiaoman', if: 'c3_maze_bench && !c3_maze_xm' }, boss: { scene: 'ch3_boss_pre', if: 'c3_maze_xm && !c3_boss', once: false },
      ex0: { do: g => pickSheep(g, 0), once: false }, ex1: { do: g => pickSheep(g, 1), once: false }, ex2: { do: g => pickSheep(g, 2), once: false },
      gate0: { do: g => pickGate(g, 0), once: false }, gate1: { do: g => pickGate(g, 1), once: false }, gate2: { do: g => pickGate(g, 2), once: false },
      gap: { do: g => { say('桥断了。对面看得见，过不去'); return g.eng.player.moveTo(0, 39.2) }, once: false },
    },
    interact: {
      ...chestRules(['f1', 'f2', 'f3', 'f4', 'f5']),
      fire: { do: (g, it) => rest(g, M.seat, '炉子上坐着一壶茶。旁边的牌子写着：歇着，不计分。'), once: false },
      sign1: g => narr(g, ['路牌上写着三个方向，三个都叫"前方"。', '底下有人用铅笔补了一行小字：看地上。']),
      sign2: g => narr(g, ['轮休表。周一到周日，每一格都写着：跳。']),
      sign3: g => narr(g, ['过桥须知。一，看清楚再走。二，看清楚就是站着看。', '三，掉下去也不要紧，底下是云。']),
      sign4: g => narr(g, ['一、二、三，木头人。', '小字：本项目由审计部监督。睁眼期间，任何努力都会被发现。']),
      clock1: g => narr(g, ['打卡钟。指针走一格，退一格，再走一格。']),
      scope: g => narr(g, ['往回看，来的路已经没有了。', '（周逸）：走过的地方，也没看清楚过。']),
    },
  },

  calls: {
    fog_clear: async () => { M.force = 1; sfx('gust', { vol: .3 }); await tween(2.6) }, fog_thick: async () => { M.force = -1; if (G().opts.fast) return; await tween(1.6) }, fog_half: async () => { M.force = .32; await tween(1.8) },
    fog_free: () => { M.force = null; M.still = 0 },
    calls_turn: g => { M.ring && (M.ring.turn += 1.257); sfx('phone_ring', { vol: .4 }) },
    bench_gone: async g => { const b = M.benchObj; if (!b) return; g.eng.fx.burst('paper', { x: b.position.x, y: .6, z: b.position.z }, { n: 26 }); sfx('paper_fly'); await tween(.5, k => b.scale.setScalar(Math.max(.01, 1 - k))); b.visible = false; M.benchRm?.() },
    boss_down: bossDown,
  },
}
export default def
if (typeof window !== 'undefined') window.__fog = () => ({ red: M?.wm && ['warn', 'red'].includes(M.wm.st), open: M?.open, zone: M?.wm?.line, caught: M?.wm?.caught })   // 自动试玩脚本用
const narr = async (g, L) => { for (const t of L) { const m = t.match(/^（周逸）：(.*)/); m ? await g.ui.dialog.say({ who: '周逸', id: 'zhouyi', expr: 'normal', text: m[1], inner: true }) : await g.ui.dialog.narrate(t) } await g.ui.dialog.close() }

// ═════════════════════ 雾 ═════════════════════
function fogDriver(ctx) {
  const { eng } = ctx, m = M; ENV[V] = 2.4; ENV[V + 1] = 1.6; ENV[V + 2] = 1; let lay = -1
  ctx.onUpdate((dt, t) => {
    const g = G(), p = eng.player, talk = g.story.running, sp = p.actual || 0, moving = !talk && (p.moving || sp > .25); m.t += dt
    m.still = moving ? 0 : m.still + dt; m.moving = moving; m.run = moving && p.running
    if (m.force !== null) m.open += (Math.max(0, m.force) - m.open) * (1 - Math.exp(-dt * 2.2))
    else if (talk) m.open += (.8 - m.open) * (1 - Math.exp(-dt * 1.6))
    else if (moving) m.open = Math.max(0, m.open - dt * (m.run ? .72 : .36)); else if (m.still > .1) { if (m.still - dt <= .1 && m.open < .55) pulse(m); m.open = Math.min(1, m.open + dt * (1.75 * (1 - m.open) + .28)) }
    // 站得久一点，连远处的山都出来
    const full = m.force === 1 || (m.force === null && m.open > .97 && m.still > .9); m.far = clamp(m.far + dt * (full ? .7 : -1.6))
    const k = ease(clamp(m.open)); ENV[V] = m.force === -1 ? lerp(ENV[V], .75, 1 - Math.exp(-dt * 3)) : lerp(1.9, 14.5, k); ENV[V + 1] = lerp(1.7, 8, k); ENV[V + 2] = 1 - .97 * ease(m.far)
    // 星石那一段镜头抬高一点，好看清一格一格
    const up = onStones(p.z) || (p.z < -7 && p.z > -12) ? 1 : 0; m.up = (m.up ?? up) + (up - (m.up ?? up)) * (1 - Math.exp(-dt * 1.8)); eng.cam.base.pitch = 38 + 15 * m.up; eng.cam.base.horizon = .3 - .12 * m.up; eng.cam.base.dist = 17 - 1.5 * m.up
    m.see = k; for (const u of m.reveal) u.value = ss(.35, .95, m.open) * (moving ? clamp(m.open * 1.2 - .2) : 1)
    const L = 1 + Math.round(k * 3); if (L !== lay) { lay = L; g.audio.setLayers?.(L); g.audio.setMuffle?.((1 - k) * .28, .8) }          // 站住了，音乐也跟着清楚
  })
}
/** 站住的一瞬间：脚下一圈墨环推出去，雾跟着退；连着站住，音一个比一个高 */
function pulse(m) { m.beat = m.moveT > 6 ? 0 : ((m.beat ?? -1) + 1) % 6; m.pr = 0; m.rx = G().eng.player.x; m.rz = G().eng.player.z; sfx('gust', { vol: .22, rate: 1.25 }); sfx('timing_good', { vol: .32, rate: [.75, .84, .94, 1, 1.12, 1.26][m.beat] }) }
function rings(ctx) {
  const R = [0, 1].map(i => { const r = new THREE.Mesh(new THREE.RingGeometry(i ? .965 : .9, 1, 56).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: i ? '#c8402f' : '#3f6f92', transparent: true, opacity: 0, fog: false, depthWrite: false })); r.renderOrder = 7; r.visible = false; ctx.scene.add(r); return r })
  ctx.onUpdate(dt => { const m = M; if (!m) return; m.moveT = m.moving ? 0 : (m.moveT || 0) + dt; if (m.pr === undefined) return; m.pr += dt; R.forEach((r, i) => { const u = (m.pr - i * .12) / .95; r.visible = u > 0 && u < 1; if (!r.visible) return; r.position.set(m.rx, hAt(m.rx, m.rz) + .05, m.rz); r.scale.setScalar(.6 + (1 - (1 - u) ** 2.4) * 11); r.material.opacity = (1 - u) * (i ? .35 : .5) }) })
}
/** 只有站住才肯出来的几样。一动，它们就没了 */
const SEEN = [['rabbit', 1.05, -1.9, 50.2, 5, '一只兔子。它以为你是树', 0], ['deer', 2.5, -5.6, 28.6, 6.5, '一只鹿，从雾里过去了。没有脚步声', 1.1], ['snowman', 1.6, -2.5, 5.4, 5, '一个雪人，挂着工牌', 0], ['cranes', 0, 0, -24.5, 4.5, '一排纸鹤往南飞。领头的回头看了你一眼', 0]]
function glimpses(ctx) {
  const { eng, kit, scene } = ctx, L = SEEN.map(([id, h, x, z, r, text, v], i) => {
    if (f('c3g_' + id)) return null; let o; if (id === 'cranes') { o = new THREE.Group(); for (let k = 0; k < 7; k++) { const c = kit.paperCrane({ s: 1.5, color: k ? 'cream' : 'red' }); c.position.set((k - 3) * 1.15, Math.abs(k - 3) * -.12, Math.abs(k - 3) * .8); c.rotation.y = Math.PI; o.add(c) } } else o = card(folk(id), h, .04)
    o.visible = false; scene.add(o); return { id, o, x, z, r, text, v, t: 0, on: false, i } }).filter(Boolean)
  ctx.onUpdate((dt, t) => {
    const p = eng.player, m = M, g = G(); if (!m || g.story.running || g.mode !== 'explore') return
    for (const q of L) {
      if (q.gone) continue; const near = Math.hypot(p.x - q.x, p.z - q.z) < q.r
      if (!q.on) { if (near && m.still > .75 && m.open > .6 && f('c3_maze_in')) { q.on = true; q.t = 0; q.o.visible = true; if (q.id !== 'cranes') q.o.position.set(q.x, hAt(q.x, q.z), q.z); sfx(q.id === 'cranes' ? 'paper_fly' : 'step_snow', { vol: .5 }) } continue }
      q.t += dt; const k = Math.min(1, q.t * 3)
      if (q.id === 'cranes') q.o.position.set(p.x - 1 + q.t * .5, 4.6 + Math.sin(t * 2) * .15, p.z - 9 + q.t * 2.6)
      else { q.o.scale.set(k, k * (1 + Math.max(0, .5 - q.t) * .5), 1); if (q.v) { q.o.position.x += q.v * dt; q.o.position.y = Math.abs(Math.sin(q.t * 4)) * .06 } if (q.id === 'rabbit') q.o.position.y = Math.max(0, Math.sin(q.t * 9)) * .16 * (q.t % 2.4 < .7) }
      if (q.t > 1 && !q.saw) { q.saw = 1; setFlag('c3g_' + q.id, 1); say(q.text, 3000); const n = SEEN.filter(s => f('c3g_' + s[0])).length; if (n === SEEN.length) setTimeout(() => { if (M !== m) return; S.money += 66; say('雾里的四样，全看见了。口袋里多了六十六块，不知道谁塞的', 4200); sfx('coin') }, 3800) }
      if ((m.moving && q.t > .5) || q.t > 8) { if (q.id !== 'cranes') eng.fx.burst('paper', { x: q.o.position.x, y: .7, z: q.o.position.z }, { n: 12 }); q.o.visible = false; q.on = false; if (q.saw) q.gone = true }
    }
  })
  // 走在前头的光脚的人：站住时他在脚印尽头慢慢走，一动就找不着了
  const lu = card(folk('lubare'), 1.62, .03); lu.visible = false; scene.add(lu); const P = [[0, 51.5], [0, 46.2], [-7.3, 40.2], [-9.6, 34], [-6, 29.6], [-1.6, 27.4]], seg = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[1] - P[i][1])), len = seg.reduce((a, b) => a + b), at = s => { let i = 0; while (i < seg.length - 1 && s > seg[i]) s -= seg[i++]; const k = clamp(s / seg[i]); return [lerp(P[i][0], P[i + 1][0], k), lerp(P[i][1], P[i + 1][1], k)] }; let s0 = 0, on = false
  ctx.onUpdate((dt, t) => { const p = eng.player, m = M; if (!m || p.z < 27 || p.z > 53 || f('c3_maze_calls') || !f('c3_maze_in')) { lu.visible = false; return }
    if (!m.moving && m.open > .5 && !on) { let b = 0, bd = 99; for (let s = 0; s < len; s += .5) { const q = at(s), d = Math.hypot(q[0] - p.x, q[1] - p.z); if (d < bd) { bd = d; b = s } } if (bd < 4.5 && b < len - 5) { on = true; s0 = b + 3.6 } }
    if (on && m.moving) on = false; lu.visible = on; if (!on) return; s0 = Math.min(len - .5, s0 + dt * .75); const [x, z] = at(s0), n = at(s0 + .3); lu.position.set(x, Math.abs(Math.sin(t * 5)) * .05, z); lu.rotation.z = Math.sin(t * 5) * .05; lu.scale.x = n[0] < x ? -1 : 1 })
}
/** 雾一口把人吞掉，换个地方吐出来 */
async function swallow(g, fn) { const eng = g.eng; eng.player.stop(); sfx('gust', { vol: .5 }); M.force = -1; await g.wait(.45); await g.ui.fade('out', .3); await fn(); eng.cam.snap(); await g.ui.fade('in', .45); M.force = null; M.open = 0; M.still = 0 }

// ═════════════════════ 地形 ═════════════════════
const hAt = (x, z) => { const d = sdf(x, z); let y = 0; if (d > 1.5) y = -Math.min(7, (d - 1.5) * 1.7); return y + (d > .2 && d < 2.4 ? Math.sin(x * 1.7 + z) * .07 + .06 : 0) }
const onStones = z => z < -11.8 && z > -23
function terrain(ctx) {
  const { env, eng, scene } = ctx; ctx.height(hAt); M.reveal = []
  M.dead = new Set()
  ctx.walkable((x, z) => sdf(x, z) < -.12 || (onStones(z) && padWalk(x, z)))
  scene.add(env.makeGround({ layers: ['snow', 'paper', 'gravel'], size: [60, 146], center: [0, -10], seg: .62, splatRes: 2, tint: { snow: '#f2f6f6', gravel: '#9fb4bf' }, splat: (x, z) => { const d = sdf(x, z), n = env.fbm2(x * .4, z * .4, 3, 3); return { snow: 1 + ss(.55, .4, n), paper: ss(.5, .7, n) * .8, gravel: ss(.7, 1.6, d) * .9 + ss(1.6, 2.6, d) } } }))
  // 云海：一层一层的卷云线，慢慢地走
  const m = new THREE.ShaderMaterial({ uniforms: { tN: { value: noiseTex() } }, vertexShader: '#include <common>\nvarying vec3 vW; varying float vD; void main(){ vec3 transformed=position;\n#include <project_vertex>\nvW=envWorld; vD=-mvPosition.z; }',
    fragmentShader: ENV_GLSL + `uniform sampler2D tN; varying vec3 vW; varying float vD; void main(){ vec2 p=vW.xz; float t=eTime*.012; float n=texture2D(tN,p/46.+vec2(t,t*.3)).r*.7+texture2D(tN,p/17.-vec2(t*1.4,0.)).r*.3; float l=n*9.; float e=abs(fract(l)-.5)*2.; float w=fwidth(l)*1.6; float ink=smoothstep(1.-w*1.2,1.,e)*.8*smoothstep(80.,18.,vD); vec3 c=mix(vec3(.80,.87,.90),vec3(.97,.98,.97),fract(l)); c=mix(c,vec3(.28,.45,.58),ink*(.35+.65*smoothstep(.3,.7,texture2D(tN,p/9.).b))); c=envFog(c,vD,vW,vW-cameraPosition); gl_FragColor=vec4(c,1.); }` })
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(420, 420, 40, 40).rotateX(-Math.PI / 2), m); sea.position.y = -2.1; sea.frustumCulled = false; sea.name = 'cloudsea'; scene.add(sea); ctx.onUpdate(() => { sea.position.set(eng.player.x, -2.1, eng.player.z - 40) })
}
/** 层层的纸山：每层一张剪影，刀刻的雪沟，往后越来越淡。跟着人走，留一点视差 */
function backdrop(ctx) {
  const { scene, env, eng } = ctx, root = new THREE.Group(), INK = ['#1f3a4c', '#37596e', '#5c8198', '#8fb0c1', '#bcd1da']; root.name = 'papermountains'
  for (let i = 0; i < 5; i++) {
    const z = [-34, -52, -78, -112, -160][i], w = -z * 2.1, h = [6.8, 10.4, 15.5, 22.5, 32][i], W = 2048, H = Math.round(W * h / w), q0 = .42, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), r = rngOf(31 + i * 7), top = []; const pk = 5 + i
    for (let x = 0; x <= W; x += 8) { let m = 0; for (let k = 0; k < pk; k++) { const px = (k + .5) / pk * W + Math.sin(k * 7.3 + i * 2.1) * 90, w = W / pk * (.62 + .25 * Math.sin(k * 3.1 + i)), h = .5 + .5 * Math.abs(Math.sin(k * 2.7 + i * 1.3)); m = Math.max(m, h * Math.max(0, 1 - Math.abs(x - px) / w)) } top.push([x, H - 16 - m * (H - 44) - (env.fbm2(x * .02, i * 9, 5, 4) - .5) * 34]) }
    c.beginPath(); c.moveTo(0, H); top.forEach(p => c.lineTo(...p)); c.lineTo(W, H); c.closePath(); c.fillStyle = '#eef3f2'; c.fill(); c.save(); c.clip()
    // 背光面整块压墨，受光面一刀一刀刻
    for (let j = 0; j < top.length - 1; j++) { const [x, y] = top[j], s = top[j + 1][1] - y; if (s > .4) { c.fillStyle = INK[i]; c.globalAlpha = .82; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 9, y + s); const L = (60 + r() * 150) * q0; c.lineTo(x + 9 - L * .25, y + L); c.lineTo(x - L * .22, y + L * .9); c.fill(); c.globalAlpha = 1 } }
    c.strokeStyle = INK[i]; for (let j = 0; j < 420; j++) { const q = top[r() * top.length | 0], y = q[1] + 6 + r() * r() * 130, L = 8 + r() * 28, d = r() < .5 ? -.42 : .38; c.lineWidth = .8 + r() * 1.9; c.beginPath(); c.moveTo(q[0], y); c.quadraticCurveTo(q[0] + d * L * .4, y + L * .6, q[0] + d * L, y + L); c.stroke() }
    if (i < 3) for (let j = 0; j < 210; j++) { const x = r() * W, q = top[x / 8 | 0] || top[0], y = Math.max(q[1] + 30, H - 62 + r() * 46), s = (6 + r() * 10) * (1 - i * .2); c.fillStyle = INK[i]; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x, y - s * (2.1 - k * .55)); c.lineTo(x + s * (.3 + k * .16), y - s * (1.1 - k * .55)); c.lineTo(x - s * (.3 + k * .16), y - s * (1.1 - k * .55)); c.fill() } }
    c.restore(); c.strokeStyle = INK[i]; c.lineWidth = 3.6 - i * .4; c.lineJoin = 'round'; c.beginPath(); top.forEach((p, j) => j ? c.lineTo(...p) : c.moveTo(...p)); c.stroke()
    // 山脚沉进云里
    const g = c.createLinearGradient(0, H - 60, 0, H); g.addColorStop(0, '#f1f5f400'); g.addColorStop(1, '#f1f5f4'); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, H - 60, W, 60)
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), new THREE.MeshBasicMaterial({ map: t, alphaTest: .5, color: new THREE.Color().setScalar(.96 - i * .02) })); o.position.set((i % 2 ? 1 : -1) * 6, -3.6 + i * .3, z); o.frustumCulled = false; root.add(o)
  }
  scene.add(root); const sky = env.makeSky({ cirrus: .5 }); sky.material.fragmentShader = sky.material.fragmentShader.replace('gl_FragColor=vec4(c,1.);', 'c=mix(c,eFogCol,uEnv[19].z); gl_FragColor=vec4(c,1.);'); scene.add(sky)
  ctx.onUpdate(() => { root.position.set(eng.player.x * .9, 0, eng.player.z) })
}

// ═════════════════════ 一、松林 ═════════════════════
function woods(ctx) {
  const { kit, rng, scene, eng } = ctx, K = kit.place, T = [[], [], []]
  for (let i = 0; i < 5200 && T[0].length + T[1].length + T[2].length < 190; i++) { const z = lerp(-80, 60, rng()), x = lerp(-24, 24, rng()), d = sdf(x, z); if (d < .55 || d > 3.6 || (onStones(z) && Math.abs(x) < 6) || (z < 5 && z > -5 && z > -4.6 && Math.abs(Math.abs(x) - 4.4) < 3) || (z > -30 && z < -21 && z < -22 && Math.abs(x) < 4.4)) continue; const thick = z > 15 ? 1 : z > -8 ? .5 : .34; if (rng() > thick) continue; let bad = false; for (let k = 1; k < 5; k++) if (sdf(x, z - k) < -.6) bad = true; if (bad && rng() < .86) continue; if (T.flat().some(q => Math.hypot(q.x - x, q.z - z) < 1.25)) continue; T[rng() * 3 | 0].push({ x, z, y: hAt(x, z) - .1, rot: rng() * 6, s: (bad ? .42 : .75) + rng() * .55 }) }
  T.forEach((l, i) => l.length && ctx.add(kit.instanced(kit.paperTree, l, { variants: 1, args: { kind: 'pine', h: [3.4, 4.2, 2.8][i], color: ['indigo', 'cream', 'indigo'][i], seed: i + 1 } }), 0, 0, 0, 1, { y: 0, collide: false }))
  const st = [], at = (o, x, z, r = 0, s = 1, y = 0) => st.push(K(o, x, z, r, y, s))
  at(kit.signpost({ texts: [['前方', 'r'], ['前方', 'l'], ['前方', 'r']] }), 1.9, 45.8); ctx.collider({ type: 'circle', x: 1.9, z: 45.8, r: .2 })
  // 断桥
  at(plank(kit, 3, 1), 0, 35.4, 0, 1, -.06); at(plank(kit, 4, -1), 0, 30.6, 0, 1, -.06); at(kit.paperCloud({ w: 2.4 }), -1.9, 33.6, .2, 1, -1.4); at(kit.paperCloud({ w: 2 }), 2.2, 32.4, -.2, 1, -1.5)
  at(kit.giantPhone({ h: 2.6, text: '412' }), -4.6, 21.2, .4); at(kit.giantPhone({ h: 2.1, text: '在吗' }), 4.5, 20.9, -.4, 1); at(kit.giantBubble({ text: '有空吗' }), 3.7, 26.6, -.3, .8); at(kit.giantClock({ r: 1 }), -13.8, 26, .3)
  for (const [x, z, w] of [[-5.4, 47, 2.6], [5.6, 50.4, 2.2], [13.8, 38, 2.4], [-13, 36.4, 2.6], [4.6, 15.6, 2.2], [-5, 7.6, 2.4]]) at(kit.paperCloud({ w }), x, z, 0, 1, -1)
  const m = kit.mergeStatic(st); m.userData.colliders = m.userData.colliders.filter(c => sdf(c.x, c.z) < .6); ctx.add(m, 0, 0, 0, 1, { y: 0 })
  ctx.interact({ id: 'sign1', x: 1.7, z: 45.9, r: 1.2, h: 1.7, label: '看看', name: '路牌' }); ctx.interact({ id: 'clock1', x: -14.2, z: 27.6, r: 1.2, h: 1.6, label: '看看', name: '打卡钟' })
  // 五个电话围着一个人
  const ring = M.ring = { turn: 0, a: 0, L: [] }; for (let i = 0; i < 5; i++) { const c = card(folk('call' + (i + 1)), 1.72, .04); scene.add(c); ring.L.push(c) }
  const lu = card(folk('paperlu'), 1.45, .02); lu.position.set(0, .05, 22.3); scene.add(lu); let rt = 0
  const dad = new kit.Clay(6); dad.box(.24, .07, .4, { c: '#3a6a9a', l: 'pface', bev: .02 }); dad.quad(.17, .13, { p: [0, .075, -.09], r: [-1.571, 0, 0], c: '#ffe2a0', e: 1.6 }); const dm = dad.build('dadphone'); dm.scale.setScalar(1.5); ctx.add(dm, 1.35, 24.35, -.5, 1, { y: .03, collide: false }); M.dad = dm
  ctx.onUpdate((dt, t) => { if (Math.abs(eng.player.z - 24) < 12) dm.rotation.z = (t % 2.2 < .7) ? Math.sin(t * 60) * .05 : 0 })
  ctx.onUpdate((dt, t) => { if (Math.abs(eng.player.z - 22) > 22) return; ring.a += (ring.turn - ring.a) * (1 - Math.exp(-dt * 2.5)); if ((rt += dt) > 4.2 && !G().story.running) { rt = 0; ring.turn += 1.2566 } ring.L.forEach((c, i) => { const a = ring.a + i * 1.2566 + .942; c.position.set(Math.cos(a) * 2.35, Math.abs(Math.sin(t * 5 + i * 2)) * .05, 22.3 + Math.sin(a) * 1.5); c.rotation.z = Math.sin(t * 5 + i) * .05; c.rotation.y = -Math.cos(a) * .4 }); lu.rotation.z = Math.sin(t * 9) * .012 })
  ctx.collider({ type: 'circle', x: 0, z: 22.2, r: 2.1 })
  ctx.trigger({ id: 'calls', x: 0, z: 26.4, w: 8, d: 3.4 }); ctx.trigger({ id: 'gap', x: 0, z: 37, w: 3, d: 1.4 });
  chest(ctx, { id: 'f1', x: 11.9, z: 33.2, items: { taihua: 2, junzi: 1 }, text: '雪底下埋着一只包裹。寄件人那栏写着：上次来的我。' }); chest(ctx, { id: 'f2', x: -16.2, z: 27.4, items: { mianzhi: 2, songyan: 1 }, money: 12 })
}
const plank = (kit, seed, side) => { const c = new kit.Clay(seed); for (let i = 0; i < 6; i++) c.box(1.9 - (i > 3 ? c.rng() * .8 : 0), .1, .34, { p: [(i > 3 ? (c.rng() - .5) * .6 : 0), (i > 3 ? -.12 * (i - 3) : 0), side * (1 - i * .42)], r: [i > 3 ? side * .2 * (i - 3) : 0, (c.rng() - .5) * .16, 0], c: '#e6b655', l: 'pwood', uv: .6 }); for (const s of [-1, 1]) { c.cyl(.07, .06, 1.1, 6, { p: [s * 1, 0, side * 1], c: '#3a3634', l: 'pwood' }); c.tube([[s * 1, .95, side * 1], [s * 1.02, .7, 0], [s * 1.1, -.2, side * -1.2]], .025, 5, { c: '#d2553f' }) } return c.build('plank') }

/** 只有站住才显出来的记号：光脚印、星星、石头上的卷云 */
function decal(ctx, list, frag, size, { y = .035, n = 1 } = {}) {
  const g = new THREE.PlaneGeometry(size, size * n).rotateX(-Math.PI / 2), k = { value: 0 }; M.reveal.push(k)
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { k }, vertexShader: '#include <common>\nattribute float id; varying vec2 vP; varying vec3 vW; varying float vI; void main(){ vP=uv*2.-1.; vI=id; vec3 transformed=position;\n#include <project_vertex>\nvW=envWorld; }', fragmentShader: ENV_GLSL + `uniform float k; varying vec2 vP; varying vec3 vW; varying float vI; void main(){ vec4 o; ${frag} float rr_=length(vW.xz-ePlayer.xz); o.a*=k*(1.-smoothstep(uEnv[19].x+2.,uEnv[19].x+7.,rr_)); if(o.a<.01) discard; gl_FragColor=o; }` })
  const im = new THREE.InstancedMesh(g, m, list.length), Mx = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0); g.setAttribute('id', new THREE.InstancedBufferAttribute(new Float32Array(list.map((_, i) => i)), 1)); im.frustumCulled = false; im.renderOrder = 6
  im.place = () => { list.forEach((q, i) => im.setMatrixAt(i, Mx.compose(new THREE.Vector3(q.x, (q.y ?? hAt(q.x, q.z)) + y, q.z), Q.setFromAxisAngle(Y, q.r || 0), new THREE.Vector3().setScalar(q.off ? 0 : q.s || 1)))); im.instanceMatrix.needsUpdate = true }; im.place(); ctx.scene.add(im); return im
}
function trailMarks(ctx) {
  // 光着的脚印：陆一鸣自己走过的那条
  const P = [[0, 51.5], [0, 46.2], [-7.3, 40.2], [-9.6, 34], [-6, 29.6], [-1.6, 27.4]], P2 = [[2.6, 21], [2.4, 18.8], [0, 16.2]], L = []
  for (const path of [P, P2]) { let side = 1, acc = 0; for (let i = 0; i < path.length - 1; i++) { const [ax, az] = path[i], [bx, bz] = path[i + 1], d = Math.hypot(bx - ax, bz - az), a = Math.atan2(bx - ax, bz - az); for (let s = acc; s < d; s += .46) { const x = ax + (bx - ax) * s / d, z = az + (bz - az) * s / d; L.push({ x: x + Math.cos(a) * .13 * side, z: z - Math.sin(a) * .13 * side, r: a + Math.PI }); side = -side; acc = s + .46 - d } acc = Math.max(0, acc) } }
  const m = decal(ctx, L, `vec2 p=vP; p.x*=mod(vI,2.)>.5?1.:-1.; float d=length(vec2((p.x+p.y*.10)*2.3,p.y*1.15+.12)); float a=smoothstep(.72,.6,d-.16*smoothstep(0.,.7,-p.y)*0.); for(int i=0;i<5;i++){ float f=float(i); a=max(a,smoothstep(.13-.012*f,.07-.01*f,length(p-vec2(-.30+f*.15,.74-.035*f*f*.6)))); } o=vec4(.80,.24,.16,a*.95);`, .44, { n: 1.1 }); m.name = 'barefoot'
}

// ═════════════════════ 二、羊道 ═════════════════════
function sheepRoad(ctx) {
  const { kit, scene, eng } = ctx, K = kit.place, st = []
  const mk = h => { const c = card(folk('sheep'), h, .05); scene.add(c); return c }
  // 栅栏和计数器：两只羊轮着跳
  for (const x of [-1.2, 1.6]) st.push(K(kit.fence({ len: 2.2 }), x + .4, 10, 0)); const cnt = panel(1.2, .6, 256, (c, w, h) => { c.fillStyle = '#22394a'; c.fillRect(0, 0, w, h); text(c, String(M?.count || 4021), w / 2, h / 2 + 4, h * .62, '#e6b655') }, { frame: '#1c1a1a', foot: 1.15, glow: .3 }); ctx.add(cnt.obj, 3, 10.4, -.3); st.push(K(kit.signpost({ texts: [['轮休', 'r']] }), -2.9, 10.6))
  const J = [mk(.95), mk(.95)]; let jt = 0; M.count = f('c3f_sheep') ? 4022 : 4021
  ctx.onUpdate(dt => { if (Math.abs(eng.player.z - 11) > 20) return; jt += dt; J.forEach((s, i) => { const u = (jt / 3 + i * .5) % 1, x = lerp(-2.6, 3, u), hop = Math.max(0, Math.sin(clamp((u - .3) / .4) * Math.PI)); s.position.set(x * .55 + .3, hop * 1.05 + Math.abs(Math.sin(u * 40)) * .04 * (1 - hop), lerp(12.2, 7.8, u)); s.rotation.z = (u < .5 ? 1 : -1) * hop * .3 }) })
  ctx.collider({ type: 'box', x: -1.7, z: 10, w: 2.7, d: .3 }); ctx.collider({ type: 'box', x: 2.7, z: 10, w: 1.6, d: .3 })
  // 三个岔口，一只羊一块牌子
  const EX = [[-4.1, -1], [0, -2.9], [4.1, -1]]; M.flock = EX.map(([x, z], i) => { const s = mk(1.15); s.position.set(x, 0, z - .5); const b = panel(1.5, .74, 256, (c, w, h) => { c.fillStyle = '#f3ecdc'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1c1a1a'; c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12); const r = Math.min(2, f('c3f_sheep')); text(c, String(SHEEP[r][i]), w / 2, h / 2 + 5, h * .62, '#c8402f') }, { frame: null, foot: 0 }); b.obj.position.set(x, 1.15, z - .42); scene.add(b.obj); return { s, b, x, z, hop: 0 } })
  ctx.onUpdate((dt, t) => { for (const [i, q] of M.flock.entries()) { const y = q.hop ? Math.abs(Math.sin(t * 5)) * .4 : Math.sin(t * 2 + i) * .02; q.s.position.y = Math.max(0, y); q.b.obj.position.y = 1.15 + Math.max(0, y); q.s.rotation.z = Math.sin(t * 1.4 + i * 2) * .03 } })
  EX.forEach(([x, z], i) => { const e = [[-7, -1.3], [0, -4], [7, -1.3]][i]; ctx.trigger({ id: 'ex' + i, x: e[0], z: e[1], w: i === 1 ? 3.4 : 2.2, d: i === 1 ? 1.4 : 3 }); ctx.collider({ type: 'circle', x: x + (i === 1 ? .95 : 0), z: z - (i === 1 ? .3 : .75), r: .3 }) }); M.flock[1].s.position.x += .95; M.flock[1].b.obj.position.x += .95
  const m = kit.mergeStatic(st); m.userData.colliders = []; ctx.add(m, 0, 0, 0, 1, { y: 0 })
  let told = f('c3f_sheep') > 0; ctx.onUpdate(() => { const p = eng.player; if (told || p.z > 6 || p.z < -4 || !G().world?.free?.()) return; told = true; say('周逸：上一只是四千零二十二。', 4600) })
  ctx.trigger({ id: 'sheep', x: 0, z: 14, w: 7, d: 2.4 }); ctx.interact({ id: 'sign2', x: -2.6, z: 11, r: 1.1, h: 1.6, label: '看看', name: '轮休表' })
}
let busyPick = false
const CN = '零一二三四五六七八九', cnNum = n => { const b = n % 1000 / 100 | 0, t = n % 100 / 10 | 0, o = n % 10; return '四千' + (b ? CN[b] + '百' : '零') + (t ? CN[t] + '十' : b && o ? '零' : '') + (o ? CN[o] : '') }   // 羊都是四千来号
async function pickSheep(g, i) {
  if (busyPick) return; busyPick = true; const r = Math.min(2, f('c3f_sheep')), ok = i === sheepRight(r)
  M.flock[i].hop = 1; sfx(ok ? 'timing_good' : 'timing_miss', { vol: .5 })
  await swallow(g, async () => {
    if (ok) setFlag('c3f_sheep', r + 1)
    if (f('c3f_sheep') >= 3) { g.eng.player.teleport(0, -8.8, 'n'); return } M.flock.forEach(q => { q.hop = 0; q.b.redraw() }); g.eng.player.teleport(0, 5.4, 'n')
  }); M.flock[i].hop = 0; busyPick = false
  if (f('c3f_sheep') >= 3) { cp(2); say('第四千零二十五只点了点头，去打卡了') } else say(ok ? `第${cnNum(4023 + r)}只，没数漏。` : `纸羊：我是${cnNum(SHEEP[r][i])}。刚才数到${cnNum(4022 + r)}了。`, 4600)
}

// ───────── 星石 ─────────
const pads = []; for (let r = 0; r < PADS.rows; r++) for (let c = 0; c < PADS.cols; c++) if (hasPad(r, c)) pads.push({ r, c, ...padPos([r, c]), real: isReal(r, c), i: pads.length })
const alive = (r, c) => { const p = pads.find(q => q.r === r && q.c === c); return p && !M?.dead.has(p.i) }
/** 能站的地方：石头本身，和左右前后相邻两块之间窄窄的一步 */
function padWalk(x, z) {
  const u = (x - PADS.x0) / PADS.step + 2, v = (PADS.z0 - z) / PADS.step, c = Math.round(u), r = Math.round(v), du = u - c, dv = v - r
  if (v < -.3 && Math.abs(x) < .7) return alive(0, 2); if (v > PADS.rows - .7 && Math.abs(x) < .7) return alive(PADS.rows - 1, 2)
  if (!alive(r, c)) return false; if (Math.hypot(du, dv) < .4) return true
  if (Math.abs(dv) < .22) return alive(r, c + Math.sign(du)); if (Math.abs(du) < .22) return alive(r + Math.sign(dv), c); return false
}
function starStones(ctx) {
  const { scene, eng, kit } = ctx, g = new THREE.CylinderGeometry(.68, .56, .34, 11).translate(0, -.17, 0), mat = new THREE.MeshStandardMaterial({ color: '#eef3f1', roughness: 1 }), im = new THREE.InstancedMesh(g, mat, pads.length), Mx = new THREE.Matrix4(); im.receiveShadow = im.castShadow = true; im.frustumCulled = false; scene.add(im)
  const place = () => { pads.forEach((p, i) => { const s = M.dead.has(i) ? .001 : 1; Mx.makeRotationY(i * 1.7).scale(new THREE.Vector3(s, s, s)); Mx.setPosition(p.x, 0, p.z); im.setMatrixAt(i, Mx) }); im.instanceMatrix.needsUpdate = true }; place()
  // 高度：石头这一片是平的
  ctx.platform({ x: 0, z: -17.6, w: 9.5, d: 12.4, y: 0, surface: 'stone' })
  // platform 会让整片都能走，所以在这里再用遮罩收回来
  const nav = eng.nav, base = nav._ground.bind(nav); nav._ground = (x, z) => onStones(z) && Math.abs(x) < 4.75 ? sdf(x, z) < -.12 || padWalk(x, z) : base(x, z); onLeave(ctx, () => { delete nav._ground })
  const star = decal(ctx, pads.filter(p => p.real).map(p => ({ x: p.x, z: p.z, y: 0 })), `float a=atan(vP.y,vP.x)+.314+sin(eTime*.7+vI)*.12, r=length(vP); float s=r/(.66+.34*cos(5.*a)); float k=smoothstep(.62,.54,s); float gl=pow(max(0.,1.-r),2.)*.5; o=vec4(mix(vec3(.95,.50,.04),vec3(1.,.66,.10),.5+.5*sin(eTime*2.+vI)),max(k,gl));`, 1.5)
  const curl = decal(ctx, pads.filter(p => !p.real).map(p => ({ x: p.x, z: p.z, y: 0, i: p.i })), `float r=length(vP), a=atan(vP.y,vP.x); float s=abs(fract(r*2.6-a/6.283+eTime*.08)-.5); o=vec4(.33,.50,.62,smoothstep(.12,.04,s)*smoothstep(.95,.8,r)*.75);`, 1.15)
  M.clearPads = () => { place(); curl.placeWith(pads.filter(p => !p.real).map(p => ({ x: p.x, z: p.z, off: M.dead.has(p.i) }))) }
  const list = pads.filter(p => !p.real); let last = { x: 0, z: -10.6 }, falling = false
  ctx.onUpdate(() => {
    const p = eng.player, g = G(); if (falling || !onStones(p.z) || g.story.running || g.mode !== 'explore') { if (!falling && sdf(p.x, p.z) < -.5 && p.z > -12.6 && p.z < -8) last = { x: 0, z: -10.6 }; return }
    const q = pads.find(q => !M.dead.has(q.i) && Math.hypot(q.x - p.x, q.z - p.z) < .52); if (!q) return; if (q.real) { if (M.pad !== q.i) { M.pad = q.i; sfx('step_stone', { vol: .5, rate: 1 + q.r * .06 }) } last = { x: q.x, z: q.z }; return }
    falling = true; M.falls = (M.falls || 0) + 1; (async () => { // 踩空：是云。噗的一声，回到上一块真的石头
      g.world.lock(true); p.stop(); p.char?.face?.('surprised'); sfx('timing_miss'); eng.fx.burst('smoke', { x: q.x, y: .1, z: q.z }, { n: 16, color: '#ffffff', speed: 2 }); eng.fx.burst('paper', { x: q.x, y: .1, z: q.z }, { n: 8 }); M.dead.add(q.i); place();
      p.x = q.x; p.z = q.z; await tween(.5, k => { p.yOff = -2.4 * k * k; p.obj.position.y = p.yOff }); p.yOff = 0; p.teleport(last.x, last.z, 'n'); eng.nav.dirty = true; const L = list.map(p => ({ x: p.x, z: p.z, y: 0, off: M.dead.has(p.i) })); curl.placeWith(L); eng.fx.burst('snow', { x: last.x, y: 1.6, z: last.z }, { n: 14 }); p.char?.face?.('normal'); falling = false; g.world.lock(false); if (M.falls === 1) say('踩到云了。站一会儿，真的石头会亮')
    })()
  })
  curl.placeWith = L => { const Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0); L.forEach((q, i) => curl.setMatrixAt(i, Mx.compose(new THREE.Vector3(q.x, .035, q.z), Q.setFromAxisAngle(Y, 0), new THREE.Vector3().setScalar(q.off ? 0 : 1)))); curl.instanceMatrix.needsUpdate = true }
  ctx.add(kit.standSign({ text: '过桥须知', sub: '看清楚再走', style: 'paper' }), 2.1, -9.6, -.2); ctx.interact({ id: 'sign3', x: 2, z: -9.6, r: 1.2, h: 1, label: '看看', name: '须知' })
}

// ───────── 歇脚处 ─────────
function restStop(ctx) {
  const { kit } = ctx, K = kit.place, st = [K(kit.brazier({ teapot: true, s: 1.15 }), 1.7, -26.4, 0), K(kit.paperLantern({ y: 1.7, text: '歇', color: 'red' }), 3, -27.6), K(kit.standSign({ text: '歇脚处|不排名', style: 'paper' }), -2.9, -25.4, .3), K(kit.paperLantern({ y: 1.7, text: '歇', color: 'red' }), -3, -27.2), K(kit.bench({ len: 1.8 }), -1.1, -26.1, 1.65)]
  const m = kit.mergeStatic(st); ctx.add(m, 0, 0, 0, 1, { y: 0 }); ctx.lamp({ x: 1.7, y: .9, z: -26.2, color: '#ff9a4a', intensity: .8, range: 5, always: .9 })
  M.seat = { id: 'fire', x: -1.1, z: -26.1, face: 1.65, view: { pull: .8 } }; ctx.interact({ id: 'fire', x: .9, z: -26.2, r: 1.5, h: .9, label: '歇歇', name: '火炉' })
  chest(ctx, { id: 'f3', x: 2.9, z: -24.2, items: { fengmi: 1, erkuai: 1 } })
  // 三十分钟长椅
  if (!f('c3_maze_bench')) { const b = kit.bench({ len: 2.6 }), g = new THREE.Group(); g.add(b); const p = panel(1.9, .52, 420, (c, w, h) => { c.fillStyle = '#f3ecdc'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1c1a1a'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8); text(c, '请在此放空三十分钟', w / 2, h / 2 + 3, h * .36, '#c8402f') }, { frame: null, foot: 1.15 }); p.obj.position.z = -.25; g.add(p.obj); const c2 = card(paperEyes(), .5, 0); c2.position.set(0, .82, -.12); g.add(c2); ctx.add(g, 0, -31.8, 0); M.benchObj = g; M.benchRm = ctx.collider({ type: 'box', x: 0, z: -31.95, w: 6.4, d: .5 }); ctx.trigger({ id: 'bench', x: 0, z: -29.8, w: 6, d: 1.6 }) }
}
function paperEyes() { const c = document.createElement('canvas'); c.width = 320; c.height = 96; const x = c.getContext('2d'); for (const s of [-1, 1]) { x.fillStyle = '#f3ecdc'; x.strokeStyle = '#1c1a1a'; x.lineWidth = 9; x.beginPath(); x.ellipse(160 + s * 78, 48, 58, 36, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#1c1a1a'; x.beginPath(); x.arc(160 + s * 78 + 8, 54, 17, 0, 7); x.fill(); x.beginPath(); x.rect(160 + s * 78 - 60, 6, 120, 28); x.fill() } return c }

// ═════════════════════ 三、木头人 ═════════════════════
function eyeTex(open) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.translate(256, 256); x.fillStyle = '#f3ecdc'; x.strokeStyle = '#1c1a1a'; x.lineWidth = 16; x.beginPath(); x.arc(0, 0, 236, 0, 7); x.fill(); x.stroke(); x.lineWidth = 6; for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283; x.beginPath(); x.moveTo(Math.cos(a) * 212, Math.sin(a) * 212); x.lineTo(Math.cos(a) * (i % 4 ? 200 : 182), Math.sin(a) * (i % 4 ? 200 : 182)); x.stroke() }
  if (open) { x.lineWidth = 14; x.fillStyle = '#fff'; x.beginPath(); x.moveTo(-170, 0); x.quadraticCurveTo(0, -165, 170, 0); x.quadraticCurveTo(0, 165, -170, 0); x.fill(); x.stroke(); x.fillStyle = '#c8402f'; x.beginPath(); x.arc(0, 0, 74, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#1c1a1a'; x.beginPath(); x.arc(0, 0, 34, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(-22, -24, 14, 0, 7); x.fill(); x.strokeStyle = '#c8402f'; x.lineWidth = 5; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; x.beginPath(); x.moveTo(Math.cos(a) * 82, Math.sin(a) * 62); x.lineTo(Math.cos(a) * 118, Math.sin(a) * 84); x.stroke() } }
  else { x.lineWidth = 16; x.beginPath(); x.moveTo(-165, 4); x.quadraticCurveTo(0, 116, 165, 4); x.stroke(); for (let i = -3; i < 4; i++) { x.beginPath(); x.moveTo(i * 42, 62 - i * i * 5); x.lineTo(i * 54, 100 - i * i * 6); x.stroke() } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
}
function plaza(ctx) {
  const { kit, scene, eng } = ctx, K = kit.place, st = [], root = new THREE.Group(); scene.add(root)
  // 眼睛：立在正北的一座检测仪
  const T = [eyeTex(false), eyeTex(true)], m = new THREE.MeshStandardMaterial({ map: T[0], emissive: '#fff', emissiveMap: T[0], emissiveIntensity: .35, roughness: 1, fog: false }); m.defines = { ENV_ACTOR: '' }; const eye = new THREE.Mesh(new THREE.CircleGeometry(1.75, 32), m); eye.position.set(0, 4.7, -57.6)
  const tower = new kit.Clay(9); for (const s of [-1, 1]) tower.tube([[s * 1.5, 0, 0], [s * .7, 3.2, 0]], .12, 6, { c: '#3a3634', l: 'pwood' }); tower.box(3.2, .3, .5, { p: [0, 2.8, 0], c: '#d2553f', l: 'pwood' }); kit.boardP(tower, '松弛检测仪', { p: [0, 2.05, .2], w: 2.5, h: .56, style: 'paper' }); const tw = tower.build('tower'); ctx.add(tw, 0, -57.8, 0, 1, { parent: root, y: 0 }); root.add(eye)
  // 三盏灯：一、二、三
  const lamps = [-1, 0, 1].map(i => { const l = new THREE.Mesh(new THREE.SphereGeometry(.24, 14, 10), new THREE.MeshBasicMaterial({ color: '#8aa', fog: false })); l.position.set(i * .8, 7.0, -57.6); root.add(l); return l })
  // 三扇门，一口钟
  GATES.forEach((x, i) => { st.push(K(kit.inkGate({ w: 2.3, h: 2.7, text: ['请进', '请进', '请进'][i] }), x, -55.6)); ctx.trigger({ id: 'gate' + i, x, z: -55.4, w: 2, d: 1.2 }) })
  const bell = new kit.Clay(4); bell.lathe([[0, .66], [.16, .64], [.24, .5], [.3, .16], [.4, 0], [.36, 0], [.25, .14]], 14, { c: '#e6b655', l: 'pwood', uv: .5 }); const bm = bell.build('bell'); bm.position.set(GATES[BELL], 3.1, -55.7); root.add(bm)
  const rings = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(.93, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#d08a1c', transparent: true, opacity: 0, fog: false, depthWrite: false, depthTest: false })); r.position.set(GATES[BELL], .06, -54.4); r.renderOrder = 46; scene.add(r); return r })
  // 场子里的摆设：吊床、打卡钟、气泡
  st.push(K(kit.giantClock({ r: .95 }), -7.6, -43.2, .3), K(kit.giantBubble({ text: '早安' }), 7.8, -41.4, -.3, .9), K(kit.giantProgress({ w: 3.6, h: .5, value: .5, text: '松弛中' }), 5.6, -49.2, -.1), K(kit.paperHouse({ w: 2.4, d: 1.6, h: 1.7, color: 'cream', roof: 'red' }), -6.6, -50.4, .15), K(kit.sealStone({ text: '静' }), 2.6, -44.8, .2), K(kit.sealStone({ text: '止' }), -2.8, -48, -.2)); for (const c of CHECK.slice(1)) st.push(K(line(kit), 0, c.z + .5, 0, .01))
  st.push(K(kit.standSign({ text: '一二三|木头人', style: 'paper' }), 1.6, -36.2, -.2)); ctx.interact({ id: 'sign4', x: 1.5, z: -36.2, r: 1.1, h: 1, label: '看看', name: '告示' })
  const mg = kit.mergeStatic(st); ctx.add(mg, 0, 0, 0, 1, { y: 0 }); chest(ctx, { id: 'f4', x: -9.6, z: -47.6, items: { zhusha: 1, huangzhi: 2 }, big: true }); chest(ctx, { id: 'f5', x: 9.4, z: -51.4, money: 20, items: { suanlayu: 1 } })
  // 节拍
  const Z = M.wm = { st: 'sleep', t: 1, red: false, line: 0, caught: 0, n: 0 }; const seen = z => z < -37.3 && z > -54.6
  ctx.onUpdate((dt, t) => {
    const p = eng.player, g = G(), inn = seen(p.z), past = p.z < -58; root.visible = !past && p.z < -8; mg.visible = !past; if (past || p.z > -30) { Z.st = 'sleep'; Z.red = false; return }
    bm.rotation.z = Math.sin(t * 7) * Math.max(0, .5 - (Z.bt || 9) * .2); Z.bt = (Z.bt || 0) + dt; rings.forEach((r, i) => { const u = clamp((Z.bt - i * .28) / 1.9), R = u * 15; r.scale.setScalar(Math.max(.01, R)); r.material.opacity = u > 0 && u < 1 ? (1 - u) * .85 : 0 })
    if (g.story.running || g.mode !== 'explore') return
    for (let i = 1; i < 3; i++) if (p.z < CHECK[i].z && Z.line < i) Z.line = i; if (p.z > -37) Z.line = 0
    Z.t -= dt; const slow = Math.min(3, Z.caught) * .55
    if (Z.st === 'sleep') { if (Z.t <= 0) { Z.st = 'green'; Z.T = Z.t = 2.6 + (Z.n++ % 3) * .55 + slow } }
    else if (Z.st === 'green') { const k = 1 - Z.t / Z.T; lamps.forEach((l, i) => { const on = k > .25 + i * .25; if (on && !l.on) sfx('ui_move', { vol: .5, rate: .8 + i * .15 }); l.on = on; l.material.color.set(on ? '#e0a020' : '#9fb0b8') })
      if (Z.t <= 0) { Z.st = 'warn'; Z.t = .62 + slow * .3; Z.bt = 0; sfx('bell_temple', { vol: .9, pan: clamp((GATES[BELL] - p.x) / 9, -1, 1) }); if (p.path && seen(p.z)) { p.stop(); eng._pending = null } } }     // 点地走路的，钟声一响自动停下
    else if (Z.st === 'warn') { if (Z.t <= 0) { Z.st = 'red'; Z.red = true; Z.t = 1.9; m.map = m.emissiveMap = T[1]; lamps.forEach(l => l.material.color.set('#d23a22')); sfx('ui_open', { vol: .5, rate: .6 }) } }
    else if (Z.st === 'red') { eye.scale.setScalar(1 + .02 * Math.sin(t * 20)); if (inn && (p.actual > .35 && p.moving)) return void caught(g); if (Z.t <= 0) { Z.st = 'sleep'; Z.red = false; Z.t = .15; m.map = m.emissiveMap = T[0]; lamps.forEach(l => { l.on = false; l.material.color.set('#9fb0b8') }) } }
  })
  const caught = async g => { Z.caught++; Z.red = false; Z.st = 'sleep'; Z.t = 1.1; const p = eng.player; g.world.lock(true); sfx('ui_error'); g.ui.emote('!', () => eng.project({ x: p.x, y: p.pos.y + 1.7, z: p.z })); say(['检测到您在努力', '检测到您还在努力', '您努力的样子非常清楚'][Math.min(2, Z.caught - 1)], 1700); await g.wait(.7); const c = CHECK[Z.line]; await swallow(g, async () => { p.teleport(c.x, c.z, 'n'); m.map = m.emissiveMap = T[0] }); g.world.lock(false); if (Z.caught === 3) say('钟一响就站住。它睁眼睛慢了一点') }
}
const line = kit => { const c = new kit.Clay(2); for (let i = 0; i < 9; i++) c.box(1.1, .02, .12, { p: [(i - 4) * 2.2, 0, 0], c: '#d2553f', l: 'pwood' }); return c.build('line') }
async function pickGate(g, i) {
  if (busyPick || g.eng.player.z < -58) return; busyPick = true
  if (i === BELL) { sfx('timing_perfect'); await swallow(g, async () => g.eng.player.teleport(0, -61.4, 'n')); cp(5); busyPick = false; return }
  sfx('door_shut'); say(i ? '门后面还是一扇门，写着：请从别处放松' : '门后面坐着一个人，嘘了一声'); await swallow(g, async () => g.eng.player.teleport(GATES[i], -51.6, 'n')); busyPick = false
}

// ═════════════════════ 尽头 ═════════════════════
function bossField(ctx) {
  const { kit, scene, eng } = ctx, K = kit.place, st = []; ctx.trigger({ id: 'xiaoman', x: 0, z: -63.4, w: 6.4, d: 1.8 }); ctx.trigger({ id: 'boss', x: 0, z: -69.4, w: 8, d: 1.8 })
  if (!f('c3_maze_xm')) M.xmWall = ctx.collider({ type: 'box', x: 0, z: -66.8, w: 6, d: .4 }); ctx.onUpdate(() => { if (M?.xmWall && S.flags.c3_maze_xm) { M.xmWall(); M.xmWall = null } })
  // 用报表织的吊床
  const hm = new kit.Clay(12), X = 4.4; for (const s of [-1, 1]) { hm.tube([[s * X, -.4, 0], [s * (X + .2), 3, 0], [s * (X - .3), 5.6, 0]], t => .3 - t * .14, 8, { c: '#4f7aa8', l: 'pwood' }); hm.tube([[s * (X + .1), 3.3, 0], [s * 3, 2.1, 0]], .06, 5, { c: '#d2553f' }) }
  const N = 16; for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) { const u = (i + .5) / N * 2 - 1, y = .95 + u * u * 1.15 + (i + j) % 2 * .03; hm.box(6.1 / N + .04, .02, .66, { p: [u * 3.05, y, (j - 1) * .62], r: [0, 0, u * .7], c: (i + j) % 3 ? '#f3ecdc' : '#e6b655', l: 'pface', fit: true, bev: 0 }) } st.push(K(hm.build('hammock'), 0, -76, 0))
  for (const [x, z, t] of [[-6.6, -74.4, '日报'], [6.4, -74.6, '周报']]) st.push(K(kit.giantBubble({ text: t }), x, z, x < 0 ? .3 : -.3, .9)); st.push(K(kit.giantClock({ r: 1.1 }), -7.2, -78.4, .3), K(kit.paperCloud({ w: 3.4 }), 6.8, -79, 0, -1.2), K(kit.giantProgress({ w: 4, value: .98, text: '放松进度' }), 6, -78, -.2))
  const m = kit.mergeStatic(st); ctx.add(m, 0, 0, 0, 1, { y: 0 }); ctx.collider({ type: 'box', x: 0, z: -76, w: 9, d: 1.8 })
  const b = M.boss = card(paper('tangpingkpi', 'idle'), 3.9, .05); b.position.set(0, 1.0, -76.1); scene.add(b); ctx.onUpdate((dt, t) => { b.rotation.z = Math.sin(t * .8) * .03; b.scale.y = 1 + Math.sin(t * 1.3) * .012 })
  const lu = ctx.npc({ id: 'luyiming', char: 'luyiming', name: '陆一鸣', x: .2, z: -75.38, y: 1.06, face: Math.PI / 2, idle: 'sleep', talk: false, solid: false, expr: 'surprised', blob: 0 }); lu.play('sleep', { loop: true })
  ctx.onUpdate((dt, t) => { if (!M?.bossOver) { lu.obj.position.x = lu.x + Math.sin(t * 47) * .008; lu.char?.face?.('surprised') } })       // 他在抖
}
async function bossDown(g) { const a = g.stage.find('luyiming'), b = M.boss; M.bossOver = true; if (!a) return; g.eng.fx.burst('paper', { x: 0, y: 2.4, z: -75.4 }, { n: 46, spread: 1.6 }); b.visible = false; const q = POINTS.boss_lu, x0 = a.x, z0 = a.z; a.idle = 'sitGround'; await tween(.7, k => { a.x = lerp(x0, q.x, k); a.z = lerp(z0, q.z, k); a.yOff = 1.06 * (1 - k * k); a.sync(0, true) }); a.yOff = 0; a.blob = .42; a.angle = a.want = q.face; a.play('sitGround', { loop: true }); a.char?.face?.('normal'); sfx('step_snow') }

// ═════════════════════ 雾里的纸片人 ═════════════════════
/** 站着不动，它们就当没有你。走路它们听得见五步，跑步听得见九步 */
function listener(ctx, o) {
  const art = o.art || TROOPS[o.troop].foes[0], e = ctx.enemy({ patrol: null, sight: 0, ...o, char: cardChar(paper(art, 'idle', { scale: .6 }), o.h || 1.75, .035) }), eng = ctx.eng, home = { x: o.x, z: o.z }; e.artId = art; M.foes.push(e)
  let st = 'walk', tm = 0, hx = 0, hz = 0, i = 0, q = false
  const go = (x, z, v, dt) => { const dx = x - e.x, dz = z - e.z, d = Math.hypot(dx, dz); if (d < .12) return false; const ox = e.x, oz = e.z; eng.nav.move(e, dx / d * v * dt, dz / d * v * dt, .28, e); e.want = Math.atan2(dx, dz); return Math.hypot(e.x - ox, e.z - oz) > v * dt * .2 }
  e.update = dt => {
    if (!e.alive) { e.obj.visible = false; return } const p = eng.player, dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz); e.cool -= dt; tm -= dt
    const frozen = o.redlight && M.wm?.red, free = p.enabled && !G().story.running, loud = free && M.moving ? (M.run ? 8.6 : 4.8) : 0
    if (!frozen && free && e.cool <= 0) {
      if (d < loud && !o.sleep) { if (st !== 'chase') { st = 'chase'; if (!q) eng.emit('enemySee', e); q = true } tm = 1.1; hx = p.x; hz = p.z }
      if (d < e.touch && (M.moving || o.sleep)) { const face = Math.cos(Math.atan2(dx, dz) - e.angle), pf = Math.cos(Math.atan2(-dx, -dz) - p.angle); e.cool = 2; q = false; st = 'walk'; eng.emit('enemy', { id: e.id, troop: e.troop, enemy: e, ambush: face < -.2 || o.sleep ? 'pre' : pf < -.3 ? 'back' : 'none' }); }
      if (st === 'chase') { const near = M.moving ? 0 : 1.15; if (Math.hypot(hx - e.x, hz - e.z) > near) go(hx, hz, 3.0, dt); if (tm <= 0) { st = 'look'; tm = 1.7; G().ui.emote('?', () => eng.project({ x: e.x, y: 1.9, z: e.z }), 1200) } }
      else if (st === 'look') { e.want += Math.sin(tm * 6) * dt * 3; if (tm <= 0) { st = 'walk'; q = false } }
      else if (o.path) { const w = o.path[i % o.path.length]; if (tm <= 0 && !go(w[0], w[1], o.v || 1.3, dt)) { i++; tm = .8 } } else if (!o.sleep) go(home.x, home.z, 1.4, dt)
    }
    e.sync(dt)
  }; return e
}
function mobs(ctx) {
  listener(ctx, { id: 'e1', troop: 'xue_1', x: -9.2, z: 34, path: [[-9.6, 34.4], [-7.6, 40]] })
  listener(ctx, { id: 'e2', troop: 'road_3', x: 9.6, z: 36.6, path: [[11.4, 34.6], [8.4, 40.2]] })
  listener(ctx, { id: 'e3', troop: 'xue_2', x: 0, z: 17.6, path: [[-.7, 19], [.7, 14.8]] })
  listener(ctx, { id: 'e4', troop: 'xue_3', x: 0, z: -29.3, sleep: true, touch: 1.55 })
  listener(ctx, { id: 'e5', troop: 'xue_4', x: -6, z: -45.6, path: [[-8.6, -46], [-1, -45.6]], redlight: true, v: 1.8 })
  listener(ctx, { id: 'e6', troop: 'xue_5', x: -8.2, z: -49.4, sleep: true, touch: 1.5, h: 1.95 })
}

// ═════════════════════ 提示、闲话、引路的纸鹤 ═════════════════════
function helpers(ctx) {
  // 存档线：悄悄记，不打断走路
  ctx.onUpdate(() => { const g = G(); if (!g.world.free()) return; const z = ctx.eng.player.z; if (z < 18.5 && f('c3_maze_calls')) cp(1); if (z < -23.4 && z > -30) cp(3); if (z < -34.8 && f('c3_maze_bench')) cp(4); if (z < -60.8) cp(5) })
  const { eng, kit } = ctx, Z = () => { const p = eng.player, z = p.z; return z > 27.5 ? 'fork' : z > 6.5 ? 'mid' : z > -6 ? 'sheep' : z > -23 ? 'stones' : z > -37 ? 'rest' : z > -58 ? 'wood' : 'end' }
  const crane = kit.paperCrane({ s: 2.2, color: 'red' }); crane.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.fog = false; o.material.onBeforeCompile = kit.material('solid').onBeforeCompile } }); crane.visible = false; ctx.scene.add(crane); let to = null, ct = 0
  /** 纸鹤：不怕雾，一直在前头亮着 */
  const lead = P => () => { to = P; crane.visible = true; sfx('paper_fly') }; const goal = { fork: [[-7.5, 40], [-9.5, 33], [-2, 26.6]], wood: [[8, -49], [8, -54]] }
  ctx.onUpdate((dt, t) => { if (!crane.visible || !to) return; const p = eng.player, L = to.filter(q => q[1] < p.z - .8), q = L[0] || to[to.length - 1]; if (!L.length && Math.hypot(p.x - q[0], p.z - q[1]) < 2) { crane.visible = false; to = null; return } const dx = q[0] - p.x, dz = q[1] - p.z, d = Math.hypot(dx, dz) || 1, r = Math.min(3, d); const x = p.x + dx / d * r, z = p.z + dz / d * r; crane.position.x += (x - crane.position.x) * (1 - Math.exp(-dt * 3)); crane.position.z += (z - crane.position.z) * (1 - Math.exp(-dt * 3)); crane.position.y = 1.7 + Math.sin(t * 2.4) * .18; crane.rotation.y = Math.atan2(dx, dz); ct += dt })
  hints(ctx, () => { const z = Z(), g = G(); if (!S.flags.c3_maze_in || g.story.running) return ['-', []]; return ({
    fork: ['fork', [[40, '雾浓了就站一会儿。雪地上有东西'], [85, '光着的脚印，往左边去了'], [130, '有只纸鹤飞过来，像是认得路', lead(goal.fork)]]],
    sheep: ['sheep' + f('c3f_sheep'), [[25, '站住看看羊胸前的牌子'], [60, '刚才那只说，它是第四千零二十二只'], [95, `找 ${4023 + Math.min(2, f('c3f_sheep'))}`, () => { M.flock[sheepRight(Math.min(2, f('c3f_sheep')))].hop = 1 }]]],
    stones: ['stones', [[30, '站着别动，真的石头上有星星'], [75, '一次记两三块就够了，中间可以停'], [120, '假的石头自己先散了', () => { pads.filter(p => !p.real).forEach(p => M.dead.add(p.i)); M.clearPads?.(); eng.nav.dirty = true }]]],
    wood: ['wood', [[30, '钟响了就停，灯灭了再走'], [75, '钟在哪一边响，路就在哪一边'], [120, '纸鹤停在右边那扇门上', lead(goal.wood)]]],
  })[z] || ['-', []] })
  skits(ctx, [['skit_fog', s => s.flags.c3_maze_in && !s.flags.c3_maze_bench && ctx.eng.player.z < 52, 'ayun']])
}
