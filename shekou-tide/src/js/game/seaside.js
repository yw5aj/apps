// SEASIDE: the slow side of town. A sightseeing boat you walk aboard, fishing off the walls, kites, winter birds, and evenings on the grass.
//   boat (seaside_boat.js) · fish · kites · birds · evening · ferries · dolphins — each streams itself: far away it costs no draw calls and no people.
//   standHeight(x,z,yHint) / resolve(pos,vel) / ray(a,bx,by,bz): the moving decks, asked by ground.js, player.js and camera.js
//   riding (null | {v}) while the player is on a sailing · surface: where to save the player instead of open water · data: the notebook kept in the save (`sea`)
// Bus: seaside:trip, seaside:photo, seaside:catch, seaside:bird, seaside:trick, seaside:proposal
import { createKit, createZones, createPanel } from './seaside_kit.js';
import { createBoatTrip } from './seaside_boat.js';
import { createFerries } from './seaside_ferries.js';
import { createFishing } from './seaside_fishing.js';
import { createKites } from './seaside_kites.js';
import { createBirds } from './seaside_birds.js';
import { createEvening } from './seaside_evening.js';
import { registerSeasideApp } from './seaside_app.js';

export function createSeaside(ctx) {
  const K = createKit(ctx), zones = createZones(K), P = createPanel(K), local = {}, sea = { get data() { const d = ctx.save?.get?.(); return d ? (d.sea ||= {}) : local; }, save() { ctx.save?.commit?.(); } }, parts = {}, ride = { v: 0 };
  const make = (key, fn) => { try { parts[key] = fn(); } catch (e) { console.error('[seaside] ' + key, e); ctx.errors?.push?.(`seaside ${key}: ${e?.stack || e}`); } };
  make('boat', () => createBoatTrip(K, zones, sea, P)); make('ferries', () => createFerries(K)); make('fish', () => createFishing(K, zones, sea, P)); make('kites', () => createKites(K, zones, sea, P)); make('birds', () => createBirds(K, zones, sea, P)); make('evening', () => createEvening(K, zones, sea));
  const app = registerSeasideApp(K, sea, parts); ctx.bus.on('game:ready', app); const { boat } = parts;
  return {
    ...parts, zones: zones.list, kit: K, get data() { return sea.data; },
    standHeight: (x, z, y) => boat?.standHeight(x, z, y) ?? -Infinity, resolve: (p, v) => boat?.resolve(p, v), ray: (a, x, y, z) => boat?.ray(a, x, y, z) ?? null,
    get riding() { if (!boat?.riding) return null; ride.v = Math.abs(boat.helm.v); return ride; }, get aboard() { return !!boat?.aboard; }, get surface() { return boat?.surface() || null; },
    update(dt) { if (dt <= 0) return; K.begin(); boat?.update(dt); parts.ferries?.update(dt); zones.update(dt); parts.fish?.update(dt); },
  };
}
