# 地图组共同要求（先读：BIBLE.md、TECH.md、MAPS.md、STORY_NOTES.md 的 D–H 节、KIT.md、ART.md；再读引擎坑下面这份；再逐字读你负责章节的剧本）

## 引擎要点
1. 38° 俯角看不到天，所以主角北面几米外的世界在画面上向下弯，露出湖、山、天。逻辑坐标、碰撞、阴影仍是平的。实际俯角约 pitch−7°。室内写 `indoor:true` 或 `camera.vista:0`；地平线高度 `camera.horizon`（默认 .235）。
2. 自写 ShaderMaterial 要 `#include <common>` 和 `<project_vertex>`，否则不跟着弯。屏幕定位只用 `eng.project/pick`。
3. 先 `ctx.height(fn)`，再建 ground/water/grass。没有湖的方向给 `apron:200+`。
4. 栈道、台阶、桥必须 `ctx.platform({x,z,w,d,y,y2,surface})`，否则水深>0.18m 走不进。单步高差上限 0.42m。
5. 天、水、山、远岸要自己 add。主角南边的高物件传 `{occluder:true}`（不要与别的件合批）。共享材质标 `userData.shared=true`。夜灯写 `userData.lights`。船要有高出水面的内底。
6. env.js：makeGround{size,center,height,seg,layers≤8,splat(x,z)→{层:权重},outer,apron,farY,tint,tile,rot,warp,splatRes}（层 grass dirt sand slab cobble bluestone snow paddy planks concrete carpet forest paper gravel）；makePath{points,width,mat,edge,smooth,closed,tint,tile,y,order}；makeGrass{area,density,mask,height,vary,spread,blades,colors[3],stiff,flowers{density,colors,height},seed}；makeWater{rect,level,far,height,swell,foam,clarity,posts,color,reflect}，运行时 water.userData.set({...})；makeSky{cirrus}；makeMountains{layers,near,far,width,height[近,远],snow,belt,seed,x,y}；makeFarShore{z,width,depth,height,villages,houses,trees,x,y}；makeClouds{count,...}或{list:[{x,y,z,w,h}]}；distToPath smoothstep fbm2 noise2。
7. 引擎事件、followers、npcs、sit、shake 等见 js/engine/index.js；示范图 js/maps/_demo.js。
8. 角色额外 API：play('sit',{seat:座高})、toCloud、setOpacity、glow、variant 列表见 js/chars/index.js 顶部。

## 标准（3A 心态）
- **好玩**：玩家说过以前的网页游戏"有点无聊"。每张图都要有值得东张西望的细节：能互动的小物（look_*）、会动的东西（猫、鸟、炊烟、水、布幌、路人来回走）、小秘密（藏起来的猫/邮票/甲马材料/钱）。每 10 米要有一个让人停下的东西。
- **构图**：每个出生点、每个剧情点、每张发呆椅，都当成一张宣传图来摆：前景框景、中景主角、远景山湖。道路用光和颜色引导。绝不能空旷、重复、像关卡白模。参考真实大理。
- **可读**：主角不被挡；路宽≥2.2 米；出口明显（引擎/HUD 提示）；手机竖屏也看得清路。地图别太大：从一头走到另一头 ≤ 25 秒。
- **流程**：照 STORY_NOTES E 表逐行实现，前置/去重/读档重判都对。`!call` 演出按 H 节真做，演到位（时间、镜头、粒子、声音）。镜头永不转 yaw、不猛晃。
- 夜/雨/雪/黄昏等变体要各自调好光。性能：每图 ≤250 draw call、≤60 万三角（high），medium 更低；静态件用 kit.mergeStatic，植被实例化。
- **必须真的跑**：用 `?map=…&flags=…&fast=1&autoplay=1` 从头到尾跑通你负责的剧情；再用真实输入（键盘/点地面）走一遍，确认没有卡墙、死路、看不到的互动物。截图（960x540 与 412x915）逐张 Read 看，至少迭代 4 轮美术。控制台零报错。
- 别的模块还在收尾（kit/ui/battle/audio），文件会变；遇到对方 bug：小的（<10 行、明确）可以直接修并在报告里写明，大的写进报告。不要改剧本的词；要加指令行可以。
- 2 核机器多人共用：截图用小视口、`q=medium`、看完就关浏览器，不要并行开多个；只杀自己启动的进程。
- 报告 400 字内：做了什么、跑通证据、改了别人的什么、遗留问题、最好的截图路径。
