"""支线、对话、收集。真引擎、真界面、真按钮；只有战斗、风火轮、手鼓换成固定结果。
python3 tools/test/story.py [段,段…]   段：场景 支线 收集 买卖；不写就全跑（主线总要先走一遍，后面的存档都从它来）。端口 8203，自己起自己收
BREAK=buy|kite|goal python3 …          用拦截把源码临时改坏（不动磁盘），应当变红
COV=目录                               顺便量覆盖率
先跑 story_static.mjs：静态检查，并用真解释器空跑出"每场要用哪些旗标和选项才走得全"，这里照着在真游戏里演。
`已知问题` 开头的 ✗ 是游戏真有的毛病，照实记失败；修好以后会自己变绿。"""
import sys, os, re, json, time, subprocess, pathlib, traceback
from playwright.sync_api import sync_playwright
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parents[1]; sys.path.insert(0, str(ROOT/'tools/qa')); import cov
PORT = 8203; OUT = pathlib.Path('/tmp/story'); OUT.mkdir(exist_ok=True); T0 = time.time()
N = [0, 0]; ERR = []; CUR = ['']
def ok(c, what, extra=''):
    N[0 if c else 1] += 1; print(('✓ ' if c else '✗ ')+what+('' if c or extra in ('', [], None) else f'　→ {str(extra)[:700]}'), flush=True); return bool(c)
WANT = set(sys.argv[1].split(',')) if len(sys.argv) > 1 else None
def part(k): return not WANT or k in WANT
def sec(t): print(f'—— {t}（{time.time()-T0:.0f} 秒）', flush=True)
BREAKS = {'buy': ('**/js/maps/_stall.js*', 'S.money -= p; j ?', 'j ?'), 'kite': ('**/js/story/scripts/side.js*', '!set side_kite_c 1\n', ''), 'goal': ('**/js/story/scripts/ch3.js*', '@cangshan#inn_door', '@cangshan#inn_dor')}

# 主线一步一步：地图、怎么起（E 进图就演 / T 踩区 / I 走过去按 / M 迷宫里绕圈的位置判定，直接发信号）、场景
STEPS = [s.split() for s in '''office E ch0_open|office I:printer ch0_print|office T:zhoubao ch0_zhoubao|office I:desk ch0_shoudao|pier T:chase1 ch1_chase1|pier T:chase2 ch1_chase2|pier T:ayun ch1_ayun
oldtown E ch1_nanmen|shop E ch1_shop|shop I:xiaoman ch1_print|oldtown T:renmin ch1_walk|oldtown I:akun ch1_akun|maze_wind M:couple ch1_maze_couple|maze_wind M:again ch1_maze_again|maze_wind M:ayun ch1_maze_ayun
maze_wind T:fan ch1_maze_fan|maze_wind T:band ch1_maze_band|maze_wind T:boss_pre ch1_boss_pre|shop E ch1_tea|oldtown T:market ch2_market|oldtown I:trike ch2_ride|zhoucheng T:yard_in ch2_sufen
maze_dye T:same ch2_maze_same|maze_dye T:chain ch2_maze_chain|maze_dye T:baby ch2_maze_baby|maze_dye T:wash ch2_maze_wash|maze_dye T:boss_pre ch2_boss_pre|zhoucheng I:sufen ch2_tie|zhoucheng I:tea ch2_tea|zhoucheng T:field ch2_night
cangshan T:stall ch3_stall|cangshan T:inn_door ch3_inn|maze_fog T:calls ch3_maze_calls|maze_fog T:sheep ch3_maze_sheep|maze_fog T:bench ch3_maze_bench|maze_fog T:xiaoman ch3_maze_xiaoman|maze_fog T:boss ch3_boss_pre
cangshan T:rail ch3_dingfeng|cangshan T:hut ch3_hut|oldtown T:street4 ch4_street|oldtown I:dapeng ch4_dapeng|shop T:yard ch4_xiaoman|oldtown G -|pier E ch4_busy|shuanglang I:duansanye ch4_duan|shuanglang I:duansanye ch4_boat
hotel T:guest ch4_guest|hotel T:steward ch4_steward|hotel T:mirror ch4_mirror|hotel T:ledger ch4_ledger|hotel I:up3 ch4_luo|pier T:edge ch5_luo_edge|seabed E ch5_walk1|seabed T:phones ch5_walk_phones|seabed T:walk2 ch5_walk2|seabed T:stone ch5_stone
pier I:luozong ch5_luo|oldtown G -|pier E ch5_sitting|office I:wipe ch5_wipe'''.replace('\n', '|').split('|')]

# 支线和闲人：(走完哪一步的存档, 地图) → 按谁、该演哪场。只写一个名字的，按的和演的同名
def _s(t): return [(a.split('=')+a.split('='))[:2] if '=' in a else [a, a] for a in t.split()]
SITES = {
 ('ch0_open', 'office'): _s('look_bianlitie'), ('ch0_print', 'office'): _s('xiaolin=npc_xiaolin_0 rider=npc_qishou_0 look_baiban look_lvluo look_window0 look_coffee0 look_biaoyu'),
 ('ch1_chase1', 'pier'): _s('ayun=npc_ayun_1 摄影师=npc_xiezhen_1 look_gaoshipai look_zhuangzi caicun=bench_caicun cat_moyu'),
 ('ch1_nanmen', 'oldtown'): _s('akun=npc_akun_1 dapeng=npc_dapeng_1'), ('ch1_shop', 'shop'): _s('anai=npc_anai_1 cat_zhouer xiaoyuan=bench_xiaoyuan look_jiamuqiang look_jiamubiao look_tuijianjia look_zixingche look_majiangzhuo'),
 ('ch1_walk', 'oldtown'): _s('skit_shoes skit_erkuai side_yuyi side_kite side_review side_postcard_girl side_wubai npc_dajie npc_doufu npc_nanmen_dashu npc_niangniang cat_jingli cat_erkuai cat_fapiao cat_laolai nanmen=bench_nanmen renmin=bench_renmin look_gedan look_haibao look_jing look_shangmen look_youtong'),
 ('ch1_tea', 'shop'): _s('anai=npc_anai_2'), ('ch2_market', 'oldtown'): _s('akun=npc_akun_2 dapeng=npc_dapeng_2 side_junzi'), ('ch2_ride', 'erhai_road'): _s('李大爷=side_chess dashu=bench_dashu'),
 ('ch2_ride', 'zhoucheng'): _s('skit_name 二叔=npc_erge_2 摄影师=side_xiezhen cat_landian cat_daoshu daotian=bench_daotian shaibu=bench_shaibu look_zhaobi look_rangang'), ('ch2_tie', 'zhoucheng'): _s('sufen=npc_sufen_2'),
 ('ch2_night', 'shop'): _s('look_majiangzhuo=side_majiang'), ('ch2_night', 'cangshan'): _s('skit_breath skit_stream look_kite look_paihang look_shanbei look_yaoyi 审计员=npc_shenji_3 三号客人=npc_sanhao_3 cat_chanding banshan=bench_banshan luyiming=ch3_early'), ('ch3_stall', 'cangshan'): _s('skit_wrist'),
 ('ch3_hut', 'cangshan'): _s('luyiming=npc_luyiming_3'), ('ch3_hut', 'cangshan '): _s('xuewu=bench_xuewu cat_xuebing'), ('ch3_hut', 'oldtown'): _s('ch3_qiuku akun=npc_akun_4'), ('ch3_hut', 'shop'): _s('anai=npc_anai_4'), ('ch4_street', 'oldtown'): _s('skit_nowind'), ('ch4_dapeng', 'oldtown'): _s('skit_dapeng_road dapeng=npc_dapeng_4'),
 ('ch4_dapeng', 'zhoucheng'): _s('sufen=npc_sufen_4'),
 ('ch4_duan', 'shuanglang'): _s('cormorant=npc_zhuren cat_yueliang yucun=bench_yucun look_kaoqin look_yuwang'), ('ch4_boat', 'hotel'): _s('look_wuyin look_manyi look_niaoming look_yijianxiang look_fangka skit_hotel_fish skit_hotel_slippers skit_lamp'), ('ch4_luo', 'shuanglang'): _s('duansanye=npc_duansanye_4'),
 ('ch5_walk1', 'seabed'): _s('haidi=bench_haidi look_jiezhi look_yuqiang look_zixingche2'), ('ch5_wipe', 'oldtown'): _s('akun=npc_akun_5 dapeng=npc_dapeng_5'), ('ch5_wipe', 'shop'): _s('xiaoman=npc_xiaoman_5 anai=npc_anai_5 look_kongwan'),
 ('ch5_wipe', 'zhoucheng'): _s('sufen=npc_sufen_5'), ('ch5_wipe', 'cangshan'): _s('luyiming=npc_luyiming_5'), ('ch5_wipe', 'shuanglang'): _s('duansanye=npc_duansanye_5'), ('ch5_wipe', 'hotel'): _s('luozong=npc_luozong_5 luoquan=bench_luoquan cat_fuzong'),
}
SPAWN = {('ch3_hut', 'cangshan '): 'hut_visit'}                                   # 同一张图的另一半：雪线小屋
SKIT = {'skit_shoes': (4, 3), 'skit_erkuai': (-4, 2.4), 'skit_name': (-14, 4), 'skit_breath': (-9, 18.4), 'skit_stream': (-18, 21), 'skit_wrist': (3, 6.6), 'skit_nowind': (-5, 2), 'skit_dapeng_road': (22.4, 2.4)}
# 在哪一步的存档里翻箱倒柜
FIND = {'office': ['ch0_open'], 'shop': ['ch1_tea'], 'oldtown': ['ch1_walk'], 'pier': ['ch1_chase1'], 'zhoucheng': ['ch2_tie'], 'erhai_road': ['ch2_ride'], 'cangshan': ['ch3_hut'], 'cangshan ': ['ch3_hut'], 'shuanglang': ['ch4_duan'], 'hotel': ['ch4_boat'], 'maze_wind': ['ch1_maze_ayun'], 'maze_dye': ['ch2_maze_same'], 'maze_fog': ['ch3_maze_calls']}
# 迷宫里要站着等才冒出来的闲话、骑车时的闲聊、上面两个没人能触发的：直接演
DIRECT = {'skit_wrench': ('ch1_maze_ayun', 'maze_wind'), 'skit_badge': ('ch1_maze_ayun', 'maze_wind'), 'skit_blue': ('ch2_maze_same', 'maze_dye'), 'skit_lunch': ('ch2_maze_same', 'maze_dye'), 'skit_fog': ('ch3_maze_calls', 'maze_fog'), 'skit_ayun_phone': ('ch2_ride', 'erhai_road'), 'cats_all': ('ch5_wipe', 'shop'), 'benches_all': ('ch5_wipe', 'shop'),
          'npc_xiaoman_1': ('ch1_shop', 'shop'), 'npc_xiaoman_2': ('ch2_night', 'shop')}
WALK = r"""async([m,how,sc])=>{const T=__T,g=game,o={goal:[]},S=g.S,look=()=>{if(!S.goal)return;const id=S.goalAt,q=id?T.reach(id):null;o.goal.push([S.goal,S.goalMap,id,!id?S.goalMap===S.map&&'图对':q.has&&(q.ok||'够不着 差'+q.gap)])};
 if(how!=='G'&&S.seen[sc]){o.pre=1;return o}
 look(); T.ran.length=0; if(S.map!==m||how==='E'){g.gotoMap(m);await new Promise(r=>setTimeout(r,60))}
 o.ok=await T.settle(60000); look();
 if(how[1]===':'&&!S.seen[sc]){const k=how.slice(2),tr=how[0]==='T';if(how[0]==='M')g.eng.emit('trigger',k);else o.via=await T.act(k,tr);await new Promise(r=>setTimeout(r,60));o.ok=await T.settle(60000)}
 if(!o.ok)o.w=T.where();if(how!=='G'&&!S.seen[sc])o.miss=1;look();for(let i=0;i<6;i++)g.eng.step(.05,false);o.alone=g.mapDef.solo?[]:S.party.map(p=>p.id).filter(i=>i!=='zhouyi'&&!g.eng.followers.list.some(f=>f.id===i));return o}"""

def main(g, P):
    ev = lambda js, a=None: g.evaluate(js, a)
    plan = {p['id']: p['runs'] for p in P['plan']}
    # ---------- 1 主线走一遍（每个选项选第一个） ----------
    sec('主线从头走到尾'); CUR[0] = '主线'; ev("async()=>{await __T.settle();__T.state.resetState();game.setOutfit('work');__T.first={};__T.all.length=0;__T.minis.length=0}")
    after = {}; goals = {}; bad = []; late = []; alone = []
    for m, how, sc in STEPS:
        r = ev(WALK, [m, how, sc]); after[sc] = ev("__T.state.snapshot()")
        for t, gm, at, o in r['goal']: goals.setdefault(t, []).append((gm, at, o))
        e = [k for k in ('miss', 'w') if r.get(k)]
        if e: bad.append(f"{sc} {how} {r.get('w') or '没演起来'}")
        if r.get('alone'): alone.append(f"{sc} 之后 {'、'.join(r['alone'])}（{after[sc]['map']}）")
        if sc == 'ch4_busy': still = ev("__T.talk('ayun')")['ran']
        if sc == 'ch2_ride': late = ev("()=>['skit_name','摄影师'].filter(i=>!game.eng.interactables.some(q=>q.id===i))")
        if r.get('miss'): break
    first = ev("Object.fromEntries(Object.entries(__T.first).map(([k,v])=>[k,[v.map,v.spawn]]))"); trace = ev("__T.all"); hit = set(trace)
    ok(not bad, f'{len(STEPS)} 步一口气走完，每步都是玩家自己踩到或按到的，演完能动、不黑', bad)
    mine = [i for i in plan if re.match(r'ch\d_', i)]; no = [i for i in mine if i not in first and i not in ('ch3_early', 'ch3_qiuku')]
    ok(not no, f'主线 {len(mine)-2} 场全部演到', no)
    ok(ev("game.S.ch")==6 and ev("game.S.flags.c5_done") and ev("game.S.map")=='shop', '走完停在铺子，尾声旗标都在', ev("[game.S.ch,game.S.map]"))
    ok(not alone, '说好入队的人马上就跟着走', alone); ok(not still, '第四章阿云说"我也去"以后，码头上不再站着一个说第一章台词的阿云', still)
    # ---------- 2 目标 ----------
    lost = [f'{t} @{v[0][0]}#{v[0][1]}' for t, v in goals.items() if not any(o in (True, '图对') for *_, o in v)]
    ok(len(goals) >= 25 and not lost, f'{len(goals)} 条目标，指的人或地方都真的在，寻路走得到', lost)
    want = set(re.sub(r'\s*@\S+$', '', m) for f in range(6) for m in re.findall(r'^!quest q\w+ (?:开始|更新) (.+)$', (ROOT/f'site/js/story/scripts/ch{f}.js').read_text(), re.M))
    got = set(ev("[...__T.goals]")); ok(want <= got, f'剧本里写的 {len(want)} 条主线目标都出现过', want-got)
    ok('skit_name' not in late, '喜洲那段"你叫什么来着"的闲话，不用存档重进，正常走到喜洲就听得到')
    ok('摄影师' not in late, '第二章刚到喜洲，稻田边拍婚纱照的人就在')
    # 每章开头：存档读回来，目标还在、还走得到
    e = []
    for n, s in enumerate(['ch0_open', 'ch0_shoudao', 'ch1_tea', 'ch2_tea', 'ch3_hut', 'ch4_luo', 'ch5_luo']):
        s = 'ch2_night' if s == 'ch2_tea' else s; sn = after[s]
        r = ev("""async([s])=>{const T=__T,S=()=>game.S;await T.settle();T.reset(s);game.setOutfit(S().flags.outfit||'work');game.onParty();await game.gotoMap(s.map,'default',{pos:s.pos});const f=await T.settle(20000),id=S().goalAt;let q=id?T.reach(id):null;let m=S().map;if(id&&!q.has){await T.prep(s,'oldtown');q=T.reach(id);m='oldtown'}return [f,S().goal,S().goalMap,id,q,m,s.party.map(p=>p.id).join()]}""", [sn])
        if not r[0] or not r[1] or r[3] and not (r[4]['has'] and r[4]['ok']): e.append([n]+r)
    ok(not e, '七个章节开头各读一次档：人能动，目标在，走得到', e)
    first_snap = lambda i: ev("i=>__T.first[i].snap", i)

    if part('场景'):
        # ---------- 3 支线场景：先真的按出来，再把剩下的选项和 !if 走全；顺手把这张图能翻的都翻了 ----------
        sec('支线、闲人、能看的东西，和每个选项、每个 !if 的两边'); CUR[0] = '支线场景'
        site = {}; miss = []; stuck = []; far = []; bad = []; k = 0; ef = []; nf = 0; todo = {f['id']: f for f in P['finds']}; groups = {q: list(v) for q, v in SITES.items()}
        for i, q in DIRECT.items(): groups.setdefault(q, []).append((None, i))
        def rest(i, cur, where):
            nonlocal k
            for r in plan[i]:
                if r['trace'] == cur[:len(r['trace'])] and not any(r['pk']): continue   # 刚才就是这么走的
                k += 1; b = ev("([i,r])=>__T.play(i,r)", [i, r])
                if b: bad.append(f"{i} 选{r['pk']} {dict(map(tuple, r['kv']))}：{b}")
                if b and '卡住' in str(b): ev("a=>__T.prep(...a)", where)
        def lines(tr, i): return [int(x.rsplit(':', 1)[1]) for x in tr if x.startswith(i+':')]
        for (snap, m), L in groups.items():
            where = [after[snap], m.strip(), SPAWN.get((snap, m), 'default')]; ev("a=>__T.prep(...a)", where); cur = {}
            if snap in FIND.get(m, ()):
                for i in ev("()=>{for(let k=0;k<8;k++)game.eng.step(.05,false);return game.eng.interactables.filter(i=>i.on&&String(i.id).startsWith('find_')).map(i=>i.id)}"):
                    f = todo.pop(i[5:], None)
                    if not f: continue
                    r = ev("i=>__T.talk(i)", i); nf += 1; want = {f['item']: f.get('n') or 1} if f.get('item') else {}
                    if i not in r['ran'] or r['inv'] != want or r['money'] != (f.get('money') or 0) or ev("i=>!!game.eng.interactables.some(q=>q.id===i)||!game.S.flags[i]", i): ef.append([i, r])
            for id, sc in L:
                if not id: continue
                if sc in SKIT: ev("([x,z,s])=>{const p=game.eng.player,q=game.eng.nav.nearest(x,z);p.teleport(q.x,q.z);for(let i=0;i<110&&!game.eng.interactables.some(q=>q.id===s&&q.on);i++)game.eng.step(.05,false)}", [*SKIT[sc], sc])
                r = ev("i=>__T.talk(i)", id); site[sc] = 1; cur[sc] = lines(r['trace'], sc)
                if sc not in r['ran']: miss.append(f'{sc}（{m} 按 {id} → {r["ran"] or r["via"]}）')
                if not r['ok']: stuck.append(sc)
                if not r['reach'] and sc not in SKIT and (snap, m) != ('ch4_boat', 'hotel'): far.append(f'{sc}@{m}')   # 静音楼一层一层隔开，走法归解谜那份测试
            for id, sc in L: rest(sc, cur.get(sc, []), where)
        ok(not miss, f'{len(site)} 场支线/闲话/看一看，走到跟前按下去演的就是它', miss); ok(not stuck, '演完都能动、不黑', stuck); ok(not far, '这些人和东西都从进图的地方走得到', far)
        # 最后一张空白明信片：前十一张捡齐才有
        ev("a=>__T.prep(...a)", [after['ch1_tea'], 'shop', 'default']); no = ev("()=>{for(let k=0;k<8;k++)game.eng.step(.05,false);return game.eng.interactables.some(i=>i.id==='find_pc_12'&&i.on)}")
        ev("()=>{const S=game.S;S.cards=['01','02','03','04','05','06','07','08','09','10','11'];S.flags.pcs=11;for(let k=0;k<8;k++)game.eng.step(.05,false)}"); r = ev("i=>__T.talk(i)", 'find_pc_12'); todo.pop('pc_12', None); nf += 1
        ok(not no and 'find_pc_12' in r['ran'] and ev("game.S.cards.length===12&&game.S.flags.pcs===12"), '空白明信片：不齐不出来，捡齐十一张才有，捡完是十二张', [no, r['ran']])
        ok(not ef and not todo, f'{nf} 处能翻的都翻得到，给的跟写的一样，翻完就没了', [ef, list(todo)])
        lost = [i for i in plan if i not in first and i not in site and i not in DIRECT and i not in P['orphan']]; ok(not lost, '每一场都在上面演到了', lost)
        sec('主线里没选的那些选项'); CUR[0] = '岔路'
        for i, (m, sp) in first.items():
            if i not in plan or i in site or i in DIRECT: continue
            cur = lines(trace, i); need = [r for r in plan[i] if any(r['pk']) or r['trace'] != cur[:len(r['trace'])]]
            if need: where = [first_snap(i), m, sp]; ev("a=>__T.prep(...a)", where); rest(i, cur, where)
        ok(not bad, f'除了上面走过的，另外 {k} 种走法也在真游戏里各演一遍：句子、旗标、钱、东西跟剧本写的一样，演完能动、不黑', bad)
        # ---------- 写了却没人能触发的 ----------
        reachable = ev("""async S=>{const T=__T,out={},d=await game.world.mapDef('shop'),keep=T.state.snapshot();T.mute=true;for(const [k,s] of S){T.reset(s);const q=game.S,here=!q.party.some(p=>p.id==='xiaoman')&&(q.ch<=1||q.flags.c4_map||q.flags.c5_done);if(here&&q.visited.shop){const r=game.world.pick(d.on.talk.xiaoman,false);if(r?.scene)out[r.scene]=1}}T.reset(keep);T.mute=false;return Object.keys(out)}""", list(after.items()))
        lone = [i for i in P['orphan'] if i in plan]+[i for i in ('npc_xiaoman_1', 'npc_xiaoman_2') if i not in reachable]
        print('△ 写好了但没人能触发的对话（要不要用由作者定）：', *lone)
        pool = [i for i in P['orphan'] if i not in plan]; print(f'△ 没用上的台词 {len(pool)} 组：', re.sub(r'fight_\w+', 'fight_*', ' '.join(pool)))

    # ---------- 5 支线从接到交，奖励只给一回 ----------
    go = lambda s, m, sp='default': ev("a=>__T.prep(...a)", [s, m, sp]); talk = lambda i, *p: ev("([i,p])=>__T.talk(i,p)", [i, list(p)]); now = lambda: ev("__T.state.snapshot()"); fl = lambda k: ev("k=>game.S.flags[k]||0", k)
    none = lambda r: r['ok'] and r['ran'] and not r['money'] and not r['inv'] and not r['stamps']
    if part('支线'):
        sec('支线从接到交'); CUR[0] = '支线'; s = dict(after['ch3_stall'], money=100); go(s, 'oldtown')
        a, b, c = talk('side_yuyi'), talk('side_yuyi'), talk('side_kite'); ok(none(a) and none(b) and fl('side_yuyi_a')==1, '卖雨衣的：没下雨时只聊天，不给钱', [a, b]); d = talk('side_kite'); q = ev("game.S.quests.s_kite"); ok(none(c) and none(d) and fl('side_kite_a')==1 and q=='进行', '风筝：接下来了；空着手再去，不给东西', [c, d, q])
        a, b = talk('side_review', 1), talk('side_review'); ok(a['inv']=={'xianhuabing': 1} and none(b), '客栈差评：给一盒鲜花饼，再去没有第二盒', [a, b])
        a, b = talk('side_postcard_girl', 1), talk('side_postcard_girl'); ok(a['stamps']==['stamp_youtong'] and none(b), '邮筒姑娘：一枚邮票，只给一回', [a, b])
        a, b = talk('side_junzi', 0), talk('side_junzi', 0); ok(a['inv']=={'junzi': 1} and none(b), '菌子炒满二十分钟：给一份，再炒只能吃不能拿', [a, b])
        a, b = talk('side_junzi', 1), talk('side_junzi', 1); ok(a['stamps']==['stamp_junzi'] and not a['inv'] and none(b), '菌子炒十五分钟：看见小人，得邮票，之后不给吃了', [a, b])
        go(now(), 'cangshan'); a, b = talk('look_kite'), talk('look_kite'); ok(none(a) and none(b) and fl('side_kite_b')==1 and ev("game.S.quests.s_kite")=='进行', '山上取到风筝，任务还开着', [a, b])
        go(now(), 'oldtown'); a, b = talk('side_kite'), talk('side_kite'); ok(a['stamps']==['stamp_yanzi'] and a['money']==5 and ev("game.S.quests.s_kite")=='完成' and none(b), '还风筝：邮票加五块，只给一回', [a, b])
        go(now(), 'erhai_road'); a, b, c = talk('李大爷'), talk('张大爷', 2), talk('李大爷'); ok(none(a) and b['inv']=={'kudingcha': 1} and none(c) and ev("game.S.quests.s_chess")=='完成', '三年的棋：说两回话给一杯苦丁，第三回没有', [a, b, c])
        go(dict(now(), money=1), 'erhai_road'); it = ev("()=>game.eng.interactables.map(i=>i.id)"); fr = next((i for i in it if 'fruit' in str(i) or 'plum' in str(i)), None); a = talk(fr) if fr else {}; ev("()=>{game.S.money=20}"); b = [talk(fr) for _ in range(4)] if fr else []
        ok(fr and not a['money'] and not a['inv'] and [x['money'] for x in b]==[-2, -2, -2, 0] and sum(x['inv'].get('diaomei', 0) for x in b)==3, '路边没人看的果摊：一块钱拿不走；两块一包，最多三包', [fr, a, b])
        f = dict(now(), flags={**now()['flags'], 'c2_done': 1}); go(f, 'zhoucheng'); a, b = talk('摄影师'), talk('摄影师'); ok(a['stamps']==['stamp_hunsha'] and none(b), '婚纱照：一枚邮票，只给一回', [a, b])
        go(dict(now(), money=12), 'shop'); a, b = talk('look_majiangzhuo'), talk('look_majiangzhuo'); ok(a['money']==-12 and ev("game.S.money")==0 and a['inv']=={'majiang': 1} and none(b), '麻将：兜里只有十二块也只输到零，不变负数；只打一回', [a, b])
        go(dict(now(), flags={**now()['flags'], 'c5_shore': 1, 'c5_done': 1, 'c4_done': 1}, ch=6), 'oldtown'); a, b = talk('side_yuyi'), talk('side_yuyi'); ok(a['money']==60 and none(b) and ev("game.S.quests.s_yuyi")=='完成', '雨后雨衣卖光：六十块，只给一回', [a, b])

    if part('收集'):
        # ---------- 6 收集：接着走完主线的那个存档，把剩下的全收齐 ----------
        sec('收集'); CUR[0] = '收集'; s = dict(after['ch5_wipe']); base = len(s['stamps'])
        e = []; tour = [('oldtown', 'default', 'cat_jingli cat_erkuai cat_fapiao cat_laolai nanmen renmin side_kite side_postcard_girl side_junzi:1'), ('pier', 'after', 'cat_moyu caicun'), ('shop', 'default', 'cat_zhouer xiaoyuan'), ('erhai_road', 'default', 'dashu'), ('zhoucheng', 'default', 'cat_landian cat_daoshu daotian shaibu 摄影师'),
            ('cangshan', 'default', 'cat_chanding banshan look_kite'), ('cangshan', 'hut_visit', 'cat_xuebing xuewu'), ('shuanglang', 'default', 'cat_yueliang yucun cormorant:1'), ('oldtown', 'default', 'side_kite'), ('hotel', 'default', 'cat_fuzong luoquan')]
        all12 = None
        for m, sp, L in tour:
            go(s, m, sp)
            for i in L.split():
                i, _, p = i.partition(':'); r = talk(i, *([int(p)] if p else []))
                if not r['ok'] or not r['ran']: e.append([m, i, r])
                if not r['reach']: e.append([m, i, '走不到'])
                if i == 'cat_fuzong': all12 = r['toasts']
                if i == 'luoquan': last = r
            s = now()
        ok(not e, '一个存档里走遍十处，十二只猫、十二处板凳、剩下的邮票都够得着', e); ok(any('十二只' in t for t in all12 or []) and ev("game.S.flags.allcats"), '摸到第十二只猫时说"十二只，齐了"', all12)
        ok('benches_all' in last['ran'] and last['stamps']==['stamp_fadai'], '第十二处坐下，演"都坐过了"，给邮票', last)
        go(s, 'shop'); a, b = talk('xiaoman'), talk('xiaoman'); ok(a['ran']==['cats_all'] and a['inv']=={'fengmi': 3} and none(b), '猫齐了找小满：念一遍名字，三罐蜂蜜，只给一回', [a, b])
        a = talk('cat_zhouer'); ok(ev("game.S.cats.length")==12 and not a['inv'], '同一只猫再摸不会多算')
        s = now(); go(s, 'zhoucheng'); n0 = ev("(game.S.cloths||[]).length"); r = [talk('zharan') for _ in range(13-n0)]; ok(n0==1 and all(x['ok'] for x in r) and ev("game.S.cloths.length")==12 and ev("new Set(game.S.cloths.map(c=>c.at)).size")==12, '扎染布：剧情里一块，自己再扎到十三块，留最近十二块', [n0, ev("game.S.cloths.length")])
        bk = ev("__T.book()"); print('   图鉴', json.dumps(bk, ensure_ascii=False)); ok(bk.get('猫')==[12, 12, 12] and bk.get('发呆')==[12, 12, 12] and bk.get('邮票')==[17, 17, 17] and bk.get('布')==[12, 12, 12], '打开图鉴：猫 12/12、发呆 12/12、邮票 17/17、布 12/12，格子里真的都有', bk)
        L = ev("game.S.letters"); want = ['akun', 'sufen', 'luyiming', 'sanye', 'shiluozi', 'zhouyi', 'postcard']; rc = ['akun', 'sufen', 'luyiming', 'shiluozi', 'zhouyi']
        ok(all(L.get(k, {}).get('read') for k in want) and all(L.get(k, {}).get('receipt') for k in rc) and bk['信']==len(L) and bk['回执']==len(rc), '信件：该读的七封都在邮包里，五张回执都签了', [L.keys(), bk['信'], bk['回执']])

    if part('买卖'):
        # ---------- 7 买卖、吃喝 ----------
        sec('买卖和吃喝'); CUR[0] = '买卖'; go(dict(after['ch2_market']), 'oldtown')
        for i, n in [('stall_dapeng', '大鹏乳扇'), ('stall_dajie', '烤饵块'), ('stall_zahuo', '来都来了杂货'), ('stall_tea', '三道茶'), ('stall_hua', '鲜花饼'), ('stall_market', '菜摊'), ('stall_jiama', '甲马纸墨')]:
            e = ev("i=>__T.stall(i)", i); ok(not e, f'{n}：每样都真买一遍，扣的钱、多的东西对；差一块钱买不走；讲价只便宜两成、每样一回', e)
        e = []
        for i in ('rushan', 'baba', 'kucha', 'xianhuabing', 'erkuai'):
            r = ev("i=>__T.eat(i,20)", i)
            if r.get('miss') or r['left'] != 1 or not (r['hp'] is None or r['hp'] > 20): e.append([i, r])
        r = ev("__T.eat('rushan',null)"); ok(not e and r.get('left')==2, '邮包里吃东西：少一份、心力涨；精神满的时候不白吃', [e, r])


if __name__ == '__main__':
    pf = OUT/'plan.json'; subprocess.run(['node', str(HERE/'story_static.mjs'), '--plan', str(pf)], check=True); P = json.loads(pf.read_text())
    sec('静态检查')
    for c, t in P['out']: ok(c, t)
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '-d', str(ROOT/'site')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(.8)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'])
            g = b.new_page(viewport={'width': 412, 'height': 760}); g.set_default_timeout(120000); quiet = lambda t: any(k in t for k in ('GPU stall', 'AudioContext', 'parallel_shader', 'favicon'))
            g.on('pageerror', lambda e: ERR.append(f'[{CUR[0]}] {str(e)[:260]}')); g.on('console', lambda m: ERR.append(f'[{CUR[0]}] {m.type} {m.text[:260]}') if m.type in ('error', 'warning') and not quiet(m.text) else None)
            g.on('response', lambda r: ERR.append(f'[{CUR[0]}] {r.status} {r.url[-70:]}') if r.status > 399 and not quiet(r.url) else None)
            if os.environ.get('BREAK'):
                pat, x, y = BREAKS[os.environ['BREAK']]
                def bad(route):
                    r = route.fetch(); t = r.text(); assert x in t, '改坏的那句找不到了：'+x; route.fulfill(response=r, body=t.replace(x, y))
                g.route(pat, bad)
            cov.on(g); g.add_init_script(path=str(HERE/'story_page.js')); g.goto(f'http://localhost:{PORT}/index.html?shot=1&q=low&fast=1&autoplay=1&map=office&flags=c0_open'); g.wait_for_function("window.__ready&&game.mapDef&&game.mode==='explore'"); g.evaluate("__T.setup()")
            try: main(g, P)
            except Exception as x: ok(False, '测试自己断了', traceback.format_exc()[-600:]+str(g.evaluate('__T.where()')))
            cov.off(g, 'story_all'); b.close()
    finally: srv.terminate()
    u = list(dict.fromkeys(ERR)); ok(not u, '全程没有控制台报错、没有 404', u[:8])
    print(f'通过 {N[0]} 失败 {N[1]}　{time.time()-T0:.0f} 秒'); sys.exit(1 if N[1] else 0)
