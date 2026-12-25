// Traffic-light clock shared by the lamps on the poles and by the traffic AI. Pure logic, no rendering.
// Signal nodes closer than 34 m belong to one crossing and switch together. Phase 0 = main axis, 1 = crossing road.
const RANK = { primary: 4, secondary: 3, street: 2, service: 1 };
export const CYCLE = 62, GREEN = 25, AMBER = 3, HALF = 31;

export function createSignals(MAP, clock) {
  const info = new Map(), groups = [];
  const heading = (e, node) => {                                                // unit direction of travel INTO node along edge e, measured ~8 m out
    const p = e.b === node.id ? e.pts : [...e.pts].reverse(), b = p[p.length - 1]; let k = p.length - 2; while (k > 0 && Math.hypot(b[0] - p[k][0], b[1] - p[k][1]) < 8) k--;
    const a = p[k], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  };
  const sig = MAP.nodes.filter((n) => n.signal);
  for (const n of sig) info.set(n.id, { node: n, group: null, arms: MAP.edges.filter((e) => e.a === n.id || e.b === n.id).map((e) => ({ edge: e, dir: heading(e, n), enters: (e.b === n.id ? e.lanesF : e.lanesB) > 0, rank: RANK[MAP.roads[e.road].cls] || 1 })) });
  for (const n of sig) {
    const me = info.get(n.id); if (me.group) continue; const g = me.group = { id: groups.length, ids: [n.id], axis: 0 }; groups.push(g);
    for (let i = 0; i < g.ids.length; i++) { const a = info.get(g.ids[i]).node; for (const m of sig) { const q = info.get(m.id); if (!q.group && Math.hypot(m.x - a.x, m.z - a.z) < 34) { q.group = g; g.ids.push(m.id); } } }
    let best = null; for (const id of g.ids) for (const a of info.get(id).arms) if (a.enters && (!best || a.rank * 10 + a.edge.width / 2 > best.rank * 10 + best.edge.width / 2)) best = a;
    if (best) g.axis = Math.atan2(best.dir[0], best.dir[1]);
  }
  const find = (node) => info.get(typeof node === 'object' && node ? node.id : node);
  /** Phase index for a car heading `yaw` towards the node. */
  const phaseFor = (node, yaw) => { const i = find(node); return i ? (Math.abs(Math.cos(yaw - i.group.axis)) >= Math.SQRT1_2 ? 0 : 1) : 0; };
  const local = (g, phase) => (((clock.t + g.id * 17.3 - phase * HALF) % CYCLE) + CYCLE) % CYCLE;
  /** 'g' | 'y' | 'r' for phase 0/1. Unknown nodes are always green. */
  function signalState(node, phase = 0) { const i = find(node); if (!i) return 'g'; const u = local(i.group, phase ? 1 : 0); return u < GREEN ? 'g' : u < GREEN + AMBER ? 'y' : 'r'; }
  /** Whole seconds until the colour changes (the countdown digits on the pole). */
  function signalCountdown(node, phase = 0) { const i = find(node); if (!i) return 0; const u = local(i.group, phase ? 1 : 0); return Math.ceil(u < GREEN ? GREEN - u : u < GREEN + AMBER ? GREEN + AMBER - u : CYCLE - u); }
  return { info, groups, phaseFor, signalState, signalCountdown };
}
