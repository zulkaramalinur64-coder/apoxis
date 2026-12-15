// ================= AVALANCHE — Ego / Laziness / Motivation vs Discipline, 30 s =================
const D1 = 5, D2 = 23;
const HEAD_H = 300, PH = 500, GAP = 10;
const panelY = i => HEAD_H + i * (PH + GAP);
const TS = 0.3, groundY = x => -x * TS;
// gap = distance (world units) between the skier and the avalanche front; speed = skier speed
const PANELS = [
  { name: 'EGO', sub: 'Stops to film it.', col: '#b46bff', hex: 0xa05cff, glow: 'rgba(180,110,255,0.65)', outT: 8.75, stamp: 'BURIED', sky: ['#1a1030', '#6a5088', '#ffc0a0'],
    speed: t => t < 6.0 ? 3.5 : Math.max(0, 3.5 - (t - 6.0) * 10), gap: [[5, 12], [6, 7.5], [8.75, 0], [12, -12]] },
  { name: 'LAZINESS', sub: 'Needs a break.', col: '#ff9a1f', hex: 0xff8a10, glow: 'rgba(255,160,40,0.7)', outT: 13.55, stamp: 'BURIED', sky: ['#20140c', '#8a6040', '#ffd090'],
    speed: t => t < 10.0 ? 3.2 : Math.max(0, 3.2 - (t - 10.0) * 8), gap: [[5, 12], [10, 6.5], [13.55, 0], [17, -12]] },
  { name: 'MOTIVATION', sub: 'Full speed. No control.', col: '#3aa8ff', hex: 0x2a9bff, glow: 'rgba(70,170,255,0.65)', outT: 18.35, stamp: 'BURIED', sky: ['#0c1430', '#3a5a90', '#c0d8ff'],
    speed: t => t < D1 ? 3.3 : t < 12.0 ? 6.0 : Math.max(0, 6.0 - (t - 12.0) * 9), gap: [[5, 12], [12, 18], [14, 11], [18.35, 0], [22, -12]] },
];
const HERO = { name: 'DISCIPLINE', sub: 'Trained for this.', col: '#ff2a3d', hex: 0xff2a3d, glow: 'rgba(255,55,70,0.7)', outT: 99, sky: ['#1a0a14', '#7a3048', '#ffb090'],
  speed: t => t < 25.2 ? (t < D2 ? 4.0 : 5.0) : Math.max(0, 5.0 - (t - 25.2) * 12), gap: [[5, 12], [19, 7], [22.78, 1.0], [23, 1.0], [24.4, 1.2], [25.2, 2.6], [27, 7]] };
const ALL = [...PANELS, HERO];
const [EGO, LAZ, MOT] = PANELS;
const DT = 1 / 240, NS = Math.ceil(31 / DT);
ALL.forEach(P => { P.s = new Float32Array(NS); let s = 0; for (let k = 0; k < NS; k++) { s += P.speed(k * DT) * DT; P.s[k] = s; } });
const at = (arr, t) => { const f = clamp(t, 0, 30.9) / DT, i = Math.floor(f), u = f - i; return lerp(arr[i], arr[Math.min(NS - 1, i + 1)], u); };
const pw = (t, pts) => { if (t < pts[0][0]) return 99; for (let i = 0; i < pts.length - 1; i++) if (t < pts[i + 1][0]) return lerp(pts[i][1], pts[i + 1][1], prog(t, pts[i][0], pts[i + 1][0])); return pts[pts.length - 1][1]; };
const gapAt = (P, t) => pw(t, P.gap);

// ---------- snowy slope ----------
const hemi = new THREE.HemisphereLight(0xdfe8ff, 0x405070, 0.9); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffd0b0, 1.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); scene.add(key, key.target);
Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
const rim = new THREE.PointLight(0xffffff, 5, 7, 1.5); scene.add(rim);
function skyTex(c) { return canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c[0]); gr.addColorStop(0.5, c[1]); gr.addColorStop(0.72, c[2]); gr.addColorStop(1, c[2]); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); }
ALL.forEach(P => { P.bg = skyTex(P.sky); P.fogC = new THREE.Color(P.sky[1]).lerp(new THREE.Color(P.sky[2]), 0.5); });
const snowTex = noiseTex('#d8e0ec', 9000, 0.12); snowTex.repeat.set(30, 8);
const snowM = std(0xc4ccda, 1.0, 0, { map: snowTex });
const slope = new THREE.Group(); slope.rotation.z = -Math.atan(TS); scene.add(slope);
const plane = new THREE.Mesh(new THREE.PlaneGeometry(160, 50), snowM); plane.rotation.x = -Math.PI / 2; plane.receiveShadow = true; slope.add(plane);
const trunkM = std(0x3a2a22, 0.9), pineM = std(0x1e3a30, 0.85), capM = std(0xeef2f8, 1.0);
const TREES = [];
for (let i = 0; i < 30; i++) { const g = new THREE.Group(); const h = 1.3 + rnd(i + 40) * 1.6;
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.5, 6), trunkM); tr.position.y = 0.25; g.add(tr);
  for (let k = 0; k < 3; k++) { const r = (0.62 - k * 0.15) * h / 2, y = 0.4 + k * h * 0.26; const c = new THREE.Mesh(new THREE.ConeGeometry(r, h * 0.45, 7), pineM); c.position.y = y + h * 0.22; c.castShadow = true; g.add(c);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.55, h * 0.2, 7), capM); cap.position.y = y + h * 0.36; g.add(cap); }
  const z = -1.8 - rnd(i + 5) * 9; g.userData = { x0: i * 1.9 + rnd(i + 2) * 1.2, z }; scene.add(g); TREES.push(g); }
const rockM = std(0x3a3e48, 0.9);
for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18 + rnd(i + 70) * 0.25, 0), rockM); m.castShadow = true; m.userData = { x0: i * 4.7 + rnd(i + 71) * 2, z: -0.8 - rnd(i + 72) * 4 }; scene.add(m); TREES.push(m); }
const MTS = []; const mtM = std(0xe8eef8, 1.0, 0, { flatShading: true }), mtD = std(0x6a7488, 1.0, 0, { flatShading: true });
for (let i = 0; i < 9; i++) { const h = 14 + rnd(i + 90) * 14; const m = new THREE.Mesh(new THREE.ConeGeometry(h * 0.8, h, 6), i % 2 ? mtM : mtD); m.position.set(-40 + i * 11 + rnd(i) * 5, -6 + h / 2 - 2, -45 - rnd(i + 3) * 15); scene.add(m); MTS.push(m); }
function placeWorld(s) { for (const g of TREES) { const x = ((g.userData.x0 - s) % 57 + 57 + 20) % 57 - 20; g.position.set(x, groundY(x) - 0.02, g.userData.z); }
  snowTex.offset.x = s / 160 * 30; }

// ---------- skiers ----------
const SKI = { lean: 0.32, head: -0.2, py: -0.1, L: [0.55, -0.95, 0.12], R: [0.5, -0.9, 0.12], aL: [0.75, 0.35, 0.55, 0], aR: [0.75, 0.35, 0.55, 0] };
const TUCK = { lean: 0.7, head: -0.55, py: -0.22, L: [1.05, -1.65, 0.12], R: [1.0, -1.6, 0.12], aL: [1.2, 0.2, 1.2, 0], aR: [1.2, 0.2, 1.2, 0] };
const PUSHP = { ...SKI, lean: 0.45, aL: [-0.5, 0.3, 0.2, 0], aR: [-0.5, 0.3, 0.2, 0] };
const SELFIE = { ...STAND, lean: -0.05, head: -0.3, aR: [2.3, 0.35, 0.6, 0], aL: [0.4, 1.0, 0.3, 0] };
const SIT_SNOW = { ...SIT, lean: -0.25, head: 0.2, L: [1.3, -0.4, 0.2], R: [1.2, -0.3, 0.25], aL: [-0.6, 0.4, 0.2, 0], aR: [-0.6, 0.4, 0.2, 0] };
const PANIC = t => ({ lean: -0.1, head: -0.35, L: [0.2 + 0.3 * Math.sin(t * 14), -0.4, 0.15], R: [0.2 - 0.3 * Math.sin(t * 14), -0.4, 0.15], aL: [0.3, 2.6 + 0.2 * Math.sin(t * 12), 0.2, 0], aR: [0.3, 2.6 + 0.2 * Math.cos(t * 12), 0.2, 0] });
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.12); });
HERO.ch = makeChar(true); setBulk(HERO.ch, 0.4);
function skiPose(t, k = 1) { const c = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 0.8 * k); return mixPose(SKI, PUSHP, c * 0.8); }
function placeAll(P, t) {
  const ch = P.ch; ch.tag = null; ch.grey = 0; ch.root.visible = true; ch.phoneOn = false; P.say = null; ch.root.quaternion.identity(); P.skis = 1; P.spin = 0;
  let pose = skiPose(t + (P.hex % 7) * 0.13), fwd = [1, 0, 0], py = 0.07;
  if (P === EGO && t > 6.0) { pose = mixPose(SKI, SELFIE, ease(prog(t, 6.05, 6.5))); ch.phoneOn = t > 6.4; fwd = [lerp(1, -0.7, ease(prog(t, 6.0, 6.5))), 0, 0.7]; if (t > 6.5) P.say = ['THIS IS EPIC!', '#e3c6ff', prog(t, 6.5, 6.65)]; }
  if (P === LAZ && t > 10.0) { const u = ease(prog(t, 10.2, 10.7)); pose = mixPose(SKI, SIT_SNOW, u); py -= 0.38 * u; fwd = [1, 0, 0.35 * u]; if (t > 10.8) P.say = ['JUST 5 MINUTES...', '#ffd29a', prog(t, 10.8, 11.0)]; }
  if (P === MOT) { if (t > 5.2 && t < 12) pose = mixPose(skiPose(t, 1.6), TUCK, 0.6); if (t > 7.0 && t < 10.5) P.say = ['FULL SPEED!!', '#bfe2ff', prog(t, 7.0, 7.15)];
    if (t > 12.0) { const u = prog(t, 12.0, 12.6); P.spin = u < 1 ? -ease(u) * Math.PI * 2 : 0; py += 0.5 * Math.sin(u * Math.PI); P.skis = t > 12.15 ? 0 : 1;
      pose = u < 1 ? TUCK : mixPose(SIT_SNOW, { ...SIT_SNOW, lean: 0.4, head: 0.5 }, ease(prog(t, 12.6, 13.2))); if (u >= 1) py -= 0.38; if (t > 14.3) P.say = ["I CAN'T GET UP...", '#bfe2ff', prog(t, 14.3, 14.5)]; } }
  if (P === HERO) { if (t > 19 && t < D2) pose = mixPose(skiPose(t, 0.8), TUCK, 0.35); if (t >= D2 && t < 25.2) pose = mixPose(skiPose(t, 1.3), TUCK, 0.5);
    if (t >= 25.2) { const u = ease(prog(t, 25.2, 25.55)); pose = mixPose(mixPose(SKI, TUCK, 0.5), VICTORY, ease(prog(t, 25.45, 25.8))); fwd = [lerp(1, 0.35, u), 0, lerp(0, 0.9, u)]; } }
  const d = t - P.outT;
  if (d > -0.9 && P !== HERO) { pose = mixPose(pose, PANIC(t), ease(prog(d, -0.9, -0.5))); fwd = [0.2, 0, 0.9]; P.say = null; P.spin = 0; }
  if (d > 0) { ch.grey = clamp(d / 0.35); ch.root.visible = d < 0.5; }
  applyPose(ch, pose); orient(ch, fwd); ch.root.position.set(0, groundY(0) + py, 0);
  if (P.spin) { ch.root.rotateZ(P.spin); }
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
  const gq0 = gapAt(P, t); const m = t < D1 ? '—' : gq0 <= 0 ? '0 m' : Math.round(gq0 * 10) + ' m';
  octx.save(); octx.globalAlpha = appear; text('AVALANCHE', W - PADR, y0 + 52, 26, 800, out ? '#6b6e75' : 'rgba(255,255,255,.8)', 6, 1, 'right');
  text(String(m), W - PADR, y0 + 128, 84, 900, out ? '#6b6e75' : (gq0 < 4 && t > D1 ? RED : '#fff'), 1, 1, 'right', out ? null : P.col); octx.restore();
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
  text(P.say[0], clamp(q.x + 0.3 * k, 0, W - 440), clamp(q.y - 0.25 * k, OFFY + 170, OFFY + HH - 30), 32, 900, P.say[1], 3, P.say[2], 'left', 'rgba(0,0,0,.9)'); }
// skis + poles (2D)
function drawGear(P, t, front) { const ch = P.ch; if (!ch.root.visible) return; const g = ch.grey;
  const skiCol = mixHex(P.col, '#777a80', g);
  if (!front && P.skis) for (const s of ['L', 'R']) { const f = scr(ch.legs[s].foot, 0, -0.03, 0); const k = kAt(f); const a = Math.atan(TS) * (P === LAZ && t > 10.3 ? 0.4 : 1) + (P.spin || 0);
    octx.save(); octx.translate(f.x, f.y); octx.rotate(a); octx.lineCap = 'round'; octx.strokeStyle = DARK; octx.lineWidth = 0.09 * k; octx.beginPath(); octx.moveTo(-0.5 * k, 0); octx.lineTo(0.55 * k, 0); octx.quadraticCurveTo(0.68 * k, 0, 0.72 * k, -0.1 * k); octx.stroke();
    octx.strokeStyle = skiCol; octx.lineWidth = 0.035 * k; octx.beginPath(); octx.moveTo(-0.45 * k, 0); octx.lineTo(0.52 * k, 0); octx.stroke(); octx.restore(); }
  if (front && P.skis && !(P === EGO && t > 6.2) && !(P === LAZ && t > 10.4)) for (const s of ['L', 'R']) { const h = scr(ch.arms[s].hand); const k = kAt(h); const gx = h.x - 0.55 * k, gy = h.y + 0.75 * k;
    octx.save(); octx.lineCap = 'round'; octx.strokeStyle = DARK; octx.lineWidth = 0.05 * k; octx.beginPath(); octx.moveTo(h.x + 0.05 * k, h.y - 0.05 * k); octx.lineTo(gx, gy); octx.stroke();
    octx.strokeStyle = '#c8ccd4'; octx.lineWidth = 0.022 * k; octx.beginPath(); octx.moveTo(h.x + 0.04 * k, h.y - 0.04 * k); octx.lineTo(gx, gy); octx.stroke(); octx.restore(); } }
function spray(P, t) { const v = P.speed(t); if (v < 0.5 || !P.ch.root.visible) return; const f = scr(P.ch.legs.R.foot); const k = kAt(f); octx.save();
  for (let i = 0; i < 14; i++) { const ph = (t * 3 + rnd(i)) % 1; octx.globalAlpha = (1 - ph) * 0.6 * clamp(v / 4); octx.fillStyle = '#fff'; octx.beginPath(); octx.arc(f.x - (0.3 + ph * 1.2) * k, f.y - ph * (0.4 + rnd(i + 3) * 0.5) * k, (0.03 + 0.05 * ph) * k, 0, 7); octx.fill(); } octx.restore(); }
// the avalanche: a billowing powder wall drawn in 2D, front at x = -gap (skier at 0)
function avalanche(P, t, s, fade = 0) { if (t < D1 - 0.2) return; const gp = gapAt(P, t); const fx = -gp; const grow = ease(prog(t, D1 - 0.2, D1 + 0.6)); const al = 1 - fade;
  if (al <= 0) return; const ref = scrW(fx, groundY(fx), 0); const k = kAt(ref); if (ref.x < -6 * k) return;
  octx.save(); octx.globalAlpha = al;
  const pts = []; for (let i = 0; i < 70; i++) { const back = Math.pow(rnd(i), 0.7) * 14; const x = fx - back - 0.3; const hgt = (0.6 + rnd(i + 7) * 2.8) * Math.min(1, 0.4 + back / 3) * grow;
    const r = (0.5 + rnd(i + 3) * 0.9) * Math.min(1, 0.45 + back / 4) * grow; const ch = 0.15 * Math.sin(t * (2 + rnd(i + 9) * 3) + i);
    pts.push([x + ch, groundY(x) + hgt + ch, 0.6 - rnd(i + 11) * 2, r, i]); }
  pts.sort((a, b) => a[2] - b[2]);
  for (const [x, y, z, r, i] of pts) { const q = scrW(x, y, z); const rk = r * kAt(q); const gr = octx.createRadialGradient(q.x - rk * 0.3, q.y - rk * 0.4, rk * 0.1, q.x, q.y, rk);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.7, '#e6ecf5'); gr.addColorStop(1, i % 4 ? 'rgba(190,202,220,0.95)' : 'rgba(170,184,206,0.9)'); octx.fillStyle = gr; octx.beginPath(); octx.arc(q.x, q.y, rk, 0, 7); octx.fill(); }
  for (let i = 0; i < 40; i++) { const ph = (t * (0.6 + rnd(i) * 0.6) + rnd(i + 2)) % 1; const x = fx + ph * 2.2 - 0.6, y = groundY(fx) + rnd(i + 4) * 2.6 * grow + ph * 0.6; const q = scrW(x, y, 0.8);
    octx.globalAlpha = al * (1 - ph) * 0.7; octx.fillStyle = '#fff'; octx.beginPath(); octx.arc(q.x, q.y, (0.03 + 0.05 * rnd(i + 6)) * kAt(q), 0, 7); octx.fill(); }
  octx.restore(); }
function mound(P, t) { const d = t - P.outT; if (d < 0.3) return; const q = scrW(0, groundY(0) + 0.1, 0); const k = kAt(q); octx.save(); octx.globalAlpha = clamp((d - 0.3) / 0.5);
  octx.strokeStyle = DARK; octx.lineWidth = 0.05 * k; octx.lineCap = 'round'; octx.beginPath(); octx.moveTo(q.x + 0.1 * k, q.y); octx.lineTo(q.x + 0.35 * k, q.y - 0.75 * k); octx.stroke();
  octx.strokeStyle = '#8a8e96'; octx.lineWidth = 0.02 * k; octx.beginPath(); octx.moveTo(q.x + 0.1 * k, q.y); octx.lineTo(q.x + 0.35 * k, q.y - 0.75 * k); octx.stroke();
  octx.fillStyle = '#eef2f8'; octx.beginPath(); octx.ellipse(q.x, q.y + 0.05 * k, 0.9 * k, 0.28 * k, -Math.atan(TS) * 0.8, Math.PI, 0); octx.fill(); octx.restore(); }
function snowfall(t, offY, hh, n) { octx.save(); octx.fillStyle = '#fff'; for (let i = 0; i < n; i++) { const ph = (t * (0.12 + rnd(i) * 0.1) + rnd(i + 9)) % 1; const x = ((rnd(i + 3) * W - t * 60 * (1 + rnd(i))) % W + W) % W, y = offY + hh * ph;
  octx.globalAlpha = 0.5 * Math.sin(ph * Math.PI); octx.beginPath(); octx.arc(x, y, 1.5 + 2 * rnd(i + 5), 0, 7); octx.fill(); } octx.restore(); }

// ---------- render ----------
function setWorld(P, t) { ALL.forEach(Q => { Q.ch.root.visible = Q === P; });
  scene.background = P.bg; scene.fog.color.copy(P.fogC); scene.fog.density = 0.025; key.color.copy(new THREE.Color(P.sky[2])).lerp(new THREE.Color('#ffffff'), 0.5); rim.color.setHex(P.hex); }
function drawActors(P, t, s) { drawGear(P, t, false); spray(P, t); drawSticks([P.ch], null, t); drawGear(P, t, true); mound(P, t); }
function renderPanel(i, P, t, offY, hh) {
  MTS.forEach(m => m.visible = false); setWorld(P, t); const s = at(P.s, t); placeWorld(s); placeAll(P, t); const gp = gapAt(P, Math.min(t, P.outT));
  const mx = -1.0 - 0.5 * clamp(1 - gp / 8) * (t > D1 ? 1 : 0), my = groundY(mx) + 0.7;
  key.position.set(mx - 5, my + 9, 6); key.target.position.set(mx, my, 0); rim.intensity = 5; rim.position.set(-0.4, groundY(0) + 1.1, 1.2);
  ensureSize(hh); camera.fov = 28; camera.updateProjectionMatrix(); const shk = 0.03 * pulse(t, D1, 0.3) + 0.12 * pulse(t, P.outT, 0.35) + (t > D1 ? 0.02 * clamp(1 - gp / 10) : 0); const kk = Math.floor(t * 60);
  camera.position.set(mx + (rnd(kk + i) - 0.5) * shk, my + 0.5 + (rnd(kk + i + 3) - 0.5) * shk, 6.0); camera.lookAt(mx, my, 0);
  bloom.strength = 0.3; composer.render(); octx.drawImage(renderer.domElement, 0, offY, W, hh);
  octx.save(); octx.beginPath(); octx.rect(0, offY, W, hh); octx.clip(); HH = hh; OFFY = offY;
  const tg = octx.createLinearGradient(0, offY, 0, offY + 190); tg.addColorStop(0, 'rgba(0,0,0,.6)'); tg.addColorStop(1, 'rgba(0,0,0,0)'); octx.fillStyle = tg; octx.fillRect(0, offY, W, 190);
  snowfall(t, offY, hh, 30); drawActors(P, t, s); avalanche(P, t, s, P === HERO ? 0 : prog(t, P.outT + 1.2, P.outT + 3)); drawSay(P);
  const v = octx.createRadialGradient(W / 2, offY + hh / 2, hh * 0.25, W / 2, offY + hh / 2, Math.max(W, hh) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)'); octx.fillStyle = v; octx.fillRect(0, offY, W, hh);
  octx.restore(); }
function renderHero(t) {
  const P = HERO; setWorld(P, t); const s = at(P.s, t); placeWorld(s); placeAll(P, t); const up = ease(prog(t, 25.2, 26.6));
  const mx = -1.2, my = groundY(mx) + 0.9; MTS.forEach(m => m.visible = true);
  key.position.set(mx - 5, my + 9, 6); key.target.position.set(mx, my, 0); rim.intensity = 8; rim.position.set(-0.5, groundY(0) + 1.4, 1.3);
  ensureSize(H); camera.fov = 50; camera.updateProjectionMatrix(); const shk = 0.08 * pulse(t, D2, 0.4) + 0.03 * clamp(1 - up); const kk = Math.floor(t * 60);
  const cx = lerp(-1.25, -0.35, up), cy = groundY(cx) + lerp(1.0, 0.75, up); camera.position.set(cx + (rnd(kk) - 0.5) * shk, cy + 0.3 + (rnd(kk + 3) - 0.5) * shk, lerp(8.0, 6.2, up)); camera.lookAt(cx, cy, 0);
  bloom.strength = 0.3; composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); HH = H; OFFY = 0;
  P.ch.glowK = 0.75; snowfall(t, 0, H, 70); drawActors(P, t, s); avalanche(P, t, s, prog(t, 25.4, 27));
  const v = octx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H); }

window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  if (t < D2) {
    const hg = octx.createLinearGradient(0, 0, 0, HEAD_H); hg.addColorStop(0, '#000'); hg.addColorStop(1, '#0c0708'); octx.fillStyle = hg; octx.fillRect(0, 0, W, HEAD_H);
    PANELS.forEach((P, i) => { const ap = easeOut(prog(t, i * 0.12, 0.4 + i * 0.12)); if (ap <= 0) return; octx.save(); octx.translate(lerp(W, 0, ap), 0); renderPanel(i, P, t, panelY(i), PH); octx.restore(); });
    PANELS.forEach((P, i) => { const ap = prog(t, 0.2 + i * 0.12, 0.55 + i * 0.12); if (ap > 0 && !CLEAN) panelFrame(i, P, t, ap); });
    PANELS.forEach((P, i) => overlay(RED, 0.5 * pulse(t, P.outT, 0.2), panelY(i), PH));
    const bu = prog(t, 21.0, 22.78) * (t < 22.78 ? 1 : 0); if (bu > 0) { const gr = octx.createLinearGradient(0, H, 0, H - 900 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.55 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); }
    if (!CLEAN) { pill(t < D1 ? 'SAFE' : 'AVALANCHE', 180, t >= D1 ? true : null, prog(t, 0.3, 0.6), 1 + 0.2 * pulse(t, D1, 0.35), t < D1 ? 250 : 440);
      const caps = [[0.4, 4.8, 'FOUR SKIERS. ONE MOUNTAIN.', '#fff'], [5.1, 6.6, 'THEN THE MOUNTAIN MOVED.', RED], [6.8, 8.6, 'EGO STOPPED TO FILM IT.', '#d3a6ff'], [9.0, 10.4, 'BAD IDEA.', '#d3a6ff'], [10.6, 13.4, 'LAZINESS TOOK A BREAK.', '#ffb45a'],
        [13.7, 15.6, 'MOTIVATION WENT ALL IN...', '#8fcaff'], [15.8, 18.2, '...AND CRASHED.', '#8fcaff'], [18.5, 21.0, 'ONE IS STILL MOVING.', '#fff'], [21.2, 22.75, "IT'S GETTING CLOSER...", RED]];
      for (const [a, b, s, c] of caps) text(s, W / 2, 268, 36, 800, c, 4, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b)), 'center', c === RED ? 'rgba(255,42,61,.8)' : null);
      if (!TT) text('DISCIPLINE > MOTIVATION', W / 2, 1870, 24, 800, 'rgba(255,255,255,.28)', 8, prog(t, 0.5, 1), 'center'); }
    overlay('#fff', 0.35 * pulse(t, D1, 0.25));
  }
  if (t >= D2 && t < 27) {
    renderHero(t);
    if (!CLEAN) { const hy = TT ? 230 : 190;
      pill('DISCIPLINE', hy, true, prog(t, D2 + 0.1, D2 + 0.3), lerp(1.4, 1, easeOut(prog(t, D2 + 0.1, D2 + 0.45))), 440);
      text('TRAINED FOR THIS DAY.', W / 2, hy + 95, 30, 800, 'rgba(255,255,255,.85)', 5, prog(t, D2 + 0.4, D2 + 0.7));
      bigCaption([['STEADY.', '#fff', 100]], 23.4, 24.2, t, 470); bigCaption([['READY.', '#fff', 100]], 24.35, 25.15, t, 470); bigCaption([['SAFE.', RED, 140]], 25.5, 26.95, t, 470); }
    overlay('#fff', 0.8 * pulse(t, D2, 0.3));
  }
  if (t >= 27) { overlay('#000', 1); const a1 = easeOut(prog(t, 27.1, 27.5));
    text('Ego filmed it.', W / 2, 720 - 20 * (1 - a1), 52, 700, '#f2f2f2', 1, a1);
    text('Laziness took a break.', W / 2, 795 - 20 * (1 - a1), 52, 700, '#c4c6cc', 1, prog(t, 27.3, 27.6));
    text('Motivation crashed.', W / 2, 870 - 20 * (1 - a1), 52, 700, '#9a9ca2', 1, prog(t, 27.5, 27.8));
    const a2 = prog(t, 27.9, 28.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, 27.9, 28.25))); octx.save(); octx.translate(W / 2, 1040); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 104px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, 27.9, 0.6); octx.fillStyle = RED; octx.fillText('PREPARED', 1, 0); octx.fillText('> MOTIVATED.', 1, 116); octx.restore(); }
    overlay(RED, 0.2 * pulse(t, 27.9, 0.3)); overlay('#000', prog(t, 29.2, 30)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - 27) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
