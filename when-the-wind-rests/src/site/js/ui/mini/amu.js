// 小游戏「阿木回来了」：四关打鼓挑战。选关 → 对拍 → 打 → 结果。网址后面加 ?play=amu 直接进。
// 这里管流程、输入、暂停、街景；每关怎么打在 amu_levels.js，判定和谱在 amu_core.js，有伴奏的两首的谱在 amu_chart.js（音乐组生成）。
import { h, svg, wait, clamp } from '../dom.js'
import { spatial } from '../input.js'
import { grab } from '../../net.js'
import { liveStreet, CROWD } from './akun.js'
import { Deck, HITS, Pops, bakeArt, drawPads, laneAt, layout, strikeSound, text, CREAM, GOLD } from './amu_kit.js'
import { calibrate, verdict, LANE } from './amu_core.js'
import { echo, poly, song, veil } from './amu_levels.js'

const LV = [
  { id: 'echo', n: '一', name: '他一句，你一句', what: '没有谱。听他打一句，原样还给他。', ask: '考耳朵和记性' },
  { id: 'poly', n: '二', name: '各打各的', what: '他三你四，他四你五。两个拍子叠着走，谁也别跟谁跑。', ask: '考心里那个拍子' },
  { id: 'night', n: '三', name: '夜市', what: '切分、双手。中间一段随你打，打完整条街拿它当底。', ask: '考手，也考主意' },
  { id: 'wind', n: '四', name: '起风', what: '七拍、四拍、三拍换着来。最后空很久，自己数。', ask: '考变拍和长空' },
]
const ICON = {
  echo: '<path d="M6 14h4M14 14h2M20 14h6M30 14h3"/><path d="M6 27h4M14 27h2M20 27h6M30 27h3" opacity=".55"/>',
  poly: '<circle cx="20" cy="20" r="14"/><circle cx="20" cy="20" r="7"/><g fill="currentColor" stroke="none"><circle cx="20" cy="6" r="3"/><circle cx="34" cy="20" r="3"/><circle cx="20" cy="34" r="3"/><circle cx="6" cy="20" r="3"/><circle cx="20" cy="13" r="2.4"/><circle cx="26" cy="23.5" r="2.4"/><circle cx="14" cy="23.5" r="2.4"/></g>',
  night: '<path d="M20 5v5M12 10h16M12 30h16M20 30v6"/><ellipse cx="20" cy="20" rx="13" ry="10"/><path d="M20 10v20M13 12q-4 8 0 16M27 12q4 8 0 16"/>',
  wind: '<path d="M5 15h20q6 0 6-5t-5-4M5 22h27M5 29h16q6 0 6 4t-5 3"/>',
}
const chartOf = async () => (await grab(new URL('./amu_chart.js', import.meta.url).href)).SONGS

/** 把阿木和他那面鼓摆到街上（剧本里 !call amu_on）。他还没有自己的模样，先借一身 */
export async function amuOn(game) {
  const { eng } = game; if (!eng?.addNpc || eng.stub || eng.npcs.get('阿木')) return
  const THREE = await import('three'), m = import('../../chars/index.js').then(m => m.preload?.(['worker4'])); await Promise.race([m, wait(2500)]).catch(() => {})
  const a = eng.addNpc({ id: '阿木', char: 'worker4', opts: { palette: 1 }, x: 4.55, z: -.6, face: -.55, talk: false, solid: false }); eng.player.teleport?.(3.0, -.2, .6)
  // 堂鼓：红桶、两圈鼓钉、木架
  const d = new THREE.Group(), add = (geo, col, y, o) => { const q = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: .65, ...o })); q.position.y = y; q.castShadow = true; d.add(q); return q }
  add(new THREE.CylinderGeometry(.27, .27, .1, 20), '#a8322a', .72); add(new THREE.CylinderGeometry(.3, .3, .16, 20), '#b83a2e', .6); add(new THREE.CylinderGeometry(.27, .24, .1, 20), '#a8322a', .48); add(new THREE.CylinderGeometry(.262, .262, .02, 22), '#f0e2c4', .775); add(new THREE.TorusGeometry(.268, .012, 6, 26).rotateX(1.57), '#d9a441', .76)
  for (let i = 0; i < 4; i++) { const l = add(new THREE.CylinderGeometry(.022, .028, .56, 6), '#4b2d1c', .26); l.position.x = Math.cos(i * 1.57 + .78) * .22; l.position.z = Math.sin(i * 1.57 + .78) * .22 }
  const f = .5, x = a.x - Math.sin(.55) * f, z = a.z + Math.cos(.55) * f; d.position.set(x, eng.nav.heightAt(x, z), z); (eng.mapRoot || eng.scene).add(d); a.drum = d
  const ak = game.stage.find('akun'); if (ak) { ak.teleport?.(3.75, -1.5, 0); ak.play?.('strum', { loop: true }) }
}

export default async function amu(game) {
  const ui = game.ui, A = game.audio, deck = new Deck(A)
  if (ui.opts.fast || ui.opts.autoplay) return { score: 1, leave: true }          // 剧情测试快进到这儿：不用真打
  const cv = h('canvas.cv'), g = cv.getContext('2d'), head = h('div.hd'), sayEl = h('div.sayw'), pane = h('div.pane'), el = h('div.mini.amu', cv, head, sayEl, pane); ui.root.append(el)
  const busy = on => el.classList.toggle('ak', on)                                // 'ak'＝正在打：断网版那页看见它就先不换新版（tools/offline.html）
  const nav = spatial(pane), pops = new Pops(), fl = [0, 0, 0], best = {}, home = A.curId; let L, D = 1, art, artOf = '', lv = null, mode = 'menu', shift, alive = true, wake = null, kv = 0, kAt = 0
  game.amu = { deck, best, get t() { return deck.t }, get level() { return lv }, get mode() { return mode }, get shift() { return shift } }   // 给测试看的
  // ───────── 街 ─────────
  const real = game.eng && !game.eng.stub && game.mapDef?.id === 'oldtown', st = real ? street(game) : null; if (st) el.classList.add('live')
  A.readyHits?.(HITS)
  // ───────── 输入 ─────────
  function strike(lane, e) {
    if (mode !== 'play' || !lv) return
    strikeSound(A, lv.voice(lane)); fl[lane] = 1; const raw = deck.at(e) - (shift === null && lv.id !== 'cal' && e?.pointerType === 'touch' ? .025 : 0); lv.press(lane, raw, L); st?.hit(lane)
  }
  const KEYS = { KeyF: 0, KeyD: 0, ArrowLeft: 0, KeyJ: 1, KeyK: 1, ArrowRight: 1, Space: 2, ArrowDown: 2, KeyB: 2 }
  const pop = ui.layer('mini', { key: (k, e) => {
    if (mode === 'play') { if (e.repeat) return true; if (e.code in KEYS) strike(KEYS[e.code], e); else if (k === 'back') pause(); return true }
    if (k === 'back') { const b = pane.querySelector('[data-back]'); if (b) b.click(); return true } return nav.key(k)
  } })
  el.addEventListener('pointerdown', e => { if (mode !== 'play' || e.target.closest('button')) return; e.preventDefault(); strike(laneAt(L, e.clientX, e.clientY), e) })
  for (const t of ['touchstart', 'touchend']) el.addEventListener(t, e => { if (mode === 'play' && !e.target.closest('button') && e.cancelable) e.preventDefault() }, { passive: false })   // 快速连点不许变成双击放大
  const onHide = () => { if (document.hidden) pause() }; document.addEventListener('visibilitychange', onHide)
  // 安卓的返回键：打着就先暂停，在面板上等于点“返回”那个按钮；选关页上再按才真的走
  const trap = () => { try { if (!history.state?.amu) history.pushState({ amu: 1 }, '') } catch {} }
  const onPop = () => { if (mode === 'play') { pause(); trap() } else { const b = pane.querySelector('[data-back]'); if (b) b.click(); if (mode !== 'menu') trap() } }; addEventListener('popstate', onPop)

  // ───────── 画面 ─────────
  function fit() { const W = innerWidth, H = innerHeight, names = lv?.names || LANE, k = `${W}x${H}${names}`; if (k === artOf) return; artOf = k; D = Math.min(1.6, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; L = layout(W, H); L.sy = Math.max(0, head.offsetTop - 8); art = bakeArt(L, D, names) }
  let last = 0
  function frame() {
    if (!alive) return; requestAnimationFrame(frame); fit(); const now = performance.now(), fr = Math.min(3, (now - (last || now - 16.7)) / 16.7); last = now; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, L.W, L.H)
    if (!st) { const b = g.createLinearGradient(0, 0, 0, L.H); b.addColorStop(0, '#101a30'); b.addColorStop(.6, '#26314c'); b.addColorStop(1, '#3a2c33'); g.fillStyle = b; g.fillRect(0, 0, L.W, L.H) }
    for (let i = 0; i < 3; i++) fl[i] *= .85 ** fr
    if (!lv) { st?.tick(kv, 0, 0, fr); return }
    if (deck.dead) pause()
    const t = deck.t; if (mode === 'play') { lv.tick(t, fr); if (now - kAt > 250) { kAt = now; kv = lv.k(t) } }
    lv.draw(g, L, t, mode === 'play' ? fr : 0, art, fl); pops.draw(g, L.tall ? Math.min(30, L.W * .072) : 26, fr); st?.tick(kv, lv.hush(), 0, fr)
    if (mode === 'play' && t > lv.end + .4) wake?.('done')
  }
  // ───────── 面板 ─────────
  let asked = 0, guard = 0                                                     // guard：正打着突然冒出来的面板，头半秒点了不算（手还没停）
  /** 摆一块面板，等她点。里面的按钮带 data-v */
  const ask = (...kids) => new Promise(res => { asked = performance.now(); pane.replaceChildren(...kids); pane.scrollTop = 0; pane.classList.add('on'); pane.onclick = e => { const b = e.target.closest('[data-v]'); if (!b || performance.now() - asked < guard) return; ui.unlockAudio(); ui.snd('ui_ok', { vol: .6 }); pane.onclick = null; pane.classList.remove('on'); pane.replaceChildren(); res(b.dataset.v) }; if (document.documentElement.classList.contains('kbd')) nav.focusFirst('.pri, .lv') })
  const B = (v, s, cls = '', o = {}) => h('button.btn.nav' + cls, { 'data-v': v, ...o }, s)
  function menu() {
    st?.view(); mode = 'menu'; lv = null; busy(false); head.replaceChildren(); kv = .45; guard = 350
    return ask(h('div.mn', h('div.ti', h('b', '阿木回来了'), h('span', '挑一个。都不简单。')),
      h('div.lvs', LV.map(l => h('button.lv.sheet.nav', { 'data-v': l.id }, h('i', { html: `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round">${ICON[l.id]}</svg>` }), h('div', h('h3', `${l.n}　${l.name}`), h('p', l.what), h('small', l.ask)), best[l.id] ? h('em', `${best[l.id]}`, h('u', '%')) : null))),
      h('div.ft', h('button.lk.nav', { 'data-v': 'cal' }, shift === undefined ? '先对个拍' : '重新对拍'), h('button.lk.nav', { 'data-v': 'leave' }, '去玩整个游戏'))))
  }
  function say(a, b) { sayEl.replaceChildren(h('div.sy.sheet', h('i', '阿木'), h('p', a, b ? h('br') : null, b || ''))); sayEl.classList.add('on') }
  const hush = () => sayEl.classList.remove('on')
  const top = name => head.replaceChildren(h('span', name), h('button.pz', { 'aria-label': '暂停', onclick: () => pause() }, svg('<svg viewBox="0 0 24 24"><path d="M7 5v14M17 5v14" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>')))

  // ───────── 打一关 ─────────
  async function pause() {
    if (mode !== 'play') return; deck.stop(); mode = 'pause'; guard = 450; pops.L = []; hush(); const me = lv
    const r = await ask(h('div.pp.sheet', h('h3', '停一下'), h('p', '接着打会往回倒一点，不用慌。'), B('go', '接着打', '.pri', { 'data-back': '' }), B('again', '从头来'), B('quit', '换一关')))
    if (lv !== me) return; if (r !== 'go') return wake?.(r)
    await running(); if (lv !== me) return; const from = lv.back(deck.pos); await deck.play(from, .7); mode = 'play'; if (document.hidden) pause()
  }
  /** 等声音真的响得起来（刚切回来时要一会儿） */
  const running = async () => { if (!A.ctx) return; ui.unlockAudio(); for (let i = 0; i < 30 && A.ctx.state !== 'running'; i++) await wait(50) }
  async function play(level, name) {
    A.stop?.(.5); await running(); await Promise.race([A.readyHits?.(HITS), wait(6000)]); lv = level; pops.L = []; busy(true); top(name); st?.view(level.id); kv = 0; mode = 'load'
    trap(); const ev = new Promise(r => { wake = r }); await deck.play(0, .9); mode = 'play'; if (document.hidden) pause(); if (A.ctx && !deck.aud) ui.toast('声音还没出来。暂停一下再接着打，多半就好了', 4000); for (const [at, len, a, b] of level.say || []) { setTimeout(() => lv === level && mode === 'play' && say(a, b), at * 1000 + 500); setTimeout(hush, (at + len) * 1000 + 500) }
    const r = await ev; wake = null; deck.stop(); hush(); mode = 'load'; return r
  }
  const fresh = () => { deck.stop(); deck.cues = []; deck.i = 0; deck.pos = 0; deck.tr = null; return { game, deck, st, pops, shift: shift ?? null } }

  // ───────── 对拍 ─────────
  async function cal() {
    for (let round = 0; ; round++) {
      const c = fresh(), lev = calLevel(c, () => wake?.('done')), r = await play(lev, '对一下拍子'); if (r === 'quit') { lv = null; return false } if (r === 'again') continue
      const k = calibrate(lev.beats, lev.taps); mode = 'result'; guard = 450; lv = null; head.replaceChildren(); const ms = Math.round(k.offset * 1000), bad = !k.ok
      if (bad) { const v = await ask(h('div.pp.sheet', h('h3', '没对上'), h('p', k.n < 5 ? '只听见几下。跟着木头声打，八下。' : '前后差得有点多，再来一回准些。'), B('re', '再来一回', '.pri'), B('skip', '先不对了'))); if (v === 're') continue; shift ??= null; lv = null; return true }
      shift = k.offset; const v = await ask(h('div.pp.sheet', h('h3', '对好了'), h('p', Math.abs(ms) < 15 ? '你这儿的声音几乎不晚。' : ms > 0 ? `你这儿声音和手加起来晚 ${ms} 毫秒，已经替你算进去了。` : `你习惯早 ${-ms} 毫秒下手，已经替你算进去了。`), ms > 140 ? h('p', '戴的是蓝牙耳机吧？插线的，或者直接外放，会跟手得多。') : null, B('ok', '开始', '.pri', { 'data-back': '' }), B('re', '再对一回'))); if (v === 're') continue; lv = null; return true
    }
  }

  async function run(l) {
    for (;;) {
      if (shift === undefined && !await cal()) return
      const c = fresh(); let level; lv = null; busy(true)
      if (l.id === 'echo') level = echo(c); else if (l.id === 'poly') level = poly(c); else {
        pane.replaceChildren(h('div.wt', '阿木在紧鼓皮……')); pane.classList.add('on')
        try { const S = await chartOf(); deck.tr = await A.track?.(l.id) || null; level = song(c, l.id, S[l.id]) } catch (e) { console.warn('[amu] ' + l.id, e); pane.classList.remove('on'); ui.toast('伴奏没下下来。看看网络，再点一次', 4000); return }
        pane.classList.remove('on'); pane.replaceChildren()
      }
      const r = await play(level, l.name); if (r === 'again') continue; if (r === 'quit') return
      const R = level.result(); best[l.id] = Math.max(best[l.id] || 0, Math.round(R.acc * 100)); mode = 'result'; game.amu.result = R; await wait(350); lv = null; head.replaceChildren(); kv = .3 + R.acc * .7; if (R.acc > .8) st?.cheer(.8); ui.snd('ui_open', { vol: .5 }); guard = 600
      if (await ask(resultCard(l, R, B)) === 'again') continue; return
    }
  }

  if (st) await Promise.race([import('../../chars/index.js').then(m => m.preload?.(CROWD)), wait(2500)]).catch(() => {})
  fit(); frame()
  for (;;) {
    const v = await menu(); if (v === 'leave') break
    if (v === 'cal') await cal(); else await run(LV.find(l => l.id === v))
    lv = null; if (home && A.curId !== home) A.music?.(home, { fade: 1.5 })
  }
  alive = false; deck.stop(); st?.end(); pop(); document.removeEventListener('visibilitychange', onHide); removeEventListener('popstate', onPop); A.dropTrack?.(); game.amu = null; el.classList.add('bye'); setTimeout(() => el.remove(), 650)
  return { score: 1, leave: true, best }
}

// ───────── 对拍这一小段：四下听，八下跟 ─────────
function calLevel(c) {
  const Q = 60 / 92, beats = Array.from({ length: 8 }, (_, i) => (i + 4) * Q), taps = [], cues = []; let f = 0
  for (let i = 0; i < 12; i++) cues.push({ t: i * Q, v: 'tick', vol: i < 4 ? 1.6 : 2.4 }, { t: i * Q, v: 'tock', vol: 1.6 }, { t: (i + .5) * Q, v: 'sh', vol: .8 }); c.deck.add(cues)
  return {
    id: 'cal', end: 12 * Q, beats, taps, voice: () => 1, say: [], hush: () => 0, k: () => .4, back: () => { taps.length = 0; return 0 }, tick(t, fr) { f *= .88 ** fr }, press(l, raw) { f = 1; if (raw > 3.4 * Q) taps.push(raw) },
    draw(g, L, t, fr, art, fl) {
      veil(g, L, c.st); drawPads(g, L, art, fl); const { x, y } = L.mid, on = t > 3.5 * Q; text(g, on ? '打' : '先听', x, y - 44, 46, { c: on ? GOLD : CREAM }); text(g, '跟着木头声打八下，哪面鼓都行', x, y + 6, L.W < 390 ? 18 : 20)
      for (let i = 0; i < 8; i++) { const px = x + (i - 3.5) * Math.min(34, L.W * .085), done = i < taps.length; g.beginPath(); g.arc(px, y + 50, 9 + (done && i === taps.length - 1 ? f * 6 : 0), 0, 7); g.fillStyle = done ? GOLD : 'rgba(243,236,220,.2)'; g.fill() }
      if (c.deck.on && !c.deck.aud) { const p = t / Q % 1; text(g, '（没有声音，看灯）', x, y + 84, 16, { a: .7 }); g.globalAlpha = Math.max(0, 1 - p * 4); g.fillStyle = GOLD; g.beginPath(); g.arc(x, y - 100, 14, 0, 7); g.fill(); g.globalAlpha = 1 }   // 静音的设备上也对得了
    },
  }
}

// ───────── 结果 ─────────
function resultCard(l, r, B) {
  const ms = Math.round(r.bias * 1000), sp = Math.round(r.spread * 1000), n = r.errs.length, num = (v, s, c = '') => h('div' + c, h('b', String(v)), h('span', s))
  const steady = n < 4 ? '打得太少，看不出来' : sp <= 16 ? '很稳' : sp <= 26 ? '稳' : sp <= 38 ? '有点晃' : '晃得厉害'
  const N = 18, bins = Array(N).fill(0); for (const e of r.errs) bins[clamp(Math.floor((e + .09) / .18 * N), 0, N - 1)]++; const m = Math.max(...bins, 1)
  const hist = h('div.hs', { role: 'img', 'aria-label': `平均${ms < 0 ? '抢' : '拖'}${Math.abs(ms)}毫秒` }, h('div.bars', bins.map((v, i) => h('i' + (i >= N / 4 && i < N * 3 / 4 ? '.in' : ''), { style: { height: `${v ? 6 + 94 * v / m : 0}%` } })), n > 3 ? h('s', { style: { left: `${clamp((r.bias + .09) / .18, 0, 1) * 100}%` } }) : null), h('div.ax', h('span', '早 90'), h('span', '正中'), h('span', '晚 90 毫秒')))
  const rest = (r.rests || []).map(x => x.err === null ? x.near === null || x.near === undefined ? '最后那段空：没接上' : `最后那段空：${x.near < 0 ? '早' : '晚'}了 ${Math.round(Math.abs(x.near) * 1000)} 毫秒，没接上` : `最后那段空：${Math.abs(x.err) < .012 ? '正正好好进来' : `${x.err < 0 ? '早' : '晚'}了 ${Math.round(Math.abs(x.err) * 1000)} 毫秒`}` + (x.filled ? `，中间填了 ${x.filled} 下` : ''))
  const extra = [r.wrong ? `打错鼓 ${r.wrong} 下` : '', r.extra ? `多打 ${r.extra} 下` : '', r.best > 9 ? `最长连着 ${r.best} 下` : ''].filter(Boolean).join('　')
  return h('div.rs.sheet', h('div.ra', h('div.r0', h('div', h('small', l.name), h('div.big', String(Math.round(r.acc * 100)), h('u', '%'))), h('div.av', h('i', '阿木'), h('p', verdict(l.id, r)))),
    h('div.r1', num(r.perfect, '准', '.a'), num(r.good, '好'), num(r.miss, '漏', '.m')), extra ? h('p.x', extra) : null,
    hist), h('div.rb', h('p.x', h('b', n < 4 ? '' : Math.abs(ms) < 6 ? '不抢不拖' : `平均${ms < 0 ? '抢' : '拖'} ${Math.abs(ms)} 毫秒`), n < 4 ? '' : '　', `${steady}${n < 4 ? '' : `，前后差 ${sp} 毫秒`}`),
    rest.map(s => h('p.x', s)), r.note ? h('p.x', r.note) : null, r.solo !== undefined ? h('p.x', r.solo ? `玩花那段你留了 ${r.solo} 下，街上的人跟了两遍` : '玩花那段你没动手，下回试试') : null,
    r.chips ? h('div.cp', r.chips.map(([s, v]) => h('span', s, h('b', `${v}`)))) : null,
    h('div.bts', B('again', '再来一遍', '.pri'), B('menu', '换一关', '', { 'data-back': '' }))))
}

// ───────── 街 ─────────
function street(game) {
  const { eng } = game, tall = innerHeight > innerWidth, me = eng.player, who = game.stage.find('阿木'), ring = (a, s) => eng.fx.burst('ring', { x: a.x, y: a.pos.y + .78, z: a.z + .2 }, { n: 1, scale: s })
  const spots = tall ? [[1.5, 1.5, -1, 'tourist1'], [5.9, 1.3, 1, 'villager2'], [2.4, 2.2, -1, 'child1'], [5.1, 2.1, 1, 'tourist2'], [1.6, 2.9, -1, 'villager4'], [5.9, 2.8, 1, 'tourist3'], [3.1, 3.1, -1, 'villager1'], [4.4, 3.2, 1, 'tourist4']] : undefined
  const far = { x: 3.75, y: .2, z: tall ? 3.1 : 1.5, dist: tall ? 9.4 : 10.5, pitch: 30, horizon: .15, time: 1.8 }, near = { x: 3.84, y: .2, z: tall ? .7 : -1.05, dist: tall ? 6.2 : 7, pitch: 27, horizon: .15, time: 1.6 }, L = liveStreet(game, { who: '阿木', spots, at0: .04, cam: far }); let n = 0, was = 0, k = 0; const gone = new Set()
  const see = (a, up) => { const q = eng.project({ x: a.x, y: a.pos.y + up, z: a.z }); return { x: q.x, y: q.y } }
  return { ...L,
    /** 一对一那关镜头推近，看得见两个人和两面鼓；别的关退后 */
    view(id) { const v = id === 'echo' ? near : far; if (v === (was || far)) return; was = v; eng.cam.focus({ x: v.x, y: v.y, z: v.z }, v) },
    /** 镜头推近时，站在镜头和鼓之间的人先不画 */
    tick(...a) { L.tick(...a); if (++k % 20) return; for (const q of eng.npcs.values()) { const block = was === near && q !== who && q.z > .5 && Math.abs(q.x - near.x) < 3; if (block && q.visible !== false) { q.visible = q.obj.visible = false; gone.add(q) } else if (!block && gone.delete(q)) q.visible = q.obj.visible = true } },
    end() { for (const q of gone) q.visible = q.obj.visible = true; L.end() },
    /** 两个人在屏幕上的位置：[阿木, 周逸]，每人 {头顶, 鼓} */
    pair: () => who && [who, me].map(a => ({ head: see(a, 1.62), drum: see(a, a === who ? .72 : .78), foot: see(a, 0) })),
    amu() { if (!who) return; L.lamp?.(); ring(who, .55) }, boom() { ring(me, .9 + (n++ % 3) * .15); L.lamp?.(.26) }, cheer(p) { for (const a of eng.npcs.values()) if (a.crowd && !a.path && Math.random() < p) a.play('cheer', { loop: false }) } }
}
