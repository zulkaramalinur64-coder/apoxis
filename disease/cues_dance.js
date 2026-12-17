// события для звука
window.getCues = function () {
  const c = { dur: DUR, trans: START.slice(1), types: TRANS, pops: [], stamps: [], whoosh: [], errors: [], wins: [], confetti: [], ticks: [], disco: [], drums: [], thuds: [], bells: [] };
  const tickRun = (t0, t1, RF) => { let last = 0; for (let t = t0; t < t1; t += 1 / 120) { const n = Math.floor((wheelRD(t, t0, t1, RF) + DSEG / 2) / DSEG); if (n !== last) { c.ticks.push(t); last = n; } } };
  tickRun(.3, P[0].e - .1, RFD); tickRun(P[11].s, P[11].e, 4 * PI + 2.2);
  c.whoosh.push(.05); c.wins.push(P[0].e - .05); c.confetti.push(P[0].e);
  c.stamps.push(wt(1, 'но не та')); c.whoosh.push(wt(1, 'но не та')); c.disco.push([wt(1, 'танцевальная'), P[1].e + .3]); c.confetti.push(wt(1, 'танцевальная'));
  c.pops.push(P[2].s + .1, wt(2, 'фрау'), wt(2, 'без музыки'), wt(2, 'без причины'));
  c.whoosh.push(wt(2, 'начинает'));
  c.pops.push(wt(3, 'потом день'), wt(3, 'несколько дней')); c.stamps.push(wt(3, 'не может'));
  for (let j = 0; j < 30; j++) c.pops.push(wt(4, 'присоединяются') + j * .04);
  c.whoosh.push(wt(4, 'через месяц')); c.pops.push(wt(4, 'по хроникам'));
  c.pops.push(wt(5, 'и ты'), wt(5, 'ноги')); c.thuds.push(wt(5, 'ты падаешь')); c.stamps.push(wt(5, 'но тело'));
  c.whoosh.push(wt(6, 'решили')); c.pops.push(wt(6, 'нанял'), wt(6, 'нанял') + .15);
  for (let j = 0; j < 6; j++) c.thuds.push(wt(6, 'построил') + j * .06 + .3);
  c.stamps.push(wt(7, 'стало')); c.whoosh.push(wt(7, 'в некоторых')); c.thuds.push(wt(7, 'умирали') + .5); c.errors.push(wt(7, 'историки'));
  c.bells.push(wt(8, 'часовню'), wt(8, 'затихла')); c.pops.push(wt(8, 'часовню'));
  c.whoosh.push(P[9].s); c.pops.push(wt(9, 'загадка'), wt(9, 'массовая'), wt(9, 'отравление'));
  c.pops.push(wt(10, 'без вируса'), wt(10, 'без бактерий')); c.errors.push(wt(10, 'без вируса') + .15, wt(10, 'без бактерий') + .15);
  c.stamps.push(wt(10, 'просто танец')); c.disco.push([wt(10, 'просто танец'), P[11].s]); c.confetti.push(wt(10, 'просто танец'));
  c.whoosh.push(P[11].s); c.wins.push(P[11].e);
  return c;
};
