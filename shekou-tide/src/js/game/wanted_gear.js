// What the patrol puts in your way: water-filled barriers (one instanced mesh, breakable, they burst and splash) and the camera drone with its spotlight.
import * as THREE from 'three';
import { clamp, damp, dampAngle, lerp } from '../core/util.js';

const MAX = 24, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), V = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1);

/** Merge coloured primitives into one geometry with vertex colours. parts: [geometry, hex, x, y, z, rx, ry, rz] */
function merge(parts) {
  const pos = [], nor = [], col = [], idx = []; const c = new THREE.Color(), v = new THREE.Vector3(), n = new THREE.Vector3(), m = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (const [g, hex, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0] of parts) {
    q.setFromEuler(new THREE.Euler(rx, ry, rz)); m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1)); c.set(hex); const b = pos.length / 3, P = g.attributes.position, N = g.attributes.normal;
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); n.fromBufferAttribute(N, i).applyQuaternion(q); pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z); const k = lerp(0.78, 1, clamp(v.y / 0.9)); col.push(c.r * k, c.g * k, c.b * k); }
    if (g.index) for (const i of g.index.array) idx.push(b + i); else for (let i = 0; i < P.count; i++) idx.push(b + i); g.dispose();
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
/** Profile (z,y) extruded along x with bevelled ends: the classic moulded road barrier. */
function mould(prof, hx, bevel) { const s = new THREE.Shape(prof.map(([x, y]) => new THREE.Vector2(x, y))); const g = new THREE.ExtrudeGeometry(s, { depth: hx * 2 - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -(hx - bevel)); g.rotateY(Math.PI / 2); return g; }

export function createBarriers(ctx) {
  const body = mould([[-0.24, 0.05], [0.24, 0.05], [0.24, 0.2], [0.13, 0.42], [0.1, 0.86], [-0.1, 0.86], [-0.13, 0.42], [-0.24, 0.2]], 0.72, 0.035), box = (x, y, z) => new THREE.BoxGeometry(x, y, z), cyl = (r, h) => new THREE.CylinderGeometry(r, r, h, 12);
  const geo = merge([[body, '#e8472a'], [box(0.42, 0.2, 0.32), '#f4f5f2', -0.36, 0.63, 0], [box(0.42, 0.2, 0.32), '#1c8f8c', 0.36, 0.63, 0], [cyl(0.06, 0.05), '#f6f3e6', 0, 0.91, 0], [cyl(0.035, 0.8), '#b8371f', 0.77, 0.45, 0], [cyl(0.035, 0.8), '#b8371f', -0.77, 0.45, 0], [box(0.24, 0.1, 0.52), '#3b1a12', -0.4, 0.05, 0], [box(0.24, 0.1, 0.52), '#3b1a12', 0.4, 0.05, 0]]);
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.52, metalness: 0.02 }), MAX); mesh.count = 0; mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.name = 'wanted:barriers'; ctx.scene?.add(mesh);
  const live = []; let dirty = true;
  const floor = (x, z, y) => ctx.ground?.standHeight?.(x, z, y) ?? ctx.mapq?.heightAt?.(x, z, y) ?? 0;
  return {
    live,
    add(x, z, yaw, y = 1) {
      if (live.length >= MAX) return null; const b = { x, y: floor(x, z, y), z, yaw, pitch: 0, roll: 0, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, state: 0, t: 0, fill: 1 }; dirty = true;
      b.col = ctx.colliders?.addBox(x, z, 0.76, 0.24, yaw, { y0: b.y - 0.1, h: 1, tag: 'prop', breakable: true, breakSpeed: 3, mass: 190, ref: b, onHit(sp, dx, dz) { if (b.state) return; ctx.colliders.remove(b.col); b.col = 0; b.state = 1; const k = Math.min(15, sp * 0.62 + 1); b.vx = dx * k; b.vz = dz * k; b.vy = 1.6 + sp * 0.13; b.wx = sp * 0.35; b.wy = (Math.random() - 0.5) * 7; ctx.bus?.emit('prop:break', { kind: 'barrier', x: b.x, z: b.z, patrol: true }); ctx.water?.splash?.(b.x, b.z, 0.5); for (let i = 0; i < 12; i++) ctx.vehicles?.fx?.puff?.('spray', b.x + (Math.random() - 0.5) * 1.3, b.y + 0.4, b.z + (Math.random() - 0.5) * 1.3, dx * sp * 0.4 + (Math.random() - 0.5) * 6, dz * sp * 0.4 + (Math.random() - 0.5) * 6, 1.3); } });
      live.push(b); return b;
    },
    remove(b) { const i = live.indexOf(b); if (i < 0) return; live.splice(i, 1); if (b.col) ctx.colliders.remove(b.col); dirty = true; },
    clear() { for (const b of [...live]) this.remove(b); },
    update(dt) {
      let moving = dirty; for (const b of live) { if (b.state !== 1) continue; moving = true; b.t += dt; b.vy -= 13 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.pitch += b.wx * dt; b.yaw += b.wy * dt; const g = floor(b.x, b.z, b.y + 1); if (b.y < g) { b.y = g; b.vy = Math.abs(b.vy) > 1.5 ? -b.vy * 0.28 : 0; b.vx *= 0.7; b.vz *= 0.7; b.wx *= 0.5; b.wy *= 0.6; if (!b.vy) b.pitch = damp(b.pitch, Math.round(b.pitch / (Math.PI / 2)) * (Math.PI / 2), 9, dt); } if (b.t > 3 && Math.hypot(b.vx, b.vz) < 0.3) b.state = 2; }
      if (!moving) return; dirty = false; mesh.count = live.length; live.forEach((b, i) => { E.set(b.pitch, b.yaw, b.roll); mesh.setMatrixAt(i, M.compose(V.set(b.x, b.y + Math.abs(Math.sin(b.pitch)) * 0.25, b.z), Q.setFromEuler(E), S)); }); mesh.instanceMatrix.needsUpdate = true; mesh.visible = live.length > 0;
    },
    dispose() { this.clear(); mesh.removeFromParent(); geo.dispose(); mesh.material.dispose(); },
  };
}

export function createDrone(ctx) {
  const group = new THREE.Group(); group.name = 'wanted:drone'; group.visible = false; ctx.scene?.add(group);
  const box = (x, y, z) => new THREE.BoxGeometry(x, y, z), parts = [[new THREE.SphereGeometry(0.34, 18, 12), '#eef2f1', 0, 0, 0], [box(0.5, 0.1, 0.72), '#1c8f8c', 0, 0.1, 0], [new THREE.SphereGeometry(0.13, 12, 10), '#15181b', 0, -0.26, 0.2]];
  for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) parts.push([box(0.07, 0.05, 0.86), '#2a3034', x * 0.34, 0.06, z * 0.34, 0, x * z * Math.PI / 4, 0], [new THREE.CylinderGeometry(0.07, 0.08, 0.14, 10), '#15181b', x * 0.64, 0.1, z * 0.64], [new THREE.TorusGeometry(0.36, 0.022, 6, 22), '#e8472a', x * 0.64, 0.14, z * 0.64, Math.PI / 2, 0, 0]);
  const shell = new THREE.Mesh(merge(parts), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.2 })); shell.scale.setScalar(1.5); group.add(shell);
  const rotors = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xcfd8d8, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide })); { const g = []; for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) g.push([new THREE.CircleGeometry(0.5, 20), '#ffffff', x * 0.96, 0.24, z * 0.96, -Math.PI / 2, 0, 0]); rotors.geometry = merge(g); } group.add(rotors);
  const uni = { uK: { value: 0 }, uT: { value: 0 } };
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 1, 1, 40, 1, true), new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vU; varying float vF; void main(){ vU=uv; vec4 p=modelViewMatrix*vec4(position,1.); vec3 n=normalize(normalMatrix*vec3(normal.x,0.,normal.z)); vF=abs(dot(n,normalize(-p.xyz))); gl_Position=projectionMatrix*p; }',
    fragmentShader: 'uniform float uK; varying vec2 vU; varying float vF; void main(){ float a=pow(vF,1.6)*pow(vU.y,1.3)*uK*.32; gl_FragColor=vec4(vec3(.82,.95,1.)*a,a); }' }));
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vU; void main(){ vU=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float uK; varying vec2 vU; void main(){ float r=length(vU), a=(smoothstep(1.,.72,r)*.55+smoothstep(1.,.95,r)*smoothstep(.86,.95,r)*.35)*uK*.5; gl_FragColor=vec4(vec3(.85,.96,1.)*a,a); }' })); pool.rotation.x = -Math.PI / 2;
  cone.frustumCulled = pool.frustumCulled = false; const beam = new THREE.Group(); beam.add(cone, pool); beam.visible = false; ctx.scene?.add(beam);
  const d = {
    kind: 'drone', role: 'drone', active: false, pos: new THREE.Vector3(), vel: new THREE.Vector3(), yaw: 0, aim: new THREE.Vector3(), r: 9, battery: 0, alert: true, cone: { range: 30, half: Math.PI }, seen: false,
    launch(x, z, secs) { d.active = true; d.battery = secs; d.pos.set(x, 30, z); d.vel.set(0, 0, 0); d.aim.set(x, 0, z); d.k = 0; },
    recall() { d.battery = 0; }, kill() { d.active = false; group.visible = beam.visible = false; },
    /** target {x,y,z} to light up; flies with real inertia so a sharp turn shakes it off for a moment */
    update(dt, target, top) {
      if (!d.active) return; d.battery -= dt; const home = d.battery <= 0, tx = home ? d.pos.x + 200 : target.x, tz = home ? d.pos.z + 60 : target.z, dx = tx - d.pos.x, dz = tz - d.pos.z, D = Math.hypot(dx, dz) || 1, sp = Math.min(top, Math.max(0, D - 7) * 1.5);
      d.vel.x = damp(d.vel.x, dx / D * sp, 1.5, dt); d.vel.z = damp(d.vel.z, dz / D * sp, 1.5, dt); d.pos.x += d.vel.x * dt; d.pos.z += d.vel.z * dt; const g = ctx.mapq?.heightAt?.(d.pos.x, d.pos.z, 60) ?? 0; d.pos.y = damp(d.pos.y, home ? 95 : g + 24, home ? 0.5 : 1.2, dt); if (home && d.pos.y > 80) return d.kill();
      d.aim.x = damp(d.aim.x, target.x, 3.2, dt); d.aim.z = damp(d.aim.z, target.z, 3.2, dt); d.aim.y = target.y || 0; d.yaw = dampAngle(d.yaw, Math.atan2(dx, dz), 3, dt); d.k = damp(d.k || 0, home ? 0 : 1, 2, dt);
      group.visible = true; group.position.copy(d.pos); group.rotation.set(clamp(d.vel.length() * 0.012, 0, 0.4), d.yaw, 0, 'YXZ'); rotors.material.opacity = 0.16 + 0.1 * Math.random(); uni.uK.value = d.k * lerp(0.3, 1, ctx.sun?.night ?? 0);
      const R = 5.2; V.copy(d.aim).sub(d.pos); const L = V.length(); beam.visible = !home && L < 70; if (beam.visible) { cone.scale.set(R, L, R); cone.position.copy(d.pos).addScaledVector(V, 0.5); Q.setFromUnitVectors(S.set(0, -1, 0), V.multiplyScalar(1 / L)); cone.quaternion.copy(Q); S.set(1, 1, 1); pool.position.set(d.aim.x, d.aim.y + 0.1, d.aim.z); pool.scale.set(R * 1.08, R * 1.08, 1); }
    },
    dispose() { group.removeFromParent(); beam.removeFromParent(); },
  };
  return d;
}
