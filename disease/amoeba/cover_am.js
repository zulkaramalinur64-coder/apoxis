// Обложка «Амёба, которая ест мозг» (обычная и TikTok-safe)
window.coverAm = function (tt) {
  ctx = mctx; ctx.setTransform(1, 0, 0, 1, 0, 0); window.__T = 0.5;
  const t = 2.1;
  wheelBg(t);
  ctx.fillStyle = rg(540, 1000, 50, 800, ['rgba(255,60,160,.28)', 'rgba(0,0,0,0)']); ctx.fillRect(0, 0, W, H);
  if (tt) { ctx.translate(540, 960); ctx.scale(.8, .8); ctx.translate(-540, -960); }
  banner(t, 'СМЕРТЕЛЬНОЕ КОЛЕСО', 'БОЛЕЗНЕЙ');
  capText('АМЁБА ЕСТ МОЗГ', 540, 470, 128, lg(0, 400, 0, 540, ['#ffffff', '#ffb0d0', '#ff3b8b']), { glow: 'rgba(255,40,140,.8)', lw: 16 });
  rail(t, true);
  const i6 = DW.findIndex(d => d[0] === 'amoeba');
  [-2, -1, 1, 2].forEach(d => { const [k, n] = DW[(i6 + d + DW.length) % DW.length]; save(() => { ctx.globalAlpha = Math.abs(d) === 1 ? .45 : .2; archCard(540 + d * ACS, ACY, k, n, { t, sc: .82 }); }); });
  archCard(540, ACY, 'amoeba', 'АМЁБА', { t, sc: 1.08, win: true, lit: 1 });
  selector(t, true, 1);
  const lab = 'ОДИН НЫРОК В ТЁПЛОЕ ОЗЕРО'; const w = tw(lab, 44, 800) + 80;
  save(() => { ctx.translate(540, 1345); ctx.rotate(-.025); rr(-w / 2, -44, w, 88, 20); ctx.fillStyle = C.red2; ctx.fill(); rr(-w / 2, -44, w, 88, 20); st(5, '#fff'); text(lab, 0, 2, 44, '#fff', { w: 800 }); });
  // лицо в воде, вода с амёбами в нос
  save(() => { ctx.beginPath(); ctx.rect(0, 1400, W, H - 1400); ctx.clip();
    glowAt(540, 1660, 330, 'rgba(255,60,150,.35)');
    fig(540, 3330, 3.4, { ...SWIM, lwpx: 6, still: true, expr: 'scared', pose: { arm: [[-.1, 0], [.1, 0]] } });
    ctx.fillStyle = lg(0, 1650, 0, H, ['rgba(40,150,170,.85)', 'rgba(10,50,60,.95)']); ctx.fillRect(0, 1650, W, H - 1650);
    ctx.beginPath(); ctx.moveTo(0, 1650); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 1650 + Math.sin(x * .03) * 7); st(6, 'rgba(230,255,255,.9)');
    [0, 1, 2].forEach(q => { ell(540, 1654, 200 + q * 110, 16 + q * 8); st(5 - q, `rgba(255,255,255,${.7 - q * .2})`); });
    const nx = 535, ny = 1530;
    for (let q = 0; q < 6; q++) { const ph = q / 6, x = lerp(140, nx - 30, ph), y = lerp(1560 + q * 30, ny, ph); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 70, y + 14); st(12, 'rgba(200,245,255,.95)'); st(3, '#1a6a80'); }
    [[200, 1620, .9], [320, 1588, .75], [430, 1556, .6]].forEach(([x, y, s]) => amoebaDot(t, x, y, s * 1.3));
  });
  [-1, 1].forEach(d => save(() => { ctx.translate(540 + d * 330, 1640); for (let q = 0; q < 3; q++) { ctx.beginPath(); ctx.arc(0, 0, 30 + q * 24, d > 0 ? -.7 : PI - .7, d > 0 ? .7 : PI + .7); st(8, `rgba(255,59,140,${.95 - q * .25})`); } }));
};
