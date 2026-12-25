// DRONES: 「小潮飞送」. Couriers over the rooftops all day, lunch out of the sky to a kiosk or to your feet, and a drone of your own to fly:
// jobs (js/game/gigs/drone.js, routes in drones_routes.js) or just the view. Flight maths in drones_flight.js, feel of the camera in drones_pilot.js.
//   ctx.drones.flying   null | {pos, vel, yaw, speed}   whoever centres things on the player should prefer this (traffic, markers, minimap …)
//   ctx.drones.sites {pads, kiosks} · fleet · pilot · fly({pad, job}) · land() · order(itemId, 'kiosk'|'here')
import { createAirspace, placeSites } from './drones_world.js';
import { createDroneArt } from './drones_model.js';
import { createFleet } from './drones_fleet.js';
import { createPilot } from './drones_pilot.js';
import { createDroneHud, DRONE_ICON } from './drones_hud.js';
import { createDroneApp } from './drones_app.js';
import { MENU } from './drones_notes.js';
import { clamp } from '../core/util.js';

export function createDrones(ctx) {
  const space = createAirspace(ctx), sites = placeSites(ctx, space), art = createDroneArt(ctx), fleet = createFleet(ctx, space, sites), P = createPilot(ctx, space, sites, fleet); let hud = null, run = null, ground = null, askT = 0, t = 0;
  let ex = 1e9, ez = 1e9; art.sites(sites); for (const p of sites.pads) if (!p.roof) ctx.sky?.addGlow?.(p.x, p.z, 9, '#8ff0dc', 0.7); for (const k of sites.kiosks) ctx.sky?.addGlow?.(k.x + Math.sin(k.yaw) * 1.4, k.z + Math.cos(k.yaw) * 1.4, 7, '#8ff0dc', 0.9);
  if (ctx.landmarks?.places) { const p = sites.pads[0]; ctx.landmarks.places.dronepad = { x: p.x, z: p.z, yaw: p.yaw }; }
  const F = { pos: { x: 0, y: 0, z: 0 }, vel: { x: 0, y: 0, z: 0 }, yaw: 0, speed: 0, isDrone: true };
  const toast = (text, icon = 'package') => ctx.bus.emit('toast', { text, icon }), foot = () => ctx.player && !ctx.player.vehicle && ctx.player.state === 'foot';
  const api = {
    space, sites, art, fleet, pilot: P, menu: MENU, get run() { return run; }, set run(r) { run = r; }, get flying() { return P.active ? F : null; }, get ground() { return ground; },
    /** May the player pick up the sticks right now? Returns a reason, or '' when all is well. */
    why() { return !ctx.player ? '还没准备好' : ctx.player.vehicle ? '先把车停好，下车再飞' : !foot() ? '先站稳了再飞' : (ctx.wanted?.level || 0) > 0 ? '巡防在找你，先别抬头' : P.active ? '已经在飞了' : ''; },
    async fly(pad) { const w = api.why(); if (w) { toast(w, 'lock'); return false; } const p = typeof pad === 'string' ? sites.pads.find((q) => q.id === pad) : pad || api.nearPad(1e9), far = Math.hypot(ctx.player.pos.x - p.x, ctx.player.pos.z - p.z) > 30; if (far) try { await ctx.ui?.fade?.(1, 0.28); } catch { /* no ui */ } P.begin({ pad: p, mode: 'free' }); if (far) try { await ctx.ui?.fade?.(0, 0.4); } catch { /* no ui */ } toast(`${p.name}：${p.note}`, 'pin'); return true; },
    /** Called by MISSIONS right after its own turn: E and F belong to the pilot now, not to whatever the parked body stands next to. */
    swallow() { const N = ctx.input; if (N.pressed('enter')) P.wantOut = true; N.consume?.('enter'); N.consume?.('interact'); },
    land() { return P.leave(); }, nearPad(r = 5) { const f = ctx.player?.pos; if (!f) return null; let b = null, d = r; for (const p of sites.pads) { const q = Math.hypot(p.x - f.x, p.z - f.z); if (q < d && (r > 100 || Math.abs(p.y - f.y) < 3)) { d = q; b = p; } } return b; },
    nearKiosk() { const f = ctx.player?.pos || ctx.focus; return sites.kiosks.slice().sort((a, b) => (a.x - f.x) ** 2 + (a.z - f.z) ** 2 - (b.x - f.x) ** 2 - (b.z - f.z) ** 2)[0]; },
    /** Open sky and firm ground a few steps in front of the player, or null. */
    spotHere() { const f = ctx.player?.pos; if (!f || ctx.player.vehicle || f.y < -1) return null; const y0 = ctx.player.yaw || 0; for (const r of [3.2, 4.5, 6, 8]) for (let i = 0; i < 10; i++) { const a = y0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.6, x = f.x + Math.sin(a) * r, z = f.z + Math.cos(a) * r; if (ctx.mapq && (!ctx.mapq.isLand(x, z) || ctx.mapq.surfaceAt(x, z) === 'road')) continue; const y = ctx.ground?.standHeight?.(x, z, f.y + 1) ?? 0; if (Math.abs(y - f.y) > 0.6 || space.top(x, z, 1.8) > y + 2.2 || ctx.colliders.circle(x, z, 3.4, 3, [], 60).some((c) => c.obj.h > 3) || ctx.colliders.circle(x, z, 0.8, y + 0.1, [], 1).length) continue; return { kind: 'spot', x, y, z, yaw: a + Math.PI, name: '你身边' }; } return null; },
    order(id, where = 'kiosk') {
      const item = MENU.find((m) => m.id === id); if (!item) return null; if (fleet.orders.length) { toast('上一单还没取呢'); return null; } if ((ctx.state.money || 0) < item.price) { toast('钱包里差一点点', 'lock'); return null; } let dest = where === 'here' ? api.spotHere() : api.nearKiosk(); if (!dest) { toast('这里头顶有东西挡着，改送附近的取餐柜'); dest = api.nearKiosk(); }
      ctx.state.money -= item.price; ctx.bus.emit('money', { delta: -item.price, total: ctx.state.money, why: item.name }); const o = fleet.order(item, dest); if (dest.kind !== 'spot') ctx.ui?.setWaypoint?.(dest.x + Math.sin(dest.yaw) * 1.6, dest.z + Math.cos(dest.yaw) * 1.6, '取餐柜'); return o;
    },
    update(dt) {
      if (dt <= 0) return; t += dt; fleet.update(dt); space.begin(ctx.focus.x, ctx.focus.z); if (!P.active) { P.windIdle?.(); }
      const wasOn = P.active; P.update(dt); if (P.active) { const s = P.s; F.pos.x = s.x; F.pos.y = s.y; F.pos.z = s.z; F.vel.x = s.vx; F.vel.y = s.vy; F.vel.z = s.vz; F.yaw = P.aim; F.speed = s.speed; F.vy = s.vy; } else if (!wasOn) idleWind();
      if (!P.active) offers(dt); eat(dt); hud?.update(dt); { const e = ctx.camera.position; if ((e.x - ex) ** 2 + (e.z - ez) ** 2 > 400) art.sites(sites, ex = e.x, ez = e.z, 240); } art.begin(t); fleet.draw(art, t); P.draw(art, t); run?.draw?.(art, t); if (ground) { art.parcel(ground.x, ground.y + 0.2, ground.z, ground.yaw || 0); art.dot(ground.x, ground.y + 0.75, ground.z, 0.3, 0xffb45a, 0.6 + 0.4 * Math.sin(t * 5)); } art.end();
    },
    dispose() { art.dispose(); },
  };
  function idleWind() { const w = ctx.seasons?.wind, s = w?.strength ?? 0.16; const v = 1.2 + s * 9; space.wind.x = (w?.x ?? -0.6) * v; space.wind.z = (w?.z ?? -0.8) * v; const m = Math.hypot(space.wind.x, space.wind.z); if (m > 16) { space.wind.x *= 16 / m; space.wind.z *= 16 / m; } space.wind.v = Math.min(16, m) * (0.8 + 0.2 * Math.sin(t * 0.9)); }
  /** Standing next to a pad: the operator lends you one. */
  function offers() {
    const ui = ctx.ui; if (!ui?.setPrompt) return; const p = foot() && ctx.state.mode === 'play' && !ctx.missions?.active ? api.nearPad(4.6) : null; if (!p || ctx.missions?.prompt) { ui.clearPrompt('drone'); return; } ui.setPrompt('drone', 'interact', '拿起遥控器', 3);
    if (ctx.input.pressed('interact') && ctx.input.enabled !== false && !askT) { ctx.input.consume?.('interact'); ask(p); }
  }
  function ask(p) { const ui = ctx.ui; if (askT || !ui?.choice) return false; askT = 1; ui.clearPrompt('drone'); ui.choice(`小潮飞送 · ${p.name}`, ['自由飞，看风景', '接一单，赚外快', '算了']).then((i) => { askT = 0; if (i === 0) api.fly(p); else if (i === 1) ctx.missions?.start?.('drone'); }).catch(() => { askT = 0; }); return true; }
  api.ask = () => { const p = api.nearPad(14); return !!p && ask(p); };     // the gig marker on the same pad asks the same question, or free flight could never be found there
  /** Your own lunch: locker code or a parcel at your feet. */
  function eat() {
    const o = fleet.orders.find((q) => q.state === 'ready'), f = ctx.player?.pos, ui = ctx.ui; if (!o || !f || P.active) { ground = o && !o.box ? o.dest : null; ui?.clearPrompt?.('dish'); return; } const b = o.box, k = b?.k, x = k ? k.x + Math.sin(k.yaw) * 1.1 : o.dest.x, z = k ? k.z + Math.cos(k.yaw) * 1.1 : o.dest.z; ground = b ? null : o.dest; const near = foot() && Math.hypot(f.x - x, f.z - z) < 2.1; if (!near) { ui?.clearPrompt?.('dish'); return; }
    ui?.setPrompt?.('dish', 'interact', b ? `输入 ${o.code}，取餐` : '打开吃', 6); if (ctx.input.pressed('interact') && ctx.input.enabled !== false) { ctx.input.consume?.('interact'); fleet.take(o); ground = null; ui?.clearPrompt?.('dish'); ctx.audio?.play?.('pickup'); ctx.state.stats.droneMeals = (ctx.state.stats.droneMeals || 0) + 1; toast(`${o.item.name}，还是热的`, 'check'); ctx.player.say?.(o.item.eat); if (ctx.food?.eat) try { ctx.food.eat({ id: 'drone', name: o.item.name }); } catch { /* their own menu only */ } }
  }
  const B = ctx.bus; B.on('drone:start', () => hud?.show(true)); B.on('drone:end', () => hud?.show(false));
  B.on('drone:launched', ({ order: o }) => toast(`${o.item.name}起飞了，抬头看看`)); B.on('drone:arrived', ({ order: o }) => { ctx.audio?.play?.('phone'); toast(o.box ? `到了：${o.dest.name}，取餐码 ${o.code}` : '到了，就在你面前', 'check'); });
  let watched = null; B.on('drone:launched', ({ order: o }) => { watched = o; }); const peek = () => { const d = watched?.drone; if (!d || P.active || !foot()) return; const f = ctx.player.pos, e = Math.hypot(d.x - f.x, d.z - f.z); if (e < 70 && d.i === d.path?.length - 1) { ctx.cam?.lookAtPoint?.({ get x() { return d.x; }, get y() { return d.y; }, get z() { return d.z; } }, 4.5); watched = null; } }; const step = api.update; api.update = (dt) => { step(dt); if (watched && dt > 0) peek(); };
  B.on('ui:open', ({ name }) => { if (name === 'title' && P.active) { run = null; P.end(); } }); B.on('save:loaded', () => { if (P.active) P.end(); });
  (ctx.phoneApps ||= []).push({ id: 'drone', name: '小潮飞送', icon: DRONE_ICON, tint: 't', badge: () => fleet.orders.some((o) => o.state === 'ready') ? 1 : 0, open: (host, nav) => createDroneApp(ctx, api, host, nav) });
  B.on('game:ready', () => { hud = createDroneHud(ctx, P); }); void clamp; return api;
}
