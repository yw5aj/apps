"""两版的编曲：谁在哪儿弹什么。由 amu_song.py 调用（M 是它的模块）。竖着看一格就是一个十六分音符"""
def rng(s, *ids): return [i for i, b in enumerate(s.bars) if b['sec'] in ids]

# 主歌、副歌还是原来那条旋律，只是把落点往前往后挪了十六分
NV = '-:2 3:3 3:2 2:1 3:5 5:3 | 2:3 2:2 1:1 2:7 -:3 | -:2 1:3 1:2 6,:1 1:5 3:3 | 2:3 1:2 1:1 6,:7 -:3 | -:2 3:3 3:2 2:1 3:5 5:3 | 6:3 5:2 5:1 3:7 -:3 | -:2 1:2 2:1 3:2 5:6 3:3 | 2:9 -:7'
NA = '-:16 | -:10 5:2 6:1 5:3 | -:16 | -:10 3:2 5:1 6:3 | -:16 | -:10 1\':2 6:1 5:3 | -:16 | -:9 5,:2 1:2 2:3'
NC = '6:6 6:1 5:3 3:5 2:8 -:9 | 5:6 5:1 3:3 2:5 1:8 -:9 | 3:6 2:1 3:3 5:6 | 5:4 3:2 2:2 -:4 2:3 1:13 -:4 | -:16'
NH = "1':6 1':1 7:3 5:5 5:8 -:9 | 7:6 7:1 5:3 5:5 3:8 -:9 | 6:6 4:1 6:3 1':6 | 1':4 5:2 5:2 -:4 7:3 3:13 -:4 | -:16"
def night(M, s):
    B = M.Band(s, 67, 11); T = B.track; S = lambda *i: rng(s, *i); I, V, C, R, L, D, O = S('intro'), S('verse'), S('chorus'), S('solo'), S('loop'), S('chorus2'), S('tail')
    T('kick', 'rhythm', -20.5, send=.03, drive=1.1); T('snare', 'rhythm', -21, send=.16, pan=.04); T('rim', 'rhythm', -26, send=.25, pan=.2); T('hat', 'rhythm', -30.5, send=.04, pan=.3); T('shaker', 'rhythm', -31, send=.06, pan=-.35); T('tamb', 'rhythm', -35, send=.2, pan=.45); T('crash', 'rhythm', -31, send=.25, pan=-.2)
    T('bass', 'harmony', -20.5, send=.02, drive=1.3, hp=36, grit=.5); T('gtr', 'harmony', -26, send=.1, pan=-.42, hp=260); T('ep', 'harmony', -26, send=.22, pan=.3, hp=170); T('sx', 'harmony', -27.5, send=.14, pan=.5, hp=200); T('str', 'harmony', -32, send=.35, hp=240)
    T('nylon', 'melody', -21.5, send=.2, pan=.06, hp=120); T('harp', 'melody', -23, send=.3, pan=-.08)
    T('vox', 'crowd', -19, send=.17, air=False); T('street', 'crowd', -20.5, send=.22, air=False); T('claps', 'crowd', -26, send=.2, air=False); T('breath', 'crowd', -34, send=.15, air=False); T('air', 'crowd', -44, send=0, air=False)
    ch = '4^9 | 5 | 3m7 | 6m9 | 2m9 | 5s4 5 | 1add9 | 1/7'
    B.chords(I, '1add9 | 1add9 | 6m9 | 4^9'); B.chords(V, '1add9 | 5/7 | 6m9 | 4^9 | 1/3 | 2m9 | 4^9 | 5s4 5'); B.chords(C, ch); B.chords(R + L, '6m9 | 6m9 | 4^9 | 4^9 | 6m9 | 4^9 | 6m9 | 4^9 | 6m9 | 4^9 | 2m9 | 5s4 5'); B.chords(D, ch); B.chords(O, '2m9 | 5s4 5 | 6m9 | 4^9:5 5s4 | 1add9')
    # 节奏：反拍军鼓 + 带摇摆的踩镲。鼓组只给底，花的地方留给她
    B.drum('kick', 'kick', V, 'X.....x...X..... X.....x..,X.....', vars=1); B.drum('snare', 'snare', V, '....X.......X...'); B.drum('hat', 'hat', V, 'o,x,o,x,o,x,o,xo')
    B.drum('hat', 'hat', I, 'x...x...x...x... x...x...x.o.x.o. o,x,o,x,o,x,o,x,'); B.drum('rim', 'tock', I, '....x.......x...', vars=1); B.drum('kick', 'kick', I[1:], '................ X.....x...X..... X.....x...X...x.', vars=1); B.drum('shaker', 'shaker', I[2:] + V[4:], 'o,x,o,x,o,x,o,x,')
    B.drum('kick', 'kick', C, 'X.....x...X..... X..x..........x. X.....x...X..... X..x..........x. X.....x...X..... X..x....X....... X.....x...X..... X.......X..X..X.', vars=1)
    B.drum('snare', 'snare', C, '....X.......X... ....X.......X... ....X.......X... ....X.......X... ....X.......X..o ....X...X...X... ....X.......X... ....X.o.X..X..X.'); B.drum('hat', 'hat', C, 'o,x,o,x,o,x,o,xo o,x,o,x,,,,,o,x,'); B.drum('shaker', 'shaker', C, 'x,o,x,o,x,o,x,o,')
    # 玩花：先剩贝斯和沙锤，然后两小节两小节地加人
    B.drum('shaker', 'shaker', R + L, 'X,o,X,o,X,o,X,o,', vel=1.05); B.drum('hat', 'hat', L[1:], 'o,x,o,x,o,x,o,xo'); B.drum('rim', 'tock', L[:4], '....x..o....x...', vars=1); B.drum('kick', 'kick', L[2:], 'X.....x...X.....', vars=1); B.drum('snare', 'snare', L[4:], '....X.......X... ....X.......X... ....X.......X... ....X...x...X.XX'); B.drum('tamb', 'tamb', L[4:], '..x...x...x...x.', vars=1)
    B.drum('kick', 'kick', D, 'X..x..x...X..x.. X..x..x.......x. X..x..x...X..... X..x..x.......x. X..X..X..X..X..X ..X..X..X...X.X. X..x..x...X..x.. X..x..x.........', vars=1); B.drum('snare', 'snare', D, '....X..,.,..X..o ....X.......X... ....X..,.,..X..o ....X.......X... ....X.......X... ....X.......X.X. ....X..,.,..X... ....X...........')
    B.drum('hat', 'hat', D, 'x,x,x,x,x,x,x,xo'); B.drum('shaker', 'shaker', D, 'x,o,x,o,x,o,x,o,'); B.drum('tamb', 'tamb', D, '..x...x...x...x.', vars=1)
    B.drum('kick', 'kick', O, 'X..x..x...X..x.. X..x..x...X..x.. X..X..X..X..X..X ..X..X.......... X...............', vars=1); B.drum('snare', 'snare', O, '....X..,.,..X..o ....X..,.,..X..o ....X.......X... ..X..X..o.o.x.X. X...............'); B.drum('hat', 'hat', O[:3], 'x,x,x,x,x,x,x,xo'); B.drum('tamb', 'tamb', O[:3], '..x...x...x...x.', vars=1); B.drum('shaker', 'shaker', O[:3], 'x,o,x,o,x,o,x,o,')
    for b in (C[0], D[0], D[4], O[0], O[4]): B.drum('crash', 'bo', [b], 'X...............', vars=1)
    B.put('crash', M.bank.need('drum', 'swell', 0), s.bar(D[0]) - 17, .8, off=s.at(s.bar(D[0])) - s.at(s.bar(D[0]) - 17) - 1.89)
    # 贝斯：切分，跟她的第一下和第四格咬住；副歌替那句标志鼓点托底
    eb = 'ebass'; B.bass('bass', eb, I[1:], '..........r.5.a. r..r..R.0.r.5.7. r..r..R.0..r5.a.'); B.bass('bass', eb, V, 'r..r..R.0.r.5.7. r..r..R.0..r5.a.')
    B.bass('bass', eb, C, 'r..r..x.r.R.x.5. r.r.R.0.....r.a. r..r..x.r.R.x.5. r.r.R.0.....r.a. r..r..x.r.R.x.5. r.r.R.0.r...r.a. r..r..x.r.R.x.5. r.r.R.0.r..r..a.')
    B.bass('bass', eb, R + L[:4], 'r..r..R.0.r.7.5. r..r..R.0.5.7.R.', gate=.72); B.bass('bass', eb, L[4:], 'r..r..R.x.r.7.5. r..r..R.x.5.7.R. r..r..R.x.r.7.5. r..r..R.r.r.R.a.', gate=.75)
    B.bass('bass', eb, D, 'r..r..R.r.R.x.5x r.r.R.x.....r.a. r..r..R.r.R.x.5x r.r.R.x.....r.a. r..R..r..5..r..R ..r..R..r...R.a. r..r..R.r.R.x.5x r.r.R.0.........'); B.bass('bass', eb, O, 'r..r..R.r.R.x.5x r.r.R.x.r.R.r.a. r..R..r..5..r..R ..r..r.......... r...............')
    # 吉他闷着切，电钢琴垫，三弦当电风琴使
    B.comp('gtr', 'steel', I[3:] + V, '..x...xc..x.x.c. ..x..xc...x.xcx.', (59, 74)); B.comp('gtr', 'steel', C, 'x.xc..xcx.xc..x. x.xc..c.....x.c.', (59, 76)); B.comp('gtr', 'steel', L[2:], '..x...xc..x.x.c. ..x..xc...x.xcx.', (59, 74)); B.comp('gtr', 'steel', D + O[:3], 'xxxc.xxcxxxc.xcx xxxc.xc.....xxcx', (59, 77))
    B.comp('ep', 'epiano', I, 'C............... C............... C.....C......... C.....C.......c.', (55, 71), 4, .7); B.comp('ep', 'epiano', V, 'C......c......c. C..c......C.....', (55, 71), 4, .68); B.comp('ep', 'epiano', C, 'C......C........ C..c..c.....c..c', (56, 73), 4, .74)
    B.comp('ep', 'epiano', L[2:], 'C......c......c. C..c......C.....', (55, 71), 4, .7); B.comp('ep', 'epiano', D, 'C..c..C...c..c.. C..c..c.....c..c', (57, 74), 4, .8); B.comp('ep', 'epiano', O, 'C..c..C...c..c.. C..c..c...c.c..c C..C..C..C..C..C ..c..c.......... C...............', (57, 74), 4, .8)
    B.pluckmel('sx', 'sanxian', B.mel(L[4], "6,:2 1:1 3:3 1:2 6,:1 1:2 -:5 | 6,:2 1:1 4:3 1:2 6,:1 1:2 -:5 | 6,:2 1:1 3:3 5:2 3:1 1:2 -:5 | 2:2 4:1 5:3 7:2 1':1 2':4 -:3"), .8, 0, .7, .05)
    B.pluckmel('sx', 'sanxian', B.mel(D[0], "-:11 6:1 5:2 3:2 | -:12 2:1 3:1 5:2 | -:11 5:1 3:2 2:2 | -:12 1:1 2:1 3:2 | 6:3 1':3 6:3 1':3 6:3 5:1 | -:2 5:3 2:3 5:4 7:2 2':2 | -:11 3:1 5:2 1':2 | -:16"), .8, 0, .7, .05)
    B.pad('str', 'strings', C[4:7], vel=.7); B.pad('str', 'strings', L[6:], vel=.7, att=.8); B.pad('str', 'strings', D, vel=.85); B.pad('str', 'strings', O, vel=.85)
    # 旋律
    B.pluckmel('nylon', 'nylon', B.mel(V[0], NV), .9, 0); B.solo('harp', 'harmonica', B.mel(I[2], "5:3 6:2 1':1 2':8 -:2 | -:2 1':2 6:1 5:3 6:6 -:2"), .7); B.solo('harp', 'harmonica', B.mel(V[0], NA), .72)
    B.solo('harp', 'harmonica', B.mel(C[0], "-:28 5:2 1':1 2':1 | -:28 6:2 1':1 2':1 | 3:6 2:1 3:3 5:6 | 5:4 3:2 2:2 -:4 2:3 1:13 -:4 | -:2 3':2 2':1 1':3 -:8"), .72)
    B.solo('harp', 'harmonica', B.mel(L[4], "-:2 6:2 1':1 2':2 3':6 -:3 | -:2 3':2 2':1 1':2 6:6 -:3 | -:2 6:2 1':1 2':2 3':4 5':2 -:3 | 4':5 3':1 2':8 -:2"), .82)
    B.solo('harp', 'harmonica', B.mel(D[0], "6:6 6:1 5:3 3:5 2:8 -:5 5:2 1':1 2':1 | 5:6 5:1 3:3 2:5 1:8 -:5 6:2 1':1 2':1 | 3:6 2:1 3:3 5:6 | 5:4 3:2 2:2 -:4 2:3 1:13 -:4 | -:2 3':2 2':2 1':2 -:8"), .84); B.solo('harp', 'harmonica', B.mel(O[0], "3':6 2':1 3':3 5':6 | 5':4 3':2 2':6 7:3 1':17 | -:2 1':3 2':6 -:5 | 3'v:14 -:2"), .84)
    # 人声：第一遍阿坤一个人，第二遍整条街
    k = 55; M.lead_voice(B, 'vox', B.mel(C[0], NC, k)); M.lead_voice(B, 'vox', B.mel(D[0], NC, k), 2)
    E = '3:6 2:1 3:3 5:6 | 5:4 3:2 2:2 -:4 2:3 1:13 -:4 | -:2 6:3 5:8 -:3 | 1:13 -:3'; EH = "6:6 4:1 6:3 1':6 | 1':4 5:2 5:2 -:4 7:3 3:13 -:4 | -:2 1':3 7:8 -:3 | 5:13 -:3"
    M.crowd_voice(B, 'street', B.mel(D[0], NC, k) + B.mel(O[0], E, k), 10, 3, B.mel(D[0], NH, k) + B.mel(O[0], EH, k)); M.lead_voice(B, 'vox', B.mel(O[0], E, k), 4)
    M.claps(B, 'claps', C, '....x.......x...', 2, 9); M.claps(B, 'claps', L[2:], '....x.......x...', 3, 9, 6); M.claps(B, 'claps', D, '....x.......x...', 9, 14, 7); M.claps(B, 'claps', O[:3], '....x.......x...', 14, 14, 9); M.claps(B, 'claps', O[3:4], '..x..x..........', 14, 14, 10)
    # 大空：留一点风；快回来的时候有人吸了一口气（夜市版给这个提示，起风版不给）
    import numpy as np; r = np.random.default_rng(4); t = s.at(s.bar(s.first('hold'), 12)); m = int(.6 * M.sr); br = M.bp(r, m, 900, 3200) * np.linspace(0, 1, m) ** 1.6; q = int(.06 * M.sr); br[-q:] *= np.linspace(1, 0, q); j = int((t - .07) * M.sr) - m; B.t['breath'].y[j:j + m] += br[:, None] * .1
    air(M, B, 'air', .02, 9); return B

def air(M, B, tid, g, seed, spans=None):
    """一直在的一点风。大小慢慢乱晃，跟拍子没关系，也不会在哪儿变大来提示人"""
    import numpy as np; r = np.random.default_rng(seed); n = B.n; t = np.arange(n) / M.sr
    for c in (0, 1):
        w = M.bp(r, n, 180, 620) * (.8 + .05 * np.sin(2 * np.pi * t * .173 + c * 1.1) + .04 * np.sin(2 * np.pi * t * .291 + 2 + c)); B.t[tid].y[:, c] += (w * g).astype(M.f32)

WA = "-:2 3:2 3:2 2:2 3:4 5:2 | 2:2 2:2 1:2 2:8 | -:2 1:2 1:2 6,:2 1:4 3:2 | 2:2 1:2 1:2 6,:8 -:2"
WB = "-:2 3:2 3:2 2:2 3:4 5:2 | 6:2 5:2 5:2 3:8 | -:2 1:2 2:2 3:2 5:4 3:2 | 2:14 -:2"
WH = '6:12 6:4 5:4 3:12 2:16 -:16 | 5:12 5:4 3:4 2:12 1:16 -:16'
WF = '6:6 6:2 5:2 3:6 2:8 -:8 | 5:6 5:2 3:2 2:6 1:8 -:8 | 3:6 2:2 3:2 5:6 | 5:4 3:2 2:2 -:4 2:4 | 1:14 -:2'
WG = "1':6 1':2 7:2 5:6 5:8 -:8 | 7:6 7:2 5:2 5:6 3:8 -:8 | 6:6 4:2 6:2 1':6 | 1':4 5:2 5:2 -:4 7:4 | 3:14 -:2"
W3 = "6:4 6:2 5:4 3:2 2:10 -:2 | 5:4 5:2 3:4 2:2 1:10 -:2 | 3:4 2:2 3:4 5:2 5:6 3:6 | 2:12 2:4 4:4 5:4 | 5:6 5:4"
def wind(M, s):
    B = M.Band(s, 67, 23); T = B.track; S = lambda *i: rng(s, *i); I, V, U, H, C, X, Y, D, O, E = (S(i) for i in ('intro', 'verse', 'turn', 'half', 'chorus', 'three', 'verse2', 'chorus2', 'tail', 'end'))
    T('kick', 'rhythm', -20.5, send=.04, drive=1.1); T('snare', 'rhythm', -21.5, send=.16, pan=.04); T('hat', 'rhythm', -31, send=.04, pan=.3); T('shaker', 'rhythm', -32, send=.06, pan=-.35); T('tamb', 'rhythm', -34, send=.18, pan=.45); T('tang', 'rhythm', -23, send=.25, pan=-.1); T('crash', 'rhythm', -30, send=.25, pan=-.2)
    T('bass', 'harmony', -20.5, send=.02, drive=1.3, hp=36, grit=.45); T('gtr', 'harmony', -26, send=.12, pan=-.4, hp=200); T('ost', 'harmony', -27, send=.16, pan=.42, hp=180); T('str', 'harmony', -29, send=.35, hp=220); T('wind', 'harmony', -40, send=0, air=False)
    T('sx', 'melody', -22.5, send=.18, pan=.08, hp=150); T('dizi', 'melody', -23, send=.3, pan=-.1); T('harp', 'melody', -24, send=.28, pan=.12)
    T('vox', 'crowd', -19.5, send=.2, air=False); T('street', 'crowd', -20, send=.22, air=False); T('claps', 'crowd', -26, send=.2, air=False)
    va, vb = '1add9 | 5/7 | 6m7 | 4^9', '1/3 | 2m9 | 4add9 | 5s4'; ch = '4^9 | 5 | 3m7 | 6m9 | 2m9 | 5s4 5'; K2 = 69
    B.chords(I, '1add9 | 1add9 | 1add9 | 1add9 | ' + va); B.chords(V, ' | '.join([va, vb, va, vb])); B.chords(U, '4^9:6 5s4:6 5:4'); B.chords(H, '4^9 | 4^9 | 5 | 5 | 3m7 | 3m7 | 6m9 | 5s4 5'); B.chords(C, ch + ' | 1add9 | 4^9:6 5s4:6 5:4')
    B.chords(X, '4^9 5 | 3m7 6m9 | 2m9 1/3 | 5s4:12 2m7:4 4^9:4 5:4 | 5s4:6 5:4'); B.chords(Y, va + ' | ' + vb); B.chords(D, ch + ' | 1add9', K2); B.chords(O, ch + ' | 1add9 | 4^9 5s4', K2); B.chords(E, '6m9:6 4^9:6 5s4:4 | 1add9', K2)
    # 节奏。7/8＝咚·啪·咚啪·（2+2+3），8/8 就是普通四拍；八分音符从头到尾一样长
    B.drum('hat', 'hat', I, 'x.o.x.o.x.o.o. x.o.x.o.x.o.o. x.o.x.o.x.o.o. x.o.x.o.x.o.x.o.'); B.drum('tang', 'tanggu', I[:4], 'x.......o..... x.......o..... x.......o..... x.......x...o...'); B.drum('kick', 'kick', I[4:], 'X.......X..... X.......X..... X.......X..... X.......X.......', vars=1); B.drum('shaker', 'shaker', I[4:], 'x,o,x,o,x,o,o, x,o,x,o,x,o,o, x,o,x,o,x,o,o, x,o,x,o,x,o,x,o,')
    vk, vs, vh = 'X.......X..... X.......X..... X.......X..... X.......X.....x.', '....X.....X... ....X.....X... ....X.....X... ....X.......X...', 'x.o.x.o.x.o.o. x.o.x.o.x.o.o. x.o.x.o.x.o.o. x.o.x.o.x.o.x.o.'
    B.drum('kick', 'kick', V, vk, vars=1); B.drum('snare', 'snare', V, vs, vel=.92); B.drum('hat', 'hat', V, vh); B.drum('shaker', 'shaker', V[8:], 'x,o,x,o,x,o,o, x,o,x,o,x,o,o, x,o,x,o,x,o,o, x,o,x,o,x,o,x,o,')
    B.drum('kick', 'kick', U + [C[7]], 'X.....X.....X...', vars=1); B.drum('snare', 'snare', U + [C[7]], 'X.....X.....X...'); B.drum('crash', 'bo', U + [C[7]], 'x...........x...', vars=1); B.drum('hat', 'hat', U + [C[7]], 'x.o.x.o.x.o.x.o.')
    # 慢一半：反拍落在第三拍，踩镲的八分还在走，底下的快脉搏没断
    B.drum('kick', 'kick', H[:7], 'X............... x.....X......... X............... ............X...', vars=1); B.drum('snare', 'snare', H[:7], '........X....... ........X....... ........X....... ................'); B.drum('hat', 'hat', H[:7], 'x...o...o...o...'); B.drum('shaker', 'shaker', H[:7], 'x.,.o.,.o.,.o.,.'); B.drum('tang', 'tanggu', H[:7], 'X...............  ............o...')
    B.drum('snare', 'snare', H[7:], 'o...o...x.x.X.X.'); B.drum('kick', 'kick', H[7:], 'X...X...X...X...', vars=1); B.drum('hat', 'hat', H[7:], 'x.x.x.x.x.x.x.x.')
    ck, cs = 'X.....x...X..... X..........x..x. X.....x...X..... X.....X.X.....x. X.....x...X..... X..........x..x. X.....x...X..... X.....x...X...x.', '....X.......X... ....X.......X... ....X.......X... ....X...X...X... ....X.......X... ....X.......X... ....X.......X... ....X.......X.X.'
    for Q in (C[:7], D, O): B.drum('kick', 'kick', Q, ck, vars=1); B.drum('snare', 'snare', Q, cs); B.drum('hat', 'hat', Q, 'x.x.x.x.x.x.x.x.'); B.drum('tamb', 'tamb', Q, '....x.......x...', vars=1); B.drum('shaker', 'shaker', Q, 'x,o,x,o,x,o,x,o,'); B.drum('crash', 'bo', [Q[0], Q[4]], 'X...............', vars=1)
    B.drum('tang', 'tanggu', D[:6] + O, 'X.........x..... ............x.x.')
    B.drum('kick', 'kick', X, 'X.........o.X........... X.........o.X........... X.........o.X........... X...........X...X...X... X.....X...', vars=1); B.drum('snare', 'snare', X, '......X...........X..... ......X...........X..... ......X...........X..... ......X.....X...X...X... X.....X...'); B.drum('hat', 'hat', X, 'x.o.o.x.o.o.x.o.o.x.o.o. '*4 + 'x.o.o.x.o.'); B.drum('tang', 'tanggu', X[:4], 'X.....o.....x.....o.....'); B.drum('crash', 'bo', [X[0], X[4]], 'X...........', vars=1)
    B.drum('kick', 'kick', Y, 'X.......X..... X.....x.X..... X.......X..... X.....x.X....... X.......X..... X.....x.X..... X.......X..... X.......X...X.X.', vars=1); B.drum('snare', 'snare', Y, vs); B.drum('hat', 'hat', Y, vh); B.drum('shaker', 'shaker', Y, 'x,o,x,o,x,o,o, x,o,x,o,x,o,o, x,o,x,o,x,o,o, x,o,x,o,x,o,x,o,'); B.drum('tamb', 'tamb', Y, vs, vars=1)
    B.drum('kick', 'kick', E, 'X.....X.....X... X...............', vars=1); B.drum('snare', 'snare', E, 'X.....X.....X... X...............'); B.drum('crash', 'bo', E, 'X...........x... X...............', vars=1); B.drum('tang', 'tanggu', E, 'X.....X.....X... X...............')
    p = s.bar(C[0]); B.put('crash', M.bank.need('drum', 'swell', 0), p - 22, .8, off=s.at(p) - s.at(p - 22) - 1.89)
    # 贝斯
    eb = 'ebass'; vb_ = 'r.....5.r...5. r.....5.r...R. r.....5.r...5. r.....5.r.R.5.a.'; B.bass('bass', eb, I[4:], 'r.......r..... r.......r..... r.......r..... r.......r...5.a.'); B.bass('bass', eb, V[:8], 'r.......r.R... r.......r.R... r.......r.R... r.......r.R.5.a.'); B.bass('bass', eb, V[8:], vb_); B.bass('bass', eb, U + [C[7]] + E, 'r.....r.....r...')
    B.bass('bass', eb, H, 'r.........5.R... ..........r.5.a. r...r...R....... ........r...a... r.........5.R... ..........r.5.a. r...r...R...5.a. r.r.r.r.r.r.r.r.', gate=.92)
    cb = 'r.r.r.r.r.R.r.5. r.r.R.r.....r.a. r.r.r.r.r.R.r.5. r.r.R.r.r.r.R.a.'
    for Q in (C[:7], D, O): B.bass('bass', eb, Q, cb)
    B.bass('bass', eb, X, 'r...5.R...5.r...5.R...5. r...5.R...5.r...5.R...a. r...5.R...5.r...5.R...a. r...5.R...5.r...r...r... r.....r...'); B.bass('bass', eb, Y, vb_)
    # 三弦跑 2+2+3 的固定音型；吉他八分扫；弦铺
    def ost(bars, vel):
        for b in bars:
            n = s.bars[b]['n']; h = B.at(s.bar(b)); v = B.voic(h, 60, 79, 4); q = [0, 2, 1, 3, 0, 2, 3] if n == 14 else [0, 2, 1, 3, 0, 2, 1, 3]
            for i, j in enumerate(q): B.put('ost', M.bank.need('note', 'sanxian', [int(v[j]), 0]), s.bar(b, 2 * i), vel * (1.1 if i in (0, 2, 4) else .85), .16, rel=.05, pw=1.4, trim=1)
    ost(I + V[8:], .62); ost(Y, .66)
    B.comp('gtr', 'steel', V[:8], 'C...x...C.x... C...x...C.x... C...x...C.x... C...x...C...x.x.', (55, 72), 4, .7); B.comp('gtr', 'steel', V[8:] + Y, 'C.x.C.x.C.xUx. C.x.C.x.C.xUx. C.x.C.x.C.xUx. C.x.C.x.C.x.C.xU', (55, 72), 4, .74); B.comp('gtr', 'steel', U + [C[7]] + E, 'C.....C.....C...', (55, 74), 4, .9)
    B.comp('gtr', 'steel', H[:7], 'C...........C... ........C...C...', (55, 72), 4, .72, strum=.012); B.comp('gtr', 'steel', H[7:], 'c.c.c.c.c.c.c.c.', (55, 72), 4, .75)
    for Q in (C[:7], D, O): B.comp('gtr', 'steel', Q, 'C.x.C.UxC.x.C.U. C.x.C.U.....C.U. C.x.C.UxC.x.C.U. C.x.C.UxC.x.C.U.', (55, 74), 4, .82)
    B.comp('gtr', 'steel', X, 'C...U.C...U.C...U.C...U. '*3 + 'C...U.C...U.C...C...C... C.....C...', (55, 74), 4, .8)
    B.pad('str', 'strings', H, vel=.8, att=.5); B.pad('str', 'strings', C, vel=.8); B.pad('str', 'strings', D, vel=.9); B.pad('str', 'strings', O + E, vel=.9); B.pad('str', 'strings', X, (58, 76), vel=.7)
    # 旋律：主歌三弦，第二轮笛子叠上来
    B.pluckmel('sx', 'sanxian', B.mel(V[0], WA + ' | ' + WB), .9); B.pluckmel('sx', 'sanxian', B.mel(V[8], WA + ' | ' + WB), .8); B.solo('dizi', 'dizi', B.mel(V[8], WA + ' | ' + WB, 79), .78); B.solo('dizi', 'dizi', B.mel(I[4], "-:42 5:4 6:2 1':2 2':8", 79 - 12), .6)
    B.solo('harp', 'harmonica', B.mel(U[0], "6:6 5:6 7:4"), .85); B.solo('dizi', 'dizi', B.mel(H[0], "-:40 -:16 5:4 7:4 | -:40 -:8 6:4 1':4 2':4 -:4", 79 - 12), .6); B.solo('harp', 'harmonica', B.mel(H[4], WH.split('|')[1]), .6)
    ph = ' | '.join(["-:28 1':2 2':2", "-:24 6:4 1':2 2':2", WF.split('|')[2], WF.split('|')[3], "1':6 5:2 6:2 1':4 -:2"])
    B.solo('harp', 'harmonica', B.mel(C[0], ph + " | 6:6 5:6 7:4"), .8); B.solo('dizi', 'dizi', B.mel(X[0], W3, 79), .8); B.solo('harp', 'harmonica', B.mel(X[0], W3), .7); B.solo('dizi', 'dizi', B.mel(Y[0], WA + ' | ' + WB, 79), .84); B.pluckmel('sx', 'sanxian', B.mel(Y[0], WA + ' | ' + WB), .85)
    B.solo('harp', 'harmonica', B.mel(D[0], WF, K2), .8); B.solo('dizi', 'dizi', B.mel(D[0], "-:28 1':2 2':2 | -:24 6:4 1':2 2':2 | 3':6 2':2 3':2 5':6 | 5':4 3':2 2':2 -:4 2':4 | 1':14 -:2", K2), .8)
    B.solo('harp', 'harmonica', B.mel(O[0], WF, K2), .8); B.solo('dizi', 'dizi', B.mel(O[0], "1':8 7:4 5:4 | 7:8 2':4 5':4 | 5':8 3':4 2':4 | 1':8 3':4 6':4 | 6':8 4':4 6':4 | 5':8 2':4 7:4 | 1':6 2':2 3':8 | 4':4 3':4 2':8 | 1':6 1':6 2':4 | 1'v:12 -:4", K2), .8)
    # 人声
    k = 55; k2 = K2 - 12; M.lead_voice(B, 'vox', B.mel(H[0], WH, k)); M.crowd_voice(B, 'street', B.mel(H[4], WH.split('|')[1], k), 5, 31)
    e = " | -:16 | 1:6 1:6 2:4 | 1:13 -:3"; eh = " | -:16 | 3:6 4:6 5:4 | 5:13 -:3"
    M.crowd_voice(B, 'street', B.mel(C[0], WF, k) + B.mel(D[0], WF, k2) + B.mel(O[0], WF + e, k2), 10, 3, B.mel(C[0], WG, k) + B.mel(D[0], WG, k2) + B.mel(O[0], WG + eh, k2)); M.lead_voice(B, 'vox', B.mel(C[0], WF, k) + B.mel(D[0], WF, k2) + B.mel(O[0], WF + e, k2), 2)
    M.claps(B, 'claps', C[:7], '....x.......x...', 4, 9); M.claps(B, 'claps', D, '....x.......x...', 9, 13, 7); M.claps(B, 'claps', O, '....x.......x...', 14, 14, 9); M.claps(B, 'claps', X[:3], '......x...........x.....', 6, 6, 12)
    air(M, B, 'wind', .02, 5); return B
ARR = dict(night=night, wind=wind)
