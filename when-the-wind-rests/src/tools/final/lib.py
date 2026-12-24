# 玩家的手和眼：开浏览器、点对话、选选项、走路、打仗、存读档。全部走真实输入事件
import math, random
URL='http://localhost:8139/index.html?shot=1&q=low'; W,H=412,860; PROFILE='/tmp/final/profile'
for _k,_v in dict(ctx=None,pg=None,cdp=None,SEEN=[],STRIP=[],STRIPN=0,FIGHTS=[],MEM=[],MINI={}).items(): globals().setdefault(_k,_v)
def reloadlib(): exec(compile(open(HERE+'/lib.py').read(),'lib.py','exec'),globals())
def launch(profile=None):
    global ctx,pg,cdp
    ctx=p.chromium.launch_persistent_context(profile or PROFILE,viewport={'width':W,'height':H},has_touch=True,is_mobile=True,device_scale_factor=1,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio','--enable-precise-memory-info','--js-flags=--expose-gc'])
    ctx.add_init_script(path=HERE+'/vtime.js'); pg=ctx.pages[0] if ctx.pages else ctx.new_page(); pg.set_default_timeout(600000); hook(pg); cdp=ctx.new_cdp_session(pg); cdp.send('Network.enable'); cdp.send('Network.setCacheDisabled',{'cacheDisabled':True})
def hook(pg):
    def c(m):
        if m.type in('error','warning') and 'GPU stall' not in m.text and 'AudioContext was not allowed' not in m.text: LOGS.append(f'[{m.type}] {m.text[:400]}'); print('   !!console',m.type,m.text[:300])
    pg.on('console',c); pg.on('pageerror',lambda e:(LOGS.append('PAGEERR '+str(e)[:500]),print('   !!PAGEERR',str(e)[:400]))); pg.on('requestfailed',lambda r:(LOGS.append('REQFAIL '+r.url),print('   !!REQFAIL',r.url))); pg.on('response',lambda r:r.status>=400 and (LOGS.append(f'{r.status} {r.url}'),print('   !!',r.status,r.url)))
J=lambda s:pg.evaluate(s)
def run(cond=None,sec=1,real=False): return pg.evaluate('([c,s,r])=>__V.run(c,s,r)',[cond,sec,real])
def st(): return J('__V.st()')
def adv(s): run(None,s)
def boot(url=URL):
    pg.goto(url); ok=run('window.__ready&&(document.querySelector(".tap")||document.querySelector(".tmenu"))',90,True); run('!document.querySelector("#boot")',5); print('boot',ok,st().get('mode'))
def tap(x,y): pg.touchscreen.tap(x,y)
def shot(name,full=None):
    J('()=>{const e=game.eng;if(e&&!e._loading)e.render()}'); f=name if name.startswith('/') else '/tmp/final/'+name+'.jpg'; pg.screenshot(path=f,type='jpeg',quality=80); return f
def text(sel): return J(f'[...document.querySelectorAll({json.dumps(sel)})].map(e=>e.textContent)')
def btn(sel,txt=None,nth=0):
    """找到按钮中心点真点一下"""
    global BJ
    BJ="([s,t,n])=>{const l=[...document.querySelectorAll(s)].filter(e=>e.offsetParent&&(!t||e.textContent.replace(/\\s/g,'').includes(t.replace(/\\s/g,''))));const e=l[n];if(!e)return null;e.scrollIntoView({block:'nearest'});const b=e.getBoundingClientRect();const x=b.x+b.width/2,y=b.y+b.height/2,q=document.elementFromPoint(x,y);return [x,y,!!(q&&(e===q||e.contains(q)||q.contains(e))),q&&q.className]}"; r=pg.evaluate(BJ,[sel,txt,nth])
    if not r: return False
    for _ in range(4):                                             # 界面进场动画走真实时间，等它停
        if r[2]: break
        time.sleep(.25); r=pg.evaluate(BJ,[sel,txt,nth])
        if not r: return False
    if not r[2]: print('   ?被挡住',sel,txt,r); 
    tap(r[0],r[1]); return True
READ=.045; PICK=[]; VERB=4
def pickopt(s):
    for q in PICK:
        for i,o in enumerate(s['ch_']):
            if q in o: return i
    return 0
def step_ui(s):
    """处理一层界面；返回 False 表示不认识"""
    L=s['layer']
    if L=='dialog' and s['dlg']:
        d=s['dlg']
        if not d['done']: run("!document.querySelector('.dlg.open')||document.querySelector('.dlg .note').classList.contains('done')",20); s=st(); d=s['dlg']
        if d and d['done']:
            adv(.25+READ*len(d['t']))
            if VERB and len(SEEN)%VERB==0: print('  ',(d['who']+'：'+d['t'])[:46])
            SEEN.append(d['who']+'：'+d['t']); tap(random.choice([60,206,340]),random.choice([240,330,420])); adv(.12)
        return True
    if s['ch_'] and L=='choice':
        i=pickopt(s); print('   ?',s['q'],s['ch_'],'→',i); adv(.6); btn('.choice:not(.out) .op',None,i); adv(.4); return True
    if L=='card': adv(1.2); 
    if L=='card': 
        t=''.join(text('.card:not(.bye)'))[:70]; print('   [卡]',t); tap(206,120); adv(.5); return True
    if L=='letter':
        run("!!document.querySelector('.card.ltr .env .bd')||!!document.querySelector('.ltr .lp')",3)
        if J("!!document.querySelector('.ltr>.env:not(.open)')"): adv(1); tap(206,430); adv(1.6); return True
        run("!!document.querySelector('.ltr .lp.done')",240); adv(2); print('   [信]',''.join(text('.ltr .bod'))[:60]); shot('letter'); btn('.ltr .foot button'); adv(.6); return True
    if L=='receipt':
        if J("!!document.querySelector('.rcp .hold:not(.off)')||!!document.querySelector('.rcp .hold')&&!document.querySelector('.rcp.done')"):
            hold_touch(206,430); run("!!document.querySelector('.rcp.done')",12); release(); adv(.7)
        run("!!document.querySelector('.rcp.done')",15); adv(.7); print('   [回执]',''.join(text('.rcp'))[:50]); shot('receipt'); tap(206,430); adv(.5); return True
    return False
def hold_touch(x,y): cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
def move_touch(x,y): cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y}]})
def release(): cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); time.sleep(.45)   # 浏览器把快速拖完后马上的一点当成"刹车"，会吞掉 click
FREE_AT=0
def settle(maxs=1500,until=None):
    """把戏看完，直到能自由走。遇到不认识的界面就停下来报告"""
    t0=st()['vt']; stuck=0
    while True:
        s=st()
        if until and J(until): return s
        if s['vt']-t0>maxs: print('!!settle 超时',s); return s
        if s['bt'] or s['mode']=='battle': fight(); continue
        if s['free'] and not s['layer'] and not s['loading']:
            adv(.5); s=st()
            if s['free'] and not s['layer']: return s
            continue
        if s['layer'] and step_ui(s): stuck=0; continue
        cls=J("(document.querySelector('.mini:not(.bye)')||{}).className||''")
        if s['layer']=='mini' or cls:
            k=next((k for k in MINI if k in (cls+' '+(s['scene'] or ''))),None)
            if not k and light(): stuck=0; continue
            if k: MINI[k](); stuck=0; continue
        run("(document.documentElement.dataset.layer||'')!='story'&&document.documentElement.dataset.layer!=''||game.world.free()&&game.eng.player.enabled||!!document.querySelector('.bt')||!!document.querySelector('.mini:not(.bye)')",3); n=st()
        if n['layer']==s['layer'] and n['layer'] not in('','story'): shot('unknown'); raise Exception('不认识的界面 '+str(n)+cls)
        stuck+=1; adv(.1)
        if stuck>45: shot('stuck'); raise Exception('卡住 '+str(n))
def fight(manual=False):
    run("!!document.querySelector('.bt .bt-tool')",30); a=st(); t0=a['vt']; adv(1.5)
    if not J("document.querySelector('.bt-tools .bt-tool').classList.contains('lit')"): btn('.bt-tools .bt-tool','自动')
    for _ in range(3):
        if J("document.querySelectorAll('.bt-tools .bt-tool')[1]?.textContent")=='2x': break
        btn('.bt-tools .bt-tool',None,1); adv(.1)
    foes=text('.bt-plate .q-nm'); tries=0
    while True:
        ok=run("!!document.querySelector('.bt-end')||!document.querySelector('.bt')",900)
        if not ok: print('!!战斗 900 秒没打完',st()); shot('fight_stuck'); return
        if not J("!!document.querySelector('.bt-end')"): break
        adv(2.2); t=''.join(text('.bt-end')); shot('fight_end'); bs=text('.bt-end button'); print('   [战]',foes,round(st()['vt']-t0),'s',t[:150],bs)
        FIGHTS.append((a['map'],foes,round(st()['vt']-t0),t[:60]))
        if any('再来' in b or '接着' in b for b in bs):
            tries+=1; 
            b=globals().get('LOSE',lambda bs,n:0)(bs,tries); btn('.bt-end button',None,b); adv(1); 
            if tries>8: return
        else: btn('.bt-end button'); 
        run("!document.querySelector('.bt-end')",5)
    adv(1)
def go(x,z,r=1.0,run_=True,tries=40,quiet=True):
    """点地面走：目标投影在画面里就直接点，不在就朝那个方向点屏幕边内的地面。中途有戏就先看戏"""
    m0=st()['map']; last=None; same=0
    for i in range(tries):
        s=st()
        if s['map']!=m0: return s
        if not s['free'] or s['layer']: s=settle(); 
        if s['map']!=m0: return s
        dx,dz=x-s['x'],z-s['z']; d=math.hypot(dx,dz)
        if d<r: return s
        # 路怎么拐靠寻路看（人看图也看得出来），每次点画面里看得见的最远一段
        q=pg.evaluate("""([X,Z,W,H0,r])=>{const e=game.eng,p=e.player,N=e.nav,pa=N.path(p,{x:X,z:Z});let P=[{x:p.x,z:p.z},...(pa||[{x:X,z:Z}])],L=[];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.6));for(let k=1;k<=n;k++)L.push({x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n})}
          let best=null;for(let k=L.length-1;k>=0;k--){const x=L[k].x,z=L[k].z,s=e.project({x,y:N.heightAt(x,z),z});if(!s.visible||s.x<14||s.x>W-14||s.y<95||s.y>H0-40)continue;const o=document.elementFromPoint(s.x,s.y);if(!o||o.id!=='gl')continue;const g=e.pick(s.x,s.y);if(!g||Math.hypot(g.x-x,g.z-z)>.9)continue;const hit=e.interactables.some(it=>{if(!it.on)return false;const q=it.pos(),t=e.project({x:q.x,y:N.heightAt(q.x,q.z)+(it.npc?.8:it.h??.4),z:q.z});return Math.hypot(t.x-s.x,t.y-s.y)<47});if(!hit)return [s.x,s.y];best=best||[s.x,s.y]}return best}""",[x,z,W,H,r])
        if not q: 
            key(dx,dz,.5); continue
        tap(q[0],q[1]); run("!game.eng.player.path||!game.world.free()",9); s2=st(); pos=(s2['x'],s2['z'])
        if last and math.hypot(pos[0]-last[0],pos[1]-last[1])<.25:
            same+=1
            if same>=2: key(dx+random.uniform(-3,3),dz+random.uniform(-3,3),.6)
            if same>=7: shot('stuckwalk'); raise Exception('走不动 %s %s'%((x,z),s2))
        else: same=0
        last=pos
    shot('stuckwalk'); raise Exception('没走到 %s %s'%((x,z),st()))
def key(dx,dz,sec=.5,shift=False):
    ks=[]; 
    if abs(dx)>abs(dz)*.4: ks.append('ArrowRight' if dx>0 else 'ArrowLeft')
    if abs(dz)>abs(dx)*.4: ks.append('ArrowDown' if dz>0 else 'ArrowUp')
    if shift: ks.append('Shift')
    for k in ks: pg.keyboard.down(k)
    run('!game.world.free()',sec)
    for k in ks: pg.keyboard.up(k)
def stick(dx,dz,sec,cond=None):
    """虚拟摇杆：左下按住拖"""
    l=math.hypot(dx,dz) or 1; hold_touch(110,640); move_touch(110+dx/l*20,640+dz/l*20); move_touch(110+dx/l*56,640+dz/l*56); r=run(cond or '!game.world.free()',sec); release(); return r
def pos_of(id): return J(f"(()=>{{const e=game.eng,i=e.interactables.find(i=>i.id==='{id}'&&i.on);if(i){{const q=i.pos();return [q.x,q.z,i.r]}}const n=e.npcs.get('{id}');if(n)return [n.x,n.z,1.3];const t=e.triggerList.find(t=>t.id==='{id}');return t?[t.x,t.z,Math.min(t.w,t.d)/2]:null}})()")
def act(id,say=True,tries=5):
    """像玩家那样：看得见就直接点它，看不见先往那边走；点完把戏看完"""
    for k in range(tries):
        q=pos_of(id)
        if not q: raise Exception('找不到 '+id)
        m0=st()['map']; n0=len(SEEN); f0=J("Object.keys(game.S.seen).length+game.S.cats.length*100+game.S.money*1e3+Object.keys(game.S.flags).length*7")
        s=st(); d=math.hypot(q[0]-s['x'],q[1]-s['z'])
        if d>9: go(q[0],q[1],6 if k<2 else 3); s=st()
        if s['map']!=m0: return s
        if len(SEEN)>n0 and s['near']!=id: n0=len(SEEN)
        if s['near']==id: adv(.4); btn('.hudact')
        else:
            t=J("(()=>{const e=game.eng,i=e.interactables.find(i=>i.id===%s&&i.on);if(!i)return null;const q=i.pos(),s=e.project({x:q.x,y:e.nav.heightAt(q.x,q.z)+(i.npc?.8:i.h??.4),z:q.z});const o=document.elementFromPoint(s.x,s.y);return [s.x,s.y,s.visible&&!!o&&o.id==='gl']})()"%json.dumps(id))
            if t and t[2] and k<3: tap(t[0],t[1])
            else: go(q[0],q[1],max(.7,q[2]*.8)); s=st(); s['near']==id and btn('.hudact')
        run("!game.world.free()||game.S.map!==%s"%json.dumps(m0),8); adv(.1); s=st()
        if not s['free'] or s['map']!=m0: return settle()
        if J("Object.keys(game.S.seen).length+game.S.cats.length*100+game.S.money*1e3+Object.keys(game.S.flags).length*7")!=f0: return s
    shot('noact'); raise Exception('互动不了 %s %s'%(id,st()))
def mem(tag):
    J('()=>{game.eng.render();gc();gc()}'); cdp.send('HeapProfiler.collectGarbage'); m=J("(()=>{const r=game.eng.renderer.info,m=performance.memory;return {tag:%s,map:game.S.map,geo:r.memory.geometries,tex:r.memory.textures,prog:r.programs.length,calls:r.render.calls,tri:r.render.triangles,heap:+(m.usedJSHeapSize/1e6).toFixed(1),dom:document.querySelectorAll('*').length,ups:game.eng._ups.size,lsn:Object.values(game.eng._h||game.eng._l||{}).flat().length,timers:__V.T.size,raf:__V.raf.size,actors:game.eng.actorRoot.children.length,scene:(()=>{let n=0;game.eng.scene.traverse(()=>n++);return n})()}})()"%json.dumps(tag)); d=cdp.send('Memory.getDOMCounters'); m['jsl']=d['jsEventListeners']; m['nodes']=d['nodes']; MEM.append(m); print('MEM',m); return m
def snap(): return J("(()=>{const {settings,...r}=game.S;return JSON.parse(JSON.stringify(r))})()")
def openbag(tab=None):
    btn('.menub'); adv(.5); time.sleep(.4)
    if tab: btn('.menu .tabs button',tab); adv(.4)
def closebag(): btn('.menu .x'); adv(.5)
def reload_continue(tag):
    """每章末：手动存一格 → 刷新 → 标题点继续 → 比对"""
    openbag('存档'); T0=J("(JSON.parse(localStorage.getItem('dengfengting.save.1')||'{}').savedAt||0)")
    for _ in range(5):
        btn('.sv .btn','盖掉' if '盖掉？' in ''.join(text('.sv .btn')) else '存',0); adv(.3); time.sleep(.3)
        if J("(JSON.parse(localStorage.getItem('dengfengting.save.1')||'{}').savedAt||0)")>T0: break
        print('   第一格还没存上',text('.sv .btn'))
    code=None; btn('.code .btn','生成'); adv(.2); code=J("document.querySelector('.code textarea').value"); shot('save_'+tag); closebag(); a=snap()
    boot(); tap(206,500); adv(1.5); shot('title_'+tag); print('   标题菜单',text('.tmenu button')); btn('.tmenu button','继续'); run("game.world.free()&&!game.ui.isBlack()",40); adv(1); s=settle(); b=snap(); diff(a,b); return code
def diff(a,b,ign=('savedAt','playtime','pos')):
    for k in sorted(set(a)|set(b)):
        if k in ign: continue
        if a.get(k)!=b.get(k):
            if k=='flags' or k=='seen': 
                x,y=a[k],b[k]; print('   差异',k,{q:(x.get(q),y.get(q)) for q in set(x)|set(y) if x.get(q)!=y.get(q)})
            else: print('   差异',k,str(a.get(k))[:200],'→',str(b.get(k))[:200])
    print('   存读档比对完；位置',a.get('pos'),b.get('pos'),'队伍',[ (m['id'],m['lv'],m['hp']) for m in b['party']])
EVERY=7
def strip(label=''):
    """连拍：攒成拼图好让人翻看"""
    global STRIPN
    STRIPN+=1; f=f'/tmp/final/strip/{STRIPN:04d}.jpg'; os.makedirs('/tmp/final/strip',exist_ok=True); shot(f); STRIP.append((f,label))
def sheet(name,cols=8,w=206):
    from PIL import Image
    global STRIP
    fs=[f for f,_ in STRIP]; STRIP=[]; out=[]; per=cols*2
    for k in range(0,len(fs),per):
        g=fs[k:k+per]; h=int(w*H/W); im=Image.new('RGB',(w*cols,h*((len(g)+cols-1)//cols)))
        for i,f in enumerate(g): im.paste(Image.open(f).resize((w,h)),((i%cols)*w,(i//cols)*h))
        n=f'/tmp/final/sheet_{name}_{k//per}.jpg'; im.save(n,quality=82); out.append(n)
    print('SHEETS',out); return out
_su=step_ui; _n=[0]
def step_ui(s):
    if s['layer'] in('dialog','choice'): 
        _n[0]+=1
        if s['layer']=='choice' and not s['ch_']: adv(.3); return True
        if _n[0]%EVERY==0: run("!document.querySelector('.dlg.open')||document.querySelector('.dlg .note').classList.contains('done')",9); strip(s['scene']); s=st()
    elif s['layer'] in ('card','letter','receipt'): adv(.6); strip(s['scene'])
    return _su(s)
def m_sdao():
    b=J("(()=>{const b=document.querySelector('.sdao .go').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()"); n=0
    while J("!!document.querySelector('.sdao:not(.bye)')") and n<300:
        if J("document.querySelectorAll('.sdao .m.un').length") and not J("!!document.querySelector('.sdao.hush')"): tap(*b)
        adv(.4); n+=1
        if n%25==0: strip('sdao')
    print('   收到完',n)
MINI['sdao']=m_sdao
def look(): 
    s=st(); print('地图',s['map'],(s['x'],s['z']),'目标',s['goal'],s['at'],s['gm'],s['party'],s['money']); print(' 物',J("game.eng.interactables.filter(i=>i.on).map(i=>i.id+'@'+[i.pos().x.toFixed(1),i.pos().z.toFixed(1)]).join(' ')")); print(' 区',J("game.eng.triggerList.map(i=>i.id+'@'+[i.x.toFixed(1),i.z.toFixed(1),i.w,i.d]).join(' ')")); print(' 敌',J("[...game.eng.enemies.values()].map(i=>i.id+':'+i.troop+'@'+[i.x.toFixed(1),i.z.toFixed(1)]).join(' ')"))
_su2=step_ui
def step_ui(s):
    if s['layer']=='bench': adv(3); strip('bench'); btn('.sitbar button'); adv(1); return True
    return _su2(s)

def drag(pts,dt=.03):
    hold_touch(*pts[0]); 
    for q in pts[1:]: move_touch(*q); adv(dt)
    release(); adv(dt)
def m_prt():
    adv(1); q=J("document.querySelector('.prt .say')?.textContent||''"); b=J("(()=>{const b=document.querySelector('.prt canvas').getBoundingClientRect();return [b.x,b.y,b.width,b.height]})()"); x0,x1=b[0]+b[2]*.16,b[0]+b[2]*.84; y0,y1=b[1]+b[3]*.13,b[1]+b[3]*.88
    if '上墨' in q or '刮印' in q:
        if not J("document.querySelector('.prt .stp .btn').classList.contains('blue')"):
            pts=[]; n=16
            for i in range(n+1): y=y0+(y1-y0)*i/n; pts+=[(x0,y),((x0+x1)/2,y),(x1,y)] if i%2 else [(x1,y),((x0+x1)/2,y),(x0,y)]
            drag(pts,.012)
        strip('prt'); btn('.prt .stp .btn'); adv(.6)
    elif '揭' in q: drag([(b[0]+b[2]/2,y1-(y1-y0)*k/12) for k in range(13)],.05); strip('peel'); run("!document.querySelector('.prt:not(.bye)')",3)
    else: run("!document.querySelector('.prt:not(.bye)')",8); print('   印完',J("game.S.flags.mini_print"))
MINI['prt']=m_prt
def resume():
    """从标题点继续"""
    boot(); tap(206,500); adv(1.5); btn('.tmenu button','继续'); run("game.world.free()&&!game.ui.isBlack()||game.story?.running",60); adv(1); return st()

def slim(s): return {k:s[k] for k in ('mode','map','x','z','near','layer','scene','free','dlg','goal','at','party','money') if s.get(k) not in (None,'',False)}
_su3=step_ui
def step_ui(s):
    if s['layer']=='menu': print('   (邮包自己开了，合上)'); time.sleep(.4); btn('.menu .x'); adv(.6); return True
    if s['layer']=='stall': return stall()
    return _su3(s)
BUY=[]
def stall():
    """铺子：BUY 里写想买的名字；还价一次"""
    adv(.6); time.sleep(.3); goods=[t for t in text('.stall .st-i')]; m0=J('game.S.money'); strip('stall'); print('   [铺子]',text('.stall h2'),text('.stall .st-say'),goods)
    for want in list(BUY):
        if not btn('.stall .st-i',want): continue
        adv(.3)
        if btn('.stall .st-hg:not([disabled])','还价'): adv(.4); time.sleep(.2); btn('.stall .st-h .btn',None,random.randint(0,2)); adv(.5); print('   还价后',text('.stall .st-say'))
        btn('.stall .st-buy:not([disabled])'); adv(.6)
    print('   花了',m0-J('game.S.money'),'剩',J('game.S.money'),J('JSON.stringify(game.S.inv)')); strip('stall'); btn('.stall .x'); adv(.6); return True
KD={'n':'ArrowUp','s':'ArrowDown','e':'ArrowRight','w':'ArrowLeft'}
F=lambda k:J('game.S.flags[%s]'%json.dumps(k))
def hold(d,cond,sec=40):
    """按住方向键跑，直到条件成立；中途有戏先看戏"""
    t0=st()['vt']
    while st()['vt']-t0<sec:
        if J(cond): return True
        s=st()
        if not s['free'] or s['layer']: settle(); t0=t0; continue
        ks=[KD[c] for c in d]+['Shift']; [pg.keyboard.down(k) for k in ks]; run('(%s)||!game.world.free()'%cond,min(10,sec)); [pg.keyboard.up(k) for k in ks]
        p2=st()
        if p2['free'] and abs(p2['x']-s['x'])+abs(p2['z']-s['z'])<.05: return False
    return J(cond)
def cross(room,seq):
    c={'b1':(-44,18),'b2':(0,18),'c1':(-44,-22),'c2':(0,-22),'c3':(44,-22)}[room]
    for d in seq:
        if F('c1_room')!=room: break
        go(c[0],c[1],.9); 
        if F('c1_room')!=room: break
        w=F('c1_wrong_'+room) or 0; hold(d,"game.S.flags.c1_room!='%s'||(game.S.flags.c1_wrong_%s||0)>%d"%(room,room,w)); settle(); print(' ',room,d,'→',F('c1_room'),slim(st()))
def m_ak():
    """打手鼓：音乐按真实时间走，照谱点左右半边，带一点随机误差"""
    J("""async()=>{const m=await import('./js/ui/mini/akun.js'),ch=m.chart(game),el=document.querySelector('.mini.ak'),A=game.audio;window.__ak={i:0,done:0,clk:0};const N=ch.notes.filter(n=>!n.rest).map(n=>({t:n.t+(Math.random()-.5)*.09,lane:n.lane}));
      game.eng.onUpdate(()=>{const c=A.beatClock;if(!(A.curId==='game_akun'&&c?.playing))return;__ak.clk=c.t;while(N[__ak.i]&&c.t>=N[__ak.i].t){const n=N[__ak.i++];el.dispatchEvent(new PointerEvent('pointerdown',{clientX:n.lane?innerWidth*.75:innerWidth*.25,clientY:600,bubbles:true,cancelable:true}))}})}""")
    for k in range(60):
        run("!document.querySelector('.mini.ak:not(.bye)')",6,True)
        if k%5==1: strip('ak')
        if not J("!!document.querySelector('.mini.ak:not(.bye)')"): break
    print('   唱完',J("JSON.stringify(__ak)"),J("game.S.flags.mini_akun"),J("game.audio.ctx?.state"))
MINI['ak']=m_ak
LOSEFIRST=0
_fight=fight
def fight(manual=False):
    """LOSEFIRST=n：先故意一直"歇"输 n 回，看战败流程"""
    global LOSEFIRST
    if not LOSEFIRST: return _fight()
    run("!!document.querySelector('.bt .bt-tool')",30); adv(1); t0=st()['vt']
    if J("document.querySelector('.bt-tools .bt-tool').classList.contains('lit')"): btn('.bt-tools .bt-tool','自动')
    while True:
        run("!!document.querySelector('.bt-end')||!document.querySelector('.bt')||!!document.querySelector('.bt-b.rest')",60)
        if J("!!document.querySelector('.bt-end')"): break
        if not J("!!document.querySelector('.bt')"): return
        btn('.bt-b.rest'); adv(.4)
        if st()['vt']-t0>1500: print('歇了 1500 秒没输'); LOSEFIRST=0; return _fight()
    LOSEFIRST-=1; adv(2); strip('lose'); bs=text('.bt-end button'); print('   [败]',round(st()['vt']-t0),'s',''.join(text('.bt-end'))[:200],bs)
    w=globals().get('LOSEPICK','再来'); btn('.bt-end button',w); adv(1.2)
def m_ride():
    """骑三轮：看前面有什么就上下换道，有人有狗打铃"""
    down=None; k=0
    while J("!!game.ride&&!game.ride.ended&&!!document.querySelector('.mini.ride:not(.hush)')"):
        r=J("({d:game.ride.d,w:game.ride.w,s:game.ride.s,o:game.ride.peek()})"); want=None; bs=99; bell=False
        for o in r['o']:
            if o['t'] in('it','hat') and .5<o['dx']<9 and o['dx']<bs: bs=o['dx']; want=o['d']
        if want is None: want=r['d']
        for o in r['o']:
            if o['t']=='pud' and 0<o['dx']<7 and abs(o['d']-want)<1: want=o['d']-1.4 if o['d']>0 else o['d']+1.4
            if o['t'] in('dog','self','duck','stu') and not o.get('clr') and 0<o['dx']<9: bell=True
        e=(want-r['d'])*2.2-r['w']*.25; key_='ArrowDown' if e>.35 else 'ArrowUp' if e<-.35 else None
        if key_!=down:
            if down: pg.keyboard.up(down)
            if key_: pg.keyboard.down(key_)
            down=key_
        if bell: pg.keyboard.press(' ')
        adv(.13); k+=1
        if k%130==0: strip('ride')
    if down: pg.keyboard.up(down)
    adv(1.5); strip('ride_end'); print('   骑完',J("JSON.stringify({ride_best:game.S.flags.ride_best,hats:game.S.flags.ride_hats})"),[t[:80] for t in text('.mini:not(.bye)')],text('.mini button, .rres button, .card button')); 
    for _ in range(6):
        if not J("!!game.ride"): break
        if not (btn('.mini .btn.pri') or btn('.mini .btn')): tap(206,430)
        adv(1)
        s=st()
        if s['layer']=='card': _su(s)
MINI['ride']=m_ride
Cc=2.8; XX=lambda c:(c-6)*Cc; ZZ=lambda r:(r-15)*Cc
def G_(c,r,rad=.7): return go(XX(c),ZZ(r),rad)
def use(id,c,r,n=1,pick=None):
    """站到那儿、按 n 次；pick=选第几项"""
    global PICKN
    for i in range(n):
        G_(c,r,.6); adv(.4); s=st()
        if s['near']!=id:
            q=pos_of(id); s2=go(q[0],q[1],max(.5,q[2]*.75)); adv(.3); s=st()
        if s['near']!=id: print('   near?',s['near'],'想要',id); shot('nouse')
        btn('.hudact'); adv(.3)
        if pick is not None:
            run("document.documentElement.dataset.layer==='choice'",4); print('   选',text('.choice:not(.out) .op span')); adv(.5); btn('.choice:not(.out) .op',None,pick); adv(.5)
        settle()
    print(' ',id,'x',n,{k:F(k) for k in('c2_v','c2_wet','c2_p','c2_open','c2_df')},text('.toasts .toast')[-1:])
def m_dyew():
    adv(.6); b=J("(()=>{const b=document.querySelector('.dyew:not(.bye) .vw').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()"); t=''.join(text('.dyew .bt0')); bs=text('.dyew .bt0 button')
    if J("!!document.querySelector('.dyew .gr')"): btn('.dyew .pt',None,2); return
    if '按住' in t: hold_touch(*b); run("!/按住/.test(document.querySelector('.dyew .bt0')?.textContent||'')||document.querySelector('.mini.dyew').classList.contains('bye')||/松手/.test(document.querySelector('.dyew .sy').textContent)",12); strip('tie'); release(); adv(1)
    elif '点一下' in t: tap(*b); adv(.3); strip('open')
    elif bs: 
        n=J("game.__dip=(game.__dip||0)+1"); btn('.dyew .bt0 button',bs[-1] if n%4==0 else bs[0]); adv(1); strip('dip')
    else: adv(1)
MINI['dyew']=m_dyew

def light():
    """第三章那些轻的小动作：别碰 / 按住 / 念 / 删"""
    has=lambda q:J("!!document.querySelector(%s)"%json.dumps(q))
    if has('.fd-bar'): adv(6); strip('fd'); run("!document.querySelector('.c3m.full')",12); return True
    if has('.c3m.ll'): hold_touch(206,500); run("document.documentElement.dataset.layer!=='mini'",8); strip('ll'); release(); adv(1); return True
    if has('.c3m.sh button'): adv(.8); strip('sh'); btn('.c3m.sh button'); adv(1.2); return True
    if has('.c3m.ub .del'): adv(1); strip('ub'); btn('.c3m.ub .del'); adv(.8); btn('.c3m.ub .del'); adv(1.6); return True
    if J("[...document.querySelectorAll('div')].some(e=>e.childElementCount===0&&/按住，帮她吹|差一点/.test(e.textContent))"): hold_touch(206,430); run("document.documentElement.dataset.layer!=='mini'",6); strip('blow'); release(); adv(.5); return True
    return False
def wps(L,r=1.0):
    for x,z in L:
        m=st()['map']; s=go(x,z,r)
        if s['map']!=m: return s
        if not st()['free']: settle()
    return st()
def goto_until(x,z,cond,sec=25):
    """朝 (x,z) 点地走，直到条件成立"""
    t0=st()['vt']
    while st()['vt']-t0<sec:
        if J(cond): return True
        s=st()
        if not s['free'] or s['layer']: 
            if s['layer'] or s['bt']: settle()
            else: run('game.world.free()||'+cond,3)
            continue
        q=J("(()=>{const e=game.eng,s=e.project({x:%f,y:e.nav.heightAt(%f,%f),z:%f});return [Math.max(14,Math.min(398,s.x)),Math.max(100,Math.min(800,s.y))]})()"%(x,x,z,z)); tap(*q); run("!game.eng.player.path||!game.world.free()||(%s)"%cond,3)
    return J(cond)
def keep(tag):
    """存档码落盘（从 exportCode 读出来，跟玩家点"生成"一样的内容）"""
    c=J("import('./js/state.js').then(m=>m.exportCode())"); open('/home/claude/apps/when-the-wind-rests/src/docs/qa/final_save.txt','a').write('## %s %s\n%s\n'%(tag,time.strftime('%H:%M'),c))
def travel(name):
    """邮包地图上点地名，再点"去"。"""
    if st()['layer']!='menu': openbag('地图'); 
    time.sleep(.4); m0=st()['map']
    r=pg.evaluate("n=>{const l=[...document.querySelectorAll('.pg-map *')].filter(e=>e.childElementCount===0&&e.textContent.trim()===n);const b=l[0]?.getBoundingClientRect();return b&&[b.x+b.width/2,b.y+b.height/2]}",name)
    print('  地名',name,r); tap(*r); adv(.5); time.sleep(.4); shot('travel'); print('  ',text('.pop button'),text('.pop h3, .pop p'),text('.toasts .toast'))
    if text('.pop button'): btn('.pop button.pri') or btn('.pop button',None,-1)
    run("game.S.map!==%s"%json.dumps(m0),6); run("!game.eng._loading",60); adv(.5); s=settle(); print(slim(s)); return s
PICK=['写：不']
def sneak(x,z,r=.9,n=40):
    """慢慢走（宿舍里点地走都是轻手轻脚），撞上就写"不"，打"""
    for k in range(n):
        s=st()
        if not s['free'] or s['layer'] or s['bt']: settle(); continue
        if math.hypot(x-s['x'],z-s['z'])<r: return s
        try: go(x,z,r,tries=14)
        except Exception as e: print('  sneak',str(e)[:80]); adv(1.5)
    return st()
def mirror(x,z,n,side=(0,1.1)):
    sneak(x+side[0],z+side[1],.5); s=st()
    if s['near']!='mirror': print('  镜子没亮',slim(s)); shot('nomirror')
    for _ in range(n):
        btn('.hudact'); adv(.7)
        if not st()['free']: settle()
    adv(1); print('  镜',x,z,F('hot_g1'),F('hot_g2'))
def m_cred():
    adv(6); strip('cred'); adv(8); strip('cred'); hold_touch(206,430)
    for _ in range(12):
        run("!document.querySelector('.cred:not(.bye)')",8); strip('cred')
        if not J("!!document.querySelector('.cred:not(.bye)')"): break
    release(); print('   片尾完'); adv(1)
MINI['cred']=m_cred
def m_fut():
    adv(1); 
    if J("!!document.querySelector('.fut textarea')"):
        strip('fut'); btn('.fut textarea'); pg.keyboard.type('今天走完了一整条路。粑粑是咸的好吃。明年还来不来？'); btn('.fut input'); pg.keyboard.type('质检员'); adv(.3); time.sleep(.3); strip('fut'); btn('.fut .btn.pri'); adv(1.2); return
    t=''.join(text('.fut .hint')); 
    if '按住' in t: hold_touch(206,480); run("!/按住/.test(document.querySelector('.fut .hint').textContent)",6); release(); adv(.5); strip('wax')
    elif '点一下' in t: adv(.4); tap(206,480); adv(1); strip('seal')
    elif J("!!document.querySelector('.fut .hint .btn')"): strip('sent'); print('   ',t); btn('.fut .hint .btn'); adv(1)
    else: adv(1)
MINI['fut']=m_fut
def m_wipe():
    adv(1); b=J("(()=>{const b=document.querySelector('.mini:not(.bye) canvas').getBoundingClientRect();return [b.x,b.y,b.width,b.height]})()"); z=W*1.02/400; oy=max(0,236-b[3]/z/2); X=lambda x:max(8,min(W-6,(x-258)*z)); Y=lambda y:b[1]+(y-oy)*z
    pts=[]
    for k in range(5):
        for y in (216,228,240,252,260): pts+=[(X(292),Y(y)),(X(400),Y(y)),(X(520),Y(y)),(X(640),Y(y))][::(1 if len(pts)//4%2==0 else -1)]
    drag(pts,.03); strip('wipe'); adv(2.5)
MINI[' ']=m_wipe
_settle0=settle
_su4=step_ui
def step_ui(s):
    if s['layer']=='log': btn('.log .btn'); adv(.3); return True
    if s['layer']=='title': return False
    return _su4(s)
