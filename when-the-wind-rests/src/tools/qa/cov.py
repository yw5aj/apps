"""量覆盖率。被测脚本里 on(pg)、off(pg,名字)；COV=目录 时才起作用。汇总：python3 tools/qa/cov.py 目录"""
import os,json,sys,re,glob,pathlib
DIR=os.environ.get('COV'); C={}
def on(pg):
    if DIR: c=pg.context.new_cdp_session(pg); C[pg]=c; c.send('Profiler.enable'); c.send('Profiler.startPreciseCoverage',{'callCount':True,'detailed':True})
def off(pg,name):
    if DIR: os.makedirs(DIR,exist_ok=True); r=C.pop(pg).send('Profiler.takePreciseCoverage')['result']; json.dump([s for s in r if '/js/' in s['url']],open(f'{DIR}/{name}.json','w'))
if __name__=='__main__':
    root=pathlib.Path(__file__).resolve().parents[2]/'site/js'; hit={}; fn={}
    for f in glob.glob(sys.argv[1]+'/*.json'):
        for s in json.load(open(f)):
            p=re.sub(r'\?.*','',s['url'].split('/js/',1)[1]); q=root/p
            if not q.exists(): continue
            t=q.read_text('utf-8'); n=len(t.encode('utf-16-le'))//2; a=bytearray(b'\1')*n
            for F in s['functions']:
                for r in F['ranges']: a[r['startOffset']:r['endOffset']]=(b'\1' if r['count'] else b'\0')*(min(r['endOffset'],n)-r['startOffset'])
                k=(p,F['ranges'][0]['startOffset']); fn[k]=fn.get(k,0) or int(F['ranges'][0]['count']>0)
            h=hit.setdefault(p,bytearray(n)); hit[p]=bytearray(x|y for x,y in zip(h,a))
    G={}
    for q in root.rglob('*.js'):
        p=str(q.relative_to(root)); 
        if re.search(r'data/|scripts/|glyphs|/_ui2?\.js|_demo|_sample|worker',p): continue
        n=len(q.read_text('utf-8').encode('utf-16-le'))//2; g=p.split('/')[0] if '/' in p else '主程序'; o=G.setdefault(g,[0,0,0,0]); o[0]+=sum(hit.get(p,b'')); o[1]+=n
        o[2]+=sum(v for (a,_),v in fn.items() if a==p); o[3]+=sum(1 for (a,_) in fn if a==p)
    T=[sum(x) for x in zip(*G.values())]
    for g,o in sorted(G.items())+[('合计',T)]: print(f'{g:10} 代码 {o[0]/max(1,o[1]):4.0%}  函数 {o[2]}/{o[3]}')
