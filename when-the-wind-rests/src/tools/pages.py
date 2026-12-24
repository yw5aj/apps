# 把 dist 同步到 apps 仓库：python3 tools/pages.py 版本 日期 （index.html 里补上版本号、分享信息和图标；CHANGELOG/cover/icon 留着不动）
import sys,shutil,pathlib
v,day=sys.argv[1:3]; S=pathlib.Path(__file__).resolve().parent.parent; A=S.parent; D=S/'dist'
shutil.rmtree(A/'g',ignore_errors=True)   # 旧版的 js/ 和两个旧字体留着：正开着 1.20 及以前网页的人，后面的图还要从那儿取
for n in ('css','g','lib','fonts'): shutil.copytree(D/n,A/n,dirs_exist_ok=True)
d='现代大理背景的剧情 RPG：一个深圳打工人，去大理送四封最慢的信'; U='https://yw5aj.github.io/apps/when-the-wind-rests/'
s=(D/'index.html').read_text('utf-8'); assert s.count('<title>等风停</title>')==1
(A/'index.html').write_text(s.replace('<title>等风停</title>',f'<meta name="app-version" content="{v}">\n<meta name="app-date" content="{day}">\n<title>等风停 · When the Wind Rests</title>\n<meta name="description" content="{d}">\n<meta property="og:title" content="等风停">\n<meta property="og:description" content="{d}">\n<meta property="og:image" content="{U}cover.jpg">\n<link rel="icon" href="./icon-192.png">\n<link rel="apple-touch-icon" href="./icon-192.png">'),'utf-8')

# 断网也能玩：index 里加登记脚本，再按这一版的文件清单生成 sw.js
import json,hashlib,base64
T=pathlib.Path(__file__).parent; s=(A/'index.html').read_text('utf-8'); assert s.count('</body>')==1
(A/'index.html').write_text(s.replace('</body>',(T/'offline.html').read_text('utf-8')+'</body>'),'utf-8')
fs=['index.html','icon-192.png']+sorted(str(f.relative_to(D)) for f in D.rglob('*') if f.is_file() and f.name!='index.html')
h=hashlib.sha256(b''.join((A/f).read_bytes() for f in fs)).hexdigest()[:8]
(A/'sw.js').write_text((T/'sw.tpl.js').read_text('utf-8').replace('__V__',v+'-'+h).replace('__FILES__',json.dumps([['./'+f,base64.b64encode(hashlib.sha256((A/f).read_bytes()).digest()).decode()] for f in fs])),'utf-8')
