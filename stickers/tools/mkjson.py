import json,os,shutil,re,time
from PIL import Image, ImageSequence
from pypinyin import lazy_pinyin, Style
OUT='/home/claude/apps/stickers'
batches=json.load(open('batches.json')); proc={r['id']:r for r in json.load(open('build/proc.json'))}
meta={}
for line in open(OUT+'/tools/meta.tsv',encoding='utf-8'):
    i,w,c,k=line.rstrip('\n').split('\t'); meta[i]=(w,list(c),k.split())
SETS={'set9':('第九套（还在做）','2026-12-06'),'set8':('第八套','2026-12-06'),'set7':('贴贴她说了算','2026-12-05'),'new6':('贴贴过日子','2026-12-05'),'set5':('贴贴哄哄你','2026-12-04'),'set4':('贴贴撑不住了','2026-12-03'),'set3':('贴贴戏很多','2026-12-02'),'set2':('贴贴想她','2026-12-02'),'set1':('贴贴营业中','2026-12-01'),'set6':('还没进套的','2026-12-01'),'rest':('还没进套的','2026-12-01')}
CATS=[('T','贴贴'),('X','想你'),('S','撒娇'),('K','夸夸'),('H','哄哄'),('J','开心'),('B','崩溃'),('E','吃喝'),('R','回话'),('D','日常'),('W','耍宝')]
POSTER={'appear_her':.62,'appear_him':.62,'thanks':.6,'sorry_shrink':.12,'q_duo_tilt':.6,'s9_m3_1':.75,'love_roll_him_kiss':.6,'love_roll_her_kiss':.6,'broke_ghost':.45,'sw_g6_3':.6,'s8_k2_3':.6,'kick':.3}
SYN=[['娃','孩子','宝宝','儿子','小孩','带娃'],['伞','雨伞','撑伞','打伞'],['包','包包'],['头巾','毛巾','浴巾'],['白T','T恤','短袖'],['树袋熊','考拉'],['便签','便利贴'],['投降','认输','白旗','举白旗'],['踢','踹','踢人','踢飞'],['融化','化了','一滩','瘫','躺平'],['头发炸','炸毛'],['好累','累','累死','累了'],['问号','疑惑','疑问'],['亲','亲亲','亲一下'],['害羞','脸红'],['辣','好辣'],['洗澡','洗完澡'],['求救','救命'],['生气','气鼓鼓'],['猫','猫猫','猫咪'],['电脑','加班','工作'],['睡觉','睡了','困'],['哭','大哭','哭了','眼泪'],['镜子','照镜子'],['手机','玩手机'],['被子','盖被'],['按摩','按一按','捏肩','按腰'],['奶茶','喝奶茶'],['下雨','淋雨','雨']]
DESC=[('她亲我','她亲他'),('我亲她','他亲她'),('我蹭她','他蹭她'),('她甩我','她甩他'),('我驮她','他驮她'),('我跑','他跑'),('老婆举我','她举他'),('（我）','（他）')]
os.makedirs(OUT+'/g',exist_ok=True); os.makedirs(OUT+'/p',exist_ok=True)
han=re.compile(r'[一-鿿]')
def py(tokens):
    out=[]
    for t in tokens:
        t=re.sub(r'[^一-鿿A-Za-z0-9]','',t)
        if not han.search(t): continue
        full=''.join(lazy_pinyin(t)); ini=''.join(lazy_pinyin(t,style=Style.FIRST_LETTER))
        out+= [ini.lower(), full.lower()]
    return ' '.join(dict.fromkeys(out))
items=[]; sets=[]; seen=set()
for b in batches:
    sid='rest' if b['id']=='set6' else b['id']
    if sid not in seen: seen.add(sid); sets.append({'id':sid,'name':SETS[sid][0]})
    for f,title in b['items']:
        i=f[:-4]; r=proc[i]; w,c,k=meta[i]
        title=title.replace('Luna 收到','猫收到').replace('（Luna）','（猫）').replace('Luna','猫').replace('荡荡','娃')
        parts=[x.strip() for x in title.split('·')]
        if parts[0]=='她安慰我' and len(parts)>1: parts=parts[1:]+['她安慰我']
        parts=['他' if x=='我' else x for x in parts]
        name=parts[0]; desc=' · '.join(parts[1:])
        for a_,b_ in DESC: desc=desc.replace(a_,b_)
        k=list(k)
        for grp in SYN:
            if any(x in k for x in grp): k+= [x for x in grp if x not in k]
        g=f"g/{i}.{r['h']}.gif"; p=f"p/{i}.{r['h']}.webp"
        shutil.copyfile(f"build/{g}",f"{OUT}/{g}")
        if i in POSTER:
            fr=[x.convert('RGBA') for x in ImageSequence.Iterator(Image.open(f'src/{i}.gif'))]
            fr[int(len(fr)*POSTER[i])].resize((240,240),Image.LANCZOS).save(f"{OUT}/{p}",'WEBP',quality=82,method=6)
        else: shutil.copyfile(f"build/{p}",f"{OUT}/{p}")
        toks=[name]+desc.split(' · ')+k
        items.append({'id':i,'n':name,'d':desc,'set':sid,'w':w,'c':c,'k':' '.join(dict.fromkeys(k)),'py':py(toks),'g':g,'p':p,'a':SETS[b['id']][1],'z':r['gs']})
doc={'v':int(time.time()),'cats':[{'id':a,'name':b} for a,b in CATS],'sets':sets,'items':items}
json.dump(doc,open(OUT+'/stickers.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print(len(items), os.path.getsize(OUT+'/stickers.json'))
import collections; print(collections.Counter(c for it in items for c in it['c'])); print(collections.Counter(it['w'] for it in items))
