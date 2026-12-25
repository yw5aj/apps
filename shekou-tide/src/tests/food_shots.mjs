// node tests/food_shots.mjs <tag> <id[:tod[:rain[:view]]]>… [q=high] — stills of the food places. view: front (default) | cook | wide | eye | table
import { launch } from './lib.mjs'; const a = process.argv.slice(2), tag = a.shift(), q = a.find((x) => x.startsWith('q='))?.slice(2) || 'high', list = a.filter((x) => !x.startsWith('q='));
const g = await launch({ query: `q=${q}&auto=1&notitle=1&seed=7&skip=metro,vehicles,traffic,buses,sharedbikes,seaside,drones,citypeople,missions,audio,wanted`, width: 1120, height: 630 });
try {
  for (const it of list) {
    const [id, tod = '', rain = '0', view = 'front'] = it.split(':'); const p = await g.page.evaluate(([id, tod, rain, view]) => {
      const c = __game.ctx, F = c.food, s = F.sites.by(id); if (!s) return null; const h = s.P.hours, t = tod === '' ? (h[0] + h[1]) / 2 % 24 : +tod; c.tod = t; c.weather.rain = +rain; c.weather.wet = +rain; c.weather.cloud = Math.max(0.25, +rain); if (+rain) c.sky?.setWeather?.('rain', 0.01); const [w, d] = s.P.size[0] ? s.P.size : [9, 9], at = s.F.to(0, d + 6); __game.teleport(at.x, at.z, s.yaw); c.player.setVisible(false); for (let i = 0; i < 50; i++) __game.step(1 / 30); c.tod = t;
      const V = { front: [[w * 0.42, 1.95, d + 0.9], [0, 1.15, -0.2], 52], cook: [[s.info.pass[0] + 0.9, 1.75, s.info.pass[2] + 1.45], [(s.info.pass[0] + s.F.inv(s.cook.x, s.cook.z).x) / 2, 1.05, s.info.pass[2] - 0.25], 48], wide: [[w * 1.0, 3.4, d + 9], [0, 1.4, 0], 50], eye: [[0.6, 1.6, d + 0.2], [0, 1.2, -0.5], 60], table: null }; let v = V[view]; if (view === 'table') { const e = s.seats[0], i = s.F.inv(e.tx, e.tz); v = [[i.x + 0.5, 1.5, i.z + 0.75], [i.x, 0.72, i.z], 42]; } if (view === 'cook' && id === 'bingji') v = [[1.8, 1.9, 3.8], [0, 1.2, 1.7], 48];
      const f = s.F.to(v[0][0], v[0][2]), l = s.F.to(v[1][0], v[1][2]), dx = l.x - f.x, dz = l.z - f.z, m = Math.hypot(dx, dz); return { x: f.x, y: s.y + v[0][1], z: f.z, yaw: Math.atan2(dx, dz), pitch: Math.atan2(v[1][1] - v[0][1], m), fov: v[2], tod: t, settle: 2 };
    }, [id, tod, rain, view]); if (!p) { console.log('no place', id); continue; } const f = await g.shot(`food_${tag}_${id}_${view}${tod !== '' ? '_' + tod : ''}${+rain ? '_rain' : ''}`, p); const i = await g.info(); console.log(f, i.calls, i.tris);
  }
  console.log((await g.info()).errors.filter((e) => /food|peds|char/.test(e)).slice(0, 5).join('\n')); console.log([...new Set(g.logs)].filter((l) => !/GPU stall/.test(l)).slice(0, 6).join('\n').slice(0, 1500));
} finally { await g.close(); }
