// Обложка «Танцевальная чума» (обычная и для TikTok — всё важное в зоне 3:4)
window.coverDance = function (tt) {
  ctx = mctx; ctx.setTransform(1, 0, 0, 1, 0, 0);
  const t = 1.3;
  darkBg(t);
  ctx.fillStyle = rg(540, 1050, 50, 900, ['rgba(255,40,50,.35)', 'rgba(0,0,0,0)']); ctx.fillRect(0, 0, W, H);
  // лучи диско сверху
  save(() => { ctx.translate(540, 760); for (let k = 0; k < 6; k++) { ctx.save(); ctx.rotate((k - 2.5) * .28); ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.lineTo(240, 1300); ctx.lineTo(-240, 1300); ctx.closePath(); ctx.fillStyle = ['#ff3b3b', '#ffb347', '#6b8aff', '#ff6bd6', '#7affc4', '#ffffff'][k] + '16'; ctx.fill(); ctx.restore(); } });
  // танцующая толпа внизу
  save(() => { for (let k = 0; k < 9; k++) fig(40 + k * 125, 1960, .8, { ...person(k + 60), pose: dpose(k * .37, k * 1.7, 1, .3), expr: 'tired' }); ctx.fillStyle = lg(0, 1250, 0, 1920, ['rgba(8,7,10,0)', 'rgba(8,7,10,.92)', 'rgba(20,4,8,.6)']); ctx.fillRect(0, 1250, W, 670); });
  if (tt) { ctx.translate(540, 960); ctx.scale(.8, .8); ctx.translate(-540, -960); }
  save(() => { ctx.translate(0, -80); header('КОЛЕСО БОЛЕЗНЕЙ', 1); });
  text('ТАНЦЕВАЛЬНАЯ', 540, 560, 112, '#f2efe8', { f: 'Russo', w: 400, lw: 14, stroke: '#08070a' });
  text('ЧУМА', 540, 715, 210, C.red, { f: 'Russo', w: 400, glow: C.red });
  // лента карточек
  const cy = 1135;
  [['plague', 'ЧУМА', -1], ['rabies', 'БЕШЕНСТВО', 1]].forEach(([k, n, d]) => save(() => { ctx.globalAlpha = .4; diseaseCard(540 + d * 400, cy, k, n, { t, sc: .95 }); }));
  [['ebola', 'ЭБОЛА', -1], ['botulism', 'БОТУЛИЗМ', 1]].forEach(([k, n, d]) => save(() => { ctx.globalAlpha = .18; diseaseCard(540 + d * 740, cy, k, n, { t, sc: .9 }); }));
  diseaseCard(540, cy, null, 'ТАНЦЕВАЛЬНАЯ ЧУМА', { win: true, sc: 1.32, draw: () => { ctx.scale(.42, .42); ctx.translate(0, 270); fig(0, 0, 1, { ...TROF, pose: dpose(.9, 0, 1), expr: 'open' }); } });
  save(() => { ctx.translate(540, cy); ctx.scale(1.32, 1.32); const w = CW / 2 + 22, h = CH / 2 + 22, L = 46; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(a * w, b * (h - L)); ctx.lineTo(a * w, b * h); ctx.lineTo(a * (w - L), b * h); st(5, C.red); }); });
  // подпись
  const lab = '1518 · СОТНИ ЛЮДЕЙ НЕ МОГЛИ ОСТАНОВИТЬСЯ'; const w = tw(lab, 34, 800) + 60;
  rr(540 - w / 2, 1480, w, 70, 16); ctx.fillStyle = 'rgba(14,12,16,.95)'; ctx.fill(); rr(540 - w / 2, 1480, w, 70, 16); st(3, 'rgba(255,255,255,.85)'); text(lab, 540, 1517, 34, '#fff', { w: 800 });
};
