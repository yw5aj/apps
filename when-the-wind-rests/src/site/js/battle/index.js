// 战斗入口。startBattle(eng, {troop,...}) → {win,fled,escaped,exp,drops,money,turns,...}  详见 docs/BATTLE.md
// 循环：core 决定轮到谁 → 玩家下指令/AI → 演起手 → 按准 → core 结算 → 逐条播放事件。
import { Battle, SKILLS, COMBOS, ITEMS, TROOPS, ENEMIES, STATUS, JIAMA } from './core.js'
import { decide } from './ai.js'
import { BattleView, warmStage } from './view.js'
import { BattleUI } from './ui.js'
import { actOf } from './acts.js'
import { setFoeArt, foeCanvas, warmFoes, trimFoes } from './foe.js'
import { gainExp, expNeed, learnAt } from './grow.js'
import { S, saveSettings } from '../state.js'
import { installTextures } from '../ui/textures.js'
import { setArt, hasArt, jiamaEl } from '../ui/artkit.js'

const POSES = ['idle', 'attack', 'hurt', 'loose'], tick = () => new Promise(r => setTimeout(r))
let mods = null
/** 载入同伴模块（角色/纸），缺哪个就用占位 */
export async function loadMods() {
  if (mods) return mods; const get = (p, n) => p.catch(e => (console.warn(`[battle] ${n} 未就绪`, e.message), null)); const [art, chars] = await Promise.all([get(import('../art/index.js'), 'art'), get(import('../chars/index.js'), 'chars')]); mods = { art, chars }
  if (art) { setFoeArt(art); if (!hasArt()) setArt(art) } const root = document.documentElement, set = (k, s) => root.style.setProperty(k, `url("data:image/svg+xml,${encodeURIComponent(s)}")`); if (!root.style.getPropertyValue('--tx-paper')) installTextures(root)
  set('--knot', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 30"><path d="M14 9C9 1 1 0 1 9s8 8 13 4ZM20 9c5-8 13-9 13 0s-8 8-13 4Z"/><rect x="13" y="6" width="8" height="10" rx="3"/><path d="M15 15 8 28M19 15l7 13" fill="none" stroke="#000" stroke-width="5" stroke-linecap="round"/></svg>'); set('--cup', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 30"><path d="M3 6h23c0 11-3 18-7 21H10C6 24 3 17 3 6Zm23 3c7-1 8 10-1 11l1-4c4 0 4-4 0-4Z"/></svg>'); return mods
}
/** 提前画好这组敌人、载入角色网格，进战斗时不卡。可在进迷宫时调用 */
export async function preloadBattle(troop, ids = ['zhouyi', 'xiaoman', 'ayun']) {
  const m = await loadMods(), t = typeof troop === 'string' ? TROOPS[troop] : troop; await Promise.resolve(m.chars?.preload?.(ids)).catch(() => { }); const list = [...new Set(t?.foes || [])].flatMap(id => POSES.map(p => [id, p]))
  await Promise.all(list.map(([id, p]) => Promise.resolve(m.art?.paperLater?.(ENEMIES[id]?.art || id, p)).catch(() => { }))); for (const [id, p] of list) { foeCanvas(id, p); if (!m.art) await tick() }
}
const TIPS = ['名字旁边的小圆印，是它怕什么。', '「松动」的时候打，最疼。', '敌人头顶写着它打算干嘛。信它。', '「收到」可以替队友挨打。', '苦、甜、回味，按顺序吃。']
/** 输了说人话：看这一场缺了什么 */
const why = (b, troop) => { const s = b.stat; return s.beng >= 2 ? `这场崩了${s.beng}回。绷到七十就「歇」，歇不丢人。` : !s.song ? '一个结都没打空。照着小圆印的属性打，结掉得快。' : !s.xie ? '一口都没歇过。歇一下，绷降五十，还攒闲。' : b.partySize > 1 && !s.he && b.party[0].lv >= 4 ? '闲攒够两格，就能「合」。' : troop.boss && !s.cha && !s.fen ? '甲马和三道茶，就是留给这种时候的。' : TIPS[(Math.random() * TIPS.length) | 0] }
const LASTS = Object.values(ENEMIES).filter(d => !d.clone && d.id !== 'zaishidianjin').reduce((n, d) => n + d.last.length, 0)
const SONG = { boss: 'battle_boss', final: 'battle_final' }

export async function startBattle(eng, o) {
  const troop = typeof o.troop === 'object' ? o.troop : TROOPS[o.troop]; if (!troop) throw new Error('没有这组敌人：' + o.troop)
  const own = !o.party, party = (o.party || S.party).slice(0, 3), inv = o.inv || (own ? S.inv : {}), jiama = o.jiama || (own ? S.jiama.equipped : []), st = o.settings || S.settings, root = o.root || document.getElementById('ui') || document.body, audio = o.audio
  const snd = (id, q) => { try { audio?.sfx?.(id, q) } catch { } }, theme = (o.bg || troop.bg || 'paper:风').split(':')[1] || '风'; const ready = preloadBattle(troop, party.map(p => p.id)), kinds = [...new Set(troop.foes || [])]; audio?.warm?.(['encounter', 'boss_in', 'paper_fly', 'timing_good', 'timing_perfect', 'timing_miss']); await ready
  const frame = () => new Promise(r => { let ok = 0; const f = () => { if (!ok) { ok = 1; r() } }; requestAnimationFrame(f); setTimeout(f, 60) }); if (eng.renderer?.initTexture) try { await warmStage(eng.renderer, theme, frame); await warmFoes(eng.renderer, kinds.flatMap(id => POSES.map(p => [id, p])), frame) } catch (e) { console.warn('[battle] 预热', e) }
  if (!o.keepMusic) try { audio?.music?.(troop.foes[0] === 'luoquan' ? 'battle_luoquan' : SONG[troop.music] || 'battle', { fade: .4 }) } catch { }
  let diff = o.difficulty || st.difficulty || 'standard', res, tries = 0, auto = !!o.auto, speed = o.speed || st.battleSpeed || 1, resume = 0, quip = false; const heard = own ? Object.keys(S.flags).filter(k => k.startsWith('last_')).map(k => k.slice(5)) : []
  for (; ;) {
    try { audio?.setLayers?.(99, .1) } catch { } // 层数是全局的，重来时要复位
    const b = new Battle({ troop, party: tries ? party.map(p => ({ ...p, hp: null })) : party, inv, jiama, difficulty: diff, ambush: tries ? 'none' : o.ambush, seed: o.seed, tea: own ? S.flags.tea || [] : [], heard, resume }); if (tries) b.xian = Math.min(5, b.xian + Math.min(2, tries)) // 重来：缓过劲了，心力全满，闲也多点
    if (tries) b.enemies.forEach(e => { if (e.id === 'zaishidianjin') e.mem.hint = 2 }) // 重来时直接从更直白的提示说起
    if (tries >= 2 && troop.boss) b.enemies.forEach(e => { if (e.def?.boss && e.id !== 'zaishidianjin') e.hp = Math.max(1, Math.round(e.hp * Math.max(.4, 1 - .15 * (tries - 1)))) }) // 输过两回以后，头目也打累了：谁都不该卡死在这儿
    const view = new BattleView(eng, { theme, chars: mods.chars, sfx: snd, settings: { shake: st.shake, reduceMotion: st.reduceMotion, variant: o.variant ?? (S.ch ? 'postbag' : undefined) } }), ui = new BattleUI(root, b, view, { sfx: snd, settings: st, speed, auto, onSpeed: v => { speed = v; if (own && st.battleSpeed !== v) { st.battleSpeed = v; saveSettings() } }, onAuto: v => { auto = v; const xm = b.hero('xiaoman'); if (v && troop.boss && !troop.quiet && !quip && xm && !xm.down) { quip = true; ui.say(xm.uid, '自动啊？稳是稳，就是慢。合击和甲马，得你自己来。') } } })
    const run = new Runner(b, view, ui, snd, { audio, again: tries, onEvent: e => { if (e.t === 'gauge' && troop.music === 'final') try { audio?.setLayers?.(Math.max(0, Math.min(5, Math.ceil(e.v / 22))), 3) } catch { } return o.onEvent?.(e) }, troop, win: b.diff.win }); o.expose?.({ b, view, ui, run }); let pick = 'ok'
    try {
      await o.onEvent?.({ t: 'start', b }); await run.go(); res = b.result()
      if (res.win) { const info = settle(b, res, party, own, inv, run.lasts); if (own) S.flags.tea = res.tea; if (!troop.quiet) { snd('quest'); pick = await ui.result(info) } }
      else if (!res.fled) {
        try { audio?.jingle?.('defeat') } catch { } const e0 = b.boss || b.enemies[0], left = b.boss ? [b.boss] : b.enemies.filter(e => !e.down), pct = Math.ceil(left.reduce((s, e) => s + e.hp / e.maxHp, 0) / left.length * 100); if (troop.boss && e0.def.phases) resume = Math.max(resume, res.phase)
        const say = globalThis.game?.ui?.pool?.('menu_gameover') || []; pick = await ui.result({ win: false, head: say[Math.random() * 2 | 0], soft: say[2], tip: why(b, troop), near: troop.boss ? pct <= 15 ? `就差一口气了，它只剩${pct}%。` : null : left.length === 1 && b.enemies.length > 1 ? '就剩最后一个了。' : null, keep: resume ? `它没跑。从第${'一二三四'[resume]}段接着打，心力回满。` : null, easyFirst: tries >= 1 && diff !== 'easy', canEasy: diff !== 'easy', leave: '先不打了' })
      } else if (own) { useUp(inv, res.used); S.flags.tea = res.tea }
      await o.onEvent?.({ t: 'end', b, res })
    } finally { try { audio?.setMuffle?.(0, .3) } catch { } view.dispose(); ui.dispose(); trimFoes(kinds) }
    if (pick === 'easy') diff = 'easy'; if (pick === 'retry' || pick === 'easy') { tries++; continue } return { ...res, escaped: !res.win, difficulty: diff, tries }
  }
}
const useUp = (inv, used) => { for (const k in used) { inv[k] = Math.max(0, (inv[k] || 0) - used[k]); if (!inv[k]) delete inv[k] } }
/** 发经验、掉落、扣道具（own=写回存档）；返回结算页要的数据 */
function settle(b, r, party, own, inv, lasts) {
  if (own) lasts.forEach(l => { S.flags['last_' + l.k] = 1 }); const lastN = own ? Object.keys(S.flags).filter(k => k.startsWith('last_')).length : lasts.length
  const rows = party.map(p => { const m = own ? p : { ...p }, lv0 = m.lv, pct0 = (m.exp || 0) / expNeed(m.lv), exp = r.expEach[p.id] || 0, ups = gainExp(m, exp); if (own) m.hp = ups.length ? null : r.hp[p.id]; const sk = ups.flatMap(l => learnAt(p.id, l)).filter(k => !p.skills?.includes(k)).map(k => SKILLS[k].name); return { id: p.id, name: b.hero(p.id).name, lv: m.lv, lv0, ups: ups.length, exp, pct0: ups.length ? 0 : pct0, pct: (m.exp || 0) / expNeed(m.lv), skills: sk } })
  r.levelups = rows.filter(x => x.ups).map(x => ({ id: x.id, from: x.lv0, to: x.lv, skills: x.skills })); if (own) { useUp(inv, r.used); for (const k in r.drops) inv[k] = (inv[k] || 0) + r.drops[k]; S.money = (S.money || 0) + r.money }
  return { win: true, boss: b.troop.boss, turns: r.turns, rows, items: Object.entries(r.drops).map(([k, n]) => [ITEMS[k]?.name || k, n, k]), money: r.money, style: r.style, lasts: b.troop.boss ? [] : lasts, lastN, lastAll: LASTS }
}

/** 一场战斗的节奏：下指令、演、放事件 */
class Runner {
  constructor(b, view, ui, sfx, o) { Object.assign(this, { b, view, ui, sfx, o }); this.said = {}; this.lasts = []; this.quipAt = 0; this.quips = {} }
  /** 我方随口一句（剧本 barks.js 的 fight_*）：不停顿，隔几秒才许有下一句，一场里不重样 */
  bark(uid, k, p = 1, gap = 5000) {
    const T = this.o.troop, u = this.b.unit(uid), now = performance.now(); if (!u || u.side !== 'p' || T.quiet || T.tutorial === 1 || now < this.quipAt || Math.random() > p) return false
    const id = `fight_${u.id}_${k}${k === 'attack' && u.id === 'zhouyi' && S.ch >= 4 ? '_late' : ''}`, l = (this.quips[id] ??= [...(globalThis.game?.ui?.pool?.(id) || [])].sort(() => Math.random() - .5)), t = l.pop(); if (!t) return false
    this.quipAt = now + gap; this.ui.say(uid, t); return true
  }
  /** 终战里一起歇着，说的那几句闲话（fight_final_rest），一句接一句 */
  chat() {
    const n = this.b.enemies[0].mem.streak || 0; if (n < 3 || [4, 7, 10].includes(n)) return
    const o = globalThis.game?.story?.scenes.get('fight_final_rest')?.ops.filter(o => o.t === 'say')[this.said.chat = (this.said.chat ?? -1) + 1]; if (!o) return
    const who = { 周逸: 'zhouyi', 小满: 'xiaoman' }[o.who], h = who && this.b.hero(who); h && !h.down ? this.ui.say(h.uid, o.text) : this.ui.note(`${o.who}：${o.text}`, 2600)
  }
  async go() {
    const { b, view: v, ui, sfx } = this; b.party.forEach((u, i) => { v.addHero(u, i, b.party.length); v.idle(u.uid, u) }); b.enemies.forEach((e, i) => v.addFoe(e, i, b.enemies.length)); ui.sync(); ui.E.classList.add('intro'); sfx(this.o.troop.boss ? 'boss_in' : 'encounter'); v.gaze(); await v.intro(); ui.E.classList.remove('intro')
    const e0 = b.enemies[0]; if (b.ambush === 'pre') { ui.title('先手', 'p', '它没看见你们'); sfx('buff'); await v.wait(.8) } else if (b.ambush === 'back') { ui.title('被逮住了', 'e', '它先动'); sfx('urge'); await v.wait(.8) }
    if (e0.def.lines?.start) { v.focus(e0.uid, .8, .5); ui.title(e0.name, 'e', this.o.again ? '它还在' : '头目'); await v.wait(.6); if (!this.o.again) { ui.say(e0.uid, e0.def.lines.start, 3000); await v.wait(1.7) } v.focus(null, 0, .35) }
    if (!this.o.again) for (const e of b.enemies.filter((e, i, l) => !S.flags['foe_' + e.id] && l.findIndex(x => x.id === e.id) === i).slice(0, 2)) { if (this.o.troop.tutorial === 1) break; v.focus(e.uid, .7, .3); v.gaze(e.uid); await ui.meet(e) } // 头一回见，认认它
    v.focus(null, 0, .3); v.gaze(); for (const e of b.enemies) S.flags['foe_' + e.id] = 1
    if (!this.o.troop.boss) this.bark(b.party[Math.random() * b.party.length | 0].uid, 'start', .55)
    while (!b.over) { const u = b.next(); await this.play(b.take()); if (!u || b.over) continue; if (u.side === 'p') await this.hero(u); else await this.foe(u) } await this.finale()
  }
  async hero(u) {
    const { b, view: v, ui } = this; v.focus(ui.auto ? null : u.uid, .16, .3); v.gaze(); v.step(u.uid)
    for (; ;) {
      this.teach(u); let a = await ui.command(u); const auto = !a; if (auto) { a = decide(b, u, 'auto'); await v.wait(.12) } if (b.cannot(u, a)) { ui.note(b.cannot(u, a)); if (!auto) continue; a = { kind: 'rest' } }
      const act = this.actInfo(u, a), A = actOf(act.fx), c = v.actors.get(u.uid).char, foe = act.targets.find(t => b.unit(t).side === 'e'); let grade = 1; v.gaze(foe || act.targets.find(t => t !== u.uid)); c.face(a.kind === 'rest' ? 'closed' : foe ? 'angry' : 'smile')
      if (a.kind === 'rest') this.bark(u.uid, 'rest', .35); else if (a.kind === 'skill' && act.attack) this.bark(u.uid, 'attack', .2)
      if (a.id === 'luxian' && !this.said.luxian) { this.said.luxian = 1; this.quipAt = performance.now() + 5000; (globalThis.game?.story?.scenes.get('fight_combo')?.ops || []).filter(o => o.t === 'say').forEach((o, i) => setTimeout(() => { const h = !b.over && b.hero(o.who === '周逸' ? 'zhouyi' : 'xiaoman'); if (h) ui.say(h.uid, o.text) }, i * 700)) }
      if (a.kind === 'combo') { this.sfx('combo'); COMBOS[a.id].who.forEach(id => { const h = b.hero(id); if (h !== u) { v.step(h.uid); v.anim(h.uid, 'cast'); v.actors.get(h.uid).char.face('angry') } }); await ui.cutin(act.name, COMBOS[a.id].who) } else if (a.kind !== 'rest') ui.title(act.name)
      await A.wind(v, u.uid, act.targets, act)
      if (act.attack && a.kind !== 'item') {
        const at = act.targets[(act.targets.length - 1) >> 1]; if (this.o.troop.tutorial === 1) this.once('ring', '黑圈缩到红圈上时点一下。点屏幕哪儿都行，不用点圈。')
        if (a.kind === 'combo') { const g = []; for (const id of COMBOS[a.id].who) g.push(await ui.ring(at, 'atk', g.length ? .46 : .66, this.o.win, { lb: b.hero(id).name })); const n = g.reduce((x, y) => x + y, 0) / g.length; grade = n === 2 ? 2 : n >= .6 ? 1 : 0 } // 合击：一人按一下
        else grade = await ui.ring(at, 'atk', .7, this.o.win); ui.coach(null)
      }
      if (this.o.troop.quiet && a.kind === 'rest') { v.focus(b.enemies[0].uid, .22, 1.2); v.gaze(b.enemies[0].uid); grade = await ui.ring(b.enemies[0].uid, 'def', 1.7, this.o.win * 2.2, { lb: '呼——', res: ['……', '嗯', '一起'] }) } // 终战：跟她喘同一口气
      b.playerAct(a, grade); const ev = b.take(); if (a.kind === 'burn') await ui.cutin('焚·' + JIAMA[a.id].name, null, act.canvas ? jiamaEl(a.id, 168, 240) : null); await A.hit(v, u.uid, act.targets, grade, act); await this.play(ev, { ...act, grade }); if (this.o.troop.quiet && a.kind === 'rest') this.chat(); await v.home(u.uid, .24); b.party.forEach(p => v.idle(p.uid, p)); ui.sync(); if ((a.kind === 'burn' || a.kind === 'item') && b.actor === u && !b.over) { v.step(u.uid); continue } return
    }
  }
  actInfo(u, a) { const b = this.b, s = a.kind === 'combo' ? COMBOS[a.id] : SKILLS[a.id]; let canvas = null; if (a.kind === 'burn') try { canvas = mods.art.jiamaArt(a.id) } catch { } return { fx: s?.fx || a.kind, name: s?.name || { item: ITEMS[a.id]?.name, burn: '焚甲马', flee: '走为上', rest: '歇' }[a.kind], targets: b.targets(u, a).map(t => t.uid), attack: b.isAttack(a), canvas, sip: /cha|mei/.test(a.id || '') } }
  async foe(e) {
    const { b, view: v, ui, sfx } = this, m = b.moveOf(e), aim = b.aim(e), hits = m.power && aim.uids.length, onUs = hits && !aim.guo && !b.shield, melee = hits && m.to !== 'all' && m.power > .5 && aim.uids.length === 1 && aim.uids[0] !== e.uid; let grade = 0
    v.gaze(e.uid); v.focus(e.uid, m.kind === 'heavy' ? .6 : .3); if (m.kind === 'heavy') aim.uids.forEach(x => !b.unit(x).collapsed && v.actors.get(x)?.char?.face('surprised')); if (m.kind !== 'cui' && !e.clone) ui.title(b.moveName(e), 'e'); if (m.say) ui.say(e.uid, m.say[(Math.random() * m.say.length) | 0]); await v.wait(m.kind === 'heavy' ? .5 : .28); v.pose(e.uid, 'attack')
    if (onUs) {
      if (this.o.troop.tutorial === 1 && this.said.ring) this.once('def', '它打过来，也能按。准了少疼一半。'); if (m.kind === 'heavy') this.gather(e); aim.uids.forEach(x => !b.unit(x).collapsed && v.anim(x, 'guard')); const awake = aim.uids.some(x => !b.unit(x).collapsed), p = awake ? ui.ring(aim.uids[aim.uids.length >> 1], 'def', m.kind === 'heavy' ? .85 : .72, this.o.win) : v.wait(.35).then(() => 0); if (melee) { await v.wait(.25); v.lunge(e.uid, aim.uids[0], .4, 1.3) } grade = await p; ui.coach(null)
    } else { if (melee) await v.lunge(e.uid, aim.uids[0], .35, 1.3); await v.wait(.15) }
    b.enemyAct(e, grade); const ev = b.take(); if (hits) sfx('hit_enemy'); else if (m.kind === 'charge') { sfx('tension'); this.gather(e, '#1c1a1a') } else if (['buff', 'heal'].includes(m.kind)) { sfx('buff'); v.aura(e.uid, '#c8402f') }
    if (m.cui && onUs !== false) { sfx('urge'); for (const x of aim.uids) v.flyer('mark', { from: v.point(e.uid, .9), to: v.point(x, .95), size: .62, sec: .34, arc: .8, o: { text: '催', col: '#a05a1c' } }) } if (m.kind === 'ding') await v.flyer('stop', { from: v.point(e.uid, .8), to: v.point(aim.uids[0], .7), size: .9, sec: .4, spin: 6.28, hold: .15 })
    if (hits && !melee) await this.volley(e, aim); await this.play(ev); if (!e.down) v.pose(e.uid, e.loose ? 'loose' : 'idle'); await v.home(e.uid, .26); b.party.forEach(p => v.idle(p.uid, p)); ui.sync(); await v.wait(.08)
  }
  /** 憋大招：墨线往身上收 */
  gather(e, col = '#c8402f') { const v = this.view, p = v.point(e.uid); this.sfx('tension'); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; v.fx.add({ kind: 'line', x: p.x + Math.cos(a) * 2.3, y: p.y + Math.sin(a) * 1.8, z: p.z + .3, vx: -Math.cos(a) * 4, vy: -Math.sin(a) * 3.1, face: true, size: .15, stretch: 5, life: .5, delay: Math.random() * .3, color: col }) } }
  /** 群攻：纸片雨 */
  async volley(e, aim) { const v = this.view, a = v.point(e.uid, .7), T = .22; for (const x of aim.uids) { const c = v.point(x); for (let i = 0; i < 5; i++) v.fx.add({ kind: 'scrap', x: a.x, y: a.y, z: a.z + .3, vx: (c.x - a.x) / T, vy: (c.y - a.y) / T + 1, vz: (c.z - a.z) / T, g: 9, size: .3, life: T, vr: 14, color: i % 2 ? '#f3ecdc' : '#c8402f', delay: i * .03 }) } await v.wait(T + .02) }

  /** 逐条播放 core 事件 */
  async play(l, act) {
    const { b, view: v, ui, sfx } = this
    for (let i = 0; i < l.length; i++) {
      const e = l[i], nx = l[i + 1], u = e.u && b.unit(e.u), foe = u?.side === 'e'; await this.o.onEvent?.(e)
      switch (e.t) {
        case 'dmg': {
          const big = e.heavy || (!foe && e.n > u.maxHp * .3); sfx(e.weak || big ? 'hit_heavy' : 'hit_light'); const crit = foe && act?.grade === 2 && !e.debt; v.hit(e.u, { heavy: big, weak: e.weak, el: e.el, dead: nx?.t === 'fall', crit }); if (!foe && big) ui.flash('#c8402f'); if (foe && act && e.el) v.elem(e.el, v.point(e.u), e.weak ? 10 : 5)
          ui.num(e.u, e.n, foe ? (e.weak ? 'weak' : e.res ? 'res' : 'dmg') : 'hurt', foe ? (e.open ? '破绽' : e.weak ? '克' : e.res) : null); ui.bump(e.u); ui.sync(); if (!foe && !u.down && nx?.t !== 'dmg') { const low = u.hp < u.maxHp * .3; if (low && !this.said['low' + e.u]) { if (this.bark(e.u, 'low')) this.said['low' + e.u] = 1 } else this.bark(e.u, 'hit', .14) } await v.wait(nx?.t !== 'dmg' ? .16 : nx.hit === e.hit && nx.u !== e.u ? .035 : .13); break
        }
        case 'heal': if (!e.quiet) { ui.num(e.u, '+' + e.n, 'heal'); if (nx?.t !== 'heal') sfx('heal', { vol: .6 }) } ui.sync(); await v.wait(e.quiet ? .02 : .06); break
        case 'level': ui.num(e.u, (e.n > 0 ? '+' : '−') + Math.abs(e.n), e.n > 0 ? 'heal' : 'dmg'); ui.sync(); break
        case 'bang': if (Math.abs(e.n) >= 5) ui.num(e.u, '绷' + (e.n > 0 ? '+' : '−') + Math.abs(e.n), e.n > 0 ? 'bang' : 'calm'); ui.sync(); break
        case 'xian': if (e.n > 0) sfx('leisure'); ui.sync(); break
        case 'knot': ui.sync(); v.fx.burst('knot', v.point(e.u, .4), e.n + 1, { color: '#c8402f', size: .22, speed: 2 }); break
        case 'break': sfx('loosen'); ui.flash(); v.focus(e.u, .7, .2); v.loosen(e.u); ui.word(e.u, '松动', 'red'); ui.sync(); await v.wait(.42); break
        case 'tight': v.tighten(e.u); ui.sync(); await v.wait(.2); break
        case 'collapse': sfx('overload'); v.focus(e.u, .6, .2); ui.word(e.u, '崩了', 'red'); this.quipAt = 0; this.bark(e.u, 'collapse'); v.lie(e.u, true, u); v.fx.burst('ink', v.point(e.u, .8), 14, { color: '#1c1a1a', size: .3 }); ui.sync(); await v.wait(.65); this.muffle(); this.tell('beng', '绷满就崩：躺两回合。下回七十就歇。'); break
        case 'wake': case 'revive': v.lie(e.u, false, u); sfx('heal'); ui.word(e.u, e.t === 'wake' ? '……起来了' : '醒了', 'good'); this.muffle(); ui.sync(); await v.wait(.4); break
        case 'skip': ui.word(e.u, { beng: '躺着', kun: 'zzz', ding: '定' }[e.why]); await v.wait(.38); break
        case 'ko': sfx('overload'); v.lie(e.u, true, { down: true }); ui.word(e.u, '倒下了', 'red'); ui.sync(); await v.wait(.6); break
        case 'stand': ui.word(e.u, '本主保佑', 'good'); await v.wait(.5); break
        case 'st': { const s = STATUS[e.k]; if (e.k === 'ran') ui.word(e.u, ['', '一浸', '二浸', '三浸'][e.v]); else if (s && !['shoudao', 'hu'].includes(e.k)) ui.word(e.u, s.name, s.bad && !foe ? 'red' : ''); if (s && nx?.t !== 'st') sfx(s.bad ? 'debuff' : 'buff', { vol: .5 }); ui.sync(); await v.wait(.08); break }
        case 'unst': case 'intent': ui.sync(); break
        case 'delay': if (Math.abs(e.k) >= .15) { ui.word(e.u, e.k < 0 ? '提前' : '往后稍稍'); ui.sync(); await v.wait(.08) } break
        case 'buff': ui.word(e.u, e.k === 'haste' ? '更快了' : '吹散了'); break
        case 'say': ui.say(e.u, e.text); await v.wait(Math.min(1.4, .5 + e.text.length * .035)); break
        case 'fall': if (e.li !== undefined && b.unit(e.u) && !b.unit(e.u).clone) this.lasts.push({ k: e.id + e.li, text: e.last, fresh: e.fresh }); sfx('paper_tear'); sfx('paper_ash'); ui.last(e.u, e.last, e.boss); ui.sync(); if (e.boss) { v.focus(e.u, .8, .5); await v.fall(e.u, true); await v.wait(1.2) } else { v.fall(e.u); await v.wait(nx?.t === 'over' ? .95 : .4) } break
        case 'escape': if (e.text) ui.word(e.u, e.text); v.leave(e.u, e.quiet); ui.sync(); await v.wait(e.quiet ? .1 : .5); break
        case 'spawn': { const n = b.enemies.filter(x => !x.down).length; v.addFoe(u, n - 1, n); sfx('page'); v.spawnIn(e.u); ui.sync(); await v.wait(.12); break }
        case 'seats': v.reseat(e.order); sfx('paper_fly'); await v.wait(.5); ui.sync(); break
        case 'phase': if (e.line) { // 换段：停一拍，全场看它
          const quiet = b.troop.quiet; sfx(quiet ? 'tension' : 'boss_in', { vol: quiet ? .3 : .8 }); v.focus(e.u, quiet ? .5 : .9, .35); v.gaze(e.u); v.faces(quiet ? 'sad' : 'surprised'); if (!quiet) { v.hitstop(160); ui.flash('#c8402f'); v.gust('#c8402f', 34, 1); v.eng.cam.shake?.(7, 320); ui.title(u.name, 'e', e.p >= (u.def.phases?.length || 2) ? '最后一段' : '第' + '一二三四'[e.p] + '段'); v.pose(e.u, 'attack'); await v.wait(v.tall ? 1.05 : .6) }
          if (v.tall) ui.banner.classList.remove('show'); ui.say(e.u, e.line, 3000); await v.wait(1.7); if (!u.loose) v.pose(e.u, 'idle'); v.focus(null, 0, .35); b.party.forEach(p => v.idle(p.uid, p)) } ui.sync(); break
        case 'word': ui.word(e.u, e.text); await v.wait(.18); break
        case 'streak': ui.word(e.u, '三个准！闲+1', 'good'); sfx('timing_perfect', { vol: .6 }); await v.wait(.12); break
        case 'moqi': ui.word(e.u, '有默契！闲+1', 'good'); sfx('crowd_laugh', { vol: .3 }); break
        case 'gauge': ui.sync(); if (e.n < 0) ui.num(e.u, '−' + Math.round(-e.n), 'calm'); break
        case 'field': v.calm(!!e.id); if (e.id) { ui.note('风停了。全队变慢，风属性减半。打松他就解。', 2600); await v.wait(.5) } break
        case 'steal': sfx('coin'); ui.word(e.u, e.item ? '摸到' + ITEMS[e.item].name : '钱 +' + e.money, 'good'); await v.wait(.2); break
        case 'encore': ui.word(e.u, e.ok ? '再来一遍！' : '没按它点的来', e.ok ? 'good' : 'red'); sfx(e.ok ? 'crowd_laugh' : 'urge'); await v.wait(.35); break
        case 'dodge': ui.word(e.u, e.why, 'good'); await v.wait(.2); break
        case 'block': sfx('umbrella'); v.flyer('umbrella', { from: v.point(e.u, .9), to: v.point(e.u, 1.15), size: 1.2, sec: .25, hold: .25 }); ui.word(e.u, '挡下了', 'good'); await v.wait(.35); break
        case 'riposte': ui.word(e.u, '收到。'); v.anim(e.u, 'attack'); v.slash(e.to, '#f3dc96'); sfx('badge'); await v.wait(.24); break
        case 'counter': v.pose(e.u, 'attack'); v.slash(e.to, '#1c1a1a'); await v.wait(.18); v.pose(e.u, 'idle'); break
        case 'shield': if (e.n) { sfx('stone_crack'); ui.note('石骡子坐到前面去了。', 1600) } break
        case 'shieldHit': sfx('stone_crack'); ui.note('石骡子没动。', 1100); await v.wait(.4); break
        case 'sip': sfx('sip'); ui.sync(); break
        case 'tea': sfx('tea_combo'); ui.title('三道茶', 'p', '一苦，二甜，三回味'); b.party.forEach(p => !p.down && v.aura(p.uid, '#e0a83a')); await v.wait(1); break
        case 'hint': ui.restHint = true; break
        case 'release': ui.sync(); v.focus(e.u, .6, 1.2); ui.last(e.u, e.text, true); await v.settle(e.u); await v.wait(1.2); break
        case 'fleeFail': ui.word(e.u, '没跑掉', 'red'); await v.wait(.4); break
      }
    }
  }
  async finale() {
    const { b, view: v, ui } = this, up = b.party.filter(p => !p.down); ui.sync(); v.focus(null, 0, .4); if (b.over === 'fled') { this.sfx('flee'); ui.title('走为上'); return v.wait(.7) } if (b.over !== 'win') return v.wait(.9); if (b.troop.quiet) { try { this.o.audio?.stop?.(1.6) } catch { } /* 不然外面复位层数时，满编会突然冲回来 */ up.forEach(p => v.anim(p.uid, 'rest')); return v.wait(1.6) }
    up.forEach(p => { v.lie(p.uid, false, p); v.anim(p.uid, 'victory'); v.actors.get(p.uid).char.face('smile') }); if (!b.troop.boss && up.length) { this.quipAt = 0; this.bark(up[Math.random() * up.length | 0].uid, 'win', .7) } await v.wait(1)
  }

  // ───── 教学：一次一句，只说这会儿用得上的 ─────
  /** 有人崩着，声音就闷着 */
  muffle() { try { this.o.audio?.setMuffle?.(this.b.party.some(p => p.collapsed) ? .45 : 0, .4) } catch { } }
  once(k, t) { if (!this.said[k] && !this.ui.auto) { this.said[k] = 1; this.ui.coach(t, k === 'ring' || k === 'def' ? 'mid low' : 'mid') } }
  teach(u) {
    const { b, ui } = this, T = this.o.troop.tutorial, e = b.foes(u)[0], k = b.moveOf(e)?.kind, F = S.flags; if (ui.auto) return
    const L = { // [时机, 一句话, 指着哪儿]。一回合最多一句
      1: [[true, '先「打」它一下。', '.bt-b.atk'], [k !== 'charge' && k !== 'heavy', '它头顶的签，写着下一招打谁、多疼。', '.bt-plate .q-int'], [k === 'charge', '它在憋大招！红绳结是「结」。用「招·对齐」把结打光，就憋不成。', '.bt-b.skill'], [k === 'heavy', '大招来了。盯住圈，按准能卸一半。', '.bt-plate .q-int'], [e.loose, '结没了，它「松动」了。这时候打最疼！', '.bt-b.atk'], [u.bang >= 40, '每次使劲都会「绷」。越绷越疼，满一百就崩。「歇」一口，全下去了。', '.bt-b.rest']],
      2: [[u.id === 'zhouyi', '名字边的小圆印，是它怕什么。它怕「月」，周逸正好是月。', '.bt-plate .q-nm .q-el'], [u.id === 'xiaoman' && b.acts > 0, '小满的「扎染」一浸一浸往上叠，越叠越疼。', '.bt-b.skill']],
      3: [[b.enemies.some(x => x.id === 'jidan' && !x.down), '急单头上有倒计时。归零就炸，先收拾它。', '.bt-plate .q-bdg'], [b.xian >= 1, '歇出来的「闲」，全队一起攒。攒够了放大的。', '.bt-xian']],
    }[T] || []
    let i = L.findIndex(([ok], i) => ok && !this.said['t' + i]); if (i >= 0) { this.said['t' + i] = 1; ui.later = () => ui.coach(L[i][1], '', L[i][2]); return }
    if (T === 1) return; const G = [ // 以后碰到了才说，一辈子一次
      ['tight', u.bang >= 70, '绷过七十了：再顶一下，多打掉一个结；现在歇，闲给两格。你定。', '.bt-card.cur .bang'],
      ['combo', b.combosOf(u).some(id => !b.cannot(u, { kind: 'combo', id })), '闲够了，可以「合」。几个人就按几下，全准再送一格闲。', '.bt-b.combo'],
      ['burn', b.cardsOf(u).length > 0 && b.troop.boss, '头目难缠就「焚」甲马。不占回合，每张一场一次。', '.bt-b.burn'],
      ['snack', !b.troop.boss && b.party[0].lv >= 3 && b.items().some(id => b.snack(u, id)), '小怪面前，每人能顺手「吃」一口，不占回合。苦、甜、回味凑齐三道茶，这场掉落翻倍。', '.bt-b.item'],
      ['tea', b.tea.length > 0, '苦的喝过了，再来口甜的、回味的，就是「三道茶」。这场喝不完，下场接着算。', '.bt-tea'],
    ], g = G.find(([k, ok]) => ok && !F['tip_' + k]); if (g) { F['tip_' + g[0]] = 1; ui.later = () => ui.coach(g[2], '', g[3]) }
  }
  tell(k, t) { if (S.flags['tip_' + k]) return; S.flags['tip_' + k] = 1; this.ui.note(t, 3000) }
}
