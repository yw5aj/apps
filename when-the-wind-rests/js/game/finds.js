// 翻箱倒柜：把 data/finds.js 里的东西挂到刚载好的地图上。互动走现成的"同名场景"，存档走剧本演完那一次，跟别的捡东西一样。
import { S, setFlag, addItem } from '../state.js'
import { FINDS } from '../data/finds.js'

const key = f => 'find_' + f.id, byId = Object.fromEntries(FINDS.map(f => [f.id, f]))
const ok = f => !S.flags[key(f)] && (!f.ch || S.ch >= f.ch[0] && S.ch <= f.ch[1]) && (!f.when || !!f.when(S.flags))
let ready = false

function setup(game) {
  ready = true
  game.story.add(FINDS.map(f => `@scene ${key(f)}\n${f.text.trim()}\n!call find_take ${f.id}`).join('\n\n'), 'finds')
  game.registerCall('find_take', (g, id) => {                      // 记旗标、给东西、撤掉互动是一口气的，不会只成一半
    const f = byId[id]; if (!f || S.flags[key(f)]) return
    setFlag(key(f), 1); g.eng.interactables.find(i => i.id === key(f))?.remove()
    if (f.money) { S.money += f.money; g.ui.snd('coin'); g.ui.toast(`收下：${f.money} 块钱`) }
    if (f.item) { const n = f.n || 1; addItem(f.item, n); g.ui.snd('item'); g.ui.toast(`收下：${g.ui.itemInfo(f.item).name}${n > 1 ? ' ×' + n : ''}`) }
  })
}

/** 地图载好以后调一次（game/world.js 的 gotoMap） */
export function placeFinds(game) {
  if (!ready) setup(game)
  const { eng } = game, map = game.mapDef.id, list = FINDS.filter(f => f.map === map && !S.flags[key(f)]); if (!list.length || !eng.ctx?.onUpdate) return
  const its = list.map(f => eng.addInteract({ id: key(f), kind: 'thing', x: f.x, z: f.z, r: f.r, h: f.h, label: f.verb, verb: f.verb, name: f.name, turn: false, on: ok(f), find: f }))
  let t = 0, glint = 1.5
  eng.ctx.onUpdate(dt => {
    if ((t += dt) < .2) return; const step = t; t = 0
    const p = eng.player; if (!p?.enabled || game.story.running) return                         // 戏里谁开谁关由戏说了算
    const at = S.goalAt && eng.interactables.find(i => i.id === S.goalAt && i.on), q = at?.pos(), busy = q && Math.hypot(q.x - p.x, q.z - p.z) < at.r + .3   // 站在主线目标跟前就让开
    for (const it of its) it.on = !busy && ok(it.find)
    if ((glint -= step) > 0 || S.settings.reduceMotion) return
    const it = its.filter(i => i.on && Math.hypot(i.x - p.x, i.z - p.z) < 5).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]
    glint = it ? 3.2 : .6; if (it) eng.fx.burst('star', { x: it.x, y: eng.nav.heightAt(it.x, it.z) + (it.h || .7), z: it.z }, { n: 1, scale: .5, speed: .2 })   // 隔一会儿闪一小下
  })
}
