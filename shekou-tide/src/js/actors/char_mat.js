// One material for every person: skinning from a bone texture, colours from a per-person palette, fabric detail from a small texture array,
// faces and eyes painted analytically in the shader. Standard lighting and fog stay intact so the shared night glow map works.
import * as THREE from 'three';
import { L, NS } from './char_geo.js';
import { NB } from './char_rig.js';
const SZ = 256, NL = 16;
const TAU = Math.PI * 2;

function canvas2d() { if (typeof document === 'undefined') return null; const c = document.createElement('canvas'); c.width = c.height = SZ; return c.getContext('2d', { willReadFrequently: true }); }
/** Pattern masks, drawn white on black with wrap-around copies. All motifs are our own. */
const MASK = {
  [L.floral](g) {                                                                    // big seaside blossoms and paddle leaves for loud shirts
    const wrap = (fn) => { for (const ox of [-SZ, 0, SZ]) for (const oy of [-SZ, 0, SZ]) { g.save(); g.translate(ox, oy); fn(); g.restore(); } };
    const flower = (x, y, r, rot) => wrap(() => { g.translate(x, y); g.rotate(rot); g.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { g.rotate(TAU / 5); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(r * 0.75, -r * 0.35, r * 0.7, -r * 1.05, 0, -r * 0.92); g.bezierCurveTo(-r * 0.7, -r * 1.05, -r * 0.75, -r * 0.35, 0, 0); g.fill(); } g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, r * 0.17, 0, TAU); g.fill(); g.strokeStyle = '#000'; g.lineWidth = r * 0.05; for (let i = 0; i < 5; i++) { g.rotate(TAU / 5); g.beginPath(); g.moveTo(0, -r * 0.2); g.lineTo(0, -r * 0.62); g.stroke(); } });
    const leaf = (x, y, l, rot) => wrap(() => { g.translate(x, y); g.rotate(rot); g.fillStyle = '#8c8c8c'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.32, -l * 0.5, 0, -l); g.quadraticCurveTo(-l * 0.32, -l * 0.5, 0, 0); g.fill(); g.strokeStyle = '#000'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -l * 0.9); g.stroke(); });
    for (const [x, y, l, r] of [[60, 70, 74, 0.6], [60, 70, 70, 2.4], [190, 60, 70, -0.8], [190, 170, 78, 3.6], [70, 200, 66, 4.6], [130, 130, 64, 1.5], [225, 120, 60, 0.3], [20, 140, 60, 5.6]]) leaf(x, y, l, r);
    for (const [x, y, r, a] of [[62, 66, 46, 0.2], [186, 58, 36, 1.1], [190, 178, 48, 0.7], [72, 196, 38, 1.6], [128, 126, 24, 0]]) flower(x, y, r, a);
  },
  [L.stripe](g) { g.fillStyle = '#fff'; for (let i = 0; i < 8; i++) g.fillRect(0, i * 32, SZ, 13); },
  [L.check](g) { g.fillStyle = '#fff8'; for (let i = 0; i < 4; i++) { g.fillRect(i * 64, 0, 26, SZ); g.fillRect(0, i * 64, SZ, 26); } g.fillStyle = '#fff5'; for (let i = 0; i < 4; i++) { g.fillRect(i * 64 + 40, 0, 4, SZ); g.fillRect(0, i * 64 + 40, SZ, 4); } },
  [L.dots](g) { g.fillStyle = '#fff'; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { g.beginPath(); g.arc((i + (j % 2) / 2 + 0.25) * SZ / 6, (j + 0.5) * SZ / 6, 9, 0, TAU); g.fill(); } },
  [L.wave](g) {                                                                      // rising tide: three wave lines across the garment (spans once in v, twice in u)
    for (const [y, h, a] of [[92, 26, 1], [130, 12, 0.85], [152, 6, 0.7]]) { g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); for (let x = 0; x <= SZ; x += 2) g.lineTo(x, y + Math.sin(x / SZ * TAU * 3) * 9 + Math.sin(x / SZ * TAU * 6 + 1) * 3); for (let x = SZ; x >= 0; x -= 2) g.lineTo(x, y + h + Math.sin(x / SZ * TAU * 3) * 9 + Math.sin(x / SZ * TAU * 6 + 1) * 3); g.fill(); }
  },
};
const LATTICE = new Map();                                                            // the random grid behind each noise is drawn once, not once per texel
const lattice = (f, s) => { const k = f * 1024 + s; let L = LATTICE.get(k); if (!L) { L = new Float64Array(f * f); for (let j = 0; j < f; j++) for (let i = 0; i < f; i++) { const v = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; L[j * f + i] = v - Math.floor(v); } LATTICE.set(k, L); } return L; };
function n1(x, y, f, s) { const L = lattice(f, s), X = x * f, Y = y * f, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), i0 = ((i % f) + f) % f, i1 = (i0 + 1) % f, j0 = (((j % f) + f) % f) * f, j1 = ((((j + 1) % f) + f) % f) * f; return (L[j0 + i0] * (1 - a) + L[j0 + i1] * a) * (1 - b) + (L[j1 + i0] * (1 - a) + L[j1 + i1] * a) * b; }
const sn = Math.sin, T = TAU;
/** Tileable height fields per fabric (0..1-ish). */
const HEIGHT = {
  [L.plain]: () => 0, [L.skin]: (x, y) => 0.03 * n1(x, y, 64, 1), 
  [L.cotton]: (x, y) => folds(x, y, 1), [L.denim]: (x, y) => folds(x, y, 0.8), [L.knit]: (x, y) => 0.5 * folds(x, y, 0.8) + 0.05 * Math.abs(sn(x * T * 32)),
  [L.nylon]: (x, y) => 1.3 * folds(x, y, 1) + 0.25 * n1(x, y, 9, 5), [L.leather]: (x, y) => 0.2 * n1(x, y, 40, 3) + 0.3 * n1(x, y, 6, 2), [L.hair]: (x, y) => 0.55 * n1(x, 0.3, 48, 2) + 0.45 * n1(x + 0.02 * sn(y * T * 2), y * 0.12, 24, 3), [L.mesh]: (x, y) => 0.05 * sn(x * T * 48) * sn(y * T * 48), [L.straw]: (x, y) => 0.4 * Math.abs(sn(y * T * 14)) + 0.15 * sn(x * T * 40 + (sn(y * T * 14) > 0 ? 1.57 : 0)), [L.reflect]: (x, y) => 0.12 * sn(x * T * 30) * sn(y * T * 30),
};
/** Soft diagonal drapes: ridged noise stretched along the fall of the cloth. */
function folds(x, y, k) { const w = n1(x, y, 3, 9), z = n1(x, y, 4, 4), r = (a, b, c) => { const v = 0.5 + 0.5 * sn(T * (a * x + b * y + c * w)); return v * v * v; }; return k * (0.16 * r(3, 2, 0.9) * z + 0.13 * r(-2, 3, 1.1) * (1 - z) + 0.03 * r(5, -4, 0.7) * z + 0.07 * w); }

export function buildFabric(small = false) {
  const N = small ? 128 : SZ, data = new Uint8Array(N * N * 4 * NL), g = canvas2d(), h = new Float32Array(N * N);
  for (let l = 0; l < NL; l++) {
    const like = HEIGHT[l] ? l : L.cotton, f = HEIGHT[like]; let mask = null; if (MASK[l] && g) { g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, SZ, SZ); MASK[l](g); mask = g.getImageData(0, 0, SZ, SZ).data; }
    if (l === L.plain) h.fill(0); else if (like !== l && l > L.cotton) { /* patterned cottons reuse the cotton relief computed below */ for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k++) h[k] = COT[k]; } else for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k++) h[k] = f(i / N, j / N);
    if (l === L.cotton) COT = h.slice(); const o = l * N * N * 4, sc = N * 0.042, r = SZ / N;
    for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k++) { const dx = (h[j * N + (i + 1) % N] - h[j * N + (i + N - 1) % N]) * sc, dy = (h[((j + 1) % N) * N + i] - h[((j + N - 1) % N) * N + i]) * sc, q = o + k * 4, m = 1 / Math.sqrt(1 + dx * dx + dy * dy); data[q] = 127.5 - dx * m * 127; data[q + 1] = 127.5 - dy * m * 127; data[q + 2] = mask ? mask[(j * r * SZ + i * r) * 4] : 0; data[q + 3] = 128 + 90 * (h[k] - 0.5); }
  }
  const t = new THREE.DataArrayTexture(data, N, N, NL); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
let COT = null;

const VP = /* glsl */`
attribute vec4 aSi, aSw, aMat, aFx; uniform highp sampler2D uBones, uInst; varying vec4 vMat, vFx; varying vec2 vCU; varying float vRow; varying vec4 vExtra;
mat4 boneM(int b, int row){ int x=b*3; vec4 a=texelFetch(uBones,ivec2(x,row),0), c=texelFetch(uBones,ivec2(x+1,row),0), d=texelFetch(uBones,ivec2(x+2,row),0); return mat4(a.x,c.x,d.x,0., a.y,c.y,d.y,0., a.z,c.z,d.z,0., a.w,c.w,d.w,1.); }
mat4 skinM(int row){ vec4 w=aSw/max(.001,aSw.x+aSw.y+aSw.z+aSw.w); mat4 m=boneM(int(aSi.x+.5),row)*w.x; if(w.y>0.) m+=boneM(int(aSi.y+.5),row)*w.y; if(w.z>0.) m+=boneM(int(aSi.z+.5),row)*w.z; if(w.w>0.) m+=boneM(int(aSi.w+.5),row)*w.w; return m; }`;
const INST = 'vec4 pInst = texelFetch(uInst, ivec2(int(getIndirectIndex(gl_DrawID)+.5),0), 0); mat4 pSkin = skinM(int(pInst.x+.5));';
const FP = /* glsl */`
uniform highp sampler2D uPal; uniform mediump sampler2DArray uFab; uniform float uNightP, uWetP, uTimeP; varying vec4 vMat, vFx; varying vec2 vCU; varying float vRow; varying vec4 vExtra;
float cRough, cGlow; vec3 cNrm; float cNrmK;
float revstep(float a, float b, float x){ return 1.-smoothstep(a,b,x); }
vec3 facePaint(vec3 skin, vec3 lip, vec2 uv, vec4 ex, out float rough){
  float x = abs((uv.x-.5)*3.6), y = uv.y*24.-12.; rough = .52; vec3 c = skin;                                        // x: longitude, y: centimetres above the head centre
  float mw=.305, k=clamp(x/mw,0.,1.2), my=-5.75+.42*k*k, d=y-my;
  float up=.54*(1.-k*k)+.08*exp(-(x-.07)*(x-.07)*400.), lo=-.80*sqrt(max(0.,1.-k*k*.98)); float m = revstep(up-.10,up+.16,d)*smoothstep(lo-.20,lo+.12,d)*revstep(.86,1.04,k);
  c = mix(c, lip*(d>0.?.86:1.04), m*(.45+.55*ex.x)); rough = mix(rough,.34,m); c *= 1.-.42*revstep(.0,.16,abs(d))*revstep(.8,1.08,k);
  c *= 1.-.55*exp(-((x-.062)*(x-.062)*900.+(y+3.22)*(y+3.22)*9.));
  float stub = ex.y*revstep(-4.6,-2.9,y+x*1.1)*smoothstep(-11.8,-9.6,y)*(1.-m); c = mix(c, c*vec3(.66,.70,.76), stub);                                         // shaved beard
  c = mix(c, c*vec3(.80,.72,.70), ex.z*(revstep(.0,.10,abs(x-.47-(y+3.6)*-.07))*smoothstep(-6.2,-4.6,y)*revstep(-3.6,-2.2,y)*.7 + revstep(.0,.13,abs(fract((y-4.)*.62)-.5))*smoothstep(3.6,4.4,y)*revstep(5.8,6.6,y)*revstep(.3,.62,x)*.5));   // laugh lines, forehead
  return c; }
vec3 eyePaint(vec3 white, vec3 iris, vec2 uv, out float rough){ rough=.08; if(uv.x<-.2) return white*.5; vec2 p=(uv-.5)*2.; float r=length(p); float R=.56; vec3 c=white*(1.-.42*smoothstep(.1,.75,p.y+.12))*mix(vec3(1.),vec3(1.,.90,.87),smoothstep(.5,1.,abs(p.x)));
  float q=r/R; vec3 ir=iris*(.55+1.25*revstep(-.5,.45,p.y/R))*(.86+.14*sin(atan(p.y,p.x)*22.)); ir=mix(ir,iris*.22,smoothstep(.76,1.,q)); ir=mix(vec3(.008),ir,smoothstep(.40,.50,q)); float aa=fwidth(q)+.02; return mix(ir,c,smoothstep(1.-aa,1.+aa,q)); }`;
const FCOL = /* glsl */`
{ int row=int(vRow+.5), la=int(vMat.z+.5); vec4 A=texelFetch(uPal,ivec2(int(vMat.x+.5),row),0), Bc=texelFetch(uPal,ivec2(int(vMat.y+.5),row),0); vec3 col; cGlow=0.; cNrmK=0.; cNrm=vec3(0.,0.,1.); float ao=vFx.x;
  if(la==30){ col=eyePaint(A.rgb,Bc.rgb,vCU,cRough); }
  else if(la==31){ vec4 ex=texelFetch(uPal,ivec2(${NS - 1},row),0); col=facePaint(A.rgb,Bc.rgb,vCU,ex,cRough); }
  else { vec4 t=texture(uFab,vec3(vCU,float(la))); float k=vMat.w>254.5?t.b:vMat.w/250.; k=vMat.w>254.5?k:k; col=mix(A.rgb,Bc.rgb,k); cRough=mix(A.a,Bc.a,k)+(t.a-.5)*.25+(vFx.z-.502)*1.0; cNrm=vec3(t.rg*2.-1.,1.); cNrmK=la==1?.25:1.; if(la==15) cGlow=1.; col*=mix(1.,.86+.28*t.a,cNrmK); }
  col=mix(col, col*vec3(1.16,.70,.64), vFx.y*.75);                                                                      // blood under the skin: cheeks, nose, knuckles
  float w=uWetP*vExtra.x; col*=1.-.28*w*step(.45,cRough); cRough=mix(cRough,cRough*.55,w);
  diffuseColor.rgb=col*mix(vec3(ao*ao),vec3(1.),.35+.65*ao); if(vExtra.y>.001) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),vExtra.y); }`;

/** Build {material, depth, uniforms}. ctx.sky uniforms are linked when present. */
export function buildMaterial(ctx, bones, inst, palette) {
  const sky = ctx.sky?.uniforms, u = { uBones: { value: bones }, uInst: { value: inst }, uPal: { value: palette }, uFab: { value: buildFabric(ctx.quality?.name === 'low') }, uNightP: sky?.uNight || { value: 0 }, uWetP: sky?.uWet || { value: 0 }, uTimeP: sky?.uTime || { value: 0 } };
  const vert = (s) => s.replace('#include <common>', '#include <common>\n' + VP).replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifndef PEOPLE_N\n' + INST + '\n#endif\ntransformed = (pSkin*vec4(transformed,1.)).xyz;');
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75, metalness: 0, envMapIntensity: 0.9 });
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u); s.vertexShader = '#define PEOPLE_N\n' + vert(s.vertexShader).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + INST + '\nobjectNormal = mat3(pSkin)*objectNormal; vMat=aMat; vFx=aFx; vCU=uv; vRow=pInst.y; vExtra=vec4(pInst.z,pInst.w,0.,0.);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FP).replace('#include <color_fragment>', '#include <color_fragment>\n' + FCOL).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(cRough,.06,1.);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(cNrmK>0.){ vec3 q0=dFdx(-vViewPosition), q1=dFdy(-vViewPosition); vec2 d0=dFdx(vCU), d1=dFdy(vCU); vec3 q1p=cross(q1,normal), q0p=cross(normal,q0); vec3 tg=q1p*d0.x+q0p*d1.x, bt=q1p*d0.y+q0p*d1.y; float dt=max(dot(tg,tg),dot(bt,bt)); float sc=dt==0.?0.:inversesqrt(dt); normal=normalize(tg*(cNrm.x*sc*cNrmK)+bt*(cNrm.y*sc*cNrmK)+normal); }')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ int sl=int(vMat.x+.5); if(sl==19) totalEmissiveRadiance+=vec3(.62,.80,1.)*(.5+1.1*uNightP); else if(cGlow>0.) totalEmissiveRadiance+=diffuseColor.rgb*.55*uNightP; if(sl==0){ float rim=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.); totalEmissiveRadiance+=diffuseColor.rgb*vec3(.30,.10,.06)*rim*(1.-.8*uNightP); } }');
  };
  material.customProgramCacheKey = () => 'people-v1';
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); depth.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = vert(s.vertexShader); }; depth.customProgramCacheKey = () => 'people-depth-v1';
  return { material, depth, uniforms: u };
}
export { NB, NL };
