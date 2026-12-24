# 2 号：战败与存档
环境：/tmp/t2 副本，端口 8142，390x760 触屏，q=low，时间推进。为了稳定输/赢，用 game.onBattleEvent 改血量（测试手段，非游戏问题）。
结论：没发现"战败或读档后主线走不下去"的情况。

## 1. 打赢明雷（或静音管家）后不存档，关掉/刷新就白打 —— 坏体验 ✅ 打赢/逃跑、静音管家、摸猫后都存
- 起点：index.html?map=maze_dye&flags=c1_done,c2_morning,c2_kailu,c2_maze_in&ch=2&party=xiaoman,ayun&lv=7
- 步骤：清 localStorage → 进图 → 碰敌人 e2 → 打赢 → 点"走吧" → 等 20 秒 → 刷新 → 标题点"继续"
- 期望：钱、心得、道具、已清掉的敌人都在
- 实际：钱 34→0，心得 42→0，回味茶/甜茶没了，e2 复活，人回到进迷宫处（上次自动存档点）。复现 2/2
- 静音管家同理：打赢后 auto 档里没有 won:hotel:g1（看存档确认，未单独刷新重放）
- 读代码推断（未实测）：摸猫 petCat 结束也不存档
- 代码：js/game/world.js `eng.on('enemy', …)` 胜利分支没有 quietSave()/doSave()；maps/_stealth.js catch() 同样。仓库里没有 visibilitychange/pagehide 存档
- 截图：/tmp/t2/shots/nosave_before.jpg, nosave_after.jpg

## 2. 海底打输选"先不打了"，被送回海底入口，要重走整条路 —— 坏体验 ✅ 退到那场戏跟前（z=-24 / -10 / 6）
- 起点：?map=seabed&flags=c4_done,c5_pier,c5_luo_edge,c5_walk1,c5_walk_phones,c5_walk2&ch=5&party=xiaoman&lv=14
- 步骤：走到尽头触发 ch5_stone → boss_jin 打输 → 先不打了
- 期望：像三个迷宫和静音楼那样站在 boss 前
- 实际：回到 (-0.7, 33)，boss 在 z≈-27，约 60 格要重走。boss_jin 2/2；hai_1（z≈4）同样回起点 1 次。能重新触发，不卡关
- 代码：js/maps/seabed.js:48 spawns 只有固定的 default（没有跟旗标走的 getter）
- 截图：/tmp/t2/shots/jin_after.jpg

## 观察（只见 1 次，不计数）
- 序章飞机 weidu_0 选"先不打了"：立刻从头重播整场飞机戏（plane 进图自动 ch0_plane），等于没法"不打"。不卡关。 （没改：教学战，只见一次，不卡关）

## 通过
- boss_xunhuan / baokuan / tangping / luoquan / jin、hai_1：输 → 再来 / 轻松 / 先不打了 → 重新触发，都行（weidu_0 只试了先不打了）
- 明雷：逃跑成功后敌人冷却约 5 秒，原地不动会再开战（设计如此）；打赢后本次地图内移除
- 静音管家：跟他走、打赢、打输退出、逃跑
- 坏存档码（空、乱字、截半、改字）有中文提示且不动当前进度；导出→清空→导入可用；localStorage 抛异常时能开新游戏、手动存读（仅本次会话）
- 结局后"继续"回铺子可走动

## 没测到
快速移动只读了代码（各章进图条件按旗标，没看出死路），没逐章实走；覆盖存档的二次确认、迷宫/镜子谜题做到一半刷新、多数章节剧情中途读档没测。
