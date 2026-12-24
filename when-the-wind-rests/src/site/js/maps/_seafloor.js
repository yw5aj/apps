// 海底尽头那块"可以坐下来的地方"：一束落在正中的月光、一圈海菜花、围过来看的鱼。只被 seabed.js 用。
import { THREE, lerp, clamp, ss, shader, mesh, rngOf } from './_lake.js'

export const POOL = { x: -.1, z: -32.5 }                          // 月光落点（也是大家坐的圆心）

/** 月光柱：一圈软边的光筒，从云口一直落到沙地上。返回 {o,k}，k.value 是亮度 */
export function moonShaft() {
  const k = { value: 0 }, warm = { value: 0 }, g = new THREE.CylinderGeometry(1.2, 2.9, 15, 48, 1, true).translate(.9, 7.5, 0)
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + p.getY(i) * .10)      // 微微斜着下来
  const m = shader({
    transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending, u: { k, warm }, v: 'varying vec2 vU; varying vec3 vN;', vm: 'vU=uv; vN=normal;',
    f: `varying vec2 vU; varying vec3 vN; uniform float k,warm;
      void main(){ vec3 V=normalize(vW-cameraPosition); float nv=abs(dot(normalize(vN.xz),normalize(V.xz))); float a=pow(nv,2.2);
        float s=texture2D(tN,vec2(vU.x*3.+eTime*.006,vU.y*.12-eTime*.004)).r*.6+texture2D(tN,vec2(vU.x*9.-eTime*.01,.4)).b*.4;
        a*=(.55+.75*s)*smoothstep(0.,.10,vU.y)*smoothstep(1.,.35,vU.y);
        vec3 c=mix(vec3(.34,.66,.74),vec3(.95,.90,.74),smoothstep(.30,.0,vU.y)*.4*(1.-.6*warm)+warm*.62*smoothstep(.16,.75,vU.y)); gl_FragColor=vec4(c*a*k,1.); }`,
  })
  return { o: mesh(g, m, { pos: [POOL.x - 1.4, 0, POOL.z - .4], renderOrder: 5, name: 'moonShaft', frustumCulled: false }), k, warm }
}

/** 一圈海菜花。uBloom 0 是花苞，1 是全开；uCalm 越大越不摇。floor(x,z)->y，free(x,z)->能不能种 */
export function ottelias({ floor, free, uCalm }) {
  const P = [], C = [], K = [], I = []
  const v = (p, c, k) => { P.push(...p); C.push(...c); K.push(...k); return P.length / 3 - 1 }
  const G = [.16, .40, .30], G2 = [.34, .58, .34], W = [1, 1, .97], W2 = [.86, .93, .96], Y = [1, .78, .22]
  for (let j = 0; j < 5; j++) { const y = j / 4; v([-.012, y, 0], G, [0, 0, 0]); v([.012, y, 0], G2, [0, 0, 0]); if (j) I.push(j * 2 - 2, j * 2 - 1, j * 2, j * 2, j * 2 - 1, j * 2 + 1) }   // 茎
  for (let l = 0; l < 4; l++) { const a = l * 1.57 + .4, L = .62 - l * .06, b = P.length / 3; for (let j = 0; j < 5; j++) { const t = j / 4, r = .05 + L * .55 * t, y = L * Math.sin(t * 1.9) * .75, w = .035 * Math.sin(Math.min(1, t + .22) * 3.14); for (const s of [-1, 1]) v([Math.cos(a) * r - Math.sin(a) * w * s, y, Math.sin(a) * r + Math.cos(a) * w * s], j < 2 ? G : G2, [0, 0, 0]); if (j) { const o = b + j * 2; I.push(o - 2, o - 1, o, o, o - 1, o + 1) } } }     // 叶
  for (let q = 0; q < 3; q++) { const b = P.length / 3, dir = q * 2.094; for (let j = 0; j <= 4; j++) for (let s = -1; s <= 1; s++) { const t = j / 4, w = .085 * Math.pow(Math.sin(Math.min(1, t * .86 + .10) * 3.14), .7); v([s * w, t * .15, 0], j === 0 ? Y : s ? W2 : W, [1, dir, t]) } for (let j = 0; j < 4; j++) for (let s = 0; s < 2; s++) { const o = b + j * 3 + s; I.push(o, o + 1, o + 3, o + 3, o + 1, o + 4) } }   // 三片花瓣
  { const b = P.length / 3; for (let i = 0; i < 6; i++) { const a = i * 1.047; v([Math.cos(a) * .024, .018, Math.sin(a) * .024], Y, [2, 0, 0]) } v([0, .04, 0], Y, [2, 0, 0]); for (let i = 0; i < 6; i++) I.push(b + i, b + 6, b + (i + 1) % 6) }                                 // 花心
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aC', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I)
  const r = rngOf(12), A = [], B = []; let n = 0
  for (let t = 0; t < 900 && n < 120; t++) { const a = r() * 6.283, d = 2.9 + Math.pow(r(), .8) * 4.2, x = POOL.x + Math.cos(a) * d, z = POOL.z + Math.sin(a) * d * .92; if (!free(x, z) || Math.sin(t * 12.3 + a * 5) < -.35) continue; A.push(x, floor(x, z), z, r() * 6.283); B.push(.22 + r() * .34, .85 + r() * .55, r(), d); n++ }
  g.setAttribute('a', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('b', new THREE.InstancedBufferAttribute(new Float32Array(B), 4)); g.instanceCount = n
  const uBloom = { value: 0 }, m = shader({
    side: THREE.DoubleSide, u: { uBloom, uCalm }, v: 'attribute vec3 aC,aK; attribute vec4 a,b; uniform float uBloom,uCalm; varying vec3 vC; varying float vL,vF;',
    vm: `float H=b.x, sz=b.y, op=clamp(uBloom*2.2-(b.w-2.9)*.22-b.z*.35,0.,1.); op=op*op*(3.-2.*op); float hh; vec3 q=position;
      if(aK.x<.5){ hh=q.y; q.y*=H; q.xz*=sz; }
      else { hh=1.; q*=sz; if(aK.x<1.5){ float th=mix(.10,1.18+.18*sin(aK.y*3.+b.z*9.),op), cu=th+aK.z*aK.z*.35*op, l=q.y, w=q.x*mix(.45,1.,op); q=vec3(w,cos(cu)*l,sin(cu)*l); float c=cos(aK.y),s=sin(aK.y); q.xz=vec2(c*q.x+s*q.z,-s*q.x+c*q.z); } else q*=mix(.3,1.,op); q.y+=H; }
      float c=cos(a.w),s=sin(a.w); q.xz=vec2(c*q.x+s*q.z,-s*q.x+c*q.z);
      float sw=(1.-.62*uCalm)*hh*hh; q.x+=sin(eTime*.9+a.x*.8+a.z*.5)*.085*sw; q.z+=cos(eTime*.7+a.x*.6)*.05*sw;
      transformed=q+a.xyz; vC=aC; vL=hh; vF=aK.x;`,
    f: `varying vec3 vC; varying float vL,vF; void main(){ float d=length(vW.xz-vec2(${POOL.x.toFixed(2)},${POOL.z.toFixed(2)})); float near=exp(-d*d*.045);
      vec3 l=eAmb*1.15+eLightCol*.20+vec3(.42,.38,.28)*near; vec3 c=vC*l*(.45+.55*vL); if(vF>.5) c+=vC*vec3(.13,.17,.18); c=envFog(c,vD*.7,vW,vW-cameraPosition); gl_FragColor=vec4(c,1.); }`,
  })
  return { o: mesh(g, m, { frustumCulled: false, name: 'ottelias' }), uBloom, n }
}

/** 鱼围过来看：给墙里的鱼排座位。north=水墙正北那一点的弧长；返回第 i 条鱼的位置 {s,d,y,L} 或 null */
export function seats(north) {
  const r = rngOf(77), out = new Map()
  for (let i = 1; i <= 30; i++) { const row = i % 3, k = (i * .618) % 1; out.set(i, { s: north + (k - .5) * 15 + (r() - .5) * .4, d: .5 + r() * .35, y: 1.0 + row * .85 + r() * .4, late: r() * 6, tilt: (r() - .5) * .3 }) }
  return out
}
export { lerp, clamp, ss }
