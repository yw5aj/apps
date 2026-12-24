# 全剧黑场（或定格）超过 2.2 秒的地方：python3 tools/qa/black.py 端口
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import pops; from pops import *
pops.rulemap(); PORT=sys.argv[1]; names={'小满':'xiaoman','阿云':'ayun','周逸':'zhouyi'}
MON="""()=>{window.__cl=[];let t0=0,at='';const f=document.querySelector('.fade');setInterval(()=>{const s=document.querySelector('.cutstill')||+getComputedStyle(f).opacity>.95,n=performance.now();if(document.querySelector('.card,.cred,.mini')){t0=0;return}if(s&&!t0){t0=n;at=game.story.at}if(!s&&t0){if(n-t0>2200)__cl.push([((n-t0)/1000).toFixed(1),at,game.story.at,game.S.map]);t0=0}},30);game.battle=async()=>({win:true,exp:0});game.minigame=async()=>({win:true,ok:true,score:80})}"""
seen=set()
with sync_playwright() as pw:
    b=pw.chromium.launch(args=ARGS)
    for s in scenes():
        if s['chained'] or not s['id'].startswith('ch'): continue
        m=pops.MAPS.get(s['id'],s['map']); m=s['map'] if m.startswith('_') else m
        try:
            g=Play(b,PORT,f"ch={s['ch']}&map={m}&party={','.join(dict.fromkeys(names.get(p,p) for p in s['party']))}&flags={','.join(s['flags'])}&hold=1",300,500); g.ev(MON)
            if g.ev('game.story.current')!=s['id']: g.run('!game.story.running',120); g.ev(f"()=>{{game.startScene('{s['id']}')}}")
            for _ in range(60):
                if g.run('!game.story.running',15): break
            for x in g.ev('__cl'):
                if (k:=str(x[1:]))not in seen: seen.add(k); print(s['id'],*x,flush=True)
            g.close()
        except Exception as e: print('!!',s['id'],str(e)[:100],flush=True)
print('完')
