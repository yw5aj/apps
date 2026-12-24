// 注入到页面最前面：挂钩 WebGL2，记录真实的显存分配；可关掉真正的绘制（只数数，不等软渲染）
(() => {
  const P = WebGL2RenderingContext.prototype, G = window.__gpu = { tex: 0, buf: 0, rb: 0, nTex: 0, nBuf: 0, nRb: 0, progs: 0, nodraw: false, draws: 0, compileMs: 0 }
  const BPP = { 0x8058: 4, 0x8C43: 4, 0x881A: 8, 0x8D7C: 4, 0x822B: 2, 0x822F: 4, 0x8229: 1, 0x81A6: 4, 0x81A5: 2, 0x8CAC: 4, 0x88F0: 4, 0x8C3A: 4, 0x822D: 2, 0x8814: 16, 0x822E: 4, 0x8230: 8, 0x8051: 4, 0x8C41: 4 }
  const bpp = f => BPP[f] || 4, faces = t => t === 0x8513 ? 6 : 1
  const texOf = new WeakMap(), bufOf = new WeakMap(), rbOf = new WeakMap(), bound = new WeakMap()
  const b = gl => { let q = bound.get(gl); if (!q) bound.set(gl, q = { unit: 0, t: {}, b: {}, rb: null }); return q }
  const wrap = (n, f) => { const o = P[n]; P[n] = function (...a) { return f.call(this, o, a) } }
  wrap('activeTexture', function (o, a) { b(this).unit = a[0]; return o.apply(this, a) })
  wrap('bindTexture', function (o, a) { const q = b(this); q.t[q.unit + ':' + a[0]] = a[1]; return o.apply(this, a) })
  wrap('bindBuffer', function (o, a) { b(this).b[a[0]] = a[1]; return o.apply(this, a) })
  wrap('bindVertexArray', function (o, a) { delete b(this).b[0x8893]; return o.apply(this, a) })
  wrap('bindRenderbuffer', function (o, a) { b(this).rb = a[1]; return o.apply(this, a) })
  const cube = t => t >= 0x8515 && t <= 0x851A ? 0x8513 : t
  const cur = (gl, t) => { const q = b(gl); return q.t[q.unit + ':' + cube(t)] }
  const setT = (t, bytes) => { if (!t) return; const o = texOf.get(t); if (o === undefined) { (G.live ||= new Map()).set(t, new Error().stack); G.nTex++ } G.tex += bytes - (o || 0); texOf.set(t, bytes) }
  wrap('texStorage2D', function (o, a) { let s = 0, w = a[3], h = a[4]; for (let i = 0; i < a[1]; i++) { s += w * h * bpp(a[2]) * faces(a[0]); w = Math.max(1, w >> 1); h = Math.max(1, h >> 1) } setT(cur(this, a[0]), s); return o.apply(this, a) })
  wrap('texStorage3D', function (o, a) { let s = 0, w = a[3], h = a[4]; for (let i = 0; i < a[1]; i++) { s += w * h * a[5] * bpp(a[2]); w = Math.max(1, w >> 1); h = Math.max(1, h >> 1) } setT(cur(this, a[0]), s); return o.apply(this, a) })
  wrap('texImage2D', function (o, a) { if (a[1] === 0) { const w = a.length > 6 ? a[3] : a[5]?.width || 1, h = a.length > 6 ? a[4] : a[5]?.height || 1; setT(cur(this, a[0]), w * h * bpp(a[2])) } return o.apply(this, a) })
  wrap('generateMipmap', function (o, a) { return o.apply(this, a) })
  wrap('deleteTexture', function (o, a) { const v = texOf.get(a[0]); if (v !== undefined) { G.tex -= v; G.live?.delete(a[0]); G.nTex--; texOf.delete(a[0]) } return o.apply(this, a) })
  wrap('bufferData', function (o, a) { const q = b(this).b[a[0]], n = typeof a[1] === 'number' ? a[1] : a[1]?.byteLength || 0; if (q) { const v = bufOf.get(q); if (v === undefined) G.nBuf++; G.buf += n - (v || 0); bufOf.set(q, n) } return o.apply(this, a) })
  wrap('deleteBuffer', function (o, a) { const v = bufOf.get(a[0]); if (v !== undefined) { G.buf -= v; G.nBuf--; bufOf.delete(a[0]) } return o.apply(this, a) })
  const rbs = (gl, n) => { const r = b(gl).rb; if (!r) return; const v = rbOf.get(r); if (v === undefined) G.nRb++; G.rb += n - (v || 0); rbOf.set(r, n) }
  wrap('renderbufferStorage', function (o, a) { rbs(this, a[2] * a[3] * bpp(a[1])); return o.apply(this, a) })
  wrap('renderbufferStorageMultisample', function (o, a) { rbs(this, Math.max(1, a[1]) * a[3] * a[4] * bpp(a[2])); return o.apply(this, a) })
  wrap('deleteRenderbuffer', function (o, a) { const v = rbOf.get(a[0]); if (v !== undefined) { G.rb -= v; G.nRb--; rbOf.delete(a[0]) } return o.apply(this, a) })
  wrap('linkProgram', function (o, a) { G.progs++; return o.apply(this, a) })
  for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements']) wrap(n, function (o, a) { G.draws++; if (!G.nodraw) return o.apply(this, a) })
})()
