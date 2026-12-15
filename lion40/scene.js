// ================= LION SAVANNA — 3 walkers, golden savanna, a pride of lions. 40 s =================
const D1 = 5, D2 = 33;
const gY = x => 0;
const KX = 109.6, ACX = 73.2, BRY = 4.22, BRZ = 0.9;
const LT = new THREE.Vector3(28.4, 0, 3.9);   // low tree (B)
const JZ = 5.4;                                 // jeep lane

// ---------- textures ----------
const skyT = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2c5a9a'); gr.addColorStop(0.5, '#8ab0c8'); gr.addColorStop(0.78, '#f0c080'); gr.addColorStop(1, '#f4a058'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const dryT = TX(512, 512, (g, w, h) => { g.fillStyle = '#b89048'; g.fillRect(0, 0, w, h); for (let i = 0; i < 22000; i++) { g.fillStyle = `hsl(${36 + Math.random() * 14},${40 + Math.random() * 25}%,${35 + Math.random() * 28}%)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 3 + Math.random() * 6); } });
const lionT = TX(256, 256, (g, w, h) => { g.fillStyle = '#c89048'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { g.strokeStyle = `rgba(${Math.random() < 0.5 ? '230,180,110' : '150,100,50'},${0.25 + Math.random() * 0.3})`; g.lineWidth = 1.5; const x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6 + Math.random() * 6, y + (Math.random() - 0.5) * 3); g.stroke(); } });
const zebT = TX(256, 256, (g, w, h) => { g.fillStyle = '#f2f0ea'; g.fillRect(0, 0, w, h); let y = 0; while (y < h) { const b = 7 + Math.random() * 7; g.fillStyle = '#141414'; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + 3 * Math.sin(x * 0.05 + y)); for (let x = w; x >= 0; x -= 16) g.lineTo(x, y + b + 3 * Math.sin(x * 0.05 + y + 1)); g.fill(); y += b + 8 + Math.random() * 6; } });
const girT = TX(256, 256, (g, w, h) => { g.fillStyle = '#f0dcb0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const cx = i * 30 + (j % 2) * 15 + Math.random() * 6, cy = j * 30 + Math.random() * 6; g.fillStyle = `hsl(${24 + Math.random() * 8},60%,${32 + Math.random() * 10}%)`; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + Math.random() * 0.4, r = 10 + Math.random() * 3; g.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); } g.fill(); } });
const barkT = TX(256, 256, (g, w, h) => { g.fillStyle = '#5a4434'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '30,20,12' : '120,96,70'},.4)`; g.fillRect(Math.random() * w, 0, 2 + Math.random() * 5, h); } });

// ---------- ground ----------
{ const g = new THREE.PlaneGeometry(520, 220, 260, 110); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, (rnd(i * 0.37) - 0.5) * 0.08 + 0.6 * Math.sin(x * 0.07 + y * 0.05) * clamp((Math.abs(y) - 12) / 30)); } g.computeVertexNormals();
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 80, uv.getY(i) * 34);
  const m = new THREE.Mesh(g, std(0xffffff, 0.95, 0, { map: dryT, flatShading: true })); m.rotation.x = -Math.PI / 2; m.position.x = 90; m.receiveShadow = true; scene.add(m); }
// distant hills + sun
{ const hm = std(0x9a7a5a, 0.95, 0, { flatShading: true }); for (let i = 0; i < 14; i++) { const x = -60 + i * 22 + R(i) * 10, z = -120 - R(i + 1) * 40, h = 12 + R(i + 2) * 14; at(new THREE.Mesh(new THREE.ConeGeometry(h * 2.2, h, 6), hm), x, h / 2 - 2, z, false); }
  const s = new THREE.Mesh(new THREE.SphereGeometry(16, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffd090 })); s.position.set(60, 18, -220); scene.add(s); }
// grass: short tufts everywhere, tall patches
const grassM = std(0xc8a050, 0.9, 0, { flatShading: true }), grass2 = std(0xa88a3a, 0.9, 0, { flatShading: true });
{ const L = [], L2 = []; for (let i = 0; i < 2600; i++) { const x = -40 + R(i + 1) * 200, z = (R(i + 2) - 0.5) * 70; if (Math.abs(z) < 2.2) continue; (i % 2 ? L : L2).push([x, 0.2, z, R(i) * 3, (R(i + 3) - 0.5) * 0.4, (R(i + 4) - 0.5) * 0.4, 0.6 + R(i + 5) * 0.6, 1]); } instance(new THREE.ConeGeometry(0.06, 0.55, 3), grassM, L); instance(new THREE.ConeGeometry(0.06, 0.55, 3), grass2, L2); }
function tallGrass(x0, x1, z0, z1, n, seed) { const L = []; for (let i = 0; i < n; i++) { const x = lerp(x0, x1, R(seed + i)), z = lerp(z0, z1, R(seed + i + 500)); L.push([x, 0.5, z, R(i) * 3, (R(i + 3) - 0.5) * 0.3, (R(i + 4) - 0.5) * 0.3, 0.8 + R(i + 7) * 0.5, 1]); } instance(new THREE.ConeGeometry(0.07, 1.15, 3), R(seed) < 0.5 ? grassM : grass2, L, true); }
tallGrass(-20, -11, -3.5, 3.5, 420, 11); tallGrass(14, 19.5, -5.2, -2.6, 260, 900);
// acacias
const leafM = std(0x5a7030, 0.9, 0, { flatShading: true }), leafM2 = std(0x6a8038, 0.9, 0, { flatShading: true }), trunkM = std(0xffffff, 0.9, 0, { map: barkT });
function acacia(x, z, s) { cylBetween([x, 0, z], [x + 0.3 * s, 2.6 * s, z], 0.22 * s, 0.15 * s, trunkM, 6); for (const [dx, dz] of [[-1, 0.3], [1.1, -0.2], [0.1, 1]]) cylBetween([x + 0.3 * s, 2.6 * s, z], [x + dx * 1.3 * s, 3.6 * s, z + dz * s], 0.12 * s, 0.07 * s, trunkM, 5);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(2.6 * s, 2.0 * s, 0.55 * s, 9), R(x) < 0.5 ? leafM : leafM2); c.position.set(x + 0.2 * s, 3.85 * s, z); c.castShadow = true; scene.add(c); }
for (let i = 0; i < 26; i++) { const x = -30 + R(i + 40) * 190, s_ = R(i + 41) < 0.5 ? -1 : 1, z = s_ * (12 + R(i + 42) * 40); acacia(x, z, 1 + R(i + 43) * 0.6); }
acacia(4, -9, 1.2); acacia(52, 10, 1.3); acacia(92, -11, 1.4);
// the big acacia with the swing branch
{ cylBetween([ACX, 0, -2.6], [ACX + 0.2, 4.0, -2.4], 0.32, 0.22, trunkM, 7); for (const [dx, dz] of [[-1.6, -0.6], [1.5, -0.4], [0.2, -1.6]]) cylBetween([ACX + 0.2, 3.9, -2.4], [ACX + dx, 5.1, -2.4 + dz], 0.15, 0.08, trunkM, 5);
  cylBetween([ACX + 0.1, 3.95, -2.4], [ACX, 4.36, 1.6], 0.14, 0.07, trunkM, 6); cylBetween([ACX, 4.3, 0.6], [ACX + 0.5, 4.9, 1.2], 0.04, 0.02, trunkM, 4);
  for (const [r, y, dz, m] of [[3.8, 5.35, -2.4, leafM], [2.4, 5.8, -2.9, leafM2]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.75, 0.6, 10), m); c.position.set(ACX + 0.2, y, dz); c.castShadow = true; scene.add(c); } }
// low tree for B
{ cylBetween([LT.x, 0, LT.z], [LT.x + 0.1, 1.35, LT.z], 0.17, 0.13, trunkM, 6); cylBetween([LT.x + 0.1, 1.3, LT.z], [LT.x - 0.7, 2.1, LT.z - 0.3], 0.1, 0.06, trunkM, 5); cylBetween([LT.x + 0.1, 1.3, LT.z], [LT.x + 0.8, 2.2, LT.z + 0.5], 0.1, 0.06, trunkM, 5);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.2, 0.45, 9), leafM2); c.position.set(LT.x, 2.35, LT.z); c.castShadow = true; scene.add(c); }
// kopje rock
const rockM = std(0x9a8a78, 0.9, 0, { flatShading: true });
{ const m = at(new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.5, 2.9, 7), rockM), KX, 1.45, 0); m.rotation.y = 0.3; for (let k = 0; k < 6; k++) { const a = k * 1.05 + 0.4; const b = at(new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), rockM), KX + 2.6 * Math.cos(a), 0.5, 2.4 * Math.sin(a)); b.scale.set(0.9 + R(k) * 0.6, 0.6 + R(k + 1) * 0.5, 0.9 + R(k + 2) * 0.5); }
  const b = at(new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), rockM), KX + 0.6, 3.0, -0.9); b.scale.set(0.9, 0.5, 0.7); }
// termite mounds / scattered stones
{ const L = []; for (let i = 0; i < 60; i++) { const x = -20 + R(i + 300) * 170; const z = (R(i + 301) - 0.5) * 40; if (Math.abs(z) < 7) continue; L.push([x, 0.1, z, R(i) * 3, 0, 0, 0.3 + R(i + 302) * 0.6, 0.6]); } instance(new THREE.DodecahedronGeometry(1, 0), rockM, L, true);
  for (let i = 0; i < 8; i++) { const x = 10 + R(i + 700) * 140, z = (R(i + 701) < 0.5 ? -1 : 1) * (9 + R(i + 702) * 12); at(new THREE.Mesh(new THREE.ConeGeometry(0.8, 2.4 + R(i) * 1.2, 6), std(0xa06a40, 0.95, 0, { flatShading: true })), x, 1.2, z); } }

// ================= ANIMALS =================
const blob = (par, sx, sy, sz, x, y, z, mat, d = 1) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, d), mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = true; par.add(m); return m; };
const capsX = (par, r, len, mat, x, y, z, rz = 0) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 12), mat); m.rotation.z = Math.PI / 2 + rz; m.position.set(x, y, z); m.castShadow = true; par.add(m); return m; };
function legs(par, list, len, r0, r1, mat, footM) { return list.map(([x, z, ph]) => { const g = new THREE.Group(); g.position.set(x, 0, z); par.add(g); const l = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, len, 6), mat); l.position.y = -len / 2; l.castShadow = true; g.add(l); const f = new THREE.Mesh(new THREE.CylinderGeometry(r1 * 1.2, r1 * 1.3, 0.07, 6), footM); f.position.y = -len; g.add(f); return { g, ph }; }); }
// lions
const lionM = std(0xffffff, 0.85, 0, { map: lionT, flatShading: true }), maneM = std(0x6a3818, 0.95, 0, { flatShading: true }), pawM = std(0xb07838, 0.9), noseM = std(0x2a1410, 0.5);
function makeLion(s, male) { const root = new THREE.Group(); scene.add(root); root.rotation.order = 'YZX'; root.scale.setScalar(s); const body = new THREE.Group(); root.add(body);
  blob(body, 0.95, 0.38, 0.36, 0, 0, 0, lionM); blob(body, 0.45, 0.42, 0.37, 0.55, 0.05, 0, lionM);
  const head = new THREE.Group(); head.position.set(1.0, 0.28, 0); body.add(head);
  if (male) blob(head, 0.36, 0.48, 0.5, -0.1, -0.02, 0, maneM);
  blob(head, 0.3, 0.27, 0.25, 0.08, 0, 0, lionM); blob(head, 0.17, 0.13, 0.15, 0.32, -0.09, 0, lionM); blob(head, 0.05, 0.04, 0.06, 0.48, -0.03, 0, noseM);
  for (const z of [-1, 1]) { blob(head, 0.07, 0.07, 0.05, -0.02, 0.24, z * 0.16, lionM); blob(head, 0.035, 0.03, 0.03, 0.27, 0.08, z * 0.12, std(0x1a1000, 0.3, 0, { emissive: 0x806000, emissiveIntensity: 0.6 })); }
  const tail = new THREE.Group(); tail.position.set(-0.9, 0.12, 0); body.add(tail); cylBetween([0, 0, 0], [-0.7, -0.45, 0], 0.035, 0.025, lionM, 4, tail); blob(tail, 0.07, 0.09, 0.07, -0.72, -0.5, 0, maneM);
  const L = legs(body, [[0.6, 0.18, 0], [0.6, -0.18, 0.35], [-0.6, 0.18, Math.PI], [-0.6, -0.18, Math.PI + 0.35]], 0.62, 0.1, 0.07, pawM);
  return { root, body, head, tail, legs: L, s }; }
const NL = 5; const LI = []; for (let i = 0; i < NL; i++) LI.push(makeLion(i === 0 ? 1.15 : 0.95 + R(i + 900) * 0.12, i === 0));
const LK = [[0, -14], [4.3, -14], [5.2, -11.5], [11.55, 28], [15.3, 55], [17.75, 66], [19.95, 76], [25.2, 101.5], [26.4, 106], [41, 106]];
const LXs = smoothTable(t => kf(LK, t, 1), 10);
const LOFF = [{ d: 0, z: 0.1 }, { d: 1.6, z: -1.3 }, { d: 2.4, z: 1.4 }, { d: 3.3, z: -0.4 }, { d: -1.2, z: 1.0 }].map((o, i) => ({ ...o, ph: R(i + 2) * 6, a: i * Math.PI * 2 / NL + 0.5, r: 3.5 + (i % 3) * 0.55 }));
const LUNGE = [28.7, 29.8, 31.0, 32.1, 30.4];
// chase distance after the jeep (integrated speed)
const CHT = []; { let x = 108; for (let t = 33.3; t < 41; t += 0.01) { CHT.push(x); const v = 9.5 * ease(prog(t, 33.3, 34.0)) * (1 - ease(prog(t, 35.4, 37.4))); x += v * 0.01; } }
const CH = t => CHT[clamp(Math.floor((t - 33.3) / 0.01), 0, CHT.length - 1)];
function lionXZ(i, t) { const o = LOFF[i]; let x = tb(LXs, t) - o.d, z = o.z + 0.3 * Math.sin(t * 1.7 + o.ph);
  if (t < 5.2) x = -14 - o.d * 0.8 + (i === 4 ? -2.5 : 0);
  if (i === 4) { const u = ease(prog(t, 10.2, 11.0)) * (1 - ease(prog(t, 12.8, 15.5))); x = lerp(x, LT.x - 1.2, u); z = lerp(z, LT.z - 0.5, u); }
  const u = ease(prog(t, 25.6 + i * 0.1, 27.0 + i * 0.1)); if (u > 0) { const a = o.a + 0.1 * t + 0.2 * Math.sin(t * 0.5 + i); const ln = win(t, LUNGE[i] - 0.35, LUNGE[i] + 0.25, 0.15); const r = lerp(o.r, 2.75, ln); x = lerp(x, KX + r * Math.cos(a), u); z = lerp(z, 0.85 * r * Math.sin(a), u); }
  const c = ease(prog(t, 33.3 + i * 0.07, 34.0 + i * 0.07)); if (c > 0) { x = lerp(x, CH(t) - 1.5 * (o.d + 1.2), c); z = lerp(z, 3.0 + (i - 2) * 0.85, c); }
  return [x, z]; }
function poseLion(i, t) { const B = LI[i], o = LOFF[i]; const [x, z] = lionXZ(i, t); const [x1, z1] = lionXZ(i, t + 0.06), [x0, z0] = lionXZ(i, t - 0.06); const vx = (x1 - x0) / 0.12, vz = (z1 - z0) / 0.12; const sp = Math.hypot(vx, vz);
  let ry = Math.atan2(-vz, vx); if (sp < 1.5) { const k = 1 - sp / 1.5; const tg = t > 33 ? [x + 10, 3] : t > 20 ? [KX, 0] : [x + 10, z]; const ry2 = Math.atan2(-(tg[1] - z), tg[0] - x); let d = ry2 - ry; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; ry += d * k; }
  const run = clamp(sp / 4); const ph = t * (5 + 7 * run) * 1.5 + o.ph; const crouch = t < 5.2 ? 1 - ease(prog(t, 3.5 + i * 0.1, 4.2 + i * 0.1)) : 0;
  const ln = t > 26 && t < 33 ? win(t, LUNGE[i] - 0.3, LUNGE[i] + 0.3, 0.15) : 0; const rear = i === 4 ? win(t, 11.0, 12.8, 0.2) : 0;
  B.root.position.set(x, (0.88 - 0.42 * crouch + 0.12 * Math.abs(Math.sin(ph)) * run + 0.35 * Math.max(ln, rear)) * B.s, z);
  B.root.rotation.set(0, ry, 0.12 * Math.sin(ph) * run + 0.55 * Math.max(ln, rear) - 0.1 * crouch);
  B.legs.forEach((l, k) => { l.g.rotation.z = 0.75 * run * Math.sin(ph + l.ph) + (k < 2 ? -0.9 * crouch - 0.6 * Math.max(ln, rear) : 0.7 * crouch); });
  const roar = win(t, 4.3, 5.0, 0.1) + win(t, 26.8 + i * 0.4, 27.6 + i * 0.4, 0.15) * 0.8 + 0.6 * (ln + rear);
  B.head.rotation.z = -0.1 + 0.1 * Math.sin(ph) * run + 0.35 * roar - 0.25 * crouch; B.head.rotation.y = 0.25 * Math.sin(t * 1.2 + o.ph) * (1 - run);
  B.tail.rotation.z = 0.3 * Math.sin(t * 3 + o.ph) + 0.5 * run;
  return [x, z]; }
// zebras
const zebM = std(0xffffff, 0.75, 0, { map: zebT }), hoofM = std(0x141414, 0.6), blackM = std(0x161616, 0.8, 0, { flatShading: true });
function makeZebra(s) { const root = new THREE.Group(); scene.add(root); root.scale.setScalar(s); const body = new THREE.Group(); root.add(body);
  capsX(body, 0.36, 1.0, zebM, 0, 0, 0); cylBetween([0.55, 0.12, 0], [0.95, 0.78, 0], 0.19, 0.12, zebM, 8, body);
  const head = new THREE.Group(); head.position.set(0.98, 0.82, 0); body.add(head); capsX(head, 0.12, 0.36, zebM, 0.2, -0.12, 0, -0.6); blob(head, 0.09, 0.08, 0.1, 0.42, -0.33, 0, blackM);
  for (const z of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.18, 4), zebM); e.position.set(0, 0.12, z * 0.07); head.add(e); }
  cylBetween([0.52, 0.42, 0], [0.98, 0.98, 0], 0.04, 0.03, blackM, 4, body);
  cylBetween([-0.82, 0.15, 0], [-1.05, -0.35, 0], 0.03, 0.02, blackM, 4, body);
  const L = legs(body, [[0.45, 0.16, 0], [0.45, -0.16, Math.PI], [-0.45, 0.16, Math.PI], [-0.45, -0.16, 0]], 0.85, 0.08, 0.05, hoofM);
  L.forEach(l => l.g.position.y = -0.22); return { root, body, head, legs: L, s }; }
const NZ = 6; const ZB = []; for (let i = 0; i < NZ; i++) ZB.push(makeZebra(i === 0 ? 1.08 : 0.95 + R(i + 60) * 0.12));
const ZOFF = [{ d: 0, z: 0 }, { d: 2.4, z: -2.6 }, { d: -2.6, z: -1.6 }, { d: 4.4, z: -0.6 }, { d: 1.6, z: -4.2 }, { d: -4.8, z: -3.3 }].map((o, i) => ({ ...o, ph: R(i + 70) * 6 }));
const TZB = [11.55, 12.0, 15.3];
const zebX = (i, t) => 36.5 + 8.2 * (t - 12.0) - ZOFF[i].d * 1.1;
function zebZ(i, t) { if (i === 0) return t < 11.3 ? -2.3 : t < 12.0 ? lerp(-2.3, -1.2, ease(prog(t, 11.3, 12.0))) : lerp(-1.2, 0.5, ease(prog(t, 12.0, 15.0))); return ZOFF[i].z - 1.2 + 0.4 * Math.sin(t * 0.8 + i); }
const ZH = 1.14;
function poseZebra(i, t) { const Z = ZB[i], o = ZOFF[i]; const x = zebX(i, t), z = zebZ(i, t); const ph = t * 13 + o.ph; const vz = (zebZ(i, t + 0.05) - zebZ(i, t - 0.05)) / 0.1;
  Z.root.position.set(x, (ZH + 0.06 * Math.abs(Math.sin(ph))) * Z.s, z); Z.root.rotation.set(0, Math.atan2(-vz, 8.2), 0.07 * Math.sin(ph));
  Z.legs.forEach(l => l.g.rotation.z = 0.7 * Math.sin(ph + l.ph)); Z.head.rotation.z = 0.12 * Math.sin(ph * 0.5); Z.root.visible = t > 7 && t < 22; }
const zebBack = t => { const Z = ZB[0]; Z.root.updateMatrixWorld(true); return new THREE.Vector3(0.05, 0.36, 0).applyMatrix4(Z.root.matrixWorld); };
// giraffe
const girM = std(0xffffff, 0.8, 0, { map: girT }), girD = std(0x6a4020, 0.9, 0, { flatShading: true });
const GIR = (() => { const root = new THREE.Group(); scene.add(root); const body = new THREE.Group(); body.rotation.z = 0.12; root.add(body);
  capsX(body, 0.5, 1.0, girM, 0, 0, 0); cylBetween([0.55, 0.25, 0], [1.55, 2.6, 0], 0.22, 0.11, girM, 8, body);
  const head = new THREE.Group(); head.position.set(1.6, 2.65, 0); body.add(head); capsX(head, 0.14, 0.38, girM, 0.22, -0.1, 0, -0.35); blob(head, 0.08, 0.07, 0.11, 0.45, -0.2, 0, girD);
  for (const z of [-1, 1]) { cylBetween([0, 0.1, z * 0.06], [-0.03, 0.32, z * 0.07], 0.03, 0.03, girD, 4, head); blob(head, 0.04, 0.04, 0.04, -0.03, 0.33, z * 0.07, girD); const e = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.18, 4), girM); e.position.set(-0.05, 0.12, z * 0.14); e.rotation.x = z * 0.9; head.add(e); }
  cylBetween([0.6, 0.55, 0], [1.5, 2.75, 0], 0.03, 0.03, girD, 4, body); cylBetween([-0.95, 0.15, 0], [-1.15, -0.55, 0], 0.03, 0.02, girD, 4, body);
  const L = legs(root, [[0.55, 0.22, 0], [0.55, -0.22, Math.PI], [-0.55, 0.22, Math.PI], [-0.55, -0.22, 0]], 2.0, 0.11, 0.07, hoofM); L.forEach(l => l.g.position.y = -0.28);
  return { root, body, head, legs: L }; })();
const GH = 2.38, GV = 3.8;
const girX = t => 64.5 + GV * (Math.min(t, 17.3) - 15.75) + (t > 17.3 ? GV * 0.8 * (1 - Math.exp(-(t - 17.3) * 1.2)) : 0);
const girZ = t => lerp(1.4, 4.2, ease(prog(t, 17.2, 18.6)));
function poseGiraffe(t) { const x = girX(t), z = girZ(t); const ph = t * 6.5; GIR.root.position.set(x, GH + 0.05 * Math.abs(Math.sin(ph)), z); const vz = (girZ(t + 0.05) - girZ(t - 0.05)) / 0.1; GIR.root.rotation.set(0, Math.atan2(-vz, GV), 0.03 * Math.sin(ph));
  GIR.legs.forEach(l => l.g.rotation.z = 0.45 * Math.sin(ph + l.ph)); GIR.head.rotation.z = 0.1 * Math.sin(ph * 0.5); GIR.root.visible = t > 9 && t < 26; }
const girBack = (t, u) => { GIR.root.updateMatrixWorld(true); GIR.body.updateMatrixWorld(true); return new THREE.Vector3(u, 0.5 + 0.03, 0).applyMatrix4(GIR.body.matrixWorld); };
// rangers' jeep
const olive = std(0x6a6a3c, 0.7, 0.1, { flatShading: true }), tyreM = std(0x161616, 0.9), metalM = std(0x303030, 0.4, 0.6), glassM = std(0x9ab0c0, 0.1, 0.2, { transparent: true, opacity: 0.35 });
const JEEP = new THREE.Group(); scene.add(JEEP); const WH = [];
{ const b = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; JEEP.add(o); return o; };
  b(3.7, 0.5, 1.8, olive, 0, 0.78, 0); b(1.15, 0.38, 1.72, olive, 1.25, 1.2, 0); b(0.06, 0.7, 1.7, glassM, 0.62, 1.55, 0); b(0.08, 0.08, 1.74, metalM, 0.62, 1.9, 0);
  for (const z of [-0.86, 0.86]) b(2.3, 0.5, 0.08, olive, -0.65, 1.28, z); b(0.08, 0.5, 1.8, olive, -1.82, 1.28, 0);
  for (const z of [-0.8, 0.8]) { cylBetween([-0.25, 1.05, z], [-0.25, 2.15, z], 0.04, 0.04, metalM, 6, JEEP); } cylBetween([-0.25, 2.15, -0.8], [-0.25, 2.15, 0.8], 0.04, 0.04, metalM, 6, JEEP);
  b(0.45, 0.45, 0.6, std(0x3a2a1a, 0.8), 0.2, 1.25, -0.45); b(0.45, 0.45, 0.6, std(0x3a2a1a, 0.8), 0.2, 1.25, 0.45);
  for (const z of [-0.55, 0.55]) { const l = b(0.05, 0.14, 0.2, std(0xffffff, 0.3, 0, { emissive: 0xfff0c0, emissiveIntensity: 2 }), 1.84, 1.1, z); }
  for (const [x, z] of [[1.2, 0.92], [1.2, -0.92], [-1.15, 0.92], [-1.15, -0.92]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 14), tyreM); w.rotation.x = Math.PI / 2; const g = new THREE.Group(); g.position.set(x, 0.42, z); g.add(w); const hub = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.32), metalM); g.add(hub); w.castShadow = true; JEEP.add(g); WH.push(g); }
  const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.25, 12), tyreM); sp.rotation.z = Math.PI / 2; sp.position.set(-1.98, 1.2, 0); JEEP.add(sp); }
const JK = [[26, 50], [29, 72], [31.5, 95], [33.0, 106.8], [33.6, 111.6], [35, 124], [37, 146], [41, 190]];
const JXs = smoothTable(t => kf(JK, t, 1), 10);
const jeepW = (x, y, z) => { JEEP.updateMatrixWorld(true); return new THREE.Vector3(x, y, z).applyMatrix4(JEEP.matrixWorld); };

// ---------- timeline ----------
const V = 5.2, X0 = -1 + 1.1 * 3.2;
const walkX = t => -1 + 1.1 * Math.min(t, 3.2);
const runX = (t, off = 0, k = 1) => (t < 5.4 ? X0 + k * V * Math.pow(Math.max(0, t - 5), 2) / 0.8 : X0 + k * V * (t - 5.2)) + off;
const TG = [15.3, 15.75, 17.3, 17.75];      // jump to giraffe, run along back, leap to branch, grab
const SWK = [[17.75, -0.5], [18.3, 0.7], [18.85, -0.55], [19.4, 0.95]];
const swingA = t => { for (let i = 1; i < SWK.length; i++) if (t <= SWK[i][0]) { const u = prog(t, SWK[i - 1][0], SWK[i][0]); return lerp(SWK[i - 1][1], SWK[i][1], 0.5 - 0.5 * Math.cos(Math.PI * u)); } return SWK[SWK.length - 1][1]; };
const TLD = 19.95, LANDX = ACX + 4.5, VR = 5.6, TRK = [25.2, 25.9, 26.3];
const TOP = [KX - 0.6, 2.9, 0.3];
const TJP = [33.0, 33.6];
function survivors(t) { return 3 - (t > 8.2) - (t > 11.0); }
const CARVE = t => ({ ...SURF(t), lean: 0.12 + 0.08 * Math.sin(t * 3) });

function story(t) { reset(); fx = [];
  for (let i = 0; i < NL; i++) poseLion(i, t);
  for (let i = 0; i < NZ; i++) poseZebra(i, t);
  poseGiraffe(t);
  { const x = tb(JXs, t); JEEP.visible = t > 27; JEEP.position.set(x, 0.03 * Math.sin(t * 17) + 0.02 * Math.sin(t * 9), JZ); JEEP.rotation.set(0.012 * Math.sin(t * 7), 0, 0.015 * Math.sin(t * 5)); WH.forEach(w => w.rotation.z = -x / 0.42); }
  heroAt(t); crewAt(t);
  // ---- camera ----
  hero.root.updateMatrixWorld(true); hero.pelvis.getWorldPosition(V3); const hx = V3.x, hy = V3.y, hz = V3.z; const JX = JEEP.position.x;
  let cam;
  if (t < 2.4) { const x = walkX(t); cam = { cp: [x + 5, 1.8, 5.5], look: [x - 1, 1.2, 0], fov: 56 }; }
  else if (t < 4.3) { const x = walkX(t); cam = { cp: [x + 4, 2.4, 3.5], look: [-10, 0.8, -1.5], fov: 58 }; }
  else if (t < D1) cam = { cp: [-7.5, 2.6, 5], look: [-14.5, 0.8, -0.3], fov: 60 };
  else if (t < 7.4) cam = { cp: [hx + 4.5, hy + 2.0, 6], look: [hx - 1.5, hy + 0.2, 0], fov: 58 };
  else if (t < 9.8) { A.pelvis.getWorldPosition(V4); cam = { cp: [V4.x + 2.5, 2.6, V4.z - 6.5], look: [V4.x - 1, 0.7, V4.z], fov: 58 }; }
  else if (t < TZB[0]) cam = { cp: [LT.x + 3, 2.6, LT.z + 6.5], look: [LT.x - 0.5, 1.5, LT.z - 0.5], fov: 58 };
  else if (t < TG[0]) cam = { cp: [hx - 1.5, hy + 2.0, 7.5], look: [hx + 1.5, hy + 0.2, -0.5], fov: 60 };
  else if (t < TG[3]) cam = { cp: [hx - 1, hy + 0.3, hz + 8.5], look: [hx + 1.2, hy - 0.2, hz], fov: 60 };
  else if (t < 19.4) cam = { cp: [ACX - 3, 3.4, -7.5], look: [ACX + 0.3, 3.2, BRZ], fov: 60 };
  else if (t < TLD) cam = { cp: [hx - 1.5, 2.8, hz - 7], look: [hx + 0.5, hy, hz], fov: 60 };
  else if (t < TRK[0]) cam = { cp: [hx + 6, hy + 1.6, 3.2], look: [hx - 2, hy + 0.3, -0.5], fov: 58 };
  else if (t < 26.4) cam = { cp: [KX - 5, 2.6, 6], look: [KX - 1.5, 2.2, 0], fov: 60 };
  else if (t < 28.6) cam = { cp: [KX - 3, 7.5, 15], look: [KX, 2.2, 0], fov: 58 };
  else if (t < 30.8) cam = { cp: [KX - 5.5, 0.9, 2.5], look: [KX - 0.5, 3.8, 0.2], fov: 60 };
  else if (t < 32.78) cam = { cp: [KX + 3, 4.6, -2.0], look: [KX - 5, 2.6, 4.0], fov: 60 };
  else if (t < TJP[1] + 0.1) cam = { cp: [KX + 0.5, 3.4, 13], look: [KX + 0.8, 2.0, 2.8], fov: 60 };
  else if (t < 37) cam = { cp: [JX + 6, 2.8, JZ + 6.5], look: [JX - 3, 1.4, JZ - 0.5], fov: 60 };
  else cam = { cp: [JX + 3.5, 3.2, JZ + 0.9], look: [JX - 12, 1.0, JZ - 1.0], fov: 54 };
  sun.target.position.set(...cam.look); sun.position.set(cam.look[0] + 30, cam.look[1] + 22, cam.look[2] - 20);
  return cam; }

function heroAt(t) {
  if (t < 3.2) { const x = walkX(t); runAt(hero, x, 0, walkPose(x * Math.PI / 0.62)); return; }
  if (t < D1) { const x = walkX(t); const turn = ease(prog(t, 3.5, 3.9)); runAt(hero, x, 0, t > 4.3 ? mixPose(LOOKBACK, SHOCK, prog(t, 4.3, 4.45)) : breathe(LOOKBACK, t), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)]); return; }
  if (t < TZB[0]) { const x = runX(t); const turn = 1 - ease(prog(t, 5.0, 5.25)); runAt(hero, x, 0, runPose(x * Math.PI / 1.0, clamp((t - 5) * 3)), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)]); return; }
  if (t < TZB[1]) { const u = prog(t, TZB[0], TZB[1]); const x0 = runX(TZB[0]); const b = zebBack(TZB[1]); runAt(hero, lerp(x0, b.x, u), lerp(0, b.z, u), mixPose(JUMP, CARVE(t), u), [1, 0, 0], arcY(u, 0, 1, 0, b.y, 0.9)); return; }
  if (t < TG[0]) { const b = zebBack(t); runAt(hero, b.x, b.z, CARVE(t), [0.3, 0, 1], b.y); return; }
  if (t < TG[1]) { const u = prog(t, TG[0], TG[1]); const a = zebBack(TG[0]), b = girBack(TG[1], -0.6); runAt(hero, lerp(a.x, b.x, u), lerp(a.z, b.z, u), mixPose(JUMP, CROUCHJ, prog(u, 0.6, 1)), [1, 0, 0], arcY(u, 0, 1, a.y, b.y, 0.8)); return; }
  if (t < TG[2]) { const u = prog(t, TG[1], TG[2]); const b = girBack(t, lerp(-0.6, 0.75, u)); runAt(hero, b.x, b.z, u < 0.15 ? mixPose(CROUCHJ, runPose(1), u / 0.15) : runPose(u * 9, 0.9), [1, 0, 0], b.y); return; }
  if (t < TG[3]) { const u = prog(t, TG[2], TG[3]); const b = girBack(TG[2], 0.75); handsAt(hero, [lerp(b.x + 0.3, ACX, u), lerp(b.y + 2.0, BRY, u) + 0.5 * Math.sin(Math.PI * u), lerp(b.z, BRZ, u)], mixPose(JUMP, HANG(0.3), u), [0, 1]); return; }
  if (t < 19.4) { const a = swingA(t); handsAt(hero, [ACX, BRY, BRZ], HANG(0.25 + 0.35 * Math.abs(a)), [-Math.sin(a), Math.cos(a)]); return; }
  if (t < TLD) { const u = prog(t, 19.4, TLD); const x0 = ACX + 1.6; runAt(hero, lerp(x0, LANDX, u), lerp(BRZ, 0.4, u), mixPose(FLY(u), CROUCHJ, prog(u, 0.6, 1)), [1, 0, 0], arcY(u, 0, 1, 1.6, 0, 0.9)); return; }
  if (t < TRK[0]) { const x = LANDX + VR * (t - TLD); const z = lerp(0.4, 0, prog(t, TLD, TLD + 1)); runAt(hero, x, z, t < TLD + 0.2 ? mixPose(CROUCHJ, runPose(x * Math.PI / 1.05), prog(t, TLD, TLD + 0.2)) : runPose(x * Math.PI / 1.05), [1, 0, 0]); return; }
  const x1 = LANDX + VR * (TRK[0] - TLD);
  if (t < TRK[1]) { const u = prog(t, TRK[0], TRK[1]); pelAt(hero, [lerp(x1, KX - 1.85, u), lerp(0.95, 3.0, ease(u)), 0], CLIMB(u), [1, 0, 0]); return; }
  if (t < TRK[2]) { const u = prog(t, TRK[1], TRK[2]); runAt(hero, lerp(KX - 1.7, TOP[0], u), lerp(0, TOP[2], u), mixPose(CROUCHJ, LOOKBACK, u), [-1, 0, 0], TOP[1]); return; }
  if (t < 30.8) { let p = mixPose(BACKED(t), EDGE_LOOK(t), 0.5 + 0.5 * Math.sin(t * 0.9)); let s = 0; for (const l of LUNGE) s = Math.max(s, win(t, l - 0.25, l + 0.45, 0.15)); p = mixPose(p, COWER(t), s * 0.8); const a = t * 0.35; runAt(hero, TOP[0], TOP[2], p, [-Math.cos(a), 0, Math.sin(a) * 0.6]); hero.root.position.y = TOP[1]; return; }
  if (t < TJP[0]) { const turn = ease(prog(t, 30.8, 31.4)); runAt(hero, TOP[0], TOP[2], mixPose(mixPose(BACKED(t), LOOKBACK, turn), CROUCHJ, prog(t, 32.4, 32.9)), [lerp(-1, -0.5, turn), 0, lerp(0.2, 0.85, turn)], TOP[1]); return; }
  if (t < TJP[1]) { const u = prog(t, TJP[0], TJP[1]); const d = jeepW(-1.0, 1.05, 0.1); runAt(hero, lerp(TOP[0], d.x, u), lerp(TOP[2], d.z, u), mixPose(FLY(u), CROUCHJ, prog(u, 0.65, 1)), [0.3, 0, 1], arcY(u, 0, 1, TOP[1], d.y, 1.0)); return; }
  const d = jeepW(-1.0, 1.05, 0.1); runAt(hero, d.x, d.z, t < 34.3 ? CROUCHJ : t < 37.4 ? mixPose(CROUCHJ, breathe(LOOKBACK, t), prog(t, 34.3, 34.8)) : mixPose(LOOKBACK, FIST(t), prog(t, 37.4, 37.9)), [-1, 0, 0], d.y);
}

function crewAt(t) {
  { const p = jeepW(0.2, 1.35, -0.45); if (JEEP.visible) pelAt(C, [p.x, p.y, p.z], { ...SITP, aL: [1.2, 0.5, 0.3, 0], aR: [1.2, 0.5, 0.3, 0], head: t > 32.6 && t < 34 ? 0.3 : -0.1 }, [1, 0, 0]); }
  const OFF = { A: [-1.1, -1.0], B: [-0.6, 1.0] };
  for (const [c, key] of [[A, 'A'], [B, 'B']]) { const [ox, oz] = OFF[key];
    if (t > 13) continue;
    if (t < 3.2) { const x = walkX(t) + ox; runAt(c, x, oz, walkPose(x * Math.PI / 0.62 + 1 + (key === 'B' ? 1 : 0))); continue; }
    if (t < D1) { const x = walkX(t) + ox; const turn = ease(prog(t, 3.4 + 0.08 * ox, 3.8 + 0.08 * ox)); runAt(c, x, oz, t > 4.3 ? mixPose(LOOKBACK, SHOCK, prog(t, 4.3, 4.5)) : breathe(LOOKBACK, t + ox), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)]); continue; }
    const turn = 1 - ease(prog(t, 5.0, 5.3)); const f0 = [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)];
    if (key === 'A') { const z = lerp(oz, -2.4, prog(t, 5, 7.6));
      if (t < 7.6) { const x = runX(t, ox - 0.2, 0.97); runAt(c, x, z, runPose(x * Math.PI / 1.0 + 0.7), f0); continue; }
      const x0 = runX(7.6, ox - 0.2, 0.97);
      if (t < 8.0) { const u = prog(t, 7.6, 8.0); const x = x0 + 2.2 * easeOut(u); pelAt(c, [x, lerp(0.95, 0.45, u) + 0.4 * Math.sin(Math.PI * u), lerp(z, -3.6, u)], mixPose(runPose(2), DIVE, u), [1, -0.3 * u, 0]); continue; }
      { const x = x0 + 2.2; runAt(c, x, -3.6, COWER(t), [0.3, 0, 1]); c.grey = prog(t, 8.2, 8.6); if (t > 8.6 && t < 10.4) c.tag = c.tagTxt; continue; } }
    if (key === 'B') { const z = lerp(oz, LT.z - 0.2, prog(t, 6, 10.0));
      if (t < 10.0) { const x = Math.min(runX(t, ox + 0.3, 0.97), LT.x - 0.4); runAt(c, x, z, runPose(x * Math.PI / 1.0 + 2.2), f0); continue; }
      if (t < 10.6) { const u = prog(t, 10.0, 10.6); pelAt(c, [LT.x - 0.25, lerp(0.95, 1.6, ease(u)), LT.z - 0.15], CLIMB(u), [1, 0, 0.2]); continue; }
      pelAt(c, [LT.x - 0.05, 1.62, LT.z - 0.05], mixPose(SITP, { ...SITP, aL: [0.4, 0.6, 1.8, 0], aR: [0.4, 0.6, 1.8, 0], lean: 0.2 }, prog(t, 10.9, 11.1)), [0, 0, 1]); c.grey = prog(t, 11.0, 11.4); if (t > 11.3 && t < 12.6) c.tag = c.tagTxt; continue; }
  }
}

// ---------- lights ----------
scene.background = skyT; scene.fog = new THREE.FogExp2(0xe8c898, 0.0065);
const hemi = new THREE.HemisphereLight(0xfff0d8, 0x7a5a30, 1.2); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffd8a0, 3.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 140 }); sun.shadow.bias = -0.0006; scene.add(sun, sun.target);
renderer.toneMappingExposure = 1.0;

// ---------- characters ----------
const [A, B, C] = makeCrew([{ acc: 'hat', tag: 'HID IN THE GRASS', bulk: 0.1 }, { acc: 'glasses', tag: 'TREE TOO LOW', bulk: 0.06 }, { acc: 'cap', tag: '', bulk: 0.08 }]);

const lIcon = col => { octx.beginPath(); octx.arc(0, 0, 11, 0, 7); octx.fill(); octx.lineWidth = 3; for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; octx.beginPath(); octx.moveTo(11 * Math.cos(a), 11 * Math.sin(a)); octx.lineTo(16 * Math.cos(a), 16 * Math.sin(a)); octx.stroke(); } };

window.renderFrame = function (t) {
  frameBegin(t);
  const cam = story(t);
  fx.push(['motes', '#fff0c0', '#ffffff', 30, -10]);
  let shk = 0.05 * pulse(t, D1, 0.3) + 0.16 * pulse(t, D2, 0.4) + 0.06 * pulse(t, 4.3, 0.25) + 0.04 * pulse(t, TZB[1], 0.2) + 0.04 * pulse(t, TG[1], 0.2) + 0.05 * pulse(t, TLD, 0.2) + LUNGE.reduce((s, r) => s + 0.05 * pulse(t, r, 0.25), 0) + 0.05 * pulse(t, TJP[1], 0.25) + 0.03 * clamp((t - 5) / 2) * (t < 25 ? 1 : 0);
  if (t > 4.2 && t < 6) fx.push(['debris', -14, 1.0, 0, 4.3, 26, 0.7, ['#c8a050', '#a88a3a', '#e0c070']]);
  for (let i = 0; i < NL; i++) { const [x, z] = lionXZ(i, t); if (t > 5.2 && (t < 25.8 || (t > 33.3 && t < 38.5))) fx.push(['dust', x - 0.8, 0, z, Math.floor(t * 3) / 3, t > 36 ? 1.0 : 0.6, '200,170,120']); }
  if (t > 9 && t < 16) for (let i = 0; i < NZ; i += 2) fx.push(['dust', zebX(i, t) - 0.8, 0, zebZ(i, t), Math.floor(t * 3) / 3, 0.5, '200,170,120']);
  if (t > 7.6 && t < 9.2) fx.push(['debris', runX(7.6, -1.3, 0.97) + 2.2, 0.8, -3.6, 7.9, 20, 0.6, ['#c8a050', '#a88a3a']]);
  if (t > TLD && t < TLD + 1.2) fx.push(['dust', LANDX, 0, 0.4, TLD, 0.7, '200,170,120']);
  if (t > 27 && t < 40) fx.push(['dust', JEEP.position.x - 2.2, 0, JZ, Math.floor(t * 4) / 4, 0.9, '200,170,120']);
  if (t > 17.75 && t < 18.6) fx.push(['debris', ACX, BRY + 0.4, BRZ, 17.8, 14, 0.5, ['#5a7030', '#6a8038']]);
  render3D(cam, shk, 0.35);
  if ((t > D1 && t < 7.4) || (t > TZB[1] && t < TG[0]) || (t > TLD && t < TRK[0]) || t > 33.6 && t < 37) fx.push(['speed', 0.45]);
  drawFx(t); drawChars(t);
  vignette(0.45); lowPoint(t, 26.4, 32.78);
  if (!CLEAN) { topShade(); const hy = TT ? 230 : 160, cy = hy + 190;
    survivorsPill(t, hy, survivors(t), [8.2, 11.0], '1 ESCAPED', TJP[1], D2);
    { hero.pelvis.getWorldPosition(V3); let d = 99; for (let i = 0; i < NL; i++) d = Math.min(d, LI[i].root.position.distanceTo(V3)); meter(t, hy + 92, prog(t, D1 - 0.1, D1 + 0.1) * (1 - prog(t, 32.78, 33)), clamp(d - 1.5, 0, 40), 20, 'LIONS', lIcon); }
    cap('3 WALKED THE SAVANNA.', win(t, 0.3, 2.35), cy + 40); cap('THE GRASS MOVED.', win(t, 2.45, 4.3), cy + 40);
    cap('RUN.', win(t, 5.05, 6.8), cy + 50, RED, 96);
    cap('ONE HID IN THE GRASS.', win(t, 7.7, 9.7), cy + 50); cap('ONE CLIMBED A LOW TREE.', win(t, 10.0, 11.5), cy + 50);
    cap('A ZEBRA.', win(t, 11.6, 13.4), cy + 50, RED, 64); cap('RIDE IT.', win(t, 13.6, 15.2), cy + 50);
    cap('THE GIRAFFE.', win(t, 15.4, 17.6), cy + 50, RED, 60); cap('THE BRANCH.', win(t, 17.8, 19.8), cy + 50);
    cap('KEEP RUNNING.', win(t, 20.2, 22.8), cy + 50); cap('THE ROCK.', win(t, 23.2, 25.9), cy + 50, RED, 60);
    cap('SURROUNDED.', win(t, 26.6, 28.4), cy + 50, '#fff', 56); cap('NO WAY DOWN.', win(t, 28.6, 30.6), cy + 50); cap('AN ENGINE.', win(t, 30.8, 32.75), cy + 50, RED, 62);
    cap('THE PRIDE STOPPED.', win(t, 37.4, 39.5), cy + 50, '#fff', 50); cap('HE DIDN\'T.', win(t, 38.0, 39.5), cy + 120, RED, 64); }
  frameEnd(t, 0.35 * pulse(t, D1, 0.25) + 0.9 * pulse(t, D2, 0.35) + 0.3 * pulse(t, TJP[1], 0.25));
};
