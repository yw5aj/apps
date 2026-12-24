# 3 号（完成度党）
起点：`http://localhost:8143/index.html?shot=1&q=low`，载入 docs/qa/final_save.txt 里的存档码（下称"通关档"="## 通关后"），点继续。
复现方式说明：脚本把人瞬移到互动物旁、调 game.world.interact，对话/选项用真点击；没有逐步走路。改旗标/数量造场景处已注明。截图在 /tmp/t3/shots/。没找到卡关级问题。

## 1【坏体验·高】6 张雕版甲马永远"印一张"不了 ✅
- 步骤：拥有 玉带云/望夫云（水神、树神、碧鸡、石骡子同理），材料备足 → 邮包·甲马 → 点该牌。
- 期望：可印。实际：按钮灰；"再印一张要：…、2（0）/3（0）"（红字）。两张牌各复现一次。plate_3.jpg
- 位置：ui/pages/bag.js jiamaPage `mats=Object.values(recipe)` 把 data/jiama.js 的 `plate:2/3` 当成材料。

## 2【坏体验·高】雨衣老板无限给钱 ✅ 再说话换一段词，不给钱
- 通关档 → 古城 → 连续和雨衣老板说话。每次重演"卖完了"并 +60（1655→1715→1775→1835，3 次）。yuyi0-2.jpg
- 位置：story/scripts/side.js side_yuyi `!if c5_shore rain` 之后没查 side_yuyi_b。

## 3【坏体验·高】海底那张凳子错过就永远拿不到，连带"十二处"邮票 ✅ 凳子和邮票：戏里在海底坐下那一刻就算坐过，老存档读档时补上。✗ 沉船酒、易拉罐环仍只有那一回：只是纪念物，海底通关后不重开
- 洱海底只在终章走过一次：通关后码头没有下海触发区（触发区只有 chase1/chase2/ayun/town），地图上 fast:false。无任何提示。沉船酒、易拉罐环等 look_* 同样。
- 位置：maps/pier.js `deep` 只在 gale；maps/seabed.js bench haidi；ui/codex.js PLACES haidi。

## 4【坏体验】炒菌子选"等满二十分钟"→"好多小人"邮票永久拿不到 ✅ 老实等满的下回还能再炒，菌子只给一回；老存档也能补
- 通关档（删 side_junzi_a 造未做状态）→ 冰柜 → 选一 → 再点：只剩"不给你吃了"。stamp_junzi=false，复现两次（另一次第四章档）。junzi_full.jpg
- 位置：side.js side_junzi `#full` 直接置 side_junzi_a。

## 5【坏体验·穿帮】小满不在队（第四章还在冷战、通关后只剩周逸）时照样开口 ✅ 五处都按小满在不在队分开写
- "## 第四章开头"档（置 c4_down，删 side_pg_a/side_junzi_a）→ 古城邮筒姑娘："你掏什么？/寄出去的，退件八毛"+"小满开了邮筒"；冰柜："小满看着他俩"。通关档邮筒复现第二次。pg_ch4.jpg
- 同类（只看代码）：side_kite 收下分支"小满：八毛"（仅判阿云）、bench_xiaoyuan/bench_dashu 提到小满。位置 side.js。

## 6【坏体验】通关后集齐 12 猫，cats_all（野蜂蜜×3）拿不到 ✅ 直接和小满说话就触发
- 通关档（改 cats=12、allcats）→ 铺子：无"…"气泡，和小满说话是普通台词，fengmi 0→0。shop_cats.jpg
- 位置：maps/shop.js skit cats_all 要求 party 有小满（通关后队里只有周逸，但人就站在院里）。

## 7【小瑕疵偏坏体验】第 12 个发呆点不是小院时，不给"十二处"邮票也无提示 ✅ 在哪儿坐满都给
- 通关档（benches 改为缺 nanmen 的 11 处）→ 坐南门：benches=12，stamp_fadai=false。要再回小院坐一次才给。sit_nanmen.jpg
- 位置：maps/shop.js:140 只有 xiaoyuan 触发 benches_all。

## 8【小瑕疵】沉船酒道具叫 "meizijiu" ✅ 叫"一坛梅子酒"，归在要紧的
- "## 海底"档（删 c5_wreck）→ 沉船"翻翻"：卡片"收下 meizijiu"，邮包·吃喝·家伙里 "meizijiu×1"，无说明、用不了。meizi_bag.jpg
- 位置：maps/seabed.js addItem('meizijiu')，data/items.js、ui/cards.js EXTRA 都没登记。

## 9【小瑕疵】没接风筝任务也能取风筝交还 ✅ 没接过只说"不知道是谁的"
- 通关档（删 side_kite_a/b/c）→ 苍山歪脖子松"看看"→ 古城小孩直接"周逸把风筝递过去/它回来啦"，跳过整段委托。kite_noquest.jpg
- 位置：side.js look_kite 没判 side_kite_a。

## 10【小瑕疵·只看代码/node，未在游戏里复现两次】 ✅ 五条都改：瓜子照给；三处说明改成和实际一致；灶君在邮包里也加三成；甲马详情写凑对
- 骑行 0.62–0.86 分奖励 'guazi' 不在 ITEMS，`if(ui.data.items[g])` 静默不给（maps/ride/game.js:252）。
- 小人 焚："打七折"，实际 ×0.75（状态栏写七五折）。
- 马伯 焚对头目"推后半轮"实测 0.39 轮；龙王"半轮"对头目 0.30 轮（node 直跑 battle/core.js）。
- 灶君"吃喝效果加三成"在邮包里吃不生效（ui/index.js useItem k=1）。
- 9 组甲马凑对在菜单里完全没有显示/提示。

## 查过没问题
24 张甲马都有来源（开路/风伯/花神/雪山/月宫剧情给，其余摊上或宝箱/可捡，摊子买过的下架、每次摆 8 张）；24 张焚效果 node 跑过无报错；道具战斗使用无报错；通关后古城/铺子/码头/骑行道/周城/苍山（含雪屋）/双廊/静音楼花园可回，其余 11 张凳子、12 只猫都还在场。
