#!/usr/bin/env python3
"""Add (or replace) one finalized sticker in the app.

Run from anywhere:
  python3 stickers/tools/add.py --id s9_p3_1 --src /path/to/480.gif \
      --name 就一口 --desc 他一口全吞她反杀 --set set9 --cats EW \
      --keys "就一口 蛋糕 一口吞" [--date 2026-12-06] [--poster 0.22] [--who b]

What it does: shrinks the 480 original to a 240 transparent GIF, checks the
background really is transparent, writes g/<id>.<hash8>.gif and
p/<id>.<hash8>.webp, updates tools/meta.tsv and stickers.json (bumping v).
It does not commit or push. Needs ffmpeg, Pillow, pypinyin.

Rules it enforces: transparent background; no real names (the repo is
public; the names to refuse live in a file outside the repo); a redone sticker gets a new file name and the old file is left alone.
"""
import argparse, datetime, hashlib, json, os, re, subprocess, sys, tempfile, time
from PIL import Image, ImageSequence
from pypinyin import lazy_pinyin, Style

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
JSON_PATH = os.path.join(ROOT, 'stickers.json')
META_PATH = os.path.join(HERE, 'meta.tsv')
CATS = 'TXSKHJBERDW'
# Real names must never reach this public repo, and that includes this file.
# The list is read from a file kept outside the repo: one name per line, at
# $TIETIE_NAMES or ~/.config/tietie/names.txt. Without it the check is skipped.
def real_names():
    path = os.environ.get('TIETIE_NAMES') or os.path.expanduser('~/.config/tietie/names.txt')
    if not os.path.exists(path):
        print('add.py: no names file at ' + path + '; real-name check skipped', file=sys.stderr)
        return []
    return [l.strip() for l in open(path, encoding='utf-8') if l.strip()]
# Spoken synonyms: if a sticker has any word of a group, it gets the whole group.
SYN = [['娃', '孩子', '宝宝', '儿子', '小孩', '带娃'], ['伞', '雨伞', '撑伞', '打伞'], ['包', '包包'],
       ['头巾', '毛巾', '浴巾'], ['白T', 'T恤', '短袖'], ['树袋熊', '考拉'], ['便签', '便利贴'],
       ['投降', '认输', '白旗', '举白旗'], ['踢', '踹', '踢人', '踢飞'], ['融化', '化了', '一滩', '瘫', '躺平'],
       ['头发炸', '炸毛'], ['好累', '累', '累死', '累了'], ['问号', '疑惑', '疑问'], ['亲', '亲亲', '亲一下'],
       ['害羞', '脸红'], ['辣', '好辣'], ['洗澡', '洗完澡'], ['求救', '救命'], ['生气', '气鼓鼓'],
       ['猫', '猫猫', '猫咪'], ['电脑', '加班', '工作'], ['睡觉', '睡了', '困'], ['哭', '大哭', '哭了', '眼泪'],
       ['镜子', '照镜子'], ['手机', '玩手机'], ['被子', '盖被'], ['按摩', '按一按', '捏肩', '按腰'],
       ['奶茶', '喝奶茶'], ['下雨', '淋雨', '雨']]
HAN = re.compile(r'[一-鿿]')


def pinyin(tokens):
    out = []
    for t in tokens:
        t = re.sub(r'[^一-鿿A-Za-z0-9]', '', t)
        if not HAN.search(t):
            continue
        out += [''.join(lazy_pinyin(t, style=Style.FIRST_LETTER)).lower(), ''.join(lazy_pinyin(t)).lower()]
    return ' '.join(dict.fromkeys(out))


def die(msg):
    sys.exit('add.py: ' + msg)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--id', required=True)
    ap.add_argument('--src', required=True, help='the 480 original GIF')
    ap.add_argument('--name', required=True)
    ap.add_argument('--desc', default='')
    ap.add_argument('--set', required=True, dest='set_id')
    ap.add_argument('--set-name', help='only when the set id is new')
    ap.add_argument('--cats', required=True, help='letters from ' + CATS)
    ap.add_argument('--keys', required=True, help='search words, space separated')
    ap.add_argument('--who', default='b', choices=['h', 'm', 'b'])
    ap.add_argument('--date', default=datetime.date.today().isoformat())
    ap.add_argument('--poster', type=float, help='0..1, which frame is the thumbnail; default: the fullest frame')
    a = ap.parse_args()

    names = real_names()
    for text in (a.id, a.name, a.desc, a.keys):
        for n in names:
            if n.lower() in text.lower():
                die(f'real name "{n}" in "{text}". Use 老婆 / 老公 / 娃 / 猫.')
    if not re.fullmatch(r'[a-z0-9_]+', a.id):
        die('id must be lowercase letters, digits and _')
    bad = [c for c in a.cats if c not in CATS]
    if bad or not a.cats:
        die(f'unknown category letters {bad}; use {CATS}')
    if not os.path.exists(a.src):
        die('no such file: ' + a.src)

    # 1. The original must be transparent in every frame's corners.
    frames = [f.convert('RGBA') for f in ImageSequence.Iterator(Image.open(a.src))]
    w, h = frames[0].size
    corners = [(1, 1), (w - 2, 1), (1, h - 2), (w - 2, h - 2)]
    opaque = sum(1 for f in frames if any(f.getpixel(c)[3] > 128 for c in corners))
    if opaque:
        die(f'{opaque} of {len(frames)} frames have an opaque corner: the background is not transparent. '
            'WeChat would show a square. Fix the original first.')

    # 2. 240 GIF that keeps transparency.
    tmp = tempfile.NamedTemporaryFile(suffix='.gif', delete=False).name
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a.src, '-filter_complex',
                    '[0:v]scale=240:240:flags=lanczos,split[a][b];[a]palettegen=reserve_transparent=1[p];'
                    '[b][p]paletteuse=alpha_threshold=128:dither=none', '-gifflags', '-transdiff', tmp], check=True)
    out = Image.open(tmp)
    if 'transparency' not in out.info:
        die('the 240 GIF lost its transparency')
    if out.n_frames != len(frames):
        die(f'frame count changed: {len(frames)} -> {out.n_frames}')
    digest = hashlib.sha256(open(tmp, 'rb').read()).hexdigest()[:8]
    g_rel, p_rel = f'g/{a.id}.{digest}.gif', f'p/{a.id}.{digest}.webp'
    os.makedirs(os.path.join(ROOT, 'g'), exist_ok=True)
    os.makedirs(os.path.join(ROOT, 'p'), exist_ok=True)
    os.replace(tmp, os.path.join(ROOT, g_rel))

    # 3. Thumbnail: the chosen frame, or the frame with the most drawn pixels.
    if a.poster is not None:
        idx = min(len(frames) - 1, max(0, int(len(frames) * a.poster)))
    else:
        idx = max(range(len(frames)), key=lambda i: sum(frames[i].getchannel('A').histogram()[128:]))
    frames[idx].resize((240, 240), Image.LANCZOS).save(os.path.join(ROOT, p_rel), 'WEBP', quality=82, method=6)

    # 4. Search words, with synonym groups.
    keys = a.keys.split()
    for grp in SYN:
        if any(x in keys for x in grp):
            keys += [x for x in grp if x not in keys]
    keys = list(dict.fromkeys(keys))
    desc_parts = [x.strip() for x in a.desc.split('·') if x.strip()]
    item = {'id': a.id, 'n': a.name, 'd': ' · '.join(desc_parts), 'set': a.set_id, 'w': a.who, 'c': list(a.cats),
            'k': ' '.join(keys), 'py': pinyin([a.name] + desc_parts + keys), 'g': g_rel, 'p': p_rel,
            'a': a.date, 'z': os.path.getsize(os.path.join(ROOT, g_rel))}

    # 5. stickers.json: replace in place, or put it after the last sticker of its set.
    doc = json.load(open(JSON_PATH, encoding='utf-8'))
    if a.set_id not in [s['id'] for s in doc['sets']]:
        if not a.set_name:
            die(f'set "{a.set_id}" is new: pass --set-name')
        doc['sets'].insert(0, {'id': a.set_id, 'name': a.set_name})
    items = doc['items']
    old = next((i for i, it in enumerate(items) if it['id'] == a.id), None)
    if old is not None:
        items[old] = item
        verb = 'replaced'
    else:
        same = [i for i, it in enumerate(items) if it['set'] == a.set_id]
        items.insert(same[-1] + 1 if same else 0, item)
        verb = 'added'
    doc['v'] = max(int(time.time()), doc['v'] + 1)
    json.dump(doc, open(JSON_PATH, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

    # 6. meta.tsv keeps the hand-written part (who, categories, words before synonyms).
    rows = [l.rstrip('\n') for l in open(META_PATH, encoding='utf-8')] if os.path.exists(META_PATH) else []
    row = '\t'.join([a.id, a.who, a.cats, ' '.join(a.keys.split())])
    rows = [row if r.split('\t')[0] == a.id else r for r in rows]
    if row not in rows:
        rows.append(row)
    open(META_PATH, 'w', encoding='utf-8').write('\n'.join(rows) + '\n')

    print(f'{verb} {a.id}: {g_rel} ({item["z"] // 1024}K, {len(frames)} frames, thumbnail frame {idx}); '
          f'{len(items)} stickers, v={doc["v"]}')


if __name__ == '__main__':
    main()
