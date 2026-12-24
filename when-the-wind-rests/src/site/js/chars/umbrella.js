// 阿云那把伞，单独拿出来：同一份网格、同一种材质，能慢慢收拢。原点在手握的地方，+Y 朝伞顶。userData.set(1 张开 … 0 收拢)
import * as THREE from 'three';
import { makeMaterials } from './material.js';
export function umbrellaOf(c) {
  const g = new THREE.Group(); g.name = 'umbrella'; const b = c?.rig?.i?.umbrella, G = c?.geos?.[0]; g.userData.set = () => { }; if (!b || !G) return g;
  const S = G.attributes.skinIndex, W = G.attributes.skinWeight, I = G.index, L = [], own = v => { for (let j = 0; j < 4; j++) if (S.getComponent(v, j) === b.i && W.getComponent(v, j) > .5) return true; return false; };
  for (let i = 0; i < I.count; i += 3) { const x = I.getX(i); if (own(x)) L.push(x, I.getX(i + 1), I.getX(i + 2)); }
  const q = new THREE.BufferGeometry(); for (const k in G.attributes) if (!/^skin/.test(k)) q.setAttribute(k, G.attributes[k]); q.setIndex(L); q.boundingSphere = new THREE.Sphere(b.pos.clone().add(new THREE.Vector3(0, .5, 0)), .9);
  const P = G.attributes.position; let top = -9; for (const v of L) top = Math.max(top, P.getY(v)); const { body, U } = makeMaterials(c.head, null, {});
  U.uFoldP.value.set(b.pos.x, b.pos.z, top - .012, c.head.mats.findIndex(m => m.name === 'oilpaper')); const m = new THREE.Mesh(q, body); m.position.copy(b.pos).negate(); m.castShadow = m.receiveShadow = true; const s = new THREE.Group(); s.scale.setScalar(c.scale); s.add(m); g.add(s);
  g.userData.set = k => { U.uFold.value = 1 - k; m.castShadow = k > .55; }; g.userData.U = U; return g;
}
