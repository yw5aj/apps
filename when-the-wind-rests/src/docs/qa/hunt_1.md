# 捣乱测试员 1 号（急性子）

## BUG-1【卡关】跟 NPC 说话后 0.5 秒内开邮包：戏在邮包底下开演；此时用地图"走"→ 永久软锁 ✅ 主角被锁着就不算自由（world.free）；换图收走对话框时放行挂着的那页，不再死等；戏中不能传送
- 起点：`?shot=1&q=low&map=oldtown&spawn=shop&ch=1&party=xiaoman&flags=c0_done,c1_arrive,c1_ayun,c1_nanmen,c1_shop,c1_eat,c1_print,c1_walk`（复现 2：`?map=shop&ch=1&flags=c0_done,c1_arrive,c1_ayun,c1_nanmen,c1_shop,c1_eat` 找小满，触屏点"说话"钮再点邮包钮）
- 步骤：站到阿坤正南约 1 米 → 空格（主角开始往旁边让半步）→ 0.5 秒内按 Esc → 邮包打开，ch1_akun 同时在底下开演 → 邮包「地图」点"有信慢递"→"走"
- 期望：让步期间打不开邮包；或戏中不能传送
- 实际：邮包盖住对话；传送成功，换图把对话框关掉，`ui.dialog.say` 的 Promise 永远不 resolve → story.running 恒为 true，HUD 全无、主角不能动、Esc/点击/空格都没反应。只能刷新页面（读自动档，重新找 NPC 可重演）。不传送只合上邮包时，player.enabled 在戏中也被放开成 true
- 复现 2/2。截图 /tmp/t1/shot/travel_stuck.jpg、bug1_repro2.jpg、menu_step1.jpg
- 代码：js/game/world.js `interact()`→`stepAside()` 只 lock(true) 没 busy++（free() 仍为 true，openMenu/trigger 都放行）；js/ui/dialog.js `close()` 置 `cur=null` 但不 resolve 挂着的那一页

## BUG-2【坏体验·剧情跳段】按住空格快进、在选项/卡片/小游戏冒出来时松手 → 快进卡死在"开"，整段戏自己飞过去 ✅ ff.js 自己听松手，不靠各层转发
- 起点 A：`?shot=1&q=low&map=shop&ch=1&flags=c0_done,c1_arrive,c1_ayun,c1_nanmen,c1_shop,c1_eat` 找小满；B：`?map=shuanglang&ch=4&party=xiaoman,ayun&flags=c3_done,c4_down,c4_dapeng,c4_map,c4_letter4,c4_busy` 找段三爷
- 步骤：对话里按住空格（连发→快进）→ 选项弹出时还按着，过一会儿松开 → 点选项 → 之后什么都不按
- 期望：松手即停止快进
- 实际：`ff.on` 一直是 true，选完后的台词每句 0.02–0.1 秒自动翻掉（A：印甲马前后 11+ 句全飞；B：17 句全飞），直到这场戏结束
- 复现 2/2。代码：js/ui/ff.js `keyDown` 只靠各层的 `keyup` 清；choice/card/letter/mini 层在顶上时没有 keyup（js/ui/input.js 只把 keyup 给栈顶），松手事件丢了。Ctrl 同理

同根附记（BUG-1）：静音楼被管家发现、冒"!"到举牌对话这段（js/maps/_stealth.js `catch()`，同样没 busy++），按 Esc 也能打开邮包；合上后 `world.free()`/`player.enabled` 在对话进行中为 true。只试了 1 次，截图 /tmp/t1/shot/caught_menu.jpg，未见永久卡死。 ✅ 同 BUG-1，实测 Esc 打不开；掉下云梯、被扫描抓到两处同类一并好了

## 小瑕疵（各只看到一次，非必现要求项）
- 小铺子：键盘开铺后连按空格，第 2、3 下焦点自动落到"买"，之后每下买一份（25 下把 120 元花到 8 元），无确认（js/maps/_stall.js `focus('.st-buy')`）。 ✅ 连按、按住不算买，停一下再按才买
- 印甲马中途从竖屏转横屏：画布不重排（高 566 > 屏高 390，上下被裁）；仍能完成，不卡关（js/ui/mini/print.js 尺寸只在开场算一次）。 ✅ 画布跟着屏幕缩放，笔画不丢，转屏后印完实测过
