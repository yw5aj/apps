"""各轨配比：python3 tools/audio/stems.py [id...]  输出每轨 [响度, 相对最响旋律轨, 发声占比]"""
import sys,threading,http.server
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory='/home/claude/apps/when-the-wind-rests/src/site',**k)
    def log_message(s,*a): pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',8116),H); threading.Thread(target=sv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(); pg.on('pageerror',lambda e:print('ERR',e)); pg.goto('http://127.0.0.1:8116/dev/audio.html?shot=1'); pg.wait_for_function('window.__ready')
    for id in sys.argv[1:] or pg.evaluate('Object.keys(__A.SONGS)'):
        r=pg.evaluate('i=>__stems(i)',id); m=max(v[0] for v in r.values()); print(id.ljust(14),'max',m,' '.join(f"{k}{v[0]-m:+.0f}({int(v[2]*100)}%)" for k,v in r.items()),flush=True); pg.evaluate('__free()')
    b.close()
