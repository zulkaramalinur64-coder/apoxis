// Обложка «Столбняк» (обычная и TikTok-safe)
window.coverTet = function (tt) {
  ctx = mctx; ctx.setTransform(1, 0, 0, 1, 0, 0);
  const t = 2.1;
  wheelBg(t);
  ctx.fillStyle = rg(540, 1000, 50, 800, ['rgba(255,60,60,.28)', 'rgba(0,0,0,0)']); ctx.fillRect(0, 0, W, H);
  if (tt) { ctx.translate(540, 960); ctx.scale(.8, .8); ctx.translate(-540, -960); }
  banner(t, 'СМЕРТЕЛЬНОЕ КОЛЕСО', 'БОЛЕЗНЕЙ');
  capText('СТОЛБНЯК', 540, 470, 170, lg(0, 390, 0, 550, ['#ffffff', '#ffb0a0', '#ff3b4b']), { glow: 'rgba(255,40,60,.8)', lw: 18 });
  rail(t, true);
  const i5 = DW.findIndex(d => d[0] === 'tetanus');
  [-2, -1, 1, 2].forEach(d => { const [k, n] = DW[(i5 + d + DW.length) % DW.length]; save(() => { ctx.globalAlpha = Math.abs(d) === 1 ? .45 : .2; archCard(540 + d * ACS, ACY, k, n, { t, sc: .82 }); }); });
  archCard(540, ACY, 'tetanus', 'СТОЛБНЯК', { t, sc: 1.08, win: true, lit: 1 });
  selector(t, true, 1);
  // гвоздь-плашка
  const lab = 'ОДНА ЦАРАПИНА ОТ ГВОЗДЯ'; const w = tw(lab, 46, 800) + 80;
  save(() => { ctx.translate(540, 1345); ctx.rotate(-.025); rr(-w / 2, -44, w, 88, 20); ctx.fillStyle = C.red2; ctx.fill(); rr(-w / 2, -44, w, 88, 20); st(5, '#fff'); text(lab, 0, 2, 46, '#fff', { w: 800 }); });
  // лицо с сардонической улыбкой снизу
  save(() => { ctx.beginPath(); ctx.rect(0, 1400, W, H - 1400); ctx.clip();
    glowAt(540, 1640, 330, 'rgba(255,50,60,.35)');
    fig(540, 3330, 3.4, { ...GUYM, lwpx: 6, expr: 'sardonic', pose: { arm: [[-.1, 0], [.1, 0]] } });
  });
  [-1, 1].forEach(d => save(() => { ctx.translate(540 + d * 330, 1640); for (let q = 0; q < 3; q++) { ctx.beginPath(); ctx.arc(0, 0, 30 + q * 24, d > 0 ? -.7 : PI - .7, d > 0 ? .7 : PI + .7); st(8, `rgba(255,59,59,${.95 - q * .25})`); } }));
};
