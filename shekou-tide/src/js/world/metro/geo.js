// METRO modelling kit: a small quad builder with baked light, and one shader that paints every surface of the network.
// Nothing here reads the sun: light is baked per vertex from the ceiling strips, people drop soft contact shadows, polished floors use a planar mirror.
import * as THREE from 'three';

export const P = { paint: 0, granite: 1, panel: 2, slats: 3, steel: 4, rubber: 5, bars: 6, dots: 7, art: 8, box: 9, glow: 10, terrazzo: 11, tunnel: 12, seat: 13, screen: 14, tread: 15, tile: 16, brush: 17 };
const C = new THREE.Color(), cache = new Map(), lin = (h) => { let c = cache.get(h); if (!c) { C.set(h); cache.set(h, c = [C.r, C.g, C.b]); } return c; };
/** Surface: colour, pattern, gloss 0..1, emission 0..1 (×6), free parameter 0..1. */
export const surf = (hex, id = 0, gloss = 0.2, em = 0, p = 0.5) => ({ c: lin(hex), id, gloss, em, p });
export const S = {
  white: surf('#eceae4', P.paint, 0.25), warm: surf('#e9e2d4', P.paint, 0.2), panel: surf('#e6e3da', P.panel, 0.5), granite: surf('#c1b8a8', P.granite, 0.75), graniteD: surf('#6d6a66', P.granite, 0.7, 0, 0.9), terrazzo: surf('#d3c8b4', P.terrazzo, 0.7),
  slats: surf('#e2dfd6', P.slats, 0.1), steel: surf('#aeb2b4', P.steel, 0.6), steelD: surf('#6b7074', P.steel, 0.5), dark: surf('#1d2125', P.paint, 0.3), rubber: surf('#17191b', P.rubber, 0.3), yellow: surf('#e0a81e', P.bars, 0.2), dots: surf('#e0a81e', P.dots, 0.2),
  light: surf('#fff1dc', P.glow, 0, 0.62), cool: surf('#e9f2ff', P.glow, 0, 0.6), tunnel: surf('#787d80', P.tunnel, 0), bed: surf('#33312e', P.rubber, 0), concrete: surf('#8d8a84', P.paint, 0.05), tile: surf('#e8e6df', P.tile, 0.6),
};
export const tint = (s, o) => ({ ...s, ...o, c: o.hex ? lin(o.hex) : s.c });

export class IG {
  constructor() { this.pos = []; this.nor = []; this.uv = []; this.col = []; this.mat = []; this.lit = []; this.door = []; this.idx = []; this.n = 0; this.f = null; this.d = [0, 0]; this.k = 1; this.frames = []; }
  /** Local frame: origin + yaw (x right-handed like the rest of the game: forward z → (sin, cos)). */
  frame(x, y, z, yaw = 0) { this.f = { x, y, z, s: Math.sin(yaw), c: Math.cos(yaw) }; return this; }
  push() { this.frames.push(this.f); return this; } pop() { this.f = this.frames.pop(); return this; }
  v(x, y, z, nx, ny, nz, u, v, s, k = 1) {
    const f = this.f; if (f) { const X = f.x + x * f.c + z * f.s, Z = f.z - x * f.s + z * f.c; x = X; z = Z; y += f.y; const A = nx * f.c + nz * f.s, B = -nx * f.s + nz * f.c; nx = A; nz = B; }
    this.pos.push(x, y, z); this.nor.push(nx, ny, nz); this.uv.push(u, v); for (let i = 0; i < 3; i++) this.col.push(Math.min(255, Math.sqrt(s.c[i]) * 255)); this.col.push(255); this.mat.push(s.id, s.gloss * 255, s.em * 255, s.p * 255); this.lit.push(k * this.k, k * this.k, k * this.k); this.door.push(this.d[0], this.d[1]); return this.n++;
  }
  /** Quad a→b→c→d counter-clockwise from its front. o.grid: subdivision in metres, o.uv: atlas rect {u0,v0,u1,v1}, o.uo: metre offsets, o.k light factor. */
  quad(a, b, c, d, s, o = {}) {
    const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ad = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], lu = Math.hypot(...ab), lv = Math.hypot(...ad); let nx = ab[1] * ad[2] - ab[2] * ad[1], ny = ab[2] * ad[0] - ab[0] * ad[2], nz = ab[0] * ad[1] - ab[1] * ad[0]; const L = Math.hypot(nx, ny, nz) || 1; nx /= L; ny /= L; nz /= L;
    const g = o.grid || 0, nu = g ? Math.max(1, Math.min(60, Math.round(lu / g))) : 1, nv = g ? Math.max(1, Math.min(60, Math.round(lv / g))) : 1, r = o.uv, [uo, vo] = o.uo || [0, 0], i0 = this.n;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, p = [0, 1, 2].map((e) => (a[e] * (1 - u) + b[e] * u) * (1 - v) + (d[e] * (1 - u) + c[e] * u) * v); this.v(p[0], p[1], p[2], nx, ny, nz, r ? r.u0 + (r.u1 - r.u0) * u : o.xz ? p[0] + uo : uo + lu * u, r ? r.v0 + (r.v1 - r.v0) * v : o.xz ? p[2] + vo : vo + lv * v, s, o.k ?? 1); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = i0 + j * (nu + 1) + i, w = q + nu + 1; this.idx.push(q, q + 1, w + 1, q, w + 1, w); } return this;
  }
  floor(x0, z0, x1, z1, y, s, o = {}) { return this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], s, { grid: 1.3, xz: true, ...o }); }
  ceil(x0, z0, x1, z1, y, s, o = {}) { return this.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], s, { grid: 1.3, xz: true, ...o }); }
  /** Vertical wall from (x0,z0) to (x1,z1); the front is on the left of that direction seen from above with z down… i.e. normal = (dz,0,−dx). */
  wall(x0, z0, x1, z1, y0, y1, s, o = {}) { return this.quad([x1, y0, z1], [x0, y0, z0], [x0, y1, z0], [x1, y1, z1], s, { grid: 1.2, ...o }); }
  box(x, y, z, w, h, d, s, o = {}) {
    if (o.yaw) { const F = this.f || { x: 0, y: 0, z: 0, s: 0, c: 1 }, yaw = o.yaw; this.push(); const X = F.x + x * F.c + z * F.s, Z = F.z - x * F.s + z * F.c, a = Math.atan2(F.s, F.c) + yaw; this.frame(X, F.y + y, Z, a); this.box(0, 0, 0, w, h, d, s, { ...o, yaw: 0 }); this.pop(); return this; }
    const a = x - w / 2, b = x + w / 2, c = z - d / 2, e = z + d / 2, t = y + h, k = o.skip || '', g = o.grid ? { grid: o.grid } : {}, T = o.top || s, F = o.front || s;
    if (!k.includes('s')) this.quad([a, y, e], [b, y, e], [b, t, e], [a, t, e], F, { ...g, uv: o.uv }); if (!k.includes('n')) this.quad([b, y, c], [a, y, c], [a, t, c], [b, t, c], o.back || s, g); if (!k.includes('e')) this.quad([b, y, e], [b, y, c], [b, t, c], [b, t, e], s, g); if (!k.includes('w')) this.quad([a, y, c], [a, y, e], [a, t, e], [a, t, c], s, g);
    if (!k.includes('t')) this.quad([a, t, e], [b, t, e], [b, t, c], [a, t, c], T, g); if (!k.includes('b')) this.quad([a, y, c], [b, y, c], [b, y, e], [a, y, e], s, { ...g, k: 0.6 }); return this;
  }
  cyl(x, y, z, r, h, s, seg = 16, o = {}) { const i0 = this.n, r1 = o.r1 ?? r, nv = o.nv || 1; for (let j = 0; j <= nv; j++) for (let i = 0; i <= seg; i++) { const a = i / seg * 6.28319, c = Math.cos(a), q = Math.sin(a), t = j / nv, R = r + (r1 - r) * t; this.v(x + c * R, y + h * t, z + q * R, c, 0, q, a * r, h * t, s, o.k ?? 1); } for (let j = 0; j < nv; j++) for (let i = 0; i < seg; i++) { const p = i0 + j * (seg + 1) + i, w = p + seg + 1; this.idx.push(p, w, w + 1, p, w + 1, p + 1); } if (o.cap) { const c = this.v(x, y + h, z, 0, 1, 0, 0, 0, s), f = this.n; for (let i = 0; i <= seg; i++) { const a = i / seg * 6.28319; this.v(x + Math.cos(a) * r1, y + h, z + Math.sin(a) * r1, 0, 1, 0, Math.cos(a) * r1, Math.sin(a) * r1, s); } for (let i = 0; i < seg; i++) this.idx.push(c, f + i + 1, f + i); } return this; }
  bar(a, b, r, s, seg = 6) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d) || 1, u = d.map((v) => v / L), up = Math.abs(u[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], e0 = cr(up, u), l0 = Math.hypot(...e0), e = e0.map((v) => v / l0), f = cr(u, e), i0 = this.n; for (let i = 0; i <= seg; i++) { const q = i / seg * 6.28319, c = Math.cos(q), w = Math.sin(q), n = [0, 1, 2].map((k) => e[k] * c + f[k] * w); this.v(a[0] + n[0] * r, a[1] + n[1] * r, a[2] + n[2] * r, ...n, q * r, 0, s); this.v(b[0] + n[0] * r, b[1] + n[1] * r, b[2] + n[2] * r, ...n, q * r, L, s); } for (let i = 0; i < seg; i++) { const p = i0 + i * 2; this.idx.push(p, p + 3, p + 1, p, p + 2, p + 3); } return this; }
  /** Flat picture facing yaw (normal = (sin, 0, cos)), centre x,y,z. */
  sign(t, x, y, z, yaw, w, h, s, o = {}) { const c = Math.cos(yaw) * w / 2, q = -Math.sin(yaw) * w / 2; return this.quad([x - c, y - h / 2, z - q], [x + c, y - h / 2, z + q], [x + c, y + h / 2, z + q], [x - c, y + h / 2, z - q], s, { uv: t, ...o }); }
  /**
   * Bake light into vertices from `from` on. L: {strips:[{x0,z0,x1,z1,y,i,c?}], amb, box:[x0,z0,x1,z1,y0,y1]} in world coordinates.
   */
  bake(L, from = 0) { const g = this.bakeSteps(L, from); while (!g.next().done); return this; }
  /** The same in slices of 1500 vertices, for ctx.budget. */
  *bakeSteps(L, from = 0) { for (let i = from; i < this.n; i += 1500) { this.bakeRange(L, i, Math.min(this.n, i + 1500)); yield; } return this; }
  bakeRange(L, from, end) {
    const pts = []; for (const s of L.strips) { const len = Math.hypot(s.x1 - s.x0, s.z1 - s.z0), n = Math.max(1, Math.round(len / 2.2)); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; pts.push([s.x0 + (s.x1 - s.x0) * t, s.y, s.z0 + (s.z1 - s.z0) * t, s.i * len / n, s.c || [1, 0.95, 0.87]]); } }
    const amb = L.amb ?? 0.42, B = L.box, R2 = 13 * 13; for (let i = from; i < end; i++) {
      const o = i * 3, x = this.pos[o], y = this.pos[o + 1], z = this.pos[o + 2], nx = this.nor[o], ny = this.nor[o + 1], nz = this.nor[o + 2], k = this.lit[o]; let r = amb * (0.86 + 0.14 * ny) * 0.98, g = amb * (0.86 + 0.14 * ny), b = amb * (0.86 + 0.14 * ny) * 0.97;
      for (const p of pts) { const dx = p[0] - x, dy = p[1] - y, dz = p[2] - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > R2 || dy < 0.02) continue; const d = Math.sqrt(d2) + 1e-3, nl = Math.max(0, (dx * nx + dy * ny + dz * nz) / d * 0.85 + 0.15), e = p[3] * nl * (0.35 + 0.65 * dy / d) / (d2 + 0.9) * (1 - d2 / R2); r += p[4][0] * e; g += p[4][1] * e; b += p[4][2] * e; }
      if (B) { let ao = 1; const c = (d) => { ao *= 1 - 0.34 * Math.exp(-Math.max(0, d) / 0.55); }; if (Math.abs(nx) < 0.5) { c(x - B[0]); c(B[2] - x); } if (Math.abs(nz) < 0.5) { c(z - B[1]); c(B[3] - z); } if (Math.abs(ny) < 0.5) { c(y - B[4]); c((B[5] - y) * 1.5); } r *= ao; g *= ao; b *= ao; }
      this.lit[o] = r * k; this.lit[o + 1] = g * k; this.lit[o + 2] = b * k;
    } return this;
  }
  get tris() { return this.idx.length / 3; }
  build() {
    const g = new THREE.BufferGeometry(), A = (n, a, k, T, norm) => g.setAttribute(n, new THREE.BufferAttribute(new T(a), k, norm)); if (!this.n) return null; A('position', this.pos, 3, Float32Array); A('normal', this.nor.map((v) => v * 127), 3, Int8Array, true); A('uv', this.uv, 2, Float32Array); A('aCol', this.col, 4, Uint8Array, true); A('aMat', this.mat, 4, Uint8Array); A('aLit', this.lit.map((v) => Math.min(255, Math.sqrt(Math.max(0, v) / 3) * 255)), 3, Uint8Array, true); if (this.door.some((v) => v)) A('aDoor', this.door, 2, Float32Array); else g.setAttribute('aDoor', new THREE.BufferAttribute(new Float32Array(this.n * 2), 2));
    g.setIndex(this.n > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.idx), 1) : new THREE.BufferAttribute(new Uint16Array(this.idx), 1)); g.computeBoundingSphere(); g.computeBoundingBox(); this.pos = this.nor = this.uv = this.col = this.mat = this.lit = this.door = null; return g;
  }
}

export const BLOBS = 20;
/** Uniform objects shared by every metro material. */
export const U = {
  uTime: { value: 0 }, uWho: { value: new THREE.Vector3(0, -999, 0) }, uPsd: { value: new THREE.Vector2() }, uMirror: { value: null }, uMirrorM: { value: new THREE.Matrix4() }, uMirrorOn: { value: 0 }, uMirrorY: { value: -999 }, uBlob: { value: Array.from({ length: BLOBS }, () => new THREE.Vector4(0, -999, 0, 0)) }, uScreen: { value: null },
  uStripC: { value: new THREE.Vector4(1e4, 1e4, 1e4, 1e4) }, uStripP: { value: new THREE.Vector4(1e4, 1e4, 1e4, 1e4) }, uSky: { value: new THREE.Vector3(0.6, 0.7, 0.9) }, uDim: { value: 1 },
};
const VERT = /* glsl */`
attribute vec4 aCol, aMat; attribute vec3 aLit; attribute vec2 aDoor; varying vec3 vC, vL, vN, vW; varying vec2 vU; flat varying vec4 vM; uniform vec2 uPsd, uDoor; uniform float uOwn;
#ifdef STEPS
attribute vec4 aTop, aRun; attribute float aS; uniform float uTime;
#endif
#ifdef GATES
uniform float uGate[16];
#endif
void main(){ vec3 p=position; vec2 dr=mix(uPsd,uDoor,uOwn); 
#ifdef GATES
 p.x+=aDoor.x*uGate[int(aDoor.y+.5)];
#else
 p.z+=aDoor.x*(aDoor.y>.5?dr.y:dr.x);
#endif
#ifdef STEPS
 float run=aRun.w, s=aS+fract(uTime*${(0.72 / 0.4).toFixed(4)}*aRun.z)*.4, c=clamp(s,0.,run), y=-c*.57735; vec3 q=aTop.xyz; q.xz+=aRun.xy*(s+position.z)+vec2(aRun.y,-aRun.x)*position.x; float up=clamp((s+.6)/.6,0.,1.)*clamp((run+.6-s)/.6,0.,1.); q.y+=y+position.y*1.; if(s+position.z<-.05||s+position.z>run+.4) q.y-=.12; p=q;
#endif
 vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; vN=mat3(modelMatrix)*normal;
#ifdef STEPS
 vN=vec3(aRun.x*normal.z+aRun.y*normal.x,normal.y,aRun.y*normal.z-aRun.x*normal.x);
#endif
 vC=aCol.rgb*aCol.rgb; vL=aLit*aLit*3.; vM=aMat; vU=uv; gl_Position=projectionMatrix*viewMatrix*w; }`;
const FRAG = /* glsl */`
varying vec3 vC, vL, vN, vW; varying vec2 vU; flat varying vec4 vM; uniform sampler2D uMap, uScreen, uMirror; uniform mat4 uMirrorM; uniform float uMirrorOn, uMirrorY, uTime, uScroll, uSpeed, uDim; uniform vec4 uBlob[${BLOBS}], uStripC, uStripP; uniform vec3 uTintA, uWho;
float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float ln(float x,float p,float w,float fw){ float d=abs(fract(x/p+.5)-.5)*p, a=1.-smoothstep(w-fw*.6,w+fw*.6,d); return mix(a,min(1.,2.*w/p),smoothstep(p*.35,p*.9,fw)); }
float strips(vec3 p,vec3 R,float up){ if(R.y<.05) return 0.; vec4 s=p.y>${(-31.4).toFixed(1)}?uStripC:uStripP; float x=p.x+R.x*up/R.y; vec4 d=abs(vec4(x)-s); vec4 g=exp(-d*d*vec4(9.)); return g.x+g.y+g.z+g.w; }
void main(){
 int id=int(vM.x+.5); float gl=vM.y/255., em=vM.z/255., p=vM.w/255.; vec2 u=vU, fw=max(fwidth(u),vec2(1e-4)); float fm=max(fw.x,fw.y); vec3 N=normalize(vN), V=normalize(cameraPosition-vW), c=vC, e=vec3(0.); float refl=0., ao=1.; vec3 lit=vL;
 if(p>.97&&(id==0||id==4)){   // straps, rails and poles melt right in front of the lens and anywhere between the lens and the player
  float D=distance(cameraPosition,vW), gone=1.-smoothstep(.78,1.05,D); vec2 a=uWho.xz-cameraPosition.xz, b=vW.xz-cameraPosition.xz; float t=dot(a,b)/max(dot(a,a),1e-3);
  if(uWho.y>-900.&&abs(vW.y-uWho.y)<2.6&&t<1.) gone=max(gone,(1.-smoothstep(.42,.70,distance(b,a*max(t,0.))))*(1.-smoothstep(.86,1.,t)));
  if(gone>fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))) discard; }
 if(id==1||id==11){ vec2 sz=id==1?vec2(.9):vec2(1.8); vec2 q=u/sz, ce=floor(q); float j=max(ln(u.x,sz.x,.004,fw.x),ln(u.y,sz.y,.004,fw.y)); float t=h1(ce+p*7.); c*=.90+.16*t; float sp=vn(u*34.)*.6+vn(u*90.)*.4, sf=1.-smoothstep(.012,.05,fm); if(id==1) c*=1.+(sp-.5)*.42*sf; else { float a=vn(u*70.+3.); c=mix(c,c*vec3(.62,.54,.44),smoothstep(.68,.78,a)*.7*sf); c=mix(c,vec3(.80,.78,.72),smoothstep(.70,.8,vn(u*52.+31.))*.5*sf); c=mix(c,c*vec3(.55,.62,.66),smoothstep(.72,.8,vn(u*84.+77.))*.6*sf); } c*=.93+.12*vn(u*.35+5.); c*=1.-.45*j; refl=gl*(1.-j)*(.86+.2*vn(u*.8)); }
 else if(id==2){ vec2 sz=vec2(1.2,p<.7?1.35:.675); float j=max(ln(u.x,sz.x,.0045,fw.x),ln(u.y,sz.y,.0045,fw.y)); vec2 f=fract(u/sz); c*=.975+.05*h1(floor(u/sz)); c*=.97+.03*smoothstep(0.,.2,f.y); c*=1.-.55*j; refl=0.; vec3 R=reflect(-V,N); float up=(vW.y>-31.4?-26.35:-31.15)-vW.y; e+=vec3(1.,.95,.87)*strips(vW,R,up)*.16*gl*(1.-j); }
 else if(id==3){ float k=ln(u.x,.24,.075,fw.x); c=mix(c,vec3(.11,.105,.10),1.-k); lit*=mix(.7,1.,k); }
 else if(id==4||id==17){ float g=vn(vec2(u.x*3.,u.y*160.))*.5+vn(vec2(u.x*2.,u.y*60.))*.5; g=mix(g,.5,smoothstep(.0008,.006,fm)); c*=.90+.2*g; vec3 R=reflect(-V,N); float up=(vW.y>-31.4?-26.35:-31.15)-vW.y; e+=vec3(1.,.96,.9)*(strips(vW,R,up)*.3+.10*smoothstep(-.2,.9,R.y))*gl; }
 else if(id==5){ c*=.8+.4*vn(u*14.); }
 else if(id==6){ vec2 q=fract(u/vec2(.3)); float b=smoothstep(.10,.16,abs(fract(q.x*4.)-.5))*0.+step(.22,abs(fract(u.x/.075)-.5)*0.+.5-abs(fract(u.x/.075)-.5)); b=mix(b,.55,smoothstep(.02,.06,fm)); c*=.80+.32*b; c*=1.-.4*max(ln(u.x,.3,.004,fw.x),ln(u.y,.3,.004,fw.y)); }
 else if(id==7){ vec2 q=fract(u/.06)-.5; float b=smoothstep(.34,.24,length(q)); b=mix(b,.5,smoothstep(.015,.045,fm)); c*=.78+.34*b; c*=1.-.4*max(ln(u.x,.3,.004,fw.x),ln(u.y,.3,.004,fw.y)); }
 else if(id==8){ c*=texture2D(uMap,u).rgb; vec3 R=reflect(-V,N); float up=(vW.y>-31.4?-26.35:-31.15)-vW.y; e+=vec3(1.,.95,.87)*strips(vW,R,up)*.10*gl; }
 else if(id==9){ vec3 t=texture2D(uMap,u).rgb; e=t*(.55+em*1.6); c=t*.15; }
 else if(id==10){ e=c*em*em*9.; c*=.2; }
 else if(id==12){ float x=u.x+uScroll, b=.42+uSpeed*.030, d=abs(fract(x/6.)-.5)*6.; d=3.-d; float Lp=smoothstep(b+.12,b-.05,d)*min(1.,.62/b); float seg=ln(x,1.5,.03,fw.x+uSpeed*.016), y=u.y; c*=(.75+.35*vn(vec2(x*.7,y*1.3)))*(1.-.5*seg*(1.-smoothstep(4.,16.,uSpeed)));
   float fall=mix(exp(-d*d*.30),.42+.10*sin(x*1.0472),smoothstep(4.,20.,uSpeed)); vec3 lamp=vec3(1.,.90,.74); lit=vec3(.055,.06,.07)+lamp*fall*.95/(1.+pow(abs(y-1.62),2.)*1.0); float tube=smoothstep(.055,.04,abs(y-1.62)); e+=lamp*tube*Lp*5.5; for(int i=0;i<4;i++){ float cy=.72+float(i)*.17; float cb=smoothstep(.045,.03,abs(y-cy)); c=mix(c,vec3(.04,.042,.05)*(1.+float(i)*.35),cb); lit+=lamp*cb*fall*.12; } c=mix(c,vec3(.22,.21,.19),smoothstep(.45,.4,y)*.6); float sg=step(abs(fract(x/48.)-.5),.008+uSpeed*.0004)*step(abs(y-1.25),.13); e+=vec3(.1,.95,.45)*sg*.8*min(1.,6./(uSpeed+.1)); }
 else if(id==13){ float r=vn(u*40.); c*=.92+.12*r; vec3 R=reflect(-V,N); e+=vec3(1.,.96,.9)*.07*smoothstep(.2,1.,R.y)*gl; }
 else if(id==14){ vec3 t=texture2D(uScreen,u).rgb; e=t*1.5; c=vec3(.01); }
 else if(id==15){ float g=ln(u.x,.014,.0045,fw.x); g=mix(g,.4,smoothstep(.004,.012,fw.x)); c*=.55+.6*g; if(p>.7){ c=mix(c,vec3(.85,.55,.04),step(u.y,.035)+step(.93,fract(u.x/.95+.5)*0.)); } }
 else if(id==16){ vec2 sz=vec2(.3,.1); float row=floor(u.y/sz.y); vec2 q=vec2(u.x+mod(row,2.)*.15,u.y); float j=max(ln(q.x,sz.x,.004,fw.x),ln(q.y,sz.y,.004,fw.y)); c*=.92+.12*h1(floor(q/sz)); c=mix(c,vec3(.55),j*.5); vec3 R=reflect(-V,N); e+=vec3(1.,.95,.87)*.05*smoothstep(0.,1.,R.y)*(1.-j); }
 else { c*=.97+.05*vn(u*1.3); vec3 R=reflect(-V,N); e+=vL*.05*gl*smoothstep(-.3,1.,R.y); }
 if(N.y>.7&&id!=10){ for(int i=0;i<${BLOBS};i++){ vec4 b=uBlob[i]; float dy=vW.y-b.y; if(b.w<=0.||dy>.35||dy<-1.5) continue; vec2 d=vW.xz-b.xz; float r=dot(d,d)/(b.w*b.w); ao*=1.-(.62*exp(-r*3.2)+.22*exp(-r*.7))*smoothstep(-1.5,-.1,dy); } }
 vec3 col=c*lit*ao*uDim+e;
 if(refl>0.&&N.y>.7){ float F=.035+.75*pow(1.-max(dot(N,V),0.),4.2); if(uMirrorOn>.5&&abs(vW.y-uMirrorY)<.06){ vec2 nn=(vec2(vn(u*9.),vn(u*9.+40.))-.5)*.012; vec4 q=uMirrorM*vec4(vW+vec3(nn.x,0.,nn.y),1.); float D=distance(cameraPosition,vW); vec3 m=min(textureLod(uMirror,clamp(q.xy/q.w,.002,.998),1.6+gl*0.+1.4*(1.-gl)).rgb,vec3(6.)); col=col*(1.-F*refl)+m*F*refl*1.15; }
  else { vec3 R=reflect(-V,N); float up=vW.y>-31.4?3.65:4.4; col+=vec3(1.,.95,.87)*(strips(vW,R,up)*1.6+.35)*F*refl; } }
#ifdef GLASS
 float fr=pow(1.-abs(dot(N,V)),3.5); vec3 R=reflect(-V,N*sign(dot(N,V))); float up=(vW.y>-31.4?-26.35:-31.15)-vW.y; float a=mix(.13,.55,fr); col=mix(vec3(.55,.68,.68)*.5,vec3(.9,.92,.9)*.75,fr)+vec3(1.,.95,.87)*strips(vW,R,up)*.8*(.25+fr); if(p>.6){ float y=u.y; float b=step(abs(y-1.15),.045)*step(.5,fract(u.x/.09)); a=max(a,b*.8); col=mix(col,vec3(.92),b); } if(p>.9){ a=.86; col=c*lit+e; }
 gl_FragColor=vec4(col*uDim,a);
#else
 gl_FragColor=vec4(col,1.);
#endif
}`;
/** own = {uDoor, uScroll, uSpeed} uniform objects of one train, or nothing for stations. */
export function material(map, { glass = false, steps = false, own = null, side } = {}) {
  const defines = {}; if (glass) defines.GLASS = 1; if (steps) defines.STEPS = 1;
  return new THREE.ShaderMaterial({ defines, vertexShader: VERT, fragmentShader: FRAG, transparent: glass, depthWrite: !glass, side: side ?? (glass ? THREE.DoubleSide : THREE.FrontSide), uniforms: { ...U, uMap: { value: map }, uOwn: { value: own ? 1 : 0 }, uDoor: own?.uDoor || { value: new THREE.Vector2() }, uScroll: own?.uScroll || { value: 0 }, uSpeed: own?.uSpeed || { value: 0 }, uTintA: { value: new THREE.Vector3(1, 1, 1) } } });
}
/** Moving treads for a list of lanes: {x,y,z (top edge, lane centre), yaw (downhill), run, width, dir +1 down −1 up}. One draw call. */
export function treads(lanes, sub = 1) {
  const g = new IG(), top = [], rn = [], ss = [], s = surf('#5d6266', P.tread, 0.4, 0, 0.9), r = surf('#3d4145', P.tread, 0.3, 0, 0.2); void sub;
  for (const L of lanes) { const n = Math.ceil(L.run / 0.4) + 2, w = L.width / 2; for (let i = -1; i < n; i++) { const a = g.n; g.quad([-w, 0, 0.4], [w, 0, 0.4], [w, 0, 0], [-w, 0, 0], s, {}); g.quad([-w, -0.24, 0.4], [w, -0.24, 0.4], [w, 0, 0.4], [-w, 0, 0.4], r, {}); for (let k = a; k < g.n; k++) { top.push(L.x, L.y - 0.1155, L.z, 0); rn.push(Math.sin(L.yaw), Math.cos(L.yaw), L.dir, L.run); ss.push(i * 0.4); const o = k * 3, t = L.lit ?? 0.9; g.lit[o] = g.lit[o + 1] = t; g.lit[o + 2] = t * 0.94; } } }
  const geo = g.build(); geo.setAttribute('aTop', new THREE.Float32BufferAttribute(top, 4)); geo.setAttribute('aRun', new THREE.Float32BufferAttribute(rn, 4)); geo.setAttribute('aS', new THREE.Float32BufferAttribute(ss, 1));
  const b = new THREE.Box3(); for (const L of lanes) { b.expandByPoint(new THREE.Vector3(L.x, L.y + 1, L.z)); b.expandByPoint(new THREE.Vector3(L.x + Math.sin(L.yaw) * L.run, L.y - L.run * 0.6, L.z + Math.cos(L.yaw) * L.run)); } geo.boundingBox = b.clone(); geo.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); return geo;
}
