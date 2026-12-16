// ================= CERBERUS — 3 panels: FIGHTER / PANIC / CALM flee the three-headed dog of the underworld. Calm wins. 40 s =================
renderer.toneMappingExposure = 1.3; BLOOM = 0.6;
scene.fog = new THREE.FogExp2(0x1a1030, 0.02);
const ashT = TX(512, 512, (g, w, h) => { g.fillStyle = '#3a3640'; g.fillRect(0, 0, w, h); for (let i = 0; i < 14000; i++) { const v = 40 + Math.random() * 40; g.fillStyle = `rgb(${v},${v - 4},${v + 6})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); } cracks(g, w, h, 20, 'rgba(10,8,14,.5)'); }, [200, 14]);
const styxT = TX(512, 512, (g, w, h) => { g.fillStyle = '#0a3a40'; g.fillRect(0, 0, w, h); for (let i = 0; i < 600; i++) { g.strokeStyle = `rgba(${Math.random() < 0.5 ? '80,255,220' : '4,20,24'},${0.2 + Math.random() * 0.3})`; g.lineWidth = 1 + Math.random() * 2; const x = Math.random() * w, y = Math.random() * h, l = 10 + Math.random() * 40; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 3, x + l, y); g.stroke(); } }, [100, 8]);
{ const gr = new THREE.Mesh(new THREE.PlaneGeometry(2400, 40), std(0xffffff, 0.95, 0, { map: ashT })); gr.rotation.x = -Math.PI / 2; gr.position.set(800, 0, 12); gr.receiveShadow = true; scene.add(gr); }
const STYX = new THREE.Mesh(new THREE.PlaneGeometry(2400, 12), std(0xffffff, 0.2, 0.2, { map: styxT, emissive: 0x2aa8a0, emissiveMap: styxT, emissiveIntensity: 0.6 })); STYX.rotation.x = -Math.PI / 2; STYX.position.set(800, 0.02, -13); scene.add(STYX);
const rockM = std(0x2a2630, 0.95, 0, { flatShading: true }), boneM = std(0xd8ccb0, 0.8), ghostM = EM(0x60ffb0, 4);
{ const sr = [], sp = [], bn = [], cl = [];
  for (let i = 0; i < 500; i++) { const x = -60 + i * 3.6 + R(i) * 3; sr.push([x, 0.1, -3.2 - R(i + 1) * 3, R(i + 2) * 3, R(i + 3), 0, 0.3 + R(i + 4) * 0.6, 0.6]); }
  for (let i = 0; i < 200; i++) sp.push([-60 + i * 9 + R(i + 9) * 6, 0, -22 - R(i + 10) * 20, 0, R(i + 11) * 3, 0, 2 + R(i + 12) * 3, 8 + R(i + 13) * 18, 2 + R(i + 12) * 3]);
  for (let i = 0; i < 220; i++) bn.push([-60 + i * 8 + R(i + 60) * 6, 0.08, -2.2 - R(i + 61) * 3, R(i + 62), R(i + 63) * 3, 1.57, 0.6, 0.6, 0.6]);
  instance(new THREE.DodecahedronGeometry(1, 0), rockM, sr, true); instance(new THREE.ConeGeometry(1, 1, 6), rockM, sp.map(a => (a[1] = a[7] / 2, a)), true); instance(new THREE.CapsuleGeometry(0.05, 0.4, 2, 6), boneM, bn, true);
  for (let i = 0; i < 120; i++) { const x = -40 + i * 13; bx(0.3, 2.2, 0.3, rockM, x, 1.1, -4.2); at(new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), ghostM), x, 2.35, -4.2, false); }
  // arches over the river
  for (let i = 0; i < 60; i++) { const x = -20 + i * 30; const a = new THREE.Mesh(new THREE.TorusGeometry(5, 0.7, 6, 14, Math.PI), rockM); a.position.set(x, 0, -9); scene.add(a); } }
const GATE = new THREE.Group(); scene.add(GATE);
const hemi = new THREE.HemisphereLight(0xb8a0ff, 0x201820, 1.1); scene.add(hemi);
const key = new THREE.DirectionalLight(0xc0d0ff, 2.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -16, right: 16, top: 14, bottom: -12, near: 0.5, far: 90 }); key.shadow.bias = -0.0005; scene.add(key, key.target);
const mkSky = (c0, c1, c2, glow) => canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c0); gr.addColorStop(0.55, c1); gr.addColorStop(0.72, c2); gr.addColorStop(1, '#08060c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const sg = g.createRadialGradient(w * 0.5, h * 0.66, 0, w * 0.5, h * 0.66, w * 0.9); sg.addColorStop(0, glow); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 18; i++) { g.globalAlpha = 0.15 + Math.random() * 0.15; g.fillStyle = c1; g.beginPath(); g.ellipse(Math.random() * w, h * (0.15 + Math.random() * 0.45), 70 + Math.random() * 60, 9, 0, 0, 7); g.fill(); } g.globalAlpha = 1; });
// ---------- panels ----------
const V = 5.4, TFIN = 33;
const PANELS = [
  { name: 'FIGHTER', sub: 'Solves everything with fists.', col: '#ffa020', glow: 'rgba(255,170,40,0.6)', x0: 0, stamp: 'TOSSED', outT: 11.0, tS: 9.3, sky: mkSky('#1a0a08', '#5a2a1a', '#a0502a', 'rgba(255,140,60,.5)'), fog: 0x3a1a14, acc: null },
  { name: 'PANIC', sub: 'Screams first. Thinks never.', col: '#3aa8ff', glow: 'rgba(70,170,255,0.65)', x0: 500, stamp: 'CAUGHT', outT: 19.6, tS: 17.8, sky: mkSky('#060a1c', '#1a2a5a', '#3a5a8a', 'rgba(80,160,255,.45)'), fog: 0x142040, acc: null },
  { name: 'CALM', sub: 'Slow breath. Clear head.', col: '#ff2a3d', glow: 'rgba(255,55,70,0.7)', x0: 1000, stamp: '', outT: 99, tS: 99, sky: mkSky('#12040a', '#4a1430', '#8a2a3a', 'rgba(255,80,100,.45)'), fog: 0x2a1020, acc: 'hero' },
];
const [FIG, PAN, CAL] = PANELS;
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.08); P.ch.seed = P.x0; P.meters = t => Math.round(RX(P, Math.min(t, P.outT)) - P.x0); });
function RX(P, t) { if (P === CAL && t >= TFIN) return RXf(t); if (t < P.tS) return P.x0 + V * t; const r0 = P.x0 + V * P.tS; const m = Math.min(t - P.tS, 0.5); return r0 + V * (m - m * m / 1.0); }
const RZ = 0.9, DZ = -1.1, DS = 3.0;
const gapOf = (P, t) => P === CAL ? lerp(7.5, 4.2, ease(prog(t, 14, 32.7))) : lerp(8, 5.2, prog(t, 0, P.tS));
// dog track per panel
function dogX(P, t) { if (t < P.tS) return RX(P, t) - gapOf(P, t); const x0 = RX(P, P.tS) - gapOf(P, P.tS); const x1 = RX(P, P.tS + 1) - (P === FIG ? 3.6 : 1.2); const u = prog(t, P.tS, P.outT); return x0 + (x1 - x0) * (1 - (1 - u) * (1 - u)); }
// ---------- final: he stops, turns, plays; the dog falls asleep ----------
const TW = t => t < TFIN ? t : t < 35.0 ? TFIN + 0.35 * (t - TFIN) : TFIN + 0.35 * 2 + (t - 35.0);
const XH = () => RX(CAL, TFIN - 0.001) + 0.6;   // where he stops
function RXf(t) { const tw = TW(t); const x0 = CAL.x0 + V * TFIN; if (tw < TFIN + 0.12) return x0 + V * (tw - TFIN); const xs = x0 + V * 0.12; return t < 35.6 ? xs : xs + 1.6 * (t - 35.6); }
const SLEEP = t => ease(prog(t, 33.6, 35.2)), LIEk = t => ease(prog(t, 34.4, 35.4));
function dogFinal(t) { const tw = TW(t); const xa = CAL.x0 + V * TFIN - gapOf(CAL, TFIN); const xs = RXf(33.4) - 3.4; const x = tw < TFIN + 0.3 ? xa + V * (tw - TFIN) : lerp(xa + V * 0.3, xs, ease(prog(t, TFIN + 0.3 / 0.35, 34.6)));
  return { x, run: 1 - ease(prog(t, 33.9, 34.8)), sleep: SLEEP(t), lie: LIEk(t) }; }
const DOG = { x: 0, z: DZ, ph: 0, run: 1, lie: 0, sleep: 0, rage: 0, bite: 0, leapY: 0, leap: false, grey: 0 };
function setDog(P, t) { Object.assign(DOG, { z: DZ, run: 1, lie: 0, sleep: 0, rage: 0, bite: 0, leapY: 0, leap: false });
  if (P === CAL && t >= TFIN) { const f = dogFinal(t); Object.assign(DOG, { x: f.x, run: f.run, lie: f.lie, sleep: f.sleep, ph: TW(t) * 7 }); return; }
  DOG.x = dogX(P, t); const sp = (dogX(P, t + 0.05) - dogX(P, t - 0.05)) / 0.1; DOG.run = clamp(sp / V * 1.2); DOG.ph = DOG.x / (DS * 0.42);
  if (P === FIG) { DOG.rage = win(t, 9.6, 12.5, 0.2); DOG.bite = win(t, 10.75, 11.3, 0.08); }
  if (P === PAN) { const u = prog(t, 19.0, 19.6); if (u > 0 && u < 1) { DOG.leap = true; DOG.leapY = 1.4 * Math.sin(Math.PI * u); } DOG.rage = win(t, 18.0, 21, 0.2); DOG.bite = win(t, 19.5, 20.4, 0.1); }
  if (P === CAL) DOG.rage = win(t, 27.6, 29.4, 0.3) + prog(t, 30.5, 32.5) * 0.6; }
// ---------- runners ----------
function placeRunner(P, t) { const c = P.ch; c.root.visible = true; c.grey = 0; c.stone = 0; c.bodyCol = null; c.shadeCol = null; c.olCol = null; c.glowCol = P.glow; c.glowK = 0.45; c.acc = P.acc; c.prop = P === CAL ? 'lyre' : null; c.prop2 = null; c.alpha = 1; c.clipY = null; c.sz = 1; c.eyes = null;
  let x = RX(P, t), z = RZ, y = 0.02, pose = runPose(x * Math.PI / 1.15, 1), fw = [1, 0, 0];
  if (P === PAN && t > 13.5 && t < P.tS) pose = mixPose(pose, PANICP(t), 0.55 * prog(t, 13.5, 14.2));
  if (P === FIG && t > FIG.tS) { const u = ease(prog(t, FIG.tS, FIG.tS + 0.4)); pose = mixPose(runPose(x * Math.PI / 1.15, 0.6), t < 10.2 ? BEATCHEST(t) : SWING(t), u); fw = [Math.cos(u * Math.PI), 0, 0.3 * Math.sin(u * Math.PI)]; c.prop = u > 0.5 ? 'stick' : null;
    const f = prog(t, FIG.outT, FIG.outT + 1.2); c.grey = prog(t, FIG.outT - 0.1, FIG.outT + 0.4);
    if (f > 0) { const p = [x - 0.4 + 1.0 * f, 0.9 + 4.5 * Math.sin(Math.PI * Math.min(f, 1) * 0.65) + 0.4 * f, RZ - 6 * f]; const sp = -f * 10; pelAt(c, p, FLAIL_P, [Math.cos(sp), Math.sin(sp), 0], [-Math.sin(sp), Math.cos(sp), 0]); if (f >= 1) c.root.visible = false; return x; } }
  if (P === PAN && t > PAN.tS) { const u = prog(t, PAN.tS, PAN.tS + 0.35); pose = mixPose(mixPose(runPose(x * Math.PI / 1.15, 1), PANICP(t), 0.55), PRONE, ease(u)); y = 0.02 + 0.25 * Math.sin(Math.PI * u) * (1 - u); c.grey = prog(t, PAN.outT - 0.1, PAN.outT + 0.4); c.alpha = 1 - prog(t, 19.55, 19.75);
    if (u >= 1) pose = mixPose(PRONE, COWER(t), prog(t, 18.3, 18.7)); }
  if (P === CAL && t >= TFIN) { const tw = TW(t); const turn = ease(prog(tw, TFIN + 0.1, TFIN + 0.3)) * (1 - ease(prog(t, 35.3, 35.7))); pose = mixPose(runPose(x * Math.PI / 1.15, 1), mixPose(LOOKB(t), SWING(t * 0.4), 0.0), Math.min(1, turn * 1.2 + (t > 35.6 ? 0 : 0)));
    if (turn > 0.5) { pose = { lean: 0.05, head: 0.1 + 0.05 * Math.sin(t * 2), L: [0.1, -0.05, 0.14], R: [-0.08, 0, 0.14], aL: [1.0, 0.5, 0.9 + 0.2 * Math.sin(t * 7), 0], aR: [0.9, 0.6, 0.7, 0] }; }
    if (t > 35.6) pose = walkPose((x - XH()) * 4.2); fw = [Math.cos(turn * Math.PI), 0, 0.2 * Math.sin(turn * Math.PI)]; c.glowK = 0.75; c.glowCol = 'rgba(255,55,70,0.85)'; }
  runAt(c, x, z, pose, fw, y);
  if (P === FIG) { say(c, 'I FEAR NOTHING!', win(t, 3.6, 5.6, 0.15)); say(c, 'COME ON, DOG!', win(t, 9.4, 10.9, 0.12)); }
  if (P === PAN) { say(c, 'AAAAAAH!!', win(t, 14.0, 16.2, 0.12)); say(c, 'NO NO NO NO!', win(t, 17.9, 19.4, 0.12)); }
  if (P === CAL && t < TFIN) { say(c, 'BREATHE IN...', win(t, 23.6, 25.6, 0.15)); say(c, 'I KNOW WHAT IT NEEDS.', win(t, 29.8, 32.6, 0.15)); }
  if (P === CAL && t > 33.4 && t < 35.5) { const h = WPo(c.arms.R.hand); for (let i = 0; i < 2; i++) fx2.push(['notes', h.x - 0.4, h.y + 0.2, h.z, 1, '#ffd6e0', 5]); }
  return x; }
function setScene(P) { scene.background = P.sky; scene.fog.color.setHex(P.fog); PANELS.forEach(Q => Q.ch.root.visible = false); }
function PANEL_WORLD(P, t) { setScene(P); setDog(P, t); const x = placeRunner(P, t); styxT.offset.x = t * 0.01;
  const tc = Math.min(t, P.outT + 0.6); const cx = RX(P, tc) - 2.2; key.position.set(cx + 12, 18, 14); key.target.position.set(cx, 0, 0);
  if (P === FIG && t > 11 && t < 12.2) fx.push(['dust', RX(P, 11) - 0.4, 0.2, RZ, 11, 1.4]);
  if (P === PAN && t > 19.5 && t < 21) fx.push(['dust', RX(P, 19.6), 0.2, RZ, 19.55, 1.8]);
  fx.push(['motes', '#a0ffd8', '#c8a0ff', 12, -8]);
  return { cp: [cx, 2.2, 9.6], look: [cx, 2.0, 0], fov: 33 }; }
const FINAL_CH = CAL.ch;
function FINAL_WORLD(t) { setScene(CAL); setDog(CAL, t); const x = placeRunner(CAL, t); styxT.offset.x = t * 0.01; key.position.set(x + 12, 18, 14); key.target.position.set(x, 0, 0);
  if (DOG.sleep > 0.5) { const hx = DOG.x + 1.4 * DS * 0.5; for (let k = 0; k < 3; k++) fx2.push(['zzz', hx + k * 0.3, 2.4 - LIEk(t) * 0.9 + k * 0.2, DZ, 1]); }
  fx.push(['motes', '#ffd0e0', '#a0ffd8', 24, -8]);
  if (t < 35.0) return { cp: [x - 2.6, 2.3, 11.5], look: [x - 2.0, 1.9, -1], fov: 46 };
  const u = ease(prog(t, 35.0, 36.0)); return mixCam({ cp: [x + 4.6, 1.6, 3.0], look: [x - 4, 1.3, -0.8], fov: 52 }, { cp: [x + 4.0, 1.5, 2.8], look: [x - 5, 1.6, -1.0], fov: 50 }, u); }
// ---------- 2D toon Cerberus ----------
function drawDogHead(C, base, ang, sc, j) { const { L, m } = C; const g = DOG.grey; const FUR = j === 1 ? '#352c3e' : '#463a52', MZ = '#5e4e6a';
  const sleep = DOG.sleep, rage = DOG.rage, bite = DOG.bite; const op = Math.max(0.15 + 0.5 * rage, bite) * (1 - sleep) + 0.08 * Math.sin(T_ * 9 + j) * rage;
  const hc = [base[0] + Math.cos(ang) * 0.38 * sc, base[1] + Math.sin(ang) * 0.38 * sc - 0.25 * sleep]; const r = 0.19 * sc;
  tcap([L(...base), L(...hc)], m(0.2 * sc), FUR);
  const ear = L(hc[0] - 0.08 * sc, hc[1] + 0.2 * sc - 0.08 * sleep); tpoly([L(hc[0] - 0.14 * sc, hc[1] + 0.06 * sc), [ear[0], ear[1]], L(hc[0] + 0.02 * sc, hc[1] + 0.12 * sc)], shade(FUR, 0.8));
  tell(...L(...hc), m(r), m(r * 0.92), 0, FUR);
  const sn0 = [hc[0] + 0.12 * sc, hc[1] - 0.02 * sc], sn1 = [hc[0] + 0.33 * sc, hc[1] - 0.06 * sc]; tcap([L(...sn0), L(...sn1)], m(0.16 * sc), MZ);
  const jw0 = [hc[0] + 0.1 * sc, hc[1] - 0.09 * sc], jw1 = [hc[0] + 0.3 * sc, hc[1] - 0.12 * sc - 0.18 * sc * op]; if (op > 0.12) { tpoly([L(...sn0), L(sn1[0], sn1[1] - 0.04 * sc), L(...jw1), L(...jw0)], '#7a1020'); }
  tcap([L(...jw0), L(...jw1)], m(0.08 * sc), MZ);
  tdo(() => { const e = L(hc[0] + 0.06 * sc, hc[1] + 0.06 * sc), n = L(sn1[0] + 0.02 * sc, sn1[1] + 0.02 * sc); octx.fillStyle = TOL; octx.beginPath(); octx.arc(n[0], n[1], m(0.04 * sc), 0, 7); octx.fill();
    if (sleep > 0.6) { octx.strokeStyle = TOL; octx.lineWidth = m(0.025 * sc); octx.beginPath(); octx.arc(e[0], e[1] - m(0.02 * sc), m(0.045 * sc), 0.2, Math.PI - 0.2); octx.stroke(); }
    else { octx.fillStyle = g > 0.5 ? '#ccc' : '#ff3a20'; octx.shadowColor = 'rgba(255,60,20,1)'; octx.shadowBlur = m(0.12 * sc) * (1 - g); octx.beginPath(); octx.ellipse(e[0], e[1], m(0.05 * sc), m(0.04 * sc * (1 - 0.7 * sleep)), 0, 0, 7); octx.fill(); octx.shadowBlur = 0; octx.fillStyle = TOL; octx.beginPath(); octx.arc(e[0] + m(0.012 * sc), e[1], m(0.018 * sc), 0, 7); octx.fill();
      octx.strokeStyle = TOL; octx.lineWidth = m(0.03 * sc); octx.beginPath(); octx.moveTo(e[0] - m(0.07 * sc), e[1] - m(0.08 * sc)); octx.lineTo(e[0] + m(0.07 * sc), e[1] - m(0.03 * sc)); octx.stroke(); }
    if (op > 0.12) { octx.fillStyle = '#fff'; octx.strokeStyle = TOL; octx.lineWidth = 1.5; for (let i = 0; i < 3; i++) { const a = L(sn0[0] + (0.06 + i * 0.06) * sc, sn0[1] - 0.06 * sc); octx.beginPath(); octx.moveTo(a[0] - m(0.02 * sc), a[1]); octx.lineTo(a[0], a[1] + m(0.07 * sc)); octx.lineTo(a[0] + m(0.02 * sc), a[1]); octx.closePath(); octx.fill(); octx.stroke(); } } }); }
function drawCerberus(t) { const FUR = '#3e3448';
  const Q = { x: DOG.x, y: DOG.leapY, z: DOG.z, s: DS, d: 1, ph: DOG.ph, run: DOG.run, lie: DOG.lie, leap: DOG.leap };
  toonQuad(Q, { col: FUR, col2: '#2a2232', legW: 0.21, hipW: 0.4, midW: 0.38, chestW: 0.5, tailL: 0.7, pawCol: '#1a141e',
    behind: C => { const S = C.Sh; drawDogHead(C, [S[0] + 0.05, S[1] + 0.12], 0.95 - 0.5 * DOG.sleep, 0.85, 1); },
    mid: C => { const S = C.Sh; // spiked collar
      tcap([C.L(S[0] + 0.02, S[1] + 0.22), C.L(S[0] + 0.12, S[1] - 0.12)], C.m(0.1), '#7a1a1a');
      tdo(() => { octx.fillStyle = '#d8dce4'; octx.strokeStyle = TOL; octx.lineWidth = 2; for (let i = 0; i < 4; i++) { const p = C.L(lerp(S[0] + 0.02, S[0] + 0.12, i / 3) + 0.05, lerp(S[1] + 0.22, S[1] - 0.12, i / 3)); octx.beginPath(); octx.moveTo(p[0], p[1] - C.m(0.03)); octx.lineTo(p[0] + C.m(0.07), p[1]); octx.lineTo(p[0], p[1] + C.m(0.03)); octx.closePath(); octx.fill(); octx.stroke(); } }); },
    front: C => { const S = C.Sh; drawDogHead(C, [S[0] + 0.12, S[1] + 0.05], 0.35 - 0.6 * DOG.sleep + 0.15 * DOG.bite, 1.0, 0); drawDogHead(C, [S[0] + 0.1, S[1] - 0.08], -0.25 - 0.4 * DOG.sleep, 0.9, 2); } });
  tend(3.5); }
function TOON(t, ph) { if (ph === 0) drawCerberus(t); }
window.TOON = TOON;
SHAKE = t => 0.03 * win(t, 27.6, 29.4, 0.3) + 0.04 * pulse(t, 19.6, 0.25);
const CAPS3 = [[0.4, 4.75, 'THE GATES OF THE UNDERWORLD.', '#fff'], [5.1, 7.5, 'CERBERUS WOKE UP.', '#c8a0ff'], [7.6, 12.4, 'FIGHTER WANTED A FIGHT...', '#ffc878'], [12.6, 15.4, '...WITH THREE HEADS.', '#ffc878'],
  [15.6, 19.8, 'PANIC SCREAMED AND RAN WILD.', '#8fcaff'], [20.0, 23.3, 'IT SMELLS FEAR.', '#8fcaff'], [23.5, 27.6, 'CALM KEPT BREATHING.', '#ffb0b8'], [27.8, 32.75, 'THREE HEADS. ONE CALM MAN.', '#ff2a3d']];
const FINAL_PILL = 'CALM', FINAL_SUB = 'SLOW BREATH. CLEAR HEAD.';
const FINAL_TEXT = [[33.4, 35.0, 'HE PLAYED IT TO SLEEP.', '#fff', 40, 160], [35.3, 39.2, 'PANIC FEEDS THE BEAST.', RED, 52, 170]];
