#!/usr/bin/env python3
"""霞鹜文楷子集化：扫描 site 里所有 js/html/css 的文字，合成 regular + bold 两个 woff2。

用法： python3 tools/subset_font.py            （剧本改了就重跑）
依赖： pip install fonttools brotli
来源： node_modules/lxgw-wenkai-webfont 的分片 woff2（SIL OFL 1.1，许可证随字体放在 site/fonts/）
regular 另外带上 GB2312 一级常用字（玩家写信时也能用文楷显示）；bold 只含 UI/剧本真正用到的字。
"""
import io, re, sys, pathlib, shutil, logging
from fontTools.ttLib import TTFont
from fontTools.subset import Subsetter, Options
from fontTools.merge import Merger

logging.disable(logging.WARNING)
ROOT = pathlib.Path(__file__).resolve().parent.parent
PKG = ROOT / 'node_modules/lxgw-wenkai-webfont'
OUT = ROOT / 'site/fonts'
ASCII = ''.join(chr(c) for c in range(0x20, 0x7f))
EXTRA = '·—…“”‘’《》〈〉「」『』【】（）、，。！？；：～￥％＋－×÷°№①②③④⑤⑥⑦⑧⑨⑩↑↓←→▲▼◆●○★♪♥✓'


def used_chars(bold=False):
    """bold=True 时剧本只取会用粗体显示的行（指令、选项、名字），对白正文不算，省一半体积"""
    s = set(ASCII + EXTRA)
    for pat in ('js/**/*.js', '*.html', 'css/*.css'):
        for f in (ROOT / 'site').glob(pat):
            if f.name.startswith('three.') or f.stat().st_size > 400_000 and 'scripts' not in str(f):
                continue
            t = f.read_text('utf-8', 'ignore')
            if 'scripts' in f.parts:
                t = '\n'.join(l if l[:1] in '!*?' else ('' if l[:2] == '//' else (l.split('：')[0] if bold else l)) for l in t.split('\n'))
            else:
                t = re.sub(r'(^|\s)//.*', '', re.sub(r'/\*.*?\*/', '', t, flags=re.S))      # 注释不算
            if bold and ('engine' in f.parts or 'kit' in f.parts or 'audio' in f.parts or 'chars' in f.parts):
                continue
            s |= {c for c in t if ord(c) > 0x7e and c.isprintable()}
    return s


def gb_level1():
    out = set()
    for hi in range(0xB0, 0xD8):
        for lo in range(0xA1, 0xFF):
            try:
                out.add(bytes([hi, lo]).decode('gb2312'))
            except UnicodeDecodeError:
                pass
    return out


def shards(weight):
    css = (PKG / f'lxgwwenkai-{weight}.css').read_text()
    for block in re.findall(r'@font-face\s*{(.*?)}', css, re.S):
        url = re.search(r'url\(["\']?\./?(files/[^)"\']+\.woff2)', block).group(1)
        cps = set()
        for a, b in re.findall(r'U\+([0-9A-Fa-f]+)(?:-([0-9A-Fa-f]+))?', re.search(r'unicode-range:([^;]+)', block).group(1)):
            cps.update(range(int(a, 16), int(b or a, 16) + 1))
        yield PKG / url, cps


def build(weight, chars, out):
    want = {ord(c) for c in chars}
    parts, got = [], set()
    for path, cps in shards(weight):
        need = (want & cps) - got
        if not need:
            continue
        f = TTFont(path)
        need &= set(f.getBestCmap())
        if not need:
            continue
        o = Options(); o.layout_features = []; o.hinting = False; o.notdef_outline = True
        o.drop_tables += ['GSUB', 'GPOS', 'GDEF', 'BASE', 'vhea', 'vmtx', 'STAT', 'DSIG', 'gasp', 'MATH', 'JSTF']
        o.name_IDs = [0, 1, 2, 4, 5, 6, 13, 14]
        s = Subsetter(o); s.populate(unicodes=need); s.subset(f)
        f.flavor = None
        b = io.BytesIO(); f.save(b); b.seek(0)
        parts.append(b); got |= need
    m = Merger().merge(parts)
    m.flavor = 'woff2'
    m.save(out)
    miss = ''.join(sorted(chr(c) for c in want - got if c > 0x7e))
    print(f'{out.name}: {len(got)} 字, {out.stat().st_size/1024:.0f} KB' + (f'  缺字: {miss[:80]}' if miss else ''))
    return out.stat().st_size


def early_chars():
    """标题、菜单、深圳和飞机上用得到的字：这几个模块和它们静态 import 的地图件"""
    J = ROOT / 'site/js'; seen = set()
    def walk(f):
        if f in seen or not f.exists() or 'lib' in f.parts: return
        seen.add(f)
        for m in re.findall(r"""(?:from|import)\s*['"](\.[^'"]+)['"]""", f.read_text('utf-8')): walk((f.parent / m).resolve())
    for f in ('main.js', 'maps/office.js', 'maps/plane.js', 'ui/titleScene.js', 'ui/mini/print.js', 'ui/mini/shoudao.js', 'ui/mini/wipe.js', 'story/scripts/ch0.js'): walk(J / f)
    s = set(ASCII + EXTRA)
    skip = {'finds.js', 'jiama.js', 'letters.js', 'enemies.js', 'stamps.js', 'codex.js'}
    for f in [*seen, ROOT / 'site/index.html', *(ROOT / 'site/css').glob('*.css')]:
        if f.name in skip or f.parent.name in ('songs', 'audio', 'engine') : continue
        t = re.sub(r'(^|\s)//.*', '', re.sub(r'/\*.*?\*/', '', f.read_text('utf-8'), flags=re.S))
        s |= {c for c in t if ord(c) > 0x7e and c.isprintable()}
    return s


def ranges(path):
    c = sorted(TTFont(path).getBestCmap()); out = []; a = b = c[0]
    for x in c[1:] + [None]:
        if x is not None and x == b + 1: b = x; continue
        out.append(f'U+{a:X}' if a == b else f'U+{a:X}-{b:X}'); a = b = x
    return ','.join(out), c


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    used, bold, early = used_chars() | gb_level1(), used_chars(True), early_chars()
    n = 0; css = []; sample = []
    for w, name, chars in (('regular', 'wenkai', used), ('bold', 'wenkai-bold', bold)):
        for part, c in (('a', chars & early), ('b', chars - early)):
            f = OUT / f'{name}-{part}.woff2'; n += build(w, c, f); r, cps = ranges(f)
            css.append(f"@font-face {{ font-family: WenKai; src: url(../fonts/{f.name}) format('woff2'); font-weight: {400 if w == 'regular' else 700}; font-display: block; unicode-range: {r}; }}")
            if part == 'b': sample.append(chr(cps[len(cps) // 2]))
    for old in ('wenkai.woff2', 'wenkai-bold.woff2'): (OUT / old).unlink(missing_ok=True)
    p = ROOT / 'site/css/base.css'; s = p.read_text(); p.write_text(re.sub(r'/\*fonts\*/.*?/\*/fonts\*/', lambda m: '/*fonts*/\n' + '\n'.join(css) + '\n/*/fonts*/', s, flags=re.S))
    p = ROOT / 'site/js/ui/fontlater.js'; s = p.read_text(); p.write_text(re.sub(r'const SAMPLE = .*', f"const SAMPLE = ['{sample[0]}', '{sample[1]}']", s))
    shutil.copy(PKG / 'OFL.txt', OUT / 'OFL.txt')
    print(f'合计 {n/1024/1024:.2f} MB')
    if n > 3 * 1024 * 1024:
        sys.exit('字体太大了')


if __name__ == '__main__':
    main()
