// 剧本解释器。不碰 DOM / three，全部通过 host（main.js 提供的 game 对象）说话，
// 所以能在 node 里直接 parse / lint 剧本（见 tools/lint_story.mjs）。
import { S, addItem, addJiama, join, leave, save } from '../state.js'

// ---------- 名字表 ----------
export const NAMES = {
  周逸: 'zhouyi', 小满: 'xiaoman', 杨小满: 'xiaoman', 阿云: 'ayun', 董阿奶: 'anai', 阿奶: 'anai',
  罗总: 'luozong', 罗荃: 'luozong', 阿坤: 'akun', 素芬: 'sufen', 杨素芬: 'sufen', 年轻素芬: 'sufen_young', 陆一鸣: 'luyiming',
  段三爷: 'duansanye', 三爷: 'duansanye', 大鹏: 'dapeng', 小林: 'xiaolin', 主任: 'cormorant', 石骡子: 'shiluozi',
  静音管家: 'monk', 灰衣人: 'monk', 撑伞的姑娘: 'ayun', 纸片阿坤: 'akun', 纸片陆一鸣: 'luyiming',
}
/** 角色名（中文或 id）-> id；不认识的原样返回，方便路人用自定义 npc id */
export const charId = n => NAMES[n] || n

export const EXPR = {
  平常: 'normal', 微笑: 'smile', 大笑: 'laugh', 难过: 'sad', 生气: 'angry', 惊讶: 'surprised', 疲惫: 'tired',
  闭眼: 'closed', 哭: 'cry', 又哭又笑: 'teary', 脸红: 'blush', 得意: 'smug', 无语: 'deadpan',
}

// ---------- 解析 ----------
const SAY = /^([（(]?)([^：:（()）\s!*#>/][^：:（()）]{0,11})(?:[（(]([^）)]+)[）)])?([）)]?)[：:]\s*(.*)$/

/** 剧本文本 -> Map<场景id, {id, ops, labels, file}> */
export function parse(text, file = '') {
  const scenes = new Map(); let cur = null
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim(), ln = i + 1
    if (!line || line.startsWith('//')) return
    if (line.startsWith('@scene')) {
      const id = line.slice(6).trim().split(/\s+/)[0]
      cur = { id, ops: [], labels: {}, file, ln }; scenes.set(id, cur); return
    }
    if (!cur) return
    const push = op => cur.ops.push({ ...op, ln })
    if (line[0] === '#') { cur.labels[line.slice(1).trim()] = cur.ops.length; return }
    if (line[0] === '>') return push({ t: 'narr', text: line.slice(1).trim() })
    if (line[0] === '?') return push({ t: 'choice', prompt: line.slice(1).trim(), opts: [] })
    if (line[0] === '*') {
      const m = line.match(/^\*\s*(?:\[if\s+([^\]]+)\]\s*)?(.*?)\s*(?:->|→)\s*(\S+)\s*$/)
      if (!m) return push({ t: 'bad', text: line })
      let last = cur.ops[cur.ops.length - 1]
      if (!last || last.t !== 'choice') { push({ t: 'choice', prompt: '', opts: [] }); last = cur.ops[cur.ops.length - 1] }
      last.opts.push({ cond: m[1], text: m[2], to: m[3] }); return
    }
    if (line[0] === '!') {
      const [name, ...args] = line.slice(1).trim().split(/\s+/)
      return push({ t: 'cmd', name, args, rest: line.slice(1).trim().slice(name.length).trim() })
    }
    const m = line.match(SAY)
    if (m) return push({ t: 'say', who: m[2].trim(), expr: m[3] || '', inner: !!m[1], text: m[5] })
    // 不认识的行：当作上一句的续行（作者手动换行），没有上一句就当旁白
    const last = cur.ops[cur.ops.length - 1]
    if (last && (last.t === 'say' || last.t === 'narr')) last.text += '\n' + line
    else push({ t: 'narr', text: line })
  })
  return scenes
}

// ---------- 条件 ----------
/** 支持 flag、!flag、flag>=2、item:乳扇、item:rushan>=2、party:小满、cats>=12、ch>=2，以及 && 和 || */
export function test(cond) {
  if (!cond) return true
  return String(cond).split('||').some(or => or.split('&&').every(one))
}
function one(c) {
  c = c.trim()
  if (c[0] === '!') return !one(c.slice(1))
  const m = c.match(/^(.+?)\s*(>=|<=|==|!=|>|<|=)\s*(-?[\w.]+)$/)
  if (!m) return !!val(c)
  const a = Number(val(m[1])) || 0, b = Number(m[3])
  return { '>=': a >= b, '<=': a <= b, '>': a > b, '<': a < b, '=': a === b, '==': a === b, '!=': a !== b }[m[2]]
}
function val(k) {
  k = k.trim()
  if (k.startsWith('item:')) return S.inv[k.slice(5)] || 0
  if (k.startsWith('jiama:')) return S.jiama.owned[k.slice(6)] || 0
  if (k.startsWith('party:')) return S.party.some(p => p.id === charId(k.slice(6)))
  if (k.startsWith('seen:')) return S.seen[k.slice(5)] || 0
  if (k.startsWith('quest:')) { const [, id, st] = k.split(':'); return st ? S.quests[id] === st : S.quests[id] }
  if (k === 'ch' || k === 'money') return S[k]
  if (k === 'cats' || k === 'benches' || k === 'stamps') return S[k].length
  return S.flags[k]
}

// ---------- 指令表：fn(game, args, op) ; 返回 Promise 就会等 ----------
const COMMANDS = {}
/** 注册/覆盖指令。返回 {goto:'标签'} 可跳转，返回 {end:true} 可结束场景 */
export function registerCommand(name, fn) { COMMANDS[name] = fn }
export const commandNames = () => Object.keys(COMMANDS)

const mood = new Map()
const CALLS = {}
/** !call 名字 的特殊演出 */
export function registerCall(name, fn) { CALLS[name] = fn }

const num = (v, d) => { const n = parseFloat(v); return Number.isFinite(n) ? n : d }
const C = registerCommand

C('goto', (g, [l]) => ({ goto: l }))
C('end', () => ({ end: true }))
C('if', (g, a) => test(a.slice(0, -1).join(' ')) ? { goto: a[a.length - 1] } : null)
C('set', (g, [k, v = '1']) => { S.flags[k] = v === 'true' ? true : v === 'false' ? 0 : isNaN(+v) ? v : +v; if (k === 'ch') S.ch = +v })
C('add', (g, [k, n = '1']) => { S.flags[k] = (Number(S.flags[k]) || 0) + num(n, 1) })
C('ch', (g, [n]) => { S.ch = num(n, S.ch) })
C('wait', (g, [s]) => g.hold(num(s, 0.5)))                       // 点一下就跳过；长按快进也跳
C('fade', (g, [dir, s]) => g.ui.fade(dir, g.skipping() ? 0.08 : num(s, 0.6)))
C('title', (g, a, op) => { const [name, sub] = op.rest.split(/[|｜]/); if (/^(第.章|终章)/.test(name)) S.party.forEach(m => { m.hp = null }); /* 睡了一觉，心力回满 */ return g.ui.chapter(name.trim(), (sub || '').trim()) })
C('cut', g => { if (!g.skipping()) g.ui.cut() })
C('where', (g, a, op) => { g.ui.where(op.rest) })
C('place', (g, a, op) => { const [n, s] = op.rest.split(/[|｜]/); g.ui.place(n.trim(), (s || '').trim()) })   // 不打断的地名戳
/** 操作提示：按玩家手里的家伙换说法 */
const TIPS = { move: ['按住屏幕拖一拖，往哪拖往哪走', '方向键，或者点地面，走一走'], jiama: ['「开路」贴在周逸身上了。换着贴：邮包里的「甲马」'], map: ['去过的地方不用再走：邮包里的「地图」，点一下就到'], duian: ['双廊在对岸：打开邮包里的「地图」，点双廊渔村'] }
C('tip', (g, [k]) => { const t = TIPS[k]; if (t) g.ui.toast(t[matchMedia('(hover: none)').matches ? 0 : 1] || t[0], 3200) })
C('move', (g, a) => g.stage.move(charId(a[0]), a.slice(1)))
C('turn', (g, [c, d]) => g.stage.turn(charId(c), charId(d)))
C('anim', (g, [c, name, ...r]) => g.stage.anim(charId(c), name, r.includes('loop'), r.includes('wait')))
C('face', (g, [c, e]) => g.stage.face(charId(c), EXPR[e] || e))
C('mood', (g, [c, e]) => { e && e !== 'none' ? mood.set(charId(c), EXPR[e] || e) : mood.delete(charId(c)) })   // 之后没写表情的台词都用这张脸，戏演完自动清掉
C('walkto', (g, [p, r, ...t]) => g.world.walkTo(p.replace('@', ''), num(r, 1.6), t.join(' ')))                 // 把手柄还给玩家：自己走到那个点，戏才往下演
C('emote', (g, [c, k]) => g.stage.emote(charId(c), k))
C('show', (g, [c, ...r]) => g.stage.show(charId(c), r))
C('hide', (g, [c]) => g.stage.hide(charId(c)))
C('cam', (g, [k, ...r]) => g.stage.cam(k, r))
C('tod', (g, [n, s]) => { g.eng?.setTimeOfDay?.(n, num(s, 0)) })
C('wind', (g, [x, z, s, t]) => { g.eng?.setWind?.(num(x, 1), num(z, 0), num(s, 0.4), num(t, 1)) })
C('weather', (g, [k, n, s]) => { g.eng?.fx?.weather?.(k, num(n, 1), num(s, 1)) })
C('sat', (g, [v, s]) => { S.sat = num(v, 1); g.eng?.setGrade?.({ saturation: S.sat }, num(s, 1)) })
C('music', (g, [id, f]) => { !id || id === 'none' || id === 'stop' ? g.audio.stop(num(f, 1.2)) : g.audio.music(id, { fade: num(f, 1.2) }) })
C('sfx', (g, [id]) => { g.audio.sfx(id) })
C('amb', (g, ids) => { g.audio.ambience(ids.length > 1 ? ids : ids[0]) })
C('muffle', (g, [v, s]) => { S.muffle = num(v, 0); g.audio.setMuffle(S.muffle, num(s, 1)) })
C('hush', (g, [v]) => { const on = v !== 'off'; g.ui.dialog.hush?.(on); g.stage?.setLift?.(true, on ? innerHeight > innerWidth ? .07 : .04 : undefined) })            // 静场：收起立绘，台词变成浅浅的字幕
C('layers', (g, [n]) => { g.audio.setLayers(num(n, 9)) })
C('give', (g, [id, n]) => { if (id.startsWith('stamp_')) return g.collect('stamps', id); const c = num(n, 1); addItem(id, c); return g.ui.gotItem(id, c) })
C('take', (g, [id, n]) => { addItem(id, -num(n, 1)) })
C('money', (g, [n]) => { S.money = Math.max(0, S.money + num(n, 0)) })
C('jiama', (g, [id, n]) => { addJiama(id, num(n, 1)); return g.ui.gotJiama(id) })
C('equip', (g, [who, id]) => { const E = S.jiama.equipped[charId(who)] ||= [null, null, null]; if (!E.includes(id)) { const i = E.indexOf(null); if (i >= 0) E[i] = id } })
C('stamp', (g, [id]) => g.collect('stamps', id))
C('cat', (g, [id]) => g.collect('cats', id))
let joinedAt = -1e9
C('join', async (g, [c, q]) => { join(charId(c)); g.onParty?.(); if (q !== 'quiet') { await g.ui.joined(charId(c)); joinedAt = performance.now() } })
C('leave', (g, [c]) => { leave(charId(c)); g.onParty?.() })
C('quest', (g, [id, st = '开始', ...text]) => g.quest(id, st, text.join(' ')))
C('goal', (g, a, op) => { S.goal = op.rest; g.ui.hud.refresh(true) })
C('ticket', (g, a, op) => g.ui.ticket(op.rest))
C('letter', (g, [id, q]) => g.ui.letter(id, { quiet: q === 'quiet' }))
C('receipt', (g, [id]) => g.ui.receipt(id))
C('battle', (g, [troop, ...o]) => g.battle(troop, { story: true, ...Object.fromEntries(o.map(x => x.split('='))) }).then(r => { S.flags.lastBattle = r.win ? 1 : 0; return null }))
C('minigame', (g, [id, ...a]) => g.minigame(id, { args: a }).then(r => { S.flags['mini_' + id] = r?.score ?? 1 }))
C('map', (g, [id, spawn]) => g.gotoMap(id, spawn, { fromStory: true }))
C('toast', (g, a, op) => { if (performance.now() - joinedAt < 900 && /加入|同行/.test(op.rest)) return; g.ui.toast(op.rest) })   // 入队卡刚弹过，不重复说
C('skill', (g, [c, sk]) => { const m = S.party.find(p => p.id === charId(c)); if (m && !m.skills.includes(sk)) m.skills.push(sk); return g.ui.gotSkill(charId(c), sk) })
C('save', g => { g.autosave(); })
C('call', (g, [name, ...a]) => {
  const f = g.mapDef?.calls?.[name] || CALLS[name]              // 地图自己的优先
  if (!f) { console.warn('[story] 没有实现的演出 !call', name); return }
  return f(g, ...a)
})

// ---------- 运行 ----------
export function createStory(game) {
  const scenes = new Map()
  const missing = new Set()
  let depth = 0
  const story = {
    scenes, running: false, current: null, aborted: false,
    /** 立刻停掉所有正在跑的场景（战斗失败退回入口用） */
    abort() { story.aborted = true },
    add(text, file) { for (const [k, v] of parse(text, file)) { if (scenes.has(k)) console.warn('[story] 重复场景', k, file); scenes.set(k, v) } },
    has: id => scenes.has(id),
    /** 播放场景；播完 resolve。嵌套调用（演出里再播场景）允许 */
    async run(id) {
      const sc = scenes.get(id)
      if (!sc) { console.warn('[story] 找不到场景', id); return false }
      depth++; if (depth === 1) story.aborted = false; story.running = true; const outer = story.current; story.current = id
      if (depth === 1) game.onStoryStart?.(id)                       // 这里拍下"戏开始前"的快照，所以要赶在记 seen 之前：打输退回来，这场戏还得能再触发
      S.seen[id] = (S.seen[id] || 0) + 1
      try { await exec(sc) } finally {
        depth--; story.current = outer
        if (!depth) { story.running = false; mood.clear(); await game.onStoryEnd?.(id) }
      }
      return true
    },
  }

  async function exec(sc) {
    let i = 0, guard = 0
    while (i < sc.ops.length) {
      if (story.aborted) return
      if (++guard > 20000) { console.error('[story] 死循环？', sc.id); return }
      const op = sc.ops[i++]; story.at = sc.id + ':' + op.ln
      let r
      try { r = await step(op, sc) } catch (e) { console.error(`[story] ${sc.file}:${op.ln} (${sc.id})`, e) }
      if (r?.end) return
      if (r?.goto) {
        const l = r.goto.replace(/^#/, '')
        if (l in sc.labels) i = sc.labels[l]
        else if (l === 'end' || l === '结束') return
        else if (scenes.has(l)) { S.seen[l] = (S.seen[l] || 0) + 1; sc = scenes.get(l); i = 0 }   // 标签也可以是另一个场景名
        else console.warn(`[story] ${sc.id}:${op.ln} 没有标签`, l)
      }
    }
  }

  async function step(op) {
    switch (op.t) {
      case 'say': {
        const id = charId(op.who), expr = EXPR[op.expr] || op.expr || mood.get(id) || 'normal'
        game.stage.speak(id, expr, op.inner)
        await game.ui.dialog.say({ who: op.who, id, expr, text: fill(op.text), inner: op.inner })
        game.stage.hush(id)
        return
      }
      case 'narr': return game.ui.dialog.narrate(fill(op.text))
      case 'choice': {
        const opts = op.opts.filter(o => test(o.cond))
        if (!opts.length) return
        const k = await game.ui.choice(fill(op.prompt), opts.map(o => fill(o.text)))
        return { goto: opts[k].to }
      }
      case 'cmd': {
        const f = COMMANDS[op.name]
        if (!f) { if (!missing.has(op.name)) { missing.add(op.name); console.warn('[story] 未知指令 !' + op.name) } return }
        // 除了这些"不打断对话"的指令，其它都先把对话框收起来
        if (HIDE.has(op.name)) await game.ui.dialog.close()
        return f(game, op.args, op)
      }
      case 'bad': console.warn('[story] 看不懂的行', op.ln, op.text)
    }
  }
  return story
}
// 需要让出整个画面的指令
const HIDE = new Set(['walkto', 'wait', 'fade', 'title', 'move', 'cam', 'give', 'jiama', 'join', 'ticket', 'letter', 'receipt', 'battle', 'minigame', 'map', 'skill', 'call', 'stamp', 'cat'])

/** 文本里的 {flag} 换成旗标的值 */
const fill = t => t.replace(/\{([^{}:]+)\}/g, (m, k) => S.flags[k] ?? (S[k] != null && typeof S[k] !== 'object' ? S[k] : m))

// ---------- 静态检查 ----------
export function lint(sceneMap, all = sceneMap, extra = []) {
  const errs = []
  const known = new Set([...Object.keys(COMMANDS), ...extra])
  for (const sc of sceneMap.values()) {
    const e = (op, m) => errs.push(`${sc.file}:${op.ln} [${sc.id}] ${m}`)
    const lab = (op, l) => { l = l.replace(/^#/, ''); if (!(l in sc.labels) && !all.has(l) && l !== 'end' && l !== '结束') e(op, `没有标签 ${l}`) }
    for (const op of sc.ops) {
      if (op.t === 'bad') e(op, '看不懂: ' + op.text)
      if (op.t === 'say' && op.expr && !EXPR[op.expr]) e(op, '未知表情 ' + op.expr)
      if (op.t === 'choice') { if (!op.opts.length) e(op, '空选项组'); op.opts.forEach(o => lab(op, o.to)) }
      if (op.t === 'cmd') {
        if (!known.has(op.name)) e(op, '未知指令 !' + op.name)
        if (op.name === 'goto' || op.name === 'if') lab(op, op.args[op.args.length - 1] || '')
      }
    }
  }
  return errs
}
