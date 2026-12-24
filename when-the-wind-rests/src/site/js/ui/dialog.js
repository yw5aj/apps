// 对话框、旁白、选项、历史回看
import { h, kc, wait } from './dom.js'
import { pushLayer, spatial } from './input.js'
import { portraitEl, hasPortrait, inkOf, ico, postmark } from './artkit.js'
import { ff } from './ff.js'
import { S, saveSettings } from '../state.js'

const SPEED = [62, 34, 17, 0]                                   // 每字毫秒，对应设置 textSpeed
const PAUSE = { '，': 90, '、': 70, '。': 240, '！': 220, '？': 240, '；': 160, '：': 120, '…': 110, '—': 60, '\n': 200 }

export function createDialog(root, ui) {
  const L = h('div.por.l'), R = h('div.por.r')
  const nm = h('div.nm.stampname.ink'), tx = h('div.tx'), nx = h('div.nx', ico('next')), pmBox = h('div.pm')
  const tool = (icon, label, key, fn) => h('button', { 'aria-label': label, title: `${label} ${key}`, onclick: e => { e.stopPropagation(); fn() } }, ico(icon), kc(key))
  const bAuto = tool('auto', '自动播放', 'T', () => setAuto(!S.settings.autoPlay))
  const bFast = tool('fast', '快进', 'F', () => setFast())
  const bLog = tool('log', '回看', 'H', () => api.openLog())
  const note = h('div.note.lift', h('div.pp.sheet', pmBox, h('div.rule'), tx, nx), nm)
  const catcher = h('div.catch')
  const el = h('div.dlg', catcher, L, R, note, h('div.tools', bAuto, bFast, bLog))
  root.append(el)

  const log = []
  let open = false, popLayer = null, ffT = 0
  let cur = null                                                // 正在显示的一页 {spans, i, done, resolve}
  let timer = 0
  const slots = { l: null, r: null }                            // {id, expr}
  const fast = () => ff.on || ui.opts.fast

  function setFast() { ff.sticky = !ff.sticky; bFast.classList.toggle('act', ff.sticky) }
  function setAuto(v) { S.settings.autoPlay = v; bAuto.classList.toggle('act', v); saveSettings(); if (v && cur?.done) schedule() }
  bAuto.classList.toggle('act', S.settings.autoPlay)

  // ---------- 开合 ----------
  function show() {
    if (open) return
    open = true; el.classList.add('open'); ui.hud.hide('dialog')
    popLayer = pushLayer({ name: 'dialog', repeat: true, key(k, e) {
      if (e.repeat && /^(up|down|left|right)$/.test(k)) return true          // 按着方向键走进一段戏：连发的方向键不算翻页，也不算快进、回看
      if (k === 'ok' || k === 'down' || k === 'right') { if (e.repeat) ff.key(true); else advance() }
      else if (k === 'skip') ff.key(true)
      else if (k === 'log' || k === 'up') api.openLog()
      else if (k === 't' || k === 'T' || k === 'prev') { if (!e.repeat) setAuto(!S.settings.autoPlay) }
      else if (k === 'f' || k === 'F') { if (!e.repeat) setFast() }
      else return false
      return true
    }, keyup(k) { if (k === 'skip' || k === 'ok') ff.key(false) } })
    // 快进：每 50ms 推一句
    ffT = setInterval(() => { el.classList.toggle('ff', ff.on); if (ff.on && cur) cur.done ? next() : finish() }, 50)
  }
  function setPm() {                                            // 纸角邮戳：此刻在哪
    const name = (ui.game?.mapDef?.name || '大理').replace(/[·・].*/, '').slice(0, 5)
    if (pmBox.dataset.n === name) return
    pmBox.dataset.n = name; pmBox.replaceChildren(postmark({ top: name, mid: S.ch < 1 ? '23:47' : '有信', bottom: '慢 递', size: 96, rot: -9 }))
  }

  // ---------- 立绘 ----------
  function put(side, id, expr) {
    const box = side === 'l' ? L : R, s = slots[side]
    if (s?.id === id && s.expr === expr) return
    const same = s?.id === id
    slots[side] = { id, expr }
    const H = Math.min(1024, Math.round(innerHeight * (innerHeight < 520 ? .72 : innerWidth < innerHeight ? .38 : .6)))
    box.replaceChildren(portraitEl(id, expr, H))
    if (!same) { box.classList.remove('in', 'talk'); void box.offsetWidth }
    else { box.classList.remove('hop'); void box.offsetWidth; box.classList.add('hop') }
  }
  function stagePortraits(id, expr, inner) {
    if (!hasPortrait(id)) { L.classList.remove('talk'); R.classList.remove('talk'); return null }
    let side = id === 'zhouyi' ? 'l' : 'r'
    if (id !== 'zhouyi') {                                      // 周逸不在场时，另外两人分坐左右
      if (slots.l?.id === id) side = 'l'
      else if (slots.r && slots.r.id !== id && !slots.l) side = 'l'
      else if (slots.r && slots.r.id !== id && slots.l && slots.l.id !== 'zhouyi') side = lastSide === 'l' ? 'r' : 'l'
    } else if (slots.l && slots.l.id !== 'zhouyi') { R.classList.remove('in', 'talk'); slots.r = null; const o = slots.l; put('r', o.id, o.expr); R.classList.add('in') }
    put(side, id, expr); lastSide = side
    const me = side === 'l' ? L : R, other = side === 'l' ? R : L
    me.classList.add('in', 'talk'); me.classList.toggle('think', !!inner)
    other.classList.remove('talk', 'think')
    return side
  }
  let lastSide = 'l'

  // ---------- 排字 ----------
  // 太长就按标点拆页，保证最后一行不被截掉
  function pages(text) {
    const fs = parseFloat(getComputedStyle(tx).fontSize) * 1.025, w = tx.clientWidth || 600
    const lh = parseFloat(getComputedStyle(tx).lineHeight), rows = Math.max(2, Math.floor((parseFloat(getComputedStyle(tx).maxHeight) + 2) / lh))
    const cols = Math.floor(w / fs)
    const out = []; let page = '', row = 0, col = 0, cut = -1
    for (const ch of text) {
      const cw = ch.charCodeAt(0) < 0x2e80 && !/[…—“”]/.test(ch) ? .56 : 1
      if (ch === '\n') { row++; col = 0 } else if (col + cw > cols) { row++; col = cw } else col += cw
      if (row >= rows) {
        const keep = cut > page.length * .4 ? cut : page.length
        out.push(page.slice(0, keep)); page = page.slice(keep); row = 0; col = 0; cut = -1
        for (const c of page) { const k = c.charCodeAt(0) < 0x2e80 ? .56 : 1; if (col + k > cols) { row++; col = k } else col += k }
        if (ch === '\n') continue
      }
      page += ch
      if (/[。！？…；，”]/.test(ch)) cut = page.length
    }
    if (page) out.push(page)
    return out
  }
  function typeset(text, flex, from, inner) {
    tx.replaceChildren(); const box = flex ? h('div') : tx; if (flex) tx.append(box)
    if (from) box.append(h('i.from', { style: { fontStyle: 'normal' } }, from))
    const spans = []; let bold = null, act = null                // act：台词里的（小动作），小一号、淡一点
    for (const ch of text) {
      if (ch === '*') { bold = bold ? null : box.appendChild(h('b')); continue }     // *重音*
      const s = document.createElement('span'); s.textContent = ch; 
      if (ch === '（' && !inner && !flex) act = box.appendChild(h('i.tiny'))
      ;(act || bold || box).append(s); spans.push(s); if (ch === '）') act = null
    }
    return spans
  }
  function runPage(text, { flex, from, voice, inner }) {
    return new Promise(resolve => {
      clearTimeout(timer); note.classList.remove('done')
      cur = { spans: typeset(text, flex, from, inner), i: 0, done: false, resolve, n: text.length, born: performance.now(), voice }
      if (fast() || SPEED[S.settings.textSpeed] === 0) finish(); else tick()
    })
  }
  function tick() {
    if (!cur || cur.done) return
    const s = cur.spans[cur.i++]
    if (!s) return finish()
    s.classList.add('v')
    if (cur.voice && cur.i % 2 && s.textContent.trim() && !PAUSE[s.textContent]) ui.snd('type', { vol: quiet ? .12 : .35, rate: cur.voice })
    const next = cur.spans[cur.i]?.textContent, p = PAUSE[s.textContent] && !PAUSE[next] && next !== '”' ? PAUSE[s.textContent] : 0
    timer = setTimeout(tick, SPEED[S.settings.textSpeed] + p * (S.settings.textSpeed === 2 ? .5 : 1))
  }
  function finish() {
    if (!cur || cur.done) return
    clearTimeout(timer); cur.done = true; for (const s of cur.spans) s.classList.add('v'); note.classList.add('done'); schedule()
  }
  function schedule() {                                         // 自动/快进时安排下一句
    clearTimeout(timer)
    if (ff.on) return                                           // 由 ffT 推进
    if (ui.opts.fast) { if (ui.opts.autoplay) timer = setTimeout(next, 12) }
    else if (ui.opts.autoplay) timer = setTimeout(next, 260)
    else if (S.settings.autoPlay) timer = setTimeout(next, 700 + cur.n * 85)
  }
  function next() { if (!cur?.done) return; const c = cur; cur = null; note.classList.remove('done'); c.resolve() }
  function advance() {
    if (!cur) return
    if (!cur.done) { finish(); return }
    if (performance.now() - cur.born < 90 && !fast()) return    // 防止一次点按跳两句
    if (!quiet) ui.snd('page', { vol: .4 }); next()
  }

  // 点按：瞬显 / 下一句。长按由 ff 判定，长按松手不算一次点按
  catcher.addEventListener('pointerup', () => { if (ff.held < 420) advance(); else { clearTimeout(timer); if (cur && !cur.done) tick(); else if (cur) setTimeout(schedule, 20) } })
  note.querySelector('.pp').addEventListener('pointerup', () => { if (ff.held < 420) advance() }); note.querySelector('.pp').classList.add('on')

  const VOICE = { zhouyi: .92, xiaoman: 1.25, ayun: 1.12, anai: .82, luozong: .8, akun: .86, sufen: 1, duansanye: .7, xiaolin: 1.08, dapeng: .95, luyiming: .88 }
  let quiet = false
  const api = {
    el, log,
    /** 静场模式：没有立绘、没有信纸，只有字；翻页声也收掉（终章海底用） */
    hush(v) { quiet = v; el.classList.toggle('hush', v) },
    async say({ who, id, expr, text, inner }) {
      show(); setPm(); await ui.game?.ensurePortrait?.(id, expr); if (!open) return
      const side = stagePortraits(id, expr, inner)
      note.className = 'note lift' + (inner ? ' inner' : '') + (side === 'r' ? ' rt' : '')
      nm.textContent = who; nm.style.setProperty('--c', inner ? '#46607c' : inkOf(id))
      log.push({ who, id, text, inner })
      for (const p of pages(inner ? `（${text.replace(/^[（(]|[）)]$/g, '')}）` : text)) if (open) await runPage(p, { voice: inner ? 0 : VOICE[id] || 1, inner })
    },
    async narrate(text) {
      show(); L.classList.remove('talk'); R.classList.remove('talk')
      const m = text.match(/^([^：“”。，]{1,9})：(.+)$/s)             // "老K：…" / "状态：…" 当成手机、工单上的一行
      note.className = 'note lift narr' + (m ? ' sms' : '')
      log.push({ text, narr: true })
      for (const p of pages(m ? m[2] : text)) if (open) await runPage(p, { flex: true, from: m?.[1] })
    },
    /** 收起对话框（立绘也退场） */
    async close() {
      if (!open) return
      open = false; clearTimeout(timer); clearInterval(ffT); const c = cur; cur = null; c?.resolve()   // 还挂着一页就被收走（戏中换图）：放行，不然剧本永远等在这一句
      el.classList.remove('open'); for (const b of [L, R]) b.classList.remove('in', 'talk', 'think'); slots.l = slots.r = null
      popLayer?.(); popLayer = null; ui.hud.show('dialog')
    },
    /** 剧本结束：顺手取消粘滞快进 */
    reset() { if (log.length > 300) log.splice(0, log.length - 300); api.hush(false); ff.reset(); bFast.classList.remove('act'); return api.close() },
    get isOpen() { return open },
    openLog() {
      clearTimeout(timer)
      const ls = h('div.ls'), done = () => { pop(); box.remove(); if (cur?.done) schedule(); else if (cur) tick() }
      for (const l of log) ls.append(l.pick ? h('div.ln.k', h('b', '选了'), h('p', l.text)) : h('div.ln' + (l.inner ? '.i' : l.narr ? '.n' : ''), l.who ? h('b', { style: { '--c': inkOf(l.id) } }, l.who) : null, h('p', l.text)))
      const box = h('div.log', h('div.dim', { onclick: done }), h('div.roll.sheet.lift', h('div.hd', '说过的话', h('button.btn.nav', { onclick: done, 'aria-label': '关闭' }, ico('close'))), ls))
      root.append(box); ls.scrollTop = 1e6
      const pop = pushLayer({ name: 'log', repeat: true, key(k) { if (k === 'back' || k === 'ok' || k === 'log') done(); else if (k === 'up') ls.scrollTop -= 90; else if (k === 'down') { if (ls.scrollTop + ls.clientHeight >= ls.scrollHeight - 4) done(); else ls.scrollTop += 90 } } })
    },
  }
  return api
}

/** 选项。resolve 选中的下标 */
export function createChoice(root, ui) {
  const NUM = ['壹', '贰', '叁', '肆', '伍', '陆']
  return (prompt, options, { noLog } = {}) => new Promise(resolve => {
    ui.hud.hide('choice')
    const box = h('div.choice', prompt ? h('div.q', prompt) : null)
    let done = false; const born = performance.now()
    const pick = async (i, b) => {
      if (done || performance.now() - born < 280 && !ui.opts.autoplay) return; done = true   // 翻页那一下点按还会补发一个 click，正好落在刚冒出来的选项上，不能算数
      ui.snd('stamp', { vol: .6 }); b.classList.add('picked'); box.classList.add('out')
      if (!noLog) ui.dialog.log.push({ pick: true, text: options[i] })
      await wait(ui.opts.fast ? 0 : 240); pop(); box.remove(); ui.hud.show('choice'); resolve(i)
    }
    options.forEach((t, i) => box.append(h('button.op.nav', { style: { animationDelay: i * 60 + 'ms' }, onclick: e => pick(i, e.currentTarget) }, h('i', NUM[i] || i + 1), h('span', t), kc(i + 1))))
    root.append(box)
    const nav = spatial(box)
    const pop = pushLayer({ name: 'choice', key(k) { const n = +k; if (n >= 1 && n <= options.length) { box.querySelectorAll('.op')[n - 1].click(); return } nav.key(k) } })
    if (document.documentElement.classList.contains('kbd')) nav.focusFirst()
    if (ui.opts.autoplay) setTimeout(() => { const l = box.querySelectorAll('.op'); l[ui.opts.pick ?? Math.random() * l.length | 0]?.click() }, 60)
  })
}
