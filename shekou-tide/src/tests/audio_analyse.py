"""Numbers and spectrograms for rendered WAVs: python3 tests/audio_analyse.py [--png out.png] files..."""
import sys, json, os
import numpy as np
from scipy.io import wavfile
from scipy import signal

def kweight(x, sr):
    b, a = signal.iirfilter(2, 38, btype='high', fs=sr, ftype='butter'); x = signal.lfilter(b, a, x, axis=0)
    # high shelf +4 dB above ~1.7 kHz
    A = 10 ** (4 / 40); w = 2 * np.pi * 1681 / sr; al = np.sin(w) / 2 / 0.707; c = np.cos(w); r = 2 * np.sqrt(A) * al
    b = np.array([A * ((A + 1) + (A - 1) * c + r), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - r)]); a = np.array([(A + 1) - (A - 1) * c + r, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - r])
    return signal.lfilter(b / a[0], a / a[0], x, axis=0)

def lufs(x, sr):
    y = kweight(x, sr); n = int(.4 * sr); h = n // 4
    if len(y) < n: n = len(y); h = n
    p = np.array([np.sum(np.mean(y[i:i + n] ** 2, axis=0)) for i in range(0, max(1, len(y) - n + 1), h)]); l = -.691 + 10 * np.log10(p + 1e-12)
    g = p[l > -70]
    if not len(g): return -99, l
    t = -.691 + 10 * np.log10(g.mean()) - 10; g = p[(l > -70) & (l > t)]; return -.691 + 10 * np.log10(g.mean() + 1e-12), l

BANDS = [('sub', 20, 60), ('bass', 60, 200), ('lomid', 200, 500), ('mid', 500, 2000), ('pres', 2000, 6000), ('air', 6000, 16000)]
def analyse(f):
    sr, x = wavfile.read(f); x = x.astype(np.float64) / 32768; x = x[:, None] if x.ndim == 1 else x
    if x.shape[1] == 1: x = np.repeat(x, 2, 1)
    L, st = lufs(x, sr); pk = np.abs(x).max(); clip = int((np.abs(x) > .995).sum()); dc = np.abs(x.mean(0)).max(); m = x.mean(1); F, P = signal.welch(m, sr, nperseg=min(8192, len(m)))
    tot = P[(F > 20) & (F < 16000)].sum() + 1e-20; bands = {n: round(10 * np.log10(P[(F >= a) & (F < b)].sum() / tot + 1e-9), 1) for n, a, b in BANDS}
    s = (x[:, 0] - x[:, 1]) / 2; width = np.sqrt((s ** 2).mean() / ((m ** 2).mean() + 1e-12)); w = int(.1 * sr); e = np.array([np.sqrt((m[i:i + w] ** 2).mean()) for i in range(0, max(1, len(m) - w), w)]); q = e < 1e-3; run = best = 0
    body = q[:-30] if len(q) > 60 else q[:0]
    for v in body: run = run + 1 if v else 0; best = max(best, run)
    d = np.abs(np.diff(m)); jump = float(d.max()) if len(d) else 0
    return dict(f=os.path.basename(f), sec=round(len(x) / sr, 1), lufs=round(L, 1), peak=round(20 * np.log10(pk + 1e-9), 1), clip=clip, dc=round(dc, 5), width=round(width, 2), gap=round(best * .1, 1), jump=round(jump, 2), **bands), x, sr, st

if __name__ == '__main__':
    a = sys.argv[1:]; png = None
    if a and a[0] == '--png': png = a[1]; a = a[2:]
    rows = []
    for f in a: rows.append(analyse(f)); r = rows[-1][0]; print(' '.join(f'{k}={v}' for k, v in r.items()))
    if png:
        import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
        n = len(rows); c = 1 if n < 4 else 2 if n < 12 else 4; rr = -(-n // c); fig, ax = plt.subplots(rr, c, figsize=(8 * c if c < 4 else 20, max(3, 2.4 * rr)), squeeze=False)
        for i, (r, x, sr, _) in enumerate(rows):
            m = x.mean(1); N = 2048 if len(m) > 4096 else 256; f, t, S = signal.stft(m, sr, nperseg=N, noverlap=N // 2 if len(m) > sr * 20 else N * 3 // 4); S = 20 * np.log10(np.abs(S) + 1e-7)
            if S.shape[1] > 1600: k = S.shape[1] // 1600 + 1; S = S[:, ::k]; t = t[::k]
            p = ax[i // c][i % c]; p.pcolormesh(t, np.maximum(f, 20), S, vmin=S.max() - 80, vmax=S.max(), shading='nearest', cmap='magma', rasterized=True); p.set_yscale('log'); p.set_ylim(30, 20000); p.set_title(f"{r['f']} {r['lufs']} LUFS", fontsize=9)
        plt.tight_layout(); plt.savefig(png, dpi=80)
