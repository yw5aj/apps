// 第三章里"轮到玩家动手"的几小段：集体发呆、对着太阳照信、念那句"收到"、栏杆上的三页纸、半个鸡蛋。
// 都是盖在画面上的轻东西；快进/自动播放时一律自己过，不会卡住剧情
import { THREE, S, G, sfx, tween, clamp } from './_ch3.js'
import { h } from '../ui/dom.js'

const CSS = `
.c3m{position:absolute;z-index:30;pointer-events:none;color:#1c1a1a;font-family:WenKai,serif}
.c3m.full{inset:0;pointer-events:auto;touch-action:none}
.fd-bar{left:50%;top:calc(64px + var(--st));transform:translateX(-50%);width:min(330px,86vw);background:var(--tx-paper),#173142;color:#f3ecdc;padding:12px 18px 13px;border:3px solid #1c1a1a;text-align:center;animation:rise .4s both}
.fd-bar .t{font-size:15px;letter-spacing:.2em;opacity:.85}.fd-bar .n{font-size:46px;font-weight:700;line-height:1.15;color:#e6b655;font-variant-numeric:tabular-nums}
.fd-bar .b{height:8px;background:#ffffff22}.fd-bar .b i{display:block;height:100%;background:#e6b655;transition:width .25s}.fd-bar .m{min-height:1.5em;font-size:16px;margin-top:7px}
.fd-bar.bad{animation:fdbad .26s}.fd-bar.bad .n{color:#e2614e}@keyframes fdbad{30%{transform:translateX(calc(-50% - 7px))}70%{transform:translateX(calc(-50% + 6px))}}
.fd-msg{left:50%;bottom:calc(16% + var(--sb));transform:translateX(-50%);width:min(340px,88vw);pointer-events:auto;background:#f7f4ec;border-radius:16px;padding:12px 16px;box-shadow:0 8px 26px #0008;display:flex;align-items:center;gap:12px;animation:rise .35s both}
.fd-msg b{flex:1;font-weight:400;font-size:17px;line-height:1.45}.fd-msg small{display:block;font-size:13px;color:#7a7366}.fd-msg button{font:700 18px WenKai,serif;color:#f3ecdc;background:#3f8f5a;border:0;border-radius:10px;padding:10px 18px;min-height:46px;cursor:pointer}
.ys{left:0;top:0;font-weight:700;font-size:40px;color:#e6b655;-webkit-text-stroke:6px #1c1a1a;paint-order:stroke fill;font-variant-numeric:tabular-nums;will-change:transform}.ys.hot{color:#f0705a}
.ll{background:radial-gradient(circle at 50% 24%,#ffd98a00,#1a0f0899 70%);opacity:0;transition:opacity .7s}
.ll .sun{position:absolute;left:50%;top:40%;width:120vmin;height:120vmin;margin:-60vmin;border-radius:50%;background:radial-gradient(circle,#fff6d8 0 12%,#ffd98acc 26%,#ffb45a55 48%,#ffb45a00 70%)}
.ll .pg{position:absolute;left:50%;top:26%;width:min(430px,84vw);aspect-ratio:1.28;margin-left:calc(min(430px,84vw)/-2);background:var(--tx-paper),#f6efdd;box-shadow:0 14px 40px #0009;will-change:transform,filter}
.ll .pg::after{content:'';position:absolute;inset:0;background:radial-gradient(circle at 50% 42%,#fff3c4 0,#ffdc8acc 34%,#ffc46a44 70%,#ffc46a00);opacity:var(--k,0);mix-blend-mode:multiply}.ll svg{position:absolute;inset:0;width:100%;height:100%}.ll .tip{position:absolute;left:0;right:0;bottom:calc(11% + var(--sb));text-align:center;color:#f8f1df;font-size:18px;letter-spacing:.2em;text-shadow:0 1px 5px #000;transition:opacity .5s}
.sh{left:50%;top:calc(7% + var(--st));transform:translateX(-50%) rotate(-1.2deg);width:min(340px,82vw);background:#f4f2ec;border:9px solid #1c1a1a;border-radius:26px;padding:12px 15px 14px;box-shadow:0 16px 44px #000a;animation:rise .5s both;transition:opacity .5s}
.sh .hd{font-size:14px;color:#6d675c;display:flex;justify-content:space-between;border-bottom:1.5px solid #1c1a1a22;padding-bottom:6px;margin-bottom:6px}.sh .r{font-size:13px;line-height:1.7;color:#a29b8d;display:flex;justify-content:space-between}
.sh .me{margin-top:8px;padding:10px 12px;background:#fff;border:2px solid #1f3a5f;border-radius:10px;font-size:15px;line-height:1.5}.sh .me i{font-style:normal;color:#6d675c;display:flex;justify-content:space-between;font-size:14px}.sh .me b{display:block;font-size:34px;letter-spacing:.12em;line-height:1.3;filter:blur(7px);transition:filter .9s}.sh.read .me b{filter:none}
.sh button,.c3btn{pointer-events:auto;display:block;margin:12px auto 0;font:700 22px WenKai,serif;letter-spacing:.3em;text-indent:.3em;color:#f3ecdc;background:var(--tx-paper),#c8402f;border:3px solid #1c1a1a;padding:8px 34px 9px;min-height:50px;cursor:pointer;animation:appear .8s .5s both}
.ub{left:50%;bottom:calc(9% + var(--sb));transform:translateX(-50%);width:min(350px,88vw);background:#e9e7e1;border:9px solid #1c1a1a;border-radius:24px;padding:14px;box-shadow:0 16px 44px #000a;pointer-events:auto;animation:rise .45s both;transition:opacity .5s}.ub .q{font-size:17px;background:#fff;border-radius:4px 14px 14px;padding:8px 13px;display:inline-block}.ub .q small{display:block;font-size:13px;color:#7a7366}
.ub .in{background:#fff;border-radius:8px;margin-top:14px;padding:8px 13px;font-size:24px;min-height:1.9em;letter-spacing:.1em}.ub .in u{display:inline-block;width:2px;height:1.1em;background:#3f8f5a;vertical-align:-.15em;animation:cbl 1s steps(2) infinite}@keyframes cbl{50%{opacity:0}}
.ub .bs{display:flex;gap:10px;justify-content:flex-end;margin-top:10px}.ub button{font:700 18px WenKai,serif;border:0;border-radius:9px;min-height:46px;padding:0 22px;cursor:pointer;background:#cfcabd;color:#1c1a1a}.ub .go{background:#3f8f5a;color:#f3ecdc;transition:opacity .4s}.ub.nope .go{animation:nope .3s}@keyframes nope{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.murmur{left:0;right:0;top:27%;text-align:center;color:#e8eefc;font-size:21px;letter-spacing:.22em;text-shadow:0 0 14px #0a1434,0 1px 4px #0a1434;opacity:0;transition:opacity 1.6s;z-index:12}
@media (max-height:520px){.fd-bar{top:8px;padding:6px 16px}.fd-bar .n{font-size:32px}.sh{top:8px;left:50%;padding:7px 14px 8px;border-width:6px}.sh .r:nth-of-type(-n+3){display:none}.sh .me{margin-top:3px;padding:4px 12px}.sh .me b{font-size:25px}.sh button{margin-top:6px;min-height:40px;padding:3px 30px}.ll .pg{top:11%;width:min(400px,86vh);margin-left:calc(min(400px,86vh)/-2)}.ll .tip{bottom:5%}.murmur{top:20%}.ub{bottom:4%;padding:9px 14px}.ub .in{margin-top:7px;font-size:20px;padding:4px 12px}.fd-msg{bottom:8%}}
`
const css = () => { if (!document.getElementById('c3m-css')) document.head.append(h('style', { id: 'c3m-css' }, CSS)) }
const quick = g => g.opts.fast || g.skipping()
/** 等一个条件；快进时立刻放行 */
const until = (g, ok, max = 60) => new Promise(r => { let t = 0; const iv = setInterval(() => { t += .05; if (ok() || t > max || quick(g)) { clearInterval(iv); r() } }, 50) })

// ───── 集体发呆：什么都不做就能赢，难就难在这儿 ─────
export async function fadaiGame(g) {
  if (quick(g)) return; css()
  const n = h('div.n', '40'), bar = h('i'), m = h('div.m', '什么都别碰'), box = h('div.c3m.fd-bar', h('div.t', '松弛感　实时'), n, h('div.b', bar), m), veil = h('div.c3m.full')
  g.ui.root.append(veil, box); let v = 40, bad = 0, over = false, msg = null, t = 0
  const LINES = ['动了。扣八分', '您在看分数。扣八分', '您在想还剩几秒。扣八分', '您在努力。扣八分', '……扣八分']
  const ding = (k, s) => { v = Math.max(0, v - k); bad++; m.textContent = s; box.classList.remove('bad'); void box.offsetWidth; box.classList.add('bad'); sfx('ui_error', { vol: .5 }) }
  const touch = () => { if (!over && t > .9) ding(8, LINES[Math.min(4, bad)]) }
  veil.addEventListener('pointerdown', touch); const pop = g.ui.layer('mini', { key: () => { touch(); return true } })
  const T = 11.5
  await new Promise(res => { let last = performance.now(); const iv = setInterval(() => {
    const now = performance.now(), dt = Math.min(.2, (now - last) / 1000); last = now; t += dt; v = Math.min(94, v + dt * (v < 80 ? 6.2 : 2.6)); n.textContent = Math.round(v); bar.style.width = v + '%'
    // 三秒半的时候，手机来了一条
    if (!msg && t > 3.4) { sfx('phone_buzz'); msg = h('div.c3m.fd-msg', h('b', h('small', '老K'), '@周一 在吗'), h('button', { onclick: e => { e.stopPropagation(); if (msg.did) return; msg.did = 1; ding(30, '您回得真快。扣三十分'); msg.remove() } }, '收到')); g.ui.root.append(msg); setTimeout(() => { if (!msg.did) { msg.style.transition = 'opacity .6s'; msg.style.opacity = 0; setTimeout(() => msg.remove(), 600); if (!over) m.textContent = '' } }, 4600) }
    if (t >= T || quick(g)) { clearInterval(iv); res() } }, 60) })
  over = true; msg?.remove(); S.flags.fadai_score = Math.round(v); sfx(bad ? 'timing_miss' : 'timing_perfect')
  m.textContent = !bad ? '审计员翻回去查了一遍监控' : msg?.did ? '备注：人在，手不在' : '备注：建议再放松得用力一点'
  await g.hold(2.4); pop(); box.style.transition = 'opacity .3s'; box.style.opacity = 0; veil.remove(); setTimeout(() => box.remove(), 320)
}
/** 阿云头顶的分数一直往上跳，跳过一百 */
export async function yunScore(g) {
  if (quick(g)) return; css(); const a = g.stage.find('ayun'); if (!a) return
  const e = h('div.c3m.ys', '88'); g.ui.root.append(e); let v = 88, i = 0; const off = g.eng.onUpdate(() => { const p = g.eng.project({ x: a.x, y: a.obj.position.y + 1.95, z: a.z }); e.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-50%) scale(${1 + Math.max(0, .35 - (performance.now() - i) / 500)})` })
  for (const [to, w] of [[95, .5], [98, .5], [100, .8], [104, .5]]) { await g.wait(w); v = to; e.textContent = v; e.classList.toggle('hot', v > 100); i = performance.now(); sfx(v > 100 ? 'timing_perfect' : 'timing_good', { vol: .5, rate: .8 + (v - 88) * .035 }) }
  setTimeout(() => { e.style.transition = 'opacity .8s'; e.style.opacity = 0; setTimeout(() => { off(); e.remove() }, 800) }, 3600)
}

// ───── 信纸举起来，对着太阳 ─────
export async function letterLight(g) {
  if (quick(g)) return; css()
  // 擦掉的草稿：看得出是几行字，看不全
  const ghost = [['工作辞了，也', 58, 72], ['上回电话里我', 40, 106], ['要是回来住几天', 66, 196], ['你妈腌的', 50, 228]], R = (i => () => (i = (i * 9301 + 49297) % 233280) / 233280)(7)
  const G2 = ghost.map(([s, x, y]) => `<text x="${x}" y="${y}">${s}</text>` + Array.from({ length: 5 }, () => { const a = x - 12 + R() * 150, b = y - 16 + R() * 18; return `<path d="M${a} ${b}l${40 + R() * 46} ${-7 + R() * 12}" stroke="#f6efdd" stroke-width="${4 + R() * 6}" opacity=".62"/>` }).join('')).join('')
  const pg = h('div.pg', { html: `<svg viewBox="0 0 330 258"><g class="gh" font-family="WenKai,serif" font-size="21" fill="#4f4a46" opacity="0" style="filter:blur(.5px)" stroke-linecap="round">${G2}</g><text x="30" y="153" font-family="WenKai,serif" font-weight="700" font-size="22" fill="#1c1a1a">没什么事，就是想起你了。</text></svg>` })
  const tip = h('div.tip', '按住，举起来'), sun = h('div.sun'), el = h('div.c3m.full.ll', sun, pg, tip); g.ui.root.append(el); void el.offsetWidth; el.style.opacity = 1; sfx('page')
  let k = 0, held = false, idle = 0, over = false; const gh = pg.querySelector('.gh'), down = v => () => { held = v }
  el.addEventListener('pointerdown', down(true)); const ups = ['pointerup', 'pointercancel'].map(t => { const f = down(false); addEventListener(t, f); return () => removeEventListener(t, f) })
  const pop = g.ui.layer('mini', { repeat: true, key: q => { if (q === 'ok' || q === 'up') held = true; return true }, keyup: () => { held = false } })
  const draw = () => { pg.style.transform = `translateY(${(1 - k) * 34}vh) rotate(${(1 - k) * 5 - 1.5}deg)`; pg.style.filter = `brightness(${.74 + k * .26}) sepia(${(1 - k) * .15})`; sun.style.opacity = .35 + k * .65; pg.style.setProperty('--k', k.toFixed(2)); gh.setAttribute('opacity', (Math.max(0, k - .45) / .55 * .9).toFixed(3)); tip.style.opacity = held || k > .5 ? 0 : 1 }; draw()
  await new Promise(res => { let last = performance.now(); const iv = setInterval(() => { const n = performance.now(), dt = Math.min(.1, (n - last) / 1000); last = n; idle += held ? 0 : dt; k = clamp(k + dt * (held ? .5 : idle > 7 ? .3 : k > .98 ? 0 : -.35)); draw(); if (k >= 1 || quick(g)) { clearInterval(iv); res() } }, 30) })
  over = true; void over; tip.style.opacity = 0; await g.hold(2.6); pop(); ups.forEach(f => f()); el.style.opacity = 0; setTimeout(() => el.remove(), 750)
}

// ───── 那张截图 ─────
let shot = null
export function shotOpen(g) {
  if (g.opts.fast) return; css(); shotClose()
  shot = h('div.c3m.sh', h('div.hd', h('span', '超时申诉'), h('span', '粤海二站')), ...[1, 2, 3].map(i => h('div.r', h('span', ['第一次', '第二次', '第三次'][i - 1]), h('span', '系统自动回复'))), h('div.r', h('span', '……'), h('span', '第十次　系统自动回复')), h('div.me', h('i', h('span', '第十一次'), h('span', '02:14')), h('div', '算法策略　周逸'), h('b', '收到')))
  g.ui.root.append(shot); sfx('page')
}
/** 让玩家自己把那两个字念出来 */
export async function shotRead(g) {
  if (!shot) return; if (quick(g) || g.opts.autoplay) { shot.classList.add('read'); return }
  let ok = false; const b = h('button', { onclick: () => { ok = true } }, '念'); shot.append(b); const pop = g.ui.layer('mini', { key: k => { if (k === 'ok') ok = true; return true } })
  const born = performance.now(); await until(g, () => ok && performance.now() - born > 500, 600); pop(); b.remove(); shot.classList.add('read'); await g.hold(1)
}
export function shotClose() { const s = shot; shot = null; if (!s) return; s.style.opacity = 0; setTimeout(() => s.remove(), 520) }

// ───── 输入框里的「收到」：自己一个字一个字删掉 ─────
export async function unsend(g) {
  if (quick(g) || g.opts.autoplay) return; css()
  const L = ['收', '到'], tx = h('span', '收到'), cur = h('u'), del = h('button.del', { onclick: () => rub() }, '删'), send = h('button.go', { onclick: () => no() }, '发送'), el = h('div.c3m.ub', h('div.q', h('small', '老K'), '@周一 看到回一下'), h('div.in', tx, cur), h('div.bs', del, send)); g.ui.root.append(el); let no_ = 0
  const rub = () => { if (!L.length) return; L.pop(); tx.textContent = L.join(''); sfx('keyboard', { vol: .7, rate: L.length ? 1 : .85 }) }, no = () => { sfx('ui_error', { vol: .3 }); el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); if (++no_ > 2) send.style.opacity = .35 }
  const pop = g.ui.layer('mini', { key: k => { if (k === 'back' || k === 'left' || k === 'ok') rub(); return true } }); await until(g, () => !L.length, 600); await g.hold(1.3); pop(); el.style.opacity = 0; setTimeout(() => el.remove(), 520)
}

// ───── 栏杆上的三页纸，一只纸风车压着 ─────
export function pagesDrop(g, p) {
  const o = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#f6f0de', roughness: .9, side: THREE.DoubleSide })
  for (let i = 0; i < 3; i++) { const q = new THREE.Mesh(new THREE.PlaneGeometry(.34, .24).rotateX(-Math.PI / 2), m); q.position.y = .012 * i; q.rotation.y = (i - 1) * .22; q.castShadow = true; o.add(q) }
  const s = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .42, 5).rotateZ(1.45), new THREE.MeshStandardMaterial({ color: '#caa06a' })); s.position.y = .05; o.add(s)
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.ConeGeometry(.055, .16, 3).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: i % 2 ? '#f3d9b0' : '#d2452f', side: THREE.DoubleSide })); const a = i * 1.571; b.position.set(-.2 + Math.cos(a) * .09, .06, Math.sin(a) * .09); b.rotation.y = a; o.add(b) }
  o.scale.setScalar(1.25); o.position.set(p.x, p.y, p.z); (g.eng.mapRoot || g.eng.scene).add(o); sfx('page', { vol: .6 }); return o
}

// ───── 碗盖上的半个鸡蛋 ─────
let egg = null
export function eggPut(g, p, onLid) {
  egg?.removeFromParent(); egg = new THREE.Group(); const M = (c, r = .6) => new THREE.MeshStandardMaterial({ color: c, roughness: r })
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(.17, .12, .05, 20), M('#3f6f8f', .4)); lid.position.y = .025; const e = new THREE.Mesh(new THREE.SphereGeometry(.1, 18, 10, 0, 6.283, 0, 1.571).scale(1, .55, .8), M('#fffaf0', .4)); e.position.y = .05; const y = new THREE.Mesh(new THREE.SphereGeometry(.045, 14, 8), M('#f2a72e', .35)); y.scale.y = .5; y.position.set(0, .1, .01)
  const yolk = new THREE.Group(); yolk.add(e, y); if (onLid) yolk.scale.setScalar(.72); else egg.add(lid); egg.add(yolk); egg.userData.food = yolk; egg.traverse(q => { q.castShadow = true }); egg.position.set(p.x, g.eng.nav.heightAt(p.x, p.z) + .02, p.z); (g.eng.mapRoot || g.eng.scene).add(egg)
  const x0 = p.fx ?? p.x - .5, y0 = egg.position.y; return tween(1, k => { egg.position.x = x0 + (p.x - x0) * k; if (onLid) egg.position.y = y0 + Math.sin(k * Math.PI) * .14 + (1 - k) * .3 })   // 盖子早就搁在那儿了，只夹过去半个鸡蛋
}
export function eggGone() { if (egg?.userData.food) egg.userData.food.visible = false }

/** 走在雪里，心里自己冒出来的一句 */
export function murmur(g, text) { if (g.opts.fast) return; css(); const e = h('div.c3m.murmur', text); g.ui.root.append(e); void e.offsetWidth; e.style.opacity = .92; setTimeout(() => { e.style.opacity = 0; setTimeout(() => e.remove(), 1700) }, 3600) }
void G
