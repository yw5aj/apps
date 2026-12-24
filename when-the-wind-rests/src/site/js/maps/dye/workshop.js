// 小互动「扎一块」：选花样 → 按住勒线 → 一道一道浸，拎出来是绿的，见了风才变蓝 → 拆线，抖开。
// 每块都不一样，存进 S.cloths（最多 12 块），晾在院里，也能在图鉴「布」页看。
import { h, rng, canvas2d } from '../../ui/dom.js'
import { headEl } from '../../ui/artkit.js'
import { S } from '../../state.js'
import { paintCloth, DIPS, PATS } from './cloth.js'

const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), hex = c => c[0] === 'r' ? c.match(/\d+/g).map(Number) : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => lerp(v, B[i], clamp(t)) | 0).join()})` }
const KNOTS = { suibian: [[.5, .36, .2], [.33, .56, .13]], yun: [[.3, .4, .13], [.5, .36, .15], [.7, .41, .13]], die: [[.36, .38, .15], [.64, .38, .15], [.5, .56, .1]], quan: [[.5, .36, .24]], wang: [[.3, .36, .1], [.5, .33, .1], [.7, .36, .1], [.4, .53, .1], [.6, .53, .1]], mei: [[.28, .38, .07], [.42, .33, .07], [.57, .34, .07], [.71, .39, .07], [.35, .52, .07], [.5, .5, .07], [.65, .53, .07]] }

let story = null                                                        // 剧情里那一块：扎和拆分两次玩，中间隔着"等"
export default async function workshop(game, o = {}) {
  const part = o.args?.[0]                                            // 'tie' 只扎；'open' 只拆；没有 = 从头到尾
  const { ui, audio } = game, st = part === 'open' && story ? story : { p: null, t: 0, d: 0, s: (Math.random() * 1e6 | 0) + 1 }, fast = game.opts.fast, auto = game.opts.autoplay
  const cv = h('canvas'), say = h('div.sy'), bot = h('div.bt0'), el = h('div.mini.dyew', h('div.lift', h('div.pn.sheet', say, h('div.vw', cv), bot))); css(); ui.root.append(el)
  let hold = false, act = null, key = null, alive = true
  const pop = ui.layer('mini', { key: (k, e) => { if (k === 'ok') { hold = true; act?.(e) } else key?.(k) }, keyup: () => { hold = false }, repeat: true })
  const vw = cv.parentElement, dn = e => { hold = true; act?.(e) }, up = () => { hold = false }; vw.addEventListener('pointerdown', dn); addEventListener('pointerup', up); addEventListener('pointercancel', up)
  const talk = (t, who = 'sufen', n = '素芬') => say.replaceChildren(h('div.hd', headEl(who, 48, 48)), h('b', n), h('span', t))
  const wait = s => new Promise(r => setTimeout(r, fast ? 0 : s * 1000)), btns = (...L) => new Promise(r => { bot.replaceChildren(...L.map(([t, v, c]) => h('button.btn.nav' + (c || ''), { onclick: () => { ui.snd('confirm'); r(v) } }, t))); const nav = ui.spatial(bot); key = k => { if (k === 'left' || k === 'right') nav.key(k) }; act = e => { if (e instanceof KeyboardEvent && !e.repeat) nav.key('ok') }; if (document.documentElement.classList.contains('kbd')) nav.focusFirst(); if (auto) setTimeout(() => r(L[0][1]), fast ? 5 : 700) })
  const size = () => { const r = vw.getBoundingClientRect(), D = Math.min(2, devicePixelRatio || 1); cv.width = r.width * D; cv.height = r.height * D; const g = cv.getContext('2d'); g.setTransform(D, 0, 0, D, 0, 0); return [g, r.width, r.height] }
  let raf = 0; const loop = f => { cancelAnimationFrame(raf); let l = performance.now(); const go = n => { if (!alive) return; f(Math.min(.05, (n - l) / 1000)); l = n; raf = requestAnimationFrame(go) }; raf = requestAnimationFrame(go) }
  try {
    if (part) { st.p = 'suibian'; if (part === 'open') st.d = 4; else story = st }
    // ── 1 花样 ──
    if (!part) { talk('扎什么？'); const cards = Object.keys(PATS).map(p => { const c = paintCloth({ p, d: 5, t: .95, s: 7 }, 150); return h('button.pt.nav', { onclick: () => pk(p) }, c, h('b', PATS[p])) }); let pk; const grid = h('div.gr', cards); vw.append(grid); cv.style.display = 'none'
    const nav = ui.spatial(grid); key = k => nav.key(k); act = e => { if (e instanceof KeyboardEvent && !e.repeat) nav.key('ok') }; if (document.documentElement.classList.contains('kbd')) nav.focusFirst()
    st.p = await new Promise(r => { pk = r; if (auto) setTimeout(() => r('suibian'), fast ? 5 : 700) }); ui.snd('confirm'); grid.remove(); cv.style.display = ''; act = key = null; hold = false }
    // ── 2 扎 ──
    const K = KNOTS[st.p], nw = 9; let wrap = part === 'open' ? 30 : 0
    if (part !== 'open') {
    talk(part ? '揪起来，拿线绕。' : st.p === 'suibian' ? '好。随便最难。' : '折好，揪起来。线要勒进去。'); bot.replaceChildren(h('p', '按住不放，把线勒紧')); let tk = 0, said = 0
    await new Promise(res => {
      loop(dt => {
        const [g, W, H] = size(); if (auto) hold = true
        if (hold) { st.t = Math.min(1, st.t + dt * (fast ? 9 : .3) * (1.15 - st.t * .5)); wrap += dt * (6 - st.t * 3.4); if ((tk -= dt) < 0) { tk = .16 + st.t * .1; ui.snd('cloth', { vol: .18, rate: 1.2 + st.t * .7 }) } } bundle(g, W, H, { c: '#f3efe2', wet: 0, t: st.t, w: wrap, K, nw })
        // 手：越用力越白
        g.save(); g.translate(W / 2, H * .87); g.globalAlpha = .95; for (const s of [-1, 1]) { g.save(); g.translate(s * (W * .16 + 8) + (hold ? Math.sin(performance.now() / 45) * st.t * 1.6 : 0), 0); g.scale(s, 1); g.fillStyle = mix('#eab894', '#fbeee2', st.t * (hold ? 1 : .4)); g.strokeStyle = '#1c1a1a'; g.lineWidth = 2.5; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(-16 + i * 3, -30 + i * 12, 23, 8, -.25, 0, 7); g.fill(); g.stroke() } g.restore() } g.restore()
        if (said === 0 && st.t > .28) { said = 1; talk('紧点。') } if (said === 1 && st.t > .58) { said = 2; talk(part ? '再紧点。松了，颜色就跑进去了，什么都留不住。' : '再紧点。') } if (said === 2 && st.t > .88) { said = 3; talk('好了。松手。') }
        if (!hold && st.t > .12 || st.t >= 1) { hold = false; res() }
      })
    })
    if (said < 3) { talk(st.t < .4 ? '松了。……也行，看它自己。' : '差一口气。也行。'); await wait(1) } ui.snd('stamp', { vol: .4 }); await wait(.5)
    }
    if (part === 'tie') return { score: st.t }
    const colAt = () => DIPS[Math.min(7, st.d)][1]
    if (!part) {
    // ── 3 浸 ──
    let y = 0, ox = 1, busy = false, bub = [], col = '#f3efe2'
    loop(dt => {
      const [g, W, H] = size(), wy = H * .62; ox = Math.min(1, ox + dt * .75); const lift = y; col = st.d ? mix(mix('#7d9a4e', '#4f8a72', ox * 1.6), colAt(), (ox - .35) * 1.55) : '#f3efe2'
      g.save(); g.beginPath(); g.rect(0, 0, W, wy + 8 + Math.sin(performance.now() / 300) * 2); g.clip(); bundle(g, W, H * .84, { c: col, wet: st.d, t: st.t, w: wrap, K, nw, dy: lift * H * .56 }); g.restore()
      vat(g, W, H, wy); if (lift > .3 && Math.random() < dt * 22) bub.push({ x: W * (.36 + Math.random() * .28), y: 0, r: 2 + Math.random() * 7, t: 0 })
      for (let i = bub.length - 1; i >= 0; i--) { const b = bub[i]; b.t += dt; if (b.t > .9) { bub.splice(i, 1); continue } g.strokeStyle = `rgba(214,190,226,${.9 - b.t})`; g.fillStyle = 'rgba(120,90,160,.25)'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(b.x, wy + 14 + b.r, b.r * (.6 + b.t), b.r * .6 * (.6 + b.t), 0, 0, 7); g.fill(); g.stroke() }
      if (y < .1 && st.d) for (let i = 0; i < 3; i++) { const q = (performance.now() / 700 + i * .33) % 1; g.fillStyle = mix('#6d8a5e', '#28507e', ox); g.globalAlpha = 1 - q; g.beginPath(); g.ellipse(W * (.42 + i * .08), H * .5 + q * H * .14, 2.4, 4, 0, 0, 7); g.fill(); g.globalAlpha = 1 }
    })
    const ease = (from, to, s) => new Promise(r => { if (fast) { y = to; return r() } const t0 = performance.now(), f = () => { const k = clamp((performance.now() - t0) / s / 1000); y = lerp(from, to, k * k * (3 - 2 * k)); k < 1 ? requestAnimationFrame(f) : r() }; f() })
    talk('下缸。浸一道，出来喘口气，再浸一道。'); const LINE = ['', '绿的？莫慌。它要见风。', '天青。早上的天。', '缸青。', '深了。还浸？', '这个蓝，下雨前有。', '快看不见花了。', '夜里的天。够了。']
    for (;;) {
      const i = await btns(...(st.d >= 7 ? [] : [[st.d ? '再浸一道' : '浸下去', 0, '.blue']]), ...(st.d ? [['够了，拆线', 1]] : [])); if (auto && st.d >= 3 || i === 1) break
      bot.replaceChildren(); act = key = null; ui.snd('dip'); audio.sfx('splash', { vol: .35, rate: .7 }); await ease(0, 1, .7); await wait(1); st.d++; ox = 0; audio.sfx('drip', { vol: .6 }); await ease(1, 0, .8); talk(LINE[st.d]); await wait(1.15); bot.replaceChildren(h('p', `${st.d} 道　${DIPS[st.d][0]}`)); await wait(.55)
    }
    }
    // ── 4 拆线 ──
    const full = paintCloth(st, 640); let cut = 0, open = 0; const n = K.length; act = null; key = null; talk('拆吧。慢点，莫剪到布。'); bot.replaceChildren(h('p', '点一下，拆一道'))
    await new Promise(res => {
      const snip = e => { if (cut >= n) return; cut++; audio.sfx('timing_good', { vol: .3, rate: .8 + cut * .12 }); ui.snd('cloth', { vol: .5, rate: 1.3 }); if (cut >= n) setTimeout(res, fast ? 0 : 350) }
      act = e => { if (e?.repeat) return; snip() }; if (auto) { const id = setInterval(() => { snip(); if (cut >= n) clearInterval(id) }, fast ? 2 : 250) }
      loop(() => { const [g, W, H] = size(); bundle(g, W, H, { c: colAt(), wet: st.d, t: st.t, w: wrap, K, nw, cut }) })
    })
    act = null; bot.replaceChildren(); audio.sfx('cloth', { vol: .9 }); audio.sfx('skill_flower', { vol: .35 }); const t0 = performance.now()
    loop(() => { const [g, W, H] = size(); open = fast ? 1 : clamp((performance.now() - t0) / 1500); const k = 1 - (1 - open) ** 3, s = Math.min(W * .9, H * .94) * (.3 + .7 * k); flutter(g, full, W / 2, H / 2, s, (1 - k) * 1.2 + .05, performance.now() / 1000) })
    await wait(1.7)
    const quip = st.t < .4 ? '颜色跑进去了。像起雾。' : st.d <= 1 ? '淡。像没睡醒。' : st.d >= 6 ? '深。你在想事情。' : st.p === 'suibian' ? '说不出来是什么。好看。' : st.t > .85 ? '紧。白是白，蓝是蓝。' : '边上毛毛的。好看。'; if (!part) talk(quip); else say.replaceChildren()
    const dt = new Date(), rec = { p: st.p, t: +st.t.toFixed(2), d: st.d, s: st.s, ch: S.ch, at: dt.getTime(), q: quip }
    const r = part ? 0 : await btns(['挂起来', 0, '.blue'], ['再扎一块', 1]); if (part) { story = null; await wait(.6) } S.cloths = [...(S.cloths || []), rec].slice(-12); S.flags.cloth_n = (S.flags.cloth_n || 0) + 1
    return { score: st.t, rec, again: r === 1 && !auto }
  } finally { alive = false; cancelAnimationFrame(raf); pop(); vw.removeEventListener('pointerdown', dn); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); el.classList.add('bye'); setTimeout(() => el.remove(), 500) }
}

/** 扎好的布团：底下散着的布，上头一个个揪起来的小包，缠着线 */
function bundle(g, W, H, { c, t, w, K, nw, dy = 0, cut = 0, wet }) {
  const s = Math.min(W, H * 1.35), ox = (W - s) / 2, r = rng(12); g.save(); g.translate(ox, dy + H * .04); g.lineJoin = 'round'; g.lineCap = 'round'
  g.fillStyle = c; g.strokeStyle = '#1c1a1a'; g.lineWidth = 3; g.beginPath(); const P = []; for (let i = 0; i <= 26; i++) { const a = i / 26 * Math.PI * 2; P.push([s * (.5 + Math.cos(a) * (.36 + .025 * Math.sin(a * 7) + r() * .012)), H * (.6 + Math.sin(a) * (.23 + .03 * Math.sin(a * 5)))]) } P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); g.stroke()
  g.strokeStyle = 'rgba(28,26,26,.28)'; g.lineWidth = 1.8; for (const [x, y, R] of K) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + r(); g.beginPath(); g.moveTo(s * x + Math.cos(a) * s * R * .4, H * (y + .12) + Math.sin(a) * s * R * .25); g.quadraticCurveTo(s * x + Math.cos(a) * s * R * .8, H * (y + .13) + Math.sin(a) * s * R * .5, s * x + Math.cos(a + .2) * s * R * 1.35, H * (y + .14) + Math.sin(a + .2) * s * R * .8); g.stroke() }
  K.forEach(([x, y, R], i) => {
    const cx = s * x, by = H * (y + .14), hh = s * R * 1.5, rr = s * R * (.55 - .16 * t), un = i < cut, pr = clamp(w / 3 - i * .4) ; g.fillStyle = c; g.strokeStyle = '#1c1a1a'; g.lineWidth = 2.8
    if (un) { g.beginPath(); g.ellipse(cx, by - hh * .1, rr * 1.7, hh * .3, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(243,239,226,.9)'; for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28; g.beginPath(); g.ellipse(cx + Math.cos(a) * rr * .9, by - hh * .1 + Math.sin(a) * hh * .15, rr * .3, 3, a, 0, 7); g.fill() } return }
    g.beginPath(); g.moveTo(cx - rr * 1.2, by); g.bezierCurveTo(cx - rr * .5, by - hh * .35, cx - rr * 1.15, by - hh * .8, cx - rr * .3, by - hh); g.quadraticCurveTo(cx, by - hh * 1.12, cx + rr * .35, by - hh * .98); g.bezierCurveTo(cx + rr * 1.15, by - hh * .8, cx + rr * .5, by - hh * .35, cx + rr * 1.2, by); g.closePath(); g.fill(); g.stroke()
    const m = Math.round(nw * pr); g.strokeStyle = wet ? '#b8c7d2' : '#c8402f'; g.lineWidth = Math.max(2, s * R * .055); for (let k = 0; k < m; k++) { const yy = by - hh * (.16 + k * .055), q = rr * (.78 - .22 * t + (k % 2) * .04); g.beginPath(); g.moveTo(cx - q, yy + 2); g.quadraticCurveTo(cx, yy + 6, cx + q, yy - 3); g.stroke() }
  }); g.restore()
}
function vat(g, W, H, y) {
  const w = W * .82, x = (W - w) / 2; g.lineWidth = 3.2; g.strokeStyle = '#1c1a1a'
  const q = g.createLinearGradient(0, y, 0, y + H * .1); q.addColorStop(0, '#24466f'); q.addColorStop(1, '#142c4c'); g.fillStyle = q; g.beginPath(); g.ellipse(W / 2, y + H * .05, w / 2 - 8, H * .06, 0, 0, 7); g.fill(); g.stroke()
  g.fillStyle = 'rgba(150,110,170,.55)'; const r = rng(4), t = performance.now() / 1000; for (let i = 0; i < 26; i++) { const a = r() * 6.28 + t * .06, d = Math.sqrt(r()); g.beginPath(); g.ellipse(W / 2 + Math.cos(a) * d * (w / 2 - 26), y + H * .05 + Math.sin(a) * d * H * .042, 5 + r() * 12, 2 + r() * 3, 0, 0, 7); g.fill() }
  g.fillStyle = '#8a5f3c'; g.beginPath(); g.moveTo(x, y + H * .05); g.quadraticCurveTo(W / 2, y + H * .185, x + w, y + H * .05); g.lineTo(x + w - 18, H + 6); g.lineTo(x + 18, H + 6); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(28,26,26,.5)'; g.lineWidth = 2; for (let i = 1; i < 11; i++) { const X = x + w * i / 11, dip = Math.sin(i / 11 * Math.PI) * H * .067; g.beginPath(); g.moveTo(X, y + H * .05 + dip); g.lineTo(lerp(X, W / 2, .05), H); g.stroke() }
}
/** 抖开的布：竖条切片错位，像被风吹着 */
export function flutter(g, img, x, y, s, amp, t) { const n = 40; g.save(); g.translate(x - s / 2, y - s / 2); g.shadowColor = 'rgba(30,20,10,.35)'; g.shadowBlur = 0; for (let i = 0; i < n; i++) { const u = i / n, o = Math.sin(u * 7 + t * 2.4) * s * .035 * amp * 4 * (.3 + u); g.drawImage(img, u * img.width, 0, img.width / n + 1, img.height, u * s, o, s / n + .8, s); const sh = Math.cos(u * 7 + t * 2.4) * amp * 1.6; g.fillStyle = sh > 0 ? `rgba(255,255,255,${Math.min(.3, sh * .3)})` : `rgba(8,20,40,${Math.min(.35, -sh * .35)})`; g.fillRect(u * s, o, s / n + .8, s) } g.restore() }

/** 翻看扎过的布 */
export async function gallery(game) {
  const L = [...(S.cloths || [])].reverse(); if (!L.length) return; css(); let i = 0
  const { ui } = game, cv = h('canvas'), cap = h('div.cp'), el = h('div.mini.dyew', h('div.lift', h('div.pn.sheet', h('div.vw', cv), cap, h('div.bt0', h('button.btn', { onclick: () => go(-1) }, '前一块'), h('button.btn.blue', { onclick: () => done() }, '放回去'), h('button.btn', { onclick: () => go(1) }, '后一块'))))); ui.root.append(el); let img, alive = true, done; const over = new Promise(r => done = r)
  const go = d => { i = (i + d + L.length) % L.length; const c = L[i], D = new Date(c.at); img = paintCloth(c, 512); cap.textContent = `${D.getMonth() + 1} 月 ${D.getDate()} 日。${PATS[c.p]}。${DIPS[c.d][0]}，${c.d} 道。${c.q}`; ui.snd('cloth') }; go(0)
  const pop = ui.layer('mini', { key: k => { if (k === 'left') go(-1); else if (k === 'right') go(1); else if (k === 'ok' || k === 'back') done() } })
  const f = () => { if (!alive) return; const r = cv.parentElement.getBoundingClientRect(), D = Math.min(2, devicePixelRatio || 1); cv.width = r.width * D; cv.height = r.height * D; const g = cv.getContext('2d'); g.scale(D, D); flutter(g, img, r.width / 2, r.height / 2, Math.min(r.width, r.height) * .92, .06, performance.now() / 1000); requestAnimationFrame(f) }; f(); if (game.opts.autoplay) setTimeout(done, 20)
  await over; alive = false; pop(); el.classList.add('bye'); setTimeout(() => el.remove(), 500)
}

let styled = false
function css() {
  if (styled) return; styled = true
  document.head.append(h('style', { html: `
.dyew{display:grid;place-items:center;background:rgba(24,18,12,.42)}.dyew .pn{width:min(560px,96vw);height:min(660px,94vh);display:flex;flex-direction:column;padding:16px 18px 14px;gap:8px}
.dyew .sy{flex:none;display:flex;align-items:center;gap:10px;min-height:50px;font-size:20px}.dyew .sy .hd{width:48px;height:48px;border-radius:50%;overflow:hidden;background:#e6d9bd;flex:none}.dyew .sy b{color:var(--indigo)}
.dyew .vw{flex:1;min-height:0;position:relative;background:#ece0c4;box-shadow:inset 0 0 0 1.5px rgba(28,26,26,.3);cursor:pointer;overflow:hidden}.dyew .vw canvas{width:100%;height:100%;display:block}
.dyew .bt0{flex:none;min-height:58px;display:flex;justify-content:center;align-items:center;gap:14px;flex-wrap:wrap}.dyew .bt0 p{margin:0;font-weight:700;color:#5a4a36}.dyew .cp{text-align:center;line-height:1.5}
.dyew .gr{position:absolute;inset:10px;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:1fr 1fr;gap:10px}.dyew .pt{pointer-events:auto;display:flex;flex-direction:column;align-items:center;gap:2px;min-height:0;background:#f7f0df;padding:7px;box-shadow:0 0 0 1.5px rgba(28,26,26,.45);text-align:center}.dyew .pt canvas{flex:1;min-height:0;width:100%!important;height:auto!important;object-fit:cover}.dyew .pt:active{transform:scale(.97)}
@media(max-height:520px){.dyew .pn{width:min(760px,96vw);padding:8px 14px}.dyew .sy{min-height:40px}.dyew .sy .hd{width:38px;height:38px}.dyew .bt0{min-height:50px}.dyew .gr{grid-template-columns:repeat(6,1fr);grid-template-rows:1fr}}` }))
}
