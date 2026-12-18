// ---------- GYM (indoor set far from the park) ----------
const GX = 60, GYMG = new THREE.Group(); GYMG.position.x = GX; scene.add(GYMG);
const gat = (m, x, y, z, rx = 0, ry = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.castShadow = true; m.receiveShadow = true; GYMG.add(m); return m; };
const gplane = (w, h, mat, x, y, z, rx = 0, ry = 0) => gat(new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat), x, y, z, rx, ry);
const gbox = (w, h, d, mat, x, y, z) => box(w, h, d, mat, x, y, z, GYMG);
const gcyl = (r, h, mat, x, y, z, rz = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 18), mat); m.rotation.z = rz; m.rotation.x = rx; m.position.set(x, y, z); m.castShadow = true; GYMG.add(m); return m; };
const metal = std(0x22252b, 0.45, 0.7), chrome = std(0xc8ccd4, 0.25, 0.9), rubber = std(0x111114, 0.5, 0.4);
{ const ft = TX(256, 256, (g, w, h) => { g.fillStyle = '#1e2024'; g.fillRect(0, 0, w, h); speck(g, w, h, 9000, 0.12); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }, [8, 6]);
  gplane(16, 12, std(0xffffff, 0.8, 0, { map: ft }), 0, 0.006, 0, -Math.PI / 2);
  gplane(16, 4.4, std(0x1a1c22, 0.9), 0, 2.2, -3.2); gplane(12, 4.4, std(0x202228, 0.9), -5.5, 2.2, 0, 0, Math.PI / 2); gplane(12, 4.4, std(0x202228, 0.9), 6.5, 2.2, 0, 0, -Math.PI / 2);
  gplane(16, 12, std(0x111215, 0.9), 0, 4.4, 0, Math.PI / 2); gplane(16, 4.4, std(0x1a1c22, 0.9), 0, 2.2, 5.5, 0, Math.PI);
  gplane(9, 2.0, std(0x8da0b8, 0.05, 0.95), 0.5, 1.35, -3.18);   // mirror
  for (const y of [0.15, 2.7]) gat(new THREE.Mesh(new THREE.BoxGeometry(14, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: 0xff2a3d })), 0, y, -3.15);
  gplane(2.8, 0.6, new THREE.MeshBasicMaterial({ map: canvasTex(640, 136, (c, w, h) => { c.fillStyle = '#0a0a0c'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff2a3d'; c.shadowColor = '#ff2a3d'; c.shadowBlur = 20; c.font = '900 84px Inter'; c.textAlign = 'center'; c.fillText('NO DAYS OFF', w / 2, 98); }), toneMapped: false }), 0.5, 3.25, -3.17);
  // flat bench + uprights
  gbox(0.36, 0.12, 1.3, std(0x9a1a26, 0.55), 0.2, 0.45, -0.4); gbox(0.08, 0.03, 1.2, std(0x5a5e66, 0.4, 0.6), 0.2, 0.38, -0.4); gbox(0.08, 0.4, 0.08, chrome, 0.2, 0.2, -0.95); gbox(0.08, 0.4, 0.08, chrome, 0.2, 0.2, 0.15); gbox(0.5, 0.05, 0.08, chrome, 0.2, 0.02, -0.95); gbox(0.5, 0.05, 0.08, chrome, 0.2, 0.02, 0.15); for (const x of [-0.3, 0.7]) gbox(0.06, 1.1, 0.06, chrome, x, 0.55, -1.0);
  // squat rack (behind the squat spot)
  for (const [x, z] of [[2.45, -0.15], [3.75, -0.15], [2.45, 0.75], [3.75, 0.75]]) gbox(0.08, 2.4, 0.08, metal, x, 1.2, z); gbox(1.4, 0.08, 0.08, metal, 3.1, 2.4, -0.15); gbox(1.4, 0.08, 0.08, metal, 3.1, 2.4, 0.75);
  for (let i = 0; i < 5; i++) gcyl(0.22, 0.05, rubber, 4.3, 0.03 + i * 0.05, 1.3);
  // dumbbell rack
  gbox(2.4, 0.08, 0.5, metal, 2.6, 0.7, -2.5); for (let i = 0; i < 8; i++) { const r = 0.07 + 0.01 * (i % 4); for (const dx of [-0.08, 0.08]) gcyl(r, 0.06, rubber, 1.6 + i * 0.28 + dx, 0.82, -2.5, Math.PI / 2); }
  // plates tree, cable stack, ceiling lights, water bottles, posters
  gcyl(0.04, 1.2, metal, -2.2, 0.6, -2.4); for (let i = 0; i < 6; i++) gcyl(0.2 - 0.02 * (i % 3), 0.05, std(i < 2 ? 0xd81e30 : 0x16171b, 0.5, 0.3), -2.2, 0.3 + Math.floor(i / 2) * 0.3, -2.4 + (i % 2 ? 0.07 : -0.07), 0, Math.PI / 2);
  gbox(0.1, 2.4, 0.1, metal, -4.2, 1.2, -2.6); gbox(0.1, 2.4, 0.1, metal, -3.2, 1.2, -2.6); gbox(1.1, 0.1, 0.1, metal, -3.7, 2.4, -2.6); gbox(0.3, 0.7, 0.2, rubber, -3.7, 0.4, -2.6);
  for (let i = 0; i < 3; i++) for (const z of [-1.8, 0.8]) gat(new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 0.12), EM(0xffffff, 1.8)), -3 + i * 3, 4.3, z);
  for (let i = 0; i < 3; i++) gbox(0.08, 0.26, 0.08, std(0x3a7bd5, 0.6), 1.0 + i * 0.12, 0.13, 1.4);
  gplane(0.9, 1.2, new THREE.MeshStandardMaterial({ map: canvasTex(192, 256, (c, w, h) => { c.fillStyle = '#ff2a3d'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 40px Inter'; c.fillText('DAY 1', 18, 70); c.fillText('OR', 18, 120); c.fillText('ONE', 18, 170); c.fillText('DAY', 18, 220); }), roughness: 0.9 }), -4.2, 1.9, -3.17);
  for (const [x, c] of [[-3, 0xff4050], [0.5, 0xffffff], [3.5, 0xff4050]]) { const l = new THREE.PointLight(c, 10, 9, 1.2); l.position.set(x, 3.6, -0.3); GYMG.add(l); }
  const gl = new THREE.PointLight(0xfff2e0, 8, 10, 1.3); gl.position.set(1.5, 3.8, 2.2); GYMG.add(gl); }
const GBENCH = [GX + 0.2, 0.58, -0.35], GSQ = [GX + 3.1, 0.3], GCURL = [GX + 1.0, -1.3];
