// World-space beacons for markers: a thin ring on the ground with a small floating badge, race gates, bottle caps and a few mission props. Everything is instanced: about eight draw calls.
// No light columns: things you may start show within NEAR metres only, goals of a running mission within FAR; beyond that the HUD arrow and the maps point the way.
import { KINDS, kindOf, sprite } from '../../ui/mapdraw.js';
const NEAR = 42, FAR = 120, CELL = 64, COLS = 8, NAMES = Object.keys(KINDS), ROWS = Math.ceil(NAMES.length / COLS);
const COL = { objective: 0xff7a3c, car: 0x6fd0e6, person: 0xffd27a, mission: 0xff7a3c, gig: 0x39c6b4, race: 0x7fb6d6, shop: 0x6fe08f, garage: 0x6fe08f, photo: 0x9fc0cc, stunt: 0xffd27a, cap: 0xffd27a, gate: 0x7ff0e0, danger: 0xff4b3a };
const MAX = 40;
export function createFx(ctx) {
  const T = ctx.THREE; if (!T?.InstancedMesh || !ctx.scene?.add) return { update() {}, dispose() {} };
  const root = new T.Group(); root.name = 'mission-fx'; ctx.scene.add(root);
  const fade = (color, op, side = T.DoubleSide) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side, uniforms: { uT: { value: 0 }, uOp: { value: op }, uFar: { value: FAR } }, vertexShader: 'varying vec2 vUv; varying vec3 vC; varying float vD; void main(){ vUv=uv; vC=instanceColor; vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.); vD=length(p.xyz); gl_Position=projectionMatrix*p; }', fragmentShader: 'uniform float uT,uOp,uFar; varying vec2 vUv; varying vec3 vC; varying float vD; void main(){ float h=1.-vUv.y; float a=h*h*(.85+.15*sin(uT*2.4))*smoothstep(2.5,9.,vD)*smoothstep(uFar,uFar*.8,vD); gl_FragColor=vec4(vC,a*uOp); }' });
  const inst = (geo, mat, n = MAX) => { const m = new T.InstancedMesh(geo, mat, n); m.count = 0; m.frustumCulled = false; m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); root.add(m); return m; };
  const wall = fade(0, 0.8), std = (c, r = 0.5, me = 0, em = 0) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: me, emissive: em, emissiveIntensity: em ? 0.5 : 0 });
  // a crown cap: fluted rim, dished top
  const capG = new T.CylinderGeometry(0.42, 0.5, 0.16, 42, 1); { const p = capG.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + 0.07 * Math.sign(Math.sin(a * 21)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } capG.computeVertexNormals(); capG.rotateX(Math.PI / 2); }
  const crateG = new T.BoxGeometry(1.5, 1.1, 1.5), buoyG = new T.LatheGeometry([[0, -0.6], [0.7, -0.5], [0.85, 0], [0.6, 0.5], [0.22, 0.9], [0.16, 1.9], [0, 2]].map(([x, y]) => new T.Vector2(x, y)), 18), tinG = new T.CylinderGeometry(0.2, 0.2, 0.15, 32);
  const rampS = new T.Shape(); rampS.moveTo(-5, 0); rampS.lineTo(5, 0); rampS.lineTo(5, 2.4); rampS.lineTo(-5, 0.05); const rampG = new T.ExtrudeGeometry(rampS, { depth: 6, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 1 }); rampG.translate(0, 0, -3); rampG.rotateY(-Math.PI / 2);
  /** the same badges as on the maps, turned to the lens; aBadge = cell, how far it shows */
  function badgeMat() {
    let map = null; if (globalThis.document?.createElement && globalThis.Path2D) { const c = document.createElement('canvas'); c.width = COLS * CELL; c.height = ROWS * CELL; const g = c.getContext?.('2d'); if (g?.drawImage) { NAMES.forEach((n, i) => g.drawImage(sprite(n, CELL - 14), (i % COLS) * CELL + 4, Math.floor(i / COLS) * CELL + 4)); map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; } }
    return new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: map } }, vertexShader: `attribute vec2 aBadge; varying vec2 vUv; varying float vA; void main(){ float i=aBadge.x; vUv=(vec2(mod(i,${COLS}.),floor(i/${COLS}.))+vec2(uv.x,1.-uv.y))/vec2(${COLS}.,${ROWS}.); vUv.y=1.-vUv.y; vec4 p=viewMatrix*vec4(instanceMatrix[3].xyz,1.); float d=length(p.xyz); vA=smoothstep(aBadge.y,aBadge.y*.8,d)*smoothstep(1.2,3.,d); p.xy+=position.xy*instanceMatrix[1].y*(1.+max(0.,d-14.)*.02); gl_Position=projectionMatrix*p; }`, fragmentShader: 'uniform sampler2D map; varying vec2 vUv; varying float vA; void main(){ vec4 c=texture2D(map,vUv); float a=c.a*vA; if(a<.02) discard; gl_FragColor=vec4(c.rgb*.9,a); }' });
  }
  const M = { ring: inst(new T.CylinderGeometry(1, 1, 1, 40, 1, true), wall), badge: inst(new T.PlaneGeometry(1, 1), badgeMat()), gate: inst(new T.TorusGeometry(1, 0.035, 8, 48), new T.MeshBasicMaterial({ transparent: true, opacity: 0.9, toneMapped: false }), 6), cap: inst(capG, std(0xffffff, 0.32, 0.75, 0x5a3a08), 64),
    crate: inst(crateG, std(0xa9743c, 0.8), 8), buoy: inst(buoyG, std(0xff6a2a, 0.45), 10), ramp: inst(rampG, std(0xf0b23c, 0.6), 2), tin: inst(tinG, std(0xc0563a, 0.45, 0.6), 2) };
  const aBadge = new T.InstancedBufferAttribute(new Float32Array(MAX * 2), 2); M.badge.geometry.setAttribute('aBadge', aBadge); const badge = (o, x, y, z, R, kind = o.kind) => { const i = M.badge.count; if (i >= MAX) return; put(M.badge, x, y, z, 0, 0.85, 0.85, 0.85); aBadge.setXY(i, Math.max(0, NAMES.findIndex((n) => KINDS[n] === kindOf(kind))), R); aBadge.needsUpdate = true; };
  const m4 = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(), up = new T.Vector3(0, 1, 0), col = new T.Color(); let t = 0;
  const put = (mesh, x, y, z, yaw, sx, sy, sz, c) => { if (mesh.count >= mesh.instanceMatrix.count) return; const i = mesh.count++; m4.compose(p.set(x, y, z), q.setFromAxisAngle(up, yaw), s.set(sx, sy, sz)); mesh.setMatrixAt(i, m4); if (c !== undefined) mesh.setColorAt(i, col.set(c)); };
  const floor = (o) => { if (Number.isFinite(o.y)) return o.y; const pl = ctx.player?.pos, near = pl && Math.hypot(pl.x - o.x, pl.z - o.z) < 60; let y = 0; try { y = ctx.ground?.standHeight?.(o.x, o.z, near ? (pl.y || 0) + 2 : 60) ?? ctx.mapq?.heightAt?.(o.x, o.z, 60) ?? 0; } catch { y = 0; } return Number.isFinite(y) ? Math.max(y, -1.4) : 0; };
  return {
    root, floor,
    update(dt, marks, caps) {
      t += dt; wall.uniforms.uT.value = t; for (const k in M) M[k].count = 0; const f = ctx.drones?.flying?.pos || ctx.player?.vehicle?.pos || ctx.player?.pos || ctx.focus, cine = ctx.state?.mode === 'cutscene';
      for (const o of marks) {
        if (o.hidden || o.mesh === 'none') continue; const d = Math.hypot(o.x - f.x, o.z - f.z); const live = !!(ctx.missions?.active || !o.act), R = live ? FAR : NEAR; if (d > (o.kind === 'gate' || o.mesh === 'ramp' ? 900 : R + 12)) continue; const c = o.color ?? COL[o.kind] ?? 0xffffff; const y = floor(o), bob = Math.sin(t * 2.2 + o.x) * 0.07;
        if (o.mesh === 'crate') { put(M.crate, o.x, -1.25 + Math.sin(t * 1.6 + o.x) * 0.18, o.z, t * 0.2 + o.z, 1, 1, 1, 0xffffff); if (!cine) badge(o, o.x, 1.5 + bob, o.z, R, 'crate'); continue; }
        if (o.mesh === 'parcel') { put(M.crate, o.x, y + 0.42, o.z, o.x, 0.62, 0.62, 0.62, 0xffffff); if (!cine) badge(o, o.x, y + 1.6 + bob, o.z, R, 'delivery'); continue; }
        if (o.mesh === 'cap') { put(M.cap, o.x, y + 1.1 + Math.sin(t * 2.2 + o.x) * 0.12, o.z, t * 2.6, 1, 1, 1, 0xffc65a); continue; }
        if (o.mesh === 'tin') { put(M.tin, o.x, y + 0.2, o.z, 0, 1, 1, 1, 0xffffff); continue; }
        if (o.mesh === 'ramp') put(M.ramp, o.x, -1.7, o.z, (o.yaw || 0) + Math.PI / 2 * 0, 1, 1, 1, 0xffffff); if (cine) continue;
        if (o.kind === 'gate') { const w = (o.next ? 0.7 : 1) * 6; put(M.gate, o.x, y + 3.2, o.z, o.yaw || 0, w, w * 0.8, w, o.next ? 0x3f8f8a : o.last ? 0xffd27a : c); if (o.sea ?? y < -1) { const cy = Math.cos(o.yaw || 0), sy = Math.sin(o.yaw || 0); put(M.buoy, o.x + cy * 7, -1.5 + Math.sin(t * 1.5) * 0.1, o.z - sy * 7, t * 0.3, 1, 1, 1, 0xff6a2a); put(M.buoy, o.x - cy * 7, -1.5 + Math.sin(t * 1.5 + 2) * 0.1, o.z + sy * 7, t * 0.3, 1, 1, 1, 0xf7f3e8); } continue; }
        if (o.kind === 'danger' || o.kind === 'car' || o.kind === 'person') { badge(o, o.x, y + (o.kind === 'person' ? 2.5 : 2.9) + bob, o.z, R); if (o.kind === 'person') put(M.ring, o.x, y + 0.13, o.z, 0, 0.9, 0.2, 0.9, c); continue; }
        const r = o.ring ?? (o.r ? Math.min(live ? 6 : 1.8, o.r * 0.45) : 2); if (!(o.kind === 'stunt' && o.passive)) put(M.ring, o.x, y + 0.15, o.z, 0, r, 0.24, r, c); badge(o, o.x, y + 2.35 + bob, o.z, R);
      }
      if (caps) for (const o of caps) { if (o.got) continue; const dx = o.x - f.x, dz = o.z - f.z; if (dx * dx + dz * dz > 170 * 170) continue; o.y ??= floor(o); put(M.cap, o.x, o.y + 1 + Math.sin(t * 2 + o.x) * 0.12, o.z, t * 2.2 + o.z, 1, 1, 1, 0xffc65a); }
      for (const k in M) { const m = M[k]; m.visible = m.count > 0; if (m.count) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } }
    },
    dispose() { ctx.scene.remove(root); for (const k in M) { M[k].geometry.dispose(); M[k].material.dispose(); } },
  };
}
