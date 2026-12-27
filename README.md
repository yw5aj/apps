# apps

一堆小 app，每个放在自己的目录里，通过 GitHub Pages 发布。

- 首页：https://yw5aj.github.io/apps/
- 每个 app：`https://yw5aj.github.io/apps/<目录名>/`

## 加一个新 app

1. 在根目录建一个目录，比如 `my-app/`，里面放 `index.html`。
2. 在 `apps.json` 里加一条，首页就会自动列出来：

```json
[
  { "path": "my-app", "name": "我的 App", "desc": "一句话介绍", "emoji": "🎵" }
]
```

`desc` 和 `emoji` 可以不写。搬到自己仓库的 app（比如等风停）加一个 `"url"`，首页直接链过去。

## Android 版（APK）

现在没有 app 带 APK（EDS视频转换的安卓版 2026-12 删掉了，要找回去看 git 历史）。以后要加的话，每个 APK app：

- 代码放在它自己的目录里，比如 `<目录名>/android/`。
- 有自己的打包流程 `.github/workflows/<目录名>-android.yml`，只在它的目录有改动时运行，在模拟器里测过才发布。
- 发布到一个固定的 Release（标签 `<目录名>-apk`），下载地址永远是 `https://github.com/yw5aj/apps/releases/download/<目录名>-apk/<目录名>.apk`。
- 在 `apps.json` 那一条里加 `"apk": "<下载地址>"`，首页会多一个“下载安卓版”链接。只有 APK、没有网页版的话再加 `"web": false`。

## 版本号和更新记录

每个 app 在自己的 `index.html` 顶部写 `<meta name="app-version">` 和 `<meta name="app-date">`，页面上能看到；
改动记在自己目录的 `CHANGELOG.md`。**每次改 app 代码都要升一版并加一行。**
页面切回前台时会自己检查新版（比较 `app-version`），不忙的时候自动刷新。
