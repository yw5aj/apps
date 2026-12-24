#!/bin/bash
# 生成发布目录 dist/：去掉测试页、样例、没用到的库
cd "$(dirname "$0")/.."
rm -rf dist; mkdir dist
tar -C site --exclude=./dev --exclude=./lib/addons --exclude=./js/maps/_ui.js --exclude=./js/maps/_ui2.js --exclude=./js/maps/_demo.js --exclude=./js/story/scripts/_sample.js -cf - . | tar -C dist -xf -
node tools/pack.mjs dist
find dist -type f | wc -l; du -sh dist
