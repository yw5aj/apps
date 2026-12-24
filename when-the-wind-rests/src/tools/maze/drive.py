"""给 shot.py 的脚本用：真按键走路。exec(open('tools/maze/drive.py').read())"""
import json
def st(pg): return pg.evaluate("({x:+game.eng.player.x.toFixed(2),z:+game.eng.player.z.toFixed(2),mode:game.mode,story:game.story.running||null,free:game.world.free(),f:game.S.flags,near:game.eng.near?.id,map:game.S.map})")
def tick(pg, n=6, dt=1/30): pg.evaluate(f"(()=>{{for(let i=0;i<{n};i++)game.eng.step({dt},false)}})()"); pg.wait_for_timeout(4)
def hold(pg, keys, cond, limit=400, run=True):
    """按住方向键直到 cond(js 表达式) 为真。返回走了多少帧，-1=超时"""
    ks = list(keys) + (['Shift'] if run else [])
    down = False; n = 0
    while n < limit * 6:
        s = pg.evaluate("({c:!!(" + cond + "),free:game.world.free()})")
        if s['c']: break
        if s['free'] and not down: [pg.keyboard.down(k) for k in ks]; down = True
        if not s['free'] and down: [pg.keyboard.up(k) for k in ks]; down = False
        tick(pg, 6 if s['free'] else 2); n += 6
        if not s['free']: pg.wait_for_timeout(25)
    if down: [pg.keyboard.up(k) for k in ks]
    return n if n < limit * 6 else -1
def settle(pg, limit=600):
    for i in range(limit):
        if pg.evaluate("game.world.free()&&game.mode==='explore'"): return True
        tick(pg, 2); pg.wait_for_timeout(30)
    return False
def go(pg, x, z, limit=300):
    """寻路走到 (x,z)（等于点地面）"""
    settle(pg); pg.evaluate(f"void game.eng.player.moveTo({x},{z},{{run:true}})")
    for i in range(limit):
        tick(pg, 6); s = st(pg)
        if not s['free']: settle(pg); return st(pg)
        if not pg.evaluate("!!game.eng.player.path"): break
    return st(pg)
def act(pg): pg.keyboard.press('e'); pg.wait_for_timeout(40); settle(pg)
