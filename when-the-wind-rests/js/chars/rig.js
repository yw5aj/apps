// 骨架求解：姿势通道 → FK/IK → 弹簧骨 → THREE.Bone（全部骨头平铺在模型空间，直接写位置+四元数）
import * as THREE from 'three';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, D = Math.PI / 180;
export const wind = { x: 1, z: .3, s: .25 }; // 全局风，由引擎或测试页写

// 姿势通道默认值。角度=度，位置=米（模型空间）
export const REST = (() => {
  const p = { hx: 0, hy: 0, hz: 0, hrx: 0, hry: 0, hrz: 0, sx: 0, sy: 0, sz: 0, cx: 0, cy: 0, cz: 0, nx: 0, ny: 0, nz: 0, dx: 0, dy: 0, dz: 0, legFK: 0, kup: 0, sq: 0, breath: 0 };
  for (const s of 'LR') Object.assign(p, { ['sh' + s]: 0, ['a' + s + 'x']: 0, ['a' + s + 'z']: 9, ['a' + s + 'y']: 0, ['e' + s]: 14, ['w' + s + 'x']: 0, ['w' + s + 'y']: 0, ['w' + s + 'z']: 0, ['g' + s]: 12,
    ['k' + s]: 0, ['t' + s + 'x']: 0, ['t' + s + 'y']: 0, ['t' + s + 'z']: 0, ['p' + s + 'x']: .6, ['p' + s + 'y']: -.6, ['p' + s + 'z']: -.6,
    ['f' + s + 'x']: 0, ['f' + s + 'y']: 0, ['f' + s + 'z']: 0, ['f' + s + 'p']: 0, ['f' + s + 'w']: 6, ['ko' + s]: 6, ['l' + s + 'x']: 0, ['l' + s + 'z']: 0, ['l' + s + 'k']: 0 });
  return p;
})();
export const CH = Object.keys(REST);
export const newPose = () => ({ ...REST });
export function mixPose(out, a, b, t) { // a→b
  for (const s of 'LR') { // IK 目标：权重为 0 的一侧不参与插值，手不会从原点飞过来
    const k = 'k' + s; if (a[k] < .01 && b[k] > .01) for (const q of 'xyz') { a['t' + s + q] = b['t' + s + q]; a['p' + s + q] = b['p' + s + q]; } else if (b[k] < .01 && a[k] > .01) for (const q of 'xyz') { b['t' + s + q] = a['t' + s + q]; b['p' + s + q] = a['p' + s + q]; }
  }
  for (const c of CH) out[c] = a[c] + (b[c] - a[c]) * t; return out;
}
const e1 = new THREE.Euler(), q1 = new Q4(), q2 = new Q4(), m1 = new THREE.Matrix4(), v1 = new V3(), v2 = new V3(), v3 = new V3(), v4 = new V3(), v5 = new V3(), v6 = new V3(), bx = new V3(), by = new V3(), bz = new V3();
export const eul = (q, x, y, z, o = 'YXZ') => q.setFromEuler(e1.set(x * D, y * D, z * D, o));
export function basis(q, dir, pole) { by.copy(dir).normalize(); bz.copy(pole).addScaledVector(by, -pole.dot(by)); if (bz.lengthSq() < 1e-8) bz.set(0, 0, 1).addScaledVector(by, -by.z); bz.normalize(); bx.crossVectors(by, bz); return q.setFromRotationMatrix(m1.makeBasis(bx, by, bz)); }

export class Rig {
  constructor(head, root) {
    this.head = head; this.B = head.bones.map((b, i) => ({ ...b, i, pos: new V3(...b.o), mp: new V3(...b.o), mq: new Q4(), off: b.p >= 0 ? new V3(...b.o).sub(new V3(...head.bones[b.p].o)) : new V3(...b.o), show: 1 }));
    this.i = {}; this.bones = this.B.map(b => { const k = new THREE.Bone(); k.name = b.n; k.position.copy(b.pos); root.add(k); this.i[b.n] = b; b.node = k; return k; });
    this.skeleton = new THREE.Skeleton(this.bones, this.B.map(b => new THREE.Matrix4().makeTranslation(-b.pos.x, -b.pos.y, -b.pos.z)));
    // 姿势没变、人也没挪窝，就不重算骨骼矩阵、不重传骨骼贴图（画面外的路人四帧才动一次）
    this.ver = 0; const sk = this.skeleton, up = sk.update.bind(sk), self = this; let seen = -1; sk.update = () => { if (seen === self.wver) return; seen = self.wver; up(); }; this.wver = 0;
    this.spr = this.B.filter(b => b.d).map(b => { const t = new V3(...b.t).sub(b.pos), len = t.length(); return { b, d: b.d, par: this.B[b.p], dir: t.clone().normalize(), len, cur: new V3(), prev: new V3(), init: false }; });
    this.human = !!this.i.thighL; const pan = this.B.filter(b => b.d && b.d.skirt !== undefined); this.shortSkirt = pan.length > 0 && !pan.some(b => b.d.lv);
    if (this.human) for (const s of 'LR') { const g = n => this.i[n + s]; const A = g('arm'), F = g('fore'), H = g('hand'), T = g('thigh'), S = g('shin'), K = g('foot');
      this['c' + s] = { A, F, H, G: g('fing'), T, S, K, aU: A.pos.distanceTo(F.pos), aF: F.pos.distanceTo(H.pos), lU: T.pos.distanceTo(S.pos), lF: S.pos.distanceTo(K.pos), rA: basis(new Q4(), v1.subVectors(F.pos, A.pos), v2.set(0, 0, -1)).invert(), rF: basis(new Q4(), v1.subVectors(H.pos, F.pos), v2.set(0, 0, -1)).invert(), rT: basis(new Q4(), v1.subVectors(S.pos, T.pos), v2.set(0, 0, 1)).invert(), rS: basis(new Q4(), v1.subVectors(K.pos, S.pos), v2.set(0, 0, 1)).invert(), m: s === 'L' ? 1 : -1 }; }
    this.gustT = Math.random() * 100;
  }
  child(b, x, y, z) { const p = this.B[b.p]; b.mp.copy(b.off).applyQuaternion(p.mq).add(p.mp); eul(q1, x, y, z); b.mq.copy(p.mq).multiply(q1); }
  solve(P) {
    this.sitK = Math.min(1, P.kup / .9);    const I = this.i, h = I.hips; h.mp.set(h.pos.x + P.hx, h.pos.y + P.hy, h.pos.z + P.hz); eul(h.mq, P.hrx, P.hry, P.hrz);
    this.child(I.spine, P.sx, P.sy, P.sz); this.child(I.chest, P.cx, P.cy, P.cz); this.child(I.neck, P.nx, P.ny, P.nz); this.child(I.head, P.dx, P.dy, P.dz);
    for (const s of 'LR') this.arm(P, s), this.leg(P, s);
    for (const b of this.B) if (b.prop) { const p = this.B[b.p]; b.mp.copy(b.off).applyQuaternion(p.mq).add(p.mp); b.mq.copy(p.mq); }
  }
  arm(P, s) {
    const c = this['c' + s], m = c.m, ch = this.i.chest; c.A.mp.copy(c.A.off); c.A.mp.y += P['sh' + s]; c.A.mp.applyQuaternion(ch.mq).add(ch.mp);
    // FK：先算上臂/前臂方向（胸腔坐标系）
    eul(q1, -P['a' + s + 'x'], m * P['a' + s + 'y'], m * P['a' + s + 'z'], 'ZXY'); const up = v1.set(0, -1, 0).applyQuaternion(q1), fw = v2.set(0, 0, 1).applyQuaternion(q1), e = P['e' + s] * D;
    const lo = v3.copy(up).multiplyScalar(Math.cos(e)).addScaledVector(fw, Math.sin(e)); const pole = v4.copy(fw).negate(); up.applyQuaternion(ch.mq); lo.applyQuaternion(ch.mq); pole.applyQuaternion(ch.mq);
    const k = P['k' + s];
    if (k > .001) { const tgt = v5.copy(c.A.mp).addScaledVector(up, c.aU).addScaledVector(lo, c.aF); v6.set(m * P['t' + s + 'x'], P['t' + s + 'y'], P['t' + s + 'z']).applyQuaternion(ch.mq).add(ch.mp); tgt.lerp(v6, k); v6.set(m * P['p' + s + 'x'], P['p' + s + 'y'], P['p' + s + 'z']).applyQuaternion(ch.mq); pole.lerp(v6, k).normalize(); this.ik(c.A.mp, tgt, c.aU, c.aF, pole, up, lo); }
    basis(c.A.mq, up, pole).multiply(c.rA); c.F.mp.copy(c.A.mp).addScaledVector(up, c.aU); basis(c.F.mq, lo, pole).multiply(c.rF); c.H.mp.copy(c.F.mp).addScaledVector(lo, c.aF);
    // 手：绕前臂轴的局部旋转，x=掌屈 y=旋前 z=侧偏（换算到 A-pose 轴）
    const a = m * this.armA(); q2.setFromAxisAngle(v6.set(0, 0, 1), a); eul(q1, P['w' + s + 'z'], m * P['w' + s + 'y'], -m * P['w' + s + 'x']); c.H.mq.copy(c.F.mq).multiply(q2).multiply(q1).multiply(q2.invert());
    c.G.mp.copy(c.G.off).applyQuaternion(c.H.mq).add(c.H.mp); q2.setFromAxisAngle(v6.set(0, 0, 1), a); eul(q1, 0, 0, -m * P['g' + s]); c.G.mq.copy(c.H.mq).multiply(q2).multiply(q1).multiply(q2.invert());
  }
  armA() { return this._aa ??= Math.atan2(this.cL.H.pos.x - this.cL.A.pos.x, this.cL.A.pos.y - this.cL.H.pos.y); }
  ik(A, T, l1, l2, pole, up, lo) { // up/lo 输出单位方向；pole 输出正交化
    const d = up.subVectors(T, A), L = Math.min(Math.max(d.length(), Math.abs(l1 - l2) + .004), (l1 + l2) * .9995); d.normalize(); pole.addScaledVector(d, -pole.dot(d)).normalize(); const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(l1 * l1 - a * a, 0));
    const ex = d.x * a + pole.x * h, ey = d.y * a + pole.y * h, ez = d.z * a + pole.z * h, tx = d.x * L, ty = d.y * L, tz = d.z * L; up.set(ex / l1, ey / l1, ez / l1); lo.set((tx - ex) / l2, (ty - ey) / l2, (tz - ez) / l2);
  }
  leg(P, s) {
    const c = this['c' + s], m = c.m, h = this.i.hips; c.T.mp.copy(c.T.off).applyQuaternion(h.mq).add(h.mp);
    eul(q1, -P['l' + s + 'x'], 0, m * P['l' + s + 'z'], 'ZXY'); const up = v1.set(0, -1, 0).applyQuaternion(q1), pole = v4.set(0, 0, 1).applyQuaternion(q1), lo = v3, k = P['l' + s + 'k'] * D, w = P.legFK; lo.copy(up).multiplyScalar(Math.cos(k)).addScaledVector(pole, -Math.sin(k)); up.applyQuaternion(h.mq); lo.applyQuaternion(h.mq); pole.applyQuaternion(h.mq);
    const fq = q2; let fkq = null;
    if (w < .999) { const t = v5.copy(c.T.mp).addScaledVector(up, c.lU).addScaledVector(lo, c.lF); v6.set(c.K.pos.x + m * P['f' + s + 'x'], c.K.pos.y + P['f' + s + 'y'], c.K.pos.z + P['f' + s + 'z']);
      const pit = P['f' + s + 'p'] * D, L = .065, Hl = .035; if (pit > 0) { v6.y += Math.sin(pit) * L; v6.z += (1 - Math.cos(pit)) * L; } else v6.y += Math.sin(-pit) * Hl; // 抬跟绕脚尖，抬尖绕脚跟
      t.lerp(v6, 1 - w); v6.set(Math.sin((m * P['ko' + s] + P.hry * .5) * D), P.kup, Math.cos((m * P['ko' + s] + P.hry * .5) * D)); pole.lerp(v6, 1 - w).normalize(); this.ik(c.T.mp, t, c.lU, c.lF, pole, up, lo); }
    basis(c.T.mq, up, pole).multiply(c.rT); c.S.mp.copy(c.T.mp).addScaledVector(up, c.lU); basis(c.S.mq, lo, pole).multiply(c.rS); c.K.mp.copy(c.S.mp).addScaledVector(lo, c.lF);
    eul(fq, P['f' + s + 'p'], m * P['f' + s + 'w'], 0); if (w > .001) { fkq = q1.copy(c.S.mq).multiply(eul(new Q4(), P['f' + s + 'p'], 0, 0)); fq.slerp(fkq, w); } c.K.mq.copy(fq);
  }
  /** 弹簧骨：世界空间 verlet，60Hz 子步 */
  springs(dt, obj, scale, stiffK = 1) {
    if (!this.spr.length) return; const M = obj.matrixWorld; this.gustT += dt; const g = this.gustT, n = Math.max(1, Math.min(4, Math.round(dt * 60))), h = Math.min(dt / n, 1 / 40);
    q1.setFromRotationMatrix(m1.extractRotation(M)); const oq = this._oq || (this._oq = new Q4()); oq.copy(q1); const iq = this._iq || (this._iq = new Q4()); iq.copy(oq).invert();
    const gust = wind.s * (1 + .45 * Math.sin(g * 1.9) + .3 * Math.sin(g * 4.3 + 1)); const LU = this.human ? [this.cL, this.cR] : null;
    for (const s of this.spr) {
      const b = s.b, p = s.par; b.mp.copy(b.off).applyQuaternion(p.mq).add(p.mp); const O = v1.copy(b.mp).applyMatrix4(M); const len = s.len * scale;
      const d = v2.copy(s.dir); let need = -1, lift = null, sat = 0;
      if (s.d.skirt !== undefined && LU) { // 裙片被大腿/小腿顶开
        const ox = Math.sin(s.d.skirt), oz = Math.cos(s.d.skirt); let push = s.d.lv ? -9 : 0; q2.copy(this.i.hips.mq).invert();
        for (const c of LU) { v3.copy(s.d.lv ? c.K.mp : c.S.mp).sub(s.d.lv ? c.S.mp : c.T.mp).applyQuaternion(q2); const l = v3.length() || 1, near = .82 + .18 * Math.sign(c.T.off.x) * ox, o = (v3.x * ox + v3.z * oz) / l * near + (s.d.lv ? 0 : .10); if (o > push) { push = o; lift = c; } }
        const base = d.x * ox + d.z * oz; need = Math.min(Math.max(push, 0) * 1.08, .97); if (need > base) { const h = Math.sqrt(1 - need * need) * Math.sign(d.y || -1); d.set(ox * need, h, oz * need); } else need = -1;
        // 坐着：前面的裙片搭在大腿上，下半截顺着小腿走（都按胯的坐标算，再换回父骨骼）
        if (this.sitK > .01 && push > (s.d.lv ? -.2 : .45)) { v3.copy(s.d.lv ? lift.K.mp : lift.S.mp); v3.x = this.i.hips.mp.x + ox * .15; v3.sub(b.mp).applyQuaternion(q2); v3.y += s.d.lv ? .035 : .082; if (s.d.lv) v3.z += .085; v3.normalize().applyQuaternion(this.i.hips.mq).applyQuaternion(q2.copy(p.mq).invert()); d.lerp(v3, this.sitK).normalize(); need = -1; sat = this.sitK; } else if (b.sy) b.sy = 1; }
      d.applyQuaternion(p.mq).applyQuaternion(oq); const R = v3.copy(O).addScaledVector(d, len);
      if (!s.init || s.cur.distanceToSquared(R) > 1.0) { s.cur.copy(R); s.prev.copy(R); s.init = true; }
      const w2 = (s.d.stiff * stiffK * 15) ** 2 + 30, dr = Math.exp(-s.d.drag * 22 * h), wv = (s.d.skirt !== undefined ? Math.min(gust, 1.35) : gust) * s.d.wind * 7, ph = g * 7 + O.x * 3 + b.i;
      for (let i = 0; i < n; i++) { v4.subVectors(s.cur, s.prev).multiplyScalar(dr); s.prev.copy(s.cur); const c = s.cur; const k = Math.min(w2 * h * h, .8); c.x += v4.x + (R.x - c.x) * k + wind.x * wv * h * h * (1 + .5 * Math.sin(ph)); c.y += v4.y + (R.y - c.y) * k - s.d.grav * 9 * h * h + gust * s.d.wind * 1.2 * h * h * Math.sin(ph * .8); c.z += v4.z + (R.z - c.z) * k + wind.z * wv * h * h * (1 + .5 * Math.cos(ph)); 
        v5.subVectors(c, O).normalize(); const cs = v5.dot(d), mx = Math.cos(s.d.max * D); if (cs < mx) { v6.copy(v5).addScaledVector(d, -cs).normalize(); v5.copy(d).multiplyScalar(mx).addScaledVector(v6, Math.sin(s.d.max * D)); } c.copy(O).addScaledVector(v5, len); }
      v5.subVectors(s.cur, O).normalize().applyQuaternion(iq).applyQuaternion(q2.copy(p.mq).invert());
      if (need > 0) { const ox = Math.sin(s.d.skirt), oz = Math.cos(s.d.skirt), k = v5.x * ox + v5.z * oz, n9 = need * .94; if (k < n9) { v5.x += ox * (n9 - k); v5.z += oz * (n9 - k); v5.normalize(); } } // 腿顶布：弹簧滞后也不许穿
      if (sat) { d.applyQuaternion(q2.copy(oq).invert()).applyQuaternion(q2.copy(p.mq).invert()); v5.lerp(d, sat * .8).normalize(); if (s.d.lv) { v6.copy(v5).applyQuaternion(p.mq); b.sy = v6.y < -.5 ? 1 + sat * (Math.max(1, Math.min(1.8, (b.mp.y - lift.K.mp.y + .03) / (-v6.y * s.len))) - 1) : 1; } }
      q1.setFromUnitVectors(s.dir, v5); b.mq.copy(p.mq).multiply(q1);
    }
  }
  reset() { for (const s of this.spr) s.init = false; }
  commit() { this.ver++; for (const b of this.B) { const n = b.node; n.position.copy(b.mp); n.quaternion.copy(b.mq); if (b.prop) n.scale.setScalar(Math.max(b.show, 1e-4)); else if (b.sy) n.scale.y = b.sy; } }
}
