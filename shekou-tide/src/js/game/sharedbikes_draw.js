// Moving shared bikes: every part of every active bike lives in one BatchedMesh, so a whole group ride is a single draw call.
//   rig = draw.rig(kind)   rig.write(matrixWorld, state)   rig.cargo('parcel'|'cat'|null)   rig.free()
//   pile = draw.loose(elec)  a complete bike as one rigid piece (the flatbed load): pile.set(matrix) / pile.free()
import * as THREE from 'three';
import { propMaterial } from '../world/props_mat.js';
import { propAtlas } from '../world/props_tex.js';
import { buildPart, PARTS, DIM, STAND } from './sharedbikes_model.js';

const CAP = 190, M4 = THREE.Matrix4, V3 = THREE.Vector3;
export function createBikeDraw(ctx) {
  let batch = null; const geo = {}, spare = [], free = {}; let used = 0;
  const L = new M4(), F = new M4(), A = new M4(), B = new M4(), W = new M4(), axis = new V3(0, Math.cos(DIM.steer.tilt), -Math.sin(DIM.steer.tilt)), foot = new V3(0, DIM.steer.y, DIM.steer.z), q = new THREE.Quaternion(), one = new V3(1, 1, 1), p = new V3(), X = new V3(1, 0, 0), HIDE = new M4().makeScale(0, 0, 0);
  function ready() {
    if (batch) return; const built = {}; let nv = 0, ni = 0; for (const k in PARTS) { const g = built[k] = buildPart(k); nv += g.attributes.position.count; ni += g.index.count; }
    const map = ctx.props?.material?.map || propAtlas(1, 4), U = ctx.props?.uniforms || { uNight: { value: 0 }, uWet: { value: 0 } }, mat = propMaterial(map, U); delete mat.defines.SEE_THROUGH;                      // the rider's own bike must never dissolve in front of the lens
    batch = new THREE.BatchedMesh(CAP, nv, ni, mat); batch.name = 'sharedbikes'; batch.frustumCulled = false; batch.castShadow = batch.receiveShadow = true; batch.sortObjects = false; ctx.scene.add(batch); for (const k in built) { geo[k] = batch.addGeometry(built[k]); built[k].dispose(); }
  }
  /** Instances are recycled, never deleted, so a hundred rides cost what one costs. */
  function get(part) { const l = free[part]; let id; if (l?.length) id = l.pop(); else { id = batch.addInstance(geo[part]); used++; } batch.setMatrixAt(id, HIDE); batch.setVisibleAt(id, true); return id; }
  function put(part, id) { batch.setVisibleAt(id, false); (free[part] ||= []).push(id); }
  class Rig {
    constructor(elec) { this.elec = elec; this.parts = { frame: elec ? 'frameE' : 'frame', fork: elec ? 'forkE' : 'fork', saddle: 'saddle', w0: 'wheel', w1: 'wheel', crank: 'crank', p0: 'pedal', p1: 'pedal', stand: 'stand', led: 'ledG' }; this.id = {}; this.load = null; }
    show() { for (const k in this.parts) this.id[k] = get(this.parts[k]); this.on = true; return this; }
    set(k, m) { batch.setMatrixAt(this.id[k], m); }
    led(ok) { const n = ok ? 'ledG' : 'ledR'; if (this.parts.led === n) return; put(this.parts.led, this.id.led); this.parts.led = n; this.id.led = get(n); }
    cargo(name) { if (this.load === name) return; if (this.load) { put(this.load, this.id.load); delete this.id.load; } this.load = name || null; if (name) this.id.load = get(name); }
    /** s: {ang bars (+ left), spinF, spinR, cr cranks, tread pedal pitch, stand 0 up..1 down, bent wheel wobble, seat saddle wobble, hop cargo bounce, look cargo yaw} */
    write(M, s) {
      if (!this.on) return; const R = DIM.R; this.set('frame', M); this.set('led', M); if (s.seat) { p.set(0, 0.8, -0.24); L.makeRotationZ(s.seat).setPosition(p.x + Math.sin(s.seat) * p.y, p.y - Math.cos(s.seat) * p.y, 0); this.set('saddle', W.multiplyMatrices(M, L)); } else this.set('saddle', M);
      q.setFromAxisAngle(axis, s.ang || 0); F.compose(p.copy(foot).negate().applyQuaternion(q).add(foot), q, one).premultiply(M); this.set('fork', F);
      A.makeRotationX(s.spinF || 0); if (s.bent) A.multiply(B.makeRotationZ(s.bent)); A.setPosition(0, R, DIM.front); this.set('w0', W.multiplyMatrices(F, A)); A.makeRotationX(s.spinR || 0).setPosition(0, R, DIM.rear); this.set('w1', W.multiplyMatrices(M, A));
      A.makeRotationX(s.cr).setPosition(0, DIM.bb[0], DIM.bb[1]); this.set('crank', W.multiplyMatrices(M, A)); const c = Math.cos(s.cr) * DIM.crank, n = Math.sin(s.cr) * DIM.crank;
      for (const [k, g] of PEDALS) { const a = s.cr + (g > 0 ? 0 : Math.PI); A.makeRotationX(0.20 - 0.20 * Math.sin(a) + (s.tread || 0)).setPosition(g * DIM.pedalX, DIM.bb[0] + g * c, DIM.bb[1] + g * n); this.set(k, W.multiplyMatrices(M, A)); }
      A.makeRotationX(1.32 * (1 - s.stand)).setPosition(...STAND); this.set('stand', W.multiplyMatrices(M, A));
      if (this.load) { A.makeRotationY(s.look || 0).setPosition(0, DIM.basket[0] + 0.006 + (s.hop || 0), DIM.basket[1]); this.set('load', W.multiplyMatrices(F, A)); }
    }
    /** Back to the pool; the same object is handed out again later. */
    free() { if (!this.on) return; this.cargo(null); for (const k in this.parts) put(this.parts[k], this.id[k]); this.id = {}; this.on = false; this.parts.led = 'ledG'; spare.push(this); }
  }
  const PEDALS = [['p0', 1], ['p1', -1]]; void X;
  return {
    rig(elec = false) { ready(); const i = spare.findIndex((r) => r.elec === elec); return (i >= 0 ? spare.splice(i, 1)[0] : new Rig(elec)).show(); },
    loose() { ready(); const id = get('whole'); let on = true; return { set(m) { if (on) batch.setMatrixAt(id, m); }, free() { if (on) { on = false; put('whole', id); } } }; },
    prewarm: ready, get batch() { return batch; }, stats: () => ({ instances: used, idle: Object.values(free).reduce((a, l) => a + l.length, 0) }), dispose() { if (batch) { ctx.scene.remove(batch); batch.dispose(); batch.material.dispose(); } },
  };
}
