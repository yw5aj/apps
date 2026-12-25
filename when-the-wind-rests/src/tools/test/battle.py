"""战斗测试：python3 tools/test/battle.py [core|ui]   （不带参数 = 都跑）
一、纯逻辑交给 battle_core.mjs；二、真界面：开真游戏，用鼠标点真按钮、按真圈，看 S 里的结果。
时间全走 tools/final/vtime.js 的虚拟时钟，机器快慢不影响结果。△ 已知问题 = 游戏真 bug，断言写的是该有的样子，没修前不拦发版。
BREAK=名字 会在内存里把源码改坏一处（见 BREAKS），用来证明测试会红。"""
import json, os, pathlib, re, subprocess, sys, time
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]; sys.path.insert(0, str(ROOT / 'tools/qa')); import cov
PORT = int(os.environ.get('PORT', 8201)); OUT = pathlib.Path('/tmp/battle'); OUT.mkdir(exist_ok=True); T0 = time.time()
QUIET = ('GPU stall', 'AudioContext', 'parallel_shader', 'favicon'); N = {'ok': 0, 'ng': 0, 'known': 0}
def ok(c, t, x=''): N['ok' if c else 'ng'] += 1; print(('✓ ' if c else '✗ ') + t + ('' if c else f'　→ {x}')[:500], flush=True); return bool(c)
def known(c, t, x=''):
    if c: N['ok'] += 1; print('✓ ' + t + '（已知问题已修好，可以改回普通检查）', flush=True)
    else: N['known'] += 1; print('△ 已知问题：' + t + f'　→ {x}'[:300], flush=True)
BREAKS = {  # 名字: (文件, 原文, 改坏)
    'exp': ('js/battle/index.js', 'S.money = (S.money || 0) + r.money }', '}'),                     # 赢了不给钱
    'easy': ('js/battle/index.js', "if (pick === 'easy') diff = 'easy';", ''),                       # 「调轻松点」没调
    'leak': ('js/battle/ui.js', 'this.off(); this.popKey(); this.E.remove()', 'this.off(); this.popKey()'),  # 打完界面不拆
}
INIT = r"""(()=>{ const mul=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
 Math.random=mul(20261224); delete window.AudioContext; delete window.webkitAudioContext
 const T=window.__T={ev:[],mul,seen:new Set(),coach:[]}
 T.vis=e=>!!e&&e.offsetParent!==null&&getComputedStyle(e).visibility!=='hidden'
 // 元素中心点下去点得到它吗
 T.at=(s,t,n=0)=>{const l=[...document.querySelectorAll(s)].filter(e=>T.vis(e)&&(!t||e.textContent.includes(t)));const e=l[n];if(!e)return null;e.scrollIntoView({block:'nearest'});const b=e.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2,q=document.elementFromPoint(x,y);return [x,y,!!q&&(e===q||e.contains(q)),q&&(q.className+'')]}
 // 现在该玩家干什么：end 结算 / ring 圈到了 / cmd 选指令 / gone 打完了
 T.now=()=>{const c=document.querySelector('.bt-coach.show span');if(c&&T.coach[T.coach.length-1]!==c.textContent)T.coach.push(c.textContent)
  if(document.querySelector('.bt-end'))return 'end';if(T.fin)return 'gone'
  const r=[...document.querySelectorAll('.q-rg:not(.g0):not(.g1):not(.g2) .q-mv')].pop();if(r){const m=/scale\(([\d.]+)\)/.exec(r.style.transform);if(!T.miss&&m&&+m[1]<1.1&&+m[1]>.7)return 'ring';return ''}
  if(document.querySelector('.bt-meet.show'))return 'meet'
  if(document.querySelector('.bt.mine .bt-cmd .bt-b.rest'))return 'cmd';return ''}
 // 这一场打不赢：心力剩 1、本主不保、对面力气很大（单下仍受封顶管）
 T.doom=b=>{b.lastStand=false;b.party.forEach(p=>{p.hp=1});b.enemies.forEach(e=>{e.atk*=20})}
 // 发起一场：随机数归位，敌我的骰子换成固定的
 T.hook=()=>{game.onBattleEvent=e=>{if(e.t==='start'){T.b=e.b;e.b.rng=mul(T.seed||7);T.weak&&T.doom(e.b);T.starts=(T.starts||0)+1;T.weakFoe&&e.b.enemies.forEach(x=>{x.hp=Math.max(1,Math.round(x.hp*T.weakFoe))})}T.ev.push(e.t)}}
 T.go=(f,seed=7)=>{T.seed=seed;Math.random=mul(seed);T.fin=0;T.res=null;T.ev.length=0;T.coach.length=0;T.starts=0;f().then(r=>{T.res=r;T.fin=1},e=>{T.res={err:e.stack||''+e};T.fin=1})}
 T.snap=()=>{const {settings,...r}=game.S;return JSON.parse(JSON.stringify(r))}
 T.left=()=>{const e=game.eng;return {dom:[...document.querySelectorAll('.bt,.bt-end,.bt-cut,.q-rg,[class*="bt-"]')].map(x=>x.className),layer:document.documentElement.dataset.layer||'',ups:e._ups.size,cam:Object.hasOwn(e.cam,'_apply'),scene:(()=>{let n=0;e.scene.traverse(()=>n++);return n})(),mode:game.mode,map:e.mapRoot?.visible!==false,ui:document.querySelectorAll('#ui *').length}}
})()"""
CSS = '*,*::before,*::after{animation-duration:.01s!important;animation-delay:0s!important;transition:none!important}'

class Game:
    def __init__(s, br, q):
        s.err = []; s.ctx = br.new_context(viewport={'width': 412, 'height': 860}, service_workers='block'); s.ctx.add_init_script(path=str(ROOT / 'tools/final/vtime.js')); s.ctx.add_init_script(INIT)
        s.pg = pg = s.ctx.new_page(); pg.set_default_timeout(60000)
        pg.on('console', lambda m: s.err.append(f'{m.type} {m.text[:300]}') if m.type in ('error', 'warning') and not any(k in m.text for k in QUIET) else None)
        pg.on('pageerror', lambda e: s.err.append('PAGEERR ' + str(e)[:400])); pg.on('response', lambda r: s.err.append(f'{r.status} {r.url}') if r.status >= 400 and 'favicon' not in r.url else None)
        # 内存里把每场的随机种子钉死（游戏自己不传 seed，就用当时的 Math.random）；BREAK 时再改坏一处
        L = [('js/battle/index.js', 'seed: o.seed,', 'seed: o.seed ?? window.__T.seed,')] + ([BREAKS[os.environ['BREAK']]] if os.environ.get('BREAK') else []); src = {}
        for f, x, z in L: t = src.get(f) or (ROOT / 'site' / f).read_text('utf-8'); assert t.count(x) == 1, (f, x, t.count(x)); src[f] = t.replace(x, z)
        for f, t in src.items(): pg.route('**/' + f, lambda r, _q, t=t: r.fulfill(body=t, content_type='text/javascript; charset=utf-8'))
        cov.on(pg); pg.goto(f'http://localhost:{PORT}/index.html?shot=1&q=low&fast=1{q}'); pg.wait_for_function('window.game&&window.__T&&document.head', polling=100); pg.add_style_tag(content=CSS)
        assert s.run('window.__ready&&game.world.free()&&!game.ui.isBlack()', 90), '游戏没起来'; s.js('__T.hook()')
    def js(s, c, a=None): return s.pg.evaluate(c, a) if a is not None else s.pg.evaluate(c)
    def run(s, cond=None, sec=1.0): return s.js('([c,n])=>__V.run(c,n)', [cond, sec])
    def click(s, sel, text=None, nth=0):
        """真鼠标点按钮中心；被别的东西挡住就算失败"""
        for _ in range(8):
            r = s.js('([a,b,c])=>__T.at(a,b,c)', [sel, text, nth])
            if r and r[2]: s.pg.mouse.click(r[0], r[1]); return True
            s.run(None, .1)
        ok(False, f'按钮点得到：{sel} {text or ""}', r); s.shot('nobtn'); raise RuntimeError('点不到按钮')
    def shot(s, n): s.js('()=>game.eng.render&&game.eng.render()'); s.pg.screenshot(path=str(OUT / f'{n}.png'))
    def text(s, sel): return s.js('s=>[...document.querySelectorAll(s)].map(e=>e.textContent)', sel)
    def begin(s, troop, seed=7, **o): s.js('([t,o,n])=>__T.go(()=>game.battle(t,o),n)', [troop, o, seed])
    def party(s, lv, ids=('zhouyi', 'xiaoman', 'ayun'), inv=None, jm=None, ch=1, flags=None):
        s.js("""([lv,ids,inv,jm,ch,fl])=>{const S=game.S;S.party=ids.map(id=>({id,lv,exp:0,hp:null,skills:[]}));S.inv=inv||{};S.ch=ch;S.money=100;S.flags.tea=[];Object.assign(S.flags,fl||{});for(const k of ['zhouyi','xiaoman','ayun'])S.jiama.equipped[k]=[...((jm||{})[k]||[]),null,null,null].slice(0,3)}""", [lv, list(ids), inv, jm, ch, flags])
    def until(s, *want, sec=60):
        """推进到该玩家动手；圈到了就真点一下"""
        for _ in range(400):
            if not s.run('__T.now()', sec): s.shot('stuck'); raise RuntimeError('战斗卡住：' + json.dumps(s.js('({ev:__T.ev.slice(-8),lvl:document.querySelector(".bt")?.className})'), ensure_ascii=False))
            w = s.js('__T.now()')
            if w == 'ring': s.pg.mouse.click(206, 300); s.rings = getattr(s, 'rings', 0) + 1; s.run(None, .05); continue
            if w == 'meet': s.pg.mouse.click(206, 300); s.run(None, .05); continue
            if w in want or w in ('end', 'gone'): return w
        raise RuntimeError('战斗没完没了')
    def order(s, a):
        """把一个指令换成真点按钮"""
        k = a['kind']; used = f"{k}:{a.get('id') or ''}"
        if k == 'rest': s.click('.bt-b.rest'); return used
        if k == 'skill' and a['id'] == s.js('__T.b.actor.skills[0]'): s.click('.bt-b.atk')
        else:
            s.click('.bt-b.' + k); s.run("document.querySelector('.bt-panel.show .bt-row')", 2)
            nm = s.js("async a=>{const m=await import('/js/battle/core.js');return a.kind==='burn'?'焚·'+m.JIAMA[a.id].name:({skill:m.SKILLS,combo:m.COMBOS,item:m.ITEMS})[a.kind][a.id].name}", a); s.click('.bt-panel .bt-row:not(.off)', nm)
        if s.js("!!document.querySelector('.bt.aiming')"): s.click(f'.bt-tg[data-uid="{a["target"]}"]' if a.get('target') else '.bt-tg')
        return used
    def fight(s, pick=None, limit=250):
        """一直打到结算或结束；pick(第几手)→指令，默认照 ai.js 的合理玩家"""
        n, used = 0, []
        while n < limit:
            w = s.until('cmd')
            if w in ('end', 'gone'): return w, n, used
            a = (pick and pick(n)) or s.js("async()=>{const m=await import('/js/battle/ai.js');return m.rank(__T.b,__T.b.actor,0)[0][1]}"); used.append(s.order(a)); n += 1; s.run(None, .04)
        raise RuntimeError('打了 %d 手还没完' % n)
    def finish(s, label='走吧'):
        s.click('.bt-end button', label); s.run('__T.fin', 20); return s.js('__T.res')
    def clean(s, tag, base):
        s.run(None, 1.5); a = s.js('__T.left()'); bad = []
        if a['dom']: bad.append(('残留元素', a['dom'][:6]))
        for k in ('layer', 'cam', 'mode', 'map', 'ups', 'scene'):
            if a[k] != base[k]: bad.append((k, base[k], a[k]))
        ok(not bad, f'{tag}：打完画面收干净（没有残留的战斗元素、按键层、每帧回调、场景物件，镜头还回来）', bad)

def won(g, tag, before, w):
    """结算页上写的，和 S 里真的多出来的，一条条对"""
    if not ok(w == 'end' and g.js("!!document.querySelector('.bt-end.win')"), f'{tag}：真点按钮打赢了', [w, g.text('.bt-end')]): return None
    g.run(None, .3); g.shot(f'win_{tag}'); shown = {'exp': [int(x) for x in re.findall(r'心得 \+(\d+)', ' '.join(g.text('.bt-end .q-m')))], 'drops': g.text('.bt-end .q-lt span:not(.q-mo)'), 'money': sum(int(x) for x in re.findall(r'\+(\d+)', ''.join(g.text('.bt-end .q-mo'))))}
    r = g.finish(); a = g.js('__T.snap()')
    tot = g.js("""async([a,b])=>{const {expNeed}=await import('/js/data/levels.js');const t=m=>{let s=m.exp;for(let l=1;l<m.lv;l++)s+=expNeed(l);return s};return b.party.map((m,i)=>t(m)-t(a.party[i]))}""", [before, a])
    ok(tot == shown['exp'] and all(x > 0 for x in tot), f'{tag}：心得进了 S，和结算页写的一样 {tot}', [tot, shown])
    inv = {k: a['inv'].get(k, 0) - before['inv'].get(k, 0) + r['used'].get(k, 0) for k in sorted(set(a['inv']) | set(before['inv']))}; got = {k: v for k, v in inv.items() if v}
    names = g.js("async d=>{const {ITEMS}=await import('/js/data/items.js');return Object.entries(d).map(([k,n])=>ITEMS[k].name+(n>1?' ×'+n:''))}", got)
    ok(got == r['drops'] and sorted(names) == sorted(shown['drops']), f'{tag}：掉落进了背包、用掉的扣了 {names} 用掉 {r["used"]}', [got, r['drops'], shown['drops']])
    ok(a['money'] - before['money'] == shown['money'] > 0, f'{tag}：钱 +{shown["money"]} 进了 S', [a['money'] - before['money'], shown])
    return r

def t_tutorial(g, base):
    g.party(1, ['zhouyi'], ch=0); b0 = g.js('__T.snap()'); g.begin('weidu_0', story=True); g.until('cmd')
    ok(g.js("!__T.vis(document.querySelectorAll('.bt-tool')[2])"), '教学战：没有「溜」这个按钮'); ok(g.js("!!document.querySelector('.bt-b.atk.bt-pt')&&document.querySelector('.bt-coach.show')?.textContent.includes('打')"), '教学战：第一句话指着「打」', g.text('.bt-coach'))
    plan = [{'kind': 'skill', 'id': 'gongpai'}]; w, n, _ = g.fight(lambda i: plan[i] if i < 1 else None); co = ' '.join(g.js('__T.coach'))
    ok(all(k in co for k in ('先「打」它一下', '黑圈缩到红圈', '写着下一招')), f'教学战：该说的话都说了（{n} 手）', co); won(g, '教学战', b0, w); g.clean('教学战', base)

def t_normal(g, base):
    """走到明雷身上开打，不是直接调函数"""
    g.party(4, inv={'kucha': 1, 'rushan': 2, 'fengche': 1}, jm={'zhouyi': ['kailu']}); b0 = g.js('__T.snap()'); g.js("__T.go(()=>new Promise(r=>{const o=game.battle;game.battle=async(...a)=>{const x=await o(...a);game.battle=o;r(x);return x}}),11)")
    g.js("()=>{const e=game.eng.enemies.get('e1');e.cool=0;game.eng.player.teleport(e.x+.4,e.z)}"); ok(any(g.run("!!document.querySelector('.bt')", .5) or time.sleep(.3) for _ in range(30)), '普通战：碰到纸怪就开打')
    first = [{'kind': 'skill', 'id': 'zharan', 'target': 'e0'}, {'kind': 'item', 'id': 'rushan', 'target': 'p0'}, {'kind': 'item', 'id': 'kucha', 'target': 'p0'}, {'kind': 'burn', 'id': 'kailu'}]; done = []
    def pick(i):   # 先把招、吃、焚各点一遍，再正常打
        me = g.js('__T.b.actor.id'); u = g.js('__T.b.actor.uid')
        for a in first:
            if a in done or a['kind'] == 'skill' and me != 'xiaoman' or a['kind'] == 'burn' and me != 'zhouyi' or a['kind'] == 'item' and g.js('!__T.b.snack(__T.b.actor,"kucha")'): continue
            done.append(a); return a
        if len(done) < len(first): return {'kind': 'rest'}
    w, n, used = g.fight(pick); ok({x.split(':')[0] for x in used} >= {'skill', 'item', 'burn', 'rest'}, f'普通战：招、吃、焚、歇都真点过（{n} 手）', used)
    r = won(g, '普通战', b0, w); g.run('game.world.free()', 10)
    ok(r and g.js("!!game.S.flags['won:maze_wind:e1']&&!game.eng.enemies.get('e1')?.alive"), '普通战：打赢后路上那只没了，记进旗标', g.js("[game.S.flags['won:maze_wind:e1'],!!game.eng.enemies.get('e1')]"))
    sv = g.js("JSON.parse(Object.entries(localStorage).find(([k])=>/save\\.auto/.test(k))?.[1]||'{}')"); sv = sv.get('data', sv); ok(sv.get('money') == g.js('game.S.money') and sv.get('party', [{}])[0].get('exp') == g.js('game.S.party[0].exp'), '普通战：打完自动存档，钱和心得都在', {k: sv.get(k) for k in ('money', 'party')})
    p0 = g.js('[game.eng.player.x,game.eng.player.z]'); g.pg.keyboard.down('ArrowRight'); g.run(None, .6); g.pg.keyboard.up('ArrowRight'); p1 = g.js('[game.eng.player.x,game.eng.player.z]'); ok(abs(p1[0] - p0[0]) + abs(p1[1] - p0[1]) > .3, '普通战：打完能接着走', [p0, p1])

def lose(g):
    """真输：心力只剩 1，一直歇、不按圈"""
    g.js('__T.miss=1'); w, n, _ = g.fight(lambda i: {'kind': 'rest'}); g.js('__T.miss=0'); return w == 'end' and g.js("!!document.querySelector('.bt-end.lose')")

def t_lose(g, base):
    g.party(4, inv={'rushan': 2}); b0 = g.js('__T.snap()'); g.js('__T.weak=1'); g.js("game.eng.player.teleport(game.eng.player.x+4,game.eng.player.z)"); g.js("()=>{const e={id:'tx',troop:'feng_3'};__T.go(()=>new Promise(r=>{const o=game.battle;game.battle=async(...a)=>{const x=await o(...a);game.battle=o;r(x);return x};game.eng.emit('enemy',{id:e.id,troop:e.troop,ambush:'none'})}))}")
    ok(lose(g), '输了：弹出「先躺会儿」', g.text('.bt-end')); g.shot('lose1'); ok(g.text('.bt-end button') == ['再来一次', '调轻松点再来', '先不打了'], '输了：三个选择都在', g.text('.bt-end button'))
    g.js('__T.weak=0'); g.click('.bt-end button', '再来一次'); g.until('cmd'); s1 = g.js('({n:__T.starts,d:__T.b.diff.name,full:__T.b.party.every(p=>p.hp===p.maxHp),x:__T.b.xian})'); ok(s1['n'] == 2 and s1['d'] == '标准' and s1['full'] and s1['x'] >= 1, '「再来一次」：重新开打，心力回满，闲多给一格', s1)
    g.js('__T.doom(__T.b)'); ok(lose(g), '又输一次'); ok('pri' in g.js("[...document.querySelectorAll('.bt-end button')].find(b=>b.textContent.includes('调轻松点')).className"), '第二次输：主推「调轻松点」')
    g.click('.bt-end button', '调轻松点再来'); g.until('cmd'); s2 = g.js('({d:__T.b.diff.name,full:__T.b.party.every(p=>p.hp===p.maxHp),set:game.S.settings.difficulty})'); ok(s2['d'] == '轻松' and s2['full'], '「调轻松点再来」：这一场真的变轻松，心力回满', s2); ok(s2['set'] == 'standard', '只调这一场，设置里的难度没被改掉', s2)
    g.js('__T.doom(__T.b)'); ok(lose(g), '轻松也输一次'); ok(g.text('.bt-end button') == ['再来一次', '先不打了'], '已经是轻松了，就不再给「调轻松点」', g.text('.bt-end button'))
    r = g.finish('先不打了'); ok(r and r['escaped'] and not r['win'], '「先不打了」：没算赢', r); ok(g.run("game.world.free()&&!game.eng._loading&&!game.ui.isBlack()", 40), '「先不打了」：回到能走的状态')
    a = g.js('__T.snap()'); sp = g.js("(()=>{const e=game.eng,p=e.player,l=game.world.last;return {map:game.S.map,want:l.map,p:[p.x,p.z],e1:0}})()"); ok(sp['map'] == sp['want'] and abs(sp['p'][0] - g.home[0]) + abs(sp['p'][1] - g.home[1]) < 1, '「先不打了」：人在这张图的入口', [sp, g.home])
    ok(a['inv'] == b0['inv'] and a['money'] == b0['money'] and [(m['lv'], m['exp']) for m in a['party']] == [(m['lv'], m['exp']) for m in b0['party']], '输了：道具、钱、心得一样没少', [a['inv'], a['money'], a['party']]); ok(not a['flags'].get('won:maze_wind:tx'), '输了：没被记成赢'); g.clean('输了退回', g.js('__T.left()') | {'layer': base['layer'], 'cam': base['cam'], 'mode': base['mode'], 'map': base['map']})

def t_win_easy(g, base):
    """输 → 调轻松点 → 打赢，奖励照给"""
    g.party(4, inv={'rushan': 2}); g.js('__T.weak=1'); g.begin('feng_4'); lose(g); g.js('__T.weak=0'); b0 = g.js('__T.snap()'); g.click('.bt-end button', '调轻松点再来'); w, n, _ = g.fight(); r = won(g, '调轻松后', b0, w); ok(r and r['difficulty'] == 'easy' and r['tries'] == 1, '调轻松后：结果里记着难度和第几次', r)

def t_flee(g, base):
    g.party(6, inv={'kucha': 2}); b0 = g.js('__T.snap()'); g.begin('road_1', seed=3); g.until('cmd'); g.order({'kind': 'item', 'id': 'kucha', 'target': 'p0'}); n = 0
    while n < 12:
        if g.until('cmd') != 'cmd': break
        g.click('.bt-tool', '溜'); n += 1; g.run(None, .1)
    g.run('__T.fin', 10); r = g.js('__T.res'); a = g.js('__T.snap()'); ok(r and r['fled'] and not r['win'] and not r['escaped'], f'逃跑：点「溜」能走（第 {n} 下）', r)
    ok(a['inv'].get('kucha') == 1 and a['money'] == b0['money'] and all(m['exp'] == 0 for m in a['party']), '逃跑：喝掉的茶扣了，没白拿心得和钱', [a['inv'], a['money']]); known(a['flags'].get('tea') == ['ku'], '逃跑前喝的茶，东西扣了，三道茶的进度却没留下（index.js 只有赢了才写 S.flags.tea；BATTLE.md 说进度跨场保留）', a['flags'].get('tea')); g.clean('逃跑', base)

def t_auto(g, base):
    g.party(6); b0 = g.js('__T.snap()'); g.begin('feng_6', seed=5); g.until('cmd'); g.click('.bt-tool', '自动'); g.click('.bt-tool', '1x'); ok(g.text('.bt-tool span')[1] == '1.5x', '点一下速度，变 1.5x', g.text('.bt-tool span')); w = g.until('none', sec=300); won(g, '自动战斗', b0, w); g.js("game.S.settings.battleSpeed=1"); g.clean('自动战斗', base)

def t_boss(g, base):
    """从剧情里进头目战：输了回入口、旗标退回；再来，打赢，剧情接上"""
    kit = {'inv': {'kucha': 2, 'rushan': 3, 'huiweicha': 1, 'xingjun': 1}, 'jm': {'zhouyi': ['kailu', 'yuegong', 'xueshan'], 'xiaoman': ['huashen', 'zhuihun', 'jinma'], 'ayun': ['fengbo', 'benzhu', 'shuishen']}}
    g.party(9, flags={'c1_maze_ayun': 1, 'c1_maze_band': 1}, **kit); b0 = g.js('__T.snap()')
    def enter():
        g.js("()=>{__T.go(()=>new Promise(r=>{const o=game.battle;game.battle=async(...a)=>{const x=await o(...a);game.battle=o;r(x);return x};game.startScene('ch1_boss_pre')}))}")
        for _ in range(200):
            if g.run("!!document.querySelector('.bt')||(document.querySelector('.dlg.open .note')?.classList.contains('done'))||!!document.querySelector('.choice:not(.out) .op')", 20) and g.js("!!document.querySelector('.bt')"): return True
            g.pg.mouse.click(206, 330); g.run(None, .12)
        return False
    g.js('__T.weak=1'); ok(enter(), '循环播放：剧情点完，进了头目战'); ok(g.js("!__T.vis(document.querySelectorAll('.bt-tool')[2])"), '头目战：没有「溜」')
    ok(lose(g), '循环播放：输一回'); g.js('__T.weak=0'); g.finish('先不打了'); ok(g.run("game.world.free()&&!game.eng._loading&&!game.ui.isBlack()", 60), '头目战「先不打了」：回到入口能走')
    a = g.js('__T.snap()'); p = g.js('[game.eng.player.x,game.eng.player.z]'); ok(not a['flags'].get('c1_boss_pre') and not a['flags'].get('c1_boss') and a['flags'].get('c1_maze_ayun') and abs(p[0] - g.home[0]) + abs(p[1] - g.home[1]) < 1, '头目战「先不打了」：退到这段戏之前，人在入口，能重来', [a['flags'].get('c1_boss_pre'), p, g.home])
    ok(enter(), '循环播放：可以再进一次'); b1 = g.js('__T.snap()')
    # 打到第二段再输，验证「接着打」
    g.until('cmd'); g.js('()=>{const b=__T.b;b.boss.hp=Math.round(b.boss.maxHp*.4);b.checkPhase(b.boss);__T.doom(b)}'); g.order({'kind': 'rest'}); ok(lose(g), '循环播放：打到第三段输'); bs = g.text('.bt-end button'); ok(bs[0] == '接着打' and '接着打' in ''.join(g.text('.bt-end .q-kp')), '头目输了给「接着打」', bs)
    g.click('.bt-end button', '接着打'); g.until('cmd'); s = g.js('({p:__T.b.boss.phase,h:__T.b.boss.hp/__T.b.boss.maxHp,full:__T.b.party.every(p=>p.hp===p.maxHp)})'); ok(s['p'] >= 2 and s['h'] <= .47 and s['full'], '「接着打」：从打到的那段接着，心力回满', s)
    w, n, used = g.fight(); ok(any(x.startswith('combo') for x in used), f'头目战：合击真点过（{n} 手）', used); won(g, '循环播放', b1, w)
    ok(g.js('__T.res.win') and g.js("game.S.flags.c1_boss_pre") == 1, '循环播放：赢了，剧情往下走')
    for _ in range(120):
        if g.js("game.S.flags.c1_boss==1"): break
        g.run("document.querySelector('.dlg.open .note')?.classList.contains('done')||game.S.flags.c1_boss==1", 8); g.pg.mouse.click(206, 330); g.run(None, .12)
    ok(g.js("game.S.flags.c1_boss==1&&!document.querySelector('.bt')"), '循环播放：打完接上剧情，画面里没有战斗残留')

def t_boss2(g, base):
    kit = {'inv': {'kucha': 2, 'baba': 2, 'huiweicha': 1, 'xingjun': 1, 'binggun': 1}, 'jm': {'zhouyi': ['kailu', 'yuegong', 'xueshan'], 'xiaoman': ['huashen', 'zhuihun', 'jinma'], 'ayun': ['fengbo', 'benzhu', 'shuishen']}}
    g.party(11, ch=2, **kit); b0 = g.js('__T.snap()'); g.begin('boss_baokuan'); w, n, _ = g.fight(); won(g, '爆款', b0, w); g.clean('爆款', base)

def t_jin(g, base):
    g.party(14, ['zhouyi', 'xiaoman'], ch=5); b0 = g.js('__T.snap()'); g.begin('boss_jin'); g.until('cmd'); gauge = lambda: int(re.search(r'\d+', ' '.join(g.text('.bt-plate .q-gauge span'))).group()); j0 = gauge()
    ok(g.js("!__T.vis(document.querySelector('.bt-plate .q-hp'))"), '再使点劲：没有血条，只有「劲」'); g.order({'kind': 'skill', 'id': 'gongpai'}) if g.js("__T.b.actor.id==='zhouyi'") else g.order({'kind': 'skill', 'id': 'banshou'}); g.until('cmd'); j1 = gauge(); ok(j1 > j0, f'再使点劲：打它一下，劲反而涨（{j0}→{j1}）')
    w, n, used = g.fight(lambda i: {'kind': 'rest'}); r = g.js('__T.res'); ok(w == 'gone' and r['win'] and all(x == 'rest:' for x in used), f'再使点劲：一直歇就过了（歇 {n} 次）', [w, r]); ok('release' in g.js('__T.ev') and not g.text('.bt-end'), '再使点劲：她松手，不弹结算'); a = g.js('__T.snap()'); ok(all(x['lv'] > y['lv'] or x['exp'] > y['exp'] for x, y in zip(a['party'], b0['party'])), '再使点劲：心得也进了 S', a['party']); g.clean('再使点劲', base)

def t_repeat(g, base):
    """同一组连打三场，东西不越积越多"""
    rows = []
    for i in range(3): g.party(8); g.begin('feng_1', seed=20 + i); g.fight(); g.finish(); g.run(None, 1.5); g.js('()=>game.eng.step(1/30,true)'); rows.append(g.js("({...__T.left(),geo:game.eng.renderer.info.memory.geometries,tex:game.eng.renderer.info.memory.textures})"))
    ok(all(r['scene'] == rows[0]['scene'] and r['ups'] == rows[0]['ups'] and not r['dom'] for r in rows), '连打三场：场景物件、每帧回调不涨', rows); ok(rows[2]['geo'] <= rows[1]['geo'] and rows[2]['tex'] <= rows[1]['tex'], '连打三场：几何体和贴图不涨', [(r['geo'], r['tex']) for r in rows])

def t_quips(g, base):
    """随口的短句（barks.js 的 fight_*）：会说、一场里不重样、不连着抢话；教学战不说；终战一起歇着时按顺序说"""
    g.js("""()=>{window.SAY=[];new MutationObserver(l=>l.forEach(m=>m.addedNodes.forEach(e=>{const c=e.classList;if(c?.contains('bt-say')&&!c.contains('foe'))SAY.push([performance.now(),e.innerText||e.textContent]);else if(c?.contains('bt-note'))SAY.push([performance.now(),'〔'+e.textContent+'〕'])}))).observe(document.body,{childList:true,subtree:true})}""")
    pool = g.js("""()=>{const o={};for(const [k,s] of game.story.scenes)if(/^fight_/.test(k))for(const x of s.ops)if(x.text)o[x.text]=k;return o}"""); tot = 0; per = []
    for i, tr in enumerate(['feng_1', 'feng_4', 'hua_2', 'xue_2']):
        g.party(6 + i * 2, ch=1 + i, inv={'kucha': 1}); g.js('SAY.length=0'); g.begin(tr, 11 + i); w, n, _ = g.fight(); L = [(t, x) for t, x in g.js('SAY') if x in pool]
        if i == 1: g.shot('quip')
        g.finish(); g.run(None, 1); per.append([x for _, x in L]); tot += len(L); X = [x for _, x in L if pool[x] != 'fight_combo']; ok(len(set(X)) == len(X), f'{tr}：短句一场里不重样', X)
    ok(2 <= tot <= 26, f'四场小怪战，一共随口说了 {tot} 句，不多不少', per)
    g.party(1, ids=('zhouyi',), ch=0); g.js('SAY.length=0'); g.begin('weidu_0', 3); g.fight(); ok(not [x for _, x in g.js('SAY') if x in pool], '教学战里不插嘴'); g.finish(); g.run(None, 1)
    g.party(15, ids=('zhouyi', 'xiaoman'), ch=5); g.js('SAY.length=0'); g.begin('boss_jin', 5); g.fight(lambda n: {'kind': 'rest'}); g.shot('jin'); C = g.js("game.story.scenes.get('fight_final_rest').ops.filter(o=>o.t==='say').map(o=>o.text)")
    S_ = [x.strip('〔〕').split('：')[-1] for _, x in g.js('SAY')]; got = [x for x in S_ if x in C]; ok(len(got) >= 4 and got == C[:len(got)], f'终战一起歇着，闲话按顺序说了 {len(got)} 句', [got, S_]); print('  ', got, per)

def ui():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '-d', str(ROOT / 'site')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(.8)
    only = sys.argv[2:] or None
    try:
        with sync_playwright() as p:
            br = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'])
            try:
                g = Game(br, '&map=maze_wind&ch=1&party=xiaoman,ayun&lv=4&flags=c1_maze_in,c1_maze_couple,c1_maze_again,c1_maze_ayun'); g.home = g.js('[game.eng.player.x,game.eng.player.z]'); g.run(None, 1); base = g.js('__T.left()')
                for f in (t_tutorial, t_flee, t_auto, t_jin, t_boss2, t_repeat, t_quips, t_normal, t_win_easy, t_lose, t_boss):   # 会换图的放后面
                    if only and f.__name__[2:] not in only: continue
                    t = time.time(); print(f'── {f.__doc__.splitlines()[0] if f.__doc__ else f.__name__[2:]} ──', flush=True); g.rings = 0
                    try: f(g, base)
                    except Exception as e: ok(False, f'{f.__name__} 中断', str(e)[:400]); g.shot('crash_' + f.__name__); break
                    print(f'   （按了 {g.rings} 次圈，{time.time() - t:.0f} 秒）', flush=True)
                ok(not g.err, '全程控制台没有报错、没有 4xx', g.err[:4]); ok(not g.js('__V.err'), '没有漏掉的异常', g.js('__V.err')[:3]); cov.off(g.pg, 'battle_ui')
            finally: br.close()
    finally: srv.terminate(); srv.wait()

def core():
    r = subprocess.run(['node', str(ROOT / 'tools/test/battle_core.mjs')], capture_output=True, text=True, timeout=200); L = r.stdout.strip().splitlines(); print('\n'.join(L[:-1]), flush=True); m = re.match(r'通过 (\d+) 失败 (\d+) 已知问题 (\d+)', L[-1] if L else '')
    if not m: return ok(False, 'battle_core.mjs 跑完', r.stderr[-400:])
    for k, v in zip(('ok', 'ng', 'known'), m.groups()): N[k] += int(v)

what = sys.argv[1] if len(sys.argv) > 1 else 'all'
if what in ('all', 'core'): core()
if what in ('all', 'ui'): ui()
print(f'通过 {N["ok"]} 失败 {N["ng"]} 已知问题 {N["known"]}（{time.time() - T0:.0f} 秒）'); sys.exit(1 if N['ng'] else 0)
