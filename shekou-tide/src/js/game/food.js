// FOOD: a day of eating in Shekou. Steam at six, 猪脚饭 at noon, milk tea at three, red plastic stools at eight and a clay pot at two in the morning.
//   places (food_site.js), people (food_life.js), ordering and eating (food_play.js), 潮汐茶 (food_tea.js), 蛇口食单 (food_book.js), stall games (food_games.js)
//   ctx.food = {places, sites, play, tea, book, games}; bus: food:taste {id,n} · food:buff {id} · food:hold/drop/stand {id} · food:tea {no,perfect} · food:pickup {id} · food:game {id,score,medal,wage}
//   ctx.state.buffs = {boost|calm|stamina|spicy: {left, secs}} — read by player.js (stamina, sprint); everything else is applied here.
import './food_poses.js';
import { makeFood, makeStall, makeOff, createSteam } from './food_kit.js';
import { createSites } from './food_site.js';
import { createLife } from './food_life.js';
import { createFoodUi } from './food_ui.js';
import { createPlay } from './food_play.js';
import { createTea, TEA_ICON } from './food_tea.js';
import { createBook, BOOK_ICON } from './food_book.js';
import { createGames } from './food_games.js';

export function createFood(ctx) {
  const t0 = performance.now(); ctx.state.buffs ||= {}; const mats = { food: makeFood(), glass: makeFood({ glass: true }), stall: makeStall(), off: makeOff(makeStall) }, steam = createSteam(ctx), sites = createSites(ctx, { mats, steam }), life = createLife(ctx, sites), html = createFoodUi(ctx), kit = { mats, steam, sites, life, ui: html };
  const play = createPlay(ctx, kit), tea = createTea(ctx, { ...kit, play }), book = createBook(ctx, { ...kit, play }), games = createGames(ctx, { ...kit, play }); play.tea = tea; play.html = html;
  (ctx.phoneApps ||= []).push({ id: 'food', name: '食单', icon: BOOK_ICON, tint: 'o', open: book.open }, { id: 'tea', name: '潮汐茶', icon: TEA_ICON, tint: 't', badge: () => tea.order?.state === 'ready' ? 1 : null, open: tea.open });
  ctx.bus.on('game:ready', () => { html.mount(); play.reset(); ctx.characters?.sew?.(sites.list.map(({ P }) => ({ role: P.role, seed: P.seed, outfit: P.variant !== undefined ? { variant: P.variant } : undefined }))); }); ctx.bus.on('save:loaded', () => { games.end(true); tea.reset(); play.reset(); });
  ctx.bus.on('mission:start', () => { if (play.seat) play.stand(); });
  return {
    places: sites.list, sites, steam, mats, life, play, tea, book, games, bootMs: Math.round(performance.now() - t0),
    update(dt) { if (dt <= 0) return; sites.update(dt, life.onChange); life.update(dt); tea.update(dt); play.update(dt); games.update(dt); book.update(dt); steam.update(); },
  };
}
