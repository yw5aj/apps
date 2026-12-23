// 快进状态：长按屏幕 / 按住空格、Ctrl / 点了快进钮。对话框、!wait、!move、!anim、卡片都来问这里。
const HOLD_MS = 420
let downAt = 0, keyDown = false
export const ff = {
  sticky: false,
  /** 现在是不是在快进 */
  get on() { return ff.sticky || keyDown || (downAt > 0 && performance.now() - downAt > HOLD_MS) },
  /** 指针此刻按着多久（毫秒） */
  get held() { return downAt ? performance.now() - downAt : 0 },
  key(v) { keyDown = v },
  release() { downAt = 0; keyDown = false },
  reset() { ff.sticky = false; keyDown = false },
}
// 只认按在"剧情面"上的手指：对话空白处、信纸、过场空白。按钮、滚动区不算
const OK = '.catch, .stcatch, .note .pp'
addEventListener('pointerdown', e => { downAt = e.target.closest?.(OK) ? performance.now() : 0 }, true)
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { setTimeout(() => { downAt = 0 }) }, true)
addEventListener('keyup', () => { keyDown = false }, true)   // 松手就停：松手时顶上可能已经换成选项、卡片、小游戏，那些层收不到这一下
addEventListener('blur', e => { if (e.target === window) ff.release() })

/** 可跳过的等待：到点 / 点一下（tap）/ 快进 → resolve。返回 true 表示被跳过 */
const taps = new Set()
export const tapSkip = () => { for (const f of [...taps]) f() }
export function hold(ms, { tap = true, until } = {}) {
  return new Promise(res => {
    const born = performance.now(); let done = false
    const end = v => { if (done) return; done = true; clearInterval(iv); clearTimeout(to); taps.delete(onTap); res(v) }
    const onTap = () => { if (tap && performance.now() - born > 60) end(true) }
    const iv = setInterval(() => { if (ff.on) end(true) }, 40), to = setTimeout(() => end(false), ms)
    taps.add(onTap); until?.then(() => end(false)); if (ff.on) end(true)
  })
}
