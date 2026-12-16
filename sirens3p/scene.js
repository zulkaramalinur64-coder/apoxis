// ================= SIRENS — 3 panels: MOTIVATION / EGO / DISCIPLINE run along the shore. The song lures. Earplugs win. 40 s =================
renderer.toneMappingExposure = 1.3; BLOOM = 0.55;
scene.fog = new THREE.FogExp2(0x203048, 0.02);
// ---------- textures ----------
const sandT = TX(512, 512, (g, w, h) => { g.fillStyle = '#8a7a62'; g.fillRect(0, 0, w, h); for (let i = 0; i < 20000; i++) { g.fillStyle = `hsl(${30 + Math.random() * 15},${15 + Math.random() * 15}%,${30 + Math.random() * 25}%)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } for (let i = 0; i < 60; i++) { g.strokeStyle = 'rgba(60,50,40,.25)'; g.lineWidth = 2; g.beginPath(); const y = Math.random() * h; g.moveTo(0, y); for (let x = 0; x < w; x += 20) g.lineTo(x, y + 4 * Math.sin(x * 0.05 + i)); g.stroke(); } }, [200, 10]);
const waterT = TX(512, 512, (g, w, h) => { g.fillStyle = '#16384e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.strokeStyle = `rgba(${Math.random() < 0.5 ? '120,190,220' : '8,20,34'},${0.2 + Math.random() * 0.3})`; g.lineWidth = 1 + Math.random() * 2; const x = Math.random() * w, y = Math.random() * h, l = 8 + Math.random() * 30; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 3, x + l, y); g.stroke(); } }, [120, 40]);
const rockM = std(0x3a3e48, 0.9, 0, { flatShading: true }), rock2 = std(0x4a4a50, 0.9, 0, { flatShading: true }), kelpM = std(0x1e4a3a, 0.9, 0, { flatShading: true });
{ const gr = new THREE.Mesh(new THREE.PlaneGeometry(2400, 60), std(0xffffff, 0.95, 0, { map: sandT })); gr.rotation.x = -Math.PI / 2; gr.position.set(800, 0, 28); gr.receiveShadow = true; scene.add(gr); }
const WATER = new THREE.Mesh(new THREE.PlaneGeometry(2400, 300), std(0xffffff, 0.12, 0.35, { map: waterT, color: 0x6a9ab8 })); WATER.rotation.x = -Math.PI / 2; WATER.position.set(800, 0.03, -152); WATER.receiveShadow = true; scene.add(WATER);
const FOAM = new THREE.Mesh(new THREE.PlaneGeometry(2400, 0.5), new THREE.MeshBasicMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.55 })); FOAM.rotation.x = -Math.PI / 2; FOAM.position.set(800, 0.04, -2.1); scene.add(FOAM);
// shore rocks, sea stacks, distant lighthouse, kelp
{ const sr = [], st = [], kl = [];
  for (let i = 0; i < 500; i++) { const x = -60 + i * 3.6 + R(i) * 3; sr.push([x, 0.1, -2.2 - R(i + 1) * 1.5, R(i + 2) * 3, R(i + 3), 0, 0.3 + R(i + 4) * 0.5, 0.6]);
    if (i % 3 === 0) sr.push([x + 1, 0.2, 2.6 + R(i + 5) * 4, R(i + 6) * 3, 0, 0, 0.4 + R(i + 7) * 0.8, 0.7]); }
  for (let i = 0; i < 160; i++) st.push([-60 + i * 11 + R(i + 9) * 8, 2.5, -9 - R(i + 10) * 30, R(i + 11) * 3, 0, 0, 1.2 + R(i + 12) * 1.6, 2.2 + R(i + 13) * 2]);
  for (let i = 0; i < 300; i++) kl.push([-60 + i * 6 + R(i + 20) * 4, 0.25, -2.6 - R(i + 21) * 3, 0, (R(i) - 0.5) * 0.5, (R(i + 1) - 0.5) * 0.5, 0.5, 1.2]);
  instance(new THREE.DodecahedronGeometry(1, 0), rockM, sr, true); instance(new THREE.DodecahedronGeometry(1, 0), rock2, st, true); instance(new THREE.ConeGeometry(0.08, 0.8, 4), kelpM, kl);
  const hl = []; for (let i = 0; i < 90; i++) hl.push([-90 + i * 26, 0, -150 - R(i + 50) * 30, 0, 0, 0, 1, 8 + R(i + 51) * 14, 26 + R(i + 52) * 14, 12]); instance(new THREE.IcosahedronGeometry(1, 1), std(0x1a2230, 1, 0, { flatShading: true }), hl);
  for (let k = 0; k < 4; k++) { const lx = 150 + k * 300; const lh = at(new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.4, 12, 10), std(0xe8e0d8, 0.7)), lx, 6, -60); bx(2.2, 1.6, 2.2, std(0x30343a), lx, 12.6, -60); at(new THREE.Mesh(new THREE.SphereGeometry(0.7, 12, 8), EM(0xfff0b0, 6)), lx, 12.8, -60, false); }
  // cliff wall behind the camera side for the final front shot
  const cl = []; for (let i = 0; i < 300; i++) cl.push([-60 + i * 6, 2 + R(i + 70) * 2, 9 + R(i + 71) * 4, R(i + 72) * 3, 0, 0, 2.5 + R(i + 73) * 1.5, 1.5]); instance(new THREE.DodecahedronGeometry(1, 0), rock2, cl, true); }
// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0xa8c0e8, 0x2a2420, 1.0); scene.add(hemi);
const key = new THREE.DirectionalLight(0xd0e0ff, 2.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -14, right: 14, top: 12, bottom: -12, near: 0.5, far: 80 }); key.shadow.bias = -0.0005; scene.add(key, key.target);
const rim = new THREE.PointLight(0xff8ad8, 4, 9, 1.5); scene.add(rim);
// ---------- sirens ----------
const sirSkin = std(0x9ad4d0, 0.45, 0, { flatShading: true }), sirHair = std(0x3a2a7a, 0.6, 0, { flatShading: true }), sirTail = std(0x2a8a8a, 0.3, 0.4, { flatShading: true }), finM = std(0x40c0b0, 0.3, 0.3, { side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
const sirEye = std(0xff70d0, 0.3, 0, { emissive: 0xff60d0, emissiveIntensity: 3 }), mouthM = std(0x200810, 0.6);
function makeSiren(i) { const s = makeGiant({ s: 1.75, mat: sirSkin, torsoR: 0.085, chestX: 0.9, chestZ: 1.15, armR: 0.042, head: (hg, ch) => {
    blob(hg, 0.15, 0.165, 0.14, 0, 0, 0, sirSkin); for (const z of [-0.055, 0.055]) blob(hg, 0.03, 0.02, 0.025, 0.135, 0.02, z, sirEye);
    ch.mouth = blob(hg, 0.03, 0.012, 0.045, 0.14, -0.07, 0, mouthM);
    blob(hg, 0.17, 0.12, 0.17, -0.04, 0.07, 0, sirHair); ch.hairBack = []; for (let k = 0; k < 5; k++) ch.hairBack.push(blob(hg, 0.06, 0.2, 0.05, -0.12, -0.12 - k * 0.02, (k - 2) * 0.05, sirHair)); } });
  for (const sd of ['L', 'R']) s.legs[sd].hip.visible = false;
  s.tail = makeChain(16, sirTail); s.fin = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.7, 3), finM); s.fin.scale.z = 0.15; scene.add(s.fin); return s; }
const SIR = [makeSiren(0), makeSiren(1)];
function poseSiren(s, x, y, z, t, o = {}) { s.st = o; const sing = o.sing || 0, rage = o.rage || 0, reach = o.reach || 0, lunge = o.lunge || 0;
  const p = { lean: 0.1 - 0.25 * sing + 0.4 * lunge, head: -0.15 - 0.15 * sing + 0.2 * rage, L: [0, 0], R: [0, 0],
    aL: [0.4 + 0.5 * sing + 1.6 * reach + 0.3 * Math.sin(t * 2), 0.9 + 0.3 * sing, 0.5 - 0.3 * reach, 0], aR: [0.3 + 0.6 * sing + 1.7 * reach + 0.3 * Math.sin(t * 2 + 1), 0.9 + 0.3 * sing, 0.6 - 0.3 * reach, 0] };
  applyPose(s, p); orient(s, o.fwd || [0.25, 0, 1]); s.root.position.set(x, y, z); s.root.updateMatrixWorld(true);
  s.mouth.scale.set(0.03, 0.012 + 0.03 * sing + 0.05 * rage, 0.045);
  s.hairBack.forEach((h, k) => { h.rotation.x = 0.3 * Math.sin(t * 2 + k) + rage * (k - 2) * 0.4; h.rotation.z = 0.3 + 0.2 * Math.sin(t * 1.5 + k); });
  const pel = new THREE.Vector3(); s.pelvis.getWorldPosition(pel);
  setChain(s.tail, u => [pel.x - 0.1 - u * 1.4 * (1 - 0.5 * lunge), pel.y - 0.1 - u * (1.2 - 1.4 * lunge), pel.z - u * 0.5 + 0.25 * Math.sin(t * 5 - u * 4) * u], u => lerp(0.2, 0.06, u));
  const e = s.tail.L[15].position; s.fin.position.copy(e); s.fin.position.x -= 0.25; s.fin.rotation.set(0, 0, Math.PI / 2 + 0.4 * Math.sin(t * 5)); }
const sirHead = s => { const v = new THREE.Vector3(0.15, 0.0, 0); s.headG.localToWorld(v); return v; };
// ---------- skies ----------
const mkSky = (c0, c1, c2, moon, mx = 0.3, my = 0.3, mr = 34) => canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c0); gr.addColorStop(0.5, c1); gr.addColorStop(0.68, c2); gr.addColorStop(1, '#0a0c12'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 140; i++) { g.globalAlpha = Math.random() * 0.7; g.fillRect(Math.random() * w, Math.random() * h * 0.5, 1.5, 1.5); } g.globalAlpha = 1;
  const sg = g.createRadialGradient(w * mx, h * my, 0, w * mx, h * my, mr * 4); sg.addColorStop(0, moon); sg.addColorStop(0.25, moon.replace(/[\d.]+\)$/, '.35)')); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, h);
  g.fillStyle = moon; g.beginPath(); g.arc(w * mx, h * my, mr, 0, 7); g.fill();
  for (let i = 0; i < 10; i++) { g.globalAlpha = 0.15 + Math.random() * 0.1; g.fillStyle = c1; g.beginPath(); g.ellipse(Math.random() * w, h * (0.2 + Math.random() * 0.4), 60 + Math.random() * 50, 7, 0, 0, 7); g.fill(); } g.globalAlpha = 1; });
// ---------- panels ----------
const V = 5.5, TFIN = 33;
const PANELS = [
  { name: 'MOTIVATION', sub: 'Runs on feelings.', col: '#3aa8ff', glow: 'rgba(70,170,255,0.65)', x0: 0, stamp: 'LURED', outT: 11.6, tS: 9.6, sky: mkSky('#040a1a', '#16305a', '#3a5a8a', 'rgba(240,246,255,1)'), fog: 0x1a3050, acc: null },
  { name: 'EGO', sub: "Thinks he's immune.", col: '#b46bff', glow: 'rgba(180,110,255,0.65)', x0: 500, stamp: 'LURED', outT: 19.6, tS: 17.8, sky: mkSky('#0e0620', '#3a1a5a', '#8a4a8a', 'rgba(255,220,250,1)', 0.7, 0.28), fog: 0x3a2048, acc: 'glasses' },
  { name: 'DISCIPLINE', sub: 'Ears shut. Eyes forward.', col: '#ff2a3d', glow: 'rgba(255,55,70,0.7)', x0: 1000, stamp: '', outT: 99, tS: 99, sky: mkSky('#100608', '#4a1a1a', '#d0603a', 'rgba(255,220,160,1)', 0.75, 0.6, 46), fog: 0x4a2a28, acc: 'hero', prop2: 'earmuffs' },
];
const [MOT, EGO, DIS] = PANELS;
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.08); P.ch.seed = P.x0; P.meters = t => RX(P, t) - P.x0; });
function RX(P, t) { if (t < P.tS) return P.x0 + V * t; const r0 = P.x0 + V * P.tS; const m = Math.min(t - P.tS, 0.5); return r0 + V * (m - m * m / 1.0); }
const RZ = (P, t) => P === MOT ? lerp(0.8, -2.7, ease(prog(t, 10.3, 11.8))) : P === EGO ? lerp(0.8, -2.5, ease(prog(t, 18.9, 19.8))) : 0.8;
// siren tracks: A swims just behind-left in the water, B ahead
function sirenState(P, t, k) { const rx = RX(P, Math.min(t, P.tS)) + (t > P.tS ? 0 : 0); const sw = t < P.tS ? 0 : 1;
  let x = (k ? rx + 2.0 : rx - 1.4) + 0.3 * Math.sin(t * 0.8 + k * 2), z = k ? -3.4 : -2.9, y = -0.72 + 0.05 * Math.sin(t * 2 + k);
  if (t < 1.2) y = lerp(-2.0, y, ease(prog(t, 0.2 + k * 0.3, 1.2 + k * 0.3)));
  const tgtSing = P === MOT ? win(t, 7.6, 12.0, 0.3) : P === EGO ? win(t, 15.8, 19.4, 0.3) : win(t, 23.4, 27.5, 0.3) + (t > 30 ? 1 : 0);
  const rage = P === DIS ? ease(prog(t, 27.6, 30.5)) : 0; let reach = 0, lunge = 0, fwd = [0.25, 0, 1];
  if (P === EGO && k === 0 && t > 19.0) { const u = ease(prog(t, 19.0, 19.6)); x = lerp(x, RX(P, t) - 0.4, u); z = lerp(z, -2.4, u); reach = u; y += 0.25 * u - 1.3 * ease(prog(t, 19.7, 20.5)); }
  if (P === MOT && k === 1 && t > 11.2) { reach = ease(prog(t, 11.2, 11.6)) * (1 - prog(t, 12.6, 13.2)); }
  if (P === DIS && t > 27.6) { x = RX(P, t) + (k ? 1.6 : -1.0) + 0.4 * Math.sin(t * 2 + k); z = lerp(z, k ? -2.9 : -2.7, rage); reach = rage * (0.6 + 0.4 * Math.sin(t * 4 + k)); fwd = [0.6, 0, 1]; }
  return { x, y, z, sing: tgtSing, rage, reach, lunge, fwd }; }
// final: they leap out of the sea and crash behind him
const LEAP = [33.35, 33.85], TW = t => t < TFIN ? t : t < 35.0 ? TFIN + 0.35 * (t - TFIN) : TFIN + 0.35 * 2 + (t - 35.0);
const RXf = t => RX(DIS, TFIN) + V * (TW(t) - TFIN);
function finalSiren(t, k) { const x0 = RX(DIS, TFIN) + (k ? 1.2 : -1.0), z0 = k ? -3.0 : -2.8; const a = LEAP[k], tw = TW(t), ta = TW(a); const u = prog(tw, ta, ta + 0.75);
  if (u <= 0) return { x: x0 + V * 0.5 * (tw - TFIN), y: -0.72, z: z0, sing: 1, rage: 1, reach: 0.8, lunge: 0, fwd: [0.6, 0, 1] };
  const xs = x0 + V * 0.5 * (ta - TFIN), xe = RXf(a) + 0.4 + k * 0.6; return { x: lerp(xs, xe, u), y: -0.72 + 2.2 * Math.sin(Math.PI * u) - 0.9 * u * u, z: lerp(z0, 0.2 + k * 0.4, u) - (u > 0.9 ? 0 : 0), sing: 0, rage: 1, reach: 1, lunge: Math.sin(Math.PI * Math.min(u * 1.4, 1)), fwd: [0.4, 0.2, 1] }; }
const WALKP = ph => { const p = gaitPose(ph, false); p.head = 0.2; p.aL = [0.9, 0.3, 0.3, 0]; p.aR = [1.0, 0.3, 0.3, 0]; return p; };
function placeRunner(P, t) { const c = P.ch; c.root.visible = true; c.grey = 0; c.stone = 0; c.bodyCol = null; c.shadeCol = null; c.glowCol = P.glow; c.glowK = 0.45; c.acc = P.acc; c.prop = null; c.prop2 = P.prop2 || null; c.alpha = 1; c.clipY = null; c.sz = 1; c.eyes = null;
  const x = t >= TFIN && P === DIS ? RXf(t) : RX(P, t), z = RZ(P, t);
  let pose = runPose(x * Math.PI / 1.15, 1, P === DIS && t > 27 && t < TFIN ? prog(t, 27, 32) * 0.6 : 0), fw = [1, 0, 0], y = 0.02;
  if (t > P.tS) { const ws = P === MOT ? 10.3 : 18.9; const u = ease(prog(t, P.tS + 0.05, P.tS + 0.5)); const dz = (RZ(P, t + 0.05) - RZ(P, t - 0.05)) / 0.1;
    pose = mixPose(runPose(RX(P, P.tS) * Math.PI / 1.15, 0.6), t < ws ? (P === MOT ? TIRED(t) : BEATCHEST(t)) : WALKP(t * 7), u); if (t >= ws) fw = [0.35, 0, -1]; else fw = [Math.cos(u * 0.9), 0, -Math.sin(u * 0.9)];
    const sink = P === MOT ? ease(prog(t, 11.4, 12.6)) * 1.7 : ease(prog(t, 19.7, 20.3)) * 1.9; y = 0.02 - sink - (z < -2.1 ? 0.2 * prog(z, -2.1, -2.7) : 0); c.clipY = 0.03; c.grey = prog(t, P.outT - 0.1, P.outT + 0.5);
    c.eyes = t > ws - 0.6 && t < P.outT + 0.5 ? '#ff7ad8' : null; if (sink > 1.6) c.root.visible = false; }
  runAt(c, x, z, pose, fw, y);
  if (P === MOT) { say(c, 'JUST 5 MINUTES...', win(t, 9.9, 11.3, 0.15)); }
  if (P === EGO) { say(c, 'I CAN HANDLE IT.', win(t, 16.7, 18.0, 0.15)); say(c, "SHE'S SINGING FOR ME!", win(t, 18.1, 19.5, 0.15)); }
  if (P === DIS && t < TFIN) { say(c, "CAN'T HEAR YOU.", win(t, 24.6, 26.6, 0.15)); say(c, 'KEEP MOVING.', win(t, 29.8, 32.6, 0.15)); }
  return x; }
const SONG = { [0]: [[7.7, 9.5, 'YOU WORKED SO HARD...'], [9.6, 11.4, 'REST WITH US...']], [1]: [[15.9, 17.7, "YOU'RE STRONGER THAN THEM..."], [17.8, 19.0, 'COME CLOSER, KING...']], [2]: [[23.5, 25.2, 'STOP...'], [25.3, 27.4, 'JUST ONE BREAK...'], [27.6, 30.0, 'STOP! STOP!']] };
function setSky(P) { scene.background = P.sky; scene.fog.color.setHex(P.fog); }
function world(P, t, sirens) { setSky(P); PANELS.forEach(Q => Q.ch.root.visible = false); waterT.offset.set(t * 0.012, t * 0.03); FOAM.material.opacity = 0.4 + 0.2 * Math.sin(t * 2);
  sirens.forEach((st, k) => { poseSiren(SIR[k], st.x, st.y, st.z, t, st); sirEye.emissive.setHex(st.rage > 0.5 ? 0xff2020 : 0xff60d0); sirEye.color.setHex(st.rage > 0.5 ? 0xff3030 : 0xff70d0);
    if (st.sing > 0.05 && st.y > -1.2) { const h = sirHead(SIR[k]); fx.push(['notes', h.x + 0.3, h.y, h.z + 0.5, st.sing, st.rage > 0.5 ? '#ff5050' : '#ff9ad8', 4]); }
    if (st.y > -0.95) fx.push(['splash', st.x, 0.05, st.z, Math.floor(t * 1.5) / 1.5, 0.25]); });
  const pi = PANELS.indexOf(P); for (const [a, b, s] of SONG[pi]) say(SIR[(a * 3 | 0) % 2], s, win(t, a, b, 0.15) * (t < P.outT + 0.3 ? 1 : 0), '#ffc8ec'); }
function PANEL_WORLD(P, t) { const ss = [sirenState(P, t, 0), sirenState(P, t, 1)]; world(P, t, ss); const x = placeRunner(P, t);
  const tc = Math.min(t, P.outT + 0.6); const cx = RX(P, tc) + 0.4; key.position.set(cx + 15, 16, 12); key.target.position.set(cx, 0, 0); rim.position.set(cx, 1.5, -1); rim.color.setHex(P === DIS && t > 27.6 ? 0xff3030 : 0xff8ad8);
  if (P === EGO && t > 19.6 && t < 20.6) fx.push(['splash', RX(P, 19.6), 0.05, -2.5, 19.65, 1.0]); if (P === MOT && t > 12.3 && t < 13.4) fx.push(['splash', RX(P, 12.3), 0.05, -2.7, 12.35, 0.6]);
  fx.push(['motes', '#cfe8ff', '#ffd8f0', 10, -10]);
  return { cp: [cx, 1.35, 5.6], look: [cx - 0.2, 1.0, -1.8], fov: 38 }; }
const FINAL_CH = DIS.ch;
function FINAL_WORLD(t) { const ss = [finalSiren(t, 0), finalSiren(t, 1)]; world(DIS, t, ss); const x = placeRunner(DIS, t); const c = DIS.ch; c.glowK = 0.75; c.glowCol = 'rgba(255,55,70,0.8)';
  key.position.set(x + 15, 16, 12); key.target.position.set(x, 0, 0); rim.position.set(x, 1.5, 1); rim.color.setHex(0xff3030);
  LEAP.forEach((a, k) => { const ta = TW(a) + 0.75; const tl = t < 35 ? TFIN + (ta - TFIN) / 0.35 : ta - 0.7 + 2.0; if (t > tl && t < tl + 1.4) fx.push(['splash', ss[k].x, 0.05, ss[k].z, tl, 1.2]); });
  if (t > 35 && t < 37) fx.push(['speed', 0.35]); fx.push(['motes', '#ffe0c0', '#ffd8f0', 24, -10]);
  if (t < 35.0) return { cp: [x - 0.6, 2.4, 8.2], look: [x - 0.3, 1.1, -1.3], fov: 50 };
  const u = ease(prog(t, 35.0, 36.0)); return mixCam({ cp: [x + 5, 1.8, 3.0], look: [x - 4, 1.1, -0.8], fov: 54 }, { cp: [x + 4.2 + 0.4 * (t - 36), 1.5, 2.6], look: [x - 5, 1.4, -1.0], fov: 50 }, u); }
SHAKE = t => LEAP.reduce((s, a) => s + 0.05 * pulse(t, TFIN + (TW(a) + 0.75 - TFIN) / 0.35, 0.3), 0);
const CAPS3 = [[0.4, 4.75, 'RUN THE SHORE. DON\'T LISTEN.', '#fff'], [5.1, 7.5, 'THE SIRENS ARE SINGING.', '#ffc8ec'], [7.6, 12.4, 'MOTIVATION NEEDS A REASON TO STOP...', '#8fcaff'], [12.6, 15.4, '...AND THE SONG GAVE ONE.', '#8fcaff'],
  [15.6, 19.8, 'EGO THINKS IT CAN HANDLE IT.', '#d3a6ff'], [20.0, 23.3, 'IT COULDN\'T.', '#d3a6ff'], [23.5, 27.6, 'DISCIPLINE CAN\'T HEAR THEM.', '#ffb0b8'], [27.8, 32.75, 'NOW THEY WANT HIM BADLY...', '#ff2a3d']];
const FINAL_PILL = 'DISCIPLINE', FINAL_SUB = 'EARS SHUT. EYES FORWARD.';
const FINAL_TEXT = [[33.4, 35.0, 'THE SONG NEVER REACHED HIM.', '#fff', 40, 160], [35.3, 39.2, "DON'T LISTEN. KEEP MOVING.", RED, 52, 170]];
// ---------- 2D toon sirens ----------
SIR.forEach(s => { hideMeshes(s.root); hideMeshes(s.tail.g); s.fin.visible = false; });
function drawSiren(s, t) { if (!s.root.visible) return; const o = s.st || {}; const rage = o.rage || 0, sing = o.sing || 0;
  const pel = WPo(s.pelvis); const clipW = pel.z < -2.0; let cy = null; if (clipW) cy = SP(new THREE.Vector3(pel.x, 0.04, pel.z)).y;
  const SK = rage > 0.5 ? '#8fc8c4' : '#a8e4dc', HR = '#6a3ac0', TLc = '#2aa89a', FIN = '#5ae0c8';
  toonGiant(s, { col: SK, legs: false, shadow: false, armW: 0.075, hipW: 0.2, chestW: 0.2, neckW: 0.09, headR: 0.16,
    back: C => { const pts = chainPts(s.tail); tcap(pts.map(PS), pts.map((p, i) => 2 * s.tail.L[i].scale.x * kAt(SP(p))), TLc);
      const e = pts[pts.length - 1], e2 = pts[pts.length - 3]; const a = PS(e), b = PS(e2); const dx = a[0] - b[0], dy = a[1] - b[1], L = Math.hypot(dx, dy) || 1; const fl = C.m(0.32), fw = C.m(0.22) * (1 + 0.2 * Math.sin(t * 6));
      tpoly([[a[0] - dx / L * C.m(0.05), a[1] - dy / L * C.m(0.05)], [a[0] + dx / L * fl - dy / L * fw, a[1] + dy / L * fl + dx / L * fw], [a[0] + dx / L * fl * 0.6, a[1] + dy / L * fl * 0.6], [a[0] + dx / L * fl + dy / L * fw, a[1] + dy / L * fl - dx / L * fw]], FIN);
      // long hair flowing behind
      const H = WPo(s.headG); const hp = s.hairBack.map(h => PS(WPo(h))); const top = PS(H.clone().add(new THREE.Vector3(0, 0.12 * C.s, 0))); const mid = hp[2]; const end = [mid[0] - C.fs * C.m(0.15), mid[1] + C.m(0.32)];
      tcap([top, [ (top[0] + mid[0]) / 2 - C.fs * C.m(0.08), (top[1] + mid[1]) / 2 ], mid, end], [C.m(0.34), C.m(0.3), C.m(0.22), C.m(0.08)], HR); },
    mid: C => { for (const k of [-1, 1]) { const c = PS(C.pel.clone().lerp(C.nk, 0.72)); tell(c[0] + k * C.m(0.06) + C.fs * C.m(0.04), c[1], C.m(0.05), C.m(0.045), 0, '#ff8ac8'); } },
    head: C => { const { H, r } = C; tell(H[0] - C.fs * r * 0.2, H[1] - r * 0.35, r * 1.1, r * 0.75, 0, HR); tell(H[0], H[1], r, r * 1.05, 0, SK);
      toonFace(C, { eye: rage > 0.5 ? '#ff4040' : '#ff9ae0', glow: rage > 0.5 ? 'rgba(255,40,40,1)' : 'rgba(255,120,220,1)', glowK: 0.8, slit: rage > 0.5, brow: rage > 0.5, mouth: true, open: Math.max(sing * (0.5 + 0.3 * Math.sin(t * 9)), rage), smile: rage < 0.5, fangs: rage > 0.5 }); } });
  if (clipW) { octx.save(); octx.beginPath(); octx.rect(0, 0, W, cy); octx.clip(); tend(3); octx.restore(); } else tend(3); }
function TOON(t, ph) { if (ph === 0) SIR.forEach(s => drawSiren(s, t)); }
window.TOON = TOON;
