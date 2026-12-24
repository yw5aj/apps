// 洱海底。终章的路：两边是站着的水，尽头是石骡子。越走越深，越深越静。
// 坐标：入口在南(z=+34)，路往北一直往下，z=CZ 是石骡子的小平地。湖面固定在 y=LAKE。
import { S, addItem, collect } from '../state.js'
import * as art from '../art/index.js'
import { THREE, lerp, clamp, ss, ease, addTod, stagecraft, hold, tagAlong, shader, mesh, lump, G, stool, dressAnai, rainBody, glowDot, textTex, FONT, rngOf } from './_lake.js'
import { umbrellaOf } from '../chars/umbrella.js'
import { hand } from './_hand.js'
import { POOL, moonShaft, ottelias, seats } from './_seafloor.js'

addTod('seabed', {
  light: [200, 62], lightCol: '#bfe6f2', lightInt: 1.9, shadowSoft: 3.4, shadowInt: .78, hemiSky: '#4f9db4', hemiGround: '#20454f', hemiInt: 1.5,
  sun: [2, 11], sunSize: 1.5, glow: '#bfe4ff', glowInt: .55, zenith: '#081a34', horizon: '#2d6480', stars: .8, clouds: .3, cloudShadow: 0,
  fog: '#123f4e', fogDen: .0095, fogStart: 19, mist: .3, mistH: 1.5, wet: .5, deep: '#0a2f4a', shallow: '#3b8f98', rough: .5, reflect: .9, lamp: 1,
  exposure: 1.08, saturation: 1.08, contrast: 1.05, warmth: -.01, vignette: .26, bloom: .55, bloomThr: .82, shTint: '#1f5a78', hiTint: '#e8fbff', split: .22,
})
// 雨下来的时候：云开了，光变软变亮，是黎明前最早的那种蓝白
// 坐下来的时候：光从正前上方来，暖一点，四周沉下去
addTod('seabed_sit', { base: 'seabed', light: [188, 50], lightCol: '#ffecd2', lightInt: 2.25, shadowInt: .62, shadowSoft: 4.5, hemiSky: '#5fa2b2', hemiGround: '#3a5a5c', hemiInt: 1.35, warmth: .03, vignette: .38, fogDen: .012, contrast: 1.03, saturation: 1.1 })
addTod('seabed_rain', { base: 'seabed', light: [188, 56], lightCol: '#ffe3c0', lightInt: 2.7, shadowInt: .5, warmth: .075, hiTint: '#ffefd6', shTint: '#3f7f92', hemiSky: '#8fc4d4', hemiGround: '#3f6a70', hemiInt: 2, zenith: '#2c5674', horizon: '#9cc6d2', stars: .1, fog: '#4f8c9a', mist: .4, glow: '#fff0d8', saturation: 1.06, vignette: .16, exposure: 1.12 })

const LOW = .19                                                   // 小马扎的座高。矮，坐下去膝盖才会拱起来，看得出是坐着
const LAKE = 10.6, CZ = -32, R0 = 7.8, JW = 5.5, JZ = Math.sqrt(R0 * R0 - JW * JW)        // R0 小平地的半径；JZ 是路接上平地的地方
const STONE = { x: .9, z: -34.2, a: -.62 }                       // 石骡子的位置与朝向（头朝西南）
const cx = z => 2 * Math.sin((z - CZ) * .082) * ss(-24, -12, z) * (1 - ss(27, 38, z))
const hw = z => 5 + .8 * Math.sin(z * .21 + 1) + ss(20, 40, z) * 1.2
const floorY = (x, z) => Math.max(0, z + 22) * .098
const inside = (x, z, m = 0) => z > CZ + JZ - 1.2 ? Math.abs(x - cx(z)) < hw(z) - m || Math.hypot(x, z - CZ) < R0 - m : Math.hypot(x, z - CZ) < R0 - m

/** 水墙的底边：从左边南头一路往北，绕过平地，再从右边回到南头 */
function wallLine() {
  const L = [], w = hw(CZ + JZ), q = Math.sqrt(R0 * R0 - w * w), j = CZ + q, a0 = Math.atan2(w, q)
  for (let z = 74; z > j; z -= .9) L.push([cx(z) - hw(z), z])
  for (let i = 0, n = 44; i <= n; i++) { const a = a0 + (Math.PI * 2 - 2 * a0) * i / n; L.push([-Math.sin(a) * R0, CZ + Math.cos(a) * R0]) }
  for (let z = Math.ceil(j / .9) * .9; z < 74; z += .9) L.push([cx(z) + hw(z), z])
  let P = L; for (let k = 0; k < 4; k++) P = P.map((p, i) => i && i < P.length - 1 ? [(P[i - 1][0] + p[0] * 2 + P[i + 1][0]) / 4, (P[i - 1][1] + p[1] * 2 + P[i + 1][1]) / 4] : p)
  const out = []; let s = 0
  P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; if (i) s += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); out.push({ x: p[0], z: p[1], nx: dz / l, nz: -dx / l, s }) }) // n 指向水里
  return out
}
function ribbon(line, off, rows, y0, y1) {
  const P = [], N = [], U = [], I = [], w = rows + 1
  line.forEach((p, i) => { for (let j = 0; j <= rows; j++) { const v = j / rows, x = p.x + p.nx * off, z = p.z + p.nz * off, a = y0(x, z, p), y = lerp(a, y1, v); P.push(x, y, z); N.push(p.nx, 0, p.nz); U.push(p.s, y - a, v) } if (i) for (let j = 0; j < rows; j++) { const a = (i - 1) * w + j; I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1) } })
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uvw', new THREE.Float32BufferAttribute(U, 3)); g.setIndex(I); return g
}

/** 走到哪儿了：打输退回来，站在那场戏跟前，不用从头再走 */
const startZ = () => { const f = S.flags; return f.c5_walk2 ? -24.4 : f.c5_walk_phones ? -10.4 : f.c5_walk1 ? 6.6 : 33 }
const def = {
  id: 'seabed', name: '洱海底', sub: '', place: 'haidi', size: [26, 90], center: [0, -4], seed: 7,
  tod: 'seabed', wind: [.5, 0, .5], music: 'seabed', amb: ['under'], noTravel: true, battleBg: 'paper:海',
  camera: { dist: 16.5, pitch: 37, horizon: .25 }, bounds: { x0: -2.2, x1: 2.2, z0: CZ + 1, z1: 33 },
  get spawns() { const z = startZ(); return { default: { x: cx(z), z, face: 'n' } } },
  points: { stone: [STONE.x - .3, STONE.z + 1.6], stone_side: { x: 2.7, z: -30.6, face: 'w' } },
  build(ctx) { return def._build(ctx) },                          // world 会复制一份定义；状态统一挂在 def 上
  _build(ctx) {
    const { eng, scene, kit, env, rng } = ctx, P = kit.place, game = window.game, U = this.U = { uClose: { value: 0 }, uGlow: { value: 1 }, uCalm: { value: 0 }, uPool: { value: S.flags.c5_stone ? 1 : .35 } }
    this.ctx = ctx; this.done = S.flags.c5_rain
    ctx.height((x, z) => floorY(x, z) + (inside(x, z, .6) ? 0 : -.25) + (env.fbm2(x * .5, z * .5, 3, 3) - .5) * .22 * (1 - .7 * ss(3, 0, Math.abs(x - cx(z)))))
    ctx.walkable((x, z) => inside(x, z, 1.05))
    // ── 湿的黑沙。脚下留一条被水冲平的路 ──
    scene.add(env.makeGround({
      size: [58, 112], center: [0, -2], layers: ['sand', 'gravel', 'dirt'], tint: { sand: '#5a5f66', gravel: '#56646c', dirt: '#39424a' }, tile: { sand: 3.4 }, seg: .6, splatRes: 2,
      splat: (x, z) => { const d = Math.abs(x - cx(z)), n = env.fbm2(x * .35, z * .35, 9, 3); return { sand: 1, gravel: ss(1.4, 4.4, d + (n - .5) * 3) * 1.2, dirt: ss(.55, .72, n) * .8 + ss(1.5, .3, d) * .35 } },
    }))
    // ── 焦散：月光穿过水，在地上织网，慢慢地动 ──
    const cg = new THREE.PlaneGeometry(26, 92, 26, 92).rotateX(-Math.PI / 2).translate(0, 0, -2), cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) cp.setY(i, ctx.heightAt(cp.getX(i), cp.getZ(i)) + .045)
    scene.add(mesh(cg, shader({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, u: U, f: `uniform float uGlow,uCalm,uPool;
      void main(){ float c=cau(vW.xz,eTime*(1.-.5*uCalm))+.3*cau(vW.xz*1.8+4.,eTime*1.2); float big=texture2D(tN,vW.xz*.021+eTime*.004).r; float sp=exp(-dot(vW.xz-vec2(.6,-33.),vW.xz-vec2(.6,-33.))*.03); vec2 pq=vW.xz-vec2(${POOL.x.toFixed(2)},${POOL.z.toFixed(2)}); float pr=length(pq*vec2(1.,1.12)), pool=smoothstep(4.3,1.2,pr)*uPool; float a=c*(smoothstep(.30,.68,big)*.8+sp*.7)*uGlow*(1.-.62*uCalm)*(1.-.45*pool); vec3 k=mix(vec3(.10,.50,.52),vec3(.55,.92,.88),c)*a*.27+vec3(.12,.24,.27)*sp*uGlow*.6*(1.-.5*uCalm)+mix(vec3(.10,.20,.22),vec3(.40,.35,.25),smoothstep(3.6,.6,pr))*pool*(.72+.2*cau(vW.xz*1.3,eTime*.5)); k*=1.-smoothstep(24.,60.,vD); gl_FragColor=vec4(k,1.); }`,
    }), { renderOrder: 3, name: 'caustics' }))

    // ── 站着的水 ──
    const line = this.line = wallLine()
    scene.add(mesh(ribbon(line, 9.5, 5, () => -1, LAKE - .1), shader({ side: THREE.DoubleSide, v: 'attribute vec3 uvw; varying vec3 vU;', vm: 'vU=uvw;', u: U, f: `varying vec3 vU; uniform float uGlow;
      void main(){ float h=clamp(vW.y/${LAKE.toFixed(1)},0.,1.); vec3 c=mix(vec3(.004,.030,.048),vec3(.012,.135,.165),smoothstep(0.,.6,h)); c=mix(c,vec3(.05,.36,.40),smoothstep(.45,1.,h));
        float sh=texture2D(tN,vec2(vU.x*.016+h*.05+eTime*.0016,.2)).r*.6+texture2D(tN,vec2(vU.x*.05+h*.12-eTime*.003,.7)).b*.4; c+=vec3(.10,.42,.44)*smoothstep(.46,.74,sh)*h*h*1.1*uGlow;   // 一束束光柱
        float w=texture2D(tN,vec2(vU.x*.03,.4)).r, w2=texture2D(tN,vec2(vU.x*.21+sin(eTime*.5+vU.y)*.004,.1)).b; c*=1.-.72*smoothstep(.02,-.05,h-.10-.34*w*w-.10*w2);                                    // 远处的水草剪影
        gl_FragColor=vec4(c,1.); }` }), { name: 'deep', frustumCulled: false }))
    this.wall = mesh(ribbon(line, 0, 22, (x, z) => floorY(x, z) - .2, LAKE), shader({
      transparent: true, side: THREE.DoubleSide, depthWrite: false, u: U, v: 'attribute vec3 uvw; varying vec3 vU,vN; varying float vB; uniform float uClose,uCalm;',
      vm: `vU=uvw; float s=uvw.x,h=uvw.y,v=uvw.z,t=eTime*(1.-.55*uCalm); float b=.34*sin(s*.55-t*.8+h*.35)+.20*sin(s*1.3+t*1.15-h*.8)+.09*sin(s*3.1-t*2.1+h*2.); b*=.35+.65*smoothstep(0.,.35,v); vB=b;
        transformed-=normal*(b*.55+.5*v*v+uClose*(1.6+3.4*v*v+.8*sin(s*.8+t*3.))); transformed.y-=uClose*v*1.2; float d1=.34*.55*cos(s*.55-t*.8+h*.35)+.26*cos(s*1.3+t*1.15-h*.8); vN=normalize(-normal+vec3(-normal.z,0.,normal.x)*d1*.8+vec3(0.,.25-.3*cos(s*1.3+t*1.15-h*.8),0.));`,
      f: `varying vec3 vU,vN; varying float vB; uniform float uGlow,uClose,uCalm;
      void main(){ float s=vU.x,h=vU.y,v=vU.z,t=eTime; vec2 q=vec2(s,h); vec3 V=normalize(cameraPosition-vW);
        vec3 a=texture2D(tW,q*vec2(.075,.05)+vec2(t*.006,-t*.022)).rgb, b=texture2D(tW,q*vec2(.19,.11)+vec2(-t*.010,-t*.040)+a.xy*.06).rgb, c=texture2D(tW,q*vec2(.47,.30)-vec2(t*.02,t*.05)+b.xy*.08).rgb;
        vec2 n=(a.xy-.5)*.9+(b.xy-.5)*.7+(c.xy-.5)*.45; vec3 T=normalize(vec3(-vN.z,0.,vN.x)); vec3 N=normalize(vN+T*n.x*.9+vec3(0.,n.y*.9,0.));
        float nv=abs(dot(N,V)), F=.05+.95*pow(1.-nv,3.); float hh=clamp(vW.y/${LAKE.toFixed(1)},0.,1.);
        vec3 body=mix(vec3(.010,.085,.105),vec3(.06,.42,.44),hh*hh); vec3 refl=mix(vec3(.02,.12,.17),vec3(.45,.75,.85),smoothstep(-.1,.75,reflect(-V,N).y));
        vec3 col=mix(body,refl,F*.75); float al=mix(.16,.80,F)+.12*hh;
        float cw=cau(q*vec2(1.,.62)+n*.5,t*1.4), cw2=cau(q*vec2(2.1,1.3)-n*.4,t); col+=vec3(.30,.85,.80)*(cw*.50+cw2*.22)*(.16+.84*hh*hh)*uGlow*(1.-.4*uCalm);             // 墙上的光网
        vec3 H=normalize(V+normalize(vec3(.1,.8,-.35))); col+=vec3(.8,.95,1.)*pow(max(0.,dot(N,H)),70.)*.9;                                                        // 月光的亮点
        float fl=texture2D(tN,vec2(s*.35+n.x*.1,h*.05+t*.10)).b*texture2D(tN,vec2(s*.12,h*.03+t*.06)).r; col+=vec3(.5,.85,.9)*smoothstep(.36,.54,fl)*.12*(1.-hh*.4);        // 往上流的水丝
        float ft=texture2D(tN,vec2(s*.22,t*.03)).r*.6+texture2D(tN,vec2(s*.8,h*.5-t*.12)).b*.5; float top=smoothstep(.55+.5*ft,.0,${LAKE.toFixed(1)}-vW.y-uClose*1.2-.12), bot=smoothstep(.30*ft+.12,.0,h-.22); float foam=clamp(top*.9+bot*.30*(1.-.7*uCalm)+uClose*smoothstep(.45,.75,ft+v*.3),0.,1.); col=mix(col,vec3(.78,.93,.96)*(.55+.6*ft),foam); al=max(al,foam*.95);
        al*=mix(mix(.55,.1,step(.01,uClose)),1.,smoothstep(6.,mix(13.,19.,step(.01,uClose)),vD));                                                                                                                       // 贴着镜头的那段水让开，别挡人
        col=envFog(col,vD*.72,vW,vW-cameraPosition); gl_FragColor=vec4(col,al); }`,
    }), { renderOrder: 12, name: 'wall', frustumCulled: false }); scene.add(this.wall)
    // 湖面（在头顶那么高）：只画水墙外面
    const lakeH = (x, z) => inside(x, z, .15) ? LAKE + 6 : LAKE - 6
    scene.add(env.makeWater({ rect: { x: 0, z: -2, w: 60, d: 140 }, level: LAKE, height: lakeH, far: 900, reflect: false, swell: .8, foam: 1, seg: 1.4, res: 4 })); eng.nav.waterLevel = -Infinity
    scene.add(env.makeSky(), env.makeMountains({ y: LAKE - 2, near: -420, height: [16, 92], snow: .5 }), env.makeFarShore({ y: LAKE - .4, z: -300, villages: 5, houses: 10, trees: 140 }))

    // ── 鱼 ──
    this._fish(ctx, line)
    // ── 地上的东西 ──
    this._hats(ctx); this._phones(ctx); this._props(ctx, line); this._stone(ctx, game)
    // ── 光 ──
    for (const [z, x, k] of [[24, 1, .1], [9, -1.5, .13], [-6, 1.5, .15], [-20, -.5, .16]]) eng.fx.godrays({ x: cx(z) + x, z, y: floorY(0, z), h: 13, count: 5, width: 6, tilt: .22, color: '#8fe6e0', intensity: k })
    this.beam = eng.fx.godrays({ x: STONE.x - 1.2, z: STONE.z + .6, y: 0, h: 15, count: 7, width: 5, tilt: .16, color: '#cfeeff', intensity: .22 })
    this.rays = []; scene.traverse(o => { if (o.name === 'godrays') this.rays.push({ u: o.material.uniforms.k, k: o.material.uniforms.k.value, z: o.position.z }) })
    // ── 可以坐下来的地方：月光柱、海菜花 ──
    this.shaft = moonShaft(); this.shaft.k.value = S.flags.c5_stone ? .36 : .2; scene.add(this.shaft.o)
    this.flowers = ottelias({ uCalm: U.uCalm, floor: (x, z) => ctx.heightAt(x, z) - .02, free: (x, z) => Math.hypot(x, z - CZ) < R0 - .7 && !(Math.abs(x + .2) < 1.9 && z > -30.2) && Math.hypot(x - STONE.x - .2, z - STONE.z) > 1.75 && !(x > -3 && x < 2.6 && z > -34.4 && z < -30.6) }); scene.add(this.flowers.o)
    eng.fx.weather('motes', .55, 0)
    // ── 阿奶：全程跟着 ──
    this.anai = tagAlong(ctx, game, { id: 'anai', char: 'anai', opts: { palette: 1 }, name: '阿奶', x: cx(startZ()) + .9, z: startZ() + 1.6, face: 'n', gap: 2.7 }); this.gear = dressAnai(this.anai.char, { phones: !S.flags.c5_stone }); ctx.onUpdate(() => { this.gear.stool.visible = !this.st.visible && !S.flags.c5_stone })
    this.st = stool(); this.st.scale.set(.94, LOW / .3, .94); this.st.visible = false; scene.add(this.st)
    // 触发区
    ctx.trigger({ id: 'phones', x: cx(4), z: 4, w: 14, d: 2 }); ctx.trigger({ id: 'walk2', x: cx(-13), z: -13, w: 14, d: 2 }); ctx.trigger({ id: 'stone', x: 0, z: -27, w: 18, d: 2 })
    // 越走越静：声音一点点闷下去，光一点点收拢
    let q = 0; const off = eng.on?.('unmap', id => { if (id === 'seabed') { game?.audio.setMuffle(0, .6); off?.() } })
    ctx.onUpdate(dt => { if ((q += dt) < .5) return; q = 0; if (S.flags.c5_stone || game?.story.running) return; const k = ss(20, -26, eng.player.z); if (Math.abs(k - (this._mk || 0)) > .04) { this._mk = k; game?.audio.setMuffle(k * .42, 1) } })
  },

  // ───────── 墙里的鱼：沿着水墙游，离墙面有深有浅 ─────────
  _fish(ctx, line) {
    const { eng, scene } = ctx, r = rngOf(19), total = line[line.length - 1].s, at = s => { s = clamp(s, 0, total - .01); let a = 0, b = line.length - 1; while (b - a > 1) { const m = a + b >> 1; line[m].s <= s ? a = m : b = m } const p = line[a], q = line[b], k = (s - p.s) / (q.s - p.s || 1); return { x: lerp(p.x, q.x, k), z: lerp(p.z, q.z, k), nx: lerp(p.nx, q.nx, k), nz: lerp(p.nz, q.nz, k) } }
    this.at = at
    // 一条鱼：身子朝 +X
    const P = [], I = [], C = [], Kx = 12, Kr = 8
    for (let i = 0; i <= Kx; i++) { const u = i / Kx, x = .5 - u, R = .155 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(u, .72) * .93 + .05)), .85) + .012; for (let k = 0; k <= Kr; k++) { const a = k / Kr * 6.283; P.push(x, Math.cos(a) * R * 1.15, Math.sin(a) * R * .55); C.push(Math.cos(a), u, 0) } }
    for (let i = 0; i < Kx; i++) for (let k = 0; k < Kr; k++) { const a = i * (Kr + 1) + k; I.push(a, a + Kr + 1, a + 1, a + 1, a + Kr + 1, a + Kr + 2) }
    const fin = (pts, t) => { const o = P.length / 3; pts.forEach(p => { P.push(...p); C.push(.2, t, 1) }); for (let i = 1; i < pts.length - 1; i++) I.push(o, o + i, o + i + 1) }
    fin([[-.44, 0, 0], [-.70, .17, 0], [-.62, .02, 0], [-.70, -.15, 0]], 1); fin([[.12, .15, 0], [-.05, .27, 0], [-.22, .20, 0], [-.18, .10, 0]], .5); fin([[.18, -.06, .06], [.02, -.17, .16], [-.04, -.10, .10]], .3); fin([[.18, -.06, -.06], [.02, -.17, -.16], [-.04, -.10, -.10]], .3)
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('aC', new THREE.Float32BufferAttribute(C, 3)); geo.setIndex(I); geo.computeVertexNormals()
    const N = 84, im = this.fish = new THREE.InstancedMesh(geo, shader({
      side: THREE.DoubleSide, v: 'attribute vec3 aC,aK; varying vec3 vC,vK,vN; varying float vX;', vm: `vC=aC; vK=aK; vX=position.x; float sp=aK.z; transformed.z+=sin(eTime*(3.+sp*3.)+position.x*5.+aK.y*20.)*.11*smoothstep(.35,-.6,position.x); vN=normalize(mat3(instanceMatrix)*normal);
        { vec3 wp=(instanceMatrix*vec4(transformed,1.)).xyz; float rf=sin(wp.y*2.3+eTime*1.4+wp.z*1.1)*.05+sin(wp.y*5.1-eTime*2.)*.02; transformed.x+=rf; transformed.y+=rf*.6; }`,   // 隔着水看，影子会晃
      f: `varying vec3 vC,vK,vN; varying float vX; void main(){ vec3 a=mix(vec3(.10,.26,.32),vec3(.20,.42,.44),vK.x), belly=vec3(.70,.86,.84); if(vK.x>.86){ a=vec3(.78,.24,.07); belly=vec3(.95,.72,.48); }
        float b=smoothstep(.35,-.55,vC.x); vec3 c=mix(a,belly,b*(1.-vC.z)); float sc=texture2D(tW,vec2(vX*2.6,vC.x*.5)).b; c*=.8+.4*sc; if(vC.z>.5) c=a*1.15;
        float eye=smoothstep(.05,.03,length(vec2(vX-.36,(vC.x-.35)*.12))); c=mix(c,vec3(.02),eye*(1.-vC.z)); c+=vec3(.9)*smoothstep(.018,.008,length(vec2(vX-.367,(vC.x-.45)*.12)))*(1.-vC.z);
        float h=clamp(vW.y/10.,0.,1.); float l=.50+.6*max(0.,vN.y)+.35*h; c*=l*vec3(.75,1.,1.05); c+=vec3(.25,.6,.58)*cau(vW.xy*1.4+vW.z,eTime)*(.2+.8*h)*.9; c=mix(c,vec3(.012,.13,.16),clamp(vK.y*.75,0.,.62)); c=envFog(c,vD*.7,vW,vW-cameraPosition); gl_FragColor=vec4(c,1.); }`,
    }), N)
    const K = new Float32Array(N * 3), F = []
    for (let i = 0; i < N; i++) { // 一群群的：同群的鱼共用路线
      const big = i === 0, sch = i < 52 ? i / 8.7 | 0 : -1, g = rngOf(sch * 7 + 3), solo = sch < 0
      const f = big ? { s: 0, d: 1.5, y: 3, sp: .9, L: 4, big } : solo ? { s: r() * total, d: .9 + r() * 4.5, y: 1.5 + r() * 7, sp: (.35 + r() * .8) * (r() < .5 ? -1 : 1), L: .5 + r() * r() * 1.3 } : { s: g() * total + (r() - .5) * 5, d: 1 + g() * 3 + r() * 1.3, y: 2.5 + g() * 5.5 + (r() - .5) * 1.6, sp: (.8 + g() * .7) * (g() < .5 ? -1 : 1), L: .42 + r() * .2 }
      f.ph = r() * 9; F.push(f); K[i * 3] = big ? .5 : solo && r() < .22 ? .9 : r() * .8; K[i * 3 + 1] = clamp((f.d - .8) / 6); K[i * 3 + 2] = Math.abs(f.sp)
    }
    geo.setAttribute('aK', new THREE.InstancedBufferAttribute(K, 3)); im.frustumCulled = false; im.name = 'fish'; scene.add(im)
    const seat = this.seats = seats(total / 2), lerpA = (a, b, k) => a + (((b - a + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI) * k; this.gather = 0; const aK = geo.attributes.aK
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), whale = this.big = F[0]; whale.s = total * .12; whale.dir = 1; whale.vis = 0
    // 大鱼：默认陪主角走；whale.mode='away' 游开，'near' 贴着墙停住
    const sOf = z => { let b = 0, bd = 1e9; for (const p of line) if (p.x < cx(p.z)) { const d = Math.abs(p.z - z); if (d < bd && p.s < total * .5) { bd = d; b = p.s } } return b }; this.sOf = sOf; whale.s = sOf(startZ() - 9)
    this._upFish = dt => {
      const t = eng.clock.t; dt = Math.min(dt, .05); if (this.gather) this.gt = (this.gt || 0) + dt
      F.forEach((f, i) => {
        let dir = Math.sign(f.sp)
        if (f.big) { const want = this.gather ? total * .5 - 5.2 : f.mode === 'away' ? total * .47 : sOf(eng.player.z - (f.mode === 'near' ? 12 : 9)), d = want - f.s, sp = clamp(d * .5, -2.6, 2.6); f.s += sp * dt; if (Math.abs(sp) > .25) f.dir = Math.sign(sp); dir = f.dir; f.face = lerp(f.face ?? dir, dir, 1 - Math.exp(-dt * 1.6)); f.y = lerp(f.y, floorY(0, line[0].z) * 0 + ctx.heightAt(0, eng.player.z) + (this.gather ? 2.0 : f.mode === 'near' ? 1.9 : 3 + Math.sin(t * .3)), 1 - Math.exp(-dt * .8)); f.d = lerp(f.d, f.mode === 'near' ? 1.5 : 1.7, 1 - Math.exp(-dt)); f.tn = lerp(f.tn || 0, f.mode === 'near' && Math.abs(d) < 5 ? 1 : 0, 1 - Math.exp(-dt * 1.3)) }   /* 停下来的时候侧过身，头朝着他们 */
        else if (this.gather && seat.has(i)) { const w = seat.get(i), d = w.s - f.s, t2 = (this.gt || 0) - w.late; if (t2 > 0) { const sp = clamp(d * .55, -3.4, 3.4); f.s += sp * dt; dir = Math.abs(sp) > .12 ? Math.sign(sp) : f.dir || dir; f.dir = dir; f.d = lerp(f.d, w.d, 1 - Math.exp(-dt * .7)); f.y = lerp(f.y, w.y, 1 - Math.exp(-dt * .8)); f.at = lerp(f.at || 0, Math.abs(d) < 1.1 ? 1 : 0, 1 - Math.exp(-dt * 1.6)) } else f.s += f.sp * dt; if (Math.abs(f.kd - f.d) > .1) { f.kd = f.d; aK.setY(i, clamp((f.d - .8) / 6)); aK.needsUpdate = true } }
        else { f.s += f.sp * dt; if (f.s < 0) f.s += total; if (f.s > total) f.s -= total }
        const p = at(f.s), a = at(f.s + .8 * dir), y = f.y + Math.sin(t * .5 + f.ph) * .25, dd = f.d + Math.sin(t * .23 + f.ph) * .4, yaw = Math.atan2(-(a.z - p.z), a.x - p.x) + (f.big && Math.abs(f.face) < .98 ? (1 - Math.abs(f.face)) * 1.4 : 0) - (f.tn || 0) * .95, face2 = f.at > .01 ? Math.atan2(p.z - POOL.z, POOL.x - p.x) + (i % 2 ? .62 : -.62) + Math.sin(t * .3 + f.ph) * .12 : 0
        v.set(p.x + p.nx * dd, Math.min(LAKE - .5, Math.max(y, ctx.heightAt(p.x, p.z) + f.L * .35)), p.z + p.nz * dd); q.setFromEuler(e.set(0, f.at > .01 ? lerpA(yaw, face2, f.at) : yaw, Math.sin(t * .6 + f.ph) * .08)); im.setMatrixAt(i, M.compose(v, q, sc.setScalar(f.L * (1 + .35 * (f.at || 0)))))
      }); im.instanceMatrix.needsUpdate = true
    }
    ctx.onUpdate(this._upFish)
  },

  // ───────── 几百顶帽子：越往里，朝代越老 ─────────
  _hats(ctx) {
    const { scene, eng } = ctx, r = rngOf(5), L = G.lathe, mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, side: THREE.DoubleSide })
    const cap = (a, b) => lump([[L([[.001, .15], [.09, .135], [.15, .08], [.165, .0]]), a], [G.cyl(.016, .02, .016, 6), b, { p: [0, .15, 0] }], [new THREE.CylinderGeometry(.18, .185, .016, 14, 1, false, -1.05, 2.1), b, { p: [0, .012, .12], s: [1.02, 1, 1.25] }]], mat)
    const K = [
      cap('#c8402f', '#e9dfc8'), cap('#2f5f8f', '#24405f'), cap('#e8e4da', '#7d8a90'),                                                                     // 旅行社小红帽、棒球帽
      lump([[L([[.001, .15], [.1, .145], [.13, .03], [.14, .01], [.36, .02], [.37, .035]]), '#e6cb8a'], [G.cyl(.137, .142, .04, 16), '#3a5d7f', { p: [0, .035, 0] }]], mat),                          // 草帽
      lump([[L([[.001, .13], [.12, .12], [.155, .02], [.17, 0], [.23, .015]]), '#6b665e'], [G.cyl(.158, .162, .03, 14), '#3d3a36', { p: [0, .03, 0] }]], mat),                                        // 毡帽
      lump([[L([[.001, .24], [.06, .2], [.2, .1], [.36, 0]], 18), '#b79a5e'], [L([[.001, .245], [.04, .22]], 8), '#7a6238']], mat),                                                           // 斗笠
      lump([[L([[.001, .17], [.05, .16], [.13, .10], [.15, 0]]), '#2c2a30'], [G.ball(.03, 8), '#b5342a', { p: [0, .19, 0] }], [L([[.153, 0], [.158, .04], [.15, .045]]), '#4a4450']], mat),           // 瓜皮帽
      lump([[G.box(.26, .12, .24), '#25242b', { p: [0, .06, 0] }], [G.box(.2, .12, .13), '#25242b', { p: [0, .17, -.05] }], [G.box(.26, .02, .05), '#33323b', { p: [.25, .09, -.08], r: [0, .15, .12] }], [G.box(.26, .02, .05), '#33323b', { p: [-.25, .09, -.08], r: [0, -.15, -.12] }]], mat), // 幞头
      lump([[L([[.001, .20], [.03, .19], [.05, .13], [.12, .10], [.16, 0]]), '#8c3b34'], [L([[.16, 0], [.172, .03], [.16, .05]]), '#d9a441'], [G.ball(.022, 6), '#d9a441', { p: [0, .205, 0] }]], mat),   // 南诏的头囊
    ], list = K.map(() => []), T = [0, 0, 3, 3, 1, 3, 3, 4, 4, 5, 5, 6, 7, 7, 8]
    for (let z = 31; z > -21; z -= .40) for (const o of [-2.2, 2.2]) {
      if (r() < .06) continue; const x = cx(z) + o + (r() - .5) * 1.15, q = z + (r() - .5) * .2, age = clamp((31 - z) / 50 + (r() - .5) * .22) * (T.length - 1), k = Math.min(K.length - 1, Math.round(lerp(T[age | 0], T[Math.min(T.length - 1, (age | 0) + 1)], age % 1) + (age < 2 ? r() * 3.2 : 0)))
      if (Math.hypot(x - cx(20) - 2.35, q - 20.2) < .6) continue
      list[k].push([x, q, r() * 6.28, (r() - .5) * .3, .92 + r() * .3])
    }
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), c = new THREE.Color(); this.hatMat = mat
    list.forEach((l, k) => { if (!l.length) return; const im = new THREE.InstancedMesh(K[k].geometry, mat, l.length); l.forEach(([x, z, a, tl, s], i) => { im.setMatrixAt(i, M.compose(new THREE.Vector3(x, ctx.heightAt(x, z) + .01, z), Q.setFromEuler(E.set(tl, a, tl * .7)), new THREE.Vector3(s, s, s))); im.setColorAt(i, c.setScalar(.75 + r() * .4)) }); im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); scene.add(im) })
    // 小满的黄帽子，上面有只鸭子
    const y = '#f2c63a', d = this.duck = lump([[L([[.001, .15], [.08, .14], [.145, .09], [.165, 0]]), y], [new THREE.CylinderGeometry(.155, .16, .014, 14, 1, false, -1.05, 2.1), '#e39a2c', { p: [0, .012, .085], s: [1, 1, 1.15] }], [G.ball(.062), '#fbe27a', { p: [0, .185, .0] }], [G.ball(.042), '#fbe27a', { p: [0, .245, .035] }], [G.box(.035, .014, .035), '#e2702c', { p: [0, .238, .082] }], [G.ball(.008, 5), '#1c1a1a', { p: [.022, .257, .068] }], [G.ball(.008, 5), '#1c1a1a', { p: [-.022, .257, .068] }]], mat)
    d.position.set(cx(20) + 2.35, ctx.heightAt(cx(20) + 2.35, 20.2) + .01, 20.2); d.rotation.y = -.5; d.scale.setScalar(1.15); if (!S.flags.c5_walk1) scene.add(d)
  },

  // ───────── 泥里的手机 ─────────
  _phones(ctx) {
    const { scene } = ctx, r = rngOf(8), TX = ['到了没', '到哪了', '还有多久', '快点', '在吗', '到了没', '人呢', '等你', '快点', '到哪了', '还有多久', '速回', '到了没']
    const spots = [[-1.1, 1.6], [.4, .2], [1.9, 1.2], [-2.7, .3], [3.1, -.4], [-1.9, -1.4], [1.2, -1.7], [2.6, -2.6], [-.5, -3], [-3.2, -2.6], [3.6, 2.3], [-3.6, 2.4], [-2, 3.2]]
    const body = new THREE.MeshStandardMaterial({ color: '#1b2027', roughness: .3, metalness: .4 }), g = G.box(.34, .62, .045)
    this.phones = spots.map(([dx, dz], i) => {
      const z = 1 + dz, x = cx(z) + dx, old = i === 1, txt = i === 0 ? '你看，我到洱海了，\n这里真' : old ? '到了没？' : TX[i], o = new THREE.Group()
      const tex = textTex(170, 310, (q, w, h) => { q.fillStyle = old ? '#9db27a' : i % 3 ? '#e9f1f4' : '#dff0ea'; q.fillRect(0, 0, w, h); if (old) { q.fillStyle = '#2b3420'; q.font = `700 40px ${FONT}`; q.textAlign = 'center'; q.fillText('短信 1', w / 2, 74); q.font = `700 44px ${FONT}`; q.fillText(txt, w / 2, 170); return } q.fillStyle = '#7d929c'; q.font = `20px ${FONT}`; q.textAlign = 'center'; q.fillText(['23:58', '03:12', '18:40'][i % 3], w / 2, 34); const L = txt.split('\n'); q.fillStyle = i ? '#fff' : '#b9e6a8'; q.beginPath(); q.roundRect(12, i ? 96 : 150, w - 24, 34 + L.length * 32, 12); q.fill(); q.fillStyle = '#1f2a30'; q.font = `700 ${i ? 34 : 17}px ${FONT}`; q.textAlign = 'left'; L.forEach((s, k) => q.fillText(s, 22, (i ? 142 : 182) + k * 27)); q.fillStyle = 'rgba(60,140,110,.35)'; for (let k = 0; k < 5; k++) { q.beginPath(); q.ellipse(r() * w, h - r() * 60, 5, 40, r() - .5, 0, 7); q.fill() } })
      const m = new THREE.MeshBasicMaterial({ map: tex, fog: false }), s = new THREE.Mesh(G.plane(.29, old ? .3 : .54), m); s.position.set(0, old ? .12 : 0, .025); const b = new THREE.Mesh(g, body); b.castShadow = true; o.add(b, s)
      if (old) for (let k = 0; k < 9; k++) { const key = new THREE.Mesh(G.box(.06, .035, .01), new THREE.MeshStandardMaterial({ color: '#6f7a80' })); key.position.set((k % 3 - 1) * .085, -.09 - (k / 3 | 0) * .06, .026); o.add(key) }
      const gl = glowDot(old ? '#b7d68a' : '#a9dcf0', 1.5, .5); gl.position.z = .12; o.add(gl)
      const sc = 1.12; o.rotation.set(-.42 - r() * .25, (r() - .5) * .7, (r() - .5) * .35); o.scale.setScalar(sc); ctx.add(o, x, z, 0); o.position.y = ctx.heightAt(x, z) + .22
      const ph = { o, m, gl, lit: 0, to: 0, old, i, x, z }; ph.lamp = { x: 0, y: .1, z: .3, color: old ? '#c4e08a' : '#9fdcf2', intensity: 0, range: 3, halo: 0 }; o.userData.lights = [ph.lamp]; ctx.eng._scan?.(o); return ph
    })
    const set = S.flags.c5_walk_phones ? i => i === 1 : i => i < 3; this.phones.forEach((p, i) => { p.lit = p.to = set(i) ? 1 : 0 })
    ctx.onUpdate((dt, t) => { for (const p of this.phones) { p.lit += (p.to - p.lit) * (1 - Math.exp(-dt * 9)); const k = p.lit * (.93 + .07 * Math.sin(t * 9 + p.i)); p.m.color.setScalar(.035 + 1.1 * k); p.gl.material.opacity = .42 * k; const l = ctx.eng.lights.lamps.find(q => q.obj === p.o); if (l) l.intensity = .55 * k } })
  },

  // ───────── 沉船、单车、石柱、水草、水母 ─────────
  _props(ctx, line) {
    const { scene, kit, eng } = ctx, P = kit.place, r = rngOf(31), y = (x, z) => ctx.heightAt(x, z), Q = (o, x, z, a = 0, s = 1, dy = 0) => P(o, x, z, a, y(x, z) + dy, s)
    const big = kit.mergeStatic([
      Q(kit.shipwreck({ len: 6.4, seed: 4 }), cx(12) - 4.1, 12.4, 1.25, .92), Q(kit.seaPillar({ h: 4.2, seed: 2 }), cx(-8) + 3.7, -8.6), Q(kit.seaPillar({ h: 3.6, broken: true, seed: 3 }), cx(-5) - 3.8, -5.2), Q(kit.seaPillar({ h: 3.4, broken: true, seed: 6 }), cx(-17) + 3.6, -17.4),
      Q(kit.seaPillar({ h: 3.8, seed: 8 }), -7.2, CZ - 4.2), Q(kit.seaPillar({ h: 3, broken: true, seed: 9 }), 7.4, CZ - 3.4), Q(kit.stoneLantern({ seed: 3 }), cx(-13) - 3.1, -14.6), Q(kit.bicycle({ style: 'city' }), cx(24) + 3.6, 23.8, .5, 1, -.12),
      ...[[-4.2, 27, .7], [4.3, 16.5, .8], [4.2, 6.6, .9], [-4.3, 2.6, .7], [4.1, -2.4, .75], [-4.1, -10.4, .9], [-4, -20, .8], [-7.9, CZ + 2, 1], [7.8, CZ + 2.6, .9], [-4.6, CZ - 7.6, .9], [4.4, CZ - 7.8, 1.1]].map(([o, z, s], i) => Q(kit.reef({ s, tall: i % 3 === 1, seed: i + 2 }), z > CZ + 8 ? cx(z) + o : o, z, r() * 6)),
      ...[30, 21, 9, -1, -11, -19].map((z, i) => Q(kit.seaBed({ r: 1.6, n: 14, seed: i + 5 }), cx(z) + (i % 2 ? 3.2 : -3.2), z)), Q(kit.shell({ kind: 2, s: 1.7 }), cx(-3) - 2.9, -2.2, .6), Q(kit.shell({ kind: 2, s: 1.4 }), 5.3, CZ + 1.4, 0), Q(kit.shell({ kind: 2, s: 1.3 }), -5.4, CZ - 2.4, .4),
    ]); big.userData.lights.forEach(l => { l.halo = .35; l.intensity *= .8 }); ctx.add(big, 0, 0, 0, 1, { y: 0 })
    // 水草：墙根一溜，墙里也长
    const W = [], W2 = [], Gp = []; line.forEach((p, i) => { if (p.z > 44) return; for (let k = 0; k < 2; k++) { const d = r() < .45 ? -(.35 + r() * .7) : .6 + r() * 4, x = p.x + p.nx * d, z = p.z + p.nz * d; if (r() < .30) (d < 0 ? W : W2).push({ x, y: floorY(x, z) - .2, z, rot: r() * 6, s: d < 0 ? .45 + r() * .45 : .6 + r() * .9 }) } if (i % 5 === 0 && r() < .75) { const d = -(.5 + r() * .9); Gp.push({ x: p.x + p.nx * d, y: y(p.x + p.nx * d, p.z + p.nz * d), z: p.z + p.nz * d, rot: r() * 6, s: .8 + r() * .6 }) } })
    scene.add(kit.instanced(kit.seaweed, W, { variants: 3, args: { h: 1.6 } }), kit.instanced(kit.seaweed, W2, { variants: 2, args: { h: 2.8, n: 5, color: '#2f8f88', color2: '#8fe6cf', glow: .5 }, cast: false }))
    const gp = kit.instanced(kit.glowPlant, Gp, { variants: 2 }); gp.userData.lights = gp.userData.lights.filter((_, i) => i % 3 === 0); ctx.add(gp, 0, 0, 0, 1, { y: 0 })
    // 水母：几只飘在路上方，几只在墙里
    this.jelly = [[-2.6, 19, 3.6, .8], [2.9, 9.5, 4.2, 1], [-2.4, -4, 3.8, .9], [2.6, -14.5, 4, 1.1], [-3, -21, 4.4, .9], [-6.3, CZ - 1.4, 4.2, 1.1], [6.4, CZ - .5, 3.6, .9], [-9, 24, 3, 1.4], [9.4, 1, 3.4, 1.6], [-10, -12, 3, 1.5]].map(([o, z, h, s], i) => { const x = z > CZ + 8 ? cx(z) + o : o, j = kit.jellyfish({ seed: i + 3, s, y: h, drift: .5, color: ['#8fd8ff', '#9ff0dc', '#b7c4ff'][i % 3], color2: ['#f3b6ff', '#8fd8ff', '#ffc6dc'][i % 3] }); ctx.add(j, x, z, 0, 1, { y: floorY(x, z), collide: false }); return j })
    // 互动
    ctx.interact({ id: 'look_zixingche2', x: cx(24) + 3.3, z: 23.6, r: 1.5, label: '看看', name: '共享单车' })
    const jz = [cx(7) - 3, 7.2], ring = lump([[G.torus(.075, .012), '#e8b84a', { p: [.16, .42, 0], r: [1.2, .3, 0] }], [G.ball(.028, 8), '#eaf6ff', { p: [.16, .47, .07] }], [G.torus(.05, .009), '#b9c4c8', { p: [-.16, .36, .02], r: [1.3, 0, .2] }], [G.box(.05, .012, .06), '#b9c4c8', { p: [-.16, .36, .08] }]], new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .7, roughness: .25, emissive: '#6b5a2a', emissiveIntensity: .5 }))
    ctx.add(ring, jz[0], jz[1]); for (const s of [-1, 1]) scene.add(P(kit.seaweed({ h: .85, n: 2, seed: s + 5, glow: .5 }), jz[0] + s * .16, jz[1] - .03, 0, y(...jz), .8)); ctx.interact({ id: 'look_jiezhi', x: jz[0], z: jz[1], r: 1.3, label: '看看', name: '亮晶晶的' })
    const wz = -9.5; ctx.interact({ id: 'look_yuqiang', x: cx(wz) - hw(wz) + .9, z: wz, r: 1.5, label: '看看', verb: '摸摸', name: '水墙', turn: false })
    ctx.interact({ id: 'wreck', x: cx(12) - 2.7, z: 12.2, r: 1.5, label: '翻翻', name: '沉船', once: true })
    // 发呆的石头
    const bz = -17.6, bx = cx(bz) - 2.1; ctx.add(kit.bench({ style: 'stone', len: 1.6 }), bx, bz, Math.PI * .5 * 0); ctx.bench({ id: 'haidi', x: bx, z: bz + .02, face: 's', view: { pull: .45 } })
    // 帽子队伍的尽头：最老那一顶单独供在一块石头上
  },

  // ───────── 石骡子 ─────────
  _stone(ctx, game) {
    const { scene, eng, kit } = ctx, P = kit.place
    const c = this.stone = (eng._mods.chars?.createChar || (() => null))('shiluozi'); if (!c) return
    this.stoneNpc = ctx.npc({ id: 'shiluozi', char: c, x: STONE.x, z: STONE.z, face: STONE.a, solid: false, talk: false, blob: 1.5, idle: 'still' }); c.face('closed', true); c.setTint?.('#a9b8bc', .68)
    ctx.collider({ type: 'circle', x: STONE.x + .25, z: STONE.z - .2, r: 1.05 })
    scene.add(kit.mergeStatic([[-1.8, -.9, .5], [1.9, .4, .42], [1.5, -1.3, .6]].map(([x, z, s], i) => P(kit.rock({ s, seed: i + 4, moss: true }), STONE.x + x, STONE.z + z, i * 2, 0))), P(kit.seaBed({ r: .9, n: 8, seed: 3 }), -3.3, -34.2), P(kit.seaBed({ r: .8, n: 7, seed: 5 }), 3.5, -31.6), P(kit.seaweed({ h: .9, n: 5, seed: 9 }), STONE.x + 2.7, STONE.z + .1))
    ctx.lamp({ x: STONE.x - .9, y: 2.6, z: STONE.z + 2.2, color: '#e4f3ff', intensity: .75, range: 6.5, always: 1, halo: 0, flicker: 0 })
    // 云口：抬头看见的那个圆
    this.mouth = mesh(new THREE.PlaneGeometry(120, 84), shader({
      transparent: true, depthWrite: false, u: this.mu = { k: { value: 1 }, open: { value: 1 }, warm: { value: 0 } }, v: 'varying vec2 vU;', vm: 'vU=(uv-.5)*vec2(120.,84.);', f: `varying vec2 vU; uniform float k,open,warm;
      void main(){ vec2 p=vU; p.y*=1.25; float r=length(p), a=atan(p.y,p.x); float sw=a+eTime*.045+6./(r+4.); vec2 q=vec2(cos(sw),sin(sw))*r; float n=texture2D(tN,q*.020).r*.55+texture2D(tN,q*.052+eTime*.004).r*.28+texture2D(tN,q*.15-eTime*.01).b*.20;
        float Rh=8.5*open; float e=smoothstep(Rh*.82,Rh*1.5,r+(n-.5)*9.); float fade=1.-smoothstep(26.,44.,r+(n-.5)*16.); float d=e*fade*smoothstep(.18,.5,n+.12);
        float rim=exp(-abs(r-Rh*1.15)*.22); vec3 c=mix(vec3(.05,.13,.20),vec3(.34,.52,.62),smoothstep(.3,.75,n)); c+=vec3(.70,.88,1.)*rim*(.35+.7*n); c=mix(c,c*vec3(1.35,1.12,.9)+.08,warm);
        float hole=(1.-e); vec3 sky=mix(vec3(.30,.56,.74),vec3(.92,.97,1.),exp(-r*r*.03)); sky=mix(sky,vec3(1.1,.98,.82),warm*.7); float al=max(d*.96,hole*.85)*k; gl_FragColor=vec4(mix(c,sky,hole),al); }`,
    }), { pos: [0, 25, CZ - 26], renderOrder: 6, name: 'mouth', visible: false }); scene.add(this.mouth)
  },

  on: {
    enter: [{ scene: 'ch5_walk1', if: '!c5_walk1' }],
    trigger: { phones: { scene: 'ch5_walk_phones', if: 'c5_walk1' }, walk2: { scene: 'ch5_walk2', if: 'c5_walk_phones' }, stone: { scene: 'ch5_stone', if: 'c5_walk2' } },
    interact: {
      wreck: async g => { // 沉船里的一坛酒
        if (S.flags.c5_wreck) { g.ui.toast('舱里剩一窝小虾，很礼貌地看着你'); return } S.flags.c5_wreck = 1
        await g.ui.dialog.narrate('船舱里一只小酒坛，泥封还是好的。底下压着一张船家的欠条，墨早就化了。'); await g.ui.dialog.close(); addItem('meizijiu', 1); await g.ui.gotItem('meizijiu', 1)
      },
    },
  },
  // ═════════ 演出 ═════════
  calls: {
    // —— 走 ——
    async big_fish(g) { // 大鱼跟着走一段，看清楚了是谁，又游开了
      const T = stagecraft(g), p = T.eng.player; def.big.mode = 'near'
      T.cam({ x: cx(p.z) - 3.1, y: floorY(0, p.z) + .8, z: p.z - 6.5 }, { dist: fit(9.6, 15), pitch: 24, time: 2.2 }); T.find('xiaoman')?.lookAt({ x: -9, z: p.z - 2 }); p.lookAt({ x: -9, z: p.z - 2.5 })
      await T.wait(3.4); def.big.mode = 'away'; await T.wait(1.6)
    },
    async touch_wall(g) { // 小满把手指头伸进墙里
      const T = stagecraft(g), z = T.eng.player.z - 2.6, x = cx(z) - hw(z) + 1.15, a = hold(g, 'xiaoman'); if (!a) return void T.eng.cam.release(1.6); T.cam({ x: x + 1.5, y: floorY(0, z) + .4, z: z + .5 }, { dist: 9.5, pitch: 26, time: 2 })
      await walk(g, 'xiaoman', x, z); a.face('w'); if (T.fast) return
      hand(g, 'xiaoman'); await T.wait(.55); T.sfx('drip'); for (let i = 0; i < 3; i++) { T.eng.fx.burst('splash', { x: x - .75, y: a.pos.y + .95, z }, { n: 5, scale: .8 }); await T.wait(.28) } await T.wait(.5)
    },
    async hats_show(g) { const T = stagecraft(g), z = T.eng.player.z - 6.5; T.cam({ x: cx(z), z }, { dist: 13, time: 2.6 }); await T.wait(1.6) },
    async duck_hat(g) { // 她低着头一路找过去
      const T = stagecraft(g), a = hold(g, 'xiaoman'), p = T.eng.player, d = def.duck; if (!a || !d.parent) return
      T.eng.cam.release(1.8); a.lookAt(d.position); const go = walk(g, 'xiaoman', d.position.x - .55, d.position.z + .35, { direct: true }); if (!T.fast) a.pathSpeed = 3.1; a.char?.look?.({ x: d.position.x, y: d.position.y - 1, z: d.position.z })
      p.moveTo(cx(23.4), 23.4, { speed: 2.2 }); await go; a.char?.look?.(null); a.lookAt(d.position)
      if (!T.fast) { a.play('pickup', {}); await T.wait(.75) } T.sfx('item'); d.parent.remove(d); d.position.set(0, .02, -.05); d.rotation.set(-1.45, 0, 0); d.scale.setScalar(.95); a.char?.attach?.('back', d); if (!T.fast) { T.eng.fx.burst('star', { x: a.x, y: a.pos.y + 1.2, z: a.z }, { n: 6 }); a.play('cheer', {}) } await T.wait(.5); a.lookAt(p)
    },
    async phones_look(g, i = 0) { const T = stagecraft(g), p = def.phones[+i], a = T.eng.player; +i === 0 && hold(g, 'xiaoman')?.moveTo(p.x + 1, p.z + .55).then(() => T.find('xiaoman')?.lookAt(p.o.position)); a.moveTo(p.x - .75, p.z + .75).then(() => { a.lookAt(p.o.position); +i === 0 && a.play('kneel', { loop: true }) }); T.cam({ x: p.x + .1, y: ctxY(p), z: p.z + .2 }, { dist: 7.6, pitch: 34, time: 1.8 }); await T.wait(1.9) },
    async phones_wave(g) { // 一部接一部，亮了一地
      const T = stagecraft(g); T.eng.player.unhold(); T.eng.cam.release(2); T.eng.fx.weather('ash', .25, 3)
      for (const p of [...def.phones].sort((a, b) => b.z - a.z)) { p.to = 1; if (!T.fast) T.sfx('phone_buzz', { vol: .5, rate: .9 + Math.random() * .3 }); await T.wait(.17) } await T.wait(.4)
    },
    async phones_dim(g) { const T = stagecraft(g); T.eng.fx.weather('ash', 0, 2); for (const p of def.phones) if (!p.old) { p.to = 0; await T.wait(.16) } const o = def.phones[1]; T.cam({ x: o.x, y: ctxY(o), z: o.z + .2 }, { dist: 7.6, pitch: 34, time: 1.8 }); await T.wait(1) },
    async phones_reply(g) { const T = stagecraft(g), o = def.phones[1], p = T.eng.player; await walk(g, 'zhouyi', o.x - .7, o.z + .6); p.lookAt(o.o.position); p.play('kneel', { loop: true }); await T.wait(.9); T.sfx('phone_send'); await T.wait(.5) },
    phones_leave(g) { const T = stagecraft(g); T.eng.player.unhold(); T.eng.cam.release(2.4) },
    async anai_rest(g) { // 小马扎打开，坐下歇脚
      const T = stagecraft(g), a = def.anai, p = T.eng.player; a.stay = false; const x = p.x + 1.5, z = p.z + .5; await walk(g, 'anai', x, z); a.face(-.35); def.st.position.set(x, T.eng.nav.heightAt(x, z), z - .04); def.st.visible = true; T.sfx('cloth'); a.play('sit', { loop: true, seat: LOW }); hold(g, 'xiaoman')?.lookAt(a); p.lookAt(a); T.cam({ x: x - .7, z }, { dist: 10.5, time: 2 }); await T.wait(1.2)
    },
    anai_up(g) { def.st.visible = false; def.anai.unhold(); g.eng.cam.release(1.6) },

    // —— 石骡子 ——
    async stone_gather(g) {
      const T = stagecraft(g); g.audio.setMuffle(.12, 2); hold(g, 'xiaoman'); T.eng.player.moveTo(-1.7, -32.4, { speed: 1.9 }).then(() => T.eng.player.lookAt(STONE)); def.anai.moveTo(-2.5, -31.5, { speed: 1.7 }).then(() => def.anai.lookAt(STONE))
      T.wait(.8).then(() => shot(T, -.2, -33.1, 3.9, { min: 7, time: 3.2, pitch: 27, horizon: .17 }))
      await walk(g, 'xiaoman', -.62, -33.2); const a = T.find('xiaoman'); a?.lookAt({ x: STONE.x - .3, z: STONE.z + .4 }); await T.wait(.5); if (!T.fast) hand(g, 'xiaoman'); def.stone?.glow?.(.5, 1.6); T.sfx('rest', { vol: .3 }); await T.wait(1.5); def.stone?.glow?.(.12, 3)
    },
    async look_up(g) { // 抬头：镜头顺着水墙升上去，看见那个圆口子
      const T = stagecraft(g), up = { x: 0, y: 16, z: -38 }; for (const id of ['zhouyi', 'xiaoman', 'anai']) { const a = T.find(id); a?.unhold?.(); a?.face('n'); a?.char?.look?.(up) }
      def.mouth.visible = true; def.mu.k.value = 0; const c = T.cam({ x: 0, y: 14.5, z: -31 }, { dist: 21, pitch: 7, horizon: .001, time: 4.2 }); await T.tween(2.4, k => { def.mu.k.value = k }); await c
    },
    async look_down(g) { // 喊不应。回到底下这几个人身上
      const T = stagecraft(g), a = def.anai; T.wait(2.4).then(() => { a.play('nod', {}); T.sfx('switch', { vol: .3 }); def.gear.phones.visible = false }); for (const id of ['zhouyi', 'xiaoman']) T.find(id)?.face(.5); if (a.want !== undefined) a.face(.7); T.tween(2, k => { def.mu.k.value = 1 - k }).then(() => { def.mouth.visible = false }); await shot(T, -1.5, -32.3, 3.1, { min: 5.6, time: 2.6, pitch: 21, horizon: .2 })
    },
    async boss_descend(g) { // 山那么高的纸人，从云里垂下来，两只手撑着水
      const T = stagecraft(g), { scene } = def.ctx, src = art.paper('zaishidianjin', 'idle'); def.giant?.removeFromParent(); for (const id of ['zhouyi', 'xiaoman', 'anai']) { const a = T.find(id); a?.face('n'); a?.char?.look?.({ x: 0, y: 16, z: -38 }) }
      const t = new THREE.CanvasTexture(src); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const H = 27, W = H * src.width / src.height
      const m = def.giant = mesh(new THREE.PlaneGeometry(W, H, 16, 16).translate(0, H / 2, 0), shader({ side: THREE.DoubleSide, transparent: true, u: { map: { value: t }, uA: def.ga = { value: 1 }, uY: { value: 0 } }, v: 'varying vec2 vU;', vm: 'vU=uv; transformed.z+=sin(uv.x*4.+eTime*.9)*.5+sin(uv.y*3.-eTime*.7)*.6; transformed.x+=sin(eTime*13.)*.03*uv.y;', f: 'varying vec2 vU; uniform sampler2D map; uniform float uA; void main(){ vec4 c=texture2D(map,vU); if(c.a<.4) discard; float n=texture2D(tN,vU*2.).r; if(n<1.-uA*1.02) discard; float l=.42+.5*smoothstep(0.,1.,vU.y); gl_FragColor=vec4(c.rgb*l*vec3(.86,.97,1.05)+vec3(1.,.8,.5)*smoothstep(.06,0.,n-(1.-uA*1.02))*step(uA,.99),1.); }' }), { renderOrder: 7, frustumCulled: false })
      scene.add(m); m.position.set(3, 34, CZ - 13.5); T.sfx('gust'); T.eng.fx.weather('ash', .5, 2)
      const c = T.cam({ x: 0, y: 5.6, z: -32.4 }, { dist: 29, pitch: 11, horizon: .001, time: 3.6 }); await T.wait(.8); await T.tween(4.4, k => { m.position.y = lerp(34, -6, k); def.U.uClose.value = -.12 * k }, x => 1 - Math.pow(1 - x, 2.4)); await c; T.sfx('stone_crack'); await T.wait(.9)
    },

    // —— 坐下 ——
    // 站位：小满、周逸在左，阿奶在中，阿云落在右；身后是石骡子。整群人宽 4 米，竖屏也装得下
    sit_place(g) { // 三个人都坐着，谁也没有看上面
      collect('benches', 'haidi')                                    // 这底下一辈子只来一回：路上那块石头没坐也不要紧，这一坐就算
      const T = stagecraft(g), e = T.eng; e.fx.weather('ash', 0, .1); e.fx.weather('motes', .7, 1); def.U.uClose.value = 0; def.mouth.visible = false; g.audio.setMuffle(0, 2); if (def.giant) { def.giant.removeFromParent(); def.giant = null }
      const put = (id, x, z, f, anim, seat) => { const a = hold(g, id); if (!a) return; a.char?.look?.(null); a.char?.face?.('normal'); a.teleport(x, z, f); a._keep = true; a.play(anim, { loop: true, fade: 0, seat }) }
      put('xiaoman', -2.0, -32.55, .62, 'sitGround'); put('zhouyi', -1.18, -32.0, .42, 'sitGround'); put('anai', -.22, -32.35, .1, 'sit', LOW); def.st.visible = true; def.st.position.set(-.22, 0, -32.39); def.st.rotation.y = .1
      // 光：上面那束慢慢亮起来；别的光柱退下去，水也静下来
      if (!T.fast) e.setTimeOfDay('seabed_sit', 9); T.tween(9, k => { def.shaft.k.value = lerp(.2, .36, k); def.U.uPool.value = lerp(.35, 1, k); def.U.uCalm.value = .7 * k; for (const r of def.rays) r.u.value = r.k * lerp(1, r.z > -26 ? 0 : .45, k) })
      T.cut({ x: -1.0, y: .1, z: -31.8 }, { dist: fit(4.6, 8.6), pitch: 26, horizon: .19 }); T.cam({ x: -.85, y: .1, z: -31.9 }, { dist: fit(3.7, 6.6), pitch: 23, horizon: .19, time: 14 })
      T.wait(4).then(() => { def.gather = 1 })                       // 鱼一条一条地围过来
    },
    async fish_look(g) { // 小满发现有鱼在看，跟它对看
      const T = stagecraft(g), a = T.find('xiaoman'), p = T.find('zhouyi'); if (T.fast) return; a?.char?.look?.({ x: -4.5, y: 2, z: -39 }); await T.wait(1.5); p?.char?.look?.({ x: -4, y: 2, z: -39 }); await T.wait(1.4); a?.char?.look?.(null); await T.wait(.4); p?.char?.look?.(null)
    },
    async ayun_lands(g) { // 很轻，脚尖先着地，两只手还举着
      const T = stagecraft(g), a = T.find('ayun'); if (!a) return; const c = a.char; a.teleport(.98, -32.0, -.5); a._keep = true; a.solid = a.on = false; c.setGlow?.('#dff0ff', .16); c.setOpacity?.(.0); c.face('closed'); def.hL = def.hR = 1; def.grip = def.lean = def.wipe = 0; seaHook(c); a.setIdle('umbrella'); a.play('umbrella', { loop: true })
      const gl = glowDot('#cfe8ff', 5, .0); a.obj.add(gl); gl.position.y = .9
      c.setOpacity?.(1, T.fast ? 0 : 2.2); T.cam({ x: -.5, y: .5, z: -32.1 }, { dist: fit(4.3, 7.4), pitch: 18, horizon: .3, time: 2.6 }); T.wait(3.4).then(() => T.cam({ x: -.5, y: .1, z: -32.0 }, { dist: fit(4.2, 6.9), pitch: 22, horizon: .2, time: 2.8 }))
      def.fall = 1; await T.tween(5.6, k => { def.fall = 1 - ss(.86, 1, k); a.yOff = 6.6 * (1 - k) * (1 - k * .15); a.x = .98 + Math.sin(k * 5) * .3 * (1 - k); gl.material.opacity = .4 * (1 - k * .8); c.obj.rotation.x = .10 * (1 - k) }, x => 1 - Math.pow(1 - x, 2.2)); a.yOff = 0; def.fall = 0; T.eng.fx.burst('ring', { x: a.x, y: .06, z: a.z }, { n: 2, scale: 2.4, spread: .02 }); T.sfx('drip'); c.face('tired'); def.halo = gl
      for (const id of ['zhouyi', 'xiaoman', 'anai']) T.find(id)?.char?.look?.(c)
      if (!T.fast) { c.look?.({ x: -9, y: 3, z: -30 }); await T.wait(1.5); c.look?.({ x: 11, y: 3, z: -30 }); await T.wait(1.5) } c.look?.(null)
    },
    ayun_eyes_stool(g) { const T = stagecraft(g); T.find('ayun')?.char?.look?.({ x: def.st.position.x, y: .1, z: def.st.position.z }) },
    async stool_over(g) { // 阿奶起来，把小马扎往她那边挪了挪，拍两下
      const T = stagecraft(g), a = def.anai, x1 = .82, z1 = -32.32; a.char?.look?.(null); a.play('idle', { loop: true, fade: .5 }); shot(T, .1, -32.1, 3.3, { min: 5.6, time: 2.6, pitch: 21 }); await T.wait(.7); const x0 = def.st.position.x, z0 = def.st.position.z
      a.moveTo(.16, -32.62, { direct: true, speed: .8 }); await T.tween(1.5, k => { def.st.position.set(lerp(x0, x1, k), 0, lerp(z0, z1, k)); def.st.rotation.y = lerp(.1, -.1, k) }); T.sfx('step_wood'); await T.wait(.25); a.lookAt(def.st.position); T.find('ayun')?.char?.look?.({ x: x1, y: .2, z: z1 }); await T.wait(.3)
      hand(g, 'anai', 'none', 3, 'keep'); for (let i = 0; i < 2; i++) { if (!T.fast) a.play('give', { speed: 1.6 }); await T.wait(.3); T.sfx('cloth', { vol: .5 }); await T.wait(.42) } a.play('idle', { loop: true })
    },
    async ayun_sits(g) { // 一千二百年，头一回坐下。先回头看一眼上面，再慢慢坐下去
      const T = stagecraft(g), a = T.find('ayun'); if (!a) return; const c = a.char; if (!T.fast) { c.look?.({ x: 1.4, y: 14, z: -28 }); await T.wait(1.6); c.look?.({ x: .82, y: .1, z: -32.3 }); await T.wait(1) } c.look?.(null); a.lookAt({ x: .2, z: -29 })
      a.moveTo(.82, -32.26, { direct: true, speed: .4 }).then(() => a.face(-.42)); await T.wait(.9); a.stop(); a.x = .82; a.z = -32.26; a.face(-.42); await T.wait(.3); a.play('sit', { loop: true, fade: 1.5, seat: LOW }); T.tween(2.6, k => { def.hL = def.hR = 1 - k * .5 }); c.face('normal'); await T.wait(1.9)
    },
    hands_down(g) { // 看了半天，左手，右手。手一放下去，周围的花苞开了（和字幕一起走，不等）
      const T = stagecraft(g), a = T.find('ayun'), h = def.hL; if (!a) return; a.char?.look?.({ x: .8, y: .12, z: -31.4 }); shot(T, .78, -32.1, 2.1, { min: 4.3, time: 2.8, pitch: 20 })
      ;(async () => { await T.wait(2.3); await T.tween(1.5, k => { def.hL = h * (1 - k) }); T.sfx('rest', { vol: .3 }); await T.wait(.35); await T.tween(1.5, k => { def.hR = h * (1 - k) }); T.sfx('rest', { vol: .3 }); await T.wait(.9); a.char?.look?.(null); T.tween(7, k => { def.flowers.uBloom.value = k }, x => x) })(); return T.wait(.9)
    },
    async water_still(g) { // 水没有合上：退开看一眼，花开了一圈，鱼还在
      const T = stagecraft(g); await shot(T, -.3, -32.2, 5.2, { min: 9.2, time: 4.2, pitch: 19, horizon: .27 })
    },
    async letter_give(g) { const T = stagecraft(g), a = def.anai, y = T.find('ayun'); a.moveTo(.12, -32.25, { direct: true, speed: .6 }).then(() => a.lookAt(y)); shot(T, .42, -32.15, 2.7, { min: 4.8, time: 2.6, pitch: 20 }); await T.wait(.9); a.lookAt(y); a.char?.look?.(null); a.play('give', { loop: false, speed: .5 }); y?.char?.look?.(a.char); await T.wait(1.9) },
    letter_hold(g) { const T = stagecraft(g), y = T.find('ayun'); if (y) paperIn(y, true); y?.char?.look?.({ x: .7, y: .5, z: -31.6 }); def.read = 1; def.anai.moveTo(-.62, -32.85, { direct: true, speed: .6 }).then(() => { def.anai.face(.55); def.anai.play('idle', { loop: true }) }); shot(T, .72, -32.15, 2.2, { min: 4.3, time: 3, pitch: 19 }) },
    async ear_drip(g, n = 1) { // 石头耳朵尖上，一滴水
      const T = stagecraft(g), e = def.earTip(), y = T.find('ayun'); def.stone?.glow?.(.42, .8); const d = def._drop ||= mesh(G.ball(.04, 10), new THREE.MeshBasicMaterial({ color: '#f2fbff', fog: false })); def.ctx.scene.add(d); d.visible = true
      if (+n === 1) { shot(T, .45, -32.9, 2.8, { min: 5, time: 1.8, pitch: 18 }); y?.face(-.85); await T.wait(1) } else if (+n === 2) shot(T, e.x + .15, e.z + .5, 1.9, { min: 3.7, time: 1.6, pitch: 16 }); else shot(T, .5, -32.6, 2.5, { min: 4.6, time: 2.2, pitch: 18 })
      y?.char?.look?.({ x: e.x, y: e.y, z: e.z }); d.scale.setScalar(.01); await T.tween(1.1, k => { d.position.set(e.x, e.y - .02 - k * .06, e.z); d.scale.set(.5 + .5 * k, .4 + 1.1 * k, .5 + .5 * k) }); await T.tween(.46, k => { d.position.y = e.y - .08 - k * (e.y - .1) }, x => x * x); d.visible = false; T.sfx('drip'); T.eng.fx.burst('ring', { x: e.x, y: .06, z: e.z }, { n: 1, scale: 1.8, spread: .01 }); T.eng.fx.burst('splash', { x: e.x, y: .08, z: e.z }, { n: 6, scale: .7 }); def.stone?.glow?.(.18, 2.4)
      T.wait(+n === 3 ? .7 : 1.5).then(() => { y?.char?.look?.(null); y?.face(-.38) })          // 看一眼，再转回来：说话的时候要看得见她的脸
    },
    async ayun_cry(g) { // 她笑了，又哭了，拿袖子擦。坐着哭，不站起来
      const T = stagecraft(g), a = T.find('ayun'), c = a?.char; if (!a) return; paperIn(a, false); def.read = 0; c.look?.(null); a.face(-.15); shot(T, .8, -32.15, 1.2, { min: 3, time: 2.4, pitch: 14, y: .3 }); c.face('smile'); await T.wait(1.9); c.face('moved'); await T.wait(1.6)
      T.tween(1, k => { def.wipe = k }); T.wait(6.5).then(() => T.tween(1.2, k => { def.wipe = 1 - k })); return T.wait(.8)
    },
    async ayun_scold(g) { // 转过去，对着石头，捶两下空气
      const T = stagecraft(g), a = T.find('ayun'); if (!a) return; def.wipe = 0; a.char?.look?.(null); a.face(-.95); a.char?.look?.(null); a.char?.face('angry'); shot(T, .4, -32.9, 2.7, { min: 4.9, time: 1.1, pitch: 19 }); await T.wait(.5)
      ;(async () => { for (let i = 0; i < 3 && !T.fast; i++) { await T.tween(.13, k => { def.hL = def.hR = .8 * k }); await T.tween(.16, k => { def.hL = def.hR = .8 * (1 - k) }) } def.hL = def.hR = 0 })()
    },
    anai_told(g) { const T = stagecraft(g); T.find('ayun')?.char?.look?.(def.anai.char); shot(T, .3, -32.5, 2.6, { min: 4.8, time: 1.6, pitch: 19 }) },
    async xiaoman_bury(g) { // 小满把脸埋进膝盖里；阿云慢慢转回来
      const T = stagecraft(g), a = T.find('xiaoman'), y = T.find('ayun'); if (a) { bowHook(a.char); a.char?.look?.(null); a.char?.face?.('cry'); T.tween(1.6, k => { a.char._bow = k }) } T.wait(1.2).then(() => { y?.face(-.2); y?.char?.look?.(null); y?.char?.face('normal') }); shot(T, -1.55, -32.2, 2.2, { min: 4.3, time: 2, pitch: 18 }); await T.wait(1.4)
    },
    async zhouyi_pen(g) { // 周逸挪过去，蹲下，递笔。手有点抖
      const T = stagecraft(g), p = T.find('zhouyi'), y = T.find('ayun'); if (!p) return; shot(T, .3, -32.0, 2.7, { min: 4.8, time: 2.4, pitch: 19 }); p.char?.look?.(null); if (T.fast) p.teleport(-.02, -32.02, 1.7); else { await Promise.race([p.moveTo(-.02, -32.02, { direct: true, speed: 1.1 }), T.wait(3)]); p.stop() } p.lookAt(y); p._keep = true; p.play('kneel', { loop: true, fade: .5 }); y?.char?.look?.(p.char); await T.wait(.7); y?.face(-.75); reachHook(p.char); T.tween(.9, k => { p.char._reach = k })
    },

    // —— 下罢 ——
    /** 通用镜头：全景 / 两个人 / 阿云和石头 / 她的脸 */
    look_at(g, w = 'all', t = 2.4) { const T = stagecraft(g), V = { all: [-.12, -32.7, 4.8, 7.2, 21], two: [-1.5, -32.25, 2.3, 4.5, 18], her: [1.25, -33.1, 2.4, 4.5, 18], wide: [.1, -31.6, 6.4, 10, 25], face: [1.45, -33.15, 1.7, 3.7, 16], sit: [.75, -32.15, 2.2, 4.3, 19] }[w]; shot(T, V[0], V[1], V[2], { min: V[3], pitch: V[4], time: +t }); if (w === 'two' || w === 'all') { const m = T.find('xiaoman'), p = T.find('zhouyi'), k = w === 'two'; m?.face(k ? .3 : .8); p?.face(k ? .5 : 1.0) } },   // 拍他俩的时候身子转过来，要看得见脸
    async ayun_to_stone(g) { // 把小马扎搬到石骡子旁边，背靠着它坐下，腿伸直
      const T = stagecraft(g), a = T.find('ayun'), p = T.find('zhouyi'), m = T.find('xiaoman'), n = def.anai; if (!a) return; if (p?.char) p.char._reach = 0; paperIn(a, false); def.read = 0; a.char.face('normal'); a.char.look?.(null); a.play('idle', { loop: true, fade: .6 }); shot(T, .3, -32.7, 4.2, { min: 6.8, time: 2.6, pitch: 21 }); await T.wait(.6); def.st.visible = false
      p?.moveTo(-.95, -32.05, { direct: true, speed: 1 }).then(() => { p.face(1.05); p._keep = true; p.play('sitGround', { loop: true, fade: .6 }); p.char.look?.(a.char) }); if (m) { T.tween(1.4, k => { m.char._bow = 1 - k }); m.face(.8); m.char.look?.(a.char); m.char.face('sad') } n.moveTo(-1.6, -33.35, { direct: true, speed: .8 }).then(() => { n.face(.85); n.play('idle', { loop: true }); n.char?.look?.(a.char) })
      await a.moveTo(SEAT.x - .12, SEAT.z + .62, { direct: true, speed: 1.0 }); def.st.position.set(SEAT.x, 0, SEAT.z); def.st.rotation.y = SEAT.a; def.st.visible = true; T.sfx('step_wood'); a.face(SEAT.a); await T.wait(.5); await Promise.race([a.moveTo(SEAT.x, SEAT.z + .03, { direct: true, speed: .7 }), T.wait(1.6)]); a.stop(); a.x = SEAT.x; a.z = SEAT.z + .03; a.face(SEAT.a); a._keep = true; a.play('sit', { loop: true, fade: 1.3, seat: LOW }); def.lean = 0; T.tween(2.2, k => { def.lean = .55 * k }); await T.wait(1.8)
    },
    async umbrella_close(g) { // 全剧第一次收伞。慢。伞一直在她手上：右手握柄，左手摸摸伞骨，再把伞面一点点捋下来，横放在腿上
      const T = stagecraft(g), a = T.find('ayun'), c = a?.char; if (!a) return; const u = def.umb ||= umbrellaOf(c), U = def.uh = { c, k: 0, dir: UMB.look.clone(), from: null, slide: 0, l: 0, lap: 0, on: true }, b = c.rig?.i?.umbrella; def.ctx.scene.add(u); u.visible = true
      shot(T, 1.5, -33.1, 1.75, { min: 3.8, pitch: 16, time: 2.2 }); if (b?.node) { b.node.updateWorldMatrix(true, false); U.from = { p: new THREE.Vector3().setFromMatrixPosition(b.node.matrixWorld), q: b.node.getWorldQuaternion(new THREE.Quaternion()) } }
      u.userData.set(1); if (T.fast) { U.k = U.lap = U.l = U.slide = 1; u.userData.set(0); c.prop?.('umbrella', false, 0); return }
      c.prop?.('umbrella', false); c.rig.i.umbrella.show = 0; c.look?.({ x: a.x + 1, y: 1.25, z: a.z + 1.1 })
      await T.tween(2.1, k => { U.k = k }); T.tween(.9, k => { U.l = k }); await T.wait(1.0); for (let i = 0; i < 2; i++) { await T.tween(.5, k => { U.slide = -.10 * Math.sin(k * 3.14) }) } await T.wait(.5)
      T.sfx('umbrella', { vol: .7 }); await T.tween(3, k => { U.slide = k; u.userData.set(1 - ss(.08, 1, k)) }); await T.wait(.5); c.face('content'); await T.tween(1.7, k => { U.lap = k }); c.look?.(null)
    },
    async first_drop(g) { // 第一滴，落在周逸的手背上
      const T = stagecraft(g), p = T.find('zhouyi'), c = p?.char; if (!p || T.fast) return; reachHook(c); c._palm = 1; p.face(.45); await shot(T, -.85, -31.95, 1.7, { min: 3.6, pitch: 19, time: 1.8 }); await T.tween(.8, k => { c._reach = k }); const h = new THREE.Vector3(); c.rig?.i?.handR?.node?.getWorldPosition(h); const d = def._drop ||= mesh(G.ball(.04, 10), new THREE.MeshBasicMaterial({ color: '#f2fbff', fog: false })); def.ctx.scene.add(d); d.visible = true; d.scale.set(.7, 1.5, .7)
      await T.tween(.7, k => { d.position.set(h.x, h.y + .04 + 3.4 * (1 - k), h.z) }, x => x * x); d.visible = false; T.sfx('drip'); T.eng.fx.burst('splash', { x: h.x, y: h.y + .05, z: h.z }, { n: 5, scale: .6 }); c.look?.({ x: h.x, y: h.y, z: h.z }); await T.wait(.5)
    },
    palms(g) { // 都把手伸出来接。小满仰着脸
      const T = stagecraft(g), m = T.find('xiaoman'), p = T.find('zhouyi'); m?.char?.look?.({ x: -1, y: 9, z: -30 }); m?.char?.face?.('wet'); p?.char?.face?.('quiet'); p?.char?.look?.(T.find('ayun')?.char || null); if (p?.char) T.wait(2).then(() => T.tween(1, k => { p.char._reach = 1 - k }))
    },
    async ayun_elbow(g) { // 往后靠了靠，靠不舒服，拿胳膊肘顶了一下石头
      const T = stagecraft(g), a = T.find('ayun'); if (!a || T.fast) return; def.elb = 0; shot(T, 1.15, -33.2, 2.5, { min: 4.6, pitch: 18, time: 1.6 }); await T.tween(.9, k => { def.lean = .55 + .3 * k }); await T.tween(.5, k => { def.lean = .85 - .45 * k }); a.char?.face?.('deadpan'); await T.wait(.35)
      for (let i = 0; i < 2; i++) { await T.tween(.16, k => { def.elb = k }); T.sfx('step_stone', { vol: .5 }); T.eng.fx.burst('dust', { x: STONE.x + .5, y: .6, z: STONE.z + .5 }, { n: 2 }); await T.tween(.22, k => { def.elb = 1 - k }) }
    },
    async stone_nudge(g) { // 停一下。它把身子往里挪了挪；她重新靠上去，这回舒服了
      const T = stagecraft(g), n = def.stoneNpc, s = def.stone; if (!s) return; await T.wait(1.1); n.setIdle('idle'); s.look?.({ x: SEAT.x + .1, y: 1, z: SEAT.z + .5 }); s.face('smile'); s.glow?.(.6, 2.4); T.sfx('stone_crack', { vol: .22, rate: .55 }); T.eng.fx.burst('dust', { x: n.x - .3, y: .1, z: n.z + .7 }, { n: 5 })
      const x = n.x, z = n.z; await T.tween(2.1, k => { n.x = x - .42 * k; n.z = z - .10 * k; n.sync?.(0) }); await T.wait(.3); const a = T.find('ayun'); a?.char?.face('smile'); const ax = a?.x, sx = def.st.position.x; await T.tween(1.8, k => { def.lean = lerp(.4, 1, k); if (a) { a.x = ax - .34 * k; def.st.position.x = sx - .34 * k; a.sync?.(0) } }); a?.char?.look?.({ x: -.6, y: 1.0, z: -31.4 })
    },
    async ayun_rain(g) { // 从衣角开始，整个人一起慢慢淡成雨。她闭着眼笑，靠着石头，手搭在膝上
      const T = stagecraft(g), a = T.find('ayun'), c = a?.char, e = T.eng, st = def.stone; if (!a) return
      const ang = SEAT.a, sn = Math.sin(ang), cs = Math.cos(ang), rb = rainBody({ n: 560, dur: 11.5, up: 6.2, scatter: 7, body: r => { const legs = r() < .34, h = legs ? r() * .3 : .25 + r() * .95, q = legs ? .1 + r() * .6 : (r() - .5) * .3 - .10, w = (r() - .5) * (legs ? .42 : h > .85 ? .42 : .5); return [a.x + w * cs + q * sn, h, a.z - w * sn + q * cs, clamp(.12 + (legs ? h * .3 : h * .5))] } })
      def.ctx.scene.add(rb); e._scan(rb); rb.userData.start(); c.setGlow?.('#dff0ff', .06); c.face('content'); c.look?.({ x: -.6, y: 1.0, z: -31.4 }); def.lean = 1; def.grip = 0; st?.glow?.(.78, 7); st?.play?.('nuzzle', { loop: true }); shot(T, 1.05, -33.25, 2.3, { min: 4.4, pitch: 17, time: 3 }); T.wait(5.6).then(() => shot(T, .45, -32.9, 4.4, { min: 7.4, pitch: 19, horizon: .24, time: 9 }))
      if (!T.fast) e.setTimeOfDay('seabed_rain', 12); T.tween(10, k => { def.U.uCalm.value = lerp(.7, 1, k); def.U.uGlow.value = 1 + .25 * k; def.shaft.k.value = lerp(.36, .78, k); def.shaft.warm.value = k }); if (def.halo) { const h0 = def.halo.material.opacity; T.tween(10, k => { def.halo.material.opacity = h0 * (1 - k) + .16 * Math.sin(k * 3.14) }) }
      def.ctx.lamp({ x: a.x + .3, y: 2.4, z: a.z + 1.7, color: '#ffe9cc', intensity: 0, range: 7, always: 1, halo: 0, flicker: 0 }); const L = e.lights.lamps[e.lights.lamps.length - 1]; T.tween(11, k => { L.intensity = .16 * Math.sin(Math.min(1, k * 1.15) * 3.14) + .14 * k })
      const u = def.umb; let p = null; const Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, SEAT.a + .5, -1.545, 'YXZ'))
      const gone = T.wait(2.2).then(() => T.tween(9.2, k => c.setRain?.(k), x => x)).then(() => { a.visible = false; a.obj.visible = false })
      const fall = T.wait(8.6).then(() => { if (!u) return; if (def.uh) def.uh.on = false; p = { x: u.position.x, y: u.position.y, z: u.position.z, q: u.quaternion.clone() }; return T.tween(1.8, k => { u.position.set(lerp(p.x, def.st.position.x - .42 * Math.cos(SEAT.a + .5), k), lerp(p.y, LOW + .045, k), lerp(p.z, def.st.position.z + .42 * Math.sin(SEAT.a + .5), k)); u.quaternion.slerpQuaternions(p.q, Q, k) }) }); if (T.fast) await Promise.all([gone, fall])
    },
    rain_close(g) { const T = stagecraft(g); shot(T, SEAT.x - .45, SEAT.z + .5, 2.5, { min: 4.6, pitch: 22, horizon: .16, time: 5 }) }, // 小马扎空了，上面放着一把伞
    rain_wide(g) { const T = stagecraft(g); for (const id of ['zhouyi', 'xiaoman']) { const a = T.find(id); if (a?.char) { a.char._reach = 0; a.char._bow = 0; a.char.look?.({ x: 0, y: 5, z: -24 }); a.char.face?.(id === 'xiaoman' ? 'wet' : 'quiet') } } shot(T, -.2, -32.3, 4.4, { min: 7.2, pitch: 22, time: 1.4 }) },
    async sea_closes(g) { // 喜剧：三个人跑，水合过来，一条小船从墙上冲下来
      const T = stagecraft(g), e = T.eng, sc = def.ctx.scene, U = def.U.uClose; e.setTimeOfDay('seabed_rain', 0); if (T.fast) { def.stoneNpc?.unhold?.(); return }
      const mk = e._mods.chars.createChar, b = def.ctx.kit.fishingBoat({ len: 4.6, canopy: false, seed: 3, bob: false }), sy = mk('duansanye'), co = mk('cormorant'); sy.obj.position.set(0, .2, -.9); sy.play('work', { loop: true }); co.obj.position.set(0, .5, 1.75); co.obj.scale.setScalar(1.25); co.play('spread', { loop: true }); b.add(sy.obj, co.obj); b.visible = false; sc.add(b); e._scan(b); const up = e.onUpdate(dt => { if (!b.parent) return up(); sy.update(dt); co.update(dt) })
      e.cam.pullBack(0, .7); e.cam.release(.9); const run = [['zhouyi', -.7, -19.2, 0], ['xiaoman', -1.5, -18.5, .12], ['anai', .3, -20.2, .3]]; for (const id of ['zhouyi', 'xiaoman', 'anai']) { const a = T.find(id); a?.unhold?.(); a?.char?.face('surprised') } def.anai.free = true
      await T.wait(.25); const legs = run.map(([id, x, z, d]) => T.wait(d).then(() => T.find(id)?.moveTo(x, z, { run: true, direct: true, speed: id === 'anai' ? 5.4 : 5 })))
      T.tween(5, k => { U.value = .17 * k }); T.sfx('splash'); let n = 0; const sp = e.onUpdate(dt => { if ((n += dt) < .07 || !b.parent) return; n = 0; const z = e.player.z - 3 + Math.random() * 6, sd = Math.random() < .5 ? -1 : 1; e.fx.burst('splash', { x: cx(z) + sd * (hw(z) - .4 - U.value * 2), y: floorY(0, z) + Math.random() * 2.4, z }, { n: 6, scale: 2.2, speed: 1.6 }) })
      await T.wait(1); b.visible = true; T.sfx('oar'); const A = new THREE.Vector3(-6.5, LAKE + .6, -30), B = new THREE.Vector3(-2.5, 8.5, -24), C = new THREE.Vector3(1.05, .62, -17.6), v = new THREE.Vector3()
      await T.tween(1.9, k => { const i = 1 - k; v.set(0, 0, 0).addScaledVector(A, i * i).addScaledVector(B, 2 * i * k).addScaledVector(C, k * k); b.position.copy(v); b.rotation.set(.75 * Math.sqrt(i) + .1 * Math.sin(k * 14) * k, -.55, 0, 'YXZ'); if (Math.random() < .7) e.fx.burst('splash', { x: v.x + 1.6, y: v.y, z: v.z }, { n: 5, scale: 2, speed: 1.5 }) }, x => x * x * (1.6 - .6 * x)); T.sfx('splash'); T.sfx('cormorant')
      for (let i = 0; i < 5; i++) e.fx.burst('splash', { x: 1.4 + (i - 2) * .8, y: .5, z: -16.6 }, { n: 12, scale: 2.6, speed: 2 }); T.tween(8, k => { b.position.y = .62 + .05 * Math.sin(k * 40); b.rotation.z = .03 * Math.sin(k * 33) }); await Promise.race([Promise.all(legs), T.wait(1.2)]); for (const [id] of run) T.find(id)?.lookAt(b.position); T.wait(9).then(sp)
    },
  },
}
/** 阿云在石骡子旁边坐的位置：背靠着它的左肋，脸朝镜头 */
const walk = async (g, id, x, z, o = {}) => { const a = hold(g, id); if (!a) return; if (g.opts.fast) return a.teleport(x, z); let t = 0; const T = stagecraft(g); await Promise.race([a.moveTo(x, z, o), T.wait(8)]); if (Math.hypot(a.x - x, a.z - z) > .7) a.teleport(x, z) }
const SEAT = { x: STONE.x + .74, z: STONE.z + .74, a: .42 }
const ctxY = p => def.ctx.heightAt(p.x, p.z) + .15
/** 让 w 米宽的一排人刚好装进画面需要的镜头距离（竖屏自动退远），min 是横屏时的下限。公式跟 engine/camera.js 的 _apply 一致 */
const fit = (w, min = 5) => { const e = def.ctx.eng, asp = (e.w || innerWidth) / (e.h || innerHeight), t = clamp((1.45 - asp) / .95), tn = Math.tan((30 + 17 * t) * Math.PI / 360), k = Math.min(1.42, Math.max(1 + .1 * t, lerp(0, 8, t) / (2 * tn * asp) / def.camera.dist)); return Math.max(min, w / (2 * tn * asp * k)) }
/** 推到 (x,z)，画面里装得下 w 米 */
const shot = (T, x, z, w, { min, pitch = 20, horizon = .16, time = 2, y = .1 } = {}) => T.cam({ x, y, z }, { dist: fit(w, min), pitch, horizon, time })
const setHand = (P, s, T, k, w = 4, g = 20, pole = [1, -.3, -.3]) => { P['k' + s] = lerp(P['k' + s], 1, k); T.forEach((v, i) => { const n = 't' + s + 'xyz'[i]; P[n] = lerp(P[n], v, k) }); pole.forEach((v, i) => { const n = 'p' + s + 'xyz'[i]; P[n] = lerp(P[n], v, k) }); P['w' + s + 'x'] = lerp(P['w' + s + 'x'], w, k); P['g' + s] = lerp(P['g' + s], g, k) }
/** 叠在任何动作上面的手和背：举着推海 / 握伞 / 看信 / 擦泪 / 胳膊肘 / 背靠石头 */
function seaHook(c) {
  if (c._sea) return; c._sea = 1; const h = c.hook, p0 = c.postSolve
  c.hook = (P, dt, cl) => {
    h?.(P, dt, cl); const t = c.t, gp = clamp(def.grip || 0), q = def.lean || 0, w = def.wipe || 0, rd = c._rd = lerp(c._rd || 0, def.read ? 1 : 0, 1 - Math.exp(-dt * 3))
    for (const s of ['L', 'R']) { const u = clamp(def['h' + s] || 0); if (u > .01) setHand(P, s, [.165, lerp(-.02, .215, u) + Math.sin(t * 17) * .0025 * u, .12], u, -52, 4) }
    const fa = def.fall || 0; if (fa > .01) { P.fLp += 44 * fa; P.fRp += 34 * fa; P.fLy -= .045 * fa; P.fRy += .02 * fa; P.fRz -= .03 * fa; P.fLz += .02 * fa } // 飘着的时候脚尖垂下来，从裙边露出来
    if (rd > .01) { for (const s of ['L', 'R']) setHand(P, s, [.085, -.105, .235], rd, 14, 58, [1, -.6, -.3]); P.nx += 6 * rd; P.dx += 7 * rd }
    if (gp > .01) { setHand(P, 'L', [.02, .045, .205], gp, 6, 62); setHand(P, 'R', [.03, -.015, .205], gp, 6, 62) }
    if (w > .01) { const n = Math.sin(t * 2.6), up = ss(.15, .75, Math.sin(t * .95)); setHand(P, 'L', [lerp(.05, .135 + .012 * n, up), lerp(-.12, .375 + .006 * n, up), lerp(.17, .20, up)], w, 34, 46, [1, -.75, .1]); P.dx += 7 * w; P.dz += 5 * w * up; P.nx += 4 * w; P.cx += 3 * w + Math.abs(Math.sin(t * 2.1)) * 1.4 * w } // 抬左边袖子擦眼角，右手还打着伞
    if (q > .01) { P.sx -= 11 * q; P.cx -= 7 * q; P.nx += 3 * q; P.dx += 9 * q; P.dz += 11 * q; P.dy -= 8 * q; P.fLz = lerp(P.fLz, .40, q); P.fRz = lerp(P.fRz, .375, q); P.fLy = P.fRy = 0; if (gp < .5) { setHand(P, 'L', [.07, -.150, .150], q * (1 - gp), 24, 12); setHand(P, 'R', [.055, -.155, .135], q * (1 - gp), 24, 12) } }
    if (def.elb) { P.cy -= 16 * def.elb; P.sx -= 5 * def.elb; setHand(P, 'R', [.17, -.02, .04], def.elb, 0, 50, [1, .1, -1]) }
    const U = def.uh; if (U?.on && U.c === c) { const k = U.k, l = U.lap, bz = Math.sin(t * 1.4) * .003
      setHand(P, 'R', [lerp(.045, .150, l), lerp(.000 + bz, -.150, l), lerp(.205, .125, l)], k, 4, 70, [1, -.7, -.3])
      if (U.l > .01 && U.grip) { const d = lerp(lerp(.50, .27, clamp(U.slide)) - Math.min(0, U.slide) * -.6, .34, l), q = U.grip(d); setHand(P, 'L', q, U.l, 4, 66, [1, -.6, -.2]) } }
  }
  c.postSolve = (P, dt, cl) => { p0?.(P, dt, cl); const U = def.uh; if (U?.on && U.c === c) umbFollow(U, c) }
}
/** 伞跟着右手：握点在右掌心，伞柄朝 look（端详时）/ lap（横在腿上）。左手沿着伞柄捋 */
const UMB = { look: new THREE.Vector3(.60, .66, .46).normalize(), lap: new THREE.Vector3(.93, .02, .36).normalize(), up: new THREE.Vector3(0, 1, 0), v: new THREE.Vector3(), w: new THREE.Vector3(), q: new THREE.Quaternion(), q2: new THREE.Quaternion(), m: new THREE.Vector3() }
function umbFollow(U, c) {
  const u = def.umb, I = c.rig.i, H = I.handR, ch = I.chest, off = I.umbrella.off, d = UMB.v.copy(UMB.look).lerp(UMB.lap, U.lap).normalize(), M = c.inner.matrixWorld; c.inner.updateWorldMatrix(true, false)
  const gp = UMB.w.copy(off).applyQuaternion(H.mq).add(H.mp), dm = d.clone(), g0 = gp.clone(); U.grip = k => { const p = g0.clone().addScaledVector(dm, k).sub(ch.mp).applyQuaternion(ch.mq.clone().invert()); return [p.x, p.y, p.z] }
  const wq = c.inner.getWorldQuaternion(UMB.q2), q = UMB.q.setFromUnitVectors(UMB.up, d).premultiply(wq), p = gp.applyMatrix4(M), e = U.k
  if (U.from && e < 1) { u.position.lerpVectors(U.from.p, p, e); u.quaternion.slerpQuaternions(U.from.q, q, e) } else { u.position.copy(p); u.quaternion.copy(q) }
}
/** 她手里那张石纹纸：跟着两只手走 */
function paperIn(a, on) {
  const p = def.sheet ||= (() => { const m = mesh(new THREE.PlaneGeometry(.25, .30, 4, 5), new THREE.MeshStandardMaterial({ color: '#c3ccc7', roughness: .9, side: THREE.DoubleSide, emissive: '#8c9894', emissiveIntensity: .62 })), q = m.geometry.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, -.05 * (q.getX(i) / .15) ** 2 + .02 * Math.sin(q.getY(i) * 14)); m.geometry.computeVertexNormals(); m.castShadow = true; m.rotation.set(.50, 0, 0); const L = new THREE.Vector3(), R = new THREE.Vector3(); m.userData.update = () => { const I = m.parent?.parent && m.userData.c?.rig?.i; if (!I) return; I.handL.node.getWorldPosition(L); I.handR.node.getWorldPosition(R); L.add(R).multiplyScalar(.5); m.parent.worldToLocal(L); m.position.set(L.x, L.y + .045, L.z + .045) }; def.ctx.onUpdate(() => m.visible && m.userData.update()); return m })()
  p.userData.c = a.char; if (on) { a.obj.add(p); p.scale.setScalar(.01); p.visible = true; stagecraft(window.game).tween(.6, k => p.scale.setScalar(Math.max(.01, k))) } else p.visible = false
}
/** 小满把脸埋进膝盖：_bow 0..1 */
function bowHook(c) { if (!c || c._bh) return; c._bh = 1; const h = c.hook; c.hook = (P, dt, cl) => { h?.(P, dt, cl); const k = c._bow || 0; if (k > .01) { const b = Math.abs(Math.sin(c.t * 3.3)); P.sx += (16 + b) * k; P.cx += (20 + 2 * b) * k; P.nx += 16 * k; P.dx += 34 * k; for (const s of ['L', 'R']) setHand(P, s, [.02, .06, .235], k, 10, 40, [1, -.1, -.1]) } } }
/** 周逸伸出一只手（递笔 / 接雨）：_reach 0..1，_palm=手心朝下摊开 */
function reachHook(c) { if (!c || c._rh) return; c._rh = 1; const h = c.hook; c.hook = (P, dt, cl) => { h?.(P, dt, cl); const k = c._reach || 0; if (k > .01) { const j = c._palm ? 0 : Math.sin(c.t * 21) * .004 + Math.sin(c.t * 34) * .002; setHand(P, 'R', c._palm ? [.09, .05, .27] : [.02, .02 + j, .30], k, c._palm ? 10 : 0, c._palm ? 4 : 46, [1, -.8, -.2]) } } }
def.earTip = () => { const b = def.stone?.rig?.i?.earL?.node, n = def.stoneNpc, a = n.angle; if (b) { b.updateWorldMatrix(true, false); const v = new THREE.Vector3(0, .26, 0).applyMatrix4(b.matrixWorld); return { x: v.x, y: v.y, z: v.z + .06 } } return { x: n.x + Math.sin(a) * .62 + .18, y: 1.38, z: n.z + Math.cos(a) * .62 } }
export default def
export { STONE, SEAT, CZ, cx, hw, floorY, LAKE }
