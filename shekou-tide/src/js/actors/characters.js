// CHARACTERS: every person in the game — cast, crowd, drivers — drawn by one BatchedMesh with GPU skinning from a bone texture.
// make({role, seed, outfit}) returns a handle whose `group` you place; LOD, palettes, blinking, gaze, props and culling are handled here.
import * as THREE from 'three';
import { Rig, B, NB, ROW, C } from './char_rig.js';
import { Animator, isLoco, SEAT_H } from './char_anim.js';
import { personSteps, buildPerson } from './char_outfits.js';
import { personSpec, paletteRow, ROLES, CAST } from './char_roles.js';
import { PROPS, buildProp } from './char_props.js';
import { buildMaterial } from './char_mat.js';
import { NS } from './char_geo.js';
import { damp } from '../core/util.js';

const _m = new THREE.Matrix4(), _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
/** Overlay pose used when a prop is in hand. */
const PROP_POSE = { phone: 'text', camera: 'camera', fan: 'fan', umbrella: 'umbrella', umbrella_in: 'umbrella', bowl: 'carry', tray: 'carry', cup: 'cup', megaphone: 'megaphone', bagbox: 'bag', tin: 'carry' };

export function createCharacters(ctx) {
  const q = ctx.quality?.name || 'high', MAX = { low: 72, medium: 100, high: 150, ultra: 200 }[q] || 150, SLOTS = { low: 2, medium: 4, high: 8, ultra: 14 }[q] || 8, NEAR = { low: 7, medium: 10, high: 15, ultra: 22 }[q] || 15, MID = { low: 24, medium: 32, high: 48, ultra: 70 }[q] || 48;
  const tex = (w, h) => { const t = new THREE.DataTexture(new Float32Array(w * h * 4), w, h, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; };
  const INST = MAX * 3, bones = tex(ROW, MAX), inst = tex(INST, 1), pal = tex(NS, MAX), V0 = 15800, I0 = 82000, N0 = { low: 1, medium: 2, high: 5, ultra: 10 }[q] || 5, N1 = { low: 3, medium: 5, high: 12, ultra: 26 }[q] || 12, SHADOW = { low: 14, medium: 26, high: 42, ultra: 70 }[q] || 42;
  const mat = buildMaterial(ctx, bones, inst, pal), batch = new THREE.BatchedMesh(INST, 250000 + SLOTS * V0, 1080000 + SLOTS * I0, mat.material);
  batch.name = 'people'; batch.frustumCulled = false; batch.castShadow = batch.receiveShadow = true; batch.customDepthMaterial = mat.depth; batch.sortObjects = true; batch.matrixAutoUpdate = false; ctx.scene.add(batch);
  const archs = new Map(), props = new Map(), list = [], freeRows = Array.from({ length: MAX }, (_, i) => MAX - 1 - i), slots = [], queue = []; let turn = 1, clock = 0, lastCam = null, budget = 0;

  /** Geometry record for a spec: LOD1/LOD2 are permanent, LOD0 borrows one of a few large slots. */
  function arch(spec) {
    let a = archs.get(spec.key); if (a) return a; const far = buildPerson(spec, 2); a = { key: spec.key, spec, sk: far.sk, geo: [null, null, batch.addGeometry(far.geometry)], born: [0, 0, 0], used: 0 }; far.geometry.dispose(); archs.set(spec.key, a); return a;
  }
  function ensure(a, lod) {
    // three has already uploaded this frame's buffers when flush() runs, so fresh geometry is first drawn one frame later; until then the coarser mesh stands in
    if (a.geo[lod] !== null) return a.born[lod] < turn ? a.geo[lod] : null; if (lod === 0 && !freeSlot()) return null;                     // every slot is on screen right now
    if (ctx.budget && !atOnce && ctx.state?.mode !== 'title') { if (!sewing) { sewing = ctx.budget.add('person', personSteps(a.spec, lod), { priority: 6, done: (p) => { sewing = null; fit(a, lod, p); }, fail: () => { sewing = null; a.geo[lod] = undefined; } }); } return null; }
    if (budget <= 0) return null; budget--; fit(a, lod, buildPerson(a.spec, lod)); return null;
  }
  // One body at a time, sewn between frames: 15800 vertices in one go inside the render call was the hitch of every walk through a crowd.
  let sewing = null, atOnce = false; const freeSlot = () => { if (slots.length < SLOTS) return true; for (const s of slots) if (s.a.used < clock - 0.6) return true; return false; };
  function fit(a, lod, p) {
    a.born[lod] = turn; if (a.geo[lod] !== null) { p.geometry.dispose(); return; } if (lod === 1) { a.geo[1] = batch.addGeometry(p.geometry); p.geometry.dispose(); return; }
    let s = slots.length < SLOTS ? null : slots.reduce((m, x) => x.a.used < m.a.used ? x : m, slots[0]); if (s && s.a.used >= clock - 0.6) { p.geometry.dispose(); return; }
    if (p.verts > V0 || p.tris * 3 > I0) { a.geo[0] = undefined; p.geometry.dispose(); return; }
    if (!s) { s = { id: batch.addGeometry(p.geometry, V0, I0), a }; slots.push(s); } else { for (const c of list) if (c.arch === s.a && c.lod === 0) setLod(c, 1); s.a.geo[0] = null; batch.setGeometryAt(s.id, p.geometry); s.a = a; } a.geo[0] = s.id; a.used = clock; p.geometry.dispose();
  }
  const propGeo = (name, far) => { const k = name + (far ? 1 : 0); let g = props.get(k); if (g === undefined) { const b = buildProp(name, far ? 2 : 0); g = batch.addGeometry(b); b.dispose(); props.set(k, g); } return g; };
  function setLod(c, lod) { let g = ensure(c.arch, lod); while (g === null || g === undefined) { lod++; g = lod > 2 ? c.arch.geo[2] : c.arch.born[lod] < turn ? c.arch.geo[lod] : null; if (lod > 2) { lod = 2; break; } } if (c.lod === lod && c.geoId === g) return; c.lod = lod; c.geoId = g; batch.setGeometryIdAt(c.inst, g); if (c.prop) batch.setGeometryIdAt(c.propInst, propGeo(c.prop, lod === 2)); }
  function writeInst(i, row, wet, flash) { const d = inst.image.data, o = i * 4; d[o] = row; d[o + 1] = row; d[o + 2] = wet; d[o + 3] = flash; inst.needsUpdate = true; }

  function make({ role = 'youth', seed = (Math.random() * 1e6) | 0, outfit, gait } = {}) {
    if (!freeRows.length) return ghost(role); const spec = personSpec(role, seed, outfit), a = arch(spec), row = freeRows.pop(), group = new THREE.Group(); group.name = 'person:' + spec.role; const gx = spec.scale * (spec.girth || 1); group.scale.set(gx, spec.scale, gx); ctx.scene.add(group);
    paletteRow(spec.pal, pal.image.data, row * NS * 4); pal.needsUpdate = true; const id = batch.addInstance(a.geo[2]), pid = batch.addInstance(a.geo[2]); batch.setVisibleAt(pid, false); writeInst(id, row, 1, 0); writeInst(pid, row, 0.4, 0); batch.setMatrixAt(id, ZERO);
    const u = (Math.abs(Math.sin(seed * 12.9898 + 4.1)) * 43758.5453) % 1, rig = new Rig(a.sk), an = new Animator(a.sk, gait || spec.gait, u); an.st.strapH = 1.53 / spec.scale;
    const c = {
      spec, role: spec.role, name: spec.name, seed, group, rig, anim: an, sk: a.sk, arch: a, row, inst: id, propInst: pid, prop: null, lod: 2, geoId: a.geo[2], alive: true, visible: true, height: a.sk.h * spec.scale, radius: 0.26, blinkT: 1 + u * 3, look: null, gaze: 0, gy: 0, gp: 0, dist: 0, skipN: 0, acc: 0, talkT: 0, mood: 0, bubbleY: a.sk.h * spec.scale + 0.28, seat: null, priority: !!spec.cast,
      /** name: idle walk run sprint jump fall land tumble getup sit eat drive passenger ride helm swim climb open talk listen cheer clap dance dig crane taichi lean crouch cower shocked shout wave phone carry. speed in m/s for locomotion. */
      setAnim(name, speed) { an.set(name, speed === undefined ? undefined : speed / spec.scale); },
      get animName() { return an.name; },
      setOverlay(name) { an.setOverlay(name); },
      /** Put a prop in hand (phone camera fan umbrella bowl tray cup shovel megaphone bagbox tin) or null. The matching arm pose follows unless pose === false. */
      setProp(name, pose) { if (name && !PROPS[name]) name = null; if (c.prop === name) return; c.prop = name; rig.uprightR = name ? (PROPS[name].two ? 2 : PROPS[name].up ? 1 : 0) : 0; batch.setVisibleAt(pid, !!name && c.visible); if (name) batch.setGeometryIdAt(pid, propGeo(name, c.lod === 2)); if (pose !== false) an.setOverlay(name ? (typeof pose === 'string' ? pose : PROP_POSE[name]) : null); },
      /** Look at a world point (Vector3-like, followed live) or null. */
      headLook(target) { c.look = target || null; },
      /** Extra body lean while turning / accelerating (radians); steer/throttle feed driving poses. */
      setLean(turn, acc) { an.st.turnLean = turn; an.st.accLean = acc; }, setDrive(steer, throttle = 0, gLat = 0, gLon = 0, footDown = 0) { const s = an.st; s.steer = steer; s.throttle = throttle; s.gLat = gLat; s.gLon = gLon; s.footDown = footDown; },
      say(secs = 1.6) { c.talkT = secs; }, setMood(m) { c.mood = m; }, setVisible(v) { c.visible = v; batch.setVisibleAt(id, v); batch.setVisibleAt(pid, v && !!c.prop); }, flash(v) { writeInst(id, row, 1, v); },
      /**
       * Seat this person. seat = {parent:Object3D, x, y, z, yaw?, kind:'drive'|'passenger'|'ride'|'sit'|'helm', wheel?:{y,z,r,tilt,floor,feet,ground}}; (x,y,z) is the top of the cushion under the hips
       * in the parent's space. attachTo(null) stands the person back in the scene at the same world place.
       */
      attachTo(seat) {
        if (!seat) { if (c.seat) { group.updateWorldMatrix(true, false); group.matrixWorld.decompose(_v, _q, _s); ctx.scene.add(group); group.position.copy(_v); _s.set(0, 0, 1).applyQuaternion(_q); group.rotation.set(0, Math.atan2(_s.x, _s.z), 0); group.scale.set(gx, spec.scale, gx); c.seat = null; an.set('idle', 0); } return; }
        c.seat = seat; const p = seat.parent || seat.object || seat.group || ctx.scene; p.add(group); group.position.set(seat.x ?? 0, seat.y ?? 0, seat.z ?? 0); group.rotation.set(0, seat.yaw ?? 0, 0); if (seat.wheel) an.st.wheel = { ...an.st.wheel, ...seat.wheel }; else if (seat.kind === 'ride') an.st.wheel = { y: 0.33, z: 0.52, r: 0.28, tilt: 0, floor: -0.42, feet: 0.36, ground: -0.74 }; if (seat.kind === 'sit') { an.st.seatH = 0; } an.set(seat.kind || 'drive');
      },
      /** Advance and pose. Far people are posed less often; pass force to pose now. */
      update(dt, force) {
        if (!c.alive) return; c.acc += dt; const every = c.lod === 2 ? 3 : c.lod === 1 && c.dist > NEAR * 1.7 ? 2 : 1; if (!force && ++c.skipN % every) return; const d = c.acc; c.acc = 0; const out = an.update(d);
        c.blinkT -= d; if (c.blinkT < 0) c.blinkT = 1.6 + Math.random() * 3.6; rig.blink = c.blinkT < 0.16 ? Math.sin(c.blinkT / 0.16 * Math.PI) * 0.88 : 0; rig.breath = Math.sin(an.st.T * (1.5 + Math.min(2.4, an.st.speed * 0.5)));
        let ty = 0, tp = 0, on = 0, gale = 0; if (c.look && c.lod < 2) { const h = c.look.pos || c.look; group.getWorldPosition(_v); const yaw = Math.atan2(h.x - _v.x, h.z - _v.z); _s.set(0, 0, 1).transformDirection(group.matrixWorld); let r = yaw - Math.atan2(_s.x, _s.z); r = Math.atan2(Math.sin(r), Math.cos(r)); const D = Math.hypot(h.x - _v.x, h.z - _v.z); if (Math.abs(r) < 1.9 && D > 0.3) { ty = Math.max(-1.15, Math.min(1.15, r)); tp = -Math.atan2((h.y ?? _v.y + 1.5) - (_v.y + c.height * 0.93), D); tp = Math.max(-0.5, Math.min(0.5, tp)); on = 1; } }
        c.gy = damp(c.gy, ty, 6, d); c.gp = damp(c.gp, tp, 6, d); rig.lookY = c.gy; rig.lookP = c.gp; rig.gazeX = Math.max(-0.42, Math.min(0.42, (ty - c.gy) * 1.4 + (on ? 0 : 0.14 * Math.sin(an.st.T * 0.7 + u * 9)))); rig.gazeY = Math.max(-0.3, Math.min(0.3, tp - c.gp));
        if (c.talkT > 0) { c.talkT -= d; out[C.jaw] = Math.max(out[C.jaw], 0.2 + 0.6 * Math.abs(Math.sin(an.st.T * 8.7) * Math.sin(an.st.T * 5.1 + 1))); } if (c.mood) out[C.brow] += c.mood;
        const W = ctx.seasons?.wind; if (W && W.strength > 0.4 && !c.seat && (an.name === 'idle' || isLoco(an.name))) {   // storm: everybody leans into it, chin down, a little unsteady in the gusts
          const y = group.rotation.y, k = Math.min(1, (W.strength - 0.4) * 2.6), into = -(Math.sin(y) * W.x + Math.cos(y) * W.z), side = Math.cos(y) * W.x - Math.sin(y) * W.z, g = k * (0.8 + 0.2 * Math.sin(an.st.T * 2.7 + u * 9)); out[C.crx] += g * (0.34 * Math.max(0, into) - 0.10 * Math.max(0, -into)); out[C.crz] += g * 0.20 * side; out[C.drx] += g * 0.16 * Math.max(0, into); out[C.squint] = Math.max(out[C.squint], g * 0.8); gale = g; }
        if (c.groundAt && c.lod < 2 && out[C.legLocal] < 0.5) plantFeet(c, out); const st = an.st, v = st.speed * (isLoco(an.name) ? 1 : 0); rig.hairX = damp(rig.hairX, Math.min(0.55, v * 0.075) + 0.05 * Math.sin(st.phase * 12.57) * Math.min(1, v), 7, d); rig.hairZ = damp(rig.hairZ, 0.10 * Math.sin(st.phase * 6.28) * Math.min(1.4, v * 0.5), 9, d); if (gale) rig.hairX = damp(rig.hairX, 0.5 + 0.12 * Math.sin(st.T * 13 + u * 6), 9, d); rig.solve(out); rig.write(bones.image.data, row * ROW * 4); bones.needsUpdate = true;
      },
      /** World position of a named bone (hips, head, handR …). */
      boneWorld(name, out = new THREE.Vector3()) { rig.bone(B[name] ?? 0, out); group.updateWorldMatrix(true, false); return out.applyMatrix4(group.matrixWorld); },
      dispose() { if (!c.alive) return; c.alive = false; batch.deleteInstance(id); batch.deleteInstance(pid); group.removeFromParent(); freeRows.push(row); const i = list.indexOf(c); if (i >= 0) { list[i] = list[list.length - 1]; list.pop(); } },
    };
    c.setPalette = (p) => { paletteRow({ ...spec.pal, ...p }, pal.image.data, row * NS * 4); pal.needsUpdate = true; }; if (spec.prop && outfit?.prop !== false && !spec.cast) c.defaultProp = spec.prop; list.push(c); c.update(0, true); return c;
  }
  /** Put each foot on the real floor (kerbs, stairs, slopes) and let the hips follow the lower one. */
  function plantFeet(c, out) {
    const g = c.group, y0 = g.position.y, k = c.spec.scale, s = Math.sin(g.rotation.y), co = Math.cos(g.rotation.y); let lo = 0; const D = [0, 0];
    for (let i = 0; i < 2; i++) { const o = i ? C.Rx : C.Lx, fx = out[o] * k, fz = (out[o + 2] + 0.05) * k, h = c.groundAt(g.position.x + fx * co + fz * s, g.position.z - fx * s + fz * co, y0 + 0.4) - y0; D[i] = Math.max(-0.28, Math.min(0.28, h)) / k; lo = Math.min(lo, D[i]); }
    c.fl = c.fl === undefined ? D[0] : c.fl + (D[0] - c.fl) * 0.35; c.fr = c.fr === undefined ? D[1] : c.fr + (D[1] - c.fr) * 0.35; c.fh = (c.fh || 0) + (lo - (c.fh || 0)) * 0.25; out[C.Ly] += c.fl; out[C.Ry] += c.fr; out[C.hy] += c.fh;
  }
  /** Capacity fallback: a silent object with the same surface so callers never crash. */
  function ghost(role) { const group = new THREE.Group(); const f = () => {}; return { ghost: true, role, group, spec: personSpec(role, 1), height: 1.7, bubbleY: 2, lod: 2, visible: true, alive: true, setAnim: f, setOverlay: f, setProp: f, headLook: f, setLean: f, setDrive: f, say: f, setMood: f, setVisible: f, flash: f, attachTo: f, update: f, dispose: f, setPalette: f, animName: 'idle', boneWorld: (n, o = new THREE.Vector3()) => group.getWorldPosition(o) }; }

  /** Before drawing: refresh instance matrices from the scene graph and choose LODs for this camera. Runs once per frame. */
  let stamp = -1; const orig = batch.onBeforeRender.bind(batch), camPos = new THREE.Vector3();
  function flush(camera) {
    const f = ctx.clock ? ctx.clock.frame : ++clock; if (camera && camera.isPerspectiveCamera) { lastCam = camera; } if (f === stamp && ctx.clock) return; stamp = f; clock = ctx.clock ? ctx.clock.t : clock; const cam = ctx.camera || lastCam; if (cam) cam.getWorldPosition(camPos); const zoom = cam ? 60 / Math.max(12, cam.fov || 60) : 1; budget = 1; turn++;
    let near = 0, mids = 0; for (const c of list) { c.group.updateWorldMatrix(true, false); const e = c.group.matrixWorld.elements; c.dist = Math.hypot(e[12] - camPos.x, e[13] + 1 - camPos.y, e[14] - camPos.z) / zoom; c.key = c.dist - (c.lod === 0 ? 1.5 : 0) - (c.priority ? 4 : 0) - (c.hero ? 900 : 0); }
    list.sort(byDist); for (const c of list) {
      const shown = c.visible && c.group.visible && inScene(c.group); if (!shown) { batch.setMatrixAt(c.inst, ZERO); if (c.prop) batch.setMatrixAt(c.propInst, ZERO); continue; }
      const hy = c.lod === 0 ? 1.15 : 0.9, wants = near < N0 && (c.dist < NEAR * hy * (c.priority ? 1.5 : 1)) ? 0 : mids < N1 && c.dist < MID * (c.lod <= 1 ? 1.12 : 0.92) ? 1 : 2; if (wants === 0) near++; else if (wants === 1) mids++; if (c.arch.geo[0] !== null && wants === 0) c.arch.used = clock; if (wants !== c.lod || c.arch.geo[c.lod] !== c.geoId) setLod(c, wants);
      batch.setMatrixAt(c.inst, c.group.matrixWorld); if (c.prop) batch.setMatrixAt(c.propInst, c.group.matrixWorld);
    }
  }
  const byDist = (a, b) => a.key - b.key, inScene = (o) => { while (o.parent) { if (!o.visible) return false; o = o.parent; } return o === ctx.scene; };
  batch.onBeforeRender = function (r, s, cam, g, m) { flush(cam); orig(r, s, cam, g, m); };
  // Shadows come from the next simpler mesh, and only near the camera: nobody can tell, and it halves the triangles.
  batch.onBeforeShadow = function (r, o, cam, shadowCam, g, m) {
    flush(cam); const I = batch._instanceInfo; for (const c of list) { const a = I[c.inst], p = I[c.propInst]; c.sv = a.visible; c.pv = p.visible; if (c.dist > SHADOW) a.visible = p.visible = false; else a.geometryIndex = c.lod === 0 && c.arch.geo[1] !== null && c.arch.born[1] < turn && N0 > 1 ? c.arch.geo[1] : c.arch.geo[2]; }
    orig(r, null, shadowCam, g, m); for (const c of list) { const a = I[c.inst]; a.visible = c.sv; I[c.propInst].visible = c.pv; a.geometryIndex = c.geoId; } batch._visibilityChanged = true;
  };
  // `prewarm` builds the geometry a scene will need while a loading screen or fade hides the hitch.
  function prewarm(roles, lod = 0) { atOnce = true; for (const r of roles) { const a = arch(personSpec(r, 1)); a.used = clock; budget = 2; if (lod < 2) ensure(a, 1); if (lod === 0) ensure(a, 0); } atOnce = false; }
  /** Everybody's distant figure once, in the background after the start: the first valet or sailor of the day used to cost 8 ms in the frame that brought them. */
const sew = (list) => ctx.budget?.add('wardrobe', function* () { for (const o of list) { const spec = personSpec(o.role, o.seed ?? 1, o.outfit); if (archs.has(spec.key)) continue; const far = yield* personSteps(spec, 2); yield; if (!archs.has(spec.key)) archs.set(spec.key, { key: spec.key, spec, sk: far.sk, geo: [null, null, batch.addGeometry(far.geometry)], born: [0, 0, 0], used: 0 }); far.geometry.dispose(); yield; } });
  ctx.bus?.on?.('game:ready', () => sew(ROLES.flatMap((role) => [0, 1, 2, 3, 4, 5].map((variant) => ({ role, outfit: { variant } })))));
  void _m; void queue; void SEAT_H;
  return { make, prewarm, sew, list, batch, roles: ROLES, cast: Object.keys(CAST), castInfo: CAST, uniforms: mat.uniforms, capacity: MAX, free: () => freeRows.length, setLod, flush, stats: () => ({ people: list.length, archetypes: archs.size, nearSlots: slots.length }), update() {} };
}
export { NB };
