// 解释器自测剧本：把 TECH 第 7 节的全部指令走一遍。用法 index.html?story=_sample&map=_ui&scene=t_all
export default String.raw`
@scene t_all
!set ch 1
!fade out 0
!fade in 0.3
!title 第一章 风|下关风——听不见的人
!music oldtown
!amb town
!tod golden 0
!wind 1 0 0.6 1
!weather petals 0.4 1
!sat 0.8 0
!muffle 0.3 0
!sfx page
周逸(疲惫)：我先对齐一下：这里是大理，对吧？信在柜台上，人在路上，中间差一个"签收"。
小满(得意)：你话好多。上车。
周逸(无语)：（她是不是在笑我。）
> 风从街口进来，把布幌子一面一面翻过去。
> 老K：红的那个关了没
阿云(微笑)：相公，今天，海底看得清吗？
周逸(惊讶)：谁是*相公*。
!emote zhouyi !
!move xiaoman 2 0 walk
!move 阿云 @p1 run nowait
!turn xiaoman 周逸
!turn zhouyi e
!anim xiaoman wave
!show anai -3 1
董阿奶：憨包。
!hide anai
!cam focus xiaoman 10 0.5
!cam pull 0.3 0.5
!cam release 0.5
!wait 0.2
? 他问你话呢
* 收到 -> a
* [if nope] 看不见的选项 -> b
* 海底？你说的是哪个海 -> b
#a
!set picked 1
!goto c
#b
!set picked 2
!add picked 1
#c
!if picked>=1 d
> 不该看见这句。
#d
!give kucha 2
!give guazi 1
!take guazi 1
!give stamp_laidou 1
!jiama kailu
!join xiaoman
!skill zhouyi fadai
!quest q1 去人民路，把第一封信给阿坤 @_ui
!goal 去人民路，把第一封信给卖唱的阿坤
!ticket 周日 09:00　大理 → 深圳（已出票）
!ticket 周一 09:00　大理 → 深圳（改签 1 次，手续费 210 元）
!letter akun
!receipt akun
!toast 换上了邮包
!call t_call
!battle test
!minigame none
!save
!goto t_two

@scene t_two
周逸：第二个场景接着演。
!leave xiaoman
!join xiaoman quiet
!set t_done 1
!map _ui2 door
周逸：换了张图，戏还在走。
!end
> 不该看见这句。

@scene t_enter
!fade in 0.3
周逸：（进场戏只演一次。）

@scene t_long
周逸：这是一段特别长的话，用来测试分页。他先说了一遍漏斗，又说了一遍口径，然后把第七页的"用户价值"和"业务价值"换了个位置，又换了回来；接着他发现第三页少了一层，第五页的"显著提升"没有数字，第九页的图例颜色和第八页对不上。最后他想起来，自己已经不在工位上了，这里没有第九页，只有一条长椅，和一面很大的湖。

@scene t_npc
小满：嗯？
`
