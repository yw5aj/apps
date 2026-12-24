# 场景件清单（地图作者照抄）

`import * as kit from './kit/index.js'`，地图里直接用 `ctx.kit`。每个函数返回 Object3D：**原点=底面中心，正面朝 +Z，单位米**。
所有函数都收 `{seed}`（换 seed 换长相）。

## 用法三步
```js
const { kit } = ctx, P = kit.place                       // place(obj, x, z, rotY=0, y=0, scale=1)
const g = kit.mergeStatic([                              // 合批：几十个件 → 约 10 个 draw call
  P(kit.postShop({}), -8, -4), P(kit.house({ shop:'三道茶', kind:'tea', floors:2 }), 0, -4),
  P(kit.streetLamp({}), 3, 0), P(kit.fenghuolun({}), -6, 2, 1.1) ])
ctx.add(g)                                               // 碰撞、夜灯、风动一次登记好
kit.addPlatforms(ctx, g)                                 // 有码头/桥/石阶/台基时再调这句，才能走上去
scene.add(kit.instanced(kit.fir, [{x,y,z,rot,s,tint}], { variants:3, args:{snow:.6} }))  // 成片植被
```
- **mergeStatic 会吃掉原件**（几何烘焙进去）。要单独移动、开关、淡出、互动后消失的件不要放进去，直接 `ctx.add(件, x, z, rot)`。
- **mergeStatic 不会自动贴地**：地面有起伏时，用 `P(obj, x, z, rot, ctx.heightAt(x,z))`。
- 会动的小零件（车轮、船身、水母、钟针）自动保留成独立 mesh，照常动，但每个多 1 个 draw call。
- `instanced` 返回的组也带 colliders/lights，用 `ctx.add(组)` 才会登记碰撞；`tint` 只能压暗/染色。
- 南侧挡视线的件：`ctx.add(obj,x,z,rot,1,{occluder:true})`（引擎淡出）；或 `kit.makeFadable(obj)` 后自己调 `obj.userData.setFade(0..1)`（网点淡出，无透明排序问题）。
- 夜灯：引擎的「灯亮度」已自动接到窗户/灯笼的自发光，不用管。纸境/海底/屏幕的光是常亮的。
- 全图积雪：`kit.setSnow(0..1)`（记得离开地图设回 0）；单件积雪用 `{snow:0..1}`=覆盖率，1 全白、0.6 斑驳。
- 换地图前（旧图卸掉以后、build 新图之前）调一次 `kit.resetSigns()`，清空文字图集。同一张图里不要调。
- 字体：文字用 "LXGW WenKai"，字体晚到会自动重画。
- 画质：`kit.setQuality('low')` 关凹凸；`kit.config.texSize=256` 必须在造第一个件之前设。
- 自己捏件：`const c=new kit.Clay(seed); c.box(w,h,d,{p,r,c:'#色',l:'图层'}); c.build('名')`，选项见 core.js 的 Clay 注释；图层名见 textures.js。带 P 后缀的（`lanternP(c,…)`、`potP`、`windowP`…）是往同一个 Clay 上捏的零件，拼大件不加 draw call。

`userData`：`colliders`、`lights`、`update(dt,t,wind)`、`platforms`（可走台面）；个别件另有字段，下面标出。

## 建筑
| 函数 | 关键参数（默认） | 尺寸 / 说明 |
|---|---|---|
| `house` | `w=6 d=4.4 floors=1\|2 style:'wall'\|'wood'\|'shop' shop:'招牌' kind couplet:'右联\|左联\|横批' bougain=false foot:'ashlar'\|'pebble' door=true doorX old=false snow lantern=true` | 民居。wall=临街白墙，wood=前廊格子门，写了 shop 自动变铺面。檐高 3.35 / 5.6，4.7k~6k 三角 |
| 铺面附加 | `kind: tea cafe noodle dye silver craft book bar grocery rice`，`signStyle: dark wood red indigo white green light paper`，`banner:'茶'`（侧幌）`awning:true\|'#色' open=true` | 决定货架上摆什么 |
| `shopFront` | `sign w=5.2 d=3.2` + 同上 | 一层小铺 |
| `postShop` | `snow` | **有信慢递铺**，10.2×7.3，主楼+左耳房。`userData.doorPos={x,z}` 门口点（局部） |
| `cityGate` | `text='大理' w=17 snow` | 南门城楼，高 14.6，中间门洞宽 3.4 可走通 |
| `zhaobi` | `w=8 h=4.2 text='清白传家' art:'text'\|'marble' plants=true snow` | 三叠水照壁，前后都画 |
| `gateHouse` | `w=4.2 h=4.4 text='有风小院' open=true lantern snow` | 门楼，门洞 1.9 可走 |
| `wall` / `windowWall` | `len=4 h=2.2 win=0 style:'plaster'\|'pebble' vine:true\|'#色' cap band snow` | 院墙 / 花窗围墙 |
| `wallPost` | `h=2.4` | 墙垛 |
| `steps` | `w=3 n=5 rh=.16 rd=.34 side=true` | 石阶，原点=最下级前沿，往 **-Z** 上升。有 platforms |
| `stoneBridge` | `len=8 w=2.6 rise=1.55` | 沿 X 跨。有 platforms、`height(x,z)` |
| `pagodas` | `s=1 single=false` | 三塔，主塔高 26×s；远景用 s .4~.6 |
| `mountainInn` | `w=9 text='云上' snow` | 苍山民宿，台基高 .65，有 platforms |
| `cabin` / `snowHut` | `w=4.6 d=3.3 snow light` | 木屋 / 带厚雪和冰凌 |
| `bougainvillea` | `h=3 w=2 color color2 dens` | 三角梅，贴墙放（墙在它的 -Z 侧） |
| `postbox` | `text='邮政' color s` | 绿邮筒 |

## 树与植物
| 函数 | 参数 |
|---|---|
| `banyan` 大青树 | `s=1 seat=true ribbons=true dens=1`；冠幅 11 高 9.3 |
| `hackberry` 滇朴 | `s autumn=0\|1 dens`；高 7.6 |
| `tree` 通用树 | `h=5 spread=1.7 c1 c2 dens s` |
| `willow` `poplar` | `s`；`s h=9 autumn` |
| `deadTree` / `waterTree` | `h water leaves=0..1 snow s`；waterTree=站在水里，y=0 是水面 |
| `pine` `fir` | `h snow s`（fir 另有 dens），成片用 instanced |
| `camelliaTree` 山茶 / `cherry` 樱 | `color bloom s` / `color color2 s` |
| `bambooGrove` | `n=9 r=.9 h=4.2` |
| `bush` | `s flower:'#色' c1 c2` |
| `grassTuft` `reeds` `cosmos` 格桑花 `daisies` | `s`（cosmos: n spread） |
| `crop` | `kind: rape rice riceGold seedling veg corn, w=6 d=4 dens ridge=true`；`rapeField()` `ricePaddy()` 是快捷方式。大田用多块拼，别做成一块超大的 |
| `ottelia` 海菜花 / `lotus` | `r n`，y=0 是水面 |
| `succulents` | `n r planter`（3.4k 三角，少放） |
| `rock` `rocks` | `s color moss snow` / `n r color snow` |
| `snowPile` `leafPile` | `s` / `s color:'gold'\|'green'` |

## 街道道具
| 函数 | 参数 |
|---|---|
| `lantern` | `p:[0,0,0]` 挂点（向下垂）`s color text='信' long drop` |
| `lanternString` | `w=8 h=3.8 n=6 sag colors bulbs=true(灯泡串)`，沿 X |
| `banner` 布幌 | `text w h y(顶高) color fg pattern pole=true(自带杆) split` |
| `windChime` | `y kind: brass bamboo shell` |
| `prayerFlags` 彩旗 | `a:[x,y,z] b:[x,y,z] n sag s colors` |
| `streamer` 海边长幡 | `h=4.4 color` |
| `dyeCloth` **扎染晾架** | `color: pale sky mid indigo deep night red yellow green purple 或 '#色'；pattern: butterfly rings net flowers dots waves strips plain；w=1.6 h=2.1 y=2.5(布顶) poles=true solid=true(有碰撞)`。染色迷宫：浸染次数用 pale→sky→mid→indigo→deep→night |
| `dyeRack` 一排晾布 | `n=3 w h y colors[] patterns[]` |
| `dyeVat` 染缸 | `color wood=true s cloth` |
| `bench` 发呆点长椅 | `len=1.7 style:'wood'\|'stone'`；座高 .45，人面朝 +Z 坐 |
| `stoneStool` `stoneTable`（棋盘） | `s` / `chess` |
| `streetLamp` | `style:'old'\|'modern' h` |
| `utilityPole` | `h=6.2 wires:[[dx,dz,sag]]` 电线拉到哪（局部坐标） |
| `bins` / `trashBin` | `n=4` 分类桶 |
| `signpost` 路标 | `texts:[['人民路','r'],['南城门','l']]` |
| `standSign` 小黑板 | `text='一行\|二行' sub='小字\|小字' style:'black'\|'paper'` |
| `noticeBoard` | `title w h` |
| `fence` | `len h style:'wood'\|'bamboo' snow` |
| `parasolSet` `cafeTableSet` | `chairs color color2` |
| `well` `stoneLantern` `yardJunk` `umbrellaSky({w,d,h,n})` | |
| `weddingArch` `photoProps`（反光板+相机）`swing` | 婚纱拍摄 |
| `parcels({n,w})` `suitcase({color})` `pot({kind})` `potRow({n,w})` | pot kind: camellia succulent orchid herb cactus bamboo |
| `basket` | `fill: mushroom veg plum chili rice cheese cloth empty, flat, s` |
| `mushroom` | `kind 0见手青 1牛肝 2鸡枞 3奶浆 4青头, n s` |
| `teaSet` `brazier` 火盆 `guitar` `guitarCase` `speaker` `micStand` | |
| `catHouse` | `name='主任办'` |
| `plinth` 石骡子台座 | `w=1.8 d=1.1 h=.55 moss` |
| `paperUmbrella` | `open=true color s`，柄底为原点（可挂到阿云手上） |

## 车、摊、水边
| 函数 | 说明 |
|---|---|
| `fenghuolun`（=`windFireTrike`）**风火轮** | `load=true canopy=true`。长 2.8 高 2.05，车头 +Z。`userData.seats.{driver,passenger,back}` 臀点；`userData.roll(米)` 转轮子；`userData.steer(弧度)` 转车把。骑行时单独 add，不要合批 |
| `ebike` 小电驴 | `color delivery=true(快到外卖箱)`；seats/roll |
| `bicycle` | `style:'city'\|'post'(老邮车)`；roll |
| `tricycle` 拉货三轮 | `load:'veg'…` |
| `milkTeaStall` `rushanStall` 大鹏烤乳扇 `jiamaStall` | `sign` |
| `marketStall` 菜摊 | `kind: mix mushroom veg plum, w umbrella sign`（7k 三角） |
| `pier` **木码头** | `len=9 w=2.2 h=.55 platform=true rail lamp`。**y=0 是水面**，从 z=0 往 -Z 伸；有 platforms、`deck` |
| `fishingBoat` | `len color canopy net bob`，y=0 水面，自己晃 |
| `cormorantRack` | `w h`；`userData.perches` 鸬鹚站点 |
| `buoy` | `color s` |

## 室内
`room({w=8,d=6,h=3, wall:'plaster|wood|office|hotel|cabin', floor:'plank|tile|carpet|marble|stone', windows=2, door:''|'l'|'r', beams, night, winKind})` 无前墙无顶，原点=地面中心，后墙在 z=-d/2。

`counter({w})` `baxianTable({benches,tea})` `table({w,d,props:'tea|jiama|letters|food'})` `longBench` `strawStool` 草墩 `chair` `shelf({w,h,rows,fill:'books|mixed|jars'})` **`letterWall({w=4,h=2.4,cell,empty})` 信格墙** `bed({color,pattern})` `firePit` 火塘（带火焰和灯）`stove` 灶台 `rug({w,d,pattern:'dye:strips|embroid|mat',color})` `screen4({n,kind:'lattice'|'dye'})` 屏风 `wallDecor({type:'clock|jiamaFrame|cloth|calendar|map',w,y})`（贴墙，放 z=后墙+0.03）

## 深圳办公室 / 飞机
`nightWindow({w=8,h=3})` 落地窗深圳湾夜景（代替后墙：room 用 `windows:0`，它放 z=-d/2+.15）、`deskIsland({n=3})` 对坐工位岛、`desk({style:'tidy|mess|zhouyi',screens})`（zhouyi=凉茶瓶+折叠伞+便利贴）、`officeChair({coat:'jacket'|'shirt'})`、`monitor({screen:0代码 1看板 2群消息 3地图, text:'收到', s})`、`whiteboard({text='再快一分钟'})`、`waterCooler` `pothos` 绿萝 `sofa` `printer` `tubeLight({w,y,on})`

`planeCabin({rows=5,night=true})` 客舱一段（座位朝 +X，后壁舷窗）、`planeSeat` `snackCart`

## 静音酒店
`hotelCounter({w,text='静'})` `hotelBed` `mirror({w,h})`（假反射；`userData.mirror` 给镜面矩形，真反射自己做）`glassRail({w})` `robotVacuum({light})` `exhibit({kind:'bell|drum|bird|chime',label})` 罩起来的声音 `hotelColumn({h,r})` `pendant({y,kind:'moon'|'cone'})` `hotelBench` `silentSign({text})` `windStopper({h=6,active})` 定风塔（符环会转）

## 纸境（木刻套印，配 tod `paper:*`）
颜色只用 `cream indigo red yellow moss`。
`paperHouse({w,d,h,floors,color,roof,lit,lean})` `paperLantern({text,hang,y,color,lit})` `paperTree({kind:'round'|'pine',h,color})` `inkGate({w,h,on,text,glow})` 墨线门 `sealStone({text,pressed,color})` 印章机关 `ashPile({s,ember})` `woodcutWave({len,h,layers})` `giantBadge({name,title,h})` `giantClock({r,speed})`（`userData.hands`）`giantBubble({text,side:'l'|'r',badge})` `giantProgress({w,value,text})`（`userData.set(0..1)`，不要合批后再改）`paperWall({len,h,text,kind:'plain'|'wave',color})` 迷宫墙 `paperCloud({w,y})` `paperBoat` `paperCrane({y,hang})` `giantPhone({h,text})`

## 海底
`reef({s,tall,n})` `seaweed({h,n,glow})` `shell({kind:0扇贝 1螺 2发光大贝, s})` `shipwreck({len})` `seaPillar({h,broken,glow})` `jellyfish({y=2.2,s,color,color2,drift})` `glowPlant({color})` `seaBed({r,n})` 散落卵石贝壳

## 查看器与样板
- 单件：`dev/kit.html?item=house&args={"floors":2}&tod=noon|golden|dusk|night&rot=30`；分类总览 `?set=dali|trees|plants|dye|street|small|vehicle|pier|indoor|office|plane|hotel|paper|sea`；贴图层 `?layers=1-31`。
- 引擎里的搭配样板：`dev/kit-street.html?set=street|office|posthall|lake|maze|seabed&tod=…`，摆法源码在 `dev/kit-catalog.js` 的 `SETS`，可直接抄。
