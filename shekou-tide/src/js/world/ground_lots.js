// Breaks up big empty forecourts: finds open paving well away from roads, buildings, water and named places, and lays out parking rows, hatched bays or planting beds
// in line with the paving. Pure data; ground_marks.js paints it, ground_structures.js builds the beds.
import { makeRng } from '../core/util.js';
import { M } from './ground_field.js';
import { claimed } from './landmarks/claims.js';

export function planYards(MAP, mapq, F) {
  const rng = makeRng(909), out = [], keep = [...(MAP.pois || []), ...(MAP.stops || [])], B = MAP.bounds;
  const pitch = 23, hw = 9.2, hl = 7.6;
  for (let gz = B.minZ + 14; gz < B.maxZ - 14; gz += pitch) for (let gx = B.minX + 14; gx < B.maxX - 14; gx += pitch) {
    const x = gx + (rng() - 0.5) * 5, z = gz + (rng() - 0.5) * 5, r = rng(), c0 = F.classAt(x, z); if (c0 !== M.BLOCK && c0 !== M.CONCRETE) continue; if (claimed(x, z, 12)) continue;                 // forecourts and yards LANDMARKS has designed
    if (F.roadDist(x, z) < 9.5 || F.waterDist(x, z) < 9 || mapq.heightAt(x, z, 99) > 0.01 || mapq.pierAt(x, z) || keep.some((p) => Math.hypot(p.x - x, p.z - z) < 20) || Math.hypot(x - F.tunnel.a[0], z - F.tunnel.a[1]) < 40 || Math.hypot(x - F.tunnel.b[0], z - F.tunnel.b[1]) < 40) continue;
    const a = F.angAt(x, z), dx = Math.cos(a), dz = Math.sin(a); let ok = true;
    for (let u = -hw; ok && u <= hw; u += hw / 3) for (let v = -hl; v <= hl; v += hl / 3) { const px = x + dx * u - dz * v, pz = z + dz * u + dx * v, c = F.classAt(px, pz); if ((c !== M.BLOCK && c !== M.CONCRETE) || mapq.buildingAt(px, pz) || F.roadDist(px, pz) < 2 || mapq.waterAt(px, pz)) { ok = false; break; } }
    if (!ok) continue; out.push({ x, z, dx, dz, hw, hl, kind: r < 0.40 ? 'bays' : r < 0.85 ? 'bed' : r < 0.95 ? 'hatch' : 'open', seed: Math.floor(rng() * 1e6) });
  }
  return out;
}
