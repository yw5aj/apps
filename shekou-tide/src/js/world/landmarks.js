// Every one-off structure of the waterfront: the liner and its plaza, cruise terminal, arts centre, hotels, marina, malls, towers,
// port cranes and the small places the story happens in. Each site is a set of merged meshes (always / near / close-up) sharing one material.
import * as THREE from 'three';
import { Geo, Signs, Glows, Decks, makeUber, U, obb, frame } from './landmarks/kit.js';
import { buildShip } from './landmarks/ship.js';
import { buildPlaza } from './landmarks/plaza.js';
import { buildCruise, buildLiner } from './landmarks/cruise.js';
import * as civic from './landmarks/civic.js';
import { buildBridges } from './landmarks/bridges.js';
import * as marina from './landmarks/marina.js';
import * as spots from './landmarks/places.js';
import { makeWhere } from './landmarks/where.js';

const KERB = 0.15;   // pavement height above the carriageway

/** Distance scale of the near / close-up meshes, range of far silhouettes and shadow policy per quality. */
const TIER = { low: { near: 0.3, fine: 0.12, far: 420, shadow: 0, slim: true }, medium: { near: 0.62, fine: 0.62, far: 900, shadow: 0 }, high: { near: 1, fine: 1, far: 1700, shadow: 1 }, ultra: { near: 1.3, fine: 1.3, far: 3000, shadow: 1 } };

class Site {
  constructor(name, x, z, o, shared) { Object.assign(this, { name, x, z, near: o.near || 300, fineR: o.fine || 110, tall: !!o.tall }, shared); this.base = new Geo(); this.detail = new Geo(); this.fine = new Geo(); this.lights = []; this.meshes = []; this.each((g) => { g.slim = !!this.tier.slim; }); }
  each(fn) { fn(this.base); fn(this.detail); fn(this.fine); return this; }
  setFrame(F) { this.F = F; this.each((g) => g.setFrame(F)); return F; }
  /** Fake night floodlights in local coordinates; baked into the vertices. */
  floods(list) { for (const l of list) { const p = this.F ? this.F(l.p[0], l.p[2]) : [l.p[0], l.p[2]]; this.lights.push({ ...l, p: [p[0], l.p[1], p[1]] }); } }
  /** Pool of light on the ground below a lamp (drawn by the sky module's night glow map). */
  pool(x, z, r = 9, color = '#ffbe78', i = 1) { this.ctx.sky?.addGlow?.(x, z, r, color, i); }
  /** Everything modelled from y = 0 is raised to the pavement level that the ground module builds. */
  raise(y, m) { const { glows, signs, decks } = this; for (let i = m.g + 1; i < glows.p.length; i += 3) glows.p[i] += y; for (let i = 1; i < signs.pos.length; i += 3) signs.pos[i] += y; for (let i = m.d; i < decks.list.length; i++) { const d = decks.list[i], f = d.yAt; d.y += y; if (f) d.yAt = (x, z) => f(x, z) + y; } this.liftY = y; }
  finish(ctx, group, mats) {
    const box = new THREE.Box3(); const mk = (g, name, cast) => { if (!g.n) return null; g.lights = this.lights; const geo = g.build(); if (this.liftY) geo.translate(0, this.liftY, 0); const m = new THREE.Mesh(geo, mats.uber); m.name = `lm-${this.name}-${name}`; m.castShadow = cast; m.receiveShadow = true; m.matrixAutoUpdate = false; box.union(geo.boundingBox); group.add(m); this.meshes.push(m); return m; };
    const T = this.tier; this.tris = [this.base.tris, this.detail.tris, this.fine.tris]; this.mBase = mk(this.base, 'base', true); this.mDetail = mk(this.detail, 'detail', !!T.shadow); this.mFine = mk(this.fine, 'fine', false);
    if (this.signs.pos.length) { const m = this.mSign = new THREE.Mesh(this.signs.take(), mats.sign); m.name = `lm-${this.name}-signs`; m.matrixAutoUpdate = false; group.add(m); } this.box = box; this.base = this.detail = this.fine = null;
  }
  lod(x, z) {
    const b = this.box, T = this.tier, dx = Math.max(b.min.x - x, 0, x - b.max.x), dz = Math.max(b.min.z - z, 0, z - b.max.z), d = this.dist = Math.hypot(dx, dz);
    if (this.mBase) this.mBase.visible = d < T.far * (this.tall ? 2.2 : 1); if (this.mDetail) this.mDetail.visible = d < this.near * T.near; if (this.mFine) this.mFine.visible = d < this.fineR * T.fine; if (this.mSign) this.mSign.visible = d < Math.min(700, T.far);
  }
}

export function createLandmarks(ctx) {
  const { scene, MAP } = ctx, su = ctx.sky?.uniforms; for (const k of ['uNight', 'uTime', 'uWet']) if (su?.[k]) U[k] = su[k]; const own = { night: !su?.uNight, time: !su?.uTime, wet: !su?.uWet };
  const group = new THREE.Group(); group.name = 'landmarks'; scene.add(group);
  const signs = new Signs(2048, 3072), glows = new Glows(), decks = new Decks(), places = {}, sites = [], updaters = [], ambient = {};
  const noop = { addPoly() {}, addBox() {}, addCircle() {} }, colliders = ctx.colliders || noop, find = (tag) => MAP.buildings.find((b) => b.landmark === tag);
  const keepClear = [], clear = (x, z, r) => keepClear.push({ x, z, r });
  const tier = TIER[ctx.quality?.name] || TIER.high;
  const shared = { tier, clear, signs, glows, decks, places, colliders, ctx, MAP, find, updaters, group, ambient, where: makeWhere(MAP) };
  const mats = { uber: makeUber({ rooms: tier !== TIER.low }) }, times = {};
  const site = (name, x, z, build, o = {}) => { const t = performance.now(), s = new Site(name, x, z, o, shared), mark = { g: glows.p.length, d: decks.list.length }; try { build(s); if (o.lift !== 0) s.raise(KERB, mark); s.finish(ctx, group, (mats.sign ||= signs.material(), mats)); sites.push(s); } catch (e) { console.error('[landmarks]', name, e); } times[name] = Math.round(performance.now() - t); return s; };
  shared.mats = mats;

  const ship = find('minghua'); site('minghua', 97, -873, (s) => { s.fit = shipFit(ship); buildShip(s, ship.poly); }, { near: 330, fine: 120, tall: true });
  site('plaza', 60, -850, (s) => buildPlaza(s, sites[0].F), { near: 200, fine: 90 }); if (ambient.fountain) updaters.push((dt, f) => ambient.fountain.update(dt, f));

  site('cruise', -232, 762, buildCruise, { near: 320, fine: 90, tall: true }); site('liner', -150, 930, buildLiner, { near: 380, lift: 0, tall: true });
  for (const [n, x, z, f, near] of [['arts', 108, -523, civic.buildArts, 300], ['hotel', 9, -426, civic.buildHotel, 280], ['wing', -68, -232, civic.buildWing, 260], ['mall_coast', 24, 525, civic.buildMallCoast, 260], ['mall_inner', -303, 362, civic.buildMallInner, 240],
    ['towers', -20, -640, civic.buildTowers, 260], ['tower_round', -425, 662, civic.buildRoundTower, 220], ['culture', -260, 198, civic.buildCulture, 220], ['metro', -390, 60, civic.buildMetro, 220]]) site(n, x, z, f, { near, fine: 90, tall: /tower|hotel/.test(n) });
  site('club', 30, -120, marina.buildClub, { near: 220 }); site('marina', 190, -80, (s) => marina.buildMarina(s, mats), { near: 260, fine: 80, lift: 0 });
  for (const [n, f, near] of [['bingji', spots.buildBingji, 160], ['respray', spots.buildRespray, 150], ['depot', spots.buildDepot, 170], ['garage', spots.buildGarage, 140], ['lookout', spots.buildLookout, 260], ['sculpture', spots.buildSculpture, 200]]) site(n, 0, 0, f, { near, fine: 60 });
  site('bridges', -230, 420, buildBridges, { near: 220 });
  site('port', -830, 860, (s) => spots.buildPort(s, mats), { near: 400 });
  signs.tex.needsUpdate = true;
  const lamps = glows.build(); group.add(lamps);
  for (const [k, p] of Object.entries(places)) if (Number.isFinite(p.x) && !(p.y > 1)) clear(p.x, p.z, /front|yard|street|forecourt|cruise$/.test(k) ? 7 : 4);
  const eye = { x: 0, z: 0 }; let lodT = 0, lastX = 1e9, lastZ = 1e9, bufH = 540; const size = new THREE.Vector2();
  const api = {
    /** Discs [{x,z,r}] that street furniture and trees should stay out of: shop fronts, terraces, stair feet, driveways. */
    keepClear,
    group, places, platforms: decks.list, sites, times, fountain: ambient.fountain || null,
    /** Floor height of a landmark deck/ramp/stair at (x,z) reachable from yHint, or -Infinity when there is none. */
    standHeight: (x, z, yHint = 0) => decks.height(x, z, yHint) ?? -Infinity,
    update(dt) {
      const night = ctx.sun?.night ?? 0; if (own.night) U.uNight.value = night; if (own.time) U.uTime.value = ctx.clock.t; if (own.wet) U.uWet.value = ctx.weather?.wet || 0;
      lamps.visible = night > 0.03; if (ctx.renderer) { ctx.renderer.getDrawingBufferSize(size); if (size.y !== bufH) { bufH = size.y; glows.mat.uniforms.uH.value = bufH; } }
      // LOD follows the player, or the camera when a cutscene / photo camera is far from the player; re-evaluated at once after a jump
      const f = ctx.focus, c = ctx.camera?.position, far = c && (c.x - f.x) ** 2 + (c.z - f.z) ** 2 > 3600, x = far ? c.x : f.x, z = far ? c.z : f.z;
      if ((lodT -= dt) <= 0 || (x - lastX) ** 2 + (z - lastZ) ** 2 > 225) { lodT = 0.25; lastX = x; lastZ = z; for (const s of sites) s.lod(x, z); } eye.x = x; eye.z = z;
      for (const u of updaters) u(dt, eye);
    },
  };
  return api;
}

/** True centre, axis and heading of the ship from its map outline: bow = the slimmer end. */
export function shipFit(b) {
  const o = obb(b.poly), F = frame(o.cx, o.cz, o.yaw); let bow = 0, stern = 0; for (let i = 0; i < b.poly.length; i++) { const p = b.poly[i], q = b.poly[(i + 1) % b.poly.length]; for (let k = 0; k < 8; k++) { const [x, z] = F.inv(p[0] + (q[0] - p[0]) * k / 8, p[1] + (q[1] - p[1]) * k / 8); if (z > o.len * 0.36) bow = Math.max(bow, Math.abs(x)); if (z < -o.len * 0.36) stern = Math.max(stern, Math.abs(x)); } }
  return { cx: o.cx, cz: o.cz, yaw: bow <= stern ? o.yaw : o.yaw + Math.PI, len: o.len, wid: o.wid };
}
