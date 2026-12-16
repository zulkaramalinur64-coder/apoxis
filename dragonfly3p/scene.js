// ================= DRAGON (painted 2D, flying) — GREED / EGO / LET GO carry stolen gold. The one who drops it escapes. 40 s =================
BLOOM = 0.4; window.GRAINK = 0.12;
const V = 5.4, TFIN = 33, DEC = 0.7;
const mkTH = (sky, moonCol, mx, fogC, rA, rB, castle, treeC, nearC, ground, path, fgC) => ({ sky, moon: { x: mx, y: 0.28, r: 0.1, col: moonCol }, stars: 60, clouds: 'rgba(20,16,30,.45)',
  layers: [['ridge', -180, rA, 22, 0, 3, 1.6], [-120, 70, 'castle', castle, 10, 13, { lit: '#ffcf6a' }], ['fog', 3, -100, 5, fogC, 0.35], ['ridge', -70, rB, 9, -1, 7, 1.3], [-34, 4.5, 'pine', treeC, 5, 9], ['fog', 0.6, -24, 2.5, fogC, 0.28], ['ground'], [-9, 3.5, 'pine', nearC, 3, 6, { dens: 0.6 }], [-3.4, 2.4, 'rock', nearC, 0.3, 0.7, { dens: 0.6 }], [-1.3, 1.5, 'grass', nearC, 0.4, 0.8, { dens: 0.6 }]],
  ground, path, fg: ['fern', fgC, 2.4, 0.8, 1.3] });
const TH_G = mkTH(['#050c18', '#123050', '#4a7a9a'], '#eef6ff', 0.78, '#8ab8d8', '#16304a', '#0e2236', '#0a1626', '#0c1e2c', '#06101a', ['#050c12', '#183042'], '#22303a', '#020608');
const TH_E = mkTH(['#0c0818', '#2e1a4a', '#7a5a8a'], '#fff0ff', 0.25, '#b09ad0', '#241a40', '#1a1230', '#120c22', '#140e26', '#0a0614', ['#08060e', '#261c3a'], '#2a2438', '#040208');
const TH_L = mkTH(['#14060a', '#4a1418', '#c0603a'], '#ffe0b0', 0.72, '#e0805a', '#3a1214', '#260c10', '#1a0608', '#200a0c', '#100406', ['#0c0404', '#381612'], '#3a2018', '#060202');
const PANELS = [
  { name: 'GREED', sub: 'Never enough gold.', col: '#3aa8ff', glow: 'rgba(70,170,255,0.65)', x0: 0, stamp: 'BURNED', outT: 11.0, ts: 9.4, TH: TH_G, acc: null },
  { name: 'EGO', sub: 'Thinks he can win.', col: '#b46bff', glow: 'rgba(180,110,255,0.65)', x0: 500, stamp: 'SMACKED', outT: 19.6, ts: 17.6, TH: TH_E, acc: 'glasses' },
  { name: 'LET GO', sub: 'Knows what to drop.', col: '#ff2a3d', glow: 'rgba(255,55,70,0.7)', x0: 1000, stamp: '', outT: 99, ts: 99, TH: TH_L, acc: 'hero' },
];
const [GRD, EGO, LGO] = PANELS;
function RX(P, t) { if (t < P.ts) return P.x0 + V * t; const r0 = P.x0 + V * P.ts; const m = Math.min(t - P.ts, DEC); return r0 + V * (m - m * m / (2 * DEC)); }
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.08); P.ch.seed = P.x0; P.meters = t => Math.round(RX(P, Math.min(t, P.outT)) - P.x0); });
const RZ = 0.9, DZ = -0.9, DS = 1.25;
const XDROP = RX(LGO, 33.15);
let CUR = LGO;
function BG2D(t, P) { CUR = P || LGO; paintBG(t, CUR.TH); }
// ---------- dragon state ----------
const DR = { x: 0, y: 1.8, flap: 0, open: 0.1, breath: null, tailU: -1, land: 0, alpha: 1, ang: 0 };
const snoutW = () => [DR.x + 2.95 * DS, DR.y + 0.8 * DS, DZ];
function setDragon(P, t) { const tx = RX(P, t); DR.x = tx - 6.0 + 0.5 * Math.sin(t * 0.6); DR.y = 1.75 + 0.22 * Math.sin(t * 2.2); DR.flap = Math.sin(t * 4.4); DR.open = 0.12; DR.breath = null; DR.tailU = -1; DR.land = 0; DR.ang = 0.04 * Math.sin(t * 2.2 + 1);
  const att = (a, gap) => { const u = ease(prog(t, a - 1.2, a)); DR.x = lerp(DR.x, tx - gap, u); DR.y = lerp(DR.y, 1.4, u); };
  if (P === GRD) { att(10.6, 4.6); const b = win(t, 10.6, 12.3, 0.1); if (b > 0) { DR.open = 1; DR.breath = [tx, 0.6, RZ, b]; } }
  if (P === EGO) { const u = ease(prog(t, 18.0, 19.2)); DR.x = lerp(DR.x, tx + 1.2, u); DR.y = lerp(DR.y, 2.2, u); DR.tailU = t > 19.0 && t < 20.2 ? prog(t, 19.3, 19.65) : -1; DR.open = Math.max(DR.open, win(t, 18.2, 19.3, 0.15) * 0.8); }
  if (P === LGO) { att(28.5, 4.2); DR.open = Math.max(DR.open, win(t, 27.0, 32.8, 0.3) * 0.5); if (t >= 33.0) { const u = ease(prog(t, 33.4, 35.3)); DR.x = lerp(tx - 4.2, XDROP - 0.6, u); DR.y = lerp(1.4 + 1.2 * Math.sin(Math.PI * u), 0.75, u); DR.land = u; DR.open = lerp(0.6, 0.15, u); DR.ang = lerp(0, -0.12, u); if (t > 35.3) DR.flap = 0.55 + 0.1 * Math.sin(t * 2); } } }
// ---------- runners ----------
const GRABP = t => ({ ...KNEEL, aR: [1.4 + 0.3 * Math.sin(t * 12), 0.3, 0.4, 0], aL: [1.2 + 0.3 * Math.sin(t * 12 + 2), 0.3, 0.4, 0] });
const SWORDUP = t => ({ lean: -0.1, head: -0.25, L: [0.35, -0.1, 0.16], R: [-0.3, 0, 0.16], aL: [0.4, 0.4, 0.5, 0], aR: [2.7 + 0.1 * Math.sin(t * 8), 0.3, 0.2, 0] });
function placeRunner(P, t) { const c = P.ch; c.root.visible = true; c.grey = 0; c.bodyCol = null; c.shadeCol = null; c.olCol = null; c.glowCol = P.glow; c.glowK = 0.45; c.acc = P.acc; c.prop = null; c.prop2 = null; c.alpha = 1; c.clipY = null; c.eyes = null;
  let x = RX(P, t), pose = runPose(x * Math.PI / 1.15, P === LGO && t < 33 ? 0.8 : 1, P !== EGO && t < 33 ? 0.4 : 0); const u = ease(prog(t, P.ts, P.ts + DEC)); c.grey = prog(t, P.outT - 0.1, P.outT + 0.4); let fw = [1, 0, 0];
  if (P === GRD) { if (t > P.ts) pose = mixPose(pose, GRABP(t), u); say(c, 'MORE GOLD... MINE!', win(t, 9.6, 10.6, 0.1)); if (t > 10.9 && t < 12.8) fx.push(['flame', x, 0.2, RZ, 1.2, 1 - prog(t, 12, 12.8)]); }
  if (P === EGO) { if (t > P.ts) { pose = mixPose(pose, SWORDUP(t), u); fw = [lerp(1, -1, u), 0, 0.3 * u]; } say(c, 'I\'M A DRAGON SLAYER!', win(t, 17.8, 19.1, 0.1));
    const f = prog(t, 19.6, 20.8); if (f > 0) { const p = [x + 4.5 * f, 0.9 + 3.2 * Math.sin(Math.PI * Math.min(f, 1) * 0.75), RZ - 4 * f]; const sp = -f * 9; pelAt(c, p, FLAIL_P, [Math.cos(sp), Math.sin(sp), 0], [-Math.sin(sp), Math.cos(sp), 0]); if (f >= 1) c.root.visible = false; return x; } }
  if (P === LGO) { say(c, 'IT\'S SO HEAVY...', win(t, 24.2, 25.8, 0.12)); say(c, 'IS IT WORTH MY LIFE?', win(t, 29.6, 31.6, 0.12)); say(c, 'KEEP IT.', win(t, 33.2, 34.6, 0.1)); if (t > 33.0) { c.glowK = 0.85; c.glowCol = 'rgba(255,60,60,0.9)'; } }
  runAt(c, x, RZ, pose, fw, 0.02); return x; }
function PANEL_WORLD(P, t) { PANELS.forEach(Q => Q.ch.root.visible = false); setDragon(P, t); placeRunner(P, t); const cx = RX(P, Math.min(t, P.outT + 0.6)) - 2.4;
  return { cp: [cx, 1.95, 8.6], look: [cx, 1.95, 0], fov: 36 }; }
function PANEL_POST(P, t, y0, hh) { paintFG(t, P.TH); filmFX(t, y0, hh, 'rgba(160,190,230,.10)'); }
const FINAL_CH = LGO.ch;
function FINAL_WORLD(t) { PANELS.forEach(Q => Q.ch.root.visible = false); setDragon(LGO, t); const x = placeRunner(LGO, t);
  const C0 = { cp: [x + 3.0, 1.3, 7.8], look: [x - 1.9, 2.2, 0], fov: 54 }; if (t < 35.0) return C0;
  if (t < 37.0) { const u = ease(prog(t, 35.0, 37.0)); return { cp: [XDROP + 1.6 + 0.6 * u, 1.5, 10.5 - 0.8 * u], look: [XDROP + 0.8 + 0.4 * u, 1.45, 0], fov: 54 }; }
  return { cp: [x - 0.6, 1.6, 9.0], look: [x - 0.6, 1.8, 0], fov: 54 }; }
function POST(t) { paintFG(t, TH_L); filmFX(t, 0, H, 'rgba(230,150,110,.10)'); }
// ---------- gold bag + coins ----------
function goldBag(x, y, z, s, t) { art(x, y, z, 1, A => { octx.scale(s, s); A.lw /= s; inkShape(A, () => { octx.moveTo(-0.32, 0); octx.bezierCurveTo(-0.42, 0.42, -0.2, 0.62, 0, 0.6); octx.bezierCurveTo(0.2, 0.62, 0.42, 0.42, 0.32, 0); octx.quadraticCurveTo(0, -0.08, -0.32, 0); }, '#8a5a2a', { sy: [0, 0.6], loCol: '#2a1000' });
  inkShape(A, () => octx.ellipse(0, 0.66, 0.16, 0.06, 0, 0, 7), '#6a4018', { shade: false }); for (let i = 0; i < 5; i++) inkShape(A, () => octx.ellipse(-0.12 + i * 0.06, 0.72 + 0.03 * Math.sin(i * 2), 0.05, 0.035, 0, 0, 7), '#ffd23a', { shade: false, lwk: 0.5 });
  octx.fillStyle = '#ffd23a'; octx.font = '900 0.22px Inter'; octx.textAlign = 'center'; octx.save(); octx.scale(1, -1); octx.fillText('$', 0, -0.2); octx.restore(); octx.textAlign = 'left'; }); }
function coinsBurst(x0, t0, t) { const tt = t - t0; if (tt < 0) return; for (let i = 0; i < 26; i++) { const vx = (rnd(i) - 0.35) * 3.2, vy = 2 + 3 * rnd(i + 1); const f = Math.min(tt, (vy + Math.sqrt(vy * vy + 2 * 9 * 0.9)) / 9); const x = x0 + vx * f, y = Math.max(0.05, 0.9 + vy * f - 4.5 * f * f), z = RZ + (rnd(i + 2) - 0.5) * 1.2;
  const q = G(x, y, z); const k = kAt(q); octx.fillStyle = '#ffd23a'; octx.strokeStyle = '#6a4000'; octx.lineWidth = 1.5; octx.beginPath(); octx.ellipse(q.x, q.y, 0.07 * k * Math.abs(Math.cos(t * 9 + i)) + 1, 0.07 * k, 0, 0, 7); octx.fill(); octx.stroke(); }
  const pile = G(x0 + 0.6, 0, RZ), k = kAt(pile); glowAt(pile.x, pile.y - 0.2 * k, 1.2 * k, '#ffc040', 0.3 * prog(t, t0 + 0.5, t0 + 1.2)); }
function goldPile(x0, t) { const g = prog(t, 33.6, 34.4); if (g <= 0) return; art(x0, 0, RZ - 0.6, 1, A => { const w = 1.5 * g, h = 0.55 * g; inkShape(A, () => { octx.moveTo(-w, 0); octx.quadraticCurveTo(-w * 0.4, h * 1.6, 0, h * 1.2); octx.quadraticCurveTo(w * 0.4, h * 1.6, w, 0); octx.closePath(); }, '#e8b830', { sy: [0, h * 1.3], loCol: '#6a3a00', lo: 0.5, inner: () => { for (let i = 0; i < 40; i++) { const u = rnd(i * 3) * 2 - 1, yy = rnd(i * 3 + 1) * h * (1 - u * u) * 1.1; octx.fillStyle = i % 3 ? '#ffe070' : '#b07810'; octx.beginPath(); octx.ellipse(u * w * 0.9, yy, 0.07, 0.035, 0, 0, 7); octx.fill(); }
    for (let i = 0; i < 5; i++) { const s = (t * 0.8 + i * 0.37) % 1; octx.save(); octx.globalAlpha = Math.sin(Math.PI * s); octx.fillStyle = '#fff'; const sx = (rnd(i + 50) * 2 - 1) * w * 0.7, sy = rnd(i + 60) * h; octx.beginPath(); octx.moveTo(sx, sy - 0.1); octx.lineTo(sx + 0.02, sy); octx.lineTo(sx, sy + 0.1); octx.lineTo(sx - 0.02, sy); octx.closePath(); octx.fill(); octx.restore(); } } }); }); }
// ---------- illustrated dragon (metre space, facing +x, origin = body centre) ----------
const GN = '#2e6a3a', GN2 = '#1e4a2a', GD = '#d8b04a', MB = '#5a7a34', SPK = '#b8a070';
const inkD = (A, p, c, o = {}) => inkShape(A, p, c, { loCol: '#02100a', lo: 0.5, hi: 0.16, lwk: 0.85, ...o });
function dWing(A, t, a, far) { const S = [0.45, 0.45]; const sa = Math.sin(a); const E = [S[0] - 0.35, S[1] + 1.0 * sa + 0.25], Wr = [E[0] + 0.55, E[1] + 0.95 * sa + 0.2];
  const tips = [[Wr[0] + 0.6, Wr[1] + 0.5 * sa + 0.4], [Wr[0] - 0.4, Wr[1] + 0.9 * sa + 0.3], [Wr[0] - 1.4, Wr[1] + 0.7 * sa], [Wr[0] - 2.2, Wr[1] + 0.2 * sa - 0.3]]; const root = [-0.9, 0.25];
  const mem = () => { octx.moveTo(...S); octx.lineTo(...E); octx.lineTo(...Wr); octx.lineTo(...tips[0]); for (let i = 1; i < 4; i++) { const p = tips[i - 1], q = tips[i]; const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; octx.quadraticCurveTo(mx + (Wr[0] - mx) * 0.38, my + (Wr[1] - my) * 0.38, ...q); } octx.quadraticCurveTo((tips[3][0] + root[0]) / 2, (tips[3][1] + root[1]) / 2 + 0.2 * (Wr[1] - root[1]) * 0.3, ...root); octx.closePath(); };
  inkD(A, mem, far ? '#1e3a24' : MB, { sy: [Math.min(root[1], tips[3][1]) - 0.3, Wr[1] + 0.8], lo: 0.4, inner: () => { for (const tp of tips) inkLine(A, [Wr, tp], 0.45, '#0e2614'); for (let i = 0; i < 3; i++) inkLine(A, [[lerp(Wr[0], tips[i][0], 0.5), lerp(Wr[1], tips[i][1], 0.5)], [lerp(Wr[0], tips[i + 1][0], 0.5), lerp(Wr[1], tips[i + 1][1], 0.5)]], 0.25, 'rgba(10,30,15,.6)'); } });
  inkD(A, ribb([S, E, Wr], u => 0.22 - 0.1 * u), far ? GN2 : GN, { sy: [S[1] - 0.2, Wr[1] + 0.2] }); for (const tp of tips) inkD(A, ribb([Wr, tp], u => 0.08 * (1 - u) + 0.025), far ? GN2 : GN, { shade: false, lwk: 0.6 });
  inkD(A, () => { octx.moveTo(Wr[0] - 0.05, Wr[1]); octx.lineTo(Wr[0] + 0.1, Wr[1] + 0.25); octx.lineTo(Wr[0] + 0.12, Wr[1]); octx.closePath(); }, '#e8dcc0', { shade: false, lwk: 0.5 }); }
function dragonArt(A, t) { octx.rotate(DR.ang); octx.scale(DS, DS); A.lw /= DS; const a = 0.15 + 0.95 * DR.flap;
  // tail
  const tw = u => 0.35 * Math.sin(t * 3.2 - u * 4) * u; const tailP = []; for (let i = 0; i <= 20; i++) { const u = i / 20; tailP.push([-0.9 - 3.4 * u, -0.05 - 0.35 * u + tw(u) + (DR.tailU >= 0 ? 1.6 * Math.sin(Math.PI * DR.tailU) * u * u : 0)]); }
  inkD(A, ribb(tailP, u => 0.5 * (1 - u) + 0.05), GN, { sy: [-1, 0.5], inner: () => { octx.strokeStyle = 'rgba(0,20,10,.4)'; octx.lineWidth = A.lw * 0.5; for (let i = 2; i < 18; i += 2) { const p = tailP[i]; octx.beginPath(); octx.arc(p[0], p[1], 0.12 * (1 - i / 20) + 0.04, 0.3, 2.8); octx.stroke(); } } });
  for (let i = 2; i < 19; i += 3) { const p = tailP[i], q = tailP[i + 1]; const w = 0.22 * (1 - i / 20) + 0.06; inkD(A, () => { octx.moveTo(p[0], p[1] + w * 0.8); octx.lineTo((p[0] + q[0]) / 2 - 0.05, (p[1] + q[1]) / 2 + w * 0.8 + 0.22 * (1 - i / 20) + 0.08); octx.lineTo(q[0], q[1] + w * 0.7); octx.closePath(); }, SPK, { shade: false, lwk: 0.6 }); }
  const te = tailP[20], tp = tailP[19]; const an = Math.atan2(te[1] - tp[1], te[0] - tp[0]); inkD(A, () => { octx.moveTo(te[0] + Math.cos(an) * 0.45, te[1] + Math.sin(an) * 0.45); octx.lineTo(te[0] + Math.cos(an + 2.2) * 0.25, te[1] + Math.sin(an + 2.2) * 0.25); octx.lineTo(te[0] - Math.cos(an) * 0.05, te[1] - Math.sin(an) * 0.05); octx.lineTo(te[0] + Math.cos(an - 2.2) * 0.25, te[1] + Math.sin(an - 2.2) * 0.25); octx.closePath(); }, SPK, { shade: false });
  octx.save(); octx.translate(0.15, 0.2); octx.scale(0.92, 0.92); dWing(A, t, a + 0.25, true); octx.restore();
  // far legs
  inkD(A, ribb([[-0.6, -0.15], [-0.75 + 0.2 * DR.land, -0.6 + 0.2 * DR.land], [-0.55, -0.95 + 0.4 * DR.land]], 0.2), GN2, { shade: false }); inkD(A, ribb([[0.65, -0.1], [0.85, -0.45], [1.05, -0.55 + 0.2 * DR.land]], 0.15), GN2, { shade: false });
  // body
  inkD(A, () => { octx.moveTo(1.15, 0.2); octx.bezierCurveTo(1.0, 0.78, -0.6, 0.72, -1.15, 0.2); octx.bezierCurveTo(-1.05, -0.35, 0.8, -0.5, 1.15, 0.2); }, GN, { sy: [-0.45, 0.75], inner: () => { octx.fillStyle = GD; octx.beginPath(); octx.moveTo(1.1, 0.05); octx.bezierCurveTo(0.8, -0.42, -0.7, -0.42, -1.1, 0.0); octx.lineTo(-1.1, -0.4); octx.lineTo(1.1, -0.4); octx.fill(); octx.strokeStyle = 'rgba(90,60,10,.7)'; octx.lineWidth = A.lw * 0.6; for (let i = 0; i < 9; i++) { const x = -0.9 + i * 0.24; octx.beginPath(); octx.moveTo(x, -0.38); octx.quadraticCurveTo(x + 0.06, -0.25, x + 0.02, -0.12 - 0.1 * Math.sin(Math.PI * (i / 8))); octx.stroke(); }
    octx.strokeStyle = 'rgba(0,30,10,.35)'; for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { octx.beginPath(); octx.arc(-0.8 + i * 0.28 + r * 0.1, 0.45 - r * 0.15, 0.1, Math.PI * 1.1, Math.PI * 1.9); octx.stroke(); } } });
  for (let i = 0; i < 6; i++) { const x = -0.9 + i * 0.35, y = 0.62 - 0.12 * Math.abs(i - 2.5) / 2.5; inkD(A, () => { octx.moveTo(x - 0.1, y - 0.05); octx.lineTo(x + 0.02, y + 0.22); octx.lineTo(x + 0.12, y - 0.05); octx.closePath(); }, SPK, { shade: false, lwk: 0.6 }); }
  // neck
  const N = qpt([0.95, 0.3], [1.7, 0.35], [2.15, 0.92], 14); inkD(A, ribb(N, u => 0.62 - 0.3 * u), GN, { sy: [0.0, 1.1], inner: () => { octx.strokeStyle = GD; octx.lineWidth = 0.16; octx.beginPath(); octx.moveTo(1.0, 0.08); octx.quadraticCurveTo(1.75, 0.15, 2.1, 0.72); octx.stroke(); } });
  for (let i = 2; i < 13; i += 3) { const p = N[i]; inkD(A, () => { octx.moveTo(p[0] - 0.12, p[1] + 0.2); octx.lineTo(p[0] - 0.08, p[1] + 0.42); octx.lineTo(p[0] + 0.08, p[1] + 0.22); octx.closePath(); }, SPK, { shade: false, lwk: 0.6 }); }
  // head
  const op = DR.open; const J = [2.15, 0.82];
  if (op > 0.15) inkD(A, () => { octx.moveTo(2.2, 0.8); octx.lineTo(2.85, 0.8); octx.lineTo(2.75, 0.68 - 0.3 * op); octx.closePath(); }, '#4a0a08', { shade: false });
  octx.save(); octx.translate(...J); octx.rotate(-0.42 * op); octx.translate(-J[0], -J[1]); inkD(A, () => { octx.moveTo(2.12, 0.82); octx.lineTo(2.85, 0.72); octx.quadraticCurveTo(2.9, 0.64, 2.8, 0.62); octx.lineTo(2.15, 0.66); octx.closePath(); }, GN, { sy: [0.6, 0.85] });
  octx.fillStyle = '#f4ecd0'; for (let i = 0; i < 6; i++) { const x = 2.3 + i * 0.09; octx.beginPath(); octx.moveTo(x, 0.73); octx.lineTo(x + 0.035, 0.81); octx.lineTo(x + 0.07, 0.73); octx.fill(); } octx.restore();
  inkD(A, () => { octx.moveTo(1.95, 1.0); octx.quadraticCurveTo(2.1, 1.2, 2.4, 1.14); octx.quadraticCurveTo(2.6, 1.08, 2.88, 0.94); octx.quadraticCurveTo(3.0, 0.88, 2.92, 0.8); octx.lineTo(2.15, 0.8); octx.quadraticCurveTo(1.98, 0.82, 1.95, 1.0); }, GN, { sy: [0.78, 1.2], inner: () => { inkLine(A, [[2.25, 0.95], [2.55, 0.92], [2.85, 0.86]], 0.35, 'rgba(0,30,10,.6)'); } });
  octx.fillStyle = '#f4ecd0'; for (let i = 0; i < 7; i++) { const x = 2.25 + i * 0.09; octx.beginPath(); octx.moveTo(x, 0.81); octx.lineTo(x + 0.035, 0.71); octx.lineTo(x + 0.07, 0.81); octx.fill(); }
  for (const o of [0, 0.08]) inkD(A, ribb(qpt([2.05 + o, 1.1], [1.75 + o, 1.35], [1.45 + o * 2, 1.3 + o], 8), u => 0.12 * (1 - u) + 0.02), '#e8dcc0', { shade: false, lwk: 0.7 });
  inkD(A, () => { octx.moveTo(2.2, 1.12); octx.lineTo(2.32, 1.2); octx.lineTo(2.45, 1.1); octx.closePath(); }, GN2, { shade: false, lwk: 0.6 });
  octx.save(); octx.fillStyle = '#ffd23a'; octx.shadowColor = '#ffb020'; octx.shadowBlur = 0.12 * A.k * DS; octx.beginPath(); octx.ellipse(2.33, 1.02, 0.06, 0.035, -0.2, 0, 7); octx.fill(); octx.restore(); octx.fillStyle = '#100'; octx.beginPath(); octx.ellipse(2.34, 1.02, 0.012, 0.032, 0, 0, 7); octx.fill();
  octx.save(); octx.globalAlpha = 0.3; octx.fillStyle = '#d8d8d0'; for (let i = 0; i < 4; i++) { const p = (t * 1.2 + i / 4) % 1; octx.beginPath(); octx.arc(2.95 + p * 0.4, 0.9 + p * 0.35, 0.04 + p * 0.1, 0, 7); octx.fill(); } octx.restore();
  // near legs (claws)
  inkD(A, ribb([[-0.55, -0.1], [-0.45 + 0.25 * DR.land, -0.6 + 0.2 * DR.land], [-0.2, -1.0 + 0.45 * DR.land]], u => 0.32 - 0.15 * u), GN, { sy: [-1, 0] }); for (let i = 0; i < 3; i++) inkD(A, ribb([[-0.2, -1.0 + 0.45 * DR.land], [-0.08 + i * 0.07, -1.1 + 0.45 * DR.land + i * 0.02]], 0.05), '#e8dcc0', { shade: false, lwk: 0.5 });
  inkD(A, ribb([[0.75, -0.1], [1.0, -0.45], [1.22, -0.5 + 0.2 * DR.land]], u => 0.22 - 0.08 * u), GN, { shade: false });
  dWing(A, t, a, false); }
function runnerShadow(P) { const c = P.ch; if (!c.root.visible) return; const v = WPo(c.pelvis); if (v.y > 1.2) return; const q = G(v.x, 0.02, v.z), k = kAt(q); octx.fillStyle = 'rgba(0,0,0,.45)'; octx.beginPath(); octx.ellipse(q.x, q.y, 0.45 * k, 0.07 * k, 0, 0, 7); octx.fill(); }
function bagFor(P, t) { const c = P.ch; if (!c.root.visible || c.grey > 0.6) return; if (P === EGO) return; if (P === LGO && t >= 33.15) return; const n = WPo(c.neck), p = WPo(c.pelvis); goldBag((n.x + p.x) / 2 - 0.28, (n.y + p.y) / 2 - 0.25, n.z - 0.1, P === GRD ? 1.3 + 0.3 * prog(t, 9.4, 10.6) : 1.25, t); }
function TOON(t, ph, P) { CUR = P || LGO; if (ph === 0) { runnerShadow(CUR); bagFor(CUR, t); if (CUR === LGO && t >= 33.15) { goldBag(XDROP - 0.1 + 0.3 * prog(t, 33.15, 33.6), Math.max(0, 0.9 - 6 * (t - 33.15) ** 2), RZ - 0.2, 1.25, t); coinsBurst(XDROP, 33.3, t); goldPile(XDROP + 0.3, t); }
  const sh = G(DR.x, 0.02, DZ), k = kAt(sh); octx.fillStyle = `rgba(0,0,0,${0.25 + 0.3 * DR.land})`; octx.beginPath(); octx.ellipse(sh.x, sh.y, 2.0 * k, 0.16 * k, 0, 0, 7); octx.fill(); art(DR.x, DR.y, DZ, 1, A => dragonArt(A, t)); }
  else { if (DR.breath) fireStream(t, snoutW(), [DR.breath[0], DR.breath[1], DR.breath[2]], DR.breath[3]); if (DR.tailU > 0.2 && DR.tailU < 0.9) glowAt(G(EGO.ch.root.position.x, 1, RZ).x, G(0, 1, RZ).y, 80, '#ffffff', 0.3); } }
window.TOON = TOON; window.BG2D = BG2D;
SHAKE = t => 0.04 * pulse(t, 35.3, 0.3) + 0.03 * pulse(t, 33.3, 0.2);
const CAPS3 = [[0.4, 4.75, 'THEY STOLE THE DRAGON\'S GOLD.', '#fff'], [5.1, 7.5, 'NOW SHE WANTS IT BACK.', '#ffe0a0'], [7.6, 12.4, 'GREED WANTED MORE...', '#8fcaff'], [12.6, 15.4, '...AND GOT NOTHING.', '#8fcaff'],
  [15.6, 19.8, 'EGO TURNED TO FIGHT.', '#d3a6ff'], [20.0, 23.3, 'BAD IDEA.', '#d3a6ff'], [23.5, 27.6, 'LET GO FELT THE WEIGHT.', '#ffb0b8'], [27.8, 32.75, 'THE DRAGON IS RIGHT ABOVE HIM...', '#ff2a3d']];
const FINAL_PILL = 'LET GO', FINAL_SUB = 'KNOWS WHAT TO DROP.';
const FINAL_TEXT = [[33.4, 35.0, 'HE DROPPED THE GOLD.', '#fff', 40, 160], [35.3, 39.2, 'DROP WHAT SLOWS YOU DOWN.', RED, 52, 170]];
