"""截图工具：python3 shot.py <脚本.json|->  每项 {out,w,h,light,specs,view,frames?}。frames: 连续帧条 [{t:..}]"""
import sys, json, subprocess, time, os
from playwright.sync_api import sync_playwright
jobs = json.load(open(sys.argv[1]) if sys.argv[1] != '-' else sys.stdin)
srv = subprocess.Popen(['python3','-m','http.server','8103','-d','/home/claude/apps/when-the-wind-rests/src/site'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(.6)
OUT='/home/claude/apps/when-the-wind-rests/src/shots/chars/'
try:
  with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=None; key=None
    for j in jobs:
      w,h=j.get('w',960),j.get('h',640); k=(w,h,j.get('light','noon'))
      if k!=key:
        if pg: pg.close()
        pg=b.new_page(viewport={'width':w,'height':h}); pg.on('console',lambda m: print('CONSOLE',m.type,m.text[:900]) if m.type in('error','warning') else None); pg.on('pageerror',lambda e: print('PAGEERR',str(e)[:900]))
        pg.goto(f"http://localhost:8103/dev/chars.html?shot=1&light={k[2]}"); pg.wait_for_function('window.__ready===true',timeout=30000); pg.add_style_tag(content='#ui{display:none}'); key=k
      pg.evaluate('([s,v])=>setup(s,v)',[j['specs'],j.get('view',{})])
      if 'js' in j: pg.evaluate(j['js'])
      info=pg.evaluate('()=>{const i=__step(1/60);return [i.calls,i.triangles]}'); pg.screenshot(path=OUT+j['out']); print(j['out'],info)
    b.close()
finally: srv.kill()
