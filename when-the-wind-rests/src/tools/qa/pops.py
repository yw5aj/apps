# 逐帧盯着全部剧情：镜头里、画面没黑的时候，谁凭空出现/消失/瞬移；谁坐空了、坐陷了。
# python3 tools/qa/pops.py 端口 [场景前缀 或 章号] [竖/横] ；结果写 /tmp/pops_*.json
import sys,re,os,json,time,glob
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from replay import *
PORT=sys.argv[1] if len(sys.argv)>1 else '8155'; ONLY=sys.argv[2] if len(sys.argv)>2 else ''; WIDE=len(sys.argv)>3 and sys.argv[3]=='横'
D=HERE+'/../../site/js/story/scripts'
MON=r"""async()=>{const g=game,e=g.eng,T=await import(document.querySelector('script[type=importmap]')?'three':'./lib/three.module.js').catch(()=>import(new URL('lib/three.module.js',document.baseURI).href));
 const X=window.__X={ev:[],sit:[],last:new Map(),map:null,skip:0,seen:new Set()};
 g.battle=async()=>({win:true,exp:0}); g.minigame=async()=>({win:true,ok:true,score:80,rank:'甲'});
 const ray=new T.Raycaster();ray.layers.enableAll();const V=new T.Vector3(),DN=new T.Vector3(0,-1,0);
 const dlg=()=>{const d=document.querySelector('.dlg.open .tx');return d?d.textContent.slice(0,26):''};
 const on=a=>{const y=a.obj.position.y,h=a.char?.height||1.5;for(const k of [.15,.55,.95]){const q=e.project({x:a.obj.position.x,y:y+h*k,z:a.obj.position.z});if(q.visible&&q.x>4&&q.x<e.w-4&&q.y>4&&q.y<e.h-4)return true}return false};
 const op=a=>{let o=a.obj,v=a.visible!==false;while(o){if(!o.visible)v=false;o=o.parent}return v?(a.char?.opacity??a.char?._op??1):0};
 const black=()=>g.ui.isBlack()||e._loading||document.querySelector('.card:not(.bye),.ticket,.ltr,.rcp,.ttl');
 const all=()=>{const m=new Map([['zhouyi',e.player]]);for(const [k,a] of e.npcs)m.set(k,a);for(const f of e.followers.list)m.set(f.id,f);return m};
 const add=(k,id,x)=>{const r=[k,id,g.story.at||'',S().map,x,dlg()];const key=[k,id,g.story.at].join();if(X.seen.has(key))return;X.seen.add(key);X.ev.push(r)};const S=()=>g.S;
 const F0=g.ui.fade;g.ui.fade=(d,t)=>{X.skip=3;return F0(d,t)};
 X.tick=()=>{ if(!g.story.running&&!X.free)return void X.last.clear(); const m=all(),bl=black();
  if(X.map!==e.mapRoot){X.map=e.mapRoot;X.last.clear();X.skip=3}
  const now=new Map(); for(const [id,a] of m)now.set(id,{v:op(a)>.12,x:a.obj.position.x,z:a.obj.position.z,s:on(a),a});
  if(bl||X.skip>0||g.skipping()){X.skip--;X.last=now;return}
  for(const [id,n] of now){const o=X.last.get(id);if(!o){if(X.last.size&&n.v&&n.s)add('出现',id,'新来的 '+n.x.toFixed(1)+','+n.z.toFixed(1));continue}
   if(n.v&&!o.v&&n.s)add('出现',id,n.x.toFixed(1)+','+n.z.toFixed(1)); if(!n.v&&o.v&&o.s)add('消失',id,o.x.toFixed(1)+','+o.z.toFixed(1));
   const d=Math.hypot(n.x-o.x,n.z-o.z);if(d>.6&&n.v&&o.v&&(n.s||o.s))add('瞬移',id,d.toFixed(1)+'米 '+o.x.toFixed(1)+','+o.z.toFixed(1)+'→'+n.x.toFixed(1)+','+n.z.toFixed(1))}
  for(const [id,o] of X.last)if(!now.has(id)&&o.v&&o.s)add('消失',id,'没了 '+o.x.toFixed(1)+','+o.z.toFixed(1));
  for(const [id,n] of now){const A=n.a,P=A.path;if(!P||!n.v||!n.s||A.vel<.3)continue;const L=P[P.length-1],F=A._from||(A._from={x:A.x,z:A.z,P});if(F.P!==P){F.x=A.x;F.z=A.z;F.P=P}if(Math.hypot(L.x-A.x,L.z-A.z)<.75||Math.hypot(F.x-A.x,F.z-A.z)<.6)continue;let w='';
    for(const o of e.nav._near(A.x,A.z)||[]){let d;if(o.type==='box'){const dx=A.x-o.x,dz=A.z-o.z,u=dx*o.c-dz*o.s,v=dx*o.s+dz*o.c;d=Math.min(o.w/2-Math.abs(u),o.d/2-Math.abs(v))}else d=o.r-Math.hypot(A.x-o.x,A.z-o.z);if(d>.02)w='东西 '+o.x.toFixed(1)+','+o.z.toFixed(1)}
    if(!w)for(const [k,q] of now)if(k!==id&&q.v&&!/cat|mao|ya_|duck/.test(k+id)&&Math.hypot(q.x-n.x,q.z-n.z)<.26&&Math.abs(q.a.obj.position.y-A.obj.position.y)<.6){w='人 '+k;break}
    if(w){A._cr=(A._cr||0)+1;if(A._cr===3)add('穿过',id,w+' 走到 '+A.x.toFixed(1)+','+A.z.toFixed(1)+' 去 '+L.x.toFixed(1)+','+L.z.toFixed(1))}else A._cr=0}
  X.last=now; if((X.n=(X.n||0)+1)%15)return;
  for(const [id,n] of now){const c=n.a.char,p=c?.playing,nm=c?.clip?.name;if(!p||!n.v||!n.s||/^(cat|mao)_/.test(id)||n.a.path||n.a.vel>.05)continue;const b=p.o?.base||(/^(sit|typing|sleepSit)$/.test(nm)?'sit':/^(sitGround|rest)$/.test(nm)?'sitGround':'');if(!b)continue;
   const key='坐'+id+g.story.current+n.x.toFixed(1)+n.z.toFixed(1)+b;if(X.seen.has(key))continue;X.seen.add(key);
   const y=n.a.obj.position.y+(p.o.seat??(b==='sit'?.4:0)),A=n.a.angle,H=[];const objs=e.mapRoot.children.filter(o=>o!==e.actorRoot&&o.visible&&!/water|sky|cloud|mountain/.test(o.name));
   const at=(f,r)=>{V.set(n.x+Math.sin(A)*f+Math.cos(A)*r,y+.3,n.z+Math.cos(A)*f-Math.sin(A)*r);ray.set(V,DN);ray.far=1.2;ray.camera=e.camera;const h=ray.intersectObjects(objs,true).filter(h=>{let q=h.object;while(q){if(q===e.actorRoot||!q.visible||/^actor:/.test(q.name))return false;q=q.parent}return h.object.isMesh&&h.face&&!h.object.material?.transparent});return h.length?h[0].point.y-y:-9};
   for(const [f,r] of [[-.02,0],[-.02,.15],[-.02,-.15],[.1,0],[-.15,0]])H.push(at(f,r)); const good=H.filter(h=>Math.abs(h)<=.08).length;
   if(Math.abs(H[0])>.08||good<3)X.sit.push([id,b,g.story.at||'',S().map,n.x.toFixed(2)+','+n.z.toFixed(2),H.map(h=>+h.toFixed(2)),dlg()])}};
 const F=__V.frame;__V.frame=async()=>{await F();if(window.game?.eng&&!game.eng._loading)try{X.tick()}catch(x){X.err=String(x.stack).slice(0,300)}}}"""
def scenes():
    """每一幕：开演前该有的旗标、地图、队伍"""
    flags=[];here='office';party=['zhouyi'];out=[]
    for n in range(6):
        L=open(f'{D}/ch{n}.js').read().split('\n');cur=None;prev=''
        for i,l in enumerate(L):
            if l.startswith('@scene'):
                sid=l.split()[1]; chained=any(x.split()[:2]==['!goto',sid] for x in L); out.append(dict(id=sid,ch=n,flags=list(flags),map=here,party=list(party),line=i+1,chained=chained))
            if m:=re.match(r'!set (\w+)(?: (\S+))?',l):
                if m[1]!='ch': flags=[f for f in flags if f.split('=')[0]!=m[1]]; m[2]!='0' and flags.append(m[1]+('' if m[2] in(None,'1') else '='+m[2]))
            if m:=re.match(r'!map (\w+)(?: (\w+))?',l): here=m[1]; 
            if m:=re.match(r'!join (\S+)',l): party.append(m[1]) if m[1] not in party else 0
            if m:=re.match(r'!leave (\S+)',l): party=[p for p in party if p!=m[1]]
    return out
MAPS={}
def rulemap():
    for f in glob.glob(HERE+'/../../site/js/maps/*.js'):
        b=os.path.basename(f)[:-3]; b='oldtown' if b.startswith('_oldtown') else 'cangshan' if b.startswith('_cs') else b
        for m in re.findall(r"'(ch\d_\w+)'",open(f).read()): MAPS.setdefault(m,b)
if __name__=='__main__':
    rulemap(); names={'小满':'xiaoman','阿云':'ayun','周逸':'zhouyi'}; res=[];sits=[];t0=time.time()
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=ARGS)
        for s in scenes():
            if s['chained'] and ONLY!=s['id']: continue
            if re.match('npc_|look_|bench_|side_|data_|stamp',s['id']) and not ONLY: continue
            if ONLY and not (s['id'].startswith(ONLY) or ONLY==str(s['ch'])): continue
            m=MAPS.get(s['id'],s['map']); m=m if not m.startswith('_') else s['map']; m='shop' if s['id'] in('ch1_shop','ch1_tea') else m
            q=f"ch={s['ch']}&map={m}&party={','.join(dict.fromkeys(names.get(p,p) for p in s['party']))}&flags={','.join(s['flags'])}"
            try:
                w,h=(860,480) if WIDE else (412,860); g=Play.__new__(Play); Play.__init__(g,b,PORT,q+'&hold=1',w,h)
                g.ev('async()=>{await ('+MON+')()}'); st=g.ev('game.story.current')
                if st!=s['id'] : g.run('!game.story.running',240) if st else 0
                if st!=s['id']: g.ev(f"()=>{{__X.ev=[];__X.sit=[];__X.seen.clear();const e=game.eng,on=game.mapDef.on||{{}},has=r=>JSON.stringify(r,(k,v)=>typeof v==='function'?String(v):v)?.includes('{s['id']}');for(const k of ['trigger','talk','interact'])for(const id in on[k]||{{}})if(has(on[k][id])){{const t=e.triggerList.find(t=>t.id===id),i=e.interactables.find(i=>i.id===id),q=t?{{x:t.x,z:t.z}}:i?(q=>({{x:q.x+.5,z:q.z+.8}}))(i.pos()):null;if(q){{const w=e.nav.nearest(q.x,q.z)||q;e.player.teleport(w.x,w.z);e.followers.snap();e.cam.snap?.();break}}}}game.startScene('{s['id']}')}}")
                k=0
                while k<60 and not g.run('!game.story.running',15): k+=1
                g.run(None,2); ev,si,er,at,lg=g.ev('[__X.ev,__X.sit,__X.err,game.story.at,game.stage.long||[]]')
                print(f"== {s['id']} @{m} {'没演完 '+str(at) if k>=60 else ''} {time.time()-t0:.0f}s",er or '',g.err[:2] or '',flush=True)
                for e in lg:
                    if e[3]>8: print('    走得久',*e)
                for e in ev: print('   ',*e); res.append(e)
                for e in si: print('    坐',*e); sits.append(e)
                g.close()
            except Exception as x: print('!!',s['id'],str(x)[:200],flush=True)
        b.close()
    json.dump([res,sits],open(f"/tmp/pops_{ONLY or 'all'}{'w' if WIDE else ''}.json",'w'),ensure_ascii=False); print('合计 闪现',len(res),'坐姿',len(sits))
