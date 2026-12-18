// ================= WINTER ARC — 5 AM, -20°C, snow. Everyone sleeps, he trains: run, push-ups, pull-ups, shadowbox, aura burst melts the snow. 17.4 s on a 140 BPM grid =================
renderer.toneMappingExposure = 1.1; camera.far = 600; camera.updateProjectionMatrix();
const BEAT = 60 / 140, T0 = 0.192, Bk = k => T0 + k * BEAT, DROP1 = Bk(8), CHG = Bk(36), DROP2 = CHG + 0.93, TEND = 17.4;
const COLS = [[255, 42, 61]];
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
for (let i = 0; i < 18; i++) { const x = -30 + 45 * rnd(i * 7 + 2), z = 3.5 + 12 * rnd(i * 9 + 3); pine(x, z, 0.7 + 0.6 * rnd(i + 11)); }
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
// ---------- hero: hoodie, sweatpants, beanie ----------
const HR = hero; ALL = [HR]; HR.root.scale.setScalar(1.25); HR.sz = 1.25; for (const s of ['L', 'R']) HR.arms[s].sho.position.z = HR.arms[s].s * 0.125;
HR.armDepth = true; HR.torsoCol = '#3a3e4a'; HR.sleeveCol = '#3a3e4a'; HR.sleeveCol2 = '#3a3e4a'; HR.pantsCol = '#1d2029'; HR.shoeCol = '#ffffff'; HR.acc = null;
HR.dress = (P, k, ol) => { const N = P.neck, Pv = P.pel; const dx = Pv.x - N.x, dy = Pv.y - N.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, nx = -uy, ny = ux; const at = (tt, o) => [N.x + ux * len * tt + nx * o, N.y + uy * len * tt + ny * o];
  const r = 0.165 * k; octx.save(); octx.lineJoin = 'round'; octx.lineCap = 'round';
  // hood behind the head
  octx.fillStyle = '#2e323c'; octx.strokeStyle = DARK; octx.lineWidth = ol * 2; octx.beginPath(); octx.arc(P.head.x - ux * r * 0.05, P.head.y - uy * r * 0.05 + r * 0.12, r * 1.28, 0, 7); octx.stroke(); octx.fill();
  // pocket + drawstrings + number
  octx.strokeStyle = 'rgba(10,12,16,.55)'; octx.lineWidth = 0.012 * k; octx.beginPath(); octx.moveTo(...at(0.62, -0.09 * k)); octx.lineTo(...at(0.62, 0.09 * k)); octx.lineTo(...at(0.86, 0.11 * k)); octx.lineTo(...at(0.86, -0.11 * k)); octx.closePath(); octx.stroke();
  octx.strokeStyle = '#e8e8ee'; octx.lineWidth = 0.014 * k; for (const sg of [-1, 1]) { octx.beginPath(); octx.moveTo(...at(0.02, sg * 0.04 * k)); octx.lineTo(...at(0.22, sg * 0.05 * k)); octx.stroke(); }
  const ang = Math.atan2(uy, ux) - Math.PI / 2, [cx, cy] = at(0.4, 0); octx.translate(cx, cy); octx.rotate(ang); octx.font = `900 ${Math.round(0.15 * k)}px Inter, sans-serif`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.lineWidth = 0.028 * k; octx.strokeStyle = DARK; octx.strokeText('67', 0, 0); octx.fillStyle = '#ff2a3d'; octx.fillText('67', 0, 0); octx.restore(); };
function drawBeanie(P, r, ol) { const x = P.head.x, y = P.head.y; octx.save(); octx.lineJoin = 'round'; octx.strokeStyle = DARK; octx.lineWidth = ol * 2; octx.fillStyle = '#d81e30';
  octx.beginPath(); octx.arc(x, y - r * 0.05, r * 1.04, Math.PI * 1.02, Math.PI * 1.98); octx.closePath(); octx.stroke(); octx.fill();
  octx.fillStyle = '#b01424'; octx.beginPath(); octx.roundRect(x - r * 1.08, y - r * 0.32, r * 2.16, r * 0.34, r * 0.12); octx.stroke(); octx.fill();
  octx.strokeStyle = 'rgba(0,0,0,.25)'; octx.lineWidth = r * 0.06; for (let j = -3; j <= 3; j++) { octx.beginPath(); octx.moveTo(x + j * r * 0.28, y - r * 0.3); octx.lineTo(x + j * r * 0.28, y - r * 0.02); octx.stroke(); }
  octx.strokeStyle = DARK; octx.lineWidth = ol * 2; octx.fillStyle = '#f4f4f8'; octx.beginPath(); octx.arc(x, y - r * 1.12, r * 0.24, 0, 7); octx.stroke(); octx.fill(); octx.restore(); }
// ---------- choreography ----------
const nod = u => Math.pow(Math.sin(Math.PI * u), 2);
const RUNX0 = -13.5, RUNX1 = -0.6;
const PB = { lean: 0, head: -0.35, L: [0, 0, 0.12], R: [0, 0, 0.12], aL: [0.55, 0.9, 1.6, 0], aR: [0.55, 0.9, 1.6, 0] }, PT = { lean: 0, head: -0.3, L: [0, 0, 0.12], R: [0, 0, 0.12], aL: [1.45, 0.45, 0.05, 0], aR: [1.45, 0.45, 0.05, 0] };
const GUARD = { lean: 0.15, head: 0.12, py: -0.06, L: [0.35, -0.4, 0.14], R: [-0.25, -0.3, 0.14], aL: [0.75, 0.22, 2.15, 0], aR: [0.55, 0.28, 2.3, 0] };
const _q = new THREE.Vector3(), _p = new THREE.Vector3();
let PHASE = 'idle', HX = RUNX0;
function placeHero(t) { const kb = (t - T0) / BEAT; HR.eyes = t > DROP1 ? '#ffffff' : null; HR.eyeDir = 0;
  if (kb < 8) { PHASE = 'idle'; HX = RUNX0; const p = { ...STAND, lean: 0.06, head: 0.25 - 0.3 * prog(kb, 3, 6), py: -0.03 * nod(kb % 1), L: [0, 0, 0.14], R: [0, 0, 0.14], aL: [0.15, 0.25, 1.9, 0], aR: [0.15, 0.25, 1.9, 0] };   // rubbing hands, cold
    runAt(HR, RUNX0, 0, mixPose(p, { ...p, lean: 0.4, py: -0.12, L: [0.5, -0.8, 0.15], R: [-0.2, -0.4, 0.15] }, prog(kb, 7.4, 8)), [0.35, 0, 1], 0); return; }
  if (kb < 16) { PHASE = 'run'; const u = (kb - 8) / 8; HX = lerp(RUNX0, RUNX1, u); const ph = (kb - 8) * Math.PI; const p = gaitPose(ph, true); p.lean = 0.3; runAt(HR, HX, 0, p, [1, 0, 0], 0.04 * Math.abs(Math.sin(ph))); return; }
  if (kb < 24) { PHASE = 'push'; HX = 0; const n = Math.floor(kb - 16), u = kb - 16 - n; const d = u < 0.45 ? ease(u / 0.45) : 1 - ease((u - 0.45) / 0.55); const a = lerp(0.3, 0.1, d);
    const p = mixPose(PT, PB, d); applyPose(HR, p); show(HR); let ang = a;
    for (let it = 0; it < 6; it++) { orient(HR, [0, -1, 0], [Math.cos(ang), Math.sin(ang), 0]); HR.root.position.set(0, 0, 0); HR.root.updateMatrixWorld(true);
      HR.legs.L.foot.getWorldPosition(_q); HR.arms.L.hand.getWorldPosition(V3); const dx = Math.max(0.3, V3.x - _q.x); ang = clamp(ang - Math.atan2(V3.y - _q.y, dx) * 0.9, -0.2, 0.9); }
    HR.legs.L.foot.getWorldPosition(_q); HR.root.position.set(-0.8 - _q.x, 0.03 - _q.y, 0.15); return; }
  if (kb < 32) { PHASE = 'pull'; HX = BARX; const lb = kb - 24, n = Math.floor(lb / 2), u = (lb - n * 2) / 2; const up = u < 0.4 ? ease(u / 0.4) : u < 0.55 ? 1 : 1 - ease((u - 0.55) / 0.45);
    const p = { lean: 0.02, head: -0.2 + 0.25 * up, L: [0.25 + 0.3 * up, -0.55 - 0.4 * up, 0.08], R: [0.12 + 0.3 * up, -0.75 - 0.4 * up, 0.08], aL: [0, lerp(2.92, 1.25, up), 0, lerp(0, 2.1, up)], aR: [0, lerp(2.92, 1.25, up), 0, lerp(0, 2.1, up)] };
    applyPose(HR, p); show(HR); orient(HR, [0, 0, 1]); HR.root.position.set(0, 0, 0); HR.root.updateMatrixWorld(true); HR.arms.L.hand.getWorldPosition(V3); HR.arms.R.hand.getWorldPosition(V4);
    HR.root.position.set(BARX - (V3.x + V4.x) / 2, BARY - (V3.y + V4.y) / 2 + 0.02, BARZ - (V3.z + V4.z) / 2); return; }
  if (kb < 36) { PHASE = 'box'; HX = 1.4; const lb = kb - 32, n = Math.floor(lb * 2), u = lb * 2 - n; const ext = Math.sin(Math.PI * Math.min(1, u / 0.7)); const s = n % 2 ? 'L' : 'R', o = s === 'L' ? 'R' : 'L';
    const p = { ...GUARD, lean: 0.15 + 0.15 * ext, ['a' + s]: [lerp(GUARD['a' + s][0], 1.55, ext), lerp(GUARD['a' + s][1], 0.08, ext), lerp(GUARD['a' + s][2], 0.05, ext), 0] };
    runAt(HR, 1.4, 0.9, p, [1, 0, 0.15], 0); return; }
  PHASE = 'final'; HX = 1.4; const ch = clamp((t - CHG) / 0.93), bu = clamp((t - DROP2) / 0.25);
  const crouch = { lean: 0.35, head: 0.3, py: -0.2, L: [0.45, -0.85, 0.35], R: [0.45, -0.85, 0.35], aL: [0.2, 0.55, 0, -1.3], aR: [0.2, 0.55, 0, -1.3] };
  const roar = { lean: -0.12, head: -0.35, py: 0.02, L: [0.05, -0.05, 0.4], R: [0.05, -0.05, 0.4], aL: [0.1, 2.3, 0, 0.6], aR: [0.1, 2.3, 0, 0.6] };
  runAt(HR, 1.4, 0.9, t < DROP2 ? mixPose(GUARD, crouch, ease(Math.min(1, ch * 2.5))) : mixPose(crouch, roar, easeOut(bu)), [0, 0, 1], 0);
  HR.root.position.x += (t < DROP2 ? 0.012 * Math.sin(t * 90) * ch : 0); }
// ---------- aura ----------
const beatEnv = (t, p = BEAT, k = 10) => { const f = (((t - T0) % p) + p) % p; return Math.exp(-f * k); };
function auraI(t) { if (t < DROP1 - 0.05) return 0.12 * prog(t, 2.2, 3.5); let a = 0.95; if (t >= CHG) a = 1.0 + 0.6 * prog(t, CHG, DROP2); if (t >= DROP2) a = 2.1; return a + 0.3 * beatEnv(t) + 1.0 * pulse(t, DROP1, 0.5) + 2.2 * pulse(t, DROP2, 0.8); }
// ---------- camera with cuts per exercise ----------
function CAMF(t) { const kb = (t - T0) / BEAT; let cp, look, fov = 42; const hot = t >= DROP1;
  if (kb < 8) { const u = ease(prog(t, 0, DROP1)); cp = [lerp(RUNX0 + 9, RUNX0 + 2.6, u), lerp(6.5, 0.7, u), lerp(12, 4.2, u)]; look = [RUNX0 + lerp(1.5, 0.3, u), lerp(1.2, 1.0, u), 0]; fov = 44; }
  else if (kb < 16) { const u = (kb - 8) / 8; cp = [HX + lerp(2.2, -1.5, u), 0.75, lerp(3.4, 3.0, u)]; look = [HX + 0.4, 0.75, 0]; fov = 46; }
  else if (kb < 24) { const u = (kb - 16) / 8; const a = lerp(1.25, 1.75, u); cp = [0.05 + 4.2 * Math.cos(a), 0.6 + 0.35 * u, 0.15 + 4.2 * Math.sin(a)]; look = [0.05, 0.35, 0.15]; fov = 44; }
  else if (kb < 32) { const u = (kb - 24) / 8; const a = lerp(1.0, 2.0, u); cp = [BARX + 3.4 * Math.cos(a), 0.5, BARZ + 3.4 * Math.sin(a)]; look = [BARX, 1.55, BARZ]; fov = 48; }
  else if (kb < 36) { const u = (kb - 32) / 4; const a = lerp(1.9, 1.2, u); cp = [1.4 + 3.2 * Math.cos(a), 1.0, 0.9 + 3.2 * Math.sin(a)]; look = [1.6, 0.85, 0.9]; fov = 44; }
  else { const u = ease(prog(t, CHG, TEND)); cp = [1.4 + lerp(0.3, -0.6, u), lerp(0.7, 0.45, u), 0.9 + lerp(3.4, 5.2, u)]; look = [1.4, lerp(0.85, 1.2, u), 0.9]; fov = 46; }
  fov -= (hot ? 3 * beatEnv(t, BEAT * 4, 7) : 0) + 5 * pulse(t, DROP1, 0.4) + 7 * pulse(t, DROP2, 0.5); return { cp, look, fov }; }
// ---------- per-frame world ----------
function setEnv(t) { const I = auraI(t); HR.pelvis.getWorldPosition(_q); redL.position.set(_q.x, 0.6, _q.z + 0.4); redL.intensity = 3 * I; moonL.target.position.set(_q.x, 0, 0); moonL.position.set(_q.x + 6, 10, 6);
  const kb = (t - T0) / BEAT; for (let i = 0; i < FP.length; i++) { const ks = 8 + i * 0.25, ts = Bk(ks); const m = FP[i]; if (ks >= 16 || t < ts) { m.material.opacity = 0; continue; } m.position.set(lerp(RUNX0, RUNX1, (ks - 8) / 8) + 0.1, 0.012, (i % 2 ? 0.1 : -0.1)); m.material.opacity = 0.9 * Math.exp(-(t - ts) * 0.9); }
  if (t >= DROP2) { const u = t - DROP2; MELT.visible = true; const s = 1 + 9 * easeOut(Math.min(1, u / 0.6)); MELT.scale.set(s, s, 1); MELT.position.set(1.4, 0.01, 0.9); } else MELT.visible = false; }
function events(t) { if (t > DROP1 && t < DROP1 + 1.2) fx.push(['dust', HX, 0, 0, DROP1, 1.2, '230,238,255']);
  const kb = (t - T0) / BEAT; if (kb >= 16 && kb < 24) { const n = Math.floor(kb - 16); const tb0 = Bk(16 + n + 0.45); if (t > tb0 && t < tb0 + 0.9) fx.push(['dust', 0, 0, 0.15, tb0, 0.6, '230,238,255']); }
  if (kb >= 32 && kb < 36) { const n = Math.floor((kb - 32) * 2); const tp = Bk(32 + n * 0.5 + 0.2); if (t > tp && t < tp + 0.9) fx.push(['burst', 2.3, 1.05, 0.95, tp, 16, '#eef4ff', 0.4]); }
  if (t > DROP2 && t < DROP2 + 1) { fx.push(['burst', 1.4, 1.0, 0.9, DROP2, 140, '#ff3a4a', 1.7]); fx.push(['burst', 1.4, 1.6, 0.9, DROP2 + 0.05, 90, '#ffffff', 1.3]); fx.push(['dust', 1.4, 0, 0.9, DROP2, 2.6, '235,240,255']); } }
// ---------- 2D: snowfall, breath, UI ----------
const SNOW = Array.from({ length: 260 }, (_, i) => ({ x: rnd(i * 3), y: rnd(i * 5 + 1), s: 0.4 + rnd(i * 7 + 2), w: rnd(i * 11 + 3) }));
function drawSnow(t) { const burst = t > DROP2 ? easeOut(Math.min(1, (t - DROP2) / 0.6)) : 0; octx.save();
  for (const f of SNOW) { const sp = 60 + 140 * f.s; let x = (f.x * W + t * (40 + 60 * f.s) + Math.sin(t * 1.3 + f.w * 9) * 30) % W, y = (f.y * H + t * sp) % H;
    if (burst > 0) { const dx = x - W / 2, dy = y - H * 0.55, d = Math.hypot(dx, dy) || 1; x += dx / d * burst * 900 * f.s; y += dy / d * burst * 900 * f.s; }
    const r = 1.5 + 4 * f.s; octx.globalAlpha = 0.35 + 0.5 * f.s; octx.fillStyle = '#fff'; octx.beginPath(); octx.arc(x, y, r, 0, 7); octx.fill(); } octx.restore(); }
function drawBreath(t, P, r) { if (PHASE === 'pull' || PHASE === 'push') return; const per = PHASE === 'idle' ? BEAT * 2 : BEAT; for (let j = 0; j < 3; j++) { const tt = (((t - T0) % per) + per) % per + j * per; if (tt > 1.4) continue;
    const dir = PHASE === 'run' || PHASE === 'box' ? 1 : 0.15; const x = P.head.x + r * (0.9 * dir + 0.2) + tt * r * 2.2 * dir, y = P.head.y + r * 0.3 - tt * r * 1.2; const rr = r * (0.25 + tt * 0.9);
    const g = octx.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, `rgba(235,242,255,${0.55 * (1 - tt / 1.4)})`); g.addColorStop(1, 'rgba(235,242,255,0)'); octx.fillStyle = g; octx.fillRect(x - rr, y - rr, rr * 2, rr * 2); } }
function punchText(s, t0, t1, y, col, sz, rot = -0.05) { const t = T_, tt = t - t0; if (tt < 0 || t > t1 + 0.25) return; const al = Math.min(1, tt / 0.04) * (1 - prog(t, t1, t1 + 0.25)); const sc = 1 + 0.6 * Math.exp(-tt * 18);
  octx.save(); octx.globalAlpha = al; octx.translate(W / 2 + (rnd(Math.floor(t * 30)) - 0.5) * 14 * Math.exp(-tt * 10), y); octx.rotate(rot); octx.scale(sc, sc); octx.font = `900 ${sz}px Inter, sans-serif`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.letterSpacing = '4px';
  octx.lineJoin = 'round'; octx.lineWidth = sz * 0.1; octx.strokeStyle = '#0a0c10'; octx.strokeText(s, 0, 0); octx.shadowColor = col === RED ? 'rgba(255,42,61,.95)' : 'rgba(150,200,255,.8)'; octx.shadowBlur = 36; octx.fillStyle = col; octx.fillText(s, 0, 0); octx.restore(); }
function UI(t) { if (CLEAN) return; const top = TT ? 330 : 260;
  punchText('5:00 AM', 2.25, 3.6, top + 40, '#ffffff', 120); punchText('-20°C', 3.2, 3.6, top + 190, '#bfe0ff', 130);
  punchText('WINTER ARC', DROP1, Bk(11), top + 60, RED, 128, -0.04);
  const days = [[Bk(8), 'DAY 1'], [Bk(16), 'DAY 21'], [Bk(24), 'DAY 45'], [Bk(32), 'DAY 77'], [Bk(36), 'DAY 90']]; for (let i = 0; i < days.length; i++) { const [d0, lab] = days[i], d1 = i + 1 < days.length ? days[i + 1][0] : CHG + 0.5; if (t >= d0 && t < d1 && t > Bk(11) - 0.01) pill(lab, top + 10, i === days.length - 1 ? RED : '#fff', 1, 1 + 0.25 * Math.exp(-(t - d0) * 12), 46); }
  punchText('WINTER ARC:', DROP2 + 0.05, TEND, top + 40, '#ffffff', 92, -0.03); punchText('COMPLETE.', DROP2 + 0.2, TEND, top + 150, RED, 118, -0.03); }
const KX = window.EXTRA; window.EXTRA = (c, P, r, k, ol) => { if (c !== HR) return KX(c, P, r, k, ol); drawBeanie(P, r, ol); drawBreath(T_, P, r); };
function drawBar2D() { const a = scrW(BARX - 0.62, BARY, BARZ), b = scrW(BARX + 0.62, BARY, BARZ); const w = Math.abs(a.x - b.x) * 0.035 + 4; octx.save(); octx.lineCap = 'round'; octx.strokeStyle = '#111'; octx.lineWidth = w + 6; octx.beginPath(); octx.moveTo(a.x, a.y); octx.lineTo(b.x, b.y); octx.stroke(); octx.strokeStyle = '#b8bec8'; octx.lineWidth = w; octx.stroke(); octx.restore(); }
window.renderFrame = function (t) {
  frameBegin(t); fx = []; fx2 = []; reset(); placeHero(t); setEnv(t); events(t); const hot = t >= DROP1; const kb = (t - T0) / BEAT;
  const cut = [16, 24, 32, 36].reduce((a, k) => a + pulse(t, Bk(k), 0.12), 0);
  render3D(CAMF(t), 0.004 + 0.05 * pulse(t, DROP1, 0.35) + 0.15 * pulse(t, DROP2, 0.6) + (hot ? 0.01 * beatEnv(t, BEAT, 12) : 0) + (PHASE === 'run' ? 0.015 * beatEnv(t, BEAT, 14) : 0), 0.6);
  drawFx(t); drawAura(t, 0, HR); HR.glowCol = 'rgba(255,42,61,0.95)'; HR.glowK = 0.45 + 0.6 * Math.min(1.5, auraI(t));
  if (PHASE === 'pull') drawBar2D(); drawChars(t); drawFx2(t); drawSnow(t); vignette(0.55); UI(t);
  frameEnd(t, 0.5 * pulse(t, DROP1, 0.18) + 0.4 * pulse(t, DROP2, 0.2) + 0.35 * cut); overlay('#000', prog(t, 17.05, TEND));
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
const scrV = v => scrW(v.x, v.y, v.z);
function drawAura(t, i, c) { const I = auraI(t, i); if (I <= 0.01) return; const [r, g, b] = COLS[i];
  c.root.updateMatrixWorld(true); c.pelvis.getWorldPosition(_p); const pe = scrV(_p); c.neck.getWorldPosition(_p); const hd = scrV(_p); c.pelvis.getWorldPosition(_p); const gy = PHASE === "push" ? 0 : Math.max(0, _p.y - 0.62), ft = scrW(_p.x, gy, _p.z), refH = Math.abs(scrW(_p.x, gy + 1.6, _p.z).y - ft.y) * (PHASE === "push" ? 0.55 : 0.85);
  const hgt = Math.max(40, refH, ft.y - hd.y), cx = pe.x, k = hgt; { const by0 = (hd.y + ft.y) / 2; const dg = octx.createRadialGradient(cx, by0, k * 0.2, cx, by0, k * 1.1); dg.addColorStop(0, 'rgba(0,0,0,0.55)'); dg.addColorStop(1, 'rgba(0,0,0,0)'); octx.fillStyle = dg; octx.fillRect(cx - k * 1.1, by0 - k * 1.1, k * 2.2, k * 2.2); } octx.save(); octx.globalCompositeOperation = 'lighter';
  // floor ring
  octx.save(); octx.translate(ft.x, ft.y); octx.scale(1, 0.28); const fr = k * (0.55 + 0.25 * I); let gr = octx.createRadialGradient(0, 0, 0, 0, 0, fr); gr.addColorStop(0, `rgba(${r},${g},${b},${0.5 * Math.min(1, I)})`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`); octx.fillStyle = gr; octx.fillRect(-fr, -fr, fr * 2, fr * 2); octx.restore();
  // shock rings on drops
  for (const d of [DROP1, DROP2]) { const tt = t - d; if (tt > 0 && tt < 0.8) { octx.save(); octx.translate(ft.x, ft.y); octx.scale(1, 0.28); octx.strokeStyle = `rgba(${r},${g},${b},${1 - tt / 0.8})`; octx.lineWidth = 0.05 * k * (1 - tt / 0.8) + 2; octx.beginPath(); octx.arc(0, 0, k * (0.3 + 2.2 * tt), 0, 7); octx.stroke(); octx.restore(); } }
  // body glow
  const by = (hd.y + ft.y) / 2; gr = octx.createRadialGradient(cx, by, 0, cx, by, k * 0.95); gr.addColorStop(0, `rgba(${r},${g},${b},${0.35 * Math.min(1.2, I)})`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`); octx.fillStyle = gr; octx.fillRect(cx - k, by - k, k * 2, k * 2);
  // flame tongues
  const N = Math.round(40 + 40 * Math.min(1.5, I));
  for (let j = 0; j < N; j++) { const sp = 0.9 + 0.8 * rnd(j * 3 + i); const p = (t * sp + rnd(j * 7 + i * 3)) % 1; const side = rnd(j * 11 + i) * 2 - 1;
    const x0 = cx + side * k * (0.16 + 0.1 * Math.abs(side)) * (0.8 + 0.3 * I), y0 = ft.y - k * (0.05 + 0.8 * rnd(j * 5 + i * 7));
    const fx = x0 + Math.sin(t * 7 + j) * k * 0.03 + side * p * k * 0.06, fy = y0 - p * k * (0.45 + 0.35 * I); const rr = k * (0.13 + 0.08 * I) * (1 - p * 0.8) * (0.6 + 0.6 * rnd(j));
    if (rr < 1) continue; const a = (1 - p) * Math.min(1, p * 6) * 0.95 * Math.min(1.3, I);
    gr = octx.createRadialGradient(fx, fy, 0, fx, fy, rr); gr.addColorStop(0, `rgba(255,255,255,${a * 0.9})`); gr.addColorStop(0.3, `rgba(${r},${g},${b},${a})`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    octx.fillStyle = gr; octx.beginPath(); octx.ellipse(fx, fy, rr * 0.45, rr * 1.7, Math.sin(t * 5 + j) * 0.15, 0, 7); octx.fill(); }
  // final burst: flame pillar + expanding glow
  if (t > DROP2) { const tt = t - DROP2, pa = Math.min(1, tt / 0.12) * (0.75 + 0.25 * Math.sin(t * 30)); const top = hd.y - k * (1.2 + 2.5 * Math.min(1, tt / 0.35));
    gr = octx.createLinearGradient(0, ft.y, 0, top); gr.addColorStop(0, `rgba(255,255,255,${0.4 * pa})`); gr.addColorStop(0.25, `rgba(${r},${g},${b},${0.7 * pa})`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    octx.fillStyle = gr; const pw = k * (0.38 + 0.08 * Math.sin(t * 23)); octx.beginPath(); octx.moveTo(cx - pw, ft.y); octx.quadraticCurveTo(cx - pw * 0.6, (ft.y + top) / 2, cx, top); octx.quadraticCurveTo(cx + pw * 0.6, (ft.y + top) / 2, cx + pw, ft.y); octx.fill();
    const R2 = k * (0.6 + 3 * tt); gr = octx.createRadialGradient(cx, by, 0, cx, by, R2); gr.addColorStop(0, `rgba(${r},${g},${b},${0.5 * Math.exp(-tt * 2)})`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`); octx.fillStyle = gr; octx.fillRect(cx - R2, by - R2, R2 * 2, R2 * 2);
    for (let m = 0; m < 3; m++) { const q = tt - m * 0.12; if (q > 0 && q < 0.9) { octx.save(); octx.translate(ft.x, ft.y); octx.scale(1, 0.3); octx.strokeStyle = `rgba(255,${120 + 60 * m},${120 + 60 * m},${1 - q / 0.9})`; octx.lineWidth = k * 0.05 * (1 - q / 0.9) + 2; octx.beginPath(); octx.arc(0, 0, k * (0.4 + 3.2 * q), 0, 7); octx.stroke(); octx.restore(); } } }
  // rising streaks + sparks
  octx.lineCap = 'round'; for (let j = 0; j < 10 + 10 * I; j++) { const p = (t * (1.6 + rnd(j + 40)) + rnd(j * 13 + i)) % 1; const x = cx + (rnd(j * 17 + i) - 0.5) * k * 0.9, y = ft.y - p * k * 1.6;
    octx.strokeStyle = `rgba(${Math.min(255, r + 120)},${Math.min(255, g + 120)},${Math.min(255, b + 120)},${(1 - p) * 0.8})`; octx.lineWidth = 2; octx.beginPath(); octx.moveTo(x, y); octx.lineTo(x, y + k * 0.08 * (0.5 + I)); octx.stroke(); }
  // lightning on beats when hot
  const lz = I > 0.9 ? beatEnv(t, BEAT, 14) : 0; if (lz > 0.15) { const kk = Math.floor(t * 2); octx.strokeStyle = `rgba(255,255,255,${lz})`; octx.shadowColor = `rgb(${r},${g},${b})`; octx.shadowBlur = 20; octx.lineWidth = 2.5;
    for (let m = 0; m < 2; m++) { let x = cx + (rnd(kk * 7 + m + i * 5) - 0.5) * k * 0.7, y = hd.y - k * 0.25; octx.beginPath(); octx.moveTo(x, y); for (let s = 0; s < 7; s++) { x += (rnd(kk * 31 + s * 3 + m + i) - 0.5) * k * 0.18; y += k * 0.12; octx.lineTo(x, y); } octx.stroke(); } }
  octx.restore(); }
