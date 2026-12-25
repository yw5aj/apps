#!/bin/bash
# 一条命令：检查剧本 → 字体 → 打包 → 从头到尾自动跑一遍 → 同步到上一层的成品目录。任何一步不过就停，成品不动。
#   bash tools/release.sh 1.24            先在 site/js/ui/pages/system.js 改好 VERSION_NAME，在 ../CHANGELOG.md 加一条
#   bash tools/release.sh --check         只检查，不同步
set -euo pipefail; cd "$(dirname "$0")/.."; V=${1:?版本号或 --check}
[ -d node_modules ] || npm ci
if [ "$V" != --check ]; then
  grep -q "VERSION_NAME = 'v$V'" site/js/ui/pages/system.js || { echo "system.js 里的版本号不是 v$V"; exit 1; }
  grep -q "^## v$V " ../CHANGELOG.md || { echo "CHANGELOG 里没有 v$V"; exit 1; }
fi
node tools/lint_story.mjs; node tools/check_story.mjs > /tmp/story.txt || { tail -20 /tmp/story.txt; exit 1; }
[ "$V" = --check ] || python3 tools/subset_font.py
bash tools/dist.sh
PORT=8191; python3 -m http.server $PORT -d dist >/dev/null 2>&1 & SRV=$!; trap 'kill $SRV' EXIT; sleep 1
python3 tools/final/mainline.py $PORT ${SECONDS_MAX:-900} | tee /tmp/mainline.txt | tail -5
grep -q '错误 0' /tmp/mainline.txt || { echo '主线没跑干净，看 /tmp/mainline.txt'; exit 1; }
if [ -z "${QUICK:-}" ]; then   # 四套测试，两核机器上一共约二十分钟；只想快速看一眼：QUICK=1
  for t in battle system story puzzle; do echo "== $t"; python3 tools/test/$t.py > /tmp/test_$t.txt 2>&1 || { grep '✗' /tmp/test_$t.txt; echo "$t 没过，看 /tmp/test_$t.txt"; exit 1; }; tail -1 /tmp/test_$t.txt; done
fi
[ "$V" = --check ] && { echo 检查通过; exit 0; }
python3 tools/pages.py "$V" "$(TZ=America/Los_Angeles date +%F)"
echo "成品已更新到 v$V。接着：提交、推送；再把 dist/ 发到 claude.ai；断网和换版可用 tools/qa/offline.py、newver.py 试。"
