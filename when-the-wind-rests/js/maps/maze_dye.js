// 第二章纸境【染布阵】。规则与院子连通关系在 _maze_logic.js（node tools/maze/verify.mjs 穷举：两万多个状态没有死局）。
//
// 一张连着的图：白纸底下是一片布的海，路是架在海上的木台。朝北的边上挂着布帘；人走到帘子北边，帘子就沉进海里，不挡视线。
// 五道题，一题一个新念头：
//   d2 漂（多了能退）  d5 晾（缸只吃四道，第五道要见风）  dw 素（谁染不上？）  dp 扎（想留住的先扎，再往深了染）  df 三层三个人
// 存档旗标：c2_v 几道，c2_wet 湿不湿，c2_p 扎住的花几道（-1 没有），c2_open 开了的门（逗号串），c2_df 三重帘贴到哪
import { handCalls, hand as handOut } from './_hand.js'
import { OPS, DOORS, NUM, V_NAMES, VAT_MAX, WHO, FIXED, layerFor, fits } from './_maze_logic.js'
import { G, say, clamp, card, folk, folkNpc, foe, hookFoes, chest, chestRules, hints, rest, skits, vividMat, idle } from './_maze.js'
import { DYES } from '../kit/dye.js'
import { signRect, brushText } from '../kit/signs.js'
import { TOD } from '../engine/index.js'
import { S, setFlag } from '../state.js'
import * as THREE from 'three'

// # 木台　字母/数字 = 门口（门在这一格的南边）　? = 没盖戳的布后头，推得开
const MAP = [
  '    #####    ', // 0  尽头
  '    #####    ',
  '    #####    ',
  '    #####    ',
  '      F  ?   ', // 4  三重帘
  '  #########  ', // 5  末院：四样家什都有
  '  #########  ',
  '   P         ', // 7  花布门
  '  ####       ', // 8  扎花院
  '  ####       ',
  '  ####       ',
  '    ######   ', // 11 窄路：刷指甲的姑娘
  '         W ? ', // 12 素门
  '       ##### ', // 13 歇脚院
  '       ##### ',
  '       ##### ',
  '   b   5     ', // 16 五道的门；一道的小门
  '  #######    ', // 17 催人的圈、染缸、晾杆
  '  #######    ',
  '  #######    ',
  '        2  a ', // 20 二道的门；三道的小门
  '     ####### ', // 21 漂布院
  '     ####### ',
  '     ####### ',
  '     #       ',
  '  ####       ', // 25 一模一样的客人
  '  4          ', // 26 四道的门
  ' #####       ', // 27 起点
  ' #####       ',
  ' #####       ',
]
const C = 2.8, CX = c => (c - 6) * C, CZ = r => (r - 15) * C, at = (c, r) => ({ x: CX(c), z: CZ(r) })
const cell = (c, r) => (MAP[r] || '')[c] || ' ', floor = (c, r) => cell(c, r) !== ' '
const DOOR_OF = { 4: 'd4', 2: 'd2', a: 'o3', 5: 'd5', b: 'o1', W: 'dw', P: 'dp', F: 'df' }
export const LV = ['#f1ead8', '#b4d4e4', '#74afd3', '#3b7fb8', '#20508e', '#122c60']           // 素 月白 天青 缸青 深蓝 藏青
const F = () => S.flags
const cloth = () => ({ v: F().c2_v || 0, wet: !!F().c2_wet, p: F().c2_p > 0 ? F().c2_p : null })
const isOpen = d => (F().c2_open || '').split(',').includes(d)
const done = () => Object.fromEntries((F().c2_df || '').split(',').filter(Boolean).map(q => q.split(':')))
let cur = null

// ───────── 布的画：同一套画法用在门上、手里、左下角的小布样 ─────────
const rngOf = s => () => (s = Math.imul(s ^ s >>> 15, s | 1) + 0x6D2B79F5 | 0, ((s ^ s >>> 14) >>> 0) / 4294967296)
export function clothCanvas(v, p, { w = 256, h = 320, green = 0, stamp = '', seed = 7 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), R = rngOf(seed + v * 31), base = new THREE.Color(LV[v]); if (green) base.lerp(new THREE.Color('#6fae7c'), green)
  x.fillStyle = '#' + base.getHexString(); x.fillRect(0, 0, w, h)
  for (let i = 0; i < 90; i++) { const a = R() * w, b = R() * h, r = 14 + R() * 46, g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, R() < .5 ? 'rgba(255,255,255,.07)' : 'rgba(8,20,50,.08)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(a - r, b - r, 2 * r, 2 * r) }
  x.globalAlpha = .1; x.strokeStyle = '#fff'; for (let i = 0; i < h; i += 4) { x.beginPath(); x.moveTo(0, i + R() * 2); x.lineTo(w, i + R() * 2); x.stroke() } x.globalAlpha = 1
  if (p !== null && p !== undefined) { // 扎住的花：蝴蝶。底子和花一样深的时候看不出来，跟真的一样
    const q = document.createElement('canvas'); q.width = q.height = w; const y = q.getContext('2d'); y.fillStyle = 'rgba(255,255,255,.35)'; y.beginPath(); y.arc(w / 2, w / 2, w * .36, 0, 7); y.fill(); DYES.butterfly(y, w, Object.assign(rngOf(5), {})); y.globalCompositeOperation = 'source-in'; y.fillStyle = LV[p]; y.fillRect(0, 0, w, w); x.drawImage(q, 0, (h - w) / 2); x.drawImage(q, 0, (h - w) / 2)
  }
  if (stamp) { const s = w * .3, n = [...stamp].length; x.save(); x.translate(w / 2, p != null ? h * .16 : h * .4); x.rotate(-.05); x.fillStyle = '#c8402f'; x.fillRect(-s * n / 2 - 6, -s / 2 - 6, s * n + 12, s + 12); x.strokeStyle = '#f6ead0'; x.lineWidth = 4; x.strokeRect(-s * n / 2, -s / 2, s * n, s); brushText(x, stamp, 0, 2, s * .92, '#f6ead0', { dry: 0 }); x.restore() }
  x.fillStyle = 'rgba(10,20,40,.22)'; x.fillRect(0, h - 7, w, 7); x.fillRect(0, 0, w, 5); return c
}
/** 会飘的布面材质 */
function clothMat(canvas) {
  const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  const m = new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 1, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: .22 }); m.defines = { ...m.defines, ENV_ACTOR: '' }
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=position; { float k=clamp(-position.y*.4,0.,1.2); vec2 w=windAt((modelMatrix*vec4(position,1.)).xz); transformed.z+=k*(w.x*.12+w.y*.3+.07*sin(position.x*3.+eTime*1.7+position.y*2.)); transformed.x+=k*w.x*.16; }`) }
  m.customProgramCacheKey = () => 'mzcloth'; return m
}
const clothGeo = (w, h, y = 0) => { const g = new THREE.PlaneGeometry(w, h, 10, 10).translate(0, -h / 2 + y, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .05 * Math.sin(p.getX(i) * 5.5) * (.4 - p.getY(i) * .22)); g.computeVertexNormals(); return g }

export default {
  id: 'maze_dye', name: '染布阵', sub: '纸境', maze: true, battleBg: 'paper:花',
  size: [46, 92], bounds: null, tod: 'paper:花', wind: [.3, .5, .35], music: 'maze_dye', amb: ['wind'], camera: { dist: 17, pitch: 38, horizon: .225 },
  /** default 跟着进度走：读档、打输了退回，都落在正在解的那个院子，不用从头再走 */
  get spawns() {
    const y = { start: { ...at(3, 28.3), face: 'n' }, y1: { ...at(5, 23), face: 'n' }, y2: { ...at(7.5, 19.4), face: 'n' }, y3: { ...at(8, 15.35), face: 'n' }, y4: { ...at(4, 10.2), face: 'n' }, y5: { ...at(4, 6), face: 'n' }, boss: { ...at(6, 3.8), face: 'n' } }
    const home = isOpen('df') ? y.boss : isOpen('dp') ? y.y5 : isOpen('dw') ? y.y4 : isOpen('d5') ? y.y3 : isOpen('d2') ? y.y2 : S.flags.c2_maze_same ? y.y1 : y.start
    return { ...y, default: home, start: home }   // start 也一起走：打输退回用的是进来时的出生点名
  },
  points: { boss: at(6, .9), b_x: { ...at(5.7, 1.8), face: 'n' }, b_z: { ...at(6.35, 2.1), face: 'n' }, b_a: { ...at(5.15, 2.15), face: 'n' }, b_near: { x: CX(6) - .75, z: CZ(.9) + .75, face: 'e' }, b_close: { x: CX(6) - .1, z: CZ(.9) + .3 }, same: at(3.3, 24.9), same_z: { ...at(3.05, 25.25), face: 'e' }, same_x: { ...at(2.75, 24.75), face: 'e' }, same_a: { ...at(2.35, 25.3), face: 'e' },
    ring: at(3.95, 18.3), ring_z: { ...at(4.75, 18.6), face: 'w' }, ring_x: { ...at(5.2, 18.1), face: 'w' }, ring_a: { ...at(5.4, 18.9), face: 'w' }, ring_gap: { ...at(3.25, 18.55), face: 'n' },
    baby: at(9.9, 13.9), baby_z: { ...at(9.45, 14.35), face: 'n' }, baby_x: { ...at(10.05, 14.5), face: 'n' }, baby_a: { ...at(8.95, 14.2), face: 'n' },
    girl: at(6.6, 10.9), girl_z: { ...at(7.3, 11.15), face: 'w' }, girl_x: { ...at(6.95, 11.3), face: 'w' }, girl_a: { ...at(7.7, 11.1), face: 'w' }, girl_near: { ...at(6.45, 11.05), face: 'w' }, vat0: { x: CX(4.75) - .5, z: CZ(27.3) + 1.05, face: 'n' }, vat0x: { x: CX(4.75) - 1.7, z: CZ(27.3) + .7, face: 'e' }, door4: { ...at(2, 26), z: CZ(26) + C / 2 + .95, face: 'n' }, door4x: { x: CX(2) + 1.3, z: CZ(26) + C / 2 + 1.3, face: 'w' } },

  build(ctx) {
    const { eng, kit, env, scene } = ctx, P = kit.place, f = S.flags
    const my = cur = { eng, ctx, doors: {}, t: 0 }; hookFoes(eng)
    // 花是红的墨、蓝的布：墨线偏朱砂，蓝只留给布
    if (!eng.__dyeTod) { eng.__dyeTod = true; eng.on('tod', n => { if (n === 'paper:花' && eng.mapId === 'maze_dye') eng.lights.set({ ...TOD['paper:花'], name: 'paper:花', ink: '#33120f', accent: '#bf4a34', fogDen: .0085, fogStart: 24, mist: .3, lightInt: 2.9 }) }) }
    eng.setTimeOfDay('paper:花')
    ctx.height(() => 0)
    const cellAt = (x, z) => [Math.round(x / C + 6), Math.round(z / C + 15)], inFloor = (x, z) => { const [c, r] = cellAt(x, z); return floor(c, r) }
    const IN = .22                                                    // 台边留一点
    ctx.walkable((x, z) => inFloor(x, z) && inFloor(x + IN, z) && inFloor(x - IN, z) && inFloor(x, z + IN) && inFloor(x, z - IN))
    scene.add(env.makeGround({ size: [70, 116], seg: 6, height: () => -3.4, farY: -3.4, layers: ['paper'], tint: { paper: '#f6ecd9' }, apron: 300 }))
    scene.add(env.makeSky(), env.makeMountains({ layers: 3, near: -220, far: -520, width: 1400, height: [14, 70], snow: 0, seed: 33, y: -3 }))

    // ── 木台 ──
    const items = [], put = (o, x, z, r = 0, y = 0, s = 1) => { items.push(P(o, x, z, r, y, s)); return o }
    { const c = new kit.Clay(3); for (let r = 0; r < MAP.length; r++) for (let a = 0; a < 13; a++) { if (!floor(a, r)) continue; let b = a; while (floor(b + 1, r)) b++; const w = (b - a + 1) * C, n = 4; c.box(w, .3, C, { p: [CX((a + b) / 2), -.44, CZ(r)], c: '#6b3a28', l: 'pwood', uv: .3 }); for (let i = 0; i < n; i++) c.box(w - .02, .15, C / n - .045, { p: [CX((a + b) / 2), -.15, CZ(r) - C / 2 + (i + .5) * C / n], c: ['#f3e8cf', '#efe0c0', '#f5ecd8', '#ecdcba'][(i + r * 3) % 4], l: 'pplain', bev: .012 }); a = b }
      for (let r = 0; r < MAP.length; r++) for (let a = 0; a < 13; a++) if (floor(a, r) && (a * 7 + r * 3) % 4 === 0) for (const k of [-.35, .35]) c.box(.05, .012, .62, { p: [CX(a) + ((r * 5 + a) % 5 - 2) * .4, 0, CZ(r) + k], c: '#8a5a3c' })
      for (let r = 0; r < MAP.length; r++) for (let a = 0; a < 13; a++) { if (!floor(a, r)) continue
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1]]) { if (floor(a + dx, r + dz)) continue; const x = CX(a) + dx * C / 2, z = CZ(r) + dz * C / 2, hx = dz ? C / 2 : 0, hz = dx ? C / 2 : 0
          for (const s of [-1, 1]) c.tube([[x + s * hx, -2.6, z + s * hz], [x + s * hx, .62, z + s * hz]], .055, 5, { c: '#8a5a3c', l: 'pwood', uv: .8 }); c.tube([[x - hx, .55, z - hz], [x, .42, z], [x + hx, .55, z + hz]], .022, 4, { c: '#5a2a1c' })
          c.box(dz ? C : .1, .1, dx ? C : .1, { p: [x, -.06, z], c: '#7a4530' }) } }
      put(c.build('deck'), 0, 0) }

    // ── 布帘：一批实例。站到它北边就沉下去 ──
    const mat = my.mat = vividMat(kit), pats = ['net', 'flowers', 'waves', 'dots', 'strips', 'butterfly'], DYEC = ['#a9cbdf', '#6fa6cf', '#3a7ab5', '#1f4f8e', '#15356c']
    const panelGeo = pats.map((p, i) => { const c = new kit.Clay(20 + i); c.grid((u, v) => [(u - .5) * C * 1.02, -(1 - v) * 5, .09 * Math.sin(u * 13) * (1.2 - v) + .03 * Math.sin(u * 29)], 12, 9, { l: 'dye:' + p, c: '#ffffff', rect: p === 'butterfly' ? [0, .1, 1, 1.75] : [0, 0, 2.4, 4.2], bend: (x, y) => clamp(-y * .22, 0, 1.1), fl: (x, y) => clamp(-y * .05, 0, .16), ph: i * .17, ro: .95 }); c.tube([[-C * .56, .03, 0], [C * .56, .03, 0]], .045, 5, { c: '#ffffff', l: 'pplain' }); return c.build('panel').geometry })
    const panels = [], R = env.rngOf(77)
    for (let r = 0; r < MAP.length; r++) for (let c = 0; c < 13; c++) if (floor(c, r) && !floor(c, r - 1)) { const boss = r === 0; panels.push({ x: CX(c), z: CZ(r) - C / 2 - .12, y: R() < .3 ? 1.7 + R() * .5 : 3.4 + R() * 2.4, s: 1, k: boss ? 5 : R() * 5 | 0, col: DYEC[boss ? 2 : (c * 2 + r * 3 + (R() * 2 | 0)) % 5], ph: R() * 6, hidden: boss }) }
    // 从天上垂下来的大幅
    for (const [c, r, s, y] of [[-1.5, 24, 2.1, 12], [1.2, 21, 1.7, 9], [12.6, 26, 2.3, 13], [9.5, 25.6, 1.5, 7.5], [-1.2, 15, 2.4, 14], [5, 13.4, 1.6, 8.6], [13.6, 17.6, 2, 11], [10.6, 18.4, 1.5, 8], [8.4, 9, 2.1, 12], [12, 8.4, 2.5, 15], [-1.4, 5.4, 2.2, 13], [13.4, 1.6, 2.4, 14], [.6, 1.4, 1.8, 10], [-3.6, 9, 2.6, 16], [16, 12, 2.7, 17], [-4.4, 19.6, 2.6, 15], [16.4, 22, 2.6, 16]]) panels.push({ x: CX(c), z: CZ(r), y, s, k: R() * 6 | 0, col: DYEC[R() * 5 | 0], ph: R() * 6, big: 1 })
    const pm = panelGeo.map((g, i) => { const L = panels.filter(p => !p.hidden && p.k === i), im = new THREE.InstancedMesh(g, mat, Math.max(1, L.length)); im.count = L.length; L.forEach((p, j) => { p.j = j; im.setColorAt(j, new THREE.Color(p.col).convertLinearToSRGB()) }); im.frustumCulled = false; im.castShadow = true; im.receiveShadow = true; im.userData.L = L; scene.add(im); return im })
    const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3()
    my.panels = (dt, t, snap) => { const p = eng.player, C2 = eng.cam.cur; for (const im of pm) { for (const q of im.userData.L) { const dz = q.z - Math.min(p.z, C2.z), want = dz > -.15 && dz < 24 && Math.abs(q.x - p.x) < (q.big ? 11 : 9) ? 1 : 0; q.d = snap ? want : (q.d ?? want) + (want - (q.d ?? want)) * (1 - Math.exp(-dt * 5)); im.setMatrixAt(q.j, M4.compose(V.set(q.x, q.y - q.d * (q.y + 2.6) + Math.sin(t * .6 + q.ph) * .06, q.z), Q, Sc.setScalar(q.s))) } im.instanceMatrix.needsUpdate = true } }

    const SEA = ['#93c6e8', '#559fd8', '#2a77c2', '#1c57a6', '#183f86']
    // ── 布的海：一千多块，一浪一浪 ──
    { const seaMat = mat.clone(); seaMat.userData = { uFade: mat.userData.uFade }; seaMat.defines = { ...mat.defines }; const old = mat.onBeforeCompile
      seaMat.onBeforeCompile = sh => { old(sh); sh.vertexShader = sh.vertexShader.replace('vec3 transformed = kitWind(position, normal);', 'vec3 transformed = kitWind(position, normal);\n#ifdef USE_INSTANCING\n{ vec3 ip=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz; float a=ip.z*.34+uTime*.85+sin(ip.x*.16)*1.4; transformed.y+=.62*sin(a)+.22*sin(ip.x*.37-uTime*.6+ip.z*.13); transformed.z+=.3*cos(a)*(1.+position.y); }\n#endif') }
      seaMat.customProgramCacheKey = () => 'kitSea'
      const geo = pats.slice(0, 5).map((p, i) => { const c = new kit.Clay(40 + i); c.grid((u, v) => [(u - .5) * 2.05, -(1 - v) * 2.1, .1 * Math.sin(u * 11 + i) * (1.2 - v) - (1 - v) * .35], 6, 4, { l: 'dye:' + p, c: '#ffffff', rect: [0, 0, 1.4, 1.4], ro: .95, sh: (x, y) => .95 + .4 * clamp(1 + y / 2) }); c.tube([[-1.1, .03, 0], [1.1, .03, 0]], .035, 4, { c: '#ffffff', l: 'pplain' }); return c.build('sea').geometry }), L = pats.slice(0, 5).map(() => [])
      for (let z = -78; z < 50; z += 1.75) for (let x = -34; x < 34; x += 2.12) { const X = x + (Math.round(z / 1.75) % 2 ? 1.06 : 0), n = env.fbm2(X * .09, z * .07, 4, 3), [c, r] = cellAt(X, z); if (floor(c, r) && floor(c, r + 1) && floor(c, r - 1) && floor(c - 1, r) && floor(c + 1, r)) continue
        const same = z < -34, k = same ? 1 : (n * 9 + R() * 1.6 | 0) % 5, lv = same ? 2 : clamp((n - .24) * 9.5 + (R() - .5) * 1.6 | 0, 0, 4); L[k].push({ x: X, z: z + (R() - .5) * .3, y: -1.3, col: !same && R() < .05 ? '#efe7d4' : SEA[lv], r: (R() - .5) * .16 }) }
      const E = new THREE.Euler(); geo.forEach((g, i) => { const im = new THREE.InstancedMesh(g, seaMat, L[i].length), col = new THREE.Color(); L[i].forEach((q, j) => { im.setMatrixAt(j, M4.compose(V.set(q.x, q.y, q.z), Q.setFromEuler(E.set(0, q.r, 0)), Sc.setScalar(1))); im.setColorAt(j, col.set(q.col).convertLinearToSRGB()) }); im.frustumCulled = false; im.receiveShadow = true; im.name = 'sea'; scene.add(im) }); Q.identity(); my.seaN = L.reduce((a, l) => a + l.length, 0) }

    // ── 门 ──
    const pole = (x, z, w = C, h = 3.5) => { const c = new kit.Clay(4); for (const s of [-1, 1]) { c.tube([[s * w / 2, -.2, 0], [s * w / 2 + .02, h * .5, 0], [s * w / 2, h + .25, 0]], .075, 6, { c: '#c8402f', l: 'pwood', uv: .8 }); c.lathe([[0, 0], [.2, 0], [.17, .16], [.09, .2]], 8, { p: [s * w / 2, 0, 0], c: '#33201c' }) } c.tube([[-w / 2 - .35, h, 0], [w / 2 + .35, h + .04, 0]], .06, 6, { c: '#e0a83a', l: 'pwood' }); put(c.build('frame'), x, z) }
    for (let r = 0; r < MAP.length; r++) for (let c = 0; c < 13; c++) {
      const id = DOOR_OF[cell(c, r)], x = CX(c), z = CZ(r) + C / 2 - .05
      if (cell(c, r) === '?') { // 没盖戳的布：是软的
        const m = new THREE.Mesh(clothGeo(C * .98, 3.1), clothMat(clothCanvas(c > 10 ? 2 : 3, null, { seed: 91 }))); m.castShadow = true; ctx.add(m, x, z, 0, 1, { y: 3.25 }); (my.soft ||= []).push({ m, x, z, k: 0 }); const w = new kit.Clay(2); w.tube([[-1.45, 3.28, 0], [1.45, 3.28, 0]], .04, 5, { c: '#8a5a3c' }); put(w.build('bar'), x, z); continue }
      if (!id) continue
      const D = DOORS[id], n = D.need.length, g = new THREE.Group(); pole(x, z)
      const layers = D.need.map((q, i) => { const w = n > 1 ? 1.02 : C * .9, m = new THREE.Mesh(clothGeo(w, 3.2), clothMat(clothCanvas(q.v, q.p ?? null, { stamp: NUM[q.v], w: n > 1 ? 160 : 256, h: n > 1 ? 430 : 320, seed: 3 + i }))); m.position.set(n > 1 ? (i - 1) * .88 : 0, 3.46, (i % 2) * .07); m.castShadow = true; g.add(m); return m })
      ctx.add(g, x, z, 0, 1, { y: 0, collide: false })
      const d = my.doors[id] = { id, x, z, g, layers, k: layers.map(() => 0), to: layers.map(() => 0), rm: null }
      d.shut = () => { d.rm ||= ctx.collider({ type: 'box', x, z, w: C, d: .3 }) }; d.free = () => { d.rm?.(); d.rm = null }
      d.it = ctx.interact({ id: 'door_' + id, x, z: z + .55, r: 1.35, label: '贴上去', verb: '贴上去', name: n > 1 ? '三层帘' : `戳：${NUM[D.need[0].v]}${D.need[0].p ? '　花：' + V_NAMES[D.need[0].p] : ''}`, h: 2.1, turn: false })
      d.sync = snap => { const o = isOpen(id), dn = id === 'df' ? done() : {}; d.to = layers.map((_, i) => (o || dn[i] ? 1 : 0)); if (snap) d.k = [...d.to]; d.it.on = !o; o ? d.free() : d.shut() }
      d.sync(true)
    }

    // ── 家什 ──
    const tool = (kind, y, x, z, o = {}) => ctx.interact({ id: `${kind}_${y}`, x, z, r: 2.15, turn: false, h: 1.2, ...{ dip: { label: '浸一下', name: '染缸' }, wash: { label: '漂一下', verb: '漂一下', name: '清水缸' }, air: { label: '晾一下', verb: '晾一下', name: '晾杆' }, tie: { label: '扎起来', verb: '扎起来', name: '针线凳' } }[kind], ...o })
    const vat = (y, c, r) => { const { x, z } = at(c, r); const v = kit.dyeVat({ s: 1.25, color: '#1d4a86', cloth: false }); put(v, x, z); my.vats = [...(my.vats || []), { x, z }]; tool('dip', y, x, z + .1) }
    const basin = (y, c, r) => { const { x, z } = at(c, r), k = new kit.Clay(7); k.lathe([[.5, 0], [.8, .12], [.88, .62], [.78, .66], [.72, .5], [0, .46]], 14, { c: '#e6dcc6', l: 'pplain', facet: true }); k.lathe([[0, 0], [.75, 0]], 16, { p: [0, .54, 0], c: '#cfe3e6', ro: .15, e: .25 }); k.tube([[-.95, 0, -.5], [-.9, 1.5, -.5], [-.3, 1.35, -.2], [-.1, 1.15, 0]], .06, 6, { c: '#8aa05a' }); k.hit('circle', 0, 0, .85); k.quad(.34, .34, { p: [0, .16, .83], l: 'sign', rect: signRect('mz清', 90, 90, (a, W, H) => { a.fillStyle = '#e6dcc6'; a.fillRect(-3, -3, W + 6, H + 6); brushText(a, '清', W / 2, H / 2, 78, '#a5341f', { dry: 0 }) }) }); put(k.build('basin'), x, z); my.basins = [...(my.basins || []), { x, z }]; tool('wash', y, x, z + .1) }
    const rack = (y, c, r) => { const { x, z } = at(c, r), k = new kit.Clay(8); for (const s of [-1, 1]) for (const q of [-1, 1]) k.tube([[s * 1.15, 0, q * .5], [s * 1.15, 2.7, -q * .06]], .045, 6, { c: '#b7a25f', l: 'pwood' }); k.tube([[-1.5, 2.55, 0], [1.5, 2.55, 0]], .04, 6, { c: '#c4b06c' }); k.hit('box', 0, 0, 2.5, .5); put(k.build('rack'), x, z); const m = new THREE.Mesh(clothGeo(1.5, 1.7), clothMat(clothCanvas(1, null))); m.visible = false; m.castShadow = true; ctx.add(m, x, z, 0, 1, { y: 2.55 }); (my.racks ||= {})[y] = m
      put(kit.windChime ? kit.windChime({ y: 2.5, kind: 'bamboo' }) : new THREE.Group(), x + 1.3, z + .1); tool('air', y, x, z + .3) }
    const stool = (y, c, r) => { const { x, z } = at(c, r), k = new kit.Clay(9); k.box(1, .08, .6, { p: [0, .5, 0], c: '#e0a83a', l: 'pwood' }); for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(.08, .5, .08, { p: [s * .4, 0, q * .22], c: '#8a5a3c' }); k.cyl(.13, .13, .3, 10, { p: [-.2, .58, 0], c: '#f3ecdc' }); k.cyl(.17, .17, .04, 10, { p: [-.2, .56, 0], c: '#c8402f' }); k.cyl(.17, .17, .04, 10, { p: [-.2, .86, 0], c: '#c8402f' }); k.tube([[-.1, .7, .1], [.2, .62, .2], [.35, .6, 0], [.2, .95, 0]], .012, 4, { c: '#f3ecdc' }); k.tube([[.18, .6, 0], [.3, 1.15, .05]], .018, 4, { c: '#33201c' }); k.hit('box', 0, 0, 1, .6); put(k.build('tie'), x, z); tool('tie', y, x, z + .35) }
    const note = (id, x, z, lines) => { const k = new kit.Clay(3); k.tube([[0, 0, 0], [0, 1.1, 0]], .035, 5, { c: '#8a5a3c' }); k.box(.8, .56, .04, { p: [0, .85, .02], c: '#f3ecdc', l: 'pface', fit: true }); k.quad(.5, .4, { p: [0, .92, .046], l: 'sign', rect: signRect('mz条', 120, 96, (a, W, H) => { a.fillStyle = '#f3ecdc'; a.fillRect(-3, -3, W + 6, H + 6); brushText(a, '师傅说', W / 2, H / 2, 38, '#a5341f', { dry: 0, maxW: W }) }) }); put(k.build('note'), x, z); ctx.interact({ id: 'note_' + id, x, z, r: 1.1, label: '看看', name: '条子', text: lines, turn: false }) }
    vat('y0', 4.75, 27.3); basin('y0', 1.2, 27.3)
    basin('y1', 6.2, 21.1); note('y1', CX(5), CZ(21) - .4, '“浸多了不怕。清水里漂一下，退一道。急什么。”')
    vat('y2', 8, 18.8); rack('y2', 5.6, 17); note('y2', CX(4.45), CZ(17) - .4, '“出缸是绿的，见了风才蓝。趁湿晾，还要再深一层。只一层。”')
    vat('y4', 2, 8.3); basin('y4', 2, 10); stool('y4', 5, 8.3); note('y4', CX(4.05), CZ(8) - .5, '“想留住的，先扎起来，再往深了染。倒过来就来不及了。”')
    stool('y5', 2.1, 5.2); basin('y5', 3.5, 5); vat('y5', 8.05, 5.05); rack('y5', 10, 5.4); note('y5', CX(4.75), CZ(5) - .5, '“三块布，三种颜色。一个人贴不了三层。”')
    { const c = new kit.Clay(2); for (const v of my.vats) c.lathe([[0, 0], [.655, 0]], 20, { p: [v.x, .935, v.z], c: '#1c4f92', ro: .2 }); for (const v of my.basins) { c.lathe([[0, 0], [.74, 0]], 18, { p: [v.x, .56, v.z], c: '#a9dbe6', ro: .2, e: .15 }); for (const r of [.25, .48]) c.lathe([[r, 0], [r + .035, .004]], 18, { p: [v.x - .1, .566, v.z + .05], c: '#ffffff' }) } 
      // 台面上滴的、踩的、晾漏的蓝
      const drip = (x, z, r, col) => { c.blob(r, .004, r * .7, { p: [x, .006, z], c: col, seg: 9, rings: 3, noise: .35 }) }, RR = env.rngOf(5); for (const v of my.vats) for (let i = 0; i < 9; i++) { const a = RR() * 6.28, d = .95 + RR() * 1.5; drip(v.x + Math.cos(a) * d, v.z + Math.sin(a) * d * .7 + .3, .05 + RR() * .16, DYEC[1 + RR() * 3 | 0]) }
      for (let r = 0; r < MAP.length; r++) for (let q = 0; q < 13; q++) if (floor(q, r) && RR() < .34) for (let i = 0; i < 3; i++) drip(CX(q) + (RR() - .5) * 2.2, CZ(r) + (RR() - .5) * 2.2, .03 + RR() * .1, DYEC[RR() * 4 | 0])
      const w = c.build('water'); w.traverse(o => { if (o.isMesh) o.material = mat }); w.castShadow = false; scene.add(w) }
    // 靠边的杂物：一筐筐布、板凳、花
    for (const [k, c, r, o] of [['basket', 3.6, 29.3, { fill: 'cloth', s: 1.3 }], ['strawStool', 2.9, 29.35, {}], ['basket', .9, 28.1, { fill: 'cloth' }], ['basket', 9.4, 23.2, { fill: 'cloth', s: 1.4 }], ['pot', 10.1, 23.25, { kind: 'camellia' }], ['strawStool', 4.75, 22.3, {}], ['basket', 4.9, 21.7, { fill: 'cloth', s: 1.1 }], ['basket', 6.4, 19.3, { fill: 'cloth', s: 1.3 }], ['pot', 5.5, 19.3, { kind: 'camellia' }], ['pot', 7.1, 15.2, { kind: 'camellia' }], ['basket', 11.2, 14.2, { fill: 'cloth', s: 1.2 }], ['basket', 3.2, 10.3, { fill: 'cloth', s: 1.3 }], ['pot', 8.9, 11.25, { kind: 'camellia' }], ['basket', 8, 6.3, { fill: 'cloth', s: 1.3 }], ['pot', 5, 6.3, { kind: 'camellia' }], ['basket', 6.3, .1, { fill: 'cloth', s: 1.5 }], ['basket', 5.6, .35, { fill: 'cloth', s: 1.3 }]]) put(kit[k](o), CX(c), CZ(r))
    // 软布后头的小地方
    { const a = at(11, 12), b = at(9, 4); put(kit.strawStool({}), a.x - .6, a.z - .3); put(kit.pot({ kind: 'camellia' }), a.x + .8, a.z - .7); put(kit.pot({ kind: 'camellia' }), b.x - .85, b.z - .75) }

    // ── 收集 ──
    chest(ctx, { id: 'a', ...at(11, 20), items: { dianlan: 2, tiancha: 1 }, money: 26 }); chest(ctx, { id: 'b', ...at(3, 16), items: { xinzhi: 2, songyan: 1, baba: 1 } })
    chest(ctx, { id: 's1', x: CX(11) + .3, z: CZ(12) - .35, items: { junzi: 1, zhizi: 1 }, jiama: 'shushen', text: '布后头藏着一张草墩，一盆山茶。有人常来这儿坐，坐完把布放好，谁也不说。' }); chest(ctx, { id: 's2', x: CX(9) + .2, z: CZ(4) - .3, items: { erji: 1, zhusha: 1 }, jiama: 'zaojun', money: 40, big: true })

    // ── 纸片人 ──
    const cs = f.c2_maze_same; [['cust1', 5, 24.55], ['cust2', 4.3, 24.62], ['cust3', 3.5, 24.58], ['cust1', 4.7, 25.2], ['cust3', 3.95, 25.15]].forEach(([k, c, r], i) => { const a = folkNpc(ctx, k, { id: 'cust' + i, name: '纸片客', ...at(c, r), h: 1.8, lines: ['老板，和图片不一样。', '我再看看。', '这条就这条吧。'] }); (my.cust ||= []).push(a); if (cs && i > 2) a.remove() })
    my.ring = Array.from({ length: 8 }, (_, i) => folkNpc(ctx, 'chain' + (i + 1), { id: 'ring' + i, name: ['纸片助理', '纸片主管', '纸片客户', '纸片老板', '平台', '买家', '室友', '室友的妈'][i], ...at(3.3, 18.2), h: 1.7, lines: [['好的好的，马上。', '在吗？'], ['进度怎么样了？'], ['老板问我呢。'], ['平台倒计时了。'], ['还剩 02:59:41。'], ['怎么还没发货？'], ['你那个快递到了没？'], ['少买点。']][i] }))
    my.mother = folkNpc(ctx, 'mother', { id: 'mother', name: '年轻素芬', ...at(9.9, 13.4), h: 1.95, lines: ['嗯。放那儿。', '（她在哼歌，听不清词。）'] })
    { const m = my.babyCloth = new THREE.Mesh(clothGeo(1.7, 2.1), clothMat(babyCv(!!f.c2_maze_baby))); m.castShadow = true; ctx.add(m, CX(11), CZ(13) - .55, 0, 1, { y: 2.6 }); const k = new kit.Clay(3); for (const s of [-1, 1]) k.tube([[s * 1, 0, 0], [s * 1, 2.75, 0]], .045, 5, { c: '#b7a25f' }); k.tube([[-1.2, 2.63, 0], [1.2, 2.63, 0]], .035, 5, { c: '#c4b06c' }); put(k.build('bk'), CX(11), CZ(13) - .55); ctx.interact({ id: 'baby_cloth', x: CX(11), z: CZ(13), r: 1.1, label: '看看', name: '旧布', on: !!f.c2_maze_baby, text: '布角上一个小手印，五个指头，歪的。底下缺了一小块，剪得很齐。', turn: false }) }
    my.girl = folkNpc(ctx, 'girl18', { id: 'girl18', name: '', ...at(6.2, 10.72), h: 1.35, talk: false })
    put(kit.bench({ len: 1.8, style: 'wood' }), CX(9), CZ(15) - .1, Math.PI); ctx.interact({ id: 'sit', x: CX(9), z: CZ(15) - .08, face: 'n', r: 1.2, label: '歇歇', name: '长凳', view: { x: CX(9), z: CZ(12.6), pull: .6 }, turn: false }); put(kit.paperLantern({ text: '歇', y: .1, s: 1.2, color: 'yellow' }), CX(10.3), CZ(15) + .2)
    for (const [c, r] of [[.75, 28.6], [5.2, 26.7], [11.3, 23.1], [2, 19.3], [8.2, 17], [11.3, 15.2], [5.35, 10.3], [10.35, 6.3], [1.75, 6.3], [4, 3.3], [8, 3.3]]) put(kit.paperLantern({ y: .05, s: .95, color: (c * 7 | 0) % 2 ? 'red' : 'yellow' }), CX(c), CZ(r))

    // ── 明雷 ──
    foe(ctx, { id: 'e1', troop: 'hua_1', art: 'tongkuan', ...at(6.2, 22.8), h: 1.7, ai: 'dash', path: [[CX(10.6), CZ(22.9)], [CX(6), CZ(22.9)]], v: 2.3, rest: 1 })
    foe(ctx, { id: 'e2', troop: 'hua_2', art: 'cuihuo', ...at(10, 21.6), ai: 'charge', see: 5 })
    foe(ctx, { id: 'e3', troop: 'hua_3', art: 'tongkuan', ...at(6, 19), h: 1.7, ai: 'dash', path: [[CX(7.6), CZ(17.7)], [CX(5.6), CZ(18.9)], [CX(7), CZ(19)]], v: 2, rest: .8 })
    foe(ctx, { id: 'e4', troop: 'hua_4', art: 'cuihuo', ...at(4.4, 11), ai: 'charge', see: 5.6 })
    foe(ctx, { id: 'e5', troop: 'hua_5', art: 'zhekou', ...at(9, 6.1), ai: 'zig', see: 4.6, v: 2.7 })
    foe(ctx, { id: 'e6', troop: 'hua_6', art: 'fupan', ...at(6, 5.1), ai: 'stand', sight: 3.4, face: 's' })

    // ── 尽头：一千张一样的脸 ──
    const B = at(6, .9); put(kit.dyeVat({ s: 1.35, color: '#1d4a86' }), B.x + 1.5, B.z + .1); my.sufen = ctx.npc({ id: 'sufen', char: 'sufen', name: '素芬', x: B.x + .3, z: B.z + .35, face: 'e', talk: false }); my.sufen.play('sit', { loop: true, seat: .46 }); put(kit.strawStool({ s: 1.3 }), B.x + .3, B.z + .3)
    { const cv = folk('same', .5), o = card(cv, 2.05, .04), n = 14, rows = 9, im = my.faces = new THREE.InstancedMesh(o.geometry, o.material, n * rows + 6); o.material.alphaTest = .5; my.faceL = []
      for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) my.faceL.push({ x: B.x + (i - (n - 1) / 2) * 1.5 + (j % 2) * .75, z: CZ(0) - C / 2 - 1.1 - j * 1.65, y: -.5 + j * .18, ph: (i + j) * .35, d: i * .05 + j * .16 }); for (const [x, z] of [[-3.4, .6], [-4.9, 1.9], [3.6, 1.1], [5.1, 2.3], [-2.2, -.9], [3, -1]]) my.faceL.push({ x: B.x + x, z: B.z + z, y: 0, ph: x, d: .3 + Math.abs(x) * .1 })
      im.castShadow = false; im.frustumCulled = false; scene.add(im); my.fall = f.c2_boss_done ? 9 : 0; const E = new THREE.Euler(); my.faceUp = t => { my.faceL.forEach((q, i) => { const k = clamp((my.fall - q.d) / .5), e = k * k; im.setMatrixAt(i, M4.compose(V.set(q.x, q.y + Math.abs(Math.sin(t * 1.6 + q.ph)) * .07 * (1 - e) - e * .5, q.z), Q.setFromEuler(E.set(-e * 1.5, e * .4, Math.sin(t * 1.6 + q.ph) * .05 * (1 - e))), Sc.setScalar(1))) }); im.instanceMatrix.needsUpdate = true; Q.identity() } }
    scene.add(ctx.add(kit.mergeStatic(items, { name: 'dye', chunk: 30 }), 0, 0))

    // ── 触发区 ──
    const T = (id, c, r, w, d) => ctx.trigger({ id, x: CX(c), z: CZ(r), w: w * C, d: d * C }); T('same', 3.4, 25, 2.6, .9); T('chain', 6, 19, 5, 1); T('baby', 8.9, 14.6, 5.4, 1.4); T('wash', 7, 11, 1.6, 1); T('boss_pre', 6, 3, 5, .8)

    // ── 手里的布 ──
    my.hud = clothHud(); my.setCloth = (snap) => { const c = cloth(); my.hud.set(c, snap) }
    if (f.c2_maze_in && !f.c2_open) { setFlag('c2_v', 4); setFlag('c2_wet', 1); setFlag('c2_p', -1); setFlag('c2_open', 'd4') ; my.doors.d4.sync(true) }
    my.setCloth(true); eng.once('unmap', () => { my.hud.el.remove(); if (cur === my) cur = null })

    // ── 每帧 ──
    my.panels(0, 0, true); my.faceUp(0)
    ctx.onUpdate((dt, t) => {
      my.panels(dt, t); if (my.fall > 0 && my.fall < 9) my.fall += dt; if (eng.player.z < CZ(8)) my.faceUp(t)
      for (const id in my.doors) { const d = my.doors[id]; d.layers.forEach((m, i) => { if (d.k[i] === d.to[i]) return; d.k[i] = Math.abs(d.k[i] - d.to[i]) < .01 ? d.to[i] : d.k[i] + (d.to[i] - d.k[i]) * (1 - Math.exp(-dt * 4.2)); m.scale.y = 1 - .93 * d.k[i] }) ; d.layers.forEach((m, i) => { if (d.k[i] >= 1) m.scale.y = .07 }) }
      for (const q of my.soft || []) { const p = eng.player, n = Math.abs(p.x - q.x) < 1.6 && Math.abs(p.z - q.z) < 1.3 || (p.z < q.z && Math.abs(p.x - q.x) < 1.6 && q.z - p.z < 3); q.k += ((n ? 1 : 0) - q.k) * (1 - Math.exp(-dt * 6)); q.m.scale.x = 1 - .72 * q.k; q.m.position.x = q.x - .95 * q.k; if (n && !q.said) { q.said = 1; G()?.audio.sfx?.('cloth') } }
      const slow = f.chain_home ? .16 : .42; my.ring.forEach((a, i) => { const w = t * slow + i / 8 * 6.283, c = at(3.25, 18.1), R0 = 2.35; a.x = c.x + Math.cos(w) * R0; a.z = c.z + Math.sin(w) * R0 * .82; a.want = a.angle = 0; if (a.char) a.char.mesh.scale.x = Math.sin(w) > 0 ? -1 : 1 })
      my.t += dt; if (my.t > .5) { my.t = 0; const v = (my.vats || [])[Math.random() * my.vats.length | 0]; if (v && Math.hypot(v.x - eng.player.x, v.z - eng.player.z) < 12) eng.fx.burst('ring', { x: v.x + (Math.random() - .5) * .6, y: .98, z: v.z + (Math.random() - .5) * .5 }, { n: 1, scale: .5, color: '#dfeef5' }) }
    })

    hints(ctx, () => {
      if (!f.c2_maze_in || f.c2_boss_pre) return null; const d = ['d2', 'd5', 'dw', 'dp', 'df'].find(k => !isOpen(k)); if (!d) return null
      // 只有走到那扇门所在的院子才开始数
      const near = { d2: [20, 24], d5: [16, 19.6], dw: [12, 15.6], dp: [7, 10.6], df: [4, 6.6] }[d], r = eng.player.z / C + 15; if (r < near[0] || r > near[1]) return null
      return [d, { d2: [[45, '布上的戳是「二」。浸多了，能退。'], [90, '去清水缸漂两下，四道就成了二道。再贴到门上。']],
        d5: [[60, '这口缸，浸到四道就吃不进了。五道在哪儿？'], [100, '小满：我妈老说，出缸是绿的，见了风才蓝。'], [140, '先浸到四道，趁湿挂到晾杆上，见风再深一层，就是五。']],
        dw: [[50, '一滴蓝也没沾过的布。他们三个里头，谁身上没有蓝？'], [100, '让阿云去贴。']],
        dp: [[60, '底子四道，花是月白的。是先有花，还是先有底？'], [120, '先在清水里漂到一道，扎起来，再浸到四道。']],
        df: [[60, '三层帘子，三种颜色。他们正好三个人。'], [110, '素的归阿云，三道的归小满。剩下那层，花是二道，底是五道。'], [160, '周逸那块：漂到二道，扎住，浸到四道，趁湿晾一下。']] }[d]]
    })
    skits(ctx, [['skit_blue', S => S.flags.c2_maze_in && isOpen('d2'), 'xiaoman'], ['skit_lunch', S => S.flags.c2_maze_chain && isOpen('d5'), 'xiaoman']])
  },

  on: {
    enter: [{ scene: 'ch2_maze_in', if: '!c2_maze_in' }],
    trigger: {
      same: { if: '!c2_maze_same', once: false, do: async g => { await g.startScene('ch2_maze_same'); sideStep() } },
      chain: { scene: 'ch2_maze_chain' }, baby: { scene: 'ch2_maze_baby' }, wash: { scene: 'ch2_maze_wash' },
      boss_pre: [{ scene: 'ch2_boss_pre', if: 'c2_maze_baby && !c2_boss', once: false }, { scene: 'ch2_maze_baby', if: '!c2_maze_baby && !c2_boss', once: false }],
    },
    interact: {
      ...chestRules(['a', 'b', 's1', 's2']),
      sit: { once: false, do: (g, it) => rest(g, it, '底下的布一浪一浪过去。看久了，分不清是布在动，还是他们坐的这块在动。') },
      ...Object.fromEntries(['y0', 'y1', 'y2', 'y3', 'y4', 'y5'].flatMap(y => ['dip', 'wash', 'air', 'tie'].map(k => [`${k}_${y}`, { once: false, do: (g, it) => useTool(g, k, it, y) }]))),
      ...Object.fromEntries(Object.keys(DOORS).map(d => ['door_' + d, { once: false, do: g => tryDoor(g, d) }])),
    },
  },
  calls: {
    ...handCalls,
    /** 袖子浸到第 n 道（剧本 ch2_maze_in） */
    dye_to: (g, n) => { put({ v: +n, wet: true, p: null }); splash(g, 'dip'); cur?.setCloth() },
    dye_open: (g, d) => openDoor(g, d),
    baby_print: g => { if (cur) { const m = cur.babyCloth.material, c = babyCv(true); m.map.image = m.emissiveMap.image = c; m.map.needsUpdate = m.emissiveMap.needsUpdate = true; g.eng.fx.burst('ink', { x: cur.babyCloth.position.x - .3, y: 1.5, z: cur.babyCloth.position.z + .2 }, { n: 8, color: LV[3] }); const it = g.eng.interactables.find(i => i.id === 'baby_cloth'); if (it) it.on = true } },
    /** 五个客人里有一个自己走开了 */
    cust_leave: g => { const a = cur?.cust?.[4]; if (a) { a.moveTo(CX(5), CZ(23.7)).then(() => a.remove()); cur.cust[4] = { moveTo: () => Promise.resolve(), remove() {}, x: 0 } } },
    faces_fall: g => { if (cur) cur.fall = .01; g.audio.sfx?.('paper_fly'); return g.wait(1.6) },
  },
}

// ───────── 玩法 ─────────
const put = c => { setFlag('c2_v', c.v); setFlag('c2_wet', c.wet ? 1 : 0); setFlag('c2_p', c.p ?? -1) }
const nameOf = c => `${NUM[c.v]}道　${V_NAMES[c.v]}`
function splash(g, k) { const p = g.eng.player; g.eng.fx.burst('splash', { x: p.x + Math.sin(p.angle) * .7, y: .9, z: p.z + Math.cos(p.angle) * .7 }, { n: 12, color: k === 'dip' ? '#3b7fb8' : '#dff0f4' }) }
async function useTool(g, kind, it, y) {
  const a = cloth(), p = g.eng.player, sfx = n => g.audio.sfx?.(n); if (kind === 'tie') return tieTool(g, a)
  p.lookAt({ x: it.x, z: it.z }); handOut(g, 'zhouyi')
  if (kind === 'air') {
    if (!a.wet) return say('已经干透了。再晾也不会变。', 2000)
    const m = cur.racks[y], b = OPS.air(a), show = (v, gr) => { const c = clothCanvas(v, a.p, { green: gr }); m.material.map.image = m.material.emissiveMap.image = c; m.material.map.needsUpdate = m.material.emissiveMap.needsUpdate = true }
    m.visible = true; show(a.v, .55); sfx('cloth'); g.eng.setWind(.3, .5, 1, .4); await g.wait(.7); show(a.v, .2); await g.wait(.5); show(b.v, 0); sfx('buff'); g.eng.fx.burst('star', { x: it.x, y: 1.8, z: it.z }, { n: 6 }); await g.wait(.5); g.eng.setWind(.3, .5, .35, 1.5); put(b); cur.setCloth(); m.visible = false
    return say(b.v > a.v ? `见了风，又深一层：${nameOf(b)}` : '再晾也就这么深了。', 2200)
  }
  const b = OPS[kind](a); sfx(kind === 'dip' ? 'dip' : 'splash'); splash(g, kind); await g.wait(.28); put(b); cur.setCloth()
  if (b.v !== a.v) say(nameOf(b), 1300); else say(kind === 'dip' ? '这口缸，浸到四道就吃不进颜色了。' : '洗不回素的了。染过就是染过。', 2400)
}
async function tieTool(g, a) {
  if (a.p !== null) { const i = await g.ui.choice('布上已经扎着一朵花。', [`剪线，用现在的颜色重扎（${V_NAMES[a.v]}）`, '剪线，不要花了', '先不动']); if (i === 2) return; put(i ? OPS.cut(a) : OPS.tie(a)) } else put(OPS.tie(a))
  const b = cloth(); handOut(g, 'zhouyi', 'cloth'); g.audio.sfx?.('cloth'); await g.wait(.3); cur.setCloth(); say(b.p ? `扎住了。这一朵，${V_NAMES[b.p]}，后头再怎么浸也不变。` : '线剪掉了。', 2600)
}
function openDoor(g, id) { const o = new Set((F().c2_open || '').split(',').filter(Boolean)); o.add(id); setFlag('c2_open', [...o].join()); const d = cur?.doors[id]; if (d) { d.sync(); g.audio.sfx?.('cloth'); g.eng.fx.burst('petal', { x: d.x, y: 2.4, z: d.z }, { n: 14, spread: .9 }) }; if (g.world?.last) g.world.last.spawn = 'default' }
const crew = () => ['zhouyi', ...S.party.map(p => p.id).filter(k => FIXED[k])]
async function tryDoor(g, id) {
  const D = DOORS[id], a = cloth(), say1 = (who, expr, text, k = who) => g.ui.dialog.say({ who: { ayun: '阿云', xiaoman: '小满', zhouyi: '周逸' }[who], id: who, expr, text })
  let who = 'zhouyi'
  if (id === 'dw' || id === 'df') { // 三个人里挑一个
    const dn = done(), L = crew(), used = Object.values(id === 'df' ? dn : {}), opt = L.map(k => (k === 'zhouyi' ? `${WHO[k]}（${NUM[a.v]}道${a.p ? `，花${NUM[a.p]}道` : ''}）` : WHO[k]) + (used.includes(k) ? '　贴过了' : '')), un = id === 'df' && Object.keys(dn).length; if (un) opt.push('都揭下来，重贴'); opt.push('先不贴')
    const i = await g.ui.choice(id === 'dw' ? '这块布是素的，一滴蓝也没沾过。用谁的去贴？' : `三层帘子：素的；三道的；五道的，上头一朵天青花。${un ? `已经贴好 ${Object.keys(dn).length} 层。` : '一个人只能贴一层。'}`, opt)
    if (i >= L.length) { if (un && i === L.length) { setFlag('c2_df', ''); cur.doors.df.sync(); g.audio.sfx?.('cloth') } return } who = L[i]
  }
  const layer = layerFor(id, who, a, id === 'df' ? done() : {})
  if (layer < 0) {
    g.audio.sfx?.('ui_error'); const n = D.need[0]
    if (id === 'dw') { if (who === 'zhouyi') { await g.ui.dialog.narrate('染过的布贴上去，它往后缩了一下。'); return g.ui.dialog.close() } await say1('xiaoman', 'deadpan', '我这个围裙，三道起步。'); return g.ui.dialog.close() }
    if (id === 'df') { if (Object.values(done()).includes(who)) return say('贴过一层了。一个人只能贴一层。'); return say(who === 'zhouyi' ? (a.v === 5 ? '底子对了，花不对。那朵是天青的，二道。' : `手里是${nameOf(a)}。剩下的帘子，没有这个颜色。`) : '没有这个颜色的帘子了。', 3000) }
    if (n.p && a.v === n.v) return say(a.p ? `底子对了，花不对。门上那朵是${V_NAMES[n.p]}的。` : '底子对了，可门上那块有一朵花。', 3000)
    return say(`门上的戳是「${NUM[n.v]}」，手里是${nameOf(a)}。`, 2600)
  }
  const d = cur.doors[id], hand = g.stage.find(who); if (hand && who !== 'zhouyi') { hand.lookAt?.({ x: d.x, z: d.z }); handOut(g, who) } else handOut(g, 'zhouyi')
  if (id === 'df') {
    const dn = { ...done(), [layer]: who }; setFlag('c2_df', Object.entries(dn).map(e => e.join(':')).join()); d.sync(); g.audio.sfx?.('buff'); g.eng.fx.burst('petal', { x: d.x + (layer - 1) * .88, y: 2.2, z: d.z }, { n: 10 })
    if (Object.keys(dn).length < 3) return say(`${{ zhouyi: '周逸', xiaoman: '小满', ayun: '阿云' }[who]}贴开了一层。还剩 ${3 - Object.keys(dn).length} 层。`, 2400)
    await g.wait(.7); openDoor(g, id); await say1('zhouyi', 'normal', '三块布，没有两块一样的。'); await say1('xiaoman', 'smile', '一样的就打不开了嘛。'); await g.ui.dialog.close(); return g.world.autosave()
  }
  await g.wait(.25); openDoor(g, id)
  if (id === 'dw') { await g.wait(.6); await say1('ayun', 'surprised', '它认得我。'); await say1('xiaoman', 'smile', '哈，全大理就你一个染不上的，人家等的就是你。'); await say1('ayun', 'smile', '……那我下次还来。'); await g.ui.dialog.close() }
  g.world.autosave()
}
/** 买图的客人让开路 */
function sideStep() { (cur?.cust || []).forEach((a, i) => { if (i === 4 || i === 3) { a.moveTo(CX(5), CZ(23.9)).then(() => a.remove()) } else a.moveTo(a.x + (i - 1) * .25, CZ(24.55), { direct: true }) }) }

// ───────── 左下角的小布样 ─────────
function clothHud() {
  const el = document.createElement('div'); el.className = 'dyehud'; el.style.cssText = 'position:absolute;left:calc(14px + var(--sl,0px));bottom:calc(14px + var(--sb,0px));display:flex;align-items:flex-end;gap:10px;pointer-events:none;font-family:var(--font);color:#2a1714;transition:transform .2s'
  const c = document.createElement('canvas'); c.width = 132; c.height = 160; c.style.cssText = 'width:62px;height:75px;transform:rotate(-3deg);transform-origin:50% 0;filter:drop-shadow(0 3px 5px rgba(30,15,8,.45));clip-path:polygon(0 0,100% 0,100% 95%,92% 100%,82% 95%,70% 100%,58% 95%,46% 100%,34% 95%,22% 100%,10% 95%,0 99%)'
  const t = document.createElement('div'); t.style.cssText = 'background:#f3ecdc;padding:.22em .7em .28em;line-height:1.35;font-size:.86em;box-shadow:0 3px 8px rgba(20,12,5,.35);margin-bottom:6px'
  el.append(c, t); el.style.display = 'none'; const root = G()?.ui?.hud?.el || G()?.ui?.root; root?.append(el); let last = null, timer = 0
  const paint = (q, green) => { const x = c.getContext('2d'), s = clothCanvas(q.v, q.p, { w: 132, h: 160, green }); x.drawImage(s, 0, 0) }
  return { el, set(q, snap) { el.style.display = q.v ? 'flex' : 'none'; const deeper = last && q.v !== last.v && q.wet; last = q; clearTimeout(timer); paint(q, deeper && !snap ? .6 : 0); if (deeper && !snap) timer = setTimeout(() => paint(q, 0), 420)   // 出水是绿的，见风才蓝
    t.innerHTML = `<b style="font-size:1.12em">${NUM[q.v]}道</b>　${V_NAMES[q.v]}<br><span style="opacity:.72;font-size:.88em">${q.wet ? '湿的' : '干透了'}${q.p ? `　花：${V_NAMES[q.p]}` : ''}</span>`; if (!snap) el.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-9px)' }, { transform: 'translateY(0)' }], { duration: 260 }) } }
}
/** 旧布，可带一个小手印 */
function babyCv(hand) { const c = clothCanvas(1, null, { seed: 44 }), x = c.getContext('2d'); if (hand) { x.fillStyle = LV[4]; x.save(); x.translate(92, 226); x.rotate(-.3); x.scale(1.15, 1.15); x.beginPath(); x.ellipse(0, 0, 17, 19, 0, 0, 7); x.fill(); for (const [a, r, l] of [[-1.25, 9, 20], [-.55, 7, 29], [-.12, 7, 32], [.3, 7, 30], [.75, 6.5, 26]]) { x.save(); x.rotate(a); x.beginPath(); x.ellipse(0, -l, r * .78, r * 1.5, 0, 0, 7); x.fill(); x.restore() } x.restore() } return c }
