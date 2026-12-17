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
  'Столбняк. Одна царапина от гвоздя — и через неделю ты не можешь открыть рот.',
  'Ты работаешь на даче, наступаешь на старую доску — и гвоздь входит в ногу. Немного крови. Ты промываешь ранку и забываешь.',
  'Но вместе с грязью внутрь попали споры. Они живут в земле годами — и ждут именно такую рану: глубокую, без воздуха.',
  'День седьмой. Сводит челюсть. Ты не можешь нормально жевать, а лицо само складывается в странную улыбку. Врачи так её и называют — сардоническая улыбка.',
  'Это токсин. Один из самых сильных ядов на планете. Он отключает тормоза в нервах — и мышцы больше не могут расслабиться.',
  'День десятый. Шея, живот, спина — всё каменное. А потом начинаются судороги. От света. От звука. От прикосновения.',
  'Спину выгибает дугой так сильно, что можно сломать себе кости. И всё это время ты в сознании.',
  'Самое опасное — дыхание. Когда сводит мышцы груди, ты просто не можешь вдохнуть.',
  'Спасает только реанимация: тебя погружают в сон, подключают к аппарату и вводят антитоксин. Неделями. Но даже так выживают не все.',
  'И вот поворот: переболев столбняком, ты не получаешь иммунитет. Он может прийти снова.',
  'Защищает только прививка — и её надо обновлять раз в десять лет. Когда ты делал свою? Какую болезнь крутим дальше? Пиши в комментариях.',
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
  [-1, 1].forEach(d => {
    const x = d * 17, y = 2;
    if (ex === 'closed') { ctx.beginPath(); ctx.moveTo(x - 9, y); ctx.quadraticCurveTo(x, y + 5, x + 9, y); st(lw, OL2); return; }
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
  if (o.fall) { ctx.rotate(-PI / 2 * eio(o.fall)); ctx.translate(0, -20 * o.fall); }
  const hipY = -290 + (p.dip || 0); const sk = o.skin || '#eab896';
  const shirt = o.shirt || '#d8ccb4', pants = o.pants || '#4a3b30', female = !!o.female;
  // ноги
  [-1, 1].forEach((d, k) => { const [a, b] = leg[k]; const [fx, fy, fa] = limb(d * 22, hipY, a, 145, a - d * b, 140, 34, female ? '#d8cfc0' : pants, lw); save(() => { ctx.translate(fx, fy); ctx.rotate(-fa); ell(d * 14, 6, 26, 13); fs(o.shoe || '#3a2a20', 0); st(lw, OL2); }); });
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

// ---------- монтаж ----------
const SC = [t0, t1, t2, t3, t4, t5, t6, t7, t8, t9, t10, t11];
const TRANS = ['glitch', 'zoom', 'push', 'zoom', 'glitch', 'zoom', 'glitch', 'push', 'zoom', 'glitch', 'zoom'];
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
const HL = { 'БОЛЕЗНЕЙ': 1, 'КРУТИМ!': 1, 'СТОЛБНЯК.': 1, 'ГВОЗДЯ': 1, 'РОТ.': 1, 'ГВОЗДЬ': 1, 'КРОВИ.': 1, 'ЗАБЫВАЕШЬ.': 1, 'СПОРЫ.': 1, 'ВОЗДУХА.': 1, 'СЕДЬМОЙ.': 1, 'ЧЕЛЮСТЬ.': 1, 'УЛЫБКУ.': 1, 'САРДОНИЧЕСКАЯ': 1, 'ТОКСИН.': 1, 'ЯДОВ': 1, 'ТОРМОЗА': 1, 'РАССЛАБИТЬСЯ.': 1, 'ДЕСЯТЫЙ.': 1, 'КАМЕННОЕ.': 1, 'СУДОРОГИ.': 1, 'ДУГОЙ': 1, 'КОСТИ.': 1, 'СОЗНАНИИ.': 1, 'ДЫХАНИЕ.': 1, 'ВДОХНУТЬ.': 1, 'РЕАНИМАЦИЯ:': 1, 'АНТИТОКСИН.': 1, 'НЕДЕЛЯМИ.': 1, 'ВСЕ.': 1, 'ПОВОРОТ:': 1, 'ИММУНИТЕТ.': 1, 'СНОВА.': 1, 'ПРИВИВКА': 1, 'ДЕСЯТЬ': 1, 'ЛЕТ.': 1, 'СВОЮ?': 1, 'КОММЕНТАРИЯХ.': 1 };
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
  const i = sceneAt(t);
  const inTrans = i > 0 && t < START[i] + TD;
  if (inTrans) { drawTo(BUF_A, i - 1, t); drawTo(BUF_B, i, t); composite(i, t); }
  else { drawTo(BUF_A, i, t); ctx = mctx; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(BUF_A, 0, 0); }
  ctx = mctx;
  // виньетка
  ctx.fillStyle = rg(540, 960, 600, 1300, ['rgba(0,0,0,0)', 'rgba(0,0,0,.45)']); ctx.fillRect(0, 0, W, H);
  captions2(t);
  // затемнение в самом конце
  if (t > DUR - .4) { ctx.fillStyle = `rgba(0,0,0,${seg(t, DUR - .4, DUR)})`; ctx.fillRect(0, 0, W, H); }
};
// события для звука
window.getCues = function () {
  const c = { dur: DUR, trans: START.slice(1), types: TRANS, pops: [], stamps: [], whoosh: [], errors: [], wins: [], ticks: [], thuds: [], cracks: [], beeps: [], flashes: [], heart: [], gasp: [] };
  const tickRun = (t0, t1, E) => { let last = 0; for (let t = t0; t < t1; t += 1 / 120) { const n = Math.floor(stripP(t, t0, t1, E) + .5); if (n !== last) { c.ticks.push(t); last = n; } } };
  tickRun(.25, P[0].e - .1, TET_END); tickRun(wt(11, 'какую'), P[11].e, 20);
  c.whoosh.push(.05); c.wins.push(P[0].e - .05); c.stamps.push(P[0].e);
  c.pops.push(wt(1, 'царапина')); c.whoosh.push(wt(1, 'через неделю')); c.thuds.push(wt(1, 'через неделю') + .3);
  c.pops.push(wt(2, 'даче')); c.thuds.push(wt(2, 'гвоздь входит')); c.errors.push(wt(2, 'гвоздь входит') + .05); c.pops.push(wt(2, 'немного крови'), wt(2, 'промываешь'));
  for (let k = 0; k < 14; k++) c.pops.push(P[3].s + k * .08 + 1.1);
  c.errors.push(wt(3, 'без воздуха'));
  c.stamps.push(wt(4, 'сводит')); c.pops.push(wt(4, 'жевать')); c.whoosh.push(wt(4, 'странную')); c.stamps.push(wt(4, 'сардоническая'));
  c.whoosh.push(wt(5, 'один из')); c.errors.push(wt(5, 'отключает')); c.thuds.push(wt(5, 'мышцы'));
  ['шея', 'живот', 'спина'].forEach(w => c.thuds.push(wt(6, w)));
  c.cracks.push(wt(6, 'судороги')); ['от света', 'от звука', 'от прикосновения'].forEach(w => { c.cracks.push(wt(6, w)); c.pops.push(wt(6, w)); });
  c.flashes.push(wt(6, 'от света'));
  c.whoosh.push(P[7].s + .2); c.cracks.push(wt(7, 'сломать')); c.stamps.push(wt(7, 'сломать')); c.pops.push(wt(7, 'в сознании'));
  c.gasp.push(wt(8, 'когда сводит'), wt(8, 'не можешь')); c.errors.push(wt(8, 'не можешь'));
  for (let x = P[9].s; x < P[9].e; x += 60 / 72) c.beeps.push(x);
  c.pops.push(wt(9, 'антитоксин')); c.errors.push(wt(9, 'выживают'));
  c.cracks.push(wt(10, 'не получаешь')); c.thuds.push(wt(10, 'не получаешь') + .5); c.stamps.push(wt(10, 'может прийти') + .2);
  c.pops.push(P[11].s + .1, wt(11, 'раз в десять')); c.wins.push(wt(11, 'когда'));
  c.whoosh.push(wt(11, 'какую')); c.wins.push(P[11].e);
  for (let x = P[4].s; x < P[8].e; x += .9) c.heart.push(x);
  return c;
};
window.ready = document.fonts.load('900 50px Mont').then(() => document.fonts.load('50px Russo'));
