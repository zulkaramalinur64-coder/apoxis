// ================= CYCLOPS — 3 panels: SHOW-OFF / LOUD / HUMBLE pass the one-eyed giant. The humble one sneaks out with the sheep. 40 s =================
renderer.toneMappingExposure = 1.2; BLOOM = 0.5;
scene.fog = new THREE.FogExp2(0xa8c0c8, 0.009);
const grassT = TX(512, 512, (g, w, h) => { g.fillStyle = '#6a9a3a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16000; i++) { g.fillStyle = `hsl(${80 + Math.random() * 25},${35 + Math.random() * 25}%,${28 + Math.random() * 22}%)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 4); } }, [200, 20]);
{ const gr = new THREE.Mesh(new THREE.PlaneGeometry(2400, 160), std(0xffffff, 0.95, 0, { map: grassT })); gr.rotation.x = -Math.PI / 2; gr.position.set(800, 0, -40); gr.receiveShadow = true; scene.add(gr);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(2400, 400), std(0x2a6a9a, 0.2, 0.3)); sea.rotation.x = -Math.PI / 2; sea.position.set(800, -0.5, -320); scene.add(sea);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2.2), std(0xb89a6a, 1, 0)); path.rotation.x = -Math.PI / 2; path.position.set(800, 0.01, 0.9); path.receiveShadow = true; scene.add(path); }
const rockM = std(0x8a8478, 0.9, 0, { flatShading: true }), hillM = std(0x5a7a3a, 0.95, 0, { flatShading: true }), oliveM = std(0x6a8a4a, 0.85, 0, { flatShading: true }), barkM = std(0x5a4430, 0.9, 0, { flatShading: true });
{ const rk = [], hl = [], cl = [];
  for (let i = 0; i < 420; i++) rk.push([-60 + i * 4 + R(i) * 3, 0.1, -3 - R(i + 1) * 6, R(i + 2) * 3, R(i + 3), 0, 0.3 + R(i + 4) * 0.6, 0.6]); instance(new THREE.DodecahedronGeometry(1, 0), rockM, rk, true);
  for (let i = 0; i < 70; i++) { const x = -60 + i * 25 + R(i + 9) * 10, z = -110 - R(i + 10) * 40, s = 14 + R(i + 11) * 14; hl.push([x * 1.5, -s * 0.6, z, 0, R(i + 12) * 3, 0, s, 1, 1.8, 1]); } instance(new THREE.DodecahedronGeometry(1, 1), hillM, hl, true);
  for (let i = 0; i < 60; i++) { const x = -40 + i * 28 + R(i + 30) * 8, z = -16 - R(i + 31) * 6; cl.push([x, 0.6, z - 6, 0, R(i + 32) * 3, 0, 1.6, 0.7, 1.3]); } instance(new THREE.DodecahedronGeometry(1, 0), rockM, cl, true);
  for (let i = 0; i < 90; i++) { const x = -40 + i * 18 + R(i + 20) * 8, z = -7 - R(i + 21) * 7; cylBetween([x, 0, z], [x + 0.3, 1.8, z], 0.16, 0.1, barkM); instance(new THREE.IcosahedronGeometry(1, 0), oliveM, [[x + 0.3, 2.3, z, 0, 0, 0, 1.3, 0.8, 1.2]], true); } }
const hemi = new THREE.HemisphereLight(0xe0f0ff, 0x506040, 1.2); scene.add(hemi);
const key = new THREE.DirectionalLight(0xfff0d8, 2.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -16, right: 16, top: 14, bottom: -12, near: 0.5, far: 90 }); key.shadow.bias = -0.0005; scene.add(key, key.target);
const mkSky = (c0, c1, c2, sun, mx = 0.3, my = 0.25, mr = 34) => canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c0); gr.addColorStop(0.55, c1); gr.addColorStop(0.7, c2); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const sg = g.createRadialGradient(w * mx, h * my, 0, w * mx, h * my, mr * 4); sg.addColorStop(0, sun); sg.addColorStop(0.25, sun.replace(/[\d.]+\)$/, '.35)')); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, h); g.fillStyle = sun; g.beginPath(); g.arc(w * mx, h * my, mr, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 6; i++) { const x = Math.random() * w, y = h * (0.1 + Math.random() * 0.35); for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + k * 14, y + Math.sin(k) * 4, 22, 9, 0, 0, 7); g.fill(); } } });
// ---------- panels ----------
const V = 5.4, TFIN = 33;
const PANELS = [
  { name: 'SHOW-OFF', sub: 'Needs everyone to see.', col: '#3aa8ff', glow: 'rgba(70,170,255,0.65)', x0: 0, stamp: 'SQUASHED', outT: 11.0, arr: 8.6, sky: mkSky('#5a9ae8', '#8ac0f0', '#d8ecf8', 'rgba(255,255,235,1)'), fog: 0xb0c8d8, acc: 'glasses' },
  { name: 'LOUD', sub: 'Talks the loudest.', col: '#b46bff', glow: 'rgba(180,110,255,0.65)', x0: 500, stamp: 'GRABBED', outT: 19.6, arr: 16.4, sky: mkSky('#8a6ac8', '#d0a0d8', '#f0d0d8', 'rgba(255,230,240,1)', 0.72, 0.3), fog: 0xb8a0c0, acc: null },
  { name: 'HUMBLE', sub: 'Quiet. Keeps moving.', col: '#ff2a3d', glow: 'rgba(255,55,70,0.7)', x0: 1000, stamp: '', outT: 99, arr: 22.6, sky: mkSky('#7a3048', '#f0a07a', '#f8d0a0', 'rgba(255,240,200,1)', 0.75, 0.4, 46), fog: 0xd8a090, acc: 'hero' },
];
const [SHO, LOU, HUM] = PANELS;
const SNK = 0.55;
function RX(P, t) { const ta = P.arr; if (t < ta) return P.x0 + V * t; const r0 = P.x0 + V * ta; const m = Math.min(t - ta, 0.5); let x = r0 + V * (m - m * m / 1.0); if (P === HUM && t > ta + 0.5) x += SNK * Math.min(t - ta - 0.5, TFIN - ta - 0.5); return x; }
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.08); P.ch.seed = P.x0; P.meters = t => Math.round(RX(P, Math.min(t, P.outT)) - P.x0); P.XR = P.x0 + V * P.arr + 1.35; });
SHO.XC = SHO.XR + 6.0; LOU.XC = LOU.XR + 5.4; HUM.XC = HUM.XR + 6.6;
const RZ = 0.9, CZ = -1.0, CS = 3.4;
// ---------- cyclops ----------
const skM = std(0xc99a70, 0.8, 0, { flatShading: true });
const CY = makeGiant({ s: CS, mat: skM, torsoR: 0.15, chestX: 1.2, chestZ: 1.4, legR: 0.09, armR: 0.08 }); hideMeshes(CY.root);
const CYS = { eyeA: 0, angry: 0, lookY: 0, open: 0, P: null };
const BOU = { on: false, p: [0, 0, 0], r: 0.75, rot: 0 };
function poseCyc(P, t) { let x = P.XC, fw = [-1, 0, 0.25 * Math.sin(t * 0.9)], p = breathe({ ...STAND, lean: 0.12, head: -0.05, L: [0.1, 0, 0.12], R: [-0.1, 0, 0.12], aL: [0.15, 0.25, 0.3, 0], aR: [0.15, 0.25, 0.3, 0] }, t);
  Object.assign(CYS, { eyeA: 0, angry: 0, lookY: 0, open: 0.1 }); BOU.on = false;
  if (P === SHO) { const pick = prog(t, 9.8, 10.3), u = prog(t, 10.35, 10.6); CYS.angry = prog(t, 9.4, 9.8); CYS.eyeA = win(t, 9.3, 10.6, 0.2); fw = [-1, 0, 0.25 * Math.sin(t * 0.9) * (1 - CYS.angry)];
    if (pick > 0) { p = mixPose(p, u > 0 ? THROW(ease(u)) : THROW(0), ease(pick)); p.lean += 0.1; }
    if (t >= 9.8 && t < 10.6) { BOU.on = true; const h = WPo(CY.arms.R.hand); BOU.p = null; BOU.hand = true; }
    else if (t >= 10.6) { const f = Math.min(1, (t - 10.6) / 0.4); const p0 = [x - 1.2, 4.3, CZ], p1 = [SHO.XR, BOU.r * 0.85, RZ]; BOU.on = true; BOU.hand = false; BOU.p = [lerp(p0[0], p1[0], f), lerp(p0[1], p1[1], f) + 2.2 * Math.sin(Math.PI * f), lerp(p0[2], p1[2], f)]; BOU.rot = f * 6; }
    CYS.open = Math.max(CYS.open, win(t, 10.3, 11.4, 0.1)); }
  if (P === LOU) { CYS.angry = prog(t, 17.8, 18.3); CYS.eyeA = win(t, 17.8, 20.6, 0.2); const w = prog(t, 18.4, 19.2); x = P.XC - 3.3 * ease(w); fw = [-1, 0, 0.25 * Math.sin(t * 0.9) * (1 - CYS.angry)];
    if (w > 0 && w < 1) p = { ...walkPose(x * Math.PI / 1.1), lean: 0.25 };
    const r = prog(t, 19.15, 19.55), lift = prog(t, 19.65, 20.4); if (r > 0) p = mixPose(p, { lean: 0.55 - 0.5 * lift, head: 0.35 - 0.5 * lift, py: -0.05, L: [0.5, -0.4, 0.12], R: [-0.2, -0.1, 0.12], aL: [0.3, 0.3, 0.5, 0], aR: [lerp(1.0, 2.3, lift), 0.15, lerp(0.1, 0.6, lift), 0] }, ease(r));
    CYS.open = Math.max(CYS.open, win(t, 17.9, 18.6, 0.1) * 0.7, lift * 0.9); }
  if (P === HUM) { const sus = prog(t, 27.4, 28.2), stoop = ease(prog(t, 30.6, 32.4)) * (1 - ease(prog(t, 34.6, 35.4))); CYS.eyeA = Math.max(sus * 0.6, stoop); CYS.angry = sus * (1 - prog(t, 34.2, 34.6));
    fw = [-1, 0, 0.35 * Math.sin(t * 1.3) * (1 - stoop)]; p = mixPose(p, { lean: 0.85, head: 0.55, py: -0.12, L: [0.6, -0.9, 0.14], R: [0.3, -0.6, 0.14], aL: [0.7, 0.4, 0.5, 0], aR: [0.7, 0.4, 0.5, 0] }, stoop);
    const turn = ease(prog(t, 35.2, 36.0)); if (turn > 0) { fw = [lerp(-1, 0.2, turn), 0, lerp(0, -1, turn)]; p = mixPose(p, { ...STAND, lean: 0.05, head: -0.1, aR: [2.6, 0.6, 2.2, 0], aL: [0.15, 0.25, 0.3, 0] }, turn); }
    CYS.open = Math.max(CYS.open, win(t, 27.6, 28.6, 0.15) * 0.6, win(t, 34.1, 35.2, 0.15) * 0.5); }
  CYS.P = P; applyPose(CY, p); orient(CY, fw); CY.root.position.set(x, 0, CZ); CY.root.visible = true; CY.root.updateMatrixWorld(true);
  if (BOU.on && BOU.hand) { const h = WPo(CY.arms.R.hand); BOU.p = [h.x, h.y + BOU.r * 0.6, h.z]; }
  if (P === SHO && t >= 11.0) { BOU.on = true; BOU.hand = false; BOU.p = [SHO.XR, BOU.r * 0.85, RZ]; BOU.rot = 6; } }
const cyHead = () => WPo(CY.headG);
// ---------- sheep ----------
const SHP = [[-1.7, 0.1, 0], [0.15, 1.75, 1], [1.0, 0.0, 2], [2.0, 1.4, 3], [-2.8, 1.5, 4], [3.1, 0.2, 5]];
let SHEEP = [];
function setSheep(P, t) { SHEEP = []; if (P !== HUM) return; const walk = t > HUM.arr + 0.3; const cx = walk ? RX(HUM, t) : HUM.XR;
  for (const [dx, z, i] of SHP) { let x = cx + dx; if (t > 35.2) x = RX(HUM, 35.2) + dx + 1.1 * (t - 35.2) * (i === 1 ? 1 : 0.8); SHEEP.push({ x, z, ph: (walk ? x * 5 : 0) + i, d: 1, graze: walk ? 0 : 0.5 + 0.5 * Math.sin(t * 2 + i), i }); } }
function drawSheep(front) { for (const s of SHEEP) { if ((s.z > RZ + 0.2) !== front) continue; const q = scrW(s.x, 0.55, s.z); if (q.z > 1) continue; const k = kAt(q); const W0 = '#f4f0e6', SH = '#d8d2c2', BK = '#1e1c1c';
    for (const lx of [-0.22, 0.22]) for (const dz of [0, 1]) { const a = scrW(s.x + lx + (dz ? 0.05 : 0), 0.35, s.z), sw = Math.sin(s.ph + lx * 9 + dz * 3) * 0.08; const b = scrW(s.x + lx + sw, 0.02, s.z); tcap([[a.x, a.y], [b.x, b.y]], 0.06 * k, BK); }
    const bob = Math.abs(Math.sin(s.ph)) * 0.03; for (const [ox, oy, rr] of [[-0.25, 0.05, 0.2], [0, 0.12, 0.23], [0.22, 0.05, 0.2], [-0.12, -0.08, 0.19], [0.12, -0.08, 0.19]]) { const c = scrW(s.x + ox, 0.55 + oy + bob, s.z); tell(c.x, c.y, rr * k, rr * k * 0.9, 0, oy > 0.1 ? W0 : SH); }
    const hd = scrW(s.x + 0.42, 0.62 - 0.25 * s.graze + bob, s.z); tell(hd.x, hd.y, 0.12 * k, 0.15 * k, -0.4, BK); tell(hd.x - 0.08 * k, hd.y - 0.08 * k, 0.07 * k, 0.04 * k, 0.6, BK);
    tdo(() => { octx.fillStyle = '#fff'; octx.beginPath(); octx.arc(hd.x + 0.04 * k, hd.y - 0.03 * k, 0.03 * k, 0, 7); octx.fill(); }); } tend(3); }
// ---------- runners ----------
const CUPP = t => ({ lean: -0.15, head: -0.3, L: [0.25, -0.1, 0.16], R: [-0.15, 0, 0.16], aL: [2.4, 0.5, 2.2 + 0.1 * Math.sin(t * 20), 0], aR: [2.4, 0.5, 2.2 + 0.1 * Math.sin(t * 20 + 1), 0] });
const crouch = p => ({ ...p, lean: 0.75, py: -0.16, head: -0.55, L: [p.L[0] + 0.55, p.L[1] - 0.8, 0.12], R: [p.R[0] + 0.55, p.R[1] - 0.8, 0.12], aL: [0.6, 0.2, 0.8, 0], aR: [0.6, 0.2, 0.8, 0] });
function placeRunner(P, t) { const c = P.ch; c.root.visible = true; c.grey = 0; c.bodyCol = null; c.shadeCol = null; c.olCol = null; c.glowCol = P.glow; c.glowK = 0.45; c.acc = P.acc; c.prop = null; c.prop2 = null; c.alpha = 1; c.clipY = null; c.eyes = null;
  let x = RX(P, t), pose = runPose(x * Math.PI / 1.15, 1); const u = ease(prog(t, P.arr, P.arr + 0.5)); c.grey = prog(t, P.outT - 0.1, P.outT + 0.4);
  if (P === SHO) { if (t > P.arr) pose = mixPose(pose, t < 9.6 ? FLEXD(t) : { ...PHONE(0), lean: -0.1, head: -0.2, L: [0.1, 0, 0.14], R: [-0.1, 0, 0.14] }, u);
    if (t > 10.9) { c.root.visible = false; return x; }
    say(c, 'LOOK AT MY GOLD!', win(t, 8.8, 9.6, 0.1)); say(c, 'SELFIE TIME!', win(t, 9.7, 10.6, 0.1));
    if (t > 8.8 && t < 10.9) fx2.push(['glow', x + 0.05, 1.32, RZ + 0.1, 0.35 + 0.15 * Math.abs(Math.sin(t * 9)), 'rgba(255,210,60,0.9)', 1]);
    for (const tf of [9.85, 10.15, 10.45]) if (t > tf && t < tf + 0.15) fx2.push(['glow', x + 0.35, 1.55, RZ + 0.2, 1.6, 'rgba(255,255,255,1)', 1 - (t - tf) / 0.15]); }
  if (P === LOU) { if (t > P.arr) pose = mixPose(pose, CUPP(t), u); say(c, 'HEY! BIG GUY!', win(t, 16.6, 17.6, 0.1)); say(c, 'OVER HERE!!! WOOO!', win(t, 17.7, 18.9, 0.1)); if (t > 16.6 && t < 19.5) fx.push(['notes', x, 1.8, RZ, 1, '#e0b0ff', 5]);
    if (t > 19.55) { const h = WPo(CY.arms.R.hand); pelAt(c, [h.x + 0.05, h.y - 0.45, h.z + 0.1], mixPose(FLAIL_P, PANICP(t), 0.4), [1, 0, 0]); say(c, 'PUT ME DOWN!', win(t, 19.9, 21.4, 0.1)); return x; } }
  if (P === HUM) { if (t > P.arr) { const s = crouch(walkPose(x * 7)); pose = mixPose(pose, t > P.arr + 0.4 && t < TFIN ? s : (t >= TFIN && t < 35.2 ? crouch(STAND) : s), u); }
    if (t >= TFIN) { if (t < 35.2) pose = crouch({ ...STAND, L: [0.1, 0, 0.12], R: [-0.1, 0, 0.12] }); else { const w = ease(prog(t, 35.2, 35.8)); x = RX(HUM, 35.2) + 1.1 * (t - 35.2); pose = mixPose(crouch(walkPose(x * 4.2)), walkPose(x * 4.2), w); c.glowK = 0.75; c.glowCol = 'rgba(255,55,70,0.85)'; } }
    say(c, 'BAA.', win(t, 28.7, 29.8, 0.12) + win(t, 33.3, 34.0, 0.1)); }
  runAt(c, x, RZ, pose, [1, 0, 0], 0.02); return x; }
function cycTalk(P, t) { const C = { root: { visible: true }, neck: CY.neck };
  if (P === SHO) say(C, 'SHINY...', win(t, 9.3, 10.2, 0.1), '#ffe0b0');
  if (P === LOU) { say(C, 'WHO YELLS AT ME?!', win(t, 17.9, 18.8, 0.1), '#ffc0b0'); say(C, 'GOT YOU.', win(t, 19.6, 20.6, 0.1), '#ffc0b0'); }
  if (P === HUM) { say(C, 'I SMELL A HUMAN...', win(t, 27.5, 28.6, 0.12), '#ffc0b0'); say(C, 'HMMM...', win(t, 31.0, 32.75, 0.12), '#ffc0b0'); say(C, '...JUST SHEEP.', win(t, 34.0, 35.2, 0.12), '#ffe0b0'); } }
function setScene(P) { scene.background = P.sky; scene.fog.color.setHex(P.fog); PANELS.forEach(Q => Q.ch.root.visible = false); }
function PANEL_WORLD(P, t) { setScene(P); poseCyc(P, t); setSheep(P, t); const x = placeRunner(P, t); cycTalk(P, t);
  const cx = Math.min(RX(P, Math.min(t, P.outT + 0.6)) + 2.4, P.XC - 2.8); key.position.set(cx - 10, 18, 14); key.target.position.set(cx, 0, 0);
  if (P === SHO && t > 10.98 && t < 12.6) { fx.push(['dust', SHO.XR, 0.3, RZ, 11.0, 1.6, '150,140,120']); fx2.push(['debris', SHO.XR, 0.5, RZ, 11.0, 24, 1.2, ['#8a8478', '#6a655c', '#b0a898']]); }
  return { cp: [cx, 2.5, 11.0], look: [cx, 2.3, 0], fov: 34 }; }
const FINAL_CH = HUM.ch;
function FINAL_WORLD(t) { setScene(HUM); poseCyc(HUM, t); setSheep(HUM, t); const x = placeRunner(HUM, t); cycTalk(HUM, t); key.position.set(x - 10, 18, 14); key.target.position.set(x, 0, 0); HUM.ch.glowK = Math.max(HUM.ch.glowK, 0.6);
  fx.push(['motes', '#ffe0c0', '#fff0d0', 16, -8]);
  const C0 = { cp: [x - 0.8, 1.4, 10.5], look: [x + 0.2, 2.7, -1], fov: 52 }; if (t < 35.2) return C0;
  const u = ease(prog(t, 35.2, 36.2)); return mixCam(C0, { cp: [x + 0.2, 1.8, 9.4], look: [x + 1.4, 2.1, 0], fov: 50 }, u); }
// ---------- 2D toon cyclops ----------
function drawCyc(t) { if (!CY.root.visible) return; const SK = '#d6a47a', FU = '#6a4a2c', DK = '#3a2a1c';
  toonGiant(CY, { col: SK, legCol: FU, armW: 0.11, legW: 0.15, hipW: 0.32, chestW: 0.4, neckW: 0.2, headR: 0.17, footL: 0.1, footCol: DK, shadowR: 0.6,
    mid: C => { const pl = PS(WPo(CY.pelvis)); const r = C.m(0.2); tdo(() => {}); tpoly([[pl[0] - r * 1.1, pl[1] - r * 0.4], [pl[0] + r * 1.1, pl[1] - r * 0.4], [pl[0] + r * 1.0, pl[1] + r * 0.7], [pl[0] + r * 0.4, pl[1] + r * 0.5], [pl[0], pl[1] + r * 0.8], [pl[0] - r * 0.5, pl[1] + r * 0.5], [pl[0] - r * 1.0, pl[1] + r * 0.7]], FU); },
    head: C => { const { r, H } = C; const fs = C.fs; tell(H[0] - fs * r * 0.9, H[1] + r * 0.05, r * 0.22, r * 0.3, 0, SK); tell(H[0], H[1], r * 1.05, r * 1.08, 0, SK);
      const ex = H[0] + fs * r * 0.32, ey = H[1] - r * 0.15, er = r * (0.42 + 0.06 * CYS.eyeA); tell(ex, ey, er, er * 0.92, 0, '#fff');
      tdo(() => { const P = CYS.P; let tx = -1, ty = 0.2; const px = ex + fs * er * 0.35 * Math.abs(tx) + er * 0.1 * Math.sin(t * 0.9) * (1 - CYS.eyeA), py = ey + er * 0.25 * (CYS.eyeA > 0.5 ? 0.6 : 0.2);
        octx.fillStyle = CYS.eyeA > 0.3 ? '#c81e1e' : '#7a4a1a'; octx.beginPath(); octx.arc(px, py, er * 0.5, 0, 7); octx.fill(); octx.fillStyle = '#100808'; octx.beginPath(); octx.arc(px, py, er * (0.24 - 0.08 * CYS.eyeA), 0, 7); octx.fill(); octx.fillStyle = '#fff'; octx.beginPath(); octx.arc(px - er * 0.15, py - er * 0.18, er * 0.1, 0, 7); octx.fill();
        if (CYS.eyeA > 0.05) { const gr = octx.createRadialGradient(px, py, 0, px, py, er * 2.2); gr.addColorStop(0, `rgba(255,40,30,${0.5 * CYS.eyeA})`); gr.addColorStop(1, 'rgba(255,40,30,0)'); octx.save(); octx.globalCompositeOperation = 'lighter'; octx.fillStyle = gr; octx.fillRect(px - er * 2.2, py - er * 2.2, er * 4.4, er * 4.4); octx.restore(); }
        octx.strokeStyle = TOL; octx.lineWidth = r * 0.07; octx.beginPath(); octx.arc(ex, ey, er, 0, 7); octx.stroke();
        octx.lineWidth = r * 0.16; octx.lineCap = 'round'; const a = CYS.angry; octx.beginPath(); octx.moveTo(ex - er * 1.05, ey - er * (1.05 + 0.25 * a)); octx.quadraticCurveTo(ex, ey - er * (1.45 - 0.5 * a), ex + er * 1.05, ey - er * (1.05 + 0.25 * a)); octx.stroke();
        const mx = H[0] + fs * r * 0.3, my = H[1] + r * 0.6, mw = r * 0.45, mo = r * 0.5 * CYS.open; octx.fillStyle = '#3a0c0c'; octx.beginPath(); octx.ellipse(mx, my, mw, Math.max(r * 0.05, mo), 0, 0, 7); octx.fill(); octx.lineWidth = r * 0.06; octx.stroke();
        octx.fillStyle = '#f4ecd8'; for (const s of [-1, 1]) { octx.beginPath(); octx.moveTo(mx + s * mw * 0.5 - r * 0.08, my - Math.max(r * 0.04, mo) * 0.9); octx.lineTo(mx + s * mw * 0.5 + r * 0.08, my - Math.max(r * 0.04, mo) * 0.9); octx.lineTo(mx + s * mw * 0.5, my - Math.max(r * 0.04, mo) * 0.9 + r * 0.16); octx.fill(); }
        octx.strokeStyle = DK; octx.lineWidth = r * 0.08; octx.beginPath(); octx.moveTo(H[0] - r * 0.1, H[1] - r * 1.02); octx.quadraticCurveTo(H[0] + r * 0.05, H[1] - r * 1.35, H[0] + r * 0.2, H[1] - r * 1.15); octx.stroke(); });
      if (CYS.P === HUM && t > 35.3) tdo(() => { octx.fillStyle = '#fff'; octx.font = `900 ${r * 0.9}px Inter`; octx.fillText('?', H[0] + r * 1.1, H[1] - r * 1.2 - 6 * Math.sin(t * 4)); }); } });
  tend(3.5); }
function drawBoulder() { if (!BOU.on) return; const q = scrW(...BOU.p); if (q.z > 1) return; const k = kAt(q), r = BOU.r * k; const pts = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + BOU.rot; const rr = r * (0.88 + 0.12 * Math.sin(i * 2.3)); pts.push([q.x + Math.cos(a) * rr, q.y + Math.sin(a) * rr * 0.92]); }
  tpoly(pts, '#8a8478'); tdo(() => { octx.strokeStyle = '#4a463e'; octx.lineWidth = r * 0.06; octx.beginPath(); octx.moveTo(q.x - r * 0.4, q.y - r * 0.2); octx.lineTo(q.x, q.y + r * 0.1); octx.lineTo(q.x + r * 0.2, q.y + r * 0.5); octx.stroke(); octx.fillStyle = 'rgba(255,255,255,.25)'; octx.beginPath(); octx.ellipse(q.x - r * 0.35, q.y - r * 0.4, r * 0.25, r * 0.15, -0.5, 0, 7); octx.fill(); }); tend(3.5); }
function TOON(t, ph, P) { if (ph === 0) { drawSheep(false); drawCyc(t); if (!(BOU.on && BOU.hand)) { if (t >= 11.0 && CYS.P === SHO) drawBoulder(); } if (BOU.on && BOU.hand) drawBoulder(); } else { drawSheep(true); if (CYS.P === SHO && BOU.on && !BOU.hand && t < 11.0) drawBoulder(); } }
window.TOON = TOON;
SHAKE = t => 0.07 * pulse(t, 11.0, 0.25) + 0.02 * win(t, 18.4, 19.2, 0.1);
const CAPS3 = [[0.4, 4.75, 'THE ISLAND OF THE CYCLOPS.', '#fff'], [5.1, 7.5, 'HE SEES WHAT SHINES. HEARS WHAT\'S LOUD.', '#ffe0b0'], [7.6, 12.4, 'SHOW-OFF NEEDED AN AUDIENCE...', '#8fcaff'], [12.6, 15.4, '...HE GOT ONE.', '#8fcaff'],
  [15.6, 19.8, 'LOUD MADE SURE HE WAS HEARD.', '#d3a6ff'], [20.0, 23.3, 'HE WAS.', '#d3a6ff'], [23.5, 27.6, 'HUMBLE JUST KEPT WALKING.', '#ffb0b8'], [27.8, 32.75, 'THE GIANT IS LOOKING RIGHT AT HIM...', '#ff2a3d']];
const FINAL_PILL = 'HUMBLE', FINAL_SUB = 'QUIET. KEEPS MOVING.';
const FINAL_TEXT = [[33.4, 35.0, 'HE DIDN\'T NEED TO BE SEEN.', '#fff', 40, 160], [35.3, 39.2, 'STAY HUMBLE. KEEP MOVING.', RED, 52, 170]];
