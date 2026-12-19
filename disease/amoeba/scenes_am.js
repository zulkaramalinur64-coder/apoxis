// ===== «Амёба, которая ест мозг» — сцены в полный рост =====
const AM_END = 33; // 27 + 6 = АМЁБА
const SWIM = { ...GUYM, shirt: '#eab896', sleeve: '#eab896', pants: '#eab896', trunks: '#d9453f', belt: '#b8302c', shoe: '#eab896' };
const MOM = { female: true, hair: 'short', hairCol: '#6a4028', dress: '#6a5a8a', apron: '#d9d0e8', eye: '#5a4a3a' };
const DOC = { hair: 'short', hairCol: '#2a2420', shirt: '#f4f6f8', sleeve: '#f4f6f8', pants: '#4a8a9a', belt: '#3a7a8a', shoe: '#e0e0e0', eye: '#3a4a6a' };
const WL = 950; // линия воды
const SURF = 880; // дальний берег

// ---------- окружение: летнее озеро в разрезе ----------
function cloud(x, y, s, a = 1) { save(() => { ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; [[-60, 10, 50], [0, -10, 66], [60, 6, 52], [110, 18, 36], [-100, 22, 34]].forEach(([cx, cy, r]) => { circ(cx, cy, r); ctx.fillStyle = '#ffffff'; ctx.fill(); }); ctx.fillStyle = 'rgba(180,200,230,.35)'; ctx.fillRect(-140, 30, 280, 24); }); }
function tree(x, y, h, c1, c2) { ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x + h * .28, y); ctx.lineTo(x - h * .28, y); ctx.closePath(); ctx.fillStyle = c1; ctx.fill(); ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x + h * .28, y); ctx.lineTo(x, y); ctx.closePath(); ctx.fillStyle = c2; ctx.fill(); }
function reeds(x, y, n, seed, t) { const r = rng(seed); for (let k = 0; k < n; k++) { const bx = x + r() * 140, h = 120 + r() * 140, sw = Math.sin(t * 1.3 + k) * 6; ctx.beginPath(); ctx.moveTo(bx, y); ctx.quadraticCurveTo(bx + sw, y - h / 2, bx + sw * 2, y - h); st(5, '#4a7a3a'); if (r() > .45) { rr(bx + sw * 2 - 7, y - h - 6, 14, 44, 7); ctx.fillStyle = '#6a3a22'; ctx.fill(); st(2, OL2); } } }
function bubbles(t, x, y, n, seed, sp = 120, spread = 40, top = WL) { const r = rng(seed); for (let k = 0; k < n; k++) { const ph = (t * sp / 400 + r()) % 1, yy = y - ph * (y - top), xx = x + Math.sin(t * 3 + k) * 8 + (r() - .5) * spread; if (yy < top) continue; circ(xx, yy, 3 + r() * 7); st(2.5, 'rgba(230,250,255,.75)'); circ(xx - 2, yy - 2, 1.5); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fill(); } }
function fish(x, y, s, d, col) { save(() => { ctx.translate(x, y); ctx.scale(s * d, s); ell(0, 0, 34, 14); fs(col, 2.5, OL2); ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(-52, -14); ctx.lineTo(-52, 14); ctx.closePath(); fs(col, 2.5, OL2); circ(20, -3, 3); ctx.fillStyle = '#111'; ctx.fill(); }); }
function lakeF(t, o = {}) {
  const dark = o.dark || 0;
  ctx.fillStyle = lg(0, 0, 0, SURF, ['#2f7fd0', '#7cc0ee', '#f8e6b4']); ctx.fillRect(0, 0, W, SURF);
  // солнце с лучами
  save(() => { ctx.translate(800, 240); ctx.rotate(t * .05); for (let k = 0; k < 12; k++) { ctx.rotate(TAU / 12); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-40, -700); ctx.lineTo(40, -700); ctx.closePath(); ctx.fillStyle = 'rgba(255,245,200,.07)'; ctx.fill(); } });
  glowAt(800, 240, 420, 'rgba(255,230,140,.55)'); circ(800, 240, 92); ctx.fillStyle = '#fff6d0'; ctx.fill(); circ(800, 240, 92); st(6, 'rgba(255,220,120,.8)');
  // облака
  cloud((t * 14) % 1400 - 200, 150, 1.1, .95); cloud((t * 9 + 700) % 1400 - 200, 330, .8, .85); cloud((t * 11 + 1100) % 1400 - 200, 520, .6, .7);
  // птицы
  for (let k = 0; k < 3; k++) { const bx = (t * 40 + k * 90) % 1300 - 100, by = 420 + k * 20 + Math.sin(t * 2 + k) * 8; ctx.beginPath(); ctx.moveTo(bx - 14, by - 6); ctx.quadraticCurveTo(bx - 6, by - 10, bx, by); ctx.quadraticCurveTo(bx + 6, by - 10, bx + 14, by - 6); st(3, '#2a3040'); }
  // холмы и лес на дальнем берегу
  ctx.beginPath(); ctx.moveTo(0, 760); ctx.quadraticCurveTo(260, 640, 520, 720); ctx.quadraticCurveTo(780, 650, W, 730); ctx.lineTo(W, SURF); ctx.lineTo(0, SURF); ctx.closePath(); ctx.fillStyle = '#7aa6a0'; ctx.fill();
  const r = rng(4); for (let k = 0; k < 34; k++) { const x = k * 34 + r() * 20, h = 70 + r() * 70; tree(x, SURF - 10, h, '#2f6a44', '#245638'); }
  for (let k = 0; k < 20; k++) { const x = k * 58 + r() * 30, h = 50 + r() * 40; tree(x, SURF + 4, h, '#3a7a4a', '#2c6a3c'); }
  // гладь воды (перспектива)
  ctx.fillStyle = lg(0, SURF, 0, WL, ['#5aa8d0', '#3a98b8']); ctx.fillRect(0, SURF, W, WL - SURF);
  for (let k = 0; k < 26; k++) { const y = SURF + 6 + r() * (WL - SURF - 10), x = (r() * W + t * 20 * (r() + .3)) % W, w = 20 + r() * 60; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); st(2.5, 'rgba(255,255,255,.55)'); }
  // блик солнца на воде
  for (let k = 0; k < 6; k++) { const y = SURF + 8 + k * 11, w = 120 - k * 12; ctx.beginPath(); ctx.moveTo(800 - w / 2 + Math.sin(t * 3 + k) * 10, y); ctx.lineTo(800 + w / 2 + Math.sin(t * 3 + k) * 10, y); st(4, 'rgba(255,250,220,.8)'); }
  // левый берег с камышом
  ctx.beginPath(); ctx.moveTo(0, 860); ctx.quadraticCurveTo(160, 870, 240, WL + 10); ctx.lineTo(0, WL + 10); ctx.closePath(); fs('#c9a66a', 3, OL2);
  reeds(10, WL, 12, 9, t);
  // искры на воде, листья, стрекозы, бабочки
  const rS = rng(77); for (let k = 0; k < 18; k++) { const x = rS() * W, y = SURF + 6 + rS() * (WL - SURF - 6), tw2 = Math.max(0, Math.sin(t * (2 + rS() * 3) + k * 2)); if (tw2 > .7) { const s3 = (tw2 - .7) * 30; ctx.beginPath(); ctx.moveTo(x - s3, y); ctx.lineTo(x + s3, y); ctx.moveTo(x, y - s3 * .6); ctx.lineTo(x, y + s3 * .6); st(2.5, 'rgba(255,255,240,.95)'); } }
  for (let k = 0; k < 3; k++) { const x = (k * 360 + t * 25) % (W + 100) - 50, y = WL - 4 + Math.sin(t * 2 + k) * 3; save(() => { ctx.translate(x, y); ctx.rotate(Math.sin(t + k) * .3); ctx.beginPath(); ctx.ellipse(0, 0, 16, 7, 0, 0, TAU); fs(['#c89a3a', '#7aa04a', '#b0642a'][k], 2, OL2); ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); st(1.5, 'rgba(60,40,20,.7)'); }); }
  for (let k = 0; k < 2; k++) { const ph = t * .7 + k * 3, x = 300 + k * 380 + Math.sin(ph) * 220 + Math.sin(ph * 3.1) * 40, y = 640 + k * 80 + Math.sin(ph * 2.3) * 60; save(() => { ctx.translate(x, y); ctx.rotate(Math.cos(ph) * .4); rr(-26, -4, 52, 8, 4); fs('#2a7ab0', 2, OL2); circ(22, 0, 6); fs('#1a5a90', 2, OL2); const fl = Math.sin(t * 60) * .5 + .5; [-1, 1].forEach(dd => { ctx.beginPath(); ctx.ellipse(6, dd * (10 + fl * 4), 20, 6, dd * .3, 0, TAU); ctx.fillStyle = 'rgba(220,240,255,.55)'; ctx.fill(); st(1.5, 'rgba(40,60,80,.6)'); }); }); }
  for (let k = 0; k < 2; k++) { const ph = t * 1.1 + k * 2, x = 60 + k * 120 + Math.sin(ph) * 50, y = 800 + Math.sin(ph * 1.7) * 40; const fl = Math.abs(Math.sin(t * 14 + k)); save(() => { ctx.translate(x, y); [-1, 1].forEach(dd => { ctx.beginPath(); ctx.ellipse(dd * 9 * fl, -4, 10 * fl + 2, 13, dd * .4, 0, TAU); fs(k ? '#ffb347' : '#ff7ad0', 1.5, OL2); }); rr(-2, -10, 4, 18, 2); ctx.fillStyle = OL2; ctx.fill(); }); }
  // подводная часть
  ctx.fillStyle = lg(0, WL, 0, H, o.murky ? ['#4a8a6a', '#2a5a48', '#122a24'] : ['#3fa6ae', '#1f6c7a', '#0f3440']); ctx.fillRect(0, WL, W, H - WL);
  // лучи света в воде
  save(() => { for (let k = 0; k < 7; k++) { const x = 80 + k * 160 + Math.sin(t * .7 + k) * 30; ctx.beginPath(); ctx.moveTo(x, WL); ctx.lineTo(x + 60, WL); ctx.lineTo(x + 220, H); ctx.lineTo(x + 120, H); ctx.closePath(); ctx.fillStyle = 'rgba(200,250,255,.06)'; ctx.fill(); } });
  // взвесь
  const r2 = rng(11); for (let k = 0; k < 70; k++) { const x = (r2() * W + t * 8) % W, y = WL + 20 + r2() * (H - WL - 40) + Math.sin(t + k) * 6; circ(x, y, 1 + r2() * 2.4); ctx.fillStyle = 'rgba(220,255,240,.35)'; ctx.fill(); }
  // головастики и пузырьки со дна
  for (let k = 0; k < 6; k++) { const ph = t * .9 + k * 1.3, x = (k * 190 + t * 30 * (k % 2 ? 1 : -1) + 2000) % W, y = 1640 + Math.sin(ph) * 40 - k * 12; save(() => { ctx.translate(x, y); ctx.scale(k % 2 ? 1 : -1, 1); circ(0, 0, 9); ctx.fillStyle = '#2a2a24'; ctx.fill(); ctx.beginPath(); ctx.moveTo(-8, 0); ctx.quadraticCurveTo(-18, Math.sin(t * 16 + k) * 6, -28, 0); st(3, '#2a2a24'); }); }
  bubbles(t, 240, 1790, 6, 41, 60, 30); bubbles(t, 860, 1790, 5, 42, 70, 30);
  // рыбки
  fish((t * 60) % 1300 - 100, 1380, .9, 1, '#e8b04a'); fish(1180 - (t * 45 + 400) % 1300, 1520, .7, -1, '#9ac0d0');
  // дно
  ctx.beginPath(); ctx.moveTo(0, 1780); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 1770 + Math.sin(x * .02) * 18 + Math.sin(x * .07) * 6); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fillStyle = lg(0, 1760, 0, H, ['#6a5a3a', '#3a2e1e']); ctx.fill(); st(3, OL2);
  const r3 = rng(13); for (let k = 0; k < 14; k++) { const x = r3() * W, y = 1800 + r3() * 90; ell(x, y, 14 + r3() * 26, 8 + r3() * 12); fs(['#7a7468', '#5a564e', '#8a8070'][k % 3], 2.5, OL2); }
  for (let k = 0; k < 16; k++) { const x = 20 + k * 68 + r3() * 20, h = 90 + r3() * 160; ctx.beginPath(); ctx.moveTo(x, 1790); ctx.bezierCurveTo(x + Math.sin(t * 1.2 + k) * 30, 1790 - h * .4, x - Math.sin(t * 1.1 + k) * 30, 1790 - h * .7, x + Math.sin(t * 1.5 + k) * 20, 1790 - h); st(7, '#2f6a3a'); st(2, 'rgba(160,220,140,.4)'); }
  // пирс
  if (!o.noPier) {
    [680, 820, 960, 1060].forEach(x => { rr(x - 14, 900, 28, 900, 4); ctx.fillStyle = '#5a3e28'; ctx.fill(); st(3, OL2); for (let y = WL + 40; y < 1760; y += 70) { ctx.beginPath(); ctx.moveTo(x - 14, y); ctx.lineTo(x + 14, y + 8); st(2, 'rgba(40,80,40,.5)'); } });
    rr(620, 880, 470, 28, 4); fs('#9a6a42', 3, OL2); for (let x = 640; x < W; x += 52) { ctx.beginPath(); ctx.moveTo(x, 882); ctx.lineTo(x, 906); st(2, 'rgba(0,0,0,.35)'); }
    rr(620, 906, 470, 16, 2); fs('#6a4a30', 3, OL2);
    // лестница
    [650, 700].forEach(x => { ctx.beginPath(); ctx.moveTo(x, 880); ctx.lineTo(x, 1060); st(7, '#b9c2cc'); }); for (let y = 960; y < 1060; y += 34) { ctx.beginPath(); ctx.moveTo(650, y); ctx.lineTo(700, y); st(6, '#b9c2cc'); }
    // спасательный круг
    save(() => { ctx.translate(1010, 830); circ(0, 0, 40); st(20, '#f2f2f2'); for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(0, 0, 40, k * PI / 2, k * PI / 2 + .5); st(20, '#e0442e'); } circ(0, 0, 51); st(3, OL2); circ(0, 0, 29); st(3, OL2); });
    rr(1000, 780, 10, 100, 2); fs('#6a4a30', 2, OL2);
  }
  // тёплые точки-амёбы у поверхности (почти незаметно)
  if (o.amoebae) { const r4 = rng(21); for (let k = 0; k < 22; k++) { const x = r4() * W, y = WL + 30 + r4() * 380 + Math.sin(t * 2 + k) * 10; glowAt(x, y, 22, `rgba(255,120,180,${.5 * o.amoebae})`); circ(x, y, 4); ctx.fillStyle = `rgba(255,160,200,${o.amoebae})`; ctx.fill(); } }
  if (dark) { ctx.fillStyle = `rgba(20,0,8,${dark})`; ctx.fillRect(0, 0, W, H); }
}
function waterOver(t) {
  ctx.fillStyle = 'rgba(40,150,170,.38)'; ctx.fillRect(0, WL, W, H - WL);
  ctx.beginPath(); ctx.moveTo(0, WL); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, WL + Math.sin(x * .03 + t * 3) * 5); st(5, 'rgba(230,255,255,.85)');
  for (let k = 0; k < 18; k++) { const x = (k * 70 + t * 30) % W, y = WL + 30 + (k * 53) % 260; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 20, y - 8, x + 44, y); st(2, 'rgba(220,255,255,.25)'); }
}
function splash(t, x, t0) { const k = (t - t0) / .9; if (k < 0 || k > 1) return; const r = rng(5); for (let q = 0; q < 34; q++) { const a = -PI / 2 + (r() - .5) * 2.2, sp = 300 + r() * 700, dt = k * .9; const px = x + Math.cos(a) * sp * dt, py = WL + Math.sin(a) * sp * dt + 1200 * dt * dt; if (py > WL + 10) continue; circ(px, py, 5 + r() * 8); ctx.fillStyle = `rgba(220,250,255,${1 - k})`; ctx.fill(); st(2, `rgba(40,120,150,${1 - k})`); } [1, .6].forEach(m => { ell(x, WL, 60 + k * 300 * m, 10 + k * 30 * m); st(5 * (1 - k), 'rgba(255,255,255,.9)'); }); }
function swimmerUp(t, x, s, o = {}) { // голова над водой, тело под водой
  const yy = WL - 18 + Math.sin(t * 2.2) * 6 + 552 * s;
  const sw = o.swim ? Math.sin(t * 5) : 0;
  fig(x, yy, s, { ...SWIM, lwpx: 4, pose: { arm: [[-1.1 + sw * .5, -.8], [1.1 - sw * .5, .8]], leg: [[-.3 - sw * .3, .4], [.3 + sw * .3, .4]], head: o.tilt || 0 }, expr: o.expr || 'happy', look: o.look || [0, 0] });
  [0, 1, 2].forEach(q => { const k = ((t * .8 + q / 3) % 1); ell(x, WL + 4, 70 + k * 180, 10 + k * 18); st(4 * (1 - k), `rgba(255,255,255,${1 - k})`); });
}

// ---------- амёба крупно ----------
function amoebaBig(t, x, y, R, o = {}) {
  save(() => { ctx.translate(x, y); ctx.rotate(Math.sin(t * .4) * .2);
    const sh = a => R * (1 + .18 * Math.sin(a * 3 + t * 1.6) + .09 * Math.sin(a * 5 - t * 1.1) + .22 * Math.max(0, Math.sin(a - t * .5)) ** 6);
    if (o.glow) glowAt(0, 0, R * 2.2, o.glow);
    ctx.beginPath(); for (let a = 0; a <= TAU + .01; a += .05) { const r = sh(a); a ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(r, 0); } ctx.closePath();
    ctx.fillStyle = rg(-R * .3, -R * .3, R * .1, R * 1.3, ['rgba(255,225,240,.95)', 'rgba(230,140,190,.85)', 'rgba(160,60,120,.85)']); ctx.fill(); st(Math.max(3, R * .03), 'rgba(110,20,80,.9)');
    ctx.beginPath(); for (let a = 0; a <= TAU + .01; a += .05) { const r = sh(a) * .86; a ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(r, 0); } ctx.closePath(); st(Math.max(1.5, R * .012), 'rgba(255,255,255,.45)');
    const r = rng(17); for (let k = 0; k < 60; k++) { const a = r() * TAU, d = r() * R * .75; circ(Math.cos(a + t * .1) * d, Math.sin(a + t * .1) * d, R * (.01 + r() * .025)); ctx.fillStyle = 'rgba(110,30,80,.45)'; ctx.fill(); }
    for (let k = 0; k < 5; k++) { const a = r() * TAU, d = R * (.3 + r() * .4); circ(Math.cos(a) * d, Math.sin(a) * d, R * (.05 + r() * .05)); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill(); st(Math.max(1.5, R * .01), 'rgba(255,255,255,.6)'); }
    circ(R * .12, -R * .08, R * .26); ctx.fillStyle = rg(R * .08, -R * .12, 2, R * .3, ['#d070b0', '#8a2a70']); ctx.fill(); st(Math.max(2, R * .02), '#5a0a48'); circ(R * .12, -R * .08, R * .1); ctx.fillStyle = '#4a0a3a'; ctx.fill();
    // «пасть» — пищевая чаша (амёбостом)
    if (o.mouth) { const ma = t * .5; ctx.beginPath(); ctx.arc(Math.cos(ma) * R * .9, Math.sin(ma) * R * .9, R * .16, 0, TAU); ctx.fillStyle = 'rgba(90,10,60,.6)'; ctx.fill(); }
  });
}
function microField(t, cx, cy, R) {
  ctx.fillStyle = '#05080a'; ctx.fillRect(0, 0, W, H);
  save(() => { circ(cx, cy, R); ctx.clip();
    ctx.fillStyle = rg(cx - R * .2, cy - R * .2, 20, R * 1.1, ['#d8eee0', '#9cc8b8', '#3a6a60']); ctx.fillRect(0, 0, W, H);
    const r = rng(31); for (let k = 0; k < 120; k++) { const x = cx - R + r() * R * 2 + Math.sin(t * .5 + k) * 10, y = cy - R + r() * R * 2 + t * 6 % 40; circ(x, y, 1 + r() * 3); ctx.fillStyle = `rgba(60,90,70,${.2 + r() * .3})`; ctx.fill(); }
    // водоросли-бусины
    for (let c = 0; c < 5; c++) { const x0 = cx - R + r() * R * 2, y0 = cy - R + r() * R * 2, a = r() * TAU; save(() => { ctx.translate(x0, y0); ctx.rotate(a + Math.sin(t * .3 + c) * .1); for (let k = 0; k < 7; k++) { circ(k * 22, Math.sin(k + t) * 3, 10); fs('rgba(90,170,90,.7)', 2, 'rgba(30,90,40,.8)'); circ(k * 22 - 3, -3, 3); ctx.fillStyle = 'rgba(220,255,200,.6)'; ctx.fill(); } }); }
    // палочки-бактерии
    for (let k = 0; k < 26; k++) { const x = cx - R + r() * R * 2 + Math.sin(t * 2 + k) * 12, y = cy - R + r() * R * 2 + Math.cos(t * 1.7 + k) * 12; save(() => { ctx.translate(x, y); ctx.rotate(r() * PI + t * (r() - .5)); rr(-14, -5, 28, 10, 5); fs('rgba(120,90,160,.65)', 1.5, 'rgba(60,30,90,.8)'); }); }
    // жгутиковые формы амёбы
    for (let k = 0; k < 4; k++) { const x = cx - R * .8 + r() * R * 1.6 + Math.sin(t * 1.4 + k) * 40, y = cy - R * .8 + r() * R * 1.6 + Math.cos(t + k) * 40; save(() => { ctx.translate(x, y); ctx.rotate(t * 2 + k); ell(0, 0, 18, 11); fs('rgba(230,150,190,.8)', 2, 'rgba(120,30,80,.9)'); [-1, 1].forEach(d => { ctx.beginPath(); ctx.moveTo(-16, d * 3); ctx.quadraticCurveTo(-34, d * 10 + Math.sin(t * 12) * 6, -50, d * 4); st(2, 'rgba(120,30,80,.8)'); }); }); }
    ctx.fillStyle = rg(cx, cy, R * .7, R, ['rgba(0,0,0,0)', 'rgba(0,0,0,.6)']); ctx.fillRect(0, 0, W, H);
  });
  circ(cx, cy, R); st(18, '#1a1e22'); circ(cx, cy, R + 12); st(5, '#3a4048');
  // перекрестие и шкала
  ctx.beginPath(); ctx.moveTo(cx - R, cy); ctx.lineTo(cx + R, cy); ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy + R); st(1.5, 'rgba(0,0,0,.25)');
  for (let k = -10; k <= 10; k++) { ctx.beginPath(); ctx.moveTo(cx + k * R / 11, cy + R * .78); ctx.lineTo(cx + k * R / 11, cy + R * .78 - (k % 5 ? 10 : 22)); st(2, 'rgba(0,0,0,.45)'); }
  text('10 мкм', cx + R * .55, cy + R * .7, 24, 'rgba(0,0,0,.55)', { w: 800 });
}

// ---------- голова в разрезе (профиль) ----------
const NPATH = [[215, 912], [300, 892], [352, 858], [384, 822], [392, 798], [440, 776], [500, 748], [560, 712]];
function pathAt(u) { u = clamp(u) * (NPATH.length - 1); const i = Math.min(NPATH.length - 2, Math.floor(u)), f = u - i; return [lerp(NPATH[i][0], NPATH[i + 1][0], f), lerp(NPATH[i][1], NPATH[i + 1][1], f)]; }
function profileOutline() { ctx.beginPath(); ctx.moveTo(760, 1560); ctx.bezierCurveTo(780, 1300, 880, 1100, 860, 820); ctx.bezierCurveTo(840, 520, 640, 420, 500, 440); ctx.bezierCurveTo(340, 460, 280, 560, 270, 690); ctx.quadraticCurveTo(262, 740, 246, 778); ctx.quadraticCurveTo(200, 860, 186, 900); ctx.quadraticCurveTo(190, 924, 236, 930); ctx.quadraticCurveTo(232, 968, 246, 984); ctx.quadraticCurveTo(236, 1000, 256, 1012); ctx.quadraticCurveTo(238, 1030, 250, 1050); ctx.quadraticCurveTo(250, 1100, 290, 1124); ctx.quadraticCurveTo(360, 1150, 420, 1150); ctx.lineTo(440, 1560); ctx.closePath(); }
function headProfile(t, o = {}) {
  const sw = o.swell || 0, eat = o.eat || 0;
  // кожа
  profileOutline(); ctx.fillStyle = lg(200, 0, 880, 0, ['#f2c6a4', '#e0a882']); ctx.fill();
  // ухо
  ell(690, 900, 36, 60, .2); fs('#e6ae8a', 4, OL2); ell(690, 900, 18, 36, .2); st(3, 'rgba(120,60,40,.5)');
  // волосы
  ctx.beginPath(); ctx.moveTo(300, 560); ctx.bezierCurveTo(360, 440, 600, 400, 760, 520); ctx.bezierCurveTo(860, 600, 880, 760, 850, 860); ctx.quadraticCurveTo(800, 760, 760, 700); ctx.quadraticCurveTo(600, 520, 300, 560); ctx.closePath(); fs('#5a3a26', 4, OL2);
  // глаз, бровь, рот
  ell(306, 772, 18, 12); fs('#f6f1ea', 3, OL2); circ(296, 772, 7); ctx.fillStyle = '#4a6a5a'; ctx.fill(); ctx.beginPath(); ctx.moveTo(280, 738); ctx.quadraticCurveTo(310, 728, 340, 742); st(6, '#3a2418');
  ctx.beginPath(); ctx.moveTo(250, 1000); ctx.lineTo(300, 1004); st(4, 'rgba(120,40,40,.7)');
  // вырез: полость носа
  ctx.beginPath(); ctx.moveTo(214, 915); ctx.quadraticCurveTo(260, 940, 330, 945); ctx.lineTo(430, 940); ctx.quadraticCurveTo(450, 880, 420, 830); ctx.quadraticCurveTo(360, 812, 300, 830); ctx.quadraticCurveTo(250, 860, 214, 915); ctx.closePath(); ctx.fillStyle = '#b8485e'; ctx.fill(); st(4, OL2);
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(300 + k * 10, 850 + k * 28); ctx.quadraticCurveTo(370, 840 + k * 28, 420, 862 + k * 26); st(10, '#d8788a'); st(2, 'rgba(80,10,30,.6)'); }
  // череп + мозг
  save(() => { ctx.translate(570, 680); ctx.scale(1 + sw * .08, 1 + sw * .08);
    ctx.beginPath(); ctx.ellipse(0, 0, 250, 205, -.08, 0, TAU); ctx.fillStyle = '#efe6d6'; ctx.fill(); st(5, OL2);
    ctx.beginPath(); ctx.ellipse(0, 6, 222, 178, -.08, 0, TAU); ctx.fillStyle = sw > 0 ? `rgb(${242},${167 - sw * 60},${181 - sw * 70})` : '#f2a7b5'; ctx.fill(); st(4, '#a8506a');
    save(() => { ctx.beginPath(); ctx.ellipse(0, 6, 220, 176, -.08, 0, TAU); ctx.clip();
      const r = rng(41); for (let k = 0; k < 22; k++) { const x = -200 + r() * 400, y = -160 + r() * 330; ctx.beginPath(); ctx.moveTo(x, y); for (let q = 0; q < 4; q++) ctx.quadraticCurveTo(x + q * 26 + 13, y + (q % 2 ? 26 : -26), x + (q + 1) * 26, y); st(5, '#c46a84'); }
      ctx.beginPath(); ctx.moveTo(-120, 40); ctx.quadraticCurveTo(0, 10, 150, 70); st(6, '#a8506a');
      // мозжечок
      ell(150, 130, 80, 46); ctx.fillStyle = '#e48aa0'; ctx.fill(); for (let q = 0; q < 6; q++) { ctx.beginPath(); ctx.moveTo(80, 100 + q * 12); ctx.lineTo(220, 106 + q * 12); st(2.5, '#a8506a'); }
      // съеденные зоны
      if (eat > 0) { const r2 = rng(51); for (let k = 0; k < 16; k++) { const kk = clamp(eat * 1.6 - k * .06); if (kk <= 0) continue; const x = -110 + r2() * 160 - 20, y = 40 + r2() * 110 - 60, rad = (14 + r2() * 30) * kk; ctx.beginPath(); for (let a = 0; a <= TAU + .01; a += .3) { const rr0 = rad * (1 + .25 * Math.sin(a * 5 + k)); a ? ctx.lineTo(x + Math.cos(a) * rr0, y + Math.sin(a) * rr0) : ctx.moveTo(x + rr0, y); } ctx.closePath(); ctx.fillStyle = '#5a0a1a'; ctx.fill(); st(4, '#ff3b4b'); glowAt(x, y, rad * 2, 'rgba(255,40,60,.35)'); } }
      if (sw > 0) { ctx.fillStyle = `rgba(255,40,60,${.25 * sw * (.7 + .3 * Math.sin(t * 6))})`; ctx.fillRect(-300, -300, 600, 600); }
    });
  });
  // решётчатая пластина и обонятельная луковица
  for (let k = 0; k < 7; k++) { rr(330 + k * 16, 806 + k * 2, 10, 12, 2); ctx.fillStyle = '#efe6d6'; ctx.fill(); st(2, OL2); }
  ctx.beginPath(); ctx.moveTo(392, 798); ctx.quadraticCurveTo(440, 772, 500, 748); st(10, '#ffd27a'); st(2.5, '#8a6a20');
  ell(392, 796, 30, 14, -.4); fs('#ffd27a', 3, '#8a6a20');
  for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(360 + k * 12, 808); ctx.lineTo(352 + k * 14, 846); st(2.5, '#e8b850'); }
  if (o.labels) { const lk = o.labels; pillAt('НОС', 200, 1010, '#fff', lk); pillAt('ОБОНЯТЕЛЬНЫЙ НЕРВ', 370, 690 + 0, '#ffd27a', seg(lk, .3, 1)); pillAt('МОЗГ', 640, 560, '#ff8aa8', seg(lk, .6, 1)); }
}
function pillAt(label, x, y, col, k = 1) { if (k <= 0) return; save(() => { ctx.translate(x, y); ctx.scale(back(k), back(k)); const w = tw(label, 26, 800) + 34; rr(-w / 2, -22, w, 44, 22); ctx.fillStyle = 'rgba(10,8,12,.88)'; ctx.fill(); rr(-w / 2, -22, w, 44, 22); st(3, col); text(label, 0, 2, 26, col, { w: 800 }); }); }
function amoebaDot(t, x, y, s = 1) { glowAt(x, y, 60 * s, 'rgba(255,60,140,.6)'); save(() => { ctx.translate(x, y); ctx.beginPath(); for (let a = 0; a <= TAU + .01; a += .2) { const r = 16 * s * (1 + .25 * Math.sin(a * 3 + t * 6)); a ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(r, 0); } ctx.closePath(); fs('#ff7ab8', 3, '#6a0a40'); circ(3 * s, -2 * s, 5 * s); ctx.fillStyle = '#6a0a40'; ctx.fill(); }); }
function medBg(t, col = '#0a1820') {
  ctx.fillStyle = rg(540, 900, 50, 1200, ['#163040', col, '#03080c']); ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(120,200,255,.06)'; ctx.lineWidth = 1.5; for (let x = 0; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 0; y < H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  const sy = (t * 300) % (H + 200) - 100; ctx.fillStyle = lg(0, sy - 60, 0, sy + 60, ['rgba(120,220,255,0)', 'rgba(120,220,255,.12)', 'rgba(120,220,255,0)']); ctx.fillRect(0, sy - 60, W, 120);
}

// ================= СЦЕНЫ =================
function t0(t) { wheelScene(t, .25, P[0].e - .1, AM_END); }
function diveGuy(t, tRun, tJump, tIn, tDeep, s = 1.35) {
  const run = seg(t, tRun, tJump), jk = seg(t, tJump, tIn), deep = seg(t, tIn, tDeep);
  if (t < tJump) { const ws = Math.sin(t * 14) * (run > 0 ? 1 : 0), x = lerp(960, 760, eo(run));
    shadowE(x, 884, 90, .25); fig(x, 880, s, { ...SWIM, lwpx: 4, pose: run > 0 ? { arm: [[-.6 + ws * .7, -.4], [.6 - ws * .7, .4]], leg: [[ws * .5, .3], [-ws * .5, .3]], lean: -.15, head: -.05 } : { arm: [[-.15, .1], [.15, -.1]] }, expr: 'happy', look: [-1, 0] });
    return;
  }
  // дуга прыжка и вход в воду головой вниз
  let cx, cy, a;
  if (t < tIn) { const k = eio(jk); cx = lerp(760, 470, k); cy = lerp(880 - 300 * s, WL + 40, k) - Math.sin(k * PI) * 260; a = -PI * .95 * k; }
  else { const k = eo(deep); cx = lerp(470, 430, k); cy = lerp(WL + 40, 1380, k); a = -PI * .95 - .2 * k; }
  save(() => { ctx.translate(cx, cy); ctx.rotate(a); fig(0, 300 * s, s, { ...SWIM, lwpx: 4, pose: { arm: [[-2.9, 0], [2.9, 0]], leg: [[-.04, 0], [.04, 0]] }, expr: t > tIn ? 'closed' : 'happy' }); });
  if (t > tIn) bubbles(t, cx, cy + 120, 14, 3, 260, 60);
}
function t1(t) {
  const i = 1, tL = wt(i, 'ты просто'), tD = wt(i, 'через несколько'), tN = wt(i, 'тебя может');
  if (t < tL) {
    wheelScene(t, -10, -9, AM_END);
    capText('ВЫПАЛО:', 540, 470, 56, '#ffcf6b');
    tagF('АМЁБА, КОТОРАЯ ЕСТ МОЗГ', pk(t, i, 'которая', .3), C.red2, 1460);
    return;
  }
  const dark = seg(t, tD, tD + .6);
  lakeF(t, { amoebae: dark });
  diveGuy(t, tL - 1, tL, tL + .7, tD + .4);
  waterOver(t); splash(t, 470, tL + .7);
  if (dark > 0) { ctx.fillStyle = rg(540, 1100, 200, 1300, ['rgba(60,0,10,0)', `rgba(60,0,10,${.7 * dark})`]); ctx.fillRect(0, 0, W, H); }
  chipTop('+32° ЖАРКОЕ ЛЕТО', seg(t, tL, tL + .3), '#ffcf6b');
  if (t > tD) tagF('ЧЕРЕЗ НЕСКОЛЬКО ДНЕЙ', seg(t, tD, tD + .3), '#fff', 1420);
  if (t > tN) stamp(540, 520, '☠ 5 ДНЕЙ', C.red, seg(t, tN, tN + .35), -.1, 90);
}
function t2(t) {
  const i = 2, tJ = wt(i, 'прыгаешь'), tR = wt(i, 'разбега'), tW = wt(i, 'воду'), tN = wt(i, 'бьёт'), tL = wt(i, 'смеёшься'), tS = wt(i, 'плывёшь');
  lakeF(t, {});
  if (t < tL) diveGuy(t, tJ, tR + .25, tW + .1, tN + .2);
  else { const up = eo(seg(t, tL - .1, tL + .4)); save(() => { ctx.translate(0, (1 - up) * 300); swimmerUp(t, lerp(440, 300, eo(seg(t, tS, P[i].e + .4))), 1.35, { swim: t > tS, expr: 'happy', look: [-1, 0] }); }); }
  waterOver(t); splash(t, 470, tW + .1);
  if (t > tL) splash(t, 440, tL);
  // лупа: вода бьёт в нос
  const kz = seg(t, tN, tN + .3) * (1 - seg(t, tL - .1, tL + .2));
  if (kz > 0) save(() => { ctx.translate(300, 470); ctx.scale(back(kz), back(kz));
    circ(0, 0, 230); ctx.fillStyle = '#2a8aa0'; ctx.fill();
    save(() => { circ(0, 0, 222); ctx.clip(); ctx.fillStyle = lg(0, -230, 0, 230, ['#4ab8c8', '#1a6a80']); ctx.fillRect(-240, -240, 480, 480); bubbles(t, 0, 200, 10, 7, 200, 300, -230);
      save(() => { ctx.translate(30, 30); ctx.scale(2.6, 2.6); head({ ...SWIM, expr: 'pain' }, 1.8); });
      for (let q = 0; q < 6; q++) { const ph = (t * 1.6 + q / 6) % 1, x = lerp(-200, 22, ph), y = lerp(150 + q * 8, 92, ph); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 50, y + 12); st(9, 'rgba(220,250,255,.95)'); st(3, '#1a6a80'); }
      for (let q = 0; q < 3; q++) { const ph = (t * 1.2 + q / 3) % 1; amoebaDot(t, lerp(-160, 20, ph), lerp(140, 92, ph), .55); }
    });
    circ(0, 0, 230); st(14, '#2a2e36'); circ(0, 0, 240); st(4, '#5a6070'); ctx.save(); ctx.rotate(.8); rr(232, -20, 160, 40, 18); fs('#3a3e46', 4, OL2); ctx.restore();
  });
  chipTop('+32° ЖАРКОЕ ЛЕТО', 1, '#ffcf6b');
  if (t < tN) tagF('С РАЗБЕГА — В ВОДУ', pk(t, i, 'прыгаешь', .3), '#fff', 1420);
  else if (t < tL) tagF('ВОДА В НОС', seg(t, tN, tN + .3), C.red2, 1420);
  else tagF('ВСЁ ХОРОШО… ПОКА', seg(t, tL, tL + .3), '#fff', 1420);
}
function habitat(x, y, kind, k, hi, t) {
  if (k <= 0) return;
  save(() => { ctx.translate(x, y); ctx.scale(back(k) * (1 + hi * .06), back(k) * (1 + hi * .06)); ctx.globalAlpha = clamp(k * 2);
    rr(-150, -200, 300, 400, 22); ctx.fillStyle = '#10161a'; ctx.fill();
    save(() => { rr(-140, -190, 280, 300, 16); ctx.clip();
      if (kind === 'lake') { ctx.fillStyle = lg(0, -190, 0, -20, ['#4a9ad8', '#f0dca8']); ctx.fillRect(-150, -200, 300, 200); circ(70, -130, 30); ctx.fillStyle = '#fff2c0'; ctx.fill(); for (let q = 0; q < 8; q++) tree(-140 + q * 40, -30, 60 + (q % 3) * 14, '#2f6a44', '#245638'); ctx.fillStyle = lg(0, -30, 0, 110, ['#4ab0c8', '#1a5a70']); ctx.fillRect(-150, -30, 300, 150); for (let q = 0; q < 6; q++) { ctx.beginPath(); ctx.moveTo(-120 + q * 40 + Math.sin(t * 2 + q) * 6, 0 + q * 14); ctx.lineTo(-90 + q * 40, q * 14); st(3, 'rgba(255,255,255,.6)'); } }
      if (kind === 'pond') { ctx.fillStyle = '#6a9a4a'; ctx.fillRect(-150, -200, 300, 320); ell(0, 0, 130, 70); ctx.fillStyle = lg(0, -70, 0, 70, ['#4a7a5a', '#2a4a30']); ctx.fill(); st(4, '#2a3a20'); [[-60, -10], [40, 20], [10, -30]].forEach(([lx, ly], q) => { ctx.beginPath(); ctx.ellipse(lx, ly, 26, 14, 0, .3, TAU); ctx.lineTo(lx, ly); ctx.closePath(); fs('#5ab04a', 2.5, OL2); }); circ(50, -20, 10); ctx.fillStyle = '#ff8ab8'; ctx.fill(); reeds(-150, -60, 6, 3, t); }
      if (kind === 'pool') { tiles(-150, -200, 300, 320, 30, '#8ac8e0', '#7ab8d0', 'rgba(255,255,255,.4)'); rr(-120, -150, 240, 230, 10); ctx.fillStyle = lg(0, -150, 0, 80, ['rgba(110,170,100,.9)', 'rgba(60,110,70,.95)']); ctx.fill(); st(5, '#e8f0f4'); [-80, -50].forEach(lx => { ctx.beginPath(); ctx.moveTo(lx, -180); ctx.lineTo(lx, -100); st(6, '#c8d0d8'); }); for (let q = 0; q < 8; q++) { circ(-90 + (q * 37) % 180, -120 + (q * 53) % 180, 6 + q % 3 * 3); ctx.fillStyle = 'rgba(160,200,90,.6)'; ctx.fill(); } }
    });
    rr(-150, -200, 300, 400, 22); st(hi > 0 ? 7 : 4, hi > 0 ? '#ff6a72' : 'rgba(255,255,255,.4)');
    if (hi > 0) { ctx.shadowColor = '#ff3b4b'; ctx.shadowBlur = 30 * hi; rr(-150, -200, 300, 400, 22); st(4, '#ff6a72'); ctx.shadowBlur = 0; }
    text({ lake: 'ОЗЁРА', pond: 'ПРУДЫ', pool: 'БАССЕЙНЫ' }[kind], 0, 156, 40, '#fff', { f: 'Osw', w: 700 });
  });
}
function t3(t) {
  const i = 3, tA = wt(i, 'попала'), tLive = wt(i, 'она живёт'), tL = wt(i, 'озёрах'), tP = wt(i, 'прудах'), tB = wt(i, 'плохо');
  if (t < tLive) {
    microField(t, 540, 860, 500);
    const k = eo(seg(t, P[i].s, tA + .4));
    amoebaBig(t, 540 + Math.sin(t * .6) * 40, 860 + Math.cos(t * .5) * 30, lerp(40, 230, k), { glow: 'rgba(255,90,160,.25)', mouth: true });
    chipTop('МИКРОСКОП ×1000', 1, '#7affc4');
    capText('NAEGLERIA FOWLERI', 540, 1440, 70, '#ff8ab8', { glow: 'rgba(255,80,160,.5)' });
    tagF('КРОШЕЧНАЯ АМЁБА', pk(t, i, 'крошечная', .3), C.red2, 1720);
  } else {
    wheelBg(t, 'blue');
    // термометр
    save(() => { ctx.translate(540, 380); rr(-30, -150, 60, 240, 30); fs('#f4f4f4', 5, OL2); circ(0, 110, 52); fs('#ff3b4b', 5, OL2); const lv = eo(seg(t, tLive, tLive + 1)); rr(-14, 100 - 220 * lv, 28, 220 * lv, 14); ctx.fillStyle = '#ff3b4b'; ctx.fill(); for (let q = 0; q < 6; q++) { ctx.beginPath(); ctx.moveTo(30, -120 + q * 36); ctx.lineTo(50, -120 + q * 36); st(4, '#ddd'); } });
    capText('+25…+46°', 830, 380, 80, '#ff8a6a'); capText('ТЁПЛАЯ', 250, 330, 64, '#fff'); capText('ПРЕСНАЯ', 250, 410, 64, '#7ad8ff');
    habitat(200, 900, 'lake', seg(t, tL - .1, tL + .3), pk(t, i, 'озёрах', .5) * (t < tP ? 1 : 0), t);
    habitat(540, 900, 'pond', seg(t, tP - .1, tP + .3), t > tP && t < tB ? 1 : 0, t);
    habitat(880, 900, 'pool', seg(t, tB - .1, tB + .3), t > tB ? 1 : 0, t);
    chipTop('ГДЕ ЖИВЁТ', 1, '#7affc4');
    if (t > tB) tagF('ПЛОХО ОЧИЩЕННЫЕ', seg(t, tB + .3, tB + .6), C.red2, 1240);
  }
}
function t4(t) {
  const i = 4, tCr = wt(i, 'ползёт'), tBr = wt(i, 'прямо в мозг'), tE = wt(i, 'начинает');
  medBg(t);
  const z = eo(seg(t, P[i].s, P[i].s + 1));
  save(() => { ctx.translate(520, 860); ctx.scale(lerp(1.08, 1.22, z), lerp(1.08, 1.22, z)); ctx.translate(-520, -860);
    headProfile(t, { eat: seg(t, tE, P[i].e + .5), labels: seg(t, P[i].s + .2, tCr + .4) });
    const u = t < tCr ? .02 + .03 * Math.sin(t * 4) ** 2 : eio(seg(t, tCr, tBr + .3));
    // след по нерву
    if (u > .05) { ctx.beginPath(); for (let q = 0; q <= 40; q++) { const [x, y] = pathAt(u * q / 40); q ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.setLineDash([10, 10]); ctx.lineDashOffset = -t * 40; st(5, '#ff5aa8'); ctx.setLineDash([]); }
    const [ax, ay] = pathAt(u); amoebaDot(t, ax, ay, 1.2);
    if (t > tE) { const r = rng(9); for (let q = 0; q < 4; q++) { const k = seg(t, tE + q * .25, tE + q * .25 + .6); if (k > 0) amoebaDot(t, 480 + r() * 120, 660 + r() * 100, .9 * k); } }
  });
  chipTop('ПУТЬ В МОЗГ', 1, '#ff8ab8');
  if (t < tCr) tagF('НЕ ОСТАЁТСЯ В НОСУ', pk(t, i, 'не остаётся', .3), '#fff', 1420);
  else if (t < tE) tagF('ПО НЕРВУ ЗАПАХА — В МОЗГ', seg(t, tCr, tCr + .3), C.red2, 1420);
  else tagF('И ЕСТ ЕГО', seg(t, tE, tE + .3), C.red2, 1420);
}
function pulseRings(x, y, d, k, col = '255,59,59') { if (k <= 0) return; save(() => { ctx.translate(x, y); for (let q = 0; q < 3; q++) { ctx.beginPath(); ctx.arc(0, 0, 30 + q * 22, d > 0 ? -.7 : PI - .7, d > 0 ? .7 : PI + .7); st(7, `rgba(${col},${(.9 - q * .25) * k})`); } }); }
function t5(t) {
  const i = 5, tH = wt(i, 'головная'), tT = wt(i, 'температура'), tN = wt(i, 'тошнит'), tC = wt(i, 'похоже'), tS = wt(i, 'ложишься');
  const sleep = seg(t, tS, tS + .6);
  if (sleep <= 0) {
    bedroom(t, 1);
    const s = 2.0, fx = 540, fy = 1760, hold = seg(t, tH, tH + .4);
    shadowE(fx, fy + 10, 140);
    save(() => { if (t > tN && t < tC) shake(t, .15, 6); fig(fx, fy, s, { ...PJ, lwpx: 4, pose: { arm: [[-.15 - 2.6 * hold, -1.6 * hold], [.15 + 2.6 * hold, 1.6 * hold]], head: Math.sin(t * 3) * .04 * hold }, expr: t > tH ? 'pain' : 'tired', sweat: t > tT, pale: t > tN }); });
    const hy = fy - 552 * s;
    if (t > tH) { const pk2 = .6 + .4 * Math.sin(t * 9); pulseRings(fx - 130, hy - 20, -1, pk2); pulseRings(fx + 130, hy - 20, 1, pk2); }
    if (t > tN && t < tC + .5) { save(() => { ctx.globalAlpha = .35; ell(fx, hy + 20 * s, 44 * s, 40 * s); ctx.fillStyle = '#8ac04a'; ctx.fill(); }); for (let q = 0; q < 3; q++) { const a = t * 3 + q * 2.1; circ(fx + Math.cos(a) * 160, hy - 140 + Math.sin(a) * 30, 12); st(5, '#8ac04a'); } }
    // термометр
    const kt = seg(t, tT, tT + .3);
    if (kt > 0) save(() => { ctx.translate(880, 520); ctx.scale(back(kt), back(kt)); ctx.rotate(.15); rr(-60, -200, 120, 380, 30); fs('#f4f4f4', 5, OL2); rr(-42, -150, 84, 70, 10); ctx.fillStyle = '#0a1a10'; ctx.fill(); text((36.6 + 3 * eo(seg(t, tT, tT + 1.2))).toFixed(1) + '°', 0, -114, 34, '#ff5a64', { f: 'Russo', w: 400 }); rr(-12, -60, 24, 200, 12); ctx.fillStyle = '#ddd'; ctx.fill(); const lv = eo(seg(t, tT, tT + 1.2)); rr(-12, 140 - (100 + 100 * lv), 24, 100 + 100 * lv, 12); ctx.fillStyle = '#ff3b4b'; ctx.fill(); circ(0, 150, 30); fs('#ff3b4b', 4, OL2); });
    // кружка чая
    save(() => { ctx.translate(200, 1110); rr(-34, -40, 68, 70, 10); fs('#e8e0d0', 4, OL2); ctx.beginPath(); ctx.arc(38, -6, 18, -PI / 2, PI / 2); st(6, OL2); for (let q = 0; q < 3; q++) { ctx.beginPath(); ctx.moveTo(-16 + q * 16, -50); ctx.bezierCurveTo(-26 + q * 16, -80 - Math.sin(t * 3 + q) * 10, -6 + q * 16, -100, -16 + q * 16, -130); st(4, 'rgba(255,255,255,.5)'); } });
  } else {
    ward(t, .0); ctx.fillStyle = 'rgba(10,14,40,.55)'; ctx.fillRect(0, 0, W, H);
    bigBed(560, 1350, 1.05);
    fig(900, 1290, 1.45, { ...PJ, lwpx: 4, fall: 1, pose: { arm: [[-.2, 0], [.2, 0]] }, expr: 'closed', pale: true, sweat: true });
    for (let q = 0; q < 3; q++) { const k = ((t * .6 + q / 3) % 1); text('Z', 560 + q * 50 + k * 40, 1000 - k * 200 - q * 40, 50 + q * 14, `rgba(200,210,255,${1 - k})`, { f: 'Russo', w: 400 }); }
  }
  chipTop('ДЕНЬ 5', 1);
  if (t < tT) tagF('СИЛЬНАЯ ГОЛОВНАЯ БОЛЬ', pk(t, i, 'головная', .3), C.red2, 300);
  else if (t < tN) tagF('ТЕМПЕРАТУРА', seg(t, tT, tT + .3), C.red2, 300);
  else if (t < tC) tagF('ТОШНИТ', seg(t, tN, tN + .3), C.red2, 300);
  else tagF('«ПРОСТО ПРОСТУДА»', seg(t, tC, tC + .3), '#fff', 300);
}
function t6(t) {
  const i = 6, tNk = wt(i, 'шея'), tW = wt(i, 'путаешь'), tF = wt(i, 'не узнаёшь'), tH = wt(i, 'видишь'), tM = wt(i, 'мозг отекает'), tSk = wt(i, 'давит');
  if (t < tM) {
    const hal = seg(t, tH, tH + .5);
    bedroom(t, 0);
    if (hal > 0) { save(() => { ctx.globalAlpha = .3 * hal; ctx.translate(Math.sin(t * 7) * 18, 0); bedroom(t, 0); }); ctx.fillStyle = `rgba(120,40,160,${.25 * hal})`; ctx.fillRect(0, 0, W, H); }
    const s = 2.0, fx = lerp(540, 720, eo(seg(t, tF - .4, tF + .2))), fy = 1760, hy = fy - 552 * s;
    shadowE(fx, fy + 10, 140);
    fig(fx, fy, s, { ...PJ, lwpx: 4, pose: { arm: [[-.3, -.4], [.3, .4]], head: 0 }, expr: t > tH ? 'scared' : 'tired', look: t > tF ? [-1, 0] : [0, 0], pale: true, sweat: true });
    if (t > tNk) { const k = seg(t, tNk, tNk + .3); save(() => { ctx.globalAlpha = .55 * k * (.8 + .2 * Math.sin(t * 8)); ctx.fillStyle = rg(fx, fy - 505 * s, 4, 80 * s, ['rgba(255,40,40,.95)', 'rgba(255,40,40,0)']); ell(fx, fy - 505 * s, 70 * s, 34 * s); ctx.fill(); }); }
    // путаница слов
    if (t > tW) { const k = seg(t, tW, tW + .3); save(() => { ctx.translate(fx + 40, hy - 250); ctx.scale(back(k), back(k)); rr(-230, -60, 460, 120, 40); fs('#fff', 5, OL2); ctx.beginPath(); ctx.moveTo(-40, 58); ctx.lineTo(-70, 110); ctx.lineTo(10, 58); fs('#fff', 0); text('МА… КТО… ЛОЖКА?', 0, 4, 40, '#1a1418', { f: 'Osw', w: 700, rot: Math.sin(t * 5) * .04 }); }); }
    // мама, которую не узнаёт
    const km = seg(t, tF - .4, tF + .2);
    if (km > 0) { fig(lerp(-200, 230, eo(km)), 1780, 1.85, { ...MOM, lwpx: 4, pose: { arm: [[-.2, .1], [1.2, .6]], head: .05 }, expr: 'scared', look: [1, 0] }); if (t > tF) { const k = seg(t, tF, tF + .3); save(() => { ctx.translate(fx, hy - 150); ctx.scale(back(k), back(k)); text('?', 0, 0, 160, '#ffcf6b', { f: 'Russo', w: 400, lw: 12, stroke: OL2 }); }); } }
    // галлюцинации
    if (hal > 0) { const r = rng(61); for (let q = 0; q < 9; q++) { let x = 100 + r() * 880, y = 260 + r() * 900; if (Math.abs(x - fx) < 220 && Math.abs(y - hy) < 260) x = x < fx ? x - 260 : x + 260; const s2 = (.6 + r() * .8) * hal; save(() => { ctx.translate(x + Math.sin(t * 2 + q) * 30, y + Math.cos(t * 1.6 + q) * 20); ctx.rotate(t * (r() - .5)); ctx.scale(s2, s2); ctx.globalAlpha = .75;
      if (q % 3 === 0) { ell(0, 0, 60, 34); fs('#f6f1ea', 4, '#6a2a8a'); circ(0, 0, 20); ctx.fillStyle = '#8a2aa0'; ctx.fill(); circ(0, 0, 8); ctx.fillStyle = '#111'; ctx.fill(); }
      else if (q % 3 === 1) { ctx.beginPath(); for (let a = 0; a < 14; a += .2) ctx.lineTo(Math.cos(a) * a * 5, Math.sin(a) * a * 5); st(6, '#c07aff'); }
      else { ell(0, -10, 50, 40); fs('rgba(160,90,255,.6)', 3, '#6a2a8a'); for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-40 + k * 20, 20); ctx.quadraticCurveTo(-46 + k * 20 + Math.sin(t * 5 + k) * 10, 60, -40 + k * 20, 100); st(4, '#a070ff'); } } }); } }
  } else {
    medBg(t, '#1a0a14');
    const sw = eo(seg(t, tM, tM + 1.2));
    save(() => { ctx.translate(520, 860); ctx.scale(1.15, 1.15); ctx.translate(-520, -860); headProfile(t, { swell: sw, eat: 1 });
      if (t > tSk) { const k = seg(t, tSk, tSk + .4); for (let q = 0; q < 8; q++) { const a = -PI + q * PI / 7 - .1; const x = 570 + Math.cos(a) * 270, y = 680 + Math.sin(a) * 225; save(() => { ctx.translate(x, y); ctx.rotate(a); ctx.scale(k, k); ctx.beginPath(); ctx.moveTo(-10, -14); ctx.lineTo(30, 0); ctx.lineTo(-10, 14); ctx.closePath(); fs(C.red, 3, OL2); }); } }
    });
    // манометр давления
    save(() => { ctx.translate(880, 1300); circ(0, 0, 110); fs('#1a1e24', 6, '#8a93a3'); for (let q = 0; q <= 10; q++) { const a = PI * .8 + q / 10 * PI * 1.4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 84, Math.sin(a) * 84); ctx.lineTo(Math.cos(a) * 98, Math.sin(a) * 98); st(4, q > 7 ? C.red : '#ddd'); } const a = PI * .8 + (.2 + .75 * sw + .03 * Math.sin(t * 20) * sw) * PI * 1.4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 86, Math.sin(a) * 86); st(7, C.red); circ(0, 0, 12); fs('#ddd', 3, OL2); text('ДАВЛЕНИЕ', 0, 60, 22, '#ddd', { w: 800 }); });
  }
  chipTop('ДЕНЬ 7', 1);
  if (t < tW) tagF('ШЕЯ НЕ ГНЁТСЯ', pk(t, i, 'шея', .3), C.red2, 300);
  else if (t < tF) tagF('ПУТАЕШЬ СЛОВА', seg(t, tW, tW + .3), C.red2, 300);
  else if (t < tH) tagF('НЕ УЗНАЁШЬ БЛИЗКИХ', seg(t, tF, tF + .3), C.red2, 300);
  else if (t < tM) tagF('ГАЛЛЮЦИНАЦИИ', seg(t, tH, tH + .3), '#a070ff', 300);
  else tagF('ОТЁК МОЗГА', seg(t, tM, tM + .3), C.red2, 1700);
}
function t7(t) {
  const i = 7, tSz = wt(i, 'судороги'), tK = wt(i, 'кома'), tFast = wt(i, 'всё происходит'), tDoc = wt(i, 'врачи');
  const coma = seg(t, tK, tK + .6), seiz = t > tSz && t < tK + .2 ? 1 : 0;
  window.__clock = t > tFast ? 4 : .3; ward(t, .1 + coma * .35);
  bigBed(600, 1350, 1.05);
  save(() => { if (seiz) shake(t, .9, 12); fig(940, 1290, 1.45, { ...PJ, lwpx: 4, fall: 1, pose: { arm: [[-.2 - seiz * Math.sin(t * 40) * .4, 0], [.2 + seiz * Math.sin(t * 37) * .4, 0]], leg: [[-.05, seiz * Math.sin(t * 33) * .3], [.05, 0]] }, expr: coma > .5 ? 'closed' : 'pain', pale: true }); });
  // монитор
  save(() => { ctx.translate(860, 620); rr(-170, -130, 340, 250, 14); fs('#20262e', 4, OL2); rr(-152, -112, 304, 214, 6); ctx.fillStyle = '#050a08'; ctx.fill();
    ctx.beginPath(); for (let x = 0; x < 290; x++) { const sp = coma > .5 ? .8 : 2.6; const ph = ((x / 290 * 3 - t * sp) % 1 + 1) % 1; let y = ph > .45 && ph < .5 ? -50 : ph > .5 && ph < .55 ? 30 : 0; if (seiz) y += Math.sin(x * .7 + t * 50) * 18; x ? ctx.lineTo(-145 + x, -10 + y) : ctx.moveTo(-145, -10 + y); } st(3, coma > .5 ? '#ffcf6b' : '#ff5a64');
    text(coma > .5 ? 'GCS 3' : (seiz ? '162' : '118'), 90, 70, 38, coma > .5 ? '#ffcf6b' : '#ff5a64', { f: 'Russo', w: 400 }); });
  // врачи в замешательстве
  const kd = seg(t, tDoc - .5, tDoc + .1);
  if (kd > 0) { const dx = lerp(1250, 880, eo(kd)); fig(dx, 1800, 1.9, { ...DOC, lwpx: 4, pose: { arm: [[-1.4, -.9], [.2, -.1]], head: .08 * Math.sin(t * 3) }, expr: 'scared', look: [-1, 0] });
    save(() => { ctx.translate(dx - 90, 1190); ctx.rotate(.2); rr(-46, -60, 92, 120, 8); fs('#c8a070', 4, OL2); rr(-38, -46, 76, 98, 4); ctx.fillStyle = '#fff'; ctx.fill(); for (let q = 0; q < 5; q++) { ctx.beginPath(); ctx.moveTo(-28, -30 + q * 18); ctx.lineTo(28, -30 + q * 18); st(3, '#9aa'); } });
    if (t > tDoc + .3) [0, 1, 2].forEach(q => { const k = seg(t, tDoc + .3 + q * .2, tDoc + .6 + q * .2); if (k > 0) save(() => { ctx.translate(760 + q * 100, 640 - q * 60); ctx.scale(back(k), back(k)); text('?', 0, 0, 120, '#ffcf6b', { f: 'Russo', w: 400, lw: 10, stroke: OL2 }); }); }); }
  if (coma > 0) { ctx.fillStyle = `rgba(0,0,0,${.25 * coma})`; ctx.fillRect(0, 0, W, H); }
  chipTop(coma > .3 ? 'КОМА' : 'СУДОРОГИ', 1, C.red);
  if (t > tFast && t < tDoc) tagF('ВСЕГО ЗА НЕСКОЛЬКО ДНЕЙ', seg(t, tFast, tFast + .3), '#fff', 1720);
  else if (t > tDoc) tagF('ДИАГНОЗ — СЛИШКОМ ПОЗДНО', seg(t, tDoc, tDoc + .3), C.red2, 1720);
}
function personIcon(x, y, s, col, glow) { save(() => { ctx.translate(x, y); ctx.scale(s, s); if (glow) glowAt(0, 0, 70, glow); circ(0, -26, 14); ctx.fillStyle = col; ctx.fill(); rr(-20, -8, 40, 42, [16, 16, 4, 4]); ctx.fillStyle = col; ctx.fill(); }); }
function t8(t) {
  const i = 8, tU = wt(i, 'выживают'), tN = wt(i, 'девяноста'), tD = wt(i, 'погибают');
  medBg(t, '#1a0a10');
  const surv = [13, 56, 88]; const die = seg(t, tU, tN + .6);
  for (let k = 0; k < 100; k++) { const cx = 135 + (k % 10) * 90, cy = 300 + Math.floor(k / 10) * 100; const isS = surv.includes(k); const order = (k * 37) % 100 / 100; const d = !isS && die > order;
    const pop = seg(t, P[i].s + k * .008, P[i].s + k * .008 + .2);
    if (pop <= 0) continue; personIcon(cx, cy, back(pop) * (isS && t > tU ? 1.2 : 1), d ? '#5a1a22' : isS && t > tU ? '#7affc4' : '#cfd6de', isS && t > tU ? 'rgba(120,255,200,.45)' : null);
    if (d) text('✕', cx, cy - 4, 30, '#ff3b4b', { w: 900 }); }
  const n = Math.round(97 * eo(seg(t, tN - .3, tN + 1)));
  if (t > tN - .3) capText(n + '%', 540, 1400, 200, C.red, { glow: 'rgba(255,40,60,.6)' });
  chipTop('ИЗ 100 ЗАРАЗИВШИХСЯ', 1, '#fff');
  if (t < tN) tagF('ВЫЖИВАЮТ ЕДИНИЦЫ', pk(t, i, 'выживают', .3), C.red2, 1720);
  else tagF('ПОГИБАЮТ', seg(t, tD, tD + .3), C.red2, 1720);
}
function glassIcon(t) { save(() => { ctx.beginPath(); ctx.moveTo(-90, -150); ctx.lineTo(90, -150); ctx.lineTo(70, 150); ctx.lineTo(-70, 150); ctx.closePath(); ctx.fillStyle = 'rgba(220,240,255,.25)'; ctx.fill(); st(6, '#e8f4ff');
  ctx.beginPath(); ctx.moveTo(-82, -70 + Math.sin(t * 3) * 4); ctx.quadraticCurveTo(0, -60 - Math.sin(t * 3) * 6, 82, -70 + Math.sin(t * 3) * 4); ctx.lineTo(70, 146); ctx.lineTo(-70, 146); ctx.closePath(); ctx.fillStyle = 'rgba(90,180,230,.65)'; ctx.fill();
  bubbles(t, 0, 140, 8, 5, 120, 100, -60); ctx.beginPath(); ctx.moveTo(-60, -130); ctx.lineTo(-46, 120); st(8, 'rgba(255,255,255,.5)'); }); }
function t9(t) {
  const i = 9, tDr = wt(i, 'можно'), tK = wt(i, 'убивает'), tN = wt(i, 'попадает');
  wheelBg(t, 'blue');
  capText('ПОВОРОТ', 540, 220, 120, '#ffcf6b', { glow: 'rgba(255,200,100,.5)' });
  const kl = seg(t, P[i].s + .3, P[i].s + .7), kr = seg(t, tK - .2, tK + .2);
  if (kl > 0) save(() => { ctx.translate(290, 860); ctx.scale(back(kl), back(kl)); rr(-230, -380, 460, 720, 30); fs('rgba(8,20,30,.85)', 5, '#7affc4'); glassIcon(t); text('ПИТЬ', 0, 260, 64, '#7affc4', { f: 'Osw', w: 700 }); });
  check(290, 500, 1, '#2ec27e', seg(t, tDr, tDr + .3));
  if (kr > 0) save(() => { ctx.translate(790, 860); ctx.scale(back(kr), back(kr)); rr(-230, -380, 460, 720, 30); fs('rgba(30,8,14,.85)', 5, '#ff5a64');
    save(() => { ctx.translate(0, -40); ctx.scale(2.4, 2.4); head({ ...GUYM, expr: 'pain' }, 2); });
    for (let q = 0; q < 5; q++) { const ph = (t * 1.5 + q / 5) % 1; const x = lerp(-200, 0, ph), y = lerp(-80 + q * 20, 14, ph); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 50, y + 4); st(10, 'rgba(120,200,255,.95)'); }
    text('В НОС', 0, 260, 64, '#ff5a64', { f: 'Osw', w: 700 }); });
  if (t > tN) save(() => { const k = seg(t, tN, tN + .3); ctx.translate(790, 500); ctx.scale(back(k), back(k)); circ(0, 0, 66); fs(C.red2, 6, '#fff'); text('☠', 0, 4, 76, '#fff', { f: 'DejaVu Sans', w: 400 }); });
  if (t < tK) tagF('ЭТУ ВОДУ МОЖНО ПИТЬ', seg(t, tDr, tDr + .3), '#2ec27e', 1400);
  else tagF('УБИВАЕТ ТОЛЬКО ЧЕРЕЗ НОС', seg(t, tK, tK + .3), C.red2, 1400);
}
function noseClip(x, y, s) { save(() => { ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-12, -6); ctx.quadraticCurveTo(0, -26, 12, -6); st(4, '#2a6ad8'); rr(-16, -8, 10, 18, 4); fs('#3a8aff', 2, OL2); rr(6, -8, 10, 18, 4); fs('#3a8aff', 2, OL2); }); }
function t10(t) {
  const i = 10, tH = wt(i, 'держи'), tC = wt(i, 'зажимай'), tQ = wt(i, 'ты бы'), tNext = wt(i, 'какую');
  if (t < tNext) {
    lakeF(t, { amoebae: .4 });
    // табличка на пирсе
    save(() => { ctx.translate(880, 640); rr(-10, 0, 20, 240, 4); fs('#6a4a30', 3, OL2); rr(-150, -150, 300, 170, 14); fs('#f4efe4', 5, OL2); rr(-140, -140, 280, 150, 10); st(5, C.red2);
      save(() => { ctx.translate(-50, -66); ctx.rotate(.6); ell(0, 0, 50, 14); ctx.fillStyle = '#1a1418'; ctx.fill(); circ(46, -6, 12); ctx.fill(); }); ctx.beginPath(); ctx.moveTo(-110, -20); ctx.quadraticCurveTo(-60, -40, 0, -20); st(5, '#3a8ad8');
      ctx.beginPath(); ctx.moveTo(-120, -130); ctx.lineTo(20, 0); st(10, C.red2); text('НЕ НЫРЯЙ', 70, -66, 34, '#1a1418', { f: 'Osw', w: 700 }); });
    const clip = seg(t, tC, tC + .3);
    const s = 1.35, x = 420;
    swimmerUp(t, x, s, { expr: 'happy', swim: false });
    const hy = WL - 18 + Math.sin(t * 2.2) * 6 - 0;
    if (clip > 0) noseClip(x - 2 * s, hy + 22 * s, s * back(clip));
    waterOver(t);
    if (t > tH && t < tC) { save(() => { ctx.translate(x + 190, hy - 60); ctx.beginPath(); ctx.moveTo(0, 80); ctx.lineTo(0, -40); st(12, '#7affc4'); ctx.beginPath(); ctx.moveTo(-30, -10); ctx.lineTo(0, -50); ctx.lineTo(30, -10); st(12, '#7affc4'); }); }
    if (clip > 0) save(() => { ctx.translate(250, 420); ctx.scale(back(clip), back(clip)); circ(0, 0, 170); fs('#2a7a90', 10, '#2a2e36'); save(() => { circ(0, 0, 160); ctx.clip(); ctx.scale(2.4, 2.4); ctx.translate(0, -8); head({ ...SWIM, expr: 'happy' }, 1.6); noseClip(-1, 22, 1.3); }); });
    chipTop('КАК ЗАЩИТИТЬСЯ', 1, '#7affc4');
    if (t < tH) tagF('НЕ НЫРЯЙ С ГОЛОВОЙ', pk(t, i, 'не ныряй', .3), C.red2, 1420);
    else if (t < tC) tagF('ГОЛОВА НАД ВОДОЙ', seg(t, tH, tH + .3), '#2ec27e', 1420);
    else if (t < tQ) tagF('ЗАЖИМ ДЛЯ НОСА', seg(t, tC, tC + .3), '#2ec27e', 1420);
    else tagF('ТЫ БЫ СТАЛ ТУТ КУПАТЬСЯ?', seg(t, tQ, tQ + .3), C.red2, 1420);
  } else {
    wheelScene(t, tNext, P[i].e, 20, { mystery: true });
    tagF('ПИШИ В КОММЕНТАРИЯХ', pk(t, i, 'пиши', .3), C.red2, 1460);
  }
}
