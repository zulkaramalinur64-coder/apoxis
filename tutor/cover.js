// Обложка для обучалки (обычная и для TikTok — всё важное в зоне 3:4)
window.coverTut = function (tt) {
  ctx = mctx; ctx.setTransform(1, 0, 0, 1, 0, 0);
  const t = 3.0;
  bg(t, C.coral, C.violet);
  ctx.fillStyle = rg(540, 1000, 200, 1300, ['rgba(255,60,80,0)', 'rgba(255,60,80,.28)']); ctx.fillRect(0, 0, W, H);
  if (tt) { ctx.translate(540, 960); ctx.scale(.8, .8); ctx.translate(-540, -960); }
  // телефон с упёршимся графиком
  phone(640, 1040, 620, 1220, { t, rot: .1, ry: .3, glow: C.coral }, (w, h) => {
    ctx.fillStyle = lg(0, 0, 0, h, ['#17122f', '#0d0a1f']); ctx.fillRect(0, 0, w, h);
    text('Аналитика', w / 2, 150, 38, '#fff', { w: 800 });
    text('Просмотры', w / 2, 250, 34, 'rgba(255,255,255,.6)', { w: 600 });
    text('300', w / 2, 400, 210, C.coral, { glow: C.coral });
    pill(w / 2, 540, '+0 за последний час', 'rgba(255,90,100,.18)', C.coral, 30);
    const gx = 50, gw = w - 100, gy0 = 1060, ceil = 800;
    ctx.beginPath(); ctx.moveTo(gx, gy0); for (let q = 0; q <= 1; q += .01) ctx.lineTo(gx + q * gw, q < .55 ? gy0 - (gy0 - ceil) * Math.pow(q / .55, 1.8) : ceil); ctx.lineTo(gx + gw, gy0); ctx.closePath(); ctx.fillStyle = lg(0, ceil, 0, gy0, [C.coral + '77', C.coral + '00']); ctx.fill();
    ctx.beginPath(); for (let q = 0; q <= 1; q += .01) { const y = q < .55 ? gy0 - (gy0 - ceil) * Math.pow(q / .55, 1.8) : ceil; q ? ctx.lineTo(gx + q * gw, y) : ctx.moveTo(gx, y); } st(9, C.coral);
    rr(gx - 10, ceil - 34, gw + 20, 22, 8); ctx.fillStyle = 'rgba(160,230,255,.3)'; ctx.fill(); rr(gx - 10, ceil - 34, gw + 20, 22, 8); st(3, 'rgba(200,240,255,.8)');
    const hx = gx + .55 * gw, hy = ceil - 23, r = rng(21);
    for (let j = 0; j < 10; j++) { const a = r() * TAU, L = 40 + r() * 120; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(a) * L * .5, hy + Math.sin(a) * L * .2); ctx.lineTo(hx + Math.cos(a) * L, hy + Math.sin(a) * L * .35); st(3, '#fff'); }
    circ(hx, hy, 16); fs('#fff', 0);
  });
  // персонаж в шоке
  guy(260, 1880, .78, { t: .5, talk: 0, expr: 'shock', armL: [2.7, .5], armR: [2.6, .6], look: [.6, -.3], blink: 0 });
  // заголовок
  save(() => { ctx.translate(540, 250); ctx.rotate(-.03); text('ЗАСТРЯЛ', 0, 0, 170, C.white, { f: 'Russo', w: 400, lw: 22, stroke: '#0b0818' }); });
  save(() => { ctx.translate(540, 430); ctx.rotate(-.03); text('НА 300?', 0, 0, 170, C.coral, { f: 'Russo', w: 400, lw: 22, stroke: '#0b0818', glow: C.coral }); });
  save(() => { ctx.translate(540, 1690); ctx.rotate(.02); rr(-420, -82, 840, 164, 44); fs(C.lime, 10, '#0b0818'); text('ПРАВИЛО 3 ХУКОВ', 0, 6, 72, C.ink, { f: 'Russo', w: 400 }); });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = rg(540, 960, 650, 1300, ['rgba(0,0,0,0)', 'rgba(0,0,0,.4)']); ctx.fillRect(0, 0, W, H);
};
