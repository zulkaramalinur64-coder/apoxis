// ================= YOUR PHONE vs YOUR DREAM — Ego / Laziness / Motivation vs Discipline, 30 s =================
const D1 = 5, D2 = 23;
const HEAD_H = 300, PH = 500, GAP = 10;
const panelY = i => HEAD_H + i * (PH + GAP);
const V = 1.5;
const PANELS = [
  { name: 'EGO', sub: 'Posts the dream.', col: '#b46bff', hex: 0xa05cff, glow: 'rgba(180,110,255,0.65)', x0: 0, outT: 8.75, stopT: 6.4, stamp: 'DREAM LOST', dream: 'GET SHREDDED',
    sky: ['#0c0618', '#3a1a5a', '#7a4aa0'], v: t => t < 6.4 ? V : V * (1 - prog(t, 6.4, 6.8)) },
  { name: 'LAZINESS', sub: 'Scrolls past it.', col: '#ff9a1f', hex: 0xff8a10, glow: 'rgba(255,160,40,0.7)', x0: 2000, outT: 13.55, stopT: 10.0, stamp: 'DREAM LOST', dream: 'OWN BUSINESS',
    sky: ['#140804', '#5a2a10', '#a06030'], v: t => t < 9.6 ? V * 0.9 : V * 0.9 * (1 - prog(t, 9.6, 10.0)) },
  { name: 'MOTIVATION', sub: 'Watches videos about it.', col: '#3aa8ff', hex: 0x2a9bff, glow: 'rgba(70,170,255,0.65)', x0: 4000, outT: 18.35, stopT: 13.8, stamp: 'DREAM LOST', dream: 'RUN A MARATHON',
    sky: ['#040a1c', '#14305a', '#3a6aa0'], v: t => t < D1 ? V : t < 10 ? 2.8 : t < 13.8 ? lerp(2.8, 0, prog(t, 10, 13.8)) : 0 },
];
const HERO = { name: 'DISCIPLINE', col: '#ff2a3d', hex: 0xff2a3d, glow: 'rgba(255,55,70,0.7)', x0: 6000, outT: 99, stopT: 99, dream: 'THE DREAM', sky: ['#12030a', '#4a0c1c', '#a03040'],
  v: t => t < 23.25 ? V : t < 23.95 ? V * (1 - prog(t, 23.25, 23.5)) : t < 25.3 ? lerp(0, 4.2, prog(t, 23.95, 24.3)) : 0 };
const ALL = [...PANELS, HERO];
const [EGO, LAZ, MOT] = PANELS;
const DT = 1 / 240, NS = Math.ceil(31 / DT);
ALL.forEach(P => { P.rx = new Float32Array(NS); P.ph = new Float32Array(NS); let x = P.x0 + 3, ph = 0;
  for (let k = 0; k < NS; k++) { const t = k * DT, v = P.v(t); x += v * DT; ph += v * DT * (v > 2.2 ? 4.2 : 6.0); P.rx[k] = x; P.ph[k] = ph; } });
const at = (arr, t) => { const f = clamp(t, 0, 30.9) / DT, i = Math.floor(f), u = f - i; return lerp(arr[i], arr[Math.min(NS - 1, i + 1)], u); };
// screen time: phone hours piling up once they stop
function scrT(P, t) { const m = Math.max(0, Math.floor((Math.min(t, P.outT + 0.3) - P.stopT) * 70)); return m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`; }

// ---------- night city strips ----------
const hemi = new THREE.HemisphereLight(0xc8d0ff, 0x141218, 0.55); scene.add(hemi);
const key = new THREE.DirectionalLight(0xb0c0ff, 1.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -8, right: 8, top: 7, bottom: -4, near: 0.5, far: 60 }); key.shadow.bias = -0.0006; scene.add(key, key.target);
const rim = new THREE.PointLight(0xffffff, 5, 7, 1.5); scene.add(rim);
const orbL = new THREE.PointLight(0xffffff, 0, 6, 1.6); scene.add(orbL);
const lampL = new THREE.PointLight(0xffd8a0, 6, 9, 1.4); scene.add(lampL);
function skyTex(c) { return canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c[0]); gr.addColorStop(0.5, c[1]); gr.addColorStop(0.64, c[2]); gr.addColorStop(1, c[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 140; i++) { g.globalAlpha = Math.random() * 0.7; g.fillStyle = '#fff'; g.fillRect(Math.random() * w, Math.random() * h * 0.45, 1.5, 1.5); } g.globalAlpha = 1; }); }
const asphalt = noiseTex('#26252a', 24000, 0.2); asphalt.repeat.set(40, 2);
const winTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#24222a'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) { const r = Math.random(); g.fillStyle = r < 0.35 ? '#ffcf80' : r < 0.45 ? '#9fd0ff' : '#121116'; g.fillRect(16 + x * 82, 16 + y * 31, 50, 20); } });
function makeStrip(P, idx) {
  const g = new THREE.Group(); scene.add(g); P.g = g; P.bg = skyTex(P.sky); P.fogC = new THREE.Color(P.sky[1]).lerp(new THREE.Color(P.sky[0]), 0.4);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(90, 8), std(0xffffff, 0.6, 0, { map: asphalt })); road.rotation.x = -Math.PI / 2; road.position.set(P.x0 + 30, 0, 0.5); road.receiveShadow = true; g.add(road);
  box(90, 0.14, 2.2, std(0x4a4650, 0.8), P.x0 + 30, 0.07, -2.4, g).receiveShadow = true;
  const bm = std(0xffffff, 0.95, 0, { map: winTex, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 0.6 });
  for (let i = 0; i < 14; i++) { const h = 5 + rnd(i + idx * 13) * 9, w = 4 + rnd(i + 5) * 3; const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 4), bm); b.position.set(P.x0 - 6 + i * 6.5, h / 2, -6.5); g.add(b); }
  const dk = std(0x1a1a20, 0.5, 0.6), glowM = new THREE.MeshBasicMaterial({ color: 0xffe2b0 });
  for (let i = 0; i < 10; i++) { const lx = P.x0 + 1 + i * 5.5; box(0.08, 3.2, 0.08, dk, lx, 1.6, -1.8, g); box(0.6, 0.06, 0.08, dk, lx + 0.28, 3.18, -1.8, g); const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), glowM); b.position.set(lx + 0.55, 3.1, -1.8); g.add(b);
    if (i % 2 === 0) { const bn = std(0x3a2a20, 0.8); box(1.3, 0.06, 0.4, bn, lx + 2.6, 0.45, -1.9, g); box(1.3, 0.35, 0.05, bn, lx + 2.6, 0.68, -2.08, g); } }
  P.lamps = Array.from({ length: 10 }, (_, i) => P.x0 + 1.55 + i * 5.5);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(P.hex).lerp(new THREE.Color(0xffffff), 0.35) })); g.add(orb); P.orb = orb;
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 16), new THREE.MeshBasicMaterial({ color: P.hex, transparent: true, opacity: 0.35, depthWrite: false })); orb.add(halo);
}
ALL.forEach(makeStrip);

// ---------- walkers ----------
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.12); });
HERO.ch = makeChar(true); setBulk(HERO.ch, 0.4);
const SELFIE = { ...STAND, lean: -0.05, head: -0.3, aR: [2.3, 0.35, 0.6, 0], aL: [0.4, 1.0, 0.3, 0] };
const LOOKPH = { ...STAND, lean: 0.12, head: 0.5, aR: [0.9, 0.2, 1.6, 0], aL: [0.6, 0.25, 1.2, 0] };
const SITPH = { ...SIT, lean: 0.25, head: 0.55, aR: [0.8, 0.2, 1.7, 0], aL: [0.6, 0.2, 1.4, 0] };
const DROPPH = { ...STAND, lean: 0.0, head: -0.2, aR: [0.6, 0.6, 0.2, 0], aL: [0.1, 0.15, 0.2, 0] };
function placeAll(P, t) { placeAll0(P, t); P.orb.position.set(...P.orbPos); P.orb.visible = P.orbA > 0.02; P.orb.material.opacity = 1; }
function placeAll0(P, t) {
  const ch = P.ch; ch.tag = null; ch.grey = 0; ch.root.visible = true; ch.phoneOn = false; P.say = null;
  const x = at(P.rx, t), ph = at(P.ph, t); let pose = P.v(t) > 2.2 ? gaitPose(ph, true) : gaitPose(ph, false), fwd = [1, 0, 0], pos = [x, 0.02, 0];
  if (P.v(t) < 0.05 && t > 1) pose = STAND;
  // dream orb: floats ahead, drifts away while they stare at the phone
  const dist = P === HERO ? 0 : prog(t, P.stopT, P.outT); const lead = 1.7 + 4.5 * ease(dist); const fade = P === HERO ? 1 : 1 - prog(t, P.outT - 0.2, P.outT + 0.2);
  P.orbPos = [x + lead, 1.45 + 0.08 * Math.sin(t * 2.4) + 0.3 * dist, -0.2]; P.orbA = fade;
  if (P === HERO) { const ox = at(P.rx, 25.3) + 0.25; P.orbPos = [Math.min(x + 1.7, ox), 1.55 + 0.08 * Math.sin(t * 2.4), -0.2];
    if (t > 25.3) { P.orbPos = [ox, lerp(1.55, 1.95, ease(prog(t, 25.3, 25.7))), 0.05]; }
    if (t > 23.25 && t < 24.0) { pose = mixPose(STAND, t < 23.75 ? LOOKPH : DROPPH, ease(prog(t, 23.25, 23.5)) * (t < 23.75 ? 1 : 1) ); ch.phoneOn = t < 23.75; if (t > 23.75) pose = mixPose(LOOKPH, DROPPH, ease(prog(t, 23.75, 23.9))); }
    if (t >= 25.3) { pose = breathe(mixPose(gaitPose(ph, true), VICTORY, ease(prog(t, 25.3, 25.55))), t); fwd = [lerp(1, 0.4, prog(t, 25.4, 25.8)), 0, lerp(0, 0.9, prog(t, 25.4, 25.8))]; }
    P.orb.scale.setScalar(1 + 0.4 * ease(prog(t, 25.3, 25.6))); }
  if (P === EGO && t > EGO.stopT) { pose = mixPose(STAND, SELFIE, ease(prog(t, 6.4, 6.8))); ch.phoneOn = t > 6.6; fwd = [-0.6, 0, 0.8]; if (t > 6.7) P.say = ['POSTING MY DREAM!', '#e3c6ff', prog(t, 6.7, 6.85)]; }
  if (P === LAZ && t > 9.6) { const lb = P.lamps.reduce((a, b) => Math.abs(b + 1.05 - x) < Math.abs(a + 1.05 - x) ? b : a); const u = ease(prog(t, 10.0, 10.6));
    if (t >= 10.0) { applyPose(ch, mixPose(STAND, SITPH, u)); orient(ch, [0, 0, 1]); pelvisAt(ch, [x, lerp(0.95, 0.6, u), lerp(0, -1.75, u)]); ch.phoneOn = t > 10.4; if (t > 10.8) P.say = ['JUST CHECKING...', '#ffd29a', prog(t, 10.8, 11.0)]; P.zx = lb; }
    else pose = STAND; if (t >= 10.0) { ch.grey = clamp((t - P.outT - 0.3) / 0.4); if (t > P.outT + 0.2) P.say = null; return; } }
  if (P === MOT && t > 13.8) { pose = mixPose(STAND, LOOKPH, ease(prog(t, 13.8, 14.3))); ch.phoneOn = t > 14.0; if (t > 14.3) P.say = ['ONE MORE VIDEO...', '#bfe2ff', prog(t, 14.3, 14.5)]; }
  if (P === MOT && t > D1 && t < 10) P.say = t < 7.5 ? ["I'M SO MOTIVATED!", '#bfe2ff', prog(t, 5.2, 5.4)] : null;
  if (P !== HERO) { ch.grey = clamp((t - P.outT - 0.3) / 0.4); if (t > P.outT + 0.2) P.say = null; }
  applyPose(ch, pose); standAt(ch, pos, fwd);
}
const kAt = q => HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * q.w.distanceTo(camera.position));
function drawOrb(P, t) { if (!P.orb.visible || CLEAN || (P === HERO && t > 25.3)) return;
  const q = scrW(P.orbPos[0], P.orbPos[1] - 0.4, P.orbPos[2]); const k = kAt(q); text(P.dream, Math.min(q.x, W - 200), q.y, clamp(0.16 * k, 20, 44), 900, '#fff', 3, P.orbA, 'center', P.col); }
function notif(P, t, t0, t1, txt) { if (t < t0 || t > t1 || CLEAN) return; const q = scr(P.ch.neck, 0, 0.2, 0); const k = kAt(q); const a = prog(t, t0, t0 + 0.12) * (1 - prog(t, t1 - 0.15, t1)), s = lerp(1.4, 1, easeOut(prog(t, t0, t0 + 0.2)));
  octx.save(); octx.globalAlpha = a; octx.translate(clamp(q.x - 0.1 * k, 200, W - 260), clamp(q.y - 0.55 * k, OFFY + 180, OFFY + HH - 60)); octx.scale(s, s); octx.rotate(-0.05 + 0.04 * Math.sin(t * 40) * (t < t0 + 0.4 ? 1 : 0));
  octx.fillStyle = 'rgba(245,245,250,.96)'; octx.strokeStyle = DARK; octx.lineWidth = 5; octx.beginPath(); octx.roundRect(-170, -42, 340, 84, 20); octx.fill(); octx.stroke();
  octx.fillStyle = RED; octx.beginPath(); octx.arc(-128, 0, 22, 0, 7); octx.fill(); octx.fillStyle = '#fff'; octx.font = `900 26px ${FONT}`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillText('!', -128, 2);
  octx.fillStyle = DARK; octx.font = `800 26px ${FONT}`; octx.textAlign = 'left'; octx.fillText(txt, -94, 2); octx.restore(); }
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
  const m = scrT(P, t);
  octx.save(); octx.globalAlpha = appear; text('SCREEN TIME', W - PADR, y0 + 52, 26, 800, out ? '#6b6e75' : 'rgba(255,255,255,.8)', 6, 1, 'right');
  text(m, W - PADR, y0 + 128, 84, 900, out ? '#6b6e75' : '#fff', 1, 1, 'right', out ? null : P.col); octx.restore();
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
function setWorld(P) { ALL.forEach(Q => { const on = Q === P; Q.g.visible = on; Q.ch.root.visible = on; });
  scene.background = P.bg; scene.fog.color.copy(P.fogC); scene.fog.density = 0.03; rim.color.setHex(P.hex); orbL.color.setHex(P.hex); }
function lights(P, mx, t) { key.position.set(mx - 6, 8, 6); key.target.position.set(mx, 0, 0); const lx = P.lamps.reduce((a, b) => Math.abs(b - mx) < Math.abs(a - mx) ? b : a); lampL.position.set(lx, 3.0, -1.6);
  orbL.position.set(...P.orbPos); orbL.intensity = 5 * P.orbA; }
function renderPanel(i, P, t, offY, hh) {
  setWorld(P); placeAll(P, t); const x = at(P.rx, t); const mx = x + 1.0 + 0.8 * prog(t, P.stopT, P.outT);
  lights(P, mx, t); rim.intensity = 5; rim.position.set(x - 0.4, 1.0, 1.2);
  ensureSize(hh); camera.fov = 26; camera.updateProjectionMatrix(); const shk = 0.03 * pulse(t, D1, 0.3) + 0.06 * pulse(t, P.outT, 0.3); const kk = Math.floor(t * 60);
  camera.position.set(mx + (rnd(kk + i) - 0.5) * shk, 1.35 + (rnd(kk + i + 3) - 0.5) * shk, 6.2); camera.lookAt(mx, 0.95, 0);
  bloom.strength = 0.6; composer.render(); octx.drawImage(renderer.domElement, 0, offY, W, hh);
  octx.save(); octx.beginPath(); octx.rect(0, offY, W, hh); octx.clip(); HH = hh; OFFY = offY;
  drawSticks([P.ch], null, t); drawOrb(P, t); drawSay(P);
  const v = octx.createRadialGradient(W / 2, offY + hh / 2, hh * 0.25, W / 2, offY + hh / 2, Math.max(W, hh) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); octx.fillStyle = v; octx.fillRect(0, offY, W, hh);
  octx.restore(); }
function renderHero(t) {
  const P = HERO; setWorld(P); placeAll(P, t); const x = at(P.rx, t); const up = ease(prog(t, 25.3, 26.4)); const mx = x + lerp(0.8, 0.3, ease(prog(t, 24.6, 25.3)));
  lights(P, mx, t); rim.intensity = 9; rim.position.set(x - 0.5, 1.4, 1.3); orbL.intensity = 8 * (1 + 2 * pulse(t, 25.3, 0.5));
  ensureSize(H); camera.fov = 44; camera.updateProjectionMatrix(); const shk = 0.06 * pulse(t, D2, 0.4) + 0.06 * pulse(t, 25.3, 0.3); const kk = Math.floor(t * 60);
  camera.position.set(mx + (rnd(kk) - 0.5) * shk, 1.3 + 0.5 * up + (rnd(kk + 3) - 0.5) * shk, 5.4 + 0.8 * up); camera.lookAt(mx, 1.25 + 0.3 * up, 0);
  bloom.strength = 0.7 + 0.6 * pulse(t, 25.3, 0.6); composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); HH = H; OFFY = 0;
  P.ch.glowK = 0.75; drawSticks([P.ch], null, t); drawOrb(P, t);
  notif(P, t, 23.0, 23.75, 'NEW NOTIFICATION');
  if (t > 23.75 && t < 24.6) { const q = scr(P.ch.arms.R.hand); const d = t - 23.75; const k = kAt(q); octx.save(); octx.translate(q.x + d * 60, q.y + 1.2 * k * d * d * 4); octx.rotate(d * 8);
    octx.fillStyle = DARK; octx.beginPath(); octx.roundRect(-0.045 * k, -0.08 * k, 0.09 * k, 0.16 * k, 0.015 * k); octx.fill(); octx.fillStyle = '#1c2230'; octx.fillRect(-0.033 * k, -0.065 * k, 0.066 * k, 0.13 * k); octx.restore(); }
  const v = octx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H); }
const clock = () => '23:47';

window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  if (t < D2) {
    const hg = octx.createLinearGradient(0, 0, 0, HEAD_H); hg.addColorStop(0, '#000'); hg.addColorStop(1, '#0c0708'); octx.fillStyle = hg; octx.fillRect(0, 0, W, HEAD_H);
    PANELS.forEach((P, i) => { const ap = easeOut(prog(t, i * 0.12, 0.4 + i * 0.12)); if (ap <= 0) return; octx.save(); octx.translate(lerp(W, 0, ap), 0); renderPanel(i, P, t, panelY(i), PH); octx.restore(); });
    PANELS.forEach((P, i) => { const ap = prog(t, 0.2 + i * 0.12, 0.55 + i * 0.12); if (ap > 0 && !CLEAN) panelFrame(i, P, t, ap); });
    PANELS.forEach((P, i) => overlay(RED, 0.5 * pulse(t, P.outT, 0.2), panelY(i), PH));
    const bu = prog(t, 21.0, 22.78) * (t < 22.78 ? 1 : 0); if (bu > 0) { const gr = octx.createLinearGradient(0, H, 0, H - 900 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.55 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); }
    if (!CLEAN) { pill('PHONE vs DREAM', 180, null, prog(t, 0.3, 0.6), 1 + 0.15 * pulse(t, D1, 0.35), 520, 50);
      const caps = [[0.4, 4.8, 'EVERYONE HAS A DREAM.', '#fff'], [5.1, 6.3, 'THEN THE PHONE BUZZES.', '#fff'], [6.5, 8.6, 'EGO POSTED HIS DREAM.', '#d3a6ff'], [9.0, 10.6, '...INSTEAD OF CHASING IT.', '#d3a6ff'], [10.8, 13.4, 'LAZINESS SCROLLED.', '#ffb45a'], [13.7, 15.4, 'MOTIVATION WATCHED VIDEOS', '#8fcaff'],
        [15.6, 18.2, '...ABOUT HIS DREAM.', '#8fcaff'], [18.5, 21.0, 'THE DREAMS FLOATED AWAY.', '#fff'], [21.2, 22.75, 'THE PHONE BUZZES AGAIN...', RED]];
      for (const [a, b, s, c] of caps) text(s, W / 2, 268, 36, 800, c, 4, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b)), 'center', c === RED ? 'rgba(255,42,61,.8)' : null);
      if (!TT) text('DISCIPLINE > MOTIVATION', W / 2, 1870, 24, 800, 'rgba(255,255,255,.28)', 8, prog(t, 0.5, 1), 'center'); }
    overlay('#fff', 0.35 * pulse(t, D1, 0.25));
  }
  if (t >= D2 && t < 27) {
    renderHero(t);
    if (!CLEAN) { const hy = TT ? 230 : 190;
      pill('DISCIPLINE', hy, true, prog(t, D2 + 0.1, D2 + 0.3), lerp(1.4, 1, easeOut(prog(t, D2 + 0.1, D2 + 0.45))), 440);
      text('PHONE DOWN. EYES ON IT.', W / 2, hy + 95, 30, 800, 'rgba(255,255,255,.85)', 5, prog(t, D2 + 0.4, D2 + 0.7));
      bigCaption([['NOT NOW.', '#fff', 100]], 23.8, 24.6, t, 440); bigCaption([['EYES UP.', '#fff', 100]], 24.6, 25.3, t, 440); bigCaption([['CAUGHT IT.', RED, 120]], 25.4, 26.95, t, 440); }
    overlay('#fff', 0.8 * pulse(t, D2, 0.3)); overlay(RED, 0.25 * pulse(t, 25.3, 0.3));
  }
  if (t >= 27) { overlay('#000', 1); const a1 = easeOut(prog(t, 27.1, 27.5));
    text('Ego posted it.', W / 2, 720 - 20 * (1 - a1), 52, 700, '#f2f2f2', 1, a1);
    text('Laziness scrolled past it.', W / 2, 795 - 20 * (1 - a1), 52, 700, '#c4c6cc', 1, prog(t, 27.3, 27.6));
    text('Motivation watched videos about it.', W / 2, 870 - 20 * (1 - a1), 48, 700, '#9a9ca2', 1, prog(t, 27.5, 27.8));
    const a2 = prog(t, 27.9, 28.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, 27.9, 28.25))); octx.save(); octx.translate(W / 2, 1040); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 120px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, 27.9, 0.6); octx.fillStyle = RED; octx.fillText('PUT IT', 1, 0); octx.fillText('DOWN.', 1, 130); octx.restore(); }
    overlay(RED, 0.2 * pulse(t, 27.9, 0.3)); overlay('#000', prog(t, 29.2, 30)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - 27) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
