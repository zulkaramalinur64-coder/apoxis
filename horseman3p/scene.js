// ================= HEADLESS HORSEMAN (painted 2D) — FROZEN / LOOKS BACK / STEADY. Only the bridge is safe. 40 s =================
BLOOM = 0.4; window.GRAINK = 0.12;
const V = 5.4, TFIN = 33, DEC = 0.7;
const mkTH = (sky, moonCol, mx, fogC, ridgeA, ridgeB, treeC, nearC, ground, path, fgC) => ({ sky, moon: { x: mx, y: 0.3, r: 0.13, col: moonCol }, stars: 50, clouds: 'rgba(10,16,24,.5)',
  layers: [['ridge', -160, ridgeA, 9, 0, 3, 1.2], ['fog', 1.2, -90, 3.5, fogC, 0.35], ['ridge', -70, ridgeB, 5, -1, 7, 1], [-36, 5, 'dead', treeC, 6, 10], ['fog', 0.5, -24, 2.5, fogC, 0.3], ['ground'], [-12, 3.2, 'grave', nearC, 0.7, 1.3, { dens: 0.55 }], [-9, 5.5, 'dead', nearC, 4, 7, { dens: 0.6 }], [-3.2, 3.6, 'pumpkin', null, 0.4, 0.6, { dens: 0.35 }], [-1.4, 1.5, 'grass', nearC, 0.4, 0.8, { dens: 0.6 }]],
  ground, path, fg: ['reeds', fgC, 2.4, 0.9, 1.6] });
const TH_F = mkTH(['#06101c', '#123048', '#3a6a7a'], '#e8f4f0', 0.75, '#7ab0c0', '#12283a', '#0c1c2a', '#0e2030', '#08121c', ['#060c12', '#1a3040'], '#1e2a30', '#03080c');
const TH_L = mkTH(['#0c0818', '#2a1a48', '#5a4a7a'], '#f0e8ff', 0.25, '#9a8ac8', '#1e163a', '#140e2a', '#18122c', '#0c0818', ['#08060e', '#221a38'], '#262036', '#050308');
const TH_S = mkTH(['#120608', '#3a1018', '#7a3a2a'], '#ffe0c0', 0.72, '#c07060', '#2a0e12', '#1c080c', '#200a0e', '#100406', ['#0a0404', '#2e1210'], '#301a16', '#060202');
const PANELS = [
  { name: 'FROZEN', sub: 'Fear locks his legs.', col: '#3aa8ff', glow: 'rgba(70,170,255,0.65)', x0: 0, stamp: 'CAUGHT', outT: 11.0, ts: 9.0, TH: TH_F, acc: null },
  { name: 'LOOKS BACK', sub: 'Keeps checking behind.', col: '#b46bff', glow: 'rgba(180,110,255,0.65)', x0: 500, stamp: 'CAUGHT', outT: 19.6, ts: 18.7, TH: TH_L, acc: null },
  { name: 'STEADY', sub: 'Eyes on the bridge.', col: '#ff2a3d', glow: 'rgba(255,55,70,0.7)', x0: 1000, stamp: '', outT: 99, ts: 99, TH: TH_S, acc: 'hero' },
];
const [FRZ, LKB, STD] = PANELS;
function RX(P, t) { if (P === LKB && t > 15.5) { const sl = Math.min(t, P.ts) - 15.5; let x = P.x0 + V * 15.5 + V * 0.82 * sl; if (t > P.ts) { const m = Math.min(t - P.ts, 0.4); x += V * 0.82 * (m - m * m / 0.8); } return x; }
  if (t < P.ts) return P.x0 + V * t; const r0 = P.x0 + V * P.ts; const m = Math.min(t - P.ts, DEC); return r0 + V * (m - m * m / (2 * DEC)); }
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.08); P.ch.seed = P.x0; P.meters = t => Math.round(RX(P, Math.min(t, P.outT)) - P.x0); });
const RZ = 0.9, HMZ = 0.1, HS = 1.25;
const XB = RX(STD, 33.0) + 2.2;   // bridge start (final)
let CUR = STD;
function BG2D(t, P) { CUR = P || STD; paintBG(t, CUR.TH); if (CUR === STD) drawBridge(t, false); }
// ---------- horseman state ----------
const HM = { x: 0, ph: 0, rear: 0, throwU: -1, swordU: -1, pk: null, burst: null, alpha: 1 };
function setHM(P, t) { const tx = RX(P, t); HM.x = tx - 5.8 + 0.4 * Math.sin(t * 0.6); HM.ph = t * 9.5; HM.rear = 0; HM.throwU = -1; HM.swordU = -1; HM.pk = null; HM.burst = null; HM.alpha = 1;
  const close = (a, b, gap) => { const u = ease(prog(t, a, b)); HM.x = lerp(HM.x, tx - gap, u); };
  if (P === FRZ) { close(9.4, 10.6, 3.6); const u = prog(t, 10.3, 10.6), f = prog(t, 10.6, 11.0); HM.throwU = t > 10.0 && t < 10.7 ? u : -1; if (f > 0 && f < 1) { const h = handW(); HM.pk = [lerp(h[0], RX(P, 11), f), lerp(h[1], 0.8, f) + 1.2 * Math.sin(Math.PI * f), lerp(HMZ, RZ, f)]; } if (t >= 11.0 && t < 12.6) HM.burst = [RX(P, 11), 0.5, RZ, t - 11.0]; }
  if (P === LKB) { close(18.6, 19.5, 1.9); HM.swordU = t > 19.0 && t < 20.0 ? prog(t, 19.25, 19.65) : -1; if (t > 19.6) HM.x = lerp(tx - 1.9, tx + 6, ease(prog(t, 19.6, 21.0))); }
  if (P === STD) { close(26.0, 30.0, 3.4); if (t >= 33.0) { HM.x = Math.min(tx - 3.0, XB - 2.4); HM.rear = win(t, 34.6, 37.4, 0.35); HM.throwU = t > 35.2 && t < 36.2 ? prog(t, 35.6, 35.9) : -1; const f = prog(t, 35.9, 36.3); if (f > 0 && f < 1) { const h = handW(); HM.pk = [lerp(h[0], XB + 0.3, f), lerp(h[1], 1.0, f) + 0.8 * Math.sin(Math.PI * f), lerp(HMZ, 1.6, f)]; } if (t >= 36.3 && t < 38) HM.burst = [XB + 0.3, 0.9, 1.6, t - 36.3]; HM.alpha = 1 - prog(t, 37.6, 38.8); if (t > HM.stopT) HM.ph = HM.stopT * 9.5; } } }
HM.stopT = 34.6;
const handW = () => [HM.x + 0.6 * HS, 3.0 * HS - 0.4];
// ---------- runners ----------
const FROZENP = t => ({ ...SHOCK, lean: -0.1 + 0.03 * Math.sin(t * 40), aL: [0.6, 0.3, 1.9 + 0.08 * Math.sin(t * 37), 0], aR: [0.6, 0.3, 1.9 + 0.08 * Math.sin(t * 41), 0] });
function placeRunner(P, t) { const c = P.ch; c.root.visible = true; c.grey = 0; c.bodyCol = null; c.shadeCol = null; c.olCol = null; c.glowCol = P.glow; c.glowK = 0.45; c.acc = P.acc; c.prop = null; c.prop2 = null; c.alpha = 1; c.clipY = null; c.eyes = null;
  let x = RX(P, t), pose = runPose(x * Math.PI / 1.15, 1), y = 0.02, fw = [1, 0, 0]; const u = ease(prog(t, P.ts, P.ts + DEC)); c.grey = prog(t, P.outT - 0.1, P.outT + 0.4);
  if (P === FRZ) { if (t > P.ts) pose = mixPose(pose, FROZENP(t), u); say(c, 'I... CAN\'T... MOVE...', win(t, 9.4, 10.8, 0.1)); if (t > 11.0 && t < 12.8) fx.push(['flame', x, 0.2, RZ, 1.2, 1 - prog(t, 12, 12.8)]); }
  if (P === LKB) { if (t > 15.5 && t < P.ts) { pose = mixPose(runPose(x * Math.PI / 1.15, 0.8), LOOKB(t), 0.55 + 0.25 * Math.sin(t * 3)); fw = [1, 0, 0.25 * Math.sin(t * 3)]; } if (t >= P.ts) pose = mixPose(pose, COWER(t), ease(prog(t, P.ts, P.ts + 0.35)));
    say(c, 'IS HE CLOSE?!', win(t, 15.8, 16.9, 0.1)); say(c, 'HOW CLOSE?!', win(t, 17.3, 18.5, 0.1)); }
  if (P === STD) { say(c, 'EYES ON THE BRIDGE.', win(t, 24.6, 26.2, 0.12)); say(c, 'DON\'T LOOK BACK.', win(t, 29.4, 31.2, 0.12)); if (t >= 33 && x > XB - 0.2) y = 0.32; if (t > 35.2) { c.glowK = 0.85; c.glowCol = 'rgba(255,60,60,0.9)'; } }
  runAt(c, x, RZ, pose, fw, y); return x; }
function PANEL_WORLD(P, t) { PANELS.forEach(Q => Q.ch.root.visible = false); setHM(P, t); placeRunner(P, t); const cx = RX(P, Math.min(t, P.outT + 0.6)) - 2.2;
  return { cp: [cx, 1.9, 8.4], look: [cx, 1.95, 0], fov: 36 }; }
function PANEL_POST(P, t, y0, hh) { paintFG(t, P.TH); filmFX(t, y0, hh, 'rgba(120,180,220,.10)'); }
const FINAL_CH = STD.ch;
function FINAL_WORLD(t) { PANELS.forEach(Q => Q.ch.root.visible = false); setHM(STD, t); const x = placeRunner(STD, t);
  if (t < 35.0) return { cp: [x + 3.6, 1.3, 7.6], look: [x - 2.6, 2.2, 0], fov: 54 };
  const C0 = { cp: [x + 3.6, 1.3, 7.6], look: [x - 2.6, 2.2, 0], fov: 54 }, CB = { cp: [XB + 1.4, 1.6, 11.6], look: [XB - 2.0, 2.0, 0], fov: 54 };
  if (t < 36.6) return mixCam(C0, CB, ease(prog(t, 35.0, 35.7)));
  return mixCam(CB, { cp: [x - 1.0, 1.5, 8.6], look: [x - 1.5, 1.75, 0], fov: 54 }, ease(prog(t, 36.7, 37.1))); }
function POST(t) { paintFG(t, TH_S); filmFX(t, 0, H, 'rgba(200,120,120,.10)'); }
// ---------- bridge ----------
function drawBridge(t, front) { const [a, b] = xRange(0.9); if (b < XB - 2 || a > XB + 44) return; const zs = front ? [1.7] : [0.0];
  if (!front) { const w1 = G(XB - 0.4, 0, -1.6), w2 = G(XB + 40, 0, 3.0); const wl = Math.max(0, w1.x), wy = G(XB, 0, -1.4).y; octx.fillStyle = '#0c1a24'; octx.fillRect(wl, wy, W - wl, OFFY + HH - wy); octx.fillStyle = 'rgba(255,220,190,.12)'; for (let i = 0; i < 9; i++) { const yy = wy + 30 + i * 26, ww = 160 - i * 12; octx.fillRect(W * 0.62 - ww / 2 + Math.sin(T_ * 2 + i) * 10, yy, ww, 5); }
    const xa = Math.max(XB - 0.4, a - 1), xb = Math.min(XB + 40, b + 1); const d1 = G(xa, 0.32, 0.0), d2 = G(xb, 0.32, 0.0), d3 = G(xb, 0.32, 1.8), d4 = G(xa, 0.32, 1.8); octx.fillStyle = '#4a3020'; octx.beginPath(); octx.moveTo(d1.x, d1.y); octx.lineTo(d2.x, d2.y); octx.lineTo(d3.x, d3.y); octx.lineTo(d4.x, d4.y); octx.fill();
    octx.strokeStyle = '#2a180c'; octx.lineWidth = 2; for (let i = 0; i < 162; i++) { const x = XB - 0.4 + i * 0.25; if (x < a - 1 || x > b + 1) continue; const p = G(x, 0.32, 0), q = G(x, 0.32, 1.8); octx.beginPath(); octx.moveTo(p.x, p.y); octx.lineTo(q.x, q.y); octx.stroke(); } }
  for (const z of zs) { const k = kAt(G(XB, 1, z)); octx.strokeStyle = '#1a0e08'; octx.fillStyle = '#5a3a22'; for (let i = 0; i <= 25; i++) { const x = XB - 0.3 + i * 1.6; const p = G(x, 0.3, z), q = G(x, 1.35, z); octx.lineWidth = 0.16 * k; octx.beginPath(); octx.moveTo(p.x, p.y); octx.lineTo(q.x, q.y); octx.strokeStyle = '#1a0e08'; octx.stroke(); octx.lineWidth = 0.1 * k; octx.strokeStyle = '#6a4428'; octx.stroke(); }
    const r1 = G(XB - 0.3, 1.25, z), r2 = G(XB + 39.7, 1.25, z); octx.lineWidth = 0.14 * k; octx.strokeStyle = '#1a0e08'; octx.beginPath(); octx.moveTo(r1.x, r1.y); octx.lineTo(r2.x, r2.y); octx.stroke(); octx.lineWidth = 0.08 * k; octx.strokeStyle = '#7a5030'; octx.stroke(); }
  if (!front) { const s = G(XB - 1.2, 0, 0.0), k = kAt(s); octx.fillStyle = '#3a2a1a'; octx.fillRect(s.x - 0.05 * k, s.y - 1.6 * k, 0.1 * k, 1.6 * k); octx.fillStyle = '#6a5038'; octx.fillRect(s.x - 0.55 * k, s.y - 1.7 * k, 1.1 * k, 0.35 * k); octx.fillStyle = '#e8d8b0'; octx.font = `900 ${0.16 * k}px Inter`; octx.textAlign = 'center'; octx.fillText('BRIDGE', s.x, s.y - 1.47 * k); octx.textAlign = 'left'; } }
// ---------- illustrated horse + headless rider (metre space, facing +x, origin = ground under barrel) ----------
const qpH = (a, b, c, n) => { const r = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; r.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]); } return r; };
const ribH = (pts, wf) => () => { const n = pts.length, L = [], R = []; for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; const w = wf(i / (n - 1)) / 2; L.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); R.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); } octx.moveTo(...L[0]); for (const p of L) octx.lineTo(...p); for (const p of R.reverse()) octx.lineTo(...p); octx.closePath(); };
const HB = '#1e2230', HB2 = '#131620', HL = '#5a6a8a', CO = '#241826', CA = '#140e16', CR2 = '#7a0e1a';
const inkH = (A, p, c, o = {}) => inkShape(A, p, c, { loCol: '#000008', lo: 0.5, hi: 0.12, lwk: 0.85, ...o });
function legH(A, root, front, ph, far) { const s = Math.sin(ph), c = Math.cos(ph); let t1, t2; if (HM.rear > 0 && front) { t1 = lerp(0.55 * s, 1.3, HM.rear); t2 = lerp(t1 - 0.9 * Math.max(0, c), t1 - 2.2, HM.rear); } else if (front) { t1 = 0.55 * s; t2 = t1 - 1.1 * Math.max(0, c); } else { t1 = 0.5 * s - 0.1; t2 = t1 + 0.35 + 0.8 * Math.max(0, c); if (HM.rear > 0) { t1 = lerp(t1, -0.4, HM.rear); t2 = lerp(t2, 0.1, HM.rear); } }
  const K = [root[0] + 0.52 * Math.sin(t1), root[1] - 0.52 * Math.cos(t1)], F = [K[0] + 0.55 * Math.sin(t2), K[1] - 0.55 * Math.cos(t2)]; const col = far ? HB2 : HB;
  inkH(A, ribH([root, K], u => lerp(front ? 0.3 : 0.4, 0.16, u)), col, { sy: [F[1], root[1]] }); inkH(A, ribH([K, F], u => lerp(0.15, 0.11, u)), col, { sy: [F[1], K[1]] });
  inkH(A, () => { octx.moveTo(F[0] - 0.09, F[1] + 0.02); octx.lineTo(F[0] + 0.1, F[1] + 0.02); octx.lineTo(F[0] + 0.13, F[1] - 0.12); octx.lineTo(F[0] - 0.1, F[1] - 0.12); octx.closePath(); }, '#0a0a0e', { shade: false }); return F; }
function horsemanArt(A, t) { octx.scale(HS, HS); A.lw /= HS; const ph = HM.ph, bob = 0.07 * Math.sin(2 * ph) * (1 - HM.rear);
  octx.translate(0, bob); if (HM.rear > 0) { octx.translate(-0.65, 1.0); octx.rotate(0.62 * HM.rear); octx.translate(0.65, -1.0); }
  // cape (behind everything)
  const cw = (i) => 0.25 * Math.sin(t * 6 - i * 0.9); inkH(A, () => { octx.moveTo(0.1, 2.35); const pts = [[-0.6, 2.4 + cw(1)], [-1.3, 2.25 + cw(2)], [-1.9, 1.95 + cw(3)], [-2.2, 1.55 + cw(4)]]; for (const p of pts) octx.lineTo(...p); octx.lineTo(-1.6, 1.35 + cw(3) * 0.7); octx.lineTo(-1.0, 1.4 + cw(2) * 0.5); octx.lineTo(-0.3, 1.6); octx.closePath(); }, CR2, { sy: [1.3, 2.4], lo: 0.4 });
  // tail
  for (let i = 0; i < 4; i++) inkH(A, ribH(qpH([-1.0, 1.45], [-1.5, 1.4 + 0.1 * Math.sin(t * 7 + i)], [-1.9 - 0.1 * i, 1.0 + 0.2 * Math.sin(t * 7 + i - 1) - 0.08 * i], 10), u => 0.14 * (1 - u) + 0.03), '#0e1016', { shade: false, lwk: 0.6 });
  // far legs
  legH(A, [0.62, 1.05], true, ph + 0.6, true); legH(A, [-0.62, 1.08], false, ph + 0.5, true);
  // body
  inkH(A, () => { octx.moveTo(0.95, 1.5); octx.bezierCurveTo(1.0, 0.95, 0.3, 0.85, -0.3, 0.95); octx.bezierCurveTo(-1.0, 0.92, -1.15, 1.25, -1.05, 1.5); octx.bezierCurveTo(-0.95, 1.75, -0.4, 1.68, 0.0, 1.62); octx.bezierCurveTo(0.4, 1.62, 0.8, 1.75, 0.95, 1.5); }, HB, { sy: [0.9, 1.75], inner: () => { inkLine(A, [[0.75, 1.0], [0.6, 1.3], [0.75, 1.55]], 0.5, '#3a4460'); inkLine(A, [[-0.55, 1.0], [-0.75, 1.3], [-0.6, 1.6]], 0.5, '#3a4460'); octx.strokeStyle = 'rgba(120,150,200,.35)'; octx.lineWidth = A.lw * 1.4; octx.beginPath(); octx.moveTo(-0.9, 1.6); octx.quadraticCurveTo(0, 1.72, 0.85, 1.62); octx.stroke(); } });
  // neck + head
  const N0 = [0.7, 1.45], N1 = [1.15, 2.05]; inkH(A, ribH(qpH(N0, [1.0, 1.75], N1, 10), u => 0.55 - 0.25 * u), HB, { sy: [1.3, 2.2] });
  inkH(A, () => { octx.moveTo(1.02, 2.2); octx.quadraticCurveTo(1.3, 2.3, 1.42, 2.0); octx.lineTo(1.62, 1.78); octx.quadraticCurveTo(1.66, 1.66, 1.55, 1.64); octx.lineTo(1.3, 1.75); octx.quadraticCurveTo(1.1, 1.85, 1.02, 2.0); octx.closePath(); }, HB, { sy: [1.62, 2.3], inner: () => inkLine(A, [[1.15, 1.95], [1.32, 1.86], [1.5, 1.72]], 0.4, '#3a4460') });
  inkH(A, () => { octx.moveTo(1.08, 2.18); octx.lineTo(1.04, 2.4); octx.lineTo(1.16, 2.22); octx.closePath(); }, HB, { shade: false });
  // glowing eye + nostril smoke
  octx.save(); octx.fillStyle = '#ff3a1a'; octx.shadowColor = '#ff2a10'; octx.shadowBlur = 0.15 * A.k * HS; octx.beginPath(); octx.ellipse(1.24, 2.04, 0.05, 0.035, -0.4, 0, 7); octx.fill(); octx.restore();
  octx.save(); octx.globalAlpha = 0.35; octx.fillStyle = '#c8d8e8'; for (let i = 0; i < 4; i++) { const p = (t * 1.5 + i / 4) % 1; octx.beginPath(); octx.arc(1.65 + p * 0.5, 1.68 - p * 0.1, 0.04 + p * 0.12, 0, 7); octx.fill(); } octx.restore();
  // mane (ghost fire)
  for (let i = 0; i < 7; i++) { const f = i / 6; const r = [lerp(1.12, 0.65, f), lerp(2.15, 1.62, f)]; inkH(A, ribH(qpH(r, [r[0] - 0.25, r[1] + 0.15 + 0.06 * Math.sin(t * 9 + i)], [r[0] - 0.55, r[1] + 0.05 + 0.12 * Math.sin(t * 9 + i + 1)], 8), u => 0.12 * (1 - u) + 0.01), i % 2 ? '#2a3a6a' : '#0e1220', { shade: false, lwk: 0.5 }); }
  // rider: far leg, torso, arms
  inkH(A, ribH([[0.0, 1.65], [0.32, 1.32], [0.26, 0.98]], () => 0.17), '#1a121c', { shade: false });
  inkH(A, () => { octx.moveTo(-0.22, 1.62); octx.lineTo(0.22, 1.62); octx.lineTo(0.3, 2.3); octx.lineTo(-0.05, 2.36); octx.closePath(); }, CO, { sy: [1.6, 2.36], inner: () => { for (let i = 0; i < 4; i++) { octx.fillStyle = '#c8a040'; octx.beginPath(); octx.arc(0.2, 1.75 + i * 0.14, 0.02, 0, 7); octx.fill(); } } });
  inkH(A, () => { octx.moveTo(-0.12, 2.3); octx.lineTo(-0.2, 2.55); octx.lineTo(0.08, 2.36); octx.lineTo(0.38, 2.52); octx.lineTo(0.3, 2.28); octx.closePath(); }, CA, { shade: false });
  // neck stump smoke
  octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const p = (t * 0.9 + i / 6) % 1; octx.globalAlpha = 0.35 * (1 - p); octx.fillStyle = '#7affc8'; octx.beginPath(); octx.arc(0.1 - p * 0.4 + 0.05 * Math.sin(t * 5 + i), 2.4 + p * 0.6, 0.05 + p * 0.1, 0, 7); octx.fill(); } octx.restore();
  // reins arm
  inkH(A, ribH([[0.15, 2.25], [0.45, 1.95], [0.78, 1.9]], () => 0.11), CO, { shade: false }); inkLine(A, [[0.78, 1.9], [1.1, 1.95], [1.4, 1.8]], 0.5, '#8a6a3a');
  // near leg with boot + stirrup
  inkH(A, ribH([[0.0, 1.62], [0.34, 1.3], [0.28, 0.95]], u => 0.2 - 0.05 * u), '#2a1e2c', { sy: [0.9, 1.6] }); inkH(A, () => octx.ellipse(0.33, 0.92, 0.16, 0.07, 0, 0, 7), '#0a0608', { shade: false });
  // throwing / sword arm
  let ea = 2.2, ha = 2.6; if (HM.throwU >= 0) { const u = HM.throwU; ea = lerp(2.9, 0.9, ease(u)); ha = lerp(3.2, 0.6, ease(u)); } if (HM.swordU >= 0) { const u = HM.swordU; ea = lerp(2.6, -0.2, ease(u)); ha = lerp(2.9, -0.6, ease(u)); }
  const S = [0.18, 2.28], E = [S[0] + 0.38 * Math.sin(ea), S[1] - 0.38 * Math.cos(ea)], Hn = [E[0] + 0.36 * Math.sin(ha), E[1] - 0.36 * Math.cos(ha)];
  if (HM.swordU >= 0) { const tip = [Hn[0] + 1.3 * Math.sin(ha), Hn[1] - 1.3 * Math.cos(ha)]; inkH(A, ribH([Hn, tip], u => 0.09 * (1 - u * 0.8)), '#c8d0dc', { shade: false }); if (HM.swordU > 0.1 && HM.swordU < 0.95) { octx.save(); octx.globalCompositeOperation = 'lighter'; octx.strokeStyle = 'rgba(200,230,255,.5)'; octx.lineWidth = 0.08; octx.beginPath(); octx.arc(S[0], S[1], 1.9, Math.PI / 2 - ha - 0.9, Math.PI / 2 - ha); octx.stroke(); octx.restore(); } }
  inkH(A, ribH([S, E, Hn], () => 0.12), CO, { shade: false });
  if (HM.throwU < 0 || HM.throwU < 0.98) { if (!HM.pk && HM.swordU < 0) jackO(A, Hn[0] + 0.04, Hn[1] + 0.2, 0.24, t); }
  legH(A, [0.6, 1.02], true, ph, false); legH(A, [-0.65, 1.05], false, ph - 0.1, false); }
function jackO(A, x, y, r, t) { octx.save(); octx.globalCompositeOperation = 'lighter'; const g = octx.createRadialGradient(x, y, 0, x, y, r * 4); g.addColorStop(0, 'rgba(255,170,50,.55)'); g.addColorStop(1, 'rgba(255,90,20,0)'); octx.fillStyle = g; octx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); octx.restore();
  for (const ox of [-0.45, 0.45, 0]) inkH(A, () => octx.ellipse(x + ox * r, y, r * (ox ? 0.6 : 0.68), r * 0.85, 0, 0, 7), '#f07a1a', { sy: [y - r, y + r], hi: 0.25, lo: 0.3, loCol: '#5a1000' });
  octx.fillStyle = '#fff070'; octx.shadowColor = '#ffb020'; octx.shadowBlur = r * A.k * HS * 0.6; const fl = 0.85 + 0.15 * Math.sin(t * 20); for (const s of [-1, 1]) { octx.beginPath(); octx.moveTo(x + s * r * 0.45, y + r * 0.15); octx.lineTo(x + s * r * 0.15, y + r * 0.42 * fl); octx.lineTo(x + s * r * 0.1, y + r * 0.1); octx.fill(); }
  octx.beginPath(); octx.moveTo(x - r * 0.5, y - r * 0.15); for (let i = 0; i <= 6; i++) octx.lineTo(x - r * 0.5 + i * r / 6, y - r * (i % 2 ? 0.28 : 0.45) * fl); octx.lineTo(x + r * 0.5, y - r * 0.15); octx.quadraticCurveTo(x, y - r * 0.7, x - r * 0.5, y - r * 0.15); octx.fill(); octx.shadowBlur = 0; }
function drawProjectile(t) { if (HM.pk) { art(HM.pk[0], HM.pk[1], HM.pk[2], 1, A => { octx.scale(HS, HS); A.lw /= HS; octx.rotate(-t * 8); jackO(A, 0, 0, 0.26, t); }); }
  if (HM.burst) { const [x, y, z, tt] = HM.burst; const q = G(x, y, z); const k = kAt(q); const r = (0.5 + tt * 2.2) * k; octx.save(); octx.globalCompositeOperation = 'lighter'; const g = octx.createRadialGradient(q.x, q.y, 0, q.x, q.y, r); g.addColorStop(0, `rgba(255,230,150,${0.9 * Math.max(0, 1 - tt / 1.2)})`); g.addColorStop(0.4, `rgba(255,120,30,${0.6 * Math.max(0, 1 - tt / 1.4)})`); g.addColorStop(1, 'rgba(255,40,10,0)'); octx.fillStyle = g; octx.fillRect(q.x - r, q.y - r, 2 * r, 2 * r); octx.restore();
    octx.fillStyle = '#e8701a'; for (let i = 0; i < 10; i++) { const a = rnd(i + 3) * 6.28, v = 2 + 3 * rnd(i + 4); const p = G(x + Math.cos(a) * v * tt, y + 3 * tt - 6 * tt * tt + Math.sin(a) * 0.5, z); const kk = kAt(p); octx.fillRect(p.x - 0.06 * kk, p.y - 0.06 * kk, 0.12 * kk, 0.1 * kk); } } }
function runnerShadow(P) { const c = P.ch; if (!c.root.visible) return; const v = WPo(c.pelvis); const q = G(v.x, 0.02 + (v.y > 0.6 && CUR === STD && v.x > XB ? 0.3 : 0), v.z); const k = kAt(q); octx.fillStyle = 'rgba(0,0,0,.45)'; octx.beginPath(); octx.ellipse(q.x, q.y, 0.45 * k, 0.07 * k, 0, 0, 7); octx.fill(); }
function TOON(t, ph, P) { CUR = P || STD; if (ph === 0) { runnerShadow(CUR); if (HM.alpha > 0.01) { const sh = G(HM.x, 0.02, HMZ), k = kAt(sh); octx.fillStyle = 'rgba(0,0,0,.45)'; octx.beginPath(); octx.ellipse(sh.x, sh.y, 1.6 * k, 0.15 * k, 0, 0, 7); octx.fill(); octx.save(); octx.globalAlpha = HM.alpha; art(HM.x, 0, HMZ, 1, A => horsemanArt(A, t)); octx.restore(); } } else { if (CUR === STD) drawBridge(t, true); drawProjectile(t); } }
window.TOON = TOON; window.BG2D = BG2D;
SHAKE = t => 0.05 * pulse(t, 36.3, 0.25) + 0.02 * win(t, 34.6, 37.4, 0.2);
const CAPS3 = [[0.4, 4.75, 'SLEEPY HOLLOW. MIDNIGHT.', '#fff'], [5.1, 7.5, 'HE CAN\'T CROSS THE BRIDGE.', '#c8e8ff'], [7.6, 12.4, 'FROZEN FROZE...', '#8fcaff'], [12.6, 15.4, '...THE RIDER DIDN\'T.', '#8fcaff'],
  [15.6, 19.8, 'LOOKS BACK KEPT CHECKING.', '#d3a6ff'], [20.0, 23.3, 'EVERY GLANCE COST HIM.', '#d3a6ff'], [23.5, 27.6, 'STEADY ONLY SAW THE BRIDGE.', '#ffb0b8'], [27.8, 32.75, 'THE RIDER IS RIGHT BEHIND HIM...', '#ff2a3d']];
const FINAL_PILL = 'STEADY', FINAL_SUB = 'EYES ON THE BRIDGE.';
const FINAL_TEXT = [[33.4, 35.0, 'HE NEVER LOOKED BACK.', '#fff', 40, 160], [35.3, 39.2, 'EYES FORWARD. KEEP GOING.', RED, 52, 170]];
