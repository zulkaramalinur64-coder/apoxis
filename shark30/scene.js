// ================= WHO ESCAPES THE SHARK? — Ego / Adrenaline / Motivation vs Discipline, 30 s =================
const D1 = 5, D2 = 23;
const HEAD_H = 300, PH = 500, GAP = 10;
const panelY = i => HEAD_H + i * (PH + GAP);
const V = 1.6; // cruise swim speed (m/s)

// speed profile v(t) of the swimmer, gap(t) = swimmer pelvis x - shark centre x, outT = taken
const PANELS = [
  { name: 'EGO', sub: 'Swims to be seen.', col: '#b46bff', hex: 0xa05cff, glow: 'rgba(180,110,255,0.65)', x0: 0, outT: 8.75, stamp: 'EATEN',
    sky: ['#2a1650', '#c86fd8', '#ffd2f0'], water: 0x3a2a7a, deep: [40, 20, 80],
    v: t => t < 6.4 ? V : V * (1 - prog(t, 6.4, 6.9)), gap: t => t < 6.6 ? 2.9 : lerp(2.9, 1.35, ease(prog(t, 6.6, 8.45))) },
  { name: 'ADRENALINE', sub: 'Fast. Then empty.', col: '#ff9a1f', hex: 0xff8a10, glow: 'rgba(255,160,40,0.7)', x0: 2000, outT: 13.55, stamp: 'EATEN',
    sky: ['#3a1206', '#e0621c', '#ffd88a'], water: 0x1d4a6a, deep: [20, 40, 70],
    v: t => t < D1 ? V : t < 9 ? 2.7 : t < 10.8 ? lerp(2.7, 1.3, prog(t, 9, 10.8)) : 1.3 * (1 - prog(t, 10.8, 11.2)),
    gap: t => t < D1 ? 2.9 : t < 9 ? lerp(2.9, 4.0, ease(prog(t, D1, 9))) : t < 11.2 ? 4.0 : lerp(4.0, 1.35, ease(prog(t, 11.2, 13.2))) },
  { name: 'MOTIVATION', sub: 'Swims while it feels good.', col: '#3aa8ff', hex: 0x2a9bff, glow: 'rgba(70,170,255,0.65)', x0: 4000, outT: 18.35, stamp: 'EATEN',
    sky: ['#0c1d45', '#3f7fd0', '#cfe8ff'], water: 0x1a5a8a, deep: [10, 40, 80],
    v: t => t < 13 ? V : t < 15.2 ? lerp(V, 0.7, prog(t, 13, 15.2)) : 0, gap: t => t < 15.2 ? 2.9 + 0.2 * Math.sin(t * 0.9) * prog(t, D1, 7) : lerp(2.9 + 0.2 * Math.sin(15.2 * 0.9), 1.35, ease(prog(t, 15.4, 18.05))) },
];
const HERO = { name: 'DISCIPLINE', col: '#ff2a3d', hex: 0xff2a3d, glow: 'rgba(255,55,70,0.7)', x0: 6000, outT: 99, sky: ['#14040a', '#a3142a', '#ff9a6a'], water: 0x2a1a3a, deep: [45, 8, 20],
  v: t => t < 24.8 ? V : 0, gap: t => 2.3 };
const ALL = [...PANELS, HERO];
const [EGO, ADR, MOT] = PANELS;

// ---------- tracks ----------
const DT = 1 / 240, NS = Math.ceil(31 / DT);
ALL.forEach(P => { P.rx = new Float32Array(NS); P.ph = new Float32Array(NS); let x = P.x0 + 3, ph = 0;
  for (let k = 0; k < NS; k++) { const t = k * DT, v = P.v(t); x += v * DT; ph += (0.6 + 0.9 * v / V) * DT * 2.2; P.rx[k] = x; P.ph[k] = ph; } });
const at = (arr, t) => { const f = clamp(t, 0, 30.9) / DT, i = Math.floor(f), u = f - i; return lerp(arr[i], arr[Math.min(NS - 1, i + 1)], u); };
HERO.boat = at(HERO.rx, 24.8) + 0.3;

// ---------- sea strips ----------
const wy = (x, z, t) => 0.06 * Math.sin(0.9 * x + 1.3 * t) + 0.04 * Math.sin(1.7 * x - 0.6 * z + 2.1 * t) + 0.03 * Math.sin(0.5 * z + 1.1 * t);
const hemi = new THREE.HemisphereLight(0xffe2c0, 0x14283a, 0.8); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffc890, 2.4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -8, right: 8, top: 6, bottom: -6, near: 0.5, far: 60 }); key.shadow.bias = -0.0006; scene.add(key, key.target);
const rim = new THREE.PointLight(0xffffff, 5, 7, 1.5); scene.add(rim);
function skyTex(c) { return canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c[0]); gr.addColorStop(0.5, c[1]); gr.addColorStop(0.62, c[2]); gr.addColorStop(1, c[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const sx = w * 0.7, sy = h * 0.58; const sg = g.createRadialGradient(sx, sy, 0, sx, sy, 150); sg.addColorStop(0, 'rgba(255,250,230,1)'); sg.addColorStop(0.15, 'rgba(255,240,200,.8)'); sg.addColorStop(1, 'rgba(255,220,180,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff8e8'; g.beginPath(); g.arc(sx, sy, 22, 0, 7); g.fill();
  for (let i = 0; i < 7; i++) { g.globalAlpha = 0.25; g.fillStyle = c[2]; g.beginPath(); g.ellipse(Math.random() * w, h * (0.15 + Math.random() * 0.3), 60 + Math.random() * 60, 8 + Math.random() * 6, 0, 0, 7); g.fill(); } g.globalAlpha = 1; }); }
function makeStrip(P, idx) {
  const g = new THREE.Group(); scene.add(g); P.g = g; P.bg = skyTex(P.sky); P.fogC = new THREE.Color(P.sky[1]).lerp(new THREE.Color(P.sky[2]), 0.4);
  const geo = new THREE.PlaneGeometry(90, 70, 150, 50); geo.rotateX(-Math.PI / 2);
  P.water = new THREE.Mesh(geo, std(P.water, 0.22, 0.1, { flatShading: true })); P.water.receiveShadow = true; g.add(P.water); P.wbase = geo.attributes.position.array.slice();
  const hillM = std(new THREE.Color(P.sky[0]).lerp(new THREE.Color('#10202a'), 0.5).getHex(), 1, 0, { flatShading: true });
  for (let i = 0; i < 12; i++) { const h = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), hillM); h.scale.set(14 + rnd(i + idx * 9) * 20, 3 + rnd(i + 31 + idx) * 5, 8); h.position.set(P.x0 - 40 + i * 30 + rnd(i + 5) * 10, -0.5, -80 - rnd(i + 32) * 15); g.add(h); }
}
ALL.forEach(makeStrip);
function updWater(P, cx, t) { P.water.position.set(cx, 0, -25); const a = P.water.geometry.attributes.position, b = P.wbase;
  for (let i = 0; i < a.count; i++) { const x = b[i * 3] + cx, z = b[i * 3 + 2] - 25; a.array[i * 3 + 1] = wy(x, z, t); } a.needsUpdate = true; P.water.geometry.computeVertexNormals(); }

// the boat (DISCIPLINE's way out)
const boat = new THREE.Group(); HERO.g.add(boat);
{ const wM = std(0xf2f2f0, 0.5), rM = std(0xc81e30, 0.5), dM = std(0x2a2c30, 0.5, 0.5), gM = std(0x203448, 0.1, 0.8, { emissive: 0x0a1a28 });
  box(4.6, 0.95, 1.9, wM, 2.3, 0.35, 0, boat); box(4.62, 0.14, 1.92, rM, 2.3, 0.05, 0, boat); box(4.62, 0.08, 1.92, dM, 2.3, 0.84, 0, boat);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.4, 4), wM); bow.rotation.z = -Math.PI / 2; bow.rotation.x = Math.PI / 4; bow.scale.set(1, 1, 0.7); bow.position.set(5.3, 0.4, 0); boat.add(bow);
  box(1.7, 0.95, 1.4, wM, 3.0, 1.35, 0, boat); box(1.72, 0.3, 1.42, gM, 3.0, 1.55, 0, boat); box(1.9, 0.06, 1.6, dM, 3.0, 1.85, 0, boat);
  for (let i = 0; i < 6; i++) box(0.04, 0.45, 0.04, dM, 0.15 + i * 0.6, 1.08, 0.9, boat); box(3.2, 0.04, 0.04, dM, 1.65, 1.3, 0.9, boat);
  const mast = box(0.06, 1.3, 0.06, dM, 3.4, 2.4, 0, boat); const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff2a3d })); lamp.position.set(3.4, 3.08, 0); boat.add(lamp);
  boat.position.set(HERO.boat, 0, -0.35); }

// ---------- swimmers ----------
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.12); });
HERO.ch = makeChar(true); setBulk(HERO.ch, 0.35);
function crawl(ph, k = 1) { const a = Math.PI - ph * 2.2; const f = Math.sin(ph * 6) * 0.25 * k;
  return { lean: 0, head: -0.35 + 0.15 * Math.sin(ph * 2.2), L: [f, -0.15, 0.06], R: [-f, -0.15, 0.06],
    aL: [a, 0.12, 0.35 * Math.max(0, Math.sin(a)), 0], aR: [a + Math.PI, 0.12, 0.35 * Math.max(0, Math.sin(a + Math.PI)), 0] }; }
const TREAD = (t, k = 1) => ({ lean: 0.05, head: -0.05, L: [0.5 + 0.4 * Math.sin(t * 5), -0.8 - 0.4 * Math.sin(t * 5), 0.1], R: [0.5 - 0.4 * Math.sin(t * 5), -0.8 + 0.4 * Math.sin(t * 5), 0.1],
  aL: [0.6 + 0.3 * Math.sin(t * 4) * k, 0.9, 0.3, 0], aR: [0.6 - 0.3 * Math.sin(t * 4) * k, 0.9, 0.3, 0] });
const SELFIE = (t) => ({ ...TREAD(t, 0.5), head: -0.35, aR: [2.3, 0.35, 0.6, 0], aL: [0.6, 1.2, 0.2, 0] });
const CRAMP = (t) => ({ lean: 0.55, head: 0.2, L: [1.4, -2.2, 0.1], R: [0.2 + 0.5 * Math.sin(t * 12), -0.3, 0.1], aL: [1.2, 0.2, 0.6, 0], aR: [2.6 + 0.4 * Math.sin(t * 14), 0.6, 0.2, 0] });
const BUOY = (t) => ({ ...TREAD(t, 0.2), lean: 0.15, head: 0.35, aL: [1.4, 0.5, 1.2, 0], aR: [1.4, 0.5, 1.2, 0] });
const CLIMB = (t) => { const s = Math.sin(t * 7); return { lean: 0.1, head: -0.2, L: [0.9 + 0.5 * s, -1.4 - 0.5 * s, 0.08], R: [0.9 - 0.5 * s, -1.4 + 0.5 * s, 0.08], aL: [2.7 + 0.3 * s, 0.15, 0.3, 0], aR: [2.7 - 0.3 * s, 0.15, 0.3, 0] }; };
function swimAt(ch, x, y, pose) { applyPose(ch, pose); orient(ch, [0, -1, 0], [1, 0.12, 0]); pelvisAt(ch, [x, y, 0]); }
function upAt(ch, x, y, pose, fwd = [1, 0, 0]) { applyPose(ch, pose); orient(ch, fwd); pelvisAt(ch, [x, y, 0]); }
function placeSwimmer(P, t) {
  const ch = P.ch; ch.tag = null; ch.grey = 0; ch.root.visible = true; ch.phoneOn = false; P.say = null; P.hidden = false;
  const x = at(P.rx, t), ph = at(P.ph, t), bob = 0.03 * Math.sin(t * 2.3 + P.x0);
  if (P === HERO) {
    if (t < 24.8) { swimAt(ch, x, -0.05 + bob, crawl(ph)); return; }
    const u = prog(t, 24.8, 25.75); const B = HERO.boat;
    if (u < 1) { upAt(ch, lerp(x, B - 0.12, prog(t, 24.8, 25.0)), lerp(-0.45, 0.85 + 0.47, ease(u)), CLIMB(t)); return; }
    const v = prog(t, 25.75, 26.05); upAt(ch, lerp(B - 0.12, B + 0.45, ease(v)), lerp(1.32, 0.85 + 0.49, v), mixPose(CLIMB(t), breathe(VICTORY, t), ease(prog(t, 25.9, 26.3))), [lerp(1, -0.3, prog(t, 26.0, 26.4)), 0, lerp(0, 1, prog(t, 26.0, 26.4))]); return; }
  const out = P.outT, d = t - out;
  if (t > out + 0.35) { P.hidden = true; ch.root.visible = false; return; }
  let pose, upright = false, y = -0.05 + bob;
  if (P === EGO) { if (t > 6.5) { upright = true; pose = mixPose(TREAD(t), SELFIE(t), ease(prog(t, 6.6, 7.0))); ch.phoneOn = t > 6.8; y = -0.45 + bob; if (t > 6.9 && t < out) P.say = ['#SELFIE', '#e3c6ff', prog(t, 6.9, 7.05)]; } }
  if (P === ADR) { if (t > 10.9) { upright = true; pose = CRAMP(t); y = -0.45 + bob + 0.05 * Math.sin(t * 13); if (t < out) P.say = ['CRAMP!', '#ffcf8a', prog(t, 11.0, 11.15)]; } }
  if (P === MOT) { if (t > 15.0) { upright = true; pose = mixPose(TREAD(t), BUOY(t), ease(prog(t, 15.0, 15.4))); y = -0.38 + bob; if (t > 15.6 && t < out) P.say = ['JUST A MINUTE...', '#bfe2ff', prog(t, 15.6, 15.8)]; } }
  if (d > 0) { y -= 1.2 * ease(d / 0.35); pose = { ...(pose || TREAD(t)), aL: [2.6, 0.5, 0.2, 0], aR: [2.4, 0.6, 0.2, 0] }; upright = true; }
  if (upright) upAt(ch, x, y, pose); else swimAt(ch, x, y, crawl(ph, t < 13 ? 1 : 0.7));
}

// ---------- the shark (2D, drawn from projected points) ----------
function sharkState(P, t) {
  const rx = at(P.rx, t); let x = rx - P.gap(Math.min(t, P.outT)), y = -0.55 + 0.04 * Math.sin(t * 1.7 + P.x0), pitch = 0.03 * Math.sin(t * 1.3), open = 0.15 + 0.1 * Math.sin(t * 2);
  if (P === HERO) { x = rx - 2.3; const B = HERO.boat;
    if (t > 25.2) { const u = prog(t, 25.2, 25.6); x = lerp(at(HERO.rx, 25.2) - 2.3, B - 1.25, ease(u)); y = lerp(-0.55, -0.12, Math.sin(Math.PI / 2 * u)); pitch = 0.45 * Math.sin(Math.PI * u); open = 1 - prog(t, 25.6, 25.7);
      if (t > 25.6) { const w = prog(t, 25.6, 27); x = B - 1.25 - 0.35 * ease(prog(t, 25.6, 25.9)) - 1.5 * ease(prog(t, 26.0, 27)); y = lerp(-0.12, -0.9, ease(w)); pitch = -0.25 * Math.sin(Math.PI * prog(t, 25.6, 26.4)); open = 0.15; } }
    return { x, y, pitch, open, sway: t * 4 }; }
  const a0 = P.outT - 0.35;
  if (t > a0) { const u = prog(t, a0, P.outT); const xs = at(P.rx, a0) - P.gap(a0); x = lerp(xs, rx - 0.7, ease(u)); y = lerp(y, -0.2, Math.sin(Math.PI / 2 * u)); pitch = 0.5 * Math.sin(Math.PI / 2 * u); open = 1 - 0.8 * prog(t, P.outT, P.outT + 0.12);
    if (t > P.outT) { const w = prog(t, P.outT, P.outT + 0.8); y = lerp(-0.2, -1.0, ease(w)); pitch = lerp(0.5, -0.3, ease(w)); x = rx - 0.7 + 0.6 * w; }
    if (t > P.outT + 0.8) { const w = prog(t, P.outT + 0.8, P.outT + 4); y = -1.0 + 0.4 * ease(w); pitch = -0.05; x = rx - 0.1 + 2.4 * w; } }
  return { x, y, pitch, open, sway: t * 4 };
}
const SH_TOP = [[1.12, 0.0], [1.0, 0.12], [0.75, 0.2], [0.3, 0.26], [-0.2, 0.24], [-0.6, 0.15], [-0.92, 0.05]];
const SH_BOT = [[-0.92, -0.04], [-0.6, -0.1], [-0.1, -0.2], [0.45, -0.19], [0.85, -0.1]];
function drawShark(S, z, grey) {
  const c = Math.cos(S.pitch), s = Math.sin(S.pitch); const sw = Math.sin(S.sway);
  const W2 = (lx, ly) => { const ty = ly + (lx < -0.3 ? 0.06 * sw * (-(lx + 0.3) / 0.9) : 0); const q = scrW(S.x + lx * c - ty * s, S.y + lx * s + ty * c, z); return [q.x, q.y]; };
  const pc = scrW(S.x, S.y, z); const k = HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * Math.max(0.3, pc.w.distanceTo(camera.position))); const ol = Math.max(3, 0.022 * k);
  const top = grey ? '#7a7e86' : '#5d7184', belly = grey ? '#c4c6ca' : '#eef2f4';
  const mo = S.open; const jaw = [[0.95, -0.06], [0.6, -0.12 - 0.12 * mo], [0.95, -0.1 - 0.22 * mo]];
  const body = [...SH_TOP.map(p => W2(...p)), ...SH_BOT.map(p => W2(...p)), W2(0.85 - 0.05 * mo, -0.1 - 0.2 * mo), W2(1.0, -0.06)];
  const dors = [W2(0.15, 0.24), W2(-0.12, 0.74), W2(-0.38, 0.2)], pect = [W2(0.42, -0.15), W2(0.05, -0.52), W2(0.18, -0.16)];
  const tail = [W2(-0.9, 0.05), W2(-1.32, 0.52), W2(-1.12, 0.0), W2(-1.28, -0.32), W2(-0.9, -0.04)];
  octx.save(); octx.lineJoin = 'round'; octx.lineCap = 'round';
  for (const pass of [0, 1]) for (const [pts, col] of [[tail, top], [pect, top], [dors, top], [body, top]]) { poly(pts); if (!pass) { octx.strokeStyle = DARK; octx.lineWidth = ol * 2; octx.stroke(); } else { octx.fillStyle = col; octx.fill(); } }
  // belly
  octx.save(); poly(body); octx.clip(); octx.fillStyle = belly; poly([W2(1.1, -0.02), W2(0.6, -0.04), W2(0, -0.06), W2(-0.7, -0.02), W2(-0.95, -0.2), W2(0, -0.4), W2(1.2, -0.4)]); octx.fill(); octx.restore();
  // mouth
  if (mo > 0.05) { octx.fillStyle = '#5a1018'; poly(jaw); octx.fill(); octx.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { const f = 0.62 + i * 0.07; const a = W2(f, -0.12 - 0.02 * mo), b = W2(f + 0.035, -0.12 - 0.07 * mo - 0.0), cc = W2(f + 0.07, -0.12 - 0.02 * mo); poly([a, b, cc]); octx.fill(); }
    for (let i = 0; i < 4; i++) { const f = 0.66 + i * 0.07; const a = W2(f, -0.1 - 0.2 * mo), b = W2(f + 0.035, -0.06 - 0.2 * mo + 0.06), cc = W2(f + 0.07, -0.1 - 0.2 * mo); poly([a, b, cc]); octx.fill(); } }
  else { octx.strokeStyle = DARK; octx.lineWidth = ol; octx.beginPath(); octx.moveTo(...W2(0.98, -0.07)); octx.quadraticCurveTo(...W2(0.8, -0.13), ...W2(0.62, -0.1)); octx.stroke(); }
  // gills, eye
  octx.strokeStyle = 'rgba(10,12,16,.6)'; octx.lineWidth = ol * 0.7; for (let i = 0; i < 3; i++) { octx.beginPath(); octx.moveTo(...W2(0.5 - i * 0.06, 0.08)); octx.lineTo(...W2(0.47 - i * 0.06, -0.08)); octx.stroke(); }
  const e = W2(0.82, 0.07); octx.fillStyle = DARK; octx.beginPath(); octx.arc(e[0], e[1], 0.035 * k, 0, 7); octx.fill(); octx.fillStyle = '#fff'; octx.beginPath(); octx.arc(e[0] + 0.01 * k, e[1] - 0.01 * k, 0.01 * k, 0, 7); octx.fill();
  octx.restore();
}

// ---------- water fx ----------
function waterline(P, t, x0, x1) { const pts = []; for (let i = 0; i <= 40; i++) { const x = lerp(x0, x1, i / 40); const q = scrW(x, wy(x, 0, t), 0); pts.push([q.x, q.y]); } return pts; }
function underwater(P, t, x0, x1, y1, red = 0) { const pts = waterline(P, t, x0, x1); const top = Math.min(...pts.map(p => p[1]));
  octx.save(); octx.beginPath(); octx.moveTo(pts[0][0], pts[0][1]); for (const p of pts) octx.lineTo(...p); octx.lineTo(pts[pts.length - 1][0], y1); octx.lineTo(pts[0][0], y1); octx.closePath();
  const d = P.deep; const gr = octx.createLinearGradient(0, top, 0, y1); gr.addColorStop(0, `rgba(${d[0] + 30},${d[1] + 70},${d[2] + 90},0.42)`); gr.addColorStop(1, `rgba(${d[0]},${d[1]},${d[2]},0.88)`); octx.fillStyle = gr; octx.fill();
  if (red > 0) { octx.clip(); octx.fillStyle = `rgba(160,10,25,${0.35 * red})`; octx.fillRect(0, top, W, y1 - top); }
  octx.restore();
  // light rays
  octx.save(); octx.beginPath(); octx.moveTo(pts[0][0], pts[0][1]); for (const p of pts) octx.lineTo(...p); octx.lineTo(pts[pts.length - 1][0], y1); octx.lineTo(pts[0][0], y1); octx.closePath(); octx.clip();
  octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const x = ((i * 0.19 + t * 0.02) % 1.2 - 0.1) * W; octx.globalAlpha = 0.05 + 0.03 * Math.sin(t + i); octx.fillStyle = '#9fd8ff'; octx.beginPath(); octx.moveTo(x, top); octx.lineTo(x + 60, top); octx.lineTo(x - 80, y1); octx.lineTo(x - 200, y1); octx.closePath(); octx.fill(); }
  octx.restore();
  octx.save(); octx.strokeStyle = 'rgba(255,255,255,.55)'; octx.lineWidth = 3; octx.beginPath(); octx.moveTo(...pts[0]); for (const p of pts) octx.lineTo(...p); octx.stroke(); octx.restore(); }
function splash(x, t, t0, size = 1, dur = 0.8) { const d = t - t0; if (d < 0 || d > dur) return; const q0 = scrW(x, 0, 0); const k = HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * q0.w.distanceTo(camera.position));
  octx.save(); for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + (rnd(i + t0 * 7) - 0.5) * 2.2, v = (1.5 + 2.5 * rnd(i + 3 + t0)) * size; const px = x + Math.cos(a) * v * d * 0.6, py = Math.sin(-a) * v * d - 4.9 * d * d; if (py < -0.05) continue;
    const q = scrW(px, py, 0); octx.globalAlpha = 0.9 * (1 - d / dur); octx.fillStyle = '#eaf6ff'; octx.strokeStyle = 'rgba(10,12,16,.5)'; octx.lineWidth = 2; octx.beginPath(); octx.arc(q.x, q.y, (0.03 + 0.03 * rnd(i + 9)) * k * size, 0, 7); octx.fill(); octx.stroke(); } octx.restore(); }
function strokeSplash(P, t) { if (P.hidden) return; const ch = P.ch; for (const s of ['L', 'R']) { const h = new THREE.Vector3(); ch.arms[s].hand.getWorldPosition(h); if (Math.abs(h.y) < 0.12 && h.x > at(P.rx, t) + 0.3) { const q = scrW(h.x, 0.02, 0); octx.save(); octx.globalAlpha = 0.7; octx.fillStyle = '#eaf6ff';
  for (let i = 0; i < 5; i++) { octx.beginPath(); octx.arc(q.x + (rnd(i + Math.floor(t * 10)) - 0.5) * 40, q.y - rnd(i + 3 + Math.floor(t * 10)) * 30, 3 + 4 * rnd(i + 5), 0, 7); octx.fill(); } octx.restore(); } } }
function bubbles(x, y, t, n = 8, seed = 0, a = 0.7) { octx.save(); for (let i = 0; i < n; i++) { const ph = (t * (0.5 + rnd(i + seed) * 0.5) + rnd(i + seed + 7)) % 1; const py = y + ph * (-y) * 0.95; if (py > -0.03) continue; const q = scrW(x + (rnd(i + seed + 3) - 0.5) * 0.6 + 0.1 * Math.sin(ph * 9), py, 0.05);
  octx.globalAlpha = a * (1 - ph * 0.5); octx.strokeStyle = 'rgba(230,248,255,.85)'; octx.lineWidth = 2.5; octx.beginPath(); octx.arc(q.x, q.y, 3 + 6 * rnd(i + seed + 11), 0, 7); octx.stroke(); } octx.restore(); }
function floater(x, t, kind) { const y = wy(x, 0, t) + 0.02; const q = scrW(x, y, 0.1); const k = HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * q.w.distanceTo(camera.position));
  octx.save(); octx.translate(q.x, q.y); octx.rotate(0.2 * Math.sin(t * 2)); octx.strokeStyle = DARK; octx.lineWidth = 3;
  if (kind === 'phone') { octx.fillStyle = '#1a1c22'; octx.beginPath(); octx.roundRect(-0.07 * k, -0.02 * k, 0.14 * k, 0.04 * k, 4); octx.fill(); octx.stroke(); }
  else { const r = 0.2 * k; for (let i = 0; i < 8; i++) { octx.fillStyle = i % 2 ? '#fff' : '#ff5a1f'; octx.beginPath(); octx.ellipse(0, 0, r, r * 0.32, 0, i * Math.PI / 4, (i + 1) * Math.PI / 4); octx.ellipse(0, 0, r * 0.55, r * 0.17, 0, (i + 1) * Math.PI / 4, i * Math.PI / 4, true); octx.fill(); }
    octx.beginPath(); octx.ellipse(0, 0, r, r * 0.32, 0, 0, 7); octx.stroke(); octx.beginPath(); octx.ellipse(0, 0, r * 0.55, r * 0.17, 0, 0, 7); octx.stroke(); }
  octx.restore(); }
function drawLadder(t) { const B = HERO.boat; const a = scrW(B - 0.12, 0.85, 0.2), b = scrW(B - 0.12, -0.7, 0.2); const k = HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * a.w.distanceTo(camera.position)); const w = 0.12 * k;
  octx.save(); octx.lineCap = 'round'; for (const pass of [0, 1]) { octx.strokeStyle = pass ? '#c8ccd2' : DARK; octx.lineWidth = pass ? 0.03 * k : 0.03 * k + 6; octx.beginPath(); for (const s of [-1, 1]) { octx.moveTo(a.x + s * w, a.y - 0.25 * k); octx.lineTo(b.x + s * w, b.y); } for (let i = 0; i < 6; i++) { const y = lerp(a.y, b.y, i / 6 + 0.05); octx.moveTo(a.x - w, y); octx.lineTo(a.x + w, y); } octx.stroke(); } octx.restore(); }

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
  if (out) { const sa = prog(t, P.outT + 0.45, P.outT + 0.65), ss = lerp(1.8, 1, easeOut(sa));
    octx.save(); octx.globalAlpha = sa; octx.translate(W - PADR - 120, y0 + 250); octx.rotate(-0.16); octx.scale(ss, ss);
    octx.strokeStyle = RED; octx.lineWidth = 6; octx.beginPath(); octx.roundRect(-125, -36, 250, 72, 10); octx.stroke();
    octx.font = `900 46px ${FONT}`; octx.letterSpacing = '6px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = RED; octx.fillText(P.stamp, 3, 3); octx.restore(); }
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
  text(P.say[0], q.x - 0.3 * k, q.y - 0.15 * k, 32, 900, P.say[1], 3, P.say[2], 'right', 'rgba(0,0,0,.9)'); }

// ---------- render ----------
function setWorld(P) { ALL.forEach(Q => { Q.g.visible = Q === P; Q.ch.root.visible = Q === P && !Q.hidden; });
  scene.background = P.bg; scene.fog.color.copy(P.fogC); scene.fog.density = 0.012; key.color.copy(new THREE.Color(P.sky[2])); hemi.color.copy(new THREE.Color(P.sky[2])).lerp(new THREE.Color('#ffffff'), 0.4); rim.color.setHex(P.hex); }
function renderPanel(i, P, t, offY, hh) {
  setWorld(P); const S = sharkState(P, t); const tt = Math.min(t, P.outT + 0.3); const mx = (at(P.rx, tt) + (at(P.rx, tt) - P.gap(tt))) / 2 + 0.05;
  updWater(P, mx, t); key.position.set(mx + 8, 6, -12); key.target.position.set(mx, 0, 0); key.intensity = 2.0; rim.intensity = 6; rim.position.set(at(P.rx, t), 1.0, 1.2);
  ensureSize(hh); camera.fov = 24; camera.updateProjectionMatrix(); const shk = 0.03 * pulse(t, D1, 0.3) + 0.08 * pulse(t, P.outT, 0.3); const kk = Math.floor(t * 60);
  camera.position.set(mx + (rnd(kk + i) - 0.5) * shk, 0.35 + (rnd(kk + i + 3) - 0.5) * shk, 6.3); camera.lookAt(mx, -0.2, 0);
  bloom.strength = 0.45; composer.render(); octx.drawImage(renderer.domElement, 0, offY, W, hh);
  octx.save(); octx.beginPath(); octx.rect(0, offY, W, hh); octx.clip(); HH = hh; OFFY = offY;
  drawShark(S, -0.2, false); drawSticks([P.ch], null, t);
  underwater(P, t, mx - 5, mx + 5, offY + hh, prog(t, P.outT, P.outT + 0.4) * (1 - prog(t, P.outT + 1.5, P.outT + 3.5)));
  if (!P.hidden) { strokeSplash(P, t); bubbles(at(P.rx, t) - 0.5, -0.4, t, 6, i * 13, 0.5); }
  bubbles(S.x + 1.0, S.y, t, 4, i * 7 + 50, 0.4);
  splash(at(P.rx, P.outT), t, P.outT - 0.05, 1.3, 1.0); if (t > P.outT) bubbles(at(P.rx, P.outT), -0.9, t, 14, 99, 0.8 * (1 - prog(t, P.outT + 2, P.outT + 4)));
  if (P === EGO && t > EGO.outT + 0.4) floater(at(P.rx, P.outT) + 0.4 + 0.1 * Math.sin(t), t, 'phone');
  if (P === MOT && t > 15.0) floater(at(P.rx, 15.2) + 0.25 + (t > MOT.outT ? 0.4 * prog(t, MOT.outT, MOT.outT + 3) : 0), t, 'ring');
  if (P === EGO && t > 7.3 && t < 7.45) overlay('#fff', 0.8, offY, hh);
  drawSay(P);
  const v = octx.createRadialGradient(W / 2, offY + hh / 2, hh * 0.25, W / 2, offY + hh / 2, Math.max(W, hh) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)'); octx.fillStyle = v; octx.fillRect(0, offY, W, hh);
  octx.restore();
}
function renderHero(t) {
  const P = HERO; setWorld(P); const S = sharkState(P, t); const rx = at(P.rx, t); const B = HERO.boat;
  const m0 = rx - 1.0, m1 = B - 0.5; const u = ease(prog(t, 24.3, 25.2)); const m = lerp(m0, m1, u);
  updWater(P, m, t); boat.position.y = 0.04 * Math.sin(t * 1.6) - 0.06 * pulse(t, 25.6, 0.4) * Math.sin((t - 25.6) * 20); boat.rotation.z = 0.015 * Math.sin(t * 1.3) + 0.04 * pulse(t, 25.6, 0.5) * Math.sin((t - 25.6) * 14);
  key.position.set(m + 8, 6, -12); key.target.position.set(m, 0, 0); key.intensity = 2.0; rim.intensity = 10; rim.position.set(rx - 0.5, 1.2, 1.3);
  ensureSize(H); camera.fov = 46; camera.updateProjectionMatrix(); const shk = 0.06 * pulse(t, D2, 0.4) + 0.08 * pulse(t, 25.6, 0.3); const kk = Math.floor(t * 60);
  const ly = lerp(0.1, 0.6, u); camera.position.set(m + (rnd(kk) - 0.5) * shk, ly + 0.4 + (rnd(kk + 3) - 0.5) * shk, lerp(8.6, 7.6, u)); camera.lookAt(m, ly, 0);
  bloom.strength = 0.7; composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); HH = H; OFFY = 0;
  P.ch.glowK = 0.75; drawShark(S, -0.25, false); drawLadder(t); drawSticks([P.ch], null, t);
  underwater(P, t, m - 6, m + 6, H, 0);
  if (t < 24.8) strokeSplash(P, t); bubbles(rx - 0.5, -0.5, t, 8, 3, 0.5); bubbles(S.x + 1.0, S.y, t, 5, 21, 0.4);
  splash(B - 0.15, t, 25.58, 1.6, 1.0); splash(at(P.rx, 24.8), t, 24.85, 0.6, 0.6);
  octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 24; i++) { const ph = (t * (0.3 + rnd(i) * 0.4) + rnd(i + 9)) % 1; const x = rnd(i + 3) * W, y = H * 0.85 - ph * H * 0.6;
    octx.globalAlpha = Math.sin(ph * Math.PI) * 0.5; octx.fillStyle = RED; octx.shadowColor = RED; octx.shadowBlur = 12; octx.beginPath(); octx.arc(x, y, 2.5 + 2.5 * rnd(i + 5), 0, 7); octx.fill(); } octx.restore();
  const v = octx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
}
const clock = t => `0:${String(Math.floor(Math.min(t, 59))).padStart(2, '0')}`;

window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  ALL.forEach(P => placeSwimmer(P, t));
  if (t < D2) {
    const hg = octx.createLinearGradient(0, 0, 0, HEAD_H); hg.addColorStop(0, '#000'); hg.addColorStop(1, '#070b12'); octx.fillStyle = hg; octx.fillRect(0, 0, W, HEAD_H);
    PANELS.forEach((P, i) => { const ap = easeOut(prog(t, i * 0.12, 0.4 + i * 0.12)); if (ap <= 0) return; octx.save(); octx.translate(lerp(W, 0, ap), 0); renderPanel(i, P, t, panelY(i), PH); octx.restore(); });
    PANELS.forEach((P, i) => { const ap = prog(t, 0.2 + i * 0.12, 0.55 + i * 0.12); if (ap > 0 && !CLEAN) panelFrame(i, P, t, ap); });
    PANELS.forEach((P, i) => overlay(RED, 0.5 * pulse(t, P.outT, 0.2), panelY(i), PH));
    const bu = prog(t, 21.0, 22.78) * (t < 22.78 ? 1 : 0); if (bu > 0) { const gr = octx.createLinearGradient(0, H, 0, H - 900 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.55 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); }
    if (!CLEAN) { pill(clock(t), 180, null, prog(t, 0.3, 0.6), 1 + 0.15 * pulse(t, D1, 0.35), 250);
      const caps = [[0.4, 6.4, 'SWIM. THE SHARK IS COMING.', '#fff'], [6.6, 8.6, 'EGO STOPPED FOR A PHOTO.', '#d3a6ff'], [9.0, 10.8, 'EGO WANTED LIKES.', '#d3a6ff'], [11.0, 13.4, 'ADRENALINE: CRAMP.', '#ffb45a'], [13.7, 15.4, 'ADRENALINE BURNED OUT.', '#ffb45a'],
        [15.6, 18.2, 'MOTIVATION TOOK A BREAK.', '#8fcaff'], [18.5, 21.0, 'THE BREAK WAS FOREVER.', '#8fcaff'], [21.2, 22.75, 'NOBODY MAKES IT...', RED]];
      for (const [a, b, s, c] of caps) text(s, W / 2, 268, 36, 800, c, 4, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b)), 'center', c === RED ? 'rgba(255,42,61,.8)' : null);
      if (!TT) text('DISCIPLINE > MOTIVATION', W / 2, 1870, 24, 800, 'rgba(255,255,255,.28)', 8, prog(t, 0.5, 1), 'center'); }
    overlay('#fff', 0.35 * pulse(t, D1, 0.25));
  }
  if (t >= D2 && t < 27) {
    renderHero(t);
    if (!CLEAN) { const hy = TT ? 230 : 190;
      pill('DISCIPLINE', hy, true, prog(t, D2 + 0.1, D2 + 0.3), lerp(1.4, 1, easeOut(prog(t, D2 + 0.1, D2 + 0.45))), 440);
      text('SAME STROKE. EVERY STROKE.', W / 2, hy + 95, 30, 800, 'rgba(255,255,255,.85)', 5, prog(t, D2 + 0.4, D2 + 0.7));
      bigCaption([['SLOW.', '#fff', 100]], 23.5, 24.3, t, 560); bigCaption([['STEADY.', '#fff', 100]], 24.35, 25.15, t, 560); bigCaption([['ALIVE.', RED, 130]], 25.7, 26.95, t, 1230); }
    overlay('#fff', 0.8 * pulse(t, D2, 0.3));
  }
  if (t >= 27) { overlay('#000', 1); const a1 = easeOut(prog(t, 27.1, 27.5));
    text('Ego stopped for a photo.', W / 2, 720 - 20 * (1 - a1), 52, 700, '#f2f2f2', 1, a1);
    text('Adrenaline burned out.', W / 2, 795 - 20 * (1 - a1), 52, 700, '#c4c6cc', 1, prog(t, 27.3, 27.6));
    text('Motivation took a break.', W / 2, 870 - 20 * (1 - a1), 52, 700, '#9a9ca2', 1, prog(t, 27.5, 27.8));
    const a2 = prog(t, 27.9, 28.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, 27.9, 28.25))); octx.save(); octx.translate(W / 2, 1040); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 100px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, 27.9, 0.6); octx.fillStyle = RED; octx.fillText('DISCIPLINE', 1, 0); octx.fillText('KEPT SWIMMING.', 1, 112); octx.restore(); }
    overlay(RED, 0.2 * pulse(t, 27.9, 0.3)); overlay('#000', prog(t, 29.2, 30)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - 27) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
