"""离线渲染曲目并做客观检查。
用法: python3 tools/audio/render.py [id ...] [--gain] [--solo] [--png] [--sec N]
--gain 把响度校正写回 loudness.js；--solo 逐轨响度；--png 画波形+频谱图"""
import sys, os, json, threading, re, http.server, urllib.parse
import numpy as np
from scipy import signal
from playwright.sync_api import sync_playwright
ROOT='/home/claude/apps/when-the-wind-rests/src/site'; OUT='/tmp/audio_wav'; SHOT='/home/claude/apps/when-the-wind-rests/src/shots/audio'; os.makedirs(OUT,exist_ok=True); os.makedirs(SHOT,exist_ok=True)
WAV={}
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=ROOT,**k)
    def log_message(s,*a): pass
    def end_headers(s): s.send_header('Cache-Control','no-store'); super().end_headers()
    def do_POST(s):
        q=dict(urllib.parse.parse_qsl(urllib.parse.urlparse(s.path).query)); d=s.rfile.read(int(s.headers['Content-Length']))
        WAV[q['name']]=(np.frombuffer(d,dtype='<i2').reshape(-1,2).astype(np.float32)/32767,int(float(q['sr']))); s.send_response(200); s.end_headers(); s.wfile.write(b'ok')
def kw(x,sr):
    def bq(t,f,q,g=0):
        w=2*np.pi*f/sr;c,s=np.cos(w),np.sin(w);al=s/2/q;A=10**(g/40)
        if t=='hs': k=2*np.sqrt(A)*al; b=[A*((A+1)+(A-1)*c+k),-2*A*((A-1)+(A+1)*c),A*((A+1)+(A-1)*c-k)];a=[(A+1)-(A-1)*c+k,2*((A-1)-(A+1)*c),(A+1)-(A-1)*c-k]
        else: b=[(1+c)/2,-(1+c),(1+c)/2];a=[1+al,-2*c,1-al]
        return np.array(b)/a[0],np.array(a)/a[0]
    for p in (bq('hs',1681.97,.7071,4),bq('hp',38.135,.5003)): x=signal.lfilter(*p,x,axis=0)
    return x
def lufs(x,sr):
    y=kw(x,sr); w=int(.4*sr);h=w//4; e=np.array([np.sum(np.mean(y[i:i+w]**2,axis=0)) for i in range(0,max(1,len(y)-w),h)])+1e-12; L=-.691+10*np.log10(e)
    a=e[L>-70]
    if not len(a): return -99,L
    r=-.691+10*np.log10(a.mean())-10; b=e[(L>-70)&(L>r)]; return -.691+10*np.log10(b.mean()),L
BANDS=[(20,60),(60,150),(150,400),(400,1000),(1000,2500),(2500,6000),(6000,16000)]
def bands(x,sr):
    f,p=signal.welch(x.mean(1),sr,nperseg=8192); t=p.sum(); return [10*np.log10(p[(f>=a)&(f<b)].sum()/t+1e-9) for a,b in BANDS]
def clicks(x,sr):
    m=x.mean(1); hp=signal.sosfilt(signal.butter(4,9000,'hp',fs=sr,output='sos'),m); e=np.abs(hp); w=64; k=e[:len(e)//w*w].reshape(-1,w).max(1); med=signal.medfilt(k,31)+2e-4; r=k/med; j=np.where((r>25)&(k>.04))[0]
    if '--clk' in sys.argv: print('   clicks@',np.round(j*w/sr,3)[:20])
    return len(j)
def png(name,x,sr):
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    fig,ax=plt.subplots(2,1,figsize=(13,6)); t=np.arange(len(x))/sr; s=max(1,len(x)//6000); ax[0].plot(t[::s],x[::s,0],lw=.4); ax[0].set_ylim(-1,1); ax[0].set_xlim(0,t[-1]); ax[0].set_title(name)
    f,tt,S=signal.spectrogram(x.mean(1),sr,nperseg=4096,noverlap=2048); ax[1].pcolormesh(tt,f[1:],10*np.log10(S[1:]+1e-12),vmin=-110,vmax=-35,cmap='magma',shading='auto'); ax[1].set_yscale('log'); ax[1].set_ylim(40,16000); plt.tight_layout(); plt.savefig(f'{SHOT}/{name}.png',dpi=70); plt.close()
def main():
    A=sys.argv[1:]; fl={a for a in A if a.startswith('--')}; sec=None
    if '--sec' in A: i=A.index('--sec'); sec=float(A[i+1]); del A[i:i+2]
    ids=[a for a in A if not a.startswith('--')]
    sv=http.server.ThreadingHTTPServer(('127.0.0.1',8106),H); threading.Thread(target=sv.serve_forever,daemon=True).start(); gains={}
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); pg=b.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:errs.append(m.text) if m.type in('error','warning') else None)
        pg.goto('http://127.0.0.1:8106/dev/audio.html?shot=1'); pg.wait_for_function('window.__ready')
        allids=pg.evaluate('Object.keys(__A.SONGS)'); ids=ids or allids
        print('id'.ljust(15),'LUFS  peak  短时范围   占比dB '+' '.join(f'{a}-{b_}' for a,b_ in BANDS),' clip click 渲染x')
        for id in ids:
            r=pg.evaluate('([i,o])=>__song(i,o)',[id,{'seconds':sec} if sec else {}]); x,sr=WAV.pop(id); L,st=lufs(x,sr); g=st[st>-60]
            print(id.ljust(15),f"{L:5.1f} {20*np.log10(np.abs(x).max()+1e-9):5.1f}  [{np.percentile(g,10):.0f},{np.percentile(g,95):.0f}]  ",' '.join(f'{v:5.0f}' for v in bands(x,sr)),f"  {r['clip']} {clicks(x,sr)} {r['dur']/(r['ms']/1000):.0f}x {r['bytes']/1e6:.0f}MB",flush=True)
            gains[id]=L
            if '--png' in fl: png(id,x,sr)
            if '--save' in fl: np.save(f'{OUT}/{id}.npy',x)
            if '--solo' in fl:
                for t in pg.evaluate('i=>Object.keys(__A.SONGS[i].tracks)',id):
                    pg.evaluate('([i,o,n])=>__song(i,o,n)',[id,{'solo':[t],**({'seconds':sec} if sec else {})},'solo']); y,_=WAV.pop('solo'); l,_=lufs(y,sr); print('    ',t.ljust(7),f'{l:6.1f}  相对 {l-L:5.1f}')
            pg.evaluate('__free()')
        print('errors',errs); b.close()
    if '--gain' in fl:
        T={'office':-20,'snow':-22,'cangshan':-20,'maze_fog':-21,'maze_hotel':-21,'letter':-20.5,'hotel':-20,'shop':-19,'sad':-19.5,'defeat':-20,'battle':-17,'battle_boss':-16.5,'battle_luoquan':-17,'battle_final':-16.5,'theme_full':-16.5,'theme_credits':-17,'game_akun':-16.5,'victory':-16.5,'ride':-17,'dream':-20.5,'gale':-17.5,'letter_theme':-20,'reunion':-17,'luo':-20,'luo_night':-21.5,'main_soft':-20,'inn':-19,'nowind':-22.5,'wind_return':-16.5,'snow_morning':-19.5,'story':-20.5,'erhai_night':-20,'shop_night':-20.5,'oldtown_soft':-20,'ride_soft':-19.5,'ranfang_night':-20,'xizhou_night':-20,'nowind':-22.5}
        f=ROOT+'/js/audio/loudness.js'; s=open(f,encoding='utf8').read(); m=re.search(r'SONG_GAIN = (\{.*?\});',s); cur=json.loads(m.group(1))
        for k,L in gains.items(): cur[k]=round(cur.get(k,0)+T.get(k,-18)-L,1)
        open(f,'w',encoding='utf8').write(s.replace(m.group(1),json.dumps(cur)))
    sv.shutdown()
if __name__=='__main__': main()
