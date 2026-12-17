// ================= THE ELEVATOR — LUCK takes the lift, TALENT sprints, DISCIPLINE walks. One continuous shot, 22 s =================
renderer.toneMappingExposure = 1.2; const BLOOMK = 0.55; camera.far = 400; camera.updateProjectionMatrix();
const FLH = 2.0, NFL = 10, SX0 = -0.55, SX1 = 2.25, TOPY = NFL * FLH;
const SHX = -2.5;                         // elevator shaft centre x
scene.background = new THREE.Color(0x05060a); scene.fog = new THREE.FogExp2(0x07080d, 0.012);
// ---------- textures ----------
const concT = TX(512, 512, (g, w, h) => { g.fillStyle = '#2a2b30'; g.fillRect(0, 0, w, h); speck(g, w, h, 26000, 0.22); cracks(g, w, h, 6, 'rgba(0,0,0,.35)'); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, h - 6, w, 6); }, [4, 10]);
const stepT = TX(256, 256, (g, w, h) => { g.fillStyle = '#4a4b52'; g.fillRect(0, 0, w, h); speck(g, w, h, 6000, 0.25); }, [1, 1]);
const backM = std(0xffffff, 0.92, 0, { map: concT }), stepM = std(0xffffff, 0.8, 0, { map: stepT }), darkM = std(0x15161b, 0.85, 0.2);
const steelM = MET(0x6a6e78, 0.35, 0.85), ledM = EM(0xff2a3d, 2.2), lampM = EM(0xfff0d8, 2.6);
// ---------- building ----------
{ const bw = new THREE.Mesh(new THREE.PlaneGeometry(9.4, TOPY + 0.2), backM); bw.position.set(-0.3, TOPY / 2, -1.05); bw.receiveShadow = true; scene.add(bw);
  const sw = new THREE.Mesh(new THREE.PlaneGeometry(2.6, TOPY + 2), darkM); sw.position.set(SHX, TOPY / 2 + 0.5, -1.0); scene.add(sw);
  for (const x of [-4.05, SX1 + 0.95]) bx(0.5, TOPY + 0.6, 2.4, darkM, x, TOPY / 2 + 0.3, 0);   // side columns
  bx(9.0, 0.4, 2.4, stepM, -0.3, -0.2, 0);                                                 // lobby floor
  bx(9.0, 0.4, 2.4, stepM, -0.3, TOPY - 0.2, 0);                                           // roof slab
  for (let f = 1; f < NFL; f++) bx(0.32, 0.3, 2.2, darkM, -1.25, f * FLH - 0.15, 0);        // shaft/stair separators
  for (let f = 1; f <= NFL; f++) { const y = f * FLH; bx(9.0, 0.06, 0.06, darkM, -0.3, y + 1.85, -0.98); }
  // stair flights + landings
  for (let f = 0; f < NFL; f++) { const dir = f % 2 === 0 ? 1 : -1, xa = dir > 0 ? SX0 : SX1, n = 8, run = SX1 - SX0;
    for (let k = 0; k < n; k++) { const x = xa + dir * (k + 0.5) * run / n, y0 = f * FLH, ytop = y0 + (k + 1) * FLH / n; const hgt = Math.min(ytop - y0 + 0.01, 0.6) + 0.02;
      bx(run / n + 0.01, hgt, 1.5, stepM, x, ytop - hgt / 2, 0).castShadow = true; const e = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 1.5), ledM); e.position.set(x - dir * run / n / 2, ytop, 0.0); scene.add(e); }
    const p0 = [xa, f * FLH - 0.3, 0], p1 = [xa + dir * run, (f + 1) * FLH - 0.3, 0]; const ln = Math.hypot(run, FLH); const sl = new THREE.Mesh(new THREE.BoxGeometry(ln, 0.25, 1.5), stepM); sl.position.set((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, 0); sl.rotation.z = Math.atan2(FLH, dir * run); scene.add(sl);
    if (f > 0) for (const [x0, x1] of [[-1.1, SX0], [SX1, SX1 + 0.7]]) bx(x1 - x0, 0.3, 1.6, stepM, (x0 + x1) / 2, f * FLH - 0.15, 0); }
  // floor numbers on the back wall
  for (let f = 0; f < NFL; f++) { const n = f + 1, even = f % 2 === 0; const tx = canvasTex(256, 256, (g, w, h) => { g.font = '900 190px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,.92)'; g.fillText(String(n), w / 2, h / 2 + 10); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false, opacity: 0.85 })); m.position.set(even ? SX0 + 0.35 : SX1 - 0.35, f * FLH + 1.35, -1.0); scene.add(m);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 0.12), lampM); lamp.position.set(1.2, (f + 1) * FLH - 0.33, -0.7); scene.add(lamp); }
  // elevator shaft rails + machine
  for (const x of [SHX - 1.05, SHX + 1.05]) for (const z of [-0.85, 0.85]) bx(0.08, TOPY + 1.6, 0.08, steelM, x, (TOPY + 1.6) / 2, z);
  bx(2.4, 0.5, 1.9, darkM, SHX, TOPY + 1.8, 0); }
const PUL = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.25, 20), steelM); PUL.rotation.x = Math.PI / 2; PUL.position.set(SHX, TOPY + 1.25, 0.2); scene.add(PUL);
// parapet + city (seen from the roof)
{ bx(9.0, 0.7, 0.15, darkM, -0.3, TOPY + 0.35, -1.05);
  const wt = TX(128, 256, (g, w, h) => { g.fillStyle = '#0c0d12'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) { const r = Math.random(); g.fillStyle = r < 0.22 ? '#ffd79a' : r < 0.28 ? '#8ab8ff' : '#111218'; g.fillRect(6 + x * 20, 6 + y * 15, 12, 9); } }, [1, 1]);
  const cm = std(0xffffff, 0.9, 0, { map: wt, emissive: 0xffffff, emissiveMap: wt, emissiveIntensity: 1.1 });
  for (let i = 0; i < 70; i++) { const x = -90 + 180 * rnd(i), z = -30 - 110 * rnd(i + 5), h = 6 + 26 * rnd(i + 9), w = 5 + 7 * rnd(i + 2); const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), cm); m.position.set(x, h / 2 - 2, z); scene.add(m); } }
const skyT = canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#020308'); gr.addColorStop(0.55, '#0b1022'); gr.addColorStop(0.78, '#2a1a2e'); gr.addColorStop(1, '#06060a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.6})`; g.fillRect(Math.random() * w, Math.random() * h * 0.5, 1, 1); } });
scene.background = skyT;
// ---------- the elevator cabin ----------
const CAB = new THREE.Group(); scene.add(CAB);
const glassM = new THREE.MeshStandardMaterial({ color: 0x9ec8ff, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.2, depthWrite: false, side: THREE.DoubleSide });
{ const W2 = 1.9, H2 = 2.15, D2c = 1.5; const fl = new THREE.Mesh(new THREE.BoxGeometry(W2, 0.12, D2c), steelM); fl.position.y = -0.06; CAB.add(fl); const rf = new THREE.Mesh(new THREE.BoxGeometry(W2, 0.14, D2c), steelM); rf.position.y = H2; CAB.add(rf);
  for (const x of [-W2 / 2, W2 / 2]) for (const z of [-D2c / 2, D2c / 2]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.07, H2, 0.07), steelM); p.position.set(x, H2 / 2, z); CAB.add(p); }
  for (const [w, x, z, ry] of [[W2, 0, D2c / 2, 0], [W2, 0, -D2c / 2, 0], [D2c, -W2 / 2, 0, Math.PI / 2], [D2c, W2 / 2, 0, Math.PI / 2]]) { const g = new THREE.Mesh(new THREE.PlaneGeometry(w, H2), glassM); g.position.set(x, H2 / 2, z); g.rotation.y = ry; CAB.add(g); }
  const cl = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.04, 0.5), lampM); cl.position.y = H2 - 0.05; CAB.add(cl); }
const dispCv = document.createElement('canvas'); dispCv.width = 256; dispCv.height = 128; const dg = dispCv.getContext('2d'); const dispTex = new THREE.CanvasTexture(dispCv); dispTex.colorSpace = THREE.SRGBColorSpace;
const DISP = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshBasicMaterial({ map: dispTex, toneMapped: false })); DISP.position.set(0, 2.5, 0.76); CAB.add(DISP);
const cabL = new THREE.PointLight(0xffe2b0, 14, 6, 1.6); cabL.position.set(0, 1.9, 0.3); CAB.add(cabL);
const CABLE = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 6), steelM); scene.add(CABLE); const CABLE2 = CABLE.clone(); scene.add(CABLE2);
function cableSeg(m, a, b) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); m.position.copy(A).add(B).multiplyScalar(0.5); m.scale.set(1, Math.max(0.01, A.distanceTo(B)), 1); m.quaternion.setFromUnitVectors(UPV, B.clone().sub(A).normalize()); }
const SNAP = 9.0, CRASH = 10.1;
function cabY(t) { if (t < 1.5) return 0; if (t < 5.5) return 18 * ease(prog(t, 1.5, 5.5)); if (t < 8.5) return 18; if (t < SNAP) return 18 - 0.25 * easeOut(prog(t, 8.5, 8.62)); if (t < CRASH) { const u = (t - SNAP) / (CRASH - SNAP); return 17.75 * (1 - u * u); } return 0; }
function placeCab(t) { const y = cabY(t), cr = t >= CRASH; CAB.position.set(SHX, y + (cr ? 0 : 0.0), 0); CAB.scale.set(1, cr ? 0.62 : 1, 1); CAB.rotation.z = cr ? 0.09 : 0.004 * Math.sin(t * 30) * (t > 8.5 && t < SNAP ? 4 : 0);
  cabL.intensity = cr ? (Math.sin(t * 37) > 0.3 ? 5 : 0.5) : (t > SNAP ? 14 * (0.5 + 0.5 * Math.sign(Math.sin(t * 50))) : 14);
  const top = [SHX, y + (cr ? 1.35 : 2.2), 0.2], pul = [SHX, TOPY + 0.85, 0.2];
  if (t < SNAP) { cableSeg(CABLE, top, pul); CABLE2.visible = false; }
  else { const sw = Math.sin(t * 7) * 0.4 * Math.exp(-(t - SNAP) * 0.6); cableSeg(CABLE, pul, [SHX + sw, TOPY - 3.5, 0.2]); CABLE2.visible = true; const w = Math.sin(t * 11) * 0.3; cableSeg(CABLE2, top, [top[0] + 0.3 + w, top[1] + (cr ? 0.4 : 2.5), 0.2]); }
  const fl = Math.round(y / FLH); dg.fillStyle = '#060606'; dg.fillRect(0, 0, 256, 128); dg.font = '900 92px Inter, sans-serif'; dg.textAlign = 'center'; dg.textBaseline = 'middle';
  const err = t > SNAP; dg.fillStyle = err ? (Math.sin(t * 20) > 0 ? '#ff2a3d' : '#300') : '#ff3a3a'; dg.fillText(err ? (cr ? 'ERR' : '!!') : (t > 1.5 && t < 5.5 ? '▲' + fl : String(fl)), 128, 70); dispTex.needsUpdate = true; }
// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0x8090b8, 0x101014, 0.55); scene.add(hemi);
const keyL = new THREE.DirectionalLight(0xdfe6ff, 1.3); keyL.castShadow = true; keyL.shadow.mapSize.set(2048, 2048); Object.assign(keyL.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 60 }); keyL.shadow.bias = -0.0004; scene.add(keyL, keyL.target);
const fillsL = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xfff0d8, 9, 7, 1.5); scene.add(l); return l; });
const SPOTL = new THREE.SpotLight(0xffffff, 0, 40, 0.28, 0.5, 1.2); SPOTL.castShadow = true; scene.add(SPOTL, SPOTL.target);
const coneM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
{ const cv = document.createElement('canvas'); cv.width = 4; cv.height = 256; const g = cv.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,0.0)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0.9)'); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); coneM.map = new THREE.CanvasTexture(cv); coneM.alphaMap = coneM.map; }
const CONEM = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 1.7, 12, 32, 1, true), coneM); scene.add(CONEM);
// ---------- characters ----------
const DIS = hero; const LUCK = makeChar(false), TAL = makeChar(false); setBulk(LUCK, 0.08); setBulk(TAL, 0.1); LUCK.glowCol = TAL.glowCol = 'rgba(255,255,255,0.3)';
ALL = [DIS, LUCK, TAL]; for (const c of ALL) { c.root.scale.setScalar(1.22); c.sz = 1.22; }
// path along the zig-zag stairs: s = floors climbed
function stairP(s) { s = clamp(s, 0, NFL); const f = Math.min(NFL - 1, Math.floor(s)), u = s - f, dir = f % 2 === 0 ? 1 : -1, xa = dir > 0 ? SX0 : SX1, xb = dir > 0 ? SX1 : SX0;
  if (u < 0.12) { const k = u / 0.12; return { x: lerp(xa - dir * 0.35, xa, k), y: f * FLH, fw: nrm3([dir * k + 0.0001, 0, (1 - k) * 0.6]) }; }
  if (u < 0.88) { const k = (u - 0.12) / 0.76; return { x: lerp(xa, xb, k), y: lerp(f * FLH, (f + 1) * FLH, k), fw: [dir, 0, 0] }; }
  const k = (u - 0.88) / 0.12; return { x: lerp(xb, xb + dir * 0.35, k), y: (f + 1) * FLH, fw: nrm3([dir * (1 - k) + 0.0001, 0, k * 0.6]) }; }
const nrm3 = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const disS = t => clamp(0.53 * (t - 1.0), 0, NFL);
const talS = t => t < 0.8 ? 0 : 5.95 * (1 - Math.pow(1 - prog(t, 0.8, 6.6), 1.7));
const TSIT = [-0.72, 6 * FLH, 0.45];
function placeAll(t) {
  // DISCIPLINE
  { const c = DIS; c.tag = 'DISCIPLINE'; c.tagCol = RED; c.tagA = 1; c.glowK = 0.45 + 0.35 * prog(t, 19.9, 20.6);
    if (t < 19.9) { const s = disS(t), P = stairP(s); const p = gaitPose(t * 7.2, false); p.lean = 0.12; p.head = -0.05; if (t < 1.0) { runAt(c, lerp(1.7, SX0 - 0.35, ease(prog(t, 0.05, 1.0))), 0.35, gaitPose(t * 7.2, false), [-1, 0, 0.3], 0); }
      else runAt(c, P.x, -0.15, p, P.fw, P.y); }
    else { const u = prog(t, 19.9, 20.9); const x = lerp(SX0 - 0.35, 0.5, ease(u)); const p = u < 1 ? gaitPose(t * 7.2, false) : { ...STAND, head: -0.12 - 0.05 * prog(t, 21.0, 21.6), lean: -0.03 }; runAt(c, x, 0.1, p, u < 1 ? [1, 0, 0.2] : nrm3([0.15, 0, 1]), TOPY); } }
  // TALENT
  { const c = TAL; c.tag = 'TALENT'; c.tagCol = '#fff'; c.tagA = 1;
    if (t < 6.6) { const s = talS(t), P = stairP(s); const p = gaitPose(t * 12.5, true); if (t < 0.8) runAt(c, lerp(0.6, SX0 - 0.35, ease(prog(t, 0.2, 0.8))), 0.25, gaitPose(t * 12.5, true), [-1, 0, 0.2], 0); else runAt(c, P.x, 0.25, p, P.fw, P.y); c.grey = 0; }
    else if (t < 7.3) { const P = stairP(5.95); runAt(c, P.x, 0.25, TIRED(t), [-1, 0, 0.3], P.y); }
    else { const u = prog(t, 7.3, 7.6); const P = stairP(5.95); const x = lerp(P.x, TSIT[0], u), z = lerp(0.25, TSIT[2], u);
      let pose = mixPose(TIRED(t), { ...SITP, head: 0.38, aR: [1.1, 0.25, 1.7, 0], aL: [0.7, 0.3, 1.2, 0] }, ease(u)); if (t > 12.1 && t < 13.0) pose = { ...pose, head: lerp(0.38, -0.25, win(t, 12.1, 13.0, 0.2)) };
      runAt(c, x, z, pose, nrm3([0.3, 0, 1]), TSIT[1] - 0.25 * ease(u)); c.phoneOn = t > 7.6; c.grey = prog(t, 8.0, 9.5) * 0.85; } }
  // LUCK
  { const c = LUCK; c.tag = 'LUCK'; c.tagCol = '#fff'; c.tagA = 1; const y = cabY(t);
    if (t < 1.35) { const x = lerp(-1.0, SHX + 0.15, ease(prog(t, 0.1, 1.2))); runAt(c, x, 0.15, gaitPose(t * 7, false), [-1, 0, 0.2], 0); }
    else if (t < CRASH) { let pose = { ...STAND, aL: [0.2, 0.2, 1.9, 0], aR: [0.2, 0.2, 1.9, 0], head: -0.1 };   // arms crossed-ish, relaxed
      if (t > 5.5 && t < 8.5) pose = t > 7.0 && t < 7.8 ? POINTP(t) : DANCE(t);
      if (t >= 8.5 && t < SNAP) pose = SCARED(t);
      if (t >= SNAP) pose = FLAIL_P;
      runAt(c, SHX + 0.15, 0.1, pose, t > 7.0 && t < 7.8 ? [1, 0, 0.2] : nrm3([0.2, 0, 1]), y + (t >= SNAP ? 0.25 * Math.sin((t - SNAP) * 9) ** 2 : 0)); }
    else { pelAt(c, [SHX + 0.1, 0.22, 0.15], LIE, [0, 1, 0], [1, 0, 0.2]); c.grey = prog(t, CRASH + 0.3, CRASH + 1.2); } } }
// ---------- camera: one continuous shot ----------
const CYT = smoothTable(t => { if (t < 1.5) return 1.3; if (t < 5.5) return Math.max(1.3, cabY(t) + 0.9); if (t < 8.9) return 16.6; if (t < CRASH) return Math.max(4.6, cabY(t) + 0.9); if (t < 11.0) return 4.6; if (t < 12.3) return lerp(4.6, 12.9, ease(prog(t, 11.0, 12.3)));
  if (t < 19.9) return stairP(disS(t)).y + 0.9; return lerp(TOPY + 0.9, TOPY + 1.2, prog(t, 19.9, 22)); }, 10);
function CAMF(t) { const cy = tb(CYT, t); const end = ease(prog(t, 19.9, 21.2)); const d = lerp(12.6, 8.2, end); const cx = lerp(-0.3, 0.4, end);
  return { cp: [cx + lerp(2.6, 1.8, end), cy + lerp(1.6, 2.6, end), d], look: [cx, cy - lerp(0.2, 0.4, end), 0], fov: 45 }; }
// ---------- fx ----------
function events(t) {
  if (t > 8.4 && t < SNAP + 0.6) for (let k = 0; k < 6; k++) { const t0 = 8.45 + k * 0.1; if (t > t0 && t0 <= SNAP) fx.push(['burst', SHX, TOPY + 1.1, 0.3, t0, 14, '#ffd070', 0.6]); }
  if (t > SNAP && t < SNAP + 0.8) fx.push(['burst', SHX, TOPY + 1.0, 0.3, SNAP, 50, '#ffe0a0', 1.2]);
  if (t > SNAP && t < CRASH + 0.4) for (let k = 0; k < 10; k++) { const t0 = SNAP + 0.1 + k * 0.1; if (t > t0 && t0 < CRASH) { const y = cabY(t0); for (const x of [-1.0, 1.0]) fx.push(['burst', SHX + x, y + 0.2, 0.8, t0, 10, '#ffb050', 0.5]); } }
  if (t > CRASH && t < CRASH + 1.8) { fx.push(['dust', SHX, 0.1, 0.3, CRASH, 2.2]); fx.push(['burst', SHX, 0.8, 0.8, CRASH, 60, '#cfe6ff', 1.5]); } }
SHAKE = t => 0.25 * pulse(t, CRASH, 0.25) + 0.04 * pulse(t, SNAP, 0.2) + 0.02 * pulse(t, 8.5, 0.15);
function setEnv(t) { const cy = tb(CYT, t); fillsL.forEach((l, i) => l.position.set(1.2, Math.round(cy / FLH + i - 1) * FLH + 1.5, 0.8));
  keyL.position.set(6, cy + 9, 12); keyL.target.position.set(0, cy, 0); keyL.shadow.camera.updateProjectionMatrix();
  const sp = prog(t, 19.8, 20.4); SPOTL.intensity = 420 * sp; SPOTL.position.set(0.5, TOPY + 11, 1.2); SPOTL.target.position.set(0.5, TOPY, 0.1);
  CONEM.position.set(0.5, TOPY + 6, 0.15); coneM.opacity = 0.14 * sp; hemi.intensity = lerp(0.55, 0.3, sp); }
// ---------- UI ----------
function UI(t) { if (CLEAN) return; const cy = TT ? 300 : 230; const a = win(t, 0.15, 2.6, 0.3); if (a > 0) { topShade(); cap('WHO GETS TO THE TOP?', a, cy, '#fff', 54); } }
window.renderFrame = function (t) {
  frameBegin(t); fx = []; fx2 = []; reset(); placeCab(t); placeAll(t); setEnv(t); events(t);
  render3D(CAMF(t), 0.006 + SHAKE(t), BLOOMK);
  drawFx(t); drawChars(t); drawFx2(t);
  vignette(0.45); UI(t);
  frameEnd(t, 0.35 * pulse(t, CRASH, 0.18) + 0.15 * pulse(t, SNAP, 0.1)); overlay('#000', prog(t, 21.4, 22.0));
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
