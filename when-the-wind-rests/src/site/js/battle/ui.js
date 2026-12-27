// 战斗界面。DOM 覆盖在画布上；每帧用 view.screen() 把名牌、飘字、按准圈钉到人身上。
// 输入：触屏点、鼠标、键盘（方向 + 回车/空格 + Esc，数字 1-6 直达，T 自动，R 倍速，F 逃）。
import { h, kc, svg, clamp } from '../ui/dom.js'
import { pushLayer } from '../ui/input.js'
import { headEl, jiamaEl, itemEl, waxSeal, postmark } from '../ui/artkit.js'
import { SKILLS, COMBOS, EL, STATUS, ITEMS, JIAMA, weakOf } from './core.js'
import { TASTE } from '../data/items.js'
import { foeCanvas } from './foe.js'

const KIND = { atk: '打', heavy: '重', all: '群', cui: '催', buff: '强', charge: '憋', heal: '养', ding: '定', none: '空' }
const elSeal = k => (k ? h('i.q-el.' + k, EL[k].name) : null)
const pips = (n, cls = '') => h('span.q-xp' + cls, Array.from({ length: n }, () => h('b')))
const kbd = () => document.documentElement.classList.contains('kbd')
const TEA = ['ku', 'tian', 'wei']

export class BattleUI {
  constructor(root, b, view, { sfx, settings, onSpeed, onAuto, speed = 1, auto = false }) {
    Object.assign(this, { b, view, sfx, settings, onSpeed, onAuto, speed, auto }); this.plates = new Map(); this.cards = new Map(); this.pins = new Set()
    const tool = (t, title, fn) => h('button.bt-tool', { onclick: fn, title }, h('span', t), kc(title.slice(-1)))
    this.E = h('div.bt', this.order = h('div.bt-order'), this.banner = h('div.bt-banner'), this.pl = h('div.bt-plates'), this.floats = h('div.bt-floats'),
      h('div.bt-tools', this.bAuto = tool('自动', '自动战斗 T', () => this.setAuto(!this.auto)), this.bSpeed = tool('1x', '速度 R', () => this.setSpeed()), this.bFlee = tool('溜', '走为上 F', () => this._cmd?.({ kind: 'flee' }))),
      h('div.bt-dock', this.party = h('div.bt-party'), h('div.bt-right', h('div.bt-meters', this.tea = h('div.bt-tea'), this.xian = h('div.bt-xian', '闲', h('span'))), this.cmd = h('div.bt-cmd'))),
      this.panel = h('div.bt-panel'), this.tip = h('div.bt-tip'), this.meetEl = h('div.bt-meet'), this.flashEl = h('div.bt-flash'), this.coachEl = h('div.bt-coach'))
    root.append(this.E); b.party.forEach(u => this._card(u)); this.setSpeed(speed); this.setAuto(auto, true); this.sync(); view.rush = false
    this.popKey = pushLayer({ name: 'battle', key: (k, e) => this.key(k, e) }); this.E.addEventListener('pointerdown', e => this._tap(e)); this.off = view.eng.onUpdate(() => this.frame())
    if (b.troop.noFlee || b.enemies.some(e => e.boss)) this.bFlee.style.display = 'none'
  }
  dispose() { this.off(); this.popKey(); this.E.remove() }
  setSpeed(v) { this.speed = v ?? ({ 1: 1.5, 1.5: 2, 2: 1 }[this.speed] || 1); this.bSpeed.firstChild.textContent = this.speed + 'x'; this.bSpeed.classList.toggle('lit', this.speed > 1); this.view.speed = this.speed; this.onSpeed?.(this.speed) }
  setAuto(v, quiet) { this.auto = v; this.bAuto.classList.toggle('lit', v); if (!quiet) { this.sfx('ui_ok'); this.onAuto?.(v) } if (v) this._cmd?.(null) }

  // ───── 常驻：队员卡、名牌、行动条 ─────
  _card(u) {
    const c = h('button.bt-card', { onclick: () => this._pickHero(u.uid) }, h('div.q-hd', headEl(u.id, 46, 48)), h('div.q-bd', h('div.q-nm', u.name, h('span.q-lv', u.lv + '级'), h('span.q-hpn')), h('div.q-hp', h('u'), h('i')), h('div.bang', h('i'), h('em'))), h('div.q-sts'))
    this.cards.set(u.uid, c); this.party.append(c)
  }
  _plate(e) {
    const p = h('div.bt-plate' + (e.boss ? '.boss' : ''), h('div.q-int'), h('div.q-pre'), h('div.q-foot', h('div.q-nm', e.id === 'zaishidianjin' ? null : h('small.q-pa', '怕'), e.id === 'zaishidianjin' ? null : elSeal(weakOf(e.el)), h('span', e.name), h('span.q-bdg')), h('div.q-hp', h('u'), h('i'), (e.boss && e.def.phases || []).map(x => h('s', { style: { left: x * 100 + '%' } }))), h('div.q-kn'), h('div.q-gauge', h('i'), h('span')), h('div.q-sts')))
    this.pl.append(p); this.plates.set(e.uid, p); p.children[2]._ay = '0'; p.children[1]._ay = '-50%'; if (e.id === 'zaishidianjin') p.querySelector('.q-hp').style.display = 'none'
    p.children[2].addEventListener('pointerdown', ev => { if (this._ringOn || this._skip) return; ev.stopPropagation(); this.peek(e) }); return p
  }
  sts(box, u) {
    const l = Object.entries(u.st).filter(([k]) => STATUS[k]), key = l.map(([k, s]) => k + s.n + (s.v || '')).join(); if (box.dataset.k === key) return; box.dataset.k = key
    box.replaceChildren(...l.slice(0, 5).map(([k, s]) => h('i' + (STATUS[k].bad ? '.bad' : ''), { title: STATUS[k].name + '：' + STATUS[k].desc }, STATUS[k].ch, k === 'ran' ? h('b', s.v) : k === 'zhuang' ? h('b', '+' + s.v) : s.n < 9 && s.n > 1 ? h('b', s.n) : null)))
  }
  /** 按 core 的真实状态刷新所有常驻信息 */
  sync() {
    const b = this.b
    for (const u of b.party) {
      const c = this.cards.get(u.uid), q = s => c.querySelector(s), t = (k, v) => c.classList.toggle(k, !!v), w = u.hp / u.maxHp * 100 + '%'
      t('down', u.down); t('beng', u.collapsed); t('hot', u.bang >= 70 && !u.collapsed); t('low', u.hp < u.maxHp * .3 && !u.down); t('cur', b.actor === u)
      q('.q-hp i').style.width = w; q('.q-hp u').style.width = w; q('.q-hpn').textContent = u.hp; q('.bang i').style.width = u.bang + '%'; q('.bang em').textContent = u.down ? '倒下了' : u.collapsed ? '崩了，躺 ' + u.collapsed : '绷 ' + u.bang; this.sts(q('.q-sts'), u)
    }
    for (const e of b.enemies) { if (!e.down) { this.syncFoe(e); continue } const p = this.plates.get(e.uid); if (p) { p.classList.add('bye'); this.plates.delete(e.uid); setTimeout(() => p.remove(), 300) } }
    this.xian.lastChild.replaceChildren(...Array.from({ length: 5 }, (_, i) => h(i < b.xian ? 'b' : 'i'))); this.xian.classList.toggle('full', b.xian >= 5)
    this.tea.replaceChildren(...(b.tea.length ? TEA.map((t, i) => h('i' + (b.tea[i] ? '.on2' : ''), TASTE[t][0])) : [])); if (!this._pre) this.showOrder()
  }
  syncFoe(e) {
    const p = this.plates.get(e.uid) || this._plate(e), q = s => p.querySelector(s), b = this.b, w = clamp(e.hp / e.maxHp) * 100 + '%'; q('.q-hp i').style.width = w; q('.q-hp u').style.width = w; p.classList.toggle('loose', e.loose); p.classList.toggle('mask', b.masked(e)); p.classList.toggle('boss', e.boss && !b.masked(e))
    const kn = e.loose + '/' + e.knots, box = q('.q-kn'); if (box.dataset.k !== kn) { box.dataset.k = kn; box.replaceChildren(...(e.loose ? [h('span.q-sd', '松动')] : e.id === 'zaishidianjin' ? [] : Array.from({ length: e.maxKnots }, (_, i) => h(i < e.knots ? 'b' : 'i')))) }
    const bd = e.def.badge?.(e, EL) || ''; q('.q-bdg').textContent = bd; q('.q-bdg').style.display = bd ? '' : 'none'; this.sts(q('.q-sts'), e)
    const g = q('.q-gauge'); g.style.display = e.gauge ? '' : 'none'; if (e.gauge) { const v = e.gauge.get(); g.firstChild.style.width = clamp(v / 100) * 100 + '%'; g.lastChild.textContent = e.gauge.name + ' ' + Math.round(v) + (e.id === 'tangpingkpi' ? '%' : ''); g.classList.toggle('max', v >= 100 && e.id === 'tangpingkpi') }
    this._intent(e, p)
  }
  _intent(e, p) {
    const b = this.b, m = b.moveOf(e), s = b.estimate(e), box = p.children[0]; if (!m || e.loose) { this.view.menace(e.uid, 0); box.style.visibility = 'hidden'; box.dataset.k = ''; return } box.style.visibility = ''
    const open = e.def.open?.(e), big = s.n * s.hits > (b.unit(s.uids[0])?.maxHp || 1) * .38, key = [m.id, s.n, s.hits, s.cui, s.uids.join(), s.guo, s.taunt, b.moveName(e)].join(); if (box.dataset.k === key) return; box.dataset.k = key
    const who = s.guo ? h('span.q-to.gg', '打自己人') : m.to === 'none' ? null : s.uids.length > 1 ? h('span.q-to', s.rand ? '乱打' : '全体') : s.uids.map(x => h('span.q-to' + (s.taunt ? '.gg' : ''), headEl(b.unit(x).id, 22, 24)))
    box.replaceChildren(h('div.q-seal.' + m.kind, KIND[m.kind]), h('div.q-tx', h('div.q-mv', b.moveName(e)), open ? h('div.q-nn.q-op', '破绽！打它') : s.n || s.cui || who ? h('div.q-nn', s.n ? h('b' + (big ? '.big' : ''), s.hits > 1 ? s.n + '×' + s.hits : s.n) : null, s.cui ? h('span.cui', '绷+' + s.cui) : null, who) : null)); box.classList.toggle('danger', m.kind === 'heavy' || big); this.view.menace(e.uid, m.kind === 'heavy' || m.kind === 'charge' ? 1 : big ? .5 : 0)
  }
  showOrder(opt) {
    const b = this.b, l = b.order(this.view.tall ? 8 : 9, opt), key = l.join() + !!opt + b.actor?.uid + l.map(x => b.unit(x).loose).join(''); if (this.order.dataset.k === key) return; this.order.dataset.k = key
    this.order.replaceChildren(...l.map((x, i) => { const u = b.unit(x); return h('div.q-sp' + (u.side === 'e' ? '.foe' : '') + (i || !b.actor ? '' : '.now') + (u.loose ? '.ls' : ''), this._head(u)) })); this.order.classList.toggle('pre', !!opt)
  }
  _head(u) {
    if (u.side === 'p') return headEl(u.id, 32, 36); const s = foeCanvas(u.id), c = document.createElement('canvas'); c.width = 64; c.height = 72; const g = c.getContext('2d'), k = Math.min(s.width, s.height * .8); g.imageSmoothingQuality = 'high'; g.drawImage(s, (s.width - k) / 2, s.height * .03, k, k * 72 / 64, 0, 0, 64, 72); c.style.width = '32px'; c.style.height = '36px'; return c
  }
  // 每帧：把名牌和飘字钉到人身上
  frame() {
    const v = this.view, top = v.tall ? 150 : 108, many = this.plates.size > 3; if (this._many !== many) this.E.classList.toggle('many', this._many = many)
    if (!((this._fr = (this._fr || 0) + 1) % 12) || !this._dk) { const E = this.E.getBoundingClientRect(), P = this.party.getBoundingClientRect(), k = v.tall ? 30 : 0; this._dk = { top: P.top - E.top - k, right: P.right - E.left } }
    for (const [uid, p] of this.plates) { // 签和名牌都不许出画，也不许钻到队员卡底下
      const on = v.actors.has(uid); if (p._on !== on) { p._on = on; p.style.visibility = on ? '' : 'hidden' } if (!on) continue; const [I, R, F] = p.children, a = v.actors.get(uid), t = v.screen(uid, 1), f = v.screen(uid, 0), D = this._dk
      if (!p._w || p._k !== I.dataset.k || !(this._fr % 24)) { p._k = I.dataset.k; p._w = I.offsetWidth / 2 + 5; p._f = [F.offsetWidth / 2 + 3, F.offsetHeight] }
      if (a.boss && !v.tall && this.plates.size === 1) this._put(I, Math.min(t.x + a.foe.w * v.px * .5 + 34, v.w * .56), Math.max(t.y + 26, 66)); else this._put(I, clamp(t.x, p._w, v.w - p._w), Math.max(t.y - 6, top))
      this._put(R, t.x, t.y * .3 + f.y * .7); let x = clamp(f.x, p._f[0], v.w - p._f[0]), y = f.y + 2; if (y + p._f[1] > D.top && (v.tall || f.x - p._f[0] < D.right + 6)) { if (v.tall || (this.plates.size > 1 && f.x - p._f[0] < D.right)) y = D.top - p._f[1]; else x = Math.max(x, D.right + p._f[0] + 6) } this._put(F, x, y)
    }
    for (const n of this.pins) { const s = v.screen(n.uid, n.k); this._put(n.e, clamp(s.x + (n.dx || 0), n.pad || 60, v.w - (n.pad || 60)), Math.max(s.y + (n.dy || 0), n.min || 60)) }
  }
  _put(e, x, y) { e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,${e._ay ?? '-100%'})` }
  _pin(e, uid, k, ms, o = {}) { const n = { e, uid, k, ...o }; e._ay = o.ay || '-50%'; this.pins.add(n); this.floats.append(e); const s = this.view.screen(uid, k); this._put(e, clamp(s.x + (n.dx || 0), n.pad || 60, this.view.w - (n.pad || 60)), Math.max(s.y + (n.dy || 0), n.min || 60)); this.view.wait(ms / 1000 * (this.speed > 1 ? this.speed * .85 : 1)).then(() => { this.pins.delete(n); e.remove() }); return n }

  // ───── 飘字、对白、横幅 ─────
  num(uid, n, cls = 'dmg', tag) { this._ni = (this._ni || 0) + 1; this._pin(h('div.bt-num.' + cls, h('span', tag ? h('small', tag) : null, String(n))), uid, .72, 950, { dx: ((this._ni * 37) % 60) - 30, dy: /bang|calm/.test(cls) ? 38 : ((this._ni * 23) % 30) - 15 }) }
  word(uid, text, cls = '') { this._wi = (this._wi || 0) + 1; this._pin(h('div.bt-word' + (cls ? '.' + cls : ''), h('span', text)), uid, 1.0, 1100, { dy: -8 - (this._wi % 3) * 24, min: 90 }) }
  say(uid, text, ms) {
    ms ??= 1500 + text.length * 75; if (!uid) return this.note(text, ms); this.floats.querySelectorAll(`.bt-say[data-u="${uid}"]`).forEach(e => e.remove()); const foe = this.b.unit(uid)?.side === 'e', t = this.view.tall
    this._pin(h('div.bt-say' + (foe ? '.foe' : ''), { 'data-u': uid }, h('span', text)), uid, foe && !t ? .72 : foe ? 1.02 : 1.08, ms, { ay: foe && !t ? '-50%' : '-100%', dx: foe ? (t ? 24 : 130) : -34, min: t ? 190 : 130, pad: t ? 112 : 130 })
  }
  last(uid, text, boss) { this._pin(h('div.bt-last' + (boss ? '.boss' : ''), h('span', text)), uid, .7, boss ? 3400 : 2300, { pad: Math.min(this.view.w / 2, text.length * (boss ? 14 : 10) + 14) }) }
  note(text, ms = 1800) { this.E.querySelectorAll('.bt-note').forEach(e => e.remove()); const e = h('div.bt-note', text); this.E.append(e); setTimeout(() => e.remove(), ms) }
  title(text, side = 'p', sub) { clearTimeout(this._bt); this.banner.className = 'bt-banner ' + side; void this.banner.offsetWidth; this.banner.classList.add('show'); this.banner.replaceChildren(h('span', text), sub ? h('small', sub) : ''); this._bt = setTimeout(() => this.banner.classList.remove('show'), 1200 / this.speed) }
  bump(uid) { const c = this.cards.get(uid); if (c) { c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump') } }

  // ───── 按准：墨环收拢到红圈上那一刻按 ─────
  /** → 2 准 / 1 还行 / 0 没按。win=判定窗倍率；o.lb 圈里的字。
   *  误差按真实毫秒算：从上一帧推到手指落下的那一刻，再扣掉屏幕和触屏的迟滞。倍速时圈不会跟着快到按不住。 */
  ring(uid, mode, dur = .72, win = 1, o = {}) {
    const v = this.view; v.rush = false; if (this.auto) return v.wait(dur * .35).then(() => (this.b.rng() < .4 ? 2 : 1)); if (this.settings.autoTiming) return v.wait(dur * .6).then(() => 1)
    return new Promise(res => {
      const e = h('div.q-rg.' + mode, svg('<svg viewBox="-60 -60 120 120"><circle class="q-t0" r="25"/><circle class="q-t1" r="25"/><path class="q-mk" d="M-34 0h9M25 0h9M0-34v9M0 25v9"/><circle class="q-mv" r="25"/></svg>'), h('div.q-lb', o.lb || (mode === 'atk' ? '按！' : '挡！'))), n = this._pin(e, uid, .55, 9e6), mv = e.querySelector('.q-mv')
      const pace = v.speed * v.tempo, real = dur / Math.min(v.speed, 1.25); let k = 0, at = performance.now(), over = false; this._ringOn = true; this.ringT = { k: () => k }
      const end = g => {
        if (over) return; over = true; tw.kill(); this._press = null; this._ringOn = false; mv.style.transform = 'scale(1)'; e.classList.add('g' + g); e.querySelector('.q-lb').textContent = (o.res || (mode === 'atk' ? ['……', '还行', '准！'] : ['挨着了', '挡住', '卸掉！']))[g]
        this.sfx(['timing_miss', 'timing_good', 'timing_perfect'][g]); setTimeout(() => { this.pins.delete(n); e.remove() }, 380); res(g)
      }
      const tw = v.tween(real * 1.22 * pace, t => { k = t * 1.22; at = performance.now(); mv.style.transform = `scale(${Math.max(.3, 1 + (1 - k) * 2.3).toFixed(3)})`; mv.style.opacity = k > 1 ? Math.max(0, 1 - (k - 1) * 4) : Math.min(1, k * 3) }, 'lin'); tw.then(() => end(0))
      this._press = ev => {
        const touch = ev?.pointerType === 'touch', live = v.eng.running && ev?.timeStamp, since = live ? clamp((ev.timeStamp - at) / 1000, -.02, .05) : 0, lag = live ? (touch ? .045 : .02) : 0, kk = k + (since - lag) / real
        if (kk < .42) return; const ms = Math.abs(kk - 1) * real * 1000, w = win * (touch ? 1.25 : 1); end(ms <= 68 * w ? 2 : ms <= 165 * w ? 1 : 0)
      }
    })
  }

  // ───── 特写 ─────
  /** 合击 / 焚甲马的切入画面 */
  async cutin(name, ids, art) {
    const c = h('div.bt-cut' + (art ? '.jm' : ''), art ? [h('div.q-jm', art), h('b', name)] : [h('div.q-cs', ids.map((id, i) => h('div.q-c', { style: { '--i': i } }, headEl(id, 210, 210, 'angry', 1.35)))), h('b', name)]); this.E.append(c); await this.view.wait(art ? .62 : .72); c.classList.add('out'); setTimeout(() => c.remove(), 180)
  }
  flash(col = '#fff6e0') { if (this.settings.reduceMotion) return; const f = this.flashEl; f.style.background = col; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on') }
  /** 初见：先认认它。点一下就过，不点自己也会过 */
  async meet(e) {
    const d = e.def; this.meetEl.replaceChildren(h('div.q-mh', h('b', e.name), h('span', '怕', elSeal(weakOf(e.el))), h('em', '头一回见')), h('p', d.tip)); this.meetEl.classList.add('show'); this.sfx('page')
    await new Promise(r => { this._skip = r; this.view.wait(this.auto ? .9 : 2.2 + d.tip.length * .075).then(r) }); this._skip = null; this.meetEl.classList.remove('show')
  }

  // ───── 指令 ─────
  /** 等玩家下指令；自动战斗打开时返回 null */
  command(u) {
    if (this.auto) return Promise.resolve(null); this.u = u; this.view.rush = false; this.sfx('turn', { vol: .4 }); this.sync(); this.whose(u); this.banner.classList.remove('show'); this.floats.querySelectorAll('.bt-say.foe').forEach(x => x.remove())
    return new Promise(res => { this._cmd = a => { this._cmd = null; this._pre = null; this.whose(null); this.closePanel(); this.cmd.replaceChildren(); this.E.classList.remove('aiming'); this.E.querySelectorAll('.sel').forEach(e => e.classList.remove('sel')); this.showOrder(); this.clearPre(); this.coach(null); res(a) }; this.main(); const f = this.later; this.later = null; f?.() })
  }
  /** 轮到谁：头顶一块牌子、按钮上方一条名签，都写着他打什么属性 */
  whose(u) {
    this.whoPin && (this.pins.delete(this.whoPin), this.whoPin.e.remove()); this.whoPin = null; this.whoBar?.remove(); this.whoBar = null; this.E.classList.toggle('mine', !!u); if (!u) return
    const el = SKILLS[u.skills[0]]?.el
    this.whoPin = this._pin(h('div.bt-who', h('b', u.name)), u.uid, 1.02, 9e8, { ay: '-100%' })
    this.whoBar = h('div.bt-turn', headEl(u.id, 44, 44), h('span', h('small', '轮到'), h('b', u.name)), el ? h('span.q-tw', '出手', elSeal(el)) : null); this.cmd.parentNode.append(this.whoBar)
  }
  main() {
    const u = this.u, b = this.b, basic = u.skills[0], cs = b.combosOf(u), jm = b.cardsOf(u), ok = cs.some(id => !b.cannot(u, { kind: 'combo', id })); this.E.classList.remove('aiming'); this.closePanel(); this.level = 'main'; const left = jm.filter(id => !b.burnt.includes(b.burntKey(u, id))).length
    let tm, held = false   /* 触屏按住「打」「歇」：先看这一下多疼、绷变多少、轮到谁，松手不出招 */
    const up = e => { clearTimeout(tm); if (held) { e.currentTarget.classList.remove('held'); this.hover(null); setTimeout(() => { held = false }, 60) } }
    const B = (key, ch, sub, fn, o = {}) => h('button.bt-b.' + key + (o.glow ? '.glow' : '') + (o.off ? '.off' : ''), { onpointerdown: e => { held = false; const el = e.currentTarget; if (o.pre && !o.off && e.pointerType !== 'mouse') tm = setTimeout(() => { held = true; el.classList.add('held'); this.hover(o.pre) }, 380) }, onpointerup: up, onpointerleave: up, onpointercancel: up, oncontextmenu: e => e.preventDefault(), onclick: () => { if (held) { held = false; return } if (o.off) { this.sfx('ui_error'); return this.note(o.why) } this._lastK = key; fn() }, onpointerenter: e => e.pointerType === 'mouse' && this.hover(o.pre), onfocus: () => kbd() && this.hover(o.pre), 'data-k': key }, h('span.q-ch', ch), h('span.q-sub', sub), o.n ? h('span.q-cnt', o.n) : null, kc(o.k))
    this.cmd.replaceChildren(
      B('atk', '打', [elSeal(SKILLS[basic].el), SKILLS[basic].name], () => this.aim({ kind: 'skill', id: basic }), { k: 1, pre: { kind: 'skill', id: basic } }),
      B('skill', '招', u.st.jing ? '被静音了' : '招式', () => this.list('skill'), { k: 2, off: u.st.jing || u.skills.length < 2, why: u.st.jing ? '嘘——' : '还没学会别的' }),
      B('rest', '歇', '降绷 攒闲', () => this.go({ kind: 'rest' }), { k: 3, pre: { kind: 'rest' }, glow: u.bang >= 65 || this.restHint }),
      B('combo', '合', '合击', () => this.list('combo'), { k: 4, off: !cs.length || u.st.jing, why: u.st.jing ? '嘘——' : b.party.length < 2 ? '一个人，合什么' : '还没这个默契', glow: ok && !this.restHint }),
      B('item', '吃', '吃喝', () => this.list('item'), { k: 5, off: !b.items().length, why: '包里空空的' }),
      B('burn', '焚', '甲马', () => this.list('burn'), { k: 6, off: !jm.length, why: u.name + '没带甲马', n: left }))
    this.clearPre(); this._pre = null; this.showOrder(); if (kbd()) (this.cmd.querySelector(`[data-k="${this._lastK || 'atk'}"]`) || this.cmd.firstChild).focus({ preventScroll: true })
  }
  go(a) { this.sfx('ui_ok'); this._cmd?.(a) }
  /** 悬停/聚焦：在行动条、名牌、绷条上预演 */
  hover(a) {
    this.clearPre(); this._pre = a || null; const b = this.b, u = this.u; if (!a || !this._cmd || b.cannot(u, a)) return this.showOrder()
    const list = a.kind !== 'burn' && b.toOf(a) === 'enemy' && !a.target ? b.foes(u).map(f => ({ ...a, target: f.uid })) : [a]; let last = null
    for (const x of list) { const p = last = b.preview(u, x); for (const [uid, q] of Object.entries(p.hits)) this._showPre(uid, q) } this.showOrder({ time: last.time, delay: list.length === 1 ? last.delay : {} })
    if (last.bang) { const c = this.cards.get(u.uid), nb = clamp((u.bang + last.bang) / 100) * 100; c.style.setProperty('--nb', nb + '%'); c.classList.add('prv'); c.classList.toggle('boom', nb >= 100) }
  }
  _showPre(uid, q) {
    const p = this.plates.get(uid); if (!p) return; if (this.b.masked(this.b.unit(uid))) { p.children[1].replaceChildren(h('b', '？')); p.children[1].classList.add('show'); return } const t = q.kill ? ['k', '能解开'] : q.breaks ? ['b', '能打松'] : q.weak ? ['w', '克'] : q.res ? ['r', q.res] : null, jin = this.b.unit(uid).id === 'zaishidianjin'
    p.children[1].replaceChildren(jin ? h('b', '劲+7') : h('b' + (q.weak ? '.w' : q.res ? '.q-r' : ''), '−' + q.n), t && !jin ? h('span.' + t[0], t[1]) : ''); p.children[1].classList.add('show'); p.querySelectorAll('.q-kn b').forEach((e, i, l) => e.classList.toggle('will', i >= l.length - q.knots))
  }
  clearPre() { for (const p of this.plates.values()) { p.children[1].classList.remove('show'); p.querySelectorAll('.will').forEach(e => e.classList.remove('will')) } this.cards.forEach(c => c.classList.remove('prv', 'boom')) }

  list(kind) {
    const u = this.u, b = this.b; this.sfx('ui_open')
    const row = (a, o) => {
      const why = b.cannot(u, a), show = () => { this.hover(a); this.detail(o.d, o.f, o.x) }; let tm
      const e = h('button.bt-row' + (why ? '.off' : ''), { onclick: () => { if (this._held) { this._held = false; return } if (why) { this.sfx('ui_error'); return this.note(why) } this.aim(a) }, onpointerenter: ev => ev.pointerType === 'mouse' && show(), onfocus: () => kbd() && show(), onpointerdown: () => { this._held = false; tm = setTimeout(() => { this._held = true; e.classList.add('held'); show() }, 380) }, oncontextmenu: ev => ev.preventDefault() }, o.ic, h('span.q-nm', o.n), h('span.q-r', o.r), h('span.q-ds', o.d))
      for (const k of ['pointerup', 'pointerleave', 'pointercancel']) e.addEventListener(k, () => { clearTimeout(tm); e.classList.remove('held') }); return e
    }
    const pace = t => (t <= .75 ? h('i.q-qk', '快') : t >= 1.15 ? h('i.q-sl', '慢') : null)
    const sk = (a, s) => row(a, { n: s.name, d: (a.kind === 'combo' && b.stale(a.id) ? '（刚合过，贵一格）' : '') + s.desc, f: s.flavor, x: a.kind === 'combo' ? s.who.map(i => b.hero(i)?.name).join('＋') : '', ic: s.els ? h('i.q-els', s.els.map(x => h('b.' + x))) : elSeal(s.el) || h('i.q-el.q-no', { enemy: '控', party: '群', self: '己', ally: '护' }[s.to]),
      r: [pace(s.time), b.cost(a) ? pips(b.cost(a), b.cost(a) > b.xian ? '.lack' : '') : null, b.bangCost(u, s) ? h('em' + (u.bang + s.bang >= 100 ? '.boom' : ''), '绷+' + s.bang) : null] })
    const rows = {
      skill: () => u.skills.slice(1).map(id => sk({ kind, id }, SKILLS[id])), combo: () => b.combosOf(u).map(id => sk({ kind, id }, COMBOS[id])),
      item: () => b.items().sort((x, y) => (TEA.indexOf(ITEMS[x].taste) + 9) % 9 - (TEA.indexOf(ITEMS[y].taste) + 9) % 9).map(id => { const it = ITEMS[id], nx = b.tea.length && TEA[b.tea.length] === it.taste; return row({ kind, id }, { n: it.name, d: it.desc, f: it.flavor, ic: h('span.q-im', itemEl(id, 34)), r: [it.taste ? h('i.q-ts.' + it.taste + (nx ? '.nx' : ''), TASTE[it.taste]) : it.el ? elSeal(it.el) : null, b.snack(u, id) ? h('i.q-qk', '顺手') : null, h('em', it.key ? '' : '×' + b.count(id))] }) }),
      burn: () => b.cardsOf(u).map(id => { const j = JIAMA[id]; return row({ kind, id }, { n: '焚·' + j.name, d: j.bdesc, f: j.flavor, ic: h('span.q-im', jiamaEl(id, 28, 40, true)), r: h('i.q-qk', '不占回合') }) }),
    }[kind]()
    const hint = { item: b.troop.boss ? '苦、甜、回味，按顺序吃下去试试' : u.mem.snack ? '苦、甜、回味凑齐，掉落翻倍' : '顺手吃一口，不占回合', burn: '每张每场只能焚一次', combo: '队友得站着', skill: u.name + '会的' }[kind]
    this.panel.replaceChildren(h('div.q-ph', h('b', { skill: '招式', combo: '合击', item: '吃喝', burn: '甲马' }[kind]), h('span', hint), h('button.bt-x', { onclick: () => this.back() }, '返回')), h('div.q-pl', rows), this.det = h('div.q-pd')); this.panel.classList.add('show'); this.E.classList.add('listing'); this.level = 'list'; this.kind = kind
    this.detail(null, '按住一行，看细的。'); if (kbd()) rows[0]?.focus({ preventScroll: true })
  }
  detail(d, f, x) { this.det?.replaceChildren(d ? h('span', x ? h('b', x + '　') : null, d + ' ') : '', f ? h('i', f) : '') }
  closePanel() { this.panel.classList.remove('show'); this.E.classList.remove('listing') }
  back() { if (this.level === 'main') return; this.sfx('ui_back'); if (this.level === 'aim' && this._from === 'list') { this.E.classList.remove('aiming'); this._unsel(); this.list(this.kind) } else { this._unsel(); this.main() } }
  _unsel() { this.E.querySelectorAll('.sel').forEach(e => e.classList.remove('sel')) }

  /** 选目标：只有一个可选就直接出手；否则点谁打谁 */
  aim(a) {
    const b = this.b, to = b.toOf(a), pool = to === 'enemy' ? b.foes(this.u) : to === 'ally' ? (a.kind === 'item' && ITEMS[a.id].revive ? b.party : b.allies(this.u)) : null; if (!pool || pool.length < 2) return this.go({ ...a, target: pool?.[0]?.uid })
    this.sfx('ui_ok'); this._from = this.level; this.level = 'aim'; this.closePanel(); this.E.classList.add('aiming'); this.hover(a); const foe = to === 'enemy', score = foe ? e => { if (b.masked(e)) return 0; const q = b.preview(this.u, { ...a, target: e.uid }).hits[e.uid]; return q ? (q.kill ? 9e3 : 0) + (q.breaks ? 5e3 : 0) + (q.weak ? 1e3 : 0) + q.n : 0 } : p => -(p.hp / p.maxHp + (100 - p.bang) / 400), s = pool.map(score)
    this._aim = { a, pool, i: s.indexOf(Math.max(...s)), foe }; const left = p => foe ? this.view.screen(p.uid, .5).x : b.party.indexOf(p)   // 从左到右，和画面上站的顺序一样
    this.cmd.replaceChildren(h('div.bt-aim', h('b', foe ? '冲谁？' : '给谁？'), h('span', h('i', '点下面，'), h('i', '或直接点人')), h('button.bt-x', { onclick: () => this.back() }, '返回')), h('div.bt-tgs' + (pool.length > 3 ? '.many' : ''), [...pool].sort((p, q) => left(p) - left(q)).map(p => this._tgt(a, p, foe)))); this._mark()
  }
  /** 选目标的按钮，放在拇指够得着的地方：名字、怕什么、这一下多疼 */
  _tgt(a, p, foe) {
    const q = foe && !this.b.masked(p) ? this.b.preview(this.u, { ...a, target: p.uid }).hits[p.uid] : null
    const fear = foe && p.id !== 'zaishidianjin' && !this.b.masked(p)
    const sub = foe ? q ? ['−' + q.n, q.kill ? h('em', '能解开') : q.breaks ? h('em', '能打松') : q.weak ? h('em', '打对了') : q.res ? h('em.q-r', '不太怕') : null] : '？' : h('span.q-hh', { style: { '--k': p.hp / p.maxHp * 100 + '%' } }, `${p.hp}/${p.maxHp}`)
    return h('button.bt-tg', { onclick: () => this._shoot(p.uid), 'data-uid': p.uid }, h('span.q-n', h('span', p.name)), h('span.q-s', fear ? ['怕', elSeal(weakOf(p.el))] : null, sub))
  }
  _mark() { const { a, pool, i, foe } = this._aim; this._unsel(); this.cmd.querySelector(`.bt-tg[data-uid="${pool[i].uid}"]`)?.classList.add('sel'); (foe ? this.plates : this.cards).get(pool[i].uid)?.classList.add('sel'); if (foe && kbd()) { const p = this.b.preview(this.u, { ...a, target: pool[i].uid }); this.showOrder({ time: p.time, delay: p.delay }) } }
  _shoot(uid) { this.go({ ...this._aim.a, target: uid }) }
  _pickHero(uid) { if (this._cmd && this.level === 'aim' && !this._aim.foe) { if (this._aim.pool.some(p => p.uid === uid)) this._shoot(uid) } else this.peek(this.b.unit(uid)) }
  _tap(e) {
    if (this._ringOn) { e.preventDefault(); return this._press?.(e) } if (this._skip) return this._skip()
    if (this.tip.classList.contains('show')) this.tip.classList.remove('show'); if (e.target.closest('button,.bt-panel,.bt-end')) return; if (!this._cmd) { if (!this._result) this.view.rush = true; return } // 等着的时候点一下：快进到下次该你
    if (this.level === 'list') return this.back()
    const r = this.E.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (this.level === 'aim') { const id = this.view.hitTest(x, y, this._aim.foe ? 'e' : 'p'); if (id && this._aim.pool.some(p => p.uid === id)) this._shoot(id) } else { const id = this.view.hitTest(x, y); if (id) this.peek(this.b.unit(id)) }
  }
  /** 看看这家伙：怕什么、有什么毛病、身上挂着什么 */
  peek(u) {
    if (this._cmd && this.level === 'aim' && u.side === 'e' && this._aim.foe) return this._shoot(u.uid); this.sfx('page', { vol: .5 }); const foe = u.side === 'e'
    this.tip.replaceChildren(h('div.q-th', h('b', u.name), foe ? h('span', '怕', elSeal(weakOf(u.el)), '　扛得住', elSeal(EL[u.el].beats)) : h('span', `心力 ${u.hp}/${u.maxHp}`)), h('div.q-tb', foe ? u.def.tip : '绷越高，出手越重（满了加六成）。到一百就崩：躺两回合，挨打更疼。'), foe && !u.def.noKnot && u.id !== 'zaishidianjin' ? h('div.q-ts2', h('span.q-kn1'), h('b', u.loose ? '松动了' : `${u.knots} 个结`), u.loose ? '现在打它最疼。' : `打它就掉，用${EL[weakOf(u.el)]?.name || weakOf(u.el)}打掉得快。打空了它就松动：歇一回合，挨打更疼。`) : '', ...Object.keys(u.st).filter(k => STATUS[k]).map(k => h('div.q-ts2', h('i' + (STATUS[k].bad ? '.bad' : ''), STATUS[k].ch), h('b', STATUS[k].name), STATUS[k].desc))); this.tip.classList.add('show')
  }
  key(k) {
    if ((k === 't' || k === 'T') && !this._result) return this.setAuto(!this.auto), true; if (k === 'next' && !this._result) return this.setSpeed(), true
    if (this._ringOn) { if (k === 'ok') this._press?.(window.event); return true } if (this._skip && (k === 'ok' || k === 'back')) return this._skip(), true; if (this._result) return this._result(k); if (this.tip.classList.contains('show')) { this.tip.classList.remove('show'); if (k === 'back' || k === 'ok') return true }
    if (!this._cmd) { if (k === 'ok') this.view.rush = true; return true } if ((k === 'f' || k === 'F') && this.bFlee.style.display !== 'none') return this._cmd({ kind: 'flee' }), true
    if (k === 'back') return this.back(), true; if (this.level === 'main' && +k >= 1 && +k <= 6) return this.cmd.children[k - 1]?.click(), true; if (this.level === 'list' && +k >= 1) return this.panel.querySelector('.q-pl')?.children[k - 1]?.click(), true; const dir = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[k]
    if (this.level === 'aim') { const A = this._aim; if (dir) { A.i = (A.i + (dir[0] || dir[1]) + A.pool.length) % A.pool.length; this._mark(); this.sfx('ui_move') } else if (k === 'ok') this._shoot(A.pool[A.i].uid); else if (k === 'tab') { const s = this.level; this.level = ''; this.peek(A.pool[A.i]); this.level = s } return true }
    const l = [...(this.level === 'list' ? this.panel.querySelector('.q-pl') : this.cmd).children], c = l.indexOf(document.activeElement); if (k === 'ok') { (c >= 0 ? l[c].click() : l[0]?.focus({ preventScroll: true })); return true } if (!dir) return true; if (c < 0) { l[0]?.focus({ preventScroll: true }); return true }
    const a = l[c].getBoundingClientRect(); let best = null, bs = 1e9; for (const q of l) { if (q === l[c]) continue; const r = q.getBoundingClientRect(), dx = r.x + r.width / 2 - a.x - a.width / 2, dy = r.y + r.height / 2 - a.y - a.height / 2, al = dx * dir[0] + dy * dir[1]; if (al < 6) continue; const s = al + Math.abs(dx * dir[1] + dy * dir[0]) * 2.5; if (s < bs) { bs = s; best = q } }
    if (best) { best.focus({ preventScroll: true }); best.scrollIntoView({ block: 'nearest' }); this.sfx('ui_move') } return true
  }

  // ───── 教学小条 ─────
  coach(text, at = '', point) {
    const c = this.coachEl; this.E.querySelectorAll('.bt-pt').forEach(x => x.classList.remove('bt-pt')); this.E.classList.remove('teaching'); if (!text) return c.classList.remove('show')
    c.replaceChildren(h('span', text)); c.className = 'bt-coach show ' + at; this.sfx('toast', { vol: .4 }); if (point) { const l = this.E.querySelectorAll(point); l.forEach(x => x.classList.add('bt-pt')); if (/bt-b/.test(point)) this.E.classList.add('teaching') }
  }

  // ───── 结算 ─────
  /** 胜：点「走吧」后返回 'ok'；败：'retry' | 'easy' | 'leave' */
  result(info) {
    this.E.classList.add('ended'); let res; const p = new Promise(r => { res = r }), btn = (t, v, pri) => h('button.btn' + (pri ? '.pri' : ''), { onclick: () => res(v) }, t)
    const box = info.win ? h('div.bt-end.win', h('div.q-pm', postmark({ top: '云南大理', mid: '解开', bottom: '第' + info.turns + '轮', color: '#c8402f', size: 104, rot: -9 })), h('div.sheet.carve.q-bd', h('div.q-h', info.boss ? '松开了。' : '散了，散了。'),
      h('div.q-ms', info.rows.map(r => h('div.q-m', headEl(r.id, 50, 56, r.ups ? 'laugh' : 'smile'), h('div', h('b', r.name + ' ' + r.lv + '级', r.ups ? h('em', '升级') : null), h('div.q-xb', h('i', { style: { width: r.pct0 * 100 + '%' }, 'data-w': r.pct * 100 + '%' })), h('small', '心得 +' + r.exp), r.skills.map(s => h('small.q-ns', '学会「' + s + '」')))))),
      info.style?.length ? h('div.q-sty', info.style.map(x => h('i', x)), h('span', '心得多' + ['', '一', '两', '三'][info.style.length] + '成')) : null,
      info.lasts?.length ? h('div.q-ls', h('small', '它们没说出口的 ' + info.lastN + '/' + info.lastAll), info.lasts.slice(0, 3).map(l => h('p', l.fresh ? h('em', '新') : null, '「' + l.text + '」'))) : null,
      h('div.q-lt', info.items.map(([n, c, id]) => h('span', itemEl(id, 30), n + (c > 1 ? ' ×' + c : ''))), info.money ? h('span.q-mo', '钱 +' + info.money) : null), btn('走吧', 'ok', true)))
      : h('div.bt-end.lose', h('div.sheet.carve.q-bd', waxSeal(82, '歇'), h('div.q-h', info.easyFirst ? '先躺会儿。' : info.head || '先躺会儿。'), h('p', info.near ? h('b', info.near) : null, info.near ? h('br') : null, info.tip), info.keep ? h('small.q-kp', info.keep) : info.easyFirst && info.canEasy && info.soft ? h('small.q-kp', info.soft) : null, h('div.q-bs', btn(info.keep ? '接着打' : '再来一次', 'retry', !info.easyFirst), info.canEasy ? btn(info.keep ? '调轻松点接着打' : '调轻松点再来', 'easy', info.easyFirst) : null, btn(info.leave, 'leave'))))
    this.E.append(box); requestAnimationFrame(() => requestAnimationFrame(() => box.querySelectorAll('[data-w]').forEach(e => { e.style.width = e.dataset.w }))); const bs = [...box.querySelectorAll('button')]; let i = 0; if (kbd()) bs[0].focus()
    this._result = k => { if (k === 'ok') bs[i].click(); else if (['left', 'right', 'up', 'down'].includes(k)) { i = (i + (k === 'left' || k === 'up' ? -1 : 1) + bs.length) % bs.length; bs[i].focus() } return true }
    return p.then(r => { this._result = null; this.sfx('ui_ok'); box.remove(); return r })
  }
}
