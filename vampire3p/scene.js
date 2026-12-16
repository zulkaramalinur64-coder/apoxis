// ================= VAMPIRES — 3 panels: SLEEP IN / NIGHT OWL / EARLY RISER run through the night. Sunrise saves the early riser. 40 s =================
renderer.toneMappingExposure = 1.3; BLOOM = 0.6;
scene.fog = new THREE.FogExp2(0x141a30, 0.02);
const roadT = TX(512, 512, (g, w, h) => { g.fillStyle = '#4a4440'; g.fillRect(0, 0, w, h); for (let i = 0; i < 12000; i++) { const v = 55 + Math.random() * 35; g.fillStyle = `rgb(${v},${v - 4},${v - 8})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); } }, [300, 3]);
const grassT = TX(512, 512, (g, w, h) => { g.fillStyle = '#1e2a22'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = `hsl(${120 + Math.random() * 30},${20 + Math.random() * 20}%,${10 + Math.random() * 14}%)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 4); } }, [200, 20]);
{ const gr = new THREE.Mesh(new THREE.PlaneGeometry(2400, 80), std(0xffffff, 0.95, 0, { map: grassT })); gr.rotation.x = -Math.PI / 2; gr.position.set(800, 0, 0); gr.receiveShadow = true; scene.add(gr);
  const rd = new THREE.Mesh(new THREE.PlaneGeometry(2400, 3.2), std(0xffffff, 0.95, 0, { map: roadT })); rd.rotation.x = -Math.PI / 2; rd.position.set(800, 0.01, 0.8); rd.receiveShadow = true; scene.add(rd); }
const stoneM = std(0x7a7a84, 0.9, 0, { flatShading: true }), woodM = std(0x2a2018, 0.9, 0, { flatShading: true }), houseM = std(0x3a3440, 0.9, 0, { flatShading: true }), roofM = std(0x2a1a20, 0.9, 0, { flatShading: true }), winM = EM(0xffc060, 3);
{ const tb = [], tr = [], fp = [];
  for (let i = 0; i < 400; i++) { const x = -60 + i * 4 + R(i) * 2.5; tb.push([x, 0.4, -2.2 - R(i + 1) * 3.5, 0, (R(i + 2) - 0.5) * 0.5, (R(i + 3) - 0.5) * 0.2, 0.5, 0.8, 0.14]); }
  instance(new THREE.BoxGeometry(1, 1, 1), stoneM, tb, true);
  for (let i = 0; i < 300; i++) fp.push([-60 + i * 1.5, 0.5, -1.4, 0, 0, 0, 0.06, 1.0, 0.06]); instance(new THREE.BoxGeometry(1, 1, 1), woodM, fp, true);
  for (let i = 0; i < 130; i++) { const x = -60 + i * 14 + R(i + 20) * 6, z = -8 - R(i + 21) * 6, h = 1.2 + R(i + 22) * 1.4; cylBetween([x, 0, z], [x, 3 * h, z], 0.18 * h, 0.06, woodM);
    for (let k = 0; k < 4; k++) { const a = R(i + k + 30) * 6.28, y0 = (1.6 + k * 0.4) * h; cylBetween([x, y0, z], [x + Math.cos(a) * 1.4 * h, y0 + 0.8 * h, z + Math.sin(a) * 0.6], 0.06 * h, 0.02, woodM); } }
  for (let i = 0; i < 70; i++) { const x = -40 + i * 26 + R(i + 40) * 10, z = -18 - R(i + 41) * 10; bx(5, 4, 4, houseM, x, 2, z); const rf = new THREE.Mesh(new THREE.ConeGeometry(3.9, 2.6, 4), roofM); rf.rotation.y = Math.PI / 4; rf.position.set(x, 5.3, z); scene.add(rf);
    if (R(i + 42) > 0.3) bx(0.7, 0.8, 0.05, winM, x + (R(i + 43) - 0.5) * 3, 2.3, z + 2.02, false); }
  const hl = []; for (let i = 0; i < 90; i++) hl.push([-90 + i * 26, 0, -110 - R(i + 50) * 30, 0, 0, 0, 30, 10 + R(i + 51) * 12, 14]); instance(new THREE.IcosahedronGeometry(1, 1), std(0x10141e, 1, 0, { flatShading: true }), hl); }
const hemi = new THREE.HemisphereLight(0x8aa0e0, 0x201820, 1.0); scene.add(hemi);
const key = new THREE.DirectionalLight(0xb8c8ff, 2.0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -16, right: 16, top: 14, bottom: -12, near: 0.5, far: 90 }); key.shadow.bias = -0.0005; scene.add(key, key.target);
const SUN = new THREE.Mesh(new THREE.SphereGeometry(9, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffe0a0, fog: false })); scene.add(SUN); SUN.visible = false;
const mkSky = (c0, c1, c2, moon, mx = 0.7, my = 0.2, mr = 34, stars = true) => canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c0); gr.addColorStop(0.55, c1); gr.addColorStop(0.7, c2); gr.addColorStop(1, '#0a0a10'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (stars) { g.fillStyle = '#fff'; for (let i = 0; i < 160; i++) { g.globalAlpha = Math.random() * 0.8; g.fillRect(Math.random() * w, Math.random() * h * 0.55, 1.5, 1.5); } g.globalAlpha = 1; }
  if (moon) { const sg = g.createRadialGradient(w * mx, h * my, 0, w * mx, h * my, mr * 4); sg.addColorStop(0, moon); sg.addColorStop(0.25, moon.replace(/[\d.]+\)$/, '.3)')); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, h); g.fillStyle = moon; g.beginPath(); g.arc(w * mx, h * my, mr, 0, 7); g.fill(); }
  for (let i = 0; i < 12; i++) { g.globalAlpha = 0.2; g.fillStyle = c1; g.beginPath(); g.ellipse(Math.random() * w, h * (0.2 + Math.random() * 0.4), 60 + Math.random() * 50, 7, 0, 0, 7); g.fill(); } g.globalAlpha = 1; });
const DAWN = mkSky('#3a6ab0', '#f0a070', '#ffd890', null, 0, 0, 0, false);
// ---------- panels ----------
const V = 5.4, TFIN = 33;
const PANELS = [
  { name: 'SLEEP IN', sub: 'Five more minutes. Always.', col: '#3aa8ff', glow: 'rgba(70,170,255,0.65)', x0: 0, stamp: 'BITTEN', outT: 11.0, tS: 9.3, sky: mkSky('#040818', '#14244a', '#2a3a6a', 'rgba(230,240,255,1)'), fog: 0x141c34, acc: null },
  { name: 'NIGHT OWL', sub: 'Up all night. Every night.', col: '#b46bff', glow: 'rgba(180,110,255,0.65)', x0: 500, stamp: 'BITTEN', outT: 19.6, tS: 17.6, sky: mkSky('#0c0618', '#2a1a4a', '#4a2a5a', 'rgba(240,220,255,1)', 0.3, 0.2), fog: 0x201830, acc: 'glasses' },
  { name: 'EARLY RISER', sub: 'Up before the sun.', col: '#ff2a3d', glow: 'rgba(255,55,70,0.7)', x0: 1000, stamp: '', outT: 99, tS: 99, sky: mkSky('#0a0610', '#2a1830', '#5a3040', 'rgba(255,230,210,1)', 0.75, 0.25, 30), fog: 0x241824, acc: 'hero' },
];
const [SLP, OWL, ERL] = PANELS;
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.08); P.ch.seed = P.x0; P.meters = t => Math.round(RX(P, Math.min(t, P.outT)) - P.x0); });
function RX(P, t) { if (t < P.tS) return P.x0 + V * t; const r0 = P.x0 + V * P.tS; const m = Math.min(t - P.tS, 0.5); return r0 + V * (m - m * m / 1.0); }
const RZ = 0.9;
// ---------- vampires (two per panel) ----------
const VAMP = [makeGiant({ s: 1.55, mat: std(0xffffff), head: () => {} }), makeGiant({ s: 1.4, mat: std(0xffffff), head: () => {} })]; VAMP.forEach(v => hideMeshes(v.root));
const gapOf = (P, t, k) => (P === ERL ? lerp(4.6, 2.4, ease(prog(t, 14, 32.7))) : lerp(4.8, 3.4, prog(t, 0, P.tS))) + k * 1.2;
function vampX(P, t, k) { if (t < P.tS) return RX(P, t) - gapOf(P, t, k); const x0 = RX(P, P.tS) - gapOf(P, P.tS, k), x1 = RX(P, P.tS + 1) - 0.9 - k * 1.1; const u = prog(t, P.tS, P.outT - 0.25); return x0 + (x1 - x0) * (1 - (1 - u) * (1 - u)); }
const CLAW = (ph, k) => { const p = runPose(ph, 1); p.lean = 0.35; p.head = -0.25; p.aL = [1.6 + 0.15 * Math.sin(ph), 0.25, 0.3, 0]; p.aR = [1.4 - 0.15 * Math.sin(ph), 0.3, 0.4, 0]; return p; };
const BITE = t => ({ lean: 0.55, head: 0.35, L: [0.5, -0.4, 0.15], R: [-0.1, -0.1, 0.15], aL: [1.4, 0.6, 0.6, 0], aR: [1.3, 0.6, 0.6, 0] });
function setVamps(P, t) { VAMP.forEach((v, k) => { v.burn = 0; v.cape = 1; v.root.visible = true; let x = vampX(P, t, k), pose = CLAW(x * 2.6, k), y = 0, fw = [1, 0, 0], z = k ? -0.6 : 0.2;
    if (P !== ERL && t > P.outT - 0.5 && k === 0) { pose = mixPose(pose, BITE(t), ease(prog(t, P.outT - 0.5, P.outT - 0.2))); if (P === SLP) { pose.lean = 1.0; } }
    else if (P !== ERL && t > P.outT) pose = mixPose(pose, { lean: -0.1, head: -0.3, L: [0.1, -0.1, 0.14], R: [-0.1, 0, 0.14], aL: [0.4, 2.6, 0.3, 0], aR: [0.4, 2.6, 0.3, 0] }, prog(t, P.outT + 0.3, P.outT + 0.8) * k);
    if (P === ERL && t >= TFIN) { const f = vampFinal(t, k); x = f.x; pose = f.pose; v.burn = f.burn; }
    v.x = x; applyPose(v, pose); standAt(v, [x, 0.0, z], fw); v.root.updateMatrixWorld(true); }); }
// ---------- final: sunrise ----------
const TW = t => t < TFIN ? t : t < 35.0 ? TFIN + 0.35 * (t - TFIN) : TFIN + 0.35 * 2 + (t - 35.0);
const RXf = t => RX(ERL, TFIN) + V * (TW(t) - TFIN);
const SUNU = t => ease(prog(t, 33.0, 35.6));
function vampFinal(t, k) { const tw = TW(t); const burn = prog(t, 33.5 + k * 0.25, 35.4 + k * 0.25); const x0 = RX(ERL, TFIN) - gapOf(ERL, TFIN, k); const x = x0 + V * (tw - TFIN) * (1 - 0.8 * ease(burn * 2));
  const pose = mixPose(CLAW(x * 2.6, k), { lean: -0.2, head: -0.5, L: [0.2, -0.3, 0.16], R: [-0.1, -0.1, 0.16], aL: [0.6, 1.0, 2.4 + 0.2 * Math.sin(t * 30), 0], aR: [0.6, 1.0, 2.4 + 0.2 * Math.sin(t * 30 + 1), 0] }, ease(prog(burn, 0, 0.3))); return { x, pose, burn }; }
// ---------- runners ----------
FXK.phone = (f, t) => { const [, x, y, z, a = 1] = f; const q = scrW(x, y, z); if (q.z > 1) return; const k = kAt(q); octx.save(); octx.globalAlpha = a; octx.fillStyle = '#111'; octx.strokeStyle = '#000'; octx.lineWidth = 2; octx.fillRect(q.x - 0.05 * k, q.y - 0.09 * k, 0.1 * k, 0.18 * k);
  octx.shadowColor = 'rgba(120,200,255,1)'; octx.shadowBlur = 0.4 * k; octx.fillStyle = '#9ad8ff'; octx.fillRect(q.x - 0.04 * k, q.y - 0.08 * k, 0.08 * k, 0.15 * k); octx.restore(); };
const LIEP = { lean: 0, head: 0.1, L: [0.05, -0.05, 0.1], R: [0.25, -0.5, 0.1], aL: [2.8, 0.5, 1.6, 0], aR: [2.7, 0.5, 1.6, 0] };
function placeRunner(P, t) { const c = P.ch; c.root.visible = true; c.grey = 0; c.stone = 0; c.bodyCol = null; c.shadeCol = null; c.olCol = null; c.glowCol = P.glow; c.glowK = 0.45; c.acc = P.acc; c.prop = P === ERL ? 'clock' : null; c.prop2 = null; c.alpha = 1; c.clipY = null; c.sz = 1; c.eyes = null;
  let x = P === ERL && t >= TFIN ? RXf(t) : RX(P, t), z = RZ, y = 0.02, pose = runPose(x * Math.PI / 1.15, 1, P === SLP ? prog(t, 6, 9.3) * 0.8 : P === ERL && t < TFIN ? prog(t, 27, 32) * 0.4 : 0), fw = [1, 0, 0];
  c.grey = prog(t, P.outT - 0.1, P.outT + 0.4);
  if (P === SLP && t > SLP.tS) { const u = ease(prog(t, SLP.tS, SLP.tS + 0.6)); if (u < 1) { pose = mixPose(runPose(x * Math.PI / 1.15, 0.5, 1), { lean: 0.1, head: -0.5, L: [0.1, -0.1, 0.12], R: [-0.1, 0, 0.12], aL: [0.3, 2.8, 0.4, 0], aR: [0.3, 2.8, 0.4, 0] }, u); runAt(c, x, z, pose, fw, y); }
    else { pelAt(c, [x, 0.14, z], LIEP, [0, 1, 0], [-1, 0, 0]); if (t < SLP.outT) fx2.push(['zzz', x - 0.5, 0.5, z, 1]); } if (u >= 1 || t > SLP.tS + 0.6) { } say(c, 'FIVE MORE MINUTES...', win(t, 9.4, 10.8, 0.12)); say(c, 'I NEED MY SLEEP.', win(t, 3.4, 5.4, 0.15)); return x; }
  if (P === OWL) { if (t > 13 && t < OWL.tS) { pose = mixPose(pose, PHONE(x * Math.PI / 1.15), 0.0); } if (t > OWL.tS) { const u = ease(prog(t, OWL.tS, OWL.tS + 0.5)); pose = mixPose(runPose(x * Math.PI / 1.15, 0.6), { ...SITG(t), aR: [1.2, 0.3, 1.9, 0], aL: [0.9, 0.3, 1.7, 0], head: 0.4 }, u); y = 0.02 - 0.0 * u; }
    if (t > 7) { c.root.updateMatrixWorld(true); } }
  runAt(c, x, z, pose, fw, y);
  if (P === OWL && t > OWL.tS + 0.3 && t < OWL.outT + 0.2) { const h = WPo(c.arms.R.hand); fx2.push(['phone', h.x + 0.05, h.y + 0.05, h.z + 0.1, 1]); fx.push(['glow', h.x, h.y + 0.1, h.z, 0.8, 'rgba(110,190,255,1)', 0.6]); }
  if (P === OWL) { say(c, 'SLEEP IS FOR THE WEAK.', win(t, 13.4, 15.6, 0.15)); say(c, 'ONE MORE VIDEO...', win(t, 17.8, 19.4, 0.12)); }
  if (P === ERL && t < TFIN) { say(c, 'SUNRISE: 5:00 AM.', win(t, 23.6, 25.8, 0.15)); say(c, 'ALMOST THERE...', win(t, 29.8, 32.6, 0.15)); }
  return x; }
function setScene(P, t) { scene.fog.density = 0.02; scene.background = P.sky; scene.fog.color.setHex(P.fog); PANELS.forEach(Q => Q.ch.root.visible = false); SUN.visible = false; hemi.intensity = 1.0; hemi.color.setHex(0x8aa0e0); key.color.setHex(0xb8c8ff); key.intensity = 2.0; }
function PANEL_WORLD(P, t) { setScene(P, t); setVamps(P, t); const x = placeRunner(P, t);
  const tc = Math.min(t, P.outT + 0.6); const cx = RX(P, tc) - 2.0; key.position.set(cx + 12, 18, 14); key.target.position.set(cx, 0, 0);
  if (P !== ERL && t > P.outT - 0.1 && t < P.outT + 0.9) fx2.push(['splash', RX(P, P.outT) + 0.1, 0.8, RZ, P.outT, 0.5]);
  fx.push(['motes', '#c0d0ff', '#ffd0e0', 10, -8]);
  return { cp: [cx, 1.9, 8.2], look: [cx, 1.6, 0], fov: 32 }; }
const FINAL_CH = ERL.ch;
FXK.rays = (f, t) => { const [, a] = f; if (a <= 0) return; octx.save(); octx.globalCompositeOperation = 'lighter'; const cx = W * 0.5, cy = OFFY + HH * 0.55; for (let i = 0; i < 9; i++) { const an = -Math.PI / 2 + (i - 4) * 0.2 + 0.03 * Math.sin(t + i); const gr = octx.createLinearGradient(cx, cy, cx + Math.cos(an) * H, cy + Math.sin(an) * H);
  gr.addColorStop(0, `rgba(255,220,150,${0.18 * a})`); gr.addColorStop(1, 'rgba(255,220,150,0)'); octx.fillStyle = gr; octx.beginPath(); octx.moveTo(cx, cy); octx.lineTo(cx + Math.cos(an - 0.05) * H, cy + Math.sin(an - 0.05) * H); octx.lineTo(cx + Math.cos(an + 0.05) * H, cy + Math.sin(an + 0.05) * H); octx.fill(); } octx.restore(); };
function FINAL_WORLD(t) { setScene(ERL, t); const su = SUNU(t); scene.fog.density = 0.02; if (t > TFIN + 0.1) { scene.background = DAWN; scene.fog.color.set(0xc89078); scene.fog.density = 0.008; } setVamps(ERL, t); const x = placeRunner(ERL, t);
  SUN.visible = true; SUN.position.set(x + 150, -12 + 40 * su, -160); hemi.intensity = lerp(1.0, 2.0, su); hemi.color.set(0xffd0a0); key.color.set(0xffd0a0); key.intensity = lerp(2.0, 3.2, su);
  key.position.set(x + 30, 10, -20); key.target.position.set(x, 0, 0); ERL.ch.glowK = 0.75; ERL.ch.glowCol = 'rgba(255,55,70,0.85)';
  VAMP.forEach(v => { if (v.burn > 0.1 && v.burn < 1) { const p = WPo(v.spine); fx2.push(['flame', p.x, 0.2, p.z, 1.3, 0.8 * (1 - v.burn)]); fx2.push(['smoke', p.x, 1.2, p.z, v.burn]); } });
  fx2.push(['rays', su]); fx.push(['motes', '#ffe0b0', '#fff0d0', 24, -8]);
  if (t < 35.0) return { cp: [x - 1.8, 2.1, 11.5], look: [x - 1.8, 1.6, -1], fov: 52 };
  const u = ease(prog(t, 35.0, 36.0)); return mixCam({ cp: [x + 4.6, 1.6, 3.2], look: [x - 4, 1.3, -0.8], fov: 52 }, { cp: [x + 4.0, 1.5, 3.0], look: [x - 5, 1.6, -1.0], fov: 50 }, u); }
FXK.smoke = (f, t) => { const [, x, y, z, a = 1] = f; octx.save(); for (let i = 0; i < 10; i++) { const p = (t * 0.6 + rnd(i)) % 1; const q = scrW(x + (rnd(i + 1) - 0.5) * 0.4 + p * 0.3, y + p * 1.6, z); if (q.z > 1) continue; const k = kAt(q), r = (0.1 + 0.3 * p) * k; octx.fillStyle = `rgba(60,55,55,${0.45 * a * (1 - p)})`; octx.beginPath(); octx.arc(q.x, q.y, r, 0, 7); octx.fill(); } octx.restore(); };
// ---------- 2D toon vampires ----------
function drawVamp(v, k, t) { if (!v.root.visible) return; const b = v.burn || 0; if (b >= 1) return; const SK = mixHex('#e8ecf2', '#1a1414', clamp(b * 1.6)), CP = mixHex(k ? '#1a1420' : '#14101a', '#0a0808', b), LN = mixHex('#c01828', '#300808', b), SU = mixHex(k ? '#2a2234' : '#221a2a', '#0a0808', b);
  const alpha = 1 - prog(b, 0.65, 1);
  toonGiant(v, { col: SU, armCol: SU, handCol: SK, legW: 0.11, armW: 0.085, hipW: 0.2, chestW: 0.24, neckW: 0.1, headR: 0.15, shadowR: 0.3,
    back: C => { const nk = C.nk, pel = C.pel, f = C.f; const fl = Math.sin(t * 9 + k) * 0.12; const S = C.s;
      const p = (v3) => PS(v3); const add = (a, dx, dy) => a.clone().add(f.clone().multiplyScalar(dx * S)).add(new THREE.Vector3(0, dy * S, 0));
      const outer = [p(add(nk, 0.05, 0.1)), p(add(nk, -0.2, 0.04)), p(add(pel, -0.4 - fl, -0.1)), p(add(pel, -0.55 - fl, -0.42 + fl)), p(add(pel, -0.25, -0.5)), p(add(pel, 0.05, -0.38))];
      tpoly(outer, CP); tpoly([outer[1], outer[2], outer[3], p(add(pel, -0.3, -0.42)), p(add(nk, -0.08, -0.05))], LN, { no: true }); },
    head: C => { const { H, r, fs } = C; tell(H[0], H[1], r, r * 1.1, 0, SK);
      tdo(() => { octx.fillStyle = '#0e0a12'; octx.beginPath(); octx.moveTo(H[0] - r * 1.02, H[1] - r * 0.05); octx.quadraticCurveTo(H[0] - r * 0.9, H[1] - r * 1.25, H[0], H[1] - r * 1.15); octx.quadraticCurveTo(H[0] + r * 0.9, H[1] - r * 1.25, H[0] + r * 1.02, H[1] - r * 0.05); octx.lineTo(H[0] + r * 0.4, H[1] - r * 0.55); octx.lineTo(H[0] + fs * r * 0.2, H[1] - r * 0.3); octx.lineTo(H[0] - r * 0.4, H[1] - r * 0.55); octx.closePath(); octx.fill(); });
      toonFace(C, { eye: '#ff2030', glow: 'rgba(255,30,40,1)', glowK: 0.6, eyeR: 0.15, fangs: true, open: 0.3, smile: false, frown: false, grey: b }); },
    front: C => { const c0 = PS(C.nk); tpoly([[c0[0] - C.m(0.16), c0[1] - C.m(0.12)], [c0[0], c0[1] + C.m(0.02)], [c0[0] + C.m(0.16), c0[1] - C.m(0.12)], [c0[0] + C.m(0.1), c0[1] + C.m(0.04)], [c0[0] - C.m(0.1), c0[1] + C.m(0.04)]], CP); } });
  tend(3.2, null, alpha); }
function TOON(t, ph) { if (ph === 0) { drawVamp(VAMP[1], 1, t); drawVamp(VAMP[0], 0, t); } }
window.TOON = TOON;
SHAKE = t => 0;

const CAPS3 = [[0.4, 4.75, 'NIGHT. THE VAMPIRES ARE OUT.', '#fff'], [5.1, 7.5, 'SURVIVE UNTIL SUNRISE.', '#ffd0a0'], [7.6, 12.4, 'SLEEP IN WANTED JUST A NAP...', '#8fcaff'], [12.6, 15.4, '...HE NEVER WOKE UP.', '#8fcaff'],
  [15.6, 19.8, 'NIGHT OWL STAYED UP SCROLLING.', '#d3a6ff'], [20.0, 23.3, 'THE NIGHT ATE HIM.', '#d3a6ff'], [23.5, 27.6, 'EARLY RISER KNOWS THE TIME.', '#ffb0b8'], [27.8, 32.75, 'JUST A FEW MORE MINUTES OF DARK...', '#ff2a3d']];
const FINAL_PILL = 'EARLY RISER', FINAL_SUB = 'UP BEFORE THE SUN.';
const FINAL_TEXT = [[33.4, 35.0, 'THE SUN CAME UP. THEY DIDN\'T.', '#fff', 40, 160], [35.3, 39.2, 'OWN YOUR MORNING.', RED, 52, 170]];
