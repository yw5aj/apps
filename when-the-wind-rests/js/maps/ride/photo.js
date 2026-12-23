// 那张合影。第二章拍的时候，中间是一片白；尾声再翻出来，白的地方有了一把油纸伞。
// 背景是当时当地的真画面（藏起所有人，正午的光，渲一帧），人像用立绘贴上去。
import { h, rng } from '../../ui/dom.js'
import { portraitSrc } from '../../ui/artkit.js'

let el = null
/** 渲一帧没有人的湖，拷出来。同一个任务里渲两次，玩家看不见 */
function lake(game, W, H) {
  const { eng } = game, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')
  const sk = g.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#5f9fd8'); sk.addColorStop(.5, '#cfe6ee'); sk.addColorStop(.52, '#4d93b4'); sk.addColorStop(1, '#2f6f92'); g.fillStyle = sk; g.fillRect(0, 0, W, H)
  if (eng.stub || !eng.renderer) return c
  try {
    const tod = eng.lights.name, a = eng.actorRoot.visible, tr = game.mapDef.trikeRoot?.(), tv = tr?.visible
    eng.actorRoot.visible = false; eng.blobs.visible = false; if (tr) tr.visible = false; eng.setTimeOfDay('noon', 0); eng.lights.update(0, eng._focus, 24); eng.render()
    const s = eng.canvas, cw = s.width, ch = s.height, k = Math.max(W / cw, H / (ch * .56)); g.drawImage(s, (cw - W / k) / 2, ch * .06, W / k, H / k, 0, 0, W, H)
    eng.actorRoot.visible = a; eng.blobs.visible = true; if (tr) tr.visible = tv; eng.setTimeOfDay(tod, 0); eng.lights.update(0, eng._focus, 24); eng.render()
  } catch (e) { console.warn('[photo]', e) }
  return c
}
function person(id, expr) { const s = portraitSrc(id, expr, id === 'zhouyi' ? { variant: 'postbag' } : undefined), c = document.createElement('canvas'); c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0); return c }

export function show(game, fixed) {
  hide(); const W = 720, H = 480, c = lake(game, W, H), g = c.getContext('2d'), put = (id, ex, x, hh, y = H + 40, flip) => { try { const p = person(id, ex), w = hh * p.width / p.height; g.save(); g.translate(x, y - hh); if (flip) g.scale(-1, 1); g.drawImage(p, -w / 2, 0, w, hh); g.restore() } catch (e) { console.warn('[photo]', id, e.message) } }
  if (fixed) put('ayun', 'surprised', W * .5, H * .93, H + 26)
  else { // 一片白：过曝，从她站的地方漫出来
    const b = document.createElement('canvas'); b.width = W; b.height = H; const q = b.getContext('2d'); try { const p = person('ayun', 'normal'), hh = H * .95, w = hh * p.width / p.height; q.filter = 'blur(26px) brightness(9)'; q.drawImage(p, W * .5 - w / 2, H + 26 - hh, w, hh); q.filter = 'none' } catch {}
    q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fffef8'; q.fillRect(0, 0, W, H)
    const r = g.createRadialGradient(W * .5, H * .55, 20, W * .5, H * .55, 215); r.addColorStop(0, 'rgba(255,254,248,1)'); r.addColorStop(.45, 'rgba(255,254,248,.9)'); r.addColorStop(1, 'rgba(255,254,248,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H); for (let i = 0; i < 3; i++) g.drawImage(b, 0, 0)
  }
  put('zhouyi', 'tired', W * .19, H * .98); put('xiaoman', 'laugh', W * .81, H * .95, H + 36, true)
  if (!fixed) { const r = g.createRadialGradient(W * .5, H * .5, 40, W * .5, H * .5, 250); r.addColorStop(0, 'rgba(255,254,248,.95)'); r.addColorStop(.42, 'rgba(255,254,248,.4)'); r.addColorStop(1, 'rgba(255,254,248,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H) }
  g.fillStyle = 'rgba(255,190,110,.09)'; g.fillRect(0, 0, W, H); const v = g.createRadialGradient(W / 2, H / 2, H * .5, W / 2, H / 2, W * .62); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(30,16,8,.32)'); g.fillStyle = v; g.fillRect(0, 0, W, H)
  if (!document.getElementById('photo-css')) document.head.append(h('style', { id: 'photo-css', html: '.shot{left:0;right:0;top:calc(5vh + var(--st));z-index:29;display:flex;justify-content:center;pointer-events:none}.shot>div{background:#fdfaf1;padding:12px 12px 38px;box-shadow:0 0 0 1px rgba(28,26,26,.35),0 14px 34px rgba(20,12,5,.5);transform:rotate(-2.2deg);animation:shotin .7s cubic-bezier(.2,1.1,.4,1)}.shot canvas{display:block;height:min(41vh,60vw,400px);width:auto;animation:dev 1.7s}.shot.bye{opacity:0;transform:translateY(-20px);transition:.4s}@keyframes shotin{from{transform:translateY(-50vh) rotate(7deg)}}@keyframes dev{from{filter:brightness(2.6) contrast(.3) sepia(.6)}}@media(max-height:520px){.shot>div{padding:8px 8px 20px}.shot canvas{height:44vh}}' }))
  el = h('div.shot', h('div', c)); game.ui.root.append(el); return game.wait(1.1)
}
export function hide() { if (!el) return; const e = el; el = null; e.classList.add('bye'); setTimeout(() => e.remove(), 450) }
/** 咔嚓：白一下 */
export function flash(game) { const f = h('div', { style: { inset: 0, background: '#fff', zIndex: 28, opacity: .9, transition: 'opacity .5s' } }); game.ui.root.append(f); requestAnimationFrame(() => requestAnimationFrame(() => { f.style.opacity = 0 })); setTimeout(() => f.remove(), 700) }
