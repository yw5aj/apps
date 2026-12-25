// 骑行道 / 喜洲 / 周城共用：熟稻、水杉、路人与闲话气泡、途中闲聊（skit）
import { h, rng } from '../ui/dom.js'
import { headEl } from '../ui/artkit.js'
import { charId, test, EXPR } from '../story/engine.js'
import { S } from '../state.js'

// ───────── 植物 ─────────
/** 熟透的稻子：一丛一丛，稻穗往下弯；随风倒得很厉害（风大时整片矮下去） */
export function goldRice(kit, { seed = 1, w = 6, d = 3.4, gap = .27, h = .74, soil = true } = {}) {
  const c = new kit.Clay(seed), R = c.rng, nz = Math.floor(d / gap), nx = Math.floor(w / (gap * 1.1)), mix = kit.mix
  if (soil) c.box(w + .1, .12, d + .1, { p: [0, -.1, 0], c: '#a88b4e', l: 'soil', uv: .5, bev: 0 })
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = ((i + .5 + R.range(-.25, .25)) / nx - .5) * w, z = ((j + .5 + R.range(-.2, .2)) / nz - .5) * d, k = R.range(.86, 1.14), ph = (x * .13 + z * .09 + 9) % 1, ry = R.range(-.6, .6), H = h * k, q = R()
    const bend = (X, y) => Math.pow(Math.max(0, y) / h, 2) * h * .85
    c.grid((u, v) => [(u - .5) * gap * 2.3, v * H * .92, v * v * .06], 1, 2, { p: [x, 0, z], r: [0, ry, 0], l: 'grass', rect: [0, 0, 1, 1], cf: (X, y) => mix(q < .3 ? '#a8a03a' : '#c39a35', '#ffdf78', Math.min(1, Math.pow(y / h, 1.1))), bend, ph, nfn: () => [0, .95, .3], g: .04 })
    if ((i + j) % 2 === 0) { // 弯下来的穗
      const s = R.sign(), L = R.range(.2, .3)
      c.grid((u, v) => { const t = v; return [s * (t * L * .8) + (u - .5) * (.03 + .05 * Math.sin(Math.PI * Math.min(1, t * .8 + .2))), H * .9 + Math.sin(t * 2.5) * .1 - t * t * .15, (u - .5) * .05] }, 1, 3, { p: [x, 0, z], r: [0, ry, 0], cf: (X, y) => mix('#e8b845', '#ffe88f', R()), bend, ph, nfn: () => [0, .9, .45] })
    }
  }
  return c.build('goldRice')
}
/** 水杉：十一月的锈红，笔直的一座小塔 */
export function cedar({ kit, seed = 1, h = 6.3 } = {}) {
  const c = new kit.Clay(seed), R = c.rng, col = R.pick([['#b34a1e', '#ffa04a'], ['#c25a22', '#ffb85e'], ['#a23c20', '#f07c3a']])
  c.lathe([[.34, 0], [.22, .25], [.16, .9], [.1, h * .6], [.03, h * .97]], 8, { c: '#6a4a38', l: 'bark', uv: .8, bend: (x, y) => (y / h) ** 2 * .3 })
  const mix = kit.mix
  for (let i = 0; i < 10; i++) {
    const t = i / 9, y = h * (.2 + .79 * t), r = (1 - t) ** .85 * 1.25 + .14, o = { windH: h, bendK: .22 }
    c.lathe([[r * .72, 0], [r * .45, h * .05], [0, h * .13]], 9, { p: [0, y - .1, 0], c: mix(col[0], col[1], .28), g: .05, bend: () => (y / h) ** 2 * .3, sh: (x, yy) => .75 + yy * .5 })
    c.leaves(0, y, 0, r, h * .07, r, Math.round(34 * (1 - t) + 9), .56 - .2 * t, { l: 'leafS', c: mix(col[0], col[1], .25), c2: col[1], in: .6, g: .1, ...o })
  }
  return c.build('cedar')
}

// ───────── 路人 ─────────
/** 头顶气泡：路人自言自语。只在主角走近时冒，不重复直到取完 */
export function murmurs(ctx, poolId, npcs, { r = 4.6, every = [5, 11], skip } = {}) {
  const g = window.game; let left = [], cd = 1.5, live = null
  const kill = () => { live?.el.remove(); live = null }
  ctx.onUpdate(dt => {
    if (live) { live.t -= dt; const a = live.a, p = ctx.eng.project({ x: a.x, y: ctx.heightAt(a.x, a.z) + a.yOff + (a.char?.height || 1.5) + .3, z: a.z }); live.el.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; live.el.style.opacity = live.t < .3 ? live.t / .3 : 1; if (live.t <= 0 || !p.visible || g.story.running || g.mode !== 'explore') kill(); return }
    if (g?.mode !== 'explore' || g.story.running) return
    if ((cd -= dt) > 0) return; cd = 1
    const p = ctx.eng.player, near = npcs.map(q => typeof q === 'string' ? ctx.eng.npcs.get(q) : q).filter(a => a?.visible && Math.hypot(a.x - p.x, a.z - p.z) < r); if (!near.length) return
    if (!left.length) left = (g.ui.pool(poolId) || []).filter(t => !skip?.test(t)).sort(() => Math.random() - .5); const text = left.pop(); if (!text) return
    const a = near[Math.random() * near.length | 0], el = h('div.murmur', h('div', text)); g.ui.root.append(el); live = { el, a, t: 2.2 + text.length * .09 }; cd = every[0] + Math.random() * (every[1] - every[0])
  })
  css()
  return kill
}
/** 来回走的人。pts=[[x,z,停几秒]…] */
export function stroll(ctx, npc, pts, { speed = 1.05 } = {}) {
  let i = 0, w = Math.random() * 3; npc.speed = speed
  ctx.onUpdate(dt => {
    if (npc.path || npc.hold || !npc.visible) return; const g = window.game; if (g?.story.running) return
    if ((w -= dt) > 0) return; const q = pts[i++ % pts.length]; w = (q[2] ?? 2) + Math.random() * 2; npc.moveTo(q[0], q[1], { speed, direct: true }).then(() => { if (q[3]) npc.face(q[3]) })
  })
  return npc
}

// ───────── 字幕条：骑车时聊天，不打断操作 ─────────
/** say 池播放器：把一个场景的台词一句一句放在画面上沿。返回 Promise */
export function chatter(game, root) {
  const el = h('div.ridecap'); root.append(el); css(); let tok = 0
  const show = (who, name, expr, text, narr) => { el.replaceChildren(h('div.rcap' + (narr ? '.nr' : ''), who && !narr ? h('div.hd', headEl(who, 46, 46, expr)) : null, h('div.tx', narr ? null : h('b', name), text))) }
  return {
    el,
    async play(id, { onCmd, rate = 1, sleep } = {}) {
      const ops = game.story.scenes.get(id)?.ops; if (!ops) return; const my = ++tok; S.seen[id] = (S.seen[id] || 0) + 1
      for (const o of ops) {
        if (my !== tok) return
        if (o.t === 'cmd') { if (o.name === 'wait') await sleep(+o.args[0] * .8 || .5); else if (o.name === 'sfx') { game.audio.sfx(o.args[0]); onCmd?.(o.args[0]) } continue }
        if (o.t !== 'say' && o.t !== 'narr') continue
        show(o.t === 'say' ? charId(o.who) : null, o.who, EXPR[o.expr] || 'normal', o.text, o.t === 'narr'); game.audio.sfx('text', { vol: .25 })
        await sleep((1.05 + o.text.length * .125) * rate)
      }
      if (my === tok) el.replaceChildren()
    },
    say(who, name, text, sec, sleep, expr = 'normal') { const my = ++tok; show(who, name, expr, text); return sleep(sec).then(() => { if (my === tok) el.replaceChildren() }) },
    clear() { tok++; el.replaceChildren() }, remove() { tok++; el.remove() },
  }
}

// ───────── 途中闲话 ─────────
/** 走进一片区域，头上冒个"…"，按互动就聊；每条一次 */
export function skit(ctx, id, who, x, z, r = 2.2, cond) {
  if (S.seen[id]) return
  const may = () => !S.seen[id] && (!cond || test(cond))   // 条件边玩边看：人就在这张图里时才满足的也算
  const g = window.game, it = ctx.interact({ id, x, z, r, label: '听听', name: '……', y: 1.9, turn: false, once: true }); it.stop = true; it.on = may()
  ctx.onUpdate(() => { it.on = may(); const a = g?.stage?.find(who); if (a && it.on && Math.hypot(ctx.eng.player.x - x, ctx.eng.player.z - z) < r + 1) { it.x = a.x; it.z = a.z } else { it.x = x; it.z = z } })
  return it
}

let done = false
function css() {
  if (done) return; done = true
  document.head.append(h('style', { html: `
.murmur{left:0;top:0;z-index:12;pointer-events:none;transition:opacity .2s}.murmur>div{transform:translate(-50%,-100%);background:var(--tx-paper),#f7f0df;color:var(--ink);font-size:15px;line-height:1.35;padding:5px 11px 6px;max-width:210px;width:max-content;border-radius:3px;box-shadow:0 0 0 1.5px rgba(28,26,26,.75),0 4px 10px rgba(20,12,5,.3);animation:rise .25s}
.murmur>div::after{content:'';position:absolute;left:50%;bottom:-6px;width:9px;height:9px;margin-left:-5px;background:#f1e8d4;transform:rotate(45deg);box-shadow:1.5px 1.5px 0 rgba(28,26,26,.75)}
.ridecap{left:0;right:0;top:calc(64px + var(--st));display:flex;justify-content:center;pointer-events:none;z-index:46}.rcap{display:flex;align-items:center;gap:10px;background:rgba(247,240,223,.94);box-shadow:0 0 0 1.5px rgba(28,26,26,.7),0 6px 16px rgba(20,12,5,.25);padding:4px 16px 5px 6px;max-width:min(560px,92vw);font-size:18px;line-height:1.4;animation:rise .22s;border-radius:2px}
.rcap .hd{width:46px;height:46px;overflow:hidden;flex:none;border-radius:50%;background:#e6d9bd}.rcap b{color:var(--indigo);margin-right:.5em}.rcap.nr{padding-left:16px;color:#4a4032}
@media (max-height:520px){.ridecap{top:calc(8px + var(--st))}.rcap{font-size:16px}.rcap .hd{width:38px;height:38px}}@media (max-width:560px){.ridecap{top:calc(84px + var(--st))}.rcap{font-size:16px}}` }))
}
