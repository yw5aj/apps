// node build.mjs [srcRoot] [outDir] → index.html, style.css, game.js (readable bundle), three.js
import esbuild from 'esbuild'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(process.argv[2] || '.'), out = path.resolve(process.argv[3] || 'dist'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
let main = fs.readFileSync(root + '/js/main.js', 'utf8'); const paths = [...main.matchAll(/^\s*\['\w+', '(\.\/[^']+)'/gm)].map((m) => m[1]);
if (!main.includes(' import(path)')) throw new Error('main.js loader changed');
main = `const MODS = {${paths.map((p) => `'${p}': () => import('${p}')`).join(', ')}};\n` + main.replace(' import(path)', ' MODS[path]()');
const plugin = { name: 'main', setup(b) { b.onResolve({ filter: /^three$/ }, () => ({ path: 'three', external: true })); b.onResolve({ filter: /^three\/addons\// }, (q) => ({ path: root + '/js/vendor/addons/' + q.path.slice(13) }));   // `external: ['three']` would leave three/addons/* outside too
  b.onLoad({ filter: /\/js\/main\.js$/ }, () => ({ contents: main, loader: 'js', resolveDir: root + '/js' })); } };
const common = { bundle: true, format: 'esm', target: 'es2022', charset: 'utf8', logLevel: 'warning', absWorkingDir: root };
await esbuild.build({ ...common, entryPoints: [root + '/js/main.js'], outfile: out + '/game.js', plugins: [plugin] });
await esbuild.build({ ...common, entryPoints: [root + '/js/vendor/three.module.js'], outfile: out + '/three.js', minify: true, legalComments: 'inline' });
let html = fs.readFileSync(root + '/index.html', 'utf8').replace('js/ui/style.css', 'style.css').replace('"three":"./js/vendor/three.module.js"', '"three":"./three.js"').replace(',"three/addons/":"./js/vendor/addons/"', '').replace('js/main.js', 'game.js');
fs.writeFileSync(out + '/index.html', html); fs.copyFileSync(root + '/js/ui/style.css', out + '/style.css');
for (const f of fs.readdirSync(out)) console.log(f, (fs.statSync(path.join(out, f)).size / 1024 | 0) + ' KB');
const left = [...new Set([...fs.readFileSync(out + '/game.js', 'utf8').matchAll(/^import .*? from "([^"]+)"|^import "([^"]+)"/gm)].map((m) => m[1] || m[2]))].filter((m) => m !== 'three'); if (left.length) throw new Error('bundle still imports ' + left.join(', '));
