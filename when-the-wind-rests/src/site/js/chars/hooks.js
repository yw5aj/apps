// 个别角色的专属覆盖：撑伞、背/抱吉他……  pre 改姿势通道，post 改已求解的骨头（模型空间）
import * as THREE from 'three';
const D = Math.PI / 180, E = new THREE.Euler(), q = new THREE.Quaternion(), v = new THREE.Vector3();
const mix = (a, b, t) => a + (b - a) * t;
// 伞面不许穿过头：头发外缘取几十个点，量它们离伞面内侧还有多远，不够就把伞顺着伞柄往外推
const CAN = [[0, .150], [.10, .142], [.30, .112], [.55, .066], [.80, .020], [.94, -.006], [1, -.018]], RR = .47, u = new THREE.Vector3(), iq = new THREE.Quaternion();
const canopyAt = r => { for (let i = 1; i < CAN.length; i++) if (r <= CAN[i][0]) { const a = CAN[i - 1], b = CAN[i]; return a[1] + (b[1] - a[1]) * (r - a[0]) / (b[0] - a[0]); } return 9; };
function headHull(c) {
  const h = c.rig.i.head, g = c.geos[0].attributes, P = g.position, I = g.skinIndex, W = g.skinWeight, L = []; for (let k = 0; k < P.count; k++) { let w = 0; for (let j = 0; j < 4; j++) if (I.getComponent(k, j) === h.i) w += W.getComponent(k, j); if (w > .8) L.push([P.getX(k) - h.pos.x, P.getY(k) - h.pos.y, P.getZ(k) - h.pos.z]); }
  const out = new Set(); for (let i = 0; i < 140; i++) { const y = 1 - i / 69.5 * .5 - .0, a = i * 2.39996, r = Math.sqrt(Math.max(0, 1 - y * y)), x = Math.cos(a) * r, z = Math.sin(a) * r; let b = null, m = -9; for (const p of L) { const d = p[0] * x + p[1] * y + p[2] * z; if (d > m) { m = d; b = p; } } if (b) out.add(b); } return [...out];
}
function clearHead(c, b, dt) {
  if (c._hullG !== c.geos?.[0]) { c._hullG = c.geos?.[0]; c._hull = c._hullG ? headHull(c) : []; } const h = c.rig.i.head; let need = 0; iq.copy(b.mq).invert();
  for (const p of c._hull) { u.set(p[0], p[1], p[2]).applyQuaternion(h.mq).add(h.mp).sub(b.mp).applyQuaternion(iq); const r = Math.hypot(u.x, u.z) / RR; if (r < 1.02) need = Math.max(need, u.y - (.59 + canopyAt(Math.min(r, 1)) - .012) + .012); }
  need = Math.min(need, .14); c._ul = dt === 0 || c._ul === undefined || need > c._ul ? need : mix(c._ul, need, 1 - Math.exp(-dt * 5)); b.mp.addScaledVector(u.set(0, 1, 0).applyQuaternion(b.mq), c._ul);
}
export const HOOKS = {
  ayun: {
    mirror: new Set(['wave', 'point', 'give', 'think', 'listen', 'phone', 'pickup', 'cry', 'laugh', 'eat']),
    pre(c, P, dt, cl) { // 撑伞的右手：接管 IK，其他动作照常
      const b = c.rig.i.umbrella, k = b ? b.show : 0; if (k < .02 || c._lean) return; const busy = { attack: 1, cast: 1, cheer: 1 }[cl.name]; c._um = mix(c._um ?? 1, busy ? 0 : 1, Math.min(1, dt * 10)); const w = k * c._um;
      const br = Math.sin(c.t * 1.3) * .003; P.kR = mix(P.kR, 1, w); P.tRx = mix(P.tRx, .150, w); P.tRy = mix(P.tRy, -.015 + br, w); P.tRz = mix(P.tRz, .125, w); P.pRx = mix(P.pRx, .7, w); P.pRy = mix(P.pRy, -.8, w); P.pRz = mix(P.pRz, -.3, w); P.wRx = mix(P.wRx, 6, w); P.wRy = mix(P.wRy, 10, w); P.gR = mix(P.gR, 72, w);
    },
    post(c, P, dt, cl) { // 伞：伞柄架在右肩，伞面在脑后偏上，走动时有一点滞后摆动
      const b = c.rig.i.umbrella; if (!b || b.show < .02) return; if (c._lean) { const ch = c.rig.i.chest; b.mp.set(-.105, .035, .085).applyQuaternion(ch.mq).add(ch.mp); } /* 伞柄夹在肩窝里，两只手空着 */ const w = c._um ?? 1, sw = c._sw ||= { x: 0, z: 0, vx: 0, vz: 0 }, s = Math.sin(c.t * .9), g = cl.gait ? Math.cos((c.ph || 0) * Math.PI * 4) : 0;
      let tx = -33 + s * 1.2 + g * 1.6, tz = 8 + Math.sin(c.t * .7 + 1) * 1.2; if (cl.name === 'attack') { const h = c.rig.i.handR; b.mq.copy(h.mq); q.setFromAxisAngle(v.set(1, 0, 0), 70 * D); b.mq.multiply(q); return; } if (c._lean) { tx = -40 + s; tz = 13; } else if (cl.name === 'cast' || cl.name === 'cheer') { tx = -8; tz = 4; } if (cl.name === 'guard') { tx = 52; tz = 0; } if (cl.name === 'victory') { b._sp = (b._sp || 0) + dt * 3; } else b._sp = (b._sp || 0) + dt * .12;
      const st = Math.min(dt, .033); sw.vx += ((tx - sw.x) * 60 - sw.vx * 9) * st; sw.x += sw.vx * st; sw.vz += ((tz - sw.z) * 60 - sw.vz * 9) * st; sw.z += sw.vz * st; if (dt === 0 || !sw.i) { sw.x = tx; sw.z = tz; sw.i = 1; }
      E.set(sw.x * D, 0, sw.z * D, 'YXZ'); b.mq.setFromEuler(E); q.setFromAxisAngle(v.set(0, 1, 0), b._sp); b.mq.multiply(q); clearHead(c, b, dt);
    },
  },
};
// 阿坤的吉他：平时斜背身后，strum/sing/attack 时转到身前
const bq = (dx, dy, nz) => { const x = new THREE.Vector3(dx, dy, 0).normalize(), z = new THREE.Vector3(0, 0, nz), y = new THREE.Vector3().crossVectors(z, x); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
const a0 = 24 * D, qF = bq(Math.cos(a0), Math.sin(a0), 1), qB = bq(-.74, .67, -1).multiply(qF.clone().invert()), pB = new THREE.Vector3(.035, -.085, -.152), qI = new THREE.Quaternion();
HOOKS.akun = {
  post(c, P, dt, cl) { const b = c.rig.i.guitar; if (!b) return; const ch = c.rig.i.chest, on = cl.guitar || cl.name === 'attack' || cl.name === 'battle' ? 1 : 0; c._gt = c._gt === undefined || dt === 0 ? on : mix(c._gt, on, 1 - Math.exp(-dt * 11)); const k = c._gt; v.copy(b.off).lerp(pB, 1 - k); v.x -= Math.sin(k * Math.PI) * .16; q.copy(qB).slerp(qI, k); b.mp.copy(v).applyQuaternion(ch.mq).add(ch.mp); b.mq.copy(ch.mq).multiply(q); },
};
