# 进图以后走一圈：哪一帧还在现编着色器、现传贴图/网格（手机上就是一下卡顿）。python3 tools/qa/firstuse.py 端口 地图 'x,z x,z …' [ch] [flags] [画质]
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pops import *
A=sys.argv; PORT,MAP=A[1:3]; PTS=[tuple(map(float,p.split(','))) for p in A[3].split()]; CH=A[4] if len(A)>4 else '2'; FL=A[5] if len(A)>5 else 'c1_done'; Q=A[6] if len(A)>6 else 'medium'
HOOK=r"""()=>{const e=game.eng,gl=e.renderer.getContext(),L=window.__F={n:0,ev:[]};const nm=o=>{let s=[];while(o&&s.length<4){if(o.name)s.push(o.name);o=o.parent}return s.join('<')||'?'};let cur='';
 const wrap=(k,f)=>{const o=gl[k].bind(gl);gl[k]=(...a)=>{f(a);return o(...a)}};
 const st=()=>new Error().stack.split('\n').slice(3,14).filter(l=>!/three\.(module|core)/.test(l)).map(l=>l.replace(/.*\/js\//,'').replace(/\)$/,'')).slice(0,3).join(' < ');
 const add=(k,x)=>L.ev.push([L.n,k,x,cur,e.player.x.toFixed(0)+','+e.player.z.toFixed(0),st()]);
 wrap('linkProgram',()=>add('编译','')); wrap('texImage2D',a=>{const s=a[a.length-1];if(s&&(s.width>2||a.length>6&&a[3]>2&&a[8]))add('贴图',(s.width||a[3])+'x'+(s.height||a[4]))}); wrap('texSubImage2D',a=>{const s=a[a.length-1];const w=s?.width||a[4]||0;if(w>32)add('贴图改',w+'x'+(s?.height||a[5]))}); wrap('bufferData',a=>{const n=a[1]?.byteLength||0;if(n>2000)add('网格',(n/1024|0)+'K')});
 const S=e.scene;const hook=o=>{if(o.isMesh&&!o.__h){o.__h=1;const b=o.onBeforeRender;o.onBeforeRender=function(...a){cur=nm(o);return b?.apply(this,a)}}};S.traverse(hook);
 const F=__V.frame;__V.frame=async()=>{await F();if(++L.n%5===0)e.render()}}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(args=ARGS); c=b.new_context(viewport={'width':412,'height':800}); c.add_init_script(path=HERE+'/../final/vtime.js'); g=c.new_page(); g.set_default_timeout(170000)
    p=Play.__new__(Play); p.c=c; p.g=g; p.err=[]
    g.goto(f'http://localhost:{PORT}/index.html?shot=1&q={Q}&ch={CH}&map={MAP}&party=zhouyi,xiaoman&flags={FL}')
    for _ in range(80):
        if p.run("window.__ready&&window.game&&game.eng&&game.eng.map&&!game.eng._loading&&game.mapDef",2,True): break
    p.run("game.mode==='explore'&&!game.ui.isBlack()",8); p.run('!game.story.running',20); p.ev(HOOK)
    for x,z in PTS:
        p.ev(f"()=>{{const q=game.eng.nav.nearest?game.eng.nav.nearest({x},{z}):{{x:{x},z:{z}}};game.eng.player.moveTo(q.x,q.z,{{run:true}})}}")
        for _ in range(40):
            p.run(None,.5); p.ev("()=>game.eng.scene.traverse(o=>0)")
            if p.ev("()=>!game.eng.player.path"): break
    E=p.ev("()=>[__F.n,__F.ev]"); print('帧',E[0],'事件',len(E[1]))
    import collections; C=collections.Counter((k,x,w,s) for n,k,x,w,at,s in E[1])
    for (k,x,w,s),n in C.most_common(60): print(n,k,x,w[:70],'|',s[:200],[e[0] for e in E[1] if (e[1],e[2],e[3],e[5])==(k,x,w,s)][:4])
