// 把 <dir>/js 合并成 <dir>/g：开场要的一百多个小文件合成一个 main.js（three 另放），地图、战斗、人物各自成文件、玩的时候再下。
// 国内到 GitHub 一来一回慢，零碎文件最吃亏。源码（site/js）不变，只动发布目录。tools/dist.sh 调用。
import { build } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path'
const root = path.resolve(process.argv[2] || 'dist'), J = path.join(root, 'js'), G = path.join(root, 'g'), rel = f => path.relative(J, f).replaceAll('\\', '/')
const BOOT = ['main.js', 'engine/index.js', 'chars/index.js', 'kit/index.js', 'art/index.js', 'audio/index.js', 'ui/sounds.js', 'ui/titleScene.js', 'game/calls.js', 'story/letters.js', 'story/scripts/letters.js', ...['items', 'jiama', 'skills', 'levels'].map(f => `data/${f}.js`), ...['ch0', 'ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'side', 'barks'].map(f => `story/scripts/${f}.js`)]
const WORK = ['art/worker.js', 'audio/worker.js']
const src = f => fs.readFileSync(path.join(J, f), 'utf8'), bare = s => s.replace(/\/\*[\s\S]*?\*\//g, '')
const deps = f => [...bare(src(f)).matchAll(/(?:^|[;\n}])\s*(?:import|export)\s*(?:[\w*{}\s,$]+?\s*from\s*)?['"](\.[^'"]+)['"]/g)].map(m => path.posix.join(path.posix.dirname(f), m[1]))
const first = new Set(); (function walk(f) { if (first.has(f)) return; first.add(f); deps(f).forEach(walk) }).call(0, 'main.js'); for (const b of BOOT) (function walk(f) { if (first.has(f)) return; first.add(f); deps(f).forEach(walk) })(b)
const all = fs.readdirSync(J, { recursive: true }).map(f => f.replaceAll('\\', '/')).filter(f => f.endsWith('.js')), lazy = all.filter(f => !first.has(f) && !WORK.includes(f) && f !== '_boot.js')
// 谁被 URL 动态载入（net.grab、import('…')）：这些要保留自己的文件；其余的懒模块让 esbuild 自己拼
const asked = new Set(lazy.filter(f => /^(maps\/[^_][^/]*|chars\/data\/[^/]+)\.js$/.test(f)))
for (const f of all) for (const m of bare(src(f)).matchAll(/(?:import\(|new URL\()\s*['"](\.[^'"]+\.js)['"]/g)) { const t = path.posix.join(path.posix.dirname(f), m[1]); if (lazy.includes(t)) asked.add(t) }
for (const m of src('game/minigames.js').matchAll(/['"]([./\w]+\.js)['"]/g)) { const t = path.posix.join('game', m[1]); if (lazy.includes(t)) asked.add(t) }
for (const f of all) for (const m of bare(src(f)).matchAll(/\b(?:soft|grab)\(\s*['"](\.[^'"]+\.js)['"]/g)) { const t = path.posix.join(path.posix.dirname(f), m[1]); if (lazy.includes(t)) asked.add(t) }
// main 里只留一份的模块，懒文件用 globalThis.__B 取；getter 保证 export let 也是活的
const list = [...first].filter(f => f !== 'main.js')
fs.writeFileSync(path.join(J, '_reg.js'), list.map((f, i) => `import * as m${i} from './${f}'`).join('\n') + `\nconst w = o => Object.defineProperty(Object.create(null, Object.getOwnPropertyDescriptors(o)), '__esModule', { value: true })\nglobalThis.__B = {${list.map((f, i) => `${JSON.stringify(f)}: w(m${i})`).join(',')}}\n`)
fs.writeFileSync(path.join(J, '_boot.js'), "import './_reg.js'\nimport './main.js'\n")
const BASE = "import.meta.url.replace(/\\/g\\/(?:(?!\\/g\\/).)*$/, '/g/')"
const code = (lz) => ({ name: 'src', setup(b) {
  b.onResolve({ filter: /^three$/ }, () => ({ path: 'three', external: true }))
  if (lz) b.onResolve({ filter: /^\./ }, a => { const f = rel(path.resolve(a.resolveDir, a.path)); if (first.has(f)) return { path: f, namespace: 'reg' } })
  if (lz) b.onLoad({ filter: /.*/, namespace: 'reg' }, a => ({ contents: `module.exports = globalThis.__B[${JSON.stringify(a.path)}]`, loader: 'js' }))
  b.onLoad({ filter: /\.js$/ }, a => { const f = rel(a.path); let s = fs.readFileSync(a.path, 'utf8')
    s = s.replace(/\bimport\(\s*(['"])(\.[^'"]+)\1\s*\)/g, (m, q, p) => { const t = path.posix.join(path.posix.dirname(f), p); return first.has(t) ? `Promise.resolve(globalThis.__B[${JSON.stringify(t)}])` : asked.has(t) ? `import(new URL(${JSON.stringify(t)}, ${BASE}).href)` : m })
    if (f !== 'three') s = s.replace(/(?<!replace\()\bimport\.meta\.url\b(?!\.replace)/g, `(${BASE} + ${JSON.stringify(f)})`)
    return { contents: s, loader: 'js' } })
} })
const opt = { bundle: true, splitting: true, format: 'esm', minify: true, target: 'es2022', charset: 'utf8', outbase: J, outdir: G, logLevel: 'error', metafile: true, legalComments: 'none' }
fs.rmSync(G, { recursive: true, force: true })
const A = await build({ ...opt, entryPoints: [{ in: path.join(J, '_boot.js'), out: 'main' }, ...WORK.map(f => ({ in: path.join(J, f), out: f.slice(0, -3) }))], chunkNames: 'c/[hash]', plugins: [code(false)] })
const B = await build({ ...opt, entryPoints: [...asked].map(f => ({ in: path.join(J, f), out: f.slice(0, -3) })), chunkNames: 'l/[hash]', plugins: [code(true)] })
fs.rmSync(J, { recursive: true, force: true })
const outs = m => Object.keys(m.metafile.outputs).map(f => path.relative(root, path.resolve(f)).replaceAll('\\', '/')), boot = outs(A).filter(f => !/worker\.js$/.test(f) && f !== 'g/main.js')
const rank = f => /^g\/(maps|l)\//.test(f) ? 0 : /^g\/battle\//.test(f) ? 1 : 2, rest = outs(B).sort((a, b) => rank(a) - rank(b) || (a < b ? -1 : 1))
const p = path.join(root, 'index.html'); let h = fs.readFileSync(p, 'utf8').replace('src="./js/main.js"', 'src="./g/main.js"')
h = h.replace('</head>', `${['lib/three.module.js', 'lib/three.core.js', 'g/main.js', ...boot].map(f => `<link rel="modulepreload" href="./${f}">`).join('\n')}\n<script type="application/json" id="rest">${JSON.stringify(rest)}</script>\n</head>`); fs.writeFileSync(p, h)
console.log(`开场 ${boot.length + 1} 个（合了 ${first.size} 个），边玩边下 ${rest.length} 个`)
