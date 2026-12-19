// события для звука
window.getCues = function () {
  const c = { dur: DUR, trans: START.slice(1), types: TRANS, pops: [], stamps: [], whoosh: [], errors: [], wins: [], ticks: [], thuds: [], cracks: [], beeps: [], flashes: [], heart: [], gasp: [], splash: [], bubbles: [], count: [] };
  const tickRun = (t0, t1, E, F = stripP) => { let last = 0; for (let t = t0; t < t1; t += 1 / 120) { const n = Math.floor(F(t, t0, t1, E) + .5); if (n !== last) { c.ticks.push(t); last = n; } } };
  tickRun(.25, P[0].e - .1, AM_END, wheelP); c.count = wheelTimes(.25, P[0].e - .1).L; tickRun(wt(10, 'какую'), P[10].e, 20);
  c.whoosh.push(.05); c.wins.push(P[0].e - .05); c.stamps.push(P[0].e);
  c.pops.push(wt(1, 'которая')); c.whoosh.push(wt(1, 'ты просто')); c.splash.push(wt(1, 'ты просто') + .7); c.bubbles.push(wt(1, 'ты просто') + .9);
  c.thuds.push(wt(1, 'через несколько')); c.stamps.push(wt(1, 'тебя может'));
  c.whoosh.push(wt(2, 'разбега') + .25); c.splash.push(wt(2, 'воду') + .1); c.bubbles.push(wt(2, 'воду') + .3); c.errors.push(wt(2, 'бьёт')); c.splash.push(wt(2, 'смеёшься'));
  c.pops.push(wt(3, 'крошечная')); c.whoosh.push(wt(3, 'она живёт')); ['озёрах', 'прудах', 'плохо'].forEach(w => c.pops.push(wt(3, w)));
  c.pops.push(wt(4, 'ползёт')); c.whoosh.push(wt(4, 'прямо в мозг')); c.errors.push(wt(4, 'начинает')); c.thuds.push(wt(4, 'начинает'));
  c.thuds.push(wt(5, 'головная')); c.beeps.push(wt(5, 'температура')); c.pops.push(wt(5, 'тошнит')); c.whoosh.push(wt(5, 'ложишься'));
  c.thuds.push(wt(6, 'шея')); c.pops.push(wt(6, 'путаешь'), wt(6, 'не узнаёшь')); c.flashes.push(wt(6, 'видишь')); c.thuds.push(wt(6, 'мозг отекает')); c.cracks.push(wt(6, 'давит'));
  c.cracks.push(wt(7, 'судороги')); c.errors.push(wt(7, 'кома')); c.pops.push(wt(7, 'врачи'));
  for (let x = P[7].s; x < wt(7, 'кома'); x += 60 / 140) c.beeps.push(x);
  c.pops.push(wt(8, 'выживают')); c.stamps.push(wt(8, 'девяноста')); c.thuds.push(wt(8, 'погибают'));
  c.wins.push(wt(9, 'можно')); c.errors.push(wt(9, 'убивает')); c.stamps.push(wt(9, 'попадает'));
  c.errors.push(wt(10, 'не ныряй')); c.pops.push(wt(10, 'держи'), wt(10, 'зажимай')); c.whoosh.push(wt(10, 'ты бы'));
  c.whoosh.push(wt(10, 'какую')); c.wins.push(P[10].e);
  for (let x = P[5].s; x < P[8].e; x += .9) c.heart.push(x);
  return c;
};
