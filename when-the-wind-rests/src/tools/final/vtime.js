// 虚拟时间：只有测试脚本要求时，时间才往前走（定时器、performance.now、rAF、引擎一起走）。注入页面最前面。
(() => {
  const R = { now: performance.now.bind(performance), st: setTimeout.bind(window), ct: clearTimeout.bind(window), si: setInterval.bind(window), raf: requestAnimationFrame.bind(window) }
  const V = window.__V = { now: 0, T: new Map(), raf: new Map(), id: 1e6, R, frames: 0, err: [], toasts: [], log: [] }
  performance.now = () => V.now
  window.setTimeout = (f, d = 0, ...a) => { const id = ++V.id; V.T.set(id, { at: V.now + Math.max(0, +d || 0), f, a }); return id }
  window.setInterval = (f, d = 0, ...a) => { const id = ++V.id; V.T.set(id, { at: V.now + Math.max(4, +d || 0), f, a, iv: Math.max(4, +d || 0) }); return id }
  window.clearTimeout = window.clearInterval = id => { V.T.delete(id) }
  window.requestAnimationFrame = f => { const id = ++V.id; V.raf.set(id, f); return id }
  window.cancelAnimationFrame = id => { V.raf.delete(id) }
  const ch = new MessageChannel(), q = []; ch.port1.onmessage = () => q.shift()?.()
  const yieldp = V.yield = () => new Promise(r => { q.push(r); ch.port2.postMessage(0) })
  const F = 1000 / 30
  V.frame = async () => {
    const g = window.game, end = V.now + F
    for (let guard = 0; guard < 400; guard++) {                       // 到点的定时器按先后放
      let b = null, bid = 0; for (const [id, t] of V.T) if (t.at <= end && (!b || t.at < b.at)) { b = t; bid = id }
      if (!b) break
      V.now = Math.max(V.now, b.at); if (b.iv) b.at = V.now + b.iv; else V.T.delete(bid)
      try { typeof b.f === 'function' ? b.f(...b.a) : 0 } catch (e) { V.err.push('timer ' + (e.stack || e)); console.error(e) }
      await 0; await 0
    }
    V.now = end
    const rs = [...V.raf.values()]; V.raf.clear(); for (const f of rs) { try { f(V.now) } catch (e) { V.err.push('raf ' + (e.stack || e)); console.error(e) } }
    const e = g?.eng
    if (e && !e.stub && !e._loading && window.__ready) { V.frames++; const rd = V.renderEvery && V.frames % V.renderEvery === 0; e.step(1 / 30, !!rd); if (rd) V.rendered = (V.rendered || 0) + 1 }
  }
  /** 推进到条件成立或到时；real=true 时按真实时间走（音乐游戏、载入） */
  V.run = async (cond, sec, real) => {
    const f = typeof cond === 'string' ? new Function('return (' + cond + ')') : null, stop = V.now + sec * 1000; let n = 0, r0 = R.now(), v0 = V.now
    while (V.now < stop) {
      if (f) { let ok = false; try { ok = f() } catch (e) { } if (ok) return true }
      const load = !window.__ready || window.game?.eng?._loading
      if (real || load) { while (R.now() - r0 < V.now - v0) await new Promise(r => R.st(r, 4)) } else { r0 = R.now(); v0 = V.now }
      await V.frame(); await yieldp(); if (++n % 8 === 0) await new Promise(r => R.st(r, 0))
    }
    return f ? !!(() => { try { return f() } catch { return false } })() : true
  }
  V.st = () => {
    const g = window.game; if (!g?.S) return { boot: 1 }
    const S = g.S, e = g.eng, p = e?.player, $ = s => document.querySelector(s), d = $('.dlg.open'), note = $('.dlg .note')
    return { mode: g.mode, map: S.map, ch: S.ch, x: p ? +p.x.toFixed(1) : 0, z: p ? +p.z.toFixed(1) : 0, near: e?.near?.id, layer: document.documentElement.dataset.layer || '', scene: g.story?.current, free: !!g.world?.free() && !g.ui?.isBlack() && !!p?.enabled, black: g.ui?.isBlack(),
      dlg: d ? { who: note.classList.contains('narr') ? '>' : $('.dlg .nm').textContent, t: $('.dlg .tx').textContent, done: note.classList.contains('done') } : null,
      ch_: [...document.querySelectorAll('.choice:not(.out) .op span')].map(x => x.textContent), q: $('.choice .q')?.textContent,
      goal: S.goal, at: S.goalAt, gm: S.goalMap, party: S.party.map(m => m.id + m.lv + (m.hp != null ? '/' + m.hp : '')).join(' '), money: S.money, moving: !!p?.path, bt: !!$('.bt'), end: !!$('.bt-end'), loading: !!e?._loading, vt: +(V.now / 1000).toFixed(1), pt: +S.playtime.toFixed(0) }
  }
  addEventListener('error', e => V.err.push('ERR ' + e.message)); addEventListener('unhandledrejection', e => V.err.push('REJ ' + (e.reason?.stack || e.reason)))
})()
