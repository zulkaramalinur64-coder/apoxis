// ================= DRAGON — 3 panels: GREED / EGO / LET GO flee a dragon with its gold. Whoever lets go survives. 40 s =================
renderer.toneMappingExposure = 1.25; BLOOM = 0.6;
scene.fog = new THREE.FogExp2(0x3a1a10, 0.018);
// ---------- textures ----------
const rockT = TX(512, 512, (g, w, h) => { g.fillStyle = '#2a2320'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16000; i++) { g.fillStyle = `hsl(${15 + Math.random() * 15},${10 + Math.random() * 10}%,${10 + Math.random() * 16}%)`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
  g.strokeStyle = '#ff6a1a'; g.shadowColor = '#ff8a2a'; g.shadowBlur = 6; for (let i = 0; i < 14; i++) { g.lineWidth = 1 + Math.random() * 2; let x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (Math.random() - 0.5) * 60; y += (Math.random() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); } }, [160, 12]);
const glowT = TX(512, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); }, [160, 12]);
const rockM = std(0x4a3a34, 0.95, 0, { flatShading: true }), rock2 = std(0x2e2624, 0.95, 0, { flatShading: true }), goldM = std(0xffc040, 0.3, 0.9, { emissive: 0x5a3000, emissiveIntensity: 0.6 }), boneM = std(0xd8ccb0, 0.8);
{ const gr = new THREE.Mesh(new THREE.PlaneGeometry(2400, 60), std(0xffffff, 0.9, 0, { map: rockT, emissive: 0xffffff, emissiveMap: rockT, emissiveIntensity: 0.18 })); gr.rotation.x = -Math.PI / 2; gr.position.set(800, 0, 0); gr.receiveShadow = true; scene.add(gr); }
{ const sr = [], sp = [], gp = [], lv = [], bn = [], fs = [];
  for (let i = 0; i < 500; i++) { const x = -60 + i * 3.6 + R(i) * 3; sr.push([x, 0.1, -3.4 - R(i + 1) * 3, R(i + 2) * 3, R(i + 3), 0, 0.3 + R(i + 4) * 0.6, 0.6]); if (i % 2) sr.push([x + 1, 0.1, 3.0 + R(i + 5) * 3, R(i + 6) * 3, 0, 0, 0.3 + R(i + 7) * 0.5, 0.6]); }
  for (let i = 0; i < 220; i++) { const z = -10 - R(i + 10) * 30; sp.push([-60 + i * 8 + R(i + 9) * 6, 0, z, 0, R(i + 11) * 3, 0, 1.5 + R(i + 12) * 2, 6 + R(i + 13) * 14, 1.5 + R(i + 12) * 2]); }
  for (let i = 0; i < 260; i++) gp.push([-60 + i * 6.5 + R(i + 30) * 4, 0, (R(i + 31) < 0.7 ? -2.6 - R(i + 32) * 4 : 2.4 + R(i + 32) * 3), 0, R(i + 33) * 3, 0, 0.3 + R(i + 34) * 0.5, 0.25 + R(i + 35) * 0.3, 0.3 + R(i + 34) * 0.5]);
  for (let i = 0; i < 90; i++) lv.push([-60 + i * 19 + R(i + 40) * 10, 0.03, -7 - R(i + 41) * 10, 0, R(i + 42) * 3, 0, 2 + R(i + 43) * 3, 1, 1 + R(i + 44) * 1.5]);
  for (let i = 0; i < 200; i++) bn.push([-60 + i * 9 + R(i + 60) * 6, 0.08, -2.4 - R(i + 61) * 2.5, R(i + 62), R(i + 63) * 3, 1.57, 0.6, 0.6, 0.6]);
  instance(new THREE.DodecahedronGeometry(1, 0), rockM, sr, true); instance(new THREE.ConeGeometry(1, 1, 6), rock2, sp.map(a => (a[1] = a[7] / 2, a)), true);
  instance(new THREE.ConeGeometry(1, 1, 7), goldM, gp.map(a => (a[1] = a[7] / 2, a)), true); instance(new THREE.CapsuleGeometry(0.05, 0.4, 2, 6), boneM, bn, true);
  const hl = []; for (let i = 0; i < 90; i++) hl.push([-90 + i * 26, 0, -150 - R(i + 50) * 30, 0, 0, 0, 22, 18 + R(i + 51) * 26, 14]); instance(new THREE.ConeGeometry(1, 1, 7).translate(0, 0.5, 0), std(0x1a1010, 1, 0, { flatShading: true }), hl); }
// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0xffb080, 0x301810, 1.0); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffc090, 2.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -16, right: 16, top: 14, bottom: -12, near: 0.5, far: 90 }); key.shadow.bias = -0.0005; scene.add(key, key.target);
const fireL = new THREE.PointLight(0xff6a20, 0, 14, 1.5); scene.add(fireL);
// ---------- dragon ----------
const drM = std(0x7a1c18, 0.55, 0.15, { flatShading: true }), drB = std(0xc89a5a, 0.7, 0, { flatShading: true }), wingM = std(0x5a1410, 0.7, 0, { side: THREE.DoubleSide, flatShading: true }), hornM = std(0xe8dcc0, 0.6);
const drEye = std(0xffd040, 0.3, 0, { emissive: 0xffc020, emissiveIntensity: 4 }), mawM = EM(0xff7a20, 0.2);
const DR = makeGiant({ s: 2.7, mat: drM, matB: drB, torsoR: 0.12, chestX: 1.1, chestZ: 1.2, legR: 0.09, head: (hg, ch) => {
  capM2(hg, 0.06, 0.16, drM, -0.12); blob(hg, 0.13, 0.11, 0.11, 0.02, 0.02, 0, drM); blob(hg, 0.17, 0.065, 0.08, 0.2, -0.0, 0, drM);
  for (const z of [-0.07, 0.07]) { blob(hg, 0.03, 0.022, 0.02, 0.09, 0.07, z, drEye); const h = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.2, 6), hornM); h.position.set(-0.06, 0.14, z * 0.9); h.rotation.z = 1.0; hg.add(h); }
  for (let k = 0; k < 4; k++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.07, 4), hornM); sp.position.set(-0.1 - k * 0.04, 0.12 - k * 0.02, 0); sp.rotation.z = 0.8; hg.add(sp); }
  ch.jaw = new THREE.Group(); ch.jaw.position.set(0.04, -0.05, 0); hg.add(ch.jaw); blob(ch.jaw, 0.15, 0.03, 0.07, 0.14, -0.02, 0, drB); ch.maw = blob(hg, 0.12, 0.03, 0.05, 0.18, -0.05, 0, mawM); } });
function capM2(par, r, len, mat, y0) { const g = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 4, 10), mat); g.position.y = y0; g.castShadow = true; par.add(g); return g; }
for (const sd of ['L', 'R']) DR.arms[sd].sho.scale.setScalar(0.55);
DR.wings = [-1, 1].map(sd => { const piv = new THREE.Group(); piv.position.set(-0.02, 0.36, 0.1 * sd); DR.spine.add(piv);
  const sh = new THREE.Shape(); sh.moveTo(0.05, 0); sh.lineTo(0.02, 0.85); sh.lineTo(-0.2, 0.62); sh.lineTo(-0.3, 0.75); sh.lineTo(-0.38, 0.45); sh.lineTo(-0.5, 0.5); sh.lineTo(-0.45, 0.15); sh.lineTo(-0.2, 0); sh.closePath();
  const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), wingM); m.rotation.x = sd * Math.PI / 2; m.castShadow = true; piv.add(m);
  const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.85, 5), drM); bone.position.set(0.035, 0.42, 0); m.add(bone); return piv; });
DR.tail = makeChain(18, drM); DR.tip = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.6, 3), drM); DR.tip.scale.z = 0.2; scene.add(DR.tip);
const drHead = (dx = 0.32, dy = -0.04) => { const v = new THREE.Vector3(dx, dy, 0); DR.headG.localToWorld(v); return v; };
function poseDragon(x, z, t, o = {}) { const run = o.run ?? 1, open = o.open || 0, bow = o.bow || 0, rear = o.rear || 0, flap = o.flap || 0;
  let p = runPose(x * Math.PI / 2.6, 1); p.lean = 0.55 - 0.6 * rear + 0.5 * bow; p.head = -0.35 + 0.5 * rear - 0.2 * open + 0.6 * bow;
  if (run < 1) p = mixPose({ lean: 0.4 - 0.6 * rear + 0.6 * bow, head: -0.3 + 0.5 * rear + 0.7 * bow, L: [0.4, -0.5, 0.18], R: [0.1, -0.4, 0.18], aL: [0.6, 0.3, 0.6, 0], aR: [0.6, 0.3, 0.6, 0] }, { ...p, lean: p.lean, head: p.head }, run);
  applyPose(DR, p); orient(DR, o.fwd || [1, 0, 0]); DR.root.position.set(x, 0, z); DR.root.updateMatrixWorld(true);
  DR.jaw.rotation.z = -0.55 * open - 0.05; DR.maw.material.emissiveIntensity = 0.2 + 6 * open;
  const fa = Math.sin(t * (flap ? 9 : 3.2)) * (0.35 + 0.5 * flap); DR.wings.forEach((w, k) => { w.rotation.x = (k ? -1 : 1) * (0.25 + fa); w.rotation.z = 0.15; });
  const pel = new THREE.Vector3(); DR.pelvis.getWorldPosition(pel);
  setChain(DR.tail, u => [pel.x - 0.3 - u * 5.0, Math.max(0.2, pel.y - 0.2 - u * 1.6 + 0.6 * u * u), pel.z + 0.6 * Math.sin(t * 3 - u * 4) * u], u => lerp(0.32, 0.07, u));
  const e = DR.tail.L[17].position; DR.tip.position.set(e.x - 0.25, e.y, e.z); DR.tip.rotation.set(0, 0, Math.PI / 2); }
// fire breath: particles from mouth to target
FXK.breath = (f, t) => { const [, x0, y0, z0, x1, y1, z1, a] = f; if (a <= 0) return; octx.save(); octx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 46; i++) { const p = (t * 2.4 + rnd(i)) % 1; const s = p * 0.9; const q = scrW(lerp(x0, x1, p) + (rnd(i + 1) - 0.5) * s, lerp(y0, y1, p) + (rnd(i + 2) - 0.5) * s + Math.sin(t * 20 + i) * 0.05, lerp(z0, z1, p) + (rnd(i + 3) - 0.5) * s); if (q.z > 1) continue;
    const k = kAt(q), r = (0.12 + 0.55 * p) * k; const gr = octx.createRadialGradient(q.x, q.y, 0, q.x, q.y, r); gr.addColorStop(0, `rgba(255,240,180,${0.75 * a * (1 - 0.5 * p)})`); gr.addColorStop(0.45, `rgba(255,120,20,${0.5 * a * (1 - 0.6 * p)})`); gr.addColorStop(1, 'rgba(200,30,0,0)'); octx.fillStyle = gr; octx.fillRect(q.x - r, q.y - r, 2 * r, 2 * r); }
  octx.restore(); };
FXK.smoke = (f, t) => { const [, x, y, z, a = 1] = f; octx.save(); for (let i = 0; i < 10; i++) { const p = (t * 0.6 + rnd(i)) % 1; const q = scrW(x + (rnd(i + 1) - 0.5) * 0.4 + p * 0.3, y + p * 1.6, z); if (q.z > 1) continue; const k = kAt(q), r = (0.1 + 0.3 * p) * k;
  octx.fillStyle = `rgba(60,55,55,${0.45 * a * (1 - p)})`; octx.beginPath(); octx.arc(q.x, q.y, r, 0, 7); octx.fill(); } octx.restore(); };
FXK.sack = (f, t) => { const [, x, y, z, s = 1] = f; const q = scrW(x, y, z); if (q.z > 1) return; const k = kAt(q), r = 0.28 * s * k; octx.save(); octx.fillStyle = '#c99a3a'; octx.strokeStyle = '#111'; octx.lineWidth = Math.max(3, r * 0.18);
  octx.translate(q.x, q.y); octx.rotate(t * 7); octx.beginPath(); octx.arc(0, 0, r, 0, 7); octx.fill(); octx.stroke(); octx.beginPath(); octx.moveTo(-r * 0.3, -r * 0.9); octx.lineTo(0, -r * 1.35); octx.lineTo(r * 0.3, -r * 0.9); octx.stroke();
  octx.fillStyle = '#ffe27a'; octx.font = `900 ${r * 1.1}px Inter`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillText('$', 0, r * 0.08); octx.restore(); };
// ---------- skies ----------
const mkSky = (c0, c1, c2, sun, mx = 0.3, my = 0.26, mr = 40) => canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c0); gr.addColorStop(0.5, c1); gr.addColorStop(0.68, c2); gr.addColorStop(1, '#0c0606'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const sg = g.createRadialGradient(w * mx, h * my, 0, w * mx, h * my, mr * 4); sg.addColorStop(0, sun); sg.addColorStop(0.25, sun.replace(/[\d.]+\)$/, '.35)')); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, h);
  g.fillStyle = sun; g.beginPath(); g.arc(w * mx, h * my, mr, 0, 7); g.fill();
  for (let i = 0; i < 16; i++) { g.globalAlpha = 0.25 + Math.random() * 0.2; g.fillStyle = i % 2 ? '#1a0a08' : c1; g.beginPath(); g.ellipse(Math.random() * w, h * (0.15 + Math.random() * 0.5), 70 + Math.random() * 60, 9 + Math.random() * 8, 0, 0, 7); g.fill(); } g.globalAlpha = 1; });
// ---------- panels ----------
const V = 5.6, TFIN = 33;
const PANELS = [
  { name: 'GREED', sub: 'Wants it all.', col: '#ffb020', glow: 'rgba(255,180,40,0.6)', x0: 0, stamp: 'BURNED', outT: 11.0, tS: 9.3, bagK: 2.5, sky: mkSky('#1a0806', '#6a2a14', '#c0602a', 'rgba(255,200,120,1)'), fog: 0x4a2010, acc: null },
  { name: 'EGO', sub: 'Thinks he can win.', col: '#b46bff', glow: 'rgba(180,110,255,0.65)', x0: 500, stamp: 'BURNED', outT: 19.6, tS: 17.4, bagK: 1.6, sky: mkSky('#0e0618', '#4a1a3a', '#a04a4a', 'rgba(255,190,200,1)', 0.7, 0.24), fog: 0x3a1a28, acc: 'glasses', prop2: 'crown' },
  { name: 'LET GO', sub: 'Holds nothing too tight.', col: '#ff2a3d', glow: 'rgba(255,55,70,0.7)', x0: 1000, stamp: '', outT: 99, tS: 99, bagK: 1.3, sky: mkSky('#140404', '#5a1410', '#e0502a', 'rgba(255,220,150,1)', 0.72, 0.3, 50), fog: 0x4a1a12, acc: 'hero' },
];
const [GRE, EGO, LGO] = PANELS;
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.08); P.ch.seed = P.x0; P.meters = t => RX(P, t) - P.x0; });
function RX(P, t) { if (t < P.tS) return P.x0 + V * t; const r0 = P.x0 + V * P.tS; const m = Math.min(t - P.tS, 0.5); return r0 + V * (m - m * m / 1.0); }
const RZ = P => 0.9, DZ = -1.3;
const gapOf = (P, t) => P === LGO ? lerp(7.0, 3.4, ease(prog(t, 14, 32.7))) : lerp(7.5, 5.0, prog(t, 0, P.tS));
// dragon x: chase; after runner stops it closes in and stops at breath distance
function DXp(P, t) { if (t < P.tS) return RX(P, t) - gapOf(P, t); const x0 = RX(P, P.tS) - gapOf(P, P.tS), x1 = RX(P, P.tS + 1) - 4.3; const u = prog(t, P.tS, P.tS + 1.3); return x0 + (x1 - x0) * (1 - (1 - u) * (1 - u)) ; }
const BR = { [0]: [10.55, 11.8], [1]: [19.05, 20.3] };
function dragonPanel(P, t) { const x = DXp(P, t), pi = PANELS.indexOf(P); const sp = (DXp(P, t + 0.05) - DXp(P, t - 0.05)) / 0.1;
  const br = BR[pi] ? win(t, BR[pi][0], BR[pi][1], 0.15) : 0; const pre = BR[pi] ? win(t, BR[pi][0] - 0.6, BR[pi][1], 0.3) : 0;
  const roar = P === LGO ? win(t, 27.6, 29.2, 0.3) : P === EGO ? win(t, 17.7, 18.6, 0.2) : 0;
  poseDragon(x, DZ, t, { run: clamp(sp / V), open: Math.max(pre * 0.8, roar), rear: Math.max(pre * 0.5, roar * 0.4), flap: roar });
  if (br > 0) { const m = drHead(); const tg = PANELS[pi].ch; const tx = RX(P, t); fx2.push(['breath', m.x, m.y, m.z, tx + 0.3, 0.6, RZ(P) + 0.2, br]); fireL.intensity = 40 * br; fireL.position.set(tx, 1.5, 1); } else fireL.intensity = 0;
  if (roar > 0.3) fx.push(['glow', drHead().x, drHead().y, drHead().z, 0.6, 'rgba(255,120,30,1)', roar * 0.6]); }
const DROPC = [9.7, 17.45];
function placeRunner(P, t) { const c = P.ch; c.root.visible = true; c.grey = 0; c.stone = 0; c.bodyCol = null; c.shadeCol = null; c.olCol = null; c.glowCol = P.glow; c.glowK = 0.45; c.acc = P.acc; c.prop = 'bag'; c.bagK = P.bagK; c.prop2 = P.prop2 || null; c.alpha = 1; c.clipY = null; c.sz = 1; c.eyes = null;
  const x = t >= TFIN && P === LGO ? RXf(t) : RX(P, t), z = RZ(P);
  const slow = P === GRE ? prog(t, 6, 9.3) : P === LGO && t < TFIN ? prog(t, 22, 31) * 0.7 : 0;
  let pose = runPose(x * Math.PI / 1.15, 1, slow), fw = [1, 0, 0], y = 0.02;
  if (t > P.tS) { const u = ease(prog(t, P.tS + 0.05, P.tS + 0.45));
    if (P === GRE) { pose = mixPose(runPose(RX(P, P.tS) * Math.PI / 1.15, 0.6), KNEEL, u); }
    if (P === EGO) { pose = mixPose(runPose(RX(P, P.tS) * Math.PI / 1.15, 0.6), t < 18.7 ? POINTP(t) : SWING(t), u); fw = [Math.cos(u * Math.PI), 0, Math.sin(u * Math.PI) * 0.4]; c.prop = u > 0.5 ? 'sword' : 'bag'; }
    const burn = prog(t, P.outT - 0.25, P.outT + 0.25); if (burn > 0) { c.bodyCol = mixHex('#f6f7fa', '#2a2624', burn); c.shadeCol = mixHex('#d8dce3', '#1a1614', burn); c.olCol = '#050505'; c.glowK = 0.45 * (1 - burn); c.prop2 = burn > 0.5 ? null : c.prop2;
      if (burn > 0.5) pose = P === GRE ? KNEEL : SHOCK; if (t < P.outT + 1.3) fx.push(['flame', x, 0.1, z, 1.5, 1 - prog(t, P.outT + 0.6, P.outT + 1.3)]); fx2.push(['smoke', x, 1.4, z, burn]); } }
  if (P === LGO && t >= TFIN) { const tw = TW(t); const th = prog(tw, TFIN, TFIN + 0.22); if (th > 0) { pose = mixPose(runPose(x * Math.PI / 1.15, 1), THROW(th), win(tw, TFIN, TFIN + 0.42, 0.08)); if (th > 0.55) c.prop = null; } c.glowK = 0.75; c.glowCol = 'rgba(255,55,70,0.85)'; }
  runAt(c, x, z, pose, fw, y);
  if (P === GRE) { say(c, 'IT\'S ALL MINE!', win(t, 4.0, 6.0, 0.15)); say(c, 'MY COINS!', win(t, 9.4, 10.6, 0.12)); if (t > DROPC[0] - 0.4 && t < 12) fx.push(['coins', x + 0.3, 0.9, z, DROPC[0] - 0.35, 14]); }
  if (P === EGO) { say(c, 'I\'M THE HERO HERE.', win(t, 13.6, 15.6, 0.15)); say(c, 'I\'LL SLAY IT!', win(t, 17.5, 19.0, 0.12)); }
  if (P === LGO && t < TFIN) { say(c, 'SO HEAVY...', win(t, 24.0, 26.0, 0.15)); say(c, 'IT\'S JUST GOLD.', win(t, 30.2, 32.6, 0.15)); }
  return x; }
// ---------- final: throws the gold back; the dragon takes it and lets him go ----------
const TW = t => t < TFIN ? t : t < 35.0 ? TFIN + 0.35 * (t - TFIN) : TFIN + 0.35 * 2 + (t - 35.0);
const RXf = t => RX(LGO, TFIN) + V * (TW(t) - TFIN);
const TH0 = TFIN + 0.15, TH1 = TFIN + 0.62; // bag flight (warped time)
const bagLand = () => RX(LGO, TFIN) - 2.6;
function bagPos(tw) { const u = prog(tw, TH0, TH1); const x0 = RX(LGO, TFIN) + 0.5; return [lerp(x0, bagLand(), u), 1.2 + 2.0 * Math.sin(Math.PI * u) - 1.0 * u, lerp(RZ(LGO), -0.2, u)]; }
function dragonFinal(t) { const tw = TW(t); const xa = RX(LGO, TFIN) - gapOf(LGO, TFIN); const land = bagLand();
  const xd = tw < TH1 ? xa + V * (tw - TFIN) : Math.min(xa + V * (TH1 - TFIN), land - 1.0) + 0 * tw; const x = Math.min(xd, land - 1.3 + 0.0);
  const bow = ease(prog(tw, TH1 + 0.1, TH1 + 0.6)); const open = win(tw, TFIN - 0.1, TH1, 0.1) * 0.9;
  poseDragon(x, DZ + 0.4 * bow, t, { run: 1 - ease(prog(tw, TH1 - 0.1, TH1 + 0.3)), open, bow, rear: 0.3 * open, fwd: [1, 0, 0.4 * bow] }); return x; }
const pile = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.6, 9), goldM); pile.castShadow = true; scene.add(pile); pile.visible = false;
function setScene(P) { scene.background = P.sky; scene.fog.color.setHex(P.fog); PANELS.forEach(Q => Q.ch.root.visible = false); pile.visible = false; }
function PANEL_WORLD(P, t) { setScene(P); dragonPanel(P, t); const x = placeRunner(P, t);
  const tc = Math.min(t, P.outT + 0.6); const cx = RX(P, tc) - 2.0; key.position.set(cx + 15, 16, 12); key.target.position.set(cx, 0, 0);
  fx.push(['motes', '#ffb060', '#ff7030', 14, -10]);
  return { cp: [cx, 2.2, 9.0], look: [cx, 2.1, 0], fov: 32 }; }
const FINAL_CH = LGO.ch;
function FINAL_WORLD(t) { setScene(LGO); const tw = TW(t); const dx = dragonFinal(t); const x = placeRunner(LGO, t); key.position.set(x + 15, 16, 12); key.target.position.set(x, 0, 0); fireL.intensity = 0;
  if (tw > TH0 && tw < TH1) { const b = bagPos(tw); fx2.push(['sack', b[0], b[1], b[2], 1.3]); }
  const tl = TFIN + (TH1 - TFIN) / 0.35; if (tw >= TH1) { pile.visible = true; pile.position.set(bagLand(), 0.3, -0.2); pile.scale.setScalar(ease(prog(t, tl, tl + 0.4))); if (t < tl + 2) fx.push(['coins', bagLand(), 0.4, -0.2, tl, 26]); fx.push(['glow', bagLand(), 0.5, -0.2, 1.3, 'rgba(255,190,60,1)', 0.5]); }
  if (t > 35 && t < 37) fx.push(['speed', 0.35]); fx.push(['motes', '#ffd0a0', '#ff8040', 24, -10]);
  if (t < 35.0) return { cp: [x + 4.5, 2.3, 6.5], look: [x - 3.5, 2.0, -0.8], fov: 50 };
  const u = ease(prog(t, 35.0, 36.0)); return mixCam({ cp: [x + 5, 1.8, 3.2], look: [x - 4, 1.4, -0.8], fov: 54 }, { cp: [x + 4.2 + 0.4 * (t - 36), 1.5, 2.8], look: [x - 6, 1.8, -1.0], fov: 50 }, u); }
SHAKE = t => 0.04 * pulse(t, TFIN + (TH1 - TFIN) / 0.35, 0.3) + 0.03 * win(t, 27.6, 29.2, 0.3);
const CAPS3 = [[0.4, 4.75, 'THEY STOLE THE DRAGON\'S GOLD.', '#fff'], [5.1, 7.5, 'NOW IT WANTS IT BACK.', '#ffb878'], [7.6, 12.4, 'GREED COULDN\'T DROP A SINGLE COIN...', '#ffd07a'], [12.6, 15.4, '...SO HE BURNED WITH IT.', '#ffd07a'],
  [15.6, 19.8, 'EGO TURNED TO FIGHT A DRAGON.', '#d3a6ff'], [20.0, 23.3, 'BRAVE. AND STUPID.', '#d3a6ff'], [23.5, 27.6, 'LET GO IS SLOWING DOWN TOO.', '#ffb0b8'], [27.8, 32.75, 'THE GOLD IS GETTING HIM KILLED...', '#ff2a3d']];
const FINAL_PILL = 'LET GO', FINAL_SUB = 'WHAT YOU HOLD, HOLDS YOU.';
const FINAL_TEXT = [[33.4, 35.0, 'HE THREW IT BACK.', '#fff', 40, 160], [35.3, 39.2, 'DROP WHAT SLOWS YOU DOWN.', RED, 52, 170]];
// ---------- 2D toon dragon ----------
hideMeshes(DR.root); hideMeshes(DR.tail.g); DR.tip.visible = false;
const WING = [[0.05, 0], [0.02, 0.85], [-0.2, 0.62], [-0.3, 0.75], [-0.38, 0.45], [-0.5, 0.5], [-0.45, 0.15], [-0.2, 0]];
function drawDragon(t) { if (!DR.root.visible) return; DR.root.updateMatrixWorld(true); const BD = '#c8342a', BD2 = '#9a2220', BL = '#f4c878', WG = '#7a1a1e', HN = '#f2e6c8';
  const wingDraw = (piv, C) => { const m = piv.children[0]; const pts = WING.map(([x, y]) => L2S(m, x, y, 0)); tpoly(pts, WG); const r0 = pts[0];
    tdo(() => { octx.strokeStyle = BD2; octx.lineWidth = Math.max(3, C.m(0.035)); octx.lineCap = 'round'; for (const i of [1, 3, 5]) { octx.beginPath(); octx.moveTo(r0[0], r0[1]); octx.lineTo(pts[i][0], pts[i][1]); octx.stroke(); } }); };
  const wd = DR.wings.map(w => ({ w, d: WPo(w).distanceTo(camera.position) })).sort((a, b) => b.d - a.d);
  toonGiant(DR, { col: BD, armW: 0.06, legW: 0.17, hipW: 0.32, chestW: 0.3, neckW: 0.18, headR: 0.14, footL: 0.16, shadowR: 0.6,
    back: C => { wingDraw(wd[0].w, C); const pts = chainPts(DR.tail); const ww = pts.map((p, i) => 2 * DR.tail.L[i].scale.x * kAt(SP(p))); tcap(pts.map(PS), ww, BD);
      const e = PS(pts[pts.length - 1]), e2 = PS(pts[pts.length - 3]); const dx = e[0] - e2[0], dy = e[1] - e2[1], L = Math.hypot(dx, dy) || 1, s2 = C.m(0.16);
      tpoly([[e[0] - dy / L * s2, e[1] + dx / L * s2], [e[0] + dx / L * s2 * 2.2, e[1] + dy / L * s2 * 2.2], [e[0] + dy / L * s2, e[1] - dx / L * s2]], BD2);
      // back spikes along tail
      tdo(() => { octx.fillStyle = HN; octx.strokeStyle = TOL; octx.lineWidth = Math.max(2, C.ol * 0.8); for (let i = 1; i < pts.length - 3; i += 2) { const p = PS(pts[i]), q = PS(pts[i + 1]); const ddx = q[0] - p[0], ddy = q[1] - p[1], LL = Math.hypot(ddx, ddy) || 1; const h = ww[i] * 0.45; const nx = ddy / LL, ny = -ddx / LL; const sg = ny < 0 ? 1 : -1;
        octx.beginPath(); octx.moveTo(p[0] + sg * nx * ww[i] * 0.45, p[1] + sg * ny * ww[i] * 0.45); octx.lineTo(p[0] + sg * nx * (ww[i] * 0.45 + h) + ddx * 0.3, p[1] + sg * ny * (ww[i] * 0.45 + h) + ddy * 0.3); octx.lineTo(q[0] + sg * nx * ww[i] * 0.45, q[1] + sg * ny * ww[i] * 0.45); octx.closePath(); octx.fill(); octx.stroke(); } }); },
    mid: C => { const a = PS(C.pel.clone().lerp(C.nk, 0.1)), b = PS(C.pel.clone().lerp(C.nk, 0.85)); const off = C.fs * C.m(0.08); tcap([[a[0] + off, a[1]], [b[0] + off, b[1]]], C.m(0.16), BL, { no: true });
      tdo(() => { octx.strokeStyle = shade(BL, 0.7); octx.lineWidth = Math.max(2, C.ol * 0.7); for (let i = 1; i < 6; i++) { const u = i / 6; const x = lerp(a[0], b[0], u) + off, y = lerp(a[1], b[1], u); octx.beginPath(); octx.moveTo(x - C.m(0.07), y); octx.lineTo(x + C.m(0.07), y); octx.stroke(); } });
      const hd = PS(WPo(DR.headG)); tcap([PS(C.nk), hd], C.m(0.16), BD); },
    head: C => { const hg = DR.headG, jw = DR.jaw; const op = -DR.jaw.rotation.z;
      for (const z of [-0.07, 0.07]) tpoly([L2S(hg, -0.04, 0.1, z), L2S(hg, -0.3, 0.22, z), L2S(hg, -0.1, 0.06, z)], HN);
      tcap([L2S(jw, 0.0, -0.02, 0), L2S(jw, 0.28, -0.02, 0)], C.m(0.08), BL);
      if (op > 0.15) tcap([L2S(hg, 0.08, -0.06, 0), L2S(hg, 0.3, -0.06, 0)], C.m(0.05), '#ffb040', { glow: 'rgba(255,140,30,1)' });
      tell(...L2S(hg, 0.02, 0.02, 0), C.m(0.14), C.m(0.12), 0, BD); tcap([L2S(hg, 0.04, 0.0, 0), L2S(hg, 0.34, -0.01, 0)], [C.m(0.17), C.m(0.11)], BD);
      tdo(() => { const e = L2S(hg, 0.09, 0.06, 0), n = L2S(hg, 0.32, 0.03, 0); octx.fillStyle = '#ffd040'; octx.shadowColor = 'rgba(255,200,40,1)'; octx.shadowBlur = C.m(0.1); octx.beginPath(); octx.ellipse(e[0], e[1], C.m(0.04), C.m(0.03), 0, 0, 7); octx.fill(); octx.shadowBlur = 0;
        octx.fillStyle = TOL; octx.beginPath(); octx.ellipse(e[0] + C.fs * C.m(0.01), e[1], C.m(0.01), C.m(0.026), 0, 0, 7); octx.fill(); octx.strokeStyle = TOL; octx.lineWidth = C.m(0.025); octx.beginPath(); octx.moveTo(e[0] - C.fs * C.m(0.05), e[1] - C.m(0.05)); octx.lineTo(e[0] + C.fs * C.m(0.06), e[1] - C.m(0.02)); octx.stroke();
        octx.beginPath(); octx.arc(n[0], n[1], C.m(0.015), 0, 7); octx.fill(); }); },
    front: C => wingDraw(wd[1].w, C) });
  tend(3.5); }
function TOON(t, ph) { if (ph === 0) drawDragon(t); }
window.TOON = TOON;
