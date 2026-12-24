// 角色材质：toon-PBR 混合。一套 shader + 每角色一张小材质表（花纹在 shader 里程序生成，近看也清楚）
import * as THREE from 'three';

const MAXM = 24;
export const shared = { uTime: { value: 0 }, uFill: { value: .12 } }; // uFill：角色额外补光（夜里脸不死黑），引擎可调

const PATTERNS = /* glsl */`
float ch21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float cn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ch21(i),ch21(i+vec2(1,0)),f.x),mix(ch21(i+vec2(0,1)),ch21(i+vec2(1,1)),f.x),f.y);}
float cfbm(vec2 p){return cn2(p)*.55+cn2(p*2.1+3.7)*.3+cn2(p*4.3+9.1)*.15;}
float cline(float x,float w){float a=fwidth(x)+1e-5;return 1.-smoothstep(w-a,w+a,abs(fract(x-.5)-.5));}
// p:绑定姿势坐标 n:法线  返回颜色
vec3 charPattern(int id,vec3 base,vec3 B,vec3 C,vec3 p,vec3 n,float sc){
  vec3 q=p*sc; float ang=atan(p.x,p.z+.0001);
  vec2 uv=vec2(ang*.115*sc,q.y); // 绕身体展开
  if(id==1){ // 扎染：靛蓝底，白色晕染花朵 + 细裂纹
    vec2 g=uv*9.; vec2 c=floor(g); vec3 col=base*(.78+.42*cfbm(uv*16.)); float m=0.;
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){ vec2 k=c+vec2(i,j); float h=ch21(k); vec2 o=k+.5+.32*(vec2(h,fract(h*17.3))-.5); vec2 d=g-o; float r=length(d),a=atan(d.y,d.x)+h*6.28;
      float pet=.27+.075*cos(a*floor(5.+h*3.99)); float w=.05+.03*cfbm(g*2.5); m=max(m,smoothstep(w,0.,abs(r-pet))); m=max(m,smoothstep(.10,.05,r)); m=max(m,smoothstep(w*.6,0.,abs(r-pet*1.45))*.45*step(.0,cos(a*22.)));}
    return mix(col,B,m*.93); }
  if(id==2){ float a=cline(ang*18.*sc,.18); return base*(1.-.16*a); }
  if(id==3){ float t=sin((q.x+q.y+q.z)*700.); float f=1.-smoothstep(.0,.004,fwidth(q.y)); return mix(base,B,.16+.10*cfbm(uv*30.)+.12*t*f); }
  if(id==4){ float a=cline(uv.x*11.,.22),b=cline(uv.y*11.,.22),c2=cline(uv.x*11.+.35,.04)+cline(uv.y*11.+.35,.04); vec3 col=mix(base,B,(a+b)*.42); return mix(col,C,min(c2,1.)*.55); }
  if(id==5){ // 刺绣：一排小花 + 边线
    vec2 g=vec2(uv.x*17.,uv.y*17.); vec2 c=floor(g); float h=ch21(c); vec2 d=fract(g)-.5; float r=length(d),a=atan(d.y,d.x); vec3 col=base;
    float pet=.24+.10*cos(a*5.); col=mix(col,h>.5?B:C,smoothstep(.05,.0,r-pet)); col=mix(col,vec3(.98,.86,.35),smoothstep(.12,.07,r)); vec2 e=abs(fract(g+.5)-.5); col=mix(col,vec3(.30,.55,.36),smoothstep(.10,.05,length(e))); return col; }
  if(id==6){ vec2 g=uv*13.; vec2 c=floor(g); float h=ch21(c); vec2 d=fract(g)-.5-.35*(vec2(h,fract(h*31.))-.5); float r=length(d),a=atan(d.y,d.x)+h*6.; vec3 col=base; float s=step(.25,h);
    col=mix(col,h>.6?B:C,s*smoothstep(.04,0.,r-(.2+.07*cos(a*5.)))); col=mix(col,vec3(1.,.9,.55),s*smoothstep(.09,.05,r)); return col; }
  if(id==7){ // 石头 + 水草苔
    float a=cfbm(p.xy*14.+p.z*9.),b=cfbm(p.zy*7.+p.x*11.); vec3 col=base*(.72+.5*a); col=mix(col,B,smoothstep(.52,.72,b+.22*n.y)); col=mix(col,C,smoothstep(.74,.80,cfbm(p.xz*40.+p.y*31.))*.6); return col; }
  if(id==9){ float a=sin(length(p.xz)*420.*sc)*.5+.5,b=sin(ang*70.)*.5+.5; float f=1.-smoothstep(.002,.006,fwidth(p.y)+fwidth(p.x)); return base*(.86+.20*mix(.5,abs(a-b),f)); }
  if(id==10){ // 油纸伞：稀疏的手绘花枝，伞面微透光
    vec2 g=p.xz*7.5+3.; vec2 c=floor(g); float h=ch21(c+2.); vec2 d=fract(g)-.5-.3*(vec2(h,fract(h*31.))-.5); float r=length(d),a=atan(d.y,d.x)+h*6.; vec3 col=base*(.95+.10*cfbm(p.xz*30.)); float s=step(.52,h);
    col=mix(col,h>.78?C:B,s*smoothstep(.05,0.,r-(.20+.06*cos(a*5.)))); col=mix(col,vec3(1.,.88,.5),s*smoothstep(.08,.04,r)); return col; }
  if(id==11){ float a=smoothstep(-.1,.1,sin(uv.y*sc*190.)); return mix(base,B,a); }
  if(id==12){ float a=cfbm(vec2(p.x*60.,p.y*8.)+p.z*20.); return base*(.78+.4*a); }
  if(id==13){ float a=cfbm(vec2(uv.x*160.,uv.y*18.))*.5+cfbm(vec2(uv.x*18.,uv.y*160.))*.5; return mix(base,B,smoothstep(.35,.75,a)*.38); }
  if(id==14){ vec2 g=uv*16.; g.x+=.5*mod(floor(g.y),2.); float r=length(fract(g)-.5); return mix(base,B,1.-smoothstep(.2,.2+fwidth(g.y)*1.2,r)); }
  if(id==15){ float a=cn2(vec2(ang*26.+cn2(q.xy*9.)*2.,q.y*5.)); return base*(.90+.22*a); }
  return base;
}
// 猫毛：mask.r=白腹白手套 g=重点色区 b=头；mode 0纯色 1虎斑 2三花/玳瑁 3奶牛
vec3 catCoat(vec3 m,vec3 A,vec3 B,vec3 C,float mode,float white,float pts,vec3 p){
  vec3 col=A; float n=cfbm(p.zy*22.+p.x*17.);
  if(mode>.5&&mode<1.5){ float bodyS=sin((p.z+abs(p.x)*.35)*118.+n*3.2),legS=sin(p.y*230.+n*2.),headS=sin(abs(p.x)*210.+(p.z-.12)*40.)*step(.238,p.y),tailS=sin((p.y-p.z)*105.);
    float s=mix(bodyS,legS,smoothstep(.10,.075,p.y)); s=mix(s,tailS,smoothstep(-.145,-.165,p.z)); s=mix(s,headS,smoothstep(.10,.13,p.z)*smoothstep(.19,.21,p.y)); col=mix(A,B,smoothstep(.25,.62,s)*.85); col=mix(col,A*1.12,smoothstep(.0,.8,-s)*.4); }
  else if(mode>1.5&&mode<2.5){ float a=cn2(p.zx*15.+vec2(p.y*9.,3.)),b=cn2(p.zx*17.+vec2(7.,p.y*11.)); col=mix(col,B,smoothstep(.50,.56,a)); col=mix(col,C,smoothstep(.56,.62,b)); }
  else if(mode>2.5){ float a=cn2(p.zx*vec2(13.,19.)+vec2(p.y*8.+1.7,.4)); col=mix(col,B,smoothstep(.50,.55,a)); }
  col=mix(col,C,m.g*pts); col=mix(col,vec3(.93,.90,.85),smoothstep(.45,.62,m.r)*white); return col*(.94+.12*n);
}`;

/** 给任意 MeshStandardMaterial 注入角色光照（wrap + 暖色明暗交界 + rim）。face=true 时读脸贴图 */
const SRC = {};   // 拼好的着色器源码：几十个小人共用同一份字串，不再一人一份（省几兆内存，进图也快一点）
function inject(mat, U, face) {
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, shared);
    const vi = sh.vertexShader, fi = sh.fragmentShader, C = SRC[face ? 'f' : 'b']; if (C && C.vi === vi && C.fi === fi) { sh.vertexShader = C.v; sh.fragmentShader = C.f; mat.userData.shader = sh; return; }
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aCol; ${face ? '' : 'attribute float aMat; flat varying int vMat;'} varying vec4 vCol; varying vec3 vBind; varying vec3 vBN; uniform float uCloud; uniform float uTime; uniform float uFold; uniform vec4 uFoldP;
      // 收伞：伞面沿伞骨折下来，花跟着布一起折（花样按没折时的位置画）。uFoldP=伞柄 x,z、伞顶 y、伞面材质号
      void foldUp(inout vec3 p,inout vec3 n,float mt){ vec2 d=p.xz-uFoldP.xy; float r=length(d),k=uFold; if(r<.024) return; vec2 u=d/r; if(abs(mt-uFoldP.w)>.5){ p.xz=uFoldP.xy+u*mix(r,.012,k); p.y-=k*r*.5; return; }
        float dy=uFoldP.z-p.y,L=length(vec2(r,dy)),a=mix(atan(dy,r),1.50,k),t=L/.5,rib=abs(fract(atan(u.x,u.y)*12./6.28319)-.5)*2.,q=L*cos(a)*mix(1.,.86+.34*rib,k)+.012*k*(1.-.5*t),tw=k*t*.16; u=vec2(u.x*cos(tw)+u.y*sin(tw),u.y*cos(tw)-u.x*sin(tw)); p=vec3(uFoldP.x+u.x*q,uFoldP.z-L*sin(a),uFoldP.y+u.y*q); n=normalize(mix(n,vec3(u.x,.15,u.y),smoothstep(0.,.5,k))); }`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      ${face ? '' : 'if(uFold>.001){ vec3 fp=position; foldUp(fp,objectNormal,aMat); }'}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      ${face ? '' : 'if(uFold>.001){ vec3 fn=normal; foldUp(transformed,fn,aMat); }'}
      vCol = ${face ? 'vec4(1.)' : 'aCol'}; vBind = position; vBN = normal; ${face ? '' : 'vMat = int(aMat+.5);'}`)
      .replace('#include <skinning_vertex>', `#include <skinning_vertex>
      if(uCloud>0.){ float h=position.y; float k=smoothstep(h*.45,h*.45+.55,uCloud*1.25); vec3 w=vec3(sin(uTime*1.3+h*7.+position.x*9.),.8+.5*sin(position.x*23.+h*11.),cos(uTime*1.1+h*6.+position.z*9.)); transformed+=w*k*k*.38; transformed.xz*=1.+k*.5; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      ${face ? '' : 'flat varying int vMat;'} varying vec4 vCol; varying vec3 vBind; varying vec3 vBN; uniform float uCloud; uniform float uRain; uniform float uTime; uniform vec3 uTint; uniform float uTintA; uniform float uGlow; uniform vec3 uGlowC; uniform float uOpacity; uniform float uCrack; uniform float uFill; uniform float uFold; uniform vec2 uSkin; float gCrack=0.;
      ${face ? '' : `uniform vec4 uA[${MAXM}]; uniform vec4 uB[${MAXM}]; uniform vec4 uC[${MAXM}]; uniform vec4 uD[${MAXM}]; uniform vec4 uE[${MAXM}];
      vec3 hueRot( vec3 c, vec4 e ){ float s = sin( e.x ), k = cos( e.x ); vec3 a = vec3( .57735 ); c = c * k + cross( a, c ) * s + a * dot( a, c ) * ( 1. - k ); float l = dot( c, vec3( .3, .6, .1 ) ); return max( mix( vec3( l ), c, e.y ) * e.z, 0. ); }`}
      float gSSS=0.; float gRim=.5; float gAO=1.;` + PATTERNS)
      .replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;', `
        float rawNL = dot( geometryNormal, directLight.direction );
        float wrapNL = saturate( ( rawNL + .32 ) / 1.32 );
        float toon = smoothstep( .02, .62, wrapNL );
        float lit = mix( dotNL, toon * .86, .55 );
        vec3 irradiance = vec3( lit );
        // 明暗交界处透一点暖色（皮肤最明显）
        float term = smoothstep( .0, .28, wrapNL ) * ( 1. - smoothstep( .28, .62, wrapNL ) );
        irradiance += vec3( .20, .05, .02 ) * term * gSSS;
        irradiance *= directLight.color;`).replace('irradiance * specularBRDF * material.multiScatteringCompensation', 'irradiance * specularBRDF * clamp( material.multiScatteringCompensation, vec3( 0. ), vec3( 2.5 ) )')) // 掠射角处补偿项会变成 inf→白噪点
      .replace('#include <map_fragment>', face ? `
        vec4 ft = texture2D( map, vMapUv ); float fa = ft.a; vec3 fc = ft.rgb / max( fa, .004 );
        diffuseColor.rgb = pow( fc, vec3( 2.2 ) ); diffuseColor.a = fa * max( uOpacity, uSkin.x ); gSSS=.8; gRim=.0; gAO=1.;` : `
        vec4 mA=uA[vMat],mB=uB[vMat],mC=uC[vMat],mD=uD[vMat];
        vec3 cb = hueRot( pow( clamp( vCol.rgb, 0., 1. ), vec3( 2.2 ) ) * mA.rgb, uE[vMat] ); vec3 c0 = cb; cb = charPattern( int(mA.a+.5), cb, mB.rgb, mC.rgb, vBind, vBN, mD.y ); if( uFold > .001 && mA.a > 9.5 && mA.a < 10.5 ) cb = mix( cb, c0, .5 * uFold );
        if( mA.a > 7.5 && mA.a < 8.5 ) { cb = catCoat( vCol.rgb, mA.rgb, mB.rgb, mC.rgb, mD.y, mD.z, mD.w, vBind ); mD = vec4( .3, 1., 0., 0. ); }
        if( mA.a > 6.5 && mA.a < 7.5 ) { vec3 cp = vBind * 3.1 + .35 * vec3( cn2( vBind.yz * 6. ), cn2( vBind.zx * 6. ), cn2( vBind.xy * 6. ) ); float d1 = 9., d2 = 9.; vec3 ci = floor( cp ); for( int i = -1; i <= 1; i++ ) for( int j = -1; j <= 1; j++ ) for( int k = -1; k <= 1; k++ ) { vec3 g = ci + vec3( i, j, k ); vec3 o = g + vec3( ch21( g.xy + g.z * 7.1 ), ch21( g.yz + g.x * 3.7 ), ch21( g.zx + g.y * 5.3 ) ); float d = length( cp - o ); if( d < d1 ) { d2 = d1; d1 = d; } else if( d < d2 ) d2 = d; } float cr = 1. - smoothstep( .0, .055, d2 - d1 ); cr *= smoothstep( .35, .6, cn2( vBind.zy * 3. + 4. ) ); cb *= 1. - .55 * cr; gCrack = cr + .22 * ( 1. - smoothstep( .0, .22, d2 - d1 ) ) * smoothstep( .30, .75, cn2( vBind.zy * 3. + 4. ) ); }
        gAO = clamp( vCol.a, 0., 1. ); gSSS = mD.z; gRim = mC.a; if( ! gl_FrontFacing ) cb *= mix( .6, .92, uFold ); diffuseColor.rgb = cb; diffuseColor.a = abs( float( vMat ) - uSkin.y ) < .5 ? max( uOpacity, uSkin.x ) : uOpacity;`)
      .replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0') + '\n if( ! ( dot( normal, normal ) > .5 ) ) normal = normalize( vViewPosition );\n') // 法线来自 SDF，永远朝外
      .replace('#include <roughnessmap_fragment>', face ? 'float roughnessFactor = .55;' : 'float roughnessFactor = mB.a;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        // AO：暗部带一点本色的饱和，不发灰
        vec3 aoT = mix( vec3( gAO ), pow( vec3( gAO ), vec3( .88, 1.03, 1.0 ) ), gSSS );
        reflectedLight.indirectDiffuse *= aoT; reflectedLight.indirectSpecular *= gAO;
        reflectedLight.directDiffuse *= mix( vec3( 1. ), aoT, .55 ); reflectedLight.directSpecular *= gAO * ${face ? '1.' : 'mD.x'};
        { vec3 sky = ambientLightColor;
        #if NUM_HEMI_LIGHTS > 0
          sky += hemisphereLights[0].skyColor;
        #endif
        #if NUM_DIR_LIGHTS > 0
          sky = sky*.6 + directionalLights[0].color * .22;
        #endif
        float ndv = dot( normal, normalize( vViewPosition ) ); float fr = pow( 1. - saturate( ndv ), 3.2 ) * smoothstep( -.02, .22, ndv );
        if( ndv < .03 || ! ( reflectedLight.directSpecular.r < 100. ) ) reflectedLight.directSpecular = vec3( 0. ); reflectedLight.directSpecular = min( reflectedLight.directSpecular * smoothstep( .02, .15, ndv ), vec3( .8 ) ); reflectedLight.indirectSpecular = min( reflectedLight.indirectSpecular, vec3( .5 ) );
        vec3 wn = inverseTransformDirection( normal, viewMatrix );
        ${face ? '' : 'reflectedLight.indirectDiffuse += sky * diffuseColor.rgb * mD.w;'} reflectedLight.indirectDiffuse += sky * diffuseColor.rgb * uFill; reflectedLight.indirectDiffuse += sky * fr * gRim * ( .35 + .65 * saturate( wn.y * .7 + .5 ) ) * gAO * mix( vec3( .10 ), diffuseColor.rgb, .7 ); }`)
      .replace('#include <opaque_fragment>', `
        outgoingLight = mix( outgoingLight, uTint, uTintA );
        outgoingLight += uGlowC * uGlow * ( .25 + pow( 1. - saturate( dot( normal, normalize( vViewPosition ) ) ), 2. ) );
        outgoingLight += vec3( 1., .74, .42 ) * gCrack * uCrack * 1.15;   // 灶台熄火以后那种暖
        #include <opaque_fragment>
        if( uCloud > 0. ){ float cl = cfbm( vBind.xy * 9. + vBind.z * 5. + vec2( 0., -uTime * .25 ) ); float h = smoothstep( vBind.y * .45 - .1, vBind.y * .45 + .5, uCloud * 1.2 ); float a = 1. - smoothstep( cl * .75, cl * .75 + .22, h ); gl_FragColor.rgb = mix( gl_FragColor.rgb, vec3( .95, .97, 1. ), saturate( h * 2.2 ) ); gl_FragColor.a *= a; if( gl_FragColor.a < .01 ) discard; }
        // 化雨：从衣角往上慢慢变透，上半身跟着一起淡（不要让头单独留下来）
        if( uRain > 0. ){ float rh = vBind.y + ( cfbm( vBind.xy * 5. + vec2( 0., -uTime * .3 ) ) - .5 ) * .22, re = smoothstep( uRain * 2.7 - 2.05, uRain * 2.7, rh ) * ( 1. - smoothstep( .22, .86, uRain ) ); gl_FragColor.rgb = mix( vec3( .62, .82, .92 ), gl_FragColor.rgb, .72 + .28 * re ); gl_FragColor.a *= re; if( gl_FragColor.a < .01 ) discard; }`);
    mat.userData.shader = sh; SRC[face ? 'f' : 'b'] = { vi, fi, v: sh.vertexShader, f: sh.fragmentShader };
  };
  mat.customProgramCacheKey = () => 'dali-char-' + (face ? 'face' : 'body');
}
const lin = c => { const k = new THREE.Color().setRGB(c[0], c[1], c[2], THREE.SRGBColorSpace); return [k.r, k.g, k.b]; };

export function makeMaterials(head, faceTex, recolor = {}) {
  const U = { uCloud: { value: 0 }, uRain: { value: 0 }, uTint: { value: new THREE.Color(1, 1, 1) }, uTintA: { value: 0 }, uGlow: { value: 0 }, uGlowC: { value: new THREE.Color(1, .85, .5) }, uOpacity: { value: 1 }, uCrack: { value: 0 }, uFold: { value: 0 }, uSkin: { value: new THREE.Vector2(0, -1) }, uFoldP: { value: new THREE.Vector4() } };
  const A = [], B = [], C = [], D = [], E = [];
  for (let i = 0; i < MAXM; i++) {
    let m = head.mats[i] || head.mats[0]; if (recolor[m.name]) m = { ...m, ...recolor[m.name] };
    A.push(new THREE.Vector4(...lin(m.a), m.pat)); B.push(new THREE.Vector4(...lin(m.b), m.rough)); C.push(new THREE.Vector4(...lin(m.c), m.rim)); D.push(new THREE.Vector4(m.spec, m.sc, m.sss, m.trans || 0)); E.push(new THREE.Vector4((m.hue || 0) * Math.PI / 180, m.sat ?? 1, m.val ?? 1, 0));
  }
  const body = new THREE.MeshStandardMaterial({ roughness: .8, metalness: 0, side: THREE.DoubleSide, shadowSide: THREE.FrontSide });
  inject(body, { ...U, uA: { value: A }, uB: { value: B }, uC: { value: C }, uD: { value: D }, uE: { value: E } }, false);
  let face = null;
  if (faceTex) { face = new THREE.MeshStandardMaterial({ map: faceTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); inject(face, U, true); }
  return { body, face, U };
}
