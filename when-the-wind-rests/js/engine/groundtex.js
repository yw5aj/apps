// 程序化地面材质库：在 GPU 上把每种材质画进贴图数组（一次性，几十毫秒）。
// A 数组 = 反照率(开方编码) + 高度；B 数组 = 法线xz + 粗糙度 + 石块编号
import * as THREE from 'three'
import { isPhone } from './pace.js'

// name: [层号, 一张贴图覆盖几米, 是否有机(可旋转叠采样去重复), 法线强度]
export const LAYERS = {
  grass: [0, 4.5, 1, 0.45], dirt: [1, 4.5, 1, 0.9], sand: [2, 5, 1, 0.6], slab: [3, 3.9, 0, 1.0], cobble: [4, 3.2, 0, 1.0], bluestone: [5, 5.4, 0, 0.8],
  snow: [6, 6, 1, 0.55], paddy: [7, 3.6, 0, 1.0], planks: [8, 3, 0, 0.9], concrete: [9, 5, 1, 0.4], carpet: [10, 4, 0, 0.35], forest: [11, 4.5, 1, 1.0], paper: [12, 5, 1, 0.25], gravel: [13, 3.4, 0, 1.0],
}
const N = 14

const FRAG = /* glsl */`
precision highp float; varying vec2 vUv; uniform float layer; uniform int mode;
float h1(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
vec2 h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
float vn(vec2 p,vec2 per){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
  float a=h1(mod(i,per)),b=h1(mod(i+vec2(1,0),per)),c=h1(mod(i+vec2(0,1),per)),d=h1(mod(i+vec2(1,1),per)); return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
float fb(vec2 u,float p,int o){ float s=0.,a=.5,n=0.; for(int i=0;i<o;i++){ s+=a*vn(u*p+float(i)*7.,vec2(p)); n+=a; a*=.5; p*=2.; } return s/n; }
float fb2(vec2 u,vec2 p,int o){ float s=0.,a=.5,n=0.; for(int i=0;i<o;i++){ s+=a*vn(u*p,p); n+=a; a*=.5; p*=2.; } return s/n; }
// 平铺 voronoi：x=到最近点, y=到边, z=编号
vec3 vor(vec2 u,float p,float jit){ vec2 q=u*p,i=floor(q),f=fract(q); float d=9.; vec2 mr,mg; 
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),o=mix(vec2(.5),h2(mod(i+g,p)),jit),r=g+o-f; float e=dot(r,r); if(e<d){d=e;mr=r;mg=g;} }
  float ed=9.; for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){ vec2 g=mg+vec2(x,y),o=mix(vec2(.5),h2(mod(i+g,p)),jit),r=g+o-f; if(dot(mr-r,mr-r)>1e-5) ed=min(ed,dot(.5*(mr+r),normalize(r-mr))); }
  return vec3(sqrt(d),ed,h1(mod(i+mg,p)+3.7)); }
// 错缝石板：rows 行，每行约 cols 块，宽度不等。返回 (到边距离 米/格, 编号, 块内u, 块内v)
vec4 slabs(vec2 u,float rows,float cols,float vary,float ratio){ float q=u.y*rows, r=floor(q); // 行高也不等
  float r0=r+(h1(vec2(mod(r,rows),71.))-.5)*vary*.7, r1=r+1.+(h1(vec2(mod(r+1.,rows),71.))-.5)*vary*.7; if(q<r0){ r-=1.; r1=r0; r0=r+(h1(vec2(mod(r,rows),71.))-.5)*vary*.7; } else if(q>r1){ r+=1.; r0=r1; r1=r+1.+(h1(vec2(mod(r+1.,rows),71.))-.5)*vary*.7; }
  float rm=mod(r,rows), fy=(q-r0)/(r1-r0), ey=min(q-r0,r1-q); cols+=floor(h1(vec2(rm,55.))*3.)-1.; float off=h1(vec2(rm,17.)); float x=fract(u.x+off)*cols; float i=floor(x),f=fract(x);
  float a=(h1(vec2(i,rm+40.))-.5)*vary*(i<.5?0.:1.), b=(h1(vec2(i+1.,rm+40.))-.5)*vary*(i>cols-1.5?0.:1.);
  if(f<a){ i-=1.; b=a; a=(h1(vec2(i,rm+40.))-.5)*vary*(i<.5?0.:1.); f+=1.; b+=1.; } else if(f>1.+b){ i+=1.; f-=1.; a=b; b=(h1(vec2(i+1.,rm+40.))-.5)*vary*(i>cols-1.5?0.:1.); b+=1.; } else b+=1.;
  float ex=min(f-a,b-f)*ratio; return vec4(min(ex,ey),h1(vec2(i,rm)+9.1),(f-a)/(b-a),fy); }
struct M{ vec3 c; float h,r,id; };
vec3 hx(float r,float g,float b){ return pow(vec3(r,g,b)/255.,vec3(2.2)); }
M mk(vec2 u){ M m; m.id=.5; m.r=.9; float n=fb(u,5.,5), n2=fb(u+.31,18.,4), n3=fb(u+.7,60.,3);
  if(layer<.5){ // 草皮
    float bl=0.; for(int k=0;k<3;k++){ float fk=float(k); vec2 q=u+vec2(fk*.37,fk*.19); q.x+=.012*sin(q.y*6.2832*(3.+fk)); bl=max(bl,fb2(q,vec2(70.+fk*20.,18.+fk*6.),2)*(.8+.2*fk)); }
    m.h=clamp(bl*.75+n2*.35-.08,0.,1.); m.c=mix(hx(66.,92.,36.),hx(140.,164.,74.),smoothstep(.25,.8,m.h)); m.c=mix(m.c,hx(170.,168.,88.),smoothstep(.55,.85,n)*.35); m.c*=.86+.28*n3; }
  else if(layer<1.5){ // 土路
    vec3 v=vor(u,22.,1.); float peb=smoothstep(.42,.1,v.x)*step(.72,v.z); m.h=n*.45+n2*.3+peb*.35; m.c=mix(hx(128.,98.,68.),hx(186.,154.,112.),n*.5+n2*.5); m.c=mix(m.c,hx(176.,166.,150.)*(.7+.5*v.z),peb*.8); m.c*=.85+.3*n3; }
  else if(layer<2.5){ float rp=sin((u.y*14.+fb(u,4.,3)*2.2)*6.2832)*.5+.5; m.h=rp*.35+n2*.3+n*.3; m.c=mix(hx(205.,182.,140.),hx(236.,220.,184.),m.h)*(.92+.16*n3); }
  else if(layer<3.5){ // 青石板：错缝不等宽，边角磨圆，缝里有苔
    vec2 w=u+(vec2(fb(u,9.,3),fb(u+.5,9.,3))-.5)*.006; vec4 s=slabs(w,7.,4.,.6,1.75); float e=s.x+(n2-.5)*.05; float st=smoothstep(.025,.075,e); m.id=s.y;
    float chip=smoothstep(.66,.78,fb(u+s.y,26.,3)); float face=.72+.16*(s.y-.5)+.1*n2-.09*chip+.05*(s.z-.5)*(h1(vec2(s.y,2.))-.5)*4.; m.h=st*face*smoothstep(-.02,.16,e+.05);
    vec3 a=mix(hx(138.,146.,148.),hx(180.,182.,174.),s.y); a=mix(a,hx(172.,160.,142.),step(.75,h1(vec2(s.y,5.)))*.5); a*=.82+.36*n2; a*=1.-.22*chip; 
    m.c=mix(mix(hx(96.,88.,70.),hx(96.,112.,60.),smoothstep(.4,.62,n)),a,st); m.r=mix(.95,.5+.2*n2,st); }
  else if(layer<4.5){ vec3 v=vor(u,15.,.8); float st=smoothstep(.03,.12,v.y); float dome=sqrt(clamp(1.-pow(v.x*1.35,2.),0.,1.)); m.id=v.z; m.h=st*(.35+.6*dome); vec3 a=mix(hx(112.,110.,106.),hx(182.,172.,156.),v.z); a=mix(a,hx(140.,116.,98.),step(.82,h1(vec2(v.z,1.)))); m.c=mix(hx(84.,76.,60.),a*(.84+.3*n3),st); m.r=mix(.95,.55,st); }
  else if(layer<5.5){ // 青石条（古城主街）
    vec4 s=slabs(u,12.,4.,.35,3.); float e=s.x+(n3-.5)*.02; float st=smoothstep(.02,.06,e); m.id=s.y; float wear=fb2(u,vec2(6.,40.),3); m.h=st*(.75+.12*(s.y-.5)+.1*wear); vec3 a=mix(hx(108.,120.,130.),hx(150.,158.,162.),s.y)*(.84+.32*wear); m.c=mix(hx(62.,62.,58.),a,st); m.r=mix(.95,.38+.2*wear,st); }
  else if(layer<6.5){ m.h=n*.7+n2*.2+n3*.1; m.c=mix(hx(206.,220.,238.),hx(250.,251.,253.),smoothstep(.2,.7,m.h)); m.r=.75; }
  else if(layer<7.5){ // 稻田：一行行秧苗
    float rw=abs(fract(u.y*12.)-.5)*2.; float cl=vn(vec2(u.x*36.,floor(u.y*12.)),vec2(36.,12.)); float pl=smoothstep(.75,.15,rw+(1.-cl)*.35); m.h=pl*(.5+.5*n3); m.c=mix(hx(104.,112.,62.),mix(hx(122.,162.,58.),hx(190.,206.,92.),n3),pl); m.r=mix(.45,.9,pl); }
  else if(layer<8.5){ // 旧木板（沿 X 铺，一格 12 块）
    float r=floor(u.y*12.),f=fract(u.y*12.); float id=h1(vec2(r,3.)); float ox=fract(u.x+id); float je=min(ox,1.-ox)*12.; float e=min(min(f,1.-f),je*1.5); float st=smoothstep(.02,.09,e); float g=fb2(u+vec2(id,0.),vec2(5.,150.),3), g2=fb2(u+vec2(id*3.,0.),vec2(12.,60.),3); m.id=id; m.h=st*(.7+.15*(id-.5)+.22*(g-.5));
    vec3 a=mix(hx(128.,104.,80.),hx(178.,156.,126.),id*.6+g2*.4); a=mix(a,hx(150.,148.,142.),.35); a*=.72+.5*g; float nail=smoothstep(.012,.006,length(vec2((abs(ox-.5)-.47)*.35,(f-.5)/12.)-vec2(0.,(f>.5?1.:-1.)*.02))); m.c=mix(hx(38.,32.,28.),a,st)*(1.-.6*nail); m.r=.8; }
  else if(layer<9.5){ float ck=vor(u+(n2-.5)*.03,4.,1.).y; float cr=smoothstep(.012,.003,ck)*smoothstep(.45,.6,n); m.h=.6+.2*n3-.4*cr; m.c=mix(hx(118.,120.,122.),hx(152.,152.,148.),n)*(.88+.24*n3)*(1.-.5*cr); m.r=.88; }
  else if(layer<10.5){ vec2 q=u*8.; vec2 g=floor(q),f=fract(q); float o=mod(g.x+g.y,2.); float ln=o<.5?f.x:f.y; float st=smoothstep(.0,.03,min(min(f.x,1.-f.x),min(f.y,1.-f.y))); m.h=.4+.3*n3+.12*sin(ln*180.)*.5; m.c=mix(hx(92.,104.,120.),hx(99.,111.,127.),o)*(.8+.4*n3)*(.86+.14*st)*(.96+.08*h1(g)); m.r=.97; m.id=h1(g); }
  else if(layer<11.5){ vec3 v=vor(u+(n2-.5)*.04,30.,1.); float lf=smoothstep(.55,.2,v.x)*step(.45,v.z); m.h=n2*.4+lf*.5; vec3 a=mix(hx(82.,74.,48.),hx(104.,108.,58.),n); a=mix(a,mix(hx(150.,104.,58.),hx(186.,146.,84.),h1(vec2(v.z,3.))),lf*.8); m.c=a*(.8+.36*n3); }
  else if(layer<12.5){ float fi=fb2(u,vec2(14.,90.),3)*.5+fb2(u.yx,vec2(18.,70.),3)*.5; m.h=.5+.3*(fi-.5); m.c=hx(243.,236.,220.)*(.93+.12*fi)*(.97+.05*n); m.c=mix(m.c,hx(196.,176.,140.),smoothstep(.83,.9,n2)*.25); m.r=1.; }
  else { vec3 v=vor(u,34.,1.); float st=smoothstep(.02,.12,v.y); m.id=v.z; m.h=st*(.4+.5*v.z); m.c=mix(hx(96.,88.,76.),mix(hx(134.,130.,122.),hx(196.,188.,172.),v.z)*(.85+.3*n3),st); m.r=.8; }
  return m; }
void main(){ M m=mk(vUv); if(mode==0){ gl_FragColor=vec4(sqrt(clamp(m.c,0.,1.)),m.h); return; }
  float e=1./512.; float a=mk(vUv+vec2(e,0.)).h-mk(vUv-vec2(e,0.)).h, b=mk(vUv+vec2(0.,e)).h-mk(vUv-vec2(0.,e)).h; vec2 g=-vec2(a,b)*2.6; g/=sqrt(1.+dot(g,g));
  gl_FragColor=vec4(g*.5+.5,m.r,m.id); }`

let cache = null, bake = null
/** 显卡上下文恢复后重新画一遍（贴图对象不变） */
export const rebakeGround = r => { if (cache) bake(r) }
/** 返回 {alb, nrm}（sampler2DArray），全局只生成一次 */
export function groundArrays(renderer, size = isPhone ? 384 : 512) {
  if (cache) return cache
  const mk = () => { const t = new THREE.WebGLArrayRenderTarget(size, size, N, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: Math.min(8, renderer.capabilities.getMaxAnisotropy()) }); t.texture.name = 'groundArray'; t.texture.userData = { shared: true }; return t }
  const A = mk(), B = mk()
  bake = renderer => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3))
    const m = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: FRAG, uniforms: { layer: { value: 0 }, mode: { value: 0 } }, depthTest: false, depthWrite: false, blending: THREE.NoBlending })
    const s = new THREE.Scene(), q = new THREE.Mesh(g, m); q.frustumCulled = false; s.add(q); const cam = new THREE.Camera(), old = renderer.getRenderTarget()
    for (const [t, mode] of [[A, 0], [B, 1]]) for (let i = 0; i < N; i++) { t.texture.generateMipmaps = i === N - 1; m.uniforms.layer.value = i; m.uniforms.mode.value = mode; renderer.setRenderTarget(t, i); renderer.render(s, cam) }
    renderer.setRenderTarget(old); g.dispose(); m.dispose()
  }
  bake(renderer)
  return cache = { alb: A.texture, nrm: B.texture }
}
