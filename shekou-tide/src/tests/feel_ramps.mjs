// All stunt ramps with real cars, keyboard input, live world. node tests/feel_ramps.mjs [types]
import { feel } from './feel_lib.mjs'; const types = (process.argv[2] || 'sedan,taxi,sport,van').split(','); const g = await feel(); let bad = 0; const air = [];
for (let id = 0; id < 10; id++) for (const type of types) {
  const r = await g.page.evaluate(({ id, type }) => {
    const c = __game.ctx, r = c.props.ramps[id], dx = Math.sin(r.yaw), dz = Math.cos(r.yaw), m = c.mapq, hit = []; let back = 6;
    // how far back can one start?
    for (; back < 80; back += 2) { c.colliders.circle(r.x - dx * back, r.z - dz * back, 1.2, 0.4, hit, 1.2); if (hit.some((h) => !h.obj.breakable && h.obj.tag !== 'ramp') || m.surfaceAt(r.x - dx * back, r.z - dz * back) === 'water') break; } back = Math.min(back - 4, 60);
    const v = F.car(type, r.x - dx * back, r.z - dz * back, r.yaw, { clear: 90, boost: 0.5 }); const o = { id, type, back, run: [] }; let lift = null, up = 0, tl = 0;
    F.step(16, (t) => { const S = Math.sin(v.yaw), C = Math.cos(v.yaw), rx = v.pos.x - r.x, rz = v.pos.z - r.z, along = rx * dx + rz * dz, lat = -rx * dz + rz * dx, e = -Math.atan2(Math.sin(r.yaw - v.yaw), Math.cos(r.yaw - v.yaw)) - lat * 0.05 ;
      const st = lift === null ? (e > 0.035 ? 1 : e < -0.035 ? -1 : 0) : 0; F.keys({ KeyW: 1, KeyD: st > 0, KeyA: st < 0, ShiftLeft: along < 4 });
      up = Math.max(up, v.pos.y - r.y); if (lift === null && along > 3 && !v.onGround) { lift = t; o.v = +(v.speed * 3.6).toFixed(0); } if (lift !== null && v.onGround && t - lift > 0.25 && !o.air) { o.air = +(t - lift).toFixed(2); o.far = +(along - 4.5).toFixed(1); o.surf = v.surface; o.pitch = +(v.pitch * 57.3).toFixed(0); o.y = +v.pos.y.toFixed(1); tl = t; } if (o.air && t > tl + 1.5) return false; if (along > 5 && lift === null && t > 1 && v.pos.y < 0.5) { o.miss = 1; return false; } });
    F.up(); o.up = +up.toFixed(1); const ev = F.take(); o.crash = ev.filter((e) => e.n === 'vehicle:crash').map((e) => e.who + '@' + e.dv.toFixed(1)).join(' '); o.sink = v.sinking; o.flip = v.flipped; o.hp = v.health | 0; o.end = +(v.speed * 3.6).toFixed(0); delete o.run; return o;
  }, { id, type }); const ok = r.air > 0.9 && r.air < 2.6 && !r.sink && !r.flip; if (!ok) bad++; if (r.air) air.push(r.air); console.log(ok ? ' ok ' : 'FAIL', JSON.stringify(r));
}
console.log(bad ? `${bad} FAILED` : 'ramps ok', 'air', Math.min(...air), '..', Math.max(...air)); await g.close(); process.exitCode = bad ? 1 : 0;
