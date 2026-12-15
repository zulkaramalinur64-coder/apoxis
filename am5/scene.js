// ================= 5 AM vs 11 AM — split screen, 30 s (room + street from same24) =================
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
const hero = makeChar(true), lazy = makeChar(false);
function resetChar(ch) { ch.phoneOn = false; ch.book = false; ch.dumb = false; ch.inBed = false; ch.tag = null; ch.tagLift = 0; ch.root.visible = true; ch.root.quaternion.identity(); ch.root.position.set(0, 0, 0); }
function lieInBed(ch, pose) { applyPose(ch, pose); orient(ch, [0, 1, 0], [0, 0, -1]); pelvisAt(ch, BED.pel); ch.inBed = true; }
function sitSofa(ch, pose) { applyPose(ch, pose); orient(ch, [1, 0, 0]); pelvisAt(ch, SOFA.pel); }
function sitDesk(ch, pose) { applyPose(ch, pose); orient(ch, [0, 0, -1]); pelvisAt(ch, DESK.pel); }
function pushup(ch, t, rate = 1.2) { const c = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / rate); applyPose(ch, mixPose(PUSH_TOP, PUSH_BOT, c)); const a = lerp(0.2, 0.08, c); orient(ch, [Math.sin(a), -Math.cos(a), 0], [Math.cos(a), Math.sin(a), 0]); pelvisAt(ch, [0.25, lerp(0.36, 0.2, c), 0.55]); }
function curl(ch, t) { const c = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / 1.0); applyPose(ch, mixPose(CURL_DOWN, CURL_UP, c)); standAt(ch, [0.65, 0, 0.55], [1, 0, 0.9]); ch.dumb = true; }
const CLOCKS = [[0, '04:59'], [4.75, '05:00'], [9.0, '06:00'], [11, '07:00'], [13, '09:00'], [15, '11:00'], [17, '14:00'], [19, '22:00'], [21, '02:00']];
const clockIdx = t => { let k = 0; CLOCKS.forEach(([a], i) => { if (t >= a) k = i; }); return k; };
const ringTop = t => t >= 4.75 && t < 4.98;
const ringBot = t => (t >= 4.75 && t < 5.35) || (t >= 11 && t < 11.45) || (t >= 13 && t < 13.45);
const snoozeN = t => (t >= 5.35) + (t >= 11.45) + (t >= 13.45);
const typing = t => ({ ...DESK_T, aL: [0.75, 0.12, 0.95 + Math.sin(t * 18) * 0.12, 0], aR: [0.75, 0.12, 0.95 - Math.sin(t * 18) * 0.12, 0] });

function heroScene(t) { // 5 AM — clean room
  const R = roomB; R.table.visible = true; const ch = hero; resetChar(ch); setItems(R, 0.5 * prog(t, 9, 21)); setBulk(ch, 0.3); ch.fat = 0;
  R.phone.material.emissive.setHex(ringTop(t) ? 0x6a8cff : 0); R.phoneLight.intensity = ringTop(t) ? 1.5 * (0.6 + 0.4 * Math.sin(t * 30)) : 0;
  R.screen.material.color.setHex(0x111111); R.screenLight.intensity = 0;
  let cam, cap = null, inStreet = false;
  if (t < 9.0) { const tt = t < 4.4 ? 0 : 3.75 + (t - 4.95) * 1.5;
    const cur = ease(prog(tt, 6.9, 7.5)); setTod(R, 'night', 'dawn', cur, cur);
    if (t < 4.4) lieInBed(ch, breathe(LIE, t, 0.5));
    else if (tt < 4.0) lieInBed(ch, mixPose(breathe(LIE, t, 0.5), LIE_REACH, ease(1 - Math.abs(tt - 3.75) / 0.45)));
    else if (tt < 4.8) { const f = ease(prog(tt, 4.0, 4.7)); applyPose(ch, mixPose(LIE, SIT_UP, f)); const a = f * Math.PI / 2; orient(ch, [0, Math.cos(a), Math.sin(a)], [0, Math.sin(a), -Math.cos(a)]); pelvisAt(ch, [BED.pel[0], lerp(BED.pel[1], 0.6, f), lerp(BED.pel[2], -1.6, f)]); }
    else if (tt < 5.4) { const f = ease(prog(tt, 4.8, 5.3)); applyPose(ch, mixPose(SIT_UP, SIT, f)); orient(ch, [Math.sin(f * Math.PI / 2), 0, Math.cos(f * Math.PI / 2)]); pelvisAt(ch, [lerp(-1.95, -1.42, f), 0.6, -1.6]); }
    else if (tt < 5.9) { const f = ease(prog(tt, 5.4, 5.85)); applyPose(ch, mixPose(SIT, STAND, f)); orient(ch, [1, 0, 0]); pelvisAt(ch, [lerp(-1.42, -1.1, f), lerp(0.6, 0.47, f), -1.6]); }
    else if (tt < 6.9) { const f = prog(tt, 5.9, 6.9); const a = [-1.1, 0, -1.6], b = [-0.25, 0, -1.95]; applyPose(ch, gaitPose(tt * 9, false)); standAt(ch, lerp3(a, b, f), [lerp(1, 0, ease(f)), 0, lerp(-0.1, -1, ease(f))]); }
    else if (tt < 7.6) { applyPose(ch, mixPose(STAND, OPEN_C, Math.sin(prog(tt, 6.9, 7.6) * Math.PI))); standAt(ch, [-0.25, 0, -1.95], [0, 0, -1]); }
    else { const f = ease(prog(tt, 7.6, 8.4)); applyPose(ch, mixPose(STAND, VICTORY, f)); standAt(ch, [-0.25, 0, -1.95], [0.15 * (1 - f), 0, -1]); }
    cam = { cp: lerp3([0.7, 1.75, 0.5], [1.6, 1.8, 1.4], ease(prog(tt, 5.3, 7.2))), look: lerp3([-1.9, 0.62, -1.45], [-0.5, 1.15, -1.7], ease(prog(tt, 5.3, 7.2))), fov: 44 };
    cap = t >= 5.0 ? { s: 'NO SNOOZE. UP.', a: prog(t, 5.0, 5.3) * (1 - prog(t, 8.8, 9.0)), pop: pulse(t, 5.0, 0.25) } : null;
  } else if (t < 11) { inStreet = true; applyPose(ch, gaitPose(t * 13, true)); standAt(ch, [SX, 0.08, -0.4], [1, 0, 0]); scroll.position.x = SX - 20 - ((t - 9) * 6.5) % 27;
    cam = { cp: [SX + 0.4 + Math.sin(t * 0.5) * 0.3, 0.9, 3.6], look: [SX + 0.2, 1.35, -0.4], fov: 44 }; cap = { s: `RUN: ${(5 * prog(t, 9.1, 10.8)).toFixed(1)} KM`, a: prog(t, 9.1, 9.4) };
  } else if (t < 13) { setTod(R, 'dawn', 'day', prog(t, 11, 13), 1); pushup(ch, t); cam = { cp: [2.6 - 0.1 * (t - 11), 1.3, 2.8], look: [0.5, 0.35, 0.55], fov: 44 }; cap = { s: '100 PUSH-UPS', a: prog(t, 11.1, 11.4) };
  } else if (t < 15) { setTod(R, 'day', 'day', 0, 1); sitDesk(ch, typing(t)); R.screen.material.color.setHex(0xcfe2ff); R.screenLight.intensity = 1.2; cam = { cp: [3.3 - 0.1 * (t - 13), 1.9, 0.4], look: [1.6, 0.85, -1.7], fov: 44 }; cap = { s: 'DEEP WORK', a: prog(t, 13.1, 13.4) };
  } else if (t < 17) { setTod(R, 'day', 'day', 0, 1); curl(ch, t); cam = { cp: [2.9 - 0.1 * (t - 15), 1.6, 3.2], look: [0.6, 0.95, 0.5], fov: 44 }; cap = { s: '6 HOURS AHEAD', a: prog(t, 15.1, 15.4) };
  } else if (t < 19) { setTod(R, 'day', 'evening', prog(t, 17, 19), 1); sitSofa(ch, breathe(READ, t, 0.5)); ch.book = true; cam = { cp: [0.9, 2.0, 3.2], look: [-2.2, 0.75, 1.1], fov: 44 }; cap = { s: 'READ 20 PAGES', a: prog(t, 17.1, 17.4) };
  } else { setTod(R, 'night', 'night', 0, 0); lieInBed(ch, breathe(LIE, t, 0.5)); cam = { cp: lerp3([0.7, 1.75, 0.5], [0.4, 1.55, 0.1], prog(t, 19, 23)), look: [-1.9, 0.62, -1.45], fov: 44 };
    cap = t < 21 ? { s: 'LIGHTS OUT AT 22:00', a: prog(t, 19.1, 19.4) * (1 - prog(t, 20.8, 21)) } : { s: 'RECHARGING.', a: prog(t, 21.1, 21.4) }; }
  return { R, cam, chars: [ch], cap, inStreet };
}
function lazyScene(t) { // 11 AM — messy room
  const R = roomA; R.table.visible = true; const ch = lazy; resetChar(ch); setItems(R, 0.15 + 0.6 * prog(t, 9, 21)); setBulk(ch, 0); ch.fat = 0.25;
  R.phone.material.emissive.setHex(ringBot(t) ? 0x6a8cff : 0); R.phoneLight.intensity = ringBot(t) ? 1.5 * (0.6 + 0.4 * Math.sin(t * 30)) : 0;
  R.screen.material.color.setHex(0x111111); R.screenLight.intensity = 0;
  let cam, cap = null;
  if (t < 15) { setTod(R, t < 9 ? 'night' : 'dawn', t < 9 ? 'dawn' : 'day', t < 9 ? prog(t, 6, 9) : prog(t, 9, 13), 0);
    const reach = Math.max(...[5.35, 11.45, 13.45].map(c => Math.max(0, 1 - Math.abs(t - c + 0.1) / 0.3)));
    lieInBed(ch, mixPose(breathe(LIE, t, 0.5), LIE_REACH, ease(reach)));
    cam = { cp: lerp3([0.7, 1.75, 0.5], [0.4, 1.55, 0.1], prog(t, 0, 15)), look: [-1.9, 0.62, -1.45], fov: 44 };
    const n = snoozeN(t); if (n > 0) cap = { s: n === 1 ? 'SNOOZE.' : `SNOOZE ×${n}`, a: 1, pop: pulse(t, [5.35, 11.45, 13.45][n - 1], 0.25) };
  } else if (t < 17) { setTod(R, 'day', 'day', 0, 0.3); lieInBed(ch, breathe(LIE_PHONE, t, 0.4)); ch.phoneOn = true;
    cam = { cp: lerp3([0.6, 1.8, 0.4], [0.3, 1.6, 0.0], prog(t, 15, 17)), look: [-1.9, 0.72, -1.4], fov: 42 }; cap = { s: 'WAKES UP. GRABS PHONE.', a: prog(t, 15.1, 15.4) };
  } else if (t < 21) { setTod(R, 'day', 'evening', prog(t, 17, 20), 0.3); sitSofa(ch, breathe(mixPose(SOFA_PHONE, SOFA_SLOUCH, ease(prog(t, 18.6, 19.4))), t, 0.6)); ch.phoneOn = true;
    cam = { cp: lerp3([1.3, 2.2, 3.6], [0.6, 1.8, 3.0], prog(t, 17, 21)), look: [-2.2, 0.75, 1.1], fov: 44 };
    cap = t < 19 ? { s: '"I\'LL START TOMORROW."', a: prog(t, 17.1, 17.4) * (1 - prog(t, 18.8, 19)) } : { s: 'SCREEN TIME: 7h 40m', a: prog(t, 19.1, 19.4) * (1 - prog(t, 20.8, 21)) };
  } else { setTod(R, 'dark', 'dark', 0, 0); lieInBed(ch, LIE_PHONE); ch.phoneOn = true; cam = { cp: [0.5, 1.7, 0.3], look: [-1.9, 0.7, -1.4], fov: 44 }; cap = { s: 'STILL SCROLLING.', a: prog(t, 21.1, 21.4) }; }
  return { R, cam, chars: [ch], cap };
}
function finalScene(t) { // 23-27: one year later
  const R = roomB; setTod(R, 'dawn', 'day', prog(t, 23, 26), 1); setItems(R, 1); R.table.visible = false;
  R.phone.material.emissive.setHex(0); R.phoneLight.intensity = 0; R.screen.material.color.setHex(0x111111); R.screenLight.intensity = 0;
  const ch = hero; resetChar(ch); setBulk(ch, 0.9); ch.fat = 0;
  const v = ease(prog(t, 25.45, 25.8)); applyPose(ch, breathe(mixPose(mixPose(STAND, FLEX, ease(prog(t, 23.2, 23.7))), VICTORY, v), t)); standAt(ch, [0.4, 0, 0.3], [1, 0, 1]);
  const u = ease(prog(t, 23, 27)); const cam = { cp: lerp3([3.3, 1.9, 4.4], [2.75, 1.7, 3.7], u), look: [0.3, 1.05, 0.25], fov: 50 };
  return { R, cam, chars: [ch] };
}

// ================= 2D =================
function bigCaption(lines, t0, t1, t, y) { const a = prog(t, t0, t0 + 0.12) * (1 - prog(t, t1 - 0.15, t1)); if (a <= 0) return; const s = lerp(1.25, 1, easeOut(prog(t, t0, t0 + 0.25)));
  octx.save(); octx.translate(W / 2, y); octx.scale(s, s); lines.forEach(([str, col, size], k) => text(str, 0, k * size * 1.02, size, 900, col, 1, a, 'center', col === RED ? 'rgba(255,42,61,.85)' : 'rgba(0,0,0,.8)')); octx.restore(); }
function cpill(label, red, alpha = 1, scale = 1, y = HALF, w = 300) { if (alpha <= 0) return; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale);
  octx.fillStyle = 'rgba(6,6,8,.92)'; octx.strokeStyle = red ? REDA(.95) : 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (red) { octx.shadowColor = REDA(.9); octx.shadowBlur = 30; } octx.beginPath(); octx.roundRect(-w / 2, -52, w, 104, 52); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.font = `800 64px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = red ? RED : '#fff'; if (red) { octx.shadowColor = REDA(1); octx.shadowBlur = 24; } octx.fillText(label, 2, 4); octx.restore(); }
function renderPass(S, offY, hh, t) {
  roomA.g.visible = S.R === roomA && !S.inStreet; roomB.g.visible = S.R === roomB && !S.inStreet; street.visible = !!S.inStreet;
  hero.root.visible = S.chars.includes(hero); lazy.root.visible = S.chars.includes(lazy);
  scene.background.setHex(S.inStreet ? 0x2a2436 : 0x060607); scene.fog.color.copy(scene.background); scene.fog.density = S.inStreet ? 0.012 : 0.02;
  ensureSize(hh); camera.fov = S.cam.fov; camera.updateProjectionMatrix();
  const shk = 0.04 * pulse(t, D1, 0.3) + 0.05 * pulse(t, D2, 0.4); const kk = Math.floor(t * 60);
  camera.position.set(S.cam.cp[0] + (rnd(kk) - 0.5) * shk, S.cam.cp[1] + (rnd(kk + 3) - 0.5) * shk, S.cam.cp[2]); camera.lookAt(...S.cam.look);
  bloom.strength = 0.45; composer.render(); octx.drawImage(renderer.domElement, 0, offY, W, hh);
  octx.save(); octx.beginPath(); octx.rect(0, offY, W, hh); octx.clip(); HH = hh; OFFY = offY;
  drawRing(S.R, t, S.R === roomB ? ringTop(t) && !S.inStreet : ringBot(t) && !S.inStreet);
  if (S.chars[0] === hero) hero.glowK = hh === H ? 0.8 : 0.5;
  drawSticks(S.chars, S.R, t);
  const v = octx.createRadialGradient(W / 2, offY + hh / 2, hh * 0.3, W / 2, offY + hh / 2, hh * 0.85); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); octx.fillStyle = v; octx.fillRect(0, offY, W, hh);
  octx.restore();
}
window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  if (t < D2) {
    const A = heroScene(t), B = lazyScene(t); const ap = easeOut(prog(t, 0, 0.4)), bp = easeOut(prog(t, 0.12, 0.52));
    octx.save(); octx.translate(lerp(W, 0, ap), 0); renderPass(A, 0, HALF, t); octx.restore();
    octx.save(); octx.translate(lerp(-W, 0, bp), 0); renderPass(B, HALF, HALF, t); octx.restore();
    // hero half desaturates nothing; lazy half gets greyer as the day goes on
    const gq = 0.45 * prog(t, 15, 22); if (gq > 0) { octx.save(); octx.globalCompositeOperation = 'saturation'; octx.globalAlpha = gq; octx.fillStyle = '#808080'; octx.fillRect(0, HALF, W, HALF); octx.restore(); }
    const bu = prog(t, 21.0, 22.78) * (t < 22.78 ? 1 : 0); if (bu > 0) { const gr = octx.createLinearGradient(0, H, 0, H - 900 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.5 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); }
    if (!CLEAN) { const ta = prog(t, 0.4, 0.8); octx.save(); octx.globalAlpha = ta; halfTag('5 AM CLUB', TT ? 190 : 70, true); halfTag('11 AM CLUB', HALF + 90, false); octx.restore();
      caption(A.cap, HALF - 90); caption(B.cap, TT ? HALF + 175 : H - 90); }
    seam(t, 0);
    if (!CLEAN) { const k = clockIdx(t), ck = CLOCKS[k]; cpill(ck[1], t >= 4.75 && t < 5.6, prog(t, 0.3, 0.6), 1 + 0.12 * pulse(t, ck[0], 0.3)); }
    overlay('#fff', 0.35 * pulse(t, D1, 0.25));
  }
  if (t >= D2 && t < 27) {
    renderPass(finalScene(t), 0, H, t);
    if (!CLEAN) { const hy = TT ? 230 : 190; cpill('DAY 365', true, prog(t, D2 + 0.1, D2 + 0.3), lerp(1.4, 1, easeOut(prog(t, D2 + 0.1, D2 + 0.45))), hy, 380);
      text('STILL UP AT 5:00.', W / 2, hy + 100, 34, 800, 'rgba(255,255,255,.88)', 5, prog(t, D2 + 0.4, D2 + 0.7));
      bigCaption([['ONE YEAR LATER.', '#fff', 92]], 23.3, 24.45, t, 520); bigCaption([['SAME 24 HOURS.', '#fff', 92]], 24.5, 25.45, t, 520); bigCaption([['DIFFERENT LIFE.', RED, 112]], 25.55, 26.95, t, 520); }
    overlay('#fff', 0.8 * pulse(t, D2, 0.3));
  }
  if (t >= 27) { overlay('#000', 1); const a1 = easeOut(prog(t, 27.1, 27.5));
    text('He woke up at 11.', W / 2, 740 - 20 * (1 - a1), 56, 700, '#9a9ca2', 1, a1);
    text('He woke up at 5.', W / 2, 820 - 20 * (1 - a1), 56, 800, '#f2f2f2', 1, prog(t, 27.35, 27.65));
    const a2 = prog(t, 27.9, 28.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, 27.9, 28.25))); octx.save(); octx.translate(W / 2, 1010); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 112px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, 27.9, 0.6); octx.fillStyle = RED; octx.fillText('SAME', 1, 0); octx.fillText('24 HOURS.', 1, 124); octx.restore(); }
    overlay(RED, 0.2 * pulse(t, 27.9, 0.3)); overlay('#000', prog(t, 29.2, 30)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - 27) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
