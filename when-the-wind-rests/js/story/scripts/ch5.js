// 终章 签收 + 尾声
export default String.raw`
@scene ch5_pier
!set ch 5
!tod moon 0
!wind 1 0 2.6 0
!music gale
!amb gale
!fade in 1.5
!title 第五章 签收|才村码头 夜
!cam focus @crowd 11.5 2.5
> 码头上全是人。阿坤抱着音箱，大鹏抱着柱子，素芬拿一匹布把三个小孩和一条狗捆在了一起。
!cam focus dapeng 8.5 0.8
大鹏(大笑)：哥！我炉子飞了！
周逸：什么？！
大鹏：炉子！飞！了！
!turn luyiming 0.35
!cam focus luyiming 9 1.2
陆一鸣：（他抱着一只布偶猫，头发全竖着）我带客人下来看看！他们说想看点没有评分的！
!wait 1
!turn luyiming n
> 湖中间，一朵云压得很低，白得发亮。云底下，水在往两边退。
!cam focus @sea_gate 20 3
!call sea_opens
!wait 4
> 退到最后，中间露出一条路。湿的，黑的，一直往下走，走到看不见的地方去。
!wait 2
> 没有人说话。连狗也没叫。
!wait 1.5
!sfx nav_ding
> 周逸口袋里的手机忽然响了。
> 导航："继续前行三百米，到达目的地。"
!wait 2.5
周逸：……
小满：你那个软件。
周逸：定位没漂。
!wait 1.5
!show anai @pier_in
!call anai_in
!move anai @pier_mid walk
!turn xiaoman anai
!turn zhouyi anai
> 人让开了一条道。阿奶走过来。
> 她穿着一件很旧的邮差绿制服，扣子扣到最上面一颗，左边挎着那只小木匣，右边胳膊底下夹着一个小马扎。
> 胸口的铝牌磨得发亮，还认得出三个字：董秀英。
小满：阿奶？！你回去！这么大的风！
阿奶：这封我自己送。
小满：你七十六了！
阿奶：我走了四十年山路。这条是平的。
!wait 1.5
!call tie_shoe
> 小满把嘴闭上了。她蹲下去，把阿奶的鞋带重新系了一遍，打了个死结。
!wait 1.5
!call headset
> 周逸从包里翻出那副降噪耳机，擦了擦，递过去。
周逸：阿奶，风大，戴这个。
!call headset_on
> 阿奶戴上了，眨了眨眼。
阿奶(惊讶)：哟。
阿奶：麻将桌上用得着。
!call headset_off
!wait 1
!save
!set c5_pier 1
!quest q5_walk 开始 沿着海底的路，往里走 @seabed#deep

@scene ch5_luo_edge
!cam focus @edge_c 9.5 1.6 nowait
!move zhouyi @edge_zy walk nowait
!move xiaoman @edge_xm walk nowait direct
!move anai @edge_anai walk nowait
> 路口的泥地上坐着一个人。新中式褂子，裤脚卷着，鞋整整齐齐地放在旁边。
!turn zhouyi luozong
!turn xiaoman luozong
罗总：我就到这儿了。
罗总：再往前，他不愿意见我。
!wait 1.5
周逸：您怎么知道？
罗总：……没问过。
!wait 1.5
!turn anai luozong
阿奶：（她耳朵上还戴着耳机，声音很大）他说哪样？
小满：他说不去！
阿奶：不去就帮我看着点！潮回来了喊一声！
!wait 1
> 罗总把腰坐直了。
罗总：……哎。
!cam release 1.2
!set c5_luo_edge 1

@scene ch5_walk1
!tod seabed 2
!music seabed
!amb under
!wind 0.5 0 0.5 2
!fade in 1.5
> 两边是水，水是站着的。月光从上面照进来，照得墙里头是绿的。
!call big_fish
> 一条很大的鱼在墙里慢慢地游，跟着他们走了一段，看清楚了是谁，又游开了。
!wait 3
!call touch_wall
小满：（她伸手，手指头进了墙里，拿出来，是湿的）我天。
!wait 1.5
!call hats_show
> 地上有东西。一顶草帽，一顶凉帽，一顶毡帽，一顶旅行社的小红帽，一顶不知道哪朝哪代的帽子。
> 几百顶，排着队，一直排到前头去。
周逸：……一千二百年的帽子。
小满：我小时候丢过一顶。黄的，有只鸭子。
!wait 1
> 她一边走一边低着头找。
!wait 2
!call duck_hat
小满：周逸！鸭子！
!set c5_walk1 1

@scene ch5_walk_phones
!call phones_look 0
> 再往下走，泥里插着一样亮晶晶的东西。一部手机，屏幕居然还亮着，全是水草。
> 又一部。又一部。
小满：全是拍照掉下来的。
> 周逸蹲下来看。屏幕上一条没发出去的：你看，我到洱海了，这里真
!wait 1.5
小满：真什么？
周逸：没打完，就掉下来了。
!wait 1.5
!call phones_look 1
> 旁边一部老式的，按键的，屏幕上是一条短信：到了没？
!wait 1.5
!sfx phone_buzz
!call phones_wave
> 屏幕一部接一部地亮起来，亮了一地。到了没。到哪了。还有多久。快点。
小满：不是没信号吗？
周逸：……攒的。
!battle hai_1
!call phones_dim
> 屏幕一部一部地暗下去。最后只剩那部老式的，还亮着：到了没？
!call phones_reply
> 周逸蹲下来，按了两个键，回了一条：到了。
!wait 1
!call phones_leave
> 信号格是空的。小马扎、木匣子、三个人的影子，在水墙上慢慢地往前走。
!set c5_walk_phones 1

@scene ch5_walk2
> 走到半路，阿奶停下来，把小马扎打开，坐下歇脚。
!call anai_rest
> 周逸和小满站在旁边等。
!wait 2
周逸：阿奶。要是她还是不签呢？
阿奶：那就明年再来。
周逸：您送了四十年了。您不急啊？
!wait 1.5
阿奶：急啊。
!wait 1
阿奶：我急得很。
!wait 2
周逸：……那怎么办？
> 阿奶拍了拍屁股底下的小马扎。
阿奶：带个这个。
!wait 2
> 坐够了，她站起来，把马扎夹回胳膊底下。
!call anai_up
阿奶：走。
!set c5_walk2 1

@scene ch5_stone
!cam focus @stone 10.5 3
> 路走到底，有一小块平地。
> 石骡子卧在那里。比想的要小。身上长着苔，两只耳朵，一只朝前，一只朝上。
!wait 2.5
!call stone_gather
> 小满把手放上去。
小满：温的。
!wait 2
!call look_up
> 他们抬起头。很高很高的地方，一个圆的口子，口子上全是云。云在抖。
> 上面有声音下来，很细，一直在说同一句话。
!wait 1.5
阿云(闭眼)：快了，快了。
阿云(闭眼)：再使点劲。
!wait 2
周逸：阿云！你看下面！
小满：你吹开了！吹开了！你低头！
!wait 2
阿云(闭眼)：再使点劲。再使点劲就看见了。
!wait 2
!call look_down
> 阿奶摘下耳机。
阿奶：她听不见。
周逸：她眼睛闭着的。
!wait 2
周逸：……使劲的时候，都闭着眼睛。
!wait 2
!sfx paper_huge
!call boss_descend
> 云里垂下来一个人，纸的，有山那么高，两只手撑着两边的水。她的指头全都裂了。
小满：上去帮她！
周逸：帮什么？
小满：帮她使劲啊！
!wait 1
> 阿奶找了块干净的地方，把小马扎打开，坐下了。
阿奶：你们打。我歇会儿。
!cam release 1
!set c5_stone 1
!battle boss_jin
!goto ch5_sit

@scene ch5_sit
!tod seabed 0
!music none
!wind 0 0 0 2
!hush on
!fade out 0.6
!call sit_place
!fade in 1.2
!wait 1.5
> 三个人都坐着。周逸，小满，阿奶。谁也没有看上面。
!wait 3
> 很久。
!call fish_look
!wait 1.5
> 有脚步声，很轻。
!show ayun @stone_side
!call ayun_lands
!wait 2
> 阿云站在他们旁边，两只手还举着。她看看左边的水，又看看右边的水。
阿云：我就下来看看。看完就上去的。
周逸：嗯。
!wait 2
阿云：你们不使劲么？
小满：歇会儿。
!wait 2
阿云：海要合上的。
周逸：合上再说。
!wait 2.5
!call ayun_eyes_stool
> 她站着。她看了一眼阿奶的小马扎。
!wait 2
!call stool_over
> 阿奶站起来，把小马扎往她那边挪了挪，拍了两下。
!wait 3
阿云：……坐下就不想起来了。
阿奶：坐嘛。
!wait 3.5
!call ayun_sits
!sfx sit_soft
> 阿云坐下了。
!wait 2.5
!call hands_down
> 她低头看自己的膝盖，看了半天，把手放上去。左手，右手。
!wait 2
!wait 1.2
阿云：手放这里就好了么？
周逸：放哪儿都行。
!wait 3
!call water_still
> 水没有合上。
!wait 2
阿奶：董秀英，有信慢递。你的信。
!call letter_give
> 她把木匣打开，两只手捧着，递过去。
阿奶：收件要本人签收。
!wait 1.5
> 阿云看了看信，又抬头看看阿奶。
阿云：我……现在有空的。
!wait 1.5
阿奶：嗯。在场。
!wait 1.5
!set c5_sit 1
!goto ch5_letter

@scene ch5_letter
!music letter_theme
!letter shiluozi
!call letter_hold
!wait 3.5
> 阿云没有动。
!wait 3
阿云：是他写的。
!wait 1
阿云(微笑)："怪沉的。"
!wait 2
阿云：他就是这样讲话的。
!wait 3
> 她又看了一遍。她的手指停在最后一行上。
阿云(惊讶)：每一场？
!wait 2.5
!call ear_drip
> 石骡子卧在那里。一滴水从它耳朵尖上掉下来。
!wait 2
阿云(脸红)：正月里那场呢？那场我哭得很难看。
!wait 1.5
!call ear_drip 2
> 又一滴。
!wait 1.5
!call look_at sit 1.8
阿云：……有一年秋天，我就打了个瞌睡，漏了半个时辰，就一点点，毛毛的。
!wait 2
!call ear_drip 3
> 又一滴。
!wait 2.5
阿云(难过)：我当是漏掉了。
!wait 3
阿云(难过)：我每回都赶紧收回去。
!wait 3.5
!call ayun_cry
> 她笑了，又哭了，拿袖子擦，袖子也是水。
!wait 3
!call ayun_scold
阿云(生气)：（她转过去，对着石头，很生气）你怎么不早讲！
!wait 2
!call anai_told
阿奶：讲了。
阿奶：你忙。
!wait 4
!call xiaoman_bury
> 小满把脸埋进膝盖里。
!wait 2
!call zhouyi_pen
> 周逸从包里拿出回执和笔。笔递过去，手有点抖。
周逸：写……就写两个字。
!wait 1
!receipt shiluozi
!sfx stamp
!add delivered 1
!wait 3
!set c5_letter 1
!goto ch5_rain

@scene ch5_rain
> 阿云把信折好，放进怀里，按了按。
!call ayun_to_stone
> 她把小马扎搬到石骡子旁边，背靠着它坐下，把腿伸直了。
!wait 2.5
阿云：周逸。
!if call_yi y
> 她头一回叫对了。
#y
周逸：嗯。
阿云：今天，海底看得清么？
!wait 2.5
!call look_at wide 3
> 他看了看。沙子，水草，几百顶帽子，一头卧着的石骡子，两只耳朵。
!call look_at all 2
周逸：看得清。
阿云(微笑)：嗯。
!wait 2.5
!call look_at two 2
阿云：小满。
小满：（她鼻子堵着）干吗？
!call look_at her 1.6
阿云(微笑)：你好，我叫阿云。
!wait 2.5
!call look_at two 1.6
小满(哭)：……我叫杨小满！我记得！我这回真的记得！
!wait 2.5
!call look_at all 2.2
阿云：烦你们同大鹏讲，乳扇，四十一串，记在我账上。
周逸：你有账吗？
阿云：没有。
!wait 1.5
阿云：还有，下雨的时候，衣服莫收得那样快。
!wait 2.5
!music none 5
!call look_at face 3
> 她把伞从肩上拿下来，看了看，摸了摸伞骨。
周逸：……不打就下了。
阿云：嗯。
!wait 1
阿云：下罢。
!wait 2.5
!call umbrella_close
> 她把伞收了。
!wait 3
!call first_drop
> 第一滴落在周逸的手背上。
!weather rain 0.12 5
!amb under drizzle
!call palms
!wait 3
!call ayun_elbow
> 阿云往后靠了靠，靠不舒服，拿胳膊肘顶了一下石头。
阿云：你往里头挪一挪。
!call stone_nudge
!wait 1.5
!call ayun_rain
!music reunion
!weather rain 0.5 14
!wait 12
!call rain_wide
> 雨落下来，一根一根的，都是直的。
!wait 4
!call rain_close
> 小马扎空了，上面放着一把伞。
!wait 5
!sfx water_far
!hush off
罗总的声音：（很远，喊得破了音）喂——！潮——回——来——了——！
!wait 1
!call rain_wide
小满(惊讶)：啊。
周逸(惊讶)：啊。
!wait 0.6
阿奶：看哪样！跑啊，憨包！
!sfx run
!call sea_closes
> 段三爷的船从水墙上头冲下来，船头站着一只鸬鹚，红布条飞得笔直。
!if cormorant_ok co
段三爷：上来！主任说下不为例！
!goto up
#co
段三爷：上来！主任批准了！它又点头了！
#up
!fade out 2
!set c5_rain 1
!save
!map pier rain

@scene ch5_shore
!tod dawn 0
!wind 0 0 0.05 0
!weather rain 0.6 0
!music reunion_soft
!amb rain
!sat 1.15 0
!fade in 3
> 天快亮了。雨很细，很密，落在湖上，一点声音都没有。
> 风停了。
!wait 2.2
> 码头上的人都站着，都没有躲。对面村子里，有人家晾着的床单，也没有人出来收。
!wait 1.9
!call shore_one sufen
> 素芬扯了一块白布，跟柜子里那些一样大，两只手举着，举在雨里。
素芬：今天的。
!wait 1.9
> 大鹏站在他炉子原来的地方，忽然一拍大腿。
!call shore_one dapeng
大鹏(惊讶)：我想起来了！！
大鹏(大笑)：是她！那个白衣服的！打伞的！四十一串！！
!wait 1
大鹏：阿云！
!wait 1.5
!call shore_two
> 周逸转过头，看小满。小满也正在看他。
周逸：她左边眉毛里，有颗痣。
小满：对。小小的。
!wait 1.5
小满：眼睛有点往下弯。笑的时候先看你一眼。
周逸：说话之前会停一下。
!wait 1.5
> 两个人都不说话了。
!wait 1.5
!call shore_palm
> 小满低头看自己的左手。手心里的字早被雨冲干净了。
!wait 2.2
!call shore_end
!stamp stamp_yun
!set c5_shore 1
!quest q5_luo 开始 罗总一个人坐在滩上。去看看他 @pier#luozong

@scene ch5_luo
!call luo_by
> 滩上，罗总坐在那儿，鞋还在旁边。一把很好的伞放在他膝盖上，没有打开。
!wait 1.5
罗总：她笑了没有？
周逸：笑了。
!wait 1.9
!call luo_turn
罗总(惊讶)：笑起来，什么样？
!wait 1.1
周逸：先看你一眼。
!wait 2.2
> 罗总点了点头。雨从他头发上流下来，他也没有擦。
罗总(疲惫)：……她坐下了没有？
周逸：坐下了。自己坐的。
!wait 1.9
罗总(难过)：……椅子我备错了。
周逸：什么？
罗总：矮的。她要的是个矮的。
!wait 2.2
? 
* 把伞给他撑开 -> open
* 陪他坐一会儿 -> sit
#open
> 周逸去拿那把伞。罗总按住了他的手。
罗总：不用。
!goto r
#sit
> 他们坐了一会儿。
周逸：您不打伞？
罗总：不打。
#r
!wait 1.1
罗总：一千二百年。我是头一回淋她的雨。
!wait 1.5
!call luo_drink
> 他伸出手，接了一点，看了看，喝了。
!wait 1.1
罗总：没有味道。
!wait 1.5
!call luo_alone
罗总：您先回去吧。我慢慢来。
!fade out 2.5
!set c5_luo 1
!quest q5_luo 完成
!map shop after_rain

@scene ch5_tea
!set ch 6
!tod dawn 0
!wind 0.3 0 0.2 0
!weather none 0 0
!music shop
!amb morning
!fade in 2
!title 终章 三道茶|慢递铺 清早
!call ep_shot door
> 早上。慢递铺门口，周二横在门槛上。
> 周逸蹲下来，挠了挠它的下巴，等着。
!anim zhouyi sitGround loop
!wait 1.9
> 周二翻了个身，把门让开了。他又挠了两下，才进去。
!anim zhouyi idle
!call cat_yield
!cam release 1
!move zhouyi @counter_l walk
!call ep_shot counter
周逸：阿奶，早。
周逸：门口的冬樱花让雨打掉一半，地上粉的。隔壁豆浆今天糊了，他在骂他儿子。
!wait 1.1
!call ep_env counter
> 阿奶看着他。她拉开抽屉，拿出那封信，搁在柜台上。
!wait 1.1
周逸：……不考了？
阿奶：考完了。
!wait 1
阿奶：先喝茶。
!fade out 0.8
!show zhouyi @table
!show xiaoman @table2
!show anai @table3
!anim zhouyi sit loop
!anim xiaoman sit loop
!anim anai sit loop
!call ep_env off
!call ep_tea
!call ep_shot cut
!call ep_shot tea 6
!fade in 0.8
> 蜂蜜，姜片，几粒花椒，一点桂皮。茶冲下去，满院子都是那个味道。
!call ep_shot all
小满：三道茶。这个没什么好说的，你自己喝。
!call ep_shot zy
!anim zhouyi drink
!wait 2.2
周逸：甜。麻。
!wait 1.1
周逸：……等一下，苦的在后面。头一天那个。还有核桃。都在里头。
!call ep_shot all
> 小满和阿奶都没有接话。各喝各的。
!wait 1.9
!call ep_shot zy 3
周逸：她还没喝过这个。
!wait 1.1
周逸：底下不知道有没有吃的。
!wait 1.5
!call ep_shot anai
!call ep_pour
!sfx pour
> 阿奶看了他一眼，伸手，给他添满了。
阿奶：四样，齐了。
!wait 1.5
!call ep_env table
!call ep_shot letter
!call ep_env held
> 周逸把信拿起来。十个戳，一个叠一个。
周逸：这十回，都是怎么退的？
!call ep_shot anai
阿奶：写信问，没人回。打电话，说你在忙。
!call ep_shot letter
> 她用手指点着最上头那个戳。
阿奶：今年三月这个，我自己去的。
!wait 1.1
!call ep_shot all
周逸：……穿着棉袄。
阿奶：大理冷嘛，哪晓得你们那里三月就穿短袖。
阿奶：你们门口写着，来了就是深圳人。我来了，他们叫我登记。
!call ep_shot xm
!call ep_face xiaoman laugh
小满(大笑)：阿奶！
!call ep_face xiaoman normal
!wait 1
!call ep_mem
!hush on
阿奶：前台那个小姑娘说你在开会。我问几时开得完，她就笑。
!call ep_pass
阿奶：我坐了一下午。你下来拿了三回咖啡，从我跟前过。
!wait 1.5
周逸：您怎么不叫我？
!call ep_called
阿奶：叫了。
!wait 1.5
阿奶：我说，周逸，有你的信。
!call ep_shoudao
阿奶：你说，收到。
!call ep_past
!wait 1
阿奶：头都没抬。
!wait 1.5
!call ep_back
!wait 1
> 周逸把信放在桌上，两只手压着。
!wait 1.9
!hush off
!call ep_shot all
小满：拆吧。
!set c5_tea 1
!goto ch5_zhouyi

@scene ch5_zhouyi
!music none
!call ep_env table
!call ep_shot zy 3
!wait 1
!letter zhouyi
!wait 4
!hush on
> 院子里有鸟叫。一只，后来是两只。
!wait 3
!call ep_env held
!call ep_shot stain 1.6
> 周逸翻到信封正面。右下角那块油渍，圆的，透亮。
!wait 2
!call ep_shot zy 2.2
周逸：吃了两个。
小满：什么？
周逸：粑粑。他一边吃一边写的。
!wait 3
小满：甜的咸的？
!wait 1.5
周逸：没写。
!wait 3
> 他笑了一下，又低头看那几行字。看着看着，把信举高了，挡住了脸。
!call ep_sheet 1
!call ep_tremble
!wait 1.5
> 阿奶起身，端着茶壶进屋去了。小满跟着站起来，走到一半，又回来，把周二抱过来，放在他膝盖上，走了。
!call ep_sheet 0
!call ep_leave
!hide anai
!hide xiaoman
!call ep_shot alone
!wait 4
> 茶凉了。
周逸：阿奶。
!wait 1
周逸：有笔吗？
!wait 1.5
!receipt zhouyi
!wait 3
!sfx stamp
!add delivered 1
!music main_soft
!wait 2
!hush off
!call ep_wash
> 他把笔帽盖好，站起来，把三只茶碗洗了。
!call ep_xm
周逸：我出去一趟。
小满：去哪儿？
周逸：坐一会儿。
!stamp stamp_anai
!call ep_clear
!fade out 1.2
!leave xiaoman
!set c5_zhouyi 1
!quest q5_sit 开始 去才村码头，坐一会儿 @pier#gate_out
!save

@scene ch5_sitting
!weather none 0 0
!tod noon 0
!wind 0.3 0 0.2 0
!amb lake
!move zhouyi -3 -17.6 tp
!turn zhouyi n
!wait 0.3
!fade in 1.2
!quest q5_sit 完成
!move zhouyi @bench walk
!anim zhouyi sit loop
!wait 1
!call sit_afternoon
!wait 1.8
> 他想起今天下午有个会。想了一下，忘了是什么会。
!wait 2
> 太阳从左边走到右边。
!wait 4
> 吃了两个粑粑。一个甜的，一个咸的。
!tod golden 6
!wait 1.8
!anim zhouyi phone
!ticket 退票　已提交（退款 37 元）
!goto ch5_week

@scene ch5_week
!music theme_walk 2
!call week_montage
> 礼拜五。帮卖菜的嬢嬢搬菜。钱盒子还是放在左边。
!wait 1.5
> 礼拜六。段三爷说，石骡子挪地方了，往里头挪了一尺多。
> "主任可以作证。"
!wait 2.5
> 礼拜天。上午学扎染，袖子全蓝了。下午陆一鸣在院子里睡着了，没有记录。
!wait 1.5
> 礼拜一。
!wait 1.5
> 礼拜一过得挺好的。
!wait 2.5
!if guest_sneeze sn
!goto t2
#sn
> 静音楼收到一条新评价，五颗星，就一个字：响。
!wait 1.5
#t2
> 礼拜二，睡过了头。
!wait 1.5
> 礼拜三，下了一场小雨。古城里没有人收衣服。
!sfx fry
!amb feast
!sfx crowd_laugh
!wait 1
!cut
!set c5_week 1
!goto ch5_feast

@scene ch5_feast
!music feast
!map shop feast
!tod night 0
!amb feast
!call fe_place
!fade in 0.5
> 走的前一天晚上。慢递铺的小院摆了两张桌子拼起来，还是不够坐。
!call fe_shot sufen
!wait 1.2
!call fe_shot boss 3
> 素芬端菜，阿奶骂人，段三爷剥蒜，主任站在椅背上，面前单独一只碗。
!call fe_shot dapeng
大鹏：让一让让一让！乳扇！新炉子烤的！
小满：陆老师，你别躺着了，搬凳子！
!call fe_shot lu
!call fe_lu
陆一鸣：来了来了。
> 他真的来了，跑着的，鞋都没穿好。
!wait 1
!call fe_shot akun
阿坤：我唱一个？
!call fe_shot anai
阿奶：吃完再唱，你一唱他们就不夹菜了。
!wait 1
!call fe_shot dish cut
!wait 0.5
!call fe_shot dish2
> 酸辣鱼，生皮，凉鸡，炒饵块。
!wait 3
!call fe_shot dish3
> 一大盆见手青，炒了二十五分钟。
!call fe_shot zy
周逸：这个，里头放了薄荷。这个是腌过的木瓜，不是醋。这个……这个是什么？
!call fe_shot sufen
素芬：树花。长在树上的，软的。
!call fe_shot zy
!anim zhouyi eat
> 他夹了三次。
!wait 1.1
!if market_opt mk
!goto lz
#mk
!call fe_shot nm
> 卖菜的嬢嬢也来了，坐在阿奶旁边，一晚上没停过嘴，香菜剩了一大把，谁也不许动，说是留给"那个挪摊子的"。
#lz
!show luozong @feast_door
!call fe_door
!call fe_shot door
> 门口有人敲了敲门框。罗总站在外头，提着一箱东西，鞋底擦得很干净。
罗总：我路过。
!wait 1.5
!call fe_xm
!call fe_shot box
> 小满放下筷子，走过去，低头看了看那个箱子。
小满：什么？
罗总：小板凳。矮的。
!wait 1.5
!call fe_back
!wait 0.5
!call fe_shot anai 1.8
> 小满回头看阿奶。阿奶夹了一块鱼，挑刺，头也没抬。
阿奶：人够高的，挡着灯了。进来坐。
!wait 1.5
!call fe_shot wide 2
!call fe_luo
!call fe_shot luo
> 罗总坐下了，坐在最边上，膝盖顶着下巴。段三爷看看他，看看主任。
段三爷：主任说，你把蒜剥了。
罗总：……哎。
!wait 1.5
!call fe_shot wide
> 吃到一半，下起了毛毛雨。谁也没有搬桌子。
!weather rain 0.15 3
!wait 1.1
!call fe_shot bowl
!call fe_bowl
> 桌子当中空着一个位子，放着碗筷，一直没有人问是给谁的。雨落进那只碗里，叮，叮，叮。
!wait 1.9
!call fe_shot bowl 1.6
!call fe_put
大鹏：（他往那只碗里放了一串乳扇）四十二。
!wait 1.9
!call fe_pair
!call fe_shot pair
小满：周一。
周逸：嗯。
小满：明天礼拜四。
周逸：嗯。
小满：你叫周逸。
!wait 1.1
周逸：我知道。
小满：我就是跟你说一声。
!wait 1.5
!call fe_shot akun
阿坤：吃完了没有？我唱了啊！
!sfx guitar_start
!call fe_shot wide 5
> 这一回，没有人点歌。
!wait 1.6
!cut
!weather none 0 0
!music oldtown_soft 2.5
!amb morning
!set c5_feast 1
!save
!map oldtown leave

@scene ch5_leave
!tod dawn 0
!wind 0.6 0 0.4 0
!music oldtown_soft
!show dapeng @nanmen1
!show akun @nanmen2
!show anai @nanmen3
!show xiaoman @trike
!call lv_place
!fade in 0.5
> 南门。风火轮停在路边，"轮"字的漆补上了，补得有点歪。
!call lv_shot all 1.6
!wait 1.2
!call lv_shot dp
!call lv_give dapeng
大鹏：哥，这个你带着，真空的，乳扇。
周逸：多少钱？
大鹏：有人付过了。
!wait 1
大鹏：昨天下雨，我收摊，碗里接了半碗水，底下沉着这么大一个贝壳。里头有颗珠子。
大鹏：我也不晓得值几串。就当清了。
!wait 1.5
!call lv_shot akun
!if song_name>=3 s3
!if song_name>=2 s2
阿坤：《等风停》。你回去听，记得把耳机摘了，外放。
!goto a
#s2
阿坤：《米线坨了》。昨天有人点了。三十一首，我没收他钱。
!goto a
#s3
阿坤：《瓷砖七折》。阿木说下个月过来，把那一下空拍，当面还我。
#a
!wait 1
!call lv_shot anai
!call lv_bag
> 周逸把那只邮差绿的挎包摘下来，擦了擦，还给阿奶。
阿奶：背着。
周逸：我那边不送信。
阿奶：哪个晓得呢。
!call lv_stool
> 她又从胳膊底下抽出一个小马扎，新的，塞进他怀里。
阿奶：这个也带着。
!wait 1.5
周逸：阿奶。
阿奶：莫讲。走。
!call lv_go
> 她转身就走，走得很快，一次都没有回头。走到巷口，拿袖子擦了一下脸。
!call lv_gone
!hide anai
!music ride_soft 2.5
!cut
!goto ch5_ride

@scene ch5_ride
!map erhai_road leave
!tod dawn 0
!wind 0.6 0 0.4 0
!music ride_soft
!fade in 0.5
!call leave_roll
> 风火轮沿着洱海走。车没有烫，小满还是停了一下。
!wait 1.5
> 水鸟排成一条线。
!if xm_wait duck
!goto sm
#duck
!call leave_ducks
> 路边田埂上，七只鸭子也排成一条线。最后那只外八，落在后头，不着急。
小满：八只了。
周逸：哪儿有八只？
> 外八的那只后面，还跟着一只很小的。
!wait 1.1
#sm
!wait 1
!call leave_close 1
小满：你那个评审，要是吵不赢，你打电话给我。我跟他们吵。
周逸：你很贵吗？
小满：贵得很。
!wait 1.5
!sfx paper
> 她从口袋里摸出手机，翻出那张合影。
小满：你说奇怪不奇怪。昨天我又看了一眼。
!call photo fixed
> 左边周逸，眼睛半闭。右边小满，笑得只剩牙。
> 中间，一把油纸伞，伞底下的人很认真地看着镜头，嘴张着，正说到"茄"字。
!wait 2.6
周逸：没糊。
小满：没糊。
!wait 2.2
!call photo_off
!call leave_close 2
周逸：第三页最后一行，是什么？
小满：你还记着呢。
!wait 1.5
> 她把车重新发动了，看着前头，声音混在电机里。
小满："万一你是个好人怎么办。"
!wait 2.6
!call leave_wide
小满：烦死了。坐稳！
!call leave_go
!amb city
!music shenzhen 2.5
!cut
!set c5_leave 1
!goto ch5_shenzhen

@scene ch5_shenzhen
!map office day
!tod noon 0
!music shenzhen
!amb city
!call crossroad_open
!fade in 0.5
!ticket 礼拜四 11:20　大理 → 深圳（没有订返程）
!where 深圳　科苑路口　礼拜五 上午
> 深南大道，科苑路口。周逸从地铁口多走了八百米，站在路边。
> 红灯。七十八。
> 等灯的骑手，黄的蓝的绿的，停了一排。有人在啃包子。
!wait 1.5
!sfx voice_play
!call crossroad_voice
> 他点开一条语音。妈妈的，七十六秒。
妈妈：吃饭了吗？我也没什么事啊，我就是跟你讲，楼下那个谁，她家的狗生了，四只，三只黑的一只花的，我说你要不要，她说……
!wait 2
> 他从头听到了尾。
!call crossroad_wide
!wait 0.6
> 三，二，一。绿灯。
!sfx green
!call crossroad_green
> 哗的一下，都走了。
!wait 1.5
> 周逸：还没吃。妈，那只花的给谁了？
!cut
!call crossroad_close
!goto ch5_back

@scene ch5_back
!tod office 0
!amb office_hum
!call back_place
!fade in 0.4
> 十九楼。工位还是那个工位。显示器边上那层便利贴，最底下一张卷了边。
> 周逸把别的都揭了，把那一张压平，留着。
!wait 1.1
!call back_lin
小林(惊讶)：逸哥！你黑了！
周逸：嗯。
小林：你袖子怎么是蓝的？
周逸：洗不掉。
!wait 0.5
!call back_sleeve
周逸：好看吧。
!wait 1
!call back_plant
> 小林端着水壶，正在浇那盆绿萝。
!wait 1
周逸：小林，那个是塑料的。
!call back_know
小林：我知道啊。
!wait 1
周逸：……你知道？
小林：第一天就知道了。旁边那盆是真的，我浇完手里还剩点水。
!wait 0.8
小林：我看你每次都看着我，欲言又止的。我还以为你喜欢看人浇花。
!wait 1.5
!move zhouyi @window walk
!call back_window
> 周逸走到落地窗跟前，往下看。街角那块空地，四个桩印子。从这里看，连得起来一个方框。
!wait 1.2
!set c5_win 1
!call back_free
!quest q5_wipe 开始 白板还在那边 @office#wipe

@scene ch5_wipe
!quest q5_wipe 完成
!call wipe_board
!call wipe_after
> 他回到白板那儿。第三条，"等红绿灯时长（低优，暂缓）"。他从抽屉里翻出一瓶酒精，倒在纸巾上，把"低优，暂缓"擦掉了。手上凉了好一阵。
!wait 1
!call wipe_phone
!sfx phone_buzz
!sfx phone_buzz
> 老K：@所有人 三期启动会，收到请回复
> 设计Momo：收到
> 测试大周：收到
> 小林：收到
!wait 1.1
> 周逸点开附件，从第一页看到了最后一页。
> 周逸：看完了。第四页我有不同意见，我来找你说。
!wait 1
> 群里安静了。
小林：逸哥，你打错字了吧？
周逸：没有。
!cut
!goto ch5_review

@scene ch5_review
!call review_on
!fade in 0.3
> 一月。第四次评审。
!call rv_shot map
> 投影上是一张油纸的照片，四十一个路口，画着甘蔗、交警、水坑。
!wait 1
!call rv_shot k
老K：周一，第四版了。我一直想问，这根到底是什么？
!call rv_shot cane
周逸：甘蔗。
!call rv_shot k
老K：……需求文档里为什么有甘蔗？
!call rv_shot me
周逸：他收摊就是十点整。
!wait 1.1
周逸：路径规划，把等灯时间算进去。站点申诉过，我回了"收到"，没看。
周逸：代码改一行。平均送达，加五十八秒。
!call rv_k surprised
!call rv_shot k
老K：加？
周逸：加。
!call rv_k angry
老K：我们三期叫"再快一分钟"！
!call rv_shot me
周逸：嗯，这一分钟不是我们的。
!wait 1.5
!call rv_shot all
老K：超时率呢？集团问起来呢？
周逸：涨两个点。集团我去讲。
!call rv_k deadpan
!call rv_shot k
老K：……你去趟大理，回来搞我是吧。
!wait 1.1
!call rv_shot slow
周逸：老K，你点的那单酸菜鱼，大前年九月，台风那天。后来没送到。
老K：……什么酸菜鱼？
周逸：我给你讲讲。
!cut
!call review_off
!call rv_shot desk
!fade in 0.3
!call rv_shot desk2
> 晚上七点零五分。
!anim zhouyi typing
> 提交说明：路径规划计入等灯时长。还大鹏 58 秒。
!sfx enter_key
!wait 1.1
!sfx phone_buzz
> 站点反馈：高新南四道早高峰出车口也要等，能加吗
!wait 1
> 周逸点开了附件，把三张照片都看完了。
> 周逸：收到。是学府路往南第二个口吧？我明早八点过去站一会儿，看看是几秒。
!wait 1.5
!sfx order_done
> 【P0】异常工单　订单 #0000001
> 状态：已签收。关单人：粤海二站　杨小满
> 备注：处理人态度尚可。
!wait 1.1
> 过了一分钟，底下又多出一行：灯还给他留着。
!wait 0.8
!call rv_lin
!call rv_shot lin
小林：逸哥。
周逸：嗯。
小林：你上次看见太阳是什么时候？
!wait 1
周逸：今天早上，七点十二。科苑路那边，从两栋楼中间出来的，有点扁。
!wait 1.1
周逸：你周报写完没有？
小林：没。
周逸：明天写。走。
小林：去哪儿？
!call rv_stool
> 周逸从桌子底下抽出一个小马扎。
周逸：楼下。走过去二十分钟。
!music reunion_soft 3
!amb waves
!cut
!call bay_walk
!fade in 0.6
> 深圳湾。海是黑的，有一点亮，一直在动。风是咸的。
!wait 2.2
!call bay_close
小林：……真的能走到啊。
周逸：嗯。
!wait 1.5
小林：逸哥，就一个马扎。
周逸：你坐。我站惯了。
!wait 1.5
周逸：……不对。我们轮流坐。
!wait 1.6
!call bay_far
!wait 5
!fade out 3
!set c5_done 1
!save
!call credits
!goto ch5_postcard

@scene ch5_postcard
!map office rain
!tod overcast 0
!amb rain_city
!weather rain 0.5 0
!music none
!fade in 2
> 又过了些日子。南山下雨。
!sfx phone_desk
> 前台：逸哥，楼下有你的信，湿的，你要不要……
!wait 0.6
> 话没有说完。椅子还在转，人已经下去了。
!wait 1.5
!call postcard_front
!letter postcard
!call lobby_in
!wait 2.2
> 周逸拿着明信片，在大堂站着。外面的人都在跑，都打着伞。
!wait 1.5
!call lobby_out
!move zhouyi @door_out walk direct
> 他出去站了一站。
!call rain_stand
!wait 0.6
!stamp stamp_yu
!music shop_night 2.5
!amb crickets
!cut
!goto ch5_you

@scene ch5_you
!tod dusk 0
!music shop_night
!amb crickets
!map shop future
!call ep_you in
!fade in 0.6
> 慢递铺。灯亮着。阿奶在柜台后面，摆开一张信纸，一支笔。
!wait 1.5
!call ep_you look
> 她抬起头，看着屏幕外面的你。
阿奶：来了？
!wait 1.5
阿奶：写一封。给一年以后的你。
阿奶：没什么要紧事也可以写。
!wait 1
!minigame futureletter
!wait 1.5
!call ep_you done
> 阿奶把信收进抽屉，擦了擦手。
阿奶：一年。一天都不提前。
!wait 1.5
阿奶：到时候，人要来啊。
!wait 2
!cam pull 2 6
!fade out 1.5
!set c5_you 1
!save
!call to_title

@scene npc_dapeng_5
大鹏：新炉子。旧的那个，有人说在下关看见过，还在滚。

@scene npc_duansanye_5
段三爷：石骡子真的挪了。我量过。
周逸：您下水量的？
段三爷：主任量的。

@scene npc_luozong_5
> 罗总在静音楼门口拆牌子。
罗总：改名了。
周逸：叫什么？
罗总：还没想好。先开着窗。
!wait 1
罗总：椅子我都换成矮的了。

@scene npc_luyiming_5
陆一鸣：我爸要来。下周。
周逸：什么事？
陆一鸣(得意)：没什么事。

@scene npc_sufen_5
素芬：那天那块，染出来了。
> 她抖开。很浅的灰蓝，上头有一点一点的白，雨点那么大。
素芬：不卖。

@scene npc_xiaoman_5
小满：你还不走啊？
周逸：不急。
小满：哦。
!wait 1
小满：那今天还能干活。

@scene npc_anai_5
阿奶：那只匣子空了。
周逸：那您以后擦什么？
阿奶：……擦桌子。

@scene npc_akun_5
阿坤：点歌四首，新的那首不要钱。
阿坤：就是唱到一半会停一下，莫急着鼓掌。
`
