// 第一章 风（下关风）
export default String.raw`
@scene ch1_arrive
!set ch 1
!tod noon 0
!wind 1 0 0.6 0
!sat 0.8 0
!muffle 0.55 0
!music erhai
!amb lake
!show driver @car
!turn zhouyi driver
!call erhai_open
!fade in 0.1
!title 第一章 风|下关风
> 导航："您已到达目的地附近。目的地位于您前方三百米，水下。"
!wait 1
周逸(无语)：师傅，这是湖。
师傅：导航叫我停这点嘛。
周逸：我要去的是个铺子，有信慢递。
师傅：定位漂了噶。你这个软件哪家做的？
周逸：……
周逸：我们家。
师傅(大笑)：那你自己修修。古城往西，看见塔，左转。
!move driver @car_door walk
!hide driver
!sfx car_leave
!wait 0.6
（周逸）：定位漂移三点八公里。漂进湖里。提个缺陷，优先级……
（周逸）：低优。没人往湖里送外卖。
> 他掏出登机牌，想核对一下明早的登机口。
!wind 1 0 1.4 0.5
!sfx gust
!call boardingpass_fly
!emote zhouyi !
周逸(惊讶)：哎！
!quest q1_pass 开始 追回登机牌，它往码头那头飞了 @pier#chase1
!set c1_arrive 1

@scene ch1_chase1
!wind 1 0 1.2 0.3
> 登机牌停在栏杆上。周逸伸手。
!wait 0.5
!sfx gust
!call boardingpass_hop
（周逸）：它等我走近了才飞。
（周逸）：这是有反馈机制的。
!quest q1_pass 开始 追回登机牌，它往码头那头飞了 @pier#chase2
!set c1_chase1 1

@scene ch1_chase2
!sfx gust
!call boardingpass_hop
> 又飞了。路过一个钓鱼的大叔，帽子也跟着走了。
钓鱼大叔：今天这风，专门的嘛！
（周逸）：专门的？
!quest q1_pass 开始 追回登机牌，它往码头那头飞了 @pier#ayun
!set c1_chase2 1

@scene ch1_ayun
!wind 1 0 0.8 0.5
!cam focus ayun 13 2
> 码头尽头站着个人，白衣服，打着一把油纸伞。
> 天上一片云都没有。
> 登机牌落在她脚边。她用伞尖轻轻按住了。
!move zhouyi @side walk
!turn zhouyi ayun
!turn ayun zhouyi
!wait 0.8
撑伞的姑娘：这位相公。
!emote zhouyi ?
!turn zhouyi w
!wait 0.45
!turn zhouyi 1.2
> 他左右看了看。左边是湖，右边也是湖。
!turn zhouyi ayun
周逸：……叫我？
撑伞的姑娘：今天，海底看得清么？
周逸：您先把脚下那张纸给我。
撑伞的姑娘：你先看。
? 
* 低头看一眼 -> look
* 我赶时间 -> rush
* 您是景区工作人员吗 -> staff
#rush
撑伞的姑娘(微笑)：我也赶。
撑伞的姑娘：你看嘛，不费工夫的。
!goto look
#staff
撑伞的姑娘：（想了想）……算是。
撑伞的姑娘：很久了，没有领过钱。
（周逸）：志愿者。
!goto look
#look
!turn zhouyi @water
!turn ayun @water
!anim zhouyi think
!cam focus @water 9 1.5
> 水很亮。碎的，一块一块往这边推。
!wait 2
周逸：看不清。反光。
阿云：嗯。
阿云：我也看不清。快了，快了。
!anim zhouyi idle
!turn ayun zhouyi
!turn zhouyi ayun
!cam focus ayun 12 1
> 她把登机牌捡起来，捧到眼前，读得很认真。
阿云：周、逸。安逸的逸？
!wait 0.8
周逸(惊讶)：……对。
（周逸）：十年了。第一次有人不用我解释是哪个逸。
阿云：好名字。
周逸：他们都叫我周一。
阿云：为何？
周逸：因为没人喜欢周一。
阿云：你得罪他了？
周逸：周一不是人。
阿云(惊讶)：你怎么骂他。
!emote zhouyi 汗
? 她叫你什么好？
* 就叫周逸 -> n1
* 周一就行，习惯了 -> n2
* （随她吧） -> n3
#n1
阿云(微笑)：周逸。
!set call_yi 1
!goto name
#n2
阿云：周一。
阿云：……不好听。我先叫着。
!set call_one 1
!goto name
#n3
阿云：那便还叫相公。
周逸：换一个。
阿云：周相公。
周逸：……行。
!set call_xg 1
!goto name
#name
周逸：没下雨，您打什么伞？
阿云：不打就下了。
周逸：什么？
!move ayun -1.85 -25.35 walk direct
!turn ayun zhouyi
阿云：（她把伞往自己这边收了收，很有分寸地离他远了半步）怕滴着你。
（周逸）：……景区的保密话术？
周逸：您在这儿等人？等多久了？
阿云：我来得早。
!wait 0.6
!cam focus @wrist 8 1
!turn ayun -0.7
!anim ayun rub_wrist
!wait 0.9
!turn zhouyi 0.75
!anim zhouyi rub_wrist
> 她抬手揉了揉右手腕。周逸发现自己也正在揉。
!emote zhouyi …
!turn zhouyi ayun
!turn ayun zhouyi
!cam focus ayun 12 1
阿云：你要去的那家铺子，门口有棵树，不要从左边走，左边有人泼水。
周逸：我没说我要去哪家铺子。
阿云：来这里带这样重的包，又不看水的人，都是去找董阿奶的。
阿云(微笑)：一年有好几个。
!wind 1 0 0.3 2
!cam release 1
!move ayun @pier_end walk nowait
> 她转回去看湖。
（周逸）：什么人啊。
（周逸）：……
（周逸）：她长什么样来着？
!set c1_ayun 1
!quest q1_shop 开始 进古城，找到"有信慢递" @shop#town
!save

@scene ch1_nanmen
!tod noon 1
!wind 0.3 0 0.4 0
!music oldtown
!amb crowd
!sfx suitcase_loop
!fade in 1
> 行李箱的轮子压在石板上，哐啷哐啷，半条街都在回头。
!anim zhouyi idle
!wait 0.5
!anim zhouyi listen
> 他戴上了降噪耳机。
!sfx headphone_on
!muffle 0.85 1
!wait 1
!anim zhouyi idle
（周逸）：好了。
大鹏(大笑)：哥！来个乳扇！玫瑰的！刚烤的！
（周逸）：嘴在动。估计是卖东西的。
大鹏：哥？
大鹏：……哥戴耳机呢。
!call hand dapeng rushan 60 keep
!cam focus @dp_cam 11 1.2 nowait
!move dapeng @dp_near walk
!turn dapeng zhouyi
!turn zhouyi dapeng
!anim dapeng point
> 大鹏从摊子后面绕出来。他走路微微有点瘸，不耽误快。他把一片乳扇举到周逸鼻子底下。
周逸：（他摘下一边耳机）不用，谢谢。有信慢递怎么走？
大鹏：直走，第二个巷口，闻见米线味右拐，闻见墨味就到了。
周逸：有没有不用鼻子的版本？
大鹏(大笑)：没有！
!emote dapeng ♪
大鹏：哥，尝一口再走，不要钱。你这脸色，跟我以前的站……跟我以前一个朋友一样。
? 
* 尝一口 -> eat
* 真赶时间 -> no
#eat
!call hand_off dapeng
!anim zhouyi eat
!wait 0.8
大鹏：咋样？
周逸：热的。
大鹏(惊讶)：……没了？
周逸：谢谢。
大鹏(平常)：哥你是真赶时间。
!set ate_rushan 1
!goto end
#no
大鹏：行！回来再吃，我一天都在。
!goto end
#end
!call hand_off dapeng
!cam release 1.2
!move dapeng @dp_home walk nowait
!muffle 0.85 0.5
!quest q1_shop 开始 去有信慢递：直走，第二个巷口右拐 @shop#to_shop
!set c1_nanmen 1

@scene look_shangmen
> 铺子门口一棵冬樱花，开得满满的，粉的。门上一块匾：有信慢递。匾底下贴着红纸：
> "本店不急。急件出门左转，有快递站，也不一定快。"
!set saw_tree 1

@scene ch1_shop
!tod noon 0
!music shop
!amb shop
!show zhouyi @door
!show mao_zhouer @door_in
!cam focus @door_cam 12.5 0
!fade in 1
> 门槛上横着一只猫，睡得很宽。
周逸：让一下。
!wait 1.2
> 猫把一条后腿伸直了，更宽了。
!wait 1.5
> 周逸把行李箱放下，蹲在门口等。
!anim zhouyi sitGround loop
!wait 1.5
!call xm_stop
!turn xiaoman zhouyi
> 柜台后面有人在修一把凳子，扳手停了。
小满：你跨过来嘛。
周逸：它在睡。
小满：它叫周二。它一天睡二十二个钟头，你要等到明天。
周逸：为什么叫周二？
小满(微笑)：比周一强一点。
!wait 0.8
周逸(无语)：……
!call cat_yield
> 猫站起来，走了。走之前在他鞋上踩了一脚。
!cam release 1
!move zhouyi @counter_w walk
!turn zhouyi xiaoman
!turn xiaoman zhouyi
!anim xiaoman idle
> 小满的目光落在他胸口的工牌上，停住了。
!cam focus xiaoman 9 1
小满：快到。南山。
小满：算法策略部。
!wait 1
小满：周、逸。
小满：……真来了啊。
周逸：什么叫真来了？
!anim xiaoman shake
小满：没什么。
!call stool_break
> 她拿扳手往凳子腿上敲了一下。凳子腿断了。
小满(微笑)：欢迎。
!cam release 1
周逸：我来处理一个异常件。订单号七个零带个一，寄件人和收件人都写的我。应该是脏数据，麻烦帮我点个签收，我拍张照就走。
!turn xiaoman @backdoor
小满：阿奶！你的十年来了！
!show anai @backdoor
!move anai @shelf_in walk direct
!anim anai wave
> 一个老太太掀帘子出来，手上全是墨。她先去擦了擦架子最高处的一只小木匣，擦完才看他。
!move anai @counter_in walk direct
!turn anai zhouyi
!turn zhouyi anai
!turn xiaoman zhouyi
阿奶：来了？
周逸：您好，我是——
阿奶：不慌。
!wait 1
!anim anai give
> 她拉开一个抽屉，摸出一封信，搁在柜台上。
!cam focus @letter 7 1.5
!call env_show zhouyi
> 信封黄了，右下角有一块油渍。正面密密麻麻盖着十个戳，一个叠一个：
> 收件人正忙，改日再投。
> 收件人正忙，改日再投。
> 收件人正忙，改日再投。
!wait 1.5
> 寄件人那一栏，是他自己的字。年轻一点，也潦草一点。
周逸：……这是我写的？
阿奶：你问我？
周逸：我什么时候……
（周逸）：十年前。去深圳报到之前，来过一趟大理。跟谁来的？自己。住哪儿？
（周逸）：往上翻。翻不到头。
!call env_hide
!cam release 1
周逸：行。那就是真件。我签。
!anim zhouyi point
!anim anai work
> 阿奶的手按在信上。
!anim anai idle
阿奶：收件要本人签收。
周逸：我就是本人。身份证、工牌、人脸，您挑一个。
阿奶：签收要本人在场。
周逸：我在场。
阿奶：外头今天刮的什么风？
周逸：……西北？
阿奶：门口那棵树，开的什么花？
（周逸）：有树？
? 
* 桃花 -> q1
* 有树？ -> q2
* 您直接说要什么材料吧 -> q3
#q1
小满：十一月。
!goto q
#q2
!turn zhouyi xiaoman
小满：你行李箱现在就靠着它。
!turn zhouyi anai
!goto q
#q3
阿奶：要人。
!goto q
#q
阿奶：最后一个。你刚才在门口，等的是什么？
周逸：猫。
!wait 0.8
> 阿奶看了他一会儿。
阿奶：猫倒是看见了。
阿奶：算你一条腿进来了。你人是来了，魂还在路上，不算在场。
!anim anai pickup
> 她把信收回抽屉。
周逸：阿姨，我们聊一下流程。能不能先签收，后补在场？
阿奶：哪样？
小满：他说先上车后买票。
阿奶：憨包。
周逸：或者我出个授权书，委托我自己……
!turn anai xiaoman
阿奶：小满，拿信。
!turn xiaoman n
!anim xiaoman wave
!wait 1
!turn xiaoman zhouyi
!anim xiaoman give
!turn anai zhouyi
!anim anai shake
> 小满从架子上抽出三封信，又看了看架子最高处的木匣。阿奶摇了一下头。
阿奶：我这铺子有四封信，跟你那封一样，退了十回了。人都在，就是送不到。
阿奶：你把这四封送到，你那封，我给你。
周逸：为什么是我？
阿奶：你不是干这个的？
!wait 1
> 周逸张了张嘴。
周逸：……四单，同城。平均一单四十五分钟，三小时。
!turn zhouyi xiaoman
小满：哈。
周逸：我明早九点的飞机，来得及。
小满(大笑)：哈哈哈哈。
周逸：你笑什么？
小满：没有，我爱笑。
!turn zhouyi anai
!call hand anai bag 3
阿奶：把你那个箱子放下，穿这个。
!call hand_off anai
!call zhouyi_postbag
!sfx cloth
> 一只邮差绿的斜挎包，带子磨得发白。背上去，正好。
!toast 换上了邮包
（周逸）：电脑包还在背上。现在是两份工。
阿奶：这个是小满。她跑腿，你跟着她跑腿。
周逸：您孙女？
小满：她想得美。我是来上班的。
阿奶：上了一年半，修坏我五把凳子。
!turn zhouyi xiaoman
小满：你好呀，周、一。
周逸：你怎么知道他们叫我周一？
!wait 0.6
小满：工牌上写着呢。花名，周一。
!emote xiaoman 汗
阿奶：先吃饭。
!set c1_shop 1
!goto eat
#eat
!fade out 0.8
!wait 0.5
!show zhouyi @table
!show xiaoman @table2
!show anai @table3
!anim zhouyi sit loop
!anim xiaoman sit loop
!anim anai sit loop
!cam focus @tea_cam 11.5 0
!fade in 0.8
> 小院。扒肉饵丝，三大碗，汤上面一层油，撒了葱和薄荷。
!anim zhouyi eat
> 周逸一只手吃，一只手回消息。
!wait 0.8
!anim xiaoman eat
小满：好吃吗？
周逸：热的。
小满：我问好不好吃，你回我温度。
周逸：（他低头看了看碗）……肉的。
!emote anai …
阿奶：他尝不出来。莫问了，吃饱就行。
周逸：我尝得出来，就是在想事。
阿奶：想哪样？
周逸：想三封信的路线。
阿奶：四封。
周逸：架子上只给了三封。
阿奶：第四封你还拿不动。
!wait 0.5
!anim zhouyi idle
!cam focus @wash_cam 11.5 1.2 nowait
!move zhouyi @wash walk
!anim zhouyi work loop
!sfx drip
> 他吃完了，站起来，把自己的碗洗了。顺手把另外两只也洗了，扣好，擦了台面。
!call bowls_off
> 小满看着他，嘴张了一下，又闭上了。
小满：（小声）……烦死了。
周逸：什么？
小满：没什么。你们C座楼下那家肠粉，还开着吗？
!anim zhouyi idle
!turn zhouyi xiaoman
周逸：开着。换老板了，酱油也换了。
!wait 0.8
周逸：你怎么知道我在C座？
小满：工牌背面。
> 周逸翻过工牌。背面夹着一张过期的咖啡券。
!emote xiaoman 汗
!cam release 1.2
!move xiaoman @pr_xm walk nowait
!move anai @pr_an walk nowait
小满：下午教你印甲马！
!set c1_eat 1
!quest q1_print 开始 在小院里跟小满学印甲马 @shop#xiaoman

@scene ch1_print
!tod noon 0.5
!music shop
!cam focus @pr_cam 12.5 1.2 nowait
!move zhouyi @pr_zy walk
!turn zhouyi xiaoman
!turn xiaoman zhouyi
小满：甲马，认得吧？
周逸：打游戏的那个装备？
小满：差不多。木头版子，刷墨，盖纸，刮。印出来烧了，神仙就收到了。
周逸：异步通信。
小满：……
周逸：单向，无回执，不保证送达。
小满：你说话一直这样吗？
周逸：工作日比较严重。
小满：今天礼拜六。
周逸：对啊。
!wait 0.8
!call hand xiaoman brush 2.6
小满：（她把刷子塞给他）刷。
? 
* 有操作手册吗 -> h
* 烧了真的有用？ -> u
#h
小满：有手就行，不用册。
!goto go
#u
小满：你们发出去的那些消息真的有用？
周逸：……有的有。
小满：那就一样。
!goto go
#go
小满：墨要匀，纸不要抖，刮的时候手莫急。这张叫"开路"。收件人魂不在，信送不到，就烧一张，路自己开。
!minigame print
!wait 0.5
!jiama kailu
!equip zhouyi kailu
> 纸揭下来。一匹小马，四条腿都在跑，跑得不太齐。
小满：哟。可以啊。
周逸：第三条腿错版了。
小满：错了才好认。印得一模一样的，神仙分不清是谁寄的。
!wait 0.6
!anim xiaoman work loop
> 她把信、面单、回执理成一摞，在本子上飞快地记。
小满：一号件阿坤，人民路，自提点没有，敲门无应答算C17，打电话不接满三次才能报异常……
周逸：C17？
!emote xiaoman !
小满：什么？
周逸：拒收无应答，C17。那是我们家的内部码。
小满：……谁没点过外卖。
周逸：用户端看不见这个。
!anim xiaoman idle
小满：（她把本子合上了）走不走？天都要黑了。
（周逸）：现在下午两点。
!join xiaoman
!toast 杨小满 加入了
!give kucha 2
!give rushan 2
!set c1_print 1
!quest q1_akun 开始 去人民路，把第一封信给卖唱的阿坤 @oldtown#akun
!tip jiama

@scene ch1_walk
!tod noon 0
!music oldtown
!amb crowd
> 人民路是条下坡路。银器铺子叮叮当当，手鼓店咚咚咚咚，卖鲜花饼的敲着铁皮，每一家都想先被听见。
!cam focus @wk2 12.5 1.4 nowait
!move xiaoman @wk1 walk nowait
!move zhouyi @wk2 walk nowait
> 周逸戴着耳机，走在正中间。
!turn xiaoman zhouyi
!turn zhouyi xiaoman
小满：你把那个摘了。
周逸：我听得见。它有通透模式。
小满：我刚才说你头发上有只虫。
!turn xiaoman zhouyi
!turn zhouyi xiaoman
周逸：听见了。
!wait 1
周逸：……有虫？
小满：飞走半天了。
!wait 0.6
> 一家店门口立着块牌子：来都来了。隔壁那家也立着一块：来都来了，进来坐坐。
周逸：第二家转化率高。
小满：为什么？
周逸：多了一个动作指令。
小满：第一家是我表嫂开的。第二家也是。
!wait 0.6
周逸：……她在做对照实验？
小满：她写错了一块，舍不得扔。
!wait 0.6
!cam focus @dj_cam 11 1.2 nowait
!move xiaoman @dj1 walk nowait
!move zhouyi @dj2 walk
!turn npc_dajie xiaoman
!call hand npc_dajie erkuai
> 路边有个大姐在烤饵块，拿竹片抹酱，抹得很厚。小满走过去，还没开口，大姐已经夹了一个给她。
!anim xiaoman eat
大姐：小满，这个是谁？
小满：收件人。
大姐：噢——瘦的嘛。
!turn npc_dajie zhouyi
!call hand npc_dajie erkuai
> 大姐又抹了一层酱，塞给周逸。
!anim zhouyi eat
大姐：送到哪一步了？
小满：人到了。
大姐：那还早。
!tod golden 40
!wait 0.8
!turn zhouyi xiaoman
!turn xiaoman zhouyi
周逸：你们这儿，都知道"在场"这回事？
小满：我阿奶在这条街上念了半辈子，狗都知道。
!set c1_walk 1

@scene ch1_akun
!tod golden 10
!music none
!move xiaoman @ak_xm walk nowait
!move zhouyi @ak_zy walk nowait
!cam focus @ak_cam 11.5 1.4 nowait
!turn akun s
> 人民路中段。一把吉他，一个音箱，一张塑封的歌单：三首歌，三个价钱，都是三十。
阿坤：点歌扫码，三十块一首。
周逸：阿坤？你的信。
阿坤：三十一首。
周逸：不点歌，送信。有信慢递。
小满：坤哥，我，小满。
阿坤：（他摘下一只监听耳机）哦，小满。你阿奶让你来催房租？
小满：她早不要你那份了。信。
!anim xiaoman give
> 阿坤看了一眼信封上的字，手没有伸过来。
!wait 1.2
阿坤：这人搬走了。
周逸：你不就是阿坤？
阿坤：我是卖唱的阿坤。这信给写歌那个的。
阿坤：他搬走五年了。
周逸：搬哪儿了，方便留个地址吗？
阿坤(微笑)：你这个人还挺负责。
阿坤：没留。
!wait 0.8
路人：老板，《小城慢慢》！
阿坤：好嘞。
!sfx guitar_loop
> 前奏响起来，跟刚才在街口听见的一模一样。连中间那声"大理的朋友你们好吗"的停顿都一样。
周逸：他唱歌的时候没在听。
小满：你怎么知道？你戴着耳机呢。
周逸：他耳机里放的是计时器。我刚才看见屏幕了。三分四十秒，到点收尾。
!wait 1
小满：……你眼睛倒是好使。
周逸：职业习惯。
小满：那这个，按你们的职业，怎么弄？
周逸：连续三次投递失败，退回寄件人。
小满：退了十回了。
!wait 1
周逸：那就是地址错了。
小满：地址没错。人不在。
!turn xiaoman zhouyi
!anim xiaoman give
> 她从包里抽出那张印歪了的小马。
小满：走，找个没人的巷子。
!set c1_akun 1
!goto burn
#burn
!fade out 0.8
!show zhouyi @alley1
!show xiaoman @alley2
!cam focus @alley_cam 12 0.01
!tod dusk 0
!fade in 1
> 背街的小巷。墙头挂着一盏灯笼。
周逸：古城里能动明火？
小满：我们有证。消防的，八八年发的。
周逸：过期了吧。
小满：你把信拿好，挨着火。心里想着收件人。
周逸：想他什么？
小满：你随便想。
（周逸）：三分四十秒。
!anim xiaoman cast
!sfx match
!call burn_jiama
!wait 1
> 纸灰没有往上飘，往墙里飘。
> 墙上起了褶子，像一张纸被人从中间折了一下。
周逸(惊讶)：……这是投影？
小满：你往前走一步就知道了。
周逸：有没有免责声明？
小满：有。
!anim xiaoman point
!sfx paper_big
!fade out 0.6
小满：免责。
!set c1_kailu 1
!map maze_wind start

@scene ch1_maze_in
!tod paper:风 0
!music maze_wind
!muffle 0.6 0
!wind 1 0 0.5 0
!fade in 1.2
!title 纸境|循环巷
> 还是那条巷子。灯笼是画的，墙是画的，月亮是一个圆圆的戳。
!move xiaoman -20.1 51.3 walk nowait
!move zhouyi @wall_in walk
!anim zhouyi point
!wait 0.4
周逸：（他摸了摸墙）纸。
!turn zhouyi xiaoman
!turn xiaoman zhouyi
周逸：我是不是还在飞机上？
小满：你掐自己一下。
周逸：（掐了）……
周逸：疼。但我工作的时候也这样。
小满：听好。这是阿坤的心里头，他把自己绕丢了。路上那些纸片人，都是缠着他的东西，打散就行，打不坏的。
周逸：你来过几次？
小满：阿奶带我来过两回。
周逸：那它的规则是什么？
小满：不知道。每个人的不一样。
周逸：没有文档。
小满：没有。
!wait 0.6
周逸：好吧。右手贴墙，一直走。理论上，所有迷宫都能出去。
小满：你们这些人真的好爱说理论上。
!set c1_maze_in 1
!quest q1_maze 开始 走出循环巷，找到阿坤 @maze_wind

@scene ch1_maze_couple
> 一男一女两个纸片人站在路中间，举着手机。
纸片男：再来一张。
纸片女：刚才那张我闭眼了。
纸片男：来都来了。
纸片女：来都来了。
周逸：麻烦让一下。
纸片男：帮我们拍张照吧。
? 
* 帮他们拍 -> pai
* 绕过去 -> rao
#pai
!anim zhouyi phone
!sfx shutter
> 取景框里只有两个手机壳。
周逸：好了。
纸片女：我闭眼了吗？
周逸：你没有眼睛。
纸片女：……那正好，不用修了。
!stamp stamp_laidou
!goto end
#rao
> 他们绕过去了。
#end
!set c1_maze_couple 1

@scene ch1_maze_again
// 再走一圈，又遇见他们。绕回来这件事让玩家自己先看见，再由台词说破
纸片男：再来一张。
纸片女：刚才那张我闭眼了。
!emote zhouyi ?
!wait 0.6
小满(无语)：……周一。
周逸：嗯。
小满：你那个右手贴墙。
周逸：理论上。
!call look_lantern
周逸：我们第三次看见这盏灯笼了。
小满：你怎么知道是同一盏？
周逸：左下角错版了，跟你教我印的那匹马一个毛病。
!cam release 1
!set c1_maze_again 1

@scene ch1_maze_ayun
!wind 1 0 1.0 1
!sfx gust
> 灯笼一下子全歪向同一边。
> 前面拐角，一把油纸伞。
!call ayun_near
周逸(惊讶)：是你？
阿云：是我。
小满：你好你好，我叫杨小满，慢递铺的。你是？
阿云：你上回也这么说。
小满：上回？
阿云：去年立冬。还有今年立冬。
!emote xiaoman ?
周逸：等等，你怎么进来的？这不是得烧纸吗？
阿云：窗户开着，我就进来了。
（周逸）：哪来的窗户。
阿云：你们走反了。
周逸：我们没有方向，走的是右手法则。
阿云：你们顺着风走的。
!wait 0.8
!anim ayun point
> 她抬手指指灯笼。灯笼歪向他们来的那一头。
阿云：顺着风好走，好走就又回来了。风从哪里进来，哪里才有口子。
小满：要顶着风走？
阿云：我一直都是顶着的。
!cam focus ayun 9 0.8
!anim ayun rub_wrist
阿云：也没有很难。就是费手。
周逸：费手？
阿云：你们快去。我还要……
!wait 0.5
阿云：（她看着周逸包里露出来的一角乳扇）那是什么？
周逸：……乳扇。
? 
* 给她 -> give
* 换她带路 -> trade
#give
!take rushan 1
!anim ayun eat
!goto ate
#trade
阿云(平常)：好。
!take rushan 1
> 她答应得非常快。
!goto ate
#ate
!wait 1.2
!wind 1 0 1.8 0.2
!sfx gust
阿云(惊讶)：甜的。
!wind 1 0 0.8 1
小满：哎哟，风怎么突然……
阿云：甜的呀。
> 她又吃了一口，吃得很严肃。
!join ayun
!toast 阿云 暂时同行
!toast 看灯笼和布幌往哪边歪，逆着风走
!set c1_maze_ayun 1
!quest q1_maze 开始 逆着风走，找到阿坤 @maze_wind

@scene ch1_maze_fan
!cam focus @fan_cam 11.5 1.2 nowait
!move zhouyi @fan_zy walk nowait
> 巷子拐角摆着一排小板凳，纸糊的。都空着，只有最后一张上坐着个纸片姑娘，抱着膝盖。
周逸：您在这儿等人？
纸片听众：嘘。等副歌。
> 远处飘过来半句"大理的朋友你们好吗"。
纸片听众：不是这首。
!wait 1
纸片听众：五年前，有天晚上下小雨，人都走光了，他以为没人，哼过一首没有词的。
纸片听众：我蹲在那边屋檐底下系鞋带。我系了七分钟。
!wait 1
小满：你没跟他说？
纸片听众：我怕我一站起来，他就停了。
!wait 1.5
> 她从怀里掏出一张点歌单，三十块钱，叠得整整齐齐。歌名那一栏，写的是"那天那首"。
纸片听众：我来过四回。他说歌单上没有。
!wait 1
? 
* 替她带进去 -> take
* "你再等等，今晚可能有。" -> wait
#take
!set fan_note 1
周逸：我带给他。
!goto fin
#wait
!set fan_wait 1
纸片听众：我等的。我鞋带长。
#fin
!set c1_maze_fan 1

@scene ch1_maze_band
!cam focus @stage_cam 11 1.3 nowait
> 一个纸做的小舞台。两个纸片人，一个抱吉他，一个坐在鼓后面。
纸片阿坤：再等我两天。
纸片阿木：棚都订了。
纸片阿坤：词就差一点了。快了快了。
纸片阿木：你先哼着，我把鼓垫上。
纸片阿坤：哼的不算。写完再说。
纸片阿木：……那等你词写完，我再打。
!wait 0.6
纸片阿木：那我回楚雄了。
纸片阿坤：再等我两天。
!wait 1
> 舞台转了一圈，从头开始。
!call band_turn
纸片阿坤：再等我两天。
> 第二遍，鼓后面没有人。
纸片阿坤：词就差一点了。快了快了。
!wait 1.5
!emote ayun …
阿云：他说快了。
小满：说快了的都没快过。
!wait 0.8
> 周逸和阿云谁也没接话。
!set c1_maze_band 1

@scene ch1_boss_pre
!wind 1 0 1.5 1
!music none
!cam focus @boss 14 1.5
> 巷子的尽头，没有墙了。一台喇叭那么高的留声机，身上糊满了点歌单。阿坤坐在喇叭里，抱着吉他，嘴一张一合。
留声机：大理的朋友，你们好吗。
周逸：阿坤！
阿坤：三十一首。
小满：坤哥，回家了！
阿坤：三十一首。
周逸：（他掏出钱包）我点一首。
!wait 0.6
阿坤：唱哪首？
!if fan_note fn
周逸：没写完的那首。
!goto bx
#fn
> 周逸把那张点歌单递上去。阿坤念出来。
阿坤："那天那首。"
#bx
!wait 1.5
!sfx record_scratch
> 所有的点歌单一起翻了个面。背面也是点歌单。
留声机：没有这首歌。
留声机：没有这首歌。没有这首歌。没有这首歌。
阿云：他生气了。
周逸：他害怕了。
!cam release 0.5
!set c1_boss_pre 1
!battle boss_xunhuan
!goto post
#post
!tod paper:风 0
!music none
> 点歌单一张一张往下掉。最底下压着一张手写的，墨都淡了。
> "副歌那里可以不唱词。哼就行。"
!wait 1.5
!cam focus @boss 14 1.6 nowait
> 喇叭里，阿坤抬起头。他好像听见了什么，侧过耳朵。
阿坤：……谁在外面？
周逸：送信的。
!wait 1
阿坤：哦。
阿坤：进来吧。
!fade out 1.2
!leave ayun
!set c1_boss 1
!map oldtown akun_night

@scene ch1_letter
!tod night 0
!amb night_street
!wind 0.2 0 0.2 0
!show akun @akun_seat
!anim akun sit loop
!show xiaoman @akun_xm
!cam focus @akun_cam 12.5 0
!call hand akun letter 600 keep
!fade in 1.5
> 人民路。人少了，摊子收了一半。阿坤坐在音箱上，信在他手里。
!wait 1
阿坤：是阿木的字。以前给我打鼓的。
阿坤：他肯定骂我。
小满：你拆嘛。
阿坤：棚费我自己赔的，没让他出。
阿坤：就跟他说，等我两天。五年了。
阿坤：你们说他会写几页？
周逸：一页。很薄，超不过二十克。
!wait 1
> 阿坤拆开了。
!letter akun
!wait 1.5
!call hand_off akun
!anim akun typing loop
> 阿坤的手指在琴箱上敲起来。敲到第三下，空了一下。
> 又敲了一遍，还是空那一下。
!anim akun sit loop
阿坤：（他笑了一声）瓷砖七折。
!anim akun cry
!wait 2
小满：坤哥……
阿坤：他打鼓从来不等人。就这一下，他每回都等我。我一直以为是他打慢了。
!wait 1.5
!anim akun sit loop
!turn akun zhouyi
阿坤：（他抬起头，看周逸）你。会打鼓吗？
周逸：不会。
阿坤：会数数吧？
周逸：……会。
!call hand akun none
!call drum_on
> 一只手鼓塞进他怀里。
阿坤：我敲一遍给你。
!call akun_demo
阿坤：空的那下，千万别填。
!emote zhouyi 汗
周逸：填了会怎么样？
阿坤：我没气了。
阿坤：副歌最后还有一回，要空很久。你就停着，等我。
!set c1_letter 1
!goto song
#song
!wait 0.5
!move akun @stage walk
!anim akun strum loop
!cam focus @akun_cam 13.5 1.2
阿坤：各位，不好意思。今天最后一首，不收钱。没名字，词也没写完。
路人：老板，《小城慢慢》！
阿坤(微笑)：卖完了。
!muffle 0.3 6
!minigame akun
!anim akun sing loop
!wait 0.5
> 副歌那里，阿坤没有词，就哼。哼着哼着，唱出了声。
> 唱到第二遍，整条街都会了。
> 空的那一下，谁也没出声，都在等他。
> 对面屋檐底下蹲着个姑娘，在系鞋带。系好了，拆开，又系了一遍。
!wait 1
> 周逸发现自己戴着耳机。
!anim zhouyi nod
!sfx headphone_off
!muffle 0 3
!call sound_returns
!wait 3
> 有人在笑。有人在洗碗。远处有一条狗，近处有一双拖鞋。
> 风从街口进来，把布幌子一面一面翻过去，每一面的声音都不一样。
!wait 2.5
（周逸）：……
（周逸）：一直这么吵吗。
!wait 1.5
!turn xiaoman zhouyi
!turn zhouyi xiaoman
小满：你怎么了？
周逸：没事。
周逸：你刚才说话，尾音是往上走的。
小满：……我一直这样啊。
周逸：我不知道。
!wait 1
!turn zhouyi akun
!turn xiaoman akun
!turn akun zhouyi
阿坤：哥们儿，鼓打得可以。漏了两下，不过漏得挺诚恳。
阿坤：你帮我想个名字吧，这歌。
? 给这首歌起个名字
* 《等风停》 -> s1
* 《米线坨了》 -> s2
* 《瓷砖七折》 -> s3
#s1
!set song_name 1
!set song 等风停
阿坤：等风停……下关的风不停的。
阿坤：行。就叫这个。
!goto rec
#s2
!set song_name 2
!set song 米线坨了
阿坤(大笑)：米线坨了！
阿坤：第二段正好有这句。你听词了。
!goto rec
#s3
!set song_name 3
!set song 瓷砖七折
阿坤(大笑)：他听了得跟我收版权费。
阿坤：行，就这个。
!goto rec
#rec
!call drum_off
!anim akun idle
!wait 0.6
!anim xiaoman give
小满：坤哥，签个字。写"收到"。
> 阿坤接过笔，写了两个字，又在后面画了一个休止符。
!receipt akun
!sfx stamp
!add delivered 1
!stamp stamp_akun
!jiama fengbo
阿坤：小满，跟阿奶说，写歌那个，搬回来了。
阿坤：房租还是不交啊。
!set c1_song 1
!quest q1_tea 开始 回慢递铺交回执 @shop#to_shop
!tip map
!save

@scene ch1_tea
!tod night 0
!music shop_night
!amb crickets
!show zhouyi @table
!show xiaoman @table2
!show anai @table3
!anim xiaoman sit loop
!anim anai sit loop
!cam focus @tea_cam 13 0
!fade in 1
> 小院里点着一盏灯。炭炉上架着个小砂罐，茶叶在里头跳。
!anim zhouyi sit loop
阿奶：听见了？
周逸：听见什么？
阿奶：你说听见什么。
!wait 1
> 罐子里嗞啦一声。墙外有人骑车过去，铃响了两下，第二下轻一点。
周逸：……听见了。
阿奶：喝茶。
!turn anai zhouyi
!call hand anai cup
> 一只牛眼那么大的盅子，浅浅一口，黑的。
!turn anai s
小满：阿奶以前送信，一天三道，走到山顶还能骂人，靠的就是这个。
阿奶：走到山顶哪个骂人。没有力气。下山才骂。
!wait 1
阿奶：有一年雪大，我背一封信上去，走了两天。那家就一个老头，信是他弟弟写的，就问他家的狗还在不在。
周逸：两天，就为一条狗？
阿奶：他蹲在门口，念给狗听。念了三遍。
!wait 1.5
阿奶：我在旁边烤火。那个火，我现在还觉得暖。
!wait 1
小满：头道茶，苦的。慢点啊，我第一次喝——
!anim zhouyi drink
> 他一口干了。
小满：……脸皱了三天。
!wait 1.5
周逸：嗯。
小满(惊讶)：不苦？
周逸：热的。
!wait 1
!emote xiaoman …
阿奶：莫急。他耳朵才回来，舌头还没到。
周逸：阿奶，您白天说我魂在路上。具体丢了什么，有清单吗？
阿奶：四样。
阿奶：听见。看见。睡着。惦记。
周逸：我睡得着。
阿奶：你昨晚睡几点？
周逸：……
周逸：剩下的能不能并行处理？
阿奶：憨包。
!move anai @shelf_in walk nowait
!wait 0.8
> 她起身，又去擦架子最高处那只小木匣。
（周逸）：一单，用时九小时十一分。还剩三单。
（周逸）：明早九点的飞机。
!wait 1
> 他掏出手机，划了两下。
!anim zhouyi phone
小满：干吗呢？
周逸：改签。预估有误，我修正一下排期。
小满：哈。改到什么时候？
周逸：后天。最晚后天。
!ticket 周一 09:00　大理 → 深圳（改签 1 次，手续费 210 元）
小满：后天哪够。
周逸：够。今天是学习成本。
!sfx phone_buzz
> 老K：红的那个关了没
> 周逸：快了快了，就差一点
!set c1_tea 1
!quest q1_night 开始 睡不着。去才村码头走走 @pier
!goto bed
#bed
!move anai @tea_back walk
!turn anai zhouyi
!turn zhouyi anai
阿奶：阁楼给你铺好了。
周逸：谢谢阿奶。
!wait 0.8
!fade out 1.2
!wait 1
> 01:20。
> 02:05。
> 02:48。
> 楼板底下，有人在洗牌，压着嗓子说话。
> 小满：阿奶，他怎么不像啊。
> 阿奶：不像哪样？
> 小满：……不像我想的那样。
> 阿奶：你想的哪样？
!wait 1
> 小满：没什么。碰。
（周逸）：阁楼上能听见所有的声音。这是好事吗。
!map pier night

@scene ch1_night
!tod moon 0
!music erhai_night
!amb lake_night
!wind 1 0 0.7 0
!hide xiaoman
!show ayun @pier_end
!move zhouyi -2.9 -21.6 tp
!turn zhouyi n
!wait 0.3
!fade in 1.5
> 码头尽头，伞还在那里。
周逸：你不用回家？
阿云：再吹一会儿。
周逸：吹什么？
阿云：吹风。
（周逸）：也行。
!move zhouyi @bench walk
!anim zhouyi sit loop
周逸：坐吗？
阿云：不坐。坐下就不想起来了。
!wait 1.5
!cam focus @moonw 15 3 nowait
> 月亮在水里，被推得一截一截的。
!wait 1.2
!cam focus @nt1 10.5 1.6 nowait
!sfx phone_buzz
> 老K：预计几点
!anim zhouyi phone
> 周逸：快了快了
阿云：你也在等水开？
周逸：等什么？
阿云：水开。
周逸：……不是，我在等一个工单关掉。你烧水了？
!wait 1
!anim ayun point
阿云：吹开。（她朝湖面抬了抬下巴）只差一点了。前几日，那边，开了这样宽一条缝。
!turn ayun -0.8
!call hand ayun none
> 她比了一下，两根手指的宽度。
!turn ayun n
周逸：那离湖底还有多少？
阿云：很多。
!wait 1.2
阿云：不过快了。
（周逸）：……这话我刚打出去。
!cam focus @nt1 7.6 1.2
!turn ayun -0.8
!anim ayun rub_wrist
> 她揉了揉右手腕。
周逸：你手怎么了？
!anim zhouyi rub_wrist
阿云：老毛病。你呢？
> 周逸低头。他自己的右手也握着自己的手腕。
周逸：鼠标手。
阿云：（她肃然起敬）你还养这个。
!emote zhouyi 汗
? 
* 跟她解释鼠标 -> mouse
* 不解释了 -> skip
#mouse
周逸：一个工具，手放上去，一天点几千下。
阿云：点了会怎样？
周逸：外卖快一点。
阿云：快了的那一点，给谁？
!wait 1.5
周逸：……
周逸：没人问过这个。
!set mouse_talk 1
!goto after
#skip
> 她郑重地点了点头，没有追问。
!goto after
#after
!wait 1.5
!turn ayun n
!cam focus @moonw 17 4 nowait
周逸：我上班的地方也能看见海。
阿云：那海底看得清么？
周逸：……没去看过。二十分钟的路。
阿云：（她很体谅）你也忙。
!wait 1.5
!cam focus @nt1 10 1.6 nowait
阿云：你今天那个鼓，我听见了。
周逸：你在街上？
!turn ayun -0.8
阿云：我在上头。
!anim ayun wave
> 她指了指天，又觉得不妥，改指了指屋顶。
!turn ayun n
阿云：中间空一下，那里最好。
周逸：阿坤说那是换气的。
阿云：换气。
!wait 1.5
> 她把这两个字小声念了一遍。
!wait 1
!sfx phone_buzz
> 妈妈：吃饭了吗
!anim zhouyi phone
!wait 1.5
> 周逸：吃了。饵丝。
> 妈妈：什么丝
!wait 1
> 他抬起头想说句什么。伞下的人看着湖。
（周逸）：……奇怪。我刚才还看着她的脸。
阿云：怎么了？
周逸：没事。
周逸：我记人挺准的，一般。
阿云(微笑)：不打紧。都这样。
!cam pull 1 4
!wait 3
!fade out 2
!set c1_done 1
!add talk_ayun 1
!save
!map shop morning

@scene data_akun
// 小游戏字幕，"> 小节 词"。副歌没有词，阿坤哼着哼着唱出声
> 4 下关的风　吹了一整夜
> 6 吹翻谁家晾着的蓝
> 8 你说等等　等风停了就走
> 10 我说好啊　反正也不急
> 12 啦——
> 16 啦——啦——
> 20 米线坨了　你还没来
> 22 那我先坐下　你慢慢来
> 24 （整条街）啦——
> 28 （整条街）啦——啦——

@scene lyric_song
// 主题曲完整歌词（片尾字幕用）。副歌第二行后面"（空）"= 换气那一下
> 下关的风吹了一整夜
> 吹翻谁家晾着的蓝
> 你说等等，等风停了就走
> 我说好啊，反正也不急
> 等风停　等到茶都凉
> 等风停　（空）　等到米线坨了
> 等风停　你先坐下来
> 啦啦啦　（空）　啦啦啦啦
> 苍山顶上谁还没睡
> 灯也不关，窗也不关
> 你说快了，快了，就差一点
> 我说嗯，我给你留着门
> 等风停　等到月亮偏
> 等风停　（空）　等到猫都困了
> 等风停　你先坐下来
> 坐到忘了　在等哪一阵风

@scene npc_dapeng_1
!if m_dp1 again
大鹏(大笑)：哥！回来啦！
周逸：你腿怎么了？
大鹏：哦这个，打篮球扭的。投三分，帅，落地没落好。
周逸：……你这个走法不像脚踝。
大鹏：哥你还懂这个。乳扇吃不吃？玫瑰的，原味的，还有巧克力的，巧克力的我不推荐，但年轻人爱点。
!wait 0.5
大鹏：对了，你见没见着一个人，在我这儿赊了三串。
周逸：长什么样？
大鹏：（他想了很久）……白的？
!emote dapeng ?
大鹏：怪了。我记账从来记脸。
!set m_dp1 1
!end
#again
大鹏：哥，那三串变五串了。我还是没看清是谁。

@scene npc_anai_1
!if c1_song late
!if c1_print mid
阿奶：吃完了就去干活。
!end
#mid
> 阿奶在刻版子，刻的是一匹马。旁边那只小木匣被她擦得发亮。
周逸：阿奶，那匣子里是什么？
阿奶：信。
周逸：给谁的？
阿奶：晓得给谁，还放在这儿？
!end
#late
阿奶：茶要凉了。

@scene npc_xiaoman_1
!if c1_print b
小满：墨在缸里，纸在架上，手在你身上。来嘛。
!end
#b
!if c1_akun c
小满：阿坤下午都在人民路中间，你听见"大理的朋友你们好吗"就是他。
!end
#c
小满：走嘛，愣着干吗。

@scene npc_akun_1
!if c1_song sung
阿坤：三十一首。……哎是你。你站着听，不收钱，别往前凑。
!end
#sung
阿坤：我在给第三段填词。
阿坤：不急。填不出来就哼。

@scene npc_ayun_1
阿云：你忙你的。我看着水。

@scene npc_xiezhen_1
摄影师：新娘子，看我，看远方，看我，笑，不要笑到牙。
新娘：我看远方还是看你？
摄影师：看我身后的远方。
（周逸）：需求冲突。

@scene npc_nanmen_dashu
大叔：小伙子，你说这个城门是古的吧？
周逸：应该是。
大叔：我也觉得是。可我又看见一根网线。
`
