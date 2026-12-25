"""查夜市版 / 起风版：真的解码 amu_track_*.js 里的 mp3，量起音和谱差多少、空拍里还剩什么、人声盖不盖得住、有没有削波和断口、旋律跟和弦打不打架。
python3 tools/audio/amu_check.py [--stems 目录] [--png]（分轨要先 amu_song.py --stems 目录）"""
import base64, os, re, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import amu_score as S, amu_song as M, render as R
sr = 44100
def dec(f): return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-f', 'f32le', '-ac', '2', '-ar', '44100', '-'], capture_output=True).stdout, np.float32).reshape(-1, 2)
def flux(x):
    """不看谱，直接从声音里找起音：六个频段各自的包络上升量加起来；返回每 1ms 一个值"""
    m = x.mean(1); h = 44; o = 0
    for a, b in ((40, 140), (140, 400), (400, 1200), (1200, 3500), (3500, 8000), (8000, 15000)):
        y = sosfilt(butter(2, [a, b], 'bp', fs=sr, output='sos'), m) ** 2; k = len(y) // h; e = y[:k * h].reshape(k, h).mean(1); e = np.convolve(e, np.ones(4) / 4, 'full')[:k]; L = np.log10(e + 1e-7); d = np.maximum(0, L[4:] - L[:-4]); o = o + np.concatenate([np.zeros(4), d])
    return o, h / sr
def onsets(x, thr=1.1):
    o, h = flux(x); med = np.array([np.median(o[max(0, i - 60):i + 60]) for i in range(0, len(o), 20)]).repeat(20)[:len(o)]; q = o - med; P = [i for i in range(12, len(q) - 12) if q[i] > thr and q[i] == q[i - 12:i + 13].max()]; r = []
    for i in P:   # 峰往回找到起步的地方
        j = i
        while j > i - 12 and q[j - 1] > .35 * q[i]: j -= 1
        r.append((j * h, q[i]))
    return r
def clash(B):
    """长音和和弦、旋律和旋律之间有没有小二度打架"""
    o = []; nm = lambda p: next(f"{b['sec']}{i}+{int(p - b['p'])}" for i, b in enumerate(B.s.bars) if p < b['p'] + b['n'])
    for t, p, n, m in B.log:
        if n * B.s.x < .25: continue
        q = p; c = B.at(p + min(1.01, n / 2)); pc = (m - c['key'] - 0) % 12
        if pc not in c['pcs'] and any((pc - x) % 12 == 1 for x in c['pcs']): o.append(f'{nm(p)} {t} {pc} 压在和弦 {c["pcs"]}')
    for i, a in enumerate(B.log):
        for b in B.log[i + 1:]:
            if a[0] == b[0]: continue
            l = min(a[1] + a[2], b[1] + b[2]) - max(a[1], b[1])
            if l * B.s.x > .2 and abs(a[3] - b[3]) % 12 in (1, 11): o.append(f'{nm(max(a[1], b[1]))} {a[0]}×{b[0]} 小二度 {l * B.s.x:.2f}s')
    print(f'\n{B.s.id} 音高打架 {len(o)}', *sorted(set(o)), sep='\n     ')
def main():
    A = sys.argv; st = A[A.index('--stems') + 1] if '--stems' in A else None; Q = lambda x, a, b: round(float(20 * np.log10(np.sqrt((x[int(a * sr):int(b * sr)] ** 2).mean()) + 1e-7)), 1)
    # 校准：已知位置的一串鼓点，找起音的办法自己差多少
    k = M.bank.get(M.bank.need('drum', 'kick', 0)) if not M.bank.flush() and os.path.exists(f"{M.TMP}/{M.bank.need('drum', 'kick', 0)}.json") else None; z = np.random.default_rng(1).normal(size=(sr * 8, 2)).astype(np.float32) * 2e-3; T0 = np.arange(1, 15) * .5 + .0137
    for i, t in enumerate(T0): x, _, on = M.bank.get(M.bank.need('drum', ['kick', 'snare'][i % 2], 0)); j = int(t * sr) - on; z[j:j + len(x)] += x * .4
    D0 = [min((o - t for o, _ in onsets(z)), key=abs) for t in T0]; cal = float(np.median(D0)); print(f'找起音的办法自己偏 {cal * 1000:.1f}ms（已扣掉），抖动 ±{np.ptp(D0) * 500:.1f}ms')
    import amu_arr
    for id, s in S.SONGS.items():
        B = amu_arr.ARR[id](M, s); clash(B); hard = sorted({round(j[2], 5) for j in B.jobs if j[0] in ('kick', 'snare', 'bass', 'rim', 'tang')})
        t = open(os.path.join(M.JS, f'amu_track_{id}.js')).read(); f = f'/tmp/amu/chk_{id}.mp3'; open(f, 'wb').write(base64.b64decode(re.search(r"mp3 = '([^']+)'", t)[1])); g = float(re.search(r'gain = ([\d.]+)', t)[1]); x = dec(f); d = s.data()
        print(f'\n== {id} mp3 解码长 {len(x) / sr:.3f}s 谱长 {s.len} 大小 {os.path.getsize(f) // 1024}KB｜响度 {R.lufs(x * g, sr)[0]:.1f} LUFS（阿坤那版 -13.9）｜mp3 峰值 {np.abs(x).max():.3f}，顶格的采样 {(np.abs(x) >= .999).sum()} 个｜爆音 {R.clicks(x, sr)}｜直流 {x.mean():.5f}')
        on = onsets(x); H = sorted({round(s.at(p), 5) for p, _ in s.notes}); e = []; no = 0; hs = set(hard)
        for h in H:
            if h not in hs: no += 1; continue
            c = [o - cal - h for o, q in on if abs(o - cal - h) < .03]
            if c: e.append(min(c, key=abs) * 1000)
            else: e.append(30.); print('   找不到起音', round(h, 3))
        e = np.array(e); print(f'   谱上 {len(H)} 下里，{len(e)} 下跟伴奏的鼓/贝斯同时：中位 {np.median(e):+.1f}ms，九成在 ±{np.percentile(abs(e), 90):.1f}ms，最大 {abs(e).max():.1f}ms，超过 8ms 的 {(abs(e) > 8).sum()} 下｜另外 {no} 下伴奏的鼓和贝斯没碰，靠她自己填')
        dn = [abs(np.array([o - cal for o, _ in on]) - s.at(b['p'])).min() * 1000 for b in s.bars if round(s.at(b['p']), 5) in hs]; print(f'   每小节第一拍（{len(dn)} 个）离真实起音：中位 {np.median(dn):.1f}ms 最大 {max(dn):.1f}ms；开头 {np.round(np.median(dn[:8]), 1)} 结尾 {np.round(np.median(dn[-8:]), 1)}')
        if st:
            X = {k: np.load(f'{st}/{id}_{k}.npy') for k in M.STEMS}; acc = sum(X[k] for k in M.STEMS[1:]); n = min(len(acc), len(x)); w = slice(int(20 * sr), int(24 * sr)); a, b = acc[w].mean(1), (x[w] * g).mean(1); c = np.fft.irfft(np.fft.rfft(b, 2 ** 19) * np.conj(np.fft.rfft(a, 2 ** 19))); l = int(np.argmax(c)); l = l - 2 ** 19 if l > 2 ** 18 else l; print(f'   mp3 和分轨之和的错位 {l} 个采样，残差 {Q(x[:n] * g - acc[:n], 0, 60) - Q(acc[:n], 0, 60):.1f}dB')
            P = d['parts'] + [dict(t=s.len)]
            for p, q in zip(P, P[1:]):
                o = acc[int(p['t'] * sr):int(q['t'] * sr)]; v = X['crowd'][int(p['t'] * sr):int(q['t'] * sr)]; r = o - v; m = X['melody'][int(p['t'] * sr):int(q['t'] * sr)]
                def band(y): return 20 * np.log10(np.sqrt((sosfilt(butter(2, [300, 3500], 'bp', fs=sr, output='sos'), y.mean(1)) ** 2).mean()) + 1e-9)
                ph = lambda y: R.lufs(sosfilt(butter(4, 450, 'hp', fs=sr, output='sos'), y, axis=0), sr)[0]
                print(f"     {p['name']:<12} 响度 {R.lufs(o, sr)[0]:6.1f}  占比 {[round(k) for k in R.bands(o, sr)]}  人声/其他(300-3500Hz) {band(v) - band(r):+.1f}dB  旋律/其他 {band(m) - band(o - m):+.1f}dB 手机喇叭(450Hz以上) {ph(o):.1f} 鼓/伴奏 {R.lufs(X['drums'][int(p['t'] * sr):int(q['t'] * sr)], sr)[0] - R.lufs(o, sr)[0]:+.1f}")
        for r in d['rests']:
            a, l = r['t'], r['len']; c = [o for o, q in on if a + .06 < o - cal < a + l - .02]
            print(f"   空 {a:7.3f}s 停 {l:.3f}s＝{r['beats']}拍  前 {Q(x, a - .25, a - .01)}  里面 {[Q(x, a + l * u, a + l * (u + .12)) for u in (.02, .2, .4, .6, .8, .88)]}  接回 {Q(x, a + l, a + l + .2)}  空里冒出来的起音 {len(c)}{[round(v, 2) for v in c][:4] if c else ''}")
    if '--png' in A:
        import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
        from scipy.signal import spectrogram
        for id, s in S.SONGS.items():
            x = dec(f'/tmp/amu/chk_{id}.mp3'); fg, ax = plt.subplots(3, 1, figsize=(18, 10), sharex=True); T = np.arange(len(x)) / sr; ax[0].plot(T[::20], x[::20, 0], lw=.3); L = R.lufs(x, sr)[1]; ax[1].plot(np.arange(len(L)) * .1 + .2, L); ax[1].set_ylim(-50, -5); f, t, Z = spectrogram(x.mean(1), sr, nperseg=4096, noverlap=2048); ax[2].pcolormesh(t, f[1:], 10 * np.log10(Z[1:] + 1e-12), vmin=-105, vmax=-35, cmap='magma'); ax[2].set_yscale('log'); ax[2].set_ylim(40, 16000)
            for p in s.data()['parts']: [a.axvline(p['t'], color='c', lw=.8) for a in ax]
            plt.tight_layout(); plt.savefig(f'/tmp/amu/{id}.png', dpi=60); plt.close()
if __name__ == '__main__': main()
