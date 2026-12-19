// ---------- «Колесо болезней» — Столбняк, v2: полноэкранные детальные сцены ----------
const GUYM = { hair: 'guy', hairCol: '#5a3a26', shirt: '#3d5a78', sleeve: '#3d5a78', pants: '#2c3650', belt: '#1e1e24', shoe: '#e8e4dc', eye: '#4a6a5a' };
const PJ = { ...GUYM, shirt: '#b9c7d6', sleeve: '#b9c7d6', pants: '#b9c7d6', belt: '#9aa8b8' };
const TET_END = 32;
const LETH = { plague: 4, rabies: 5, botulism: 4, insomnia: 5, cholera: 3, tetanus: 4, amoeba: 5, anthrax: 4, ebola: 5 };
const NUM = { plague: 17, rabies: 99, botulism: 41, insomnia: 66, cholera: 23, tetanus: 38, amoeba: 97, anthrax: 52, ebola: 88 };
const CARDBG = { plague: ['#3a1420', '#12060a'], rabies: ['#3a2010', '#140a06'], botulism: ['#2a2e18', '#0c0e06'], insomnia: ['#24183a', '#0a0614'], cholera: ['#123030', '#061212'], tetanus: ['#3a2414', '#120a06'], amoeba: ['#341434', '#100610'], anthrax: ['#1e1a3a', '#080614'], ebola: ['#3a0e1e', '#12040a'] };
function capText(s, x, y, size, fill, o = {}) { text(s, x, y, size, fill, { f: 'Osw', w: o.w || 700, lw: o.lw ?? size * .16, stroke: o.stroke || '#0a0608', glow: o.glow, align: o.align }); }
function shadowE(x, y, w, a = .35) { ell(x, y, w, w * .18); ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.fill(); }
function glowAt(x, y, r, col) { ctx.fillStyle = rg(x, y, 2, r, [col, 'rgba(0,0,0,0)']); ctx.fillRect(x - r, y - r, r * 2, r * 2); }
function dust(t, seed = 1, n = 40, col = '255,240,210') { const r = rng(seed); for (let i = 0; i < n; i++) { const x = (r() * W + Math.sin(t * .4 + i) * 30), y = (r() * H - t * (8 + r() * 14)) % H; circ(x, y < 0 ? y + H : y, 1 + r() * 2.5); ctx.fillStyle = `rgba(${col},${.08 + .18 * Math.abs(Math.sin(t + i))})`; ctx.fill(); } }
function vign(a = .6) { ctx.fillStyle = rg(540, 900, 420, 1350, ['rgba(0,0,0,0)', `rgba(0,0,0,${a})`]); ctx.fillRect(0, 0, W, H); }
function tagF(label, k = 1, col = C.red2, y = 1420) { tag(label, k, col, y); }
function chipTop(label, k = 1, col = C.red) { if (k <= 0) return; save(() => { ctx.globalAlpha = clamp(k * 2); ctx.translate(540, 150); ctx.scale(back(k), back(k)); const w = tw(label, 40, 800) + 70; rr(-w / 2, -38, w, 76, 38); ctx.fillStyle = 'rgba(10,8,12,.85)'; ctx.fill(); rr(-w / 2, -38, w, 76, 38); st(4, col); text(label, 0, 2, 40, '#fff', { w: 800 }); }); }
function shake(t, k, a = 14) { if (k > 0) ctx.translate(Math.sin(t * 90) * a * k, Math.cos(t * 77) * a * k); }

// ================= КОЛЕСО (имба) =================
const ACW = 330, ACH = 480, ACS = 370, ACY = 1000;
function hexGrid(t, col) { ctx.strokeStyle = col; ctx.lineWidth = 1.5; const s = 60, h = s * Math.sqrt(3); for (let y = -1; y < H / h + 1; y++) for (let x = -1; x < W / (s * 3) + 1; x++) { const cx = x * s * 3 + (y % 2) * s * 1.5, cy = y * h / 2 + (t * 10 % h); ctx.beginPath(); for (let k = 0; k <= 6; k++) { const a = k * PI / 3; k ? ctx.lineTo(cx + Math.cos(a) * s * .55, cy + Math.sin(a) * s * .55) : ctx.moveTo(cx + s * .55, cy); } ctx.stroke(); } }
function wheelBg(t, theme = 'red') {
  const c = theme === 'red' ? ['#4a0a14', '#22040a', '#0a0205'] : ['#1a1030', '#0c0818', '#04020a'];
  ctx.fillStyle = rg(540, 1000, 50, 1300, c); ctx.fillRect(0, 0, W, H);
  hexGrid(t, theme === 'red' ? 'rgba(255,80,90,.07)' : 'rgba(150,120,255,.07)');
  save(() => { ctx.translate(540, 1000); ctx.rotate(t * .08); for (let k = 0; k < 16; k++) { ctx.rotate(TAU / 16); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-90, -1500); ctx.lineTo(90, -1500); ctx.closePath(); ctx.fillStyle = theme === 'red' ? 'rgba(255,60,70,.03)' : 'rgba(150,110,255,.03)'; ctx.fill(); } });
  // биохазард-эмблема на фоне
  save(() => { ctx.translate(540, 1000); ctx.rotate(-t * .05); ctx.globalAlpha = .06; text('☣', 0, 0, 900, theme === 'red' ? '#ff5060' : '#a080ff', { f: 'DejaVu Sans', w: 400 }); });
  // летящие споры
  const r = rng(5); for (let i = 0; i < 36; i++) { const x = (r() * W + t * (20 + r() * 30)) % (W + 40) - 20, y = r() * H + Math.sin(t + i) * 20, s = 2 + r() * 6; glowAt(x, y, s * 4, theme === 'red' ? 'rgba(255,90,90,.25)' : 'rgba(160,140,255,.25)'); circ(x, y, s * .6); ctx.fillStyle = 'rgba(255,220,220,.6)'; ctx.fill(); }
  // туман снизу
  ctx.fillStyle = lg(0, 1350, 0, H, ['rgba(0,0,0,0)', 'rgba(0,0,0,.75)']); ctx.fillRect(0, 1350, W, H - 1350);
  vign(.55);
}
function banner(t, small, big, col = C.red) {
  save(() => {
    ctx.translate(540, 0);
    // пластина
    ctx.beginPath(); ctx.moveTo(-500, 60); ctx.lineTo(500, 60); ctx.lineTo(460, 330); ctx.lineTo(-460, 330); ctx.closePath();
    ctx.fillStyle = lg(0, 60, 0, 330, ['rgba(40,6,12,.9)', 'rgba(14,2,6,.95)']); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-500, 60); ctx.lineTo(500, 60); ctx.lineTo(460, 330); ctx.lineTo(-460, 330); ctx.closePath(); st(4, 'rgba(255,90,90,.55)');
    ctx.beginPath(); ctx.moveTo(-470, 80); ctx.lineTo(470, 80); ctx.lineTo(436, 310); ctx.lineTo(-436, 310); ctx.closePath(); st(2, 'rgba(255,200,180,.25)');
    [[-480, 76], [480, 76], [-446, 314], [446, 314]].forEach(([x, y]) => { circ(x, y, 7); fs('#c8a070', 2, OL2); });
    // эмблемы по бокам
    [-1, 1].forEach(d => save(() => { ctx.translate(d * 380, 195); ctx.rotate(d * t * .6); circ(0, 0, 58); fs('rgba(20,4,8,.9)', 4, col); text('☣', 0, 4, 70, col, { f: 'DejaVu Sans', w: 400, glow: col }); }));
    text(small, 0, 118, 34, '#e8b8a8', { f: 'Osw', w: 600 });
    ctx.save(); ctx.font = '600 34px Osw'; ctx.restore();
    text(big, 0, 222, 130, lg(0, 160, 0, 290, ['#fff2e8', '#ffb0a0', '#e04050']), { f: 'Osw', w: 700, lw: 14, stroke: '#1a0408', glow: 'rgba(255,60,70,.6)' });
  });
}
function archPath(w, h) { ctx.beginPath(); ctx.moveTo(-w / 2, h / 2 - 20); ctx.lineTo(-w / 2, -h / 2 + w / 2); ctx.arc(0, -h / 2 + w / 2, w / 2, PI, 0); ctx.lineTo(w / 2, h / 2 - 20); ctx.quadraticCurveTo(w / 2, h / 2, w / 2 - 20, h / 2); ctx.lineTo(-w / 2 + 20, h / 2); ctx.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - 20); ctx.closePath(); }
function archCard(x, y, key, name, o = {}) {
  save(() => {
    ctx.translate(x, y); const sc = o.sc || 1; ctx.scale(sc, sc);
    const win = o.win, mys = o.mystery, rim = win ? '#ffcf6b' : (mys ? '#8a7aff' : '#ff6a72');
    if (win) { ctx.shadowColor = '#ff4050'; ctx.shadowBlur = 70; }
    archPath(ACW, ACH); const bgc = mys ? ['#20184a', '#08061a'] : (CARDBG[key] || ['#2a1a2a', '#0a060a']); ctx.fillStyle = lg(0, -ACH / 2, 0, ACH / 2, bgc); ctx.fill(); ctx.shadowBlur = 0;
    // сцена внутри карточки
    save(() => { archPath(ACW - 16, ACH - 16); ctx.clip();
      ctx.fillStyle = rg(0, -60, 10, 260, [mys ? 'rgba(140,120,255,.35)' : 'rgba(255,120,100,.32)', 'rgba(0,0,0,0)']); ctx.fillRect(-ACW, -ACH, ACW * 2, ACH * 2);
      const r = rng((NUM[key] || 7) * 3); for (let k = 0; k < 8; k++) { const bx = -140 + k * 40, bh = 40 + r() * 90; ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(bx, 60 - bh, 34, bh + 200); for (let q = 0; q < 4; q++) if (r() > .5) { ctx.fillStyle = 'rgba(255,200,120,.25)'; ctx.fillRect(bx + 8 + (q % 2) * 12, 70 - bh + q * 14, 6, 8); } }
      for (let k = 0; k < 18; k++) { circ(-140 + r() * 280, -200 + r() * 220, 1 + r() * 1.6); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fill(); }
      save(() => { ctx.translate(0, -40); ctx.scale(1.35, 1.35); (mys ? DIS.mystery : DIS[key])(o.t); });
      ctx.fillStyle = lg(0, 40, 0, ACH / 2, ['rgba(0,0,0,0)', 'rgba(0,0,0,.8)']); ctx.fillRect(-ACW, 40, ACW * 2, ACH);
      if (o.sweep !== undefined) { const sx = o.sweep; ctx.fillStyle = lg(sx - 80, 0, sx + 80, 0, ['rgba(255,255,255,0)', 'rgba(255,255,255,.28)', 'rgba(255,255,255,0)']); ctx.save(); ctx.rotate(.3); ctx.fillRect(sx - 80, -400, 160, 800); ctx.restore(); }
    });
    archPath(ACW, ACH); st(7, rim); archPath(ACW - 18, ACH - 18); st(2, 'rgba(255,255,255,.25)');
    // номер-ромб сверху
    save(() => { ctx.translate(0, -ACH / 2 + 4); ctx.rotate(PI / 4); rr(-22, -22, 44, 44, 6); fs(win ? '#ffcf6b' : '#2a0e14', 3, rim); });
    text(mys ? '?' : String(NUM[key] || 0), 0, -ACH / 2 + 5, 22, win ? '#2a0e14' : '#fff', { f: 'Osw', w: 700 });
    // черепа-летальность
    const n = mys ? 0 : (LETH[key] || 3); const lit = o.lit ?? 1;
    for (let k = 0; k < 5; k++) { const on = k < n && k < n * lit + .01; text('☠', -64 + k * 32, ACH / 2 - 98, 28, on ? (win ? '#ffcf6b' : '#ff6a72') : 'rgba(255,255,255,.18)', { f: 'DejaVu Sans', w: 400, glow: on && win ? '#ffcf6b' : undefined }); }
    // табличка
    rr(-ACW / 2 + 14, ACH / 2 - 70, ACW - 28, 56, 10); ctx.fillStyle = win ? lg(0, ACH / 2 - 70, 0, ACH / 2 - 14, ['#3a0c14', '#1a0408']) : 'rgba(10,6,8,.9)'; ctx.fill(); rr(-ACW / 2 + 14, ACH / 2 - 70, ACW - 28, 56, 10); st(3, rim);
    if (!mys) { const fsz = name.length > 16 ? 22 : name.length > 11 ? 27 : 34; text(name, 0, ACH / 2 - 41, fsz, '#fff', { f: 'Osw', w: 700 }); } else text('???', 0, ACH / 2 - 41, 34, '#cfc6ff', { f: 'Osw', w: 700 });
  });
}
function rail(t, win, theme = 'red') {
  const y0 = ACY - ACH / 2 - 70, y1 = ACY + ACH / 2 + 70, col = theme === 'red' ? '255,70,80' : '150,120,255';
  ctx.fillStyle = 'rgba(6,2,4,.55)'; ctx.fillRect(0, y0, W, y1 - y0);
  [y0, y1].forEach((y, j) => {
    ctx.fillStyle = lg(0, y - 14, 0, y + 14, ['#5a4a48', '#2a2020', '#4a3a38']); ctx.fillRect(0, y - 14, W, 28);
    ctx.fillStyle = `rgba(${col},.8)`; ctx.fillRect(0, y + (j ? -16 : 14), W, 2);
    for (let i = 0; i < 28; i++) { const x = 20 + i * 40, on = win ? (Math.floor(t * 8) % 2 === 0) : ((Math.floor(t * 14) + i + j * 3) % 6 === 0); circ(x, y, 5); ctx.fillStyle = on ? (theme === 'red' ? '#ff5a64' : '#b9a8ff') : 'rgba(255,255,255,.12)'; ctx.fill(); if (on) glowAt(x, y, 18, `rgba(${col},.5)`); }
  });
}
function selector(t, win, k = 1) {
  const w = ACW / 2 + 30, h = ACH / 2 + 30, L = 60, col = win ? '#ffcf6b' : '#ffffff';
  save(() => { ctx.translate(540, ACY); const s = lerp(1.2, 1, k) * (1 + (win ? .02 * Math.sin(t * 10) : 0)); ctx.scale(s, s);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(a * w, b * (h - L)); ctx.lineTo(a * w, b * h); ctx.lineTo(a * (w - L), b * h); st(8, col); if (win) { ctx.shadowColor = col; ctx.shadowBlur = 20; st(4, col); ctx.shadowBlur = 0; } });
    [-1, 1].forEach(b => { ctx.beginPath(); ctx.moveTo(-18, b * (h + 16)); ctx.lineTo(18, b * (h + 16)); ctx.lineTo(0, b * (h - 6)); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); });
  });
}
const DWK = DW.map(d => d[0]);
// колесо с отсчётом последних трёх: быстро → 3 → 2 → 1 → почти мимо → выпало
function wheelTimes(t0, t1) { const T = t1 - t0, tA = t0 + T * .34, d = (t1 - tA) / 4; return { tA, d, L: [tA, tA + 1.45 * d, tA + 2.45 * d] }; }
function wheelP(t, t0, t1, E) {
  const { tA, d } = wheelTimes(t0, t1);
  if (t < tA) return (E - 3) * eo(seg(t, t0, tA));
  const j = Math.min(3, Math.floor((t - tA) / d)), u = (t - tA - j * d) / d;
  if (j === 0) return E - 3;
  if (j < 3) return E - 3 + (j - 1) + eio(clamp(u / .45));
  const k = clamp(u / .8); return E - 1 + (k < .55 ? 1.38 * eio(k / .55) : 1.38 - .38 * eo((k - .55) / .45));
}
function wheelScene(t, t0, t1, end, o = {}) {
  if (o.mystery || t >= t1 + 2 || t < t0) return wheelSceneIn(t, t0, t1, end, o);
  const { tA, d, L } = wheelTimes(t0, t1);
  const cd = seg(t, tA, t1), z = 1 + .07 * eio(cd) * (t < t1 ? 1 : 1 - eo(seg(t, t1, t1 + .4)));
  save(() => { ctx.translate(540, ACY); ctx.scale(z, z); ctx.translate(-540, -ACY);
    let hit = 0; L.forEach(l => { if (t > l) hit = Math.max(hit, 1 - seg(t, l, l + .25)); }); if (hit > 0) shake(t, hit, 6);
    wheelSceneIn(t, t0, t1, end, { ...o, cd: t > tA && t < t1 });
  });
  if (t > tA && t < t1 + .1) {
    // красный пульс по краям
    const beat = Math.pow(Math.max(0, Math.sin((t - tA) / d * PI)), 6);
    ctx.fillStyle = rg(540, 960, 380, 1250, ['rgba(120,0,10,0)', `rgba(120,0,10,${.35 + .35 * beat})`]); ctx.fillRect(0, 0, W, H);
    // скорость падает — полоски-индикаторы
    let n = 0, l0 = 0; L.forEach((l, k) => { if (t > l) { n = 3 - k; l0 = l; } });
    if (n > 0) { const k = seg(t, l0, l0 + .35), fade = 1 - seg(t, l0 + d * .5, l0 + d * .65);
      const col = ['#ff3b4b', '#ff9a3b', '#ffffff'][n - 1];
      save(() => { ctx.globalAlpha = fade; ctx.translate(540, 600);
        circ(0, 0, 70 + k * 120); st(10 * (1 - k), col);
        ctx.scale(lerp(1.8, 1, eo(k)), lerp(1.8, 1, eo(k)));
        circ(0, 0, 92); ctx.fillStyle = 'rgba(10,4,6,.85)'; ctx.fill(); circ(0, 0, 92); st(6, col);
        ctx.beginPath(); ctx.arc(0, 0, 104, -PI / 2, -PI / 2 + TAU * seg(t, l0, l0 + d)); st(6, col);
        text(String(n), 0, 8, 150, col, { f: 'Russo', w: 400, glow: col });
      });
      text('ОСТАЛОСЬ', 540, 452, 34, `rgba(255,220,210,${fade})`, { f: 'Osw', w: 600 });
    }
  }
}
function wheelSceneIn(t, t0, t1, end, o = {}) {
  const theme = o.mystery ? 'blue' : 'red';
  wheelBg(t, theme);
  banner(t, o.mystery ? 'СЛЕДУЮЩАЯ СЕРИЯ' : 'СМЕРТЕЛЬНОЕ КОЛЕСО', o.mystery ? 'КАКАЯ ДАЛЬШЕ?' : 'БОЛЕЗНЕЙ');
  const PF = o.mystery ? stripP : wheelP;
  const p = PF(t, t0, t1, end), v = (PF(t + .02, t0, t1, end) - p) / .02, win = t >= t1;
  rail(t, win, theme);
  const i0 = Math.floor(p) - 3;
  const sweep = ((t * 900) % 1600) - 800;
  for (let j = i0; j <= i0 + 7; j++) {
    const x = 540 + (j - p) * ACS; if (x < -ACS || x > W + ACS) continue;
    const [key, name] = DW[((j % DW.length) + DW.length) % DW.length];
    const isWin = win && j === Math.round(p), d = Math.abs(x - 540) / 540;
    const pop = isWin ? back(seg(t, t1, t1 + .35)) : 0;
    if (v > 4) for (let g = 1; g <= 3; g++) save(() => { ctx.globalAlpha = .15; archCard(x - g * v * 4, ACY, key, name, { t, sc: .9 - d * .1, mystery: o.mystery }); });
    save(() => { ctx.globalAlpha = win && !isWin ? .3 : (o.cd ? 1 - clamp(d * 1.6) * .55 : 1 - d * .25); archCard(x, ACY, key, name, { t, sc: (.9 - d * .1) + pop * .2 + (o.cd ? .07 * clamp(1 - d * 8) : 0), win: isWin, mystery: o.mystery, sweep: v > 1 ? sweep - (x - 540) : undefined, lit: isWin ? seg(t, t1 + .2, t1 + 1) : 1 }); });
  }
  selector(t, win, win ? eo(seg(t, t1, t1 + .3)) : 1);
  if (win) {
    const k = seg(t, t1, t1 + .6); circ(540, ACY, 100 + k * 700); st(16 * (1 - k), `rgba(255,200,120,${1 - k})`);
    if (k < 1) { ctx.fillStyle = `rgba(255,240,220,${.45 * (1 - k * 3)})`; if (k < .33) ctx.fillRect(0, 0, W, H); }
    const r = rng(77); for (let q = 0; q < 50; q++) { const a = r() * TAU, sp = 300 + r() * 900, dt = t - t1; if (dt > 1.5) break; const x = 540 + Math.cos(a) * sp * dt, y = ACY + Math.sin(a) * sp * dt + 600 * dt * dt; circ(x, y, 3 + r() * 4); ctx.fillStyle = `rgba(255,${180 + r() * 60},120,${1 - dt / 1.5})`; ctx.fill(); }
  }
  // плашка под лентой
  const cur = DW[((Math.round(p) % DW.length) + DW.length) % DW.length][0];
  if (!o.mystery) save(() => { ctx.translate(540, 1345); rr(-250, -40, 500, 80, 40); ctx.fillStyle = 'rgba(10,4,6,.85)'; ctx.fill(); rr(-250, -40, 500, 80, 40); st(3, win ? '#ffcf6b' : 'rgba(255,90,90,.6)');
    text('ЛЕТАЛЬНОСТЬ', -95, 2, 30, '#e8c8c0', { f: 'Osw', w: 600 }); for (let k = 0; k < 5; k++) text('☠', 50 + k * 36, 2, 30, k < LETH[cur] ? '#ff5a64' : 'rgba(255,255,255,.2)', { f: 'DejaVu Sans', w: 400 }); });
}

// ================= ОКРУЖЕНИЕ =================
function tiles(x0, y0, w, h, s, c1, c2, grout = 'rgba(0,0,0,.25)') { for (let y = y0; y < y0 + h; y += s) for (let x = x0; x < x0 + w; x += s) { ctx.fillStyle = ((x / s + y / s) | 0) % 2 ? c1 : c2; ctx.fillRect(x, y, s, s); } ctx.strokeStyle = grout; ctx.lineWidth = 2; for (let y = y0; y <= y0 + h; y += s) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); ctx.stroke(); } for (let x = x0; x <= x0 + w; x += s) { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + h); ctx.stroke(); } }
function planks(x0, y0, w, h, c, seed = 1) { const r = rng(seed); ctx.fillStyle = c; ctx.fillRect(x0, y0, w, h); for (let y = y0; y < y0 + h; y += 46) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); st(2, 'rgba(0,0,0,.35)'); let x = x0 + r() * 200; while (x < x0 + w) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 46); st(2, 'rgba(0,0,0,.3)'); x += 180 + r() * 160; } for (let k = 0; k < 3; k++) { const gx = x0 + r() * w; ctx.beginPath(); ctx.moveTo(gx, y + 12 + k * 10); ctx.quadraticCurveTo(gx + 40, y + 8 + k * 10, gx + 90, y + 14 + k * 10); st(1.2, 'rgba(0,0,0,.15)'); } } }
function shelfBooks(x, y, w, seed) { const r = rng(seed); ctx.fillStyle = '#5a3a28'; ctx.fillRect(x, y, w, 16); ctx.strokeStyle = OL2; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, 16); let bx = x + 10; const cols = ['#8a3b3b', '#3b5a8a', '#c9a24a', '#4a7a4a', '#6a4a8a', '#d9cfba']; while (bx < x + w - 30) { const bw = 18 + r() * 18, bh = 60 + r() * 50; if (r() > .85) { bx += 20; continue; } ctx.fillStyle = cols[(r() * 6) | 0]; ctx.fillRect(bx, y - bh, bw, bh); ctx.strokeRect(bx, y - bh, bw, bh); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(bx + 3, y - bh + 10, bw - 6, 4); bx += bw + 2; } }
function plant(x, y, s = 1) { save(() => { ctx.translate(x, y); ctx.scale(s, s); for (let k = 0; k < 7; k++) { const a = -1.3 + k * .43; ctx.beginPath(); ctx.moveTo(0, -40); ctx.quadraticCurveTo(Math.cos(a) * 60, -40 + Math.sin(a) * 60 - 40, Math.cos(a) * 90, -40 + Math.sin(a) * 50 - 50); st(14, '#3f7a3a'); st(3, '#2a5a2a'); } ctx.beginPath(); ctx.moveTo(-40, -50); ctx.lineTo(40, -50); ctx.lineTo(30, 0); ctx.lineTo(-30, 0); ctx.closePath(); fs('#b8643a', 3, OL2); }); }
function lamp(x, y, on = 1, col = '255,220,150') { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, y - 40); st(3, '#222'); ctx.beginPath(); ctx.moveTo(x - 60, y); ctx.lineTo(x - 26, y - 44); ctx.lineTo(x + 26, y - 44); ctx.lineTo(x + 60, y); ctx.closePath(); fs('#2a2a30', 3, OL2); if (on > 0) { ell(x, y, 40, 10); ctx.fillStyle = `rgba(${col},${on})`; ctx.fill(); ctx.fillStyle = lg(x, y, x, y + 900, [`rgba(${col},${.22 * on})`, `rgba(${col},0)`]); ctx.beginPath(); ctx.moveTo(x - 60, y); ctx.lineTo(x + 60, y); ctx.lineTo(x + 420, y + 1100); ctx.lineTo(x - 420, y + 1100); ctx.closePath(); ctx.fill(); } }

// ---- ванная ----
function bathroom(t) {
  tiles(0, 0, W, 1250, 90, '#cfe0e0', '#c3d6d8', 'rgba(60,90,95,.35)');
  ctx.fillStyle = '#2f4a52'; ctx.fillRect(0, 1250, W, 40); tiles(0, 1290, W, H - 1290, 110, '#3b5a64', '#355058', 'rgba(0,0,0,.35)');
  // зеркало-шкафчик слева, полотенце справа
  rr(40, 330, 260, 420, 14); fs('#e8ecef', 4, OL2); rr(56, 346, 228, 388, 8); ctx.fillStyle = lg(56, 346, 284, 734, ['#b9cfd6', '#e9f3f6', '#a9c2ca']); ctx.fill(); ctx.beginPath(); ctx.moveTo(80, 400); ctx.lineTo(160, 360); st(6, 'rgba(255,255,255,.7)');
  rr(60, 790, 220, 20, 6); fs('#e8ecef', 3, OL2); rr(90, 720, 36, 70, 8); fs('#7ac8d8', 3, OL2); [0, 1].forEach(k => { rr(98 + k * 12, 690 - k * 10, 6, 40, 3); fs(k ? '#ff6a72' : '#5ad08a', 2, OL2); }); rr(170, 740, 60, 50, 10); fs('#f2d8a0', 3, OL2); rr(190, 724, 20, 18, 4); fs('#ddd', 2, OL2);
  ctx.beginPath(); ctx.moveTo(840, 360); ctx.lineTo(1040, 360); st(10, '#aab'); rr(860, 360, 160, 420, [0, 0, 20, 20]); fs('#d9534f', 4, OL2); for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(860, 700 + k * 18); ctx.lineTo(1020, 700 + k * 18); st(4, 'rgba(255,255,255,.6)'); }
  lamp(540, 200, 1);
  // пар/капли на плитке
  const r = rng(3); for (let k = 0; k < 30; k++) { ell(r() * W, r() * 1200, 3, 5); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fill(); }
  ctx.fillStyle = lg(0, 0, 0, H, ['rgba(0,10,20,.15)', 'rgba(0,10,20,.45)']); ctx.fillRect(0, 0, W, H);
}
// раковина спереди
function sinkFront() { rr(160, 1500, 760, 90, 30); fs('#f2f4f6', 5, OL2); ell(540, 1520, 300, 30); ctx.fillStyle = '#c9d3dd'; ctx.fill(); rr(510, 1420, 60, 90, 12); fs('#c8ccd4', 4, OL2); rr(500, 1420, 140, 30, 12); fs('#c8ccd4', 4, OL2); rr(180, 1590, 720, 330, 0); ctx.fillStyle = '#e2e6ea'; ctx.fill(); st(5, OL2); [-1, 1].forEach(d => { rr(540 + d * 180 - 60, 1640, 120, 240, 10); st(3, 'rgba(0,0,0,.25)'); circ(540 + d * 60, 1760, 8); fs('#aab', 2, OL2); }); }

// ---- дача ----
function dachaF(t) {
  ctx.fillStyle = lg(0, 0, 0, 1050, ['#6fa6d6', '#b8d6e8', '#f2e6c8']); ctx.fillRect(0, 0, W, H);
  circ(860, 260, 140); ctx.fillStyle = 'rgba(255,240,190,.3)'; ctx.fill(); circ(860, 260, 70); ctx.fillStyle = '#fff2c0'; ctx.fill();
  [[150, 180, 1], [560, 120, .8], [900, 420, .7]].forEach(([x, y, s], k) => { const xx = (x + t * 14 * s) % 1400 - 150; [0, 50, 100, 30, 70].forEach((d, j) => { circ(xx + d * s, y - (j > 2 ? 30 : 0) * s, 46 * s); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fill(); }); });
  for (let k = 0; k < 4; k++) { const x = (k * 260 + t * 60) % 1300 - 100, y = 300 + k * 40 + Math.sin(t * 3 + k) * 10, f = Math.sin(t * 12 + k) * 10; ctx.beginPath(); ctx.moveTo(x - 16, y - f); ctx.quadraticCurveTo(x - 6, y - 6, x, y); ctx.quadraticCurveTo(x + 6, y - 6, x + 16, y - f); st(3, '#333'); }
  // лес вдали
  ctx.fillStyle = '#5c8a6a'; ctx.beginPath(); ctx.moveTo(0, 950); for (let x = 0; x <= W; x += 30) ctx.lineTo(x, 880 - Math.abs(Math.sin(x * .05)) * 60 - (x % 90 ? 0 : 30)); ctx.lineTo(W, 1050); ctx.lineTo(0, 1050); ctx.fill();
  // дом слева
  save(() => { ctx.translate(250, 1180);
    planks(-230, -420, 460, 420, '#c49a66', 5); ctx.strokeStyle = OL2; ctx.lineWidth = 4; ctx.strokeRect(-230, -420, 460, 420);
    ctx.beginPath(); ctx.moveTo(-270, -420); ctx.lineTo(0, -620); ctx.lineTo(270, -420); ctx.closePath(); ctx.fillStyle = '#7a3a2a'; ctx.fill(); ctx.stroke(); for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.moveTo(-270 + k * 45, -420 - k * 33); ctx.lineTo(270 - k * 45, -420 - k * 33); st(2, 'rgba(0,0,0,.25)'); }
    rr(110, -640, 50, 120, 0); fs('#8a5a4a', 3, OL2); for (let q = 0; q < 4; q++) { const k = (t * .25 + q / 4) % 1; circ(135 + k * 40, -660 - k * 160, 18 + k * 30); ctx.fillStyle = `rgba(230,230,230,${.5 * (1 - k)})`; ctx.fill(); }
    rr(-170, -330, 130, 120, 6); fs('#bfe0f0', 4, OL2); ctx.beginPath(); ctx.moveTo(-105, -330); ctx.lineTo(-105, -210); ctx.moveTo(-170, -270); ctx.lineTo(-40, -270); st(4, OL2); ctx.beginPath(); ctx.moveTo(-170, -330); ctx.quadraticCurveTo(-140, -280, -160, -210); ctx.lineTo(-170, -210); ctx.closePath(); fs('#f2e6d8', 2, OL2);
    rr(-176, -210, 142, 20, 4); fs('#8a5a3a', 3, OL2); for (let q = 0; q < 4; q++) { circ(-160 + q * 36, -220, 12); fs(['#ff6a72', '#ffcf6b', '#ff8ad0', '#fff'][q], 2, OL2); }
    rr(40, -300, 110, 300, [10, 10, 0, 0]); fs('#6a3a22', 4, OL2); circ(130, -150, 7); fs('#ffcf6b', 2, OL2);
    rr(20, 0, 160, 24, 3); fs('#8a6a4a', 3, OL2); });
  // сарай справа + бочка
  save(() => { ctx.translate(900, 1150); planks(-150, -300, 300, 300, '#8a6a4a', 9); ctx.strokeStyle = OL2; ctx.lineWidth = 4; ctx.strokeRect(-150, -300, 300, 300); ctx.beginPath(); ctx.moveTo(-170, -300); ctx.lineTo(170, -360); ctx.lineTo(170, -300); ctx.closePath(); ctx.fillStyle = '#4a5a6a'; ctx.fill(); ctx.stroke(); rr(-60, -220, 120, 220, 4); fs('#6a4a32', 3, OL2); ctx.beginPath(); ctx.moveTo(-60, -220); ctx.lineTo(60, 0); ctx.moveTo(60, -220); ctx.lineTo(-60, 0); st(3, 'rgba(0,0,0,.4)');
    save(() => { ctx.translate(-210, 0); rr(-50, -140, 100, 140, 14); fs('#3a6a8a', 4, OL2); [-110, -40].forEach(y => { ctx.beginPath(); ctx.moveTo(-50, y); ctx.lineTo(50, y); st(5, '#2a2a2a'); }); ell(0, -140, 50, 12); fs('#1e3a4a', 3, OL2); }); });
  // забор
  for (let k = 0; k < 14; k++) { const x = k * 80 - 20; if (x > 420 && x < 700) continue; ctx.beginPath(); ctx.moveTo(x, 1230); ctx.lineTo(x, 1110); ctx.lineTo(x + 28, 1080); ctx.lineTo(x + 56, 1110); ctx.lineTo(x + 56, 1230); ctx.closePath(); ctx.fillStyle = '#d8b88a'; ctx.fill(); st(3, OL2); }
  // земля и трава
  ctx.fillStyle = lg(0, 1180, 0, H, ['#6f9a52', '#4f7a3a']); ctx.fillRect(0, 1180, W, H - 1180);
  ctx.fillStyle = '#b8a27a'; ctx.beginPath(); ctx.moveTo(470, 1180); ctx.lineTo(650, 1180); ctx.lineTo(900, H); ctx.lineTo(260, H); ctx.closePath(); ctx.fill();
  const r = rng(11); for (let k = 0; k < 260; k++) { const x = r() * W, y = 1190 + r() * 730; if (x > 300 + (y - 1180) * -.3 && x < 640 + (y - 1180) * .35) continue; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 2 + Math.sin(t * 2 + k) * 2, y - 14 - (y - 1180) * .02); st(2.5, k % 3 ? '#3f6a2e' : '#7fae5a'); }
  for (let k = 0; k < 9; k++) { const x = 40 + k * 46, y = 1330 + (k % 2) * 30; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 40); st(3, '#3f6a2e'); circ(x, y - 46, 12); fs(['#ff6a72', '#ffcf6b', '#ff8ad0', '#fff'][k % 4], 2, OL2); circ(x, y - 46, 4); ctx.fillStyle = '#ffcf6b'; ctx.fill(); }
  // грядка с капустой
  ell(880, 1420, 180, 50); ctx.fillStyle = '#6b4a30'; ctx.fill(); for (let k = 0; k < 4; k++) { const x = 760 + k * 80; circ(x, 1405, 30); fs('#8ac06a', 3, OL2); circ(x, 1405, 16); ctx.fillStyle = '#b8e09a'; ctx.fill(); }
  // лейка, ведро, грабли
  save(() => { ctx.translate(120, 1560); rr(-50, -70, 100, 70, 14); fs('#5ab0a0', 3, OL2); ctx.beginPath(); ctx.moveTo(50, -50); ctx.lineTo(110, -100); st(10, '#5ab0a0'); ctx.beginPath(); ctx.arc(0, -70, 34, PI, 0); st(6, '#3a7a70'); shadowE(0, 4, 60); });
  save(() => { ctx.translate(1000, 1640); ctx.rotate(-.35); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -420); st(10, '#8a6a3a'); rr(-60, -440, 120, 18, 4); fs('#888', 3, OL2); for (let q = 0; q < 7; q++) { ctx.beginPath(); ctx.moveTo(-54 + q * 18, -422); ctx.lineTo(-54 + q * 18, -400); st(4, '#666'); } });
}
function boardNail(x, y, s = 1, nailUp = 1) { save(() => { ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-.05); shadowE(0, 22, 200, .3);
  rr(-190, -22, 380, 44, 5); ctx.fillStyle = lg(0, -22, 0, 22, ['#8a6a4a', '#5a4230']); ctx.fill(); st(4, OL2); const r = rng(4);
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-190, -12 + k * 8); ctx.bezierCurveTo(-60, -16 + k * 8, 40, -4 + k * 8, 190, -12 + k * 8); st(1.4, 'rgba(30,15,5,.4)'); }
  for (let k = 0; k < 10; k++) { circ(-180 + r() * 360, -18 + r() * 36, 2 + r() * 3); ctx.fillStyle = 'rgba(40,60,20,.5)'; ctx.fill(); }
  if (nailUp > 0) { ctx.beginPath(); ctx.moveTo(40, -22); ctx.lineTo(45, -22 - 60 * nailUp); ctx.lineTo(50, -22); ctx.closePath(); ctx.fillStyle = lg(40, 0, 50, 0, ['#5a4a40', '#b08060', '#6a4a30']); ctx.fill(); st(2, OL2); for (let q = 0; q < 4; q++) { circ(44 + r() * 3, -26 - r() * 50 * nailUp, 2.5); ctx.fillStyle = '#a0502a'; ctx.fill(); } } }); }

// ---- спальня ----
function bedroom(t, lampOn = 0) {
  ctx.fillStyle = '#2c2a44'; ctx.fillRect(0, 0, W, 1300);
  for (let x = 0; x < W; x += 60) { ctx.fillStyle = 'rgba(255,255,255,.03)'; ctx.fillRect(x, 0, 30, 1300); }
  const r = rng(2); for (let k = 0; k < 60; k++) { text('✦', r() * W, r() * 1250, 16, 'rgba(255,255,255,.05)', { f: 'DejaVu Sans', w: 400 }); }
  // окно
  rr(80, 220, 360, 460, 8); ctx.fillStyle = lg(0, 220, 0, 680, ['#0a1030', '#1e2a5a']); ctx.fill(); circ(350, 320, 46); ctx.fillStyle = '#f2eed8'; ctx.fill(); glowAt(350, 320, 140, 'rgba(240,240,210,.2)');
  for (let k = 0; k < 10; k++) { const bx = 90 + k * 36, bh = 60 + r() * 120; ctx.fillStyle = '#141a38'; ctx.fillRect(bx, 680 - bh, 30, bh); for (let q = 0; q < 5; q++) if (r() > .6) { ctx.fillStyle = '#ffd27a'; ctx.fillRect(bx + 6 + (q % 2) * 12, 690 - bh + q * 18, 6, 8); } }
  rr(80, 220, 360, 460, 8); st(10, '#d8d0c0'); ctx.beginPath(); ctx.moveTo(260, 220); ctx.lineTo(260, 680); ctx.moveTo(80, 450); ctx.lineTo(440, 450); st(8, '#d8d0c0');
  [[40, 1], [480, -1]].forEach(([x, d]) => { ctx.beginPath(); ctx.moveTo(x, 190); for (let y = 190; y < 820; y += 20) ctx.lineTo(x + d * (20 + Math.sin(y * .05) * 10), y); ctx.lineTo(x + d * 80, 820); ctx.lineTo(x + d * 60, 190); ctx.closePath(); fs('#7a3a4a', 3, OL2); });
  ctx.beginPath(); ctx.moveTo(20, 190); ctx.lineTo(520, 190); st(8, '#2a2020');
  // постер и полка
  save(() => { ctx.translate(720, 330); ctx.rotate(.03); rr(-120, -150, 240, 300, 6); fs('#1a1a2a', 4, OL2); ctx.fillStyle = lg(0, -140, 0, 140, ['#ff6a72', '#6a4aff']); ctx.fillRect(-108, -138, 216, 276); circ(0, -20, 60); ctx.fillStyle = '#ffcf6b'; ctx.fill(); text('ROCK', 0, 100, 44, '#fff', { f: 'Osw', w: 700 }); });
  shelfBooks(620, 640, 380, 7); plant(960, 620, .6);
  // гирлянда
  ctx.beginPath(); ctx.moveTo(0, 120); ctx.quadraticCurveTo(540, 220, W, 120); st(2, '#222'); for (let k = 0; k < 16; k++) { const u = k / 15, x = u * W, y = 120 + 4 * u * (1 - u) * 100; circ(x, y + 8, 7); const c = ['#ffcf6b', '#ff6a72', '#7affc4', '#8ab4ff'][k % 4]; ctx.fillStyle = c; ctx.fill(); glowAt(x, y + 8, 30, c + '55'); }
  // пол
  planks(0, 1300, W, H - 1300, '#5a3e2c', 3); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(0, 1300, W, 14);
  ell(540, 1720, 420, 110); fs('#6a3a5a', 0); ell(540, 1720, 380, 90); st(4, 'rgba(255,200,220,.3)');
  // кровать справа и тумбочка с лампой
  save(() => { ctx.translate(880, 1300); rr(-200, -260, 60, 330, 10); fs('#4a3a5a', 4, OL2); rr(-160, -120, 420, 190, 16); fs('#e8e0f0', 4, OL2); rr(-150, -150, 160, 70, 30); fs('#fff', 3, OL2); ctx.beginPath(); ctx.moveTo(-40, -110); ctx.quadraticCurveTo(100, -150, 260, -100); ctx.lineTo(260, 70); ctx.lineTo(-40, 70); ctx.closePath(); fs('#5a7ab0', 4, OL2); for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(0 + k * 60, -120); ctx.lineTo(10 + k * 60, 60); st(2, 'rgba(255,255,255,.2)'); } });
  save(() => { ctx.translate(150, 1300); rr(-90, -160, 180, 220, 8); fs('#6a4a32', 4, OL2); rr(-80, -100, 160, 50, 6); st(3, 'rgba(0,0,0,.3)'); circ(0, -75, 6); fs('#ffcf6b', 2, OL2);
    rr(-14, -260, 28, 100, 6); fs('#cfc6b6', 3, OL2); ctx.beginPath(); ctx.moveTo(-60, -260); ctx.lineTo(-36, -330); ctx.lineTo(36, -330); ctx.lineTo(60, -260); ctx.closePath(); fs(lampOn ? '#fff2c0' : '#d8c8a8', 3, OL2); if (lampOn) glowAt(0, -290, 300 * lampOn, `rgba(255,230,160,${.55 * lampOn})`); });
  if (!lampOn) { ctx.fillStyle = 'rgba(5,8,30,.35)'; ctx.fillRect(0, 0, W, H); }
}

// ---- больница ----
function ward(t, dark = 0) {
  ctx.fillStyle = '#b9ccc6'; ctx.fillRect(0, 0, W, 1250); tiles(0, 900, W, 350, 70, '#cfe0da', '#c3d6d0', 'rgba(60,90,80,.3)');
  ctx.fillStyle = '#6a8a80'; ctx.fillRect(0, 890, W, 14);
  // окно с жалюзи
  rr(640, 200, 360, 420, 6); ctx.fillStyle = lg(0, 200, 0, 620, ['#1a2a4a', '#3a4a7a']); ctx.fill(); for (let k = 0; k < 14; k++) { rr(640, 206 + k * 30, 360, 16, 2); ctx.fillStyle = 'rgba(230,236,240,.85)'; ctx.fill(); } rr(640, 200, 360, 420, 6); st(8, '#e8ecef');
  // часы
  save(() => { ctx.translate(380, 230); circ(0, 0, 70); fs('#f8f8f8', 6, OL2); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 56, Math.sin(a) * 56); ctx.lineTo(Math.cos(a) * 64, Math.sin(a) * 64); st(3, OL2); } const sp = window.__clock || .5; ctx.save(); ctx.rotate(t * sp); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -44); st(5, OL2); ctx.restore(); ctx.save(); ctx.rotate(t * sp * 12); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -58); st(3, C.red); ctx.restore(); });
  // кислородная панель
  rr(60, 560, 480, 70, 10); fs('#e8ecef', 4, OL2); [['O₂', '#4aa0ff'], ['AIR', '#ffcf6b'], ['VAC', '#7affc4']].forEach(([l, c], k) => { circ(120 + k * 150, 595, 20); fs(c, 3, OL2); text(l, 160 + k * 150, 595, 22, '#333', { w: 800, align: 'left' }); });
  // шторка
  ctx.beginPath(); ctx.moveTo(0, 120); ctx.lineTo(W, 120); st(8, '#888'); ctx.beginPath(); ctx.moveTo(0, 126); for (let y = 126; y < 1180; y += 30) ctx.lineTo(60 + Math.sin(y * .06) * 14, y); ctx.lineTo(0, 1180); ctx.closePath(); fs('#8ab0c8', 3, OL2);
  ctx.fillStyle = '#9aaca8'; ctx.fillRect(0, 1250, W, H - 1250); tiles(0, 1250, W, H - 1250, 120, '#a8bab6', '#9eb0ac', 'rgba(0,0,0,.15)');
  lamp(540, 70, 1, '240,250,255');
  if (dark) { ctx.fillStyle = `rgba(4,10,20,${dark})`; ctx.fillRect(0, 0, W, H); }
}
function bigBed(x, y, s = 1) { save(() => { ctx.translate(x, y); ctx.scale(s, s); shadowE(0, 230, 420, .35);
  rr(-440, -40, 880, 90, 14); fs('#e6eaef', 4, OL2); rr(-440, 50, 880, 26, 6); fs('#8a93a3', 4, OL2);
  [-400, 400].forEach(dx => { rr(dx - 10, 76, 20, 140, 4); fs('#8a93a3', 3, OL2); circ(dx, 222, 16); fs('#333', 3, OL2); });
  rr(-460, -190, 30, 260, 10); fs('#9aa3b5', 4, OL2); rr(430, -110, 30, 180, 10); fs('#9aa3b5', 4, OL2);
  rr(-420, -86, 190, 56, 26); fs('#ffffff', 4, OL2);
  rr(-200, -50, 630, 60, 12); fs('#b8d0e0', 3, OL2); for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-180 + k * 120, -46); ctx.lineTo(-170 + k * 120, 6); st(2, 'rgba(255,255,255,.4)'); } }); }

// ================= СЦЕНЫ =================
function archBodyF(t, arc, expr, ox, oy, s) {
  save(() => { ctx.translate(ox, oy); ctx.scale(s, s);
    const lw = 3 / s * 1.3, hy = 0, lift = 180 * arc;
    const P0 = [-210, hy - 10], P1 = [-90, hy - lift - 20], P2 = [100, hy - lift], P3 = [160, hy - 60 * arc - 10];
    const curve = () => { ctx.beginPath(); ctx.moveTo(...P0); ctx.bezierCurveTo(...P1, ...P2, ...P3); };
    ctx.beginPath(); ctx.moveTo(...P3); ctx.lineTo(340, hy - 6); ctx.lineCap = 'round'; ctx.lineWidth = 58 + lw * 2; ctx.strokeStyle = OL2; ctx.stroke(); ctx.lineWidth = 58; ctx.strokeStyle = '#a9b8c8'; ctx.stroke();
    ell(360, hy - 10, 20, 26); fs('#eab896', lw, OL2);
    curve(); ctx.lineWidth = 92 + lw * 2; ctx.strokeStyle = OL2; ctx.stroke(); curve(); ctx.lineWidth = 92; ctx.strokeStyle = '#b9c7d6'; ctx.stroke();
    curve(); ctx.setLineDash([2, 18]); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.stroke(); ctx.setLineDash([]);
    const sh = [-120, hy - lift * .75 - 10];
    [0, 1].forEach(k => { const a1 = .2 + k * .35 + Math.sin(t * 20) * .05 * arc, ex = sh[0] + Math.sin(a1) * 90, ey = sh[1] + Math.cos(a1) * 90; ctx.beginPath(); ctx.moveTo(...sh); ctx.lineTo(ex, ey); ctx.lineTo(ex - 30, ey + 60); ctx.lineWidth = 30 + lw * 2; ctx.strokeStyle = OL2; ctx.stroke(); ctx.lineWidth = 30; ctx.strokeStyle = '#b9c7d6'; ctx.stroke(); circ(ex - 30, ey + 64, 14); fs('#eab896', lw, OL2); });
    save(() => { ctx.translate(-250, hy - 40); ctx.rotate(-PI / 2 - .5 * arc); ctx.scale(.95, .95); head({ ...GUYM, expr, sweat: true, pale: true }, lw / .95); });
  });
}
function shieldIcon(crack) {
  ctx.beginPath(); ctx.moveTo(0, -150); ctx.quadraticCurveTo(90, -110, 130, -120); ctx.quadraticCurveTo(140, 60, 0, 160); ctx.quadraticCurveTo(-140, 60, -130, -120); ctx.quadraticCurveTo(-90, -110, 0, -150); ctx.closePath();
  ctx.fillStyle = lg(0, -150, 0, 160, ['#9affd4', '#2e8a6a', '#145a44']); ctx.fill(); st(6, OL2);
  ctx.beginPath(); ctx.moveTo(0, -120); ctx.quadraticCurveTo(70, -90, 100, -96); ctx.quadraticCurveTo(108, 40, 0, 126); ctx.quadraticCurveTo(-108, 40, -100, -96); ctx.quadraticCurveTo(-70, -90, 0, -120); st(4, 'rgba(255,255,255,.35)');
  ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(-10, 40); ctx.lineTo(60, -40); st(18, '#fff');
  if (crack > 0) { ctx.beginPath(); ctx.moveTo(0, -150); ctx.lineTo(-20, -60); ctx.lineTo(20, -10); ctx.lineTo(-10, 60); ctx.lineTo(10, 160); st(12 * crack, '#08070a'); }
}
function captions3(t) {
  let ch = null;
  for (let i = 0; i < P.length; i++) { const cs = CHUNKS[i]; for (let k = 0; k < cs.length; k++) { const s0 = cs[k][0][1] - .05; const e0 = k + 1 < cs.length ? cs[k + 1][0][1] - .05 : P[i].e + .35; if (t >= s0 && t < e0) ch = cs[k]; } }
  if (!ch) return;
  const size = 92; ctx.font = `700 ${size}px Osw`; const sp = ctx.measureText(' ').width; const widths = ch.map(([w]) => ctx.measureText(w).width);
  const total = widths.reduce((a, b) => a + b, 0) + sp * (ch.length - 1); const sc = total > 980 ? 980 / total : 1;
  let x = 540 - total * sc / 2;
  ch.forEach(([w, wt0], k) => { const k1 = seg(t, wt0 - .05, wt0 + .1); if (k1 > 0) save(() => { ctx.translate(x + widths[k] * sc / 2, 1600); const b = .8 + .2 * back(k1); ctx.scale(sc * b, sc * b); ctx.shadowColor = 'rgba(0,0,0,.9)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 6; text(w, 0, 0, size, HL[w] ? '#ff3b4b' : '#ffffff', { f: 'Osw', w: 700, lw: 12, stroke: '#08060a' }); }); x += (widths[k] + sp) * sc; });
}
