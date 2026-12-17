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
