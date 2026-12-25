"""四座迷宫和小游戏，像玩家一样真的走完。python3 tools/test/puzzle.py [wind dye fog hotel shoudao pr akun amu ride wipe letter zharan]，不写就全跑"""
import sys, time; from puzzle_lib import *

def wind(b, patch=None):
    g = Game(b, '循环巷', '&map=maze_wind&spawn=start&flags=c1_kailu,c1_print&ch=1&party=xiaoman&lv=3', patch=patch); g.settle()
    U, D, L, R = 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'; room = lambda: g.f('c1_room')
    ok(g.f('c1_maze_in'), '循环巷：进场戏演完能走')
    g.hold(R, 'game.S.flags.c1_maze_couple'); ok(g.f('c1_maze_couple') and (g.f('c1_loop') or 0) >= 1, '循环巷：一直往东，绕回来遇见情侣', g.f('c1_loop'))
    g.hold(R, 'game.S.flags.c1_maze_ayun', 60); g.settle(); ok(g.f('c1_maze_ayun') and 'ayun' in g.js('game.S.party.map(p=>p.id)'), '循环巷：绕够了遇见阿云，她入队')
    g.hold(R, "__W.saw('又是这盏灯笼')", 60); ok(g.saw('又是这盏灯笼') and not room(), '循环巷：顺着风走还是绕回来', g.pos())
    ok(g.hold(L, "game.S.flags.c1_room==='b1'", 40), '循环巷：逆风往西，从撕开的口子出去', g.pos()); g.settle()
    C = {'b1': (-44, 18), 'b2': (0, 18), 'c1': (-44, -22), 'c2': (0, -22), 'c3': (44, -22)}; K = {'n': U, 's': D, 'e': R, 'w': L}
    def out(r, d):
        n = g.f('c1_wrong_' + r) or 0; g.kgo(C[r]); g.hold(K[d], f"game.S.flags.c1_room!=='{r}'||(game.S.flags.c1_wrong_{r}||0)>{n}", 20); g.settle(); return room()
    def cross(r, wrong, right, nxt, say):
        g.clear(); a = [out(r, d) for d in wrong]
        ok(set(a) == {r} and g.f('c1_wrong_' + r) == len(wrong) and any(g.saw(t) for t in say), f'循环巷 {r}：走错 {len(wrong)} 次都绕回原地，有话提醒，没卡住', (a, g.f('c1_wrong_' + r), g.js('__W.txt.slice(-5)')))
        ok(out(r, right) == nxt, f'循环巷 {r}：迎着真风走出去，到 {nxt}', (room(), g.pos()))
    cross('b1', 'we', 'n', 'b2', ['又从右边走回来了', '从左边进来']); cross('b2', 'n', 'e', 'rest', ['又是这口钟'])
    g.js('game.S.party.forEach(p=>{p.hp=1})'); g.kgo((44, 17)); g.kgo((44, 19), (41, 19)); ok(g.use('sit') and g.js('game.S.party.every(p=>p.hp===null)'), '循环巷：茶摊坐一会儿，心力回满')
    g.kgo((44, 19), (44, 16)); g.hold(U, "game.S.flags.c1_room==='c1'"); g.settle(); cross('c1', 'e', 'w', 'c2', ['叶子跑得最快的那边'])
    out('c2', 'w'); g.js('dispatchEvent(new Event("pagehide"))'); g.reload(); x, z = g.pos()
    ok(room() == 'c2' and abs(x) < 13 and abs(z + 22) < 12 and g.f('c1_wrong_c2') == 1 and len(g.js('game.S.party')) == 3, '循环巷：解到一半关掉再「继续」，还在第四个岔口，三个人都在', (room(), x, z, g.f('c1_wrong_c2')))
    g.clear(); g.kgo(C['c2'], (-4.6, -24.4)); ok(g.use('plug_c2') and g.f('c1_plug_c2') and g.saw('他把插头拔了'), '循环巷：拔掉会骗人的空调', g.pos())
    a = [out('c2', d) for d in 'es']; ok(a == ['c2'] * 2 and g.saw('卸载'), '循环巷 c2：读档以后再走错两次，还是绕回来，第三次小满开口', a); ok(out('c2', 'n') == 'c3', '循环巷 c2：读档以后还能解开', room())
    cross('c3', 'nw', 's', 'end', ['从吹风机底下钻过去']); g.hold(U, 'game.S.flags.c1_maze_band', 40); g.settle(); ok(g.f('c1_maze_band'), '循环巷：尽头遇见从前的乐队')
    g.hold(U, '__W.boss', 60); ok(g.js('__W.boss') == 'boss_xunhuan', '循环巷：全程按键盘走到 boss 前', (g.js('__W.boss'), g.pos())); g.close()

def dye(b, patch=None):
    g = Game(b, '染布阵', '&map=maze_dye&spawn=start&flags=c2_kailu&ch=2&party=xiaoman,ayun&lv=6', patch=patch); g.settle(); X = lambda c: (c - 6) * 2.8; Z = lambda r: (r - 15) * 2.8
    G = lambda c, r: g.go(X(c), Z(r)); v = lambda: g.f('c2_v'); opened = lambda d: d in (g.f('c2_open') or '').split(',')
    def use(id, c, r, n=1, pick=0):
        g.js('n=>{game.opts.pick=n}', pick); q = all([g.use(id, (X(c), Z(r))) for _ in range(n)]); g.js('game.opts.pick=0'); return q or print('   够不着', id, g.js('game.eng.near?.id'), g.pos())
    ok(g.f('c2_maze_in') and opened('d4') and v() == 4, '染布阵：进场戏教完第一扇门', (v(), g.f('c2_open')))
    g.hold('ArrowUp', f'game.eng.player.z<{Z(25.4)}'); G(5, 25); G(7, 22.4); ok(g.f('c2_maze_same'), '染布阵：一模一样的客人让开路')
    use('door_d2', 8, 20.9); ok(not opened('d2') and g.saw('门上的戳是「二」，手里是四道'), '染布阵：颜色不对贴不上，说清差在哪')
    use('wash_y1', 6.2, 21.6, 5); ok(v() == 1 and g.saw('洗不回素的了'), '染布阵：漂过头，停在一道，有提示', v())
    ok(not opened('d2') and G(3, 27.8) and use('dip_y0', 4.75, 27.9) and v() == 2, '染布阵：漂过头不会锁死，走回头路能重染', (v(), g.pos()))
    G(5, 25); G(7, 22.4); use('door_d2', 8, 20.9); ok(opened('d2'), '染布阵：二道的门开了', v()); G(8, 19.2); G(6, 19); ok(g.f('c2_maze_chain'), '染布阵：遇见催人的圈')
    use('dip_y2', 7.6, 19.05, 4); ok(v() == 4 and g.saw('浸到四道就吃不进'), '染布阵：缸只吃到四道，有提示', v()); use('door_d5', 7, 17); ok(not opened('d5'), '染布阵：四道开不了五道的门')
    use('air_y2', 5.6, 17.4, 2); ok(v() == 5 and g.saw('已经干透了'), '染布阵：晾出第五道，再晾有提示', v()); use('door_d5', 7, 17); ok(opened('d5'), '染布阵：五道的门开了'); G(8.4, 14.4); ok(g.f('c2_maze_baby'), '染布阵：看见小手印')
    use('door_dw', 9, 13, 1, 0); a = opened('dw'); use('door_dw', 9, 13, 1, 1); ok(not a and not opened('dw') and g.saw('它往后缩了一下') and g.saw('三道起步'), '染布阵：素门，周逸和小满都贴不上')
    use('door_dw', 9, 13, 1, 2); ok(opened('dw'), '染布阵：素门，阿云贴得上'); G(9, 11); G(7, 11); ok(g.f('c2_maze_wash'), '染布阵：遇见洗指甲的姑娘'); G(4, 9.5)
    use('dip_y4', 2.3, 8.65, 1); use('wash_y4', 2.5, 9.8, 1); use('door_dp', 3, 8); ok(v() == 4 and not opened('dp') and g.saw('可门上那块有一朵花'), '染布阵：没扎花开不了花布门，说清差一朵花', v())
    use('wash_y4', 2.5, 9.8, 4); use('tie_y4', 4.9, 8.65); use('dip_y4', 2.3, 8.65, 3); ok(g.f('c2_p') == 1 and v() == 4, '染布阵：先扎后染，花留住了', (g.f('c2_p'), v())); use('door_dp', 3, 8); ok(opened('dp'), '染布阵：花布门开了'); G(3.4, 6)
    use('door_df', 6, 5, 1, 0); ok(g.f('c2_df') in (None, '') and g.saw('没有这个颜色'), '染布阵：三重帘，颜色不对贴不上', g.f('c2_df')); use('door_df', 6, 5, 1, 1); a = g.f('c2_df'); ok(a == '1:xiaoman' and g.saw('还剩 2 层'), '染布阵：小满贴开一层', a)
    use('wash_y5', 3.6, 5.45, 2); st = [v(), g.f('c2_p'), g.f('c2_df'), g.f('c2_open')]; g.reload(); x, z = g.pos()
    ok([v(), g.f('c2_p'), g.f('c2_df'), g.f('c2_open')] == st and Z(4) < z < Z(6.6), '染布阵：三重帘贴了一层时关掉再「继续」，布、花、门、位置都在', (st, v(), g.f('c2_df'), z))
    use('door_df', 6, 5, 1, 3); ok(g.f('c2_df') == '', '染布阵：贴了一半能全揭下来重来', g.f('c2_df'))
    use('tie_y5', 8.6 if g.js("!__W.it('tie_y5')") else 2.1, 5.5, 1, 0); use('dip_y5', 2.5 if 0 else 8.05, 5.5, 2); use('air_y5', 10, 5.8); ok(v() == 5 and g.f('c2_p') == 2, '染布阵：读档以后还能染出五道天青花', (v(), g.f('c2_p')))
    for i in (1, 0, 2): use('door_df', 6, 5, 1, i)
    ok(opened('df'), '染布阵：三个人一人一层，三重帘开了', g.f('c2_df')); g.js('game.opts.pick=0'); G(6, 5); g.hold('ArrowUp', '__W.boss', 60); ok(g.js('__W.boss') == 'boss_baokuan', '染布阵：走到 boss 前', (g.js('__W.boss'), g.pos())); g.close()

def fog(b, patch=None):
    g = Game(b, '云雾径', '&map=maze_fog&spawn=start&ch=3&party=xiaoman,ayun&lv=9', patch=patch); g.settle(); ok(g.f('c3_maze_in'), '云雾径：进场戏演完能走')
    g.go(0, 45); g.go(0, 37); ok(g.saw('桥断了') and g.pos()[1] > 37.5, '云雾径：走进断桥那条路，有话提醒，退回来了', g.pos())
    # 修过的老毛病：拐角处换下一个路点太早，斜着切进没有地的地方，人卡住，再点也不动（engine/actors.js _steer）
    g.go(0, 45); g.go(0, 41, r=.3); g.click(-4, 42.3); g.click(-4, 42.3); ok(abs(g.pos()[0] + 4) < 1, '云雾径：从断桥那条路往回，点左边的岔路走得过去（点两下）', g.pos())
    g.go(0, 45); g.go(-7.5, 40); g.go(-9.5, 33); g.go(0, 26.4); ok(g.f('c3_maze_calls'), '云雾径：跟着光脚印走到电话圈', g.pos()); g.go(0, 14); ok(g.js('!!game.S.seen.ch3_maze_sheep'), '云雾径：遇见纸羊', g.pos())
    E = [(-7, -1.3), (0, -4), (7, -1.3)]; n = lambda: g.f('c3f_sheep') or 0
    def sheep(i): g.go(0, 3); k = g.js('__W.txt.length'); g.go(*E[i], until=f"__W.txt.slice({k}).some(t=>/没数漏|我是四千|去打卡了/.test(t))"); g.settle(); return n()
    a = [sheep(0), sheep(2)]; ok(a == [0, 0] and g.saw('我是四千零三十二') and g.pos()[1] > 2, '云雾径：数错羊两回，羊报了号，退回岔口', (a, g.pos()))
    ok(sheep(1) == 1, '云雾径：数对第一只', n()); ok(sheep(2) == 1 and sheep(0) == 2, '云雾径：中间数错不清零', n()); ok(sheep(2) == 3 and g.pos()[1] < -7, '云雾径：数对三只，到星石边上', (n(), g.pos()))
    P = lambda r, c: ((c - 2) * 1.72, -13.6 - r * 1.72); near = lambda r, c: abs(g.pos()[0] - P(r, c)[0]) < .6 and abs(g.pos()[1] - P(r, c)[1]) < .6
    g.go(*P(0, 2), r=.5); g.go(*P(0, 1), r=.2, until="__W.saw('踩到云了')"); g.settle(); ok(g.saw('踩到云了') and near(0, 2), '云雾径：踩到假石头掉下去，回到上一块真石头', g.pos())
    for q in [(1, 2), (1, 3), (2, 3), (3, 3), (3, 2), (3, 1), (4, 1), (5, 1), (5, 2)]: g.go(*P(*q), r=.45)
    g.go(0, -24.4); ok(g.pos()[1] < -23, '云雾径：踩着真石头过了桥', g.pos()); g.go(0, -29.8); ok(g.f('c3_maze_bench'), '云雾径：三十分钟长椅', g.pos()); g.go(0, -35.6); g.settle()
    g.reload(); ok(g.f('c3f_cp') == 4 and n() == 3 and abs(g.pos()[1] + 35.6) < 6, '云雾径：关掉再「继续」，不用重数羊重踩石头', (g.f('c3f_cp'), n(), g.pos()))
    g.go(0, -39, r=.6); g.run("__fog().red&&game.S&&__W.free()", 20); g.run('0', .8); g.hold('ArrowUp', '__fog().caught>0', 12); ok(g.js('__fog().caught') == 1 and g.saw('检测到您在努力'), '云雾径：木头人，睁眼时乱动被抓', g.js('__fog()')); g.settle(); ok(g.pos()[1] > -42.5, '云雾径：木头人，被抓退回起跑线', g.pos())
    def wood(x, z):   # 钟响就停，灯灭了再走
        for _ in range(40):
            g.run('!__fog().red', 10); g.settle(); g.js('([x,z])=>{void game.eng.player.moveTo(x,z)}', [x, z]); g.run('__fog().red||!game.eng.player.path||!game.world.free()', 20); g.js('game.eng.player.stop()'); g.settle(); p = g.pos()
            if g.js('__fog().red'): continue
            if abs(p[0] - x) + abs(p[1] - z) < 1 or p[1] < -58: return True
    c0 = g.js('__fog().caught'); wood(0, -52); k = g.js('__W.txt.length'); wood(-8, -55.3); ok(g.saw('嘘了一声') and g.pos()[1] > -53, '云雾径：进错门被请出来', g.pos())
    wood(8, -52); wood(8, -55.3); g.settle(); ok(g.pos()[1] < -58 and g.js('__fog().caught') == c0, '云雾径：听钟停、灯灭走，一次没被抓就进对了门', (g.pos(), g.js('__fog()')))
    g.go(0, -63.4); ok(g.f('c3_maze_xm'), '云雾径：尽头前小满那场戏'); g.go(0, -69.4); g.hold('ArrowUp', '__W.boss', 10); ok(g.js('__W.boss') == 'boss_tangping', '云雾径：走到 boss 前', (g.js('__W.boss'), g.pos())); g.close()

def hotel(b, patch=None):
    g = Game(b, '静音楼', '&map=hotel&spawn=lobby&flags=c4_boat&ch=4&party=xiaoman,ayun&lv=12', patch=patch); g.settle(); ok(g.f('c4_lobby'), '静音楼：进场戏演完能走')
    def stage(): g.js("import('./js/maps/hotel.js').then(m=>{window.H=m.default})"); g.run('window.H?.st', 10); g.js(SNEAK)
    def sn(ox, *pts, t=60):
        for x, z in pts:
            r = g.js('([x,z,m])=>__W.sneak(x,z,m)', [ox + x, z, t]); g.settle()
            if r != 'ok': return r
        return 'ok'
    def pat(id, when):   # 等他走过去，跟到背后拍肩
        g.run(f"(q=>({when}))(__W.g('{id}'))", 60)
        for _ in range(60):
            if g.js('game.eng.near?.id') == id: g.pg.keyboard.press('e'); g.run('0', .2); g.settle(); return g.f('won:hotel:' + id)
            g.js("id=>{const q=__W.g(id),a=q.n.angle;void game.eng.player.moveTo(q.n.x-Math.sin(a)*.7,q.n.z-Math.cos(a)*.7)}", id); g.run('0', .15)
            if not g.js('__W.free()'): g.settle(); return 'caught'
    def turn(i, n, dx=-1.1): x, z = g.js('i=>[H.mb.mirrors[i].x,H.mb.mirrors[i].z]', i); return all([g.use('mirror', (x + dx, z + .3)) for _ in range(n)])
    def tries(fn, n=6):   # 被请回门口就换个时机再来，跟玩家一样；六回都不成才算过不去
        for k in range(n):
            g.run('0', .1 + 1.7 * k)
            if fn(): return True
        return False
    east = 'Math.sin(q.n.angle)>.9'; stage()
    # 一层：先故意站到管家眼前
    g.go(-34, 2); g.run('H.st.caught>0', 60); g.settle(); p = g.pos(); ok(g.js('H.st.caught') == 1 and abs(p[0] + 44) < 1 and abs(p[1] - 7.2) < 1 and g.saw('举起牌子') and g.saw('没有声音的那种'), '静音楼：被管家发现，客客气气送回门口，能重来', p)
    ok(tries(lambda: sn(-40, (7.05, 4.5), (7.05, 1.9), (2.3, 2.2)) == 'ok' and pat('g1', 'q.n.x>-36.8&&' + east) == 1) and g.js("__W.bt.join()") == 'yue_1:pre', '静音楼一层：躲在矮墙后，等他走过去拍肩，先手', (g.pos(), g.js('__W.bt')))
    def guest(): return sn(-40, (-1.8, 1.7), (-7.6, 1.7), (-7.6, -4.2)) == 'ok' and g.run("__W.g('g2').n.x>-36&&Math.sin(__W.g('g2').n.angle)>.9", 60) and sn(-40, (-2.2, -6.9)) and g.f('c4_guest')
    ok(tries(guest), '静音楼一层：溜到客房，遇见想打喷嚏的客人', g.pos())
    ok(tries(lambda: sn(-40, (-3.2, -7.9)) == 'ok' and pat('g2', 'q.n.x<-39&&q.n.x>-40.3&&' + east) == 1), '静音楼一层：走廊那位也拍肩过去'); ok(g.use('up1') and g.js('H.zone') == 'f2', '静音楼：上到二层', g.pos())
    # 二层：转镜子
    sn(0, (-2, 6.8)); g.clear(); turn(0, 2); a = g.f('hot_g1'); turn(0, 1); g.run('game.S.flags.hot_g1', 5); ok(not a and g.f('hot_g1') and g.saw('月光照到石莲'), '静音楼二层：第一面镜子转对才开栅', (a, g.f('hot_g1')))
    sn(0, (0, 3.4)); g.go(0, 1.2); ok(g.f('c4_steward'), '静音楼二层：遇见会写字的管家'); ok(tries(lambda: pat('g3', '1') == 1), '静音楼二层：转角那位拍肩过去', g.pos())
    turn(3, 1, 1.1); x = g.js('H.mb.mirrors[3].to'); g.js('dispatchEvent(new Event("pagehide"))'); g.reload(); stage(); p = g.pos()
    ok(g.f('hot_g1') and g.f('won:hotel:g3') and not g.js("__W.g('g3')") and abs(p[0]) < 10 and abs(p[1]) < 9, '静音楼二层：解到一半关掉再「继续」，还在二层，开了的栅、打发了的管家都算数', (p, g.f('hot_g1')))
    ok(turn(3, 1, 1.1) and turn(2, 2) and tries(lambda: sn(0, (8.7, -4.8), t=90) == 'ok' and g.use('mirror', (8.7, -5.3)) and round(g.js('H.mb.mirrors[1].to/Math.PI*4')) == 1), '静音楼二层：读档以后镜子还能转', (g.pos(), g.js('H.mb.mirrors.map(m=>m.to/Math.PI*4)')))
    g.run('game.S.flags.hot_g2', 5); ok(g.f('hot_g2'), '静音楼二层：月光拐三个弯，楼梯口开了', g.js('H.mb.mirrors.map(m=>m.to/Math.PI*4)'))
    ok(tries(lambda: sn(0, (8, 0), (-6, .2), (-7.4, -7.6), t=90) == 'ok' and g.use('up2') and g.js('H.zone') == 'f3'), '静音楼：上到三层', g.pos())
    # 三层：镜廊，拧发条引开两个站桩的
    g.go(40, 6.4); ok(g.f('c4_mirror'), '静音楼三层：镜廊那场戏'); g.js('game.opts.pick=1'); c = g.js('H.st.caught'); n = len(g.js('__W.bt')); sn(40, (8.4, 5.2), (8.4, 2.6)); g.go(41, 2.6); g.go(40, 0, until=f'H.st.caught>{c}'); g.run(f'H.st.caught>{c}', 10); g.settle(); g.js('game.opts.pick=0')
    ok(g.js('H.st.caught') == c + 1 and len(g.js('__W.bt')) == n + 1 and g.saw('他把牌子放下，去找地方坐了') and g.js("H.st.guards.filter(q=>q.on&&/g[56]/.test(q.id)).length") == 1, '静音楼三层：被发现以后写「不」，打赢了原地接着走', (g.js('H.st.caught'), g.js('__W.bt'), g.pos()))
    sn(40, (3, 3.3), (8.4, 2.6)); left = g.js("H.st.guards.find(q=>q.on&&/g[56]/.test(q.id))?.id"); r = g.use('ring', (47.3, 1.2)); ok(r and g.saw('五秒以后它自己响'), '静音楼三层：展品底座的发条拧得上', g.pos())
    lured = []
    def hall():
        if g.js(f"Math.abs(__W.g('{left}').n.x-40)<3") and not g.js('H.wound'): sn(40, (8.4, 2.6)); g.use('ring', (47.3, 1.2))
        sn(40, (3, 3.3), (-5.8, 3)); g.run(f"__W.g('{left}').n.x>46.5", 15); lured.append(g.js(f"__W.g('{left}').n.x") > 46.5); return sn(40, (0, -1), (0, -3.2)) == 'ok' and (g.go(40, -4.4) or 1) and g.f('c4_ledger')
    r = tries(hall); ok(any(lured), '静音楼三层：响了，把人引开', lured); ok(r, '静音楼三层：看到一墙的本子', g.pos())
    g.use('up3'); g.run('__W.boss', 60); ok(g.js('__W.boss') and g.js('H.zone') == 'top', '静音楼：走到顶楼，见到罗荃', (g.js('__W.boss'), g.js('H.zone'), g.js('game.story.current'))); g.close()

# ───────── 小游戏 ─────────
def mini(g, id): r = g.run(f"__W.now==='{id}'&&document.querySelector('.mini:not(.bye)')", 200); g.run('0', .8); return r
def over(g, id, sec=60): g.run('!__W.now', sec); g.settle(); r = g.js('__W.res.at(-1)'); return r[1] if r and r[0] == id else None
def past(g):          # 成绩单、得到东西的卡片，一张张按掉
    for _ in range(12):
        if g.js('!__W.now'): return
        g.run('0', 1); g.pg.keyboard.press('Space')
def tapkey(g, k='Space', t=.05): g.pg.keyboard.down(k); g.run('0', t); g.pg.keyboard.up(k)

def shoudao(b, patch=None):
    g = Game(b, '收到', '&map=office&flags=c0_print&ch=0', patch=patch); g.js('__W.mini()'); g.settle(); g.use('desk', settle=False); ok(mini(g, 'shoudao'), '收到：坐到工位上，群聊弹出来')
    def play(good):
        n = 0
        while n < 300 and g.run("!__W.now||document.querySelector('.sdao .go:not(.idle)')", 8):
            if g.js("!__W.now||!!document.querySelector('.sdao.hush')"): break
            tapkey(g, 'Space', .03); n += 1
            if not good and n == 6: break
        return n
    n = play(True); k = g.js("document.querySelector('.sdao .kpi b')?.textContent"); r = over(g, 'shoudao'); ok(r == {'score': 1} and k == '200' and g.js("__W.txt.includes('吃饭了吗')||__W.saw('吃饭了吗')"), '收到：条条都回，妈妈那条正好是今天第 200 条', (r, k, n))
    fast = g.f('shoudao_avg'); ok(g.f('c0_shoudao') and g.f('mini_shoudao') == 1 and fast < 700, '收到：旗标都记下了', (g.f('c0_shoudao'), fast)); g.walks('收到（玩得好）')
    g.js("void game.startScene('ch0_shoudao')"); mini(g, 'shoudao'); g.run('0', 15); ok(g.js('__W.now') == 'shoudao' and g.js("document.querySelectorAll('.sdao .m').length") == 1, '收到：完全不动，它停在第一条等人，不会乱刷'); play(False)
    r = over(g, 'shoudao', 240); ok(r == {'score': 1} and g.f('shoudao_avg') > fast * 3, '收到：学会以后撒手不管，最后也能自己收场', (r, g.f('shoudao_avg'))); g.walks('收到（撒手不管）'); g.close()

def pr(b, patch=None):
    g = Game(b, '印甲马', '&map=shop&flags=c1_eat&ch=1', patch=patch); g.js('__W.mini()'); g.settle(); g.go(7.3, 1.4); g.run('0', .5); g.pg.keyboard.press('e'); ok(mini(g, 'print'), '印甲马：走到案台前，小满递过刷子，开始印', g.js('game.eng.near?.id'))
    nxt = "document.querySelector('.prt .btn')?.style.visibility!=='hidden'"
    def keys():   # 纯键盘：先走到左上角，再一行一行推
        P = g.pg.keyboard.press
        for _ in range(9): P('ArrowLeft')
        for _ in range(14): P('ArrowUp')
        for row in range(14):
            for _ in range(8): P('ArrowRight' if row % 2 == 0 else 'ArrowLeft')
            P('ArrowDown'); g.run('0', .03)
    g.pg.keyboard.press('Space'); g.run('0', .3); ok('上墨' in g.js("document.querySelector('.prt .say').textContent"), '印甲马：一下没推就按确认，不会跳过上墨')
    for what in ('盖纸', '揭'): keys(); g.run(nxt, 3); ok(g.js(nxt) and g.js("document.querySelector('.prt .btn').textContent") == what, f'印甲马：键盘推匀了，出现「{what}」'); g.pg.keyboard.press('Space'); g.run('0', .5)
    for _ in range(8): tapkey(g, 'ArrowUp', .1)
    r = over(g, 'print'); ok(r and r['score'] > .72 and r['plate'] == 'kailu', '印甲马：纯键盘印成一张', r); ok(g.js("game.S.jiama.owned.kailu===1&&game.S.jiama.equipped.zhouyi.includes('kailu')&&game.S.flags.c1_print===1&&game.S.party.some(p=>p.id==='xiaoman')"), '印甲马：开路到手、带上了，小满入队', g.js('JSON.stringify([game.S.jiama,game.S.flags.c1_print])')); g.walks('印甲马（键盘）')
    # 从邮包里再印：鼠标胡乱描，墨糊成一团
    def bag(scrub):
        g.js("Object.assign(game.S.inv,{mianzhi:1,songyan:1})"); n0 = g.js('game.S.jiama.owned.kailu'); g.fast(False); g.pg.keyboard.press('2'); g.run("document.querySelector('.menu')", 5); g.run('0', .8)
        for t in ('开路', '印一张'):
            if not g.btn('.menu button', t): return None
            g.run('0', .5)
        mini(g, 'print'); W = g.js("(()=>{const r=document.querySelector('.prt canvas').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()"); m = g.pg.mouse
        for st in (0, 1): scrub(m, W, st); g.run(nxt, 2); g.js("document.querySelector('.prt .btn').click()") if not g.js(nxt) else m.click(*g.js("(()=>{const r=document.querySelector('.prt .btn').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")); g.run('0', .5)
        m.move(W[0] + W[2] / 2, W[1] + W[3] * .9); m.down(); m.move(W[0] + W[2] / 2, W[1], steps=12); m.up(); r = over(g, 'print'); g.fast(False); 
        for _ in range(4):
            g.pg.keyboard.press('Escape'); g.run('__W.free()', 2)
            if g.js('__W.free()'): break
        g.fast(True); return r, g.js('game.S.jiama.owned.kailu') - n0, g.js("(game.S.inv.mianzhi||0)+(game.S.inv.songyan||0)")
    def rows(m, W, reps, hi=1.0):
        m.move(W[0] + W[2] * .08, W[1] + W[3] * .07); m.down()
        for i in range(16):
            for k in range(reps): m.move(W[0] + W[2] * (.92 if (i * reps + k) % 2 == 0 else .08), W[1] + W[3] * (.07 + .86 * hi * i / 15), steps=2)
        m.up()
    a = bag(lambda m, W, st: rows(m, W, (1, 3)[st])); ok(a and a[0]['score'] >= .9 and list(a[1:]) == [2, 0], '印甲马（邮包里）：鼠标推得匀、不贪多，多揭下来一张，料用掉一份', a)
    a = bag(lambda m, W, st: rows(m, W, 9 if st == 0 else 1, 1 if st == 0 else .97)); ok(a and a[0] and a[0]['score'] < .9 and list(a[1:]) == [1, 0], '印甲马（邮包里）：墨上得太厚，花了也算一张，料照扣', a); g.walks('印甲马（乱来）'); g.close()

def akun(b, patch=None):
    g = Game(b, '阿坤', '&map=oldtown&spawn=akun_night&flags=c1_boss,c1_print&ch=1&party=xiaoman&lv=4', (480, 270), patch); g.js('__W.mini()'); st0 = g.js('game.eng.lights.lampFactor')
    def play(good):
        g.run("__W.now==='akun'", 200); g.js('__W.t0=0'); g.run('__W.t0', 20); N = g.js("import('./js/ui/mini/akun.js').then(m=>{const c=m.chart(game);return {n:c.notes.map(n=>[n.t,n.lane,!!n.rest]),end:c.end}})")
        if good:
            for t, lane, rest in N['n']:
                if rest: continue
                g.run(f'__V.now-__W.t0>={t * 1000 - 12}', 30); g.pg.keyboard.press('j' if lane else 'f')
        else:
            g.run(f"__V.now-__W.t0>{N['end'] * 450}", 90); n = 0     # 前半首一下不打，后半首两边乱敲
            while g.js(f"__V.now-__W.t0<{N['end'] * 960}&&__W.now==='akun'"): g.pg.keyboard.press('fj'[n % 2]); n += 1; g.run('0', .13)
        rests = sum(1 for q in N['n'] if q[2]); return over(g, 'akun', 90), rests
    r, k = play(True); ok(r and r['score'] > .9 and r['filled'] == 0, '阿坤：照着打，几乎全准，空的那几下都忍住了', (r, k)); ok(g.f('c1_song') and g.f('song') and 'stamp_akun' in g.js('game.S.stamps') and g.f('mini_akun') > .9, '阿坤：歌唱完，歌名、邮票、旗标都有'); g.walks('阿坤（玩得好）'); L1 = g.js('game.eng.lights.lampFactor')
    g.js("void game.startScene('ch1_letter')"); r, k = play(False); ok(r and r['score'] < .6 and r['filled'] >= 1, '阿坤：半首不动、半首乱敲，也唱得完，分数低、记得填了空', (r, k)); ok(abs((g.js('game.eng.lights.lampFactor') or 1) - (L1 or 1)) < .05, '阿坤：唱砸了，街灯也还回原来的亮度', (st0, L1, g.js('game.eng.lights.lampFactor'))); g.walks('阿坤（乱敲）'); g.close()

# 阿木那四关要的手：按走带时间排好按键（虚拟时间里每一下都准）；W.see 记下画布上写了什么字、贴了几张谱
AMU = r"""()=>{const W=window.__W,K=['KeyF','KeyJ','Space'],KY=['f','j',' ']
 W.key=l=>dispatchEvent(new KeyboardEvent('keydown',{key:KY[l],code:K[l],bubbles:true,cancelable:true}))
 W.off=()=>{(W.ids||[]).forEach(clearTimeout);W.ids=[]}
 W.at=(t,f)=>{const d=(t-game.amu.t)*1000;if(d>0)W.ids.push(setTimeout(f,d))}
 W.auto=(how='')=>{W.off();const s=game.amu.shift||0;game.amu.level.J.notes.forEach((n,i)=>{const e=how==='rough'?((i*37)%100-50)/1000:0,l=how==='wrong'&&i%2?(n.lane+1)%3:n.lane;if(!n.st)W.at(n.t+s+e,()=>W.key(l))})}
 W.mash=()=>{W.off();const end=game.amu.level.end;let i=0;for(let t=game.amu.t+.2;t<end;t+=.13)W.at(t,()=>W.key(i++%3))}
 const P=CanvasRenderingContext2D.prototype,ft=P.fillText,di=P.drawImage;W.see={t:new Set(),im:0};P.fillText=function(s,...a){if(this.canvas.classList.contains('cv'))W.see.t.add(String(s));return ft.call(this,s,...a)};P.drawImage=function(c,...a){if(this.canvas.classList.contains('cv')&&c.width<c.height*3&&c.width>c.height*1.3)W.see.im++;return di.call(this,c,...a)}
 W.look=()=>{const r=[[...W.see.t],W.see.im];W.see.t.clear();W.see.im=0;return r}
 const e=game.eng,sp=e.step.bind(e);let k=0;e.step=(d,r)=>{if(++k%6===0)sp(d,r)}}"""
class Amu(Game):
    """直接开 ?play=amu，跟她点开链接一样（不快进）"""
    def open(s, q=''): s.flags = 'shot=1&q=low'; super().open(q)
    def v(s, x): return s.btn(f'.amu [data-v="{x}"]')
    def on(s, id): return s.run(f"game.amu?.level?.id==='{id}'&&game.amu.mode==='play'", 30)
    def to(s, t): return s.run(f'game.amu.t>={t}', 200)
    def cal(s, off): s.on('cal'); s.js("o=>{__W.off();game.amu.level.beats.forEach((b,i)=>__W.at(b+(Array.isArray(o)?o[i%o.length]:o),()=>__W.key(1)))}", off); s.run("document.querySelector('.amu .pp')", 20); s.run('0', .6)
    def over(s): s.run("document.querySelector('.amu .rs')", 200); s.run('0', .8); return s.js("(()=>{const o={},r=document.querySelector('.amu .rs');if(!r)return null;const n=[...r.querySelectorAll('.r1 b')].map(b=>+b.textContent);return {acc:parseInt(r.querySelector('.big').textContent),p:n[0],g:n[1],m:n[2],t:r.textContent}})()")

def amu(b, patch=None):
    g = Amu(b, '阿木', '&play=amu', (412, 860), patch); g.js(AMU); busy = "!!document.querySelector('.mini.ak:not(.bye)')"
    for _ in range(40):
        if g.run("document.querySelector('.amu .mn')", 1): break
        g.pg.keyboard.press('Space')
    g.run('0', .5)   # 刚冒出来的头三分之一秒点了不算（怕点着台词顺手点进一关）
    ok(g.js("document.querySelectorAll('.amu .lv').length") == 4 and not g.js(busy), '阿木：打开就到选关，四关都在；没在打的时候可以换新版')
    # 对拍
    g.v('echo'); g.cal([.0, .2, -.15, .3]); ok(g.saw('没对上'), '阿木：对拍打得乱，请她再来一回')
    # 先跳过、再从选关页重新对（用手指点）：得出来的数不许被“没对过拍先减 25 毫秒”带偏
    g.v('skip'); g.on('echo'); g.pg.keyboard.press('Escape'); g.run('0', 1); g.v('quit'); g.run('0', .5); g.v('cal'); g.js("()=>{const k=__W.key;__W.key=()=>document.querySelector('.amu').dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch',clientX:90,clientY:700,bubbles:true,cancelable:true}));__W.k0=k}"); g.cal(.06); g.js('()=>{__W.key=__W.k0}'); ok(abs((g.js('game.amu.shift') or 0) - .06) < .003, '阿木：跳过对拍以后用手指重新对，不差那 25 毫秒', g.js('game.amu.shift')); g.v('re'); g.cal(.06); ok(abs((g.js('game.amu.shift') or 0) - .06) < .003, '阿木：每下晚 60 毫秒，对拍得出 60 毫秒', g.js('game.amu.shift')); g.v('ok'); g.run('0', .5)
    J = g.js("""async()=>{const {Judge:J}=await import(new URL('js/ui/mini/amu_core.js',document.baseURI).href),N=[{t:1,lane:0},{t:1.156,lane:1},{t:2,lane:0}],o={shift:0,wrongOk:true};let a=new J(N,o);a.press(0,1.1);a.press(1,1.156);a.press(0,2);const s=a.stat();a=new J(N,o);a.press(1,.99);a.press(0,1.03);const w=a.stat();a=new J(N,o);a.sweep(1.2);a.press(0,1.05);const v=a.stat();a=new J(N,{});for(let i=0;i<9;i++)a._track(.08);a.press(0,1.08);return [[s.perfect,s.miss,s.wrong,s.extra],[w.perfect,w.wrong,w.extra],[v.good,v.extra],Math.round(a.stat().bias*1000)]}""")
    ok(J[0] == [2, 1, 0, 0] and J[1] == [1, 0, 1] and J[2] == [1, 0] and abs(J[3]) < 5, '阿木：晚一下只算漏一下、打错马上改对还给分、掉帧先记的漏能收回、没对拍时延迟不算成“拖”', J)
    g.v('echo')
    # 一：他一句你一句
    g.on('echo'); g.js("__W.auto()"); P = g.js("game.amu.level.plan.P.map(p=>({c:p.call,t:p.turn,s:p.show,e:p.end,n:p.notes.length}))"); ok(g.js(busy) and len(P) == 10 and P[0]['n'] <= 5 and max(p['n'] for p in P) >= 13, '阿木一：十句，从五下长到十几下', [p['n'] for p in P])
    seen = []
    for p in P[:6]: g.to(p['c'] + .1); g.js('__W.look()'); g.to(p['t'] - .4); seen += g.js('__W.look()')[0]
    ok(not {'咚', '哒', '拍'} & set(seen) and '听' in seen, '阿木一：他打的时候，屏幕上没写打的是哪面鼓', seen); g.to(P[5]['s'] + .5); ok({'咚', '哒', '拍', '他', '你'} <= set(g.js('__W.look()')[0]), '阿木一：还完一句，两行对比亮出来')
    r = g.over(); ok(r and r['acc'] == 100 and r['m'] == 0 and '一个不差' in r['t'], '阿木一：照原样还，全准', r); ok('60' not in r['t'] and '不抢不拖' in r['t'], '阿木一：手机的延迟没算到她头上', r)
    g.v('again'); g.on('echo'); g.js("__W.auto('wrong')"); g.to(P[2]['t'] + .6); g.js('__W.off()'); g.pg.keyboard.press('Escape'); g.run('0', 1); t = g.js('game.amu.t'); g.run('0', 5); ok(g.js("game.amu.mode") == 'pause' and g.js('game.amu.t') == t, '阿木一：按暂停就真停'); g.v('go'); g.on('echo')
    ok(g.js('game.amu.t') < P[2]['c'], '阿木一：接着打，从这一句开头重来', (g.js('game.amu.t'), P[2])); g.js("__W.auto('wrong')"); r = g.over(); ok(r and '打错鼓' in r['t'] and 45 < r['acc'] < 75, '阿木一：一半打错鼓，节奏对也只给一点分，能打完', r); g.v('menu')
    # 二：各打各的
    g.run('0', .5); g.v('poly'); g.on('poly'); g.js("__W.auto()"); S = g.js("game.amu.level.plan.S.map(s=>[s.id,s.play,s.dark,s.end])"); ok([s[0] for s in S] == ['3:2', '4:3', '3:4', '5:4', 'mix'], '阿木二：三对二、四对三、换边、五对四、来回换')
    r = g.over(); ok(r and r['acc'] == 100, '阿木二：照着打全准', r); g.v('again'); g.on('poly'); g.js('__W.mash()'); r = g.over(); ok(r and r['acc'] < 50, '阿木二：乱敲能打完，分数低', r); g.v('menu')
    # 三：夜市
    def big(id):
        q = g.js("(()=>{const p=game.amu.level.plan;return p.big.map(r=>[r.t,r.back])})()")[-1]; g.to(q[0] + .55); g.js('__W.look()'); g.to(q[1] - .02); a = g.js('__W.look()'); ok(a[1] == 0 and not [x for x in a[0] if x.strip()], f'阿木{id}：大空里没有谱、没有字，第一下不提前露面', a); return q
    g.run('0', .5); g.v('night'); g.on('night'); so = g.js('game.amu.level.plan.solo'); g.js("__W.auto()"); L = so['rec'][1] - so['rec'][0]
    ok(g.js("(()=>{const l=[-9,-9,-9];let p=[-9,-1];return game.amu.level.J.notes.every(n=>{const a=n.t-l[n.lane]>=.109,b=n.t-p[0]<.002||n.lane===p[1]||n.t-p[0]>=.074;l[n.lane]=n.t;p=[n.t,n.lane];return a&&b})})()"), '阿木三：两个拇指打得到（同手 ≥110 毫秒，左右 ≥75 毫秒）')
    g.js("r=>{for(const[t,l]of[[.5,0],[1.25,1],[3,2]])__W.at(r+t+.06,()=>__W.key(l));__W.at(r+0.02,()=>__W.key(0))}", so['rec'][0]); g.to(so['loop'][0] + .5); H = g.js("game.amu.level.rec.map(h=>[h.lane,+h.p.toFixed(3)])"); C = g.js("a=>game.amu.deck.cues.filter(c=>c.far>.4&&c.v===2).map(c=>+(c.t-a).toFixed(3))", so['loop'][0])
    ok(H == [[0, 0], [0, .5], [1, 1.25], [2, 3]] and len(C) == round((so['loop'][1] - so['loop'][0]) / L) and abs(C[0] - 3) < .002 and abs(C[1] - 3 - L) < .002, '阿木三：随便打的录下来了，按小节位置循环放', (H, C))
    big('三'); r = g.over(); ok(r and r['acc'] >= 99 and '正正好好' in r['t'] and '这面鼓，你留着吧' in r['t'] and '留了 4 下' in r['t'], '阿木三：照着打全准，大空进得准，有那句特别的', r)
    g.v('again'); g.on('night'); g.js('__W.off()'); g.to(so['loop'][0] + .3); ok(g.js("game.amu.deck.cues.filter(c=>c.fill).length") > 10 and g.js('game.amu.level.rec.length') == 0, '阿木三：玩花一下没打，阿木垫上'); r = g.over(); ok(r and r['acc'] == 0 and r['p'] == 0 and '没动手' in r['t'], '阿木三：整首不动也能完', r); g.v('menu')
    # 四：起风。中途切走再回来
    g.run('0', .5); g.v('wind'); g.on('wind'); g.js("__W.auto('rough')"); g.to(40); g.js("()=>{__W.off();Object.defineProperty(document,'hidden',{configurable:true,get:()=>!!__W.hid});__W.hid=1;document.dispatchEvent(new Event('visibilitychange'))}"); t = g.js('game.amu.t'); g.run('0', 20); g.js("()=>{__W.hid=0;document.dispatchEvent(new Event('visibilitychange'))}"); g.run('0', 1)
    ok(g.js('game.amu.mode') == 'pause' and g.js('game.amu.t') == t, '阿木四：切走就停，回来还在原处', (t, g.js('game.amu.t'))); g.js('()=>{__W.hid=1}'); g.v('go'); g.run('0', 4); ok(g.js('game.amu.mode') == 'pause', '阿木四：点了接着打又马上切走，不会在后台自己打下去'); g.js('()=>{__W.hid=0}'); t = g.js('game.amu.t'); g.v('go'); g.on('wind'); ok(t - 3.5 < g.js('game.amu.t') < t - 1.5, '阿木四：接着打，往回倒两秒', g.js('game.amu.t')); g.js("__W.auto('rough')"); big('四'); r = g.over(); ok(r and r['m'] <= 3 and 70 < r['acc'] < 100, '阿木四：打得有点毛，几乎不漏，准和好分得开', r)
    g.v('again'); g.on('wind'); g.js('()=>{history.back()}'); g.pg.wait_for_timeout(300); g.run('0', 1); ok(g.js('game.amu?.mode') == 'pause', '阿木四：正打着按手机的返回键，只是暂停'); g.v('go'); g.on('wind'); g.js('__W.mash()'); r = g.over(); ok(r and r['acc'] < 45, '阿木四：乱敲能打完，分数低', r); g.v('menu'); g.run('0', .6)
    ok(g.js("[...document.querySelectorAll('.amu .lv em')].length") == 4 and not g.js(busy), '阿木：选关那里记着每关最好的一回'); 
    try: g.v('leave'); g.run('0', 3)
    except Exception: pass                                       # 一点就换页，手里的 evaluate 会断
    g.pg.wait_for_url(lambda u: 'play=' not in u, timeout=20000); ok(True, '阿木：能去玩整个游戏'); g.close()

def ride(b, patch=None):
    g = Game(b, '骑车', '&map=erhai_road&flags=c2_market&ch=2&party=xiaoman,ayun&lv=5', patch=patch); g.js('__W.mini()'); card = lambda: g.run("document.querySelector('.ridecard')||!__W.now", 260)
    mini(g, 'ride1'); ok(g.run("game.ride&&game.ride.s>3", 30), '骑车：进图就上车开跑'); m0 = g.js('game.S.money'); held = set()
    for _ in range(1200):                                        # 只用方向键和空格：追票、躲坑、见人打铃
        s = g.js("(()=>{const r=game.ride;return r&&!r.ended?{d:r.d,s:r.s,p:r.peek()}:null})()")
        if not s: break
        want, best = 0, 99
        for q in s['p']:
            if q['t'] in ('it', 'hat') and .5 < q['dx'] < best: want, best = q['d'], q['dx']
        ring = False
        for q in s['p']:
            if 0 < q['dx'] < 7 and not q.get('clr'):
                if q['t'] == 'pud' and abs(q['d'] - want) < 1: want = q['d'] + (-1.4 if q['d'] > 0 else 1.4)
                if q['t'] in ('dog', 'self', 'duck', 'stu'): ring = True
        e = want - s['d']; k = {'ArrowRight'} | ({'ArrowDown'} if e > .2 else {'ArrowUp'} if e < -.2 else set())
        for x in held - k: g.pg.keyboard.up(x)
        for x in k - held: g.pg.keyboard.down(x)
        held = k
        if ring: g.pg.keyboard.press('Space')
        g.run('0', .2)
    for x in held: g.pg.keyboard.up(x)
    card(); t = g.js("document.querySelector('.ridecard')?.textContent||''"); past(g); r = over(g, 'ride1'); ok(r and r['score'] > .3 and '骑行单' in t, '骑车：纯键盘骑到大青树，出成绩单', (r, t[:80]))
    good = g.f('ride_best'); ok(g.f('c2_ride') and g.f('c2_stop') is not None and 'stamp_fenghuolun' in g.js('game.S.stamps') and good > 0 and g.js('game.S.money') - m0 >= r['money'] > 0, '骑车：邮票、旗标、最好成绩、捡的钱都到账', (g.f('c2_ride'), good, g.js('game.S.money'), r)); g.walks('骑车（玩得好）')
    def again(): g.js("void game.gotoMap('erhai_road','stop')"); g.run("game.S.map==='erhai_road'&&__W.free()", 60); g.use('trike', settle=False); ok(mini(g, 'ride1'), '骑车：回大青树，上车选「从南门再骑一趟」')
    again(); card(); past(g); r2 = over(g, 'ride1'); ok(r2 and r2['score'] < r['score'] and g.f('ride_best') == good, '骑车：全程不碰，车也自己到站，不冲掉最好成绩', (r2, g.f('ride_best'))); g.walks('骑车（不动）')
    again(); g.run('0', 3); m1 = g.js('game.S.money'); g.pg.keyboard.press('Escape'); g.run("document.querySelector('.choice .op')", 5); g.run('0', .5); g.pg.keyboard.press('2'); g.run('0', .5); past(g); r3 = over(g, 'ride1'); ok(r3 and r3['money'] == 0 and g.js('game.S.money') == m1 and g.f('ride_best') == good, '骑车：半路选「直接到大青树」，不给钱也不改成绩', r3); g.walks('骑车（跳过）'); g.close()

def wipe(b, patch=None):
    Q = '&map=office&spawn=day&flags=c5_win&ch=5'; g = Game(b, '擦白板', Q, patch=patch); g.settle(); m = g.pg.mouse; alive = "!!document.querySelector('.mini canvas')"
    for how in ('乱蹭', '擦干净'):
        if how == '擦干净': g.open(Q); g.settle()
        g.fast(False); g.use('wipe', settle=False)
        ok(g.run(alive, 20), f'擦白板（{how}）：走到白板前，擦得起来', g.js('game.eng.near?.id')); g.run('0', 1)
        W = g.js("(()=>{const r=document.querySelector('.mini canvas').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()"); X = lambda x: W[0] + x / 660 * W[2]; Y = lambda y: W[1] + y / 427 * W[3]
        if how == '乱蹭': g.run('0', 20); ok(g.js(alive) and not g.f('c5_wiped'), '擦白板：不动就一直等着，不会自己擦掉')
        m.move(X(300), Y(220)); m.down(); n = 0
        while n < 300 and g.js(alive + '&&!game.S.flags.c5_wiped'):
            if how == '擦干净': m.move(X(630 if n % 2 == 0 else 300), Y(214 + (n * 7) % 46), steps=4)
            else: m.move(X(310 + 14 * (n % 2)), Y(225))
            g.run('0', .1); n += 1
        m.up(); g.run('game.S.flags.c5_wiped', 15); g.fast(True); g.tapon(); ok(g.f('c5_wiped') and not g.js(alive) and g.js("game.S.quests.q5_wipe==='完成'"), f'擦白板（{how}）：收得了场，旗标记下', (g.f('c5_wiped'), n)); g.walks(f'擦白板（{how}）')
    g.close()

def letter(b, patch=None):
    g = Game(b, '给一年后', '&map=shop&spawn=future&flags=c5_win,c5_wiped,c1_print&ch=5', patch=patch); g.js('__W.mini()')
    for how in ('写了', '不写'):
        g.settle(); g.clear(); g.js('__W.keep=1;game.S.future=null'); g.js("void game.startScene('ch5_you')"); mini(g, 'futureletter'); K = g.pg.keyboard
        btn = lambda t: g.btn('.fut button', t); btn('封上'); g.run('0', .4); ok(g.saw('信纸还是白的') and g.js('__W.now'), f'给一年后（{how}）：白纸封不上，有提示')
        if how == '写了':
            g.pg.click('.fut textarea'); K.insert_text('今天吃了米线，风停了。'); g.pg.click('.fut input'); K.insert_text('周一'); btn('封上'); g.run("document.querySelector('.fut .ev')", 5); g.run('0', .5)
            tapkey(g, 'Space', .4); g.run('0', 1); ok(not g.js("!!document.querySelector('.fut .ev.sealed')") and '按住' in g.js("document.querySelector('.fut .hint').textContent"), '给一年后：蜡没滴够就松手，不会封上'); tapkey(g, 'Space', 2.2); g.run('0', .5)
            K.press('Space'); g.run("document.querySelector('.fut .ev.sealed')", 3); g.run('0', 1); K.press('Space'); g.run("document.querySelector('.fut .ev.marked')", 3); g.run('0', 1.2); t = g.js("document.querySelector('.fut .hint').textContent"); K.press('Space'); g.run('!__W.now', 5)
            F = g.js('game.S.future'); D = g.js("JSON.parse(localStorage.getItem('dengfengting.save.auto')).future"); ok(F and F['text'] == '今天吃了米线，风停了。' and F['name'] == '周一' and D == F and 364 < (F['openAt'] - F['date']) / 864e5 < 367 and '寄出了' in t, '给一年后：信、落款、一年后的日子都存进了存档', (F, D, t))
        else: btn('不写了'); g.run('!__W.now', 5); ok(not g.js('game.S.future') and g.js('__W.res.at(-1)[1].score') == 0, '给一年后：选「不写了」，不存空信', g.js('game.S.future'))
        for _ in range(60):
            if g.js("game.mode==='title'"): break
            K.press('Space'); g.run("game.mode==='title'", 1)
        ok(g.js("game.mode==='title'") and g.f('c5_you'), f'给一年后（{how}）：戏演完回到标题', g.js('[game.mode,game.story.current]')); 
        if how == '写了': r = g.reload(); ok(r and g.js('game.S.map') == 'shop' and g.js('!!game.S.future'), '给一年后：再点「继续」回到铺子，信还在', g.js('[game.S.map,game.S.future]')); g.js('__W.mini()'); g.walks('给一年后')
    g.close()

def zharan(b, patch=None):
    g = Game(b, '扎染', '&map=zhoucheng&flags=c2_tie,c2_done,c2_ride,c2_stop&ch=2&party=xiaoman,ayun', patch=patch); g.js('__W.mini()'); g.settle()
    def play(good):
        q = g.js("__W.it('zharan')"); g.js('q=>game.eng.player.teleport(q[0],q[1]+1,"n")', q); g.run("game.eng.near?.id==='zharan'", 3); g.run('0', .5); g.pg.keyboard.press('e'); mini(g, 'zharan'); K = g.pg.keyboard
        if good: K.press('ArrowRight'); g.run('0', .2)
        K.press('Space'); g.run("document.querySelector('.dyew .bt0 p')", 3); g.run('0', .3); tapkey(g, 'Space', 9 if good else .7); g.run("[...document.querySelectorAll('.dyew .bt0 button')].length", 10)
        for i in range(4 if good else 1): g.run("[...document.querySelectorAll('.dyew .bt0 button')].length", 10); g.run('0', .2); K.press('Space'); g.run('0', .5)
        g.run("document.querySelectorAll('.dyew .bt0 button').length===2", 10); g.run('0', .2); K.press('ArrowRight'); g.run('0', .1); K.press('Space'); g.run('0', .3)
        for _ in range(12):
            K.press('Space'); g.run('0', .4)
            if g.js("[...document.querySelectorAll('.dyew .bt0 button')].some(b=>b.textContent==='挂起来')"): break
        g.run("[...document.querySelectorAll('.dyew .bt0 button')].some(b=>b.textContent==='挂起来')", 8); g.run('0', .2); K.press('Space'); r = over(g, 'zharan'); g.fast(True); return r
    r = play(True); ok(r and r['rec']['d'] == 4 and r['rec']['t'] > .85 and len(g.js('game.S.cloths')) == 1 and g.f('cloth_n') == 1, '扎染：纯键盘挑花样、勒紧、浸四道、拆线，布进了图鉴', r); g.walks('扎染（玩得好）')
    r = play(False); ok(r and r['rec']['d'] == 1 and r['rec']['t'] < .4 and len(g.js('game.S.cloths')) == 2, '扎染：松手太早、只浸一道，也算一块布', r); g.walks('扎染（乱来）'); g.close()

SEG = [wind, dye, fog, hotel, shoudao, pr, akun, amu, ride, wipe, letter, zharan]
# 改坏验证：BREAK=1 python3 tools/test/puzzle.py fog dye letter —— 只在内存里改源码，这几段应该变红
BREAK = {'fog': {'js/engine/actors.js': [('this.eng.nav.los(this, this.path[1])', 'true')]},                                  # 拐角又切早了
         'dye': {'js/maps/_maze_logic.js': [('air: c => (c.wet ? { ...c, v: Math.min(c.v + 1, AIR_MAX), wet: false }', 'air: c => (c.wet ? { ...c, wet: false }')]},   # 晾了不加深
         'letter': {'js/ui/mini/futureletter.js': [('putFuture({ text: ta.value.trim()', 'void ({ text: ta.value.trim()')]}}                                                              # 信没存
if __name__ == '__main__':
    T0 = time.time(); want = sys.argv[1:]
    with Server(), sync_playwright() as p:
        b = p.chromium.launch(args=ARGS)
        for fn in SEG:
            if want and fn.__name__ not in want: continue
            t = time.time()
            try: fn(b, BREAK.get(fn.__name__) if os.environ.get('BREAK') else None)
            except Exception as e: import traceback; ok(False, f'{fn.__name__} 没跑完', [(f.name, f.lineno) for f in traceback.extract_tb(e.__traceback__) if 'puzzle' in f.filename] + [str(e)[:300]])
            finally:
                for c in b.contexts: c.close()
            print(f'  （{fn.__name__} {time.time() - t:.0f} 秒）', flush=True)
        b.close()
    print(f'通过 {len(OK)} 失败 {len(NG)}' + (f'　已知问题 {len(KNOWN)}' if KNOWN else '') + f'　用时 {time.time() - T0:.0f} 秒'); sys.exit(1 if NG else 0)
