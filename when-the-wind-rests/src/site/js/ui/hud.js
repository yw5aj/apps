// 极简 HUD。show/hide 按"理由"计数：任何一个理由在隐藏，它就隐藏
import { h, kc } from './dom.js'
import { ico, headEl } from './artkit.js'
import { S } from '../state.js'

const ICON = { 说话: 'talk', 看看: 'look', 坐下: 'sit', 歇歇: 'sit', 打开: 'letter', 翻翻: 'book', 尝尝: 'food', 上车: 'door', 敲门: 'door', 下楼: 'door', 捡起来: 'take', 点上: 'jiama', 烧掉: 'jiama', 摸摸: 'pet', 拿起: 'take', 拿: 'take', 进去: 'door', 出去: 'door', 进门: 'door', 出门: 'door', 回去: 'door', 上楼: 'door' }

export function createHud(root, ui) {
  const reasons = new Set(['boot'])
  const goalT = h('div.tt'), goal = h('div.goal', { role: 'button', 'aria-label': '当前目标', onclick: () => { goal.classList.toggle('min'); ui.snd('page') } }, h('div.pinb', ico('pin')), goalT)
  const menu = h('button.menub', { 'aria-label': '打开邮包', onclick: () => ui.game?.openMenu?.() }, ico('bag'), kc('M'))
  const act = h('button.hudact', { onclick: () => ui.game?.interact?.() })
  const hp = h('div.hudhp'), el = h('div.hud.off', goal, menu, act, hp)
  const tag = h('div.tag', { style: { display: 'none' } }, h('div')), flag = h('div.gflag', { style: { display: 'none' } }, h('i'), h('b'))
  root.append(flag, tag, el)
  let near = null, shown = '', maze = false
  const sync = () => { const off = reasons.size > 0; el.classList.toggle('off', off); if (off) { tag.style.display = flag.style.display = 'none'; root.querySelector('.place')?.classList.add('bye') } }

  /** 目标小旗：在画面里就插在它头上，在画面外就贴着边指方向；走近了自己收起来 */
  function pin(project) {
    const e = ui.game?.eng, id = S.goalAt, off = () => { flag.style.display = 'none' }
    if (!id || !e?.player || reasons.size) return off()
    const it = e.interactables?.find(i => i.id === id && i.on) || e.npcs?.get?.(id) || e.triggerList?.find(t => t.id === id) || ui.game.mapDef?.points?.[id]; if (!it) return off()
    const q = it.pos && typeof it.pos === 'function' ? it.pos() : Array.isArray(it) ? { x: it[0], z: it[1] } : it, d = Math.hypot(q.x - e.player.x, q.z - e.player.z)
    if (d < 2.2) return off()
    const p = project({ x: q.x, y: it.char || it.npc ? 2 : (it.h ?? 1) + .5, z: q.z }), me = project({ x: e.player.x, y: 1, z: e.player.z }), W = innerWidth, H = innerHeight, m = 30, top = 84, bot = H - 40
    if (!p || !me) return off()
    // 画面外：镜头永远朝北，屏幕方向就是地面方向；从主角往目标画一条线，插在画面边上（身后的点投影会翻，不能直接用）
    const out = p.visible === false || p.x < m || p.x > W - m || p.y < top || p.y > bot || (q.z > e.player.z + 1 && p.y < me.y)
    let x = p.x, y = p.y, a = 0
    if (out) { const vx = q.x - e.player.x, vy = (q.z - e.player.z) * .8, k = Math.min(vx > 0 ? (W - m - me.x) / vx : vx < 0 ? (m - me.x) / vx : 1e9, vy > 0 ? (bot - me.y) / vy : vy < 0 ? (top + 40 - me.y) / vy : 1e9); x = me.x + vx * k; y = me.y + vy * k; a = Math.atan2(vy, vx) * 57.3 }
    flag.style.display = ''; flag.classList.toggle('out', out); flag.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; flag.lastChild.style.transform = `rotate(${a.toFixed(0)}deg)`
  }

  return {
    el,
    hide(why = 'x') { reasons.add(why); sync() },
    show(why = 'x') { reasons.delete(why); sync() },
    get visible() { return !reasons.size },
    /** 目标文字变了就弹一下 */
    refresh(pop) {
      goal.style.display = S.goal ? '' : 'none'
      if (S.goal !== shown) { goalT.textContent = shown = S.goal; if (pop) { goal.classList.remove('min', 'new'); void goal.offsetWidth; goal.classList.add('new') } }
    },
    /** 靠近的互动物：{label, name} | null */
    near(it) {
      near = it; act.classList.toggle('in', !!it)
      if (it) { const l = it.label || '看看'; act.replaceChildren(ico(ICON[l] || 'look'), h('span', l), h('small', 'E / 空格')) }
      tag.firstChild.textContent = it?.name || ''; if (!it?.name) tag.style.display = 'none'
    },
    /** 每帧：把名字签钉在对象头顶 */
    frame(project) {
      pin(project); if (!near?.name || reasons.size) return
      const p = project(near), me = ui.game?.eng?.player, k = me && !near.npc ? project({ x: me.x, y: 1.6, z: me.z }) : null
      if (p && k && Math.abs(k.x - p.x) < 62 && p.y > k.y - 14 && p.y < k.y + 70) p.y = k.y - 14                       // 名字签别盖住主角的脸
      if (!p || p.visible === false) { tag.style.display = 'none'; return }
      tag.style.display = ''; tag.style.transform = `translate(${p.x.toFixed(1)}px,${(p.y - 10).toFixed(1)}px)`
    },
    maze(on) { maze = on; this.party() },
    /** 迷宫里才显示心力 */
    party() {
      hp.style.display = maze ? '' : 'none'; if (!maze) return
      hp.replaceChildren(...S.party.map(m => { const max = ui.maxHp(m), v = m.hp ?? max; return h('div.p', headEl(m.id, 30, 30), h('div', h('div.b', h('i', { style: { width: v / max * 100 + '%' } })))) }))
    },
  }
}
