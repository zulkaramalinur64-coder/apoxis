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
function wheelScene(t, t0, t1, end, o = {}) {
  const theme = o.mystery ? 'blue' : 'red';
  wheelBg(t, theme);
  banner(t, o.mystery ? 'СЛЕДУЮЩАЯ СЕРИЯ' : 'СМЕРТЕЛЬНОЕ КОЛЕСО', o.mystery ? 'КАКАЯ ДАЛЬШЕ?' : 'БОЛЕЗНЕЙ');
  const p = stripP(t, t0, t1, end), v = (stripP(t + .02, t0, t1, end) - p) / .02, win = t >= t1;
  rail(t, win, theme);
  const i0 = Math.floor(p) - 3;
  const sweep = ((t * 900) % 1600) - 800;
  for (let j = i0; j <= i0 + 7; j++) {
    const x = 540 + (j - p) * ACS; if (x < -ACS || x > W + ACS) continue;
    const [key, name] = DW[((j % DW.length) + DW.length) % DW.length];
    const isWin = win && j === Math.round(p), d = Math.abs(x - 540) / 540;
    const pop = isWin ? back(seg(t, t1, t1 + .35)) : 0;
    if (v > 4) for (let g = 1; g <= 3; g++) save(() => { ctx.globalAlpha = .15; archCard(x - g * v * 4, ACY, key, name, { t, sc: .9 - d * .1, mystery: o.mystery }); });
    save(() => { ctx.globalAlpha = win && !isWin ? .3 : 1 - d * .25; archCard(x, ACY, key, name, { t, sc: (.9 - d * .1) + pop * .2, win: isWin, mystery: o.mystery, sweep: v > 1 ? sweep - (x - 540) : undefined, lit: isWin ? seg(t, t1 + .2, t1 + 1) : 1 }); });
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
function t0(t) { wheelScene(t, .25, P[0].e - .1, TET_END); }
function guyBathroom(t, o) {
  bathroom(t);
  const s = 3.0, yy = 640 + (290 + 262) * s;
  save(() => { if (o.shake) shake(t, o.shake, 8); fig(540, yy, s, { ...GUYM, lwpx: 5, pose: o.pose || { arm: [[-.1, 0], [.1, 0]], head: o.tilt || 0 }, expr: o.expr, sweat: o.sweat, pale: o.pale, look: o.look }); });
  sinkFront();
}
function t1(t) {
  const i = 1, tW = wt(i, 'через неделю');
  if (t < tW) {
    wheelScene(t, -10, -9, TET_END);
    capText('ВЫПАЛО:', 540, 470, 56, '#ffcf6b');
    tagF('ОДНА ЦАРАПИНА', pk(t, i, 'царапина', .3), C.red2, 1460);
  } else {
    const k = seg(t, tW, P[i].e);
    const hand = seg(t, tW + .3, tW + .9);
    guyBathroom(t, { expr: k > .25 ? 'clench' : 'neutral', sweat: k > .5, shake: k * .2, pose: { arm: [[-.1 - 2.5 * hand, -1.9 * hand], [.1 + 2.5 * hand, 1.9 * hand]], head: Math.sin(t * 9) * .02 * k } });
    if (k > .3) [-1, 1].forEach(d => save(() => { ctx.translate(540 + d * 200, 900); for (let q = 0; q < 3; q++) { ctx.beginPath(); ctx.arc(0, 0, 30 + q * 22, d > 0 ? -.7 : PI - .7, d > 0 ? .7 : PI + .7); st(7, `rgba(255,59,59,${.9 - q * .25})`); } }));
    chipTop('ДЕНЬ 7', seg(t, tW, tW + .3));
    tagF('НЕ МОЖЕШЬ ОТКРЫТЬ РОТ', seg(t, tW + .2, tW + .5), C.red2, 1240);
  }
}
function t2(t) {
  const i = 2, tS = wt(i, 'наступаешь'), tN = wt(i, 'гвоздь входит'), tB = wt(i, 'немного крови'), tWash = wt(i, 'промываешь');
  const walk = seg(t, P[i].s, tS), hit = seg(t, tN, tN + .25);
  save(() => { if (hit > 0 && hit < 1) shake(t, 1 - hit, 14);
    dachaF(t);
    boardNail(600, 1700, 1, 1 - seg(t, tN, tN + .2) * .7);
    const ws = Math.sin(t * 7) * (1 - seg(t, tS - .2, tS)), x = lerp(-150, 520, eo(walk));
    const pose = hit > 0 ? { arm: [[-1.3, -.6], [1.3, .6]], leg: [[-.08, 0], [.7, 1.3]], lean: -.12, head: .12 } : { arm: [[-.2 + ws * .4, -.25], [.2 - ws * .4, .25]], leg: [[ws * .35, 0], [-ws * .35, 0]], head: .03 * Math.sin(t * 7) };
    shadowE(x, 1712, 130);
    fig(x, 1700 - (hit > 0 ? 30 * Math.sin(hit * PI) : 0), 1.9, { ...GUYM, lwpx: 4, pose, expr: hit > 0 && t < tWash ? 'pain' : 'neutral', look: [1, 0] });
    if (t > tB) { const kb = seg(t, tB, tB + .6); for (let q = 0; q < 4; q++) { circ(650 + q * 16, 1670 + kb * 30 * (q + 1) * .4, 6 + q * 2); ctx.fillStyle = C.red2; ctx.fill(); } }
  });
  if (hit > 0 && hit < 1) { ctx.fillStyle = `rgba(255,30,40,${.35 * (1 - hit)})`; ctx.fillRect(0, 0, W, H); }
  // лупа: гвоздь в подошве
  const kz = seg(t, tN + .1, tN + .5) * (1 - seg(t, tWash - .2, tWash));
  if (kz > 0) save(() => { ctx.translate(800, 560); ctx.scale(back(kz), back(kz)); circ(0, 0, 210); ctx.fillStyle = '#2a1a14'; ctx.fill();
    save(() => { circ(0, 0, 200); ctx.clip(); ctx.fillStyle = '#6f9a52'; ctx.fillRect(-220, 60, 440, 200); rr(-220, 40, 440, 40, 6); fs('#7a5a3a', 3, OL2); rr(-200, -40, 380, 90, 30); fs('#e8e4dc', 4, OL2); rr(-200, 30, 380, 26, 10); fs('#9a948a', 3, OL2); ctx.beginPath(); ctx.moveTo(20, 60); ctx.lineTo(26, -20); ctx.lineTo(32, 60); ctx.closePath(); fs('#8a5a3a', 2, OL2); circ(28, 20, 16); ctx.fillStyle = 'rgba(200,20,30,.7)'; ctx.fill(); });
    circ(0, 0, 200); st(14, '#d8d0c0'); circ(0, 0, 210); st(4, OL2); ctx.save(); ctx.rotate(.8); rr(196, -22, 160, 44, 20); fs('#4a3a2a', 4, OL2); ctx.restore(); });
  chipTop('ДЕНЬ 1', 1, '#ffcf6b');
  if (t < tN) tagF('ДАЧА. ОБЫЧНЫЙ ДЕНЬ', pk(t, i, 'даче', .3), '#fff');
  else if (t < tWash) tagF('ГВОЗДЬ В НОГЕ', seg(t, tN, tN + .3));
  else tagF('ПРОМЫЛ И ЗАБЫЛ', seg(t, tWash, tWash + .3), '#fff');
}
function sporeF(x, y, a, glow, t, k, s = 1) { save(() => { ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(a + Math.sin(t * 3 + k) * .25 * glow); if (glow > 0) { ctx.shadowColor = '#ff3b3b'; ctx.shadowBlur = 24 * glow; } rr(-28, -8, 56, 16, 8); ctx.fillStyle = glow > .5 ? '#c0507a' : '#7a6a8a'; ctx.fill(); st(2.5, OL2); circ(28, 0, 12); ctx.fillStyle = '#f2ecff'; ctx.fill(); st(2.5, OL2); if (glow > .5) for (let q = 0; q < 5; q++) { ctx.beginPath(); ctx.moveTo(-28, -6 + q * 3); ctx.quadraticCurveTo(-40, -10 + q * 4 + Math.sin(t * 9 + q) * 4, -50, -4 + q * 3); st(1.2, '#c0507a'); } }); }
function t3(t) {
  const i = 3, tA = wt(i, 'без воздуха'), tWait = wt(i, 'ждут');
  // слои
  ctx.fillStyle = '#5a3e26'; ctx.fillRect(0, 0, W, 330); const r = rng(5); for (let k = 0; k < 220; k++) { circ(r() * W, r() * 320, 2 + r() * 8); ctx.fillStyle = `rgba(${50 + r() * 60},${35 + r() * 25},${15 + r() * 15},.9)`; ctx.fill(); }
  for (let k = 0; k < 40; k++) { const x = r() * W; ctx.beginPath(); ctx.moveTo(x, 330); ctx.quadraticCurveTo(x + 10, 250, x + 4, 200 + r() * 60); st(4, '#4f7a3a'); }
  ctx.fillStyle = '#efc8a8'; ctx.fillRect(0, 330, W, 120); for (let x = 0; x < W; x += 40) for (let y = 340; y < 450; y += 24) { ell(x + (y / 24 % 2) * 20, y, 18, 10); st(1.2, 'rgba(160,100,80,.4)'); }
  ctx.fillStyle = '#e8a090'; ctx.fillRect(0, 450, W, 400);
  for (let k = 0; k < 4; k++) { const x = 120 + k * 260; ctx.beginPath(); ctx.moveTo(x, 300); ctx.lineTo(x + 4, 600); st(4, '#3a2418'); ell(x + 4, 620, 22, 34); fs('#d0806a', 3, 'rgba(90,40,30,.6)'); }
  [[600, '#c0303a'], [660, '#5a6ab0']].forEach(([y, c], k) => { ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(300, y - 60, 700, y + 60, W, y - 20); st(26, c); st(8, 'rgba(255,255,255,.25)'); });
  ctx.fillStyle = '#f2d890'; ctx.fillRect(0, 850, W, 320); for (let k = 0; k < 40; k++) { circ(r() * W, 870 + r() * 280, 26 + r() * 20); fs('#f8e4a8', 2, 'rgba(180,140,60,.5)'); }
  ctx.fillStyle = '#a83a3a'; ctx.fillRect(0, 1170, W, H - 1170); for (let k = 0; k < 26; k++) { ctx.beginPath(); ctx.moveTo(0, 1190 + k * 28); ctx.bezierCurveTo(300, 1180 + k * 28, 700, 1202 + k * 28, W, 1190 + k * 28); st(3, 'rgba(60,0,10,.35)'); }
  [['ЗЕМЛЯ', 40], ['КОЖА', 380], ['ДЕРМА', 500], ['ЖИР', 890], ['МЫШЦА', 1210]].forEach(([l, y]) => { rr(20, y - 20, tw(l, 26, 900) + 30, 40, 8); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fill(); text(l, 35, y, 26, '#fff', { w: 900, align: 'left' }); });
  // канал раны
  ctx.beginPath(); ctx.moveTo(470, 330); ctx.lineTo(610, 330); ctx.lineTo(556, 1420); ctx.lineTo(524, 1420); ctx.closePath(); ctx.fillStyle = '#3a0c12'; ctx.fill(); st(4, OL2);
  ctx.beginPath(); ctx.moveTo(470, 330); ctx.lineTo(524, 1420); ctx.moveTo(610, 330); ctx.lineTo(556, 1420); st(10, 'rgba(200,20,30,.5)');
  for (let k = 0; k < 22; k++) { const r2 = rng(40 + k); const x0 = 300 + r2() * 480, d = seg(t, P[i].s + k * .07, P[i].s + k * .07 + 1.4); const yy = lerp(150, 800 + r2() * 560, eo(d)); const xx = lerp(x0, 528 + r2() * 26 - (1 - d) * 10, eo(d)); sporeF(xx, yy, r2() * TAU, seg(t, tWait, tWait + 1), t, k, 1.2); }
  if (t > tA) { const k = seg(t, tA, tA + .4); save(() => { ctx.globalAlpha = k; ctx.translate(840, 1000); ctx.scale(back(k), back(k)); circ(0, 0, 100); ctx.fillStyle = 'rgba(20,18,26,.92)'; ctx.fill(); st(6, '#8ac8ff'); text('O₂', 0, 6, 80, '#8ac8ff', { w: 900 }); ctx.beginPath(); ctx.moveTo(-70, 70); ctx.lineTo(70, -70); st(14, C.red); }); }
  vign(.4);
  chipTop('МИКРОСКОП ×1000', 1, '#8ac8ff');
  if (t < tA) tagF('СПОРЫ ИЗ ЗЕМЛИ', pk(t, i, 'споры', .3), '#fff', 1720);
  else tagF('ГЛУБОКО И БЕЗ ВОЗДУХА', seg(t, tA, tA + .3), C.red2, 1720);
}
function t4(t) {
  const i = 4, tC = wt(i, 'сводит'), tJ = wt(i, 'жевать'), tS = wt(i, 'странную'), tN = wt(i, 'сардоническая');
  const ex = t < tC ? 'neutral' : t < tS ? 'clench' : 'sardonic';
  const z = t > tS ? eo(seg(t, tS, tS + 1.2)) : 0;
  save(() => { ctx.translate(540, 700); ctx.scale(1 + z * .45, 1 + z * .45); ctx.translate(-540, -700 + z * 60);
    const eat = t > tJ && t < tS ? 1 : 0;
    guyBathroom(t, { expr: ex, sweat: t > tJ, pose: { arm: [[-.1, 0], [.1 + 2.3 * eat, 1.4 * eat]], head: Math.sin(t * 2) * .03 } });
    if (eat) save(() => { ctx.translate(780, 1010); ctx.rotate(-.3); rr(-60, -40, 120, 80, 18); fs('#e8b870', 4, OL2); rr(-52, -10, 104, 20, 8); ctx.fillStyle = '#8ac06a'; ctx.fill(); rr(-52, 10, 104, 12, 6); ctx.fillStyle = '#d9534f'; ctx.fill(); });
  });
  if (t > tC && t < tS) [-1, 1].forEach(d => save(() => { ctx.translate(540 + d * 200, 900); for (let q = 0; q < 3; q++) { ctx.beginPath(); ctx.arc(0, 0, 30 + q * 22, d > 0 ? -.7 : PI - .7, d > 0 ? .7 : PI + .7); st(7, `rgba(255,59,59,${.9 - q * .25})`); } }));
  if (t > tJ && t < tS) cross(860, 820, 1.1, C.red2, seg(t, tJ + .4, tJ + .7));
  chipTop('ДЕНЬ 7', 1);
  if (t < tJ) tagF('СВОДИТ ЧЕЛЮСТЬ', pk(t, i, 'сводит', .3), C.red2, 1240);
  else if (t < tS) tagF('НЕ МОЖЕШЬ ЖЕВАТЬ', seg(t, tJ, tJ + .3), C.red2, 1240);
  else tagF('САРДОНИЧЕСКАЯ УЛЫБКА', seg(t, tN, tN + .3), C.red2, 1460);
}
function t5(t) {
  const i = 5, tY = wt(i, 'один из'), tOff = wt(i, 'отключает'), tM = wt(i, 'мышцы');
  ctx.fillStyle = rg(540, 900, 50, 1300, ['#2a0e2a', '#10060f', '#050205']); ctx.fillRect(0, 0, W, H);
  const r = rng(8); for (let k = 0; k < 30; k++) { const x = r() * W, y = r() * H, s = 10 + r() * 40; glowAt(x, y + Math.sin(t + k) * 10, s * 2, `rgba(${180 + r() * 70},80,160,.12)`); }
  const neuron = (x, y, col, s = 1) => { save(() => { ctx.translate(x, y); ctx.scale(s, s); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(Math.cos(a) * 70, Math.sin(a) * 50, Math.cos(a + .3) * 120, Math.sin(a + .3) * 90); st(9, col); [-.4, .4].forEach(b => { ctx.beginPath(); ctx.moveTo(Math.cos(a + .3) * 120, Math.sin(a + .3) * 90); ctx.lineTo(Math.cos(a + .3 + b) * 160, Math.sin(a + .3 + b) * 120); st(4, col); }); } circ(0, 0, 56); ctx.fillStyle = rg(-10, -10, 4, 60, ['#fff', col]); ctx.fill(); st(4, OL2); circ(0, 0, 18); ctx.fillStyle = 'rgba(60,0,40,.5)'; ctx.fill(); }); };
  neuron(200, 1080, '#e8a0d0'); for (let k = 0; k < 6; k++) { rr(270 + k * 90, 1062, 76, 36, 18); fs('#f2d0e6', 3, OL2); }
  neuron(540, 420, '#7ad8a8'); for (let k = 0; k < 5; k++) { rr(522, 500 + k * 100, 36, 80, 18); fs('#b8f0d0', 3, OL2); } circ(540, 1040, 26); fs('#7ad8a8', 4, OL2);
  capText('ТОРМОЗНОЙ НЕЙРОН', 680, 400, 40, '#7ad8a8', { align: 'left' }); capText('СИГНАЛ К МЫШЦЕ', 80, 1260, 40, '#e8a0d0', { align: 'left' });
  const off = seg(t, tOff, tOff + .6);
  for (let q = 0; q < 3; q++) { const k = (t * 1.1 + q / 3) % 1; if (off < 1) { circ(540, lerp(480, 1010, k), 14); ctx.fillStyle = `rgba(160,255,200,${1 - off})`; ctx.fill(); glowAt(540, lerp(480, 1010, k), 40, `rgba(160,255,200,${.4 * (1 - off)})`); } }
  for (let q = 0; q < 4; q++) { const k = (t * 1.5 + q / 4) % 1; const x = lerp(260, 820, k); circ(x, 1080, 12); ctx.fillStyle = '#ffd0e6'; ctx.fill(); glowAt(x, 1080, 36, 'rgba(255,200,230,.4)'); }
  const ky = seg(t, tY, tY + 1.4);
  for (let q = 0; q < 26; q++) { const r2 = rng(70 + q); const a = r2() * TAU, d = 30 + r2() * 40; const x = lerp(-80 + r2() * 300, 540 + Math.cos(a) * d, eo(ky)), y = lerp(r2() * H, 1040 + Math.sin(a) * d * .8, eo(ky)); circ(x, y, 10); ctx.fillStyle = C.red; ctx.fill(); st(2.5, OL2); glowAt(x, y, 30, 'rgba(255,40,40,.35)'); }
  if (off > 0) save(() => { ctx.translate(540, 1040); ctx.globalAlpha = off; ctx.beginPath(); ctx.moveTo(-60, -60); ctx.lineTo(60, 60); ctx.moveTo(60, -60); ctx.lineTo(-60, 60); st(18, C.red); });
  const con = clamp(seg(t, tM, tM + .5) + off * .3);
  save(() => { ctx.translate(900, 1080); if (con > .3) shake(t, .12, 5); const w = lerp(300, 200, con), h = lerp(170, 240, con); ell(0, 0, w / 2, h / 2); ctx.fillStyle = rg(-20, -20, 10, w / 2, [con > .3 ? '#ff6a72' : '#d08080', con > .3 ? '#a01a2a' : '#904050']); ctx.fill(); st(4, OL2);
    for (let k = -4; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(-w / 2 + 24, k * h / 11); ctx.quadraticCurveTo(0, k * h / 11 + 8, w / 2 - 24, k * h / 11); st(2.5, 'rgba(60,0,10,.45)'); }
    capText('МЫШЦА', 0, h / 2 + 50, 40, '#ff9aa0'); });
  capText('ТЕТАНОСПАЗМИН', 540, 200, 90, C.red, { glow: 'rgba(255,40,40,.6)' });
  if (t < tOff) tagF('ОДИН ИЗ САМЫХ СИЛЬНЫХ ЯДОВ', pk(t, i, 'один из', .3), C.red2, 1460);
  else if (t < tM) tagF('ТОРМОЗА ОТКЛЮЧЕНЫ', seg(t, tOff, tOff + .3), C.red2, 1460);
  else tagF('МЫШЦЫ НЕ РАССЛАБЛЯЮТСЯ', seg(t, tM, tM + .3), C.red2, 1460);
}
function t6(t) {
  const i = 6, parts = [['шея', 0], ['живот', 1], ['спина', 2]].map(([w, k]) => [wt(i, w), k]);
  const tSp = wt(i, 'судороги'), trig = [wt(i, 'от света'), wt(i, 'от звука'), wt(i, 'от прикосновения')];
  let spasm = 0; trig.forEach(tt => { if (t > tt) spasm = Math.max(spasm, 1 - seg(t, tt, tt + .6)); }); if (t > tSp && t < trig[0]) spasm = Math.max(spasm, .5 * (1 - seg(t, tSp, tSp + .6)));
  const lampOn = t > trig[0] ? 1 : 0;
  save(() => { shake(t, spasm * .4, 10); bedroom(t, lampOn); });
  if (t > trig[0] && t < trig[0] + .35) { ctx.fillStyle = `rgba(255,250,220,${.75 * (1 - seg(t, trig[0], trig[0] + .35))})`; ctx.fillRect(0, 0, W, H); }
  const s = 2.0, fx = 540, fy = 1760; const rig = seg(t, parts[0][0], parts[2][0] + .5);
  save(() => { shake(t, spasm, 18); shadowE(fx, fy + 10, 140);
    fig(fx, fy, s, { ...PJ, lwpx: 4, pose: { arm: [[-.22 - spasm * .6, -.7 * rig - spasm], [.22 + spasm * .6, .7 * rig + spasm]], leg: [[-.05, 0], [.05, 0]], lean: -.1 * spasm, head: -.18 * spasm }, expr: spasm > .2 ? 'sardonic' : t > parts[0][0] ? 'clench' : 'tired', sweat: true, pale: true });
    const Y = k => fy - [500, 760 - 200, 760][k] * s / 1.0;
    parts.forEach(([tt, k]) => { const kk = seg(t, tt, tt + .3); if (kk <= 0) return; const yy = [fy - 505 * s, fy - 380 * s, fy - 430 * s][k], rx = [60, 90, 120][k] * s, ry = [30, 60, 110][k] * s; save(() => { ctx.globalAlpha = .6 * kk * (.8 + .2 * Math.sin(t * 8)); ctx.fillStyle = rg(fx, yy, 5, rx, ['rgba(255,40,40,.95)', 'rgba(255,40,40,0)']); ell(fx, yy, rx, ry); ctx.fill(); }); });
  });
  // телефон звонит
  save(() => { ctx.translate(150, 1035); rr(-34, -60, 68, 120, 12); fs('#1a1a22', 4, OL2); rr(-28, -50, 56, 96, 6); ctx.fillStyle = t > trig[1] ? '#7affc4' : '#20283a'; ctx.fill(); if (t > trig[1]) { ctx.translate(Math.sin(t * 80) * 4, 0); for (let q = 1; q <= 3; q++) { ctx.beginPath(); ctx.arc(0, 0, 60 + q * 22, -.6, .6); st(5, '#7affc4'); ctx.beginPath(); ctx.arc(0, 0, 60 + q * 22, PI - .6, PI + .6); st(5, '#7affc4'); } } });
  // рука касается плеча
  const kh = seg(t, trig[2] - .3, trig[2]);
  if (kh > 0) save(() => { ctx.translate(lerp(1180, 820, eo(kh)), 830); ctx.rotate(.2); rr(0, -30, 400, 60, 30); fs('#c97a5a', 4, OL2); ell(-10, 0, 46, 38); fs('#eab896', 4, OL2); for (let q = 0; q < 4; q++) { rr(-80, -30 + q * 16, 50, 14, 7); fs('#eab896', 3, OL2); } });
  chipTop('ДЕНЬ 10', 1);
  if (t < tSp) tagF('ВСЁ ТЕЛО КАМЕННОЕ', pk(t, i, 'шея', .3), C.red2, 300);
  else tagF(t < trig[0] ? 'СУДОРОГИ' : t < trig[1] ? 'ОТ СВЕТА' : t < trig[2] ? 'ОТ ЗВУКА' : 'ОТ ПРИКОСНОВЕНИЯ', 1, C.red2, 300);
}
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
function t7(t) {
  const i = 7, tArc = P[i].s + .2, tBone = wt(i, 'сломать'), tC = wt(i, 'в сознании');
  const arc = eo(seg(t, tArc, tArc + 1.2));
  window.__clock = .3; ward(t, .15);
  bigBed(540, 1350, 1.05);
  save(() => { shake(t, arc * .12, 6); archBodyF(t, arc, t > tC ? 'scared' : 'sardonic', 560, 1300, 1.55); });
  // монитор
  save(() => { ctx.translate(900, 760); rr(-130, -100, 260, 190, 14); fs('#20262e', 4, OL2); rr(-114, -84, 228, 158, 6); ctx.fillStyle = '#050a08'; ctx.fill(); ctx.beginPath(); for (let x = 0; x < 220; x++) { const ph = ((x / 220 * 3 - t * 2.4) % 1 + 1) % 1; const y = ph > .45 && ph < .5 ? -40 : ph > .5 && ph < .55 ? 24 : 0; x ? ctx.lineTo(-110 + x, -10 + y) : ctx.moveTo(-110, -10 + y); } st(3, '#ff5a64'); text('148', 70, 50, 38, '#ff5a64', { f: 'Russo', w: 400 }); text('ЧСС', -60, 50, 22, '#ff5a64', { w: 800 }); });
  if (t > tBone) { const k = seg(t, tBone, tBone + .3); save(() => { ctx.globalAlpha = k; ctx.translate(540, 820); ctx.scale(back(k), back(k)); ctx.beginPath(); ctx.moveTo(-40, -60); ctx.lineTo(0, -10); ctx.lineTo(-20, 6); ctx.lineTo(34, 66); st(12, C.red); capText('ХРУСТ', 170, 0, 64, C.red); }); }
  if (t > tC) { const k = seg(t, tC, tC + .3); save(() => { ctx.globalAlpha = k; ctx.translate(250, 560); ctx.scale(back(k), back(k)); ell(0, 0, 110, 62); fs('#f4f1ea', 5, OL2); circ(0, 0, 36); ctx.fillStyle = '#4a6a5a'; ctx.fill(); circ(0, 0, 16); ctx.fillStyle = '#111'; ctx.fill(); circ(-10, -10, 7); ctx.fillStyle = '#fff'; ctx.fill(); }); }
  chipTop('ДЕНЬ 11', 1);
  if (t < tBone) tagF('СПИНУ ВЫГИБАЕТ ДУГОЙ', pk(t, i, 'спину', .3), C.red2, 1700);
  else if (t < tC) tagF('МОЖНО СЛОМАТЬ КОСТИ', seg(t, tBone, tBone + .3), C.red2, 1700);
  else tagF('И ТЫ В СОЗНАНИИ', seg(t, tC, tC + .3), C.red2, 1700);
}
function t8(t) {
  const i = 8, tChest = wt(i, 'когда сводит'), tNo = wt(i, 'не можешь');
  const fail = seg(t, tChest, tNo + .4), br = Math.sin(t * 3.4) * (1 - fail) * .5 + .5 * (1 - fail);
  const spo = Math.round(lerp(98, 74, seg(t, tChest, P[i].e + .3)));
  ctx.fillStyle = '#0a0c10'; ctx.fillRect(0, 0, W, H);
  // негатоскоп
  rr(60, 240, 960, 1220, 20); fs('#2a2e36', 6, OL2); rr(90, 270, 900, 1160, 8); ctx.fillStyle = rg(540, 850, 50, 800, ['#3a5a7a', '#122030']); ctx.fill();
  save(() => { ctx.translate(540, 830); shake(t, fail * .08, 5);
    for (let k = 0; k < 12; k++) { rr(-24, -420 + k * 66, 48, 54, 10); ctx.fillStyle = 'rgba(230,240,250,.75)'; ctx.fill(); }
    [-1, 1].forEach(d => { ctx.beginPath(); ctx.moveTo(d * 30, -430); ctx.quadraticCurveTo(d * 200, -470, d * 330, -420); st(22, 'rgba(230,240,250,.7)');
      const s = 1 + br * .1; ctx.save(); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(d * 40, -360); ctx.bezierCurveTo(d * 260, -400, d * 320, 120, d * 260, 300); ctx.quadraticCurveTo(d * 140, 340, d * 50, 240); ctx.closePath(); ctx.fillStyle = `rgba(${40 + fail * 160},${70 - fail * 40},${100 - fail * 60},.55)`; ctx.fill(); st(4, 'rgba(200,230,255,.5)'); ctx.restore();
      for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.moveTo(d * 26, -360 + k * 80); ctx.quadraticCurveTo(d * 300, -400 + k * 86, d * 350, -260 + k * 86); st(14, `rgba(${230 + fail * 25},${240 - fail * 170},${250 - fail * 180},${.6 + fail * .3})`); } });
    ell(-60, 120, 110, 140); ctx.fillStyle = 'rgba(200,220,240,.25)'; ctx.fill();
    if (fail > .4) for (let q = 0; q < 6; q++) { const a = q * 1.05; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 420, Math.sin(a) * 380); ctx.lineTo(Math.cos(a) * 340, Math.sin(a) * 300); st(10, C.red); }
  });
  text('R', 140, 330, 40, 'rgba(255,255,255,.6)', { w: 900 });
  rr(700, 80, 340, 140, 18); fs('rgba(10,12,18,.95)', 4, spo < 90 ? C.red : '#7affc4'); text('SpO₂', 740, 120, 30, 'rgba(255,255,255,.7)', { w: 800, align: 'left' }); text(spo + '%', 880, 172, 76, spo < 90 ? C.red : '#7affc4', { f: 'Russo', w: 400 });
  if (t < tChest) tagF('САМОЕ ОПАСНОЕ — ДЫХАНИЕ', pk(t, i, 'самое', .3), '#fff', 1720);
  else tagF('НЕ МОЖЕШЬ ВДОХНУТЬ', seg(t, tNo, tNo + .3), C.red2, 1720);
}
function t9(t) {
  const i = 9, tA = wt(i, 'антитоксин'), tWk = wt(i, 'неделями'), tAll = wt(i, 'выживают');
  window.__clock = t > tWk ? 6 : .3; ward(t, .35);
  bigBed(560, 1350, 1.05);
  fig(900, 1290, 1.45, { ...PJ, lwpx: 4, fall: 1, pose: { arm: [[-.2, 0], [.2, 0]] }, expr: 'closed', pale: true });
  // ИВЛ
  save(() => { ctx.translate(130, 1000); rr(-100, -260, 200, 520, 16); fs('#d8dde4', 4, OL2); rr(-80, -230, 160, 110, 8); ctx.fillStyle = '#071410'; ctx.fill(); ctx.beginPath(); for (let x = 0; x < 150; x++) { x ? ctx.lineTo(-75 + x, -170 - Math.max(0, Math.sin(x / 150 * TAU * 2 - t * 4)) * 34) : ctx.moveTo(-75, -170); } st(3, '#7affc4'); text('ИВЛ', 0, -90, 30, '#333', { w: 900 }); for (let q = 0; q < 3; q++) { circ(-50 + q * 50, -30, 16); fs('#9aa3b5', 3, OL2); } rr(-70, 20, 140, 180, 10); ctx.fillStyle = 'rgba(160,200,220,.5)'; ctx.fill(); st(3, OL2); const bel = .5 + .5 * Math.sin(t * 2.6); rr(-50, 40 + 60 * bel, 100, 140 - 60 * bel, 8); ctx.fillStyle = '#7ab0d0'; ctx.fill(); });
  ctx.beginPath(); ctx.moveTo(230, 900); ctx.bezierCurveTo(300, 1100, 280, 1200, 300, 1240); st(18, '#9ad0e0'); st(4, 'rgba(255,255,255,.5)');
  // монитор
  save(() => { ctx.translate(880, 640); rr(-170, -130, 340, 250, 14); fs('#20262e', 4, OL2); rr(-152, -112, 304, 214, 6); ctx.fillStyle = '#050a08'; ctx.fill();
    [['#7affc4', -60], ['#ffcf6b', 0], ['#8ab4ff', 60]].forEach(([c, y], k) => { ctx.beginPath(); for (let x = 0; x < 200; x++) { const ph = ((x / 200 * 3 - t * 1.4 - k * .3) % 1 + 1) % 1; const yy = k === 0 ? (ph > .45 && ph < .5 ? -24 : ph > .5 && ph < .55 ? 14 : 0) : Math.sin(x * .08 - t * 3 + k) * 10; x ? ctx.lineTo(-145 + x, y + yy) : ctx.moveTo(-145, y + yy); } st(2.5, c); });
    text('92', 110, -60, 40, '#7affc4', { f: 'Russo', w: 400 }); text('96%', 110, 0, 32, '#ffcf6b', { f: 'Russo', w: 400 }); text('18', 110, 60, 32, '#8ab4ff', { f: 'Russo', w: 400 }); });
  // капельница
  ctx.beginPath(); ctx.moveTo(560, 240); ctx.lineTo(560, 1300); st(8, '#8a93a3'); ctx.beginPath(); ctx.moveTo(500, 240); ctx.lineTo(620, 240); st(6, '#8a93a3');
  rr(500, 250, 120, 170, 22); fs('rgba(220,240,255,.8)', 4, OL2); rr(512, 300, 96, 110, 14); ctx.fillStyle = 'rgba(255,190,110,.7)'; ctx.fill();
  if (t > tA) { rr(480, 430, 160, 40, 8); fs(C.red2, 3, OL2); text('АНТИТОКСИН', 560, 450, 20, '#fff', { w: 900 }); }
  const dr = (t * 1.2) % 1; ell(560, 490 + dr * 40, 5, 7); ctx.fillStyle = 'rgba(255,190,110,.9)'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(560, 470); ctx.bezierCurveTo(600, 800, 700, 1000, 760, 1200); st(4, 'rgba(220,240,255,.8)');
  // календарь
  if (t > tWk) { const k = seg(t, tWk, tWk + .3); save(() => { ctx.translate(300, 340); ctx.scale(back(k), back(k)); rr(-110, -90, 220, 200, 14); fs('#efe9de', 4, OL2); rr(-110, -90, 220, 54, [14, 14, 0, 0]); ctx.fillStyle = C.red2; ctx.fill(); const n = 1 + Math.floor(seg(t, tWk, tAll) * 20); text(String(n), 0, 40, 90, '#1a1418', { f: 'Russo', w: 400 }); text('ДЕНЬ', 0, -63, 26, '#fff', { w: 900 }); }); }
  chipTop(t < tWk ? 'РЕАНИМАЦИЯ' : 'НЕДЕЛИ', 1, '#7affc4');
  if (t < tA) tagF('СОН + АППАРАТ ДЫХАНИЯ', pk(t, i, 'погружают', .3), '#fff', 1720);
  else if (t < tAll) tagF('АНТИТОКСИН', seg(t, tA, tA + .3), '#fff', 1720);
  else tagF('ВЫЖИВАЮТ НЕ ВСЕ', seg(t, tAll, tAll + .3), C.red2, 1720);
}
function shieldIcon(crack) {
  ctx.beginPath(); ctx.moveTo(0, -150); ctx.quadraticCurveTo(90, -110, 130, -120); ctx.quadraticCurveTo(140, 60, 0, 160); ctx.quadraticCurveTo(-140, 60, -130, -120); ctx.quadraticCurveTo(-90, -110, 0, -150); ctx.closePath();
  ctx.fillStyle = lg(0, -150, 0, 160, ['#9affd4', '#2e8a6a', '#145a44']); ctx.fill(); st(6, OL2);
  ctx.beginPath(); ctx.moveTo(0, -120); ctx.quadraticCurveTo(70, -90, 100, -96); ctx.quadraticCurveTo(108, 40, 0, 126); ctx.quadraticCurveTo(-108, 40, -100, -96); ctx.quadraticCurveTo(-70, -90, 0, -120); st(4, 'rgba(255,255,255,.35)');
  ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(-10, 40); ctx.lineTo(60, -40); st(18, '#fff');
  if (crack > 0) { ctx.beginPath(); ctx.moveTo(0, -150); ctx.lineTo(-20, -60); ctx.lineTo(20, -10); ctx.lineTo(-10, 60); ctx.lineTo(10, 160); st(12 * crack, '#08070a'); }
}
function t10(t) {
  const i = 10, tNo = wt(i, 'не получаешь'), tAg = wt(i, 'может прийти');
  if (t < tAg) {
    wheelBg(t, 'blue');
    capText('ПОВОРОТ', 540, 300, 120, '#ffcf6b', { glow: 'rgba(255,200,100,.5)' });
    const crack = seg(t, tNo, tNo + .4), fall = seg(t, tNo + .5, tNo + 1.2);
    save(() => { ctx.translate(540, 960); ctx.scale(2.2, 2.2); if (crack > 0 && crack < 1) shake(t, 1 - crack, 6);
      [-1, 1].forEach(d => save(() => { ctx.beginPath(); ctx.rect(d < 0 ? -200 : 0, -200, 200, 400); ctx.clip(); ctx.translate(d * 60 * fall, 100 * fall * fall); ctx.rotate(d * .25 * fall); ctx.globalAlpha = 1 - fall * .6; shieldIcon(crack); })); });
    capText('ИММУНИТЕТ', 540, 1360, 90, '#fff');
    tagF('ПОСЛЕ БОЛЕЗНИ — НЕТ', seg(t, tNo, tNo + .3), C.red2, 1480);
  } else {
    wheelBg(t, 'red');
    const k = seg(t, tAg, tAg + .4);
    archCard(540, ACY, 'tetanus', 'СТОЛБНЯК', { t, sc: 1.2 * back(k), win: true });
    selector(t, true);
    stamp(830, 640, '×2', C.red, seg(t, tAg + .2, tAg + .5), .15, 120);
    capText('СНОВА', 540, 330, 140, C.red, { glow: 'rgba(255,40,40,.6)' });
    tagF('МОЖНО ЗАБОЛЕТЬ СНОВА', seg(t, tAg, tAg + .3), C.red2, 1420);
  }
}
function t11(t) {
  const i = 11, tQ = wt(i, 'когда'), tNext = wt(i, 'какую');
  if (t < tNext) {
    // кабинет: медсестра делает прививку
    ward(t, 0); window.__clock = .3;
    const inj = seg(t, P[i].s + .4, P[i].s + 1.2);
    fig(400, 1780, 1.9, { ...GUYM, lwpx: 4, sleeve: '#eab896', pose: { arm: [[-.1, 0], [.15, .1]], head: .08 }, expr: inj > .7 && inj < 1 ? 'clench' : 'neutral', look: [1, 0] });
    fig(830, 1800, 1.9, { female: true, hair: 'short', hairCol: '#3a2418', dress: '#e8f2f6', apron: '#d0e6ee', lwpx: 4, pose: { arm: [[-1.3 - .1 * inj, -.6], [.2, .1]], head: -.1 }, expr: 'happy', look: [-1, 0] });
    save(() => { ctx.translate(lerp(640, 590, inj), 1010); ctx.rotate(-1.9); ctx.scale(1.4, 1.4); vaccineCard(); });
    const k2 = pk(t, i, 'раз в десять', .4);
    if (k2 > 0) save(() => { ctx.translate(820, 420); ctx.scale(back(k2), back(k2)); rr(-150, -130, 300, 260, 20); fs('#efe9de', 5, OL2); rr(-150, -130, 300, 70, [20, 20, 0, 0]); ctx.fillStyle = C.red2; ctx.fill(); [-80, 80].forEach(x => { rr(x - 9, -152, 18, 44, 9); fs('#9aa3b5', 3, OL2); }); text('КАЖДЫЕ', 0, -94, 30, '#fff', { w: 900 }); text('10', 0, 20, 120, '#1a1418', { f: 'Russo', w: 400 }); text('ЛЕТ', 0, 96, 34, '#5a4a40', { w: 900 }); });
    chipTop('ЗАЩИТА', 1, '#7affc4');
    if (t > tQ) tagF('КОГДА ТЫ ДЕЛАЛ СВОЮ?', seg(t, tQ, tQ + .3), C.red2, 1400);
  } else {
    wheelScene(t, tNext, P[i].e, 20, { mystery: true });
    tagF('ПИШИ В КОММЕНТАРИЯХ', pk(t, i, 'пиши', .3), C.red2, 1460);
  }
}
function vaccineCard() {
  save(() => { rr(-16, -130, 32, 30, 6); fs('#c9cfd8', 3, OL2); rr(-6, -100, 12, 40, 4); fs('#c9cfd8', 3, OL2); rr(-40, -62, 80, 14, 6); fs('#c9cfd8', 3, OL2);
    rr(-28, -48, 56, 120, 10); fs('rgba(220,240,255,.8)', 4, OL2); rr(-22, 0, 44, 66, 8); ctx.fillStyle = '#7affc4'; ctx.fill();
    for (let q = 0; q < 4; q++) { ctx.beginPath(); ctx.moveTo(-28, -30 + q * 24); ctx.lineTo(-12, -30 + q * 24); st(3, OL2); }
    ctx.beginPath(); ctx.moveTo(0, 72); ctx.lineTo(0, 130); st(5, '#dfe6f5'); });
}
// субтитры: узкий шрифт, как в референсе
function captions3(t) {
  let ch = null;
  for (let i = 0; i < P.length; i++) { const cs = CHUNKS[i]; for (let k = 0; k < cs.length; k++) { const s0 = cs[k][0][1] - .05; const e0 = k + 1 < cs.length ? cs[k + 1][0][1] - .05 : P[i].e + .35; if (t >= s0 && t < e0) ch = cs[k]; } }
  if (!ch) return;
  const size = 92; ctx.font = `700 ${size}px Osw`; const sp = ctx.measureText(' ').width; const widths = ch.map(([w]) => ctx.measureText(w).width);
  const total = widths.reduce((a, b) => a + b, 0) + sp * (ch.length - 1); const sc = total > 980 ? 980 / total : 1;
  let x = 540 - total * sc / 2;
  ch.forEach(([w, wt0], k) => { const k1 = seg(t, wt0 - .05, wt0 + .1); if (k1 > 0) save(() => { ctx.translate(x + widths[k] * sc / 2, 1600); const b = .8 + .2 * back(k1); ctx.scale(sc * b, sc * b); ctx.shadowColor = 'rgba(0,0,0,.9)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 6; text(w, 0, 0, size, HL[w] ? '#ff3b4b' : '#ffffff', { f: 'Osw', w: 700, lw: 12, stroke: '#08060a' }); }); x += (widths[k] + sp) * sc; });
}
