// ================= MAMMOTH GLACIER — 3 explorers, a glacier, an enraged mammoth. 40 s =================
const D1 = 5, D2 = 33;
// ---------- layout ----------
const E1a = 40, E1b = 60, CR0 = 66, CR1 = 70, E2a = 77, E2b = 100, EDGE = 126.2, SEA = -40.5, ARX = 115;
const ss = u => u * u * (3 - 2 * u);
function gY(x) { if (x < E1a) return 0; if (x < E1b) return -12 * ss(prog(x, E1a, E1b)); if (x < CR0) return -12; if (x < CR1) return -44; if (x < E2a) return -12; if (x < E2b) return -12 - 14 * ss(prog(x, E2a, E2b)); if (x < EDGE) return -26; return -48; }
const slopeA = x => Math.atan2(gY(x + 0.6) - gY(x - 0.6), 1.2);
const HOLE = [26.9, -1.8];

// ---------- textures ----------
const snowTex = TX(1024, 1024, (g, w, h) => { g.fillStyle = '#f2f6fb'; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { const x = Math.random() * w, y = Math.random() * h, r = 40 + Math.random() * 140; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, i % 2 ? 'rgba(170,195,225,.28)' : 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  g.strokeStyle = 'rgba(150,175,210,.25)'; g.lineWidth = 2; for (let i = 0; i < 160; i++) { const x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 30, y + (Math.random() - 0.5) * 10, x + 60 + Math.random() * 60, y + (Math.random() - 0.5) * 8); g.stroke(); } speck(g, w, h, 30000, 0.12); }, [1, 1]);
const iceTex = TX(512, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#dff2ff'); gr.addColorStop(0.5, '#8cc8ec'); gr.addColorStop(1, '#3a7ab0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 6 + Math.random() * 30) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '30,80,130'},${0.08 + Math.random() * 0.2})`; g.fillRect(0, y, w, 2 + Math.random() * 7); } cracks(g, w, h, 40, 'rgba(240,250,255,.45)'); }, [1, 1]);
const skyTex = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2d6cc0'); gr.addColorStop(0.55, '#8cc0ec'); gr.addColorStop(0.8, '#cfe4f6'); gr.addColorStop(1, '#eaf3fb'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const furTex = TX(512, 512, (g, w, h) => { g.fillStyle = '#5a3a22'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const x = Math.random() * w, y = Math.random() * h, l = 8 + Math.random() * 22; g.strokeStyle = `rgba(${Math.random() < 0.4 ? '140,95,55' : '30,18,10'},${0.25 + Math.random() * 0.5})`; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (Math.random() - 0.5) * 6, y + l / 2, x + (Math.random() - 0.5) * 8, y + l); g.stroke(); } }, [2, 2]);
const woodT = TX(256, 256, (g, w, h) => { g.fillStyle = '#7a5230'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(40,24,12,${Math.random() * 0.5})`; g.lineWidth = 1 + Math.random() * 2; const y = Math.random() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w / 3, y + 6, w * 2 / 3, y - 6, w, y + 3); g.stroke(); } });
const holeTex = canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(4,14,26,1)'); gr.addColorStop(0.62, 'rgba(14,50,86,1)'); gr.addColorStop(0.8, 'rgba(110,170,215,.9)'); gr.addColorStop(1, 'rgba(240,248,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });

// ---------- terrain ----------
const snowM = std(0xffffff, 0.85, 0, { map: snowTex, vertexColors: true, flatShading: true });
const sideY = z => z < -6 ? Math.min(7, Math.pow(-6 - z, 2) * 0.12) : z > 6 ? Math.min(7, Math.pow(z - 6, 2) * 0.12) : 0;
{ const xs = [], zs = []; for (let x = -40; x <= 132; x += 0.25) xs.push(x); for (let z = -40; z < -10; z += 2) zs.push(z); for (let z = -10; z <= 10; z += 0.5) zs.push(z); for (let z = 12; z <= 30; z += 2) zs.push(z);
  const pos = [], col = [], uv = [], idx = []; const nz = zs.length;
  xs.forEach((x, i) => zs.forEach((z, j) => { let g0 = gY(x); if (g0 < -40 && x < EDGE && (z < -12 || z > 10)) g0 = -12; const deep = g0 < -40; let y = g0 + (deep || x > EDGE ? 0 : sideY(z)); const n = (rnd(Math.floor(x * 4) * 7.1 + j * 3.3) - 0.5) * (deep ? 0.8 : 0.07) + (deep ? 0 : 0.12 * Math.sin(x * 0.7 + z * 0.4) * Math.sin(z * 1.3));
    pos.push(x, y + n, z); uv.push(x / 7, z / 7); const k = 0.92 + 0.1 * rnd(i * 1.7 + j);
    const c = deep ? [0.2, 0.42, 0.68] : x > EDGE ? [0.15, 0.3, 0.45] : [0.93, 0.96, 1.0]; col.push(c[0] * k, c[1] * k, c[2] * k); }));
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < nz - 1; j++) { const a = i * nz + j, b = a + nz; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, snowM); m.receiveShadow = true; m.castShadow = true; scene.add(m); }
const iceM = std(0xffffff, 0.25, 0.05, { map: iceTex, color: 0xcfeaff, flatShading: true, emissive: 0x10304a, emissiveIntensity: 0.4 });
const iceSolid = std(0xa8d8f4, 0.2, 0.1, { flatShading: true, emissive: 0x153a58, emissiveIntensity: 0.35 });
// crevasse walls (blue ice faces)
for (const x of [CR0, CR1]) bx(0.3, 31.5, 22, iceM, x + (x === CR0 ? 0.2 : -0.2), -28.4, -1, false);
// glacier front cliff + sea
bx(10, 24, 200, iceM, EDGE - 5.25, -26 - 12.7, 0, false);
{ const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 900, 1, 1), std(0x0f3c5e, 0.22, 0.25)); sea.rotation.x = -Math.PI / 2; sea.position.set(EDGE + 300, SEA, 0); sea.receiveShadow = true; scene.add(sea); }
// ice floes
const floeGeo = new THREE.CylinderGeometry(1, 1.08, 0.55, 9); const floeM = std(0xeaf4fc, 0.6, 0, { flatShading: true });
const FLOE = at(new THREE.Mesh(floeGeo, floeM), 133, SEA + 0.15, 0); FLOE.scale.set(2.4, 1, 2.1);
{ const L = []; for (let i = 0; i < 40; i++) { const x = EDGE + 4 + R(i + 700) * 110, z = -60 + R(i + 701) * 120; if (Math.hypot(x - 133, z) < 5) continue; L.push([x, SEA + 0.12, z, R(i) * 6, 0, 0, 0.8 + R(i + 702) * 2.6, 1]); } instance(floeGeo, floeM, L, true); }
// background mountains
{ const mm = std(0xe6edf6, 0.9, 0, { flatShading: true }), rk = std(0x5a6474, 0.95, 0, { flatShading: true });
  for (let i = 0; i < 22; i++) { const a = i / 22 * 6.28 + R(i) * 0.2; const r = 210 + R(i + 1) * 90; const x = 70 + Math.cos(a) * r, z = Math.sin(a) * r; if (x > 160 && Math.abs(z) < 140) continue; const h = 60 + R(i + 2) * 90;
    const c = at(new THREE.Mesh(new THREE.ConeGeometry(h * 0.75, h, 6 + (i % 3)), i % 3 ? mm : rk), x, -30 + h / 2, z, false); c.rotation.y = R(i + 3) * 3; } }
// starting ice ridge (seracs) — the middle breaks when the mammoth bursts through
const CHUNKS = [];
function chunk(geo, mat, p0, r0, o = {}) { const m = at(new THREE.Mesh(geo, mat), ...p0); m.rotation.set(...r0); CHUNKS.push({ m, p0, r0, fl: o.fl === undefined ? 0 : o.fl, ...o }); return m; }
const boxG = new THREE.BoxGeometry(1, 1, 1);
{ const L = []; for (let z = -24; z <= 24; z += 1.5) { if (Math.abs(z) < 3.2) continue; const h = 3.6 + R(z + 40) * 2.4; L.push([-11 + (R(z) - 0.5) * 1.2, h / 2 - 0.3, z, R(z + 1) * 0.6, (R(z + 2) - 0.5) * 0.25, (R(z + 3) - 0.5) * 0.2, 1, h, 1.6 + R(z + 4), 1.5]); }
  instance(boxG, iceM, L, true);
  for (let i = 0; i < 6; i++) { const z = -2.6 + i * 1.05, h = 3.8 + R(i + 50) * 1.6; const c = chunk(boxG, iceM, [-11 + (R(i) - 0.5) * 0.6, h / 2 - 0.3, z], [(R(i + 1) - 0.5) * 0.2, R(i + 2) * 0.5, 0]); c.scale.set(1.4, h, 1.1);
    Object.assign(CHUNKS[CHUNKS.length - 1], { tb: 4.32 + 0.03 * i, v: [5 + R(i + 3) * 4, 2.5 + R(i + 4) * 3, (z) * 1.4], w: [R(i + 5) * 4 - 2, R(i + 6) * 3, -2 - R(i + 7) * 3], fl: 0.5 }); } }
// scattered seracs and blocks along the route
{ const L = []; for (let i = 0; i < 70; i++) { const x = -30 + R(i + 100) * 150; const s = R(i + 101) < 0.5 ? -1 : 1; const z = s * (11 + R(i + 102) * 12); if (x > EDGE - 2) continue; if (x > CR0 - 2 && x < CR1 + 2) continue; const h = 1.2 + R(i + 103) * 4.5; L.push([x, gY(x) + sideY(z) + h / 2 - 0.4, z, R(i) * 3, (R(i + 104) - 0.5) * 0.3, (R(i + 105) - 0.5) * 0.3, 1, h, 1.2 + R(i + 106) * 2, 1 + R(i + 107) * 2]); }
  instance(boxG, iceM, L, true); }
// hidden crevasse hole (A)
const holeM = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ map: holeTex, transparent: true, depthWrite: false })); holeM.rotation.x = -Math.PI / 2; holeM.position.set(HOLE[0], 0.06, HOLE[1]); holeM.renderOrder = 2; scene.add(holeM);
// ice bridge over the crevasse: pieces
const BR = []; for (let i = 0; i < 7; i++) { const x0 = CR0 - 0.3 + i * 0.66; const m = at(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 1.0 + 0.2 * Math.sin(i)), iceSolid), x0 + 0.33, -12.28 - 0.25 * Math.sin(Math.PI * (i + 0.5) / 7) * 0, 0); BR.push({ m, x: x0 + 0.33 }); }
{ for (let i = 0; i < 7; i++) { const c = cylBetween([CR0 - 0.3 + i * 0.66, -12.5, 0], [CR0 - 0.3 + i * 0.66, -13.6 - 0.8 * Math.sin(Math.PI * i / 6), 0.05], 0.12, 0.02, iceSolid, 6); BR[i].ic = c; c.userData.off = c.position.clone().sub(BR[i].m.position); } }
// the ice gate (arch) + gorge walls
const PILLAR = [-2.6, 2.6].map(z => at(new THREE.Mesh(new THREE.BoxGeometry(1.3, 6.6, 1.3), iceM), ARX, -26 + 3.1, z));
{ const L = []; for (let x = 108; x < 116.6; x += 1.3) for (const s of [-1, 1]) { const h = 6.8 + R(x * s) * 2.2; L.push([x, -26 + h / 2 - 0.4, s * (3.6 + R(x + s) * 0.8), R(x) * 0.4, 0, s * 0.06, 1, h, 1.6, 1.6 + R(x - s)]); } instance(boxG, iceM, L, true); }
// falling pieces: lintel, icicles, blocks — rest as a heap in the gate, then smashed by the mammoth at TBRK
const TCOL = 23.6, TBRK = 29.85;
{ const fall = (geo, mat, p0, r0, pr, rr, tf, sc) => { const m = chunk(geo, mat, p0, r0); if (sc) m.scale.set(...sc); const c = CHUNKS[CHUNKS.length - 1]; const i = CHUNKS.length;
    Object.assign(c, { tf, pr, rr, tb: TBRK + 0.04 * (i % 5), v: [4 + R(i) * 5, 2 + R(i + 1) * 4, (pr[2] >= 0 ? 1 : -1) * (1.5 + R(i + 2) * 3)], w: [R(i + 3) * 5 - 2.5, R(i + 4) * 4 - 2, R(i + 5) * 5 - 2.5], fl: -26 + 0.4 }); return m; };
  fall(boxG, iceM, [ARX, -26 + 6.95, 0], [0, 0, 0], [ARX + 0.2, -26 + 0.7, 0], [0.12, 0.25, 0.1], TCOL, [1.6, 1.3, 6.8]);
  const cone = new THREE.ConeGeometry(1, 1, 7);
  for (let i = 0; i < 5; i++) { const L = 2.2 + R(i + 60) * 1.1, r = 0.34 + R(i + 61) * 0.16, z = -2 + i;
    fall(cone, iceSolid, [ARX + (R(i + 62) - 0.5) * 0.5, -26 + 6.3 - L / 2, z], [Math.PI, 0, 0], [ARX - 0.4 + R(i + 63) * 1.2, -26 + 1.6 + R(i + 64) * 1.2, z * 0.9], [Math.PI / 2 + (R(i + 65) - 0.5) * 0.8, R(i + 66) * 3, (R(i + 67) - 0.5) * 1.2], TCOL + 0.05 + 0.07 * i, [r, L, r]); }
  for (let i = 0; i < 4; i++) { const z = (i - 1.5) * 1.3; fall(boxG, iceM, [ARX + (R(i + 80) - 0.5) * 1.5, -26 + 8 + R(i + 81) * 2, z * 2.2], [R(i) * 0.5, R(i + 1), R(i + 2) * 0.5], [ARX + (R(i + 82) - 0.5) * 1.0, -26 + 2.6 + R(i + 83) * 1.4, z], [R(i + 84) * 1.2, R(i + 85) * 2, R(i + 86) * 1.2], TCOL + 0.25 + 0.1 * i, [1.3 + R(i + 87) * 0.6, 1.1 + R(i + 88) * 0.6, 1.4]); } }
function poseChunks(t) { for (const c of CHUNKS) { let p = c.p0.slice(), r = c.r0.slice();
    if (c.tf !== undefined && t > c.tf) { const d = Math.max(0.2, Math.sqrt(2 * Math.max(0.2, c.p0[1] - c.pr[1]) / 9.8)); const u = clamp((t - c.tf) / d); p = [lerp(c.p0[0], c.pr[0], u), lerp(c.p0[1], c.pr[1], u * u), lerp(c.p0[2], c.pr[2], u)]; r = [0, 1, 2].map(i => lerp(c.r0[i], c.rr[i], ease(u))); if (u >= 1) { p = c.pr.slice(); r = c.rr.slice(); } }
    if (c.tb !== undefined && t > c.tb) { const b = p; const s = t - c.tb; const tl = (c.v[1] + Math.sqrt(c.v[1] * c.v[1] + 2 * 9.8 * Math.max(0, b[1] - c.fl))) / 9.8; const ss_ = Math.min(s, tl); const slide = Math.max(0, s - tl);
      p = [b[0] + c.v[0] * ss_ + c.v[0] * 0.3 * (1 - Math.exp(-slide * 3)), Math.max(c.fl, b[1] + c.v[1] * ss_ - 4.9 * ss_ * ss_), b[2] + c.v[2] * ss_ + c.v[2] * 0.3 * (1 - Math.exp(-slide * 3))]; r = r.map((v, i) => v + c.w[i] * ss_); }
    c.m.position.set(...p); c.m.rotation.set(...r); } }

// ---------- props ----------
const metalM = MET(0x8a8e94, 0.4, 0.8);
const SHIELD = new THREE.Group(); scene.add(SHIELD); { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.07, 20), std(0xffffff, 0.8, 0, { map: woodT })); d.castShadow = true; SHIELD.add(d); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.035, 6, 24), metalM); rim.rotation.x = Math.PI / 2; SHIELD.add(rim); const boss = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 6, 0, 6.28, 0, 1.5), metalM); boss.position.y = 0.03; SHIELD.add(boss); }
const SLED = new THREE.Group(); scene.add(SLED); { const wm = std(0xffffff, 0.8, 0, { map: woodT }); const deck = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 0.8), wm); deck.position.y = 0.32; deck.castShadow = true; SLED.add(deck);
  for (const s of [-1, 1]) { const run = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.06, 0.08), wm); run.position.set(-0.05, 0.03, s * 0.36); SLED.add(run); const tip = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 5, 10, Math.PI / 2), wm); tip.position.set(1.0, 0.25, s * 0.36); tip.rotation.z = -Math.PI / 2; SLED.add(tip);
    for (const x of [-0.7, 0, 0.7]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 0.06), wm); p.position.set(x, 0.17, s * 0.36); SLED.add(p); } }
  const fur = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), std(0xffffff, 0.95, 0, { map: furTex, color: 0xc8a070, flatShading: true })); fur.scale.set(0.55, 0.22, 0.42); fur.position.set(-0.55, 0.44, 0); SLED.add(fur); const fur2 = fur.clone(); fur2.scale.set(0.9, 0.08, 0.45); fur2.position.set(0.15, 0.38, 0); SLED.add(fur2); }
const TUSK = new THREE.Group(); scene.add(TUSK); const ivory = std(0xeadfc4, 0.45, 0.05);
{ const pts = [[0, 0, 0], [0.5, 0.1, 0], [1.0, 0.28, 0], [1.5, 0.55, 0], [1.9, 0.9, 0], [2.15, 1.3, 0]]; for (let i = 0; i < pts.length - 1; i++) cylBetween(pts[i], pts[i + 1], 0.13 - i * 0.022, 0.13 - (i + 1) * 0.022 + 0.004, ivory, 8, TUSK); }
// ================= MAMMOTH =================
const furM = std(0xffffff, 0.95, 0, { map: furTex, flatShading: true }), furD = std(0xffffff, 0.95, 0, { map: furTex, color: 0x9a8070, flatShading: true }), skinM = std(0x3a2a20, 0.8);
const MM = (() => { const root = new THREE.Group(); scene.add(root); const body = new THREE.Group(); root.add(body);
  const blob = (par, sx, sy, sz, x, y, z, mat, det = 2) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, det), mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m; };
  blob(body, 2.9, 1.75, 1.75, -0.3, 0, 0, furM); blob(body, 1.7, 1.75, 1.6, 1.15, 0.55, 0, furM); blob(body, 1.2, 1.0, 1.0, 1.4, 1.5, 0, furM, 1); blob(body, 1.6, 1.45, 1.55, -2.2, -0.1, 0, furM);
  // fur skirt
  const cone = new THREE.ConeGeometry(1, 1, 5); for (let i = 0; i < 64; i++) { const a = i / 64 * 6.28; const m = new THREE.Mesh(cone, i % 3 ? furM : furD); const L = 0.8 + R(i + 9) * 0.7; m.scale.set(0.22, L, 0.22); m.rotation.set(0, 0, Math.PI + (R(i) - 0.5) * 0.3); m.position.set(-0.4 + Math.cos(a) * 2.7, -1.15 - L / 2 + 0.3, Math.sin(a) * 1.55); m.castShadow = true; body.add(m); }
  const tail = new THREE.Group(); tail.position.set(-3.6, 0.3, 0); body.add(tail); { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 1.1, 6), furD); s.position.y = -0.5; tail.add(s); const tuft = blob(tail, 0.14, 0.3, 0.14, 0, -1.1, 0, furD, 1); }
  const head = new THREE.Group(); head.position.set(2.9, 0.9, 0); body.add(head);
  blob(head, 1.15, 1.25, 1.0, 0, 0, 0, furM); blob(head, 0.8, 0.9, 0.75, 0.15, 0.9, 0, furM, 1); blob(head, 0.7, 0.75, 0.62, 0.75, -0.35, 0, skinM, 1);
  const ears = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(-0.2, 0.2, s * 0.9); head.add(e); blob(e, 0.35, 0.5, 0.1, 0, 0, s * 0.05, furD, 1); ears.push(e); }
  for (const s of [-1, 1]) { blob(head, 0.11, 0.11, 0.08, 0.72, 0.22, s * 0.62, std(0x0a0606, 0.3), 1); const gl = blob(head, 0.05, 0.05, 0.05, 0.79, 0.25, s * 0.64, std(0xff5030, 0.3, 0, { emissive: 0xff3010, emissiveIntensity: 2 }), 1); }
  for (const s of [-1, 1]) { const pts = [[0.7, -0.75, s * 0.42], [1.4, -1.55, s * 0.72], [2.4, -1.85, s * 0.9], [3.3, -1.3, s * 0.75], [3.75, -0.35, s * 0.42], [3.65, 0.35, s * 0.1]]; for (let i = 0; i < pts.length - 1; i++) cylBetween(pts[i], pts[i + 1], 0.19 - i * 0.033, 0.19 - (i + 1) * 0.033 + 0.01, ivory, 8, head); }
  const trunk = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.3 - i * 0.018, 0.32 - i * 0.018, 1, 8), i % 2 ? skinM : std(0x47332a, 0.8)); m.castShadow = true; scene.add(m); trunk.push(m); }
  const seg = (r0, r1, mat) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, 1, 8), mat); m.castShadow = true; scene.add(m); return m; };
  const legs = []; for (const [i, hx] of [[0, 1.6], [1, -1.9]]) for (const s of [-1, 1]) { const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.34, 10), skinM); foot.castShadow = true; scene.add(foot);
    legs.push({ i, s, front: i === 0, hip: new THREE.Vector3(hx, -0.9, s * 0.85), up: seg(0.62, 0.5, furM), lo: seg(0.5, 0.42, furD), foot, kn: (() => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 1), furM); scene.add(m); return m; })() }); }
  return { root, body, head, ears, trunk, legs, tail }; })();
const ML1 = 1.5, ML2 = 1.45, MH = 3.35;
const MLEGS = MM.legs.map(L => ({ ox: L.hip.x, oz: L.s * 0.85, ph: [[0.25, 0.75], [0, 0.5]][L.i][L.s > 0 ? 1 : 0] }));
// rams against the ice heap
const RAMS = [25.0, 26.5, 27.9, 29.2];
const ramOff = t => { let o = 0; for (const r of RAMS) { if (t > r - 0.6 && t < r) o += -0.9 * ease(prog(t, r - 0.6, r)); else if (t >= r && t < r + 0.15) o += lerp(-0.9, 0.25, prog(t, r, r + 0.15)); else if (t >= r + 0.15 && t < r + 0.7) o += lerp(0.25, 0, prog(t, r + 0.15, r + 0.7)); } return o; };
const MK = [[0, -30], [4.0, -14], [4.35, -11.6], [5.0, -10.2], [5.8, -6.5], [11.0, 30.0], [13.4, 47], [15.9, 63.8], [16.8, 72.2], [21.0, 96], [23.0, 107.2], [24.25, 111.2], [29.8, 111.2], [30.4, 113.8], [31.4, 115.6], [32.6, 120.2], [33.6, 123.5], [34.4, 124.1], [40.5, 124.1]];
const MBX = smoothTable(t => kf(MK, t, 1), 12);
const mBody = t => ({ x: tb(MBX, t) + (t > 24.3 && t < 29.9 ? ramOff(t) : 0), z: 0, ry: 0 });
const MG = makeGait(mBody, MLEGS, 2.5, 0.38);
const mGround = x => { const g = gY(x); return g < -40 ? -12 : x > EDGE ? -26 : g; };
const MJ = [15.9, 16.8];
function mState(t) { let rear = 0, trumpet = 0, ram = 0;
  rear = win(t, 4.35, 5.1, 0.25) * 1 + win(t, 34.7, 36.4, 0.3) * 0.8 + win(t, 29.75, 30.3, 0.15) * 0.5;
  trumpet = win(t, 4.35, 5.2, 0.2) + win(t, 34.7, 36.6, 0.3) + win(t, 23.6, 24.2, 0.15) * 0.7 + win(t, 29.7, 30.4, 0.15);
  if (t > 24.3 && t < 29.9) for (const r of RAMS) ram = Math.max(ram, win(t, r - 0.05, r + 0.45, 0.12));
  const brake = win(t, 33.4, 34.6, 0.2);
  return { rear, trumpet, ram, brake }; }
function poseMammoth(t) { const b = mBody(t); const st = mState(t);
  const gA = mGround(b.x + 1.6), gB = mGround(b.x - 1.9); let y = (gA + gB) / 2 + MH; let pitch = Math.atan2(gA - gB, 3.5) * 0.9; const spd = clamp(tb(MG.SP, t) / 5);
  y += 0.18 * Math.abs(Math.sin(tb(MG.D, t) / 2.5 * Math.PI * 2)) * spd;
  let jumpU = -1; if (t > MJ[0] && t < MJ[1]) { jumpU = prog(t, MJ[0], MJ[1]); y = -12 + MH + 2.2 * 4 * jumpU * (1 - jumpU); pitch = 0.25 * Math.cos(Math.PI * jumpU); }
  y += 0.55 * st.rear; pitch += 0.38 * st.rear - 0.12 * st.ram + 0.1 * st.brake;
  MM.root.position.set(b.x, y, b.z); MM.body.rotation.set(0.03 * Math.sin(t * 5) * spd, 0, pitch);
  MM.head.rotation.set(0, 0.08 * Math.sin(t * 1.3), -0.25 * st.ram + 0.2 * st.trumpet - 0.08 * spd);
  MM.ears.forEach((e, i) => e.rotation.y = (i ? -1 : 1) * (0.2 + 0.35 * Math.max(0, Math.sin(t * 4 + i)) + 0.6 * st.trumpet));
  MM.tail.rotation.z = 0.3 * Math.sin(t * 5);
  MM.root.updateMatrixWorld(true);
  // trunk
  { const k = st.trumpet; let a = lerp(-1.42, 0.95, k) + (1 - k) * 0.25 * Math.sin(t * 7) * spd + 0.35 * st.ram * 0; const bend = lerp(0.065, 0.14, k); let p = new THREE.Vector2(0.95, -0.6); let prevW = MM.head.localToWorld(new THREE.Vector3(p.x, p.y, 0));
    MM.trunk.forEach((m, i) => { a += bend + 0.06 * Math.sin(t * 3 + i * 0.6) * (1 - k * 0.5); p = p.clone().add(new THREE.Vector2(Math.cos(a), Math.sin(a)).multiplyScalar(0.29)); const w = MM.head.localToWorld(new THREE.Vector3(p.x, p.y, 0.05 * Math.sin(t * 2 + i * 0.3))); place(m, prevW, w); m.scale.y += 0.04; prevW = w; }); }
  // legs
  MM.legs.forEach((L, k) => { const hip = MM.body.localToWorld(L.hip.clone()); const f = MG.foot(t, k); let ft = new THREE.Vector3(f.x, mGround(f.x) + 0.17 + 0.75 * f.lift, f.z);
    if (jumpU >= 0) { const tuck = MM.body.localToWorld(new THREE.Vector3(L.hip.x + (L.front ? 0.7 : -0.6), L.hip.y - 2.1, L.hip.z)); ft.lerp(tuck, Math.sin(Math.PI * jumpU) * 0.9 + 0.1); }
    if (st.rear > 0 && L.front) { const up = MM.body.localToWorld(new THREE.Vector3(L.hip.x + 1.0, L.hip.y - 1.6 + 0.3 * Math.sin(t * 9 + k), L.hip.z)); ft.lerp(up, st.rear); }
    if (st.brake > 0 && L.front) { ft.x = Math.min(ft.x, EDGE - 0.4); }
    const kn = new THREE.Vector3(); const e = ik2(hip, ft, ML1, ML2, new THREE.Vector3(L.front ? 0.3 : 1, 0, 0), kn);
    place(L.up, hip, kn); place(L.lo, kn, e); L.kn.position.copy(kn); L.foot.position.set(e.x, e.y - 0.05, e.z); L.foot.rotation.set(0, 0, 0); });
  return b; }

// ---------- lights ----------
scene.background = skyTex; scene.fog = new THREE.FogExp2(0xcfe2f2, 0.0045);
const hemi = new THREE.HemisphereLight(0xd8ecff, 0x8a96a8, 1.35); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2dc, 2.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 120 }); sun.shadow.bias = -0.0006; scene.add(sun, sun.target);
renderer.toneMappingExposure = 0.95;

// ---------- characters ----------
const [A, B] = makeCrew([{ acc: 'cap', tag: 'FELL IN', bulk: 0.1 }, { acc: 'hair', tag: 'TOO SLIPPERY', bulk: 0.06 }]);

// ---------- timeline ----------
const V = 6.2, X0 = -2 + 1.1 * 3.2;
const walkX = t => -2 + 1.1 * Math.min(t, 3.2);
const runX = (t, off = 0, k = 1) => (t < 5.4 ? X0 + k * V * Math.pow(Math.max(0, t - 5), 2) / 0.8 : X0 + k * V * (t - 5.2)) + off;
const TSH = [11.0, 11.3, 14.0];                    // grab shield, slide, step off
const SLK = [[11.3, 40], [12.4, 48], [13.3, 58], [14.0, 64.5]];
const SLX = smoothTable(t => kf(SLK, t, 1), 8);
const TBR = [14.0, 14.3, 14.72, 15.22, 15.38];      // run, bridge, jump, land, recover
const TSL = [15.38, 16.0, 16.5, 16.7, 21.0];        // run to sled, push, hop on, ride, stop
const SDK = [[15.0, 76.2], [16.0, 76.2], [16.5, 78.4], [17.6, 83], [18.6, 91], [19.6, 101], [20.4, 108], [21.0, 112.2], [21.4, 112.7], [41, 112.7]];
const SDX = smoothTable(t => kf(SDK, t, 1), 6);
const TTU = [21.2, 21.45, 22.05, 22.35, 22.6, TCOL];  // hop off, run, pick up, step, pry, collapse
const runE = t => 117 + V * (t - 23.9);
const XE = EDGE - 0.35, TSK = 25.35;
const TJ = [33.0, 33.25, 34.45];
function survivors(t) { return 3 - (t > 8.4) - (t > 10.0); }
const tuskTip = new THREE.Vector3(ARX + 0.7, -26 + 1.45, 2.0);
const floeAt = t => { const s = Math.max(0, t - TJ[2]); return [133 + 0.55 * s + 0.05 * s * s, SEA + 0.15 + 0.05 * Math.sin(t * 1.6) - 0.12 * pulse(t, TJ[2], 0.5), 0.35 * s]; };

function story(t) { reset(); fx = [];
  heroAt(t); crewAt(t); poseChunks(t);
  const b = poseMammoth(t);
  // hole
  holeM.visible = t > 9.55; holeM.scale.setScalar(0.25 + 0.75 * easeOut(prog(t, 9.55, 9.75)));
  // bridge collapse: pieces behind the hero fall after he passes; the last ones go before he gets there (he jumps)
  BR.forEach((p, i) => { const tf = p.x > 68.3 ? 14.62 + 0.04 * (i - 4) : lerp(TBR[1], TBR[2], prog(p.x, CR0, 68.4)) + 0.22; const s = Math.max(0, t - tf); const shake = t > TBR[1] && s === 0 ? 0.02 * Math.sin(t * 60 + i) : 0;
    p.m.position.set(p.x + shake, -12.28 - 4.9 * s * s, 0.05 * s * (i % 2 ? 1 : -1)); p.m.rotation.set(s * (i % 2 ? 2 : -2), 0, s * (i - 3) * 0.8); p.ic.position.copy(p.m.position).add(p.ic.userData.off); p.ic.visible = p.m.position.y > -30; p.m.visible = p.m.position.y > -30; });
  // shield
  { if (t < TSH[0]) { SHIELD.position.set(38.6, 0.04, 0.3); SHIELD.rotation.set(0, 0, 0.08); }
    else if (t < TSH[2] + 0.2) { hero.root.updateMatrixWorld(true); const x = t < TSH[1] ? lerp(38.6, 40.2, prog(t, TSH[0], TSH[1])) : tb(SLX, Math.min(t, TSH[2])); SHIELD.position.set(x, gY(x) + 0.05 + (t < TSH[1] ? 0.4 * Math.sin(Math.PI * prog(t, TSH[0], TSH[1])) : 0), 0); SHIELD.rotation.set(0, 0, slopeA(x)); }
    else { const s = t - TSH[2] - 0.2; SHIELD.position.set(64.6 + Math.min(1.4, s * 3), -12 + 0.04, 0.3); SHIELD.rotation.set(0, s * 2, 0); } }
  // sled
  { const x = tb(SDX, t); SLED.position.set(x, gY(x), 0); SLED.rotation.set(0, 0, slopeA(x)); }
  // tusk: lies on the snow, then carried, then jammed in the pillar crack as a lever
  { const prU = prog(t, TTU[4], TCOL);
    if (t < TTU[2] + 0.15) { TUSK.position.set(117.2, -26 + 0.1, 0.9); TUSK.rotation.set(0, 0.6, -0.42); }
    else if (t < TCOL + 0.1) { hero.root.updateMatrixWorld(true); hero.arms.L.hand.getWorldPosition(V3); hero.arms.R.hand.getWorldPosition(V4); const hand = V3.clone().add(V4).multiplyScalar(0.5);
      const tip = t < TTU[4] ? hand.clone().add(new THREE.Vector3(-1.4, 0.6, 1.0)).lerp(tuskTip, prog(t, TTU[3], TTU[4])) : tuskTip; const d = tip.clone().sub(hand); TUSK.position.copy(hand); TUSK.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0.6, 0).normalize(), d.normalize()); }
    else { const s = t - TCOL - 0.1; TUSK.position.set(116.6, Math.max(-26 + 0.12, -26 + 1.0 - 4.9 * s * s), 1.0); TUSK.rotation.set(0, 0.9, -0.5 + Math.min(1, s * 3) * 0.1); }
    PILLAR[1].rotation.set(-0.05 * prU - 0.12 * prog(t, TCOL, TCOL + 0.4), 0, 0.03 * Math.sin(t * 40) * prU * (t < TCOL ? 1 : 0)); }
  // ---- camera ----
  hero.root.updateMatrixWorld(true); hero.pelvis.getWorldPosition(V3); const hx = V3.x, hy = V3.y, hz = V3.z; const fl = floeAt(t);
  let cam;
  if (t < 2.4) { const x = walkX(t); cam = { cp: [x + 5.2, 1.7, 3.6], look: [x - 1.5, 1.1, 0], fov: 54 }; }
  else if (t < 4.2) { const x = walkX(t); cam = { cp: [x + 3.4, 1.15, 2.4], look: [-10, 2.6 + 0.4 * prog(t, 2.4, 4.2), -0.3], fov: 56 }; }
  else if (t < D1) cam = { cp: [-0.5, 1.3, 6.2], look: [-9.5, 3.6, 0], fov: 64 };
  else if (t < 7.8) cam = { cp: [hx + 5.5, 2.1, 5.8], look: [hx - 4.5, 2.0, 0], fov: 58 };
  else if (t < 9.4) cam = { cp: [22.5, 1.9, 8.4], look: [16.0, 0.7, 2.4], fov: 60 };
  else if (t < 10.9) cam = { cp: [31.4, 2.1, 3.0], look: [26.6, 0.2, -1.6], fov: 56 };
  else if (t < 11.5) cam = { cp: [hx + 3.4, 1.4, 3.6], look: [hx - 0.8, 0.7, 0], fov: 58 };
  else if (t < TSH[2]) cam = { cp: [hx - 2.5, gY(hx) + 3.0, 8.2], look: [hx + 2.0, gY(hx + 2) + 0.4, 0], fov: 60 };
  else if (t < 15.5) cam = { cp: [68.4, -11.4, 8.6], look: [68.6, -12.5, 0], fov: 60 };
  else if (t < 16.9) cam = { cp: [75.5, -10.6, 6.4], look: [67.5, -9.8, 0], fov: 62 };
  else if (t < 20.0) { const sx = tb(SDX, t); cam = { cp: [sx + 6.5, gY(sx + 6.5) + 1.8, 2.6], look: [sx - 2.5, gY(sx - 2.5) + 1.0, 0], fov: 60 }; }
  else if (t < TTU[4]) cam = { cp: [120.2, -24.3, 4.4], look: [114.5, -24.6, 0], fov: 60 };
  else if (t < TCOL) cam = { cp: [120.0, -24.7, 4.9], look: [115.8, -23.7, 1.0], fov: 60 };
  else if (t < 25.0) cam = { cp: [122.0, -23.8, 7.2], look: [113.5, -23.6, 0], fov: 60 };
  else if (t < 26.1) cam = { cp: [hx - 3.4, -24.4, 1.8], look: [hx + 6, -27.5, 0], fov: 60 };
  else if (t < 28.2) cam = { cp: [130.6, -29.5, 4.6], look: [125.6, -25.2, 0], fov: 58 };
  else if (t < 29.8) cam = { cp: [125.4, -24.3, 1.6], look: [113.5, -23.2, 0], fov: 56 };
  else if (t < 31.3) cam = { cp: [122.0, -24.4, 6.4], look: [114.5, -23.4, 0], fov: 62 };
  else if (t < 32.78) cam = { cp: [hx + 4.6, -24.1, 2.0], look: [118, -23.6, -0.4], fov: 60 };
  else if (t < TJ[2]) cam = { cp: [134.5, -38.6, 13.5], look: [128.5, -31.5, 0], fov: 64 };
  else if (t < 36.4) cam = { cp: [fl[0] + 7, SEA + 2.2, fl[2] + 6], look: [fl[0] - 4, SEA + 6.5, fl[2] - 1], fov: 62 };
  else cam = { cp: [fl[0] + 6.5, SEA + 2.0, fl[2] + 4.2], look: [fl[0] - 4, SEA + 5.8, fl[2] - 1], fov: 60 };
  sun.target.position.set(...cam.look); sun.position.set(cam.look[0] - 14, cam.look[1] + 24, cam.look[2] + 12);
  return cam;
}

const PRY = u => ({ lean: 0.45 + 0.25 * u, head: -0.15, L: [0.45, -0.3, 0.16], R: [-0.25, -0.1, 0.16], aL: [lerp(1.35, 0.75, u), 0.25, 0.25, 0], aR: [lerp(1.35, 0.75, u), 0.25, 0.25, 0] });
const SCOOP = { lean: 0.95, head: -0.5, py: -0.2, L: [1.1, -1.3, 0.2], R: [0.5, -0.9, 0.2], aL: [0.4, 0.2, 0.2, 0], aR: [0.4, 0.2, 0.2, 0] };
const FALLP = { lean: 0, head: -0.4, L: [0.4, -0.6, 0.12], R: [-0.1, -0.3, 0.12], aL: [2.8, 0.5, 0.3, 0], aR: [2.7, 0.6, 0.3, 0] };

function heroAt(t) { const z0 = 0;
  if (t < 3.2) { const x = walkX(t); runAt(hero, x, z0, walkPose(x * Math.PI / 0.62)); return; }
  if (t < D1) { const x = walkX(t); const turn = ease(prog(t, 3.35, 3.75)); const f = [Math.cos(Math.PI * turn), 0, Math.sin(Math.PI * turn) * 0.3]; runAt(hero, x, z0, t > 4.3 ? mixPose(LOOKBACK, SHOCK, prog(t, 4.3, 4.45)) : breathe(LOOKBACK, t), f); return; }
  if (t < TSH[0]) { const x = runX(t); const turn = 1 - ease(prog(t, 5.0, 5.25)); runAt(hero, x, z0, runPose(x * Math.PI / 1.15, clamp((t - 5) * 3)), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)]); return; }
  if (t < TSH[1]) { const u = prog(t, TSH[0], TSH[1]); const x = lerp(runX(TSH[0]), 40.2, u); runAt(hero, x, 0, mixPose(JUMP, SURF(t), u), [1, 0, 0], gY(x) + 0.5 * Math.sin(Math.PI * u) + 0.08 * u); return; }
  if (t < TSH[2]) { const x = tb(SLX, t); const p = SURF(t); p.lean = 0.15 + 0.15 * Math.sin(t * 3); runAt(hero, x, 0, p, [1, 0, 0.08 * Math.sin(t * 2.5)], gY(x) + 0.09); return; }
  if (t < TBR[1]) { const u = prog(t, TBR[0], TBR[1]); const x = lerp(64.5, 66.3, u); runAt(hero, x, 0, mixPose(CROUCHJ, runPose(x * Math.PI / 1.15), clamp(u * 3)), [1, 0, 0], -12); return; }
  if (t < TBR[2]) { const x = lerp(66.3, 68.5, prog(t, TBR[1], TBR[2])); runAt(hero, x, 0, runPose(x * Math.PI / 1.1), [1, 0, 0], -12 + 0.27); return; }
  if (t < TBR[3]) { const u = prog(t, TBR[2], TBR[3]); runAt(hero, lerp(68.5, 71.2, u), 0, mixPose(JUMP, TUCK, Math.sin(Math.PI * u) * 0.6), [1, 0, 0], arcY(t, TBR[2], TBR[3], -12 + 0.27, -12, 0.9)); return; }
  if (t < TBR[4]) { runAt(hero, 71.2, 0, CROUCHJ, [1, 0, 0], -12); return; }
  if (t < TSL[1]) { const x = lerp(71.2, 75.3, prog(t, TBR[4], TSL[1])); runAt(hero, x, 0, runPose(x * Math.PI / 1.15), [1, 0, 0], -12); return; }
  if (t < TSL[2]) { const sx = tb(SDX, t); const x = sx - 1.15; const p = runPose(x * Math.PI / 0.9); p.lean = 0.55; p.aL = [1.45, 0.2, 0.3, 0]; p.aR = [1.45, 0.2, 0.3, 0]; runAt(hero, x, 0, p, [1, 0, 0], gY(x)); return; }
  if (t < TSL[3]) { const u = prog(t, TSL[2], TSL[3]); const sx = tb(SDX, t); const x = lerp(tb(SDX, TSL[2]) - 1.15, sx - 0.25, u); runAt(hero, x, 0, mixPose(JUMP, SLED_P(t), u), [1, 0, 0], lerp(gY(x), gY(sx) + 0.36, u) + 0.4 * Math.sin(Math.PI * u)); return; }
  if (t < TTU[0]) { const sx = tb(SDX, t); const a = slopeA(sx); const x = sx - 0.25 * Math.cos(a); runAt(hero, x, 0, SLED_P(t), [Math.cos(a), Math.sin(a) * 0.5, 0], gY(sx) + 0.36); return; }
  if (t < TTU[1]) { const u = prog(t, TTU[0], TTU[1]); const x = lerp(112.45, 113.2, u); runAt(hero, x, 0, mixPose(SLED_P(t), CROUCHJ, u), [1, 0, 0], -26 + 0.36 * (1 - u) + 0.3 * Math.sin(Math.PI * u)); return; }
  if (t < TTU[2]) { const x = lerp(113.2, 116.9, prog(t, TTU[1], TTU[2])); runAt(hero, x, 0, runPose(x * Math.PI / 1.15), [1, 0, 0.05], -26); return; }
  if (t < TTU[3]) { const u = prog(t, TTU[2], TTU[3]); runAt(hero, 116.9 + 0.2 * u, 0.15 * u, mixPose(SCOOP, LOOKBACK, prog(u, 0.6, 1)), [1, 0, 0.3], -26); return; }
  if (t < TTU[4]) { const u = ease(prog(t, TTU[3], TTU[4])); const f = [lerp(1, -0.75, u), 0, lerp(0.3, 0.66, u)]; runAt(hero, lerp(117.1, 117.0, u), lerp(0.15, 0.75, u), mixPose(LOOKBACK, PRY(0), u), f, -26); return; }
  if (t < TCOL + 0.05) { const u = prog(t, TTU[4], TCOL); const p = PRY(u); p.lean += 0.04 * Math.sin(t * 35); runAt(hero, 117.0, 0.75, p, [-0.75, 0, 0.66], -26); return; }
  if (t < 23.9) { const u = prog(t, TCOL, 23.9); runAt(hero, 117.0 + 0.6 * easeOut(u), 0.75 - 0.3 * u, mixPose(SHOCK, LOOKBACK, prog(u, 0.6, 1)), [lerp(-0.75, 1, ease(prog(u, 0.5, 1))), 0, 0.3], -26); return; }
  if (t < TSK) { const x = runE(t) + 0.6; runAt(hero, x, lerp(0.45, 0, prog(t, 23.9, 24.6)), runPose(x * Math.PI / 1.15), [1, 0, 0], -26); return; }
  if (t < 26.2) { const x = Math.min(XE, runE(TSK) + 0.6 + 2.0 * easeOut(prog(t, TSK, 25.7))); runAt(hero, x, 0, mixPose(SKID, EDGE_LOOK(t), prog(t, 25.7, 26.1)), [1, 0, 0], -26); return; }
  if (t < 28.0) { runAt(hero, XE, 0, EDGE_LOOK(t), [1, 0, 0.1], -26); return; }
  if (t < 32.4) { const turn = ease(prog(t, 28.0, 28.4)); const p = t > 29.8 && t < 30.6 ? mixPose(BACKED(t), SHOCK, win(t, 29.8, 30.6, 0.15)) : BACKED(t); runAt(hero, XE - 0.4 * ease(prog(t, 28.0, 28.5)) + 0.25 * ease(prog(t, 30.4, 31.2)), 0, p, [Math.cos(Math.PI * turn * 0.92), 0, 0.4 * Math.sin(Math.PI * turn)], -26); return; }
  if (t < TJ[0]) { const turn = ease(prog(t, 32.4, 32.65)); runAt(hero, XE - 0.15 - 0.8 * ease(prog(t, 32.4, 32.9)), 0, mixPose(BACKED(t), CROUCHJ, prog(t, 32.5, 32.9)), [Math.cos(Math.PI * 0.92 * (1 - turn)), 0, 0.4 * Math.sin(Math.PI * (1 - turn))], -26); return; }
  if (t < TJ[1]) { const x = lerp(XE - 0.95, XE + 0.3, prog(t, TJ[0], TJ[1])); runAt(hero, x, 0, runPose(x * Math.PI / 1.0), [1, 0, 0], -26); return; }
  const fl = floeAt(t);
  if (t < TJ[2]) { const u = prog(t, TJ[1], TJ[2]); runAt(hero, lerp(XE + 0.3, fl[0] - 0.3, u), lerp(0, fl[2], u), mixPose(mixPose(JUMP, FLY(0.5), clamp(u * 2)), CROUCHJ, prog(u, 0.85, 1)), [1, 0, 0], arcY(t, TJ[1], TJ[2], -26, fl[1] + 0.27, 1.6)); return; }
  if (t < 35.0) { runAt(hero, fl[0] - 0.3, fl[2], mixPose(CROUCHJ, LOOKBACK, prog(t, 34.75, 35.0)), [1, 0, 0], fl[1] + 0.27); return; }
  if (t < 35.7) { const u = ease(prog(t, 35.0, 35.7)); runAt(hero, fl[0] - 0.3, fl[2], LOOKBACK, [Math.cos(Math.PI * u), 0, 0.35 * Math.sin(Math.PI * u)], fl[1] + 0.27); return; }
  runAt(hero, fl[0] - 0.3, fl[2], t < 36.3 ? breathe(LOOKBACK, t) : mixPose(LOOKBACK, FIST(t), prog(t, 36.3, 36.8)), [-0.92, 0, 0.4], fl[1] + 0.27);
}

function crewAt(t) {
  const OFF = { A: [-1.0, -1.3], B: [-0.6, 1.2] };
  for (const [c, key] of [[A, 'A'], [B, 'B']]) { const [ox, oz] = OFF[key];
    if (t < 3.2) { const x = walkX(t) + ox; runAt(c, x, oz, walkPose(x * Math.PI / 0.62 + 1 + (key === 'B' ? 1 : 0))); continue; }
    if (t < D1) { const x = walkX(t) + ox; const turn = ease(prog(t, 3.3 + 0.08 * ox, 3.7 + 0.08 * ox)); runAt(c, x, oz, t > 4.3 ? mixPose(LOOKBACK, SHOCK, prog(t, 4.3, 4.5)) : breathe(LOOKBACK, t + ox), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)]); continue; }
    const turn = 1 - ease(prog(t, 5.0, 5.3)); const f0 = [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)];
    if (key === 'A') { const oz2 = lerp(oz, HOLE[1], prog(t, 7, 9.2));
      if (t < 9.55) { const x = Math.min(HOLE[0], runX(t, ox, 0.97)); runAt(c, x, oz2, runPose(x * Math.PI / 1.15 + 0.7), f0); continue; }
      if (t < 10.15) { const u = prog(t, 9.55, 10.1); runAt(c, HOLE[0] + 0.2 * u, HOLE[1], mixPose(runPose(1), FALLP, clamp(u * 4)), [1, 0, 0], -3.2 * u * u - 0.25 * u); c.clipY = 0.04; c.grey = prog(t, 9.6, 9.9); continue; }
      tagFx(c, t, 10.1, 11.6, HOLE[0], 1.4, HOLE[1]); continue; }
    if (key === 'B') { const oz2 = lerp(oz, 2.4, prog(t, 5, 7));
      if (t < 6.8) { const x = runX(t, ox, 0.95); runAt(c, x, oz2, runPose(x * Math.PI / 1.15 + 2.2), f0); continue; }
      const x0 = runX(6.8, ox, 0.95); const slideX = t2 => x0 + 4.2 * (1 - Math.exp(-(t2 - 6.8) * 1.4)); const x = slideX(Math.min(t, 9)); const z = lerp(oz2, 3.6, prog(t, 6.8, 8.4));
      if (t < 7.35) { const p = BALANCE(t * 1.8); p.L = [0.7 * Math.sin(t * 19), -0.2, 0.3]; p.R = [-0.6 * Math.sin(t * 19), -0.2, 0.3]; runAt(c, x, z, p, [1, 0, 0.3 * Math.sin(t * 9)]); continue; }
      if (t < 7.9) { runAt(c, x, z, mixPose(BALANCE(t), SLIDE, prog(t, 7.35, 7.5)), [1, 0, 0], -0.25 * prog(t, 7.35, 7.5)); continue; }
      if (t < 8.3) { runAt(c, x, z, CLIMB(prog(t, 7.9, 8.3)), [1, 0, 0.2]); continue; }
      if (t < 8.45) { const p = BALANCE(t * 2.5); p.L = [0.9, -0.1, 0.35]; runAt(c, x, z, p, [1, 0, -0.3]); continue; }
      const u = prog(t, 8.45, 8.7); pelAt(c, [x + 0.6 * u, lerp(0.95, 0.2, u * u), z], u < 1 ? mixPose(BALANCE(t), PRONE, u) : PRONE, [lerp(1, 0, u), -u, 0], [u, 1 - u, 0]); c.grey = prog(t, 8.5, 8.9);
      if (t > 8.8 && t < 10.6) c.tag = c.tagTxt; continue; }
  }
}

// ---------- mammoth meter icon ----------
const mIcon = col => { octx.beginPath(); octx.ellipse(0, -2, 13, 8, 0, 0, 7); octx.fill(); octx.beginPath(); octx.arc(11, -5, 6, 0, 7); octx.fill(); octx.lineWidth = 3; octx.beginPath(); octx.moveTo(15, -2); octx.quadraticCurveTo(20, 4, 17, 10); octx.stroke(); octx.fillRect(-10, 2, 4, 9); octx.fillRect(6, 2, 4, 9); };

window.renderFrame = function (t) {
  frameBegin(t);
  const cam = story(t);
  fx.push(['motes', '#ffffff', '#dff0ff', 40, 50]);
  const b = mBody(t); const dc = Math.hypot(cam.cp[0] - b.x, cam.cp[1] - (gY(b.x) + 3)); const stomp = t > 4 && t < 34.6 ? clamp(tb(MG.SP, t) / 6) * clamp(1 - dc / 30) : 0;
  let shk = 0.06 * stomp * Math.abs(Math.sin(tb(MG.D, t) / 2.5 * Math.PI * 2)) + 0.05 * pulse(t, D1, 0.3) + 0.16 * pulse(t, D2, 0.4) + 0.18 * pulse(t, 4.33, 0.3) + 0.04 * (t > 1.5 && t < 4.3 ? Math.abs(Math.sin(t * 4.4)) : 0)
    + 0.12 * pulse(t, TCOL + 0.4, 0.3) + RAMS.reduce((s, r) => s + 0.1 * pulse(t, r + 0.05, 0.25), 0) + 0.14 * pulse(t, TBRK, 0.3) + 0.06 * pulse(t, MJ[1], 0.2);
  // fx
  if (t > 4.3 && t < 6) { fx.push(['debris', -11, 2.0, 0, 4.33, 40, 1.3, ['#e8f4ff', '#a8d4f0', '#ffffff', '#7ab0d8']]); fx.push(['dust', -11, 0, 0, 4.33, 2.2, '235,245,255']); }
  if (t > 1.6 && t < 4.3) fx.push(['debris', -11, 4.4, 0, 1.6 + Math.floor((t - 1.6) / 0.9) * 0.9, 6, 0.4, ['#ffffff', '#dff0ff']]);
  if (t > 9.55 && t < 11) { fx.push(['dust', HOLE[0], 0, HOLE[1], 9.55, 0.7, '240,248,255']); fx.push(['debris', HOLE[0], 0.2, HOLE[1], 9.55, 16, 0.5, ['#ffffff', '#cfe6f8']]); }
  if (t > 7.35 && t < 9) fx.push(['dust', runX(6.8, -0.6, 0.95) + 3, 0, 3.2, 7.4, 0.5, '240,248,255']);
  if (t > TSH[1] && t < TSH[2]) { const x = tb(SLX, t); for (let k = 0; k < 3; k++) fx.push(['dust', x - 0.4, gY(x - 0.4), 0, t - 0.25 * k - 0.05, 0.35, '245,250,255']); }
  if (t > TSL[3] && t < TTU[0]) { const x = tb(SDX, t); for (let k = 0; k < 3; k++) fx.push(['dust', x - 0.8, gY(x - 0.8), 0, t - 0.25 * k - 0.05, 0.4, '245,250,255']); }
  if (t > 14.6 && t < 16.5) fx.push(['debris', 68.8, -12.3, 0, 14.65, 18, 0.5, ['#cfeaff', '#ffffff', '#8cc8ec']]);
  if (t > MJ[1] && t < MJ[1] + 1.6) fx.push(['dust', 72.5, -12, 0, MJ[1], 1.6, '240,248,255']);
  if (t > TCOL && t < TCOL + 2) { fx.push(['dust', ARX, -26, 0, TCOL + 0.35, 2.4, '235,245,255']); fx.push(['debris', ARX, -20.5, 0, TCOL, 30, 0.8, ['#e8f4ff', '#a8d4f0', '#ffffff']]); }
  for (const r of RAMS) if (t > r && t < r + 1.2) fx.push(['debris', ARX - 0.6, -23.5, 0, r + 0.05, 14, 0.7, ['#e8f4ff', '#a8d4f0', '#ffffff']]);
  if (t > TBRK && t < TBRK + 1.6) { fx.push(['debris', ARX, -24, 0, TBRK, 46, 1.3, ['#e8f4ff', '#a8d4f0', '#ffffff', '#7ab0d8']]); fx.push(['dust', ARX + 1, -26, 0, TBRK, 2.6, '235,245,255']); }
  if (t > 22.8 && t < TCOL) fx.push(['debris', ARX + 0.3, -26 + 5.8, 2.0, 22.8 + Math.floor((t - 22.8) / 0.3) * 0.3, 5, 0.3, ['#ffffff', '#cfe6f8']]);
  if (t > 33.4 && t < 35.4) { for (const s of [-1, 1]) fx.push(['dust', EDGE - 0.6, -26, s * 0.85, 33.4 + Math.floor((t - 33.4) / 0.3) * 0.3, 1.0, '240,248,255']); fx.push(['debris', EDGE + 0.2, -26.2, 0, 34.0, 24, 0.7, ['#ffffff', '#cfe6f8', '#8cc8ec']]); }
  if (t > TJ[2] && t < TJ[2] + 1.6) { const fl = floeAt(TJ[2]); fx.push(['splash', fl[0] + 1.8, SEA + 0.05, fl[2] + 0.6, TJ[2] + 0.05, 0.8]); fx.push(['dust', fl[0] - 0.3, fl[1] + 0.27, fl[2], TJ[2], 0.6, '240,248,255']); }
  render3D(cam, shk, 0.22);
  if ((t > D1 && t < 7.8) || (t > TSH[1] + 0.2 && t < TSH[2]) || (t > 17 && t < 20)) fx.push(['speed', t > 17 ? 0.55 : 0.4]);
  drawFx(t); drawChars(t);
  vignette(0.45); lowPoint(t, 26.4, 32.78);
  if (!CLEAN) { topShade(); const hy = TT ? 230 : 160, cy = hy + 190;
    survivorsPill(t, hy, survivors(t), [8.4, 10.0], '1 ESCAPED', TJ[2], D2);
    { hero.pelvis.getWorldPosition(V3); meter(t, hy + 92, prog(t, D1 - 0.1, D1 + 0.1) * (1 - prog(t, 32.78, 33)), clamp(Math.abs(V3.x - b.x) - 3.2, 0, 40), 24, 'MAMMOTH', mIcon); }
    cap('3 CROSSED THE GLACIER.', win(t, 0.3, 2.35), cy + 40); cap('THE ICE SHOOK.', win(t, 2.45, 4.3), cy + 40);
    cap('RUN.', win(t, 5.05, 6.8), cy + 50, RED, 96);
    cap("ONE COULDN'T STAND.", win(t, 7.5, 9.4), cy + 50); cap('ONE FELL IN.', win(t, 9.6, 10.9), cy + 50);
    cap('SHIELD. SLOPE. GO.', win(t, 11.1, 13.9), cy + 50); cap('THE BRIDGE BREAKS.', win(t, 14.1, 15.9), cy + 50, RED, 54); cap('GRAB THE SLED.', win(t, 16.1, 18.6), cy + 50);
    cap('AN OLD TUSK.', win(t, 21.7, 22.6), cy + 50); cap('PRY IT.', win(t, 22.65, 23.6), cy + 50, RED, 64); cap('BRING IT DOWN.', win(t, 23.65, 25.3), cy + 50);
    cap('THE ICE ENDS.', win(t, 26.2, 28.2), cy + 50, '#fff', 60); cap("IT WON'T STOP.", win(t, 28.3, 31.2), cy + 50); cap('JUMP.', win(t, 31.3, 32.75), cy + 50, RED, 72);
    cap('EVERYONE STOPPED.', win(t, 37.6, 39.5), cy + 50, '#fff', 48); cap("HE DIDN'T.", win(t, 38.2, 39.5), cy + 120, RED, 64); }
  frameEnd(t, 0.35 * pulse(t, D1, 0.25) + 0.9 * pulse(t, D2, 0.35) + 0.4 * pulse(t, TJ[2], 0.3) + 0.3 * pulse(t, 4.33, 0.2) + 0.3 * pulse(t, TBRK, 0.2));
};
