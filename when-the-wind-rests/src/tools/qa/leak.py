# 来回换图，看贴图/几何/JS 堆涨不涨；涨的那些是谁建的（按创建时的调用栈归类）。python3 tools/qa/leak.py 端口 [轮数]
import sys,json
from playwright.sync_api import sync_playwright
PORT=sys.argv[1]; N=int(sys.argv[2]) if len(sys.argv)>2 else 2
HOOK=r"""async()=>{const T=await import('three');
 const L=window.__L={t:new Map(),g:new Map()};const st=()=>new Error().stack.split('\n').slice(3).filter(l=>!/three\.(module|core)/.test(l)).slice(0,4).map(l=>l.replace(/^.*?at /,'').replace(/https?:\/\/[^/]+\//,'').trim()).join(' < ');
 for(const [P,k,f] of [[T.Texture.prototype,'isTexture','t'],[T.BufferGeometry.prototype,'isBufferGeometry','g']])Object.defineProperty(P,k,{configurable:true,get(){return true},set(){Object.defineProperty(this,k,{value:true,configurable:true});this.__st=st()}});
 const A=T.EventDispatcher.prototype,a=A.addEventListener,r=A.removeEventListener;A.addEventListener=function(n,f){if(n==='dispose'){const m=this.isTexture?L.t:this.isBufferGeometry?L.g:null;m&&m.set(this,window.game?.eng?.map?.id||'?')}return a.call(this,n,f)};A.removeEventListener=function(n,f){if(n==='dispose'){L.t.delete(this);L.g.delete(this)}return r.call(this,n,f)};return T.REVISION}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio','--js-flags=--expose-gc'])
    c=b.new_context(viewport={'width':390,'height':700}); g=c.new_page(); g.set_default_timeout(170000)
    g.goto(f'http://localhost:{PORT}/index.html?q=low&fast=1&shot=1&ch=5&flags=c1_start,c1_print,c1_song,c1_done,c2_done,c3_done,c4_done&map=oldtown'); g.wait_for_function("window.game&&game.eng&&!!game.eng.map&&game.mode==='explore'")
    print('three',g.evaluate('('+HOOK+')()')); cdp=c.new_cdp_session(g)
    def M(t):
        cdp.send('HeapProfiler.collectGarbage'); u=cdp.send('Runtime.getHeapUsage'); i=g.evaluate("[game.eng.renderer.info.memory.geometries,game.eng.renderer.info.memory.textures,game.eng.renderer.info.programs.length]"); print(f"{t:12} JS堆 {u['usedSize']/1e6:.0f}MB 缓冲 {u.get('backingStorageSize',0)/1e6:.0f}MB 几何/贴图/程序 {i}",flush=True)
    MAPS=('pier','shop','zhoucheng','cangshan','shuanglang','hotel','seabed','office','erhai_road','oldtown')
    if len(sys.argv)>3: MAPS=sys.argv[3].split(',')
    for k in range(N):
        for m in MAPS:
            g.evaluate(f"()=>{{game.story.abort?.();void game.gotoMap('{m}')}}"); g.wait_for_function(f"game.eng.map?.id==='{m}'&&!game.eng._loading",timeout=170000); g.wait_for_timeout(5000); M(f'{k+1} {m}')
    # 留到现在、却不是这张图建的
    R=g.evaluate("""()=>{const o={};for(const f of ['t','g']){const m=new Map();for(const [x,id] of __L[f]){const im=x.image,s=f==='t'?(im?.width||'?')+'x'+(im?.height||'?')+(x.userData?.shared?' 共用':''):'',k=id+' | '+s+' | '+(x.__st||'钩子之前');m.set(k,(m.get(k)||0)+1)}o[f]=[...m].sort((a,b)=>b[1]-a[1]).slice(0,60)}return o}""")
    json.dump(R,open('/tmp/leak.json','w'),ensure_ascii=False,indent=0)
    for f in 'tg':
        print('—— 还活着的','贴图' if f=='t' else '几何')
        for k,n in R[f][:45]: print(n,k[:260])
    b.close()
