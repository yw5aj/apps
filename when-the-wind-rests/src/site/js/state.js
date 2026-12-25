// 全局存档状态。所有模块 import { S } 直接读写；S 对象引用永远不变（读档时原地替换内容）。
// 存储：localStorage 可能被沙盒禁掉，全部 try/catch，失败时退到内存，并把 storage.ok 置 false 让 UI 提醒玩家抄存档码。

export const VERSION = 1
const PREFIX = 'dengfengting.'
export const SLOTS = ['auto', '1', '2', '3']

// ---------- 安全的本地存储 ----------
const mem = new Map(), dirty = new Set()   // dirty：没写进手机、只在内存里的，读的时候以它为准
const TRY = /[?&]play=/.test(globalThis.location?.search || '')   // 单独试玩某个小游戏：什么都不写进手机，不碰正经存档
export const storage = {
  ok: true,
  get(k) {
    if (dirty.has(k)) return mem.get(k)
    try { const v = localStorage.getItem(PREFIX + k); if (v != null) return v } catch { this.ok = false }
    return mem.has(k) ? mem.get(k) : null
  },
  set(k, v) {
    mem.set(k, v); if (TRY) { dirty.add(k); return true }
    try { localStorage.setItem(PREFIX + k, v); dirty.delete(k); this.ok = !dirty.size; return true } catch { dirty.add(k); this.ok = false; return false }
  },
  del(k) { mem.delete(k); dirty.delete(k); if (TRY) return; try { localStorage.removeItem(PREFIX + k) } catch { this.ok = false } },
}
try { localStorage.setItem(PREFIX + 'probe', '1'); localStorage.removeItem(PREFIX + 'probe') } catch { storage.ok = false }

// ---------- 设置（跨存档共用，不进存档槽） ----------
export const DEFAULT_SETTINGS = {
  music: 0.8, sfx: 0.9, amb: 0.7,     // 音量 0..1
  textSpeed: 1,                        // 0 慢 1 中 2 快 3 瞬显
  autoPlay: false,                     // 对话自动播放
  quality: 'auto',                     // auto low medium high
  fps: 60,                             // 帧率上限 60 / 30（省电）
  autoTiming: false,                   // 战斗自动按准
  difficulty: 'standard',              // easy / standard / hard，见 data/levels.js DIFFICULTY
  reduceMotion: false,                 // 减少动态
  shake: true,                         // 镜头抖动
}

// ---------- 新游戏状态 ----------
export function newMember(id, lv = 1) {
  // hp:null 表示满血（由战斗模块按等级算上限）；skills 是额外学会/替换的技能 id
  return { id, lv, exp: 0, hp: null, skills: [] }
}

function fresh() {
  return {
    v: VERSION,
    ch: 0,                             // 当前章节 0 序 1 风 2 花 3 雪 4 月 5 终 6 尾声
    flags: {},                         // 剧情旗标：数字或 true
    seen: {},                          // 播放过的场景 id -> 次数
    party: [newMember('zhouyi')],
    inv: {},                           // 道具 id -> 数量
    jiama: { owned: {}, equipped: { zhouyi: [null, null, null], xiaoman: [null, null, null], ayun: [null, null, null] } },
    money: 0,
    cats: [], benches: [], stamps: [], cards: [], // 图鉴：已收集 id
    letters: {},                       // id -> { got:true, read:true, receipt:true, day }
    quests: {},                        // id -> 状态
    goal: '',                          // HUD 上的当前目标
    goalAt: null,                      // 目标在画面里的 id（互动物/人/触发区/点名），HUD 给它插小旗
    goalMap: null,                     // 目标所在地图 id（地图页标旗）
    ticket: '明早 09:00',              // 机票当前改签到
    visited: {},                       // 去过的地图 id -> true（快速移动）
    map: null, pos: null,              // {x,z,face}
    future: null,                      // 给一年后的信 {text,name,date,openAt,opened}
    playtime: 0,                       // 秒
    savedAt: 0,
  }
}

export const S = fresh()
S.settings = { ...DEFAULT_SETTINGS }
try { Object.assign(S.settings, JSON.parse(storage.get('settings') || '{}')) } catch {}

const subs = new Set()
/** 订阅状态大变动（读档/新游戏/设置改变）。回调参数：原因字符串 */
export function onState(fn) { subs.add(fn); return () => subs.delete(fn) }
export function emitState(why) { for (const f of subs) try { f(why) } catch (e) { console.error(e) } }

export function saveSettings() { storage.set('settings', JSON.stringify(S.settings)); emitState('settings') }

/** 用 data 原地替换 S（保留引用与 settings），缺的字段用默认值补齐 */
function assign(data) {
  const settings = S.settings
  const base = fresh()
  for (const k of Object.keys(S)) delete S[k]
  Object.assign(S, base, data, { settings })
  for (const m of S.party) for (const k of S.away?.[m.id]?.skills || []) if (!m.skills.includes(k)) m.skills.push(k)   // 早先的存档：归队时丢过招的，补回来
  if (S.flags.c5_sit && !S.benches.includes('haidi')) S.benches.push('haidi')   // 早先的存档：海底只去得了一回，戏里已经坐过了，就算坐过
  S.jiama = { owned: {}, ...data.jiama, equipped: { ...base.jiama.equipped, ...(data.jiama?.equipped || {}) } }
}
export function resetState() { assign({}); emitState('new') }

// ---------- 小工具：给其它模块用 ----------
export const flag = k => S.flags[k] ?? 0
export function setFlag(k, v = true) { S.flags[k] = v }
export function addItem(id, n = 1) { S.inv[id] = Math.max(0, (S.inv[id] || 0) + n); if (!S.inv[id]) delete S.inv[id]; return S.inv[id] || 0 }
export function addJiama(id, n = 1) { return (S.jiama.owned[id] = (S.jiama.owned[id] || 0) + n) }
export const member = id => S.party.find(p => p.id === id)
export function join(id, lv) {
  if (!member(id)) {
    const top = lv ?? Math.max(1, ...S.party.map(p => p.lv)), old = S.away?.[id]                 // 回来的人：学过的招、攒的心得都还在，等级跟上大家
    S.party.push(old ? { ...old, ...(old.lv < top ? { lv: top, exp: 0 } : {}), hp: null } : newMember(id, top)); if (old) delete S.away[id]
  }
  S.jiama.equipped[id] ||= [null, null, null]
}
export function leave(id) { const i = S.party.findIndex(p => p.id === id); if (i >= 0) { (S.away ||= {})[id] = S.party[i]; S.party.splice(i, 1) } }
/** 图鉴收集：kind = 'cats' | 'benches' | 'stamps'；返回是否新收 */
export function collect(kind, id) { if (S[kind].includes(id)) return false; S[kind].push(id); return true }

// ---------- 存读档 ----------
export function snapshot() { const { settings, ...rest } = S; return JSON.parse(JSON.stringify(rest)) }

/** 退回某个快照（战斗失败回入口用） */
export function restore(snap) { assign(JSON.parse(JSON.stringify(snap))); emitState('restore') }

export function save(slot = 'auto') {
  S.savedAt = Date.now()
  return storage.set('save.' + slot, JSON.stringify(snapshot()))
}
export function peek(slot) {
  const raw = storage.get('save.' + slot)
  if (!raw) return null
  try { return JSON.parse(raw) } catch { return null }
}
export function load(slot = 'auto') {
  const d = peek(slot)
  if (!d) return false
  assign(d); emitState('load')
  return true
}
export function removeSave(slot) { storage.del('save.' + slot) }
/** 最近一次存档的槽位（标题页"继续"用） */
export function latestSlot() {
  let best = null, t = -1
  for (const s of SLOTS) { const d = peek(s); if (d && d.savedAt > t) { t = d.savedAt; best = s } }
  return best
}

// ---------- 存档码：JSON -> UTF-8 -> LZW 变长位流 -> base64url，带校验 ----------
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
function crc(bytes) { let h = 0x811c9dc5; for (const b of bytes) { h ^= b; h = Math.imul(h, 0x01000193) } return (h >>> 0).toString(36).padStart(7, '0') }

function lzw(bytes) {
  const out = []; let acc = 0, nb = 0
  const put = (code, w) => { for (let i = w - 1; i >= 0; i--) { acc = (acc << 1) | ((code >> i) & 1); if (++nb === 6) { out.push(B64[acc]); acc = 0; nb = 0 } } }
  let dict = new Map(), next = 257, w = 9, cur = -1
  for (const b of bytes) {
    if (cur < 0) { cur = b; continue }
    const key = cur * 256 + b, hit = dict.get(key)
    if (hit !== undefined) { cur = hit; continue }
    put(cur, w)
    if (next < 65535) { dict.set(key, next++); if (next > (1 << w)) w++ }
    cur = b
  }
  if (cur >= 0) { put(cur, w); if (next < 65535) { next++; if (next > (1 << w)) w++ } }
  put(256, w)                          // 256 = 结束符
  if (nb) out.push(B64[acc << (6 - nb)])
  return out.join('')
}
function unlzw(str) {
  let p = 0, acc = 0, nb = 0
  const get = w => { let v = 0; while (w--) { if (!nb) { const i = B64.indexOf(str[p++]); if (i < 0) throw new Error('存档码不完整'); acc = i; nb = 6 } v = (v << 1) | ((acc >> --nb) & 1) } return v }
  const dict = []; for (let i = 0; i < 256; i++) dict[i] = [i]; dict[256] = null
  let w = 9, next = 257, prev = null; const out = []
  for (;;) {
    const code = get(w)
    if (code === 256) break
    let e = dict[code]
    if (!e) { if (!prev || code !== next - 1) throw new Error('存档码损坏'); e = [...prev, prev[0]] }
    // 解码端比编码端晚一步建词条：先补上一条，再为本条预留
    if (prev) dict[next - 1] = [...prev, e[0]]
    for (const b of e) out.push(b)
    prev = e
    if (next < 65535) { next++; if (next > (1 << w)) w++ }
  }
  return new Uint8Array(out)
}

export function exportCode() {
  const bytes = new TextEncoder().encode(JSON.stringify(snapshot()))
  return `DFT${VERSION}.${crc(bytes)}.${lzw(bytes)}`
}
/** 解析存档码但不载入；坏码抛 Error（中文消息可直接给玩家看） */
export function decodeCode(str) {
  const m = String(str).replace(/\s+/g, '').match(/DFT(\d+)\.([0-9a-z]+)\.([\w-]+)/)
  if (!m) throw new Error('这不像是一份存档码')
  let bytes
  try { bytes = unlzw(m[3]) } catch { throw new Error('存档码抄漏了，或者抄错了') }
  if (crc(bytes) !== m[2]) throw new Error('存档码抄漏了，或者抄错了')
  return JSON.parse(new TextDecoder().decode(bytes))
}
export function importCode(str) {
  assign(decodeCode(str))
  if (S.future) rememberFuture(S.future)
  emitState('load')
  return true
}

// ---------- 给一年后的信：除了进存档，也单独存一份，标题页才能不读档就看到 ----------
export function rememberFuture(f) { storage.set('future', JSON.stringify(f)) }
export function futureLetter() { try { return JSON.parse(storage.get('future') || 'null') } catch { return null } }
export function putFuture(f) { S.future = f; rememberFuture(f) }
