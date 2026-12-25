"""存档、菜单、操作、加载。
python3 tools/test/system.py [段名,段名…]     段：save old store menu keys move load future；不写就全跑
BREAK=save|blur|css|retry python3 …              证明测试有用：用拦截把对应源码临时改坏（不动磁盘），应当变红
COV=目录 时顺便量覆盖率。端口 8204。截图在 /tmp/system/
`已知问题` 开头的 ✗ 是游戏真有的毛病，照实记失败；修好以后自己会变绿。"""
import sys, os, re, json, time, subprocess, pathlib, traceback
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]; sys.path.insert(0, str(ROOT/'tools/qa')); import cov
PORT = 8204; BASE = f'http://localhost:{PORT}'; SITE = BASE+'/site/index.html'; DIST = BASE+'/dist/index.html'; OUT = pathlib.Path('/tmp/system'); OUT.mkdir(exist_ok=True)
ARGS = ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio']
STUB = 'shot=1&q=low&fast=1&stub=1'    # 只看界面和存档的段用 2D 替身引擎，快好几倍；位置、走路、画面用真引擎
NOISE = ('[stub]','GPU stall','AudioContext','parallel_shader','favicon')
N = [0, 0]; FAILS = []; ERR = []; CUR = ['']
def ok(c, what, extra=''):
    c = bool(c); N[0 if c else 1] += 1
    if not c: FAILS.append(what)
    print(('✓ ' if c else '✗ ')+what+('' if c or extra == '' else f'　→ {str(extra)[:420]}'), flush=True); return c
BREAKS = {'save': ('**/js/state.js*', 'Object.assign(S, base, data, { settings })', 'Object.assign(S, base, data, { settings, inv: {} })'),
          'blur': ('**/js/engine/input.js*', "on(window, 'blur', () => { this.keys.clear(); this._endStick();", "on(window, 'blur', () => {"),
          'css': ('**/css/menu.css*', '.slots button { width: 86px;', '.slots button { flex: none; width: 170px;'),
          'retry': ('**/g/main.js*', '400,900,1800,3e3', '')}

# ---------- 开页 ----------
STILL = '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition:none!important}'
INIT = "addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent=%s;document.head.append(s)});" % json.dumps(STILL)
# 不让显卡真画（软件渲染最慢的就是编译着色器）：寻路、走路、镜头、换图照常。真画的只留给「加载」那段
NOGL = "{let G;Object.defineProperty(window,'game',{configurable:true,get:()=>G,set(v){G=v;let e=v.eng;Object.defineProperty(v,'eng',{configurable:true,enumerable:true,get:()=>e,set(x){const r=x?.renderer;if(r){r.render=(s,c)=>{c?.updateMatrixWorld?.()};r.compile=()=>new Set();r.compileAsync=()=>Promise.resolve()}e=x}})}})};"
def context(b, w=412, h=915, init='', **k):
    c = b.new_context(viewport={'width': w, 'height': h}, service_workers='block', **k); c.set_default_timeout(45000); c.add_init_script(INIT+init)
    br = os.environ.get('BREAK')
    if br:
        g, a, z = BREAKS[br]
        def bad(route):
            r = route.fetch(); t = r.text(); assert a in t, '改坏的那句找不到了：'+a; route.fulfill(response=r, body=t.replace(a, z))
        c.route(g, bad)
    return c
def page(c, expect=()):
    g = c.new_page(); tag = CUR[0]; quiet = lambda t: any(k in t for k in NOISE+tuple(expect))
    g.on('pageerror', lambda e: None if quiet(str(e)) else ERR.append(f'{tag} pageerror {str(e)[:260]}'))
    g.on('console', lambda m: ERR.append(f'{tag} {m.type} {m.text[:260]}') if m.type in ('error','warning') and not quiet(m.text) else None)
    g.on('response', lambda r: ERR.append(f'{tag} {r.status} {r.url[-70:]}') if r.status > 399 and not quiet(r.url) else None)
    cov.on(g); return g
def close(g, name): cov.off(g, 'system_'+name); g.close()
def title(g, url=SITE, q='shot=1&q=low&fast=1'):
    g.goto(url+'?'+q); g.wait_for_selector('.tap'); g.locator('.titl').click(position={'x': 40, 'y': 300}); g.wait_for_selector('.tmenu')
FREE = "m=>game.world.free()&&!game.eng._loading&&!document.querySelector('.titl:not(.bye)')&&(!m||game.S.map===m&&game.mapDef.id===m)"
def free(g, m=None): g.wait_for_function(FREE, arg=m)
def boot(g, m='oldtown', q='shot=1&q=low&fast=1', extra='&ch=2&party=xiaoman,ayun&lv=6'):
    """直达一张图，把所有剧情标成看过，免得进场戏插进来"""
    g.goto(f'{SITE}?{q}{extra}&map={m}&flags=c1_start,c1_arrive,c1_ayun,c1_nanmen,c1_shop,c1_song,c1_tea,c1_print,c1_done,c2_morning,c2_stop,c2_xizhou,c2_sufen,c2_boss,c2_letter,c2_done,c3_up'); g.wait_for_function('window.__ready'); free(g, m); install(g)
def go(g, m): g.evaluate("m=>{game.gotoMap(m)}", m); free(g, m)
def step(g, sec, render=False): g.evaluate("([n,r])=>{for(let i=0;i<n;i++)game.eng.step(1/60,r&&i===n-1)}", [round(sec*60), render])
def quit_story(g):
    """把正在演的戏收掉"""
    g.evaluate("async()=>{const o=game.ui.opts,a=o.autoplay;o.autoplay=true;for(let i=0;i<200&&game.story.running;i++){game.story.abort();game.ui.dialog.close();document.querySelector('.card')?.click();await new Promise(r=>setTimeout(r,20))}o.autoplay=a}"); free(g)
def btn(g, text, root='.menu'): return g.locator(f'{root} button', has_text=text)
def toast(g, text): return g.evaluate("t=>[...document.querySelectorAll('.toast')].some(e=>e.textContent.includes(t))", text)
def menu(g, p):
    if not g.locator('.menu:not(.bye)').count(): g.locator('.menub').click(); g.wait_for_selector('.menu:not(.bye)')
    g.locator(f'.menu .tabs button[data-id={p}]').click(); g.wait_for_selector(f'.page.pg-{p}')
def shut(g):
    if g.locator('.menu:not(.bye)').count(): g.locator('.menu .x').click()
    g.wait_for_function("!document.querySelector('.menu')&&game.world.free()")
# 页面里常用的：快照（去掉两个会走的时间）、装满的邮包
T = r"""()=>{ if(window.T)return; const st=import('./js/state.js').then(m=>window.ST=m);
 const sort=o=>Array.isArray(o)?o.map(sort):o&&typeof o==='object'?Object.fromEntries(Object.keys(o).sort().map(k=>[k,sort(o[k])])):o
 window.T={ snap(d){const o=JSON.parse(JSON.stringify(d||ST.snapshot()));delete o.playtime;delete o.savedAt;return JSON.stringify(sort(o))},
  diff(a,b){a=JSON.parse(a);b=JSON.parse(b);return [...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k])).map(k=>k+': '+JSON.stringify(a[k])?.slice(0,90)+' ≠ '+JSON.stringify(b[k])?.slice(0,90))},
  seen(){for(const k of game.story.scenes.keys())game.S.seen[k]=1},
  /** 找一处离出生点有一段、四周空的地方站着 */
  spot(k){const n=game.eng.nav,p=game.eng.player,c=[];n._build();for(let r=2;r<9;r+=.7)for(let a=0;a<16;a++){const x=p.x+Math.cos(a/8*Math.PI)*r,z=p.z+Math.sin(a/8*Math.PI)*r;if(n.walkable(x,z,.5)&&!game.eng.triggerList.some(t=>Math.hypot(t.x-x,t.z-z)<4))c.push([x,z])}const q=c[k%c.length];if(q)p.teleport(q[0],q[1],.8+k);game.syncPos();return !!q},
  rich(){const S=game.S,D=game.ui.data;for(const k in D.items)S.inv[k]=2;for(const k in D.materials)S.inv[k]=3;const J=Object.keys(D.jiama);J.slice(0,8).forEach((k,i)=>S.jiama.owned[k]=1+i%2);S.jiama.equipped.zhouyi=[J[0],null,null];
   S.letters={akun:{got:true,read:true,receipt:true},sufen:{got:true,read:true},luyiming:{got:true}};S.cats=['zhouer','erkuai','fapiao'];S.benches=['nanmen','renmin'];S.stamps=['stamp_akun','stamp_yue'];S.money=345;S.goal='去周城找素芬';S.goalMap='zhoucheng';S.visited={oldtown:true,shop:true,pier:true,zhoucheng:true,cangshan:true,shuanglang:true};S.flags.c4_busy=1;S.flags.c3_done=1;S.flags.c3_tanpai=1;S.flags.c3_snow=1;T.seen()} }; return st.then(()=>0) }"""
def install(g): g.evaluate(T)

# ---------- 1 存档 ----------
# 每章：地图、同行的人、站的地方（真引擎里量过能站人；地图改了站不住，读回来位置会对不上，换个点就行）
CH = [('office', [], 1.49, -4.45), ('oldtown', ['xiaoman'], 25, .4), ('zhoucheng', ['xiaoman'], 8.23, 5.45), ('cangshan', ['xiaoman','ayun'], -29.91, 21.79), ('shuanglang', ['xiaoman','ayun'], -10.85, 2.17), ('pier', ['xiaoman'], 2, 7.4), ('shop', ['xiaoman'], -7.51, -1.01)]
FLAGS = ['c0_open','c1_arrive c1_ayun c1_nanmen c1_shop c1_song c1_tea c1_print c1_done','c2_morning c2_stop c2_xizhou c2_sufen c2_boss c2_letter c2_done','c3_up c3_boss c3_letter c3_dingfeng c3_tanpai c3_snow c3_hut c3_done','c4_letter4 c4_busy c4_map c4_xiaoman c4_done','c5_pier c5_luo_edge c5_sit c5_rain c5_shore c5_zhouyi c5_week c5_luo c5_tea','c5_feast c5_leave c5_done cleared']
MAKE = r"""([ch,party,flags,map])=>{const S=game.S;ST.resetState();T.seen();S.ch=S.flags.ch=ch;for(const f of flags)S.flags[f]=1;S.flags.delivered=ch;S.flags.outfit=ch?'postbag':'work';if(ch>=3)S.flags.ayun_op=.7
 for(const p of party)ST.join(p);S.party.forEach((m,i)=>{m.lv=1+ch*2+i;m.exp=ch*7+i;m.hp=i%2?null:20+ch;m.skills=ch>2&&i===0?['x_test']:[]})
 const I=Object.keys(game.ui.data.items),J=Object.keys(game.ui.data.jiama),M=Object.keys(game.ui.data.materials);for(let i=0;i<=ch*2;i++){S.inv[I[i]]=1+i%3;S.inv[M[i%M.length]]=2;S.jiama.owned[J[i]]=1+i%2}S.jiama.equipped.zhouyi=[J[0],null,null];if(ch>1)S.jiama.equipped.xiaoman=[null,J[1],J[2]]
 S.money=ch*111;S.cats=['zhouer','jingli','erkuai','fapiao','laolai','moyu'].slice(0,ch);S.benches=ch>4?['nanmen','haidi']:ch?['nanmen']:[];S.stamps=ch?['stamp_akun']:[];S.letters=ch?{akun:{got:true,read:true,receipt:ch>1,at:1700000000000+ch}}:{}
 S.quests={main:'进行'};S.goal='第'+ch+'件事';S.goalAt=ch%2?'gate':null;S.goalMap=map;S.ticket='周'+ch+' 09:00';S.tickets=['周一 09:00'];S.sat=1-ch*.05;if(ch===6)S.future={text:'吃了吗',name:'逸',date:1,openAt:2,opened:false}}"""
def save_slot(g, k):
    """在存档页点「存」；原来有东西就要再点一次「盖掉？」。返回第一次点完有没有问"""
    menu(g, 'saves'); row = g.locator('.sv').nth(k); had = row.get_by_role('button', name='读').count(); b = row.locator('.svbs button').first; b.click(); asked = '盖掉' in b.inner_text() if had else False
    if had: b.click()
    return had, asked
def read_slot(g, k, m): menu(g, 'saves'); g.locator('.sv').nth(k).get_by_role('button', name='读', exact=True).click(); g.wait_for_function("!document.querySelector('.menu')"); free(g, m)
def t_save(b):
    c = context(b, init=NOGL); g = page(c); title(g); ok(not btn(g, '继续', '.tmenu').count(), '没有存档时，标题不出“继续”'); btn(g, '开始', '.tmenu').click(); g.wait_for_function("game.S.map==='office'&&game.story.running"); ok(True, '点“开始”进到办公室'); install(g)
    ok(g.evaluate("ST.peek('auto')?.map") == 'office', '新游戏一进图就有自动存档')
    close(g, 'new')
    g = page(c); boot(g, 'oldtown'); z = page(c); boot(z, 'oldtown', STUB); want = {}   # z：替身引擎，只管存；g：真引擎，读回来对
    batch = [[0,1,2],[3,4,5],[6]]
    for bt in batch:
        for ch in bt:
            m, party, x, y = CH[ch]; z.evaluate(MAKE, [ch, party, ' '.join(FLAGS[:ch+1]).split(), m]); go(z, m); z.evaluate('([x,z])=>game.eng.player.teleport(x,z)', [x, y])
            had, asked = save_slot(z, ch % 3+1); shut(z); want[ch] = z.evaluate('T.snap()')
            if ch in (0, 3): ok(had == (ch == 3) and asked == had, ['空格子点一下就存','占着的格子先问“盖掉？”再盖'][had], (had, asked))
        for ch in bt:
            m, party = CH[ch][:2]; read_slot(g, ch % 3+1, m); d = g.evaluate('w=>T.diff(w,T.snap())', want[ch])
            at = g.evaluate("[Math.hypot(game.eng.player.x-game.S.pos.x,game.eng.player.z-game.S.pos.z),game.eng.followers.list.map(f=>f.id).join(),game.eng.mapId||game.mapDef.id]")
            w = json.loads(want[ch]); p = g.evaluate("[game.S.pos,game.eng.player.x,game.eng.player.z]"); far = abs(p[1]-w['pos']['x'])+abs(p[2]-w['pos']['z'])
            ok(not d and far < .03, f'第{ch}章存了再读：地图、位置、队伍、背包、旗标、目标一字不差（{m}）', (d, far)); ok(at[1].split(',') == party or not party and not at[1], f'第{ch}章读回来，画面里跟着的人也对', at)
    close(z, 'stubsave'); lab = g.evaluate("()=>{game.openMenu('saves')}") or g.wait_for_selector('.saves') and g.locator('.sv').all_inner_texts()
    ok(len(lab) == 4 and '终章' in lab[1] and '第四章' in lab[2] and '第五章' in lab[3], '存档页四格写的是各自的章节', lab)
    # 自动存档独立
    ok(g.evaluate("ST.peek('auto').ch") == 6 and g.evaluate("ST.peek('2').ch") == 4, '自动存档跟着走，不动手存的格子'); shut(g)
    # 存档码往返
    menu(g, 'saves'); btn(g, '生成').click(); code = g.locator('.code textarea').input_value(); before = g.evaluate('T.snap()')
    ok(re.match(r'^DFT\d+\.[0-9a-z]+\.[\w-]+$', code), f'能生成存档码（{len(code)} 字）', code[:60]); shut(g)
    saves0 = g.evaluate("JSON.stringify(ST.SLOTS.map(s=>localStorage['dengfengting.save.'+s]))")
    bad = [('空的', ''), ('乱写的', '你好，这不是码'), ('截断的', code[:len(code)//2]), ('少最后几个字', code[:-3]), ('改了一个字', code[:60]+('A' if code[60] != 'A' else 'B')+code[61:]), ('只有头', 'DFT1.'), ('头对身子乱', 'DFT1.0000000.!!!!')]
    menu(g, 'saves'); ta = g.locator('.code textarea')
    for n, x in bad:
        ta.fill(x); g.locator('.code .msg').evaluate("e=>e.textContent=''"); btn(g, '读这份码').click(); msg = g.locator('.code .msg').inner_text()
        ok(re.search('[一-龥]{4}', msg) and not re.search('[A-Za-z]{4}', msg) and g.locator('.menu').count(), f'存档码是{n}：给人话提示，留在原页', msg)
    ok(g.evaluate("JSON.stringify(ST.SLOTS.map(s=>localStorage['dengfengting.save.'+s]))") == saves0 and g.evaluate('T.snap()') == before, '贴了七种坏码，四格存档和当前进度都没动')
    g.evaluate("()=>{ST.resetState();T.seen();game.S.ch=1;game.S.map='oldtown'}"); ta.fill(' '+code[:80]+'\n'+code[80:]+' \n'); btn(g, '读这份码').click(); free(g, 'shop')
    ok(not g.evaluate('w=>T.diff(w,T.snap())', before), '存档码换行、带空格也能读，进度一字不差', g.evaluate('w=>T.diff(w,T.snap())', before)); ok(g.evaluate("JSON.parse(localStorage['dengfengting.future']).text") == '吃了吗', '给一年后的信跟着存档码过来')
    # 删
    g.evaluate("ST.removeSave('2')"); menu(g, 'saves'); t = g.locator('.sv').all_inner_texts(); ok('空格子' in t[2] and '空格子' not in t[1]+t[3], '删掉一格，只空那一格（目前界面上没有删除按钮，用函数删的）', t); shut(g)
    # 切走时当场存；关网页重开点继续
    g.evaluate("k=>T.spot(k)", 9); g.evaluate("()=>{Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden}"); want = g.evaluate('T.snap()')
    ok(g.evaluate("w=>T.diff(w,T.snap(ST.peek('auto')))", want) == [], '切到后台那一下就存好了'); close(g, 'slots')
    g = page(c); title(g); b1 = g.locator('.tmenu button').first; ok('继续' in b1.inner_text() and '终章' in b1.inner_text(), '关掉重开，标题第一个就是“继续”，写着章节', b1.inner_text()); b1.click(); free(g, 'shop'); install(g)
    ok(not g.evaluate('w=>T.diff(w,T.snap())', want), '点继续，回到关网页前的样子', g.evaluate('w=>T.diff(w,T.snap())', want)); close(g, 'continue'); c.close()

def t_old(b):
    c = context(b); g = page(c); boot(g, 'oldtown', STUB); g.evaluate('T.rich()'); g.evaluate("()=>{game.S.away={ayun:{id:'ayun',lv:3,exp:0,hp:null,skills:['x']}};game.S.tickets=['周一'];game.S.cloths=[]}")
    # 每次少一个字段：存档页画得出来，读得进来，缺的补成默认
    r = g.evaluate(r"""()=>{const full=ST.snapshot(),out=[];full.savedAt=Date.now();const strip={'队员的 skills':d=>{delete d.away;d.party.forEach(m=>delete m.skills)},'队员的 hp/exp':d=>d.party.forEach(m=>{delete m.hp;delete m.exp}),'阿云的甲马位':d=>delete d.jiama.equipped.ayun,'甲马已装':d=>delete d.jiama.equipped,'位置里的朝向':d=>delete d.pos.face};for(const k of Object.keys(full))if(!['party','map','v'].includes(k))strip[k]=d=>delete d[k]
      for(const n in strip){const d=JSON.parse(JSON.stringify(full));strip[n](d);localStorage['dengfengting.save.1']=JSON.stringify(d);try{if(!ST.load('1'))throw Error('load 返回 false');const S=ST.S;for(const k in full)if(S[k]===undefined&&!['away','tickets','cloths'].includes(k))throw Error(k+' 是 undefined');for(const m of ['zhouyi','xiaoman','ayun'])if(S.jiama.equipped[m]?.length!==3)throw Error(m+' 没有甲马位');S.party.forEach(m=>{const s=game.ui.statsOf(m);if(!(s.hp>0))throw Error('算不出心力');game.ui.skillsOf(m)});game.ui.hud.party();game.ui.hud.refresh()}catch(e){out.push(n+'：'+e.message)}}
      window.__full=full;return [Object.keys(strip).length,out]}"""); ok(not r[1], f'老存档少任何一个后加的字段都读得进来（试了 {r[0]} 种）', r[1])
    # 一份很老的：后加的全没有，从存档页真点开
    g.evaluate(r"""()=>{const f=__full,d={v:1,ch:2,flags:f.flags,seen:f.seen,party:[{id:'zhouyi',lv:5,exp:3,hp:40},{id:'xiaoman',lv:5,exp:0,hp:null}],inv:{rushan:2},jiama:{owned:{kailu:1},equipped:{zhouyi:['kailu',null,null]}},money:50,letters:{},goal:'老目标',map:'pier',pos:{x:f.pos.x,z:f.pos.z},playtime:600,savedAt:Date.now()-9e8};delete d.seen;d.seen=f.seen;localStorage['dengfengting.save.3']=JSON.stringify(d)}""")
    read_slot(g, 3, 'pier'); s = g.evaluate("[game.S.inv.rushan,game.S.money,game.S.cats,game.S.visited,game.S.party.map(p=>p.id),game.S.jiama.equipped]"); ok(s[0] == 2 and s[1] == 50 and s[2] == [] and s[4] == ['zhouyi','xiaoman'] and s[5]['xiaoman'] == [None]*3, '很老的存档点“读”能进游戏，东西都在，缺的是空的', s)
    for p in ['letters','jiama','food','people','codex','map','settings','saves']: menu(g, p); assert g.locator('.page main *').count(), p
    ok(True, '用这份老存档，邮包八页都打得开'); shut(g)
    # 一格坏掉不连累别的
    g.evaluate("()=>{localStorage['dengfengting.save.2']='{\"v\":1,\"ch\"'}"); menu(g, 'saves'); t = g.locator('.sv').all_inner_texts(); ok('空格子' in t[2] and '第二章' in t[3], '有一格存坏了，那格当空的，别的照读', t); shut(g)
    g.evaluate("()=>{const d=ST.peek('3');delete d.playtime;localStorage['dengfengting.save.1']=JSON.stringify(d)}"); menu(g, 'saves'); t = g.locator('.sv').nth(1).inner_text(); ok('NaN' not in t, '老存档没记游戏时长，存档页也不会写出“NaN 分钟”', t); close(g, 'old'); c.close()

def t_store(b):
    dead = "Object.defineProperty(window,'localStorage',{get(){throw new DOMException('no','SecurityError')}});"
    c = context(b, init=dead); g = page(c); title(g, q=STUB); btn(g, '开始', '.tmenu').click(); g.wait_for_function("game.S.map==='office'&&game.story.running"); ok(True, '浏览器不让存东西：标题出得来，能开新游戏'); install(g); g.evaluate("()=>{T.seen();game.S.flags.c0_open=1}"); quit_story(g)
    go(g, 'oldtown'); menu(g, 'saves'); t = g.locator('.page main').inner_text(); ok('关掉就没了' in t, '存档页用红字提醒：关掉就没了，去抄存档码', t[:80])
    g.locator('.sv').nth(1).locator('button').first.click(); ok(toast(g, '关掉就没了'), '点“存”也会说清楚'); g.evaluate("game.S.money=999"); g.locator('.sv').nth(1).get_by_role('button', name='读').click(); g.wait_for_function("!document.querySelector('.menu')"); free(g, 'oldtown'); ok(g.evaluate('game.S.money') == 0, '没关网页之前，刚存的还能读回来')
    menu(g, 'saves'); btn(g, '生成').click(); ok(g.locator('.code textarea').input_value().startswith('DFT1.'), '存不了的时候仍能生成存档码'); shut(g)
    g.evaluate("()=>{document.querySelector('.savedot')?.remove();game.autosave()}"); t = g.evaluate("document.querySelector('.savedot')?.textContent||''"); ok('自动存好了' not in t, '存不进去时，右下角不会照样说“自动存好了”', t); close(g, 'nostore'); c.close()
    # 写满
    c = context(b); g = page(c); boot(g, 'oldtown', STUB); g.evaluate("()=>{game.S.money=100}"); save_slot(g, 1); shut(g)
    g.evaluate("()=>{Storage.prototype.setItem=function(){throw new DOMException('full','QuotaExceededError')};game.S.money=200}"); save_slot(g, 1); ok(toast(g, '关掉就没了'), '存满了：点“存”会提醒去抄存档码')
    ok('关掉就没了' in g.locator('.page main').inner_text(), '存满以后，存档页也有红字'); g.evaluate("game.S.money=300"); g.locator('.sv').nth(1).get_by_role('button', name='读').click(); g.wait_for_function("!document.querySelector('.menu')"); free(g, 'oldtown'); m = g.evaluate('game.S.money')
    ok(m == 200, '存满以后刚存的那份，马上读出来是新的，进度不倒退', f'存的时候 200 块，读回来 {m} 块'); go(g, 'pier'); ok(True, '存满以后照常换图、照常玩'); close(g, 'full'); c.close()

# ---------- 2 菜单 ----------
SIZES = [(412,915),(915,412),(1280,720)]
GEO = r"""()=>{const V=[innerWidth,innerHeight],bad=[],root=document.querySelector('.pop')||document.querySelector('.menu'),pop=!!document.querySelector('.pop');
 const L=[...root.querySelectorAll('button,textarea,input,.nav')].filter(e=>!(e instanceof SVGElement)&&e.offsetParent),name=e=>(e.getAttribute('aria-label')||e.innerText||e.tagName).replace(/\s+/g,' ').slice(0,14)
 const box=e=>{let r=e.getBoundingClientRect(),q={l:r.left,t:r.top,r:r.right,b:r.bottom};const s=e.closest('.pop .bx')||e.closest('main');if(s){const v=s.getBoundingClientRect();q={l:Math.max(q.l,v.left),t:Math.max(q.t,v.top),r:Math.min(q.r,v.right),b:Math.min(q.b,v.bottom)}}return q}
 for(const e of L){e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();if(r.left<-.5||r.top<-.5||r.right>V[0]+.5||r.bottom>V[1]+.5&&!(e.parentNode.matches('.tabs')&&r.bottom<V[1]+1))bad.push('出屏 '+name(e)+' '+[r.left,r.top,r.right,r.bottom].map(Math.round));
  if(r.width<24||r.height<24)bad.push('太小 '+name(e)+' '+Math.round(r.width)+'x'+Math.round(r.height));
  const t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(!(e===t||e.contains(t)))bad.push('被盖住 '+name(e)+' ← '+(t?.className?.baseVal??t?.className??t?.tagName))
  if(e.tagName==='BUTTON'&&e.scrollWidth>e.clientWidth+2&&!e.closest('.slots,.wall'))bad.push('字挤出去 '+name(e))}
 const B=L.map(e=>[e,box(e)]).filter(([,q])=>q.r-q.l>2&&q.b-q.t>2);for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const[a,p]=B[i],[b,q]=B[j];if(a.contains(b)||b.contains(a))continue;const w=Math.min(p.r,q.r)-Math.max(p.l,q.l),h=Math.min(p.b,q.b)-Math.max(p.t,q.t);if(w>2&&h>2)bad.push('相叠 '+name(a)+' × '+name(b)+' '+Math.round(w)+'x'+Math.round(h))}
 for(const m of [root.querySelector(pop?'.bx':'main')])if(m&&m.scrollWidth>m.clientWidth+1&&!m.querySelector('svg.dali'))bad.push('横着能拖 '+m.scrollWidth+'>'+m.clientWidth)
 for(const p of pop?[]:document.querySelectorAll('.pl.nav')){const c=p.querySelector('circle,path').getBoundingClientRect(),x=c.left+c.width/2,y=c.top+c.height/2,t=document.elementFromPoint(x,y)?.closest('.pl');if(x<0||y<0||x>V[0]||y>V[1])bad.push('地名出屏 '+p.textContent.trim());if(t!==p)bad.push('地名点不到 '+p.querySelector('text').textContent+' ← '+(t?.querySelector('text').textContent||'别的东西'))}
 return [L.length,[...new Set(bad)]]}"""
PAGES = [('letters','信件'),('jiama','甲马'),('food','吃喝'),('people','人物'),('codex','图鉴'),('map','地图'),('settings','设置'),('saves','存档')]
def geo(g, what):
    n, bad = g.evaluate(GEO); return n, [what+'：'+x for x in bad]
def back(g): g.keyboard.press('Escape')
def t_menu(b):
    c = context(b, init=NOGL+"try{localStorage['dengfengting.settings']??='{\"quality\":\"low\"}'}catch{};"); g = page(c); boot(g, 'oldtown', q='shot=1&fast=1'); g.evaluate('T.rich()'); g.evaluate("()=>{for(const s of ST.SLOTS)ST.save(s)}")
    J = g.evaluate("Object.keys(game.ui.data.jiama)")
    # 版面
    for w, h in SIZES:
        g.set_viewport_size({'width': w, 'height': h}); g.wait_for_function("w=>innerWidth===w", arg=w); n = 0; bad = []
        def look(what):
            nonlocal n, bad; k, x = geo(g, what); n += k; bad += x
        for pid, nm in PAGES:
            menu(g, pid); look(nm)
            for i in range(g.locator('.subtabs button').count()): g.locator('.subtabs button').nth(i).click(); look(f'{nm}第{i+1}签')
            if pid == 'jiama': g.locator('.wall button').first.click(); look('甲马详情'); back(g)
            if pid == 'food': g.locator('.subtabs button').first.click(); g.locator('.goods button').first.click(); look('吃喝详情'); back(g)
            if pid == 'people': g.locator('.slots button').first.click(); look('换甲马'); back(g)
            if pid == 'letters': g.locator('.mail').first.click(); look('信件选项'); back(g)
            if pid == 'map': g.evaluate("()=>[...document.querySelectorAll('.pl.nav')].find(e=>/周城/.test(e.textContent)).dispatchEvent(new MouseEvent('click',{bubbles:true}))"); look('出发？'); back(g)
            if pid == 'settings': btn(g, '看看').click(); look('快捷键'); back(g); btn(g, '回标题').click(); look('回标题？'); back(g)
        ok(not bad, f'{w}x{h}：八页连弹出的小纸，{n} 个按钮都在屏里、点得到、不相叠', bad[:6]); g.screenshot(path=str(OUT/f'menu_{w}.png')); shut(g)
        hb = g.evaluate("()=>['.menub','.goal'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.left>=0,r.top>=0,r.right<=innerWidth,r.bottom<=innerHeight].every(Boolean)})"); ok(all(hb), f'{w}x{h}：走路时的邮包钮和目标签在屏里', hb)
    g.set_viewport_size({'width': 412, 'height': 915})
    # 信件
    menu(g, 'letters'); ok(g.locator('.mail').count() == 3, '信件页三封都在'); m = g.locator('.mail')
    m.nth(2).click(); ok(toast(g, '不能拆'), '没送到的信拆不开，会说明'); m.nth(1).click(); g.wait_for_selector('.card.ltr .lp.done'); t = g.locator('.ltr .bod').inner_text(); ok('火车站' in t.replace('\n',''), '读过的信点开能重读', t[:40]); btn(g, '收 好', '.ltr').click(); g.wait_for_function("!document.querySelector('.ltr')")
    m.nth(0).click(); btn(g, '再读一遍', '.pop').click(); g.wait_for_selector('.ltr .lp.done'); btn(g, '收 好', '.ltr').click(); g.wait_for_function("!document.querySelector('.ltr')"); m.nth(0).click(); btn(g, '看回执', '.pop').click(); g.wait_for_selector('.rcp.done'); ok('阿坤' in g.locator('.rcp').inner_text(), '签收过的信能看回执'); g.wait_for_timeout(60); g.locator('.card.rc').click(position={'x': 20, 'y': 20}); g.wait_for_function("!document.querySelector('.card.rc')")
    # 甲马：每张点开；带上、挪给别人、取下
    menu(g, 'jiama'); miss = []; W = g.locator('.wall button')
    for i, j in enumerate(J):
        W.nth(i).click(); pop = g.locator('.pop').count()
        if bool(pop) != (i < 8): miss.append(j)
        if pop: back(g)
    ok(not miss and toast(g, '还没刻出来'), f'甲马墙 {len(J)} 张逐张点：有的出详情，没有的说没刻出来', miss)
    eq = lambda: g.evaluate('game.S.jiama.equipped'); W.nth(0).click(); btn(g, '小满带上', '.pop').click(); e = eq(); ok(e['zhouyi'][0] is None and J[0] in e['xiaoman'], '只有一张的甲马给小满，周逸身上那张就挪走', e)
    W.nth(0).click(); btn(g, '小满取下', '.pop').click(); ok(J[0] not in eq()['xiaoman'], '取下来就没了')
    inv = g.evaluate("k=>[Object.values(game.ui.data.jiama[k].recipe||{}).filter(v=>game.ui.data.materials[v]).map(m=>[m,game.S.inv[m]]),game.S.jiama.owned[k]]", J[2]); g.evaluate("game.ui.opts.autoplay=true"); W.nth(2).click(); btn(g, '印一张', '.pop').click(); g.wait_for_function("([k,n])=>game.S.jiama.owned[k]>n", arg=[J[2], inv[1]]); g.evaluate("game.ui.opts.autoplay=false")
    aft = g.evaluate("k=>[k[0].map(([m])=>[m,game.S.inv[m]])]", inv); ok(inv[0] and all(y[1] == x[1]-1 for x, y in zip(inv[0], aft[0])), '再印一张：多了甲马，每样纸墨少一份', (inv, aft)); g.wait_for_function("!document.querySelector('.mini')")
    # 人物
    menu(g, 'people'); ok(g.locator('.subtabs button').count() == 3, '人物页三个人'); names = []
    for i in range(3): g.locator('.subtabs button').nth(i).click(); names.append((g.locator('.pic .stampname').inner_text(), 'NaN' in g.locator('.form').inner_text() or 'undefined' in g.locator('.ppl').inner_text(), g.locator('.sk > div').count()))
    ok(len({x[0] for x in names}) == 3 and not any(x[1] for x in names) and all(x[2] for x in names), '每个人都有自己的数值和招式', names)
    g.locator('.subtabs button').first.click()
    for s in range(3): g.locator('.slots button').nth(s).click(); g.locator('.pop .wall button').nth(3+s).click()
    ok(eq()['zhouyi'] == J[3:6], '三个空位逐个装上甲马', eq()); g.locator('.slots button').nth(1).click(); btn(g, '取下来', '.pop').click(); ok(eq()['zhouyi'] == [J[3], None, J[5]], '点中间那格取下来，只动那一格', eq())
    # 吃喝
    menu(g, 'food'); info = g.evaluate("Object.fromEntries(Object.keys(game.S.inv).map(k=>[k,game.ui.itemInfo(k)]).map(([k,v])=>[k,v.name]))"); seen = 0; g.evaluate("()=>game.S.party.forEach(m=>m.hp=null)")
    for i in range(4):
        g.locator('.subtabs button').nth(i).click(); G = g.locator('.goods button'); seen += G.count()
        for k in range(G.count()): G.nth(k).click(); assert g.locator('.pop h3').count() == 1; back(g)
    ok(seen == g.evaluate("Object.values(game.S.inv).filter(n=>n>0).length"), f'吃喝页四签 {seen} 样东西一样不漏，逐个点得开', seen)
    g.locator('.subtabs button').first.click(); g.locator('.goods button', has_text='烤乳扇').click(); btn(g, '给周逸', '.pop').click(); ok(g.evaluate("game.S.inv.rushan") == 2 and toast(g, '留着吧'), '心力满的时候吃，不浪费'); back(g)
    g.evaluate("()=>game.S.party.forEach(m=>m.hp=10)"); g.locator('.goods button', has_text='烤乳扇').click(); btn(g, '给周逸', '.pop').click(); r = g.evaluate("[game.S.inv.rushan,game.S.party.map(m=>m.hp)]"); ok(r[0] == 1 and r[1][0] > 10 and r[1][1:] == [10, 10], '给周逸吃一份：他回血，东西少一份，别人不变', r)
    g.locator('.goods button', has_text='鲜花饼').click(); btn(g, '大家一起', '.pop').click(); r2 = g.evaluate("[game.S.inv.xianhuabing,game.S.party.map(m=>m.hp)]"); ok(r2[0] == 1 and all((y or 1e9) > x for x, y in zip(r[1], r2[1])), '大家一起吃：三个人都回血', r2)
    # 图鉴
    menu(g, 'codex'); r = []
    for i, s in enumerate(['.cats > div', '.bns > div', '.album > div']): g.locator('.subtabs button').nth(i).click(); r.append((g.locator(s).count(), g.locator(s+':not(.no)').count() if i < 2 else g.locator('.album small').count()))
    ok(r[0] == (12, 3) and r[1] == (12, 2) and r[2][0] >= 17 and r[2][1] == 2, '图鉴：猫 12 收 3，发呆 12 坐 2，邮票收 2', r)
    # 设置：每个按钮点一遍，立刻生效
    menu(g, 'settings'); miss = []; opts = g.evaluate("Object.keys(game.ui.data.difficulty)")
    segs = [('文字','textSpeed',[0,1,2,3]),('自动翻页','autoPlay',[True,False]),('难度','difficulty',opts),('战斗自动按准','autoTiming',[False,True]),('镜头抖动','shake',[True,False]),('减少动态','reduceMotion',[False,True]),('画质','quality',['auto','high','low','medium']),('帧率','fps',[60,30])]
    order = {'autoPlay':[True,False],'quality':['auto','low','medium','high'],'fps':[60,30]}
    eff = {'fps': 'game.eng.pacer.cap', 'quality': "game.eng.auto?'auto':game.eng.quality", 'reduceMotion': "document.documentElement.classList.contains('still')", 'shake': 'game.eng.cam.shakeOn'}
    for nm, k, vals in segs:
        row = g.locator('.set', has_text=nm).filter(has=g.locator('.seg')).first; scr = order.get(k, [True, False] if isinstance(vals[0], bool) else vals)
        for v in vals:
            q = row.locator('.seg button').nth(scr.index(v)); q.click(); got = g.evaluate('k=>game.S.settings[k]', k); disk = g.evaluate("k=>JSON.parse(localStorage['dengfengting.settings'])[k]", k)
            if not (got == v == disk and 'sel' in q.get_attribute('class')): miss.append((nm, v, got, disk))
            if k in eff and g.evaluate(eff[k]) != v and not (k == 'shake' and g.evaluate('game.S.settings.reduceMotion')): miss.append((nm, v, '没生效', g.evaluate(eff[k])))
    ok(not miss, '设置里每个选项点了都记住，画质、帧率、抖动、减少动态当场生效', miss)
    for i, (k, v) in enumerate([('music', .3), ('sfx', .5), ('amb', .1)]): g.locator('input[type=range]').nth(i).fill(str(v))
    ok(g.evaluate("[game.audio.vol.music,game.audio.vol.sfx,game.audio.vol.amb]") == [.3, .5, .1], '三个音量拉到哪儿，声音就到哪儿', g.evaluate("({...game.audio.vol})"))
    for i in range(5): g.locator('.ver-row').click()
    ok(g.locator('pre.perf').count() == 1, '版本号连点五下出性能面板');
    for i in range(5): g.locator('.ver-row').click()
    ok(g.locator('pre.perf').count() == 0, '再点五下收起来'); final = g.evaluate('JSON.stringify(game.S.settings)'); g.locator('.set', has_text='回标题').get_by_role('button').click(); btn(g, '再待会儿', '.pop').click(); ok(g.locator('.menu').count() == 1, '“回标题”点“再待会儿”就还在'); shut(g)
    # 地图快速移动：每个去过的地方都走一趟
    g.evaluate("game.S.settings.quality='low'"); menu(g, 'map'); P = "n=>[...document.querySelectorAll('.pl.nav')].find(e=>e.querySelector('text').textContent===n)"
    tap = lambda n: g.evaluate_handle(P, n).as_element().dispatch_event('click'); tap('大理古城'); ok(toast(g, '你就在这儿'), '点自己站的地方，说“你就在这儿”'); names = g.evaluate("[...document.querySelectorAll('.pl.nav text:first-of-type')].map(t=>t.textContent)"); lock = g.evaluate("document.querySelectorAll('.pl.un').length")
    ok({'有信慢递','才村码头','喜洲','周城','半山民宿','玉局峰','双廊渔村'} <= set(names) and lock >= 1, '去过的能点，没去过的灰着', (names, lock)); tap('周城'); btn(g, '不去了', '.pop').click(); ok(g.locator('.pop').count() == 0 and g.evaluate('game.S.map') == 'oldtown', '“不去了”就不走'); shut(g); bad = []
    for n, m in [('喜洲','zhoucheng'),('双廊渔村','shuanglang'),('玉局峰','cangshan')]:
        menu(g, 'map'); tap(n); btn(g, '走', '.pop').last.click(); g.wait_for_function("!document.querySelector('.menu')"); free(g, m)
        p = g.evaluate("[game.eng.player.x,game.eng.player.z,game.eng.nav.walkable(game.eng.player.x,game.eng.player.z,.2)]")
        if not p[2]: bad.append((n, p))
    ok(not bad, '从地图走到喜洲、双廊、玉局峰，都落在能站的地上', bad)
    g.evaluate("game.S.flags.notravel=1"); menu(g, 'map'); tap('周城'); ok(toast(g, '走不开') and not g.locator('.pop').count(), '剧情不让走的时候，会说走不开'); g.evaluate("delete game.S.flags.notravel"); shut(g)
    # 回标题 → 重开设置还在
    menu(g, 'settings'); g.locator('.set', has_text='回标题').get_by_role('button').click(); btn(g, '回标题', '.pop').last.click(); g.wait_for_selector('.tmenu'); ok(g.evaluate('game.mode') == 'title', '点“回标题”回到标题'); g.locator('.tmenu button', has_text='设置').click(); g.wait_for_selector('.pg-settings'); ok(g.locator('.tabs button').count() == 1, '标题里的设置只有设置这一页'); g.locator('.menu .x').click(); close(g, 'menu')
    g = page(c); boot(g, 'shop', q='shot=1&fast=1'); a, z = json.loads(final), g.evaluate('game.S.settings'); a.pop('quality'); z.pop('quality'); ok(a == z and g.evaluate("[game.eng.pacer.cap,game.audio.vol.music,document.documentElement.classList.contains('still')]") == [30, .3, True], '关掉重开，设置都还在，而且生效', (a, z)); close(g, 'menu2')
    g = page(c); boot(g, 'oldtown', STUB); g.evaluate('T.rich()'); bad = []
    for n, m, sp in [('有信慢递','shop','default'),('才村码头','pier','default'),('喜洲','zhoucheng','xizhou'),('周城','zhoucheng','default'),('半山民宿','cangshan','default'),('玉局峰','cangshan','hut_visit'),('双廊渔村','shuanglang','default'),('大理古城','oldtown','default')]:
        menu(g, 'map'); g.evaluate_handle(P, n).as_element().dispatch_event('click'); btn(g, '走', '.pop').last.click(); g.wait_for_function("!document.querySelector('.menu')"); free(g, m); last = g.evaluate('game.world.last')
        if last != {'map': m, 'spawn': sp}: bad.append((n, last))
    ok(not bad, '地图上八个地方逐个点“走”，去的都是该去的图和落点', bad); close(g, 'travel'); c.close()

# 键盘：从页签出发，用方向键能走到这一页的每个按钮
REACH = r"""()=>{const root=document.querySelector('.menu'),L=[...root.querySelectorAll('.nav')].filter(e=>!e.disabled&&(e.offsetParent||e instanceof SVGElement)),name=e=>(e.getAttribute('aria-label')||e.textContent||e.tagName).trim().replace(/\s+/g,' ').slice(0,12);const st=[root.querySelector('.tabs .sel')],seen=new Set(st)
 while(st.length){const e=st.pop();for(const k of ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight']){if(e.type==='range'&&/Left|Right/.test(k))continue;e.focus({preventScroll:true});e.scrollIntoView({block:'nearest'});e.dispatchEvent(new KeyboardEvent('keydown',{key:k,code:k,bubbles:true,cancelable:true}));const n=document.activeElement;if(n&&root.contains(n)&&!seen.has(n)){seen.add(n);st.push(n)}}}
 return [L.length,L.filter(e=>!seen.has(e)).map(name)]}"""
def t_keys(b):
    c = context(b, 1280, 720); g = page(c); boot(g, 'oldtown', STUB); g.evaluate('T.rich()'); K = g.keyboard; pg = lambda: g.evaluate("document.querySelector('.menu:not(.bye) .tabs .sel')?.dataset.id")
    K.press('m'); ok(g.evaluate("!!document.querySelector('.menu')"), '按 M 打开邮包'); r = []
    for i in range(8): K.press(str(i+1)); r.append(pg())
    ok(r == [p for p, _ in PAGES], '数字 1–8 直达八页', r); K.press('r'); a = pg(); K.press('q'); K.press('q'); z = pg(); K.press('Tab'); ok((a, z, pg()) == ('letters','settings','saves'), 'Q/R/Tab 前后翻页，到头接回来', (a, z, pg())); miss = []; known = []; n = 0
    for w, h in SIZES:
        g.set_viewport_size({'width': w, 'height': h})
        for i, (p, nm) in enumerate(PAGES): g.evaluate("i=>document.querySelectorAll('.menu .tabs button')[i].click()", i); k, m = g.evaluate(REACH); n += k; m and (known if p == 'map' or (w, p) == (412, 'saves') else miss).append((p, f'{w}宽 {nm}：{m}'))
    ok(not miss, f'三种屏，八页共 {n} 个按钮，方向键都走得到（地图页和竖屏存档页看下两条）', miss)
    ok(not [x for p, x in known if p == 'map'], '地图页的地名，方向键都选得到', [x for p, x in known if p == 'map'][:1]); ok(not [x for p, x in known if p == 'saves'], '竖屏存档页，方向键进了存档码那个框还出得来，上面的“存”“读”够得着', [x for p, x in known if p == 'saves']); g.set_viewport_size({'width': 1280, 'height': 720})
    # 真按键：装一张甲马再取下，全程不碰鼠标
    J = g.evaluate("Object.keys(game.ui.data.jiama)"); K.press('2'); K.press('ArrowRight')
    for _ in range(12):
        if g.evaluate("document.activeElement.closest('.wall')&&[...document.activeElement.parentNode.children].indexOf(document.activeElement)===0"): break
        K.press('ArrowUp') if g.evaluate("!!document.activeElement.closest('.wall')&&document.activeElement.getBoundingClientRect().top>document.querySelector('.wall button').getBoundingClientRect().top+9") else K.press('ArrowLeft' if g.evaluate("!!document.activeElement.closest('.wall')") else 'ArrowDown')
    K.press('Enter'); ok(g.locator('.pop').count() == 1, '回车打开甲马详情'); f = g.evaluate("document.activeElement.textContent"); K.press('Enter'); ok(J[0] not in g.evaluate('game.S.jiama.equipped.zhouyi'), '小纸上焦点自动落在第一个按钮，回车就取下', f)
    K.press('Enter') if g.locator('.pop').count() else None; K.press('8'); K.press('Escape'); g.wait_for_function("!document.querySelector('.menu')&&game.world.free()"); ok(True, 'Esc 合上邮包，人能走了'); K.press('5'); ok(pg() == 'codex', '走路时按 5 直接翻到图鉴'); K.press('Escape'); close(g, 'keys')
    g = page(c); g.goto(SITE+'?'+STUB); g.wait_for_selector('.tap'); g.keyboard.press('Enter'); g.wait_for_selector('.tmenu'); seen = set()
    for k in ['ArrowDown']*4+['ArrowRight','ArrowLeft','ArrowUp','ArrowUp']: g.keyboard.press(k); seen.add(g.evaluate("document.activeElement.innerText.split('\\n')[0]"))
    ok(seen >= {'继续','开始','读取','设置'}, '标题：回车拆封，方向键走遍四个按钮', seen)
    while g.evaluate("!/继续/.test(document.activeElement.innerText)"): g.keyboard.press('ArrowUp')
    g.keyboard.press('Enter'); free(g, 'oldtown'); ok(True, '标题里用键盘选“继续”进游戏'); close(g, 'keys_title'); c.close()

# ---------- 3 操作 ----------
MV = r"""()=>{const e=game.eng,n=e.nav,p=e.player;n._build();e.triggerList=[];for(const q of [...e.enemies.values()])q.remove();e.followers.set([]);
 window.M={at:()=>[p.x,p.z],run(s){const x=p.x,z=p.z;for(let i=0;i<s*60;i++)e.step(1/60,false);return [p.x-x,p.z-z]},put(x,z){e.input._endStick();e.input.keys.clear();e.input.pt.clear();e.input.hold=null;p.stop();p.vel=0;p.teleport(x,z,'s');for(let i=0;i<3;i++)e.step(1/60,false)},
  open(R){for(let k=0;k<n.grid.length;k+=5){if(!n.grid[k])continue;const x=n.x0+(k%n.gw+.5)*.3,z=n.z0+((k/n.gw|0)+.5)*.3;if(!n._snap)return;let ok=1;for(let a=0;ok&&a<16;a++)for(let r=.4;ok&&r<=R;r+=.4)if(!n.walkable(x+Math.cos(a*Math.PI/8)*r,z+Math.sin(a*Math.PI/8)*r,.4))ok=0;if(ok&&!e.interactables.some(i=>{const q=i.pos();return Math.hypot(q.x-x,q.z-z)<3}))return [x,z]}return null},
  wall(){for(let k=0;k<n.grid.length;k+=3){if(!n.grid[k])continue;const x=n.x0+(k%n.gw+.5)*.3,z=n.z0+((k/n.gw|0)+.5)*.3;for(const s of [1,-1]){let ok=1;for(let t=0;ok&&t<=4.5;t+=.25)if(!n.walkable(x+t,z,.32)||n.walkable(x+t,z+s*.75,.26))ok=0;if(ok)return [x,z,s]}}return null}}}"""
def t_move(b):
    c = context(b, init=NOGL, has_touch=True); g = page(c); boot(g, 'oldtown'); g.evaluate(MV); K = g.keyboard; o = g.evaluate('M.open(4.4)||M.open(3.6)||M.open(3)'); assert o, '没找到空地'; put = lambda: g.evaluate('p=>M.put(...p)', o); run = lambda s: g.evaluate('s=>M.run(s)', s)
    r = {}
    for k in ['w','a','s','d','ArrowUp','ArrowLeft']: put(); K.down(k); r[k] = run(.6); K.up(k); run(.3)
    sgn = lambda v: [0 if abs(x) < .15 else (1 if x > 0 else -1) for x in v]; ok([sgn(r[k]) for k in r] == [[0,-1],[-1,0],[0,1],[1,0],[0,-1],[-1,0]], 'WASD 和方向键：上下左右不串、不歪', r)
    put(); K.down('d'); K.down('s'); q = run(.6); K.up('s'); K.up('d'); l = (q[0]**2+q[1]**2)**.5; ok(abs(l-abs(r['d'][0])) < .3 and abs(q[0]-q[1]) < .2, '斜着走不会更快', (l, r['d'])); put(); K.down('Shift'); K.down('d'); q = run(.6); K.up('d'); K.up('Shift'); ok(.3 < q[0]/r['d'][0] < .8, '按住 Shift 走得慢', q); run(.3); q = run(.5); ok(abs(q[0])+abs(q[1]) < .02, '松手就站住', q)
    # 摇杆：真触摸
    cdp = c.new_cdp_session(g); touch = lambda t, x=0, y=0: cdp.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': [] if t in ('touchEnd','touchCancel') else [{'x': x, 'y': y}]}); bad = []
    for nm, dx, dy in [('右',60,0),('左',-60,0),('上',0,-60),('下',0,60),('右下',50,50)]:
        put(); touch('touchStart', 200, 620); [touch('touchMove', 200+dx*i/4, 620+dy*i/4) for i in range(1, 5)]; q = run(.6); on = g.evaluate("game.eng.input.pad.style.opacity"); touch('touchEnd'); run(.3); h = run(.3)
        if sgn(q) != sgn([dx, dy]) or on != '1' or abs(h[0])+abs(h[1]) > .02 or g.evaluate("game.eng.input.pad.style.opacity") != '0': bad.append((nm, q, on, h))
    ok(not bad, '手指拖出摇杆：五个方向都对，松手就停、摇杆收起', bad); put(); touch('touchStart', 200, 620); [touch('touchMove', 200+i*5, 620) for i in range(1, 5)]; q = run(.6); touch('touchEnd'); ok(.3 < q[0]/r['d'][0] < .85, '推一半就慢慢走', q)
    # 点地
    put(); run(.4); g.evaluate('game.eng.step(1/60,true)'); bad = []
    # 只挑点得实在的空地：能站人、直着走得到、附近没有人和东西
    pts = g.evaluate("""()=>{const e=game.eng,n=e.nav,p=e.player,o=[];for(let y=300;y<760;y+=23)for(let x=40;x<380;x+=31){const w=e.pick(x,y);if(!w)continue;const d=Math.hypot(w.x-p.x,w.z-p.z);if(d<1.5||d>4.2)continue;let ok=document.elementFromPoint(x,y)===e.canvas;for(let t=.1;ok&&t<=1;t+=.05)if(!n.walkable(p.x+(w.x-p.x)*t,p.z+(w.z-p.z)*t,.35))ok=false;if(ok&&!e.interactables.some(i=>{const q=i.pos(),s=e.project({x:q.x,y:n.heightAt(q.x,q.z)+.6,z:q.z});return Math.hypot(s.x-x,s.y-y)<70}))o.push([x,y,w.x,w.z])}return o}"""); assert len(pts) >= 3, pts
    for k, how in enumerate(['手指','手指','鼠标']):
        put(); run(.4); g.evaluate('game.eng.step(1/60,true)'); x, y, wx, wz = pts[k*(len(pts)-1)//2]; g.touchscreen.tap(x, y) if how == '手指' else g.mouse.click(x, y); going = g.evaluate('!!game.eng.player.path'); run(3.5); a = g.evaluate('M.at()'); d = ((a[0]-wx)**2+(a[1]-wz)**2)**.5
        if d > .5 or not going: bad.append((how, x, y, d, going))
    ok(not bad, '点哪儿走到哪儿（手指、鼠标）', bad)
    # 贴墙
    w = g.evaluate('M.wall()'); assert w, '没找到直墙'; g.evaluate('p=>M.put(p[0],p[1])', w); K.down('d'); K.down('s' if w[2] > 0 else 'w'); q = run(.8); K.up('d'); K.up('s'); K.up('w'); a = g.evaluate('M.at()'); ok(q[0] > 1.3 and abs(q[1]) < .75 and g.evaluate("([x,z])=>game.eng.nav.walkable(x,z,.2)", a), '斜着顶墙会贴着滑，不卡也不穿', (w, q)); run(.3)
    # 互动：键盘、按钮、点它
    npc = g.evaluate("""()=>{const e=game.eng,n=e.nav;for(const i of e.interactables){if(!i.on||!i.id||i.kind!=='npc'||i.id.startsWith('cat_'))continue;const r=game.world.pick(game.mapDef.on?.talk?.[i.id],false);if(!r?.scene)continue;const q=i.pos();for(let a=0;a<12;a++){const x=q.x+Math.cos(a/6*Math.PI)*1.1,z=q.z+Math.sin(a/6*Math.PI)*1.1;if(!n.walkable(x,z,.3))continue;for(let b=0;b<12;b++){const X=q.x+Math.cos(b/6*Math.PI)*3.4,Z=q.z+Math.sin(b/6*Math.PI)*3.4;if(n.walkable(X,Z,.4)&&n.walkable((X+q.x)/2,(Z+q.z)/2,.4))return [i.id,x,z,X,Z]}}}return null}"""); assert npc, '图上没有能说话的人'
    def talked(how):
        try: g.wait_for_function("document.querySelector('.dlg.open')&&document.querySelector('.dlg').innerText.trim().length>1", timeout=8000); r = True
        except Exception: r = False
        ok(r, how+f'（{npc[0]}）'); quit_story(g); g.wait_for_timeout(450); return r
    near = lambda: (g.evaluate('p=>M.put(p[1],p[2])', npc), run(.2)); near(); ok(g.locator('.hudact.in').count() == 1, '走近人，右下角冒出互动钮', g.evaluate('game.eng.near?.id')); K.press('e'); talked('按 E 说上话'); near(); K.press('Space'); talked('按空格说上话'); near(); g.locator('.hudact').click(); talked('点互动钮说上话')
    g.evaluate('p=>M.put(p[3],p[4])', npc); run(1); g.evaluate('game.eng.step(1/60,true)'); s = g.evaluate("id=>{const i=game.eng.interactables.find(i=>i.id===id),q=i.pos();return game.eng.project({x:q.x,y:game.eng.nav.heightAt(q.x,q.z)+.8,z:q.z})}", npc[0]); g.touchscreen.tap(s['x'], s['y']); g.evaluate("async()=>{for(let i=0;i<300&&!game.story.running;i++){game.eng.step(1/60,false);if(i%10===0)await new Promise(r=>setTimeout(r,0))}}"); talked('远远点人，走过去自己开口')
    # 切走
    away = "()=>{window.dispatchEvent(new Event('blur'));Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))}"; home = "()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('focus'))}"
    put(); K.down('d'); run(.3); g.evaluate(away); g.evaluate(home); run(.3); q = run(.5); K.up('d'); ok(abs(q[0])+abs(q[1]) < .02, '按着键切走再回来，不会自己接着走', q)
    put(); touch('touchStart', 200, 620); touch('touchMove', 230, 620); touch('touchMove', 260, 620); run(.3); g.evaluate(away); g.evaluate(home); run(.3); q = run(.5); touch('touchEnd'); ok(abs(q[0])+abs(q[1]) < .02, '推着摇杆切走再回来，不会自己接着走', q)
    put(); run(.3); g.mouse.move(pts[0][0], pts[0][1]); g.mouse.down(); run(.5); g.evaluate(away); g.mouse.up(); g.evaluate(home); q = g.evaluate("()=>{const p=game.eng.player,f=p.moveTo;let n=0;p.moveTo=function(...a){n++;return f.apply(this,a)};const x=p.x,z=p.z;for(let i=0;i<180;i++)game.eng.step(1/60,i%30===0);delete p.moveTo;return [n,p.x-x,p.z-z]}")
    ok(q[0] == 0, '按着鼠标走路时切走、在外面松手，回来人不会一直自己走', f'三秒里又自己下了 {q[0]} 次“走过去”，挪了 {q[1:]}'); g.mouse.click(206, 500); put()
    r = g.evaluate("()=>{const e=game.eng,D=[];const off=e.onUpdate(d=>D.push(d));e.running=true;e._last=performance.now()-9e4;e._loop(performance.now());e.pacer.reset();e._last=performance.now()-9e4;e._loop(performance.now()+40);e.stop();off();return D}"); ok(r and max(r) <= .0501, '离开一分半回来，第一帧最多只走 0.05 秒', r)
    put(); K.down('d'); run(.2); K.press('m'); g.wait_for_selector('.menu'); K.up('d'); K.press('Escape'); free(g); run(.3); q = run(.4); ok(abs(q[0]) < .02, '走着打开邮包，在里面松手，合上后不乱走', q)
    # 转屏
    bad = []
    for w, h in [(915,412),(412,915),(1280,720),(412,915)]:
        g.set_viewport_size({'width': w, 'height': h}); g.wait_for_function("([w,h])=>{game.eng.step(1/60,false);return game.eng.w===w&&game.eng.h===h}", arg=[w, h]); g.evaluate('game.eng.step(1/60,true)')
        v = g.evaluate("(()=>{const e=game.eng,c=e.canvas,r=c.getBoundingClientRect(),p=e.project({x:e.player.x,y:1,z:e.player.z});return [r.left,r.top,r.width,r.height,c.width/c.height,e.camera.aspect,p.x/e.w,p.y/e.h,scrollX,scrollY]})()")
        if v[:4] != [0, 0, w, h] or abs(v[4]-w/h) > .02 or abs(v[5]-w/h) > .001 or not (.2 < v[6] < .8 and .1 < v[7] < .95) or v[8] or v[9]: bad.append((w, h, v))
    ok(not bad, '横竖屏来回换：画布铺满、不拉扁、主角还在画面里', bad); close(g, 'move'); c.close()

# ---------- 4 加载 ----------
NET = ('ERR_FAILED','[net] 取不到','Failed to load resource','Failed to fetch')
def t_load(b):
    c = context(b, 320, 520); g = page(c); g.goto(DIST+'?q=low'); g.wait_for_selector('.tap'); ok(not g.locator('#boot').count() or g.evaluate("document.querySelector('#boot').style.opacity==='0'"), '打包版：标题出来，加载条收起'); g.locator('.titl').click(position={'x': 40, 'y': 300}); btn(g, '开始', '.tmenu').click()
    g.wait_for_function("game.S.map==='office'&&game.story.running&&!game.eng._loading"); g.wait_for_function("document.querySelector('.dlg.open')?.innerText.trim().length>2||document.querySelector('.card,.chap')"); ok(True, '打包版：点“开始”进办公室，开场戏演起来'); ok(g.evaluate("JSON.parse(localStorage['dengfengting.save.auto']).map") == 'office', '打包版：自动存档写下了'); g.screenshot(path=str(OUT/'dist_new.png')); g.close()
    # 第一次失败会重试
    c.close(); c = context(b, init=NOGL)
    hit = {}
    def flaky(times):
        def f(route):
            u = route.request.url.split('?')[0]; hit[u] = hit.get(u, 0)+1; route.abort() if hit[u] <= times else route.continue_()
        return f
    boot2 = lambda g, m: (g.goto(DIST+f'?shot=1&q=low&fast=1&ch=2&flags=c2_done,c1_done,c2_morning,c1_ayun,c1_nanmen,c1_shop,c1_arrive&map={m}'), g.wait_for_function('window.__ready'), g.wait_for_function("m=>game.S.map===m&&!game.eng._loading&&game.mode==='explore'", arg=m))
    g = page(c, NET); boot2(g, 'shop'); fn = flaky(1); g.route('**/g/maps/pier.js*', fn); g.evaluate("()=>{game.story.abort?.();game.gotoMap('pier')}"); g.wait_for_function("game.S.map==='pier'&&!game.eng._loading||document.querySelector('.netfail')"); n = sum(hit.values()); ok(n >= 2 and not g.locator('.netfail').count(), f'地图第一次没下来，自己重试成功，不打扰玩家（请求 {n} 次）', hit); g.evaluate("document.querySelector('.netfail button')?.click()"); g.wait_for_function("game.S.map==='pier'&&!game.eng._loading&&!document.querySelector('.netfail')")
    # 地图依赖的零件第一次失败
    deps = [d for d in re.findall(r'"\.\./(l/\w+\.js)"', (ROOT/'dist/g/maps/shuanglang.js').read_text()) if d not in re.findall(r'"\.\./(l/\w+\.js)"', (ROOT/'dist/g/maps/shop.js').read_text()+(ROOT/'dist/g/maps/pier.js').read_text())]; assert deps; hit.clear(); g.route('**/g/'+deps[0]+'*', flaky(1)); g.evaluate("()=>{game.gotoMap('shuanglang')}")
    g.wait_for_function("game.S.map==='shuanglang'&&!game.eng._loading||document.querySelector('.netfail')"); ok(not g.locator('.netfail').count(), '地图要用的零件第一次没下来，也能自己接上', hit); g.evaluate("document.querySelector('.netfail button')?.click()"); g.wait_for_function("game.S.map==='shuanglang'&&!game.eng._loading")
    # 一直失败：提示；再试
    hit.clear(); g.route('**/g/maps/oldtown.js*', flaky(99)); S0 = g.evaluate("localStorage['dengfengting.save.auto']"); g.evaluate("()=>{game.gotoMap('oldtown')}"); g.wait_for_selector('.netfail'); n = sum(hit.values()); t = g.locator('.netfail').inner_text(); ok(n >= 3 and '再试一次' in t and '进度还在' in t, f'一直下不来（试了 {n} 次）：弹纸条说明，有“再试一次”', t); ok(g.evaluate("localStorage['dengfengting.save.auto']") == S0, '这时候存档没被动过')
    g.screenshot(path=str(OUT/'netfail.png')); g.unroute('**/g/maps/oldtown.js*'); btn(g, '再试一次', '.netfail').click(); g.wait_for_function("game.S.map==='oldtown'&&!game.eng._loading&&!document.querySelector('.netfail')"); ok(True, '网好了点“再试一次”，接着进图'); g.close()
    # 主文件
    c2 = context(b); g = page(c2, NET); hit.clear(); g.route('**/g/main.js*', flaky(1)); g.goto(DIST+'?q=low')
    t = time.time()
    while sum(hit.values()) < 2 and time.time()-t < 8: g.wait_for_timeout(200)
    r = sum(hit.values()) >= 2
    if r: g.wait_for_selector('.tap')
    ok(r, '最大的主文件（g/main.js）第一次没下来，会自己重试，标题照样出来', '停在：'+g.locator('body').inner_text().replace('\n', ' ')[:60]); g.close()
    g = page(c2, NET); hit.clear(); g.route('**/g/main.js*', flaky(99)); g.goto(DIST+'?q=low'); t = time.time(); T1 = ''
    while time.time()-t < 20 and not re.search('刷新', T1): g.wait_for_timeout(300); T1 = g.locator('#boot').inner_text()
    g.screenshot(path=str(OUT/'main_fail.png')); ok(re.search('刷新', T1), f'主文件一直下不来（试了 {sum(hit.values())} 次）：告诉玩家刷新，不会永远停在加载条', T1.replace('\n', ' ')[:60]); g.close()
    c2.close(); c.close()

SHIFT = "(()=>{const D=Date,o=+(localStorage.__shift||0);if(!o)return;const F=class extends D{constructor(...a){a.length?super(...a):super(D.now()+o)}static now(){return D.now()+o}};window.Date=F})();"
def t_future(b):
    c = context(b, init=SHIFT); g = page(c); boot(g, 'shop', STUB); g.evaluate("()=>{window.__r=0;game.minigame('futureletter').then(r=>__r=r)}"); g.wait_for_selector('.fulet'); btn(g, '封 上', '.fut').click(); ok(toast(g, '还是白的') and g.locator('.fulet').count(), '信纸空着封不上，会提醒')
    g.locator('.fulet textarea').fill('今天在码头坐了一下午。\n风停了。'); g.locator('.fulet input').fill('小周'); btn(g, '封 上', '.fut').click(); g.wait_for_selector('.fut .ev'); g.mouse.move(200, 450); g.mouse.down(); g.wait_for_function("document.querySelector('.fut .hint').textContent.includes('盖火漆')"); g.mouse.up(); g.wait_for_timeout(300); g.mouse.click(200, 450); g.wait_for_function("document.querySelector('.fut .hint').textContent.includes('邮戳')"); g.wait_for_timeout(300); g.mouse.click(200, 450); btn(g, '好', '.fut .hint').click(); g.wait_for_function('__r'); install(g)
    f = g.evaluate("[game.S.future,JSON.parse(localStorage['dengfengting.future']),ST.peek('auto').future]"); days = (f[0]['openAt']-f[0]['date'])/864e5; ok(f[0] == f[1] == f[2] and '码头' in f[0]['text'] and f[0]['name'] == '小周' and 364.9 < days < 366.1, '按住滴蜡、盖漆、盖戳：信进了存档，也单独存了一份，一年后拆', f); code = g.evaluate('ST.exportCode()'); close(g, 'future')
    def at(d, cc=c): g = page(cc); g.goto(BASE+'/site/css/base.css'); g.evaluate("d=>{localStorage.__shift=d*864e5}", d); title(g, q=STUB); return g
    g = at(1); t = g.locator('.titl .post').inner_text(); ok('还要走' in t and re.search(r'36[34567] 天', t), '第二天看标题：信在路上，还要走多少天', t); g.locator('.titl .post').click(); ok(toast(g, '才能拆') and not g.locator('.card.ltr').count(), '没到日子点它，只说哪天能拆'); g.close()
    g = at(367); t = g.locator('.titl .post.due').inner_text(); ok('有你一封信' in t, '日期拨到一年后：标题出现“有你一封信”', t); g.locator('.titl .post').click(); g.wait_for_selector('.card.ltr .env'); g.locator('.card.ltr').click(position={'x': 30, 'y': 30}); g.wait_for_timeout(350); g.locator('.card.ltr').click(position={'x': 30, 'y': 30}) if not g.locator('.lp').count() else None; g.wait_for_selector('.ltr .lp.done'); t = g.locator('.ltr .lp').inner_text().replace('\n', ''); ok('今天在码头坐了一下午' in t and '小周' in t, '拆开是自己写的那几句', t[:80]); btn(g, '收 好', '.ltr').click(); g.wait_for_function("JSON.parse(localStorage['dengfengting.future']).opened===true"); ok(g.locator('.tmenu').count() == 1, '收好信回到标题'); g.close()
    c.close(); c = context(b, init=SHIFT); g = at(367, c); btn(g, '读取', '.tmenu').click(); g.wait_for_selector('.code textarea'); g.locator('.code textarea').fill(code); btn(g, '读这份码').click(); free(g, 'shop'); g.close(); g = at(367, c); ok(g.locator('.titl .post.due').count() == 1, '换台设备贴存档码，一年后的信也在'); g.close(); c.close()

SECS = dict(save=t_save, old=t_old, store=t_store, menu=t_menu, keys=t_keys, move=t_move, load=t_load, future=t_future)
def main():
    want = sys.argv[1].split(',') if len(sys.argv) > 1 else list(SECS); t0 = time.time()
    if 'load' in want:                                            # dist 比源码旧才重建，免得抢了别人正在用的
        new = max(p.stat().st_mtime for p in (ROOT/'site').rglob('*') if p.is_file()); d = ROOT/'dist/g/main.js'
        if not d.exists() or d.stat().st_mtime < new: subprocess.run(['bash', str(ROOT/'tools/dist.sh')], check=True, stdout=subprocess.DEVNULL)
    srv = subprocess.Popen(['python3','-m','http.server',str(PORT),'-d',str(ROOT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        import urllib.request
        time.sleep(.4); assert srv.poll() is None, f'端口 {PORT} 被占着'
        for _ in range(50):
            try: urllib.request.urlopen(SITE, timeout=1); break
            except Exception: time.sleep(.1)
        with sync_playwright() as p:
            b = p.chromium.launch(args=ARGS)
            for n in want:
                CUR[0] = n; t = time.time(); e0 = len(ERR); print(f'—— {n}', flush=True)
                try: SECS[n](b)
                except Exception as e: ok(False, f'{n} 段中途断了', ' | '.join((str(e).split('\n')[:4]+str(e).split('\n')[-3:]))+' @'+str([f.lineno for f in traceback.extract_tb(e.__traceback__) if f.filename == __file__]))
                for c in b.contexts: c.close()
                ok(len(ERR) == e0, f'{n} 段没有报错、没有 4xx', ERR[e0:e0+5]); print(f'   {time.time()-t:.0f} 秒', flush=True)
            b.close()
    finally: srv.terminate(); srv.wait()
    print(f'通过 {N[0]} 失败 {N[1]}　用时 {time.time()-t0:.0f} 秒')
    if FAILS: print('失败：\n  '+'\n  '.join(FAILS)); known = [f for f in FAILS if f.startswith('已知问题')]; print(f'其中已知问题 {len(known)} 条')
    sys.exit(1 if N[1] else 0)
if __name__ == '__main__': main()
