// ================= CYCLOPS (painted 2D) — LAZY / SHOW-OFF / STEADY. Giant chases three sailors on his island. 40 s =================
BLOOM = 0.4; window.GRAINK = 0.12;
const V = 5.4, TFIN = 33, DEC = 0.7;
const mkTH = (sky, sun, mx, fogC, rA, rB, treeC, nearC, ground, path, fgC) => ({ sky, moon: { x: mx, y: 0.3, r: 0.12, col: sun }, stars: 20, clouds: 'rgba(30,16,20,.4)',
  layers: [['ridge', -170, rA, 16, 0, 3, 1.5], ['fog', 1.0, -100, 4, fogC, 0.4], ['ridge', -70, rB, 7, -1, 7, 1.4], [-38, 6, 'palm', treeC, 6, 9], ['fog', 0.5, -26, 2.2, fogC, 0.3], ['ground'], [-10, 3.4, 'rock', nearC, 0.6, 1.4, { dens: 0.6 }], [-7, 6, 'palm', nearC, 4, 6, { dens: 0.5 }], [-1.4, 1.5, 'grass', nearC, 0.4, 0.8, { dens: 0.6 }]],
  ground, path, fg: ['fern', fgC, 2.4, 0.8, 1.3] });
const TH_A = mkTH(['#071420', '#1a4a5a', '#7ab0a8'], '#fff6e0', 0.72, '#a8d8d0', '#1c4048', '#123038', '#0e2428', '#0a1a1e', ['#081214', '#264048'], '#30403e', '#03080a');
const TH_B = mkTH(['#0e0a1c', '#3a2250', '#b07a9a'], '#ffe8f0', 0.28, '#c8a0c8', '#2e1e44', '#201632', '#1a1228', '#120c1c', ['#0a0812', '#2a2036'], '#34283a', '#050308');
const TH_C = mkTH(['#160608', '#5a1a14', '#e08040'], '#ffe0a0', 0.7, '#f0a070', '#401812', '#2a0e0c', '#1e0a08', '#140606', ['#0e0505', '#3e1a12'], '#4a2a1a', '#060202');
const PANELS = [
  { name: 'LAZY', sub: 'Needs a break.', col: '#3aa8ff', glow: 'rgba(70,170,255,0.65)', x0: 0, stamp: 'SMASHED', outT: 11.0, ts: 8.6, TH: TH_A, acc: null },
  { name: 'SHOW-OFF', sub: 'Wants attention.', col: '#b46bff', glow: 'rgba(180,110,255,0.65)', x0: 500, stamp: 'GRABBED', outT: 19.6, ts: 16.8, TH: TH_B, acc: 'glasses' },
  { name: 'STEADY', sub: 'Same pace. Every day.', col: '#ff2a3d', glow: 'rgba(255,55,70,0.7)', x0: 1000, stamp: '', outT: 99, ts: 99, TH: TH_C, acc: 'hero' },
];
const [LZY, SHO, STE] = PANELS;
function RX(P, t) { if (t < P.ts) return P.x0 + V * t; const r0 = P.x0 + V * P.ts; const m = Math.min(t - P.ts, DEC); return r0 + V * (m - m * m / (2 * DEC)); }
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.08); P.ch.seed = P.x0; P.meters = t => Math.round(RX(P, Math.min(t, P.outT)) - P.x0); });
const RZ = 0.9, CZ = -0.8, CS = 1.0;
let CUR = STE;
function BG2D(t, P) { CUR = P || STE; paintBG(t, CUR.TH); }
// ---------- cyclops state + skeleton (local metres, facing +x, origin = ground under hips) ----------
const CY = { x: 0, ph: 0, lean: 0.12, crouch: 0, a1: 0.3, a2: 0.2, f1: 0.2, f2: 0.3, fall: 0, look: 0, roar: 0, dust: [] };
function cySkel() { const bob = 0.07 * Math.abs(Math.sin(CY.ph)) * (1 - CY.fall); const hy = 2.0 - 0.55 * CY.crouch + bob; const L = CY.lean;
  const rot = p => { const dx = p[0], dy = p[1] - hy, c = Math.cos(L), s = Math.sin(L); return [dx * c + dy * s, hy - dx * s + dy * c]; };
  const arm = (S, a1, a2) => { const E = [S[0] + Math.sin(a1), S[1] - Math.cos(a1)]; const Wr = [E[0] + 0.95 * Math.sin(a1 + a2), E[1] - 0.95 * Math.cos(a1 + a2)]; return [S, E, Wr]; };
  const Sn = rot([0.25, hy + 1.45]), Sf = rot([0.0, hy + 1.5]);
  return { hy, rot, near: arm(Sn, CY.a1, CY.a2), far: arm(Sf, CY.f1, CY.f2), head: rot([0.42, hy + 2.12]) }; }
const clubDir = () => CY.a1 + CY.a2 + 0.15;
const toW = p => { const piv = [0.9, 0], a = -CY.fall * 1.42; const dx = p[0] - piv[0], dy = p[1]; const q = [piv[0] + dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)]; return [CY.x + q[0] * CS, q[1] * CS]; };
function clubTipW() { const k = cySkel(), W2 = k.near[2], d = clubDir(); return toW([W2[0] + 2.2 * Math.sin(d), W2[1] - 2.2 * Math.cos(d)]); }
function farHandW() { return toW(cySkel().far[2]); }
const SW = (t, a, b, c) => { // club swing: walk -> windup (a..b) -> strike (b..c) -> recover
  const w = ease(prog(t, a, b)), s = prog(t, b, c), r = ease(prog(t, c + 0.6, c + 1.4)); let a1 = lerp(0.35 + 0.25 * Math.sin(CY.ph), 3.3, w); a1 = lerp(a1, 0.62, s * s); a1 = lerp(a1, 0.35 + 0.25 * Math.sin(CY.ph), r); CY.a1 = a1; CY.a2 = lerp(0.25, 0.05, w * (1 - r)); CY.lean = lerp(0.12, 0.42, s * (1 - r)); };
function setCY(P, t) { const tx = RX(P, t); CY.x = tx - 6.2 + 0.4 * Math.sin(t * 0.5); CY.ph = t * 4.2; CY.lean = 0.12; CY.crouch = 0; CY.a1 = 0.35 + 0.25 * Math.sin(CY.ph); CY.a2 = 0.25; CY.f1 = -0.3 * Math.sin(CY.ph); CY.f2 = 0.35; CY.fall = 0; CY.roar = 0.15 + 0.1 * Math.sin(t * 3); CY.dust = [];
  const near = (a, b, gap) => { const u = ease(prog(t, a, b)); CY.x = lerp(CY.x, tx - gap, u); };
  if (P === LZY) { near(9.0, 10.4, 3.0); SW(t, 9.8, 10.6, 11.0); if (t > 10.5 && t < 11.4) CY.roar = 1; if (t >= 11.0) CY.dust.push([RX(P, 11), t - 11.0, 1.2]); }
  if (P === SHO) { const xs = RX(P, 19.4); const u = ease(prog(t, 17.6, 19.0)); CY.x = lerp(CY.x, xs - 2.75, u); CY.roar = Math.max(CY.roar, win(t, 17.6, 18.6, 0.15));
    const g = ease(prog(t, 18.6, 19.35)), l = ease(prog(t, 19.6, 20.6)); CY.crouch = 0.9 * g * (1 - l); CY.lean = 0.12 + 0.35 * g * (1 - l); CY.f1 = lerp(CY.f1, 1.05, g); CY.f1 = lerp(CY.f1, 2.6, l); CY.f2 = lerp(0.35, 0.1, g); CY.f2 = lerp(CY.f2, 0.9, l); if (t > 19.4) CY.ph = 19.4 * 4.2; }
  if (P === STE) { near(26.0, 29.0, 3.6); SW(t, 27.3, 27.9, 28.25); if (t >= 28.25 && t < 30) CY.dust.push([clubTipW()[0], t - 28.25, 0.8]); CY.roar = Math.max(CY.roar, win(t, 30.6, 32.6, 0.3));
    if (t >= 33.0) { const T0 = 34.2; if (t < T0) { SW(t, 33.0, 33.6, 33.95); if (t >= 33.95) CY.dust.push([clubTipW()[0], t - 33.95, 1.0]); CY.x = RX(P, Math.min(t, T0)) - 3.6; }
      else { CY.x = RX(P, T0) - 3.6; CY.ph = T0 * 4.2; CY.a1 = 0.62; CY.a2 = 0.05; CY.fall = ease(prog(t, T0 + 0.15, 35.35)) ** 1.6; CY.lean = 0.3; CY.f1 = lerp(0.2, 2.2, prog(t, T0, 35.2)); CY.f2 = 0.1; CY.roar = 1 - prog(t, 35.4, 36.0); if (t >= 35.35) CY.dust.push([toW([3.6, 0])[0], t - 35.35, 2.4]); if (t >= 33.95) CY.dust.push([CY.x + 3.4, t - 33.95, 1.0]); CY.look = 1; } } } }
// ---------- runners ----------
const TAUNT = t => ({ lean: -0.05, head: -0.2, L: [0.2, -0.1, 0.25], R: [-0.15, 0, 0.25], aL: [2.6 + 0.3 * Math.sin(t * 14), 0.5, 0.3, 0], aR: [2.6 + 0.3 * Math.sin(t * 14 + 2), 0.5, 0.3, 0] });
function placeRunner(P, t) { const c = P.ch; c.root.visible = true; c.grey = 0; c.bodyCol = null; c.shadeCol = null; c.olCol = null; c.glowCol = P.glow; c.glowK = 0.45; c.acc = P.acc; c.prop = null; c.prop2 = null; c.alpha = 1; c.clipY = null; c.eyes = null;
  let x = RX(P, t), pose = runPose(x * Math.PI / 1.15, 1, 0), fw = [1, 0, 0]; const u = ease(prog(t, P.ts, P.ts + DEC)); c.grey = prog(t, P.outT - 0.1, P.outT + 0.4);
  if (P === LZY) { if (t > P.ts) pose = mixPose(pose, SITP, u); say(c, 'I NEED A BREAK...', win(t, 8.8, 10.2, 0.1)); if (t >= 11.0) { const k = prog(t, 11.0, 11.15); if (k < 1) c.root.visible = false; else { pelAt(c, [x, 0.14, RZ], LIE, [0, 1, 0], [1, 0, 0]); return x; } return x; } }
  if (P === SHO) { if (t > P.ts) { pose = mixPose(pose, TAUNT(t), u); fw = [lerp(1, -1, u), 0, 0.2 * u]; } say(c, 'HEY, ONE-EYE! OVER HERE!', win(t, 17.0, 18.4, 0.1));
    if (t >= 19.4) { const h = farHandW(); const sp = 0.4 * Math.sin(t * 9); pelAt(c, [h[0] + 0.15, h[1] - 0.1, RZ - 0.3], FLAIL_P, [Math.cos(sp), Math.sin(sp), 0], [-Math.sin(sp), Math.cos(sp), 0]); return x; } }
  if (P === STE) { say(c, 'SAME PACE. DON\'T STOP.', win(t, 23.8, 25.4, 0.12)); say(c, 'MY LEGS ARE BURNING...', win(t, 29.4, 31.2, 0.12)); say(c, 'KEEP GOING.', win(t, 33.0, 34.0, 0.1)); if (t > 28.2 && t < 28.9) pose = mixPose(pose, SHOCK, 0.35 * win(t, 28.2, 28.9, 0.2)); if (t > 33.0) { c.glowK = 0.85; c.glowCol = 'rgba(255,60,60,0.9)'; } }
  runAt(c, x, RZ, pose, fw, 0.02); return x; }
function PANEL_WORLD(P, t) { PANELS.forEach(Q => Q.ch.root.visible = false); setCY(P, t); placeRunner(P, t); const cx = RX(P, Math.min(t, P.outT + 0.6)) - 2.6;
  return { cp: [cx, 2.2, 8.8], look: [cx, 2.45, 0], fov: 38 }; }
function PANEL_POST(P, t, y0, hh) { paintFG(t, P.TH); filmFX(t, y0, hh, 'rgba(200,170,130,.10)'); }
const FINAL_CH = STE.ch;
function FINAL_WORLD(t) { PANELS.forEach(Q => Q.ch.root.visible = false); setCY(STE, t); const x = placeRunner(STE, t);
  const C0 = { cp: [x + 3.2, 1.3, 8.2], look: [x - 2.2, 2.6, 0], fov: 56 }; const XF = RX(STE, 34.2) - 3.6; const CB = { cp: [XF + 3.6, 1.7, 12.0], look: [XF + 2.6, 1.6, 0], fov: 54 };
  if (t < 34.4) return C0; if (t < 37.0) return mixCam(C0, CB, ease(prog(t, 34.4, 35.2)));
  return mixCam(CB, { cp: [x - 0.8, 1.6, 9.0], look: [x - 0.8, 1.8, 0], fov: 54 }, ease(prog(t, 37.0, 37.5))); }
function POST(t) { paintFG(t, TH_C); filmFX(t, 0, H, 'rgba(230,150,110,.10)'); }
SHAKE = t => 0.05 * pulse(t, 11.0, 0.3) + 0.04 * pulse(t, 28.25, 0.25) + 0.05 * pulse(t, 33.95, 0.3) + 0.09 * pulse(t, 35.35, 0.5);
// ---------- illustrated cyclops ----------
const SK = '#c08e5e', SK2 = '#9a6a42', FUR = '#6a4626', FUR2 = '#4a2e16', WOOD = '#6a4422';
const inkC = (A, p, c, o = {}) => inkShape(A, p, c, { loCol: '#2a0e02', lo: 0.5, hi: 0.18, lwk: 0.9, ...o });
function cLeg(A, hip, ph, far) { const s = Math.sin(ph), c = Math.cos(ph); const a = 0.42 * s * (1 - CY.fall * 0.6) + 0.25 * CY.crouch, kb = 0.15 + 0.4 * Math.max(0, -c) + 0.9 * CY.crouch; const K = [hip[0] + 1.05 * Math.sin(a), hip[1] - 1.05 * Math.cos(a)], An = [K[0] + 1.0 * Math.sin(a - kb), K[1] - 1.0 * Math.cos(a - kb)];
  const col = far ? SK2 : SK; inkC(A, ribb([hip, K], u => 0.46 - 0.12 * u), col, { sy: [K[1], hip[1]] }); inkC(A, ribb([K, An], u => 0.34 - 0.1 * u), col, { sy: [An[1], K[1]] });
  inkC(A, () => { octx.moveTo(An[0] - 0.22, An[1] + 0.12); octx.quadraticCurveTo(An[0] - 0.25, An[1] - 0.12, An[0] - 0.05, An[1] - 0.14); octx.lineTo(An[0] + 0.5, An[1] - 0.14); octx.quadraticCurveTo(An[0] + 0.6, An[1] - 0.02, An[0] + 0.35, An[1] + 0.06); octx.quadraticCurveTo(An[0] + 0.1, An[1] + 0.2, An[0] - 0.22, An[1] + 0.12); }, col, { shade: false, inner: () => { octx.strokeStyle = 'rgba(40,15,0,.6)'; octx.lineWidth = A.lw * 0.5; for (let i = 0; i < 3; i++) { octx.beginPath(); octx.moveTo(An[0] + 0.28 + i * 0.08, An[1] - 0.14); octx.lineTo(An[0] + 0.26 + i * 0.08, An[1] - 0.04); octx.stroke(); } } });
  octx.fillStyle = FUR2; octx.beginPath(); octx.moveTo(An[0] - 0.25, An[1] + 0.18); for (let i = 0; i <= 6; i++) octx.lineTo(An[0] - 0.25 + i * 0.09, An[1] + (i % 2 ? 0.02 : 0.2)); octx.lineTo(An[0] + 0.3, An[1] + 0.3); octx.lineTo(An[0] - 0.25, An[1] + 0.3); octx.fill(); }
function cArm(A, J, far, club) { const [S, E, Wr] = J; const col = far ? SK2 : SK; inkC(A, ribb([S, E], u => 0.4 - 0.08 * u), col, { sy: [Math.min(S[1], E[1]) - 0.2, Math.max(S[1], E[1]) + 0.2] }); inkC(A, ribb([E, Wr], u => 0.34 - 0.06 * u), col, { sy: [Math.min(E[1], Wr[1]) - 0.2, Math.max(E[1], Wr[1]) + 0.2] });
  octx.fillStyle = '#3a2416'; for (let i = 0; i < 3; i++) { octx.beginPath(); octx.ellipse(lerp(E[0], Wr[0], 0.3 + i * 0.2) - 0.05, lerp(E[1], Wr[1], 0.3 + i * 0.2) + 0.08, 0.1, 0.035, 0, 0, 7); octx.fill(); }
  octx.fillStyle = '#8a7a6a'; octx.fillRect(lerp(E[0], Wr[0], 0.82) - 0.17, lerp(E[1], Wr[1], 0.82) - 0.17, 0.34, 0.34);
  if (club) { const d = clubDir(), dx = Math.sin(d), dy = -Math.cos(d); const T = [Wr[0] + 2.2 * dx, Wr[1] + 2.2 * dy], B = [Wr[0] - 0.3 * dx, Wr[1] - 0.3 * dy]; inkC(A, ribb([B, T], u => 0.12 + 0.22 * u * u), WOOD, { shade: false, inner: () => { octx.strokeStyle = 'rgba(30,10,0,.6)'; octx.lineWidth = A.lw * 0.5; for (let i = 3; i < 9; i++) { const p = [lerp(B[0], T[0], i / 9), lerp(B[1], T[1], i / 9)]; octx.beginPath(); octx.arc(p[0], p[1], 0.06, 0, 4); octx.stroke(); } } });
    for (let i = 0; i < 5; i++) { const u = 0.62 + i * 0.08, p = [lerp(B[0], T[0], u), lerp(B[1], T[1], u)], side = i % 2 ? 1 : -1, w = 0.14 + 0.22 * u * u; const n = [-dy * side, dx * side]; inkC(A, () => { octx.moveTo(p[0] + n[0] * w - dx * 0.05, p[1] + n[1] * w - dy * 0.05); octx.lineTo(p[0] + n[0] * (w + 0.18), p[1] + n[1] * (w + 0.18)); octx.lineTo(p[0] + n[0] * w + dx * 0.05, p[1] + n[1] * w + dy * 0.05); octx.closePath(); }, '#9aa0a8', { shade: false, lwk: 0.5 }); } }
  inkC(A, () => octx.arc(Wr[0], Wr[1], 0.22, 0, 7), col, { shade: false }); }
function cyclopsArt(A, t) { octx.scale(CS, CS); A.lw /= CS; octx.translate(0.9, 0); octx.rotate(-CY.fall * 1.42); octx.translate(-0.9, 0);
  const K = cySkel(), hy = K.hy; cArm(A, K.far, true, false); cLeg(A, [-0.12, hy], CY.ph + Math.PI, true);
  octx.save(); octx.translate(0, hy); octx.rotate(-CY.lean); octx.translate(0, -hy);
  // torso: big belly, hunched back
  inkC(A, () => { octx.moveTo(-0.55, hy - 0.1); octx.bezierCurveTo(-0.85, hy + 0.7, -0.75, hy + 1.5, -0.3, hy + 1.85); octx.bezierCurveTo(0.1, hy + 2.05, 0.55, hy + 1.8, 0.62, hy + 1.35); octx.bezierCurveTo(1.05, hy + 1.0, 1.0, hy + 0.2, 0.55, hy - 0.1); octx.closePath(); }, SK, { sy: [hy - 0.1, hy + 1.9],
    inner: () => { octx.strokeStyle = 'rgba(60,25,5,.55)'; octx.lineWidth = A.lw * 0.6; octx.beginPath(); octx.moveTo(0.1, hy + 1.3); octx.quadraticCurveTo(0.45, hy + 1.15, 0.65, hy + 1.3); octx.stroke(); octx.beginPath(); octx.arc(0.6, hy + 0.55, 0.06, 0, 7); octx.stroke(); octx.beginPath(); octx.moveTo(0.3, hy + 0.95); octx.quadraticCurveTo(0.7, hy + 0.85, 0.95, hy + 0.7); octx.stroke();
      octx.fillStyle = 'rgba(50,20,5,.5)'; for (let i = 0; i < 40; i++) { const x = 0.0 + rnd(i) * 0.7, y = hy + 1.0 + rnd(i + 9) * 0.5; octx.fillRect(x, y, 0.025, 0.05); } } });
  // loincloth + belt
  inkC(A, () => { octx.moveTo(-0.62, hy + 0.25); octx.lineTo(0.62, hy + 0.25); octx.lineTo(0.7, hy - 0.2); for (let i = 0; i <= 10; i++) octx.lineTo(0.7 - i * 0.135, hy - (i % 2 ? 0.42 : 0.6) - 0.05 * Math.sin(t * 5 + i)); octx.closePath(); }, FUR, { sy: [hy - 0.6, hy + 0.25], inner: () => { octx.strokeStyle = FUR2; octx.lineWidth = A.lw * 0.5; for (let i = 0; i < 9; i++) { octx.beginPath(); octx.moveTo(-0.55 + i * 0.14, hy + 0.1); octx.lineTo(-0.58 + i * 0.14, hy - 0.3); octx.stroke(); } } });
  inkC(A, () => octx.rect(-0.64, hy + 0.18, 1.3, 0.14), '#3a2414', { shade: false, lwk: 0.6 }); inkC(A, () => octx.arc(0.35, hy + 0.25, 0.09, 0, 7), '#b0a070', { shade: false, lwk: 0.5 });
  // head
  const Hc = [0.42, hy + 2.12];
  inkC(A, () => { octx.moveTo(Hc[0] - 0.5, Hc[1] - 0.1); octx.bezierCurveTo(Hc[0] - 0.55, Hc[1] + 0.55, Hc[0] + 0.45, Hc[1] + 0.7, Hc[0] + 0.55, Hc[1] + 0.05); octx.quadraticCurveTo(Hc[0] + 0.62, Hc[1] - 0.25, Hc[0] + 0.45, Hc[1] - 0.45); octx.quadraticCurveTo(Hc[0] + 0.1, Hc[1] - 0.62, Hc[0] - 0.3, Hc[1] - 0.45); octx.closePath(); }, SK, { sy: [Hc[1] - 0.6, Hc[1] + 0.6] });
  inkC(A, () => { octx.ellipse(Hc[0] - 0.38, Hc[1] - 0.02, 0.1, 0.17, 0.2, 0, 7); }, SK2, { shade: false, lwk: 0.6 });
  inkC(A, () => { octx.moveTo(Hc[0] - 0.05, Hc[1] + 0.52); octx.lineTo(Hc[0] + 0.02, Hc[1] + 0.82); octx.lineTo(Hc[0] + 0.15, Hc[1] + 0.55); octx.closePath(); }, '#d8c8a0', { shade: false, lwk: 0.6 });
  // mouth (opens on roar) + teeth
  const mo = CY.roar; inkC(A, () => { octx.moveTo(Hc[0] + 0.12, Hc[1] - 0.3); octx.quadraticCurveTo(Hc[0] + 0.35, Hc[1] - 0.3 - 0.22 * mo, Hc[0] + 0.56, Hc[1] - 0.26); octx.lineTo(Hc[0] + 0.5, Hc[1] - 0.2); octx.closePath(); }, '#3a0606', { shade: false, lwk: 0.6 });
  octx.fillStyle = '#f0e6c8'; for (const tx of [0.24, 0.44]) { octx.beginPath(); octx.moveTo(Hc[0] + tx, Hc[1] - 0.3 - 0.12 * mo); octx.lineTo(Hc[0] + tx + 0.04, Hc[1] - 0.17); octx.lineTo(Hc[0] + tx + 0.08, Hc[1] - 0.3 - 0.12 * mo); octx.fill(); }
  // the eye
  const E0 = [Hc[0] + 0.3, Hc[1] + 0.12]; inkC(A, () => octx.ellipse(E0[0], E0[1], 0.22, 0.2, 0, 0, 7), '#f4eedc', { shade: false, inner: () => { octx.strokeStyle = 'rgba(200,40,30,.7)'; octx.lineWidth = A.lw * 0.35; for (let i = 0; i < 6; i++) { const a = i * 1.05; octx.beginPath(); octx.moveTo(E0[0] + 0.2 * Math.cos(a), E0[1] + 0.18 * Math.sin(a)); octx.lineTo(E0[0] + 0.12 * Math.cos(a + 0.3), E0[1] + 0.1 * Math.sin(a + 0.3)); octx.stroke(); }
    const lx = 0.07 - 0.12 * CY.look, ly = -0.04; octx.save(); octx.fillStyle = '#e8a020'; octx.shadowColor = '#ffb020'; octx.shadowBlur = 0.15 * A.k; octx.beginPath(); octx.arc(E0[0] + lx, E0[1] + ly, 0.1, 0, 7); octx.fill(); octx.restore(); octx.fillStyle = '#100'; octx.beginPath(); octx.arc(E0[0] + lx, E0[1] + ly, 0.05, 0, 7); octx.fill(); octx.fillStyle = '#fff'; octx.beginPath(); octx.arc(E0[0] + lx + 0.03, E0[1] + ly + 0.03, 0.018, 0, 7); octx.fill(); } });
  inkC(A, () => { octx.moveTo(E0[0] - 0.3, E0[1] + 0.2); octx.quadraticCurveTo(E0[0], E0[1] + 0.34 - 0.1 * mo, E0[0] + 0.3, E0[1] + 0.14); octx.lineTo(E0[0] + 0.26, E0[1] + 0.08); octx.quadraticCurveTo(E0[0], E0[1] + 0.22, E0[0] - 0.28, E0[1] + 0.13); octx.closePath(); }, SK2, { shade: false, lwk: 0.7 });
  inkC(A, () => { octx.moveTo(E0[0] + 0.2, E0[1] - 0.12); octx.quadraticCurveTo(E0[0] + 0.32, E0[1] - 0.2, E0[0] + 0.3, E0[1] - 0.26); octx.lineTo(E0[0] + 0.2, E0[1] - 0.26); octx.closePath(); }, SK2, { shade: false, lwk: 0.5 });
  octx.restore();
  cLeg(A, [0.12, hy], CY.ph, false); cArm(A, K.near, false, true); }
function dustFX(x, age, s) { if (age > 1.8) return; const q = G(x, 0, RZ - 0.2), k = kAt(q); octx.save(); for (let i = 0; i < 14; i++) { const a = Math.PI * (0.05 + 0.9 * rnd(i)), r = (0.4 + 1.8 * age) * s * (0.5 + rnd(i + 5)); octx.globalAlpha = 0.55 * (1 - age / 1.8); octx.fillStyle = i % 2 ? '#c8a888' : '#8a6a50'; octx.beginPath(); octx.arc(q.x + Math.cos(a) * r * k, q.y - Math.sin(a) * r * k * 0.6, (0.25 + 0.4 * age) * s * k, 0, 7); octx.fill(); }
  octx.globalAlpha = 1 - age / 1.8; octx.strokeStyle = '#1a0a04'; octx.lineWidth = 0.05 * k; for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.5; octx.beginPath(); octx.moveTo(q.x, q.y); octx.lineTo(q.x + Math.cos(a) * 0.9 * s * k, q.y + 0.08 * k * Math.abs(i - 2)); octx.stroke(); }
  for (let i = 0; i < 8; i++) { const vx = (rnd(i + 20) - 0.5) * 4, vy = 2 + 3 * rnd(i + 30), f = Math.min(age, 1.2); const p = G(x + vx * f * s, Math.max(0, vy * f - 4.9 * f * f), RZ - 0.2); octx.fillStyle = '#4a3020'; octx.fillRect(p.x - 4, p.y - 4, 8 * s, 8 * s); } octx.restore(); }
function runnerShadow(P) { const c = P.ch; if (!c.root.visible) return; const v = WPo(c.pelvis); if (v.y > 1.3) return; const q = G(v.x, 0.02, v.z), k = kAt(q); octx.fillStyle = 'rgba(0,0,0,.45)'; octx.beginPath(); octx.ellipse(q.x, q.y, 0.45 * k, 0.07 * k, 0, 0, 7); octx.fill(); }
function TOON(t, ph, P) { CUR = P || STE; if (ph === 0) { runnerShadow(CUR); const sh = G(CY.x + 0.3 + 2.0 * CY.fall, 0.02, CZ), k = kAt(sh); octx.fillStyle = 'rgba(0,0,0,.4)'; octx.beginPath(); octx.ellipse(sh.x, sh.y, (1.1 + 1.8 * CY.fall) * k, 0.16 * k, 0, 0, 7); octx.fill(); art(CY.x, 0, CZ, 1, A => cyclopsArt(A, t)); }
  else for (const d of CY.dust) dustFX(d[0], d[1], d[2]); }
window.TOON = TOON; window.BG2D = BG2D;
const CAPS3 = [[0.4, 4.75, 'THREE SAILORS. ONE ISLAND.', '#fff'], [5.1, 7.5, 'THE CYCLOPS WOKE UP.', '#ffe0a0'], [7.6, 12.4, 'LAZY TOOK A BREAK...', '#8fcaff'], [12.6, 15.4, '...THE CYCLOPS DIDN\'T.', '#8fcaff'],
  [15.6, 19.8, 'SHOW-OFF WANTED ATTENTION.', '#d3a6ff'], [20.0, 23.3, 'HE GOT IT.', '#d3a6ff'], [23.5, 27.6, 'STEADY KEPT THE SAME PACE.', '#ffb0b8'], [27.8, 32.75, 'BUT GIANTS DON\'T GET TIRED...', '#ff2a3d']];
const FINAL_PILL = 'STEADY', FINAL_SUB = 'SAME PACE. EVERY DAY.';
const FINAL_TEXT = [[33.4, 35.0, 'HE NEVER STOPPED.', '#fff', 40, 160], [35.4, 39.2, 'EVEN GIANTS FALL.', RED, 56, 170]];
