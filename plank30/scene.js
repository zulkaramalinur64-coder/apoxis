// ================= LAST ONE IN THE PLANK — Ego / Laziness / Motivation vs Discipline, 30 s =================
const D1 = 5, D2 = 23;
const HEAD_H = 300, PH = 500, GAP = 10;
const panelY = i => HEAD_H + i * (PH + GAP);
const PANELS = [
  { name: 'EGO', sub: 'Holds it for the camera.', col: '#b46bff', hex: 0xa05cff, glow: 'rgba(180,110,255,0.65)', x0: 0, outT: 8.75, stamp: 'DROPPED' },
  { name: 'LAZINESS', sub: 'Looks for a shortcut.', col: '#ff9a1f', hex: 0xff8a10, glow: 'rgba(255,160,40,0.7)', x0: 100, outT: 13.55, stamp: 'DROPPED' },
  { name: 'MOTIVATION', sub: 'All in. For a minute.', col: '#3aa8ff', hex: 0x2a9bff, glow: 'rgba(70,170,255,0.65)', x0: 200, outT: 18.35, stamp: 'DROPPED' },
];
const HERO = { name: 'DISCIPLINE', col: '#ff2a3d', hex: 0xff2a3d, glow: 'rgba(255,55,70,0.7)', x0: 300, outT: 99 };
const ALL = [...PANELS, HERO];
const [EGO, LAZ, MOT] = PANELS;
// plank clock: 1 video second = 20 plank seconds, then the hero's clock races to 10:00
const plankSec = t => t < D1 ? t * 6 : t < D2 ? 30 + (t - D1) * 22 : t < 25.2 ? lerp(426, 600, ease(prog(t, D2, 25.2))) : 600;
const fmtT = t => { const s = Math.floor(plankSec(t)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// ---------- gym strips ----------
const hemi = new THREE.HemisphereLight(0xffffff, 0x1a1418, 0.55); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffffff, 1.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -3, near: 0.5, far: 30 }); key.shadow.bias = -0.0006; scene.add(key, key.target);
const rim = new THREE.PointLight(0xffffff, 5, 6, 1.5); scene.add(rim);
const neonL = new THREE.PointLight(0xffffff, 8, 8, 1.4); scene.add(neonL);
const floorTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#26262a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#222226' : '#2a2a2f'; g.fillRect(i * 128 + 1, j * 128 + 1, 126, 126); }
  for (let i = 0; i < 20000; i++) { const v = Math.random() * 255; g.fillStyle = `rgba(${v},${v},${v},${Math.random() * 0.1})`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); } });
floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(6, 2);
const wallTex2 = noiseTex('#1c1b20', 12000, 0.12);
function makeStrip(P, idx) {
  const g = new THREE.Group(); scene.add(g); P.g = g; const x0 = P.x0;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(24, 8), std(0xffffff, 0.7, 0, { map: floorTex })); fl.rotation.x = -Math.PI / 2; fl.position.set(x0, 0, 0); fl.receiveShadow = true; g.add(fl);
  box(24, 5, 0.2, std(0xffffff, 0.9, 0, { map: wallTex2 }), x0, 2.5, -2.6, g).receiveShadow = true;
  const neon = new THREE.MeshBasicMaterial({ color: P.hex }); P.neonM = neon;
  box(24, 0.05, 0.05, neon, x0, 2.6, -2.45, g); box(24, 0.04, 0.04, neon, x0, 0.12, -2.45, g);
  for (let k = -3; k <= 3; k++) { box(0.04, 1.6, 0.04, neon, x0 + k * 3.2, 1.6, -2.45, g); }
  const mir = std(0x8a93a8, 0.05, 0.9, { emissive: P.hex, emissiveIntensity: 0.08 }); for (let k = -1; k <= 1; k++) box(2.6, 1.5, 0.03, mir, x0 + k * 3.2 + 1.6, 1.55, -2.48, g);
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.9), std(P === HERO ? 0x2a0a0e : 0x18181c, 0.95)); mat.rotation.x = -Math.PI / 2; mat.position.set(x0, 0.006, 0.1); mat.receiveShadow = true; g.add(mat);
  // dumbbell rack + kettlebells
  const dm = std(0x151518, 0.5, 0.5); box(3.0, 0.06, 0.5, dm, x0 - 3.2, 0.55, -2.1, g); box(3.0, 0.06, 0.5, dm, x0 - 3.2, 0.9, -2.1, g);
  for (let k = 0; k < 8; k++) { for (const y of [0.62, 0.97]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.3, 10), dm); d.rotation.x = Math.PI / 2; d.position.set(x0 - 4.5 + k * 0.37, y, -2.1); d.castShadow = true; g.add(d); } }
  for (let k = 0; k < 3; k++) { const kb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), dm); kb.position.set(x0 + 2.6 + k * 0.4, 0.14, -1.7); kb.castShadow = true; g.add(kb); }
  const bench = std(0x2a2a30, 0.6); box(1.2, 0.08, 0.35, bench, x0 + 3.6, 0.45, -1.2, g); box(0.08, 0.42, 0.3, dm, x0 + 3.1, 0.21, -1.2, g); box(0.08, 0.42, 0.3, dm, x0 + 4.1, 0.21, -1.2, g);
}
ALL.forEach(makeStrip);

// ---------- planks ----------
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.12); });
HERO.ch = makeChar(true); setBulk(HERO.ch, 0.45);
const FLAT = { lean: 0, head: 0.1, L: [0, 0, 0.06], R: [0, 0, 0.06], aL: [0.55, 0.55, 1.6, 0], aR: [0.55, 0.55, 1.6, 0] };
const KNEES = { ...PUSH_TOP, L: [-0.1, -1.5, 0.06], R: [-0.1, -1.5, 0.06] };
const SELFIE_P = { ...PUSH_TOP, aR: [1.2, 1.6, 0.6, 0] };
function plankAt(ch, x, a, py, pose) { applyPose(ch, pose); orient(ch, [Math.sin(a), -Math.cos(a), 0], [Math.cos(a), Math.sin(a), 0]); pelvisAt(ch, [x, py, 0.1]); }
function shake(p, k, t) { if (k <= 0) return p; const q = { ...p }; q.head = (q.head || 0) + Math.sin(t * 47) * 0.05 * k; q.lean = (q.lean || 0) + Math.sin(t * 39) * 0.03 * k;
  q.aL = [q.aL[0] + Math.sin(t * 43) * 0.05 * k, q.aL[1], q.aL[2], q.aL[3]]; q.aR = [q.aR[0] + Math.sin(t * 37) * 0.05 * k, q.aR[1], q.aR[2], q.aR[3]]; return q; }
function placeP(P, t) {
  const ch = P.ch; ch.root.visible = true; ch.phoneOn = false; ch.grey = 0; P.say = null; P.shk = 0; const x = P.x0;
  const d = t - P.outT;
  if (d > 0) { const u = ease(clamp(d / 0.35)); ch.grey = clamp((d - 0.2) / 0.4); plankAt(ch, x, lerp(0.2, 0.02, u), lerp(P === LAZ ? 0.3 : 0.36, 0.13, u), mixPose(P === LAZ ? KNEES : PUSH_TOP, FLAT, u)); return; }
  let pose = PUSH_TOP, a = 0.2, py = 0.36; let k = 0.15 + 0.85 * prog(t, P.outT - 4, P.outT);
  if (P === EGO && t > 6.2) { pose = mixPose(PUSH_TOP, SELFIE_P, ease(prog(t, 6.2, 6.6))); ch.phoneOn = t > 6.4; if (t > 6.6) P.say = ['FOR THE GRAM!', '#e3c6ff', prog(t, 6.6, 6.8)]; k = 0.6 + prog(t, 7.5, 8.75); }
  if (P === LAZ && t > 9.8) { const u = ease(prog(t, 9.8, 10.3)); pose = mixPose(PUSH_TOP, KNEES, u); a = lerp(0.2, 0.42, u); py = lerp(0.36, 0.3, u); if (t > 10.4) P.say = ['KNEES COUNT, RIGHT?', '#ffd29a', prog(t, 10.4, 10.6)]; k = 0.2 + 0.8 * prog(t, 12, 13.55); }
  if (P === MOT) { if (t > D1 && t < 10) { const c = 0.5 - 0.5 * Math.cos((t - D1) * Math.PI * 2 / 0.55); pose = mixPose(PUSH_TOP, PUSH_BOT, c); py = lerp(0.36, 0.2, c); a = lerp(0.2, 0.08, c); if (t < 8) P.say = ["LET'S GOOO!", '#bfe2ff', prog(t, 5.2, 5.4)]; k = 0; }
    else if (t >= 10) { k = 0.3 + 0.7 * prog(t, 10, 18.35); if (t > 15.8) P.say = ["I'M DONE...", '#bfe2ff', prog(t, 15.8, 16.0)]; } }
  if (P === HERO) { k = t < 19 ? 0.15 : t < D2 ? 0.4 + 0.6 * prog(t, 19, 22.7) : 0.5; }
  P.shk = k; plankAt(ch, x, a, py, shake(pose, 1.6 * k, t)); ch.root.position.y += Math.sin(t * 41) * 0.004 * k;
}
const kAt = q => HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * q.w.distanceTo(camera.position));
function sweat(P, t, k) { if (k <= 0.25) return; const hd = scr(P.ch.neck, 0, 0.17, 0); const kk = kAt(hd); octx.save();
  for (let i = 0; i < 5; i++) { const ph = (t * 1.4 + i / 5) % 1; octx.globalAlpha = (k - 0.25) * (1 - ph); octx.fillStyle = '#bfe3ff'; octx.beginPath(); octx.ellipse(hd.x + (rnd(i) - 0.5) * 0.3 * kk, hd.y + ph * 0.5 * kk, 0.02 * kk, 0.035 * kk, 0, 0, 7); octx.fill(); } octx.restore(); }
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
  const m = fmtT(Math.min(t, P.outT));
  octx.save(); octx.globalAlpha = appear; text('TIME', W - PADR, y0 + 52, 26, 800, out ? '#6b6e75' : 'rgba(255,255,255,.8)', 6, 1, 'right');
  text(String(m), W - PADR, y0 + 128, 96, 900, out ? '#6b6e75' : '#fff', 1, 1, 'right', out ? null : P.col); octx.restore();
  if (out) { const sa = prog(t, P.outT + 0.45, P.outT + 0.65), ss = lerp(1.8, 1, easeOut(sa)); const w = 330;
    octx.save(); octx.globalAlpha = sa; octx.translate(W - PADR - w / 2 + 10, y0 + 250); octx.rotate(-0.16); octx.scale(ss, ss);
    octx.strokeStyle = RED; octx.lineWidth = 6; octx.beginPath(); octx.roundRect(-w / 2, -36, w, 72, 10); octx.stroke();
    octx.font = `900 42px ${FONT}`; octx.letterSpacing = '6px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = RED; octx.fillText(P.stamp, 3, 3); octx.restore(); }
}
function pill(label, y, col, alpha = 1, scale = 1, w = 330, fs = 58) {
  if (alpha <= 0) return; const c = col === true ? RED : col || null; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale);
  octx.fillStyle = 'rgba(6,6,8,.9)'; octx.strokeStyle = c || 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (c) { octx.shadowColor = c; octx.shadowBlur = 30; }
  octx.beginPath(); octx.roundRect(-w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.font = `800 ${fs}px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = c || '#fff'; octx.fillText(label, 2, 4); octx.restore(); }
function bigCaption(lines, t0, t1, t, y) { const a = prog(t, t0, t0 + 0.12) * (1 - prog(t, t1 - 0.15, t1)); if (a <= 0) return; const s = lerp(1.25, 1, easeOut(prog(t, t0, t0 + 0.25)));
  octx.save(); octx.translate(W / 2, y); octx.scale(s, s); lines.forEach(([str, col, size], k) => text(str, 0, k * size * 1.02, size, 900, col, 1, a, 'center', col === RED ? 'rgba(255,42,61,.85)' : 'rgba(0,0,0,.7)')); octx.restore(); }
function drawSay(P) { if (!P.say || P.say[2] <= 0 || CLEAN) return; const q = scr(P.ch.neck, 0, 0.2, 0); const k = kAt(q);
  text(P.say[0], clamp(q.x + 0.3 * k, 0, W - 420), clamp(q.y - 0.15 * k, OFFY + 170, OFFY + HH - 30), 32, 900, P.say[1], 3, P.say[2], 'left', 'rgba(0,0,0,.9)'); }

// ---------- render ----------
// ---------- render ----------
function setWorld(P) { ALL.forEach(Q => { const on = Q === P; Q.g.visible = on; Q.ch.root.visible = on; }); scene.background = new THREE.Color(0x08080a); scene.fog.color.setHex(0x08080a); scene.fog.density = 0.05;
  rim.color.setHex(P.hex); neonL.color.setHex(P.hex); }
function renderPanel(i, P, t, offY, hh) {
  setWorld(P); placeP(P, t); const x = P.x0;
  key.position.set(x - 3, 6, 4); key.target.position.set(x, 0, 0); rim.intensity = 5; rim.position.set(x + 0.4, 1.2, 1.4); neonL.position.set(x, 2.2, -1.6); neonL.intensity = 10;
  ensureSize(hh); camera.fov = 26; camera.updateProjectionMatrix(); const shk = 0.03 * pulse(t, D1, 0.3) + 0.08 * pulse(t, P.outT, 0.3); const kk = Math.floor(t * 60);
  camera.position.set(x + 0.15 + (rnd(kk + i) - 0.5) * shk, 0.8 + (rnd(kk + i + 3) - 0.5) * shk, 3.4); camera.lookAt(x + 0.15, 0.42, 0);
  bloom.strength = 0.5; composer.render(); octx.drawImage(renderer.domElement, 0, offY, W, hh);
  octx.save(); octx.beginPath(); octx.rect(0, offY, W, hh); octx.clip(); HH = hh; OFFY = offY;
  drawSticks([P.ch], null, t); sweat(P, t, P.shk); drawSay(P);
  const v = octx.createRadialGradient(W / 2, offY + hh / 2, hh * 0.25, W / 2, offY + hh / 2, Math.max(W, hh) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); octx.fillStyle = v; octx.fillRect(0, offY, W, hh);
  octx.restore(); }
function renderHero(t) {
  const P = HERO; setWorld(P); const x = P.x0; const up = ease(prog(t, 25.25, 25.85));
  if (t < 25.25) placeP(P, t); else { const ch = P.ch; ch.grey = 0; if (up < 1) plankAt(ch, x, lerp(0.2, 1.4, up), lerp(0.36, 0.47, up), mixPose(PUSH_TOP, STAND, up)); else { applyPose(ch, breathe(mixPose(STAND, VICTORY, ease(prog(t, 25.85, 26.2))), t)); standAt(ch, [x + 0.5, 0, 0.1], [0.4, 0, 1]); } P.shk = 0; }
  key.position.set(x - 3, 6, 4); key.target.position.set(x, 0, 0); rim.intensity = 9; rim.position.set(x + 0.5, 1.4, 1.5); neonL.position.set(x, 2.2, -1.6); neonL.intensity = 5;
  ensureSize(H); camera.fov = 40; camera.updateProjectionMatrix(); const shk = 0.06 * pulse(t, D2, 0.4) + 0.05 * pulse(t, 25.2, 0.3) + 0.01 * P.shk; const kk = Math.floor(t * 60);
  const u = ease(prog(t, 25.3, 26.4)); camera.position.set(x + lerp(-0.05, 0.5, u) + (rnd(kk) - 0.5) * shk, lerp(1.0, 1.3, u) + (rnd(kk + 3) - 0.5) * shk, lerp(4.6, 4.2, u)); camera.lookAt(x + lerp(-0.05, 0.5, u), lerp(0.5, 1.0, u), 0);
  bloom.strength = 0.4; composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); HH = H; OFFY = 0;
  P.ch.glowK = 0.75; drawSticks([P.ch], null, t); sweat(P, t, P.shk + (t < 25.25 ? 0.4 : 0));
  const v = octx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H); }
const clock = t => fmtT(t);

window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  if (t < D2) {
    const hg = octx.createLinearGradient(0, 0, 0, HEAD_H); hg.addColorStop(0, '#000'); hg.addColorStop(1, '#0c0708'); octx.fillStyle = hg; octx.fillRect(0, 0, W, HEAD_H);
    PANELS.forEach((P, i) => { const ap = easeOut(prog(t, i * 0.12, 0.4 + i * 0.12)); if (ap <= 0) return; octx.save(); octx.translate(lerp(W, 0, ap), 0); renderPanel(i, P, t, panelY(i), PH); octx.restore(); });
    PANELS.forEach((P, i) => { const ap = prog(t, 0.2 + i * 0.12, 0.55 + i * 0.12); if (ap > 0 && !CLEAN) panelFrame(i, P, t, ap); });
    PANELS.forEach((P, i) => overlay(RED, 0.5 * pulse(t, P.outT, 0.2), panelY(i), PH));
    const bu = prog(t, 21.0, 22.78) * (t < 22.78 ? 1 : 0); if (bu > 0) { const gr = octx.createLinearGradient(0, H, 0, H - 900 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.55 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); }
    if (!CLEAN) { pill(clock(t), 180, t > 19 ? true : null, prog(t, 0.3, 0.6), 1 + 0.15 * pulse(t, D1, 0.35), 250);
      const caps = [[0.4, 4.8, 'LAST ONE IN THE PLANK WINS.', '#fff'], [5.1, 6.4, 'THE CLOCK IS RUNNING.', '#fff'], [6.6, 8.6, 'EGO NEEDED A SELFIE.', '#d3a6ff'], [9.0, 10.0, 'THE FLOOR WON.', '#d3a6ff'], [10.2, 13.4, 'LAZINESS FOUND A SHORTCUT.', '#ffb45a'], [13.7, 15.4, 'THEN THE FLOOR.', '#ffb45a'],
        [15.6, 18.2, 'MOTIVATION WENT ALL OUT.', '#8fcaff'], [18.5, 21.0, 'AND RAN OUT.', '#8fcaff'], [21.2, 22.75, 'HE IS SHAKING...', RED]];
      for (const [a, b, s, c] of caps) text(s, W / 2, 268, 36, 800, c, 4, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b)), 'center', c === RED ? 'rgba(255,42,61,.8)' : null);
      if (!TT) text('DISCIPLINE > MOTIVATION', W / 2, 1870, 24, 800, 'rgba(255,255,255,.28)', 8, prog(t, 0.5, 1), 'center'); }
    overlay('#fff', 0.35 * pulse(t, D1, 0.25));
  }
  if (t >= D2 && t < 27) {
    renderHero(t);
    if (!CLEAN) { const hy = TT ? 230 : 190; const done = t >= 25.2;
      pill(clock(t), hy, true, prog(t, D2 + 0.1, D2 + 0.3), lerp(1.4, 1, easeOut(prog(t, D2 + 0.1, D2 + 0.45))) * (1 + 0.25 * pulse(t, 25.2, 0.3)), 300);
      text('DISCIPLINE', W / 2, hy + 100, 34, 900, RED, 8, prog(t, D2 + 0.4, D2 + 0.7), 'center', 'rgba(255,42,61,.8)');
      bigCaption([['IT BURNS.', '#fff', 100]], 23.3, 24.25, t, 520); bigCaption([['HE HOLDS.', '#fff', 100]], 24.3, 25.15, t, 520); bigCaption([['LAST ONE', '#fff', 96], ['STANDING.', RED, 120]], 25.4, 26.95, t, 470); }
    overlay('#fff', 0.8 * pulse(t, D2, 0.3)); overlay(RED, 0.25 * pulse(t, 25.2, 0.25));
  }
  if (t >= 27) { overlay('#000', 1); const a1 = easeOut(prog(t, 27.1, 27.5));
    text('Ego needed a selfie.', W / 2, 720 - 20 * (1 - a1), 52, 700, '#f2f2f2', 1, a1);
    text('Laziness found a shortcut.', W / 2, 795 - 20 * (1 - a1), 52, 700, '#c4c6cc', 1, prog(t, 27.3, 27.6));
    text('Motivation ran out.', W / 2, 870 - 20 * (1 - a1), 52, 700, '#9a9ca2', 1, prog(t, 27.5, 27.8));
    const a2 = prog(t, 27.9, 28.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, 27.9, 28.25))); octx.save(); octx.translate(W / 2, 1040); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 110px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, 27.9, 0.6); octx.fillStyle = RED; octx.fillText('PAIN IS', 1, 0); octx.fillText('TEMPORARY.', 1, 122); octx.restore(); }
    overlay(RED, 0.2 * pulse(t, 27.9, 0.3)); overlay('#000', prog(t, 29.2, 30)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - 27) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
