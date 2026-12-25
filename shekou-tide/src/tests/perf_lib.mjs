// Page-side probe: counts GPU memory, programs, compile stalls and listeners from the first GL call on. Used by perf.mjs and soak.mjs.
export const PROBE = `(() => {
  const P = window.__probe = { tex: new Map(), rb: new Map(), buf: new Map(), programs: 0, links: [], listeners: 0, long: [], uploads: 0, uploadBytes: 0 };
  const G = WebGL2RenderingContext.prototype, bind = new WeakMap(), g = (gl) => { let b = bind.get(gl); if (!b) bind.set(gl, b = { unit: 0, t: {}, rb: null, buf: {} }); return b; };
  const BPP = { 0x8058: 4, 0x8C43: 4, 0x8229: 1, 0x822B: 2, 0x881A: 8, 0x822F: 4, 0x822D: 2, 0x8814: 16, 0x822E: 4, 0x8230: 8, 0x81A6: 4, 0x81A5: 2, 0x8CAC: 4, 0x88F0: 4, 0x8C3A: 4, 0x8051: 3, 0x8C41: 3, 0x8059: 4, 0x8D62: 2 };
  const bpp = (f) => BPP[f] || 4, wrap = (n, f) => { const o = G[n]; G[n] = function (...a) { const r = o.apply(this, a); try { f.call(this, a, r); } catch (e) { console.warn('probe ' + n + e); } return r; }; };
  const key = (gl, tg) => { const b = g(gl); const base = tg >= 0x8515 && tg <= 0x851A ? 0x8513 : tg; return b.t[b.unit + ':' + base]; };
  wrap('activeTexture', function (a) { g(this).unit = a[0]; }); wrap('bindTexture', function (a) { const b = g(this); b.t[b.unit + ':' + a[0]] = a[1]; });
  wrap('texStorage2D', function ([tg, lv, f, w, h]) { let n = 0; for (let i = 0; i < lv; i++) n += Math.max(1, w >> i) * Math.max(1, h >> i); P.tex.set(key(this, tg), { b: n * bpp(f) * (tg === 0x8513 ? 6 : 1), w, h, f, lv }); });
  wrap('texStorage3D', function ([tg, lv, f, w, h, d]) { let n = 0; for (let i = 0; i < lv; i++) n += Math.max(1, w >> i) * Math.max(1, h >> i) * d; P.tex.set(key(this, tg), { b: n * bpp(f), w, h, d, f, lv }); });
  wrap('texImage2D', function (a) { if (a.length < 8) return; const [tg, l, f, w, h] = a, t = key(this, tg), o = P.tex.get(t) || { b: 0, w, h, f, lv: 1 }; if (l === 0) o.b = w * h * bpp(f) * (tg >= 0x8515 && tg <= 0x851A ? 6 : 1); P.tex.set(t, o); });
  wrap('generateMipmap', function ([tg]) { const o = P.tex.get(key(this, tg)); if (o && o.lv === 1 && !o.mip) { o.mip = 1; o.b *= 4 / 3; } });
  wrap('texSubImage2D', function (a) { P.uploads++; }); wrap('deleteTexture', function ([t]) { P.tex.delete(t); });
  wrap('bindRenderbuffer', function (a) { g(this).rb = a[1]; }); wrap('renderbufferStorage', function ([, f, w, h]) { P.rb.set(g(this).rb, { b: w * h * bpp(f), w, h, s: 1 }); });
  wrap('renderbufferStorageMultisample', function ([, s, f, w, h]) { P.rb.set(g(this).rb, { b: w * h * bpp(f) * Math.max(1, s), w, h, s }); }); wrap('deleteRenderbuffer', function ([t]) { P.rb.delete(t); });
  wrap('bindBuffer', function (a) { g(this).buf[a[0]] = a[1]; }); wrap('bufferData', function (a) { const n = typeof a[1] === 'number' ? a[1] : a[1]?.byteLength || 0; P.buf.set(g(this).buf[a[0]], n); P.uploadBytes += n; });
  wrap('bufferSubData', function (a) { P.uploadBytes += a[4] ? a[4] * (a[2].BYTES_PER_ELEMENT || 1) : a[2]?.byteLength || 0; }); wrap('deleteBuffer', function ([b]) { P.buf.delete(b); });
  wrap('linkProgram', function () { P.programs++; P.links.push(Math.round(performance.now())); }); wrap('deleteProgram', function () { P.programs--; });
  const add = EventTarget.prototype.addEventListener, rem = EventTarget.prototype.removeEventListener;
  EventTarget.prototype.addEventListener = function (...a) { if (this === window || this === document) P.listeners++; return add.apply(this, a); }; EventTarget.prototype.removeEventListener = function (...a) { if (this === window || this === document) P.listeners--; return rem.apply(this, a); };
  const mb = (n) => +(n / 1048576).toFixed(1), sum = (m, f) => { let n = 0; for (const v of m.values()) n += f(v); return n; };
  P.mem = () => ({ texMB: mb(sum(P.tex, (o) => o.b)), rbMB: mb(sum(P.rb, (o) => o.b)), bufMB: mb(sum(P.buf, (o) => o)), texN: P.tex.size, bufN: P.buf.size, programs: P.programs, listeners: P.listeners });
  P.top = (n = 25) => [...P.tex.values(), ...[...P.rb.values()].map((o) => ({ ...o, rb: 1 }))].sort((a, b) => b.b - a.b).slice(0, n).map((o) => (o.rb ? 'rb ' : 'tex ') + o.w + 'x' + o.h + (o.d ? 'x' + o.d : '') + (o.s > 1 ? ' ms' + o.s : '') + ' f' + (o.f || 0).toString(16) + ' ' + mb(o.b) + 'MB');
})()`;
