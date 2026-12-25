// First-try manners of the rides, in the headless city with real keys: node tests/transit.test.mjs
import assert from 'node:assert/strict'; import { busCity } from './buses_world.mjs';
const c = await busCity({ seed: 3, tod: 16.6 }), B = c.buses; c.state.money = 500;
// 1. get on, hold W: the aisle must lead you to the back and offer an ordinary seat (you used to hang on the first wheel arch)
for (const [no, key] of [['潮1', '海上世界南'], ['海3', '海昌街口']]) {
  c.atStop(key); const s = B.net.byKey[key], L = B.lines.find((l) => l.no === no), b = B.service.buses.find((q) => q.line === L); B.service.put(b, L.stops.indexOf(s), 5); assert(c.until(() => b.v && b.dwell?.stage === 1 && b.v.door > 0.8, 60), 'bus comes');
  const d = B.people.doorOut(b, 0, 0.6); c.player.pos.x = d.x; c.player.pos.z = d.z; c.step(1 / 30, 3); c.tap('KeyE'); c.step(1 / 30, 40); assert(B.riding, 'aboard ' + no); const S = B.ride.s, z0 = S.lz, seen = new Set(); c.key('KeyW', true);
  for (let i = 0; i < 300; i++) { S.cy = Math.PI; S.idle = 0; c.step(1 / 30); if (/坐下/.test(c.player.prompt?.text || '')) seen.add(c.player.prompt.text); } c.key('KeyW', false); assert(z0 - S.lz > 6, `${no}: walked only ${(z0 - S.lz).toFixed(1)} m down the aisle`); assert(seen.size, no + ': a seat is offered'); B.alight(true); c.step(1 / 30, 10); assert.equal(c.player.nearCar, null, 'nobody steals the bus with the key that let them off'); console.log('  ok  ', no, 'aisle', (z0 - S.lz).toFixed(1), 'm', [...seen].join(' / ')); c.step(1 / 30, 60);
}
// 2. an ordered car is there within a minute and a quarter, and its tail number is three signs like the ones it is compared with
const H = B.hail; c.ui = { choice: async () => 0 }; const times = []; for (const key of ['海上世界南', '海岸购物中心', '海昌街口']) { c.atStop(key); c.step(1 / 30, 30); assert(H.order(H.names()[3], 'fast')); let t = 0; while (H.job && H.job.st !== 'here' && t < 120) { c.step(1 / 30); t += 1 / 30; } assert.equal(H.job?.st, 'here', key); assert.equal(H.job.tail.length, 3); times.push(Math.round(t)); H.cancel(); c.step(1 / 30, 30); } assert(Math.max(...times) <= 75, 'pickup ' + times); console.log('  ok   pickup seconds', times.join(', ')); process.exit(0);
