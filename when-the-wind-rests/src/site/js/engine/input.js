// 输入：键盘 / 鼠标点地 / 触屏（拖动=虚拟摇杆，轻点=走过去）
import { Emitter } from './emitter.js'

const RS = 42                       // 摇杆半径（CSS 像素）
/** 街都是正南正北的，拇指推出来常偏个几度：离正方向 8 度以内往正里收，到 20 度就完全照手指来 */
const square = a => { const Q = Math.PI / 2, n = Math.round(a / Q) * Q, d = a - n, s = Math.abs(d) * 180 / Math.PI; return s >= 20 ? a : n + Math.sign(d) * (s < 8 ? s * .3 : 2.4 + (s - 8) * 17.6 / 12) * Math.PI / 180 }

export class Input extends Emitter {
  constructor(eng) {
    super(); this.eng = eng; this.enabled = true; this.keys = new Set(); this.stick = { x: 0, y: 0, on: false }
    this.canvas = eng.canvas; this.pt = new Map(); this._off = []
    const on = (t, e, f, o) => { t.addEventListener(e, f, o); this._off.push(() => t.removeEventListener(e, f, o)) }
    const typing = e => { const n = e.target; return n && (n.tagName === 'INPUT' || n.tagName === 'TEXTAREA' || n.isContentEditable) }
    on(window, 'keydown', e => {
      if (typing(e) || e.ctrlKey || e.metaKey) return
      const k = e.code; if (/^(Arrow|Space$)/.test(k)) e.preventDefault()
      if (e.repeat) return
      this.keys.add(k)
      if (k === 'KeyE' || k === 'Space' || k === 'Enter' || k === 'NumpadEnter') this.emit('interact')
      else if (k === 'Escape' || k === 'KeyX' || k === 'Backspace') this.emit('cancel')
      else if (k === 'KeyM' || k === 'Tab') { e.preventDefault(); this.emit('menu') }
      this.emit('key', k)
    })
    on(window, 'keyup', e => this.keys.delete(e.code))
    on(window, 'blur', () => { this.keys.clear(); this._endStick(); this.pt.clear(); this.hold = null })
    const c = this.canvas; c.style.touchAction = 'none'
    on(c, 'contextmenu', e => e.preventDefault())
    on(c, 'pointerdown', e => this._down(e)); on(window, 'pointermove', e => this._move(e)); on(window, 'pointerup', e => this._up(e)); on(window, 'pointercancel', e => this._up(e, true))
  }
  /** 移动意图：屏幕右=x，屏幕下=z，长度 0..1 */
  axis() {
    if (!this.enabled) return { x: 0, z: 0, run: false }
    const k = this.keys, h = c => k.has(c) ? 1 : 0
    let x = h('KeyD') + h('ArrowRight') - h('KeyA') - h('ArrowLeft'), z = h('KeyS') + h('ArrowDown') - h('KeyW') - h('ArrowUp')
    x = Math.sign(x); z = Math.sign(z); let run = (k.has('ShiftLeft') || k.has('ShiftRight')) === (this.eng.map?.id === 'maze_fog')   // 默认就跑，按住 Shift 慢慢走；雾里怕吵着东西，反过来
    const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l }
    if (this.stick.on) { x = this.stick.x; z = this.stick.y; const l = Math.hypot(x, z); run = this._runOn = l > (this._runOn ? .45 : .6) }   // 推过六成就跑；退到四成半以下才收成走，不在边上来回跳
    return { x, z, run }
  }
  _xy(e) { const r = this.canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
  _down(e) {
    if (e.button > 0) return
    const [x, y] = this._xy(e); this.pt.set(e.pointerId, { x, y, x0: x, y0: y, t: performance.now(), touch: e.pointerType !== 'mouse', drag: false })
    if (e.pointerType === 'mouse') { this._tap(x, y); this.hold = { x, y, t: 0 } }
  }
  _move(e) {
    const p = this.pt.get(e.pointerId); if (!p) return
    [p.x, p.y] = this._xy(e)
    if (!p.touch) { if (this.hold) { this.hold.x = p.x; this.hold.y = p.y } return }
    const dx = p.x - p.x0, dy = p.y - p.y0, d = Math.hypot(dx, dy)
    if (!p.drag && d > 8 && !this.stick.on && this.enabled) { p.drag = true; this.stick.on = true; this._runOn = false; this.stick.id = e.pointerId; this._showStick(p.x0, p.y0); this.emit('stick', true) }
    if (p.drag) {
      const k = Math.min(1, d / RS), m = k < 0.1 ? 0 : k, a = square(Math.atan2(dy, dx))
      this.stick.x = Math.cos(a) * m; this.stick.y = Math.sin(a) * m
      if (d > RS) { p.x0 = p.x - dx / d * RS; p.y0 = p.y - dy / d * RS; this._showStick(p.x0, p.y0) } // 圆心紧跟着手指：往回一带就反向，不用先退一大截
      this.nub.style.transform = `translate(${dx / (d || 1) * k * 34}px,${dy / (d || 1) * k * 34}px)`
    }
  }
  _up(e, cancel) {
    const p = this.pt.get(e.pointerId); if (!p) return; this.pt.delete(e.pointerId)
    if (!p.touch) { this.hold = null; return }
    if (p.drag) this._endStick(); else if (!cancel && performance.now() - p.t < 500) this._tap(p.x, p.y)
  }
  _tap(x, y) { this.emit('tap', { x, y }); if (this.enabled) this.eng._tapWorld(x, y) }
  /** 鼠标按住 = 持续朝指针走 */
  update(dt) {
    const h = this.hold; if (!h || !this.enabled) return
    h.t += dt; if (h.t > 0.35) { h.t = 0.23; this.eng._tapWorld(h.x, h.y, true) }
  }
  _showStick(x, y) {
    if (!this.pad) {
      const d = this.pad = document.createElement('div'), n = this.nub = document.createElement('div')
      // 墨圈 + 朱印
      d.style.cssText = 'position:absolute;width:112px;height:112px;margin:-56px 0 0 -56px;border-radius:50%;pointer-events:none;z-index:5;opacity:0;transition:opacity .15s;background:radial-gradient(circle,rgba(243,236,220,.05) 40%,rgba(243,236,220,.2) 66%,rgba(28,26,26,.34) 69%,rgba(28,26,26,.06) 72%,transparent 73%)'
      n.style.cssText = 'position:absolute;left:36px;top:36px;width:40px;height:40px;border-radius:46% 54% 50% 50%;background:radial-gradient(circle at 40% 35%,#d9604d,#b03527 70%);box-shadow:0 0 0 3px rgba(243,236,220,.75),0 2px 6px rgba(0,0,0,.3)'
      d.appendChild(n); (this.canvas.parentElement || document.body).appendChild(d)
    }
    this.pad.style.left = this.canvas.offsetLeft + x + 'px'; this.pad.style.top = this.canvas.offsetTop + y + 'px'; this.pad.style.opacity = 1
  }
  _endStick() { if (this.stick.on) this.emit('stick', false); this.stick.on = false; this.stick.x = this.stick.y = 0; if (this.pad) this.pad.style.opacity = 0 }
  dispose() { this._off.forEach(f => f()); this.pad?.remove() }
}
