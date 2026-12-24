// 人形角色：加载烘焙网格 + 骨架 + 脸 + 动作状态机
import * as THREE from 'three';
import { Rig, newPose, mixPose, REST, CH, wind } from './rig.js';
import { CLIPS, gait, ss, hold2 } from './clips.js';
import { makeMaterials, shared } from './material.js';
import { Face, exprName } from './face.js';
import { load, cached } from './load.js';
import { HOOKS } from './hooks.js';
import { PALETTES } from './palettes.js';
const V3 = THREE.Vector3, D = Math.PI / 180, tmp = new V3(), tq = new THREE.Quaternion();
const ALIAS = { umbrella: 'umbrella' };

export class CharBase {
  constructor(id, o = {}) {
    this.id = id; this.opt = o; this.obj = new THREE.Group(); this.obj.name = 'char:' + id; this.inner = new THREE.Group(); this.obj.add(this.inner); this.slots = {}; this.pending = []; this.height = 1.55; this.clip = null; this.t = 0; this.expr = 'normal'; this.opacity = 1; this.alive = true; this.lookT = null; this.lookW = new V3(); this.lk = { y: 0, p: 0, gy: 0, gp: 0 }; this.lastP = new V3(); this.v = 0; this.moved = false; this.seed = (o.seed ?? Math.random() * 10); this.dissolve = 0; this.cloud = null; this.lazyMatrix();
    const file = this.fileOf(id), d = cached(file); this.ready = d ? Promise.resolve(this) : load(file).then(d => { if (this.alive) this.build(d); return this; }); if (d) this.build(d);
  }
  /** 世界矩阵：位置、姿势都没变就跳过整棵骨架（每人四五十根骨头，满街的人加起来是每帧的大头） */
  lazyMatrix() {
    const o = this.obj, base = THREE.Object3D.prototype.updateMatrixWorld, M = new THREE.Matrix4(); let ver = -1, vis = null, n = 0;
    o.updateMatrixWorld = (force) => {
      o.updateMatrix(); if (o.parent) o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix); else o.matrixWorld.copy(o.matrix);
      const R = this.rig; if (R && ver === R.ver && vis === o.visible && M.equals(o.matrixWorld) && ++n < 20) return; // 每 20 帧兜底刷一次：手里拿的东西可能自己在动
      n = 0; ver = R ? R.ver : -1; vis = o.visible; M.copy(o.matrixWorld); if (R) R.wver++;
      base.call(o, true);
    };
  }
  fileOf(id) { return id; }
  makeMesh(d, recolor, hide) {
    const g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'aCol', 'aMat', 'skinIndex', 'skinWeight']) g.setAttribute(k, d.attr[k]); g.setIndex(d.indexFor(hide)); g.boundingSphere = new THREE.Sphere(new V3(0, .75, 0), 1.5);
    let ft = null; if (d.face) { this.faceCv = new (this.FaceCls || Face)({ ...d.head.face, ...(this.faceOver || {}) }, /^(tourist|villager|child|monk|worker|rider)/.test(this.id)); ft = this.faceCv.tex; }
    const M = this.mats = makeMaterials(d.head, ft, recolor); if (this.faceCv && M.face) this.faceCv.onTex = t => { M.face.map = t; }; const m = this.mesh = new THREE.SkinnedMesh(g, M.body); m.castShadow = m.receiveShadow = true; m.boundingSphere = g.boundingSphere.clone(); m.bind(this.rig.skeleton, new THREE.Matrix4()); this.inner.add(m);
    // 精简版：geos[1] 远看时换上；geos[2] 给影子和倒影的替身（engine/lod.js 的图层约定：4=只进主画面，2/3=只进影子/倒影）
    this.geos = [g]; for (let i = 1; i < (d.levels || 1); i++) { const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(d.indexFor(hide, i)); q.boundingSphere = g.boundingSphere; this.geos.push(q); }
    if (this.geos[2]) { const s = this.shadowMesh = new THREE.SkinnedMesh(this.geos[2], M.body); s.userData.proxyOf = m; s.receiveShadow = true; s.boundingSphere = m.boundingSphere; s.bind(this.rig.skeleton, m.bindMatrix); s.layers.mask = 12; s.matrixAutoUpdate = false; m.layers.mask = 16; m.add(s); }
    if (d.face) { const f = this.faceMesh = new THREE.SkinnedMesh(d.face, M.face); f.receiveShadow = true; f.boundingSphere = g.boundingSphere.clone(); f.bind(this.rig.skeleton, new THREE.Matrix4()); f.renderOrder = 1; f.layers.mask = 2; /* 脸不进倒影 */ this.inner.add(f); }
    // 半透明时的深度预pass，避免看见内脏
    this.pre = new THREE.SkinnedMesh(g, this.preMat = new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: 2 })); this.pre.bind(this.rig.skeleton, new THREE.Matrix4()); this.pre.boundingSphere = m.boundingSphere; this.pre.visible = false; this.pre.renderOrder = -1; this.inner.add(this.pre);
  }
  /** 换主画面的精度：0 近看 1 远看 2 极远 */
  setLod(n) { this.small = n > 0; const g = this.geos?.[Math.min(n, this.geos.length - 1)]; if (g && this.mesh.geometry !== g) { this.mesh.geometry = g; this.pre.geometry = g; } }
  attach(slot, obj) { if (!this.rig) { this.pending.push([slot, obj]); return obj; } this.slot(slot).add(obj); return obj; }
  detach(obj) { obj.parent?.remove(obj); }
  setTint(c, amt = .5) { this._tint = [c, amt]; if (this.mats) { this.mats.U.uTint.value.set(c ?? '#fff'); this.mats.U.uTintA.value = c == null ? 0 : amt; } return this; }
  setGlow(c, amt = .5) { this._glow = [c, amt]; if (this.mats) { this.mats.U.uGlowC.value.set(c ?? '#fff'); this.mats.U.uGlow.value = c == null ? 0 : amt; } return this; }
  /** 0..1；用深度预pass 做干净的半透明 */
  setOpacity(a, sec = 0) { if (sec > 0) { this._op = [this.opacity, a, 0, sec]; return this; } this.opacity = a; if (this.mats) this.applyOpacity(); return this; }
  applyOpacity() { const a = this.opacity, t = a < .995 || this.dissolve > 0; const { body, U } = this.mats; U.uOpacity.value = a; U.uCloud.value = this.dissolve; if (body.transparent !== t) { body.transparent = t; body.needsUpdate = true; } body.depthFunc = t && !this.dissolve ? THREE.LessDepth : THREE.LessEqualDepth; /* 垫底的深度往后退一点点，叠在一起的三角只画得上一个，不会叠成黑点 */ this.pre.visible = t && !this.dissolve; this.preMat.transparent = t; this.pre.renderOrder = t ? 57 : -1; this.mesh.renderOrder = t ? 58 : 0; /* 要等水、地都画完再占深度，不然透过她看见的是黑底 */ this.mesh.castShadow = a > .35 && this.dissolve < .4; this.inner.visible = a > .004 && this.dissolve < .999; if (this.faceMesh) this.faceMesh.renderOrder = t ? 59 : 1; }
  /** 化雨 0..1：从衣角往上变成透明的水色（终章阿云） */
  setRain(k) { if (!this.mats) return this; const { body, U } = this.mats; U.uRain.value = k; if (k > 0 && !body.transparent) { body.transparent = true; body.needsUpdate = true; } if (k > 0) { body.depthFunc = k < .985 ? THREE.LessDepth : THREE.LessEqualDepth; this.pre.visible = k < .985; this.preMat.transparent = true; this.pre.renderOrder = 57; this.mesh.renderOrder = 58; if (this.faceMesh) this.faceMesh.renderOrder = 59; }   /* 等地上的光斑、光柱都画完再叠她，不然会留下一个黑影 */ this.mesh.castShadow = k < .45; this.inner.visible = k < .999; return this; }
  /** 化成云：k 0→1，sec 秒内完成；reverse=true 从云里凝出来 */
  toCloud(sec = 3, reverse = false) { return new Promise(r => { this.cloud = { t: 0, sec, reverse, r }; }); }
  tickFx(dt) {
    shared.uTime.value = performance.now() / 1000 % 3600; // shader 时间自走，不依赖外部
    if (this._op) { const o = this._op; o[2] += dt; const k = Math.min(1, o[2] / o[3]); this.opacity = o[0] + (o[1] - o[0]) * k; if (k >= 1) this._op = null; if (this.mats) this.applyOpacity(); }
    if (this.cloud && this.mats) { const c = this.cloud; c.t += dt; let k = Math.min(1, c.t / c.sec); this.dissolve = c.reverse ? 1 - k : k; this.applyOpacity(); if (k >= 1) { this.cloud = null; c.r(); } }
  }
  dispose() { this.alive = false; this.obj.parent?.remove(this.obj); for (const g of [...Object.values(this.slots), ...this.pending.map(p => p[1])]) g.traverse(o => { if (o.geometry && !o.geometry.userData?.shared) o.geometry.dispose(); for (const m of [].concat(o.material || [])) if (!m.userData?.shared) m.dispose(); }); /* 手里拿的、头上戴的（头纱、红领巾、牌子）也一起放掉 */ if (this.mats) { this.mats.body.dispose(); this.mats.face?.dispose(); this.preMat.dispose(); this.geos.forEach(g => g.dispose()); this.faceCv?.dispose(); this.rig.skeleton.dispose(); } }
  /** 实测水平速度，驱动步态，避免滑步 */
  measure(dt) { this.obj.updateWorldMatrix(true, false); tmp.setFromMatrixPosition(this.obj.matrixWorld); if ((this.warm ||= 0) < 2) { this.lastP.copy(tmp); this.rig.reset(); if (dt > 0) this.warm++; } /* 刚放进场景的头两帧：弹簧骨直接归位 */ const d = Math.hypot(tmp.x - this.lastP.x, tmp.z - this.lastP.z); this.lastP.copy(tmp); if (dt > 0 && d < .6) { const v = d / dt; this.v += (v - this.v) * Math.min(1, dt * 14); } if (this.v > .15) this.moved = true; const e = this.obj.matrixWorld.elements, yw = Math.atan2(e[8], e[10]), dy = Math.abs(((yw - (this.lastYaw ?? yw) + Math.PI * 3) % (Math.PI * 2)) - Math.PI); this.lastYaw = yw; if (dy > 1.2 || d >= .6) this.rig.reset(); } // 瞬移/突然转身：弹簧骨直接归位
  lookAngles(max = [62, 30]) { // 返回目标在自身坐标下的 yaw/pitch（度）
    const L = this.lookT; if (!L) return null; if (L.obj?.isObject3D) { L.obj.getWorldPosition(this.lookW); this.lookW.y += (L.height || 1.4) * .82; } else if (L.isObject3D) { L.getWorldPosition(this.lookW); if (L.name?.startsWith('char:')) this.lookW.y += 1.25; } else this.lookW.set(L.x, L.y ?? 1.2, L.z); tmp.copy(this.lookW); this.obj.worldToLocal(tmp); tmp.y -= this.eyeY || 1.15; const y = Math.atan2(tmp.x, tmp.z) / D, p = -Math.atan2(tmp.y, Math.hypot(tmp.x, tmp.z)) / D; if (Math.abs(y) > 118) return [0, 0]; return [Math.max(-max[0], Math.min(max[0], y)), Math.max(-max[1], Math.min(max[1], p))];
  }
  look(t) { this.lookT = t; return this; }
}

/** 上半身左右镜像（阿云右手撑伞，挥手/指/递信都换左手） */
function mirrorUpper(P) { for (const k in P) if (/^(sh|a|e|w|g|k|t|p)R/.test(k)) { const l = k.replace('R', 'L'), x = P[k]; P[k] = P[l]; P[l] = x; } for (const k of ['sy', 'sz', 'cy', 'cz', 'ny', 'nz', 'dy', 'dz']) P[k] = -P[k]; }
const PQ = { phone: new THREE.Quaternion().setFromEuler(new THREE.Euler(-.45, Math.PI, 0, 'YXZ')), letter: new THREE.Quaternion().setFromEuler(new THREE.Euler(-.45, 0, 0)) };

/** 罗总胸口那枚牌子：98.6% 满意（头像上有，人身上也有） */
let badgeTex = null;
function satisfied() {
  if (!badgeTex) { const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#b4382c'; g.beginPath(); g.arc(80, 80, 79, 0, 7); g.fill(); g.strokeStyle = '#f6e8d2'; g.lineWidth = 5; g.beginPath(); g.arc(80, 80, 66, 0, 7); g.stroke(); g.fillStyle = '#fbf0dc'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 36px WenKai, serif'; g.fillText('98.6%', 80, 62); g.fillText('满意', 80, 102); badgeTex = new THREE.CanvasTexture(c); badgeTex.colorSpace = THREE.SRGBColorSpace; badgeTex.anisotropy = 4; badgeTex.userData.shared = true; }
  const m = new THREE.Mesh(new THREE.CircleGeometry(.036, 22), new THREE.MeshStandardMaterial({ map: badgeTex, roughness: .4 })); m.position.set(-.070, .088, .108); m.rotation.set(-.12, -.30, .05); m.name = 'badge'; return m;
}
export class Human extends CharBase {
  constructor(id, o) { super(id, o); this.wire(); if (!this.clip) this.play('idle', { fade: 0 }); }
  wire() { const k = HOOKS[this.id]; if (k && !this.hook) { this.mirrorArms = k.mirror; this.hook = k.pre && ((P, dt, cl) => k.pre(this, P, dt, cl)); this.postSolve = k.post && ((P, dt, cl) => k.post(this, P, dt, cl)); } }
  build(d) {
    this.wire(); const h = d.head; this.head = h; this.scale = h.scale; this.inner.scale.setScalar(h.scale); this.rig = new Rig(h, this.inner); const I = this.rig.i;
    this.D = { ...h.dims, pelvis: I.hips.pos.y, chest: I.chest.pos.y }; this.st = { ...h.style, ...(this.styleOver || {}), ...(this.opt.style || {}) }; this.height = (h.dims.hc[1] + h.dims.hs * 1.2) * h.scale; this.eyeY = h.dims.hc[1] * h.scale;
    const v = h.variants, vn = this.opt.variant && v[this.opt.variant] ? this.opt.variant : 'default'; this.tags = new Set(v[vn] || []); this.makeMesh(d, this.opt.recolor || PALETTES[this.id]?.[this.opt.palette] || undefined, t => t && !this.tags.has(t));
    this.pose = newPose(); this.pA = newPose(); this.pB = newPose(); this.props = {}; for (const b of this.rig.B) if (b.prop) { b.show = 0; this.props[b.n] = 0; }
    if (I.umbrella && (this.opt.umbrella ?? true) && this.tags.has('umbrella')) this.props.umbrella = 1;
    if (this._tint) this.setTint(...this._tint); if (this._glow) this.setGlow(...this._glow); this.applyOpacity(); this.face(this.expr, true); if (this.id === 'luozong') this.slot('chest').add(satisfied()); for (const [s, o] of this.pending) this.slot(s).add(o); this.pending = []; this.update(0);
  }
  slot(n) { if (this.slots[n]) return this.slots[n]; const g = new THREE.Group(), I = this.rig.i, B = { handR: 'handR', handL: 'handL', back: 'chest', head: 'head', chest: 'chest', hips: 'hips' }[n] || 'chest'; I[B].node.add(g); const m = n === 'handL' ? 1 : -1, a = this.rig.armA();
    if (n.startsWith('hand')) { g.position.set(m * Math.sin(a) * .05, -Math.cos(a) * .05, 0); g.rotation.z = m * a; } else if (n === 'back') g.position.set(0, .05, -.10); else if (n === 'head') g.position.set(0, this.D.hc[1] + this.D.hs - I.head.pos.y, .01);
    g.scale.setScalar(1 / this.scale); return this.slots[n] = g; }
  /** 道具显隐：umbrella / phone / letter / weapon */
  prop(n, on) { this.props && (this.props[n] = on ? 1 : 0); (this.opt.props ||= {})[n] = on; return this; }
  play(name, o = {}) {
    const c = CLIPS[name] || CLIPS.idle; const loop = c.hold ? false : o.loop ?? c.loop; if (this.clip === c && c.hold && this.pose) return Promise.resolve(); if (this.clip === c && loop && this.playing?.loop) { const q = this.playing.o; if (c.seatable && q?.base && !o.base) o = { ...o, base: q.base, seat: o.seat ?? q.seat }; /* 坐着连说两句，别站起来 */ this.playing.speed = o.speed ?? 1; this.playing.o = o; return Promise.resolve(); }
    // 坐着的时候做上半身动作：下半身还坐着
    if (c.seatable && !o.base) { const q = this.playing, b = /^(sit|typing|sleepSit)$/.test(this.clip?.name) ? 'sit' : this.clip?.name === 'sitGround' ? 'sitGround' : this.clip?.seatable && q?.o?.base; if (b) o = { ...o, base: b, seat: o.seat ?? q?.o?.seat }; }
    const f = o.fade ?? c.fade; if (this.pose && this.clip) { Object.assign(this.pA, this.pose); this.fadeT = 0; this.fadeD = Math.max(f, 1e-3); } else { this.fadeT = 1; this.fadeD = 1; }
    this.done?.(); this.done = null; this.clip = c; this.t = 0; this.playing = { loop, speed: o.speed ?? 1, o, next: o.next }; if (loop) return Promise.resolve(); return new Promise(r => this.done = r);
  }
  face(e, snap) { this.expr = exprName(e); this.faceCv?.set(this.expr, snap); return this; }
  /** 嘴动：对话时外部可开关（play('talk') 自动开） */
  talking(on) { this._talk = on; return this; }
  update(dt) {
    this.tickFx(dt); if (this.shadowMesh) this.shadowMesh.castShadow = this.mesh.castShadow; if (!this.rig || !this.inner.visible && !this.cloud) return; dt = Math.min(dt, .1); this.measure(dt); const cl = this.clip || CLIPS.idle, pl = this.playing || { speed: 1, o: {} }, st = this.st; this.t += dt * pl.speed;
    if (cl.dur && !pl.loop && this.t >= cl.dur) { if (this.done) { const r = this.done; this.done = null; r(); } if (!cl.hold && this.clip === cl && this.t >= cl.dur) { this.play(pl.next || this.restClip || 'idle', { fade: .18 }); return this.update(0); } this.t = Math.min(this.t, cl.dur + 1e3); }
    const ctx = this.ctx || (this.ctx = {}); ctx.st = st; ctx.D = this.D; ctx.o = pl.o; ctx.um = (this.rig.i.umbrella?.show || 0) > .5; ctx.scale = this.scale; ctx.short = this.rig.shortSkirt; ctx.fwd = cl.name === 'ride' ? 0 : (this.seatFwd || 0) / this.scale; ctx.up = cl.name === 'ride' ? 0 : (this.seatUp || 0); ctx.seed = this.seed; ctx.rest = /^(idle|walk|run|nod|shake|umbrella)$/.test(cl.name);
    if (cl.gait) { const nom = (cl.gait === 2 ? 3.0 : 1.15) * (st.pace || 1), v = (this.moved && this.v > .1 ? this.v : nom * pl.speed) / this.scale; const gt = gait(Math.min(v, 4.2), st, cl.gait === 2); ctx.gait = gt; if (this.gs) { gt.g = this.gs.g + (gt.g - this.gs.g) * Math.min(1, dt * 8); } this.gs = gt; this.ph = ((this.ph || 0) + dt / gt.T * Math.max(1, v / 4.2)) % 1; ctx.ph = this.ph; }
    const P = this.pB; Object.assign(P, REST); cl.fn(P, this.t, ctx); if (this.carrying && /^(idle|walk|run|talk|nod)$/.test(cl.name)) hold2(P); if (this.mirrorArms?.has(cl.name)) mirrorUpper(P);
    if (this.fadeT < this.fadeD) { this.fadeT += dt; const k = ss(0, 1, this.fadeT / this.fadeD); mixPose(this.pose, this.pA, P, k); } else Object.assign(this.pose, P);
    const F = this.pose; this.hook?.(F, dt, cl); this.applyLook(F, dt, cl);
    // 道具淡入（缩放弹出）
    for (const n in this.props) { const b = this.rig.i[n]; let on = this.props[n]; if (cl.props?.includes(n)) on = !cl.propT || (this.t > cl.propT[0] && this.t < cl.propT[1]) ? 1 : 0; if (n === 'umbrella' && (cl.lie || cl.name === 'down')) on = 0; b.show += (on - b.show) * Math.min(1, dt * 16 + (dt === 0 ? 1 : 0)); }
    if (cl.food || this.food) this.holdFood(cl.food, dt);
    this.rig.solve(F);
    for (const n of ['phone', 'letter']) { const b = this.rig.i[n]; if (b && b.show > .02) { b.mq.copy(this.rig.i.chest.mq).multiply(PQ[n]); tmp.set(0, n === "phone" ? .048 : .022, n === 'phone' ? .004 : .018).applyQuaternion(b.mq); b.mp.add(tmp); } }
    this.postSolve?.(F, dt, cl); this.rig.springs(dt, this.obj, this.scale); this.rig.commit();
    if (this.faceCv) { const f = this.faceCv; f.talk = this._talk ?? (cl.talkT ? cl.talkT.some(q => this.t > q[0] && this.t < q[1]) : !!cl.talk); f.forceClose += ((cl.eyes === undefined ? 0 : 1 - cl.eyes) - f.forceClose) * Math.min(1, dt * 8 + (dt === 0 ? 1 : 0)); if (dt > 0) { this._fd = (this._fd || 0) + dt; if (!this.small || this._fd > .045) { f.update(this._fd); this._fd = 0; } } } /* 远处的小脸一秒重画二十来次就够 */
  }
  /** 手里的吃食：1=一小片，2=牛眼盅。吃一口少一点 */
  holdFood(kind, dt) {
    if (kind && this.food?.kind !== kind) { this.food?.removeFromParent(); const g = kind === 2 ? new THREE.CylinderGeometry(.026, .017, .034, 12) : new THREE.CylinderGeometry(.036, .030, .013, 9); this.food = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: kind === 2 ? '#efe6d2' : '#e2b063', roughness: .6 })); this.food.kind = kind; this.food.castShadow = true; const m = this.mirrorArms?.has('eat') ? 'handL' : 'handR'; this.slot(m).add(this.food); this.food.position.set(0, -.028, .024); this.food.rotation.set(kind === 2 ? .2 : 1.15, 0, 0); this.food.k = 0; }
    const f = this.food, want = kind ? kind === 1 ? this.t > 2.05 ? 0 : this.t > .56 ? .72 : 1 : this.t < 2.1 ? 1 : 0 : 0; f.k += (want - f.k) * Math.min(1, dt * 14); f.scale.setScalar(Math.max(f.k, .001)); f.visible = f.k > .02; if (!kind && !f.visible) { f.removeFromParent(); f.geometry.dispose(); f.material.dispose(); this.food = null; }
  }
  applyLook(P, dt, cl) {
    let a = cl.lie ? null : this.lookAngles(); const k = this.lk, e = 1 - Math.exp(-dt * 7), ty = a ? a[0] : 0, tp = a ? a[1] : 0; k.gy += (ty - k.gy) * (1 - Math.exp(-dt * 18)); k.gp += (tp - k.gp) * (1 - Math.exp(-dt * 18)); k.y += (ty - k.y) * e; k.p += (tp - k.p) * e;
    P.dy += k.y * .52; P.ny += k.y * .22; P.cy += k.y * .14; P.sy += k.y * .06; P.dx += k.p * .5; P.nx += k.p * .2; if (this.faceCv) { this.faceCv.gaze[0] = Math.max(-1, Math.min(1, (k.gy - k.y * .8) / 26)); this.faceCv.gaze[1] = Math.max(-1, Math.min(1, -(k.gp - k.p * .7) / 26)); }
  }
  reset() { this.rig?.reset(); }
}
