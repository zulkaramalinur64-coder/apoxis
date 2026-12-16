// ================= VAMPIRES (painted 2D) — SCROLLER / FOLLOWER / ENDURES. Survive the night, reach the sunrise. 40 s =================
BLOOM = 0.4; window.GRAINK = 0.12;
const V = 5.4, TFIN = 33, DEC = 0.7;
const mkTH = (sky, moonCol, mx, fogC, rA, rB, castle, treeC, nearC, ground, path, fgC) => ({ sky, moon: { x: mx, y: 0.27, r: 0.12, col: moonCol }, stars: 70, clouds: 'rgba(14,8,20,.5)',
  layers: [['ridge', -170, rA, 18, 0, 3, 1.8], [-110, 60, 'castle', castle, 12, 16, { lit: '#ff4a3a' }], ['fog', 2.5, -95, 5, fogC, 0.35], ['ridge', -70, rB, 7, -1, 7, 1.2], [-36, 5, 'dead', treeC, 6, 10], ['fog', 0.6, -24, 2.5, fogC, 0.3], ['ground'], [-12, 3.6, 'grave', nearC, 0.7, 1.3, { dens: 0.5 }], [-9, 6, 'dead', nearC, 4, 7, { dens: 0.5 }], [-1.4, 1.5, 'grass', nearC, 0.4, 0.8, { dens: 0.6 }]],
  ground, path, fg: ['reeds', fgC, 2.4, 0.9, 1.5] });
const TH_S = mkTH(['#040a18', '#0e2448', '#3a5a8a'], '#eef4ff', 0.74, '#7a9ad0', '#101e3a', '#0a142a', '#0c1830', '#0a1426', '#060c18', ['#04080e', '#16243a'], '#1c2634', '#02040a');
const TH_F = mkTH(['#0c0618', '#2a1244', '#6a3a7a'], '#fff0ff', 0.28, '#a080c8', '#22143a', '#180e2c', '#1c1030', '#140c24', '#0c0816', ['#08040e', '#201634'], '#2a2036', '#040208');
const TH_E = mkTH(['#120408', '#3a0c14', '#7a2a2a'], '#ffe8e0', 0.7, '#c06060', '#2a0a10', '#1c060a', '#22080c', '#180608', '#0e0304', ['#0a0303', '#2c0e0e'], '#341818', '#060102');
const PANELS = [
  { name: 'SCROLLER', sub: 'Just one more video.', col: '#3aa8ff', glow: 'rgba(70,170,255,0.65)', x0: 0, stamp: 'BITTEN', outT: 11.0, ts: 8.4, TH: TH_S, acc: null },
  { name: 'FOLLOWER', sub: 'Goes where he\'s told.', col: '#b46bff', glow: 'rgba(180,110,255,0.65)', x0: 500, stamp: 'TAKEN', outT: 19.6, ts: 16.4, TH: TH_F, acc: null },
  { name: 'ENDURES', sub: 'Runs until sunrise.', col: '#ff2a3d', glow: 'rgba(255,55,70,0.7)', x0: 1000, stamp: '', outT: 99, ts: 99, TH: TH_E, acc: 'hero' },
];
const [SCR, FOL, END] = PANELS;
function RX(P, t) { if (P === FOL && t > P.ts) { const m = Math.min(t - P.ts, DEC); let x = P.x0 + V * P.ts + V * (m - m * m / (2 * DEC)); if (t > 17.4) x -= 0.9 * (Math.min(t, 19.5) - 17.4); return x; }
  if (t < P.ts) return P.x0 + V * t; const r0 = P.x0 + V * P.ts; const m = Math.min(t - P.ts, DEC); return r0 + V * (m - m * m / (2 * DEC)); }
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.08); P.ch.seed = P.x0; P.meters = t => Math.round(RX(P, Math.min(t, P.outT)) - P.x0); });
const RZ = 0.9, VZ = -0.3, VSC = 1.6;
let CUR = END;
const DAWN = t => ease(prog(t, 32.6, 34.6));
const TH_D = { ...TH_E, moon: { ...TH_E.moon } };
function BG2D(t, P) { CUR = P || END; let TH = CUR.TH; if (CUR === END && t > 32.6) { const d = DAWN(t); TH = TH_D; TH.sky = [mixC(TH_E.sky[0], '#3a1a3a', d), mixC(TH_E.sky[1], '#d0603a', d), mixC(TH_E.sky[2], '#ffd27a', d)]; TH.stars = Math.round(70 * (1 - d)); TH.moon = { x: 0.72, y: lerp(0.75, 0.42, d), r: lerp(0.08, 0.12, d), col: mixC('#ff6a3a', '#fff0b8', d), craters: false }; } paintBG(t, TH); }
// ---------- vampire state ----------
const VP = { x: 0, y: 1.3, lean: 1.15, flap: 0, reach: 0, fang: 0.3, hyp: 0, burn: 0, alpha: 1 };
function setVP(P, t) { const tx = RX(P, t); VP.x = tx - 5.2 + 0.6 * Math.sin(t * 0.7); VP.y = 1.3 + 0.25 * Math.sin(t * 2.4); VP.lean = 1.15; VP.flap = Math.sin(t * 6); VP.reach = 0.3 + 0.2 * Math.sin(t * 3); VP.fang = 0.3; VP.hyp = 0; VP.burn = 0; VP.alpha = 1;
  if (P === SCR) { const xs = RX(P, 11.0); const u = ease(prog(t, 9.6, 10.9)), r = ease(prog(t, 11.6, 12.8)); VP.x = lerp(VP.x, xs - 0.85, u); VP.y = lerp(VP.y, 0.55, u); VP.lean = lerp(1.15, 0.7, u); VP.reach = Math.max(VP.reach, u); VP.fang = Math.max(0.3, win(t, 10.2, 11.6, 0.3));
    if (t > 11.6) { VP.x = lerp(xs - 0.85, xs + 6, r); VP.y = lerp(0.55, 3.5, r); VP.lean = 1.2; } }
  if (P === FOL) { const u = ease(prog(t, 15.6, 16.6)); VP.x = lerp(VP.x, RX(P, 17) - 4.0, u); VP.y = lerp(VP.y, 1.6, u); VP.lean = lerp(1.15, 0.35, u); VP.hyp = win(t, 16.0, 19.4, 0.4); VP.reach = lerp(VP.reach, 0.9, u); VP.fang = 0.5; }
  if (P === END) { const u = ease(prog(t, 26.0, 29.5)); VP.x = lerp(VP.x, tx - 3.2, u); VP.reach = Math.max(VP.reach, u * 0.9); VP.fang = 0.3 + 0.5 * u;
    if (t > 32.8) { VP.x = tx - 3.2 + 1.2 * ease(prog(t, 32.8, 33.6)) - 2.0 * ease(prog(t, 33.8, 35.2)); VP.burn = ease(prog(t, 33.6, 35.6)); VP.lean = lerp(1.15, 0.2, ease(prog(t, 33.6, 34.4))); VP.alpha = 1 - prog(t, 35.4, 36.2); VP.reach = lerp(1, 0.1, VP.burn); VP.flap = Math.sin(t * (6 + 10 * VP.burn)); } } }
// ---------- runners ----------
const SCROLLP = t => ({ ...SITP, head: 0.35, aL: [1.2, 0.2, 1.4, 0], aR: [1.2, 0.2, 1.4, 0] });
const TRANCE = t => ({ lean: -0.05, head: -0.1 + 0.05 * Math.sin(t * 2), L: [0.15 * Math.sin(t * 3), -0.1, 0.12], R: [-0.15 * Math.sin(t * 3), -0.05, 0.12], aL: [1.5, 0.3, 0.1, 0], aR: [1.5, 0.3, 0.1, 0] });
function placeRunner(P, t) { const c = P.ch; c.root.visible = true; c.grey = 0; c.bodyCol = null; c.shadeCol = null; c.olCol = null; c.glowCol = P.glow; c.glowK = 0.45; c.acc = P.acc; c.prop = null; c.prop2 = null; c.alpha = 1; c.clipY = null; c.eyes = null;
  let x = RX(P, t), pose = runPose(x * Math.PI / 1.15, 1, 0), fw = [1, 0, 0]; const u = ease(prog(t, P.ts, P.ts + DEC)); c.grey = prog(t, P.outT - 0.1, P.outT + 0.4);
  if (P === SCR) { if (t > P.ts) pose = mixPose(pose, SCROLLP(t), u); say(c, 'JUST ONE MORE VIDEO...', win(t, 8.7, 10.1, 0.1)); if (t >= 11.3) { pelAt(c, [x, 0.14, RZ], LIE, [0, 1, 0], [1, 0, 0]); return x; } }
  if (P === FOL) { if (t > P.ts) { pose = mixPose(pose, TRANCE(t), u); fw = [lerp(1, -1, u), 0, 0.2 * u]; c.eyes = t > 16.6 ? 'red' : null; } say(c, 'YES... MASTER...', win(t, 17.4, 18.8, 0.1)); if (t >= 19.6) { c.root.visible = false; return x; } }
  if (P === END) { say(c, 'HOLD ON TILL DAWN.', win(t, 23.8, 25.4, 0.12)); say(c, 'SO DARK... SO TIRED...', win(t, 29.4, 31.2, 0.12)); say(c, 'THE SUN!', win(t, 33.0, 34.0, 0.1)); if (t > 33.0) { c.glowK = 0.85; c.glowCol = 'rgba(255,90,60,0.9)'; } }
  runAt(c, x, RZ, pose, fw, 0.02); return x; }
function PANEL_WORLD(P, t) { PANELS.forEach(Q => Q.ch.root.visible = false); setVP(P, t); placeRunner(P, t); const cx = RX(P, Math.min(t, P.outT + 0.6)) - 2.0;
  return { cp: [cx, 1.9, 8.4], look: [cx, 1.95, 0], fov: 36 }; }
function PANEL_POST(P, t, y0, hh) { paintFG(t, P.TH); filmFX(t, y0, hh, 'rgba(160,120,200,.10)'); }
const FINAL_CH = END.ch;
function FINAL_WORLD(t) { PANELS.forEach(Q => Q.ch.root.visible = false); setVP(END, t); const x = placeRunner(END, t);
  const C0 = { cp: [x + 3.0, 1.3, 7.8], look: [x - 2.2, 2.0, 0], fov: 54 }; if (t < 36.0) return C0;
  return mixCam(C0, { cp: [x - 0.8, 1.7, 9.0], look: [x - 0.8, 1.9, 0], fov: 54 }, ease(prog(t, 36.0, 37.0))); }
function POST(t) { paintFG(t, TH_E); filmFX(t, 0, H, 'rgba(230,140,110,.10)'); if (t > 32.6) { const d = DAWN(t); octx.save(); octx.globalCompositeOperation = 'lighter'; const g = octx.createLinearGradient(W, 0, 0, H * 0.7); g.addColorStop(0, `rgba(255,190,110,${0.28 * d})`); g.addColorStop(1, 'rgba(255,120,60,0)'); octx.fillStyle = g; octx.fillRect(0, 0, W, H); octx.restore(); } }
// ---------- illustrated vampire ----------
const CK = '#120a16', CL = '#8a0a1c', SUIT = '#221828', SKIN = '#e6dcd8';
const inkV = (A, p, c, o = {}) => inkShape(A, p, c, { loCol: '#06020a', lo: 0.5, hi: 0.15, lwk: 0.85, ...o });
function vampArt(A, t) { octx.scale(VSC, VSC); A.lw /= VSC; const b = VP.burn; const tint = c => b > 0 ? mixC(c, '#ff7a20', Math.min(1, b * 1.4)) : c; octx.globalAlpha = VP.alpha;
  const L = VP.lean, hip = [0, 1.0]; const R = p => { const dx = p[0] - hip[0], dy = p[1] - hip[1], c = Math.cos(-L), s = Math.sin(-L); return [hip[0] + dx * c - dy * s, hip[1] + dx * s + dy * c]; };
  const S = R([0, 1.58]), fl = VP.flap;
  // cape (world-oriented, trailing to -x)
  const cp = [S, [S[0] - 0.5, S[1] + 0.55 + 0.25 * fl], [S[0] - 1.5, S[1] + 0.75 + 0.45 * fl], [S[0] - 2.3, S[1] + 0.3 + 0.35 * fl], [S[0] - 2.4, S[1] - 0.3 + 0.15 * fl], [S[0] - 1.7, S[1] - 0.75], [S[0] - 0.9, S[1] - 1.05], [R([0, 0.4])[0] - 0.2, R([0, 0.4])[1]]];
  const capeP = () => { octx.moveTo(...cp[0]); octx.quadraticCurveTo(cp[0][0] - 0.2, cp[1][1], ...cp[1]); octx.quadraticCurveTo((cp[1][0] + cp[2][0]) / 2, cp[2][1] + 0.15, ...cp[2]); octx.lineTo(...cp[3]); for (let i = 3; i < 7; i++) { const p = cp[i], q = cp[i + 1]; const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; octx.quadraticCurveTo(mx + (S[0] - mx) * 0.3, my + (S[1] - my) * 0.3, ...q); } octx.closePath(); };
  inkV(A, capeP, tint(CK), { sy: [S[1] - 1.2, S[1] + 1.0], inner: () => { octx.strokeStyle = tint(CL); octx.lineWidth = 0.07; octx.beginPath(); octx.moveTo(...cp[1]); octx.quadraticCurveTo((cp[1][0] + cp[2][0]) / 2, cp[2][1] + 0.1, ...cp[2]); octx.lineTo(...cp[3]); octx.stroke(); octx.strokeStyle = 'rgba(80,40,90,.5)'; octx.lineWidth = 0.03; for (let i = 3; i < 7; i++) { octx.beginPath(); octx.moveTo(S[0] - 0.2, S[1]); octx.lineTo(...cp[i]); octx.stroke(); } } });
  octx.save(); octx.translate(...hip); octx.rotate(-L); octx.translate(-hip[0], -hip[1]);
  // legs
  inkV(A, ribb([[-0.07, 1.0], [-0.1, 0.5], [-0.14, 0.05]], 0.13), tint('#160e1a'), { shade: false }); inkV(A, ribb([[0.07, 1.0], [0.06, 0.5], [0.1, 0.05]], 0.13), tint(SUIT), { shade: false });
  inkV(A, () => octx.ellipse(0.16, 0.03, 0.13, 0.05, 0, 0, 7), '#08040a', { shade: false, lwk: 0.6 });
  // torso
  inkV(A, () => { octx.moveTo(-0.18, 0.95); octx.lineTo(0.2, 0.95); octx.quadraticCurveTo(0.3, 1.3, 0.24, 1.62); octx.lineTo(-0.22, 1.62); octx.quadraticCurveTo(-0.28, 1.3, -0.18, 0.95); }, tint(SUIT), { sy: [0.95, 1.62], inner: () => { octx.fillStyle = tint('#5a0a16'); octx.beginPath(); octx.moveTo(0.06, 1.6); octx.lineTo(0.22, 1.6); octx.lineTo(0.2, 1.1); octx.lineTo(0.08, 1.15); octx.fill(); octx.fillStyle = '#efe8e0'; octx.beginPath(); octx.moveTo(0.12, 1.6); octx.lineTo(0.22, 1.58); octx.lineTo(0.17, 1.4); octx.fill(); } });
  // collar (tall, red-lined)
  inkV(A, () => { octx.moveTo(-0.25, 1.55); octx.lineTo(-0.38, 2.02); octx.lineTo(-0.05, 1.68); octx.closePath(); }, tint(CL), { shade: false, lwk: 0.6 });
  // head
  const Hc = [0.05, 1.8]; inkV(A, () => { octx.moveTo(Hc[0] - 0.13, Hc[1] + 0.1); octx.quadraticCurveTo(Hc[0], Hc[1] + 0.22, Hc[0] + 0.15, Hc[1] + 0.08); octx.lineTo(Hc[0] + 0.19, Hc[1] - 0.04); octx.lineTo(Hc[0] + 0.14, Hc[1] - 0.06); octx.quadraticCurveTo(Hc[0] + 0.12, Hc[1] - 0.2, Hc[0] + 0.02, Hc[1] - 0.2); octx.quadraticCurveTo(Hc[0] - 0.14, Hc[1] - 0.12, Hc[0] - 0.13, Hc[1] + 0.1); }, tint(SKIN), { sy: [Hc[1] - 0.2, Hc[1] + 0.2], loCol: '#3a2a40' });
  inkV(A, () => { octx.moveTo(Hc[0] - 0.14, Hc[1] + 0.08); octx.quadraticCurveTo(Hc[0] - 0.02, Hc[1] + 0.26, Hc[0] + 0.15, Hc[1] + 0.1); octx.lineTo(Hc[0] + 0.06, Hc[1] + 0.07); octx.lineTo(Hc[0] + 0.02, Hc[1] + 0.12); octx.lineTo(Hc[0] - 0.04, Hc[1] + 0.04); octx.quadraticCurveTo(Hc[0] - 0.1, Hc[1] - 0.05, Hc[0] - 0.12, Hc[1] - 0.06); octx.closePath(); }, tint('#0c0810'), { shade: false, lwk: 0.6 });
  inkV(A, () => { octx.moveTo(Hc[0] - 0.06, Hc[1] + 0.02); octx.lineTo(Hc[0] - 0.12, Hc[1] + 0.12); octx.lineTo(Hc[0] - 0.02, Hc[1] - 0.02); octx.closePath(); }, tint(SKIN), { shade: false, lwk: 0.5 });
  octx.save(); octx.fillStyle = '#ff2020'; octx.shadowColor = '#ff0000'; octx.shadowBlur = (0.08 + 0.2 * VP.hyp) * A.k * VSC; octx.beginPath(); octx.ellipse(Hc[0] + 0.1, Hc[1] + 0.03, 0.03, 0.018, -0.2, 0, 7); octx.fill(); octx.restore();
  octx.strokeStyle = '#3a0a12'; octx.lineWidth = 0.02; octx.beginPath(); octx.moveTo(Hc[0] + 0.06, Hc[1] - 0.12); octx.lineTo(Hc[0] + 0.15, Hc[1] - 0.12 - 0.03 * VP.fang); octx.stroke(); octx.fillStyle = '#fff'; for (const fx of [0.09, 0.13]) { octx.beginPath(); octx.moveTo(fx + Hc[0], Hc[1] - 0.12); octx.lineTo(fx + Hc[0] + 0.012, Hc[1] - 0.16 - 0.03 * VP.fang); octx.lineTo(fx + Hc[0] + 0.024, Hc[1] - 0.12); octx.fill(); }
  // arms reaching
  const sh = [0.08, 1.52], rr = VP.reach; for (const [o, col] of [[0.06, '#160e1a'], [0, SUIT]]) { const E = [sh[0] + 0.3 + 0.1 * rr, sh[1] + 0.1 * rr - 0.15 + o], Wd = [E[0] + 0.3 + 0.08 * rr, E[1] + 0.12 * rr + o]; inkV(A, ribb([sh, E, Wd], 0.09), tint(col), { shade: false, lwk: 0.7 }); octx.strokeStyle = tint(SKIN); octx.lineWidth = 0.025; for (let i = 0; i < 4; i++) { octx.beginPath(); octx.moveTo(...Wd); octx.quadraticCurveTo(Wd[0] + 0.08, Wd[1] + 0.03 * (i - 1.5), Wd[0] + 0.14, Wd[1] + 0.05 * (i - 1.5) - 0.03); octx.stroke(); } inkV(A, () => octx.arc(Wd[0], Wd[1], 0.05, 0, 7), tint(SKIN), { shade: false, lwk: 0.5 }); }
  octx.restore(); octx.globalAlpha = 1;
  if (VP.hyp > 0) { octx.save(); for (let i = 0; i < 4; i++) { const p = ((t * 0.8 + i / 4) % 1); octx.globalAlpha = VP.hyp * (1 - p) * 0.8; octx.strokeStyle = '#ff2a4a'; octx.lineWidth = 0.04; const e = R([Hc[0] + 0.1, Hc[1] + 0.03]); octx.beginPath(); octx.ellipse(e[0] + p * 2.5, e[1] - p * 0.5, 0.1 + 0.25 * p, 0.25 + 0.6 * p, 0, -1.3, 1.3); octx.stroke(); } octx.restore(); }
  if (b > 0) { octx.save(); for (let i = 0; i < 26; i++) { const f = (t * 0.7 + rnd(i)) % 1; const bx = -0.6 + 1.6 * rnd(i + 3), by = 0.4 + 1.6 * rnd(i + 5); octx.globalAlpha = b * (1 - f) * 0.9; octx.fillStyle = i % 3 ? '#ffb040' : '#3a3030'; octx.beginPath(); octx.arc(bx - f * 1.5, by + f * 1.4, 0.03 + 0.05 * rnd(i + 7), 0, 7); octx.fill(); } octx.restore(); } }
function bat(x, y, z, s, t, ph, col = '#0a0608') { const q = G(x, y, z), k = kAt(q) * s; const f = Math.sin(t * 22 + ph); octx.fillStyle = col; octx.beginPath(); octx.moveTo(q.x, q.y); octx.quadraticCurveTo(q.x - 0.18 * k, q.y - 0.2 * f * k, q.x - 0.36 * k, q.y - 0.05 * k - 0.15 * f * k); octx.quadraticCurveTo(q.x - 0.25 * k, q.y + 0.02 * k, q.x - 0.2 * k, q.y + 0.06 * k); octx.quadraticCurveTo(q.x - 0.1 * k, q.y + 0.02 * k, q.x, q.y + 0.08 * k); octx.quadraticCurveTo(q.x + 0.1 * k, q.y + 0.02 * k, q.x + 0.2 * k, q.y + 0.06 * k); octx.quadraticCurveTo(q.x + 0.25 * k, q.y + 0.02 * k, q.x + 0.36 * k, q.y - 0.05 * k - 0.15 * f * k); octx.quadraticCurveTo(q.x + 0.18 * k, q.y - 0.2 * f * k, q.x, q.y); octx.fill(); octx.fillStyle = '#ff3030'; octx.fillRect(q.x - 0.03 * k, q.y + 0.01 * k, 0.02 * k, 0.015 * k); octx.fillRect(q.x + 0.01 * k, q.y + 0.01 * k, 0.02 * k, 0.015 * k); }
function bats(t, P) { const n = 7; for (let i = 0; i < n; i++) { const ph = rnd(i + 90) * 6; const cx = camera.position.x; bat(cx - 6 + ((t * (2.5 + rnd(i)) + 12 * rnd(i + 2)) % 13), 2.6 + 1.4 * rnd(i + 4) + 0.3 * Math.sin(t * 2 + ph), -2 - 3 * rnd(i + 6), 0.8, t, ph); }
  if (P === FOL && t > 18.9 && t < 21) { const c = RX(FOL, 19.6); const a = prog(t, 18.9, 19.6), d = prog(t, 19.6, 21); for (let i = 0; i < 26; i++) { const ang = rnd(i) * 6.28 + t * 4, r = 1.6 * (1 - a) + 0.35 + 0.3 * rnd(i + 1); bat(c + Math.cos(ang) * r + d * (2 + 3 * rnd(i + 3)), 0.9 + Math.sin(ang) * r * 0.6 + d * (4 + 3 * rnd(i + 4)), RZ + 0.1, 0.7, t, i); } }
  if (P === END && t > 34.6 && t < 38.5) { const d = prog(t, 34.6, 38.5); for (let i = 0; i < 14; i++) bat(VP.x + 0.5 - d * (3 + 6 * rnd(i)), VP.y + 1.0 + d * (2 + 5 * rnd(i + 1)), VZ, 0.7, t, i, '#2a1410'); } }
function runnerShadow(P) { const c = P.ch; if (!c.root.visible) return; const v = WPo(c.pelvis); if (v.y > 1.3) return; const q = G(v.x, 0.02, v.z), k = kAt(q); octx.fillStyle = 'rgba(0,0,0,.45)'; octx.beginPath(); octx.ellipse(q.x, q.y, 0.45 * k, 0.07 * k, 0, 0, 7); octx.fill(); }
function TOON(t, ph, P) { CUR = P || END; if (ph === 0) { runnerShadow(CUR); if (CUR === SCR && t > 8.6 && t < 11.0) { const v = WPo(SCR.ch.neck), q = G(v.x + 0.3, v.y - 0.2, v.z); glowAt(q.x, q.y, 40, '#8ac8ff', 0.6); } if (VP.alpha > 0.01) art(VP.x, VP.y - 1.0 * VSC, VZ, 1, A => vampArt(A, t)); }
  else { bats(t, CUR); if (CUR === SCR && t > 10.95 && t < 11.6) { const q = G(RX(SCR, 11), 1.0, RZ); glowAt(q.x, q.y, 60, '#ff2030', 0.5 * (1 - prog(t, 10.95, 11.6))); } } }
window.TOON = TOON; window.BG2D = BG2D;
SHAKE = t => 0.02 * pulse(t, 11.0, 0.2) + 0.03 * pulse(t, 33.6, 0.4);
const CAPS3 = [[0.4, 4.75, 'MIDNIGHT. VAMPIRE COUNTRY.', '#fff'], [5.1, 7.5, 'SURVIVE UNTIL SUNRISE.', '#ffe0a0'], [7.6, 12.4, 'SCROLLER GOT DISTRACTED...', '#8fcaff'], [12.6, 15.4, '...ONE MORE VIDEO. LAST ONE.', '#8fcaff'],
  [15.6, 19.8, 'FOLLOWER LISTENED TO THE WRONG VOICE.', '#d3a6ff'], [20.0, 23.3, 'NOW HE\'S ONE OF THEM.', '#d3a6ff'], [23.5, 27.6, 'ENDURES JUST KEPT RUNNING.', '#ffb0b8'], [27.8, 32.75, 'THE NIGHT FEELS ENDLESS...', '#ff2a3d']];
const FINAL_PILL = 'ENDURES', FINAL_SUB = 'RUNS UNTIL SUNRISE.';
const FINAL_TEXT = [[33.4, 35.0, 'THE SUN ALWAYS RISES.', '#fff', 40, 160], [35.3, 39.2, 'OUTLAST THE DARK.', RED, 56, 170]];
