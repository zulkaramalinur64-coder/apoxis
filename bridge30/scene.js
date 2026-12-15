// ================= WHO CROSSES THE BROKEN BRIDGE? — Ego / Laziness / Motivation vs Discipline, 30 s =================
const D1 = 5, D2 = 23;
const HEAD_H = 300, PH = 500, GAP = 10;
const panelY = i => HEAD_H + i * (PH + GAP);
const PL = 0.25; // plank pitch

const PANELS = [
  { name: 'EGO', sub: 'Walks to be watched.', col: '#b46bff', hex: 0xa05cff, glow: 'rgba(180,110,255,0.65)', x0: 0, outT: 8.75, stamp: 'FELL', fall: true,
    sky: ['#1c0f38', '#7a3fb0', '#f0b8e8'], rock: 0x2a1c40,
    v: t => t < 6.9 ? 1.3 : t < 7.4 ? 0.5 : t < 7.9 ? 2.2 : 0 },
  { name: 'LAZINESS', sub: 'Rests first. Walks later.', col: '#ff9a1f', hex: 0xff8a10, glow: 'rgba(255,160,40,0.7)', x0: 2000, outT: 13.55, stamp: 'FELL', fall: true,
    sky: ['#2a1006', '#c0561a', '#ffd88a'], rock: 0x3a2014,
    v: t => t < 8 ? 1.0 : t < 10.6 ? lerp(1.0, 0.25, prog(t, 8, 10.6)) : 0 },
  { name: 'MOTIVATION', sub: 'Fast while it feels good.', col: '#3aa8ff', hex: 0x2a9bff, glow: 'rgba(70,170,255,0.65)', x0: 4000, outT: 18.35, stamp: 'TURNED BACK', fall: false,
    sky: ['#0a1a3c', '#3570c0', '#cfe8ff'], rock: 0x182a44,
    v: t => t < 12 ? 1.9 : t < 14.6 ? lerp(1.9, 0, prog(t, 12, 14.6)) : t < 16.5 ? 0 : -1.0 * prog(t, 16.5, 16.9) },
];
const HERO = { name: 'DISCIPLINE', col: '#ff2a3d', hex: 0xff2a3d, glow: 'rgba(255,55,70,0.7)', x0: 6000, outT: 99, sky: ['#12040a', '#8e1226', '#ff8a5a'], rock: 0x2a0e14,
  v: t => t < 23 ? 0 : t < 24.35 ? 0.72 : t < 24.85 ? 0 : t < 25.15 ? 2.5 : t < 25.8 ? 0.95 : 0 };
const ALL = [...PANELS, HERO];
const [EGO, LAZ, MOT] = PANELS;

// ---------- tracks ----------
const DT = 1 / 240, NS = Math.ceil(31 / DT);
ALL.forEach(P => { P.rx = new Float32Array(NS); P.ph = new Float32Array(NS); let x = P === HERO ? P.x0 - 3 : P.x0, ph = 0;
  for (let k = 0; k < NS; k++) { const t = k * DT, v = P.v(t); x += v * DT; ph += Math.abs(v) * DT * 5.2; P.rx[k] = x; P.ph[k] = ph; } });
const at = (arr, t) => { const f = clamp(t, 0, 30.9) / DT, i = Math.floor(f), u = f - i; return lerp(arr[i], arr[Math.min(NS - 1, i + 1)], u); };
// gaps (missing planks) and breaking planks, in world x
EGO.gaps = [[at(EGO.rx, 7.4) + 0.2, at(EGO.rx, 7.9) - 0.25]]; EGO.land = at(EGO.rx, 7.9); EGO.breaks = [[EGO.land - 0.3, EGO.land + 0.3, 8.6]];
LAZ.sit = at(LAZ.rx, 10.9); LAZ.gaps = [[LAZ.x0 + 4.1, LAZ.x0 + 4.35]]; LAZ.breaks = [[LAZ.sit - 0.45, LAZ.sit + 0.35, 13.45]];
MOT.edge = at(MOT.rx, 14.6) + 0.45; MOT.gaps = [[MOT.edge, MOT.edge + 3.2], [MOT.x0 + 7.1, MOT.x0 + 7.3]]; MOT.breaks = [];
HERO.stop = at(HERO.rx, 24.35); HERO.cliff = at(HERO.rx, 25.15) + 0.35;
HERO.gaps = [[HERO.stop + 0.5, HERO.stop + 0.95], [HERO.x0 - 6.2, HERO.x0 - 5.9], [HERO.x0 - 4.6, HERO.x0 - 4.35], [HERO.stop - 0.6, HERO.stop - 0.4]];
HERO.breaks = [[HERO.stop + 0.22, HERO.stop + 0.5, 24.42]];

// ---------- canyon strips ----------
const hemi = new THREE.HemisphereLight(0xffe2c0, 0x1a1420, 0.8); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffc890, 2.4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -8, right: 8, top: 6, bottom: -6, near: 0.5, far: 60 }); key.shadow.bias = -0.0006; scene.add(key, key.target);
const rim = new THREE.PointLight(0xffffff, 5, 7, 1.5); scene.add(rim);
function skyTex(c) { return canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c[0]); gr.addColorStop(0.45, c[1]); gr.addColorStop(0.58, c[2]); gr.addColorStop(0.8, c[1]); gr.addColorStop(1, c[0]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const sx = w * 0.3, sy = h * 0.52; const sg = g.createRadialGradient(sx, sy, 0, sx, sy, 140); sg.addColorStop(0, 'rgba(255,250,230,1)'); sg.addColorStop(0.15, 'rgba(255,240,200,.7)'); sg.addColorStop(1, 'rgba(255,220,180,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 7; i++) { g.globalAlpha = 0.22; g.fillStyle = c[2]; g.beginPath(); g.ellipse(Math.random() * w, h * (0.12 + Math.random() * 0.3), 60 + Math.random() * 60, 7 + Math.random() * 6, 0, 0, 7); g.fill(); } g.globalAlpha = 1; }); }
const plankM = std(0xc89a68, 0.85, 0), ropeM = std(0xc8a878, 0.9), postM = std(0x4a3420, 0.9);
const inGap = (P, x) => P.gaps.some(([a, b]) => x > a && x < b);
function makeStrip(P, idx) {
  const g = new THREE.Group(); scene.add(g); P.g = g; P.bg = skyTex(P.sky); P.fogC = new THREE.Color(P.sky[1]).lerp(new THREE.Color(P.sky[0]), 0.4);
  const rockM = std(P.rock, 1, 0, { flatShading: true }), farM = std(new THREE.Color(P.rock).lerp(new THREE.Color(P.sky[1]), 0.45).getHex(), 1, 0, { flatShading: true });
  const xs = P === HERO ? P.x0 - 9 : P.x0 - 1.2, xe = P === HERO ? HERO.cliff : P.x0 + 30;
  P.bridge = new THREE.Group(); g.add(P.bridge); P.planks = [];
  for (let x = xs; x < xe; x += PL) { if (inGap(P, x + 0.1)) continue; const r = rnd(x * 3.1 + idx);
    const m = box(0.2, 0.05, 0.84, plankM, x + 0.1, 0, (r - 0.5) * 0.06, P.bridge); m.rotation.y = (r - 0.5) * 0.08; m.receiveShadow = true; P.planks.push(m); m.x0 = x + 0.1; }
  for (const z of [-0.43, 0.43]) { box(xe - xs, 0.025, 0.025, ropeM, (xs + xe) / 2, 0.78, z, P.bridge); box(xe - xs, 0.02, 0.02, ropeM, (xs + xe) / 2, -0.02, z, P.bridge);
    for (let x = xs; x < xe; x += 0.75) box(0.012, 0.8, 0.012, ropeM, x, 0.38, z, P.bridge); }
  // start cliff
  const c0 = box(8, 30, 6, rockM, xs - 4, -15.02, 0, g); c0.receiveShadow = true; for (const z of [-0.6, 0.6]) box(0.12, 1.1, 0.12, postM, xs, 0.5, z, g);
  if (P === HERO) { const c1 = box(14, 30, 6, rockM, xe + 7, -15.02, 0, g); c1.receiveShadow = true; const top = box(14, 0.12, 2.6, std(0x8a4a38, 0.95, 0, { flatShading: true }), xe + 7, -0.06, 0, g); top.receiveShadow = true; for (const z of [-0.6, 0.6]) box(0.12, 1.1, 0.12, postM, xe + 0.05, 0.5, z, g);
    for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), rockM); r.scale.set(1.5 + rnd(i) * 2, 1.2 + rnd(i + 3), 1.5); r.position.set(xe + 1 + i * 2.2, -0.2 - rnd(i + 5) * 1.5, -2.5 - rnd(i + 7) * 2); g.add(r); } }
  // canyon walls & far ridges
  for (let i = 0; i < 26; i++) { const r = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), i % 2 ? rockM : farM); const far = i % 2 === 0;
    r.scale.set(5 + rnd(i + idx * 7) * 6, 10 + rnd(i + 11) * 10, 4); r.position.set(P.x0 - 20 + i * 3.2 + rnd(i + 2) * 2, -12 + rnd(i + 21) * 6 - (far ? 2 : 0), far ? -38 - rnd(i) * 10 : -14 - rnd(i + 9) * 5); g.add(r); }
  for (let i = 0; i < 10; i++) { const h = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), farM); h.scale.set(16 + rnd(i + idx) * 18, 4 + rnd(i + 31) * 5, 8); h.position.set(P.x0 - 40 + i * 12, -2, -90 - rnd(i + 32) * 20); g.add(h); }
}
ALL.forEach(makeStrip);
function updBridge(P, t) { P.bridge.rotation.x = 0.02 * Math.sin(t * 1.3 + P.x0) + (P === LAZ ? 0.03 * pulse(t, 13.0, 0.4) * Math.sin((t - 13) * 30) : 0);
  for (const m of P.planks) { m.position.y = 0; m.rotation.z = 0; m.visible = true;
    for (const [a, b, tb] of P.breaks) if (m.x0 > a && m.x0 < b) { const d = t - tb; if (d > -0.5 && d < 0) { m.rotation.z = 0.04 * Math.sin(t * 60); }
      if (d > 0) { m.position.y = -4.9 * d * d; m.rotation.z = d * (rnd(m.x0) - 0.5) * 8; m.position.x = m.x0 + d * (rnd(m.x0 + 1) - 0.5) * 0.6; m.visible = d < 1.6; } else m.position.x = m.x0; } } }

// ---------- walkers ----------
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.12); });
HERO.ch = makeChar(true); setBulk(HERO.ch, 0.35);
const STRUT = (ph) => ({ ...gaitPose(ph, false), lean: -0.08, head: -0.2 });
const SHOW = (t) => ({ lean: -0.1, head: -0.25, L: [0.1, 0, 0.1], R: [-0.1, 0, 0.1], aL: [0.2, 2.2, 0.2, 0], aR: [2.7, 0.2, 0.2, 0] });
const JUMP = { lean: 0.15, head: -0.2, py: 0, L: [0.9, -1.1, 0.08], R: [-0.5, -0.9, 0.08], aL: [2.4, 0.4, 0.2, 0], aR: [2.6, 0.3, 0.2, 0] };
const FLAIL = (t) => ({ lean: -0.2, head: -0.5, L: [0.5 + 0.6 * Math.sin(t * 17), -0.6, 0.2], R: [-0.3 - 0.6 * Math.sin(t * 17), -0.5, 0.2], aL: [2.5 + 0.5 * Math.sin(t * 19), 0.7, 0.3, 0], aR: [2.3 - 0.5 * Math.sin(t * 19), 0.7, 0.3, 0] });
const FLOORSIT = (t) => ({ lean: -0.35 + 0.03 * Math.sin(t * 2), head: 0.3, py: -0.36, L: [1.45, -0.15, 0.1], R: [1.4, -0.3, 0.12], aL: [-0.5, 0.2, 0.3, 0], aR: [-0.5, 0.2, 0.3, 0] });
const YAWN = (t) => ({ ...FLOORSIT(t), head: -0.4, aL: [2.9, 0.5, 0.6, 0], aR: [2.9, 0.5, 0.6, 0] });
const PEEK = (t) => ({ lean: 0.35, head: 0.7, L: [0.1, -0.1, 0.1], R: [-0.25, -0.2, 0.1], aL: [0.6, 0.6, 0.6, 0], aR: [0.4, 0.3, 0.5, 0] });
const SHRUG = (t) => ({ lean: 0.05, head: 0.25, L: [0, 0, 0.08], R: [0, 0, 0.08], aL: [0.4, 0.9, 1.6, 0], aR: [0.4, 0.9, 1.6, 0] });
const ROPE = (t) => ({ lean: -0.15, head: 0.5, py: -0.05, L: [-0.1, -0.15, 0.15], R: [0.5, -0.6, 0.15], aL: [2.6, 1.2, 0.5, 0], aR: [2.6, 1.2, 0.5, 0] });
function putCh(ch, pose, x, y, fwd = [1, 0, 0], up = [0, 1, 0]) { applyPose(ch, pose); orient(ch, fwd, up); ch.root.position.set(0, 0, 0); standAt(ch, [x, y, 0], fwd); if (up[1] !== 1) orient(ch, fwd, up); }
function placeWalker(P, t) {
  const ch = P.ch; ch.tag = null; ch.grey = 0; ch.root.visible = true; P.say = null; P.hidden = false;
  const x = at(P.rx, t), ph = at(P.ph, t), Y = 0.03;
  if (P === HERO) {
    if (t < 24.35) { putCh(ch, gaitPose(ph, false), x, Y); return; }
    if (t < 24.85) { putCh(ch, mixPose(gaitPose(ph, false), ROPE(t), ease(prog(t, 24.35, 24.5))), x, Y - 0.04 * Math.sin(Math.PI * prog(t, 24.42, 24.7))); return; }
    if (t < 25.15) { const u = prog(t, 24.85, 25.15); putCh(ch, JUMP, x, Y + 0.38 * Math.sin(Math.PI * u)); return; }
    if (t < 25.8) { putCh(ch, gaitPose(ph, false), x, Y); return; }
    putCh(ch, mixPose(STAND, breathe(VICTORY, t), ease(prog(t, 25.8, 26.2))), x, Y, [lerp(1, 0.2, prog(t, 25.9, 26.3)), 0, lerp(0, 1, prog(t, 25.9, 26.3))]); return; }
  const out = P.outT, d = t - out;
  if (P.fall && d > 0) { if (d > 0.9) { P.hidden = true; ch.root.visible = false; return; }
    const fx = P === EGO ? EGO.land : LAZ.sit; putCh(ch, FLAIL(t), fx + 0.3 * d, Y - 4.9 * d * d - 0.4 * d, [Math.cos(d * 4), -Math.sin(d * 4), 0], [Math.sin(d * 4), Math.cos(d * 4), 0]); if (d < 0.6) P.say = ['AAAH!', '#fff', 1]; return; }
  let pose = gaitPose(ph, P === MOT && t < 13), y = Y, fwd = [1, 0, 0];
  if (P === EGO) { pose = STRUT(ph);
    if (t > 6.2 && t < 7.4) { pose = mixPose(STRUT(ph), SHOW(t), ease(prog(t, 6.2, 6.5))); P.say = ['WATCH THIS!', '#e3c6ff', prog(t, 6.3, 6.45)]; }
    else if (t >= 7.4 && t < 7.9) { const u = prog(t, 7.4, 7.9); pose = JUMP; y = Y + 0.45 * Math.sin(Math.PI * u); }
    else if (t >= 7.9) { pose = t < 8.25 ? mixPose(JUMP, SHOW(t), ease(prog(t, 7.9, 8.1))) : mixPose(SHOW(t), FLAIL(t), ease(prog(t, 8.3, 8.6))); y = Y - (t > 8.6 ? 0.25 * prog(t, 8.6, 8.75) : 0); if (t > 8.25) P.say = ['UH-OH.', '#e3c6ff', prog(t, 8.3, 8.4)]; } }
  if (P === LAZ) { if (t > 10.55) { const s = prog(t, 10.55, 10.95); pose = mixPose(STAND, t > 11.4 && t < 12.3 ? YAWN(t) : FLOORSIT(t), ease(s)); if (t > 11.4 && t < 12.3) pose = mixPose(FLOORSIT(t), YAWN(t), Math.sin(Math.PI * prog(t, 11.4, 12.3)));
      P.say = t < 13.0 ? ['FIVE MORE MINUTES...', '#ffd29a', prog(t, 11.0, 11.2)] : ['!!', '#fff', 1]; if (t > 13.45) y = Y - 4.9 * Math.pow(t - 13.45, 2); } }
  if (P === MOT) { if (t > 14.6 && t < 16.5) { pose = mixPose(gaitPose(ph, false), t < 15.6 ? PEEK(t) : SHRUG(t), ease(prog(t, 14.6, 14.9))); if (t > 15.6) pose = mixPose(PEEK(t), SHRUG(t), ease(prog(t, 15.6, 15.9)));
      P.say = t < 15.6 ? null : ['TOO HARD.', '#bfe2ff', prog(t, 15.6, 15.75)]; }
    if (t >= 16.5) { pose = gaitPose(ph, false); fwd = [-1, 0, 0]; if (t < 17.4) P.say = ['MAYBE TOMORROW.', '#bfe2ff', prog(t, 16.5, 16.65) * (1 - prog(t, 17.2, 17.4))]; } }
  putCh(ch, pose, x, y, fwd);
}

// ---------- panel frame ----------
const PADR = TT ? 150 : 60;
function panelFrame(i, P, t, appear) {
  const y0 = panelY(i), out = t >= P.outT + 0.3, gq = clamp((t - P.outT - 0.3) / 0.6);
  if (out) { octx.save(); octx.beginPath(); octx.rect(0, y0, W, PH); octx.clip(); octx.globalCompositeOperation = 'saturation'; octx.globalAlpha = gq * 0.85; octx.fillStyle = '#808080'; octx.fillRect(0, y0, W, PH);
    octx.globalCompositeOperation = 'source-over'; octx.globalAlpha = 0.4 * gq + 0.25 * prog(t, 20.5, 22.6); octx.fillStyle = '#000'; octx.fillRect(0, y0, W, PH); octx.restore(); }
  const col = out ? mixHex(P.col, '#5c5f66', gq) : P.col;
  octx.save(); octx.globalAlpha = appear; octx.strokeStyle = col; octx.lineWidth = 3; if (!out) { octx.shadowColor = P.col; octx.shadowBlur = 18 + 20 * pulse(t, D1, 0.5); }
  octx.beginPath(); octx.moveTo(0, y0 + 1.5); octx.lineTo(W, y0 + 1.5); octx.moveTo(0, y0 + PH - 1.5); octx.lineTo(W, y0 + PH - 1.5); octx.stroke(); octx.restore();
  octx.save(); octx.globalAlpha = appear; octx.translate(lerp(-300, 0, easeOut(appear)), 0);
  text(P.name, 44, y0 + 66, P.name.length > 8 ? 60 : 68, 900, col, 3, 1, 'left', out ? null : P.col); text(P.sub, 46, y0 + 120, 28, 600, 'rgba(255,255,255,.75)', 1, 1, 'left'); octx.restore();
  const m = Math.max(0, Math.round((at(P.rx, Math.min(t, P.outT)) - P.x0) * 10) / 10);
  octx.save(); octx.globalAlpha = appear; text('METERS', W - PADR, y0 + 52, 26, 800, out ? '#6b6e75' : 'rgba(255,255,255,.8)', 6, 1, 'right');
  text(m.toFixed(0), W - PADR, y0 + 128, 96, 900, out ? '#6b6e75' : '#fff', 1, 1, 'right', out ? null : P.col); octx.restore();
  if (out) { const sa = prog(t, P.outT + 0.45, P.outT + 0.65), ss = lerp(1.8, 1, easeOut(sa)); const w = P.stamp.length > 6 ? 330 : 220;
    octx.save(); octx.globalAlpha = sa; octx.translate(W - PADR - w / 2 + 10, y0 + 250); octx.rotate(-0.16); octx.scale(ss, ss);
    octx.strokeStyle = RED; octx.lineWidth = 6; octx.beginPath(); octx.roundRect(-w / 2, -36, w, 72, 10); octx.stroke();
    octx.font = `900 ${P.stamp.length > 6 ? 40 : 46}px ${FONT}`; octx.letterSpacing = '6px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = RED; octx.fillText(P.stamp, 3, 3); octx.restore(); }
}
function pill(label, y, col, alpha = 1, scale = 1, w = 330, fs = 58) {
  if (alpha <= 0) return; const c = col === true ? RED : col || null; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale);
  octx.fillStyle = 'rgba(6,6,8,.9)'; octx.strokeStyle = c || 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (c) { octx.shadowColor = c; octx.shadowBlur = 30; }
  octx.beginPath(); octx.roundRect(-w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.font = `800 ${fs}px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = c || '#fff'; octx.fillText(label, 2, 4); octx.restore();
}
function bigCaption(lines, t0, t1, t, y) {
  const a = prog(t, t0, t0 + 0.12) * (1 - prog(t, t1 - 0.15, t1)); if (a <= 0) return; const s = lerp(1.25, 1, easeOut(prog(t, t0, t0 + 0.25)));
  octx.save(); octx.translate(W / 2, y); octx.scale(s, s); lines.forEach(([str, col, size], k) => text(str, 0, k * size * 1.02, size, 900, col, 1, a, 'center', col === RED ? 'rgba(255,42,61,.85)' : null)); octx.restore();
}
function drawSay(P) { if (!P.say || P.say[2] <= 0 || CLEAN || P.hidden) return; const q = scr(P.ch.neck, 0, 0.2, 0); const k = HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * q.w.distanceTo(camera.position));
  text(P.say[0], clamp(q.x - 0.3 * k, 420, W), clamp(q.y - 0.15 * k, OFFY + 170, OFFY + HH - 30), 32, 900, P.say[1], 3, P.say[2], 'right', 'rgba(0,0,0,.9)'); }
function abyss(offY, hh, a = 0.55) { const y = scrW(0, -0.3, 0).y; const gr = octx.createLinearGradient(0, y, 0, offY + hh); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); octx.fillStyle = gr; octx.fillRect(0, y, W, offY + hh - y); }
function dust(x, t, t0, n = 10) { const d = t - t0; if (d < 0 || d > 1.2) return; octx.save(); for (let i = 0; i < n; i++) { const q = scrW(x + (rnd(i) - 0.5) * 0.6 + (rnd(i + 2) - 0.5) * d * 0.8, -d * (0.5 + rnd(i + 3)) * 1.5, 0.2);
  octx.globalAlpha = 0.7 * (1 - d / 1.2); octx.fillStyle = '#7a5a3a'; octx.fillRect(q.x, q.y, 6 + 6 * rnd(i + 5), 4); } octx.restore(); }

// ---------- render ----------
function setWorld(P) { ALL.forEach(Q => { Q.g.visible = Q === P; Q.ch.root.visible = Q === P && !Q.hidden; });
  scene.background = P.bg; scene.fog.color.copy(P.fogC); scene.fog.density = 0.014; key.color.copy(new THREE.Color(P.sky[2])); hemi.color.copy(new THREE.Color(P.sky[2])).lerp(new THREE.Color('#ffffff'), 0.4); rim.color.setHex(P.hex); }
function renderPanel(i, P, t, offY, hh) {
  setWorld(P); updBridge(P, t); const tt = Math.min(t, P.outT + 0.3); const mx = (P.fall ? Math.min(at(P.rx, tt), at(P.rx, P.outT)) : at(P.rx, tt)) + 0.35;
  key.position.set(mx - 6, 8, 6); key.target.position.set(mx, 0, 0); key.intensity = 2.2; rim.intensity = 6; rim.position.set(at(P.rx, t) - 0.4, 1.0, 1.2);
  ensureSize(hh); camera.fov = 24; camera.updateProjectionMatrix(); const shk = 0.03 * pulse(t, D1, 0.3) + 0.1 * pulse(t, P.outT, 0.3) + (P === LAZ ? 0.04 * pulse(t, 13.0, 0.3) : 0); const kk = Math.floor(t * 60);
  camera.position.set(mx + (rnd(kk + i) - 0.5) * shk, 2.5 + (rnd(kk + i + 3) - 0.5) * shk, 6.0); camera.lookAt(mx, 0.3, 0);
  bloom.strength = 0.45; composer.render(); octx.drawImage(renderer.domElement, 0, offY, W, hh);
  octx.save(); octx.beginPath(); octx.rect(0, offY, W, hh); octx.clip(); HH = hh; OFFY = offY;
  abyss(offY, hh); drawSticks([P.ch], null, t);
  for (const [a, b, tb] of P.breaks) dust((a + b) / 2, t, tb);
  if (P === LAZ && t > 11.6 && t < 13.0) { const q = scr(P.ch.neck, 0, 0.3, 0); for (let j = 0; j < 3; j++) { const ph = (t * 0.7 + j / 3) % 1; text('z', q.x + 40 + ph * 60, q.y - 30 - ph * 90, 30 + 20 * ph, 900, '#ffd29a', 0, Math.sin(ph * Math.PI), 'center'); } }
  drawSay(P);
  const v = octx.createRadialGradient(W / 2, offY + hh / 2, hh * 0.25, W / 2, offY + hh / 2, Math.max(W, hh) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)'); octx.fillStyle = v; octx.fillRect(0, offY, W, hh);
  octx.restore();
}
function renderHero(t) {
  const P = HERO; setWorld(P); updBridge(P, t); const rx = at(P.rx, t);
  const m = rx + 0.2 + 0.25 * ease(prog(t, 25.3, 26.2));
  key.position.set(m - 6, 8, 6); key.target.position.set(m, 0, 0); key.intensity = 2.2; rim.intensity = 10; rim.position.set(rx - 0.5, 1.2, 1.3);
  ensureSize(H); camera.fov = 46; camera.updateProjectionMatrix(); const shk = 0.06 * pulse(t, D2, 0.4) + 0.09 * pulse(t, 24.42, 0.3); const kk = Math.floor(t * 60);
  const cz = lerp(7.0, 6.2, ease(prog(t, 23, 25))); camera.position.set(m + (rnd(kk) - 0.5) * shk, 3.0 + (rnd(kk + 3) - 0.5) * shk, cz); camera.lookAt(m, 0.75, 0);
  bloom.strength = 0.7; composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); HH = H; OFFY = 0;
  P.ch.glowK = 0.75; abyss(0, H, 0.7); drawSticks([P.ch], null, t); for (const [a, b, tb] of P.breaks) dust((a + b) / 2, t, tb, 16);
  octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 24; i++) { const ph = (t * (0.3 + rnd(i) * 0.4) + rnd(i + 9)) % 1; const x = rnd(i + 3) * W, y = H * 0.9 - ph * H * 0.6;
    octx.globalAlpha = Math.sin(ph * Math.PI) * 0.5; octx.fillStyle = RED; octx.shadowColor = RED; octx.shadowBlur = 12; octx.beginPath(); octx.arc(x, y, 2.5 + 2.5 * rnd(i + 5), 0, 7); octx.fill(); } octx.restore();
  const v = octx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
}
const clock = t => `0:${String(Math.floor(Math.min(t, 59))).padStart(2, '0')}`;

window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  ALL.forEach(P => placeWalker(P, t));
  if (t < D2) {
    const hg = octx.createLinearGradient(0, 0, 0, HEAD_H); hg.addColorStop(0, '#000'); hg.addColorStop(1, '#070b12'); octx.fillStyle = hg; octx.fillRect(0, 0, W, HEAD_H);
    PANELS.forEach((P, i) => { const ap = easeOut(prog(t, i * 0.12, 0.4 + i * 0.12)); if (ap <= 0) return; octx.save(); octx.translate(lerp(W, 0, ap), 0); renderPanel(i, P, t, panelY(i), PH); octx.restore(); });
    PANELS.forEach((P, i) => { const ap = prog(t, 0.2 + i * 0.12, 0.55 + i * 0.12); if (ap > 0 && !CLEAN) panelFrame(i, P, t, ap); });
    PANELS.forEach((P, i) => overlay(RED, 0.5 * pulse(t, P.outT, 0.2), panelY(i), PH));
    const bu = prog(t, 21.0, 22.78) * (t < 22.78 ? 1 : 0); if (bu > 0) { const gr = octx.createLinearGradient(0, H, 0, H - 900 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.55 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); }
    if (!CLEAN) { pill(clock(t), 180, null, prog(t, 0.3, 0.6), 1 + 0.15 * pulse(t, D1, 0.35), 250);
      const caps = [[0.4, 6.1, 'CROSS THE BROKEN BRIDGE.', '#fff'], [6.2, 8.6, 'EGO SHOWED OFF.', '#d3a6ff'], [8.8, 10.6, 'THE BRIDGE DIDN\'T CARE.', '#d3a6ff'], [10.8, 13.3, 'LAZINESS SAT DOWN.', '#ffb45a'], [13.5, 15.2, '...AND NEVER GOT UP.', '#ffb45a'],
        [15.4, 18.2, 'MOTIVATION SAW THE GAP.', '#8fcaff'], [18.4, 21.0, 'AND TURNED BACK.', '#8fcaff'], [21.2, 22.75, 'NOBODY CROSSES...', RED]];
      for (const [a, b, s, c] of caps) text(s, W / 2, 268, 36, 800, c, 4, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b)), 'center', c === RED ? 'rgba(255,42,61,.8)' : null);
      if (!TT) text('DISCIPLINE > MOTIVATION', W / 2, 1870, 24, 800, 'rgba(255,255,255,.28)', 8, prog(t, 0.5, 1), 'center'); }
    overlay('#fff', 0.35 * pulse(t, D1, 0.25));
  }
  if (t >= D2 && t < 27) {
    renderHero(t);
    if (!CLEAN) { const hy = TT ? 230 : 190;
      pill('DISCIPLINE', hy, true, prog(t, D2 + 0.1, D2 + 0.3), lerp(1.4, 1, easeOut(prog(t, D2 + 0.1, D2 + 0.45))), 440);
      text('DON\'T LOOK DOWN. LOOK AHEAD.', W / 2, hy + 95, 30, 800, 'rgba(255,255,255,.85)', 5, prog(t, D2 + 0.4, D2 + 0.7));
      bigCaption([['ONE STEP.', '#fff', 100]], 23.4, 24.35, t, 440); bigCaption([['THEN ANOTHER.', '#fff', 100]], 24.9, 25.75, t, 440); bigCaption([['CROSSED.', RED, 130]], 25.85, 26.95, t, 440); }
    overlay('#fff', 0.8 * pulse(t, D2, 0.3));
  }
  if (t >= 27) { overlay('#000', 1); const a1 = easeOut(prog(t, 27.1, 27.5));
    text('Ego showed off.', W / 2, 720 - 20 * (1 - a1), 52, 700, '#f2f2f2', 1, a1);
    text('Laziness sat down.', W / 2, 795 - 20 * (1 - a1), 52, 700, '#c4c6cc', 1, prog(t, 27.3, 27.6));
    text('Motivation turned back.', W / 2, 870 - 20 * (1 - a1), 52, 700, '#9a9ca2', 1, prog(t, 27.5, 27.8));
    const a2 = prog(t, 27.9, 28.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, 27.9, 28.25))); octx.save(); octx.translate(W / 2, 1040); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 104px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, 27.9, 0.6); octx.fillStyle = RED; octx.fillText('ONE STEP.', 1, 0); octx.fillText('THEN ANOTHER.', 1, 116); octx.restore(); }
    overlay(RED, 0.2 * pulse(t, 27.9, 0.3)); overlay('#000', prog(t, 29.2, 30)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - 27) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
