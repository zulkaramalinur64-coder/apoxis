// ================= EAGLE CLIFFS — 3 climbers on a cliff, a giant eagle. 40 s =================
const D1 = 5, D2 = 33;
const VAL = -45;                                   // valley floor
// ledges: x0, x1, top y, front z
const LED = [[-16, 20, 0, 1.7], [20, 34, 0, 0.42], [36.2, 40, -1.0, 1.0], [42.2, 45.2, -2.4, 1.0], [47.2, 50.2, -1.4, 1.0], [52.2, 61.2, -3.0, 1.2], [60.5, 82, -13, 1.6]];
const lY = x => x < 34 ? 0 : -99;
const gY = lY;
const OVH = [23, 31.4];                            // overhang over the narrow ledge
const LAD = new THREE.Vector3(63.6, 3.5, 0.55), LADL = 15.2;
const XE = 81.5;

// ---------- textures ----------
const rockT = TX(1024, 1024, (g, w, h) => { g.fillStyle = '#8c7c6a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const x = Math.random() * w, y = Math.random() * h, r = 20 + Math.random() * 90; g.fillStyle = `hsla(${25 + Math.random() * 15},${12 + Math.random() * 18}%,${30 + Math.random() * 35}%,${0.25 + Math.random() * 0.35})`; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28 + Math.random() * 0.5; const rr = r * (0.6 + Math.random() * 0.5); k ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); }
  for (let y = 0; y < h; y += 30 + Math.random() * 60) { g.fillStyle = 'rgba(50,38,28,.12)'; g.fillRect(0, y, w, 2 + Math.random() * 4); } speck(g, w, h, 70000, 0.3); cracks(g, w, h, 110, 'rgba(30,22,16,.6)'); }, [1, 1]);
const skyT = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a78c8'); gr.addColorStop(0.5, '#8ec0ea'); gr.addColorStop(0.8, '#f2dcb8'); gr.addColorStop(1, '#f6c890'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const grassT = TX(512, 512, (g, w, h) => { g.fillStyle = '#5a8a32'; g.fillRect(0, 0, w, h); for (let i = 0; i < 20000; i++) { g.fillStyle = `hsl(${78 + Math.random() * 30},${40 + Math.random() * 20}%,${25 + Math.random() * 25}%)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 4 + Math.random() * 5); } }, [40, 40]);
const featherT = TX(512, 512, (g, w, h) => { g.fillStyle = '#4a3020'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const x = Math.random() * w, y = Math.random() * h; g.strokeStyle = `rgba(${Math.random() < 0.4 ? '150,105,60' : '20,12,6'},${0.3 + Math.random() * 0.5})`; g.lineWidth = 2 + Math.random() * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 18 + Math.random() * 20, y + (Math.random() - 0.5) * 6); g.stroke(); } }, [1, 1]);
const jacketT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#5f6a2e'; g.fillRect(0, 0, w, h); speck(g, w, h, 6000, 0.2); g.strokeStyle = '#2a2e14'; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); g.strokeStyle = '#c8c0a0'; g.lineWidth = 2; g.setLineDash([6, 6]); g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#3a4018'; g.fillRect(30, 140, 70, 60); g.fillRect(w - 100, 140, 70, 60); });

// ---------- cliff wall ----------
const rockM = std(0xffffff, 0.92, 0, { map: rockT, vertexColors: true, flatShading: true });
{ const g = new THREE.PlaneGeometry(320, 150, 320, 150); const p = g.attributes.position; const col = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); const n = Math.sin(x * 0.9 + y * 0.3) * 0.25 + Math.sin(x * 0.23 - y * 0.41) * 0.6 + (rnd(i * 1.3) - 0.5) * 0.35 + Math.sin(y * 1.7) * 0.15; p.setZ(i, -0.9 + n * 0.9 - 0.9);
    const k = 0.75 + 0.25 * Math.sin(y * 0.8 + Math.sin(x * 0.1) * 2) * 0.5 + 0.2 * rnd(i); col.push(0.95 * k, 0.86 * k, 0.76 * k); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, rockM); m.position.set(60, 20, -0.6); m.receiveShadow = true; m.castShadow = true; scene.add(m);
  const t = m.material.map; t.repeat.set(1, 1); g.attributes.uv.array.forEach((v, i, a) => { a[i] = v * (i % 2 ? 22 : 46); }); }
const ledgeM = std(0xffffff, 0.9, 0, { map: rockT, color: 0xb8a48a, flatShading: true });
const rockGeo = new THREE.DodecahedronGeometry(1, 0);
{ const L = []; for (const [x0, x1, y, zf] of LED) { const w = x1 - x0, d = zf + 1.6; const m = bx(w, 1.4, d, ledgeM, (x0 + x1) / 2, y - 0.7, zf - d / 2); m.receiveShadow = true;
    for (let x = x0 + 0.5; x < x1; x += 0.9) L.push([x, y - 1.3 - R(x) * 0.6, zf - 0.6 - R(x + 1) * 0.6, R(x) * 3, R(x + 2), 0, 0.6 + R(x + 3) * 0.6, 1.2, 1, 1]); }
  // loose stones on ledges
  for (let i = 0; i < 90; i++) { const k = i % LED.length; const [x0, x1, y, zf] = LED[k]; L.push([x0 + R(i + 40) * (x1 - x0), y + 0.05, -1.0 + R(i + 41) * 0.5, R(i) * 3, R(i + 1), 0, 0.12 + R(i + 42) * 0.2]); }
  instance(rockGeo, ledgeM, L, true);
  // overhang
  bx(OVH[1] - OVH[0], 1.6, 2.0, ledgeM, (OVH[0] + OVH[1]) / 2, 1.2 + 0.8, -0.4);
  const O = []; for (let x = OVH[0]; x < OVH[1]; x += 0.8) O.push([x, 1.25, 0.4 - R(x) * 0.3, R(x) * 3, R(x + 1), 0, 0.45 + R(x + 2) * 0.3]); instance(rockGeo, ledgeM, O, true);
  // outcrop the ladder hangs from
  bx(3.0, 1.2, 2.6, ledgeM, LAD.x, LAD.y + 0.6, 0.0); }
// valley
{ const gm = new THREE.Mesh(new THREE.PlaneGeometry(600, 400), std(0xffffff, 0.95, 0, { map: grassT })); gm.rotation.x = -Math.PI / 2; gm.position.set(80, VAL, 200); gm.receiveShadow = true; scene.add(gm);
  const rv = new THREE.Mesh(new THREE.PlaneGeometry(600, 7), std(0x3a7ab0, 0.2, 0.3)); rv.rotation.x = -Math.PI / 2; rv.position.set(80, VAL + 0.05, 46); scene.add(rv);
  const tr = std(0x5a3e24, 0.9, 0, { flatShading: true }); const lf = [0x3a7a2a, 0x4a8a32, 0x2f6a24].map(c => std(c, 0.9, 0, { flatShading: true }));
  for (let i = 0; i < 90; i++) { const x = -40 + R(i + 500) * 220, z = 6 + R(i + 501) * 140; if (Math.abs(z - 46) < 6) continue; if (Math.hypot(x - 96.5, z - 9) < 7 || (Math.abs(x - 100) < 14 && z < 40)) continue; const h = 3 + R(i) * 4; cylBetween([x, VAL, z], [x, VAL + h, z], 0.3, 0.2, tr, 6);
    at(new THREE.Mesh(new THREE.ConeGeometry(1.8 + R(i + 1), 5 + R(i + 2) * 3, 7), lf[i % 3]), x, VAL + h + 1.5, z); }
  for (let i = 0; i < 40; i++) { const m = at(new THREE.Mesh(rockGeo, ledgeM), -30 + R(i + 900) * 200, VAL + 0.4, 1 + R(i + 901) * 6); m.scale.setScalar(1 + R(i + 902) * 3); }
  const hm = std(0x7a8a9a, 0.95, 0, { flatShading: true }); for (let i = 0; i < 16; i++) { const x = -150 + i * 30 + R(i) * 20, z = 220 + R(i + 1) * 60, h = 40 + R(i + 2) * 70; at(new THREE.Mesh(new THREE.ConeGeometry(h, h, 6), hm), x, VAL + h / 2, z, false); } }
// clouds
const cloudM = std(0xffffff, 1, 0, { emissive: 0xffffff, emissiveIntensity: 0.35, flatShading: true });
const cloud = (x, y, z, s) => { const g = new THREE.Group(); for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), cloudM); m.position.set((R(x + k) - 0.5) * 3 * s, (R(y + k) - 0.3) * 0.8 * s, (R(z + k) - 0.5) * 1.6 * s); m.scale.setScalar(s * (0.9 + R(k + x) * 0.8)); g.add(m); } g.position.set(x, y, z); scene.add(g); return g; };
for (let i = 0; i < 26; i++) cloud(-40 + R(i + 300) * 220, 18 + R(i + 301) * 40, 25 + R(i + 302) * 140, 4 + R(i + 303) * 5);
for (const [x, y, z, s] of [[115, 8, 78, 6], [122, 6, 74, 5], [108, 10, 82, 5], [118, 13, 86, 6], [127, 10, 80, 5]]) cloud(x, y, z, s);
for (let i = 0; i < 8; i++) cloud(-10 + i * 22, -26 + R(i) * 6, 30 + R(i + 1) * 30, 4);

// ---------- ladder ----------
const LADG = new THREE.Group(); LADG.position.copy(LAD); scene.add(LADG);
{ const ropeM = std(0x8a6a40, 0.9); const rungM = std(0x6a4a28, 0.85); for (const s of [-1, 1]) cylBetween([s * 0.3, 0, 0], [s * 0.3, -LADL, 0], 0.035, 0.035, ropeM, 5, LADG); for (let d = 0.5; d < LADL; d += 0.38) { if (R(d * 7) < 0.08) continue; cylBetween([-0.32, -d, 0], [0.32, -d + (R(d) - 0.5) * 0.06, 0], 0.035, 0.035, rungM, 5, LADG); } }
// ---------- jacket cloth ----------
const JN = [9, 7]; const JAC = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, JN[0] - 1, JN[1] - 1), std(0xffffff, 0.9, 0, { map: jacketT, side: THREE.DoubleSide })); JAC.castShadow = true; scene.add(JAC); JAC.frustumCulled = false;

// ================= EAGLE =================
const featM = std(0xffffff, 0.85, 0, { map: featherT, flatShading: true }), whiteM = std(0xf4f0e8, 0.8, 0, { flatShading: true }), yelM = std(0xf0b020, 0.5, 0, { flatShading: true }), clawM = std(0x141010, 0.4);
const EG = (() => { const root = new THREE.Group(); scene.add(root); root.rotation.order = 'YZX'; const body = new THREE.Group(); root.add(body);
  const blob = (par, sx, sy, sz, x, y, z, mat, det = 1) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, det), mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = true; par.add(m); return m; };
  blob(body, 1.6, 0.72, 0.78, 0, 0, 0, featM); blob(body, 0.9, 0.55, 0.6, 0.7, -0.15, 0, featM);
  const head = new THREE.Group(); head.position.set(1.55, 0.35, 0); body.add(head); blob(head, 0.62, 0.55, 0.5, 0, 0, 0, whiteM); blob(head, 0.5, 0.45, 0.48, -0.45, -0.1, 0, whiteM);
  const beak = new THREE.Group(); beak.position.set(0.5, -0.05, 0); head.add(beak); blob(beak, 0.32, 0.17, 0.17, 0.15, 0, 0, yelM); const hook = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.38, 6), yelM); hook.position.set(0.42, -0.12, 0); hook.rotation.z = Math.PI * 0.82; beak.add(hook);
  const jaw = blob(beak, 0.24, 0.07, 0.13, 0.12, -0.13, 0, yelM);
  for (const s of [-1, 1]) { blob(head, 0.11, 0.11, 0.06, 0.32, 0.12, s * 0.38, std(0xffc020, 0.3, 0, { emissive: 0x806000, emissiveIntensity: 0.6 }), 1); blob(head, 0.05, 0.06, 0.03, 0.36, 0.12, s * 0.42, clawM, 1); const br = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.12), featM); br.position.set(0.3, 0.24, s * 0.34); br.rotation.z = -0.35; head.add(br); }
  const tail = new THREE.Group(); tail.position.set(-1.5, 0.05, 0); body.add(tail); for (let i = -3; i <= 3; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.05, 0.28), whiteM); f.position.set(-0.6, 0, i * 0.04); f.rotation.y = i * 0.12; f.geometry.translate(0, 0, 0); tail.add(f); }
  const wings = []; for (const s of [-1, 1]) { const sh = new THREE.Group(); sh.position.set(0.25, 0.3, s * 0.6); body.add(sh);
    const inner = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 2.6), featM); inner.position.set(-0.15, 0, s * 1.3); inner.castShadow = true; sh.add(inner);
    const cov = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.16, 2.5), featM); cov.position.set(0.35, 0.03, s * 1.25); sh.add(cov);
    const el = new THREE.Group(); el.position.set(0, 0, s * 2.6); sh.add(el);
    const outer = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.1, 2.2), featM); outer.position.set(-0.25, 0, s * 1.1); outer.castShadow = true; el.add(outer);
    for (let k = 0; k < 6; k++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 1.5), featM); f.position.set(0.2 - k * 0.24, 0, s * (2.4 + 0.15 * Math.sin(k))); f.rotation.y = s * (0.25 - k * 0.12); f.castShadow = true; el.add(f); }
    wings.push({ s, sh, el }); }
  const legs = []; for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(0.3, -0.45, s * 0.35); body.add(g); const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 1.0, 6), yelM); lg.position.y = -0.5; g.add(lg); const fur = blob(g, 0.25, 0.35, 0.22, 0, -0.1, 0, featM);
    for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.42, 5), clawM); const a = k < 3 ? (k - 1) * 0.5 : Math.PI; c.position.set(Math.cos(a) * 0.18, -1.05, Math.sin(a) * 0.18); c.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2); g.add(c); } legs.push(g); }
  return { root, body, head, beak, jaw, tail, wings, legs }; })();
const EK = [[0, 40, 28, 40], [2.5, 10, 22, 25], [3.6, -4, 14, 12], [4.3, 2.5, 2.4, 2.2], [4.75, 8, 4.5, 3.5], [5.5, 16, 12, 10], [6.8, 14, 9, 9], [7.7, 13.5, 2.8, 3.6], [8.3, 20, 5, 5], [9.5, 25, 6, 7], [11.0, 27.5, 2.4, 2.4], [11.6, 30, 6, 6], [13.0, 36, 6, 8], [14.5, 44, 3, 9], [16.0, 54, 4, 8], [17.2, 60, 6, 9], [18.8, 70, 8, 14], [19.85, 64.6, -3.0, 2.6], [20.6, 58, 2, 9], [21.6, 66, 2, 10], [22.25, 73.5, -10.4, 1.6], [23.35, 73.4, -10.3, 1.5], [24.2, 76, -5, 6], [25.5, 88, 6, 22], [28, 100, 12, 35], [30, 88, 18, 40], [31.6, 92, 8, 22], [33.35, 81.2, -11.0, 0.8], [34.2, 76, 0, 4], [35.2, 84, 6, 14], [36.6, 95, 4, 35], [39.5, 115, 8, 75], [41, 118, 9, 82]];
const EXs = smoothTable(t => kf(EK, t, 1), 7), EYs = smoothTable(t => kf(EK, t, 2), 7), EZs = smoothTable(t => kf(EK, t, 3), 7);
const ePos = t => new THREE.Vector3(tb(EXs, t), tb(EYs, t), tb(EZs, t));
const STRIKES = [4.3, 7.7, 11.0, 19.85, 33.35];
const HOV = [22.25, 23.35], BLIND = [23.35, 24.7];
function poseEagle(t) { const p = ePos(t), q = ePos(t + 0.05), pr = ePos(t - 0.05); const v = q.clone().sub(pr).multiplyScalar(10); const hs = Math.hypot(v.x, v.z);
  let yaw = Math.atan2(-v.z, v.x), pitch = Math.atan2(v.y, Math.max(0.1, hs)) * 0.8;
  const v2 = ePos(t + 0.15).sub(ePos(t + 0.05)); const yaw2 = Math.atan2(-v2.z, v2.x); let dy = yaw2 - yaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI; let roll = clamp(dy * 4, -0.9, 0.9);
  const hov = win(t, HOV[0] - 0.3, BLIND[1], 0.3); if (hov > 0) { yaw = lerp(yaw, Math.PI, hov); pitch = lerp(pitch, 0.35 + 0.25 * win(t, BLIND[0], BLIND[1], 0.2), hov); roll *= 1 - hov; }
  if (hs < 1.5 && hov === 0) pitch = 0;
  EG.root.position.copy(p); EG.root.rotation.set(roll, yaw, pitch);
  let fold = clamp((-v.y - 6) / 8) * (hov > 0 ? 0 : 1); let amp = 0.18, fr = 3.2; if (v.y > 1.5 || hs < 6) { amp = 0.75; fr = 6.5; } if (hov > 0) { amp = lerp(amp, 0.95, hov); fr = lerp(fr, 8.5, hov); } if (t > BLIND[0] && t < BLIND[1]) { amp = 1.1; fr = 11; } if (t > 36.6) { amp = 0.8; fr = 6; }
  let talon = 0; for (const s of STRIKES) talon = Math.max(talon, win(t, s - 0.45, s + 0.25, 0.15)); talon = Math.max(talon, win(t, HOV[0] - 0.4, HOV[1] + 0.1, 0.2));
  const ph = t * fr; const flap = amp * Math.sin(ph);
  EG.wings.forEach(w => { w.sh.rotation.set(-w.s * (flap + 0.12 + 0.3 * fold), -w.s * 0.95 * fold, 0); w.el.rotation.set(-w.s * (0.45 * amp * Math.sin(ph - 0.9) - 0.5 * fold), -w.s * 0.8 * fold, 0); });
  EG.body.position.y = -0.18 * Math.sin(ph) * amp;
  EG.tail.rotation.set(0.1 * Math.sin(t * 2), 0, 0.15 * talon + 0.1 * Math.sin(t * 3));
  EG.legs.forEach(l => l.rotation.z = lerp(-1.35, 0.45, talon));
  const blind = win(t, BLIND[0], BLIND[1], 0.1); EG.head.rotation.set(0.5 * blind * Math.sin(t * 23), 0.4 * blind * Math.sin(t * 17), -0.15 * talon + 0.25 * blind);
  EG.jaw.position.y = -0.13 - 0.12 * Math.max(win(t, 3.4, 4.0, 0.1), win(t, 22.1, 22.7, 0.1), blind, win(t, 31.4, 32.0, 0.1), win(t, 36.8, 37.5, 0.1));
  return p; }

// ---------- lights ----------
scene.background = skyT; scene.fog = new THREE.FogExp2(0xe8d8c4, 0.0055);
const hemi = new THREE.HemisphereLight(0xcfe2ff, 0x8a7a64, 1.25); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe6c0, 2.7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 140 }); sun.shadow.bias = -0.0006; scene.add(sun, sun.target);
renderer.toneMappingExposure = 1.0;

// ---------- characters ----------
const [A, B] = makeCrew([{ acc: 'cap', tag: 'BLOWN OFF', bulk: 0.1 }, { acc: 'hair', tag: 'TOO SCARED', bulk: 0.06 }]);

// ---------- timeline ----------
const V = 6.0, X0 = -1 + 1.1 * 3.2;
const walkX = t => -1 + 1.1 * Math.min(t, 3.2);
const runX = (t, off = 0, k = 1) => (t < 5.4 ? X0 + k * V * Math.pow(Math.max(0, t - 5), 2) / 0.8 : X0 + k * V * (t - 5.2)) + off;
const TCR = [8.2, 9.0, 12.4, 12.95];               // shuffle, crawl, run, first jump
const crawlX = t => lerp(23.0, 31.5, prog(t, TCR[1], TCR[2]));
const JP = [[12.95, 34.0, 0], [13.55, 37.6, -1.0], [14.15, 43.6, -2.4], [14.75, 48.6, -1.4], [15.35, 53.6, -3.0]];
const TLD = [16.75, 17.2, 17.65, 20.9, 21.3];     // leap, catch, climb start, release, land
const swingA = t => t < TLD[1] ? 0 : 0.42 * Math.exp(-(t - TLD[1]) * 0.9) * Math.sin((t - TLD[1]) * 2.6) + 0.22 * Math.exp(-Math.max(0, t - 19.9) * 1.1) * Math.sin(Math.max(0, t - 19.9) * 2.6) * (t > 19.9 ? 1 : 0);
const ladD = t => t < TLD[2] ? 7.0 : lerp(7.0, 14.6, prog(t, TLD[2], TLD[3]));
const ladPt = (d, t) => { const a = swingA(t); return new THREE.Vector3(LAD.x + Math.sin(a) * d, LAD.y - Math.cos(a) * d, LAD.z); };
const TDU = [22.3, 22.55, 22.95, 23.35, 23.6];     // skid, scoop, throw, dust, run
const runL = t => 70.4 + V * (t - 23.6);
const TSK = 25.45;
const TJ = [33.0, 33.25, 33.7, 37.3];             // run, leap, canopy, land
const LANDP = [96.5, VAL, 9.0];
const chutePos = t => { if (t < TJ[2]) { const u = prog(t, TJ[1], TJ[2]); return [lerp(XE + 0.3, 83.3, u), arcY(t, TJ[1], TJ[2], -13, -15.3, 0.6), 0.6 * u]; } const u = prog(t, TJ[2], TJ[3]); const e = 1 - Math.pow(1 - u, 1.5); return [lerp(83.3, LANDP[0], u), lerp(-15.3, LANDP[1], e), lerp(0.6, LANDP[2], u) + 0.5 * Math.sin(t * 1.4) * (1 - u)]; };
function survivors(t) { return 3 - (t > 8.6) - (t > 14.2); }

const SCOOP = { lean: 0.95, head: -0.5, py: -0.2, L: [1.1, -1.3, 0.2], R: [0.5, -0.9, 0.2], aL: [0.4, 0.2, 0.2, 0], aR: [0.4, 0.2, 0.2, 0] };
const JHOLD = t => ({ lean: 0.0, head: -0.2, L: [0.1, -0.1, 0.16], R: [-0.05, 0, 0.16], aL: [0.3, 2.7, 0.3, 0], aR: [0.3, 2.7, 0.3, 0] });
const CHUTE = t => ({ lean: 0.0, head: -0.3, L: [0.3 + 0.1 * Math.sin(t * 4), -0.4, 0.1], R: [0.1 - 0.1 * Math.sin(t * 4), -0.3, 0.1], aL: [0.15, 2.75, 0.15, 0], aR: [0.15, 2.75, 0.15, 0] });
const UNZIP = u => ({ lean: 0.05, head: 0.3, L: [0.05, -0.05, 0.14], R: [-0.05, 0, 0.14], aL: [lerp(0.6, 1.6, u), lerp(0.3, 0.9, u), lerp(2.0, 0.6, u), 0], aR: [lerp(0.6, 1.6, u), lerp(0.3, 0.9, u), lerp(2.0, 0.6, u), 0] });

function story(t) { reset(); fx = [];
  heroAt(t); crewAt(t);
  const ep = poseEagle(t);
  LADG.rotation.z = swingA(t) + 0.02 * Math.sin(t * 1.3);
  // jacket cloth
  { JAC.visible = t > 29.3; if (JAC.visible) { hero.root.updateMatrixWorld(true); hero.arms.L.hand.getWorldPosition(V3); hero.arms.R.hand.getWorldPosition(V4); const hL = V3.clone(), hR = V4.clone(); hero.pelvis.getWorldPosition(V5); const pel = V5.clone();
      const pos = JAC.geometry.attributes.position; const open = prog(t, TJ[1] + 0.1, TJ[2]); const bunch = 1 - prog(t, 29.3, 30.3); const landK = prog(t, TJ[3], TJ[3] + 0.8);
      for (let j = 0; j < JN[1]; j++) for (let i = 0; i < JN[0]; i++) { const u = i / (JN[0] - 1), v = j / (JN[1] - 1); const k = j * JN[0] + i;
        const held = hL.clone().lerp(hR, u).add(new THREE.Vector3(0.1 * Math.sin(t * 9 + u * 5), -0.85 * v * (1 - 0.6 * bunch) + 0.05 * Math.sin(t * 7 + v * 4), 0.25 * v * Math.sin(t * 5 + u * 3) + 0.7 * v));
        if (bunch > 0) held.lerp(hL.clone().lerp(hR, 0.5).add(new THREE.Vector3((u - 0.5) * 0.3, -v * 0.3, 0.05)), bunch * 0.7);
        let p = held;
        if (open > 0) { const C = pel.clone().add(new THREE.Vector3(0.05, 1.95, 0)); const dome = C.clone().add(new THREE.Vector3((u - 0.5) * 2.0, -0.6 * (Math.pow(2 * u - 1, 2) + Math.pow(2 * v - 1, 2)) * 0.5 + 0.06 * Math.sin(t * 8 + u * 6), (v - 0.5) * 1.5 + 0.05 * Math.sin(t * 6 + v * 5)));
          const w = Math.exp(-Math.pow((v - 0.5) / 0.3, 2)) * (u < 0.15 ? 1 : u > 0.85 ? 1 : 0) * 0.55; dome.lerp(u < 0.5 ? hL : hR, w); p = held.clone().lerp(dome, ease(open)); }
        if (landK > 0) { const g = new THREE.Vector3(pel.x - 1.4 + (u - 0.5) * 1.8 * 0.8, VAL + 0.06, pel.z + (v - 0.5) * 1.2); p.lerp(g, ease(landK)); }
        pos.setXYZ(k, p.x, p.y, p.z); }
      pos.needsUpdate = true; JAC.geometry.computeVertexNormals(); JAC.geometry.computeBoundingSphere(); } }
  // ---- camera ----
  hero.root.updateMatrixWorld(true); hero.pelvis.getWorldPosition(V3); const hx = V3.x, hy = V3.y, hz = V3.z;
  let cam;
  if (t < 2.4) { const x = walkX(t); cam = { cp: [x + 6, 1.6, 3.6], look: [x - 1, 0.9, 0.3], fov: 56 }; }
  else if (t < 3.6) { const x = walkX(t); const e = ePos(t); cam = { cp: [x + 3.4, 0.8, 3.2], look: [e.x, e.y - 2, e.z], fov: 62 }; }
  else if (t < D1) cam = { cp: [walkX(t) + 7.5, 2.2, 7.5], look: [2, 2.6, 1.4], fov: 62 };
  else if (t < 7.4) cam = { cp: [hx + 6.5, 2.2, 3.8], look: [hx - 4, 1.6, 0.6], fov: 60 };
  else if (t < 9.0) { A.pelvis.getWorldPosition(V4); const ax = Math.min(V4.x, 16); cam = { cp: [ax + 3, 2.5, 7], look: [ax - 1, -0.5, 2.0], fov: 62 }; }
  else if (t < TCR[2]) cam = { cp: [hx + 3.6, 0.7, 3.4], look: [hx - 1.6, 0.55, 0], fov: 58 };
  else if (t < 13.5) cam = { cp: [hx - 5, 1.2, 2.6], look: [hx + 5, -2.5, 0.2], fov: 60 };
  else if (t < 14.7) cam = { cp: [31.0, 1.4, 3.0], look: [37.5, -0.8, 0.3], fov: 58 };
  else if (t < TLD[0]) cam = { cp: [hx - 5, 0.2, 2.6], look: [hx + 5, -3.6, 0.2], fov: 60 };
  else if (t < 19.2) cam = { cp: [LAD.x + 4, hy + 0.5, 7], look: [LAD.x + 0.5, hy - 1, 0.4], fov: 60 };
  else if (t < TLD[4]) cam = { cp: [59.6, hy - 1.2, 6.6], look: [64, hy + 0.6, 0.5], fov: 62 };
  else if (t < TDU[0]) cam = { cp: [hx - 3.6, -11.2, 2.6], look: [hx + 5, -10.6, 1], fov: 60 };
  else if (t < TDU[4]) cam = { cp: [70.6, -11.4, 6.4], look: [71.4, -10.5, 0.8], fov: 60 };
  else if (t < 25.0) cam = { cp: [hx + 5, -10.8, 5.2], look: [hx - 0.5, -10.8, 0], fov: 60 };
  else if (t < 26.2) cam = { cp: [hx - 3.2, -11.2, 1.8], look: [hx + 6, -16, 2], fov: 60 };
  else if (t < 29.2) cam = { cp: [hx - 4.5, -11.0, 0.3], look: [hx + 5, -17, 0.8], fov: 60 };
  else if (t < 31.3) cam = { cp: [hx + 2.0, -11.6, 2.6], look: [hx - 0.3, -11.6, 0], fov: 54 };
  else if (t < 32.78) cam = { cp: [hx - 3.2, -11.9, -0.3], look: [hx + 6, -11.5, 1.8], fov: 62 };
  else if (t < 34.4) cam = { cp: [75.5, -15.5, 15], look: [83, -13.5, 0], fov: 60 };
  else if (t < TJ[3]) { const c = chutePos(t); cam = { cp: [c[0] - 6, c[1] + 1.5, c[2] + 3], look: [c[0] + 3, c[1] - 1, c[2] + 0.5], fov: 60 }; }
  else { cam = { cp: [LANDP[0] - 1.5, VAL + 1.5, 3], look: [LANDP[0] + 5, VAL + 8, 30], fov: 62 }; }
  sun.target.position.set(...cam.look); sun.position.set(cam.look[0] - 16, cam.look[1] + 26, cam.look[2] + 22);
  return cam;
}

function heroAt(t) { const z0 = 0;
  if (t < 3.2) { const x = walkX(t); runAt(hero, x, z0, walkPose(x * Math.PI / 0.62)); return; }
  if (t < D1) { const x = walkX(t); const p = t < 4.0 ? LOOKUP(t) : t < 4.7 ? mixPose(LOOKUP(t), COWER(t), prog(t, 4.0, 4.15)) : mixPose(COWER(t), LOOKBACK, prog(t, 4.7, 4.95)); runAt(hero, x, z0, p, [1, 0, 0.5]); return; }
  if (t < TCR[0]) { const x = runX(t); runAt(hero, x, z0, runPose(x * Math.PI / 1.15, clamp((t - 5) * 3)), [1, 0, 0]); return; }
  if (t < TCR[1]) { const x = lerp(runX(TCR[0]), 23.0, prog(t, TCR[0], TCR[1])); const p = BALANCE(t); p.L = [0.3 * Math.sin(t * 12), -0.2, 0.2]; p.R = [-0.3 * Math.sin(t * 12), -0.2, 0.2]; runAt(hero, x, 0, p, [0.3, 0, 1]); return; }
  if (t < TCR[2]) { const x = crawlX(t); runAt(hero, x, -0.05, CRAWL(x * Math.PI / 0.55), [1, 0, 0]); return; }
  for (let k = 0; k < JP.length; k++) { const [a, xa, ya] = JP[k]; const nb = JP[k + 1];
    if (k === 0 && t < a) { const x = lerp(31.5, 34.0, prog(t, TCR[2], a)); runAt(hero, x, 0, t < TCR[2] + 0.15 ? mixPose(CRAWL(1), runPose(1), prog(t, TCR[2], TCR[2] + 0.15)) : runPose(x * Math.PI / 1.15), [1, 0, 0], 0); return; }
    if (nb && t < nb[0]) { const u = prog(t, a, nb[0]); const air = u < 0.78; const x = air ? lerp(xa, nb[1] - 0.4, u / 0.78) : lerp(nb[1] - 0.4, nb[1], prog(u, 0.78, 1)); runAt(hero, x, 0, air ? mixPose(JUMP, TUCK, Math.sin(Math.PI * u / 0.78) * 0.5) : mixPose(CROUCHJ, runPose(x * 3), prog(u, 0.78, 1)), [1, 0, 0], air ? arcY(u, 0, 0.78, ya, nb[2], 1.1) : nb[2]); return; } }
  if (t < TLD[0]) { const x = lerp(53.6, 61.0, prog(t, 15.35, TLD[0])); runAt(hero, x, 0, t < 15.5 ? mixPose(CROUCHJ, runPose(1), prog(t, 15.35, 15.5)) : runPose(x * Math.PI / 1.15), [1, 0, 0], -3); return; }
  const lp = d => ladPt(d, t);
  if (t < TLD[1]) { const u = prog(t, TLD[0], TLD[1]); const tgt = ladPt(7.0, TLD[1]); runAt(hero, lerp(61.0, tgt.x - 0.15, u), lerp(0, tgt.z + 0.3, u), mixPose(JUMP, LADDER(0), u), [lerp(1, 0, u), 0, lerp(0, -1, u)], arcY(u, 0, 1, -3, tgt.y - 1.0, 0.7)); return; }
  if (t < TLD[3]) { const d = ladD(t); const p = lp(d); const ph = (d - 7) * Math.PI / 0.38; const pose = t > 19.6 && t < 20.4 ? mixPose(LADDER(ph), { ...LADDER(ph), head: 0.4, lean: 0.4 }, win(t, 19.6, 20.4, 0.15)) : LADDER(ph); runAt(hero, p.x - 0.05, p.z + 0.32, pose, [Math.sin(swingA(t)) * 0.3, 0, -1], p.y - 1.0); return; }
  if (t < TLD[4]) { const u = prog(t, TLD[3], TLD[4]); const p = ladPt(14.6, TLD[3]); runAt(hero, lerp(p.x, 64.2, u), lerp(p.z + 0.32, 0, u), mixPose(LADDER(0), CROUCHJ, u), [lerp(0, 1, u), 0, lerp(-1, 0, u)], lerp(p.y - 1.0, -13, u * u)); return; }
  if (t < TDU[0]) { const x = lerp(64.2, 70.0, prog(t, TLD[4], TDU[0])); runAt(hero, x, 0, t < TLD[4] + 0.15 ? mixPose(CROUCHJ, runPose(1), prog(t, TLD[4], TLD[4] + 0.15)) : runPose(x * Math.PI / 1.15), [1, 0, 0], -13); return; }
  if (t < TDU[1]) { runAt(hero, 70.0 + 0.4 * easeOut(prog(t, TDU[0], TDU[1])), 0, mixPose(SKID, SKID, 0), [1, 0, 0], -13); return; }
  if (t < TDU[2]) { runAt(hero, 70.4, 0.1, mixPose(SKID, SCOOP, prog(t, TDU[1], TDU[1] + 0.2)), [1, 0, 0.2], -13); return; }
  if (t < TDU[4]) { const u = prog(t, TDU[2], TDU[3]); runAt(hero, 70.4, 0.1, THROW(ease(u)), [1, 0, 0.15], -13); return; }
  if (t < TSK) { const x = runL(t); runAt(hero, x, lerp(0.1, 0, prog(t, 23.6, 24)), runPose(x * Math.PI / 1.15), [1, 0, 0], -13); return; }
  if (t < 26.2) { const x = Math.min(XE, runL(TSK) + 1.8 * easeOut(prog(t, TSK, 25.8))); runAt(hero, x, 0, mixPose(SKID, EDGE_LOOK(t), prog(t, 25.8, 26.2)), [1, 0, 0], -13); return; }
  if (t < 28.2) { runAt(hero, XE, 0, EDGE_LOOK(t), [1, 0, 0.3], -13); return; }
  if (t < 29.3) { const u = ease(prog(t, 28.2, 28.7)); runAt(hero, XE - 0.2 * u, 0, mixPose(EDGE_LOOK(t), LOOKUP(t), u), [1, 0, lerp(0.3, 1.2, u)], -13); return; }
  if (t < 30.4) { const u = prog(t, 29.3, 30.4); runAt(hero, XE - 0.2, 0, UNZIP(ease(u)), [1, 0, 1.0], -13); return; }
  if (t < 32.5) { runAt(hero, XE - 0.2, 0, mixPose(UNZIP(1), JHOLD(t), prog(t, 30.4, 30.8)), [1, 0, lerp(1.0, 0.2, prog(t, 31.3, 31.8))], -13); return; }
  if (t < TJ[0]) { runAt(hero, XE - 0.2 - 0.9 * ease(prog(t, 32.5, 32.95)), 0, mixPose(JHOLD(t), { ...CROUCHJ, aL: [0.3, 2.7, 0.3, 0], aR: [0.3, 2.7, 0.3, 0] }, prog(t, 32.5, 32.9)), [1, 0, 0], -13); return; }
  if (t < TJ[1]) { const x = lerp(XE - 1.1, XE + 0.3, prog(t, TJ[0], TJ[1])); const p = runPose(x * Math.PI / 1.0); p.aL = [0.3, 2.7, 0.3, 0]; p.aR = [0.3, 2.7, 0.3, 0]; runAt(hero, x, 0, p, [1, 0, 0], -13); return; }
  if (t < TJ[3]) { const c = chutePos(t); const p = t < TJ[2] ? mixPose(FLY(0.5), CHUTE(t), prog(t, TJ[1], TJ[2])) : CHUTE(t); runAt(hero, c[0], c[2], p, [1, 0, 0.6], c[1]); return; }
  const L = LANDP;
  if (t < 37.7) { runAt(hero, L[0], L[2], mixPose(CROUCHJ, LOOKBACK, prog(t, 37.45, 37.7)), [1, 0, 0.6], VAL); return; }
  if (t < 38.3) { runAt(hero, L[0], L[2], mixPose(LOOKBACK, LOOKUP(t), prog(t, 37.7, 38.0)), [lerp(1, -0.6, ease(prog(t, 37.7, 38.1))), 0, -0.8], VAL); return; }
  runAt(hero, L[0], L[2], mixPose(LOOKUP(t), FIST(t), prog(t, 38.3, 38.7)), [-0.6, 0, -0.8], VAL);
}

function crewAt(t) {
  const OFF = { A: [-1.1, 1.0], B: [-2.0, 0.1] };
  for (const [c, key] of [[A, 'A'], [B, 'B']]) { const [ox, oz] = OFF[key];
    if (t < 3.2) { const x = walkX(t) + ox; runAt(c, x, oz, walkPose(x * Math.PI / 0.62 + 1 + (key === 'B' ? 1 : 0))); continue; }
    if (t < D1) { const x = walkX(t) + ox; const p = t < 4.0 ? LOOKUP(t + ox) : t < 4.7 ? mixPose(LOOKUP(t), COWER(t + ox), prog(t, 4.0, 4.2)) : mixPose(COWER(t), LOOKBACK, prog(t, 4.7, 5.0)); runAt(c, x, oz, p, [1, 0, 0.6]); continue; }
    if (key === 'A') { const oz2 = lerp(oz, 1.25, prog(t, 6, 7.4));
      if (t < 7.6) { const x = runX(t, ox, 0.96); runAt(c, x, oz2, runPose(x * Math.PI / 1.15 + 0.7), [1, 0, 0]); continue; }
      const x0 = runX(7.6, ox, 0.96);
      if (t < 8.3) { const u = prog(t, 7.6, 8.3); const p = BALANCE(t * 1.6); p.lean = -0.2 - 0.3 * u; runAt(c, x0 + 0.8 * easeOut(u), lerp(oz2, 1.75, u), p, [1, 0, -0.5]); c.grey = prog(t, 8.0, 8.4); continue; }
      if (t < 9.2) { const s = t - 8.3; const y = 0.9 - 4.9 * s * s; pelAt(c, [x0 + 0.8 + 0.6 * s, y, 1.75 + 2.2 * s], FLY(0.3), [Math.cos(s * 5), 0, Math.sin(s * 5)], [Math.sin(s * 4), Math.cos(s * 4), 0]); c.grey = 1; continue; }
      tagFx(c, t, 9.0, 10.6, x0 + 0.8, 1.0, 1.4); continue; }
    if (key === 'B') {
      if (t < TCR[0] + 0.25) { const x = runX(t, ox - 0.6, 0.97); runAt(c, x, 0, runPose(x * Math.PI / 1.15 + 2.2), [1, 0, 0]); continue; }
      const sh = 0.4;
      if (t < TCR[1] + sh) { const x = lerp(runX(TCR[0] + 0.25, ox - 0.6, 0.97), 21.5, prog(t, TCR[0] + 0.25, TCR[1] + sh)); runAt(c, x, 0, BALANCE(t + 1), [0.3, 0, 1]); continue; }
      if (t < TCR[2] + sh) { const x = crawlX(t - sh) - 1.5; runAt(c, x, -0.05, CRAWL(x * Math.PI / 0.55 + 1), [1, 0, 0]); continue; }
      if (t < 13.5) { const x = lerp(30.0, 33.6, prog(t, TCR[2] + sh, 13.5)); runAt(c, x, 0, runPose(x * Math.PI / 1.15 + 1), [1, 0, 0]); continue; }
      if (t < 14.1) { runAt(c, 33.6, 0, mixPose(SHOCK, EDGE_LOOK(t), prog(t, 13.5, 13.8)), [1, 0, 0]); continue; }
      runAt(c, 33.4, -0.2, mixPose(EDGE_LOOK(t), COWER(t), prog(t, 14.1, 14.5)), [0.2, 0, 1]); c.grey = prog(t, 14.1, 14.5); if (t > 14.3 && t < 16.8) c.tag = c.tagTxt; continue; }
  }
}

// ---------- eagle meter icon ----------
const eIcon = col => { octx.beginPath(); octx.moveTo(-18, -6); octx.quadraticCurveTo(-8, -12, 0, -2); octx.quadraticCurveTo(8, -12, 18, -6); octx.quadraticCurveTo(8, -4, 2, 4); octx.lineTo(-2, 4); octx.quadraticCurveTo(-8, -4, -18, -6); octx.fill(); octx.beginPath(); octx.arc(0, -4, 3.5, 0, 7); octx.fill(); };

window.renderFrame = function (t) {
  frameBegin(t);
  const cam = story(t);
  fx.push(['motes', '#fff4e0', '#ffffff', 26, -20]);
  let shk = 0.05 * pulse(t, D1, 0.3) + 0.16 * pulse(t, D2, 0.4) + 0.08 * pulse(t, 4.3, 0.3) + 0.06 * pulse(t, 11.0, 0.25) + 0.05 * pulse(t, 19.85, 0.25) + 0.06 * pulse(t, 33.35, 0.3) + 0.04 * pulse(t, TLD[1], 0.2) + 0.05 * pulse(t, TJ[3], 0.2);
  const ep = ePos(t);
  if (t > 2.6 && t < 3.9) fx.push(['shadow', ep.x, 0.02, Math.min(ep.z, 1), 0.5 * win(t, 2.6, 3.9, 0.4), 6]);
  if (t > 4.2 && t < 5.6) fx.push(['debris', 2.5, 0.4, 0.5, 4.3, 18, 0.6, ['#9a8670', '#6a5a48', '#c8b498']]);
  if (t > 7.5 && t < 8.6) fx.push(['speed', 0.6]);
  if (t > 10.9 && t < 12.4) fx.push(['debris', 27.4, 1.1, 0.4, 11.0, 22, 0.7, ['#9a8670', '#6a5a48', '#c8b498']]);
  if (t > 19.8 && t < 21) fx.push(['debris', 64.2, -3.4, 0.6, 19.85, 10, 0.4, ['#4a3020', '#8a6a40']]);
  if (t > TDU[1] && t < TDU[2] + 0.4) fx.push(['dust', 70.9, -13, 0.4, TDU[1] + 0.05, 0.35, '180,160,130']);
  if (t > TDU[3] - 0.1 && t < TDU[3] + 1.6) { EG.head.getWorldPosition(V4); fx.push(['dust', V4.x, V4.y - 0.5, V4.z, TDU[3], 0.9, '200,175,140']); fx.push(['debris', V4.x - 0.6, V4.y - 0.2, V4.z, TDU[3] - 0.05, 30, 0.6, ['#c8b090', '#a08868', '#e0d0b0']]); }
  if (t > TDU[3] - 0.3 && t < TDU[3]) { hero.arms.R.hand.getWorldPosition(V4); EG.head.getWorldPosition(V5); for (let i = 0; i < 6; i++) { const u = prog(t, TDU[3] - 0.3 + i * 0.03, TDU[3]); fx.push(['dust', lerp(V4.x, V5.x, u), lerp(V4.y, V5.y, u), lerp(V4.z, V5.z, u), t - 0.05, 0.12, '190,165,130']); } }
  if (t > 33.3 && t < 34.6) fx.push(['debris', 81.4, -12.6, 0.5, 33.35, 26, 0.8, ['#9a8670', '#6a5a48', '#c8b498']]);
  if (t > TJ[3] && t < TJ[3] + 1.6) fx.push(['dust', LANDP[0], VAL, LANDP[2], TJ[3], 0.8, '170,190,120']);
  render3D(cam, shk, 0.3);
  if ((t > D1 && t < 7.4) || (t > TJ[1] && t < TJ[2] + 0.3)) fx.push(['speed', 0.45]);
  drawFx(t); drawChars(t);
  vignette(0.45); lowPoint(t, 26.4, 32.78);
  if (!CLEAN) { topShade(); const hy = TT ? 230 : 160, cy = hy + 190;
    survivorsPill(t, hy, survivors(t), [8.6, 14.2], '1 ESCAPED', TJ[3], D2);
    { hero.pelvis.getWorldPosition(V3); meter(t, hy + 92, prog(t, D1 - 0.1, D1 + 0.1) * (1 - prog(t, 32.78, 33)), clamp(V3.distanceTo(ep) - 2, 0, 40), 22, 'EAGLE', eIcon); }
    cap('3 CLIMBED THE CLIFF.', win(t, 0.3, 2.35), cy + 40); cap('A SHADOW FELL.', win(t, 2.45, 4.6), cy + 40);
    cap('RUN.', win(t, 5.05, 6.8), cy + 50, RED, 96);
    cap('ONE WAS BLOWN OFF.', win(t, 8.0, 9.6), cy + 50); cap('STAY LOW.', win(t, 9.7, 12.3), cy + 50, RED, 60);
    cap('LEDGE TO LEDGE.', win(t, 12.5, 13.5), cy + 50); cap("ONE DIDN'T DARE.", win(t, 13.6, 14.7), cy + 50); cap("DON'T STOP.", win(t, 14.8, 16.7), cy + 50, RED, 56);
    cap('GRAB THE LADDER.', win(t, 16.9, 19.1), cy + 50); cap('HOLD ON.', win(t, 19.3, 21.0), cy + 50, RED, 60);
    cap('DUST IN ITS EYES.', win(t, 22.5, 24.8), cy + 50, RED, 54);
    cap('NO WAY DOWN.', win(t, 26.2, 28.6), cy + 50, '#fff', 60); cap('ONLY THE JACKET.', win(t, 29.1, 31.2), cy + 50); cap('JUMP.', win(t, 31.3, 32.75), cy + 50, RED, 72);
    cap('EVERYONE STOPPED.', win(t, 37.6, 39.5), cy + 50, '#fff', 48); cap("HE DIDN'T.", win(t, 38.2, 39.5), cy + 120, RED, 64); }
  frameEnd(t, 0.35 * pulse(t, D1, 0.25) + 0.9 * pulse(t, D2, 0.35) + 0.4 * pulse(t, TJ[3], 0.3));
};
