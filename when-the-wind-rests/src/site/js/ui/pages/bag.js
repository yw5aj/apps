// 邮包里的：甲马、吃喝、人物
import { h, clamp } from '../dom.js'
import { portraitEl, jiamaEl, itemEl, headEl, inkOf } from '../artkit.js'
import { S, addItem, addJiama, member } from '../../state.js'
import { nameOf, burnText } from '../cards.js'

const TC = { ku: '#4b4032', tian: '#c8402f', wei: '#8a5a1c' }
const equippedBy = id => Object.entries(S.jiama.equipped).filter(([, a]) => a?.includes(id)).map(([c]) => c)
const active = () => S.party.map(p => p.id)

function equipTo(who, slot, id) {
  const E = S.jiama.equipped
  E[who] ||= [null, null, null]
  // 每拥有一张只能装一处：张数不够就从别处取下来
  if (id) { const used = []; for (const c in E) E[c]?.forEach((x, i) => x === id && !(c === who && i === slot) && used.push([c, i])); while (used.length >= (S.jiama.owned[id] || 0)) { const [c, i] = used.shift(); E[c][i] = null } const dup = E[who].indexOf(id); if (dup >= 0 && dup !== slot) E[who][dup] = null }
  E[who][slot] = id
}

// ---------- 甲马 ----------
export function jiamaPage(main, ctx) {
  const { ui } = ctx, J = ui.data.jiama, ids = Object.keys(J)
  if (!ids.length) return main.append(h('div.empty', '还没有甲马。'))
  const wall = h('div.wall')
  for (const id of ids) {
    const n = S.jiama.owned[id] || 0, eq = equippedBy(id)
    wall.append(h('button.nav' + (n ? '' : '.no'), { onclick: () => n ? detail(id) : ui.toast('这块版还没刻出来') }, jiamaEl(id, 96, 144, true), h('div', n ? J[id].name : '？'), n ? h('span.ct', n) : null, eq.length ? h('span.eq', nameOf(eq[0]).slice(-2) + '带着') : null))
  }
  main.append(wall)
  function detail(id) {
    const j = J[id], r = j.recipe || {}, mats = Object.entries(r).filter(([k]) => k !== 'plate').map(e => e[1]), M = ui.data.materials
    const have = m => (S.inv[m] || 0) > 0, can = mats.every(have)
    const close = ctx.pop([h('div.row', jiamaEl(id, 132, 198), h('div', h('h3', j.name), h('p.fl', j.flavor || ''), h('p', h('span.tagk.b', '装上'), j.pdesc || j.desc), h('p', h('span.tagk', '焚掉'), burnText(j)), ...(ui.data.sets || []).filter(s => s.of.includes(id)).map(s => h('p.fl', `凑对「${s.name}」：同一个人带上${s.need ? '这几张里的' + '一二三四'[s.need - 1] + '张' : ''}${s.of.map(k => S.jiama.owned[k] || k === id ? J[k].name : '？').join('、')}。${s.desc}`)),
      mats.length ? h('p.fl', '再印一张要：', mats.map((m, i) => [i ? '、' : '', h('span', { style: { color: have(m) ? 'var(--moss)' : 'var(--red)' } }, `${M[m]?.name || m}（${S.inv[m] || 0}）`)])) : null)),
    h('div.acts', active().map(c => h('button.btn.nav', { onclick: () => { const E = S.jiama.equipped[c] || [], free = E.indexOf(null); equipTo(c, E.includes(id) ? E.indexOf(id) : free < 0 ? 2 : free, E.includes(id) ? null : id); ui.snd('stamp'); close(); ctx.refresh() } }, (S.jiama.equipped[c]?.includes(id) ? '从' : '给') + nameOf(c).slice(-2) + (S.jiama.equipped[c]?.includes(id) ? '取下' : '带上'))),
      mats.length ? h('button.btn.pri.nav', { disabled: !can, onclick: async () => {
        close(); const res = await ui.game.minigame('print', { plate: id }); if (res?.cancel) return
        mats.forEach(m => addItem(m, -1)); addJiama(id, res?.score >= .9 ? 2 : 1); ui.toast(res?.score >= .9 ? `印得真匀，多揭下来一张「${j.name}」` : `印好一张「${j.name}」`); ctx.refresh()
      } }, '印一张') : null)])
  }
}

// ---------- 吃喝 ----------
export function foodPage(main, ctx) {
  const { ui } = ctx, all = Object.keys(S.inv).filter(id => S.inv[id] > 0)
  const kinds = [['吃喝', id => ui.itemInfo(id).taste], ['家伙', id => !ui.itemInfo(id).taste && !ui.itemInfo(id).key && !ui.data.materials[id]], ['纸墨', id => ui.data.materials[id]], ['要紧的', id => ui.itemInfo(id).key]]
  const sub = h('div.subtabs'), box = h('div')
  const show = i => {
    foodPage.tab = i; [...sub.children].forEach((b, k) => b.classList.toggle('sel', k === i))
    const ids = all.filter(kinds[i][1])
    box.replaceChildren(ids.length ? h('div.goods', ids.map(id => { const it = ui.itemInfo(id); return h('button.nav', { onclick: () => detail(id) }, itemEl(id, 52), h('div.g2', it.name, it.taste ? h('span.ta', { style: { background: TC[it.taste] } }, ui.data.taste[it.taste]) : null, h('small', it.desc)), h('span.n', '×' + S.inv[id])) })) : h('div.empty', ['口袋空空。', '没带家伙。', '没有纸，也没有墨。', '没有要紧的东西。'][i]))
  }
  kinds.forEach(([n, f], i) => sub.append(h('button.nav', { onclick: () => { ui.snd('page'); show(i) } }, n, h('em', all.filter(f).length))))
  main.append(sub, box); show(foodPage.tab || 0)

  function detail(id) {
    const it = ui.itemInfo(id), outside = it.use && ['ally', 'party'].includes(it.to) && it.taste
    const close = ctx.pop([h('div.row', itemEl(id, 96), h('div', h('h3', it.name), h('p', it.desc), it.flavor && it.flavor !== it.desc ? h('p.fl', it.flavor) : null, it.taste ? h('p.fl', '打架时按 苦、甜、回味 的顺序吃，有好事。') : null)),
      h('div.acts', !outside ? h('p.fl', it.key ? '收好就行。' : it.use ? '打架的时候用。' : '') : it.to === 'party' ? h('button.btn.pri.nav', { onclick: () => eat(id, S.party) }, '大家一起') : S.party.map(m => h('button.btn.nav', { onclick: () => eat(id, [m]) }, headEl(m.id, 34, 34), `给${nameOf(m.id).slice(-2)}　${m.hp ?? ui.maxHp(m)}/${ui.maxHp(m)}`)))])
    function eat(id, ts) {
      const before = ts.map(m => m.hp ?? ui.maxHp(m))
      if (!ui.useItem(id, ts)) { ui.toast('现在都精神着呢，留着吧'); return }
      addItem(id, -1); ui.snd('eat'); ui.toast(ts.map((m, i) => `${nameOf(m.id).slice(-2)} 心力 +${(m.hp ?? ui.maxHp(m)) - before[i]}`).join('　')); close(); ctx.refresh()
    }
  }
}

// ---------- 人物 ----------
export function peoplePage(main, ctx) {
  const { ui } = ctx, ids = active(), sub = h('div.subtabs'), box = h('div')
  const show = id => {
    peoplePage.who = id; [...sub.children].forEach(b => b.classList.toggle('sel', b.dataset.id === id))
    const m = member(id), st = ui.statsOf(m), need = ui.expNeed(m.lv), hp = m.hp ?? st.hp, E = S.jiama.equipped[id] || [null, null, null], land = innerWidth > innerHeight
    const cell = (k, v, ex, w) => h('div' + (w ? '.w2' : ''), h('small', k), h('b', v), ex)
    const bar = v => h('div.barx', h('i', { style: { width: clamp(v) * 100 + '%' } }))
    box.replaceChildren(h('div.ppl', { style: { '--c': inkOf(id) } },
      h('div.pic', portraitEl(id, 'normal', land ? Math.max(330, Math.min(440, innerHeight * .6)) : 330, true), h('div.stampname.ink', { style: { '--c': inkOf(id) } }, nameOf(id))),
      h('div', h('div.form', cell('等级', m.lv), cell('攻', Math.round(st.atk)), cell('防', st.def), cell('速', st.spd), cell('心力', `${hp} / ${st.hp}`, bar(hp / st.hp), 1), cell('心得', `${m.exp} / ${need}`, bar(m.exp / need), 1)),
        h('div.h3', '带着的甲马'),
        h('div.slots', [0, 1, 2].map(i => h('button.nav' + (E[i] ? '.has' : ''), { onclick: () => pick(id, i) }, h('div.sl', E[i] ? jiamaEl(E[i], 80, 120, true) : '＋'), E[i] ? ui.data.jiama[E[i]]?.name || E[i] : '空着'))),
        h('div.h3', '会的招'),
        h('div.sk', ui.skillsOf(m).map(k => h('div', h('span.co', [k.bang ? `绷+${k.bang}` : '', k.xian ? `闲${k.xian}` : ''].filter(Boolean).join('　')), k.el ? h('span.el', { style: { background: ui.data.el[k.el]?.color } }, ui.data.el[k.el]?.name) : h('span.el', { style: { background: '#8c806c' } }, '无'), h('b', k.name), h('p', k.desc)))))))
  }
  for (const id of ids) sub.append(h('button.nav', { 'data-id': id, onclick: () => { ui.snd('page'); show(id) } }, nameOf(id)))
  if (ids.length > 1) main.append(sub)
  main.append(box); show(ids.includes(peoplePage.who) ? peoplePage.who : ids[0])

  function pick(who, slot) {
    const own = Object.keys(S.jiama.owned).filter(i => S.jiama.owned[i] > 0), cur = S.jiama.equipped[who]?.[slot]
    if (!own.length) return ui.toast('还没有甲马')
    const set = id => { equipTo(who, slot, id); ui.snd('stamp'); close(); ctx.refresh() }
    const close = ctx.pop([h('h3', '带哪一张？'), h('div.wall', { style: { marginTop: '14px' } }, own.map(id => h('button.nav', { onclick: () => set(id) }, jiamaEl(id, 84, 126, true), h('div', ui.data.jiama[id]?.name || id), h('small', { style: { fontSize: '13px', lineHeight: 1.35, display: 'block' } }, ui.data.jiama[id]?.pdesc || ''), equippedBy(id).length ? h('span.eq', nameOf(equippedBy(id)[0]).slice(-2)) : null))), cur ? h('div.acts', h('button.btn.nav', { onclick: () => set(null) }, '取下来')) : null])
  }
}
