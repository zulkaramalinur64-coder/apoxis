// ================= WHO WAKES UP? — 4 panels, 5 AM alarm, 30 s (room + street from same24) =================
const wallTex = noiseTex('#5a5852', 9000, 0.07); wallTex.repeat.set(2, 1);

// ================= ROOM (two copies: YOU and HIM) =================
const BED = { pel: [-1.95, 0.7, -1.25] };
const SOFA = { pel: [-2.42, 0.54, 1.15] };
const DESK = { pel: [1.75, 0.57, -1.36] };
const NIGHT_PHONE = [-0.95, 0.6, -2.2];
function makeRoom(clean) {
  const R = { g: new THREE.Group() }; const g = R.g; scene.add(g);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 5.2), std(0xffffff, 0.75, 0, { map: woodTex })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 0); floor.receiveShadow = true; g.add(floor);
  const wm = std(0xffffff, 0.95, 0, { map: wallTex, color: clean ? 0xd9d4cb : 0xa7a39b });
  // back wall with window opening x[-1,0.5] y[0.9,2.3]
  box(2.1, 3, 0.12, wm, -2.05, 1.5, -2.56, g); box(2.6, 3, 0.12, wm, 1.8, 1.5, -2.56, g);
  box(1.5, 0.9, 0.12, wm, -0.25, 0.45, -2.56, g); box(1.5, 0.7, 0.12, wm, -0.25, 2.65, -2.56, g);
  box(0.12, 3, 5.2, wm, -3.06, 1.5, 0, g);
  const frameM = std(0xe8e4dc, 0.6); box(1.56, 0.06, 0.2, frameM, -0.25, 0.9, -2.5, g); box(1.56, 0.06, 0.16, frameM, -0.25, 2.3, -2.52, g); box(0.06, 1.4, 0.16, frameM, -0.25, 1.6, -2.52, g);
  box(1.4, 0.04, 0.14, frameM, -0.25, 1.6, -2.52, g);
  R.sky = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ color: 0x0b1530, fog: false })); R.sky.position.set(-0.25, 1.6, -3.4); g.add(R.sky);
  // city silhouette behind window
  const cityM = new THREE.MeshBasicMaterial({ color: 0x05070c, fog: false });
  for (let i = 0; i < 7; i++) { const bw = 0.35 + rnd(i) * 0.4, bh = 0.4 + rnd(i + 9) * 0.9; const b = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), cityM); b.position.set(-1.4 + i * 0.42, 0.9 + bh / 2, -3.3); g.add(b); }
  // curtains
  const cm = std(clean ? 0x3a4250 : 0x2a2f38, 0.95); R.curL = box(0.8, 1.55, 0.05, cm, -0.65, 1.6, -2.42, g); R.curR = box(0.8, 1.55, 0.05, cm, 0.15, 1.6, -2.42, g);
  box(1.9, 0.03, 0.03, std(0x222222, 0.4, 0.6), -0.25, 2.4, -2.42, g);
  // bed
  const bedF = std(0x2b2622, 0.7); box(1.3, 0.32, 2.1, bedF, -1.95, 0.16, -1.45, g); box(1.3, 0.75, 0.08, bedF, -1.95, 0.55, -2.48, g);
  box(1.22, 0.2, 2.0, std(0xe9e6e0, 0.9), -1.95, 0.42, -1.43, g);
  box(0.75, 0.1, 0.32, std(0xf4f2ee, 0.95), -1.95, 0.57, -2.2, g);
  R.blanket = box(1.24, 0.08, 0.7, std(clean ? 0x34465e : 0x3b3f4a, 0.95), -1.95, 0.56, -0.77, g);
  // nightstand + phone
  box(0.45, 0.56, 0.4, std(0x2f2925, 0.7), -0.95, 0.28, -2.2, g);
  R.phone = box(0.08, 0.012, 0.15, new THREE.MeshStandardMaterial({ color: 0x0b0b0b, emissive: 0x000000, roughness: 0.3 }), NIGHT_PHONE[0], 0.567, NIGHT_PHONE[2], g);
  R.phoneLight = new THREE.PointLight(0x9cc4ff, 0, 1.4, 2); R.phoneLight.position.set(NIGHT_PHONE[0], 0.7, NIGHT_PHONE[2]); g.add(R.phoneLight);
  // desk + laptop + chair
  const dk = std(0x1f1c1a, 0.6); box(1.3, 0.05, 0.7, dk, 1.75, 0.74, -2.1, g); for (const [x, z] of [[1.15, -2.4], [2.35, -2.4], [1.15, -1.8], [2.35, -1.8]]) box(0.05, 0.72, 0.05, dk, x, 0.36, z, g);
  box(0.42, 0.02, 0.3, std(0x9a9ca0, 0.4, 0.6), 1.75, 0.775, -2.15, g);
  R.screen = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.26), new THREE.MeshBasicMaterial({ color: 0x111111 })); R.screen.position.set(1.75, 0.92, -2.3); R.screen.rotation.x = -0.2; g.add(R.screen);
  R.screenLight = new THREE.PointLight(0xa8c8ff, 0, 1.8, 2); R.screenLight.position.set(1.75, 1.0, -1.9); g.add(R.screenLight);
  const chM = std(0x151515, 0.6); box(0.48, 0.06, 0.46, chM, 1.75, 0.47, -1.32, g); box(0.48, 0.5, 0.05, chM, 1.75, 0.75, -1.1, g); box(0.05, 0.45, 0.05, chM, 1.75, 0.22, -1.32, g);
  // sofa + coffee table
  const so = std(clean ? 0x47505c : 0x4a4640, 0.95); box(0.8, 0.42, 1.9, so, -2.55, 0.21, 1.15, g); box(0.22, 0.5, 1.9, so, -2.88, 0.62, 1.15, g); box(0.8, 0.32, 0.2, so, -2.55, 0.5, 0.15, g); box(0.8, 0.32, 0.2, so, -2.55, 0.5, 2.15, g);
  R.table = new THREE.Group(); g.add(R.table); box(0.55, 0.04, 1.0, std(0x2a2522, 0.5), -1.55, 0.38, 1.15, R.table); box(0.5, 0.36, 0.9, std(0x221e1b, 0.7), -1.55, 0.18, 1.15, R.table);
  // floor lamp
  box(0.04, 1.5, 0.04, std(0x111111, 0.4, 0.6), -2.75, 0.75, 2.45, g);
  R.shade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.28, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0x000000, side: THREE.DoubleSide })); R.shade.position.set(-2.75, 1.55, 2.45); g.add(R.shade);
  R.lamp = new THREE.PointLight(0xffc98a, 0, 6, 1.6); R.lamp.position.set(-2.7, 1.45, 2.4); g.add(R.lamp);
  // shelf
  box(1.3, 0.04, 0.24, std(0x2a2522, 0.6), 1.75, 1.7, -2.38, g);
  // rug
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.15, 48), std(clean ? 0x6b5f55 : 0x4b4642, 1)); rug.rotation.x = -Math.PI / 2; rug.position.set(0.3, 0.004, 0.5); rug.receiveShadow = true; g.add(rug);
  // dynamic props
  R.items = [];
  if (!clean) {
    const boxM = std(0x8a6b48, 0.9), canM = std(0xb8202c, 0.4, 0.5), can2 = std(0xb9bec4, 0.3, 0.8), clothM = [0x3a4c6a, 0x6a3a3a, 0x2e2e2e, 0x5b6a3a].map(c => std(c, 1));
    const spots = [[-1.55, 0.42, 0.95, 'pizza'], [-1.5, 0.46, 1.35, 'pizza'], [-1.62, 0.5, 1.2, 'pizza'], [-0.9, 0.03, 1.8, 'pizza'], [-1.4, 0.43, 1.55, 'can'], [-1.7, 0.43, 0.8, 'can2'], [-0.6, 0.04, 0.9, 'cloth'], [0.5, 0.04, 1.6, 'cloth'],
      [-1.6, 0.72, -0.6, 'cloth'], [0.2, 0.06, -0.8, 'can'], [-0.4, 0.06, 2.0, 'can2'], [1.0, 0.03, -0.3, 'pizza'], [1.3, 0.04, 1.2, 'cloth'], [-1.2, 0.06, 0.4, 'can'], [0.8, 0.06, 2.1, 'can2'], [-0.95, 0.62, -2.1, 'can'], [1.75, 0.8, -1.95, 'pizza'], [-0.3, 0.03, 0.2, 'pizza']];
    spots.forEach(([x, y, z, k], i) => { let m;
      if (k === 'pizza') { m = box(0.42, 0.05, 0.42, boxM, x, y, z, g); m.rotation.y = rnd(i) * 1.5; }
      else if (k === 'can' || k === 'can2') { m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 14), k === 'can' ? canM : can2); m.position.set(x, y + 0.02, z); if (rnd(i + 4) > 0.5) { m.rotation.z = Math.PI / 2; m.position.y = y - 0.02; } m.castShadow = true; g.add(m); }
      else { m = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 10), clothM[i % 4]); m.scale.set(1.4, 0.25, 1); m.position.set(x, y, z); m.castShadow = true; g.add(m); }
      m.visible = false; R.items.push({ m, th: (i + 0.5) / spots.length }); });
  } else {
    const bookC = [0xb33a3a, 0x2f5d8a, 0xd8c7a0, 0x3d6b4f, 0x222222, 0x8a5a2b, 0xe0e0e0, 0x6a3d7a, 0xc9a227, 0x2c3e50];
    bookC.forEach((c, i) => { const h = 0.2 + rnd(i) * 0.08; const m = box(0.045, h, 0.17, std(c, 0.8), 1.18 + i * 0.06, 1.72 + h / 2, -2.38, g); m.visible = false; R.items.push({ m, th: (i + 1) / 14 }); });
    const gold = std(0xd8a93a, 0.25, 0.9, { emissive: 0x2a1a00 });
    for (let i = 0; i < 2; i++) { const tg = new THREE.Group(); tg.position.set(1.9 + i * 0.28, 1.72, -2.38); g.add(tg); const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.06, 16), gold); c1.position.y = 0.03; const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 10), gold); c2.position.y = 0.11; const c3 = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.04, 0.12, 20), gold); c3.position.y = 0.22; [c1, c2, c3].forEach(m => { m.castShadow = true; tg.add(m); }); tg.visible = false; R.items.push({ m: tg, th: 0.7 + i * 0.2 }); }
    const frM = std(0x111111, 0.5); for (let i = 0; i < 2; i++) { const f = box(0.4, 0.5, 0.03, frM, 1.3 + i * 0.6, 2.25, -2.48, g); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.42), std(0xece6d6, 0.9)); p.position.set(0, 0, 0.02); f.add(p); f.visible = false; R.items.push({ m: f, th: 0.45 + i * 0.25 }); }
    const db = new THREE.Group(); db.position.set(1.7, 0, 0.9); g.add(db); const dm = std(0x151515, 0.5, 0.5);
    for (let i = 0; i < 2; i++) { const b = box(0.32, 0.03, 0.03, dm, 0, 0.07, i * 0.25, db); box(0.04, 0.14, 0.14, dm, -0.14, 0.07, i * 0.25, db); box(0.04, 0.14, 0.14, dm, 0.14, 0.07, i * 0.25, db); }
    db.visible = false; R.items.push({ m: db, th: 0.05 });
    const mat = box(1.8, 0.012, 0.7, std(0x7a1f26, 0.95), 0.65, 0.006, 0.55, g); mat.visible = false; R.items.push({ m: mat, th: 0.02 });
    const plant = new THREE.Group(); plant.position.set(2.6, 0, -1.2); g.add(plant); box(0.3, 0.35, 0.3, std(0xd8d2c8, 0.8), 0, 0.175, 0, plant); const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), std(0x2f6b3a, 0.9)); leaf.position.y = 0.62; leaf.scale.set(1, 1.3, 1); leaf.castShadow = true; plant.add(leaf); plant.visible = false; R.items.push({ m: plant, th: 0.35 });
  }
  // lights
  R.hemi = new THREE.HemisphereLight(0xcfd8ea, 0x2a2420, 0.4); g.add(R.hemi);
  R.moon = new THREE.DirectionalLight(0x6f8cc8, 0.3); R.moon.position.set(4, 5, 6); g.add(R.moon, R.moon.target);
  R.sun = new THREE.DirectionalLight(0xffc68a, 0); R.sun.position.set(-0.6, 3.1, -7.5); R.sun.target.position.set(0.7, 0, 1.2); g.add(R.sun, R.sun.target);
  R.sun.castShadow = true; R.sun.shadow.mapSize.set(1024, 1024); Object.assign(R.sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 20 }); R.sun.shadow.bias = -0.0008; R.sun.shadow.radius = 4;
  R.key = new THREE.SpotLight(0xffe3c4, 0, 14, 0.75, 0.6, 1.2); R.key.position.set(1.5, 4.2, 2.5); R.key.target.position.set(-0.6, 0, -0.5); g.add(R.key, R.key.target); R.key.castShadow = true; R.key.shadow.mapSize.set(1024, 1024); R.key.shadow.bias = -0.0008;
  return R;
}
const TOD = {
  night: { sky: 0x0b1530, sun: 0, hemi: 0.32, moon: 0.5, key: 5, lamp: 0 },
  dawn: { sky: 0xffa86a, sun: 4.5, hemi: 0.45, moon: 0.1, key: 6, lamp: 0 },
  day: { sky: 0xcfe2ff, sun: 5, hemi: 0.6, moon: 0, key: 9, lamp: 0 },
  evening: { sky: 0x2a1c3a, sun: 0, hemi: 0.35, moon: 0.2, key: 5, lamp: 3.6 },
  dark: { sky: 0x070a14, sun: 0, hemi: 0.22, moon: 0.3, key: 3.5, lamp: 1.6 },
};
const _ca = new THREE.Color(), _cb = new THREE.Color();
function setTod(R, a, b = a, f = 0, curtain = 1) {
  const A = TOD[a], B = TOD[b]; const m = k => lerp(A[k], B[k], f);
  R.sky.material.color.copy(_ca.setHex(A.sky).lerp(_cb.setHex(B.sky), f));
  R.sun.intensity = m('sun') * (0.08 + 0.92 * curtain); R.hemi.intensity = m('hemi'); R.moon.intensity = m('moon'); R.key.intensity = m('key'); R.lamp.intensity = m('lamp');
  R.shade.material.emissive.setHex(0xffc98a).multiplyScalar(clamp(m('lamp') / 2.5));
  // curtain: 0 closed, 1 open
  const w = lerp(0.8, 0.22, curtain); R.curL.scale.x = w / 0.8; R.curR.scale.x = w / 0.8; R.curL.position.x = -1.05 + w / 2; R.curR.position.x = 0.55 - w / 2;
}
function setItems(R, p) { R.items.forEach(it => it.m.visible = p >= it.th); }
const roomA = makeRoom(false), roomB = makeRoom(true);

// ================= STREET (run) =================
const street = new THREE.Group(); scene.add(street); const SX = 60;
const skyTex = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1c2440'); gr.addColorStop(0.45, '#6b4c6a'); gr.addColorStop(0.75, '#f08a5a'); gr.addColorStop(1, '#ffd29a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const skyP = new THREE.Mesh(new THREE.PlaneGeometry(120, 30), new THREE.MeshBasicMaterial({ map: skyTex, fog: false })); skyP.position.set(SX, 10, -30); street.add(skyP);
const sun2 = new THREE.Mesh(new THREE.CircleGeometry(1.6, 40), new THREE.MeshBasicMaterial({ color: 0xffe0a0, fog: false })); sun2.position.set(SX + 4, 4.0, -29); street.add(sun2);
const road = new THREE.Mesh(new THREE.PlaneGeometry(200, 6), std(0x1f1f22, 0.9)); road.rotation.x = -Math.PI / 2; road.position.set(SX, 0, 2.2); road.receiveShadow = true; street.add(road);
const walk = new THREE.Mesh(new THREE.PlaneGeometry(200, 2.2), std(0x6d6761, 0.85)); walk.rotation.x = -Math.PI / 2; walk.position.set(SX, 0.08, -0.6); walk.receiveShadow = true; street.add(walk);
const scroll = new THREE.Group(); street.add(scroll);
const bM = [0x3a3442, 0x40363a, 0x32303c].map(c => std(c, 0.9)); const winM = new THREE.MeshBasicMaterial({ color: 0xffcf8a });
for (let i = 0; i < 26; i++) { const bw = 2 + rnd(i) * 2, bh = 1.5 + rnd(i + 5) * 3.5; const b = box(bw, bh, 2, bM[i % 3], i * 3.4, bh / 2, -9 - rnd(i + 2) * 3, scroll);
  for (let j = 0; j < 6; j++) if (rnd(i * 7 + j) > 0.55) { const wq = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), winM); wq.position.set(-bw / 2 + 0.4 + rnd(i + j) * (bw - 0.8), -bh / 2 + 1 + rnd(j * 3 + i) * (bh - 1.6), 1.01); b.add(wq); } }
for (let i = 0; i < 12; i++) { const p = box(0.08, 3, 0.08, std(0x111111, 0.4, 0.6), i * 7.5, 1.5, 0.6, scroll); const l = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffe2b0 })); l.position.set(0.2, 1.5, 0); p.add(l); }
const stSun = new THREE.DirectionalLight(0xffb27a, 3.2); stSun.position.set(SX + 10, 4, -12); stSun.target.position.set(SX, 0, 0); street.add(stSun, stSun.target); stSun.castShadow = true; Object.assign(stSun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 40 });
street.add(new THREE.HemisphereLight(0xb8a8c8, 0x30261f, 0.8));
function drawBlanket(R) {
  const y = 0.66, x0 = -2.57, x1 = -1.33, z0 = -1.12, z1 = -0.42;
  const top = [scrW(x0, y, z0), scrW(x1, y, z0), scrW(x1, y, z1), scrW(x0, y, z1)], front = [scrW(x0, y, z1), scrW(x1, y, z1), scrW(x1, 0.42, z1), scrW(x0, 0.42, z1)], side = [scrW(x1, y, z0), scrW(x1, 0.42, z0), scrW(x1, 0.42, z1), scrW(x1, y, z1)];
  const col = R === roomA ? ['#4a5060', '#3a3f4c', '#333845'] : ['#3d5170', '#30425d', '#2a3a52'];
  octx.save(); octx.lineJoin = 'round';
  [[side, col[2]], [front, col[1]], [top, col[0]]].forEach(([q, c]) => { poly(q.map(p => [p.x, p.y])); octx.fillStyle = c; octx.fill(); octx.strokeStyle = DARK; octx.lineWidth = 4; octx.stroke(); });
  octx.restore();
}
function drawRing(R, t, on) { if (!on) return; const p = scrW(NIGHT_PHONE[0], 0.62, NIGHT_PHONE[2]); octx.save(); octx.strokeStyle = 'rgba(170,200,255,0.9)'; octx.lineWidth = 5; octx.lineCap = 'round'; octx.shadowColor = '#9cc4ff'; octx.shadowBlur = 14;
  for (let i = 0; i < 3; i++) { const ph = ((t * 2.5) + i / 3) % 1; octx.globalAlpha = 1 - ph; const r = 18 + ph * 60; octx.beginPath(); octx.arc(p.x, p.y, r, -2.4, -0.7); octx.stroke(); octx.beginPath(); octx.arc(p.x, p.y, r, 0.7 - Math.PI, -Math.PI + 2.4 - Math.PI); octx.stroke(); } octx.restore(); }
function halfTag(label, y, red) { octx.save(); octx.font = `800 30px ${FONT}`; octx.letterSpacing = '8px'; octx.textAlign = 'left'; octx.textBaseline = 'middle'; const w = octx.measureText(label).width + 56; octx.fillStyle = 'rgba(8,8,10,.7)'; octx.strokeStyle = red ? REDA(.9) : 'rgba(255,255,255,.55)'; octx.lineWidth = 2; octx.beginPath(); octx.roundRect(40, y - 28, w, 56, 28); octx.fill(); octx.stroke();
  octx.fillStyle = red ? RED : '#fff'; octx.beginPath(); octx.arc(66, y, 7, 0, 7); octx.fill(); octx.fillText(label, 84, y + 1); octx.restore(); }
function caption(c, y) { if (!c || c.a <= 0) return; const sc = 1 + 0.25 * (c.pop || 0); octx.save(); octx.translate(W / 2, y); octx.scale(sc, sc); text(c.s, 0, 0, 44, 800, '#fff', 4, c.a); octx.restore(); }
function seam(t, band) {
  const cy = HALF; const bh = 10 + band;
  octx.fillStyle = '#000'; octx.fillRect(0, cy - bh / 2, W, bh);
  octx.save(); octx.strokeStyle = 'rgba(255,255,255,.18)'; octx.lineWidth = 2; octx.beginPath(); octx.moveTo(0, cy - bh / 2); octx.lineTo(W, cy - bh / 2); octx.moveTo(0, cy + bh / 2); octx.lineTo(W, cy + bh / 2); octx.stroke(); octx.restore();
}


// ================= 30 s timeline =================
const D1 = 5, D2 = 23;
const HEAD_H = 300, GAP = 8, PH = Math.floor((H - HEAD_H - 3 * GAP) / 4);
const panelY = i => HEAD_H + i * (PH + GAP);
const PANELS = [
  { name: 'EGO', sub: '"I don\'t need it."', col: '#b46bff', hex: 0xa05cff, glow: 'rgba(180,110,255,0.65)', outT: 8.75, R: roomB, rings: [[5, 5.6], [7.6, 8.2]], stamp: 'OVERSLEPT' },
  { name: 'LAZINESS', sub: 'Fights the alarm.', col: '#ff9a1f', hex: 0xff8a10, glow: 'rgba(255,160,40,0.7)', outT: 13.55, R: roomA, rings: [[5, 5.3], [9.5, 9.95]], stamp: 'OVERSLEPT' },
  { name: 'MOTIVATION', sub: 'Up fast. Down faster.', col: '#3aa8ff', hex: 0x2a9bff, glow: 'rgba(70,170,255,0.65)', outT: 18.35, R: roomB, rings: [[5, 5.2]], stamp: 'OVERSLEPT' },
  { name: 'DISCIPLINE', sub: 'No snooze. No debate.', col: '#ff2a3d', hex: 0xff2a3d, glow: 'rgba(255,55,70,0.7)', outT: 99, R: roomB, rings: [[5, 5.15]], hero: true },
];
const [EGO, LAZ, MOT, HERO] = PANELS;
PANELS.forEach(P => { P.ch = makeChar(!!P.hero); if (!P.hero) { P.ch.glowCol = P.glow; P.ch.glowK = 0.4; } setBulk(P.ch, P.hero ? 0.45 : 0.1); });
const tint = new THREE.PointLight(0xffffff, 0, 6, 1.5); scene.add(tint);
function resetChar(ch) { ch.phoneOn = false; ch.book = false; ch.dumb = false; ch.inBed = false; ch.tag = null; ch.tagLift = 0; ch.root.visible = true; ch.root.quaternion.identity(); ch.root.position.set(0, 0, 0); }
function lieInBed(ch, pose) { applyPose(ch, pose); orient(ch, [0, 1, 0], [0, 0, -1]); pelvisAt(ch, BED.pel); ch.inBed = true; }
function sitDesk(ch, pose) { applyPose(ch, pose); orient(ch, [0, 0, -1]); pelvisAt(ch, DESK.pel); }
function pushup(ch, t, rate = 1.2) { const c = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / rate); applyPose(ch, mixPose(PUSH_TOP, PUSH_BOT, c)); const a = lerp(0.2, 0.08, c); orient(ch, [Math.sin(a), -Math.cos(a), 0], [Math.cos(a), Math.sin(a), 0]); pelvisAt(ch, [0.25, lerp(0.36, 0.2, c), 0.55]); }
function curl(ch, t) { const c = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / 1.0); applyPose(ch, mixPose(CURL_DOWN, CURL_UP, c)); standAt(ch, [0.65, 0, 0.55], [1, 0, 0.9]); ch.dumb = true; }
// get-up sequence on a "tt" clock (3.75 reach .. 8.4 arms up at the open window)
function getUp(ch, tt, t) {
  if (tt < 4.0) lieInBed(ch, mixPose(breathe(LIE, t, 0.5), LIE_REACH, ease(1 - Math.abs(tt - 3.75) / 0.45)));
  else if (tt < 4.8) { const f = ease(prog(tt, 4.0, 4.7)); applyPose(ch, mixPose(LIE, SIT_UP, f)); const a = f * Math.PI / 2; orient(ch, [0, Math.cos(a), Math.sin(a)], [0, Math.sin(a), -Math.cos(a)]); pelvisAt(ch, [BED.pel[0], lerp(BED.pel[1], 0.6, f), lerp(BED.pel[2], -1.6, f)]); }
  else if (tt < 5.4) { const f = ease(prog(tt, 4.8, 5.3)); applyPose(ch, mixPose(SIT_UP, SIT, f)); orient(ch, [Math.sin(f * Math.PI / 2), 0, Math.cos(f * Math.PI / 2)]); pelvisAt(ch, [lerp(-1.95, -1.42, f), 0.6, -1.6]); }
  else if (tt < 5.9) { const f = ease(prog(tt, 5.4, 5.85)); applyPose(ch, mixPose(SIT, STAND, f)); orient(ch, [1, 0, 0]); pelvisAt(ch, [lerp(-1.42, -1.1, f), lerp(0.6, 0.47, f), -1.6]); }
  else if (tt < 6.9) { const f = prog(tt, 5.9, 6.9); const a = [-1.1, 0, -1.6], b = [-0.25, 0, -1.95]; applyPose(ch, gaitPose(tt * 9, false)); standAt(ch, lerp3(a, b, f), [lerp(1, 0, ease(f)), 0, lerp(-0.1, -1, ease(f))]); }
  else if (tt < 7.6) { applyPose(ch, mixPose(STAND, OPEN_C, Math.sin(prog(tt, 6.9, 7.6) * Math.PI))); standAt(ch, [-0.25, 0, -1.95], [0, 0, -1]); }
  else { const f = ease(prog(tt, 7.6, 8.4)); applyPose(ch, breathe(mixPose(STAND, VICTORY, f), t)); standAt(ch, [-0.25, 0, -1.95], [0.15 * (1 - f), 0, -1]); }
}
const pw = (t, pts) => { for (let i = 0; i < pts.length - 1; i++) if (t < pts[i + 1][0]) return lerp(pts[i][1], pts[i + 1][1], prog(t, pts[i][0], pts[i + 1][0])); return pts[pts.length - 1][1]; };
const BEDCAM = { cp: [0.7, 1.75, 0.5], look: [-1.9, 0.62, -1.45], fov: 34 };
const ROOMCAM = { cp: [2.4, 1.9, 2.6], look: [-0.6, 0.85, -1.0], fov: 40 };
function place(P, t) {
  const ch = P.ch, R = P.R; resetChar(ch); ch.grey = 0; P.say = null; R.phone.visible = true; R.table.visible = true;
  const ring = P.rings.some(([a, b]) => t >= a && t < b); P.ring = ring;
  R.phone.material.emissive.setHex(ring ? 0x6a8cff : 0); R.phoneLight.intensity = ring ? 1.5 * (0.6 + 0.4 * Math.sin(t * 30)) : 0; R.screen.material.color.setHex(0x111111); R.screenLight.intensity = 0;
  let cam = BEDCAM, curtain = 0;
  if (P === EGO) { const reach = Math.max(...[5.6, 8.2].map(c => Math.max(0, 1 - Math.abs(t - c + 0.1) / 0.3))); lieInBed(ch, mixPose(breathe(LIE, t, 0.5), LIE_REACH, ease(reach)));
    if (t > 5.7 && t < 7.5) P.say = ["I DON'T NEED IT.", '#e3c6ff', prog(t, 5.7, 5.9)]; }
  if (P === LAZ) { const reach = Math.max(0, 1 - Math.abs(t - 5.3 + 0.1) / 0.3); let pose = mixPose(breathe(LIE, t, 0.5), LIE_REACH, ease(reach));
    if (t > 9.6 && t < 10.4) { const u = prog(t, 9.6, 10.4); pose = mixPose(LIE, { ...LIE, aR: [lerp(0.6, 2.8, ease(prog(u, 0.3, 0.7))), 1.2, 0.2, 0] }, Math.sin(u * Math.PI)); }
    lieInBed(ch, pose); R.phone.visible = t < 9.95; if (t > 10.0 && t < 12.5) P.say = ['SHUT UP!', '#ffd29a', prog(t, 10.0, 10.15)]; }
  if (P === MOT) { const tt = pw(t, [[0, 3.6], [5.0, 3.75], [5.9, 5.9], [7.0, 7.6], [7.8, 8.4], [12.6, 8.4], [12.6, 6.9], [13.6, 5.9], [14.6, 5.0], [16.2, 3.95]]);
    if (t >= 12.6 && t < 13.6) { const f = prog(t, 12.6, 13.6); applyPose(ch, gaitPose(t * 9, false)); standAt(ch, lerp3([-0.25, 0, -1.95], [-1.1, 0, -1.6], f), [-1, 0, 0.3]); } else getUp(ch, tt, t);
    if (t > 7.0 && t < 11.5) P.say = ["LET'S GOOO!", '#bfe2ff', prog(t, 7.0, 7.2)]; if (t > 14.8 && t < 18.2) P.say = ['5 MORE MINUTES...', '#bfe2ff', prog(t, 14.8, 15.0)];
    cam = t > 5.6 && t < 13.8 ? ROOMCAM : BEDCAM; curtain = t > 7.2 && t < 13 ? 1 : 0; }
  if (P === HERO) {
    if (t < 9.0) { getUp(ch, t < 4.9 ? 3.6 : 3.75 + (t - 4.95) * 1.5, t); cam = t > 5.8 ? ROOMCAM : BEDCAM; curtain = ease(prog(t, 7.2, 7.8)); }
    else if (t < 12.5) { pushup(ch, t); cam = { cp: [2.4, 1.2, 2.7], look: [0.4, 0.4, 0.5], fov: 36 }; curtain = 1; }
    else if (t < 16) { curl(ch, t); cam = { cp: [2.6, 1.5, 2.9], look: [0.5, 0.95, 0.5], fov: 36 }; curtain = 1; }
    else if (t < 19) { sitDesk(ch, { ...DESK_T, aL: [0.75, 0.12, 0.95 + Math.sin(t * 18) * 0.12, 0], aR: [0.75, 0.12, 0.95 - Math.sin(t * 18) * 0.12, 0] }); R.screen.material.color.setHex(0xcfe2ff); R.screenLight.intensity = 1.2; cam = { cp: [3.2, 1.8, 0.4], look: [1.6, 0.85, -1.7], fov: 36 }; curtain = 1; }
    else { pushup(ch, t, 1.9); cam = { cp: [2.3, 1.1, 2.5], look: [0.4, 0.4, 0.5], fov: 34 }; curtain = 1; }
  }
  if (!P.hero) { ch.grey = clamp((t - P.outT - 0.2) / 0.5); }
  setTod(R, 'night', 'dawn', P.hero ? 0.25 + 0.2 * prog(t, 9, 19) - 0.2 * prog(t, 19, 21) : 0.15, curtain);
  return cam;
}
const kAt = q => HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * q.w.distanceTo(camera.position));
function snoozes(P, t) { if (P === EGO) return String((t >= 5.6) + (t >= 8.2)); if (P === LAZ) return t >= 10.0 ? 'THROWN' : String(+(t >= 5.3)); if (P === MOT) return t >= 15.5 ? '1' : '0'; return '0'; }
const PADR = TT ? 150 : 60;
function panelFrame(i, P, t, appear) {
  const y0 = panelY(i), out = t >= P.outT + 0.3, gq = clamp((t - P.outT - 0.3) / 0.6);
  if (out) { octx.save(); octx.beginPath(); octx.rect(0, y0, W, PH); octx.clip(); octx.globalCompositeOperation = 'saturation'; octx.globalAlpha = gq * 0.85; octx.fillStyle = '#808080'; octx.fillRect(0, y0, W, PH);
    octx.globalCompositeOperation = 'source-over'; octx.globalAlpha = 0.4 * gq; octx.fillStyle = '#000'; octx.fillRect(0, y0, W, PH); octx.restore(); }
  const col = out ? mixHex(P.col, '#5c5f66', gq) : P.col;
  octx.save(); octx.globalAlpha = appear; octx.strokeStyle = col; octx.lineWidth = 3; if (!out) { octx.shadowColor = P.col; octx.shadowBlur = 18 + 20 * pulse(t, D1, 0.5); }
  octx.beginPath(); octx.moveTo(0, y0 + 1.5); octx.lineTo(W, y0 + 1.5); octx.moveTo(0, y0 + PH - 1.5); octx.lineTo(W, y0 + PH - 1.5); octx.stroke(); octx.restore();
  octx.save(); octx.globalAlpha = appear; octx.translate(lerp(-300, 0, easeOut(appear)), 0);
  text(P.name, 40, y0 + 52, P.name.length > 8 ? 50 : 56, 900, col, 3, 1, 'left', out ? null : P.col); text(P.sub, 42, y0 + 98, 26, 600, 'rgba(255,255,255,.75)', 1, 1, 'left'); octx.restore();
  const m = snoozes(P, t); octx.save(); octx.globalAlpha = appear; text('SNOOZES', W - PADR, y0 + 44, 24, 800, out ? '#6b6e75' : 'rgba(255,255,255,.8)', 6, 1, 'right');
  text(m, W - PADR, y0 + 104, m.length > 2 ? 58 : 84, 900, out ? '#6b6e75' : P.hero ? RED : '#fff', 1, 1, 'right', out ? null : P.col); octx.restore();
  if (out) { const sa = prog(t, P.outT + 0.45, P.outT + 0.65), ss = lerp(1.8, 1, easeOut(sa)); const w = 330;
    octx.save(); octx.globalAlpha = sa; octx.translate(W - PADR - w / 2 + 10, y0 + 230); octx.rotate(-0.16); octx.scale(ss, ss);
    octx.strokeStyle = RED; octx.lineWidth = 6; octx.beginPath(); octx.roundRect(-w / 2, -34, w, 68, 10); octx.stroke();
    octx.font = `900 40px ${FONT}`; octx.letterSpacing = '6px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = RED; octx.fillText(P.stamp, 3, 3); octx.restore(); }
}
function pill(label, y, col, alpha = 1, scale = 1, w = 330, fs = 58) {
  if (alpha <= 0) return; const c = col === true ? RED : col || null; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale);
  octx.fillStyle = 'rgba(6,6,8,.9)'; octx.strokeStyle = c || 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (c) { octx.shadowColor = c; octx.shadowBlur = 30; }
  octx.beginPath(); octx.roundRect(-w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.font = `800 ${fs}px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = c || '#fff'; octx.fillText(label, 2, 4); octx.restore(); }
function bigCaption(lines, t0, t1, t, y) { const a = prog(t, t0, t0 + 0.12) * (1 - prog(t, t1 - 0.15, t1)); if (a <= 0) return; const s = lerp(1.25, 1, easeOut(prog(t, t0, t0 + 0.25)));
  octx.save(); octx.translate(W / 2, y); octx.scale(s, s); lines.forEach(([str, col, size], k) => text(str, 0, k * size * 1.02, size, 900, col, 1, a, 'center', col === RED ? 'rgba(255,42,61,.85)' : 'rgba(0,0,0,.7)')); octx.restore(); }
function drawSay(P) { if (!P.say || P.say[2] <= 0 || CLEAN) return; const q = scr(P.ch.neck, 0, 0.2, 0); const k = kAt(q);
  text(P.say[0], clamp(q.x + 0.3 * k, 0, W - 420), clamp(q.y - 0.15 * k, OFFY + 150, OFFY + HH - 30), 30, 900, P.say[1], 3, P.say[2], 'left', 'rgba(0,0,0,.9)'); }
function thrown(t, P) { const d = t - 9.95; if (P !== LAZ || d < 0 || d > 0.7) return; const a = scrW(NIGHT_PHONE[0], 0.62, NIGHT_PHONE[2]); const k = kAt(a); octx.save(); octx.translate(a.x + d * 1500, a.y - 0.9 * k * Math.sin(d / 0.7 * Math.PI) - d * 80); octx.rotate(d * 14);
  octx.fillStyle = DARK; octx.beginPath(); octx.roundRect(-0.05 * k, -0.09 * k, 0.1 * k, 0.18 * k, 0.02 * k); octx.fill(); octx.fillStyle = '#a9ccff'; octx.fillRect(-0.035 * k, -0.07 * k, 0.07 * k, 0.14 * k); octx.restore(); }
function renderPass(R, cam, chars, offY, hh, t, P) {
  roomA.g.visible = R === roomA; roomB.g.visible = R === roomB; street.visible = !R; PANELS.forEach(Q => Q.ch.root.visible = chars.includes(Q.ch));
  scene.background.setHex(R ? 0x060607 : 0x2a2436); scene.fog.color.copy(scene.background); scene.fog.density = R ? 0.02 : 0.012;
  if (P) { tint.color.setHex(P.hex); tint.position.set(-1.0, 1.6, 0.4); tint.intensity = P.hero ? 2.5 : 3.5; } else tint.intensity = 0;
  ensureSize(hh); camera.fov = cam.fov; camera.updateProjectionMatrix();
  const shk = 0.04 * pulse(t, D1, 0.3) + 0.05 * pulse(t, D2, 0.4) + (P && P.ring ? 0.015 : 0); const kk = Math.floor(t * 60);
  camera.position.set(cam.cp[0] + (rnd(kk) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
  bloom.strength = 0.45; composer.render(); octx.drawImage(renderer.domElement, 0, offY, W, hh);
  octx.save(); octx.beginPath(); octx.rect(0, offY, W, hh); octx.clip(); HH = hh; OFFY = offY;
  if (R && P) drawRing(R, t, P.ring);
  drawSticks(chars, R, t); if (P) { thrown(t, P); drawSay(P); }
  const v = octx.createRadialGradient(W / 2, offY + hh / 2, hh * 0.3, W / 2, offY + hh / 2, Math.max(W, hh) * 0.8); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); octx.fillStyle = v; octx.fillRect(0, offY, W, hh);
  octx.restore();
}
function finalScene(t) { const ch = HERO.ch; resetChar(ch); setBulk(ch, 0.6); ch.glowK = 0.8;
  const stop = ease(prog(t, 25.2, 25.5)); scroll.position.x = SX - 20 - ((Math.min(t, 25.5) - 23) * 6.5 - 1.2 * stop) % 27;
  if (t < 25.3) { applyPose(ch, gaitPose(t * 13, true)); standAt(ch, [SX, 0.08, -0.4], [1, 0, 0]); }
  else { applyPose(ch, breathe(mixPose(gaitPose(t * 13, true), VICTORY, ease(prog(t, 25.3, 25.6))), t)); standAt(ch, [SX, 0.08, -0.4], [lerp(1, 0.3, prog(t, 25.3, 25.7)), 0, lerp(0, 1, prog(t, 25.3, 25.7))]); }
  const u = ease(prog(t, 25.2, 26.6)); return { cp: [SX + 0.3, lerp(1.1, 1.3, u), lerp(4.6, 5.6, u)], look: [SX + 0.2, lerp(1.6, 1.5, u), -0.4], fov: 46 }; }
const clockTxt = t => { const m = t < D1 ? 59 : Math.floor((t - D1) * 3); return t < D1 ? '4:59' : `5:${String(Math.min(59, m)).padStart(2, '0')}`; };

window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  if (t < D2) {
    const hg = octx.createLinearGradient(0, 0, 0, HEAD_H); hg.addColorStop(0, '#000'); hg.addColorStop(1, '#0c0708'); octx.fillStyle = hg; octx.fillRect(0, 0, W, HEAD_H);
    PANELS.forEach((P, i) => { const ap = easeOut(prog(t, i * 0.1, 0.4 + i * 0.1)); if (ap <= 0) return; const cam = place(P, t); octx.save(); octx.translate(lerp(W, 0, ap), 0); renderPass(P.R, cam, [P.ch], panelY(i), PH, t, P); octx.restore(); });
    PANELS.forEach((P, i) => { const ap = prog(t, 0.2 + i * 0.1, 0.55 + i * 0.1); if (ap > 0 && !CLEAN) panelFrame(i, P, t, ap); });
    PANELS.forEach((P, i) => overlay(RED, 0.5 * pulse(t, P.outT, 0.2), panelY(i), PH));
    const bu = prog(t, 21.0, 22.78) * (t < 22.78 ? 1 : 0); if (bu > 0) { const gr = octx.createLinearGradient(0, H, 0, H - 900 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.5 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); }
    if (!CLEAN) { pill(clockTxt(t), 180, t >= D1 && t < 6 ? true : null, prog(t, 0.3, 0.6), 1 + 0.2 * pulse(t, D1, 0.35) + 0.04 * Math.sin(t * 50) * (t >= D1 && t < 5.6 ? 1 : 0), 250);
      const caps = [[0.4, 4.7, '5:00 AM. WHO GETS UP?', '#fff'], [5.1, 6.4, 'THE ALARM RINGS.', '#fff'], [6.6, 8.6, 'EGO HIT SNOOZE.', '#d3a6ff'], [9.0, 11.0, 'LAZINESS THREW IT.', '#ffb45a'], [11.2, 13.4, '...ACROSS THE ROOM.', '#ffb45a'],
        [13.7, 15.6, 'MOTIVATION GOT UP...', '#8fcaff'], [15.8, 18.2, '...AND LAY BACK DOWN.', '#8fcaff'], [18.5, 21.0, 'ONE IS STILL UP.', '#fff'], [21.2, 22.75, "IT'S COLD. IT'S DARK...", RED]];
      for (const [a, b, s, c] of caps) text(s, W / 2, 268, 36, 800, c, 4, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b)), 'center', c === RED ? 'rgba(255,42,61,.8)' : null); }
    overlay('#fff', 0.3 * pulse(t, D1, 0.25));
  }
  if (t >= D2 && t < 27) {
    renderPass(null, finalScene(t), [HERO.ch], 0, H, t, null);
    if (!CLEAN) { const hy = TT ? 230 : 190; pill('DISCIPLINE', hy, true, prog(t, D2 + 0.1, D2 + 0.3), lerp(1.4, 1, easeOut(prog(t, D2 + 0.1, D2 + 0.45))), 440);
      text('UP AT 5:00. EVERY DAY.', W / 2, hy + 95, 30, 800, 'rgba(255,255,255,.85)', 5, prog(t, D2 + 0.4, D2 + 0.7));
      bigCaption([['NO SNOOZE.', '#fff', 100]], 23.3, 24.2, t, 470); bigCaption([['NO DEBATE.', '#fff', 100]], 24.3, 25.15, t, 470); bigCaption([['SUNRISE.', RED, 130]], 25.3, 26.95, t, 470); }
    overlay('#fff', 0.8 * pulse(t, D2, 0.3));
  }
  if (t >= 27) { overlay('#000', 1); const a1 = easeOut(prog(t, 27.1, 27.5));
    text('Ego hit snooze.', W / 2, 700 - 20 * (1 - a1), 52, 700, '#f2f2f2', 1, a1);
    text('Laziness threw the alarm.', W / 2, 775 - 20 * (1 - a1), 52, 700, '#c4c6cc', 1, prog(t, 27.3, 27.6));
    text('Motivation lay back down.', W / 2, 850 - 20 * (1 - a1), 52, 700, '#9a9ca2', 1, prog(t, 27.5, 27.8));
    const a2 = prog(t, 27.9, 28.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, 27.9, 28.25))); octx.save(); octx.translate(W / 2, 1020); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 92px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, 27.9, 0.6); octx.fillStyle = RED; octx.fillText("DON'T NEGOTIATE", 1, 0); octx.fillText('WITH THE ALARM.', 1, 104); octx.restore(); }
    overlay(RED, 0.2 * pulse(t, 27.9, 0.3)); overlay('#000', prog(t, 29.2, 30)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - 27) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
