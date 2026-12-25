// 小游戏「阿坤唱完那首歌」：周逸抱着手鼓照数打。左边＝咚（鼓心），右边＝哒（鼓边）。
// 副歌里有一下是空的：那一下千万别填。前三回很短，大家一起收住、马上一起进来；第四回整条街停下来等他换气，等很久。
// 失误只是少几盏灯，永远能唱完。
// 在古城里（3D 引擎可用时）直接用眼前这条街当舞台：灯串从暗到亮，路过的人一个个停下来；空拍那一下整条街的灯都灭。
import { h, wait, clamp, rng } from '../dom.js'
import { portraitSrc } from '../artkit.js'

const PERFECT = .085, GOOD = .18, LEAD = 1.75                   // 判定窗（秒）、音符提前出现的时间

// 谱：八分音符一格。o=咚 x=哒 _=空（千万别打）E=大空。小节数和速度跟 js/audio/songs/story.js 的 game_akun 对齐（88 拍，form: I V C B C2 O）
const BPM = 88, E8 = 60 / BPM / 2
// 副歌的鼓点就是阿木信里写的那句：咚　咚哒　咚咚哒　（空）　咚哒 —— 两小节一句。大写 E = 那句最要紧的空（音乐也停，停多久看 HOLD）
const HOOK = ['o... ox..', 'oox. _.ox'], LAST = ['o... ox..', 'oox. E...'], CH = [...HOOK, ...HOOK, ...HOOK, ...LAST]
const FORM = [
  ['.... ....', '.... ....', 'o... x...', 'o... x...'],
  ['o... x...', 'o... x...', 'o... x...', 'o... x.x.', 'o... x...', 'o... x...', 'o... x...', 'o.o. x...'],
  CH,
  ['o... x...', 'o... x...', 'o... x...', 'o... ....'],
  CH,
  ['o... x...', 'o... ....', 'o... ....'],
]
// 两次大空各停多少秒。伴奏（js/audio/akun_track.js）是照这个停的，改了要重跑 tools/audio/akun_song.py
export const HOLD = [2.3, 3], IN = .33                          // IN：停完从空拍后面这么多秒接着走（他独奏那三个音）
// 歌词：[第几小节, 词]。编剧可在剧本里写 @scene data_akun，每行 "> 小节 词" 覆盖
const WORDS = [
  [4, '下关的风吹了一整夜'], [6, '吹翻谁家晾着的蓝'], [8, '你说等等，等风停了就走'], [10, '我说好啊，反正也不急'],
  [12, '啦——'], [16, '啦——啦——'], [20, '米线坨了　你还没来'], [22, '那我先坐下　你慢慢来'], [24, '啦——'], [28, '啦——啦——'], [32, ''],
]
export function chart(game, hold = true) {
  const notes = []; let bar = 0
  for (const sec of FORM) for (const b of sec) { [...b.replace(/ /g, '')].forEach((c, i) => { if (c !== '.') notes.push({ t: (bar * 8 + i) * E8, lane: c === 'x' ? 1 : 0, rest: c === '_' || c === 'E', big: c === 'E' }) }); bar++ }
  const own = game.story.scenes.get('data_akun')?.ops.map(o => o.text?.match(/^(\d+)\s+(.*)$/)).filter(Boolean).map(m => [+m[1], m[2]])
  const big = notes.filter(n => n.big).map(n => n.t), sh = t => hold ? t + big.reduce((a, b, i) => a + (t > b + .1 ? HOLD[i] - IN : 0), 0) : t
  const lyrics = (own?.length ? own : WORDS).map(([b, text]) => ({ t: sh(b * 8 * E8), text })), end = sh(bar * 8 * E8) + 1.5
  big.forEach(b => lyrics.push({ t: sh(b) + .15, text: '' })); lyrics.sort((a, b) => a.t - b.t)      // 大空：字也没了
  notes.forEach(n => { n.len = hold && n.big ? HOLD[big.indexOf(n.t)] - .1 : hold ? .55 : .42 }); notes.forEach(n => { n.t = sh(n.t) })
  return { notes, beat: E8 * 2, lyrics, end }
}

export default async function akun(game) {
  const ui = game.ui, A = game.audio, cv = h('canvas'), ly = h('div.ly'), tip = h('div.tip', (matchMedia('(hover: none)').matches ? '左边咚，右边哒。' : '左边咚，右边哒（F / J 或 ← / →）。') + '画圈的那一下别打')
  const el = h('div.mini.ak', cv, ly, tip), g = cv.getContext('2d'); ui.root.append(el)
  const tr = await A.akunTrack?.().catch(e => { console.warn('[akun] 伴奏没备好，用原来的曲子', e) }), ch = chart(game, !!tr || !A.ctx)
  // 计时：优先音乐时钟（已扣输出延迟），拿不到就用系统时钟
  let t0 = 0, clk = null
  A.warm?.(['dong', 'da'])
  const start = async () => {
    if (A.ctx?.state === 'running') {
      await Promise.race([tr ? A.playTrack(tr) : A.music('akun', { fade: .4, restart: true }), wait(16000)])
      for (let i = 0; i < 60 && !(A.curId === 'game_akun' && A.beatClock?.playing && A.beatClock.t < 4); i++) await wait(50)       // 别把上一首的时钟当成这一首的
      if (A.curId === 'game_akun' && A.beatClock?.playing && A.beatClock.t < 4) clk = A.beatClock
    }
    t0 = performance.now()
  }
  const time = () => clk?.playing ? clk.t : (performance.now() - t0) / 1000

  const st = ch.notes.map(n => ({ ...n, hit: 0 })), real = st.filter(n => !n.rest).length
  let combo = 0, good = 0, filled = 0, lamps = 0, flash = [0, 0], hush = 0, sway = 0, pops = [], alive = true, li = -1, holding = false, ducked = false
  const total = 26, rr = rng(3), crowd = Array.from({ length: 34 }, (_, i) => ({ x: rr(), s: .7 + rr() * .5, o: rr() * 7, at: i / 34, k: rr() }))
  // 每台手机、每副耳机的声音都晚得不一样：看他前几下平均早了还是晚了，判定跟着挪过去
  let shift = 0; const errs = []
  function strike(lane, e) {
    flash[lane] = 1; street?.hit(lane); const age = e?.timeStamp ? clamp((performance.now() - e.timeStamp) / 1000, 0, .12) : 0, raw = time() - age - (e?.pointerType === 'touch' ? .025 : 0)
    let nr = null, nd = .3; for (const n of st) if (!n.rest && n.lane === lane && Math.abs(n.t - raw) < nd) { nd = Math.abs(n.t - raw); nr = n }
    if (nr) { errs.push(raw - nr.t); if (errs.length > 14) errs.shift(); if (errs.length > 4) { const m = [...errs].sort((a, b) => a - b)[errs.length >> 1]; shift += (clamp(m, -.16, .16) - shift) * .5 } }
    const t = raw - shift; let best = null, bd = GOOD
    for (const n of st) { if (n.hit && (n.rest || n.hit > 0)) continue; const d = Math.abs(n.t - t); if (d < bd && (n.rest || n.lane === lane)) { bd = d; best = n } }
    ui.snd(lane ? 'da' : 'dong', { vol: .8, rate: lane ? 1.45 : .8 })
    if (!best) { const q = st.find(n => n.big && !n.hit && t > n.t && t < n.t + n.len); if (q ? !q.broke : hush > .3 && !tr) { if (q) q.broke = 1; filled++; pops.push({ x: .5, t: 1, s: '……' }) } return }
    if (best.big && (tr || !A.ctx)) { if (!best.broke) { best.broke = 1; filled++; combo = 0; pops.push({ x: .5, t: 1, s: '哎' }) } return }
    if (best.rest) { best.hit = -1; filled++; hush = 0; combo = 0; pops.push({ x: .5, t: 1, s: '哎' }); return }
    best.hit = bd < PERFECT ? 2 : 1; good += best.hit === 2 ? 1 : .7; combo++; lamps = Math.min(total, lamps + total / real * 1.15); sway = 1
    pops.push({ x: lane ? .5 + LW : .5 - LW, t: 1, s: best.hit === 2 ? '准' : '好' })
  }
  const LW = .5 * .28; let W = 0, H = 0, D = 1
  const pop = ui.layer('mini', { key: (k, e) => { const c = e.code; if (k === 'left' || c === 'KeyF' || c === 'KeyD' || k === 'ok') strike(0); else if (k === 'right' || c === 'KeyJ' || c === 'KeyK') strike(1) } })
  el.addEventListener('pointerdown', e => { e.preventDefault(); strike(e.clientX > innerWidth / 2 ? 1 : 0, e) })

  const street = game.eng && !game.eng.stub && game.mapDef?.id === 'oldtown' && !ui.opts.fast ? liveStreet(game) : null; if (street) el.classList.add('live')
  const face = street ? null : (() => { const s = portraitSrc('akun', 'closed'), c = document.createElement('canvas'); c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0); return c })()
  let bg = null
  function bake() {
    D = Math.min(1.5, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; bg = document.createElement('canvas'); bg.width = W; bg.height = H; const b = bg.getContext('2d'), r = rng(8)
    const s = b.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#101a30'); s.addColorStop(.55, '#26314c'); s.addColorStop(1, '#3a2c33'); b.fillStyle = s; b.fillRect(0, 0, W, H)
    // 人民路两侧屋檐，向中间收
    for (const sd of [-1, 1]) for (let i = 4; i >= 0; i--) { const k = i / 5, x = W / 2 + sd * W * (.5 - k * .36), w = W * .3 * (1 - k * .6), y = H * (.24 + k * .13), hh = H * .62 * (1 - k * .55); b.fillStyle = ['#0c1220', '#111a2c', '#162138', '#1c2944', '#233250'][i]; b.fillRect(x - w / 2, y, w, hh); b.beginPath(); b.moveTo(x - w * .66, y + 5); b.quadraticCurveTo(x - w * .4, y - H * .02, x - w * .3, y - H * .05); b.lineTo(x + w * .3, y - H * .05); b.quadraticCurveTo(x + w * .4, y - H * .02, x + w * .66, y + 5); b.closePath(); b.fill(); for (let j = 0; j < 5; j++) if (r() < .5) { b.fillStyle = 'rgba(224,168,58,.2)'; b.fillRect(x - w * .34 + (j % 3) * w * .26, y + hh * (.16 + (j / 3 | 0) * .24), w * .14, hh * .13) } }
  }
  function frame() {
    if (!alive) return
    if (W !== innerWidth || H !== innerHeight) bake()
    const now = performance.now(), fr = Math.min(3, (now - (frame.last || now - 16.7)) / 16.7); frame.last = now   // 折合成 60Hz 的帧数：120Hz 屏上快慢一样
    const t = time(); g.setTransform(D, 0, 0, D, 0, 0); street ? g.clearRect(0, 0, W, H) : g.drawImage(bg, 0, 0)
    // 空拍：灯暗下去，只剩一圈光
    const rest = st.find(n => n.rest && !n.hit && n.t - t < .3 && t - n.t < n.len); hush = rest ? Math.min(rest.big ? 1 : .5, hush + .09 * fr) : hush * .86 ** fr
    if (!tr && !!rest !== ducked) { ducked = !!rest; A.duck?.(ducked ? (rest.big ? .02 : .45) : false, .12) }              // 没有新伴奏时：空拍把音乐按下去
    if (!!(rest?.big && t > rest.t) !== holding) { holding = !holding; street?.hold(holding) }                         // 大空：他闭上眼，停着
    for (const n of st) if (n.rest && !n.hit && t > n.t + shift + (n.big ? n.len : GOOD)) { n.hit = n.broke ? -1 : 3; if (n.broke) continue; lamps = Math.min(total, lamps + 4); sway = 2; pops.push({ x: .5, t: 1.4, s: '空' }) } else if (!n.rest && !n.hit && t > n.t + shift + GOOD) { n.hit = -1; combo = 0 }
    sway *= .96 ** fr; street?.tick(lamps / total, hush, combo, fr)
    if (street) { const v = g.createLinearGradient(0, H * .5, 0, H); v.addColorStop(0, 'rgba(10,12,24,0)'); v.addColorStop(.5, 'rgba(10,12,24,.62)'); v.addColorStop(1, 'rgba(10,12,24,.86)'); g.fillStyle = v; g.fillRect(0, H * .5, W, H * .5) } else {
    // 灯笼两串
    for (let i = 0; i < total; i++) { const sd = i % 2 ? 1 : -1, k = (i / 2 | 0) / (total / 2), x = W / 2 + sd * W * (.47 - k * .37), y = H * (.17 + k * .15) + Math.sin(k * 9) * 5 + 8, R = (1 - k * .62) * Math.min(W, H) * .03, on = clamp(lamps - i) * (1 - hush * .75), a = Math.sin(t * 2 + i) * .06 + Math.sin(t * 9 + i) * .1 * sway; g.save(); g.translate(x, y); g.rotate(a); if (on > .05) { const q = g.createRadialGradient(0, R, 0, 0, R, R * 5); q.addColorStop(0, `rgba(255,176,84,${.42 * on})`); q.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = q; g.fillRect(-R * 5, -R * 4, R * 10, R * 10) } g.fillStyle = on > .05 ? `rgb(${120 + 118 * on | 0},${52 + 54 * on | 0},${40 + 14 * on | 0})` : '#2c2630'; g.beginPath(); g.ellipse(0, R, R, R * .84, 0, 0, 7); g.fill(); g.fillStyle = '#141017'; g.fillRect(-R * .45, 0, R * .9, R * .22); g.fillRect(-R * .45, R * 1.75, R * .9, R * .22); g.restore() }
    // 阿坤
    const fh = Math.min(H * .56, W * .82), fw = fh * face.width / face.height, dy = Math.sin(t * Math.PI * 2 / ch.beat / 2) * 4; g.globalAlpha = 1 - hush * .3; g.drawImage(face, W / 2 - fw / 2, H * .73 - fh + dy, fw, fh); g.globalAlpha = 1
    const v = g.createLinearGradient(0, H * .5, 0, H * .74); v.addColorStop(0, 'rgba(12,13,22,0)'); v.addColorStop(1, 'rgba(12,13,22,.97)'); g.fillStyle = v; g.fillRect(0, H * .5, W, H)
    // 围过来的人（背影），随唱得好坏越来越多
    const show = .12 + lamps / total * .9; for (const c of crowd) if (c.at < show) { const x = c.x * W, y = H * (.76 + c.k * .05) + Math.sin(t * 3.4 + c.o) * 3 * (1 - hush), s = Math.min(W, H) * .05 * c.s; if (Math.abs(c.x - .5) < .3 && W > H) continue; g.fillStyle = c.k > .5 ? '#1d2233' : '#262b3d'; g.beginPath(); g.arc(x, y, s * .55, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y + s * 1.9, s, s * 1.6, 0, 3.14, 0); g.fill(); g.fillRect(x - s, y + s * 1.85, s * 2, H) }
    }
    // 两条绳：纸签从上面滑下来，落到鼓面的圈里
    const lw = Math.min(W * .28, 190), yT = H * .14, yH = H * .67, R = Math.min(lw * .38, H * .085, 58)
    for (let l = 0; l < 2; l++) { const x = W / 2 + (l ? lw : -lw) * .72; flash[l] *= .86 ** fr; g.strokeStyle = `rgba(243,236,220,${.16 + flash[l] * .3})`; g.lineWidth = 2; g.beginPath(); g.moveTo(x, yT); g.lineTo(x, yH); g.stroke()
      g.fillStyle = l ? `rgba(31,58,95,${.75 + flash[l] * .25})` : `rgba(168,52,36,${.75 + flash[l] * .25})`; g.beginPath(); g.arc(x, yH, R * (1 + flash[l] * .12), 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = '#f3ecdc'; g.stroke(); g.fillStyle = '#f3ecdc'; g.font = `700 ${R * .8}px WenKai,serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l ? '哒' : '咚', x, yH + 2) }
    for (const n of st) { const k = 1 - (n.t - t) / LEAD; if (k < 0 || n.hit > 0 && !n.rest) continue; const y = yT + (yH - yT) * k
      if (n.rest) { if (n.big ? n.hit : k > 1.25) continue; const rr2 = R * (1 + Math.max(0, 1 - k) * 2.6); g.globalAlpha = clamp(k * 2) * (n.hit === 3 ? clamp(1.25 - k) * 3 : n.big && t > n.t ? .45 : 1); g.setLineDash([9, 8]); g.lineWidth = 3.5; g.strokeStyle = '#e0a83a'; g.beginPath(); g.arc(W / 2, yH, rr2, 0, 7); g.stroke(); g.setLineDash([]); g.fillStyle = '#e0a83a'; g.font = `700 ${R * .62}px WenKai,serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('空', W / 2, yH + 2); g.globalAlpha = 1; continue }
      if (k > 1.16) continue; const x = W / 2 + (n.lane ? lw : -lw) * .72, z = .55 + k * .45; g.globalAlpha = n.hit < 0 ? .25 : clamp(k * 4); g.save(); g.translate(x, y); g.rotate(Math.sin(n.t * 7) * .1); g.fillStyle = '#f3ecdc'; g.fillRect(-R * .74 * z, -R * .42 * z, R * 1.48 * z, R * .84 * z); g.fillStyle = n.lane ? '#1f3a5f' : '#c8402f'; g.fillRect(-R * .74 * z, -R * .42 * z, R * .26 * z, R * .84 * z); g.strokeStyle = '#1c1a1a'; g.lineWidth = 2; g.strokeRect(-R * .74 * z, -R * .42 * z, R * 1.48 * z, R * .84 * z); g.fillStyle = '#1c1a1a'; g.font = `700 ${R * .55 * z}px WenKai,serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n.lane ? '哒' : '咚', R * .13 * z, 1); g.restore(); g.globalAlpha = 1 }
    if (hush > .02) { g.fillStyle = `rgba(6,8,16,${hush * (street ? .3 : .5)})`; g.fillRect(0, 0, W, H) }
    pops = pops.filter(p => (p.t -= .022 * fr) > 0); for (const p of pops) { const x = p.x === .5 ? W / 2 : W / 2 + (p.x > .5 ? lw : -lw) * .72; g.globalAlpha = clamp(p.t * 2); g.fillStyle = p.s === '准' || p.s === '空' ? '#e0a83a' : '#f3ecdc'; g.font = `700 ${R * .6}px WenKai,serif`; g.textAlign = 'center'; g.fillText(p.s, x, yH - R * 1.5 - (1 - p.t) * 26) } g.globalAlpha = 1
    while (ch.lyrics[li + 1] && t >= ch.lyrics[li + 1].t - .15) { li++; ly.textContent = ch.lyrics[li].text; ly.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], 350) }
    requestAnimationFrame(frame)
  }
  if (street) await Promise.race([import('../../chars/index.js').then(m => m.preload?.(CROWD)), wait(2500)]).catch(() => {})   // 听众的模型先备好，走过来时不顿
  bake(); await wait(ui.opts.fast ? 0 : 500); await start(); frame()
  if (ui.opts.autoplay) { if (ui.opts.fast) { await wait(400) } else for (const n of st) { while (time() < n.t) await wait(8); if (!n.rest) strike(n.lane) } } else setTimeout(() => { tip.style.transition = 'opacity 1s'; tip.style.opacity = 0 }, 9000)
  if (!ui.opts.fast) while (time() < ch.end && performance.now() - t0 < (ch.end + 8) * 1000) await wait(60)
  alive = false; street?.end(); if (tr) A.stop?.(1.2); A.duck?.(false); pop(); el.classList.add('bye'); setTimeout(() => el.remove(), 650)
  return { score: real ? good / real : 1, filled }
}

// ───────── 拿真街当舞台 ─────────
/** 灯的亮度跟着唱得好不好走；人从街两头走过来停下。返回 {tick, hit, hold, end}
 * 别的小游戏也能用（ui/mini/amu.js）：who=台上那个人（会 sing），cam=镜头，spots=听众站位；说明见下面默认值 */
export const CROWD = ['tourist1', 'tourist2', 'tourist3', 'tourist4', 'villager1', 'villager2', 'villager3', 'villager4', 'child1', 'child2']
export function liveStreet(game, { who = 'akun', cam, spots, at0 = .06 } = {}) {
  const { eng } = game, L = eng.lights, tall = innerHeight > innerWidth, ak = game.stage.find(who), me = eng.player, f0 = L.lampFactor ?? 1; let cur = .3, bump = 0, said = 0, n = 0
  game.stage.setLift(false); const cm = cam || { x: tall ? 3.55 : 3.7, y: .2, z: tall ? 1.5 : .5, dist: tall ? 9.2 : 11, pitch: 31, horizon: .15, time: 2.4 }; eng.cam.focus({ x: cm.x, y: cm.y, z: cm.z }, { dist: cm.dist, pitch: cm.pitch, horizon: cm.horizon, time: cm.time }); ak?.play('sing', { loop: true }); ak?.face?.(-.05)
  // 从两头走来的听众：[站哪儿 x, z, 从哪头来, 角色]
  const SPOT = spots || (tall ? [[1.5, 1.5, -1, 'tourist1'], [5.5, 1.3, 1, 'villager2'], [2.3, 2.4, -1, 'child1'], [4.9, 2.3, 1, 'tourist2'], [1.3, 2.9, -1, 'villager4'], [5.9, 2.7, 1, 'tourist3'], [3.0, 3.4, -1, 'villager1'], [4.3, 3.5, 1, 'tourist4'], [2.0, 4.0, -1, 'villager3'], [5.3, 4.0, 1, 'child2']]
    : [[.5, .9, -1, 'tourist1'], [6.6, .7, 1, 'villager2'], [-.3, 1.9, -1, 'villager4'], [7.3, 1.7, 1, 'tourist2'], [1.0, 2.3, -1, 'child1'], [6.2, 2.2, 1, 'tourist3'], [-1.2, .8, -1, 'villager1'], [8.1, .6, 1, 'tourist4'], [.1, 3.2, -1, 'villager3'], [6.9, 3.2, 1, 'child2']])
  const come = i => { const [x, z, sd, ch] = SPOT[i], id = 'aud' + i; if (eng.npcs.get(id)) return; const a = eng.addNpc({ id, char: ch, opts: { palette: (i * 3 + 1) % 4 }, x: x + sd * 7.5, z: z + 1.2, face: sd < 0 ? 'e' : 'w', talk: false, solid: false }); a.crowd = true; a.moveTo(x, z, { direct: true, speed: 1.5 }).then(() => a.lookAt(ak || me)) }
  return {
    tick(k, hush, combo, fr = 1) {
      const want = hush > .1 ? .03 : .3 + .95 * k; cur += (want - cur) * (1 - (hush > .1 ? .78 : .94) ** fr); bump *= .88 ** fr; L.lampFactor = cur + bump
      while (n < SPOT.length && k > at0 + n / SPOT.length * .8) come(n++)
      if (combo && combo % 16 === 0 && combo !== said) { said = combo; for (const a of eng.npcs.values()) if (a.crowd && !a.path && Math.random() < .5) a.play('cheer', { loop: false }) }
    },
    hit(lane) { bump = Math.min(.3, bump + .12); eng.fx.burst('ring', { x: me.x + (lane ? .12 : -.12), y: me.pos.y + .75, z: me.z + .25 }, { n: 1, scale: .5 }) },
    lamp(v = .1) { bump = Math.min(.36, bump + v) },
    hold(on) { if (on) { ak?.unhold?.(); ak?.char?.face?.('closed') } else ak?.play('sing', { loop: true }) },
    end() { L.lampFactor = f0; ak?.unhold?.() },
  }
}
