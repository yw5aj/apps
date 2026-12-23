// 小铺子界面：一张摊开的邮政面单，左边价目、右边（窄屏在下）是选中的货。古城和别的地图都能用。
//   await openStall(game, { id:'dapeng', title:'大鹏烤乳扇', char:'dapeng', name:'大鹏', say:['…'] 或 pool:'shop_dapeng', goods:[['rushan',14], 'bingfen'], tactic:'kua', color:'#c06a2a' })
// 还价：每样货每次来可以还一回。三句话里挑一句，对上老板脾气就便宜两成；对不上，老板有话说。
import { S, addItem, addJiama, setFlag } from '../state.js'
import { h } from '../ui/dom.js'
import { spatial } from '../ui/input.js'
import { itemEl as itemPic, jiamaEl, headEl, hasPortrait } from '../ui/artkit.js'

const TC = { ku: '#4b4032', tian: '#c8402f', wei: '#8a5a1c' }
const MAT = { mianzhi: 8, huangzhi: 6, xinzhi: 12, songyan: 9, guodi: 3, dianlan: 10, zhusha: 12, zhizi: 9, taihua: 8 }   // 甲马材料的价
// 还价的四种路数。每个老板吃一种（tactic）
const TACTICS = {
  bi: { say: ['隔壁比你便宜两块。', '前头那家，我刚问过。', '网上卖得比这低。'], no: ['那你去隔壁嘛。', '隔壁是我表姐，她也是听我的。'] },
  kua: { say: ['就你家这个味道对。', '我走了一条街，就想吃这个。', '你这个手艺，不涨价真的可惜。'], no: ['好听。原价。', '再夸两句，还是原价。'] },
  shu: { say: ['我天天都从你门口过。', '是小满让我来的。', '下回还来，下下回也来。'], no: ['脸生。', '你昨天也这么说。'] },
  zou: { say: ['那算了，我再看看。', '（转身，走三步）', '太贵了，不要了。'], no: ['慢走啊。', '（老板没有叫他）'] },
}
const YES = ['拿去拿去。', '行嘛，就这一回。', '你这个人……好，算你的。', '莫跟别个讲。']
// 货名写 'jiama:追魂的id' 就是卖甲马：每样只卖一张，买过的不再摆出来；再要就自己印
const jid = id => id.startsWith('jiama:') ? id.slice(6) : null
const itemEl = (id, s) => jid(id) ? jiamaEl(jid(id), s, s * 1.5, true) : itemPic(id, s)
const rnd = a => a[Math.random() * a.length | 0]
let css = false

export async function openStall(game, o) {
  const { ui } = game; if (!css) { css = true; document.head.append(h('link', { rel: 'stylesheet', href: new URL('../../css/stall.css', import.meta.url).href })) }
  const goods = o.goods.map(g => { const [id, p] = [].concat(g), j = jid(id) && ui.data.jiama[jid(id)], it = j ? { name: j.name, desc: '装上：' + j.pdesc, flavor: j.flavor, price: 90 } : ui.itemInfo(id); return { id, it, base: p ?? it.price ?? MAT[id] ?? 10, off: 0, tried: false } })
  const lines = o.pool ? ui.pool?.(o.pool) || [] : o.say || [], price = g => Math.max(1, Math.round(g.base * (1 - g.off)))
  let sel = goods[0], n = 1, bought = 0, okAt = 0
  return new Promise(resolve => {
    const word = h('p.st-say'), money = h('b'), list = h('div.st-list'), det = h('div.st-det'), kbd = () => document.documentElement.classList.contains('kbd')
    const el = h('div.stall', h('div.dim', { onclick: () => close() }), h('div.lift', h('div.st-box.sheet', { style: { '--c': o.color || '#2c5a44' } },
      h('header', h('div.st-head', o.char && hasPortrait(o.char) ? headEl(o.char, 62, 62, 'smile') : h('span', [...o.title][0])), h('div.st-t', h('h2', o.title), word), h('div.st-m', h('small', '身上有'), h('span', money, ' 元')), h('button.x.nav', { 'aria-label': '走开', onclick: () => close() }, '×')), h('div.st-main', list, det))))
    const say = t => { word.textContent = t; word.style.animation = 'none'; void word.offsetWidth; word.style.animation = '' }
    const nav = spatial(el), pop = ui.layer('stall', { repeat: true, key: (k, e) => { if (k === 'back' || k === 'menu') return close(); if (k === 'ok') { const t = performance.now(), quick = e?.repeat || t - okAt < 350; okAt = t; if (quick && document.activeElement?.matches('.st-buy')) return } nav.key(k) } })   // 连按、按住不放都不算买：停一下再按才掏钱
    const close = () => { pop(); el.classList.add('bye'); setTimeout(() => el.remove(), 180); ui.snd('page'); ui.hud.refresh?.(); resolve({ bought }) }
    function draw() {
      money.textContent = S.money
      list.replaceChildren(...goods.map(g => h('button.nav.st-i' + (g === sel ? '.sel' : ''), { 'data-id': g.id, onclick: () => { if (sel !== g) { sel = g; n = 1; ui.snd('tick'); draw(); focus(`[data-id="${g.id}"]`) } else if (kbd()) focus('.st-buy') } },
        itemEl(g.id, 46), h('span.st-n', g.it.name, g.it.taste ? h('i', { style: { background: TC[g.it.taste] } }, ui.data.taste[g.it.taste]) : null, h('small', jid(g.id) ? (S.jiama.owned[jid(g.id)] ? '有了' : '甲马') : S.inv[g.id] ? `包里有 ${S.inv[g.id]}` : ui.data.materials[g.id] ? '印甲马用' : '')), h('span.st-p', g.off ? h('s', g.base) : null, price(g)))))
      const p = price(sel), got = jid(sel.id) && S.jiama.owned[jid(sel.id)], max = jid(sel.id) ? 1 : Math.max(1, Math.min(9, S.money / p | 0)); n = Math.min(n, max)
      const step = d => () => { n = Math.max(1, Math.min(max, n + d)); ui.snd('tick'); draw(); focus(d > 0 ? '.st-up' : '.st-dn') }
      det.replaceChildren(h('div.st-pic', itemEl(sel.id, 84)), h('div.st-d', h('h3', sel.it.name), h('p', sel.it.desc || ''), sel.it.flavor && sel.it.flavor !== sel.it.desc ? h('p.fl', sel.it.flavor) : null),
        h('div.st-act', h('div.st-q', h('button.nav.st-dn', { 'aria-label': '少一个', onclick: step(-1) }, '−'), h('b', n), h('button.nav.st-up', { 'aria-label': '多一个', onclick: step(1) }, '＋')),
          h('button.btn.nav.st-hg', { disabled: sel.tried || o.fixed, onclick: haggle }, o.fixed ? '不讲价' : sel.tried ? '讲过了' : '还价'), h('button.btn.pri.nav.st-buy', { disabled: S.money < p || !!got, onclick: buy }, got ? '有了' : S.money < p ? '钱不够' : `买　${p * n} 元`)))
    }
    const focus = q => { if (kbd()) el.querySelector(q)?.focus({ preventScroll: true }) }
    function buy() {
      const p = price(sel) * n; const j = jid(sel.id); if (S.money < p || j && S.jiama.owned[j]) return; S.money -= p; j ? addJiama(j) : addItem(sel.id, n); bought += n; ui.snd('coin'); setTimeout(() => ui.snd('stamp', { vol: .6 }), 90)
      say(rnd(o.thanks || ['好嘞，拿好。', '慢走，下回再来。', '找你的钱，数一下。'])); n = 1; draw(); const s = h('span.st-ok.ink', '讫'); list.querySelector('.sel')?.append(s); setTimeout(() => s.remove(), 900); focus('.st-buy')
    }
    function haggle() {
      const g = sel, ks = Object.keys(TACTICS).filter(k => k !== o.tactic).sort(() => Math.random() - .5).slice(0, 2), opts = [o.tactic || 'kua', ...ks].sort(() => Math.random() - .5); g.tried = true
      say('……你说。'); det.replaceChildren(h('div.st-h', h('p', `「${g.it.name}」，怎么开口？`), opts.map(k => { const t = rnd(TACTICS[k].say); return h('button.btn.nav', { onclick: () => {
        const ok = k === (o.tactic || 'kua'); if (ok) { g.off = .2; setFlag('haggle', (S.flags.haggle || 0) + 1) } ui.snd(ok ? 'coin' : 'wood'); say(ok ? rnd(YES) : rnd(TACTICS[k].no)); draw(); focus('.st-buy')
      } }, t) }))); focus('.st-h .btn')
    }
    ui.root.append(el); ui.snd('open'); say(rnd(lines.length ? lines : ['看一下，不买也行。'])); draw(); focus('.st-i')
    if (game.opts.autoplay) setTimeout(() => { if (S.money >= price(sel)) buy(); setTimeout(close, 30) }, 30)
  })
}
/** 记得自己名字的规则写法： on.interact.stall_x = stallRule({...}) */
export const stallRule = o => g => openStall(g, typeof o === 'function' ? o() : o)
