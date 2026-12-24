#!/usr/bin/env python3
"""石骡子那封信用的字：马善政毛笔（SIL OFL 1.1，许可证 site/fonts/OFL-MaShanZheng.txt）。只留那几行字。
来源：npm @fontsource/ma-shan-zheng ，放在 tools/glyphs。信改了就重跑。"""
import re, pathlib
from fontTools.ttLib import TTFont
from fontTools.subset import Subsetter, Options
from fontTools.merge import Merger
R = pathlib.Path(__file__).resolve().parent.parent
t = (R / 'site/js/story/scripts/letters.js').read_text('utf-8'); body = re.search(r"shiluozi:.*?body: '(.*?)'", t, re.S)[1].replace('\\n', ''); need = {ord(c) for c in body}
tmp = []
for f in sorted((R / 'tools/glyphs').glob('ma-shan-zheng-*.woff2')):
    ft = TTFont(f); have = need & set(ft.getBestCmap())
    if not have: continue
    need -= have; o = Options(); o.layout_features = []; o.hinting = False; s = Subsetter(o); s.populate(unicodes=have); s.subset(ft); ft.flavor = None; p = f'/tmp/_ms{len(tmp)}.ttf'; ft.save(p); tmp.append(p)
m = Merger().merge(tmp) if len(tmp) > 1 else TTFont(tmp[0]); m.flavor = 'woff2'; out = R / 'site/fonts/mashan-stone.woff2'; m.save(out)
print(out.name, out.stat().st_size // 1024, 'KB 缺字:', ''.join(map(chr, need)) or '无')
