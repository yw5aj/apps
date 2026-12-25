// 翻箱倒柜：每一处都是手放的，在一件真看得见的家具里外。只能翻一次（旗标 find_<id>），挂上去的事在 js/game/finds.js。
// map 地图；x z 站近了能翻的点；r 半径；h 名字签高度；name 飘在上头的名字；verb 按钮上的动词
// text 剧本写法（> 旁白，（周逸）：心里话，!if 都能用）；item/n 或 money 是得到的东西，都不写就只是一句话
// ch [最早, 最晚] 章；when(f) f = S.flags，什么时候才有。和剧情对不上的时段宁可不出现
const day = f => (!f.c3_dingfeng || f.c5_done) && !(f.c1_song && !f.c1_done)          // 没风的那几天、大风、雨后、夜里，都不翻
const night0 = f => f.c0_open && !f.c0_ticket                                     // 序章那一夜的办公室

export const FINDS = [
  // ── 南山，十九楼 ──
  { id: 'of_coffee', map: 'office', ch: [0, 0], when: night0, x: -9.9, z: -2.2, r: 1, h: .7, name: '没人取的快递', verb: '翻翻', item: 'meishi', text: `
> 一堆没人取的快递，中间夹着一杯冰美式。小票：周一，14:05 送达。备注：放门口就行，在开会。
（周逸）：我点的。
（周逸）：……哪天的 14:05。` },
  { id: 'of_case', map: 'office', ch: [0, 0], when: night0, x: 1.4, z: -3.6, r: .9, h: .8, name: '登机箱', verb: '打开', item: 'chongdianbao', text: `
> 他自己的登机箱，常年放在工位边上。一件衬衫，一个充电宝。
（周逸）：随时能走。
（周逸）：放了三年。` },
  { id: 'of_cake', map: 'office', ch: [0, 0], when: night0, x: 6.3, z: 3.8, r: 1, h: .9, name: '空工位', verb: '翻翻', item: 'xianhuabing', text: `
> 桌上半盒鲜花饼，云南带的。盒盖上写着：自取。
（周逸）：保质期到今天。
> 他看了一眼表。还有十一分钟。` },
  { id: 'of_balm', map: 'office', ch: [0, 0], when: night0, x: -6.6, z: 3.8, r: 1, h: .9, name: '抽屉', verb: '拉开', item: 'xingjun', text: `
> 抽屉里一盒清凉油，压着张条：借用请放回。底下签了七个"已放回"，七种笔迹。
（周逸）：第八个。` },
  { id: 'of_leave', map: 'office', ch: [0, 0], when: night0, x: 5.7, z: -3.0, r: .95, h: .9, name: '抽屉', verb: '拉开', text: `
> 抽屉里一沓年假单，填得很工整，一张都没交。最早那张是去年三月的。
（周逸）：这人去年五月就走了。
> 他把抽屉推了回去。` },

  // ── 有信慢递 ──
  { id: 'sh_nest', map: 'shop', when: f => f.c1_print && day(f), x: -8.6, z: 1.1, r: 1, h: .8, name: '周二的窝', verb: '掏掏', money: 5, text: `
> 窝里有半片乳扇，一只耳塞，一张五块钱。
> 他把乳扇和耳塞放回去了。` },
  { id: 'sh_key', map: 'shop', when: f => f.c1_print && day(f), x: 3.4, z: 3.05, r: .95, h: .7, name: '花盆', verb: '掀开', text: `
> 花盆底下压着铺子的备用钥匙，锈在石板上了，抠不下来。
（周逸）：那扇门，好像从来没锁过。` },
  { id: 'sh_plum', map: 'shop', when: f => f.c1_print && day(f), x: 4.2, z: .55, r: 1, h: .7, name: '小茶桌', verb: '翻翻', item: 'diaomei', n: 2, text: `
> 桌子底下藏着一只小坛子，泡的雕梅。坛口贴着条：一人一颗。
> 旁边又添了一行，铅笔的：周一可以两颗。` },

  // ── 古城 ──
  { id: 'ot_table', map: 'oldtown', when: day, x: 20.3, z: .7, r: .95, h: .7, name: '小桌', verb: '扶一下', money: 5, text: `
> 桌子有点晃。桌脚底下垫着一张五块钱，折了四折。
> 周逸拿外卖单折了一张一样厚的，换进去。不晃了。` },
  { id: 'ot_chair', map: 'oldtown', when: day, x: -6.2, z: .3, r: .8, h: .8, name: '竹椅', verb: '掏掏', money: 10, text: `
> 椅子缝里夹着一张刮刮乐，没刮。
> 票价十块。周逸拿工牌刮开，中了十块。
（周逸）：挺公平。` },
  { id: 'ot_melon', map: 'oldtown', when: day, x: -26, z: -5.8, r: 1, h: .6, name: '菜筐', verb: '翻翻', item: 'kugua', text: `
> 筐底一只饭盒，凉拌苦瓜。盖上写着：瓜长得太弯，没人买，拌了。要吃自己拿。` },
  { id: 'ot_wheel', map: 'oldtown', when: day, x: 5.1, z: -14.8, r: .95, h: .8, name: '花盆', verb: '看看', item: 'fengche', text: `
> 花盆后头塞着一只纸风车，杆上写着：捡到的人吹一下。
> 他左右看了看，吹了一下。` },

  // ── 才村码头 ──
  { id: 'pi_basket', map: 'pier', ch: [1, 9], when: day, x: 1.3, z: 5.4, r: 1, h: .9, name: '车筐', verb: '翻翻', item: 'baba', text: `
> 车筐里一个喜洲粑粑，纸包得好好的。纸上写着：谁饿谁吃。我减肥。` },
  { id: 'pi_bin', map: 'pier', ch: [1, 9], when: day, x: 13.6, z: 5.4, r: 1, h: 1.1, name: '回收箱', verb: '翻翻', text: `
> 全是奶茶杯。杯子中间有一张登机牌。
（周逸）：不是我的。
（周逸）：……也是九点的。` },
  { id: 'pi_tree', map: 'pier', ch: [1, 9], when: day, x: 21.6, z: 5.2, r: 1, h: .8, name: '大树底下', verb: '翻翻', item: 'bingfen', text: `
> 石头圈里头放着一碗冰粉，盖着盖。条子上写：老板多给了一碗，谁热谁吃。` },

  // ── 喜洲、周城 ──
  { id: 'zc_bike', map: 'zhoucheng', when: f => f.c2_xizhou && day(f), x: -24.7, z: 1.7, r: 1, h: .9, name: '车筐', verb: '翻翻', text: `
> 车筐里一个喜洲粑粑，咬了一口。袋子上写着：说好的咸的。` },
  { id: 'zc_cloth', map: 'zhoucheng', when: f => f.c2_letter && day(f), x: 11, z: -10.4, r: .95, h: .6, name: '布头筐', verb: '翻翻', item: 'diaomei', n: 2, text: `
> 一筐碎布头。最底下有个小布包，包着几颗雕梅。
!if !party:小满 q
小满：她还藏这儿。
#q` },
  { id: 'zc_flower', map: 'zhoucheng', when: f => f.c2_letter && day(f), x: 4.9, z: -1.95, r: 1, h: .8, name: '山茶', verb: '看看', item: 'shancha', text: `
> 盆边落了一圈山茶，整朵整朵的。插着块小牌子：树上的别动，地上的随便。` },

  // ── 苍山 ──
  { id: 'cs_stone', map: 'cangshan', when: f => f.c3_up && !f.c3_boss || f.c3_done && !f.cs_hut, x: -17.5, z: 8, r: 1.1, h: .8, name: '大石头', verb: '看看', item: 'kudingcha', text: `
> 石头背后长着几丛苦丁，给人掐过，又长出来了。
> 周逸掐了一把，嚼了一片。
（周逸）：……嗯。醒了。` },
  { id: 'cs_table', map: 'cangshan', when: f => f.c3_done && !f.cs_hut, x: 4.6, z: -2.4, r: 1, h: .9, name: '小圆桌', verb: '翻翻', item: 'xianhuabing', text: `
> 桌板底下拿胶带粘着一袋鲜花饼。袋上写着：下午茶只有一颗葡萄。三号房留。
> 周逸拿了一个，剩下的照原样粘了回去。` },
  { id: 'cs_ice', map: 'cangshan', when: f => f.c3_done && f.cs_hut, x: 1.3, z: 0, r: 1.1, h: .6, name: '雪地', verb: '看看', item: 'binggun', text: `
> 石头边上的雪里插着一根冰棍，包装纸上印着苍山。
（周逸）：连冰箱都省了。` },

  // ── 双廊 ──
  { id: 'sl_pepper', map: 'shuanglang', x: 15.9, z: -1.3, r: 1, h: .8, name: '花盆', verb: '看看', item: 'huajiao', text: `
> 盆里种的是花椒。牌子上写：摘一把可以，别连盆端。上回那个盆还没还。` },
  { id: 'sl_scooter', map: 'shuanglang', x: 12.2, z: 2.5, r: 1.1, h: 1, name: '小黄车', verb: '翻翻', item: 'yingguang', text: `
> 车筐里一盏月亮灯，还亮着。
> 隔壁有人喊，拿走拿走，晃了我三天了。` },

  // ── 静音楼（拆了牌子以后就没有了） ──
  { id: 'ho_tile', map: 'hotel', when: f => f.c4_lobby && !f.c4_done, x: -32, z: 6.9, r: 1, h: .8, name: '长椅', verb: '翻翻', item: 'majiang', text: `
> 坐垫底下有一张红中。
（周逸）：这楼里不许出声。
（周逸）：……他们胡了怎么办。` },
  { id: 'ho_box', map: 'hotel', when: f => f.c4_lobby && !f.c4_done, x: 7.6, z: 7.7, r: 1, h: .8, name: '长椅', verb: '看看', item: 'erkuai', text: `
> 长椅底下有个饭盒，两个烤饵块。盖上贴着条：夜班公用，拿的时候说一声。
> 墙上又写着，请勿出声。
> 他拿了一个，冲饭盒点了点头。` },

  // ── 纸境 ──
  { id: 'mw_seat', map: 'maze_wind', when: f => f.c1_maze_ayun, x: 46.7, z: 16.7, r: .95, h: .7, name: '草墩', verb: '翻翻', money: 6, text: `
> 草墩底下压着六块钱，和一张条：占座，马上回来。
> 条子已经黄了。` },
  { id: 'md_returns', map: 'maze_dye', x: -6.9, z: 39.6, r: 1, h: .8, name: '布筐', verb: '翻翻', money: 5, text: `
> 一筐退货。第一张单子写着：太蓝了。第二张：不够蓝。
> 筐底还有五块钱，运费。` },
  { id: 'mf_cup', map: 'maze_fog', x: -2.6, z: -25.1, r: 1, h: 1, name: '牌子', verb: '看看', item: 'tiancha', text: `
> 牌子背面挂着一只保温杯，贴着条：歇够了再喝。
（周逸）：怎么算够。
> 底下还有一行小字，渴了就算。` },
  // ── 明信片十二张：别人写好了没寄的。card 对着 ui/postcards.js 的画、side.js 的 card_xx；最后那张空白的，前十一张捡齐才有 ──
  { id: 'pc_01', card: '01', map: 'pier', ch: [1, 9], when: day, x: -6.4, z: 6.3, r: 1, h: .3, name: '明信片', verb: '捡起来', text: `
> 一张明信片，面朝下，被一颗小石头压着。压得很认真，人忘了。
!if pcs seen
（周逸）：写好了，没寄。
（周逸）：顺手的事。
#seen` },
  { id: 'pc_02', card: '02', map: 'oldtown', when: day, x: 30.6, z: 1.9, r: 1, h: .3, name: '明信片', verb: '捡起来', text: `
> 一张明信片，贴着城墙根。奶茶店的收银条跟它粘在一起。
!if pcs seen
（周逸）：写好了，没寄。
（周逸）：顺手的事。
#seen` },
  { id: 'pc_03', card: '03', map: 'oldtown', when: day, x: 9.6, z: 2.2, r: 1, h: .3, name: '明信片', verb: '捡起来', text: `
> 一张明信片，踩了半个鞋印。
!if pcs seen
（周逸）：写好了，没寄。
（周逸）：顺手的事。
#seen` },
  { id: 'pc_04', card: '04', map: 'zhoucheng', when: f => f.c2_xizhou && day(f), x: -24.2, z: 3.6, r: 1, h: .3, name: '明信片', verb: '捡起来', text: `
> 一张明信片，右下角油得透明。
!if pcs seen
（周逸）：写好了，没寄。
（周逸）：顺手的事。
#seen` },
  { id: 'pc_05', card: '05', map: 'zhoucheng', when: f => f.c2_letter && day(f), x: 15.4, z: -3.2, r: 1, h: .3, name: '明信片', verb: '捡起来', text: `
> 一张明信片，夹在两块布中间掉下来的。边上染了一点蓝。
!if pcs seen
（周逸）：写好了，没寄。
（周逸）：顺手的事。
#seen` },
  { id: 'pc_06', card: '06', map: 'erhai_road', when: f => f.c2_ride && day(f), x: 7.2, z: -6.2, r: 1, h: .3, name: '明信片', verb: '捡起来', text: `
> 一张明信片，折过，揣在裤兜里坐过的那种折。
!if pcs seen
（周逸）：写好了，没寄。
（周逸）：顺手的事。
#seen` },
  { id: 'pc_07', card: '07', map: 'cangshan', when: f => f.c3_up && !f.c3_boss || f.c3_done && !f.cs_hut, x: -14.6, z: 7.4, r: 1, h: .3, name: '明信片', verb: '捡起来', text: `
> 一张明信片，潮了，晾一晾还能写。
!if pcs seen
（周逸）：写好了，没寄。
（周逸）：顺手的事。
#seen` },
  { id: 'pc_08', card: '08', map: 'shuanglang', x: 0.6, z: -2.9, r: 1, h: .3, name: '明信片', verb: '捡起来', text: `
> 一张明信片。一角被啄过。
!if pcs seen
（周逸）：写好了，没寄。
（周逸）：顺手的事。
#seen` },
  { id: 'pc_09', card: '09', map: 'shuanglang', x: -9.6, z: 3.6, r: 1, h: .3, name: '明信片', verb: '捡起来', text: `
> 一张明信片，字很少。
!if pcs seen
（周逸）：写好了，没寄。
（周逸）：顺手的事。
#seen` },
  { id: 'pc_10', card: '10', map: 'oldtown', when: day, x: -2.4, z: -17.4, r: 1, h: .3, name: '明信片', verb: '捡起来', text: `
> 一张明信片，上头落了两片花。
!if pcs seen
（周逸）：写好了，没寄。
（周逸）：顺手的事。
#seen` },
  { id: 'pc_11', card: '11', map: 'shop', when: f => f.c1_print && day(f), x: -6.2, z: 3.4, r: 1, h: .3, name: '明信片', verb: '捡起来', text: `
> 一张明信片，周二坐在上头。请了三次才起来。
!if pcs seen
（周逸）：写好了，没寄。
（周逸）：顺手的事。
#seen` },
  { id: 'pc_12', card: '12', map: 'shop', when: f => (f.pcs || 0) >= 11 && day(f), x: -3.6, z: -0.6, r: 1, h: .3, name: '明信片', verb: '捡起来', text: `
> 柜台底下还有一张。一面空的，什么都没印。
> 翻过来，也没有字。邮戳是盖了的。
（周逸）：……
（周逸）：这也有人寄。` },
]
