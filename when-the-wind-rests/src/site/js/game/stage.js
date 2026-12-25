// 演出层：把剧本里的 !move !turn !anim !emote !show !cam 翻译成引擎调用。角色用 char id 找。
const num = (v, d) => { const n = parseFloat(v); return Number.isFinite(n) ? n : d }
const DIRS = new Set(['n', 's', 'e', 'w'])

export function createStage(game) {
  const eng = () => game.eng
  const touched = new Set()                                      // 演出里动过的跟随者，结束后还给引擎
  const extras = new Map()                                       // !show 临时叫出来的人
  let lift = 0, liftTo = 0

  /** 角色 id -> Actor。周逸=主角；先找地图 NPC，再找跟随的队友，再找 char 相同的 NPC（如 akun_night） */
  function find(id) {
    const e = eng(); if (!e) return null
    if (id === 'zhouyi') return e.player
    const n = e.npcs?.get?.(id); if (n) return n
    const f = e.followers?.list?.find(f => f.id === id); if (f) return f
    for (const [k, a] of e.npcs || []) if (k.startsWith(id + '_') || a.charId === id) return a
    return null
  }
  const pointOf = p => {                                         // @点名：地图 points 或 spawns
    const d = game.mapDef, q = d?.points?.[p] || d?.spawns?.[p]
    if (!q) console.warn(`[stage] ${d?.id} 没有点 @${p}`)
    return q ? Array.isArray(q) ? { x: q[0], z: q[1], face: q[2] } : q : null
  }
  /** 解析 "x z ..." 或 "@点 ..."，返回 [{x,z,face}, 剩余参数] */
  function where(a) { return a[0]?.startsWith('@') ? [pointOf(a[0].slice(1)), a.slice(1)] : [{ x: num(a[0], 0), z: num(a[1], 0) }, a.slice(2)] }
  const take = a => { if (eng().followers?.list?.includes(a)) { a.free = true; touched.add(a) } return a }

  /** 镜头里、画面没黑时有人看得见他 */
  const seen = a => { if (game.ui.isBlack() || a.visible === false || !a.obj?.parent) return false; const y = a.obj.position.y; return [.2, .9].some(k => { const q = eng().project({ x: a.x, y: y + k * 1.5, z: a.z }); return q.visible && q.x > -60 && q.x < eng().w + 60 && q.y > -60 && q.y < eng().h + 60 }) }
  const opOf = a => a._op0 ?? a.char?.opacity ?? 1
  const fadeIn = (a, sec = .4) => { const to = opOf(a); a._op0 = to; a.char?.setOpacity?.(0); a.char?.setOpacity?.(to, sec); setTimeout(() => { a._op0 = undefined; a.char?.setOpacity?.(to) }, sec * 1000 + 120) }
  /** 不得不换位置：看得见就先淡掉，到了再淡回来，不当着人闪过去 */
  async function ghost(a, p) {
    const was = !game.skipping() && !game.opts.fast && a.char?.setOpacity && seen(a)
    if (was) { const to = opOf(a); a._op0 = to; a.char.setOpacity(0, .25); await game.wait(.28); a.char.setOpacity(0); await new Promise(r => requestAnimationFrame(r)); a.teleport(p.x, p.z, p.face); fadeIn(a, .3) } else { a.teleport(p.x, p.z, p.face); if (!game.skipping() && !game.opts.fast && a.char?.setOpacity && seen(a)) fadeIn(a, .3) }
  }

  const soft = a => !game.skipping() && !game.opts.fast && a.char?.setOpacity && seen(a)

  const st = {
    find, pointOf, ghost, seen, late: 0, long: [],                         // late：走不到、兜底就位的次数（测试看）
    async move(id, args) {
      const a = find(id); if (!a) return console.warn('[stage] 走不了，没这个人', id)
      const [p, rest] = where(args); if (!p) return
      take(a)
      if (rest.includes('tp') && !game.skipping() && seen(a)) return ghost(a, p)          // 换位置又正被看着：淡掉再淡回来
      if (rest.includes('tp') || game.skipping()) { a.teleport(p.x, p.z, p.face); return }
      const seat = rest.includes('direct') ? null : eng().seatNear?.(p.x, p.z)   // 目的地是椅子：绕到正面再坐
      const go = a.moveTo(p.x, p.z, { run: rest.includes('run'), direct: rest.includes('direct'), seat, speed: rest.includes('slow') ? 1.25 : undefined }).then(() => { if (p.face !== undefined) a.face(p.face) })
      if (rest.includes('nowait')) return
      // 被卡住也不能让剧情停在这儿：按路程和速度给时间（留一半余量），还没到就放到位
      let q = a, L = 0; for (const w of a.path || []) { L += Math.hypot(w.x - q.x, w.z - q.z); q = w }
      const sec = L / (a.pathSpeed || (a.pathRun ? 4.6 : a.speed || 2.4)) * 1.5 + 2; st.long.push([id, args.join(' '), +L.toFixed(1), +((sec - 2) / 1.5).toFixed(1)])
      await game.hold(sec, { tap: false, until: go })              // 长按快进时直接到位
      if (Math.hypot(a.x - p.x, a.z - p.z) > 0.8) { st.late++; await ghost(a, p) }
    },
    turn(id, to) {
      const a = find(id); if (!a) return
      if (DIRS.has(to)) return a.face(to)
      if (/^-?[\d.]+$/.test(to)) return a.face(+to)               // 直接给弧度（0=朝镜头，1.57=朝右）
      if (to?.startsWith('@')) { const p = pointOf(to.slice(1)); if (p) a.lookAt(p); return }
      const b = find(to); if (b) a.lookAt(b)
    },
    anim(id, name, loop, wait) {
      const a = find(id); if (!a) return
      if (name === 'idle') { a.unhold(); return }
      take(a); const p = a.play(name, { loop })
      return wait && !loop ? game.hold(4, { until: p }) : undefined
    },
    face(id, expr) { find(id)?.char?.face?.(expr) },
    emote(id, kind) {
      const a = find(id); if (!a) return
      return game.ui.emote(kind, () => { const p = a.obj.position; return eng().project({ x: p.x, y: p.y + (a.char?.height || 1.55) + .12, z: p.z }) })
    },
    show(id, args) {
      const [p] = where(args); if (!p) return
      let a = find(id)
      if (a) { a.visible = true; if (a.obj) a.obj.visible = true; if (a.it) a.it.on = true; take(a); a.teleport(p.x, p.z, p.face); if (soft(a)) fadeIn(a); return }
      a = eng().addNpc?.({ id, char: id, x: p.x, z: p.z, face: p.face ?? 's', talk: false }); if (a) { extras.set(id, a); if (soft(a)) fadeIn(a) }
    },
    hide(id) {
      const a = find(id); if (!a) return
      if (extras.has(id)) { a.remove(); extras.delete(id); return }
      a.visible = false; if (a.obj) a.obj.visible = false; if (a.it) a.it.on = false; take(a)
    },
    cam(kind, r) {
      const c = eng().cam; if (!c) return
      if (kind === 'focus') {
        const t = r[0]?.startsWith('@') ? pointOf(r[0].slice(1)) : find(game.charId(r[0])); if (!t) return
        const time = game.skipping() ? 0.01 : num(r[2], 1), q = t.obj ? { x: t.x, z: t.z } : t
        c.focus(q, { dist: r[1] !== undefined ? num(r[1]) : undefined, time })
        return r.includes('nowait') ? undefined : game.hold(Math.min(time, 1.2))
      }
      if (kind === 'release') { c.release(game.skipping() ? 0.01 : num(r[0], 1)); return }
      if (kind === 'pull') { c.pullBack(num(r[0], .5), game.opts.fast ? 0.01 : num(r[1], 3)); return }
    },
    /** 说话时：头像下面的真人也有反应 */
    speak(id, expr, inner) {
      const a = find(id); if (!a) return
      a.char?.face?.(expr)
      if (!inner && !a.hold && !a.path && id !== 'zhouyi') { a.char?.play?.('talk', { loop: true, fade: .2 }); a._talking = true; a.anim = 'talk'; a.hold = true }
    },
    hush(id) { const a = find(id); if (a?._talking) { a._talking = false; if (a.anim === 'talk') a.unhold() } },

    /** 对话框占了下半屏：把画面整体往上抬一点，别压住主角 */
    setLift(on, k) { liftTo = on ? k ?? (innerHeight > innerWidth ? .24 : innerHeight < 520 ? .12 : .1) : 0 },
    update(dt) {
      if (lift === liftTo && !lift) return
      lift += (liftTo - lift) * (1 - Math.exp(-dt * 5)); if (Math.abs(lift - liftTo) < .0015) lift = liftTo
      const c = eng().camera; if (!c?.setViewOffset) return
      const w = eng().w || innerWidth, hh = eng().h || innerHeight   // 必须用真实宽高：setViewOffset 会改 camera.aspect
      lift ? c.setViewOffset(w, hh, 0, lift * hh, w, hh) : c.clearViewOffset()
    },
    /** 一段戏演完：队友还给跟随系统 */
    release() { for (const a of touched) { a.free = false; if (a.hold && !a._keep) a.unhold() } for (const f of eng()?.followers?.list || []) if (f.free) { f.free = false; f.yOff = 0; if (f.hold && !f._keep) f.unhold() } touched.clear()
      // 戏里叫出来的人要是已经入队：从站在那儿的变成跟着走的
      if (!game.mapDef?.solo) for (const [id, a] of [...extras]) if (a.visible !== false && game.S.party.some(m => m.id === id)) { const q = { x: a.x, z: a.z, a: a.angle }; a.remove(); extras.delete(id); game.onParty(); eng().followers?.list.find(f => f.id === id)?.teleport(q.x, q.z, q.a) }
    },
    /** 换地图：临时演员作废 */
    clear() { touched.clear(); extras.clear() },
  }
  return st
}
