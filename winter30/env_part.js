renderer.toneMappingExposure = 1.1; camera.far = 600; camera.updateProjectionMatrix();
scene.background = canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#03050c'); gr.addColorStop(0.45, '#0a1428'); gr.addColorStop(0.66, '#1c2a44'); gr.addColorStop(1, '#0b0f18'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.45})`; g.fillRect(Math.random() * w, Math.random() * h * 0.45, 1, 1); } });
scene.fog = new THREE.FogExp2(0x1a2438, 0.022);
// ---------- snowy park ----------
const snowT = TX(512, 512, (g, w, h) => { g.fillStyle = '#dfe8f5'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 200 + Math.random() * 55; g.fillStyle = `rgba(${v - 20},${v - 8},${v},${Math.random() * 0.35})`; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 3, 1 + Math.random() * 2); }
  for (let i = 0; i < 500; i++) { g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(Math.random() * w, Math.random() * h, 1, 1); } }, [30, 30]);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), std(0xffffff, 0.75, 0.0, { map: snowT })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const pathT = TX(256, 256, (g, w, h) => { g.fillStyle = '#4a5464'; g.fillRect(0, 0, w, h); speck(g, w, h, 6000, 0.25); for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(230,238,250,${Math.random() * 0.7})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 4, 0, 7); g.fill(); } }, [20, 1]);
const path = new THREE.Mesh(new THREE.PlaneGeometry(40, 2.4), std(0xffffff, 0.6, 0.05, { map: pathT })); path.rotation.x = -Math.PI / 2; path.position.set(-8, 0.004, 0); path.receiveShadow = true; scene.add(path);
const snowM = std(0xf2f6ff, 0.8), darkM = std(0x1a1d24, 0.6, 0.5), woodM = std(0x3b2a20, 0.8);
const LAMPS = [];
for (const x of [-22, -14, -6, 2, 10]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.2, 8), darkM); p.position.set(x, 2.1, -1.8); scene.add(p);
  const hd = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.5), darkM); hd.position.set(x, 4.25, -1.55); scene.add(hd); const cap = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.55), snowM); cap.position.set(x, 4.38, -1.55); scene.add(cap);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), EM(0xffd29a, 4)); bulb.position.set(x, 4.1, -1.55); scene.add(bulb);
  const L = new THREE.PointLight(0xffc98a, 14, 11, 1.6); L.position.set(x, 4.0, -1.4); scene.add(L); LAMPS.push(L); }
const pine = (x, z, s) => { const g = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * s, 0.16 * s, 1.2 * s, 6), woodM); tr.position.y = 0.6 * s; g.add(tr);
  for (let i = 0; i < 4; i++) { const r = (1.3 - i * 0.27) * s, hh = 1.4 * s, y = (1.2 + i * 0.85) * s; const c = new THREE.Mesh(new THREE.ConeGeometry(r, hh, 8), std(0x15302a, 0.9)); c.position.y = y; c.castShadow = true; g.add(c); const sn = new THREE.Mesh(new THREE.ConeGeometry(r * 0.78, hh * 0.45, 8), snowM); sn.position.y = y + hh * 0.3; g.add(sn); }
  g.position.set(x, 0, z); scene.add(g); };
for (let i = 0; i < 70; i++) { const x = -40 + 70 * rnd(i * 3), z = -4 - 30 * rnd(i * 5 + 1); if (Math.abs(x - 3) < 3 && z > -6) continue; pine(x, z, 0.8 + 0.9 * rnd(i + 7)); }
for (let i = 0; i < 18; i++) { const x = -30 + 45 * rnd(i * 7 + 2), z = 3.5 + 12 * rnd(i * 9 + 3); if (Math.abs(x - 1) < 6 && z < 10) continue; pine(x, z, 0.7 + 0.6 * rnd(i + 11)); }
for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.5 + rnd(i) * 0.9, 10, 8), snowM); m.scale.y = 0.35; m.position.set(-30 + 50 * rnd(i * 11 + 5), 0, (rnd(i * 13) > 0.5 ? 1 : -1) * (1.8 + 6 * rnd(i * 17))); m.receiveShadow = true; scene.add(m); }
{ const bench = new THREE.Group(); const seat = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.5), woodM); seat.position.y = 0.45; bench.add(seat); const sn = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.5), snowM); sn.position.y = 0.52; bench.add(sn);
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.45, 0.06), woodM); back.position.set(0, 0.75, -0.23); bench.add(back); for (const x of [-0.8, 0.8]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 0.5), darkM); l.position.set(x, 0.22, 0); bench.add(l); } bench.position.set(-10, 0, -1.6); scene.add(bench); }
// outdoor pull-up bar
const BARX = 3.2, BARY = 2.35, BARZ = -0.2;
{ for (const z of [-0.65, 0.65]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, BARY + 0.1, 8), darkM); p.position.set(BARX + z, (BARY + 0.1) / 2, BARZ - 0.05); p.castShadow = true; scene.add(p); const cp = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), snowM); cp.position.set(BARX + z, BARY + 0.12, BARZ - 0.05); scene.add(cp); }
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.35, 8), std(0x9aa0aa, 0.3, 0.9)); bar.rotation.z = Math.PI / 2; bar.position.set(BARX, BARY, BARZ); scene.add(bar); }
// city skyline far behind the park
const winT = (seed, col) => canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#080a12'; g.fillRect(0, 0, w, h); for (let y = 6; y < h; y += 12) for (let x = 6; x < w; x += 12) { const r = rnd(seed * 997 + x * 13 + y * 7); if (r > 0.72) { g.fillStyle = r > 0.96 ? '#9fc4ff' : col; g.globalAlpha = 0.35 + 0.5 * rnd(seed + x + y); g.fillRect(x, y, 6, 7); g.globalAlpha = 1; } } });
const WT = [winT(1, '#ffcf8a'), winT(2, '#cfe0ff'), winT(3, '#ffd9a8')]; for (const t of WT) t.wrapS = t.wrapT = THREE.RepeatWrapping;
for (let i = 0; i < 90; i++) { const x = -90 + 180 * rnd(i * 3), z = -45 - 50 * rnd(i * 5 + 1); const w = 6 + 10 * rnd(i + 7), hgt = 12 + 55 * Math.pow(rnd(i + 11), 1.5); const t = WT[i % 3].clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(w / 6)), Math.max(1, Math.round(hgt / 12)));
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, 6), new THREE.MeshStandardMaterial({ color: 0x0a0c14, roughness: 0.8, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 1.3 })); b.position.set(x, hgt / 2, z); scene.add(b);
  const sc = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.4, 6.2), snowM); sc.position.set(x, hgt + 0.2, z); scene.add(sc); }
{ const moon = new THREE.Mesh(new THREE.SphereGeometry(7, 24, 16), new THREE.MeshBasicMaterial({ color: 0xeef4ff, fog: false })); moon.position.set(60, 80, -260); scene.add(moon); }
// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0x8aa8e0, 0x2a3040, 0.55); scene.add(hemi);
const moonL = new THREE.DirectionalLight(0xc8d8ff, 0.9); moonL.position.set(6, 10, 6); moonL.castShadow = true; moonL.shadow.mapSize.set(2048, 2048); Object.assign(moonL.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 40 }); scene.add(moonL, moonL.target);
const redL = new THREE.PointLight(0xff2a3d, 0, 6, 1.5); scene.add(redL);
// melt ring + glowing footprints
const meltT = canvasTex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(40,44,56,1)'); gr.addColorStop(0.75, 'rgba(60,66,80,.95)'); gr.addColorStop(0.9, 'rgba(255,90,90,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const MELT = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: meltT, transparent: true, roughness: 0.15, metalness: 0.3, depthWrite: false })); MELT.rotation.x = -Math.PI / 2; MELT.visible = false; scene.add(MELT);
const fpT = canvasTex(64, 128, (g, w, h) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(w / 2, h * 0.35, w * 0.3, h * 0.25, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(w / 2, h * 0.78, w * 0.24, h * 0.16, 0, 0, 7); g.fill(); });
const FP = []; for (let i = 0; i < 32; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.34), new THREE.MeshBasicMaterial({ color: 0xff3040, map: fpT, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); m.rotation.x = -Math.PI / 2; m.rotation.z = -Math.PI / 2; m.position.y = 0.012; scene.add(m); FP.push(m); }
