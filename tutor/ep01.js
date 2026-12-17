// Обучалка №1 «Правило трёх хуков». Моушн-видео 1080×1920, кадр рисуется по времени t.
const W = 1080, H = 1920, PI = Math.PI, TAU = PI * 2;
const MAIN = document.getElementById('c');
const mctx = MAIN.getContext('2d');
function mk() { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }
const BUF_A = mk(), BUF_B = mk();
let ctx = mctx;

const C = { bg0: '#0c0a1d', bg1: '#1b1342', ink: '#120f26', lime: '#c6ff3d', coral: '#ff5a64', cyan: '#3fd8ff', violet: '#8a6bff', gold: '#ffcf3f', white: '#ffffff', skin: '#f6c7a1', skin2: '#e9a985' };
const OL = '#120f26';

// ---------- утилиты ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eo = x => 1 - Math.pow(1 - clamp(x), 3);
const eio = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = x => { x = clamp(x); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const elastic = x => { x = clamp(x); if (x === 0 || x === 1) return x; return Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * (2 * PI / 3)) + 1; };
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function st(lw = 8, col = OL) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
function fs(fill, lw = 8, col = OL) { ctx.fillStyle = fill; ctx.fill(); if (lw) st(lw, col); }
function ell(x, y, rx, ry, r = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), r, 0, TAU); }
function circ(x, y, r) { ell(x, y, r, r); }
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function save(fn) { ctx.save(); fn(); ctx.restore(); }
function lg(x0, y0, x1, y1, s) { const g = ctx.createLinearGradient(x0, y0, x1, y1); s.forEach((c, i) => g.addColorStop(i / (s.length - 1), c)); return g; }
function rg(x, y, r0, r1, s) { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); s.forEach((c, i) => g.addColorStop(i / (s.length - 1), c)); return g; }
function font(size, w = 900, f = 'Mont') { ctx.font = `${w} ${size}px ${f}`; }
function text(s, x, y, size, fill, o = {}) {
  ctx.save(); font(size, o.w || 900, o.f || 'Mont');
  ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
  if (o.rot) { ctx.translate(x, y); ctx.rotate(o.rot); x = 0; y = 0; }
  if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = size * .4; }
  if ((o.lw ?? 0) > 0) { ctx.lineWidth = o.lw; ctx.strokeStyle = o.stroke || OL; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); }
  ctx.fillStyle = fill; ctx.fillText(s, x, y); ctx.restore();
}
function tw(s, size, w = 900) { font(size, w); return ctx.measureText(s).width; }

// ---------- сценарий и тайминги ----------
const PH_TEXT = [
  'Почему твои видео застревают на трёхстах просмотрах?',
  'Ты снимаешь, стараешься, выкладываешь — а там триста. Иногда пятьсот. И всё.',
  'Знакомо? Тогда слушай.',
  'Триста просмотров — это не провал. Это тест.',
  'Тикток показал видео первым зрителям — и они ответили: не цепляет.',
  'Но проблема обычно не во всём видео. Чаще всего — в первых секундах.',
  'Поэтому я использую правило трёх хуков.',
  'Берёшь одну идею — и делаешь три разных начала. Первое — с вопросом. Второе — сразу с результатом. Третье — с чем-то странным в кадре.',
  'Выкладываешь их в разные дни.',
  'А потом открываешь аналитику. И смотришь не на просмотры, а на две цифры: среднее время просмотра и сколько людей досмотрели до конца.',
  'Где эти цифры выше — тот хук и работает. Его и забираешь во все следующие видео.',
  'Так ты перестаёшь гадать — и начинаешь проверять.',
  'Сохрани, чтобы попробовать. А в следующем видео покажу десять хуков, которые можно взять прямо сейчас.',
];
// примерные тайминги (заменяются реальными из озвучки: window.VOICE.phrases)
let P = [];
(function () {
  if (window.VOICE && window.VOICE.phrases) { P = window.VOICE.phrases.map((p, i) => ({ s: p[0], e: p[1], text: PH_TEXT[i], words: p[2] || null })); return; }
  let t = 0.35;
  PH_TEXT.forEach(s => { const d = s.length / 14 + 0.3; P.push({ s: t, e: t + d, text: s }); t += d + 0.45; });
})();
const DUR = Math.ceil((P[P.length - 1].e + 1.8) * 30) / 30;

// время слова внутри фразы
function wt(i, word, nth = 0) {
  const p = P[i]; const low = p.text.toLowerCase();
  let idx = -1; for (let k = 0; k <= nth; k++) idx = low.indexOf(word.toLowerCase(), idx + 1);
  if (idx < 0) idx = 0;
  if (p.words) { // реальные тайминги слов
    const before = low.slice(0, idx).split(/\s+/).filter(Boolean).length;
    const w = p.words[Math.min(before, p.words.length - 1)]; return w ? w[0] : p.s;
  }
  return p.s + (p.e - p.s) * (idx / p.text.length);
}
const pk = (t, i, word, d = 0.35, nth = 0) => seg(t, wt(i, word, nth), wt(i, word, nth) + d);

// рот персонажа
function talkAt(t) {
  if (window.VOICE && window.VOICE.env) { const i = Math.floor(t * 30); return clamp((window.VOICE.env[i] || 0) * 1.4); }
  const p = P.find(p => t >= p.s && t <= p.e); if (!p) return 0;
  return clamp(0.45 + 0.4 * Math.sin(t * 23) * Math.sin(t * 7.3 + 1) + 0.2 * Math.sin(t * 41));
}

// ---------- фон ----------
function bg(t, acc = C.violet, acc2 = C.cyan) {
  ctx.fillStyle = lg(0, 0, 0, H, [C.bg0, C.bg1, C.bg0]); ctx.fillRect(0, 0, W, H);
  save(() => {
    ctx.globalAlpha = 0.55;
    const b = [[300 + Math.sin(t * .4) * 160, 500 + Math.cos(t * .3) * 120, 560, acc], [820 + Math.cos(t * .35) * 140, 1350 + Math.sin(t * .45) * 160, 620, acc2], [540, 960 + Math.sin(t * .2) * 200, 420, acc]];
    b.forEach(([x, y, r, c]) => { ctx.fillStyle = rg(x, y, 0, r, [c + '55', c + '00']); ctx.fillRect(0, 0, W, H); });
  });
  // сетка точек
  ctx.fillStyle = 'rgba(255,255,255,.07)';
  for (let y = 40; y < H; y += 60) for (let x = 30 + ((y / 60) % 2) * 30; x < W; x += 60) { ctx.fillRect(x, y + (t * 12) % 60 - 30, 3, 3); }
  // частицы
  const r = rng(9);
  for (let i = 0; i < 26; i++) {
    const x = r() * W, sp = 20 + r() * 50, y = (r() * H - t * sp) % H, sz = 2 + r() * 5;
    circ(x, y < 0 ? y + H : y, sz); ctx.fillStyle = `rgba(255,255,255,${0.15 + r() * .3})`; ctx.fill();
  }
}

// ---------- персонаж «Тим» ----------
// o: t, talk, expr(happy|sad|shock|smug|think|wow), armL/armR [плечо, локоть] (рад, 0 = вниз), itemR, look[x,y], blink, legs
function guy(x, y, s, o = {}) {
  const t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const breathe = Math.sin(t * 2.4) * 6;
  const bob = o.bob ?? 0;
  ctx.translate(0, bob);
  // ноги
  if (o.legs !== false) {
    [[-70, -1], [70, 1]].forEach(([lx, d]) => {
      rr(lx - 45, -270, 90, 230, 30); fs('#2b2550', 7);
      save(() => { ctx.translate(lx + d * 10, -30); ell(0, 0, 80, 40); fs('#ffffff', 7); ctx.beginPath(); ctx.moveTo(-70, 10); ctx.lineTo(80, 10); st(6, C.coral); });
    });
  }
  // тело (худи)
  save(() => {
    ctx.translate(0, breathe * .3);
    ctx.beginPath(); ctx.moveTo(-150, -600); ctx.quadraticCurveTo(-200, -420, -175, -250); ctx.lineTo(175, -250); ctx.quadraticCurveTo(200, -420, 150, -600); ctx.closePath(); fs(C.lime, 8);
    rr(-110, -400, 220, 90, 30); ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fill(); // карман
    ctx.beginPath(); ctx.moveTo(-40, -590); ctx.lineTo(-48, -470); ctx.moveTo(40, -590); ctx.lineTo(48, -470); st(6);
    circ(-48, -465, 8); fs('#fff', 5); circ(48, -465, 8); fs('#fff', 5);
    // логотип-молния на худи
    ctx.beginPath(); ctx.moveTo(10, -380); ctx.lineTo(-20, -330); ctx.lineTo(2, -330); ctx.lineTo(-10, -290); ctx.lineTo(28, -345); ctx.lineTo(6, -345); ctx.closePath(); fs(C.ink, 0);
  });
  // наушники на шее
  save(() => { ctx.translate(0, -610 + breathe * .3); ctx.beginPath(); ctx.arc(0, 0, 120, PI * .15, PI * .85); st(22); ctx.beginPath(); ctx.arc(0, 0, 120, PI * .15, PI * .85); st(12, '#2b2550'); [[-112, 40], [112, 40]].forEach(([a, b]) => { ell(a, b, 34, 44); fs(C.coral, 7); }); });
  // руки
  function arm(side, ang, el, item) {
    const sx = side * 165, sy = -560 + breathe * .3;
    const a1 = ang, a2 = ang + el;
    const ex = sx + Math.sin(a1) * 160 * side, ey = sy + Math.cos(a1) * 160;
    const hx = ex + Math.sin(a2) * 150 * side, hy = ey + Math.cos(a2) * 150;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); st(84); ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); st(68, C.lime);
    ctx.beginPath(); ctx.moveTo(lerp(ex, hx, .78), lerp(ey, hy, .78)); ctx.lineTo(lerp(ex, hx, .86), lerp(ey, hy, .86)); st(70, '#9fd22a');
    save(() => {
      ctx.translate(hx, hy); ctx.rotate(-a2 * side);
      if (item) items[item](side);
      circ(0, 12, 42); fs(C.skin, 7);
      ell(side * 34, -6, 16, 24, side * .4); fs(C.skin, 6);
      if (o.point && o.point === side) { rr(-12 + side * 4, -90, 26, 80, 13); fs(C.skin, 6); }
    });
  }
  const aL = o.armL || [0.25, 0.15], aR = o.armR || [0.25, 0.15];
  arm(-1, aL[0], aL[1], o.itemL);
  arm(1, aR[0], aR[1], o.itemR);
  // голова
  save(() => {
    ctx.translate(0, -780 + breathe * .5); ctx.rotate(o.tilt || 0);
    const e = o.expr || 'happy', talk = o.talk || 0;
    circ(-150, 10, 34); fs(C.skin, 7); circ(150, 10, 34); fs(C.skin, 7);
    circ(0, 0, 160); fs(C.skin, 8);
    // волосы из-под шапки
    ctx.fillStyle = '#3a2457';
    ctx.beginPath(); ctx.moveTo(-150, -40); ctx.lineTo(-120, 10); ctx.lineTo(-100, -50); ctx.lineTo(-70, -20); ctx.lineTo(-40, -70); ctx.lineTo(-150, -80); ctx.closePath(); ctx.fill(); st(6);
    ctx.beginPath(); ctx.moveTo(150, -40); ctx.lineTo(125, 5); ctx.lineTo(110, -55); ctx.lineTo(150, -80); ctx.closePath(); ctx.fill(); st(6);
    // шапка-бини
    ctx.beginPath(); ctx.arc(0, -48, 168, PI + .12, -0.12); ctx.closePath(); fs(C.coral, 8);
    rr(-176, -96, 352, 62, 28); fs('#ff7f86', 8);
    for (let i = -150; i <= 150; i += 30) { ctx.beginPath(); ctx.moveTo(i, -90); ctx.lineTo(i, -42); st(4, 'rgba(18,15,38,.25)'); }
    circ(0, -223 + Math.sin(t * 3) * 3, 36); fs('#ff7f86', 7);
    // глаза (тёмные овалы с бликом)
    const blink = o.blink ?? ((t % 3.7) < 0.12 ? 1 : 0);
    const lk = o.look || [0, 0];
    const big = e === 'shock' || e === 'wow';
    [-56, 56].forEach(ex => {
      const x0 = ex + lk[0] * 10, y0 = 22 + lk[1] * 10;
      if (blink) { ctx.beginPath(); ctx.moveTo(x0 - 22, y0); ctx.quadraticCurveTo(x0, y0 + 14, x0 + 22, y0); st(9); return; }
      if (big) { circ(x0, y0, 30); fs('#fff', 6); circ(x0, y0, 13); ctx.fillStyle = OL; ctx.fill(); return; }
      ell(x0, y0, 21, 29); ctx.fillStyle = OL; ctx.fill();
      circ(x0 + 7, y0 - 11, 8); ctx.fillStyle = '#fff'; ctx.fill(); circ(x0 - 6, y0 + 10, 4); ctx.fill();
    });
    // брови: короткие толстые дуги цвета волос
    const B = { happy: [0, 0], sad: [6, .45], shock: [-16, 0], smug: [0, -.3], think: [6, -.35], wow: [-14, .15] }[e] || [0, 0];
    [-1, 1].forEach(d => {
      const by = -26 + B[0] + (e === 'smug' && d === 1 ? -12 : 0);
      save(() => { ctx.translate(d * 58, by); ctx.rotate(d * B[1] * .8); ctx.beginPath(); ctx.moveTo(-26, 4); ctx.quadraticCurveTo(0, -10, 26, 4); st(15, '#3a2457'); });
    });
    // щёки
    ell(-100, 62, 26, 14); ctx.fillStyle = 'rgba(255,90,110,.35)'; ctx.fill(); ell(100, 62, 26, 14); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 48, 14, .3, PI - .3); st(6, '#c97f63');
    // рот
    save(() => {
      ctx.translate(0, 98);
      if (e === 'shock' || e === 'wow') { ell(0, 4, 26 + talk * 6, 32 + talk * 10); fs('#5a1630', 7); ell(0, 22, 14, 8); ctx.fillStyle = '#ff7f86'; ctx.fill(); return; }
      if (talk > 0.08) {
        const ow = e === 'sad' ? 40 : 56, oh = 8 + talk * 40;
        ctx.beginPath(); ctx.moveTo(-ow, -4); ctx.quadraticCurveTo(0, e === 'sad' ? -14 : 8, ow, -4); ctx.quadraticCurveTo(0, oh + 10, -ow, -4); fs('#5a1630', 7);
        save(() => { ctx.clip(); ell(0, oh, 30, 16); ctx.fillStyle = '#ff7f86'; ctx.fill(); rr(-30, -10, 60, 14, 4); ctx.fillStyle = '#fff'; ctx.fill(); });
        return;
      }
      if (e === 'sad') { ctx.beginPath(); ctx.arc(0, 30, 40, PI + .5, -.5); st(9); }
      else if (e === 'think') { ctx.beginPath(); ctx.moveTo(-30, 6); ctx.lineTo(26, -4); st(9); }
      else if (e === 'smug') { ctx.beginPath(); ctx.moveTo(-36, 0); ctx.quadraticCurveTo(10, 24, 46, -10); st(9); }
      else { ctx.beginPath(); ctx.moveTo(-50, -6); ctx.quadraticCurveTo(0, 50, 50, -6); ctx.closePath(); fs('#5a1630', 7); }
    });
    if (o.sweat) { const k = (t * .8) % 1; save(() => { ctx.globalAlpha = 1 - k; ctx.translate(150, -60 + k * 80); ctx.beginPath(); ctx.moveTo(0, -30); ctx.bezierCurveTo(22, 0, 22, 24, 0, 24); ctx.bezierCurveTo(-22, 24, -22, 0, 0, -30); fs(C.cyan, 6); }); }
  });
  ctx.restore();
}
const items = {
  phone: side => save(() => { ctx.rotate(side * -0.1); rr(-60, -150, 120, 210, 22); fs('#1d1838', 8); rr(-48, -136, 96, 176, 14); ctx.fillStyle = lg(0, -136, 0, 40, [C.violet, C.cyan]); ctx.fill(); circ(0, -20, 18); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill(); }),
  magnifier: side => save(() => { ctx.rotate(side * .3); rr(-14, -10, 28, 120, 12); fs('#5b3a1e', 7); ctx.translate(0, -90); circ(0, 0, 80); fs('rgba(160,240,255,.35)', 12); circ(0, 0, 80); st(14, '#d7dcf5'); circ(0, 0, 92); st(8); ell(-26, -26, 22, 12, -.7); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fill(); }),
  dice: side => save(() => { ctx.translate(0, -70); ctx.rotate(.3); rr(-58, -58, 116, 116, 24); fs('#fff', 8); [[-26, -26], [26, 26], [0, 0], [26, -26], [-26, 26]].forEach(([a, b]) => { circ(a, b, 11); ctx.fillStyle = C.coral; ctx.fill(); }); }),
};

// ---------- UI-элементы ----------
function phone(x, y, w, h, o, content) {
  save(() => {
    ctx.translate(x, y); ctx.rotate(o.rot || 0); const s = o.s ?? 1; ctx.scale(s, s);
    // тень и свечение
    save(() => { ctx.shadowColor = (o.glow || C.violet) + 'aa'; ctx.shadowBlur = 90; rr(-w / 2, -h / 2, w, h, 70); ctx.fillStyle = '#000'; ctx.fill(); });
    rr(-w / 2, -h / 2, w, h, 70); fs('#262046', 10);
    rr(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 64); st(4, 'rgba(255,255,255,.18)');
    rr(-w / 2 + 22, -h / 2 + 22, w - 44, h - 44, 52); ctx.fillStyle = '#0f0c22'; ctx.fill();
    save(() => { rr(-w / 2 + 22, -h / 2 + 22, w - 44, h - 44, 52); ctx.clip(); ctx.translate(-w / 2 + 22, -h / 2 + 22); content(w - 44, h - 44); });
    rr(-70, -h / 2 + 40, 140, 40, 20); ctx.fillStyle = '#000'; ctx.fill();
    // блик
    save(() => { rr(-w / 2 + 22, -h / 2 + 22, w - 44, h - 44, 52); ctx.clip(); ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(-w / 2 + 200, -h / 2); ctx.lineTo(-w / 2 - 200, h / 2); ctx.lineTo(-w / 2 - 400, h / 2); ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fill(); });
  });
}
function pill(x, y, label, bgc, fg = C.ink, size = 46, k = 1) {
  if (k <= 0) return; const b = back(k);
  save(() => { ctx.translate(x, y); ctx.scale(b, b); const w = tw(label, size) + size * 1.2; rr(-w / 2, -size * .78, w, size * 1.56, size * .78); fs(bgc, 7); text(label, 0, 3, size, fg); });
}
function chip(t, t0, label, col = C.lime) { // плашка-этап сверху
  const k = seg(t, t0, t0 + .4);
  save(() => { ctx.globalAlpha = k; ctx.translate(0, (1 - eo(k)) * -40); const w = tw(label, 40, 800) + 70; rr(540 - w / 2, 150, w, 76, 38); fs('rgba(18,15,38,.85)', 0); rr(540 - w / 2, 150, w, 76, 38); st(4, col); text(label, 540, 190, 40, col, { w: 800 }); });
}
function avatar(x, y, r, col, o = {}) {
  save(() => {
    ctx.translate(x, y);
    circ(0, 0, r); fs(col, 6);
    save(() => { circ(0, 0, r); ctx.clip(); circ(0, -r * .18, r * .38); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fill(); ell(0, r * .72, r * .62, r * .45); ctx.fill(); });
    circ(0, 0, r); st(6);
  });
}
function stamp(x, y, label, col, k, rot = -0.12, size = 120) {
  if (k <= 0) return; const sc = lerp(2.2, 1, eo(k));
  save(() => { ctx.globalAlpha = clamp(k * 3); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); const w = tw(label, size, 900) + 80; rr(-w / 2, -size * .75, w, size * 1.5, 24); st(14, col); text(label, 0, 6, size, col, { f: 'Russo', w: 400 }); });
}
function check(x, y, s, col = C.lime, k = 1) { if (k <= 0) return; save(() => { ctx.translate(x, y); ctx.scale(s * back(k), s * back(k)); circ(0, 0, 60); fs(col, 8); ctx.beginPath(); ctx.moveTo(-26, 2); ctx.lineTo(-6, 24); ctx.lineTo(30, -20); st(14); }); }
function cross(x, y, s, col = C.coral, k = 1) { if (k <= 0) return; save(() => { ctx.translate(x, y); ctx.scale(s * back(k), s * back(k)); circ(0, 0, 60); fs(col, 8); ctx.beginPath(); ctx.moveTo(-22, -22); ctx.lineTo(22, 22); ctx.moveTo(22, -22); ctx.lineTo(-22, 22); st(14); }); }
function playIcon(x, y, s, col) { ctx.beginPath(); ctx.moveTo(x - s * .4, y - s * .5); ctx.lineTo(x + s * .55, y); ctx.lineTo(x - s * .4, y + s * .5); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function confetti(t, t0, x0, y0, seed, n = 90) {
  const r = rng(seed), dt = t - t0; if (dt < 0 || dt > 3) return;
  const cols = [C.lime, C.coral, C.cyan, C.gold, C.violet, '#fff'];
  for (let i = 0; i < n; i++) {
    const vx = (r() - .5) * 1600, vy = -500 - r() * 1300, rot = r() * TAU, vr = (r() - .5) * 14, c = cols[i % 6], w = 14 + r() * 16;
    const x = x0 + vx * dt, y = y0 + vy * dt + 1400 * dt * dt; if (y > H + 40) continue;
    save(() => { ctx.translate(x, y); ctx.rotate(rot + vr * dt); ctx.scale(1, Math.cos(dt * 9 + i)); ctx.fillStyle = c; ctx.fillRect(-w / 2, -w / 4, w, w / 2); });
  }
}
function hook(x, y, s, col, sway) { // рыболовный крючок
  save(() => {
    ctx.translate(x, y); ctx.rotate(sway); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(0, -900); ctx.lineTo(0, -40); st(4, 'rgba(255,255,255,.5)');
    circ(0, -40, 14); st(9, col);
    ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(0, 80); ctx.arc(-40, 80, 40, 0, PI * .9); st(16); ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(0, 80); ctx.arc(-40, 80, 40, 0, PI * .9); st(9, col);
    ctx.beginPath(); ctx.moveTo(-79, 92); ctx.lineTo(-70, 60); ctx.lineTo(-92, 70); ctx.closePath(); fs(col, 5);
  });
}

// ---------- сцены ----------
// 0. 300 просмотров
function s0(t) {
  bg(t, C.coral, C.violet);
  const t0 = P[0].s;
  const k = eo(seg(t, t0 - .2, t0 + .5));
  const n = Math.round(300 * eo(seg(t, t0 + .1, t0 + 1.6)));
  phone(540, lerp(1300, 900, k), 640, 1260, { rot: Math.sin(t * .8) * .03 - (1 - k) * .2, glow: C.coral }, (w, h) => {
    ctx.fillStyle = lg(0, 0, 0, h, ['#1a1438', '#0f0c22']); ctx.fillRect(0, 0, w, h);
    text('Статистика видео', w / 2, 140, 34, 'rgba(255,255,255,.6)', { w: 600 });
    playIcon(150, 300, 90, '#fff');
    text(String(n), 380, 304, 150, '#fff', { align: 'center' });
    text('просмотров', w / 2, 400, 34, 'rgba(255,255,255,.55)', { w: 600 });
    // график
    const gk = seg(t, t0 + .2, t0 + 1.8);
    ctx.beginPath(); ctx.moveTo(60, 820); ctx.lineTo(w - 50, 820); st(3, 'rgba(255,255,255,.15)');
    save(() => { ctx.setLineDash([16, 14]); ctx.beginPath(); ctx.moveTo(60, 600); ctx.lineTo(w - 50, 600); st(4, C.coral + 'aa'); });
    text('ПОТОЛОК', w - 130, 570, 28, C.coral, { w: 800 });
    ctx.beginPath(); const pts = [[60, 800], [150, 760], [230, 650], [290, 605], [380, 600], [470, 603], [w - 50, 601]];
    const total = pts.length - 1, upto = gk * total;
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i <= Math.floor(upto); i++) ctx.lineTo(pts[i][0], pts[i][1]);
    const fi = Math.floor(upto), fr = upto - fi; if (fi < total) ctx.lineTo(lerp(pts[fi][0], pts[fi + 1][0], fr), lerp(pts[fi][1], pts[fi + 1][1], fr));
    st(12, C.coral);
    // пустые кнопки
    rr(60, 900, w - 120, 110, 30); ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fill(); text('Лайки · 12   Комментарии · 1', w / 2, 955, 32, 'rgba(255,255,255,.5)', { w: 600 });
  });
  // всплывающие "глаза"
  const r = rng(4); for (let i = 0; i < 6; i++) { const kk = seg(t, t0 + .2 + i * .18, t0 + .6 + i * .18); if (kk <= 0) continue; const x = 120 + r() * 840, y = 300 + r() * 1100; save(() => { ctx.globalAlpha = 1 - seg(t, t0 + 1.6, t0 + 2.2); ctx.translate(x, y - kk * 60); ctx.scale(back(kk), back(kk)); rr(-70, -34, 140, 68, 34); fs('rgba(255,255,255,.12)', 0); text('+' + (10 + i * 7), 10, 2, 34, '#fff'); }); }
  stamp(540, 1460, 'ЗАСТРЯЛ', C.coral, seg(t, P[0].e - .6, P[0].e - .3), -.1, 110);
}

// 1. Снимаешь, стараешься, выкладываешь
function s1(t) {
  bg(t, C.violet, C.lime);
  const i = 1, sad = t > wt(i, 'и всё');
  const k1 = pk(t, i, 'снимаешь'), k2 = pk(t, i, 'стараешься'), k3 = pk(t, i, 'выкладываешь');
  const lift = k1 > 0 && t < wt(i, 'выкладываешь') + .5;
  guy(540, 1600, 1.0, { t, talk: talkAt(t), expr: sad ? 'sad' : (k2 > 0 && k3 === 0 ? 'think' : 'happy'), armR: lift ? [2.3, .9] : [.3, .2], itemR: 'phone', armL: sad ? [.05, .05] : [.5, .6], sweat: k2 > 0 && k3 === 0, look: lift ? [.5, -.6] : [0, 0] });
  const cards = [['🎥', 'СНИМАЕШЬ', C.cyan, k1, 330, 260], ['💦', 'СТАРАЕШЬСЯ', C.gold, k2, 750, 380], ['⬆', 'ВЫКЛАДЫВАЕШЬ', C.lime, k3, 360, 500]];
  cards.forEach(([ic, lb, col, k, x, y]) => {
    if (k <= 0 || t > wt(i, 'а там') + .2) return;
    save(() => { ctx.translate(x, y); ctx.scale(back(k), back(k)); ctx.rotate(Math.sin(t * 2 + x) * .04); const w = tw(lb, 40) + 130; rr(-w / 2, -48, w, 96, 48); fs(col, 7); circ(-w / 2 + 50, 0, 30); fs('#fff', 5); text(ic === '⬆' ? '↑' : ic === '🎥' ? '●' : '•', -w / 2 + 50, 2, 36, col); text(lb, 30, 3, 40, C.ink); });
  });
  // уведомления
  [['триста', '300', 0], ['пятьсот', '500', 1]].forEach(([w, n, j]) => {
    const k = pk(t, i, w, .4); if (k <= 0) return;
    const y = 230 + j * 160;
    save(() => {
      const away = sad ? eo(seg(t, wt(i, 'и всё'), wt(i, 'и всё') + .4)) : 0; ctx.translate(540 + (1 - eo(k)) * 900 - away * 1100, y);
      rr(-380, -70, 760, 140, 40); fs('rgba(30,24,64,.95)', 6, sad ? '#555' : C.coral);
      circ(-300, 0, 44); fs(C.coral, 0); playIcon(-296, 0, 46, '#fff');
      text('Твоё видео', -220, -22, 32, 'rgba(255,255,255,.6)', { align: 'left', w: 600 });
      text(n + ' просмотров', -220, 22, 46, '#fff', { align: 'left' });
    });
  });
  if (sad) { const k = seg(t, wt(i, 'и всё'), wt(i, 'и всё') + .4); save(() => { ctx.globalAlpha = k; ctx.translate(540, 330 - 40 * (1 - k)); for (let j = 0; j < 8; j++) { const yy = 70 + ((t * 300 + j * 40) % 140); ctx.beginPath(); ctx.moveTo(-120 + j * 34, yy); ctx.lineTo(-130 + j * 34, yy + 30); st(6, C.cyan); } ctx.beginPath(); ctx.arc(-80, 30, 70, PI, 0); ctx.arc(20, 0, 90, PI, 0); ctx.arc(110, 40, 60, PI, 0); ctx.closePath(); fs('#4b4675', 8); }); }
}

// 2. Знакомо? Тогда слушай.
function s2(t) {
  bg(t, C.cyan, C.violet);
  const i = 2; const lt = t - P[i].s;
  const k = eo(seg(t, P[i].s - .2, P[i].s + .3));
  const listen = t > wt(i, 'тогда');
  save(() => {
    ctx.translate(0, (1 - k) * 600);
    guy(540, 2350, 1.75, { t, talk: talkAt(t), expr: listen ? 'smug' : 'wow', armR: listen ? [2.6, .6] : [1.2, 1.8], point: listen ? 1 : 0, armL: [.4, .4], look: [0, .2], tilt: Math.sin(t * 1.5) * .04 });
  });
  text('ЗНАКОМО?', 540, 420, 150, C.white, { f: 'Russo', w: 400, glow: C.cyan, lw: 0 });
  if (listen) pill(540, 600, 'ТОГДА СЛУШАЙ 👂'.replace(' 👂', ''), C.lime, C.ink, 56, pk(t, i, 'тогда', .3));
  // вопросики
  const r = rng(12); for (let j = 0; j < 5; j++) { const side = j % 2 ? 1 : -1, x = 540 + side * (330 + r() * 150), y = 760 + r() * 420, kk = seg(lt, .1 + j * .08, .5 + j * .08); text('?', x, y - kk * 40, 90 + r() * 60, C.cyan, { f: 'Russo', w: 400, rot: (r() - .5) * .6, lw: 0 }); }
}

// 3. Не провал — тест
function s3(t) {
  bg(t, C.coral, C.lime);
  const i = 3;
  const kA = pk(t, i, 'это не', .4), kStrike = pk(t, i, 'провал', .35), kB = pk(t, i, 'тест', .3);
  save(() => {
    ctx.translate(540, 760); ctx.scale(back(kA), back(kA));
    text('300', 0, -230, 130, 'rgba(255,255,255,.35)', { f: 'Russo', w: 400 });
    text('ПРОВАЛ', 0, 0, 190, C.coral, { f: 'Russo', w: 400, lw: 0 });
    if (kStrike > 0) { ctx.beginPath(); ctx.moveTo(-340, 10); ctx.lineTo(-340 + 680 * eo(kStrike), -10); st(26, '#fff'); }
  });
  if (kB > 0) {
    const sh = Math.exp(-(t - wt(i, 'тест')) * 8) * 26;
    save(() => { ctx.translate(Math.sin(t * 90) * sh, 0); stamp(540, 1180, 'ЭТО ТЕСТ', C.lime, kB, -.08, 140); });
    confetti(t, wt(i, 'тест'), 540, 1180, 5, 50);
  }
  // мини-персонаж сбоку
  const kc = seg(t, P[i].s, P[i].s + .5);
  guy(lerp(1300, 930, eo(kc)), 1820, .5, { t, talk: talkAt(t), expr: kB > 0 ? 'smug' : 'happy', armL: [2.4, .4], point: -1, look: [-.6, -.3] });
}

// 4. Первые зрители — не цепляет
function s4(t) {
  bg(t, C.violet, C.coral);
  const i = 4; const cx = 540, cy = 900;
  const kShow = pk(t, i, 'показал', .8);
  const bad = pk(t, i, 'не цепляет', .4);
  // карточка видео
  save(() => { ctx.translate(cx, cy); const s = back(seg(t, P[i].s - .1, P[i].s + .3)); ctx.scale(s, s); rr(-120, -190, 240, 380, 30); fs(lg(0, -190, 0, 190, [C.violet, C.cyan]), 8); circ(0, 0, 50); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fill(); playIcon(6, 0, 50, C.violet); text('ТВОЁ ВИДЕО', 0, 240, 36, '#fff'); });
  // кольцо зрителей
  const N = 12;
  for (let j = 0; j < N; j++) {
    const a = j / N * TAU - PI / 2, R = 380;
    const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R * 1.15;
    const kk = seg(t, wt(i, 'первым') + j * .05, wt(i, 'первым') + j * .05 + .3);
    // линия-импульс
    if (kShow > 0) { ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 170, cy + Math.sin(a) * 200); ctx.lineTo(x, y); st(4, bad > 0 ? C.coral + '66' : 'rgba(255,255,255,.2)'); const q = (t * 1.2 + j / N) % 1; circ(lerp(cx + Math.cos(a) * 170, x, q), lerp(cy + Math.sin(a) * 200, y, q), 8); ctx.fillStyle = bad > 0 ? C.coral : C.lime; ctx.fill(); }
    if (kk <= 0) continue;
    const sw = bad > 0 ? seg(t, wt(i, 'не цепляет') + j * .04, wt(i, 'не цепляет') + j * .04 + .4) : 0;
    save(() => { ctx.translate(x, y - sw * 30); ctx.scale(back(kk), back(kk)); avatar(0, 0, 62, sw > 0 ? '#5a4c8a' : [C.cyan, C.gold, C.lime, C.coral][j % 4]); });
    if (sw > 0) save(() => { ctx.globalAlpha = 1 - seg(sw, .7, 1); ctx.translate(x + 60, y - 70 - sw * 60); ctx.beginPath(); ctx.moveTo(0, 30); ctx.lineTo(0, -30); ctx.moveTo(-16, -14); ctx.lineTo(0, -30); ctx.lineTo(16, -14); st(8, C.coral); });
  }
  pill(540, 1560, 'НЕ ЦЕПЛЯЕТ', C.coral, '#fff', 70, bad);
  if (bad > 0) cross(540, 900, 1.6, C.coral, pk(t, i, 'цепляет', .35));
  chip(t, P[i].s, 'ПЕРВЫЕ ЗРИТЕЛИ', C.cyan);
}

// 5. Первые секунды
function s5(t) {
  bg(t, C.lime, C.violet);
  const i = 5; const y0 = 900;
  const k = eo(seg(t, P[i].s - .2, P[i].s + .4));
  const hi = pk(t, i, 'первых', .4);
  const fw = 128, fx0 = 540 - 4 * fw;
  // плёнка
  save(() => {
    ctx.translate((1 - k) * 800, 0);
    rr(fx0 - 30, y0 - 140, fw * 8 + 60, 280, 30); fs('#1d1838', 8);
    for (let j = 0; j < 16; j++) { rr(fx0 - 10 + j * fw / 2 + 8, y0 - 128, 30, 22, 6); ctx.fillStyle = '#3a3366'; ctx.fill(); rr(fx0 - 10 + j * fw / 2 + 8, y0 + 106, 30, 22, 6); ctx.fill(); }
    for (let j = 0; j < 8; j++) {
      const x = fx0 + j * fw + 6; const first = j < 2;
      save(() => {
        ctx.globalAlpha = hi > 0 && !first ? lerp(1, .3, hi) : 1;
        rr(x, y0 - 92, fw - 12, 184, 14); fs(lg(0, y0 - 92, 0, y0 + 92, [['#6b56d6', '#2ea7d8', '#d65a7a', '#5ac08a'][j % 4], '#1d1838']), 5);
        circ(x + (fw - 12) / 2, y0 - 10, 30); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill(); ell(x + (fw - 12) / 2, y0 + 60, 44, 26); ctx.fill();
      });
    }
    // шкала времени
    for (let j = 0; j <= 8; j++) text(j * 2 + 'с', fx0 + j * fw, y0 + 190, 30, 'rgba(255,255,255,.5)', { w: 700 });
    // плейхед
    const ph = fx0 + ((t * 120) % (fw * 8));
    if (hi <= 0) { ctx.beginPath(); ctx.moveTo(ph, y0 - 170); ctx.lineTo(ph, y0 + 170); st(8, C.coral); circ(ph, y0 - 170, 14); fs(C.coral, 0); }
    if (hi > 0) {
      const pul = 1 + Math.sin(t * 10) * .03;
      save(() => { ctx.translate(fx0 + fw, y0); ctx.scale(pul, pul); rr(-fw - 18, -160, fw * 2 + 24, 320, 26); st(14, C.lime); });
      // лупа
      save(() => { const kk = back(hi); ctx.translate(fx0 + fw, y0 - 470); ctx.scale(kk, kk); circ(0, 0, 200); fs('rgba(18,15,38,.92)', 14, C.lime); text('0–2', 0, -30, 130, C.lime, { f: 'Russo', w: 400 }); text('СЕКУНДЫ', 0, 70, 50, '#fff'); ctx.beginPath(); ctx.moveTo(0, 200); ctx.lineTo(0, 300); st(10, C.lime); });
    }
  });
  if (hi > 0) pill(540, 1320, 'ЗДЕСЬ РЕШАЕТСЯ ВСЁ', C.lime, C.ink, 56, seg(t, wt(i, 'секундах'), wt(i, 'секундах') + .3));
}

// 6. Правило трёх хуков (титр)
function s6(t) {
  bg(t, C.lime, C.cyan);
  const i = 6; const t0 = P[i].s;
  // крючки сверху
  [[300, C.cyan, 0], [540, C.lime, 1], [780, C.coral, 2]].forEach(([x, col, j]) => { const k = eo(seg(t, t0 + j * .12, t0 + .6 + j * .12)); hook(x, lerp(-300, 480 + (j === 1 ? 60 : 0), k), 1.1, col, Math.sin(t * 2 + j) * .08); });
  const kT = pk(t, i, 'правило', .5);
  save(() => {
    ctx.translate(540, 1000); const s = elastic(kT); ctx.scale(s, s);
    text('ПРАВИЛО', 0, -150, 90, '#fff', { w: 800 });
    save(() => { ctx.scale(Math.cos(Math.max(0, 1 - seg(t, wt(i, 'трёх'), wt(i, 'трёх') + .6)) * PI * 2), 1); text('3', -340, 60, 300, C.lime, { f: 'Russo', w: 400, glow: C.lime }); });
    text('ХУКОВ', 130, 60, 200, '#fff', { f: 'Russo', w: 400 });
  });
  const kc = seg(t, t0 + .3, t0 + .8);
  guy(lerp(-300, 230, eo(kc)), 1880, .62, { t, talk: talkAt(t), expr: 'smug', armR: [2.5, .3], point: 1, look: [.6, -.5] });
}

// 7. Три начала
function s7(t) {
  bg(t, C.violet, C.gold);
  const i = 7;
  chip(t, P[i].s, 'ШАГ 1 · ТРИ НАЧАЛА', C.lime);
  // лампочка
  const kb = pk(t, i, 'одну идею', .4);
  save(() => {
    ctx.translate(540, 420); ctx.scale(back(kb), back(kb));
    circ(0, 0, 150); ctx.fillStyle = rg(0, 0, 10, 150, ['rgba(255,207,63,.6)', 'rgba(255,207,63,0)']); ctx.fill();
    circ(0, -10, 80); fs(C.gold, 8); rr(-40, 66, 80, 50, 12); fs('#d7dcf5', 7); ctx.beginPath(); ctx.moveTo(-20, 20); ctx.lineTo(0, -10); ctx.lineTo(20, 20); st(7);
    for (let j = 0; j < 8; j++) { const a = j / 8 * TAU + t; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 110, Math.sin(a) * 110 - 10); ctx.lineTo(Math.cos(a) * 135, Math.sin(a) * 135 - 10); st(8, C.gold); }
  });
  const kBr = pk(t, i, 'три разных', .6);
  const cards = [
    ['A', 'ВОПРОС', C.cyan, pk(t, i, 'первое', .45), 200],
    ['B', 'РЕЗУЛЬТАТ', C.lime, pk(t, i, 'второе', .45), 540],
    ['C', 'СТРАННОЕ', C.coral, pk(t, i, 'третье', .45), 880]];
  cards.forEach(([L, lb, col, k, x], j) => {
    if (kBr > 0) { ctx.beginPath(); ctx.moveTo(540, 540); ctx.bezierCurveTo(540, 700, x, 640, x, lerp(540, 800, eo(kBr))); st(8, col + 'aa'); }
    if (k <= 0) return;
    save(() => {
      ctx.translate(x, 1080 + Math.sin(t * 2 + j) * 10); ctx.scale(back(k), back(k)); ctx.rotate((j - 1) * .05);
      rr(-150, -270, 300, 540, 34); fs('#1d1838', 8); rr(-150, -270, 300, 540, 34); st(6, col);
      rr(-150, -270, 300, 90, [34, 34, 0, 0]); fs(col, 0); text(L, 0, -224, 60, C.ink, { f: 'Russo', w: 400 });
      save(() => {
        rr(-120, -160, 240, 340, 20); ctx.fillStyle = '#0f0c22'; ctx.fill(); ctx.clip();
        if (j === 0) { text('?', 0, -20, 220, C.cyan, { f: 'Russo', w: 400 }); text('А ТЫ ЗНАЛ...', 0, 130, 30, '#fff'); }
        if (j === 1) { text('1 000 000', 0, -30, 54, C.lime, { f: 'Russo', w: 400 }); playIcon(0, 50, 60, '#fff'); text('ВОТ КАК', 0, 130, 32, '#fff'); }
        if (j === 2) { // гигантский глаз
          ell(0, 0, 100, 70); fs('#fff', 6); const lx = Math.sin(t * 3) * 30; circ(lx, 0, 36); ctx.fillStyle = C.coral; ctx.fill(); circ(lx, 0, 18); ctx.fillStyle = OL; ctx.fill(); text('???', 0, 130, 40, C.coral);
        }
      });
      text(lb, 0, 330, 44, col);
    });
  });
}

// 8. Разные дни (календарь)
function s8(t) {
  bg(t, C.cyan, C.lime);
  const i = 8; const t0 = P[i].s;
  chip(t, t0, 'ШАГ 2 · РАЗНЫЕ ДНИ', C.cyan);
  const k = back(seg(t, t0 - .2, t0 + .3));
  const days = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'];
  save(() => {
    ctx.translate(540, 900); ctx.scale(k, k);
    rr(-460, -420, 920, 840, 50); fs('#1d1838', 8);
    rr(-460, -420, 920, 130, [50, 50, 0, 0]); fs(C.coral, 0); text('ДЕКАБРЬ', 0, -355, 60, '#fff', { f: 'Russo', w: 400 });
    [-300, 300].forEach(x => { rr(x - 16, -460, 32, 90, 16); fs('#d7dcf5', 6); });
    days.forEach((d, j) => text(d, -390 + j * 130, -240, 32, 'rgba(255,255,255,.5)', { w: 700 }));
    for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const n = r * 7 + c + 1; rr(-445 + c * 130, -190 + r * 145, 110, 120, 20); ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fill(); text(String(n), -390 + c * 130, -170 + r * 145, 28, 'rgba(255,255,255,.55)', { w: 700 }); }
    const marks = [[1, 0, 'A', C.cyan], [1, 2, 'B', C.lime], [1, 4, 'C', C.coral]];
    marks.forEach(([r, c, L, col], j) => {
      const kk = seg(t, t0 + .3 + j * .35, t0 + .75 + j * .35); if (kk <= 0) return;
      const tx = -390 + c * 130, ty = -120 + r * 145;
      const fx = lerp(-200 + j * 200, tx, eo(kk)), fy = lerp(700, ty, eo(kk)) - Math.sin(kk * PI) * 200;
      save(() => { ctx.translate(fx, fy); ctx.rotate((1 - kk) * 2); rr(-48, -52, 96, 104, 20); fs(col, 6); text(L, 0, 4, 60, C.ink, { f: 'Russo', w: 400 }); });
    });
  });
}

// 9. Аналитика
function s9(t) {
  bg(t, C.lime, C.violet);
  const i = 9; const t0 = P[i].s;
  chip(t, t0, 'ШАГ 3 · АНАЛИТИКА', C.lime);
  const k = eo(seg(t, t0 - .2, t0 + .4));
  const kViews = pk(t, i, 'не на просмотры', .4);
  const kM1 = pk(t, i, 'среднее', .4), kM2 = pk(t, i, 'досмотрели', .4);
  phone(470, lerp(1500, 960, k), 620, 1200, { rot: -.04, glow: C.lime }, (w, h) => {
    ctx.fillStyle = '#120e2a'; ctx.fillRect(0, 0, w, h);
    text('Аналитика видео', w / 2, 140, 38, '#fff', { w: 800 });
    // просмотры
    save(() => { ctx.globalAlpha = lerp(1, .35, kViews); rr(40, 210, w - 80, 170, 28); fs('rgba(255,255,255,.07)', 0); text('Просмотры', 80, 265, 32, 'rgba(255,255,255,.6)', { align: 'left', w: 600 }); text('312', 80, 325, 64, '#fff', { align: 'left' }); });
    if (kViews > 0) { ctx.beginPath(); ctx.moveTo(60, 300); ctx.lineTo(60 + (w - 120) * eo(kViews), 290); st(10, C.coral); }
    const tiles = [['Среднее время', 'просмотра', '0:03', kM1, 430], ['Досмотрели', 'до конца', '8%', kM2, 700]];
    tiles.forEach(([a, b, v, kk, y]) => {
      rr(40, y, w - 80, 230, 28); fs('rgba(255,255,255,.07)', 0);
      if (kk > 0) { rr(40, y, w - 80, 230, 28); st(10 * eo(kk), C.lime); }
      text(a, 80, y + 55, 32, 'rgba(255,255,255,.75)', { align: 'left', w: 600 }); text(b, 80, y + 95, 32, 'rgba(255,255,255,.75)', { align: 'left', w: 600 });
      text(v, 80, y + 170, 76, kk > 0 ? C.lime : '#fff', { align: 'left' });
    });
    // мини-график удержания
    ctx.beginPath(); ctx.moveTo(60, 1000); for (let x = 0; x <= w - 120; x += 10) { const q = x / (w - 120); ctx.lineTo(60 + x, 990 - 120 * Math.exp(-q * 4)); } st(6, C.cyan);
  });
  const kc = seg(t, t0 + .2, t0 + .7);
  guy(lerp(1400, 880, eo(kc)), 1900, .7, { t, talk: talkAt(t), expr: 'think', armL: [2.0, 1.2], itemL: 'magnifier', armR: [.3, .9], look: [-.8, -.2] });
  [['1', kM1, 160, 700], ['2', kM2, 160, 960]].forEach(([n, kk, x, y]) => { if (kk > 0) save(() => { ctx.translate(x, y); ctx.scale(back(kk), back(kk)); circ(0, 0, 50); fs(C.lime, 7); text(n, 0, 4, 56, C.ink, { f: 'Russo', w: 400 }); }); });
}

// 10. Победитель
function s10(t) {
  bg(t, C.gold, C.lime);
  const i = 10; const t0 = P[i].s;
  chip(t, t0, 'ИТОГ', C.gold);
  const bars = [['A', C.cyan, .38], ['B', C.lime, .95], ['C', C.coral, .55]];
  const grow = eo(seg(t, t0, t0 + 1.6));
  const base = 1120;
  bars.forEach(([L, col, v], j) => {
    const x = 300 + j * 240, h = 640 * v * grow;
    rr(x - 80, base - h, 160, h, 24); fs(col, 8);
    text(L, x, base + 70, 70, '#fff', { f: 'Russo', w: 400 });
    if (grow > .2) text(Math.round(v * 100 * grow / 3) + '%', x, base - h - 50, 44, '#fff');
  });
  ctx.beginPath(); ctx.moveTo(150, base); ctx.lineTo(930, base); st(6, 'rgba(255,255,255,.3)');
  const kw = pk(t, i, 'работает', .5);
  if (kw > 0) {
    const h = 640 * .95;
    save(() => { ctx.translate(540, lerp(base - h - 400, base - h - 140, eo(kw))); ctx.rotate(Math.sin(t * 3) * .06); ctx.beginPath(); ctx.moveTo(-90, 40); ctx.lineTo(-100, -50); ctx.lineTo(-45, -5); ctx.lineTo(0, -70); ctx.lineTo(45, -5); ctx.lineTo(100, -50); ctx.lineTo(90, 40); ctx.closePath(); fs(C.gold, 8); circ(0, -70, 12); fs('#fff', 5); });
    pill(540, 300, 'ПОБЕДИТЕЛЬ', C.lime, C.ink, 60, kw);
    confetti(t, wt(i, 'работает'), 540, 500, 8, 80);
  }
  // будущие видео со штампом B
  const kf = pk(t, i, 'забираешь', .3);
  if (kf > 0) for (let j = 0; j < 5; j++) {
    const kk = seg(t, wt(i, 'забираешь') + j * .14, wt(i, 'забираешь') + j * .14 + .35); if (kk <= 0) continue;
    const x = 160 + j * 190, y = 1420;
    save(() => { ctx.translate(x, y); ctx.scale(back(kk), back(kk)); rr(-75, -110, 150, 220, 20); fs('#1d1838', 6); playIcon(4, -10, 40, 'rgba(255,255,255,.6)'); circ(44, 74, 30); fs(C.lime, 5); text('B', 44, 77, 34, C.ink, { f: 'Russo', w: 400 }); });
  }
}

// 11. Гадать → проверять
function s11(t) {
  const i = 11; const tc = wt(i, 'начинаешь');
  const split = eo(seg(t, tc - .1, tc + .4));
  // левая половина: гадать
  ctx.fillStyle = lg(0, 0, W, H, ['#3a0f22', '#1a0c1f']); ctx.fillRect(0, 0, W, H);
  save(() => {
    ctx.beginPath(); ctx.rect(lerp(W, W / 2, split), 0, W, H); ctx.clip();
    ctx.fillStyle = lg(0, 0, W, H, ['#1d3a0f', '#0f2a12']); ctx.fillRect(0, 0, W, H);
  });
  const leftCx = lerp(540, 270, split);
  guy(leftCx, 1500, lerp(.95, .6, split), { t, talk: split < .5 ? talkAt(t) : 0, expr: 'think', armR: [2.2, .8], itemR: 'dice', armL: [.3, .3], look: [.3, -.5] });
  text('ГАДАТЬ', leftCx, 380, lerp(150, 100, split), C.coral, { f: 'Russo', w: 400 });
  cross(leftCx, 560, 1.1, C.coral, pk(t, i, 'гадать', .35, 0) * (t > wt(i, 'гадать') + .2 ? 1 : 0));
  if (split > 0) {
    save(() => {
      ctx.beginPath(); ctx.rect(W / 2, 0, W / 2, H); ctx.clip();
      const x = lerp(1300, 810, split);
      guy(x, 1500, .6, { t, talk: talkAt(t), expr: 'smug', armR: [2.0, 1.0], itemR: 'magnifier', armL: [.3, .3], look: [-.3, -.5] });
      text('ПРОВЕРЯТЬ', x, 380, 82, C.lime, { f: 'Russo', w: 400 });
      check(x, 560, 1.1, C.lime, pk(t, i, 'проверять', .35));
    });
    ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); st(10, '#fff');
    save(() => { ctx.translate(540, 1000); ctx.scale(back(split), back(split)); circ(0, 0, 70); fs('#fff', 8); text('→', 0, 4, 80, C.ink); });
  }
}

// 12. Сохрани + 10 хуков
function s12(t) {
  bg(t, C.lime, C.coral);
  const i = 12;
  const kS = pk(t, i, 'сохрани', .5);
  const tN = wt(i, 'в следующем');
  const out = eo(seg(t, tN - .2, tN + .3));
  save(() => {
    ctx.translate(540, lerp(760, 360, out)); const s = elastic(kS) * lerp(1, .55, out); ctx.scale(s, s);
    circ(0, 0, 240); ctx.fillStyle = rg(0, 0, 20, 240, [C.lime + '66', C.lime + '00']); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-110, -150); ctx.lineTo(110, -150); ctx.lineTo(110, 170); ctx.lineTo(0, 80); ctx.lineTo(-110, 170); ctx.closePath(); fs(C.lime, 12);
    text('СОХРАНИ', 0, 300, 100, '#fff', { f: 'Russo', w: 400 });
  });
  if (out > 0) {
    const kk = back(seg(t, tN, tN + .5));
    save(() => {
      ctx.translate(540, 1150); ctx.scale(kk, kk); ctx.rotate(-.03);
      rr(-400, -330, 800, 660, 50); fs('#1d1838', 10); rr(-400, -330, 800, 660, 50); st(8, C.coral);
      text('СЛЕДУЮЩЕЕ ВИДЕО', 0, -260, 40, C.coral, { w: 800 });
      text('10 ХУКОВ', 0, -160, 130, '#fff', { f: 'Russo', w: 400 });
      for (let j = 0; j < 4; j++) { rr(-320, -60 + j * 90, 640, 64, 20); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fill(); text(String(j + 1), -280, -27 + j * 90, 36, C.lime); rr(-230, -42 + j * 90, 380 - j * 40, 28, 14); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill(); }
      // замок
      save(() => { ctx.translate(300, 200); ctx.beginPath(); ctx.arc(0, -30, 40, PI, 0); st(16, C.gold); rr(-60, -30, 120, 100, 18); fs(C.gold, 8); circ(0, 15, 12); ctx.fillStyle = OL; ctx.fill(); });
    });
    confetti(t, tN + .2, 540, 900, 11, 70);
  }
  const kc = seg(t, P[i].s + .3, P[i].s + .8);
  guy(lerp(-260, 170, eo(kc)), 1900, .55, { t, talk: talkAt(t), expr: 'happy', armR: [2.6 + Math.sin(t * 8) * .25, .4], armL: [.3, .3], look: [.5, -.3] });
}

// ---------- монтаж ----------
const SC = [s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12];
const TRANS = ['slab', 'iris', 'zoom', 'glitch', 'push', 'slab', 'zoom', 'iris', 'push', 'glitch', 'slab', 'iris'];
const START = SC.map((_, i) => i === 0 ? 0 : P[i].s - 0.2);
const TD = 0.42;
function sceneAt(t) { let i = 0; for (let k = 0; k < START.length; k++) if (t >= START[k]) i = k; return i; }
function drawTo(buf, i, t) { ctx = buf.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.save(); SC[i](t); ctx.restore(); }

function composite(i, t) {
  const p = eio(seg(t, START[i], START[i] + TD));
  const type = TRANS[(i - 1) % TRANS.length];
  ctx = mctx; ctx.setTransform(1, 0, 0, 1, 0, 0);
  const A = BUF_A, B = BUF_B;
  if (type === 'slab') {
    ctx.drawImage(A, 0, 0);
    const x = lerp(-W * 1.3, W * .1, p);
    save(() => { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + W * 1.4, 0); ctx.lineTo(x + W * 1.0, H); ctx.lineTo(x - 400, H); ctx.closePath(); ctx.clip(); ctx.drawImage(B, 0, 0); });
    ctx.beginPath(); ctx.moveTo(x + W * 1.4, 0); ctx.lineTo(x + W * 1.0, H); st(36, C.lime);
  } else if (type === 'iris') {
    ctx.drawImage(A, 0, 0);
    const R = p * 1200; save(() => { circ(540, 960, R); ctx.clip(); ctx.drawImage(B, 0, 0); }); circ(540, 960, R); st(30, C.coral);
  } else if (type === 'zoom') {
    save(() => { ctx.globalAlpha = 1 - p; ctx.translate(540, 960); ctx.scale(1 + p * .8, 1 + p * .8); ctx.drawImage(A, -540, -960); });
    save(() => { ctx.globalAlpha = p; ctx.translate(540, 960); ctx.scale(.7 + .3 * p, .7 + .3 * p); ctx.drawImage(B, -540, -960); });
  } else if (type === 'push') {
    ctx.drawImage(A, 0, -H * p); ctx.drawImage(B, 0, H * (1 - p));
    ctx.fillStyle = C.lime; ctx.fillRect(0, H * (1 - p) - 14, W, 14);
  } else { // glitch
    const r = rng(Math.floor(t * 60)); const n = 24, sh = H / n;
    for (let j = 0; j < n; j++) { const useB = r() < p; const off = (r() - .5) * 160 * Math.sin(p * PI); ctx.drawImage(useB ? B : A, 0, j * sh, W, sh, off, j * sh, W, sh); }
    if (p > .1 && p < .9) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .25 * Math.sin(p * PI); ctx.drawImage(B, 14, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  }
}

// субтитры: слова появляются по одному
const HL = { 'ТРЁХСТАХ': C.coral, 'ТРИСТА': C.coral, 'ПЯТЬСОТ': C.coral, 'ВСЁ.': C.coral, 'ЗНАКОМО?': C.cyan, 'ПРОВАЛ.': C.coral, 'ТЕСТ.': C.lime, 'ЦЕПЛЯЕТ.': C.coral, 'ПЕРВЫХ': C.lime, 'СЕКУНДАХ.': C.lime, 'ТРЁХ': C.lime, 'ХУКОВ.': C.lime, 'ОДНУ': C.gold, 'ИДЕЮ': C.gold, 'ТРИ': C.lime, 'ВОПРОСОМ.': C.cyan, 'РЕЗУЛЬТАТОМ.': C.lime, 'СТРАННЫМ': C.coral, 'РАЗНЫЕ': C.cyan, 'ДНИ.': C.cyan, 'АНАЛИТИКУ.': C.lime, 'ДВЕ': C.lime, 'ЦИФРЫ:': C.lime, 'СРЕДНЕЕ': C.lime, 'ДОСМОТРЕЛИ': C.lime, 'ВЫШЕ': C.gold, 'РАБОТАЕТ.': C.lime, 'ГАДАТЬ': C.coral, 'ПРОВЕРЯТЬ.': C.lime, 'СОХРАНИ,': C.lime, 'ДЕСЯТЬ': C.gold, 'ХУКОВ,': C.gold };
function chunksOf(i) {
  const p = P[i]; const words = p.text.toUpperCase().split(/\s+/).filter(w => w !== '—');
  // время каждого слова
  let times;
  if (p.words) times = p.words.map(w => w[0]);
  else { let acc = 0; const total = words.reduce((m, w) => m + w.length + 1, 0); times = words.map(w => { const tt = p.s + (p.e - p.s) * acc / total; acc += w.length + 1; return tt; }); }
  const out = []; let cur = []; let len = 0;
  words.forEach((w, k) => { if (cur.length && (len + w.length > 20 || cur.length >= 3)) { out.push(cur); cur = []; len = 0; } cur.push([w, times[k] ?? p.s]); len += w.length + 1; if (/[.?!:,]$/.test(w) && len > 8) { out.push(cur); cur = []; len = 0; } });
  if (cur.length) out.push(cur); return out;
}
const CHUNKS = P.map((_, i) => chunksOf(i));
function captions(t) {
  let ch = null, endT = 0;
  for (let i = 0; i < P.length; i++) {
    const cs = CHUNKS[i];
    for (let k = 0; k < cs.length; k++) { const s0 = cs[k][0][1] - .05; const e0 = k + 1 < cs.length ? cs[k + 1][0][1] - .05 : P[i].e + .35; if (t >= s0 && t < e0) { ch = cs[k]; endT = e0; } }
  }
  if (!ch) return;
  const size = 82; font(size, 900);
  const sp = tw(' ', size);
  const widths = ch.map(([w]) => tw(w, size));
  let total = widths.reduce((a, b) => a + b, 0) + sp * (ch.length - 1);
  const scale = total > 980 ? 980 / total : 1;
  let x = 540 - total * scale / 2;
  save(() => {
    ctx.translate(0, 1700);
    ch.forEach(([w, wt0], k) => {
      const k1 = seg(t, wt0 - .05, wt0 + .12); if (k1 <= 0) { x += (widths[k] + sp) * scale; return; }
      const cx = x + widths[k] * scale / 2; const col = HL[w] || '#fff';
      save(() => {
        ctx.translate(cx, 0); const s = scale * (.6 + .4 * back(k1)); ctx.scale(s, s);
        if (HL[w]) { const pw = widths[k] + 30; rr(-pw / 2, -54, pw, 104, 22); ctx.fillStyle = col; ctx.globalAlpha = .18; ctx.fill(); ctx.globalAlpha = 1; }
        ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 6;
        text(w, 0, 0, size, col, { lw: 14, stroke: '#0b0818' });
      });
      x += (widths[k] + sp) * scale;
    });
  });
}

function progressBar(t) { ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(0, 0, W, 10); ctx.fillStyle = C.lime; ctx.fillRect(0, 0, W * t / DUR, 10); }

window.renderFrame = function (t) {
  const i = sceneAt(t);
  const inTrans = i > 0 && t < START[i] + TD;
  if (inTrans) { drawTo(BUF_A, i - 1, t); drawTo(BUF_B, i, t); composite(i, t); }
  else { drawTo(BUF_A, i, t); ctx = mctx; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(BUF_A, 0, 0); }
  ctx = mctx;
  // виньетка
  ctx.fillStyle = rg(540, 960, 600, 1300, ['rgba(0,0,0,0)', 'rgba(0,0,0,.45)']); ctx.fillRect(0, 0, W, H);
  captions(t);
  progressBar(t);
  // затемнение в самом конце
  if (t > DUR - .4) { ctx.fillStyle = `rgba(0,0,0,${seg(t, DUR - .4, DUR)})`; ctx.fillRect(0, 0, W, H); }
};
// события для звука
window.getCues = function () {
  const c = { dur: DUR, trans: START.slice(1), types: TRANS, pops: [], stamps: [], counters: [], whoosh: [], errors: [], wins: [], confetti: [] };
  c.counters.push([P[0].s + .1, P[0].s + 1.6]);
  c.stamps.push(P[0].e - .6, wt(3, 'тест'));
  ['снимаешь', 'стараешься', 'выкладываешь'].forEach(w => c.pops.push(wt(1, w)));
  ['триста', 'пятьсот'].forEach(w => c.whoosh.push(wt(1, w)));
  c.errors.push(wt(1, 'и всё'), wt(4, 'не цепляет'), wt(11, 'гадать') + .2);
  c.pops.push(wt(2, 'тогда'), wt(3, 'провал'), wt(5, 'первых'), wt(5, 'секундах'), wt(6, 'правило'), wt(6, 'трёх'));
  for (let j = 0; j < 12; j++) c.pops.push(wt(4, 'первым') + j * .05);
  ['одну идею', 'первое', 'второе', 'третье'].forEach(w => c.pops.push(wt(7, w)));
  [0, 1, 2].forEach(j => c.whoosh.push(P[8].s + .3 + j * .35));
  ['не на просмотры', 'среднее', 'досмотрели'].forEach(w => c.pops.push(wt(9, w)));
  c.counters.push([P[10].s, P[10].s + 1.6]);
  c.wins.push(wt(10, 'работает'), wt(11, 'проверять'));
  for (let j = 0; j < 5; j++) c.pops.push(wt(10, 'забираешь') + j * .14);
  c.wins.push(wt(12, 'сохрани'));
  c.whoosh.push(wt(12, 'в следующем'));
  c.confetti.push(wt(3, 'тест'), wt(10, 'работает'), wt(12, 'в следующем') + .2);
  return c;
};
window.ready = document.fonts.load('900 50px Mont').then(() => document.fonts.load('50px Russo'));
