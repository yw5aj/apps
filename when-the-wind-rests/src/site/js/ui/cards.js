// 各种卡片：章节、机票改签、得到物品/甲马/招式、入队、读信、回执、地名戳
import { h, wait, rng, hash, svg } from './dom.js'
import { pushLayer } from './input.js'
import { portraitEl, itemEl, jiamaEl, inkOf, postmark, ornamentEl } from './artkit.js'
import { writer } from './handwrite.js'
import { LETTERS } from '../story/letters.js'
import { ff } from './ff.js'
import { S } from '../state.js'
import { catHead } from './pages/collect.js'
import { NAMES } from '../story/engine.js'

export const nameOf = id => FULL[id] || Object.keys(NAMES).find(k => NAMES[k] === id) || id
export const FULL = { xiaoman: '杨小满', anai: '董阿奶', sufen: '杨素芬', luozong: '罗总' }
const PINYIN = { 深圳: 'SHENZHEN', 大理: 'DALI' }

/** 不在战斗道具表里的剧情小物（编剧用到、战斗用不到的） */
export const EXTRA = {
  meizijiu: { name: '一坛梅子酒', key: true, desc: '沉船里捡的，泥封还是好的。', flavor: '底下压过一张欠条，墨早就化了。欠的大概就是这一坛。' },
  guazi: { name: '半包瓜子', key: true, desc: '用餐巾纸包好的。', flavor: '飞机上那位大叔留下的。他睡着的时候包的。' },
}

export function createCards(root, ui) {
  /** 通用：一张盖住全屏的卡。minMs 内点按无效，auto 毫秒后自动关 */
  function card(cls, content, { minMs = 500, auto = 0, hint = '', dim = true } = {}) {
    return new Promise(resolve => {
      if (ui.opts.fast) { minMs = 0; auto = ui.opts.autoplay ? 80 : auto } else if (ui.opts.autoplay) auto ||= 1800
      const born = performance.now(); let gone = false, t = 0
      const el = h('div.card' + cls, dim ? h('div.dim') : null, content, hint ? h('div.hint', hint) : null)
      const close = async () => {
        if (gone) return; gone = true; clearTimeout(t); clearInterval(iv); pop(); el.classList.add('bye'); ui.hud.show('card')
        setTimeout(() => el.remove(), 380); await wait(ui.opts.fast ? 0 : 180); resolve()
      }
      const tap = () => { if (performance.now() - born >= minMs) close() }
      el.addEventListener('click', tap)
      const pop = pushLayer({ name: 'card', key: k => { if (k === 'ok' || k === 'back') tap() } })
      ui.hud.hide('card'); root.append(el)
      const iv = setInterval(() => { if (ff.on && performance.now() - born > 500) close() }, 60)   // 快进时闪一下就过
      if (auto) t = setTimeout(close, auto)
    })
  }

  // ---------- 章节 ----------
  const CH = { 风: '#4f6f5a', 花: '#c8402f', 雪: '#4a6b86', 月: '#1f3a5f', 收: '#3a3a3e' }
  function chapter(name, sub = '') {
    // "第一章 风" -> 大字「风」+ 竖排「第一章」；"纸境" 这种没空格的就整个刻上去
    const p = name.split(/\s+/), big = p.length > 1 ? p[p.length - 1] : name, no = p.length > 1 ? p.slice(0, -1).join(' ') : ''
    ui.snd('chapter'); setTimeout(() => ui.snd('stamp'), ui.opts.fast ? 0 : 1560)
    const lines = sub.split(/——|\|/).filter(Boolean)
    const pm = postmark({ top: S.ch < 1 ? '广东深圳' : '云南大理', mid: '寄', size: 104, color: '#1c1a1a' })
    return card('.chap', h('div.bx', { style: { '--c': CH[big[0]] || '#1f3a5f' } },
      h('div.blk.ink2' + (big.length > 1 ? '.long' : '') + (big.length === 3 ? '.three' : ''), h('b', big)),
      h('div.tt', no ? h('div.n', no) : null, h('div.s', lines.map(l => h('div', l)))), pm), { dim: false, minMs: 900, auto: 4600 })
  }

  // ---------- 机票 ----------
  function ticket(text) {
    // 剧本写法："周一 09:00　大理 → 深圳（改签 1 次，手续费 210 元）"
    const m = text.match(/^(.*?)(?:[（(](.*)[）)])?$/), note = m[2] || '', [time, route = ''] = m[1].trim().split(/　+|\s{2,}/)
    const r = route.match(/(\S+)\s*(?:→|->|—|-)\s*(\S+)/), from = r?.[1] || '大理', to = r?.[2] || '深圳'
    const back = /退/.test(text), gone = /起飞/.test(route), all = S.tickets || [], cut = all.lastIndexOf('退票') + 1   // gone：误机，还是原来那张；退过票之后买的是新票，前面的改签不算在它头上
    const old = gone ? [] : all.slice(cut), first = !old.length
    const quip = gone || cut && !back ? '' : ui.pool('menu_ticket')[back ? 4 : Math.min(3, old.length)]   // 编剧写的机票小字
    if (!gone) { S.tickets = [...all, time]; S.ticket = time }
    ui.snd('paper'); setTimeout(() => ui.snd('stamp'), ui.opts.fast ? 0 : 1400)
    const plane = svg('<svg viewBox="0 0 200 24" preserveAspectRatio="xMidYMid meet" style="width:100%;height:24px"><path d="M2 14q30-6 66-1M134 13q36-5 64 1" stroke="#1c1a1a" stroke-width="2.4" fill="none" stroke-dasharray="7 5"/><path d="M84 13l10-1 9-10h6l-5 10h10l5-4h5l-4 6 4 5h-5l-5-3h-10l5 9h-6l-9-10-10-1Z" fill="#c8402f"/></svg>')
    const b = t => h('div', { style: { fontWeight: 700 } }, t)
    return card('.ticket', h('div.lift', h('div.tkt',
      h('div.m.sheet', h('div.hd', h('span', '登机牌'), h('span', '经济舱')),
        h('div.rt', h('div', from, h('small', PINYIN[from] || '')), h('div.ln', plane), h('div', to, h('small', PINYIN[to] || ''))),
        h('div.tm', h('small', '起飞时间'), old.slice(-4).map((o, i, a) => h('span.old' + (i === a.length - 1 ? '.last' : ''), o)), back ? null : h('div.new' + (gone ? '.missed' : ''), time)),
        note && note !== '已出票' ? h('div.note2', note) : null, quip ? h('div.note2', { style: { opacity: .7 } }, quip) : null),
      h('div.s.sheet', h('div.hd', '副联'), h('small', '旅客'), b('周逸'), h('small', { style: { marginTop: '6px' } }, '座位'), b('31B'), h('div.bars')),
      h('div.st.ink', back ? '已退票' : gone ? '已起飞' : first ? '已出票' : '改 签'))), { minMs: 1300, hint: '轻点继续' })
  }

  // ---------- 得到东西 ----------
  function got(kind, icon, name, n, desc) {
    ui.snd('item')
    return card('.g', h('div.lift', h('div.got.sheet', icon, h('div', h('div.k', kind), h('div.n', name, n > 1 ? h('em', '×' + n) : null), desc ? h('div.d', desc) : null))), { minMs: 350, hint: '轻点收好' })
  }
  function gotItem(id, n = 1) {
    if (id.startsWith('stamp_')) return gotStamp(id)
    const it = ui.itemInfo(id)
    return got(it.key ? '重要的东西' : '收下', itemEl(id, 76), it.name, n, it.flavor || it.desc)
  }
  function gotStamp(id) { const s = ui.codex.stamp(id); return got('集邮', ui.stampEl(id, 74), s.name, 1, s.desc) }
  const gotCat = c => got(`猫　${S.cats.length} / 12`, catHead(c, 76), c.name, 1, c.desc)
  function gotJiama(id) {
    const j = ui.data.jiama[id] || { name: id }, ph = Math.min(innerHeight * .56, 420), burn = burnText(j)
    ui.snd('print')
    return card('.j', h('div.gotj', h('div.pr', jiamaEl(id, ph * .66, ph)), h('div.tx', h('div.k', '得到甲马'), h('h3', j.name), j.flavor ? h('p', j.flavor) : null, h('p', h('b', { style: { color: 'var(--gold)' } }, '装 '), j.pdesc || j.desc || ''), burn ? h('p', h('b', { style: { color: '#e58a72' } }, '焚 '), burn) : null)), { minMs: 700, hint: '轻点收好' })
  }
  function gotSkill(who, id) {
    const k = ui.data.skills[id] || { name: id }
    return got(`${nameOf(who)} 学会了`, h('div', { style: { flex: 'none' } }, h('div.stampname.ink', { style: { '--c': inkOf(who), writingMode: 'vertical-rl', fontSize: '1.05em' } }, k.name)), k.name, 1, k.flavor || k.desc)
  }
  function joined(id) {
    ui.snd('join'); const ph = Math.min(innerHeight * .62, innerWidth * .8, 460)
    return card('.jn', h('div.joined', { style: { '--c': inkOf(id) } }, h('div.bar.ink2'), h('div.pt', portraitEl(id, 'smile', ph)), h('div.t', h('span', '同行'), h('b', nameOf(id)), h('span', ui.data.heroes[id]?.role || ''))), { minMs: 700, auto: 3200 })
  }

  // ---------- 信 ----------
  function envelope(L) {
    const e = L.env || {}, r = rng(hash(L.to + L.from))
    const rets = Array.from({ length: Math.min(e.returns || 0, 12) }, (_, i) => h('div.ret.ink', { style: { left: 5 + r() * 58 + '%', top: 50 + r() * 38 + '%', transform: `rotate(${(r() - .5) * 38}deg)` } }, i % 3 ? '改日再投' : '收件人正忙'))
    return h('div.env', h('div.bd', h('div.boxes', '671000'.split('').map(c => h('i', c))),
      h('div.to', L.addr || '', h('b', { class: e.worn ? 'worn' : '' }, L.to + '　收')), h('div.fr', L.from + ' 寄'),
      h('div.stp', ui.stampEl(e.stamp || 'env_' + L.to, 72)), postmark({ mid: (L.date || '').slice(0, 4).trim(), size: 84 }), rets, e.stain ? h('div.stain') : null))
  }

  async function letter(id, { quiet, reread } = {}) {
    const L = LETTERS[id] || { from: '？', to: '？', body: '（信纸是空的）' }
    const rec = (S.letters[id] ||= {}); rec.got = rec.read = true; rec.at ||= Date.now()
    ui.hud.hide('letter')
    const slow = L.slow || 1, box = h('div.card.ltr' + (L.paper === 'stone' ? '.deep' : ''), h('div.dim')); root.append(box)
    let onTap = null                                            // fn(来自键盘?)
    const pop = pushLayer({ name: 'letter', key: k => { if (k === 'ok' || k === 'back') onTap?.(true); else if (k === 'down' || k === 'up') box.querySelector('.in')?.scrollBy(0, k === 'down' ? 120 : -120) } })
    box.addEventListener('click', e => { if (!e.target.closest('.foot')) onTap?.(false) })
    if (!quiet && !reread) {
      const env = envelope(L), hint = h('div.hint', '轻点拆信'); box.append(env, hint); ui.snd('paper')
      const at = performance.now(); await new Promise(r => { onTap = () => { if (performance.now() - at > 300) r() }; if (ui.opts.autoplay) setTimeout(r, ui.opts.fast ? 30 : 1200) })
      onTap = null; ui.snd('open'); env.classList.add('open'); hint.remove(); await wait(ui.opts.fast ? 0 : 430); env.remove()
    }
    const r = rng(hash(id)), bod = h('div.bod'), chars = []
    const stone = L.paper === 'stone'; if (stone) await Promise.race([document.fonts?.load?.('28px MaShan', L.body).catch(() => {}), wait(1800)])
    for (const line of L.body.split('\n')) {
      const p = h('p')
      for (const ch of line) {                                  // 每个字轻微歪斜，像手写
        const s = h('span', { style: { transform: `translateY(${((r() - .5) * 1.8).toFixed(2)}px) rotate(${((r() - .5) * 4).toFixed(1)}deg)`, whiteSpace: 'pre' } }, ch)
        if (stone) { // 拿湿笔在石头上写的：大小、高低、浓淡都不匀，碰着石纹的地方飞白；逗号句号落到右下
          const pt = /[，。？]/.test(ch), wave = Math.sin(chars.length * .55) * .035; Object.assign(s.style, { fontSize: `${(1 + (r() - .5) * .12).toFixed(3)}em`, transform: `translate(${pt ? -.16 : 0}em, ${((r() - .5) * .07 + wave + (pt ? .17 : 0)).toFixed(3)}em) rotate(${((r() - .5) * 3.4).toFixed(1)}deg)`, color: `rgba(24, 36, 43, ${(.70 + r() * .30).toFixed(2)})` })
          if (!pt && r() < .30) { s.classList.add('fb'); s.style.setProperty('--fa', `${(8 + r() * 22).toFixed(0)}deg`) }
        }
        // 标点跟着前一个字走，不会单独掉到下一行
        if (/[，。！？、；：”』」）…]/.test(ch) && p.lastChild) { let b = p.lastChild; if (b.tagName !== 'NOBR') { const n = h('nobr'); b.replaceWith(n); n.append(b); b = n } b.append(s) } else p.append(s)
        chars.push([s, ch])
      }
      chars.push([null, '\n']); bod.append(p)
    }
    const sg = h('div.sg', L.sign ? h('div', L.sign) : null, L.date ? h('div', { style: { fontSize: '.8em' } }, L.date) : null)
    const inn = h('div.in', bod, sg), ok = h('button.btn.nav', '收 好')
    const lp = h('div.lp', h('div.sheet.pp-' + (L.paper || 'line'), { style: { display: 'flex', flexDirection: 'column', minHeight: 0 } }, inn, L.env?.stain ? h('div.stain') : null), h('div.foot', ok))
    box.append(lp)
    let rush = reread || ui.opts.fast ? 2 : 0
    onTap = () => { rush = Math.min(2, rush + 1) }               // 第一下加速，第二下全显
    if (!rush) await wait(720)
    for (let i = 0; i < chars.length && rush < 2; i++) {
      const [s, ch] = chars[i]
      if (!s) { await wait(rush ? 40 : L.hush && i > L.body.lastIndexOf('\n') - 1 ? 1500 : 420 * slow); continue }   // hush：最后一行之前多停一口气
      s.classList.add('v')
      if (i % 3 === 0) {
        ui.snd('pen', { vol: .3 })
        const b = s.getBoundingClientRect(), v = inn.getBoundingClientRect()
        if (b.bottom > v.bottom - 30) inn.scrollBy({ top: b.bottom - v.bottom + 70, behavior: 'smooth' })
      }
      await wait(rush ? 14 : (/[。？！]/.test(ch) ? 520 : /[，、]/.test(ch) ? 260 : 88) * slow)
    }
    for (const [s] of chars) s?.classList.add('v')
    sg.classList.add('v'); await wait(ui.opts.fast ? 0 : 500); lp.classList.add('done')
    const born = performance.now()
    await new Promise(res => {
      ok.onclick = res; onTap = key => { if (key && performance.now() - born > 350) res() }   // 读完后点纸不会误关，要按"收好"
      if (ui.opts.autoplay) setTimeout(res, ui.opts.fast ? 30 : 1500)
    })
    ui.snd('paper'); pop(); box.classList.add('bye'); setTimeout(() => box.remove(), 380); ui.hud.show('letter')
  }

  // ---------- 回执 ----------
  async function receipt(id, { reread } = {}) {
    const L = LETTERS[id] || { from: '？', to: '？' }, rec = (S.letters[id] ||= {})
    rec.got = rec.receipt = true; rec.signedAt ||= Date.now()
    ui.hud.hide('receipt')
    const wr = writer(L.hand || id, innerHeight < 520 ? 88 : innerWidth < 460 ? 98 : 108, '收到' + (L.mark || ''))
    const hold = L.hold && !reread ? h('div.hold', '按住，写下去') : null, hint = h('div.hint', { style: { display: 'none' } }, '轻点收好')
    const pm = h('div.fin', postmark({ mid: '妥投', bottom: '有信慢递', size: 88, color: '#c8402f', waves: false, rot: 14 }))
    const rc = h('div.rcp', h('h3', '签收回执'), h('dl', h('dt', '寄件人'), h('dd', L.from), h('dt', '收件人'), h('dd', L.env?.worn ? '（磨掉了）' : L.to), h('dt', '寄出'), h('dd', L.date || '不详'), h('dt', '退件'), h('dd', (L.env?.returns || 0) + ' 次')), h('div.sig', h('small', '收件人签字'), wr.el, hold), pm)
    const box = h('div.card.rc', h('div.dim'), h('div.lift', rc), hint); root.append(box)
    let onOk = null, holding = false
    const pop = pushLayer({ name: 'receipt', repeat: true, key: (k, e) => { if (k === 'ok') { holding = true; if (!e.repeat) onOk?.() } else if (k === 'back') onOk?.() }, keyup: () => { holding = false } })
    box.addEventListener('pointerdown', () => { holding = true })
    for (const t of ['pointerup', 'pointercancel', 'pointerleave']) box.addEventListener(t, () => { holding = false })
    box.addEventListener('click', () => onOk?.())
    if (reread || ui.opts.fast) wr.draw(1)
    else if (hold) {                                            // 玩家自己按着写：松手就停
      let p = 0, last = performance.now(), tick = 0
      await new Promise(res => {
        const f = now => {
          const dt = Math.min(50, now - last); last = now
          if (holding || ui.opts.autoplay) { p += dt / 5200; hold.classList.add('off'); hold.style.marginTop = '74px'; if (now - tick > 150) { tick = now; ui.snd('pen', { vol: .5 }) } wr.draw(p) } else hold.classList.remove('off')
          p < 1 ? requestAnimationFrame(f) : res()
        }
        requestAnimationFrame(f)
      })
      hold.classList.add('off')
    } else { await wait(650); await wr.play(() => ui.snd('pen', { vol: .5 })) }
    if (!ui.opts.fast) await wait(420)
    ui.snd('stamp'); rc.classList.add('done'); hint.style.display = ''
    await wait(ui.opts.fast ? 0 : 500)
    await new Promise(res => { onOk = res; if (ui.opts.autoplay) setTimeout(res, ui.opts.fast ? 30 : 1200) })
    pop(); box.classList.add('bye'); setTimeout(() => box.remove(), 380); ui.hud.show('receipt')
  }

  // ---------- 地名戳 ----------
  let placeEl = null
  function place(name, sub) {
    placeEl?.remove()
    const el = placeEl = h('div.place', postmark({ top: name.slice(0, 5), mid: '到', size: 74, color: '#f3ecdc', waves: false }), h('div', h('b', name), sub ? h('span', sub) : null))
    root.append(el); setTimeout(() => el.classList.add('bye'), 2600); setTimeout(() => el.remove(), 3600)
  }

  /** 左下角一行小字：哪儿，什么时候。不停下来 */
  function where(text) { const el = h('div.where', text); root.append(el); setTimeout(() => el.classList.add('bye'), 4200); setTimeout(() => el.remove(), 5200) }

  return { where, envelope: id => envelope(LETTERS[id]), chapter, ticket, gotItem, gotStamp, gotCat, gotJiama, gotSkill, joined, letter, receipt, place, card }
}
export const burnText = j => !j ? '' : j.bdesc || j.burnDesc || (typeof j.burn === 'string' ? j.burn : j.burn?.desc) || ''
