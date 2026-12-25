// Lifetime statistics shown on the phone and the pause screen. Listens to the bus; ctx.state.stats belongs to the save.
export function createStats(ctx) {
  const S = () => ctx.state.stats ||= {}, add = (k, n = 1) => { const s = S(); s[k] = (s[k] || 0) + n; }, best = (k, v) => { const s = S(); if (v > (s[k] || 0)) s[k] = v; };
  const on = (n, f) => ctx.bus.on(n, f), driving = () => !!ctx.player?.vehicle;
  on('drift', (e) => { if (!e.live && driving()) best('bestDrift', Math.round(e.score || 0)); }); on('air', (e) => { if (driving()) best('bestAir', e.time || 0); }); on('near:miss', () => { if (driving()) add('near'); });
  on('prop:break', () => { if (driving()) add('smashed'); }); on('wanted:escaped', () => add('escapes')); let bt = -9; const bust = () => { if (ctx.clock.t - bt > 3) add('busted'); bt = ctx.clock.t; }; on('wanted:busted', bust); on('busted', bust);
  let acc = 0; return { update(dt, p) { if (!p.vehicle) return; const v = Math.abs(p.speed); acc += v * dt; if (acc > 25) { add('km', acc / 1000); acc = 0; } if (!p.vehicle.isBoat && v * 3.6 > (S().topSpeed || 0) + 1) best('topSpeed', v * 3.6); } };
}
