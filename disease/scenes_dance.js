// ---------- сцены: «Колесо болезней» — Танцевальная чума ----------
Object.assign(C, { toxic: '#8dff5a', dark: '#0b1512', candle: '#ffb347', blood: '#e5484d', stone: '#a9a2b8', wood: '#8a5a33', cream: '#f3e3c3', plum: '#5b2b6b' });

// фон для сцен колеса
function bgToxic(t) {
  ctx.fillStyle = rg(540, 900, 50, 1400, ['#16382c', '#0b1a16', '#050b09']); ctx.fillRect(0, 0, W, H);
  save(() => { ctx.translate(540, 930); ctx.rotate(t * .1); for (let i = 0; i < 14; i++) { ctx.rotate(TAU / 14); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-80, -1600); ctx.lineTo(80, -1600); ctx.closePath(); ctx.fillStyle = 'rgba(141,255,90,.035)'; ctx.fill(); } });
  const r = rng(31); for (let i = 0; i < 40; i++) { const x = r() * W, y = (r() * H - t * (20 + r() * 40)) % H, s = 3 + r() * 8; circ(x, y < 0 ? y + H : y, s); ctx.fillStyle = `rgba(141,255,90,${.08 + r() * .15})`; ctx.fill(); }
}

// ---------- иконки болезней ----------
const DIS = {
  plague: () => { // крыса
    ctx.beginPath(); ctx.moveTo(-60, 20); ctx.bezierCurveTo(-110, 30, -120, -20, -90, -40); st(9, '#e7a6b0');
    ell(-10, 10, 62, 40); fs('#8e8aa3', 6); ell(46, -4, 36, 28, -.3); fs('#8e8aa3', 6);
    circ(30, -34, 16); fs('#e7a6b0', 5); circ(58, -8, 6); ctx.fillStyle = OL; ctx.fill(); circ(80, 4, 6); ctx.fillStyle = '#e7a6b0'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(78, 6); ctx.lineTo(100, 0); ctx.moveTo(78, 8); ctx.lineTo(100, 14); st(3);
  },
  rabies: () => { // лиса
    ctx.beginPath(); ctx.moveTo(-50, -30); ctx.lineTo(-40, -80); ctx.lineTo(-10, -44); ctx.closePath(); fs('#ff8a3d', 6); ctx.beginPath(); ctx.moveTo(50, -30); ctx.lineTo(40, -80); ctx.lineTo(10, -44); ctx.closePath(); fs('#ff8a3d', 6);
    ctx.beginPath(); ctx.moveTo(-64, -30); ctx.quadraticCurveTo(-60, 40, 0, 64); ctx.quadraticCurveTo(60, 40, 64, -30); ctx.quadraticCurveTo(0, -60, -64, -30); fs('#ff8a3d', 6);
    ctx.beginPath(); ctx.moveTo(-36, 20); ctx.quadraticCurveTo(0, 30, 36, 20); ctx.quadraticCurveTo(10, 60, 0, 64); ctx.quadraticCurveTo(-10, 60, -36, 20); ctx.fillStyle = '#fff'; ctx.fill();
    circ(-24, -6, 8); ctx.fillStyle = OL; ctx.fill(); circ(24, -6, 8); ctx.fill(); circ(0, 52, 8); ctx.fill();
    for (let i = 0; i < 3; i++) { ell(-10 + i * 10, 70 + i * 6, 4, 7); ctx.fillStyle = '#e8f6ff'; ctx.fill(); }
  },
  botulism: () => { // вздутая банка
    ctx.beginPath(); ctx.moveTo(-50, -60); ctx.quadraticCurveTo(0, -90, 50, -60); ctx.lineTo(56, 60); ctx.quadraticCurveTo(0, 80, -56, 60); ctx.closePath(); fs('#c7d1e6', 6);
    rr(-54, -20, 108, 54, 8); fs(C.blood, 5); text('☠', 0, 8, 40, '#fff', { f: 'DejaVu Sans', w: 400 });
    ell(0, -66, 50, 18); fs('#e6ecf8', 5);
  },
  cholera: () => { // капля с бактериями
    ctx.beginPath(); ctx.moveTo(0, -80); ctx.bezierCurveTo(70, 0, 70, 70, 0, 70); ctx.bezierCurveTo(-70, 70, -70, 0, 0, -80); fs('#56c7ff', 6);
    [[-18, 20], [20, 34], [4, -4]].forEach(([x, y], i) => { save(() => { ctx.translate(x, y); ctx.rotate(i); ell(0, 0, 16, 8); fs(C.toxic, 4); ctx.beginPath(); ctx.moveTo(16, 0); ctx.quadraticCurveTo(26, -8, 32, 2); st(3); }); });
  },
  tetanus: () => { // гвоздь
    save(() => { ctx.rotate(.6); rr(-10, -60, 20, 130, 4); fs('#9aa3b5', 5); rr(-36, -76, 72, 20, 6); fs('#b9c1d1', 5); ctx.beginPath(); ctx.moveTo(-10, 70); ctx.lineTo(0, 94); ctx.lineTo(10, 70); ctx.closePath(); fs('#9aa3b5', 5); circ(4, 0, 10); ctx.fillStyle = '#a3542a'; ctx.fill(); circ(-4, 36, 7); ctx.fill(); });
  },
  amoeba: (t) => {
    ctx.beginPath(); for (let a = 0; a <= TAU + .01; a += .2) { const r = 54 + Math.sin(a * 5 + (t || 0) * 2) * 12; a ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(r, 0); } ctx.closePath(); fs('rgba(255,120,190,.85)', 6);
    circ(-6, -4, 18); fs('#c0427f', 4); circ(-2, -8, 6); ctx.fillStyle = '#fff'; ctx.fill(); circ(24, 24, 7); ctx.fillStyle = '#c0427f'; ctx.fill();
  },
  anthrax: () => { // споры-палочки
    for (let i = 0; i < 4; i++) save(() => { ctx.rotate(i * .8 - 1.2); ctx.translate(0, -10 + i * 6); rr(-56, -12, 112, 24, 12); fs('#d9c3ff', 5); for (let k = -1; k <= 1; k++) { circ(k * 30, 0, 7); ctx.fillStyle = C.plum; ctx.fill(); } });
  },
  ebola: () => { // нитевидный вирус
    ctx.beginPath(); ctx.moveTo(-70, 40); ctx.bezierCurveTo(-60, -60, 20, 60, 30, -20); ctx.arc(10, -20, 20, 0, PI * 1.5); st(28); ctx.beginPath(); ctx.moveTo(-70, 40); ctx.bezierCurveTo(-60, -60, 20, 60, 30, -20); ctx.arc(10, -20, 20, 0, PI * 1.5); st(16, '#ff6b9a');
  },
  mystery: () => text('?', 0, 6, 110, '#fff', { f: 'Russo', w: 400 }),
};
const DW = [['plague', 'ЧУМА'], ['rabies', 'БЕШЕНСТВО'], ['botulism', 'БОТУЛИЗМ'], ['cholera', 'ХОЛЕРА'], ['tetanus', 'СТОЛБНЯК'], ['amoeba', 'АМЁБА'], ['anthrax', 'СИБ. ЯЗВА'], ['ebola', 'ЭБОЛА']];
const DSEG = TAU / DW.length;

function syringe(x, y, rot, sc = 1) {
  save(() => {
    ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
    rr(-16, -170, 32, 26, 6); fs('#c7d1e6', 6); rr(-6, -150, 12, 50, 4); fs('#c7d1e6', 5);
    rr(-40, -104, 80, 14, 6); fs('#c7d1e6', 6);
    rr(-30, -92, 60, 130, 12); fs('rgba(220,240,255,.55)', 7);
    rr(-24, -40, 48, 74, 8); ctx.fillStyle = C.toxic; ctx.fill();
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-30, -80 + i * 26); ctx.lineTo(-14, -80 + i * 26); st(4); }
    ctx.beginPath(); ctx.moveTo(-14, 38); ctx.lineTo(14, 38); ctx.lineTo(0, 64); ctx.closePath(); fs('#c7d1e6', 5);
    ctx.beginPath(); ctx.moveTo(0, 64); ctx.lineTo(0, 120); st(6, '#dfe6f5'); ctx.beginPath(); ctx.moveTo(0, 64); ctx.lineTo(0, 120); st(2, OL);
    circ(0, 126, 6 + Math.sin(Date.now ? 0 : 0) * 0); ctx.fillStyle = C.toxic; ctx.fill();
  });
}

function diseaseWheel(t, R, o = {}) {
  const cx = 540, cy = 1040, Rr = 420;
  circ(cx + 14, cy + 26, Rr + 46); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fill();
  circ(cx, cy, Rr + 48); fs(lg(0, cy - Rr, 0, cy + Rr, ['#3c4a46', '#1b2522', '#3c4a46']), 10);
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, on = (Math.floor(t * 5) + i) % 3 === 0 || o.win; const bx = cx + Math.cos(a) * (Rr + 26), by = cy + Math.sin(a) * (Rr + 26); if (on) { circ(bx, by, 18); ctx.fillStyle = 'rgba(141,255,90,.3)'; ctx.fill(); } circ(bx, by, 9); fs(on ? '#d8ffb8' : '#2c3b36', 4); }
  save(() => {
    ctx.translate(cx, cy); ctx.rotate(R);
    DW.forEach(([key, name], i) => {
      const a0 = -PI / 2 + i * DSEG - DSEG / 2, a1 = a0 + DSEG;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, Rr, a0, a1); ctx.closePath(); ctx.fillStyle = i % 2 ? '#1d3a31' : '#264a3f'; ctx.fill();
      if (o.win && i === 0) { ctx.fillStyle = `rgba(141,255,90,${.25 + .2 * Math.sin(t * 12)})`; ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, Rr, a0, a1); ctx.closePath(); st(6, '#0b1512');
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a0) * Rr, Math.sin(a0) * Rr); st(3, 'rgba(141,255,90,.6)');
      save(() => { ctx.rotate(i * DSEG); ctx.translate(0, -Rr * .6); ctx.scale(.85, .85); (o.mystery ? DIS.mystery : DIS[key])(t); });
      save(() => { ctx.rotate(i * DSEG); if (!o.mystery) text(name, 0, -Rr * .89, 30, '#e8ffe0', { w: 800 }); });
    });
  });
  circ(cx, cy, 78); fs(rg(cx - 20, cy - 20, 5, 90, ['#d8ffb8', C.toxic, '#2e8a2a']), 9);
  text('☣', cx, cy + 4, 80, '#0b1512', { f: 'DejaVu Sans', w: 400 });
  const frac = ((((R + DSEG / 2) % DSEG) + DSEG) % DSEG) / DSEG, sp = o.speed || 0;
  const flap = sp > .02 ? -.45 * Math.max(0, 1 - frac * 3.5) * Math.min(1, sp) : 0;
  syringe(cx, cy - Rr - 141, flap, .8);
}
const RFD = 10 * PI + 0.16;
function wheelRD(t, t0, t1, RF) { const p = clamp((t - t0) / (t1 - t0)); return RF * (1 - Math.pow(1 - p, 3)); }

function wheelTitleD(t, t0) {
  const k = back(seg(t, t0, t0 + .5));
  save(() => { ctx.translate(540, 190); ctx.scale(k, k);
    text('КОЛЕСО', 0, -55, 100, lg(0, -110, 0, -10, ['#eaffdf', C.toxic]), { f: 'Russo', w: 400, lw: 20, stroke: '#06100c' });
    text('БОЛЕЗНЕЙ', 0, 55, 100, lg(0, 10, 0, 110, ['#ffd0d2', C.blood]), { f: 'Russo', w: 400, lw: 20, stroke: '#06100c' }); });
}

// ---------- средневековый город ----------
function house(x, y, w, h, wall, roof, seed, night) {
  const r = rng(seed);
  save(() => {
    ctx.translate(x, y);
    rr(-w / 2, -h, w, h, 4); fs(wall, 7);
    // фахверк
    ctx.beginPath();
    for (let k = 0; k <= 3; k++) { const yy = -h + k * h / 3; ctx.moveTo(-w / 2, yy); ctx.lineTo(w / 2, yy); }
    for (let k = 0; k <= 4; k++) { const xx = -w / 2 + k * w / 4; ctx.moveTo(xx, -h); ctx.lineTo(xx, 0); }
    for (let k = 0; k < 4; k++) if (r() > .4) { const xx = -w / 2 + k * w / 4; ctx.moveTo(xx, -h / 3); ctx.lineTo(xx + w / 4, -2 * h / 3); }
    st(9, '#4a2c1c');
    // окна
    for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) { const wx = -w / 2 + w * (.25 + j * .5) - 22, wy = -h + h * (.12 + k * .34); rr(wx, wy, 44, 56, 6); fs(night ? (r() > .3 ? '#ffcf6b' : '#2b2340') : '#3b5a7a', 5); if (night) { rr(wx - 14, wy - 14, 72, 84, 16); ctx.fillStyle = 'rgba(255,207,107,.1)'; ctx.fill(); } ctx.beginPath(); ctx.moveTo(wx + 22, wy); ctx.lineTo(wx + 22, wy + 56); st(3, '#4a2c1c'); }
    // дверь
    rr(-26, -110, 52, 110, [26, 26, 0, 0]); fs('#5b3520', 6);
    // крыша
    ctx.beginPath(); ctx.moveTo(-w / 2 - 24, -h); ctx.lineTo(0, -h - w * .8); ctx.lineTo(w / 2 + 24, -h); ctx.closePath(); fs(roof, 7);
    for (let k = 1; k < 5; k++) { const yy = -h - k * w * .16; const hw = (w / 2 + 24) * (1 - k / 5); ctx.beginPath(); ctx.moveTo(-hw, yy); ctx.lineTo(hw, yy); st(3, 'rgba(0,0,0,.25)'); }
    rr(w * .18, -h - w * .62, 26, 70, 3); fs('#6b4a3a', 5);
  });
}
function cathedral(x, y, s, col) {
  save(() => {
    ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
    ctx.fillRect(-120, -700, 240, 700); ctx.fillRect(-70, -1000, 140, 320);
    ctx.beginPath(); ctx.moveTo(-70, -1000); ctx.lineTo(0, -1400); ctx.lineTo(70, -1000); ctx.closePath(); ctx.fill();
    for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(-80 + k * 32, -560, 12, PI, 0); ctx.lineTo(-68 + k * 32, -480); ctx.lineTo(-92 + k * 32, -480); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fill(); ctx.fillStyle = col; }
    circ(0, -820, 46); ctx.fillStyle = 'rgba(255,220,140,.25)'; ctx.fill();
  });
}
function street(t, mode = 'day', o = {}) {
  const skies = { day: ['#5da9e9', '#9fd3f5', '#ffe6b0'], dusk: ['#2b2a6b', '#a34a7a', '#ff9a5a'], night: ['#070a1f', '#18204a', '#2c2d5e'], dark: ['#120a14', '#3a1222', '#6b2430'] };
  ctx.fillStyle = lg(0, 0, 0, 1250, o.sky || skies[mode]); ctx.fillRect(0, 0, W, H);
  if (mode === 'night' || mode === 'dark') { const r = rng(5); for (let i = 0; i < 60; i++) { circ(r() * W, r() * 800, 1.5 + r() * 2.5); ctx.fillStyle = `rgba(255,255,230,${.3 + .5 * Math.abs(Math.sin(t + i))})`; ctx.fill(); } }
  if (o.sun !== false && mode !== 'night') { const sx = o.sunX ?? 820, sy = o.sunY ?? 330; circ(sx, sy, 160); ctx.fillStyle = 'rgba(255,230,160,.25)'; ctx.fill(); circ(sx, sy, 90); fs(mode === 'dark' ? '#ff6b5a' : '#ffe27a', 0); }
  if (mode === 'night') { circ(820, 300, 80); fs('#fff4c4', 6); }
  cathedral(540, 1150, .9, mode === 'day' ? '#9a8fb2' : 'rgba(30,20,50,.85)');
  const night = mode !== 'day';
  const cols = [['#e9d3a8', '#a33b2b'], ['#d6b8e0', '#5b3a7a'], ['#f2c9a0', '#7a3b2b'], ['#cfe0c3', '#3b5a3a'], ['#f0dcb0', '#8a2b3b']];
  // задний ряд
  for (let i = 0; i < 6; i++) { const [a, b] = cols[i % 5]; save(() => { ctx.globalAlpha = 1; house(90 + i * 180, 1220, 170, 300, a, b, 40 + i, night); }); }
  // мостовая
  ctx.fillStyle = lg(0, 1200, 0, H, mode === 'day' ? ['#9c8f84', '#6f6259'] : ['#3a3240', '#1b1622']); ctx.fillRect(0, 1210, W, H);
  const r = rng(77); for (let i = 0; i < 160; i++) { const y = 1230 + r() * 700, x = r() * W; ell(x, y, 26 + (y - 1200) * .04, 10 + (y - 1200) * .015); st(3, 'rgba(0,0,0,.18)'); }
  // передний ряд по бокам
  house(-10, 1420, 260, 520, cols[2][0], cols[2][1], 91, night);
  house(1090, 1420, 260, 520, cols[4][0], cols[4][1], 92, night);
}

// ---------- средневековый танцор ----------
// o: t, ph, dress, female, hat, dance(0..1), tired(0..1), fall(0..1), speed
function dancer(x, y, s, o = {}) {
  const t = o.t || 0, ph = o.ph || 0, dn = o.dance ?? 1, sp = o.speed || 6, tired = o.tired || 0;
  const bounce = Math.abs(Math.sin(t * sp * .5 + ph)) * 26 * dn;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (o.fall) { ctx.translate(0, -30 * o.fall); ctx.rotate(-PI / 2 * eo(o.fall)); }
  ctx.translate(0, -bounce);
  const sw = Math.sin(t * sp + ph) * dn;
  // ноги
  [-1, 1].forEach(d => { const kick = Math.max(0, Math.sin(t * sp + ph + (d > 0 ? PI : 0))) * dn; ctx.beginPath(); ctx.moveTo(d * 24, -150); ctx.lineTo(d * 30 + d * kick * 40, -20 - kick * 50); st(26); ctx.beginPath(); ctx.moveTo(d * 24, -150); ctx.lineTo(d * 30 + d * kick * 40, -20 - kick * 50); st(14, o.legs || '#5b4a3a'); ell(d * 36 + d * kick * 40, -14 - kick * 50, 24, 13); fs('#3b2a20', 5); });
  // тело
  const dress = o.dress || '#a33b4b';
  if (o.female) { ctx.beginPath(); ctx.moveTo(-50, -310); ctx.lineTo(50, -310); ctx.quadraticCurveTo(70 + sw * 16, -160, 96 + sw * 22, -60); ctx.lineTo(-96 + sw * 22, -60); ctx.quadraticCurveTo(-70 + sw * 16, -160, -50, -310); ctx.closePath(); fs(dress, 7); ctx.beginPath(); ctx.moveTo(-30, -260); ctx.lineTo(30, -260); ctx.lineTo(40 + sw * 14, -90); ctx.lineTo(-40 + sw * 14, -90); ctx.closePath(); fs(o.apron || '#efe6d2', 5); }
  else { rr(-54, -315, 108, 200, 20); fs(dress, 7); rr(-58, -150, 116, 22, 6); fs('#4a2c1c', 5); }
  // руки
  [-1, 1].forEach(d => {
    const up = dn * (1.9 + Math.sin(t * sp + ph + d) * .6) + (1 - dn) * .2 - tired * .9 * dn;
    const sx = d * 52, sy = -290, ex = sx + d * Math.sin(up) * 80, ey = sy + Math.cos(up) * 80;
    const fa = up + .5 * Math.sin(t * sp * 1.3 + ph + d) * dn;
    const hx = ex + d * Math.sin(fa) * 74, hy = ey + Math.cos(fa) * 74;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); st(34); ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); st(22, dress);
    circ(hx, hy, 16); fs(o.skin || C.skin, 5);
  });
  // голова
  save(() => {
    ctx.translate(0, -365); ctx.rotate(sw * .12 + (tired ? Math.sin(t * 2) * .1 : 0));
    circ(0, 0, 52); fs(o.skin || C.skin, 7);
    if (o.female) { ctx.beginPath(); ctx.arc(0, -4, 60, PI * .95, PI * 2.05); ctx.lineTo(56, 30); ctx.quadraticCurveTo(64, 0, 50, -6); ctx.lineTo(-50, -6); ctx.quadraticCurveTo(-64, 0, -56, 30); ctx.closePath(); fs(o.hat || '#f4f1ea', 6); }
    else { ctx.beginPath(); ctx.ellipse(0, -30, 62, 30, 0, PI, 0); ctx.closePath(); fs(o.hat || '#6b3a2a', 6); }
    const ey = tired > .5 ? 8 : 4;
    if (tired > .5) { [-18, 18].forEach(ex => { ctx.beginPath(); ctx.moveTo(ex - 9, ey); ctx.lineTo(ex + 9, ey + 3); st(5); }); ctx.beginPath(); ctx.moveTo(-14, 30); ctx.quadraticCurveTo(-4, 24, 4, 30); ctx.quadraticCurveTo(10, 36, 16, 30); st(5); }
    else { circ(-18, ey, 6); ctx.fillStyle = OL; ctx.fill(); circ(18, ey, 6); ctx.fill(); ell(0, 30, 9, o.face === 'o' ? 11 : 4); ctx.fillStyle = '#6a2030'; ctx.fill(); }
    ell(-30, 22, 10, 6); ctx.fillStyle = 'rgba(255,90,110,.3)'; ctx.fill(); ell(30, 22, 10, 6); ctx.fill();
  });
  ctx.restore();
}
const PEOPLE = [['#a33b4b', 1], ['#3b5a8a', 0], ['#5b7a3a', 1], ['#7a4a8a', 0], ['#c27a2b', 1], ['#2f6f6b', 0], ['#8a2b3b', 1], ['#4a4a7a', 0]];
function crowd(t, n, cx, baseY, scale, o = {}) {
  const r = rng(o.seed || 3); const pts = [];
  for (let i = 0; i < n; i++) { const nc = o.cols || 9, sp = o.sp || 120, dy = o.dy || 70; const row = Math.floor(i / nc), col = i % nc; const x = cx + (col - (nc - 1) / 2) * sp + (r() - .5) * sp * .5 + (row % 2) * sp * .5, y = baseY - row * dy + (r() - .5) * 20; pts.push([x, y, row, i]); }
  pts.sort((a, b) => a[1] - b[1]);
  pts.forEach(([x, y, row, i]) => { const [dc, f] = PEOPLE[i % PEOPLE.length]; const k = o.appear ? o.appear(i) : 1; if (k <= 0) return; dancer(x, y, scale * (1 - row * .05) * back(k), { t, ph: i * 1.7, dress: dc, female: !!f, dance: o.dance ?? 1, tired: o.tired || 0, fall: o.fall ? o.fall(i) : 0 }); });
}
function counter(label, n, col = C.toxic, k = 1) {
  if (k <= 0) return;
  save(() => { ctx.translate(540, 1480); const b = back(k); ctx.scale(b, b); rr(-280, -56, 560, 112, 56); fs('rgba(10,8,20,.85)', 0); rr(-280, -56, 560, 112, 56); st(5, col); text(label, -60, 3, 42, '#fff', { w: 800 }); text(String(n), 170, 3, 60, col, { f: 'Russo', w: 400 }); });
}
function dayChip(label, k = 1, col = C.candle) { if (k <= 0) return; save(() => { ctx.translate(540, 170); const b = back(k); ctx.scale(b, b); const w = tw(label, 50, 800) + 90; rr(-w / 2, -48, w, 96, 48); fs('rgba(10,8,20,.85)', 0); rr(-w / 2, -48, w, 96, 48); st(5, col); text(label, 0, 3, 50, col, { w: 800 }); }); }

// ---------- сцены ----------
// 0. колесо
function d0(t) {
  bgToxic(t);
  const R = wheelRD(t, .3, P[0].e - .1, RFD);
  const sp = Math.abs(wheelRD(t + .02, .3, P[0].e - .1, RFD) - R) / .02 / 10;
  const win = t > P[0].e - .05;
  diseaseWheel(t, R, { speed: sp, win });
  wheelTitleD(t, 0);
  if (!win) pill(540, 1575, 'КАКАЯ СЕГОДНЯ?', C.blood, '#fff', 46, seg(t, .3, .7));
  if (win) confetti(t, P[0].e, 540, 900, 4, 60);
}
// 1. Чума... но не та → ТАНЦЕВАЛЬНАЯ
function d1(t) {
  const i = 1; const flipT = wt(i, 'танцевальная') - .45; const nnT = wt(i, 'но не та');
  const disco = t > wt(i, 'танцевальная');
  if (disco) {
    ctx.fillStyle = rg(540, 900, 50, 1300, ['#3a1a5a', '#14081f']); ctx.fillRect(0, 0, W, H);
    save(() => { ctx.translate(540, 0); for (let k = 0; k < 6; k++) { const a = Math.sin(t * 2 + k) * .5 + (k - 2.5) * .25; ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(20, 0); ctx.lineTo(220, 1900); ctx.lineTo(-220, 1900); ctx.closePath(); ctx.fillStyle = [C.toxic, C.coral, C.cyan, C.gold, C.violet, '#ff6bd6'][k] + '22'; ctx.fill(); ctx.restore(); } });
  } else bgToxic(t);
  // карточка переворачивается
  const fk = seg(t, flipT, flipT + .5);
  const sx = Math.cos(fk * PI);
  const front = sx > 0;
  save(() => {
    ctx.translate(540, 880); ctx.scale(Math.abs(sx) * back(seg(t, P[i].s - .2, P[i].s + .2)), 1); ctx.rotate(Math.sin(t * 2) * .02);
    rr(-330, -440, 660, 880, 50); fs(front ? lg(0, -440, 0, 440, ['#2c4a3f', '#16291f']) : lg(0, -440, 0, 440, ['#ff6bd6', '#7a3bff']), 12);
    rr(-290, -400, 580, 600, 36); fs(front ? '#0e1c17' : '#2a0f3a', 6);
    if (front) { save(() => { ctx.scale(2.4, 2.4); ctx.translate(0, -40); DIS.plague(); }); text('ЧУМА', 0, 320, 120, '#fff', { f: 'Russo', w: 400 }); }
    else {
      dancer(0, 170, .95, { t, female: true, dress: '#c0274a', ph: 0, speed: 8 });
      text('ТАНЦЕВАЛЬНАЯ', 0, 270, 70, '#fff', { f: 'Russo', w: 400 }); text('ЧУМА', 0, 360, 100, C.toxic, { f: 'Russo', w: 400 });
    }
  });
  if (!disco) { stamp(540, 300, 'НО НЕ ТА...', C.blood, seg(t, nnT, nnT + .3), -.06, 80); }
  if (disco) { // диско-шар
    save(() => { ctx.translate(540, 220); ctx.rotate(t * .5); circ(0, 0, 90); fs('#cfd6e8', 7); ctx.save(); circ(0, 0, 90); ctx.clip(); for (let a = -100; a < 100; a += 24) for (let b = -100; b < 100; b += 24) { rr(a, b, 20, 20, 3); ctx.fillStyle = ((a + b) / 24 + Math.floor(t * 6)) % 3 === 0 ? '#ffffff' : '#9aa3c0'; ctx.fill(); } ctx.restore(); });
    ctx.beginPath(); ctx.moveTo(540, 0); ctx.lineTo(540, 130); st(4, '#cfd6e8');
    confetti(t, wt(i, 'танцевальная'), 540, 700, 9, 80);
  }
}
// 2. Страсбург 1518, фрау Троффеа
function d2(t) {
  const i = 2;
  street(t, 'day');
  const dance = eo(seg(t, wt(i, 'начинает'), wt(i, 'начинает') + .8));
  const walk = seg(t, wt(i, 'женщина'), wt(i, 'выходит') + .8);
  const x = dance > 0 ? 540 : lerp(-150, 540, eo(walk));
  if (walk > 0) dancer(x, 1640, 1.25, { t, female: true, dress: '#c0274a', dance, ph: 0, speed: 6 + dance * 2, face: 'o' });
  // титр места и даты
  const kt = seg(t, P[i].s, P[i].s + .5);
  save(() => { ctx.translate(540, 300 - (1 - eo(kt)) * 60); ctx.globalAlpha = kt; rr(-380, -110, 760, 220, 30); fs('rgba(20,10,20,.8)', 0); rr(-380, -110, 760, 220, 30); st(5, C.candle); text('СТРАСБУРГ', 0, -38, 84, '#fff', { f: 'Russo', w: 400 }); text('ИЮЛЬ 1518', 0, 52, 70, C.candle, { f: 'Russo', w: 400 }); });
  if (walk > 0 && dance === 0) pill(x, 1080, 'ФРАУ ТРОФФЕА', C.candle, C.ink, 44, seg(t, wt(i, 'фрау'), wt(i, 'фрау') + .3));
  const k1 = pk(t, i, 'без музыки', .35), k2 = pk(t, i, 'без причины', .35);
  [[k1, 'БЕЗ МУЗЫКИ', '♪', 230], [k2, 'БЕЗ ПРИЧИНЫ', '?', 850]].forEach(([k, lb, ic, xx]) => { if (k <= 0) return; save(() => { ctx.translate(xx, 680); ctx.scale(back(k), back(k)); circ(0, 0, 90); fs('rgba(20,10,20,.85)', 7, C.blood); text(ic, 0, 6, 100, '#fff', { f: 'DejaVu Sans', w: 400 }); ctx.beginPath(); ctx.moveTo(-60, 60); ctx.lineTo(60, -60); st(14, C.blood); text(lb, 0, 140, 40, '#fff', { lw: 8, stroke: '#140a14' }); }); });
}
// 3. Час, день, дни — день и ночь сменяются
function d3(t) {
  const i = 3; const lt = t - P[i].s;
  const tD = wt(i, 'потом день'), tN = wt(i, 'несколько дней');
  const speed = t < tD ? .25 : t < tN ? 1 : 2.5;
  const cyc = (lt * speed * .5) % 1; const night = Math.sin(cyc * TAU) < -.2;
  street(t, night ? 'night' : 'dusk', { sunX: 540 + Math.cos(cyc * TAU) * 420, sunY: 700 - Math.sin(cyc * TAU) * 450, sun: !night });
  const tired = seg(t, tN, P[i].e);
  dancer(540, 1640, 1.25, { t, female: true, dress: '#c0274a', ph: 0, speed: 8, tired, face: 'o' });
  const label = t < tD ? '1 ЧАС' : t < tN ? '1 ДЕНЬ' : '4 ДНЯ';
  dayChip(label, 1, C.candle);
  // полоска сил
  save(() => { ctx.translate(540, 300); rr(-260, -24, 520, 48, 24); fs('rgba(10,8,20,.85)', 4, '#fff'); const e = lerp(1, .12, seg(t, P[i].s, P[i].e)); rr(-254, -18, 508 * e, 36, 18); ctx.fillStyle = e > .4 ? C.toxic : C.blood; ctx.fill(); text('СИЛЫ', -330, 2, 36, '#fff', { w: 800 }); });
  stamp(540, 520, 'НЕ МОЖЕТ ОСТАНОВИТЬСЯ', C.blood, pk(t, i, 'не может', .3), -.05, 56);
}
// 4. Толпа растёт
function d4(t) {
  const i = 4;
  const tW = wt(i, 'через неделю'), tM = wt(i, 'через месяц');
  const zoom = lerp(1, .52, eo(seg(t, tM, tM + 1.6)));
  const n = t < wt(i, 'присоединяются') ? 1 : t < tW ? 6 : t < tM ? 34 : 130;
  const shown = t < tM ? n : Math.round(lerp(34, 130, seg(t, tM, tM + 1.6)));
  const cnt = t < wt(i, 'присоединяются') ? 1 : t < tW ? Math.round(lerp(1, 6, seg(t, wt(i, 'присоединяются'), tW))) : t < tM ? Math.round(lerp(6, 34, seg(t, tW, tW + 1))) : Math.round(lerp(34, 400, seg(t, tM, tM + 2)));
  street(t, 'dusk', { sunY: 720 });
  crowd(t, shown, 540, 1680, zoom, { seed: 4, cols: Math.round(9 / zoom), sp: 120 * zoom, dy: 70 * zoom, appear: k => k === 0 ? 1 : seg(t, wt(i, 'присоединяются') + k * .03, wt(i, 'присоединяются') + k * .03 + .3) });
  
  counter('ТАНЦУЮТ:', cnt, C.toxic, seg(t, P[i].s, P[i].s + .3));
  dayChip(t < tW ? 'ДЕНЬ 4' : t < tM ? '1 НЕДЕЛЯ' : '1 МЕСЯЦ', 1, C.candle);
  if (t > tM) pill(540, 330, 'ПО ХРОНИКАМ', C.candle, C.ink, 46, pk(t, i, 'по хроникам', .3));
}
// 5. Ты среди них
function d5(t) {
  const i = 5;
  street(t, 'night');
  crowd(t, 27, 540, 1380, .75, { seed: 8, tired: .7 });
  ctx.fillStyle = 'rgba(5,5,20,.35)'; ctx.fillRect(0, 0, W, H);
  const fallT = wt(i, 'ты падаешь'), moveT = wt(i, 'но тело');
  const fall = seg(t, fallT, fallT + .4) * (1 - seg(t, moveT, moveT + .4));
  const wave = Math.sin(t * 7);
  save(() => { ctx.translate(540, 1720); ctx.rotate(fall * .35); guy(0, 0, .95, { t, talk: talkAt(t), expr: fall > .3 ? 'sad' : 'shock', armL: [2.4 + wave * .4, .5], armR: [2.4 - wave * .4, .5], sweat: true, bob: -Math.abs(Math.sin(t * 7)) * 30, look: [0, -.4] }); });
  if (t < moveT) pill(540, 330, 'ЭТО ТЫ', C.toxic, C.ink, 56, pk(t, i, 'и ты', .3));
  // ноги стёрты
  const kf = pk(t, i, 'ноги', .35);
  if (kf > 0) save(() => { ctx.translate(820, 640); ctx.scale(back(kf), back(kf)); rr(-170, -60, 340, 120, 30); fs(C.blood, 7); text('НОГИ СТЁРТЫ', 0, 4, 40, '#fff'); });
  // силы на нуле
  save(() => { ctx.translate(260, 640); rr(-150, -24, 300, 48, 24); fs('rgba(10,8,20,.85)', 4, '#fff'); const e = .08 + .04 * Math.sin(t * 9); rr(-144, -18, 288 * e, 36, 18); ctx.fillStyle = C.blood; ctx.fill(); text('СИЛЫ 3%', 0, -60, 34, C.blood); });
  if (t > moveT) stamp(540, 330, 'ТЕЛО ТАНЦУЕТ САМО', C.toxic, seg(t, moveT, moveT + .3), -.05, 56);
}
// 6. Врачи: танцевать больше; музыканты и сцена
function doctor(x, y, s, t) { dancer(x, y, s, { t, dance: 0, dress: '#1d1a2b', hat: '#1d1a2b', female: false, legs: '#1d1a2b' }); save(() => { ctx.translate(x, y - 405 * s); ctx.scale(s, s); rr(-44, -90, 88, 80, 8); fs('#1d1a2b', 6); rr(-80, -16, 160, 22, 10); fs('#1d1a2b', 6); rr(-44, -40, 88, 14, 0); ctx.fillStyle = C.candle; ctx.fill(); }); }
function d6(t) {
  const i = 6;
  street(t, 'dusk');
  const tR = wt(i, 'решили'), tMus = wt(i, 'нанял'), tStage = wt(i, 'построил');
  if (t < tMus) {
    doctor(300, 1650, 1.2, t);
    text('?', 300, 900, 120, C.candle, { f: 'Russo', w: 400, lw: 12, stroke: '#140a14' });
    const k = eo(seg(t, tR, tR + .6));
    if (k > 0) save(() => { ctx.translate(700, 860); rr(-230, -60, 460, 60 + 500 * k, 20); fs(C.cream, 7); rr(-250, -80, 500, 50, 25); fs('#d9c49a', 7); if (k > .6) { text('РЕЦЕПТ:', 0, 60, 44, '#5b3520', { w: 800 }); text('ТАНЦЕВАТЬ', 0, 180, 56, C.blood, { f: 'Russo', w: 400 }); text('ЕЩЁ БОЛЬШЕ!', 0, 260, 56, C.blood, { f: 'Russo', w: 400 }); } });
  } else {
    const ks = eo(seg(t, tStage, tStage + .5));
    if (ks > 0) for (let k = 0; k < 6; k++) { const yy = lerp(-300, 1460 + (k % 2) * 4, seg(t, tStage + k * .06, tStage + k * .06 + .35)); rr(140 + k * 135, yy, 130, 40, 6); fs(C.wood, 6); }
    if (ks > 0) { rr(140, 1500, 810, 160, 8); fs('#6b4528', 7); }
    crowd(t, 9, 540, ks > 0 ? 1490 : 1650, .8, { seed: 6 });
    // музыканты
    [[150, 'drum'], [930, 'flute']].forEach(([x, kind], j) => {
      const k = seg(t, tMus + j * .15, tMus + j * .15 + .4); if (k <= 0) return;
      save(() => { ctx.translate(x, 1700); ctx.scale(back(k), back(k)); dancer(0, 0, .9, { t, dance: .3, dress: j ? '#2f6f6b' : '#8a2b3b', female: false, ph: j });
        if (kind === 'drum') { ell(60, -200, 70, 30); fs('#d9c49a', 6); rr(-10, -200, 140, 90, 10); fs(C.blood, 6); ell(60, -110, 70, 26); fs('#d9c49a', 6); }
        else { save(() => { ctx.translate(-20, -330); ctx.rotate(-.5); rr(-100, -8, 200, 16, 8); fs(C.wood, 5); }); } });
      for (let q = 0; q < 3; q++) { const kk = (t * .8 + q / 3 + j * .5) % 1; text('♪', x + (j ? -1 : 1) * (40 + kk * 160), 1300 - kk * 300, 70, C.candle, { f: 'DejaVu Sans', w: 400, lw: 8, stroke: '#140a14' }); }
    });
    if (ks > 0) pill(540, 330, 'ГОРОД ПОСТРОИЛ СЦЕНУ', C.candle, C.ink, 44, seg(t, tStage, tStage + .3));
  }
}
// 7. Стало хуже, хроники спорят
function d7(t) {
  const i = 7;
  street(t, 'dark');
  rr(140, 1500, 810, 160, 8); fs('#4a3020', 7);
  crowd(t, 18, 540, 1490, .75, { seed: 6, tired: .8, fall: k => k % 5 === 2 ? seg(t, wt(i, 'умирали') + k * .05, wt(i, 'умирали') + k * .05 + .5) : 0 });
  ctx.fillStyle = 'rgba(40,0,10,.35)'; ctx.fillRect(0, 0, W, H);
  stamp(540, 330, 'СТАЛО ХУЖЕ', C.blood, pk(t, i, 'стало', .3), -.06, 90);
  // открытая хроника
  const kb = pk(t, i, 'в некоторых', .45);
  if (kb > 0) save(() => {
    ctx.translate(540, 800); ctx.scale(back(kb), back(kb));
    ctx.beginPath(); ctx.moveTo(0, -150); ctx.quadraticCurveTo(-180, -190, -340, -150); ctx.lineTo(-340, 170); ctx.quadraticCurveTo(-180, 130, 0, 170); ctx.quadraticCurveTo(180, 130, 340, 170); ctx.lineTo(340, -150); ctx.quadraticCurveTo(180, -190, 0, -150); ctx.closePath(); fs(C.cream, 8);
    ctx.beginPath(); ctx.moveTo(0, -150); ctx.lineTo(0, 170); st(6, '#b59a6a');
    for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(-300, -100 + k * 45); ctx.lineTo(-40, -100 + k * 45); ctx.moveTo(40, -100 + k * 45); ctx.lineTo(300 - (k % 2) * 60, -100 + k * 45); st(6, 'rgba(90,53,32,.45)'); }
    text('ХРОНИКИ', 0, -230, 50, C.candle, { f: 'Russo', w: 400, lw: 10, stroke: '#140a14' });
  });
  const kq = pk(t, i, 'историки', .35);
  if (kq > 0) { pill(540, 1100, 'ИСТОРИКИ СПОРЯТ', C.candle, C.ink, 52, kq); for (let q = 0; q < 2; q++) text('?', 110 + q * 860, 800 - Math.sin(t * 3 + q) * 20, 110, C.candle, { f: 'Russo', w: 400, lw: 12, stroke: '#140a14' }); }
}
// 8. Часовня святого Вита
function d8(t) {
  const i = 8;
  ctx.fillStyle = lg(0, 0, 0, H, ['#2b2a6b', '#d9776a', '#ffd6a0']); ctx.fillRect(0, 0, W, H);
  circ(760, 760, 140); ctx.fillStyle = 'rgba(255,230,160,.35)'; ctx.fill(); circ(760, 760, 80); fs('#ffe27a', 0);
  // холм с часовней
  ctx.beginPath(); ctx.moveTo(0, 1100); ctx.quadraticCurveTo(700, 820, W, 980); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); fs('#3f6b3a', 0);
  ctx.beginPath(); ctx.moveTo(0, 1350); ctx.quadraticCurveTo(500, 1200, W, 1320); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); fs('#2f5530', 0);
  save(() => { ctx.translate(760, 930); rr(-110, -160, 220, 160, 6); fs('#e6dcc6', 7); ctx.beginPath(); ctx.moveTo(-130, -160); ctx.lineTo(0, -270); ctx.lineTo(130, -160); ctx.closePath(); fs('#8a3b2b', 7); rr(-30, -330, 60, 90, 4); fs('#e6dcc6', 6); ctx.beginPath(); ctx.moveTo(0, -400); ctx.lineTo(0, -330); ctx.moveTo(-24, -376); ctx.lineTo(24, -376); st(8); rr(-30, -90, 60, 90, [30, 30, 0, 0]); fs('#5b3520', 6); circ(0, -200, 22); fs('#ffcf6b', 5); });
  // повозка
  const p = eo(seg(t, P[i].s, P[i].e));
  save(() => {
    ctx.translate(lerp(-200, 520, p), lerp(1560, 1330, p)); ctx.rotate(-.08);
    rr(-200, -120, 400, 120, 10); fs(C.wood, 7);
    [[-120, 0], [120, 0]].forEach(([wx]) => { save(() => { ctx.translate(wx, 10); ctx.rotate(t * 3); circ(0, 0, 56); fs('#6b4528', 7); for (let k = 0; k < 4; k++) { ctx.rotate(PI / 4); ctx.beginPath(); ctx.moveTo(-56, 0); ctx.lineTo(56, 0); st(5); } }); });
    for (let k = 0; k < 3; k++) dancer(-120 + k * 120, -110, .5, { t, dance: .25, dress: PEOPLE[k][0], female: !!PEOPLE[k][1], ph: k, tired: .8 });
  });
  pill(540, 300, 'ЧАСОВНЯ СВЯТОГО ВИТА', C.candle, C.ink, 46, pk(t, i, 'часовню', .35));
  const kz = pk(t, i, 'затихла', .5);
  counter('ТАНЦУЮТ:', Math.round(lerp(400, 0, kz)), kz >= 1 ? C.toxic : C.candle, 1);
}
// 9. Загадка: две теории
function d9(t) {
  const i = 9;
  bgToxic(t);
  const kQ = back(seg(t, P[i].s, P[i].s + .5));
  save(() => { ctx.translate(540, 420); ctx.scale(kQ, kQ); ctx.rotate(Math.sin(t * 2) * .05); text('?', 0, 0, 300, C.toxic, { f: 'Russo', w: 400, glow: C.toxic }); });
  pill(540, 650, 'ДО СИХ ПОР ЗАГАДКА', C.toxic, C.ink, 46, pk(t, i, 'загадка', .3));
  const cards = [[pk(t, i, 'массовая', .4), 280, 'МАССОВАЯ', 'ИСТЕРИЯ', C.violet, 'brain'], [pk(t, i, 'отравление', .4), 800, 'ГРИБОК', 'В ХЛЕБЕ', C.candle, 'bread']];
  cards.forEach(([k, x, a, b, col, ic], j) => {
    if (k <= 0) return;
    save(() => {
      ctx.translate(x, 1080 + Math.sin(t * 2 + j) * 8); ctx.scale(back(k), back(k)); ctx.rotate((j ? 1 : -1) * .04);
      rr(-230, -300, 460, 600, 40); fs('#14201c', 8); rr(-230, -300, 460, 600, 40); st(6, col);
      save(() => { ctx.translate(0, -80);
        if (ic === 'brain') { ell(-50, 0, 90, 80); fs('#ff9ac2', 7); ell(50, 0, 90, 80); fs('#ff9ac2', 7); ctx.beginPath(); ctx.moveTo(0, -70); ctx.lineTo(0, 70); ctx.moveTo(-100, -10); ctx.quadraticCurveTo(-60, -40, -30, 0); ctx.moveTo(100, 10); ctx.quadraticCurveTo(60, 40, 30, 0); st(6); ctx.beginPath(); ctx.moveTo(-30, -150); ctx.lineTo(-60, -100); ctx.lineTo(-30, -100); ctx.lineTo(-56, -50); st(8, C.gold); }
        else { ell(0, 20, 150, 90); fs('#d9a35a', 8); ell(0, -10, 130, 60); fs('#e8bd78', 6); for (let q = 0; q < 6; q++) { save(() => { ctx.translate(-100 + q * 40, -20 + (q % 2) * 30); ctx.rotate(.3); rr(-6, -26, 12, 52, 6); ctx.fillStyle = '#2a1830'; ctx.fill(); }); } }
      });
      text(a, 0, 150, 56, '#fff', { f: 'Russo', w: 400 }); text(b, 0, 220, 56, col, { f: 'Russo', w: 400 });
      text(j ? 'спорынья' : 'от голода и страха', 0, 270, 30, 'rgba(255,255,255,.6)', { w: 600 });
    });
  });
}
// 10. Без вируса, без бактерий — просто танец (мем)
function d10(t) {
  const i = 10;
  const tD = wt(i, 'просто танец');
  if (t < tD) {
    bgToxic(t);
    text('САМАЯ СТРАННАЯ', 540, 330, 76, '#fff', { f: 'Russo', w: 400 }); text('ЭПИДЕМИЯ', 540, 430, 96, C.toxic, { f: 'Russo', w: 400 });
    [[pk(t, i, 'без вируса', .35), 300, 'ebola', 'ВИРУС'], [pk(t, i, 'без бактерий', .35), 780, 'cholera', 'БАКТЕРИИ']].forEach(([k, x, ic, lb]) => {
      if (k <= 0) return;
      save(() => { ctx.translate(x, 950); ctx.scale(back(k), back(k)); circ(0, 0, 170); fs('#14201c', 8, '#2c4a3f'); save(() => { ctx.scale(1.6, 1.6); DIS[ic](t); }); text(lb, 0, 240, 48, '#fff'); });
      cross(x + 120, 830, 1.1, C.blood, seg(k, .4, 1));
    });
  } else {
    // диско-финал: толпа + Тим
    ctx.fillStyle = rg(540, 900, 50, 1400, ['#3a1a5a', '#0c0614']); ctx.fillRect(0, 0, W, H);
    save(() => { ctx.translate(540, 0); for (let k = 0; k < 7; k++) { const a = Math.sin(t * 2.4 + k * 1.3) * .6; ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(20, 0); ctx.lineTo(260, 2000); ctx.lineTo(-260, 2000); ctx.closePath(); ctx.fillStyle = [C.toxic, C.coral, C.cyan, C.gold, C.violet, '#ff6bd6', '#fff'][k] + '26'; ctx.fill(); ctx.restore(); } });
    save(() => { ctx.translate(540, 200); ctx.rotate(t * .6); circ(0, 0, 80); fs('#cfd6e8', 7); });
    crowd(t, 18, 540, 1500, .7, { seed: 12 });
    const w = Math.sin(t * 8);
    guy(540, 1800, .72, { t, talk: talkAt(t), expr: 'happy', armL: [2.5 + w * .4, .4], armR: [2.5 - w * .4, .4], bob: -Math.abs(Math.sin(t * 8)) * 40, tilt: w * .08 });
    stamp(540, 520, 'ПРОСТО ТАНЕЦ', C.toxic, seg(t, tD, tD + .3), -.05, 84);
    // мем: лента рекомендаций — сердечки
    const r = rng(14); for (let q = 0; q < 14; q++) { const k = ((t - tD) * .7 + r()) % 1; save(() => { ctx.globalAlpha = 1 - k; ctx.translate(100 + r() * 880, 1500 - k * 900); heartPath(30 + r() * 20); ctx.fillStyle = [C.coral, '#ff6bd6', C.toxic][q % 3]; ctx.fill(); }); }
  }
}
// 11. Какую болезнь дальше?
function d11(t) {
  bgToxic(t);
  const i = 11;
  const R = wheelRD(t, P[i].s, P[i].e, 4 * PI + 2.2);
  const sp = Math.abs(wheelRD(t + .02, P[i].s, P[i].e, 4 * PI + 2.2) - R) / .02 / 10;
  diseaseWheel(t, R, { speed: sp, mystery: true });
  wheelTitleD(t, P[i].s - .2);
  if (t > P[i].e) { const b = back(seg(t, P[i].e, P[i].e + .3)); save(() => { ctx.translate(540, 1040); ctx.scale(b, b); circ(0, 0, 220); fs(C.blood, 12); text('?', 0, 10, 260, '#fff', { f: 'Russo', w: 400 }); }); }
}
