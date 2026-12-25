// 剧本静态检查 + 走法规划。node tools/test/story_static.mjs [--plan 输出.json]
// 1 每个 @scene 有没有人引用；2 用真解释器（story/engine.js）空跑每一场的每条岔路，凑出一组"旗标+选项"，保证每一行、每个选项、每个 !if 的两边都走到；
// 3 道具/信件/邮票/敌队/演出名都存在。规划结果交给 story.py 在真游戏里照着演。
import { readdirSync, readFileSync, writeFileSync } from 'fs'
import { parse, lint, createStory, charId } from '../../site/js/story/engine.js'
import { S, resetState, join, leave, collect } from '../../site/js/state.js'
import { ITEMS } from '../../site/js/data/items.js'
import { JIAMA } from '../../site/js/data/jiama.js'
import { TROOPS } from '../../site/js/data/troops.js'
import { LETTERS, mergeLetters } from '../../site/js/story/letters.js'
import { CATS, BENCHES, STAMPS } from '../../site/js/ui/codex.js'
import { FINDS } from '../../site/js/data/finds.js'

const ROOT = new URL('../../site/js/', import.meta.url), out = []
const say = (ok, t, extra) => out.push([!!ok, t + (extra?.length ? '：' + extra.join('，') : '')])

// ---------- 读剧本 ----------
const texts = [], all = new Map(), dup = []
for (const f of ['ch0', 'ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'side', 'barks']) {
  const t = (await import(new URL(`story/scripts/${f}.js`, ROOT))).default; texts.push([f, t])
  for (const m of t.matchAll(/^@scene (\S+)/gm)) if (dup.includes(m[1])) say(false, '重复场景 ' + m[1]); else dup.push(m[1])
  for (const [k, v] of parse(t, f)) all.set(k, v)
}
mergeLetters((await import(new URL('story/scripts/letters.js', ROOT))).default)
const bad = lint(all); say(!bad.length, `剧本语法 ${all.size} 场`, bad)

// ---------- 名字都对得上 ----------
const files = []; (function walk(d) { for (const e of readdirSync(new URL(d, ROOT), { withFileTypes: true })) if (e.isDirectory()) { if (!/^(scripts|lib|art|audio|engine|kit)$/.test(e.name) && !/chars\/$/.test(d)) walk(d + e.name + '/') } else if (e.name.endsWith('.js') && !/^_(demo|ui2?)\.js/.test(e.name)) files.push([d + e.name, readFileSync(new URL(d + e.name, ROOT), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '')]) })('./')
const code = files.map(f => f[1]).join('\n'), miss = []
for (const sc of all.values()) for (const op of sc.ops) if (op.t === 'cmd') {
  const [a, b] = op.args, no = k => miss.push(`${sc.id}:${op.ln} ${k}`)
  if ((op.name === 'give' || op.name === 'take') && !(a.startsWith('stamp_') ? STAMPS : ITEMS)[a]) no('没有东西 ' + a)
  if (op.name === 'stamp' && !STAMPS[a]) no('没有邮票 ' + a)
  if (op.name === 'jiama' && !JIAMA[a]) no('没有甲马 ' + a)
  if (op.name === 'battle' && !TROOPS[a]) no('没有敌队 ' + a)
  if ((op.name === 'letter' || op.name === 'receipt') && !LETTERS[a]) no('没有信 ' + a)
  if (op.name === 'call' && !new RegExp(`(^|[\\s{,(])(async )?'?${a}'?\\s*(\\(|:|,|\\})|\\('${a}'`, 'm').test(code)) no('没有演出 ' + a)
  if (op.name === 'quest') { const m = op.rest.match(/@(\w+)(?:#([\w-]+))?\s*$/); if (m && !files.some(f => f[0] === `./maps/${m[1]}.js`)) no('任务旗指到不存在的地图 ' + m[1]) }
}
say(!miss.length, '道具、邮票、甲马、信、敌队、演出、地图都存在', miss)
const got = new Set([...all.values()].flatMap(s => s.ops).filter(o => o.t === 'cmd' && (o.name === 'stamp' || o.name === 'give')).map(o => o.args[0]))
say(Object.keys(STAMPS).every(k => got.has(k)), `图鉴里 ${Object.keys(STAMPS).length} 枚邮票都有地方拿`, Object.keys(STAMPS).filter(k => !got.has(k)))
say(CATS.every(c => all.has('cat_' + c.id) && code.includes(`'cat_${c.id}'`)), `${CATS.length} 只猫都有戏、都放进了地图`)
say(BENCHES.every(c => all.has('bench_' + c.id) && new RegExp(`bench\\(.{0,24}\\{ id: '${c.id}'`).test(code)), `${BENCHES.length} 处发呆点都有戏、都放进了地图`)

// ---------- 谁引用了这一场 ----------
const POOL = /^(bark_|fight_|ride_|shop_|card_|data_|lyric_)|^(load|tips|menu|menu_ticket|menu_gameover)$/
const byCh = new Set([...code.matchAll(/byCh\('(\w+)', \[([\d, ]+)\]\)/g)].flatMap(m => m[2].split(',').map(n => `npc_${m[1]}_${n.trim()}`)))
const BUILT = /^(load|tips|card_\d\d|fight_\w+|bark_hotel|menu_gameover)$/   // 按拼出来的名字取的台词池：明信片、战斗短句、牌子、躺下以后
const used = id => BUILT.test(id) || byCh.has(id) || (/^(load|tips|menu)$/.test(id) ? new RegExp(`pool(\\?\\.)?\\('${id}'`) : new RegExp(`['"\`]${id}['"\`]`)).test(code) || /^bench_/.test(id) && new RegExp(`bench\\(.{0,24}\\{ id: '${id.slice(6)}'`).test(code)
const seen = new Set([...all.keys()].filter(used)); for (const id of seen) for (const op of all.get(id).ops) for (const l of [...(op.opts || []).map(o => o.to), ...(op.t === 'cmd' && /^(goto|if)$/.test(op.name) ? [op.args.at(-1)] : [])]) if (!(l in all.get(id).labels) && all.has(l)) seen.add(l)
const orphan = [...all.keys()].filter(k => !seen.has(k))

// ---------- 空跑：把每条岔路走全 ----------
const nop = () => {}, P = async () => {}
let picks = [], optsSeen = null, miniScore = {}
const host = {
  S, skipping: () => true, hold: P, wait: P, registerCall: nop, mapDef: { calls: new Proxy({}, { get: () => nop }) }, opts: { fast: true }, audio: new Proxy({}, { get: () => nop }), eng: null,
  stage: new Proxy({}, { get: () => nop }), world: { walkTo: P }, onStoryEnd: P, autosave: nop, onParty: nop, setOutfit: nop,
  collect: async (k, id) => collect(k, id), quest: (id, st) => { S.quests[id] = /^(完成|done|end|结束)$/.test(st) ? '完成' : '进行' },
  battle: async () => ({ win: true }), minigame: async id => ({ score: miniScore['mini_' + id] ?? 1 }), gotoMap: async id => { S.map = id },
}
const quiet = new Proxy({ isBlack: () => false, choice: async (q, o) => { optsSeen.push(o.length); return picks.shift() ?? 0 }, hud: { refresh: nop, party: nop }, dialog: { say: P, narrate: P, close: P, hush: nop, reset: P } }, { get: (o, k) => k in o ? o[k] : nop }); host.ui = quiet
if (!globalThis.innerHeight) { globalThis.innerHeight = 800; globalThis.innerWidth = 400; globalThis.matchMedia = () => ({ matches: false }) }
const warn = [], W = console.warn, E = console.error; console.warn = (...a) => warn.push(a.join(' ')); console.error = console.warn
const cut = o => o.t === 'cmd' && o.name === 'goto' && all.has(o.args[0])
/** 单看这一场：接到别的场去的 !goto 当作演完；换图后面没有台词的 !map 也略过（真换图在主线那一遍里走） */
export const solo = sc => sc.ops.map((o, i) => cut(o) && !(o.args[0] in sc.labels) ? { ...o, name: 'end', args: [] } : o)
function atoms(sc) {
  const L = {}; for (const op of sc.ops) for (const c of [...(op.t === 'cmd' && op.name === 'if' ? [op.args.slice(0, -1).join(' ')] : []), ...(op.opts || []).map(o => o.cond).filter(Boolean)]) for (const x of c.split(/&&|\|\|/)) { const m = x.trim().replace(/^!/, '').match(/^([^><=!]+?)(?:\s*(>=|<=|==|!=|>|<|=)\s*(-?[\d.]+))?$/), k = m[1]; (L[k] ||= new Set([k === 'ch' ? 1 : 0])).add(m[3] === undefined ? 1 : m[2] === '<=' ? +m[3] + 1 : +m[3]) }
  return Object.entries(L).map(([k, v]) => [k, [...v]])
}
export function patch(kv) { for (const [k, v] of kv) { if (k === 'ch') S.ch = v; else if (k.startsWith('party:')) v ? join(charId(k.slice(6))) : leave(charId(k.slice(6))); else if (k.startsWith('seen:')) v ? S.seen[k.slice(5)] = v : delete S.seen[k.slice(5)]; else if (k.startsWith('item:')) v ? S.inv[k.slice(5)] = v : delete S.inv[k.slice(5)]; else v ? S.flags[k] = v : delete S.flags[k] } }
async function dry(sc, kv, pk, bag = 3) {
  resetState(); S.money = 100; if (bag) S.inv.rushan = bag; S.ch = +(sc.id.match(/^(?:ch(\d))|_(\d)$/)?.[1] || 2); patch(kv); miniScore = Object.fromEntries(kv); picks = [...pk]; optsSeen = []
  const st = createStory(host), tr = []; let at; st.scenes.set(sc.id, { ...sc, ops: solo(sc) }); Object.defineProperty(st, 'at', { set: v => { tr.push(+v.split(':')[1]); at = v }, get: () => at }); await st.run(sc.id)
  return { kv, pk, trace: tr, opts: optsSeen, after: { flags: { ...S.flags }, money: S.money, inv: { ...S.inv }, stamps: [...S.stamps] } }
}
const plan = [], dead = []; let nOps = 0, nChoice = 0, nIf = 0
for (const sc of all.values()) {
  if (sc.id === 'play_akun') continue   // 单独打鼓的试玩：本来就是打完再来、来回转
  if (POOL.test(sc.id)) continue
  const A = atoms(sc); let combos = [[]]; for (const [k, vs] of A) combos = combos.flatMap(c => vs.map(v => [...c, [k, v]])); const runs = []
  if (combos.length > 2000) say(false, sc.id + ' 条件太多，没法穷举')
  for (const kv of combos.slice(0, 2000)) { const Q = [[]]; while (Q.length && runs.length < 6000) { const pk = Q.pop(), r = await dry(sc, kv, pk); r.pk = r.opts.map((_, i) => pk[i] ?? 0); runs.push(r); for (let i = pk.length; i < r.opts.length; i++) for (let j = 1; j < r.opts[i]; j++) Q.push([...r.pk.slice(0, i), j]) } }
  // 边 = 上一行→这一行；选项另记第几项。贪心凑最少几遍
  const key = r => { const s = new Set(); let c = 0; r.trace.forEach((l, i) => { s.add(l + '>' + (r.trace[i + 1] ?? 'end')); const op = sc.ops.find(o => o.ln === l); if (op?.t === 'choice' && r.opts.length) s.add(l + '#' + r.pk[c++]) }); return s }
  const todo = new Set(runs.flatMap(r => [...(r.key = key(r))])), choose = []
  while (todo.size) { let b = null, n = 0; for (const r of runs) { let k = 0; for (const x of r.key) if (todo.has(x)) k++; if (k > n) { n = k; b = r } } for (const x of b.key) todo.delete(x); choose.push(b) }
  const hit = new Set(runs.flatMap(r => r.trace)); const D = solo(sc).filter(o => !hit.has(o.ln)); for (const o of D) if (!(o.t === 'cmd' && /^(end|goto)$/.test(o.name))) dead.push(`${sc.id}:${o.ln}`)
  nOps += sc.ops.length; nChoice += sc.ops.filter(o => o.t === 'choice').reduce((a, o) => a + o.opts.length, 0); nIf += sc.ops.filter(o => o.t === 'cmd' && o.name === 'if').length
  plan.push({ id: sc.id, runs: choose.map(({ kv, pk, trace, after }) => ({ kv, pk, trace, after })) })
}
// 包里一个都没有，戏里却照样递出去
const air = []; for (const sc of all.values()) { const T = sc.ops.filter(o => o.t === 'cmd' && o.name === 'take'); if (T.length && sc.id !== 'play_akun') for (const r of plan.find(p => p.id === sc.id).runs) { const q = await dry(sc, r.kv, r.pk, 0); for (const o of T) if (q.trace.includes(o.ln)) air.push(`${sc.id}:${o.ln} ${ITEMS[o.args[0]].name}`) } }
console.warn = W; console.error = E
// 第一章那片乳扇是戏里说好露在包外头的，不算；第四章的选项手上没有就不出现
const g4 = all.get('ch4_guest').ops.some(o => o.t === 'choice' && o.opts.some(q => /乳扇/.test(JSON.stringify(q)) && /item:rushan/.test(JSON.stringify(q)))), thin = [...new Set(air)].filter(x => !/^ch1_maze_ayun/.test(x) && !(g4 && /^ch4_guest/.test(x)))
say(!thin.length, '包里没有的东西不会凭空递出去', thin)
say(!warn.length, '空跑没有解释器警告', [...new Set(warn)].slice(0, 6))
say(!dead.length, `没有永远走不到的台词（${plan.length} 场，${nChoice} 个选项，${nIf} 处 !if 两边都走到，共 ${plan.reduce((a, p) => a + p.runs.length, 0)} 种走法）`, dead)
const i = process.argv.indexOf('--plan'); if (i > 0) writeFileSync(process.argv[i + 1], JSON.stringify({ plan, orphan, out, stamps: Object.keys(STAMPS), cats: CATS.map(c => c.id), benches: BENCHES.map(c => c.id), finds: FINDS.map(({ id, map, item, n, money }) => ({ id, map, item, n, money })) }))
else { for (const [ok, t] of out) console.log(ok ? '✓' : '✗', t); console.log('没有人引用的场景', orphan.length, orphan.join(' ')) }
