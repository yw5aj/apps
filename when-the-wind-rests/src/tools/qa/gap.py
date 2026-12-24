"""看着能过、其实过不去的窄缝：两个碰撞体之间 .3–.52 米，两头都走得到、绕过去又很远。gap.py oldtown,shop"""
import sys,json
from playwright.sync_api import sync_playwright
JS=r"""()=>{const e=game.eng,n=e.nav,T=e.player.navR||.28;e.stop?.();n._build();const w=n.gw,seen=new Uint8Array(n.grid.length),st=[n._snap(...n._cell(e.player.x,e.player.z))];while(st.length){const k=st.pop();if(k<0||k>=seen.length||seen[k]||!n.grid[k])continue;seen[k]=1;const i=k%w;if(i)st.push(k-1);if(i<w-1)st.push(k+1);st.push(k-w,k+w)}
 const at=(x,z)=>{const[a,b]=n._cell(x,z);return seen[b*w+a]},near=(o,x,z)=>{if(o.type==='circle'){const d=Math.hypot(x-o.x,z-o.z)||1;return[o.x+(x-o.x)/d*o.r,o.z+(z-o.z)/d*o.r]}const dx=x-o.x,dz=z-o.z,lx=Math.max(-o.w/2,Math.min(o.w/2,dx*o.c-dz*o.s)),lz=Math.max(-o.d/2,Math.min(o.d/2,dx*o.s+dz*o.c));return[o.x+lx*o.c+lz*o.s,o.z-lx*o.s+lz*o.c]}
 const L=[...n.static],out=[];for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(Math.hypot(a.x-b.x,a.z-b.z)>a.br+b.br+T*2)continue;let p=near(a,b.x,b.z),q=near(b,...p);for(let k=0;k<20;k++){p=near(a,...q);q=near(b,...p)}const d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<.3||d>=T*2)continue;const mx=(p[0]+q[0])/2,mz=(p[1]+q[1])/2,tx=-(q[1]-p[1])/d,tz=(q[0]-p[0])/d;if(!n._ground(mx,mz))continue;let A=0,B=0;for(let s=.4;s<1.1;s+=.15){if(!A&&at(mx+tx*s,mz+tz*s))A=s;if(!B&&at(mx-tx*s,mz-tz*s))B=s}if(!A||!B)continue;const P=n.path({x:mx+tx*A,z:mz+tz*A},{x:mx-tx*B,z:mz-tz*B});let l=0,c={x:mx+tx*A,z:mz+tz*A};for(const r of P||[]){l+=Math.hypot(r.x-c.x,r.z-c.z);c=r}out.push([+mx.toFixed(1),+mz.toFixed(1),+d.toFixed(2),+l.toFixed(1)])}
 return out.sort((a,b)=>b[3]-a[3])}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for m in sys.argv[1].split(','):
        g=b.new_page(viewport={'width':300,'height':200}); g.set_default_timeout(240000)
        g.goto(f'http://localhost:8155/index.html?q=low&ch=2&flags=c1_start,c1_print,c2_stop,c2_xizhou,c2_sufen,c2_letter,c2_boss,c2_done&party=zhouyi,xiaoman&map={m}'); g.wait_for_function("window.game&&game.eng&&!!game.eng.map&&!game.eng._loading"); g.wait_for_timeout(1000)
        r=g.evaluate(JS); print(m,len(r),r[:14]); sys.stdout.flush(); g.close()
    b.close()
