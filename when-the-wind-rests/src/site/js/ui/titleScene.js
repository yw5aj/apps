// 标题背景：清晨的洱海，一截栈道，一把没人坐的椅子。用引擎的环境件搭，不依赖 kit
export default {
  id: '_title', name: '', size: [80, 50], tod: 'dawn', wind: [1, -.2, .45], camera: { dist: 15, pitch: 30, horizon: .34 }, bounds: null,
  spawns: { default: { x: 0, z: 1, face: 'n' } },
  build(ctx) {
    const { THREE, env, scene, rng } = ctx, { fbm2, smoothstep: ss } = env
    const shore = x => .5 + (fbm2(x * .09, 1, 2, 3) - .5) * 5 + Math.max(0, x - 6) * -.12
    ctx.height((x, z) => { const d = z - shore(x); return d > 0 ? ss(0, 6, d) * .5 : Math.max(-2.6, d * .22) })
    scene.add(env.makeGround({ layers: ['grass', 'dirt', 'sand', 'gravel'], apron: 0, splat: (x, z) => { const d = z - shore(x); return { sand: 1 - ss(.3, 2.4, d), dirt: ss(.6, .75, fbm2(x * .16, z * .16, 9, 3)) * .5 } } }))
    const wood = new THREE.MeshStandardMaterial({ color: '#a88a66', roughness: .9 }), dark = new THREE.MeshStandardMaterial({ color: '#5e4a38', roughness: .9 }), posts = []
    const n = 56, im = new THREE.InstancedMesh(new THREE.BoxGeometry(1.9, .07, .245), wood, n), m = new THREE.Matrix4(), X = 5
    for (let i = 0; i < n; i++) im.setMatrixAt(i, m.makeRotationZ((rng() - .5) * .02).setPosition(X + (rng() - .5) * .07, .22, 2 - i * .27))
    im.castShadow = im.receiveShadow = true; scene.add(im)
    for (let z = 1.4; z > -13; z -= 2.1) for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.085, .1, 2.4, 8), dark); p.position.set(X + s * .93, -.5, z); p.castShadow = true; scene.add(p); posts.push({ x: X + s * .93, z, r: .11 }) }
    // 尽头那把空椅子
    const chair = new THREE.Group(), box = (w, h, d, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), dark); b.position.set(x, y, z); b.castShadow = true; chair.add(b) }
    box(1.3, .07, .42, 0, .45, 0); box(1.3, .3, .05, 0, .8, .2); for (const x of [-.55, .55]) { box(.07, .45, .07, x, .22, -.15); box(.07, .95, .07, x, .47, .2) }
    chair.position.set(X, .25, -11.6); scene.add(chair)
    scene.add(env.makeWater({ level: -.25, posts }), env.makeSky(), env.makeFarShore(), env.makeMountains(), env.makeClouds({ count: 7 }))
    scene.add(env.makeGrass({ area: { x: 0, z: 9, w: 70, d: 18 }, density: 6, height: .3, mask: (x, z) => ss(1.4, 3.4, z - shore(x)), flowers: { density: .5, colors: ['#f0a9c4', '#f1d25c'] } }))
    scene.add(env.makeGrass({ area: { x: 0, z: 0, w: 60, d: 12 }, density: 2.2, height: 1.15, blades: 5, spread: .2, stiff: 1.3, seed: 4, colors: ['#6b7434', '#a9a452', '#e2cf92'], mask: (x, z) => { const d = z - shore(x); return Math.abs(x - X) < 2.4 ? 0 : ss(-1.6, -.2, d) * ss(1.8, .4, d) * ss(.45, .6, fbm2(x * .22, z * .22, 5, 2)) } }))
  },
  after(eng) { eng.cam.focus({ x: 1.6, y: 0, z: -4 }, { dist: 17, pitch: 27, horizon: .36, time: .01 }); eng.cam.pullBack(.35, 14) },
}
