// ================= WHO SURVIVES THE ZOMBIES? — Ego / Laziness / Motivation vs Discipline, 30 s =================
const D1 = 5, D2 = 23;
const HEAD_H = 300, PH = 500, GAP = 10;
const panelY = i => HEAD_H + i * (PH + GAP);
const V = 2.0;
const PANELS = [
  { name: 'EGO', sub: 'Runs for the camera.', col: '#b46bff', hex: 0xa05cff, glow: 'rgba(180,110,255,0.65)', x0: 0, outT: 8.75, stamp: 'INFECTED',
    sky: ['#1a0c30', '#6a2c90', '#e090c8'],
    v: t => t < 6.4 ? V : V * (1 - prog(t, 6.4, 6.8)), gap: t => t < 6.6 ? 3.0 : lerp(3.0, 0.35, ease(prog(t, 6.6, 8.6))) },
  { name: 'LAZINESS', sub: 'Rests when it should run.', col: '#ff9a1f', hex: 0xff8a10, glow: 'rgba(255,160,40,0.7)', x0: 2000, outT: 13.55, stamp: 'INFECTED',
    sky: ['#2a0e06', '#a8401a', '#ffc070'],
    v: t => t < 9.6 ? V * 0.9 : V * 0.9 * (1 - prog(t, 9.6, 10.3)), gap: t => t < 11.0 ? 3.0 : lerp(3.0, 0.35, ease(prog(t, 11.0, 13.4))) },
  { name: 'MOTIVATION', sub: 'Sprints. Then stops.', col: '#3aa8ff', hex: 0x2a9bff, glow: 'rgba(70,170,255,0.65)', x0: 4000, outT: 18.35, stamp: 'INFECTED',
    sky: ['#081838', '#2a5aa0', '#a8d0ff'],
    v: t => t < D1 ? V : t < 10 ? 3.0 : t < 14.6 ? lerp(3.0, 0, prog(t, 10, 14.6)) : 0,
    gap: t => t < D1 ? 3.0 : t < 10 ? lerp(3.0, 5.0, ease(prog(t, D1, 10))) : t < 14.6 ? lerp(5.0, 3.0, prog(t, 10, 14.6)) : lerp(3.0, 0.35, ease(prog(t, 15.2, 18.2))) },
];
const HERO = { name: 'DISCIPLINE', col: '#ff2a3d', hex: 0xff2a3d, glow: 'rgba(255,55,70,0.7)', x0: 6000, outT: 99, sky: ['#12030a', '#8a1022', '#ff8050'],
  v: t => t < 24.75 ? V : 0, gap: t => t < 24.8 ? 2.6 : lerp(2.6, 0.9, ease(prog(t, 24.8, 25.6))) };
const ALL = [...PANELS, HERO];
const [EGO, LAZ, MOT] = PANELS;
const DT = 1 / 240, NS = Math.ceil(31 / DT);
ALL.forEach(P => { P.rx = new Float32Array(NS); P.ph = new Float32Array(NS); let x = P.x0 + 3, ph = 0;
  for (let k = 0; k < NS; k++) { const t = k * DT, v = P.v(t); x += v * DT; ph += v * DT * 4.2; P.rx[k] = x; P.ph[k] = ph; } });
const at = (arr, t) => { const f = clamp(t, 0, 30.9) / DT, i = Math.floor(f), u = f - i; return lerp(arr[i], arr[Math.min(NS - 1, i + 1)], u); };

// ---------- ruined city strips ----------
const hemi = new THREE.HemisphereLight(0xffe2c0, 0x1a1418, 0.7); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffc890, 2.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -8, right: 8, top: 7, bottom: -4, near: 0.5, far: 60 }); key.shadow.bias = -0.0006; scene.add(key, key.target);
const rim = new THREE.PointLight(0xffffff, 5, 7, 1.5); scene.add(rim);
const fireL = new THREE.PointLight(0xff7a20, 0, 8, 1.6); scene.add(fireL);
function skyTex(c) { return canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c[0]); gr.addColorStop(0.5, c[1]); gr.addColorStop(0.64, c[2]); gr.addColorStop(1, c[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 6; i++) { g.globalAlpha = 0.35; g.fillStyle = '#20121a'; g.beginPath(); g.ellipse(Math.random() * w, h * (0.2 + Math.random() * 0.25), 80 + Math.random() * 60, 18 + Math.random() * 12, 0, 0, 7); g.fill(); } g.globalAlpha = 1; }); }
const asphalt = noiseTex('#2c2a2c', 24000, 0.22); asphalt.repeat.set(40, 2);
const crackTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#4a4440'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) { const r = Math.random(); g.fillStyle = r < 0.12 ? '#ffb060' : r < 0.6 ? '#1a1616' : '#2a2626'; g.fillRect(16 + x * 82, 16 + y * 31, 50, 20); } });
const carCols = [0x6a2a2a, 0x2a3a5a, 0x5a5a4a, 0x3a4a3a];
function makeStrip(P, idx) {
  const g = new THREE.Group(); scene.add(g); P.g = g; P.bg = skyTex(P.sky); P.fogC = new THREE.Color(P.sky[1]).lerp(new THREE.Color(P.sky[0]), 0.35);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(90, 8), std(0xffffff, 0.85, 0, { map: asphalt })); road.rotation.x = -Math.PI / 2; road.position.set(P.x0 + 30, 0, 0.5); road.receiveShadow = true; g.add(road);
  box(90, 0.14, 2.2, std(0x5a5450, 0.9), P.x0 + 30, 0.07, -2.4, g).receiveShadow = true;
  const bm = std(0xffffff, 0.95, 0, { map: crackTex, emissive: 0xffffff, emissiveMap: crackTex, emissiveIntensity: 0.25 });
  for (let i = 0; i < 14; i++) { const h = 5 + rnd(i + idx * 13) * 9, w = 4 + rnd(i + 5) * 3; const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 4), bm); b.position.set(P.x0 - 6 + i * 6.5, h / 2, -6.5); b.rotation.z = (rnd(i + 9) - 0.5) * 0.06; g.add(b); }
  P.fires = []; P.cars = [];
  for (let i = 0; i < 9; i++) { const cx = P.x0 + 4 + i * 6.5 + rnd(i + idx) * 2, cz = -1.3 + rnd(i + 3) * 0.3; const cg = new THREE.Group(); cg.position.set(cx, 0, cz); cg.rotation.y = (rnd(i + 4) - 0.5) * 0.5; cg.rotation.z = (rnd(i + 6) - 0.5) * 0.08; g.add(cg);
    const cm = std(carCols[i % 4], 0.6, 0.3); box(1.9, 0.45, 0.85, cm, 0, 0.38, 0, cg); box(1.0, 0.35, 0.78, cm, -0.1, 0.78, 0, cg); box(1.02, 0.25, 0.8, std(0x101418, 0.1, 0.8), -0.1, 0.8, 0, cg);
    for (const [wx, wz] of [[-0.6, 0.42], [0.6, 0.42], [-0.6, -0.42], [0.6, -0.42]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.12, 12), std(0x111111, 0.9)); w.rotation.x = Math.PI / 2; w.position.set(wx, 0.17, wz); cg.add(w); }
    P.cars.push(cx);
    if (i % 3 === 1) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.6, 10), std(0x3a2a20, 0.8)); f.position.set(cx + 1.6, 0.3, -1.9); g.add(f); P.fires.push([cx + 1.6, -1.9]); } }
}
ALL.forEach(makeStrip);

// ---------- helicopter (DISCIPLINE's way out) ----------
const heli = new THREE.Group(); HERO.g.add(heli);
{ const hbM = std(0x1b1e24, 0.35, 0.6), hoM = std(0xff2a3d, 0.5, 0.2, { emissive: 0xff1020, emissiveIntensity: 0.6 }), glM = std(0x1d3346, 0.08, 0.9, { emissive: 0x0f2a40, emissiveIntensity: 0.8 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 16), hbM); body.scale.set(1.25, 0.62, 0.6); body.castShadow = true; heli.add(body);
  const band = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 6), hoM); band.scale.set(1.262, 0.13, 0.612); band.position.y = -0.1; heli.add(band);
  const gl = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), glM); gl.scale.set(0.62, 0.42, 0.52); gl.position.set(0.72, 0.12, 0); heli.add(gl);
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.22, 2.3, 10), hbM); boom.rotation.z = Math.PI / 2; boom.position.set(-2.1, 0.18, 0); heli.add(boom);
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.65, 0.06), hbM); fin.position.set(-3.15, 0.5, 0); fin.rotation.z = -0.35; heli.add(fin);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.32, 8), hbM); mast.position.set(0, 0.72, 0); heli.add(mast);
  const rot = new THREE.Group(); rot.position.set(0, 0.9, 0); heli.add(rot); heli.rot = rot;
  for (const a of [0, Math.PI / 2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.03, 0.15), hbM); b.rotation.y = a; rot.add(b); }
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 0.01, 48), new THREE.MeshBasicMaterial({ color: 0xcccccc, transparent: true, opacity: 0.1, depthWrite: false })); disc.position.y = 0.9; heli.add(disc);
  for (const z of [-0.48, 0.48]) { const sk = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.3, 8), hbM); sk.rotation.z = Math.PI / 2; sk.position.set(0.1, -0.9, z); heli.add(sk); }
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff2a3d })); lamp.position.set(-3.3, 0.85, 0); heli.add(lamp);
  heli.scale.setScalar(0.85); }
const GRAB = 24.85, LAD = 1.9, DOOR = [-0.25, -0.55, 0.5], HZ = -0.5;
HERO.G = [at(HERO.rx, GRAB) + 0.1, 1.95];
function heliPos(t) { const d = t - GRAB; const bx = HERO.G[0] - DOOR[0] * 0.85, by = HERO.G[1] + LAD - DOOR[1] * 0.85;
  if (d < 0) return { x: bx, y: by + 0.05 * Math.sin(t * 3) + 1.5 * (1 - easeOut(prog(t, 22.6, 23.8))), tilt: -0.05 };
  return { x: bx + 1.4 * d * d, y: by + 1.5 * Math.pow(d, 1.5) + 0.05 * Math.sin(t * 3), tilt: lerp(-0.05, -0.18, ease(prog(d, 0, 1))) }; }
function placeHeli(t) { const h = heliPos(t); heli.position.set(h.x, h.y, HZ); heli.rotation.set(0, 0, h.tilt); heli.rot.rotation.y = t * 28; heli.updateMatrixWorld(true); }
const _door = new THREE.Vector3();
function ladderTop() { _door.set(...DOOR); heli.localToWorld(_door); return [_door.x, _door.y, 0]; }
function ladderBottom(t) { const T = ladderTop(); const sw = t > GRAB ? 0.12 * Math.sin((t - GRAB) * 5) : 0.04 * Math.sin(t * 4); return [T[0] - LAD * Math.sin(sw), T[1] - LAD * Math.cos(sw), 0]; }
const kAt = q => HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * q.w.distanceTo(camera.position));
function drawLadder(t) { const T = ladderTop(), B = ladderBottom(t); const a = scrW(...T), b = scrW(...B); const k = kAt(b); const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, w = 0.13 * k;
  octx.save(); octx.lineCap = 'round'; for (const pass of [0, 1]) { octx.strokeStyle = pass ? '#d8b27a' : DARK; octx.lineWidth = pass ? Math.max(2, 0.025 * k) : Math.max(5, 0.025 * k + 5);
    octx.beginPath(); for (const s of [-1, 1]) { octx.moveTo(a.x + nx * w * s, a.y + ny * w * s); octx.lineTo(b.x + nx * w * s, b.y + ny * w * s); }
    const n = Math.round(LAD / 0.25); for (let i = 1; i <= n; i++) { const f = i / n; const cx = lerp(a.x, b.x, f), cy = lerp(a.y, b.y, f); octx.moveTo(cx - nx * w, cy - ny * w); octx.lineTo(cx + nx * w, cy + ny * w); } octx.stroke(); } octx.restore(); }

// ---------- runners & zombies ----------
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.12); });
HERO.ch = makeChar(true); setBulk(HERO.ch, 0.35);
const NZ = 5; ALL.forEach((P, idx) => { P.zs = Array.from({ length: NZ }, (_, i) => { const c = makeChar(false); c.grey = 1; c.fat = i === 2 ? 0.3 : 0; setBulk(c, 0.05 + 0.1 * (i % 3)); c.zdx = [0, -0.55, 0.45, -1.0, 0.95][i]; c.zz = [0.1, -0.5, -0.35, 0.3, 0.25][i]; c.zph = rnd(i + idx * 7) * 6; return c; }); });
const ZOMB = (ph, k = 0) => { const p = gaitPose(ph, false); p.lean = 0.12; p.head = 0.25 + 0.1 * Math.sin(ph * 0.7 + k); p.headSide = 0.15 * Math.sin(ph * 0.5 + k);
  p.aL = [1.45 + 0.1 * Math.sin(ph + k), 0.15, 0.1, 0]; p.aR = [1.55 + 0.1 * Math.sin(ph * 1.1 + k), 0.1, 0.15, 0]; return p; };
const REACH = (t, k) => ({ lean: -0.1, head: -0.4, L: [0, 0, 0.1], R: [0, 0, 0.1], aL: [2.6 + 0.2 * Math.sin(t * 6 + k), 0.3, 0.2, 0], aR: [2.8 + 0.2 * Math.sin(t * 7 + k), 0.2, 0.2, 0] });
const SELFIE = (t) => ({ ...STAND, lean: -0.05, head: -0.3, aR: [2.3, 0.35, 0.6, 0], aL: [0.4, 1.0, 0.3, 0] });
const LIE_Z = { lean: 0, head: 0.1, L: [0.1, -0.2, 0.1], R: [0.4, -0.6, 0.1], aL: [2.6, 0.4, 1.4, 0], aR: [2.7, 0.3, 1.5, 0] };
const BENT = t => ({ lean: 0.85, head: -0.45 + 0.05 * Math.sin(t * 5), py: -0.05, L: [0.35, -0.55, 0.12], R: [0.25, -0.45, 0.12], aL: [0.9, 0.25, 0.15, 0], aR: [0.9, 0.25, 0.15, 0] });
const HANG = { lean: 0, head: -0.12, L: [0.25, -0.55, 0.06], R: [0.12, -0.75, 0.06], aL: [0, 2.92, 0, 0], aR: [0, 2.92, 0, 0] };
function runPose(ph, tired = 0) { const p = gaitPose(ph, true); p.lean = 0.2 + 0.15 * tired; p.head = -0.1 + 0.2 * tired; return p; }
const handsMid = ch => { const a = new THREE.Vector3(), b = new THREE.Vector3(); ch.root.updateMatrixWorld(true); ch.arms.L.hand.getWorldPosition(a); ch.arms.R.hand.getWorldPosition(b); return a.add(b).multiplyScalar(0.5); };
function placeAll(P, t) {
  const ch = P.ch; ch.tag = null; ch.grey = 0; ch.root.visible = true; ch.phoneOn = false; P.say = null; ch.zombie = false;
  const x = at(P.rx, t), ph = at(P.ph, t); const tt = Math.min(t, P.outT); const hx = at(P.rx, tt) - P.gap(tt);
  const d = t - P.outT;
  // horde
  P.zs.forEach((z, i) => { z.root.visible = true; const zx = (d > 0 ? hx + 0.35 * d : hx) + z.zdx; const zph = t * 3.2 + z.zph;
    if (P === HERO && t > GRAB) { const reach = REACH(t, i); applyPose(z, mixPose(ZOMB(zph, i), reach, ease(prog(t, GRAB, GRAB + 0.4)))); standAt(z, [Math.min(zx, HERO.G[0] - 0.2 + z.zdx * 0.5), 0.02, z.zz], [1, 0, 0]); return; }
    applyPose(z, ZOMB(zph, i)); standAt(z, [zx, 0.02, z.zz], [1, 0, 0]); });
  if (P === HERO) {
    if (t < 24.55) { applyPose(ch, runPose(ph)); standAt(ch, [x, 0.02, 0], [1, 0, 0]); return; }
    const u = prog(t, 24.55, GRAB); const pose = mixPose(runPose(ph), HANG, ease(u)); const sw = t > GRAB ? 0.35 * Math.sin((t - GRAB) * 7) * Math.exp(-(t - GRAB) * 1.2) : 0;
    pose.L = [pose.L[0] + sw, pose.L[1], pose.L[2]]; pose.R = [pose.R[0] - sw, pose.R[1], pose.R[2]]; if (t > 25.9) { pose.aR = [0.3 + 0.2 * Math.sin(t * 6), 2.2, 0.2, 0]; }
    applyPose(ch, pose); orient(ch, [1, 0, 0]); ch.root.position.set(0, 0, 0); const hm = handsMid(ch).clone(); const B = ladderBottom(t);
    const k = ease(prog(t, 24.6, GRAB)); ch.root.position.set(lerp(x, B[0] - hm.x, k), lerp(0.02 + 0.5 * Math.sin(Math.PI / 2 * u), B[1] - hm.y, k), 0); return; }
  if (d > 0.35) { // turned
    ch.grey = clamp((d - 0.35) / 0.4); ch.zombie = d > 0.6; const fx = at(P.rx, P.outT) + 0.35 * (d - 0.35);
    applyPose(ch, mixPose(STAND, ZOMB(t * 3.2), ease(prog(d, 0.35, 0.8)))); standAt(ch, [fx, 0.02, 0], [1, 0, 0]); return; }
  let pose = runPose(ph), fwd = [1, 0, 0];
  if (P === EGO && t > 6.4) { pose = mixPose(runPose(ph), SELFIE(t), ease(prog(t, 6.4, 6.8))); ch.phoneOn = t > 6.6; fwd = [-0.6, 0, 0.8]; if (t > 6.7) P.say = ['GOING LIVE!', '#e3c6ff', prog(t, 6.7, 6.85)]; }
  if (P === LAZ && t > 9.6) { const u = ease(prog(t, 10.0, 10.5)); if (t < 10.0) pose = runPose(ph, 0.5);
    if (t >= 10.0) { applyPose(ch, mixPose(STAND, LIE_Z, u)); const b = Math.PI / 2 * u; orient(ch, [Math.cos(b) * 0 + 1 - u, u, 0], [-u, 1 - u, 0]); ch.root.position.set(x, 0.02 + 0.12 * u, 0.3); if (t > 10.6) P.say = ['JUST 5 MINUTES...', '#ffd29a', prog(t, 10.6, 10.8)]; return; } }
  if (P === MOT && t > 13.8) { pose = mixPose(runPose(ph, 1), BENT(t), ease(prog(t, 13.8, 14.6))); if (t > 14.8) P.say = ["I'M DONE...", '#bfe2ff', prog(t, 14.8, 15.0)]; }
  if (P === MOT && t > 9 && t < 13.8) pose = runPose(ph, prog(t, 10, 13.8));
  applyPose(ch, pose); standAt(ch, [x, 0.02, 0], fwd);
}
function zEyes(list) { octx.save(); octx.fillStyle = '#9dff5a'; octx.shadowColor = '#7dff3a'; octx.shadowBlur = 12; for (const c of list) { if (!c.root.visible || (c.grey < 0.9)) continue;
  const q = scr(c.neck, 0.08, 0.19, 0); const k = kAt(q); for (const s of [-1, 1]) { octx.beginPath(); octx.arc(q.x + s * 0.045 * k + 0.03 * k, q.y, Math.max(2, 0.022 * k), 0, 7); octx.fill(); } } octx.restore(); }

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
  const m = Math.max(0, Math.round(at(P.rx, Math.min(t, P.outT)) - P.x0 - 3));
  octx.save(); octx.globalAlpha = appear; text('METERS', W - PADR, y0 + 52, 26, 800, out ? '#6b6e75' : 'rgba(255,255,255,.8)', 6, 1, 'right');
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
function embers(t, offY, hh, n = 18) { octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const ph = (t * (0.25 + rnd(i) * 0.4) + rnd(i + 9)) % 1; const x = rnd(i + 3) * W, y = offY + hh * (1 - ph);
  octx.globalAlpha = Math.sin(ph * Math.PI) * 0.6; octx.fillStyle = '#ff9a40'; octx.beginPath(); octx.arc(x + 20 * Math.sin(t + i), y, 2 + 2 * rnd(i + 5), 0, 7); octx.fill(); } octx.restore(); }
function fires(P, t) { for (const [fx, fz] of P.fires) { const q = scrW(fx, 0.62, fz); const k = kAt(q); if (q.x < -100 || q.x > W + 100) continue; octx.save(); octx.globalCompositeOperation = 'lighter';
  for (let j = 0; j < 4; j++) { const f = 1 + 0.25 * Math.sin(t * (9 + j) + j); octx.fillStyle = j % 2 ? 'rgba(255,190,60,.55)' : 'rgba(255,90,20,.55)'; octx.beginPath(); octx.ellipse(q.x + (j - 1.5) * 0.06 * k, q.y - 0.18 * k * f, 0.1 * k, 0.26 * k * f, 0, 0, 7); octx.fill(); } octx.restore(); } }

// ---------- render ----------
function setWorld(P) { ALL.forEach(Q => { const on = Q === P; Q.g.visible = on; Q.ch.root.visible = on; Q.zs.forEach(z => z.root.visible = on); });
  scene.background = P.bg; scene.fog.color.copy(P.fogC); scene.fog.density = 0.02; key.color.copy(new THREE.Color(P.sky[2])); hemi.color.copy(new THREE.Color(P.sky[2])).lerp(new THREE.Color('#ffffff'), 0.4); rim.color.setHex(P.hex); }
function lightFires(P, mx) { const f = P.fires.reduce((a, b) => Math.abs(b[0] - mx) < Math.abs(a[0] - mx) ? b : a, P.fires[0] || [mx - 99, 0]); fireL.position.set(f[0], 0.9, f[1] + 0.3); fireL.intensity = 6; }
function renderPanel(i, P, t, offY, hh) {
  setWorld(P); placeAll(P, t); const tt = Math.min(t, P.outT + 0.3); const mx = (at(P.rx, tt) + (at(P.rx, tt) - P.gap(tt))) / 2 + 0.3;
  key.position.set(mx - 6, 8, 6); key.target.position.set(mx, 0, 0); key.intensity = 1.8; rim.intensity = 6; rim.position.set(at(P.rx, t) - 0.4, 1.0, 1.2); lightFires(P, mx);
  ensureSize(hh); camera.fov = 26; camera.updateProjectionMatrix(); const shk = 0.03 * pulse(t, D1, 0.3) + 0.1 * pulse(t, P.outT, 0.3); const kk = Math.floor(t * 60);
  camera.position.set(mx + (rnd(kk + i) - 0.5) * shk, 1.35 + (rnd(kk + i + 3) - 0.5) * shk, 5.4); camera.lookAt(mx, 0.6, 0);
  bloom.strength = 0.5; composer.render(); octx.drawImage(renderer.domElement, 0, offY, W, hh);
  octx.save(); octx.beginPath(); octx.rect(0, offY, W, hh); octx.clip(); HH = hh; OFFY = offY;
  fires(P, t); drawSticks([P.ch, ...P.zs], null, t); zEyes([P.ch, ...P.zs]); embers(t, offY, hh, 10); drawSay(P);
  const v = octx.createRadialGradient(W / 2, offY + hh / 2, hh * 0.25, W / 2, offY + hh / 2, Math.max(W, hh) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); octx.fillStyle = v; octx.fillRect(0, offY, W, hh);
  octx.restore(); }
function renderHero(t) {
  const P = HERO; setWorld(P); placeHeli(t); placeAll(P, t); const rx = at(P.rx, t); const hp = new THREE.Vector3(); P.ch.root.getWorldPosition(hp);
  const m = lerp(rx - 0.9, HERO.G[0] - 0.4, ease(prog(t, 23.8, 24.8))); const up = ease(prog(t, 24.9, 26.4));
  key.position.set(m - 6, 8, 6); key.target.position.set(m, 0, 0); key.intensity = 1.8; rim.intensity = 10; rim.position.set(hp.x - 0.5, hp.y + 1.2, 1.3); lightFires(P, m);
  ensureSize(H); camera.fov = 46; camera.updateProjectionMatrix(); const shk = 0.06 * pulse(t, D2, 0.4) + 0.05 * pulse(t, GRAB, 0.3); const kk = Math.floor(t * 60);
  camera.position.set(m + 0.6 * up + (rnd(kk) - 0.5) * shk, 2.0 + 1.6 * up + (rnd(kk + 3) - 0.5) * shk, 8.6 + 0.8 * up); camera.lookAt(m + 0.6 * up, 2.1 + 1.4 * up, 0);
  bloom.strength = 0.7; composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); HH = H; OFFY = 0;
  P.ch.glowK = 0.75; fires(P, t); drawLadder(t); drawSticks([P.ch, ...P.zs], null, t); zEyes(P.zs); embers(t, 0, H, 26);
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
      const caps = [[0.4, 6.4, 'RUN. THEY ARE COMING.', '#fff'], [6.6, 8.6, 'EGO WENT LIVE.', '#d3a6ff'], [9.0, 10.8, 'THE ZOMBIES WATCHED.', '#d3a6ff'], [11.0, 13.4, 'LAZINESS TOOK A NAP.', '#ffb45a'], [13.7, 15.4, '...A LONG ONE.', '#ffb45a'],
        [15.6, 18.2, 'MOTIVATION RAN OUT.', '#8fcaff'], [18.5, 21.0, 'OF MOTIVATION.', '#8fcaff'], [21.2, 22.75, 'NOBODY SURVIVES...', RED]];
      for (const [a, b, s, c] of caps) text(s, W / 2, 268, 36, 800, c, 4, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b)), 'center', c === RED ? 'rgba(255,42,61,.8)' : null);
      if (!TT) text('DISCIPLINE > MOTIVATION', W / 2, 1870, 24, 800, 'rgba(255,255,255,.28)', 8, prog(t, 0.5, 1), 'center'); }
    overlay('#fff', 0.35 * pulse(t, D1, 0.25));
  }
  if (t >= D2 && t < 27) {
    renderHero(t);
    if (!CLEAN) { const hy = TT ? 230 : 190;
      pill('DISCIPLINE', hy, true, prog(t, D2 + 0.1, D2 + 0.3), lerp(1.4, 1, easeOut(prog(t, D2 + 0.1, D2 + 0.45))), 440);
      text('RAN EVERY MORNING. FOR THIS.', W / 2, hy + 95, 30, 800, 'rgba(255,255,255,.85)', 5, prog(t, D2 + 0.4, D2 + 0.7));
      bigCaption([['SAME PACE.', '#fff', 100]], 23.5, 24.45, t, 1380); bigCaption([['NO PANIC.', '#fff', 100]], 24.5, 25.4, t, 1380); bigCaption([['SURVIVED.', RED, 130]], 25.6, 26.95, t, 1380); }
    overlay('#fff', 0.8 * pulse(t, D2, 0.3));
  }
  if (t >= 27) { overlay('#000', 1); const a1 = easeOut(prog(t, 27.1, 27.5));
    text('Ego went live.', W / 2, 720 - 20 * (1 - a1), 52, 700, '#f2f2f2', 1, a1);
    text('Laziness took a nap.', W / 2, 795 - 20 * (1 - a1), 52, 700, '#c4c6cc', 1, prog(t, 27.3, 27.6));
    text('Motivation ran out.', W / 2, 870 - 20 * (1 - a1), 52, 700, '#9a9ca2', 1, prog(t, 27.5, 27.8));
    const a2 = prog(t, 27.9, 28.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, 27.9, 28.25))); octx.save(); octx.translate(W / 2, 1040); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 104px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, 27.9, 0.6); octx.fillStyle = RED; octx.fillText('TRAIN BEFORE', 1, 0); octx.fillText('YOU NEED IT.', 1, 116); octx.restore(); }
    overlay(RED, 0.2 * pulse(t, 27.9, 0.3)); overlay('#000', prog(t, 29.2, 30)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - 27) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
