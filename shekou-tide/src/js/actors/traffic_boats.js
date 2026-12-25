// Ambient boats: a commuter ferry on its run from the cruise terminal and a few pleasure craft tracing lazy loops offshore.
// They are ordinary vehicles steered by the reusable driver, spawned only while the sea is close enough to matter.
const LOOPS = [ // hand-placed over open water (checked in tests/traffic.test.mjs)
  { type: 'ferry', speed: 11, pts: [[60, 1010], [220, 900], [520, 720], [820, 560], [900, 760], [640, 1000], [300, 1130]] },
  { type: 'speedboat', speed: 13, pts: [[330, 120], [520, -40], [760, -140], [820, 60], [560, 260], [360, 300]] },
  { type: 'oldboat', speed: 6, pts: [[760, -640], [850, -700], [890, -600], [800, -570]] },
  { type: 'jetski', speed: 15, pts: [[250, 420], [420, 300], [560, 420], [420, 560]] },
  { type: 'speedboat', speed: 9, pts: [[-640, 760], [-600, 820], [-560, 780], [-560, 700], [-610, 690]] },
];
export function createAmbientBoats(ctx, { drive, stopDriving, rng, visible }) {
  const live = []; let t = 1; const cap = () => ({ low: 1, medium: 2 })[ctx.quality?.name] ?? 4;
  const ringDist = (L, f) => Math.min(...L.pts.map((p) => Math.hypot(p[0] - f.x, p[1] - f.z)));
  return {
    list: live, loops: LOOPS, enabled: true,
    update(dt) {
      if ((t -= dt) > 0) return; t = 1.5; const f = ctx.drones?.flying?.pos || ctx.player?.vehicle?.pos || ctx.player?.pos || ctx.focus;
      for (let i = live.length - 1; i >= 0; i--) { const b = live[i], v = b.v; if (v.removed || v.driver === 'player' || v.mission) { b.L.used = false; live.splice(i, 1); continue; } const d = Math.hypot(v.pos.x - f.x, v.pos.z - f.z); if (d > 900 || (v.wrecked && !visible(v.pos.x, v.pos.z))) { stopDriving(v); ctx.vehicles.remove(v); b.L.used = false; live.splice(i, 1); } }
      if (!this.enabled || !ctx.vehicles || live.length >= cap()) return;
      const L = LOOPS.filter((q) => !q.used && ringDist(q, f) < 620)[0]; if (!L) return; const n = L.pts.length;
      for (let k = 0, i0 = Math.floor(rng() * n); k < n; k++) { const i = (i0 + k) % n, p = L.pts[i], q = L.pts[(i + 1) % n], d = Math.hypot(p[0] - f.x, p[1] - f.z); if (d < 90 || (d < 320 && visible(p[0], p[1]))) continue;
        const v = ctx.vehicles.spawn(L.type, { x: p[0], z: p[1], yaw: Math.atan2(q[0] - p[0], q[1] - p[1]), driver: 'ai' }); if (!v) return; v.ambient = true; const route = []; for (let j = 0; j <= n; j++) route.push(L.pts[(i + j) % n]); drive(v, route, { speed: L.speed, loop: true, water: true, mode: 'cruise', warp: false }); L.used = true; live.push({ v, L }); return; }
    },
  };
}
