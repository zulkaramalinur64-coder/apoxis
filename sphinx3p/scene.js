// ================= SPHINX — 3 panels: PANIC / EGO / THINKER meet the sphinx and her riddle. The thinker walks through. 40 s =================
renderer.toneMappingExposure = 1.25; BLOOM = 0.5;
scene.fog = new THREE.FogExp2(0xd8a070, 0.012);
const sandT = TX(512, 512, (g, w, h) => { g.fillStyle = '#c89a5a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 20000; i++) { g.fillStyle = `hsl(${30 + Math.random() * 10},${40 + Math.random() * 20}%,${45 + Math.random() * 20}%)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } for (let i = 0; i < 50; i++) { g.strokeStyle = 'rgba(120,80,40,.25)'; g.lineWidth = 2; g.beginPath(); const y = Math.random() * h; g.moveTo(0, y); for (let x = 0; x < w; x += 20) g.lineTo(x, y + 5 * Math.sin(x * 0.04 + i)); g.stroke(); } }, [200, 20]);
{ const gr = new THREE.Mesh(new THREE.PlaneGeometry(2400, 120), std(0xffffff, 0.95, 0, { map: sandT })); gr.rotation.x = -Math.PI / 2; gr.position.set(800, 0, -20); gr.receiveShadow = true; scene.add(gr); }
const stoneM = std(0xc8a070, 0.9, 0, { flatShading: true }), stone2 = std(0xa07850, 0.9, 0, { flatShading: true }), palmM = std(0x3a6a2a, 0.8, 0, { flatShading: true }), barkM = std(0x6a4a2a, 0.9, 0, { flatShading: true });
{ const rk = [], col = [], py = [];
  for (let i = 0; i < 400; i++) rk.push([-60 + i * 4 + R(i) * 3, 0.1, -2.6 - R(i + 1) * 4, R(i + 2) * 3, R(i + 3), 0, 0.3 + R(i + 4) * 0.5, 0.5]); instance(new THREE.DodecahedronGeometry(1, 0), stone2, rk, true);
  for (let i = 0; i < 160; i++) { const x = -40 + i * 10 + R(i + 5) * 4; const h = R(i + 6) < 0.3 ? 1 + R(i + 7) * 2 : 4.5; col.push([x, h / 2, -4.6, 0, 0, R(i + 8) < 0.2 ? 0.3 : 0, 0.45, h, 0.45]); } instance(new THREE.CylinderGeometry(1, 1, 1, 10), stoneM, col, true);
  for (let i = 0; i < 40; i++) { const x = -60 + i * 50 + R(i + 9) * 20, z = -70 - R(i + 10) * 40, s = 14 + R(i + 11) * 14; py.push([x, s * 0.5, z, 0, Math.PI / 4, 0, s, s, s]); } instance(new THREE.ConeGeometry(1, 1, 4), std(0xd8a868, 0.9, 0, { flatShading: true }), py, true);
  for (let i = 0; i < 70; i++) { const x = -40 + i * 24 + R(i + 20) * 8, z = -9 - R(i + 21) * 8; cylBetween([x, 0, z], [x + 0.8, 5, z], 0.18, 0.12, barkM); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28; cylBetween([x + 0.8, 5, z], [x + 0.8 + Math.cos(a) * 2, 4.2, z + Math.sin(a) * 2], 0.25, 0.03, palmM); } } }
const hemi = new THREE.HemisphereLight(0xffe8c8, 0x806040, 1.2); scene.add(hemi);
const key = new THREE.DirectionalLight(0xfff0d0, 2.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -16, right: 16, top: 14, bottom: -12, near: 0.5, far: 90 }); key.shadow.bias = -0.0005; scene.add(key, key.target);
const mkSky = (c0, c1, c2, sun, mx = 0.3, my = 0.3, mr = 40) => canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c0); gr.addColorStop(0.55, c1); gr.addColorStop(0.7, c2); gr.addColorStop(1, '#a07040'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const sg = g.createRadialGradient(w * mx, h * my, 0, w * mx, h * my, mr * 4); sg.addColorStop(0, sun); sg.addColorStop(0.25, sun.replace(/[\d.]+\)$/, '.35)')); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, h); g.fillStyle = sun; g.beginPath(); g.arc(w * mx, h * my, mr, 0, 7); g.fill(); });
// ---------- panels ----------
const V = 5.4, TFIN = 33;
const PANELS = [
  { name: 'PANIC', sub: 'Answers before thinking.', col: '#3aa8ff', glow: 'rgba(70,170,255,0.65)', x0: 0, stamp: 'EATEN', outT: 11.0, arr: 8.8, sky: mkSky('#3a7ac8', '#9ac8e8', '#f0d8b0', 'rgba(255,255,230,1)'), fog: 0xc8b8a0, acc: null },
  { name: 'EGO', sub: 'Too smart for riddles.', col: '#b46bff', glow: 'rgba(180,110,255,0.65)', x0: 500, stamp: 'SMACKED', outT: 19.6, arr: 16.4, sky: mkSky('#4a3a8a', '#c88ab8', '#f0c0a0', 'rgba(255,230,240,1)', 0.7, 0.32), fog: 0xc8a0a8, acc: 'glasses', prop2: 'crown' },
  { name: 'THINKER', sub: 'Thinks first. Acts once.', col: '#ff2a3d', glow: 'rgba(255,55,70,0.7)', x0: 1000, stamp: '', outT: 99, arr: 22.8, sky: mkSky('#6a2a3a', '#e07050', '#f8c070', 'rgba(255,240,200,1)', 0.75, 0.42, 50), fog: 0xd89070, acc: 'hero' },
];
const [PAN, EGO, THK] = PANELS;
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.08); P.ch.seed = P.x0; P.XS = P.x0 + V * P.arr + 0.5 + 3.4; P.meters = t => Math.round(RX(P, Math.min(t, P.outT)) - P.x0); });
function RX(P, t) { const ta = P.arr; if (t < ta) return P.x0 + V * t; const r0 = P.x0 + V * ta; const m = Math.min(t - ta, 0.5); return r0 + V * (m - m * m / 1.0); }   // stops 1.35 m after arr (decel)
const RZ = 0.9, SZ = -0.6, SS = 2.6;
const SPH = { x: 0, lie: 0.75, leap: false, y: 0, run: 0, ph: 0, pounce: 0, swat: 0, open: 0, lean: 0, stone: 0, crumble: 0, think: 0, shock: 0 };
const sphNeck = new THREE.Object3D(); scene.add(sphNeck); const SPHC = { root: { visible: true }, neck: sphNeck };
function setSphinx(P, t) { Object.assign(SPH, { x: P.XS, lie: 0.75, leap: false, y: 0, run: 0, pounce: 0, swat: 0, open: 0.1, stone: 0, crumble: 0, shock: 0, lean: 0 });
  const ask = win(t, P.arr - 0.2, P.arr + 1.8, 0.15) + (P === THK ? win(t, 24.2, 25.6, 0.15) : 0); SPH.open = Math.max(SPH.open, ask * (0.3 + 0.3 * Math.abs(Math.sin(t * 8))));
  if (P === PAN) { const u = prog(t, 10.55, 11.0); if (u > 0 && u < 1) { SPH.leap = true; SPH.y = 1.2 * Math.sin(Math.PI * u); } SPH.x = P.XS - 2.3 * ease(prog(t, 10.55, 11.0)); SPH.lie = u > 0 ? lerp(0.75, 0.2, Math.min(1, u * 2)) : 0.75; SPH.open = Math.max(SPH.open, win(t, 10.4, 11.8, 0.1)); }
  if (P === EGO) { SPH.swat = win(t, 19.15, 19.9, 0.12); SPH.lie = lerp(0.75, 0.45, SPH.swat); SPH.open = Math.max(SPH.open, win(t, 19.0, 20.0, 0.15)); }
  if (P === THK) { SPH.lean = win(t, 26.0, 33.2, 0.6) * 0.6 + win(t, 27.6, 29.3, 0.3) * 0.4; SPH.open = Math.max(SPH.open, win(t, 27.6, 29.3, 0.25), prog(t, 31, 32.7) * 0.5);
    if (t >= TFIN) { SPH.shock = win(t, 33.2, 34.0, 0.15); SPH.stone = prog(t, 33.7, 34.5); SPH.crumble = prog(t, 35.0, 36.6); SPH.open = SPH.shock * 0.9 * (1 - SPH.stone); SPH.lean = 0.6 * (1 - SPH.shock); } }
  const hd = SP(new THREE.Vector3(SPH.x - 0.9 * SS, 1.7 * SS * (1 - 0.25 * SPH.lie) + SPH.y, SZ)); sphNeck.position.set(SPH.x - 0.75 * SS, 1.25 * SS - 0.2 + SPH.y - 0.6 * SPH.lie + 0.25 * SPH.lean * 0, SZ); sphNeck.updateMatrixWorld(true); }
// ---------- runners ----------
const THINKP = t => ({ lean: 0.0, head: 0.25 + 0.05 * Math.sin(t * 1.5), L: [0.05, -0.05, 0.14], R: [-0.05, 0, 0.14], aL: [0.5, 0.6, 1.9, 0], aR: [1.2, 0.3, 2.4, 0] });
function placeRunner(P, t) { const c = P.ch; c.root.visible = true; c.grey = 0; c.stone = 0; c.bodyCol = null; c.shadeCol = null; c.olCol = null; c.glowCol = P.glow; c.glowK = 0.45; c.acc = P.acc; c.prop = null; c.prop2 = P.prop2 || null; c.alpha = 1; c.clipY = null; c.sz = 1; c.eyes = null;
  let x = RX(P, t), z = RZ, y = 0.02, pose = runPose(x * Math.PI / 1.15, 1), fw = [1, 0, 0]; const u = ease(prog(t, P.arr, P.arr + 0.5));
  if (t > P.arr) pose = mixPose(runPose(x * Math.PI / 1.15, 0.6), LOOKUP(t), u);
  c.grey = prog(t, P.outT - 0.1, P.outT + 0.4);
  if (P === PAN && t > 9.6) { pose = mixPose(pose, PANICP(t), ease(prog(t, 9.6, 9.9))); c.alpha = 1 - prog(t, 10.9, 11.05); }
  if (P === EGO && t > 17.6) { const v = prog(t, 18.6, 19.4); x = RX(P, t) + 1.6 * ease(v); pose = t < 18.6 ? mixPose(pose, FLEXD(t), ease(prog(t, 17.6, 17.9))) : runPose(x * Math.PI / 1.15, 1);
    const f = prog(t, 19.55, 20.6); if (f > 0) { const p = [x - 3.5 * f, 0.9 + 3.5 * Math.sin(Math.PI * Math.min(f, 1) * 0.7), RZ - 5 * f]; const sp = f * 10; pelAt(c, p, FLAIL_P, [Math.cos(sp), Math.sin(sp), 0], [-Math.sin(sp), Math.cos(sp), 0]); if (f >= 1) c.root.visible = false; return x; } }
  if (P === THK && t > 25.4) { pose = mixPose(pose, THINKP(t), ease(prog(t, 25.4, 25.9))); if (t > 32.8) pose = mixPose(pose, POINTP(t), ease(prog(t, 32.8, 33.2))); }
  if (P === THK && t >= 34.8) { const w = prog(t, 34.8, 35.2); x = RX(P, 34.8) + 1.4 * (t - 34.8) * w; pose = mixPose(pose, walkPose(x * 4.2), w); c.glowK = 0.75; c.glowCol = 'rgba(255,55,70,0.85)'; }
  runAt(c, x, z, pose, fw, y);
  if (P === PAN) { say(c, 'A DOG?! A CHAIR?! A CAT?!', win(t, 9.7, 10.9, 0.1)); }
  if (P === EGO) { say(c, 'I DON\'T DO RIDDLES.', win(t, 17.6, 18.6, 0.12)); }
  if (P === THK) { say(c, 'MORNING... A BABY CRAWLS.', win(t, 26.0, 28.0, 0.15)); say(c, 'OLD AGE... A CANE.', win(t, 29.2, 31.2, 0.15)); say(c, 'A HUMAN.', win(t, 33.1, 34.6, 0.12)); }
  return x; }
function sphinxTalk(P, t) { say(SPHC, 'ANSWER MY RIDDLE...', win(t, P.arr - 0.3, P.arr + 0.9, 0.12), '#ffe0a0'); say(SPHC, '4 LEGS, THEN 2, THEN 3?', win(t, P.arr + 0.95, P.arr + 2.3, 0.12), '#ffe0a0');
  if (P === THK) { say(SPHC, 'TICK. TOCK.', win(t, 27.6, 29.0, 0.12), '#ffb0a0'); say(SPHC, 'TIME IS UP!', win(t, 31.4, 32.8, 0.12), '#ff9080'); } if (P === EGO) say(SPHC, 'WRONG WAY.', win(t, 19.0, 20.0, 0.1), '#ffb0a0'); }
function setScene(P) { scene.background = P.sky; scene.fog.color.setHex(P.fog); PANELS.forEach(Q => Q.ch.root.visible = false); }
function PANEL_WORLD(P, t) { setScene(P); setSphinx(P, t); const x = placeRunner(P, t); sphinxTalk(P, t);
  const tc = Math.min(t, P.outT + 0.6); const cx = Math.min(RX(P, tc) + 1.8, P.XS - 2.4); key.position.set(cx - 10, 18, 14); key.target.position.set(cx, 0, 0);
  if (P === PAN && t > 10.95 && t < 12.2) fx.push(['dust', P.XS - 2.3 * SS * 0.4, 0.2, RZ, 10.95, 1.6, '200,170,120']);
  fx.push(['motes', '#ffe8c0', '#fff0d0', 10, -8]);
  return { cp: [cx, 2.2, 9.6], look: [cx, 2.0, 0], fov: 33 }; }
const FINAL_CH = THK.ch;
function FINAL_WORLD(t) { setScene(THK); setSphinx(THK, t); const x = placeRunner(THK, t); sphinxTalk(THK, t); key.position.set(x - 10, 18, 14); key.target.position.set(x, 0, 0); THK.ch.glowK = 0.75;
  if (SPH.crumble > 0 && SPH.crumble < 1) { fx2.push(['debris', THK.XS - 0.6 * SS, 1.2 * SS, SZ, 35.0, 40, 2.2, ['#c8a070', '#a07850', '#8a6a48']]); fx.push(['dust', THK.XS - 0.4 * SS, 0.4, SZ, 35.1, 3, '200,170,130']); }
  fx.push(['motes', '#ffe0b0', '#fff0d0', 24, -8]);
  if (t < 35.0) return { cp: [x + 1.8, 1.4, 7.8], look: [THK.XS - 2.0, 2.8, SZ], fov: 50 };
  const u = ease(prog(t, 35.0, 36.0)); return mixCam({ cp: [x + 1.8, 1.4, 7.8], look: [THK.XS - 2.0, 2.8, SZ], fov: 50 }, { cp: [x - 0.8, 1.7, 8.2], look: [x + 1.2, 2.0, 0], fov: 48 }, u); }
// ---------- 2D toon sphinx ----------
function drawSphinx(t) { const st = SPH.stone, cr = SPH.crumble; if (cr >= 1) return; const g = st; const FUR = greyed('#e0a850', g), FUR2 = greyed('#c08a38', g), SK = greyed('#c88a58', g), NB = greyed('#2a5ab8', g), NG = greyed('#f0c040', g), WG = greyed('#d89a48', g);
  const Q = { x: SPH.x, y: SPH.y, z: SZ, s: SS, d: -1, ph: 0, run: 0, lie: SPH.lie, leap: SPH.leap };
  const alpha = 1 - prog(cr, 0.2, 1);
  toonQuad(Q, { col: FUR, col2: FUR2, legW: 0.2, hipW: 0.5, midW: 0.5, chestW: 0.55, tailL: 0.75,
    behind: C => { const M = [(C.Hh[0] + C.Sh[0]) / 2, Math.max(C.Hh[1], C.Sh[1]) + 0.1]; const fl = 0.04 * Math.sin(t * 2);
      const wp = [[M[0] + 0.25, M[1]], [M[0] + 0.1, M[1] + 0.55 + fl], [M[0] - 0.25, M[1] + 0.8 + fl], [M[0] - 0.5, M[1] + 0.6], [M[0] - 0.45, M[1] + 0.4], [M[0] - 0.6, M[1] + 0.3], [M[0] - 0.5, M[1] + 0.12], [M[0] - 0.62, M[1] + 0.0], [M[0] - 0.3, M[1] - 0.05]];
      tpoly(wp.map(p => C.L(...p)), WG); tdo(() => { octx.strokeStyle = shade(WG, 0.6); octx.lineWidth = Math.max(2, C.ol * 0.8); for (let i = 1; i < 4; i++) { const a = C.L(M[0] + 0.1 - i * 0.15, M[1] + 0.05), b = C.L(M[0] + 0.05 - i * 0.2, M[1] + 0.35 + 0.1 * i); octx.beginPath(); octx.moveTo(a[0], a[1]); octx.lineTo(b[0], b[1]); octx.stroke(); } }); },
    front: C => { const S = C.Sh; const lean = SPH.lean; const nb = [S[0] + 0.05, S[1] + 0.1], hc = [S[0] + 0.25 + 0.3 * lean, S[1] + 0.62 - 0.1 * lean + 0.06 * Math.sin(t * 1.6)];
      tcap([C.L(...nb), C.L(...hc)], C.m(0.2), SK); const r = C.m(0.2); const Hs = C.L(...hc);
      // nemes headdress
      const sw = []; for (const [u, v] of [[-0.02, 0.24], [0.2, 0.2], [0.26, -0.05], [0.24, -0.38], [0.1, -0.42], [0.0, -0.15], [-0.2, -0.36], [-0.3, -0.3], [-0.24, 0.0], [-0.22, 0.16]]) sw.push(C.L(hc[0] + u, hc[1] + v));
      tpoly(sw, NB); tdo(() => { octx.save(); octx.beginPath(); octx.moveTo(sw[0][0], sw[0][1]); for (const p of sw) octx.lineTo(p[0], p[1]); octx.closePath(); octx.clip(); octx.strokeStyle = NG; octx.lineWidth = r * 0.13; for (let i = -6; i < 8; i++) { const a = C.L(hc[0] - 0.5, hc[1] + 0.25 - i * 0.08), b = C.L(hc[0] + 0.5, hc[1] + 0.25 - i * 0.08 + 0.05); octx.beginPath(); octx.moveTo(a[0], a[1]); octx.lineTo(b[0], b[1]); octx.stroke(); } octx.restore(); });
      const Cf = { ...C, H: Hs, r: r * 0.85, fs: -0.5 }; tell(Hs[0], Hs[1], r * 0.85, r * 0.95, 0, SK);
      toonFace(Cf, { eye: '#fff', grey: g, eyeR: 0.18, pupil: g > 0.5 ? '#777' : '#2a1a10', brow: SPH.shock < 0.3, sad: false, mouth: true, open: SPH.open, smile: SPH.shock < 0.3 && SPH.open < 0.3, frown: SPH.lean > 0.3, fangs: SPH.pounce > 0 || (SPH.open > 0.6 && SPH.shock < 0.3) });
      if (SPH.swat > 0) { const pa = [S[0] + 0.3 + 0.9 * SPH.swat, S[1] - 0.1 + 0.3 * Math.sin(Math.PI * SPH.swat)]; tcap([C.L(S[0], S[1] - 0.15), C.L(...pa)], C.m(0.16), FUR); tell(...C.L(...pa), C.m(0.1), C.m(0.08), 0, FUR); }
      if (st > 0.1) tdo(() => { octx.strokeStyle = 'rgba(40,30,20,.8)'; octx.lineWidth = Math.max(2, C.ol); for (let i = 0; i < 7; i++) { const a = C.L(S[0] - 0.8 + i * 0.25, S[1] + 0.3 - (i % 3) * 0.2), b = C.L(S[0] - 0.7 + i * 0.25, S[1] - 0.1 - (i % 2) * 0.2); octx.globalAlpha = st; octx.beginPath(); octx.moveTo(a[0], a[1]); octx.lineTo((a[0] + b[0]) / 2 + 6, (a[1] + b[1]) / 2); octx.lineTo(b[0], b[1]); octx.stroke(); } }); } });
  octx.save(); if (cr > 0) octx.translate(0, cr * cr * 120); tend(3.5, null, alpha); octx.restore(); }
function TOON(t, ph) { if (ph === 0) drawSphinx(t); }
window.TOON = TOON;
SHAKE = t => 0.03 * win(t, 27.6, 29.3, 0.3) + 0.06 * win(t, 35.0, 36.2, 0.2);
const CAPS3 = [[0.4, 4.75, 'THE ROAD PAST THE SPHINX.', '#fff'], [5.1, 7.5, 'ANSWER WRONG AND YOU\'RE LUNCH.', '#ffe0a0'], [7.6, 12.4, 'PANIC BLURTED OUT ANYTHING...', '#8fcaff'], [12.6, 15.4, '...SHE WAS HUNGRY.', '#8fcaff'],
  [15.6, 19.8, 'EGO SKIPPED THE QUESTION.', '#d3a6ff'], [20.0, 23.3, 'THERE ARE NO SKIPS.', '#d3a6ff'], [23.5, 27.6, 'THINKER STOPPED. AND THOUGHT.', '#ffb0b8'], [27.8, 32.75, 'SHE\'S LOSING PATIENCE...', '#ff2a3d']];
const FINAL_PILL = 'THINKER', FINAL_SUB = 'THINKS FIRST. ACTS ONCE.';
const FINAL_TEXT = [[33.4, 35.0, 'RIGHT ANSWER.', '#fff', 40, 160], [35.3, 39.2, 'THINK. THEN ACT.', RED, 52, 170]];
