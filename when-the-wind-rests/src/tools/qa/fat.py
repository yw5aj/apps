"""碰撞体比看得见的东西大多少。逐个碰撞体，在它自己的坐标里量可见物的四边，列出空出来超过 .18 米、而且主角走得到的那几边。fat.py oldtown,shop [端口]"""
import sys,json
from playwright.sync_api import sync_playwright
JS=r"""()=>{const e=game.eng,nav=e.nav;e.stop?.();nav._build();const S=.08,cell=new Set(),chars=new Set();for(const a of [e.player,...e.followers.list,...e.npcs.values()])if(a?.obj)chars.add(a.obj)
 const vis=o=>{for(let p=o;p;p=p.parent){if(!p.visible&&!p.userData.lod||chars.has(p))return false}return true};e.scene.updateMatrixWorld(true);const M=e.player.obj.matrixWorld.clone(),K=v=>Math.floor(v/S)
 const tri=(P,i,j,k,m)=>{const g=n=>{const x=P.getX(n),y=P.getY(n),z=P.getZ(n);return[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]]};const a=g(i),b=g(j),c=g(k);const L=Math.max(Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),Math.hypot(a[0]-c[0],a[1]-c[1],a[2]-c[2]),Math.hypot(b[0]-c[0],b[1]-c[1],b[2]-c[2]));if(L>16)return;if(Math.max(a[0],b[0],c[0])<nav.x0||Math.min(a[0],b[0],c[0])>nav.x1||Math.max(a[2],b[2],c[2])<nav.z0||Math.min(a[2],b[2],c[2])>nav.z1)return;const n=Math.max(1,Math.ceil(L/.07))
  for(let u=0;u<=n;u++)for(let w=0;w<=n-u;w++){const s=u/n,t=w/n,r=1-s-t,x=a[0]*r+b[0]*s+c[0]*t,z=a[2]*r+b[2]*s+c[2]*t,h=a[1]*r+b[1]*s+c[1]*t-nav.heightAt(x,z);if(h>.12&&h<1.5)cell.add(K(x)*20011+K(z))}}
 e.scene.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||!vis(o))return;const q=[].concat(o.material)[0];if(!q||q.visible===false)return;const g=o.geometry,P=g.attributes.position;if(!P)return;if(!g.boundingSphere)g.computeBoundingSphere();if(g.boundingSphere.radius>150)return;const I=g.index,N=I?I.count:P.count;const run=m=>{for(let t=0;t<N;t+=3)I?tri(P,I.getX(t),I.getX(t+1),I.getX(t+2),m):tri(P,t,t+1,t+2,m)}
  if(o.isInstancedMesh){if(o.count*N>9e5)return;const c=M.clone();for(let i=0;i<o.count;i++){o.getMatrixAt(i,c);c.premultiply(o.matrixWorld);run(c.elements)}}else run(o.matrixWorld.elements)})
 const w=nav.gw,seen=new Uint8Array(nav.grid.length),st=[nav._snap(...nav._cell(e.player.x,e.player.z))];while(st.length){const k=st.pop();if(k<0||k>=seen.length||seen[k]||!nav.grid[k])continue;seen[k]=1;const i=k%w;if(i)st.push(k-1);if(i<w-1)st.push(k+1);st.push(k-w,k+w)}
 const reach=(x,z)=>{const [a,b]=nav._cell(x,z);for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if(seen[(b+j)*w+a+i])return true;return false},out=[]
 for(const o of nav.static){const C=o.c??1,s=o.s??0,hw=o.type==='box'?o.w/2:o.r,hd=o.type==='box'?o.d/2:o.r;if(hw*2>30||hd*2>30)continue;const at=(lx,lz)=>[o.x+lx*C+lz*s,o.z-lx*s+lz*C],has=(lx,lz)=>{const[x,z]=at(lx,lz);return cell.has(K(x)*20011+K(z))}
  let any=false;const side=[0,0,0,0],D=.06;const scan=(k,len,dep)=>{for(let d=0;d<Math.min(dep*2,1.6);d+=D){for(let t=-len;t<=len;t+=D){const p=k===0?[hw-d,t]:k===1?[-hw+d,t]:k===2?[t,hd-d]:[t,-hd+d];if(has(...p)){any=true;return d}}}return -1}
  side[0]=scan(0,hd,hw);side[1]=scan(1,hd,hw);side[2]=scan(2,hw,hd);side[3]=scan(3,hw,hd);const n=[[hw+.4,0],[-hw-.4,0],[0,hd+.4],[0,-hd-.4]].map(q=>reach(...at(...q)))
  if(!any){if(n.some(Boolean))out.push([9,'空',o.type,+o.x.toFixed(2),+o.z.toFixed(2),+(hw*2).toFixed(2),+(hd*2).toFixed(2),+(o.rot||0).toFixed(2)]);continue}
  const f=side.map((v,i)=>n[i]&&v>.18?+v.toFixed(2):0);if(f.some(Boolean))out.push([Math.max(...f),f.join('/'),o.type,+o.x.toFixed(2),+o.z.toFixed(2),+(hw*2).toFixed(2),+(hd*2).toFixed(2),+(o.rot||0).toFixed(2)])}
 return {总:nav.static.size,虚胖:out.length,表:out.sort((a,b)=>b[0]-a[0])}}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for m in sys.argv[1].split(','):
        g=b.new_page(viewport={'width':300,'height':200}); g.set_default_timeout(240000)
        try:
            g.goto(f'http://localhost:{sys.argv[2] if len(sys.argv)>2 else 8155}/index.html?q=low&ch=2&flags=c1_start,c1_print,c2_stop,c2_xizhou,c2_sufen,c2_letter,c2_boss,c2_done&party=zhouyi,xiaoman&map={m}'); g.wait_for_function("window.game&&game.eng&&!!game.eng.map&&!game.eng._loading"); g.wait_for_timeout(1200)
            r=g.evaluate(JS); print('==',m,'共',r['总'],'虚胖',r['虚胖']); [print('  ',*x[1:]) for x in r['表'][:22]]; sys.stdout.flush()
        except Exception as x: print('!!',m,str(x)[:200])
        g.close()
    b.close()
