# 来回换图两轮以后，再换两轮：这两轮里新分配、到最后还没放掉的 JS 内存是谁的。python3 tools/qa/heap.py 端口 [图,图] [热身轮] [计量轮]
import sys,collections
from playwright.sync_api import sync_playwright
A=sys.argv; PORT=A[1]; MAPS=A[2].split(',') if len(A)>2 else ['pier','shop','oldtown','cangshan']; W=int(A[3]) if len(A)>3 else 2; N=int(A[4]) if len(A)>4 else 2
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio']); c=b.new_context(viewport={'width':390,'height':700}); g=c.new_page(); g.set_default_timeout(170000)
    g.goto(f'http://localhost:{PORT}/index.html?q=low&fast=1&shot=1&ch=5&flags=c1_start,c1_print,c1_song,c1_done,c2_done,c3_done,c4_done&map=oldtown'); g.wait_for_function("window.game&&game.eng&&!!game.eng.map&&game.mode==='explore'")
    s=c.new_cdp_session(g); s.send('HeapProfiler.enable')
    def rnd(k):
        for m in MAPS:
            g.evaluate(f"()=>{{game.story.abort?.();void game.gotoMap('{m}')}}"); g.wait_for_function(f"game.eng.map?.id==='{m}'&&!game.eng._loading",timeout=170000); g.wait_for_timeout(3500)
        for _ in range(3): s.send('HeapProfiler.collectGarbage')
        u=s.send('Runtime.getHeapUsage'); print(k,round(u['usedSize']/1e6,2),'MB 缓冲',round(u.get('backingStorageSize',0)/1e6,1),flush=True)
    for i in range(W): rnd('热身')
    s.send('HeapProfiler.startSampling',{'samplingInterval':4096,'includeObjectsCollectedByMajorGC':False,'includeObjectsCollectedByMinorGC':False})
    for i in range(N): rnd('计量')
    P=s.send('HeapProfiler.stopSampling')['profile']; b.close()
C=collections.Counter()
def walk(n,st):
    f=n['callFrame']; st=st+[f"{f['functionName'] or '?'}@{f['url'].split('/js/')[-1].split('/')[-1]}:{f['lineNumber']+1}"]
    z=sum(o['size']*o['count'] if 'count' in o else o['size'] for o in n.get('selfSize') and [] or [])
    if n['selfSize']: C[' < '.join(st[::-1][:7])]+=n['selfSize']
    for ch in n['children']: walk(ch,st)
walk(P['head'],[])
print('合计',round(sum(C.values())/1e6,2),'MB')
for k,v in C.most_common(30): print(round(v/1024),'K',k[:330])
