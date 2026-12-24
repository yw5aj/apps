"""真实 AudioContext 冒烟：每个 music/sfx/amb id 播一遍 + 工程里用到的名字全播一遍 + API 乱序调用。要求零报错"""
import threading,http.server,time
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory='/home/claude/apps/when-the-wind-rests/src/site',**k)
    def log_message(s,*a): pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',8106),H); threading.Thread(target=sv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':960,'height':700}); pg.set_default_timeout(500000); E=[]
    pg.on('pageerror',lambda e:E.append(str(e))); pg.on('console',lambda m:E.append(m.type+':'+m.text) if m.type in('error','warning') else None)
    pg.goto('http://127.0.0.1:8106/dev/audio.html'); pg.wait_for_function('window.__ready')
    pg.evaluate("__A.audio.music('title');__A.audio.ambience('lake')"); pg.locator('#sf button',has_text='ui_ok').first.click(); time.sleep(2); print('state',pg.evaluate("__A.audio.ctx.state"))
    r=pg.evaluate("""async()=>{const A=__A.audio,o=[],sl=ms=>new Promise(r=>setTimeout(r,ms));for(const id of A.ids.music){const t=performance.now(),s0=__A.bank.stat.sync;await A.music(id,{fade:.3});const w=performance.now()-t|0;await sl(500);if(!A.beatClock.playing||A.curId!==id||!A.cur.live.size)o.push('BAD '+id);o.push(id+' '+w+'ms'+(__A.bank.stat.sync>s0?' s'+(__A.bank.stat.sync-s0):''))}return o}""")
    print(len(r),' | '.join(r))
    print(pg.evaluate("""async()=>{const A=__A.audio,sl=ms=>new Promise(r=>setTimeout(r,ms)),bad=[];A.stop(.1);for(const id of A.ids.sfx){if(!A.sfx(id,{pan:.3,vol:.5}))bad.push(id);await sl(60)}
      for(const id of A.ids.ambience){A.ambience(id,{fade:.1});const a=A.amb.get(id),n=a.def.loops.length+(a.def.wind?1:0);for(let i=0;i<60&&a.src.length<n;i++)await sl(100);if(A.amb.size!=1||a.src.length!=n)bad.push('amb:'+id)}
      A.sfx('step',{surface:'wood'});A.sfx('phone_buzz_soft');A.sfx('__proto__');A.sfx('nope');A.ambience(['lake_night','nope2']);A.setMuffle(1,.1);A.setLayers(1);A.duck(true);A.setWind(2);A.setSpace('valley');A.vol.music=.4;A.music('nope3');await sl(300);A.setMuffle(0);A.setLayers(5);A.duck(false);A.preload(['battle','nope4']);A.jingle('victory');A.music('oldtown');A.music('erhai');await sl(4000);const id=A.curId,amb=[...A.amb.keys()];A.stop(.2);await sl(400);await A.pause();await A.resume();return JSON.stringify({bad,id,amb,unknown:A.unknown,state:A.ctx.state,mb:__A.bank.bytes/1e6|0,sfxN:A.ids.sfx.length,ambN:A.ids.ambience.length})}"""))
    print('errors',E[:10]); pg.screenshot(path='/home/claude/apps/when-the-wind-rests/src/shots/audio/dev.png'); b.close()
