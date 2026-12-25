// METRO entrances at street level: a glass pavilion under a rolling white canopy, or the open flight inside the two old station halls.
// Outside parts use the landmarks' shared material (sun, rain, night glow); the flight itself is the same self-lit model as below ground.
import * as THREE from 'three';
import { Geo, mat, PAT, makeUber, frame } from '../landmarks/kit.js';
import { IG, P, S, surf, material, treads } from './geo.js';
import { buildTube, Walls } from './station.js';
import { EXITS, YT, L0, HOLE1, W } from './plan.js';
const WHITE = mat('#f0eee8', 0.4), STONE = mat('#b7b0a4', 0.75, 0, 0, PAT.pavers, 0.9), WOOD = mat('#b98a56', 0.55, 0, 0, PAT.planks, 0.3), STEEL = mat('#b9bec2', 0.32, 0.85), TEAL = mat('#0d6f63', 0.4), DARK = mat('#2b3036', 0.5, 0.3), LAMP = mat('#ffe2b4', 0.6, 0, 0.55), HW = 2.5, KERB = 0.15;

export function createStreet(ctx, sa) {
  const uber = makeUber(), glassM = new THREE.MeshStandardMaterial({ color: 0x9fc4c4, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.3 }), signTex = sa.atlas.texture(), signM = material(signTex), list = [], low = ctx.quality.name === 'low';
  for (const e of EXITS) {
    const g = new Geo(), F = frame(e.x, e.z, e.yaw), gl = [], sg = new IG(), hall = !!e.building, wal = new Walls(), back = HOLE1 + 0.35; if (low) g.slim = true; g.setFrame(F); sg.frame(e.x, 0, e.z, e.yaw);
    const gq = (a, b, c, d) => { for (const p of [a, b, c, a, c, d]) { const q = F(p[0], p[2]); gl.push(q[0], p[1], q[1]); } };
    // plinth: two steps, lobby floor, coping round the flight
    g.box(0, 0, -0.18 + (L0 + 0.18) / 2 - 0.09, HW * 2 + 0.3, YT, L0 + 0.36, STONE, { skip: 'b' }); g.box(0, 0, -0.54, HW * 2 + 0.3, 0.3, 0.36, STONE, { skip: 'bs' }); for (const s of [-1, 1]) g.box(s * (HW - 0.02), 0, (L0 + back) / 2, 0.34, YT, back - L0, STONE, { skip: 'b' }); g.box(0, 0, back - 0.17, HW * 2 + 0.3, YT, 0.34, STONE, { skip: 'b' }); for (const l of [-0.7, -0.34]) g.box(0, (l < -0.5 ? 0.3 : YT) + 0.001, l + 0.04, HW * 2 + 0.3, 0.006, 0.07, mat('#d9a21b', 0.7)); g.box(0, YT + 0.001, L0 - 0.5, HW * 1.7, 0.006, 0.5, mat('#d9a21b', 0.75));
    const h = hall ? 1.15 : 2.75, y0 = YT; for (const s of [-1, 1]) { const x = s * HW; gq([x, y0 + (hall ? 0 : 0.55), hall ? L0 - 0.1 : -0.1], [x, y0 + (hall ? 0 : 0.55), back], [x, y0 + h, back], [x, y0 + h, hall ? L0 - 0.1 : -0.1]); if (!hall) g.box(x, y0, back / 2 - 0.05, 0.14, 0.55, back + 0.1, STONE); g.box(x, y0 + h - 0.03, (hall ? L0 - 0.1 + back : back) / 2, 0.07, 0.06, hall ? back - L0 + 0.1 : back + 0.1, STEEL); const n = 5, z0 = hall ? L0 - 0.1 : -0.05; for (let i = 0; i <= n; i++) g.box(x, y0, z0 + (back - z0) * i / n, 0.07, h, 0.07, WHITE); wal.seg(e.at(x, z0), e.at(x, back), 0.07, -0.2, (hall ? 1.15 : 3) + YT + 0.2, { camera: hall ? false : undefined }); }
    gq([-HW, y0 + (hall ? 0 : 0.55), back], [HW, y0 + (hall ? 0 : 0.55), back], [HW, y0 + h, back], [-HW, y0 + h, back]); if (!hall) g.box(0, y0, back, HW * 2, 0.55, 0.14, STONE); g.box(0, y0 + h - 0.03, back, HW * 2, 0.06, 0.07, STEEL); wal.seg(e.at(-HW, back), e.at(HW, back), 0.07, -0.2, (hall ? 1.15 : 3) + YT + 0.2, { camera: hall ? false : undefined });
    wal.seg(e.at(-HW, -0.1), e.at(HW, -0.1), 0.12, -0.2, 4, { camera: false, wheelsOnly: true, tag: 'metromouth' });
    const top = hall ? 3.45 : 3.12, fl = hall ? -0.55 : -1.86; // fascia: in front of the canopy's edge
    if (!hall) { // canopy: one wave along the flight, timber underneath
      const Y = (u, v) => { const l = -1.7 + v * (back + 2.6), w = (u - 0.5) * 2; return 3.36 + 0.34 * Math.sin(l * 0.62 + 0.5) + 0.16 * Math.cos(w * 2.2) - 0.10 * w * w; }, X = (u) => (u - 0.5) * 6.7, Z = (v) => -1.7 + v * (back + 2.6), nu = low ? 6 : 12, nv = low ? 10 : 22; g.grid(nu, nv, (u, v) => [X(u), Y(u, v), Z(v)], WHITE, {}); g.grid(nu, nv, (u, v) => [X(1 - u), Y(1 - u, v) - 0.14, Z(v)], WOOD, {}); for (const s of [0, 1]) g.grid(nv, 1, (u, v) => { const q = s ? 1 - u : u; return [X(s), Y(s, q) - 0.14 * (1 - v), Z(q)]; }, WHITE, {}); for (const s of [0, 1]) g.grid(nu, 1, (u, v) => { const q = s ? u : 1 - u; return [X(q), Y(q, s) - 0.14 * (1 - v), Z(s)]; }, WHITE, {});
      for (const l of [0.3, 3.4, 6.4]) for (const w of [-0.9, 0.9]) g.box(w, 3.02 + 0.34 * Math.sin(l * 0.62 + 0.5) + 0.08, l, 0.16, 0.05, 1.5, LAMP); for (const s of [-1, 1]) for (const l of [-0.05, back / 2, back]) g.cyl(s * HW, y0 + h - 0.1, l, 0.05, 0.05, 0.75 + 0.34 * Math.sin(l * 0.62 + 0.5), 8, WHITE, { open: true });
    } else for (const s of [-1, 1]) g.bar(s * (HW + 0.05), KERB, -0.35, s * (HW + 0.05), top + 0.3, -0.35, 0.07, WHITE, 8);
    g.box(0, top - 0.36, fl, HW * 2 + 0.7, 0.72, 0.2, TEAL); const t = sa.front[e.key], em = surf('#ffffff', P.box, 0, 0.28); sg.sign(t, 0, top, fl - 0.12, Math.PI, 5.5, 0.64, em); sg.sign(t, 0, top, fl + 0.12, 0, 5.5, 0.64, em);
    // totem by the kerb and the e-bike notice
    { const w = hall ? -4.2 : -3.7, l = -1.5; g.box(w, 0, l, 0.95, 0.2, 0.42, DARK); g.box(w, 0.2, l, 0.86, 3.5, 0.24, TEAL); const q = sa.totem[e.key]; sg.sign(q, w, 2.86, l - 0.126, Math.PI, 0.84, 1.52, em); sg.sign(q, w, 2.86, l + 0.126, 0, 0.84, 1.52, em); wal.seg(e.at(w - 0.43, l), e.at(w + 0.43, l), 0.13, -0.2, 4, { camera: false }); }
    g.bar(HW + 0.55, KERB, -0.9, HW + 0.55, 1.75, -0.9, 0.03, STEEL, 6); sg.sign(sa.ebike, HW + 0.55, 1.42, -0.94, Math.PI, 0.5, 0.65, surf('#ffffff', P.box, 0, 0.05)); g.box(HW + 0.55, 1.08, -0.91, 0.54, 0.68, 0.02, DARK);
    for (let i = 0; i < sg.n; i++) { const o = i * 3; sg.lit[o] = sg.lit[o + 1] = sg.lit[o + 2] = 0.7; }
    const grp = new THREE.Group(); grp.name = 'metroGate' + e.key; grp.visible = false; const geo = g.build(), m = new THREE.Mesh(geo, uber); m.castShadow = true; m.receiveShadow = true; m.matrixAutoUpdate = false; const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(gl, 3)); gg.computeVertexNormals(); const gm = new THREE.Mesh(gg, glassM); gm.renderOrder = 3; gm.matrixAutoUpdate = false; const sm = new THREE.Mesh(sg.build(), signM); sm.matrixAutoUpdate = false; grp.add(m, gm, sm); ctx.scene.add(grp);
    for (const [l, r, i] of [[-2.5, 9, 0.9], [3, 8, 1], [7, 6, 0.7]]) { const p = e.at(0, l); ctx.sky?.addGlow?.(p[0], p[1], r, '#ffe0b0', i); }
    list.push({ e, grp, walls: wal.list, well: null });
  }
  return { list, signTex, uber,
    /** The flight below the pavement, built the first time the player comes close. */
    ensureWell(q, T, ST, common) { if (q.well) return; const t = buildTube(q.e, T, ST, 0), M0 = material(common), g = new THREE.Group(); const add = (b, m, ro = 0) => { const geo = b.build(); if (!geo) return; const o = new THREE.Mesh(geo, m); o.renderOrder = ro; o.matrixAutoUpdate = false; g.add(o); }; add(t.g, M0); add(t.a, M0); add(t.gl, material(common, { glass: true }), 3); const s = new THREE.Mesh(treads(t.lanes), material(common, { steps: true })); s.matrixAutoUpdate = false; g.add(s); q.grp.add(g); q.well = g; return t.wal.list; } };
}
void S; void W;
