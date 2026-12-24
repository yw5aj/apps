# 技术契约（所有 agent 必读；接口按这里来，内部怎么写自己定）

纯静态站点 `site/`，原生 ES modules；开发时直接开 `site/`，不用构建。发布时 `tools/pack.mjs` 用 esbuild 把开场要的模块合成 `g/main.js`，地图、战斗、人物各自成文件，玩到才下。
发布到两处：GitHub Pages（有 `sw.js`，能断网玩、会提示新版）和 claude.ai（沙盒 iframe，没有 `sw.js`）。源码按较严的沙盒来写：
- 禁止外部请求、alert/confirm/prompt、`<a download>`、service worker、指针锁、WebRTC。一切图片/模型/声音都由代码生成（或 base64/本地 json/js 文件）。相对路径加载自己的文件可以。
- localStorage 必须 try/catch。音频必须在用户点击后启动。
- importmap（在 html 里）：`{"three":"./lib/three.module.js","three/addons/":"./lib/addons/"}`（子目录页面用 ../ 改写）。three r188。用 WebGLRenderer（不用 WebGPU）。
- 目标机：Pixel 10 Pro XL（竖屏+横屏触屏）、MacBook M3。60fps。质量分档 low/medium/high。draw call 每场景 < 250（合批 merge / InstancedMesh），三角形 < 60 万。
- 本地起服务：`python3 -m http.server <自己的端口> -d /home/claude/apps/when-the-wind-rests/src/site`。端口：engine 8101, kit 8102, chars 8103, paper 8104, battle 8105, audio 8106, ui 8107, 其它 811x。
- 截图：Playwright（python 或 node 均可），chromium 加参数 `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`。没有 GPU，软渲染很慢：测试页支持 `?shot=1`（停掉循环，暴露 `window.__step(dt)` / `window.__ready`），视口 960x540 左右，只渲染要看的帧。机器只有 2 核且多个 agent 共用：用完立刻关浏览器；不要空转轮询；只关自己启动的进程。
- 看图一定要真的用 Read 打开 png 看，像挑剔的美术总监一样改，至少迭代 4 轮。截图放 `/home/claude/apps/when-the-wind-rests/src/shots/<你的名字>/`。
- 只写自己目录里的文件。要改别人的东西，在最后报告里写清楚。共享的 `js/state.js` 归 ui agent。
- 每个模块配一个开发测试页 `site/dev/<name>.html`（发布时会删）。
- 代码是给以后的人改的：可读、有简短中文注释、不压缩。

## 坐标与尺度
1 单位 = 1 米。Y 向上。地面 XZ。**相机固定朝北看**：相机在目标的 +Z（南）侧偏上，看向 -Z（北）。俯角约 38°，FOV 约 30，距离约 17（可按地图配）。屏幕右 = +X。人物高约 1.55（Q 版），门高 2.3，一层楼 3。房子主要露正面（朝 +Z）和屋顶，靠南的遮挡物要能淡出或不要放。
苍山在西，洱海在东——为了好看，每张地图可自定布景朝向，把山或湖放在画面远处（-Z）。

## 1. 引擎 `js/engine/`（engine agent）
```js
import {createEngine} from './engine/index.js'
const eng = await createEngine({canvas, quality:'auto'})
eng.scene, eng.camera, eng.renderer, eng.clock
eng.loadMap(mapModule, spawnId)  // 见 Map 契约；带淡入淡出由外部控制
eng.unloadMap()
eng.start(); eng.stop(); eng.step(dt)          // step 供测试
eng.onUpdate(fn(dt,t)) -> off()
eng.setTimeOfDay(name|obj, seconds=0)          // 'dawn','noon','golden','dusk','night','moon','overcast','office','paper:<风|花|雪|月>'，可渐变
eng.setGrade({saturation,warmth,vignette,...}, seconds)
eng.setWind(dirX,dirZ,strength, seconds)       // 影响草、树、布、幌子、灯笼、粒子、水波；也可被读取 eng.wind
eng.cam: {follow(obj), focus({x,y,z},{dist,time,pitch}), release(time), pullBack(amount,time), setBounds(...)}; 永不改变 yaw
eng.player: {obj, pos, setModel(char), teleport(x,z,face), enabled, moveTo(x,z)->Promise, stop(), speed, run}
eng.input: 键盘 WASD/方向键+Shift 跑、点地面走（A*，带墨点标记）、触屏虚拟摇杆（左半屏拖动即出）、`eng.input.on('interact'|'menu'|'cancel', fn)`；E/空格/回车=互动
eng.nav: {walkable(x,z), path(a,b), addCollider({type:'box'|'circle',...})->remove, }
eng.triggers: 地图里的 triggers；进入时 emit('trigger', id)；可互动物 emit('near', it|null)
eng.fx: {burst(kind,pos,opts), weather('rain'|'snow'|'petals'|'leaves'|'ash'|'none', amount, seconds), godrays..., confetti}
eng.pick(screenX,screenY) , eng.project(vec3)->{x,y,visible}
eng.pauseWorld(bool)
eng.setBattleStage(on)  // 见战斗
```
水面、地形、草地、天空、远山、雾、后期（柔和 bloom、轻微移轴景深、调色、暗角、FXAA/SMAA）都在引擎里，参数化给地图用：
`import {makeWater, makeGround, makeGrass, makeSky, makeMountains, makePath, makeClouds} from './engine/env.js'`
阴影：一盏跟随玩家的方向光 shadow map，软阴影；接触阴影 blob 兜底。

### Map 契约（`js/maps/<id>.js`）
```js
export default {
  id:'pier', name:'龙龛码头', size:[60,40],            // XZ 范围，以原点为中心
  tod:'dawn', wind:[1,0,.4], music:'erhai', camera:{dist:17,pitch:38},
  spawns:{default:{x:0,z:5,face:'n'}},                 // face: n/s/e/w 或弧度
  async build(ctx){                                    // ctx={THREE,eng,scene:Group,kit,env,rng,add(obj,x,z,rotY,scale), collider(...), height(fn), npc({id,char,x,z,face,idle,name}), interact({id,x,z,r,label}), trigger({id,x,z,w,d}), bench({id,x,z,face,view:{...}}), enemy({id,troop,x,z,patrol}), onUpdate(fn)}
  },
}
```
`ctx.height(fn(x,z)->y)` 定义地面高度，角色自动贴地。

## 2. 场景件 `js/kit/`（kit agent）
`import * as kit from './kit/index.js'`；每个函数返回 THREE.Object3D（原点在底面中心，正面朝 +Z），`obj.userData.colliders=[{type:'box',x,z,w,d,rot?}|{type:'circle',x,z,r}]`（局部坐标），会动的件挂 `obj.userData.update(dt,t,wind)`，`obj.userData.lights=[{x,y,z,color,intensity,range}]`（夜里亮的位置）。参数 `(opts={seed,...})`。清单见 kit 任务。

## 3. 角色 `js/chars/`（chars agent）
```js
import {createChar, CHAR_IDS} from './chars/index.js'
const c = createChar('zhouyi',{variant:'postbag'})
c.obj  // Object3D，脚底原点，面朝 +Z
c.play(name,{loop,fade,speed}) -> Promise(非循环动作播完)   // idle walk run sit sitGround talk wave nod shake think surprised sad laugh cry point give bow phone sleep typing cheer attack cast hit guard down rest(战斗中歇) victory umbrella(阿云常态)
c.face(expr)   // normal smile laugh sad angry surprised tired closed cry blush smug deadpan
c.look(target|null), c.update(dt), c.setTint/opacity(阿云变淡), c.height
c.attach(slot:'handR'|'handL'|'back'|'head', obj)
```
id：zhouyi xiaoman ayun anai luozong akun sufen luyiming duansanye dapeng xiaolin tourist1..4 villager1..4 monk(静音管家用) child1 child2 worker1..4(深圳同事) rider rider2(男女骑手) shiluozi(石骡子) cormorant(主任) cat(options.color…12 种) 。

## 4. 纸 `js/art/`（paper agent）
```js
import {portrait, paper, icon, jiamaArt, ornament, preload} from './art/index.js'
portrait(charId, expr) -> HTMLCanvasElement/ImageBitmap (高 1024，透明底半身像)   // 同步取缓存；preload(ids) 预热
paper(enemyId, pose='idle'|'attack'|'hurt'|'loose') -> canvas 透明底   // 纸怪，战斗/地图里贴在立起来的纸片上
jiamaArt(id) -> canvas 竖幅甲马；icon(name,size) -> canvas/svg；ornament(name) 边框、火漆、邮戳、云纹
```
## 5. 战斗 `js/battle/`（battle agent）
`const res = await startBattle(eng, {troop:'xunhuan_1', party, ambush:'pre'|'none'|'back', bg:'paper:风', boss:false, onEvent})` → `{win, fled, exp, drops, turns}`。party/物品从 `js/state.js` 读写。数据在 `js/data/{skills,enemies,items,jiama}.js`。纯逻辑 `js/battle/core.js` 不依赖 DOM/three，可在 node 里跑模拟调平衡。
## 6. 声音 `js/audio/`（audio agent）
`audio.unlock(); audio.music(id,{fade}); audio.stop(fade); audio.sfx(id,{vol,pan,rate}); audio.ambience(id|[ids]); audio.setMuffle(0..1,sec)（第一章前的发闷）; audio.setLayers(n); audio.vol={music,sfx,amb}; audio.duck(on)`；`audio.beatClock` 供节奏游戏。
## 7. 剧情脚本 `js/story/`（writer 写剧本，ui agent 写解释器）
剧本文件 `js/story/scripts/ch0.js … ch5.js, side.js, barks.js`：`export default String.raw\`...\``，文本格式：
```
@scene ch1_arrive            场景开始
周逸(疲惫)：台词。             说话。表情中文名见下
（周逸）：内心独白             括号名=心里话
> 旁白
? 选择提示（可空）
* 选项文本 -> 标签           连续多行=一组选项；可加 [if flag] 前缀
#标签
!cmd 参数…                  指令
// 注释
```
表情：平常 微笑 大笑 难过 生气 惊讶 疲惫 闭眼 哭 又哭又笑 脸红 得意 无语。
指令（解释器支持，地图/演出 agent 可扩展 registerCommand）：`!goto 标签` `!end` `!if 条件 标签`（条件是 flag 名或 `flag>=2` 或 `!flag`）`!set flag 值` `!add flag n` `!wait 秒` `!fade out|in 秒` `!title 章名|副题` `!move 角色 x z [walk|run] [nowait]` 或 `!move 角色 @点名` `!turn 角色 n|s|e|w|角色` `!anim 角色 动作 [loop]` `!emote 角色 !|?|…|♪|汗|心|怒|zzz` `!show 角色 x z` `!hide 角色` `!cam focus 角色|@点 [dist] [秒]` `!cam release` `!cam pull 量 秒` `!tod 名 秒` `!wind dx dz s 秒` `!weather 类型 量 秒` `!music id` `!sfx id` `!amb id` `!muffle v 秒` `!sat v 秒` `!give item n` `!take item n` `!jiama id` `!join 角色` `!leave 角色` `!quest id 状态` `!ticket 文案`（机票改签卡）`!letter id`（全屏信件）`!receipt id`（回执，收件人写"收到"）`!battle troop` `!minigame id` `!map id spawn` `!toast 文本` `!skill 角色 技能` `!save` `!call 名字`（由地图 agent 实现的特殊演出）。

## 8. UI `js/ui/`（ui agent）
`ui.dialog/ choice/ toast/ title/ letter/ menus/ hud/ battle 之外的一切`；DOM+CSS 覆盖在 canvas 上。`js/state.js`：`S={ch,flags,party:[{id,lv,exp,hp,...}],inv:{},jiama:{owned,equipped},money,cats,benches,stamps,quests,settings,playtime,map,pos}`；`save(slot)/load(slot)/exportCode()/importCode(str)`。

## 9. 性能约定
预算、数据、LOD/图层/剔除的写法见 `docs/PERF.md`。重新烘焙角色后要再跑 `node tools/chars/lod.mjs`。
