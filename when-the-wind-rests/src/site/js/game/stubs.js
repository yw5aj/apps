// 替身：某个模块缺席或 WebGL 起不来时顶上，保证剧情和界面照样走得通。
// 也是无 GPU 环境里测界面的办法： index.html?stub=1

const clampB = (v, b) => Math.max(-b, Math.min(b, v))
class StubActor {
  constructor(o = {}) { Object.assign(this, { id: o.id, x: o.x || 0, z: o.z || 0, visible: true, enabled: true, color: o.color || '#3d5a80', it: null, speed: 3 }); this.obj = { position: { x: this.x, y: 0, z: this.z }, visible: true }; this.char = { height: 1.55 } }
  teleport(x, z) { this.path = null; this.x = x; this.z = z; this.sync() } sync() { this.obj.position.x = this.x; this.obj.position.z = this.z }
  face() {} lookAt() {} stop() { this.path = null } play() { return Promise.resolve() } unhold() {} setModel(c) { this.model = c }
  moveTo(x, z, o = {}) { this.path?.r(); return new Promise(r => { this.path = { x, z, r, run: o.run } }) }
  update(dt) { const p = this.path; if (!p) return; const dx = p.x - this.x, dz = p.z - this.z, d = Math.hypot(dx, dz), s = (p.run ? 6 : 3) * dt; if (d <= s) { this.x = p.x; this.z = p.z; this.path = null; p.r(true) } else { this.x += dx / d * s; this.z += dz / d * s } this.sync() }
}
/** 2D 俯视小引擎：接口同 js/engine 的子集 */
export function createStubEngine({ canvas }) {
  const H = {}, on = (t, f) => { (H[t] ||= new Set()).add(f); return () => H[t].delete(f) }, emit = (t, a) => H[t] && [...H[t]].forEach(f => f(a))
  const g = canvas.getContext('2d'), keys = new Set(), ups = new Set(); let raf = 0, last = 0, t = 0
  const nop = () => {}, P = () => Promise.resolve()
  const input = { enabled: true, on: (n, f) => on('in:' + n, f), emit: (n, a) => emit('in:' + n, a) }
  addEventListener('keydown', e => { if (/^(TEXTAREA|INPUT)$/.test(e.target.tagName)) return; keys.add(e.code); if (['KeyE', 'Space', 'Enter'].includes(e.code) && !e.repeat) input.emit('interact') }); addEventListener('keyup', e => keys.delete(e.code))
  const eng = {
    stub: true, canvas, input, on, emit, scene: null, camera: null, npcs: new Map(), enemies: new Map(), interactables: [], triggerList: [], near: null, paused: false, wind: {}, player: new StubActor({ id: 'player', color: '#4a5058' }),
    followers: { list: [], set(l = []) { this.list = l.map((c, i) => new StubActor({ id: c.id, x: eng.player.x + 1 + i, z: eng.player.z + 1, color: '#1f3a5f' })) }, snap: nop },
    cam: { focus: P, release: P, pullBack: P, setBounds: nop, follow: nop, shake: nop }, fx: { burst: nop, weather: nop, confetti: nop, clear: nop },
    setTimeOfDay(n) { eng.tod = n }, setGrade: nop, setWind: nop, setQuality: nop, setBattleStage: nop, pauseWorld(b) { eng.paused = b }, onUpdate(f) { ups.add(f); return () => ups.delete(f) },
    project: p => ({ x: innerWidth / 2 + (p.x - eng.player.x) * 34, y: innerHeight * .58 + (p.z - eng.player.z) * 24 - (p.y || 0) * 34, visible: true }),
    addNpc(o) { const a = new StubActor(o); a.name = o.name; eng.npcs.set(o.id, a); if (o.talk !== false) a.it = eng.addInteract({ id: o.id, kind: 'npc', label: o.label || o.name || '', r: 1.6, npc: a }); a.remove = () => { eng.npcs.delete(o.id); a.it?.remove() }; return a },
    addEnemy(o) { const a = new StubActor({ ...o, color: '#8a2f22' }); a.troop = o.troop; a.cool = 0; eng.enemies.set(o.id, a); a.remove = () => eng.enemies.delete(o.id); return a },
    addInteract(it) { it.on = true; it.pos = () => it.npc || it; it.remove = () => { eng.interactables = eng.interactables.filter(q => q !== it) }; eng.interactables.push(it); return it },
    async sit() { return P },
    async loadMap(def, sp) {
      eng.unloadMap(); eng.map = def; const s = def.spawns?.[sp] || def.spawns?.default || { x: 0, z: 0 }; const any = () => new Proxy(function () {}, { get: (o, k) => k === 'then' ? undefined : k === Symbol.toPrimitive ? () => 0 : any(), apply: any, construct: any })
      const ctx = { THREE: any(), eng, scene: any(), kit: any(), env: any(), rng: Math.random, add: o => o, remove: nop, collider: nop, wall: nop, height: nop, heightAt: () => 0, walkable: nop, platform: nop, lamp: nop, npc: eng.addNpc, enemy: eng.addEnemy, interact: o => eng.addInteract({ kind: 'thing', r: 1.3, ...o }), bench: o => eng.addInteract({ kind: 'bench', r: 1.5, ...o }), trigger: o => { eng.triggerList.push({ w: 2, d: 2, ...o }) }, onUpdate: eng.onUpdate }
      try { await def.build?.(ctx) } catch (e) { console.warn('[stub] 地图 build 需要真引擎', e.message) }
      eng.player.teleport(s.x, s.z); for (const q of eng.triggerList) q.inside = Math.abs(s.x - q.x) < q.w / 2 && Math.abs(s.z - q.z) < q.d / 2
    },
    unloadMap() { eng.npcs.clear(); eng.enemies.clear(); eng.interactables = []; eng.triggerList = []; eng.near = null; emit('near', null) },
    start() { cancelAnimationFrame(raf); last = performance.now(); const f = n => { raf = requestAnimationFrame(f); eng.step(Math.min(.05, (n - last) / 1000)); last = n }; raf = requestAnimationFrame(f) }, stop() { cancelAnimationFrame(raf) },
    step(dt) {
      t += dt; const p = eng.player
      if (!eng.paused) {
        if (p.enabled && input.enabled) { const h = c => keys.has(c) ? 1 : 0, x = h('KeyD') + h('ArrowRight') - h('KeyA') - h('ArrowLeft'), z = h('KeyS') + h('ArrowDown') - h('KeyW') - h('ArrowUp'); if (x || z) { p.stop(); const [w, d] = eng.map?.size || [40, 40]; p.x = clampB(p.x + x * dt * 5, w / 2); p.z = clampB(p.z + z * dt * 5, d / 2); p.sync() } }
        for (const a of [p, ...eng.npcs.values(), ...eng.followers.list]) a.update(dt)
        for (const q of eng.triggerList) { const i = Math.abs(p.x - q.x) < q.w / 2 && Math.abs(p.z - q.z) < q.d / 2; if (i && !q.inside) emit('trigger', q.id); q.inside = i }
        for (const e of eng.enemies.values()) { e.cool -= dt; if (p.enabled && e.cool <= 0 && Math.hypot(e.x - p.x, e.z - p.z) < .8) { e.cool = 2; emit('enemy', { id: e.id, troop: e.troop, enemy: e, ambush: 'none' }) } }
        let b = null, bd = 9; if (p.enabled) for (const it of eng.interactables) { const q = it.pos(), d = Math.hypot(q.x - p.x, q.z - p.z); if (it.on && d < it.r && d < bd) { bd = d; b = it } } if (b !== eng.near) { eng.near = b; emit('near', b) }
      }
      for (const f of [...ups]) f(dt, t)
      const W = canvas.width = innerWidth, Hh = canvas.height = innerHeight, sky = g.createLinearGradient(0, 0, 0, Hh); sky.addColorStop(0, '#7f97a8'); sky.addColorStop(.32, '#d9cba8'); sky.addColorStop(.33, '#93a083'); sky.addColorStop(1, '#6d7c60'); g.fillStyle = sky; g.fillRect(0, 0, W, Hh)
      const dot = (a, r, c, n) => { const s = eng.project({ x: a.x, z: a.z }); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(s.x, s.y, r, r * .4, 0, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(s.x, s.y - r * 1.3, r * .7, r * 1.3, 0, 0, 7); g.fill(); g.fillStyle = '#f0dabd'; g.beginPath(); g.arc(s.x, s.y - r * 2.7, r * .75, 0, 7); g.fill(); if (n) { g.fillStyle = '#fff'; g.font = '13px WenKai'; g.fillText(n, s.x - 14, s.y + 16) } }
      for (const q of eng.triggerList) { const a = eng.project({ x: q.x - q.w / 2, z: q.z - q.d / 2 }), b = eng.project({ x: q.x + q.w / 2, z: q.z + q.d / 2 }); g.strokeStyle = 'rgba(255,255,255,.5)'; g.strokeRect(a.x, a.y, b.x - a.x, b.y - a.y) }
      for (const it of eng.interactables) if (!it.npc) { const s = eng.project(it); g.fillStyle = '#e0a83a'; g.fillRect(s.x - 8, s.y - 14, 16, 14) }
      for (const a of [...eng.npcs.values(), ...eng.enemies.values(), ...eng.followers.list, p]) if (a.visible) dot(a, 14, a.color, a.name)
    },
  }
  return eng
}
export function stubAudio() { const n = () => {}; return { stub: true, unlock: n, music: n, stop: n, sfx: n, ambience: n, setMuffle: n, setLayers: n, duck: n, vol: { music: 1, sfx: 1, amb: 1 } } }

/** 地图还没做：给一块空地，写着名字，剧情照走 */
export const stubMap = id => ({
  id, name: id, size: [40, 30], tod: 'noon', isStub: true, spawns: new Proxy({ default: { x: 0, z: 4, face: 'n' } }, { get: (o, k) => o[k] || o.default }), points: new Proxy({}, { get: (o, k) => ({ x: (String(k).length * 3) % 9 - 4, z: 0 }) }),
  build(ctx) { if (ctx.eng.stub) return; const { THREE } = ctx, m = new THREE.Mesh(new THREE.PlaneGeometry(40, 30).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#9aa583' })); m.receiveShadow = true; ctx.add(m) },
})
