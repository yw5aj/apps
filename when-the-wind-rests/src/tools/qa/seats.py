# 每张长椅从四个方向走过去坐下、再起身，轨迹不许穿过椅背。python3 tools/qa/seats.py [端口]
import sys,json
from playwright.sync_api import sync_playwright
PORT=sys.argv[1] if len(sys.argv)>1 else '8155'
JS=r"""async()=>{const e=game.eng,p=e.player,nav=e.nav,{seatFrame,faceAngle}=await import('./js/engine/actors.js');game.world.lock(true);const out=[];
 const cross=(a,b,c,d)=>{const o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0};
 const S=e.interactables.filter(i=>(i.kind==='bench'||i.id==='sit')&&i.anim!=='sitGround'&&!i.open);
 for(const it of S){const q=it.pos(),s={x:q.x,z:q.z,face:it.face??'n'},a=faceAngle(s.face),F=[Math.sin(a),Math.cos(a)],R=[F[1],-F[0]],K=seatFrame(nav,s),W=(f,r)=>[s.x+F[0]*f+R[0]*r,s.z+F[1]*f+R[1]*r],A=W(-.2,-.8),B=W(-.2,.8),row=[];
  for(const [n,f,r] of [['前',2,0],['后',-2,0],['左',0,-2.4],['右',0,2.4]]){let [x,z]=W(f,r);const g=nav.nearest?nav.nearest(x,z):{x,z};p.teleport(g.x,g.z);const tr=[[p.x,p.z]];let done=0;const pr=p.moveTo(s.x,s.z,{seat:s}).then(v=>done=v?1:2);let t=0;while(!done&&t<300){p.update(.05);tr.push([p.x,p.z]);t++;if(t%20===0)await 0}await 0;await 0;
   let hit=0;for(let i=1;i<tr.length;i++)if(cross(tr[i-1],tr[i],A,B))hit++;const end=Math.hypot(p.x-s.x,p.z-s.z);
   // 起身走回原处
   const u=[[p.x,p.z]];let d2=0;p.moveTo(g.x,g.z).then(v=>d2=v?1:2);t=0;while(!d2&&t<300){p.update(.05);u.push([p.x,p.z]);t++;if(t%20===0)await 0}await 0;await 0;let h2=0;for(let i=1;i<u.length;i++)if(cross(u[i-1],u[i],A,B))h2++;
   row.push(n+(hit?' 穿'+hit:' ok')+(end>.15?' 没到'+end.toFixed(1):'')+(h2?' 起身穿':'')+(Math.hypot(p.x-g.x,p.z-g.z)>.6?' 没回去':'')+(Math.hypot(g.x-x,g.z-z)>1?'(起点挪)':''))}
  out.push([it.id,K.sides.length,row.join('｜')])}
 return out}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    F='c1_start,c1_print,c2_stop,c2_xizhou,c2_sufen,c2_letter,c2_boss,c2_done'
    for m in 'zhoucheng pier oldtown shop cangshan erhai_road shuanglang seabed maze_wind maze_dye maze_fog hotel'.split():
        g=b.new_page(viewport={'width':300,'height':200}); g.set_default_timeout(150000); g.on('pageerror',lambda e:print('PE',str(e)[:300]))
        try:
            g.goto(f'http://localhost:{PORT}/index.html?q=low&ch=2&flags={F}&party=zhouyi&map={m}'); g.wait_for_function("window.game&&game.eng&&!!game.eng.map"); g.wait_for_timeout(1200)
            print('==',m); [print('  ',*r) for r in g.evaluate(JS)]; sys.stdout.flush()
        except Exception as x: print('!!',m,str(x)[:300])
        g.close()
    b.close()
