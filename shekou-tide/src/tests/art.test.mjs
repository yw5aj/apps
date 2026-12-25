// Regressions found on the art-direction pass. node tests/art.test.mjs   (one browser, no rendering except two tiny frames)
import assert from 'node:assert/strict'; import { launch } from './lib.mjs';
const g = await launch({ query: 'q=medium&auto=1&notitle=1&seed=7&norender=1' }); let bad = 0;
const check = (n, ok, extra = '') => { console.log((ok ? 'ok   ' : 'FAIL ') + n, extra); if (!ok) bad++; };
try {
  const r = await g.page.evaluate(() => {
    const c = __game.ctx, out = {}; __game.step(1 / 60, 30);
    // 1. a mesh that was built during the frame must not be drawn in that frame (its buffers reach the GPU one frame later: shredded people)
    const ch = c.characters, p = c.player.pos; let fresh = 0, seen = 0; for (let i = 0; i < 40; i++) { __game.step(1 / 60, 1); const before = new Map(ch.list.map((q) => [q, [...q.arch.geo]])); ch.flush(c.camera); for (const q of ch.list) { if (q.lod < 2 && before.get(q)?.[q.lod] == null) fresh++; if (q.lod < 2) seen++; } } out.people = { fresh, seen };
    // 2. a dead lamp takes its light pool with it, and gets it back
    const lamp = c.props.items.find((i) => i.kind === 'lamp' && i.state === 0 && i.glow), at = () => c.sky.glowAt(lamp.glow.x, lamp.glow.z)[0]; c.sky.rebuildGlow(); const a0 = at(); __game.teleport(lamp.x + 6, lamp.z + 6, 0); __game.step(1 / 60, 10); c.props.hit(lamp, 14, 1, 0); __game.step(1 / 60, 320); const a1 = at(); c.props.reset(); const a2 = at(); out.lamp = [a0, a1, a2];
    // 3. nothing solid grows out of painted parking bays or planting beds
    const inside = (x, z, y, hw, hl) => { const dx = x - y.x, dz = z - y.z; return Math.abs(dx * y.dx + dz * y.dz) < hw && Math.abs(-dx * y.dz + dz * y.dx) < hl; };
    out.bays = c.props.items.filter((i) => i.state === 0 && i.K.solid && (c.ground.yards.some((y) => y.kind !== 'open' && y.kind !== 'bed' && inside(i.x, i.z, y, 7.4, 6.8)) || c.ground.field.lots.some((l) => inside(i.x, i.z, { x: l.x, z: l.z, dx: l.dirX, dz: l.dirZ }, l.len / 2, 2)))).map((i) => [i.kind, i.x | 0, i.z | 0]).slice(0, 8);
    // 4. what stands between lens and player dissolves; trees never yank the camera
    __game.step(1 / 60, 40); const A = c.sky.uniforms.uAtm.value; out.sight = [A[39], A[36] - c.player.pos.x, A[40] - c.camera.position.x];
    // 5. the lookout looks out: open line to the bay
    const L = c.MAP.hill.lookout, eye = c.mapq.heightAt(L[0], L[1], 99) + 1.7; let open = 0, n = 0; for (let v = 1.35; v < 2.5; v += 0.1) { n++; let ok = true; for (let d = 18; d < 100; d += 3) if (c.mapq.heightAt(L[0] + Math.sin(v) * d, L[1] + Math.cos(v) * d, 99) > eye - 0.3) ok = false; if (ok) open++; } out.view = [open, n]; void p; out.errors = c.errors.slice(0, 4); return out;
  });
  check('people: new geometry waits a frame', r.people.fresh === 0 && r.people.seen > 0, JSON.stringify(r.people));
  check('broken lamp goes dark on the ground, then recovers', r.lamp[1] < r.lamp[0] * 0.6 && Math.abs(r.lamp[2] - r.lamp[0]) < 0.03, r.lamp.map((v) => v.toFixed(3)).join());
  check('parking bays are free', !r.bays.length, JSON.stringify(r.bays)); check('see-through line is fed', r.sight[0] > 0.3 && Math.abs(r.sight[1]) < 0.5 && Math.abs(r.sight[2]) < 0.5, r.sight.join());
  check('lookout has a view', r.view[0] >= r.view[1] - 1, r.view.join('/')); check('no errors', !r.errors.length, r.errors.join('\n'));
} finally { await g.close(); } assert.equal(bad, 0); console.log('ALL OK');
