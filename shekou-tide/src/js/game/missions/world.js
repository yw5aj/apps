// Things to find in the city between missions: 40 bottle caps, 8 photo spots, 10 stunt ramps, respray, garage, and the van's silly reward.
import { makeRng, clamp } from '../../core/util.js';
export const PHOTOS = [                                                           // key = the photo spot props.js builds there; place = where to stand without it
  { key: 'bow', place: 'ship', name: '船头广场', when: 'dusk', text: '退了二十步，才把它装进去。' }, { key: 'lookout', place: 'lookout', name: '微波山顶', text: '六年前觉得这里很高。' },
  { key: 'breakwater', place: 'breakwater', name: '堤的尽头', text: '再往前一步，就是海的地盘。' }, { key: 'cruise', place: 'cruisepier', name: '邮轮码头', text: '每天都有人从这里回来。' },
  { key: 'taiziwan', place: 'seapark', name: '太子湾草坡', when: 'dawn', text: '太阳先到，然后是遛狗的。' }, { key: 'yacht', place: 'yacht', name: '游艇会栈桥', text: '数到第九根桅杆，忘了从哪开始数的。' },
  { key: 'arts', place: 'arts', name: '海边艺术馆', text: '没看懂。但是照片好看。' }, { key: 'fountain', place: 'fountain', name: '音乐喷泉', when: 'night', text: '水柱比你会跳舞。' },
];
const WHEN = { dusk: [17, 20, '黄昏'], dawn: [5, 8, '清晨'], night: [19, 29, '天黑后'] };
export const inTime = (w, tod) => { if (!w) return true; const [a, b] = WHEN[w], t = tod < 5 && b > 24 ? tod + 24 : tod; return t >= a && t <= b; };
export function createWorldFun(host) {
  const { ctx, kit, places: P } = host, data = () => host.data; let caps = null, photos = null, ramps = null, acc = 0, fly = null, shake = 0, lastSteer = 0, fizz = 0;
  /** 40 fixed spots, spread out, the same in every game */
  function placeCaps() {
    if (ctx.props?.caps?.length >= 40) return ctx.props.caps.slice(0, 40).map((c) => { const got = data().caps.includes(c.id); c.taken = got; return { id: c.id, x: c.x, z: c.z, y: c.y - 0.8, kind: 'cap', label: '', hint: c.hint, got, props: true }; });
    const rng = makeRng(4040), out = [], B = ctx.MAP?.bounds || { minX: -900, maxX: 900, minZ: -1000, maxZ: 1000 }, ok = (p, d) => out.every((q) => Math.hypot(q.x - p.x, q.z - p.z) > d), free = (p) => { try { return !ctx.colliders?.circle?.(p.x, p.z, 0.7, 0.2, []).some((c) => !c.obj.breakable); } catch { return true; } };
    for (const n of ['lookout', 'breakwater', 'cruisepier', 'deck', 'bingji', 'dock', 'sculpture', 'roadworks']) { const a = P.at(n), w = ['lookout', 'deck'].includes(n) ? { x: a.x + 3, z: a.z + 2, y: a.y } : P.walk(a, 24, rng); if (ok(w, 40)) out.push({ x: w.x, z: w.z, y: w.y }); }
    for (let d = 120; d >= 40 && out.length < 40; d -= 20) for (let i = 0; i < 260 && out.length < 40; i++) { const c = { x: rng.range(B.minX + 60, B.maxX - 60), z: rng.range(B.minZ + 60, Math.min(B.maxZ, 960)) }; if (ctx.mapq?.isLand && !ctx.mapq.isLand(c.x, c.z)) continue; const w = P.walk(c, 40, rng); if (ctx.mapq?.isLand && !ctx.mapq.isLand(w.x, w.z)) continue; if (Math.hypot(P.road(w).x - w.x, P.road(w).z - w.z) > 70 || !ok(w, d) || !free(w)) continue; out.push({ x: w.x, z: w.z }); }
    while (out.length < 40) { const a = out.length * 2.4, r = 30 + out.length * 12; out.push(P.walk({ x: Math.cos(a) * r - 200, z: Math.sin(a) * r }, 60, rng)); }
    out.forEach((c, i) => { c.id = i; c.kind = 'cap'; c.label = ''; c.got = data().caps.includes(i); }); return out;
  }
  const placePhotos = () => PHOTOS.map((p, i) => { const a = P.at(p.place), s = (ctx.props?.photoSpots || []).find((q) => q.id === p.key), w = s ? { x: s.x, z: s.z, y: s.y } : ['lookout'].includes(p.place) ? a : P.walk(a, 26, makeRng(77 + i)); return { x: w.x, z: w.z, y: w.y, id: i, kind: 'photo', label: p.name + (p.when ? `（${WHEN[p.when][2]}）` : ''), r: 5, got: data().photos.includes(i) }; });
  function placeRamps() { const l = (ctx.props?.ramps || []).slice(0, 10); return l.map((r, i) => ({ x: r.x, z: r.z, yaw: r.yaw, id: i, kind: 'stunt', label: `特技飞跃 ${i + 1}`, ref: r, r: 5 })); }
  const api = {
    get caps() { return caps ||= placeCaps(); }, get photos() { return photos ||= placePhotos(); }, get ramps() { if (!ramps || (!ramps.length && ctx.props?.ramps?.length)) ramps = placeRamps(); return ramps; },
    reload() { caps = photos = ramps = null; fly = null; },
    update(dt) {
      const p = kit.pos, v = kit.car, inPlay = ctx.state.mode === 'play';
      if ((acc -= dt) <= 0) { acc = 0.08; for (const c of api.caps) { if (c.got) continue; const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < (v ? 3.6 : 2) && Math.abs((c.y ?? p.y ?? 0) - (p.y ?? 0)) < (c.props ? 1.5 : 4)) api.takeCap(c); } }
      // stunt jumps: leave the ground near a ramp, land far away
      if (v && !v.isBoat) {
        if (!fly && v.onGround === false) { let r = null; for (const q of api.ramps) if (Math.hypot(q.x - v.pos.x, q.z - v.pos.z) < 11) r = q; fly = { x: v.pos.x, z: v.pos.z, r, t: 0 }; } else if (fly) { fly.t += dt; if (v.onGround !== false) { const d = Math.hypot(v.pos.x - fly.x, v.pos.z - fly.z), r = fly.r; fly = null; if (r && d >= 12) api.stunt(r, d); } }
      } else fly = null;
      if (data().unlocked.includes('fizz') && inPlay) api.fizz(dt, v);
    },
    takeCap(c) {
      c.got = true; if (c.props) try { ctx.props.takeCap?.(c.id); } catch { /* cosmetic */ } const D = data(); if (!D.caps.includes(c.id)) D.caps.push(c.id); const n = D.caps.length; ctx.state.stats.caps = n; kit.play('cap', { pitch: 1 + n / 40 }); host.pay(20 + n, '汽水瓶盖'); host.emit('collect', { kind: 'cap', n, of: 40 }); host.toast(`汽水瓶盖 ${n} / 40`, 'cap');
      const say = { 1: ['小满|瓶盖！给我留着！我收集的！', '林潮|你收这个干什么？', '小满|等凑齐四十个你就知道了。'], 10: ['小满|十个了！我去焊架子。', '林潮|焊什么架子？', '小满|没什么。你喜欢泡泡吗？'], 20: ['小满|一半了！小面最近睡得好吗？', '林潮|……你对我的车做了什么？'], 30: ['小满|三十！巡防问我后院的压力罐。', '小满|我说是鱼缸。'], 39: ['小满|最后一个！我手在抖！'] }[n]; if (say && !host.active) host.dlg.say(say, { prio: 1 }); else if (say) host.message('小满', say[0].split('|')[1]);
      if (n === 40) { host.unlock('fizz', '汽水动力小面'); host.dlg.say(['小满|齐了！汽水动力小面，完成！', '小满|左右晃方向盘，把气摇起来。', '小满|气满了按喇叭。别问，按。', '林潮|会怎么样？', '小满|会开心。'], { prio: 3 }); } host.save(true);
    },
    /** what 小满 knows about the nearest caps you have not found: a hint and a rough spot, never the exact one */
    hints(n = 6) { const p = kit.pos; return api.caps.filter((c) => !c.got && c.hint).map((c) => ({ id: c.id, hint: c.hint, d: Math.hypot(c.x - p.x, c.z - p.z), x: c.x + Math.sin(c.id * 2.4) * 16, z: c.z + Math.cos(c.id * 2.4) * 16 })).sort((a, b) => a.d - b.d).slice(0, n); },
    stunt(r, d) { const D = data(), k = 's' + r.id, old = D.stunts[k] || 0, first = !old; if (d > old) D.stunts[k] = Math.round(d * 10) / 10; const n = Object.keys(D.stunts).length; host.toast(`特技飞跃 ${d.toFixed(1)} 米${first ? `（${n} / ${Math.max(1, api.ramps.length)}）` : d > old ? ' 新纪录' : ''}`, 'ramp'); if (first) { host.pay(200, '特技飞跃'); host.emit('collect', { kind: 'stunt', n, of: api.ramps.length }); } if (first || d > old) host.save(); },
    photo(ph) { const def = PHOTOS[ph.id]; if (!inTime(def.when, ctx.tod)) { host.toast(`光线不对，${WHEN[def.when][2]}再来`, 'camera'); return false; } const D = data(), first = !ph.got; ph.got = true; if (first) D.photos.push(ph.id); const fx = ctx.pipeline?.fx; if (fx) { fx.flash = 1; setTimeout(() => { fx.flash = 0; }, 120); } kit.play('shutter'); host.toast(`${def.name}：${def.text}`, 'camera'); if (first) { host.pay(150, '打卡：' + def.name); host.emit('collect', { kind: 'photo', n: D.photos.length, of: 8 }); if (D.photos.length === 8) { host.pay(1500, '八张全了'); host.message('小满', '八张我都洗出来了，贴在店里。'); } } host.save(true); return true; },
    /** the 40-cap reward: shake the van left and right, then honk — it leaves the ground on a jet of soda */
    fizz(dt, v) {
      if (!v || v.type !== 'van') { shake = 0; return; } const st = Math.sign(Math.round(ctx.input?.axis?.steer || 0)); if (st && st !== lastSteer) { shake = clamp(shake + 0.17); lastSteer = st; if (shake >= 0.95) kit.play('fizz_ready'); } shake = Math.max(0, shake - dt * 0.035); fizz = Math.max(0, fizz - dt);
      if (!host.active) { const m = host.fizzMeter; m.v = shake; if (shake > 0.05) { if (!host.objective.meters.includes(m)) host.objective.meters.push(m); if (!host.objective.text) host.objective.hint = shake >= 0.95 ? '气满了！按喇叭' : '继续晃！'; } else { const i = host.objective.meters.indexOf(m); if (i >= 0) { host.objective.meters.splice(i, 1); host.objective.hint = ''; } } }
      if (shake >= 0.95 && fizz <= 0 && ctx.input?.pressed?.('horn')) { shake = 0; fizz = 1.2; if (v.vel) { v.vel.y = 13; v.vel.x += Math.sin(v.yaw) * 9; v.vel.z += Math.cos(v.yaw) * 9; } v.boost = 1; kit.play('fizz_pop'); host.emit('fizz', { v }); host.toast('噗——！', 'boost'); } if (fizz > 0) v.boost = 1;
    },
    /** 0..1 for every activity */
    counts: () => ({ caps: data().caps.length, photos: data().photos.length, stunts: Object.keys(data().stunts).length, ramps: Math.max(1, api.ramps.length) }),
  };
  return api;
}
