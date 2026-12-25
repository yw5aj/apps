// The city with the real player, crowd, traffic, camera and buses in plain node: no browser, no drawing. Keys go in through the real input object.
import { city } from './traffic_world.mjs'; import { createInput } from '../js/core/input.js';
export async function busCity({ seed = 3, tod = 17, x = -200, z = -700, quality = 'high', wanted = false, peds = true } = {}) {
  const L = {}; const on = (t) => (n, f) => (L[t + n] ||= []).push(f); globalThis.addEventListener = on('w:'); globalThis.requestAnimationFrame ||= () => 0;
  const ctx = await city({ seed, tod, x, z, quality }); const T = ctx.THREE; ctx.settings = { sensitivity: 1, autoCam: true, fovKick: 0.7, shake: 0.6 }; ctx.flags.set('nopad', '1'); const dom = { addEventListener: on('d:'), requestPointerLock() {} };
  ctx.input = createInput(ctx, dom); ctx.camera = new T.PerspectiveCamera(60, 16 / 9, 0.15, 3000); ctx.camera.position.set(x, 3, z - 6); ctx.camera.updateMatrixWorld(); ctx.dom = dom;
  const mod = async (p, f) => (await import(p))[f](ctx); ctx.characters = await mod('../js/actors/characters.js', 'createCharacters'); ctx.player = await mod('../js/actors/player.js', 'createPlayer'); if (peds) ctx.peds = await mod('../js/actors/peds.js', 'createPeds');
  ctx.cam = await mod('../js/game/camera.js', 'createCameraRig'); if (wanted) ctx.wanted = await mod('../js/game/wanted.js', 'createWanted'); ctx.buses = await mod('../js/game/buses.js', 'createBuses'); ctx.player.teleport(x, z, 0);
  const lines = []; ctx.bus.on('subtitle', (e) => lines.push(`${e.who || '♪'}：${e.text}`)); ctx.bus.on('toast', (e) => lines.push('[提示] ' + e.text)); ctx.lines = lines; const order = ['buses', 'traffic', 'vehicles', 'player', 'peds', 'wanted', 'cam'];
  ctx.step = (dt = 1 / 30, n = 1) => { for (let i = 0; i < n; i++) { ctx.clock.dt = dt; ctx.clock.t += dt; ctx.clock.frame++; ctx.input.update(dt); for (const k of order) ctx[k]?.update?.(dt, dt); ctx.characters.flush(ctx.camera); } };
  ctx.key = (code, down) => { for (const f of L[down ? 'w:keydown' : 'w:keyup'] || []) f({ code, target: {}, preventDefault() {}, repeat: false }); };
  /** Press and release like a finger does. */ ctx.tap = (code, n = 3) => { ctx.key(code, true); ctx.step(1 / 30, n); ctx.key(code, false); ctx.step(1 / 30, 1); };
  ctx.until = (f, secs = 60, dt = 1 / 30) => { for (let t = 0; t < secs; t += dt) { if (f()) return true; ctx.step(dt); } return !!f(); };
  /** Put the player on the pavement of a stop. */ ctx.atStop = (key) => { const s = ctx.buses.net.byKey[key], c = Math.cos(s.yaw), n = Math.sin(s.yaw); ctx.player.teleport(s.x + c * 3.6 + n * 0.6, s.z - n * 3.6 + c * 0.6, s.yaw); ctx.step(1 / 30, 5); return s; };
  return ctx;
}
