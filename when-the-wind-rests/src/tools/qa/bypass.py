# 迷宫/长路：把"必经"的触发区当成墙，看能不能从入口绕到后面那个触发区。能绕过 = 可能走进死路。
import sys
from playwright.sync_api import sync_playwright
PORT=sys.argv[1] if len(sys.argv)>1 else '8155'
C=[('maze_wind','start',1,'c1_maze_in','ayun',['fan','boss_pre']),('maze_dye','default',2,'c2_maze_in','baby',['boss_pre']),('maze_fog','start',3,'c3_maze_in','bench',['xiaoman','boss']),('maze_fog','start',3,'c3_maze_in','xiaoman',['boss']),
('seabed','default',5,'c5_walk1','phones',['walk2','stone']),('seabed','default',5,'c5_walk1','walk2',['stone']),('pier','default',1,'c1_arrive','chase1',['chase2','ayun','town']),('pier','default',1,'c1_arrive','chase2',['ayun','town']),('pier','default',1,'c1_arrive','ayun',['town']),('pier','default',5,'c4_done,c5_pier','edge',['deep']),('zhoucheng','default',2,'c2_stop,c2_xizhou','yard_in',['sufen']),('cangshan','default',3,'c3_up','stall',['inn_door'])]
JS=r"""([block,to])=>{const e=game.eng,n=e.nav,h=.25,p=e.player,B=e.triggerList.filter(t=>t.id===block),T=to.map(id=>e.triggerList.find(t=>t.id===id)||(q=>q&&{...q.pos(),w:2.4,d:2.4,id})(e.interactables.find(i=>i.id===id)));
 const inn=(t,x,z,m=0)=>{const c=Math.cos(t.r||0),s=Math.sin(t.r||0),dx=x-t.x,dz=z-t.z;return Math.abs(dx*c-dz*s)<=t.w/2+m&&Math.abs(dx*s+dz*c)<=t.d/2+m};
 const run=blk=>{const seen=new Set(),q=[[Math.round(p.x/h),Math.round(p.z/h)]],hit={};seen.add(q[0].join());while(q.length&&seen.size<400000){const [i,j]=q.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=(i+a)+','+(j+b);if(seen.has(k))continue;const x=(i+a)*h,z=(j+b)*h;if(!n.walkable(x,z)||Math.abs(n.heightAt(x,z)-n.heightAt(i*h,j*h))>.45)continue;if(blk&&B.some(t=>inn(t,x,z)))continue;seen.add(k);q.push([i+a,j+b]);for(const t of T)if(t&&inn(t,x,z))hit[t.id]=1}}return [seen.size,Object.keys(hit)]};
 return {blockN:B.length,b:B.map(t=>[t.x,t.z,t.w,t.d]),open:run(false),blocked:run(true),miss:to.filter((_,i)=>!T[i])}}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for m,sp,ch,f,blk,to in C:
        g=b.new_page(viewport={'width':300,'height':200}); g.set_default_timeout(150000)
        g.add_init_script("const t=setInterval(()=>{const s=window.game&&game.story;if(s&&!s.__q){s.__q=1;s.run=async id=>true;clearInterval(t)}},1)")
        try:
            g.goto(f'http://localhost:{PORT}/index.html?q=low&fast=1&ch={ch}&flags={f}&party=zhouyi&map={m}&spawn={sp}'); g.wait_for_function("window.game&&game.eng&&!!game.eng.map&&game.mapDef",timeout=120000); g.wait_for_timeout(1500)
            r=g.evaluate(JS,[blk,to]); print('绕得过' if r['blocked'][1] else 'ok    ',m,'挡住',blk,'→',to,r,flush=True)
        except Exception as x: print('!!',m,str(x)[:200],flush=True)
        g.close()
    b.close()
