// ================= THE FLOOR IS LAVA — Ego / Laziness / Motivation vs Discipline, 30 s =================
const D1 = 5, D2 = 23;
const HEAD_H = 300, PH = 500, GAP = 10;
const panelY = i => HEAD_H + i * (PH + GAP);
const SX = 1.3, SY = 0.5, TOP = 25;                    // step spacing, top step for the hero
const PANELS = [
  { name: 'EGO', sub: 'Stops for the photo.', col: '#b46bff', hex: 0xa05cff, glow: 'rgba(180,110,255,0.65)', x0: 0, outT: 8.75, stop: 6.0, stamp: 'BURNED',
    sky: ['#14081e', '#5a1a40', '#ff7a40'], rate: t => 1.0, L0: -0.675, LR: 0.42 },
  { name: 'LAZINESS', sub: 'Thinks it has time.', col: '#ff9a1f', hex: 0xff8a10, glow: 'rgba(255,160,40,0.7)', x0: 2000, outT: 13.55, stop: 10.0, stamp: 'BURNED',
    sky: ['#1a0804', '#7a2a10', '#ffa040'], rate: t => 0.9, L0: -0.92, LR: 0.4 },
  { name: 'MOTIVATION', sub: 'Fast start. No finish.', col: '#3aa8ff', hex: 0x2a9bff, glow: 'rgba(70,170,255,0.65)', x0: 4000, outT: 18.35, stop: 13.8, stamp: 'BURNED',
    sky: ['#0a0a22', '#3a1a40', '#ff6a30'], rate: t => t < D1 ? 1.0 : t < 10 ? 2.0 : 1.0, L0: -0.59, LR: 0.55 },
];
const HERO = { name: 'DISCIPLINE', col: '#ff2a3d', hex: 0xff2a3d, glow: 'rgba(255,55,70,0.7)', x0: 6000, outT: 99, stop: 99, sky: ['#12030a', '#6a0c18', '#ff6030'],
  rate: t => 1.0, L0: -0.5, LR: 0.44 };
const ALL = [...PANELS, HERO];
const [EGO, LAZ, MOT] = PANELS;
const DT = 1 / 240, NS = Math.ceil(31 / DT);
ALL.forEach(P => { P.s = new Float32Array(NS); let s = 0;
  for (let k = 0; k < NS; k++) { const t = k * DT; if (t < P.stop) s += P.rate(t) * DT; else if (s % 1 > 1e-4 && s % 1 < 0.9999) s = Math.min(Math.ceil(s), s + P.rate(t) * DT); if (P === HERO) s = Math.min(s, TOP); P.s[k] = s; } });
const at = (arr, t) => { const f = clamp(t, 0, 30.9) / DT, i = Math.floor(f), u = f - i; return lerp(arr[i], arr[Math.min(NS - 1, i + 1)], u); };
const lavaY = (P, t) => P.L0 + P.LR * Math.min(t, P === HERO ? 25.5 : 99);
const stepX = (P, k) => P.x0 + k * SX, stepY = k => k * SY;
// hop path: stand for the first part of every step, then an arc to the next ledge
function hop(P, t) { const s = at(P.s, t), k = Math.floor(s + 1e-4), f = s - k; const u = clamp((f - 0.42) / 0.58);
  return { k, f, u, x: lerp(stepX(P, k), stepX(P, k + 1), u), y: lerp(stepY(k), stepY(k + 1), u) + 0.55 * Math.sin(Math.PI * u) }; }

// ---------- volcano strips ----------
const hemi = new THREE.HemisphereLight(0xffd0b0, 0x2a0c08, 0.6); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffb080, 1.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -8, right: 8, top: 7, bottom: -6, near: 0.5, far: 60 }); key.shadow.bias = -0.0006; scene.add(key, key.target);
const rim = new THREE.PointLight(0xffffff, 5, 7, 1.5); scene.add(rim);
const lavaL = new THREE.PointLight(0xff5a10, 30, 9, 1.4); scene.add(lavaL);
function skyTex(c) { return canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c[0]); gr.addColorStop(0.55, c[1]); gr.addColorStop(0.75, c[2]); gr.addColorStop(1, c[2]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 7; i++) { g.globalAlpha = 0.4; g.fillStyle = '#0c0608'; g.beginPath(); g.ellipse(Math.random() * w, h * (0.1 + Math.random() * 0.3), 90 + Math.random() * 60, 16 + Math.random() * 12, 0, 0, 7); g.fill(); } g.globalAlpha = 1; }); }
const lavaTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#7a1004'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { const x = Math.random() * w, y = Math.random() * h, r = 6 + Math.random() * 30; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, Math.random() < 0.5 ? '#ffd040' : '#ff7a10'); gr.addColorStop(1, 'rgba(200,40,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  g.strokeStyle = 'rgba(40,6,2,.7)'; g.lineWidth = 5; for (let i = 0; i < 40; i++) { g.beginPath(); let x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (Math.random() - 0.5) * 80; y += (Math.random() - 0.5) * 80; g.lineTo(x, y); } g.stroke(); } });
lavaTex.wrapS = lavaTex.wrapT = THREE.RepeatWrapping; lavaTex.repeat.set(30, 8);
const rockTex = noiseTex('#2a2224', 16000, 0.3);
const rockM = std(0xffffff, 0.92, 0, { map: rockTex }), rockTopM = std(0x3a3234, 0.85);
const lavaM = std(0xffffff, 0.6, 0, { map: lavaTex, emissive: 0xffffff, emissiveMap: lavaTex, emissiveIntensity: 1.5 });
function makeStrip(P, idx) {
  const g = new THREE.Group(); scene.add(g); P.g = g; P.bg = skyTex(P.sky); P.fogC = new THREE.Color(P.sky[1]).lerp(new THREE.Color(P.sky[0]), 0.3);
  const n = P === HERO ? TOP : 24;
  for (let k = -3; k <= n; k++) { const top = stepY(Math.max(0, k)); const hgt = top + 30; const w = 0.8 + 0.08 * (rnd(k + idx * 9) - 0.5);
    const b = box(w, hgt, 1.3, rockM, stepX(P, k), top - hgt / 2, 0, g); b.castShadow = true; b.receiveShadow = true;
    box(w + 0.06, 0.08, 1.36, rockTopM, stepX(P, k), top - 0.04, 0, g).receiveShadow = true; }
  if (P === HERO) { const top = stepY(TOP); const pl = box(9, top + 30, 3, rockM, stepX(P, TOP) + 4.1, top - (top + 30) / 2, -0.4, g); pl.receiveShadow = true;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 8), std(0xdddddd, 0.4, 0.6)); pole.position.set(stepX(P, TOP) + 2.6, top + 1.1, -0.6); g.add(pole);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.55, 8, 2), std(0xff2a3d, 0.6, 0, { emissive: 0xff1020, emissiveIntensity: 0.9, side: THREE.DoubleSide })); flag.position.set(stepX(P, TOP) + 3.06, top + 1.9, -0.6); g.add(flag); P.flag = flag; }
  for (let i = 0; i < 26; i++) { const h = 3 + rnd(i + idx * 5) * 12, w = 1 + rnd(i + 2) * 2.5; box(w, h + 30, w, std(0x1a1214, 0.95), P.x0 - 8 + i * 2.6 + rnd(i) * 1.5, stepY(Math.max(0, (i * 2.6 - 6) / SX)) * 0.8 + h / 2 - 22, -6 - rnd(i + 7) * 5, g); }
  const lava = new THREE.Mesh(new THREE.PlaneGeometry(220, 60), lavaM); lava.rotation.x = -Math.PI / 2; lava.position.set(P.x0 + 30, 0, -8); g.add(lava); P.lava = lava;
}
ALL.forEach(makeStrip);

// ---------- climbers ----------
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.12); });
HERO.ch = makeChar(true); setBulk(HERO.ch, 0.35);
const CROUCH = { lean: 0.35, head: -0.2, py: -0.2, L: [0.95, -1.5, 0.1], R: [0.95, -1.5, 0.1], aL: [-0.6, 0.2, 0.3, 0], aR: [-0.6, 0.2, 0.3, 0] };
const JUMPP = { lean: 0.2, head: -0.2, L: [1.1, -1.6, 0.1], R: [0.6, -0.9, 0.1], aL: [1.9, 0.3, 0.2, 0], aR: [1.7, 0.4, 0.2, 0] };
const SELFIE = { ...STAND, lean: -0.05, head: -0.3, aR: [2.3, 0.35, 0.6, 0], aL: [0.4, 1.0, 0.3, 0] };
const SIT_EDGE = { ...SIT, lean: -0.1, head: 0.15, aL: [-0.4, 0.3, 0.2, 0], aR: [-0.4, 0.3, 0.2, 0] };
const BENT = t => ({ lean: 0.85, head: -0.45 + 0.05 * Math.sin(t * 5), py: -0.05, L: [0.35, -0.55, 0.12], R: [0.25, -0.45, 0.12], aL: [0.9, 0.25, 0.15, 0], aR: [0.9, 0.25, 0.15, 0] });
const PANIC = t => ({ lean: -0.1, head: -0.35, L: [0.2 + 0.3 * Math.sin(t * 14), -0.4, 0.15], R: [0.2 - 0.3 * Math.sin(t * 14), -0.4, 0.15], aL: [0.3, 2.6 + 0.2 * Math.sin(t * 12), 0.2, 0], aR: [0.3, 2.6 + 0.2 * Math.cos(t * 12), 0.2, 0] });
function hopPose(h, tired = 0) { if (h.u > 0) return mixPose(CROUCH, JUMPP, ease(clamp(h.u * 3))) ; const c = clamp((h.f - 0.28) / 0.14); const st = { ...STAND, lean: 0.08 + 0.2 * tired, head: 0.1 * tired };
  return mixPose(st, CROUCH, ease(c)); }
function placeAll(P, t) {
  const ch = P.ch; ch.tag = null; ch.grey = 0; ch.root.visible = true; ch.phoneOn = false; P.say = null; ch.burnY = 0;
  const h = hop(P, t); P.h = h; let pose = hopPose(h), fwd = [1, 0, 0], pos = [h.x, h.y + 0.02, 0];
  if (P === HERO && t > 25.0) { const u = ease(prog(t, 25.0, 25.5)); pos = [stepX(P, TOP) + 1.3 * u, stepY(TOP) + 0.02, 0]; pose = t < 25.5 ? gaitPose(t * 7, false) : mixPose(STAND, VICTORY, ease(prog(t, 25.5, 25.8)));
    if (t > 25.5) fwd = [lerp(1, 0.3, prog(t, 25.5, 25.8)), 0, lerp(0, 0.9, prog(t, 25.5, 25.8))]; }
  if (P === EGO && t > EGO.stop) { pose = mixPose(STAND, SELFIE, ease(prog(t, 6.05, 6.4))); ch.phoneOn = t > 6.3; fwd = [-0.6, 0, 0.8]; if (t > 6.4) P.say = ['ONE PIC!', '#e3c6ff', prog(t, 6.4, 6.55)]; }
  if (P === LAZ && t > LAZ.stop) { const u = ease(prog(t, 10.05, 10.5)); pose = mixPose(STAND, SIT_EDGE, u); pos = [h.x + 0.2 * u, h.y + 0.02 - 0.45 * u, 0.1]; if (t > 10.6) P.say = ["IT'S STILL FAR...", '#ffd29a', prog(t, 10.6, 10.8)]; }
  if (P === MOT && t > 9.0 && t < MOT.stop) pose = hopPose(h, prog(t, 10, 13.8));
  if (P === MOT && t > 14.0) { pose = mixPose(STAND, BENT(t), ease(prog(t, 14.0, 14.6))); if (t > 14.8) P.say = ["I'M DONE...", '#bfe2ff', prog(t, 14.8, 15.0)]; }
  const d = t - P.outT;
  if (d > -0.9 && P !== HERO) { pose = mixPose(pose, PANIC(t), ease(prog(d, -0.9, -0.5))); fwd = [0.3, 0, 0.9]; P.say = null; if (P === LAZ) pos[1] = lerp(pos[1], h.y + 0.02, ease(prog(d, -0.9, -0.5))); }
  if (d > 0) { ch.grey = clamp(d / 0.35); ch.burnY = 1.9 * ease(prog(d, 0.05, 1.3)); pos[1] -= ch.burnY; }
  applyPose(ch, pose); standAt(ch, pos, fwd);
  if (P.flag) { const p = P.flag.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, 0.08 * Math.sin(t * 8 - x * 6) * (x + 0.45)); } p.needsUpdate = true; }
}
const kAt = q => HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * q.w.distanceTo(camera.position));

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
  const m = Math.floor(at(P.s, Math.min(t, P.outT)) + 1e-3);
  octx.save(); octx.globalAlpha = appear; text('STEPS', W - PADR, y0 + 52, 26, 800, out ? '#6b6e75' : 'rgba(255,255,255,.8)', 6, 1, 'right');
  text(String(m), W - PADR, y0 + 128, 96, 900, out ? '#6b6e75' : '#fff', 1, 1, 'right', out ? null : P.col); octx.restore();
  if (out) { const sa = prog(t, P.outT + 0.45, P.outT + 0.65), ss = lerp(1.8, 1, easeOut(sa)); const w = 300;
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
function embers(t, offY, hh, n = 18) { octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const ph = (t * (0.25 + rnd(i) * 0.4) + rnd(i + 9)) % 1; const x = rnd(i + 3) * W, y = offY + hh * (1 - ph);
  octx.globalAlpha = Math.sin(ph * Math.PI) * 0.7; octx.fillStyle = i % 3 ? '#ff9a40' : '#ffd060'; octx.beginPath(); octx.arc(x + 20 * Math.sin(t + i), y, 2 + 2.5 * rnd(i + 5), 0, 7); octx.fill(); } octx.restore(); }
// sticks are 2D: clip them at the lava surface so a burning climber sinks into it
function drawClipped(P, t, offY, hh) { const L = lavaY(P, t); const q = scrW(at(P.s, t) * SX + P.x0, L, 0.3); const ly = clamp(q.y, offY, offY + hh);
  octx.save(); octx.beginPath(); octx.rect(0, offY, W, ly - offY); octx.clip(); drawSticks([P.ch], null, t); octx.restore();
  if (P.ch.burnY > 0 && P.ch.burnY < 1.8) { const c = scrW(P.ch.root.position.x, L, 0.3); const k = kAt(c); octx.save(); octx.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 5; j++) { const f = 1 + 0.3 * Math.sin(t * (11 + j) + j); octx.fillStyle = j % 2 ? 'rgba(255,200,70,.6)' : 'rgba(255,90,20,.6)'; octx.beginPath(); octx.ellipse(c.x + (j - 2) * 0.12 * k, c.y - 0.2 * k * f, 0.12 * k, 0.32 * k * f, 0, 0, 7); octx.fill(); } octx.restore(); }
  if (P.ch.burnY > 0) { const c = scrW(P.ch.root.position.x, L + 0.5, 0.3); const k = kAt(c); octx.save(); for (let j = 0; j < 8; j++) { const ph = (t * 0.6 + j / 8) % 1; octx.globalAlpha = 0.35 * Math.sin(ph * Math.PI) * clamp(P.ch.burnY);
    octx.fillStyle = '#3a3438'; octx.beginPath(); octx.arc(c.x + Math.sin(j * 3 + t) * 0.3 * k, c.y - ph * 1.6 * k, (0.15 + 0.3 * ph) * k, 0, 7); octx.fill(); } octx.restore(); } }

// ---------- render ----------
function setWorld(P, t) { ALL.forEach(Q => { const on = Q === P; Q.g.visible = on; Q.ch.root.visible = on; });
  scene.background = P.bg; scene.fog.color.copy(P.fogC); scene.fog.density = 0.03; key.color.copy(new THREE.Color(P.sky[2])); hemi.color.copy(new THREE.Color(P.sky[2])).lerp(new THREE.Color('#ffffff'), 0.4); rim.color.setHex(P.hex);
  P.lava.position.y = lavaY(P, t); lavaTex.offset.set(t * 0.02, t * 0.011); lavaM.emissiveIntensity = 1.4 + 0.25 * Math.sin(t * 3); }
function renderPanel(i, P, t, offY, hh) {
  setWorld(P, t); placeAll(P, t); const s = at(P.s, Math.min(t, P.outT)); const mx = P.x0 + s * SX + 0.3, my = stepY(s) + 0.35;
  key.position.set(mx - 6, my + 8, 6); key.target.position.set(mx, my, 0); rim.intensity = 6; rim.position.set(P.ch.root.position.x - 0.4, P.ch.root.position.y + 1.0, 1.2);
  lavaL.position.set(mx, lavaY(P, t) + 0.6, 1.2); lavaL.intensity = 30;
  ensureSize(hh); camera.fov = 26; camera.updateProjectionMatrix(); const shk = 0.03 * pulse(t, D1, 0.3) + 0.1 * pulse(t, P.outT, 0.3); const kk = Math.floor(t * 60);
  camera.position.set(mx + (rnd(kk + i) - 0.5) * shk, my + 0.5 + (rnd(kk + i + 3) - 0.5) * shk, 8.0); camera.lookAt(mx, my, 0);
  bloom.strength = 0.55; composer.render(); octx.drawImage(renderer.domElement, 0, offY, W, hh);
  octx.save(); octx.beginPath(); octx.rect(0, offY, W, hh); octx.clip(); HH = hh; OFFY = offY;
  drawClipped(P, t, offY, hh); embers(t, offY, hh, 12); drawSay(P);
  const v = octx.createRadialGradient(W / 2, offY + hh / 2, hh * 0.25, W / 2, offY + hh / 2, Math.max(W, hh) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); octx.fillStyle = v; octx.fillRect(0, offY, W, hh);
  octx.restore(); }
function renderHero(t) {
  const P = HERO; setWorld(P, t); placeAll(P, t); const s = at(P.s, t); const up = ease(prog(t, 25.2, 26.6));
  const mx = P.x0 + s * SX + 0.5 + 0.8 * up, my = stepY(s) - 0.4 + 0.9 * up;
  key.position.set(mx - 6, my + 8, 6); key.target.position.set(mx, my, 0); rim.intensity = 10; rim.position.set(P.ch.root.position.x - 0.5, P.ch.root.position.y + 1.4, 1.3);
  lavaL.position.set(mx, lavaY(P, t) + 0.8, 1.5); lavaL.intensity = 16;
  ensureSize(H); camera.fov = 42; camera.updateProjectionMatrix(); const shk = 0.06 * pulse(t, D2, 0.4); const kk = Math.floor(t * 60);
  camera.position.set(mx + (rnd(kk) - 0.5) * shk, my + 1.0 + (rnd(kk + 3) - 0.5) * shk, 7.2 + 1.5 * up); camera.lookAt(mx, my + 0.5, 0);
  bloom.strength = 0.45; composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); HH = H; OFFY = 0;
  P.ch.glowK = 0.75; drawClipped(P, t, 0, H); embers(t, 0, H, 30);
  const v = octx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H); }
const clock = t => `0:${String(Math.floor(Math.min(t, 59))).padStart(2, '0')}`;

window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  if (t < D2) {
    const hg = octx.createLinearGradient(0, 0, 0, HEAD_H); hg.addColorStop(0, '#000'); hg.addColorStop(1, '#0c0708'); octx.fillStyle = hg; octx.fillRect(0, 0, W, HEAD_H);
    PANELS.forEach((P, i) => { const ap = easeOut(prog(t, i * 0.12, 0.4 + i * 0.12)); if (ap <= 0) return; octx.save(); octx.translate(lerp(W, 0, ap), 0); renderPanel(i, P, t, panelY(i), PH); octx.restore(); });
    PANELS.forEach((P, i) => { const ap = prog(t, 0.2 + i * 0.12, 0.55 + i * 0.12); if (ap > 0 && !CLEAN) panelFrame(i, P, t, ap); });
    PANELS.forEach((P, i) => overlay(RED, 0.5 * pulse(t, P.outT, 0.2), panelY(i), PH));
    const bu = prog(t, 21.0, 22.78) * (t < 22.78 ? 1 : 0); if (bu > 0) { const gr = octx.createLinearGradient(0, H, 0, H - 900 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.55 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); }
    if (!CLEAN) { pill(clock(t), 180, null, prog(t, 0.3, 0.6), 1 + 0.15 * pulse(t, D1, 0.35), 250);
      const caps = [[0.4, 6.0, 'THE FLOOR IS LAVA. CLIMB.', '#fff'], [6.2, 8.6, 'EGO STOPPED FOR A PHOTO.', '#d3a6ff'], [9.0, 10.3, 'THE LAVA DIDN\'T STOP.', '#d3a6ff'], [10.5, 13.4, 'LAZINESS SAT DOWN.', '#ffb45a'], [13.7, 15.4, '"IT\'S STILL FAR..."', '#ffb45a'],
        [15.6, 18.2, 'MOTIVATION BURNED OUT.', '#8fcaff'], [18.5, 21.0, '...LITERALLY.', '#8fcaff'], [21.2, 22.75, 'THE LAVA KEEPS RISING...', RED]];
      for (const [a, b, s, c] of caps) text(s, W / 2, 268, 36, 800, c, 4, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b)), 'center', c === RED ? 'rgba(255,42,61,.8)' : null);
      if (!TT) text('DISCIPLINE > MOTIVATION', W / 2, 1870, 24, 800, 'rgba(255,255,255,.28)', 8, prog(t, 0.5, 1), 'center'); }
    overlay('#fff', 0.35 * pulse(t, D1, 0.25));
  }
  if (t >= D2 && t < 27) {
    renderHero(t);
    if (!CLEAN) { const hy = TT ? 230 : 190;
      pill('DISCIPLINE', hy, true, prog(t, D2 + 0.1, D2 + 0.3), lerp(1.4, 1, easeOut(prog(t, D2 + 0.1, D2 + 0.45))), 440);
      text('ONE STEP. EVERY DAY.', W / 2, hy + 95, 30, 800, 'rgba(255,255,255,.85)', 5, prog(t, D2 + 0.4, D2 + 0.7));
      bigCaption([['STEP.', '#fff', 100]], 23.4, 24.2, t, 1380); bigCaption([['STEP.', '#fff', 100]], 24.35, 25.15, t, 1380); bigCaption([['ABOVE IT.', RED, 130]], 25.5, 26.95, t, 1380); }
    overlay('#fff', 0.8 * pulse(t, D2, 0.3));
  }
  if (t >= 27) { overlay('#000', 1); const a1 = easeOut(prog(t, 27.1, 27.5));
    text('Ego stopped for a photo.', W / 2, 720 - 20 * (1 - a1), 52, 700, '#f2f2f2', 1, a1);
    text('Laziness sat down.', W / 2, 795 - 20 * (1 - a1), 52, 700, '#c4c6cc', 1, prog(t, 27.3, 27.6));
    text('Motivation burned out.', W / 2, 870 - 20 * (1 - a1), 52, 700, '#9a9ca2', 1, prog(t, 27.5, 27.8));
    const a2 = prog(t, 27.9, 28.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, 27.9, 28.25))); octx.save(); octx.translate(W / 2, 1040); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 104px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, 27.9, 0.6); octx.fillStyle = RED; octx.fillText("DON'T STOP", 1, 0); octx.fillText('CLIMBING.', 1, 116); octx.restore(); }
    overlay(RED, 0.2 * pulse(t, 27.9, 0.3)); overlay('#000', prog(t, 29.2, 30)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - 27) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
