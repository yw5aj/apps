// 生成首屏 <link rel="modulepreload"> 列表，写进 <dir>/index.html（tools/dist.sh 调用）。
// 从 main.js 起顺着静态 import 走一遍，再加上开场必用的动态 import；地图、角色网格、战斗等按需再载。
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs'; import path from 'node:path'
const root = path.resolve(process.argv[2] || 'dist'), BOOT = ['js/main.js', 'js/engine/index.js', 'js/chars/index.js', 'js/kit/index.js', 'js/art/index.js', 'js/audio/index.js', 'js/ui/sounds.js', 'js/ui/titleScene.js', 'js/game/calls.js', 'js/story/scripts/letters.js', ...['items', 'jiama', 'skills', 'levels'].map(f => `js/data/${f}.js`), ...['ch0', 'ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'side', 'barks'].map(f => `js/story/scripts/${f}.js`)]
const seen = new Map()
function walk(f, d) {
  if (!existsSync(path.join(root, f))) return; if (seen.has(f) && seen.get(f) <= d) return; seen.set(f, d)
  const src = readFileSync(path.join(root, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  for (const m of src.matchAll(/(?:^|[;\n}])\s*(?:import|export)\s*(?:[\w*{}\s,$]+?\sfrom\s*)?['"]([^'"]+)['"]/g)) { const s = m[1]; if (s === 'three') walk('lib/three.module.js', d + 1); else if (s.startsWith('.')) walk(path.posix.join(path.posix.dirname(f), s), d + 1) }
}
for (const f of BOOT) walk(f, f === 'js/main.js' ? 0 : 1)
// 大文件和入口在前；main.js 自己不用预载
const list = [...seen].filter(([f]) => f !== 'js/main.js').sort((a, b) => a[1] - b[1]).map(([f]) => f); list.sort((a, b) => b.startsWith('lib/') - a.startsWith('lib/'))
// 剩下的写成清单，进游戏后由 js/net.js 在后台慢慢下：先地图和战斗，再人物
const rest = readdirSync(path.join(root, 'js'), { recursive: true }).map(f => 'js/' + f.replaceAll('\\', '/')).filter(f => f.endsWith('.js') && !seen.has(f) && !/worker\.js$|stubs\.js$/.test(f))
const rank = f => /^js\/maps\//.test(f) ? 0 : /^js\/battle\//.test(f) ? 1 : 2; rest.sort((a, b) => rank(a) - rank(b) || (a < b ? -1 : 1))
const p = path.join(root, 'index.html'); let h = readFileSync(p, 'utf8').replace(/<!--preload-->[\s\S]*?<!--\/preload-->\n?/, '')
h = h.replace('</head>', `<!--preload-->\n${list.map(f => `<link rel="modulepreload" href="./${f}">`).join('\n')}\n<script type="application/json" id="rest">${JSON.stringify(rest)}</script>\n<!--/preload-->\n</head>`); writeFileSync(p, h)
const all = readdirSync(path.join(root, 'js'), { recursive: true }).filter(f => f.endsWith('.js')).length
console.log(`modulepreload ${list.length} 个（全部 ${all} 个 js，其余按需载）`)
