// UI 总成。createUI(rootEl, opts) -> ui；所有别的模块只通过这个对象碰界面。
import './input.js'                                              // 必须最先注册键盘
import { h, wait } from './dom.js'
import { pushLayer, spatial } from './input.js'
import { installTextures } from './textures.js'
import { createDialog, createChoice } from './dialog.js'
import { createCards, EXTRA, nameOf } from './cards.js'
import { createHud } from './hud.js'
import { createMenu } from './menu.js'
import { createTitle } from './title.js'
import { codex } from './codex.js'
import { stampEl } from './stamps.js'
import { S, onState, putFuture, storage } from '../state.js'

export function createUI(root, opts = {}) {
  installTextures()
  // 战斗数据表（别的 agent 的 js/data/*），main.js 载入后填进来；缺了也不崩
  const data = { items: {}, jiama: {}, materials: {}, skills: {}, el: {}, heroes: {}, taste: { ku: '苦', tian: '甜', wei: '回味' }, difficulty: { easy: { name: '轻松' }, standard: { name: '标准' }, hard: { name: '硬核' } }, statsAt: null, expNeed: null }
  const ui = { root, opts, data, codex, stampEl, spatial, nameOf, game: null }

  // ---------- 声音：界面内部名 -> 音效 id（audio 模块有同名就直接用） ----------
  const ALIAS = {}
  ui.sfxAlias = ALIAS
  ui.snd = (id, o) => { try { ui.game?.audio?.sfx?.(ALIAS[id] || id, o) } catch {} }
  ui.unlockAudio = () => { try { ui.game?.audio?.unlock?.() } catch (e) { console.warn(e) } }

  ui.hud = createHud(root, ui)
  ui.dialog = createDialog(root, ui)
  ui.choice = createChoice(root, ui)
  Object.assign(ui, createCards(root, ui))
  ui.menu = createMenu(root, ui)
  ui.title = createTitle(root, ui)

  // ---------- 黑场 ----------
  const fader = h('div.fade'); root.append(fader)
  let still = null
  const thaw = s => { const e = still; if (!e) return; still = null; if (s > .02) { e.style.transition = `opacity ${s}s linear`; e.style.opacity = 0; setTimeout(() => e.remove(), s * 1000 + 60) } else e.remove() }
  /** 直接切：把这一帧定住（极慢地推近），后头换地图、摆人，!fade in 时叠化过去。不黑场 */
  ui.cut = () => {
    const e = ui.game?.eng, c = e?.renderer?.domElement; if (opts.fast || !c || ui.isBlack()) return
    try { e.render() } catch { return } const k = Math.min(1, 1100 / Math.max(c.width, c.height)), v = document.createElement('canvas'); v.width = c.width * k | 0; v.height = c.height * k | 0; v.getContext('2d').drawImage(c, 0, 0, v.width, v.height); v.className = 'cutstill'; root.insertBefore(v, fader); still = v; void v.offsetWidth; v.style.transform = 'scale(1.035)'
  }
  ui.fade = (dir, s = .6) => {
    if (opts.fast) s = 0
    if (still) { if (dir === 'in') { thaw(s); fader.style.transition = 'none'; fader.style.opacity = 0; return wait(s * 1000) } setTimeout(() => thaw(0), s * 1000) }
    fader.style.transition = `opacity ${s}s linear`; void fader.offsetWidth; fader.style.opacity = dir === 'out' ? 1 : 0
    return wait(s * 1000)
  }
  ui.isBlack = () => !!still || fader.style.opacity === '1'
  ui.isStill = () => !!still

  // ---------- 飘条 ----------
  const toasts = h('div.toasts'); root.append(toasts)
  ui.toast = (text, ms = 2400) => {
    if ([...toasts.children].some(t => t.textContent === text)) return
    const t = h('div.lift', h('div.toast', text)); toasts.append(t); while (toasts.children.length > 3) toasts.firstChild.remove()
    setTimeout(() => { t.firstChild.classList.add('bye'); setTimeout(() => t.remove(), 320) }, ms + text.length * 70)
  }

  // ---------- 头顶情绪泡：getPos()->{x,y,visible} 每帧更新 ----------
  const GLYPH = { 汗: '<svg viewBox="0 0 40 40" width="25"><path d="M20 5c8 11 11 16 11 21a11 11 0 0 1-22 0c0-5 3-10 11-21Z" fill="#4c86a8" stroke="#1c1a1a" stroke-width="3"/></svg>', 心: '<svg viewBox="0 0 40 40" width="26"><path d="M20 35C8 26 4 20 5 13 6 5 16 4 20 12c4-8 14-7 15 1 1 7-3 13-15 22Z" fill="#c8402f"/></svg>', 怒: '<svg viewBox="0 0 40 40" width="28"><path d="M14 4v10H4M26 4v10h10M14 36V26H4M26 36V26h10" fill="none" stroke="#c8402f" stroke-width="5"/></svg>', zzz: '<b style="font-size:17px">zZ</b>' }
  const live = new Set()
  ui.emote = (kind, getPos, ms = 1500) => {
    const c = { '！': '!', '？': '?', '...': '…' }[kind] || kind
    const e = h('div.emote', h('div', { html: GLYPH[c] || '' }, GLYPH[c] ? null : c)); if ('!怒'.includes(c)) e.style.color = '#c8402f'
    root.append(e); const rec = { e, getPos }; live.add(rec); track(rec); ui.snd('emote', { vol: .4 })
    return wait(opts.fast ? 0 : 650).then(() => { setTimeout(() => { e.classList.add('bye'); setTimeout(() => { e.remove(); live.delete(rec) }, 260) }, opts.fast ? 0 : ms - 650) })
  }
  const track = r => { const p = r.getPos(); r.e.style.display = p && p.visible !== false ? '' : 'none'; if (p) r.e.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)` }
  /** 引擎每帧调一次 */
  ui.frame = project => { for (const r of live) track(r); ui.hud.frame(project) }

  // ---------- 自动存档提示 ----------
  let warned = false
  ui.savedMark = (ok = true) => { root.querySelector('.savedot')?.remove(); const e = h('div.savedot', ok ? '自动存好了' : '没存进手机'); root.append(e); setTimeout(() => e.remove(), 1500)
    if (!ok && !warned) { warned = true; ui.toast('手机存不下了，关掉就没了。去邮包的"存档"里抄一份存档码', 6500) }
    if (S.ch >= 1 && storage.ok && !storage.get('codehint')) { storage.set('codehint', '1'); setTimeout(() => ui.toast('进度存在这个浏览器里。想换设备，去邮包的"存档"里抄存档码', 6500), 1600) }   // 只说一次
  }

  // ---------- 给小游戏用：压一层键盘 ----------
  ui.layer = (name, l) => { ui.hud.hide('mini'); const pop = pushLayer({ name, ...l }); return () => { pop(); ui.hud.show('mini') } }

  /** 编剧的句子池（barks.js 里的 load/tips/menu_ticket/bark_*），返回字符串数组 */
  ui.pool = id => (ui.game?.story?.scenes.get(id)?.ops || []).map(o => o.text).filter(Boolean)

  // ---------- 队伍数值（战斗数据没到位时给个大概） ----------
  ui.itemInfo = id => (id.startsWith('stamp_') ? codex.stamp(id) : 0) || data.items[id] || EXTRA[id] || data.materials[id] || { name: id, desc: '' }
  ui.statsOf = m => data.statsAt?.(m.id, m.lv) || { hp: 100 + m.lv * 14, atk: 20 + m.lv * 3, def: 10 + m.lv * 2, spd: 100 }
  ui.maxHp = m => ui.statsOf(m).hp
  ui.expNeed = lv => data.expNeed?.(lv) || 30 + lv * 20
  ui.skillsOf = m => Object.entries(data.skills).filter(([id, k]) => k.who === m.id && (m.skills?.includes(id) || (k.lv || 99) <= m.lv)).map(([id, k]) => ({ id, ...k }))
  /** 平时吃东西：借道具自己的 use()，给它一个只认回血的假战场 */
  ui.useItem = (id, ts) => {
    let did = false; const nop = () => {}
    const b = new Proxy({ rng: () => .99, heal(t, p) { const max = ui.maxHp(t), v = t.hp ?? max, n = Math.min(max, Math.round(v + max * p)); if (n > v) did = true; t.hp = n >= max ? null : n }, revive(t, p) { b.heal(t, p) } }, { get: (o, k) => o[k] || nop })
    try { data.items[id].use(b, ts[0], ts, S.party.some(m => S.jiama.equipped[m.id]?.includes('zaojun')) ? 1 + data.jiama.zaojun.passive.itemPow : 1) } catch (e) { console.warn(e) }
    return did
  }

  // ---------- 一年后的信 ----------
  ui.readFuture = async f => {
    const { LETTERS } = await import('../story/letters.js')
    LETTERS._future = { from: f.name || '一年前的你', to: f.name || '你', addr: '一年后', date: new Date(f.date).toLocaleDateString('zh-CN'), paper: 'line', env: { returns: 0 }, body: f.text, sign: f.name || '' }
    await ui.letter('_future', {}); delete S.letters._future; putFuture({ ...f, opened: true })
  }

  const apply = () => { document.documentElement.classList.toggle('still', !!S.settings.reduceMotion) }
  apply(); onState(apply)
  return ui
}
