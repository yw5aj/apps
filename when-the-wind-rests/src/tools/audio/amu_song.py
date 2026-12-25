"""夜市版 / 起风版的伴奏：python3 tools/audio/amu_song.py [night|wind] [--stems 目录]
谱（小节、鼓、空拍）在 amu_score.py，这里排乐队、唱、拍手、混音，写出：
  site/js/ui/mini/amu_chart.js、site/js/audio/amu_track_night.js、amu_track_wind.js（每个 96k mp3）
--stems：另存分轨（听歌页用）。音色全用 js/audio/instruments.js 的（node 直接跑），时间在这里按采样排，所以摇摆、7/8、空拍都是准的。"""
import base64, hashlib, json, os, subprocess, sys
import numpy as np
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import amu_score as S
JS = os.path.abspath(os.path.join(S.ROOT, 'site/js/audio')); TMP = '/tmp/amu/bank'; os.makedirs(TMP, exist_ok=True)
sr = 44100; f32 = np.float32
db = lambda v: 10 ** (v / 20)

# ───────────────── 音色：叫 node 用游戏自己的合成器渲染，存成 f32 ─────────────────
NODE = r'''
import fs from 'node:fs'; const [,, J, T, O] = process.argv
const { INST } = await import('file://' + J + '/instruments.js'), D = await import('file://' + J + '/dsp.js'), { renderSfx } = await import('file://' + J + '/sfx.js')
const run = (r) => (r && typeof r.next === 'function' ? D.runSync(r) : r)
for (const q of JSON.parse(fs.readFileSync(T))) { let r, sr = 44100
  if (q.k === 'ir') r = run(D.impulse(44100, D.SPACES[q.i])); else if (q.k === 'sfx') r = run(renderSfx(q.i, 0)); else { const I = INST[q.i]; r = run(q.k === 'drum' ? I.render(q.a) : q.k === 'phr' ? I.render(q.a) : I.render(q.a[0], q.a[1])); sr = I.sr }
  if (!Array.isArray(r)) r = [r]; const n = r[0].length, o = new Float32Array(n * r.length); r.forEach((c, i) => o.set(c, i * n)); fs.writeFileSync(O + '/' + q.f, Buffer.from(o.buffer)); fs.writeFileSync(O + '/' + q.f + '.json', JSON.stringify({ sr, ch: r.length, trim: INST[q.i]?.trim ?? 1 })) }
'''
SRC = hashlib.md5(b''.join(open(os.path.join(JS, f), 'rb').read() for f in ('instruments.js', 'dsp.js', 'loudness.js', 'sfx.js'))).hexdigest()
class Bank:
    def __init__(s): s.want, s.mem = {}, {}
    def key(s, k, i, a): return hashlib.md5((SRC + json.dumps([k, i, a])).encode()).hexdigest()
    def need(s, k, i, a=0):
        f = s.key(k, i, a)
        if f not in s.mem and not os.path.exists(f'{TMP}/{f}.json'): s.want[f] = dict(k=k, i=i, a=a, f=f)
        return f
    def flush(s):
        if not s.want: return
        open(f'{TMP}/want.json', 'w').write(json.dumps(list(s.want.values()))); open(f'{TMP}/r.mjs', 'w').write(NODE)
        subprocess.run(['node', '--experimental-default-type=module', f'{TMP}/r.mjs', JS, f'{TMP}/want.json', TMP], check=True); s.want = {}
    def get(s, f):
        if f not in s.mem:
            m = json.load(open(f'{TMP}/{f}.json')); x = np.fromfile(f'{TMP}/{f}', dtype=f32).reshape(m['ch'], -1).T
            if m['sr'] != sr: g = np.gcd(sr, m['sr']); x = resample_poly(x, sr // g, m['sr'] // g, axis=0).astype(f32)
            e = np.abs(x).max(1); k = int(.05 * sr); on = int(np.argmax(e[:k] > .3 * e[:k].max())) if e[:k].max() > 0 else 0   # 真正听得见的起头
            s.mem[f] = (x, m['trim'], on)
        return s.mem[f]
bank = Bank()

# ───────────────── 乐理 ─────────────────
DEG = [0, 0, 2, 4, 5, 7, 9, 11]
QUAL = {'': [0, 4, 7], 'm7': [0, 3, 7, 10], '^9': [0, 4, 7, 11, 14], 'm9': [0, 3, 7, 10, 14], '9': [0, 4, 7, 10, 14], 's4': [0, 5, 7], '9s4': [0, 5, 7, 10, 14], 'add9': [0, 4, 7, 14], '69': [0, 4, 7, 9, 14], 'm6': [0, 3, 7, 9]}
def deg(t):
    a = 0
    while t[0] in '#b': a += 1 if t[0] == '#' else -1; t = t[1:]
    return DEG[int(t[0])] + a + 12 * (t.count("'") - t.count(','))
def chord(t):
    t, _, b = t.partition('/'); i = 2 if t[0] in '#b' else 1; r = deg(t[:i]); q = QUAL[t[i:]]
    return dict(root=r, bass=deg(b) if b else r, pcs=[(r + x) % 12 for x in q], third=r + q[1])
def near(pc, lo): return lo + (pc - lo) % 12

# ───────────────── 台子：轨、摆音、空拍一起收 ─────────────────
class Track:
    def __init__(s, B, stem, lev, pan=0., send=.15, space='alley', air=True, hp=0, lp=0, drive=0, grit=0):
        s.y = np.zeros((B.n, 2), f32); s.stem, s.lev, s.pan, s.send, s.space, s.air, s.hp, s.lp, s.drive, s.grit = stem, lev, pan, send, space, air, hp, lp, drive, grit
class Band:
    def __init__(s, song, key, seed=1):
        s.s, s.key = song, key; s.n = int(song.len * sr) + sr; s.t = {}; s.rng = np.random.default_rng(seed); s.jobs = []; s.log = []; s.har = []; s.cut = [(song.at(r['p']), song.at(r['p'] + r['n'])) for r in song.rests]
    def track(s, id, stem, lev, **k): s.t[id] = Track(s, stem, lev, **k)
    def put(s, tid, f, p, vel=1., d=None, rel=.05, pan=None, off=0., loop=False, att=0., pw=1.5, trim=.55, rate=1.):
        assert not s.s.inrest(p + 1e-6), ('空里排了音', tid, p); s.jobs.append((tid, f, s.s.at(p), vel, d, rel, pan, off, loop, att, pw, trim, rate))
    def endsec(s, p, n16): return s.s.at(p + n16) - s.s.at(p)
    def render(s):
        bank.flush()
        for tid, f, t, vel, d, rel, pan, off, loop, att, pw, trim, rate in s.jobs:
            T = s.t[tid]; x, tr, on = bank.get(f); pan = T.pan if pan is None else pan
            if rate != 1: q = np.arange(int(len(x) / rate)) * rate; x = np.stack([np.interp(q, np.arange(len(x)), x[:, c]) for c in range(x.shape[1])], 1).astype(f32); on = int(on / rate)
            if loop: need = int((d + rel * 5) * sr) + 1; k0 = int((int(f[:6], 16) % 1000) / 1000 * len(x) * .5); x = np.take(x, np.arange(k0, k0 + need) % len(x), axis=0); on = 0
            stop = next((a for a, b in s.cut if t < a - 1e-6 and (d is None or t + d > a - .02)), None)
            if stop is not None and t + len(x) / sr > stop: d, rel = max(.02, stop - t - .012), min(rel, .035)      # 到空拍：手一按，都收住
            i = int(round((t + off) * sr)) - on; m = len(x); e = np.ones(m, f32)
            if att: k = min(m, int(att * sr)); e[:k] = np.linspace(0, 1, k) ** 1.2
            if d is not None and d * sr + on < m: k = int(d * sr) + on; e[k:] *= np.exp(-np.arange(m - k) / sr / (rel / 2.5)); m = min(m, k + int(rel * 3.2 * sr)); e = e[:m]
            j = max(0, -i); m = min(m, s.n - i)
            if m <= j: continue
            z = x[j:m] * (e[j:m, None] * (abs(vel) ** pw * tr ** trim)); a = (pan + 1) * np.pi / 4; g = np.array([np.cos(a), np.sin(a)], f32) * 1.2
            T.y[i + j:i + m] += (z if z.shape[1] == 2 else np.repeat(z, 2, 1)) * g
        s.jobs = []
    # —— 写法 ——
    def drum(s, tid, inst, bars, pats, vel=1., div=1, jit=.0008, pan=None, vars=3, off=0., rate=1.):
        """pats：按小节轮着用；每格一个十六分。X x o , 四档"""
        pats = pats.split() if isinstance(pats, str) else pats
        for i, b in enumerate(bars):
            P = pats[i % len(pats)]; n = s.s.bars[b]['n']
            for k in range(n):
                v = {'X': 1, 'x': .76, 'o': .5, ',': .3}.get(P[k] if k < len(P) else '.', 0); p = s.s.bar(b, k)
                if v and not s.s.inrest(p): s.put(tid, bank.need('drum', inst, int(s.rng.integers(vars))), p, v * vel * (1 + s.rng.normal() * .03), off=off + s.rng.normal() * jit, pan=pan, rate=rate)
    def chords(s, bars, txt, key=None):
        """'4^9 | 5s4 5'：一段一小节，空格平分；5s4:6 指定几个十六分"""
        for b, seg in zip(bars, txt.split('|')):
            c = seg.split(); w = s.s.bars[b]['n'] / len(c); u = s.s.bar(b)
            for x in c: x, _, k = x.partition(':'); s.har.append((u, dict(chord(x), key=key or s.key))); u += int(k) if k else w
        s.har.sort(key=lambda x: x[0])
    def at(s, p): r = s.har[0][1]; return next((c for q, c in reversed(s.har) if q <= p + 1e-6), r)
    def voic(s, c, lo, hi, n, prev=None):
        pcs = [(x + c['key']) % 12 for x in (c['pcs'][1:] if len(c['pcs']) > n else c['pcs'])]; best = None
        for lo_ in range(lo, hi - 4):
            v = [lo_] if lo_ % 12 in pcs else None
            if not v: continue
            m = lo_ + 1
            while len(v) < n and m <= hi:
                if m % 12 in pcs and (m - v[-1] > 1): v.append(m)
                m += 1
            if len(v) < n: continue
            k = abs(np.mean(v) - (np.mean(prev) if prev else (lo + hi) / 2)) + (0 if any(x % 12 == (c['third'] + c['key']) % 12 for x in v) else 4) + (3 if v[1] - v[0] < 3 else 0)
            if best is None or k < best[0]: best = (k, v)
        return best[1] if best else [near(p, lo) for p in pcs[:n]]
    def bass(s, tid, inst, bars, pats, lo=31, vel=.9, gate=.8, shift=0):
        """r 根音 R 高八度 5 五度 6/7 和弦里的七音 a 走向下一个根音 x 闷一下 . 接着响 0 收"""
        pats = pats.split()
        for i, b in enumerate(bars):
            P = pats[i % len(pats)]; n = s.s.bars[b]['n']
            for k in range(n):
                c = P[k] if k < len(P) else '.'; p = s.s.bar(b, k)
                if c in '.0_' or s.s.inrest(p): continue
                q = k + 1
                while q < n and P[q] == '.': q += 1
                h = s.at(p); r = near((h['bass'] + h['key']) % 12, lo); r0 = near((h['root'] + h['key']) % 12, lo); l = 1
                if c == 'R': m = r + 12
                elif c == '5': m = r0 + 7 if r0 + 7 < lo + 14 else r0 - 5
                elif c == '7': m = near((h['pcs'][3 if len(h['pcs']) > 3 else 1] + h['key']) % 12, lo + 2)
                elif c == 'a': h2 = s.at(s.s.bar(b, n)); nx = near((h2['bass'] + h2['key']) % 12, lo); m = nx - 1 if (nx - 1 - h2['key']) % 12 in (4, 11, 6, 9, 2) else nx + 2
                else: m = r
                v = vel * (1.06 if k == 0 else .92 if k % 4 == 0 else .86) * (1 + s.rng.normal() * .02); d = s.endsec(p, q - k) * gate
                if c == 'x': m, d, v = r + 12, .035, vel * .6
                s.put(tid, bank.need('note', inst, [int(m), 1 if v > .72 else 0]), p, v, d, rel=.06, pw=1.4, trim=1)
    def comp(s, tid, inst, bars, pats, rng=(57, 72), n=3, vel=.8, strum=.006, mute=.032, short=.1, layer=None):
        """x 闷音 c 短 C 响着 U 反手（从高到低）"""
        pats = pats.split(); prev = None
        for i, b in enumerate(bars):
            P = pats[i % len(pats)]; N = s.s.bars[b]['n']
            for k in range(N):
                c = P[k] if k < len(P) else '.'; p = s.s.bar(b, k)
                if c in '.0_' or s.s.inrest(p): continue
                q = k + 1
                while q < N and P[q] == '.': q += 1
                v = prev = s.voic(s.at(p + (.9 if k == N - 1 else 0)), *rng, n, prev); a = vel * (.95 if k % 4 == 0 else .85) * (1 + s.rng.normal() * .04) * (.62 if c == 'x' else 1); d = {'x': mute, 'c': short}.get(c, s.endsec(p, q - k) * .95)
                for j, m in enumerate(v if c != 'U' and k % 2 == 0 else v[::-1]): s.put(tid, bank.need('note', inst, [int(m), (1 if a > .7 else 0) if layer is None else layer]), p, a * (1 - .05 * j), d, rel=.05 if c in 'xc' else .12, off=j * strum, pw=1.4, trim=1)
    def pad(s, tid, inst, bars, rng=(55, 72), n=4, vel=.7, att=.25, rel=.35):
        a, z = s.s.bar(bars[0]), s.s.bar(bars[-1], s.s.bars[bars[-1]]['n']); H = [(p, c) for p, c in s.har if a <= p < z]; prev = None; G = []
        for i, (p, c) in enumerate(H):
            e = H[i + 1][0] if i + 1 < len(H) else z
            for r in s.s.rests:      # 空拍前收，空拍后再进
                r0, r1 = r['p'], r['p'] + r['n']
                if p < r0 < e: G.append((p, r0, c)); p = min(r1, e)
                elif r0 <= p < r1: p = min(r1, e)
            if p < e: G.append((p, e, c))
        for p, e, c in G:
            prev = s.voic(c, *rng, n, prev)
            for m in prev: s.put(tid, bank.need('note', inst, [int(m), 0]), p, vel, s.endsec(p, e - p), rel=rel, loop=True, att=min(att, s.endsec(p, e - p) * .5), pw=1.3, trim=1)
    def mel(s, bar, txt, key=None):
        """'6:3 5:2 -:4'：级数:几个十六分。/ 滑 ^ 重 v 大颤音。'~' 开头＝比小节线提前。返回 [(p, n16, midi, 记号)]"""
        p = s.s.bar(bar); o = []; k = s.key if key is None else key
        for tk in txt.split():
            if tk == '|': continue
            a, n = tk.split(':'); n = float(n)
            if a != '-': o.append((p, n, k + deg(a.rstrip('/^v')), a[-1] if a[-1] in '/^v' else ''))
            p += n
        if min(abs(p - x) for x in [b['p'] for b in s.s.bars] + [s.s.total]) > 1e-6: raise ValueError(('旋律没填满小节', bar, p, txt))
        return o
    def solo(s, tid, inst, notes, vel=.8, oct=0, off=-.012, gap=.7):
        """一口气一口气地吹。空拍处断气"""
        ph = []; s.log += [(tid, p, n, m + 12 * oct) for p, n, m, _ in notes]
        for a in notes:
            p, n, m, f = a; t = s.s.at(p); e = s.s.at(p + n)
            if s.s.inrest(p + 1e-6): continue
            for c0, c1 in s.cut: e = c0 - .05 if t < c0 < e else e
            if ph and t - ph[-1][-1][1] < .03 and len(ph[-1]) < 14: ph[-1].append((t, e, m, f, p))
            else: ph.append([(t, e, m, f, p)])
        for P in ph:
            t0 = P[0][0]; N = [dict(t=round(t - t0, 4), d=round(e - t - (.02 if i == len(P) - 1 else 0), 4), midi=int(m + 12 * oct), vel=round(float(vel * (1.08 if f == '^' else 1) * (.94 if (p % 4) else 1)), 3), slide=f == '/', vib=f == 'v', tongue=bool(i and P[i - 1][2] == m), trill=0) for i, (t, e, m, f, p) in enumerate(P)]
            s.jobs.append((tid, bank.need('phr', inst, N), t0, 1., None, .05, None, off, False, 0, 1, 1, 1))
            f = s.jobs[-1][1]; PHON.add(f)
    def pluckmel(s, tid, inst, notes, vel=.85, oct=0, gate=.95, rel=.12):
        s.log += [(tid, p, n, m + 12 * oct) for p, n, m, _ in notes]
        for p, n, m, f in notes:
            if s.s.inrest(p + 1e-6): continue
            v = vel * (1.12 if f == '^' else 1) * (1 if p % 4 == 0 else .92); s.put(tid, bank.need('note', inst, [int(m + 12 * oct), 1 if v > .72 else 0]), p, v * (1 + s.rng.normal() * .03), s.endsec(p, n) * gate, rel=rel, pw=1.4, trim=1)
PHON = set()
_get = bank.get
def get2(f):      # 整句吹的：不按响度找起头，从第 0 个采样算
    x, tr, on = _get(f); return (x, tr, 0) if f in PHON else (x, tr, on)
bank.get = get2

# ───────────────── 人声和拍手：沿用 akun_song.py 的做法 ─────────────────
def bp(r, n, a, b): return sosfilt(butter(2, [a, b], 'bp', fs=sr, output='sos'), r.normal(size=n)).astype(f32)
def clap(r, k):   # k 个人拍手，各有各的早晚、远近
    y = np.zeros((int(.35 * sr), 2), f32)
    for j in range(k):
        n = int(.09 * sr); c = bp(r, n, 900 + r.random() * 500, 2600 + r.random() * 1800) * np.exp(-np.arange(n) / sr / (.012 + r.random() * .012)); i = max(0, int((.03 + (r.normal() * .009 if j else 0)) * sr)); q = r.random(); y[i:i + n, 0] += c * (1 - q) * .5; y[i:i + n, 1] += c * q * .5
    return y / np.sqrt(k)
def sing(n, notes, scale=1., det=0., late=0., seed=0, B_=.12):
    """张嘴唱"啦"：每个谐波按元音共鸣峰配响度。notes=[(秒, 长, midi)]"""
    r = np.random.default_rng(seed); y = np.zeros(n, f32); notes = sorted(notes); ph = []
    for a in notes:
        if ph and a[0] - (ph[-1][-1][0] + ph[-1][-1][1]) < B_: ph[-1].append(a)
        else: ph.append([a])
    F = np.array([[340, 1250, 2500, 3300], [760, 1180, 2550, 3400]], float) * scale; BW = np.array([90, 110, 150, 220.]); GA = np.array([1, .62, .30, .16])
    for P in ph:
        t0 = P[0][0] + late + r.normal() * .008; T = P[-1][0] + P[-1][1] - P[0][0] + .12; m = int(T * sr); t = np.arange(m) / sr; hop = 64; k = m // hop + 2; tk = np.arange(k) * hop / sr; f = np.zeros(k); o = np.ones(k); amp = np.ones(k)
        for a, d, mi in P:
            s0 = a - P[0][0]; f[tk >= s0 - .03] = 440 * 2 ** ((mi + det / 100 - 69) / 12); on = tk - s0; q = (on >= -.03) & (on < .06); o[q] = np.clip((on[q] - .0) / .05, 0, 1); amp[q] *= .42 + .58 * o[q]
        w = np.ones(9) / 9; f = np.convolve(np.pad(f, (4, 4), 'edge'), w, 'valid'); vib = np.zeros(k)
        for a, d, mi in P: s0 = a - P[0][0]; q = (tk >= s0) & (tk < s0 + d); vib[q] = np.clip((tk[q] - s0 - .28) / .35, 0, 1)
        dr = np.convolve(r.normal(size=k + 400), np.hanning(400) / 200, 'valid')[:k] * 9; f = f * 2 ** ((vib * 24 * np.sin(2 * np.pi * (5.1 + r.normal() * .2) * tk + r.random() * 6) + dr) / 1200)
        amp *= np.clip(tk / .035, 0, 1) * np.clip((T - tk) / .11, 0, 1) * (1 + .05 * np.sin(tk * 31 + r.random() * 6)); ff = np.interp(t, tk, f); p = 2 * np.pi * np.cumsum(ff) / sr; Fo = F[0] + (F[1] - F[0]) * o[:, None]; z = np.zeros(m)
        for h in range(1, 34):
            fh = f * h; g = (GA / (1 + ((fh[:, None] - Fo) / BW) ** 2)).sum(1) + .012; g *= (fh < 9000) * h ** -.55 * (1 + .25 * (h == 1)); z += np.interp(t, tk, g * amp) * np.sin(h * p + h * h * .37)
        nz = sosfilt(butter(2, [700 * scale, 3600], 'bp', fs=sr, output='sos'), r.normal(size=m)) * np.interp(t, tk, amp) * .035; i = int(max(0, t0) * sr); q = min(m, n - i); y[i:i + q] += (z + nz)[:q]
    return y
def vnotes(B, notes):      # 谱 → 秒；碰到空拍就收
    o = []
    for p, n, m, _ in notes:
        if B.s.inrest(p + 1e-6): continue
        t, e = B.s.at(p), B.s.at(p + n)
        for c0, c1 in B.cut: e = c0 - .13 if t < c0 and e > c0 - .13 else e
        o.append((t, max(.06, e - t), m))
    return o
def lead_voice(B, tid, notes, seed=1): B.log += [(tid, p, n, m) for p, n, m, _ in notes]; y = sing(B.n, vnotes(B, notes), .97, 0, -.008, seed); B.t[tid].y += (y / rms(y))[:, None] * .1
def crowd_voice(B, tid, notes, k=9, seed=3, harm=None):
    rr = np.random.default_rng(seed); st = B.t[tid].y; B.log += [(tid + '和声', p, n, m) for p, n, m, _ in harm or []]
    for c in range(k):   # 街上的人：高低、早晚、远近都不一样
        up = c % 3 == 0; N = [(a, d, m + (12 if up else 0)) for a, d, m in vnotes(B, harm if harm and c % 3 == 2 else notes)]
        v = sing(B.n, N, 1.16 if up else .93 + rr.random() * .12, rr.normal() * 12, .002 + rr.random() * .028, 20 + c + seed); v = v / rms(v); v = sosfilt(butter(1, 3000, 'lp', fs=sr, output='sos'), v); q = .1 + .8 * rr.random(); st += (np.stack([v * (1 - q), v * q], 1) * .03).astype(f32)
def rms(x): a = x[np.abs(x) > 1e-5]; return np.sqrt((a ** 2).mean()) + 1e-9 if len(a) else 1.
def claps(B, tid, bars, pats, k0, k1, seed=5):
    r = np.random.default_rng(seed); pats = pats.split(); ev = [(s_, i) for i, b in enumerate(bars) for j in range(B.s.bars[b]['n']) if (pats[i % len(pats)] + '.' * 32)[j] == 'x' for s_ in [B.s.bar(b, j)] if not B.s.inrest(s_)]
    for i, (p, _) in enumerate(ev):
        k = int(k0 + (k1 - k0) * i / max(1, len(ev) - 1)); c = clap(r, k) * (.35 + .03 * k); j = int((B.s.at(p) - .03) * sr); stop = next((a for a, b in B.cut if B.s.at(p) < a < B.s.at(p) + .3), None)
        if stop: q = int((stop - B.s.at(p) + .03) * sr); c[q:] *= np.exp(-np.arange(len(c) - q) / sr / .02)[:, None]
        B.t[tid].y[j:j + len(c)] += c[:max(0, B.n - j)]

# ───────────────── 混音：每一步都是线性的，或者对所有分轨用同一条增益，分轨加起来就等于全曲 ─────────────────
sys.path.insert(0, HERE)
def kw(x):
    from scipy.signal import lfilter
    def bq(t, f, q, g=0):
        w = 2 * np.pi * f / sr; c, s_ = np.cos(w), np.sin(w); al = s_ / 2 / q; A = 10 ** (g / 40)
        if t == 'hs': k = 2 * np.sqrt(A) * al; b = [A * ((A + 1) + (A - 1) * c + k), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - k)]; a = [(A + 1) - (A - 1) * c + k, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - k]
        else: b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]; a = [1 + al, -2 * c, 1 - al]
        return np.array(b) / a[0], np.array(a) / a[0]
    for q in (bq('hs', 1681.97, .7071, 4), bq('hp', 38.135, .5003)): x = lfilter(*q, x, axis=0)
    return x
def mom(x, win=.4, hop=.1):
    y = kw(x); w, h = int(win * sr), int(hop * sr); c = np.concatenate([[0], np.cumsum((y ** 2).sum(1))]); i = np.arange(0, len(y) - w, h); return -.691 + 10 * np.log10((c[i + w] - c[i]) / w + 1e-12)
def lufs(x): L = mom(x); a = L[L > -70]; r = 10 * np.log10((10 ** (a / 10)).mean()) - 10; a = a[a > r]; return 10 * np.log10((10 ** (a / 10)).mean())
def shelf(x, f, g):      # 高频架，跟游戏里总线那个一样
    from scipy.signal import lfilter
    w = 2 * np.pi * f / sr; c, s_ = np.cos(w), np.sin(w); A = 10 ** (g / 40); al = s_ / 2 * np.sqrt(2); k = 2 * np.sqrt(A) * al
    b = np.array([A * ((A + 1) + (A - 1) * c + k), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - k)]); a = np.array([(A + 1) - (A - 1) * c + k, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - k]); return lfilter(b / a[0], a / a[0], x, axis=0).astype(f32)
STEMS = ['drums', 'rhythm', 'harmony', 'melody', 'crowd']
def mix(B, target, verbose=True):
    n = B.n; O = {k: np.zeros((n, 2), f32) for k in STEMS}; IR = {}; W = {}
    for id, T in B.t.items():
        y = T.y; L = mom(y); L = L[L > -80]
        if not len(L): print('空轨', id); continue
        if T.drive: k = np.percentile(np.abs(y)[np.abs(y) > 1e-4], 98); y = np.tanh(y / k * T.drive) * k / T.drive
        if T.grit: k = np.percentile(np.abs(y)[np.abs(y) > 1e-4], 90); y = y + sosfilt(butter(2, [450, 2600], 'bp', fs=sr, output='sos'), np.tanh(y / k * 3), axis=0).astype(f32) * k * T.grit   # 贝斯加一点毛边，手机小喇叭放不出低音也听得见它在走
        if T.hp: y = sosfilt(butter(2, T.hp, 'hp', fs=sr, output='sos'), y, axis=0).astype(f32)
        if T.lp: y = sosfilt(butter(2, T.lp, 'lp', fs=sr, output='sos'), y, axis=0).astype(f32)
        if T.air: y = shelf(y, 3800, 4.5)
        L = mom(y); g = db(T.lev - np.percentile(L[L > L.max() - 20], 80)); y = y * g
        if id in DUCK: y = y * duck(B, *DUCK[id])[:, None]      # 各轨先对到要的响度
        O[T.stem] += y; W.setdefault((T.stem, T.space), np.zeros((n, 2), f32))[:] += y * T.send
    for (st, sp), w in W.items():
        ir = IR.get(sp)
        if ir is None: k = bank.need('ir', sp); bank.flush(); ir = IR[sp] = bank.get(k)[0]
        O[st] += np.stack([fftconvolve(w[:, c], ir[:, c])[:n] for c in (0, 1)], 1).astype(f32) * .9
    acc = sum(O[k] for k in STEMS[1:]); g0 = db(target - lufs(acc)); lim = .89
    # 限幅：看伴奏总和，提前 4 毫秒压，松得慢；同一条增益乘到每条分轨
    pk = np.abs(acc).max(1) * g0; from scipy.ndimage import maximum_filter1d, uniform_filter1d
    a = int(.004 * sr); m = maximum_filter1d(pk, 2 * a + 1); need = np.minimum(1, lim / np.maximum(m, 1e-9)); G = np.empty(n, f32); c = 1.; rel = 1 - np.exp(-1 / (.09 * sr)); need_ = need.tolist()
    for i, v in enumerate(need_): c = v if v < c else c + (v - c) * rel; G[i] = c
    G = np.minimum(uniform_filter1d(G, a), need) * g0; m = int(B.s.len * sr); fo = int(1.2 * sr); fade = np.ones(m, f32); fade[-fo:] = np.linspace(1, 0, fo) ** 1.5
    for k in STEMS: O[k] = (O[k] * G[:, None])[:m] * fade[:, None]
    acc = sum(O[k] for k in STEMS[1:])
    if verbose: print(f'   {B.s.id} 总响度 {lufs(acc):.1f} 峰值 {np.abs(acc).max():.3f} 限幅最多压 {20 * np.log10((G / g0).min()):.1f}dB 压到 1dB 以上的时间 {100 * (G / g0 < .89).mean():.1f}%', {k: round(float(lufs(O[k])), 1) for k in STEMS if np.abs(O[k]).max() > 1e-4})
    return O, acc
DUCK = dict(bass=(7, .085, .10), kick=(3.5, .05, .06), ep=(2, .06, .08), gtr=(2, .05, .06))   # 她打"咚"的那一下，低的东西让一让：[让几 dB, 让多久, 多快回来]
def duck(B, d, hold, back):
    e = np.zeros(B.n, f32); h, k, a = int(hold * sr), int(back * 3 * sr), int(.004 * sr); w = np.concatenate([np.linspace(0, 1, a), np.ones(h), np.exp(-np.arange(k) / sr / back)]).astype(f32)
    for p, l in B.s.notes:
        if l == 0: i = int(B.s.at(p) * sr) - a; j = max(0, -i); m = min(len(w), B.n - i); e[i + j:i + m] = np.maximum(e[i + j:i + m], w[j:m])
    return 10 ** (-d * e / 20)
def chartdrum(B):
    """她该打的鼓（只进听歌页的分轨，不进游戏伴奏）：音色跟游戏里打出来的一样"""
    for id, lev, pan in (('dong', DRUMLEV + 3, -.12), ('da', DRUMLEV + 2, .12), ('pai', DRUMLEV, 0)): B.track('_' + id, 'drums', lev, pan=pan, send=.08, hp=70 if id == 'dong' else 0)
    for p, l in B.s.notes:
        if l == 0:
            for k, i, v, rate in DONG: B.put('_dong', bank.need(k, i), p, v, rate=rate, pw=1, trim=0)
        elif l == 1: B.put('_da', bank.need('sfx', 'da'), p, 1., rate=1.45, pw=1, trim=0)
    r = np.random.default_rng(8)
    for p, l in B.s.notes:
        if l == 2: c = clap(r, 3); j = int((B.s.at(p) - .03) * sr); B.t['_pai'].y[j:j + len(c)] += c
DRUMLEV = -19
# 咚＝低的鼓身（少一点，手机放不出来）＋ 掌根拍在鼓皮上的中音 ＋ 一点点脆的音头
DONG = [('sfx', 'dong', .35, .8), ('drum', 'tone', 1.0, 1.5), ('drum', 'tap', .7, .8)]
import amu_arr   # 两版的编曲
def write(id, acc):
    k = .84 / float(np.abs(acc).max()); f = f'/tmp/amu/{id}'; (np.clip(acc * k, -1, 1) * 32767).astype('<i2').tofile(f + '.raw')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(sr), '-ac', '2', '-i', f + '.raw', '-c:a', 'libmp3lame', '-b:a', '96k', f + '.mp3'], check=True); d = open(f + '.mp3', 'rb').read(); o = os.path.join(JS, f'amu_track_{id}.js')
    open(o, 'w').write(f"// 由 tools/audio/amu_song.py 生成，别手改。len 秒；gain＝放的时候乘多少回到该有的响度\nexport const len = {S.SONGS[id].len:.4f}, gain = {1 / k:.4f}\nexport const mp3 = '{base64.b64encode(d).decode()}'\n"); print('  ', o, len(d) // 1024, 'KB gain', round(1 / k, 3))
if __name__ == '__main__':
    sys.modules['amu_song'] = sys.modules['__main__']; A = sys.argv[1:]; out = A[A.index('--stems') + 1] if '--stems' in A else None; ids = [a for a in A if a in S.SONGS] or list(S.SONGS); S.write_chart()
    for id in ids:
        bad, *_ = S.check(S.SONGS[id]); assert not bad, bad
        B = amu_arr.ARR[id](sys.modules['__main__'], S.SONGS[id]); chartdrum(B); B.render(); O, acc = mix(B, -13.4); write(id, acc)
        if out: os.makedirs(out, exist_ok=True); [np.save(f'{out}/{id}_{k}.npy', v) for k, v in O.items()]
