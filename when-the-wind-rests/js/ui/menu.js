// 菜单外壳：一只打开的邮包，八张签。每页在 pages/ 里，签名 (ctx) => {name, icon, color, cls, render(main)}
import { h, kc } from './dom.js'
import { pushLayer, spatial } from './input.js'
import { ico } from './artkit.js'
import { S } from '../state.js'
import { lettersPage, codexPage } from './pages/collect.js'
import { jiamaPage, foodPage, peoplePage } from './pages/bag.js'
import { mapPage } from './pages/map.js'
import { settingsPage, savesPage } from './pages/system.js'

export function createMenu(root, ui) {
  const PAGES = [
    { id: 'letters', name: '信件', icon: 'letter', c: '#c8402f', render: lettersPage },
    { id: 'jiama', name: '甲马', icon: 'jiama', c: '#8a5a1c', render: jiamaPage },
    { id: 'food', name: '吃喝', icon: 'food', c: '#5d7a52', render: foodPage },
    { id: 'people', name: '人物', icon: 'people', c: '#1f3a5f', render: peoplePage },
    { id: 'codex', name: '图鉴', icon: 'book', c: '#7a3f5c', render: codexPage },
    { id: 'map', name: '地图', icon: 'map', c: '#2f6b6b', render: mapPage },
    { id: 'settings', name: '设置', icon: 'gear', c: '#4b4032', render: settingsPage },
    { id: 'saves', name: '存档', icon: 'save', c: '#2c5a44', render: savesPage },
  ]
  let last = 'letters', box = null
  /** 打开菜单；resolve 返回 {act:'travel'|'load'|'title', ...} 或 undefined */
  function open(id = last, { only } = {}) {
    if (box) return Promise.resolve()
    return new Promise(resolve => {
      ui.hud.hide('menu'); ui.snd('open')
      const list = only ? PAGES.filter(p => only.includes(p.id)) : PAGES
      const tabs = h('div.tabs', { role: 'tablist' }), page = h('div.page.sheet')
      const el = box = h('div.menu', h('div.dim', { onclick: () => close() }), h('div.bagf', h('div.flapb', '有信慢递'), tabs), page)
      const close = r => { if (box !== el) return; box = null; while (pops.length) pops.pop()(); pop(); el.classList.add('bye'); setTimeout(() => el.remove(), 170); ui.hud.show('menu'); ui.hud.refresh(); ui.hud.party(); ui.snd('page'); resolve(r) }
      const pops = []
      let cur = null
      const ctx = {
        ui, close, S,
        /** 页内弹出一张小纸；content 是 DOM，返回关闭函数 */
        pop(content) {
          const p = h('div.pop', h('div.bx.sheet', content)); page.append(p)
          const nav = spatial(p); const un = pushLayer({ name: 'pop', key(k) { if (k === 'back') shut(); else nav.key(k) } })
          const shut = () => { const i = pops.indexOf(shut); if (i >= 0) pops.splice(i, 1); un(); p.remove() }
          pops.push(shut); p.addEventListener('click', e => { if (e.target === p) shut() }); ui.snd('page')
          if (document.documentElement.classList.contains('kbd')) nav.focusFirst()
          return shut
        },
        refresh() { show(cur.id, true) },
      }
      function show(pid, quiet) {
        cur = list.find(p => p.id === pid) || list[0]; last = cur.id
        for (const b of tabs.children) b.classList.toggle('sel', b.dataset.id === cur.id)
        const main = h('main'), old = page.querySelector('main')?.scrollTop || 0
        page.className = 'page sheet pg-' + cur.id; page.style.setProperty('--c', cur.c)
        page.replaceChildren(h('header', h('h2', ico(cur.icon), cur.name), h('div.sp'), cur.id === 'food' || cur.id === 'jiama' ? h('div.mny', ico('coin'), S.money + ' 元') : null, h('button.x.nav', { 'aria-label': '合上邮包', onclick: () => close() }, ico('close'))), main)
        cur.render(main, ctx)
        if (quiet) main.scrollTop = old; else { page.style.animation = 'none'; void page.offsetWidth; page.style.animation = ''; ui.snd('page') }
      }
      for (const p of list) tabs.append(h('button.nav', { role: 'tab', 'data-id': p.id, style: { '--c': p.c }, onclick: () => show(p.id) }, ico(p.icon), h('span', p.name), kc(list.indexOf(p) + 1)))
      root.append(el)
      const nav = spatial(el)
      const step = d => { const i = list.indexOf(cur); show(list[(i + d + list.length) % list.length].id); tabs.querySelector('.sel').focus() }
      const pop = pushLayer({ name: 'menu', repeat: true, key(k, e) { if (k === 'back' || k === 'menu') close(); else if (+k >= 1 && +k <= list.length) { show(list[k - 1].id); tabs.querySelector('.sel').focus() } else if (k === 'prev') step(-1); else if (k === 'next') step(1); else if (k === 'tab') step(e.shiftKey ? -1 : 1); else if (!nav.key(k) && (k === 'down' || k === 'up')) page.querySelector('main').scrollBy({ top: k === 'down' ? 90 : -90 }) } })
      show(id, true)
      if (document.documentElement.classList.contains('kbd')) tabs.querySelector('.sel')?.focus()
    })
  }
  return { open, get isOpen() { return !!box } }
}
