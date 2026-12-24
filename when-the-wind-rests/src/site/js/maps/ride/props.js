// 骑行路上的东西：接的（明信片、邮票、信、帽子）、躲的（水坑、减速坎、狗、鸭子、举自拍杆的人）、蹭的（风）、打招呼的（学生车队）
import { HALF, roadZ, elev } from './strip.js'
import { ENV_GLSL } from '../../engine/globals.js'

const place = (o, x, d, y = 0) => o.position.set(x, elev(x) + .03 + y, roadZ(x) + d)
export { place }

// ───────── 小动物（捏的） ─────────
export function dog(kit, THREE, col = '#d99a4e') {
  const G = new THREE.Group(), body = new THREE.Group(), c = new kit.Clay(4), dark = '#b8753a', cream = '#f7e6c8'
  c.blob(.15, .15, .3, { p: [0, .38, 0], c: col, seg: 12 }); c.blob(.12, .11, .16, { p: [0, .34, .16], c: cream, seg: 10 }); c.tube([[0, .42, .2], [0, .56, .32]], .1, 8, { c: col })
  c.blob(.15, .14, .15, { p: [0, .64, .36], c: col, seg: 12 }); c.blob(.075, .06, .1, { p: [0, .6, .5], c: cream, seg: 9 }); c.blob(.03, .024, .024, { p: [0, .63, .595], c: '#2a2422', seg: 7 })
  for (const s of [-1, 1]) { c.blob(.055, .09, .03, { p: [s * .1, .77, .33], r: [0, 0, -s * .35], c: dark, seg: 7 }); c.blob(.022, .026, .015, { p: [s * .062, .67, .487], c: '#221d1c', seg: 7 }) }
  c.tube([[0, .44, -.27], [0, .6, -.38], [0, .72, -.32], [0, .7, -.22]], t => .05 - .02 * t, 7, { c: dark, div: 10 }); c.tube([[0, .52, .24], [0, .5, .3]], .115, 9, { c: '#c8402f' })
  body.add(c.build('dogB')); G.add(body)
  const legs = [[-.09, .16], [.09, .16], [-.09, -.18], [.09, -.18]].map(([x, z]) => { const l = new kit.Clay(1); l.tube([[0, 0, 0], [0, -.3, .01]], .042, 7, { c: col }); l.blob(.05, .035, .065, { p: [0, -.31, .025], c: cream, seg: 7 }); const m = new THREE.Group(); m.add(l.build('dogL')); m.position.set(x, .34, z); G.add(m); return m })
  let ph = 0
  G.userData.pose = (mode, dt, v = 0) => { // lie 趴 / run 跑 / stand
    if (mode === 'lie') { body.position.y = -.24; body.rotation.z = .12; legs.forEach((l, i) => { l.position.y = .1; l.rotation.x = i < 2 ? -1.45 : 1.45 }) } else { ph += dt * (mode === 'run' ? 15 : 0); body.rotation.z = 0; body.position.y = mode === 'run' ? Math.abs(Math.sin(ph)) * .05 : 0; body.rotation.x = mode === 'run' ? Math.sin(ph) * .08 : 0; legs.forEach((l, i) => { l.position.y = .34; l.rotation.x = mode === 'run' ? Math.sin(ph + (i % 3 ? 0 : Math.PI)) * .7 : 0 }) }
  }; return G
}
export function duck(kit, THREE, s = 1) {
  const c = new kit.Clay(3), w = '#fbf7ea'
  c.blob(.13, .11, .19, { p: [0, .2, 0], c: w, seg: 11 }); c.tube([[0, .25, .12], [0, .38, .17]], .05, 7, { c: w }); c.blob(.07, .068, .075, { p: [0, .43, .19], c: w, seg: 9 }); c.blob(.04, .018, .06, { p: [0, .415, .28], c: '#f0a02e', seg: 7 }); c.blob(.06, .05, .09, { p: [0, .25, -.19], r: [.7, 0, 0], c: w, seg: 7 })
  for (const k of [-1, 1]) { c.blob(.03, .075, .13, { p: [k * .125, .21, -.01], c: '#eee6d2', seg: 8 }); c.blob(.012, .014, .01, { p: [k * .055, .45, .235], c: '#231f1e', seg: 5 }); c.tube([[k * .05, .1, 0], [k * .055, .01, .01]], .014, 5, { c: '#f0a02e' }); c.box(.07, .012, .09, { p: [k * .058, 0, .03], c: '#f0a02e', bev: .004 }) }
  const G = new THREE.Group(), m = c.build('duck'); G.add(m); G.scale.setScalar(s)
  G.userData.waddle = (t, v) => { m.rotation.z = Math.sin(t) * .17 * Math.min(1, v * 1.4); m.position.y = Math.abs(Math.sin(t)) * .03 * Math.min(1, v) }; return G
}
export function straw(kit) { const c = new kit.Clay(6); c.lathe([[0, .15], [.1, .15], [.15, .12], [.17, .02], [.2, 0], [.36, -.01], [.37, .01], [.2, .025]], 18, { c: '#e6c373', l: 'weave', uv: 5 }); c.lathe([[.172, .02], [.165, .06]], 18, { c: '#c8402f' }); return c.build('straw') }
export function selfie(kit) { const c = new kit.Clay(6); c.tube([[0, 0, 0], [0, 0, .95]], .014, 5, { c: '#3a3a3a' }); c.box(.17, .3, .02, { p: [0, -.13, .97], c: '#1c1c20', bev: .008 }); c.quad(.15, .27, { p: [0, -.115, .957], r: [0, Math.PI, 0], c: '#9fd4ee', g: .6 }); return c.build('selfie') }
export function hump(kit) { const c = new kit.Clay(6), n = 10; for (let i = 0; i < n; i++) c.at([0, 0, ((i + .5) / n - .5) * HALF * 2], [0, 0, 0], () => c.grid((u, v) => [(.5 - u) * .7, .13 * Math.sin(Math.PI * u), (v - .5) * HALF * 2 / n], 6, 1, { c: i % 2 ? '#f2c22e' : '#33302f', ro: .7 })); return c.build('hump') }

// ───────── 水坑 ─────────
export function puddle(THREE, seed = 1) {
  const n = 40, P = [0, 0, 0], E = [0], I = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, r = 1 + .16 * Math.sin(a * 3 + seed) + .1 * Math.sin(a * 5 + seed * 2); P.push(Math.cos(a) * r * 1.15, 0, Math.sin(a) * r * .62); E.push(1); if (i) I.push(0, i + 1, i) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aE', new THREE.Float32BufferAttribute(E, 1)); g.setIndex(I)
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8, uniforms: { uHit: { value: 9 } },
    vertexShader: '#include <common>\nattribute float aE; varying float vE; varying vec2 vP; void main(){ vE=aE; vP=position.xz; vec3 transformed=position;\n#include <project_vertex>\n}',
    fragmentShader: ENV_GLSL + `varying float vE; varying vec2 vP; uniform float uHit; void main(){ float r=length(vP*vec2(1.,1.8)); float w=sin(r*13.-eTime*3.)*.5+.5; w=mix(w*.12,sin(r*16.-uHit*16.)*.5+.5,exp(-uHit*1.6)); vec3 c=mix(eZenith*.55,eHorizon,.42+.35*vP.y+w*.34); c+=eGlow.rgb*.25*smoothstep(.75,1.,w)*exp(-uHit); float rim=smoothstep(.78,.9,vE)*(1.-smoothstep(.93,1.,vE)); c=mix(c,vec3(.95),rim*.35); gl_FragColor=vec4(c,.94*(1.-smoothstep(.9,1.,vE))); }` })
  const o = new THREE.Mesh(g, m); o.renderOrder = 2; o.name = 'puddle'; return o
}
// ───────── 风道：贴地的一缕缕，顺着跑 ─────────
export function windLane(THREE, len, w = 1.5) {
  const g = new THREE.PlaneGeometry(len, w, Math.ceil(len / 2), 1).rotateX(-Math.PI / 2)
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -9, polygonOffsetUnits: -9, uniforms: { uL: { value: len }, uOn: { value: 0 } },
    vertexShader: '#include <common>\nvarying vec2 vU; uniform float uL; void main(){ vU=vec2(uv.x*uL,uv.y); vec3 transformed=position; transformed.y+=.05+.04*sin(position.x*.9-uEnv[1].y*5.);\n#include <project_vertex>\n}',
    fragmentShader: ENV_GLSL + `varying vec2 vU; uniform float uL,uOn; float h(float n){ return fract(sin(n*91.7)*4375.5); }
      void main(){ float a=0.; for(int i=0;i<3;i++){ float k=float(i); float row=vU.y*7.+k*.37; float id=floor(row); float s=h(id+k*17.); float x=vU.x*.22-eTime*(1.7+s*1.2)+s*9.; float seg=fract(x); a+=smoothstep(.0,.55,seg)*smoothstep(1.,.85,seg)*smoothstep(.5,.08,abs(fract(row)-.5+.12*sin(vU.x*.8+s*6.)))*(.35+.65*h(floor(x)+id)); }
        // 箭头：一眼看出是顺风
        float ax=fract(vU.x/3.2-eTime*1.3); float ay=abs(vU.y-.5); float ar=smoothstep(.035,.0,abs(ax-.55+ay*.55)-.03)*step(ay,.32);
        float e=smoothstep(0.,2.5,vU.x)*smoothstep(uL,uL-2.5,vU.x)*smoothstep(0.,.14,vU.y)*smoothstep(1.,.86,vU.y); gl_FragColor=vec4(vec3(1.,1.,.98),clamp((a*.5+ar*.6)*e*(.75+.25*uOn),0.,.9)); }` })
  const o = new THREE.Mesh(g, m); o.renderOrder = 3; o.name = 'windlane'; return o
}
/** 车后的风线：几十条细带子，v 越大越长 */
export function speedLines(THREE, n = 26) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -.5, 0, 0, -.5, 0, 0, .5, 0, -1, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n
  const A = new Float32Array(n * 4); for (let i = 0; i < n; i++) A.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4); g.setAttribute('aR', new THREE.InstancedBufferAttribute(A, 4))
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uK: { value: 0 }, uC: { value: new THREE.Vector3() } },
    vertexShader: '#include <common>\nattribute vec4 aR; uniform float uK; uniform vec3 uC; varying float vA; void main(){ float ph=fract(aR.x-eTime*(.55+aR.y*.5)); vec3 c=uC+vec3(ph*26.-13.,.25+aR.z*2.6,(aR.w-.5)*7.); vec3 transformed=c+vec3(position.x*(1.2+aR.y*2.4)*uK,position.y*.028,0.); vA=(position.x+1.)*uK*sin(ph*3.14)*.62;\n vec4 mvPosition=viewMatrix*vec4(vistaBend(transformed),1.); gl_Position=projectionMatrix*mvPosition; }',
    fragmentShader: 'varying float vA; void main(){ gl_FragColor=vec4(1.,1.,.98,vA); }' })
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 60; return o
}

// ───────── 飘着的东西：实例化卡片 + 地上的落点圈 ─────────
/** kinds: 0 明信片 1 邮票 2 信 */
export function floaters(THREE, cap = 90) {
  const tex = floatTex(THREE), g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); for (const k of ['position', 'uv', 'normal']) g.setAttribute(k, q.attributes[k]); g.setIndex(q.index)
  const P = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4), K = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); P.setUsage(THREE.DynamicDrawUsage); K.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aP', P); g.setAttribute('aK', K); g.instanceCount = 0
  const mk = (frag, vert, o = {}) => { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { t: { value: tex } }, vertexShader: vert, fragmentShader: ENV_GLSL + frag, ...o })); m.frustumCulled = false; return m }
  const card = mk('uniform sampler2D t; varying vec2 vU; varying float vL; void main(){ vec4 c=texture2D(t,vU); if(c.a<.5) discard; gl_FragColor=vec4(c.rgb*c.rgb*(.95+vL*.5),1.); }', `#include <common>
    attribute vec4 aP,aK; varying vec2 vU; varying float vL; void main(){ float ph=aP.w*6.28+eTime*2.; vec2 s=aK.x<.5?vec2(.66,.46):aK.x<1.5?vec2(.44,.52):vec2(.62,.42); s*=aK.y; float a=.35*sin(ph), b=.5*sin(ph*.7+1.); vec3 p=vec3(position.x*s.x,position.y*s.y,0.); p=vec3(p.x*cos(b)+p.y*sin(a)*.2,p.y*cos(a*.5)+p.x*sin(a)*.35,p.x*sin(b)); vL=.3+.25*sin(ph); vU=vec2((aK.x+uv.x)/3.,uv.y);
    vec3 w=aP.xyz+p; w.y+=.12*sin(ph*.8); gl_Position=projectionMatrix*viewMatrix*vec4(vistaBend(w),1.); }`)
  const ring = mk('varying vec2 vQ; varying float vA; void main(){ float r=length(vQ); float a=smoothstep(.12,.0,abs(r-.78))+.35*smoothstep(1.,.2,r); gl_FragColor=vec4(1.,.97,.82,a*.5*vA); }', `#include <common>
    attribute vec4 aP,aK; varying vec2 vQ; varying float vA; void main(){ vQ=position.xy*2.; vA=min(1.,aK.y); vec3 w=vec3(aP.x+position.x*.62,aK.z+.07,aP.z-position.y*.62); gl_Position=projectionMatrix*viewMatrix*vec4(vistaBend(w),1.); }`, { depthWrite: false, polygonOffset: true, polygonOffsetFactor: -10, polygonOffsetUnits: -10 })
  ring.renderOrder = 4; const root = new THREE.Group(); root.add(card, ring)
  root.userData.write = list => { let n = 0; for (const f of list) { if (n >= cap) break; P.setXYZW(n, f.x, f.y, f.z, f.ph); K.setXYZW(n, f.kind, f.k ?? 1, f.gy, 0); n++ } g.instanceCount = n; P.needsUpdate = K.needsUpdate = true; root.visible = n > 0 }
  return root
}
function floatTex(THREE) {
  const c = document.createElement('canvas'); c.width = 768; c.height = 256; const g = c.getContext('2d')
  // 明信片：苍山洱海
  g.save(); g.translate(6, 34); g.fillStyle = '#fdf6e3'; g.fillRect(0, 0, 244, 172); g.beginPath(); g.rect(10, 10, 224, 152); g.clip(); g.fillStyle = '#8ec3e0'; g.fillRect(0, 0, 244, 172); g.fillStyle = '#fff3c8'; g.beginPath(); g.arc(178, 44, 17, 0, 7); g.fill(); for (const [y, col] of [[52, '#5f8fae'], [68, '#3f6f8f'], [84, '#1f3a5f']]) { g.fillStyle = col; g.beginPath(); g.moveTo(0, 120); for (let x = 0; x <= 244; x += 22) g.lineTo(x, y + 14 * Math.sin(x * .05 + y) - (x / 22 % 2) * 12); g.lineTo(244, 120); g.fill() } g.fillStyle = '#4f9ab8'; g.fillRect(0, 106, 244, 66); g.strokeStyle = '#e8f3f2'; g.lineWidth = 3; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(20 + i * 29, 118 + i % 3 * 12); g.lineTo(50 + i * 29, 118 + i % 3 * 12); g.stroke() } g.restore()
  // 邮票：山茶
  g.save(); g.translate(256 + 34, 12); g.fillStyle = '#fdf6e3'; g.fillRect(0, 0, 188, 232); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i <= 10; i++) for (const [x, y] of [[i * 18.8, 0], [i * 18.8, 232]]) { g.beginPath(); g.arc(x, y, 6.4, 0, 7); g.fill() } for (let i = 0; i <= 12; i++) for (const x of [0, 188]) { g.beginPath(); g.arc(x, i * 19.33, 6.4, 0, 7); g.fill() } g.globalCompositeOperation = 'source-over'; g.fillStyle = '#e0a83a'; g.fillRect(22, 22, 144, 188); g.fillStyle = '#5d7a52'; g.beginPath(); g.ellipse(62, 160, 40, 15, -.6, 0, 7); g.ellipse(130, 158, 40, 15, .6, 0, 7); g.fill(); g.fillStyle = '#c8402f'; for (let i = 0; i < 7; i++) { const a = i * .9; g.beginPath(); g.arc(94 + Math.cos(a) * 27, 104 + Math.sin(a) * 27, 26, 0, 7); g.fill() } g.fillStyle = '#ffe08a'; g.beginPath(); g.arc(94, 104, 16, 0, 7); g.fill(); g.restore()
  // 信：航空边
  g.save(); g.translate(512 + 8, 44); g.fillStyle = '#fbf4e2'; g.fillRect(0, 0, 240, 162); g.lineWidth = 11; for (let i = 0; i < 26; i++) { g.strokeStyle = i % 2 ? '#c8402f' : '#1f3a5f'; for (const y of [0, 151]) { g.beginPath(); g.moveTo(i * 10, y + 11); g.lineTo(i * 10 + 8, y); g.stroke() } } g.strokeStyle = '#3a332c'; g.lineWidth = 4; g.beginPath(); g.moveTo(4, 14); g.lineTo(120, 90); g.lineTo(236, 14); g.stroke(); g.fillStyle = '#c8402f'; g.beginPath(); g.arc(120, 94, 19, 0, 7); g.fill(); g.restore()
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return t
}
