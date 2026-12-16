// Обложки для серии «Комар». Использует функции из scene.js.
window.coverA = function (tt) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = rg(540, 1000, 50, 1300, ['#ff3b5c', '#8a1748', '#1a0830']); ctx.fillRect(0, 0, W, H);
  save(() => { ctx.translate(540, 1000); for (let i = 0; i < 18; i++) { ctx.rotate(TAU / 18); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-80, -1600); ctx.lineTo(80, -1600); ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fill(); } });
  const r = rng(3); for (let i = 0; i < 25; i++) { const x = r() * W, y = 1150 + r() * 700; ctx.beginPath(); ctx.moveTo(x, y - 30); ctx.bezierCurveTo(x + 22, y, x + 22, y + 26, x, y + 26); ctx.bezierCurveTo(x - 22, y + 26, x - 22, y, x, y - 30); ctx.fillStyle = 'rgba(255,60,90,.35)'; ctx.fill(); }
  if (tt) { ctx.translate(540, 960); ctx.scale(0.8, 0.8); ctx.translate(-540, -960); }
  // плашка серии
  save(() => { ctx.translate(540, 150); rr(-330, -50, 660, 100, 50); fs('#1b1433', 0); rr(-330, -50, 660, 100, 50); st(7, '#ffd23f'); text('КОЛЕСО ЖИВОТНЫХ • №1', 0, 4, 54, '#ffd23f', { lw: 0, shadow: false }); });
  text('ТЫ СТАЛ', 540, 330, 150, '#fff', { font: 'Russo', lw: 24 });
  save(() => { ctx.translate(540, 500); ctx.rotate(-0.04); text('КОМАРОМ', 0, 0, 190, lg(0, -90, 0, 90, ['#fff3b0', '#ffd23f', '#ff9f1c']), { font: 'Russo', lw: 30 }); });
  mosquito(620, 1040, 2.1, { t: 1.3, fly: 1, female: true, bloat: 1, grin: true, look: [6, 4] });
  save(() => { ctx.translate(540, 1610); ctx.rotate(0.03); rr(-420, -80, 840, 160, 40); fs('#ffd23f', 12); text('ВЫЖИВЕШЬ 1 ДЕНЬ?', 0, 6, 82, '#1b1433', { lw: 0, shadow: false }); });
  ctx.setTransform(1, 0, 0, 1, 0, 0); vignette(0.4);
};
window.coverB = function (tt) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = lg(0, 0, 0, H, ['#1a1250', '#3e2f86']); ctx.fillRect(0, 0, W, H);
  if (tt) { ctx.translate(540, 960); ctx.scale(0.8, 0.8); ctx.translate(-540, -960); }
  // кожа + сосуд в линзе
  const cx = 540, cy = 1080, R0 = 470;
  save(() => {
    circ(cx, cy, R0); ctx.clip();
    ctx.fillStyle = '#ffd1b8'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#f2a48a'; ctx.fillRect(0, 900, W, 60); ctx.fillStyle = '#e8846f'; ctx.fillRect(0, 960, W, 700);
    rr(0, 1250, W, 150, 75); fs('#b0123a', 8);
    for (let i = 0; i < 10; i++) { ell(60 + i * 110, 1325 + Math.sin(i) * 20, 34, 20); fs('#ff3355', 5); }
    const cols = ['#ff5d73', '#ff5d73', '#ffd23f', '#4fd1ff', '#7bd389', '#c77dff'];
    ctx.beginPath(); ctx.moveTo(500, 560); ctx.quadraticCurveTo(560, 820, 420, 930); st(50); ctx.beginPath(); ctx.moveTo(500, 560); ctx.quadraticCurveTo(560, 820, 420, 930); st(32, '#5d5a86');
    for (let i = 0; i < 6; i++) { const sp = (i - 2.5) * 22, ty = i === 3 ? 1300 : 1140 - (i % 3) * 30; ctx.beginPath(); ctx.moveTo(540 + (i - 2.5) * 7, 560); ctx.quadraticCurveTo(550 + sp, 860, 560 + sp * 2, ty); st(20); ctx.beginPath(); ctx.moveTo(540 + (i - 2.5) * 7, 560); ctx.quadraticCurveTo(550 + sp, 860, 560 + sp * 2, ty); st(10, cols[i]); }
    ctx.beginPath(); ctx.moveTo(553, 1300); ctx.lineTo(553, 700); st(9, '#ff2a4a');
  });
  circ(cx, cy, R0); st(26, '#cfd6ff'); circ(cx, cy, R0 + 18); st(12);
  mosquito(740, 660, 1.2, { t: 2, fly: 0, female: true, bloat: 0.6, look: [4, 8], rot: 0.5 });
  text('ЧТО КОМАР', 540, 210, 130, '#fff', { font: 'Russo', lw: 22 });
  text('ДЕЛАЕТ', 540, 350, 130, '#fff', { font: 'Russo', lw: 22 });
  text('В ТВОЕЙ КОЖЕ?', 540, 490, 104, '#ff3b5c', { font: 'Russo', lw: 20 });
  badge(840, 830, 80, '× 6 ИГЛ', '#ff3b5c', 1);
  save(() => { ctx.translate(540, 1690); rr(-360, -70, 720, 140, 40); fs('#ffd23f', 12); text('КОЛЕСО ЖИВОТНЫХ', 0, 6, 78, '#1b1433', { lw: 0, shadow: false }); });
  ctx.setTransform(1, 0, 0, 1, 0, 0); vignette(0.35);
};
window.coverC = function (tt) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const t = 0.11; // момент, когда сектор комара светится ярче всего
  wheelBg(t);
  if (tt) { ctx.translate(540, 960); ctx.scale(0.8, 0.8); ctx.translate(-540, -960); }
  confetti(0.35, 0, 3);
  drawWheel(t, 0, { speed: 0, win: true });
  wheelTitle(5, null);
  // большая стрелка на комара
  save(() => {
    const path = () => { ctx.beginPath(); ctx.moveTo(990, 1250); ctx.bezierCurveTo(1060, 950, 960, 720, 760, 680); };
    path(); st(56); path(); st(34, '#ff3b5c');
    ctx.translate(735, 676); ctx.rotate(Math.atan2(680 - 720, 760 - 960) + PI);
    ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(40, -62); ctx.lineTo(40, 62); ctx.closePath(); fs('#ff3b5c', 12);
  });
  // крупный комар рядом с сектором
  circ(540, 690, 150); ctx.fillStyle = 'rgba(255,240,170,.35)'; ctx.fill();
  circ(540, 690, 118); fs(rg(540, 690, 10, 120, ['#fff6d6', '#ffd23f']), 10);
  mosquito(555, 690, 0.62, { t: 1, fly: 1, female: true, look: [4, 2] });
  save(() => { ctx.translate(540, 1610); ctx.rotate(-0.03); rr(-400, -95, 800, 190, 50); fs(lg(0, -95, 0, 95, ['#ff7b8e', '#d92b52']), 12); text('ВЫПАЛ КОМАР!', 0, 6, 96, '#fff', { font: 'Russo', lw: 16 }); });
  ctx.setTransform(1, 0, 0, 1, 0, 0); vignette(0.3);
};
