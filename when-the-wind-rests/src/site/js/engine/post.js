// 后期：场景 → HDR 缓冲 → (AO) → 半分辨率/光晕 → 一次合成（景深、色调映射、调色、纸境版画、暗角、颗粒）
import * as THREE from 'three'
import { noiseTex, ENV, ENV_GLSL, damp } from './globals.js'

const VS = `varying vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`
const tri = new THREE.BufferGeometry()
tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3))
const cam = new THREE.Camera()
const mat = (fragmentShader, uniforms = {}, defines = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms, defines, depthTest: false, depthWrite: false, blending: THREE.NoBlending })
const U = v => ({ value: v })

export class Post {
  constructor(renderer) {
    this.r = renderer
    this.quad = new THREE.Mesh(tri); this.quad.frustumCulled = false
    this.scene = new THREE.Scene(); this.scene.add(this.quad)
    this.user = { saturation: 1, warmth: 0, vignette: 0, exposure: 1, contrast: 1, bloom: 1, blur: 0, tint: [1, 1, 1], fade: 0 } // 剧情叠加的调色（乘/加在预设之上）
    this.userFrom = null
    this.shake = [0, 0]
    this.dof = 1
    this.ao = false; this.samples = 4
    this.rts = null
    this._mats()
  }
  _mats() {
    const n = noiseTex()
    // 13-tap 下采样，首级带亮度阈值
    this.mDown = mat(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float thr;
      vec3 S(vec2 u){ vec3 c=texture2D(t,u).rgb; bvec3 n=isnan(c); return n.x||n.y||n.z?vec3(0.):clamp(c,0.,12.); }   // 一个坏点不许传成一片光
      void main(){ vec3 a=S(vUv)*4.;
        a+=S(vUv+px*vec2(1,1))+S(vUv+px*vec2(-1,1))+S(vUv+px*vec2(1,-1))+S(vUv+px*vec2(-1,-1));
        a/=8.; a=min(a,vec3(12.));
        if(thr>=0.){ float l=max(a.r,max(a.g,a.b)); a*=smoothstep(thr*.75,thr*1.6,l); }
        gl_FragColor=vec4(a,1.); }`, { t: U(null), px: U(new THREE.Vector2()), thr: U(-1) })
    this.mUp = mat(`varying vec2 vUv; uniform sampler2D t,b; uniform vec2 px; uniform float k;
      void main(){ vec3 a=texture2D(t,vUv+px*vec2(-2,0)).rgb+texture2D(t,vUv+px*vec2(2,0)).rgb+texture2D(t,vUv+px*vec2(0,2)).rgb+texture2D(t,vUv+px*vec2(0,-2)).rgb;
        a+=2.*(texture2D(t,vUv+px*vec2(-1,1)).rgb+texture2D(t,vUv+px*vec2(1,1)).rgb+texture2D(t,vUv+px*vec2(1,-1)).rgb+texture2D(t,vUv+px*vec2(-1,-1)).rgb);
        gl_FragColor=vec4(texture2D(b,vUv).rgb+a/12.*k,1.); }`, { t: U(null), b: U(null), px: U(new THREE.Vector2()), k: U(1) })
    // 半分辨率散景模糊
    this.mBlur = mat(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; 
      void main(){ vec3 s=texture2D(t,vUv).rgb; float w=1.;
        for(int i=0;i<14;i++){ float a=float(i)*2.39996, r=sqrt((float(i)+.6)/14.)*3.6; vec3 c=min(texture2D(t,vUv+vec2(cos(a),sin(a))*r*px).rgb,vec3(6.)); float k=1.+dot(c,vec3(.25)); s+=c*k; w+=k; }
        gl_FragColor=vec4(s/w,1.); }`, { t: U(null), px: U(new THREE.Vector2()) })
    // 半分辨率 SSAO
    this.mAO = mat(`varying vec2 vUv; uniform sampler2D tD; uniform vec4 pr; uniform vec2 nf, px; uniform float rad;
      float dz(vec2 u){ float d=texture2D(tD,u).x; return nf.x*nf.y/(nf.y-d*(nf.y-nf.x)); }
      vec3 vp(vec2 u){ float z=dz(u); return vec3((u*2.-1.)*pr.xy*z,-z); }
      void main(){ vec3 p=vp(vUv); if(-p.z>75.){ gl_FragColor=vec4(1.); return; }
        vec3 r1=vp(vUv+vec2(px.x,0.))-p, r2=p-vp(vUv-vec2(px.x,0.)), u1=vp(vUv+vec2(0.,px.y))-p, u2=p-vp(vUv-vec2(0.,px.y));
        vec3 n=normalize(cross(abs(r1.z)<abs(r2.z)?r1:r2, abs(u1.z)<abs(u2.z)?u1:u2));
        float ph=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831, o=0.;
        float R=rad/(-p.z)/pr.y*.5;
        for(int i=0;i<12;i++){ float a=ph+float(i)*2.39996, r=sqrt((float(i)+.5)/12.)*R; vec2 q=vUv+vec2(cos(a)*pr.y/pr.x,sin(a))*r;
          vec3 d=vp(q)-p; float l2=dot(d,d); o+=max(0.,dot(d,n)-.03-.0016*-p.z)/(l2+.06)*max(0.,1.-l2/(rad*rad)); }
        gl_FragColor=vec4(pow(clamp(1.-o*rad*.26,0.,1.),1.3)); }`, { tD: U(null), pr: U(new THREE.Vector4()), nf: U(new THREE.Vector2()), px: U(new THREE.Vector2()), rad: U(0.9) })
    this.mAOb = mat(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; void main(){ float s=0.; for(int y=-1;y<3;y++)for(int x=-1;x<3;x++) s+=texture2D(t,vUv+(vec2(x,y)-.5)*px).r; gl_FragColor=vec4(s/16.); }`, { t: U(null), px: U(new THREE.Vector2()) })

    this.mOut = mat(ENV_GLSL + /* glsl */`
      varying vec2 vUv;
      uniform sampler2D tC,tD,tBl,tB,tA,tN; uniform vec2 px,nf,shake; uniform vec4 g1,g2,g3; uniform vec3 shT,hiT,ink,paperC,accent,tint;
      uniform float focus,dofK,fade,blurK,aspect;
      float dz(vec2 u){ float d=texture2D(tD,u).x; return nf.x*nf.y/(nf.y-d*(nf.y-nf.x)); }
      vec3 aces(vec3 v){ v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v; vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.432951)+.238081;
        return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.); }
      float luma(vec3 c){ return dot(c,vec3(.299,.587,.114)); }
      vec3 fetch(vec2 u){
        vec3 c=texture2D(tC,u).rgb; bvec3 cn=isnan(c); if(cn.x||cn.y||cn.z){ c=texture2D(tC,u+px*2.).rgb; cn=isnan(c); if(cn.x||cn.y||cn.z) c=vec3(0.); }
        #ifdef FXAA
        // 低画质没有 MSAA：便宜的边缘柔化
        vec3 a=texture2D(tC,u+px*vec2(.75,.25)).rgb,b=texture2D(tC,u+px*vec2(-.25,.75)).rgb,d=texture2D(tC,u+px*vec2(-.75,-.25)).rgb,e=texture2D(tC,u+px*vec2(.25,-.75)).rgb;
        vec3 m=(a+b+d+e)*.25; float hi=max(max(luma(a),luma(b)),max(luma(d),luma(e))),lo=min(min(luma(a),luma(b)),min(luma(d),luma(e)));
        c=mix(c,m,smoothstep(.12,.4,(hi-lo)/(hi+.05)));
        #endif
        return c; }
      void main(){
        vec2 uv=vUv+shake; vec3 c=fetch(uv);
        #ifdef AO
        float ao=texture2D(tA,uv).r; c*=mix(vec3(.30,.27,.38),vec3(1.),ao);
        #endif
        #ifdef DOF
        float z=dz(uv);
        // 轻移轴：主角所在深度带清晰，近处和远处才虚；人和字永远在清晰带
        float coc=smoothstep(focus+12.,focus+240.,z)*.40 + smoothstep(focus*.80,focus*.52,z)*.8;
        coc=clamp(coc*dofK+blurK,0.,1.)*(1.-ePaper*.85); c=mix(c,texture2D(tBl,uv).rgb,coc);
        #else
        if(blurK>0.) c=mix(c,texture2D(tBl,uv).rgb,blurK);
        #endif
        c+=texture2D(tB,uv).rgb*g2.x;
        c*=g1.x*tint;
        c=max(c,0.);
        vec3 t1=aces(c*.92), t2=1.-exp(-c*1.22); // 混一点保色相的曲线，花和招牌不会发灰
        c=mix(t1,t2,.35);
        c=pow(c,vec3(1./2.2));
        // 分离色调：暗部偏冷、亮部偏暖
        float L=luma(c);
        c=mix(c,c*shT*1.9,g2.y*(1.-smoothstep(0.,.55,L))); c=mix(c,c*hiT*1.06,g2.y*smoothstep(.45,1.,L));
        c.r*=1.+g1.w; c.b*=1.-g1.w;
        c=mix(vec3(luma(c)),c,g1.y);
        c=mix(vec3(.5),c,g1.z); 
        vec2 q=(vUv-.5)*vec2(mix(1.,aspect,.35),1.); 
        #ifdef PAPER
        if(ePaper>.001){
          vec2 fp=gl_FragCoord.xy/g3.x; vec4 nz=texture2D(tN,fp/vec2(340.)), n2=texture2D(tN,fp/vec2(97.)+nz.r*.1);
          // 墨线：深度突变 + 明度突变，线宽有刀味
          float w=(.9+nz.b*1.0)*max(1.,g3.x*.85); vec2 e=px*w; float d0=dz(uv);
          float ed=abs(dz(uv+vec2(e.x,0.))+dz(uv-vec2(e.x,0.))-2.*d0)+abs(dz(uv+vec2(0.,e.y))+dz(uv-vec2(0.,e.y))-2.*d0);
          float line=smoothstep(.012,.05,ed/d0*(1.-smoothstep(60.,160.,d0)));
          float le=length(vec2(luma(texture2D(tC,uv+vec2(e.x,0.)).rgb)-luma(texture2D(tC,uv-vec2(e.x,0.)).rgb),luma(texture2D(tC,uv+vec2(0.,e.y)).rgb)-luma(texture2D(tC,uv-vec2(0.,e.y)).rgb)));
          line=max(line,smoothstep(.16,.5,le)*.7); line*=.72+.4*n2.b; if(uEnv[19].z>.001) line*=smoothstep(.03,.2,length(texture2D(tC,uv).rgb-eFogCol)); // 浓雾里不许露出轮廓线
          // 刀痕排线分四阶
          float carve=sin((fp.y+fp.x*.18+nz.r*24.)*1.45)*.5+.5; float lc=luma(c); float tn=lc+(carve-.5)*.075+(n2.b-.5)*.08;
          vec3 mono=mix(ink,accent,smoothstep(.13,.19,tn)); mono=mix(mono,mix(accent,paperC,.58),smoothstep(.36,.42,tn)); mono=mix(mono,paperC,smoothstep(.60,.66,tn));
          float mx=max(c.r,max(c.g,c.b)), sat=(mx-min(c.r,min(c.g,c.b)))/(mx+.02);
          vec3 col=floor(c*5.+.5+(carve-.5)*.35)/5.; col=mix(col,col*paperC,.6);
          float warm=smoothstep(-.02,.10,c.r-c.g), keep=smoothstep(.2,.55,sat)*mix(.22,1.,warm); col=mix(col,mono,.25*(1.-warm)); float act=1.-smoothstep(.05,.3,abs(texture2D(tC,uv).a-.5)); if(uEnv[19].z>.001) act*=smoothstep(.02,.14,length(texture2D(tC,uv).rgb-eFogCol)); col=mix(col,pow(c,vec3(.85)),act*.75); vec3 p=mix(mono,col,clamp(.12+keep*.8+act,0.,1.));
          p=mix(p,ink,line*.88);
          p*=.93+.1*texture2D(tN,fp/vec2(520.,190.)).b; p*=.97+.05*n2.a; // 纸纤维
          float ed2=max(abs(vUv.x-.5),abs(vUv.y-.5))*2.+(nz.r-.5)*.09; p=mix(p,paperC*.94,smoothstep(.955,1.0,ed2)*.55);
          c=mix(c,p,ePaper);
        }
        #endif
        c*=1.-g2.z*smoothstep(.12,.62,dot(q,q))*1.6;
        float gr=fract(52.9829189*fract(dot(gl_FragCoord.xy+fract(eTime)*97.,vec2(.06711056,.00583715)))); c+=(gr-.5)*g2.w;
        c=mix(c,vec3(0.),fade);
        gl_FragColor=vec4(clamp(c,0.,1.),1.);
      }`, {
      tC: U(null), tD: U(null), tBl: U(null), tB: U(null), tA: U(null), tN: U(n), px: U(new THREE.Vector2()), nf: U(new THREE.Vector2()), shake: U(new THREE.Vector2()),
      g1: U(new THREE.Vector4()), g2: U(new THREE.Vector4()), g3: U(new THREE.Vector4()), shT: U(new THREE.Vector3()), hiT: U(new THREE.Vector3()), ink: U(new THREE.Vector3()), paperC: U(new THREE.Vector3()), accent: U(new THREE.Vector3()), tint: U(new THREE.Vector3(1, 1, 1)),
      focus: U(17), dofK: U(1), fade: U(0), blurK: U(0), aspect: U(1.7), uEnv: U(ENV),
    })
  }
  configure({ samples = 4, ao = false, dof = true, bloomLevels = 4 }) {
    this.samples = samples; this.ao = ao; this.dofOn = dof; this.levels = bloomLevels
    const d = {}; if (ao) d.AO = ''; if (dof) d.DOF = ''; if (!samples) d.FXAA = ''; if (this.mOut.defines.PAPER !== undefined) d.PAPER = ''
    this.mOut.defines = d; this.mOut.needsUpdate = true
    if (this.w) this.setSize(this.w, this.h, true)
  }
  setSize(w, h, force) {
    w = Math.max(2, w | 0); h = Math.max(2, h | 0)
    if (!force && this.w === w && this.h === h) return
    this.dispose(); this.w = w; this.h = h
    const hf = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }
    const main = new THREE.WebGLRenderTarget(w, h, { ...hf, depthBuffer: true, samples: this.samples })
    main.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType)
    const mk = d => new THREE.WebGLRenderTarget(Math.max(2, w / d | 0), Math.max(2, h / d | 0), hf)
    this.rts = { main, half: mk(2), blur: mk(2), down: [], up: [] }
    for (let i = 0; i < this.levels; i++) { this.rts.down.push(mk(4 << i)); if (i < this.levels - 1) this.rts.up.push(mk(4 << i)) }
    if (this.ao) { const o = { depthBuffer: false }; this.rts.ao = new THREE.WebGLRenderTarget(w / 2 | 0, h / 2 | 0, o); this.rts.ao2 = new THREE.WebGLRenderTarget(w / 2 | 0, h / 2 | 0, o) }
  }
  dispose() {
    if (!this.rts) return
    const { main, down, up, ...o } = this.rts
    main.depthTexture.dispose(); main.dispose();[...down, ...up, ...Object.values(o)].forEach(r => r.dispose()); this.rts = null
  }
  pass(m, target) { this.nPass++; this.quad.material = m; this.r.setRenderTarget(target); this.r.render(this.scene, cam) }
  /** 剧情调色，sec 秒内过渡 */
  setGrade(o, sec = 0) {
    const to = { ...this.user, ...o }
    if (sec <= 0) { this.user = to; this.tw = null } else this.tw = { from: { ...this.user }, to, t: 0, sec }
  }
  update(dt) {
    const w = this.tw; if (!w) return
    w.t = Math.min(1, w.t + dt / w.sec); const k = w.t * w.t * (3 - 2 * w.t)
    for (const i in w.to) { const a = w.from[i], b = w.to[i]; this.user[i] = Array.isArray(b) ? b.map((v, j) => a[j] + (v - a[j]) * k) : a + (b - a) * k }
    if (w.t >= 1) this.tw = null
  }
  render(scene, camera, P, focusDist, out = null) {
    const R = this.rts, r = this.r, u = this.mOut.uniforms, G = this.user
    const paper = P.paper > 0.001; this.nPass = 0
    if (paper !== (this.mOut.defines.PAPER !== undefined)) { if (paper) this.mOut.defines.PAPER = ''; else delete this.mOut.defines.PAPER; this.mOut.needsUpdate = true }
    r.setRenderTarget(R.main); r.clear(); r.render(scene, camera)
    if (this.ao) {
      const a = this.mAO.uniforms; a.tD.value = R.main.depthTexture; a.nf.value.set(camera.near, camera.far); a.px.value.set(1 / this.w, 1 / this.h)
      const t = Math.tan(camera.fov * Math.PI / 360); a.pr.value.set(t * camera.aspect, t, 0, 0)
      this.pass(this.mAO, R.ao); this.mAOb.uniforms.t.value = R.ao.texture; this.mAOb.uniforms.px.value.set(1 / R.ao.width, 1 / R.ao.height); this.pass(this.mAOb, R.ao2); u.tA.value = R.ao2.texture
    }
    const d = this.mDown.uniforms
    const down = (src, dst, thr) => { d.t.value = src.texture; d.px.value.set(1 / src.width, 1 / src.height); d.thr.value = thr; this.pass(this.mDown, dst) }
    down(R.main, R.half, -1)
    if (this.dofOn || G.blur > 0) { this.mBlur.uniforms.t.value = R.half.texture; this.mBlur.uniforms.px.value.set(this.h / this.w / 540, 1 / 540); this.pass(this.mBlur, R.blur) }
    down(R.half, R.down[0], P.bloomThr); for (let i = 1; i < this.levels; i++) down(R.down[i - 1], R.down[i], -1)
    let last = R.down[this.levels - 1]; const up = this.mUp.uniforms
    for (let i = this.levels - 2; i >= 0; i--) { up.t.value = last.texture; up.b.value = R.down[i].texture; up.px.value.set(1 / last.width, 1 / last.height); up.k.value = 0.9; this.pass(this.mUp, R.up[i]); last = R.up[i] }
    u.tC.value = R.main.texture; u.tD.value = R.main.depthTexture; u.tBl.value = R.blur.texture; u.tB.value = last.texture
    u.px.value.set(1 / this.w, 1 / this.h); u.nf.value.set(camera.near, camera.far); u.shake.value.set(this.shake[0] / this.w, this.shake[1] / this.h)
    u.g1.value.set(P.exposure * G.exposure, P.saturation * G.saturation, P.contrast * G.contrast, P.warmth + G.warmth)
    u.g2.value.set(P.bloom * G.bloom * 0.42, P.split, P.vignette + G.vignette, 0.014)
    const srgb = (o, a) => { const f = v => v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055; o.value.set(f(a[0]), f(a[1]), f(a[2])) }
    srgb(u.shT, P.shTint); srgb(u.hiT, P.hiTint); srgb(u.ink, P.ink); srgb(u.paperC, P.paperCol); srgb(u.accent, P.accent)
    u.g3.value.set(this.pr || 1, 0, 0, 0); u.tint.value.set(...G.tint); u.focus.value = focusDist; u.dofK.value = this.dof; u.fade.value = G.fade; u.blurK.value = G.blur; u.aspect.value = this.w / this.h
    this.pass(this.mOut, out); r.setRenderTarget(null)
  }
}
