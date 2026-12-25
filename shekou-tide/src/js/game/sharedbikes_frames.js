// Painted parking bays for the shared bikes: white lines, slot ticks and a whale on the paving, one mesh for the whole city.
import * as THREE from 'three';
import { Geo } from '../world/props_geo.js';
import { uvOf, WHITE } from '../world/props_tex.js';
import { propMaterial } from '../world/props_mat.js';

const GAP = 0.62, DEEP = 0.98;
export function createFrames(ctx) {
  const list = [], props = ctx.props, grid = new Map(), key = (x, z) => Math.floor(x / 24) + ',' + Math.floor(z / 24); let mesh = null;
  const floor = (x, z) => { const h = ctx.ground?.standHeight?.(x, z, 1); return Number.isFinite(h) ? h : 0; }, out = [];
  const blocked = (x, z, y) => ctx.colliders.circle(x, z, 0.5, y + 0.3, out, 1.2).length > 0;
  function build() {
    if (!props?.items) return; const rows = new Map(); for (const it of props.items) if ((it.kind === 'bike' || it.kind === 'whalee') && it.row && it.state === 0) { const r = rows.get(it.row); if (r) r.push(it); else rows.set(it.row, [it]); }
    for (const [id, r] of rows) {
      if (r.length < 5 || r.some((i) => Math.abs(i.lean || 0) > 0.5)) continue; r.sort((a, b) => a.rowI - b.rowI); const a = r[0], b = r[r.length - 1], L = Math.hypot(b.x - a.x, b.z - a.z) || 1, ux = (b.x - a.x) / L, uz = (b.z - a.z) / L; let s0 = -GAP * 0.62, s1 = L + GAP * 0.62, y = floor((a.x + b.x) / 2, (a.z + b.z) / 2);
      // room for a few more bikes at the ends, where the paving is free
      for (let n = 0; n < 3; n++) { const s = s1 + GAP * 0.5; if (!blocked(a.x + ux * s, a.z + uz * s, y) && Math.abs(floor(a.x + ux * s, a.z + uz * s) - y) < 0.03) s1 += GAP; else break; } for (let n = 0; n < 2; n++) { const s = s0 - GAP * 0.5; if (!blocked(a.x + ux * s, a.z + uz * s, y) && Math.abs(floor(a.x + ux * s, a.z + uz * s) - y) < 0.03) s0 -= GAP; else break; }
      const m = (s0 + s1) / 2; add({ id, x: a.x + ux * m, z: a.z + uz * m, y, ux, uz, half: (s1 - s0) / 2, deep: DEEP, ox: a.x, oz: a.z, k0: Math.round((s0 + GAP * 0.62) / GAP), k1: Math.round((s1 - GAP * 0.62) / GAP), yaw: a.yaw });
    }
  }
  function add(f) { list.push(f); const k = key(f.x, f.z), c = grid.get(k); if (c) c.push(f); else grid.set(k, [f]); return f; }
  function paint() {
    if (!list.length || !props?.material) return; const g = new Geo(WHITE), W = [0.86, 0.87, 0.84], M = [0.75, 0, 0.05, 0], N = [0, 1, 0], uv = uvOf('bikebay'), w = [WHITE, WHITE, WHITE, WHITE];
    for (const f of list) {
      const P = (s, d) => { const x = f.x + f.ux * s - f.uz * d, z = f.z + f.uz * s + f.ux * d; return [x, f.y + 0.014, z]; }, rect = (s0, s1, d0, d1, uvs = w, col = W) => { const p = [P(s0, d0), P(s1, d0), P(s1, d1), P(s0, d1)], up = (p[1][2] - p[0][2]) * (p[2][0] - p[0][0]) - (p[1][0] - p[0][0]) * (p[2][2] - p[0][2]) > 0; if (!up) { p.reverse(); uvs = [...uvs].reverse(); } g.quad(p, N, uvs, col, M); }, h = f.half, D = f.deep, t = 0.045;
      rect(-h, h, -D, -D + t * 2); rect(-h, h, D - t * 2, D); rect(-h, -h + t * 2, -D + t * 2, D - t * 2); rect(h - t * 2, h, -D + t * 2, D - t * 2); for (let s = -h + GAP; s < h - GAP * 0.6; s += GAP) for (const d of [-1, 1]) rect(s - t * 0.6, s + t * 0.6, d > 0 ? D - 0.36 : -D + t * 2, d > 0 ? D - t * 2 : -D + 0.36);
      rect(h - 1.36, h - 0.2, -0.58, 0.58, [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]]);
    }
    const mat = propMaterial(props.material.map, props.uniforms); delete mat.defines.SEE_THROUGH; mat.polygonOffset = true; mat.polygonOffsetFactor = -2; mat.polygonOffsetUnits = -4; mesh = new THREE.Mesh(g.build(), mat); mesh.name = 'bikebays'; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = -1; ctx.scene.add(mesh);
  }
  build(); paint();
  const api = {
    list, get mesh() { return mesh; },
    /** The bay a bike stands in (centre inside the lines, a hand's breadth of mercy), or null. */
    at(x, z, slack = 0.18) { const i = Math.floor(x / 24), j = Math.floor(z / 24); for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (const f of grid.get(a + ',' + b) || []) { const dx = x - f.x, dz = z - f.z; if (Math.abs(dx * f.ux + dz * f.uz) <= f.half + slack && Math.abs(-dx * f.uz + dz * f.ux) <= f.deep * 0.62 + slack) return f; } return null; },
    nearest(x, z, r = 1e9, ok = () => true) { let b = null, bd = r; for (const f of list) { const d = Math.hypot(f.x - x, f.z - z); if (d < bd && ok(f)) { bd = d; b = f; } } return b; },
    /** Free slot poses of a bay, middle first. */
    slots(f) { const o = []; for (let k = f.k0; k <= f.k1; k++) { const x = f.ox + f.ux * k * GAP, z = f.oz + f.uz * k * GAP; if (!ctx.colliders.circle(x, z, 0.05, f.y + 0.3, out, 1).length) o.push({ x, z, y: f.y, yaw: f.yaw, k, d: Math.hypot(x - f.x, z - f.z) }); } return o.sort((a, b) => a.d - b.d); },
    dispose() { if (mesh) { ctx.scene.remove(mesh); mesh.geometry.dispose(); mesh.material.dispose(); } },
  };
  return api;
}
