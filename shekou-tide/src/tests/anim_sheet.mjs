// Contact sheets of motion: 8 phases × 4 views per clip. node tests/anim_sheet.mjs <prefix> '[{"name","role","v","anim","speed","prop","lod"}]'
// Reuses char_lab.html; everyone of a sheet stands in one scene, so a sheet costs one render.
import { execFileSync } from 'node:child_process'; import path from 'node:path'; import fs from 'node:fs';
const ROOT = path.resolve(import.meta.dirname, '..'), prefix = process.argv[2] || 'anim', defs = JSON.parse(process.argv[3]), W = +(process.argv[4] || 1800), H = +(process.argv[5] || 1160);
const VIEWS = [0, Math.PI / 2, Math.PI, -Math.PI / 4], jobs = [];
for (const d of defs) {
  const n = d.n ?? 8, rows = d.views ?? VIEWS, gap = d.gap ?? 1.22, rh = d.rh ?? 2.05, who = [], secs = d.secs ?? 0.6, k = rows.length;
  rows.forEach((yaw, r) => { for (let i = 0; i < n; i++) { const m = d.list ? d.list[(i + (d.perRow ? r * n : 0)) % d.list.length] : d; who.push({ role: m.role ?? d.role, v: m.v, seed: m.seed ?? d.seed ?? 3, anim: m.anim ?? d.anim, speed: m.speed ?? d.speed ?? 0, prop: m.prop ?? d.prop, over: m.over ?? d.over, wheel: m.wheel ?? d.wheel, phase: d.list && !d.sweep ? 0.13 * i : i / n, x: (i - (n - 1) / 2) * gap, y: (k - 1 - r) * rh, yaw: yaw + (d.yaw ?? 0) }); } });
  const mid = ((k - 1) * rh + 1.86) / 2, need = Math.max((k * rh + 0.1) / 2, ((n * gap) / 2 + 0.1) * H / W), D = 40, cam = d.cam ?? [0, mid + 1.5, D, 0, mid, 0, 2 * Math.atan(need / D) * 180 / Math.PI];
  jobs.push({ name: '_warm', who: who.slice(0, 1).concat(d.list ? d.list.map((m) => ({ ...m, role: m.role ?? d.role })) : []), cam: [0, 1, 6, 0, 1, 0, 30], secs: 0.1 }, { name: `${prefix}_${d.name}`, who, cam, secs, lod: d.lod ?? 0 });
}
process.stdout.write(execFileSync('node', [path.join(ROOT, 'tests/char_lab.mjs'), JSON.stringify(jobs), W, H], { maxBuffer: 1e8 }));
for (const d of defs) { fs.renameSync(path.join(ROOT, 'shots', `char_${prefix}_${d.name}.jpg`), path.join(ROOT, 'shots', `${prefix}_${d.name}.jpg`)); } fs.rmSync(path.join(ROOT, 'shots/char__warm.jpg'), { force: true });
