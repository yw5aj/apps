// 信件、图鉴
import { h, canvas2d } from '../dom.js'
import { postmark } from '../artkit.js'
import { LETTERS } from '../../story/letters.js'
import { CATS, BENCHES, STAMPS } from '../codex.js'
import { stampEl } from '../stamps.js'
import { S } from '../../state.js'
import { CARDS, cardFront, showCard } from '../postcards.js'

export function lettersPage(main, ctx) {
  const { ui } = ctx, ids = Object.keys(S.letters).filter(id => LETTERS[id])
  if (!ids.length) return main.append(h('div.empty', h('div', '邮包是空的。'), h('div', '信还在柜台上。')))
  main.append(h('div.mails', ids.map(id => {
    const L = LETTERS[id], r = S.letters[id]
    return h('button.mail.nav', { onclick: () => r.receipt ? both(id) : r.read ? ui.letter(id, { reread: true }) : ui.toast('没到收件人手里，不能拆') }, h('div.pm', postmark({ size: 58, mid: '寄' })), h('div.stp', stampEl('env_' + L.to, 46)), h('small', L.addr), h('b', L.env?.worn && !r.receipt ? '（磨掉了）' : L.to), h('div.fr', L.from + ' 寄'), r.receipt ? h('div.done.ink', '已签收') : null)
  })))
  function both(id) { const close = ctx.pop([h('h3', LETTERS[id].from + ' 寄给 ' + LETTERS[id].to), h('div.acts', h('button.btn.nav', { onclick: () => { close(); ui.letter(id, { reread: true }) } }, '再读一遍'), h('button.btn.blue.nav', { onclick: () => { close(); ui.receipt(id, { reread: true }) } }, '看回执'))]) }
}

export function codexPage(main, ctx) {
  const { ui } = ctx, sub = h('div.subtabs'), box = h('div')
  const T = [['猫', 'cats', CATS.length], ['发呆', 'benches', BENCHES.length], ['邮票', 'stamps', Math.max(Object.keys(STAMPS).length, S.stamps.length)]]
  if (S.cards?.length) T.push(['明信片', 'cards', CARDS.length])     // 地上捡的，替人寄了，见 data/finds.js
  if (S.cloths?.length) T.push(['布', 'cloths', 12])                // 周城扎的布，见 maps/dye/workshop.js
  const show = i => {
    codexPage.tab = i; [...sub.children].forEach((b, k) => b.classList.toggle('sel', k === i))
    if (i === 0) box.replaceChildren(h('div.cats', CATS.map(c => { const g = S.cats.includes(c.id); return h('div' + (g ? '' : '.no'), catHead(c, 66, g), h('div', h('b', g ? c.name : '？？'), h('small', g ? `${c.coat}　${c.where}` : `听说在：${c.where.split(' ')[0]}`), g ? h('p', c.desc) : null)) })))
    if (i === 1) box.replaceChildren(h('div.bns', BENCHES.map((b, k) => { const g = S.benches.includes(b.id); return h('div' + (g ? '' : '.no'), h('i', g ? '坐过' : k + 1), h('b', g ? b.name : '还没坐过'), h('span', g ? b.line : '')) })))
    if (T[i][1] === 'cloths') { box.replaceChildren(); cloths() }
    if (T[i][1] === 'cards') box.replaceChildren(h('div.album.pcs', CARDS.map(id => S.cards.includes(id) ? h('button.nav', { 'aria-label': '看明信片', onclick: () => showCard(ui, id, { keep: true }) }, cardFront(id, 112)) : h('div.no', '还没捡到'))))
    if (i === 2) { const ids = [...new Set([...Object.keys(STAMPS), ...S.stamps])]; box.replaceChildren(h('div.album', ids.map(id => { const g = S.stamps.includes(id), s = STAMPS[id] || { name: '一枚邮票', desc: '' }; return h('div', stampEl(id, 82, g), g ? s.name : '空位', g ? h('small', s.desc) : null) }))) }
  }
  const cloths = async () => { const { paintCloth, DIPS } = await import('../../maps/dye/cloth.js'); if (T[codexPage.tab]?.[1] === 'cloths') box.replaceChildren(h("div.album", (S.cloths || []).map(c => { const cv = paintCloth(c, 200); cv.style.cssText = 'width:96px;height:96px'; return h('div', cv, DIPS[c.d][0], h('small', c.q || '')) }))) }
  T.forEach(([n, k, t], i) => sub.append(h('button.nav', { onclick: () => { ui.snd('page'); show(i) } }, n, h('em', `${S[k].length}/${t}`))))
  main.append(sub, box); show(T[codexPage.tab] ? codexPage.tab : 0)
}

const COAT = { 三花: ['#f3ecdc', '#c87a3a', '#2a2522'], 奶牛: ['#f3ecdc', '#2a2522', '#2a2522'], 纯白: ['#f7f2e6', '#f7f2e6', '#e8d9c2'], 橘白: ['#f3ecdc', '#d98a3f', '#d98a3f'], 橘: ['#d98a3f', '#b8652a', '#b8652a'], 狸花: ['#a08a68', '#4a3d2e', '#4a3d2e'], 灰蓝: ['#7d93a8', '#5a7088', '#5a7088'], 玳瑁: ['#4a3426', '#b8652a', '#231c18'], 布偶: ['#efe4d0', '#8a6a52', '#8a6a52'], 长毛白: ['#fbf8f0', '#fbf8f0', '#e6e0d4'], 黑: ['#2a2628', '#2a2628', '#3a3538'], 黑白: ['#2a2628', '#f3ecdc', '#f3ecdc'] }
/** 木刻猫头 */
export function catHead(c, size, got = true) {
  const [cv, g] = canvas2d(size, size), k = size / 66; g.scale(k, k); const [a, b, d] = got ? COAT[c.coat] || COAT.橘 : ['#cfc1a2', '#cfc1a2', '#cfc1a2'], ink = got ? '#1c1a1a' : '#a89878'
  g.lineJoin = 'round'; const head = () => { g.beginPath(); g.moveTo(10, 32); g.lineTo(12, 7); g.lineTo(25, 17); g.quadraticCurveTo(33, 15, 41, 17); g.lineTo(54, 7); g.lineTo(56, 32); g.quadraticCurveTo(58, 56, 33, 58); g.quadraticCurveTo(8, 56, 10, 32); g.closePath() }
  head(); g.fillStyle = a; g.fill(); g.save(); head(); g.clip()
  g.fillStyle = b; if (['奶牛', '橘白', '三花', '黑白', '布偶'].includes(c.coat)) { if (c.coat === '黑白') { g.beginPath(); g.ellipse(33, 50, 15, 17, 0, 0, 7); g.fill() } else if (c.coat === '布偶') { g.beginPath(); g.ellipse(33, 40, 13, 14, 0, 0, 7); g.fill(); g.fillRect(8, 4, 16, 14); g.fillRect(42, 4, 16, 14) } else { g.beginPath(); g.ellipse(14, 20, 16, 17, .4, 0, 7); g.fill() } g.fillStyle = d; if (c.coat === '三花' || c.coat === '奶牛') { g.beginPath(); g.ellipse(53, 22, 13, 17, -.4, 0, 7); g.fill() } }
  g.strokeStyle = b; g.lineWidth = 3.4; if (['橘', '狸花', '灰蓝', '玳瑁'].includes(c.coat)) for (const [x, y, e, f] of [[33, 16, 33, 26], [26, 17, 27, 25], [40, 17, 39, 25], [8, 36, 18, 38], [8, 44, 18, 44], [58, 36, 48, 38], [58, 44, 48, 44]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(e, f); g.stroke() }
  g.restore(); head(); g.strokeStyle = ink; g.lineWidth = 3.4; g.stroke()
  if (got) {
    const dark = ['黑', '玳瑁'].includes(c.coat) || c.coat === '黑白', e = dark ? '#e0a83a' : ink
    if (c.coat === '布偶' || c.coat === '长毛白') { g.strokeStyle = ink; g.lineWidth = 2.6; for (const x of [22, 44]) { g.beginPath(); g.arc(x, 34, 4.4, .2, 2.94); g.stroke() } } else { g.fillStyle = e; for (const x of [22, 44]) { g.beginPath(); g.ellipse(x, 35, 3.6, 5, 0, 0, 7); g.fill() } if (dark) { g.fillStyle = '#1c1a1a'; for (const x of [22, 44]) g.fillRect(x - .9, 31.5, 1.8, 7) } }
    g.fillStyle = '#c8705a'; g.beginPath(); g.moveTo(30, 42); g.lineTo(36, 42); g.lineTo(33, 45.5); g.fill()
    g.strokeStyle = dark ? '#d8ceb8' : ink; g.lineWidth = 1.5; for (const [x, y, u, v] of [[16, 44, 2, 42], [16, 47, 3, 50], [50, 44, 64, 42], [50, 47, 63, 50]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke() }
  } else { g.fillStyle = ink; g.font = '700 25px WenKai,serif'; g.textAlign = 'center'; g.fillText('？', 33, 45) }
  return cv
}
