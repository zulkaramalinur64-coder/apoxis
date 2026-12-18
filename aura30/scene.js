// ================= AURA — three stickmen, one rhythm, three auras. Basketball freestyle on the 120 BPM grid. 30 s =================
renderer.toneMappingExposure = 1.1; camera.far = 200; camera.updateProjectionMatrix();
const DROP1 = 5.0, DROP2 = 23.0, BEAT = 0.5;
scene.background = new THREE.Color(0x040306); scene.fog = new THREE.FogExp2(0x05040a, 0.06);
// ---------- night court ----------
const courtT = TX(1024, 1024, (g, w, h) => { g.fillStyle = '#17161b'; g.fillRect(0, 0, w, h); speck(g, w, h, 60000, 0.22); cracks(g, w, h, 6, 'rgba(0,0,0,.4)');
  g.strokeStyle = 'rgba(230,230,240,.55)'; g.lineWidth = 7; g.beginPath(); g.arc(w / 2, h * 0.08, w * 0.42, 0, Math.PI); g.stroke(); g.strokeRect(w * 0.32, -10, w * 0.36, h * 0.38); g.beginPath(); g.arc(w / 2, h * 0.37, w * 0.18, 0, Math.PI); g.stroke(); }, [1, 1]);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), std(0xffffff, 0.5, 0.25, { map: courtT })); floor.rotation.x = -Math.PI / 2; floor.position.z = -2.5; floor.receiveShadow = true; scene.add(floor);
const fenceT = canvasTex(256, 256, (g, w, h) => { g.strokeStyle = 'rgba(160,160,175,.75)'; g.lineWidth = 3; for (let i = -8; i < 16; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 256, 256); g.stroke(); g.beginPath(); g.moveTo(i * 32 + 256, 0); g.lineTo(i * 32, 256); g.stroke(); } });
fenceT.wrapS = fenceT.wrapT = THREE.RepeatWrapping; fenceT.repeat.set(14, 3);
const fence = new THREE.Mesh(new THREE.PlaneGeometry(22, 5), new THREE.MeshStandardMaterial({ map: fenceT, transparent: true, roughness: 0.6, metalness: 0.6, color: 0x333340 })); fence.position.set(0, 2.5, -5.5); scene.add(fence);
for (let i = -5; i <= 5; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 5, 8), std(0x555560, 0.5, 0.8)); p.position.set(i * 2.2, 2.5, -5.5); scene.add(p); }
for (let i = 0; i < 14; i++) { const w = 2 + 3 * rnd(i), hh = 5 + 9 * rnd(i + 4); const b = new THREE.Mesh(new THREE.BoxGeometry(w, hh, 2), std(0x0c0c12, 0.9)); b.position.set(-16 + i * 2.6, hh / 2, -12 - 3 * rnd(i + 8)); scene.add(b);
  for (let k = 0; k < 6; k++) if (rnd(i * 9 + k) > 0.8) { const wd = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.35), EM(rnd(i + k) > 0.5 ? 0xffc070 : 0x9ab0ff, 0.5)); wd.position.set(b.position.x + (rnd(i * 3 + k) - 0.5) * (w - 0.6), 1.5 + rnd(i * 5 + k) * (hh - 2.5), b.position.z + 1.01); scene.add(wd); } }
{ const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.4, 10), std(0x333338, 0.5, 0.7)); pole.position.set(0, 1.7, -4.9); scene.add(pole);
  const bb = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.05, 0.06), new THREE.MeshStandardMaterial({ color: 0x99a0b0, transparent: true, opacity: 0.35, roughness: 0.2 })); bb.position.set(0, 3.5, -4.6); scene.add(bb);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.02, 8, 24), EM(0xff5a20, 1.2)); rim.rotation.x = Math.PI / 2; rim.position.set(0, 3.1, -4.3); scene.add(rim); pole.visible = bb.visible = rim.visible = false; }
// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0x7080a0, 0x0a0608, 0.35); scene.add(hemi);
const keyL = new THREE.DirectionalLight(0xdfe6ff, 0.7); keyL.position.set(1.5, 8, 6); keyL.castShadow = true; keyL.shadow.mapSize.set(2048, 2048); Object.assign(keyL.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 }); scene.add(keyL);
// ---------- dancers ----------
const DX = [-0.98, 0, 0.98];
const COLS = [[170, 70, 255], [255, 42, 61], [40, 150, 255]];             // purple, red (hero), blue
const LEFTC = makeChar(false), RIGHTC = makeChar(false); const DAN = [LEFTC, hero, RIGHTC]; ALL = DAN;
const coneTex = (() => { const cv = document.createElement('canvas'); cv.width = 4; cv.height = 256; const g = cv.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.4, 'rgba(255,255,255,.3)'); gr.addColorStop(1, 'rgba(255,255,255,.85)'); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); return new THREE.CanvasTexture(cv); })();
const SPOTS = [], CONES = [], FLOORL = [], SHB = [];
const OUTFIT = [{ jer: '#6a2ad0', sh: '#4a1a98', shoe: '#e8e8ee', num: '7', hair: 'locs' }, { jer: '#d81e30', sh: '#8e101e', shoe: '#ffffff', num: '1', hair: 'spikes' }, { jer: '#1d6ae0', sh: '#0f3f94', shoe: '#e8e8ee', num: '9', hair: 'afro' }];
DAN.forEach((c, i) => { c.root.scale.setScalar(1.25); c.sz = 1.25; for (const s of ['L', 'R']) c.arms[s].sho.position.z = c.arms[s].s * 0.125; const O = OUTFIT[i]; c.armDepth = true; c.torsoCol = O.jer; c.shortsCol = O.sh; c.shoeCol = O.shoe; c.acc = null;
  c.dress = (P, k, ol) => dressJersey(c, O, P, k, ol); const col = new THREE.Color(`rgb(${COLS[i].join(',')})`);
  const sp = new THREE.SpotLight(col, 0, 14, 0.32, 0.6, 1.3); sp.position.set(DX[i], 7, 0.4); sp.target.position.set(DX[i], 0, 0); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); scene.add(sp, sp.target); SPOTS.push(sp);
  const cm = new THREE.MeshBasicMaterial({ color: col, map: coneTex, alphaMap: coneTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 1.05, 6.5, 32, 1, true), cm); cone.position.set(DX[i], 3.25, 0); scene.add(cone); CONES.push(cone);
  const fl = new THREE.PointLight(col, 0, 3.2, 1.6); scene.add(fl); FLOORL.push(fl);
  const sb = ballM(0.115); scene.add(sb); SHB.push(sb); });
// ---------- choreography (shared with sfx.py) ----------
// [t0, t1, move, period]
const CH = [[0, 1.0, 'IDLE', 1], [1.0, 3.0, 'IGNITE', 0.5], [3.0, 5.0, 'DRIB', 0.5], [5.0, 9.0, 'CROSS', 0.5], [9.0, 11.0, 'AROUND', 0.5], [11.0, 13.0, 'FAST', 0.25],
  [13.0, 15.0, 'CROSS', 0.5], [15.0, 17.0, 'FREEZE', 0.5], [17.0, 19.0, 'CROSS', 0.5], [19.0, 21.0, 'SPIN', 2], [21.0, 22.0, 'DRIB', 0.25], [22.0, 22.78, 'FAST', 0.125],
  [22.78, 23.0, 'HOLDUP', 1], [23.0, 27.0, 'CROSS', 0.5], [27.0, 30.0, 'FINAL', 1]];
const segAt = t => CH.find(s => t >= s[0] && t < s[1]) || CH[CH.length - 1];
const nod = (u) => Math.pow(Math.sin(Math.PI * u), 2);
const WIDE = (py, k = 1) => ({ lean: 0.18 * k, head: 0.1, py, L: [0.32 * k, -0.62 * k, 0.32], R: [0.32 * k, -0.62 * k, 0.32] });
function moveState(t) {
  const [t0, t1, mv, per] = segAt(t); const lt = t - t0, n = Math.floor(lt / per), u = (lt - n * per) / per;
  const S = { hand: 'R', ball: null, behind: false };
  if (mv === 'IDLE' || mv === 'IGNITE') { const ig = mv === 'IGNITE';
    S.pose = { ...STAND, head: ig ? 0.05 - 0.12 * nod(u) : 0.4, py: -0.03 * nod(u) * (ig ? 1 : 0), lean: 0.04, L: [0, 0, 0.16], R: [0, 0, 0.16], aR: [0.1, 0.55, 0, -0.5], aL: [0.05, 0.25, 0, -0.2] }; S.ball = { hold: 'R', off: [0, 0.02, 0] }; return S; }
  if (mv === 'DRIB' || mv === 'FAST') { const low = mv === 'FAST' ? 1.25 : 1; const dip = Math.max(0, Math.cos(Math.PI * u));
    S.pose = { ...WIDE(-0.1 * low - 0.04 * nod(u), low), aR: [0.3, 0.32, 0.15, -0.05 + 0.25 * (1 - dip)], aL: [0.2, 0.75, 0, -0.9], head: 0.2 };
    S.ball = { drib: 'R', u }; return S; }
  if (mv === 'CROSS') { const A = n % 2 === 0 ? 'R' : 'L', B = A === 'R' ? 'L' : 'R'; const lead = A === 'R' ? 'L' : 'R';
    const sw = clamp((u - 0.75) / 0.25), lg = l => l === lead ? [0.75 - 1.1 * ease(sw), -1.0 + 0.6 * ease(sw), 0.3] : [-0.35 + 1.1 * ease(sw), -0.4 - 0.6 * ease(sw), 0.3];
    S.pose = { lean: 0.32, head: 0.15, py: -0.17 - 0.03 * nod(u), L: lg('L'), R: lg('R'), ['a' + A]: [0.25, 0.42 - 0.15 * u, 0.15, 0.0], ['a' + B]: [0.25, 0.27 + 0.15 * u, 0.15, 0.0] };
    S.ball = { cross: [A, B], u }; return S; }
  if (mv === 'AROUND') { const a = 2 * Math.PI * u;
    S.pose = { ...WIDE(-0.07 - 0.03 * nod(u), 0.7), aR: [0.3, 0.35 + 0.25 * Math.cos(a), 0.2, -0.45], aL: [0.3, 0.35 - 0.25 * Math.cos(a), 0.2, -0.45], head: 0.1 };
    S.ball = { around: a }; return S; }
  if (mv === 'SPIN') { const g = lt;
    S.pose = { ...STAND, lean: -0.08, head: -0.25, py: -0.03 * nod((lt % 0.5) / 0.5), L: [0.1, -0.1, 0.18], R: [-0.05, 0, 0.2], aR: [0.05, 2.75, 0.05, 0], aL: [0.1, 1.05, 0, 0.9 + 0.15 * Math.sin(g * 3)] };
    S.ball = { spin: true }; return S; }
  if (mv === 'HOLDUP') { S.pose = { ...STAND, lean: -0.1, head: -0.35, py: 0.03, L: [0, 0, 0.12], R: [0, 0, 0.12], aR: [0.1, 2.6, 0.3, 0], aL: [0.1, 2.6, 0.3, 0] }; S.ball = { mid: true, off: [0, 0.14, 0] }; return S; }
  if (mv === 'FREEZE') { const k = n % 4, hit = 1 - Math.pow(1 - clamp(u / 0.18), 3);
    const P4 = [{ lean: -0.18, head: -0.2, py: -0.06, L: [0.3, -0.5, 0.3], R: [-0.1, -0.1, 0.3], aR: [0.1, 1.25, 0, 0.1], aL: [0.05, 0.75, 0, -1.5], b: 'L' },
      { lean: 0.05, head: -0.3, py: 0, L: [0.05, 0, 0.35], R: [0.05, 0, 0.35], aR: [0.2, 2.5, 0.5, 0], aL: [0.2, 2.5, 0.5, 0], b: 'M' },
      { lean: 0.45, head: 0.25, py: -0.24, L: [0.8, -1.4, 0.4], R: [0.8, -1.4, 0.4], aR: [0.3, 0.6, 0.1, 0.2], aL: [0.1, 1.0, 0, -0.8], b: 'R' },
      { lean: -0.05, head: -0.15, py: -0.04, L: [0.1, -0.15, 0.32], R: [0.1, -0.15, 0.32], aR: [0.1, 1.15, 0, 1.0], aL: [0.1, 1.15, 0, 1.0], b: 'R' }];
    const prev = P4[(k + 3) % 4], cur = P4[k]; S.pose = mixPose(prev, cur, hit); S.ball = cur.b === 'M' ? { mid: true, off: [0, 0.14, 0] } : { hold: cur.b, off: [0, 0, 0] }; return S; }
  // FINAL: ball spinning on finger, other fist down, slow nod
  S.pose = { ...STAND, lean: -0.1, head: -0.18 + 0.06 * nod((lt % 1) / 1), py: -0.02, L: [0.12, -0.1, 0.3], R: [0, 0, 0.3], aR: [0.05, 2.75, 0.05, 0], aL: [0.1, 0.5, 0, -0.5] };
  S.ball = { spin: true }; return S;
}
// ---------- per-frame placement ----------
const BR = 0.115 * 1.25 / 1.25 * 1.15;   // ball radius (m)
const W3 = () => new THREE.Vector3(); const _h = { L: W3(), R: W3() }, _p = W3();
const BALLS = [];
function placeAll(t) { const S = moveState(t); BALLS.length = 0;
  DAN.forEach((c, i) => { runAt(c, DX[i], 0, S.pose, [0, 0, 1], 0); c.root.updateMatrixWorld(true); c.arms.L.hand.getWorldPosition(_h.L); c.arms.R.hand.getWorldPosition(_h.R); c.pelvis.getWorldPosition(_p);
    const hp = s => [_h[s].x, _h[s].y, _h[s].z], b = S.ball; let pos, behind = false, rot = t * 3;
    if (b.hold) { const h = hp(b.hold); pos = [h[0] + (h[0] - _p.x) * 0.25, h[1] - BR * 0.6, h[2] + 0.05]; }
    else if (b.mid) { pos = [(_h.L.x + _h.R.x) / 2, (_h.L.y + _h.R.y) / 2 + b.off[1], (_h.L.z + _h.R.z) / 2]; }
    else if (b.drib) { const h = hp(b.drib), q = Math.abs(1 - 2 * b.u); pos = [h[0] + 0.05 * Math.sign(h[0] - _p.x), BR + (h[1] - BR * 1.2 - BR) * Math.pow(q, 1.6), h[2] + 0.1]; rot = t * 9; }
    else if (b.cross) { const A = hp(b.cross[0]), B = hp(b.cross[1]), u = b.u, q = Math.abs(1 - 2 * u); const hy = lerp(A[1], B[1], u) - BR * 1.1;
      pos = [lerp(A[0], B[0], u), BR + (hy - BR) * Math.pow(q, 1.5), lerp(A[2], B[2], u) - 0.1 * Math.sin(Math.PI * u)]; rot = t * 10; }
    else if (b.around !== undefined) { const a = b.around; pos = [_p.x + 0.36 * Math.cos(a), _p.y + 0.02, _p.z + 0.3 * Math.sin(a)]; behind = Math.sin(a) < -0.15; rot = t * 6; }
    else if (b.spin) { pos = [_h.R.x, _h.R.y + BR * 1.05, _h.R.z]; rot = t * 22; }
    BALLS[i] = { pos, behind, rot }; SHB[i].position.set(...pos); });
}
// ---------- aura intensity ----------
const beatEnv = (t, p = 0.5, k = 10) => { const f = ((t % p) + p) % p; return Math.exp(-f * k); };
function auraI(t, i) { const ign = [1.0, 1.5, 2.0][i]; if (t < ign) return 0; let a = 0.55 + 0.25 * easeOut(prog(t, ign, ign + 0.4)) + 0.6 * pulse(t, ign, 0.3);
  if (t >= DROP1) a = 0.95; if (t >= 19 && t < 23) a = 0.6 + 0.6 * prog(t, 21, 22.78); if (t >= 22.78 && t < 23) a = 0.35; if (t >= DROP2) a = 1.45;
  const energetic = (t >= DROP1 && t < 19) || t >= DROP2; return a + (energetic ? 0.3 : 0.12) * beatEnv(t) + 0.9 * pulse(t, DROP1, 0.5) + 1.3 * pulse(t, DROP2, 0.7); }
// ---------- 2D aura + ball ----------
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
  // rising streaks + sparks
  octx.lineCap = 'round'; for (let j = 0; j < 10 + 10 * I; j++) { const p = (t * (1.6 + rnd(j + 40)) + rnd(j * 13 + i)) % 1; const x = cx + (rnd(j * 17 + i) - 0.5) * k * 0.9, y = ft.y - p * k * 1.6;
    octx.strokeStyle = `rgba(${Math.min(255, r + 120)},${Math.min(255, g + 120)},${Math.min(255, b + 120)},${(1 - p) * 0.8})`; octx.lineWidth = 2; octx.beginPath(); octx.moveTo(x, y); octx.lineTo(x, y + k * 0.08 * (0.5 + I)); octx.stroke(); }
  // lightning on beats when hot
  const lz = I > 0.9 ? beatEnv(t, 0.5, 14) : 0; if (lz > 0.15) { const kk = Math.floor(t * 2); octx.strokeStyle = `rgba(255,255,255,${lz})`; octx.shadowColor = `rgb(${r},${g},${b})`; octx.shadowBlur = 20; octx.lineWidth = 2.5;
    for (let m = 0; m < 2; m++) { let x = cx + (rnd(kk * 7 + m + i * 5) - 0.5) * k * 0.7, y = hd.y - k * 0.25; octx.beginPath(); octx.moveTo(x, y); for (let s = 0; s < 7; s++) { x += (rnd(kk * 31 + s * 3 + m + i) - 0.5) * k * 0.18; y += k * 0.12; octx.lineTo(x, y); } octx.stroke(); } }
  octx.restore(); }
function drawBall(i) { const B = BALLS[i]; if (!B) return; const s = scrW(...B.pos), e = scrW(B.pos[0] + BR, B.pos[1], B.pos[2]); const R = Math.abs(e.x - s.x); if (R < 1) return; const ol = Math.max(2, R * 0.16);
  octx.save(); octx.translate(s.x, s.y); octx.fillStyle = '#121216'; octx.beginPath(); octx.arc(0, 0, R + ol, 0, 7); octx.fill();
  const gr = octx.createRadialGradient(-R * 0.35, -R * 0.35, R * 0.1, 0, 0, R); gr.addColorStop(0, '#ffb066'); gr.addColorStop(1, '#d4561a'); octx.fillStyle = gr; octx.beginPath(); octx.arc(0, 0, R, 0, 7); octx.fill();
  octx.save(); octx.beginPath(); octx.arc(0, 0, R, 0, 7); octx.clip(); octx.rotate(B.rot); octx.strokeStyle = '#2a140a'; octx.lineWidth = Math.max(1.5, R * 0.09);
  octx.beginPath(); octx.moveTo(-R, 0); octx.lineTo(R, 0); octx.stroke(); octx.beginPath(); octx.moveTo(0, -R); octx.lineTo(0, R); octx.stroke();
  for (const sg of [-1, 1]) { octx.beginPath(); octx.ellipse(sg * R * 1.05, 0, R * 0.62, R * 1.1, 0, 0, 7); octx.stroke(); } octx.restore();
  octx.fillStyle = 'rgba(255,255,255,.3)'; octx.beginPath(); octx.ellipse(-R * 0.35, -R * 0.4, R * 0.28, R * 0.16, -0.6, 0, 7); octx.fill(); octx.restore(); }
const KX = window.EXTRA; window.EXTRA = (c, P, r, k, ol) => { const i = DAN.indexOf(c); if (i < 0) return KX(c, P, r, k, ol); drawHair(OUTFIT[i].hair, P, r, ol, i); if (BALLS[i] && !BALLS[i].behind) drawBall(i); };

// ---------- camera ----------
function CAMF(t) { let d = 7.9, y = 1.25, x = 0, ly = 0.78, fov = 42;
  d -= 0.9 * ease(prog(t, 0, 5)); if (t >= DROP1 && t < 19) { d = 7.4 - 0.4 * Math.sin((t - 5) * 0.45); x = 0.9 * Math.sin((t - 5) * 0.35); y = 1.1 + 0.3 * Math.sin((t - 5) * 0.6); }
  if (t >= 11 && t < 13) { d = 6.3; y = 0.55; ly = 0.55; }                  // low shot for the fast dribble
  if (t >= 19 && t < 23) { const u = ease(prog(t, 19, 22.78)); d = lerp(7.2, 3.6, u); y = lerp(1.4, 1.25, u); ly = lerp(0.8, 1.05, u); }
  if (t >= DROP2 && t < 27) { const a = (t - DROP2) * 0.15 - 0.3; d = 7.9; x = 7.9 * Math.sin(a); y = 0.55 + 0.25 * Math.sin((t - 23) * 1.1); ly = 0.75; }
  if (t >= 27) { const u = ease(prog(t, 27, 30)); d = lerp(7.7, 6.4, u); y = lerp(0.6, 0.5, u); ly = 0.95; }
  const z = Math.sqrt(Math.max(0.1, d * d - x * x)); fov -= 3.5 * ((t >= DROP1 && t < 19) || t >= DROP2 ? beatEnv(t, 2, 6) : 0) + 4 * pulse(t, DROP1, 0.4) + 5 * pulse(t, DROP2, 0.5);
  return { cp: [x, y, z], look: [0, ly, 0], fov }; }
// ---------- lights per frame ----------
function setEnv(t) { DAN.forEach((c, i) => { const I = auraI(t, i); SPOTS[i].intensity = 10 + 16 * Math.min(1.5, I); CONES[i].material.opacity = 0.012 + 0.018 * Math.min(1.5, I); FLOORL[i].position.set(DX[i], 0.35, 0.4); FLOORL[i].intensity = 6 * I; });
  hemi.intensity = 0.3 + 0.2 * pulse(t, DROP2, 0.5); }
// ---------- events / fx ----------
function events(t) { for (const d of [DROP1, DROP2]) if (t > d && t < d + 1) DAN.forEach((c, i) => fx.push(['dust', DX[i], 0, 0, d, 1.2, '120,110,130']));
  [1.0, 1.5, 2.0].forEach((d, i) => { if (t > d && t < d + 0.9) fx.push(['burst', DX[i], 0.9, 0, d, 40, `rgb(${COLS[i].join(',')})`, 0.7]); }); }
function UI(t) { if (CLEAN) return; const cy = TT ? 300 : 230; const a = win(t, 0.2, 4.6, 0.3); if (a > 0) { topShade(); cap('3 AURAS.', a, cy, '#fff', 54); cap('ONE RHYTHM.', a, cy + 66, RED, 60); } }
window.renderFrame = function (t) {
  frameBegin(t); fx = []; fx2 = []; reset(); placeAll(t); setEnv(t); events(t);
  render3D(CAMF(t), 0.004 + 0.05 * pulse(t, DROP1, 0.35) + 0.08 * pulse(t, DROP2, 0.5) + 0.012 * ((t >= DROP1 && t < 19) || t >= DROP2 ? beatEnv(t, 0.5, 12) : 0), 0.5);
  drawFx(t); DAN.forEach((c, i) => drawAura(t, i, c)); DAN.forEach((c, i) => { if (BALLS[i] && BALLS[i].behind) drawBall(i); });
  DAN.forEach((c, i) => { c.glowCol = `rgba(${COLS[i].join(',')},0.95)`; c.glowK = 0.6 + 0.8 * Math.min(1.5, auraI(t, i)); c.eyes = t > DROP1 ? '#ffffff' : null; c.eyeDir = 0; });
  drawChars(t); drawFx2(t);
  vignette(0.6); UI(t);
  frameEnd(t, 0.55 * pulse(t, DROP1, 0.18) + 0.7 * pulse(t, DROP2, 0.2) + 0.06 * ((t >= DROP1 && t < 19) || t >= DROP2 ? beatEnv(t, 2, 10) : 0)); overlay('#000', Math.max(prog(t, 29.0, 30.0), win(t, 22.78, 23.0, 0.02) * 0.85));
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
// ---------- outfits: basketball jersey + hair ----------
function dressJersey(c, O, P, k, ol) { const N = P.neck, Pv = P.pel; const dx = Pv.x - N.x, dy = Pv.y - N.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, nx = -uy, ny = ux; const at = (tt, o) => [N.x + ux * len * tt + nx * o, N.y + uy * len * tt + ny * o];
  octx.save(); octx.lineCap = 'round'; octx.lineJoin = 'round';
  // V-neck collar
  octx.strokeStyle = '#f4f4f8'; octx.lineWidth = 0.022 * k; octx.beginPath(); octx.moveTo(...at(0.0, -0.065 * k)); octx.lineTo(...at(0.2, 0)); octx.lineTo(...at(0.0, 0.065 * k)); octx.stroke();
  // armhole trims
  for (const sg of [-1, 1]) { octx.beginPath(); octx.moveTo(...at(0.02, sg * 0.11 * k)); octx.quadraticCurveTo(...at(0.22, sg * 0.1 * k), ...at(0.36, sg * 0.15 * k)); octx.stroke(); }
  // number
  const ang = Math.atan2(uy, ux) - Math.PI / 2, [cx, cy] = at(0.5, 0); octx.translate(cx, cy); octx.rotate(ang); octx.font = `900 ${Math.round(0.2 * k)}px Inter, sans-serif`; octx.textAlign = 'center'; octx.textBaseline = 'middle';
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
