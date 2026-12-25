// Boot, shared context and the frame loop. Every system lives in its own module (see docs/DESIGN.md).
import * as THREE from 'three';
import { createBus } from './core/events.js';
import { createInput } from './core/input.js';
import { createSettings, resolveQuality } from './core/settings.js';
import { createColliders } from './core/colliders.js';
import { makeRng } from './core/util.js';
import { createBudget } from './core/budget.js';
import { createPacer } from './core/pacer.js';
import { pickTier, demote } from './core/probe.js';
import { warmup, guardContext } from './core/warmup.js';

const flags = new URLSearchParams(location.search + '&' + location.hash.replace(/^#/, ''));
const canvas = document.getElementById('view');
const bootbar = document.getElementById('bootbar'), bootmsg = document.getElementById('bootmsg');
const paint = () => new Promise((r) => { let done = 0; const f = () => { if (!done) { done = 1; r(); } }; requestAnimationFrame(() => setTimeout(f)); setTimeout(f, 60); });

// key on ctx, module path, factory name, loading line. Creation order matters; see DESIGN.md.
const SYSTEMS = [
  ['sky', './world/sky.js', 'createSky', '点亮伶仃洋的天'],
  ['ground', './world/ground.js', 'createGround', '铺望海路的沥青'],
  ['water', './world/water.js', 'createWater', '往湾里放水'],
  ['buildings', './world/buildings.js', 'createBuildings', '一栋一栋盖楼'],
  ['landmarks', './world/landmarks.js', 'createLandmarks', '把明华轮停好'],
  ['props', './world/props.js', 'createProps', '种榕树、摆单车'],
  ['metro', './world/metro.js', 'createMetro', '地铁进站，请先下后上'],
  ['characters', './actors/characters.js', 'createCharacters', '叫大家起床'],
  ['vehicles', './actors/vehicles.js', 'createVehicles', '给车加满油'],
  ['player', './actors/player.js', 'createPlayer', '阿潮正在下船'],
  ['peds', './actors/peds.js', 'createPeds', '路人就位'],
  ['traffic', './actors/traffic.js', 'createTraffic', '早高峰开始堵车'],
  ['buses', './game/buses.js', 'createBuses', '公交车发车'],
  ['sharedbikes', './game/sharedbikes.js', 'createSharedBikes', '扫码开锁'],
  ['seasons', './game/seasons.js', 'createSeasons', '看今天挂几号风球'],
  ['food', './game/food.js', 'createFood', '肠粉上笼'],
  ['seaside', './game/seaside.js', 'createSeaside', '候鸟落在滩上'],
  ['drones', './game/drones.js', 'createDrones', '无人机送外卖'],
  ['citypeople', './game/citypeople.js', 'createCityPeople', '打工人打卡'],
  ['cam', './game/camera.js', 'createCameraRig', '架好镜头'],
  ['wanted', './game/wanted.js', 'createWanted', '巡防队集合'],
  ['save', './game/save.js', 'createSave', '翻开旧账本'],
  ['missions', './game/missions.js', 'createMissions', '炳叔在煮糖水'],
  ['ui', './ui/ui.js', 'createUI', '擦亮仪表盘'],
  ['audio', './audio/audio.js', 'createAudio', '调收音机'],
  ['pipeline', './world/render.js', 'createRender', '最后打一遍光'],
];
const UPDATE = ['missions', 'metro', 'buses', 'sharedbikes', 'seasons', 'food', 'seaside', 'drones', 'citypeople', 'traffic', 'vehicles', 'player', 'peds', 'wanted', 'cam', 'sky', 'ground', 'water', 'buildings', 'landmarks', 'props', 'save', 'ui', 'audio', 'pipeline'];

/** Street life that waits while the player is below ground: its prompts and scenes look at x and z only. */
const STREET = new Set(['buses', 'sharedbikes', 'seasons', 'food', 'seaside', 'drones', 'citypeople']);

async function boot() {
  const settings = createSettings(flags);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
  if (!flags.has('q') && settings.quality === 'auto') pickTier(renderer, settings); const quality = resolveQuality(settings, flags);
  renderer.setPixelRatio(quality.pixelRatio); renderer.setSize(innerWidth, innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.shadowMap.enabled = quality.shadow; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.15, Math.max(6000, quality.viewDist * 3));
  renderer.debug.checkShaderErrors = flags.has('auto') || flags.has('debug');          // asking for the log stalls until the driver has finished
  if (!flags.get('only') || flags.get('only').includes('ground')) import('./world/ground_tex.js').then((m) => m.precompileGround(renderer)).catch(() => {});
  const mods = Object.fromEntries(SYSTEMS.map(([key, path]) => [key, import(path).then((m) => ({ m }), (e) => ({ e }))]));   // all downloads start at once; a broken module only loses itself
  const [{ MAP }, { createMapQuery }] = await Promise.all([import('./data/map.js'), import('./data/mapq.js')]);
  const seed = +(flags.get('seed') || 0) || (Math.random() * 1e9) | 0;
  const ctx = {
    THREE, scene, camera, renderer, MAP, mapq: createMapQuery(MAP), bus: createBus(), settings, quality, flags,
    clock: { t: 0, dt: 0, frame: 0, scale: 1 }, rng: makeRng, rand: makeRng(seed), tod: +(flags.get('tod') || 17.4), todSpeed: 1 / 60, // hours per second → a day lasts 24 min
    weather: { rain: 0, cloud: 0.25, wet: 0 }, sun: { dir: new THREE.Vector3(0.4, 0.5, 0.2).normalize(), color: new THREE.Color(1, 1, 1), intensity: 3, night: 0 },
    colliders: createColliders(), focus: new THREE.Vector3(), state: { mode: 'title', money: 0, stats: {} }, dom: canvas, uiRoot: document.getElementById('ui'),
    errors: [], perf: {}, warm: [],
  };
  ctx.budget = createBudget(ctx, { ms: settings.isTouch ? 2 : 2.5 }); guardContext(ctx);
  ctx.input = createInput(ctx, canvas);
  window.__game = makeHooks(ctx);
  addEventListener('error', (e) => ctx.errors.push(String(e.message))); addEventListener('unhandledrejection', (e) => ctx.errors.push('promise: ' + (e.reason?.stack || e.reason)));
  const only = flags.get('only')?.split(','), skip = flags.get('skip')?.split(',') || [];
  for (let i = 0; i < SYSTEMS.length; i++) {
    const [key, , factory, msg] = SYSTEMS[i]; bootmsg.textContent = msg + '…'; bootbar.style.width = (82 * i / SYSTEMS.length) + '%'; await paint();
    if ((only && !only.includes(key)) || skip.includes(key)) continue;
    let t0 = performance.now();
    try { const { m, e } = await mods[key]; if (e) throw e; t0 = performance.now(); ctx[key] = await m[factory](ctx); } catch (e) { console.error(`[boot] ${key}`, e); ctx.errors.push(`boot ${key}: ${e?.stack || e}`); }
    ctx.perf['boot_' + key] = Math.round(performance.now() - t0);
  }
  const onResize = () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight, false); ctx.pipeline?.resize?.(innerWidth, innerHeight); ctx.ui?.resize?.(); ctx.pacer?.redraw(); };
  addEventListener('resize', onResize); onResize();
  document.addEventListener('visibilitychange', () => { if (document.hidden && ctx.state.mode === 'play') ctx.ui?.pause?.(); });
  const keep = () => { if (ctx.state.mode !== 'title') try { ctx.save?.commit?.(true); } catch { /* storage refused */ } }; addEventListener('pagehide', keep); document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });   // phones kill background tabs without asking
  if (flags.has('notitle')) ctx.state.mode = 'play'; else ctx.ui?.showTitle?.();
  ctx.bus.emit('game:ready', ctx);
  if (!flags.has('norender') && (!flags.has('auto') || flags.has('warm'))) { bootmsg.textContent = '擦亮每一扇窗…'; await paint(); step(ctx, 1 / 60); try { await warmup(ctx, (k) => { bootbar.style.width = 82 + 18 * k + '%'; }); } catch (e) { ctx.errors.push('warmup: ' + (e?.stack || e)); } }
  bootbar.style.width = '100%';
  const el = document.getElementById('boot'); el.style.opacity = 0; setTimeout(() => el.remove(), 900);
  window.__game.ready = true;
  const pacer = ctx.pacer = createPacer(ctx, (dt) => step(ctx, dt), () => draw(ctx)); pacer.onSlow(() => { if (demote(ctx)) ctx.ui?.toast?.('画质调低了一档，跑起来更顺', 'warn'); });
  if (!flags.has('auto')) pacer.start();
}

function step(ctx, rawDt) {
  const paused = ctx.state.mode === 'pause', dt = paused ? 0 : rawDt * ctx.clock.scale; ctx.clock.dt = dt; ctx.clock.t += dt; ctx.clock.frame++;
  ctx.input.update(rawDt);
  if (ctx.state.mode !== 'pause') ctx.tod = (ctx.tod + dt * ctx.todSpeed * (ctx.state.freezeTime ? 0 : 1) + 24) % 24;
  for (const k of UPDATE) {
    const m = ctx[k]; if (!m?.update) continue; if (STREET.has(k) && ctx.metro?.inside) { if (!paused) m.below?.(dt); continue; } if (paused && k !== 'ui' && k !== 'audio') continue;
    if (ctx.profile) { const a = performance.now(); m.update(dt, rawDt); ctx.perf[k] = (ctx.perf[k] || 0) * 0.95 + (performance.now() - a) * 0.05; }
    else try { m.update(dt, rawDt); } catch (e) { if (ctx.errors.length < 50) { ctx.errors.push(`update ${k}: ${e?.stack || e}`); console.error(k, e); } }
  }
  ctx.budget.run(flags.has('auto') && !flags.has('stream') ? 1000 : undefined);
}
function draw(ctx) { if (flags.has('norender')) return; if (ctx.pipeline?.render) ctx.pipeline.render(); else ctx.renderer.render(ctx.scene, ctx.camera); }

// Hooks used by the automated playtests.
function makeHooks(ctx) {
  return {
    ctx, ready: false, step: (dt = 1 / 60, n = 1) => { for (let i = 0; i < n; i++) step(ctx, dt); }, render: () => draw(ctx),
    teleport: (x, z, yaw = 0) => { ctx.player?.teleport?.(x, z, yaw); ctx.focus.set(x, 0, z); },
    /** Free camera still: pose the camera, settle streaming, draw one frame, return a JPEG data URL. */
    shot: ({ x, y = 3, z, yaw = 0, pitch = 0, fov = 60, tod, rain, settle = 3, ui = false } = {}) => {
      if (tod !== undefined) ctx.tod = tod; if (rain !== undefined) { ctx.weather.rain = rain; ctx.weather.wet = rain; ctx.weather.cloud = Math.max(ctx.weather.cloud, rain); }
      const cam = ctx.camera; const hold = ctx.cam; if (x !== undefined) { ctx.cam = null; ctx.state.freeCam = true; }
      const pose = () => { if (x === undefined) return; ctx.focus.set(x, 0, z); cam.position.set(x, y, z); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(x + Math.sin(yaw) * Math.cos(pitch) * 10, y + Math.sin(pitch) * 10, z + Math.cos(yaw) * Math.cos(pitch) * 10); cam.updateMatrixWorld(); };
      for (let i = 0; i < settle; i++) { pose(); step(ctx, 1 / 30); } pose();
      if (ctx.pipeline?.render) ctx.pipeline.render(); else ctx.renderer.render(ctx.scene, cam);
      const url = canvas.toDataURL('image/jpeg', 0.9); ctx.cam = hold; ctx.state.freeCam = false; return url;
    },
    info: () => ({ calls: ctx.renderer.info.render.calls, tris: ctx.renderer.info.render.triangles, geoms: ctx.renderer.info.memory.geometries, tex: ctx.renderer.info.memory.textures, errors: ctx.errors, perf: ctx.perf }),
  };
}
if (!document.querySelector('#bootmsg.bad')) boot().catch((e) => { console.error(e); const t = '启动失败：' + (/webgl/i.test(e?.message) ? '浏览器没能打开 3D 画面。请关掉其他网页和应用，再刷新一次' : (e?.message || e) + '。请刷新试试，或换用新版 Chrome / Safari') + '。'; (window.__bootFail || ((m) => { bootmsg.textContent = m; }))(t); });
