#!/usr/bin/env python3
"""扫描 site/js/art/**/*.js 里字符串用到的汉字/数字，从 Noto Serif CJK Black (OFL) 抽轮廓 → glyphs.js。
改了画面里的字以后跑一次：python3 tools-art/make_glyphs.py"""
import re, glob, os
from fontTools.ttLib import TTCollection
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../site/js/art')
chars = set('0123456789.%:/+-#ABCDEFGHIJKLMNOPQRSTUVWXYZ')
for f in glob.glob(root + '/**/*.js', recursive=True):
    if f.endswith('glyphs.js'): continue
    s = open(f, encoding='utf8').read()
    s = re.sub(r'/\*.*?\*/', '', s, flags=re.S); s = re.sub(r'(^|\s)//.*', '', s)
    for m in re.findall(r"'([^'\n]*)'|\"([^\"\n]*)\"|`([^`]*)`", s):
        for t in m: chars |= {c for c in t if ord(c) > 0x2e80 or c in '？！…·，。'}
col = TTCollection('/usr/share/fonts/opentype/noto/NotoSerifCJK-Black.ttc')
font = next(f for f in col.fonts if f['name'].getDebugName(4).startswith('Noto Serif CJK SC'))
gs, cmap = font.getGlyphSet(), font.getBestCmap()
out = []
for c in sorted(chars):
    g = cmap.get(ord(c))
    if not g: print('缺字', c); continue
    pen = SVGPathPen(gs, ntos=lambda v: str(round(v)))
    gs[g].draw(TransformPen(pen, (1, 0, 0, -1, 0, 880)))
    d = pen.getCommands()
    # 统一成绝对 M L C Z：SVGPathPen 会输出 H/V
    r, x, y = [], 0, 0
    for k, a in re.findall(r'([MLHVCQZ])([^MLHVCQZ]*)', d):
        n = [int(v) for v in re.findall(r'-?\d+', a)]
        if k == 'H': x = n[-1]; r.append(f'L{x} {y}')
        elif k == 'V': y = n[-1]; r.append(f'L{x} {y}')
        elif k == 'Z': r.append('Z')
        else: x, y = n[-2], n[-1]; r.append(k + ' '.join(map(str, n)))
    out.append(f'{c!r}:[{gs[g].width},"{"".join(r)}"]')
open(root + '/glyphs.js', 'w', encoding='utf8').write('// 自动生成（tools-art/make_glyphs.py）。字形来自 Noto Serif CJK SC Black，SIL OFL 1.1\nexport const GLYPHS={' + ',\n'.join(out) + '};\n')
print(len(out), '字', os.path.getsize(root + '/glyphs.js') // 1024, 'KB')
