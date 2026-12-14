
// ================= 100 PUSH-UPS A DAY — 30 s, three stacked panels =================
const DUR = 30;
const D1 = 5, D2 = 23;                       // music drops
const HEAD_H = 300, PH = 500, GAP = 10;      // header + panel geometry
const panelY = i => HEAD_H + i * (PH + GAP);
const SIT_SAD = { lean: 0.6, head: 0.55, py: -0.1, L: [1.5, -1.65, 0.15], R: [1.5, -1.65, 0.15], aL: [1.25, 0.35, 1.45, 0], aR: [1.25, 0.35, 1.45, 0] };
const PRONE = { lean: 0, head: -0.15, L: [0, 0, 0.1], R: [0, -0.15, 0.1], aL: [2.7, 0.4, 0.2, 0], aR: [2.7, 0.4, 0.3, 0] };
const SIT_PHONE = { lean: -0.12, head: 0.42, L: [1.5, -0.25, 0.1], R: [1.45, -0.4, 0.12], aL: [0.3, 0.3, 0.5, 0], aR: [0.55, 0.05, 2.0, 0] };

const PANELS = [
  { name: 'DISCIPLINE', sub: 'Shows up anyway.', col: '#ff2a3d', hex: 0xff2a3d, glow: 'rgba(255,55,70,0.65)', quitT: 1e9, quitDay: 0, excuse: '', rate: 1.45, x: 0 },
  { name: 'MOTIVATION', sub: 'Waits for the mood.', col: '#a65cff', hex: 0x9a4dff, glow: 'rgba(170,100,255,0.65)', quitT: 12.8, quitDay: 63, excuse: 'NOT IN THE MOOD', rate: 1.2, x: 40 },
  { name: 'HYPE', sub: 'Starts loud. Ends fast.', col: '#2fa8ff', hex: 0x1e9bff, glow: 'rgba(60,170,255,0.65)', quitT: 7.6, quitDay: 7, excuse: 'TOO TIRED', rate: 0.85, x: 80 },
];

function dayAt(t) {
  if (t < D1) return 1;
  if (t < 21) return Math.round(1 + 299 * Math.pow((t - D1) / 16, 2.2));
  if (t < D2) return Math.round(300 + 64 * prog(t, 21, 22.7));
  return 365;
}

// ---------- rooms ----------
const floorTex = noiseTex('#26262b', 16000, 0.12); floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(4, 3);
const wallT = noiseTex('#1b1b20', 9000, 0.08); wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping; wallT.repeat.set(3, 1);
const hemi = new THREE.HemisphereLight(0xb8c0d8, 0x202026, 0.55); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffffff, 1.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 20 }); key.shadow.bias = -0.0005; scene.add(key, key.target);
function makeRoom(P) {
  const g = new THREE.Group(); g.position.x = P.x; scene.add(g);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), std(0xffffff, 0.92, 0, { map: floorTex })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(10, 4), std(0xffffff, 0.95, 0, { map: wallT })); wall.position.set(0, 2, -1.3); wall.receiveShadow = true; g.add(wall);
  const neonM = new THREE.MeshBasicMaterial({ color: P.hex }); P.neonM = neonM;
  box(7, 0.045, 0.03, neonM, 0.3, 1.55, -1.27, g); box(7, 0.03, 0.03, neonM, 0.3, 0.12, -1.27, g);
  for (const nx of [-1.6, 2.2]) box(0.035, 1.43, 0.03, neonM, nx, 0.835, -1.27, g);
  const mat = box(2.1, 0.02, 0.75, std(new THREE.Color(P.hex).multiplyScalar(0.25).getHex(), 0.9), 0, 0.01, 0, g); mat.castShadow = false;
  // rack + dumbbells, kettlebell, plates
  const dark = std(0x2b2b31, 0.6, 0.3), metal = std(0x55565c, 0.35, 0.8);
  box(1.1, 0.06, 0.35, dark, 2.6, 0.45, -0.9, g); box(0.06, 0.45, 0.35, dark, 2.1, 0.225, -0.9, g); box(0.06, 0.45, 0.35, dark, 3.1, 0.225, -0.9, g);
  for (let i = 0; i < 4; i++) { const dx = 2.25 + i * 0.25; box(0.05, 0.13, 0.13, metal, dx - 0.06, 0.55, -0.9, g); box(0.05, 0.13, 0.13, metal, dx + 0.06, 0.55, -0.9, g); box(0.12, 0.03, 0.03, metal, dx, 0.55, -0.9, g); }
  const kb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), dark); kb.position.set(-1.7, 0.13, -0.5); kb.castShadow = true; g.add(kb);
  const rim = new THREE.PointLight(P.hex, 6, 6, 1.6); rim.position.set(0.4, 1.3, -0.9); g.add(rim); P.rim = rim;
  P.g = g;
}
PANELS.forEach(makeRoom);
const chars = PANELS.map((P, i) => { const ch = makeChar(i === 0); ch.glowCol = P.glow; ch.glowK = 0.45; P.ch = ch; return ch; });

// ---------- characters ----------
function pushupAt(ch, t, rate, ox, shake = 0, hold = -1) {
  let c = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / rate); if (hold >= 0) c = hold;
  const p = mixPose(PUSH_TOP, PUSH_BOT, c); if (shake) { p.head += Math.sin(t * 47) * 0.05 * shake; p.aL[0] += Math.sin(t * 53) * 0.04 * shake; p.aR[0] += Math.sin(t * 59) * 0.04 * shake; }
  applyPose(ch, p); const a = lerp(0.2, 0.08, c); orient(ch, [Math.sin(a), -Math.cos(a), 0], [Math.cos(a), Math.sin(a), 0]);
  pelvisAt(ch, [ox, lerp(0.36, 0.2, c), 0]);
}
function place(P, t) {
  const ch = P.ch; ch.tag = null; ch.phoneOn = false; ch.grey = 0; ch.root.visible = true; ch.root.quaternion.identity();
  const day = dayAt(t);
  if (P === PANELS[0]) {
    setBulk(ch, 0.9 * Math.pow(clamp((day - 1) / 364), 0.75));
    if (t < 19) { pushupAt(ch, t, P.rate, P.x); return; }
    // low point: slower, shaking, hold at the bottom, then push up
    const rate = lerp(1.45, 3.2, prog(t, 19, 21));
    if (t < 21.6) { pushupAt(ch, t, rate, P.x, prog(t, 19.5, 21)); return; }
    if (t < 22.5) { pushupAt(ch, t, rate, P.x, 1.6, lerp(0.7, 0.95, prog(t, 21.6, 22))); return; }
    pushupAt(ch, t, rate, P.x, 1.2, lerp(0.95, 0, ease(prog(t, 22.5, 22.78)))); return;
  }
  setBulk(ch, 0.1);
  if (t < P.quitT) { pushupAt(ch, t * 1.0 + P.x, P.rate, P.x); return; }
  const dt = t - P.quitT; ch.grey = clamp(dt / 0.6);
  if (dt < 2.6) { ch.tag = P.excuse; ch.tagCol = '#cfd2d8'; ch.tagA = prog(dt, 0.1, 0.3) * (1 - prog(dt, 2.2, 2.6)); }
  if (P.name === 'HYPE') { applyPose(ch, breathe(PRONE, t, 0.5)); orient(ch, [0, -1, 0], [1, 0, 0]); pelvisAt(ch, [P.x, 0.13, 0]); return; }
  applyPose(ch, breathe(SIT_PHONE, t, 0.6)); orient(ch, [0.35, 0, 1]); pelvisAt(ch, [P.x + 0.35, 0.15, 0.05]); ch.phoneOn = true;
}

// ---------- 2D panel overlays ----------
const PADR = TT ? 150 : 60;
function panelFrame(i, P, t, appear) {
  const y0 = panelY(i), quit = t >= P.quitT, gq = clamp((t - P.quitT) / 0.6);
  // desaturate + darken when quit
  if (quit) { octx.save(); octx.beginPath(); octx.rect(0, y0, W, PH); octx.clip();
    octx.globalCompositeOperation = 'saturation'; octx.globalAlpha = gq; octx.fillStyle = '#808080'; octx.fillRect(0, y0, W, PH);
    octx.globalCompositeOperation = 'source-over'; octx.globalAlpha = 0.45 * gq; octx.fillStyle = '#000'; octx.fillRect(0, y0, W, PH); octx.restore(); }
  const col = quit ? mixHex(P.col, '#5c5f66', gq) : P.col;
  // borders
  octx.save(); octx.globalAlpha = appear; octx.strokeStyle = col; octx.lineWidth = 3; if (!quit) { octx.shadowColor = P.col; octx.shadowBlur = 18 + 20 * pulse(t, D1, 0.5); }
  octx.beginPath(); octx.moveTo(0, y0 + 1.5); octx.lineTo(W, y0 + 1.5); octx.moveTo(0, y0 + PH - 1.5); octx.lineTo(W, y0 + PH - 1.5); octx.stroke(); octx.restore();
  // label
  octx.save(); octx.globalAlpha = appear; octx.translate(lerp(-300, 0, easeOut(appear)), 0);
  text(P.name, 44, y0 + 66, 68, 900, col, 3, 1, 'left', quit ? null : P.col);
  text(P.sub, 46, y0 + 122, 28, 600, 'rgba(255,255,255,.72)', 1, 1, 'left');
  octx.restore();
  // streak counter
  const streak = quit ? P.quitDay : dayAt(t);
  octx.save(); octx.globalAlpha = appear; const pop = 1 + 0.12 * Math.exp(-((t * 6) % 1) * 4) * (t > D1 && !quit && t < D2 ? 1 : 0);
  text('STREAK', W - PADR, y0 + 52, 26, 800, quit ? '#6b6e75' : 'rgba(255,255,255,.8)', 6, 1, 'right');
  octx.translate(W - PADR, y0 + 135); octx.scale(pop, pop);
  text(String(streak), 0, 0, 112, 900, quit ? '#6b6e75' : '#fff', 1, 1, 'right', quit ? null : P.col);
  octx.restore();
  if (quit) { const sa = prog(t, P.quitT + 0.15, P.quitT + 0.35), ss = lerp(1.8, 1, easeOut(sa));
    octx.save(); octx.globalAlpha = sa; octx.translate(W - PADR - 95, y0 + 245); octx.rotate(-0.16); octx.scale(ss, ss);
    octx.strokeStyle = '#ff2a3d'; octx.lineWidth = 6; octx.beginPath(); octx.roundRect(-95, -36, 190, 72, 10); octx.stroke();
    octx.font = `900 46px ${FONT}`; octx.letterSpacing = '6px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = '#ff2a3d'; octx.fillText('QUIT', 3, 3); octx.restore(); }
}
// energy particles rising around an active stickman
function aura(P, t, k = 1) {
  const p = scr(P.ch.pelvis); octx.save(); octx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) { const ph = (t * (0.35 + rnd(i) * 0.4) + rnd(i + 9)) % 1; const x = p.x + (rnd(i + 3) - 0.5) * 380, y = p.y + 40 - ph * 230;
    octx.globalAlpha = k * Math.sin(ph * Math.PI) * 0.8; octx.fillStyle = P.col; octx.shadowColor = P.col; octx.shadowBlur = 12; octx.beginPath(); octx.arc(x, y, 2.5 + 2.5 * rnd(i + 5), 0, 7); octx.fill(); }
  octx.restore();
}
function sweat(P, t, k) {
  if (k <= 0) return; const hd = scr(P.ch.neck, 0, 0.17, 0); octx.save();
  for (let i = 0; i < 5; i++) { const ph = (t * 1.3 + i / 5) % 1; octx.globalAlpha = k * (1 - ph); octx.fillStyle = '#bfe3ff';
    octx.beginPath(); octx.ellipse(hd.x + (rnd(i) - 0.5) * 60, hd.y - 10 + ph * 90, 5, 8, 0, 0, 7); octx.fill(); }
  octx.restore();
}
function dayPill(label, y, red, alpha = 1, scale = 1) {
  if (alpha <= 0) return; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale); const w = 330;
  octx.fillStyle = 'rgba(6,6,8,.92)'; octx.strokeStyle = red ? 'rgba(255,42,61,.95)' : 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (red) { octx.shadowColor = 'rgba(255,42,61,.9)'; octx.shadowBlur = 30; }
  octx.beginPath(); octx.roundRect(-w / 2, -50, w, 100, 50); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.font = `800 62px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = red ? '#ff2a3d' : '#fff'; octx.fillText(label, 2, 4); octx.restore();
}

// ---------- render passes ----------
function renderPanel(i, P, t, offY, hh, cam, full = false) {
  PANELS.forEach(Q => { Q.g.visible = Q === P; Q.ch.root.visible = Q === P; });
  const quit = t >= P.quitT, gq = clamp((t - P.quitT) / 0.6);
  P.neonM.color.setHex(P.hex).lerp(new THREE.Color(0x222226), gq);
  const low = i === 0 ? prog(t, 19, 21) * (1 - prog(t, 22.6, 22.78)) : 0;
  P.rim.intensity = (quit ? lerp(6, 0.3, gq) : 6) * (1 - 0.5 * low) + (full ? 8 : 0);
  scene.background.setHex(0x060608); scene.fog.color.setHex(P.hex).multiplyScalar(quit ? 0.02 : 0.07); scene.fog.density = 0.05;
  key.intensity = lerp(1.6, 0.9, low); key.position.set(P.x + 1.5, 4, 3); key.target.position.set(P.x, 0, 0);
  hemi.intensity = lerp(0.55, 0.3, low);
  ensureSize(hh); camera.fov = cam.fov; camera.updateProjectionMatrix();
  const shk = 0.03 * pulse(t, D1, 0.3) + 0.05 * pulse(t, D2, 0.4) + 0.012 * low; const kk = Math.floor(t * 60);
  camera.position.set(cam.cp[0] + (rnd(kk + i) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3 + i) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
  bloom.strength = full ? 0.7 : 0.55;
  composer.render();
  octx.drawImage(renderer.domElement, 0, offY, W, hh);
  octx.save(); octx.beginPath(); octx.rect(0, offY, W, hh); octx.clip(); HH = hh; OFFY = offY;
  if (!quit || full) aura(P, t, full ? 1.4 : (i === 0 ? 1 + 0.6 * low : 0.8));
  drawSticks([P.ch], null, t);
  if (i === 0) sweat(P, t, low);
  const v = octx.createRadialGradient(W / 2, offY + hh / 2, hh * 0.25, W / 2, offY + hh / 2, Math.max(W, hh) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); octx.fillStyle = v; octx.fillRect(0, offY, W, hh);
  octx.restore();
}
const panelCam = P => ({ cp: [P.x + 0.12, 0.66, 3.0], look: [P.x + 0.28, 0.38, 0], fov: 26 });

window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  PANELS.forEach(P => place(P, t));
  if (t >= 2.6 && t < D2) {
    // header glow
    const hg = octx.createLinearGradient(0, 0, 0, HEAD_H); hg.addColorStop(0, '#000'); hg.addColorStop(1, '#120709'); octx.fillStyle = hg; octx.fillRect(0, 0, W, HEAD_H);
    PANELS.forEach((P, i) => { const ap = easeOut(prog(t, 2.8 + i * 0.15, 3.3 + i * 0.15)); if (ap <= 0) return;
      const off = lerp(W, 0, ap); octx.save(); octx.translate(off, 0); renderPanel(i, P, t, panelY(i), PH, panelCam(P)); octx.restore(); });
    PANELS.forEach((P, i) => { const ap = prog(t, 3.1 + i * 0.15, 3.5 + i * 0.15); if (ap > 0 && !CLEAN) panelFrame(i, P, t, ap); });
    // quit flash on that panel
    PANELS.forEach((P, i) => { const f = 0.6 * pulse(t, P.quitT, 0.18); if (f > 0.01) overlay('#fff', f, panelY(i), PH); });
    if (!CLEAN) {
      const day = dayAt(t), pa = prog(t, 3.2, 3.6); const pop = t > D1 ? 1 + 0.05 * Math.exp(-((t * 6) % 1) * 5) : 1;
      dayPill(`DAY ${day}`, 190, false, pa, pop * (1 + 0.15 * pulse(t, D1, 0.35)));
      const caps = [[3.4, 7.5, '100 PUSH-UPS. EVERY DAY.', '#fff'], [7.9, 11.8, 'DAY 7. HYPE IS GONE.', '#7fc8ff'], [13.1, 17.6, 'DAY 63. MOTIVATION LEFT.', '#c49bff'], [19.2, 22.7, 'NOBODY IS WATCHING.', '#ff2a3d']];
      for (const [a, b, s, c] of caps) text(s, W / 2, 272, 34, 800, c, 5, prog(t, a, a + 0.25) * (1 - prog(t, b - 0.25, b)), 'center', c === '#ff2a3d' ? 'rgba(255,42,61,.8)' : null);
      text('DISCIPLINE > MOTIVATION', W / 2, 1870, 24, 800, 'rgba(255,255,255,.28)', 8, prog(t, 3.5, 4), 'center');
    }
    overlay('#fff', 0.35 * pulse(t, D1, 0.25));
  }
  if (t >= D2 && t < 27) {
    // full screen: the one who stayed
    const P = PANELS[0], ch = P.ch; const f = ease(prog(t, D2, D2 + 1.2));
    applyPose(ch, breathe(mixPose(STAND, FLEX, ease(prog(t, D2 + 0.1, D2 + 0.6))), t)); orient(ch, [0.25, 0, 1]); ch.root.position.set(P.x, 0, 0.1); setBulk(ch, 0.9); ch.glowK = 0.7;
    const cam = { cp: [P.x + lerp(1.4, 1.0, f), lerp(1.0, 1.1, f), lerp(3.6, 4.2, f)], look: [P.x, 0.78, 0], fov: 40 };
    renderPanel(0, P, t, 0, H, cam, true); ch.glowK = 0.45;
    if (!CLEAN) {
      dayPill('DAY 365', 300, true, prog(t, D2 + 0.15, D2 + 0.35), lerp(1.4, 1, easeOut(prog(t, D2 + 0.15, D2 + 0.5))));
      text('STREAK UNBROKEN.', W / 2, 400, 34, 800, 'rgba(255,255,255,.85)', 8, prog(t, D2 + 0.6, D2 + 0.9));
      text("He didn't feel like it either.", W / 2, 1330, 54, 800, '#fff', 1, prog(t, 24.4, 24.8) * (1 - prog(t, 26.6, 26.95)));
    }
    overlay('#fff', 0.9 * pulse(t, D2, 0.3));
  }
  // hook
  if (t < 3.0) { const a = 1 - prog(t, 2.6, 3.0); overlay('#000', a);
    text('3 people.', W / 2, 800, 84, 800, '#f2f2f2', 1, prog(t, 0.2, 0.45) * a);
    text('1 goal:', W / 2, 900, 84, 800, '#f2f2f2', 1, prog(t, 0.9, 1.15) * a);
    const sc = lerp(1.3, 1, easeOut(prog(t, 1.6, 1.9))); octx.save(); octx.translate(W / 2, 1030); octx.scale(sc, sc);
    text('100 PUSH-UPS A DAY.', 0, 0, 92, 900, '#ff2a3d', 2, prog(t, 1.6, 1.65) * a, 'center', 'rgba(255,42,61,1)'); octx.restore(); }
  // final card
  if (t >= 27) { overlay('#000', 1); const a1 = easeOut(prog(t, 27.1, 27.5));
    text('Motivation starts it.', W / 2, 860 - 20 * (1 - a1), 64, 700, '#f2f2f2', 1, a1);
    const a2 = prog(t, 27.9, 28.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, 27.9, 28.25))); octx.save(); octx.translate(W / 2, 1000); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 92px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, 27.9, 0.6); octx.fillStyle = '#ff2a3d'; octx.fillText('DISCIPLINE', 1, 0); octx.fillText('FINISHES IT.', 1, 105); octx.restore(); }
    overlay('#ff2a3d', 0.2 * pulse(t, 27.9, 0.3)); overlay('#000', prog(t, 29.2, 30)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - 27) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
