# 地图作者手册（ui/系统 agent 写，跟代码同步）

一张地图 = `site/js/maps/<id>.js`，文件名就是 id。引擎部分（build、ctx、地形、水）看 TECH 第 1 节和 `js/maps/_demo.js`；这里讲**怎么把剧情、战斗、谜题挂上去**。流程代码在 `js/game/world.js`。

## 1. 全部字段
```js
export default {
  id: 'oldtown', name: '大理古城', sub: '人民路',   // 进图时盖的地名戳：大字 + 小字
  place: 'gucheng',            // 属于手绘地图上的哪个地点（见第 8 节）；写了就能显示"人在哪"和快速移动
  size: [80, 50], camera: {dist: 17, pitch: 38},
  tod: 'golden', wind: [1, 0, .5], music: 'oldtown', amb: ['town', 'birds'],
  // tod / wind / music / amb / name 都可以写成函数，同一张图多用：
  // tod: (S, spawn) => spawn === 'akun_night' ? 'night' : S.ch >= 3 ? 'overcast' : 'golden',
  spawns: { default: {x: 0, z: 8, face: 'n'}, gate: {x: 5, z: 8, face: 'w'} },
  points: { stage: {x: 2, z: 1, face: 's'}, cam1: [6, -3] },   // 剧本里 @stage、@cam1；spawns 的名字也能当 @点 用
  maze: true,                  // 纸境迷宫：显示心力条，不能快速移动，不盖地名戳
  respawn: false,              // true = 打过的明雷再进图会复活
  noTravel: false, noSave: false, solo: false,                 // solo：队友不跟着（内景太挤时）
  battleBg: 'paper:风',        // 传给战斗的背景
  build(ctx) { … },
  on: { … },                   // 剧情派发，见下
  calls: { boat_fly: async (game, ...参数) => {…} },           // 剧本 !call boat_fly 的演出
}
```

## 2. `on`：什么时候播什么
```js
on: {
  enter:    规则,                        // 进图后（黑场里就已决定）
  trigger:  { gate_in: 规则 },           // ctx.trigger({id:'gate_in',x,z,w,d})
  talk:     { dapeng: 规则 },            // ctx.npc({id:'dapeng',…})
  interact: { baiban: 规则 },            // ctx.interact({id:'baiban',…})
  bench:    { caicun: 规则 },            // 坐下后代替默认那句心里话（只第一次）
  win:      { e1: 规则 },                // 打赢明雷 e1 之后
}
```
**规则**可以是：
- `'场景名'`　　`(game, it) => {…}`（可 async，期间主角锁住）
- `{ scene:'场景名', if:'条件', ch:2, once:true }`　`{ do: fn, if:'…', once:true, id:'唯一名' }`
- 以上组成的**数组**：从上往下，第一条满足的生效，其余不看。

默认：`enter / trigger / bench / win` 里的场景**每个存档只播一次**；`talk / interact` 每次都播。想反过来就写 `once:false / once:true`。
没写规则的 npc/互动物，会自动找**同名场景**（`look_baiban`、`npc_xiaolin_0`）来播；只想显示一句话就给互动物 `text:'……'`。

**条件**（剧本 `!if`、选项 `[if …]`、规则 `if` 通用）：`c0_print`、`!c0_print`、`delivered>=2`、`item:rushan>=1`、`jiama:kailu`、`party:小满`、`seen:ch1_shop`、`quest:q1_shop:完成`、`cats>=12`、`ch>=2`、`money>=20`，用 `&&` `||` 连。

典型的一张图：
```js
on: {
  enter: [ {scene:'ch1_nanmen', if:'c1_ayun && !c1_nanmen'}, {scene:'ch1_song', if:'c1_maze_done && !c1_song'} ],
  trigger: { to_shop: g => g.gotoMap('shop'), renmin: {scene:'ch1_akun', if:'c1_print && !c1_akun'} },
  talk: { dapeng: [ {scene:'npc_dapeng_2', if:'ch>=2'}, 'npc_dapeng_1' ] },
}
```
**旗标**：剧本 `!set c1_print 1`，地图读 `S.flags.c1_print`。读档后会**重新载入地图并重判规则**，所以门开没开、人在不在，一律在 `build()` 里按旗标决定，不要只存在变量里。

## 3. 放东西
```js
ctx.npc({ id:'dapeng', char:'dapeng', name:'大鹏', x, z, face:'s', idle:'stand' })     // 按钮显示"说话"
ctx.interact({ id:'baiban', x, z, r:1.3, label:'看看', name:'白板' })                    // label=按钮上的动词；name=飘在上面的名字
ctx.bench({ id:'caicun', x, z, face:'n', view:{pull:1, tod:'golden'} })                 // 发呆点；id 用图鉴里的 12 个
ctx.npc({ id:'cat_moyu', char:'cat', x, z })                                            // id 以 cat_ 开头 = 能摸、进图鉴
ctx.enemy({ id:'e1', troop:'xunhuan_1', x, z, patrol:[[x,z],[x,z]], char/obj })         // 明雷
```
动词可用：说话 看看 坐下 摸摸 拿起 进去 出去 上楼 上车 敲门 打开 翻翻 点上 烧掉 捡起来 尝尝 买点 推 拉 听听 照照 浸一下 等等 上船…（`world.js` VERBS；不在表里的 label 会被当成名字，按钮显示"看看"。想强制就写 `verb:'擦擦'`）。
`interact({turn:false})`：对话时不要互相转身。运行时开关：`it.on = false`、`it.remove()`。

猫 id：zhouer jingli erkuai fapiao laolai moyu landian daoshu chanding xuebing fuzong yueliang
发呆点 id：caicun nanmen xiaoyuan renmin daotian shaibu dashu banshan xuewu yucun luoquan haidi
（名字、台词、毛色在 `js/ui/codex.js`，按那里的毛色放猫。）

## 4. 换图
剧本里 `!map oldtown akun_night`；代码里 `game.gotoMap('oldtown', 'akun_night')`。剧本里换图后，**这段戏会先演完**，再触发新图的 `enter`。
黑场：进场戏开头写了 `!fade in` 就由剧本亮屏，没写系统自己亮。同理进场戏前几行有 `!music` / `!amb`，就不放地图自带的。
自动存档发生在"进图之后、进场戏之前"，`!save` 会推迟到这段戏结束，所以读档总能接上。

## 5. 战斗
- 剧本 `!battle 队伍`：赢了往下演；`flags.lastBattle` = 1。
- 明雷：碰到自动开打，从背后碰到=先手。赢了自动消失，并记 `flags['won:地图:敌人id']`，然后跑 `on.win[id]`。逃了 5 秒内不再追。
- 代码里直接打：`const r = await game.battle('troop', {ambush:'pre'})`，`r.win / r.fled / r.escaped`。
- 输了统一弹：再来一次 / 轻松点再来 / 先退回去。退回去=剧情战斗回滚到这段戏之前并回到本图入口；**谜题状态若存在旗标里会一起回滚**。

## 6. 迷宫谜题
规则写在 `on.interact` / `on.trigger` 的函数里，状态放 `S.flags`，画面用 `ctx.onUpdate`。骨架（循环巷，逆风走才是新路）：
```js
let doors = {}
build(ctx) {
  const go = ctx.eng, wind = [[1,0],[0,-1],[-1,0]]
  const step = () => S.flags.c1_loop || 0
  const setWind = () => { const [x,z] = wind[step()]; go.setWind(x, z, 1.2, .8) }
  setWind(); this._next = async (g, dir) => {
    const [x,z] = wind[step()], right = dir[0] === -x && dir[1] === -z          // 逆风
    await g.ui.fade('out', .25); S.flags.c1_loop = right ? step() + 1 : 0
    if (step() >= wind.length) { S.flags.c1_loop_done = 1; await g.ui.fade('in', .25); return g.startScene('ch1_maze_out') }
    g.eng.player.teleport(0, 6, 'n'); setWind(); await g.ui.fade('in', .25)
  }
},
on: { trigger: { east:  {do: g => def._next(g, [1,0]), once:false}, … } }
```
提示用 `game.ui.toast('…')`，别用对话框打断走路。卡住 2 分钟以上请给一次更直白的提示。

## 7. `game` 总对象
`game.eng`　`game.ui`　`game.audio`　`game.S`（= `state.js` 的 S）　`game.story`　`game.stage`（find('ayun') 拿到 Actor）
`startScene(id)`　`gotoMap(id,spawn)`　`battle(troop,opt)`　`minigame(id,opt)`　`quest(id,'进行文案')`　`collect('cats'|'stamps',id)`　`autosave()`　`setOutfit('work'|'postbag')`　`wait(秒)`　`mode`（title explore battle menu mini）
ui 常用：`toast(字)`　`choice(问,[选项])→下标`　`fade('out'|'in',秒)`　`dialog.say({who,id,expr,text})`（之后记得 `dialog.close()`）　`dialog.narrate(字)`　`emote('!',()=>屏幕坐标)`　`card()`　`place(大字,小字)`　`snd(名)`　`layer('mini',{key})`
- 扩展指令：`game.registerCommand('名', (game,args,op)=>Promise)`　演出：`game.registerCall('名', fn)` 或地图的 `calls`
- 小游戏：`import {registerMinigame} from '../game/minigames.js'; registerMinigame('ride1', async (game,opts)=>{…; return {score:.8}})`。结果记在 `flags.mini_ride1`。骑行放在 `js/game/` 或地图模块里都行，**要有人 import 它**：在 `js/game/calls.js` 里 import 最省事。

- **等待与跳过**：演出函数里的停顿一律用 `await game.hold(秒)`：玩家点一下/按空格就跳过，长按或快进钮时直接过；`{tap:false}` 只认快进，`{until:promise}` 提前结束。`game.skipping()` 为真时把动画时长压到接近 0。`game.wait` 不可跳，只留给必须等的（黑场切换）。
- 剧情中引擎输入是锁住的。骑行这类**要用引擎操控的小游戏**，开头 `game.world.lock(false)`，结束前 `game.world.lock(true)`。
- 主角在 NPC 正南边说话时会自动往旁边让半步，不用自己摆位。画面在对话时会自动上抬，人不会被信纸挡住。

剧本补充写法：`!move 角色 x z [walk|run] [nowait] [direct] [tp]`；`!anim 角色 动作 [loop] [wait]`（`idle` = 还原）；`!quest id 目标文案 @地图id`（@后面让手绘地图插旗；文案写 `完成` = 清掉）；`!give stamp_xxx` 进集邮册；`!join 角色 quiet` 不弹卡；`!goto` 的标签可以是另一个场景名；文本里 `{旗标}` 会替换、`*字*` 是重音；旁白 `> 老K：……` 会显示成手机消息样式。演出中途把手柄还给玩家：`!walkto @点 半径 目标文案`（走到才往下演；快进时直接到位）；`!mood 角色 表情|none`（之后没写表情的台词都用这张脸，戏完自动清）。额外指令：`!money n` `!stamp id` `!cat id` `!goal 文案` `!ch n` `!face 角色 表情` `!layers n`。
静态检查：`node tools/lint_story.mjs`。改了文字后重跑字体：`python3 tools/subset_font.py`。

## 8. 手绘地图上的地点（`js/ui/codex.js` PLACES）
| place | 名字 | 默认归属的地图 id |
|---|---|---|
| gucheng | 大理古城 | oldtown |
| shop | 有信慢递 | shop |
| caicun | 才村码头 | pier |
| xizhou | 喜洲 | erhai_road；去过周城后落在 zhoucheng 的 xizhou 出生点 |
| zhoucheng | 周城 | zhoucheng, dyeyard |
| cangshan | 半山民宿 | cangshan, inn |
| yuju | 玉局峰 | 第三章后落在 cangshan 的 hut_visit（合用一张图的写法见 PLACES 的 at/go） |
| haidong | 海东渔村 | shuanglang, haidong, fishing, yucun |
| luoquan | 罗荃半岛 | luoquan, hotel |
| haidi | 洱海底（去过才出现，不能快速移动） | seabed, haidi |

别的 id 就在地图里写 `place:'…'`。快速移动落在该地点去过的第一张图的 `default` 出生点，所以 default 要能站人。剧情要求"现在不许乱跑"时 `!set notravel 1`。

## 9. 调试网址
`index.html?map=oldtown&spawn=gate&flags=c1_print,delivered=2&ch=2&party=xiaoman,ayun&lv=6`
| 参数 | 作用 |
|---|---|
| `scene=ch1_akun` | 载图后直接播这个场景（不写 map 就在空画面播） |
| `shot=1` | 引擎不自转，用 `window.__step(dt, n)` 推进；`window.__ready` 为真即可截图 |
| `fast=1` | 文字瞬显、等待归零、移动瞬移 |
| `autoplay=1` | 自动点对话、选项随机（`pick=0` 固定选第一个）；配 `fast=1` 几秒跑完一章 |
| `stub=1` | 2D 替身引擎，不需要 GPU，专测剧情逻辑和界面 |
| `q=low` | 指定画质 |
| `story=_sample` | 额外载入 `story/scripts/_sample.js` |
控制台里 `game` 就是总对象：`game.startScene('ch1_tea')`、`game.S.flags`。
