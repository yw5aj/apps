// Static 2D collision world with height ranges: polygons, oriented boxes and circles in a spatial hash.
import { pointInPoly } from './util.js';
const CELL = 12;
export function createColliders() {
  const grid = new Map(); const objs = new Map(); let nextId = 1, stamp = 0;
  const key = (i, j) => (i + 4096) * 8192 + (j + 4096);
  function insert(o) {
    o.id = nextId++; o.stamp = 0; o.cells = [];
    for (let i = Math.floor(o.minX / CELL); i <= Math.floor(o.maxX / CELL); i++)
      for (let j = Math.floor(o.minZ / CELL); j <= Math.floor(o.maxZ / CELL); j++) {
        const k = key(i, j); let c = grid.get(k); if (!c) grid.set(k, c = []); c.push(o); o.cells.push(k);
      }
    objs.set(o.id, o); return o.id;
  }
  const base = (opt) => ({ y0: -5, h: 50, tag: 'wall', ref: null, ...opt });
  const api = {
    objs,
    addPoly(poly, opt) {
      let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
      for (const [x, z] of poly) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z); }
      return insert({ ...base(opt), type: 0, poly, minX, maxX, minZ, maxZ });
    },
    addBox(x, z, hx, hz, yaw = 0, opt) {                                         // hx = half width (right), hz = half length (forward)
      const s = Math.sin(yaw), c = Math.cos(yaw);
      const P = [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]].map(([a, b]) => [x + a * c + b * s, z - a * s + b * c]);
      return api.addPoly(P, opt);
    },
    addCircle(x, z, r, opt) { return insert({ ...base(opt), type: 1, x, z, r, minX: x - r, maxX: x + r, minZ: z - r, maxZ: z + r }); },
    get: (id) => objs.get(id),
    remove(id) {
      const o = objs.get(id); if (!o) return; objs.delete(id);
      for (const k of o.cells) { const c = grid.get(k); const i = c.indexOf(o); if (i >= 0) { c[i] = c[c.length - 1]; c.pop(); } }
    },
    /** Push-out contacts for a vertical cylinder. y = feet height, height = cylinder height. Reuses `out`. */
    circle(x, z, r, y = 0, out = [], height = 1.6) {
      out.length = 0; stamp++;
      for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++)
        for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) {
          const cell = grid.get(key(i, j)); if (!cell) continue;
          for (const o of cell) {
            if (o.stamp === stamp) continue; o.stamp = stamp;
            if (y > o.y0 + o.h - 0.05 || y + height < o.y0) continue;
            if (x + r < o.minX || x - r > o.maxX || z + r < o.minZ || z - r > o.maxZ) continue;
            if (o.type === 1) {
              const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz), depth = r + o.r - d;
              if (depth > 0) out.push(d > 1e-6 ? { nx: dx / d, nz: dz / d, depth, obj: o } : { nx: 1, nz: 0, depth, obj: o });
            } else {
              const p = o.poly; let best = 1e18, bx = 0, bz = 0, ex = 0, ez = 0;
              for (let a = 0, b = p.length - 1; a < p.length; b = a++) {
                const ax = p[b][0], az = p[b][1], ux = p[a][0] - ax, uz = p[a][1] - az, L = ux * ux + uz * uz || 1e-9;
                let t = ((x - ax) * ux + (z - az) * uz) / L; t = t < 0 ? 0 : t > 1 ? 1 : t;
                const qx = ax + ux * t, qz = az + uz * t, dd = (x - qx) ** 2 + (z - qz) ** 2;
                if (dd < best) { best = dd; bx = qx; bz = qz; ex = ux; ez = uz; }
              }
              const inside = pointInPoly(x, z, p), d = Math.sqrt(best);
              if (!inside && d >= r) continue;
              let nx = x - bx, nz = z - bz;
              if (d < 1e-5) { const L = Math.hypot(ex, ez) || 1; nx = ez / L; nz = -ex / L; if (pointInPoly(x + nx * 0.05, z + nz * 0.05, p)) { nx = -nx; nz = -nz; } }
              else { nx /= d; nz /= d; if (inside) { nx = -nx; nz = -nz; } }
              out.push({ nx, nz, depth: inside ? r + d : r - d, obj: o });
            }
          }
        }
      return out;
    },
    /** Horizontal ray at height y (or sloped y0→y1). Returns nearest {t (0..1), nx, nz, obj} or null. filter(obj) → false to skip. */
    ray(x0, z0, x1, z1, y = 1, y1 = y, filter) {                                 // walks exactly the cells the ray crosses; allocates only the answer
      stamp++; const dx = x1 - x0, dz = z1 - z0, dy = y1 - y; let best = 1.0000001, hx = 0, hz = 0, ho = null;
      let i = Math.floor(x0 / CELL), j = Math.floor(z0 / CELL); const si = dx > 0 ? 1 : -1, sj = dz > 0 ? 1 : -1, ti = dx ? Math.abs(CELL / dx) : Infinity, tj = dz ? Math.abs(CELL / dz) : Infinity;
      let ni = dx ? ((dx > 0 ? i + 1 : i) * CELL - x0) / dx : Infinity, nj = dz ? ((dz > 0 ? j + 1 : j) * CELL - z0) / dz : Infinity;
      for (let guard = 0; guard < 4000; guard++) {
        const cell = grid.get(key(i, j));
        if (cell) for (let q = 0; q < cell.length; q++) {
          const o = cell[q]; if (o.stamp === stamp) continue; o.stamp = stamp; const top = o.y0 + o.h; if (dy === 0 && (y < o.y0 || y > top)) continue; if (filter && !filter(o)) continue;
          if (o.type === 1) {
            const fx = x0 - o.x, fz = z0 - o.z, a = dx * dx + dz * dz, b = 2 * (fx * dx + fz * dz), c = fx * fx + fz * fz - o.r * o.r, D = b * b - 4 * a * c; if (D < 0 || a < 1e-12) continue;
            const t = (-b - Math.sqrt(D)) / (2 * a); if (t < 0 || t >= best) continue; const yy = y + dy * t; if (yy < o.y0 || yy > top) continue; best = t; hx = (fx + dx * t) / o.r; hz = (fz + dz * t) / o.r; ho = o;
          } else {
            const p = o.poly, n = p.length; let ax = p[n - 1][0], az = p[n - 1][1];
            for (let a = 0; a < n; a++) {
              const bx = p[a][0], bz = p[a][1], ux = bx - ax, uz = bz - az, den = dx * uz - dz * ux, ox = ax - x0, oz = az - z0; ax = bx; az = bz; if (den < 1e-9 && den > -1e-9) continue;
              const t = (ox * uz - oz * ux) / den; if (t < 0 || t >= best) continue; const u = (ox * dz - oz * dx) / den; if (u < 0 || u > 1) continue; const yy = y + dy * t; if (yy < o.y0 || yy > top) continue;
              const L = Math.hypot(ux, uz) || 1; let nx = uz / L, nz = -ux / L; if (nx * dx + nz * dz > 0) { nx = -nx; nz = -nz; } best = t; hx = nx; hz = nz; ho = o;
            }
          }
        }
        const next = Math.min(ni, nj); if (next > 1 || best <= next) break; if (ni < nj) { i += si; ni += ti; } else { j += sj; nj += tj; }
      }
      return ho && best <= 1 ? { t: best, nx: hx, nz: hz, obj: ho } : null;
    },
  };
  return api;
}
