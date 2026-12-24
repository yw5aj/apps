// 剧本静态检查： node tools/lint_story.mjs
import { readdirSync } from 'fs'
import { parse, lint } from '../site/js/story/engine.js'
const dir = new URL('../site/js/story/scripts/', import.meta.url)
const all = new Map()
for (const f of readdirSync(dir).filter(f => f.endsWith('.js'))) {
  const m = (await import(new URL(f, dir))).default
  if (typeof m !== 'string') continue
  for (const [k, v] of parse(m, f)) { if (all.has(k)) console.log(`重复场景 ${k} (${f})`); all.set(k, v) }
}
const errs = lint(all)
errs.forEach(e => console.log(e))
let say = 0, chars = 0
for (const s of all.values()) for (const o of s.ops) if (o.text) { say++; chars += o.text.length }
console.log(`${all.size} 场景, ${say} 句, ${chars} 字, ${errs.length} 个问题`)
