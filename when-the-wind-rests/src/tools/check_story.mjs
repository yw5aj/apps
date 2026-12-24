// 编剧用的扩展检查：node tools/check_story.mjs
// 在 lint_story 之外再查：重复场景、道具/甲马/技能/信件/敌队 id 是否存在、!if 用到但没人 !set 的旗标；并列出点名、演出、音效清单。
import { readdirSync, readFileSync } from 'fs'
import { parse, lint, NAMES } from '../site/js/story/engine.js'
import { ITEMS } from '../site/js/data/items.js'
import { JIAMA } from '../site/js/data/jiama.js'
import { SKILLS } from '../site/js/data/skills.js'
import { LETTERS, mergeLetters } from '../site/js/story/letters.js'
const dir = new URL('../site/js/story/scripts/', import.meta.url)
const all = new Map(), errs = []
for (const f of readdirSync(dir).filter(f => /^[^_].*\.js$/.test(f))) {
  const m = (await import(new URL(f, dir))).default
  if (typeof m !== 'string') { mergeLetters(m); continue }
  if (/`|\$\{/.test(m)) errs.push(f + ' 出现反引号或 ${')
  for (const [k, v] of parse(m, f)) { if (all.has(k)) errs.push('重复场景 ' + k); all.set(k, v) }
  const n = (m.match(/^@scene /gm) || []).length, u = new Set((m.match(/^@scene (\S+)/gm) || [])).size
  if (n !== u) errs.push(f + ' 文件内重复场景')
}
errs.push(...lint(all))
const setF = new Set(), useF = new Map(), pts = {}, L = { call: new Map(), sfx: new Set(), amb: new Set(), music: new Set(), map: new Set(), quest: new Set(), stamp: new Set(), battle: new Set(), minigame: new Set(), anim: new Set() }
import { TROOPS } from '../site/js/data/troops.js'
let map = '?'
const mapOf = {}
for (const sc of all.values()) for (const op of sc.ops) {
  const e = m => errs.push(`${sc.file}:${op.ln} [${sc.id}] ${m}`)
  if (op.t === 'choice') op.opts.forEach(o => o.cond && use(o.cond, sc.id))
  if (op.t !== 'cmd') continue
  const a = op.args
  for (const x of a) if (x[0] === '@') (pts[x] ??= new Set()).add(sc.id)
  if (op.name === 'set' || op.name === 'add') setF.add(a[0])
  if (op.name === 'if') use(a.slice(0, -1).join(' '), sc.id)
  if ((op.name === 'give' || op.name === 'take') && !ITEMS[a[0]]) e('没有道具 ' + a[0])
  if (op.name === 'battle' && !TROOPS[a[0]]) e('没有敌队 ' + a[0])
  if (op.name === 'jiama' && !JIAMA[a[0]]) e('没有甲马 ' + a[0])
  if (op.name === 'skill' && !SKILLS[a[1]]) e('没有技能 ' + a[1])
  if ((op.name === 'letter' || op.name === 'receipt') && !LETTERS[a[0]]) e('没有信件 ' + a[0])
  if (op.name === 'call') { if (!L.call.has(a[0])) L.call.set(a[0], sc.id) }
  else if (op.name === 'map') L.map.add(a.join(':'))
  else if (op.name === 'anim') L.anim.add(a[1])
  else if (L[op.name]) L[op.name].add(a[0])
}
function use(c, id) { for (const x of c.split(/&&|\|\|/)) { const k = x.trim().replace(/^!/, '').split(/[><=!]/)[0].trim(); if (!/:/.test(x)) useF.set(k, id) } }
for (const [k, id] of useF) if (!setF.has(k) && !['ch', 'money', 'cats', 'benches', 'stamps'].includes(k)) errs.push(`[${id}] 旗标没人设置过: ${k}`)
errs.forEach(e => console.log('✗', e))
if (process.argv.includes('-v')) {
  console.log('点名:', Object.entries(pts).map(([k, v]) => `${k}(${[...v].join(',')})`).join('\n'))
  for (const k in L) console.log(k + ':', L[k] instanceof Map ? [...L[k]].map(x => x.join('@')).join(', ') : [...L[k]].join(', '))
}
console.log(all.size, '场景', errs.length, '个问题')
