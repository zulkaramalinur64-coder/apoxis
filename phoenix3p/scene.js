// ================= PHOENIX (painted 2D) — QUITTER / EXCUSES / COMEBACK flee the flying fire bird. The one who falls and rises again wins. 40 s =================
BLOOM = 0.4; window.GRAINK = 0.12;
scene.fog = new THREE.FogExp2(0x000000, 0.0001);
const V = 5.4, TFIN = 33, DEC = 0.7;
const TH_Q = { sky: ['#1c0e18', '#6a2a1e', '#e0823a'], moon: { x: 0.78, y: 0.3, r: 0.13, col: '#ffd59a', craters: false }, stars: 30, clouds: 'rgba(40,14,10,.45)', embers: 40,
  layers: [['ridge', -160, '#3a1612', 9, 0, 3, 1.4], ['ridge', -90, '#2a100e', 6, -1, 7, 1], ['fog', 1.5, -60, 3, '#ff8a3a', 0.25], [-34, 5.5, 'dead', '#2a120e', 5, 8], ['fog', 0.6, -20, 2, '#e0602a', 0.2], ['ground'], [-9, 4.2, 'dead', '#160806', 4, 6.5, { dens: 0.6 }], [-3.5, 2.2, 'rock', '#1a0c0a', 0.3, 0.7, { dens: 0.7 }], [-1.2, 1.6, 'grass', '#1e0e0a', 0.5, 0.9, { dens: 0.6 }]],
  ground: ['#1a0c0a', '#4a2014'], path: '#3a1a12', fg: ['grass', '#0c0505', 2.6, 0.9, 1.6] };
const TH_E = { ...TH_Q, sky: ['#120a22', '#4a1a4a', '#b04a50'], moon: { x: 0.25, y: 0.28, r: 0.11, col: '#ffc8c8', craters: false }, clouds: 'rgba(30,10,30,.5)',
  layers: [['ridge', -160, '#2a1030', 9, 0, 3, 1.4], ['ridge', -90, '#1e0c22', 6, -1, 7, 1], ['fog', 1.5, -60, 3, '#d05a7a', 0.25], [-34, 6, 'dead', '#200c22', 5, 8], ['fog', 0.6, -20, 2, '#a04a6a', 0.2], ['ground'], [-9, 4.2, 'dead', '#120610', 4, 6.5, { dens: 0.6 }], [-3.5, 2.2, 'rock', '#160a14', 0.3, 0.7, { dens: 0.7 }], [-1.2, 1.6, 'grass', '#1a0c16', 0.5, 0.9, { dens: 0.6 }]],
  ground: ['#160a14', '#3a1a2a'], path: '#2e1622', fg: ['grass', '#0a0408', 2.6, 0.9, 1.6] };
const TH_C = { ...TH_Q, sky: ['#14060a', '#5a1410', '#d8401a'], moon: { x: 0.72, y: 0.34, r: 0.15, col: '#ffb070', craters: false }, clouds: 'rgba(30,6,6,.5)', embers: 70,
  layers: [['ridge', -160, '#300c0a', 10, 0, 3, 1.4], ['ridge', -90, '#220808', 6, -1, 7, 1], ['fog', 1.5, -60, 3, '#ff5a2a', 0.3], [-34, 5.5, 'dead', '#240a08', 5, 8], ['fog', 0.6, -20, 2, '#ff4a1a', 0.22], ['ground'], [-9, 4.2, 'dead', '#140404', 4, 6.5, { dens: 0.6 }], [-3.5, 2.2, 'rock', '#180808', 0.3, 0.7, { dens: 0.7 }], [-1.2, 1.6, 'grass', '#1c0808', 0.5, 0.9, { dens: 0.6 }]],
  ground: ['#180808', '#4a140c'], path: '#381410', fg: ['grass', '#0a0303', 2.6, 0.9, 1.6] };
const PANELS = [
  { name: 'QUITTER', sub: 'Stops when it gets hard.', col: '#3aa8ff', glow: 'rgba(70,170,255,0.65)', x0: 0, stamp: 'BURNED', outT: 11.0, ts: 9.2, TH: TH_Q, sky: null, fog: 0, acc: null },
  { name: 'EXCUSES', sub: 'Always has a reason.', col: '#b46bff', glow: 'rgba(180,110,255,0.65)', x0: 500, stamp: 'BURNED', outT: 19.6, ts: 17.2, TH: TH_E, sky: null, fog: 0, acc: 'glasses' },
  { name: 'COMEBACK', sub: 'Falls. Gets back up.', col: '#ff2a3d', glow: 'rgba(255,55,70,0.7)', x0: 1000, stamp: '', outT: 99, ts: 28.0, TH: TH_C, sky: null, fog: 0, acc: 'hero' },
];
const [QUI, EXC, CMB] = PANELS;
function RX(P, t) { if (t < P.ts) return P.x0 + V * t; const r0 = P.x0 + V * P.ts; const m = Math.min(t - P.ts, DEC); let x = r0 + V * (m - m * m / (2 * DEC)); if (P === CMB && t > 33.0) x += 0.7 * Math.min(t - 33, 2) + V * Math.max(0, t - 35.0) * Math.min(1, (t - 35.0) / 0.6); return x; }
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.08); P.ch.seed = P.x0; P.meters = t => Math.round(RX(P, Math.min(t, P.outT)) - P.x0); });
const RZ = 0.9, PZ = -0.8, SZ = 1.45;
let CUR = CMB;
function BG2D(t, P) { CUR = P || CMB; paintBG(t, CUR.TH); }
// ---------- phoenix state ----------
const FB = { x: 0, y: 3, flap: 0, open: 0, breath: null, ball: null, alpha: 1 };
const beakW = () => [FB.x + 2.0 * SZ, FB.y + 0.72 * SZ];
function setPhoenix(P, t) { const tx = RX(P, t); FB.x = tx - 5.4 + 0.5 * Math.sin(t * 0.7); FB.y = 1.5 + 0.2 * Math.sin(t * 2.4); FB.flap = Math.sin(t * 5.2); FB.open = 0.1; FB.breath = null; FB.ball = null; FB.alpha = 1;
  const att = (a, tgt) => { const u = ease(prog(t, a - 1.2, a)); FB.x = lerp(FB.x, tgt - 4.2, u); FB.y = lerp(FB.y, 1.7, u); };
  if (P === QUI) { att(10.4, RX(P, t)); const b = win(t, 10.4, 12.2, 0.1); if (b > 0) { FB.open = 1; FB.breath = [RX(P, t), 0.7, RZ, b]; } }
  if (P === EXC) { att(19.0, RX(P, t)); const b = win(t, 19.0, 20.6, 0.1); if (b > 0) { FB.open = 1; FB.breath = [RX(P, t), 0.7, RZ, b]; } }
  if (P === CMB) { if (t > 26.6 && t < 28.0) { const u = prog(t, 27.4, 28.0); FB.open = 0.5 + 0.5 * u; if (u > 0) { const b0 = beakW(); FB.ball = [lerp(b0[0], RX(P, 28.0), u), lerp(b0[1], 1.0, u), lerp(PZ, RZ, u)]; } }
    if (t >= 28.0 && t < 33.0) { FB.y = 2.6 + 0.2 * Math.sin(t * 3); }
    if (t >= 33.0) { const hx = RX(P, t); const b = win(t, 33.3, 35.0, 0.15); FB.x = hx - 5.0 - Math.max(0, t - 35.2) * 3.0; FB.y = 2.0 + Math.max(0, t - 35.2) * 0.9; if (b > 0) { FB.open = 1; FB.breath = [hx, 0.9, RZ, b]; } FB.alpha = 1 - prog(t, 37.6, 38.8); } } }
// ---------- runners ----------
const EXCP = t => ({ lean: -0.1, head: 0.1 * Math.sin(t * 3), L: [0.15, -0.05, 0.16], R: [-0.1, 0, 0.16], aL: [0.5, 0.9, 1.6, 0], aR: [0.5, 0.9, 1.6, 0] });
const RISEP = u => mixPose(COWER(0), { lean: -0.12, head: -0.3, L: [0.2, -0.1, 0.16], R: [-0.15, 0, 0.16], aL: [0.3, 0.5, 2.3, 0], aR: [0.3, 0.5, 2.3, 0] }, u);
function placeRunner(P, t) { const c = P.ch; c.root.visible = true; c.grey = 0; c.bodyCol = null; c.shadeCol = null; c.olCol = null; c.glowCol = P.glow; c.glowK = 0.45; c.acc = P.acc; c.prop = null; c.prop2 = null; c.alpha = 1; c.clipY = null; c.eyes = null;
  let x = RX(P, t), pose = runPose(x * Math.PI / 1.15, 1); const u = ease(prog(t, P.ts, P.ts + DEC));
  const burn = (a, b) => { const k = prog(t, a, b); c.grey = Math.max(c.grey, k); if (k > 0.5) c.bodyCol = '#3a3230'; if (t > a && t < a + 2) fx.push(['flame', x, 0.2, RZ, 1.2, 1 - prog(t, a + 1.1, a + 2)]); };
  if (P === QUI) { if (t > P.ts) pose = mixPose(runPose(x * Math.PI / 1.15, 1, 1), SITG(t), u); say(c, 'I QUIT. TOO HARD.', win(t, 9.6, 10.6, 0.1)); burn(10.7, 11.2); }
  if (P === EXC) { if (t > P.ts) pose = mixPose(runPose(x * Math.PI / 1.15, 1, 1), EXCP(t), u); say(c, 'IT\'S TOO HOT.', win(t, 17.4, 18.1, 0.08)); say(c, 'BAD SHOES.', win(t, 18.15, 18.7, 0.08)); say(c, 'NOT MY DAY...', win(t, 18.75, 19.4, 0.08)); burn(19.3, 19.8); }
  if (P === CMB) { if (t >= 28.0) { pose = mixPose(pose, COWER(t), ease(prog(t, 28.0, 28.35))); if (t < 31.4) c.grey = 0.35 * prog(t, 28.0, 28.4); const r = ease(prog(t, 31.4, 32.6)); if (r > 0) pose = RISEP(r); c.glowK = 0.2 + 0.6 * prog(t, 31.4, 32.8); if (t > 28.0 && t < 29.4) fx.push(['flame', x, 0.2, RZ, 1.0, 1 - prog(t, 28.6, 29.4)]); }
    if (t >= 33.0) { pose = t < 35.0 ? mixPose(RISEP(1), walkPose(x * 4.2), ease(prog(t, 33.2, 33.6))) : runPose(x * Math.PI / 1.15, 1); c.glowK = 0.9; c.glowCol = 'rgba(255,70,40,0.95)'; }
    say(c, 'NOT LIKE THIS.', win(t, 31.6, 32.75, 0.1)); say(c, 'AGAIN.', win(t, 33.2, 34.6, 0.1)); }
  runAt(c, x, RZ, pose, [1, 0, 0], 0.02); return x; }
function PANEL_WORLD(P, t) { PANELS.forEach(Q => Q.ch.root.visible = false); setPhoenix(P, t); const x = placeRunner(P, t); const cx = RX(P, Math.min(t, P.outT + 0.6)) - 2.0;
  return { cp: [cx, 1.9, 8.2], look: [cx, 1.95, 0], fov: 36 }; }
function PANEL_POST(P, t, y0, hh) { paintFG(t, P.TH); filmFX(t, y0, hh, 'rgba(255,140,60,.12)'); }
const FINAL_CH = CMB.ch;
function FINAL_WORLD(t) { PANELS.forEach(Q => Q.ch.root.visible = false); setPhoenix(CMB, t); const x = placeRunner(CMB, t);
  if (t > 35.4) fx.push(['speed', 0.35]);
  const C0 = window.DBG ? { cp: [FB.x + 0.5, FB.y, 14], look: [FB.x + 0.5, FB.y, 0], fov: 50 } : { cp: [x + 3.2, 1.4, 8.0], look: [x - 2.2, 2.5, 0], fov: 54 }; if (t < 35.0) return C0;
  const u = ease(prog(t, 35.0, 35.9)); return mixCam(C0, { cp: [x - 1.2, 2.2, 10.5], look: [x - 1.6, 2.4, 0], fov: 50 }, u); }
function POST(t) { paintFG(t, TH_C); filmFX(t, 0, H, 'rgba(255,120,60,.14)'); }
// ---------- illustrated phoenix (metre space, facing +x, origin = body centre) ----------
const qp = (a, b, c, n) => { const r = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; r.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]); } return r; };
const ribbon = (pts, wf) => () => { const n = pts.length, L = [], R = []; for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; const w = wf(i / (n - 1)) / 2; L.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); R.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); }
  octx.moveTo(...L[0]); for (const p of L) octx.lineTo(...p); for (const p of R.reverse()) octx.lineTo(...p); octx.closePath(); };
const leafW = (w0, w1 = 0.02) => u => u < 0.8 ? w0 * (0.45 + 0.55 * u / 0.8) + w1 : w0 * Math.sqrt(Math.max(0, 1 - ((u - 0.8) / 0.2) ** 2)) + w1 * (1 - u) * 5;
const inkW = (A, p, c, o = {}) => inkShape(A, p, c, { loCol: '#5a0800', lo: 0.4, lwk: 0.8, ...o });
const OR = '#f27a1c', YE = '#ffd040', RD = '#d42c18', DR = '#7a1810', CR = '#fff2b8';
function flameTongue(x, y, s, t, i) { const f = 0.75 + 0.25 * Math.sin(t * 17 + i * 2.3); octx.beginPath(); octx.moveTo(x - s * 0.3, y); octx.quadraticCurveTo(x - s * 0.5, y - s * 0.9 * f, x - s * 1.4 * f, y - s * 0.2); octx.quadraticCurveTo(x - s * 0.6, y + s * 0.5, x - s * 0.3, y); octx.fill(); }
function wingArt(A, t, a, far) { const S = [0.3, 0.38]; const sa = Math.sin(a), ca = Math.cos(a); const Wr = [S[0] - 0.55, S[1] + 1.45 * sa + 0.15]; const dirT = [-0.6 - 0.25 * ca, 0.95 * sa]; const Lp = far ? 1.7 : 2.0;
  const back = [-1, -0.35 * Math.sign(sa || 1) * 0.6];
  // primaries
  for (let j = 6; j >= 0; j--) { const f = j / 6; const dx = lerp(dirT[0], back[0], f * 0.8), dy = lerp(dirT[1], back[1] * 0.6 + dirT[1] * 0.4, f * 0.8); const l = Math.hypot(dx, dy); const L = Lp * (1 - 0.35 * f) * (1 + 0.04 * Math.sin(t * 8 + j));
    const e = [Wr[0] + dx / l * L, Wr[1] + dy / l * L]; const m = [(Wr[0] + e[0]) / 2 + dy / l * 0.08, (Wr[1] + e[1]) / 2 - dx / l * 0.08]; const pts = qp(Wr, m, e, 18);
    inkW(A, ribbon(pts, leafW(0.36, 0.0)), far ? (j % 2 ? DR : '#9a2414') : (j % 2 ? RD : OR), { sy: [Wr[1] - 1, Wr[1] + 1], hi: 0.25, lo: 0.35, inner: () => { inkLine(A, [Wr, m, e], 0.35, far ? '#4a0a06' : '#a83a10'); } }); }
  // secondaries along the arm
  for (let j = 0; j < 6; j++) { const f = j / 5; const r = [lerp(S[0], Wr[0], f), lerp(S[1], Wr[1], f)]; const e = [r[0] - 1.0 + 0.2 * f, r[1] - 0.35 - 0.15 * Math.sign(sa) * f + 0.05 * Math.sin(t * 7 + j)];
    inkW(A, ribbon(qp(r, [(r[0] + e[0]) / 2, (r[1] + e[1]) / 2 + 0.05], e, 8), leafW(0.34, 0.0)), far ? '#8a1e10' : (j % 2 ? OR : '#f89a2a'), { sy: [r[1] - 0.6, r[1] + 0.3], hi: 0.2, lo: 0.3 }); }
  // coverts (arm)
  inkW(A, () => { octx.moveTo(S[0] + 0.15, S[1] - 0.1); octx.quadraticCurveTo((S[0] + Wr[0]) / 2 + 0.15, (S[1] + Wr[1]) / 2 + 0.2, Wr[0], Wr[1]); octx.quadraticCurveTo(Wr[0] - 0.35, Wr[1] - 0.25, (S[0] + Wr[0]) / 2 - 0.45, (S[1] + Wr[1]) / 2 - 0.3); octx.quadraticCurveTo(S[0] - 0.4, S[1] - 0.25, S[0] + 0.15, S[1] - 0.1); },
    far ? '#a8301a' : '#ffb02a', { sy: [Wr[1] - 0.5, Wr[1] + 0.5], hi: 0.3, lo: 0.25, inner: () => { for (let r = 1; r < 4; r++) inkLine(A, qp([S[0] + 0.1 - r * 0.15, S[1] - 0.05 * r], [(S[0] + Wr[0]) / 2 - r * 0.12, (S[1] + Wr[1]) / 2 + 0.1 - r * 0.1], [Wr[0] - r * 0.12, Wr[1] - r * 0.08], 6), 0.35, '#c0601a'); } });
  // flame tongues along trailing feathers
  if (!far) { octx.save(); octx.globalCompositeOperation = 'lighter'; octx.fillStyle = 'rgba(255,170,60,0.55)'; for (let j = 0; j < 7; j++) { const f = j / 6; flameTongue(lerp(Wr[0] + dirT[0] * Lp * 0.8, S[0] - 1.0, f), lerp(Wr[1] + dirT[1] * Lp * 0.8, S[1] - 0.45, f), 0.35, t, j); } octx.restore(); } }
function phoenixArt(A, t) { octx.scale(SZ, SZ); A.lw /= SZ; const a = 0.25 + 1.0 * FB.flap;
  // aura
  octx.save(); octx.globalCompositeOperation = 'lighter'; const ag = octx.createRadialGradient(0, 0.3, 0, 0, 0.3, 3.2); ag.addColorStop(0, 'rgba(255,150,50,0.45)'); ag.addColorStop(1, 'rgba(255,60,20,0)'); octx.fillStyle = ag; octx.fillRect(-4, -3, 8, 6.5); octx.restore();
  // tail plumes
  for (let i = 4; i >= 0; i--) { const wv = Math.sin(t * 4.2 - i * 0.8); const s0 = [-0.75, -0.02 - 0.04 * i], c0 = [-2.0, 0.35 - 0.2 * i + 0.4 * wv], e0 = [-3.6 - 0.4 * (i % 3), -0.5 - 0.3 * i + 0.55 * Math.sin(t * 4.2 - i * 0.8 - 1.2)]; const pts = qp(s0, c0, e0, 20);
    inkW(A, ribbon(pts, u => 0.2 * (1 - u) ** 1.5 + 0.035), [RD, OR, DR, OR, RD][i], { sy: [-1, 0.3], hi: 0.2, lo: 0.3 });
    inkW(A, () => octx.ellipse(e0[0] + 0.05, e0[1], 0.24, 0.13, Math.atan2(e0[1] - c0[1], e0[0] - c0[0]), 0, 7), YE, { shade: false, inner: null }); inkW(A, () => octx.ellipse(e0[0] + 0.05, e0[1], 0.1, 0.06, 0, 0, 7), RD, { shade: false, lwk: 0.5 });
    octx.save(); octx.globalCompositeOperation = 'lighter'; octx.fillStyle = 'rgba(255,150,50,0.5)'; flameTongue(e0[0] - 0.1, e0[1], 0.4, t, i + 9); octx.restore(); }
  octx.save(); octx.translate(0.15, 0.22); octx.scale(0.9, 0.9); wingArt(A, t, a + 0.18, true); octx.restore();
  // legs tucked
  for (const o of [0, 0.15]) inkW(A, ribbon([[-0.05 + o, -0.25], [0.2 + o, -0.6], [0.45 + o, -0.62]], () => 0.09), '#c88a2a', { shade: false });
  const H = [1.48, 0.86];
  inkW(A, ribbon(qp([0.45, 0.25], [1.2, 0.3], [H[0] - 0.02, H[1] - 0.02], 12), u => 0.62 - 0.3 * u), OR, { sy: [0.0, 1.1] });
  // body
  const body = () => { octx.moveTo(1.05, 0.3); octx.bezierCurveTo(0.95, 0.8, -0.4, 0.68, -0.95, 0.12); octx.bezierCurveTo(-0.55, -0.42, 0.7, -0.45, 1.05, 0.3); };
  inkW(A, body, OR, { sy: [-0.45, 0.75], inner: () => { octx.fillStyle = YE; octx.beginPath(); octx.ellipse(0.35, -0.12, 0.6, 0.22, 0.12, 0, 7); octx.fill(); for (let r = 0; r < 3; r++) for (let j = 0; j < 5; j++) { const x = -0.6 + j * 0.32 + r * 0.12, y = 0.35 - r * 0.2; octx.strokeStyle = 'rgba(150,40,10,.6)'; octx.lineWidth = A.lw * 0.4; octx.beginPath(); octx.arc(x, y, 0.12, Math.PI * 1.1, Math.PI * 1.9); octx.stroke(); } } });
  // head
  for (let i = 0; i < 4; i++) { const wv = 0.08 * Math.sin(t * 6 + i); inkW(A, ribbon(qp([H[0] - 0.05, H[1] + 0.12], [H[0] - 0.4 - 0.1 * i, H[1] + 0.45 + 0.08 * i + wv], [H[0] - 1.1 - 0.25 * i, H[1] + 0.35 + 0.18 * i + 2 * wv], 12), leafW(0.17, 0.0)), [YE, OR, RD, YE][i], { shade: false }); }
  inkW(A, () => octx.ellipse(H[0], H[1], 0.33, 0.28, -0.15, 0, 7), OR, { sy: [H[1] - 0.25, H[1] + 0.25] });
  const op = FB.open; // beak
  if (op > 0.2) inkW(A, () => { octx.moveTo(H[0] + 0.18, H[1] - 0.05); octx.lineTo(H[0] + 0.62, H[1] - 0.12); octx.lineTo(H[0] + 0.5, H[1] - 0.25 - 0.18 * op); octx.closePath(); }, '#5a0a08', { shade: false });
  inkW(A, () => { octx.moveTo(H[0] + 0.15, H[1] + 0.08); octx.quadraticCurveTo(H[0] + 0.55, H[1] + 0.1, H[0] + 0.68, H[1] - 0.06); octx.quadraticCurveTo(H[0] + 0.66, H[1] - 0.16, H[0] + 0.58, H[1] - 0.14); octx.quadraticCurveTo(H[0] + 0.4, H[1] - 0.05, H[0] + 0.18, H[1] - 0.06); octx.closePath(); }, '#ffc23a', { sy: [H[1] - 0.15, H[1] + 0.1] });
  inkW(A, () => { octx.moveTo(H[0] + 0.18, H[1] - 0.08); octx.quadraticCurveTo(H[0] + 0.4, H[1] - 0.12 - 0.2 * op, H[0] + 0.52, H[1] - 0.2 - 0.22 * op); octx.quadraticCurveTo(H[0] + 0.35, H[1] - 0.22 - 0.18 * op, H[0] + 0.15, H[1] - 0.16); octx.closePath(); }, '#e8a020', { shade: false });
  // eye
  inkW(A, () => octx.ellipse(H[0] + 0.08, H[1] + 0.04, 0.09, 0.065, -0.1, 0, 7), CR, { shade: false, lwk: 0.7 });
  octx.fillStyle = '#ff3a10'; octx.beginPath(); octx.arc(H[0] + 0.11, H[1] + 0.035, 0.045, 0, 7); octx.fill(); octx.fillStyle = '#100'; octx.beginPath(); octx.ellipse(H[0] + 0.115, H[1] + 0.035, 0.014, 0.04, 0, 0, 7); octx.fill();
  inkLine(A, [[H[0] - 0.08, H[1] + 0.16], [H[0] + 0.1, H[1] + 0.13], [H[0] + 0.22, H[1] + 0.06]], 1.1);
  wingArt(A, t, a, false); }
function drawFireStream(t) { const fire = (x0, y0, x1, y1, a, n, r0, r1) => { octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const u = (t * 2.4 + i / n) % 1; const x = lerp(x0, x1, u) + Math.sin(t * 13 + i * 2.1) * r1 * 0.3 * u, y = lerp(y0, y1, u) + Math.cos(t * 11 + i) * r1 * 0.3 * u; const r = lerp(r0, r1, u);
    const g = octx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,240,180,${0.8 * a})`); g.addColorStop(0.35, `rgba(255,150,40,${0.6 * a})`); g.addColorStop(1, 'rgba(255,40,10,0)'); octx.fillStyle = g; octx.fillRect(x - r, y - r, 2 * r, 2 * r); } octx.restore(); };
  const b = beakW(); const qb = scrW(b[0], b[1], PZ); const k = kAt(qb);
  if (FB.breath) { const [x, y, z, a] = FB.breath; const qt = scrW(x, y, z); fire(qb.x, qb.y, qt.x, qt.y, a, 28, 0.15 * k, 1.0 * k); }
  if (FB.ball) { const q = scrW(...FB.ball); const r = 0.5 * kAt(q); fire(q.x, q.y, q.x + 2, q.y, 1, 6, r, r * 1.3); } }
function heroWings(t) { const c = CMB.ch; if (CUR !== CMB || !c.root.visible) return; const a = t >= 33 ? prog(t, 33.0, 33.8) : 0; if (a <= 0) return; const nk = WPo(c.neck), pl = WPo(c.pelvis); const q = scrW((nk.x + pl.x) / 2 - 0.05, (nk.y * 2 + pl.y) / 3, nk.z - 0.05); const k = kAt(q);
  octx.save(); octx.globalCompositeOperation = 'lighter'; const fl = Math.sin(t * 4) * 0.15; for (const sd of [-1, 1]) for (let i = 0; i < 8; i++) { const an = -Math.PI / 2 + sd * (0.45 + i * 0.2) + fl * sd; const L = (1.5 - i * 0.12) * k * (0.6 + 0.4 * a); const x1 = q.x + Math.cos(an) * L, y1 = q.y + Math.sin(an) * L * 0.75;
    const g = octx.createLinearGradient(q.x, q.y, x1, y1); g.addColorStop(0, `rgba(255,60,40,${0.75 * a})`); g.addColorStop(0.6, `rgba(255,140,40,${0.5 * a})`); g.addColorStop(1, 'rgba(255,200,80,0)'); octx.strokeStyle = g; octx.lineWidth = (0.17 - i * 0.012) * k; octx.lineCap = 'round'; octx.beginPath(); octx.moveTo(q.x, q.y); octx.quadraticCurveTo((q.x + x1) / 2 - sd * 0.1 * k, (q.y + y1) / 2 - 0.2 * k, x1, y1); octx.stroke(); }
  octx.restore(); glowAt(q.x, q.y, 1.3 * k, '#ff4a2a', 0.35 * a); }
function runnerShadow(P) { const c = P.ch; if (!c.root.visible) return; const v = WPo(c.pelvis); if (v.y > 1.2) return; const q = scrW(v.x, 0.02, v.z); const k = kAt(q); octx.fillStyle = 'rgba(0,0,0,.4)'; octx.beginPath(); octx.ellipse(q.x, q.y, 0.45 * k, 0.07 * k, 0, 0, 7); octx.fill(); }
function TOON(t, ph, P) { CUR = P || CMB; if (ph === 0) { runnerShadow(CUR); heroWings(t); if (FB.alpha > 0.01) { octx.save(); octx.globalAlpha = FB.alpha; art(FB.x, FB.y, PZ, 1, A => phoenixArt(A, t)); octx.restore(); } } else drawFireStream(t); }
window.TOON = TOON; window.DBG = /dbg=1/.test(location.search); window.BG2D = BG2D;
SHAKE = t => 0.05 * pulse(t, 28.0, 0.25) + 0.03 * win(t, 33.3, 35.0, 0.2);
const CAPS3 = [[0.4, 4.75, 'THE PHOENIX HUNTS THE WEAK.', '#fff'], [5.1, 7.5, 'THE FIRE IS COMING.', '#ffc8a0'], [7.6, 12.4, 'QUITTER SAT DOWN...', '#8fcaff'], [12.6, 15.4, '...THE FIRE DIDN\'T.', '#8fcaff'],
  [15.6, 19.8, 'EXCUSES HAD A REASON.', '#d3a6ff'], [20.0, 23.3, 'FIRE DOESN\'T CARE.', '#d3a6ff'], [23.5, 27.6, 'COMEBACK KEPT RUNNING.', '#ffb0b8'], [27.8, 32.75, 'THEN HE FELL TOO...', '#ff2a3d']];
const FINAL_PILL = 'COMEBACK', FINAL_SUB = 'FALLS. GETS BACK UP.';
const FINAL_TEXT = [[33.4, 35.0, 'HE ROSE FROM THE ASHES.', '#fff', 40, 160], [35.3, 39.2, 'FALL. RISE. AGAIN.', RED, 52, 170]];
