// The story's key moments as a player sees them, HUD included: jumps to a stage, waits for the scene, takes the still. node tests/story_stills.mjs prefix 'm1:2,m8:2@24,coda:2' [q]
//   id:stage@seconds of talk; id:0 is the start. Prints the camera, the speakers' places on screen and the subtitle box.
import path from 'node:path'; import { launch } from './lib.mjs';
const [, , pre = 'story', list = 'm1:2,m4:0,m7:3,m8:2', q = 'medium', w = 960, h = 540] = process.argv, g = await launch({ query: `q=${q}&auto=1&notitle=1&seed=5&nopad=1`, width: +w, height: +h });
try {
  for (const item of list.split(',')) {
    const [id, st, at = '4'] = item.split(/[:@]/), t0 = Date.now(), r = await g.page.evaluate(({ id, st, at }) => {
      const c = __game.ctx, M = c.missions; M.stop(); c.wanted.clear(); M.start(id, { force: true }); __game.step(1 / 60, 20); for (let i = 0; i < st; i++) { M.skip(true); __game.step(1 / 60, 10); }
      const k = M.kit; let n = 0; const key = (code, d) => window.dispatchEvent(new KeyboardEvent(d ? 'keydown' : 'keyup', { code, key: code, bubbles: true })), press = (code) => { key(code, true); __game.step(1 / 60, 4); key(code, false); __game.step(1 / 60, 4); };
      // walk the script to its scene: stand where the marker says, press what it asks
      while (!c.cam?.inCutscene && c.state.mode !== 'cutscene' && n++ < 60) { const o = M.objective.target; if (id === 'coda' && st > 0) break; if (o && k.dist(o) > 3) { if (k.car) { if (k.car.isBoat || /停|开/.test(M.objective.text)) { k.car.pos.x = o.x; k.car.pos.z = o.z; k.car.vel.x = k.car.vel.z = 0; } else k.unseat(true); } else k.place(o.x + 1, o.z + 1, 0); } __game.step(1 / 60, 40); if (/挖/.test(M.objective.text) && c.missions.prompt) { press('KeyE'); __game.step(1 / 60, 90); } else if (M.prompt) press('KeyE'); }
      __game.step(1 / 60, Math.round(at * 60)); __game.render();
      const T = c.THREE, cam = c.camera.isCamera ? c.camera : c.cam3, v = new T.Vector3(), on = []; for (const p of c.peds?.list || []) { if (!p.npc && !p.name) continue; const q = p.pos || p.group?.position; if (!q || Math.hypot(q.x - k.pos.x, q.z - k.pos.z) > 14) continue; v.set(q.x, (q.y || 0) + 1.6, q.z).project(cam); on.push([p.name || '', +v.x.toFixed(2), +v.y.toFixed(2)]); }
      const s = [...document.querySelectorAll('*')].find((e) => e.children.length < 4 && e.textContent.includes(M.dlg?.line?.text || '\u0000')); return { mode: c.state.mode, n, stage: M.active?.stageName, obj: M.objective.text, on, cam: cam.position.toArray().map((a) => +a.toFixed(1)), me: [k.pos.x, k.pos.z].map((a) => +a.toFixed(1)), sub: s?.getBoundingClientRect().toJSON(), err: c.errors.slice(0, 2) };
    }, { id, st: +st, at: +at });
    await g.page.waitForTimeout(700); const f = `${pre}_${id}_${st}_${at}.jpg`; await g.page.screenshot({ path: path.resolve(import.meta.dirname, '../shots', f), type: 'jpeg', quality: 85 }); console.log(f, Math.round((Date.now() - t0) / 1000) + 's', JSON.stringify(r));
  }
} finally { console.log([...new Set(g.logs)].slice(0, 5).join('\n').slice(0, 900)); await g.close(); }
