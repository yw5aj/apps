# 从“终章”到回标题：台词 + 转场信号，给冷读的人看。python3 tools/qa/ending_text.py 出文件
import re,sys,os
L=open(os.path.dirname(os.path.abspath(__file__))+'/../../site/js/story/scripts/ch5.js').read().split('\n'); out=[]; on=False
SC='ch5_tea ch5_zhouyi ch5_sitting ch5_week ch5_feast ch5_leave ch5_ride ch5_shenzhen ch5_back ch5_wipe ch5_review ch5_postcard ch5_you'.split()
for l in L:
    if l.startswith('@scene'): on=l.split()[1] in SC; continue
    if not on or not l.strip() or l[0] in '#*?': continue
    m=re.match(r'!(\S+)\s*(.*)',l)
    if not m: out.append(l); continue
    k,a=m.groups()
    if k=='fade': (out.append('【画面变黑 %s 秒】'%a.split()[-1]) if a.startswith('out') else None if any(x.startswith('【不黑场') for x in out[-6:]) else out.append('【画面亮起 %s 秒】'%a.split()[-1]))
    elif k=='cut': out.append('【不黑场，直接叠到下一个地方】')
    elif k=='wait' and float(a)>=1.5: out.append(f'【停 {a} 秒】')
    elif k=='title': out.append('【章节标题卡：%s】'%a.replace('|',' / '))
    elif k=='where': out.append(f'【左下角一行小字：{a}】')
    elif k=='music': out.append('【音乐停】' if a=='none' else f'【音乐换：{a.split()[0]}】')
    elif k=='amb' and 'feast' in a and '锅' not in ''.join(out[-6:]): out.append('【先听见锅铲声、人声】')
    elif k=='ticket': out.append(f'【车票卡：{a}】')
    elif k=='call' and a=='credits': out.append('【片尾字幕】')
    elif k=='call' and a=='to_title': out.append('【回到标题画面】')
    elif k=='letter': out.append('【展开一封信/明信片】')
    elif k=='receipt': out.append('【签收回执】')
    elif k=='quest' and '开始' in a: out.append('【任务条：%s】'%a.split('开始')[1].split('@')[0].strip())
    elif k=='minigame': out.append('【玩家自己写信】')
open(sys.argv[1],'w').write('\n'.join(out)); print(len(out))
