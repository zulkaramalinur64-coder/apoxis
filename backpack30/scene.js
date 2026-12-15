// ================= BACKPACK OF EXCUSES — Ego / Laziness / Motivation vs Discipline, 30 s =================
const D1 = 5, D2 = 23;
const HEAD_H = 300, GAP = 8, PH = Math.floor((H - HEAD_H - 3 * GAP) / 4);
const panelY = i => HEAD_H + i * (PH + GAP);
const TS = 0.22, groundY = x => x * TS;
// rocks: [label, tAdd, tDrop]
const PANELS = [
  { name: 'EGO', sub: 'Carries his pride.', col: '#b46bff', hex: 0xa05cff, glow: 'rgba(180,110,255,0.65)', outT: 8.75, stamp: 'CRUSHED', sky: ['#120a20', '#3e2a5a', '#b08ac0'],
    rocks: [['I KNOW IT ALL', -1, 99], ["I'M TOO GOOD", -1, 99], ['WHAT WILL THEY SAY', 5.6, 99], ['NEVER ASK FOR HELP', 6.8, 99]] },
  { name: 'LAZINESS', sub: 'Carries tomorrow.', col: '#ff9a1f', hex: 0xff8a10, glow: 'rgba(255,160,40,0.7)', outT: 13.55, stamp: 'CRUSHED', sky: ['#1a0e06', '#5a3418', '#d0905a'],
    rocks: [['TOO TIRED', -1, 99], ['TOMORROW', -1, 99], ["IT'S TOO HARD", 9.4, 99], ['MAYBE NEXT WEEK', 10.6, 99]] },
  { name: 'MOTIVATION', sub: 'Carries his mood.', col: '#3aa8ff', hex: 0x2a9bff, glow: 'rgba(70,170,255,0.65)', outT: 18.35, stamp: 'CRUSHED', sky: ['#081026', '#1e3660', '#7aa0d0'],
    rocks: [['NOT IN THE MOOD', -1, 99], ['NO RESULTS YET', 12.2, 99], ["WHAT'S THE POINT", 14.2, 99], ['NOT FEELING IT', 15.8, 99]] },
  { name: 'DISCIPLINE', sub: 'Drops them. One by one.', col: '#ff2a3d', hex: 0xff2a3d, glow: 'rgba(255,55,70,0.7)', outT: 99, hero: true, sky: ['#14040a', '#4a1020', '#d06050'],
    rocks: [['WHAT IF I FAIL', -1, 23.25], ['TOO TIRED', -1, 15.0], ['TOMORROW', -1, 11.0], ['NO TIME', -1, 7.2]] },
];
const [EGO, LAZ, MOT, HERO] = PANELS;
const nRocks = (P, t) => P.rocks.filter(r => t >= r[1] && t < r[2]).length;
const speedOf = (P, t) => { if (t >= P.outT - 1.2 && !P.hero) return 0; if (P === LAZ && t > 10.9) return 0; if (P.hero && t > 25.3) return 0;
  const n = nRocks(P, t); return P.hero ? (t >= D2 + 0.3 ? 2.4 : 0.55 + 0.32 * (4 - n)) : Math.max(0.15, 1.15 - 0.22 * n); };
const DT = 1 / 240, NS = Math.ceil(31 / DT);
PANELS.forEach(P => { P.s = new Float32Array(NS); P.ph = new Float32Array(NS); let s = 0, ph = 0; for (let k = 0; k < NS; k++) { const v = speedOf(P, k * DT); s += v * DT; ph += v * 3.2 * DT; P.s[k] = s; P.ph[k] = ph; } });
const at = (arr, t) => { const f = clamp(t, 0, 30.9) / DT, i = Math.floor(f), u = f - i; return lerp(arr[i], arr[Math.min(NS - 1, i + 1)], u); };

// ---------- mountain trail ----------
const hemi = new THREE.HemisphereLight(0xffe0d0, 0x302830, 0.8); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffc8a0, 1.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); scene.add(key, key.target);
Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
const rim = new THREE.PointLight(0xffffff, 5, 7, 1.5); scene.add(rim);
function skyTex(c) { return canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c[0]); gr.addColorStop(0.5, c[1]); gr.addColorStop(0.75, c[2]); gr.addColorStop(1, c[2]); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); }
PANELS.forEach(P => { P.bg = skyTex(P.sky); P.fogC = new THREE.Color(P.sky[1]).lerp(new THREE.Color(P.sky[2]), 0.4); });
const dirtTex = noiseTex('#5a4c46', 14000, 0.25); dirtTex.repeat.set(30, 8);
const dirtM = std(0xffffff, 0.95, 0, { map: dirtTex });
const slope = new THREE.Group(); slope.rotation.z = Math.atan(TS); scene.add(slope);
const plane = new THREE.Mesh(new THREE.PlaneGeometry(160, 50), dirtM); plane.rotation.x = -Math.PI / 2; plane.receiveShadow = true; slope.add(plane);
const pineM = std(0x22382c, 0.85), trunkM = std(0x3a2a22, 0.9), stoneM = std(0x55525a, 0.9, 0, { flatShading: true });
const PROPS = [];
for (let i = 0; i < 26; i++) { const g = new THREE.Group(); if (i % 2) { const h = 1.2 + rnd(i + 40) * 1.4; const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.4, 6), trunkM); tr.position.y = 0.2; g.add(tr);
    for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry((0.6 - k * 0.15) * h / 2, h * 0.45, 7), pineM); c.position.y = 0.35 + k * h * 0.26 + h * 0.22; c.castShadow = true; g.add(c); } }
  else { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.25 + rnd(i + 3) * 0.5, 0), stoneM); m.position.y = 0.1; m.castShadow = true; g.add(m); }
  g.userData = { x0: i * 2.1 + rnd(i + 2) * 1.2, z: -1.4 - rnd(i + 5) * 8 }; scene.add(g); PROPS.push(g); }
const MTS = []; for (let i = 0; i < 8; i++) { const h = 16 + rnd(i + 90) * 16; const m = new THREE.Mesh(new THREE.ConeGeometry(h * 0.7, h, 5), std(i % 2 ? 0x8a7a80 : 0x5a5060, 1.0, 0, { flatShading: true })); m.position.set(-30 + i * 10 + rnd(i) * 5, h / 2 - 4, -50 - rnd(i + 3) * 15); scene.add(m); MTS.push(m); }
// summit (final): flat top with a red flag
const summit = new THREE.Group(); scene.add(summit);
{ const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.0, 8), std(0xdddddd, 0.4, 0.6)); pole.position.set(0.9, 1.0, -0.8); summit.add(pole);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.5, 8, 2), std(0xff2a3d, 0.6, 0, { emissive: 0xff1020, emissiveIntensity: 0.9, side: THREE.DoubleSide })); flag.position.set(1.32, 1.72, -0.8); summit.add(flag); summit.userData.flag = flag; }
const SUMMIT_S = () => at(HERO.s, 25.3) + 0.9;  // hero trail position where the summit plateau starts
function placeWorld(s, P, t) { for (const g of PROPS) { const x = ((g.userData.x0 - s) % 54.6 + 54.6 + 20) % 54.6 - 20; g.position.set(x, groundY(x) - 0.05, g.userData.z); }
  dirtTex.offset.x = s / 160 * 30; summit.visible = !!P.hero && t >= D2; if (summit.visible) { const x = SUMMIT_S() - s - 1.75; summit.position.set(x, groundY(x), 0.4);
    const p = summit.userData.flag.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const fx = p.getX(i); p.setZ(i, 0.08 * Math.sin(t * 8 - fx * 6) * (fx + 0.4)); } p.needsUpdate = true; } }

// ---------- hikers ----------
const KNEEL = { lean: 0.5, head: -0.3, py: -0.3, L: [1.5, -2.2, 0.12], R: [0.2, -1.9, 0.12], aL: [0.6, 0.3, 0.3, 0], aR: [0.4, 0.3, 0.3, 0] };
const SIT_T = { ...SIT, lean: 0.1, head: 0.35, L: [1.3, -0.5, 0.2], R: [1.2, -0.4, 0.25], aL: [-0.2, 0.3, 0.4, 0], aR: [-0.2, 0.3, 0.4, 0] };
const THROW = { ...STAND, lean: -0.25, head: -0.2, aL: [-2.6, 0.4, 0.3, 0], aR: [-2.6, 0.4, 0.3, 0] };
PANELS.forEach(P => { P.ch = makeChar(!!P.hero); if (!P.hero) { P.ch.glowCol = P.glow; P.ch.glowK = 0.45; } setBulk(P.ch, P.hero ? 0.5 : 0.12); });
function placeAll(P, t) {
  const ch = P.ch; ch.tag = null; ch.grey = 0; ch.root.visible = true; P.say = null; ch.root.quaternion.identity(); let tip = 0;
  const n = nRocks(P, t), v = speedOf(P, t), ph = at(P.ph, t);
  let pose = gaitPose(ph * 2.2, P.hero && t >= D2 + 0.3); pose = { ...pose, lean: (pose.lean || 0) + 0.12 + 0.09 * n, head: (pose.head || 0) + 0.04 * n }; let fwd = [1, 0, 0], py = 0;
  if (v < 0.01) pose = mixPose(STAND, { ...STAND, lean: 0.2 + 0.1 * n }, 1);
  if (P === EGO && t > 5.8 && t < 7.6) P.say = ['I CAN CARRY IT ALL.', '#e3c6ff', prog(t, 5.8, 6.0)];
  if (P === LAZ && t > 10.9) { const u = ease(prog(t, 10.9, 11.4)); pose = mixPose(pose, SIT_T, u); py = -0.36 * u; if (t > 11.5 && t < 12.6) P.say = ['JUST A BREAK...', '#ffd29a', prog(t, 11.5, 11.7)]; }
  if (P === MOT && t > 12.3 && t < 14.0) P.say = ["WHY ISN'T IT WORKING?", '#bfe2ff', prog(t, 12.3, 12.5)];
  if (P === MOT && t > 15.9 && t < 17.0) P.say = ["I'M NOT FEELING IT...", '#bfe2ff', prog(t, 15.9, 16.1)];
  if (P.hero) { for (const r of P.rocks) { const d = t - r[2] + 0.35; if (d > 0 && d < 0.6) pose = mixPose(pose, THROW, Math.sin(d / 0.6 * Math.PI)); }
    if (t > 8.0 && t < 9.8) P.say = ['NOT TODAY.', '#ffb0b8', prog(t, 8.0, 8.2)];
    if (t > 25.3) { const u = ease(prog(t, 25.3, 25.7)); pose = breathe(mixPose(STAND, VICTORY, ease(prog(t, 25.4, 25.8))), t); fwd = [lerp(1, 0.3, u), 0, lerp(0, 0.9, u)]; } }
  const d = t - P.outT;
  if (!P.hero && d > -1.2) { const u = ease(prog(d, -1.2, -0.5)); pose = mixPose(pose, KNEEL, u); if (P !== LAZ) py = -0.0; tip = -1.35 * ease(prog(d, -0.4, 0.05)); if (d > -1.0) P.say = null; }
  if (d > 0) ch.grey = clamp(d / 0.4);
  applyPose(ch, pose); orient(ch, fwd); ch.root.position.set(0, groundY(0) + py, 0); if (tip) ch.root.rotateZ(tip);
}
const kAt = q => HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * q.w.distanceTo(camera.position));
// ---------- rocks (2D) ----------
function rockShape(w, h, seed) { octx.beginPath(); const N = 9; for (let j = 0; j < N; j++) { const a = j / N * Math.PI * 2; const r = 0.82 + 0.18 * rnd(seed * 13 + j); const x = Math.cos(a) * w / 2 * r, y = Math.sin(a) * h / 2 * r; j ? octx.lineTo(x, y) : octx.moveTo(x, y); } octx.closePath(); }
function drawRock(label, x, y, sc, rot, seed, grey, alpha = 1) { octx.save(); octx.globalAlpha = alpha; octx.translate(x, y); octx.rotate(rot); octx.scale(sc, sc);
  octx.font = `900 22px ${FONT}`; octx.letterSpacing = '1px'; const w = octx.measureText(label).width + 44, h = 46;
  rockShape(w, h, seed); const g = octx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, grey ? '#8a8a8e' : '#9a9096'); g.addColorStop(1, grey ? '#4a4a4e' : '#57505a'); octx.fillStyle = g; octx.fill();
  octx.lineWidth = 4; octx.strokeStyle = DARK; octx.stroke(); octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = '#fff'; octx.shadowColor = 'rgba(0,0,0,.8)'; octx.shadowBlur = 6; octx.fillText(label, 1, 2); octx.restore(); }
function rockPos(P, i) { const q = scr(P.ch.spine, -0.42 - 0.04 * (i % 2), 0.05 + i * 0.22, 0); return q; }
function drawPack(P, t, sc) { const ch = P.ch; if (!ch.root.visible) return; let i = 0; const tilt = 0;
  for (const r of P.rocks) { const [lab, ta, td] = r; if (t < ta) continue;
    if (t >= td) { const d = t - td; if (d > 1.6) continue; const q0 = rockPos(P, i); const k = kAt(q0); drawRock(lab, q0.x - d * 1.6 * k, q0.y + (d * d * 4 - d * 1.0) * k, k / 190, -d * 5, i + 3, false, 1 - prog(d, 1.1, 1.6)); continue; }
    const q = rockPos(P, i); const pop = lerp(1.4, 1, easeOut(prog(t, ta, ta + 0.25))); const yy = q.y - (1 - prog(t, ta, ta + 0.25)) * 60;
    drawRock(lab, q.x, yy, kAt(q) / 190 * pop, -0.08 + 0.1 * (rnd(i + P.hex % 5) - 0.5) + tilt, i + P.hex % 7, ch.grey > 0.5); i++; } }
const PADR = TT ? 150 : 60;
function panelFrame(i, P, t, appear) {
  const y0 = panelY(i), out = t >= P.outT + 0.3, gq = clamp((t - P.outT - 0.3) / 0.6);
  if (out) { octx.save(); octx.beginPath(); octx.rect(0, y0, W, PH); octx.clip(); octx.globalCompositeOperation = 'saturation'; octx.globalAlpha = gq * 0.85; octx.fillStyle = '#808080'; octx.fillRect(0, y0, W, PH);
    octx.globalCompositeOperation = 'source-over'; octx.globalAlpha = 0.4 * gq; octx.fillStyle = '#000'; octx.fillRect(0, y0, W, PH); octx.restore(); }
  const col = out ? mixHex(P.col, '#5c5f66', gq) : P.col;
  octx.save(); octx.globalAlpha = appear; octx.strokeStyle = col; octx.lineWidth = 3; if (!out) { octx.shadowColor = P.col; octx.shadowBlur = 18 + 20 * pulse(t, D1, 0.5); }
  octx.beginPath(); octx.moveTo(0, y0 + 1.5); octx.lineTo(W, y0 + 1.5); octx.moveTo(0, y0 + PH - 1.5); octx.lineTo(W, y0 + PH - 1.5); octx.stroke(); octx.restore();
  octx.save(); octx.globalAlpha = appear; octx.translate(lerp(-300, 0, easeOut(appear)), 0);
  text(P.name, 40, y0 + 52, P.name.length > 8 ? 50 : 56, 900, col, 3, 1, 'left', out ? null : P.col); text(P.sub, 42, y0 + 98, 26, 600, 'rgba(255,255,255,.75)', 1, 1, 'left'); octx.restore();
  const m = kgTxt(P, t); octx.save(); octx.globalAlpha = appear; text('WEIGHT', W - PADR, y0 + 44, 24, 800, out ? '#6b6e75' : 'rgba(255,255,255,.8)', 6, 1, 'right');
  text(m, W - PADR, y0 + 104, 64, 900, out ? '#6b6e75' : P.hero ? RED : '#fff', 1, 1, 'right', out ? null : P.col); octx.restore();
  if (out) { const sa = prog(t, P.outT + 0.45, P.outT + 0.65), ss = lerp(1.8, 1, easeOut(sa)); const w = 330;
    octx.save(); octx.globalAlpha = sa; octx.translate(W - PADR - w / 2 + 10, y0 + 230); octx.rotate(-0.16); octx.scale(ss, ss);
    octx.strokeStyle = RED; octx.lineWidth = 6; octx.beginPath(); octx.roundRect(-w / 2, -34, w, 68, 10); octx.stroke();
    octx.font = `900 40px ${FONT}`; octx.letterSpacing = '6px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = RED; octx.fillText(P.stamp, 3, 3); octx.restore(); }
}
function pill(label, y, col, alpha = 1, scale = 1, w = 330, fs = 58) {
  if (alpha <= 0) return; const c = col === true ? RED : col || null; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale);
  octx.fillStyle = 'rgba(6,6,8,.9)'; octx.strokeStyle = c || 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (c) { octx.shadowColor = c; octx.shadowBlur = 30; }
  octx.beginPath(); octx.roundRect(-w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.font = `800 ${fs}px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = c || '#fff'; octx.fillText(label, 2, 4); octx.restore(); }
function bigCaption(lines, t0, t1, t, y) { const a = prog(t, t0, t0 + 0.12) * (1 - prog(t, t1 - 0.15, t1)); if (a <= 0) return; const s = lerp(1.25, 1, easeOut(prog(t, t0, t0 + 0.25)));
  octx.save(); octx.translate(W / 2, y); octx.scale(s, s); lines.forEach(([str, col, size], k) => text(str, 0, k * size * 1.02, size, 900, col, 1, a, 'center', col === RED ? 'rgba(255,42,61,.85)' : 'rgba(0,0,0,.7)')); octx.restore(); }
function drawSay(P) { if (!P.say || P.say[2] <= 0 || CLEAN) return; const q = scr(P.ch.neck, 0, 0.2, 0); const k = kAt(q);
  text(P.say[0], clamp(q.x + 0.35 * k, 0, W - 480), clamp(q.y - 0.1 * k, OFFY + 150, OFFY + HH - 30), 30, 900, P.say[1], 3, P.say[2], 'left', 'rgba(0,0,0,.9)'); }
function dust(t, offY, hh, n) { octx.save(); octx.fillStyle = '#ffe8d8'; for (let i = 0; i < n; i++) { const ph = (t * (0.05 + rnd(i) * 0.06) + rnd(i + 9)) % 1; const x = ((rnd(i + 3) * W + t * 30 * (1 + rnd(i))) % W), y = offY + hh * (0.2 + 0.7 * rnd(i + 4)) + Math.sin(t + i) * 10;
  octx.globalAlpha = 0.35 * Math.sin(ph * Math.PI); octx.beginPath(); octx.arc(x, y, 1 + 1.5 * rnd(i + 5), 0, 7); octx.fill(); } octx.restore(); }
function setWorld(P, t) { PANELS.forEach(Q => { Q.ch.root.visible = Q === P; }); MTS.forEach(m => m.visible = false);
  scene.background = P.bg; scene.fog.color.copy(P.fogC); scene.fog.density = 0.022; key.color.copy(new THREE.Color(P.sky[2])).lerp(new THREE.Color('#ffffff'), 0.5); rim.color.setHex(P.hex); }
function renderPass(P, t, offY, hh, cam, i) {
  setWorld(P, t); const s = at(P.s, t); placeWorld(s, P, t); placeAll(P, t);
  key.position.set(cam.look[0] - 5, cam.look[1] + 9, 6); key.target.position.set(...cam.look); rim.intensity = P.hero ? 8 : 5; rim.position.set(-0.5, groundY(0) + 1.3, 1.2);
  ensureSize(hh); camera.fov = cam.fov; camera.updateProjectionMatrix(); const shk = 0.03 * pulse(t, D1, 0.3) + 0.12 * pulse(t, P.outT, 0.35) + 0.06 * pulse(t, D2, 0.4); const kk = Math.floor(t * 60);
  camera.position.set(cam.cp[0] + (rnd(kk + i) - 0.5) * shk, cam.cp[1] + (rnd(kk + i + 3) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
  bloom.strength = 0.35; composer.render(); octx.drawImage(renderer.domElement, 0, offY, W, hh);
  octx.save(); octx.beginPath(); octx.rect(0, offY, W, hh); octx.clip(); HH = hh; OFFY = offY;
  if (hh < H) { const tg = octx.createLinearGradient(0, offY, 0, offY + 150); tg.addColorStop(0, 'rgba(0,0,0,.6)'); tg.addColorStop(1, 'rgba(0,0,0,0)'); octx.fillStyle = tg; octx.fillRect(0, offY, W, 150); }
  dust(t, offY, hh, hh < H ? 14 : 40); drawSticks([P.ch], null, t); drawPack(P, t, 1); drawSay(P);
  const v = octx.createRadialGradient(W / 2, offY + hh / 2, hh * 0.25, W / 2, offY + hh / 2, Math.max(W, hh) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); octx.fillStyle = v; octx.fillRect(0, offY, W, hh);
  octx.restore(); }
const panelCam = () => ({ cp: [-0.05, groundY(-0.05) + 1.0, 3.9], look: [-0.05, groundY(-0.05) + 0.82, 0], fov: 28 });
function heroCam(t) { const u = ease(prog(t, 25.2, 26.6)); return { cp: [lerp(0.4, 0.1, u), groundY(0) + lerp(1.3, 1.6, u), lerp(4.6, 6.2, u)], look: [lerp(0.2, -0.2, u), groundY(0) + lerp(0.95, 1.1, u), 0], fov: 46 }; }
const altTxt = t => `ALT ${Math.round(1200 + at(HERO.s, t) * 40)} m`;
const kgTxt = (P, t) => `${nRocks(P, Math.min(t, P.outT)) * 15} kg`;

window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  if (t < D2) {
    const hg = octx.createLinearGradient(0, 0, 0, HEAD_H); hg.addColorStop(0, '#000'); hg.addColorStop(1, '#0c0708'); octx.fillStyle = hg; octx.fillRect(0, 0, W, HEAD_H);
    PANELS.forEach((P, i) => { const ap = easeOut(prog(t, i * 0.1, 0.4 + i * 0.1)); if (ap <= 0) return; octx.save(); octx.translate(lerp(W, 0, ap), 0); renderPass(P, t, panelY(i), PH, panelCam(), i); octx.restore(); });
    PANELS.forEach((P, i) => { const ap = prog(t, 0.2 + i * 0.1, 0.55 + i * 0.1); if (ap > 0 && !CLEAN) panelFrame(i, P, t, ap); });
    PANELS.forEach((P, i) => overlay(RED, 0.5 * pulse(t, P.outT, 0.2), panelY(i), PH));
    const bu = prog(t, 21.0, 22.78) * (t < 22.78 ? 1 : 0); if (bu > 0) { const gr = octx.createLinearGradient(0, H, 0, H - 900 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.5 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); }
    if (!CLEAN) { pill(altTxt(t), 180, t >= D1 && t < 6 ? true : null, prog(t, 0.3, 0.6), 1 + 0.15 * pulse(t, D1, 0.35), 380, 50);
      const caps = [[0.4, 4.7, 'EVERYONE CARRIES SOMETHING.', '#fff'], [5.1, 6.6, 'THE TRAIL GETS STEEP.', '#fff'], [6.8, 8.6, 'EGO KEPT ADDING MORE.', '#d3a6ff'], [9.0, 10.6, 'DISCIPLINE DROPPED ONE.', RED], [10.8, 13.4, 'LAZINESS SAT ON HIS.', '#ffb45a'],
        [13.7, 15.6, 'MOTIVATION FELT EVERY GRAM...', '#8fcaff'], [15.8, 18.2, '...UNTIL HE COULDN\'T MOVE.', '#8fcaff'], [18.5, 21.0, 'ONE IS GETTING LIGHTER.', '#fff'], [21.2, 22.75, 'THE HEAVIEST ONE IS LAST...', RED]];
      for (const [a, b, s, c] of caps) text(s, W / 2, 268, 36, 800, c, 4, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b)), 'center', c === RED ? 'rgba(255,42,61,.8)' : null); }
    overlay('#fff', 0.3 * pulse(t, D1, 0.25));
  }
  if (t >= D2 && t < 27) {
    renderPass(HERO, t, 0, H, heroCam(t), 0);
    if (!CLEAN) { const hy = TT ? 230 : 190; pill('DISCIPLINE', hy, true, prog(t, D2 + 0.1, D2 + 0.3), lerp(1.4, 1, easeOut(prog(t, D2 + 0.1, D2 + 0.45))), 440);
      text(`WEIGHT: ${t < 23.25 ? 15 : 0} kg`, W / 2, hy + 95, 30, 800, 'rgba(255,255,255,.85)', 5, prog(t, D2 + 0.4, D2 + 0.7));
      bigCaption([['DROP IT.', '#fff', 110]], 23.3, 24.25, t, 480); bigCaption([['LIGHTER.', '#fff', 110]], 24.35, 25.2, t, 480); bigCaption([['SUMMIT.', RED, 140]], 25.4, 26.95, t, 480); }
    overlay('#fff', 0.8 * pulse(t, D2, 0.3));
  }
  if (t >= 27) { overlay('#000', 1); const a1 = easeOut(prog(t, 27.1, 27.5));
    text('Ego carried his pride.', W / 2, 700 - 20 * (1 - a1), 52, 700, '#f2f2f2', 1, a1);
    text('Laziness carried tomorrow.', W / 2, 775 - 20 * (1 - a1), 52, 700, '#c4c6cc', 1, prog(t, 27.3, 27.6));
    text('Motivation carried his mood.', W / 2, 850 - 20 * (1 - a1), 52, 700, '#9a9ca2', 1, prog(t, 27.5, 27.8));
    const a2 = prog(t, 27.9, 28.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, 27.9, 28.25))); octx.save(); octx.translate(W / 2, 1020); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 104px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, 27.9, 0.6); octx.fillStyle = RED; octx.fillText('DROP THE', 1, 0); octx.fillText('EXCUSES.', 1, 116); octx.restore(); }
    overlay(RED, 0.2 * pulse(t, 27.9, 0.3)); overlay('#000', prog(t, 29.2, 30)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - 27) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
