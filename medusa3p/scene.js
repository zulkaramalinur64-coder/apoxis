// ================= MEDUSA — 3 panels: CURIOSITY / EGO / FOCUS. Whoever looks back turns to stone. 40 s =================
renderer.toneMappingExposure = 1.25; BLOOM = 0.5;
// ---------- sky / ground ----------
const skyT = canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0c1a22'); gr.addColorStop(0.35, '#1f4a48'); gr.addColorStop(0.55, '#6a8a5a'); gr.addColorStop(0.66, '#e0a858'); gr.addColorStop(0.75, '#f4c070'); gr.addColorStop(1, '#3a3020'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const sg = g.createRadialGradient(w * 0.5, h * 0.66, 0, w * 0.5, h * 0.66, 160); sg.addColorStop(0, 'rgba(255,250,220,1)'); sg.addColorStop(0.15, 'rgba(255,220,150,.8)'); sg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 12; i++) { g.globalAlpha = 0.12 + Math.random() * 0.12; g.fillStyle = i % 2 ? '#2a4a40' : '#c89860'; g.beginPath(); g.ellipse(Math.random() * w, h * (0.25 + Math.random() * 0.35), 60 + Math.random() * 50, 7, 0, 0, 7); g.fill(); } g.globalAlpha = 1; });
scene.background = skyT; scene.fog = new THREE.FogExp2(0x6a7a58, 0.018);
const slabT = TX(512, 512, (g, w, h) => { g.fillStyle = '#b8ab92'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { const ox = (y % 2) * 64; g.fillStyle = `hsl(40,${12 + Math.random() * 8}%,${58 + Math.random() * 14}%)`; g.fillRect(x * 128 + ox + 3, y * 64 + 3, 122, 58); } speck(g, w, h, 9000, 0.2); cracks(g, w, h, 30, 'rgba(60,50,40,.5)'); }, [120, 2]);
const dirtT = TX(512, 512, (g, w, h) => { g.fillStyle = '#5a5a3a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16000; i++) { g.fillStyle = `hsl(${60 + Math.random() * 30},${20 + Math.random() * 20}%,${20 + Math.random() * 20}%)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 3 + Math.random() * 5); } }, [160, 20]);
const marbleT = TX(256, 256, (g, w, h) => { g.fillStyle = '#e8e0d0'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,110,100,.35)'; for (let i = 0; i < 14; i++) { g.lineWidth = 1 + Math.random() * 2; g.beginPath(); let x = Math.random() * w, y = 0; g.moveTo(x, y); while (y < h) { x += (Math.random() - 0.5) * 20; y += 10; g.lineTo(x, y); } g.stroke(); } for (let i = 0; i < 24; i++) { g.fillStyle = 'rgba(90,80,70,.18)'; g.fillRect(i * 11, 0, 3, h); } });
{ const gr = new THREE.Mesh(new THREE.PlaneGeometry(1200, 160), std(0xffffff, 0.95, 0, { map: dirtT })); gr.rotation.x = -Math.PI / 2; gr.position.set(400, 0, 0); gr.receiveShadow = true; scene.add(gr);
  const rd = new THREE.Mesh(new THREE.PlaneGeometry(1200, 7), std(0xffffff, 0.85, 0, { map: slabT })); rd.rotation.x = -Math.PI / 2; rd.position.set(400, 0.01, 0); rd.receiveShadow = true; scene.add(rd); }
// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0xc8e0c0, 0x3a3420, 1.1); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffd8a0, 3.0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -16, right: 16, top: 14, bottom: -14, near: 0.5, far: 80 }); key.shadow.bias = -0.0005; scene.add(key, key.target);
const fill = new THREE.DirectionalLight(0x9ad0c0, 0.9); fill.position.set(30, 10, 20); scene.add(fill);
// ---------- ruins ----------
const marM = std(0xffffff, 0.7, 0, { map: marbleT }), marD = std(0xcfc6b4, 0.8, 0, { flatShading: true }), oliveM = std(0x6a7a4a, 0.9, 0, { flatShading: true }), barkM = std(0x4a3a2a, 0.95, 0, { flatShading: true });
{ const colL = [], capL = [], brk = [];
  for (let i = 0; i < 190; i++) for (const sd of [-1]) { const x = -70 + i * 5 + (sd > 0 ? 2.5 : 0), z = sd * (4.6 + R(i * 3 + sd) * 0.6); if (Math.abs(x - 163) < 11 && sd > 0) continue; const broken = R(i * 7 + sd + 2) < 0.35; const h = broken ? 1 + R(i + sd * 9) * 2 : 4.4;
    colL.push([x, h / 2, z, 0, 0, 0, 1, h / 4.4]); if (!broken) capL.push([x, h + 0.12, z]); else brk.push([x + 0.8, 0.25, z + sd * 0.6, R(i) * 3, 1.3, 0.3, 1]); }
  instance(new THREE.CylinderGeometry(0.32, 0.36, 4.4, 14), marM, colL, true); instance(new THREE.BoxGeometry(0.95, 0.24, 0.95), marD, capL, true); instance(new THREE.CylinderGeometry(0.32, 0.34, 1.4, 12), marM, brk, true);
  // lintels on some pairs
  const lin = []; for (let i = 0; i < 190; i += 3) if (Math.abs(-70 + i * 5 - 163) > 14) lin.push([-70 + i * 5 + 1.25, 4.62, -4.9, 0, 0, 0, 1]); instance(new THREE.BoxGeometry(6.2, 0.36, 1.0), marD, lin, true);
  // olive trees + far cypresses + hills
  const tr = [], cn = [], cy = []; for (let i = 0; i < 260; i++) { const x = -70 + i * 3.6 + R(i + 300) * 3, sd = R(i + 301) > 0.5 ? 1 : -1, z = sd * (9 + R(i + 302) * 14), s = 0.8 + R(i + 303) * 0.7; if (sd > 0 && z < 13) continue; tr.push([x, 0.9 * s, z, 0, 0, 0, s]); cn.push([x, 2.2 * s, z, R(i) * 3, 0, 0, s * 1.3, 0.75]);
    if (i % 2) cy.push([x + 1.5, 3 * s, -sd * (12 + R(i + 9) * 12), 0, 0, 0, s * 1.2]); }
  instance(new THREE.CylinderGeometry(0.12, 0.2, 1.8, 6), barkM, tr, true); instance(new THREE.IcosahedronGeometry(1.1, 0), oliveM, cn, true); instance(new THREE.ConeGeometry(0.6, 6, 7), std(0x23402a, 0.9, 0, { flatShading: true }), cy, true);
  const hl = []; for (let i = 0; i < 75; i++) hl.push([-90 + i * 14, 0, (i % 2 ? -1 : 1) * (60 + R(i + 50) * 20), 0, 0, 0, 1, 10 + R(i + 51) * 12, 22 + R(i + 52) * 10, 14]); instance(new THREE.IcosahedronGeometry(1, 1), std(0x2a3a2c, 1, 0, { flatShading: true }), hl);
  // far temple behind (in -x) on the horizon
  const T0 = -48; for (let k = 0; k < 8; k++) at(new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 9, 12), marM), T0, 4.5, -7 + k * 2); bx(2.4, 1, 17, marD, T0, 9.4, 0); const rf = at(new THREE.Mesh(new THREE.CylinderGeometry(0.01, 2.2, 17, 3), marD), T0, 11, 0); rf.rotation.x = Math.PI / 2; rf.scale.set(1, 1, 0.55); }
// ---------- old statues (earlier victims) ----------
const stoneM = std(0x9c978a, 0.9, 0, { flatShading: true });
const OLDPOSE = [LOOKB(0), POINTP(0), ARMSUP(0), BEATCHEST(0), SITG(0), FLEXD(0), PANICP(0.3), KNEEL];
for (let i = 0; i < 80; i++) { const g = makeGiant({ s: 1.0 + R(i + 80) * 0.15, mat: stoneM, torsoR: 0.08, legR: 0.055, armR: 0.045, head: hg => blob(hg, 0.15, 0.16, 0.15, 0, 0, 0, stoneM) }); const sd = -1;
  const x = -40 + i * 11 + R(i + 81) * 4, z = sd * (3.0 + R(i + 82) * 1.2); if (sd > 0 && Math.abs(x - 163) < 11) { g.root.visible = false; continue; } applyPose(g, OLDPOSE[i % OLDPOSE.length]); standAt(g, [x, 0.42, z], [Math.cos(R(i + 83) * 6), 0, Math.sin(R(i + 83) * 6)]); bx(0.7, 0.42, 0.7, marD, x, 0.21, z); }
// ---------- MEDUSA ----------
const skinM = std(0x6a9a5c, 0.55, 0, { flatShading: true }), hairM = std(0x2e5a26, 0.6, 0, { flatShading: true }), tailM = std(0x4e7a3e, 0.5, 0.1, { flatShading: true }), bellyM = std(0xc8c070, 0.6, 0, { flatShading: true }), goldM = std(0xd8a838, 0.35, 0.8);
const eyeM = std(0x40ff60, 0.3, 0, { emissive: 0x60ff60, emissiveIntensity: 4 });
const SNAKES = [];
const MED = makeGiant({ s: 2.5, mat: skinM, torsoR: 0.11, chestX: 0.95, chestZ: 1.25, armR: 0.05, matB: skinM, head: (hg) => {
  blob(hg, 0.16, 0.175, 0.15, 0.01, -0.01, 0, skinM); blob(hg, 0.07, 0.04, 0.12, 0.12, 0.06, 0, skinM);   // brow
  for (const z of [-0.06, 0.06]) blob(hg, 0.032, 0.022, 0.03, 0.15, 0.02, z, eyeM);
  blob(hg, 0.04, 0.02, 0.06, 0.15, -0.08, 0, std(0x3a1a1a, 0.5));   // mouth
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, b = 0.3 + 0.9 * R(i + 5); const base = [0.13 * Math.cos(a) * Math.sin(b) - 0.03, 0.13 * Math.cos(b) + 0.03, 0.13 * Math.sin(a) * Math.sin(b)];
    const ch = makeChain(7, hairM, hg); const hd = blob(hg, 0.03, 0.022, 0.024, 0, 0, 0, hairM); for (const z of [-0.012, 0.012]) blob(hd, 0.25, 0.25, 0.25, 0.6, 0.4, z / 0.03, std(0xff3020, 0.4, 0, { emissive: 0xff2010, emissiveIntensity: 2 }));
    SNAKES.push({ ch, hd, base, a, ph: R(i + 40) * 6, len: 0.22 + 0.1 * R(i + 41) }); } } });
for (const sd of ['L', 'R']) MED.legs[sd].hip.visible = false;
{ const band = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 6, 16), goldM); band.rotation.x = Math.PI / 2; band.position.y = 0.33; band.scale.z = 1.25; MED.spine.add(band); band.castShadow = true;
  for (const sd of ['L', 'R']) { const br = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.016, 6, 12), goldM); br.rotation.x = Math.PI / 2; br.position.y = -0.12; MED.arms[sd].el.add(br); } }
const TAIL = makeChain(44, tailM); const TAILB = makeChain(20, bellyM);const TFIN = 33, TREF = 33.95, TSTONE = 34.15;
const medEye = [new THREE.Vector3(), new THREE.Vector3()];
const eyeC = () => medEye[0].clone().add(medEye[1]).multiplyScalar(0.5);
const headW = c => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, 0.17, 0); c.neck.localToWorld(v); return v; };
function poseMed(x, tm, st, rear) { MED.st = st; MED.tm = tm; const reach = 0.5 + 0.5 * Math.sin(tm * 2.1);
  const p = { lean: 0.25 - 0.35 * rear + 0.06 * Math.sin(tm * 3), head: -0.15 - 0.1 * rear, py: 0, L: [0, 0, 0], R: [0, 0, 0],
    aL: [lerp(0.9, 1.6, reach) + 0.6 * rear, 0.5 + 0.3 * rear, 0.6, 0], aR: [lerp(1.4, 0.8, reach) + 0.7 * rear, 0.5 + 0.3 * rear, 0.5, 0] };
  applyPose(MED, p); const y = 0.45 + 0.1 * Math.sin(tm * 3.2) + 0.4 * rear; const zz = -0.45 + 0.25 * Math.sin(tm * 1.3);
  orient(MED, [1, 0, 0.12 * Math.cos(tm * 1.3)]); MED.root.position.set(x, y, zz); MED.root.updateMatrixWorld(true);
  const pel = new THREE.Vector3(); MED.pelvis.getWorldPosition(pel);
  setChain(TAIL, u => { const dd = u * 6.2; const yy = lerp(pel.y - 0.12, 0.27, ease(clamp(u / 0.32))); return [pel.x - 0.2 - dd, yy, pel.z + 0.6 * Math.sin(u * 7 - tm * 6) * clamp(u * 2.5)]; }, u => lerp(0.38, 0.05, Math.pow(u, 0.9)));
  setChain(TAILB, u => { const dd = u * 2.1; const yy = lerp(pel.y - 0.3, 0.29, ease(clamp(u / 0.9))); return [pel.x + 0.1 - dd, yy, pel.z + 0.6 * Math.sin(u * 2.1 / 6.2 * 7 - tm * 6) * clamp(u * 2.1 / 6.2 * 2.5)]; }, u => lerp(0.3, 0.25, u));
  for (const s of SNAKES) { const pts = []; for (let k = 0; k < 8; k++) { const u = k / 7; const w = (1 - st) * Math.sin(tm * 7 + s.ph + u * 4) * 0.06 * u; pts.push([s.base[0] - u * s.len * 0.6 + w, s.base[1] + u * s.len * (0.6 + 0.4 * Math.cos(s.a)) * 0.9, s.base[2] * (1 + u * 1.4) + w]); }
    s.ch.L.forEach((m, k) => { m.position.set(...pts[k]); m.scale.setScalar(lerp(0.028, 0.016, k / 7)); }); s.hd.position.set(...pts[7]); s.hd.lookAt(MED.headG.localToWorld(new THREE.Vector3(pts[7][0] + 1, pts[7][1] + 0.3, pts[7][2] * 2))); }
  const sc = new THREE.Color(0x9c978a); skinM.color.setHex(0x6a9a5c).lerp(sc, st); hairM.color.setHex(0x2e5a26).lerp(sc, st); tailM.color.setHex(0x4e7a3e).lerp(sc, st); bellyM.color.setHex(0xc8c070).lerp(sc, st); goldM.color.setHex(0xd8a838).lerp(sc, st); goldM.metalness = 0.8 * (1 - st);
  eyeM.emissiveIntensity = 4 * (1 - st);
  MED.headG.localToWorld(medEye[0].set(0.15, 0.02, -0.06)); MED.headG.localToWorld(medEye[1].set(0.15, 0.02, 0.06)); }
// ---------- skies per panel ----------
const mkSky = (c0, c1, c2, c3, sun) => canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c0); gr.addColorStop(0.4, c1); gr.addColorStop(0.62, c2); gr.addColorStop(0.75, c3); gr.addColorStop(1, '#2a2418'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const sg = g.createRadialGradient(w * 0.7, h * 0.64, 0, w * 0.7, h * 0.64, 150); sg.addColorStop(0, sun); sg.addColorStop(1, 'rgba(255,220,160,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 12; i++) { g.globalAlpha = 0.12 + Math.random() * 0.12; g.fillStyle = i % 2 ? c1 : c3; g.beginPath(); g.ellipse(Math.random() * w, h * (0.25 + Math.random() * 0.35), 60 + Math.random() * 50, 7, 0, 0, 7); g.fill(); } g.globalAlpha = 1; });
// ---------- panels ----------
const V = 6;
const PANELS = [
  { name: 'CURIOSITY', sub: 'Has to see everything.', col: '#3aa8ff', glow: 'rgba(70,170,255,0.65)', x0: 0, stamp: 'STONED', outT: 11.0, tS: 10.3, sky: mkSky('#0c1a30', '#2a5a8a', '#8ab0c0', '#e8d0a0', 'rgba(255,250,230,.9)'), fog: 0x7a90a0, acc: 'cap' },
  { name: 'EGO', sub: 'Thinks he can face her.', col: '#b46bff', glow: 'rgba(180,110,255,0.65)', x0: 300, stamp: 'STONED', outT: 19.6, tS: 17.5, sky: mkSky('#140c2a', '#4a2a6a', '#a07090', '#f0b090', 'rgba(255,220,200,.9)'), fog: 0x806a88, acc: 'glasses', prop: 'crown' },
  { name: 'FOCUS', sub: 'Eyes on the goal.', col: '#ff2a3d', glow: 'rgba(255,55,70,0.7)', x0: 600, stamp: '', outT: 99, tS: 99, sky: mkSky('#1a0a0c', '#5a2a1a', '#d07a40', '#f8c070', 'rgba(255,240,200,1)'), fog: 0x8a6a48, acc: 'hero', prop: 'shield' },
];
const [CUR, EGO, FOC] = PANELS;
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.08); P.ch.seed = P.x0; P.meters = t => RX(P, t) - P.x0 - 4; });
const MX0 = (P, t) => P.x0 + V * t;
function MXp(P, t) { if (t < P.tS) return MX0(P, t); const a = MX0(P, P.tS), stop = RX(P, P.tS + 1) - 2.9; if (t < P.outT) return lerp(a, stop, easeOut(prog(t, P.tS, P.outT)));
  const d = t - P.outT - 0.6; return stop + (d > 0 ? V * (d - 0.5 * Math.min(d, 1)) : 0); }
const gapP = (P, t) => { let g = t < D1 ? lerp(4.2, 5.4, ease(prog(t, 0, D1))) : 5.4 + 0.3 * Math.sin((t - D1) * 0.9); if (P === FOC && t > 27) g = lerp(5.4 + 0.3 * Math.sin(22 * 0.9), 2.4, ease(prog(t, 27, 32.78))); return g; };
function RX(P, t) { if (t < P.tS) return MX0(P, t) + gapP(P, t); const r0 = MX0(P, P.tS) + gapP(P, P.tS); const m = Math.min(t - P.tS, 0.45); return r0 + V * (m - m * m / 0.9); }
// final (FOCUS world): slow motion 33..35.3, shield reflects her gaze
const TW = t => t < TFIN ? t : t < 35.3 ? TFIN + 0.12 * (t - TFIN) : TFIN + 0.12 * (35.3 - TFIN) + (t - 35.3);
const MXf = t => MX0(FOC, TFIN) + 0.9 * easeOut(prog(t, TFIN, TREF));
const RXf = t => RX(FOC, TFIN) + V * (TW(t) - TFIN) * (t > 35.3 ? lerp(1, 1.2, prog(t, 35.3, 36)) : 1);
const RAISE = u => [lerp(0.3, -2.55, u), lerp(0.3, 0.15, u), lerp(0.4, 0.5, u), 0];
const SNAKEJOKE = ["I'M NOT RUNNING FROM A SNAKE.", 'LOOK AT ME!'];
function placeRunner(P, t) { const c = P.ch; c.root.visible = true; c.grey = 0; c.stone = 0; c.bodyCol = null; c.shadeCol = null; c.glowCol = P.glow; c.glowK = 0.45; c.acc = P.acc; c.prop = P.prop || null; c.prop2 = null; c.tag = null; c.alpha = 1; c.phoneOn = false; c.flash = 0; c.eyes = null; c.sz = 1;
  const x = t >= TFIN && P === FOC ? RXf(t) : RX(P, t), ph = x * Math.PI / 1.15, z = 0.55;
  let pose = runPose(ph, 1, P === FOC && t > 27 && t < TFIN ? prog(t, 27, 32) * 0.6 : 0); let fw = [1, 0, 0];
  if (t > P.tS) { const u = ease(prog(t, P.tS + 0.05, P.tS + 0.45)); const tt = Math.min(t, P.outT);
    const act = P === CUR ? LOOKB(tt) : BEATCHEST(tt); pose = mixPose(runPose(RX(P, P.tS) * Math.PI / 1.15, 0.6), act, u); fw = [Math.cos(Math.PI * u), 0, -Math.sin(Math.PI * u) * 0.4]; }
  if (P === FOC && t > 32.3) { const u = ease(prog(t, 32.6, 33.5)) * (1 - ease(prog(t, 35.0, 35.6))); pose.aL = RAISE(u); }
  runAt(c, x, z, pose, fw);
  if (t > P.outT) { const s = prog(t, P.outT, P.outT + 0.5); c.stone = s; c.bodyCol = mixHex('#f6f7fa', '#9c978a', s); c.shadeCol = mixHex('#d8dce3', '#7a7468', s); c.glowCol = 'rgba(0,0,0,0)'; }
  if (P === CUR) say(c, "WHAT'S BEHIND ME?", win(t, 9.4, 11.0, 0.15));
  if (P === EGO) { say(c, SNAKEJOKE[0], win(t, 17.6, 18.9, 0.15)); say(c, SNAKEJOKE[1], win(t, 18.95, 19.65, 0.1)); }
  if (P === FOC && t < TFIN) { say(c, 'EYES FORWARD.', win(t, 23.9, 26.4, 0.15)); say(c, "DON'T LOOK BACK.", win(t, 29.7, 32.6, 0.15)); }
  if (P.outT < 99 && t > P.outT - 0.35 && t < P.outT + 0.25) { const e = eyeC(), h = headW(c); fx.push(['ray', e.x, e.y, e.z, h.x, h.y, h.z, win(t, P.outT - 0.35, P.outT + 0.25, 0.08), '140,255,140', 0.04]); }
  if (t > P.outT && t < P.outT + 1.2) fx.push(['debris', x, 1.0, z, P.outT, 10, 0.25, ['#9c978a', '#7a7468', '#bab4a6']]);
  return x; }
function setSky(P) { scene.background = P.sky; scene.fog.color.setHex(P.fog); }
function PANEL_WORLD(P, t) { setSky(P); PANELS.forEach(Q => Q.ch.root.visible = false);
  poseMed(MXp(P, t), t, 0, 0); const x = placeRunner(P, t);
  const tc = Math.min(t, P.outT + 0.4); const cx = (MXp(P, tc) + RX(P, tc)) / 2 + 0.4;
  key.position.set(cx - 25, 14, 10); key.target.position.set(cx, 0, 0);
  if (t > D1 - 0.2) fx.push(['dust', MXp(P, t) - 1, 0, -0.4, Math.floor(t * 3) / 3, 0.6, '160,150,120']);
  fx.push(['motes', '#e8ffd0', '#fff0c0', 10, -12]);
  return { cp: [cx, 2.2, 9.8], look: [cx, 2.0, 0], fov: 30 }; }
const FINAL_CH = FOC.ch;
function FINAL_WORLD(t) { setSky(FOC); PANELS.forEach(Q => Q.ch.root.visible = false); const st = prog(t, TSTONE, TSTONE + 1.1); const tm = t > TSTONE ? TSTONE + 0.15 * easeOut(prog(t, TSTONE, TSTONE + 0.6)) : t;
  poseMed(MXf(t), tm, st, ease(prog(t, 32.2, TFIN + 0.4))); eyeM.emissiveIntensity = 4 * (1 - st) + 6 * pulse(t, TREF, 0.3) * (1 - st);
  const x = placeRunner(FOC, t); const c = FOC.ch; c.glowK = 0.75; c.glowCol = 'rgba(255,55,70,0.8)';
  key.position.set(x - 25, 14, 10); key.target.position.set(x, 0, 0);
  if (t > TFIN + 0.3 && t < TSTONE + 1.3) { c.root.updateMatrixWorld(true); const sh = new THREE.Vector3(); c.arms.L.hand.getWorldPosition(sh); const e = eyeC();
    fx.push(['ray', e.x, e.y, e.z, sh.x, sh.y, sh.z, win(t, TFIN + 0.35, TSTONE + 1.3, 0.12), '140,255,140', 0.05]);
    if (t > TREF) fx.push(['ray', sh.x, sh.y, sh.z, e.x, e.y + 0.02, e.z, win(t, TREF, TSTONE + 1.3, 0.08), '255,255,230', 0.07]);
    fx.push(['glow', sh.x, sh.y, sh.z, 0.9, 'rgba(220,255,230,.9)', win(t, TFIN + 0.35, TSTONE + 1.3, 0.12)]); }
  if (t > TSTONE && t < TSTONE + 1.6) fx.push(['debris', MXf(t), 2.6, -0.4, TSTONE, 30, 0.6, ['#9c978a', '#7a7468', '#bab4a6']]);
  fx.push(['motes', '#e8ffd0', '#fff0c0', 26, -12]); if (t > 35.4 && t < 37) fx.push(['speed', 0.35]);
  if (t < 35.3) { const ex = eyeC().x - 0.8; const cx = (x + ex) / 2, dist = clamp((x - ex + 1.6) / 0.476, 7, 20); return { cp: [cx + 0.2 * (t - TFIN), 2.3, 0.5 + dist - 0.4 * (t - TFIN)], look: [cx, 2.1, 0.3], fov: 46 }; }
  const u = ease(prog(t, 35.3, 36.3)); return mixCam({ cp: [x + 5.2, 1.7, 1.6], look: [x - 4, 1.9, 0.5], fov: 54 }, { cp: [x + 4.4 + 0.4 * (t - 36), 1.5, 1.0], look: [x - 5, 2.2, 0.4], fov: 50 }, u); }
SHAKE = t => 0.05 * pulse(t, TSTONE, 0.35);
window.FLASH = t => 0.5 * pulse(t, TREF, 0.2);
const CAPS3 = [[0.4, 4.75, 'RUN. MEDUSA IS COMING.', '#fff'], [5.1, 9.3, "DON'T LOOK INTO HER EYES.", '#fff'], [9.4, 12.4, 'CURIOSITY HAD TO SEE.', '#8fcaff'], [12.6, 15.2, 'CURIOSITY IS STONE.', '#8fcaff'],
  [15.3, 19.5, 'EGO WANTS TO FACE HER.', '#d3a6ff'], [19.8, 23.6, 'EGO IS STONE.', '#d3a6ff'], [23.8, 27.6, 'FOCUS NEVER TURNS AROUND.', '#ffb0b8'], [27.8, 32.75, "SHE'S RIGHT BEHIND HIM...", '#ff2a3d']];
const FINAL_PILL = 'FOCUS', FINAL_SUB = 'EYES ON THE GOAL.';
const FINAL_TEXT = [[33.4, 35.3, 'HE NEVER LOOKED BACK.', '#fff', 42, 160], [34.3, 35.3, 'SHE SAW HERSELF.', RED, 50, 218], [35.7, 39.2, "DON'T LOOK BACK.", RED, 58, 170]];
// ---------- 2D toon Medusa ----------
hideMeshes(MED.root); hideMeshes(TAIL.g); hideMeshes(TAILB.g);
function drawMedusa() { if (!MED.root.visible) return; const g = MED.st || 0; const SK = greyed('#74b45c', g), TL = greyed('#4e8c3c', g), BL = greyed('#e0d080', g), GD = greyed('#f2b632', g), HR = greyed('#2e6a2a', g);
  const eyeK = eyeM.emissiveIntensity / 4;
  toonGiant(MED, { col: SK, legs: false, armW: 0.085, hipW: 0.3, chestW: 0.27, neckW: 0.12, headR: 0.17, shadowR: 0.5,
    back: C => { const pts = chainPts(TAIL); const rr = TAIL.L.map(mm => mm.scale.x); const tl = toonChain(pts, u => rr[Math.round(u * (rr.length - 1))], TL);
      const sp = pts.map(PS), w = pts.map((p, i) => 2 * rr[i] * kAt(SP(p))); tdo(() => { octx.strokeStyle = shade(TL, 0.6); octx.lineWidth = Math.max(2, C.ol * 0.8);
        for (let i = 2; i < sp.length - 2; i += 2) { const a = sp[i - 1], b = sp[i + 1]; const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; const nx = -dy / L, ny = dx / L, ww = w[i] * 0.42; octx.beginPath(); octx.moveTo(sp[i][0] + nx * ww, sp[i][1] + ny * ww); octx.quadraticCurveTo(sp[i][0] + dx / L * ww * 0.5, sp[i][1] + dy / L * ww * 0.5, sp[i][0] - nx * ww, sp[i][1] - ny * ww); octx.stroke(); } });
      const bsp = sp.map((p, i) => [p[0], p[1] + w[i] * 0.22]); tcap(bsp.slice(0, -3), w.slice(0, -3).map(x => x * 0.42), BL, { no: true }); },
    mid: C => { const c0 = PS(C.pel.clone().lerp(C.nk, 0.62)), c1 = PS(C.nk); let dx = c1[0] - c0[0], dy = c1[1] - c0[1]; const L = Math.hypot(dx, dy) || 1; const hw = C.m(0.14); tcap([[c0[0] + dy / L * hw, c0[1] - dx / L * hw], [c0[0] - dy / L * hw, c0[1] + dx / L * hw]], C.m(0.06), GD); },
    hand: (C, sd, hd) => { const e = WPo(MED.arms[sd].el); tcap([PS(e.clone().lerp(hd, 0.3)), PS(e.clone().lerp(hd, 0.42))], C.m(0.095), GD); },
    head: C => { const { H, r, fs } = C; // snake hair
      for (const sn of SNAKES) { const pts = sn.ch.L.map(mm => MED.headG.localToWorld(mm.position.clone())); const sp = pts.map(PS); tcap(sp, u => C.m(lerp(0.065, 0.04, u)), HR); const hd = MED.headG.localToWorld(sn.hd.position.clone()); const q = PS(hd); tell(q[0], q[1], C.m(0.045), C.m(0.032), Math.atan2(sp[6][1] - sp[4][1], sp[6][0] - sp[4][0]), HR);
        tdo(() => { octx.fillStyle = g > 0.5 ? '#777' : '#ff3a2a'; octx.beginPath(); octx.arc(q[0] + C.m(0.012), q[1] - C.m(0.008), Math.max(1.5, C.m(0.011)), 0, 7); octx.fill(); }); }
      tell(H[0], H[1], r, r * 1.08, 0, SK); toonFace(C, { grey: g, eye: '#d8ff6a', glow: 'rgba(140,255,90,1)', glowK: 0.6 + 2.5 * eyeK, slit: true, fangs: true, smile: false, frown: true, open: 0.25 }); } });
  tend(3.5); }
function TOON(t, ph) { if (ph === 0) drawMedusa(); }
window.TOON = TOON;
