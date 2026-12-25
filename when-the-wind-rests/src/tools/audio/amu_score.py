"""《没写完的那首》夜市版 / 起风版：小节、速度、鼓谱、空拍。纯数据，不发声。
amu_song.py 用它排伴奏，也用它写 site/js/ui/mini/amu_chart.js。
鼓谱记法：每格一个十六分音符。o=咚 x=哒 p=拍 B=齐(咚+哒) _=空（大家一起停的那一拍的开头） .=没有
规矩：每一段只有一个基本律动，一直重复，同样的旋律配同样的打法；只在一段（或八小节）的最后一小节加花。后面再来的段落用同一个律动，只多打几下"""
import json, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
CHART = os.path.join(ROOT, 'site/js/ui/mini/amu_chart.js')
LANE = {'o': [0], 'x': [1], 'p': [2], 'B': [0, 1]}

class Song:
    """bars: [(段落id, 鼓谱串)]，串长＝这一小节有几个十六分音符"""
    def __init__(s, id, title, bpm, swing, bars, names, beat16, grp, tail):
        s.id, s.title, s.bpm, s.sw, s.tail, s.names = id, title, bpm, swing, tail, names
        s.q = 60 / bpm; s.x = s.q / 4; s.bars = []; p = 0
        for sec, pat in bars:
            pat = pat.replace(' ', ''); s.bars.append(dict(sec=sec, pat=pat, n=len(pat), p=p)); p += len(pat)
        s.total = p; s.len = round(s.at(p) + tail, 4); s.beat16, s.grp = beat16, grp; s.rests = []; s.notes = []; s.solo = None; s.lyrics = []
        for b in s.bars:
            for i, c in enumerate(b['pat']):
                for l in LANE.get(c, []): s.notes.append((b['p'] + i, l))
    def at(s, p):
        """第 p 个十六分（可带小数）→ 秒。摇摆：每个八分音符里前一格占 sw"""
        e, f = divmod(p, 2); return (e * 2 + (f * 2 * s.sw if f < 1 else 2 * s.sw + (f - 1) * 2 * (1 - s.sw))) * s.x
    def bar(s, i, pos=0): return s.bars[i]['p'] + pos
    def first(s, sec): return next(i for i, b in enumerate(s.bars) if b['sec'] == sec)
    def secbars(s, sec): return [i for i, b in enumerate(s.bars) if b['sec'] == sec]
    def rest(s, bar, pos, n16, big=False): s.rests.append(dict(p=s.bar(bar, pos), n=n16, big=big))
    def inrest(s, p): return any(r['p'] <= p < r['p'] + r['n'] for r in s.rests)
    def data(s):
        R = lambda v: round(v, 4)
        parts, meters, last, lm = [], [], None, None
        for b in s.bars:
            if b['sec'] != last: last = b['sec']; parts.append(dict(id=last, name=s.names[last], t=R(s.at(b['p']))))
            m = s.beat16(b['n'])
            if m != lm: lm = m; meters.append(dict(t=R(s.at(b['p'])), beat=R(m[0] * s.x), num=m[1], **({'grp': s.grp[b['n']]} if b['n'] in s.grp else {})))
        d = dict(title=s.title, len=s.len, bpm=s.bpm, swing=s.sw, parts=parts, notes=[dict(t=R(s.at(p)), lane=l) for p, l in sorted(s.notes)],
                 rests=[dict(t=R(s.at(r['p'])), len=R(s.at(r['p'] + r['n']) - s.at(r['p'])), beats=r['n'] // 4, big=r['big'], hint=False) for r in s.rests], meters=meters)
        if s.solo: d['solo'] = s.solo
        d['lyrics'] = [dict(t=R(s.at(p)), text=x) for p, x in s.lyrics]; return d

# ───────────────── 夜市版：102 拍，十六分带摇摆 ─────────────────
N = ['intro'] * 4 + ['verse'] * 8 + ['chorus'] * 8 + ['solo'] * 4 + ['loop'] * 8 + ['chorus2'] * 8 + ['hold'] + ['tail'] * 5
# 主歌律动 VA VB；副歌律动 CA CB（就是阿木信里那句：咚　咚哒　咚咚哒（空）咚哒）；花副歌 DA DB＝CA CB 每下前后多补几下
VA, VB, VF = 'o..x..o.p..x..o.', 'o..x..o.p.oxo.x.', 'o..x..o.oxoxoxB.'
CA, CB, CF = 'o..x..o.o.x.p.x.', 'o.o.x..._...o.x.', 'o.o.x...B..B..B.'
DA, DB, DE = 'B.xo..o.o.x.p.ox', 'oxo.x..._...oxox', 'B.xo..o.o.x.p.ox'
Z = '.' * 16
NP = [Z, Z, VA, VB] + [VA, VB] * 3 + [VA, VF] + [CA, CB] * 3 + [CA, CF] + [Z] * 4 + [Z] * 4 + ['....p.......p...'] * 3 + ['....p...oxoxoxB.'] + [DA, DB] * 3 + [DA, 'oxo.x...........'] + ['............o.x.'] + [DA, 'oxo.x...p...oxox', DE, 'oxo.x...oxoxoxo.', 'B...............']
assert len(N) == len(NP), (len(N), len(NP))
night = Song('night', '没写完的那首 · 夜市版', 102, .58, list(zip(N, NP)),
             dict(intro='前奏', verse='主歌', chorus='副歌', solo='玩花：随便打', loop='玩花：整条街跟上来', chorus2='副歌（花）', hold='大空', tail='尾'),
             lambda n: (4, n // 4), {}, 2.4)
c1, c2 = night.first('chorus'), night.first('chorus2')
for b in (c1 + 1, c1 + 3, c1 + 5, c2 + 1, c2 + 3, c2 + 5): night.rest(b, 8, 4)
night.rest(c2 + 7, 8, 20, True)
s0, l0 = night.first('solo'), night.first('loop')
night.solo = dict(rec=[round(night.at(night.bar(s0)), 4), round(night.at(night.bar(l0)), 4)], loop=[round(night.at(night.bar(l0)), 4), round(night.at(night.bar(c2)), 4)], bars=4, bpm=102)

# ───────────────── 起风版：168 拍，八分音符一直不变，7/8 和 4/4 交替 ─────────────────
# 主歌律动 7+7+7+8：三个七拍打法一模一样，八拍那小节多一个"拍"。慢一半的副歌：标志句拉长，四小节一句。冲回来：四小节一句 a 空 a 齐
G7, G8 = 'o.x.x...o.x.x.', 'o.x.x...o.x.p.x.'; H7, H8 = 'oxo.x...o.xox.', 'oxo.x...o.xop.x.'
FA, FB, FC = 'o.....x.o.x...x.', 'o.o.x..._...o.x.', 'o.o.x...B...o.x.'; KA, KB, KC = 'B.....x.o.xox.x.', 'oxo.x..._...oxo.', 'oxo.x...B...oxo.'
T3 = 'o.x.x.o.x.x.o...x...p...'; HIT = 'B.....B.....B...'
W = [('intro', x) for x in ['.' * 14] * 3 + ['.' * 16] + ['o...x...o.x.x.'] * 3 + ['o...x...o.x.p.x.']]
W += [('verse', x) for x in ([G7] * 3 + [G8]) * 3 + [G7] * 3 + ['o.x.x...oxo.B.B.']] + [('turn', HIT)]
W += [('half', x) for x in ['o.....x...o.x...', 'o...x.....o.x...', 'o...o...x...o.x.', '........o...x...'] + ['o.....x...o.x...', 'o...x.....o.x...', 'o...o...x...o.x.', '........oxoxoxo.']]
W += [('chorus', x) for x in [FA, FB, FA, FC, FA, FB, FA, HIT]]
W += [('three', x) for x in [T3] * 3 + ['o.x.x.o.x.x.B...B...B...', 'B.....B...']]
W += [('verse2', x) for x in [H7] * 3 + [H8] + [H7] * 3 + ['oxo.x...oxo.B.B.']]
W += [('chorus2', x) for x in [KA, KB, KA, KC, KA, KB, KA]]
W += [('hold', '.' * 16)] * 4
W += [('tail', x) for x in [KA, KC, KA, KC, KA, KC, KA, 'oxo.x.x.oxoxoxo.']]
W += [('end', 'B.....B.....B...'), ('end', 'B...............')]
wind = Song('wind', '没写完的那首 · 起风版', 168, .5, W,
            dict(intro='前奏', verse='主歌 7+7+7+8', turn='一起砸', half='副歌：慢一半', chorus='副歌：冲回来', three='突然变三拍', verse2='主歌再来', chorus2='副歌（高一个调）', hold='大空', tail='尾', end='收'),
            lambda n: {14: (2, 7), 16: (4, 4), 24: (6, 4), 10: (2, 5)}[n], {14: [2, 2, 3], 10: [3, 2]}, 1.6)
h, f, g = wind.first('half'), wind.first('chorus'), wind.first('chorus2')
wind.rest(h + 3, 0, 8); wind.rest(h + 7, 0, 8); wind.rest(f + 1, 8, 4); wind.rest(f + 5, 8, 4); wind.rest(g + 1, 8, 4); wind.rest(g + 5, 8, 4)
wind.rest(wind.first('hold'), 0, 64, True)

L = ['下关的风吹了一整夜', '吹翻谁家晾着的蓝', '你说等等，等风停了就走', '我说好啊，反正也不急']
v = night.first('verse'); night.lyrics = [(night.bar(v + 2 * i), t) for i, t in enumerate(L)]
night.lyrics += [(night.bar(c1), '啦——'), (night.bar(c1 + 4), '啦——啦——'), (night.bar(s0), ''), (night.bar(c2), '啦——'), (night.bar(c2 + 4), '啦——啦——'), (night.bar(c2 + 7, 8), ''), (night.bar(night.first('tail')), '啦——'), (night.bar(len(night.bars) - 1), '')]
v = wind.first('verse'); wind.lyrics = [(wind.bar(v + 4 * i), t) for i, t in enumerate(L)]
wind.lyrics += [(wind.bar(h), '啦——'), (wind.bar(h + 4), '啦——啦——'), (wind.bar(f), '啦——'), (wind.bar(wind.first('three')), ''), (wind.bar(wind.first('verse2')), '米线坨了　你还没来'), (wind.bar(wind.first('verse2') + 4), '那我先坐下　你慢慢来'), (wind.bar(g), '啦——'), (wind.bar(wind.first('hold')), ''), (wind.bar(wind.first('tail')), '啦——啦——'), (wind.bar(wind.first('end')), '')]
SONGS = dict(night=night, wind=wind)

# ───────────────── 打不打得到 ─────────────────
def check(s):
    """两个拇指：同一只手 ≥110ms（往中间下方挪一次再要 ≥140ms），不同时刻之间 ≥75ms。拍子由哪只手打，动态规划找一条最宽松的"""
    ev = {}
    for p, l in s.notes: ev.setdefault(p, set()).add(l)
    ts = sorted(ev); T = [s.at(p) for p in ts]; bad = []
    gaps = [b - a for a, b in zip(T, T[1:])]
    if min(gaps) < .075: bad.append(('间隔', round(min(gaps) * 1000)))
    st = {((-9, 0), (-9, 0)): 9.}       # (左手上次时间, 位置), (右手…) → 沿途最小余量
    for p, t in zip(ts, T):
        l = ev[p]; nx = {}
        for (L_, R_), m in st.items():
            for h in ([('L',)] if l == {0} else [('R',)] if l == {1} else [('L', 'R')] if l == {0, 1} else [('L',), ('R',)]):
                pos = 2 if l == {2} else 0; k, a, b = m, L_, R_
                for w in h:
                    q = L_ if w == 'L' else R_; need = .140 if q[1] != pos else .110; k = min(k, t - q[0] - need)
                    if w == 'L': a = (t, pos)
                    else: b = (t, pos)
                if k >= -1e-6 and nx.get((a, b), -9) < k: nx[(a, b)] = k
        if not nx: bad.append(('手不够', s.where(p) if hasattr(s, 'where') else p, round(t, 2), l)); nx = {((t, 0), (t, 0)): 0}
        st = nx
    for p, l in s.notes:
        if s.inrest(p): bad.append(('空里有音', p))
    return bad, round(min(gaps) * 1000), round(max(st.values()) * 1000)
def density(s):
    T = sorted({p for p, _ in s.notes}); ts = [s.at(p) for p in T]; d = s.data()['parts']; o = {}
    for a, b in zip(d, d[1:] + [dict(t=s.len)]):
        n = sum(a['t'] - 1e-3 <= t < b['t'] - 1e-3 for t in ts); o[a['id']] = (n, round(n / (b['t'] - a['t']), 1))
    played = sum((s.at(s.bars[i]['p'] + s.bars[i]['n']) - s.at(s.bars[i]['p'])) for i, b in enumerate(s.bars) if any(c in 'oxpB' for c in b['pat']))
    pk = lambda w: max(sum(t <= u < t + w for u in ts) / w for t in ts)
    return o, len(ts), round(len(ts) / played, 2), pk(1), pk(2)
def write_chart():
    j = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
    out = ['// 由 tools/audio/amu_song.py 生成，别手改（谱在 tools/audio/amu_score.py）。t 都是伴奏文件里的秒，摇摆和停顿已经算进去。',
           '// lane：0 咚　1 哒　2 拍；同一时刻 0 和 1 都有＝齐。rests：大家一起停住的地方，beats＝停几拍（按 meters 里四分音符的 beat 数），big＝最长的那个。',
           '// meters：从 t 起一拍多长、一小节几拍；grp＝这一小节怎么分组（7/8 按 2+2+3 数）。solo：rec 里随便打，loop 放两遍。', 'export const SONGS = {']
    for k, s in SONGS.items():
        out.append(f'  {k}: {{'); d = s.data()
        for a, b in d.items(): out.append(f'    {a}: {j(b)},')
        out.append('  },')
    out += ['}', '/** 同一时刻的音并成一下：[{t, lanes:[0,1]}] */',
            'export const hits = (id) => { const o = []; for (const n of SONGS[id].notes) { const l = o[o.length - 1]; if (l && Math.abs(l.t - n.t) < 1e-3) l.lanes.push(n.lane); else o.push({ t: n.t, lanes: [n.lane] }); } return o; }',
            '/** t 秒在哪一段 */', 'export const partAt = (id, t) => { let r = SONGS[id].parts[0]; for (const p of SONGS[id].parts) if (p.t <= t + 1e-6) r = p; return r; }', '']
    open(CHART, 'w', encoding='utf8').write('\n'.join(out))
if __name__ == '__main__':
    write_chart()
    for k, s in SONGS.items():
        b, g, m = check(s); print(k, '长', s.len, '小节', len(s.bars), '最小间隔ms', g, '手余量ms', m, '问题', b); o, n, a, p1, p2 = density(s); print('  ', o); print('   下数', n, '平均/秒', a, '最密1秒', p1, '最密2秒平均', p2, 'solo', s.solo, 'rests', [(r['t'], r['len'], r['beats']) for r in s.data()['rests']])
