# 《等风停》源码

上一层目录是**成品**（别直接改），这里是**源码**。⚠️ 剧本和设计文档都在这里，会剧透。

| 目录 | 内容 |
|---|---|
| `site/` | 游戏本身。`js/story/scripts/` 剧本，`js/maps/` 地图，`js/battle/` 战斗，`js/engine/` 引擎，`js/art/` 版画，`js/audio/` 音乐音效，`js/ui/` 界面；`dev/` 是单独看某一块的测试页，不发布 |
| `docs/` | 先读 `BIBLE.md`（故事和设计）、`TECH.md`（技术约定）、`MAPS.md`（怎么写地图）。`HISTORY.txt` 是搬进来以前的修改记录 |
| `tools/` | 打包、发版、自动试玩 |

## 开发
```
npm ci
python3 -m http.server 8000 -d site     # 打开 http://localhost:8000/ ，?map=oldtown&fast=1 可直接进某张图
bash tools/release.sh --check           # 检查剧本、打包、从头到尾自动跑一遍
bash tools/release.sh 1.24              # 发版，步骤见脚本开头
```
自动试玩要 python 的 playwright 和 chromium；字体脚本要 fonttools、brotli。`tools/qa/` 等试玩脚本里写死了路径 `/home/claude/apps/when-the-wind-rests/src`，换地方要改。

## 约定
- 镜头永不旋转、没有剧烈抖动，怕晕。
- 剧本先求动人，再求正确。
- 每次改代码都升一版，在 `../CHANGELOG.md` 加一条。
- 地图文件写得很挤，但走位和时机是一处处试出来的。改到哪张再理哪张，不要整体重构。
