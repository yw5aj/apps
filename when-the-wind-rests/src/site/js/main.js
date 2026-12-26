// 《等风停》入口与总流程：boot → 标题 → 探索/剧情/战斗/菜单/小游戏
// 调试网址参数见 docs/MAPS.md（?map= ?spawn= ?flags= ?ch= ?party= ?scene= ?shot=1 ?fast=1 ?autoplay=1 ?stub=1）
import { grab } from './net.js'
import { createUI } from './ui/index.js'
import { onGlobalKey } from './ui/input.js'
import { setArt, outfitOf } from './ui/artkit.js'
import { S, resetState, load, save, latestSlot, peek, onState, setFlag, collect, join, storage } from './state.js'
import { createStory, registerCommand, registerCall, charId, EXPR } from './story/engine.js'
import { LETTERS, mergeLetters } from './story/letters.js'
import { createStage } from './game/stage.js'
import { createWorld } from './game/world.js'
import { createStubEngine, stubAudio } from './game/stubs.js'
import { registerMinigame, runMinigame } from './game/minigames.js'
import { ff, hold } from './ui/ff.js'
import { laterFonts } from './ui/fontlater.js'
import { h, wait } from './ui/dom.js'
import { blockGestures, clearLost, forgive, gpuName, lostLevel, noPicture, noShadow, noteLost, watchContext } from './ui/shell.js'

const Q = new URLSearchParams(location.search), on = k => Q.has(k) && Q.get(k) !== '0'
const opts = { fast: on('fast'), autoplay: on('autoplay'), shot: on('shot'), stub: on('stub'), pick: Q.has('pick') ? +Q.get('pick') : undefined }
const $ = s => document.querySelector(s)

/** 可缺席的模块：没有就返回 null，不让整个游戏起不来 */
async function soft(path, must = true) { try { return await grab(new URL(path, import.meta.url).href, { must }) } catch (e) { console.warn(`[boot] ${path} 不可用：${e.message}`); return null } }

const game = {
  eng: null, ui: null, audio: stubAudio(), S, story: null, stage: null, world: null, opts,
  mode: 'boot', mapDef: null, charId, collect: null, dead: false,
  wait: s => new Promise(r => setTimeout(r, opts.fast ? 0 : s * 1000)),
  /** 可跳过的等待（剧情用这个）：点按/空格/快进都能跳。opt.tap=false 只认快进；opt.until=Promise 提前结束 */
  hold: (s, o) => opts.fast ? Promise.resolve(true) : hold(s * 1000, o),
  skipping: () => opts.fast || ff.on,
  registerCommand, registerCall, registerMinigame, letters: LETTERS,
}
blockGestures()
window.game = game                                               // 调试用，也给地图模块的临时脚本用

// ---------- 对外总接口 ----------
game.startScene = id => game.story.run(id)
game.gotoMap = (id, spawn, o) => game.world.gotoMap(id, spawn, o)
game.interact = () => game.world.interact()
game.autosave = () => game.world.autosave()
game.syncPos = () => game.world.syncPos()
game.canTravel = () => (game.mode === 'explore' || game.mode === 'menu') &&   /* 邮包打开时 mode 就是 menu，而邮包只有自由走动时才打得开 */ !!game.mapDef && !game.story.running && !game.mapDef.maze && !game.mapDef.noTravel && !S.flags.notravel
game.minigame = async (id, o) => { const m = game.mode; game.mode = 'mini'; game.world.storyLayer(false); try { return await runMinigame(game, id, o) } finally { game.mode = m; game.world.storyLayer(game.story.running) } }
/** 收集：猫/发呆/邮票。新收到会弹卡 */
game.collect = async (kind, id) => { if (!collect(kind, id)) return false; if (kind === 'stamps') await game.ui.gotStamp(id); if (kind === 'cats') await game.ui.gotCat(game.ui.codex.cat(id)); return true }
/** 任务/目标。text 为空且状态是完成 → 清掉目标 */
game.quest = (id, st, text = '') => {
  const done = /^(完成|done|end|结束)$/.test(st)
  const goal = done ? text : [/^(开始|更新|start|on)$/.test(st) ? '' : st, text].filter(Boolean).join(' ')
  S.quests[id] = done ? '完成' : '进行'
  if (/^(s|side)_/.test(id) && S.goal) { const t = goal.replace(/@\S+\s*$/, '').trim(); if (t && !done) { game.ui.toast('顺路：' + t); game.ui.snd('quest', { vol: .4 }) } return }   // 支线只飘一条，不顶掉主线目标
  S.goal = goal
  const m = goal.match(/@(\w+)(?:#([\w-]+))?\s*$/); S.goalMap = m ? m[1] : S.goalMap; S.goalAt = m?.[2] || null; if (m) S.goal = goal.slice(0, m.index).trim()   // 末尾可写 @地图id，地图页插旗；@地图id#互动物id 还会在画面里给它插个小旗
  if (!goal) S.goalMap = null
  game.ui.hud.refresh(true); if (goal && !done) game.ui.snd('quest', { vol: .5 })
}

// ---------- 战斗 ----------
let battleMod, artMod = null
game.battle = async (troop, { ambush = 'none', story = false } = {}) => {
  const { ui, eng } = game, prev = game.mode; game.mode = 'battle'; ui.hud.hide('battle'); game.world.storyLayer(false)   // 键盘和点按全交给战斗
  const song = game.audio.curId
  battleMod ??= await soft('./battle/index.js')
  let res
  if (!battleMod?.startBattle || eng.stub) {                     // 替身引擎里不打，直接算赢
    await ui.card('.g', h('div.lift', h('div.got.sheet', h('div', h('div.k', '战斗'), h('div.n', String(troop)), h('div.d', '（替身模式，算你赢）')))), { minMs: 200 }); res = { win: true, exp: 0, drops: {} }
  } else {
    // 战斗模块自己处理"再来一次/轻松模式/先不打了"，直接读写 state.js 的队伍和道具
    try { res = await battleMod.startBattle(eng, { troop, ambush, variant: S.flags.outfit || (S.ch > 0 ? 'postbag' : 'work'), audio: game.audio, ...(game.mapDef?.battleBg ? { bg: game.mapDef.battleBg } : {}), ...(opts.autoplay ? { auto: true, speed: 3 } : {}), onEvent: e => game.onBattleEvent?.(e) }) } catch (e) { console.error('[battle] ' + troop, e); eng.setBattleStage?.(false); res = { win: true, error: true } }
  }
  game.audio.setLayers?.(99); if (res.win && troop !== 'boss_jin') game.audio.jingle?.('victory')
  game.mode = prev; ui.hud.show('battle'); ui.hud.party(); game.world.storyLayer(game.story.running)
  if (song) game.audio.music(song, { fade: 1.2 })
  res = { ...res, escaped: !res.win && (story || !res.fled) }
  if (res.escaped && story) { game.world.escape(); game.story.abort() }
  return res
}
/** 发呆等途径涨经验 */
game.gainExp = n => { for (const m of S.party) { const ups = game.levels?.gainExp?.(m, n) || []; if (ups.length) game.ui.toast(`${game.ui.nameOf(m.id)} 升到 ${m.lv} 级`) } }

// ---------- 队伍跟随 ----------
let charMod = null, createChar = null, partyKey = ''
game.onParty = () => {
  const e = game.eng; if (!e?.followers) return
  const ids = game.mapDef?.solo ? [] : S.party.map(p => p.id).filter(id => id !== 'zhouyi' && !e.npcs?.has?.(id))   // 地图里已经站着本人时不重复
  const key = game.mapDef?.id + ids.join(); if (key === partyKey && e.followers.list.length === ids.length) return; partyKey = key
  if (e._goneAt !== e.mapRoot) { e._goneAt = e.mapRoot; e._gone = {} }
  if (e.stub) return e.followers.set(ids.map(id => ({ id })))
  if (createChar) e.followers.set(ids.map(id => ({ id, char: e.followers.list.find(f => f.id === id && f.obj.parent === e.actorRoot && f._map === game.mapDef?.id)?.char || createChar(id) }))).forEach(f => { f._map = game.mapDef?.id })
  const ay = e.followers.list.find(f => f.id === 'ayun'), op = S.flags.ayun_op          // 阿云变淡：换图、入队、读档都接得上（ayun_bright 设回 1）
  if (ay && op !== undefined && op < 1) { ay.char.setOpacity?.(op); ay.blob = .42 * op }
}
/** 主角换装：'work' 上班装 / 'postbag' 邮包 */
game.setOutfit = v => { S.flags.outfit = v; if (createChar) { const p = game.eng.player, old = p.char; p.setModel(createChar('zhouyi', { variant: v })); old?.dispose?.() } }

const at = id => { const v = outfitOf(id)?.variant; return v ? '@' + v : '' }   // 立绘 id 后面跟的那一身
/** 后台把一场戏要用的立绘先刻好；maxWait 毫秒内刻完就等它（黑场里用） */
game.preloadScene = (id, maxWait = 0) => {
  const sc = game.story.scenes.get(id); if (!sc || !artMod?.preload) return
  const out = [], bag = sc.ops.some(o => o.args?.[0] === 'zhouyi_postbag')
  for (const o of sc.ops) if (o.t === 'say') { const w = charId(o.who); if (artMod.PORTRAIT_IDS?.includes(w)) out.push(`${w}${w === 'zhouyi' && bag ? '@postbag' : at(w)}:${EXPR[o.expr] || 'normal'}`) }
  const list = [...new Set(out)]; if (!list.length) return
  const first = artMod.preload(list.slice(0, 4)); artMod.preload(list)
  return maxWait ? Promise.race([first, wait(maxWait)]) : undefined
}

/** 确保一张立绘已刻好（走 worker，不卡主线程）；最多等 0.9 秒 */
game.ensurePortrait = (id, expr) => artMod?.PORTRAIT_IDS?.includes(id) ? Promise.race([artMod.preload([`${id}${at(id)}:${expr}`]), wait(900)]) : undefined

// ---------- 菜单 ----------
game.openMenu = async id => {
  if (!game.world.free()) return
  game.mode = 'menu'; game.world.lock(true); game.world.syncPos(); game.eng.pauseWorld?.(true)
  const r = await game.ui.menu.open(id)
  game.eng.pauseWorld?.(false); game.mode = 'explore'
  if (r?.act === 'travel') return game.gotoMap(r.map, r.spawn)
  if (r?.act === 'load' || r?.act === 'loaded') return enterSave(r)
  if (r?.act === 'title') return toTitle(false)
  game.world.quietSave()                                         // 换了甲马、印了一张、吃了东西，都算数
  game.world.lock(false)
}
const PAGE_KEYS = ['letters', 'jiama', 'food', 'people', 'codex', 'map', 'settings', 'saves']
onGlobalKey(k => {
  if (game.mode !== 'explore' || !game.world?.free()) return false
  if (k === 'back' || k === 'menu' || k === 'tab') { game.openMenu(); return true }
  const page = PAGE_KEYS[k - 1]; if (page) { game.openMenu(page); return true }   // 数字直达邮包里的那一页
  return false
})

// ---------- 设置生效 ----------
function onSettings() {
  const T = S.settings, a = game.audio, e = game.eng
  if (a.vol) { a.vol.music = T.music; a.vol.sfx = T.sfx; a.vol.amb = T.amb } ; a.setVol?.(T)
  if (e?.cam) e.cam.shakeOn = T.shake && !T.reduceMotion
  if (e?.setFps && !e.stub && e._fps !== (game.weak ? 30 : T.fps)) { e._fps = game.weak ? 30 : T.fps; e.setFps(e._fps) }
  const q = Q.get('q') || T.quality; if (e?.setQuality && !e.stub && e._q !== q) { e._q = q; game.weak = 0; clearLost(); if (e.noShadow) e.setShadows(true); e.setQuality(q); e._fps = T.fps; e.setFps?.(T.fps) }
}

// ---------- 标题 / 新游戏 / 读档 ----------
async function toTitle(first) {
  const { ui, eng } = game; game.mode = 'title'; game.world.lock(true); ui.hud.hide('title')
  if (!first) await ui.fade('out', .6)
  game.audio.ambience([]); game.audio.setMuffle(0, .5)
  let live = false
  if (!eng.stub && !opts.noTitleScene && !game.weak) try { const m = (await import('./ui/titleScene.js')).default; await eng.loadMap(m, 'default'); eng.setGrade?.({ saturation: 1 }); eng.player.visible = false; eng.player.obj.visible = false; eng.input.enabled = false; m.after?.(eng); live = true } catch (e) { console.warn('[title] 实时背景不可用', e) }
  game.mapDef = null
  artMod?.preload?.(['zhouyi', 'xiaoman', 'xiaolin'])           // 剩下的趁玩家看标题时在后台刻
  hideBoot(); laterFonts(); const p = ui.title({ live, first }); ui.fade('in', .6)
  if (first && !eng.stub && !game.weak) warmup()
  const r = await p; eng.player.visible = true
  await ui.fade('out', opts.fast ? 0 : .8); ui.hud.show('title')
  if (r.act === 'new') { resetState(); return newGame() }
  return enterSave(r)
}
game.toTitle = toTitle
/** 玩家看标题时在后台备料：场景件贴图（切片画）、主角们的网格、下一张图和战斗的代码。全是可有可无的，慢了也不挡路 */
async function warmup() {
  const idle = () => new Promise(r => setTimeout(r, 60))
  try {
    await wait(700); await game.eng.prepare?.(); await idle()
    const slot = latestSlot(), d = slot && peek(slot); game.world.mapDef(d?.map || 'office').catch(() => {}); await idle()
    for (const id of ['zhouyi', 'xiaoman', 'ayun']) { await charMod?.preload?.([id]); await idle() }
    if (game.mode === 'title') await game.eng.prewarm?.(['zhouyi']); await idle()
    battleMod ??= await soft('./battle/index.js', false)
  } catch (e) { console.warn('[warmup]', e) }
}
async function newGame() { game.setOutfit('work'); await game.gotoMap('office', 'default') }
async function enterSave(r) {
  if (r.slot) load(r.slot)
  else if (r.act === 'loaded') save('auto')                      // 刚贴进来的存档码先落袋，地图没下完就刷新也不用再贴
  const { ui } = game; await ui.fade('out', .3); ui.hud.show('title')
  game.setOutfit(S.flags.outfit || (S.ch > 0 && S.flags.c1_print ? 'postbag' : 'work'))
  game.audio.setMuffle(S.muffle ?? (S.ch < 1 ? .5 : 0), .5)
  partyKey = ''; await game.gotoMap(S.map || 'office', 'default', { pos: S.pos })
}

// ---------- 启动 ----------
function progress(p, t) { const b = $('#boot'); if (!b) return; b.querySelector('i').style.width = p * 100 + '%'; b.querySelector('b').textContent = Math.round(p * 100) + '%'; if (t) b.querySelector('.st span').textContent = t }
function hideBoot() { const b = $('#boot'); if (b) { b.style.opacity = 0; b.style.pointerEvents = 'none'; setTimeout(() => b.remove(), 750) } }

async function boot() {
  // 每一步按大致耗时给权重，进度条是真的
  const steps = [
    ['在找墨水', 2, async () => { await Promise.all([document.fonts.load('400 20px WenKai', '等风停'), document.fonts.load('700 20px WenKai', '等风停')]).catch(() => {}) }],
    ['在裁信纸', 1, async () => { game.ui = createUI($('#ui'), opts); game.ui.game = game }],
    ['翻账本', 1, async () => {
      const D = game.ui.data, [it, ji, sk, lv] = await Promise.all(['./data/items.js', './data/jiama.js', './data/skills.js', './data/levels.js'].map(soft)); game.levels = lv
      Object.assign(D.items, it?.ITEMS); Object.assign(D.taste, it?.TASTE); Object.assign(D.jiama, ji?.JIAMA); D.sets = ji?.SETS; Object.assign(D.materials, ji?.MATERIALS); Object.assign(D.skills, sk?.SKILLS); Object.assign(D.el, sk?.EL); Object.assign(D.heroes, lv?.HEROES)
      if (lv?.DIFFICULTY) D.difficulty = lv.DIFFICULTY; D.statsAt = lv?.statsAt; D.expNeed = lv?.expNeed
    }],
    ['磨版子', 3, async () => { const a = await soft('./art/index.js'); if (a) { artMod = a; setArt(a); const w = S.ch ? 'zhouyi@postbag' : 'zhouyi'; await a.preload?.(['ornament:title_v', w + ':normal', w + ':tired', w + ':deadpan', 'zhouyi:surprised'], p => progress(at + 3 / sum * p)) } }],
    ['调音', 2, async () => { const a = await soft('./audio/index.js'); const x = a?.audio || a?.default || (a?.music ? a : null); if (x) game.audio = x; const al = await soft('./ui/sounds.js'); if (al) Object.assign(game.ui.sfxAlias, al.default) }],
    ['铺洱海', 4, async () => {
      const cv0 = $('#gl')
      if (opts.stub) { game.eng = createStubEngine({ canvas: cv0 }); return }
      // 手机显卡刚崩过、标签页太多时，第一次可能要不到 WebGL：隔一会儿换块画布再要，后两次要得少一点。还不行就明说，不拿替身糊弄人（替身点地面不会走，会卡死在那儿）
      const m = await grab(new URL('./engine/index.js', import.meta.url).href, { must: true }), want = Q.get('q') || S.settings.quality; let err = null, why = ''
      forgive(); const weak = game.weak = lostLevel(), lite = [want, 'low', 'mini'][weak]            // 这台手机最近掉过画面：1 省电档，2 最省；标题的实时背景、预热都不要，帧率 30
      for (let i = 0; i < 3 && !game.eng; i++) {
        let cv = $('#gl'); if (i) { await new Promise(r => setTimeout(r, i * 900)); const c = cv.cloneNode(); cv.replaceWith(c); cv = c }
        cv.addEventListener('webglcontextcreationerror', e => { why = e.statusMessage || why }, { once: true })
        try { game.eng = await m.createEngine({ canvas: cv, quality: i && weak < 2 ? 'low' : lite, power: i || weak ? 'default' : undefined, noShadow: noShadow(), preserve: opts.shot, qMem: { get: () => storage.get('autoq'), set: v => storage.set('autoq', v) } }); game.eng._q = want } catch (e) { err = e; console.warn(`[boot] 第 ${i + 1} 次打不开 3D`, e) }
      }
      if (!game.eng) { noPicture(err, why); await new Promise(() => {}) }
      charMod = await soft('./chars/index.js'); createChar = charMod?.createChar
    }],
    ['理剧本', 1, async () => {
      game.stage = createStage(game); game.story = createStory(game); game.world = createWorld(game)
      game.onStoryStart = game.world.storyStart; game.onStoryEnd = game.world.storyEnd
      const files = ['ch0', 'ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'side', 'barks']; if (Q.get('story')) files.push(Q.get('story'))
      await Promise.all(files.map(async f => { const m = await soft(`./story/scripts/${f}.js`); if (typeof m?.default === 'string') game.story.add(m.default, f); if (m?.LETTERS) mergeLetters(m.LETTERS) }))
      const L = await soft('./story/scripts/letters.js'); if (L) mergeLetters(L.default || L.LETTERS || {})
      const C = await soft('./game/calls.js'); C?.default?.(game)  // 通用 !call 演出
    }],
  ]
  const sum = steps.reduce((a, s) => a + s[1], 0); let at = 0
  for (const [t, w, fn] of steps) { progress(at, t); await fn(); at += w / sum; progress(at) }
  onState(w => { if (w === 'settings' || w === 'load') onSettings() }); onSettings()

  const { eng, ui } = game; let acc = 0, gale = -1
  game.artBusy = b => artMod?.setBusy?.(b); game.artInfo = () => artMod?.cacheInfo?.(); if (!eng.stub) watchContext(eng, ui, () => { if (game.mode === 'explore') game.autosave() }, () => { const at = performance.now() / 1000 | 0; game.weak = noteLost(`${game.mapDef?.id || game.mode} ${eng.quality}×${eng.scaleStep}${eng.noShadow ? ' 无影' : ''} 第${eng.clock?.frame}帧 ${at}秒 ${game.gpu}`); return ['same', 'low', 'mini'][game.weak] }); game.gpu = eng.stub ? '' : gpuName(eng)
  if (game.weak) ui.toast('这台手机画面掉过，先用省一点的画质。想调回去：设置里换一档', 5000)
  eng.onUpdate(dt => {
    if (charMod?.setWind && eng.wind) charMod.setWind(eng.wind.x, eng.wind.z, eng.wind.strength)
    if (eng.wind && Math.abs(eng.wind.strength - gale) > .03) { gale = eng.wind.strength; game.audio.setWind?.(gale) }   // 风声跟着画面里的风
    game.stage.update(dt); ui.frame(p => { const q = p.pos ? p.pos() : p; return eng.project({ x: q.x, y: (eng.nav?.heightAt?.(q.x, q.z) || 0) + (p.y ?? 1), z: q.z }) })
    if (game.mode !== 'title' && !document.hidden) S.playtime += dt
    if ((acc += dt) > 1) acc = 0
  })
  // 夜里给人补一点光，脸不至于沉下去
  // 脚步声：地面材质 → 音效
  const FOOT = { slab: 'stone', cobble: 'stone', bluestone: 'stone', stone: 'stone', concrete: 'stone', gravel: 'dirt', sand: 'dirt', dirt: 'dirt', paddy: 'dirt', planks: 'wood', wood: 'wood', grass: 'grass', forest: 'grass', snow: 'snow', paper: 'paper', carpet: 'carpet', water: 'water' }
  eng.on('step', e => { if (game.mode !== 'title') game.audio.sfx('step', { surface: FOOT[e?.surface] || 'stone', vol: e?.run ? .34 : .22, rate: .94 + Math.random() * .12 }) })
  const FILL = { night: .3, moon: .3, dusk: .2, office: .18, seabed: .3, seabed_sit: .34, seabed_rain: .3 }; eng.on('tod', n => charMod?.setFill?.(FILL[n] ?? (String(n).startsWith('paper') ? .2 : .12)))
  if (opts.shot) { window.__step = (dt = 1 / 60, n = 1) => { for (let i = 0; i < n; i++) eng.step(dt, i === n - 1) } } else eng.start()

  // 单独打鼓：?play=akun（阿坤那首）、?play=amu（阿木的四关）。存档只在内存里，见 state.js 的 TRY
  const play = Q.get('play'); if (play === 'akun' || play === 'amu') {
    S.ch = S.flags.ch = 1; for (const f of ['c1_print', 'c1_boss', 'c1_letter', 'c1_akun']) setFlag(f, 1); join('xiaoman', 4)
    const mg = game.minigame; game.minigame = async (id, o) => { const r = await mg(id, o); if (id === 'akun') ui.toast(`准头 ${Math.round(Math.min(1, r.score) * 100)}%，${r.filled ? `空的那下填了 ${r.filled} 回` : '空的那下，一回都没填'}`, 5000); return r }
    registerCall('amu_on', async () => (await grab(new URL('./ui/mini/amu.js', import.meta.url).href, { must: true })).amuOn(game))
    registerCall('play_leave', () => { location.href = location.pathname })
    game.setOutfit('postbag'); addEventListener('pointerdown', () => ui.unlockAudio(), { once: true }); addEventListener('keydown', () => ui.unlockAudio(), { once: true })
    S.seen.ch1_letter = 1; await game.gotoMap('oldtown', 'akun_night', { fromStory: true, quiet: true }); hideBoot(); window.__ready = true; return void await game.startScene('play_' + play)
  }
  // 直达：?map= / ?scene=
  if (Q.has('map') || Q.has('scene')) {
    if (Q.has('ch')) S.ch = S.flags.ch = +Q.get('ch')
    for (const f of (Q.get('flags') || '').split(',').filter(Boolean)) { const [k, v = '1'] = f.split('='); setFlag(k, isNaN(+v) ? v : +v) }
    for (const p of (Q.get('party') || '').split(',').filter(Boolean)) join(charId(p), Q.has('lv') ? +Q.get('lv') : undefined)
    if (Q.has('lv')) S.party.forEach(p => { p.lv = +Q.get('lv') })
    game.setOutfit(Q.get('outfit') || (S.ch > 0 ? 'postbag' : 'work')); hideBoot(); ui.hud.show('boot')
    addEventListener('pointerdown', () => ui.unlockAudio(), { once: true })
    const go = async () => { if (Q.has('map')) await game.gotoMap(Q.get('map'), Q.get('spawn') || 'default'); else { game.mode = 'explore' } if (Q.has('scene')) await game.startScene(Q.get('scene')) }
    window.__ready = true; await go()
  } else { ui.hud.show('boot'); window.__ready = true; toTitle(true) }
}
game.toTitle = toTitle
boot().catch(e => { console.error(e); const s = $('#boot .st'); if (s) s.textContent = '信没寄到：' + e.message })
