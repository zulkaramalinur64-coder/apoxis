// ================= PTERO CANYON — 3 hikers, a red canyon, a flock of pterodactyls. 40 s =================
const D1 = 5, D2 = 33;
// ---------- layout ----------
const RIV0 = 56, RIV1 = 71, WL = -0.5, CH0 = 75, CH1 = 95, GO = 104, WALLZ = -9;
const PIL = [[77.5, 0.0], [81, 0.3], [84.5, 0.1], [88, 0.4], [91.5, 0.2]];
const SLIT = new THREE.Vector3(110, 0.3, -4.2);
function gY(x, z = 0) {
  if (x > RIV0 && x < RIV1) return -2.6 * Math.pow(Math.sin(Math.PI * prog(x, RIV0, RIV1)), 0.5);
  if (x > CH0 && x < CH1) return -24;
  if (x > GO) return -30;
  return 0; }

// ---------- textures ----------
const skyT = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1e3c78'); gr.addColorStop(0.45, '#5a86c0'); gr.addColorStop(0.75, '#e8b888'); gr.addColorStop(1, '#f0a060'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const stoneT = TX(1024, 1024, (g, w, h) => { const cols = ['#b4583a', '#c86e44', '#a04a32', '#d88a58', '#8c4030', '#c0643e'];
  let y = 0; while (y < h) { const bh = 10 + Math.random() * 50; g.fillStyle = cols[Math.floor(Math.random() * cols.length)]; g.fillRect(0, y, w, bh + 1); y += bh; }
  for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '60,24,14' : '240,190,140'},${0.05 + Math.random() * 0.1})`; g.fillRect(Math.random() * w, Math.random() * h, 40 + Math.random() * 200, 3 + Math.random() * 8); }
  speck(g, w, h, 60000, 0.25); cracks(g, w, h, 60, 'rgba(50,20,10,.45)'); }, [1, 1]);
const sandT = TX(512, 512, (g, w, h) => { g.fillStyle = '#c87a50'; g.fillRect(0, 0, w, h); speck(g, w, h, 60000, 0.3); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '90,40,20' : '240,180,130'},.25)`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 4, 0, 7); g.fill(); } });
const skinT = TX(256, 256, (g, w, h) => { g.fillStyle = '#7a4a36'; g.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '40,20,12' : '160,110,80'},${0.2 + Math.random() * 0.3})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); } });

// ---------- terrain ----------
const groundM = std(0xffffff, 0.95, 0, { map: sandT, vertexColors: true, flatShading: true });
{ const xs = [], zs = []; for (let x = -40; x <= 140; x += 0.4) xs.push(x); for (let z = WALLZ + 0.3; z <= 12; z += 0.5) zs.push(z); for (let z = 15; z <= 60; z += 3) zs.push(z);
  const pos = [], col = [], uv = [], idx = []; const nz = zs.length;
  xs.forEach((x, i) => zs.forEach((z, j) => { const y = gY(x, z) + (gY(x) > -1 ? (rnd(i * 3.1 + j * 7.7) - 0.5) * 0.1 : 0); pos.push(x, y, z); uv.push(x / 5, z / 5);
    const deep = clamp(-y / 20); const c = [lerp(0.95, 0.35, deep), lerp(0.8, 0.28, deep), lerp(0.75, 0.3, deep)]; const k = 0.88 + 0.2 * rnd(i * 1.7 + j); col.push(c[0] * k, c[1] * k, c[2] * k); }));
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < nz - 1; j++) { const a = i * nz + j, b = a + nz; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, groundM); m.receiveShadow = true; scene.add(m); }
// far canyon wall
const stoneM = std(0xffffff, 0.9, 0, { map: stoneT, flatShading: true });
{ const g = new THREE.PlaneGeometry(200, 64, 220, 64); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.9 * Math.sin(x * 0.7 + y * 0.3) + 0.5 * Math.sin(x * 2.1 - y * 1.3) + (rnd(Math.floor(x * 2) * 3.3 + Math.floor(y * 2)) - 0.5) * 0.5 - (y > 20 ? (y - 20) * 0.3 : 0)); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, stoneM); m.position.set(50, -2, WALLZ - 0.6); m.receiveShadow = true; scene.add(m); stoneT.repeat.set(10, 3); }
// distant mesas
for (let i = 0; i < 14; i++) { const x = -30 + i * 13 + R(i) * 6, z = -40 - R(i + 1) * 30, h = 18 + R(i + 2) * 14; const m = at(new THREE.Mesh(new THREE.CylinderGeometry(6 + R(i + 3) * 6, 9 + R(i + 4) * 6, h, 7), stoneM), x, h / 2 - 4, z); m.rotation.y = R(i + 5) * 3; }
// boulders along the floor
{ const L = []; for (let i = 0; i < 70; i++) { const x = -20 + R(i + 300) * 125; const z = WALLZ + 1 + R(i + 301) * 3.5; if (x > RIV0 - 1 && x < RIV1 + 1 || x > CH0 - 1) continue; L.push([x, 0.2, z, R(i) * 3, R(i + 2), 0, 0.4 + R(i + 302) * 1.1, 0.7 + R(i + 303) * 0.5]); }
  for (let i = 0; i < 30; i++) { const x = -20 + R(i + 400) * 80; const z = -2.5 - R(i + 401) * 1.5; if (x < 8) continue; L.push([x, 0.1, z, R(i) * 3, 0, 0, 0.2 + R(i + 402) * 0.3, 0.6]); }
  instance(new THREE.DodecahedronGeometry(1, 0), std(0xa85a3a, 0.9, 0, { flatShading: true }), L, true); }
// river
const waterM = std(0x3a6a7a, 0.1, 0.3, { transparent: true, opacity: 0.88 });
{ const w = new THREE.Mesh(new THREE.PlaneGeometry(RIV1 - RIV0, 80), waterM); w.rotation.x = -Math.PI / 2; w.position.set((RIV0 + RIV1) / 2, WL, 25); scene.add(w); }
// swaying stone pillars over the chasm
const PILG = PIL.map(([x, h], k) => { const g = new THREE.Group(); g.position.set(x, -24, 0); scene.add(g); const H = 24 + h; const c = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.1, H, 7), stoneM); c.position.y = H / 2; c.castShadow = true; c.receiveShadow = true; g.add(c);
  const cap = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), stoneM); cap.scale.set(0.75, 0.22, 0.75); cap.position.y = H - 0.05; cap.castShadow = true; g.add(cap); return g; });
const HIT = 21.0;
const pTilt = (k, t) => 0.016 * Math.sin(t * 1.6 + k * 1.3) + (k === 2 ? 1.5 * Math.pow(prog(t, HIT + 0.05, 23.4), 2) + 0.03 * Math.sin(t * 30) * win(t, HIT, HIT + 0.6, 0.1) : 0);
const pTop = (k, t) => { const a = pTilt(k, t), H = 24 + PIL[k][1]; return [PIL[k][0] - Math.sin(a) * H, -24 + Math.cos(a) * H, 0]; };
// buttress with the crevice
{ const B = (x0, x1, y0, y1, z0, z1) => { const m = bx(x1 - x0, y1 - y0, z1 - z0, stoneM, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.castShadow = true; m.receiveShadow = true; return m; };
  B(105.6, 109.3, -30, 18, -9.4, -3); B(110.7, 118, -30, 18, -9.4, -3); B(109.3, 110.7, -30, 0.3, -9.4, -3); B(109.3, 110.7, 7.0, 18, -9.4, -3); bx(1.4, 6.7, 0.1, new THREE.MeshBasicMaterial({ color: 0x120604 }), 110, 3.65, -9.2, false);
  { const sm = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.8, depthWrite: false }); for (const x of [109.32, 110.68]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 6.7), sm); m.rotation.y = Math.PI / 2; m.position.set(x, 3.65, -6.2); scene.add(m); } }
  B(118, 140, -30, 4, -9, 12); }
// ledge to cross, gorge edge stones
for (let i = 0; i < 6; i++) at(new THREE.Mesh(new THREE.DodecahedronGeometry(0.35 + R(i + 50) * 0.3, 0), std(0xa85a3a, 0.9, 0, { flatShading: true })), GO - 0.8 - R(i + 51) * 2, 0.1, 3 + R(i + 52) * 5);

// ================= PTERODACTYLS =================
const skinM = std(0xffffff, 0.8, 0, { map: skinT, flatShading: true }), memM = std(0xa0583e, 0.85, 0, { side: THREE.DoubleSide, flatShading: true }), beakM = std(0xd8c8a0, 0.6, 0, { flatShading: true }), crestM = std(0xc03a28, 0.7, 0, { side: THREE.DoubleSide, flatShading: true }), clawK = std(0x141010, 0.4);
const tri = (pts, mat) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = true; return m; };
function makePtero(s) { const root = new THREE.Group(); scene.add(root); root.rotation.order = 'YZX'; root.scale.setScalar(s); const body = new THREE.Group(); root.add(body);
  const blob = (par, sx, sy, sz, x, y, z, mat) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = true; par.add(m); return m; };
  blob(body, 0.95, 0.32, 0.34, 0, 0, 0, skinM); blob(body, 0.4, 0.26, 0.28, 0.75, 0.08, 0, skinM);
  const neck = new THREE.Group(); neck.position.set(1.0, 0.12, 0); body.add(neck); blob(neck, 0.45, 0.13, 0.13, 0.35, 0.06, 0, skinM);
  const head = new THREE.Group(); head.position.set(0.8, 0.12, 0); neck.add(head); blob(head, 0.34, 0.2, 0.17, 0, 0, 0, skinM);
  const crest = tri([[-0.1, 0.12, 0], [-1.0, 0.45, 0], [-0.25, -0.02, 0]], crestM); head.add(crest);
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.13, 1.2, 6), beakM); bk.rotation.z = -Math.PI / 2; bk.position.set(0.85, 0.02, 0); head.add(bk);
  const jaw = new THREE.Group(); jaw.position.set(0.2, -0.06, 0); head.add(jaw); const jb = new THREE.Mesh(new THREE.ConeGeometry(0.09, 1.0, 5), beakM); jb.rotation.z = -Math.PI / 2; jb.position.set(0.55, -0.02, 0); jaw.add(jb);
  for (const z of [-1, 1]) { const e = blob(head, 0.06, 0.06, 0.03, 0.12, 0.07, z * 0.15, std(0xffd040, 0.3, 0, { emissive: 0x805000, emissiveIntensity: 0.7 })); }
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.9, 5), skinM); tail.rotation.z = Math.PI / 2; tail.position.set(-1.25, 0, 0); body.add(tail);
  const wings = []; for (const z of [-1, 1]) { const sh = new THREE.Group(); sh.position.set(0.45, 0.12, z * 0.28); body.add(sh);
    sh.add(tri([[0.25, 0, 0], [0.0, 0, z * 2.1], [-0.9, 0, z * 0.1]], memM)); const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.1, 5), skinM); arm.rotation.x = Math.PI / 2; arm.position.set(0.12, 0.02, z * 1.05); sh.add(arm);
    const el = new THREE.Group(); el.position.set(0.0, 0, z * 2.1); sh.add(el);
    el.add(tri([[0, 0, 0], [-0.4, 0, z * 3.0], [-1.0, 0, z * 0.0]], memM)); const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 3.0, 5), skinM); fin.rotation.x = Math.PI / 2; fin.rotation.y = z * 0.13; fin.position.set(-0.2, 0.02, z * 1.5); el.add(fin);
    wings.push({ z, sh, el }); }
  const legs = []; for (const z of [-1, 1]) { const g = new THREE.Group(); g.position.set(-0.4, -0.2, z * 0.2); body.add(g); const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.85, 5), skinM); lg.position.y = -0.42; g.add(lg);
    for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.26, 4), clawK); c.position.set(0.08, -0.86, (k - 1) * 0.07); c.rotation.z = -1.1; g.add(c); } const ft = new THREE.Object3D(); ft.position.y = -0.9; g.add(ft); legs.push({ g, ft }); }
  return { root, body, neck, head, jaw, wings, legs, s }; }
const PT = [makePtero(1.15), makePtero(1.05), makePtero(1.0), makePtero(0.85)];

// ---------- timeline helpers ----------
const V = 6.0, X0 = -1 + 1.1 * 3.2;
const walkX = t => -1 + 1.1 * Math.min(t, 3.2);
const runX = (t, off = 0, k = 1) => (t < 5.4 ? X0 + k * V * Math.pow(Math.max(0, t - 5), 2) / 0.8 : X0 + k * V * (t - 5.2)) + off;
const OFF = { A: [-1.1, -1.0], B: [-0.6, 1.0] };
const BX = runX(7.6, OFF.B[0] + 0.3, 0.95), AX = runX(10.6, OFF.A[0] - 0.2, 0.97), AZ = 4.6;
const TG = [12.55, 12.9, 16.3, 16.85, 17.9, 18.45];   // jump, grab, release, splash, reach bank, climbed out
const HOPS = [[18.95, 75.6, 0], [19.5, 0], [20.05, 1], [20.6, 2], [21.15, 3], [21.7, 4], [22.25, 95.8, 0]];
const TE = [23.5, 23.8];                              // reach edge, stand
const TJ = [33.0, 33.75, 34.65];                      // sprint, leap, land in crevice
const DUCKS = [28.4, 30.25];
// circle around the crevice
const circ = (t, ph, r, y, w = 0.75) => [106 + r * Math.cos(w * t + ph), y + 1.2 * Math.sin(t * 1.3 + ph), -1 + r * 0.7 * Math.sin(w * t + ph)];
const withCirc = (K, t0, ph, r, y, cut = []) => { const out = K.slice(); for (let t = t0; t < 41.5; t += 0.3) { if (cut.some(([a, b]) => t > a && t < b)) continue; out.push([t, ...circ(t, ph, r, y)]); } return out.sort((a, b) => a[0] - b[0]); };
const PK = [
  withCirc([[0, -30, 22, -22], [3.0, -16, 12, -8], [4.4, -1.0, 4.6, 0.6], [5.3, 10, 9, 3], [6.6, 20, 13, 0], [8.2, 28, 11, -4], [10, 34, 9, -2], [11.6, 41, 6.5, 0], [12.9, 49.4, 4.7, 0], [14.0, 54, 6.2, 0], [15.2, 59.5, 7.4, 0], [16.3, 64.2, 7.6, 0], [17.4, 70, 11, -2], [19, 78, 8.5, 2], [HIT, 84.5, 2.2, 0.6], [22.4, 92, 10, 3], [24.2, 100, 14, 2], [26.2, 106, 12, 4], [DUCKS[0], 103.2, 2.9, 0.4]], 27.0, 0.4, 7, 11, [[27.6, 29.2]]),
  withCirc([[0, 40, 26, -30], [4.0, 22, 18, -15], [6.5, 10, 9, -3], [7.6, BX, 2.55, 1.0], [8.6, 23, 7, -1], [9.8, 33, 14, -6], [11.2, 46, 22, -14], [12.8, 62, 32, -24], [20, 80, 30, -20], [24, 98, 22, -8], [DUCKS[1], 103.6, 3.0, -0.3], [35.7, 110.2, 1.6, 0.3]], 26.0, 2.5, 8, 13, [[29.4, 31.2], [34.8, 36.6]]),
  withCirc([[0, -40, 24, -12], [5, 0, 16, -6], [7.5, 20, 14, 4], [9.6, 40, 8, 10], [10.6, AX + 0.6, 2.3, AZ], [11.4, 20, 7, 3], [13, 28, 13, -4], [15, 48, 11, 3], [17.5, 64, 9, 1], [19.5, 76, 12, -2], [22, 90, 10, 3], [24.5, 102, 14, 0]], 26.4, 4.4, 6, 15),
  withCirc([[0, 60, 30, -40], [10, 40, 26, -30], [20, 80, 24, -24]], 24, 1.2, 10, 17)];
const PB = PK.map(K => { const X = smoothTable(t => kf(K, t, 1), 8), Y = smoothTable(t => kf(K, t, 2), 8), Z = smoothTable(t => kf(K, t, 3), 8); return t => new THREE.Vector3(tb(X, t), tb(Y, t), tb(Z, t)); });
const GRAB = [[], [[7.6, 12.8]], [], []];   // P1 carries B
const STRK = [[4.4, DUCKS[0], HIT], [7.6, DUCKS[1], 35.7], [10.6], []];
function posePtero(k, t) { const P = PT[k], f = PB[k]; const p = f(t), q = f(t + 0.05), pr = f(t - 0.05); const v = q.clone().sub(pr).multiplyScalar(10); const hs = Math.hypot(v.x, v.z);
  let yaw = Math.atan2(-v.z, v.x), pitch = Math.atan2(v.y, Math.max(0.1, hs)) * 0.7;
  const v2 = f(t + 0.15).sub(f(t + 0.05)); let dy = Math.atan2(-v2.z, v2.x) - yaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI; const roll = clamp(dy * 4, -0.8, 0.8);
  P.root.position.copy(p); P.root.rotation.set(roll, yaw, pitch);
  const carry = GRAB[k].some(([a, b]) => t > a && t < b) ? 1 : 0;
  let talon = carry; for (const s of STRK[k]) talon = Math.max(talon, win(t, s - 0.5, s + 0.25, 0.15));
  const glide = v.y < -4 ? 1 : 0; let amp = 0.5, fr = 4.2; if (v.y > 1 || carry) { amp = 0.8; fr = 6.5; } if (glide) { amp = 0.12; fr = 3; }
  const ph = t * fr + k * 1.7; const flap = amp * Math.sin(ph);
  P.wings.forEach(w => { w.sh.rotation.set(-w.z * (flap + 0.08), 0, 0); w.el.rotation.set(-w.z * 0.5 * amp * Math.sin(ph - 0.9), -w.z * 0.15 * talon, 0); });
  P.body.position.y = -0.15 * Math.sin(ph) * amp;
  P.legs.forEach(l => l.g.rotation.z = lerp(1.3, 0.1, talon));
  let snap = 0; for (const s of STRK[k]) snap = Math.max(snap, win(t, s - 0.35, s + 0.2, 0.1)); if (t > 36) snap = Math.max(snap, win(t, 36.2 + k * 0.9, 36.7 + k * 0.9, 0.1));
  P.jaw.rotation.z = -0.55 * snap * (0.6 + 0.4 * Math.abs(Math.sin(t * 18))); P.head.rotation.z = -0.25 * talon + 0.15 * snap;
  P.neck.rotation.z = 0.1 * Math.sin(t * 2 + k);
  return p; }
const footOf = k => { PT[k].root.updateMatrixWorld(true); const a = new THREE.Vector3(), b = new THREE.Vector3(); PT[k].legs[0].ft.getWorldPosition(a); PT[k].legs[1].ft.getWorldPosition(b); return a.add(b).multiplyScalar(0.5); };

// ---------- lights ----------
scene.background = skyT; scene.fog = new THREE.FogExp2(0xe8a878, 0.0075);
const hemi = new THREE.HemisphereLight(0xffe0c0, 0x6a3a28, 1.2); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffd0a0, 3.1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 140 }); sun.shadow.bias = -0.0006; scene.add(sun, sun.target);
renderer.toneMappingExposure = 1.0;

// ---------- characters ----------
const [A, B] = makeCrew([{ acc: 'cap', tag: 'NO COVER', bulk: 0.1 }, { acc: 'hair', tag: 'TAKEN', bulk: 0.06 }]);
function survivors(t) { return 3 - (t > 8.4) - (t > 11.0); }

function story(t) { reset(); fx = [];
  PT.forEach((P, k) => posePtero(k, t));
  PILG.forEach((g, k) => { g.rotation.z = pTilt(k, t); });
  heroAt(t); crewAt(t);
  // ---- camera ----
  hero.root.updateMatrixWorld(true); hero.pelvis.getWorldPosition(V3); const hx = V3.x, hy = V3.y, hz = V3.z;
  let cam;
  if (t < 2.4) { const x = walkX(t); cam = { cp: [x + 5.5, 1.9, 5.5], look: [x - 1, 1.2, 0], fov: 56 }; }
  else if (t < 4.0) { const x = walkX(t); cam = { cp: [x + 2.6, 1.5, 2.2], look: [-4, 3.5, -3.5], fov: 58 }; }
  else if (t < D1) cam = { cp: [6, 1.0, 4.5], look: [0, 3.2, -0.5], fov: 62 };
  else if (t < 7.4) cam = { cp: [hx + 5, 2.4, 6], look: [hx - 1.5, 1.6, 0], fov: 58 };
  else if (t < 9.8) { B.pelvis.getWorldPosition(V4); cam = { cp: [V4.x - 1, V4.y * 0.5 + 1.6, 9.5], look: [V4.x + 1, V4.y + 0.3, 0], fov: 60 }; }
  else if (t < 12.0) { A.pelvis.getWorldPosition(V4); cam = { cp: [V4.x + 3, 1.8, V4.z + 6], look: [V4.x - 0.5, 1.2, V4.z], fov: 58 }; }
  else if (t < TG[0]) cam = { cp: [hx + 4, 2, 5.5], look: [hx, 2.6, 0], fov: 58 };
  else if (t < TG[2]) cam = { cp: [hx - 2, hy + 1.0, 9], look: [hx + 1.5, hy - 0.5, 0], fov: 60 };
  else if (t < TG[5]) cam = { cp: [hx - 1, 2.8, 8], look: [hx + 1, 0.3, 0], fov: 60 };
  else if (t < 22.4) cam = { cp: [hx - 1.5, 2.5, 9], look: [hx + 1.2, 2.0, 0], fov: 60 };
  else if (t < TE[1]) cam = { cp: [hx - 4.5, 1.8, 4], look: [hx + 2, 1.4, -1], fov: 58 };
  else if (t < 26.4) cam = { cp: [104, 2.5, 14], look: [106.4, 2.8, -3], fov: 60 };
  else if (t < 28.9) cam = { cp: [100, 6, 14], look: [107, 4, -2], fov: 62 };
  else if (t < 31.0) cam = { cp: [hx + 2.5, 0.6, 3.5], look: [hx - 0.5, 2.6, -0.5], fov: 60 };
  else if (t < 32.78) cam = { cp: [hx - 3.5, 1.6, 3.6], look: [hx + 1, 1.3, 0], fov: 58 };
  else if (t < TJ[1]) cam = { cp: [hx - 1, 1.8, 7], look: [hx + 2, 1.2, 0], fov: 58 };
  else if (t < TJ[2]) cam = { cp: [hx + 1, hy + 1.5, hz + 8.5], look: [hx + 1.5, hy - 0.5, hz], fov: 60 };
  else if (t < 36.8) cam = { cp: [110.05, 1.1, -8.6], look: [110, 2.2, 4], fov: 66 };
  else { const u = ease(prog(t, 36.8, 40)); cam = { cp: [lerp(106, 107, u), 3, lerp(10, 8.5, u)], look: [109, 5.0, -3.5], fov: 62 }; }
  sun.target.position.set(...cam.look); sun.position.set(cam.look[0] + 25, cam.look[1] + 30, cam.look[2] + 14);
  return cam; }

function heroAt(t) { const z0 = 0;
  if (t < 3.2) { const x = walkX(t); runAt(hero, x, z0, walkPose(x * Math.PI / 0.62)); return; }
  if (t < D1) { const x = walkX(t); const turn = ease(prog(t, 3.5, 3.9)); runAt(hero, x, z0, t > 4.2 ? mixPose(LOOKUP(t), SHOCK, prog(t, 4.6, 4.8)) : breathe(LOOKBACK, t), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)]); return; }
  if (t < TG[0]) { const x = runX(t); const turn = 1 - ease(prog(t, 5.0, 5.25)); runAt(hero, x, z0, runPose(x * Math.PI / 1.15, clamp((t - 5) * 3)), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)]); return; }
  if (t < TG[1]) { const u = prog(t, TG[0], TG[1]); const f = footOf(0); const x0 = runX(TG[0]); handsAt(hero, [lerp(x0 + 0.4, f.x, u), lerp(2.0, f.y, u) + 0.4 * Math.sin(Math.PI * u), 0], mixPose(JUMP, HANG(0.3), u), [0.2 * (1 - u), 1]); return; }
  if (t < TG[2]) { const f = footOf(0); handsAt(hero, [f.x, f.y, 0], HANG(0.4 + 0.3 * Math.sin(t * 4)), [0.15 * Math.sin(t * 2.6), 1]); return; }
  if (t < TG[3]) { const u = prog(t, TG[2], TG[3]); const x = 64.2 + 1.2 * u; const y0 = PB[0](TG[2]).y - 2.6; runAt(hero, x, 0, mixPose(FLY(0.6), DIVE, u * 0.6), [1, 0, 0], lerp(y0, WL - 0.6, u * u)); return; }
  if (t < TG[4]) { const u = prog(t, TG[3], TG[4]); runAt(hero, lerp(65.4, 70.3, u), 0, SWIM(t), [1, 0, 0], WL - 0.75 + 0.05 * Math.sin(t * 8)); return; }
  if (t < TG[5]) { const u = prog(t, TG[4], TG[5]); runAt(hero, lerp(70.3, 71.6, u), 0, CLIMB(u), [1, 0, 0], lerp(WL - 0.75, 0, ease(u))); return; }
  if (t < HOPS[0][0]) { const x = lerp(71.6, 75.6, prog(t, TG[5], HOPS[0][0])); runAt(hero, x, 0, runPose(x * Math.PI / 1.15), [1, 0, 0], 0); return; }
  const hp = (i, tt) => { const h = HOPS[i]; if (h.length === 3) return [h[1], h[2]]; const p = pTop(h[1], tt); return [p[0], p[1] + 0.2]; };
  for (let i = 0; i < HOPS.length - 1; i++) { const a = HOPS[i][0], b = HOPS[i + 1][0]; if (t < b) { const u = prog(t, a, b); const air = u < 0.78; const P0 = hp(i, a), P1 = hp(i + 1, t);
      if (air) { const w = u / 0.78; runAt(hero, lerp(P0[0], P1[0], w), 0, mixPose(JUMP, TUCK, Math.sin(Math.PI * w) * 0.5), [1, 0, 0], arcY(w, 0, 1, P0[1], P1[1], 1.1)); }
      else runAt(hero, P1[0], 0, i === HOPS.length - 2 ? mixPose(CROUCHJ, runPose(1), prog(u, 0.78, 1)) : mixPose(CROUCHJ, BALANCE(t), prog(u, 0.78, 1)), [1, 0, 0], P1[1]); return; } }
  if (t < TE[0]) { const u = prog(t, HOPS[HOPS.length - 1][0], TE[0]); const x = lerp(95.8, 103.4, 1 - Math.pow(1 - u, 1.4)); runAt(hero, x, 0, runPose(x * Math.PI / 1.15), [1, 0, 0], 0); return; }
  if (t < TE[1]) { runAt(hero, 103.4, 0, mixPose(SKID, EDGE_LOOK(t), prog(t, TE[0], TE[1])), [1, 0, 0], 0); return; }
  if (t < 30.8) { let d = 0; for (const s of DUCKS) d = Math.max(d, win(t, s - 0.35, s + 0.4, 0.12)); const look = 0.5 + 0.5 * Math.sin(t * 1.3);
    runAt(hero, 103.4 - 0.2 * d, 0, mixPose(t < 26.4 ? EDGE_LOOK(t) : mixPose(LOOKUP(t), EDGE_LOOK(t), look * 0.5), COWER(t), d), [1, 0, 0.2 * Math.sin(t * 0.9)], 0); return; }
  if (t < 31.9) { const u = prog(t, 30.8, 31.9); runAt(hero, lerp(103.4, 97.5, ease(u)), 0, mixPose(BACKED(t), walkPose(-u * 14), 0.5), [1, 0, 0], 0); return; }
  if (t < TJ[0]) { runAt(hero, 97.5, 0, mixPose(BACKED(t), CROUCHJ, prog(t, 31.9, 32.6)), [1, 0, 0], 0); return; }
  if (t < TJ[1]) { const u = prog(t, TJ[0], TJ[1]); const x = lerp(97.5, 104, u * u * 0.4 + u * 0.6); runAt(hero, x, 0, runPose(x * Math.PI / 1.1, 1), [1, 0, 0], 0); return; }
  if (t < TJ[2]) { const u = prog(t, TJ[1], TJ[2]); runAt(hero, lerp(104, SLIT.x, u), lerp(0, SLIT.z, Math.pow(u, 2.5)), mixPose(FLY(0.8), CROUCHJ, prog(u, 0.82, 1)), [1, 0, -0.4 * u], arcY(u, 0, 1, 0, SLIT.y, 2.2)); return; }
  const back = Math.max(win(t, 35.5, 36.2, 0.15)); const fwd = [-0.2, 0, 1];
  if (t < 35.1) { runAt(hero, SLIT.x, SLIT.z, mixPose(CROUCHJ, LOOKBACK, prog(t, TJ[2], 35.1)), fwd, SLIT.y); return; }
  if (t < 37.2) { runAt(hero, SLIT.x, SLIT.z - 0.3 * back, mixPose(breathe(LOOKUP(t), t), BACKED(t), back), fwd, SLIT.y); return; }
  runAt(hero, SLIT.x, SLIT.z, t < 37.6 ? breathe(LOOKUP(t), t) : mixPose(LOOKUP(t), FIST(t), prog(t, 37.6, 38.1)), fwd, SLIT.y);
}

function crewAt(t) {
  for (const [c, key] of [[A, 'A'], [B, 'B']]) { const [ox, oz] = OFF[key];
    if (t < 3.2) { const x = walkX(t) + ox; runAt(c, x, oz, walkPose(x * Math.PI / 0.62 + 1 + (key === 'B' ? 1 : 0))); continue; }
    if (t < D1) { const x = walkX(t) + ox; const turn = ease(prog(t, 3.4 + 0.08 * ox, 3.8 + 0.08 * ox)); runAt(c, x, oz, t > 4.2 ? mixPose(LOOKUP(t), SHOCK, prog(t, 4.6, 4.8)) : breathe(LOOKBACK, t + ox), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)]); continue; }
    const turn = 1 - ease(prog(t, 5.0, 5.3)); const f0 = [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)];
    if (key === 'B') { if (t < 7.6) { const x = runX(t, ox + 0.3, 0.95); runAt(c, x, oz, runPose(x * Math.PI / 1.15 + 2.2), f0); continue; }
      if (t > 12.8) continue;
      const f = footOf(1); pelAt(c, [f.x, f.y - 0.55, f.z], t < 8.4 ? mixPose(SHOCK, FLY(0.3), prog(t, 7.6, 8.0)) : SCARED(t), [1, 0, 0]); c.grey = prog(t, 8.4, 8.8); if (t > 8.5 && t < 10.6) c.tag = c.tagTxt; continue; }
    if (key === 'A') { const z = lerp(oz, AZ, ease(prog(t, 8.8, 10.3)));
      if (t < 10.6) { const x = runX(t, ox - 0.2, 0.97); runAt(c, x, z, runPose(x * Math.PI / 1.15 + 0.7), [1, 0, (z - oz) > 0 && t < 10.3 ? 0.5 : 0]); continue; }
      const x0 = AX; if (t < 10.95) { const u = prog(t, 10.6, 10.95); pelAt(c, [x0 + 1.2 * u, lerp(1.0, 0.25, u * u), AZ], mixPose(runPose(2), PRONE, u), [lerp(1, 0, u), -u, 0], [u, 1 - u, 0]); continue; }
      if (t < 11.4) { pelAt(c, [x0 + 1.2, 0.25, AZ], PRONE, [0, -1, 0], [1, 0, 0]); continue; }
      runAt(c, x0 + 1.0, AZ, COWER(t), [-1, 0, 0.3], 0); c.grey = prog(t, 11.0, 11.4); if (t > 11.3 && t < 12.2) c.tag = c.tagTxt; continue; }
  }
}

// ---------- meter icon ----------
const pIcon = col => { octx.beginPath(); octx.moveTo(-22, 4); octx.lineTo(-4, -6); octx.lineTo(0, 0); octx.lineTo(4, -6); octx.lineTo(22, 4); octx.lineTo(4, 0); octx.lineTo(0, 6); octx.lineTo(-4, 0); octx.closePath(); octx.fill(); };

window.renderFrame = function (t) {
  frameBegin(t);
  const cam = story(t);
  fx.push(['motes', '#ffe0b0', '#ffffff', 30, -10]);
  let shk = 0.05 * pulse(t, D1, 0.3) + 0.16 * pulse(t, D2, 0.4) + 0.06 * pulse(t, 4.4, 0.25) + 0.05 * pulse(t, 7.6, 0.2) + 0.05 * pulse(t, 10.6, 0.2) + 0.05 * pulse(t, TG[1], 0.2) + 0.06 * pulse(t, HIT, 0.25) + DUCKS.reduce((s, p) => s + 0.06 * pulse(t, p, 0.25), 0) + 0.06 * pulse(t, TJ[2], 0.25) + 0.05 * pulse(t, 35.7, 0.25);
  if (t > 4.3 && t < 5.8) fx.push(['dust', 0.5, 0.2, 0.3, 4.4, 1.0, '200,140,100']);
  if (t > 10.6 && t < 12.2) fx.push(['dust', AX + 1.2, 0.2, AZ, 10.7, 0.8, '200,140,100']);
  if (t > 7.5 && t < 9) fx.push(['dust', BX, 0.2, 1.0, 7.6, 0.6, '200,140,100']);
  if (t > TG[3] - 0.05 && t < TG[3] + 1.6) fx.push(['splash', 65.4, WL, 0, TG[3], 1.1]);
  if (t > TG[3] && t < TG[4]) fx.push(['splash', hero.pelvis.getWorldPosition(V4).x + 0.5, WL, 0, Math.floor(t * 2.5) / 2.5, 0.4]);
  if (t > HIT - 0.05 && t < HIT + 1.6) { const p = pTop(2, HIT); fx.push(['debris', p[0], p[1], 0, HIT, 26, 0.7, ['#a04a32', '#c86e44', '#6a3020']]); fx.push(['dust', p[0], p[1], 0, HIT, 0.8, '190,120,90']); }
  for (let i = 1; i < HOPS.length; i++) { const a = HOPS[i][0]; if (t > a - 0.1 && t < a + 1.2) { const h = HOPS[i]; const p = h.length === 3 ? [h[1], h[2]] : pTop(h[1], a); fx.push(['dust', p[0], p[1], 0, a - 0.05, 0.35, '190,130,100']); } }
  if (t > TE[0] && t < TE[0] + 1.3) { fx.push(['dust', 103.6, 0, 0, TE[0], 0.5, '200,140,100']); if (t > TE[0] + 0.1) fx.push(['debris', 104, 0, 0, TE[0] + 0.1, 8, 0.4, ['#a04a32', '#c86e44']]); }
  if (t > TJ[2] && t < TJ[2] + 1.3) fx.push(['dust', SLIT.x, SLIT.y, SLIT.z, TJ[2], 0.5, '190,130,100']);
  render3D(cam, shk, 0.35);
  if ((t > D1 && t < 7.4) || (t > TG[1] && t < TG[2]) || (t > TJ[0] && t < TJ[2])) fx.push(['speed', 0.45]);
  drawFx(t); drawChars(t);
  vignette(0.45); lowPoint(t, 26.4, 32.78);
  if (!CLEAN) { topShade(); const hy = TT ? 230 : 160, cy = hy + 190;
    survivorsPill(t, hy, survivors(t), [8.4, 11.0], '1 ESCAPED', TJ[2], D2);
    { hero.pelvis.getWorldPosition(V3); let d = 99; for (let k = 0; k < 3; k++) { const p = PT[k].root.position; d = Math.min(d, p.distanceTo(V3)); } meter(t, hy + 92, prog(t, D1 - 0.1, D1 + 0.1) * (1 - prog(t, 32.78, 33)), clamp(d - 2.5, 0, 40), 22, 'PTEROS', pIcon); }
    cap('3 HIKED THE CANYON.', win(t, 0.3, 2.35), cy + 40); cap('SOMETHING SCREAMED.', win(t, 2.45, 4.3), cy + 40);
    cap('RUN.', win(t, 5.05, 6.8), cy + 50, RED, 96);
    cap('ONE WAS TAKEN.', win(t, 7.7, 9.7), cy + 50); cap('ONE RAN INTO THE OPEN.', win(t, 10.0, 11.9), cy + 50);
    cap('GRAB ITS LEG.', win(t, 12.2, 14.6), cy + 50, RED, 60); cap('LET GO.', win(t, 15.9, 17.6), cy + 50);
    cap('THE STONES SWAY.', win(t, 18.7, 21.4), cy + 50); cap('DONT LOOK DOWN.', 0, cy + 50);
    cap('A CREVICE.', win(t, 23.6, 26.2), cy + 50, RED, 60);
    cap('TOO FAR.', win(t, 26.5, 28.2), cy + 50, '#fff', 60); cap("THEY'RE CIRCLING.", win(t, 28.5, 30.6), cy + 50); cap('BACK UP.', win(t, 30.8, 31.8), cy + 50); cap('ONE CHANCE.', win(t, 31.9, 32.75), cy + 50, RED, 62);
    cap('THEY CIRCLED.', win(t, 37.4, 39.5), cy + 50, '#fff', 48); cap('HE SMILED.', win(t, 38.0, 39.5), cy + 120, RED, 64); }
  frameEnd(t, 0.35 * pulse(t, D1, 0.25) + 0.9 * pulse(t, D2, 0.35) + 0.4 * pulse(t, TJ[2], 0.3));
};
