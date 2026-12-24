"""快进跑剧情： python3 flow.py 'url参数' [秒]。打印经过的场景/旗标/地图"""
import sys,time
exec(open('/home/claude/apps/when-the-wind-rests/src/tools/maps/snap.py').read().split('    t0 = time.time()')[0].replace("sys.argv[1]","'x'")+"""
    pg=open_(sys.argv[1]+'&fast=1&autoplay=1&shot=1','d','low'); pg.evaluate('()=>{setInterval(()=>game.eng.step(1/15,false),40)}'); t=time.time(); last=None
    T=float(sys.argv[2]) if len(sys.argv)>2 else 60; END=sys.argv[3] if len(sys.argv)>3 else None
    while time.time()-t<T:
        s=pg.evaluate("()=>{const g=game;const p=g.eng.player;return JSON.stringify([g.S.map,g.mode,g.story.running?g.story.current:'-',+p.x.toFixed(1),+p.z.toFixed(1),Object.keys(g.S.seen).slice(-3)])}")
        if s!=last: print(round(time.time()-t,1),s); last=s
        for a in sys.argv[4:]:
            pass
        if END and pg.evaluate(END): print('到达',END); break
        pg.wait_for_timeout(400)
    b.close()
    for l in dict.fromkeys(logs): print(l)
""")
