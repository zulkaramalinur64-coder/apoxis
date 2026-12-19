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
  'Колесо болезней выбирает — и ты проживаешь её. Крутим!',
  'Амёба, которая ест мозг. Ты просто нырнул в тёплое озеро — и через несколько дней тебя может не стать.',
  'Жаркое лето. Ты прыгаешь с разбега в воду, и она резко бьёт тебе в нос. Ты смеёшься, выныриваешь и плывёшь дальше.',
  'Но вместе с водой в нос попала крошечная амёба. Она живёт в тёплой пресной воде: в озёрах, прудах и плохо очищенных бассейнах.',
  'Она не остаётся в носу. Она ползёт вверх по нерву, который отвечает за запах, — прямо в мозг. И начинает его есть.',
  'День пятый. Сильная головная боль. Температура. Тебя тошнит. Похоже на обычную простуду — и ты просто ложишься спать.',
  'День седьмой. Шея не гнётся. Ты путаешь слова, не узнаёшь близких, видишь то, чего нет. Мозг отекает и давит на череп.',
  'А потом — судороги и кома. Всё происходит так быстро, что врачи часто даже не успевают понять, что это.',
  'Из всех, кто заразился, выживают единицы. Больше девяноста семи процентов погибают.',
  'И вот самое странное: эту воду можно спокойно пить. Амёба убивает только тогда, когда попадает в нос.',
  'Поэтому в тёплых озёрах не ныряй с головой, держи голову над водой или зажимай нос. Ты бы стал купаться в таком озере? Какую болезнь крутим дальше? Пиши в комментариях.',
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
    const before = low.slice(0, idx).split(/\s+/).filter(w => w && w !== '—').length;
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
// свой телефон: металлическая рамка, толщина корпуса, кнопки, камера, статус-бар
function phone(x, y, w, h, o, content) {
  save(() => {
    ctx.translate(x, y); ctx.rotate(o.rot || 0); const s = o.s ?? 1; ctx.scale(s, s);
    const R = 92, ry = o.ry ?? Math.sin((o.t || 0) * .7) * .25; // поворот «в 3D»
    const th = 26 * ry; // толщина корпуса
    const acc = o.glow || C.violet;
    // мягкая тень на полу и цветное свечение
    save(() => { ctx.shadowColor = acc + 'cc'; ctx.shadowBlur = 120; rr(-w / 2, -h / 2, w, h, R); ctx.fillStyle = '#000'; ctx.fill(); });
    ell(0, h / 2 + 70, w * .45, 34); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill();
    // толщина
    rr(-w / 2 + th, -h / 2 + 4, w, h, R); ctx.fillStyle = lg(-w / 2, 0, w / 2, 0, ['#3b3f63', '#171a30']); ctx.fill();
    // кнопки
    const side = th >= 0 ? 1 : -1;
    [[-h * .28, 110], [-h * .12, 110], [-h * .38, 60]].forEach(([by, bh], k) => { rr(k < 2 ? -w / 2 - 12 : -w / 2 - 12, by, 16, bh, 8); fs('#6b7099', 0); });
    rr(w / 2 - 4, -h * .25, 16, 180, 8); fs('#6b7099', 0);
    // рамка-металл
    rr(-w / 2, -h / 2, w, h, R); ctx.fillStyle = lg(-w / 2, -h / 2, w / 2, h / 2, ['#c9cee8', '#6d7299', '#2b2e4a', '#8a90b8', '#e2e6ff']); ctx.fill();
    rr(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, R - 3); st(3, 'rgba(255,255,255,.55)');
    rr(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, R - 12); ctx.fillStyle = '#05040c'; ctx.fill();
    // экран
    const sx = -w / 2 + 26, sy = -h / 2 + 26, sw = w - 52, sh = h - 52;
    save(() => {
      rr(sx, sy, sw, sh, R - 26); ctx.clip(); ctx.translate(sx, sy);
      content(sw, sh);
      // статус-бар
      text('9:41', 90, 62, 34, '#fff', { w: 700 });
      save(() => { ctx.translate(sw - 160, 62); for (let k = 0; k < 4; k++) { rr(k * 12, 10 - k * 7, 8, 8 + k * 7, 2); ctx.fillStyle = '#fff'; ctx.fill(); }
        ctx.translate(70, 6); for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(0, 4, 6 + k * 8, -PI * .75, -PI * .25); st(4, '#fff'); }
        ctx.translate(32, -12); rr(0, 0, 46, 24, 7); st(3, 'rgba(255,255,255,.8)'); rr(4, 4, 32, 16, 4); ctx.fillStyle = C.lime; ctx.fill(); rr(48, 8, 4, 8, 2); ctx.fillStyle = '#fff'; ctx.fill(); });
      // полоска «домой»
      rr(sw / 2 - 90, sh - 30, 180, 10, 5); ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fill();
      // блик стекла
      ctx.beginPath(); ctx.moveTo(sw * (.1 + ry * .3), 0); ctx.lineTo(sw * (.45 + ry * .3), 0); ctx.lineTo(sw * (.05 + ry * .3), sh); ctx.lineTo(-sw * (.3 - ry * .3), sh); ctx.closePath();
      ctx.fillStyle = lg(0, 0, sw, 0, ['rgba(255,255,255,0)', 'rgba(255,255,255,.07)', 'rgba(255,255,255,0)']); ctx.fill();
    });
    // динамический остров с камерой
    rr(-95, sy + 22, 190, 52, 26); ctx.fillStyle = '#000'; ctx.fill();
    circ(58, sy + 48, 14); ctx.fillStyle = '#141a3a'; ctx.fill(); circ(58, sy + 48, 6); ctx.fillStyle = '#2b4fd8'; ctx.fill(); circ(61, sy + 45, 2.5); ctx.fillStyle = '#fff'; ctx.fill();
    // световой кант по краю
    rr(-w / 2, -h / 2, w, h, R); st(4, acc + '99');
  });
}
// крутящиеся цифры (одометр)
function odometer(x, y, v, size, col, digits = 3) {
  const dw = size * .66, total = dw * digits;
  save(() => {
    ctx.translate(x - total / 2, y);
    for (let p = 0; p < digits; p++) {
      const place = Math.pow(10, digits - 1 - p);
      let d = (v / place) % 10;
      // старшие разряды крутятся только когда младшие переходят через 9
      if (place > 1) { const low = v % place; const fr = clamp((low - (place - 1)) / 1); d = Math.floor(v / place) % 10 + fr; }
      const base = Math.floor(d), fr = d - base;
      if (v < place && p < digits - 1) continue;
      save(() => {
        ctx.beginPath(); ctx.rect(p * dw, -size * .46, dw, size * .92); ctx.clip();
        text(String(base % 10), p * dw + dw / 2, -fr * size * 1.1, size, col);
        text(String((base + 1) % 10), p * dw + dw / 2, (1 - fr) * size * 1.1, size, col);
      });
    }
  });
}
function heartPath(s) { ctx.beginPath(); ctx.moveTo(0, s * .35); ctx.bezierCurveTo(-s, -s * .2, -s * .5, -s, 0, -s * .45); ctx.bezierCurveTo(s * .5, -s, s, -s * .2, 0, s * .35); }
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

// ---------- детализированные иконки болезней (перекрывают DIS из scenes_v2) ----------
function micro(r, fn, tint = '#1d2a2a') { // круг «под микроскопом»
  save(() => {
    circ(0, 0, r); ctx.fillStyle = rg(-r * .3, -r * .3, 5, r * 1.2, ['#e9efe4', '#b9c7b8', tint]); ctx.fill();
    save(() => { circ(0, 0, r); ctx.clip(); fn(); ctx.fillStyle = rg(0, 0, r * .6, r, ['rgba(0,0,0,0)', 'rgba(0,0,0,.55)']); ctx.fillRect(-r, -r, r * 2, r * 2); });
    circ(0, 0, r); st(6, '#2a2a30'); circ(0, 0, r + 6); st(3, '#55555e');
    ctx.beginPath(); ctx.arc(0, 0, r - 10, PI * 1.1, PI * 1.45); st(4, 'rgba(255,255,255,.35)');
  });
}
const DIS2 = {
  plague: () => { // крыса с блохами
    const fur = lg(0, -60, 0, 60, ['#8a8494', '#5a5466', '#3a3542']);
    ctx.beginPath(); ctx.moveTo(-70, 30); ctx.bezierCurveTo(-110, 40, -125, 10, -118, -20); ctx.bezierCurveTo(-112, -40, -96, -46, -92, -60); ctx.lineWidth = 7; ctx.strokeStyle = '#c4949a'; ctx.stroke();
    for (let k = 0; k < 8; k++) { const tt = k / 8; ctx.beginPath(); ctx.arc(-70 - 44 * tt - 4, 34 - 50 * tt * tt, 3, 0, PI); st(1, 'rgba(90,40,50,.5)'); }
    ctx.beginPath(); ctx.moveTo(-80, 20); ctx.bezierCurveTo(-84, -40, -20, -58, 20, -40); ctx.bezierCurveTo(50, -50, 78, -30, 96, -4); ctx.bezierCurveTo(100, 4, 96, 10, 86, 12); ctx.bezierCurveTo(60, 20, 40, 40, 0, 42); ctx.bezierCurveTo(-40, 44, -78, 40, -80, 20); ctx.closePath();
    ctx.fillStyle = fur; ctx.fill(); st(3, OL2);
    save(() => { ctx.clip(); const r = rng(4); for (let k = 0; k < 120; k++) { const x = -80 + r() * 170, y = -50 + r() * 90, a = -.6 + r() * .4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 10, y + Math.sin(a) * 10); st(1.2, r() > .5 ? 'rgba(200,195,210,.35)' : 'rgba(20,15,25,.35)'); } ctx.fillStyle = 'rgba(255,255,255,.08)'; ell(0, -30, 60, 14); ctx.fill(); });
    ell(36, -40, 15, 18, -.3); fs('#c4949a', 0); st(2.5, OL2); ell(36, -40, 8, 10, -.3); ctx.fillStyle = '#a8707a'; ctx.fill();
    circ(70, -16, 6); ctx.fillStyle = '#120808'; ctx.fill(); circ(72, -18, 2); ctx.fillStyle = 'rgba(255,90,90,.9)'; ctx.fill();
    circ(96, 2, 5); ctx.fillStyle = '#d68a96'; ctx.fill();
    [[80, 0, -.1], [80, 4, .15], [80, 8, .4]].forEach(([x, y, a]) => { ctx.beginPath(); ctx.moveTo(x + 10, y); ctx.lineTo(x + 50, y + Math.sin(a) * 40); st(1, 'rgba(230,230,230,.7)'); });
    [[-50, 38], [30, 38]].forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 6, y + 16); ctx.lineTo(x + 16, y + 18); st(4, '#c4949a'); });
    // блохи
    [[-30, -48], [10, -54], [-56, -30]].forEach(([x, y], k) => save(() => { ctx.translate(x, y - 6 * Math.abs(Math.sin(Date.now() * 0 + k))); ell(0, 0, 5, 3.5, .4); ctx.fillStyle = '#3a1a0a'; ctx.fill(); ctx.beginPath(); ctx.moveTo(-3, 2); ctx.lineTo(-7, 7); ctx.moveTo(2, 2); ctx.lineTo(5, 7); st(1, '#3a1a0a'); }));
  },
  rabies: () => { // бешеная лиса с пеной
    const fur = lg(0, -80, 0, 70, ['#d07a3a', '#a4521f', '#6a3214']);
    [-1, 1].forEach(d => { ctx.beginPath(); ctx.moveTo(d * 30, -44); ctx.lineTo(d * 58, -96); ctx.lineTo(d * 66, -30); ctx.closePath(); ctx.fillStyle = fur; ctx.fill(); st(3, OL2); ctx.beginPath(); ctx.moveTo(d * 40, -44); ctx.lineTo(d * 57, -80); ctx.lineTo(d * 60, -40); ctx.closePath(); ctx.fillStyle = '#3a1a10'; ctx.fill(); });
    ctx.beginPath(); ctx.moveTo(-72, -30); ctx.bezierCurveTo(-80, 10, -60, 30, -30, 44); ctx.lineTo(0, 78); ctx.lineTo(30, 44); ctx.bezierCurveTo(60, 30, 80, 10, 72, -30); ctx.bezierCurveTo(40, -66, -40, -66, -72, -30); ctx.closePath(); ctx.fillStyle = fur; ctx.fill(); st(3, OL2);
    ctx.beginPath(); ctx.moveTo(-70, -6); ctx.bezierCurveTo(-50, 30, -30, 40, -14, 46); ctx.lineTo(0, 78); ctx.lineTo(14, 46); ctx.bezierCurveTo(30, 40, 50, 30, 70, -6); ctx.bezierCurveTo(40, 20, 20, 20, 0, 24); ctx.bezierCurveTo(-20, 20, -40, 20, -70, -6); ctx.fillStyle = '#efe6dc'; ctx.fill();
    save(() => { const r = rng(8); for (let k = 0; k < 60; k++) { const x = -60 + r() * 120, y = -50 + r() * 60; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (x > 0 ? 8 : -8), y + 6); st(1.2, 'rgba(60,20,5,.35)'); } });
    [-1, 1].forEach(d => { ctx.beginPath(); ctx.moveTo(d * 16, -10); ctx.quadraticCurveTo(d * 30, -24, d * 44, -14); ctx.quadraticCurveTo(d * 30, -2, d * 16, -10); ctx.fillStyle = '#ffd23a'; ctx.fill(); st(2, OL2); ell(d * 30, -12, 2.5, 7); ctx.fillStyle = '#111'; ctx.fill(); ctx.beginPath(); ctx.moveTo(d * 12, -22); ctx.lineTo(d * 44, -30); st(3, '#3a1a10'); });
    ell(0, 62, 10, 7); ctx.fillStyle = '#1a1010'; ctx.fill();
    // оскал и пена
    ctx.beginPath(); ctx.moveTo(-24, 52); ctx.quadraticCurveTo(0, 74, 24, 52); ctx.lineTo(18, 70); ctx.quadraticCurveTo(0, 84, -18, 70); ctx.closePath(); ctx.fillStyle = '#4a0c14'; ctx.fill(); st(2, OL2);
    for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 8 - 3, 58 + Math.abs(k) * -2); ctx.lineTo(k * 8, 68); ctx.lineTo(k * 8 + 3, 58 + Math.abs(k) * -2); ctx.fillStyle = '#f4efe0'; ctx.fill(); }
    const r = rng(3); for (let k = 0; k < 14; k++) { circ(-26 + r() * 52, 76 + r() * 22, 3 + r() * 6); ctx.fillStyle = `rgba(245,250,255,${.7 + r() * .3})`; ctx.fill(); }
  },
  botulism: () => { // вздутая ржавая консервная банка
    const body = lg(-60, 0, 60, 0, ['#5d6470', '#c8ced8', '#e9edf2', '#9aa2ae', '#4d545e']);
    ctx.beginPath(); ctx.moveTo(-56, -56); ctx.bezierCurveTo(-64, -10, -64, 30, -56, 66); ctx.lineTo(56, 66); ctx.bezierCurveTo(64, 30, 64, -10, 56, -56); ctx.closePath(); ctx.fillStyle = body; ctx.fill(); st(3, OL2);
    for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(-60, k * 26 + 6); ctx.quadraticCurveTo(0, k * 26 + 14, 60, k * 26 + 6); st(2, 'rgba(0,0,0,.25)'); }
    // этикетка
    ctx.beginPath(); ctx.moveTo(-60, -22); ctx.quadraticCurveTo(0, -14, 60, -22); ctx.lineTo(61, 34); ctx.quadraticCurveTo(0, 42, -61, 34); ctx.closePath(); ctx.fillStyle = lg(-60, 0, 60, 0, ['#5a1218', '#a8202c', '#c83a40', '#6a141c']); ctx.fill(); st(2, OL2);
    text('☠', 0, 8, 38, '#f2e8d8', { f: 'DejaVu Sans', w: 400 });
    // вздутая крышка
    ctx.beginPath(); ctx.ellipse(0, -56, 57, 16, 0, 0, TAU); ctx.fillStyle = '#b9c0ca'; ctx.fill(); st(3, OL2);
    ctx.beginPath(); ctx.moveTo(-50, -60); ctx.quadraticCurveTo(0, -104, 50, -60); ctx.quadraticCurveTo(0, -66, -50, -60); ctx.fillStyle = lg(0, -100, 0, -56, ['#f2f4f8', '#9aa2ae']); ctx.fill(); st(3, OL2);
    ctx.beginPath(); ctx.ellipse(-10, -80, 16, 5, -.2, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fill();
    // ржавчина и подтёк
    const r = rng(12); for (let k = 0; k < 22; k++) { circ(-56 + r() * 112, -50 + r() * 116 * (k % 2 ? 1 : .2), 2 + r() * 6); ctx.fillStyle = `rgba(${130 + r() * 40},${60 + r() * 20},20,${.35 + r() * .4})`; ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(40, 66); ctx.quadraticCurveTo(44, 84, 38, 92); ctx.quadraticCurveTo(32, 84, 40, 66); ctx.fillStyle = 'rgba(160,170,60,.8)'; ctx.fill();
    for (let k = 0; k < 3; k++) { circ(-30 + k * 24, -96 - k * 8, 4 - k); st(1.5, 'rgba(200,210,120,.7)'); }
  },
  insomnia: () => { // налитый кровью глаз
    ctx.beginPath(); ctx.moveTo(-96, 0); ctx.bezierCurveTo(-50, -66, 50, -66, 96, 0); ctx.bezierCurveTo(50, 66, -50, 66, -96, 0); ctx.closePath(); ctx.fillStyle = '#d9b9a8'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-84, 0); ctx.bezierCurveTo(-44, -50, 44, -50, 84, 0); ctx.bezierCurveTo(44, 50, -44, 50, -84, 0); ctx.closePath(); ctx.fillStyle = rg(0, 0, 10, 90, ['#fff4ee', '#f0c8c0', '#d98a86']); ctx.fill();
    save(() => { ctx.clip(); const r = rng(21);
      for (let k = 0; k < 16; k++) { const side = k % 2 ? 1 : -1; let x = side * 86, y = (r() - .5) * 50; ctx.beginPath(); ctx.moveTo(x, y); for (let s = 0; s < 6; s++) { x -= side * (8 + r() * 6); y += (r() - .5) * 12; ctx.lineTo(x, y); } st(1 + r() * 1.5, `rgba(190,20,30,${.5 + r() * .4})`); }
      circ(0, 0, 36); ctx.fillStyle = rg(0, 0, 6, 36, ['#1a0d10', '#5a2a3a', '#8a4a5a', '#3a1a24']); ctx.fill();
      for (let k = 0; k < 40; k++) { const a = k / 40 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14); ctx.lineTo(Math.cos(a) * 34, Math.sin(a) * 34); st(1, 'rgba(255,200,210,.18)'); }
      circ(0, 0, 15); ctx.fillStyle = '#050304'; ctx.fill(); circ(-10, -12, 6); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fill();
      ctx.fillStyle = 'rgba(80,20,30,.25)'; ctx.fillRect(-90, -50, 180, 14); });
    ctx.beginPath(); ctx.moveTo(-84, 0); ctx.bezierCurveTo(-44, -50, 44, -50, 84, 0); ctx.bezierCurveTo(44, 50, -44, 50, -84, 0); ctx.closePath(); st(3, OL2);
    for (let k = 0; k < 9; k++) { const a = -2.6 + k * .14; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 84, -14 + Math.sin(a) * 40 + 14); ctx.lineTo(Math.cos(a) * 100, Math.sin(a) * 66); st(2.5, OL2); }
    ctx.beginPath(); ctx.moveTo(-70, 40); ctx.quadraticCurveTo(0, 70, 70, 40); st(4, 'rgba(90,30,60,.6)');
    text('03:47', 60, -70, 22, C.red, { f: 'Russo', w: 400 });
  },
  cholera: (t) => micro(96, () => { // холерные вибрионы
    ctx.fillStyle = 'rgba(160,190,200,.25)'; ctx.fillRect(-100, -100, 200, 200);
    const r = rng(6); for (let k = 0; k < 9; k++) { const x = -70 + r() * 140, y = -70 + r() * 140, a = r() * TAU; save(() => { ctx.translate(x, y); ctx.rotate(a + Math.sin((t || 0) * 2 + k) * .2);
      ctx.beginPath(); ctx.moveTo(18, 0); for (let s = 0; s < 20; s++) ctx.lineTo(18 + s * 2.4, Math.sin(s * .7 + (t || 0) * 8) * 4); st(1.5, 'rgba(40,70,60,.8)');
      ctx.beginPath(); ctx.arc(0, 18, 22, -PI * .8, -PI * .2); st(13, '#2e5a48'); ctx.beginPath(); ctx.arc(0, 18, 22, -PI * .8, -PI * .2); st(9, '#6fae8a'); ctx.beginPath(); ctx.arc(-2, 16, 22, -PI * .75, -PI * .45); st(2, 'rgba(255,255,255,.5)'); }); }
  }, '#203a30'),
  tetanus: () => { // ржавый гвоздь в доске
    rr(-100, 30, 200, 60, 4); ctx.fillStyle = lg(0, 30, 0, 90, ['#8a5a34', '#5a3a22']); ctx.fill(); st(3, OL2);
    for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-100, 40 + k * 11); ctx.bezierCurveTo(-40, 36 + k * 11, 30, 46 + k * 11, 100, 40 + k * 11); st(1.2, 'rgba(40,20,10,.4)'); }
    save(() => { ctx.translate(-10, 40); ctx.rotate(.35);
      const g = lg(-9, 0, 9, 0, ['#4a4c52', '#b0b4bc', '#6a6e76']);
      ctx.beginPath(); ctx.moveTo(-8, -130); ctx.lineTo(8, -130); ctx.lineTo(7, -10); ctx.lineTo(0, 6); ctx.lineTo(-7, -10); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); st(2.5, OL2);
      ell(0, -134, 34, 9); ctx.fillStyle = lg(0, -144, 0, -124, ['#c8ccd4', '#5a5e66']); ctx.fill(); st(2.5, OL2);
      const r = rng(31); for (let k = 0; k < 30; k++) { circ(-6 + r() * 12, -128 + r() * 120, 1.5 + r() * 4); ctx.fillStyle = `rgba(${140 + r() * 50},${60 + r() * 30},20,${.5 + r() * .4})`; ctx.fill(); }
      for (let k = 0; k < 8; k++) { circ(-26 + r() * 52, -136 + r() * 6, 2 + r() * 3); ctx.fillStyle = 'rgba(150,70,25,.8)'; ctx.fill(); }
    });
    ell(-4, 46, 18, 5); ctx.fillStyle = 'rgba(90,20,20,.6)'; ctx.fill();
    circ(46, 4, 7); ctx.fillStyle = '#9a1020'; ctx.fill(); ctx.beginPath(); ctx.moveTo(46, -6); ctx.quadraticCurveTo(52, 2, 46, 11); ctx.quadraticCurveTo(40, 2, 46, -6); ctx.fill();
  },
  amoeba: (t) => micro(96, () => { // амёба-мозгоед
    ctx.fillStyle = 'rgba(200,170,190,.2)'; ctx.fillRect(-100, -100, 200, 200);
    ctx.beginPath(); for (let a = 0; a <= TAU + .01; a += .12) { const r = 54 + Math.sin(a * 3 + (t || 0) * 1.5) * 14 + Math.sin(a * 7 - (t || 0)) * 5; a ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(r, 0); } ctx.closePath();
    ctx.fillStyle = rg(-10, -10, 5, 70, ['rgba(240,200,225,.9)', 'rgba(200,120,170,.75)', 'rgba(150,60,120,.7)']); ctx.fill(); st(2.5, 'rgba(110,30,80,.8)');
    const r = rng(17); for (let k = 0; k < 30; k++) { const a = r() * TAU, d = r() * 44; circ(Math.cos(a) * d, Math.sin(a) * d, 1.5 + r() * 2.5); ctx.fillStyle = 'rgba(110,30,80,.5)'; ctx.fill(); }
    circ(8, -6, 18); ctx.fillStyle = 'rgba(130,40,100,.85)'; ctx.fill(); st(2, 'rgba(80,10,60,.9)'); circ(8, -6, 7); ctx.fillStyle = '#4a0a3a'; ctx.fill();
    circ(-24, 18, 9); st(2, 'rgba(255,255,255,.6)');
  }, '#3a1a30'),
  anthrax: () => micro(96, () => { // цепочки палочек со спорами
    ctx.fillStyle = 'rgba(190,170,220,.25)'; ctx.fillRect(-100, -100, 200, 200);
    const r = rng(9); for (let c = 0; c < 4; c++) { const x0 = -80 + r() * 60, y0 = -60 + c * 40 + r() * 10, a = (r() - .5) * .6; save(() => { ctx.translate(x0, y0); ctx.rotate(a);
      for (let k = 0; k < 4; k++) { rr(k * 40, -8, 38, 16, 3); ctx.fillStyle = lg(0, -8, 0, 8, ['#a690d0', '#6a4aa0']); ctx.fill(); st(1.5, '#3a2060'); ell(k * 40 + 19, 0, 6, 5); ctx.fillStyle = '#f0e8ff'; ctx.fill(); } }); }
  }, '#2a1a3a'),
  ebola: (t) => { // нитевидный вирус «пастуший посох»
    ctx.fillStyle = rg(0, 0, 10, 110, ['rgba(255,60,90,.25)', 'rgba(0,0,0,0)']); ctx.fillRect(-110, -110, 220, 220);
    const path = () => { ctx.beginPath(); ctx.moveTo(-80, 80); ctx.bezierCurveTo(-90, 0, -10, 40, 0, -10); ctx.bezierCurveTo(10, -60, 70, -70, 70, -20); ctx.bezierCurveTo(70, 10, 30, 10, 34, -16); };
    // шипы
    const pts = []; path(); // сэмплируем вручную
    const B = (p0, p1, p2, p3, u) => { const v = 1 - u; return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]; };
    const segs = [[[-80, 80], [-90, 0], [-10, 40], [0, -10]], [[0, -10], [10, -60], [70, -70], [70, -20]], [[70, -20], [70, 10], [30, 10], [34, -16]]];
    segs.forEach(s => { for (let u = 0; u < 1; u += .06) pts.push(B(...s, u)); });
    pts.forEach((p, k) => { if (k === 0) return; const q = pts[k - 1]; const a = Math.atan2(p[1] - q[1], p[0] - q[0]) + PI / 2; [-1, 1].forEach(d => { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + Math.cos(a) * d * 22, p[1] + Math.sin(a) * d * 22); st(2, '#e8a0b8'); circ(p[0] + Math.cos(a) * d * 23, p[1] + Math.sin(a) * d * 23, 3); ctx.fillStyle = '#ffd0e0'; ctx.fill(); }); });
    path(); st(26, '#3a0c1c'); path(); st(20, '#b8305a'); path(); st(8, '#e86a90'); path(); ctx.setLineDash([3, 7]); st(3, 'rgba(255,220,230,.7)'); ctx.setLineDash([]);
  },
};
const _rat = DIS2.plague; DIS2.plague = (t) => save(() => { ctx.translate(14, 0); ctx.scale(.88, .88); _rat(t); });
Object.assign(DIS, DIS2);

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

// ---------- монтаж ----------
const SC = [t0, t1, t2, t3, t4, t5, t6, t7, t8, t9, t10];
const TRANS = ['glitch', 'push', 'zoom', 'zoom', 'glitch', 'zoom', 'glitch', 'push', 'glitch', 'zoom'];
const START = SC.map((_, i) => i === 0 ? 0 : P[i].s - 0.2);
const TD = 0.42;
function sceneAt(t) { let i = 0; for (let k = 0; k < START.length; k++) if (t >= START[k]) i = k; return i; }
function drawTo(buf, i, t) { ctx = buf.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.save(); const cz = 1 + .035 * seg(t, START[i], START[i + 1] || DUR); ctx.translate(540, 960); ctx.scale(cz, cz); ctx.translate(-540, -960); SC[i](t); ctx.restore(); }

function composite(i, t) {
  const p = eio(seg(t, START[i], START[i] + TD));
  const type = TRANS[(i - 1) % TRANS.length];
  ctx = mctx; ctx.setTransform(1, 0, 0, 1, 0, 0);
  const A = BUF_A, B = BUF_B;
  if (type === 'slab') {
    ctx.drawImage(A, 0, 0);
    const x = lerp(-W * 1.3, W * .1, p);
    save(() => { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + W * 1.4, 0); ctx.lineTo(x + W * 1.0, H); ctx.lineTo(x - 400, H); ctx.closePath(); ctx.clip(); ctx.drawImage(B, 0, 0); });
    ctx.beginPath(); ctx.moveTo(x + W * 1.4, 0); ctx.lineTo(x + W * 1.0, H); st(36, C.toxic);
  } else if (type === 'iris') {
    ctx.drawImage(A, 0, 0);
    const R = p * 1200; save(() => { circ(540, 960, R); ctx.clip(); ctx.drawImage(B, 0, 0); }); circ(540, 960, R); st(30, C.coral);
  } else if (type === 'zoom') {
    save(() => { ctx.globalAlpha = 1 - p; ctx.translate(540, 960); ctx.scale(1 + p * .8, 1 + p * .8); ctx.drawImage(A, -540, -960); });
    save(() => { ctx.globalAlpha = p; ctx.translate(540, 960); ctx.scale(.7 + .3 * p, .7 + .3 * p); ctx.drawImage(B, -540, -960); });
  } else if (type === 'push') {
    ctx.drawImage(A, 0, -H * p); ctx.drawImage(B, 0, H * (1 - p));
    ctx.fillStyle = C.toxic; ctx.fillRect(0, H * (1 - p) - 14, W, 14);
  } else { // glitch
    const r = rng(Math.floor(t * 60)); const n = 24, sh = H / n;
    for (let j = 0; j < n; j++) { const useB = r() < p; const off = (r() - .5) * 160 * Math.sin(p * PI); ctx.drawImage(useB ? B : A, 0, j * sh, W, sh, off, j * sh, W, sh); }
    if (p > .1 && p < .9) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .25 * Math.sin(p * PI); ctx.drawImage(B, 14, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  }
}

// субтитры: слова появляются по одному
const HL = { 'БОЛЕЗНЕЙ': 1, 'КРУТИМ!': 1, 'АМЁБА,': 1, 'МОЗГ.': 1, 'ОЗЕРО': 1, 'СТАТЬ.': 1, 'НОС.': 1, 'АМЁБА.': 1, 'ТЁПЛОЙ': 1, 'ПРЕСНОЙ': 1, 'НЕРВУ,': 1, 'ЕСТЬ.': 1, 'ПЯТЫЙ.': 1, 'БОЛЬ.': 1, 'ТЕМПЕРАТУРА.': 1, 'ТОШНИТ.': 1, 'ПРОСТУДУ': 1, 'СЕДЬМОЙ.': 1, 'ШЕЯ': 1, 'СЛОВА,': 1, 'БЛИЗКИХ,': 1, 'НЕТ.': 1, 'ОТЕКАЕТ': 1, 'ЧЕРЕП.': 1, 'СУДОРОГИ': 1, 'КОМА.': 1, 'ЕДИНИЦЫ.': 1, 'ДЕВЯНОСТА': 1, 'СЕМИ': 1, 'ПРОЦЕНТОВ': 1, 'ПОГИБАЮТ.': 1, 'СТРАННОЕ:': 1, 'ПИТЬ.': 1, 'УБИВАЕТ': 1, 'НЫРЯЙ': 1, 'ЗАЖИМАЙ': 1, 'ОЗЕРЕ?': 1, 'КОММЕНТАРИЯХ.': 1 };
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

function progressBar(t) { ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(0, 0, W, 10); ctx.fillStyle = C.toxic; ctx.fillRect(0, 0, W * t / DUR, 10); }

window.renderFrame = function (t) {
  window.__T = t;
  const i = sceneAt(t);
  const inTrans = i > 0 && t < START[i] + TD;
  if (inTrans) { drawTo(BUF_A, i - 1, t); drawTo(BUF_B, i, t); composite(i, t); }
  else { drawTo(BUF_A, i, t); ctx = mctx; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(BUF_A, 0, 0); }
  ctx = mctx;
  // виньетка
  ctx.fillStyle = rg(540, 960, 600, 1300, ['rgba(0,0,0,0)', 'rgba(0,0,0,.45)']); ctx.fillRect(0, 0, W, H);
  captions3(t);
  // затемнение в самом конце
  if (t > DUR - .4) { ctx.fillStyle = `rgba(0,0,0,${seg(t, DUR - .4, DUR)})`; ctx.fillRect(0, 0, W, H); }
};
// события для звука
window.getCues = function () {
  const c = { dur: DUR, trans: START.slice(1), types: TRANS, pops: [], stamps: [], whoosh: [], errors: [], wins: [], ticks: [], thuds: [], cracks: [], beeps: [], flashes: [], heart: [], gasp: [], splash: [], bubbles: [], count: [] };
  const tickRun = (t0, t1, E, F = stripP) => { let last = 0; for (let t = t0; t < t1; t += 1 / 120) { const n = Math.floor(F(t, t0, t1, E) + .5); if (n !== last) { c.ticks.push(t); last = n; } } };
  tickRun(.25, P[0].e - .1, AM_END, wheelP); c.count = wheelTimes(.25, P[0].e - .1).L; tickRun(wt(10, 'какую'), P[10].e, 20);
  c.whoosh.push(.05); c.wins.push(P[0].e - .05); c.stamps.push(P[0].e);
  c.pops.push(wt(1, 'которая')); c.whoosh.push(wt(1, 'ты просто')); c.splash.push(wt(1, 'ты просто') + .7); c.bubbles.push(wt(1, 'ты просто') + .9);
  c.thuds.push(wt(1, 'через несколько')); c.stamps.push(wt(1, 'тебя может'));
  c.whoosh.push(wt(2, 'разбега') + .25); c.splash.push(wt(2, 'воду') + .1); c.bubbles.push(wt(2, 'воду') + .3); c.errors.push(wt(2, 'бьёт')); c.splash.push(wt(2, 'смеёшься'));
  c.pops.push(wt(3, 'крошечная')); c.whoosh.push(wt(3, 'она живёт')); ['озёрах', 'прудах', 'плохо'].forEach(w => c.pops.push(wt(3, w)));
  c.pops.push(wt(4, 'ползёт')); c.whoosh.push(wt(4, 'прямо в мозг')); c.errors.push(wt(4, 'начинает')); c.thuds.push(wt(4, 'начинает'));
  c.thuds.push(wt(5, 'головная')); c.beeps.push(wt(5, 'температура')); c.pops.push(wt(5, 'тошнит')); c.whoosh.push(wt(5, 'ложишься'));
  c.thuds.push(wt(6, 'шея')); c.pops.push(wt(6, 'путаешь'), wt(6, 'не узнаёшь')); c.flashes.push(wt(6, 'видишь')); c.thuds.push(wt(6, 'мозг отекает')); c.cracks.push(wt(6, 'давит'));
  c.cracks.push(wt(7, 'судороги')); c.errors.push(wt(7, 'кома')); c.pops.push(wt(7, 'врачи'));
  for (let x = P[7].s; x < wt(7, 'кома'); x += 60 / 140) c.beeps.push(x);
  c.pops.push(wt(8, 'выживают')); c.stamps.push(wt(8, 'девяноста')); c.thuds.push(wt(8, 'погибают'));
  c.wins.push(wt(9, 'можно')); c.errors.push(wt(9, 'убивает')); c.stamps.push(wt(9, 'попадает'));
  c.errors.push(wt(10, 'не ныряй')); c.pops.push(wt(10, 'держи'), wt(10, 'зажимай')); c.whoosh.push(wt(10, 'ты бы'));
  c.whoosh.push(wt(10, 'какую')); c.wins.push(P[10].e);
  for (let x = P[5].s; x < P[8].e; x += .9) c.heart.push(x);
  return c;
};
window.ready = document.fonts.load('900 50px Mont').then(() => document.fonts.load('50px Russo')).then(() => document.fonts.load('700 50px Osw'));
