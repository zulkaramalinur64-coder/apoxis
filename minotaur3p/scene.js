// ================= MINOTAUR — 3 panels: PANIC / SHORTCUT / PLANNER run the labyrinth. The plan wins. 40 s =================
renderer.toneMappingExposure = 1.3; BLOOM = 0.55;
scene.fog = new THREE.FogExp2(0x1a1a24, 0.022);
// ---------- materials ----------
const stoneT = TX(512, 512, (g, w, h) => { g.fillStyle = '#6a645a'; g.fillRect(0, 0, w, h); const bh = 64; for (let r = 0; r < h / bh; r++) { const off = r % 2 ? 64 : 0; for (let c = -1; c < w / 128 + 1; c++) { const v = 85 + Math.random() * 40; g.fillStyle = `rgb(${v},${v - 6},${v - 16})`; g.fillRect(c * 128 + off + 3, r * bh + 3, 122, bh - 6); } }
  for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '40,60,30' : '20,20,20'},${Math.random() * 0.25})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
  g.fillStyle = 'rgba(40,80,40,.35)'; for (let i = 0; i < 30; i++) { g.beginPath(); g.ellipse(Math.random() * w, h - Math.random() * 60, 30 + Math.random() * 40, 10 + Math.random() * 20, 0, 0, 7); g.fill(); } }, [1, 1]);
const floorT = TX(512, 512, (g, w, h) => { g.fillStyle = '#4a463e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 64; i++) { const v = 55 + Math.random() * 30; g.fillStyle = `rgb(${v},${v - 4},${v - 10})`; g.fillRect((i % 8) * 64 + 2, (i / 8 | 0) * 64 + 2, 60, 60); } speck(g, w, h, 5000, 0.15); }, [400, 30]);
const wallM = (w) => { const t = stoneT.clone(); t.needsUpdate = true; t.repeat.set(w / 4, 1.1); return std(0xffffff, 0.92, 0, { map: t }); };
{ const gr = new THREE.Mesh(new THREE.PlaneGeometry(2400, 120), std(0xffffff, 0.9, 0, { map: floorT })); gr.rotation.x = -Math.PI / 2; gr.position.set(800, 0, -40); gr.receiveShadow = true; scene.add(gr); }
const WH = 4.4, ZW = -2.6;
function wallX(x0, x1, z, d = 0.8) { if (x1 - x0 < 0.05) return; bx(x1 - x0, WH, d, wallM(x1 - x0), (x0 + x1) / 2, WH / 2, z); }
function wallZ(z0, z1, x, d = 0.8) { const m = bx(d, WH, z1 - z0, wallM(z1 - z0), x, WH / 2, (z0 + z1) / 2); return m; }
const torchM = EM(0xffa040, 5), trM = std(0x3a2a1a, 0.8);
const TORCH = []; for (let i = 0; i < 160; i++) { const x = -40 + i * 9; TORCH.push(x); bx(0.12, 0.5, 0.12, trM, x, 2.6, ZW + 0.5); at(new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), torchM), x, 2.95, ZW + 0.5, false); }
// distant maze walls behind for depth
{ const L = []; for (let i = 0; i < 300; i++) L.push([-60 + i * 6 + R(i) * 3, WH / 2, -9 - R(i + 1) * 30, 0, R(i + 2) < 0.5 ? 0 : 1.57, 0, 4 + R(i + 3) * 6, WH, 0.8]); instance(new THREE.BoxGeometry(1, 1, 1), std(0x5a564e, 0.95), L, true); }
// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0x9aa8d0, 0x302820, 1.0); scene.add(hemi);
const key = new THREE.DirectionalLight(0xc8d4ff, 2.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -16, right: 16, top: 14, bottom: -12, near: 0.5, far: 90 }); key.shadow.bias = -0.0005; scene.add(key, key.target);
const warm = new THREE.PointLight(0xff9a40, 10, 10, 1.5); scene.add(warm);
// ---------- minotaur ----------
const furM = std(0x4a2e1e, 0.85, 0, { flatShading: true }), skinM = std(0x7a5236, 0.7, 0, { flatShading: true }), hoofM = std(0x1a1410, 0.6), hornM = std(0xe8dcc0, 0.5), ringM = std(0xffc040, 0.3, 0.9);
const mEye = std(0xff3020, 0.3, 0, { emissive: 0xff2010, emissiveIntensity: 4 }), axeM = std(0xb8c0c8, 0.3, 0.9), woodM = std(0x5a3a1a, 0.8);
const MI = makeGiant({ s: 2.6, mat: skinM, matL: furM, matF: hoofM, matA: skinM, torsoR: 0.14, chestX: 1.15, chestZ: 1.4, legR: 0.09, armR: 0.075, head: (hg, ch) => {
  blob(hg, 0.15, 0.14, 0.13, 0, 0.0, 0, furM); blob(hg, 0.11, 0.08, 0.09, 0.14, -0.05, 0, skinM); blob(hg, 0.18, 0.08, 0.16, -0.05, -0.1, 0, furM);
  for (const z of [-1, 1]) { blob(hg, 0.025, 0.02, 0.02, 0.1, 0.05, z * 0.075, mEye); const h = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.32, 7), hornM); h.position.set(0.0, 0.12, z * 0.18); h.rotation.set(z * -1.2, 0, 0.35); hg.add(h);
    blob(hg, 0.05, 0.025, 0.03, -0.02, 0.05, z * 0.15, furM); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.008, 6, 14), ringM); ring.position.set(0.24, -0.1, 0); ring.rotation.y = Math.PI / 2; hg.add(ring); } });
{ const ax = new THREE.Group(); MI.arms.R.hand.add(ax); const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.75, 6), woodM); hd.position.y = 0.1; ax.add(hd);
  const bl = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 14, 1, false, 0, Math.PI), axeM); bl.rotation.x = Math.PI / 2; bl.position.set(0, 0.4, 0); ax.add(bl); MI.axe = ax; ax.traverse(o => o.castShadow = true); }
function poseMino(x, z, t, o = {}) { MI.stunK = o.stun || 0; const run = o.run ?? 1, charge = o.charge || 0, roar = o.roar || 0, stun = o.stun || 0, swing = o.swing || 0;
  let p = runPose(x * Math.PI / 2.4, 1); p.lean = 0.35 + 0.5 * charge - 0.4 * roar; p.head = -0.2 + 0.6 * charge - 0.5 * roar;
  if (run < 1) p = mixPose({ lean: 0.2 - 0.4 * roar, head: -0.1 - 0.5 * roar, L: [0.4, -0.5, 0.2], R: [-0.1, -0.3, 0.2], aL: [0.5 + 1.5 * roar, 0.9, 0.5, 0], aR: [0.6 + 2.2 * swing, 0.9, 0.4, 0] }, p, run);
  if (stun) p = mixPose(p, { lean: -0.35, head: 0.4 + 0.1 * Math.sin(t * 9), py: -0.1, L: [0.6, -0.9, 0.25], R: [0.2, -0.5, 0.25], aL: [0.4, 0.9, 0.3, 0], aR: [0.4, 0.9, 0.3, 0] }, stun);
  applyPose(MI, p); orient(MI, o.fwd || [1, 0, 0]); MI.root.position.set(x, 0, z); MI.root.updateMatrixWorld(true); }
const miHead = () => { const v = new THREE.Vector3(0.2, 0, 0); MI.headG.localToWorld(v); return v; };
// ---------- sky ----------
const mkSky = (c0, c1, c2, moon, mx = 0.7, my = 0.18, mr = 30) => canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c0); gr.addColorStop(0.55, c1); gr.addColorStop(0.7, c2); gr.addColorStop(1, '#08080c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff'; for (let i = 0; i < 160; i++) { g.globalAlpha = Math.random() * 0.8; g.fillRect(Math.random() * w, Math.random() * h * 0.55, 1.5, 1.5); } g.globalAlpha = 1;
  const sg = g.createRadialGradient(w * mx, h * my, 0, w * mx, h * my, mr * 4); sg.addColorStop(0, moon); sg.addColorStop(0.25, moon.replace(/[\d.]+\)$/, '.3)')); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, h); g.fillStyle = moon; g.beginPath(); g.arc(w * mx, h * my, mr, 0, 7); g.fill(); });
// ---------- panels ----------
const V = 5.5, TFIN = 33;
const PANELS = [
  { name: 'PANIC', sub: 'Runs without thinking.', col: '#3aa8ff', glow: 'rgba(70,170,255,0.65)', x0: 0, stamp: 'CAUGHT', outT: 11.0, tS: 9.5, sky: mkSky('#040818', '#18284a', '#3a4a6a', 'rgba(230,240,255,1)'), fog: 0x182030, acc: null },
  { name: 'SHORTCUT', sub: 'Always looks for the easy way.', col: '#b46bff', glow: 'rgba(180,110,255,0.65)', x0: 500, stamp: 'TRAPPED', outT: 19.6, tS: 17.2, sky: mkSky('#0c0618', '#2a1a4a', '#5a3a6a', 'rgba(240,220,255,1)', 0.3, 0.2), fog: 0x241a30, acc: 'glasses' },
  { name: 'PLANNER', sub: 'Knows every turn.', col: '#ff2a3d', glow: 'rgba(255,55,70,0.7)', x0: 1000, stamp: '', outT: 99, tS: 99, sky: mkSky('#0c0408', '#3a1418', '#7a3a2a', 'rgba(255,210,170,1)', 0.72, 0.2, 36), fog: 0x2a1a1a, acc: 'hero' },
];
const [PAN, SHC, PLN] = PANELS;
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.08); P.ch.seed = P.x0; P.meters = t => Math.round(RXm(P, t) - P.x0); });
function RX(P, t) { if (t < P.tS) return P.x0 + V * t; const r0 = P.x0 + V * P.tS; const m = Math.min(t - P.tS, 0.5); return r0 + V * (m - m * m / 1.0); }
// layout features
const XD = RX(PAN, PAN.tS) + 1.45;            // panic's dead end
const XS = RX(SHC, SHC.tS) + 0.3;             // shortcut gap + pit
const XJ = RX(PLN, TFIN) + 2.0, XE = XJ + 2.9; // planner's junction, dead end straight ahead
{ const gaps = [[XS - 0.8, XS + 0.8], [XJ - 1.3, XJ + 1.3]]; let x = -60; for (const [a, b] of gaps) { wallX(x, a, ZW); x = b; } wallX(x, 1500, ZW);
  wallZ(ZW, 4.5, XD + 0.4); wallZ(ZW, 4.5, XE + 0.4); wallZ(-60, ZW - 0.4, XJ - 1.7); wallZ(-60, ZW - 0.4, XJ + 1.7); wallZ(-4.4, ZW - 0.4, XS - 1.2); wallZ(-4.4, ZW - 0.4, XS + 1.2); wallX(XS - 1.2, XS + 1.2, -4.8);
  const pit = new THREE.Mesh(new THREE.CircleGeometry(0.85, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x020202 })); pit.position.set(XS, 0.015, -3.7); scene.add(pit);
  const exitL = at(new THREE.Mesh(new THREE.PlaneGeometry(3.4, WH + 2), new THREE.MeshBasicMaterial({ color: 0xfff0d0 })), XJ, WH / 2, -58, false); }
const RZ = 0.9, DZ = -1.2;
const gapOf = (P, t) => P === PLN ? lerp(7.5, 3.2, ease(prog(t, 14, 32.7))) : lerp(8, 5.2, prog(t, 0, P.tS));
// shortcut: turns into the gap and falls into the pit
const SCz = t => lerp(RZ, -3.7, ease(prog(t, 17.6, 18.9)));
function RXm(P, t) { return P === SHC && t > SHC.tS ? lerp(RX(P, t), XS, ease(prog(t, 17.4, 18.2))) : P === PLN && t >= TFIN ? finalHero(t)[0] : RX(P, t); }
function MXp(P, t) { if (t < P.tS) return RX(P, t) - gapOf(P, t); const x0 = RX(P, P.tS) - gapOf(P, P.tS), x1 = P === PAN ? XD - 2.6 : XS - 1.9; const u = prog(t, P.tS, P.outT - 0.1); return x0 + (x1 - x0) * (1 - (1 - u) * (1 - u)); }
function minoPanel(P, t) { const x = MXp(P, t); const sp = (MXp(P, t + 0.05) - MXp(P, t - 0.05)) / 0.1;
  const charge = P === PAN ? win(t, 10.3, 11.3, 0.2) : P === PLN ? prog(t, 30, 32.5) * 0.6 : 0;
  const roar = P === SHC ? win(t, 19.4, 21.2, 0.3) : P === PAN ? win(t, 11.6, 13, 0.3) : P === PLN ? win(t, 27.6, 28.8, 0.25) : 0;
  poseMino(x, DZ, t, { run: clamp(sp / V), charge, roar, fwd: P === SHC && t > 19.3 ? [0.6, 0, -1] : [1, 0, 0] });
  if (roar > 0.3) fx.push(['glow', miHead().x, miHead().y, miHead().z, 0.5, 'rgba(255,60,30,1)', roar * 0.5]); }
function placeRunner(P, t) { const c = P.ch; c.root.visible = true; c.grey = 0; c.stone = 0; c.bodyCol = null; c.shadeCol = null; c.olCol = null; c.glowCol = P.glow; c.glowK = 0.45; c.acc = P.acc; c.prop = P === PLN ? 'yarn' : null; c.prop2 = null; c.alpha = 1; c.clipY = null; c.sz = 1; c.eyes = null;
  let x = RXm(P, t), z = RZ, y = 0.02, pose = runPose(x * Math.PI / 1.15, 1, P === PLN && t > 27 && t < TFIN ? prog(t, 27, 32) * 0.5 : 0), fw = [1, 0, 0];
  if (P === PAN && t > PAN.tS) { const u = ease(prog(t, PAN.tS, PAN.tS + 0.4)); pose = mixPose(runPose(x * Math.PI / 1.15, 0.6), PANICP(t), u); fw = [Math.cos(t * 3) * (1 - u) + u * Math.cos(Math.sin(t * 4) * 2), 0, u * Math.sin(Math.sin(t * 4) * 2) * 0.6];
    c.eyes = null; const f = prog(t, PAN.outT, PAN.outT + 1.1); c.grey = prog(t, PAN.outT - 0.1, PAN.outT + 0.4);
    if (f > 0) { const p = [x + 0.6 * f, 0.9 + 5.5 * Math.sin(Math.PI * Math.min(f, 1) * 0.6) + 0.5 * f, RZ - 6 * f]; const sp = f * 9; pelAt(c, p, FLAIL_P, [Math.cos(sp), Math.sin(sp), 0], [-Math.sin(sp), Math.cos(sp), 0]); if (f >= 1) c.root.visible = false;
      if (t < PAN.outT + 1.2) fx.push(['dust', x, 0.2, RZ, PAN.outT, 1.2]); say(c, 'WHICH WAY?!', 0); return x; } }
  if (P === SHC && t > SHC.tS) { const u = ease(prog(t, SHC.tS, SHC.tS + 0.5)); z = SCz(t); pose = mixPose(runPose(t * 9, 0.8), walkPose(t * 8), prog(t, 18.6, 18.9)); fw = [lerp(1, 0.2, u), 0, -u];
    const fall = prog(t, 19.15, 19.75); y = 0.02 - 2.2 * fall * fall; c.clipY = 0.02; c.grey = prog(t, SHC.outT - 0.1, SHC.outT + 0.4); if (fall > 0) pose = mixPose(pose, FLAIL_P, prog(fall, 0, 0.3)); if (fall >= 1) c.root.visible = false; }
  if (P === PLN && t >= TFIN) { const h = finalHero(t); x = h[0]; z = h[1]; fw = h[2]; c.glowK = 0.75; c.glowCol = 'rgba(255,55,70,0.85)'; pose = runPose(TW(t) * 13, 1); }
  runAt(c, x, z, pose, fw, y);
  if (P === PAN) { say(c, 'RUN! JUST RUN!', win(t, 3.0, 5.0, 0.15)); say(c, 'WHICH WAY?!', win(t, 9.6, 10.9, 0.12)); }
  if (P === SHC) { say(c, 'I KNOW A SHORTCUT!', win(t, 14.6, 16.6, 0.15)); say(c, 'EASY WAY!', win(t, 17.0, 18.4, 0.12)); say(c, 'UH OH...', win(t, 18.7, 19.4, 0.1)); }
  if (P === PLN && t < TFIN) { say(c, 'LEFT AT THE THIRD TURN.', win(t, 23.6, 26.0, 0.15)); say(c, 'STICK TO THE PLAN.', win(t, 29.8, 32.6, 0.15)); }
  if (P === PLN) { const hx = x, hz = z; fx.push(['ray', P.x0 - 5, 0.04, RZ + 0.15, ...(t < TFIN ? [hx, 0.04, RZ + 0.15] : [Math.min(hx, XJ), 0.04, RZ + 0.15]), 0.9, '255,40,60', 0.02]); if (t >= TFIN && hz < RZ - 0.1) fx.push(['ray', XJ, 0.04, RZ + 0.15, XJ, 0.04, hz, 0.9, '255,40,60', 0.02]); }
  return x; }
// ---------- final: the turn ----------
const TW = t => t < TFIN ? t : t < 35.0 ? TFIN + 0.35 * (t - TFIN) : TFIN + 0.35 * 2 + (t - 35.0);
const TJ = TFIN + (XJ - RX(PLN, TFIN)) / V;
function finalHero(t) { const tw = TW(t); if (tw < TJ - 0.12) return [RX(PLN, TFIN) + V * (tw - TFIN), RZ, [1, 0, 0]];
  const s = V * (tw - (TJ - 0.12)), R0 = 0.65; if (s < R0 * Math.PI / 2) { const a = s / R0; return [XJ - 0.66 + R0 * Math.sin(a), RZ - R0 * (1 - Math.cos(a)), [Math.cos(a), 0, -Math.sin(a)]]; }
  return [XJ - 0.66 + R0, RZ - R0 - (s - R0 * Math.PI / 2), [0, 0, -1]]; }
const MX0 = () => RX(PLN, TFIN) - gapOf(PLN, TFIN), TCR = TFIN + (XE - 1.7 - MX0()) / (V * 1.2);
const tReal = tw => tw < TFIN + 0.7 ? TFIN + (tw - TFIN) / 0.35 : 35 + (tw - TFIN - 0.7);
function minoFinal(t) { const tw = TW(t); const x = Math.min(MX0() + V * 1.2 * (tw - TFIN), XE - 1.7); const st = ease(prog(t, tReal(TCR) + 0.1, tReal(TCR) + 0.5));
  poseMino(x - 0.3 * st, DZ + 0.8, t, { charge: tw < TCR ? 1 : 1 - st, stun: st, run: 1 - st }); return x; }
function setScene(P) { scene.background = P.sky; scene.fog.color.setHex(P.fog); PANELS.forEach(Q => Q.ch.root.visible = false); }
function PANEL_WORLD(P, t) { setScene(P); minoPanel(P, t); const x = placeRunner(P, t);
  const tc = Math.min(t, P.outT + 0.6); const cx = RXm(P, tc) - 1.8; key.position.set(cx + 12, 18, 14); key.target.position.set(cx, 0, 0); warm.position.set(cx, 2.8, ZW + 1.5);
  TORCH.forEach(tx => { if (Math.abs(tx - cx) < 14) fx.push(['flame', tx, 3.0, ZW + 0.5, 0.45, 0.9]); });
  return { cp: [cx, 2.2, 9.0], look: [cx, 2.1, 0], fov: 32 }; }
const FINAL_CH = PLN.ch;
function FINAL_WORLD(t) { setScene(PLN); const mx = minoFinal(t); const h = placeRunner(PLN, t); const [hx, hz] = finalHero(t); key.position.set(hx + 12, 18, 14); key.target.position.set(hx, 0, hz); warm.position.set(XJ, 2.8, ZW + 1.5);
  const tc = tReal(TCR); if (t > tc && t < tc + 1.8) { fx2.push(['debris', XE - 0.2, 2.6, DZ + 0.8, tc, 30, 1.4]); fx.push(['dust', XE - 0.4, 0.5, DZ + 0.8, tc, 2]); }
  if (t > tc) for (let k = 0; k < 3; k++) { const a = t * 3 + k * 2.1; fx2.push(['glow', XE - 1.6 + 0.3 * Math.cos(a), 5.2, DZ + 0.8 + 0.3 * Math.sin(a), 0.18, 'rgba(255,230,120,1)', 0.8]); }
  TORCH.forEach(tx => { if (Math.abs(tx - XJ) < 14) fx.push(['flame', tx, 3.0, ZW + 0.5, 0.45, 0.9]); }); if (t > 35.6 && t < 37.5) fx.push(['speed', 0.3]);
  if (t < 35.0) return { cp: [hx - 1.2, 3.2, 10.5], look: [hx - 1.0, 1.7, -1.5], fov: 46 };
  const u = ease(prog(t, 35.0, 35.8)); return mixCam({ cp: [XJ + 0.2, 2.2, hz - 6.0], look: [XJ, 1.6, hz + 4], fov: 52 }, { cp: [XJ + 0.2, 1.7, hz - 4.6], look: [XJ, 1.8, hz + 6], fov: 52 }, u); }
SHAKE = t => 0.06 * pulse(t, tReal(TCR), 0.35) + 0.03 * pulse(t, PAN.outT, 0.2) * 0;
const CAPS3 = [[0.4, 4.75, 'THE LABYRINTH. THE MINOTAUR.', '#fff'], [5.1, 7.5, 'ONE WRONG TURN AND IT\'S OVER.', '#ffc8a0'], [7.6, 12.4, 'PANIC RAN WITHOUT A PLAN...', '#8fcaff'], [12.6, 15.4, '...STRAIGHT INTO A WALL.', '#8fcaff'],
  [15.6, 19.8, 'SHORTCUT FOUND AN EASY WAY.', '#d3a6ff'], [20.0, 23.3, 'EASY WAYS ARE TRAPS.', '#d3a6ff'], [23.5, 27.6, 'PLANNER LEFT A THREAD.', '#ffb0b8'], [27.8, 32.75, 'THE BEAST IS RIGHT BEHIND HIM...', '#ff2a3d']];
const FINAL_PILL = 'PLANNER', FINAL_SUB = 'KNOWS EVERY TURN.';
const FINAL_TEXT = [[33.4, 35.0, 'HE KNEW THE TURN.', '#fff', 40, 160], [35.3, 39.2, 'HAVE A PLAN. FOLLOW IT.', RED, 52, 170]];
// ---------- 2D toon minotaur ----------
hideMeshes(MI.root);
function drawMino(t) { if (!MI.root.visible) return; MI.root.updateMatrixWorld(true); const FU = '#7a4426', SK = '#b8784a', DK = '#3a2214', HN = '#f2e6c8', MZ = '#d8a07a';
  toonGiant(MI, { col: SK, legCol: FU, armW: 0.1, legW: 0.16, hipW: 0.3, chestW: 0.36, neckW: 0.22, headR: 0.15, footL: 0.1, footCol: DK, shadowR: 0.5,
    hand: (C, sd, hd) => { if (sd !== 'R') return; const ax = MI.axe; tcap([L2S(ax, 0, -0.3, 0), L2S(ax, 0, 0.5, 0)], C.m(0.04), '#7a5030');
      const bl = []; for (let i = 0; i <= 10; i++) { const th = Math.PI * i / 10; bl.push(L2S(ax, 0.19 * Math.sin(th), 0.4 - 0.19 * Math.cos(th), 0)); } tpoly(bl, '#d8dde4');
      tdo(() => { octx.strokeStyle = '#fff'; octx.lineWidth = Math.max(2, C.m(0.02)); octx.beginPath(); for (let i = 1; i < 10; i++) { const th = Math.PI * i / 10; const q = L2S(ax, 0.16 * Math.sin(th), 0.4 - 0.16 * Math.cos(th), 0); i === 1 ? octx.moveTo(q[0], q[1]) : octx.lineTo(q[0], q[1]); } octx.stroke(); }); },
    head: C => { const hg = MI.headG; const { r } = C; const st = (MI.stunK || 0);
      for (const z of [-1, 1]) { const b = L2S(hg, 0.0, 0.1, z * 0.13), m1 = L2S(hg, -0.02, 0.22, z * 0.3), tip = L2S(hg, 0.08, 0.36, z * 0.34); tcap([b, m1, tip], [C.m(0.09), C.m(0.06), C.m(0.02)], HN); }
      for (const z of [-1, 1]) tell(...L2S(hg, -0.02, 0.06, z * 0.17), C.m(0.06), C.m(0.035), z * 0.4, FU);
      tell(...L2S(hg, 0, 0, 0), r * 1.05, r * 1.0, 0, FU); const mz = L2S(hg, 0.16 * Math.max(0.3, Math.abs(C.fs)), -0.07, 0); tell(mz[0], mz[1], r * 0.62, r * 0.48, 0, MZ);
      tdo(() => { octx.fillStyle = TOL; for (const s2 of [-1, 1]) { octx.beginPath(); octx.ellipse(mz[0] + s2 * r * 0.2 + C.fs * r * 0.12, mz[1] - r * 0.05, r * 0.07, r * 0.1, 0, 0, 7); octx.fill(); }
        octx.strokeStyle = '#f2b632'; octx.lineWidth = r * 0.08; octx.beginPath(); octx.arc(mz[0] + C.fs * r * 0.12, mz[1] + r * 0.12, r * 0.16, 0.1, Math.PI - 0.1); octx.stroke(); });
      const Cf = { ...C, H: [C.H[0], C.H[1] - r * 0.25] }; toonFace(Cf, { eye: st > 0.3 ? '#fff' : '#ff3a2a', glow: st > 0.3 ? null : 'rgba(255,40,20,1)', glowK: 0.7, eyeR: 0.15, mouth: false, sep: 0.42 });
      if (st > 0.3) tdo(() => { octx.strokeStyle = TOL; octx.lineWidth = r * 0.06; for (const s2 of [-1, 1]) { const x = Cf.H[0] + C.fs * r * 0.32 + s2 * r * 0.42, y = Cf.H[1] - r * 0.08; octx.beginPath(); for (let a = 0; a < 12; a++) { const rr = r * 0.012 * a; const q = [x + Math.cos(a + t * 8) * rr, y + Math.sin(a + t * 8) * rr]; a ? octx.lineTo(...q) : octx.moveTo(...q); } octx.stroke(); } }); } });
  tend(3.5); }
function TOON(t, ph) { if (ph === 0) drawMino(t); }
window.TOON = TOON;
