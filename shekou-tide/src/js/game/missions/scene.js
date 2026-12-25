// The camera of a conversation: a wide picture first, then whoever is speaking, always from the same side of the group, never through a wall or
// somebody's back. People turn to the one who talks. const s = createScene(m); s.tick(conversation, dt) once a frame; s.end().
import { dampAngle } from '../../core/util.js';
const EYE = 1.5, R0 = 13;
export function createScene(m) {
  const { ctx, kit } = m, cam = ctx.cam; if (!cam?.cutscene || !ctx.player?.pos) return null;
  const me = { name: '林潮', pos: ctx.player.pos, me: true, get h() { return ctx.player.char?.height || 1.72; }, get yaw() { return ctx.player.yaw; }, set yaw(v) { ctx.player.yaw = v; }, look(p) { ctx.player.char?.headLook?.(p); } };
  const cast = () => [me, ...Object.keys(m.npcs).map((k) => ({ n: m.npcs[k], sit: m.npcSpec[k]?.anim === 'sit' })).filter((o) => o.n?.pos && !o.n.seat && Math.hypot(o.n.pos.x - me.pos.x, o.n.pos.z - me.pos.z) < R0).map(({ n, sit }) => ({ n, sit, name: n.name, pos: n.pos, h: n.char?.height || 1.7, get yaw() { return n.yaw || 0; }, set yaw(v) { n.yaw = v; }, look(p) { n.lookAt?.(p); } }))];
  const solid = (o) => !(o.breakable && (o.h ?? 0) < 1.1) && o.tag !== 'camera', clear = (a, b) => !ctx.colliders?.ray?.(a[0], a[2], b[0], b[2], a[1], b[1], solid);
  const others = () => [...(ctx.peds?.list || []), ...(ctx.peds?.npcs || [])].filter((p) => p?.pos && Math.hypot(p.pos.x - me.pos.x, p.pos.z - me.pos.z) < 9);
  /** somebody (or a car) standing between the lens and the face */
  function blocked(from, to, skip) {
    const dx = to[0] - from[0], dz = to[2] - from[2], L = Math.hypot(dx, dz) || 1, near = (p, r) => { const t = ((p.x - from[0]) * dx + (p.z - from[2]) * dz) / L; return t > -0.5 && t < L - 0.45 && Math.abs((p.x - from[0]) * dz - (p.z - from[2]) * dx) / L < r && Math.abs(p.y - to[1] + EYE) < 1.6; }; let n = 0;
    for (const p of [me, ...others()]) if (p.pos !== skip && near(p.pos, 0.42)) n++; for (const v of ctx.vehicles?.list || []) if (Math.hypot(v.pos.x - from[0], v.pos.z - from[2]) < 8 && near(v.pos, 1.5)) n += 2; return n;
  }
  const at = (p, a, r, y) => [p.x + Math.sin(a) * r, (p.y || 0) + y, p.z + Math.cos(a) * r];
  // passers-by who would walk through the first picture are gone with the cut
  for (const p of [...(ctx.peds?.list || [])]) if (!p.npc && p.mode === 'walk' && Math.hypot(p.pos.x - me.pos.x, p.pos.z - me.pos.z) < 8) ctx.peds.removeNPC?.(p);
  let side = 1, cur = null, line = -1, held = 0, cuts = 0, prev = null, on = false;
  function shoot(list) { on = true; cam.cutscene(list); held = 0; cuts++; }
  /** one face, three quarters, a slow push in */
  function single(who, to) {
    const p = who.pos, face = to ? Math.atan2(to.pos.x - p.x, to.pos.z - p.z) : who.yaw, eye = who.sit ? 1.12 : who.h * 0.9, head = [p.x, (p.y || 0) + eye, p.z]; let best = null, bs = 1e9;
    for (const s of [side, -side]) for (const a of [0.55, 0.8, 0.3, 1.1, 1.45]) for (const r of [2.25, 1.75]) { const c = at(p, face + s * a, r, eye + 0.06); if (!clear(head, at(p, face + s * a, r + 0.35, eye + 0.06))) continue; const sc = blocked(c, head, p) * 5 + (s === side ? 0 : 1.2) + Math.abs(a - 0.55) + (2.25 - r); if (sc < bs) { bs = sc; best = { a: face + s * a, r, s }; } }
    if (!best) return false; side = best.s; shoot([{ from: at(p, best.a, best.r, eye + 0.06), to: at(p, best.a, best.r * 0.88, eye + 0.03), look: [p.x, (p.y || 0) + eye - 0.16, p.z], dur: 9, fov: 40, ease: 'linear' }]); return true;
  }
  /** everybody in one picture */
  function wide(a, b) {
    const L = cast().filter((p) => p === a || Math.hypot(p.pos.x - a.pos.x, p.pos.z - a.pos.z) < 4.5), n = L.length, c = { x: 0, y: me.pos.y || 0, z: 0 }; for (const p of L) { c.x += p.pos.x / n; c.z += p.pos.z / n; } const spread = Math.max(1, ...L.map((p) => Math.hypot(p.pos.x - c.x, p.pos.z - c.z))), axis = b ? Math.atan2(b.pos.x - a.pos.x, b.pos.z - a.pos.z) : a.yaw; let best = null, bs = 1e9;
    for (let i = 0; i < 14; i++) for (const r of [spread * 1.3 + 3.4, spread + 2.2]) { const ang = axis + i / 14 * Math.PI * 2, f = at(c, ang, r, 1.85); let sc = 5.6 - r * 0.3 + (b ? 1.4 * Math.abs(Math.cos(ang - axis)) : 1.6 * (1 - Math.cos(ang - axis))); if (!clear([c.x, c.y + 1.5, c.z], at(c, ang, r + 0.4, 1.85))) sc += 9; for (const p of L) sc += blocked(f, [p.pos.x, (p.pos.y || 0) + EYE, p.pos.z], p.pos) * 1.1; if (sc < bs) { bs = sc; best = { ang, r }; } }
    side = Math.sin(best.ang - axis) >= 0 ? 1 : -1; shoot([{ from: at(c, best.ang, best.r, 1.95), to: at(c, best.ang + 0.06, best.r * 0.9, 1.75), look: [c.x, c.y + 1.12, c.z], dur: 9, fov: 46, ease: 'linear' }]);
  }
  /** past the speaker's shoulder to something big and far away */
  function toward(who, q) { const p = who.pos, a = Math.atan2(q.x - p.x, q.z - p.z); let s = side; const f = (s, r) => [p.x - Math.sin(a) * r + Math.cos(a) * s * 1.0, (p.y || 0) + 1.7, p.z - Math.cos(a) * r - Math.sin(a) * s * 1.0]; const ok = (s) => clear([p.x, (p.y || 0) + 1.6, p.z], f(s, 3.6)) && !blocked(f(s, 3.2), [p.x, (p.y || 0) + EYE, p.z], p); if (!ok(s) && ok(-s)) s = -s; shoot([{ from: f(s, 2.7), to: [f(s, 3.3)[0], (p.y || 0) + 1.95, f(s, 3.3)[2]], look: [q.x, q.y ?? 5, q.z], dur: 12, fov: 50, ease: 'linear' }]); }
  return {
    get on() { return on; },
    tick(c, dt) {
      const L = c.shown ? c.lines[c.i] : null; if (!L) return; held += dt; const who = cast(), sp = who.find((p) => p.name === L.who) || (who.length === 1 || L.who === me.name ? me : null), near = (p) => who.filter((q) => q !== p).sort((a, b) => Math.hypot(a.pos.x - p.pos.x, a.pos.z - p.pos.z) - Math.hypot(b.pos.x - p.pos.x, b.pos.z - p.pos.z))[0] || null;
      const talker = sp || me, partner = (prev && prev !== talker.name && who.find((p) => p.name === prev)) || (talker.me ? near(talker) : who.find((p) => p.me) || near(talker));
      for (const p of who) { const t = p.name === talker.name ? partner : talker; if (!t || t.pos === p.pos) continue; p.look([t.pos.x, (t.pos.y || 0) + EYE, t.pos.z]); if (!p.sit && !(L.cam && p.name === talker.name)) p.yaw = dampAngle(p.yaw, Math.atan2(t.pos.x - p.pos.x, t.pos.z - p.pos.z), 6, dt); }
      if (L.cam) { const q = L.cam === 'ship' && ctx.MAP?.pois?.find((o) => o.id === 'minghua') || m.places.at(L.cam); if (!talker.sit) talker.yaw = dampAngle(talker.yaw, Math.atan2(q.x - talker.pos.x, q.z - talker.pos.z), 5, dt); talker.look([q.x, 5, q.z]); if (line !== c.i) { line = c.i; cur = null; prev = talker.name; toward(talker, { x: q.x, y: 7, z: q.z }); } return; }
      if (line === c.i) { if (held > 8.2) { cur = null; cuts % 2 ? wide(talker, partner) : single(talker, partner) || wide(talker, partner); } return; }
      const first = line < 0; line = c.i; if (cur && cur !== talker.name) prev = cur;
      // quick back-and-forth stays in one picture; a picture lasts at least a second and a half
      if (first || (cuts > 1 && cuts % 7 === 6)) { wide(talker, partner); cur = null; prev = talker.name; if (!first) cuts++; for (const p of who) if (p.n) kit.anim(p.n, p.sit ? 'sit' : p.name === talker.name ? 'talk' : 'idle'); return; }
      for (const p of who) if (p.n && !p.sit) kit.anim(p.n, p.name === talker.name ? 'talk' : 'idle');
      if (cur === talker.name || held < 1.5 && !L.close) return; if (!sp && who.length > 1) return; if (!single(talker, partner)) wide(talker, partner); cur = talker.name; prev = talker.name;
    },
    end() { for (const p of cast()) p.look(null); if (on) (cam.endCutscene || cam.stopCutscene)?.call(cam); on = false; },
  };
}
