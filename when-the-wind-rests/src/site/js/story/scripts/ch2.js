// 第二章 花（上关花）
export default String.raw`
@scene ch2_morning
!set ch 2
!tod dawn 0
!sat 0.85 0
!wind 0.5 0 0.5 0
!music shop
!amb morning
!show zhouyi @stairs
!show anai @counter_in
!show xiaoman @counter2
!turn xiaoman w
!fade in 1.5
!title 第二章 花|上关花
> 阁楼。周逸睁着眼睛，听完了一条狗、两拨鸡，和一个很早就起来磨豆浆的人。
（周逸）：五点四十一睡着，六点二十醒。三十九分钟。
（周逸）：比飞机上还少一分钟。
!move zhouyi @counter_w walk
!turn zhouyi anai
!anim anai drink
> 楼下，阿奶坐在柜台后面，喝一碗豆浆。
!turn anai zhouyi
阿奶：起了？
周逸：起了。二号件呢？今天早点出发。
!anim anai give
!wait 0.5
!turn anai xiaoman
> 阿奶把一封信推过来。推到一半，拐了个弯，推给了旁边的小满。
!wait 0.6
!anim xiaoman surprised
!emote xiaoman !
> 小满看了一眼信封。信封就不见了。
小满：这封，地址糊了。
周逸：我看看。
小满：糊了，看不出来。喜洲那边吧，大概。先去喜洲。
周逸：一个字都看不清？
小满：能看清，看清了是糊的。
（周逸）：她心虚的时候字会变多。
!wait 0.8
!anim anai drink
> 阿奶喝豆浆，眼睛从碗沿上面看过来。
阿奶：小满。
小满：嗯。
阿奶：空手上门不好看。带点东西。
小满：……晓得了。
!show ayun @door
!wind 0.8 0 0.8 0.5
!sfx gust
!cam focus @door_in 13 1.4 nowait
!turn zhouyi ayun
!turn xiaoman ayun
!move ayun @door_in walk
!turn ayun zhouyi
> 门帘掀起来，又落下去。阿云站在门口。外头露水很重，她伞上一滴都没有。
阿云：听说今日要去喜洲。
周逸：听谁说的？
阿云(平常)：粑粑，要趁热。
!anim xiaoman wave
小满：你好你好，我叫杨小满，慢递铺——
阿云：我晓得。
!wait 0.6
小满：我们见过？
周逸：昨天，阿坤那条巷子里。她给我们带的路。
小满：对对对！……对。她？
!wait 0.8
!anim xiaoman work loop
> 小满从耳朵后面摸出一支笔，在手心里写字。
周逸：写什么？
小满：记一下。"阿云，白衣服，能吃。"
!anim xiaoman idle
阿云(微笑)：是我。
!join ayun
!set c2_morning 1
!quest q2_market 开始 去古城菜市场，买三样东西带上门 @oldtown#market

@scene ch2_market
!tod dawn 0
!music market
!amb market
!move zhouyi @mk_z walk nowait
!cam focus @mk_c 13.5 1.6 nowait
!fade in 1
> 菜市场。水珠，鱼腥，香菜根上的泥，一整面墙的干辣椒。
小满：听好了，核桃、红糖、乳扇。还价这个事情，你看我。
!move xiaoman @stall1 walk
小满：嬢嬢，核桃咋卖？
卖菜嬢嬢：二十二。
小满：二十二？隔壁十八。
卖菜嬢嬢：那你去隔壁。
小满：隔壁的没有你的薄嘛，我这不是来你这里了。十八，我拿三斤，下回还来。
卖菜嬢嬢：十九。
!call hand xiaoman none
小满：好嘞。
!wait 0.4
!turn xiaoman zhouyi
小满：看懂没？
周逸：先锚定竞品价，再肯定差异化，最后拿复购换折扣。
小满：……我就是会买菜。
!move xiaoman @mk_x walk nowait
!move zhouyi @stall1 walk
> 周逸没跟上来。他站在嬢嬢的摊子前面，看她找零钱。
周逸：嬢嬢，您惯用右手，钱盒子放左边，每一单要转一次身，三秒。葱卖得最快，放在最里头。
? 
* 我帮您挪一下 -> move
* （算了，不是我的事） -> nah
#move
!move zhouyi @mk_z2 run
!anim zhouyi work
!sfx shuffle
!wait 0.6
!fade out 0.4
!sfx coin
!call market_sold
!wait 0.5
!move zhouyi @stall1 walk tp
!fade in 0.5
> 三分钟以后，摊子变了个样。又过了二十分钟，葱卖完了，菜也卖完了。
卖菜嬢嬢：哎哟！小伙子板扎！平时要卖到十一点呢！
（周逸）：提效百分之两百。
!wait 1
!anim npc_niangniang sit loop
> 嬢嬢收了秤，在空摊子后头坐下来。左右看了看。
卖菜嬢嬢：那我现在做哪样？
周逸：您可以回家了。
卖菜嬢嬢：回家也是我一个人坐着。在这里还有人跟我讲讲话。
!wait 1.8
!call hand npc_niangniang veg 2.6
卖菜嬢嬢：没事没事，你好心。来，这把香菜给你，我藏了一把。
!toast 得到：一把香菜
!set market_opt 1
!goto fin
#nah
> 嬢嬢转身，三秒，找钱。转身，三秒，跟旁边卖豆腐的说了句话。
（周逸）：……那三秒她在聊天。
#fin
!turn xiaoman zhouyi
!turn zhouyi xiaoman
小满：走啦！周一！
!move ayun -23.4 -2.6 walk tp
!call hand ayun pile 300 keep
!move ayun @mk_a walk nowait
!turn xiaoman ayun
!turn zhouyi ayun
> 阿云抱着一捧东西从人群里出来：两块米糕，一根黄瓜，半个梨，一条活的泥鳅。
阿云：他们让我尝的。
小满：谁让你尝的？
阿云：都让。
阿云：这个还没有尝。
!emote xiaoman !
小满(惊讶)：那个不是让你尝的！
!call hand_off ayun
!give rushan 2
!give kucha 1
!set c2_market 1
!quest q2_market 完成
!quest q2_ride 开始 去南门外，坐小满的电三轮去喜洲 @oldtown#trike

@scene ch2_ride
!tod noon 0
!wind 0.6 0 0.5 0
!music ride
!amb lake
!show xiaoman @trike
!call ride_ready
!cam focus @sign 5.2 0
!fade in 1
> 一辆电三轮，车斗漆成红的，两边各写三个字：风火轮。两个"轮"字，都掉了一半漆。
!cam release 1.4 nowait
周逸：你有驾照吗？
小满：有。你坐后头，跟她一起，抓稳。
周逸：安全带？
小满：那条麻绳。
> 阿云已经站在车斗里了，一只手扶着栏杆，目视前方。
周逸：您坐下来，危险。
阿云：我站惯了。
!minigame ride1
!stamp stamp_fenghuolun
!set c2_ride 1
!goto ch2_stop

@scene ch2_stop
!call stop_ready
!cam pull .5 3
> 车停在一排大青树底下。一边是洱海，一边是田，路就这么窄。
!cam focus @stop_mid 15.5 2.2 nowait
!sfx kickstand
小满：歇五分钟，车烫了。
!wait 1.5
周逸：导航说再开十一分钟就到。
小满：车烫了。
（周逸）：电三轮烫什么。
!wait 1
> 水鸟在远处排成一条线，散开，又排成一条线。
!wait 2
!anim zhouyi phone loop
!turn ayun zhouyi
阿云：这是何物？
!anim ayun point
> 她指着周逸的手机。
!anim zhouyi idle
!turn zhouyi ayun
周逸：手机。能打电话、看路、拍照。
阿云：拍照。
小满：你没拍过照？来来来，合影！周一，你手长，你拿。
!turn zhouyi s
!turn ayun s
!anim zhouyi phone
小满：你往中间来，哎呀伞收一下，挡我脸了。
阿云：伞不能收。
小满：那歪一点。好好好，就这样！茄——子！
阿云(平常)：茄子。
!sfx shutter
!call photo
!wait 0.8
> 照片里：左边周逸，眼睛半闭。右边小满，笑得只剩牙。
> 中间一片白。
小满：逆光了。
周逸：太阳在那边。
小满：那就是糊了。
!wait 1
阿云：我好看么？
? 
* 好看 -> a
* 有点曝光过度 -> b
#a
阿云(得意)：我就知道。
!goto end2
#b
阿云：过度？
周逸：就是……太亮了。
阿云(脸红)：过奖。
#end2
!call photo_off
!set photo 1
小满：走了走了，车凉了。
!quest q2_ride 完成
!set c2_stop 1
!map zhoucheng xizhou

@scene ch2_xizhou
!tod noon 1
!music xizhou
!amb field
!call xizhou_cast
!cam focus @xz_sign 15 0.01
!fade in 1.2
> 喜洲。村口一大片稻子，黄得发亮，边上立着牌子：本田不收割，供拍照，10 元。
!cam focus @xz_mid 14.5 1.6 nowait
周逸：别处都割完了。
小满：就留这一块，给你们拍的。
周逸：谁种的？
小满：我二叔。他说现在种地主要是种个背景。
!wait 0.8
> 炉子前头排着队。上下两层炭火，中间烤着面饼，油滋滋地响。
小满：喜洲粑粑。甜的包玫瑰豆沙，咸的包葱花肉末，吃哪个？
? 
* 甜的 -> sweet
* 咸的 -> salty
* 哪个快拿哪个 -> fast
#sweet
!set baba 1
!goto eat
#salty
!set baba 2
!goto eat
#fast
小满：都要七分钟。
周逸：那都行。
小满：没有"都行"这个味道。
!wait 0.8
周逸：……咸的。
!set baba 2
#eat
!anim zhouyi eat
!wait 1.5
小满：别说热的。
!wait 0.8
周逸：烫。
小满(大笑)：行，有进步。
!anim ayun eat
!wind 1 0 1.2 0.5
> 阿云已经吃完第三个了。她每吃一个，稻子就整片矮下去一次，再慢慢站起来。
!wait 1
!wind 0.6 0 0.5 1
小满：吃完带你们看个照壁，再看个大青树，再去看我二叔家的鸭子……
周逸：小满。
小满：鸭子特别好看。
> 她围裙口袋里露出一个信封角。
（周逸）：信封上那个"收"字，最后一笔拖着个小钩。
（周逸）：慢递铺的价签，"八毛起收"，也有这个钩。
（周逸）：寄件人是她。
? 
* "信是你写的吧。" -> say
* （陪她看鸭子） -> duck
#say
!set xm_say 1
!anim xiaoman surprised
小满：……你偷看了？
周逸：没有。"收"字那个钩。
!wait 1.5
小满：你这个人，干吗把聪明用在这种地方。
周逸：只会用在这种地方。
!wait 1
小满：我十八岁写的。写得很难听。给我妈的。
周逸：那今天先不送也行。
小满：你不是赶时间吗？
周逸：鸭子不是还没看吗。
!wait 1
小满：鸭子有什么好看的。走，送信。
!goto go
#duck
!set xm_wait 1
周逸：鸭子有几只？
小满：……七只。
周逸：看看吧。
!fade out 0.8
!wait 0.5
!call ducks
!fade in 0.8
> 七只鸭子。看了四十分钟。
> 其中一只走路外八。
!wait 1.2
小满：……看完了。
周逸：嗯。
小满：你也不问我。
周逸：问什么？
!wait 1.2
!call pocket_out
!call hand xiaoman letter 6
> 小满把那封信从口袋里拿出来，正面朝上，自己看了一会儿。
小满：你什么时候知道的？
周逸：早上七点十分。
小满：那你陪我逛了五个钟头？
周逸：粑粑挺好的。
!wait 1
小满：走，送信。给我妈的。写得很难听，你有个准备。
#go
!stamp stamp_xizhou
!give baba 2
!set c2_xizhou 1
!quest q2_sufen 开始 去周城杨家染坊，把信给小满的妈妈 @zhoucheng#yard_in

@scene ch2_sufen
!call yard_cast
!tod noon 1
!music ranfang
!amb yard
!cam focus @yard_far 21 0.01
!fade in 1
!cam focus @yard_mid 14.5 5 nowait
> 院子里挂满了布，一样长，一样宽，一样的蓝。三口大缸，一股发酵的草味。
> 一个女人站在缸前面，两只手插在缸里。手抬起来，十个指头是蓝的。
!anim xiaoman wave
小满：妈。
素芬：放那儿。
小满：我还没说放什么呢。
素芬：饭在锅里。
周逸：阿姨好，我是慢递铺——
素芬：放那儿。
!cam focus @desk_c 9.5 1.4
!turn zhouyi @desk_c
> 周逸看了看"那儿"。那儿有一张桌子，上面放着一摞账单、半个馒头、一盒没拆的护手霜、一部正在响的手机，和去年的日历。
!call hand ayun pear 4 keep
!move ayun @desk_l walk
!anim ayun give
!sfx wood
!call desk_add pear
!call hand_off ayun
> 阿云把手里的半个梨也放了上去。
阿云：放好了。
!cam focus @yard_mid 13.5 1.4 nowait
!wait 0.6
小满：这么多布，做什么用？
素芬：订单。
小满：多少？
素芬：三千。
小满(惊讶)：三千条？谁要的？
素芬：罗荃文旅。同款蓝，月底交。
小满：你手还要不要了？
素芬：要一样的，才给钱。
小满：你以前说扎染没有两块一样的！
素芬：你以前还说不回来。
!wait 1.2
!emote xiaoman 怒
!move xiaoman @by_vat walk
!turn xiaoman sufen
!anim xiaoman give
> 小满把信往前一递。递得太快，像递一张罚单。
小满：有你一封信。
素芬：放那儿。
小满：你看一眼。
素芬：看见了。忙完看。
> 她的手一直没从缸里出来。
小满：什么时候忙完？
素芬：快了。
!wait 1.5
!move ayun @behind walk nowait
!cam focus @kitchen_c 14 1.4 nowait
!move xiaoman @kitchen run
!sfx cup
> 小满转身进了灶房。锅盖掀开，又盖上。
小满：……你自己吃了没有？
素芬：吃了。
小满：这锅饭一粒都没少！
素芬：早上吃的。
小满：早上的馒头还在桌上，咬了一口！
!wait 1
!cam focus @desk_c 11 1.4 nowait
!call hand xiaoman bowl 20 keep
!move xiaoman @desk_r walk
!turn xiaoman @desk_c
!anim xiaoman give
!wait 0.5
!call hand_off xiaoman
!call desk_add bowl
!sfx wood
> 她盛了一碗出来，夹了三筷子菜，摁得实实的，往"那儿"一放。桌子都响了一声。
小满：放这儿了啊！
!wait 1
!wind 0.2 0 0.02 0.5
!move ayun @ay_look walk tp
!cam focus @ay_look_c 11.5 1.4 nowait
!wait 0.8
!turn ayun sufen
> 风停了一小会儿。阿云转过头，看了素芬一眼。
!move ayun @behind walk nowait
!set c2_sufen 1
!goto ch2_luozong

@scene ch2_luozong
!sfx car_quiet
!wind 0.6 0 0.4 1.5
!show luozong @gate
!cam focus @gate_in 13 1.4
!move luozong @gate_in walk
!turn luozong sufen
!wait 0.4
!anim luozong bow wait
!move luozong @yard walk nowait
!cam focus @yard_mid 14 3 nowait
!move xiaoman @by_vat walk nowait
> 一辆电动车停在门外，没有声音。进来一个人，新中式的褂子，手串，先在门口把鞋底擦干净了。
罗总(微笑)：杨老师，打扰您了。我路过，看看您。
素芬：货没好。
罗总：不急。我们从来不催人，您慢慢来。
!sfx phone_buzz
> 素芬的手机亮了。
> 罗荃文旅小助理：姐，在吗，今晚能先给一批吗
!wait 0.8
罗总(微笑)：年轻人。我回去说他。
!turn luozong zhouyi
!turn zhouyi luozong
!turn xiaoman luozong
罗总：您是外地来的朋友？睡得不好吧。
周逸：你怎么看出来的？
罗总：您站着的时候，脚后跟是抬着的。
!wait 1
!anim zhouyi think
> 周逸低头看了看。是抬着的。
!anim luozong give
罗总：罗荃文旅，做疗愈的。七十二小时，高效放松，满意度百分之九十八点六。
周逸：样本量多少？
罗总(微笑)：您是同行。
周逸：剩下那百分之一点四呢？
罗总：睡着了，没填问卷。
!wait 0.8
（周逸）：这个回答很好。他有团队。
!wind 0.8 0 0.7 0.5
!move ayun @chair_side walk
!anim ayun think
> 阿云从布后面绕出来，手指上沾了一点蓝，正在闻。
> 罗总捻手串的手停住了。
!turn luozong ayun
!cam focus @chair_c 11 1.8 nowait
!wait 1.5
> 他走到墙边，搬了一把竹椅过来，掏出手帕，把椅面擦了一遍。
!call chair
!turn luozong ayun
!turn ayun luozong
!anim ayun idle
罗总：您坐会儿。站久了，腰受不住。
阿云：我不坐。
罗总：我知道。
!wait 1.2
罗总：椅子放在这里。您什么时候想坐都行。
阿云(微笑)：你人真好。
!wait 1
!turn luozong ayun
!wait 0.4
!anim luozong bow wait
> 罗总笑着往后退了一步，微微欠了欠身，走了。
!move luozong @gate walk
!hide luozong
!cam focus @yard_mid 13 1.4 nowait
!turn xiaoman ayun
!turn ayun xiaoman
小满：他谁啊，对你这么客气？
阿云：不认得。
阿云：……有点眼熟。
!wait 0.8
!turn xiaoman sufen
小满：妈，那信……
素芬：放那儿。
!wait 1
!turn zhouyi sufen
周逸：她人在这儿。
小满：嗯。
周逸：不在场。
小满：……嗯。
!wait 0.8
> 小满抽出一张"开路"。她拿打火机的手很稳，打了三次才着。
!anim xiaoman cast
!call burn_jiama
!sfx paper_big
!fade out 0.8
!set c2_kailu 1
!map maze_dye start

@scene ch2_maze_in
!tod paper:花 0
!music maze_dye
!wind 0.3 0 0.3 0
!fade in 1.2
!title 纸境|染布阵
> 布。从天上垂下来，看不见顶。一块挡着一块。
!move xiaoman @door4x walk nowait
!move zhouyi @door4 walk
!call hand zhouyi none
> 周逸推了推面前的布，推不动。
周逸：门禁。
小满：你看这个颜色。
> 布上有个戳：四。旁边摆着一口缸。
小满：这是浸了四道的。浸一道叫月白，两道天青，三道缸青，四道就深了。
!move xiaoman @vat0x walk nowait
!move zhouyi @vat0 walk
!turn xiaoman zhouyi
> 她把周逸的袖子拽过去，按进缸里。
周逸：这是我唯一一件外套！
小满：一。
!sfx dip
!call hand zhouyi none
!call dye_to 1
小满：二。三。四。
!call dye_to 4
!move xiaoman @door4x walk nowait
!move zhouyi @door4 walk
!call hand zhouyi none
!wait 0.4
!call dye_open d4
> 她把袖子拎出来，往布上一贴。布自己掀开了。
周逸：……权限分级。
小满：颜色一样才让你过。浸多了退不回去的啊，那边有清水缸，能淡一道。
!wait 0.5
!cam focus @vat0 12.5 1.2 nowait
!move ayun @vat0 walk
!call hand ayun none
!sfx dip
> 阿云把袖口放进缸里，拿出来。还是白的，一滴水都没沾。
!call hand ayun none
!sfx dip
> 她又放进去，拿出来。
阿云(难过)：我染不上。
小满：……你这什么料子？
!toast 在染缸浸布改变颜色，同色的布会放行
!set c2_maze_in 1
!quest q2_maze 开始 穿过染布阵，找到素芬 @maze_dye

@scene ch2_maze_same
!cam focus @same 15 1.4 nowait
!move xiaoman @same_x walk nowait
!move ayun @same_a walk nowait
!move zhouyi @same_z walk
> 一排纸片人堵在路上，每人手里举着一张图。
纸片客：老板，和图片不一样。
纸片客：有色差。
纸片客：我要跟她那条一模一样的。
纸片客：我也要跟她那条一模一样的。
小满：手工的，每条都不一样，这就是好看的地方！
纸片客：那我怎么知道我这条是对的？
!wait 1
小满：你说句话啊，你们不是最懂用户吗？
? 
* "你手上这条，全世界就一条。" -> one
* "支持七天无理由。" -> seven
#one
> 纸片客们安静了一下。
纸片客：那我要是洗坏了呢？
周逸：那就更只有一条了。
!wait 0.8
!call cust_leave
> 有一个纸片客低头看了看手里的布，自己走开了。剩下的还举着图。
!goto after
#seven
纸片客：那我先拍十条，留一条。
小满(生气)：周一！
周逸：职业反射。
#after
阿云：她们为何都拿着同一张图？
周逸：怕选错。
阿云：选错了会怎样？
!wait 1
周逸：……会再选一次。
阿云：那不是很好么。
!set c2_maze_same 1

@scene ch2_maze_chain
!cam focus @ring 16 1.6 nowait
!move xiaoman @ring_x walk nowait
!move ayun @ring_a walk nowait
!move zhouyi @ring_z walk
> 布与布中间有条窄路，站着一长串纸片人，每个人都拍着前面那个人的肩膀。
纸片助理：姐，在吗，今晚能先给一批吗？
纸片主管：小助理，那批货怎么还没到？客户等着呢。
纸片客户：主管，老板问我三遍了。
纸片老板：小客户啊，平台那边倒计时都挂出来了。
小满：总得有个头吧。谁先催的？
周逸：查一下链路。
> 他从队尾往前走。助理，主管，客户，老板，平台，一个戴着爆款面具的买家，买家的室友，室友的妈。
> 走了一圈，前面是助理的后背。
!wait 1
小满：……是个圈？
纸片助理：能不能问一下，我前面是谁？我都不敢回头。
周逸：你前面就是你后面那个人。
纸片助理：那他急什么？
周逸：他前面有人急。
!wait 1.5
!move zhouyi @ring_gap walk
> 周逸看见这一圈人中间有个空位，肩膀那么宽，地上两个脚印，挺旧了。
> 他把自己的鞋放上去比了比。正好。
!wait 1.5
!move zhouyi @ring_z walk
> 他把脚拿开了。
阿云：你们在做什么游戏？
周逸：……没什么。绕过去吧。
? 
* 拍拍助理：你今晚先回家 -> home
* 直接走 -> pass
#home
纸片助理：可以吗？
周逸：你不催，他就不急；他不急，绕一圈，你也没事。
纸片助理：你怎么知道？
周逸：猜的。没人试过。
> 助理把手从前面那个人肩上拿下来。整个圈晃了一下，慢下来一点点。
!set chain_home 1
#pass
!set c2_maze_chain 1

@scene ch2_maze_baby
!music none
!amb yard_soft
!cam focus @baby 12 2.2 nowait
!move xiaoman @baby_x walk nowait
!move ayun @baby_a walk nowait
!move zhouyi @baby_z walk
> 一块旧布后头，有人在哼歌。
> 一个纸片的年轻女人，背上用布带绑着个孩子，两只手在缸里。孩子伸着手抓她的头发。
!wait 1.5
纸片商人：杨姐，这个蓝现在卖不动了，人家要浅的。
年轻素芬：嗯。
纸片商人：你别老一天染一样，费工。
年轻素芬：嗯。放那儿。
!wait 0.8
> 商人走了。女人把手从缸里抽出来，伸到肩膀后头。孩子一把抓住她的手指，抓了一手蓝。
> 孩子高兴坏了，一巴掌拍在布上。
!sfx pat
!call baby_print
!wait 1.5
> 一个小手印。五个指头，歪的。
> 女人回过头，看着那块布。看着看着，她拿起剪子，把那一角剪下来，揣进怀里。
!wait 2
周逸：那是你？
小满：我不记得。
!wait 1
小满：我都不知道她会唱歌。
!set c2_maze_baby 1

@scene ch2_maze_wash
!cam focus @girl 11.5 2 nowait
!move zhouyi @girl_z walk nowait
!move ayun @girl_a walk nowait
!move xiaoman @girl_x walk
> 一个水盆。一个十八岁的姑娘蹲在那儿，拿刷子刷自己的指甲，刷得很用力。
!wait 1.5
小满：别看了。
!wait 1
小满：走的前一天晚上。我手上也有蓝，淡的，帮她晾布沾的。
小满：我不想带着去深圳。
周逸：洗掉了吗？
小满：没有。在火车上还在抠。
!wait 1
小满：过了两个多月，有天洗手，忽然看见没了。干干净净的。
小满：我可高兴了，下楼给自己买了个蛋糕。
!wait 1.5
周逸：然后呢？
小满：吃到一半不想吃了。
小满：太甜了嘛，那家的。
!wait 1
!move ayun @girl_near walk
!anim ayun pickup
> 阿云蹲下来，把掉在盆边的那把刷子捡起来，放正了。
!set c2_maze_wash 1

@scene ch2_boss_pre
!music none
!cam focus @boss 15 1.5
!move ayun @b_a walk nowait
!move zhouyi @b_z walk nowait
> 布全都没了。空地上站着一个人，长着一张很标准的脸。
> 她旁边还有一个。旁边还有一个。旁边还有。
爆款：家人们。
爆款：家人们。
爆款：家人们，这个颜色，闭眼入。
> 她们中间，素芬坐着小板凳，一条接一条地往缸里放布，头也不抬。
!move xiaoman @b_x run
小满：妈！
素芬：放那儿。
爆款：还差两千八百条。跟上一条一样。跟上一条一样。
小满(生气)：你给我起开！
爆款：亲，您这张脸，有点不标准哦。
!wait 0.6
小满：……周一，帮我拿着包。
周逸：你要干吗？
!sfx wrench
小满：差评。
!cam release 0.5
!set c2_boss_pre 1
!battle boss_baokuan
!tod paper:花 0
!music none
!cam focus @boss 15 0.01
!call faces_fall
> 一千张脸一张一张掉下来，背面是空的。
!wait 1.5
> 素芬的手停了。缸里没有布了。
!cam focus @b_close 9.5 2.5 nowait
!move xiaoman @b_near walk
!anim xiaoman give
小满：妈，有你的信。
!wait 1.8
!turn sufen xiaoman
> 素芬在围裙上擦了擦手，擦得很慢。
素芬：拿来。
!fade out 1.5
!skill 小满 qianlan
!set c2_boss 1
!quest q2_maze 完成
!map zhoucheng ranfang_dusk

@scene ch2_cabinet
!tod golden 0
!music none
!amb yard_soft
!wind 0.2 0 0.2 0
!sat 0.85 0
!call dusk_cast
!call hand sufen letter 600 keep
!fade in 1.5
> 堂屋门槛。素芬坐着，把信拆开了。
!letter sufen
!wait 2
> 素芬看完了。又从头看了一遍。
> 她把信按原来的折痕折好，放进围裙口袋，拍了拍。
!call hand_off sufen
!wait 2
小满(难过)：妈，你说句话。
!wait 1.5
小满(难过)：我那时候十八，我懂个屁。
!wait 1.5
小满(难过)：你骂我两句嘛。
!wait 1.5
> 素芬站起来，进了里屋。
!call sufen_in
!anim xiaoman sad
小满(难过)：完了。她不骂人的时候最吓人。
> 屋里传来拉抽屉的声音。很沉，卡了一下，又拉开了。
素芬：过来。
!move xiaoman @cabinet walk
!cam focus @cabinet 8 2
!call cabinet_open
!wait 1.5
> 一整面墙的柜子，一格一格。每一格都是蓝布头，叠得整整齐齐，每块上别着一张小纸条。
!wait 2
!call hand xiaoman cloth 5
> 小满拿起最上头、最旧的一块。布角上有个小手印。
> "九八年五月二十一。小满生。天晴。"
!wait 1.5
> "五月二十二。哭了一夜。她哭，我没哭。"
> "九九年六月初三。会走了。扶着缸走的。"
> "零四年九月一日。上学。回来说同桌叫阿花，不好相处。"
> "九月二日。阿花来家吃饭。"
!wait 1.5
小满(大笑)：你记这个干吗。
> "一二年冬月。跟我吵。染深了。"
> "第二天。还在吵。更深了。"
!wait 1.5
!cam focus @cab_day 6.4 5 nowait
> 她的手停在一格上。
> "一六年八月三十。走了。"
!wait 2.5
> 下一张纸条，别在一块白布上。没有染过。
!amb none
> "八月三十一。没开缸。"
!wait 3
!amb yard_soft
!cam focus @cabinet 7.6 5 nowait
> "九月一。打电话来，说到深圳了。十一分钟。"
> "二零年三月。说当站长了。我问，站长是管火车的吗。"
> "二三年九月。深圳台风。电话打不通。染坏了四块。"
> "二四年春，三个月没打电话。不敢打过去，怕她在忙。"
> "二四年六月初九。回来了。瘦了。"
!wait 2.5
!call hand xiaoman cloth 6
> 小满把两块布举到光底下，叠在一起。又换了两块。
!turn xiaoman sufen
小满(惊讶)：……不一样。
小满(惊讶)：这两块也不一样。
!wait 1
小满(惊讶)：每天的都不一样？
!turn sufen xiaoman
素芬：看天。那天天是什么样，就染什么样。
!wait 1
!move ayun @ay_door walk nowait
!cam focus @hall_mid 9.5 2.4 nowait
> 阿云站在门口，看着那面柜子，一动不动。
阿云：这块是下雨前的。
阿云：这块……腊月初九。那天我没什么力气。
!turn sufen ayun
> 素芬转过头看了看她。
素芬：对。那天天淡。
!wait 2
!turn xiaoman sufen
!turn sufen xiaoman
!move ayun 19.6 -11 walk nowait
!cam focus @cabinet 6.8 2.4 nowait
小满(难过)：你怎么不跟我说！
素芬：你没问。
小满(生气)：我写了信的！
素芬：寄哪去了？
小满(难过)：……阿奶那儿。
素芬：几年了？
小满(难过)：……九年。
素芬：那你怪哪个？
!wait 1.5
!call touch_in
> 小满张着嘴。她先笑了一声，接着就笑不下去了。
!anim xiaoman cry
!wait 2.5
!call touch_half
> 素芬抬起手，想摸她的脸。抬到一半，看见自己手上是蓝的，又放下去了。
!wait 1.5
!call touch_hold
> 小满抓住那只手，按在自己脸上。
!wait 2
素芬：这个不好洗。
!call touch_grin
小满(又哭又笑)：这边也来一个。
!call touch_both
!wait 0.6
!anim xiaoman idle
!face xiaoman 又哭又笑
!music tender
素芬：我不会写信。
!wait 1.5
!call touch_out
!call color_drain
> 周逸退到院子里去了。他站在缸边上，看着缸，看了很长时间。
!wait 1.5
!call hang_wet
> 素芬从缸沿上拿下今天的布头，还湿着。她拧了拧，挂在绳子上。
!call color_returns
!sat 1.15 5
!sfx color_bloom
!cam pull 1.5 5
!wait 4
> 绳子上的蓝。缸里的蓝。墙根的苔。山茶花的红，一朵一朵的，不知道在那儿开了多久。
!wait 2
!cam pull 0 2.4
!move zhouyi 14.7 -6.4 walk nowait
!cam focus @rope_c 10 2.4
!turn xiaoman zhouyi
!turn zhouyi xiaoman
!wait 0.6
周逸：小满。
小满：干吗？
周逸：你耳朵边上那朵花是红的。
!wait 1
小满：……我天天戴着！
周逸：我以为是灰的。
!wait 1.5
!turn xiaoman sufen
!turn sufen xiaoman
!face sufen 微笑
> 小满转过头。脸上一边一个蓝手印。素芬看着她，笑了。
!wait 1
!anim xiaoman give
小满(微笑)：妈，签个字。写"收到"。
> 素芬写得很慢，像小学生。写完了，看了看，又按了个手印。蓝的。
!receipt sufen
!sfx stamp
!add delivered 1
!stamp stamp_landie
!jiama huashen
!wait 0.6
!cam focus @desk_c 11 1.8 nowait
!move sufen @desk_l walk
!anim sufen phone
> 她拿起桌上那部响了一天的手机。
素芬：喂。……一样的没有了。
!wait 0.8
素芬：不一样的，要不要？
!wait 1.2
素芬：那算了。
!call hand sufen none
!sfx wood
> 她挂了电话，把手机搁回桌上。
素芬：放那儿。
!move sufen @rope walk nowait
!set c2_letter 1
!quest q2_sufen 完成
!quest q2_tea 开始 素芬在院子里等你，她要你也扎一块布 @zhoucheng#sufen

@scene ch2_tie
!call tie_cast
!tod golden 1
!music ranfang
!call hand sufen white
> 素芬拿了一块白布给周逸，又给他一根针，一卷线。
素芬：扎一个。
周逸：扎什么？
素芬：随便。
周逸：有图样吗？
素芬：没有。
（周逸）：需求不清晰。
!wait 1
!call hand zhouyi white 40 keep
!anim zhouyi work loop
> 他开始折。先对折，再对折，每一道边都对得整整齐齐。
!anim zhouyi idle
素芬：太齐了。
周逸：齐不好吗？
素芬：齐的，机器扎。
!wait 1
!anim zhouyi work loop
> 他拆了，揪起一团，拿线绕。绕了三圈。
!minigame zharan tie
!if mini_zharan tied
素芬：紧点。
> 又绕了五圈。
素芬：再紧点。线要勒进去。松了，颜色就跑进去了，什么都留不住。
> 他勒得手指发白。
素芬：好了。松手。
#tied
!anim zhouyi idle
周逸：……这就好了？
素芬：该紧的紧完了，剩下是缸的事。
!wait 1.5
!cam focus @tie_vat 10.5 2 nowait
!move zhouyi @tie_dip walk nowait
!move sufen @tie_sit walk
!move zhouyi @tie_dip walk
!call vat_sit
!call hand zhouyi white 1.4
!sfx dip
> 布团沉下去，冒了一串泡。素芬坐在缸沿上，什么也没干。
!turn zhouyi sufen
周逸：现在做什么？
素芬：等。
周逸：等多久？
素芬：它不催你，你也莫催它。
!tod dusk 38
!wait 2
> 墙头的光一点一点往上收。
!wait 1.5
!cam focus @tie_cat 10 2.6 nowait
!anim xiaoman sitGround loop
!sfx cat_happy
> 小满蹲在旁边，拿草棍逗那只蓝脚的猫，嘴里小声哼着什么。哼到一半，发现是白天在布阵里听来的那支。
!cam focus @tie_vat 10.5 3 nowait
> 素芬听见了，没有回头，接着往下哼了半句。
!wait 2.5
!sfx cloth
!anim xiaoman idle
!move xiaoman @tie_xm walk nowait
!move ayun @tie_ay walk nowait
!tod dusk 14
!minigame zharan open
!call tie_show
> 布拎出来，拆线，抖开。一团歪歪扭扭的白，边上毛毛的，说不出来是什么。
小满：……海星？
阿云：是云。
周逸：是我没扎好。
素芬：好看。
!wait 1
!call tie_hide
!call vat_up
!move sufen @hall_in walk nowait
!cam focus @hall_c 12 2.6 nowait
> 她拿剪子剪下一个角，别上一张小纸条，走进里屋，拉开了柜子。
!wait 1.5
周逸：她写的什么？
小满：（她伸着脖子看）"周逸来。手笨。认真。"
!wait 1.5
!set c2_tie 1
!quest q2_tea 更新 歇下来，喝杯茶 @zhoucheng#tea

@scene ch2_tea
!music ranfang_night
!call tea_cast
!anim sufen work loop
> 素芬切了核桃片，烤了乳扇，搓碎了丢进碗里，舀一勺红糖，热茶一冲，嗤的一声。
!anim sufen idle
小满：二道茶，甜的。这回你慢点。
!anim zhouyi drink
!wait 2
周逸：核桃。
!wait 1
周逸：红糖。后面还有一个，咸的，软的……
小满：乳扇。
周逸(惊讶)：它是这个味道？
小满：你昨天吃的什么？
周逸：热的。
小满(大笑)：哈哈哈哈。
!move ayun 19.8 -7.35 walk
!turn ayun sufen
!call hand ayun bowl 16
!turn sufen ayun
> 阿云举着空碗站在素芬旁边，等第三碗。她等得很有礼貌。
素芬：站着吃不消化。
阿云：我一直站着消化。
!wait 0.8
!sfx phone_ring
> 来电：老K
!wait 1
老K：周一啊，集团明天就来看大屏了，那个P0！
周逸：快了。遇到点依赖方问题，还剩两个节点。
老K：那屏怎么办？红的呀！
周逸：大屏切大促回顾，异常那栏先折叠，讲解词我十点前发小林。
!wait 0.5
老K：……行。你这脑子。几号回？
!wait 1.2
!anim xiaoman drink
> 小满把脸埋在碗里，没有看他。
周逸：下周。
老K：下周？！
周逸：下周六。信号不好，先挂了。
!sfx hangup
!wait 0.8
小满：信号满格的。
周逸：嗯。
!wait 0.8
!move zhouyi 17.5 -5.1 walk
!fade out 0.5
!sfx drip
!show zhouyi @desk_f
!call desk_add cups
!fade in 0.7
> 周逸把几只茶碗收到一起，拿去井边洗了。洗完没处放，倒扣在了"那儿"。
!turn zhouyi xiaoman
!ticket 下周六 09:00　大理 → 深圳（改签 2 次，手续费 460 元）
!set c2_tea 1
!quest q2_tea 完成
!quest q2_night 开始 去院子外的稻田边坐坐 @zhoucheng#field

@scene ch2_night
!fade out 0.8
!set xm_prints 0
!tod moon 0
!music xizhou_night
!amb field_night
!wind 0.5 0 0.4 0
!call night_cast
!fade in 1.5
> 稻田边。阿云一个人站在田埂上，伞在月光底下，像一朵蘑菇。
!call night_walk
!call night_sit
!turn ayun s
阿云：白天那个人。
周逸：罗总？
阿云：他以前没有头发。
!wait 0.8
小满(大笑)：你说他植发啊？
阿云：我想不起在哪里见过他了。
!turn ayun n
!call night_gust
> 她又转回去，看远处那一线洱海。风吹过来，稻子哗的一声，全倒向那边。
!wait 2
> 小满低头看自己手心，嘴里念了一遍。
周逸：你又忘了？
小满：没有！……差一点。
!wait 1.5
小满：我妈让我谢谢你。
周逸：谢什么？
小满：她说你喝完茶，把碗洗了。
周逸：她原话？
小满：她原话是"那个人，把碗放那儿了"。
!wait 1.5
> 两个人看着田。有只青蛙叫了两声，发现季节不对，停了。
!wait 2
? 
* "你在深圳做什么的？" -> what
* "你怎么从深圳回来的？" -> why
#why
小满：自愿的啊。自愿回乡，建设家乡。
周逸：你把"自愿"说了两遍。
小满：……你能不能别听那么仔细。
周逸：昨天刚恢复的功能。
!goto q
#what
小满：站长。
周逸：什么站？
!wait 0.8
小满：……公交站。
周逸：公交站没有站长。
小满：我们那个有。
周逸：哪个区？我在南山。
小满：……龙岗。远得很。
#q
!wait 2
小满：周一，我问你个事。
周逸：嗯。
小满：你们那个系统，关掉一个站点，是有个按钮吗？点一下？
周逸：没有按钮。是个阈值。
!wait 1
小满(无语)：什么叫阈值？
周逸：就是一条线。时效排最末百分之三，连续一个季度，系统自动列名单。
!wait 1.5
小满(无语)：自动的。
周逸：自动的。
小满(无语)：那条线谁画的？
周逸：我们组。
!wait 2.5
小满(无语)：哦。
!wait 1.5
周逸：怎么了？
!wait 2
!call night_up
> 小满站起来，拍拍裤子后面的土。
小满(疲惫)：没什么。困了。
!cam pull .3 9
!move xiaoman @gate walk
> 她走到门口，又停下来。
小满(疲惫)：周一。
周逸：嗯？
!wait 2
小满(疲惫)：……灯给你留着。
!hide xiaoman
!wait 1.5
!sfx phone_buzz
> 妈妈：吃饭了吗
!anim zhouyi phone
> 周逸：吃了。喜洲粑粑，一个面饼，两面火烤的，皮是脆的。
!wait 1
> 妈妈：甜的咸的
!wait 1.5
> 周逸笑了一下。他自己没发现。
!fade out 2
!set c2_done 1
!quest q2_night 完成
!save
!map cangshan morning

@scene npc_sufen_2
!if c2_letter late
素芬：放那儿。
!end
#late
素芬：吃了没？
周逸：吃了。
素芬：再吃点。锅里有。放……坐那儿。

@scene npc_xiaoman_2
!if c2_market a
小满：核桃、红糖、乳扇。菜市场就在前头，闻着走。
!end
#a
!if c2_ride b
小满：车在南门外头。红的，一眼就看见。
!end
#b
小满：你先走，我看看那边那个……那个云。

@scene npc_ayun_2
!if c2_letter b
阿云：这样多人，把一块布染成湖的样子，挂起来。
阿云：湖知道么？
!end
#b
阿云：她每天都看了天。
!wait 1
阿云：我从来不晓得有人在看。

@scene npc_anai_2
阿奶：我今天三缺一。你们快点回来。

@scene npc_dapeng_2
大鹏：哥，今天气色好一点！昨天是水泥色，今天是石灰色。
周逸：你腿不是打篮球扭的吧。
大鹏：谁说篮球了？追公交追的。
周逸：你昨天说的篮球。
大鹏：打着篮球追的公交。
!wait 0.8
大鹏(大笑)：吃乳扇！对了，那个赊账的，九串了。

@scene npc_erge_2
二叔：拍照十块。站进去拍，二十。躺下拍，我跟你拼命。

@scene npc_akun_2
阿坤：阿木回我消息了。
周逸：说什么？
阿坤：一个大拇指。
阿坤：对方正在输入，输入了五分钟。最后发了个大拇指。
`
