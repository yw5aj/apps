// 第四章 月（洱海月）
export default String.raw`
@scene ch4_down
!set ch 4
!tod overcast 0
!wind 0 0 0 0
!music nowind
!amb still
!fade in 1.5
!title 第四章 月|洱海月
> 古城。布幌子直直地垂着。炊烟升起来，升到屋檐那么高，不知道该往哪儿去，就停在那儿。
周逸：（他在街口站了一会儿）……好安静。
> 他想起自己有一副降噪耳机。在包里。他没有往外拿。
路人：今天拍照好看！头发一点都不乱！
另一个路人：就是有点闷。
路人：嗯。有点闷。
!wait 1
!call pass_through
> 阿云走在他后面半步。有人从她身上走了过去，说了句"不好意思"，自己也愣了一下，不知道在跟谁说。
!call ayun_fade2
!turn zhouyi ayun
!turn ayun zhouyi
阿云：我去看看水。
周逸：你一个人行吗？
阿云：我一直一个人的呀。
!wait 1
!move ayun @down_go walk
!leave ayun
!set c4_down 1
!quest q4_dapeng 开始 去找烤乳扇的大鹏 @oldtown#dapeng

@scene ch4_street
!cam focus @st_kid 9.5 1.6 nowait
> 没有风的第二天。巷口的小孩举着纸风车，站着等。
小孩：它坏了。
> 他把风车还给他妈妈，换了一只手，接着等。
!wait 1.5
!cam focus @st_comb 9.5 1.6 nowait
> 卖梳子的在扇扇子。隔壁卖扇子的在旁边看着，算了算，没有高兴起来。
卖扇子的：多卖了十一把。
卖梳子的：那你叹什么气？
卖扇子的：不晓得。就是想叹一口，它好像也飘不走。
!wait 1.5
!cam focus @st_barber 9.5 2.4 nowait
> 剃头铺的老师傅坐在门口。
剃头师傅：我剃了五十年，碎头发都是风帮我扫的。我现在才晓得它还干这个。
!cam release 1.6
!set c4_street 1

@scene ch4_dapeng
!music none
!move zhouyi @dp_stand walk
!turn zhouyi dapeng
!turn dapeng zhouyi
!cam focus @dp_cam 8.2 2.2 nowait
> 大鹏的炉子冒着烟。没有风，烟全在他自己脸上。
大鹏：哥！咳咳。回来了。
大鹏：小满跟你说了吧。
周逸：嗯。
大鹏：她就那样，记账。我的事她比我记得清楚。
> 周逸站在摊子前面。他在山上想了一路，想好了三种开头。
!wait 2
周逸：……哪条腿？
大鹏：左边。这条。阴天提前半天就知道，比手机准。
大鹏：这两天没风，它也不知道该咋办，一会儿酸一会儿不酸的。
!wait 1
!call dp_stool
> 大鹏从摊子底下勾出一张小板凳，拿脚推过来。
大鹏：坐。站着我看着累。
!move zhouyi @dapeng_stool walk direct
!anim zhouyi sit loop
!wait 1
大鹏：我那会儿躺着没事，就想，写这个系统的人，他自己点的外卖，几分钟到？
!wait 2
周逸：……我吃食堂。
!wait 1.5
!anim dapeng laugh loop
大鹏(大笑)：哈哈哈哈哈！
大鹏：食堂！哈哈哈哈，我想了半年，我就没想到食堂！
> 他笑得直拍大腿，拍的是右边那条。
!wait 2
!anim dapeng idle
周逸：那单酸菜鱼。
大鹏：嗯？
周逸：是我们组点的。十九楼。
!wait 2
> 大鹏手里的筷子停了一下，又接着翻。
大鹏：哦——备注写着，"在开会，别打电话，放门口"。
周逸：嗯。
大鹏：你们后来吃上没有？
!wait 2.5
周逸：没有。
大鹏：可惜了。那家好吃。
大鹏：洒了我一身，我躺那儿还在想，这汤怎么这么香。
!wait 3
!move dapeng @dp_give walk
!turn dapeng zhouyi
!call hand dapeng rushan 2.4
> 周逸低着头。大鹏把一串烤好的乳扇塞进他手里。玫瑰的。
!anim zhouyi eat
!wait 2
大鹏：咋样？
!wait 1.5
周逸：甜的。外面有点焦，焦的那块最好。
大鹏(微笑)：哎。这才像话。
!wait 1.5
周逸：你跟我讲讲那个路口。
大鹏：哪个？
周逸：都讲讲。你跑过的，每一个。
!wait 1
> 大鹏把围裙解下来，擦了擦手，眼睛亮了。
大鹏：那你算问着人了。
!set c4_dapeng 1
!goto ch4_map

@scene ch4_map
!tod golden 14
!turn dapeng zhouyi
!call redlight_map_open
> 一张包乳扇的油纸，铺在两张板凳中间。大鹏讲，周逸画。
大鹏：从我们棚子出来，科苑路，左转。第一个灯，四十秒。这个不用等，它跟下一个是联动的。
大鹏：学府路口，五十五。对面有个阿伯卖甘蔗，他一收摊，就是十点整。
周逸：甘蔗。
> 周逸在路口旁边画了一根甘蔗。
大鹏：高新南四道，三十五，但是出来的车多，要看，不能抢。
大鹏：然后就是深南大道。
!wait 1
大鹏：七十八。
!wait 1.5
周逸：我在那边十年了。
大鹏：没等过？
周逸：我坐地铁。地铁没有红灯。
!wait 1.5
大鹏：等灯的时候，其实挺好的。你往两边看，全是我们的人，黄的蓝的绿的，都停在那儿。有人啃包子，有人给家里发语音。灯一绿，哗，都走了。
大鹏：七十八秒，能听完一条我妈的语音。
!wait 2
> 天慢慢暗下来。油纸不够大了，又接了一张。
!fade out 0.8
!tod dusk 0
!fade in 0.8
> 四十一个路口。每一个旁边，都有一个小小的数。
周逸：我加一下。
> 他在纸边上列了个竖式。算完，又从头算了一遍。又算了一遍。
!wait 2.5
大鹏：算错了？
周逸：没有。
周逸：平均一单，等灯五十八秒。
!wait 1.5
周逸：我们三期，要再快一分钟。找了半年，找不到还能从哪儿省。
!wait 2
周逸：早就省掉了。从第一天起，就没算。
!wait 3
> 大鹏凑过来，看着那个数。
大鹏：五十八秒。
大鹏：这是我的啊。
周逸：……嗯。
!wait 1.5
大鹏(微笑)：那你还我。
!wait 2.5
周逸：好。
!call redlight_map_close
!set c4_map 1
!quest q4_dapeng 完成
!quest q4_xiaoman 开始 小满在慢递铺后院修车，去找她 @shop#to_shop

@scene ch4_xiaoman
!tod night 0
!music none
!amb crickets
!show zhouyi @fix0
!show xiaoman @fix2
!anim xiaoman sitGround loop
!cam focus @fix_cam 12.5 0
!fade in 1
> 后院。风火轮四脚朝天。小满坐在地上，满手机油，头也不抬。
!wait 1.5
!move zhouyi @fix1 walk
!anim zhouyi sitGround loop
!call oilmap_down
> 周逸把那张油纸铺在地上，四个角压上：扳手，螺丝盒，半块砖，周二。
> 周二叫了一声，没有走。
!wait 2
周逸：第二页第三行。
小满：什么？
周逸：你写深南大道那个口，七十五秒。大鹏说七十八。
!wait 1.5
> 小满瞟了一眼油纸。
小满：……七十八。我写的时候在气头上。
!call hand zhouyi page 4
> 周逸从包里把那三页纸拿出来，在"七十五"旁边改了一笔。
!wait 1.5
小满：你还给我改错别字。
周逸：错别字有四个，我没改。
周逸：……保安真以为你要偷井盖？
小满：他后来还给我搬了张凳子。
!wait 2
> 她拿扳手拧了两下，停下来，伸长脖子看。
小满：这儿不对。
周逸：哪儿？
小满：科苑路这个，早上七点半到九点，是六十五。学校门口，有个交警手动按的。
!move xiaoman @fix3 walk direct
!anim xiaoman point
> 她爬过来，手指头点在纸上，点出一个油印子。
小满：还有这儿。这儿下雨积水，要绕，绕过去多一个灯。
周逸：几秒？
小满：四十五。你写，雨天。
周逸：雨天。
!wait 1.5
小满：这个路口的灯坏过两个月，我们打了八次电话。
周逸：修好了没有？
小满：修好了。修好那天，站里那个老陈，专门绕过去等了一次。
!wait 2
!move zhouyi @fix4 walk direct
!anim zhouyi sitGround loop
> 油纸上的字越来越多。两个人越挪越近，谁也没发现。
!wait 2
小满：你别以为画张图就完了。
周逸：没完。
周逸：要写文档，过评审，老K不会同意。他不同意我就再写一版。灰度，看数据，数据肯定不好看，超时率会涨。再吵一轮。
周逸：最快两个月。
!wait 1.5
小满：你还要回去啊。
周逸：不回去谁改。
!wait 2.5
小满：……哈。
> 她把脸扭过去，用手背蹭了一下鼻子。鼻子黑了一块。
!wait 1.5
周逸：第三页最后一行，你涂掉了。写的什么？
小满：不告诉你。
周逸：骂我的？
小满：骂得最凶的一句。
!wait 1.5
小满：饿不饿？
周逸：饿。
小满(惊讶)：你会饿啊。
!wait 1
!fade out 0.8
!wait 0.5
!fade in 0.8
!anim zhouyi eat
!anim xiaoman eat
> 烤饵块，抹了酱，夹根油条，一人一个，蹲着吃。
> 周逸吃完，伸手去收碗。
小满：放那儿。
!wait 1
小满：我洗。
!wait 2
!join xiaoman
!skill 周逸 yidubuhui
!call fix_up
> 她站起来，看见自己左手手心。墨已经淡了，剩下半个字。
小满：我这儿写的什么？"阿……能吃"？
!wait 1.5
周逸：阿云。
小满：谁？
!wait 2
> 周逸看着她。她是真的不记得了。
!emote zhouyi !
周逸：……笔给我。
!call hand zhouyi none 2.4
> 他抓过她的手，重新写了一遍。写得很用力。
!wait 1.2
小满：那你怎么没忘？
!wait 1
!call hand zhouyi mobile 1.7
!wait 1.5
!anim zhouyi idle
!anim xiaoman phone loop
> 周逸把手机递给她。备忘录里置顶着一条，每天夜里改一次："阿云。白衣服。能吃。"
!wait 1
周逸：忘过两回。
!wait 2.4
!give erkuai 2
!set c4_xiaoman 1
!quest q4_xiaoman 完成
!quest q4_letter 开始 天亮了，进铺子里见阿奶 @shop#anai
!save
!goto ch4_roof

@scene ch4_roof
!tod night 0
!amb still
!music none
!fade out 0.6
!call roof_on
!fade in 1
> 慢递铺屋顶。瓦还留着一点白天的热。大鹏也上来了，抱着一袋瓜子。三个人坐成一排，谁也没提困。
!anim zhouyi sit loop
!anim xiaoman sit loop
!wait 2
大鹏：其实我来大理，是她骗来的。
小满：我那叫招工。
大鹏：她给我打电话，说她在古城开了个站，缺人，让我来当副站长。我拖着这条腿就来了，到了一看，一个老太太，一只猫。
大鹏：我说站呢？她说，你站着的这个地方，就是站。
!wait 0.8
周逸(大笑)：哈。
大鹏：我就笑了半天。我那会儿……半年没笑过了。
!wait 2
小满：站里四十二个人，后来都去哪儿了，我有个本子记着。
> 她没有把本子拿出来，就这么背。
小满：老陈回湖南了，开了个粉店。阿亮在东莞，进厂。小何还在跑，换了一家。胖子结婚了，请柬上写"谢谢站长没有扣我那次迟到"。
!wait 1.5
小满：我扣了。我就是后来又偷偷补给他了。
!wait 2
!call roof_shells
> 周逸把瓜子壳一颗一颗排在瓦缝里，排得很直。排到第十几颗，他停下来，把它们拨乱了。
!wait 5
大鹏：哥，你们那个楼，十九楼，晚上是不是一直亮着？
周逸：嗯。
大鹏：我们收工以后，在棚子底下喝酒，抬头就看见。老陈说，那肯定是在开发怎么给我们涨工资。
!wait 2.5
周逸：……
大鹏：开玩笑的嘛！
!wait 1.5
周逸：我知道。
周逸：我要是早下来一趟就好了。就几条街。
!wait 2.5
!call roof_pour
> 没有人接话。大鹏把瓜子往他那边倒了一把。
!wait 2
!fade out 1.5
!call roof_off
!skill 周逸 xiaban
!set c4_roof 1
!goto ch4_letter4

@scene ch4_letter4
!tod dawn 0
!music shop
!show zhouyi @counter
!show xiaoman @counter2
!anim zhouyi idle
!anim xiaoman idle
!show anai @counter_in
!call box_down
!fade in 1
> 阿奶今天没有打麻将。架子最高处那只小木匣，放在柜台正中间。
阿奶：三封了。
周逸：第三封，差点没送完。
阿奶：我晓得。
!wait 1
阿奶：这个，你现在拿得动了。
!sfx box_open
!call box_open
!cam focus @letter 7 1.5
> 匣子里一张纸，灰青色的，一道一道的纹，像石头切开的样子。摸着凉，拿起来，几乎没有分量。
阿奶：我师父的师父，在水边捡的。一场大风过后，漂在滩上，没有湿。
阿奶：他就开了这个铺子。
小满：……就为了一封信，开一个铺子？
阿奶：总要有个地方放嘛。
!wait 1.5
> 寄件人那里是空的。收件人的名字磨掉了，剩下半行：玉局峰上的人　收。
!wait 1
周逸：您送过吗？
阿奶：我走苍山邮路，四十年。玉局峰上去过一百七十三趟。
阿奶：采药的问过，放羊的问过，庙里看门的也问过。都不是他的。
!wait 1.5
阿奶：每回上去，云都在顶上。我就坐下吃个粑粑，下来。
!wait 2.5
!turn zhouyi xiaoman
!turn xiaoman zhouyi
> 周逸和小满对看了一眼。
小满：玉局峰。
周逸：独栋。四面都是景。
小满：风大。
!wait 1.5
小满(惊讶)：不会吧。
!cam release 1
!set c4_letter4 1
!quest q4_letter 完成
!quest q4_ayun 开始 带上最后一封信，去才村码头找阿云 @pier#gate_out

@scene ch4_busy
!tod overcast 0
!music none
!amb still
!wind 0 0 0 0
!show ayun @pier_end
!call ayun_fade3
!call busy_place
!fade in 1.2
> 码头尽头。伞还撑着，伞底下只剩一点白，要偏着头才看得见。
> 她抬着两只手，对着湖面，很用力的样子。湖面一动不动。
周逸：阿云。
阿云：稍等，我手上有点事。
!wait 1.5
周逸：那个认识的人，是你吧。
!wait 1
!call busy_turn 1
阿云(惊讶)：你怎么知道的？
阿云：我特意讲了"不是我"。
!wait 1
小满：等一下，等一下等一下。
小满：玉局峰上的云。吹洱海的。你是……望夫云？
阿云：他们是这样叫。我不大喜欢，听着像块石头。
小满：我从小听到大的那个望夫云？！我阿奶讲过一百遍的？！本人？！
阿云：本人。
小满：那你怎么在我二叔那儿吃了六个粑粑？！
!wait 1
阿云：……饿。
!wait 1.5
> 小满张着嘴，低头看看自己手心，又看看她。
小满：我一个本地人。我居然让你跟我自我介绍了三遍。
阿云：你介绍的。七遍。
!wait 1.5
周逸：有你的信。
!call busy_letter
> 他把那张石纹纸递过去，双手。
!wait 1.5
!call busy_turn 0
> 阿云看了一眼上头那行字，又转回去看湖。
阿云：玉局峰上人很多的，采药的，放羊的。
周逸：都问过了。
阿云：谁寄的？
周逸：没写。
阿云：那先放一放罢。我忙完这阵就看。
!wait 1
小满：什么时候忙完？
阿云：快了。只差一点了。
!wait 2.5
> 小满看了看周逸。周逸没有看她。
周逸：……我知道这个。
!wait 1.5
周逸：我知道这个。跟她说什么都没用的。她听得见，她就是……手上有事。
!wait 2
> 他把信翻过来。背面盖满了戳，一层压着一层，最底下的已经是另一个朝代的字体了。
> 收件人正忙，改日再投。
!wait 2.5
!call busy_push
> 阿云又使了一次劲。湖边上起了一道很小的纹，走了一步，没有了。
> 她的手又淡了一点。
阿云：怪了。以前不是这样的。
!wait 1
周逸：先把风还给她。
小满：然后呢？
周逸：然后她忙。她忙，我们等。信总得送到。
小满：机器都归罗总那栋楼管，在对岸，罗荃半岛。夜里不让进。
小满：双廊的三爷有船，走水路。
!call busy_turn 1
阿云：你们要出门？
!wait 0.6
阿云：我也去。
小满：你这样怎么去？
阿云：（她很认真地把伞递过来一点）我不占地方。
!call busy_end
!join ayun
!skill 阿云 fengyan
!set c4_busy 1
!quest q4_ayun 完成
!quest q4_duan 开始 去双廊渔村，找有船的段三爷 @shuanglang#duansanye
!tip duian

@scene ch4_duan
!tod golden 0
!music shuanglang
!amb still_harbor
!call duan_place
!fade in 1
> 双廊的小码头。船都趴在水上，一点都不晃。
> 一个老头坐在船头。旁边一只鸬鹚，站得笔直，脖子上系着个小红布条。
小满：三爷！
段三爷：莫跟我说。跟主任说。
周逸：哪位是主任？
!call zhuren look
> 鸬鹚看了他一眼。
!call duan_all
段三爷：退休了，正科级。禁渔以后就不下水了。每天早上八点，还是要来站着，站到下班。
周逸：……几点下班？
段三爷：看它心情。
（周逸）：弹性工作制。
!wait 0.8
小满：三爷，我们想借船，去罗荃半岛。
段三爷：主任，他们要去罗荃。
!call zhuren away
> 鸬鹚把头转向另一边。
!call duan_all
段三爷：主任说不合规。
小满：三爷！
段三爷：主任说，晚上，没风，水太平了，不吉利。它活这么大，没见过这么平的水。
!wait 1
? 
* 向主任汇报 -> report
* 给主任一条鱼 -> fish
#report
!turn zhouyi cormorant
!wait 0.3
!anim zhouyi bow
周逸：主任您好。向您同步一下背景。罗荃半岛有一台设备，把洱海的风停了。我们计划今晚过去，把它关掉。预计天亮前归还船只，风险可控，恳请批准。
!wait 1.5
!call zhuren nod
> 鸬鹚听完，点了一下头。
!call duan_all
段三爷(惊讶)：……它从来没对我点过头。
段三爷：你以前是干什么的？
周逸：开会的。
!set cormorant_ok 1
!goto ok
#fish
> 小满从桶里摸出一条小鱼，放在船帮上。鸬鹚看着鱼，又看着远处。
段三爷：主任不收这个。
> 鸬鹚没有动。段三爷转身去解缆绳。再回头，鱼没有了。
段三爷：主任说，下不为例。
#ok
!wait 0.8
段三爷：先吃饭。吃饱了天黑了再走。
!fade out 0.8
!tod dusk 0
!call dinner_place
!fade in 0.8
> 酸辣鱼，一口大锅，汤是红的，木瓜片在里头翻。主任有自己的碗。
!anim zhouyi eat
周逸：酸的。
!wait 0.5
周逸：辣。
!wait 0.5
周逸：后面还有一个……
段三爷：木瓜。
周逸：木瓜。
> 小满笑他。他没注意，又去舀了一勺。
!wait 1.5
周逸：三爷，这湖底下，有块石头？
段三爷：石骡子嘛。水清的时候，看得见两只耳朵。
段三爷：我年轻时候潜下去摸过一回。冬月里，水冷得骨头疼，那石头是温的。
!wait 1.5
> 阿云站在桌子旁边。她把头转过来了。
!call dinner_warm
阿云(惊讶)：温的？
段三爷：哎，像灶台熄火以后那种温。怪得很。
段三爷：还有一样怪。每回起大风，网都往那边漂。整个湖的水都往它那儿挤，好像它在底下招手一样。
!wait 2.5
段三爷：我爹说，那是风大。我说风哪有那么准的。
!wait 2
> 阿云看着那条鱼，难得地没有动筷子。
!wait 1.5
!give suanlayu 1
!fade out 0.8
!call dinner_end
!tod moon 0
!fade in 1
> 天黑透了。水面上一个月亮，天上一个月亮，分不清哪个是正的。
!set c4_duan 1
!quest q4_duan 完成
!quest q4_boat 开始 准备好了，就跟段三爷说开船 @shuanglang#duansanye

@scene ch4_boat
段三爷：走？
? 
* 走 -> go
* 再等等 -> no
#no
段三爷：主任也说不急。
!end
#go
!tod moon 0
!music none
!call boat_ride
> 桨下去，月亮碎了。桨起来，月亮又好了。
!wait 2
小满：（她压低声音）太安静了。
周逸：嗯。
小满：静得我能听见我欠谁钱。
!wait 2
> 段三爷把桨收了，让船自己滑。主任在船头打了个盹。
!wait 1.5
阿云：四封送完，你就回去了么？
!wait 1
周逸：嗯。
阿云：那边有海的。
周逸：有。
阿云：你去看一看。二十分钟的路。
!wait 1.5
周逸：……你还记得。
阿云：我记得的呀。都是旁人不记得我。
!wait 2.5
!if mouse_talk mt
!goto ed
#mt
阿云：还有一桩。你上回讲的那个小鼠，点几千下，快了一点。快了的那一点，后来给谁了，你想出来没有？
!wait 2
周逸：想出来了。
阿云：给谁？
周逸：谁都没给。是从别人那儿拿的。
!wait 1.5
阿云：那要还的。
周逸：嗯。
!wait 2
#ed
!anim xiaoman rest loop
小满：（她把手垫在脑袋底下，躺在船板上）阿云，你见着他，第一句要说什么？
!wait 2
阿云：我想过很多。
阿云：头一百年想的那些，都太长了。后来越想越短。
小满：现在是哪句？
!wait 2
阿云：……吃了没有。
!wait 3
> 前头半岛上一座楼，灯光很柔和，没有一扇窗户是亮得过分的。门口一行小字：静音楼。请勿惊扰您自己。
!stamp stamp_yue
!jiama yuegong
!set c4_boat 1
!quest q4_boat 完成
!map hotel lobby

@scene ch4_lobby
!tod hotel 0
!wind 0 0 0 0
!music maze_moon
!amb none
!call lobby_place
!fade in 1.2
!title 静音楼|罗荃半岛
> 大堂。地毯厚得没过鞋面。墙上一块屏：当前环境 11 分贝，优。
!call lobby_shh
> 周逸刚要张嘴。小满捂住了他。
!call lobby_monk
> 一个穿灰衣服的人从走廊那头滑过来，鞋底没有声音。他举着一块小牌子。
!call lobby_sign 1
> 牌子：您刚才的呼吸，42 分贝。
!wait 1.5
!call lobby_sign 2
> 牌子翻过来：请像云一样呼吸。
!wait 1
!call lobby_cloud
> 阿云指了指自己，很谦虚地点了点头。
!call lobby_off
> 灰衣人看不见她。他滑走了。
!wait 1
!call lobby_phone
!sfx phone_buzz_soft
> 小满：打字说
> 周逸：收到
!wait 0.8
> 周逸：不是那个收到。我是说我看到了
> 小满：知道！！
!wait 1
> 周逸：三个问题。机器在哪，巡逻几个人，阿云去哪了
!wait 1
!call lobby_chips
> 阿云站在自助台前面，正在看一盘无声薯片。牌子上写着：本品已软化处理。
!sfx stomach
!wait 0.5
!call lobby_growl
> 她的肚子叫了一声。
> 墙上的屏：62 分贝。
!emote zhouyi 汗
!call lobby_end
!toast 走慢一点。跑动、撞到东西都会被听见
!set c4_lobby 1
!quest q4_hotel 开始 避开静音管家，找到顶楼的"定风"机器 @hotel

@scene ch4_guest
!call guest_in
> 走廊里一扇门开着条缝。一只手伸出来，把周逸拽了进去。
> 一个客人，穿着浴袍，眼睛通红。
客人：（气声）你们带吃的了吗？脆的。
周逸：（气声）您住几天了？
!call guest_face
客人：（气声）第三天。七十二小时，还差五小时。我从昨天下午起就想打个喷嚏。
小满：（气声）那你打啊！
客人：（气声）打了就算不满意。押金两万。
!wait 1
> 床头放着一张问卷。您此刻放松吗？选项有两个：非常放松。放松。
周逸：（气声）百分之九十八点六。
!wait 1
? 
* 让他打 -> da
* [if item:rushan] 给他一片乳扇，悄悄走 -> zou
#da
周逸：（气声）我数三二一。小满你去开窗。
周逸：（气声）三。二。
!call guest_sneeze
!sfx sneeze_big
!wait 0.5
> 整层楼的灯都亮了。隔壁有人笑了一声。对面也有人笑了一声。有人打了个很长的哈欠，有人开始讲电话，有人唱了半句歌。
客人(大笑)：啊——！舒服！
!call guest_corridor
> 走廊里，灰衣人们举着牌子跑来跑去，不知道该先给谁看。
!set guest_sneeze 1
!goto fin
#zou
!take rushan 1
> 客人把乳扇含在嘴里，一点一点地化开。他流了一滴眼泪。
客人：（气声）谢谢。有味道。
#fin
!call guest_out
!set c4_guest 1

@scene ch4_steward
!call stew_place
> 转角。一个灰衣人堵在面前，来不及躲。他举起牌子。
> 牌子：请出示您的安静。
!wait 1
> 小满手忙脚乱地翻邮包，翻出一支笔，抓过他的牌子，在背面写。
!call stew_write 1
> 小满写：你累不累？
!wait 1.5
> 灰衣人看着这行字。他接过笔。
!call stew_write 2
> 他写：不可以问工作人员私人问题。
!call stew_write 3
> 他想了想，又写：累。
!wait 1.5
!call stew_write 4
> 周逸写：你以前做什么的？
!call stew_write 5
> 他写：说书。
!wait 1
!call stew_write 6
> 他又写，写得很快，牌子都不够用了：在茶馆。一天三场。讲望夫云。讲到法师那一段，惊堂木一拍，后排的老头都要站起来骂。
!wait 1.5
!call stew_write 7
> 小满写：那你怎么来这儿了？
!call stew_write 8
> 他写：茶馆关了。嗓子闲着，这里给钱。
!wait 1.5
!call stew_ayun
> 阿云凑过来，看着牌子上"望夫云"三个字，指了指自己。
!call stew_look
> 灰衣人看不见她。可是他停了一下，抬起头，朝着她站的地方看了一会儿。
!wait 2
!call stew_write 9
> 他写：你们往左走。右边那个同事比较严格。
!call stew_go
> 他让开了。走出几步，他又滑回来，把牌子举到他们面前。
> 牌子：要是哪天能大声说话了，叫我一声。
!call stew_end
!set c4_steward 1

@scene ch4_mirror
!call mirror_place
> 一条长廊，两边全是镜子。月光从天窗下来，一块一块的。
!call mirror_teeth
小满：（她对着镜子龇了龇牙）我鼻子上一直有块黑的？你怎么不告诉我？
周逸：我以为你知道。
小满：从昨晚到现在！
!wait 1
!call mirror_gap
> 镜子里有小满，有周逸。中间空着一块。
!call mirror_none
> 阿云站在空着的那一块前面。
阿云：没有我。
!wait 1.5
> 周逸抬头看了看天窗，伸手把旁边那面镜子转过来一点。月光拐了个弯，落在她身上。
!hush on
!call mirror_moon
!wait 2
> 镜子里慢慢有了一个人。白衣服，打着伞。
!wait 2
阿云：这是我？
小满：是你啊。
> 阿云凑近去看，近得快要贴上了。她把头往左偏，又往右偏。
!call mirror_mole
阿云：这里有一颗痣。
> 她指着自己左边的眉毛。眉毛里头，很小的一颗。
小满：真的哎。
阿云：他说过的。我当他骗我。
!wait 3
!call mirror_dark
!hush off
> 有云过来，月光移开了。镜子里又空了一块。
> 周逸站在那里，皱着眉头。
周逸：……刚才我们在看什么来着？
小满：看我鼻子。
!wait 1.5
> 阿云没有纠正他们。
!cam release 1.6
!set c4_mirror 1

@scene ch4_ledger
!call ledger_look
> 顶楼外间，一整面墙的本子。最里头的是一卷一卷的，往外是线装的，再往外是硬皮抄，最外头的，是一台平板。
> 周逸抽了一本。
!call ledger_page 1
> "冬月初三。起风。她今年比去年早两日。"
> "冬月十九。咳。"
> "腊月初八。念经。无用。"
!wait 1.5
> 他换了一本。
!call ledger_page 2
> "下水。搬石。未动。"
> 往后翻，一页。一页。一页。都是同一句。
> "下水。搬石。未动。"
!wait 2
> 小满抽的那本纸很新，圆珠笔写的。
!call ledger_page 3
> "八月廿一。落雨，约一刻钟。她自己吓了一跳，赶紧收回去了。"
> "不知为何，想笑。"
!wait 2
> 平板上是最后几条。
!call ledger_page 4
> "定风启动。她可以歇了。"
> "第二日。她没有坐。"
> "第三日。椅子搬近了一些。没有坐。"
!wait 2.5
!call ledger_close
小满：……他记了一千二百年。
!wait 1.5
> 周逸把本子一本一本放回去，照原来的顺序。
!cam release 1
!set c4_ledger 1

@scene ch4_luo
!tod moon 0
!music luo_night
!call luo_place
!call luo_shot all
!fade in 1.2
> 顶楼。一整面玻璃，外面是一整个不会动的洱海。屋子中间放着一台机器，不大，一直在轻轻地呼气，声音像有人在说"嘘"。
> 罗总坐在窗边。茶已经倒好了，三杯。椅子也摆好了，三把。
!call luo_shot tea
罗总(微笑)：慢慢来，不急。坐。
!wait 1
!call luo_shot him
!call ayun_circle
> 阿云绕着他走了半圈，看他的头顶。
阿云：你以前没有头发。
!wait 1
!call luo_act hair
罗总：植的。
罗总：一千二百年，总得有点进步。
!wait 1.5
!call luo_shot two
小满：……你就是那个法师？
!call luo_act look
!call luo_shot him
罗总：是。人是我打下去的。
罗总：一件袈裟，我当时觉得，规矩就是规矩。我年轻，东西看得比人重。
!wait 1.5
!call luo_act sad
罗总(疲惫)：后来我下水去搬过他，那头石骡子。搬了四百年。
阿云：他重么？
罗总：重。
!wait 1.5
阿云：他从前很瘦的。
!wait 2.5
!call luo_act beads
!call luo_shot slow
> 罗总捻着手串，捻了几颗，停下来。
罗总：每年冬月，她起风。腊月最大。到正月，嗓子就哑了，手也抬不稳，还在吹。三个月，一刻都不停。
!call luo_shot lake
罗总：头一个一百年，我在庙里念经。第二个一百年，我想，总该累了吧。
罗总：第三个一百年，我不念了。我搬了把椅子，坐在山上，看着她。
!wait 2
!call luo_act look
!call luo_shot tea
罗总：你们写诗，唱戏，刻碑，印成明信片，十块钱三张。人人都说她痴情，感人。
罗总：一千二百年了。有没有一个人，去跟她说一句，别吹了？
!wait 3
!call luo_act tired
!call luo_shot him
罗总(疲惫)：我说了。她不听。
罗总：您二位心里在想，那是她自己选的。
!wait 1.5
罗总：一千二百年没合过眼的人，她选的，算不算数？
!wait 2.5
罗总：所以我替她关了。
!wait 2.5
!call luo_act whisper
!call luo_shot two
小满：（她小声地，对周逸）……他说得，好像有点道理。
周逸：嗯。
!wait 1.5
!call luo_act down
!call luo_act look
!call luo_shot tea
罗总：周老师，您该懂的。你们公司，夜里两点，有没有人走到您桌子跟前，把您的电脑关了？
!wait 1
!call luo_shot me
周逸：没有。
罗总：要是有呢？您谢不谢他？
!wait 3
周逸：……谢。
!call luo_shot tea
!call luo_act push
> 罗总点了点头，把一杯茶往他这边推了推。
!wait 2
!call luo_shot me
周逸：等他走了，我会再打开。
!wait 1.5
罗总：为什么？
周逸：不知道。手自己开的。
!wait 1.5
!call luo_shot him
罗总：手自己开的。那就更得有个人来关。
!wait 2
!call luo_shot me
!call ayun_hands
周逸：前天晚上在山上，我睡着了，十一个小时。没人关我的灯。
周逸：……我也说不清楚。
!wait 2
> 他说不下去了。他转过头，看见阿云。
!call luo_act see
!call luo_shot hands
> 阿云站在那三把椅子中间。她没有坐。伞夹在肩窝里，两只手还抬着，朝着窗外那片湖，一直在抖，淡得快要看不见了。
!wait 2.5
周逸：罗总，您看。
周逸：风是停了。
!wait 1.5
周逸：她停了吗？
!wait 3
!call luo_act hers
!call luo_shot him
> 罗总看着那双手。他手里的珠子一颗也没有动。
!music none
!wait 2.5
罗总：……那是关得还不够。
周逸：罗总。
罗总：再关紧一点，她就松开了。您让让。
!call luo_shot all
阿云：我不坐。我还差一点。
!call luo_act shout
罗总(生气)：你差了一千二百年了！
!wait 1.5
> 他头一次提高了声音。墙上的屏跳了一下：88 分贝。
!wait 1.5
!call luo_act sad
罗总(难过)：风一起来，她又是三个月。
罗总(难过)：我看不了了。
!wait 1.5
!call luo_act stand
> 他站起来，把褂子的扣子扣好，把手串从腕上褪下来，拿在手里。
罗总(微笑)：得罪了。会有一点点紧，正常的。
!cam release 0.5
!set c4_luo 1
!battle boss_luoquan
!goto ch4_post

@scene ch4_post
!tod moon 0
!music none
!wind 0 0 0 0
!call luo_shot beads
!call beads_break
!sfx beads_break
> 手串断了。珠子滚了一地，每一颗都滚得很远，没有一颗回头。
!wait 2
!call luo_shot all
> 罗总看了看，走到那三把椅子跟前，挑了中间一把，自己坐下了。
!call luo_sit
!wait 2.5
!call luo_shot seat
罗总(疲惫)：……腰是真受不住。
!wait 2
罗总：开关在机器后头。绿的。
!wait 1.5
? 
* 让小满去按 -> xm
* 自己去按 -> me
#xm
!call luo_act press1
!call luo_shot mach
小满：绿的是哪个？这个是停还是开？
罗总：停下来的那个。
小满：你这个界面设计有问题。
!goto press
#me
!call luo_act press2
!call luo_shot mach
> 按钮上贴着标签：定风·运行中。底下一行小字：Powered by 快到。
周逸：……
#press
!call luo_act pressed
!sfx switch
!call dingfeng_off
!wait 3
> 机器不出声了。
> 什么也没有发生。
!wait 2.5
!call luo_act home
小满：没坏吧？
!wait 1.5
> 桌上那杯茶，水面上起了一个圈。
!wait 2
!set c4_post 1
!goto ch4_windback

@scene ch4_windback
!wind 1 0 0.4 2
!sfx wind_far
> 远处有声音过来，像很多人在跑。
罗总：我压了三天的。
!call luo_shot seat
罗总：……还有以前的。她每年漏掉的那些，我都收着。十九台机器，全满了。
周逸：全满了是多少？
!wait 1
罗总：您扶好。
!wind 1 0 3 3
!sfx wind_huge
!music wind_return
!call wind_returns
!wait 3
> 整面玻璃哗的一声，全开了。
> 阿云站在风的正中间。她的手，她的袖子，她的脸，一样一样地回来了，越来越白，越来越亮。
!call ayun_bright
!wait 2
小满：阿云！
!wait 1
> 她的脚离开了地面。
!call luo_act palm
!call luo_shot palm
周逸：阿云！信！你的信！
!wait 1.5
!call luo_shot her
> 她低下头来看他们，很有礼貌，像看两个在路上挡着道的人。
阿云：两位，是谁呀？
!wait 2.5
!call luo_act palm
!call luo_shot palm
小满：我是小满！杨小满！慢递铺的！
> 小满把左手举起来，手心朝着她。风太大，墨被吹花了。
!wait 1.5
!call luo_shot her
阿云：劳驾，让一让。
阿云：我赶时间。
!wait 2.5
!call ayun_rises
!leave ayun
!wait 3
> 月亮底下，一朵云从罗荃半岛升起来，往湖心去了。越去越大。
!wait 2
> 楼底下，所有的窗户都开了。有人的帽子飞了，有人在喊，有人在笑。一位客人打了一个很响的喷嚏。
> 有个穿灰衣服的人跑到院子当中，把手里的牌子往石桌上一拍，啪的一声。
灰衣人：列位——！话说这玉局峰上，有一朵云——！
!wait 2
罗总：开始了。
!wait 1
罗总：这一回，不止三个月。
!fade out 2
!set c4_done 1
!quest q4_hotel 完成
!save
!map pier gale

@scene npc_dapeng_4
!if c4_map a
大鹏：哥，坐嘛。
!end
#a
大鹏：那个赊账的，四十一串了。
大鹏：我昨天发誓我一定要看清楚他长什么样。我眼睛都没眨。
!wait 1
大鹏：我看清楚了。
大鹏：然后就忘了。

@scene npc_akun_4
!if song_name>=3 c
!if song_name>=2 b
阿坤：歌名叫《等风停》。现在好了，停了。
阿坤：唱起来像在打广告。
!end
#b
阿坤：没风，米线坨得都慢了。唱起来不押韵。
!end
#c
阿坤：阿木打电话来了，说歌名侵权，要抽我两块砖。

@scene npc_anai_4
!if c4_letter4 b
阿奶：小满在后院。你进去，莫讲"对不起"，她听了要打人。
!end
#b
> 阿奶在翻箱子，翻出一件很旧的绿衣服，对着光看有没有虫眼。
阿奶：看哪样。去干活。

@scene npc_sufen_4
素芬：没风，布不干。
!wait 0.8
素芬：天也不变。两天，一个蓝。
!wait 1
素芬：她人呢？那个站着喝茶的。
周逸：……您记得她？
素芬：我记得碗。

@scene npc_duansanye_4
!if c4_duan b
段三爷：跟主任说。
!end
#b
段三爷：主任说了，早去早回。

@scene npc_zhuren
> 鸬鹚看着湖面。
? 
* 汇报工作 -> a
* 陪它站一会儿 -> b
#a
周逸：主任，本周进展如下——
> 鸬鹚把头埋进翅膀里。
!end
#b
!wait 3
> 站了一会儿。
!wait 2
> 鸬鹚往旁边挪了半步，给他让出一点地方。
!stamp stamp_zhuren
!set zhuren_friend 1

@scene look_wuyin
> 菜单。无声薯片（已软化）。静音坚果（已去壳、去核、磨粉）。安静的汤。
> 备注：吃面请勿吸溜。

@scene look_manyi
> 满意度大屏：98.6%。
> 底下有一行很小的灰字：未填写问卷者计为满意。
（周逸）：……我们也这么算。
`
