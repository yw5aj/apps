// 示范地图：洱海边的小码头。给地图作者抄的样板（地形、splat、草 mask、栈道、水、远景、灯、触发器都有）。
export default {
  id: '_demo', name: '示范码头', size: [60, 36],
  tod: 'golden', wind: [1, -0.25, 0.4], camera: { dist: 17, pitch: 38, horizon: 0.235 },
  spawns: { default: { x: 1.2, z: 1.6, face: 'n' }, pier: { x: 4, z: -12, face: 'n' }, west: { x: -20, z: 3, face: 'e' } },
  build(ctx) {
    const { THREE, env, scene, eng, rng } = ctx, { smoothstep: ss, fbm2 } = env
    // ── 地形：北边是湖岸线，往南缓缓抬高 ──
    const shore = x => -4.6 + (fbm2(x * .09, 1, 2, 3) - .5) * 7 + Math.max(0, Math.abs(x - 4) - 14) * .1
    const height = (x, z) => { const d = z - shore(x); return d > 0 ? ss(0, 5, d) * .28 + ss(7, 18, d) * .8 + (fbm2(x * .25, z * .25, 4, 2) - .5) * .16 * ss(1, 4, d) - .06 : Math.max(-2.6, d * .22 - Math.pow(-d, 1.3) * .05 - .06) }
    ctx.height(height)
    const road = [[-32, 4.6], [-22, 3.2], [-12, 1.6], [-4, 1.2], [4, 1.4], [13, 2.6], [22, 2.0], [32, 3.4]], lane = [[4, 1.4], [4, -2.2]], back = [[-7, 1.4], [-9, 7], [-6, 13], [-7, 19]]
    const dRoad = (x, z) => Math.min(env.distToPath(road, x, z), env.distToPath(lane, x, z), env.distToPath(back, x, z))
    scene.add(env.makeGround({
      layers: ['grass', 'dirt', 'sand', 'gravel'], apron: 0,
      splat: (x, z) => { const d = z - shore(x), r = dRoad(x, z), n = fbm2(x * .5, z * .5, 6, 3); const sand = 1 - ss(.3, 2.2, d + (n - .5) * 2), dirt = Math.max((1 - ss(1.1, 1.9, r)) * .9, ss(.62, .75, fbm2(x * .16, z * .16, 9, 3)) * .6); return { sand: sand * 1.4, gravel: sand * ss(.5, .7, n) * 1.3, dirt: dirt * (1 - sand), grass: (1 - sand) * (1 - dirt) } },
    }))
    scene.add(env.makePath({ points: road, width: 2.3, mat: 'slab' }), env.makePath({ points: back, width: 1.5, mat: 'slab', edge: .4, order: -1 }), env.makePath({ points: lane, width: 1.9, mat: 'slab', y: .04, order: 1 }))
    // ── 栈道：可走的台面 + 画面 ──
    const deckY = .22, posts = []; pier(ctx, 4, -2.2, -13, 2.0, deckY, posts); pier(ctx, 4, -12.2, -15.4, 5.2, deckY, posts)
    ctx.platform({ x: 4, z: -7.6, w: 2.0, d: 11.2, y: deckY }); ctx.platform({ x: 4, z: -13.8, w: 5.2, d: 3.2, y: deckY })
    const rocks = []; for (let i = 0; i < 26; i++) { const x = rng() * 56 - 28, z = shore(x) + rng() * 2.6 - 1.8; if (Math.abs(x - 4) < 3) continue; const s = .25 + rng() * rng() * .8; rock(ctx, x, z, s); rocks.push({ x, z, r: s * .85 }) }
    // ── 水与远景 ──
    scene.add(env.makeWater({ level: -.25, posts: [...posts, ...rocks] }))
    scene.add(env.makeSky(), env.makeFarShore(), env.makeMountains(), env.makeClouds({ count: 6 }))
    // ── 草、花、芦苇 ──
    const land = (x, z) => ss(1.2, 3, z - shore(x)) * ss(.95, 1.7, dRoad(x, z))
    scene.add(env.makeGrass({ area: { x: 0, z: 6, w: 66, d: 30 }, density: 8, height: .27, mask: (x, z) => land(x, z) * (.35 + .65 * ss(.3, .55, fbm2(x * .3, z * .3, 12, 2))), flowers: { density: .5, colors: ['#f0a9c4', '#f1d25c'] } }))
    scene.add(env.makeGrass({ area: { x: 0, z: -5, w: 60, d: 12 }, density: 2.6, height: 1.15, blades: 5, spread: .2, stiff: 1.3, seed: 4, colors: ['#6b7434', '#a9a452', '#e2cf92'], mask: (x, z) => { const d = z - shore(x); return Math.abs(x - 4) < 3.4 ? 0 : ss(-1.8, -.6, d) * (1 - ss(.3, 1.3, d)) * ss(.5, .62, fbm2(x * .2, 3, 14, 2)) } }))
    // ── 树、灯、长椅、船 ──
    for (const [x, z, s] of [[-9.5, -1.6, 1.1], [-14, 6.5, 1.25], [10.6, 6.6, 1.15], [15.5, -.8, .95], [-20, -1, 1.2], [22, 6, 1.3], [-3.2, 9.6, 1.1], [27, 0, 1]]) tree(ctx, x, z, s)
    for (const [x, z] of [[2.4, .2], [-7, 3.2], [11.5, 1.1], [6.3, -12.6], [-17, 1.1], [20, .7]]) lantern(ctx, x, z)
    bench(ctx, -5.2, -.9, Math.PI); ctx.bench({ id: 'b1', x: -5.2, z: -.9, face: 'n', view: { pull: 1 } })
    boat(ctx, 7.6, -7.4, .35); boat(ctx, .4, -9.6, -.25)
    // ── 人与触发 ──
    ctx.npc({ id: 'old', char: 'duansanye', x: 5.6, z: -13.6, face: 'n', name: '段三爷', color: '#4b6b63' })
    ctx.npc({ id: 'girl', char: 'xiaoman', x: 2.4, z: 2.9, face: 'w', name: '小满', color: '#1f3a5f' })
    ctx.trigger({ id: 'pier_in', x: 4, z: -5, w: 3, d: 1.5 })
  },
}

// ───── 示范用的小道具（正式地图请用 kit） ─────
const mats = {}
function M(THREE, c, r = .85) { return mats[c] ??= Object.assign(new THREE.MeshStandardMaterial({ color: c, roughness: r }), { userData: { shared: true } }) }
function box(ctx, w, h, d, c, x, y, z, p) { const m = new ctx.THREE.Mesh(new ctx.THREE.BoxGeometry(w, h, d), M(ctx.THREE, c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m }
function pier(ctx, x, z0, z1, w, y, posts) {
  const { THREE, scene, rng } = ctx, n = Math.round((z0 - z1) / .27), g = new THREE.BoxGeometry(w, .07, .245), im = new THREE.InstancedMesh(g, M(THREE, '#ffffff'), n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color()
  for (let i = 0; i < n; i++) { q.setFromEuler(new THREE.Euler((rng() - .5) * .02, (rng() - .5) * .03, (rng() - .5) * .012)); m.compose(new THREE.Vector3(x + (rng() - .5) * .07, y - .035, z0 - (i + .5) * .27), q, new THREE.Vector3(1 + (rng() - .5) * .04, 1, 1)); im.setMatrixAt(i, m); c.set('#9a7f63').lerp(new THREE.Color('#8d8a80'), rng() * .8).multiplyScalar(.75 + rng() * .4); im.setColorAt(i, c) }
  im.castShadow = im.receiveShadow = true; scene.add(im)
  const pg = new THREE.CylinderGeometry(.085, .1, 2.4, 8), list = []; for (let z = z0 - .5; z > z1 - .1; z -= 2.1) for (const s of [-1, 1]) list.push([x + s * (w / 2 - .02), z])
  const pm = new THREE.InstancedMesh(pg, M(THREE, '#6b5642'), list.length); list.forEach(([a, b], i) => { pm.setMatrixAt(i, m.makeTranslation(a, y - .82 + .02 * (i % 3), b)); posts.push({ x: a, z: b, r: .11 }) }); pm.castShadow = pm.receiveShadow = true; scene.add(pm)
}
function rock(ctx, x, z, s) { const { THREE, rng } = ctx, g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, sd = rng() * 99; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i), k = .78 + .4 * ctx.env.fbm2(v.x * 1.4 + sd, v.z * 1.4 + v.y * 1.1, 3, 2); v.multiplyScalar(k); p.setXYZ(i, v.x, v.y * .62, v.z) } g.computeVertexNormals(); const m = new THREE.Mesh(g, M(THREE, '#8b8d88', .8)); m.castShadow = m.receiveShadow = true; m.userData.colliders = [{ type: 'circle', x: 0, z: 0, r: .8 }]; ctx.add(m, x, z, rng() * 6, s) }
let leafMat
function tree(ctx, x, z, s) {
  const { THREE, rng } = ctx, G = new THREE.Group(), tr = new THREE.Mesh(new THREE.CylinderGeometry(.09, .2, 2.2, 8, 4), M(THREE, '#6a5443')); tr.position.y = 1.1; tr.castShadow = true; const tp = tr.geometry.attributes.position; for (let i = 0; i < tp.count; i++) tp.setX(i, tp.getX(i) + Math.sin(tp.getY(i) * 1.6) * .12); G.add(tr)
  const P = [], N = [], C = [], T = [], c = new THREE.Color(), puffs = [[0, 2.7, 0, 1.0], [.75, 2.3, .2, .72], [-.7, 2.35, .1, .75], [.1, 2.3, .65, .7], [0, 3.35, -.1, .65], [-.2, 2.2, -.6, .7]]
  for (const [px, py, pz, pr] of puffs) for (let i = 0; i < 95 * pr; i++) { // 叶片贴在球面上，法线取球心方向 → 软糯的树冠
    const u = rng() * 2 - 1, a = rng() * 6.283, k = Math.sqrt(1 - u * u), n = new THREE.Vector3(Math.cos(a) * k, u, Math.sin(a) * k), o = n.clone().multiplyScalar(pr * (.8 + rng() * .24)).add(new THREE.Vector3(px, py, pz)), t1 = new THREE.Vector3(rng() - .5, rng() - .5, rng() - .5).cross(n).normalize(), t2 = n.clone().cross(t1), r = .16 + rng() * .1
    c.set('#4f7a34').lerp(new THREE.Color('#a4bd55'), Math.max(0, (n.y * .5 + .5) * .75 + rng() * .3 - .1)); const q = [[0, 1.3], [.62, .1], [0, -1.1], [-.62, .1]].map(([e, f]) => o.clone().addScaledVector(t1, e * r).addScaledVector(t2, f * r).addScaledVector(n, -.25 * r * Math.abs(e)))
    for (const j of [0, 1, 2, 0, 2, 3]) { P.push(...q[j].toArray()); N.push(...n.clone().add(new THREE.Vector3(0, .35, 0)).normalize().toArray()); C.push(c.r, c.g, c.b); T.push(o.y / 3) }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3))
  if (!leafMat) { leafMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); leafMat.userData.shared = true; leafMat.onBeforeCompile = q => { q.vertexShader = q.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position; { vec3 wp=(modelMatrix*vec4(position,1.)).xyz; vec2 w=windAt(wp.xz+wp.y*.4); transformed.xz+=w*.05*position.y; }'); q.fragmentShader = q.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal; float faceDirection=1.;') } }
  const m = new THREE.Mesh(g, leafMat); m.castShadow = m.receiveShadow = true; G.add(m); G.userData.colliders = [{ type: 'circle', x: 0, z: 0, r: .24 }]; ctx.add(G, x, z, rng() * 6, s, { occluder: z > 5 })
}
function lantern(ctx, x, z) {
  const { THREE } = ctx, G = new THREE.Group(); box(ctx, .34, .16, .34, '#8d8f8b', 0, .08, 0, G); box(ctx, .1, 1.5, .1, '#5b4636', 0, .9, 0, G); box(ctx, .5, .06, .06, '#5b4636', .18, 1.6, 0, G)
  const l = new THREE.Mesh(new THREE.SphereGeometry(.17, 14, 10).scale(1, 1.18, 1), new THREE.MeshStandardMaterial({ color: '#e9553c', emissive: '#ff7a3a', emissiveIntensity: .15, roughness: .7 })); l.position.set(.36, 1.33, 0); l.castShadow = true; G.add(l)
  G.userData.lights = [{ x: .36, y: 1.33, z: .1, color: '#ff9f52', intensity: 1.0, range: 6.5 }]; G.userData.update = (dt, t, w) => { l.position.x = .36 + Math.sin(t * 1.7 + x) * .02 * (1 + w.strength * 3); l.rotation.z = Math.sin(t * 1.7 + x) * .06 * (1 + w.strength * 3); l.material.emissiveIntensity = .12 + 1.7 * ctx.eng.lights.cur.lamp }
  G.userData.colliders = [{ type: 'box', x: 0, z: 0, w: .34, d: .34 }]; ctx.add(G, x, z)
}
function bench(ctx, x, z, r) { const G = new ctx.THREE.Group(); box(ctx, 1.5, .07, .42, '#8a6d50', 0, .42, 0, G); for (const s of [-.55, .55]) box(ctx, .12, .42, .36, '#77756f', s, .2, 0, G); ctx.add(G, x, z, r) }
function boat(ctx, x, z, r) {
  const { THREE } = ctx, G = new THREE.Group(), P = [], I = [], L = 9; for (let i = 0; i <= L; i++) { const t = i / L * 2 - 1, w = .52 * Math.pow(1 - Math.abs(t) ** 2.6, .6) + .06, y = .16 * t * t; for (const [a, b] of [[-1, .34], [-.8, 0], [-.45, -.12], [.45, -.12], [.8, 0], [1, .34]]) P.push(t * 1.9, b + y, a * w) } for (let i = 0; i < L; i++) for (let j = 0; j < 5; j++) { const a = i * 6 + j; I.push(a, a + 1, a + 6, a + 1, a + 7, a + 6) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const h = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#3f6d7c', roughness: .7, side: THREE.DoubleSide })); h.castShadow = h.receiveShadow = true; G.add(h); box(ctx, .24, .05, .9, '#9a7a58', -.4, .16, 0, G); box(ctx, .24, .05, .86, '#9a7a58', .7, .18, 0, G); box(ctx, 2.6, .05, .05, '#8a6d50', .1, .4, .1, G).rotation.set(0, .3, .12)
  G.userData.update = (dt, t, w) => { G.position.y = -.1 + Math.sin(t * .9 + x) * .025 * (1 + w.strength); G.rotation.z = Math.sin(t * .7 + x) * .02; G.rotation.x = Math.sin(t * 1.1 + x) * .03 }; ctx.add(G, x, z, r)
}
