# 《潮起蛇口》源码

上一级目录是打包后的游戏，这里是源码。改完要重新打包，上一级才会变。

## 打包和发布

```bash
npm ci
node build.mjs . dist              # 打包到 dist/
python3 publish.py 0.4 2026-12-31  # 放进上一级，同时改版本号、日期和 ?v=
```

然后在 `../CHANGELOG.md` 加一行，提交，推送。

不打包也能直接试玩：在这个目录起一个静态服务器（比如 `python3 -m http.server`），打开 `index.html`。

## 目录

- `js/main.js`：入口，系统的启动和更新顺序
- `js/core` 引擎，`js/world` 城市，`js/actors` 人和车，`js/game` 玩法和任务，`js/ui` 界面，`js/audio` 声音，`js/data` 地图数据
- `js/vendor`：three.js r180（MIT）
- `docs`：设计、接口、灯光、剧情、任务的说明。`INTERFACES.md` 是改代码前最该看的一份
- `tests`：自动测试和试玩脚本

## 测试

有些测试要开浏览器：先 `npm i --no-save playwright && npx playwright install chromium`。

```bash
node --test tests/missions.test.mjs   # 跑一套
node tests/integration.mjs 60         # 启动游戏，自动玩 60 秒
```

全部一起跑很慢，最好一套一套来。

## 地图数据

`js/data/map.js` 由 `data/build_map.py` 从 OpenStreetMap 的截图生成，© OpenStreetMap contributors（ODbL）。截图没有放进来，平时改游戏用不到。
店名、品牌和人物都是虚构的。
