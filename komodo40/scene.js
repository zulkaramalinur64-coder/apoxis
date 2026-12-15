// ================= KOMODO ISLAND — 3 explorers, a volcanic island, giant monitor lizards. 40 s =================
const D1 = 5, D2 = 33;
// ---------- layout ----------
const HILL = 42, SLP = 62, LAVA0 = 65, LAVA1 = 79, ST0 = 82, ST1 = 86, IN0 = 92, IN1 = 100.5, SHORE = 118.5;
const ROCKS = [[67.5, 1.6], [70, 2.0], [72.8, 1.5], [75.5, 1.9]];
const P1 = [[81.6, 0.6, 0.2], [85.4, 6.6, 0.5]], P2 = [[88.8, 0.6, 0.3], [86.9, 7.3, -0.5]];
const NETP = new THREE.Vector3(96, 8.2, 0), NETL = 5.6;
const ZIP0 = new THREE.Vector3(42.6, 8.7, 0), ZIP1 = new THREE.Vector3(64.2, 2.9, 0);
const BROCK = [30, -4.6, 3.3];
const ss = u => u * u * (3 - 2 * u);
function gY(x, z = 0) { let y;
  if (x < HILL) y = 6; else if (x < SLP) y = 6 - 5.4 * ss(prog(x, HILL, SLP)); else y = 0.6;
  if (x > LAVA0 && x < LAVA1) y = 0.4;
  if (x > ST0 && x < ST1) y = 0.6 - 1.8 * Math.sin(Math.PI * prog(x, ST0, ST1));
  if (x > IN0 && x < IN1) y = 0.6 - 2.2 * Math.pow(Math.sin(Math.PI * prog(x, IN0, IN1)), 0.6);
  if (x > 104) y = 0.6 - 0.9 * prog(x, 104, SHORE + 2) - (x > SHORE + 2 ? (x - SHORE - 2) * 0.12 : 0);
  return y; }
const WATER = x => (x > ST0 && x < ST1) ? -0.55 : 0;

// ---------- textures ----------
const skyT = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a2a6a'); gr.addColorStop(0.35, '#7a4a8a'); gr.addColorStop(0.62, '#f08a5a'); gr.addColorStop(0.82, '#ffc070'); gr.addColorStop(1, '#ffe0a0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const sandT = TX(512, 512, (g, w, h) => { g.fillStyle = '#d8b880'; g.fillRect(0, 0, w, h); speck(g, w, h, 60000, 0.25); for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(150,110,60,.15)'; g.lineWidth = 3; g.beginPath(); const y = Math.random() * h; g.moveTo(0, y); g.bezierCurveTo(w / 3, y + 10, w * 2 / 3, y - 10, w, y); g.stroke(); } }, [1, 1]);
const lizT = TX(512, 512, (g, w, h) => { g.fillStyle = '#4a4438'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const x = Math.random() * w, y = Math.random() * h, r = 2 + Math.random() * 5; g.fillStyle = `rgba(${Math.random() < 0.35 ? '120,105,80' : '25,22,18'},${0.3 + Math.random() * 0.5})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }, [2, 2]);
const netT = canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#e8dcc0'; g.lineWidth = 3; for (let i = -8; i < 16; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 256, 256); g.stroke(); g.beginPath(); g.moveTo(i * 32, 256); g.lineTo(i * 32 + 256, 0); g.stroke(); } g.fillStyle = '#c8b890'; for (let x = 0; x < w; x += 32) for (let y = 0; y < h; y += 32) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } });
netT.wrapS = netT.wrapT = THREE.RepeatWrapping; netT.repeat.set(3, 5);

// ---------- terrain ----------
const groundM = std(0xffffff, 0.92, 0, { map: sandT, vertexColors: true, flatShading: true });
{ const xs = [], zs = []; for (let x = -40; x <= 140; x += 0.4) xs.push(x); for (let z = -40; z < -12; z += 3) zs.push(z); for (let z = -12; z <= 12; z += 0.5) zs.push(z); for (let z = 15; z <= 40; z += 3) zs.push(z);
  const pos = [], col = [], uv = [], idx = []; const nz = zs.length;
  xs.forEach((x, i) => zs.forEach((z, j) => { let y = gY(x, z); const side = Math.abs(z) > 7 && x < SHORE - 4 ? Math.min(3, (Math.abs(z) - 7) * 0.25) : 0; if (x < HILL - 1 || (x > SLP && x < SHORE - 6)) y += side; if (x > HILL && x < SLP) y = Math.max(y, gY(x) + side);
    const n = (rnd(Math.floor(x * 3) * 7.1 + j * 3.3) - 0.5) * 0.12 + 0.08 * Math.sin(x * 0.9 + z * 0.6); pos.push(x, y + n, z); uv.push(x / 5, z / 5);
    let c = x > 104 ? [1.0, 0.95, 0.85] : x > LAVA0 && x < LAVA1 ? [0.12, 0.1, 0.1] : x < HILL ? [0.45, 0.6, 0.3] : x < SLP ? [0.42, 0.52, 0.3] : [0.62, 0.6, 0.45];
    if (x > IN0 && x < IN1 || x > ST0 && x < ST1) c = [0.5, 0.45, 0.35]; const k = 0.88 + 0.2 * rnd(i * 1.7 + j); col.push(c[0] * k, c[1] * k, c[2] * k); }));
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < nz - 1; j++) { const a = i * nz + j, b = a + nz; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, groundM); m.receiveShadow = true; m.castShadow = true; scene.add(m); }
// water: sea, inlet, stream
const seaM = std(0x2a5a7a, 0.12, 0.35, { transparent: true, opacity: 0.92 });
{ const s = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), seaM); s.rotation.x = -Math.PI / 2; s.position.set(SHORE + 600, 0, 0); s.receiveShadow = true; scene.add(s);
  const i = new THREE.Mesh(new THREE.PlaneGeometry(IN1 - IN0, 80), seaM); i.rotation.x = -Math.PI / 2; i.position.set((IN0 + IN1) / 2, -0.05, 0); scene.add(i);
  const st = new THREE.Mesh(new THREE.PlaneGeometry(ST1 - ST0, 80), std(0x4a7a8a, 0.1, 0.3)); st.rotation.x = -Math.PI / 2; st.position.set((ST0 + ST1) / 2, -0.55, 0); scene.add(st); }
const FOAM = []; for (let k = 0; k < 3; k++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 80), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false })); f.rotation.x = -Math.PI / 2; f.renderOrder = 3; scene.add(f); FOAM.push(f); }
// sun disc
{ const s = new THREE.Mesh(new THREE.CircleGeometry(40, 40), new THREE.MeshBasicMaterial({ color: 0xffd890, fog: false })); s.position.set(900, 60, 30); s.lookAt(0, 30, 0); scene.add(s); }
// ---------- vegetation ----------
const trunkM = std(0x7a5a38, 0.9, 0, { flatShading: true }), frondM = [0x2f7a2a, 0x3a8a30, 0x2a6a24].map(c => std(c, 0.85, 0, { flatShading: true, side: THREE.DoubleSide }));
function palm(base, top, nfr = 8, s = 1) { const g = new THREE.Group(); scene.add(g); const B = new THREE.Vector3(...base), T = new THREE.Vector3(...top); const segs = 7;
  for (let i = 0; i < segs; i++) { const a = B.clone().lerp(T, i / segs), b = B.clone().lerp(T, (i + 1) / segs); const bow = new THREE.Vector3(0, 0, 0); a.y += 0; cylBetween(a.toArray(), b.toArray(), 0.24 * s - i * 0.012, 0.22 * s - i * 0.012, trunkM, 7, g); }
  for (let k = 0; k < nfr; k++) { const a = k / nfr * 6.28 + R(k + base[0]) * 0.4; const L = (2.6 + R(k + base[2]) * 0.8) * s; const fr = new THREE.Mesh(new THREE.ConeGeometry(0.45 * s, L, 4, 1), frondM[k % 3]); fr.scale.z = 0.15; fr.geometry.translate(0, L / 2, 0);
    fr.position.copy(T); fr.rotation.set(0, -a, 0); fr.rotateZ(-(1.15 + R(k) * 0.4)); fr.castShadow = true; g.add(fr); }
  for (let k = 0; k < 3; k++) at(new THREE.Mesh(new THREE.SphereGeometry(0.17 * s, 7, 5), std(0x5a4020, 0.6)), T.x + Math.cos(k * 2) * 0.25, T.y - 0.2, T.z + Math.sin(k * 2) * 0.25);
  return g; }
palm(...P1, 9, 1.1); palm(...P2, 9, 1.1);
palm([ZIP0.x + 0.4, 6, -0.6], [ZIP0.x + 0.2, 12.5, -0.4], 9, 1.2); palm([ZIP1.x + 0.5, 0.6, -0.5], [ZIP1.x + 0.8, 7.5, -0.6], 9, 1.1);
palm([NETP.x, gY(NETP.x - 0) - 0.3, -3.2], [NETP.x + 0.1, NETP.y + 1.6, -2.9], 8, 1.1); palm([NETP.x, -1.4, 3.2], [NETP.x - 0.1, NETP.y + 1.5, 2.9], 8, 1.1);
cylBetween([NETP.x, NETP.y, -3.0], [NETP.x, NETP.y, 3.0], 0.09, 0.09, trunkM, 6);
for (let i = 0; i < 60; i++) { const x = -30 + R(i + 100) * 150; const s_ = R(i + 101) < 0.5 ? -1 : 1; const z = s_ * (6 + R(i + 102) * 22); if (x > SHORE - 2 || (z > 0 && z < 11)) continue; const y = gY(x) + (Math.abs(z) > 7 ? Math.min(3, (Math.abs(z) - 7) * 0.25) : 0); const h = 6 + R(i + 103) * 5; palm([x, y - 0.2, z], [x + (R(i + 104) - 0.5) * 3, y + h, z + (R(i + 105) - 0.5) * 2], 7, 0.9 + R(i) * 0.4); }
{ const L = []; for (let i = 0; i < 220; i++) { const x = -30 + R(i + 200) * 145; const s_ = R(i + 201) < 0.5 ? -1 : 1; const z = s_ * (3.2 + R(i + 202) * 14); if (x > 104 || (x > LAVA0 && x < LAVA1) || (z > 2.5 && z < 10.5 && x > 40)) continue; if (x > HILL - 3 && x < HILL + 1 && Math.abs(z) < 4) continue; const y = gY(x) + (Math.abs(z) > 7 ? Math.min(3, (Math.abs(z) - 7) * 0.25) : 0); L.push([x, y + 0.3, z, R(i) * 3, 0, 0, 0.7 + R(i + 203) * 1.1, 0.8]); }
  instance(new THREE.IcosahedronGeometry(1, 0), std(0x3a7a2e, 0.85, 0, { flatShading: true }), L, true); }
// roots across the path
{ const rm = std(0x5a4028, 0.9, 0, { flatShading: true }); for (const [x, z0, z1, h] of [[11, -2.5, 2, 0.35], [14.5, -3, 1, 0.3], [17.9, -2.4, 0.5, 0.4], [21, -1, 3, 0.3], [24, -3, 2.5, 0.35]]) { const pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8; pts.push(new THREE.Vector3(x + 0.3 * Math.sin(u * 5), 6 + h * Math.sin(Math.PI * u) - 0.05, lerp(z0, z1, u))); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.09, 6), rm); m.castShadow = true; scene.add(m); } }
// B's rock (no exit) + volcanic rocks
const basM = std(0x2a2624, 0.85, 0, { flatShading: true }); const rockGeo = new THREE.DodecahedronGeometry(1, 0);
{ const m = at(new THREE.Mesh(rockGeo, std(0x6a6058, 0.9, 0, { flatShading: true })), BROCK[0], 6 + BROCK[2] * 0.5 - 0.3, BROCK[1]); m.scale.set(1.8, BROCK[2] * 0.6, 1.6); }
for (const [x, h] of ROCKS) { const m = at(new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.0, h + 0.4, 7), basM), x, 0.4 + (h - 0.4) / 2 - 0.2, 0); m.rotation.y = x; const c = at(new THREE.Mesh(rockGeo, basM), x, h - 0.05, 0); c.scale.set(0.85, 0.25, 0.8); }
{ const L = []; for (let i = 0; i < 50; i++) { const x = LAVA0 + R(i + 600) * (LAVA1 - LAVA0); const z = (R(i + 601) - 0.5) * 20; if (Math.abs(z) < 1.4 || (z > 2.5 && z < 10)) continue; L.push([x, 0.5, z, R(i) * 3, R(i + 2), 0, 0.5 + R(i + 602) * 1.4, 0.8 + R(i + 603)]); } instance(rockGeo, basM, L, true); }
{ const lm = new THREE.MeshBasicMaterial({ color: 0xff5a1a }); for (let i = 0; i < 26; i++) { const x = LAVA0 + 0.5 + R(i + 700) * (LAVA1 - LAVA0 - 1); const z = (R(i + 701) - 0.5) * 16; if (Math.abs(z) < 0.9) continue; const m = at(new THREE.Mesh(new THREE.PlaneGeometry(1.6 + R(i + 702) * 2.5, 0.12 + R(i + 703) * 0.2), lm), x, 0.415, z, false); m.rotation.set(-Math.PI / 2, 0, R(i + 704) * 3.14); } }
const VENTS = [[69, 1.6], [71.4, -1.8], [74.2, 1.3], [77, -1.5]];
for (const [x, z] of VENTS) { const l = new THREE.PointLight(0xff5020, 6, 5, 1.5); l.position.set(x, 0.7, z); scene.add(l); at(new THREE.Mesh(new THREE.CircleGeometry(0.4, 10), new THREE.MeshBasicMaterial({ color: 0xff6020 })), x, 0.42, z, false).rotation.x = -Math.PI / 2; }
// zip rope
const ZROPE = new THREE.Mesh(new THREE.BufferGeometry(), std(0x9a8058, 0.9)); ZROPE.castShadow = true; scene.add(ZROPE);
function setZip(p, load) { const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30; const q = ZIP0.clone().lerp(ZIP1, u); q.y -= 0.6 * Math.sin(Math.PI * u); if (p) { const d = Math.abs(q.x - p.x); q.y -= load * Math.exp(-d * d / 30) * Math.sin(Math.PI * u) * 1.4; } pts.push(q); } ZROPE.geometry.dispose(); ZROPE.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.04, 5); }
const zipY = (x, p, load) => { const u = prog(x, ZIP0.x, ZIP1.x); let y = lerp(ZIP0.y, ZIP1.y, u) - 0.6 * Math.sin(Math.PI * u); const d = Math.abs(x - p); return y - load * Math.exp(-d * d / 30) * Math.sin(Math.PI * u) * 1.4; };
// net
const NETG = new THREE.Group(); NETG.position.copy(NETP); scene.add(NETG);
const NETM = new THREE.Mesh(new THREE.PlaneGeometry(1.9, NETL, 6, 10), new THREE.MeshStandardMaterial({ map: netT, alphaMap: null, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.9 })); NETM.position.y = -NETL / 2; NETM.castShadow = true; NETG.add(NETM);
for (let k = 0; k < 6; k++) { const f = at(new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 4), std(0xd0a020, 0.5)), -0.8 + k * 0.32, -NETL + 0.1, 0, true); NETG.add(f); }
// boat
const BOAT = new THREE.Group(); scene.add(BOAT); const SAIL = new THREE.Group(); const OAR = new THREE.Group();
{ const wm = std(0x8a5a30, 0.8, 0, { flatShading: true }), wd = std(0x6a4020, 0.85, 0, { flatShading: true }), wh = std(0xe8e0d0, 0.7, 0, { flatShading: true });
  const bot = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.12, 1.0), wd); bot.position.y = 0.12; BOAT.add(bot);
  for (const s of [-1, 1]) { const sd = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.6, 0.08), wm); sd.position.set(0, 0.42, s * 0.62); sd.rotation.x = s * 0.3; sd.castShadow = true; BOAT.add(sd); const st = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.08, 0.14), wh); st.position.set(0, 0.74, s * 0.72); BOAT.add(st); }
  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.3, 4), wm); bow.rotation.set(0, 0, -Math.PI / 2); bow.rotation.x = Math.PI / 4; bow.position.set(2.3, 0.45, 0); bow.scale.set(1, 1, 0.55); bow.castShadow = true; BOAT.add(bow);
  const sternB = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 1.3), wm); sternB.position.set(-1.78, 0.45, 0); BOAT.add(sternB);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.06, 1.2), wh); seat.position.set(0.2, 0.5, 0); BOAT.add(seat);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 4.2, 6), wd); mast.position.set(0.9, 2.2, 0); BOAT.add(mast);
  SAIL.position.set(0.9, 0.5, 0); BOAT.add(SAIL); const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.2, 0, 0, 3.8, 0, -2.2, 0.2, 0], 3)); sg.computeVertexNormals(); const sm = new THREE.Mesh(sg, std(0xf0e0c0, 0.8, 0, { side: THREE.DoubleSide, emissive: 0x402010, emissiveIntensity: 0.3 })); sm.castShadow = true; SAIL.add(sm);
  scene.add(OAR); cylBetween([0, -1.6, 0], [0, 1.6, 0], 0.035, 0.035, wd, 6, OAR); const bl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.6, 0.22), wd); bl.position.y = -1.7; OAR.add(bl); }

// ================= MONITOR LIZARDS =================
const lizM = std(0xffffff, 0.75, 0.05, { map: lizT, flatShading: true }), bellyM = std(0x8a7a60, 0.8, 0, { flatShading: true }), clawK = std(0x1a1612, 0.4), tongueM = std(0xe8c040, 0.5);
function makeLizard(s = 1) { const root = new THREE.Group(); scene.add(root); const segs = [];
  const SEG = [[0.55, 0.22, 0.24], [0.5, 0.24, 0.3], [0.6, 0.3, 0.42], [0.7, 0.33, 0.48], [0.7, 0.32, 0.46], [0.6, 0.26, 0.36], [0.6, 0.2, 0.26], [0.6, 0.15, 0.18], [0.6, 0.11, 0.12], [0.6, 0.07, 0.07]];
  for (let i = 0; i < SEG.length; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), lizM); m.scale.set(SEG[i][0] * s * 0.75, SEG[i][1] * s, SEG[i][2] * s); m.castShadow = true; scene.add(m); segs.push(m); }
  const head = new THREE.Group(); scene.add(head); const hm = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), lizM); hm.scale.set(0.42 * s, 0.17 * s, 0.2 * s); hm.position.x = 0.25 * s; head.add(hm); hm.castShadow = true;
  const jaw = new THREE.Group(); head.add(jaw); const jm = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), bellyM); jm.scale.set(0.38 * s, 0.08 * s, 0.18 * s); jm.position.set(0.25 * s, -0.08 * s, 0); jaw.add(jm);
  for (const z of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.035 * s, 6, 4), std(0xd0a020, 0.3, 0, { emissive: 0x604000, emissiveIntensity: 0.5 })); e.position.set(0.2 * s, 0.09 * s, z * 0.13 * s); head.add(e); }
  const tongue = new THREE.Group(); tongue.position.set(0.62 * s, -0.03 * s, 0); head.add(tongue); const tb_ = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.4 * s, 4), tongueM); tb_.rotation.z = -Math.PI / 2; tb_.position.x = 0.2 * s; tongue.add(tb_);
  for (const z of [-1, 1]) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.16 * s, 4), tongueM); f.rotation.z = -Math.PI / 2; f.rotation.y = z * 0.35; f.position.set(0.45 * s, 0, z * 0.03); tongue.add(f); }
  const seg = (r0, r1) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, 1, 6), lizM); m.castShadow = true; scene.add(m); return m; };
  const legs = []; for (const [i, node] of [[0, 2], [1, 4]]) for (const z of [-1, 1]) { const foot = new THREE.Group(); scene.add(foot); for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.03 * s, 0.22 * s, 4), clawK); c.rotation.z = -Math.PI / 2; c.position.set(0.12 * s, -0.02, (k - 1.5) * 0.06 * s); c.rotation.y = (k - 1.5) * 0.25; foot.add(c); } const pad = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), lizM); pad.scale.set(0.13 * s, 0.05 * s, 0.12 * s); foot.add(pad);
    legs.push({ i, z, node, up: seg(0.12 * s, 0.1 * s), lo: seg(0.09 * s, 0.07 * s), foot, kn: (() => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1 * s, 0), lizM); scene.add(m); return m; })() }); }
  return { root, segs, head, jaw, tongue, legs, s }; }
const LZ = [makeLizard(1.35), makeLizard(1.2), makeLizard(1.15)];
const LK = [
  [[0, -15, 0], [3.8, -12, 0.5], [4.4, -8, 0.3], [5.1, -7.5, 0], [8, 8, 0.6], [11, 26, -0.5], [12.6, 40.5, 0.4], [13.3, 41.2, 0.4], [16.5, 60, 0.5], [19, 74, 1.5], [21, 84, 1.2], [23.2, 92, 1.5], [25, 100.5, 1.0], [27, 104, 1.0], [30, 108, 1.2], [32.7, 111.0, 0.6], [33.3, 113.3, 0.3], [34.2, 116.6, 0.1], [40.5, 117.0, 0.2]],
  [[0, -15, -2.4], [4.4, -9, -2], [5.1, -8.5, -2], [8.6, 15.0, -1.6], [9.3, 16.6, -1.4], [11.5, 16.8, -1.3], [15, 40, 0.5], [18.5, 60, -1.5], [22, 76, -1.6], [25, 92, -2], [27.5, 101, -2.2], [30, 106, -2.5], [32.7, 109.5, -2.8], [34.2, 116.2, -2.4], [40.5, 116.5, -2.6]],
  [[0, -15, 2.4], [4.4, -9.5, 2.5], [5.1, -9, 2.5], [10.3, 26.8, -2.2], [11.3, 28.6, -2.6], [12.6, 31.5, -2.2], [14.0, 32.0, -4.4], [15.4, 30.2, -6.6], [17.0, 28.2, -5.0], [18.5, 28.7, -2.8], [20, 31.6, -2.6], [40.5, 31.6, -2.6]]];
const LZB = LK.map(K => { const X = smoothTable(t => kf(K, t, 1), 14), Z = smoothTable(t => kf(K, t, 2), 14); const RY = smoothTable(t => { const dx = kf(K, t + 0.15, 1) - kf(K, t - 0.15, 1), dz = kf(K, t + 0.15, 2) - kf(K, t - 0.15, 2); return Math.hypot(dx, dz) < 0.05 ? NaN : Math.atan2(-dz, dx); }, 1);
  // unwrap + fill NaNs, then smooth
  let last = 0; for (let i = 0; i < RY.length; i++) { if (isNaN(RY[i])) RY[i] = last; else { while (RY[i] - last > Math.PI) RY[i] -= 2 * Math.PI; while (RY[i] - last < -Math.PI) RY[i] += 2 * Math.PI; last = RY[i]; } }
  const RYs = smoothTable(t => tb(RY, t), 20); return t => ({ x: tb(X, t), z: tb(Z, t), ry: tb(RYs, t) }); });
const LGS = LZ.map((L, k) => makeGait(LZB[k], L.legs.map(lg => ({ ox: lg.i === 0 ? 0.55 * L.s : -0.75 * L.s, oz: lg.z * 0.62 * L.s, ph: lg.i === 0 ? (lg.z > 0 ? 0 : 0.5) : (lg.z > 0 ? 0.5 : 0) })), 1.1 * L.s, 0.42));
const lGround = (x, z) => { const y = gY(x, z); const w = (x > IN0 && x < IN1) || x > SHORE ? -0.35 : x > ST0 && x < ST1 ? -0.8 : -99; return Math.max(y, w); };
function poseLizard(k, t) { const L = LZ[k], s = L.s; const b = LZB[k](t); const G = LGS[k]; const spd = tb(G.SP, t); const dd = tb(G.D, t);
  const und = 0.12 * s * clamp(spd / 3) + 0.03 * s; const ph = dd / (1.1 * s) * Math.PI * 2;
  const c = Math.cos(b.ry), sn = Math.sin(b.ry); const fwd = new THREE.Vector3(c, 0, -sn), side = new THREE.Vector3(sn, 0, c);
  const hiss = k === 0 ? Math.max(win(t, 4.3, 5.1, 0.15), win(t, 12.5, 13.3, 0.15), win(t, 34.4, 36.5, 0.3), win(t, 31.0, 31.8, 0.15)) : k === 1 ? Math.max(win(t, 9.3, 10.5, 0.2), win(t, 34.6, 36.6, 0.3)) : win(t, 11.4, 12.4, 0.2);
  const lift = 0.45 * s + 0.4 * s * hiss;
  const node = i => { const d = (2 - i) * 0.55 * s; const wz = und * Math.sin(ph - i * 0.75) * (0.4 + i * 0.12); const p = new THREE.Vector3(b.x, 0, b.z).addScaledVector(fwd, d).addScaledVector(side, wz); const g = lGround(p.x, p.z); p.y = g + Math.max(0.08 * s, lift * (1 - Math.max(0, i - 4) * 0.22)) + (i < 2 ? 0.15 * s * hiss : 0); return p; };
  const N = []; for (let i = 0; i <= 10; i++) N.push(node(i));
  for (let i = 0; i < 10; i++) { const m = L.segs[i]; m.position.copy(N[i]).lerp(N[i + 1], 0.5); const d = N[i].clone().sub(N[i + 1]); m.rotation.set(0, Math.atan2(-d.z, d.x), Math.atan2(d.y, Math.hypot(d.x, d.z))); m.rotation.order = 'YZX'; }
  const hd = N[0].clone().sub(N[1]).normalize(); L.head.position.copy(N[0]).addScaledVector(hd, 0.12 * s); L.head.rotation.order = 'YZX'; L.head.rotation.set(0, Math.atan2(-hd.z, hd.x) + 0.15 * Math.sin(t * 2.3 + k), 0.12 * hiss + Math.atan2(hd.y, Math.hypot(hd.x, hd.z)));
  L.jaw.rotation.z = -0.5 * hiss * (0.7 + 0.3 * Math.sin(t * 20));
  const tf = (t * 1.3 + k * 0.37) % 1; const out = tf < 0.18 ? Math.sin(Math.PI * tf / 0.18) : 0; L.tongue.scale.x = 0.05 + out * 1.1 + hiss * 0.6; L.tongue.rotation.y = 0.2 * Math.sin(t * 40);
  L.legs.forEach((lg, j) => { const hip = N[lg.node].clone().addScaledVector(side, lg.z * 0.25 * s); hip.y -= 0.05 * s; const f = G.foot(t, j); const ft = new THREE.Vector3(f.x, lGround(f.x, f.z) + 0.04 + 0.25 * s * f.lift, f.z);
    if (lGround(f.x, f.z) < gY(f.x, f.z) + 0.01 && ((f.x > IN0 && f.x < IN1) || f.x > SHORE || (f.x > ST0 && f.x < ST1))) { ft.y = hip.y - 0.25 * s + 0.2 * Math.sin(t * 9 + j * 1.6); ft.addScaledVector(fwd, 0.3 * Math.sin(t * 9 + j * 1.6)); }
    const kn = new THREE.Vector3(); const pole = side.clone().multiplyScalar(lg.z).add(new THREE.Vector3(0, 0.8, 0)); const e = ik2(hip, ft, 0.42 * s, 0.42 * s, pole, kn); place(lg.up, hip, kn); place(lg.lo, kn, e); lg.kn.position.copy(kn); lg.foot.position.copy(e); lg.foot.rotation.set(0, b.ry + lg.z * 0.4, 0); });
  return b; }

// ---------- lights ----------
scene.background = skyT; scene.fog = new THREE.FogExp2(0xf0b080, 0.006);
const hemi = new THREE.HemisphereLight(0xffd8b0, 0x5a6a40, 1.25); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffc080, 3.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 140 }); sun.shadow.bias = -0.0006; scene.add(sun, sun.target);
renderer.toneMappingExposure = 1.0;

// ---------- characters ----------
const [A, B] = makeCrew([{ acc: 'hat', tag: 'TRIPPED', bulk: 0.1 }, { acc: 'glasses', tag: 'NO EXIT', bulk: 0.06 }]);

// ---------- timeline ----------
const V = 6.0, X0 = -1 + 1.1 * 3.2;
const walkX = t => -1 + 1.1 * Math.min(t, 3.2);
const runX = (t, off = 0, k = 1) => (t < 5.4 ? X0 + k * V * Math.pow(Math.max(0, t - 5), 2) / 0.8 : X0 + k * V * (t - 5.2)) + off;
const TZ = [11.75, 12.05, 14.6, 14.9];                // leap, hook, release, land
const zipX = t => lerp(42.9, 62.6, Math.pow(prog(t, TZ[1], TZ[2]), 1.25));
const JP = [[15.3, 65.6, 0.6], [15.85, 67.5, 1.6], [16.4, 70, 2.0], [16.95, 72.8, 1.5], [17.5, 75.5, 1.9], [18.05, 78.5, 0.6]];
const TPL = [18.6, 19.3, 19.85, 20.05, 20.45];        // run up palm1, kick, hit palm2, push, land
const TNT = [20.9, 21.2, 22.55, 23.05];               // leap to net, grab, release, land
const netA = t => t < TNT[1] ? -0.55 * prog(t, 20.6, TNT[1]) : t < TNT[2] ? lerp(-0.55, 0.68, ease(prog(t, TNT[1], TNT[2] + 0.1))) : 0.68 * Math.cos((t - TNT[2]) * 2.2) * Math.exp(-(t - TNT[2]) * 0.6);
const netPt = (d, a) => new THREE.Vector3(NETP.x + Math.sin(a) * d, NETP.y - Math.cos(a) * d, 0);
const TBT = [25.0, 32.9, 33.05, 33.45, 33.9, 34.7];   // reach boat, frees, leap, land, oar, pushed off
const boatX = t => t < 25.4 ? 115.4 : t < 32.9 ? 115.4 + 0.5 * prog(t, 25.4, 32.9) + 0.08 * Math.sin(t * 9) * (t < 32.7 ? 1 : 0) * 0 + RAMP(t) : t < 33.5 ? 115.9 + 2.3 * ease(prog(t, 32.9, 33.5)) + RAMP(32.9) : 118.2 + RAMP(32.9) + 1.6 * (t - 33.5) + 0.32 * Math.pow(t - 33.5, 2);
const PUSHES = [26.2, 27.4, 28.5, 29.7, 30.7, 31.6, 32.4];
const RAMP = t => PUSHES.reduce((s, p) => s + 0.07 * easeOut(prog(t, p, p + 0.25)), 0);
const boatY = (t, x) => { const sand = gY(x - 1.2) - 0.05; const fl = 0.02 * Math.sin(t * 1.8) - 0.12; return t < 33.3 ? Math.max(sand, fl) : lerp(Math.max(sand, fl), fl, prog(t, 33.3, 33.6)); };
function survivors(t) { return 3 - (t > 9.0) - (t > 11.6); }

const SHOVE = (t, k) => ({ lean: 0.85 + 0.1 * k, head: -0.1, L: [0.9 + 0.15 * k, -0.6, 0.18], R: [-0.35, -0.2, 0.18], aL: [1.45, 0.25, 0.4 - 0.3 * k, 0], aR: [1.45, 0.25, 0.4 - 0.3 * k, 0] });
const HOOK = t => ({ lean: 0.05, head: -0.2, L: [0.5 + 0.2 * Math.sin(t * 3), -0.6, 0.12], R: [0.2, -0.3, 0.12], aL: [0.2, 2.8, 0.25, 0], aR: [0.2, 2.8, 0.25, 0] });
const POLE = u => ({ lean: 0.45, head: -0.15, L: [0.5, -0.4, 0.2], R: [-0.3, -0.1, 0.2], aL: [lerp(1.6, 0.6, u), 0.3, 0.5, 0], aR: [lerp(1.2, 0.3, u), 0.3, 0.3, 0] });

function story(t) { reset(); fx = [];
  heroAt(t); crewAt(t);
  LZ.forEach((L, k) => poseLizard(k, t));
  // zip rope
  { hero.root.updateMatrixWorld(true); const onZ = t > TZ[1] && t < TZ[2] + 0.1; hero.arms.L.hand.getWorldPosition(V4); setZip(onZ ? V4 : null, onZ ? 1 : 0); }
  // net swing
  NETG.rotation.z = netA(t);
  // boat + oar + sail
  { const x = boatX(t); BOAT.position.set(x, boatY(t, x), 0); BOAT.rotation.set(0.03 * Math.sin(t * 1.5) * (t > 33.3 ? 1 : 0), 0, t < 33.3 ? -0.04 : 0.02 * Math.sin(t * 1.1));
    SAIL.scale.set(1, 0.05 + 0.95 * ease(prog(t, 35.0, 36.0)), 1); SAIL.rotation.y = 0.3 * prog(t, 35, 36.2);
    if (t < TBT[4]) { OAR.position.set(x - 0.2, BOAT.position.y + 0.6, 0.3); OAR.rotation.set(Math.PI / 2, 0, 0.1); } else { hero.root.updateMatrixWorld(true); hero.arms.L.hand.getWorldPosition(V3); hero.arms.R.hand.getWorldPosition(V4); const m = V3.clone().add(V4).multiplyScalar(0.5); OAR.position.copy(m); const u = prog(t, TBT[4], TBT[5]); OAR.rotation.set(0.5, 0, t < TBT[5] + 0.3 ? -0.5 - 0.3 * u : -0.2 + 0.5 * Math.sin(t * 2.2)); } }
  FOAM.forEach((f, k) => { const p = ((t * 0.18 + k / 3) % 1); f.position.set(SHORE + 2 - p * 4, 0.02, 0); f.material.opacity = 0.55 * Math.sin(Math.PI * p); f.scale.x = 1 + p; });
  // ---- camera ----
  hero.root.updateMatrixWorld(true); hero.pelvis.getWorldPosition(V3); const hx = V3.x, hy = V3.y, hz = V3.z;
  let cam; const bxx = boatX(t);
  if (t < 2.4) { const x = walkX(t); cam = { cp: [x + 5.5, 7.6, 3.6], look: [x - 1.2, 6.9, 0.2], fov: 56 }; }
  else if (t < 4.0) { const x = walkX(t); cam = { cp: [x + 2.8, 6.9, 2.4], look: [-6, 7.0, 0.5], fov: 58 }; }
  else if (t < D1) cam = { cp: [-2, 6.7, 3.8], look: [-7.5, 6.6, 0.5], fov: 60 };
  else if (t < 7.6) cam = { cp: [hx + 6, 7.8, 3.2], look: [hx - 4, 6.9, 0.2], fov: 58 };
  else if (t < 9.6) cam = { cp: [19.6, 7.7, 5.0], look: [18.4, 6.6, -0.8], fov: 58 };
  else if (t < 11.6) cam = { cp: [34.5, 8.8, 3.5], look: [29.5, 8.0, -3.6], fov: 58 };
  else if (t < 12.3) cam = { cp: [hx + 4, 8.8, 3.6], look: [hx - 1.5, 8.2, 0], fov: 58 };
  else if (t < TZ[2]) cam = { cp: [hx - 1.0, hy + 3.2, 9.0], look: [hx + 1.2, hy - 0.2, 0], fov: 60 };
  else if (t < 18.1) cam = { cp: [hx - 0.6, 6.0, 8.0], look: [hx + 0.9, 1.6, 0], fov: 60 };
  else if (t < TPL[4]) cam = { cp: [hx + 0.5, 3.8, 9.0], look: [hx + 1.0, 3.4, 0], fov: 60 };
  else if (t < TNT[3]) cam = { cp: [hx * 0.7 + 96 * 0.3, 3.2, 10.5], look: [hx * 0.7 + 96 * 0.3, 4.0, 0], fov: 62 };
  else if (t < TBT[0]) cam = { cp: [hx + 4.5, 1.8, 4.5], look: [hx - 1, 1.2, 0], fov: 58 };
  else if (t < 28.4) cam = { cp: [bxx + 3.8, 1.3, 3.8], look: [bxx - 1.5, 0.8, 0], fov: 58 };
  else if (t < 30.8) cam = { cp: [bxx + 1.8, 1.0, 2.6], look: [104, 1.0, -0.2], fov: 60 };
  else if (t < 32.78) cam = { cp: [bxx + 4.5, 1.6, -3.2], look: [bxx - 3.5, 0.7, 0.5], fov: 58 };
  else if (t < 34.8) cam = { cp: [bxx - 4.5, 1.6, 4.4], look: [bxx, 0.8, 0], fov: 60 };
  else if (t < 36.8) cam = { cp: [bxx - 6.0, 1.2, 3.4], look: [bxx + 3.0, 1.6, 0.4], fov: 58 };
  else cam = { cp: [113.5, 1.5, 2.6], look: [bxx + 4, 1.4, 0.4], fov: 56 };
  sun.target.position.set(...cam.look); sun.position.set(cam.look[0] + 30, cam.look[1] + 14, cam.look[2] + 12);
  return cam;
}

function heroAt(t) { const z0 = 0;
  if (t < 3.2) { const x = walkX(t); runAt(hero, x, z0, walkPose(x * Math.PI / 0.62)); return; }
  if (t < D1) { const x = walkX(t); const turn = ease(prog(t, 3.5, 3.9)); runAt(hero, x, z0, t > 4.4 ? mixPose(LOOKBACK, SHOCK, prog(t, 4.4, 4.55)) : breathe(LOOKBACK, t), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)]); return; }
  if (t < TZ[0]) { const x = runX(t); const turn = 1 - ease(prog(t, 5.0, 5.25)); let p = runPose(x * Math.PI / 1.15, clamp((t - 5) * 3)); let y = gY(x); for (const rx of [11, 14.5, 17.9, 21, 24]) { const u = prog(x, rx - 0.9, rx + 0.9); if (u > 0 && u < 1) { y += 0.55 * Math.sin(Math.PI * u); p = mixPose(p, JUMP, Math.sin(Math.PI * u) * 0.6); } } runAt(hero, x, z0, p, [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)], y); return; }
  if (t < TZ[1]) { const u = prog(t, TZ[0], TZ[1]); const x = lerp(runX(TZ[0]), 42.9, u); runAt(hero, x, 0, mixPose(JUMP, HOOK(t), u), [1, 0, 0], arcY(u, 0, 1, 6, zipY(42.9, 42.9, 1) - 1.5, 0.4)); return; }
  if (t < TZ[2]) { const x = zipX(t); runAt(hero, x, 0, HOOK(t), [1, 0, 0.1 * Math.sin(t * 3)], zipY(x, x, 1) - 1.5); return; }
  if (t < TZ[3]) { const u = prog(t, TZ[2], TZ[3]); const x = lerp(62.6, 63.6, u); runAt(hero, x, 0, mixPose(HOOK(t), CROUCHJ, u), [1, 0, 0], lerp(zipY(62.6, 62.6, 1) - 1.5, 0.6, u * u)); return; }
  if (t < JP[0][0]) { const x = lerp(63.6, 65.6, prog(t, TZ[3], JP[0][0])); runAt(hero, x, 0, t < TZ[3] + 0.15 ? mixPose(CROUCHJ, runPose(1), prog(t, TZ[3], TZ[3] + 0.15)) : runPose(x * Math.PI / 1.15), [1, 0, 0], 0.6); return; }
  for (let k = 0; k < JP.length - 1; k++) { const [a, xa, ya] = JP[k], [b, xb, yb] = JP[k + 1]; if (t < b) { const u = prog(t, a, b); const air = u < 0.8; runAt(hero, air ? lerp(xa, xb, u / 0.8) : xb, 0, air ? mixPose(JUMP, TUCK, Math.sin(Math.PI * u / 0.8) * 0.5) : mixPose(CROUCHJ, runPose(1), prog(u, 0.8, 1)), [1, 0, 0], air ? arcY(u, 0, 0.8, ya, yb, 1.0) : yb); return; } }
  if (t < TPL[0]) { const x = lerp(78.5, 81.6, prog(t, 18.05, TPL[0])); runAt(hero, x, 0, runPose(x * Math.PI / 1.15), [1, 0, 0], 0.6); return; }
  const trunk = (P, u) => new THREE.Vector3(...P[0]).lerp(new THREE.Vector3(...P[1]), u);
  if (t < TPL[1]) { const u = prog(t, TPL[0], TPL[1]); const p = trunk(P1, lerp(0.02, 0.42, u)); const pp = runPose(u * 9); pp.lean = 0.45; runAt(hero, p.x, p.z, pp, [1, 0, 0], p.y + 0.05); return; }
  const k1 = trunk(P1, 0.42), k2 = trunk(P2, 0.36);
  if (t < TPL[2]) { const u = prog(t, TPL[1], TPL[2]); runAt(hero, lerp(k1.x, k2.x - 0.5, u), lerp(k1.z, k2.z, u), mixPose(JUMP, FLY(0.4), Math.sin(Math.PI * u)), [1, 0, 0], arcY(u, 0, 1, k1.y, k2.y - 0.6, 1.2)); return; }
  if (t < TPL[3]) { runAt(hero, k2.x - 0.55, k2.z, { ...CROUCHJ, lean: -0.1, L: [1.4, -1.6, 0.14], R: [0.6, -0.9, 0.14] }, [1, 0, 0], k2.y - 0.6); return; }
  if (t < TPL[4]) { const u = prog(t, TPL[3], TPL[4]); runAt(hero, lerp(k2.x - 0.55, 90.6, u), lerp(k2.z, 0, u), mixPose(FLY(0.6), CROUCHJ, prog(u, 0.7, 1)), [1, 0, 0.2], arcY(u, 0, 1, k2.y - 0.6, 0.6, 0.8)); return; }
  if (t < TNT[0]) { const x = lerp(90.6, 92.0, prog(t, TPL[4], TNT[0])); runAt(hero, x, 0, t < TPL[4] + 0.15 ? mixPose(CROUCHJ, runPose(1), prog(t, TPL[4], TPL[4] + 0.15)) : runPose(x * Math.PI / 1.15), [1, 0, 0], gY(x)); return; }
  if (t < TNT[1]) { const u = prog(t, TNT[0], TNT[1]); const p = netPt(5.0, netA(TNT[1])); runAt(hero, lerp(92.0, p.x, u), 0.35 * u, mixPose(JUMP, HANG(0.3), u), [1, 0, 0], arcY(u, 0, 1, gY(92), p.y - 2.15, 0.6)); return; }
  if (t < TNT[2]) { const a = netA(t); const p = netPt(5.0, a); const pp = HANG(0.3 + 0.3 * Math.sin(t * 3)); runAt(hero, p.x, 0.35, pp, [Math.cos(a), Math.sin(a) * 0.4, 0], p.y - 2.15); return; }
  if (t < TNT[3]) { const u = prog(t, TNT[2], TNT[3]); const p0 = netPt(5.0, netA(TNT[2])); runAt(hero, lerp(p0.x, 102.5, u), lerp(0.35, 0, u), mixPose(FLY(0.6), CROUCHJ, prog(u, 0.75, 1)), [1, 0, 0], arcY(u, 0, 1, p0.y - 2.15, gY(102.5), 0.7)); return; }
  if (t < TBT[0]) { const x = lerp(102.5, 113.6, prog(t, TNT[3], TBT[0])); runAt(hero, x, 0, t < TNT[3] + 0.15 ? mixPose(CROUCHJ, runPose(1), prog(t, TNT[3], TNT[3] + 0.15)) : runPose(x * Math.PI / 1.15), [1, 0, 0]); return; }
  const bx_ = boatX(t);
  if (t < 25.4) { runAt(hero, bx_ - 1.85, 0, mixPose(runPose(1), SHOVE(t, 0), prog(t, TBT[0], 25.3)), [1, 0, 0]); return; }
  if (t < TBT[1]) { let k = 0; for (const p of PUSHES) k = Math.max(k, win(t, p - 0.25, p + 0.35, 0.15)); const look = Math.max(win(t, 28.6, 29.5, 0.2), win(t, 30.9, 31.5, 0.2)); const pose = mixPose(SHOVE(t, k), LOOKBACK, look * 0.7); runAt(hero, bx_ - 1.85 - 0.15 * k, 0, pose, [1, 0, 0.3 * look]); return; }
  if (t < TBT[2]) { runAt(hero, bx_ - 1.9, 0, SHOVE(t, 1), [1, 0, 0]); return; }
  if (t < TBT[3]) { const u = prog(t, TBT[2], TBT[3]); runAt(hero, lerp(boatX(TBT[2]) - 1.9, bx_ - 0.6, u), 0, mixPose(JUMP, CROUCHJ, prog(u, 0.6, 1)), [1, 0, 0], arcY(u, 0, 1, gY(boatX(TBT[2]) - 1.9), boatY(t, bx_) + 0.2, 0.9)); return; }
  const by = BOAT.position.y || boatY(t, bx_);
  if (t < TBT[4]) { runAt(hero, bx_ - 0.6, 0, CROUCHJ, [1, 0, 0], boatY(t, bx_) + 0.2); return; }
  if (t < TBT[5] + 0.4) { const u = prog(t, TBT[4], TBT[5]); runAt(hero, bx_ - 0.9, 0.25, POLE(u), [-1, 0, 0.2], boatY(t, bx_) + 0.2); return; }
  if (t < 36.0) { const u = ease(prog(t, TBT[5] + 0.4, 35.2)); runAt(hero, bx_ - 1.1, 0, mixPose(POLE(1), LOOKBACK, u), [-1, 0, 0.3], boatY(t, bx_) + 0.2); return; }
  runAt(hero, bx_ - 1.1, 0, t < 36.6 ? breathe(LOOKBACK, t) : mixPose(LOOKBACK, FIST(t), prog(t, 36.6, 37.1)), [-0.95, 0, 0.3], boatY(t, bx_) + 0.2);
}

function crewAt(t) {
  const OFF = { A: [-1.1, -1.0], B: [-0.6, 1.0] };
  for (const [c, key] of [[A, 'A'], [B, 'B']]) { const [ox, oz] = OFF[key];
    if (t < 3.2) { const x = walkX(t) + ox; runAt(c, x, oz, walkPose(x * Math.PI / 0.62 + 1 + (key === 'B' ? 1 : 0))); continue; }
    if (t < D1) { const x = walkX(t) + ox; const turn = ease(prog(t, 3.4 + 0.08 * ox, 3.8 + 0.08 * ox)); runAt(c, x, oz, t > 4.4 ? mixPose(LOOKBACK, SHOCK, prog(t, 4.4, 4.6)) : breathe(LOOKBACK, t + ox), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)]); continue; }
    const turn = 1 - ease(prog(t, 5.0, 5.3)); const f0 = [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)];
    if (key === 'A') { const oz2 = lerp(oz, -1.0, prog(t, 5, 7));
      if (t < 8.0) { const x = Math.min(17.6, runX(t, ox - 0.2, 0.97)); runAt(c, x, oz2, runPose(x * Math.PI / 1.15 + 0.7), f0); continue; }
      const x0 = 17.6;
      if (t < 8.35) { const u = prog(t, 8.0, 8.35); pelAt(c, [x0 + 0.9 * u, 6 + lerp(0.95, 0.2, u * u), oz2], mixPose(runPose(2), PRONE, u), [lerp(1, 0, u), -u, 0], [u, 1 - u, 0]); continue; }
      if (t < 8.9) { pelAt(c, [x0 + 0.9, 6.2, oz2], PRONE, [0, -1, 0], [1, 0, 0]); continue; }
      { const u = prog(t, 8.9, 9.3); runAt(c, x0 + 0.6, oz2 + 0.2, COWER(t), [-1, 0, 0.3], 6); c.grey = prog(t, 9.0, 9.4); if (t > 9.3 && t < 11.2) c.tag = c.tagTxt; continue; } }
    if (key === 'B') { const oz2 = lerp(oz, 1.0, prog(t, 5, 7));
      if (t < 9.3) { const x = runX(t, ox + 0.3, 0.95); runAt(c, x, oz2, runPose(x * Math.PI / 1.15 + 2.2), f0); continue; }
      const x0 = runX(9.3, ox + 0.3, 0.95);
      if (t < 10.2) { const u = prog(t, 9.3, 10.2); const x = lerp(x0, BROCK[0] - 1.3, u), z = lerp(oz2, BROCK[1] + 0.6, u); runAt(c, x, z, runPose(x * Math.PI / 1.15 + 2), [0.6, 0, -0.8]); continue; }
      if (t < 11.2) { const u = prog(t, 10.2, 11.2); runAt(c, lerp(BROCK[0] - 1.3, BROCK[0] - 0.2, u), lerp(BROCK[1] + 0.6, BROCK[1], u), CLIMB(u), [0.6, 0, -0.8], 6 + BROCK[2] * ease(u) - 0.25); continue; }
      if (t < 11.6) { runAt(c, BROCK[0] - 0.2, BROCK[1], mixPose(CLIMB(1), SHOCK, prog(t, 11.2, 11.4)), [0.8, 0, 0.6], 6 + BROCK[2] - 0.25); continue; }
      runAt(c, BROCK[0] - 0.2, BROCK[1], COWER(t), [0.8, 0, 0.6], 6 + BROCK[2] - 0.25); c.grey = prog(t, 11.6, 12.0); if (t > 11.8 && t < 13.6) c.tag = c.tagTxt; continue; }
  }
}

// ---------- lizard meter icon ----------
const lIcon = col => { octx.beginPath(); octx.ellipse(-2, 0, 10, 4, 0, 0, 7); octx.fill(); octx.beginPath(); octx.ellipse(10, -1, 6, 3, 0, 0, 7); octx.fill(); octx.lineWidth = 3; octx.beginPath(); octx.moveTo(-10, 0); octx.quadraticCurveTo(-18, 4, -22, -2); octx.stroke(); for (const [x, s] of [[-6, 1], [-6, -1], [4, 1], [4, -1]]) { octx.beginPath(); octx.moveTo(x, 0); octx.lineTo(x + 3, s * 8); octx.stroke(); } };

window.renderFrame = function (t) {
  frameBegin(t);
  const cam = story(t);
  fx.push(['motes', '#ffe0a0', '#ffffff', 30, -10]);
  let shk = 0.05 * pulse(t, D1, 0.3) + 0.16 * pulse(t, D2, 0.4) + 0.05 * pulse(t, 4.4, 0.25) + 0.05 * pulse(t, TZ[3], 0.2) + PUSHES.reduce((s, p) => s + 0.03 * pulse(t, p, 0.2), 0) + 0.04 * pulse(t, TBT[3], 0.2);
  if (t > 4.3 && t < 5.6) fx.push(['debris', -8, 6.5, 0, 4.4, 20, 0.6, ['#3a7a2e', '#5a9a3a', '#2a5a20']]);
  if (t > 8.0 && t < 9.4) fx.push(['dust', 18.3, 6, -1.0, 8.3, 0.7, '160,140,100']);
  if (t > TZ[1] && t < TZ[2]) { hero.arms.L.hand.getWorldPosition(V4); if (Math.floor(t * 20) % 2 === 0) fx.push(['burst', V4.x, V4.y + 0.1, V4.z, t - 0.02, 4, '#ffd8a0', 0.25]); }
  for (const [x, z] of VENTS) fx.push(['flame', x, 0.45, z, 0.5, 0.5]);
  for (const [a, xa, ya] of JP.slice(1)) if (t > a - 0.1 && t < a + 1.2) fx.push(['dust', xa, ya, 0, a - 0.05, 0.35, '90,80,75']);
  if (t > TZ[3] && t < TZ[3] + 1.4) fx.push(['dust', 63.6, 0.6, 0, TZ[3], 0.6, '170,150,110']);
  if (t > TPL[3] - 0.05 && t < TPL[3] + 1.0) fx.push(['debris', 88.2, 3.0, 0.0, TPL[3], 12, 0.5, ['#6a5a38', '#3a7a2e']]);
  if (t > TNT[3] && t < TNT[3] + 1.4) fx.push(['dust', 102.5, 0.6, 0, TNT[3], 0.6, '220,200,150']);
  for (let k = 0; k < 3; k++) { const b = LZB[k](t); if ((b.x > IN0 && b.x < IN1) || (b.x > SHORE - 0.5 && t > 33.6)) fx.push(['splash', b.x + 0.8, 0.02, b.z, Math.floor(t * 2.5) / 2.5, 0.45]); }
  for (const p of PUSHES) if (t > p && t < p + 1.2) fx.push(['dust', boatX(t) - 1.2, gY(boatX(t) - 1.2), 0.6, p, 0.45, '220,200,150']);
  if (t > 32.9 && t < 34.4) fx.push(['splash', boatX(t) + 1.6, 0.02, 0, 33.0, 1.0]);
  if (t > 33.4 && t < 35.4) fx.push(['splash', boatX(t) + 1.8, 0.02, 0, Math.floor(t * 2) / 2, 0.5]);
  render3D(cam, shk, 0.35);
  if ((t > D1 && t < 7.6) || (t > TZ[1] && t < TZ[2])) fx.push(['speed', 0.45]);
  drawFx(t); drawChars(t);
  vignette(0.45); lowPoint(t, 26.4, 32.78);
  if (!CLEAN) { topShade(); const hy = TT ? 230 : 160, cy = hy + 190;
    survivorsPill(t, hy, survivors(t), [9.0, 11.6], '1 ESCAPED', TBT[5], D2);
    { hero.pelvis.getWorldPosition(V3); const b = LZB[0](t); meter(t, hy + 92, prog(t, D1 - 0.1, D1 + 0.1) * (1 - prog(t, 32.78, 33)), clamp(Math.hypot(V3.x - b.x, V3.z - b.z) - 2.5, 0, 40), 22, 'LIZARDS', lIcon); }
    cap('3 LANDED ON THE ISLAND.', win(t, 0.3, 2.35), cy + 40); cap('THE BUSHES HISSED.', win(t, 2.45, 4.6), cy + 40);
    cap('RUN.', win(t, 5.05, 6.8), cy + 50, RED, 96);
    cap('ONE TRIPPED.', win(t, 8.2, 9.8), cy + 50); cap('ONE CLIMBED. NO WAY DOWN.', win(t, 10.0, 11.9), cy + 50);
    cap('THE OLD ROPE.', win(t, 12.1, 14.6), cy + 50); cap('ROCK. ROCK. ROCK.', win(t, 15.2, 18.0), cy + 50); cap('PALM TO PALM.', win(t, 18.4, 20.5), cy + 50, RED, 56);
    cap('GRAB THE NET.', win(t, 20.8, 23.0), cy + 50); cap('THE BOAT.', win(t, 23.6, 25.6), cy + 50, RED, 60);
    cap("IT WON'T MOVE.", win(t, 26.2, 28.4), cy + 50, '#fff', 60); cap("THEY'RE COMING.", win(t, 28.6, 30.9), cy + 50); cap('ONE MORE PUSH.', win(t, 31.1, 32.75), cy + 50, RED, 62);
    cap('EVERYONE STOPPED.', win(t, 37.6, 39.5), cy + 50, '#fff', 48); cap("HE DIDN'T.", win(t, 38.2, 39.5), cy + 120, RED, 64); }
  frameEnd(t, 0.35 * pulse(t, D1, 0.25) + 0.9 * pulse(t, D2, 0.35) + 0.4 * pulse(t, TBT[5], 0.3));
};
