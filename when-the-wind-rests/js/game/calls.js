// 通用 !call 演出（盖在画面上的、不依赖具体地图的）。跟某张地图绑定的写在那张地图模块的 calls:{}，同名时地图的优先。
// 写法：registerCall('名字', async (game, ...参数) => {...})。小游戏模块也可以在这里 import 登记。
import { h, wait, rng, canvas2d, svg } from '../ui/dom.js'
import { postmark, ornamentEl, portraitEl } from '../ui/artkit.js'
import { CATS } from '../ui/codex.js'

export default function (game) {
  const C = game.registerCall
  C('zhouyi_postbag', g => { g.setOutfit('postbag'); g.ui.snd('confirm') })
  C('redlight_map_open', redlightOpen); C('redlight_map_close', redlightClose)
  C('env_show', envShow); C('env_hide', envHide); C('p0_card', p0Card)
  C('to_title', g => { const go = () => { if (g.story.running) return void setTimeout(go, 60); if (!g.opts.fast && !g.opts.autoplay) g.toTitle(false) }; setTimeout(go, 60) })          // 全剧终：回到标题。再点"继续"，就在铺子门口，随便走
  C('postcard_front', postcard); C('credits', credits)
}

// ---------- 第一章：那封退了十回的信，搁在眼前让人看清楚 ----------
// 对白念到"收件人正忙"，戳就一个一个砸上去；!call env_hide 收走
let env0 = null
function envShow(g, id = 'zhouyi') {
  envHide(g, true); const e = g.ui.envelope(id), el = h('div.envpeek', e), rets = [...e.querySelectorAll('.ret')]; for (const r of rets) r.style.visibility = 'hidden'
  g.ui.root.append(el); g.ui.snd('paper'); let seen = g.ui.dialog.log.length, said = 0, n = 0
  const hit = k => { for (let i = 0; i < k && n < rets.length; i++) { const r = rets[n++]; setTimeout(() => { r.style.visibility = ''; r.animate([{ scale: 2.1, opacity: 0 }, { scale: .94, opacity: 1, offset: .7 }, { scale: 1 }], 190); g.ui.snd('stamp', { vol: .5, rate: .9 + Math.random() * .2 }) }, g.opts.fast ? 0 : i * 170) } }
  const id0 = setInterval(() => { const L = g.ui.dialog.log; for (; seen < L.length; seen++) if (/收件人正忙/.test(L[seen].text)) hit([2, 3, 9][Math.min(2, said++)]) }, 80)
  env0 = { el, id0 }
}
function envHide(g, quiet) { if (!env0) return; clearInterval(env0.id0); const { el } = env0; env0 = null; el.classList.add('bye'); setTimeout(() => el.remove(), 500); if (!quiet) g.ui.snd('paper') }

// ---------- 序章：关不掉的 P0 工单 ----------
function p0Card(g) {
  const row = (a, b) => h('div.r', h('span', a), h('b', b))
  return g.ui.card('.p0', h('div.lift', h('div.p0b', h('div.hd', h('b', 'P0'), h('span', '异常工单　订单 #0000001')), h('div.bd', row('状态', '已配送 3650 天，未签收'), row('寄件人', '周逸'), row('收件人', '周逸'), row('寄出地', '大理·有信慢递'), row('处理要求', '收件人本人到场')), h('div.ft', h('i', '转派'), h('i', '关闭')))), { minMs: 900, hint: '轻点继续' })
}

// ---------- 第四章：油纸上的红绿灯 ----------
// 大鹏讲一个路口，纸上就多一盏灯。跟着对白走：盯着对话记录里的关键词，不用改剧本
let red = null
const PTS = [[94, 420], [150, 420], [150, 330], [262, 318], [262, 226], [372, 214], [372, 120], [498, 108]]
function redlightOpen(g) {
  redlightClose(g, true)
  const el = h('div.redmap', h('div.lift', svg(`<svg viewBox="0 0 560 480"><defs><radialGradient id="oil"><stop offset="0" stop-color="#a87a30" stop-opacity=".34"/><stop offset=".8" stop-color="#a87a30" stop-opacity=".2"/><stop offset="1" stop-color="#a87a30" stop-opacity="0"/></radialGradient></defs>
    <path d="M12 20L180 9 356 18 548 8 541 160 552 318 544 470 372 462 190 473 9 466 17 300 8 150Z" fill="#e9d7ae"/><path d="M12 20L180 9 356 18 548 8 541 160 552 318 544 470 372 462 190 473 9 466 17 300 8 150Z" fill="none" stroke="#8a6a38" stroke-width="2"/>
    <path d="M185 10L190 472M10 238L550 232" stroke="#b7975c" stroke-width="1.6" opacity=".6"/><circle cx="440" cy="380" r="62" fill="url(#oil)"/><circle cx="112" cy="96" r="40" fill="url(#oil)"/><circle cx="330" cy="60" r="26" fill="url(#oil)"/>
    <path class="way" d="M${PTS.map(p => p.join(' ')).join('L')}" fill="none" stroke="#1f3a5f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" pathLength="100"/><g class="lts" font-family="WenKai,serif" font-weight="700"></g>
    <g fill="#3a2f22" font-family="WenKai,serif"><path d="M50 408h40v26h-40z" fill="none" stroke="#1f3a5f" stroke-width="3.5"/><path d="M44 410L70 392 96 410" fill="none" stroke="#1f3a5f" stroke-width="3.5"/><text x="70" y="456" text-anchor="middle" font-size="19">站点</text><text x="505" y="86" text-anchor="middle" font-size="19">送到</text></g></svg>`)))
  g.ui.root.append(el)
  const lts = el.querySelector('.lts'), way = el.querySelector('.way'), NS = 'http://www.w3.org/2000/svg', r = rng(41); let seen = g.ui.dialog.log.length, n = 0
  const go = to => { way.style.strokeDashoffset = 100 - to }
  const add = html => { const q = document.createElementNS(NS, 'g'); q.innerHTML = html; q.setAttribute('class', 'pop1'); lts.append(q); g.ui.snd('pen', { vol: .5 }) }
  const light = (x, y, s, dx = 16, dy = -14, big) => add(`<circle cx="${x}" cy="${y}" r="${big ? 13 : 10}" fill="#c8402f" stroke="#1c1a1a" stroke-width="2.6"/><text x="${x + dx}" y="${y + dy}" font-size="${big ? 38 : 25}" fill="#c8402f">${s}</text>`)
  const CUES = [
    [/四十秒/, () => { go(20); light(150, 420, 40, 16, 26) }], [/五十五/, () => { go(38); light(150, 330, 55, -40, -16) }],
    [/画了一根甘蔗/, () => add('<path d="M196 372L214 296M200 354l11 3M204 338l11 3M208 322l11 3" stroke="#5d7a52" stroke-width="6" stroke-linecap="round"/><path d="M214 296q12-20 24-14M214 296q-6-20-18-20" stroke="#5d7a52" stroke-width="3" fill="none"/>')],
    [/三十五/, () => { go(58); light(262, 226, 35, -40, -12) }], [/^七十八。/, () => { go(80); light(372, 214, 78, 20, 32, true) }],
    [/四十一个路口/, () => { go(100); for (let i = 0; i < 37; i++) setTimeout(() => { if (!red) return; const x = 36 + r() * 480; let y = 36 + r() * 400; if (x < 170 && y < 165) y += 170; add(`<circle cx="${x}" cy="${y}" r="4.6" fill="#c8402f" stroke="#1c1a1a" stroke-width="1.4"/><text x="${x + 8}" y="${y + 5}" font-size="13" fill="#6a4a30">${20 + r() * 70 | 0}</text>`) }, g.opts.fast ? 0 : i * 90) }],
    [/列了个竖式/, () => add('<g fill="#1f3a5f" font-size="17"><text x="62" y="76">2 3 7 8</text><text x="46" y="98">÷　　4 1</text><path d="M42 108h96" stroke="#1f3a5f" stroke-width="2.4"/></g>')],
    [/等灯五十八秒/, () => add('<text x="64" y="146" font-size="40" fill="#1f3a5f">58</text>')], [/这是我的啊/, () => add('<path d="M50 130c-4-30 78-40 84-10 4 32-80 44-86 8" fill="none" stroke="#c8402f" stroke-width="4" stroke-linecap="round"/>')],
  ]
  const id = setInterval(() => { const L = g.ui.dialog.log; for (; seen < L.length; seen++) while (n < CUES.length && CUES.slice(n).some(([q]) => q.test(L[seen].text))) { const k = CUES.findIndex(([q], i) => i >= n && q.test(L[seen].text)); CUES[k][1](); n = k + 1 } }, 120)
  red = { el, id }; go(4); g.ui.snd('paper')
}
function redlightClose(g, quiet) { if (!red) return; clearInterval(red.id); const { el } = red; red = null; el.classList.add('bye'); setTimeout(() => el.remove(), 600); if (!quiet) g.ui.snd('paper') }

// ---------- 彩蛋：湿掉的明信片（正面） ----------
function postcard(g) {
  const W = Math.min(innerWidth * .9, 560, innerHeight * 1.15), H = W * .68, [c, q] = canvas2d(W, H), k = W / 560, r = rng(77); q.scale(k, k)
  q.fillStyle = '#f3ecdc'; q.fillRect(0, 0, 560, 381); q.save(); q.beginPath(); q.rect(20, 20, 520, 341); q.clip()
  const sky = q.createLinearGradient(0, 20, 0, 200); sky.addColorStop(0, '#8aa0ae'); sky.addColorStop(1, '#d8d4c2'); q.fillStyle = sky; q.fillRect(0, 0, 560, 210)
  for (let j = 0; j < 3; j++) { q.fillStyle = ['#8fa3ad', '#64808c', '#3f5c68'][j]; q.beginPath(); q.moveTo(0, 220); for (let x = 0; x <= 560; x += 34) q.lineTo(x, 130 + j * 26 - r() * 44 - Math.sin(x / 90 + j) * 12); q.lineTo(560, 220); q.fill() }
  q.fillStyle = '#4b7486'; q.fillRect(0, 206, 560, 180); q.strokeStyle = 'rgba(232,240,236,.7)'; for (let i = 0; i < 70; i++) { const y = 212 + r() * 150, x = r() * 560; q.lineWidth = 1 + (y - 206) / 70; q.beginPath(); q.moveTo(x, y); q.lineTo(x + 10 + r() * 40, y); q.stroke() }
  q.strokeStyle = 'rgba(28,38,46,.5)'; q.lineWidth = 1.5; for (let i = 0; i < 130; i++) { const x = r() * 580, y = r() * 360; q.beginPath(); q.moveTo(x, y); q.lineTo(x - 7, y + 22); q.stroke() }
  // 湿痕：把颜色晕开一圈
  for (let i = 0; i < 9; i++) { const x = r() * 560, y = r() * 380, R = 18 + r() * 60, d = q.createRadialGradient(x, y, R * .3, x, y, R); d.addColorStop(0, 'rgba(243,236,220,.34)'); d.addColorStop(.86, 'rgba(243,236,220,.2)'); d.addColorStop(.93, 'rgba(60,80,90,.34)'); d.addColorStop(1, 'rgba(60,80,90,0)'); q.fillStyle = d; q.fillRect(x - R, y - R, 2 * R, 2 * R) }
  q.restore(); q.fillStyle = 'rgba(243,236,220,.9)'; q.font = '700 30px WenKai,serif'; q.fillText('洱海', 44, 64); q.font = '16px WenKai,serif'; q.fillText('雨天', 46, 88)
  g.ui.snd('paper'); return g.ui.card('.pcard', h('div.lift', { style: { transform: 'rotate(-3deg)', animation: 'rise .8s' } }, c), { minMs: 900, hint: '翻过来' })
}

// ---------- 片尾 ----------
async function credits(g) {
  const { ui } = g, line = (a, b) => h('div.cr', h('span', a), h('b', b)), sec = (t, ...k) => h('div.cs', h('h4', t), k)
  const pic = id => { try { return h('div.cp', portraitEl(id, 'smile', 260)) } catch { return null } }
  const roll = h('div.roll', h('div.ct', ornamentEl('title_v', 0, Math.min(300, innerHeight * .5), { light: true, seal: false }) || h('b', '等风停')),
    sec('出场', line('一个请到假的人', '周逸'), line('会算账', '杨小满'), line('来得早', '阿云'), line('从不输', '董阿奶')), pic('xiaoman'),
    sec('签收', line('卖唱，暂停营业', '阿坤'), line('一千种蓝', '杨素芬'), line('睡着了', '陆一鸣'), line('有信', '石骡子')), pic('akun'),
    sec('也在', line('淋着雨', '罗荃'), line('烤乳扇', '大鹏'), line('听主任的', '段三爷'), line('主任', '主任'), line('见过太阳了', '小林')), pic('duansanye'),
    sec(`《${g.S.flags.song || '等风停'}》`, ui.pool('lyric_song').map(t => h('p', t)), h('p', { style: { opacity: .6 } }, '词曲　阿坤　　鼓　阿木（寄来的）')), sec('猫', h('p', CATS.map(c => c.name).join('　'))), sec('没有出场', h('p', '急　尽快　在吗'), h('p', '今晚能给吗')), sec('地点', h('p', '大理　深圳')),
    h('div.cs.last', postmark({ mid: '妥投', size: 120, color: '#f3ecdc', waves: false, rot: -8 }), h('p', '谢谢你来取信。')))
  const el = h('div.mini.cred', roll); ui.root.append(el); g.audio.music('credits', { fade: 2 })
  let over = false, y = innerHeight, sp = 1, last = performance.now(); const born = last
  const pop = ui.layer('mini', { repeat: true, key: k => { if (k === 'back' && performance.now() - born > 2500) over = true; if (k === 'ok') sp = 5 }, keyup: () => { sp = 1 } })
  el.addEventListener('pointerdown', () => { sp = 5 }); for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, () => { sp = 1 })   // 按住快放
  const end = () => -(roll.offsetHeight - innerHeight * .62)
  while (!over && y > end() && !(ui.opts.fast && ui.opts.autoplay)) { await new Promise(requestAnimationFrame); const n = performance.now(), dt = Math.min(50, n - last); last = n; y -= dt * .042 * sp; roll.style.transform = `translateY(${y.toFixed(1)}px)` }
  if (!over) await g.hold(3.5)
  if (g.ui.isBlack && !g.ui.isBlack()) await g.ui.fade('out', .1)
  pop(); el.classList.add('bye'); await wait(ui.opts.fast ? 0 : 600); el.remove()
}
