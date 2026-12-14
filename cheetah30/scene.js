// ================= WHO OUTRUNS THE CHEETAH? — Ego / Motivation / Adrenaline vs Discipline, 30 s =================
const D1 = 5, D2 = 23;
const HEAD_H = 300, PH = 500, GAP = 10;
const panelY = i => HEAD_H + i * (PH + GAP);
const CV = 7;            // cheetah cruise speed (m/s)
const SIT_SAD = { lean: 0.6, head: 0.55, py: -0.1, L: [1.5, -1.65, 0.15], R: [1.5, -1.65, 0.15], aL: [1.25, 0.35, 1.45, 0], aR: [1.25, 0.35, 1.45, 0] };
const POINT = { lean: -0.12, head: -0.15, L: [0.1, -0.1, 0.1], R: [-0.1, 0, 0.1], aL: [0.4, 0.3, 1.5, 0], aR: [1.45, 0.12, 0.05, 0] };
const HANDS_KNEES = { lean: 0.75, head: -0.3, py: -0.12, L: [0.45, -0.6, 0.12], R: [0.2, -0.45, 0.12], aL: [0.75, 0.15, 0.25, 0], aR: [0.75, 0.15, 0.25, 0] };

// gap = runner x - cheetah x (m). catchT: when the cheetah gets him.
const PANELS = [
  { name: 'EGO', sub: 'Runs to be seen.', col: '#b46bff', hex: 0xa05cff, glow: 'rgba(180,110,255,0.65)', excuse: 'LOOKED BACK', x0: 0, catchT: 13.5,
    sky: ['#2a1650', '#c86fd8', '#ffd2f0'], sun: 0xff9be8,
    gap: t => t < D1 ? 2.0 : t < 11.4 ? lerp(2.0, 2.6, ease(prog(t, D1, 9))) : lerp(2.6, 0.75, Math.pow(prog(t, 11.4, 13.5), 1.6)) },
  { name: 'MOTIVATION', sub: 'Runs while it feels good.', col: '#3aa8ff', hex: 0x2a9bff, glow: 'rgba(70,170,255,0.65)', excuse: 'NOT FEELING IT', x0: 2000, catchT: 18.3,
    sky: ['#0c1d45', '#3f7fd0', '#cfe8ff'], sun: 0xbfe0ff,
    gap: t => t < D1 ? 2.0 : t < 15.4 ? 2.0 + 0.3 * Math.sin((t - D1) * 0.9) * prog(t, D1, 6) : lerp(2.0 + 0.3 * Math.sin(10.4 * 0.9), 0.75, Math.pow(prog(t, 15.4, 18.3), 1.5)) },
  { name: 'ADRENALINE', sub: 'Fast. Then empty.', col: '#ff9a1f', hex: 0xff8a10, glow: 'rgba(255,160,40,0.7)', excuse: 'EMPTY', x0: 4000, catchT: 8.7,
    sky: ['#3a1206', '#e0621c', '#ffd88a'], sun: 0xffb060,
    gap: t => t < D1 ? 2.0 : t < 7.1 ? lerp(2.0, 3.3, easeOut(prog(t, D1, 7.1))) : lerp(3.3, 0.75, Math.pow(prog(t, 7.1, 8.7), 1.4)) },
];
const HERO = { name: 'DISCIPLINE', col: '#ff2a3d', hex: 0xff2a3d, glow: 'rgba(255,55,70,0.7)', x0: 6000, sky: ['#14040a', '#a3142a', '#ff9a6a'], sun: 0xff6a50 };
const ALL = [...PANELS, HERO];

// ---------- precomputed tracks ----------
const DT = 1 / 240, NS = Math.ceil(31 / DT);
function track(P) {
  P.rx = new Float32Array(NS); P.cx = new Float32Array(NS); P.rph = new Float32Array(NS); P.cph = new Float32Array(NS); P.rv = new Float32Array(NS);
  let rph = 0, cph = 0;
  for (let k = 0; k < NS; k++) { const t = k * DT; let cx, rx;
    if (P === HERO) { // discipline: steady jog; the cheetah overheats and gives up
      rx = P.x0 + 6.0 * Math.max(0, t - D2) + 2.4; const tc = Math.max(0, t - D2); const cv = t < 24.1 ? 6.5 : 6.5 * (1 - ease(prog(t, 24.1, 25.3)));
      cx = k ? P.cx[k - 1] + (t > D2 ? cv * DT : 0) : P.x0; }
    else { const tt = Math.min(t, P.catchT); cx = P.x0 + CV * tt; rx = cx + P.gap(tt); }
    P.rx[k] = rx; P.cx[k] = cx;
    const rv = k ? (rx - P.rx[k - 1]) / DT : CV; const cv = k ? (cx - P.cx[k - 1]) / DT : CV; P.rv[k] = rv;
    rph += Math.max(0, rv) * DT * Math.PI / 1.15; cph += Math.max(0, cv) * DT * 2 * Math.PI / 3.6; P.rph[k] = rph; P.cph[k] = cph; }
}
ALL.forEach(track);
const at = (arr, t) => { const f = clamp(t, 0, 30.9) / DT, i = Math.floor(f), u = f - i; return lerp(arr[i], arr[Math.min(NS - 1, i + 1)], u); };

// ---------- savanna strips (one per panel, far apart on x) ----------
const grassTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#b08a3a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26000; i++) { const v = Math.random(); g.fillStyle = v < 0.5 ? `rgba(70,50,15,${Math.random() * 0.25})` : `rgba(240,210,120,${Math.random() * 0.22})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 3 + Math.random() * 5); } });
grassTex.wrapS = grassTex.wrapT = THREE.RepeatWrapping; grassTex.repeat.set(90, 18);
const dirtTex = noiseTex('#8e6a3e', 22000, 0.2); dirtTex.repeat.set(160, 1);
const hemi = new THREE.HemisphereLight(0xffe2c0, 0x3a2a14, 0.7); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffc890, 2.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -8, right: 8, top: 6, bottom: -6, near: 0.5, far: 60 }); key.shadow.bias = -0.0006; scene.add(key, key.target);
const rim = new THREE.PointLight(0xffffff, 5, 7, 1.5); scene.add(rim);
function skyTex(c) { return canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c[0]); gr.addColorStop(0.55, c[1]); gr.addColorStop(0.68, c[2]); gr.addColorStop(1, c[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const sx = w * 0.7, sy = h * 0.62; const sg = g.createRadialGradient(sx, sy, 0, sx, sy, 150); sg.addColorStop(0, 'rgba(255,250,230,1)'); sg.addColorStop(0.15, 'rgba(255,240,200,.8)'); sg.addColorStop(1, 'rgba(255,220,180,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff8e8'; g.beginPath(); g.arc(sx, sy, 22, 0, 7); g.fill();
  for (let i = 0; i < 6; i++) { g.globalAlpha = 0.25; g.fillStyle = c[2]; g.beginPath(); g.ellipse(Math.random() * w, h * (0.2 + Math.random() * 0.3), 60 + Math.random() * 60, 8 + Math.random() * 6, 0, 0, 7); g.fill(); } g.globalAlpha = 1; }); }
const barkM = std(0x3a2a1e, 0.9), leafM = std(0x3d5a26, 0.85, 0, { flatShading: true }), leafM2 = std(0x4b6a2c, 0.85, 0, { flatShading: true }), rockM = std(0x6e6258, 0.9, 0, { flatShading: true }), tuftM = std(0xc9a24e, 0.9, 0, { flatShading: true });
function makeStrip(P, idx) {
  const g = new THREE.Group(); scene.add(g); P.g = g; P.bg = skyTex(P.sky); P.fogC = new THREE.Color(P.sky[1]).lerp(new THREE.Color(P.sky[2]), 0.4);
  const L = 420, cx = P.x0 + L / 2 - 30;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(L, 90), std(0xffffff, 0.95, 0, { map: grassTex })); ground.rotation.x = -Math.PI / 2; ground.position.set(cx, 0, -25); ground.receiveShadow = true; g.add(ground);
  const dirt = new THREE.Mesh(new THREE.PlaneGeometry(L, 1.8), std(0xffffff, 0.95, 0, { map: dirtTex })); dirt.rotation.x = -Math.PI / 2; dirt.position.set(cx, 0.005, 0); dirt.receiveShadow = true; g.add(dirt);
  const R = (i) => rnd(i * 7.31 + idx * 101.7);
  for (let i = 0; i < 70; i++) { // acacias
    const x = P.x0 - 25 + i * 6.2 + R(i) * 4, z = -5 - R(i + 1) * 16, s = 0.8 + R(i + 2) * 0.8;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * s, 0.11 * s, 2.0 * s, 6), barkM); tr.position.set(x, 1.0 * s, z); tr.rotation.z = (R(i + 3) - 0.5) * 0.3; tr.castShadow = true; g.add(tr);
    const cn = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), R(i + 4) > 0.5 ? leafM : leafM2); cn.scale.set(1.7 * s, 0.32 * s, 1.2 * s); cn.position.set(x + (R(i + 5) - 0.5) * 0.4, 2.05 * s, z); cn.castShadow = true; g.add(cn);
    if (R(i + 6) > 0.5) { const c2 = cn.clone(); c2.scale.multiplyScalar(0.6); c2.position.set(x + 0.7 * s, 1.75 * s, z + 0.2); g.add(c2); } }
  for (let i = 0; i < 160; i++) { // grass tufts, some in the foreground for parallax
    const x = P.x0 - 25 + i * 2.6 + R(i + 9) * 2, fg = R(i + 10) > 0.55, z = fg ? 1.3 + R(i + 11) * 1.8 : -1.2 - R(i + 11) * 4, s = 0.25 + R(i + 12) * 0.35;
    const tf = new THREE.Mesh(new THREE.ConeGeometry(0.22 * s * 2, 0.7 * s * 2, 5), tuftM); tf.position.set(x, 0.35 * s * 2, z); tf.castShadow = true; g.add(tf); }
  for (let i = 0; i < 40; i++) { const x = P.x0 - 25 + i * 10 + R(i + 20) * 6, z = -1.6 - R(i + 21) * 6, s = 0.15 + R(i + 22) * 0.35; const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rockM); rk.position.set(x, s * 0.5, z); rk.scale.y = 0.6; rk.castShadow = true; rk.receiveShadow = true; g.add(rk); }
  const hillM = std(new THREE.Color(P.sky[0]).lerp(new THREE.Color('#2a1d10'), 0.5).getHex(), 1, 0, { flatShading: true });
  for (let i = 0; i < 18; i++) { const h = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), hillM); h.scale.set(25 + R(i + 30) * 25, 5 + R(i + 31) * 7, 10); h.position.set(P.x0 - 40 + i * 26, 0, -70 - R(i + 32) * 15); g.add(h); }
}
ALL.forEach(makeStrip);

// ---------- runners ----------
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.12); });
HERO.ch = makeChar(true); setBulk(HERO.ch, 0.6);
function runPose(ph, k = 1, tired = 0) { const p = gaitPose(ph, true); p.lean = lerp(0.12, 0.28, k) + 0.15 * tired; p.head = -0.1 + 0.25 * tired; return p; }
function placeRunner(P, t) {
  const ch = P.ch; ch.tag = null; ch.grey = 0; ch.root.visible = true; ch.root.quaternion.identity(); ch.root.scale.setScalar(1);
  const rx = at(P.rx, t), ph = at(P.rph, t), v = at(P.rv, t);
  if (P === HERO) { const p = runPose(ph, 0.55); p.lean = 0.14; applyPose(ch, p); standAt(ch, [rx, 0.02 + 0.03 * Math.abs(Math.sin(ph)), 0], [1, 0, 0]); return; }
  if (t < P.catchT) {
    let p = runPose(ph, clamp(v / 9), 0); let fwd = [1, 0, 0];
    if (P.name === 'ADRENALINE') { if (t > D1 && t < 7.1) { p.lean = 0.42; } if (t > 7.4) { p = mixPose(runPose(ph, 0.3, 1), HANDS_KNEES, ease(prog(t, 8.0, 8.5))); ch.tag = 'EMPTY'; ch.tagCol = '#ffcf8a'; ch.tagA = prog(t, 7.4, 7.6); } }
    if (P.name === 'EGO' && t > 11.4) { const u = ease(prog(t, 11.4, 11.8)); fwd = [Math.cos(Math.PI * u), 0, Math.sin(Math.PI * u) * 0.3];
      p = mixPose(p, { ...POINT, py: -0.02 * Math.abs(Math.sin(t * 9)) }, u); ch.tag = "CAN'T CATCH ME"; ch.tagCol = '#e3c6ff'; ch.tagA = prog(t, 11.6, 11.8); }
    if (P.name === 'MOTIVATION' && t > 15.4) { const u = prog(t, 15.4, 17.0); p = mixPose(runPose(ph, 0.3, u), { ...gaitPose(ph, false), lean: 0.25, head: 0.3 }, ease(u));
      if (t > 16.0) { ch.tag = 'NOT FEELING IT'; ch.tagCol = '#bfe2ff'; ch.tagA = prog(t, 16.0, 16.2); } }
    applyPose(ch, p); standAt(ch, [rx, 0.02, 0], fwd); return;
  }
  // caught: dust, then he sits in the dirt, grey, with his excuse
  const d = t - P.catchT; ch.grey = clamp((d - 0.2) / 0.5);
  if (d < 0.35) { const p = mixPose(runPose(ph, 0.2, 1), { ...SIT_SAD, lean: 0.9 }, ease(d / 0.35)); applyPose(ch, p); standAt(ch, [rx + 0.4 * easeOut(d / 0.35), 0.02, 0], [1, 0, 0]); return; }
  applyPose(ch, breathe(SIT_SAD, t, 0.6)); standAt(ch, [rx + 0.4, 0.02, 0.1], [0.3, 0, 1]);
  if (d > 0.9) { ch.tag = P.excuse; ch.tagCol = '#cfd2d8'; ch.tagA = prog(d, 0.9, 1.1); }
}

// ---------- the cheetah (2D, drawn from projected 3D points) ----------
const SPOTS = Array.from({ length: 46 }, (_, i) => [rnd(i + 3), 0.12 + rnd(i + 17) * 0.75, 0.6 + rnd(i + 31) * 0.6]);
function cheetahState(P, t) {
  const cx = at(P.cx, t), ph = at(P.cph, t);
  if (P === HERO) { const v = t < 24.1 ? 1 : 1 - ease(prog(t, 24.1, 25.3)); const sit = 0; return { x: cx, y: 0, ph, mode: v > 0.05 ? 'run' : 'stand', run: v, sit, pant: prog(t, 24.6, 25.0) }; }
  if (t < P.catchT - 0.32) return { x: cx, y: 0, ph, mode: 'run', run: 1 };
  if (t < P.catchT + 0.25) { const u = prog(t, P.catchT - 0.32, P.catchT + 0.25); const rx = at(P.rx, P.catchT); const x0 = at(P.cx, P.catchT - 0.32);
    return { x: lerp(x0, rx - 0.55, easeOut(u)), y: 0.55 * Math.sin(Math.PI * u), ph: 0.15, mode: 'leap', run: 1 }; }
  const rx = at(P.rx, P.catchT); return { x: rx - 0.55, y: 0, ph: 0, mode: 'stand', run: 0, pant: 1, sit: 0 };
}
function drawCheetah(C, z, t, glow) {
  const run = C.mode === 'run' || C.mode === 'leap'; const ph = C.ph, c = Math.cos(ph), s = Math.sin(ph);
  const flex = run ? 0.5 * (1 - c) * (C.run ?? 1) : 0.15; const sit = C.sit || 0;
  const W2 = (lx, ly) => scrW(C.x + lx, C.y + ly, z);
  // skeleton (local metres, facing +x)
  const bob = run ? 0.04 * Math.sin(2 * ph) : 0.01 * Math.sin(t * 6) * (C.pant || 0);
  const H = [-0.5 + 0.12 * flex, lerp(0.7 + bob + 0.03 * s, 0.3, sit)], S = [0.48 - 0.08 * flex, 0.74 + bob - 0.02 * s], M = [0, 0.8 + 0.1 * flex + bob - 0.06 * sit];
  const lean = run ? 0 : 0;
  const quad = (a, b, cc, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * b[0] + u * u * cc[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * b[1] + u * u * cc[1]];
  const depth = u => 0.23 + 0.05 * Math.exp(-Math.pow((u - 0.0) / 0.15, 2)) - 0.05 * Math.exp(-Math.pow((u - 0.42) / 0.18, 2)) + 0.16 * Math.exp(-Math.pow((u - 0.86) / 0.2, 2));
  const top = [], bot = [];
  for (let i = 0; i <= 16; i++) { const u = i / 16, p = quad(H, M, S, u); top.push(p); bot.push([p[0] + 0.03 * (u - 0.5), p[1] - depth(u)]); }
  const head = [S[0] + 0.3, S[1] + (run ? 0.05 - 0.04 * flex : -0.1 * (C.pant || 0) + 0.04 * sit)];
  // legs: angle from vertical (+ forward)
  const legs = [];
  const leg = (root, a, b, l1, l2, back) => { const e = [root[0] + l1 * Math.sin(a), root[1] - l1 * Math.cos(a)]; const a2 = back ? a + b : a - b; const p = [e[0] + l2 * Math.sin(a2), e[1] - l2 * Math.cos(a2)]; return [root, e, p]; };
  for (const [far, off] of [[1, 0.45], [0, 0]]) {
    let fa, fb, ra, rb;
    if (run) { const pf = ph + off, pr = ph + off + 0.3; fa = 0.95 * Math.cos(pf) * (C.run ?? 1); fb = 0.15 + 1.5 * Math.max(0, -Math.sin(pf)) * (C.run ?? 1); ra = -0.95 * Math.cos(pr) * (C.run ?? 1) + 0.1; rb = 0.5 + 0.9 * Math.max(0, Math.sin(pr)) * (C.run ?? 1); if (C.mode === 'leap') { fa = 1.1; fb = 0.2; ra = -1.0; rb = 0.3; } }
    else { fa = far ? 0.08 : -0.04; fb = 0.05; ra = far ? -0.05 : 0.06; rb = 0.35; }
    const F = leg([S[0] - 0.06, S[1] - 0.24], fa, fb, 0.34, 0.34, true);
    let Rr = leg([H[0] + 0.05, H[1] - 0.12], ra, rb, 0.34, 0.4, false);
    if (sit > 0) { const Rs = [[H[0] + 0.05, H[1] - 0.1], [H[0] + 0.32, 0.1], [H[0] + 0.05, 0.03]]; Rr = Rr.map((p, k) => [lerp(p[0], Rs[k][0], sit), lerp(p[1], Rs[k][1], sit)]); }
    legs.push({ far, F, R: Rr });
  }
  // tail
  const tb = [H[0] - 0.02, H[1] - 0.02]; const sw = run ? s : Math.sin(t * 2.2) * 0.6;
  const tail = [tb, [tb[0] - 0.35, tb[1] - 0.12 + 0.05 * sw], [tb[0] - 0.68, tb[1] - 0.2 + 0.1 * sw - 0.1 * sit], [tb[0] - 0.9, tb[1] - 0.06 + 0.16 * sw - 0.15 * sit]];
  // ---- draw ----
  const pc = W2(0, 0.5); const k = HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * Math.max(0.3, pc.w.distanceTo(camera.position)));
  const ol = Math.max(3, 0.022 * k); const FUR = C.grey ? '#8d8a85' : '#e2a84a', FUR2 = C.grey ? '#6d6a66' : '#c98d34', BELLY = C.grey ? '#b9b6b0' : '#f6deaa';
  const P2 = p => { const q = W2(p[0], p[1]); return [q.x, q.y]; };
  const shapes = [];
  const capsule = (pts, w0, w1, col) => { // tapered polyline -> polygon (widths in metres)
    const sp = pts.map(P2); const L = [], R = []; for (let i = 0; i < sp.length; i++) { const a = sp[Math.max(0, i - 1)], b = sp[Math.min(sp.length - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const ln = Math.hypot(dx, dy) || 1; dx /= ln; dy /= ln; const w = lerp(w0, w1, i / (sp.length - 1)) * k / 2; L.push([sp[i][0] - dy * w, sp[i][1] + dx * w]); R.push([sp[i][0] + dy * w, sp[i][1] - dx * w]); }
    const e = sp[sp.length - 1], st = sp[0], we = w1 * k / 2, ws = w0 * k / 2; const out = [...L]; const a1 = Math.atan2(L[L.length - 1][1] - e[1], L[L.length - 1][0] - e[0]);
    for (let i = 1; i < 8; i++) { const an = a1 - Math.PI * i / 8; out.push([e[0] + Math.cos(an) * we, e[1] + Math.sin(an) * we]); } out.push(...R.reverse());
    const a2 = Math.atan2(R[R.length - 1][1] - st[1], R[R.length - 1][0] - st[0]); for (let i = 1; i < 8; i++) { const an = a2 - Math.PI * i / 8; out.push([st[0] + Math.cos(an) * ws, st[1] + Math.sin(an) * ws]); }
    shapes.push({ pts: out, col }); return out; };
  const legShapes = (lg, col) => { capsule(lg.R, 0.21, 0.08, col); capsule([lg.R[1], lg.R[2]], 0.085, 0.065, col); capsule(lg.F, 0.15, 0.07, col); };
  legShapes(legs[0], FUR2);
  capsule(tail, 0.075, 0.05, FUR);
  // body polygon
  const body = [...top.map(P2), ...[...bot].reverse().map(P2)];
  const rump = []; for (let i = 0; i <= 8; i++) { const a = Math.PI / 2 + Math.PI * i / 8; rump.push(P2([H[0] + Math.cos(a) * 0.1, (H[1] - depth(0) / 2) + Math.sin(a) * depth(0) / 2])); }
  const bodyPts = [...top.map(P2), ...(() => { const o = []; for (let i = 0; i <= 8; i++) { const a = Math.PI / 2 - Math.PI * i / 8; o.push(P2([S[0] + Math.cos(a) * 0.12, (S[1] - depth(1) / 2) + Math.sin(a) * depth(1) / 2])); } return o; })(), ...[...bot].reverse().map(P2), ...rump.reverse()];
  shapes.push({ pts: bodyPts, col: FUR, body: true });
  capsule([[S[0] - 0.02, S[1] - 0.06], [(S[0] + head[0]) / 2, (S[1] + head[1]) / 2 + 0.02], head], 0.2, 0.15, FUR);
  legShapes(legs[1], FUR);
  octx.save(); octx.lineCap = 'round'; octx.lineJoin = 'round';
  // ground shadow
  const sh = W2(0, -C.y); octx.save(); octx.globalAlpha = 0.35 * (1 - clamp(C.y / 0.8)); octx.fillStyle = '#000'; octx.beginPath(); octx.ellipse(sh.x, sh.y, 0.75 * k, 0.07 * k, 0, 0, 7); octx.fill(); octx.restore();
  octx.shadowColor = glow || 'rgba(0,0,0,0)'; octx.shadowBlur = 0.25 * k; octx.fillStyle = '#0a0c10'; octx.strokeStyle = '#0a0c10'; octx.lineWidth = ol * 2;
  for (const sp of shapes) { poly(sp.pts); octx.fill(); octx.stroke(); }
  const hp = W2(head[0], head[1]), mz = W2(head[0] + 0.11, head[1] - 0.04), er = W2(head[0] - 0.05, head[1] + 0.1);
  octx.beginPath(); octx.arc(hp.x, hp.y, 0.115 * k + ol, 0, 7); octx.fill(); octx.beginPath(); octx.ellipse(mz.x, mz.y, 0.08 * k + ol, 0.06 * k + ol, 0, 0, 7); octx.fill();
  octx.beginPath(); octx.arc(er.x, er.y, 0.045 * k + ol, 0, 7); octx.fill();
  octx.shadowBlur = 0;
  for (const sp of shapes) { poly(sp.pts); octx.strokeStyle = '#0a0c10'; octx.lineWidth = ol * 2; octx.stroke(); octx.fillStyle = sp.col; octx.fill();
    if (sp.body) { octx.save(); poly(sp.pts); octx.clip();
      // belly
      octx.fillStyle = BELLY; octx.beginPath(); const bb = bot.map(P2); octx.moveTo(...bb[0]); for (const q of bb) octx.lineTo(...q); for (let i = bb.length - 1; i >= 0; i--) { const q = P2([bot[i][0], bot[i][1] + depth(i / 16) * 0.32]); octx.lineTo(...q); } octx.fill();
      octx.fillStyle = C.grey ? '#3a3a3a' : '#2a1c10';
      for (const [u, v, r] of SPOTS) { const p = quad(H, M, S, u); const q = W2(p[0], p[1] - v * depth(u)); octx.beginPath(); octx.ellipse(q.x, q.y, 0.026 * k * r, 0.02 * k * r, 0.3, 0, 7); octx.fill(); }
      octx.restore(); } }
  // tail rings + white tip
  octx.strokeStyle = '#0a0c10'; octx.lineWidth = 0.05 * k * 0.8; for (const f of [0.72, 0.84]) { const a = P2(quad(tail[1], tail[2], tail[3], f)); octx.beginPath(); octx.arc(a[0], a[1], 0.03 * k, 0, 7); octx.fillStyle = '#0a0c10'; octx.fill(); }
  { const a = P2(tail[3]); octx.fillStyle = '#f4f1ea'; octx.beginPath(); octx.arc(a[0], a[1], 0.025 * k, 0, 7); octx.fill(); }
  // head
  octx.fillStyle = FUR; octx.beginPath(); octx.arc(er.x, er.y, 0.045 * k, 0, 7); octx.fill(); octx.fillStyle = '#2a1c10'; octx.beginPath(); octx.arc(er.x, er.y, 0.022 * k, 0, 7); octx.fill();
  octx.fillStyle = FUR; octx.beginPath(); octx.arc(hp.x, hp.y, 0.115 * k, 0, 7); octx.fill();
  octx.fillStyle = BELLY; octx.beginPath(); octx.ellipse(mz.x, mz.y, 0.08 * k, 0.06 * k, 0, 0, 7); octx.fill();
  for (const [dx, dy] of [[-0.05, 0.05], [0.0, 0.08], [-0.08, -0.01], [0.03, 0.04]]) { const q = W2(head[0] + dx, head[1] + dy); octx.fillStyle = '#2a1c10'; octx.beginPath(); octx.arc(q.x, q.y, 0.012 * k, 0, 7); octx.fill(); }
  const ey = W2(head[0] + 0.05, head[1] + 0.025); octx.fillStyle = C.grey ? '#ddd' : '#ffc23a'; octx.shadowColor = C.grey ? 'rgba(0,0,0,0)' : 'rgba(255,190,60,.9)'; octx.shadowBlur = 0.08 * k;
  octx.beginPath(); octx.ellipse(ey.x, ey.y, 0.03 * k, 0.022 * k, 0, 0, 7); octx.fill(); octx.shadowBlur = 0; octx.fillStyle = '#0a0c10'; octx.beginPath(); octx.arc(ey.x + 0.008 * k, ey.y, 0.012 * k, 0, 7); octx.fill();
  // tear mark + nose + mouth
  const t0 = W2(head[0] + 0.07, head[1] + 0.005), t1 = W2(head[0] + 0.1, head[1] - 0.07); octx.strokeStyle = '#0a0c10'; octx.lineWidth = 0.016 * k; octx.beginPath(); octx.moveTo(t0.x, t0.y); octx.quadraticCurveTo(t0.x + 0.005 * k, (t0.y + t1.y) / 2, t1.x, t1.y); octx.stroke();
  const ns = W2(head[0] + 0.18, head[1] - 0.02); octx.fillStyle = '#0a0c10'; octx.beginPath(); octx.arc(ns.x, ns.y, 0.022 * k, 0, 7); octx.fill();
  const open = C.mode === 'leap' ? 1 : (C.pant ? 0.6 + 0.4 * Math.abs(Math.sin(t * 9)) : 0.35 + 0.2 * Math.abs(Math.sin(ph)));
  const m0 = W2(head[0] + 0.17, head[1] - 0.065), m1 = W2(head[0] + 0.06, head[1] - 0.075 - 0.04 * open);
  octx.fillStyle = '#5a1018'; octx.beginPath(); octx.moveTo(m0.x, m0.y); octx.lineTo(m1.x, m1.y); octx.lineTo(W2(head[0] + 0.16, head[1] - 0.075 - 0.07 * open).x, W2(0, head[1] - 0.075 - 0.07 * open).y); octx.closePath(); octx.fill();
  octx.strokeStyle = '#0a0c10'; octx.lineWidth = 0.012 * k; octx.stroke();
  if (C.pant) { const tg = W2(head[0] + 0.15, head[1] - 0.15 * open); octx.fillStyle = '#e8607a'; octx.beginPath(); octx.ellipse(tg.x, tg.y, 0.025 * k, 0.04 * k * open, 0, 0, 7); octx.fill(); }
  // claws / paws (front near)
  octx.restore();
}

// ---------- 2D fx ----------
function dustKick(x, z, t, k = 1, seed = 0) { octx.save(); for (let i = 0; i < 6; i++) { const ph = (t * 2.4 + i / 6 + seed) % 1; const q = scrW(x - ph * 1.4, 0.05 + ph * 0.35, z + (rnd(i + seed * 9) - 0.5) * 0.4);
  const kk = HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * q.w.distanceTo(camera.position)); octx.globalAlpha = k * 0.35 * (1 - ph); octx.fillStyle = '#d9b77a'; octx.beginPath(); octx.arc(q.x, q.y, (0.05 + 0.15 * ph) * kk, 0, 7); octx.fill(); } octx.restore(); }
function dustCloud(x, t, t0) { const d = t - t0; if (d < 0 || d > 1.6) return; const kq = scrW(x, 0.4, 0); const kk = HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * kq.w.distanceTo(camera.position));
  octx.save(); for (let i = 0; i < 18; i++) { const a = rnd(i + 2) * Math.PI * 2, r = (0.2 + 0.7 * rnd(i + 5)) * easeOut(d / 0.6); const q = scrW(x + Math.cos(a) * r, 0.35 + Math.abs(Math.sin(a)) * r * 0.6, Math.sin(a) * 0.2);
  octx.globalAlpha = 0.9 * (1 - prog(d, 0.6, 1.6)); octx.fillStyle = i % 3 ? '#e6cd9c' : '#cfae72'; octx.strokeStyle = 'rgba(10,12,16,.6)'; octx.lineWidth = 4; octx.beginPath(); octx.arc(q.x, q.y, (0.22 + 0.2 * rnd(i + 8)) * kk * (0.6 + 0.6 * easeOut(d / 0.5)), 0, 7); octx.fill(); octx.stroke(); }
  octx.restore(); }
function speedLines(t, k, y0, hh, col) { if (k <= 0) return; octx.save(); octx.globalAlpha = 0.35 * k; octx.strokeStyle = col; octx.lineWidth = 3;
  for (let i = 0; i < 14; i++) { const y = y0 + 40 + rnd(i) * (hh - 80), x = W - ((t * 2600 + rnd(i + 4) * W * 2) % (W * 1.6)); octx.beginPath(); octx.moveTo(x, y); octx.lineTo(x + 120 + rnd(i + 3) * 160, y); octx.stroke(); } octx.restore(); }

// ---------- panel frame ----------
const PADR = TT ? 150 : 60;
function panelFrame(i, P, t, appear) {
  const y0 = panelY(i), out = t >= P.catchT + 0.3, gq = clamp((t - P.catchT - 0.3) / 0.6);
  if (out) { octx.save(); octx.beginPath(); octx.rect(0, y0, W, PH); octx.clip(); octx.globalCompositeOperation = 'saturation'; octx.globalAlpha = gq; octx.fillStyle = '#808080'; octx.fillRect(0, y0, W, PH);
    octx.globalCompositeOperation = 'source-over'; octx.globalAlpha = 0.45 * gq + 0.25 * prog(t, 20.5, 22.6); octx.fillStyle = '#000'; octx.fillRect(0, y0, W, PH); octx.restore(); }
  const col = out ? mixHex(P.col, '#5c5f66', gq) : P.col;
  octx.save(); octx.globalAlpha = appear; octx.strokeStyle = col; octx.lineWidth = 3; if (!out) { octx.shadowColor = P.col; octx.shadowBlur = 18 + 20 * pulse(t, D1, 0.5); }
  octx.beginPath(); octx.moveTo(0, y0 + 1.5); octx.lineTo(W, y0 + 1.5); octx.moveTo(0, y0 + PH - 1.5); octx.lineTo(W, y0 + PH - 1.5); octx.stroke(); octx.restore();
  octx.save(); octx.globalAlpha = appear; octx.translate(lerp(-300, 0, easeOut(appear)), 0);
  text(P.name, 44, y0 + 66, P.name.length > 8 ? 60 : 68, 900, col, 3, 1, 'left', out ? null : P.col);
  text(P.sub, 46, y0 + 120, 28, 600, 'rgba(255,255,255,.75)', 1, 1, 'left');
  octx.restore();
  const m = Math.max(0, Math.round(at(P.rx, Math.min(t, P.catchT)) - P.x0 - 2.0));
  octx.save(); octx.globalAlpha = appear; text('METERS', W - PADR, y0 + 52, 26, 800, out ? '#6b6e75' : 'rgba(255,255,255,.8)', 6, 1, 'right');
  text(String(m), W - PADR, y0 + 128, 96, 900, out ? '#6b6e75' : '#fff', 1, 1, 'right', out ? null : P.col); octx.restore();
  if (out) { const sa = prog(t, P.catchT + 0.45, P.catchT + 0.65), ss = lerp(1.8, 1, easeOut(sa));
    octx.save(); octx.globalAlpha = sa; octx.translate(W - PADR - 120, y0 + 250); octx.rotate(-0.16); octx.scale(ss, ss);
    octx.strokeStyle = '#ff2a3d'; octx.lineWidth = 6; octx.beginPath(); octx.roundRect(-125, -36, 250, 72, 10); octx.stroke();
    octx.font = `900 46px ${FONT}`; octx.letterSpacing = '6px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = '#ff2a3d'; octx.fillText('CAUGHT', 3, 3); octx.restore(); }
}
function pill(label, y, red, alpha = 1, scale = 1, w = 330, fs = 58) {
  if (alpha <= 0) return; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale);
  octx.fillStyle = 'rgba(6,6,8,.9)'; octx.strokeStyle = red ? 'rgba(255,42,61,.95)' : 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (red) { octx.shadowColor = 'rgba(255,42,61,.9)'; octx.shadowBlur = 30; }
  octx.beginPath(); octx.roundRect(-w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.font = `800 ${fs}px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = red ? '#ff2a3d' : '#fff'; octx.fillText(label, 2, 4); octx.restore();
}
function bigCaption(lines, t0, t1, t, y) {
  const a = prog(t, t0, t0 + 0.12) * (1 - prog(t, t1 - 0.15, t1)); if (a <= 0) return; const s = lerp(1.25, 1, easeOut(prog(t, t0, t0 + 0.25)));
  octx.save(); octx.translate(W / 2, y); octx.scale(s, s);
  lines.forEach(([str, col, size], k) => text(str, 0, k * size * 1.02, size, 900, col, 1, a, 'center', col === RED ? 'rgba(255,42,61,.85)' : null));
  octx.restore();
}

// ---------- render passes ----------
function setWorld(P, t, full) {
  ALL.forEach(Q => { Q.g.visible = Q === P; if (Q.ch) Q.ch.root.visible = Q === P; });
  scene.background = P.bg; scene.fog.color.copy(P.fogC); scene.fog.density = 0.018;
  const sunC = new THREE.Color(P.sun); key.color.copy(sunC); hemi.color.copy(new THREE.Color(P.sky[2])).lerp(new THREE.Color('#ffffff'), 0.4); hemi.groundColor.set(0x3a2a14);
  const out = P !== HERO && t >= P.catchT + 0.3; key.intensity = 2.4 * (out ? 0.8 : 1); hemi.intensity = 0.75;
  rim.color.setHex(P.hex); rim.intensity = out ? 1 : 6 + (full ? 6 : 0);
}
function lookFor(P, t) { const rx = at(P.rx, Math.min(t, P.catchT + 0.4)), cx = at(P.cx, Math.min(t, P.catchT + 0.4)); return (rx + cx) / 2 + 0.1; }
function renderPanel(i, P, t, offY, hh) {
  setWorld(P, t, false); const mx = lookFor(P, t);
  const gp = at(P.rx, Math.min(t, P.catchT)) - at(P.cx, Math.min(t, P.catchT)); const cam = { cp: [mx, 0.72, 3.7 + 0.45 * gp], look: [mx, 0.6, 0], fov: 27 };
  key.position.set(mx + 10, 5, -14); key.target.position.set(mx, 0, 0); rim.position.set(at(P.rx, t) - 0.6, 1.2, 1.0);
  ensureSize(hh); camera.fov = cam.fov; camera.updateProjectionMatrix();
  const shk = 0.03 * pulse(t, D1, 0.3) + 0.06 * pulse(t, P.catchT, 0.3); const kk = Math.floor(t * 60);
  camera.position.set(cam.cp[0] + (rnd(kk + i) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3 + i) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
  bloom.strength = 0.45; composer.render(); octx.drawImage(renderer.domElement, 0, offY, W, hh);
  octx.save(); octx.beginPath(); octx.rect(0, offY, W, hh); octx.clip(); HH = hh; OFFY = offY;
  const C = cheetahState(P, t); const caught = t >= P.catchT;
  if (!caught) { dustKick(at(P.rx, t), 0, t, 1, i); }
  if (C.mode === 'run') dustKick(C.x - 0.4, 0, t, 1.3, i + 3);
  // draw order: cheetah behind when leaping onto the runner
  drawCheetah(C, -0.15, t, null); drawSticks([P.ch], null, t);
  dustCloud(at(P.rx, P.catchT) - 0.1, t, P.catchT - 0.05);
  if (!caught) speedLines(t, (P.name === 'ADRENALINE' && t > D1 && t < 7.4 ? 1 : 0.35), offY, hh, P.col);
  const v = octx.createRadialGradient(W / 2, offY + hh / 2, hh * 0.25, W / 2, offY + hh / 2, Math.max(W, hh) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); octx.fillStyle = v; octx.fillRect(0, offY, W, hh);
  octx.restore();
}
function renderHero(t) {
  const P = HERO; setWorld(P, t, true); const rx = at(P.rx, t), cx = at(P.cx, t);
  const rA = at(P.rx, Math.min(t, 24.4)); const mA = (rA + at(P.cx, Math.min(t, 24.4))) / 2; const ca = { cp: [mA + 0.6, 0.55, 8.0], look: [mA + 0.2, 1.15, 0], fov: 40 };
  const cxStop = at(P.cx, 30); const cb = { cp: [cxStop + 0.25, 0.6, 5.6], look: [cxStop + 0.25, 0.72, 0], fov: 40 };
  const u = ease(prog(t, 24.3, 25.4)); const cam = { cp: [lerp(ca.cp[0], cb.cp[0], u), lerp(ca.cp[1], cb.cp[1], u), lerp(ca.cp[2], cb.cp[2], u)], look: [lerp(ca.look[0], cb.look[0], u), lerp(ca.look[1], cb.look[1], u), 0], fov: lerp(42, 40, u) };
  // during the swing between the two angles keep the camera x continuous by following the runner first
  key.position.set(rx + 10, 4, -14); key.target.position.set(rx, 0, 0); rim.position.set(rx - 0.7, 1.3, 1.0);
  ensureSize(H); camera.fov = cam.fov; camera.updateProjectionMatrix();
  const shk = 0.06 * pulse(t, D2, 0.4); const kk = Math.floor(t * 60);
  camera.position.set(cam.cp[0] + (rnd(kk) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
  bloom.strength = 0.7; composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); HH = H; OFFY = 0;
  const C = cheetahState(P, t);
  dustKick(rx, 0, t, 1, 7); if (C.run > 0.3) dustKick(C.x - 0.4, 0, t, C.run, 9);
  P.ch.glowK = 0.75;
  // nearer object drawn last
  const dR = new THREE.Vector3(rx, 0.6, 0).distanceTo(camera.position), dC = new THREE.Vector3(C.x, 0.6, -0.15).distanceTo(camera.position);
  if (dR < dC) { drawCheetah(C, -0.15, t, null); drawSticks([P.ch], null, t); } else { drawSticks([P.ch], null, t); drawCheetah(C, -0.15, t, null); }
  // red embers
  octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const ph = (t * (0.3 + rnd(i) * 0.4) + rnd(i + 9)) % 1; const x = rnd(i + 3) * W, y = H * 0.85 - ph * H * 0.6;
    octx.globalAlpha = Math.sin(ph * Math.PI) * 0.6; octx.fillStyle = RED; octx.shadowColor = RED; octx.shadowBlur = 12; octx.beginPath(); octx.arc(x, y, 2.5 + 2.5 * rnd(i + 5), 0, 7); octx.fill(); } octx.restore();
  const v = octx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
}
const clock = t => `0:${String(Math.floor(Math.min(t, 59))).padStart(2, '0')}`;

window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  ALL.forEach(P => placeRunner(P, t));
  if (t < D2) {
    const hg = octx.createLinearGradient(0, 0, 0, HEAD_H); hg.addColorStop(0, '#000'); hg.addColorStop(1, '#120709'); octx.fillStyle = hg; octx.fillRect(0, 0, W, HEAD_H);
    PANELS.forEach((P, i) => { const ap = easeOut(prog(t, i * 0.12, 0.4 + i * 0.12)); if (ap <= 0) return;
      const off = lerp(W, 0, ap); octx.save(); octx.translate(off, 0); renderPanel(i, P, t, panelY(i), PH); octx.restore(); });
    PANELS.forEach((P, i) => { const ap = prog(t, 0.2 + i * 0.12, 0.55 + i * 0.12); if (ap > 0 && !CLEAN) panelFrame(i, P, t, ap); });
    PANELS.forEach((P, i) => { const f = 0.6 * pulse(t, P.catchT, 0.18); if (f > 0.01) overlay('#fff', f, panelY(i), PH); });
    // build-up: red light creeping in from the bottom
    const bu = prog(t, 21.0, 22.78) * (t < 22.78 ? 1 : 0); if (bu > 0) { const gr = octx.createLinearGradient(0, H, 0, H - 900 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.55 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); }
    if (!CLEAN) {
      const pa = prog(t, 0.3, 0.6); pill(clock(t), 180, false, pa, 1 + 0.15 * pulse(t, D1, 0.35), 250);
      const caps = [[0.4, 8.6, 'RUN. THE CHEETAH IS COMING.', '#fff'], [8.8, 13.3, 'ADRENALINE RAN OUT.', '#ffb45a'], [13.6, 18.1, 'EGO LOOKED BACK.', '#d3a6ff'], [18.4, 21.0, 'MOTIVATION FADED.', '#8fcaff'], [21.2, 22.75, 'NOBODY OUTRUNS IT...', '#ff2a3d']];
      for (const [a, b, s, c] of caps) text(s, W / 2, 268, 36, 800, c, 4, prog(t, a, a + 0.25) * (1 - prog(t, b - 0.25, b)), 'center', c === '#ff2a3d' ? 'rgba(255,42,61,.8)' : null);
      if (!TT) text('DISCIPLINE > MOTIVATION', W / 2, 1870, 24, 800, 'rgba(255,255,255,.28)', 8, prog(t, 0.5, 1), 'center');
    }
    overlay('#fff', 0.35 * pulse(t, D1, 0.25));
  }
  if (t >= D2 && t < 27) {
    renderHero(t);
    if (!CLEAN) {
      const hy = TT ? 230 : 190;
      pill('DISCIPLINE', hy, true, prog(t, D2 + 0.1, D2 + 0.3), lerp(1.4, 1, easeOut(prog(t, D2 + 0.1, D2 + 0.45))), 440);
      text("DOESN'T SPRINT. DOESN'T STOP.", W / 2, hy + 95, 30, 800, 'rgba(255,255,255,.85)', 5, prog(t, D2 + 0.4, D2 + 0.7));
      bigCaption([['THE CHEETAH', '#fff', 92], ['GAVE UP.', RED, 100]], 25.0, 26.95, t, 520);
      text("A cheetah can only sprint ~30 seconds.", W / 2, 1400, 40, 700, 'rgba(255,255,255,.9)', 1, prog(t, 25.4, 25.7) * (1 - prog(t, 26.7, 26.95)));
    }
    overlay('#fff', 0.8 * pulse(t, D2, 0.3));
  }
  if (t >= 27) { overlay('#000', 1); const a1 = easeOut(prog(t, 27.1, 27.5));
    text('Ego. Motivation. Adrenaline.', W / 2, 800 - 20 * (1 - a1), 56, 700, '#f2f2f2', 1, a1);
    text('They all sprint.', W / 2, 880 - 20 * (1 - a1), 56, 700, '#9a9ca2', 1, prog(t, 27.4, 27.7));
    const a2 = prog(t, 27.9, 28.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, 27.9, 28.25))); octx.save(); octx.translate(W / 2, 1040); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 100px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, 27.9, 0.6); octx.fillStyle = '#ff2a3d'; octx.fillText('DISCIPLINE', 1, 0); octx.fillText('KEEPS RUNNING.', 1, 112); octx.restore(); }
    overlay('#ff2a3d', 0.2 * pulse(t, 27.9, 0.3)); overlay('#000', prog(t, 29.2, 30)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - 27) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
