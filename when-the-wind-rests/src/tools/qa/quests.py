# 每条任务：只带"任务刚开始"时的旗标，直接走到插旗的地方、或直接跟那个人说话，主线必须往下走（不能没反应、不能只是闲聊）。
# python3 tools/qa/quests.py [端口] [任务id 前缀]
import re,sys,glob,os
from playwright.sync_api import sync_playwright
PORT=sys.argv[1] if len(sys.argv)>1 else '8155'; PRE=sys.argv[2] if len(sys.argv)>2 else ''
D=os.path.join(os.path.dirname(__file__),'../../site/js/story/scripts')
flags=[]; here='office'; jobs=[]
for n in range(6):
    L=open(f'{D}/ch{n}.js').read().split('\n'); pend=[]
    def flush():
        for j in pend: j['flags']=list(flags); j['here']=here; jobs.append(j)
        pend.clear()
    for i,l in enumerate(L):
        if l.startswith('@scene'):
            if not (i>1 and any(x.startswith('!goto') and l.split()[1] in x for x in L[max(0,i-4):i])): flush()
        if m:=re.match(r'!set (\w+)(?: (\S+))?',l):
            if m[1]!='ch' and m[2]!='0': flags.append(m[1]+('' if m[2] in(None,'1') else '='+m[2]))
        if m:=re.match(r'!map (\w+)',l): here=m[1]
        if m:=re.match(r'!quest (\w+) 完成',l): pend[:]=[p for p in pend if p['q']!=m[1]]   # 同一段戏里连着演完的，玩家没有机会走丢
        if m:=re.match(r'!quest (\w+) (开始|更新) (.*?) @(\w+)(?:#([\w-]+))?\s*$',l): pend[:]=[p for p in pend if p['q']!=m[1]]; pend.append(dict(q=m[1],st=m[2],text=m[3],map=m[4],at=m[5],ch=n,line=i+1))
    flush()
JS=r"""async([at,talkTo])=>{const g=game,e=g.eng,p=e.player,log=window.__log;const tick=async n=>{for(let i=0;i<n;i++){e.step(.05,false);await new Promise(r=>setTimeout(r,4))}};
 log.length=0;await tick(6);const m0=g.mapDef.id;
 const idle=async()=>{for(let i=0;i<60&&!log.length;i++){await tick(3);if(g.mapDef.id!==m0&&g.eng.map&&i>25)break}};
 const out=[];
 const T=(e.triggerList||[]).filter(t=>t.id===at);const I=(e.interactables||[]).filter(i=>i.id===at);
 if(T.length){const t=T[0],q=e.nav.nearest?e.nav.nearest(t.x,t.z):t;p.enabled=true;p.teleport(q.x,q.z);await idle();out.push('走到:'+(log[0]||(g.mapDef.id!==m0?'→'+g.mapDef.id:'没反应')))}
 else if(I.length){const q=I[0].pos();p.enabled=true;const n=e.nav.nearest(q.x+.5,q.z+.8);p.teleport(n.x,n.z);await tick(2);await new Promise(r=>setTimeout(r,500));g.world.interact(I[0]);await idle();out.push('互动:'+(log[0]||(g.mapDef.id!==m0?'→'+g.mapDef.id:'没反应')))}
 else out.push('此图没有 #'+at);if(/没反应$/.test(out[0]))await new Promise(r=>setTimeout(r,600));if(g.mode==='menu')out[0]=out[0].replace('没反应','打开地图');
 return out.join(' ')}"""
who={'inn_door':'luyiming','yard_in':'sufen','stall':'土豆奶奶','printer':None,'to_shop':None}
if __name__=='__main__':
  with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); bad=0
    def go(j,m,at):
        party=['zhouyi','zhouyi,xiaoman','zhouyi,xiaoman,ayun','zhouyi,xiaoman,ayun','zhouyi','zhouyi'][j['ch']]
        if j['q']=='q1_print': party='zhouyi'   # 这时小满还没入队
        g=b.new_page(viewport={'width':300,'height':200}); g.set_default_timeout(150000); err=[]; g.on('pageerror',lambda e:err.append(str(e)[:160]))
        g.add_init_script("window.__log=[];const t=setInterval(()=>{const s=window.game&&game.story;if(s&&!s.__q){s.__q=1;s.run=async id=>{__log.push(id);return true};clearInterval(t)}},1)")
        try:
            g.goto(f"http://localhost:{PORT}/index.html?q=low&fast=1&ch={j['ch']}&flags={','.join(dict.fromkeys(j['flags']))}&party={party}&map={m}"); g.wait_for_function("window.game&&game.eng&&!!game.eng.map&&game.mapDef",timeout=120000); g.wait_for_timeout(1500)
            ent=g.evaluate("window.__log.slice()"); r=g.evaluate(JS,[at,None]) if at else ('进图:'+(ent[0] if ent else '没反应'))
            if at and ent: r='(进图戏 '+ent[0]+') '+r
        except Exception as x: r='!! '+str(x)[:120]
        g.close(); return r+(' PE '+err[0] if err else '')
    for j in jobs:
        if not j['q'].startswith(PRE): continue
        R=[]
        for at in ([j['at'],who.get(j['at'])] if who.get(j['at']) else [j['at']]):
            r=go(j,j['map'],at)
            for m in dict.fromkeys([j['here'],'oldtown','pier']):   # 旗插在路上：门在哪张图就在哪张图试
                if '此图没有' not in r: break
                if m!=j['map']: r=go(j,m,at)+f'（在 {m}）'
            R.append((at or '进图')+' '+r)
        ok=all(re.search(r'(走到|互动|进图戏|进图)[: ](?!npc_|look_|没反应|此图)',x.split(' ',1)[1]) or (j['at'] is None and j['map'].startswith(('maze','hotel'))) for x in R); ok=ok or j['q']=='q5_walk'; bad+=not ok   # q5_walk：路口那段戏绕不过去，见 bypass.py
        print('ok ' if ok else 'BAD',j['q'],j['st'],f"ch{j['ch']}.js:{j['line']}",j['text'],'@'+j['map'],'｜'.join(R),flush=True)
    b.close(); print('问题',bad)
