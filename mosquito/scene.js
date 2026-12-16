// Колесо животных — серия «Комар». Рисует кадр по времени t (сек).
const W = 1080, H = 1920, DUR = 80;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const OL = '#1b1433';
const PI = Math.PI, TAU = PI * 2;

// ---------- утилиты ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eo = x => 1 - Math.pow(1 - clamp(x), 3);
const eio = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = x => { x = clamp(x); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function st(lw = 8, col = OL) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
function fs(fill, lw = 8) { ctx.fillStyle = fill; ctx.fill(); if (lw) st(lw); }
function ell(x, y, rx, ry, r = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), r, 0, TAU); }
function circ(x, y, r) { ell(x, y, r, r); }
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function save(fn) { ctx.save(); fn(); ctx.restore(); }
function lg(x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); return g; }
function rg(x, y, r0, r1, stops) { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); return g; }

function text(s, x, y, size, fill, opts = {}) {
  ctx.save();
  ctx.font = `${opts.weight || 700} ${size}px ${opts.font || 'Oswald'}`;
  ctx.textAlign = opts.align || 'center'; ctx.textBaseline = 'middle';
  if (opts.rot) { ctx.translate(x, y); ctx.rotate(opts.rot); x = 0; y = 0; }
  if (opts.shadow !== false) { ctx.fillStyle = 'rgba(10,5,30,.55)'; ctx.fillText(s, x + size * .05, y + size * .08); }
  ctx.lineWidth = opts.lw ?? size * .16; ctx.strokeStyle = opts.stroke || OL; ctx.lineJoin = 'round';
  if ((opts.lw ?? 1) > 0) ctx.strokeText(s, x, y);
  ctx.fillStyle = fill; ctx.fillText(s, x, y);
  ctx.restore();
}

// ---------- комар ----------
// o: t, fly(0..1 скорость крыльев), female, male, bloat(0..1), look, blink, grin, scared
function mosquito(x, y, s, o = {}) {
  const t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); ctx.rotate(o.rot || 0);
  const fly = o.fly ?? 0;
  const bloat = o.bloat || 0;
  // крылья (задний слой — веер размытия)
  function wings(front) {
    const base = front ? -0.15 : 0.25;
    if (fly > 0.05) {
      for (let k = 0; k < 5; k++) {
        const a = base - 1.1 + k * 0.45;
        ell(-10, -38, 95, 26, a - 1.2); ctx.fillStyle = `rgba(200,235,255,${0.10 * fly})`; ctx.fill();
      }
      const a = base - 0.5 + Math.sin(t * 61.3 + (front ? 0 : 1.7)) * 1.0;
      ctx.save(); ctx.translate(-5, -30); ctx.rotate(a - 1.2);
      ell(-80, 0, 90, 25); ctx.fillStyle = 'rgba(215,240,255,.55)'; ctx.fill(); st(4, 'rgba(27,20,51,.7)');
      ctx.restore();
    } else {
      ctx.save(); ctx.translate(-5, -30); ctx.rotate(front ? 0.35 : 0.15);
      ell(-90, 0, 100, 24); ctx.fillStyle = 'rgba(215,240,255,.6)'; ctx.fill(); st(4, 'rgba(27,20,51,.75)');
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-170, 2); ctx.moveTo(-40, -10); ctx.lineTo(-150, -12); st(2, 'rgba(27,20,51,.35)');
      ctx.restore();
    }
  }
  function legs(sideOffset, col) {
    const sw = fly > 0.05 ? Math.sin(t * 6) * 0.12 : 0;
    const pts = [[-20, 1.9], [5, 1.4], [25, 0.9]];
    pts.forEach(([lx, ang], i) => {
      const dangle = fly > 0.05 ? 0.7 : 0;
      const a1 = ang + sideOffset + sw * (i % 2 ? 1 : -1) - dangle * 0.5;
      const kx = lx + Math.cos(a1) * 70, ky = 20 + Math.sin(a1) * 55 - 20;
      const fx = kx + (i === 0 ? -50 : i === 1 ? -10 : 45) * (1 - dangle * .4), fy = ky + 90 - dangle * 30;
      ctx.beginPath(); ctx.moveTo(lx, 20); ctx.quadraticCurveTo(kx, ky - 30, kx, ky); ctx.lineTo(fx, fy); st(11, OL);
      ctx.beginPath(); ctx.moveTo(lx, 20); ctx.quadraticCurveTo(kx, ky - 30, kx, ky); ctx.lineTo(fx, fy); st(5, col);
      // белые кольца на ногах
      circ(lerp(kx, fx, .5), lerp(ky, fy, .5), 4); ctx.fillStyle = '#fff'; ctx.fill();
    });
  }
  wings(false);
  legs(0.15, '#3c3a5c');
  // брюшко
  ctx.save(); ctx.translate(-70, 22); ctx.rotate(0.3 - bloat * 0.15);
  const ar = 78 + bloat * 18, br = 26 + bloat * 36;
  const wob = o.growl ? Math.sin(t * 40) * 3 : 0;
  ell(-ar * .45 + wob, 0, ar, br); ctx.fillStyle = '#2d2b48'; ctx.fill();
  ctx.save(); ctx.clip();
  for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillRect(-ar * 1.4 + i * 28 + 8, -80, 9, 160); }
  if (bloat > 0) { ell(-ar * .45, 6, ar * .9, br * .8); ctx.fillStyle = `rgba(220,30,60,${0.85 * bloat})`; ctx.fill(); ell(-ar * .2, -br * .45, ar * .4, br * .18); ctx.fillStyle = `rgba(255,200,210,${0.6 * bloat})`; ctx.fill(); }
  ctx.restore();
  ell(-ar * .45 + wob, 0, ar, br); st(8);
  ctx.restore();
  // грудь
  ell(0, 0, 48, 40); ctx.fillStyle = '#4a4870'; ctx.fill(); st(8);
  ell(-5, -16, 26, 12, -0.2); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-14, -34); ctx.quadraticCurveTo(-4, -4, -12, 30); st(6, 'rgba(255,255,255,.85)');
  // голова
  ctx.save(); ctx.translate(55, -18);
  // усики
  const ant = o.male ? 1 : 0;
  [[-0.9, 0], [-1.25, 1]].forEach(([a, i]) => {
    const ex = Math.cos(a) * 85 + 10, ey = Math.sin(a) * 85 + Math.sin(t * 3 + i) * 4;
    ctx.beginPath(); ctx.moveTo(8, -18); ctx.quadraticCurveTo(ex * .5 - 10, ey * .6, ex, ey); st(6);
    const n = ant ? 9 : 5, len = ant ? 22 : 9;
    for (let k = 1; k <= n; k++) {
      const q = k / (n + 1), px = lerp(8, ex, q), py = lerp(-18, ey, q);
      ctx.beginPath(); ctx.moveTo(px - len, py - len * .3); ctx.lineTo(px + len, py + len * .3); st(ant ? 3.5 : 3);
    }
  });
  // хоботок
  ctx.beginPath(); ctx.moveTo(26, 14); ctx.quadraticCurveTo(80, 40, 128 + (o.probeLen || 0), 92 + (o.probeLen || 0) * .6); st(13);
  ctx.beginPath(); ctx.moveTo(26, 14); ctx.quadraticCurveTo(80, 40, 128 + (o.probeLen || 0), 92 + (o.probeLen || 0) * .6); st(6, '#5d5a86');
  circ(0, 0, 36); ctx.fillStyle = '#58557f'; ctx.fill(); st(8);
  // глаз
  const blink = o.blink ? 1 : (Math.sin(t * 1.3 + 2) > 0.985 ? 1 : 0);
  circ(12, -4, 22); ctx.fillStyle = '#fff'; ctx.fill(); st(6);
  if (blink) { ctx.beginPath(); ctx.moveTo(-6, -2); ctx.quadraticCurveTo(12, 10, 30, -2); st(6); }
  else {
    const lx = o.look ? o.look[0] : 4, ly = o.look ? o.look[1] : 2;
    circ(12 + lx, -4 + ly, o.scared ? 7 : 12); ctx.fillStyle = OL; ctx.fill();
    circ(12 + lx + 4, -4 + ly - 5, 4); ctx.fillStyle = '#fff'; ctx.fill();
    if (o.angry) { ctx.beginPath(); ctx.moveTo(-8, -30); ctx.lineTo(30, -18); st(7); }
  }
  if (o.female) {
    [[-4, -24, -14, -38], [6, -27, 0, -42], [16, -27, 16, -43]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); st(4); });
    // бантик
    ctx.save(); ctx.translate(-22, -30); ctx.rotate(-0.4);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-26, -16); ctx.lineTo(-26, 16); ctx.closePath(); fs('#ff5d8f', 5);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(26, -16); ctx.lineTo(26, 16); ctx.closePath(); fs('#ff5d8f', 5);
    circ(0, 0, 8); fs('#ff9ab8', 5); ctx.restore();
  }
  if (o.grin) { ctx.beginPath(); ctx.moveTo(10, 22); ctx.quadraticCurveTo(22, 30, 32, 18); st(5); }
  ctx.restore();
  legs(-0.1, '#5a5884');
  wings(true);
  ctx.restore();
}

// ---------- иконки животных для колеса ----------
const ICONS = {
  mosquito: (t) => mosquito(10, 0, 0.42, { t, fly: 0 }),
  octopus: (t) => {
    for (let i = 0; i < 5; i++) { const x = -44 + i * 22; ctx.beginPath(); ctx.moveTo(x, 10); ctx.bezierCurveTo(x - 14, 40, x + 18, 50, x - 4 + Math.sin(t * 3 + i) * 6, 72); st(22); ctx.beginPath(); ctx.moveTo(x, 10); ctx.bezierCurveTo(x - 14, 40, x + 18, 50, x - 4 + Math.sin(t * 3 + i) * 6, 72); st(13, '#c45bd6'); }
    ell(0, -16, 52, 50); fs('#c45bd6', 7);
    circ(-18, -10, 12); fs('#fff', 5); circ(18, -10, 12); fs('#fff', 5);
    circ(-16, -8, 6); ctx.fillStyle = OL; ctx.fill(); circ(20, -8, 6); ctx.fill();
    ell(-24, -40, 12, 7, -0.5); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fill();
  },
  sloth: () => {
    circ(0, 0, 60); fs('#a47a56', 7);
    ell(0, 8, 44, 36); ctx.fillStyle = '#e8cfa6'; ctx.fill();
    ell(-20, 0, 16, 11, 0.4); ctx.fillStyle = '#5a3d2a'; ctx.fill(); ell(20, 0, 16, 11, -0.4); ctx.fill();
    circ(-18, 0, 5); ctx.fillStyle = OL; ctx.fill(); circ(18, 0, 5); ctx.fill();
    ell(0, 16, 9, 6); ctx.fill(); ctx.beginPath(); ctx.arc(0, 22, 12, 0.3, PI - 0.3); st(4);
  },
  ant: (t) => {
    ctx.beginPath(); for (let i = -1; i <= 1; i++) { ctx.moveTo(-5 + i * 14, 8); ctx.lineTo(-15 + i * 22, 44); ctx.moveTo(-5 + i * 14, 8); ctx.lineTo(-10 + i * 20, -26); } st(6);
    ell(-44, 4, 28, 22); fs('#d6452f', 6); ell(-4, 4, 16, 13); fs('#d6452f', 6); circ(32, -4, 22); fs('#d6452f', 6);
    ctx.beginPath(); ctx.moveTo(38, -24); ctx.quadraticCurveTo(48, -56, 64, -50 + Math.sin(t * 4) * 4); ctx.moveTo(30, -24); ctx.quadraticCurveTo(30, -60, 46, -64); st(5);
    circ(40, -8, 7); fs('#fff', 3); circ(42, -8, 3.5); ctx.fillStyle = OL; ctx.fill();
  },
  shark: () => {
    ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(-96, -28); ctx.lineTo(-90, 26); ctx.closePath(); fs('#6f8fb5', 6);
    ctx.beginPath(); ctx.moveTo(-10, -26); ctx.lineTo(4, -66); ctx.lineTo(26, -24); ctx.closePath(); fs('#6f8fb5', 6);
    ell(0, 0, 76, 32); fs('#6f8fb5', 7);
    ctx.save(); ell(0, 0, 76, 32); ctx.clip(); ell(8, 26, 76, 22); ctx.fillStyle = '#e9f1fb'; ctx.fill(); ctx.restore(); ell(0, 0, 76, 32); st(7);
    ctx.beginPath(); ctx.moveTo(26, 12); ctx.lineTo(62, 8); st(5);
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(30 + i * 8, 11); ctx.lineTo(34 + i * 8, 18); ctx.lineTo(38 + i * 8, 10); ctx.fillStyle = '#fff'; ctx.fill(); }
    circ(46, -8, 6); ctx.fillStyle = OL; ctx.fill();
  },
  tardigrade: () => {
    for (let i = 0; i < 4; i++) { ell(-42 + i * 28, 30, 11, 16); fs('#e7b98f', 5); }
    ell(0, 0, 70, 38); fs('#f2cfa6', 7);
    ctx.beginPath(); for (let i = 1; i < 4; i++) { ctx.moveTo(-70 + i * 35, -30); ctx.quadraticCurveTo(-64 + i * 35, 0, -70 + i * 35, 30); } st(4, 'rgba(27,20,51,.4)');
    circ(62, -4, 14); fs('#e7b98f', 5); circ(64, -4, 6); ctx.fillStyle = '#c0606f'; ctx.fill();
    circ(44, -16, 4); ctx.fillStyle = OL; ctx.fill();
  },
  hummingbird: (t) => {
    ctx.save(); ctx.rotate(-0.3 + Math.sin(t * 50) * .5); ell(-10, -40, 20, 52, 0.4); ctx.fillStyle = 'rgba(160,230,200,.6)'; ctx.fill(); st(4); ctx.restore();
    ctx.beginPath(); ctx.moveTo(-40, 10); ctx.lineTo(-80, 34); ctx.lineTo(-62, 4); ctx.closePath(); fs('#2f9d78', 5);
    ell(-8, 6, 46, 30, -0.3); fs('#33c18f', 7);
    ell(-2, 18, 26, 12, -0.3); ctx.fillStyle = '#f15b7d'; ctx.fill();
    circ(36, -18, 24); fs('#33c18f', 6);
    ctx.beginPath(); ctx.moveTo(56, -16); ctx.lineTo(102, -10); st(7);
    circ(42, -24, 7); fs('#fff', 3); circ(44, -24, 3.5); ctx.fillStyle = OL; ctx.fill();
  },
  frog: () => {
    circ(-28, -36, 22); fs('#5fce5a', 6); circ(28, -36, 22); fs('#5fce5a', 6);
    ell(0, 4, 66, 48); fs('#5fce5a', 7);
    circ(-28, -38, 12); fs('#fff', 4); circ(28, -38, 12); fs('#fff', 4);
    circ(-26, -38, 6); ctx.fillStyle = OL; ctx.fill(); circ(30, -38, 6); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 4, 34, 0.25, PI - 0.25); st(6);
    circ(-40, 14, 8); ctx.fillStyle = 'rgba(255,120,140,.5)'; ctx.fill(); circ(40, 14, 8); ctx.fill();
  },
};
const WHEEL = [
  ['mosquito', 'КОМАР', '#ff5d73'], ['octopus', 'ОСЬМИНОГ', '#ffb347'], ['sloth', 'ЛЕНИВЕЦ', '#ffe066'], ['ant', 'МУРАВЕЙ', '#7bd389'],
  ['shark', 'АКУЛА', '#4fc3f7'], ['tardigrade', 'ТИХОХОДКА', '#7e8cff'], ['hummingbird', 'КОЛИБРИ', '#c77dff'], ['frog', 'ЛЯГУШКА', '#ff8fd1'],
];
const SEGA = TAU / WHEEL.length;

// угол колеса — такой же расчёт повторяется в audio.py для щелчков
const RF1 = 12 * PI + 0.18, RF2 = 4 * PI + 2.4;
function wheelR1(t) {
  if (t < 0.35) return -0.25 * eo(t / 0.35);
  const p = clamp((t - 0.35) / 4.85); return -0.25 + (RF1 + 0.25) * (1 - Math.pow(1 - p, 3));
}
function wheelR2(t) { const p = clamp((t - 76.9) / 2.6); return RF2 * (1 - Math.pow(1 - p, 3)); }

function wheelBg(t) {
  ctx.fillStyle = rg(540, 860, 50, 1300, ['#5b2bbf', '#2a1266', '#0e0628']); ctx.fillRect(0, 0, W, H);
  // вращающиеся лучи
  save(() => {
    ctx.translate(540, 900); ctx.rotate(t * 0.15);
    for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-90, -1500); ctx.lineTo(90, -1500); ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,.04)'; ctx.fill(); }
  });
  // искорки
  const r = rng(7);
  for (let i = 0; i < 60; i++) {
    const x = r() * W, y = r() * H, ph = r() * TAU, sz = 2 + r() * 4;
    const a = 0.3 + 0.7 * Math.abs(Math.sin(t * 2 + ph));
    circ(x, y, sz * a); ctx.fillStyle = `rgba(255,240,200,${a * .7})`; ctx.fill();
  }
}

function drawWheel(t, R, o = {}) {
  const cx = 540, cy = 930, Rr = 420;
  // тень
  circ(cx + 12, cy + 24, Rr + 40); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill();
  // обод
  circ(cx, cy, Rr + 44); fs(lg(0, cy - Rr, 0, cy + Rr, ['#ffd86b', '#e09a2b', '#b8661a']), 10);
  circ(cx, cy, Rr + 6); fs('#3a1f6b', 8);
  // лампочки
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * TAU + R * 0; const on = (Math.floor(t * 6) + i) % 2 === 0 || o.win;
    const bx = cx + Math.cos(a) * (Rr + 25), by = cy + Math.sin(a) * (Rr + 25);
    if (on) { circ(bx, by, 18); ctx.fillStyle = 'rgba(255,240,170,.35)'; ctx.fill(); }
    circ(bx, by, 9); fs(on ? '#fff6c9' : '#a8722a', 4);
  }
  save(() => {
    ctx.translate(cx, cy); ctx.rotate(R);
    WHEEL.forEach(([key, name, col], i) => {
      const a0 = -PI / 2 + i * SEGA - SEGA / 2, a1 = a0 + SEGA;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, Rr, a0, a1); ctx.closePath();
      ctx.fillStyle = col; ctx.fill();
      // светлая полоса внутри
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, Rr, a0, a0 + SEGA * .5); ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fill();
      if (o.win && i === 0) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, Rr, a0, a1); ctx.closePath(); ctx.fillStyle = `rgba(255,255,255,${0.25 + 0.25 * Math.sin(t * 14)})`; ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, Rr, a0, a1); ctx.closePath(); st(7);
      save(() => {
        ctx.rotate(-PI / 2 + i * SEGA + PI / 2);
        ctx.translate(0, -Rr * 0.6);
        if (o.mystery) { text('?', 0, 0, 120, '#fff', { font: 'Russo' }); }
        else { ctx.scale(0.95, 0.95); ICONS[key](t); }
        if (!o.mystery) text(name, 0, -Rr * 0.31, 34, '#fff', { lw: 7, shadow: false });
      });
    });
  });
  // центр
  circ(cx, cy, 70); fs(rg(cx - 20, cy - 20, 5, 80, ['#fff3b0', '#ffc23d', '#d9801c']), 9);
  text('★', cx, cy + 4, 70, '#fff', { lw: 6, font: 'DejaVu Sans' });
  // указатель-язычок
  const frac = (((R + SEGA / 2) % SEGA) + SEGA) % SEGA / SEGA;
  const speed = o.speed ?? 0;
  const flap = speed > 0.02 ? -0.45 * Math.max(0, 1 - frac * 3.5) * Math.min(1, speed) : 0;
  save(() => {
    ctx.translate(cx, cy - Rr - 70); ctx.rotate(flap);
    ctx.beginPath(); ctx.moveTo(-44, -20); ctx.lineTo(44, -20); ctx.lineTo(0, 78); ctx.closePath(); fs('#ff3b5c', 9);
    ctx.beginPath(); ctx.moveTo(-24, -10); ctx.lineTo(0, 40); st(6, 'rgba(255,255,255,.5)');
    circ(0, -14, 26); fs('#ffd86b', 8);
  });
}

function wheelTitle(t, sub) {
  const k = back(seg(t, 0, 0.5));
  save(() => {
    ctx.translate(540, 230); ctx.scale(k, k); ctx.rotate(Math.sin(t * 2) * 0.02);
    text('КОЛЕСО', 0, -60, 120, lg(0, -110, 0, -10, ['#fff7c2', '#ffd23f', '#ff9f1c']), { font: 'Russo', lw: 22 });
    text('ЖИВОТНЫХ', 0, 70, 120, lg(0, 20, 0, 120, ['#c9f7ff', '#4fd1ff', '#2a8cff']), { font: 'Russo', lw: 22 });
  });
  if (sub) { const k2 = back(seg(t, 0.4, 0.9)); save(() => { ctx.translate(540, 430); ctx.scale(k2, k2); rr(-280, -44, 560, 88, 44); fs('#ff3b5c', 8); text(sub, 0, 2, 56, '#fff', { lw: 8 }); }); }
}

function confetti(t, t0, seed) {
  const r = rng(seed), dt = t - t0; if (dt < 0) return;
  const cols = ['#ff5d73', '#ffd23f', '#4fd1ff', '#7bd389', '#c77dff', '#fff'];
  for (let i = 0; i < 140; i++) {
    const vx = (r() - .5) * 1500, vy = -600 - r() * 1300, rot = r() * TAU, vr = (r() - .5) * 14, c = cols[i % cols.length], w = 14 + r() * 16;
    const x = 540 + vx * dt, y = 930 + vy * dt + 1300 * dt * dt;
    if (y > H + 50) continue;
    save(() => { ctx.translate(x, y); ctx.rotate(rot + vr * dt); ctx.scale(1, Math.cos(dt * 8 + i)); ctx.fillStyle = c; ctx.fillRect(-w / 2, -w / 4, w, w / 2); });
  }
}

function sceneWheel(t) {
  wheelBg(t);
  const R = wheelR1(t);
  const sp = Math.abs(wheelR1(t + 0.02) - R) / 0.02 / 10;
  const win = t > 5.25;
  // лёгкий зум при остановке
  const z = 1 + 0.05 * Math.sin(seg(t, 5.2, 5.6) * PI);
  save(() => {
    ctx.translate(540, 930); ctx.scale(z, z); ctx.translate(-540, -930);
    drawWheel(t, R, { speed: sp, win });
  });
  wheelTitle(t, t < 5.2 ? 'КЕМ ТЫ СТАНЕШЬ?' : null);
  if (win) {
    // вспышка и большая карточка
    const k = seg(t, 5.25, 5.45);
    ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - k)})`; ctx.fillRect(0, 0, W, H);
    confetti(t, 5.25, 3);
    const c = back(seg(t, 5.35, 5.9));
    save(() => {
      ctx.fillStyle = `rgba(14,6,40,${0.55 * clamp((t - 5.35) * 3)})`; ctx.fillRect(0, 0, W, H);
      ctx.translate(540, 900); ctx.scale(c, c); ctx.rotate(Math.sin(t * 3) * 0.03);
      save(() => { ctx.rotate(t * 0.8); for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-70, -620); ctx.lineTo(70, -620); ctx.closePath(); ctx.fillStyle = 'rgba(255,220,120,.16)'; ctx.fill(); } });
      rr(-330, -380, 660, 720, 60); fs(lg(0, -380, 0, 340, ['#ff7b8e', '#ff3b5c', '#b81d48']), 12);
      rr(-290, -340, 580, 520, 40); fs(rg(0, -80, 20, 380, ['#ffe9b0', '#ffb347']), 8);
      mosquito(20, -70 + Math.sin(t * 4) * 12, 1.45, { t, fly: 1, female: false });
      text('КОМАР', 0, 255, 120, '#fff', { font: 'Russo', lw: 18 });
    });
  }
}

// ---------- окружение ----------
function dawnScene(t, o = {}) {
  ctx.fillStyle = lg(0, 0, 0, 1250, ['#6b5bd6', '#c97fd0', '#ff9f8f', '#ffd6a0']); ctx.fillRect(0, 0, W, H);
  // солнце
  const sy = 860 - (o.sunUp || 0) * 160;
  circ(780, sy, 220); ctx.fillStyle = 'rgba(255,230,170,.25)'; ctx.fill();
  circ(780, sy, 120); fs('#ffe27a', 0);
  // облака
  [[200, 380, 1], [760, 300, .8], [520, 520, .6]].forEach(([x, y, s], i) => cloud(x + Math.sin(t * .2 + i) * 30, y, s, 'rgba(255,240,245,.85)'));
  // холмы
  ctx.beginPath(); ctx.moveTo(0, 1050); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 1000 - Math.sin(x / 170) * 60 - Math.cos(x / 90) * 20); ctx.lineTo(W, 1300); ctx.lineTo(0, 1300); ctx.fillStyle = '#8b6fc9'; ctx.fill();
  // город
  const r = rng(11); ctx.fillStyle = '#6f56b0';
  for (let x = 40; x < W; x += 70 + r() * 30) { const h = 80 + r() * 200; ctx.fillRect(x, 1060 - h, 50 + r() * 30, h); }
  ctx.beginPath(); ctx.moveTo(0, 1110); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 1090 - Math.sin(x / 120 + 1) * 30); ctx.lineTo(W, 1400); ctx.lineTo(0, 1400); ctx.fillStyle = '#5c8f4a'; ctx.fill();
  ctx.fillStyle = lg(0, 1100, 0, H, ['#6fb35a', '#3f7d3a']); ctx.fillRect(0, 1150, W, H);
  ctx.beginPath(); ctx.moveTo(0, 1150); ctx.lineTo(W, 1150); st(0.1);
  // лужа
  const px = 540, py = 1420;
  ell(px, py + 14, 400, 132); ctx.fillStyle = '#3a6a34'; ctx.fill();
  ell(px, py, 390, 125); ctx.fillStyle = lg(0, py - 125, 0, py + 125, ['#9ad8ff', '#4f8fe0', '#2f5fb0']); ctx.fill(); st(9);
  save(() => {
    ell(px, py, 390, 125); ctx.clip();
    ell(px + 200, py - 40, 80, 18); ctx.fillStyle = 'rgba(255,240,180,.6)'; ctx.fill();
    for (let i = 0; i < 3; i++) { const k = (t * .4 + i / 3) % 1; ell(px - 120 + i * 120, py + 20, 40 + k * 160, (40 + k * 160) * .3); st(4, `rgba(255,255,255,${0.5 * (1 - k)})`); }
    if (o.inside) o.inside();
  });
  // камыши
  reeds(90, 1430, t, 1); reeds(990, 1460, t, -1);
  // травинки
  const r2 = rng(5);
  for (let i = 0; i < 40; i++) { const x = r2() * W, y = 1200 + r2() * 700; if (Math.abs(x - px) < 400 && Math.abs(y - py) < 140) continue; grass(x, y, 0.6 + r2() * .6, t + i); }
}
function cloud(x, y, s, col) { save(() => { ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.arc(-70, 10, 50, 0, TAU); ctx.arc(0, -20, 70, 0, TAU); ctx.arc(80, 10, 55, 0, TAU); ctx.rect(-120, 10, 255, 55); ctx.fillStyle = col; ctx.fill(); }); }
function reeds(x, y, t, d) {
  for (let i = 0; i < 4; i++) {
    const bx = x + i * 26 * d, h = 330 + i * 40, sw = Math.sin(t * 1.2 + i) * 14;
    ctx.beginPath(); ctx.moveTo(bx, y); ctx.quadraticCurveTo(bx + sw * .5, y - h * .5, bx + sw, y - h); st(12); ctx.beginPath(); ctx.moveTo(bx, y); ctx.quadraticCurveTo(bx + sw * .5, y - h * .5, bx + sw, y - h); st(6, '#7aa84a');
    if (i % 2 === 0) { rr(bx + sw - 14, y - h - 10, 28, 90, 14); fs('#7a4b2e', 6); }
  }
}
function grass(x, y, s, t) { save(() => { ctx.translate(x, y); ctx.scale(s, s); const sw = Math.sin(t * 1.5) * 5; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(-10, -30, -18 + sw, -50); ctx.moveTo(0, 0); ctx.quadraticCurveTo(2, -40, 4 + sw, -66); ctx.moveTo(12, 0); ctx.quadraticCurveTo(14, -26, 24 + sw, -44); st(7, '#2f6a2c'); }); }

function nightSky(t) {
  ctx.fillStyle = lg(0, 0, 0, H, ['#0b0930', '#221d66', '#3b2f8a']); ctx.fillRect(0, 0, W, H);
  const r = rng(21);
  for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * 1100, a = .4 + .6 * Math.abs(Math.sin(t * 1.5 + r() * 9)); circ(x, y, 1.5 + r() * 3); ctx.fillStyle = `rgba(255,255,230,${a})`; ctx.fill(); }
  circ(240, 380, 230); ctx.fillStyle = 'rgba(255,250,210,.12)'; ctx.fill();
  circ(240, 380, 150); fs('#fff4c4', 8);
  circ(200, 340, 26); ctx.fillStyle = 'rgba(200,180,120,.35)'; ctx.fill(); circ(290, 420, 36); ctx.fill(); circ(260, 320, 14); ctx.fill();
  cloud(700 + Math.sin(t * .1) * 40, 520, .9, 'rgba(90,80,170,.8)');
  cloud(150 + Math.sin(t * .15) * 30, 640, .7, 'rgba(90,80,170,.7)');
}

// ---------- человек ----------
function sleeper(x, y, s, t, o = {}) {
  save(() => {
    ctx.translate(x, y); ctx.scale(s, s);
    // кровать
    rr(-420, -40, 840, 420, 40); fs('#6a4fa8', 9);
    rr(-440, -160, 60, 560, 24); fs('#8b5e3c', 9);
    // подушка
    rr(-380, -120, 320, 150, 70); fs('#f4f1ff', 8);
    // голова
    ctx.save(); ctx.translate(-220, -70);
    circ(0, 0, 92); fs('#f2c09b', 8);
    // волосы
    ctx.fillStyle = '#3b2650';
    [[-60, -50, 46], [-10, -78, 48], [45, -62, 44], [-80, 0, 36], [70, -20, 34]].forEach(([a, b, r]) => { circ(a, b, r); ctx.fill(); st(7); });
    ell(0, -40, 80, 38); ctx.fillStyle = '#3b2650'; ctx.fill();
    ell(46, 26, 14, 10); fs('#e9a985', 5);
    if (o.awake) {
      circ(-4, -2, 17); fs('#fff', 5); circ(54, -6, 17); fs('#fff', 5);
      circ(0, 0, 7); ctx.fillStyle = OL; ctx.fill(); circ(58, -4, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-22, -32); ctx.lineTo(16, -22); ctx.moveTo(72, -28); ctx.lineTo(40, -22); st(7);
      ctx.beginPath(); ctx.moveTo(10, 56); ctx.quadraticCurveTo(30, 46, 50, 56); st(6);
    } else {
      ctx.beginPath(); ctx.arc(0, 0, 16, 0.2, PI - 0.2); st(6); ctx.beginPath(); ctx.arc(56, -4, 16, 0.2, PI - 0.2); st(6);
      const m = 8 + Math.sin(t * 2) * 4; ell(30, 54, 10, m); fs('#a3434f', 5);
    }
    circ(-30, 34, 12); ctx.fillStyle = 'rgba(255,120,130,.35)'; ctx.fill();
    ctx.restore();
    // одеяло
    ctx.beginPath(); ctx.moveTo(-400, 10); ctx.quadraticCurveTo(-120, -40, 420, -20); ctx.lineTo(420, 380); ctx.lineTo(-400, 380); ctx.closePath(); fs('#4f8fe0', 9);
    save(() => { ctx.beginPath(); ctx.moveTo(-400, 10); ctx.quadraticCurveTo(-120, -40, 420, -20); ctx.lineTo(420, 380); ctx.lineTo(-400, 380); ctx.clip(); for (let i = 0; i < 8; i++) { circ(-340 + i * 110, 120 + (i % 2) * 90, 22); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill(); } ctx.beginPath(); ctx.moveTo(-400, 60); ctx.quadraticCurveTo(-120, 10, 420, 30); st(10, 'rgba(255,255,255,.25)'); });
    // рука
    if (!o.noArm) {
      rr(-150, 40, 560, 92, 46); fs('#f2c09b', 8);
      ell(410, 86, 64, 50); fs('#f2c09b', 8);
      ctx.beginPath(); for (let i = 0; i < 3; i++) { ctx.moveTo(440, 56 + i * 24); ctx.lineTo(470, 56 + i * 24); } st(5, 'rgba(27,20,51,.4)');
      if (o.dot) { circ(160, 80, 12 * o.dot); ctx.fillStyle = '#e0435a'; ctx.fill(); circ(160, 80, 26 * o.dot); ctx.fillStyle = 'rgba(224,67,90,.25)'; ctx.fill(); }
    }
    if (!o.awake && !o.noZ) for (let i = 0; i < 3; i++) { const k = (t * .5 + i / 3) % 1; text('Z', -120 + k * 90, -200 - k * 160, 50 + k * 40, '#fff', { lw: 8, shadow: false, rot: -.2 }); }
  });
}

function bedroom(t) {
  ctx.fillStyle = lg(0, 0, 0, H, ['#2b2370', '#3e2f86', '#2b2370']); ctx.fillRect(0, 0, W, H);
  const r = rng(4); for (let i = 0; i < 50; i++) { circ(r() * W, r() * 1200, 5); ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fill(); }
  // окно
  rr(620, 180, 360, 440, 20); fs('#151142', 10);
  save(() => { rr(620, 180, 360, 440, 20); ctx.clip(); circ(860, 300, 70); ctx.fillStyle = '#fff4c4'; ctx.fill(); const r2 = rng(9); for (let i = 0; i < 14; i++) { circ(620 + r2() * 360, 180 + r2() * 440, 3); ctx.fillStyle = '#fff'; ctx.fill(); } });
  ctx.beginPath(); ctx.moveTo(800, 180); ctx.lineTo(800, 620); ctx.moveTo(620, 400); ctx.lineTo(980, 400); st(12, '#8b6fc9'); rr(620, 180, 360, 440, 20); st(10);
  // лунный свет
  ctx.beginPath(); ctx.moveTo(620, 620); ctx.lineTo(980, 620); ctx.lineTo(700, 1500); ctx.lineTo(80, 1500); ctx.closePath(); ctx.fillStyle = 'rgba(200,210,255,.08)'; ctx.fill();
  // часы на стене
  circ(240, 380, 90); fs('#fff6dc', 9); ctx.beginPath(); ctx.moveTo(240, 380); ctx.lineTo(240, 310); ctx.moveTo(240, 380); ctx.lineTo(200, 365); st(8); circ(240, 380, 8); ctx.fillStyle = OL; ctx.fill();
  ctx.fillStyle = '#231c5c'; ctx.fillRect(0, 1640, W, 280);
}

function hand(x, y, s, o = {}) {
  save(() => {
    ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
    rr(-90, -560, 180, 420, 40); fs('#f2c09b', 9); // предплечье
    rr(-100, -580, 200, 80, 20); fs('#ff6b6b', 9); // рукав
    [-75, -25, 25, 75].forEach((fx, i) => { rr(fx - 26, 60, 52, 150 - Math.abs(i - 1.5) * 16, 26); fs('#f2c09b', 8); });
    ell(0, 0, 130, 150); fs('#f2c09b', 9);
    save(() => { ctx.translate(-120, -20); ctx.rotate(0.7); rr(-26, 0, 52, 130, 26); fs('#f2c09b', 8); });
    ctx.beginPath(); ctx.arc(10, 10, 70, 0.6, 2.2); st(5, 'rgba(27,20,51,.4)');
  });
}

// ---------- UI ----------
function timeChip(t, label, dayK) {
  save(() => {
    const y = 110;
    rr(140, y - 20, 800, 40, 20); fs('#ffffff', 6);
    rr(146, y - 14, 788 * dayK, 28, 14); ctx.fillStyle = lg(146, 0, 934, 0, ['#ffd23f', '#ff9f1c', '#ff5d73', '#7e5bef']); ctx.fill();
    const sx = 146 + 788 * dayK;
    if (dayK < 0.7) { circ(sx, y, 32); fs('#ffd23f', 6); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t; ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * 40, y + Math.sin(a) * 40); ctx.lineTo(sx + Math.cos(a) * 50, y + Math.sin(a) * 50); st(6, '#ffd23f'); } }
    else { circ(sx, y, 30); fs('#fff4c4', 6); circ(sx + 14, y - 10, 24); ctx.fillStyle = '#7e5bef'; ctx.fill(); }
    rr(420, y + 46, 240, 92, 24); fs('#1b1433', 0); rr(420, y + 46, 240, 92, 24); st(6, '#fff');
    text(label, 540, y + 94, 64, '#ffd23f', { lw: 0, shadow: false });
  });
}

// субтитры: [start, end, text, выделенное слово, цвет]
const CAPS = window.CAPS_OVERRIDE || [
  [0.2, 1.7, 'КОЛЕСО РЕШАЕТ', 'РЕШАЕТ', '#ffd23f'],
  [1.7, 3.3, 'КЕМ ТЫ СТАНЕШЬ', 'СТАНЕШЬ', '#4fd1ff'],
  [3.3, 5.2, 'КРУТИМ!', 'КРУТИМ!', '#ff5d73'],
  [8.2, 10.0, 'ТЫ ВЫБИРАЕШЬСЯ', '', ''],
  [10.0, 11.8, 'ИЗ ЛУЖИ', 'ЛУЖИ', '#4fd1ff'],
  [11.8, 13.8, 'ЕЩЁ ВЧЕРА ТВОЙ ДОМ', 'ДОМ', '#ffd23f'],
  [13.8, 15.8, 'БЫЛ ПОД ВОДОЙ', 'ВОДОЙ', '#4fd1ff'],
  [16.2, 17.8, 'РАСПРАВЛЯЕШЬ КРЫЛЬЯ', 'КРЫЛЬЯ', '#4fd1ff'],
  [17.8, 19.8, 'СОТНИ ВЗМАХОВ', 'СОТНИ', '#ffd23f'],
  [19.8, 21.6, 'В СЕКУНДУ', 'СЕКУНДУ', '#ffd23f'],
  [21.6, 23.8, 'ОТСЮДА ЭТОТ ПИСК', 'ПИСК', '#ff5d73'],
  [24.2, 25.8, 'ТЫ ГОЛОДНА', 'ГОЛОДНА', '#ff5d73'],
  [25.8, 27.6, 'ДА, ТЫ — САМКА', 'САМКА', '#ff8fd1'],
  [27.6, 29.6, 'КРОВЬ ПЬЮТ ТОЛЬКО САМКИ', 'КРОВЬ', '#ff3b5c'],
  [29.6, 31.6, 'ОНА НУЖНА ДЛЯ ЯИЦ', 'ЯИЦ', '#ffd23f'],
  [31.6, 34.6, 'А САМЦЫ ПЬЮТ НЕКТАР', 'НЕКТАР', '#7bd389'],
  [35.2, 37.2, 'ТЫ ЧУЕШЬ ВЫДОХ', 'ВЫДОХ', '#4fd1ff'],
  [37.2, 39.4, 'УГЛЕКИСЛЫЙ ГАЗ', 'ГАЗ', '#4fd1ff'],
  [39.4, 41.6, 'ЗА ДЕСЯТКИ МЕТРОВ', 'ДЕСЯТКИ', '#ffd23f'],
  [41.8, 43.6, 'А ВБЛИЗИ —', '', ''],
  [43.6, 45.4, 'ТЕПЛО ЕГО ТЕЛА', 'ТЕПЛО', '#ff9f1c'],
  [45.8, 47.8, 'ПОСАДКА', 'ПОСАДКА', '#ffd23f'],
  [48.2, 50.2, 'ТВОЙ ХОБОТОК —', '', ''],
  [50.2, 52.2, 'ЭТО ШЕСТЬ ИГЛ', 'ШЕСТЬ', '#ff5d73'],
  [52.2, 54.2, 'ОДНИ РЕЖУТ КОЖУ', 'РЕЖУТ', '#ff5d73'],
  [54.2, 56.2, 'ДРУГИЕ ИЩУТ СОСУД', 'СОСУД', '#ff3b5c'],
  [56.6, 58.8, 'ТЫ ПЬЁШЬ КРОВЬ', 'КРОВЬ', '#ff3b5c'],
  [58.8, 61.2, 'В 2–3 РАЗА БОЛЬШЕ СЕБЯ', '2–3', '#ffd23f'],
  [61.4, 63.0, 'И ТУТ...', '', ''],
  [65.6, 67.4, 'МИМО!', 'МИМО!', '#7bd389'],
  [67.4, 69.4, 'ТЫ ВЗЛЕТАЕШЬ ТАК МЯГКО', 'МЯГКО', '#4fd1ff'],
  [69.4, 71.3, 'ЧТО ОН НЕ ПОЧУВСТВОВАЛ', 'НЕ', '#ff5d73'],
  [71.6, 73.6, 'ЧЕРЕЗ ПАРУ ДНЕЙ', '', ''],
  [73.6, 75.0, 'СОТНИ ЯИЦ', 'ЯИЦ', '#ffd23f'],
  [75.0, 76.7, 'И ВСЁ СНАЧАЛА', 'СНАЧАЛА', '#ff5d73'],
  [77.0, 78.6, 'КЕМ ТЫ СТАНЕШЬ ДАЛЬШЕ?', 'ДАЛЬШЕ?', '#ffd23f'],
  [78.6, 80.0, 'ПИШИ В КОММЕНТАРИЯХ', 'КОММЕНТАРИЯХ', '#4fd1ff'],
];
function captions(t) {
  const c = CAPS.find(c => t >= c[0] && t < c[1]); if (!c) return;
  const [a, , s, hl, hc] = c;
  const k = back(seg(t, a, a + 0.18));
  const size = 92;
  ctx.font = `700 ${size}px Oswald`;
  // разбивка на строки
  const words = s.split(' '); const lines = []; let cur = '';
  words.forEach(w => { const tryS = cur ? cur + ' ' + w : w; if (ctx.measureText(tryS).width > 900 && cur) { lines.push(cur); cur = w; } else cur = tryS; });
  lines.push(cur);
  save(() => {
    ctx.translate(540, 1610); ctx.scale(k, k);
    lines.forEach((ln, li) => {
      const y = (li - (lines.length - 1) / 2) * size * 1.12;
      const ws = ln.split(' '); const sp = ctx.measureText(' ').width;
      let total = ws.reduce((m, w) => m + ctx.measureText(w).width, 0) + sp * (ws.length - 1);
      let x = -total / 2;
      ws.forEach(w => {
        const ww = ctx.measureText(w).width;
        text(w, x + ww / 2, y, size, w === hl ? hc : '#fff', { lw: 18 });
        x += ww + sp;
      });
    });
  });
}

function vignette(a = .5) { ctx.fillStyle = rg(540, 960, 500, 1250, ['rgba(0,0,0,0)', `rgba(5,0,20,${a})`]); ctx.fillRect(0, 0, W, H); }

function badge(x, y, s, label, col, k) {
  if (k <= 0) return; const b = back(k);
  save(() => { ctx.translate(x, y); ctx.scale(b, b); ctx.font = `700 ${s}px Oswald`; const w = ctx.measureText(label).width + s; rr(-w / 2, -s * .7, w, s * 1.4, s * .7); fs(col, 7); text(label, 0, 2, s, '#fff', { lw: s * .14, shadow: false }); });
}

// ---------- сцены ----------
function scenePuddle(t) {
  const lt = t - 8;
  const z = 1 + lt * 0.006;
  save(() => {
    ctx.translate(540, 1300); ctx.scale(z, z); ctx.translate(-540, -1300);
    dawnScene(t, {
      sunUp: lt / 8, inside: () => {
        if (lt < 2.6) { // личинка
          save(() => {
            ctx.translate(500 + Math.sin(lt * 3) * 40, 1440); ctx.rotate(Math.sin(lt * 9) * .4);
            ell(0, 0, 50, 14); fs('#3c3a5c', 5); circ(50, -2, 16); fs('#3c3a5c', 5); ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(-80, -10); ctx.moveTo(-50, 0); ctx.lineTo(-80, 10); st(5);
          });
        }
      }
    });
    const e = seg(lt, 2.5, 4.2);
    if (lt > 2.4) {
      // всплеск
      const sk = seg(lt, 2.4, 3.4);
      if (sk < 1) { const r = rng(8); for (let i = 0; i < 18; i++) { const a = -PI / 2 + (r() - .5) * 2.2, v = 250 + r() * 400; const x = 520 + Math.cos(a) * v * sk, y = 1420 + Math.sin(a) * v * sk + 900 * sk * sk; circ(x, y, 14 * (1 - sk) + 3); fs('#bfe8ff', 4); } }
      const my = lerp(1420, 1040, eo(e)) + Math.sin(t * 3) * 14;
      mosquito(540, my, lerp(0.5, 1.5, eo(e)), { t, fly: lt > 3.5 ? 1 : 0, look: [6, -2] });
    }
  });
  timeChip(t, '06:00', 0.25);
}

function sceneWings(t) {
  const lt = t - 16;
  ctx.fillStyle = rg(540, 860, 50, 1200, ['#7fe0ff', '#3a8fe0', '#2a3f9e']); ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 6; i++) { const k = (lt * .8 + i / 6) % 1; circ(540, 860, 150 + k * 800); st(10, `rgba(255,255,255,${0.35 * (1 - k)})`); }
  const shake = lt > 5.6 ? Math.sin(t * 90) * 4 : 0;
  mosquito(560 + shake, 860 + Math.sin(t * 5) * 18, 2.3, { t, fly: 1, look: [4, 0] });
  // счётчик
  const n = Math.round(500 * eo(seg(lt, 1.8, 4.2)));
  if (lt > 1.6) save(() => {
    const b = back(seg(lt, 1.6, 1.9)); ctx.translate(540, 380); ctx.scale(b, b);
    rr(-300, -110, 600, 220, 40); fs('#1b1433', 8); rr(-300, -110, 600, 220, 40); st(6, '#4fd1ff');
    text((n >= 500 ? '≈' : '') + n, 0, -20, 120, '#ffd23f', { lw: 12, shadow: false });
    text('ВЗМАХОВ / СЕК', 0, 70, 48, '#fff', { lw: 8, shadow: false });
  });
  // ЖЖЖ
  if (lt > 5.4) { const r = rng(Math.floor(t * 12)); for (let i = 0; i < 6; i++) text('И', 160 + r() * 760, 600 + r() * 700, 60 + r() * 50, i % 2 ? '#ff5d73' : '#fff', { lw: 10, rot: (r() - .5) }); text('ПИИИИ!', 540 + Math.sin(t * 70) * 6, 1300, 120, '#ff5d73', { font: 'Russo', lw: 18, rot: -0.08 }); }
  // волна звука
  ctx.beginPath(); for (let x = 60; x <= 1020; x += 6) { const y = 1430 + Math.sin(x * 0.09 + t * 40) * 40 * Math.sin((x - 60) / 960 * PI); x === 60 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } st(8, '#fff');
  timeChip(t, '06:05', 0.27);
}

function sceneFemale(t) {
  const lt = t - 24;
  ctx.fillStyle = lg(0, 0, 0, H, ['#3b2a8a', '#c4569b', '#ff9a6b']); ctx.fillRect(0, 0, W, H);
  const r = rng(2); for (let i = 0; i < 40; i++) { circ(r() * W, r() * H, 8 + r() * 14); ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fill(); }
  if (lt < 4.0) {
    const fem = lt > 2.9;
    mosquito(560, 900 + Math.sin(t * 3) * 14, 2.2, { t, fly: 1, female: fem, growl: lt < 2.9, look: lt < 2.9 ? [0, 8] : [6, 0] });
    if (lt > 0.9 && lt < 2.9) { text('УРРР...', 330 + Math.sin(t * 40) * 4, 1150, 90, '#ffd23f', { font: 'Russo', lw: 14, rot: -0.1 }); }
    badge(540, 400, 80, '♀ САМКА', '#ff5d8f', seg(lt, 2.9, 3.2));
  } else {
    const k1 = seg(lt, 4.0, 4.35), k2 = seg(lt, 7.6, 7.95);
    // карточка самки
    save(() => {
      const b = back(k1); ctx.translate(290, 860); ctx.scale(b, b); ctx.rotate(-0.04);
      rr(-230, -380, 460, 760, 40); fs(lg(0, -380, 0, 380, ['#ff7b8e', '#c92b52']), 10);
      text('САМКИ', 0, -310, 72, '#fff', { font: 'Russo', lw: 12 });
      mosquito(10, -110 + Math.sin(t * 3) * 10, 1.0, { t, fly: 1, female: true });
      // капля
      save(() => { ctx.translate(-10, 130); const p = 1 + 0.06 * Math.sin(t * 6); ctx.scale(p, p); ctx.beginPath(); ctx.moveTo(0, -80); ctx.bezierCurveTo(60, 0, 60, 70, 0, 70); ctx.bezierCurveTo(-60, 70, -60, 0, 0, -80); fs('#ff2a4a', 8); ell(-18, 20, 10, 18, .3); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fill(); });
      text('КРОВЬ', 0, 280, 70, '#fff', { lw: 12 });
      if (lt > 6.0) { const e = back(seg(lt, 6.0, 6.3)); for (let i = 0; i < 3; i++) save(() => { ctx.translate(130, 60 + i * 70); ctx.scale(e, e); ell(0, 0, 22, 32); fs('#fff6dc', 6); }); }
    });
    save(() => {
      const b = back(k2); ctx.translate(790, 900); ctx.scale(b, b); ctx.rotate(0.04);
      rr(-230, -380, 460, 760, 40); fs(lg(0, -380, 0, 380, ['#8be38f', '#2f9d78']), 10);
      text('САМЦЫ', 0, -310, 72, '#fff', { font: 'Russo', lw: 12 });
      mosquito(10, -110 + Math.sin(t * 3 + 1) * 10, 1.0, { t, fly: 1, male: true });
      // цветок
      save(() => {
        ctx.translate(0, 140); ctx.rotate(t * 0.5);
        for (let i = 0; i < 6; i++) { ctx.rotate(TAU / 6); ell(0, -48, 26, 40); fs('#ffd23f', 6); }
        circ(0, 0, 30); fs('#ff9f1c', 6);
      });
      text('НЕКТАР', 0, 280, 70, '#fff', { lw: 12 });
    });
    if (lt > 6.0 && lt < 7.6) badge(540, 1330, 60, 'ЯЙЦАМ НУЖЕН БЕЛОК', '#7e5bef', seg(lt, 6.0, 6.3));
  }
  timeChip(t, '19:00', 0.72);
}

function house(t) {
  // дом с открытым окном
  save(() => {
    ctx.translate(330, 1180);
    ctx.beginPath(); ctx.moveTo(-300, -260); ctx.lineTo(0, -480); ctx.lineTo(300, -260); ctx.closePath(); fs('#a33c5a', 10);
    rr(-260, -270, 520, 560, 10); fs('#6c5bb5', 10);
    rr(-190, -180, 250, 210, 12); fs(rg(-65, -75, 10, 200, ['#fff1a6', '#ffc94d']), 9);
    // силуэт спящего в окне
    save(() => { rr(-190, -180, 250, 210, 12); ctx.clip(); ctx.fillStyle = 'rgba(60,40,90,.55)'; circ(-110, -40, 38); ctx.fill(); rr(-180, -10, 240, 80, 20); ctx.fill(); });
    ctx.beginPath(); ctx.moveTo(-65, -180); ctx.lineTo(-65, 30); st(8); rr(-190, -180, 250, 210, 12); st(9);
    rr(110, -60, 110, 350, 10); fs('#3f2f6b', 9); circ(195, 120, 8); ctx.fillStyle = '#ffd23f'; ctx.fill();
  });
  ctx.fillStyle = '#1e3b2e'; ctx.fillRect(0, 1460, W, 460);
  for (let i = 0; i < 9; i++) { rr(20 + i * 125, 1400, 40, 140, 8); fs('#5b4a8e', 6); }
  ctx.fillStyle = '#5b4a8e'; ctx.fillRect(0, 1430, W, 20);
}
function co2(x, y, s, a) { save(() => { ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.arc(-30, 0, 34, 0, TAU); ctx.arc(10, -14, 40, 0, TAU); ctx.arc(44, 4, 30, 0, TAU); ctx.fillStyle = '#c9d6ff'; ctx.fill(); st(6, 'rgba(27,20,51,.6)'); text('CO', 0, 0, 34, '#2a3f9e', { lw: 0, shadow: false }); text('2', 30, 10, 22, '#2a3f9e', { lw: 0, shadow: false }); }); }

function sceneNight(t) {
  const lt = t - 35;
  const thermal = seg(lt, 6.6, 7.2);
  const draw = () => {
    nightSky(t); house(t);
    // облачка CO2 из окна
    for (let i = 0; i < 7; i++) { const k = (lt * 0.18 + i / 7) % 1; const x = 300 + k * 720, y = 1080 - k * 260 + Math.sin(k * 9 + i) * 40; co2(x, y, 1.3 + k * .9, Math.min(1, k * 4) * (1 - k)); }
    const p = eo(seg(lt, 0.5, 6.6));
    const mx = lerp(960, 560, p), my = lerp(560, 860, p) + Math.sin(t * 4) * 20;
    mosquito(mx, my, 0.75, { t, fly: 1, female: true, flip: true, look: [-6, 2] });
    // антенны "ловят" запах
    for (let i = 0; i < 3; i++) { const k = (lt * 1.5 + i / 3) % 1; ctx.beginPath(); ctx.arc(mx - 50, my - 60, 20 + k * 70, PI * 1.1, PI * 1.5); st(5, `rgba(79,209,255,${1 - k})`); }
    const dist = lt < 2.4 ? '40 м' : lt < 4.4 ? '20 м' : '5 м';
    badge(mx, my + 120, 46, dist, '#ff5d73', seg(lt, 0.4, 0.6));
  };
  draw();
  if (thermal > 0) {
    save(() => {
      circ(540, 900, thermal * 1300); ctx.clip();
      ctx.fillStyle = '#0a0a3a'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(40,60,200,.25)'; for (let y = 0; y < H; y += 8) ctx.fillRect(0, y, W, 3);
      // контуры дома холодные
      save(() => { ctx.translate(330, 1180); ctx.beginPath(); ctx.moveTo(-300, -260); ctx.lineTo(0, -480); ctx.lineTo(300, -260); ctx.closePath(); st(6, '#2a6cff'); rr(-260, -270, 520, 560, 10); st(6, '#2a6cff'); rr(-190, -180, 250, 210, 12); st(6, '#2a6cff'); });
      // тёплый человек
      const pul = 1 + 0.05 * Math.sin(t * 6);
      save(() => {
        ctx.translate(265, 1135); ctx.scale(pul, pul);
        ctx.fillStyle = rg(0, 0, 10, 260, ['#ffffff', '#ffe14d', '#ff6a00', '#c2004a', 'rgba(80,0,120,0)']); ctx.fillRect(-300, -300, 600, 600);
      });
      // прицел
      save(() => { ctx.translate(265, 1135); ctx.rotate(t); ctx.beginPath(); ctx.arc(0, 0, 160, 0, TAU); st(6, '#7bffb0'); for (let i = 0; i < 4; i++) { ctx.rotate(PI / 2); ctx.beginPath(); ctx.moveTo(0, 140); ctx.lineTo(0, 200); st(6, '#7bffb0'); } });
      text('36,6°', 265, 880, 80, '#7bffb0', { lw: 10 });
      mosquito(560, 860 + Math.sin(t * 4) * 20, 0.75, { t, fly: 1, female: true, flip: true });
      text('ТЕПЛОВОЕ ЗРЕНИЕ', 540, 330, 56, '#7bffb0', { lw: 10 });
    });
  }
  timeChip(t, '21:30', 0.85);
}

function sceneBedroom(t) {
  const lt = t - 45.5;
  bedroom(t); sleeper(560, 1150, 1.05, t);
  // посадка комара на руку
  const p = eo(seg(lt, 0, 2.2));
  const mx = lerp(980, 700, p), my = lerp(400, 1112, p) + (p < 1 ? Math.sin(t * 5) * 20 : 0);
  mosquito(mx, my, 0.75, { t, fly: p < 1 ? 1 : 0, female: true, look: [4, 6] });
  if (lt > 2.2 && lt < 2.6) { const k = seg(lt, 2.2, 2.6); circ(mx + 20, 1200, 40 + k * 60); st(6, `rgba(255,255,255,${1 - k})`); }
  // микроскоп
  const mk = eio(seg(lt, 2.6, 3.2));
  if (mk > 0) {
    ctx.fillStyle = `rgba(5,0,20,${0.7 * mk})`; ctx.fillRect(0, 0, W, H);
    save(() => {
      const R0 = 420 * mk; const cx = 540, cy = 860;
      circ(cx, cy, R0); ctx.save(); ctx.clip();
      // слои кожи
      ctx.fillStyle = '#ffd1b8'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#f2a48a'; ctx.fillRect(0, 700, W, 60);
      ctx.fillStyle = '#e8846f'; ctx.fillRect(0, 760, W, 600);
      const r = rng(3); for (let i = 0; i < 40; i++) { circ(r() * W, 780 + r() * 500, 8 + r() * 10); ctx.fillStyle = 'rgba(200,80,90,.25)'; ctx.fill(); }
      // сосуд
      rr(0, 990, W, 130, 60); fs('#b0123a', 8);
      for (let i = 0; i < 12; i++) { const x = ((i * 120 + t * 160) % 1300) - 100; ell(x, 1055 + Math.sin(i) * 20, 30, 18); fs('#ff3355', 5); }
      // хоботок: футляр отгибается, 6 игл
      const dig = seg(lt, 4.6, 8.6);
      const tipY = lerp(560, 900, eo(dig));
      ctx.beginPath(); ctx.moveTo(500, 300); ctx.quadraticCurveTo(560, 600, 470 - dig * 60, 700); st(44); ctx.beginPath(); ctx.moveTo(500, 300); ctx.quadraticCurveTo(560, 600, 470 - dig * 60, 700); st(28, '#5d5a86');
      const cols = ['#ff5d73', '#ff5d73', '#ffd23f', '#4fd1ff', '#7bd389', '#c77dff'];
      for (let i = 0; i < 6; i++) {
        const saw = i < 2 ? Math.sin(t * 40 + i * 2) * 10 * (dig > 0 && dig < 1 ? 1 : 0) : 0;
        const spread = (i - 2.5) * 10 * (1 + dig);
        const ty = i === 3 ? lerp(tipY, 1040, seg(lt, 8.6, 10)) : tipY - (i % 3) * 20;
        ctx.beginPath(); ctx.moveTo(540 + (i - 2.5) * 6, 300); ctx.quadraticCurveTo(550 + spread, 600, 560 + spread * 2 + saw, ty); st(18); ctx.beginPath(); ctx.moveTo(540 + (i - 2.5) * 6, 300); ctx.quadraticCurveTo(550 + spread, 600, 560 + spread * 2 + saw, ty); st(9, cols[i]);
      }
      if (lt > 9.6) { // кровь вверх
        const k = seg(lt, 9.6, 10.6); ctx.beginPath(); ctx.moveTo(545, 1040); ctx.lineTo(545, lerp(1040, 300, k)); st(8, '#ff2a4a');
      }
      ctx.restore();
      circ(cx, cy, R0); st(22, '#cfd6ff'); circ(cx, cy, R0 + 16); st(10);
      if (mk >= 1) {
        badge(760, 520, 56, '× 6 ИГЛ', '#ff3b5c', seg(lt, 4.7, 5.0));
        if (lt > 6.7 && lt < 8.7) badge(260, 760, 50, 'РЕЖУТ', '#ff5d73', seg(lt, 6.7, 7.0));
        if (lt > 8.7) badge(280, 1180, 50, 'СОСУД', '#b0123a', seg(lt, 8.7, 9.0));
      }
    });
  }
  timeChip(t, '23:00', 0.92);
}

function sceneDrink(t) {
  // крупный план: рука + комар, брюшко надувается, тень ладони
  const lt = t - 56.4;
  ctx.fillStyle = lg(0, 0, 0, H, ['#2b2370', '#3e2f86']); ctx.fillRect(0, 0, W, H);
  // рука крупно
  rr(-100, 1060, 1300, 360, 180); fs('#f2c09b', 10);
  const r = rng(6); for (let i = 0; i < 30; i++) { ctx.beginPath(); const x = r() * W, y = 1100 + r() * 280; ctx.moveTo(x, y); ctx.lineTo(x + 8, y - 14); st(3, 'rgba(120,70,50,.4)'); }
  const bl = eo(seg(lt, 0.2, 4.6));
  const scared = lt > 5.0;
  const shadowK = seg(lt, 5.0, 6.6);
  if (shadowK > 0) { ell(560, 1120, 200 + shadowK * 300, 60 + shadowK * 60); ctx.fillStyle = `rgba(10,0,30,${0.5 * shadowK})`; ctx.fill(); }
  mosquito(540, 990, 2.0, { t, fly: 0, female: true, bloat: bl, probeLen: -6, look: scared ? [0, -10] : [5, 4], scared, rot: -0.12 });
  // шкала веса
  if (lt < 5) save(() => {
    const b = back(seg(lt, 0.3, 0.6)); ctx.translate(540, 470); ctx.scale(b, b);
    rr(-330, -80, 660, 160, 40); fs('#1b1433', 6); rr(-330, -80, 660, 160, 40); st(6, '#ff3b5c');
    rr(-290, 20, 580, 40, 20); fs('#3a2f6b', 4); rr(-290, 20, 580 * Math.max(0.05, bl), 40, 20); fs('#ff3b5c', 4);
    text('ВЕС ×' + (1 + bl * 2).toFixed(1).replace('.', ','), 0, -40, 56, '#fff', { lw: 10 });
  });
  if (scared) {
    const hb = Math.max(0, Math.sin(t * 9)) ** 8;
    ctx.fillStyle = rg(540, 960, 300, 1200, ['rgba(0,0,0,0)', `rgba(120,0,30,${0.3 + hb * .35})`]); ctx.fillRect(0, 0, W, H);
    text('!', 760 + Math.sin(t * 50) * 3, 760, 140, '#ffd23f', { font: 'Russo', lw: 16 });
  }
  timeChip(t, '23:03', 0.93);
}

function sceneSlap(t) {
  const lt = t - 63;
  const shake = Math.exp(-lt * 6) * 30;
  save(() => {
    ctx.translate(Math.sin(t * 80) * shake, Math.cos(t * 70) * shake);
    ctx.fillStyle = lg(0, 0, 0, H, ['#2b2370', '#3e2f86']); ctx.fillRect(0, 0, W, H);
    rr(-100, 1060, 1300, 360, 180); fs('#f2c09b', 10);
    const hy = lerp(-200, 1180, eo(seg(lt, -0.1, 0.06)));
    hand(560, hy, 1.6, {});
    // ударные линии
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; ctx.beginPath(); ctx.moveTo(540 + Math.cos(a) * 420, 1100 + Math.sin(a) * 420); ctx.lineTo(540 + Math.cos(a) * 560, 1100 + Math.sin(a) * 560); st(14, '#fff'); }
  });
  ctx.fillStyle = `rgba(255,255,255,${Math.max(0, 1 - lt * 5)})`; ctx.fillRect(0, 0, W, H);
  // взрывное облако ХЛОП
  const b = back(seg(lt, 0.05, 0.35));
  save(() => {
    ctx.translate(540, 560); ctx.scale(b, b); ctx.rotate(-0.08);
    ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, rr2 = i % 2 ? 230 : 330; ctx.lineTo(Math.cos(a) * rr2 * 1.3, Math.sin(a) * rr2); } ctx.closePath(); fs('#ffd23f', 12);
    text('ХЛОП!', 0, 10, 170, '#ff3b5c', { font: 'Russo', lw: 22 });
  });
}

function sceneMiss(t) {
  const lt = t - 65.5;
  bedroom(t);
  const awake = lt > 1.2;
  sleeper(560, 1150, 1.05, t, { awake, dot: clamp(lt * 2), noZ: true });
  // рука поднимается
  if (lt < 1.2) hand(700, lerp(1100, 200, eo(seg(lt, 0, 1.0))), 1.4, {});
  if (awake) badge(330, 760, 80, '?!', '#ff3b5c', seg(lt, 1.2, 1.5));
  // комар улетает с полным брюшком
  const p = seg(lt, 0.4, 5.9);
  const mx = lerp(620, 860, p) + Math.sin(lt * 2.2) * 120, my = lerp(820, 380, p) + Math.cos(lt * 3) * 50;
  for (let i = 1; i < 12; i++) { const q = lt - i * 0.12; if (q < 0.4) break; const pp = seg(q, 0.4, 5.9); circ(lerp(620, 860, pp) + Math.sin(q * 2.2) * 120, lerp(820, 380, pp) + Math.cos(q * 3) * 50 + 40, 6); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fill(); }
  mosquito(mx, my, 0.85, { t, fly: 1, female: true, bloat: 1, grin: true, look: [6, 0] });
  timeChip(t, '23:04', 0.94);
}

function sceneEggs(t) {
  const lt = t - 71.4;
  dawnScene(t, {
    sunUp: 0.4, inside: () => {
      const n = Math.floor(clamp((lt - 1.6) / 2.6) * 60);
      for (let i = 0; i < n; i++) { const a = i * 2.4, rr2 = Math.sqrt(i) * 14; ell(560 + Math.cos(a) * rr2 * 1.8, 1400 + Math.sin(a) * rr2 * .6, 7, 11); fs('#2d2b48', 2); }
    }
  });
  mosquito(560, 1220 + Math.sin(t * 3) * 14, 1.1, { t, fly: 1, female: true, look: [2, 8] });
  for (let i = 0; i < 6; i++) { const k = ((lt - 1.4) * 1.4 + i / 6) % 1; if (lt < 1.4) break; ell(470, lerp(1260, 1390, k), 7, 11); fs('#2d2b48', 2); }
  if (lt > 2.2) badge(800, 1060, 58, '×200', '#7e5bef', seg(lt, 2.2, 2.5));
  // круговая стрелка
  if (lt > 3.6) save(() => {
    const b = back(seg(lt, 3.6, 3.9)); ctx.translate(540, 560); ctx.scale(b, b); ctx.rotate(lt * 2);
    ctx.beginPath(); ctx.arc(0, 0, 130, 0.3, TAU - 0.5); st(40); ctx.beginPath(); ctx.arc(0, 0, 130, 0.3, TAU - 0.5); st(24, '#ffd23f');
    save(() => { ctx.rotate(-0.5); ctx.translate(130, 0); ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(50, 0); ctx.lineTo(0, 60); ctx.closePath(); fs('#ffd23f', 8); });
  });
  timeChip(t, '+2 ДНЯ', 0.3);
}

function sceneOutro(t) {
  wheelBg(t);
  const R = wheelR2(t);
  const sp = Math.abs(wheelR2(t + 0.02) - R) / 0.02 / 10;
  drawWheel(t, R, { speed: sp, mystery: true });
  wheelTitle(t - 76.8, null);
  if (t > 79.45) { const b = back(seg(t, 79.45, 79.75)); save(() => { ctx.translate(540, 930); ctx.scale(b, b); circ(0, 0, 250); fs('#ff3b5c', 12); text('?', 0, 10, 300, '#fff', { font: 'Russo', lw: 24 }); }); }
}

const SCENES = [
  [0, 8.0, sceneWheel], [8.0, 16.0, scenePuddle], [16.0, 24.0, sceneWings], [24.0, 35.0, sceneFemale],
  [35.0, 45.5, sceneNight], [45.5, 56.4, sceneBedroom], [56.4, 63.0, sceneDrink], [63.0, 65.5, sceneSlap],
  [65.5, 71.4, sceneMiss], [71.4, 76.8, sceneEggs], [76.8, 80.01, sceneOutro],
];

window.renderFrame = function (t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  const sc = SCENES.find(s => t >= s[0] && t < s[1]) || SCENES[SCENES.length - 1];
  const lt = t - sc[0];
  // "пинок" камеры при смене сцены
  const punch = sc[0] > 0 ? 1 + 0.08 * (1 - eo(seg(lt, 0, 0.35))) : 1;
  ctx.save();
  ctx.translate(540, 960); ctx.scale(punch, punch); ctx.translate(-540, -960);
  sc[2](t);
  ctx.restore();
  // белая вспышка-переход
  if (sc[0] > 0 && lt < 0.15 && sc[2] !== sceneSlap) { ctx.fillStyle = `rgba(255,255,255,${0.6 * (1 - lt / 0.15)})`; ctx.fillRect(0, 0, W, H); }
  // переход в конце колеса: зум в комара
  if (t > 7.5 && t < 8.0) { const k = seg(t, 7.5, 8.0); circ(540, 900, k * 1300); ctx.fillStyle = `rgba(255,255,255,${k})`; ctx.fill(); }
  vignette(0.35);
  captions(t);
};
window.ready = document.fonts.load('700 50px Oswald').then(() => document.fonts.load('50px Russo'));
