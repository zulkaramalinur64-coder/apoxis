// Painted portrait kit: index.html = avatar, cover.html = video cover. Set window.SZ = [w, h] first; O = look of the current character.
const V = new URLSearchParams(location.search).get('v') || 'dusk', K = window.SK || 2, N = 1080, [W, H] = window.SZ || [1080, 1080], PI = Math.PI, { sin, cos, hypot, atan2 } = Math;
let sd = 7; const R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }, rr = (a, b) => a + (b - a) * R();
const mk = () => { const q = document.createElement('canvas'); q.width = W * K; q.height = H * K; const x = q.getContext('2d'); x.scale(K, K); x.lineCap = x.lineJoin = 'round'; return x; };
const T = V === 'dusk' ? { sky: ['#24104f', '#7a2a86', '#f2607a', '#ffc27a'], sun: '255,214,150', rimL: '#ffb06a', rimR: '#ff5fa8', m: ['#8a3a86', '#54266f', '#2c1550'], bok: ['255,200,140', '255,130,170'] } : { sky: ['#050a2a', '#0f2a66', '#1a6f96', '#6fe6d0'], sun: '120,255,225', rimL: '#6ffff0', rimR: '#a77bff', m: ['#1c5a86', '#123a68', '#0a1d40'], bok: ['130,255,230', '170,140,255'] };
const HERO = { iris: ['#b8fff2', '#35e0cf', '#0c8f95', '#054458'], hair: [['#2a1210', '#6b3420', '#a85f34', '#d98f52'], ['#200d0e', '#4d2319', '#7c4226', '#a4623a']], brow: ['#3a1814', '#6b3420'], pr: 15.5, look: [5, -2] }; let O = HERO;
const lg = (c, x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach((v, i) => g.addColorStop(i / (s.length - 1), v)); return g; };
const rg = (c, x, y, r, ...s) => { const g = c.createRadialGradient(x, y, 0, x, y, r); s.forEach((v, i) => g.addColorStop(i / (s.length - 1), v)); return g; };
// smooth path through points (Catmull-Rom); a point with a third value is a sharp corner
const sp = (p, close = true) => { const P = new Path2D(), n = p.length, g = i => close ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]; P.moveTo(p[0][0], p[0][1]); for (let i = 0; i < (close ? n : n - 1); i++) { const a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2), k = 1 / 6; const c1 = b[2] ? b : [b[0] + (d[0] - a[0]) * k, b[1] + (d[1] - a[1]) * k], c2 = d[2] ? d : [d[0] - (e[0] - b[0]) * k, d[1] - (e[1] - b[1]) * k]; P.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], d[0], d[1]); } if (close) P.closePath(); return P; };
const st = (c, p, col, w, close = false) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(p instanceof Path2D ? p : sp(p, close)); };
const clip = (c, P, f) => { c.save(); c.clip(P); f(); c.restore(); };
const soft = (c, b, f) => { c.save(); c.filter = `blur(${b * K}px)`; f(); c.restore(); };
// rim light: the part of the layer that the shifted copy does not cover
function rim(L, dx, dy, col, b, a) { const t = mk(); t.setTransform(1, 0, 0, 1, 0, 0); t.drawImage(L.canvas, 0, 0); t.globalCompositeOperation = 'destination-out'; t.filter = `blur(${b * K}px)`; t.drawImage(L.canvas, dx * K, dy * K); t.filter = 'none'; t.globalCompositeOperation = 'source-in'; t.fillStyle = col; t.fillRect(0, 0, W * K, H * K); L.save(); L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = 'source-atop'; L.globalAlpha = a; L.drawImage(t.canvas, 0, 0); L.restore(); }
const put = (c, L) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(L.canvas, 0, 0); c.restore(); };

function back(c) {
  c.fillStyle = lg(c, 0, 0, 0, 900, ...T.sky); c.fillRect(0, 0, N, N);
  for (let i = 0; i < 170; i++) { const y = rr(0, 1) ** 1.6 * 560; c.fillStyle = `rgba(255,250,240,${rr(.2, .95) * (1 - y / 620)})`; c.beginPath(); c.arc(R() * N, y, rr(.6, 2.3), 0, 7); c.fill(); }
  c.fillStyle = rg(c, 540, 560, 620, `rgba(${T.sun},.95)`, `rgba(${T.sun},.4)`, `rgba(${T.sun},0)`); c.fillRect(0, 0, N, N);
  soft(c, 1.5, () => { c.fillStyle = rg(c, 540, 500, 400, '#fffdf0', '#fff3d0', `rgba(${T.sun},.95)`); c.beginPath(); c.arc(540, 500, 385, 0, 7); c.fill(); });
  soft(c, 9, () => { for (let i = 0; i < 46; i++) { const x = rr(-60, 1140), y = rr(330, 760), w = rr(60, 200); c.fillStyle = `rgba(255,${V === 'dusk' ? 205 : 250},${V === 'dusk' ? 200 : 255},${rr(.08, .32)})`; c.beginPath(); c.ellipse(x, y, w, rr(6, 20), 0, 0, 7); c.fill(); } });
  T.m.forEach((m, k) => soft(c, 5 - k * 1.3, () => { const y0 = 740 + k * 75, p = []; for (let x = -40; x <= 1120; x += 40) p.push([x, y0 - 70 * Math.abs(sin(x * .006 + k * 1.9)) - rr(0, 42), 1]); const P = new Path2D(); P.moveTo(-40, 1100); p.forEach(q => P.lineTo(q[0], q[1])); P.lineTo(1120, 1100); c.fillStyle = lg(c, 0, y0 - 120, 0, y0 + 190, m, k < 2 ? T.m[k] : '#150a2c'); c.fill(P); }));
  for (let i = 0; i < 34; i++) { const x = R() * N, y = rr(120, N), r = rr(8, 44); if (hypot(x - 540, y - 520) < 330) continue; soft(c, 2, () => { c.fillStyle = `rgba(${T.bok[i % 2]},${rr(.08, .28)})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = `rgba(${T.bok[i % 2]},.3)`; c.lineWidth = 1.5; c.stroke(); }); }
}
// one lock of hair: root (x,y), root half width w, tip, bend; painted with strands
function lock(c, x, y, w, tx, ty, bend, tone = 0) {
  const L = hypot(tx - x, ty - y), ux = (tx - x) / L, uy = (ty - y) / L, nx = -uy, ny = ux, at = (s, o) => { const b = bend * sin(s * PI * .62) * (1 - s * .25), ww = w * (1 - s ** 1.7) * (1 + .22 * sin(s * PI)); return [x + ux * L * s + nx * (b + o * ww), y + uy * L * s + ny * (b + o * ww)]; };
  const side = (o, S) => S.map(s => at(s, o)), P = sp([...side(-1, [0, .2, .42, .64, .84]), [...at(1, 0), 1], ...side(1, [.84, .64, .42, .2, 0])]);
  const C = O.hair[tone];
  c.fillStyle = lg(c, x, y, tx, ty, ...C); c.fill(P);
  clip(c, P, () => { soft(c, 5, () => st(c, sp(side(.95, [0, .25, .5, .75, 1]), false), 'rgba(30,8,28,.62)', w * .62)); for (let i = 0; i < 26; i++) { const o = rr(-.95, .95), a = rr(0, .35), e = rr(.6, 1), lit = R() > .5 && o < .45; st(c, sp([0, .33, .66, 1].map(q => at(a + (e - a) * q, o)), false), lit ? `rgba(255,${190 + 40 * R() | 0},130,${rr(.12, .42)})` : `rgba(35,10,20,${rr(.15, .42)})`, rr(.7, 2.6)); } soft(c, 3, () => st(c, sp([.36, .46, .58, .7].map(s => at(s, -.42)), false), 'rgba(255,226,170,.75)', w * .17)); });
  st(c, P, '#2a0f16', 2.6);
}
const cloth = (c, P, a, b, d, box) => { c.fillStyle = lg(c, ...box, a, b, d); c.fill(P); };
function body(c) {
  const J = O.torso || sp([[70, 1800, 1], [96, 1100, 1], [140, 960], [232, 880], [372, 832], [540, 822], [708, 832], [848, 880], [940, 960], [984, 1100, 1], [1010, 1800, 1]]); cloth(c, J, '#35d8cc', '#12958f', '#0a4f5e', [300, 820, 700, 1100]);
  clip(c, J, () => { // folds
    if (O.folds) O.folds(c); else for (const [p, w, a] of [[[[250, 900], [280, 980], [262, 1090]], 36, .5], [[[830, 900], [800, 980], [818, 1090]], 40, .55], [[[330, 880], [380, 960], [470, 1030], [520, 1100]], 22, .32], [[[760, 880], [710, 960], [620, 1040], [590, 1100]], 26, .4], [[[170, 960], [205, 1010], [200, 1090]], 20, .4], [[[905, 960], [880, 1010], [884, 1090]], 24, .45]]) { soft(c, 9, () => st(c, p, `rgba(3,40,62,${a})`, w)); soft(c, 3, () => st(c, p.map(q => [q[0] - w * .6, q[1]]), 'rgba(170,255,240,.4)', 5)); st(c, p, 'rgba(3,38,52,.55)', 2.4); }
    for (let i = 0; i < 900; i++) { c.fillStyle = R() > .5 ? 'rgba(200,255,250,.10)' : 'rgba(0,30,45,.13)'; c.fillRect(R() * N, rr(820, N), 1.6, 4); } });
  st(c, J, '#062f3c', 4);
  // hood behind the neck
  const H = sp([[318, 868], [330, 760], [420, 712], [540, 704], [660, 712], [750, 760], [762, 868], [660, 930], [540, 948], [420, 930]]); cloth(c, H, '#24b9b0', '#0f7f80', '#08404f', [340, 720, 720, 940]); st(c, H, '#062f3c', 4);
  const I = sp([[380, 836], [392, 768], [470, 742], [540, 738], [610, 742], [688, 768], [700, 836], [620, 884], [540, 900], [460, 884]]); c.fillStyle = lg(c, 0, 740, 0, 900, '#052a38', '#0a5560'); c.fill(I);
  // neck
  const Nk = sp([[462, 640, 1], [466, 760], [436, 838], [540, 893], [644, 838], [614, 760], [618, 640, 1]]); c.fillStyle = lg(c, 440, 0, 640, 0, '#f1e8fb', '#e3d8f4', '#a99cd4'); c.fill(Nk);
  clip(c, Nk, () => { soft(c, 13, () => { c.fillStyle = 'rgba(92,66,150,.72)'; c.beginPath(); c.ellipse(552, 712, 120, 78, 0, 0, 7); c.fill(); }); for (const p of [[[492, 772], [512, 826], [530, 858]], [[596, 772], [572, 826], [552, 858]]]) soft(c, 2, () => st(c, p, 'rgba(110,84,165,.5)', 5)); }); st(c, Nk, '#4a3d78', 2.6);
  // front hood folds
  for (const s of [-1, 1]) { const X = x => 540 + s * x, F = sp([[X(224), 800], [X(248), 868], [X(196), 940], [X(90), 984], [X(2), 992, 1], [X(12), 912, 1], [X(80), 888], [X(140), 842], [X(162), 784]]); cloth(c, F, s < 0 ? '#5cf0e2' : '#22b0a8', '#169a96', '#0a5f69', [X(200), 790, X(20), 990]); clip(c, F, () => { soft(c, 6, () => st(c, [[X(200), 850], [X(130), 920], [X(20), 965]], 'rgba(3,45,62,.55)', 16)); soft(c, 2, () => st(c, [[X(190), 812], [X(150), 872], [X(70), 912]], 'rgba(200,255,248,.55)', 5)); for (let q = 0; q < 26; q++) { const a = q / 26; c.fillStyle = 'rgba(215,255,250,.75)'; c.save(); c.translate(X(150 - 136 * a + 10), 806 + 128 * a ** .8 - 6 + 8); c.rotate(s * -.6); c.fillRect(-4, -1, 8, 2.2); c.restore(); } }); st(c, F, '#062f3c', 3.4);
    c.fillStyle = '#d9e6ee'; c.beginPath(); c.arc(X(62), 950, 9.5, 0, 7); c.fill(); st(c, new Path2D(`M${X(62) - 9.5} 950 a9.5 9.5 0 1 0 19 0 a9.5 9.5 0 1 0 -19 0`), '#33505e', 2.5); c.fillStyle = '#0b2b38'; c.beginPath(); c.arc(X(62), 951, 4.5, 0, 7); c.fill();
    const D = [[X(62), 952], [X(70), 1000], [X(64), 1046], [X(68), 1100], [X(66), 1180]]; st(c, D, '#25586a', 14); st(c, D, '#f3fbff', 9.5); for (let q = 0; q < 16; q++) { const y = 960 + q * 9; st(c, [[X(66) - 4, y], [X(66) + 4, y + 5]], 'rgba(70,130,150,.55)', 1.6); } }
}
const FACE = [[352, 420], [350, 520], [366, 606], [410, 676], [474, 730], [540, 750], [606, 730], [670, 676], [714, 606], [730, 520], [728, 420], [640, 330], [540, 312], [440, 330]];
function eye(c, x, y, s) { // s: -1 left on screen, 1 right
  if (O.lid) return lidEye(c, x, y, s); eyeOpen(c, x, y, s); }
function lidEye(c, x, y, s) { const X = q => x + s * q, k = O.lid, W = sp([[X(-52), y + 15, 1], [X(-34), y - 23], [X(2), y - 41], [X(38), y - 28], [X(60), y - 4, 1], [X(38), y + 29], [X(4), y + 39], [X(-32), y + 31]]), e = y - 40 + 72 * k, m = q => e + 10 * (q / 50) ** 2 * (k > .8 ? -1 : .3); eyeOpen(c, x, y, s);
  if (k <= .8) { c.save(); c.clip(W); c.fillStyle = lg(c, 0, y - 45, 0, e, '#cdbfe6', '#efe6fa'); c.fill(sp([[X(-80), y - 80, 1], [X(90), y - 80, 1], [X(90), m(60), 1], [X(40), m(40)], [X(0), e + 3], [X(-40), m(40)], [X(-80), m(60), 1]])); c.restore(); }
  if (k > .8) st(c, [[X(-40), y - 14], [X(4), y - 24], [X(44), y - 16]], 'rgba(120,84,160,.4)', 3); { } st(c, [[X(-54), m(54) + 2], [X(-26), m(26) + 1], [X(4), e + 4], [X(36), m(36)], [X(66), m(60) - 3]], '#1d0d1f', 9); }
function eyeOpen(c, x, y, s) {
  const X = q => x + s * q, W = sp([[X(-50), y + 13, 1], [X(-34), y - 21], [X(2), y - 39], [X(38), y - 26], [X(57), y - 3, 1], [X(38), y + 27], [X(4), y + 37], [X(-32), y + 29]]);
  if (!(O.lid > .8)) { soft(c, 9, () => { c.fillStyle = 'rgba(140,96,170,.34)'; c.beginPath(); c.ellipse(x, y - 4, 66, 50, 0, 0, 7); c.fill(); });
  c.fillStyle = lg(c, 0, y - 40, 0, y + 36, '#c9c4ea', '#ffffff', '#f3f0ff'); c.fill(W);
  clip(c, W, () => { const ix = x + O.look[0], iy = y + O.look[1], r = 36; c.fillStyle = rg(c, ix, iy + 7, r, ...O.iris); c.beginPath(); c.arc(ix, iy, r, 0, 7); c.fill();
    for (let i = 0; i < 90; i++) { const a = R() * 2 * PI, q = rr(15, 20), e = rr(25, 35); st(c, [[ix + cos(a) * q, iy + sin(a) * q], [ix + cos(a + .05) * e, iy + sin(a + .05) * e]], R() > .45 ? `rgba(205,255,245,${rr(.15, .6)})` : 'rgba(2,50,70,.4)', rr(.7, 1.7)); }
    c.strokeStyle = '#03283a'; c.lineWidth = 4.5; c.beginPath(); c.arc(ix, iy, r - 1, 0, 7); c.stroke(); c.fillStyle = '#04121f'; c.beginPath(); c.arc(ix, iy, O.pr, 0, 7); c.fill();
    soft(c, 3, () => { c.strokeStyle = 'rgba(190,255,240,.85)'; c.lineWidth = 6; c.beginPath(); c.arc(ix, iy + 1, 25, .35, 2.4); c.stroke(); });
    soft(c, 5, () => st(c, [[X(-54), y - 14], [X(-30), y - 34], [X(4), y - 47], [X(42), y - 34], [X(64), y - 8]], 'rgba(30,14,70,.72)', 21));
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ix - 12, iy - 14, 10.5, 12.5, -.4, 0, 7); c.fill(); c.beginPath(); c.arc(ix + 14, iy + 14, 5, 0, 7); c.fill(); c.fillStyle = 'rgba(255,220,190,.9)'; c.beginPath(); c.arc(ix + 13, iy - 15, 3, 0, 7); c.fill(); });
  st(c, [[X(-34), y + 30], [X(2), y + 39], [X(38), y + 28]], 'rgba(90,50,100,.75)', 3); st(c, [[X(-22), y + 47], [X(6), y + 52], [X(32), y + 45]], 'rgba(130,96,170,.32)', 2.5);
  c.fillStyle = '#1d0d1f'; c.fill(sp([[X(-54), y + 17, 1], [X(-36), y - 23], [X(2), y - 43], [X(40), y - 31], [X(66), y - 11, 1], [X(60), y - 1], [X(37), y - 21], [X(2), y - 32], [X(-32), y - 15]]));
  for (const [q, h, dx, dy] of [[50, -22, 13, -5]]) c.fill(sp([[X(q - 8), y + h, 1], [X(q + dx), y + h + dy, 1], [X(q + 8), y + h + 9, 1]]));
  
  }
  const B = sp([[X(-54), y - 49, 1], [X(-52), y - 68], [X(4), y - 84], [X(52), y - 84], [X(78), y - 60, 1], [X(44), y - 67], [X(2), y - 64]]); c.fillStyle = lg(c, X(-50), 0, X(80), 0, ...O.brow); c.save(); if (O.br) { c.translate(X(10), y - 66 + (O.bh || 0)); c.rotate(s * O.br); c.translate(-X(10), 66 - y); } if (O.sad) { c.translate(X(10), y - 92); c.rotate(-s * -.34); c.translate(-X(10), -y + 74); } c.fill(B); clip(c, B, () => { for (let i = 0; i < 40; i++) { const q = rr(-52, 74); st(c, [[X(q), y - 46], [X(q + 18), y - 88]], R() > .5 ? 'rgba(215,140,90,.5)' : 'rgba(25,6,12,.55)', 1.6); } }); c.restore();
}
function face(c) {
  for (const s of [-1, 1]) { const X = q => 540 + s * (q + (O.ear || 0)), E = sp([[X(178), 482], [X(212), 462], [X(229), 494], [X(222), 552], [X(200), 594], [X(176), 588]]); c.fillStyle = lg(c, X(170), 0, X(230), 0, '#d9c9ec', s < 0 ? '#fff' : '#cbbfe8'); c.fill(E); soft(c, 2, () => st(c, [[X(188), 500], [X(208), 488], [X(213), 520], [X(198), 556]], 'rgba(150,84,140,.75)', 6)); st(c, [[X(190), 526], [X(202), 534], [X(194), 562]], '#8a5a94', 2.5); st(c, E, '#4a3d78', 3); }
  const F = sp(FACE); c.fillStyle = lg(c, 360, 380, 740, 700, '#ffffff', '#fbf7ff', '#cfc4ec'); c.fill(F);
  clip(c, F, () => { soft(c, 22, () => { c.fillStyle = 'rgba(126,104,190,.5)'; c.fill(sp([[760, 380], [704, 480], [700, 590], [640, 690], [540, 744], [560, 800], [800, 760]])); c.fillStyle = 'rgba(255,120,140,.36)'; for (const x of [404, 676]) { c.beginPath(); c.ellipse(x, 598, 50, 28, 0, 0, 7); c.fill(); } }); soft(c, 7, () => { c.fillStyle = 'rgba(90,60,150,.55)'; c.fill(sp([[330, 360], [750, 360], [748, 440], [660, 422], [540, 420], [430, 422], [334, 442]])); });
    for (const x of [384, 398, 412, 664, 678, 692]) st(c, [[x + 7, 588], [x - 2, 606]], 'rgba(235,90,120,.4)', 3); soft(c, 6, () => { c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.ellipse(536, 704, 30, 10, 0, 0, 7); c.fill(); }); });
  st(c, F, '#4a3d78', 3.2); eye(c, 450, 540, -1); eye(c, 630, 540, 1);
  soft(c, 5, () => { c.fillStyle = 'rgba(140,100,180,.42)'; c.fill(sp([[548, 540], [566, 600], [560, 618], [538, 616]])); }); st(c, [[528, 612], [540, 618], [554, 611]], '#7d5a94', 3.4); soft(c, 1.5, () => st(c, [[537, 574], [536, 596]], '#fff', 6));
  if (O.mouth) return O.mouth(c);
  // confident half smile with teeth
  const M = sp([[490, 655, 1], [520, 661], [550, 660], [598, 642, 1], [586, 666], [556, 681], [522, 676]]); c.fillStyle = lg(c, 0, 640, 0, 690, '#4a0f22', '#8f2438'); c.fill(M); clip(c, M, () => { c.fillStyle = lg(c, 0, 645, 0, 672, '#d9d4ee', '#fff'); c.fill(sp([[474, 640], [610, 626], [596, 660], [552, 672], [510, 668]])); for (const x of [512, 531, 551, 571]) st(c, [[x, 650], [x + 1, 672]], 'rgba(150,140,190,.45)', 1.5); soft(c, 3, () => { c.fillStyle = '#ff7f90'; c.beginPath(); c.ellipse(552, 692, 28, 11, 0, 0, 7); c.fill(); }); }); st(c, M, '#3a1230', 3.6); st(c, [[597, 634], [606, 642], [605, 652]], '#6a4680', 3); st(c, [[524, 706], [546, 710], [566, 705]], 'rgba(130,90,160,.5)', 3);
}
function band(c) { c.save(); c.translate(0, -16);
  const B = sp([[338, 398, 1], [430, 374], [540, 366], [650, 374], [742, 398, 1], [744, 462, 1], [650, 436], [540, 428], [430, 436], [336, 462, 1]]);
  c.fillStyle = lg(c, 336, 0, 744, 0, '#17a79f', '#4df0e0', '#8ffff2', '#2cc8be', '#0a6f78'); c.fill(B);
  clip(c, B, () => { soft(c, 5, () => st(c, [[330, 466], [430, 440], [540, 432], [650, 440], [750, 466]], 'rgba(3,60,80,.7)', 18)); soft(c, 3, () => st(c, [[350, 408], [440, 388], [540, 381], [620, 385]], 'rgba(255,255,255,.75)', 7)); for (let x = 340; x < 744; x += 5) { const y = 398 - 32 * cos((x - 540) / 204 * PI / 2); st(c, [[x, y], [x, y + 64]], 'rgba(0,70,85,.16)', 1.5); } for (const [x, k] of [[372, 8], [392, -7], [690, 9], [712, -6]]) { soft(c, 2.5, () => st(c, [[x, 380], [x + k, 415], [x - k, 456]], 'rgba(2,55,72,.55)', 6)); } for (const d of [9, 53]) for (let x = 346; x < 738; x += 13) { const f = q => 398 - 32 * cos((q - 540) / 204 * PI / 2) + d; st(c, [[x, f(x)], [x + 7, f(x + 7)]], 'rgba(230,255,252,.8)', 2); } }); st(c, B, '#05404e', 3.6); c.restore();
}
function tails(c) { for (const [p, w, a] of [[[[742, 428], [820, 470], [880, 440], [968, 492]], 21, '#118f90'], [[[742, 424], [812, 398], [880, 400], [960, 340]], 24, '#2cd2c6']]) { const l = [], r = []; p.forEach((q, i) => { const n = p[Math.min(3, i + 1)], m = p[Math.max(0, i - 1)], L = hypot(n[0] - m[0], n[1] - m[1]), ww = w * (.55 + .28 * i); l.push([q[0] - (n[1] - m[1]) / L * ww * .6, q[1] + (n[0] - m[0]) / L * ww * .6]); r.unshift([q[0] + (n[1] - m[1]) / L * ww * .6, q[1] - (n[0] - m[0]) / L * ww * .6]); }); l[3][2] = r[0][2] = 1; const P = sp([...l, [p[3][0] - 18, p[3][1] + (w > 22 ? 12 : -8), 1], ...r]); c.fillStyle = lg(c, 740, 0, 960, 0, '#0b6a74', a, '#7ff7ea'); c.fill(P); clip(c, P, () => { soft(c, 4, () => st(c, p.map(q => [q[0], q[1] + 9]), 'rgba(2,60,78,.6)', 10)); soft(c, 2, () => st(c, p.map(q => [q[0], q[1] - 8]), 'rgba(235,255,252,.7)', 4)); }); st(c, P, '#05404e', 3.4); } }
function hairBack(c) { for (const a of [[330, 470, 34, 240, 590, -30], [350, 560, 30, 300, 684, -22], [750, 470, 34, 842, 590, 30], [730, 560, 30, 782, 684, 22], [330, 420, 44, 176, 480, -42], [750, 420, 44, 906, 486, 42], [340, 370, 52, 150, 340, -50], [740, 370, 52, 934, 346, 50], [370, 330, 56, 214, 178, -52], [710, 330, 56, 872, 186, 52], [450, 300, 60, 352, 84, -50], [640, 300, 60, 752, 92, 48], [540, 300, 66, 590, 46, 44]]) lock(c, ...a, 1); }
function hairTop(c) { for (const a of [[348, 400, 36, 196, 402, -40], [732, 400, 36, 884, 408, 40], [362, 376, 44, 190, 258, -52], [718, 376, 44, 890, 266, 52], [402, 366, 48, 276, 134, -56], [678, 366, 48, 812, 140, 54], [612, 360, 52, 690, 66, 50], [470, 360, 52, 446, 58, -52], [545, 362, 52, 560, 98, 46]]) lock(c, ...a); }
function hairFront(c) { c.save(); c.translate(0, -26); for (const a of [[372, 378, 30, 286, 240, -30], [708, 378, 30, 800, 252, 30], [424, 368, 32, 372, 196, -34], [656, 368, 32, 724, 204, 32], [488, 362, 32, 506, 168, -30], [596, 362, 32, 634, 176, 28], [543, 362, 28, 572, 214, 22]]) lock(c, ...a); c.restore(); }
function bangs(c) { for (const a of [[350, 352, 22, 338, 580, -22], [372, 350, 18, 366, 486, -14], [730, 352, 22, 744, 580, 22], [708, 350, 18, 716, 490, 14], [470, 326, 21, 410, 462, 26], [512, 322, 22, 492, 484, 24]]) { soft(c, 7, () => { c.save(); c.globalAlpha = .34; st(c, [[a[0] + 8, a[1] + 60], [a[3] + 8, a[4] + 4]], '#3a1a60', a[2] * .7); c.restore(); }); lock(c, ...a); } }
