// 标题画面：背景由引擎渲染（game.titleScene），引擎不可用时用这里手绘的版画洱海
import { h, svg, rng, fmtDate } from './dom.js'
import { pushLayer, spatial } from './input.js'
import { waxSeal, ornamentEl } from './artkit.js'
import { latestSlot, peek, futureLetter, storage, S } from '../state.js'
import { describe } from './pages/system.js'

const gust = () => svg('<svg class="gust" viewBox="0 0 460 180"><path stroke-width="5" d="M4 70C90 30 150 108 236 74S330 6 372 40 340 104 318 78"/><path stroke-width="3" d="M30 112C120 84 190 140 280 110S420 84 452 96"/><path stroke-width="2.4" d="M60 40C130 20 190 52 250 36"/></svg>')

export function createTitle(root, ui) {
  /** 显示标题；resolve {act:'new'|'continue'|'load'|'loaded', slot} */
  return function title({ live = false, first = true } = {}) {
    return new Promise(resolve => {
      const back = live ? null : h('canvas.back'), stop = back ? paintBack(back) : () => {}
      const LH = innerHeight * (innerHeight > innerWidth ? .5 : innerHeight < 520 ? .84 : .78), art = ornamentEl('title_v', 0, LH, { light: true, seal: false, scale: 1.5 })
      const z = art ? h('div.z.art', art, gust()) : h('div.z', h('i', '等'), h('i', '风'), h('i', '停'), gust())
      const el = h('div.titl', back, h('div.veil'), h('div.logo', z, h('div.sdn', h('span.seal.ink2', '有信慢递'), h('span', '大理'))), h('div.ver', '风花雪月，慢慢送'))
      root.append(el); if (first) ui.hud.hide('title')
      let pop = null
      const done = r => { pop?.(); stop(); el.classList.add('bye'); setTimeout(() => el.remove(), 820); resolve(r) }

      const start = () => {                                      // 第一次点按：解锁音频，亮出菜单
        ui.unlockAudio(); ui.game?.audio.music('title', { fade: 2 }); el.querySelector('.tap')?.remove(); pop?.()
        const slot = latestSlot(), d = slot && peek(slot), b = (cls, t, fn, sub) => h('button.nav' + cls, { onclick: () => { ui.snd('stamp'); fn() } }, h('span', t, sub ? h('small', sub) : null))
        const sub = async page => { const r = await ui.menu.open(page, { only: [page] }); if (r?.act) done(r); ui.hud.hide('title') }
        const menu = h('div.tmenu', d ? b('.pri', '继续', () => done({ act: 'load', slot }), describe(d) + '　' + fmtDate(d.savedAt)) : null, b(d ? '' : '.pri', '开始', () => done({ act: 'new' })), h('div.two', b('', '读取', () => sub('saves')), b('', '设置', () => sub('settings'))), h('div.tcode', { onclick: () => { ui.snd('stamp'); sub('saves') } }, '换了设备？点这里贴存档码'))
        el.append(menu); futurePost(el)
        const nav = spatial(el); pop = pushLayer({ name: 'title', key: k => { nav.key(k) } })
        if (document.documentElement.classList.contains('kbd')) nav.focusFirst()
      }
      if (first && !ui.opts.autoplay) { el.append(h('div.tap', '轻点，拆封')); el.addEventListener('click', start, { once: true }); pop = pushLayer({ name: 'title', key: () => { el.click() } }) } else start()
    })
  }

  /** 给一年后的信：到日子了就亮出来 */
  function futurePost(el) {
    const f = futureLetter() || S.future; if (!f?.text) return
    const due = Date.now() >= f.openAt, days = Math.ceil((f.openAt - Date.now()) / 864e5)
    const p = h('div.post' + (due ? '.due' : ''), { role: 'button' }, h('div.ev', waxSeal(38, '信')), due ? '有你一封信' : `有一封信在路上，还要走 ${days} 天`)
    p.onclick = async () => { if (!due) return ui.toast(`${fmtDate(f.openAt)} 才能拆。快了，快了`); await ui.readFuture(f) }
    if (due) p.classList.add('nav'), p.setAttribute('tabindex', 0)
    el.append(p)
  }
}

/** 占位背景：套色版画的洱海清晨。返回停止函数 */
export function paintBack(cv) {
  const g = cv.getContext('2d'); let id = 0, W = 0, H = 0, base = null
  const ridge = (y, amp, seed, step) => { const r = rng(seed), p = []; let v = 0; for (let x = -20; x <= W + 20; x += step) { v = v * .55 + (r() - .5) * amp; p.push([x, y - Math.abs(v) - Math.sin(x / W * 5 + seed) * amp * .32]) } return p }
  function bake() {
    W = cv.width = innerWidth; H = cv.height = innerHeight; base = document.createElement('canvas'); base.width = W; base.height = H; const b = base.getContext('2d'), hz = H * .6
    const sky = b.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, '#54708e'); sky.addColorStop(.5, '#a9a9ae'); sky.addColorStop(.82, '#ecc39a'); sky.addColorStop(1, '#f6dcb2'); b.fillStyle = sky; b.fillRect(0, 0, W, hz)
    const cols = [['#8f9db0', .115], ['#6d8199', .085], ['#4b6480', .06], ['#334b62', .03]]
    cols.forEach(([c, y], i) => {
      const p = ridge(hz - H * y, H * (.2 - i * .035), 7 + i * 5, W / (26 + i * 10)); b.beginPath(); b.moveTo(-20, hz); p.forEach(q => b.lineTo(...q)); b.lineTo(W + 20, hz); b.fillStyle = c; b.fill()
      const r = rng(i + 40); b.strokeStyle = 'rgba(246,226,190,.3)'; b.lineWidth = 1.2; for (const [x, yy] of p) if (yy < hz - 14) for (let k = 0; k < 3; k++) { const dx = r() * 12; b.beginPath(); b.moveTo(x + dx, yy + 6 + k * 8); b.lineTo(x + dx + 8 + r() * 10, yy + 18 + k * 11); b.stroke() }
      const m = b.createLinearGradient(0, hz - H * .1, 0, hz); m.addColorStop(0, 'rgba(246,220,178,0)'); m.addColorStop(1, `rgba(246,220,178,${.5 - i * .1})`); b.fillStyle = m; b.fillRect(0, hz - H * .1, W, H * .1)
    })
    const lake = b.createLinearGradient(0, hz, 0, H); lake.addColorStop(0, '#f0cfa4'); lake.addColorStop(.18, '#a9b0b4'); lake.addColorStop(.6, '#4d6c86'); lake.addColorStop(1, '#22384e'); b.fillStyle = lake; b.fillRect(0, hz, W, H - hz)
    b.fillStyle = b.strokeStyle = '#1b2632'; const px = W * .56, py = H * .84; b.beginPath(); b.moveTo(px, py); b.lineTo(W, py + H * .05); b.lineTo(W, py + H * .08); b.lineTo(px, py + 9); b.fill(); b.lineWidth = 6; for (let i = 0; i < 9; i++) { const t = i / 8, x = px + 8 + (W - px) * t, y = py + H * .05 * t; b.beginPath(); b.moveTo(x, y - 14 - t * 10); b.lineTo(x, y + 40 + t * 50); b.stroke() }
  }
  const t0 = performance.now()
  const draw = now => {
    if (W !== innerWidth || H !== innerHeight) bake(); const t = (now - t0) / 1000, hz = H * .6; g.drawImage(base, 0, 0)
    const cx = W * .64 + Math.sin(t * .05) * 24, cy = H * .24; g.fillStyle = 'rgba(252,240,220,.9)'; for (const [x, y, r] of [[-70, 8, 24], [-36, -6, 34], [6, -14, 40], [48, -2, 32], [84, 9, 20], [10, 10, 34]]) { g.beginPath(); g.ellipse(cx + x, cy + y + Math.sin(t * .3 + x) * 2, r * 1.3, r * .72, 0, 0, 7); g.fill() }
    const r = rng(9); g.strokeStyle = 'rgba(252,234,204,.6)'; for (let i = 0; i < 90; i++) { const v = r() ** 1.6, y = hz + 3 + v * (H - hz), x = (r() * W + t * (4 + v * 16)) % W, w = (8 + r() * 46) * (.4 + v * 1.6), a = Math.sin(t * (.6 + r()) + i); if (a < 0) continue; g.globalAlpha = a * .75; g.lineWidth = 1 + v * 2.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.stroke() } g.globalAlpha = 1
    id = requestAnimationFrame(draw)
  }
  id = requestAnimationFrame(draw)
  return () => setTimeout(() => cancelAnimationFrame(id), 900)
}
