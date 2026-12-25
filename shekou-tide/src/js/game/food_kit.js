// FOOD kit: the food material (broth, crisp skin, noodles, ember…), one steam/smoke/flame system for the whole city, and small modelling helpers
// on top of the landmark Geo builder. Everything a stall is made of shares four materials: uber (structure), food, signs, steam.
import * as THREE from 'three';
import { Geo, Signs, Glows, makeUber, mat, vary, U, FONT } from '../world/landmarks/kit.js';
export { Geo, Signs, Glows, mat, vary, U, FONT };

/** Food surface patterns (aMat.w). */
export const FP = { plain: 0, broth: 1, crisp: 2, meat: 3, noodle: 4, leaf: 5, rice: 6, char: 7, foam: 8, bamboo: 9, sheer: 10, ember: 11, soup: 12, citrus: 13 };
const PAT = /* glsl */`
varying vec4 vFC; varying vec4 vFM; varying vec3 vOP; varying vec2 vFU; varying vec3 vFW; uniform float uNight, uTime; uniform float uWarm;
float fh(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float fn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(fh(i),fh(i+vec3(1,0,0)),f.x),mix(fh(i+vec3(0,1,0)),fh(i+vec3(1,1,0)),f.x),f.y),mix(mix(fh(i+vec3(0,0,1)),fh(i+vec3(1,0,1)),f.x),mix(fh(i+vec3(0,1,1)),fh(i+vec3(1,1,1)),f.x),f.y),f.z); }
vec4 cells(vec2 p){ vec2 i=floor(p),f=fract(p); float a=9.,id=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y); float h=fh(vec3(i+g,1.)),k=fh(vec3(i+g,7.)); vec2 o=g+vec2(h,k)-f; float d=length(o)-.18*h; if(d<a){a=d;id=h;} } return vec4(a,id,0.,0.); }
struct FS{ vec3 c; float r; float b; vec3 e; float sss; };
FS foodS(vec3 c,vec4 m,float p){
  FS s; s.c=c; s.r=m.x/255.; s.b=0.; s.e=vec3(0.); s.sss=.12; int id=int(m.w+.5); float fw=length(fwidth(vOP)), k=smoothstep(.006,.0008,fw), n=fn(vOP*60.), n2=fn(vOP*210.);
  if(id==0){ s.c*=.9+.2*n; }
  else if(id==1||id==12){ // liquid: slow swirl, floating oil rings with bright rims
    vec2 q=vOP.xz; float t=uTime*.12; q+=.004*vec2(sin(q.y*70.+t*7.),cos(q.x*60.-t*6.)); s.c*=.86+.28*fn(vec3(q*38.,t)); if(id==1){ vec4 o=cells(q*46.); float ring=smoothstep(.34,.30,o.x)-smoothstep(.30,.20,o.x); float on=step(.55,o.y)*k; s.c=mix(s.c,s.c*1.35+vec3(.10,.05,.0),smoothstep(.32,.28,o.x)*on*.7); s.c+=vec3(.35,.22,.08)*ring*on*.5; s.b=smoothstep(.34,.2,o.x)*on*.0006; } s.r=.06; s.b+=.0005*sin(q.x*90.+uTime*1.1)*sin(q.y*80.-uTime*.9); s.sss=.05; }
  else if(id==2){ // fried or roasted: blisters, golden highs, darker valleys
    float a=n*.6+n2*.4; s.c=mix(s.c*vec3(.62,.46,.34),s.c*vec3(1.18,1.1,.95),smoothstep(.25,.75,a)); s.b=(fn(vOP*95.)*.0016+n2*.0007)*k; s.r=mix(.5,.26,smoothstep(.4,.8,n)); s.sss=.2; }
  else if(id==3){ // braised or sliced meat: fibres, glaze
    float f=fn(vec3(vOP.x*40.,vOP.y*260.,vOP.z*60.)); s.c*=.74+.5*f*k+.26*(1.-k); s.c=mix(s.c,s.c*vec3(1.25,.95,.8),smoothstep(.55,.8,n)); s.b=f*.0006*k; s.r=mix(.34,.16,n); s.sss=.16; }
  else if(id==4){ s.c*=.88+.22*fn(vOP*vec3(120.,60.,120.)); s.r=.22; s.sss=.3; }
  else if(id==5){ float v=abs(fract(vFU.x*7.)-.5); s.c*=.8+.35*n+.15*smoothstep(.1,.0,v); s.r=.3; s.sss=.35; }
  else if(id==6){ vec4 g=cells(vOP.xz*vec2(190.,250.)+vOP.y*90.); s.c*=mix(1.,.80+.24*smoothstep(.5,.1,g.x)+.05*g.y,k); s.b=-g.x*.0011*k; s.r=.42; s.sss=.22; }
  else if(id==7){ // grill marks and char on the high edges
    float g=smoothstep(.36,.5,abs(fract(vFU.y*34.+.2*n)-.5)); s.c*=.8+.4*n; s.c=mix(s.c,vec3(.045,.02,.01),clamp(g*.75+smoothstep(.62,.85,n2)*.7,0.,1.)*p); s.r=mix(.22,.6,g*p); s.b=n2*.0012*k; s.sss=.1; }
  else if(id==8){ s.c*=.95+.08*n; s.b=n2*.0004*k; s.r=.5; s.sss=.34; }
  else if(id==9){ // woven bamboo
    vec2 q=vFU*vec2(1.,1.)/.012; float w=mod(floor(q.x)+floor(q.y),2.), kk=smoothstep(1.2,.3,max(fwidth(q.x),fwidth(q.y))); vec2 f=abs(fract(q)-.5); s.c*=mix(1.,.72+.34*w-.5*smoothstep(.38,.5,max(f.x,f.y)),kk); s.c*=.85+.3*fn(vOP*18.); s.r=.6; s.b=(w*.0004-smoothstep(.36,.5,max(f.x,f.y))*.0006)*kk; }
  else if(id==10){ s.c*=.92+.12*n; s.r=.1; s.b=fn(vOP*vec3(26.,26.,90.))*.002; s.sss=.5; }
  else if(id==11){ float t=fn(vOP*26.+vec3(0.,uTime*.25,0.)); float h=smoothstep(.36,.78,t+.12*sin(uTime*1.3+vOP.x*9.)); s.c=mix(vec3(.05,.045,.04),vec3(.2,.17,.16),fn(vOP*70.)*(1.-h)); s.e=mix(vec3(.9,.09,.01),vec3(1.9,.72,.12),h*h)*h*(1.6+1.4*uNight); s.r=.95; s.sss=0.; }
  else if(id==13){ float a=atan(vFU.y,vFU.x), r=length(vFU); float seg=abs(fract(a*1.2732)-.5); float mem=max(smoothstep(.44,.5,seg)*step(.1,r),smoothstep(.80,.86,r)); s.c=mix(s.c*(.85+.3*fn(vec3(vFU*30.,1.))),vec3(.95,.93,.78),mem*.85); s.c=mix(s.c,c*vec3(.95,.85,.4),smoothstep(.93,.95,r)); s.r=.12; s.sss=.5; }
  return s; }
vec3 foodBump(vec3 P,vec3 N,float h){ vec3 sx=dFdx(P),sy=dFdy(P); vec3 r1=cross(sy,N),r2=cross(N,sx); float det=dot(sx,r1); vec3 gr=sign(det)*(dFdx(h)*r1+dFdy(h)*r2); return normalize(abs(det)*N-gr); }
`;
/** One PBR material for everything edible. `glass` = the see-through variant used by cups and lids. */
export function makeFood({ glass = false } = {}) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, envMapIntensity: 1.15, transparent: glass, depthWrite: !glass, side: glass ? THREE.DoubleSide : THREE.FrontSide }), uWarm = { value: 0.35 };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, { uWarm });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aCol, aMat, aWash; varying vec4 vFC; varying vec4 vFM; varying vec3 vOP; varying vec2 vFU; varying vec3 vFW;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvFC=vec4(aCol.rgb*aCol.rgb,aCol.a); vFM=aMat; vOP=position; vFU=uv; vFW=(aWash*aWash).rgb;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + PAT).replace('#include <color_fragment>', 'FS F=foodS(vFC.rgb,vFM,vFC.a); diffuseColor.rgb*=F.c; F.c=diffuseColor.rgb;' + (glass ? ' { float fr=pow(1.-saturate(abs(dot(normalize(vNormal),normalize(vViewPosition)))),2.5); diffuseColor.a=clamp(vFC.a*.9+fr*.55,0.,.92); }' : ''))
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(F.r,.05,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vFM.y/255.;')
      .replace('#include <normal_fragment_maps>', 'if(F.b!=0.) normal=foodBump(-vViewPosition,normal,F.b);')
      .replace('#include <emissivemap_fragment>', `float rim=1.-saturate(dot(normal,normalize(vViewPosition))); vec3 wash=vFW*uNight*2.4+vec3(1.,.72,.42)*uWarm*uNight; wash/=1.+.8*max(wash.r,max(wash.g,wash.b)); float up=.55+.45*inverseTransformDirection(normal,viewMatrix).y; totalEmissiveRadiance=F.e+F.c*wash*up+F.c*F.sss*(.25+rim*rim)*(1.-.6*uNight);`);
  };
  m.customProgramCacheKey = () => 'fd-food' + (glass ? 'g' : ''); return m;
}
/** A copy of the landmark structure material whose lamps can be switched off (stall closed). Same shader program. */
export function makeOff(make) { const m = make(), f = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { f(sh, r); sh.uniforms.uNight = { value: 0 }; }; return m; }
export const makeStall = () => makeUber({ rooms: false });

// ---- modelling helpers ----------------------------------------------------------------------------------------------------------------------
const TAU = Math.PI * 2;
export const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export const rnd = (seed) => { let s = seed * 7919 + 13; return (a = 0, b = 1) => { s = (s * 16807) % 2147483647; return a + (b - a) * (s / 2147483647); }; };
/** Turned shape: profile [[r, y]…] followed from the outside bottom over the rim to the inside, so bowls need one call. */
export function lathe(g, x, y, z, prof, seg, s) { const n = prof.length - 1; g.at(x, y, z, 0, () => g.grid(seg, n, (u, v, i, j) => { const a = -u * TAU, p = prof[j]; return [Math.cos(a) * p[0], p[1], Math.sin(a) * p[0]]; }, typeof s === 'function' ? (u, v) => s(Math.round(v * n)) : s, { closed: true })); }
/** Lumpy ellipsoid. */
export function blob(g, x, y, z, rx, ry, rz, s, o = {}) { const nu = o.nu || 10, nv = o.nv || 6, k = o.lump ?? 0.08, sd = o.seed || x * 91 + z * 47 + y * 13; g.at(x, y, z, o.yaw || 0, () => g.grid(nu, nv, (u, v, i) => { const a = -(i % nu) / nu * TAU, f = v * Math.PI, sf = Math.sin(f), w = 1 + k * (Math.sin(a * 3 + sd) * Math.sin(f * 3 + sd * 1.7) + 0.6 * Math.sin(a * 5 - sd * 2.3) * sf); return [Math.cos(a) * sf * rx * w, -Math.cos(f) * ry * w, Math.sin(a) * sf * rz * w]; }, s, { closed: true }), 1, 1, 1, o.pitch || 0, o.roll || 0); }
const cat = (P, t) => { const n = P.length - 1, f = Math.min(n - 1e-6, Math.max(0, t * n)), i = Math.floor(f), s = f - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)]; return [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * s + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * s * s + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * s * s * s)); };
/** Smooth tube through points; r may be a function of t; flat squashes it into a ribbon. */
export function tube(g, pts, r, s, seg = 6, n = 0, flat = 1) {
  n ||= (pts.length - 1) * 4; const rf = typeof r === 'function' ? r : () => r; let px = 0.31, py = 0.9, pz = 0.21; const F = [];
  for (let j = 0; j <= n; j++) { const t = j / n, a = cat(pts, Math.max(0, t - 0.01)), b = cat(pts, Math.min(1, t + 0.01)); let d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const m = Math.hypot(...d) || 1; d = d.map((v) => v / m); let k = px * d[0] + py * d[1] + pz * d[2]; px -= d[0] * k; py -= d[1] * k; pz -= d[2] * k; k = Math.hypot(px, py, pz) || 1; px /= k; py /= k; pz /= k; F.push([px, py, pz, py * d[2] - pz * d[1], pz * d[0] - px * d[2], px * d[1] - py * d[0]]); }
  g.grid(seg, n, (u, v, i, j) => { const c = cat(pts, j / n), f = F[j], a = -(i % seg) / seg * TAU, q = rf(j / n), x = Math.cos(a) * q, y = Math.sin(a) * q * flat; return [c[0] + f[3] * x + f[0] * y, c[1] + f[4] * x + f[1] * y, c[2] + f[5] * x + f[2] * y]; }, s, { closed: true, inside: true });
}
/** Flat disc whose uv runs −1..1, for citrus slices. */
export function slice(g, x, y, z, r, s, o = {}) { const n = o.n || 16; g.at(x, y, z, o.yaw || 0, () => { for (const up of [1, -1]) { const c = g.vert(0, up * 0.0015, 0, 0, up, 0, 0, 0, s), f = g.n; for (let i = 0; i <= n; i++) { const a = i / n * TAU; g.vert(Math.cos(a) * r, up * 0.0015, Math.sin(a) * r, 0, up, 0, Math.cos(a), Math.sin(a), s); } for (let i = 0; i < n; i++) up > 0 ? g.tri(c, f + i + 1, f + i) : g.tri(c, f + i, f + i + 1); } }, 1, 1, 1, o.pitch || 0, o.roll || 0); }
/** Chopped scallion / coriander / chilli scattered on a disc. h(x,z) gives the surface height. */
export function sprinkle(g, n, r, h, cols, o = {}) { const R = rnd(o.seed || 5); for (let i = 0; i < n; i++) { const a = R(0, TAU), q = Math.sqrt(R()) * r, x = (o.x || 0) + Math.cos(a) * q, z = (o.z || 0) + Math.sin(a) * q, s = cols[i % cols.length], y = typeof h === 'function' ? h(x, z) : h, k = o.size || 0.0045; g.at(x, y + k * 0.4, z, R(0, TAU), () => g.cyl(0, 0, 0, k, k, k * 0.9, 6, s), 1, 1, 1, R(-0.5, 0.5), R(-0.5, 0.5)); } }

// ---- steam, smoke, sparks and flames: one instanced draw for the city ---------------------------------------------------------------------------
export const PUFF = { steam: 0, smoke: 1, spark: 2, flame: 3 };
export function createSteam(ctx, max = 420) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const A = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4), B = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); A.setUsage(THREE.DynamicDrawUsage); B.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aA', A); g.setAttribute('aB', B); g.instanceCount = 0;
  const uWind = { value: new THREE.Vector2() }, m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uTime: U.uTime, uNight: U.uNight, uWind }, fog: false,
    vertexShader: `attribute vec4 aA,aB; uniform float uTime,uNight; uniform vec2 uWind; varying vec2 vQ; varying vec4 vC; varying float vK,vS;
      float h(float n){ return fract(sin(n*91.7)*4375.85); }
      void main(){ float kind=floor(aB.x), str=fract(aB.x)*1.02, sd=aB.y, H=aB.z, R=aB.w; float sp=kind<.5?.34:kind<1.5?.2:kind<2.5?.75:1.9; float T=uTime*sp*(.8+.4*h(sd))+h(sd+3.)*7., t=fract(T), id=floor(T)+sd*13.; vec3 p=aA.xyz; float a=h(id)*6.283, q=sqrt(h(id+1.7));
        p.xz+=vec2(cos(a),sin(a))*q*R; float e=pow(t,kind<2.5?.8:1.); p.y+=e*H*(.7+.6*h(id+5.)); vec2 w=uWind*e*H*.5; p.xz+=w+vec2(sin(t*5.+a),cos(t*4.+a*2.))*.05*e*H*(kind<1.5?1.:.6);
        float s; vec3 c; float al; vec3 warm=vec3(1.,.74,.48);
        if(kind<.5){ s=mix(.35,1.5,t)*aA.w; al=smoothstep(0.,.14,t)*pow(1.-t,1.35)*.5; c=mix(vec3(1.05,1.06,1.08),vec3(.95,.82,.68),uNight*.9); }
        else if(kind<1.5){ s=mix(.5,2.6,t)*aA.w; al=smoothstep(0.,.1,t)*pow(1.-t,1.2)*.42; c=mix(vec3(.62,.63,.66),warm*.62,uNight*.9); }
        else if(kind<2.5){ s=.012*aA.w*(1.4-t); al=0.; c=vec3(3.4,1.25,.25)*step(.35,h(id+9.))*(1.-t)*(.6+.6*uNight); }
        else { s=aA.w*(1.-.65*t); al=0.; c=mix(vec3(.55,.75,1.5),vec3(2.2,.75,.12),smoothstep(.0,.45,t))*(1.-t)*.55; }
        vS=h(id+2.)*6.283; vK=kind; vC=vec4(c*str,al*str); vQ=position.xy; vec4 mv=viewMatrix*vec4(p,1.); mv.xyz+=normalize(-mv.xyz)*.12; vec2 o=position.xy*s; if(kind>2.5) o.y*=1.9; mv.xy+=o; float nr=smoothstep(.25,.9,-mv.z); vC*=nr*smoothstep(95.,60.,-mv.z); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `varying vec2 vQ; varying vec4 vC; varying float vK,vS; uniform float uTime;
      float h2(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
      void main(){ float d=length(vQ); if(d>1.) discard; if(vK>1.5){ float a=vK<2.5?exp(-d*d*5.):pow(1.-d,1.4); gl_FragColor=vec4(vC.rgb*a,0.); return; }
        float c=cos(vS),s=sin(vS); vec2 q=mat2(c,-s,s,c)*vQ; float n=n2(q*1.7+vS)*.6+n2(q*3.9-vS+uTime*.08)*.4; float a=smoothstep(1.,.1,d)*smoothstep(.02,.95,n)*vC.a*1.7; gl_FragColor=vec4(vC.rgb*a*(vK<.5?.62:1.),vK<.5?a*.3:a); }` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 6; mesh.name = 'food-steam'; mesh.visible = false; ctx.scene.add(mesh); const list = new Set();
  const api = {
    mesh, uWind, dirty: true,
    /** {x,y,z, kind:'steam'|'smoke'|'spark'|'flame', n, h, r, size, k:0..1}. Change k and call touch(). */
    add(e) { e.kindId = PUFF[e.kind || 'steam']; e.k ??= 1; list.add(e); api.dirty = true; return e; }, remove(e) { if (list.delete(e)) api.dirty = true; }, touch() { api.dirty = true; },
    update() {
      const w = ctx.seasons?.wind; uWind.value.set(0.12 + (w?.x || 0) * (w?.strength || 0) * 1.6, 0.05 + (w?.z || 0) * (w?.strength || 0) * 1.6); if (!api.dirty) return; api.dirty = false; let n = 0, sd = 1; const low = ctx.quality?.name === 'low' ? 0.5 : 1;
      for (const e of list) { sd += 17; if (e.k <= 0.02) continue; const c = Math.max(1, Math.round((e.n || 6) * low)); for (let i = 0; i < c && n < max; i++, n++) { A.setXYZW(n, e.x, e.y, e.z, e.size || 0.2); B.setXYZW(n, e.kindId + Math.min(0.97, e.k), sd + i, e.h || 0.8, e.r || 0.08); } }
      A.needsUpdate = B.needsUpdate = true; g.instanceCount = n; mesh.visible = n > 0;
    },
  };
  return api;
}
