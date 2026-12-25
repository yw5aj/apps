// 键盘/层管理。UI 打开任何一层时，按键先给最上层，并且不再漏给引擎。
// 必须在引擎创建之前 import（capture 阶段先注册先触发）。
const MAP = {
  Enter: 'ok', ' ': 'ok', e: 'ok', E: 'ok', z: 'ok', Z: 'ok', Escape: 'back', x: 'back', X: 'back', Backspace: 'back',
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right',
  Control: 'skip', Tab: 'tab', m: 'menu', M: 'menu', q: 'prev', Q: 'prev', r: 'next', R: 'next', h: 'log', H: 'log',
}
/** 中文输入法开着时 e.key 会变成 Process，改看物理键位 */
const keyOf = e => { let k = e.key; if (k === 'Process' || k === 'Unidentified' || e.keyCode === 229) { const m = /^(?:Key|Digit|Numpad)(\w)$/.exec(e.code); k = m ? m[1].toLowerCase() : e.code === 'Space' ? ' ' : e.code } return MAP[k] || k }
const stack = []
export const layers = stack
let globalKey = null
/** 没有任何层时的按键（打开菜单等）；返回 true 表示已处理 */
export const onGlobalKey = fn => { globalKey = fn }

/** 压入一层：{name, key(k,e)->bool, keyup(k,e)}；返回弹出函数 */
export function pushLayer(l) {
  stack.push(l); document.documentElement.dataset.layer = l.name || ''
  return () => { const i = stack.indexOf(l); if (i >= 0) stack.splice(i, 1); document.documentElement.dataset.layer = stack[stack.length - 1]?.name || '' }
}
const typing = e => /^(TEXTAREA|INPUT)$/.test(e.target?.tagName) && e.target.type !== 'range'
window.addEventListener('keydown', e => {
  document.documentElement.classList.add('kbd')
  const top = stack[stack.length - 1], k = keyOf(e)
  if (!top) { if (globalKey?.(k, e)) { e.preventDefault(); e.stopImmediatePropagation() } return }
  if (top.passive) return
  if (typing(e)) { const t = e.target, out = t.selectionStart === t.selectionEnd && (e.key === 'ArrowUp' && !t.selectionStart ? 'up' : e.key === 'ArrowDown' && t.selectionStart === t.value.length ? 'down' : ''); if (e.key === 'Escape') top.key?.('back', e); else if (out && !e.isComposing && top.key?.(out, e)) e.preventDefault(); e.stopImmediatePropagation(); return }
  e.stopImmediatePropagation()
  if (e.ctrlKey && e.key !== 'Control' || e.metaKey) return
  if (e.repeat && (k === 'ok' || k === 'back') && !top.repeat) { e.preventDefault(); return }
  if (top.key?.(k, e) !== false || k === 'ok' || k === 'tab') e.preventDefault()
}, true)
window.addEventListener('keyup', e => {
  const top = stack[stack.length - 1]
  if (top && !top.passive) top.keyup?.(keyOf(e), e)
}, true)
window.addEventListener('pointerdown', () => document.documentElement.classList.remove('kbd'), true)

/** 空间焦点：在 root 里的 .nav 元素间按方向找最近的。root 可以是函数（内容会换的页面） */
export function spatial(root) {
  const get = () => typeof root === 'function' ? root() : root
  const list = () => [...get().querySelectorAll('.nav')].filter(e => !e.disabled && (e.offsetParent || e.ownerSVGElement && e.getClientRects().length))   // 地图上的地名是 svg，没有 offsetParent
  const cur = () => { const a = document.activeElement; return get().contains(a) && a.classList.contains('nav') ? a : null }
  const focus = e => { if (!e) return; e.focus({ preventScroll: true }); e.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }) }
  return {
    focusFirst(sel) { const l = list(); focus((sel && l.find(e => e.matches(sel))) || l[0]) },
    key(k) {
      const c = cur()
      if (k === 'ok') { if (c) c.click ? c.click() : c.dispatchEvent(new MouseEvent('click', { bubbles: true })); else this.focusFirst(); return true }
      const d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[k]
      if (!d) return false
      if (!c) { this.focusFirst(); return true }
      if (c.type === 'range' && d[0]) { const st = +c.step || 1; c.value = +c.value + d[0] * st; c.dispatchEvent(new Event('input', { bubbles: true })); return true }
      const a = c.getBoundingClientRect(), ax = a.x + a.width / 2, ay = a.y + a.height / 2
      let best = null, bs = 1e9
      for (const e of list()) {
        if (e === c) continue
        const b = e.getBoundingClientRect(), dx = b.x + b.width / 2 - ax, dy = b.y + b.height / 2 - ay
        const along = dx * d[0] + dy * d[1], cross = Math.abs(dx * d[1]) + Math.abs(dy * d[0])
        const gap = d[0] ? (d[0] > 0 ? b.left - a.right : a.left - b.right) : (d[1] > 0 ? b.top - a.bottom : a.top - b.bottom)
        if (along <= 2 || gap < -8) continue
        const s = along + cross * 2.2
        if (s < bs) { bs = s; best = e }
      }
      if (best) focus(best)
      return !!best
    },
  }
}
