// 第三章 雪（苍山雪）
export default String.raw`
@scene ch3_up
!set ch 3
!tod dawn 0
!sat 1 0
!music cangshan
!amb forest
!wind 0.7 0 0.6 0
!call tree_lean
!fade in 1.5
!title 第三章 雪|苍山雪
> 苍山，玉带路往上。石阶，松针，一条很细的溪一直在旁边讲话。
> 周逸扶着一棵树。
周逸(疲惫)：海拔多少？
小满：两千六。
周逸：我公司在十九楼。
小满：嗯。
周逸：平时坐电梯。
小满：嗯。
!wait 1
（周逸）：她今天字变少了。
!wait 0.6
!call peak_look
!anim zhouyi idle
!move ayun @fork_yun tp
!turn zhouyi ayun
!turn xiaoman ayun
> 阿云走在最前头，一点都不喘。她在一个岔口停下来，仰着头看。云缝里露出一截山顶，白的。
周逸：那是什么？云？
阿云：雪。
!wait 1.2
周逸：……雪。
!cam release 2.5
小满：你没见过？
周逸：深圳不下。十年没见了。
周逸：冰箱里那种不算。
阿云：那边是玉局峰。我以前住那里。
小满：那上头有民宿？
阿云：……独栋。
周逸：景观位？
阿云：四面都是。就是风大。
周逸：物业不管吗？
阿云：……我管。
!wait 0.8
!sfx phone_buzz
!anim zhouyi phone loop
> 罗荃文旅给您发来一条短信：苍山半山"松弛感训练营"，三日见效，首日免费。回T退订。
> 他回了个 T。
> 回复：您退订得太快了。请放松后再试。
!wait 0.8
!anim zhouyi idle
!turn xiaoman zhouyi
小满：（她忽然笑了一声，又收住了）走吧。三号件在上头。
!set c3_up 1
!quest q3_inn 开始 沿石阶上山。半路有个土豆棚，先歇口气 @cangshan#stall

@scene ch3_early
!turn zhouyi luyiming
周逸：你好，请问——
!turn luyiming zhouyi
陆一鸣(闭眼)：来早了。三点才开始发呆。
周逸：发呆还分场次？
陆一鸣：早到不加分。
!wait 0.8
!turn xiaoman zhouyi
小满：走，后头有个棚子，烤土豆的。我饿了。
!fade out 0.6
!show zhouyi @stall_in
!show xiaoman @stall_in2
!show ayun @stall_in3
!cam focus @stall 13.5 0.01 nowait
!fade in 0.8
!goto ch3_stall

@scene ch3_stall
!tod noon 40
!amb forest_wind
!move xiaoman @stall_xm walk nowait direct
!move ayun @stall_yun walk nowait
!move zhouyi @stall_zy walk direct
!cam focus @stall 13.5 2 nowait
!turn zhouyi n
> 半山腰有个棚子，一位老奶奶守着一炉炭，烤土豆。棚子上写着：山泉水五块，坐着喝三块。
周逸：为什么坐着喝便宜？
土豆奶奶：站着喝的人喝完就走了，瓶子我还要下去捡。
!wait 0.8
!move xiaoman @stall_xm walk direct
!call stool_sit xiaoman
!call stool_sit zhouyi
> 三个人，两张凳子。阿云站着。
> 土豆烤得皮都裂了，掰开，冒白气，蘸一点辣椒面。
!anim zhouyi eat
周逸：这个……
!wait 1
周逸：这个是土豆味的。
土豆奶奶：（她很欣慰）城里来的都要跟我说"软糯"。你是老实人。
!wait 1.5
!turn xiaoman @box
!cam focus @box 9.5 2 nowait
> 小满拿着土豆，没有吃。她在看路边一只空的外卖箱，黄的，不知道谁拿来当花盆了，里面种着葱。
周逸：我们家的箱子。
小满：我晓得。
!wait 1
周逸：保温层拆了吧？那个拆了透气，适合种葱。
!wait 1.5
!turn xiaoman zhouyi
!cam focus @stall 11.5 2 nowait
!mood 小满 无语
小满：……你连箱子都这么清楚。
周逸：第三代，我跟过。背带改宽了两公分，骑手说勒肩膀。
!wait 2
小满：谁说的？
周逸：调研问卷上写的。
!wait 2
> 小满把土豆放回盘子里，站起来，先走了。
!anim xiaoman idle
!move xiaoman @path_up walk nowait
!wait 1.6
土豆奶奶：吵架了？
周逸：没有。
土豆奶奶：那就是快了。
!wait 1
!move 土豆奶奶 @nai_give walk
!turn 土豆奶奶 zhouyi
!turn zhouyi 土豆奶奶
!call hand 土豆奶奶 letter 2
> 她把小满那个没吃的土豆用纸包好，塞给周逸。
土豆奶奶：带着。吵完了会饿。
!give erkuai 1
!anim zhouyi idle
!move zhouyi @stall_out walk direct
!move 土豆奶奶 @nai_home walk nowait
!cam release 1.5
!set c3_stall 1
!quest q3_inn 更新 去前头那家"半山松弛"，找民宿的陆一鸣 @cangshan#inn_door

@scene ch3_inn
!tod noon 10
!music inn
!move xiaoman @gate_xm walk nowait
!move ayun @gate_yun walk nowait
!move zhouyi @gate_zy walk
!cam focus @kpi 12 2 nowait
> 半山腰一座院子，视野好得过分。门口立着一块屏：
> 今日松弛感排行。第一名：禅定（猫）。第二名：陆一鸣，87 分，环比 +3。
!cam focus @gate 13 1.6 nowait
!turn zhouyi luyiming
!turn xiaoman luyiming
!turn ayun luyiming
> 一个男人穿着亚麻长衫，躺在摇椅上，手里掐着秒表。
陆一鸣(闭眼)：来了？先签到。
周逸：我们送信。
陆一鸣：先签到，再呼吸，再送信。流程是有温度的。
周逸：……
!cam focus @kpi 12 1.6 nowait
!move zhouyi @kpi_zy walk nowait
> 周逸看着那块屏。他往前走了一步，又走了一步。
!cam focus @gate 14 1.6 nowait
!turn zhouyi luyiming
周逸：放空时长，你们怎么埋的点？
陆一鸣：自己报。
周逸：那水分很大。
陆一鸣：所以有审计。
!cam focus @shenji 13 1.8 nowait
!turn 审计员 三号客人
> 廊下站着一个人，抱着平板，正在盯着一位客人发呆。
!wait 0.8
!cam focus @gate 14 1.8 nowait
!move zhouyi @gate_zy walk nowait
周逸：人均放空九十二分钟，可以啊。七日留存呢？
陆一鸣：百分之四。
周逸：漏斗断在哪儿？
陆一鸣：他们下山了。
!wait 1
!turn zhouyi luyiming
!turn luyiming zhouyi
> 陆一鸣睁开了眼睛。两个人对视了一会儿，像在地铁里碰见穿同一双鞋的人。
陆一鸣：你做什么的？
周逸：派单。你呢，以前？
陆一鸣：并购。三年睡了四千个小时。
周逸：我五千。
陆一鸣：那你效率比我低。
小满(无语)：你们俩能不能抬头看看，后面有座山。
!set c3_inn 1
!goto ch3_fadai

@scene ch3_fadai
陆一鸣：正好，三点，集体发呆。来都来了。
!move luyiming @fadai_lu walk nowait
!move 审计员 @fadai_sj walk nowait
!move 三号客人 @fadai_san walk nowait
!move xiaoman @fadai_xm walk nowait
!move ayun @fadai_yun walk nowait
!cam focus @fadai_cam 17 2.5 nowait
? 
* 参加 -> join
* 我站着看 -> watch
#join
!move zhouyi @fadai walk
!anim zhouyi sitGround loop
!set fadai_join 1
!goto go
#watch
!move zhouyi @fadai_stand walk
陆一鸣：旁听也计分。
#go
!call fadai_row
!anim luyiming sitGround loop
!anim 三号客人 sitGround loop
!sfx bell_small
> 十几个客人坐成一排，面朝洱海。陆一鸣对着袖子里的录音笔，压低声音。
陆一鸣：三点零二分。已放空。
!wait 1.5
陆一鸣：三点零二分四十秒。仍在放空。
!wait 1.5
!if !fadai_join nogame
!call fadai_game
#nogame
!cam focus @fadai_san 10 1.5 nowait
审计员：三号，您眨眼了。
三号客人：眨眼也扣分？
审计员：眨得有目的性。
!wait 1
!cam focus ayun 11 2 nowait
> 队伍最边上，阿云没有坐。她看着湖，一动不动，连衣角都不动。远处水面推开一道纹，慢慢地走。
!call yun_score
> 屏幕上，她的分数一直往上跳。九十五。九十八。一百。一百零四。
!move 审计员 @sj_yun walk nowait
审计员(惊讶)：这位女士！您练了多久？
阿云：一千……
审计员：一千小时？
!wait 0.6
!turn ayun 审计员
阿云：……嗯。
!call lu_letter up
!turn luyiming ayun
!cam focus @fadai_lu 11 1.5 nowait
陆一鸣：（他站了起来，摇椅还在后面晃）一万小时理论，她只用了一千？
!emote luyiming 汗
!wait 0.8
!move xiaoman @xm_letter walk
!turn xiaoman luyiming
!turn luyiming xiaoman
小满：你有一封信。
!anim xiaoman give
!call lu_letter take
> 她把信递过去。陆一鸣接过来，熟练地翻到背面，又翻回来。
!call lu_letter hold
陆一鸣：没有主题，没有抄送，没写优先级。
陆一鸣：对方什么诉求？
周逸：没写。
陆一鸣：那我处理不了。我现在只处理带诉求的，这是边界感。
陆一鸣：麻烦退回去，让他补充一下背景。
小满：退了十回了。
陆一鸣(闭眼)：那说明不重要。
!wait 1
> 信还捏在他手里。他没有还回来。
（周逸）：他把封口摸了三遍。
!wait 0.8
周逸：小满，烧吧。
小满：（她已经在找打火机了）嗯。
!turn xiaoman s
!anim xiaoman cast
!call burn_jiama
!sfx paper_big
!fade out 0.8
!set c3_kailu 1
!quest q3_inn 完成
!map maze_fog start

@scene ch3_maze_in
!tod paper:雪 0
!music maze_fog
!wind 0.1 0 0.1 0
!call fog_thick
!fade in 1.2
!title 纸境|云雾径
> 白。脚下有一小块地，别的都没有。
小满：路呢？
周逸：先往前。
!wait 0.5
!move zhouyi @in_zy walk nowait
!move xiaoman @in_xm walk nowait
!move ayun @in_yun walk nowait
> 他走了十步。雾更浓了。他走得更快。雾浓得能用手推。
周逸：……不对，越走能见度越低。
小满：那怎么办？
周逸：等一下，我查查。
!move zhouyi @in_zy walk
!anim zhouyi phone loop
!turn zhouyi w
> 他掏出手机，站在那里举着找信号。左边没有，右边没有。举高一点，没有。
!turn zhouyi e
!wait 1
!turn zhouyi n
!wait 1
!call fog_clear
> 雾自己散了。前面有路，一直都在。
!turn xiaoman zhouyi
小满(惊讶)：你查到了？
!anim zhouyi idle
!turn zhouyi xiaoman
周逸：没有。
!wait 0.8
!turn ayun zhouyi
!turn zhouyi ayun
阿云：你站住了。
!wait 0.8
周逸：……站住就行？
阿云：我不晓得。我没站住过。
!toast 越走雾越浓。站着不动，路会自己显出来
!call fog_free
!set c3_maze_in 1
!quest q3_maze 开始 穿过云雾径，找到陆一鸣 @maze_fog

@scene ch3_maze_calls
!move xiaoman @calls_xm walk nowait
!move ayun @calls_yun walk nowait
!move zhouyi @calls_zy walk
!cam focus @calls 13 1.5 nowait
> 雾里全是电话铃。五个纸片人围成一圈，中间坐着纸片的陆一鸣，两个肩膀各夹一只手机，手里还有三只。
纸片同事：有空电话吗？就两分钟。
纸片陆一鸣：有空。
纸片客户：在路上吗？拉个会。
纸片陆一鸣：在。有空。
纸片领导：睡了吗？
纸片陆一鸣：没有。有空。
!wait 1
!sfx phone_old
!cam focus @dad 7.5 1.4 nowait
> 地上还有一只小手机，老式的，响得很轻。屏幕上一个字：爸。
> 纸片陆一鸣用脚尖够到它，按了一下。
纸片陆一鸣：在开会，回头打。
!cam focus @calls 13 1.6 nowait
!wait 1.5
!call calls_turn
> 圈子转了一格，从头开始。
纸片同事：有空电话吗？就两分钟。
!wait 1
周逸：……五个他都说有空。
小满：那个小的，他说没空。
!wait 1.5
> 周逸摸了一下自己口袋里的手机。没有拿出来。
!cam release 1
!set c3_maze_calls 1

@scene ch3_maze_sheep
!move xiaoman @sheep_xm walk nowait
!move ayun @sheep_yun walk nowait
!move zhouyi @sheep_zy walk
!cam focus @sheep 13 1.5 nowait
> 雾里有栅栏，一只纸羊跳过去，又一只。旁边立着个计数器：4021。
!turn zhouyi @sheep
!turn xiaoman @sheep
纸羊：您好，第四千零二十二只。您还没睡？
周逸：没有。
纸羊：陆先生也没有。我们三班倒，跳了三年了。
小满：他数羊还派班？
纸羊：前年上的系统。以前我们是想跳就跳，现在每只间隔一点五秒，膝盖都不行了。
!wait 1
周逸：一点五秒太密了。得留着让他眼睛闭上。
纸羊：您懂行。那您一般数到多少？
周逸：我不数羊。我数工单。
纸羊：工单会跳吗？
周逸：会超时。
!wait 1.2
> 纸羊同情地看着他，把自己的一小撮毛揪下来，放在他手里。
纸羊：枕头底下。土办法。
!set sheep_wool 1
!cam release 1
!set c3_maze_sheep 1

@scene ch3_maze_bench
> 路中间横着一张长椅，牌子上写着：
> 请在此放空三十分钟。提前离开将影响您的评分。
周逸：绕过去。
> 绕不过去。长椅跟着他们挪。
小满：坐吧，坐吧。
!cam focus @seat_cam 11 1.5 nowait
!move xiaoman @seat_xm walk nowait
!move ayun @seat_yun walk nowait
!move zhouyi @seat_zy walk
!anim zhouyi sit loop
!anim xiaoman sit loop
> 阿云站在椅子旁边。椅子犹豫了一下，没有计较。
!wait 1.5
长椅：三十分钟，到。
周逸：好了。
> 他站不起来。
长椅：检测到您一直在等时间到。重新计时。
!wait 0.8
周逸：……这个有点东西。
小满：你别夸它！
!wait 1.5
? 
* 你吃过最难吃的外卖是什么？ -> food
* 我给你讲个笑话 -> joke
#food
小满：螺蛳粉，忘放粉了。
周逸：那是螺蛳汤。
小满：还没放螺蛳。
周逸：……那是热水。
小满：热水也没放，冷的！我给店家打电话，他说，姐，那你收到的是什么？我说，是个碗。
!wait 0.5
周逸(大笑)：哈。
!wait 0.6
小满(大笑)：哈哈哈哈是个碗！
!goto up
#joke
周逸：有一个产品经理，走进一家酒吧。
小满：然后呢？
周逸：没有然后。需求变了，不是酒吧了。
!wait 1
小满：……
小满：这什么玩意儿。
!wait 0.8
> 她憋了两秒，没憋住。
小满(大笑)：这什么玩意儿啊！
#up
!anim zhouyi idle
!anim xiaoman idle
!turn zhouyi xiaoman
!turn xiaoman zhouyi
> 两个人笑了好一会儿。笑完发现，不知道什么时候已经站起来了。
!call bench_gone
> 长椅不见了。
!wait 1
!mood 小满 无语
!move xiaoman @xm_front walk nowait
> 小满的笑先收了回去。她看了周逸一眼，走到前头去了。
!cam release 1
!set c3_maze_bench 1

@scene ch3_maze_xiaoman
!move zhouyi @xm_zy walk
!call fog_thick
!move xiaoman @xm_away tp
!move ayun @yun_away tp
!hush on
!anim zhouyi point
> 雾突然厚了。周逸伸出手，看不见自己的手指。
周逸：小满？
!wait 1
小满：在。
周逸：别动，等雾散。
小满：没动。
!wait 2
小满：周逸。
!wait 1
（周逸）：她第一次叫对。
周逸：嗯。
小满：你有没有回过什么话，回完就忘了的？
周逸：每天两百句。
小满：有没有哪句，你后来又想起来的？
!wait 1.5
周逸：有一句。回我妈的。
!wait 1.5
小满：没别的了？
!wait 1
周逸：应该还有吧。
周逸：怎么了？
!wait 2.5
!call fog_half
!hush off
!mood 小满 难过
> 雾散开了一点。小满站在三步远的地方，背对着他。
小满：走吧。
!call fog_free
!set c3_maze_xm 1

@scene ch3_boss_pre
!music none
!move xiaoman @boss_xm walk nowait
!move ayun @boss_yun walk nowait
!move zhouyi @boss_zy walk
!call fog_clear
!cam focus @boss_low 16 1.5
> 雾的尽头是一张巨大的吊床，用报表织的。吊床上面躺着一个东西，戴着眼罩，打着领带，一只手举着秒表。
躺平KPI：早安。今日松弛目标，一百二十分。
躺平KPI：昨日未达标者，今日加躺两小时。
> 陆一鸣躺在它肚子上，笔直的，手放在两边，眼睛睁得很大。
陆一鸣：我很放松。
陆一鸣：我现在非常放松。
周逸：他在抖。
小满：陆老师！下来！
陆一鸣：不行，这一组还没做完。
!wait 0.6
躺平KPI：新学员三名。请先做一个松弛测评。
躺平KPI：第一题。您最近一次什么都没干，是哪一天，干得怎么样？
!wait 1.2
> 没有人答得上来。
躺平KPI：不及格。
!cam release 0.5
!set c3_boss_pre 1
!battle boss_tangping
!tod paper:雪 0
!music none
!call fog_clear
> 秒表掉在地上，弹了两下，停了。
!call boss_down
!cam focus @boss_lu 10 1.6 nowait
> 吊床松开了。陆一鸣滚下来，坐在地上，领口歪着，头发也歪着。
!wait 1.5
陆一鸣：几点了？
周逸：不知道。
!wait 1
> 陆一鸣坐着，等自己着急起来。没有等到。
陆一鸣：那封信，还在我手里吗？
周逸：在你手里。
!fade out 1.5
!skill 阿云 yujuxue
!set c3_boss 1
!quest q3_maze 完成
!map cangshan inn_golden

@scene ch3_letter
!tod golden 0
!music none
!amb mountain_eve
!wind 0.4 0 0.3 0
!call lu_page 1
!fade in 1.5
> 露台。客人们都去厨房了。陆一鸣坐在台阶上，信放在膝盖上。
!cam focus luyiming 11 2.5 nowait
!turn zhouyi luyiming
!move xiaoman @xm_let walk nowait
陆一鸣：我先预判一下。三年前寄的，那会儿我刚辞职。八成是借钱，或者劝我回去上班，或者安排相亲。三选一。
!turn xiaoman luyiming
小满：你拆嘛。
!wait 1
!call lu_page 2
> 他拆了。
!letter luyiming
!wait 1.5
> 陆一鸣把信纸翻过来。背面是空的。
陆一鸣：还有一页吧。
周逸：就一页。
陆一鸣：他教了三十年语文。他写东西，不会没有主题的。
> 他把信纸举起来，对着太阳照。
陆一鸣：想起我了，然后呢？
!wait 1.9
陆一鸣：……然后呢？
!wait 0.8
!call letter_light
> 纸透着光。上面那行字，写之前打过草稿，铅笔印子还在。有好几行，都擦掉了，剩下这一句。
!wait 1.9
!cam focus luyiming 8.5 3 nowait
!call lu_page 0
!anim luyiming cry loop
陆一鸣(哭)：他，他就是……没什么事。
!wait 2.2
!move xiaoman @lu_side walk
!turn xiaoman luyiming
!call hand xiaoman cloth 1.7
> 小满把自己的扎染手帕递过去。陆一鸣擦了脸，脸也蓝了一块。
!wait 1.1
!move xiaoman @xm_pack walk nowait
!anim luyiming phone loop
> 他掏出手机。屏幕上有四百一十二条未读。他一条也没点，拨了一个号码。
!sfx phone_dial
!wait 1.5
陆一鸣：爸。
陆一鸣的爸爸：哦，一鸣啊。什么事？
!wait 1.1
陆一鸣：没什么事。
!wait 1.1
陆一鸣的爸爸：没事你打什么电话。
陆一鸣：嗯。
!wait 1.5
陆一鸣的爸爸：……吃了没？
陆一鸣：还没。爸你呢？
陆一鸣的爸爸：吃了。面。
陆一鸣：什么面？
!wait 1
陆一鸣的爸爸：就是面。
!wait 1.2
陆一鸣的爸爸：卧了个鸡蛋。
!wait 1.5
!anim luyiming cry loop
!face 陆一鸣 微笑
> 陆一鸣笑了，拿手背捂着眼睛。
!wait 1.1
!anim luyiming idle
!cam release 2
> 审计员从厨房探出头来。
审计员：陆老师，五点四十了，日落复盘还做吗？
!wait 1
> 陆一鸣看了看西边。
陆一鸣：……今天就看看。
!wait 1.1
> 他在回执上写了两个字，手一顺，后面又写了个"待跟进"。
> 他看了看，把"待跟进"划掉了。
!receipt luyiming
!sfx stamp
!add delivered 1
!stamp stamp_cangshan
!set c3_letter 1
!quest q3_rail 开始 去栏杆边上吹会儿风 @cangshan#rail
!save

@scene ch3_dingfeng
!quest q3_rail 完成
!music none
!move zhouyi @zy_rail walk nowait
!move ayun @yun_rail walk nowait
> 太阳快下山了。风从山口下来，凉的，有松针味。
!wait 1.1
!sfx car_quiet
!call guests_in
!move xiaoman @xm_pack walk nowait
!anim xiaoman work loop
!show luozong @terrace_in
!call luo_crew
!move luozong @terrace walk
!turn luozong 三号客人
!music luo
> 罗总上来了，后面跟着几个扛机器的人。他先看了看廊下的客人，再看阿云，最后才看表。
!turn luozong luyiming
!turn luyiming luozong
罗总(微笑)：陆老师，打扰您。合同的事不急，我今天是来请各位看个东西。
陆一鸣：罗总，我今天不太会说话。
罗总：那就更好了。不说话，看。
!turn luozong n
!cam focus @lake_view 20 2.5
> 栏杆上插着一排纸风车，呼啦呼啦转。底下是整个洱海，风在上面走，一道一道的纹。
罗总：苍山十九峰。每座峰上，我们放了一台机器，叫"定风"。
罗总：洱海一年刮两百多天的风。照片拍出来，人人都在皱眉头。
罗总：从今天起，不会了。
!wait 1
!anim luozong phone loop
> 他对着手机，声音很轻。
罗总：开吧。
!anim luozong idle
!sfx dingfeng_on
!call dingfeng_start
!wind 1 0 0 4
!amb none
!hush on
!wait 2.6
> 风车慢下来。最边上那只还想再转一圈，转了半圈，停住了。
> 洱海上的纹一道一道地平了。整个湖像一面镜子，把天端端正正地放在里头。
!wait 1.5
审计员：倒影！快拍快拍！
!call phones_up
> 所有人都举起了手机。
!wait 1.1
!wait 1.6
（周逸）：没有声音了。
!walkto @yun_side 0.8 去看看阿云
!turn zhouyi ayun
!cam focus ayun 8 2
!call ayun_reach
> 阿云站在栏杆边上。她抬起手，想去够那只风车，抬到一半，停住了。
阿云：奇怪。
阿云：抬不动了。
!wait 0.6
!call ayun_fade1
!wait 1.1
> 周逸看着她的手。隔着那只手，他看见了后面的栏杆。
!emote zhouyi !
!hush off
!call dingfeng_back
!cam focus @yun_luo 12 1.6 nowait
!turn luozong ayun
罗总：您别使劲。今天起，都不用使劲了。
罗总：您坐。
!wait 1
!anim ayun idle
!turn ayun luozong
阿云：我……还差一点的。
罗总：我知道。
> 他说这三个字的时候，没有笑。
!wait 1.1
!cam release 1.5
!turn luozong zhouyi
!turn zhouyi luozong
罗总(微笑)：说起来，这事要谢谢周老师。
周逸：我？
罗总：这套系统的底子，是跟贵公司买的。叫什么来着。"再快一分钟"。
周逸(惊讶)：……调度内核？
罗总：风也是一单一单的。哪一阵从哪个山口出来，几点到，谁去接，怎么走最短。以前是乱来的，现在，派单。
!wait 0.8
周逸：延迟多少？
罗总：四百毫秒。
周逸(得意)：那可以啊。我们线上也就三百八。
!wait 1.1
!cam focus xiaoman 9 2.2
!mood 小满 无语
!anim xiaoman idle
!turn zhouyi xiaoman
> 小满在后面收拾邮包。她的手停了。
!turn xiaoman zhouyi
小满：好用吧。
!wait 0.8
周逸：啊？
小满：我问你。好用吧？
!music none
!cam release 1.5
!wait 1
!call luo_leave
> 罗总看了看她，又看了看周逸。他往后退了一步，微微欠身，带着人走了。
!call guests_out
!set c3_dingfeng 1
!goto ch3_tanpai

@scene ch3_tanpai
!tod dusk 6
!cam focus @duo 13 2 nowait
!move xiaoman @xm_pack walk nowait
!move zhouyi @zy_face walk
!turn xiaoman zhouyi
!cam focus @duo 11 2
!mood 小满 无语
!mood 周逸 无语
周逸：小满？
小满：粤海二站。听过没有？
!wait 1
周逸：南山的？……去年一季度合并掉的。
小满：合并。
周逸：就是……
!cam focus xiaoman 6.8 2.5 nowait
小满：我是站长。
!wait 2.5
小满：四十二个骑手。车棚在科苑路边上，下雨漏，你们C座从窗户往下看，看得见我那个蓝棚子。
!wait 1
小满：你看见过没有？
!wait 1.5
周逸：……看见过。我以为是修车的。
!wait 2
!cam focus @duo 10 4 nowait
小满：前年九月，刮台风。你们那条"台风天照常派单"刚上。
小满：大鹏接了一单，晚上九点，系统给他二十三分钟。路上要过深南大道，五个红灯。
小满：你猜系统给那五个红灯，算了几秒？
!wait 2
> 周逸知道。
小满：零。
!wait 1.5
小满：最后一个灯，七十八秒。他还剩五十秒，楼就在对面。
!mood 小满 难过
!cam focus xiaoman 5.6 5 nowait
小满：他就过去了。
!wait 2.5
小满：腿断了两处。人躺在地上，雨那么大，手机在旁边一直响。
小满：你知道响什么？
!wait 1.5
小满："您有一笔订单即将超时。"
!wait 3
!mood 小满 无语
!mood 周逸 难过
小满：送哪儿的？科技园，C座，十九楼。
!wait 2
周逸：……酸菜鱼。
!wait 1.5
!cam focus @duo 7.5 2 nowait
> 小满看着他。
小满：你怎么知道是酸菜鱼？
!wait 2
周逸：那天晚上，我们组上线。老K点的。
周逸：没送到。退了款，送了一张五块的券。
!wait 3
小满：我申诉了。
小满：等灯没算进去，我写得清清楚楚。路口，秒数，照片。申诉了十一次。
小满：前面十次，是机器回的。第十一次，是个人。
!anim xiaoman phone loop
> 她把手机拿出来，没有翻，直接递到他面前。那张截图，她一直置顶着。
!call shot_open
小满：夜里两点十四分。念。
!wait 2
小满：念啊。
周逸：……算法策略，周逸。
小满：后面。
!call shot_read
周逸：收到。
!wait 3.5
!call shot_close
!anim xiaoman idle
小满：你不记得了吧。
!wait 2
!cam focus xiaoman 5.6 4 nowait
小满：我那天，高兴坏了。
小满：我跟站里的人说，有人看见了。有个叫周逸的，半夜两点还没睡，他看见了。
小满：我买了两箱可乐。
!wait 3
小满：等了三个月。等来一张通知，粤海二站时效末位，关停。
小满：最底下落款，还是你。
!wait 3
!cam focus @duo 7.5 2.5 nowait
!anim zhouyi talk
周逸：我……当时每天的反馈量……
!wait 1.5
周逸：我们归因的口径……
!wait 2
周逸：我……
!anim zhouyi idle
> 后面没有了。他的嘴还张着。
!wait 2.5
小满：你对齐啊。
!wait 3
小满：你写的那个最优解，里头没有红绿灯。
!cam focus @duo 19 6 nowait
!tod night 7
!wait 4
> 天黑下来了。没有风，树一动不动。
!wait 1.5
!cam focus @duo 10.5 3 nowait
小满：那张工单，是我录的。
小满：站长账号到现在没人注销，你们连这个都没看见。
小满：我在铺子里理旧信，翻出来一封。寄件人周逸，收件人周逸。我想，天底下还有这么巧的事。
小满：我就是想把你骗来，当面骂一顿。词我都写好了。三页。
!wait 1.5
周逸：……那你怎么没骂？
!wait 3
> 小满低着头，把邮包的带子绕在手上，绕了两圈，又松开。
!mood 小满 难过
!cam focus xiaoman 5.6 3 nowait
小满：你把碗洗了。
!wait 2.5
小满：我想，那就明天再骂。明天又去了喜洲。
!wait 3
!cam focus @pages 11 2.5 nowait
!move xiaoman @xm_rail walk
!anim xiaoman give
!call pages_drop
> 她从围裙口袋里掏出几张折好的纸，放在栏杆上，拿一只纸风车压住了。
小满：剩下的你自己看吧。我不想念了。
!wait 1.5
小满：第四封你自己送。
!cam focus @farewell 15 2.5
!turn zhouyi @path_down
!move xiaoman @path_down walk
!turn zhouyi xiaoman
> 她走到石阶口。
!wait 2
小满：山上晚上冷。
!wait 1
!move xiaoman @path_exit walk
!hide xiaoman
!leave xiaoman
!turn zhouyi @path_down
!cam focus zhouyi 10.5 3 nowait
!wait 3
> 周逸站着。阿云站在他旁边，淡得能看见她身后的灯。
> 谁也没说话。
!wait 1.5
!walkto @pages 1.5 栏杆上压着几张纸
!anim zhouyi give
!call pages_take
!wait 1.6
!fade out 2
!set c3_tanpai 1
!goto ch3_snow

@scene ch3_snow
!map cangshan snowpath
!tod night 0
!wind 0 0 0 0
!music none
!amb snow
!weather rain 0.3 0
!fade in 2
> 山道往上。该往下走的。他没有纠正自己。
!sfx phone_buzz
!anim zhouyi phone loop
> 老K：三期目标集团批了！55秒！兄弟们牛！
> 老K：@周一 看到回一下
> 输入框里有两个字，收到。
!call unsend
> 他一个字一个字地删掉了。
!wait 1.1
> 他点开另一个软件。
!ticket 明早 09:00　大理 → 深圳（改签 3 次，手续费 780 元）
!wait 1.1
（周逸）：六点半下山，来得及。
!sfx phone_off
> 手机没电了。屏幕里映出他自己。鼻子上有一个白点，化了。
!wait 1.1
> 又一个。
> 他抬起头。
!call snow_first
!cam pull 0.5 4
!weather snow 0.35 5
!wait 3
!turn zhouyi 2
!call reach zhouyi
> 他伸出手，掌心朝上，接了一片。
!wait 1.1
!anim zhouyi idle
!turn zhouyi ayun
!turn ayun zhouyi
阿云：今年下得不大。
> 她在前头，伞上落了雪，伞底下是空空的一点白。
阿云：我没什么力气。
!wait 1
阿云：前面有个屋子，采药人的，门不锁。你进去。
周逸：你呢？
阿云：我不怕冷。
!quest q3_hut 开始 往上走，去前面那间小屋 @cangshan#hut
!set c3_snow 1
!save

@scene ch3_hut
!tod night 0
!amb fire
!fade in 1
> 一张木床，一床旧被子，一个铁炉子。墙上钉着一张二〇〇八年的挂历，没人翻过。
!anim zhouyi kneel loop
> 周逸生了火。生了四次。
!move zhouyi @hut_stool walk direct
!call stool_sit zhouyi
!call page_on zhouyi 1
> 他把那三页纸摊在膝盖上。
!letter sanye
!wait 1.1
> 最后一行涂掉了，涂得很黑。他对着火看，看不出来是什么。
!wait 2.2
> 他把纸按原来的折痕折好，放进邮包最里面的一层。
!call page_on zhouyi 0
!wait 1.1
周逸：阿云。
阿云：嗯。
> 她在门外，靠着门框，没有进来。
周逸：我眯一会儿。手机没电了，六点半，你叫我一声。
阿云：好。
!call hut_sleep
!wait 1
!if sheep_wool wool
!goto s
#wool
> 他翻了翻口袋，摸出一小撮纸毛，看了看，塞到枕头底下。
#s
周逸(闭眼)：我一般睡不着的，我就是……
!wait 1.9
!cam pull 1 5
> 雪落在屋顶上。没有声音，但是能知道。
!wait 1.5
!fade out 4
!wait 3
!set c3_hut 1
!goto ch3_wake

@scene ch3_wake
!tod noon 0
!amb birds_snow
!weather none 0 0
!music snow_morning
!call hut_wake
!fade in 4
> 光。很厚的光。
!wait 1.5
（周逸）：……几点了。
> 枕头边上多了个充电宝，印着"半山松弛"。手机满格。他不记得有人来过。
!anim zhouyi phone
> 十点四十七分。
!wait 1.1
> 航空公司：您预订的 09:00 航班已起飞。祝您旅途愉快。
!ticket 09:00　已起飞（您不在上面）
!wait 1
（周逸）：……十一个小时。
!wait 1.1
> 他坐在床沿上，等着自己跳起来。
!wait 1.9
> 没有跳。
!skill 周逸 fadai
!stamp stamp_xue
!jiama xueshan
!move zhouyi @hut_door walk
!call snow_vista
!wait 2.2
> 门外一地的雪，干干净净，一个脚印都没有。对面是玉局峰，顶上停着一小片云，很薄。
> 阿云站在雪里，伞撑着。
!walkto @snow_yun 1.2 走过去。雪还没有人踩过
!turn zhouyi ayun
!turn ayun zhouyi
!call vista_close
周逸：你怎么没叫我？
阿云(惊讶)：你睡着了呀。
!wait 1.5
周逸：……嗯。
!wait 1
阿云：叫醒了，不就没有睡着了么。
周逸：飞机走了。
阿云：我看见了。它从我上头……从那边上头过去的。小小的。
!wait 1.1
!show luyiming @hut_path
!call lu_pot 1
!move luyiming @hut_yard walk
!turn luyiming zhouyi
!turn zhouyi luyiming
!turn ayun luyiming
> 陆一鸣深一脚浅一脚地上来了，端着一个保温桶。
陆一鸣：没什么事。
!wait 0.8
陆一鸣：我就是给你送碗面。
!call lu_pot 0
> 面上卧着一个鸡蛋。陆一鸣放下桶，在雪里站了一会儿，没有总结什么，就下去了。
!move luyiming @hut_path walk nowait
!call vista_sit
!move ayun @story_yun walk nowait
!move zhouyi @sill walk direct
!anim zhouyi sit loop
!wait 1.1
!hide luyiming
!call hand zhouyi bowl 14 eat
> 周逸坐在门槛上吃面。阿云看着那个鸡蛋。
周逸：分你一半？
阿云：……我今日没什么胃口。
!call egg_put
> 他还是把鸡蛋夹开了，放了一半在碗盖上，往她那边推了推。
!wait 1.5
!call yun_near
阿云：我同你讲一个人吧。
周逸：谁？
阿云：我认识的一个人。不是我。
周逸：……好。
!goto ch3_story

@scene ch3_story
!call story_papercut
!music story
阿云：从前有个姑娘，家里管得严。她喜欢上一个打猎的，苍山上的，会爬树，不爱说话。问他想不想我，他说，今日鱼多。
阿云：他们两个就住在玉局峰上。她怕冷，他就去找一件冬暖夏凉的衣裳，在罗荃寺里。
周逸：罗荃？
阿云：嗯，庙的名字。
!wait 1
（周逸）：……以前没有头发。
阿云：寺里有个法师，不肯给。把他打进洱海里头，变成一块石头。一头石骡子。
阿云：（她想起来，补了一句）他本来不像骡子的。
!wait 1.1
阿云：那个姑娘等不到他，就变成了一朵云。
阿云：她想看看他。水太深，看不见，她就吹。每年冬天吹，想把水吹开。只要吹开一条缝，看一眼就好。
!wait 0.4
!call story_blow
周逸：吹开了吗？
阿云：快了。
!wait 1.5
周逸：……吹了多久？
阿云：我来得早。她……她来得早。
!wait 1.5
阿云：有时候她也撑不住。手一松，就漏一点下来。
周逸：漏什么？
阿云：水呀。滴滴答答的。山底下的人就收衣服。
阿云：她很不好意思，赶紧收回去，接着吹。那几日就白费了。
!wait 1.5
周逸：她歇过吗？
阿云：没有。一歇，前头就白吹了。
周逸：谁说的？
!wait 1.9
> 阿云张了张嘴。
阿云：……没有人说。
!wait 2.2
!call egg_gone
> 碗盖上的半个鸡蛋不知道什么时候没有了。
!wait 1
周逸：你认识的这个人，挺厉害的。
阿云：（她低下头，拿伞尖在雪上点了一个小坑）还好。
!wait 1.5
> 她的影子落在雪上，几乎没有。
周逸：你平时睡吗？
!wait 1.1
阿云：……我们下山罢。
!call story_end
!wait 1
!sfx phone_buzz
!anim zhouyi phone loop
> 妈妈：吃饭了吗
> 周逸拍了一张雪，发过去。
> 妈妈：哎呀！！！
> 妈妈：秋裤穿了没有
!wait 1.1
> 他低头看了看自己的脚踝，没有立刻回。
!wait 1
> 周逸：没有。我去买一条。
!fade out 2
!set c3_done 1
!quest q3_hut 完成
!save
!map oldtown nowind

@scene ch3_qiuku
// 下山途中/古城口，可选。第三章末到第四章初
> 山脚下一家小店，挂着拖鞋、雨伞、草帽、秋裤。
周逸：秋裤有吗？
店主婶婶：有，红的。
周逸：别的颜色？
店主婶婶：有，深红的。
!wait 1
> 他买了深红的。在店后头换上，走出来，站了一会儿。
店主婶婶：暖和吧？
周逸：……膝盖一直是凉的，我现在才知道。
!wait 1.5
!anim zhouyi phone
> 他拍了张照片，发出去。
> 妈妈：红的好！！！
> 妈妈：你爸说怎么像年画
!set qiuku 1

@scene npc_luyiming_3
!if c3_letter late
陆一鸣：你的脚后跟着地了。
周逸：你怎么看出来的？
陆一鸣：我以前雇过一个顾问，专门看这个。一天八万。
!end
#late
陆一鸣：今天没有排行。屏幕我拿来当桌子了。

@scene npc_xiaoman_3
小满：走你的。
!wait 0.6
小满：……台阶滑，看着脚底下。

@scene npc_ayun_3
阿云：这条溪我认得，它小时候没有这样宽。

@scene npc_shenji_3
审计员：您好，您刚才看山看了两分十秒，请问满意吗？
周逸：你自己看过没有？
审计员：我在上班。

@scene npc_sanhao_3
三号客人：我报的七天班，今天第三天。
周逸：放松了吗？
三号客人：排第十四。我昨天十一。我现在很焦虑。

@scene look_paihang
> 松弛感排行榜。第一名"禅定"，附照片：一只布偶猫，四脚朝天。
> 备注：该学员从未参加任何课程。

@scene look_guali
> 二〇〇八年的挂历，停在十一月。那格里有人拿铅笔写着：下大雪，药没采成，睡了一天，舒服。
`
