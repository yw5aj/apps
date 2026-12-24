// 苍山（第三章）。一个 id、两套布局：白天/黄昏的民宿（_cs_day.js）和雪夜小屋（_cs_snow.js）；皮影戏在 _cs_papercut.js。
// 用哪一套、什么光，由 phase() 按旗标/出生点决定：day 上山 | golden 摊牌那个黄昏 | snow 雪夜 | after 之后再来 | hut 之后再去雪屋
import { THREE, S, setFlag, G, lerp, clamp, ss, lin, tuneTod, onLeave, tween, sfx, cam, pickRules, fadeAyun, burnJiama } from './_ch3.js'
import { buildDay, block, LEVEL, FAD } from './_cs_day.js'
import { buildSnow, hutLocal, HUT, ROOM, CAM } from './_cs_snow.js'
import { handCalls, hand, handOff } from './_hand.js'
import { papercut, blow } from './_cs_papercut.js'
import { fadaiGame, yunScore, letterLight, shotOpen, shotRead, shotClose, unsend, pagesDrop, eggPut, eggGone, murmur } from './_ch3_moments.js'

let P = 'day', W = null                                            // 当前阶段；W = 这张图活着时的把手（风车、湖、雪屋…）
function phase(spawn) {
  const f = S.flags, bySpawn = { morning: 'day', inn_golden: 'golden', snowpath: 'snow', hut_visit: 'hut', from_hut: 'after' }[spawn]
  if (bySpawn) return bySpawn
  if (f.c3_done) return f.cs_hut ? 'hut' : 'after'
  return f.c3_tanpai ? 'snow' : f.c3_boss ? 'golden' : 'day'
}
// 定风那会儿出来看日落的人
const GUESTS = ['g2', '三号客人', 'g4', 'g6', 'g5', 'g1', 'g7']
/** 客人三三两两从院门那边走到栏杆前；已经在路上的接着走 */
function guestsIn(g) {
  if (W.came) return; W.came = 1; const E = g.eng, now = g.opts.fast || g.skipping?.()
  GUESTS.forEach((id, i) => {
    const a = E.npcs.get(id); if (!a || a.visible) return; const to = { x: a.x, z: a.z, face: 'n' }; if (now) { a.visible = true; return }
    a.teleport(-9.2 - i % 2 * .7, -2.4 + i % 2 * .5, 'e'); tween(i * .55 + (i / 2 | 0) * .5).then(() => { a.visible = true; return a.moveTo(to.x, to.z, { speed: 2.3 }) }).then(() => { if (Math.hypot(a.x - to.x, a.z - to.z) > .8) return g.stage.ghost(a, to) }).then(() => a.face('n'))
  })
  const s = E.npcs.get('审计员'), q = { x: -3.2, z: -10.3 }; if (!s) return; if (now) return s.teleport(q.x, q.z, 'n'); s.moveTo(q.x, q.z, { speed: 1.9 }).then(() => { if (Math.hypot(s.x - q.x, s.z - q.z) > .8) return g.stage.ghost(s, q) }).then(() => s.face('n'))
}
/** 背"定风"机器的两个工人：沉甸甸的底座上扣着一只玻璃罩，罩子里闷着一团转不动的风，罩顶压着一块铁、贴着封条 */
function crew(g) {
  const M = (c, r = .5, m = .2, e = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...e }), base = M('#33524f', .55, .3), brass = M('#c79a4b', .35, .6), strap = M('#6b4a2c', .8, 0), seal = M('#f0dfae', .9, 0), ink = M('#b0392c', .9, 0)
  const glass = new THREE.MeshStandardMaterial({ color: '#cfeeea', roughness: .12, transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide }), wind = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#bfeee6', emissiveIntensity: .55, roughness: .8 }), glow = new THREE.MeshBasicMaterial({ color: '#8fe6d6' })
  const wide = innerWidth > innerHeight   // 横屏镜头低，站近了会被对话框挡住
  return (wide ? [['crew1', 'worker1', -1.3, -8.5], ['crew2', 'worker2', -2.7, -8.2]] : [['crew1', 'worker1', 1.2, -5.3], ['crew2', 'worker2', 2.6, -5.5]]).map(([id, char, x, z], i) => {
    const a = g.eng.npcs.get(id) || g.eng.addNpc({ id, char, opts: { palette: 1 }, x: -9.6 - i * .8, z: -2.2 - i * .3, face: 'e', talk: false, solid: false }), b = new THREE.Group(), add = (geo, m, x, y, z, rx = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.x = rx; o.castShadow = m !== glass; b.add(o); return o }
    const Y = -.17, R = .165
    add(new THREE.CylinderGeometry(R + .012, R + .04, .085, 26), base, 0, Y, 0); add(new THREE.CylinderGeometry(R + .022, R + .022, .014, 26), glow, 0, Y + .046, 0); add(new THREE.CylinderGeometry(R + .012, R + .012, .02, 26), brass, 0, Y + .06, 0)
    add(new THREE.LatheGeometry([[R, 0], [R, .17], [R * .93, .235], [R * .7, .29], [R * .36, .318], [.0, .325]].map(q => new THREE.Vector2(...q)), 28), glass, 0, Y + .066, 0).renderOrder = 3
    // 罩子里那团风：一圈一圈盘着，出不来
    const w = new THREE.Group(), pts = []; for (let k = 0; k <= 60; k++) { const u = k / 60, t = u * Math.PI * 5.2, r = .034 + .092 * u ** .8; pts.push(new THREE.Vector3(Math.cos(t) * r, u * .185, Math.sin(t) * r)) } const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, .0125, 6), wind); w.add(tube); w.position.set(0, Y + .095, 0); b.add(w)
    // 压顶的铁、提环、封条
    add(new THREE.CylinderGeometry(.05, .078, .05, 20), base, 0, Y + .405, 0); add(new THREE.TorusGeometry(.034, .009, 8, 18), brass, 0, Y + .455, 0)
    add(new THREE.BoxGeometry(.066, .21, .006), seal, 0, Y + .175, -R - .003); add(new THREE.BoxGeometry(.036, .036, .004), ink, 0, Y + .225, -R - .007); add(new THREE.BoxGeometry(.03, .06, .004), ink, 0, Y + .15, -R - .007)
    for (const s of [-1, 1]) add(new THREE.BoxGeometry(.028, .3, .012), strap, s * .085, .01, .2)
    b.position.set(0, -.01, -.235); a.char?.attach?.('chest', b); a.setIdle('idle'); const off = g.eng.onUpdate?.(dt => { if (!b.parent) return off?.(); w.rotation.y -= dt * .9 }); return [a, { x, z, face: 'n' }]
  })
}
/** 保温桶：桶身、提梁、能揭下来的盖子，里头是面和一个鸡蛋 */
function lunchPot() {
  const o = new THREE.Group(), M = (c, r = .4) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), add = (geo, m, y, to = o) => { const q = new THREE.Mesh(geo, m); q.position.y = y; q.castShadow = true; to.add(q); return q }
  add(new THREE.CylinderGeometry(.125, .115, .23, 20), M('#3f7f8f'), 0); add(new THREE.CylinderGeometry(.128, .128, .022, 20), M('#e9e4d6'), -.06); add(new THREE.CylinderGeometry(.13, .13, .016, 20), M('#cfd6d3', .25), .112)
  add(new THREE.CylinderGeometry(.112, .112, .01, 18), M('#f4e3b8', .7), .116); const w = add(new THREE.SphereGeometry(.055, 14, 8), M('#fffaf0'), .12); w.scale.set(1, .35, .85); const y = add(new THREE.SphereGeometry(.024, 10, 6), M('#f2a72e'), .137); y.scale.y = .5
  const h = add(new THREE.TorusGeometry(.135, .009, 6, 20, Math.PI), M('#8a6a48', .7), .1); h.rotation.y = 0
  const lid = new THREE.Group(); add(new THREE.CylinderGeometry(.112, .134, .055, 20), M('#e9e4d6'), .012, lid); add(new THREE.CylinderGeometry(.03, .036, .025, 12), M('#3f7f8f'), .05, lid); lid.position.y = .13; o.add(lid); o.userData.lid = lid; return o
}
const windless = () => S.flags.c3_done && !S.flags.c4_done         // 定风开着的那几天

// ───── 光：只在这张图里微调 ─────
const TUNE_DAY = {
  dawn: { light: [112, 24], lightInt: 3.9, sun: [16, 4.5], fogDen: .0026, fogStart: 34, mist: .22, zenith: '#5c98dc', horizon: '#ffc7a6', shadowInt: .85, exposure: 1.1 },
  noon: { fogDen: .0022, fogStart: 40, mist: .06, light: [214, 47], sun: [40, 40], horizon: '#b4dcf2', deep: '#0b5c92', shallow: '#3fa8b8', reflect: .66, rough: .5 },
  golden: { light: [262, 20], lightInt: 4.2, sun: [357, 5.2], sunSize: .75, fogDen: .0024, fogStart: 38, mist: .1, glowInt: 1.15, zenith: '#5f7cc0', horizon: '#ffc78a', deep: '#35617c', shallow: '#d8a878', rough: .36 },
  dusk: { fogDen: .003, fogStart: 36, mist: .14, sun: [357, -1.5], lightInt: 1.5, hemiInt: 1.9 },
}
const TUNE_SNOW = {
  night: { light: [214, 46], lightCol: '#9fbcff', lightInt: 1.15, hemiSky: '#6c8ad4', hemiGround: '#5a68a0', hemiInt: 1.35, zenith: '#0a1434', horizon: '#34508a', fog: '#263c70', fogDen: .0068, fogStart: 19, stars: .25, clouds: .7, exposure: 1.02, saturation: 1.02, bloom: .7, vignette: .3, lamp: 1, mist: .12 },
  noon: { light: [146, 37], lightCol: '#fff1de', lightInt: 4.1, hemiSky: '#a4c4ff', hemiGround: '#d6e2f8', hemiInt: 1.4, sun: [52, 16], zenith: '#2f7fdc', horizon: '#cfe8fa', fog: '#d8e8f6', fogDen: .0026, fogStart: 34, mist: .1, clouds: .15, cloudShadow: 0, snowline: .5, exposure: .98, saturation: 1.1, contrast: 1.07, bloom: .42, bloomThr: 1.02, shTint: '#6f8fd8', hiTint: '#fff6ea', split: .2, shadowSoft: 3, shadowInt: .88, vignette: .07 },
}

const POINTS = {
  day: {
    path_up: { x: 5.4, z: 7.4, face: 'w' }, fork_yun: { x: -25.3, z: 21.9, face: -1.9 }, stall_xm: { x: 12.7, z: 7.4, face: 'n' }, stall_zy: { x: 13.7, z: 7.65, face: 'n' }, stall_in: { x: 10.9, z: 8.8, face: 'e' }, stall_in2: { x: 11.9, z: 8, face: 'e' }, stall_in3: { x: 10.4, z: 9.7, face: 'e' }, stall_out: { x: 13.9, z: 8.6, face: 'n' }, nai_give: { x: 14.5, z: 7.35, face: -1.2 }, nai_home: { x: 14.3, z: 5.35, face: 's' }, stall_yun: { x: 15.6, z: 8.4, face: 'n' }, stall: { x: 14.2, z: 6.4 },
    gate_zy: { x: -7.6, z: 3.1, face: 'w' }, gate_xm: { x: -6.3, z: 2.6, face: 'w' }, gate_yun: { x: -5.6, z: .4, face: 'n' }, gate: { x: -7.4, z: 2.2 }, kpi: { x: -5.3, z: 3.6 }, kpi_zy: { x: -5.75, z: 4.75, face: 1.95 },
    fadai: { x: FAD.x - .1, z: FAD.z + .02, face: 'n' }, fadai_stand: { x: .9, z: -9.7, face: 'n' }, fadai_lu: { x: 1.1, z: FAD.z, face: 'n' }, fadai_xm: { x: -.6, z: -9.5, face: 'n' }, fadai_yun: { x: 6, z: -11.7, face: 'n' }, fadai_sj: { x: 2.95, z: -10.4, face: -2.65 }, sj_yun: { x: 4.75, z: -11, face: 2.05 }, xm_letter: { x: .55, z: -10.35, face: 2.5 }, shenji: { x: -4.6, z: -3.4 }, fadai_san: { x: 2.3, z: FAD.z, face: 'n' }, fadai_cam: { x: .8, z: -12.6, y: LEVEL }, burn: { x: .3, z: -9 }, box: { x: 16.6, z: 7.2 },
  },
  golden: {
    terrace_in: { x: -9, z: -2.5, face: 'e' }, terrace: { x: 1.9, z: -7.4, face: 'n' }, yun_luo: { x: 2.2, z: -9.4, y: LEVEL }, lake_view: { x: .6, z: -13.4, y: LEVEL }, path_down: { x: 4.9, z: 3.9, face: 'n' }, path_exit: { x: 15.5, z: 8.4, face: 'e' }, farewell: { x: 2.4, z: .9, y: LEVEL }, xm_pack: { x: .4, z: -7, face: 'w' }, xm_let: { x: -.3, z: -5.5, face: -1.1 }, yun_rail: { x: 3.1, z: -10.9, face: 'n' }, yun_near: { x: -.1, z: -8.3, face: 'e' }, yun_side: { x: 2.1, z: -10.6, face: 'e' }, lu_side: { x: -1.5, z: -3.7, face: 'w' }, xm_rail: { x: -.5, z: -12.1, face: 'n' }, pages: { x: -.45, z: -12.2, face: 'n' }, duo: { x: -.5, z: -7, y: LEVEL }, zy_rail: { x: -.4, z: -11.2, face: 'n' }, zy_face: { x: -1.5, z: -7, face: 'e' },
  },
  snow: { hut_stool: { x: ROOM.x + .75, z: ROOM.z - .3, face: .25 }, hut_door: { x: ROOM.x + 1.7, z: ROOM.z + 1.55, face: 's' }, hut_path: { x: 4, z: -3.6, face: 'n' }, hut_yard: { x: .3, z: -7.95, face: -1.4 }, sill: { ...hutLocal(-.84, 2.02), face: HUT.r }, snow_yun: { x: -1.9, z: -9.5, face: 'e' }, egg: { ...hutLocal(-.2, 2.35) }, story_yun: { ...hutLocal(1.1, 3.3), face: -.9 } },
}
const SPAWN = { day: { x: -28.5, z: 23.2, face: 'e' }, golden: { x: -1.2, z: -6.7, face: 'w' }, snow: { x: 1.7, z: 24.6, face: 'n' }, after: { x: -28.5, z: 23.2, face: 'e' }, hut: { x: 1.9, z: 25.6, face: 'n' } }

const def = {
  id: 'cangshan', name: () => ({ snow: '苍山·雪线', hut: '苍山·雪线' })[P] || '苍山·半山', sub: '玉带路', place: 'cangshan', size: [80, 64], seed: 77,
  camera: { dist: 17, pitch: 38, horizon: .285 }, bounds: { x0: -30, x1: 15, z0: -10.5, z1: 24 },
  tod: (s, sp) => { P = phase(sp); return P === 'golden' ? s.flags.c3_dingfeng ? 'dusk' : 'golden' : P === 'snow' ? 'night' : 'noon' },
  wind: () => P === 'snow' || windless() ? [1, 0, 0] : P === 'golden' ? [1, .1, .5] : [.8, .2, .5],
  music: () => P === 'snow' ? null : P === 'hut' ? 'snow_morning' : 'cangshan', amb: () => P === 'snow' || P === 'hut' ? 'snow' : windless() ? 'room' : 'mountain',
  spawns: { default: { ...SPAWN.day }, morning: SPAWN.day, inn_golden: SPAWN.golden, snowpath: SPAWN.snow, hut_visit: SPAWN.hut, from_hut: { x: 15.6, z: 9.4, face: 'w' } },
  points: {},

  build(ctx) {
    const { eng } = ctx; for (const k in def.points) delete def.points[k]
    const snow = P === 'snow' || P === 'hut'; Object.assign(def.points, structuredClone(POINTS[snow ? 'snow' : P === 'golden' ? 'golden' : 'day'])); def.spawns.default = SPAWN[P]
    tuneTod(ctx, snow ? TUNE_SNOW : TUNE_DAY); eng.setTimeOfDay(eng.lights.name); const here = W = {}; onLeave(ctx, () => { if (W === here) W = null; G().audio.setMuffle?.(S.muffle || 0, 1) })
    if (snow) { eng.cam.config(CAM); Object.assign(W, buildSnow(ctx, P)); if (P === 'snow') snowWalk(ctx); if (P === 'snow') block(ctx, { ayun: [.9, 21.6, 's'] }) }
    else {
      Object.assign(W, buildDay(ctx, P))
      if (P === 'golden') { block(ctx, { xiaoman: [.5, -5.6, 'w'], ayun: [4.4, -11.2, 'n'] }); if (S.flags.c3_dingfeng) W.lake.setCalm(-200) }
      if (windless()) { W.lake.setCalm(-200); W.lake.water.userData.set({ swell: 0 }) }
      if (P === 'day' && !S.flags.c3_up) block(ctx, { ayun: [-22.6, 21.9, 'n'], xiaoman: [-26.9, 23, -1.7] })
    }
  },

  on: {
    enter: [
      { scene: 'ch3_up', if: '!c3_up && !c3_boss && !c3_tanpai && !c3_done', once: false },
      { scene: 'ch3_letter', if: 'c3_boss && !c3_letter && !c3_tanpai', once: false },
      { scene: 'ch3_tanpai', if: 'c3_dingfeng && !c3_tanpai', once: false },
      // 剧本里换图时 c3_snow 还没置位，这条会被预选中；真跑到时再判一次，读档才会真的重演
      { do: g => S.flags.c3_snow ? null : g.startScene('ch3_snow'), if: 'c3_tanpai && !c3_snow', once: false },
    ],
    trigger: {
      rail: { scene: 'ch3_dingfeng', if: 'c3_letter && !c3_dingfeng && !c3_tanpai', once: false },   // 读完信让玩家自己走到栏杆边，再起戏
      stall: { scene: 'ch3_stall', if: 'c3_up && !c3_stall' },
      inn_door: [{ scene: 'ch3_early', if: 'c3_up && !c3_stall', once: false }, { scene: 'ch3_inn', if: 'c3_stall && !c3_inn', once: false }, { do: g => g.gotoMap('maze_fog', 'start'), if: 'c3_kailu && !c3_boss', once: false }],
      hut: [{ do: enterHut, if: 'c3_snow && !c3_hut', once: false }],
      down: { do: async g => { if (S.flags.c3_done) return g.gotoMap('oldtown', 'default'); g.ui.toast(S.flags.c3_stall ? '信还在包里。先把它送到' : '往回走就是古城。信还没送到'); await g.eng.player.moveTo(-31, 24.2) }, once: false },
      to_hut: { do: g => { setFlag('cs_hut', 1); return g.gotoMap('cangshan', 'hut_visit') }, once: false }, leave_hut: { do: g => { setFlag('cs_hut', 0); return g.gotoMap('cangshan', 'from_hut') }, once: false },
    },
    talk: {
      luyiming: [{ scene: 'npc_luyiming_5', if: 'ch>=5' }, { scene: 'ch3_early', if: 'c3_up && !c3_stall', once: false }, { scene: 'ch3_inn', if: 'c3_stall && !c3_inn', once: false }, { do: g => g.gotoMap('maze_fog', 'start'), if: 'c3_kailu && !c3_boss', once: false }, 'npc_luyiming_3'], 审计员: 'npc_shenji_3', 三号客人: 'npc_sanhao_3',
      土豆奶奶: [{ scene: 'ch3_stall', if: 'c3_up && !c3_stall', once: false }, g => sayN(g, '土豆奶奶', S.flags.c3_done ? '那个姑娘后来自己上来吃了一个。付了三个的钱。' : S.flags.c3_kailu ? '还没吵完？' : '慢点走。山又不会下班。')],
    },
    interact: {
      ...pickRules(['cs1', 'cs2', 'cs3', 'cs4', 'cs5']),
      cs_punch: g => note(g, S.flags.c3_letter ? ['打卡机还亮着。没有人来打。', '屏幕上写：检测到长时间无人努力，已自动关机。'] : ['冥想打卡，六点整开始。迟到一分钟，扣宁静两分。', '（周逸）：扫了一下工牌。它居然滴了一声', '屏幕上写：外部人员，今日焦虑已记录。']),
      cs_funnel: g => note(g, ['来了，坐下了，放空了，还想来。最后一格写着百分之四。', '（周逸）：图画得真好。', '（周逸）：……我夸它干什么。']),
      cs_box: g => note(g, S.flags.c3_stall ? ['黄箱子，葱长得很好。箱底有一行磨花了的字：准时达。'] : ['一只外卖箱，黄的，里面种着葱。']),
      cs_stream: g => note(g, ['溪水一直在讲话，不带标点。']),
      cs_laugh: g => note(g, ['笑声回收处。箱子是空的，投放口贴着胶带。', '备注：上周收到一声冷笑，已退回。']),
      cs_porridge: g => note(g, ['正念小米粥，一碗。旁边的计数器要求每口嚼三十下。', '（周逸）：粥。']),
      cs_hutdoor: g => note(g, ['门还是不锁。炉子边上多了一捆柴，和一张条子：借宿的人留。', '（周逸）：他把柴又码齐了一点']),
    },
  },

  calls: {
    ...handCalls,
    /** 开场他扶着路边那棵松树喘气：手臂前伸的那一帧停住 */
    tree_lean: g => { const p = g.eng.player; p.teleport(-28.6, 21.98, 'e'); p.play('point', { loop: true, speed: 0, fade: .01 }); if (p.char) p.char.t = .9 },
    /** 坐到草凳上（凳面 .34） */
    stool_sit: (g, id) => { const a = g.stage.find(id); if (!a) return; g.stage.anim(id, 'sit', true); a.play('sit', { loop: true, seat: .34 }) },
    /** 发呆那一排坐满：散在院子里的客人也过来坐下 */
    fadai_row: g => { for (const [id, x] of [['g5', -4.4], ['g6', -1.1], ['g7', 4.4]]) { const a = g.eng.npcs.get(id); if (!a) continue; a.yOff = 0; a.stop(); const to = { x: FAD.x + x, z: FAD.z, face: 'n' }, sit = () => { a.setIdle('sitGround'); a.unhold() }; if (g.opts.fast) { sit(); a.teleport(to.x, to.z, 'n') } else g.stage.ghost(a, to).then(sit) } },
    /** 陆一鸣和那封信：up 真的站起来（他平时的待机是坐摇椅）| take 接过来，翻两下 | hold 捏在手里不还 */
    lu_letter: (g, k) => {
      const a = g.stage.find('luyiming'); if (!a) return
      if (k === 'up') { a.setIdle('idle'); a.play('idle', { loop: true }); a.unhold(); return }
      if (k === 'hold') { a.unhold(); hand(g, 'luyiming', 'letter', 600, 'keep'); return }   // 道具信在远处的低模里不画，用真的一张
      tween(1.1).then(() => { hand(g, 'luyiming', 'letter', 600, 'keep'); a.play('work', { loop: true, speed: .45 }) })
    },
    burn_jiama: g => burnJiama(g, def.points.burn || g.eng.player),
    ayun_fade1: g => fadeAyun(g, .55, 3), ayun_fade2: g => fadeAyun(g, .45, 3),
    // 黄昏
    guests_in: g => guestsIn(g),
    /** 罗总和两个背机器的，从院门那头（镜头外）走上来 */
    luo_in: async g => {
      const a = g.stage.find('luozong'), P = def.points, go = (q, p, wait, speed) => tween(wait).then(() => q.moveTo(p.x, p.z, { speed })).then(() => { if (Math.hypot(q.x - p.x, q.z - p.z) > .8) return g.stage.ghost(q, p) }).then(() => q.face(p.face ?? 'n'))
      const C = crew(g); if (g.opts.fast || g.skipping?.()) { a?.teleport(P.terrace.x, P.terrace.z, P.terrace.face); C.forEach(([q, p]) => q.teleport(p.x, p.z, 'n')); return }
      C.forEach(([q, p], i) => { go(q, p, .5 + i * .55, 2.9) }); if (a) await Promise.race([go(a, P.terrace, 0, 2.9), tween(5.5)])
    },
    // 罗总一走，客人也散了；剩下的话只有他们三个听见
    guests_out: g => { if (W) W.leaving = 1; ['luozong', 'crew1', 'crew2', 'g1', 'g2', 'g4', 'g5', 'g6', 'g7', '三号客人', '审计员', 'luyiming'].forEach((id, i) => { const a = g.eng.npcs.get(id); if (!a) return; if (g.opts.fast) { a.visible = false; return } a.unhold(); a.idle = 'idle'; setTimeout(async () => { const x = -9 - i * .3, z = -2.2 - (i % 3) * .4; await a.moveTo(x, z, { speed: 1.7 }) || await a.moveTo(x, z, { direct: true, speed: 1.7 }); a.visible = false }, i * 320) }) },
    /** 看看她，又看看周逸；退一步，朝周逸欠身 */
    luo_leave: g => {
      const a = g.stage.find('luozong'), x = g.stage.find('xiaoman'), p = g.eng.player; if (!a || g.opts.fast) return
      const on = () => !a.path                                       // 已经走开了就别再摆姿势
      a.unhold(); if (x) a.lookAt(x)
      ;(async () => { await tween(.6); if (!on()) return; a.lookAt(p); await tween(.5); if (!on()) return; const dx = a.x - p.x, dz = a.z - p.z, d = Math.hypot(dx, dz) || 1, x0 = a.x, z0 = a.z; await tween(.5, k => { if (on()) { a.x = x0 + dx / d * .45 * k; a.z = z0 + dz / d * .45 * k } }); if (on()) a.play('bow', {}) })()
    },
    /** 手伸出去，停在那儿（接雪、扶树） */
    reach: (g, id) => { const a = g.stage.find(id); if (!a) return; g.stage.anim(id, 'point', true); a.play('point', { loop: true, speed: 0, fade: .3 }); if (a.char) a.char.t = .9 },
    /** 阿云想去够风车：抬到一半，停住 */
    ayun_reach: g => { const a = g.stage.find('ayun'); if (!a) return; a.face(2.2); g.stage.anim('ayun', 'point', true); a.play('point', { loop: true, speed: .3 }); tween(1.05).then(() => { if (a.anim === 'point' && a.char?.playing) a.char.playing.speed = 0 }) },
    phones_up: g => { ['g1', 'g2', 'g4', 'g5', 'g6', 'g7', '三号客人'].forEach((id, i) => setTimeout(() => { const a = g.eng.npcs.get(id); if (!a) return; a.play('phone', { loop: true }); sfx('camera', { vol: .35, pan: a.x / 9 }) }, g.opts.fast ? 0 : 200 + i * 260)) },
    dingfeng_start: dingfeng,
    fadai_game: fadaiGame, yun_score: yunScore, letter_light: letterLight, shot_open: shotOpen, shot_read: shotRead, shot_close: shotClose, unsend,
    pages_drop: g => { if (W) W.pages = pagesDrop(g, { x: -.45, y: LEVEL + 1.0, z: -12.95 }) }, pages_take: async g => { const o = W?.pages; if (!o) return; sfx('page'); const y = o.position.y; await tween(.7, k => { o.position.y = y + k * .4; o.position.z = -12.95 + k * .5; o.scale.setScalar(1.25 * (1 - k * .5)) }); o.removeFromParent(); W.pages = null },
    /** 罗总一开口，颜色回来一点。但只回来一点 */
    dingfeng_back: g => { g.eng.setGrade({ saturation: (S.sat ?? 1) * .86, warmth: 0 }, 3) },
    /** 抬头：云缝里那截白的。十年没见过雪的人，第一眼 */
    peak_look: async g => { const t = innerHeight > innerWidth; await cam({ x: t ? -36 : -40, y: 14, z: -2 }, { dist: 24, pitch: 14, horizon: t ? .6 : .5, time: 3.4 }) },
    egg_put: g => eggPut(g, def.points.egg, W?.potLid), egg_gone: eggGone, story_blow: blow,
    /** 膝盖上那封信：1 搁在手边 | 2 捧起来看 | 0 收了 */
    lu_page: (g, k) => { const a = g.stage.find('luyiming'); if (!a) return; k === '0' ? handOff(g, 'luyiming') : hand(g, 'luyiming', k === '2' ? 'page' : 'letter', 900, 'keep'); if (k === '2') { a.play('give', { loop: true, speed: .012, fade: .5 }); a.char.t = .75 } else if (k === '0') a.unhold() },
    page_on: (g, id, k) => { k === '0' ? handOff(g, id) : hand(g, id, 'page', 900, 'keep') },
    /** 陆一鸣端来的保温桶：1 端在怀里 | 0 放在雪地上 */
    lu_pot: (g, k) => {
      const a = g.stage.find('luyiming'); if (!a) return
      if (k === '1') { W.pot?.removeFromParent(); W.pot = lunchPot(); a.char.carrying = true; W.pot.position.set(0, -.1, .235); a.char?.attach?.('chest', W.pot); return }
      const o = W.pot; if (!o) return; const x = a.x + Math.sin(a.angle) * .46, z = a.z + Math.cos(a.angle) * .46, put = () => { a.char.carrying = false; o.position.set(x, g.eng.nav.heightAt(x, z) + .13, z); o.rotation.set(0, 0, 0); g.eng.mapRoot.add(o); sfx('step_snow', { vol: .5 }) }
      W.potAt = { x, z }; if (g.opts.fast) return put(); a.play('pickup', {}); return tween(.55).then(put).then(() => tween(.5))
    },
    /** 周逸走到桶跟前，弯腰抱起来 */
    pot_take: async g => {
      const p = g.eng.player, o = W.pot, q = W.potAt; if (!o || !q) return
      const up = () => { p.char.carrying = true; o.position.set(0, -.12, .225); o.rotation.set(0, 0, 0); p.char.attach('chest', o) }; if (g.opts.fast || g.skipping?.()) return up()
      const dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz) || 1; await Promise.race([p.moveTo(q.x + dx / d * .48, q.z + dz / d * .48), tween(3)]); p.stop(); p.lookAt(q); await tween(.15); p.play('pickup', {}); await tween(.6); up(); sfx('step_snow', { vol: .35 }); await tween(.45); p.unhold()
    },
    /** 坐下以后揭盖：盖子搁在手边，面冒着热气 */
    pot_open: async g => {
      const p = g.eng.player, o = W.pot, q = def.points.egg; if (!o) return; p.char.carrying = false; const y = g.eng.nav.heightAt(q.x, q.z), lid = o.userData.lid
      const from = new THREE.Vector3(); lid.getWorldPosition(from); g.eng.mapRoot.add(lid); lid.position.copy(from); sfx('cup', { vol: .3 }); const k0 = g.opts.fast ? 0 : .7, to = new THREE.Vector3(q.x, y + .035, q.z)
      o.position.set(0, -.215, .215); await tween(k0, k => { lid.position.lerpVectors(from, to, k); lid.position.y += Math.sin(k * Math.PI) * .1; lid.rotation.x = Math.PI * k }); lid.position.copy(to); lid.rotation.x = Math.PI; W.potLid = lid
      if (!g.opts.fast) p.play('eat', { loop: true }); let n = 0; const off = g.eng.onUpdate(dt => { if (!o.parent) return off(); if ((n += dt) < .5) return; n = 0; const v = o.getWorldPosition(from); g.eng.fx.burst('smoke', { x: v.x, y: v.y + .16, z: v.z }, { n: 1, spread: .05, scale: .45 }) })
    },
    lu_wipe: g => { const a = g.stage.find('luyiming'); a?.char?.setTint?.('#4f83c4', .12) },
    // 雪
    snow_first: snowFirst, hut_sleep: hutSleep, hut_wake: hutWake, snow_vista: snowVista,
    vista_close: () => { cam({ x: innerHeight > innerWidth ? -1.75 : -1.9, y: 2.2, z: -11.2 }, { dist: 13.5, pitch: 30, horizon: .36, time: 4 }) },
    /** 他坐到门槛上去了：镜头跟过去，她也在里头 */
    vista_sit: () => { cam({ x: innerHeight > innerWidth ? -4.9 : -3.6, y: 2.2, z: -11.8 }, { dist: 12, pitch: 29, horizon: .36, time: 2.4 }) },
    /** 他抱着桶先走，她在后头慢慢跟过来 */
    yun_after: g => { const a = g.stage.find('ayun'), q = def.points.story_yun; if (!a) return; a.free = true; if (g.opts.fast) return a.teleport(q.x, q.z, q.face); tween(1.1).then(() => a.moveTo(q.x, q.z, { speed: 1.5 })).then(() => a.face(q.face)) },
    yun_near: g => { const a = g.stage.find('ayun'), q = def.points.story_yun; if (!a) return; a.free = true; if (Math.hypot(a.x - q.x, a.z - q.z) > .5) return g.stage.ghost(a, q); a.stop(); a.x = q.x; a.z = q.z; a.face(q.face) },
    story_papercut: g => papercut(g, true), story_end: g => papercut(g, false),
  },
}
export default def

const note = async (g, L) => { for (const t of L) { const m = t.match(/^（周逸）：(.*)/); m ? await g.ui.dialog.say({ who: '周逸', id: 'zhouyi', expr: 'normal', text: m[1], inner: true }) : await g.ui.dialog.narrate(t) } await g.ui.dialog.close() }
const sayN = async (g, who, text) => { await g.ui.dialog.say({ who, id: who, expr: 'normal', text }); await g.ui.dialog.close() }

// ═════════════════════ 定风 ═════════════════════
/** 机器在十九座峰上同时开了。没有爆炸，没有光。是一样一样地没有了。 */
async function dingfeng(g) {
  const { eng, audio } = g, w = W; if (!w?.lake) return
  audio.setSpace?.('dead'); audio.stop(.6)
  // ① 半秒：什么都还在，只是低了一度
  eng.setGrade({ saturation: (S.sat ?? 1) * .93, warmth: -.012 }, 5); await tween(.6)
  // ② 风车从远到近，一只一只停；旗和风铃垂下来；鹰的翅膀僵住
  const list = [...w.wheels.userData.wheels].sort((a, b) => a.x - b.x), last = list.pop()
  list.forEach((p, i) => setTimeout(() => { p.brake = 0; if (i % 3 === 0) sfx('ui_move', { vol: .22, rate: .6, pan: p.x / 9 }) }, g.opts.fast ? 0 : 250 + i * 270))
  eng.setWind(1, 0, 0, 4.2); tween(7, k => { w.hawk.userData.sink = k })
  audio.ambience(['birds'], { fade: 1.6 }); audio.setWind?.(0)
  // ③ 湖：镜子的边从对岸一路推到脚底下
  const u0 = 430; w.lake.water.userData.set({ foam: 0 })
  await tween(4.6, k => { w.lake.setCalm(lerp(u0, 60, k)); w.lake.water.userData.set({ swell: lerp(1.1, .25, k) }) }, lin)
  audio.ambience([], { fade: .5 })                                  // ④ 最后一只鸟也停了
  // ⑤ 最边上那只还想再转一圈，转了半圈
  last.brake = 5.2; await tween(.75); last.brake = 0
  eng.setGrade({ saturation: (S.sat ?? 1) * .5, warmth: -.02 }, 4)     // 声音抽走的同时，颜色也跟着退
  await tween(1.5, k => { w.lake.setCalm(lerp(60, -200, k)); w.lake.water.userData.set({ swell: .25 * (1 - k) }) })
  sfx('silence', { vol: .7 }); for (const p of w.wheels.userData.wheels) p.brake = 0
}

// ═════════════════════ 雪夜 ═════════════════════
/** 一路往上：雪越来越大，声音越来越少 */
function snowWalk(ctx) {
  const { eng } = ctx, w = W, p0 = eng.player, v0 = p0.speed; let set = -1, mt = -1, pull = 0, said = 0; const r0 = p0.runSpeed; p0.speed = v0 * .8; p0.runSpeed = r0 * .72; onLeave(ctx, () => { p0.speed = v0; p0.runSpeed = r0 })
  const ECHO = [[.1, '七十八秒。'], [.27, '有人看见了。'], [.44, '我买了两箱可乐。'], [.62, '你把碗洗了。'], [.8, '山上晚上冷。']]
  ctx.onUpdate(() => {
    if (!S.flags.c3_snow || w.inside || w.morning || G().story.running) return
    const p = clamp((25 - eng.player.z) / 34), a = Math.round(lerp(.3, 1, p) * 20) / 20
    if (a !== set) { set = a; eng.fx.weather('snow', a, 2.5) }
    const want = .12 + .42 * ss(0, .55, p) * (1 - ss(.78, .95, p)); if (Math.abs(want - pull) > .06) { pull = want; eng.cam.pullBack(want, 3.5) }
    if (said < ECHO.length && p > ECHO[said][0]) murmur(G(), ECHO[said++][1])
    const m = Math.round(p * 6) / 10; if (m !== mt) { mt = m; G().audio.setMuffle(m * .9, 2) }
  })
  if (S.flags.c3_snow) eng.fx.weather('snow', .3, 0)
}
/** 三片雪，落得很慢，再慢慢多起来 */
async function snowFirst(g) {
  const { eng } = g, p = eng.player, cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'); c.translate(64, 64); c.strokeStyle = '#fff'; c.lineCap = 'round'; c.shadowColor = '#cfe0ff'; c.shadowBlur = 8
  for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -52); c.stroke(); c.lineWidth = 4.5; for (const [y, l] of [[-20, 13], [-35, 11]]) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, y); c.lineTo(s * l, y - l * .75); c.stroke() } }
  const t = new THREE.CanvasTexture(cv), F = []; eng.fx.weather('rain', 0, 1.5); eng.player.play('think', { loop: true })
  eng.cam.focus({ x: p.x, y: p.pos.y + .5, z: p.z - .6 }, { dist: 10.5, time: 3, horizon: .34 })
  for (const [dx, dz, d, s] of [[.5, .55, 0, .11], [-.75, .2, 1.5, .085], [.16, .42, 2.8, .12]]) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, color: '#f4f8ff', opacity: 0 })); m.scale.setScalar(s * 1.5); eng.scene.add(m); F.push({ m, dx, dz, d }) }
  const y0 = p.pos.y + 3.6, y1 = p.pos.y + .95, D = 7.2
  await tween(D, k => { const T = k * D; for (const f of F) { const q = clamp((T - f.d) / 4.2); f.m.material.opacity = Math.min(1, q * 5) * (1 - ss(.97, 1, q)); f.m.position.set(p.x + f.dx + Math.sin(q * 7 + f.d) * .16, lerp(y0, y1, q), p.z + f.dz); f.m.material.rotation = q * 2.2 + f.d } }, lin)
  F.forEach(f => { f.m.removeFromParent(); f.m.material.dispose() }); t.dispose(); eng.player.unhold(); eng.cam.release(3)
}

async function enterHut(g) {
  const { eng, ui, audio } = g, w = W; await eng.player.moveTo(def.points.sill.x, def.points.sill.z, { direct: true }); sfx('door_open'); await ui.fade('out', 1.1); audio.setMuffle(.12, 1.5)
  w.inside = true; w.enter(true); w.room.fire.intensity = 1.5; eng.player.teleport(ROOM.x + .82, ROOM.z + .3, 2.75); w.prints.clear()
  const a = g.stage.find('ayun'); if (a) { a.free = true; a.teleport(ROOM.x + 1.62, ROOM.z + 2.85, -2.5) }
  let t = 0; w.off = eng.onUpdate(dt => { if (w.inside && !w.morning && (t -= dt) < 0) { t = .28; eng.fx.burst('snow', { x: ROOM.x + Math.random() * 3.4, y: 2.6, z: ROOM.z + 2.7 + Math.random() * 1.2 }, { n: 2, speed: .12, life: 5, scale: .7, dir: [0, -.5, 0], spread: .3 }) } })
  return g.startScene('ch3_hut')
}
function hutSleep(g) { const p = g.eng.player, w = W; if (!w?.room) return; p.stop(); p.x = w.room.bed.x + .12; p.z = w.room.bed.z; p.angle = p.want = Math.PI / 2; p.blob = 0; p.sync(0, true); p.play('sleep', { loop: true, seat: .52 }); w.room.quilt.visible = true; p.char?.face?.('closed'); tween(9, k => { w.room.fire.intensity = lerp(1.5, .7, k) }) }
/** 第二天：窗里进来很厚的光 */
function hutWake(g) {
  const { eng } = g, w = W, r = w.room; w.morning = true; w.off?.(); eng.fx.clear(); eng.cam.pullBack(0, .01); r.fire.intensity = .25; r.dawn.intensity = 1.5; g.audio.setMuffle(0, 2)
  const x = ROOM.x - .4, z = ROOM.z - 1.3; w.rays = eng.fx.godrays({ x, z: z + .7, y: 0, h: 2.6, count: 5, width: 1.5, tilt: -.35, color: '#fff2dc', intensity: .5 }); eng.fx.weather('motes', .5, 1)
  { const b = new THREE.Mesh(new THREE.BoxGeometry(.2, .045, .12), new THREE.MeshStandardMaterial({ color: '#2f7a62', roughness: .4 })), s = new THREE.Mesh(new THREE.BoxGeometry(.12, .004, .05), new THREE.MeshStandardMaterial({ color: '#f4f1e6' })); s.position.y = .024; b.add(s); b.position.set(r.bed.x - .42, .66, r.bed.z + .36); b.rotation.y = .3; b.castShadow = true; eng.mapRoot.add(b) }   // 枕头边上那只充电宝
  const p = eng.player; p.x = r.bed.x + .1; p.z = r.bed.z + .62; p.angle = p.want = .25; p.blob = .42; p.sync(0, true); p.play('sit', { loop: true, seat: .5 }); r.quilt.position.x -= .1; r.quilt.position.y += .0; const a = g.stage.find('ayun'); if (a) a.visible = false
}
/** 推门：过曝半秒，满世界的雪 */
async function snowVista(g) {
  const { eng, ui } = g, w = W, fl = document.createElement('div'); fl.style.cssText = 'position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:4;transition:opacity .45s ease-in'; ui.root.prepend(fl); sfx('door_open')
  const f = g.opts.fast ? 0 : 1; requestAnimationFrame(() => { fl.style.opacity = 1 }); await g.wait(.6 * f)
  w.rays?.(); w.inside = false; w.after = 1; w.enter(false); w.cloud.visible = true; w.south.visible = false; w.prints.clear()   // 南边的树别挡这一眼；雪地上一个脚印都没有
  g.audio.ambience(['birds', 'snow'])
  const s = def.points.sill, p = eng.player, a = g.stage.find('ayun'); def.points.hut_door = s; p.teleport(s.x, s.z, 1.25); p.char?.face?.('surprised'); if (a) { a.visible = true; a.free = true; a.teleport(-.6, -9.4, -1.7) }
  const tall = innerHeight > innerWidth, v = { x: tall ? -2.6 : 1.4, y: 2.9, z: -13.6 }; await cam(v, { dist: 19, pitch: 21, horizon: .5, time: .01 }); eng.fx.weather('motes', .35, 0)
  fl.style.transition = 'opacity 2.6s ease-out'; void fl.offsetWidth; fl.style.opacity = 0; setTimeout(() => fl.remove(), 3000)
  await cam({ ...v, x: v.x - .4 }, { dist: 23, pitch: 19, horizon: .52, time: 6 })
}
