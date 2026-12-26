// 浏览器外壳：挡住会打断游戏的系统手势、全屏、载图时的小邮票、画面丢失提示、性能面板
import { h } from './dom.js'
import { storage } from '../state.js'

/** 双指缩放、长按菜单、选中文字、拖图、橡皮筋滚动。输入框和存档码照常能选能粘贴 */
export function blockGestures() {
  const free = e => e.target?.closest?.('input, textarea, .selectable'), no = e => { if (!free(e)) e.preventDefault() }, P = { passive: false }
  for (const t of ['contextmenu', 'selectstart', 'dragstart']) document.addEventListener(t, no)
  for (const t of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(t, e => e.preventDefault(), P)   // iOS 捏合
  document.addEventListener('touchmove', e => { if (e.touches.length > 1 && e.cancelable) e.preventDefault() }, P)
  document.addEventListener('dblclick', e => { if (!free(e)) e.preventDefault() })
  addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault() }, P)                        // 触控板捏合
  addEventListener('scroll', () => { if (scrollX || scrollY) scrollTo(0, 0) })                    // 软键盘把页面顶上去之后归位
}

export const canFullscreen = () => !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)
/** 必须在点击里调。沙盒不让就算了，不出声 */
export function toggleFullscreen() {
  try {
    const d = document, e = d.documentElement
    if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d)?.catch?.(() => {})
    else (e.requestFullscreen || e.webkitRequestFullscreen).call(e, { navigationUI: 'hide' })?.catch?.(() => {})
  } catch {}
}

/** 载图时的小邮票。动画只用 transform/opacity，跑在合成线程上：主线程忙着造地图时它照样动。返回收起函数 */
export async function stampLoader(root, name = '', line = '') {
  const e = h('div.ldr', { 'aria-hidden': 'true' }, h('div.lds', h('i'), h('b'), h('u')), h('span', name), line ? h('small', line) : null); root.append(e)
  await new Promise(r => { const t = setTimeout(r, 80); requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(t); r() })) }) // 先让它上屏，再开始堵主线程
  return () => { e.classList.add('bye'); setTimeout(() => e.remove(), 260) }
}

// 这台手机掉过几回画面。{sh:关影子的时间, n:关了影子还掉的次数, t:最近一次, w:当时在哪儿}。
// Pixel 10 这一代的显卡驱动一算影子就崩（安卓 2026 年 12 月的更新据说修了），所以掉第一回先关影子，画质不动；关了还掉，才往下降画质
const lost = () => { try { const o = JSON.parse(storage.get('gllost') || '{}'); return typeof o === 'number' ? { t: o } : o.n && !o.sh ? { sh: o.t, t: o.t, w: o.w } : o } catch { return {} } }   // 老版本记的次数是带着影子掉的，不算数
/** 老版本（1.30～1.32）记过“崩过”的手机：那时压下去的自动画质档是冤枉的，清一次 */
export function forgive() { try { const o = JSON.parse(storage.get('gllost') || '{}'); if (typeof o === 'number' || o.n && !o.sh) { storage.set('autoq', ''); storage.set('gllost', JSON.stringify({ sh: o.t || o, t: o.t || o, w: o.w })) } } catch {} }
export const noShadow = () => Date.now() - (lost().sh || 0) < 14 * 864e5
export const lostLevel = () => { const o = lost(); return Date.now() - (o.t || 0) < (o.n > 1 ? 14 : 1) * 864e5 ? Math.min(2, o.n || 0) : 0 }
export const clearLost = () => storage.set('gllost', '{}')   // 自己去设置里换画质：影子也还给他，再崩会再关
export function noteLost(where) { const had = noShadow(), n = lostLevel() + (had ? 1 : 0); storage.set('gllost', JSON.stringify({ sh: had ? lost().sh : Date.now(), n, t: Date.now(), w: where || lost().w })); return Math.min(2, n) }
export const gpuName = eng => { try { const g = eng.renderer.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); return String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER) || '').replace(/ANGLE \(|\)$|Direct3D.*|OpenGL.*/g, '').slice(0, 44) } catch { return '' } }

/** 显卡上下文丢失：盖一张纸；几秒内没回来就给个重开的按钮。onLost 返回接回来以后该用哪档画质 */
export function watchContext(eng, ui, saveNow, onLost) {
  let el = null, t = 0, q = '', shown = 0
  document.addEventListener('visibilitychange', () => { shown = Date.now() })
  const off = () => { clearTimeout(t); el?.remove(); el = null }
  const dead = () => { if (!el) return; try { saveNow?.() } catch {} el.querySelector('.bx').append(h('button.btn.pri', { onclick: () => location.reload() }, '重新打开')) }
  eng.on?.('contextlost', () => { q = document.hidden || Date.now() - shown < 8000 ? '' : onLost?.() || ''; off(); el = h('div.gone', h('div.bx.sheet', h('p', '画面掉了，正在重铺……'))); ui.root.append(el); t = setTimeout(dead, 5000) })
  /* 掉过就降到更省的画质，别再掉 */
  eng.on?.('contextrestored', () => { off(); if (q) { eng.setShadows?.(!noShadow()); if (q !== 'same') { eng.setQuality(q); eng.setFps?.(30) } } })      // 切到后台时系统收走的不算，画质不动
  eng.on?.('contextdead', () => { clearTimeout(t); dead() })
}

/** 手机这回没给 3D：说清楚怎么办，不往下走。存档都在。
 *  Chrome：同一个网站两分钟里让显卡崩两回，就两分钟不给它 3D。这种情况不用人管，等到了自己重开 */
export function noPicture(err, why = '') {
  const can = t => { try { return document.createElement('canvas').getContext(t) ? '行' : '不行' } catch { return '出错' } }   // 截图发来就知道是手机不给，还是游戏自己的错
  const wait = /blocked/.test(why), tip = h('p.s', ''), info = [String(err?.message || err || '').slice(0, 120), why.slice(0, 160), lost().w && '上回掉在 ' + lost().w, `webgl2 ${can('webgl2')} · webgl ${can('webgl')}`, wait ? '' : String(err?.stack || '').split('\n').slice(1, 3).join(' ').replace(/https?:\/\/\S*\/(g|js)\//g, '').slice(0, 160)].filter(Boolean).join('｜')
  const btn = h('button.btn.pri', { onclick: () => location.reload() }, '再试一次')
  document.body.append(h('div.gone.nopic', h('div.bx.sheet', wait ? [h('p.k', '歇两分钟'), h('p', '刚才画面掉了两回，浏览器要歇一会儿才肯再画。存档都在，没丢。'), tip, h('p', '等着就行，好了会自己打开，画面会比原来简单一点。')]
    : [h('p.k', '画面打不开'), h('p', '手机这一次没让浏览器用 3D，多半是标签页开多了，或者刚卡过一下。存档都在，没丢。'),
      h('ol', h('li', '从最近任务里把浏览器划掉'), h('li', '重新打开浏览器，关掉几个不用的标签页'), h('li', '再打开游戏，点“继续”')), h('p.s', '还不行，就把手机重启一下。')], btn, h('p.e', info))))
  if (!wait) return
  const end = Date.now() + 125e3; let n = 0; btn.style.display = 'none'
  const iv = setInterval(() => { const s = Math.ceil((end - Date.now()) / 1000); tip.textContent = s > 0 ? `还要 ${Math.floor(s / 60)} 分 ${String(s % 60).padStart(2, '0')} 秒` : '正在看能不能打开……'
    if (s <= 0 && ++n % 5 === 1) { if (can('webgl2') === '行') { clearInterval(iv); location.reload() } else if (n > 30) btn.style.display = '' } }, 1000)
}

/** 性能面板：设置页连点版本号五下。给玩家截图反馈用 */
let panel = null
export function togglePerf(game) {
  if (panel) { panel.stop(); panel = null; return false }
  const pre = h('pre.perf'); document.body.append(pre); const eng = game.eng, T = []; let n = 0, last = performance.now(), gpu = ''
  gpu = gpuName(eng)
  const off = eng.onUpdate?.(() => { T.push(eng.frameMs || 16.7); if (T.length > 240) T.shift() })
  const draw = () => {
    const s = eng.stats?.() || {}, p = eng.passStats?.() || {}, k = x => (x / 1000).toFixed(0) + 'k', S = [...T].sort((a, b) => a - b), avg = S.reduce((a, b) => a + b, 0) / (S.length || 1), low = S[Math.floor(S.length * .99)] || avg, L = eng.loadLog || {}, art = game.artInfo?.() || {}, au = game.audio?.bank?.bytes || 0, js = performance.memory?.usedJSHeapSize
    pre.textContent = [
      `${(1000 / avg).toFixed(0)} fps  低 ${(1000 / low).toFixed(0)}  cpu ${(eng.cpuMs || 0).toFixed(1)}ms  屏 ${eng.pacer?.hz || '?'}Hz 上限 ${eng.pacer?.cap || '?'}`,
      `画质 ${s.quality}${eng.auto ? '(自动' + (eng.autoQ ? eng.autoQ.i - eng.autoQ.top : '') + ')' : ''} ×${(eng.scaleStep || 1).toFixed(2)}  ${eng.post?.w}×${eng.post?.h}  dpr ${(devicePixelRatio || 1).toFixed(2)}→${(s.pr || 1).toFixed(2)}`,
      `draw ${p.calls}（主${p.cMain} 影${p.cShadow} 倒${p.cRefl}）`, `三角 ${k(p.tris)}（主${k(p.main)} 影${k(p.shadow)} 倒${k(p.refl)}）`,
      `程序 ${s.programs}  贴图 ${s.textures}  网格 ${s.geometries}`, `立绘 ${art.mb ?? '?'}MB/${art.n ?? '?'}  音色 ${(au / 1e6).toFixed(0)}MB${js ? '  js ' + (js / 1e6).toFixed(0) + 'MB' : ''}`,
      `图 ${eng.mapId || '-'}  载入 ${L.total | 0}ms（造${L.build | 0} 人${L.chars | 0} 编译${L.warm | 0}）`, `${innerWidth}×${innerHeight}  ${gpu}`,
    ].join('\n')
  }
  const id = setInterval(draw, 500); draw(); panel = { stop() { clearInterval(id); off?.(); pre.remove() } }; return true
}
