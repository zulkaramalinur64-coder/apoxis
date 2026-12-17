// ---------- «Колесо болезней» — Столбняк ----------
const GUYM = { hair: 'guy', hairCol: '#5a3a26', shirt: '#3d5a78', sleeve: '#3d5a78', pants: '#2c3650', belt: '#1e1e24', shoe: '#e8e4dc', eye: '#4a6a5a' };
const TET_END = 32; // карточка СТОЛБНЯК
function timelineT(k, label) {
  const x0 = 290, x1 = 790, y = 440;
  rr(x0, y - 16, x1 - x0, 32, 16); ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fill(); rr(x0, y - 16, x1 - x0, 32, 16); st(3, 'rgba(255,255,255,.5)');
  const xx = lerp(x0 + 16, x1 - 16, clamp(k));
  rr(x0 + 4, y - 12, xx - x0, 24, 12); ctx.fillStyle = C.red2; ctx.fill();
  circ(xx, y, 15); ctx.fillStyle = '#fff'; ctx.fill(); circ(xx, y, 9); ctx.fillStyle = C.red; ctx.fill();
  text('ДЕНЬ 0', x0 + 8, y + 36, 18, 'rgba(255,255,255,.5)', { w: 700, align: 'left' }); text('3 НЕДЕЛИ', x1 - 8, y + 36, 18, 'rgba(255,255,255,.5)', { w: 700, align: 'right' });
  const w = tw(label, 44, 800) + 60; rr(540 - w / 2, 488, w, 76, 16); ctx.fillStyle = 'rgba(14,12,16,.95)'; ctx.fill(); rr(540 - w / 2, 488, w, 76, 16); st(3, 'rgba(255,255,255,.8)');
  text(label, 540, 528, 44, '#fff', { w: 800 });
}
function shake(t, k, a = 14) { if (k > 0) ctx.translate(Math.sin(t * 90) * a * k, Math.cos(t * 77) * a * k); }
// крупный план головы героя в панели
function bustGuy(t, o = {}) {
  const s = o.s || 2.5; fig(540 + (o.dx || 0), 300 + (290 + 262) * s + (o.dy || 0), s, { ...GUYM, pose: o.pose || { head: o.tilt || 0, arm: [[-.1, 0], [.1, 0]] }, expr: o.expr || 'neutral', sweat: o.sweat, pale: o.pale, look: o.look });
}
function roomBg(c0 = '#2a2c36', c1 = '#15161c') { ctx.fillStyle = lg(0, 0, 0, PHh, [c0, c1]); ctx.fillRect(0, 0, W, PHh); ctx.fillStyle = rg(540, 120, 20, 560, ['rgba(255,240,210,.18)', 'rgba(0,0,0,0)']); ctx.fillRect(0, 0, W, PHh); }

// ---------- дача ----------
function dacha(t) {
  ctx.fillStyle = lg(0, 0, 0, 480, ['#7fb0d6', '#cfe2ea']); ctx.fillRect(0, 0, W, PHh);
  circ(880, 110, 50); ctx.fillStyle = '#fff1b8'; ctx.fill();
  [[160, 120], [520, 80], [820, 200]].forEach(([x, y], k) => { const xx = (x + t * 12) % 1300 - 100; [0, 40, 80].forEach((d, j) => { circ(xx + d, y - (j === 1 ? 18 : 0), 34); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fill(); }); });
  // деревья
  [[90, 300, 120], [980, 280, 140], [300, 340, 90]].forEach(([x, y, r]) => { ctx.fillStyle = '#5a3a24'; ctx.fillRect(x - 12, y, 24, 200); [[0, 0], [-r * .5, 30], [r * .5, 30], [0, -r * .4]].forEach(([dx, dy]) => { circ(x + dx, y + dy, r * .7); ctx.fillStyle = '#3f6b3a'; ctx.fill(); st(3, OL2); }); });
  // домик
  save(() => { ctx.translate(700, 470); ctx.fillStyle = '#b98a5a'; ctx.fillRect(-120, -170, 240, 170); ctx.strokeStyle = OL2; ctx.lineWidth = 3; ctx.strokeRect(-120, -170, 240, 170);
    for (let k = 1; k < 8; k++) { ctx.beginPath(); ctx.moveTo(-120, -170 + k * 21); ctx.lineTo(120, -170 + k * 21); st(1.5, 'rgba(60,30,10,.35)'); }
    ctx.beginPath(); ctx.moveTo(-140, -170); ctx.lineTo(0, -260); ctx.lineTo(140, -170); ctx.closePath(); ctx.fillStyle = '#6a3a2a'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#9fc4dc'; ctx.fillRect(-80, -130, 60, 50); ctx.strokeRect(-80, -130, 60, 50); ctx.fillStyle = '#5a3520'; ctx.fillRect(30, -110, 50, 110); ctx.strokeRect(30, -110, 50, 110); });
  // забор
  for (let k = 0; k < 16; k++) { const x = k * 70 - 10; ctx.beginPath(); ctx.moveTo(x, 520); ctx.lineTo(x, 440); ctx.lineTo(x + 25, 420); ctx.lineTo(x + 50, 440); ctx.lineTo(x + 50, 520); ctx.closePath(); ctx.fillStyle = '#c9a77a'; ctx.fill(); st(3, OL2); }
  ctx.fillStyle = '#5f8a46'; ctx.fillRect(0, 510, W, PHh - 510);
  const r = rng(3); for (let k = 0; k < 120; k++) { const x = r() * W, y = 515 + r() * 200; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 3, y - 12); st(2, 'rgba(40,80,30,.6)'); }
  // грядка
  ctx.fillStyle = '#6b4a30'; ctx.beginPath(); ctx.ellipse(250, 600, 200, 40, 0, 0, TAU); ctx.fill();
  for (let k = 0; k < 6; k++) { const x = 100 + k * 60; ctx.beginPath(); ctx.moveTo(x, 600); ctx.quadraticCurveTo(x - 14, 570, x - 4, 556); ctx.moveTo(x, 600); ctx.quadraticCurveTo(x + 14, 570, x + 6, 556); st(5, '#4f8a3a'); }
}
function board(x, y, nailUp = 1) {
  save(() => { ctx.translate(x, y); ctx.rotate(-.06);
    rr(-150, -18, 300, 36, 4); ctx.fillStyle = lg(0, -18, 0, 18, ['#8a6a4a', '#5a4230']); ctx.fill(); st(3, OL2);
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-150, -8 + k * 9); ctx.bezierCurveTo(-60, -12 + k * 9, 40, -2 + k * 9, 150, -8 + k * 9); st(1.2, 'rgba(30,15,5,.4)'); }
    if (nailUp > 0) { ctx.beginPath(); ctx.moveTo(30, -18); ctx.lineTo(34, -18 - 46 * nailUp); ctx.lineTo(38, -18); ctx.closePath(); ctx.fillStyle = '#8a5a3a'; ctx.fill(); st(2, OL2); circ(34, -18 - 46 * nailUp, 3); ctx.fillStyle = '#a0602a'; ctx.fill(); }
  });
}

// ---------- сцены ----------
function t0(t) {
  darkBg(t);
  const p = stripP(t, .25, P[0].e - .1, TET_END), v = (stripP(t + .02, .25, P[0].e - .1, TET_END) - p) / .02;
  const win = t > P[0].e - .05;
  header('КАКАЯ БОЛЕЗНЬ СЕГОДНЯ?', seg(t, 0, .3));
  ledRow(t, 640, win);
  strip(t, p, { speed: v, win });
  brackets(win ? C.red : 'rgba(255,255,255,.85)', win ? eo(seg(t, P[0].e - .05, P[0].e + .25)) : 1);
}
function t1(t) {
  const i = 1; darkBg(t);
  const tW = wt(i, 'через неделю');
  if (t < tW) {
    header('КАКАЯ БОЛЕЗНЬ СЕГОДНЯ?'); ledRow(t, 640, true);
    const z = 1.08 + .1 * eo(seg(t, P[i].s, tW));
    save(() => { ctx.translate(540, CY); ctx.scale(z / 1.08, z / 1.08); diseaseCard(0, 0, 'tetanus', 'СТОЛБНЯК', { win: true, sc: 1.08, t }); });
    brackets(C.red);
    tag('ОДНА ЦАРАПИНА', pk(t, i, 'царапина', .3), C.red2, 1330);
  } else {
    timelineT(.33, 'ДЕНЬ 7');
    const k = seg(t, tW, P[i].e);
    panel(() => { roomBg(); shake(t, k * .15, 6); bustGuy(t, { expr: k > .3 ? 'clench' : 'neutral', sweat: k > .5, tilt: Math.sin(t * 9) * .02 * k });
      if (k > .2) { [-1, 1].forEach(d => { save(() => { ctx.translate(540 + d * 140, 460); ctx.rotate(d * .4); for (let q = 0; q < 3; q++) { ctx.beginPath(); ctx.moveTo(d * q * 12, -20 + q * 14); ctx.lineTo(d * (q * 12 + 22), -24 + q * 14); st(5, C.red); } }); }); }
    });
    tag('НЕ МОЖЕШЬ ОТКРЫТЬ РОТ', seg(t, tW, tW + .3), C.red2);
  }
}
function t2(t) {
  const i = 2; darkBg(t);
  timelineT(0, 'ДЕНЬ 1');
  const tS = wt(i, 'наступаешь'), tN = wt(i, 'гвоздь входит'), tB = wt(i, 'немного крови'), tWash = wt(i, 'промываешь');
  const walk = seg(t, P[i].s, tS), hit = seg(t, tN, tN + .25);
  panel(() => {
    dacha(t);
    save(() => { if (hit > 0 && hit < 1) shake(t, 1 - hit, 10);
      board(560, 600, 1 - seg(t, tN, tN + .2) * .7);
      const ws = Math.sin(t * 8) * (1 - seg(t, tS - .2, tS));
      const x = lerp(-100, 520, eo(walk));
      const pose = hit > 0 ? { arm: [[-1.2, -.6], [1.2, .6]], leg: [[-.1, 0], [.6, 1.2]], lean: -.1, head: .1 } : { arm: [[-.2 + ws * .4, -.2], [.2 - ws * .4, .2]], leg: [[ws * .35, 0], [-ws * .35, 0]] };
      fig(x, 610 - (hit > 0 ? 20 * Math.sin(hit * PI) : 0), .82, { ...GUYM, pose, expr: hit > 0 && t < tWash ? 'pain' : 'neutral', look: [1, 0] });
      if (t > tB) { const kb = seg(t, tB, tB + .6); for (let q = 0; q < 3; q++) { circ(600 + q * 14, 585 + kb * 20 * (q + 1) * .4, 5 + q * 2); ctx.fillStyle = C.red2; ctx.fill(); } }
    });
    if (hit > 0 && hit < 1) { ctx.fillStyle = `rgba(255,30,40,${.35 * (1 - hit)})`; ctx.fillRect(0, 0, W, PHh); }
  });
  if (t < tN) tag('ДАЧА', pk(t, i, 'даче', .3));
  else if (t < tWash) tag('ГВОЗДЬ В НОГЕ', seg(t, tN, tN + .3), C.red2);
  else tag('ПРОМЫЛ И ЗАБЫЛ', seg(t, tWash, tWash + .3));
}
function spore(x, y, a, glow, t, k) { save(() => { ctx.translate(x, y); ctx.rotate(a + Math.sin(t * 3 + k) * .2 * glow); if (glow > 0) { ctx.shadowColor = '#ff3b3b'; ctx.shadowBlur = 20 * glow; } rr(-22, -6, 44, 12, 6); ctx.fillStyle = glow > .5 ? '#c0507a' : '#7a6a8a'; ctx.fill(); st(2, OL2); circ(22, 0, 9); ctx.fillStyle = '#f2ecff'; ctx.fill(); st(2, OL2); }); }
function t3(t) {
  const i = 3; darkBg(t);
  timelineT(.02, 'ДЕНЬ 1');
  const tA = wt(i, 'без воздуха'), tWait = wt(i, 'ждут');
  panel(() => {
    // разрез кожи
    ctx.fillStyle = '#0c0a0e'; ctx.fillRect(0, 0, W, PHh);
    ctx.fillStyle = '#6b4a30'; ctx.fillRect(0, 70, W, 70); const r = rng(5); for (let k = 0; k < 80; k++) { circ(r() * W, 75 + r() * 60, 2 + r() * 5); ctx.fillStyle = `rgba(${60 + r() * 40},${40 + r() * 20},20,.9)`; ctx.fill(); }
    text('ЗЕМЛЯ', 60, 105, 22, 'rgba(255,255,255,.7)', { w: 800, align: 'left' });
    ctx.fillStyle = '#e9c2a2'; ctx.fillRect(0, 140, W, 60); ctx.fillStyle = '#e09a8e'; ctx.fillRect(0, 200, W, 160);
    ctx.fillStyle = '#a83a3a'; ctx.fillRect(0, 360, W, 360); for (let k = 0; k < 14; k++) { ctx.beginPath(); ctx.moveTo(0, 380 + k * 24); ctx.bezierCurveTo(300, 370 + k * 24, 700, 392 + k * 24, W, 380 + k * 24); st(3, 'rgba(60,0,10,.35)'); }
    text('КОЖА', 60, 170, 22, 'rgba(40,10,10,.7)', { w: 800, align: 'left' }); text('МЫШЦА', 60, 400, 22, 'rgba(255,220,220,.7)', { w: 800, align: 'left' });
    // канал раны
    ctx.beginPath(); ctx.moveTo(500, 140); ctx.lineTo(580, 140); ctx.lineTo(548, 560); ctx.lineTo(532, 560); ctx.closePath(); ctx.fillStyle = '#3a0c12'; ctx.fill(); st(3, OL2);
    // споры падают в рану
    for (let k = 0; k < 14; k++) { const r2 = rng(40 + k); const x0 = 380 + r2() * 320, d = seg(t, P[i].s + k * .08, P[i].s + k * .08 + 1.2); const yy = lerp(100, 300 + r2() * 240, eo(d)); const xx = lerp(x0, 528 + r2() * 24, eo(d)); spore(xx, yy, r2() * TAU, seg(t, tWait, tWait + 1), t, k); }
    // кислород не проходит
    if (t > tA) { const k = seg(t, tA, tA + .4); save(() => { ctx.globalAlpha = k; ctx.translate(820, 470); circ(0, 0, 70); ctx.fillStyle = 'rgba(20,18,26,.9)'; ctx.fill(); st(4, '#8ac8ff'); text('O₂', 0, 4, 54, '#8ac8ff', { w: 900 }); ctx.beginPath(); ctx.moveTo(-50, 50); ctx.lineTo(50, -50); st(10, C.red); }); }
  });
  if (t < tA) tag('СПОРЫ ИЗ ЗЕМЛИ', pk(t, i, 'споры', .3));
  else tag('ГЛУБОКО И БЕЗ ВОЗДУХА', seg(t, tA, tA + .3), C.red2);
}
function t4(t) {
  const i = 4; darkBg(t);
  const tC = wt(i, 'сводит'), tJ = wt(i, 'жевать'), tS = wt(i, 'странную'), tN = wt(i, 'сардоническая');
  timelineT(.33, 'ДЕНЬ 7');
  panel(() => {
    roomBg();
    const ex = t < tC ? 'neutral' : t < tS ? 'clench' : 'sardonic';
    bustGuy(t, { expr: ex, sweat: t > tJ, tilt: Math.sin(t * 2) * .03, s: t > tS ? lerp(2.5, 3.1, eo(seg(t, tS, tS + 1))) : 2.5, dy: t > tS ? lerp(0, -120, eo(seg(t, tS, tS + 1))) : 0 });
    if (t > tJ && t < tS) { save(() => { ctx.translate(820, 620); ell(0, 0, 120, 30); fs('#e9e4da', 3, OL2); ell(0, -6, 70, 16); ctx.fillStyle = '#c47a3a'; ctx.fill(); ctx.beginPath(); ctx.moveTo(-40, -60); ctx.lineTo(40, 20); ctx.moveTo(40, -60); ctx.lineTo(-40, 20); st(10, C.red); }); }
    if (t > tC && t < tS) [-1, 1].forEach(d => { save(() => { ctx.translate(540 + d * 150, 470); for (let q = 0; q < 3; q++) { ctx.beginPath(); ctx.arc(0, 0, 20 + q * 14, d > 0 ? -.6 : PI - .6, d > 0 ? .6 : PI + .6); st(4, `rgba(255,59,59,${.9 - q * .25})`); } }); });
  });
  if (t < tJ) tag('СВОДИТ ЧЕЛЮСТЬ', pk(t, i, 'сводит', .3), C.red2);
  else if (t < tS) tag('НЕ МОЖЕШЬ ЖЕВАТЬ', seg(t, tJ, tJ + .3));
  else tag('САРДОНИЧЕСКАЯ УЛЫБКА', seg(t, tN, tN + .3), C.red2);
}
function t5(t) {
  const i = 5; darkBg(t);
  const tY = wt(i, 'один из'), tOff = wt(i, 'отключает'), tM = wt(i, 'мышцы');
  header('ТЕТАНОСПАЗМИН', seg(t, P[i].s, P[i].s + .3));
  panel(() => {
    ctx.fillStyle = '#0b0a10'; ctx.fillRect(0, 0, W, PHh);
    const neuron = (x, y, col) => { for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a) * 50, y + Math.sin(a) * 30, x + Math.cos(a + .3) * 80, y + Math.sin(a + .3) * 60); st(5, col); } circ(x, y, 34); fs(col, 0); st(3, OL2); circ(x, y, 12); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill(); };
    // моторный нейрон → мышца
    neuron(170, 470, '#d9a0c0');
    ctx.beginPath(); ctx.moveTo(204, 470); ctx.lineTo(700, 470); st(10, '#d9a0c0');
    // тормозной нейрон сверху
    neuron(420, 150, '#7ac8a0'); ctx.beginPath(); ctx.moveTo(420, 184); ctx.lineTo(420, 450); st(8, '#7ac8a0');
    circ(420, 455, 16); fs('#7ac8a0', 3, OL2);
    text('ТОРМОЗ', 520, 150, 30, '#7ac8a0', { w: 900, align: 'left' }); text('СИГНАЛ', 120, 560, 26, '#d9a0c0', { w: 900, align: 'left' });
    const off = seg(t, tOff, tOff + .6);
    // импульсы: зелёные «стоп» (пока работает тормоз)
    for (let q = 0; q < 3; q++) { const k = (t * 1.2 + q / 3) % 1; if (off < 1) { circ(420, lerp(190, 440, k), 10); ctx.fillStyle = `rgba(160,255,200,${1 - off})`; ctx.fill(); } }
    for (let q = 0; q < 4; q++) { const k = (t * 1.6 + q / 4) % 1; circ(lerp(210, 700, k), 470, 9); ctx.fillStyle = '#ffd0e6'; ctx.fill(); }
    // токсин
    const ky = seg(t, tY, tY + 1.2);
    for (let q = 0; q < 18; q++) { const r = rng(70 + q); const a = r() * TAU, d = 20 + r() * 30; const x = lerp(-60 + r() * 200, 420 + Math.cos(a) * d, eo(ky)), y = lerp(r() * 700, 455 + Math.sin(a) * d * .8, eo(ky)); circ(x, y, 7); ctx.fillStyle = C.red; ctx.fill(); st(2, OL2); }
    if (off > 0) save(() => { ctx.translate(420, 455); ctx.globalAlpha = off; ctx.beginPath(); ctx.moveTo(-40, -40); ctx.lineTo(40, 40); ctx.moveTo(40, -40); ctx.lineTo(-40, 40); st(12, C.red); });
    // мышца
    const con = seg(t, tM, tM + .5) + off * .3;
    save(() => { ctx.translate(860, 470); const w = lerp(260, 170, clamp(con)), h = lerp(120, 170, clamp(con)); ell(0, 0, w / 2, h / 2); fs(con > .3 ? '#c0303a' : '#b06060', 3, OL2);
      for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(-w / 2 + 20, k * h / 9); ctx.quadraticCurveTo(0, k * h / 9 + 6, w / 2 - 20, k * h / 9); st(2, 'rgba(60,0,10,.45)'); }
      if (con > .3) shake(t, .1, 4); text('МЫШЦА', 0, h / 2 + 40, 26, '#ff9aa0', { w: 900 }); });
  });
  if (t < tOff) tag('ОДИН ИЗ САМЫХ СИЛЬНЫХ ЯДОВ', pk(t, i, 'один из', .3), C.red2);
  else if (t < tM) tag('ТОРМОЗА ОТКЛЮЧЕНЫ', seg(t, tOff, tOff + .3), C.red2);
  else tag('МЫШЦЫ НЕ РАССЛАБЛЯЮТСЯ', seg(t, tM, tM + .3), C.red2);
}
function t6(t) {
  const i = 6; darkBg(t);
  timelineT(.48, 'ДЕНЬ 10');
  const parts = [['шея', 225], ['живот', 360], ['спина', 300]].map(([w, y]) => [wt(i, w), y]);
  const tSp = wt(i, 'судороги'), trig = [wt(i, 'от света'), wt(i, 'от звука'), wt(i, 'от прикосновения')];
  let spasm = 0; trig.forEach(tt => { if (t > tt) spasm = Math.max(spasm, 1 - seg(t, tt, tt + .6)); });
  if (t > tSp && t < trig[0]) spasm = Math.max(spasm, .5 * (1 - seg(t, tSp, tSp + .6)));
  panel(() => {
    roomBg('#24232c', '#121117');
    if (t > trig[0] && t < trig[0] + .3) { ctx.fillStyle = `rgba(255,250,220,${.7 * (1 - seg(t, trig[0], trig[0] + .3))})`; ctx.fillRect(0, 0, W, PHh); }
    save(() => { shake(t, spasm, 16);
      const rig = seg(t, parts[0][0], parts[2][0] + .5);
      fig(540, 800, 1.18, { ...GUYM, pose: { arm: [[-.25 - spasm * .5, -.6 * rig - spasm], [.25 + spasm * .5, .6 * rig + spasm]], leg: [[-.05, 0], [.05, 0]], lean: -.08 * spasm, head: -.15 * spasm }, expr: spasm > .2 ? 'sardonic' : 'clench', sweat: true, pale: true });
      parts.forEach(([tt, y], k) => { const kk = seg(t, tt, tt + .3); if (kk <= 0) return; save(() => { ctx.globalAlpha = .55 * kk; ctx.fillStyle = rg(540, y, 5, k === 2 ? 140 : 70, ['rgba(255,40,40,.9)', 'rgba(255,40,40,0)']); ell(540, y, k === 2 ? 110 : 80, k === 2 ? 150 : 60); ctx.fill(); }); });
    });
    // триггеры
    const ic = [['bulb', 860], ['sound', 860], ['hand', 860]];
    trig.forEach((tt, k) => { const kk = seg(t, tt, tt + .3); if (kk <= 0 || (k < 2 && t > trig[k + 1])) return; save(() => { ctx.translate(ic[k][1], 260); ctx.scale(back(kk), back(kk)); circ(0, 0, 80); fs('rgba(20,18,26,.9)', 3, 'rgba(255,255,255,.6)');
      if (k === 0) { circ(0, -12, 30); fs('#ffe08a', 3, OL2); rr(-14, 18, 28, 22, 4); fs('#9aa3b5', 3, OL2); for (let q = 0; q < 8; q++) { const a = q / 8 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 42, -12 + Math.sin(a) * 42); ctx.lineTo(Math.cos(a) * 56, -12 + Math.sin(a) * 56); st(4, '#ffe08a'); } }
      if (k === 1) { ctx.beginPath(); ctx.moveTo(-40, -14); ctx.lineTo(-20, -14); ctx.lineTo(4, -34); ctx.lineTo(4, 34); ctx.lineTo(-20, 14); ctx.lineTo(-40, 14); ctx.closePath(); fs('#d9d4c8', 3, OL2); for (let q = 1; q <= 3; q++) { ctx.beginPath(); ctx.arc(10, 0, q * 14, -.7, .7); st(4, '#d9d4c8'); } }
      if (k === 2) { rr(-20, -10, 44, 50, 14); fs('#eab896', 3, OL2); [-16, -4, 8, 20].forEach((x, q) => { rr(x - 5, -44 + (q === 0 ? 10 : 0), 11, 40, 6); fs('#eab896', 3, OL2); }); }
    }); });
  });
  if (t < tSp) tag('ВСЁ ТЕЛО КАМЕННОЕ', pk(t, i, 'шея', .3), C.red2);
  else tag(t < trig[0] ? 'СУДОРОГИ' : t < trig[1] ? 'ОТ СВЕТА' : t < trig[2] ? 'ОТ ЗВУКА' : 'ОТ ПРИКОСНОВЕНИЯ', 1, C.red2);
}
function hospBed(x, y) { save(() => { ctx.translate(x, y); rr(-330, -20, 660, 60, 10); fs('#d9dde4', 3, OL2); rr(-330, 40, 660, 20, 4); fs('#8a93a3', 3, OL2); [-300, 300].forEach(dx => { rr(dx - 8, 60, 16, 120, 4); fs('#8a93a3', 3, OL2); }); rr(-340, -120, 24, 180, 8); fs('#9aa3b5', 3, OL2); rr(-310, -50, 140, 34, 16); fs('#f2f2f2', 3, OL2); }); }
function archBody(t, arc, expr) { // опистотонус, вид сбоку
  const lw = 3, hy = 500, lift = 180 * arc;
  const P0 = [330, hy - 10], P1 = [450, hy - lift - 20], P2 = [640, hy - lift], P3 = [700, hy - 60 * arc - 10];
  const curve = () => { ctx.beginPath(); ctx.moveTo(...P0); ctx.bezierCurveTo(...P1, ...P2, ...P3); };
  // ноги
  ctx.beginPath(); ctx.moveTo(...P3); ctx.lineTo(880, hy - 6); ctx.lineCap = 'round'; ctx.lineWidth = 58 + lw * 2; ctx.strokeStyle = OL2; ctx.stroke(); ctx.lineWidth = 58; ctx.strokeStyle = '#b9c4cf'; ctx.stroke();
  ell(900, hy - 10, 20, 26); fs('#eab896', 3, OL2);
  // туловище дугой
  curve(); ctx.lineWidth = 92 + lw * 2; ctx.strokeStyle = OL2; ctx.stroke(); curve(); ctx.lineWidth = 92; ctx.strokeStyle = '#c9d3dd'; ctx.stroke();
  // руки — скрюченные
  const sh = [420, hy - lift * .75 - 10];
  [0, 1].forEach(k => { const a1 = .2 + k * .35 + Math.sin(t * 20) * .05 * arc, ex = sh[0] + Math.sin(a1) * 90, ey = sh[1] + Math.cos(a1) * 90; ctx.beginPath(); ctx.moveTo(...sh); ctx.lineTo(ex, ey); ctx.lineTo(ex - 30, ey + 60); ctx.lineWidth = 30 + lw * 2; ctx.strokeStyle = OL2; ctx.stroke(); ctx.lineWidth = 30; ctx.strokeStyle = '#c9d3dd'; ctx.stroke(); circ(ex - 30, ey + 64, 14); fs('#eab896', 3, OL2); });
  // голова запрокинута
  save(() => { ctx.translate(290, hy - 40); ctx.rotate(-PI / 2 - .5 * arc); ctx.scale(.95, .95); head({ ...GUYM, expr, sweat: true, pale: true }, lw / .95); });
}
function t7(t) {
  const i = 7; darkBg(t);
  timelineT(.52, 'ДЕНЬ 11');
  const tArc = P[i].s + .2, tBone = wt(i, 'сломать'), tC = wt(i, 'в сознании');
  const arc = eo(seg(t, tArc, tArc + 1.2));
  panel(() => {
    roomBg('#1f2a30', '#0f1418');
    hospBed(540, 560);
    save(() => { shake(t, arc * .15, 5);
      archBody(t, arc, t > tC ? 'scared' : 'sardonic'); });
    if (t > tBone) { const k = seg(t, tBone, tBone + .3); save(() => { ctx.globalAlpha = k; ctx.translate(560, 300); ctx.scale(back(k), back(k)); ctx.beginPath(); ctx.moveTo(-30, -40); ctx.lineTo(0, -6); ctx.lineTo(-14, 6); ctx.lineTo(24, 46); st(8, C.red); text('ХРУСТ', 120, 0, 34, C.red, { f: 'Russo', w: 400 }); }); }
    if (t > tC) { const k = seg(t, tC, tC + .3); save(() => { ctx.globalAlpha = k; ctx.translate(200, 160); ell(0, 0, 70, 40); fs('#f4f1ea', 3, OL2); circ(0, 0, 22); ctx.fillStyle = '#4a6a5a'; ctx.fill(); circ(0, 0, 10); ctx.fillStyle = '#111'; ctx.fill(); }); }
  });
  if (t < tBone) tag('СПИНУ ВЫГИБАЕТ ДУГОЙ', pk(t, i, 'спину', .3), C.red2);
  else if (t < tC) tag('МОЖНО СЛОМАТЬ КОСТИ', seg(t, tBone, tBone + .3), C.red2);
  else tag('И ТЫ В СОЗНАНИИ', seg(t, tC, tC + .3), C.red2);
}
function t8(t) {
  const i = 8; darkBg(t);
  timelineT(.55, 'ДЕНЬ 11');
  const tChest = wt(i, 'когда сводит'), tNo = wt(i, 'не можешь');
  const fail = seg(t, tChest, tNo + .4);
  const br = Math.sin(t * 3.4) * (1 - fail) * .5 + .5 * (1 - fail);
  const spo = Math.round(lerp(98, 74, seg(t, tChest, P[i].e + .3)));
  panel(() => {
    ctx.fillStyle = '#06080c'; ctx.fillRect(0, 0, W, PHh);
    ctx.fillStyle = rg(540, 360, 20, 420, ['rgba(80,140,200,.18)', 'rgba(0,0,0,0)']); ctx.fillRect(0, 0, W, PHh);
    save(() => { ctx.translate(540, 360); shake(t, fail * .08, 4);
      ctx.beginPath(); ctx.moveTo(0, -260); ctx.lineTo(0, 220); st(14, 'rgba(220,230,240,.8)');
      [-1, 1].forEach(d => { const s = 1 + br * .12; ctx.save(); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(d * 20, -200); ctx.bezierCurveTo(d * 170, -230, d * 210, 80, d * 170, 190); ctx.quadraticCurveTo(d * 90, 220, d * 30, 160); ctx.closePath(); ctx.fillStyle = `rgba(${200 + fail * 55},${120 - fail * 60},${140 - fail * 80},.45)`; ctx.fill(); st(3, 'rgba(255,200,210,.7)'); ctx.restore();
        for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(d * 10, -190 + k * 64); ctx.quadraticCurveTo(d * 200, -220 + k * 70, d * 230, -120 + k * 70); st(9, `rgba(${220 + fail * 35},${230 - fail * 150},${240 - fail * 160},${.55 + fail * .3})`); } });
      if (fail > .4) for (let q = 0; q < 4; q++) { const a = q * 1.6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 250, Math.sin(a) * 200); ctx.lineTo(Math.cos(a) * 200, Math.sin(a) * 160); st(6, C.red); }
    });
    rr(800, 40, 240, 110, 14); fs('rgba(10,12,18,.9)', 3, spo < 90 ? C.red : '#7affc4'); text('SpO₂', 840, 72, 24, 'rgba(255,255,255,.7)', { w: 800, align: 'left' }); text(spo + '%', 920, 115, 50, spo < 90 ? C.red : '#7affc4', { f: 'Russo', w: 400 });
  });
  if (t < tChest) tag('САМОЕ ОПАСНОЕ — ДЫХАНИЕ', pk(t, i, 'самое', .3));
  else tag('НЕ МОЖЕШЬ ВДОХНУТЬ', seg(t, tNo, tNo + .3), C.red2);
}
function t9(t) {
  const i = 9; darkBg(t);
  const tA = wt(i, 'антитоксин'), tWk = wt(i, 'неделями'), tAll = wt(i, 'выживают');
  timelineT(t < tWk ? .55 : lerp(.55, 1, seg(t, tWk, tWk + 1)), t < tWk ? 'РЕАНИМАЦИЯ' : 'НЕДЕЛИ');
  panel(() => {
    roomBg('#1d3036', '#0c1416');
    hospBed(560, 560);
    fig(860, 530, .95, { ...GUYM, shirt: '#c9d3dd', sleeve: '#c9d3dd', pants: '#c9d3dd', fall: 1, pose: { arm: [[-.2, 0], [.2, 0]] }, expr: 'closed', pale: true });
    // аппарат ИВЛ и трубка
    rr(40, 260, 150, 220, 12); fs('#c9cfd8', 3, OL2); rr(60, 290, 110, 60, 6); ctx.fillStyle = '#0c1a1a'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(70, 320); for (let x = 0; x < 90; x++) ctx.lineTo(70 + x, 320 - Math.max(0, Math.sin(x / 90 * TAU * 2 - t * 4)) * 22); st(2, '#7affc4');
    ctx.beginPath(); ctx.moveTo(190, 400); ctx.bezierCurveTo(260, 470, 260, 470, 300, 452); st(12, '#9ad0e0');
    // монитор ЭКГ
    rr(780, 40, 250, 160, 12); fs('#20262e', 3, OL2); rr(796, 56, 218, 128, 6); ctx.fillStyle = '#050a08'; ctx.fill();
    ctx.beginPath(); for (let x = 0; x < 210; x++) { const ph = (x / 210 * 3 - t * 1.4) % 1, pp = ph < 0 ? ph + 1 : ph; const y = pp > .45 && pp < .5 ? -40 : pp > .5 && pp < .55 ? 24 : 0; x ? ctx.lineTo(800 + x, 120 + y) : ctx.moveTo(800, 120 + y); } st(3, '#7affc4');
    // капельница
    ctx.beginPath(); ctx.moveTo(660, 0); ctx.lineTo(660, 130); st(4, '#8a93a3');
    rr(610, 130, 100, 130, 18); fs('rgba(220,240,255,.75)', 3, OL2); rr(620, 170, 80, 80, 12); ctx.fillStyle = 'rgba(255,200,120,.6)'; ctx.fill();
    if (t > tA) text('АНТИТОКСИН', 660, 290, 22, '#ffd08a', { w: 900 });
    ctx.beginPath(); ctx.moveTo(660, 260); ctx.quadraticCurveTo(680, 380, 600, 470); st(3, 'rgba(220,240,255,.8)');
  });
  if (t < tA) tag('СОН + АППАРАТ ДЫХАНИЯ', pk(t, i, 'погружают', .3));
  else if (t < tAll) tag('АНТИТОКСИН', seg(t, tA, tA + .3));
  else tag('ВЫЖИВАЮТ НЕ ВСЕ', seg(t, tAll, tAll + .3), C.red2);
}
function shieldIcon(k, crack) {
  ctx.beginPath(); ctx.moveTo(0, -150); ctx.quadraticCurveTo(90, -110, 130, -120); ctx.quadraticCurveTo(140, 60, 0, 160); ctx.quadraticCurveTo(-140, 60, -130, -120); ctx.quadraticCurveTo(-90, -110, 0, -150); ctx.closePath();
  ctx.fillStyle = lg(0, -150, 0, 160, ['#7affc4', '#2e8a6a']); ctx.fill(); st(5, OL2);
  ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(-10, 40); ctx.lineTo(60, -40); st(16, '#fff');
  if (crack > 0) { ctx.beginPath(); ctx.moveTo(0, -150); ctx.lineTo(-20, -60); ctx.lineTo(20, -10); ctx.lineTo(-10, 60); ctx.lineTo(10, 160); st(10 * crack, '#08070a'); }
}
function t10(t) {
  const i = 10; darkBg(t);
  const tNo = wt(i, 'не получаешь'), tAg = wt(i, 'может прийти');
  header('ПОВОРОТ', seg(t, P[i].s, P[i].s + .3));
  if (t < tAg) {
    const crack = seg(t, tNo, tNo + .4), fall = seg(t, tNo + .5, tNo + 1.1);
    save(() => { ctx.translate(540, 1010); if (crack > 0 && crack < 1) shake(t, 1 - crack, 10);
      [-1, 1].forEach(d => save(() => { ctx.beginPath(); ctx.rect(d < 0 ? -200 : 0, -200, 200, 400); ctx.clip(); ctx.translate(d * 60 * fall, 80 * fall * fall); ctx.rotate(d * .2 * fall); ctx.globalAlpha = 1 - fall * .6; shieldIcon(1, crack); })); });
    text('ИММУНИТЕТ', 540, 1240, 44, '#fff', { f: 'Russo', w: 400 });
    tag('ПОСЛЕ БОЛЕЗНИ — НЕТ', seg(t, tNo, tNo + .3), C.red2, 1330);
  } else {
    const k = seg(t, tAg, tAg + .4);
    save(() => { ctx.translate(540, 1010); ctx.scale(back(k), back(k)); diseaseCard(0, 0, 'tetanus', 'СТОЛБНЯК', { win: true, sc: 1.08, t }); });
    brackets(C.red);
    stamp(800, 800, '×2', C.red, seg(t, tAg + .2, tAg + .5), .15, 90);
    tag('МОЖНО ЗАБОЛЕТЬ СНОВА', seg(t, tAg, tAg + .3), C.red2, 1330);
  }
}
function vaccineCard() {
  save(() => { ctx.rotate(-.5);
    rr(-16, -130, 32, 30, 6); fs('#c9cfd8', 3, OL2); rr(-6, -100, 12, 40, 4); fs('#c9cfd8', 3, OL2); rr(-40, -62, 80, 14, 6); fs('#c9cfd8', 3, OL2);
    rr(-28, -48, 56, 120, 10); fs('rgba(220,240,255,.7)', 4, OL2); rr(-22, 0, 44, 66, 8); ctx.fillStyle = '#7affc4'; ctx.fill();
    for (let q = 0; q < 4; q++) { ctx.beginPath(); ctx.moveTo(-28, -30 + q * 24); ctx.lineTo(-12, -30 + q * 24); st(3, OL2); }
    ctx.beginPath(); ctx.moveTo(0, 72); ctx.lineTo(0, 130); st(5, '#dfe6f5'); });
}
function t11(t) {
  const i = 11; darkBg(t);
  const tQ = wt(i, 'когда'), tNext = wt(i, 'какую');
  if (t < tNext) {
    header('ЗАЩИТА', seg(t, P[i].s, P[i].s + .3));
    const k1 = seg(t, P[i].s, P[i].s + .4), k2 = pk(t, i, 'раз в десять', .4);
    save(() => { ctx.translate(k2 > 0 ? 330 : 540, 1010); ctx.scale(back(k1), back(k1)); diseaseCard(0, 0, null, 'ПРИВИВКА', { win: false, sc: 1, draw: vaccineCard }); });
    if (k2 > 0) save(() => { ctx.translate(750, 1010); ctx.scale(back(k2), back(k2)); diseaseCard(0, 0, null, 'КАЖДЫЕ 10 ЛЕТ', { draw: () => { rr(-90, -80, 180, 170, 14); fs('#efe9de', 4, OL2); rr(-90, -80, 180, 44, [14, 14, 0, 0]); ctx.fillStyle = C.red2; ctx.fill(); [-50, 50].forEach(x => { rr(x - 6, -96, 12, 30, 6); fs('#9aa3b5', 3, OL2); }); text('10', 0, 30, 80, '#1a1418', { f: 'Russo', w: 400 }); text('ЛЕТ', 0, 78, 22, '#5a4a40', { w: 900 }); } }); });
    if (t > tQ) tag('КОГДА ТЫ ДЕЛАЛ СВОЮ?', seg(t, tQ, tQ + .3), C.red2, 1330);
  } else {
    const p = stripP(t, tNext, P[i].e, 20), v = (stripP(t + .02, tNext, P[i].e, 20) - p) / .02;
    header('КАКУЮ БОЛЕЗНЬ ДАЛЬШЕ?', seg(t, tNext - .1, tNext + .2));
    ledRow(t, 640, t > P[i].e);
    strip(t, p, { speed: v, mystery: true, win: t > P[i].e });
    brackets(t > P[i].e ? C.red : 'rgba(255,255,255,.85)');
    tag('ПИШИ В КОММЕНТАРИЯХ', pk(t, i, 'пиши', .3), C.red2, 1330);
  }
}
