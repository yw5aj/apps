"""阿坤那首歌的伴奏：把 game_akun 的谱子渲染出来，叠上唱（啦）和拍手，空的地方真的停住，压成 js/audio/akun_track.js。
改了 songs/story.js 的 game_akun 或 ui/mini/akun.js 的谱（鼓点、HOLD）以后要重跑：python3 tools/audio/akun_song.py"""
import base64,os,sys,threading,http.server,subprocess
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE); import render as R; ROOT=os.path.join(HERE,'../..')
from playwright.sync_api import sync_playwright
sv=http.server.ThreadingHTTPServer(('127.0.0.1',8106),R.H); threading.Thread(target=sv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(); g.goto('http://127.0.0.1:8106/dev/audio.html?shot=1'); g.wait_for_function('window.__ready')
    
    g.evaluate("()=>{const a=structuredClone(__A.SONGS.game_akun);a.id='akun2';a.tracks.hum={...a.tracks.hum,vol:2,send:.26,oct:-1};a.tracks.har={...a.tracks.har,vol:-13};a.sections.C.hum='6q. 6e 5 3 ~q | 2h 0h | 5q. 5e 3 2 ~q | 1h 0h | 3q. 2e 3 5 ~q | 5q 3e 2 0q 2q | 1w | ~h 0h |';a.sections.C2.hum=a.sections.C.hum;__A.SONGS.akun2=a}")
    g.evaluate("__song('game_akun')"); M0,sr=R.WAV['game_akun']; g.evaluate("__song('akun2')"); M,sr=R.WAV['akun2']
    q=lambda X:R.lufs(X[int(12*sr):int(31*sr)],sr)[0]; GG=10**((q(M0)-q(M))/20); M=M*GG; print('增益',GG)
    HN=g.evaluate("()=>{const c=__A.getSong('akun2');return c.events.filter(e=>e.tid==='hum').flatMap(e=>e.notes.map(n=>[e.t+n.t,n.d,n.midi]))}")
    g.evaluate("()=>{const a=structuredClone(__A.SONGS.akun2);a.id='akun3';a.tracks.hum.vol=-80;__A.SONGS.akun3=a}"); g.evaluate("__song('akun3')"); M=R.WAV['akun3'][0]*GG
    C=g.evaluate("async()=>{const m=await import('/js/ui/mini/akun.js');const c=m.chart({story:{scenes:new Map()}},false);return {n:c.notes,hold:m.HOLD}}")
    b.close()
rng=np.random.default_rng(4); from scipy.signal import butter,sosfilt
def bp(n,a,b): return sosfilt(butter(2,[a,b],'bp',fs=sr,output='sos'),rng.normal(size=n)).astype(np.float32)
def clap(k): # k 个人拍手，各有各的早晚、远近
    y=np.zeros((int(.35*sr),2),np.float32)
    for _ in range(k):
        n=int(.09*sr); c=bp(n,900+rng.random()*500,2600+rng.random()*1800)*np.exp(-np.arange(n)/sr/(.012+rng.random()*.012)); i=int((.02+rng.normal()*.014+.02)*sr); i=max(0,i); p=rng.random(); y[i:i+n,0]+=c*(1-p)*.5; y[i:i+n,1]+=c*p*.5
    return y/np.sqrt(k)
def crowd(n):
    d=np.zeros((n,2),np.float32); B=60/88
    for s0,k0,k1 in((12*4*B,2,9),(24*4*B,8,16)):
        for i in range(32):
            if i%2==0: continue
            t=s0+i*B
            if any(q['rest'] and abs(q['t']-t)<.36 for q in C['n']): continue
            if i>=30: continue
            k=int(k0+(k1-k0)*i/31); c=clap(k)*(.35+.03*k); j=int(t*sr)
            if j+len(c)<n: d[j:j+len(c)]+=c
    return d

def sing(notes,scale=1.,det=0.,late=0.,seed=0,lyr='a'):
    """张嘴唱"啦"：把每个谐波按元音的共鸣峰配响度。scale 声道长短（男<1<女），det 音分"""
    r=np.random.default_rng(seed); n=len(M); y=np.zeros(n,np.float32); notes=sorted(notes)
    ph=[]
    for a in notes:   # 接得上的音算一口气
        if ph and a[0]-(ph[-1][-1][0]+ph[-1][-1][1])<.12: ph[-1].append(a)
        else: ph.append([a])
    F=np.array([[340,1250,2500,3300],[760,1180,2550,3400]],float)*scale; BW=np.array([90,110,150,220.]); GA=np.array([1,.62,.30,.16])
    for P in ph:
        t0=P[0][0]+late+r.normal()*.018; T=P[-1][0]+P[-1][1]-P[0][0]+.16; m=int(T*sr); t=np.arange(m)/sr; hop=64; k=m//hop+2; tk=np.arange(k)*hop/sr
        f=np.zeros(k); o=np.ones(k); amp=np.ones(k)
        for j,(a,d,mi) in enumerate(P):
            s0=a-P[0][0]; f[tk>=s0-.03]=440*2**((mi+det/100-69)/12)
            on=tk-s0; q=(on>=-.03)&(on<.075); o[q]=np.clip((on[q]-.01)/.065,0,1); amp[q]*=.42+.58*o[q]                                   # 舌头一弹："l"
        w=np.ones(9)/9; f=np.convolve(np.pad(f,(4,4),'edge'),w,'valid'); vib=np.zeros(k)
        for a,d,mi in P: s0=a-P[0][0]; q=(tk>=s0)&(tk<s0+d); vib[q]=np.clip((tk[q]-s0-.28)/.35,0,1)
        dr=np.convolve(r.normal(size=k+400),np.hanning(400)/200,'valid')[:k]*9
        f=f*2**((vib*24*np.sin(2*np.pi*(5.1+r.normal()*.2)*tk+r.random()*6)+dr)/1200)
        amp*=np.clip(tk/.05,0,1)*np.clip((T-tk)/.14,0,1)*(1+.05*np.sin(tk*31+r.random()*6)); ff=np.interp(t,tk,f); p=2*np.pi*np.cumsum(ff)/sr; Fo=F[0]+(F[1]-F[0])*o[:,None]; z=np.zeros(m)
        for h in range(1,34):
            fh=f*h; g=(GA/(1+((fh[:,None]-Fo)/BW)**2)).sum(1)+.012; g*=(fh<9000)*h**-.55*(1+.25*(h==1)); z+=np.interp(t,tk,g*amp)*np.sin(h*p+h*h*.37)
        nz=sosfilt(butter(2,[700*scale,3600],'bp',fs=sr,output='sos'),r.normal(size=m))*np.interp(t,tk,amp)*.035; i=int(max(0,t0)*sr); q=min(m,n-i); y[i:i+q]+=(z+nz)[:q]
    return y
from scipy.signal import fftconvolve
def room(x,sec=.9,wet=.22,seed=9):
    r=np.random.default_rng(seed); L=int(sec*sr); ir=r.normal(size=(L,2))*np.exp(-np.arange(L)/sr/.22)[:,None]; ir=sosfilt(butter(1,[250,4200],'bp',fs=sr,output='sos'),ir,axis=0); ir/=np.sqrt((ir**2).sum(0)); w=np.stack([fftconvolve(x.mean(1),ir[:,c])[:len(x)] for c in(0,1)],1); return x*(1-wet*.4)+w*wet*1.6
HN=[[a,(d-.17 if any(abs(a+d-q['t'])<.06 for q in C['n'] if q['rest']) else d),m] for a,d,m in HN]
A1=[a for a in HN if a[0]<56]; A2=[a for a in HN if a[0]>=56]
solo=sing(HN,.97,0,.015,1); solo/=np.sqrt((solo[int(33*sr):int(52*sr)]**2).mean())
V=np.stack([solo,solo],1)*.115
st=np.zeros_like(V); rr=np.random.default_rng(3); half=A2[len(A2)//3][0]
for c in range(11):   # 街上的人：高低、早晚、远近都不一样，后半截人更多
    up=c%3==0; N2=[(a,d,m+(12 if up else 0)) for a,d,m in A2 if c<5 or a>=half]
    v=sing(N2,1.16 if up else .93+rr.random()*.12,rr.normal()*13,.03+rr.random()*.05,20+c); v/=np.sqrt((v**2).mean())+1e-9; v=sosfilt(butter(1,2600,'lp',fs=sr,output='sos'),v); p=.1+.8*rr.random(); st+=np.stack([v*(1-p),v*p],1).astype(np.float32)
st*=.021; V=room(V+st).astype(np.float32); HUM=V; M=M+V
print('声音频段',[round(float(v),1) for v in R.bands(V[int(33*sr):int(52*sr)],sr)],'比伴奏',round(R.lufs(V[int(33*sr):int(52*sr)],sr)[0]-R.lufs((M-V)[int(33*sr):int(52*sr)],sr)[0],1),'第二遍',round(R.lufs(V[int(67*sr):int(85*sr)],sr)[0]-R.lufs((M-V)[int(67*sr):int(85*sr)],sr)[0],1))
n=len(M); 
small=[q['t'] for q in C['n'] if q['rest'] and not q['big']]
W=M.copy()
for t in small:   # 手按住琴弦：余音很快没了，只剩巷子里那点回声
    i,j=int(t*sr),int((t+60/88-.035)*sr); src=W[int((t-.22)*sr):i].copy(); ec=room(np.concatenate([src,np.zeros((j-i,2),np.float32)]),wet=1.0)[len(src):]
    W[i:j]=W[i:j]*np.exp(-np.arange(j-i)/sr/.045)[:,None]+ec*.6*np.exp(-np.arange(j-i)/sr/.3)[:,None]; f=int(.03*sr); W[j:j+f]*=np.linspace(0,1,f)[:,None]; w=bp(j-i,180,620)*.02*np.hanning(j-i)**.4; W[i:j]+=w[:,None]   # 一起进来
body=W+crowd(n)
Q=lambda x,a,b:round(float(20*np.log10(np.sqrt((x[int(a*sr):int(b*sr)]**2).mean())+1e-9)),1)
for t in small: print('小空',round(t,2),'前',Q(body,t-.3,t-.02),'| 空里',[Q(body,t+u,t+u+.1) for u in(0,.1,.2,.3,.4,.5)],'| 接回',Q(body,t+.68,t+.9),'| 只看人声',Q(V,t-.3,t-.05),Q(V,t+.1,t+.6))
big=[q['t'] for q in C['n'] if q['big']]; out=[]; pos=0; HOLD=C['hold']; marks=[]; total=0
for t,h in zip(big,HOLD):
    seg=body[int(pos*sr):int((t-.02)*sr)].copy(); tailn=int(.75*sr); ring=body[int((t-.02)*sr):int((t-.02)*sr)+tailn].copy()
    env=np.exp(-np.arange(tailn)/sr/.10)[:,None]; r=ring*env; out.append(seg); total+=len(seg)
    g=np.zeros((int(h*sr),2),np.float32); g[:tailn]+=r
    w=bp(len(g),180,620); w*=.012*(.6+.4*np.sin(np.arange(len(g))/sr*1.7)); fi=int(.5*sr); w[:fi]*=np.linspace(0,1,fi); g+=w[:,None]
    m=int(.62*sr); br=bp(m,900,3200)*np.linspace(0,1,m)**1.6; br[-int(.06*sr):]*=np.linspace(1,0,int(.06*sr)); k=len(g)-m-int(.06*sr); g[k:k+m]+=br[:,None]*.085   # 他吸一口气
    marks.append((total/sr,h)); out.append(g); total+=len(g); pos=t+.31   # 接回来：从他独奏的那三个音进
out.append(body[int(pos*sr):int(97.5*sr)]); Z=np.concatenate(out); Z[-sr:]*=np.linspace(1,0,sr)[:,None]; print('安静在',marks,'总长',len(Z)/sr)

k=.93/float(np.abs(Z).max()); f='/tmp/_akun.raw'; (np.clip(Z*k,-1,1)*32767).astype('<i2').tofile(f)
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(sr),'-ac','2','-i',f,'-ar','44100','-c:a','libmp3lame','-b:a','96k','/tmp/_akun.mp3'],check=True)
d=open('/tmp/_akun.mp3','rb').read(); o=os.path.join(ROOT,'site/js/audio/akun_track.js')
open(o,'w').write(f"// 由 tools/audio/akun_song.py 生成，别手改。len 秒；gain＝放的时候乘多少回到原来的响度\nexport const len = {len(Z)/sr:.4f}, gain = {1/k:.4f}\nexport const mp3 = '{base64.b64encode(d).decode()}'\n"); print(o,len(d)//1024,'KB','gain',round(1/k,3))
