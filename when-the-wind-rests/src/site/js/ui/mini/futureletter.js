// 尾声：玩家写给一年后的自己。写 → 封蜡（按住）→ 盖戳。存进存档，也单独存一份给标题页。
import { h, wait, fmtDate, clamp } from '../dom.js'
import { waxSeal, postmark } from '../artkit.js'
import { S, putFuture, save, storage } from '../../state.js'

export default async function futureletter(game) {
  const ui = game.ui, now = new Date(), due = new Date(now); due.setFullYear(due.getFullYear() + 1)
  const ta = h('textarea.selectable', { maxlength: 600, placeholder: '写点什么都行。写今天吃了什么也行。', 'aria-label': '信的正文' }), who = h('input.selectable', { maxlength: 12, placeholder: '你的名字', 'aria-label': '落款' })
  const seal = h('button.btn.pri.nav', '封 上'), skip = h('button.btn.nav', '不写了')
  const lt = h('div.fulet.pp-line', h('h3', '一年后的我：'), ta, h('div.who', '写信的人', who), h('div.row', h('small', `${fmtDate(due.getTime())} 那天才能拆。信存在这台设备上，也装在你的存档码里。换设备的话，记得把存档码带走。`), h('div', { style: { display: 'flex', gap: '8px', flex: 'none' } }, skip, seal)))
  const el = h('div.mini.fut', lt); let keyFn = null
  const pop = ui.layer('mini', { repeat: true, key: k => keyFn?.(k), keyup: k => { if (k === 'ok') holding = false } }); ui.root.append(el)
  let holding = false
  const wrote = await new Promise(res => {
    seal.onclick = () => { if (!ta.value.trim()) { ta.focus(); ui.toast('信纸还是白的'); return } res(true) }; skip.onclick = () => res(false)
    if (ui.opts.autoplay) { ta.value = '今天吃了两个粑粑。'; who.value = '我'; res(true) }
  })
  document.activeElement?.blur?.()
  const end = r => { pop(); el.classList.add('bye'); setTimeout(() => el.remove(), 620); return r }
  if (!wrote) return end({ score: 0 })

  lt.classList.add('fold'); ui.snd('paper'); await wait(ui.opts.fast ? 0 : 520); lt.remove()
  const wax = h('i'), hint = h('div.hint', '按住，滴蜡')
  const ev = h('div.ev', h('div.ad', '一年后', h('br'), `${who.value.trim() || '我'}　收`), postmark({ mid: fmtDate(now.getTime()).slice(2), size: 100 }), h('div.pool', wax, waxSeal(124, '信'))); el.append(ev, hint)
  let p = 0, last = performance.now(), tk = 0
  el.addEventListener('pointerdown', () => { holding = true }); for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, () => { holding = false }); keyFn = k => { if (k === 'ok') holding = true }
  await new Promise(r => { const f = t => { const dt = Math.min(50, t - last); last = t; if (holding || ui.opts.autoplay) { p = clamp(p + dt / (ui.opts.fast ? 60 : 1700)); if (t - tk > 260) { tk = t; ui.snd('drip', { vol: .4 }) } } wax.style.setProperty('--p', 1 - (1 - p) ** 2); p < 1 ? requestAnimationFrame(f) : r() }; requestAnimationFrame(f) })
  keyFn = null
  const press = t => new Promise(r => { hint.textContent = t; const go = () => { el.removeEventListener('pointerdown', go); keyFn = null; r() }; if (ui.opts.autoplay) return setTimeout(go, ui.opts.fast ? 5 : 500); setTimeout(() => { el.addEventListener('pointerdown', go); keyFn = k => { if (k === 'ok') go() } }, 250) })
  await press('点一下，盖火漆'); ev.classList.add('sealed'); ui.snd('stamp'); navigator.vibrate?.(25)
  await wait(ui.opts.fast ? 0 : 500); await press('再点一下，盖邮戳'); ev.classList.add('marked'); ui.snd('stamp'); navigator.vibrate?.(25)
  putFuture({ text: ta.value.trim(), name: who.value.trim(), date: now.getTime(), openAt: due.getTime(), opened: false }); save('auto')
  await wait(ui.opts.fast ? 0 : 900)
  hint.replaceChildren(`寄出了。${fmtDate(due.getTime())}，标题那儿见。`, h('br'), h('small', storage.ok ? '去"存档"里抄一份存档码更稳妥。' : '这个窗口关掉就不记得了。请去"存档"抄走存档码，信在里头。'), h('br'), h('button.btn.nav', '好'))
  await new Promise(r => { hint.querySelector('button').onclick = r; keyFn = k => { if (k === 'ok') r() }; if (ui.opts.autoplay) setTimeout(r, ui.opts.fast ? 5 : 900) })
  return end({ score: 1 })
}
