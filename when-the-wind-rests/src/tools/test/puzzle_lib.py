"""puzzle.py 用的手和眼：虚拟时间（tools/final/vtime.js）+ 真键盘/真点按。时间只在 run() 里往前走，机器快慢不影响结果。"""
import json, os, pathlib, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]; sys.path.insert(0, str(ROOT / 'tools/qa')); import cov
PORT = int(os.environ.get('PORT', 8202)); BASE = f'http://localhost:{PORT}/index.html'; OUT = pathlib.Path('/tmp/puzzle'); OUT.mkdir(exist_ok=True); SITE = OUT / f'site_{os.getpid()}'
QUIET = ('GPU stall', 'AudioContext', 'parallel_shader', 'favicon')
OK, NG, KNOWN = [], [], []
def ok(c, t, extra=''):
    (OK if c else NG).append(t); print(('✓ ' if c else '✗ ') + t + ('' if c else f'　← {extra}')[:500], flush=True); return bool(c)
def known(c, t, extra=''):
    """真 bug：照实写期望。还没修时算「已知问题」不拦发版，修好了会提醒把它改回 ok()"""
    if c: OK.append(t); print('✓ ' + t + '（已知问题已修好，可以改回普通检查）', flush=True)
    else: KNOWN.append(t); print('△ 已知问题：' + t + f'　← {extra}'[:400], flush=True)
# 界面上真的出现过的字都记下来；随机数固定；没有声卡（音乐游戏就按虚拟时间走，不跟真实音频时钟打架）
INIT = r"""(()=>{ let s=20261224; Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
 const D0=1798000000000; Date.now=()=>D0+Math.round(performance.now());
 delete window.AudioContext; delete window.webkitAudioContext
 const W=window.__W={txt:[],bt:[]}; const add=n=>{const t=n.textContent;if(t&&t.length<200)W.txt.push(t)}
 new MutationObserver(L=>{for(const m of L)for(const n of m.addedNodes)add(n)}).observe(document,{childList:true,subtree:true})
 W.free=()=>{const g=window.game;return !!(window.__ready&&g?.world?.free()&&g.mode==='explore'&&!g.eng._loading&&!g.ui.isBlack())}
 W.saw=t=>W.txt.join('').includes(t)
 // 不看画面：着色器不编译、不出图（占了一半时间），走路、碰撞、触发、界面照旧。要截图就 PIC=1
 W.hook=()=>{if(!W.pic){let e=game.eng;const nod=e=>{const r=e?.renderer;if(r?.compile){r.render=()=>{};r.compile=()=>new Set();r.compileAsync=()=>Promise.resolve()}return e};nod(e);Object.defineProperty(game,'eng',{configurable:true,get:()=>e,set:v=>{e=nod(v)}})}
  game.battle=async(t,o)=>{W.bt.push(t+(o?.ambush&&o.ambush!=='none'?':'+o.ambush:''));if(/^boss_/.test(t)){W.boss=t;return new Promise(()=>{})}return {win:true,exp:0,drops:{}}}}
 // 小游戏前后剧情照样快进，小游戏本身按真速度、不许自动玩
 W.mini=()=>{const m=game.minigame,e=game.eng,sp=e.step.bind(e);W.res=[];let k=0;e.step=(dt,r)=>{const n=W.now;if(n==='ride1')sp(.05,r);else if(!n||n==='akun'||++k%6===0)sp(dt,r)}   // 全屏盖住的小游戏，底下的街不用每帧都算；骑车一步走 0.05 秒
  ;game.minigame=async(id,o)=>{game.opts.fast=game.opts.autoplay=false;W.now=id;try{const r=await m(id,o);W.res.push([id,r]);return r}finally{W.now=null;if(!W.keep)game.opts.fast=game.opts.autoplay=true}}
  Object.defineProperty(game.audio,'ctx',{configurable:true,get(){if(/mini\/akun\.js/.test(new Error().stack))W.t0=__V.now;return null},set(){}})}
 Object.defineProperty(Event.prototype,'timeStamp',{get(){return performance.now()}})
 W.it=id=>{const i=game.eng.interactables.find(i=>i.on&&i.id===id);if(!i)return null;const q=i.pos();return [q.x,q.z,i.r]}
})()"""
# 静音楼：像玩家一样看着地上的红扇面走。前头两米会被看见就站住等，已经在扇面边上就快走开
SNEAK = r"""()=>{const st=H.st,e=game.eng,p=e.player,W=window.__W
 const bad=(x,z,m)=>st.guards.some(q=>{if(!q.on||q.asleep)return false;const dx=x-q.n.x,dz=z-q.n.z,d=Math.hypot(dx,dz);if(d>q.len+m)return false;const da=Math.abs(((Math.atan2(dx,dz)-q.n.angle+Math.PI)%6.2832+6.2832)%6.2832-Math.PI);return (da<q.half+.3||d<1.1)&&st.sees(q.n,{x,z},q.len+m+1)})
 W.g=id=>st.guards.find(q=>q.id===id)
 W.sneak=async(X,Z,max)=>{const t0=__V.now,c0=st.caught;while(__V.now-t0<max*1000){if(st.caught!==c0)return 'caught';if(!W.free()){await __V.run(null,.1);continue}
   if(Math.hypot(p.x-X,p.z-Z)<.6){p.stop();return 'ok'}
   const P=e.nav.path(p,{x:X,z:Z})||[{x:X,z:Z}];let c={x:p.x,z:p.z},L=[],left=2.2;for(const q of P){const d=Math.hypot(q.x-c.x,q.z-c.z),n=Math.ceil(d/.3)||1;for(let i=1;i<=n&&left>0;i++){L.push([c.x+(q.x-c.x)*i/n,c.z+(q.z-c.z)*i/n]);left-=d/n}c=q}
   if(bad(p.x,p.z,.6)||!L.some(q=>bad(q[0],q[1],1))){if(!p.path)void p.moveTo(X,Z)}else p.stop();await __V.run(null,.1)}p.stop();return 'timeout'}}"""
class Server:
    """先把 site/ 抄一份再开服务：跑到一半有人改源码，也不会前后两样"""
    def __enter__(s): shutil.rmtree(SITE, ignore_errors=True); shutil.copytree(ROOT / 'site', SITE); s.p = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '-d', str(SITE)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(.7); return s
    def __exit__(s, *a): s.p.terminate(); s.p.wait(); shutil.rmtree(SITE, ignore_errors=True)
class Game:
    """一页游戏。每段测试开一页，用完就关。patch={文件: [(原文, 改坏)]} 只在内存里改源码，用来证明测试会红"""
    def __init__(s, browser, name, q='', size=(640, 360), patch=None):
        s.name, s.err = name, []; s.ctx = browser.new_context(viewport={'width': size[0], 'height': size[1]}, service_workers='block'); s.ctx.add_init_script(path=str(ROOT / 'tools/final/vtime.js')); s.ctx.add_init_script(INIT + (';__W.pic=1' if os.environ.get('PIC') else ''))
        s.pg = s.ctx.new_page(); s.pg.set_default_timeout(90000); pg = s.pg
        pg.on('console', lambda m: s.err.append(f'{m.type} {m.text[:300]}') if m.type in ('error', 'warning') and not any(k in m.text for k in QUIET) else None)
        pg.on('pageerror', lambda e: s.err.append('PAGEERR ' + str(e)[:400])); pg.on('response', lambda r: s.err.append(f'{r.status} {r.url}') if r.status >= 400 and 'favicon' not in r.url else None)
        for f, L in (patch or {}).items():
            t = (SITE / f).read_text('utf-8')
            for a, b in L: assert t.count(a) == 1, (f, a, t.count(a)); t = t.replace(a, b)
            pg.route('**/' + f, lambda r, _q, t=t: r.fulfill(body=t, content_type='text/javascript; charset=utf-8'))
        cov.on(pg); s.flags = 'shot=1&q=low&fast=1&autoplay=1&pick=0'; s.open(q)
    def open(s, q=''): s.pg.goto(f'{BASE}?{s.flags}{q}'); s.pg.wait_for_function('window.game?.battle&&window.__W', polling=50); s.js('__W.hook()'); s.boot = s.run('window.__ready', 120)
    def close(s):
        ok(not s.err, f'{s.name}：控制台没有报错', s.err[:4]); cov.off(s.pg, 'puzzle_' + s.name); s.ctx.close()
    def js(s, c, a=None): return s.pg.evaluate(c, a) if a is not None else s.pg.evaluate(c)
    def run(s, cond=None, sec=1.0): return s.js('([c,n])=>__V.run(c,n)', [cond, sec])
    def f(s, k): return s.js('k=>game.S.flags[k]', k)
    def pos(s): return s.js('[game.eng.player.x,game.eng.player.z]')
    def saw(s, t): return s.js('t=>__W.saw(t)', t)
    def clear(s): s.js('__W.txt.length=0')
    def settle(s, sec=120): r = s.run('__W.free()||__W.boss', sec); return r
    def fast(s, on): s.js('v=>{game.opts.fast=game.opts.autoplay=v}', on)
    def hold(s, keys, cond, sec=25, shift=True):
        """真按住方向键，直到 cond；中间有戏就等它演完"""
        K = keys.split('+') + (['Shift'] if shift else []); stop = s.js('__V.now') + sec * 1000
        while True:
            for k in K: s.pg.keyboard.down(k)
            r = s.run(f'({cond})||!game.world.free()||__W.boss', max(.1, (stop - s.js('__V.now')) / 1000))
            for k in K: s.pg.keyboard.up(k)
            if s.js(f'!!({cond})'): return True
            s.settle()
            if s.js(f'!!({cond})'): return True
            if s.js('!!__W.boss') or s.js('__V.now') >= stop: return False
    def go(s, x, z, r=.9, sec=40, run=True, until='0'):
        """寻路走过去（等于点了那块地）。中途有戏先看完，没到就再点一次"""
        for _ in range(8):
            s.settle(); s.js('([x,z,r])=>{void game.eng.player.moveTo(x,z,{run:r})}', [x, z, run])
            s.run(f'!game.eng.player.path||!game.world.free()||({until})', sec)
            if s.js(f'!!({until})'): return True
            if s.js('!!__W.boss'): return False
            s.settle(); p = s.pos()
            if (p[0] - x) ** 2 + (p[1] - z) ** 2 < r * r: return True
        return False
    def kgo(s, *pts, tol=.5):
        """只用方向键走：先左右后上下（拐弯多给几个点）"""
        s.settle()
        for x, z in pts:
            for ax, v, k in (('x', x, ('ArrowRight', 'ArrowLeft')), ('z', z, ('ArrowDown', 'ArrowUp'))):
                for _ in range(3):
                    d = v - s.pos()[ax == 'z']
                    if abs(d) < tol: break
                    s.hold(k[d < 0], f"game.eng.player.{ax}{'>' if d > 0 else '<'}{v - (.15 if d > 0 else -.15)}", 8, shift=abs(d) > 2)
        p = s.pos(); return abs(p[0] - x) < tol + .4 and abs(p[1] - z) < tol + .4
    def click(s, x, z):
        """真的用鼠标点那块地（点不到就返回 False）"""
        r = s.js("([x,z])=>{const e=game.eng,q=e.project({x,y:e.nav.heightAt(x,z),z});return [q.x,q.y,document.elementFromPoint(q.x,q.y)?.id==='gl']}", [x, z])
        if not r[2]: return False
        s.pg.mouse.click(r[0], r[1]); s.run('0', .2); s.run('!game.eng.player.path', 15); s.run('0', .2); return True
    def btn(s, sel, text=None):
        """真点一个按钮：等入场动画停稳、没被挡住再点"""
        J = "([s,t])=>{const b=[...document.querySelectorAll(s)].find(b=>b.offsetParent&&!b.disabled&&(!t||b.textContent.replace(/\\s/g,'').includes(t)));if(!b)return null;b.scrollIntoView({block:'nearest'});const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,q=document.elementFromPoint(x,y);return [x,y,!!q&&(b.contains(q)||q.contains(b))]}"
        last = None
        for _ in range(40):
            q = s.js(J, [sel, text])
            if q and q[2] and last and abs(q[0] - last[0]) + abs(q[1] - last[1]) < .5: s.pg.mouse.click(q[0], q[1]); s.run('0', .1); return True
            last = q; s.run('0', .1); time.sleep(.05)
        return False
    def tapon(s, sec=60):
        """戏没演完、有对话框停着，就按空格往下翻"""
        for _ in range(int(sec / 4)):
            if s.run('__W.free()', 4): return True
            if s.js("!!document.querySelector('.dlg.open')"): s.pg.keyboard.press('Space')
        return False
    def use(s, id, at=None, key='e', settle=True):
        """走到东西跟前，等提示牌亮了再按键"""
        q = at or s.js('id=>__W.it(id)', id)
        if not q: return False
        if at or s.js('game.eng.near?.id') != id: s.go(q[0], q[1], r=1.0 if at else max(1, q[2]))
        s.run(f"game.eng.near?.id==={json.dumps(id)}", 3)
        if s.js('game.eng.near?.id') != id: return False
        s.run('0', .5); s.pg.keyboard.press(key); s.run('0', .1); settle and s.settle(); return True
    def reload(s):
        """关掉再打开，从标题点「继续」"""
        before = s.js('JSON.parse(localStorage.getItem("dengfengting.save.auto")||"null")'); s.open()
        s.run('document.querySelector(".tap,.tmenu")', 60)
        if not s.js('!!document.querySelector(".tmenu")'): w = s.pg.viewport_size; s.pg.mouse.click(w['width'] / 2, w['height'] * .6)
        s.run("[...document.querySelectorAll('.tmenu button')].some(b=>/继续/.test(b.textContent)&&b.offsetParent)", 20); s.run('0', 1)
        b = s.js("(()=>{const b=[...document.querySelectorAll('.tmenu button')].find(b=>/继续/.test(b.textContent));if(!b)return null;const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
        if not b: return False
        s.pg.mouse.click(*b); s.run("game.mode!=='title'&&game.mapDef", 60); s.settle(); return before
    def walks(s, what):
        """还走得动：四个方向键总有一个能让人挪窝"""
        s.settle(); a = s.pos(); 
        for k in ('ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowUp'):
            s.pg.keyboard.down(k); s.run('0', .5); s.pg.keyboard.up(k); b = s.pos()
            if abs(a[0] - b[0]) + abs(a[1] - b[1]) > .4: return ok(True, f'{what}：之后主角还能走')
        return ok(False, f'{what}：之后主角还能走', s.js('({mode:game.mode,layer:document.documentElement.dataset.layer,story:game.story.running,en:game.eng.player.enabled})'))
    def shot(s, n): s.js('game.eng.render()'); s.pg.screenshot(path=str(OUT / f'{n}.png'))
ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio']
