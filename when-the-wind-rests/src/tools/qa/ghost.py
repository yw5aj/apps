import sys,json
from playwright.sync_api import sync_playwright
MAPS=sys.argv[1].split(',')
JS=r"""()=>{const e=game.eng,nav=e.nav,THREE=e.THREE||window.THREE;nav._build?.();const S=.15,cell=new Map(),v=[];const root=e.scene;let me=0
 const T=[0,1,2].map(()=>({x:0,y:0,z:0}));
 const skipM=m=>{const a=Array.isArray(m.material)?m.material[0]:m.material;return !a||!a.visible||a.transparent&&a.opacity<.5}
 const chars=new Set();for(const a of [e.player,...(e.followers?.list||[]),...(e.npcs?.values?[...e.npcs.values()]:[])])if(a?.obj)chars.add(a.obj);
 const vis=o=>{for(let p=o;p;p=p.parent){if(!p.visible||chars.has(p))return false}return true}
 root.updateMatrixWorld(true);
 const tri=(P,i,j,k,M,nm)=>{const g=n=>{const x=P.getX(n),y=P.getY(n),z=P.getZ(n),m=M.elements;return [m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]]};const a=g(i),b=g(j),c=g(k);
  const L=Math.max(Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),Math.hypot(a[0]-c[0],a[1]-c[1],a[2]-c[2]),Math.hypot(b[0]-c[0],b[1]-c[1],b[2]-c[2]));if(L>14)return;const n=Math.max(1,Math.ceil(L/.1));
  if(Math.max(a[0],b[0],c[0])<nav.x0||Math.min(a[0],b[0],c[0])>nav.x1||Math.max(a[2],b[2],c[2])<nav.z0||Math.min(a[2],b[2],c[2])>nav.z1)return;
  for(let u=0;u<=n;u++)for(let w=0;w<=n-u;w++){const s=u/n,t=w/n,r=1-s-t,x=a[0]*r+b[0]*s+c[0]*t,y=a[1]*r+b[1]*s+c[1]*t,z=a[2]*r+b[2]*s+c[2]*t;const h=y-nav.heightAt(x,z);if(h<.45||h>1.25)continue;const q=Math.floor(x/S)+','+Math.floor(z/S);let o=cell.get(q);if(!o)cell.set(q,o={n:0,lo:9,hi:0,nm:{}});o.n++;o.lo=Math.min(o.lo,h);o.hi=Math.max(o.hi,h);o.nm[nm]=1}}
 root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!vis(o)||skipM(o))return;const g=o.geometry,P=g.attributes.position;if(!P)return;if(g.boundingSphere===null)g.computeBoundingSphere();if(g.boundingSphere.radius>150)return;const I=g.index,N=I?I.count:P.count;if(N>900000)return;let nm=o.name||o.parent?.name||o.material.name||'?';me++;for(let q=0;q<N;q+=3)I?tri(P,I.getX(q),I.getX(q+1),I.getX(q+2),o.matrixWorld,nm):tri(P,q,q+1,q+2,o.matrixWorld,nm)});
 // 走得到（从主角连通）且有实物
 const w=nav.gw,seen=new Uint8Array(nav.grid.length),c0=nav._cell(e.player.x,e.player.z),st=[nav._snap(...c0)];while(st.length){const k=st.pop();if(k<0||seen[k]||!nav.grid[k])continue;seen[k]=1;const i=k%w;if(i)st.push(k-1);if(i<w-1)st.push(k+1);st.push(k-w);if(k+w<seen.length)st.push(k+w)}
 const bad=[];for(const [q,o] of cell){const [i,j]=q.split(',').map(Number),x=(i+.5)*S,z=(j+.5)*S;if(o.hi-o.lo<.3&&o.n<6)continue;const [a,b]=nav._cell(x,z);if(!seen[b*w+a]||!nav.walkable(x,z,.05))continue;bad.push([x,z,o])}
 const cl=[];const left=new Set(bad);for(const b of bad){if(!left.has(b))continue;left.delete(b);const g=[b],s=[b];while(s.length){const p=s.pop();for(const q of left)if(Math.hypot(p[0]-q[0],p[1]-q[1])<.36){left.delete(q);g.push(q);s.push(q)}}cl.push(g)}
 return {me,cells:cell.size,cl:cl.filter(g=>g.length>2).map(g=>{const X=g.map(p=>p[0]),Z=g.map(p=>p[1]),a=(v)=>+v.toFixed(1);return {n:g.length,x:[a(Math.min(...X)),a(Math.max(...X))],z:[a(Math.min(...Z)),a(Math.max(...Z))],h:[a(Math.min(...g.map(p=>p[2].lo))),a(Math.max(...g.map(p=>p[2].hi)))],nm:[...new Set(g.flatMap(p=>Object.keys(p[2].nm)))].slice(0,4).join('/')}}).sort((a,b)=>b.n-a.n)}}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for m in MAPS:
        m,_,q=m.partition(':'); g=b.new_page(viewport={'width':300,'height':200}); g.set_default_timeout(120000); g.on('pageerror',lambda e:print('PE',str(e)[:200]))
        try:
            g.goto(f'http://localhost:8155/index.html?q=low&ch=2&flags=c1_start,c1_print,c2_stop,c2_xizhou,c2_sufen,c2_letter,c2_boss,c2_done&party=zhouyi,xiaoman&map={m}{q}'); g.wait_for_function("window.game&&game.eng&&!!game.eng.map"); g.wait_for_timeout(1500)
            r=g.evaluate(JS); print('==',m,'网格',r['me'],'格',r['cells'],'可疑',len(r['cl'])); [print('  ',json.dumps(c,ensure_ascii=False)) for c in r['cl'][:14]]; sys.stdout.flush()
        except Exception as x: print('!!',m,str(x)[:300])
        g.close()
    b.close()
