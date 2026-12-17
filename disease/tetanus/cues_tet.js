// события для звука
window.getCues = function () {
  const c = { dur: DUR, trans: START.slice(1), types: TRANS, pops: [], stamps: [], whoosh: [], errors: [], wins: [], ticks: [], thuds: [], cracks: [], beeps: [], flashes: [], heart: [], gasp: [] };
  const tickRun = (t0, t1, E) => { let last = 0; for (let t = t0; t < t1; t += 1 / 120) { const n = Math.floor(stripP(t, t0, t1, E) + .5); if (n !== last) { c.ticks.push(t); last = n; } } };
  tickRun(.25, P[0].e - .1, TET_END); tickRun(wt(11, 'какую'), P[11].e, 20);
  c.whoosh.push(.05); c.wins.push(P[0].e - .05); c.stamps.push(P[0].e);
  c.pops.push(wt(1, 'царапина')); c.whoosh.push(wt(1, 'через неделю')); c.thuds.push(wt(1, 'через неделю') + .3);
  c.pops.push(wt(2, 'даче')); c.thuds.push(wt(2, 'гвоздь входит')); c.errors.push(wt(2, 'гвоздь входит') + .05); c.pops.push(wt(2, 'немного крови'), wt(2, 'промываешь'));
  for (let k = 0; k < 14; k++) c.pops.push(P[3].s + k * .08 + 1.1);
  c.errors.push(wt(3, 'без воздуха'));
  c.stamps.push(wt(4, 'сводит')); c.pops.push(wt(4, 'жевать')); c.whoosh.push(wt(4, 'странную')); c.stamps.push(wt(4, 'сардоническая'));
  c.whoosh.push(wt(5, 'один из')); c.errors.push(wt(5, 'отключает')); c.thuds.push(wt(5, 'мышцы'));
  ['шея', 'живот', 'спина'].forEach(w => c.thuds.push(wt(6, w)));
  c.cracks.push(wt(6, 'судороги')); ['от света', 'от звука', 'от прикосновения'].forEach(w => { c.cracks.push(wt(6, w)); c.pops.push(wt(6, w)); });
  c.flashes.push(wt(6, 'от света'));
  c.whoosh.push(P[7].s + .2); c.cracks.push(wt(7, 'сломать')); c.stamps.push(wt(7, 'сломать')); c.pops.push(wt(7, 'в сознании'));
  c.gasp.push(wt(8, 'когда сводит'), wt(8, 'не можешь')); c.errors.push(wt(8, 'не можешь'));
  for (let x = P[9].s; x < P[9].e; x += 60 / 72) c.beeps.push(x);
  c.pops.push(wt(9, 'антитоксин')); c.errors.push(wt(9, 'выживают'));
  c.cracks.push(wt(10, 'не получаешь')); c.thuds.push(wt(10, 'не получаешь') + .5); c.stamps.push(wt(10, 'может прийти') + .2);
  c.pops.push(P[11].s + .1, wt(11, 'раз в десять')); c.wins.push(wt(11, 'когда'));
  c.whoosh.push(wt(11, 'какую')); c.wins.push(P[11].e);
  for (let x = P[4].s; x < P[8].e; x += .9) c.heart.push(x);
  return c;
};
