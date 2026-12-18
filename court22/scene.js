// ================= NIGHT COURT — one hero, a rooftop court above the city, basketball freestyle on a 140 BPM grid. 22.5 s =================
renderer.toneMappingExposure = 1.15; camera.far = 600; camera.updateProjectionMatrix();
const BEAT = 60 / 140, T0 = 0.192, Bk = k => T0 + k * BEAT, DROP1 = Bk(8), SLAM = Bk(36), DROP2 = SLAM + 0.93, TEND = 17.4;
const DX = [0], COLS = [[255, 42, 61]];
scene.background = canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#04040a'); gr.addColorStop(0.45, '#0b0b1c'); gr.addColorStop(0.62, '#2a1530'); gr.addColorStop(0.7, '#3a1a2a'); gr.addColorStop(1, '#0a0608'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.5})`; g.fillRect(Math.random() * w, Math.random() * h * 0.45, 1, 1); } });
scene.fog = new THREE.FogExp2(0x150d1c, 0.0085);
// ---------- rooftop court ----------
const courtT = TX(1024, 1024, (g, w, h) => { g.fillStyle = '#1b2233'; g.fillRect(0, 0, w, h); speck(g, w, h, 50000, 0.18); cracks(g, w, h, 5, 'rgba(0,0,0,.35)');
  g.strokeStyle = 'rgba(240,240,250,.6)'; g.lineWidth = 6; g.strokeRect(40, 40, w - 80, h - 80); g.beginPath(); g.arc(w / 2, 40, w * 0.36, 0, Math.PI); g.stroke(); g.strokeRect(w * 0.34, 40, w * 0.32, h * 0.36); g.beginPath(); g.arc(w / 2, 40 + h * 0.36, w * 0.13, 0, Math.PI * 2); g.stroke();
  g.fillStyle = 'rgba(255,42,61,.15)'; g.fillRect(w * 0.34 + 3, 43, w * 0.32 - 6, h * 0.36 - 6); }, [1, 1]);
const court = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), std(0xffffff, 0.38, 0.15, { map: courtT })); court.rotation.x = -Math.PI / 2; court.rotation.z = Math.PI; court.position.z = -3.5; court.receiveShadow = true; scene.add(court);
const roofM = std(0x24242c, 0.85, 0.1);
{ const slab = new THREE.Mesh(new THREE.BoxGeometry(18, 1, 18), roofM); slab.position.set(0, -0.501, -3.5); slab.receiveShadow = true; scene.add(slab);
  const bld = new THREE.Mesh(new THREE.BoxGeometry(18, 60, 18), std(0x101016, 0.9)); bld.position.set(0, -31, -3.5); scene.add(bld);
  for (const [x, z, w, d] of [[0, 5.4, 18, 0.3], [0, -12.4, 18, 0.3], [-8.9, -3.5, 0.3, 18], [8.9, -3.5, 0.3, 18]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(w, 0.9, d), roofM); p.position.set(x, 0.45, z); p.receiveShadow = p.castShadow = true; scene.add(p);
    const e = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.04, d + 0.02), EM(0xff2a3d, 1.4)); e.position.set(x, 0.92, z); scene.add(e); }
  for (const [x, z] of [[-6.5, -9], [-4.2, -10.5], [6.8, -8.5]]) { const ac = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 1.2), std(0x5a5e68, 0.5, 0.6)); ac.position.set(x, 0.55, z); ac.castShadow = true; scene.add(ac); }
  // hoop behind the hero
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.6, 10), std(0x2a2a30, 0.4, 0.8)); pole.position.set(0, 1.8, -5.6); scene.add(pole);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.9), std(0x2a2a30, 0.4, 0.8)); arm.position.set(0, 3.35, -5.2); scene.add(arm);
  const bbT = canvasTex(256, 160, (g, w, h) => { g.fillStyle = 'rgba(235,240,255,.85)'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ff2a3d'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.strokeRect(w * 0.36, h * 0.45, w * 0.28, h * 0.4); });
  const bb = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.1, 0.06), new THREE.MeshStandardMaterial({ map: bbT, roughness: 0.3, emissive: 0x333333 })); bb.position.set(0, 3.45, -4.75); scene.add(bb);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.022, 8, 28), EM(0xff5a20, 1.4)); rim.rotation.x = Math.PI / 2; rim.position.set(0, 3.05, -4.45); scene.add(rim);
  const netM = new THREE.LineBasicMaterial({ color: 0xdddddd, transparent: true, opacity: 0.7 }); for (let j = 0; j < 12; j++) { const a = j / 12 * Math.PI * 2; const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(Math.cos(a) * 0.23, 0, Math.sin(a) * 0.23), new THREE.Vector3(Math.cos(a + 0.5) * 0.14, -0.42, Math.sin(a + 0.5) * 0.14)]); const l = new THREE.Line(g, netM); l.position.copy(rim.position); scene.add(l); }
  // string lights over the court
  for (let j = 0; j < 22; j++) { const u = j / 21, x = lerp(-8.6, 8.6, u), y = 4.2 - 0.9 * Math.sin(Math.PI * u); const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), EM(j % 3 ? 0xffd9a0 : 0xff6070, 3)); b.position.set(x, y, -12.2); scene.add(b); }
}
// ---------- city ----------
const winT = (seed, col) => canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#07070c'; g.fillRect(0, 0, w, h); for (let y = 6; y < h; y += 12) for (let x = 6; x < w; x += 12) { const r = rnd(seed * 997 + x * 13 + y * 7); if (r > 0.62) { g.fillStyle = r > 0.95 ? '#9fc4ff' : r > 0.9 ? '#ff7a8a' : col; g.globalAlpha = 0.45 + 0.55 * rnd(seed + x + y); g.fillRect(x, y, 6, 7); g.globalAlpha = 1; } } });
const WT = [winT(1, '#ffcf8a'), winT(2, '#ffd9a8'), winT(3, '#e8d6ff'), winT(4, '#ffc070')]; for (const t of WT) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
const WM = WT.map(t => new THREE.MeshStandardMaterial({ color: 0x0b0b12, roughness: 0.8, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 1.6 }));
const BEACONS = [];
for (let i = 0; i < 260; i++) { const a = rnd(i * 3) * Math.PI * 2, r = 26 + 150 * Math.pow(rnd(i * 5 + 1), 0.8); const x = Math.sin(a) * r, z = Math.cos(a) * r - 3.5; if (Math.abs(x) < 14 && z > -20 && z < 14) continue;
  const w = 6 + 12 * rnd(i + 7), d = 6 + 12 * rnd(i + 9), top = -25 + 70 * Math.pow(rnd(i + 11), 1.6) * (r < 60 ? 0.8 : 1.1), hgt = top + 80; const m = WM[i % 4].clone(); m.emissiveMap = WM[i % 4].emissiveMap.clone(); m.emissiveMap.needsUpdate = true; m.emissiveMap.repeat.set(Math.max(1, Math.round(w / 6)), Math.max(1, Math.round(hgt / 12)));
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, d), m); b.position.set(x, top - hgt / 2, z); b.rotation.y = rnd(i + 13) * 0.3; scene.add(b);
  if (top > 20 && rnd(i + 17) > 0.4) { const be = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), EM(0xff2030, 4)); be.position.set(x, top + 1, z); be.material.fog = false; scene.add(be); BEACONS.push([be, rnd(i)]); } }
{ const moon = new THREE.Mesh(new THREE.SphereGeometry(9, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff1dc, fog: false })); moon.position.set(-90, 95, -320); scene.add(moon); }
// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0x6a78b0, 0x120810, 0.45); scene.add(hemi);
const moonL = new THREE.DirectionalLight(0xbfcfff, 0.9); moonL.position.set(-4, 9, -6); moonL.castShadow = true; moonL.shadow.mapSize.set(2048, 2048); Object.assign(moonL.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 30 }); scene.add(moonL);
const SPOTL = new THREE.SpotLight(0xffffff, 60, 16, 0.42, 0.55, 1.2); SPOTL.position.set(1.2, 7.5, 2.5); SPOTL.target.position.set(0, 0, 0); SPOTL.castShadow = true; SPOTL.shadow.mapSize.set(1536, 1536); scene.add(SPOTL, SPOTL.target);
const redL = new THREE.PointLight(0xff2a3d, 0, 5, 1.5); scene.add(redL);
// ---------- hero ----------
const HR = hero; ALL = [HR]; HR.root.scale.setScalar(1.25); HR.sz = 1.25; for (const s of ['L', 'R']) HR.arms[s].sho.position.z = HR.arms[s].s * 0.125;
const O = { jer: '#d81e30', sh: '#8e101e', shoe: '#ffffff', num: '67', hair: 'spikes' }; HR.armDepth = true; HR.torsoCol = O.jer; HR.shortsCol = O.sh; HR.shoeCol = O.shoe; HR.acc = null; HR.dress = (P, k, ol) => dressJersey(HR, O, P, k, ol);
const SHB = ballM(0.13); scene.add(SHB);
// ---------- choreography in beats ----------
const CH = [[-1, 8, 'CROSS', 1], [8, 12, 'CROSS', 0.5], [12, 16, 'DRIB', 0.5], [16, 20, 'CROSS', 0.5], [20, 24, 'AROUND', 1], [24, 28, 'FAST', 0.5], [28, 32, 'CROSS', 0.5], [32, 35, 'FREEZE', 1], [35, 36, 'LOAD', 1], [36, 99, 'FINAL', 1]];
const nod = u => Math.pow(Math.sin(Math.PI * u), 2);
const fall = s => { const a = 1.3; return (a * s + 0.5 * s * s) / (a + 0.5); };                       // pushed-down ball under gravity, s: 0..1 of the half-period
const bounceF = u => u < 0.5 ? 1 - fall(u / 0.5) : 1 - fall((1 - u) / 0.5);                              // 1 at the hand, 0 on the floor
const sqAt = u => 0.22 * Math.exp(-Math.abs(u - 0.5) * 30);
function moveState(t) { const kb = (t - T0) / BEAT; const seg = CH.find(s => kb >= s[0] && kb < s[1]) || CH[CH.length - 1]; const [k0, k1, mv, per] = seg; const lb = kb - k0, n = Math.floor(lb / per), u = (lb - n * per) / per, lt = lb * BEAT;
  const S = { mv, u, n };
  if (mv === 'IDLE') { S.pose = { ...STAND, head: 0.35 - 0.3 * prog(kb, 2, 3.6), lean: 0.03, py: -0.02 * nod((kb % 1)), L: [0, 0, 0.16], R: [0, 0, 0.16], aR: [0.1, 0.55, 0, -0.5], aL: [0.05, 0.25, 0, -0.2] }; S.ball = { hold: 'R' }; return S; }
  if (mv === 'DRIB' || mv === 'FAST') { const low = mv === 'FAST' ? 1.3 : 1; const hand = 1 - bounceF(u);
    S.pose = { lean: 0.22 * low, head: 0.22, py: -0.1 * low - 0.03 * nod(u), L: [0.32 * low, -0.62 * low, 0.32], R: [0.32 * low, -0.62 * low, 0.32], aR: [0.3, 0.32, 0.15, -0.05 + 0.3 * hand], aL: [0.2, 0.75, 0, -0.9] };
    S.ball = { drib: 'R', u }; return S; }
  if (mv === 'CROSS') { const ph = Math.sin(Math.PI * (n + u)); const A = n % 2 === 0 ? 'R' : 'L', B = A === 'R' ? 'L' : 'R';     // scissor: legs split most when the ball passes under, together on the beat
    const lg = sg => { const sw = 0.55 * ph * sg; return [sw, -0.45 - 0.55 * Math.max(0, sw / 0.55), 0.3]; };
    S.pose = { lean: 0.3, head: 0.18, py: -0.14 - 0.05 * Math.abs(ph), L: lg(1), R: lg(-1), ['a' + A]: [0.25, 0.42 - 0.15 * u, 0.15, 0.0], ['a' + B]: [0.25, 0.27 + 0.15 * u, 0.15, 0.0] };
    S.ball = { cross: [A, B], u }; return S; }
  if (mv === 'AROUND') { const a = 2 * Math.PI * u; S.pose = { lean: 0.15, head: 0.1, py: -0.08 - 0.03 * nod(u), L: [0.22, -0.45, 0.32], R: [0.22, -0.45, 0.32], aR: [0.3, 0.35 + 0.25 * Math.cos(a), 0.2, -0.45], aL: [0.3, 0.35 - 0.25 * Math.cos(a), 0.2, -0.45] }; S.ball = { around: a }; return S; }
  if (mv === 'FREEZE') { const k = n % 4, hit = 1 - Math.pow(1 - clamp(u / 0.18), 3);
    const P4 = [{ lean: -0.18, head: -0.2, py: -0.06, L: [0.3, -0.5, 0.3], R: [-0.1, -0.1, 0.3], aR: [0.1, 1.25, 0, 0.1], aL: [0.05, 0.75, 0, -1.5], b: 'L' },
      { lean: 0.05, head: -0.3, py: 0, L: [0.05, 0, 0.35], R: [0.05, 0, 0.35], aR: [0.2, 2.5, 0.5, 0], aL: [0.2, 2.5, 0.5, 0], b: 'M' },
      { lean: 0.45, head: 0.25, py: -0.24, L: [0.8, -1.4, 0.4], R: [0.8, -1.4, 0.4], aR: [0.3, 0.6, 0.1, 0.2], aL: [0.1, 1.0, 0, -0.8], b: 'R' },
      { lean: -0.05, head: -0.15, py: -0.04, L: [0.1, -0.15, 0.32], R: [0.1, -0.15, 0.32], aR: [0.1, 1.15, 0, 1.0], aL: [0.1, 1.15, 0, 1.0], b: 'R' }];
    S.pose = mixPose(P4[(k + 3) % 4], P4[k], hit); S.ball = P4[k].b === 'M' ? { mid: 1 } : { hold: P4[k].b }; return S; }
  if (mv === 'SPIN') { S.pose = { ...STAND, lean: -0.08, head: -0.25, py: -0.03 * nod(kb % 1), L: [0.1, -0.1, 0.18], R: [-0.05, 0, 0.2], aR: [0.05, 2.75, 0.05, 0], aL: [0.1, 1.05, 0, 0.9 + 0.15 * Math.sin(t * 3)] }; S.ball = { spin: 1 }; return S; }
  if (mv === 'LOAD') { const e = ease(u); S.pose = mixPose({ lean: 0.45, head: 0.25, py: -0.24, L: [0.8, -1.4, 0.4], R: [0.8, -1.4, 0.4], aR: [0.3, 0.6, 0.1, 0.2], aL: [0.1, 1.0, 0, -0.8] }, { lean: 0.15, head: 0.1, py: -0.1, L: [0.3, -0.6, 0.3], R: [0.3, -0.6, 0.3], aR: [0.2, 0.9, 0, 1.6], aL: [0.2, 0.6, 0, -0.6] }, e); S.ball = { hold: 'R', top: 1 }; return S; }
  // FINAL: slam, ball flies high, lands spinning on the finger
  const ft = t - SLAM, up = clamp((ft - 0.15) / 0.8); S.pose = mixPose({ lean: 0.35, head: 0.25, py: -0.2, L: [0.45, -0.8, 0.35], R: [0.45, -0.8, 0.35], aR: [0.4, 0.3, 0, 0.1], aL: [0.2, 0.7, 0, -0.6] }, { ...STAND, lean: -0.12, head: -0.4, py: 0, L: [0.12, -0.1, 0.3], R: [0, 0, 0.3], aR: [0.05, 2.75, 0.05, 0], aL: [0.1, 0.5, 0, -0.5] }, ease(up));
  S.ball = { final: ft }; return S; }
// ---------- ball ----------
const BR = 0.13; const _h = { L: new THREE.Vector3(), R: new THREE.Vector3() }, _p = new THREE.Vector3(); const BALLS = [];
const G = 9.8 * 1.25;
function placeAll(t) { const S = moveState(t); runAt(HR, 0, 0, S.pose, [0, 0, 1], 0); HR.root.updateMatrixWorld(true); HR.arms.L.hand.getWorldPosition(_h.L); HR.arms.R.hand.getWorldPosition(_h.R); HR.pelvis.getWorldPosition(_p);
  const hp = s => [_h[s].x, _h[s].y, _h[s].z], b = S.ball; let pos, behind = false, rot = t * 3, sq = 0;
  if (b.hold) { const h = hp(b.hold); pos = [h[0] + (h[0] - _p.x) * 0.25, h[1] + (b.top ? BR * 0.8 : -BR * 0.6), h[2] + 0.06]; }
  else if (b.mid) pos = [(_h.L.x + _h.R.x) / 2, (_h.L.y + _h.R.y) / 2 + 0.16, (_h.L.z + _h.R.z) / 2];
  else if (b.drib) { const h = hp(b.drib), f = bounceF(b.u); pos = [h[0] + 0.06 * Math.sign(h[0] - _p.x || 1), BR + (h[1] - BR * 1.15 - BR) * f, h[2] + 0.14]; rot = -t * 10; sq = sqAt(b.u); }
  else if (b.cross) { const A = hp(b.cross[0]), B = hp(b.cross[1]), u = b.u, f = bounceF(u); const hy = lerp(A[1], B[1], u) - BR * 1.15;
    pos = [lerp(A[0], B[0], u), BR + (hy - BR) * f, lerp(A[2], B[2], u) - 0.05 * Math.sin(Math.PI * u)]; rot = t * 10; sq = sqAt(u); }
  else if (b.around) { const a = b.around; pos = [_p.x + 0.38 * Math.cos(a), _p.y + 0.02, _p.z + 0.32 * Math.sin(a)]; behind = Math.sin(a) < -0.15; rot = t * 6; }
  else if (b.spin) { pos = [_h.R.x, _h.R.y + BR * 1.05, _h.R.z]; rot = t * 22; }
  else { const ft = b.final, h0 = hp('R'); const t1 = 0.13;
    if (ft < t1) { pos = [h0[0], lerp(1.25, BR, Math.pow(ft / t1, 1.5)), h0[2] + 0.1]; }
    else { const fy = 2.95, T2 = 0.8, dt = ft - t1; const v = (fy - BR + 0.5 * G * T2 * T2) / T2; const y = BR + v * dt - 0.5 * G * dt * dt; if (dt < T2) { pos = [lerp(h0[0], _h.R.x, dt / T2), y, h0[2] + 0.1]; sq = 0.25 * Math.exp(-dt * 40); } else pos = [_h.R.x, _h.R.y + BR * 1.05, _h.R.z]; }
    rot = t * (ft > 0.93 ? 22 : 8); }
  BALLS[0] = { pos, behind, rot, sq }; SHB.position.set(...pos); return S; }
// ---------- aura ----------
const beatEnv = (t, p = BEAT, k = 10) => { const f = (((t - T0) % p) + p) % p; return Math.exp(-f * k); };
function auraI(t) { if (t < DROP1 - 0.05) return 0.3 + 0.2 * prog(t, 1.9, 3.5); let a = 1.0; if (t >= SLAM - BEAT) a = 1.0 + 0.4 * prog(t, SLAM - BEAT, DROP2); if (t >= DROP2) a = 2.1;
  return a + 0.3 * beatEnv(t) + 1.0 * pulse(t, DROP1, 0.5) + 2.2 * pulse(t, DROP2, 0.8); }
// ---------- camera: continuous orbit ----------
const CK = [ // t, angle(deg), radius, camY, lookY, fov
  [0, 25, 12, 5, 1.5, 40], [3.4, 10, 5.2, 1.3, 0.8, 42], [3.62, 8, 4.8, 1.1, 0.8, 44], [5.3, -35, 5, 0.9, 0.75, 42], [5.5, -15, 4.8, 1.0, 0.75, 42], [7.05, 35, 5, 1.1, 0.75, 42], [8.76, -30, 5.2, 1.0, 0.75, 42], [10.48, 20, 3.7, 0.35, 0.55, 46], [12.19, -20, 3.8, 0.4, 0.55, 46], [12.5, -30, 5.3, 1.1, 0.8, 42], [13.9, 30, 5.2, 1.2, 0.85, 42], [15.2, 10, 4.2, 0.9, 0.95, 44], [15.62, 5, 4.0, 0.6, 1.0, 46], [16.4, -10, 5.4, 0.5, 1.8, 46], [17.4, -20, 6.4, 0.8, 1.3, 44]];
const CK_OLD = [
  [0, 25, 13, 5.5, 1.6, 40], [3.0, 12, 5.6, 1.6, 0.85, 42], [3.62, 10, 5.0, 1.2, 0.8, 44], [7.05, -38, 5.2, 0.9, 0.75, 42], [7.3, -10, 4.8, 1.0, 0.75, 42], [10.48, 40, 5.0, 1.2, 0.75, 42],
  [10.9, 25, 3.7, 0.35, 0.55, 46], [13.9, -20, 3.8, 0.35, 0.55, 46], [14.3, -30, 5.4, 1.1, 0.8, 42], [17.33, 35, 5.6, 1.5, 0.85, 42], [20.5, 8, 3.4, 1.3, 1.25, 42], [20.76, 5, 3.6, 0.6, 1.0, 46], [21.5, -15, 5.4, 0.5, 2.0, 46], [23.0, -25, 4.6, 0.9, 1.5, 44]];
const CAMT = [1, 2, 3, 4, 5].map(i => smoothTable(t => kf(CK, t, i), 8));
function CAMF(t) { const [ang, R, y, ly, fov0] = CAMT.map(a => tb(a, t)); const a = ang * Math.PI / 180; const hot = t >= DROP1;
  return { cp: [R * Math.sin(a), y, R * Math.cos(a)], look: [0, ly, 0], fov: fov0 - (hot ? 3 * beatEnv(t, BEAT * 4, 7) : 0) - 5 * pulse(t, DROP1, 0.4) - 6 * pulse(t, DROP2, 0.5) }; }
function setEnv(t) { const I = auraI(t); redL.position.set(0, 0.5, 0.6); redL.intensity = 2.5 * I; for (const [b, s] of BEACONS) b.visible = ((t * 0.8 + s) % 1) < 0.5; hemi.intensity = 0.45 + 0.25 * pulse(t, DROP2, 0.5); }
function events(t) { for (const d of [DROP1, DROP2]) if (t > d && t < d + 1.2) fx.push(['dust', 0, 0, 0, d, 1.3, '120,110,130']); if (t > DROP2 && t < DROP2 + 1) { fx.push(['burst', 0, 1.0, 0, DROP2, 120, '#ff3a4a', 1.6]); fx.push(['burst', 0, 2.2, 0, DROP2 + 0.05, 80, '#ffffff', 1.2]); } }
function UI(t) { if (CLEAN) return; const cy = TT ? 300 : 230; const a = win(t, 0.3, 2.15, 0.2); if (a > 0) { topShade(); cap('THE CITY SLEEPS.', a, cy, '#fff', 52); cap("HE DOESN'T.", a * prog(t, 1.0, 1.25), cy + 66, RED, 60); }
  for (const [t0, y, col, sz] of [[2.25, 400, '#ffffff', 150], [3.2, 560, RED, 160]]) { const tt = t - t0; if (tt < 0 || t > 4.25) continue; const al = Math.min(1, tt / 0.04) * (1 - prog(t, 4.0, 4.25)); const sc = 1 + 0.6 * Math.exp(-tt * 18);
    octx.save(); octx.globalAlpha = al; octx.translate(W / 2 + (rnd(Math.floor(t * 30)) - 0.5) * 14 * Math.exp(-tt * 10), y); octx.rotate(-0.06); octx.scale(sc, sc); octx.font = `900 ${sz}px Inter, sans-serif`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.letterSpacing = '6px';
    octx.lineJoin = 'round'; octx.lineWidth = 16; octx.strokeStyle = '#0a0c10'; octx.strokeText('HUSS', 0, 0); octx.shadowColor = col === RED ? 'rgba(255,42,61,.95)' : 'rgba(255,60,80,.8)'; octx.shadowBlur = 40; octx.fillStyle = col; octx.fillText('HUSS', 0, 0); octx.restore(); } }
const KX = window.EXTRA; window.EXTRA = (c, P, r, k, ol) => { if (c !== HR) return KX(c, P, r, k, ol); drawHair(O.hair, P, r, ol, 0); if (BALLS[0] && !BALLS[0].behind) drawBall(0); };
window.renderFrame = function (t) {
  frameBegin(t); fx = []; fx2 = []; reset(); placeAll(t); setEnv(t); events(t); const hot = t >= DROP1;
  render3D(CAMF(t), 0.004 + 0.05 * pulse(t, DROP1, 0.35) + 0.14 * pulse(t, DROP2, 0.6) + (hot ? 0.01 * beatEnv(t, BEAT, 12) : 0), 0.6);
  drawFx(t); drawAura(t, 0, HR); if (BALLS[0] && BALLS[0].behind) drawBall(0);
  HR.glowCol = 'rgba(255,42,61,0.95)'; HR.glowK = 0.5 + 0.6 * Math.min(1.5, auraI(t)); HR.eyes = t > DROP1 ? '#ffffff' : null; HR.eyeDir = 0;
  drawChars(t); drawFx2(t); vignette(0.55); UI(t);
  frameEnd(t, 0.5 * pulse(t, DROP1, 0.18) + 0.9 * pulse(t, DROP2, 0.25) + (hot ? 0.05 * beatEnv(t, BEAT * 4, 10) : 0)); overlay('#000', prog(t, 17.05, TEND));
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
const scrV = v => scrW(v.x, v.y, v.z);
function drawAura(t, i, c) { const I = auraI(t, i); if (I <= 0.01) return; const [r, g, b] = COLS[i];
  c.root.updateMatrixWorld(true); c.pelvis.getWorldPosition(_p); const pe = scrV(_p); c.neck.getWorldPosition(_p); const hd = scrV(_p); const ft = scrW(DX[i], 0, 0);
  const hgt = Math.max(40, ft.y - hd.y), cx = pe.x, k = hgt; { const by0 = (hd.y + ft.y) / 2; const dg = octx.createRadialGradient(cx, by0, k * 0.2, cx, by0, k * 1.1); dg.addColorStop(0, 'rgba(0,0,0,0.55)'); dg.addColorStop(1, 'rgba(0,0,0,0)'); octx.fillStyle = dg; octx.fillRect(cx - k * 1.1, by0 - k * 1.1, k * 2.2, k * 2.2); } octx.save(); octx.globalCompositeOperation = 'lighter';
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
    gr = octx.createLinearGradient(0, ft.y, 0, top); gr.addColorStop(0, `rgba(255,255,255,${0.75 * pa})`); gr.addColorStop(0.25, `rgba(${r},${g},${b},${0.7 * pa})`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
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
function drawBall(i) { const B = BALLS[i]; if (!B) return; const s = scrW(...B.pos), e = scrW(B.pos[0] + BR, B.pos[1], B.pos[2]); const R = Math.abs(e.x - s.x); if (R < 1) return; const ol = Math.max(2, R * 0.16);
  octx.save(); octx.translate(s.x, s.y + R * (B.sq || 0)); octx.scale(1 + 1.2 * (B.sq || 0), 1 - (B.sq || 0)); octx.fillStyle = "#121216"; octx.beginPath(); octx.arc(0, 0, R + ol, 0, 7); octx.fill();
  const gr = octx.createRadialGradient(-R * 0.35, -R * 0.35, R * 0.1, 0, 0, R); gr.addColorStop(0, '#ffb066'); gr.addColorStop(1, '#d4561a'); octx.fillStyle = gr; octx.beginPath(); octx.arc(0, 0, R, 0, 7); octx.fill();
  octx.save(); octx.beginPath(); octx.arc(0, 0, R, 0, 7); octx.clip(); octx.rotate(B.rot); octx.strokeStyle = '#2a140a'; octx.lineWidth = Math.max(1.5, R * 0.09);
  octx.beginPath(); octx.moveTo(-R, 0); octx.lineTo(R, 0); octx.stroke(); octx.beginPath(); octx.moveTo(0, -R); octx.lineTo(0, R); octx.stroke();
  for (const sg of [-1, 1]) { octx.beginPath(); octx.ellipse(sg * R * 1.05, 0, R * 0.62, R * 1.1, 0, 0, 7); octx.stroke(); } octx.restore();
  octx.fillStyle = 'rgba(255,255,255,.3)'; octx.beginPath(); octx.ellipse(-R * 0.35, -R * 0.4, R * 0.28, R * 0.16, -0.6, 0, 7); octx.fill(); octx.restore(); }

// ---------- outfits: basketball jersey + hair ----------
function dressJersey(c, O, P, k, ol) { const N = P.neck, Pv = P.pel; const dx = Pv.x - N.x, dy = Pv.y - N.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, nx = -uy, ny = ux; const at = (tt, o) => [N.x + ux * len * tt + nx * o, N.y + uy * len * tt + ny * o];
  octx.save(); octx.lineCap = 'round'; octx.lineJoin = 'round';
  // V-neck collar
  octx.strokeStyle = '#f4f4f8'; octx.lineWidth = 0.022 * k; octx.beginPath(); octx.moveTo(...at(0.0, -0.065 * k)); octx.lineTo(...at(0.2, 0)); octx.lineTo(...at(0.0, 0.065 * k)); octx.stroke();
  // armhole trims
  for (const sg of [-1, 1]) { octx.beginPath(); octx.moveTo(...at(0.02, sg * 0.11 * k)); octx.quadraticCurveTo(...at(0.22, sg * 0.1 * k), ...at(0.36, sg * 0.15 * k)); octx.stroke(); }
  // number
  const ang = Math.atan2(uy, ux) - Math.PI / 2, [cx, cy] = at(0.5, 0); octx.translate(cx, cy); octx.rotate(ang); octx.font = `900 ${Math.round((O.num.length > 1 ? 0.16 : 0.2) * k)}px Inter, sans-serif`; octx.textAlign = 'center'; octx.textBaseline = 'middle';
  octx.lineWidth = 0.03 * k; octx.strokeStyle = DARK; octx.strokeText(O.num, 0, 0); octx.fillStyle = '#ffffff'; octx.fillText(O.num, 0, 0); octx.restore(); }
const HAIRC = '#17141d';
function drawHair(style, P, r, ol, i) { const H0 = P.head, x = H0.x, y = H0.y, t = T_; octx.save(); octx.lineJoin = 'round'; octx.lineCap = 'round'; octx.strokeStyle = DARK; octx.lineWidth = ol * 2; octx.fillStyle = HAIRC;
  const cap = (lo = 0.28) => { octx.beginPath(); octx.arc(x, y, r + ol * 0.4, Math.PI + 0.35, -0.35); octx.quadraticCurveTo(x + r * 0.5, y - r * (lo + 0.1), x, y - r * lo); octx.quadraticCurveTo(x - r * 0.5, y - r * (lo + 0.1), x + (r + ol * 0.4) * Math.cos(Math.PI + 0.35), y + (r + ol * 0.4) * Math.sin(Math.PI + 0.35)); octx.closePath(); };
  const band = col => { octx.save(); octx.beginPath(); octx.arc(x, y, r, 0, 7); octx.clip(); octx.fillStyle = col; octx.fillRect(x - r, y - r * 0.42, r * 2, r * 0.2); octx.restore(); octx.beginPath(); octx.arc(x, y, r, 0, 7); octx.lineWidth = ol; octx.stroke(); };
  if (style === 'spikes') { const pts = []; const n = 9; for (let j = 0; j <= n; j++) { const a = Math.PI + 0.25 + (Math.PI - 0.5) * j / n; const rr = j % 2 ? r * 1.5 : r * 0.98; const a2 = a + (j % 2 ? 0.08 * Math.sin(t * 6) : 0); pts.push([x + Math.cos(a2) * rr, y + Math.sin(a2) * rr - (j % 2 ? r * 0.1 : 0)]); }
    octx.beginPath(); octx.moveTo(...pts[0]); for (const p of pts) octx.lineTo(...p); octx.lineTo(x + r * 0.7, y - r * 0.3); octx.quadraticCurveTo(x, y - r * 0.42, x - r * 0.7, y - r * 0.3); octx.closePath(); octx.stroke(); octx.fill(); band('#ff2a3d'); }
  else if (style === 'afro') { const blobs = []; for (let j = 0; j < 11; j++) { const a = Math.PI + 0.05 + (Math.PI - 0.1) * j / 10; blobs.push([x + Math.cos(a) * r * 1.02, y + Math.sin(a) * r * 1.0 - r * 0.15, r * (0.42 + 0.08 * rnd(j))]); } blobs.push([x, y - r * 0.95, r * 0.55], [x - r * 0.45, y - r * 0.85, r * 0.5], [x + r * 0.45, y - r * 0.85, r * 0.5]);
    for (const [bx, by, br] of blobs) { octx.beginPath(); octx.arc(bx, by, br, 0, 7); octx.stroke(); } for (const [bx, by, br] of blobs) { octx.beginPath(); octx.arc(bx, by, br, 0, 7); octx.fill(); } cap(0.3); octx.fill(); band('#2a8cff'); }
  else { for (const sg of [-1, 1]) for (let j = 0; j < 4; j++) { const a = (sg < 0 ? Math.PI : 0) - sg * (0.05 + 0.2 * j); const sx = x + Math.cos(a) * r * (1.02 + 0.05 * j), sy = y - Math.abs(Math.sin(a)) * r * 0.95; const L = r * (1.3 + 0.12 * (3 - j)), sw = Math.sin(t * 5 + j + sg) * r * 0.12;
      octx.lineWidth = r * 0.26 + ol * 2; octx.strokeStyle = DARK; octx.beginPath(); octx.moveTo(sx, sy); octx.quadraticCurveTo(sx + sg * r * 0.4, sy + L * 0.45, sx + sg * r * (0.35 + 0.08 * j) + sw, sy + L); octx.stroke();
      octx.lineWidth = r * 0.26; octx.strokeStyle = HAIRC; octx.stroke(); }
    octx.lineWidth = ol * 2; octx.strokeStyle = DARK; octx.beginPath(); octx.ellipse(x, y - r * 1.05, r * 0.5, r * 0.36, 0, 0, 7); octx.stroke(); octx.fill(); cap(0.3); octx.stroke(); octx.fill(); octx.fillStyle = '#a046ff'; octx.fillRect(x - r * 0.35, y - r * 0.82, r * 0.7, r * 0.12); }
  octx.restore(); }
