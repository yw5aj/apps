# 快进全主线：python3 mainline.py 端口 秒数。fast+autoplay 从标题走到通关后自由走动；战斗直接算赢，循环巷/染布阵/静音楼的谜题用 startScene 跳过。最后停在 shop 且 seen 里有 ch5_you 就是通了
import sys,time,json,os,re
from playwright.sync_api import sync_playwright
PORT=sys.argv[1]; T=float(sys.argv[2]); Q=sys.argv[3] if len(sys.argv)>3 else ''
JS=r"""()=>{ const g=game,S=g.S,e=g.eng; window.__fights=[]; window.__log=[]; g.battle=async t=>{__fights.push(t);return {win:true,exp:0}}
 setInterval(()=>{ if(!e._loading) for(let i=0;i<3;i++) e.step(1/20,false)},16)
 let idle=0,lastSig='',same=0; const tried={}
 const fire=async(kind,id,r)=>{ __log.push(S.map+' '+kind+' '+id+' → '+(r.scene||'do')); 
   if(kind==='trigger'){ const t=e.triggerList.find(t=>t.id===id); if(!t) return false; t.inside=false; e.player.teleport(t.x,t.z); return true }
   const it=e.interactables.find(i=>i.id===id); if(!it||!it.on) return false; const q=it.pos(); e.player.teleport(q.x+.5,q.z+.6); setTimeout(()=>g.world.interact(it),450); return true }
 window.__tick=()=>{ if(!g.world.free()||g.ui.isBlack()||e._loading){idle=0;return} if(++idle<3) return; idle=0
  const on=g.mapDef?.on||{}, main=/^ch\d/
  const cand=[]; for(const k of ['trigger','talk','interact']) for(const id in on[k]||{}){ const r=g.world.pick(on[k][id],true); if(r?.scene&&main.test(r.scene)&&!S.seen[r.scene]) cand.push([k,id,r]) }
  const sig=S.map+Object.keys(S.seen).length+Object.keys(S.flags).length; if(sig!==lastSig)window.__stuck=0; same=sig===lastSig?same+1:0; lastSig=sig
  const has=S.goalAt&&(e.triggerList.some(t=>t.id===S.goalAt)?'trigger':e.interactables.some(i=>i.on&&i.id===S.goalAt)?'talk':'')
  if(has&&same<3) return void fire(has,S.goalAt,{})
  if(cand.length&&same<4+cand.length) return void fire(...cand[same%cand.length])
  if(S.goalMap&&S.goalMap!==S.map&&same<16){ __log.push('去 '+S.goalMap+' ('+S.goal+')'); return void g.gotoMap(S.goalMap) }
  const mz={maze_wind:['ch1_maze_ayun'],maze_dye:['ch2_maze_chain','ch2_maze_baby'],hotel:['ch4_mirror','ch4_ledger','ch4_luo']}[S.map]?.find(k=>!S.seen[k]); if(mz&&same>2){ __log.push('（跳过谜题）'+mz); return void g.startScene(mz) }
  window.__stuck=(window.__stuck||0)+1 } ; setInterval(()=>{try{__tick()}catch(x){console.error('tick '+x.stack)}},60) }"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio']); pg=b.new_page(viewport={'width':360,'height':640}); pg.set_default_timeout(120000); err=[]
    pg.on('console',lambda m:err.append(m.type+' '+m.text[:400]) if m.type in('error','warning') and not any(k in m.text for k in('GPU stall','AudioContext','parallel_shader')) else None); pg.on('pageerror',lambda e:err.append('PAGEERR '+str(e)[:400]))
    sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/../qa'); import cov; cov.on(pg)
    pg.goto(f'http://localhost:{PORT}/index.html?shot=1&q=low&fast=1&autoplay=1&pick=0{Q}'); pg.wait_for_function('window.__ready')
    if not Q: pg.wait_for_selector('.tap,.tmenu'); pg.mouse.click(180,400); pg.wait_for_timeout(1500); pg.evaluate("()=>[...document.querySelectorAll('.tmenu button')].find(b=>/开始|新/.test(b.textContent))?.click()"); pg.wait_for_function("game.mode!=='title'")
    LEAK=os.environ.get('LEAK')
    if LEAK: HK=re.search(r'HOOK=r"""(.*?)"""',open(os.path.dirname(os.path.abspath(__file__))+'/../qa/leak.py').read(),re.S)[1]; pg.evaluate('('+HK+')()'); cdp=pg.context.new_cdp_session(pg)
    def mem(w):
        if not LEAK: return
        cdp.send('HeapProfiler.collectGarbage'); u=cdp.send('Runtime.getHeapUsage'); print('内存',w,round(u['usedSize']/1e6),'MB 缓冲',round(u.get('backingStorageSize',0)/1e6),pg.evaluate("[game.eng.renderer.info.memory.geometries,game.eng.renderer.info.memory.textures,game.eng.renderer.info.programs.length]"),flush=True)
    lastmap=''
    pg.evaluate(JS); t=time.time(); n=0; last=''; since=time.time()
    while time.time()-t<T:
        pg.wait_for_timeout(1000); s=json.loads(pg.evaluate("()=>JSON.stringify([game.S.map,game.S.ch,game.mode,game.story.current,game.S.goal,game.S.goalAt,Object.keys(game.S.seen).length,window.__stuck||0,__log.splice(0)])"))
        for l in s[-1]: print('  ',l)
        if LEAK and s[0]!=lastmap: lastmap=s[0]; mem(s[0])
        k=str(s[:-2])
        if k!=last: last=k; since=time.time(); print(round(time.time()-t),s[:-1],flush=True)
        for x in err[n:]: print('!!',x,flush=True)
        n=len(err)
        if s[-2]>12 or time.time()-since>45: print('卡在',s); print(pg.evaluate("()=>JSON.stringify([Object.keys(game.S.flags).slice(-12),Object.keys(game.mapDef?.on?.trigger||{}),game.eng.triggerList.map(t=>t.id),game.eng.interactables.filter(i=>i.on).map(i=>i.id),document.documentElement.dataset.layer])")); break
        if pg.evaluate("!!game.S.flags.cleared||!!game.S.flags.c5_done&&game.mode==='title'"): print('通关',s); break
    if LEAK:
        mem('通关'); pg.wait_for_timeout(8000); mem('通关后 8 秒')
        R=pg.evaluate("()=>{const o={};for(const f of ['t','g']){const m=new Map();for(const [x,id] of __L[f]){const im=x.image,s=f==='t'?(im?.width||'?')+'x'+(im?.height||'?')+(x.userData?.shared?' 共用':''):'',k=id+' | '+s+' | '+(x.__st||'钩子之前');m.set(k,(m.get(k)||0)+1)}o[f]=[...m].sort((a,b)=>b[1]-a[1])}return o}")
        for f in 'tg':
            print('—— 还活着的','贴图' if f=='t' else '几何',sum(n for _,n in R[f]))
            for k,n in R[f][:60]: print(n,k[:240])
    cov.off(pg,'mainline'); print('全部场景',pg.evaluate('Object.keys(game.S.seen).join(" ")'))
    print('fights',pg.evaluate('window.__fights')); print('scenes',pg.evaluate("Object.keys(game.S.seen).filter(k=>/^ch/.test(k)).join(' ')")); print('错误',len(err)); b.close()
