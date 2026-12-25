// 地图与探索：载图、触发器/对话/互动/明雷/发呆/猫 → 剧本场景。规则写法见 docs/MAPS.md
import { fontsFor } from '../ui/fontlater.js'
import { S, setFlag, collect as collectState, save, snapshot, restore } from '../state.js'
import { test, charId } from '../story/engine.js'
import { bindPlace } from '../ui/codex.js'
import { stubMap } from './stubs.js'
import { grab, fetchRest } from '../net.js'
import { h } from '../ui/dom.js'
import { ff, tapSkip } from '../ui/ff.js'
import { pushLayer } from '../ui/input.js'
import { stampLoader } from '../ui/shell.js'
import { placeFinds } from './finds.js'

const VERBS = /^(说话|看看|坐下|坐一会儿|摸摸|拿|拿起|进去|出去|进门|出门|回去|上楼|下楼|上车|敲门|打开|翻翻|点上|烧掉|捡起来|尝尝|买点|推|拉|听听|照照|浸一下|等等|上船|下船|歇歇)$/

export function createWorld(game) {
  const { ui } = game, eng = game.eng
  const cache = {}
  let last = { map: null, spawn: 'default' }, busy = 0, sceneStart = null
  let missed = null, endedAt = 0, pendingEnter = null, wantSave = false, escaped = false

  async function mapDef(id, must) {
    if (cache[id]) return cache[id]
    let d
    try { d = (await grab(new URL(`../maps/${id}.js`, import.meta.url).href, { must })).default } catch (e) { if (!game.opts.stub) throw e; d = stubMap(id) }   // 空地只给 ?stub=1 用
    if (d.place) bindPlace(id, d.place)
    return (cache[id] = d)
  }
  const val = (v, ...a) => typeof v === 'function' ? v(S, ...a) : v

  // ---------- 规则 ----------
  /** 规则 -> 该执行的那一条 {scene|do} 或 null。once：同名场景只播一次 */
  function pick(rule, once) {
    if (!rule) return null
    for (let r of Array.isArray(rule) ? rule : [rule]) {
      if (typeof r === 'string') r = { scene: r }; else if (typeof r === 'function') r = { do: r }
      if (r.if && !test(r.if)) continue
      if (r.ch !== undefined && S.ch !== r.ch) continue
      if ((r.once ?? (once && !!r.scene)) && (r.scene ? S.seen[r.scene] : S.flags['once:' + r.id])) continue
      return r
    }
    return null
  }
  async function run(r, arg) {
    if (!r) return false
    if (r.once && !r.scene && r.id) setFlag('once:' + r.id)
    if (r.do) { busy++; lock(true); try { await r.do(game, arg) } catch (e) { console.error('[map] 规则出错', e) } finally { busy--; if (!busy && !game.story.running) { lock(false); eng.cam?.release?.(1); quietSave() } } return true }
    return game.story.run(r.scene)
  }
  const free = () => !busy && !game.story.running && game.mode === 'explore' && eng.player.enabled   // 主角被谁锁着（让半步、被管家逮住、掉下云梯）也不算自由：这时开邮包、触发别的戏都会叠在一起
  /** 演出/菜单时锁住主角 */
  function lock(on) { eng.player.enabled = !on; eng.input.enabled = !on; if (on) eng.player.stop?.() }

  // ---------- 换地图 ----------
  /** 等地图的时候底下那行小字。静音楼里只有牌子会说话 */
  function loadLine(id) { const l = ui.pool(id === 'hotel' ? 'bark_hotel' : S.ch && Math.random() < .4 ? 'tips' : 'load'), t = l.filter(x => x !== loadLine.last); return loadLine.last = t[Math.random() * t.length | 0] || '' }
  async function gotoMap(id, spawn = 'default', { pos, fromStory, quiet } = {}) {
    busy++; lock(true)
    const def = await mapDef(id, true), ft = fontsFor(id)
    if (!ui.isBlack()) await ui.fade('out', quiet ? 0.2 : 0.45)
    await ui.dialog.close(); ui.hud.near(null); game.stage.clear(); await ft
    S.map = id; S.visited[id] = true; last = { map: id, spawn }
    // tod/music/wind/name 可以是 (S, spawn) => 值，方便同一张图白天黑夜两用
    const d = { ...def, tod: val(def.tod, spawn), music: val(def.music, spawn), wind: val(def.wind, spawn), name: val(def.name, spawn), amb: val(def.amb, spawn) }
    game.mapDef = d; missed = new Set()
    const early = pick(def.on?.enter, true); if (early?.scene) game.preloadScene(early.scene)   // 立绘在 worker 里刻，和造地图同时进行
    const loaded = game.opts.fast || ui.isStill?.() ? null : await stampLoader(ui.root, d.name || '', loadLine(id))
    game.artBusy?.(true); try { await eng.loadMap(d, spawn) } finally { game.artBusy?.(false); loaded?.() }
    if (pos) { const q = eng.nav?.nearest ? eng.nav.nearest(pos.x, pos.z) : pos; if (q) eng.player.teleport(q.x, q.z, pos.face) }   // 存下的位置要是落在墙里水里，挪到最近的空处
    placeFinds(game)                                              // 手放的小东西（game/finds.js）
    game.onParty()
    for (const [eid, e] of [...eng.enemies]) if (S.flags[`won:${id}:${eid}`] && !def.respawn) e.remove()
    if (S.sat !== undefined) eng.setGrade?.({ saturation: S.sat })
    ui.hud.maze(!!def.maze); ui.hud.refresh()
    game.mode = 'explore'; fetchRest()
    syncPos(); if (!def.noSave && !fromStory) doSave()           // 在进场戏之前存：读档会重新演。戏里换图不存：这时存下的是演到一半的旗标，读回来接不上，等这段戏演完再存（storyEnd）
    const enter = pick(def.on?.enter, true), ops = enter?.scene ? game.story.scenes.get(enter.scene)?.ops.slice(0, 16) || [] : [], has = (n, a) => ops.some(o => o.t === 'cmd' && o.name === n && (!a || o.args[0] === a))
    if (enter?.scene) await game.preloadScene(enter.scene, 1500)  // 黑场里先刻好开头几张立绘
    if (!has('music') && d.music) game.audio.music(d.music, { fade: 1.5 })
    if (!has('amb')) game.audio.ambience(d.amb || [])
    busy--
    if (fromStory) { pendingEnter = enter; return }              // 剧本里换图：等这段戏播完再触发进场
    await arrive(enter, has('fade', 'in'), quiet)
  }
  async function arrive(enter, keepBlack, quiet) {
    if (!keepBlack && ui.isBlack()) { ui.fade('in', 0.6); if (!quiet && !game.mapDef.isStub && !game.mapDef.maze) ui.place(game.mapDef.name, game.mapDef.sub) }
    if (enter) await run(enter); else if (!busy && !game.story.running) lock(false)
  }
  function syncPos() { const p = eng.player; if (S.map) S.pos = { x: +p.x.toFixed(2), z: +p.z.toFixed(2), face: +(p.angle || 0).toFixed(2) } }
  /** 不出声地存：看完戏、买完东西、合上邮包之后 */
  function quietSave() { if (game.mode === 'explore' && S.map && !game.story.running && !game.mapDef?.noSave) doSave() }
  const leave = () => { if (!busy) quietSave() }                   // 切去回消息、关页面：当场存一下，不等下一个存档点
  document.addEventListener('visibilitychange', () => { if (document.hidden) leave() }); addEventListener('pagehide', leave)
  function doSave() { wantSave = false; syncPos(); return save('auto') }

  // ---------- 剧本开始/结束 ----------
  // 剧情垫底层：没有对话框时，点一下/空格跳过等待，长按快进
  let popStory = null, catcher = null
  function storyLayer(on) {
    popStory?.(); popStory = null; catcher?.remove(); catcher = null
    if (!on) return
    catcher = h('div.stcatch', { onpointerup: () => { if (ff.held < 420) tapSkip() } }); ui.root.append(catcher)
    popStory = pushLayer({ name: 'story', repeat: true, key: (k, e) => { if (k === 'ok') { if (e.repeat) ff.key(true); else tapSkip() } else if (k === 'skip') ff.key(true); else if (k === 'log') ui.dialog.openLog() }, keyup: k => { if (k === 'ok' || k === 'skip') ff.key(false) } })
  }
  function storyStart(id) { storyLayer(true); game.preloadScene(id); lock(true); ui.hud.hide('story'); game.stage.setLift(true); sceneStart = snapshot() }
  async function storyEnd() {
    endedAt = performance.now()
    storyLayer(false)
    await ui.dialog.reset(); game.stage.release(); game.stage.setLift(false)
    if (escaped) {                                               // 打输了选"回到入口"：退回这段戏开始之前
      escaped = false; restore(sceneStart); S.party.forEach(m => { m.hp = null }); ui.hud.show('story')
      return gotoMap(last.map, last.spawn)
    }
    const e = pendingEnter; pendingEnter = null
    if (e) { const ops = game.story.scenes.get(e.scene)?.ops.slice(0, 16) || []; ui.hud.show('story'); syncPos(); if (!game.mapDef?.noSave) doSave(); return arrive(e, ops.some(o => o.t === 'cmd' && o.name === 'fade' && o.args[0] === 'in')) }
    if (ui.isBlack() && !busy) await ui.fade('in', 0.5)
    ui.hud.show('story'); ui.hud.refresh(); ui.hud.party()
    if (wantSave && game.mode === 'explore') ui.savedMark(doSave())
    else if (!busy) quietSave()   // 看完一段戏就悄悄存一下：手机切走再回来，不用从进图那场重看
    if (!busy) { lock(false); eng.cam?.release?.(1) }            // 演出里推过去的镜头一律还给主角（没推过就什么也不做）
  }

  /** 戏演到一半，请玩家自己走过去（剧本 !walkto @点 半径 目标文案）。这段时间不触发别的东西；太久没到就替他走完 */
  async function walkTo(id, r = 1.6, text = '') {
    const p = eng.player, q = game.stage.pointOf(id); if (!q) return
    const far = () => Math.hypot(p.x - q.x, p.z - q.z) > r
    if (game.skipping() || eng.stub) { if (far()) p.teleport(q.x, q.z, q.face); return }
    const keep = [S.goal, S.goalAt], its = eng.interactables.filter(i => i.on); its.forEach(i => { i.on = false })
    if (text) { S.goal = text; S.goalAt = id }
    storyLayer(false); game.stage.setLift(false); eng.cam?.release?.(1.2); if (p.hold) p.unhold(); ui.hud.show('story'); ui.hud.refresh(true); lock(false)
    if (game.opts.autoplay) p.moveTo(q.x, q.z)
    await new Promise(res => { let t = 0, m = 0; const off = eng.onUpdate(dt => { t += dt; if (t > 45 && !p.path && (m += dt) > 6) { m = 0; p.moveTo(q.x, q.z) } if (!far() || t > 90 || game.skipping()) { off(); res() } }) })
    lock(true); if (far()) p.teleport(q.x, q.z, q.face)
    its.forEach(i => { i.on = true }); [S.goal, S.goalAt] = keep; ui.hud.refresh(); ui.hud.hide('story'); game.stage.setLift(true); storyLayer(true)
  }

  // ---------- 引擎事件 ----------
  const isCat = it => it?.id?.startsWith?.('cat_')
  function describe(it) {
    if (!it) return ui.hud.near(null)
    const verb = it.verb || (isCat(it) ? '摸摸' : it.kind === 'npc' ? '说话' : it.kind === 'bench' ? '坐下' : VERBS.test(it.label || '') ? it.label : '看看')
    const name = it.name || (it.kind === 'npc' ? it.npc?.name || (isCat(it) ? '' : it.label) : VERBS.test(it.label || '') ? '' : it.kind === 'bench' ? '' : it.label)
    ui.hud.near({ ...it, label: verb, name: name || '', y: it.npc ? 1.75 : it.h ?? 1, pos: it.pos })
  }
  eng.on('near', describe)
  // 读档/换图时人已经站在触发区里：那一下事件会被黑场吃掉，记下来，等能动了补一次（只补剧情场景，不补换图口，免得来回弹）
  eng.on('triggerExit', id => missed?.delete(id))
  eng.onUpdate(() => { if (!missed || !free()) return; const ids = missed; missed = null; for (const id of ids) { const r = pick(game.mapDef?.on?.trigger?.[id], true); if (r?.scene) return void run(r, id) } })
  eng.on('trigger', id => { if (!free()) return void missed?.add(id); const r = pick(game.mapDef?.on?.trigger?.[id], true); if (r) run(r, id) })
  eng.input.on('interact', it => interact(it))
  eng.on('enemy', async ev => {
    if (!free()) return
    busy++; lock(true)
    const res = await game.battle(ev.troop, { ambush: ev.ambush, enemyId: ev.id })
    busy--
    if (res.escaped) return gotoMap(last.map, last.spawn)
    if (res.win) { setFlag(`won:${S.map}:${ev.id}`); (ev.enemy || eng.enemies.get(ev.id))?.remove?.(); const r = pick(game.mapDef?.on?.win?.[ev.id], true); if (r) return run(r, ev) } else if (ev.enemy) ev.enemy.cool = 5
    lock(false); ui.hud.party(); quietSave()                     // 打完就存：钱、心得、清掉的敌人都算数，关掉再来不用重打
  })

  async function interact(it = eng.near) {
    if (!it?.id || !free() || performance.now() - endedAt < 420) return        // 一段戏刚完：连按的那几下空格不算数
    const on = game.mapDef?.on || {}, id = it.id
    ui.snd('confirm', { vol: .5 })
    if (it.npc?.lookAt && !isCat(it) && it.turn !== false) { it.npc.lookAt(eng.player); eng.player.lookAt?.(it.npc) }
    if (isCat(it)) return petCat(it, on)
    if (it.kind === 'bench') return sitBench(it, on)
    const r = pick(on[it.kind === 'npc' ? 'talk' : 'interact']?.[id] ?? on.talk?.[id] ?? on.interact?.[id], false)
    if (r?.scene && it.npc) await stepAside(it.npc)
    if (r) return run(r, it)
    if (it.scene) return run({ scene: it.scene })
    if (it.text) { lock(true); ui.hud.hide('story'); await ui.dialog.narrate(it.text); await ui.dialog.close(); ui.hud.show('story'); lock(false); return }
    if (game.story.has(id)) return run({ scene: id })            // 没写规则就找同名场景
  }

  /** 站在人家正南边会把对方挡得只剩头顶：说话前往旁边让半步 */
  async function stepAside(n) {
    const p = eng.player, dx = p.x - n.x, dz = p.z - n.z
    if (dz < .2 || Math.abs(dx) > .6 || !eng.nav?.walkable) return
    const s = dx < 0 ? -1 : 1, to = [s, -s].map(k => ({ x: n.x + k * .95, z: n.z + .5 })).find(q => eng.nav.walkable(q.x, q.z)); if (!to) return
    lock(true); await Promise.race([p.moveTo(to.x, to.z, { direct: true }), game.wait(.7)]); p.stop?.(); p.lookAt(n); n.lookAt?.(p)
  }

  // ---------- 发呆 ----------
  async function sitBench(it, on) {
    busy++; lock(true); ui.hud.hide('bench')
    const id = it.id.replace(/^bench_/, ''), fresh = collectState('benches', id), info = ui.codex.bench(id)
    const back = it.view?.tod && eng.lights?.hold?.(); if (it.view?.tod) eng.setTimeOfDay(it.view.tod, 8)
    const stand = await eng.sit(it, { time: 7 })
    const cap = h('div.caption'); ui.root.append(cap)
    const r = pick(on.bench?.[id] ?? on.bench?.[it.id] ?? (game.story.has('bench_' + id) ? 'bench_' + id : null), true)
    if (r) await run(r, it)
    else { await game.wait(2.2); cap.append(h('p', it.line || info.line)); }
    if (S.benches.length >= 12 && !S.seen.benches_all && game.story.has('benches_all')) await run({ scene: 'benches_all' })   // 第十二处不一定是小院
    S.party.forEach(m => { m.hp = null })
    if (fresh) { game.gainExp?.(18 + S.ch * 22); await game.wait(1.4); ui.toast(`坐过了：${info.name}　心力回满，长了点心得`) } else ui.toast('心力回满')
    await new Promise(res => {
      const b = h('div.sitbar', h('button.btn.on', { onclick: () => done() }, '起身')); ui.root.append(b)
      const pop = ui.layer('bench', { key: k => { if (k === 'ok' || k === 'back') done() } }), done = () => { pop(); b.remove(); res() }
      if (game.opts.autoplay) setTimeout(done, game.opts.fast ? 10 : 1500)
    })
    cap.remove(); back?.(4)   // 回到坐下之前的天色，不是进图时的
    await stand(); busy--; ui.hud.show('bench'); ui.hud.party(); lock(false); doSave()
  }

  // ---------- 猫 ----------
  async function petCat(it, on) {
    busy++; lock(true); const id = it.id.slice(4), a = it.npc || it
    eng.player.lookAt?.(a); eng.player.play?.('give', {})?.catch?.(() => {}); ui.snd('meow')
    await ui.emote('心', () => { const p = a.obj?.position || a; return eng.project({ x: p.x, y: (p.y || 0) + .7, z: p.z }) })
    const fresh = collectState('cats', id), c = ui.codex.cat(id)
    if (fresh) await ui.gotCat(c); else ui.toast(`${c.name}：${['呼噜。', '看了你一眼。', '翻了个身。', '假装不认识你。'][Math.random() * 4 | 0]}`)
    busy--; const r = pick(on.talk?.[it.id] ?? (game.story.has(it.id) ? it.id : null), true)
    if (S.cats.length >= 12 && !S.flags.allcats) { setFlag('allcats'); ui.toast('十二只，齐了') }
    if (r) return run(r, it); lock(false); quietSave()
  }

  return {
    gotoMap, quietSave, interact, lock, walkTo, storyLayer, syncPos, mapDef, pick, storyStart, storyEnd, free,
    autosave() { if (game.story.running || game.mode !== 'explore') wantSave = true; else ui.savedMark(doSave()) },
    escape() { escaped = true },
    get last() { return last },
  }
}
