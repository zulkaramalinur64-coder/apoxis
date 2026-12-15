// ================= GIANT SPIDER CAVE — 3 explorers, a dark cave, a giant spider. 40 s =================
const D1 = 5, D2 = 33;
// ---------- layout ----------
const CH0 = 40, CH1 = 54, PIT0 = 56, PIT1 = 72, SHX = 78, LOWY = -12, FIRX = 88, EDGE = 104, OUT0 = 108.5;
const PIL = [59, 62.5, 66, 69.5];
function gY(x) { if (x < CH0) return 0; if (x < CH1) return -16; if (x < PIT0) return 0; if (x < PIT1) return -8; if (x < SHX) return 0; if (x < EDGE) return LOWY; if (x < OUT0) return -34; return LOWY + Math.min(1.2, (x - OUT0) * 0.08); }
const ceilY = x => x < SHX + 4 ? 7.5 : x < EDGE + 1 ? LOWY + 6.5 : 99;
const inside = x => x < EDGE + 0.5;

// ---------- textures ----------
const rockTex = TX(1024, 1024, (g, w, h) => { g.fillStyle = '#857a70'; g.fillRect(0, 0, w, h); speck(g, w, h, 90000, 0.25); cracks(g, w, h, 60, 'rgba(15,12,10,.6)');
  for (let i = 0; i < 60; i++) { const x = Math.random() * w, y = Math.random() * h, r = 30 + Math.random() * 100; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, i % 3 ? 'rgba(20,16,14,.4)' : 'rgba(120,100,80,.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }, [1, 1]);
const webTex = canvasTex(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(235,240,255,.75)'; g.lineWidth = 1.6; const cx = w / 2, cy = h / 2; const N = 18;
  for (let i = 0; i < N; i++) { const a = i / N * 6.28 + (Math.random() - 0.5) * 0.1; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * w * 0.75, cy + Math.sin(a) * h * 0.75); g.stroke(); }
  for (let r = 14; r < w * 0.7; r += 11 + r * 0.04) { g.beginPath(); for (let i = 0; i <= N; i++) { const a = i / N * 6.28; const rr = r * (0.93 + 0.07 * Math.sin(i * 3.1)); const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr + 4 * Math.sin(i); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(235,240,255,${Math.random() * 0.4})`; g.beginPath(); g.moveTo(Math.random() * w, Math.random() * h); g.lineTo(Math.random() * w, Math.random() * h); g.stroke(); } });
const webMat = new THREE.MeshStandardMaterial({ map: webTex, alphaMap: null, transparent: true, depthWrite: false, side: THREE.DoubleSide, emissive: 0x8090a0, emissiveIntensity: 0.1, emissiveMap: webTex, roughness: 0.6 });
const skyTex = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5aa0e8'); gr.addColorStop(0.6, '#bfe0ff'); gr.addColorStop(1, '#fff4d8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const grassTex = TX(512, 512, (g, w, h) => { g.fillStyle = '#5a8a32'; g.fillRect(0, 0, w, h); for (let i = 0; i < 20000; i++) { g.fillStyle = `hsl(${80 + Math.random() * 30},${40 + Math.random() * 20}%,${25 + Math.random() * 25}%)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 4 + Math.random() * 5); } }, [8, 8]);
const BLACK = new THREE.Color(0x000000);

// ---------- terrain (grid following gY) ----------
const rockM = std(0xffffff, 0.92, 0, { map: rockTex, vertexColors: true, flatShading: true });
{ const xs = [], zs = []; for (let x = -24; x <= 128; x += 0.25) xs.push(x); for (let z = -10; z <= 9; z += 0.5) zs.push(z);
  const pos = [], col = [], uv = [], idx = []; const nz = zs.length;
  xs.forEach((x, i) => zs.forEach((z, j) => { let y = gY(x); const out = x > OUT0 - 0.1; const n = (rnd(Math.floor(x * 4) * 7.1 + j * 3.3) - 0.5) * (out ? 0.06 : 0.22);
    if (z < -4.5 && !out) y += Math.pow(z + 4.5, 2) * 0.35; if (z > 5.5 && !out) y += Math.pow(z - 5.5, 2) * 0.15; pos.push(x, y + n, z); uv.push(x / 6, z / 6);
    const c = out ? [0.42, 0.62, 0.28] : x < SHX ? [0.62, 0.58, 0.55] : [0.55, 0.52, 0.5]; const k = 0.85 + 0.3 * rnd(i * 1.7 + j); col.push(c[0] * k, c[1] * k, c[2] * k); }));
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < nz - 1; j++) { const a = i * nz + j, b = a + nz; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, rockM); m.receiveShadow = true; m.castShadow = true; scene.add(m); }
// outside grass top
{ const gm = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), std(0xffffff, 0.95, 0, { map: grassTex })); gm.rotation.x = -Math.PI / 2; gm.rotation.z = 0.06; gm.position.set(OUT0 + 20, LOWY + 0.55 + 0.6, 0); gm.receiveShadow = true; scene.add(gm); }
// cave enclosure: back wall + ceiling + front pillars (rocks)
const rockGeo = new THREE.DodecahedronGeometry(1, 1);
{ const L = []; for (let x = -24; x < EDGE + 1; x += 1.6) { const fl = Math.min(gY(x), x > SHX ? LOWY : 0), cy = ceilY(x);
    for (let y = fl - 2; y < cy + 1; y += 1.8) L.push([x + R(x * 3 + y) * 0.8, y, -8.2 - R(x + y) * 1.5, R(x * y) * 6, R(y) * 3, 0, 1.6 + R(x + 2 * y) * 0.9]);
    for (let z = -9; z < 10; z += 1.7) L.push([x + R(x + z) * 0.8, cy + 0.6 + R(x * z) * 0.8, z, R(z) * 6, R(x) * 3, 0, 1.4 + R(x - z) * 0.8, 0.6]);
    if (x > SHX + 2 && x < SHX + 6) for (let y = LOWY + 6; y < 8; y += 1.6) for (let z = -8; z < 9; z += 1.8) L.push([SHX + 4.5 + R(y + z) * 0.6, y, z, 0, 0, 0, 1.3]);
    if (R(x * 0.37) > 0.55) L.push([x, fl + 0.6, 5.6 + R(x) * 2, 0, 0, 0, 0.8 + R(x + 1) * 0.6, 1.3]); }
  // the exit arch
  for (let a = 0; a < 3.2; a += 0.22) L.push([EDGE + 1.2, LOWY + Math.sin(a) * 6.8, Math.cos(a) * 8.5, a, 0, 0, 1.6 + R(a) * 0.6]);
  for (let y = LOWY + 6; y < 9; y += 1.6) for (let z = -9; z < 10; z += 1.7) L.push([EDGE + 1.4, y, z, 0, 0, 0, 1.5]);
  instance(rockGeo, std(0xffffff, 0.95, 0, { map: rockTex, color: 0x6a625a, flatShading: true }), L, true); }
// stalactites + stalagmites
{ const cone = new THREE.ConeGeometry(1, 1, 7); const T = [], G = [];
  for (let i = 0; i < 90; i++) { const x = -20 + R(i + 300) * 124; const z = -7 + R(i + 301) * 13; if (x > EDGE) continue; const h = 0.8 + R(i + 302) * 2.4; T.push([x, ceilY(x) - h / 2 + 0.2, z, R(i) * 6, Math.PI, 0, 0.25 + R(i + 3) * 0.3, h / (0.25 + R(i + 3) * 0.3)]); }
  for (let i = 0; i < 70; i++) { const x = -20 + R(i + 400) * 124; const z = -7.5 + R(i + 401) * 3.8; if (x > EDGE || (x > CH0 - 1 && x < CH1 + 1) || (x > PIT0 && x < PIT1)) continue; const h = 0.5 + R(i + 402) * 1.8; const s = 0.2 + R(i + 4) * 0.3; G.push([x, gY(x) + h / 2 - 0.1, z, R(i) * 6, 0, 0, s, h / s]); }
  instance(cone, std(0x8a8070, 0.8, 0, { map: rockTex, flatShading: true }), T, true); instance(cone, std(0x8a8070, 0.8, 0, { map: rockTex, flatShading: true }), G, true); }
// pillars in the pit (rock to rock)
for (const x of PIL) { const m = at(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 1.1, 8.1, 9), std(0xffffff, 0.9, 0, { map: rockTex, color: 0x8a8078, flatShading: true })), x, -4.05, 0); }
// glowing crystals with small lights
const CRY = [[6, -5.5, 0x40c8ff], [24, -6, 0xb060ff], [36, -5.2, 0x40c8ff], [47, -6.5, 0xb060ff], [64, -6.5, 0x40c8ff], [84, -5.5, 0xb060ff], [97, -5.2, 0x40c8ff]];
for (const [x, z, c] of CRY) { const y = (x > SHX ? LOWY : (x > CH0 && x < CH1) || (x > PIT0 && x < PIT1) ? 0 : gY(x)) + (z < -4.5 ? Math.pow(z + 4.5, 2) * 0.35 : 0);
  for (let k = 0; k < 6; k++) { const m = at(new THREE.Mesh(new THREE.OctahedronGeometry(0.22 + 0.15 * R(x + k), 0), std(c, 0.2, 0.1, { emissive: c, emissiveIntensity: 2.5, flatShading: true })), x + (R(k + x) - 0.5) * 1.2, y + 0.2 + R(k * x) * 0.5, z + (R(k - x) - 0.5) * 0.8, false); m.scale.y = 2.2; m.rotation.set(R(k) - 0.5, R(k + 1) * 3, R(k + 2) - 0.5); }
  const l = new THREE.PointLight(c, 22, 12, 1.4); l.position.set(x, y + 1.2, z + 1); scene.add(l); }
// webs: chasm strands, pit web sheet, curtains, decorative webs
const strandM = std(0xe8eef8, 0.5, 0, { emissive: 0x8898b0, emissiveIntensity: 0.15 });
const sag = (x, x0, x1, s) => -s * Math.sin(Math.PI * clamp((x - x0) / (x1 - x0)));
for (const z of [-2.6, -1.7, -0.9, 0.8, 1.7]) { const pts = []; for (let i = 0; i <= 16; i++) { const x = CH0 + i / 16 * (CH1 - CH0); pts.push(new THREE.Vector3(x, sag(x, CH0, CH1, 0.5) + 0.05 * Math.sin(i + z), z)); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.04, 5), strandM); scene.add(m); }
for (let i = 0; i < 12; i++) { const x = CH0 + 1 + i * 1.1; cylBetween([x, sag(x, CH0, CH1, 0.5), -2.6], [x + 0.6, sag(x + 0.6, CH0, CH1, 0.5), 1.7], 0.02, 0.02, strandM, 4); }
const heroStrand = new THREE.Mesh(new THREE.BufferGeometry(), std(0xf4f8ff, 0.5, 0, { emissive: 0xa0b0c8, emissiveIntensity: 0.2 })); scene.add(heroStrand);
function setStrand(hx, load) { const pts = []; for (let i = 0; i <= 24; i++) { const x = CH0 - 0.5 + i / 24 * (CH1 - CH0 + 1); const d = Math.abs(x - hx); pts.push(new THREE.Vector3(x, sag(x, CH0 - 0.5, CH1 + 0.5, 0.35) - load * Math.exp(-d * d / 18) * Math.sin(Math.PI * clamp((x - CH0 + 0.5) / (CH1 - CH0 + 1))), 0)); } heroStrand.geometry.dispose(); heroStrand.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.05, 6); }
const strandY = (x, hx, load) => { const d = Math.abs(x - hx); return sag(x, CH0 - 0.5, CH1 + 0.5, 0.35) - load * Math.exp(-d * d / 18) * Math.sin(Math.PI * clamp((x - CH0 + 0.5) / (CH1 - CH0 + 1))); };
function webPlane(x, y, z, s, rx, ry, rz = 0, op = 0.85) { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), webMat.clone()); m.material.opacity = op; m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.renderOrder = 2; scene.add(m); return m; }
for (let i = 0; i < 4; i++) webPlane(PIT0 + 2 + i * 4.2, -0.05, -3.2, 5, -Math.PI / 2, 0, i);       // pit web sheet behind pillars
for (let i = 0; i < 4; i++) webPlane(CH0 + 2 + i * 3.4, -0.25, -0.4, 4.4, -Math.PI / 2, 0, i, 0.45);
for (const [x, y, z, s, ry] of [[-6, 3, -6.8, 5, 0], [9, 4, -7.0, 6, 0.3], [27, 3.5, -6.9, 5, -0.2], [52, 4, -6.5, 4, 0], [86, LOWY + 3, -6.0, 5, 0.2], [-2, 6.5, 0, 6, 0]]) webPlane(x, y, z, s, y > 6 ? -Math.PI / 2 : 0, ry);
const ACUR = webPlane(19.6, 1.4, -2.3, 3.4, 0, Math.PI / 2 - 0.4);     // the web A runs into
const CURT = [[FIRX, LOWY + 1.8, -2.5, 3.6], [FIRX + 0.4, LOWY + 1.6, 2.6, 3.4], [FIRX - 0.3, LOWY + 4.2, 0, 4.4]].map(([x, y, z, s]) => webPlane(x, y, z, s, 0, Math.PI / 2, 0, 0.9));
// silk thread in the shaft
const THREAD = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 5), strandM); scene.add(THREAD);
// torch on the lower wall
const TORCH = new THREE.Group(); scene.add(TORCH); { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.7, 6), std(0x5a3a20, 0.9)); s.position.y = -0.2; TORCH.add(s); const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.18, 7), std(0x2a1a10, 0.9)); hd.position.y = 0.17; TORCH.add(hd); }
bx(0.3, 0.1, 0.3, std(0x3a3a3a, 0.5, 0.8), 82.2, LOWY + 1.45, -3.2);
const torchL = new THREE.PointLight(0xff9040, 0, 12, 1.5); scene.add(torchL);
const fireL = new THREE.PointLight(0xff7a30, 0, 22, 1.3); fireL.position.set(FIRX + 0.8, LOWY + 2.5, 0.5); scene.add(fireL);
const mouthL = new THREE.PointLight(0xfff0d0, 0, 26, 1.2); mouthL.position.set(EDGE + 1.5, LOWY + 3.5, 1.5); scene.add(mouthL);
// outside: trees, rocks, bushes
{ for (let i = 0; i < 14; i++) { const x = OUT0 + 4 + R(i + 500) * 26, z = -12 + R(i + 501) * 10; const y = gY(x) + 0.5; cylBetween([x, y, z], [x, y + 3 + R(i) * 2, z], 0.25, 0.18, std(0x5a3e24, 0.9, 0, { flatShading: true }), 7);
    for (let k = 0; k < 3; k++) at(new THREE.Mesh(new THREE.IcosahedronGeometry(1.4 + R(i + k) * 0.8, 1), std([0x3a7a2a, 0x4a8a32, 0x5a9a3a][k], 0.9, 0, { flatShading: true })), x + (R(k + i) - 0.5) * 1.2, y + 3.6 + R(i * k) * 1.5 + k * 0.6, z + (R(k - i) - 0.5) * 1.2); }
  for (let i = 0; i < 26; i++) if (!(R(i + 601) * 24 < 9 && Math.abs(-6 + R(i + 602) * 12) < 4)) at(new THREE.Mesh(new THREE.IcosahedronGeometry(0.4 + R(i + 600) * 0.5, 0), std([0x4a8a32, 0x6aa040][i % 2], 0.9, 0, { flatShading: true })), OUT0 + 1 + R(i + 601) * 24, gY(OUT0 + 2) + 0.7, -6 + R(i + 602) * 12); }
// outside world: big meadow, ravine, mountain face around the cave mouth
{ const gm = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), std(0xffffff, 0.95, 0, { map: grassTex.clone() })); gm.material.map.needsUpdate = true; gm.material.map.repeat.set(60, 60); gm.rotation.x = -Math.PI / 2; gm.position.set(OUT0 + 150 + 18, LOWY + 0.9, 0); gm.receiveShadow = true; scene.add(gm);
  const rv = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 300), std(0x2a2622, 1)); rv.rotation.x = -Math.PI / 2; rv.position.set((EDGE + OUT0) / 2, -33, 0); scene.add(rv);
  const rm = std(0xffffff, 0.95, 0, { map: rockTex, color: 0x7a7068, flatShading: true });
  bx(3, 23, 300, rm, EDGE - 1.3, LOWY - 11.6, 0).castShadow = false; bx(3, 23, 300, rm, OUT0 + 1.4, LOWY - 11.4, 0).castShadow = false;
  bx(4, 60, 150, rm, EDGE + 2.6, LOWY + 6.4 + 30, 0); for (const s of [-1, 1]) bx(4, 30, 70, rm, EDGE + 2.6, LOWY + 15 - 22, s * (8.6 + 35));
  for (let i = 0; i < 40; i++) { const m = at(new THREE.Mesh(rockGeo, rm), EDGE + 4.2 + R(i) * 1.5, LOWY + 6 + R(i + 1) * 30, -60 + R(i + 2) * 120); m.scale.setScalar(2 + R(i + 3) * 3); } }

// ================= GIANT SPIDER =================
const spTex = TX(512, 512, (g, w, h) => { g.fillStyle = '#2a1e18'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26000; i++) { g.fillStyle = `rgba(${Math.random() < 0.3 ? '160,120,80' : '10,8,6'},${Math.random() * 0.5})`; g.fillRect(Math.random() * w, Math.random() * h, 1, 3 + Math.random() * 5); } });
const abTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#2a1e18'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26000; i++) { g.fillStyle = `rgba(${Math.random() < 0.3 ? '160,120,80' : '10,8,6'},${Math.random() * 0.5})`; g.fillRect(Math.random() * w, Math.random() * h, 1, 3 + Math.random() * 5); }
  g.fillStyle = 'rgba(214,150,40,.85)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(w * 0.5, h * (0.15 + i * 0.16), w * (0.2 - i * 0.025), h * 0.035, 0, 0, 7); g.fill(); } for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(w * (0.5 + s * 0.28), h * (0.2 + i * 0.18), 14, 0, 7); g.fill(); } });
const spM = std(0xffffff, 0.75, 0.05, { map: spTex, flatShading: true }), abM = std(0xffffff, 0.7, 0.05, { map: abTex, flatShading: true }), spEye = std(0x9aff50, 0.2, 0, { emissive: 0x9aff50, emissiveIntensity: 3 }), fangM = std(0x1a1210, 0.3, 0.3);
const SP = (() => { const root = new THREE.Group(); scene.add(root); const body = new THREE.Group(); root.add(body);
  const blob = (par, sx, sy, sz, x, y, z, mat, det = 2) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, det), mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m; };
  blob(body, 1.15, 0.62, 0.95, 0.5, 0, 0, spM); const ab = new THREE.Group(); ab.position.set(-0.6, 0.25, 0); body.add(ab); blob(ab, 1.9, 1.35, 1.5, -1.6, 0.35, 0, abM); blob(ab, 0.4, 0.4, 0.4, -0.2, 0.0, 0, spM, 1);
  const eyes = []; for (const [x, y, z, r] of [[1.42, 0.32, 0.18, 0.13], [1.42, 0.32, -0.18, 0.13], [1.36, 0.45, 0.4, 0.09], [1.36, 0.45, -0.4, 0.09], [1.25, 0.55, 0.12, 0.07], [1.25, 0.55, -0.12, 0.07], [1.2, 0.42, 0.55, 0.06], [1.2, 0.42, -0.55, 0.06]]) eyes.push(blob(body, r, r, r, x, y, z, spEye, 1));
  const fangs = []; for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(1.45, -0.15, s * 0.22); body.add(g); blob(g, 0.26, 0.32, 0.18, 0.05, -0.15, 0, spM, 1); const f = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.5, 6), fangM); f.position.set(0.12, -0.55, 0); f.rotation.z = 0.35; g.add(f); fangs.push(g); }
  const palps = []; for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(1.3, -0.1, s * 0.5); body.add(g); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.8, 6), spM); a.position.set(0.3, 0, 0); a.rotation.z = -1.2; g.add(a); palps.push(g); }
  const seg = (r0, r1) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, 1, 7), spM); m.castShadow = true; scene.add(m); return m; };
  const joint = r => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), spM); m.castShadow = true; scene.add(m); return m; };
  const HX = [0.95, 0.6, 0.25, -0.1];
  const legs = []; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) legs.push({ s, i, hip: new THREE.Vector3(HX[i], -0.05, s * 0.55), fe: seg(0.17, 0.13), ti: seg(0.12, 0.06), kn: joint(0.16) });
  return { root, body, ab, eyes, fangs, palps, legs }; })();
const SL1 = 2.9, SL2 = 3.6, SH = 1.35;
const LEGO = [[2.7, 2.2], [1.1, 3.0], [-0.6, 3.0], [-2.3, 2.4]];
const SLEGS = SP.legs.map(L => ({ ox: LEGO[L.i][0], oz: L.s * LEGO[L.i][1], ph: ((L.i + (L.s > 0 ? 1 : 0)) % 2) * 0.5 + 0.05 * L.i }));
// spider path
const SPK = [[0, -4.5, 0], [4.5, -4.5, 0], [5.0, -4.0, 0], [8.9, 15.5, -0.4], [9.3, 17.2, -0.9], [10.3, 17.5, -0.9], [12.6, 29.6, 0.4], [14.6, 44, -0.9], [18.0, 66, -2.8], [19.6, 74.8, -1.0], [21.35, 75.4, -0.6], [21.4, 79.0, 0], [22.7, 79.0, 0], [24.3, 85.5, 0], [25.0, 83.4, 0], [28, 84.6, 0.6], [30, 83.6, -0.6], [31.2, 84.5, 0], [32.7, 96.5, 0], [33.4, 99.0, 0], [34.4, 102.6, 0], [35.6, 102.0, 0], [38.5, 92, 0], [40.5, 90, 0]];
const SBX = smoothTable(t => kf(SPK, t, 1), 18), SBZ = smoothTable(t => kf(SPK, t, 2), 18);
const sBody = t => ({ x: tb(SBX, t), z: tb(SBZ, t), ry: 0 });
const SG = makeGait(sBody, SLEGS, 2.6, 0.45);
const sGround = (x, z) => (x > CH0 - 0.5 && x < CH1 + 0.5) ? strandY(x, -99, 0) : (x > PIT0 - 0.5 && x < PIT1 + 0.5) ? 0 : x < SHX ? gY(x) : gY(Math.min(x, EDGE - 0.2));
const DROPS = [[3.85, 4.5, 6.2, 0], [21.4, 22.7, 0, LOWY]];   // drop on a thread: t0, t1, y0, y1 (ground)
function spState(t) { let lift = 0, curl = 0, pitch = 0, yOver = null;
  if (t < 3.85) { yOver = 6.2; curl = 1; } for (const [a, b, y0, y1] of DROPS) if (t >= a && t < b) { const u = prog(t, a, b); yOver = lerp(y0 + (y0 > 5 ? 0 : 1.5), y1 + SH, u * u); curl = 1 - prog(t, b - 0.25, b); }
  if (t >= 19.6 && t < 21.4) pitch = -0.35 * win(t, 19.6, 21.4, 0.3);
  if (t > 24.4 && t < 25.6) pitch = 0.45 * win(t, 24.4, 25.6, 0.25);
  if (t > 34.3 && t < 36.2) pitch = 0.7 * win(t, 34.3, 36.2, 0.35);
  return { yOver, curl, pitch }; }
function poseSpider(t) { const b = sBody(t); const st = spState(t); const g = (sGround(b.x - 1, b.z) + sGround(b.x + 1, b.z)) / 2;
  const y = st.yOver !== null ? st.yOver : g + SH + 0.08 * Math.sin(t * 14) * clamp(tb(SG.SP, t) / 2);
  SP.root.position.set(b.x, y, b.z); SP.root.rotation.set(0, 0, 0); SP.body.rotation.set(0.05 * Math.sin(t * 7), 0, st.pitch); SP.ab.rotation.z = 0.1 * Math.sin(t * 2.2) - 0.1 * st.pitch;
  SP.fangs.forEach((f, i) => f.rotation.y = (i ? -1 : 1) * (0.15 + 0.15 * Math.max(0, Math.sin(t * 9)))); SP.palps.forEach((p, i) => p.rotation.z = 0.3 * Math.sin(t * 6 + i));
  SP.root.updateMatrixWorld(true);
  SP.legs.forEach((L, k) => { const hip = SP.body.localToWorld(L.hip.clone()); const f = SG.foot(t, k); let ft;
    const gy = sGround(f.x, f.z); ft = new THREE.Vector3(f.x, gy + 0.05 + 0.9 * f.lift, f.z);
    if (st.curl > 0) { const c = new THREE.Vector3(LEGO[L.i][0] * 0.45 + 0.3, -0.7, L.s * LEGO[L.i][1] * 0.45); const wc = SP.body.localToWorld(c); ft.lerp(wc, st.curl); }
    if (st.pitch > 0.3 && L.i < 2) { const up = SP.body.localToWorld(new THREE.Vector3(2.2 - L.i * 0.6, 1.4 + 0.4 * Math.sin(t * 11 + k), L.s * (1.6 + L.i * 0.5))); ft.lerp(up, clamp((st.pitch - 0.3) / 0.3)); }
    const kn = new THREE.Vector3(); const pole = new THREE.Vector3(0, 1, 0).addScaledVector(new THREE.Vector3(0, 0, L.s), 0.6); const e = ik2(hip, ft, SL1, SL2, pole, kn);
    place(L.fe, hip, kn); place(L.ti, kn, e); L.kn.position.copy(kn); });
  return b; }

// ---------- lights ----------
scene.background = BLACK; scene.fog = new THREE.FogExp2(0x040508, 0.05);
const hemi = new THREE.HemisphereLight(0x8a9ac8, 0x30261e, 1.6); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d0, 0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 90 }); sun.shadow.bias = -0.0006; scene.add(sun, sun.target);
const lamp = (shadow) => { const l = new THREE.SpotLight(0xfff2d8, 0, 28, 0.42, 0.55, 1.2); l.castShadow = shadow; if (shadow) { l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.001; } scene.add(l, l.target); return l; };
renderer.toneMappingExposure = 1.25;

// ---------- characters ----------
const [A, B] = makeCrew([{ acc: 'hat', tag: 'STUCK', bulk: 0.12 }, { acc: 'glasses', tag: 'NO LIGHT', bulk: 0.05 }]);
for (const c of ALL) c.lamp = lamp(c === hero);

// ---------- timeline ----------
const V = 5.8, X0 = -1.8 + 1.1 * 3.2;
const walkX = t => -1.8 + 1.1 * Math.min(t, 3.2) + (t > 3.2 ? 0.25 * easeOut(prog(t, 3.2, 3.6)) - 0.25 : 0);
const runX = (t, off = 0, k = 1) => (t < 5.4 ? X0 + k * V * Math.pow(Math.max(0, t - 5), 2) / 0.8 : X0 + k * V * (t - 5.2)) + off;
const TR0 = 11.8, TR1 = 14.6;                       // tightrope
const JP = [[15.0, 55.6], [15.55, PIL[0]], [16.1, PIL[1]], [16.65, PIL[2]], [17.2, PIL[3]], [17.85, 73.6]];
const TTS = [18.6, 18.85, 20.85, 21.1];               // jump to thread, slide, release, land
const runL = t => 78.9 + V * (t - 21.2);
const TTH = [23.65, 24.05, 24.35];                   // throw: start, release, torch lands (fire)
const runE = t => 93.3 + V * (t - 24.1);
const XE = EDGE - 0.55, TSK = 25.9;
const TJ = [33.0, 33.3, 34.1];                       // run, leap, land
const tauL = 26.25;
function survivors(t) { return 3 - (t > 9.6) - (t > 12.6); }
const fireK = t => t < TTH[2] ? 0 : prog(t, TTH[2], TTH[2] + 0.5) * (1 - 0.75 * prog(t, 29.5, 31.5));

function story(t) { reset(); fx = [];
  heroAt(t); crewAt(t);
  const b = poseSpider(t); SP.root.visible = true; const eyeK = t < 3.35 ? 0.15 : 1; SP.eyes.forEach(e => e.material.emissiveIntensity = (t > 36 ? 3 * (1 - prog(t, 37, 39.5)) : 3) * eyeK);
  // silk thread for spider drops + hero slide
  const thr = (x, y0, y1, z) => { THREAD.visible = true; THREAD.position.set(x, (y0 + y1) / 2, z); THREAD.scale.y = Math.abs(y0 - y1); };
  THREAD.visible = false; if (t < 4.6) thr(b.x + 0.3, 7.6, SP.root.position.y + 0.5, 0); else if (t > TTS[0] - 1.5 && t < 21.4) { hero.root.updateMatrixWorld(true); hero.arms.R.hand.getWorldPosition(V4); thr(SHX + 0.6, 7.6, t < TTS[0] ? -9 : LOWY + 0.3, 0); } else if (t > 21.4 && t < 23.2) thr(79.0, 7.6, SP.root.position.y + 0.6, 0);
  // hero strand load
  { hero.root.updateMatrixWorld(true); const hx = hero.root.position.x; setStrand(hx, t > TR0 - 0.2 && t < TR1 + 0.1 ? 0.55 : t > 12.5 && t < 14.8 ? 0.4 : 0); }
  // A's web curtain shakes
  ACUR.rotation.z = 0.05 * Math.sin(t * 25) * win(t, 8.4, 10.2, 0.1);
  // torch + fire
  { let p; if (t < 21.75) p = [82.2, LOWY + 1.7, -3.15]; else if (t < TTH[1]) { hero.arms.R.hand.getWorldPosition(V4); p = [V4.x, V4.y + 0.25, V4.z]; } else if (t < TTH[2]) { const u = prog(t, TTH[1], TTH[2]); hero.root.updateMatrixWorld(true); p = [lerp(92.6, FIRX + 0.3, u), arcY(t, TTH[1], TTH[2], LOWY + 1.9, LOWY + 1.2, 1.2), lerp(0.1, 0.2, u)]; } else p = [FIRX + 0.3, LOWY + 0.1, 0.2];
    TORCH.position.set(...p); TORCH.rotation.set(0, 0, t > TTH[1] && t < TTH[2] ? t * 14 : t > TTH[2] ? 1.5 : 0); TORCH.visible = true; torchL.position.set(p[0], p[1] + 0.4, p[2]); torchL.intensity = t > 21 && t < TTH[2] + 0.3 ? 14 : t > 21 ? 0 : 6;
    if (t > 20.0 && t < TTH[2] + 0.3) fx.push(['flame', p[0], p[1] + 0.25, p[2], 0.7, 1]);
    const fk = fireK(t); fireL.intensity = fk * (40 + 10 * Math.sin(t * 17) + 6 * Math.sin(t * 31)); CURT.forEach((c, i) => { c.material.opacity = 0.9 * (1 - prog(t, TTH[2] + 0.2 + i * 0.2, TTH[2] + 1.4 + i * 0.3)); c.material.color.setRGB(1 - 0.6 * prog(t, TTH[2], TTH[2] + 1), 1 - 0.7 * prog(t, TTH[2], TTH[2] + 1), 1 - 0.8 * prog(t, TTH[2], TTH[2] + 1)); });
    if (fk > 0) for (let i = 0; i < 9; i++) fx.push(['flame', FIRX + (rnd(i) - 0.5) * 0.8, LOWY + 0.1 + (i % 3 === 0 ? 1.5 * rnd(i + 2) : 0), -3.2 + i * 0.8, (1.6 + rnd(i + 1)) * fk, 1]); }
  mouthL.intensity = t > 22 ? 55 : 0;
  // ---- camera ----
  hero.root.updateMatrixWorld(true); hero.pelvis.getWorldPosition(V3); const hx = V3.x, hy = V3.y, hz = V3.z;
  let cam;
  if (t < 2.4) { const x = walkX(t); cam = { cp: [x + 4.4, 1.3, 2.6], look: [x - 2, 1.1, -0.4], fov: 52 }; }
  else if (t < 3.6) { const x = walkX(t); cam = { cp: [x + 2.4, 0.9, 1.9], look: [x - 5.5, 3.6 + prog(t, 2.4, 3.6), -0.6], fov: 58 }; }
  else if (t < D1) cam = { cp: [hx + 3.2, 0.9, 3.0], look: [hx - 6, 2.0, -0.4], fov: 62 };
  else if (t < 7.8) cam = { cp: [hx + 5, 1.4, 2.6], look: [hx - 4.5, 1.5, -0.3], fov: 58 };
  else if (t < 10.3) cam = { cp: [23.0, 1.5, 5.2], look: [18.4, 1.1, -1.4], fov: 60 };
  else if (t < TR0 + 0.6) cam = { cp: [34.5, 1.2, 4.6], look: [30.0, 1.1, 0.2], fov: 60 };
  else if (t < TR1) cam = { cp: [hx + 0.6, 0.7, 7.4], look: [hx + 0.6, -0.9, 0], fov: 62 };
  else if (t < 17.9) cam = { cp: [hx + 1.2, 2.0, 8.2], look: [hx + 1.4, -0.7, 0], fov: 60 };
  else if (t < 21.2) cam = { cp: [SHX + 1.8, hy + 0.9, 8.0], look: [SHX + 0.4, hy - 1.0, 0], fov: 58 };
  else if (t < 23.4) cam = { cp: [hx + 0.8, LOWY + 1.7, 5.6], look: [hx - 0.4, LOWY + 1.2, -0.5], fov: 58 };
  else if (t < 24.9) cam = { cp: [96.5, LOWY + 1.3, 4.4], look: [FIRX - 0.5, LOWY + 1.2, -0.5], fov: 60 };
  else if (t < 26.6) cam = { cp: [hx - 3.4, LOWY + 1.7, 1.4], look: [hx + 6, LOWY + 0.9, 0], fov: 58 };
  else if (t < 29.5) cam = { cp: [EDGE + 2.6, LOWY + 0.9, 3.2], look: [EDGE - 0.6, LOWY + 0.2, -0.4], fov: 64 };
  else if (t < 31.2) cam = { cp: [EDGE + 0.6, LOWY + 1.9, 1.3], look: [FIRX + 2, LOWY + 1.0, -0.3], fov: 56 };
  else if (t < 32.78) cam = { cp: [EDGE + 0.3, LOWY + 1.2, 2.4], look: [95, LOWY + 1.6, -0.3], fov: 62 };
  else if (t < 34.3) cam = { cp: [EDGE + 2.4, LOWY + 1.3, 7.6], look: [EDGE + 2.4, LOWY - 0.2, 0], fov: 62 };
  else if (t < 36.4) cam = { cp: [112.5, LOWY + 1.8, 3.4], look: [EDGE - 1, LOWY + 1.6, -0.3], fov: 56 };
  else cam = { cp: [113.6, LOWY + 1.8, 3.6], look: [109.4, LOWY + 2.2, -0.6], fov: 54 };
  // light: outside sun only in shots that look outside
  const outShot = t > 24.9 && !(t > 29.5 && t < 32.78);
  scene.background = outShot ? skyTex : BLACK; scene.fog.color.setHex(outShot ? 0x1a1a20 : 0x040508); scene.fog.density = outShot ? 0.012 : 0.03;
  sun.intensity = outShot ? 3.2 : 0; sun.target.position.set(...cam.look); sun.position.set(cam.look[0] + 10, cam.look[1] + 16, cam.look[2] + 8); hemi.intensity = outShot && t > 33.8 ? 1.1 : 1.6;
  // flashlights
  for (const c of ALL) { const l = c.lamp; if (!c.root.visible || c.lampOff) { l.intensity = 0; continue; } c.root.updateMatrixWorld(true); c.pelvis.getWorldPosition(V4); const f = new THREE.Vector3(1, 0, 0).applyQuaternion(c.root.getWorldQuaternion(new THREE.Quaternion())); if (c.lampDir) f.copy(c.lampDir);
    l.position.set(V4.x, V4.y + 0.35, V4.z); l.target.position.set(V4.x + f.x * 8, V4.y - 0.6 + (c.lampUp || 0), V4.z + f.z * 8); l.intensity = (c.lampK == null ? 1 : c.lampK) * (t > 33.8 ? 0 : 90);
    if (l.intensity > 1 && !outShot) beamFx(V4.x + f.x * 0.3, V4.y + 0.35, V4.z + f.z * 0.3, V4.x + f.x * 6, V4.y - 0.4 + (c.lampUp || 0) * 0.75, V4.z + f.z * 6, 0.9 * (l.intensity / 90), '255,240,200', 1.1); }
  return cam;
}

function heroAt(t) { const z0 = 0; hero.lampDir = null; hero.lampUp = 0;
  if (t < 3.2) { const x = walkX(t); runAt(hero, x, z0, walkPose(x * Math.PI / 0.62)); hero.lampUp = 0.3 * Math.sin(t * 1.3); return; }
  if (t < D1) { const x = walkX(t); const turn = ease(prog(t, 3.55, 3.95)); const f = [Math.cos(Math.PI * turn), 0, Math.sin(Math.PI * turn) * 0.3]; runAt(hero, x, z0, t > 4.5 ? mixPose(LOOKBACK, SHOCK, prog(t, 4.5, 4.65)) : breathe(LOOKBACK, t), f); hero.lampUp = 2.5 * prog(t, 3.6, 4.0) * (1 - prog(t, 4.3, 4.7)); return; }
  if (t < TR0) { const x = runX(t); const turn = 1 - ease(prog(t, 5.0, 5.25)); runAt(hero, x, z0, runPose(x * Math.PI / 1.15, clamp((t - 5) * 3)), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)]); return; }
  if (t < TR1) { const x = lerp(runX(TR0), CH1 + 0.3, prog(t, TR0, TR1)); const p = runPose(x * Math.PI / 0.9); p.aL = [0.3, 1.45 + 0.15 * Math.sin(t * 5), 0.2, 0]; p.aR = [0.3, 1.45 - 0.15 * Math.sin(t * 5), 0.2, 0]; p.lean = 0.12; p.L[2] = 0.02; p.R[2] = 0.02; runAt(hero, x, 0, p, [1, 0, 0], strandY(x, x, 0.55) + 0.05); return; }
  for (let k = 0; k < JP.length - 1; k++) { const [a, xa] = JP[k], [b, xb] = JP[k + 1];
    if (t < a) { const x = lerp(CH1 + 0.3, JP[0][1], prog(t, TR1, JP[0][0])); runAt(hero, x, 0, runPose(x * Math.PI / 1.15)); return; }
    if (t < b) { const u = prog(t, a, b); const air = u < 0.82; runAt(hero, lerp(xa, xb, u), 0, air ? mixPose(JUMP, TUCK, Math.sin(Math.PI * u / 0.82) * 0.5) : mixPose(JUMP, CROUCHJ, prog(u, 0.82, 1)), [1, 0, 0], arcY(Math.min(u / 0.82, 1), 0, 1, 0, 0, 1.1) * (air ? 1 : 0)); return; } }
  if (t < TTS[0]) { const x = lerp(73.6, 77.4, prog(t, 17.85, TTS[0])); runAt(hero, x, 0, t < 18.0 ? mixPose(CROUCHJ, runPose(1), prog(t, 17.85, 18.0)) : runPose(x * Math.PI / 1.15)); return; }
  const tx = SHX + 0.6;
  if (t < TTS[1]) { const u = prog(t, TTS[0], TTS[1]); handsAt(hero, [lerp(77.8, tx, u), lerp(1.3, 1.9, u) + 0.4 * Math.sin(Math.PI * u), 0], mixPose(JUMP, HANG(0.3), u), [0.2, 1]); return; }
  if (t < TTS[2]) { const u = prog(t, TTS[1], TTS[2]); const y = lerp(1.9, LOWY + 2.05, ease(u)); handsAt(hero, [tx + 0.05 * Math.sin(t * 3), y, 0], { ...HANG(0.4), L: [0.5, -0.6, 0.25], R: [0.3, -0.4, 0.25] }, [0.05 * Math.sin(t * 3), 1]); return; }
  if (t < TTS[3]) { const u = prog(t, TTS[2], TTS[3]); runAt(hero, lerp(tx, 79.0, u), 0, mixPose(HANG(0.4), CROUCHJ, u), [1, 0, 0], lerp(LOWY + 0.25, LOWY, u)); return; }
  if (t < TTH[0]) { const x = runL(t); let p = runPose(x * Math.PI / 1.15); if (t > 21.6 && t < 22.0) p = mixPose(p, { ...p, aR: [1.4, 0.8, 0.3, 0] }, win(t, 21.6, 22.0, 0.1)); if (t > 21.9) p.aR = [1.6, 0.35, 1.5, 0]; if (t < TTS[3] + 0.15) p = mixPose(CROUCHJ, p, prog(t, TTS[3], TTS[3] + 0.15)); runAt(hero, x, 0, p, [1, 0, 0], LOWY); return; }
  if (t < TTH[1] + 0.15) { const u = prog(t, TTH[0], TTH[1]); const turn = ease(prog(t, TTH[0], TTH[0] + 0.15)); runAt(hero, runL(TTH[0]) + 0.6 * easeOut(prog(t, TTH[0], TTH[0] + 0.3)), 0, THROW(u), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)], LOWY); hero.lampDir = new THREE.Vector3(-1, 0, 0); return; }
  if (t < TSK) { const x = runE(t); const turn = 1 - ease(prog(t, TTH[1] + 0.15, TTH[1] + 0.35)); runAt(hero, x, 0, runPose(x * Math.PI / 1.15), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)], LOWY); return; }
  if (t < 27.0) { const x = Math.min(XE, runE(TSK) + 2.2 * easeOut(prog(t, TSK, 26.3))); runAt(hero, x, 0, mixPose(SKID, EDGE_LOOK(t), prog(t, 26.3, 26.8)), [1, 0, 0], LOWY); return; }
  if (t < 29.5) { runAt(hero, XE, 0, EDGE_LOOK(t), [1, 0, -0.1], LOWY); return; }
  if (t < 32.4) { const turn = ease(prog(t, 29.5, 29.9)); runAt(hero, XE - 0.3 * prog(t, 31.3, 31.8), 0, t > 31.3 ? mixPose(BACKED(t), SHOCK, win(t, 31.3, 32.4, 0.2)) : BACKED(t), [Math.cos(Math.PI * turn * 0.9), 0, 0.4 * Math.sin(Math.PI * turn)], LOWY); hero.lampDir = new THREE.Vector3(-1, 0, 0); return; }
  if (t < TJ[0]) { const turn = ease(prog(t, 32.4, 32.65)); runAt(hero, XE - 0.3 - 0.8 * ease(prog(t, 32.4, 32.9)), 0, mixPose(BACKED(t), CROUCHJ, prog(t, 32.5, 32.9)), [Math.cos(Math.PI * 0.9 * (1 - turn)), 0, 0.4 * Math.sin(Math.PI * (1 - turn))], LOWY); return; }
  if (t < TJ[1]) { const x = lerp(XE - 1.1, XE + 0.3, prog(t, TJ[0], TJ[1])); runAt(hero, x, 0, runPose(x * Math.PI / 1.0), [1, 0, 0], LOWY); return; }
  if (t < TJ[2]) { const u = prog(t, TJ[1], TJ[2]); runAt(hero, lerp(XE + 0.3, OUT0 + 0.8, u), 0, mixPose(mixPose(JUMP, FLY(0.5), clamp(u * 2)), CROUCHJ, prog(u, 0.8, 1)), [1, 0, 0], arcY(t, TJ[1], TJ[2], LOWY, gY(OUT0 + 0.8) + 0.55, 1.8)); return; }
  const gy = x => gY(x) + 0.55;
  if (t < 34.7) { const u = prog(t, TJ[2], 34.7); const x = lerp(OUT0 + 0.8, OUT0 + 2.2, easeOut(u)); const ph = 2 * Math.PI * ease(u); pelAt(hero, [x, gy(x) + 0.35 + 0.15 * Math.sin(Math.PI * u), 0], TUCK, [Math.cos(ph), Math.sin(ph), 0], [-Math.sin(ph), Math.cos(ph), 0]); return; }
  if (t < 35.4) { const u = prog(t, 34.7, 35.4); runAt(hero, OUT0 + 2.3, 0, mixPose(CROUCHJ, LOOKBACK, u), [Math.cos(Math.PI * ease(u)), 0, 0.3 * Math.sin(Math.PI * ease(u))], gy(OUT0 + 2.3)); return; }
  runAt(hero, OUT0 + 2.3, 0, t < 36.3 ? breathe(LOOKBACK, t) : mixPose(LOOKBACK, FIST(t), prog(t, 36.3, 36.8)), [-0.9, 0, 0.45], gy(OUT0 + 2.3));
}

function crewAt(t) {
  const OFF = { A: [-1.1, 0.9], B: [-0.6, -0.8] };
  for (const [c, key] of [[A, 'A'], [B, 'B']]) { const [ox, oz] = OFF[key]; c.lampDir = null; c.lampUp = 0; c.lampK = 1; c.lampOff = false;
    if (t < 3.2) { const x = walkX(t) + ox; runAt(c, x, oz, walkPose(x * Math.PI / 0.62 + 1 + (key === 'B' ? 1 : 0))); c.lampUp = 0.4 * Math.sin(t * 1.1 + ox); continue; }
    if (t < D1) { const x = walkX(t) + ox; const turn = ease(prog(t, 3.4 + 0.08 * ox, 3.8 + 0.08 * ox)); runAt(c, x, oz, t > 4.5 ? mixPose(LOOKBACK, SHOCK, prog(t, 4.5, 4.7)) : breathe(LOOKBACK, t + ox), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)]); c.lampUp = (key === 'B' ? 4.5 : 2.5) * prog(t, 3.2, 3.6) * (1 - prog(t, 4.4, 4.8)); continue; }
    const turn = 1 - ease(prog(t, 5.0, 5.3)); const f0 = [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)];
    if (key === 'A') { const oz2 = lerp(oz, -1.0, prog(t, 5, 7));
      if (t < 8.2) { const x = runX(t, ox, 0.96); runAt(c, x, oz2, runPose(x * Math.PI / 1.15 + 0.7), f0); continue; }
      const x0 = runX(8.2, ox, 0.96);
      if (t < 9.6) { const u = prog(t, 8.2, 8.45); runAt(c, lerp(x0, 19.2, u), lerp(oz2, -1.9, u), u < 1 ? runPose(3 + u * 3) : STUCK(t), [0.6, 0, -0.8]); c.grey = prog(t, 8.5, 8.9); c.tag = c.tagTxt; c.lampDir = new THREE.Vector3(0.3, 0, -1); continue; }
      tagFx(c, t, 9.6, 11.0, 19.2, 1.6, -1.9); continue; }
    if (key === 'B') { const oz2 = lerp(oz, 0.6, prog(t, 5, 7));
      if (t < 11.0) { const x = runX(t, ox + 0.4, 0.94); runAt(c, x, oz2, runPose(x * Math.PI / 1.15 + 2.2, 1, prog(t, 9, 11)), f0); c.lampK = t > 10.5 ? (rnd(Math.floor(t * 18)) > 0.45 ? 1 : 0.1) : 1; continue; }
      const x0 = runX(11.0, ox + 0.4, 0.94);
      if (t < 12.6) { runAt(c, x0 + 0.5 * easeOut(prog(t, 11.0, 11.3)), oz2, t < 11.3 ? mixPose(runPose(2), SCARED(t), prog(t, 11.0, 11.3)) : SCARED(t), [lerp(1, -0.6, ease(prog(t, 11.4, 11.8))), 0, 0.4]); c.lampK = t < 11.6 ? (rnd(Math.floor(t * 22)) > 0.5 ? 0.8 : 0) : 0; c.grey = prog(t, 11.6, 12.0); c.tag = c.tagTxt; continue; }
      tagFx(c, t, 12.6, 14.0, x0 + 0.5, 1.6, oz2); continue; }
  }
}

// ---------- spider meter icon ----------
const spIcon = col => { octx.beginPath(); octx.ellipse(0, 0, 9, 7, 0, 0, 7); octx.fill(); octx.lineWidth = 3; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { octx.beginPath(); octx.moveTo(s * 6, -4 + i * 3); octx.lineTo(s * 14, -10 + i * 5); octx.lineTo(s * 18, -2 + i * 6); octx.stroke(); } };

window.renderFrame = function (t) {
  frameBegin(t);
  const cam = story(t);
  if (t < 33.8) fx.push(['motes', '#c8d0e0', '#9ad0ff', 30, -6]); else fx.push(['motes', '#fff8d0', '#ffffff', 26, 10]);
  // spider footfalls -> small dust; shakes
  let shk = 0.05 * pulse(t, D1, 0.3) + 0.14 * pulse(t, D2, 0.4) + 0.08 * pulse(t, 4.5, 0.2) + 0.07 * pulse(t, 22.7, 0.2) + 0.08 * pulse(t, TTH[2], 0.25) + 0.06 * pulse(t, TJ[2], 0.15);
  if (t > 4.5 && t < 4.65) fx.push(['dust', -4.5, 0, 0, 4.5, 1.4]); if (t > 22.7 && t < 24) fx.push(['dust', 79, LOWY, 0, 22.7, 1.4]); if (t > 34.1 && t < 35.6) fx.push(['dust', OUT0 + 1, gY(OUT0 + 1) + 0.5, 0, TJ[2], 0.8, '200,190,150']);
  if (t > 8.4 && t < 9.8) fx.push(['debris', 19.4, 1.3, -1.9, 8.45, 18, 0.6, ['#e8eef8', '#c8d0e0']]);
  if (t > 31.2 && t < 33) fx.push(['burst', FIRX + 0.5, LOWY + 1, 0, 31.3, 50, '#ffb050', 1.1]);
  if (t > 3.9 && t < 33) { SP.eyes[0].getWorldPosition(V4); fx.push(['glow', V4.x, V4.y, V4.z, 0.55, 'rgba(150,255,90,.3)', t < 4 ? prog(t, 3.35, 3.6) : 1]); }
  if (t > 3.3 && t < 3.9) { SP.eyes[0].getWorldPosition(V4); fx.push(['glow', V4.x, V4.y, V4.z, 0.7, 'rgba(150,255,90,.45)', prog(t, 3.35, 3.6)]); }
  if (t > 24.9 && t < 36.5 && !(t > 29.5 && t < 32.78)) fx.push(['glow', EDGE + 3, LOWY + 3, 0, 6, 'rgba(255,245,220,.35)', 1]);
  render3D(cam, shk, t > 33.8 ? 0.35 : 0.55);
  if ((t > D1 && t < 7.8) || (t > 21.2 && t < 23.4) || (t > 24.9 && t < 26.3)) fx.push(['speed', 0.45]);
  drawFx(t); drawChars(t);
  // A wrapped in silk
  if (t > 9.0 && t < 9.65) { A.root.updateMatrixWorld(true); A.pelvis.getWorldPosition(V4); const q = scrW(V4.x, V4.y + 0.2, V4.z); const k = kAt(q); octx.save(); octx.strokeStyle = 'rgba(235,240,255,.8)'; octx.lineWidth = 2; for (let i = 0; i < 16 * prog(t, 9.0, 9.5); i++) { octx.beginPath(); octx.ellipse(q.x, q.y - (i - 8) * 0.05 * k, 0.32 * k, 0.08 * k, (rnd(i) - 0.5) * 0.6, 0, 7); octx.stroke(); } octx.restore(); }
  vignette(t < 33.8 ? 0.7 : 0.4); lowPoint(t, 27.4, 32.78);
  if (!CLEAN) { topShade(); const hy = TT ? 230 : 160, cy = hy + 190;
    survivorsPill(t, hy, survivors(t), [9.6, 12.6], '1 ESCAPED', TJ[2], D2);
    { const b = sBody(t); hero.pelvis.getWorldPosition(V3); meter(t, hy + 92, prog(t, D1 - 0.1, D1 + 0.1) * (1 - prog(t, 32.78, 33)), clamp(Math.hypot(V3.x - b.x, V3.z - b.z) - 2.5, 0, 40), 22, 'SPIDER', spIcon); }
    cap('3 WENT INTO THE CAVE.', win(t, 0.3, 2.35), cy + 40); cap('SOMETHING WAS WATCHING.', win(t, 2.45, 4.6), cy + 40);
    cap('RUN.', win(t, 5.05, 6.9), cy + 50, RED, 96);
    cap('ONE GOT STUCK.', win(t, 8.5, 10.2), cy + 50); cap('ONE LOST HIS LIGHT.', win(t, 10.8, 12.4), cy + 50);
    cap("DON'T LOOK DOWN.", win(t, 12.5, 14.5), cy + 50, RED, 54); cap('ROCK TO ROCK.', win(t, 14.9, 17.6), cy + 50); cap('DOWN THE THREAD.', win(t, 18.7, 20.9), cy + 50);
    cap('TAKE THE FIRE.', win(t, 21.5, 23.4), cy + 50); cap('BURN THE WAY BACK.', win(t, 23.6, 25.6), cy + 50, RED, 52);
    cap('DEAD END.', win(t, 26.6, 29.3), cy + 50, '#fff', 60); cap('THE FIRE IS DYING.', win(t, 29.4, 31.2), cy + 50); cap('ONE JUMP.', win(t, 31.3, 32.75), cy + 50, RED, 64);
    cap('EVERYONE STOPPED.', win(t, 37.6, 39.5), cy + 50, '#fff', 48); cap("HE DIDN'T.", win(t, 38.2, 39.5), cy + 120, RED, 64); }
  frameEnd(t, 0.35 * pulse(t, D1, 0.25) + 0.9 * pulse(t, D2, 0.35) + 0.5 * pulse(t, TJ[2], 0.3) + 0.4 * pulse(t, TTH[2], 0.2));
};
