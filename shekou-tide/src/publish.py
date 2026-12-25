#!/usr/bin/env python3
"""publish.py VERSION DATE — put dist/ into the published folder with metas, ?v= and the update script."""
import os,re,shutil,sys
here=os.path.dirname(os.path.abspath(__file__))
v,d=sys.argv[1:3]; src=here+'/dist/'; dst=os.path.dirname(here)+'/'
old=open(dst+'index.html').read(); new=open(src+'index.html').read()
upd=re.search(r'<script>\n// 版本号只在标题画面显示.*?</script>',old,re.S).group(0)
ol=old.split('\n'); a='\n'.join(l for l in ol if re.match(r'<meta name="(theme-color|app-version|app-date)"',l)); b='\n'.join(l for l in ol if re.match(r'<meta (name="description"|property="og:)|<link rel="(icon|apple)',l))
new=re.sub(r'(<title>.*?</title>)',lambda m:a+'\n'+m[1]+'\n'+b,new,count=1)
new=re.sub(r'((?:\./)?(?:style\.css|three\.js|game\.js))(?=["\'])',lambda m:m[1]+'?v='+v,new)
new=re.sub(r'(app-version" content=")[^"]*',r'\g<1>'+v,new); new=re.sub(r'(app-date" content=")[^"]*',r'\g<1>'+d,new)
new=new.replace('</body>',upd+'\n</body>',1)
open(dst+'index.html','w').write(new)
for f in('game.js','style.css','three.js'): shutil.copy(src+f,dst+f)
