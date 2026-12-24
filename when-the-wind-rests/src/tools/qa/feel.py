"""走路手感：每张图撒点、八方向各推 1.5 秒，不渲染、只走主角那一步。用法 feel.py oldtown,shop [端口] [每图点数]
卡住=推着杆却连着 .25 秒几乎不动；冤枉卡=卡住时往旁边让半步以内就有路；横漂=正对着推、人却往旁边滑出去"""
import sys,json
from playwright.sync_api import sync_playwright
MAPS=sys.argv[1].split(','); PORT=sys.argv[2] if len(sys.argv)>2 else '8155'; N=int(sys.argv[3]) if len(sys.argv)>3 else 120
JS=r"""(N)=>{const e=game.eng,nav=e.nav,p=e.player,inp=e.input;e.stop?.();nav._build();let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647}
 const w=nav.gw,seen=new Uint8Array(nav.grid.length),st=[nav._snap(...nav._cell(p.x,p.z))];while(st.length){const k=st.pop();if(k<0||k>=seen.length||seen[k]||!nav.grid[k])continue;seen[k]=1;const i=k%w;if(i)st.push(k-1);if(i<w-1)st.push(k+1);st.push(k-w,k+w)}
 const cells=[];for(let k=0;k<seen.length;k++)if(seen[k])cells.push(k);if(!cells.length)return null
 const h0={x:p.x,z:p.z};p.hold=null;p.enabled=true;inp.enabled=true;const dt=1/60,PR=p.navR||.28;let runs=0,ask=0,got=0,stuck=0,snag=0,drift=0,free=0,freeT=0;const S=[],trap=[]
 const clear=(x,z,dx,dz,L)=>{for(let s=.1;s<=L;s+=.1)if(!nav.walkable(x+dx*s,z+dz*s,PR))return false;return true}
 const t2=e.triggerList;e.triggerList=[]
 for(let n=0;n<N;n++){const k=cells[rnd()*cells.length|0],X=nav.x0+(k%w+.5)*.3,Z=nav.z0+((k/w|0)+.5)*.3
  for(let a=0;a<8;a++){const an=a*Math.PI/4,dx=Math.cos(an),dz=Math.sin(an);p.teleport(X,Z,'s');p.stop();p.vel=0;inp.stick.on=true;inp.stick.x=dx;inp.stick.y=dz;inp._runOn=true;let still=0,hit=null,lat=0
   for(let f=0;f<90;f++){const x=p.x,z=p.z;p.update(dt);const v=Math.hypot(p.x-x,p.z-z)/dt;ask+=p.runSpeed*dt;got+=((p.x-x)*dx+(p.z-z)*dz);if(f>12&&v<p.runSpeed*.1){if(++still>15&&!hit)hit=[p.x,p.z]}else still=0
     if(f>12&&Math.abs((p.x-x)*dx+(p.z-z)*dz)<v*dt*.35)lat+=v*dt}
   runs++;if(clear(X,Z,dx,dz,3)){free++;freeT+=Math.hypot(p.x-X,p.z-Z)/(p.runSpeed*1.5)}
   if(lat>.8)drift++
   {const X1=p.x,Z1=p.z;let out=false;for(let b=0;b<8&&!out;b++){p.x=X1;p.z=Z1;inp.stick.x=Math.cos(b*Math.PI/4);inp.stick.y=Math.sin(b*Math.PI/4);for(let f=0;f<30;f++)p.update(dt);if(Math.hypot(p.x-X1,p.z-Z1)>.6)out=true}if(!out)trap.push([+X1.toFixed(1),+Z1.toFixed(1)]);p.x=X1;p.z=Z1}
   if(hit){stuck++;let ok=false;for(const o of [.15,.3,.45,.6])for(const s of [1,-1]){const x=hit[0]-dz*o*s,z=hit[1]+dx*o*s;let side=true;for(let t=.1;t<=o;t+=.1)if(!nav.walkable(hit[0]-dz*t*s,hit[1]+dx*t*s,PR-.03))side=false;if(side&&clear(x,z,dx,dz,1)){ok=true}}if(ok){snag++;S.push([+hit[0].toFixed(1),+hit[1].toFixed(1),a])}}}}
 inp.stick.on=false;inp.stick.x=inp.stick.y=0;e.triggerList=t2;p.teleport(h0.x,h0.z,'s')
 const m=new Map();for(const s of S){const k=Math.round(s[0]*1.5)+','+Math.round(s[1]*1.5);m.set(k,[(m.get(k)?.[0]||0)+1,s])}
 return {出不来:trap.length,出不来在:trap.slice(0,5),推:runs,空地实速:+(freeT/free).toFixed(3),前进比:+(got/ask).toFixed(3),卡住:+(stuck/runs*100).toFixed(1),冤枉卡:+(snag/runs*100).toFixed(1),横漂:+(drift/runs*100).toFixed(1),多发:[...m.values()].sort((a,b)=>b[0]-a[0]).slice(0,5).map(v=>v[0]+'次@'+v[1].join(' '))}}"""
# 手指：真的发触摸事件，量起步、收步、反向
INP=r"""()=>{const e=game.eng,nav=e.nav,p=e.player,inp=e.input,c=e.canvas;e.stop?.();nav._build();p.enabled=inp.enabled=true;p.stop();inp._endStick();inp.pt.clear();const dt=1/60;const tl=e.triggerList;e.triggerList=[]
 let best=null;for(let k=0;k<nav.grid.length&&!best;k+=7){const x=nav.x0+(k%nav.gw+.5)*.3,z=nav.z0+((k/nav.gw|0)+.5)*.3;let ok=nav.grid[k];for(let s=-5;ok&&s<=5;s+=.25)if(!nav.walkable(x+s,z,.4))ok=0;if(ok)best=[x,z]}if(!best)return '没有够大的空地'
 const r=c.getBoundingClientRect(),ev=(t,x,y)=>(t==='pointerdown'?c:window).dispatchEvent(new PointerEvent(t,{pointerId:5,pointerType:'touch',clientX:r.left+x,clientY:r.top+y,bubbles:true,button:0}));const o={},step=()=>{const x=p.x;p.update(dt);return (p.x-x)/dt}
 const X0=200,Y0=400,reset=()=>{ev('pointerup',0,0);inp._endStick();p.teleport(best[0],best[1],'s');p.vel=0;p.stop()}
 // 起步：手指 60ms 内滑出 60px
 reset();ev('pointerdown',X0,Y0);let t=0,f0=null,f9=null;for(let i=1;i<60;i++){ev('pointermove',X0+Math.min(60,i*15),Y0);const v=step();t+=dt;if(f0===null&&v>.3)f0=t;if(f9===null&&v>.9*p.runSpeed)f9=t}o.起步ms=[f0,f9].map(v=>v&&Math.round(v*1000))
 // 收步
 ev('pointerup',X0+60,Y0);let s=p.x;t=0;for(let i=0;i<60;i++){const v=step();if(Math.abs(v)>.1)t+=dt}o.松手=[Math.round(t*1000)+'ms',+(p.x-s).toFixed(2)+'m']
 // 反向：推到 110px 再以 900px/s 往回
 reset();ev('pointerdown',X0,Y0);let fx=X0;for(let i=0;i<40;i++){fx=Math.min(X0+110,fx+15);ev('pointermove',fx,Y0);step()}let back=0;t=0;for(let i=0;i<60;i++){fx-=6;back+=6;ev('pointermove',fx,Y0);t+=dt;if(step()<-.3)break}o.反向=[back+'px',Math.round(t*1000)+'ms'];reset()
 // 键盘
 inp.keys.add('KeyD');t=0;f9=null;let v=0;for(let i=0;i<60;i++){v=step();t+=dt;if(f9===null&&v>.9*(p.running?p.runSpeed:p.speed))f9=t}o.键盘=['顶速'+v.toFixed(2),Math.round(f9*1000)+'ms'];inp.keys.clear();reset();e.triggerList=tl;return o}"""
if __name__=='__main__':
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); first=True
    for m in MAPS:
        g=b.new_page(viewport={'width':440,'height':860}); g.set_default_timeout(180000); g.on('pageerror',lambda e:print('PE',str(e)[:200]))
        try:
            g.goto(f'http://localhost:{PORT}/index.html?q=low&ch=2&flags=c1_start,c1_print,c2_stop,c2_xizhou,c2_sufen,c2_letter,c2_boss,c2_done&party=zhouyi,xiaoman&map={m}'); g.wait_for_function("window.game&&game.eng&&!!game.eng.map&&!game.eng._loading"); g.wait_for_timeout(1500)
            if first or m=='oldtown':
                r=g.evaluate(INP); print('手指',m,json.dumps(r,ensure_ascii=False)); first=isinstance(r,str)
            print(m,json.dumps(g.evaluate(JS,N),ensure_ascii=False)); sys.stdout.flush()
        except Exception as x: print('!!',m,str(x)[:300])
        g.close()
    b.close()
