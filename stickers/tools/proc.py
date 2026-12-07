import json,os,subprocess,hashlib,sys
from PIL import Image, ImageSequence
from concurrent.futures import ThreadPoolExecutor
files=json.load(open('files.json'))
os.makedirs('build/g',exist_ok=True); os.makedirs('build/p',exist_ok=True); os.makedirs('build/tmp',exist_ok=True)
def one(f):
    sid=f[:-4]
    tmp=f'build/tmp/{sid}.gif'
    if not os.path.exists(tmp):
        subprocess.run(['ffmpeg','-v','error','-y','-i','src/'+f,'-filter_complex',
          '[0:v]scale=240:240:flags=lanczos,split[a][b];[a]palettegen=reserve_transparent=1[p];[b][p]paletteuse=alpha_threshold=128:dither=none',
          '-gifflags','-transdiff',tmp],check=True)
    im=Image.open('src/'+f)
    best=None;bi=0;n=0;corner_opaque=0
    frames=[]
    for i,fr in enumerate(ImageSequence.Iterator(im)):
        a=fr.convert('RGBA')
        al=a.getchannel('A')
        cnt=sum(al.histogram()[128:])
        if a.getpixel((1,1))[3]>128: corner_opaque+=1
        frames.append(cnt); n+=1
        if best is None or cnt>best[0]: best=(cnt,i,a.copy())
    cnt,bi,a=best
    h=hashlib.sha256(open(tmp,'rb').read()).hexdigest()[:8]
    g=f'build/g/{sid}.{h}.gif'; os.replace(tmp,g) if not os.path.exists(g) else None
    p=f'build/p/{sid}.{h}.webp'
    a.resize((240,240),Image.LANCZOS).save(p,'WEBP',quality=82,method=6)
    out=Image.open(g)
    return dict(id=sid,h=h,gs=os.path.getsize(g),ps=os.path.getsize(p),n=n,poster=bi,corner=corner_opaque,otr=('transparency' in out.info),on=out.n_frames)
with ThreadPoolExecutor(2) as ex: res=list(ex.map(one,files))
json.dump(res,open('build/proc.json','w'))
print('gifs MB',sum(r['gs'] for r in res)/1e6,'posters MB',sum(r['ps'] for r in res)/1e6)
print('max gif',max(r['gs'] for r in res),'over500k',[ (r['id'],r['gs']) for r in res if r['gs']>500000])
print('corner opaque',[(r['id'],r['corner'],r['n']) for r in res if r['corner']])
print('out no transp',[r['id'] for r in res if not r['otr']])
print('frame mismatch',[(r['id'],r['n'],r['on']) for r in res if r['n']!=r['on']])
