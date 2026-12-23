// 后台线程里的长混响：FFT 重叠相加。左右声道塞进一个复数里，一次正变换一次逆变换就够两路
const tw = new Map(), H = new Map(), irs = new Map()
function fft(re, im, inv) {
  const n = re.length, L = Math.log2(n); let T = tw.get(n)
  if (!T) { const c = new Float64Array(n / 2), s = new Float64Array(n / 2), rv = new Uint32Array(n); for (let i = 0; i < n / 2; i++) { c[i] = Math.cos(2 * Math.PI * i / n); s[i] = Math.sin(2 * Math.PI * i / n) } for (let i = 0; i < n; i++) rv[i] = (rv[i >> 1] >> 1) | (i & 1 ? n >> 1 : 0); tw.set(n, T = { c, s, rv }) }
  const { c, s, rv } = T; for (let i = 0; i < n; i++) { const j = rv[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t } }
  const g = inv ? 1 : -1
  for (let len = 2; len <= n; len <<= 1) {
    const h = len >> 1, st = n / len
    for (let i = 0; i < n; i += len) for (let k = 0, q = 0; k < h; k++, q += st) { const a = i + k, b = a + h, wr = c[q], wi = g * s[q], xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi }
  }
  if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n }
}
/** x=[干左,干右,湿左,湿右]；返回 [左,右] = 干 + far·(湿 ⊛ ir) */
export function convolve(key, ir, x, far) {
  let h = H.get(key); if (ir) irs.set(key, ir); else ir = irs.get(key)
  if (!h) { const M = ir[0].length, N = 2 ** Math.ceil(Math.log2(M * 1.6)), f = ir.map(v => { const re = new Float32Array(N), im = new Float32Array(N); re.set(v); fft(re, im); return [re, im] }); if (H.size > 2) H.delete(H.keys().next().value); H.set(key, h = { M, N, f }) }
  const { M, N, f: [[ar, ai], [br, bi]] } = h, B = N - M + 1, [l, r, wl, wr] = x, len = l.length
  for (let p = 0; p < len; p += B) {
    const re = new Float32Array(N), im = new Float32Array(N), e = Math.min(len, p + B); let any = 0; for (let i = p; i < e; i++) { re[i - p] = wl[i]; im[i - p] = wr[i]; any ||= wl[i] || wr[i] } if (!any) continue
    fft(re, im)
    for (let k = 0; k <= N / 2; k++) { // 拆出左右各自的谱，各乘各的脉冲响应，再合回去
      const m = (N - k) % N, zr = re[k], zi = im[k], yr = re[m], yi = im[m], Lr = (zr + yr) / 2, Li = (zi - yi) / 2, Rr = (zi + yi) / 2, Ri = (yr - zr) / 2
      const Pr = Lr * ar[k] - Li * ai[k], Pi = Lr * ai[k] + Li * ar[k], Qr = Rr * br[k] - Ri * bi[k], Qi = Rr * bi[k] + Ri * br[k]
      re[k] = Pr - Qi; im[k] = Pi + Qr; re[m] = Pr + Qi; im[m] = Qr - Pi
    }
    fft(re, im, true); const z = Math.min(N, len - p); for (let i = 0; i < z; i++) { l[p + i] += re[i] * far; r[p + i] += im[i] * far }
  }
  return [l, r]
}
