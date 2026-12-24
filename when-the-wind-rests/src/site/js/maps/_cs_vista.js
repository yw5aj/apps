// 苍山上看出去的远景：脚下的坝子（田、村子、古城）、整个洱海、左手边一路排过去的苍山。
// 坐标：站的地方 y≈0，坝子和湖在 y=LOW。注意：主角北边 8 米内的弯折区里不要放太低的东西（弯曲半径约 24 米）。
import * as THREE from 'three'
import { ENV_GLSL, noiseTex, rngOf } from '../engine/globals.js'
import { lerp, clamp, ss } from './_ch3.js'

export const LOW = -12

/** 把 makeMountains 的山按画面左右位置重新捏：fn(横向正切 tx, 层号, x) -> 高度倍率 */
export function sculpt(root, fn) {
  root.children.forEach(m => {
    if (!m.name.startsWith('ridge')) return; const i = +m.name.slice(5), P = m.geometry.attributes.position, z = -m.position.z
    for (let k = 0; k < P.count; k++) { const x = P.getX(k) + m.position.x, f = fn(x / z, i, x); P.setY(k, P.getY(k) > 0 ? P.getY(k) * f - (f < .05 ? 1.2 : 0) : P.getY(k)) }
    P.needsUpdate = true; m.geometry.computeVertexNormals()
  }); return root
}

/** 坝子：一张大地，着色器里画田块；z 从 near 到湖岸 */
function plain(shore) {
  const xs = [], zs = []; for (let i = 0; i <= 80; i++) xs.push((i / 80 - .5) * 520); for (let i = 0; i <= 34; i++) zs.push(lerp(-26, -140, i / 34))
  const P = [], I = []; for (const z of zs) for (const x of xs) { const d = z - shore(x); P.push(x, LOW - .9 + ss(-4, 3, d) * 1.05 + ss(10, 90, d) * 3.2, z) }
  const w = xs.length; for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i; I.push(a, a + 1, a + w, a + 1, a + w + 1, a + w) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I)
  const m = new THREE.ShaderMaterial({
    uniforms: { tN: { value: noiseTex() } }, side: THREE.DoubleSide, vertexShader: '#include <common>\nvarying vec3 vW; varying float vD; void main(){ vec3 transformed=position;\n#include <project_vertex>\nvW=envWorld; vD=-mvPosition.z; }',
    fragmentShader: ENV_GLSL + `uniform sampler2D tN; varying vec3 vW; varying float vD; float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); }
      void main(){ vec2 p=vW.xz; vec4 n=texture2D(tN,p/90.), n2=texture2D(tN,p/19.);
        // 田块：错缝的长方格，一块一个颜色
        vec2 q=mat2(.97,.24,-.24,.97)*p*vec2(.16,.22)+n.rg*.7; float row=floor(q.y); q.x+=h1(vec2(row,3.))*3.; vec2 id=vec2(floor(q.x),row), f=fract(q); float r=h1(id), r2=h1(id+7.);
        vec3 c=r<.3?vec3(.30,.38,.12):r<.52?vec3(.52,.47,.17):r<.7?vec3(.20,.32,.13):r<.86?vec3(.42,.36,.20):vec3(.60,.52,.20); c*=.8+.4*r2; c*=.86+.28*step(.5,fract(f.y*4.+r));
        float e=min(min(f.x,1.-f.x)*6.2,min(f.y,1.-f.y)*4.5); c=mix(c*.55,c,smoothstep(.05,.28,e)); c=mix(c,vec3(.13,.21,.10),smoothstep(.5,.68,n.r+n2.r*.22-.1)*.85);
        float road=smoothstep(.22,.08,abs(p.x-22.-sin(p.y*.03)*9.)-.12)*.7+smoothstep(.2,.08,abs(p.y+96.+sin(p.x*.02)*6.)-.12)*.7; c=mix(c,vec3(.62,.58,.50),min(road,.8));
        c*=eAmb*2.4+eLightCol*(.30*max(.2,eLightDir.y+.25)); c=envFog(c,vD*.62,vW,vW-cameraPosition); gl_FragColor=vec4(c,1.); }`,
  }); const o = new THREE.Mesh(g, m); o.name = 'plain'; o.frustumCulled = false; return o
}

/** 坝子上的房子（小白盒子+灰瓦）和树团；夜里亮窗 */
function towns(shore, seed = 5) {
  const r = rngOf(seed), H = [], T = [], L = [], root = new THREE.Group(), hy = (x, z) => LOW - .9 + ss(-4, 3, z - shore(x)) * 1.05 + ss(10, 90, z - shore(x)) * 3.2
  const town = (cx, cz, w, d, n, grid) => { for (let i = 0; i < n; i++) { let x = cx + (r() - .5) * w * (grid ? 1 : .6 + r() * .8), z = cz + (r() - .5) * d; if (grid) { x = Math.round(x / 2.1) * 2.1 + (r() - .5) * .5; z = Math.round(z / 1.9) * 1.9 + (r() - .5) * .4 } if (z - shore(x) < 1.5) continue; H.push([x, hy(x, z), z, (r() < .6 ? 0 : 1.571) + (r() - .5) * .2, 1.1 + r() * .8, .75 + r() * .45, .95 + r() * .5]); if (r() < .7) L.push([x, hy(x, z) + .5, z + .7, r()]) } }
  town(20, -78, 30, 18, 190, true); town(-30, -96, 18, 10, 34); town(52, -90, 22, 10, 48); town(86, -84, 24, 10, 42); town(-2, -98, 18, 6, 30); town(-62, -98, 22, 12, 30); town(120, -92, 28, 10, 32); town(-10, -58, 12, 7, 14); town(56, -60, 18, 9, 22)
  for (let i = 0; i < 320; i++) { const x = (r() - .5) * 360, z = lerp(-34, -122, Math.pow(r(), .8)); if (z - shore(x) < 1) continue; T.push([x, hy(x, z), z, r() * 6, .55 + r() * .75]) }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), C = new THREE.Vector3(), col = new THREE.Color()
  const inst = (geo, color, list, sc, tint) => { const im = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color }), list.length); list.forEach((q, i) => { M.compose(V.set(q[0], q[1], q[2]), Q.setFromAxisAngle(Y, q[3]), C.set(...sc(q))); im.setMatrixAt(i, M); if (tint) im.setColorAt(i, col.set(tint(i))) }); im.frustumCulled = false; im.userData.cull = true; root.add(im); return im }
  const roof = new THREE.BufferGeometry(), a = .6, b = .62; roof.setAttribute('position', new THREE.Float32BufferAttribute([-a, 0, b, a, 0, b, a, .55, 0, -a, 0, b, a, .55, 0, -a, .55, 0, a, 0, -b, -a, 0, -b, -a, .55, 0, a, 0, -b, -a, .55, 0, a, .55, 0], 3)); roof.computeVertexNormals()
  inst(new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), '#f2ece0', H, q => [q[4], q[5], q[6]]); H.forEach(q => { q[1] += q[5] }); inst(roof, '#5d6870', H, q => [q[4], .9, q[6]], i => i % 9 ? '#fff' : '#d8b8a0')
  const tree = new THREE.IcosahedronGeometry(.8, 1).scale(1, .95, 1).translate(0, .6, 0); inst(tree, '#4c6a35', T, q => [q[4], q[4] * 1.15, q[4]], i => ['#fff', '#cfe0a0', '#b8c8a8', '#e8d890'][i % 4])
  // 灯：夜里一粒一粒的
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(L.flatMap(l => l.slice(0, 3)), 3)); g.setAttribute('r', new THREE.Float32BufferAttribute(L.map(l => l[3]), 1))
  const pt = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { px: { value: 1 } }, vertexShader: '#include <common>\nattribute float r; varying float vR; uniform float px; void main(){ vR=r; vec3 transformed=position;\n#include <project_vertex>\ngl_PointSize=(2.2+r*2.6)*px*step(r,eLamp*1.15); }', fragmentShader: ENV_GLSL + 'varying float vR; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=pow(max(0.,1.-d),1.6); gl_FragColor=vec4(mix(vec3(1.,.55,.2),vec3(1.,.85,.55),fract(vR*7.))*a*eLamp*(1.1+.2*sin(eTime*2.+vR*40.)),1.); }' })); pt.frustumCulled = false; pt.renderOrder = 45; pt.name = 'lights'; root.add(pt)
  root.userData.update = () => { pt.material.uniforms.px.value = Math.max(1, window.game?.eng?.post.h / 540 || 1) }
  root.name = 'towns'; return root
}

/** 脚下山坡上的树梢（从上往下看的一片松林） */
export function slopeForest(hf, { x0 = -45, x1 = 60, z0 = -44, z1 = -4, n = 520, seed = 3, mask = () => true, snow = 0 } = {}) {
  const r = rngOf(seed), L = []; for (let i = 0; i < n * 3 && L.length < n; i++) { const x = lerp(x0, x1, r()), z = lerp(z0, z1, r()); if (!mask(x, z)) continue; L.push([x, hf(x, z) - .3, z, r() * 6, .8 + r() * .8]) }
  const P = [], N = [], C = [], c = new THREE.Color(), cone = (y0, y1, rad, k) => { const s = 12; for (let i = 0; i < s; i++) { const a = i / s * 6.283 + y0, b = (i + 1) / s * 6.283 + y0, m = (a + b) / 2, ra = rad * (i % 2 ? 1.1 : .66), rb = rad * (i % 2 ? .66 : 1.1), ya = y0 - (i % 2 ? .22 : 0), yb = y0 - (i % 2 ? 0 : .22); for (const [x, y, z, t] of [[Math.cos(a) * ra, ya, Math.sin(a) * ra, 0], [0, y1, 0, 1], [Math.cos(b) * rb, yb, Math.sin(b) * rb, 0]]) { P.push(x, y, z); N.push(Math.cos(m) * .8, .75, Math.sin(m) * .8); c.set(k).multiplyScalar(t ? 1.25 : .62); if (snow) c.lerp(new THREE.Color('#e8f0fa'), snow * (t ? .95 : .5)); C.push(c.r, c.g, c.b) } } }
  cone(.5, 1.7, 1.0, '#2b4c33'); cone(1.1, 2.4, .84, '#325839'); cone(1.75, 3.05, .66, '#3a6440'); cone(2.4, 3.7, .46, '#457048'); cone(3.0, 4.3, .28, '#4f7c50')
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3))
  const im = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), L.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), t = new THREE.Color()
  L.forEach((q, i) => { M.compose(new THREE.Vector3(q[0], q[1], q[2]), Q.setFromAxisAngle(Y, q[3]), new THREE.Vector3(q[4], q[4] * 1.1, q[4])); im.setMatrixAt(i, M); im.setColorAt(i, t.setHSL(.28 + r() * .06, .12, .78 + r() * .2)) }); im.frustumCulled = false; im.receiveShadow = true; im.userData.cull = true; im.name = 'slopeForest'; return im
}

/** 整套：返回 {water, calm(前沿米数)}。前沿之外的湖面是死的镜子 */
export function erhaiBelow(ctx, { x = 0 } = {}) {
  const { env, scene } = ctx, shore = X => -108 + Math.sin((X - x) * .021) * 9 + ss(20, -120, X) * -16 + (env.fbm2(X * .03, 4, 9, 3) - .5) * 20
  const w = env.makeWater({ rect: { x: 0, z: -180, w: 560, d: 170 }, level: LOW, far: 900, seg: 6, res: 1.4, swell: 1.1, foam: .5, clarity: .8, height: (X, z) => z > shore(X) ? LOW + .5 : LOW - .3 - (shore(X) - z) * .12 })
  ctx.eng.nav.waterLevel = -1e9                                    // 湖在山下，跟走路没关系
  const u = w.material.uniforms; u.uCalm = { value: 5000 }
  w.material.fragmentShader = w.material.fragmentShader.replace('uniform float uRefOn,uFar;', 'uniform float uRefOn,uFar,uCalm;')
    .replace(/vec2 n=\(a\.xy-\.5\)/, 'float calm=smoothstep(uCalm-26.,uCalm+26.,-P.y+(texture2D(tNoise,P*.02).r-.5)*40.); a=mix(a,vec3(.5),calm); b=mix(b,vec3(.5),calm); c=mix(c,vec3(.5),calm);\n        vec2 n=(a.xy-.5)')
  scene.add(w, plain(shore)); ctx.add(towns(shore), 0, 0, 0, 1, { y: 0, collide: false })
  scene.add(env.makeFarShore({ z: -330, y: LOW, width: 900, depth: 36, height: 5, villages: 9, houses: 9, trees: 170, seed: 8 }))
  const hai = env.makeMountains({ layers: 3, near: -400, far: -760, width: 1700, height: [18, 38], y: LOW, snow: 0, belt: false, forest: '#6f7750', rock: '#97907c', seed: 31 }); scene.add(hai)
  return { water: w, setCalm: v => { u.uCalm.value = v } }
}
