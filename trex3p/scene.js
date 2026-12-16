// ================= T-REX (painted 2D) — PHONE / QUITTER / FOCUSED. Only the focused one finds the gap. 40 s =================
BLOOM = 0.4; window.GRAINK = 0.12;
const V = 5.4, TFIN = 33, DEC = 0.7;
const mkTH = (sky, sun, mx, fogC, rA, rB, treeC, nearC, ground, path, fgC) => ({ sky, moon: { x: mx, y: 0.32, r: 0.1, col: sun }, stars: 30, clouds: 'rgba(20,20,16,.4)',
  layers: [['ridge', -170, rA, 26, 0, 5, 2.2], ['fog', 1.5, -100, 5, fogC, 0.4], ['ridge', -70, rB, 8, -1, 7, 1.2], [-40, 5, 'palm', treeC, 7, 11], ['fog', 0.6, -28, 2.6, fogC, 0.32], ['ground'], [-12, 2.4, 'fern', nearC, 1.2, 2.2, { dens: 0.7 }], [-8, 5, 'palm', nearC, 5, 8, { dens: 0.55 }], [-3.4, 2.6, 'rock', nearC, 0.3, 0.7, { dens: 0.5 }], [-1.4, 1.5, 'grass', nearC, 0.4, 0.8, { dens: 0.6 }]],
  ground, path, fg: ['fern', fgC, 2.0, 0.9, 1.5] });
const TH_P = mkTH(['#04121a', '#0e3a44', '#4a8a80'], '#eaffff', 0.74, '#8ad0c0', '#123a3a', '#0a2a2c', '#0a2024', '#061416', ['#040e0e', '#1a3a34'], '#22362e', '#020806');
const TH_Q = mkTH(['#0c0a1a', '#2c1e48', '#8a6a9a'], '#fff0ff', 0.3, '#b8a0d0', '#261c3e', '#1a1430', '#141026', '#0c0a18', ['#08060e', '#241e36'], '#2c2638', '#040208');
const TH_F = mkTH(['#140604', '#4a1608', '#e07028'], '#fff0b0', 0.7, '#f09050', '#3a1008', '#280a06', '#1a0804', '#100402', ['#0c0402', '#3a1a0c'], '#4a2a14', '#060200');
const PANELS = [
  { name: 'PHONE', sub: 'Wants the perfect shot.', col: '#3aa8ff', glow: 'rgba(70,170,255,0.65)', x0: 0, stamp: 'CHOMPED', outT: 11.0, ts: 8.8, TH: TH_P, acc: null },
  { name: 'QUITTER', sub: 'Stops when it hurts.', col: '#b46bff', glow: 'rgba(180,110,255,0.65)', x0: 500, stamp: 'STOMPED', outT: 19.6, ts: 16.6, TH: TH_Q, acc: null },
  { name: 'FOCUSED', sub: 'Looks for the way out.', col: '#ff2a3d', glow: 'rgba(255,55,70,0.7)', x0: 1000, stamp: '', outT: 99, ts: 99, TH: TH_F, acc: 'hero' },
];
const [PHN, QUI, FOC] = PANELS;
function RX(P, t) { if (t < P.ts) return P.x0 + V * t; const r0 = P.x0 + V * P.ts; const m = Math.min(t - P.ts, DEC); return r0 + V * (m - m * m / (2 * DEC)); }
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.08); P.ch.seed = P.x0; P.meters = t => Math.round(RX(P, Math.min(t, P.outT)) - P.x0); });
const RZ = 0.9, TZ = -0.7, TSC = 1.1, AZ = 1.25;
const XG = RX(FOC, 33.0) + 3.0;   // rock arch (final)
let CUR = FOC;
function BG2D(t, P) { CUR = P || FOC; paintBG(t, CUR.TH); }
// ---------- T-rex state ----------
const TR = { x: 0, ph: 0, lean: 0, dip: 0, jaw: 0.1, lift: 0, freeze: -1, stuck: 0, shake: 0 };
function legPts(ph, lift) { const a = 0.5 * Math.sin(ph), hy = 2.5; const H = [0, hy]; const K = [H[0] + 1.2 * Math.sin(a + 0.25), hy - 1.2 * Math.cos(a + 0.25) + 0.5 * lift], An = [K[0] + 1.0 * Math.sin(a - 0.7), K[1] - 1.0 * Math.cos(a - 0.7) + 0.5 * lift], Ft = [An[0] + 0.65 * Math.sin(a + 0.5), An[1] - 0.65 * Math.cos(a + 0.5)]; return [H, K, An, Ft]; }
const swingLift = ph => 0.35 * Math.max(0, Math.cos(ph));
function snoutLocal() { const piv = [1.2, 2.85], p = [3.35, 2.95], a = -TR.dip; const dx = p[0] - piv[0], dy = p[1] - piv[1]; const q = [piv[0] + dx * Math.cos(a) - dy * Math.sin(a), piv[1] + dx * Math.sin(a) + dy * Math.cos(a)]; const L = -TR.lean, hp = [0, 2.5]; const ex = q[0] - hp[0], ey = q[1] - hp[1]; return [hp[0] + ex * Math.cos(L) - ey * Math.sin(L), hp[1] + ex * Math.sin(L) + ey * Math.cos(L)]; }
function setTR(P, t) { const tx = RX(P, t); TR.x = tx - 6.6 + 0.5 * Math.sin(t * 0.55); TR.ph = t * 5.2; TR.lean = 0.05 * Math.sin(t * 5.2 * 2); TR.dip = 0.05; TR.jaw = 0.12 + 0.08 * Math.sin(t * 2); TR.lift = 0; TR.stuck = 0;
  if (P === PHN) { const b = prog(t, 10.4, 10.95), r = ease(prog(t, 11.2, 12.0)); const xs = RX(P, 11.0); const u = ease(prog(t, 9.2, 10.6)); TR.dip = 0.62 * Math.sin(Math.PI * 0.5 * b) * (1 - r); TR.lean = 0.18 * b * (1 - r); TR.jaw = Math.max(TR.jaw, 1.0 * win(t, 10.2, 10.92, 0.25), 0.2 * (1 - r)); TR.x = lerp(TR.x, xs + 0.15 - snoutLocal()[0] * TSC, u); }
  if (P === QUI) { const xs = RX(P, 19.6); const u = ease(prog(t, 17.6, 19.0)); const fx = legPts(Math.PI / 2, 0)[3][0] * TSC; TR.x = lerp(TR.x, xs - fx + 0.1, u); TR.jaw = Math.max(TR.jaw, win(t, 18.2, 19.2, 0.2) * 0.9); if (t > 18.8) { TR.ph = Math.PI / 2 + 2 * Math.PI * Math.floor(18.8 * 5.2 / (2 * Math.PI)); TR.freeze = 1; TR.lift = 1.6 * win(t, 18.8, 19.6, 0.4) * (t < 19.6 ? 1 : 0); TR.lean = -0.1 * TR.lift; } }
  if (P === FOC) { const u = ease(prog(t, 26.0, 29.5)); TR.x = lerp(TR.x, tx - 4.4, u); TR.jaw = Math.max(TR.jaw, win(t, 28.6, 32.6, 0.4) * 0.7);
    if (t >= 33.0) { const T1 = 34.4; const xr = XG + 1.9 - snoutLocal0x() * TSC; if (t < T1) TR.x = lerp(tx - 4.4, xr - 0.4, ease(prog(t, 33.0, T1))); else { TR.stuck = 1; TR.ph = T1 * 5.2; TR.dip = 0.6 + 0.04 * Math.sin(t * 22) * prog(t, 34.8, 35.6); TR.jaw = 0.6 + 0.4 * Math.sin(t * 9) ** 2; TR.lean = 0.2 + 0.03 * Math.sin(t * 16); TR.x = XG + 2.0 - snoutLocal()[0] * TSC - 0.15 * Math.sin(Math.min(1, (t - T1) / 0.4) * Math.PI); } if (t < T1) { TR.dip = 0.6 * prog(t, 33.6, T1); TR.lean = 0.2 * prog(t, 33.6, T1); TR.jaw = 0.8 * prog(t, 33.6, T1); } } } }
const snoutLocal0x = () => { const d = TR.dip, l = TR.lean; TR.dip = 0.05; TR.lean = 0; const x = snoutLocal()[0]; TR.dip = d; TR.lean = l; return x; };
// ---------- runners ----------
const FILM = t => ({ lean: -0.05, head: 0.05, L: [0.15, -0.1, 0.2], R: [-0.1, 0, 0.2], aL: [1.5, 0.2, 0.9, 0], aR: [1.5, 0.2, 0.9, 0] });
const HKNEE = t => ({ lean: 0.75 + 0.05 * Math.sin(t * 8), head: -0.4, py: -0.15, L: [0.5, -0.5, 0.18], R: [0.3, -0.4, 0.18], aL: [0.8, 0.2, 0.3, 0], aR: [0.8, 0.2, 0.3, 0] });
function placeRunner(P, t) { const c = P.ch; c.root.visible = true; c.grey = 0; c.bodyCol = null; c.shadeCol = null; c.olCol = null; c.glowCol = P.glow; c.glowK = 0.45; c.acc = P.acc; c.prop = null; c.prop2 = null; c.alpha = 1; c.clipY = null; c.eyes = null;
  let x = RX(P, t), pose = runPose(x * Math.PI / 1.15, 1, 0), fw = [1, 0, 0]; const u = ease(prog(t, P.ts, P.ts + DEC)); c.grey = prog(t, P.outT - 0.1, P.outT + 0.4);
  if (P === PHN) { if (t > P.ts) { pose = mixPose(pose, FILM(t), u); fw = [lerp(1, -1, u), 0, 0.3 * u]; c.prop = 'camera'; } say(c, 'THIS WILL GO VIRAL!', win(t, 9.0, 10.3, 0.1)); if (t >= 10.95) { c.root.visible = false; return x; } }
  if (P === QUI) { if (t > P.ts) pose = mixPose(pose, HKNEE(t), u); say(c, 'I CAN\'T... TOO HARD.', win(t, 16.9, 18.4, 0.1)); if (t >= 19.6) { pelAt(c, [x, 0.14, RZ], LIE, [0, 1, 0], [1, 0, 0]); return x; } }
  if (P === FOC) { say(c, 'LOOK FOR A WAY OUT.', win(t, 23.8, 25.4, 0.12)); say(c, 'IT\'S TOO FAST...', win(t, 29.4, 31.0, 0.12)); say(c, 'THERE! THE GAP!', win(t, 31.6, 32.7, 0.1)); if (t > 33.0) { c.glowK = 0.85; c.glowCol = 'rgba(255,60,60,0.9)'; } }
  runAt(c, x, RZ, pose, fw, 0.02); return x; }
function PANEL_WORLD(P, t) { PANELS.forEach(Q => Q.ch.root.visible = false); setTR(P, t); placeRunner(P, t); const cx = RX(P, Math.min(t, P.outT + 0.6)) - 2.8;
  return { cp: [cx, 2.2, 8.8], look: [cx, 2.4, 0], fov: 38 }; }
function PANEL_POST(P, t, y0, hh) { paintFG(t, P.TH); filmFX(t, y0, hh, 'rgba(190,200,140,.10)'); }
const FINAL_CH = FOC.ch;
function FINAL_WORLD(t) { PANELS.forEach(Q => Q.ch.root.visible = false); setTR(FOC, t); const x = placeRunner(FOC, t);
  const C0 = { cp: [x + 3.2, 1.3, 8.2], look: [x - 2.2, 2.5, 0], fov: 56 }, CB = { cp: [XG + 3.2, 2.0, 12.5], look: [XG + 1.6, 2.2, 0], fov: 56 };
  if (t < 34.2) return C0; if (t < 37.2) return mixCam(C0, CB, ease(prog(t, 34.2, 35.0)));
  return mixCam(CB, { cp: [x - 0.8, 1.6, 9.0], look: [x - 0.8, 1.8, 0], fov: 54 }, ease(prog(t, 37.2, 37.6))); }
function POST(t) { paintFG(t, TH_F); filmFX(t, 0, H, 'rgba(230,150,90,.10)'); }
SHAKE = t => 0.05 * pulse(t, 19.6, 0.3) + 0.04 * pulse(t, 11.0, 0.2) + 0.08 * pulse(t, 34.4, 0.45);
// ---------- illustrated T-rex ----------
const TG = '#4a5a2a', TG2 = '#32401c', BEL = '#c8b88a', STR = 'rgba(30,20,5,.55)';
const inkT = (A, p, c, o = {}) => inkShape(A, p, c, { loCol: '#0c1004', lo: 0.55, hi: 0.18, lwk: 0.9, ...o });
function tLeg(A, ph, lift, far) { const [Hp, K, An, Ft] = legPts(ph, lift); const col = far ? TG2 : TG;
  inkT(A, () => { octx.moveTo(Hp[0] - 0.7, Hp[1] + 0.3); octx.quadraticCurveTo(Hp[0] + 0.8, Hp[1] + 0.45, K[0] + 0.25, K[1] + 0.05); octx.lineTo(K[0] - 0.2, K[1] - 0.1); octx.quadraticCurveTo(Hp[0] - 0.75, Hp[1] - 0.3, Hp[0] - 0.7, Hp[1] + 0.3); }, col, { sy: [K[1], Hp[1] + 0.4] });
  inkT(A, ribb([K, An], u => 0.32 - 0.14 * u), col, { shade: false }); inkT(A, ribb([An, Ft], u => 0.16 - 0.04 * u), col, { shade: false });
  for (let i = 0; i < 3; i++) { const b = [Ft[0] - 0.08 + i * 0.1, Ft[1] + 0.02], e = [Ft[0] + 0.15 + i * 0.12, Ft[1] - 0.06]; inkT(A, ribb([b, e], u => 0.07 * (1 - u) + 0.015), '#e8dcc0', { shade: false, lwk: 0.5 }); } }
function trexArt(A, t) { octx.scale(TSC, TSC); A.lw /= TSC; const hy = 2.5 + 0.06 * Math.abs(Math.sin(TR.ph));
  tLeg(A, TR.ph + Math.PI, swingLift(TR.ph + Math.PI), true);
  octx.save(); octx.translate(0, 2.5); octx.rotate(-TR.lean); octx.translate(0, -2.5); octx.translate(0, hy - 2.5);
  // tail
  const tp = []; for (let i = 0; i <= 18; i++) { const u = i / 18; tp.push([-0.9 - 3.6 * u, 2.75 - 0.25 * u + 0.25 * Math.sin(t * 3.0 - u * 3) * u]); } inkT(A, ribb(tp, u => 0.62 * (1 - u) + 0.04), TG, { sy: [2.0, 3.4], inner: () => { octx.strokeStyle = STR; octx.lineWidth = 0.09; for (let i = 3; i < 17; i += 3) { const p = tp[i]; octx.beginPath(); octx.moveTo(p[0] + 0.1, p[1] + 0.5 * (1 - i / 18)); octx.lineTo(p[0] - 0.1, p[1] + 0.1); octx.stroke(); } } });
  // far arm
  inkT(A, ribb([[1.15, 2.35], [1.35, 2.05], [1.5, 2.15]], 0.06), TG2, { shade: false, lwk: 0.6 });
  // body
  inkT(A, () => { octx.moveTo(-1.1, 3.05); octx.bezierCurveTo(-0.3, 3.45, 0.9, 3.35, 1.35, 3.05); octx.quadraticCurveTo(1.6, 2.7, 1.45, 2.3); octx.bezierCurveTo(1.0, 1.75, -0.2, 1.75, -0.8, 2.2); octx.quadraticCurveTo(-1.2, 2.5, -1.1, 3.05); }, TG, { sy: [1.8, 3.4],
    inner: () => { octx.fillStyle = BEL; octx.beginPath(); octx.moveTo(1.5, 2.55); octx.quadraticCurveTo(1.2, 1.8, 0.0, 1.85); octx.quadraticCurveTo(-0.6, 1.9, -0.9, 2.2); octx.lineTo(-0.9, 1.7); octx.lineTo(1.6, 1.7); octx.fill(); octx.strokeStyle = 'rgba(90,70,30,.6)'; octx.lineWidth = 0.025; for (let i = 0; i < 7; i++) { octx.beginPath(); octx.moveTo(-0.5 + i * 0.3, 1.85 + 0.05 * Math.sin(i)); octx.quadraticCurveTo(-0.45 + i * 0.3, 2.0, -0.4 + i * 0.3, 2.1 + 0.08 * Math.sin(i * 0.7)); octx.stroke(); }
      octx.strokeStyle = STR; octx.lineWidth = 0.1; for (let i = 0; i < 6; i++) { const x = -0.8 + i * 0.38; octx.beginPath(); octx.moveTo(x, 3.2); octx.quadraticCurveTo(x + 0.12, 2.9, x + 0.02, 2.6); octx.stroke(); }
      octx.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 60; i++) { octx.beginPath(); octx.arc(-1 + 2.5 * rnd(i), 2.4 + 0.9 * rnd(i + 3), 0.03, 0, 7); octx.fill(); } } });
  // neck + head (dip pivots at neck)
  octx.save(); octx.translate(1.2, 2.85); octx.rotate(-TR.dip); octx.translate(-1.2, -2.85);
  inkT(A, () => { octx.moveTo(1.0, 3.2); octx.quadraticCurveTo(1.6, 3.6, 2.0, 3.45); octx.lineTo(2.1, 2.75); octx.quadraticCurveTo(1.6, 2.4, 1.2, 2.5); octx.closePath(); }, TG, { sy: [2.4, 3.6] });
  const J = [1.95, 2.95], ja = 0.55 * TR.jaw;
  octx.save(); octx.translate(...J); octx.rotate(-ja); octx.translate(-J[0], -J[1]);   // lower jaw
  inkT(A, () => { octx.moveTo(1.85, 3.0); octx.lineTo(3.05, 2.88); octx.quadraticCurveTo(3.15, 2.8, 3.02, 2.72); octx.quadraticCurveTo(2.4, 2.62, 1.95, 2.68); octx.quadraticCurveTo(1.82, 2.8, 1.85, 3.0); }, TG, { sy: [2.65, 3.0], inner: () => { octx.fillStyle = BEL; octx.beginPath(); octx.moveTo(2.0, 2.7); octx.quadraticCurveTo(2.5, 2.64, 3.0, 2.73); octx.lineTo(2.95, 2.78); octx.quadraticCurveTo(2.5, 2.72, 2.0, 2.78); octx.fill(); } });
  octx.fillStyle = '#f2ead0'; for (let i = 0; i < 8; i++) { const x = 2.1 + i * 0.11; octx.beginPath(); octx.moveTo(x, 2.92); octx.lineTo(x + 0.04, 3.04); octx.lineTo(x + 0.08, 2.92); octx.fill(); } octx.restore();
  if (TR.jaw > 0.2) inkT(A, () => { octx.moveTo(1.95, 2.98); octx.lineTo(3.1, 2.98); octx.lineTo(3.0, 2.98 - 0.9 * ja); octx.lineTo(2.0, 2.9); octx.closePath(); }, '#5a0c0a', { shade: false, lwk: 0.5 });
  inkT(A, () => { octx.moveTo(1.75, 3.05); octx.quadraticCurveTo(1.8, 3.7, 2.4, 3.62); octx.quadraticCurveTo(2.9, 3.5, 3.3, 3.28); octx.quadraticCurveTo(3.42, 3.12, 3.3, 3.0); octx.lineTo(1.95, 2.96); octx.closePath(); }, TG, { sy: [2.95, 3.7], inner: () => { octx.strokeStyle = STR; octx.lineWidth = 0.08; octx.beginPath(); octx.moveTo(2.0, 3.55); octx.lineTo(2.15, 3.1); octx.stroke(); octx.beginPath(); octx.moveTo(2.6, 3.0); octx.quadraticCurveTo(2.9, 3.1, 3.25, 3.02); octx.stroke(); } });
  octx.fillStyle = '#f2ead0'; for (let i = 0; i < 9; i++) { const x = 2.05 + i * 0.12; octx.beginPath(); octx.moveTo(x, 3.0); octx.lineTo(x + 0.045, 2.84 - 0.03 * (i % 2)); octx.lineTo(x + 0.09, 3.0); octx.fill(); }
  inkT(A, () => { octx.moveTo(2.15, 3.52); octx.quadraticCurveTo(2.4, 3.72, 2.62, 3.55); octx.lineTo(2.55, 3.48); octx.closePath(); }, TG2, { shade: false, lwk: 0.6 });
  octx.save(); octx.fillStyle = '#ffb020'; octx.shadowColor = '#ff9000'; octx.shadowBlur = 0.1 * A.k * TSC; octx.beginPath(); octx.ellipse(2.38, 3.42, 0.065, 0.045, 0, 0, 7); octx.fill(); octx.restore(); octx.fillStyle = '#100'; octx.beginPath(); octx.ellipse(2.39, 3.42, 0.015, 0.04, 0, 0, 7); octx.fill();
  octx.fillStyle = '#100'; octx.beginPath(); octx.ellipse(3.22, 3.22, 0.04, 0.025, 0.3, 0, 7); octx.fill(); octx.restore();
  // near arm (tiny)
  inkT(A, ribb([[1.2, 2.3], [1.45, 2.0], [1.62, 2.1]], 0.07), TG, { shade: false, lwk: 0.7 }); for (let i = 0; i < 2; i++) inkT(A, ribb([[1.62, 2.1], [1.72, 2.02 + i * 0.08]], 0.025), '#e8dcc0', { shade: false, lwk: 0.4 });
  octx.restore();
  tLeg(A, TR.ph, TR.lift || swingLift(TR.ph), false); }
// ---------- rock arch ----------
function archPath(holeOnly) { octx.moveTo(-0.4, 0); octx.bezierCurveTo(-0.9, 2.5, -0.2, 5.2, 1.0, 5.8); octx.bezierCurveTo(2.2, 6.4, 3.8, 5.6, 4.3, 4.2); octx.bezierCurveTo(4.7, 2.8, 4.6, 1.0, 4.9, 0); octx.closePath(); octx.moveTo(0.7, 0); octx.lineTo(3.5, 0); octx.bezierCurveTo(3.5, 1.4, 3.0, 2.3, 2.1, 2.35); octx.bezierCurveTo(1.2, 2.35, 0.7, 1.4, 0.7, 0); octx.closePath(); }
function drawArch(t) { art(XG, 0, AZ, 1, A => { octx.save(); octx.beginPath(); archPath(); octx.fillStyle = '#5a3a26'; octx.fill('evenodd'); octx.clip('evenodd'); const g = octx.createLinearGradient(0, 6, 4.5, 0); g.addColorStop(0, '#8a5e3a'); g.addColorStop(0.6, '#4a2c1a'); g.addColorStop(1, '#2a160c'); octx.fillStyle = g; octx.fillRect(-1, 0, 7, 7);
  octx.strokeStyle = 'rgba(20,8,2,.55)'; octx.lineWidth = 0.06; for (let i = 0; i < 9; i++) { octx.beginPath(); octx.moveTo(-0.5 + rnd(i) * 4.5, 0.6 + rnd(i + 3) * 5); octx.lineTo(-0.3 + rnd(i + 5) * 4.5, 0.4 + rnd(i + 7) * 5); octx.stroke(); } octx.fillStyle = '#3a5a22'; for (let i = 0; i < 6; i++) { octx.beginPath(); octx.ellipse(0.3 + i * 0.7, 5.6 - Math.abs(i - 2.5) * 0.25, 0.45, 0.2, 0, 0, 7); octx.fill(); } octx.restore();
  octx.beginPath(); archPath(); octx.strokeStyle = INK; octx.lineWidth = A.lw; octx.stroke(); }); }
function runnerShadow(P) { const c = P.ch; if (!c.root.visible) return; const v = WPo(c.pelvis); if (v.y > 1.3) return; const q = G(v.x, 0.02, v.z), k = kAt(q); octx.fillStyle = 'rgba(0,0,0,.45)'; octx.beginPath(); octx.ellipse(q.x, q.y, 0.45 * k, 0.07 * k, 0, 0, 7); octx.fill(); }
function TOON(t, ph, P) { CUR = P || FOC; if (ph === 0) { runnerShadow(CUR); const sh = G(TR.x - 0.3, 0.02, TZ), k = kAt(sh); octx.fillStyle = 'rgba(0,0,0,.4)'; octx.beginPath(); octx.ellipse(sh.x, sh.y, 2.2 * k, 0.16 * k, 0, 0, 7); octx.fill(); art(TR.x, 0, TZ, 1, A => trexArt(A, t)); }
  else { if (CUR === FOC && t > 30) drawArch(t); if (CUR === PHN && t > 10.9 && t < 12.2) { const q = G(RX(PHN, 11), 0.6, RZ), k = kAt(q); glowAt(q.x, q.y, 60, '#ffffff', 0.3 * (1 - prog(t, 10.9, 11.4))); } if (CUR === PHN && t > 9.6 && t < 10.9 && Math.sin(t * 20) > 0.6) { const h = WPo(PHN.ch.neck); const q = G(h.x - 0.35, h.y - 0.1, h.z); glowAt(q.x, q.y, 70, '#ffffff', 0.6); }
    if (CUR === FOC && t > 34.4 && t < 36) { const q = G(XG + 1.2, 1.5, AZ), k = kAt(q); octx.save(); octx.fillStyle = '#6a4a30'; for (let i = 0; i < 10; i++) { const f = t - 34.4, vx = (rnd(i) - 0.7) * 3, vy = 1 + 2 * rnd(i + 4); const p = G(XG + 0.8 + vx * f, Math.max(0, 1.8 + vy * f - 4.9 * f * f), AZ + 0.1); octx.fillRect(p.x - 5, p.y - 5, 10, 10); } octx.restore(); } } }
window.TOON = TOON; window.BG2D = BG2D;
const CAPS3 = [[0.4, 4.75, 'JURASSIC VALLEY. 3 SURVIVORS.', '#fff'], [5.1, 7.5, 'SOMETHING HUGE IS COMING.', '#ffe0a0'], [7.6, 12.4, 'PHONE WANTED THE SHOT...', '#8fcaff'], [12.6, 15.4, '...THE T-REX GOT HIM.', '#8fcaff'],
  [15.6, 19.8, 'QUITTER STOPPED TO REST.', '#d3a6ff'], [20.0, 23.3, 'HE NEVER GOT UP.', '#d3a6ff'], [23.5, 27.6, 'FOCUSED LOOKED AHEAD.', '#ffb0b8'], [27.8, 32.75, 'THE T-REX IS FASTER...', '#ff2a3d']];
const FINAL_PILL = 'FOCUSED', FINAL_SUB = 'LOOKS FOR THE WAY OUT.';
const FINAL_TEXT = [[33.4, 35.0, 'HE FOUND THE GAP.', '#fff', 40, 160], [35.3, 39.2, 'STAY FOCUSED. FIND A WAY.', RED, 52, 170]];
