// ---------- «Колесо болезней» v2: тёмный стиль, лента карточек, естественные персонажи ----------
Object.assign(C, { red: '#ff3b3b', red2: '#c8102e', toxic: '#ff3b3b', candle: '#ffb347', blood: '#e5484d', cream: '#efe3c8', wood: '#7a5234', plum: '#5b2b6b', panelOL: '#141016' });
const OL2 = '#17121a';

// ---------- рамка-«окно» сцены ----------
const PY = 690, PHh = 720;
function panel(fn) {
  save(() => { ctx.beginPath(); ctx.rect(0, PY, W, PHh); ctx.clip(); ctx.translate(0, PY); fn(); });
  ctx.fillStyle = lg(0, PY, 0, PY + 90, ['rgba(8,7,10,1)', 'rgba(8,7,10,0)']); ctx.fillRect(0, PY, W, 90);
  ctx.fillStyle = lg(0, PY + PHh - 110, 0, PY + PHh, ['rgba(8,7,10,0)', 'rgba(8,7,10,1)']); ctx.fillRect(0, PY + PHh - 110, W, 110);
}
function darkBg(t) {
  ctx.fillStyle = '#08070a'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = rg(540, 1000, 50, 1100, ['rgba(60,20,30,.35)', 'rgba(0,0,0,0)']); ctx.fillRect(0, 0, W, H);
  const r = rng(9); for (let i = 0; i < 50; i++) { const x = r() * W, y = r() * H; circ(x, y, 1 + r() * 1.6); ctx.fillStyle = `rgba(255,255,255,${.05 + .12 * Math.abs(Math.sin(t * .7 + i))})`; ctx.fill(); }
}
// плашка под сценой
function tag(label, k = 1, col = '#fff', y = PY + PHh - 70) {
  if (k <= 0) return;
  save(() => {
    ctx.translate(540, y); const b = back(k); ctx.scale(b, b); ctx.globalAlpha = clamp(k * 2);
    const w = tw(label, 36, 800) + 56; rr(-w / 2, -32, w, 64, 14); ctx.fillStyle = col === '#fff' ? 'rgba(14,12,16,.92)' : col; ctx.fill(); rr(-w / 2, -32, w, 64, 14); st(3, col === '#fff' ? 'rgba(255,255,255,.85)' : 'rgba(0,0,0,.4)');
    text(label, 0, 2, 36, '#fff', { w: 800 });
  });
}
// шкала времени сверху
function timeline(k, label) {
  const x0 = 290, x1 = 790, y = 440;
  rr(x0, y - 16, x1 - x0, 32, 16); ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fill(); rr(x0, y - 16, x1 - x0, 32, 16); st(3, 'rgba(255,255,255,.5)');
  const xx = lerp(x0 + 16, x1 - 16, clamp(k));
  rr(x0 + 4, y - 12, xx - x0, 24, 12); ctx.fillStyle = C.red2; ctx.fill();
  circ(xx, y, 15); ctx.fillStyle = '#fff'; ctx.fill(); circ(xx, y, 9); ctx.fillStyle = C.red; ctx.fill();
  text('ИЮЛЬ', x0 + 8, y + 36, 18, 'rgba(255,255,255,.5)', { w: 700, align: 'left' }); text('СЕНТЯБРЬ', x1 - 8, y + 36, 18, 'rgba(255,255,255,.5)', { w: 700, align: 'right' });
  const w = tw(label, 44, 800) + 60; rr(540 - w / 2, 488, w, 76, 16); ctx.fillStyle = 'rgba(14,12,16,.95)'; ctx.fill(); rr(540 - w / 2, 488, w, 76, 16); st(3, 'rgba(255,255,255,.8)');
  text(label, 540, 528, 44, '#fff', { w: 800 });
}

// ---------- естественный персонаж ----------
function limb(x0, y0, a1, L1, a2, L2, w, col, lw) {
  const x1 = x0 + Math.sin(a1) * L1, y1 = y0 + Math.cos(a1) * L1, x2 = x1 + Math.sin(a2) * L2, y2 = y1 + Math.cos(a2) * L2;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.lineWidth = w + lw * 2; ctx.strokeStyle = OL2; ctx.stroke(); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke();
  return [x2, y2, a2];
}
function head(o, lw) {
  const sk = o.skin || '#eab896', ex = o.expr || 'neutral', lk = o.look || [0, 0], talk = o.talk || 0;
  // волосы сзади / чепец
  if (o.hair === 'coif') { ell(0, -6, 60, 66); fs('#ece6d8', 0); st(lw, OL2); }
  if (o.hair === 'long') { ctx.beginPath(); ctx.moveTo(-50, -10); ctx.quadraticCurveTo(-64, 60, -40, 90); ctx.lineTo(40, 90); ctx.quadraticCurveTo(64, 60, 50, -10); ctx.closePath(); fs(o.hairCol || '#6b4226', 0); st(lw, OL2); }
  // уши
  [-1, 1].forEach(d => { ell(d * 43, 6, 9, 14); fs(sk, 0); st(lw, OL2); });
  // лицо
  ctx.beginPath(); ctx.moveTo(-42, -18); ctx.bezierCurveTo(-44, 30, -24, 58, 0, 60); ctx.bezierCurveTo(24, 58, 44, 30, 42, -18); ctx.bezierCurveTo(40, -62, -40, -62, -42, -18); ctx.closePath();
  ctx.fillStyle = sk; ctx.fill();
  save(() => { ctx.clip(); ctx.fillStyle = 'rgba(120,50,40,.12)'; ctx.fillRect(14, -70, 40, 140); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(-50, -70, 26, 140); if (o.pale) { ctx.fillStyle = 'rgba(170,190,200,.25)'; ctx.fillRect(-60, -80, 120, 160); } });
  ctx.beginPath(); ctx.moveTo(-42, -18); ctx.bezierCurveTo(-44, 30, -24, 58, 0, 60); ctx.bezierCurveTo(24, 58, 44, 30, 42, -18); ctx.bezierCurveTo(40, -62, -40, -62, -42, -18); ctx.closePath(); st(lw, OL2);
  // глаза
  const tired = ex === 'tired' || ex === 'pain', scared = ex === 'scared';
  const T = window.__T || 0, bseed = ((o.shirt || o.dress || '').length * .37 + (o.hairCol || 'aaa').charCodeAt(2) * .013) % 1, blink = ex !== 'scared' && ((T * .33 + bseed) % 1) < .035;
  [-1, 1].forEach(d => {
    const x = d * 17, y = 2;
    if (ex === 'closed' || blink) { ctx.beginPath(); ctx.moveTo(x - 9, y); ctx.quadraticCurveTo(x, y + 5, x + 9, y); st(lw, OL2); return; }
    const ew = scared ? 12 : 11, eh = scared ? 10 : 8;
    ell(x, y, ew, eh); ctx.fillStyle = '#f6f1ea'; ctx.fill();
    save(() => { ell(x, y, ew, eh); ctx.clip(); circ(x + lk[0] * 4, y + lk[1] * 3, scared ? 3.8 : 5.5); ctx.fillStyle = o.eye || '#4a6a5a'; ctx.fill(); circ(x + lk[0] * 4, y + lk[1] * 3, scared ? 2 : 2.8); ctx.fillStyle = '#111'; ctx.fill(); circ(x + lk[0] * 4 - 1.8, y + lk[1] * 3 - 2, 1.3); ctx.fillStyle = '#fff'; ctx.fill();
      if (tired) { ctx.fillStyle = sk; ctx.fillRect(x - 14, y - 12, 28, 11); } });
    ell(x, y, ew, eh); st(lw * .8, OL2);
    if (tired) { ctx.beginPath(); ctx.moveTo(x - ew, y - 1); ctx.lineTo(x + ew, y - 1); st(lw, OL2); ctx.beginPath(); ctx.arc(x, y + 6, 10, .3, PI - .3); st(lw * 1.2, 'rgba(110,50,70,.45)'); }
  });
  // брови
  const bt = { neutral: 0, happy: -.05, tired: .18, pain: .3, scared: -.25, open: -.1, closed: 0, sardonic: -.32 }[ex] || 0;
  [-1, 1].forEach(d => { save(() => { ctx.translate(d * 17, -16 - (scared ? 4 : 0)); ctx.rotate(-d * bt); ctx.beginPath(); ctx.moveTo(-10, 0); ctx.quadraticCurveTo(0, -4, 10, 0); st(lw * 1.3, o.browCol || '#3a2418'); }); });
  // нос
  ctx.beginPath(); ctx.moveTo(3, 6); ctx.quadraticCurveTo(-4, 20, -2, 24); ctx.quadraticCurveTo(2, 26, 6, 24); st(lw * .8, 'rgba(60,30,25,.7)');
  // рот
  const op = Math.max(talk, ex === 'scared' || ex === 'open' ? .7 : 0, ex === 'pain' ? .35 : 0);
  if (ex === 'sardonic' || ex === 'clench') { // сжатые зубы / сардоническая улыбка
    const wd = ex === 'sardonic' ? 22 : 15, up = ex === 'sardonic' ? -6 : 0;
    ctx.beginPath(); ctx.moveTo(-wd, 34 + up); ctx.quadraticCurveTo(0, 48, wd, 34 + up); ctx.quadraticCurveTo(0, 38, -wd, 34 + up); ctx.closePath(); ctx.fillStyle = '#f4efe4'; ctx.fill();
    for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(k * wd / 4, 34); ctx.lineTo(k * wd / 4, 44); st(lw * .5, 'rgba(60,40,40,.6)'); }
    ctx.beginPath(); ctx.moveTo(-wd, 34 + up); ctx.quadraticCurveTo(0, 41, wd, 34 + up); st(lw * .6, 'rgba(60,40,40,.6)');
    ctx.beginPath(); ctx.moveTo(-wd, 34 + up); ctx.quadraticCurveTo(0, 48, wd, 34 + up); ctx.quadraticCurveTo(0, 38, -wd, 34 + up); ctx.closePath(); st(lw, OL2);
    [-1, 1].forEach(d => { ctx.beginPath(); ctx.moveTo(d * (wd + 4), 28 + up); ctx.quadraticCurveTo(d * (wd + 10), 36, d * (wd + 2), 46); st(lw * .7, 'rgba(90,40,40,.5)'); });
  } else
  if (op > .05) { ell(0, 38, 8 + op * 2, 2 + op * 8); ctx.fillStyle = '#5a1f25'; ctx.fill(); st(lw * .8, OL2); }
  else if (ex === 'happy') { ctx.beginPath(); ctx.arc(0, 32, 12, .3, PI - .3); st(lw, OL2); }
  else if (tired) { ctx.beginPath(); ctx.moveTo(-9, 40); ctx.quadraticCurveTo(0, 36, 9, 40); st(lw, OL2); }
  else { ctx.beginPath(); ctx.moveTo(-8, 38); ctx.lineTo(8, 38); st(lw, OL2); }
  if (o.sweat) { ctx.beginPath(); ctx.moveTo(34, -30); ctx.quadraticCurveTo(42, -16, 36, -10); ctx.quadraticCurveTo(28, -16, 34, -30); ctx.fillStyle = '#bfe6ff'; ctx.fill(); st(lw * .6, OL2); }
  // волосы спереди
  const hc = o.hairCol || '#5a3a26';
  if (o.hair === 'guy') {
    ctx.beginPath(); ctx.moveTo(-46, 8); ctx.bezierCurveTo(-58, -52, -22, -80, 6, -76); ctx.bezierCurveTo(42, -74, 60, -44, 46, 6);
    ctx.lineTo(42, -20); ctx.lineTo(32, -12); ctx.lineTo(26, -32); ctx.lineTo(12, -20); ctx.lineTo(4, -38); ctx.lineTo(-10, -24); ctx.lineTo(-20, -38); ctx.lineTo(-30, -22); ctx.lineTo(-40, -4); ctx.closePath();
    fs(hc, 0); st(lw, OL2);
    ctx.beginPath(); ctx.moveTo(-20, -60); ctx.quadraticCurveTo(0, -56, 12, -44); ctx.moveTo(10, -66); ctx.quadraticCurveTo(30, -58, 34, -40); st(lw * .8, 'rgba(255,220,180,.25)');
  } else if (o.hair === 'coif') {
    ctx.beginPath(); ctx.moveTo(-50, 22); ctx.bezierCurveTo(-60, -60, 60, -60, 50, 22); ctx.lineTo(42, 18); ctx.bezierCurveTo(46, -40, -46, -40, -42, 18); ctx.closePath(); fs('#f2ede2', 0); st(lw, OL2);
    ctx.beginPath(); ctx.moveTo(-30, -24); ctx.quadraticCurveTo(0, -34, 30, -24); st(lw * .8, 'rgba(0,0,0,.12)');
    ctx.beginPath(); ctx.moveTo(-36, -18); ctx.quadraticCurveTo(-20, -30, 0, -28); ctx.quadraticCurveTo(20, -30, 36, -18); st(lw * 2.2, hc);
  } else if (o.hair === 'cap') {
    ctx.beginPath(); ctx.moveTo(-50, -18); ctx.bezierCurveTo(-52, -80, 52, -80, 50, -18); ctx.quadraticCurveTo(0, -30, -50, -18); ctx.closePath(); fs(o.capCol || '#6b4a3a', 0); st(lw, OL2);
    ctx.beginPath(); ctx.moveTo(-42, -10); ctx.lineTo(-44, 6); ctx.moveTo(42, -10); ctx.lineTo(44, 6); st(lw * 2, hc);
  } else if (o.hair === 'short') {
    ctx.beginPath(); ctx.moveTo(-44, 0); ctx.bezierCurveTo(-52, -70, 52, -70, 44, 0); ctx.quadraticCurveTo(30, -36, 0, -38); ctx.quadraticCurveTo(-30, -36, -44, 0); ctx.closePath(); fs(hc, 0); st(lw, OL2);
  } else if (o.hair === 'doctor') {
    ctx.beginPath(); ctx.moveTo(-40, 20); ctx.quadraticCurveTo(-40, 80, 0, 86); ctx.quadraticCurveTo(40, 80, 40, 20); ctx.quadraticCurveTo(20, 50, 0, 50); ctx.quadraticCurveTo(-20, 50, -40, 20); fs('#b9b2aa', 0); st(lw, OL2);
    rr(-40, -96, 80, 66, 8); fs('#1f1a24', 0); st(lw, OL2); ell(0, -34, 66, 14); fs('#1f1a24', 0); st(lw, OL2); rr(-40, -48, 80, 10, 0); ctx.fillStyle = '#7a1f2a'; ctx.fill();
  }
}
// поза: {lean, dip, head, arm:[[a,b],[a,b]], leg:[[a,b],[a,b]]}; углы от вертикали вниз
function fig(x, y, s, o = {}) {
  const p = o.pose || {}, lw = (o.lwpx || 3) / s;
  const arm = p.arm || [[-.12, .1], [.12, -.1]], leg = p.leg || [[-.05, 0], [.05, 0]];
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (!o.fall && !o.still) { const br = Math.sin((window.__T || 0) * 2.3 + x * .013) * .007; ctx.scale(1 - br * .5, 1 + br); }
  if (o.fall) { ctx.rotate(-PI / 2 * eio(o.fall)); ctx.translate(0, -20 * o.fall); }
  const hipY = -290 + (p.dip || 0); const sk = o.skin || '#eab896';
  const shirt = o.shirt || '#d8ccb4', pants = o.pants || '#4a3b30', female = !!o.female;
  // ноги
  [-1, 1].forEach((d, k) => { const [a, b] = leg[k]; const [fx, fy, fa] = limb(d * 22, hipY, a, 145, a - d * b, 140, 34, female ? '#d8cfc0' : pants, lw); save(() => { ctx.translate(fx, fy); ctx.rotate(-fa); ell(d * 14, 6, 26, 13); fs(o.shoe || '#3a2a20', 0); st(lw, OL2); }); });
  if (o.trunks) [-1, 1].forEach((d, k) => { const [a] = leg[k]; limb(d * 22, hipY, a, 64, a, .01, 40, o.trunks, lw); });
  // туловище в наклоне
  ctx.save(); ctx.translate(0, hipY); ctx.rotate(p.lean || 0);
  if (female) { const sw = p.sway || 0; ctx.beginPath(); ctx.moveTo(-40, -70); ctx.lineTo(40, -70); ctx.quadraticCurveTo(60 + sw * 10, 80, 92 + sw * 24, 230); ctx.quadraticCurveTo(0, 246, -92 + sw * 24, 230); ctx.quadraticCurveTo(-60 + sw * 10, 80, -40, -70); ctx.closePath(); fs(o.dress || '#8a2b3b', 0); st(lw, OL2);
    ctx.beginPath(); ctx.moveTo(-26, -50); ctx.lineTo(26, -50); ctx.lineTo(40 + sw * 14, 190); ctx.quadraticCurveTo(0, 200, -40 + sw * 14, 190); ctx.closePath(); fs(o.apron || '#e9e1cf', 0); st(lw, OL2); }
  // торс
  ctx.beginPath(); ctx.moveTo(-58, -192); ctx.quadraticCurveTo(-64, -100, -46, female ? -60 : 10); ctx.lineTo(46, female ? -60 : 10); ctx.quadraticCurveTo(64, -100, 58, -192); ctx.quadraticCurveTo(0, -206, -58, -192); ctx.closePath();
  fs(female ? (o.dress || '#8a2b3b') : shirt, 0); st(lw, OL2);
  if (!female && o.vest) { ctx.beginPath(); ctx.moveTo(-54, -180); ctx.quadraticCurveTo(-58, -100, -44, 8); ctx.lineTo(-14, 8); ctx.lineTo(-18, -176); ctx.closePath(); fs(o.vest, 0); st(lw, OL2); ctx.beginPath(); ctx.moveTo(54, -180); ctx.quadraticCurveTo(58, -100, 44, 8); ctx.lineTo(14, 8); ctx.lineTo(18, -176); ctx.closePath(); fs(o.vest, 0); st(lw, OL2); }
  if (!female) { rr(-50, -18, 100, 16, 4); fs(o.belt || '#3a2418', 0); st(lw * .8, OL2); }
  ctx.beginPath(); ctx.moveTo(-14, -198); ctx.quadraticCurveTo(0, -182, 14, -198); st(lw, OL2);
  // руки
  [-1, 1].forEach((d, k) => { const [a, b] = arm[k]; const [hx, hy] = limb(d * 56, -182, a, 90, a + d * b, 84, 30, female ? (o.dress || '#8a2b3b') : (o.sleeve || shirt), lw); circ(hx, hy, 13); fs(sk, 0); st(lw, OL2); });
  // шея и голова
  rr(-14, -222, 28, 34, 8); fs(sk, 0); st(lw, OL2);
  ctx.translate(0, -262); ctx.rotate(p.head || 0);
  head(o, lw);
  ctx.restore(); ctx.restore();
}
// танцевальная поза
function dpose(t, ph, en = 1, tired = 0) {
  const w = t * 5.2 + ph, s1 = Math.sin(w), s2 = Math.sin(w * 1.3 + 1), up = (1 - tired * .75) * en;
  const kick = Math.max(0, s1) * en * (1 - tired * .6), kick2 = Math.max(0, -s1) * en * (1 - tired * .6);
  return {
    lean: .1 * Math.sin(w * .5) * en + tired * .12 * Math.sin(t * 1.3 + ph), dip: 22 * Math.abs(s1) * en, head: .14 * Math.sin(w + 1) * en + tired * .25, sway: s1 * en,
    arm: [[-(.4 + 1.9 * up * (.6 + .4 * s2)), .7 * up * (1 + s1) * .6], [.4 + 1.9 * up * (.6 - .4 * s2), .7 * up * (1 - s1) * .6]],
    leg: [[-.08 - .55 * kick, -.9 * kick], [.08 + .55 * kick2, .9 * kick2]],
  };
}
const GUY = { hair: 'guy', hairCol: '#5a3a26', shirt: '#d8ccb4', vest: '#5b4636', pants: '#3e3a4a', eye: '#4a6a5a' };
const TROF = { female: true, hair: 'coif', hairCol: '#7a4a2a', dress: '#8f1f2e', apron: '#e9e1cf', eye: '#4b5a7a' };
const PALS = ['#7a3b3b', '#3f5a6b', '#5b6b3a', '#6b4f7a', '#8a6a3a', '#3b5b5b', '#6b3b55', '#4a4a6b'];
function person(i) { const r = rng(100 + i); const f = r() > .5; const c = PALS[Math.floor(r() * PALS.length)]; const sk = ['#eab896', '#d9a27e', '#f0c8a8', '#c98e6a'][Math.floor(r() * 4)]; const hc = ['#3a2418', '#6b4226', '#8a6a3a', '#2a2020', '#a08060'][Math.floor(r() * 5)];
  return f ? { female: true, hair: 'coif', dress: c, hairCol: hc, skin: sk, apron: r() > .5 ? '#e9e1cf' : '#cfc4ad' } : { hair: r() > .5 ? 'cap' : 'short', capCol: PALS[Math.floor(r() * 8)], hairCol: hc, shirt: r() > .5 ? '#d8ccb4' : '#bfb39a', vest: c, pants: '#3e3a4a', skin: sk }; }

// ---------- город ----------
function house(x, y, w, h, wall, roof, seed, lit) {
  const r = rng(seed);
  save(() => {
    ctx.translate(x, y);
    ctx.fillStyle = wall; ctx.fillRect(-w / 2, -h, w, h); ctx.strokeStyle = OL2; ctx.lineWidth = 3; ctx.strokeRect(-w / 2, -h, w, h);
    ctx.beginPath();
    for (let k = 1; k < 3; k++) { const yy = -h + k * h / 3; ctx.moveTo(-w / 2, yy); ctx.lineTo(w / 2, yy); }
    for (let k = 1; k < 4; k++) { const xx = -w / 2 + k * w / 4; ctx.moveTo(xx, -h); ctx.lineTo(xx, 0); }
    for (let k = 0; k < 4; k++) if (r() > .45) { const xx = -w / 2 + k * w / 4; ctx.moveTo(xx, -h / 3); ctx.lineTo(xx + w / 4, -2 * h / 3); }
    ctx.lineWidth = 7; ctx.strokeStyle = '#3e2a1e'; ctx.stroke();
    for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) { const wx = -w / 2 + w * (.25 + j * .5) - 16, wy = -h + h * (.08 + k * .34); ctx.fillStyle = lit && r() > .35 ? '#ffcf7a' : '#2d3442'; ctx.fillRect(wx, wy, 32, 42); ctx.strokeStyle = OL2; ctx.lineWidth = 3; ctx.strokeRect(wx, wy, 32, 42); }
    ctx.fillStyle = '#4a2e1e'; ctx.fillRect(-20, -84, 40, 84); ctx.strokeRect(-20, -84, 40, 84);
    ctx.beginPath(); ctx.moveTo(-w / 2 - 14, -h); ctx.lineTo(0, -h - w * .72); ctx.lineTo(w / 2 + 14, -h); ctx.closePath(); ctx.fillStyle = roof; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OL2; ctx.stroke();
    for (let k = 1; k < 5; k++) { const yy = -h - k * w * .144, hw = (w / 2 + 14) * (1 - k / 5); ctx.beginPath(); ctx.moveTo(-hw, yy); ctx.lineTo(hw, yy); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.stroke(); }
  });
}
const SKY = { day: ['#6f9fc4', '#b7cfd9', '#e9d9b8'], dusk: ['#2a2950', '#7a3e5a', '#d9805a'], night: ['#05070f', '#0e1530', '#1c2346'], dark: ['#0a0508', '#2a0c14', '#4a1820'], dawn: ['#2b2f5a', '#c4707a', '#f2c08a'] };
function town(t, mode = 'day', o = {}) {
  ctx.fillStyle = lg(0, 0, 0, 520, SKY[mode]); ctx.fillRect(0, 0, W, PHh);
  if (mode === 'night' || mode === 'dark') { const r = rng(5); for (let i = 0; i < 40; i++) { circ(r() * W, r() * 300, 1 + r() * 2); ctx.fillStyle = `rgba(255,255,230,${.2 + .5 * Math.abs(Math.sin(t + i))})`; ctx.fill(); } }
  if (o.sun) { const [sx, sy] = o.sun; circ(sx, sy, 90); ctx.fillStyle = 'rgba(255,230,160,.2)'; ctx.fill(); circ(sx, sy, 48); ctx.fillStyle = mode === 'night' ? '#f4efd8' : '#ffe08a'; ctx.fill(); }
  // собор
  ctx.fillStyle = mode === 'day' ? '#8c86a0' : 'rgba(25,20,40,.95)';
  ctx.fillRect(470, 120, 140, 400); ctx.fillRect(505, 0, 70, 130); ctx.beginPath(); ctx.moveTo(505, 0); ctx.lineTo(540, -140); ctx.lineTo(575, 0); ctx.fill();
  const lit = mode !== 'day';
  const cols = [['#d9c39a', '#8a3b2b'], ['#c9b0c9', '#4f3a6a'], ['#e0b890', '#6a3b2b'], ['#bcccaf', '#3b5a3a'], ['#e2cfa6', '#7a2b3b']];
  for (let i = 0; i < 7; i++) { const [a, b] = cols[i % 5]; house(-20 + i * 180, 540, 160, 250 + (i % 2) * 30, a, b, 40 + i, lit); }
  ctx.fillStyle = mode === 'day' ? '#8f847a' : '#2c2630'; ctx.fillRect(0, 530, W, PHh - 530);
  const r = rng(77); ctx.strokeStyle = 'rgba(0,0,0,.2)'; ctx.lineWidth = 2; for (let i = 0; i < 70; i++) { const yy = 545 + r() * 170; ell(r() * W, yy, 16 + (yy - 530) * .05, 5 + (yy - 530) * .02); ctx.stroke(); }
  if (mode === 'night' || mode === 'dark') { ctx.fillStyle = mode === 'dark' ? 'rgba(60,0,10,.25)' : 'rgba(10,20,60,.25)'; ctx.fillRect(0, 0, W, PHh); }
}

// ---------- иконки и лента карточек ----------
const DIS = {
  plague: () => { ctx.beginPath(); ctx.moveTo(-60, 20); ctx.bezierCurveTo(-110, 30, -120, -20, -90, -40); st(7, '#c98a94'); ell(-10, 10, 62, 40); fs('#6f6a7e', 4, OL2); ell(46, -4, 36, 28, -.3); fs('#6f6a7e', 4, OL2); circ(30, -34, 16); fs('#c98a94', 4, OL2); circ(58, -8, 5); ctx.fillStyle = C.red; ctx.fill(); circ(80, 4, 5); ctx.fillStyle = '#c98a94'; ctx.fill(); },
  rabies: () => { ctx.beginPath(); ctx.moveTo(-50, -30); ctx.lineTo(-40, -80); ctx.lineTo(-10, -44); ctx.closePath(); fs('#b8642e', 4, OL2); ctx.beginPath(); ctx.moveTo(50, -30); ctx.lineTo(40, -80); ctx.lineTo(10, -44); ctx.closePath(); fs('#b8642e', 4, OL2); ctx.beginPath(); ctx.moveTo(-64, -30); ctx.quadraticCurveTo(-60, 40, 0, 64); ctx.quadraticCurveTo(60, 40, 64, -30); ctx.quadraticCurveTo(0, -60, -64, -30); fs('#b8642e', 4, OL2); circ(-24, -6, 7); ctx.fillStyle = C.red; ctx.fill(); circ(24, -6, 7); ctx.fill(); circ(0, 50, 7); ctx.fillStyle = OL2; ctx.fill(); for (let i = 0; i < 3; i++) { ell(-10 + i * 10, 70 + i * 6, 4, 7); ctx.fillStyle = '#e8f6ff'; ctx.fill(); } },
  botulism: () => { ctx.beginPath(); ctx.moveTo(-50, -60); ctx.quadraticCurveTo(0, -90, 50, -60); ctx.lineTo(56, 60); ctx.quadraticCurveTo(0, 80, -56, 60); ctx.closePath(); fs('#9aa3b5', 4, OL2); rr(-54, -20, 108, 54, 8); fs(C.red2, 4, OL2); text('☠', 0, 8, 40, '#fff', { f: 'DejaVu Sans', w: 400 }); },
  cholera: () => { ctx.beginPath(); ctx.moveTo(0, -80); ctx.bezierCurveTo(70, 0, 70, 70, 0, 70); ctx.bezierCurveTo(-70, 70, -70, 0, 0, -80); fs('#3f7a9a', 4, OL2); [[-18, 20], [20, 34], [4, -4]].forEach(([x, y], i) => save(() => { ctx.translate(x, y); ctx.rotate(i); ell(0, 0, 16, 8); fs('#8fbf5a', 3, OL2); })); },
  tetanus: () => save(() => { ctx.rotate(.6); rr(-10, -60, 20, 130, 4); fs('#7a8294', 4, OL2); rr(-36, -76, 72, 20, 6); fs('#9aa3b5', 4, OL2); circ(4, 0, 10); ctx.fillStyle = '#8a3f1a'; ctx.fill(); circ(-4, 36, 7); ctx.fill(); }),
  amoeba: (t) => { ctx.beginPath(); for (let a = 0; a <= TAU + .01; a += .2) { const r = 54 + Math.sin(a * 5 + (t || 0) * 2) * 12; a ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(r, 0); } ctx.closePath(); fs('rgba(200,90,140,.85)', 4, OL2); circ(-6, -4, 18); fs('#7a2a50', 3, OL2); },
  anthrax: () => { for (let i = 0; i < 4; i++) save(() => { ctx.rotate(i * .8 - 1.2); ctx.translate(0, -10 + i * 6); rr(-56, -12, 112, 24, 12); fs('#9a88c0', 3, OL2); }); },
  insomnia: () => { ctx.beginPath(); ctx.moveTo(-80, 0); ctx.quadraticCurveTo(0, -60, 80, 0); ctx.quadraticCurveTo(0, 60, -80, 0); fs('#e8c9c9', 4, OL2); circ(0, 0, 30); fs('#5a2a4a', 3, OL2); circ(0, 0, 12); ctx.fillStyle = '#111'; ctx.fill(); for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(-70 + k * 4, k * 4); ctx.lineTo(-40, k * 8); st(2, C.red); } },
  ebola: () => { ctx.beginPath(); ctx.moveTo(-70, 40); ctx.bezierCurveTo(-60, -60, 20, 60, 30, -20); ctx.arc(10, -20, 20, 0, PI * 1.5); st(22, OL2); ctx.beginPath(); ctx.moveTo(-70, 40); ctx.bezierCurveTo(-60, -60, 20, 60, 30, -20); ctx.arc(10, -20, 20, 0, PI * 1.5); st(14, '#c4587a'); },
  mystery: () => text('?', 0, 6, 120, 'rgba(255,255,255,.85)', { f: 'Russo', w: 400 }),
};
const DW = [['plague', 'ЧУМА'], ['rabies', 'БЕШЕНСТВО'], ['botulism', 'БОТУЛИЗМ'], ['insomnia', 'ФАТАЛЬНАЯ БЕССОННИЦА'], ['cholera', 'ХОЛЕРА'], ['tetanus', 'СТОЛБНЯК'], ['amoeba', 'АМЁБА'], ['anthrax', 'СИБИРСКАЯ ЯЗВА'], ['ebola', 'ЭБОЛА']];
const CW = 300, CH = 420, CS = 340, CY = 1010;
function diseaseCard(x, y, key, name, o = {}) {
  save(() => {
    ctx.translate(x, y); if (o.sc) ctx.scale(o.sc, o.sc);
    if (o.win) { ctx.shadowColor = C.red; ctx.shadowBlur = 60; }
    rr(-CW / 2, -CH / 2, CW, CH, 22); ctx.fillStyle = o.win ? lg(0, -CH / 2, 0, CH / 2, ['#3a0f18', '#1a0a0e']) : lg(0, -CH / 2, 0, CH / 2, ['#1c1b2a', '#121119']); ctx.fill(); ctx.shadowBlur = 0;
    rr(-CW / 2, -CH / 2, CW, CH, 22); st(3, o.win ? C.red : 'rgba(255,255,255,.12)');
    if (o.win) { ctx.fillStyle = rg(0, -40, 10, 160, ['rgba(255,60,60,.35)', 'rgba(255,60,60,0)']); ctx.fillRect(-CW / 2, -CH / 2, CW, CH); }
    save(() => { ctx.translate(0, -40); ctx.scale(1.25, 1.25); (o.mystery ? DIS.mystery : (o.draw || DIS[key]))(o.t); });
    if (!o.mystery) { const fsz = name.length > 16 ? 16 : name.length > 12 ? 19 : 24; const w = Math.min(CW - 30, tw(name, fsz, 800) + 34); rr(-w / 2, CH / 2 - 84, w, 50, 10); ctx.fillStyle = o.win ? C.red2 : '#d9d4c8'; ctx.fill(); text(name, 0, CH / 2 - 58, fsz, o.win ? '#fff' : '#1a1418', { w: 800 }); }
  });
}
function brackets(col, k = 1) {
  const w = CW / 2 + 26, h = CH / 2 + 26, L = 50;
  save(() => { ctx.translate(540, CY); ctx.scale(lerp(1.15, 1, k), lerp(1.15, 1, k));
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(a * w, b * (h - L)); ctx.lineTo(a * w, b * h); ctx.lineTo(a * (w - L), b * h); st(6, col); }); });
}
function ledRow(t, y, on) { for (let i = 0; i < 22; i++) { const x = 30 + i * 49; const lit = on || (Math.floor(t * 8) + i) % 4 === 0; circ(x, y, 5); ctx.fillStyle = lit ? (on ? C.red : '#ffb347') : 'rgba(255,255,255,.12)'; ctx.fill(); } }
function header(label, k = 1) { if (k <= 0) return; save(() => { ctx.globalAlpha = k; const w = tw(label, 40, 800) + 60; rr(540 - w / 2, 470, w, 80, 40); ctx.fillStyle = 'rgba(14,12,16,.9)'; ctx.fill(); rr(540 - w / 2, 470, w, 80, 40); st(3, 'rgba(255,255,255,.6)'); text(label, 540, 512, 40, '#e8e2d8', { w: 800 }); }); }
// p — позиция ленты в карточках
function strip(t, p, o = {}) {
  const v = o.speed || 0; const i0 = Math.floor(p) - 3;
  for (let j = i0; j <= i0 + 7; j++) {
    const x = 540 + (j - p) * CS; if (x < -CS || x > W + CS) continue;
    const [key, name] = DW[((j % DW.length) + DW.length) % DW.length];
    const win = o.win && j === Math.round(p);
    const sc = 1 - Math.min(.12, Math.abs(x - 540) / 540 * .12);
    if (v > 4) { for (let g = 1; g <= 3; g++) save(() => { ctx.globalAlpha = .18; diseaseCard(x - g * v * 4, CY, key, name, { t, sc, mystery: o.mystery }); }); }
    save(() => { ctx.globalAlpha = win ? 1 : (o.win ? .35 : .9); diseaseCard(x, CY, key, name, { t, sc: win ? 1.08 : sc, win, mystery: o.mystery }); });
  }
}
const STRIP_END = 27; // = ЧУМА
function stripP(t, t0, t1, end) { return end * eo(seg(t, t0, t1)); }

// ---------- сцены ----------
function d0(t) {
  darkBg(t);
  const p = stripP(t, .25, P[0].e - .1, STRIP_END), v = (stripP(t + .02, .25, P[0].e - .1, STRIP_END) - p) / .02;
  const win = t > P[0].e - .05;
  header('КАКАЯ БОЛЕЗНЬ СЕГОДНЯ?', seg(t, 0, .3));
  ledRow(t, 640, win);
  strip(t, p, { speed: v, win });
  brackets(win ? C.red : 'rgba(255,255,255,.85)', win ? eo(seg(t, P[0].e - .05, P[0].e + .25)) : 1);
}
function d1(t) {
  const i = 1; darkBg(t);
  const nnT = wt(i, 'но не та'), flipT = wt(i, 'танцевальная') - .45, disco = t > wt(i, 'танцевальная');
  if (disco) save(() => { ctx.translate(540, 560); for (let k = 0; k < 6; k++) { ctx.save(); ctx.rotate(Math.sin(t * 2 + k) * .45 + (k - 2.5) * .22); ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.lineTo(180, 1100); ctx.lineTo(-180, 1100); ctx.closePath(); ctx.fillStyle = ['#ff3b3b', '#ffb347', '#6b8aff', '#ff6bd6', '#7affc4', '#fff'][k] + '1c'; ctx.fill(); ctx.restore(); } });
  header('КАКАЯ БОЛЕЗНЬ СЕГОДНЯ?');
  ledRow(t, 640, true);
  const fk = seg(t, flipT, flipT + .45), sx = Math.cos(fk * PI);
  const gl = t > nnT && t < nnT + .25 ? (rng(Math.floor(t * 40))() - .5) * 30 : 0;
  save(() => {
    ctx.translate(540 + gl, CY); ctx.scale(Math.abs(sx), 1);
    if (sx > 0) diseaseCard(0, 0, 'plague', 'ЧУМА', { win: true, sc: 1.08 });
    else diseaseCard(0, 0, null, 'ТАНЦЕВАЛЬНАЯ ЧУМА', { win: true, sc: 1.08, draw: () => { ctx.scale(.42, .42); ctx.translate(0, 270); fig(0, 0, 1, { ...TROF, pose: dpose(t, 0, 1), expr: 'open' }); } });
  });
  brackets(C.red);
  if (!disco) tag('НО НЕ ТА...', pk(t, i, 'но не та', .3), C.red2, 1330);
  if (disco) { save(() => { ctx.translate(540, 660); ctx.rotate(t * .6); circ(0, 0, 44); fs('#c9cfdc', 3, OL2); }); text('МЕМ ИЗ ТИКТОКА — НО ЭТО БЫЛО', 540, 1395, 28, 'rgba(255,255,255,.75)', { w: 700 }); text('ПО-НАСТОЯЩЕМУ', 540, 1435, 28, C.red, { w: 800 }); }
}
function d2(t) {
  const i = 2; darkBg(t);
  timeline(0, 'ДЕНЬ 1');
  const tw0 = wt(i, 'женщина'), tdn = wt(i, 'начинает');
  const walk = seg(t, tw0, tdn), dance = eo(seg(t, tdn, tdn + .8));
  panel(() => {
    town(t, 'day', { sun: [860, 110] });
    // прохожие
    for (let k = 0; k < 3; k++) { const xx = ((t * 40 + k * 400) % 1400) - 160; fig(xx, 650, .55, { ...person(k + 20), pose: { arm: [[-.2 * Math.sin(t * 4 + k), 0], [.2 * Math.sin(t * 4 + k), 0]], leg: [[.25 * Math.sin(t * 4 + k), 0], [-.25 * Math.sin(t * 4 + k), 0]] } }); }
    if (walk > 0) { const x = dance > 0 ? 540 : lerp(-120, 540, walk); const ws = Math.sin(t * 7) * (1 - dance);
      fig(x, 700, .95, { ...TROF, pose: dance > 0 ? dpose(t, 0, dance) : { arm: [[-.15 + ws * .3, 0], [.15 - ws * .3, 0]], leg: [[ws * .3, 0], [-ws * .3, 0]], sway: ws * .3 }, expr: dance > .5 ? 'open' : 'neutral', look: [dance > 0 ? 0 : 1, 0] }); }
  });
  const kt = seg(t, P[i].s, P[i].s + .4);
  save(() => { ctx.globalAlpha = kt; text('СТРАСБУРГ, 1518', 540, 640, 34, '#e8e2d8', { w: 800 }); });
  if (t < tdn) tag('ФРАУ ТРОФФЕА', pk(t, i, 'фрау', .3));
  else if (t < wt(i, 'без музыки')) tag('НАЧИНАЕТ ТАНЦЕВАТЬ', pk(t, i, 'начинает', .3));
  else if (t < wt(i, 'без причины')) tag('БЕЗ МУЗЫКИ', pk(t, i, 'без музыки', .3), C.red2);
  else tag('БЕЗ ПРИЧИНЫ', pk(t, i, 'без причины', .3), C.red2);
}
function d3(t) {
  const i = 3; darkBg(t);
  const tD = wt(i, 'потом день'), tN = wt(i, 'несколько дней');
  const lt = t - P[i].s, spd = t < tD ? .15 : t < tN ? .7 : 1.8;
  const cyc = (lt * spd + .25) % 1, sunA = cyc * TAU, night = Math.sin(sunA) < 0;
  const day = t < tD ? 1 : t < tN ? 2 : Math.min(4, 2 + Math.floor((t - tN) * 1.2));
  timeline(lerp(0, .07, seg(t, P[i].s, P[i].e)), t < tD ? 'ЧАС 1' : 'ДЕНЬ ' + day);
  const tired = seg(t, tN, P[i].e);
  panel(() => {
    town(t, night ? 'night' : 'dusk', { sun: [540 + Math.cos(sunA) * 460, 420 - Math.sin(Math.abs(sunA % PI)) * 360] });
    fig(540, 700, .95, { ...TROF, pose: dpose(t, 0, 1, tired * .7), expr: tired > .4 ? 'tired' : 'open', sweat: tired > .2, pale: tired > .6 });
    // плашка «силы»
    rr(380, 70, 320, 52, 14); ctx.fillStyle = 'rgba(14,12,16,.9)'; ctx.fill(); rr(380, 70, 320, 52, 14); st(2, 'rgba(255,255,255,.5)');
    text('СИЛЫ', 425, 97, 20, '#fff', { w: 800 }); const e = lerp(1, .15, seg(t, P[i].s, P[i].e)); rr(470, 84, 210 * e, 24, 8); ctx.fillStyle = e > .4 ? '#d9d4c8' : C.red; ctx.fill();
  });
  tag('НЕ МОЖЕТ ОСТАНОВИТЬСЯ', pk(t, i, 'не может', .3), C.red2);
}
function netScene(t, t0) { // сеть «заражения» — головы в красных кружках
  ctx.fillStyle = '#0a090c'; ctx.fillRect(0, 0, W, PHh);
  const r = rng(55), nodes = [[540, 360, 0]];
  for (let k = 1; k < 48; k++) { const a = k * 2.39996, rad = 68 * Math.sqrt(k); const x = 540 + Math.cos(a) * rad * 1.45, y = 380 + Math.sin(a) * rad * .62 + (r() - .5) * 20; let bi = 0, bd = 1e9; nodes.forEach((n, j) => { const dd = (n[0] - x) ** 2 + (n[1] - y) ** 2; if (dd < bd) { bd = dd; bi = j; } }); nodes.push([x, y, bi, k]); }
  const vis = k => seg(t, t0 + k * .03, t0 + k * .03 + .3);
  nodes.forEach((n, k) => { if (k && vis(k) > 0) { const pr = nodes[n[2]]; ctx.beginPath(); ctx.moveTo(pr[0], pr[1]); ctx.lineTo(lerp(pr[0], n[0], vis(k)), lerp(pr[1], n[1], vis(k))); st(2, 'rgba(255,59,59,.45)'); } });
  nodes.forEach((n, k) => { const v = k ? vis(k) : 1; if (v <= 0) return; save(() => { ctx.translate(n[0], n[1]); ctx.scale(v, v); const ps = person(k); circ(0, 0, 30); ctx.fillStyle = '#16131a'; ctx.fill(); st(3, C.red); ctx.save(); circ(0, 0, 27); ctx.clip(); ctx.translate(0, 8); ctx.scale(.42, .42); head({ ...ps, expr: 'tired' }, 5); ctx.restore(); }); });
}
function d4(t) {
  const i = 4; darkBg(t);
  const tJ = wt(i, 'присоединяются'), tW = wt(i, 'через неделю'), tM = wt(i, 'через месяц');
  timeline(t < tW ? .07 : t < tM ? lerp(.07, .12, seg(t, tW, tW + .5)) : lerp(.12, .5, seg(t, tM, tM + .8)), t < tW ? 'ДЕНЬ 4' : t < tM ? 'НЕДЕЛЯ 1' : 'МЕСЯЦ 1');
  const n = t < tJ ? 0 : t < tW ? 5 : 16;
  panel(() => {
    if (t < tM) {
      town(t, 'dusk', { sun: [880, 300] });
      const spots = [[300, 640], [780, 640], [180, 690], [900, 690], [420, 600], [660, 600], [90, 620], [990, 620], [240, 590], [840, 590], [560, 570], [380, 700], [700, 700], [30, 700], [1050, 690], [480, 560]];
      spots.slice(0, n).sort((a, b) => a[1] - b[1]).forEach(([x, y], k) => { const ap = seg(t, tJ + k * .06, tJ + k * .06 + .35); if (ap > 0) fig(x, y, .62 * back(ap), { ...person(k), pose: dpose(t, k * 1.7, 1) }); });
      fig(540, 712, .9, { ...TROF, pose: dpose(t, 0, 1, .5), expr: 'tired' });
      if (t > tJ + .2) fig(250, 712, .82, { ...GUY, pose: dpose(t, 2, seg(t, tJ + .2, tJ + 1)), expr: 'scared', look: [1, 0] });
    } else netScene(t, tM);
  });
  const cnt = t < tJ ? 1 : t < tW ? Math.round(lerp(1, 6, seg(t, tJ, tW))) : t < tM ? Math.round(lerp(6, 34, seg(t, tW, tW + 1))) : Math.round(lerp(34, 400, seg(t, tM, tM + 2)));
  tag('ТАНЦУЮТ: ' + cnt, 1, t > tM ? C.red2 : '#fff');
  if (t > tM) tag('ПО ХРОНИКАМ', pk(t, i, 'по хроникам', .3), '#fff', PY + 60);
}
function d5(t) {
  const i = 5; darkBg(t);
  timeline(.5, 'МЕСЯЦ 1');
  const fallT = wt(i, 'ты падаешь'), moveT = wt(i, 'но тело');
  const fall = seg(t, fallT, fallT + .4) * (1 - seg(t, moveT, moveT + .5));
  panel(() => {
    town(t, 'night', { sun: [880, 120] });
    for (let k = 0; k < 7; k++) fig(80 + k * 155, 610, .55, { ...person(k + 3), pose: dpose(t, k * 1.3, 1, .6), expr: 'tired' });
    ctx.fillStyle = 'rgba(5,6,20,.35)'; ctx.fillRect(0, 0, W, PHh);
    // крупный план: ты
    const ps = dpose(t * 1.2, 0, 1 - fall * .7, .7); ps.lean += fall * .3; ps.dip += fall * 60;
    fig(540, 1330, 1.9, { ...GUY, pose: ps, expr: fall > .3 ? 'pain' : 'tired', sweat: true, pale: true, talk: 0 });
    rr(380, 60, 320, 52, 14); ctx.fillStyle = 'rgba(14,12,16,.9)'; ctx.fill(); rr(380, 60, 320, 52, 14); st(2, 'rgba(255,255,255,.5)');
    text('СИЛЫ', 425, 87, 20, '#fff', { w: 800 }); rr(470, 74, 210 * (.06 + .03 * Math.sin(t * 9)), 24, 8); ctx.fillStyle = C.red; ctx.fill();
  });
  if (t < wt(i, 'ноги')) tag('ЭТО ТЫ', pk(t, i, 'и ты', .3));
  else if (t < moveT) tag('НОГИ СТЁРТЫ', pk(t, i, 'ноги', .3), C.red2);
  else tag('ТЕЛО НЕ СЛУШАЕТСЯ', seg(t, moveT, moveT + .3), C.red2);
}
function d6(t) {
  const i = 6; darkBg(t);
  timeline(.55, 'МЕСЯЦ 1');
  const tR = wt(i, 'решили'), tMus = wt(i, 'нанял'), tSt = wt(i, 'построил');
  panel(() => {
    if (t < tMus) {
      ctx.fillStyle = lg(0, 0, 0, PHh, ['#2a2630', '#1a171e']); ctx.fillRect(0, 0, W, PHh);
      ctx.fillStyle = rg(540, 150, 20, 500, ['rgba(255,230,180,.25)', 'rgba(0,0,0,0)']); ctx.fillRect(0, 0, W, PHh);
      fig(540, 1180, 1.75, { ...GUY, pose: dpose(t, 0, .5, .8), expr: 'tired', pale: true });
      fig(200, 1120, 1.6, { hair: 'doctor', shirt: '#2a2230', sleeve: '#2a2230', pants: '#2a2230', belt: '#7a1f2a', pose: { arm: [[-.1, 0], [.5, 1.2]], head: .1 }, expr: 'neutral', look: [1, 0] });
      fig(880, 1120, 1.6, { hair: 'doctor', shirt: '#30283a', sleeve: '#30283a', pants: '#30283a', belt: '#7a1f2a', pose: { arm: [[-.5, -1.2], [.1, 0]], head: -.1 }, expr: 'neutral', look: [-1, 0] });
      if (t < tR) { text('?', 360, 110, 90, C.red, { f: 'Russo', w: 400 }); text('?', 720, 110, 90, C.red, { f: 'Russo', w: 400 }); }
      const k = eo(seg(t, tR, tR + .6));
      if (k > 0) save(() => { ctx.translate(540, 120); rr(-230, -50, 460, 40 + 300 * k, 10); fs('#e6d9bb', 3, OL2); if (k > .6) { text('РЕЦЕПТ ВРАЧЕЙ:', 0, 30, 28, '#5a3a26', { w: 800 }); text('ТАНЦЕВАТЬ', 0, 110, 52, C.red2, { f: 'Russo', w: 400 }); text('ЕЩЁ БОЛЬШЕ', 0, 175, 52, C.red2, { f: 'Russo', w: 400 }); } });
    } else {
      town(t, 'dusk', { sun: [880, 300] });
      const ks = eo(seg(t, tSt, tSt + .5));
      if (ks > 0) { for (let k = 0; k < 6; k++) { const yy = lerp(-200, 520, eo(seg(t, tSt + k * .07, tSt + k * .07 + .35))); ctx.fillStyle = C.wood; ctx.fillRect(160 + k * 128, yy, 124, 30); ctx.strokeStyle = OL2; ctx.lineWidth = 3; ctx.strokeRect(160 + k * 128, yy, 124, 30); } if (ks > .9) { ctx.fillStyle = '#5a3a24'; ctx.fillRect(160, 550, 768, 120); ctx.strokeRect(160, 550, 768, 120); } }
      for (let k = 0; k < 6; k++) fig(250 + k * 115, ks > .9 ? 545 : 690, .5, { ...person(k + 8), pose: dpose(t, k * 1.9, 1, .4), expr: 'tired' });
      [[90, 0], [990, 1]].forEach(([x, j]) => { const k = seg(t, tMus + j * .15, tMus + j * .15 + .4); if (k <= 0) return;
        fig(x, 712, .75 * back(k), { ...person(30 + j), pose: { arm: [[-.6, -1.6], [.6, 1.6]], head: Math.sin(t * 5 + j) * .1 } });
        if (!j) { ell(90, 470, 46, 16); fs('#d9c49a', 3, OL2); ctx.fillStyle = C.red2; ctx.fillRect(44, 470, 92, 60); ctx.strokeRect(44, 470, 92, 60); }
        for (let q = 0; q < 3; q++) { const kk = (t * .8 + q / 3 + j * .5) % 1; text('♪', x + (j ? -1 : 1) * (40 + kk * 140), 360 - kk * 220, 50, '#ffd08a', { f: 'DejaVu Sans', w: 400 }); } });
    }
  });
  if (t < tR) tag('КАК ЛЕЧИТЬ?', pk(t, i, 'как', .3));
  else if (t < tMus) tag('«ЛЕЧЕНИЕ» ТАНЦЕМ', pk(t, i, 'решили', .3), C.red2);
  else if (t < tSt) tag('НАНЯЛИ МУЗЫКАНТОВ', seg(t, tMus, tMus + .3));
  else tag('ПОСТРОИЛИ СЦЕНУ', seg(t, tSt, tSt + .3));
}
function d7(t) {
  const i = 7; darkBg(t);
  timeline(.75, 'МЕСЯЦ 2');
  const tB = wt(i, 'в некоторых'), tH = wt(i, 'историки');
  panel(() => {
    town(t, 'dark', { sun: [880, 300] });
    ctx.fillStyle = '#4a3020'; ctx.fillRect(160, 550, 768, 120);
    for (let k = 0; k < 7; k++) fig(220 + k * 108, 545, .5, { ...person(k + 8), pose: dpose(t, k * 1.9, .7, .9), expr: k % 3 === 1 ? 'closed' : 'tired', fall: k % 3 === 1 ? seg(t, wt(i, 'умирали') + k * .05, wt(i, 'умирали') + k * .05 + .6) : 0, pale: true });
    ctx.fillStyle = 'rgba(40,0,10,.35)'; ctx.fillRect(0, 0, W, PHh);
    const kb = eo(seg(t, tB, tB + .5));
    if (kb > 0) save(() => { ctx.translate(540, lerp(800, 250, kb)); ctx.rotate(-.03); rr(-320, -170, 640, 340, 8); fs('#e6d9bb', 3, OL2); text('ХРОНИКА, 1518', -290, -125, 26, '#5a3a26', { w: 800, align: 'left' });
      for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-290, -70 + k * 40); ctx.lineTo(260 - (k % 2) * 80, -70 + k * 40); st(5, 'rgba(90,58,38,.35)'); }
      if (t > tH) { save(() => { ctx.rotate(-.1); rr(-210, 60, 420, 80, 10); st(6, C.red2); text('ДАННЫЕ СПОРНЫ', 0, 102, 40, C.red2, { f: 'Russo', w: 400 }); }); } });
  });
  if (t < tB) tag('СТАЛО ТОЛЬКО ХУЖЕ', pk(t, i, 'стало', .3), C.red2);
  else if (t < tH) tag('УМИРАЛИ ОТ ИСТОЩЕНИЯ?', pk(t, i, 'умирали', .3), C.red2);
  else tag('ИСТОРИКИ СПОРЯТ', pk(t, i, 'историки', .3));
}
function d8(t) {
  const i = 8; darkBg(t);
  timeline(lerp(.75, 1, seg(t, P[i].s, P[i].e)), 'МЕСЯЦ 2');
  panel(() => {
    ctx.fillStyle = lg(0, 0, 0, 520, SKY.dawn); ctx.fillRect(0, 0, W, PHh);
    circ(760, 380, 110); ctx.fillStyle = 'rgba(255,230,160,.25)'; ctx.fill(); circ(760, 380, 60); ctx.fillStyle = '#ffe08a'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 480); ctx.quadraticCurveTo(700, 260, W, 400); ctx.lineTo(W, PHh); ctx.lineTo(0, PHh); ctx.closePath(); ctx.fillStyle = '#3a5236'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 620); ctx.quadraticCurveTo(500, 520, W, 600); ctx.lineTo(W, PHh); ctx.lineTo(0, PHh); ctx.closePath(); ctx.fillStyle = '#2b4029'; ctx.fill();
    save(() => { ctx.translate(780, 360); ctx.fillStyle = '#d9cfba'; ctx.fillRect(-80, -110, 160, 110); ctx.strokeStyle = OL2; ctx.lineWidth = 3; ctx.strokeRect(-80, -110, 160, 110);
      ctx.beginPath(); ctx.moveTo(-96, -110); ctx.lineTo(0, -190); ctx.lineTo(96, -110); ctx.closePath(); ctx.fillStyle = '#6a2b22'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d9cfba'; ctx.fillRect(-20, -250, 40, 70); ctx.strokeRect(-20, -250, 40, 70); ctx.beginPath(); ctx.moveTo(0, -300); ctx.lineTo(0, -250); ctx.moveTo(-16, -284); ctx.lineTo(16, -284); ctx.lineWidth = 5; ctx.stroke();
      ctx.fillStyle = '#4a2e1e'; ctx.fillRect(-20, -60, 40, 60); circ(0, -140, 16); ctx.fillStyle = '#ffcf7a'; ctx.fill(); });
    const p = eo(seg(t, P[i].s, P[i].e));
    save(() => { ctx.translate(lerp(-160, 460, p), lerp(650, 520, p)); ctx.rotate(-.12);
      for (let k = 0; k < 3; k++) fig(-90 + k * 90, -60, .38, { ...person(k + 40), pose: dpose(t, k, .2, .9), expr: 'tired' });
      ctx.fillStyle = C.wood; ctx.fillRect(-150, -70, 300, 70); ctx.strokeStyle = OL2; ctx.lineWidth = 3; ctx.strokeRect(-150, -70, 300, 70);
      [-90, 90].forEach(wx => save(() => { ctx.translate(wx, 10); ctx.rotate(t * 3); circ(0, 0, 40); fs('#5a3a24', 3, OL2); for (let k = 0; k < 4; k++) { ctx.rotate(PI / 4); ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(40, 0); st(3, OL2); } })); });
  });
  const kz = pk(t, i, 'затихла', .8);
  if (t < wt(i, 'затихла')) tag('ЧАСОВНЯ СВЯТОГО ВИТА', pk(t, i, 'часовню', .3));
  else tag('ТАНЦУЮТ: ' + Math.round(lerp(400, 0, kz)), 1, kz >= 1 ? '#fff' : C.red2);
}
function d9(t) {
  const i = 9; darkBg(t);
  header('ЧТО ЭТО БЫЛО?', seg(t, P[i].s, P[i].s + .3));
  const cards = [[pk(t, i, 'массовая', .4), 330, 'МАССОВАЯ ИСТЕРИЯ', 'brain'], [pk(t, i, 'отравление', .4), 750, 'ГРИБОК В ХЛЕБЕ', 'bread']];
  if (cards[0][0] <= 0) { const kq = back(seg(t, P[i].s, P[i].s + .5)); save(() => { ctx.translate(540, 1010); ctx.scale(kq, kq); diseaseCard(0, 0, 'mystery', '', { mystery: true, win: true }); }); }
  cards.forEach(([k, x, name, ic]) => { if (k <= 0) return; save(() => { ctx.translate(x, 1010); ctx.scale(back(k), back(k)); diseaseCard(0, 0, null, name, { win: true, draw: ic === 'brain' ? () => { ell(-32, 0, 58, 52); fs('#d98aa6', 4, OL2); ell(32, 0, 58, 52); fs('#d98aa6', 4, OL2); ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(0, 46); ctx.moveTo(-70, -8); ctx.quadraticCurveTo(-40, -30, -20, 0); ctx.moveTo(70, 8); ctx.quadraticCurveTo(40, 30, 20, 0); st(4, OL2); } : () => { ell(0, 14, 96, 58); fs('#b9844a', 4, OL2); ell(0, -6, 84, 40); fs('#d6a26a', 3, OL2); for (let q = 0; q < 6; q++) save(() => { ctx.translate(-60 + q * 24, -12 + (q % 2) * 20); ctx.rotate(.3); rr(-4, -18, 8, 36, 4); ctx.fillStyle = '#2a1830'; ctx.fill(); }); } }); }); });
  if (cards[0][0] <= 0) brackets(C.red);
  if (cards[0][0] <= 0) tag('ДО СИХ ПОР ЗАГАДКА', pk(t, i, 'загадка', .3), '#fff', 1330);
  else if (cards[1][0] <= 0) tag('ОТ ГОЛОДА И СТРАХА', pk(t, i, 'голода', .3), '#fff', 1330);
  else tag('СПОРЫНЬЯ — ЯДОВИТЫЙ ГРИБОК', pk(t, i, 'ядовитым', .3), '#fff', 1330);
}
function d10(t) {
  const i = 10; const tD = wt(i, 'просто танец');
  if (t < tD) {
    darkBg(t); header('САМАЯ СТРАННАЯ ЭПИДЕМИЯ', seg(t, P[i].s, P[i].s + .3));
    [[pk(t, i, 'без вируса', .35), 330, 'ebola', 'ВИРУС'], [pk(t, i, 'без бактерий', .35), 750, 'cholera', 'БАКТЕРИИ']].forEach(([k, x, ic, lb]) => { if (k <= 0) return;
      save(() => { ctx.translate(x, 1010); ctx.scale(back(k), back(k)); diseaseCard(0, 0, ic, lb, { t }); ctx.globalAlpha = seg(k, .5, 1); ctx.beginPath(); ctx.moveTo(-120, -170); ctx.lineTo(120, 170); ctx.moveTo(120, -170); ctx.lineTo(-120, 170); st(16, C.red); }); });
    tag('НИ ВИРУСА, НИ БАКТЕРИЙ', pk(t, i, 'без бактерий', .3), C.red2, 1330);
  } else {
    darkBg(t);
    panel(() => {
      ctx.fillStyle = lg(0, 0, 0, PHh, ['#1a0c2a', '#0c0614']); ctx.fillRect(0, 0, W, PHh);
      save(() => { ctx.translate(540, 0); for (let k = 0; k < 7; k++) { ctx.save(); ctx.rotate(Math.sin(t * 2.4 + k * 1.3) * .6); ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.lineTo(200, 800); ctx.lineTo(-200, 800); ctx.closePath(); ctx.fillStyle = ['#ff3b3b', '#ffb347', '#6b8aff', '#ff6bd6', '#7affc4', '#fff', '#ffe08a'][k] + '22'; ctx.fill(); ctx.restore(); } });
      save(() => { ctx.translate(540, 70); ctx.rotate(t * .6); circ(0, 0, 46); fs('#c9cfdc', 3, OL2); });
      for (let k = 0; k < 8; k++) fig(70 + k * 135, 700, .6, { ...person(k + 50), pose: dpose(t * 1.3, k * 1.3, 1), expr: 'happy' });
      fig(540, 1150, 1.75, { ...GUY, pose: dpose(t * 1.4, 0, 1), expr: 'happy' });
      const r = rng(14); for (let q = 0; q < 12; q++) { const k = ((t - tD) * .7 + r()) % 1; save(() => { ctx.globalAlpha = 1 - k; ctx.translate(880 + r() * 160, 640 - k * 500); heartPath(22 + r() * 14); ctx.fillStyle = q % 2 ? C.red : '#ff6bd6'; ctx.fill(); }); }
    });
    tag('ПРОСТО ТАНЕЦ', seg(t, tD, tD + .3), C.red2);
  }
}
function d11(t) {
  const i = 11; darkBg(t);
  const p = stripP(t, P[i].s, P[i].e, 20), v = (stripP(t + .02, P[i].s, P[i].e, 20) - p) / .02;
  header('КАКУЮ БОЛЕЗНЬ ДАЛЬШЕ?', seg(t, P[i].s - .2, P[i].s + .2));
  ledRow(t, 640, t > P[i].e);
  strip(t, p, { speed: v, mystery: true, win: t > P[i].e });
  brackets(t > P[i].e ? C.red : 'rgba(255,255,255,.85)');
  tag('ПИШИ В КОММЕНТАРИЯХ', pk(t, i, 'пиши', .3), C.red2, 1330);
}

// субтитры в стиле референса: белые, ключевые слова красным
function captions2(t) {
  let ch = null;
  for (let i = 0; i < P.length; i++) { const cs = CHUNKS[i]; for (let k = 0; k < cs.length; k++) { const s0 = cs[k][0][1] - .05; const e0 = k + 1 < cs.length ? cs[k + 1][0][1] - .05 : P[i].e + .35; if (t >= s0 && t < e0) ch = cs[k]; } }
  if (!ch) return;
  const size = 62; const sp = tw(' ', size, 900); const widths = ch.map(([w]) => tw(w, size, 900));
  const total = widths.reduce((a, b) => a + b, 0) + sp * (ch.length - 1); const sc = total > 960 ? 960 / total : 1;
  let x = 540 - total * sc / 2;
  ch.forEach(([w, wt0], k) => { const k1 = seg(t, wt0 - .05, wt0 + .1); if (k1 > 0) save(() => { ctx.globalAlpha = k1; ctx.translate(x + widths[k] * sc / 2, 1540 + (1 - k1) * 10); ctx.scale(sc, sc); ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 16; text(w, 0, 0, size, HL[w] ? C.red : '#f2efe8', { w: 900 }); }); x += (widths[k] + sp) * sc; });
}
