# 纸（js/art）使用说明

全部由代码刻印（无图片文件）。画廊：`site/dev/paper.html?s=portrait|face|paper|boss|jiama|icon|ornament|dialog`。

```js
import {portrait, paper, jiamaArt, icon, ornament, preload, setQuality, foeSize} from './art/index.js'
portrait('zhouyi','tired')                       // canvas 3:4，透明底，贴底边放。默认高 1024（手机 768）
portrait('zhouyi','smile',{variant:'postbag'})   // 第一章后的绿邮包版
portrait('cat','normal',{color:'calico', h:512}) // CAT_COLOR_IDS
paper('weidu','hurt')                            // 四个姿势同尺寸，脚底离下缘 24*scale，水平居中
jiamaArt('fengbo')                               // 480x720
icon('baba', 48*devicePixelRatio)                // 没有的 id 返回 null；'item:baba' 也认
ornament('postmark',{place:'大理·古城', date:'2026.12.22', foot:'云南', color:'#1f3a5f', waves:true})
await preload(['zhouyi','weidu','icons'], p=>{}) // 走 worker，不卡帧；可以不 await
```
**返回的是缓存里的 canvas：要放进 DOM 请 drawImage 到自己的 canvas，不要直接 append、不要在上面画。** 给 three 用：`new THREE.CanvasTexture(c)`，记得 `colorSpace=SRGBColorSpace`，材质 `alphaTest:.5` 或 transparent。

## 立绘 id
zhouyi(@postbag) xiaoman ayun anai luozong akun sufen luyiming duansanye dapeng xiaolin：12 种表情全有
`normal smile laugh sad angry surprised tired closed cry blush smug deadpan`
- 罗总生气时嘴仍在笑（设计如此）；sad/surprised/tired/cry/deadpan 才会收起笑容。
- shiluozi：睁眼 / closed、smile、laugh（闭眼）。cormorant：normal closed laugh angry surprised。cat：normal closed smile laugh smug surprised。monk（静音管家）：normal smile angry。
- 立绘朝画面右。放右侧时可 CSS 镜像；**dapeng、cormorant、luozong、xiaolin、luyiming 身上有字，别镜像**。

## 纸怪 id（idle attack hurt loose）
weidu zaima jidan duiqi fupan xunhuan dianbo **xunhuanbofang** tongkuan cuihuo zhekou **baokuan** daka songchigan ribao **tangpingkpi** jingyin haoping manyidu **luoquan** cui **zaishidianjin**（粗体=头目，画幅更大）
默认朝右，attack 向右前倾；多数带字，尽量别镜像。`foeSize(id)` 给作者尺寸 `{w,h,foot,boss}`。loose = 松动/被解开（未读清零、「在吗」变「没事」、同款各有各的脸）。

## 甲马 id
kailu zhuihun fengbo huashen xueshan yuegong benzhu zaojun caomasheng longwang qiaolu jiaohun mabo shuishen shushen lushen mishen shanshen xiaoren jinma biji yudai wangfu shiluo；名字见 `JIAMA_NAMES`。

## 图标 id
- 吃喝：baba rushan erkuai diaomei kucha tiancha huiwei(=huiweicha) meishi kugua yuxingcao kudingcha xianhuabing bingfen suanlayu junzi huajiao fengmi binggun liangxia suanmugua meizijiu kafei paomian bohetang hetao meiguijiang puer wandoufen li guazi
- 物件：xin guahaoxin youchuo huizhi muban mo zhi zhusha dian zhizi taihua yaoshi banshou gongpai zharanbu yousan erji shouji jipiao jiqipiao ditu mao changyi jinbi yingguang fengche shancha chongdianbao majiang xingjun bag；材料 mianzhi huangzhi xinzhi songyan guodi dianlan 有别名
- 元素/数值：feng hua xue yue beng xian cui bengkui jie songdong xinli xinde wenhao suo zhi_hand dagou
- 状态：`st:` + data/skills.js 里 STATUS 的键（st:qi st:kun st:shoudao …）
- 邮票：stamp_akun anai cangshan fadai fenghuolun hunsha junzi laidou landie xizhou xue xxx yanzi youtong yu yue yun zhuren

## 装饰 name（都可带 {scale, color}）
title / title_v（{light:true} 反白，放暗画面；{seal:false}）· postmark{place,date,foot,time,waves} · returned{text,sub} · received{text} · chop{text ≤4字} · seal 火漆{text 1字} · barcode{w,h,text} · divider_cloud{w} · divider_water（横向平铺）· frame{fill:false 只要墨线, accent} · envelope 航空边 · paper 纸纹 512 平铺。
frame / envelope 的 canvas 带 `.slice`：`border-image: url(c.toDataURL()) ${c.slice} / 28px stretch`（envelope 用 round）。

## 性能
LRU 缓存按字节封顶（桌面 260MB / 手机 110MB），`setQuality({portrait:768,paper:.7,boss:.8,jiama:.75,budget:1e8})` 可调。没预热时一张立绘在主线程同步画，会顿一下：进场景先 `preload` 本场人物与敌人。裸写人物 id 只预热 8 种常用表情，要别的写 `'zhouyi:cry'`、`'zhouyi@postbag:smile'` 见 expand()（variant 写在冒号前）。

## 改画
`press.js` 印刷机（part/ink/cut/blend/hatch/text…，头部注释有说明）；`face.js` 五官与表情表 EXPR；`portraits/*`、`enemies/*`、`jiama.js`、`icons.js`、`ornaments.js`。画面里新增汉字后跑 `python3 tools-art/make_glyphs.py`（Noto Serif CJK Black，OFL）；没收录的字会退回系统宋体。
