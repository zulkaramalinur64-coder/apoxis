// ================= HYDRA — 3 panels: RAGE / EGO / ROOT flee the many-headed hydra. Cut a head, two grow. Burn the root. 40 s =================
renderer.toneMappingExposure = 1.3; BLOOM = 0.55;
scene.fog = new THREE.FogExp2(0x1a2a20, 0.02);
const mudT = TX(512, 512, (g, w, h) => { g.fillStyle = '#3a3a26'; g.fillRect(0, 0, w, h); for (let i = 0; i < 14000; i++) { const v = 40 + Math.random() * 40; g.fillStyle = `rgb(${v},${v + 4},${v - 14})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
  g.fillStyle = 'rgba(40,70,50,.5)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 20 + Math.random() * 40, 6 + Math.random() * 10, 0, 0, 7); g.fill(); } }, [200, 14]);
const swampT = TX(512, 512, (g, w, h) => { g.fillStyle = '#1a3a2a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.strokeStyle = `rgba(${Math.random() < 0.5 ? '120,200,140' : '6,20,14'},${0.15 + Math.random() * 0.25})`; g.lineWidth = 1 + Math.random() * 2; const x = Math.random() * w, y = Math.random() * h, l = 10 + Math.random() * 30; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 3, x + l, y); g.stroke(); } }, [100, 10]);
{ const gr = new THREE.Mesh(new THREE.PlaneGeometry(2400, 40), std(0xffffff, 0.95, 0, { map: mudT })); gr.rotation.x = -Math.PI / 2; gr.position.set(800, 0, 12); gr.receiveShadow = true; scene.add(gr);
  const sw = new THREE.Mesh(new THREE.PlaneGeometry(2400, 30), std(0xffffff, 0.2, 0.3, { map: swampT, color: 0x6a9a80 })); sw.rotation.x = -Math.PI / 2; sw.position.set(800, 0.02, -22); scene.add(sw); }
const barkM = std(0x2a2418, 0.9, 0, { flatShading: true }), leafM = std(0x2a4a2a, 0.9, 0, { flatShading: true }), reedM = std(0x4a6a30, 0.9, 0, { flatShading: true }), rockM = std(0x4a4a40, 0.9, 0, { flatShading: true });
{ const rd = [], rk = [];
  for (let i = 0; i < 600; i++) rd.push([-60 + i * 2.6 + R(i) * 2, 0.4, -2.4 - R(i + 1) * 4, (R(i + 2) - 0.5) * 0.3, 0, (R(i + 3) - 0.5) * 0.3, 0.05, 0.8 + R(i + 4) * 0.8, 0.05]); instance(new THREE.ConeGeometry(1, 1, 4), reedM, rd);
  for (let i = 0; i < 300; i++) rk.push([-60 + i * 5 + R(i + 5) * 3, 0.1, -2.6 - R(i + 6) * 3, R(i + 7) * 3, R(i + 8), 0, 0.3 + R(i + 9) * 0.5, 0.5]); instance(new THREE.DodecahedronGeometry(1, 0), rockM, rk, true);
  for (let i = 0; i < 140; i++) { const x = -60 + i * 12 + R(i + 20) * 6, z = -9 - R(i + 21) * 10, h = 1 + R(i + 22) * 1.2; cylBetween([x, 0, z], [x + 0.6, 4.5 * h, z], 0.3 * h, 0.12, barkM); const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), leafM); cr.scale.set(2.4 * h, 1.6 * h, 2.0 * h); cr.position.set(x + 0.6, 4.6 * h, z); scene.add(cr);
    for (let k = 0; k < 4; k++) cylBetween([x + 0.6, 4.2 * h, z], [x + 0.6 + (R(i + k) - 0.5) * 3, 1.5 * h + k * 0.4, z + (R(i + k + 7) - 0.5)], 0.02, 0.02, leafM); }
  const hl = []; for (let i = 0; i < 90; i++) hl.push([-90 + i * 26, 0, -110 - R(i + 50) * 30, 0, 0, 0, 28, 10 + R(i + 51) * 14, 14]); instance(new THREE.IcosahedronGeometry(1, 1), std(0x142018, 1, 0, { flatShading: true }), hl); }
const hemi = new THREE.HemisphereLight(0xb0d8c0, 0x202018, 1.1); scene.add(hemi);
const key = new THREE.DirectionalLight(0xd8f0d0, 2.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -16, right: 16, top: 14, bottom: -12, near: 0.5, far: 90 }); key.shadow.bias = -0.0005; scene.add(key, key.target);
const fireL = new THREE.PointLight(0xff7a20, 0, 16, 1.5); scene.add(fireL);
const mkSky = (c0, c1, c2, moon, mx = 0.3, my = 0.22, mr = 30) => canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c0); gr.addColorStop(0.55, c1); gr.addColorStop(0.7, c2); gr.addColorStop(1, '#0a0c08'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const sg = g.createRadialGradient(w * mx, h * my, 0, w * mx, h * my, mr * 4); sg.addColorStop(0, moon); sg.addColorStop(0.25, moon.replace(/[\d.]+\)$/, '.3)')); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, h); g.fillStyle = moon; g.beginPath(); g.arc(w * mx, h * my, mr, 0, 7); g.fill();
  for (let i = 0; i < 14; i++) { g.globalAlpha = 0.2; g.fillStyle = c1; g.beginPath(); g.ellipse(Math.random() * w, h * (0.2 + Math.random() * 0.45), 70 + Math.random() * 50, 8, 0, 0, 7); g.fill(); } g.globalAlpha = 1; });
// ---------- panels ----------
const V = 5.4, TFIN = 33;
const PANELS = [
  { name: 'RAGE', sub: 'Hits everything that moves.', col: '#ff7a1a', glow: 'rgba(255,130,40,0.6)', x0: 0, stamp: 'EATEN', outT: 11.0, tS: 9.0, sky: mkSky('#140a06', '#4a2a14', '#8a5a2a', 'rgba(255,200,140,1)'), fog: 0x2a2014, acc: null },
  { name: 'EGO', sub: 'Too proud to run.', col: '#b46bff', glow: 'rgba(180,110,255,0.65)', x0: 500, stamp: 'EATEN', outT: 19.6, tS: 17.4, sky: mkSky('#0c0618', '#2a1a4a', '#4a3a5a', 'rgba(240,220,255,1)', 0.7, 0.2), fog: 0x201a2c, acc: 'glasses', prop2: 'crown' },
  { name: 'ROOT', sub: 'Fixes the cause, not the symptom.', col: '#ff2a3d', glow: 'rgba(255,55,70,0.7)', x0: 1000, stamp: '', outT: 99, tS: 99, sky: mkSky('#0a0608', '#2a1a1a', '#5a3a2a', 'rgba(255,220,180,1)', 0.75, 0.25, 34), fog: 0x2a1a16, acc: 'hero' },
];
const [RAG, EGO, ROT] = PANELS;
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.08); P.ch.seed = P.x0; P.meters = t => Math.round(RX(P, Math.min(t, P.outT)) - P.x0); });
const TW = t => t < TFIN ? t : t < 35.0 ? TFIN + 0.35 * (t - TFIN) : TFIN + 0.35 * 2 + (t - 35.0);
const RXf = t => RX(ROT, TFIN - 0.001) + V * (TW(t) - TFIN) * (1 - 0.85 * win(TW(t), TFIN, TFIN + 0.45, 0.08));
function RX(P, t) { if (P === ROT && t >= TFIN) return RXf(t); if (t < P.tS) return P.x0 + V * t; const r0 = P.x0 + V * P.tS; const m = Math.min(t - P.tS, 0.5); return r0 + V * (m - m * m / 1.0); }
const RZ = 0.9, HZ = -1.0, HS = 2.4;
const gapOf = (P, t) => P === ROT ? lerp(7.2, 4.4, ease(prog(t, 14, 32.7))) : lerp(7.5, 5.4, prog(t, 0, P.tS));
function hydX(P, t) { if (P === ROT && t >= TFIN) { const tw = TW(t); const x0 = RX(ROT, TFIN - 0.001) - gapOf(ROT, TFIN); return x0 + V * (tw - TFIN) * (1 - ease(prog(t, 34.0, 34.8))) * 0.8 + 0.0; }
  if (t < P.tS) return RX(P, t) - gapOf(P, t); const x0 = RX(P, P.tS) - gapOf(P, P.tS), x1 = RX(P, P.tS + 1) - 3.6; const u = prog(t, P.tS, P.outT - 0.3); return x0 + (x1 - x0) * (1 - (1 - u) * (1 - u)); }
// torch throw (final)
const TH0 = TFIN + 0.12, TH1 = TFIN + 0.5; // warped
const tReal = tw => tw < TFIN + 0.7 ? TFIN + (tw - TFIN) / 0.35 : 35 + (tw - TFIN - 0.7);
const TBURN = tReal(TH1);
const HY = { x: 0, ph: 0, run: 1, heads: 5, strike: 0, tgt: 0, cut: -1, cutT: 0, grow: 0, burn: 0, droop: 0, bite: 0, rage: 0 };
function setHydra(P, t) { Object.assign(HY, { heads: 5, strike: 0, cut: -1, grow: 0, burn: 0, droop: 0, bite: 0, rage: 0 }); HY.x = hydX(P, t); const sp = (hydX(P, t + 0.05) - hydX(P, t - 0.05)) / 0.1; HY.run = clamp(sp / V * 1.2); HY.ph = HY.x / (HS * 0.42); HY.tgtX = RX(P, t);
  if (P === RAG) { if (t > 9.75) { HY.cut = 2; HY.cutT = 9.75; HY.grow = ease(prog(t, 9.95, 10.5)); } HY.bite = win(t, 10.75, 11.6, 0.1); HY.rage = prog(t, 9.75, 10.2); }
  if (P === EGO) { HY.bite = win(t, 19.3, 20.2, 0.1); HY.rage = win(t, 17.6, 21, 0.3); }
  if (P === ROT && t < TFIN) HY.rage = win(t, 27.6, 29.4, 0.3) + prog(t, 30.5, 32.5) * 0.5;
  if (P === ROT && t >= TFIN) { HY.burn = prog(t, TBURN, TBURN + 1.2); HY.droop = ease(prog(t, TBURN + 0.2, TBURN + 1.6)); HY.rage = 1 - HY.burn; } }
// ---------- runners ----------
FXK.torchfly = (f, t) => { const [, x, y, z] = f; const q = scrW(x, y, z); if (q.z > 1) return; const k = kAt(q); octx.save(); octx.translate(q.x, q.y); octx.rotate(-t * 14); octx.fillStyle = '#6a4020'; octx.strokeStyle = TOL; octx.lineWidth = 2.5; octx.fillRect(-0.03 * k, -0.25 * k, 0.06 * k, 0.5 * k); octx.strokeRect(-0.03 * k, -0.25 * k, 0.06 * k, 0.5 * k); octx.restore(); };
function placeRunner(P, t) { const c = P.ch; c.root.visible = true; c.grey = 0; c.stone = 0; c.bodyCol = null; c.shadeCol = null; c.olCol = null; c.glowCol = P.glow; c.glowK = 0.45; c.acc = P.acc; c.prop = P === ROT ? 'torch' : null; c.prop2 = P.prop2 || null; c.alpha = 1; c.clipY = null; c.sz = 1; c.eyes = null;
  let x = RX(P, t), z = RZ, y = 0.02, pose = runPose(x * Math.PI / 1.15, 1, P === ROT && t > 27 && t < TFIN ? prog(t, 27, 32) * 0.4 : 0), fw = [1, 0, 0];
  if (P === RAG && t > 3.0) c.prop = 'sword';
  if (P !== ROT && t > P.tS) { const u = ease(prog(t, P.tS, P.tS + 0.4)); fw = [Math.cos(u * Math.PI), 0, 0.3 * Math.sin(u * Math.PI)];
    pose = mixPose(runPose(x * Math.PI / 1.15, 0.6), P === RAG ? SWING(t * 1.3) : FLEXD(t), u); c.grey = prog(t, P.outT - 0.1, P.outT + 0.4);
    const g = prog(t, P.outT - 0.05, P.outT + 0.5); if (g > 0) { y = 0.02 + 1.6 * ease(g); pose = FLAIL_P; c.alpha = 1 - prog(t, P.outT + 0.35, P.outT + 0.6); } }
  if (P === ROT && t >= TFIN) { const tw = TW(t); const th = prog(tw, TFIN + 0.02, TH0 + 0.05); const tt = win(tw, TFIN, TH0 + 0.25, 0.05); if (tt > 0) { pose = mixPose(pose, THROW(th), tt); fw = [Math.cos(tt * Math.PI * 0.9), 0, 0.2]; } if (tw > TH0) c.prop = null; c.glowK = 0.75; c.glowCol = 'rgba(255,55,70,0.85)'; }
  runAt(c, x, z, pose, fw, y);
  if (P === RAG) { say(c, 'I\'LL CHOP THEM ALL!', win(t, 3.6, 5.8, 0.15)); say(c, 'DIE! DIE! DIE!', win(t, 9.1, 10.8, 0.12)); }
  if (P === EGO) { say(c, 'I DON\'T RUN FROM SNAKES.', win(t, 13.6, 15.8, 0.15)); say(c, 'LOOK AT THESE ARMS!', win(t, 17.6, 19.2, 0.12)); }
  if (P === ROT && t < TFIN) { say(c, 'DON\'T FIGHT THE HEADS.', win(t, 23.6, 25.8, 0.15)); say(c, 'BURN THE ROOT.', win(t, 29.8, 32.6, 0.15)); }
  if (c.prop === 'torch') { const h = WPo(c.arms.R.hand); fx2.push(['flame', h.x, h.y + 0.15, h.z, 0.5, 1]); }
  return x; }
function setScene(P) { scene.background = P.sky; scene.fog.color.setHex(P.fog); PANELS.forEach(Q => Q.ch.root.visible = false); fireL.intensity = 0; }
function PANEL_WORLD(P, t) { setScene(P); setHydra(P, t); const x = placeRunner(P, t); swampT.offset.x = t * 0.005;
  const tc = Math.min(t, P.outT + 0.6); const cx = RX(P, tc) - 3.0; key.position.set(cx + 12, 18, 14); key.target.position.set(cx, 0, 0);
  fx.push(['motes', '#c8ffb0', '#fff0a0', 12, -8]);
  return { cp: [cx, 2.2, 9.8], look: [cx, 2.0, 0], fov: 33 }; }
const FINAL_CH = ROT.ch;
function FINAL_WORLD(t) { setScene(ROT); setHydra(ROT, t); const x = placeRunner(ROT, t); key.position.set(x + 12, 18, 14); key.target.position.set(x, 0, 0); ROT.ch.glowK = 0.75;
  const tw = TW(t); if (tw > TH0 && tw < TH1) { const u = prog(tw, TH0, TH1); const x0 = RX(ROT, TFIN) + 0.3, x1 = HY.x + 0.2; fx2.push(['torchfly', lerp(x0, x1, u), 1.4 + 1.8 * Math.sin(Math.PI * u) - 0.6 * u, lerp(RZ, HZ + 0.3, u)]); fx2.push(['flame', lerp(x0, x1, u), 1.5 + 1.8 * Math.sin(Math.PI * u) - 0.6 * u, lerp(RZ, HZ + 0.3, u), 0.5, 1]); }
  if (HY.burn > 0) { fireL.intensity = 60 * (1 - 0.5 * HY.burn); fireL.position.set(HY.x, 1.5, HZ + 1.5); for (let k = 0; k < 4; k++) fx2.push(['flame', HY.x - 1.0 + k * 0.7, 0.3, HZ + 0.2, 2.4 + 0.5 * k % 2, 1 - 0.4 * HY.droop]); if (t < TBURN + 1.5) fx2.push(['debris', HY.x, 1.0, HZ, TBURN, 20, 1.2, ['#ffb040', '#ff6a20', '#3a2a1a']]); }
  if (t > 35.6 && t < 37.5) fx.push(['speed', 0.3]); fx.push(['motes', '#ffd0a0', '#ffb070', 24, -8]);
  if (t < 35.0) return { cp: [x + 4.2, 2.4, 7.5], look: [x - 4.0, 2.2, -1], fov: 50 };
  const u = ease(prog(t, 35.0, 36.0)); return mixCam({ cp: [x + 4.6, 1.6, 3.2], look: [x - 4, 1.6, -0.8], fov: 52 }, { cp: [x + 4.0 + 0.3 * (t - 36), 1.5, 3.0], look: [x - 5, 1.8, -1.0], fov: 50 }, u); }
// ---------- 2D toon hydra ----------
function snakeHead(C, hp, ang, sc, o) { const { L, m } = C; const BD = o.col, BL = o.belly; const op = o.open || 0; const ca = Math.cos(ang), sa = Math.sin(ang); const P_ = (u, v) => L(hp[0] + (u * ca - v * sa) * sc, hp[1] + (u * sa + v * ca) * sc);
  if (op > 0.05) tpoly([P_(0.02, -0.02), P_(0.34, -0.04), P_(0.3, -0.06 - 0.22 * op), P_(0.02, -0.08)], '#6a1020');
  tcap([P_(0.0, -0.06 - 0.06 * op), P_(0.3, -0.08 - 0.2 * op)], m(0.07 * sc), BL);
  tell(...P_(0, 0.02), m(0.13 * sc), m(0.11 * sc), -ang * (C.d || 1), BD); tcap([P_(0.04, 0.02), P_(0.34, 0.0)], [m(0.17 * sc), m(0.1 * sc)], BD);
  tdo(() => { const e = P_(0.08, 0.07); octx.fillStyle = o.dead ? '#555' : '#ffe040'; octx.shadowColor = 'rgba(255,220,40,1)'; octx.shadowBlur = o.dead ? 0 : m(0.08 * sc); octx.beginPath(); octx.ellipse(e[0], e[1], m(0.04 * sc), m(0.03 * sc * (o.dead ? 0.2 : 1)), 0, 0, 7); octx.fill(); octx.shadowBlur = 0;
    if (!o.dead) { octx.fillStyle = TOL; octx.beginPath(); octx.ellipse(e[0], e[1], m(0.01 * sc), m(0.026 * sc), 0, 0, 7); octx.fill(); }
    if (op > 0.05) { octx.fillStyle = '#fff'; octx.strokeStyle = TOL; octx.lineWidth = 1.5; for (const u of [0.08, 0.24]) { const a = P_(u, -0.04); octx.beginPath(); octx.moveTo(a[0] - m(0.015 * sc), a[1]); octx.lineTo(a[0], a[1] + m(0.07 * sc)); octx.lineTo(a[0] + m(0.015 * sc), a[1]); octx.closePath(); octx.fill(); octx.stroke(); } }
    if (op > 0.4 && o.tongue) { const a = P_(0.34, -0.05), b = P_(0.5, -0.08 + 0.03 * Math.sin(T_ * 20)); octx.strokeStyle = '#e83a5a'; octx.lineWidth = m(0.02 * sc); octx.beginPath(); octx.moveTo(a[0], a[1]); octx.lineTo(b[0], b[1]); octx.stroke(); } }); }
function drawHydra(t) { const g = HY.burn; const BD = mixHex('#3f9a4a', '#2a2418', g), BD2 = mixHex('#2e7a3a', '#1a1610', g), BL = mixHex('#d8e07a', '#4a4030', g);
  const Q = { x: HY.x, y: 0, z: HZ, s: HS, d: 1, ph: HY.ph, run: HY.run, lie: HY.droop * 0.8 };
  const necks = []; const n = HY.heads + (HY.cut >= 0 ? 1 : 0);
  toonQuad(Q, { col: BD, col2: BD2, legW: 0.2, hipW: 0.55, midW: 0.62, chestW: 0.6, tailL: 1.1,
    mid: C => { const S = C.Sh; tcap([C.L(C.Hh[0] + 0.1, C.Hh[1] - 0.18), C.L(S[0], S[1] - 0.2)], C.m(0.2), BL, { no: true }); },
    front: C => { const S = C.Sh; const tx = (HY.tgtX - HY.x) / HS;
      for (let i = 0; i < HY.heads; i++) { const fi = (i - (HY.heads - 1) / 2); const isCut = i === HY.cut; const base = [S[0] - 0.08 + 0.05 * fi, S[1] + 0.02 + 0.04 * fi];
        const sw = Math.sin(t * 2.4 + i * 1.7); let hx = S[0] + 0.5 + 0.12 * sw + 0.12 * Math.abs(fi) * 0.5 - 0.06 * fi, hy = S[1] + 0.62 + 0.3 * fi + 0.08 * Math.cos(t * 2 + i);
        const st = HY.bite * (i % 2 === 0 ? 1 : 0.6); if (st > 0) { hx = lerp(hx, Math.min(tx - 0.1, S[0] + 1.6) + 0.04 * fi, st); hy = lerp(hy, 0.45 + 0.1 * fi, st); }
        if (HY.droop > 0) { hx = lerp(hx, S[0] + 0.8 + 0.25 * fi, HY.droop); hy = lerp(hy, 0.12, HY.droop); }
        const mid = [(base[0] + hx) / 2 - 0.15 + 0.1 * sw, (base[1] + hy) / 2 + 0.25 - 0.2 * HY.droop];
        if (isCut) { const sp = [lerp(base[0], hx, 0.45), lerp(base[1], hy, 0.45)]; tcap([C.L(...base), C.L(...mid.map((v, k) => lerp(base[k], v, 0.7))), C.L(...sp)], [C.m(0.17), C.m(0.14), C.m(0.13)], BD); tell(...C.L(...sp), C.m(0.065), C.m(0.065), 0, '#c01828');
          for (const s2 of [-1, 1]) { const gr = HY.grow; if (gr <= 0) continue; const h2 = [sp[0] + (0.2 + 0.25 * gr) , sp[1] + s2 * 0.25 * gr + 0.15 * gr]; tcap([C.L(...sp), C.L(...h2)], [C.m(0.12), C.m(0.1 * gr + 0.02)], BD); snakeHead(C, h2, 0.25 * s2 - 0.3 * HY.bite, 0.8 * gr + 0.05, { col: BD, belly: BL, open: 0.4 + 0.5 * HY.bite, tongue: true }); }
          const fd = t - HY.cutT; if (fd > 0 && fd < 1.4) { const fh = [hx - fd * 0.6, hy + 1.2 * fd - 3.2 * fd * fd]; if (fh[1] > 0.05) snakeHead(C, fh, fd * 8, 1, { col: BD, belly: BL, dead: true }); }
          continue; }
        tcap([C.L(...base), C.L(...mid), C.L(hx, hy)], [C.m(0.17), C.m(0.14), C.m(0.11)], i % 2 ? BD2 : BD);
        const ang = HY.droop > 0.5 ? -0.3 : st > 0.3 ? -0.5 : 0.15 * Math.sin(t * 3 + i);
        snakeHead(C, [hx, hy], ang, 1, { col: i % 2 ? BD2 : BD, belly: BL, open: Math.max(0.15 + 0.5 * HY.rage * (0.5 + 0.5 * Math.sin(t * 7 + i)), st) * (1 - HY.droop), tongue: true, dead: HY.droop > 0.6 }); } } });
  tend(3.5); }
function TOON(t, ph) { if (ph === 0) drawHydra(t); }
window.TOON = TOON;
SHAKE = t => 0.03 * win(t, 27.6, 29.4, 0.3) + 0.06 * pulse(t, TBURN, 0.35);
const CAPS3 = [[0.4, 4.75, 'THE SWAMP OF THE HYDRA.', '#fff'], [5.1, 7.5, 'CUT ONE HEAD. TWO GROW BACK.', '#c8ffb0'], [7.6, 12.4, 'RAGE STARTED SWINGING...', '#ffc08a'], [12.6, 15.4, '...AND MADE IT WORSE.', '#ffc08a'],
  [15.6, 19.8, 'EGO STOPPED TO SHOW OFF.', '#d3a6ff'], [20.0, 23.3, 'THE HYDRA WASN\'T IMPRESSED.', '#d3a6ff'], [23.5, 27.6, 'ROOT IGNORED THE HEADS.', '#ffb0b8'], [27.8, 32.75, 'HE WAS SAVING THE FIRE...', '#ff2a3d']];
const FINAL_PILL = 'ROOT', FINAL_SUB = 'FIX THE CAUSE.';
const FINAL_TEXT = [[33.4, 35.0, 'HE BURNED THE ROOT.', '#fff', 40, 160], [35.3, 39.2, 'STOP CUTTING HEADS. FIX THE ROOT.', RED, 46, 170]];
