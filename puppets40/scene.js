// ================= PUPPETS — a giant phone pulls everyone's strings. Two cut them, fall, learn to walk again. 40 s =================
renderer.toneMappingExposure = 1.15; const BLOOMK = 0.6;
camera.far = 400; camera.updateProjectionMatrix();
// ---------- notification pings (shared with sfx.py) ----------
const PINGS = [0.6, 1.6, 2.6, 3.4, 4.2];
for (let x = 5.0; x <= 12.51; x += 0.5) PINGS.push(+x.toFixed(2));
for (let x = 14; x <= 30; x += 1) PINGS.push(x);
PINGS.push(30.9, 31.5, 31.9, 32.2, 32.45, 32.62, 32.74);
for (let x = 33.5; x <= 39.6; x += 1) PINGS.push(x);
const lastPing = t => { let i = -1; for (let k = 0; k < PINGS.length; k++) if (PINGS[k] <= t) i = k; return i; };
const jerkEnv = dt => dt < 0 ? 0 : dt < 0.06 ? dt / 0.06 : Math.exp(-(dt - 0.06) / 0.26);
function jerkAt(t) { const i = lastPing(t); if (i < 0) return [0, 0]; let v = jerkEnv(t - PINGS[i]); if (i > 0) v = Math.max(v, jerkEnv(t - PINGS[i - 1])); return [v, i]; }
const FROZEN = t => t >= 30.8 && t < 33.0;
// ---------- sky ----------
const skyN = canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#03040a'); gr.addColorStop(0.5, '#0b1024'); gr.addColorStop(0.72, '#1a1838'); gr.addColorStop(1, '#07070c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.6})`; g.fillRect(Math.random() * w, Math.random() * h * 0.55, 1, 1); } });
const skyD = canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a0c1c'); gr.addColorStop(0.42, '#2a2a4a'); gr.addColorStop(0.6, '#a0587a'); gr.addColorStop(0.7, '#ff9a6a'); gr.addColorStop(0.76, '#ffd08a'); gr.addColorStop(1, '#2a1a1a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
scene.background = skyN; scene.fog = new THREE.FogExp2(0x0a0c18, 0.018);
// ---------- ground: plaza + street ----------
const tileT = TX(512, 512, (g, w, h) => { g.fillStyle = '#3a3c44'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = 52 + Math.random() * 14; g.fillStyle = `rgb(${v},${v},${v + 6})`; g.fillRect(x * 64 + 2, y * 64 + 2, 60, 60); } speck(g, w, h, 12000, 0.2); }, [60, 60]);
const asphT = TX(256, 1024, (g, w, h) => { g.fillStyle = '#2c2e34'; g.fillRect(0, 0, w, h); speck(g, w, h, 20000, 0.25); g.fillStyle = '#d8d2b8'; for (let y = 0; y < h; y += 128) g.fillRect(w / 2 - 5, y, 10, 64); g.fillRect(14, 0, 6, h); g.fillRect(w - 20, 0, 6, h); cracks(g, w, h, 8, 'rgba(0,0,0,.4)'); }, [1, 10]);
{ const gr = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), std(0xffffff, 0.85, 0, { map: tileT })); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; scene.add(gr);
  const st = new THREE.Mesh(new THREE.PlaneGeometry(10, 140), std(0xffffff, 0.75, 0, { map: asphT })); st.rotation.x = -Math.PI / 2; st.position.set(0, 0.01, 72); st.receiveShadow = true; scene.add(st); }
// buildings with windows
const winT = (seed, blue) => { const t = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#15171e'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) { const r = Math.random(); g.fillStyle = r < 0.12 ? '#ffcf8a' : r < 0.2 && blue ? '#7ab8ff' : '#0b0c10'; g.fillRect(12 + x * 40, 14 + y * 31, 26, 18); } }); return t; };
const WT = [winT(1, true), winT(2, false), winT(3, true)];
const bMats = WT.map(t => std(0xffffff, 0.85, 0.1, { map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.9 }));
function bld(x, z, w, d, h, i) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bMats[i % 3]); m.position.set(x, h / 2, z); m.receiveShadow = true; scene.add(m); const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.4, d + 0.4), std(0x0c0d12, 0.9)); top.position.set(x, h + 0.2, z); scene.add(top); }
{ let i = 0; for (let x = -40; x <= 40; x += 9) bld(x, -46 - 4 * rnd(x), 8, 8, 14 + 16 * rnd(x + 3), i++);
  for (const s of [-1, 1]) { for (let z = -40; z <= -2; z += 9) bld(s * (30 + 3 * rnd(z)), z, 8, 8, 12 + 14 * rnd(z * s + 9), i++); for (let z = 8; z <= 130; z += 9.5) bld(s * 11.5, z, 6, 9, 9 + 13 * rnd(z * s + 4), i++);
    bld(s * 18, 1, 14, 6, 12 + 6 * rnd(s + 40), i++); } }
// street lamps
const lampM = std(0x22242a, 0.5, 0.6), bulbM = EM(0xffc870, 3.2);
for (let z = 6; z <= 120; z += 12) for (const s of [-1, 1]) { const x = s * 6.0; cylBetween([x, 0, z], [x, 4.4, z], 0.07, 0.05, lampM); cylBetween([x, 4.4, z], [x - s * 0.8, 4.45, z], 0.04, 0.04, lampM); const b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), bulbM); b.position.set(x - s * 0.8, 4.3, z); scene.add(b); }
const lampL = [0, 1].map(() => { const l = new THREE.PointLight(0xffc070, 26, 18, 1.6); scene.add(l); return l; });
// ---------- THE PHONE ----------
const PZ = -12, PYc = 19;
const scrCv = document.createElement('canvas'); scrCv.width = 512; scrCv.height = 1024; const sg = scrCv.getContext('2d'); const scrTex = new THREE.CanvasTexture(scrCv); scrTex.colorSpace = THREE.SRGBColorSpace;
const PHN = new THREE.Group(); scene.add(PHN);
{ const body = new THREE.Mesh(new THREE.BoxGeometry(10, 20, 0.9), MET(0x101218, 0.35, 0.8)); PHN.add(body);
  const rim = new THREE.Mesh(new THREE.BoxGeometry(10.3, 20.3, 0.7), MET(0x5a5e6a, 0.25, 0.9)); PHN.add(rim);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(9.3, 19.2), new THREE.MeshBasicMaterial({ map: scrTex, toneMapped: false })); scr.position.z = 0.47; PHN.add(scr);
  for (const s of [-1, 1]) { const btn = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.2, 0.4), MET(0x5a5e6a, 0.3, 0.9)); btn.position.set(s * 5.2, 4 - (s > 0 ? 2 : 0), 0); PHN.add(btn); } }
const phoneLight = new THREE.SpotLight(0x9cc4ff, 1400, 90, 0.95, 0.6, 1.5); phoneLight.castShadow = true; phoneLight.shadow.mapSize.set(2048, 2048); phoneLight.shadow.bias = -0.0004; scene.add(phoneLight, phoneLight.target);
const glowL = new THREE.PointLight(0x6a9cff, 120, 40, 1.4); scene.add(glowL);
const NOTES = [['NEW LIKE', 'someone liked your post', '#ff4d6a'], ['3 NEW MESSAGES', 'tap to reply now', '#3ad07a'], ['YOU WERE MENTIONED', 'see what they said', '#4a8cff'], ['TRENDING NOW', 'everyone is watching', '#ff9a3a'],
  ['12 UNSEEN STORIES', 'don\'t fall behind', '#b05aff'], ['FLASH SALE -70%', 'ends in 5 minutes', '#ffcf3a'], ['NEW FOLLOWER', 'check who it is', '#3ac8e8'], ['LIVE NOW', 'join before it ends', '#ff3a4a'], ['DON\'T MISS THIS', 'only for you', '#ff6ad0'], ['STREAK ENDING', 'open the app', '#ff8a3a']];
function drawScreen(t) { const w = 512, h = 1024, g = sg; const i = lastPing(t), low = FROZEN(t);
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, low ? '#3a0610' : '#0d1440'); bg.addColorStop(1, low ? '#12020a' : '#2a0c3e'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = '#000'; g.beginPath(); g.roundRect(w / 2 - 70, 14, 140, 34, 17); g.fill();
  g.fillStyle = '#fff'; g.font = '700 30px Inter, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('9:41', 36, 32); g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(w - 86, 22, 46, 22); g.fillRect(w - 82, 26, 16, 14);
  if (low) { const p = 0.5 + 0.5 * Math.sin(t * 14); g.textAlign = 'center'; g.fillStyle = `rgba(255,42,61,${0.25 + 0.25 * p})`; g.beginPath(); g.arc(w / 2, 420, 170 + 14 * p, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = '900 92px Inter, sans-serif'; g.fillText('COME', w / 2, 380); g.fillText('BACK', w / 2, 480); g.font = '700 32px Inter, sans-serif'; g.fillStyle = '#ffb0b8'; g.fillText('you\'re missing out', w / 2, 660);
    g.fillStyle = '#ff2a3d'; g.beginPath(); g.roundRect(w / 2 - 150, 760, 300, 90, 45); g.fill(); g.fillStyle = '#fff'; g.font = '900 40px Inter, sans-serif'; g.fillText('OPEN', w / 2, 806); }
  else { g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '200 150px Inter, sans-serif'; g.fillText('9:41', w / 2, 210);
    for (let k = 0; k < 5; k++) { const j = i - k; if (j < 0) break; const e = PINGS[j], sl = easeOut(prog(t, e, e + 0.16)); const y = 330 + k * 128 - (k === 0 ? (1 - sl) * 128 : 0); const a = (k === 0 ? sl : 1) * (1 - k * 0.16); const N = NOTES[j % NOTES.length];
      g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(236,238,246,.94)'; g.beginPath(); g.roundRect(26, y, w - 52, 112, 26); g.fill(); g.fillStyle = N[2]; g.beginPath(); g.roundRect(46, y + 24, 64, 64, 16); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(78, y + 56, 14, 0, 7); g.fill(); g.textAlign = 'left'; g.fillStyle = '#111'; g.font = '800 30px Inter, sans-serif'; g.fillText(N[0], 130, y + 42); g.fillStyle = '#555'; g.font = '500 24px Inter, sans-serif'; g.fillText(N[1], 130, y + 80); g.restore(); } }
  const n = Math.max(0, i + 1) * 7 + 3; const bump = 1 + 0.25 * jerkEnv(t - (PINGS[Math.max(0, i)] || -9)); g.save(); g.translate(w - 64, 92); g.scale(bump, bump); g.fillStyle = '#ff2a3d'; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '900 30px Inter, sans-serif'; g.textAlign = 'center'; g.fillText(n > 99 ? '99+' : String(n), 0, 2); g.restore();
  g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.roundRect(w / 2 - 80, h - 30, 160, 8, 4); g.fill();
  scrTex.needsUpdate = true; }
const _pv = new THREE.Vector3();
function phoneAt(t) { const [j] = jerkAt(t); PHN.position.set(0.2 * Math.sin(t * 0.7), PYc + 0.35 * Math.sin(t * 1.1) + 0.25 * j, PZ); PHN.rotation.set(0.3 + 0.03 * j, 0.05 * Math.sin(t * 0.5), 0.02 * Math.sin(t * 0.8) + 0.02 * j * Math.sin(t * 40)); PHN.updateMatrixWorld(true);
  const fr = PHN.localToWorld(_pv.set(0, -2, 6)); phoneLight.position.copy(fr); phoneLight.target.position.set(0, 0, -8); phoneLight.intensity = (FROZEN(t) ? 900 : 1200) + 1400 * j; phoneLight.color.setHex(FROZEN(t) ? 0xff6070 : 0x9cc4ff);
  const g2 = PHN.localToWorld(_pv.set(0, 0, 3)); glowL.position.copy(g2); glowL.color.setHex(FROZEN(t) ? 0xff4050 : 0x6a9cff); glowL.intensity = 120 + 200 * j; }
const anchorW = ax => { PHN.localToWorld(_pv.set(ax, -10.05, 0.1)); return [_pv.x, _pv.y, _pv.z]; };
// ---------- characters ----------
const YOU = hero; const BRO = makeChar(false); BRO.glowCol = 'rgba(255,255,255,0.35)'; setBulk(BRO, 0.09);
const Y0 = [-0.8, 0, -3.4], B0 = [0.8, 0, -3.4];
const CROWD = []; { let n = 0; for (let r = 0; r < 10; r++) for (let q = 0; q < 15; q++) { const x = (q - 7) * 1.45 + (rnd(n + 3) - 0.5) * 0.5 + (r % 2) * 0.35, z = -4.9 - r * 1.55 + (rnd(n + 5) - 0.5) * 0.4; const c = makeChar(false); setBulk(c, 0.05 + 0.05 * rnd(n + 7)); c.x = x; c.z = z; c.dl = 0.05 * rnd(n + 11) + Math.abs(x) * 0.006 + r * 0.008; c.ph = rnd(n + 13) * 6; c.n = n; c.ax = clamp(x * 0.32, -4.4, 4.4); CROWD.push(c); n++; } }
ALL = [YOU, BRO, ...CROWD];
const DANGLE = { lean: 0.02, head: 0.38, py: 0, L: [0.02, -0.05, 0.08], R: [-0.02, -0.04, 0.08], aL: [0.12, 0.14, 0.25, 0], aR: [0.12, 0.14, 0.25, 0] };
const JERKS = [
  { lean: -0.1, head: -0.35, L: [0.05, -0.1, 0.1], R: [0, -0.1, 0.1], aL: [0.3, 2.4, 0.3, 0], aR: [0.3, 2.4, 0.3, 0] },
  { lean: -0.05, head: -0.25, L: [0.05, -0.05, 0.1], R: [0.95, -1.3, 0.08], aL: [0.25, 2.5, 0.2, 0], aR: [0.1, 0.3, 0.3, 0] },
  { lean: -0.05, head: -0.25, L: [0.95, -1.3, 0.08], R: [0.05, -0.05, 0.1], aL: [0.1, 0.3, 0.3, 0], aR: [0.25, 2.5, 0.2, 0] },
  { lean: -0.2, head: -0.55, L: [0.1, -0.2, 0.14], R: [-0.05, -0.15, 0.14], aL: [0.1, 1.55, 0.2, 0], aR: [0.1, 1.55, 0.2, 0] }];
function puppetPose(c, t, delay, seed, amp = 1) { const [j, i] = jerkAt(t - delay); const base = { ...DANGLE, lean: DANGLE.lean + 0.03 * Math.sin(t * 2 + seed), head: DANGLE.head + 0.05 * Math.sin(t * 1.3 + seed) }; const J = JERKS[(i + seed) % 4];
  return [mixPose(base, J, clamp(j * amp)), j * amp]; }
function setStrings(c, list) { c.str = list; }   // [[anchorWorld, attach ('head'|'hL'|'hR'), cutTime|null, tension]]
const stdStrings = (c, ax, j, cut = [null, null, null]) => [[anchorW(ax), 'head', cut[0], j], [anchorW(ax - 0.35), 'hL', cut[1], j], [anchorW(ax + 0.35), 'hR', cut[2], j]];
function placeCrowd(t) { const frz = FROZEN(t);
  for (const c of CROWD) { let pose, j = 0; const sd = (c.n * 7) % 4;
    if (frz) { pose = { ...DANGLE, head: -0.08 + 0.02 * Math.sin(t * 3 + c.ph), lean: 0.12, aL: [0.12, 0.2, 0.2, 0], aR: [0.12, 0.2, 0.2, 0] }; }
    else [pose, j] = puppetPose(c, t, c.dl, sd);
    runAt(c, c.x, c.z, pose, [0, 0, 1], 0.08 * j); c.grey = 1; c.glowCol = 'rgba(0,0,0,0)'; const st = stdStrings(c, c.ax, frz ? 0.6 : j); setStrings(c, [st[0], st[1 + (c.n % 2)]]); c.strA = 0.55; } }
// ----- heroes -----
const SNAP_Y = 13.3, SNAP_B = 13.7;
const GRAB = { lean: -0.12, head: -0.5, L: [0.1, -0.15, 0.14], R: [-0.05, -0.1, 0.14], aL: [0.3, 2.75, 0.6, 0], aR: [0.3, 2.75, 0.6, 0] };
const YANK = { lean: 0.3, head: 0.15, py: -0.05, L: [0.25, -0.35, 0.14], R: [-0.1, -0.3, 0.14], aL: [0.7, 0.55, 0.4, 0], aR: [0.7, 0.55, 0.4, 0] };
const SWAT = { aR: [0.5, 1.9, 0.2, 0] }, SWATL = { aL: [0.5, 1.9, 0.2, 0] };
// z progress after the fall
function zOf(t) { const K = [[16.0, -3.4], [18.2, -3.4], [19.2, -3.0], [20.7, -3.0], [24.0, -1.2], [30.8, 8.3], [33.3, 8.3], [40, 18.0]]; if (t <= K[0][0]) return -3.4; return kf(K, t); }
const wobK = t => t < 24 ? 1 : lerp(1, 0, prog(t, 24, 29));
const walking = (t, who) => (t > 18.2 && t < 30.8 && !(who === YOU && t > 19.2 && t < 20.7) && !(t > 19.2 && t < 20.7)) || t > 33.3;
function heroState(c, t) { const isY = c === YOU, X = isY ? -0.8 : 0.8, snap = isY ? SNAP_Y : SNAP_B, z = zOf(t), seed = isY ? 1 : 2;
  const p = [X, 0, z]; let pose = STAND, fw = [0, 0, 1], lie = false, j = 0;
  if (t < snap - 0.7) { [pose, j] = puppetPose(c, t, isY ? 0.02 : 0.04, seed, isY ? (t > 9.8 ? 0.35 : 1) : (t > 10.8 ? 0.4 : 1));
    if (isY && t > 10.0) pose = mixPose(pose, { ...pose, head: -0.65, lean: -0.08 }, prog(t, 10.0, 10.6));
    if (!isY && t > 10.8) { pose = mixPose(pose, { ...pose, head: -0.55 }, prog(t, 10.8, 11.4)); fw = nrm3(lerp3([0, 0, 1], [-0.6, 0, 1], prog(t, 11.6, 12.0) * (1 - prog(t, 12.2, 12.5)))); } }
  else if (t < snap) pose = mixPose(mixPose(DANGLE, { ...DANGLE, head: -0.6 }, 1), GRAB, ease(prog(t, snap - 0.7, snap - 0.35)));
  else if (t < snap + 0.6) pose = mixPose(GRAB, YANK, easeOut(prog(t, snap, snap + 0.16)));
  else if (t < snap + 1.05) pose = mixPose(YANK, { ...KNEEL, head: 0.5 }, ease(prog(t, snap + 0.6, snap + 1.05)));
  else if (t < 16.0) lie = true;
  else if (t < 16.7) pose = { ...KNEEL, head: 0.4 + 0.05 * Math.sin(t * 3), lean: 0.55 };
  else if (t < 18.2) pose = mixPose(KNEEL, BALANCE(t * 1.3 + seed), ease(prog(t, 16.7, 17.6)));
  else if (t < 30.8 || t > 33.3) {
    const ph = (z + 3.4) / 0.62 * Math.PI + (isY ? 0 : 1.5); const g = gaitPose(ph, false); const wk = wobK(t);
    pose = mixPose(g, { ...g, aL: [0.2, 1.4 + 0.25 * Math.sin(t * 3 + seed), 0.2, 0], aR: [0.2, 1.4 - 0.25 * Math.sin(t * 3 + seed), 0.2, 0], roll: 0.12 * Math.sin(t * 4.5 + seed), lean: 0.12 + 0.08 * Math.sin(t * 2.3), head: 0.25 }, wk);
    if (t > 33.3) { pose.head = -0.05; }
    // fall again (YOU) and help (BRO)
    if (t > 19.2 && t < 20.7) { if (isY) pose = t < 20.1 ? mixPose(BALANCE(t), { ...KNEEL, head: 0.5 }, easeOut(prog(t, 19.2, 19.45))) : mixPose({ ...KNEEL, head: 0.5 }, BALANCE(t), ease(prog(t, 20.1, 20.7)));
      else { pose = mixPose(BALANCE(t), { ...REACH_OUT, aR: [1.2, 0.3, 0.2, 0], aL: [0.3, 0.6, 0.3, 0], lean: 0.35, head: 0.35 }, ease(prog(t, 19.4, 19.8)) * (1 - prog(t, 20.3, 20.7))); fw = nrm3([-0.8, 0, 0.6]); } }
    // swats
    if (isY && t > 26.45 && t < 27.2) pose = mixPose(pose, { ...pose, ...SWAT, head: -0.3 }, win(t, 26.45, 27.2, 0.12));
    if (!isY && t > 28.45 && t < 29.2) pose = mixPose(pose, { ...pose, ...SWATL, head: -0.3 }, win(t, 28.45, 29.2, 0.12));
  } else { // low point: stand, YOU reaches for a string
    pose = { ...STAND, head: -0.35 + 0.05 * Math.sin(t * 2) };
    if (isY) { const u = ease(prog(t, 31.5, 32.75)); pose = mixPose(pose, { ...pose, aR: [0.35, 2.35, 0.25, 0], head: -0.6, lean: -0.05 }, u); if (t > 32.9) pose = mixPose(pose, { ...STAND, aR: [0.3, 0.3, 0.3, 0], head: -0.1 }, prog(t, 32.9, 33.1)); }
    else { fw = nrm3(lerp3([0, 0, 1], [-1, 0, 0.3], ease(prog(t, 31.8, 32.4)))); pose.head = 0.05; } }
  return { p, pose, fw, lie, j, X, z, snap }; }
const nrm3 = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
function placeHeroes(t) { for (const c of [YOU, BRO]) { const isY = c === YOU, S = heroState(c, t); c.tag = isY ? 'YOU' : 'BRO'; c.tagCol = isY ? RED : '#fff'; c.tagA = 1 - prog(t, 37.8, 38.3);
    if (S.lie) { pelAt(c, [S.X, 0.14, S.z + 0.15], LIE, [0, -1, 0], [isY ? -1 : 1, 0, 0.25]); } else runAt(c, S.p[0], S.p[2], S.pose, S.fw, t < S.snap - 0.7 ? 0.08 * S.j : 0);
    c.grey = 1 - prog(t, S.snap, S.snap + 0.5); if (!isY) c.glowCol = 'rgba(255,255,255,0.35)'; if (isY) c.glowK = t > 33 ? 0.75 : 0.4;
    if (t < S.snap + 0.8) { const j = t < S.snap - 0.7 ? S.j : 1; setStrings(c, stdStrings(c, isY ? -0.5 : 0.5, j, [S.snap, S.snap, S.snap])); } else c.str = null;
    if (t > S.snap - 0.05 && t < S.snap + 0.1 && !c._b) { } } }
// ---------- strings (2D, drawn with each stickman so depth order stays right) ----------
const KX2 = window.EXTRA;
function strLine(a, b, ten, col, w) { const dx = a.x - b.x, dy = a.y - b.y, L = Math.hypot(dx, dy); const sag = (1 - clamp(ten)) * 0.06 * L; octx.moveTo(b.x, b.y); octx.quadraticCurveTo((a.x + b.x) / 2 + sag * 0.3, (a.y + b.y) / 2 + sag, a.x, a.y); }
window.EXTRA = (c, P, r, k, ol) => { KX2(c, P, r, k, ol); if (!c.str) return; const t = T_; octx.save(); octx.lineCap = 'round';
  const w = clamp(0.009 * k, 0.9, 2.6) * (c.strA ? 0.8 : 1.15); const hot = c.str[0][3]; octx.globalAlpha = c.strA || 1;
  for (const [aw, att, cut, ten] of c.str) { const a = scrW(...aw); if (a.z > 1) continue; let b = att === 'head' ? { x: P.head.x, y: P.head.y - r } : P[att];
    let alpha = 0.5 + 0.4 * clamp(hot), col = `rgba(${Math.round(lerp(210, 160, clamp(hot)))},${Math.round(lerp(220, 205, clamp(hot)))},255,`;
    if (cut != null && t >= cut) { const u = easeOut(prog(t, cut, cut + 0.65)); b = { x: lerp(b.x, a.x, u) + Math.sin(t * 40 + aw[0]) * 10 * (1 - u), y: lerp(b.y, a.y, u) }; alpha *= 1 - prog(t, cut + 0.45, cut + 0.75); col = 'rgba(255,120,130,'; }
    octx.beginPath(); strLine(a, b, ten, col, w); octx.strokeStyle = col + alpha + ')'; octx.lineWidth = w; octx.stroke();
    if (att !== 'head' && (cut == null || t < cut)) { octx.fillStyle = col + (alpha * 0.9) + ')'; octx.beginPath(); octx.arc(b.x, b.y, w * 1.6, 0, 7); octx.fill(); } }
  octx.restore(); };
// free strings: attacks at 26/28 and the temptation at the low point
const _hw = new THREE.Vector3();
function headW(c) { c.root.updateMatrixWorld(true); c.neck.getWorldPosition(_hw); return [_hw.x, _hw.y + 0.3, _hw.z]; }
function handW(c, s) { c.root.updateMatrixWorld(true); c.arms[s].hand.getWorldPosition(_hw); return [_hw.x, _hw.y, _hw.z]; }
function glowString(a3, b3, alpha, col = '150,200,255', w = 3.2) { const a = scrW(...a3), b = scrW(...b3); if (a.z > 1 || b.z > 1 || alpha <= 0) return; octx.save(); octx.globalAlpha = alpha; octx.lineCap = 'round'; octx.shadowColor = `rgba(${col},1)`; octx.shadowBlur = 14;
  octx.strokeStyle = `rgba(${col},.95)`; octx.lineWidth = w; octx.beginPath(); octx.moveTo(a.x, a.y); octx.lineTo(b.x, b.y); octx.stroke(); octx.fillStyle = '#fff'; octx.beginPath(); octx.arc(b.x, b.y, w * 1.4, 0, 7); octx.fill(); octx.restore(); }
function freeStrings(t) {
  for (const [c, t0, sw] of [[YOU, 26.0, 26.6], [BRO, 28.0, 28.6]]) { if (t < t0 || t > sw + 0.9) continue; const an = anchorW(c === YOU ? -0.5 : 0.5), hd = headW(c);
    const tgt = [hd[0] + (c === YOU ? 0.25 : -0.25), hd[1] + 0.05, hd[2]]; let tip, a = 1;
    if (t < sw) tip = lerp3(an, tgt, easeOut(prog(t, t0, sw)));
    else { const u = easeOut(prog(t, sw, sw + 0.7)); const off = [(c === YOU ? 1 : -1) * 2.5 * Math.sin(u * 3), 1.5 * u, 0]; tip = lerp3([tgt[0] + off[0], tgt[1] + off[1], tgt[2]], an, u); a = 1 - prog(t, sw + 0.5, sw + 0.9); }
    glowString(an, tip, a); }
  if (t > 30.8 && t < 33.6) { const hy = YOU.root.position, d = easeOut(prog(t, 30.8, 31.9)), up = t > 33.0 ? easeOut(prog(t, 33.0, 33.45)) : 0;
    const tips = [[0.45, 0.12], [-0.35, -0.3], [1.2, 0.2], [-1.0, 0.35], [0.6, -0.5], [1.75, -0.2]];
    tips.forEach(([dx, dz], i) => { const pa = anchorW(-2 + i * 0.8); const ty = lerp(9, i === 0 ? 1.5 : 0.85 + 0.45 * rnd(i), d) + 0.08 * Math.sin(t * 3 + i) + up * 9; const tip = [hy.x + dx, ty, hy.z + dz + (i === 0 ? 0.1 : 0)]; const an = [lerp(tip[0], pa[0], 0.25), 16, lerp(tip[2], pa[2], 0.25)];
      glowString(an, tip, (1 - prog(t, 33.15, 33.5)) * (i === 0 ? 1 : 0.8), up > 0 ? '255,110,120' : '150,200,255', i === 0 ? 3.6 : 2.6); }); } }
// ---------- cameras ----------
const C_ = (cp, look, fov = 52) => ({ cp, look, fov });
function WORLD(t) { const yz = zOf(t), m = [0, 0, yz];
  if (t < 2.6) { const u = ease(prog(t, 0, 2.6)); return C_(lerp3([0.6, 1.3, 6.5], [0.8, 2.0, 7.5], u), lerp3([0, 1.5, -6], [0, 13, -12], u), 56); }
  if (t < 5.0) { const u = prog(t, 2.6, 5); return C_(lerp3([11, 4.5, 10], [9, 5.2, 8.5], u), [0, 7.5, -10], 58); }
  if (t < 8.3) { const u = ease(prog(t, 5, 8.3)); return C_([0, 2.4, lerp(8, 5, u)], [0, lerp(4.5, 5.5, u), -10], 56); }
  if (t < 12.6) { const u = prog(t, 8.3, 12.6); return C_([0.3, 1.55, lerp(1.6, 0.9, u)], [0, lerp(1.45, 2.4, ease(prog(t, 9.9, 11.0))), -3.4], 50); }
  if (t < 16.0) { const lk = lerp(2.2, 0.6, ease(prog(t, 14.0, 14.6))); return C_([1.0, lerp(1.15, 1.5, prog(t, 14, 14.6)), lerp(1.5, 1.9, prog(t, 12.6, 16))], [-0.05, lk, -3.4], 58); }
  if (t < 24.0) return C_([3.2, 1.25, yz + 3.4], [-0.3, 0.8, yz - 0.4], 50);
  if (t < 30.8) return C_([0.1, 1.9, yz + 6.6], [0, 2.9, yz - 8], 56);
  if (t < 33.0) return C_([0, 1.2, yz + 5.2 - 0.7 * prog(t, 30.8, 33)], [-0.1, 2.2, yz - 3], 56);
  const I = C_([0.4, 1.3, yz + 4.8], [0, 3.2, yz - 10], 54);
  if (t < 36.6) return I; return mixCam(I, C_([2.2, 5.2, yz + 9.5], [0, 6, -12], 56), ease(prog(t, 36.6, 40)));
}
// ---------- environment ----------
const hemi = new THREE.HemisphereLight(0x7080b0, 0x14121a, 0.55); scene.add(hemi);
const moon = new THREE.DirectionalLight(0x8aa0ff, 0.5); moon.position.set(-30, 40, 30); scene.add(moon);
const dawnL = new THREE.DirectionalLight(0xffb070, 0); dawnL.position.set(10, 12, 80); dawnL.target.position.set(0, 0, 0); scene.add(dawnL, dawnL.target);
function setEnv(t) { const dawn = t >= 33.0, u = ease(prog(t, 33, 37));
  scene.background = dawn ? skyD : skyN; scene.fog.color.setHex(dawn ? 0x2a2030 : 0x0a0c18); scene.fog.density = dawn ? 0.012 : 0.018;
  hemi.intensity = 0.55 + 0.4 * u; hemi.color.setHex(dawn ? 0xffc8a0 : 0x7080b0); dawnL.intensity = 2.2 * u;
  const z = zOf(t); lampL.forEach((l, i) => { const zz = Math.max(6, Math.round(z / 12) * 12 + (i ? 12 : 0)); l.position.set(i ? 5.2 : -5.2, 4.0, zz); }); }
// ---------- UI ----------
const CAPS = [[0.3, 4.8, 'THEY THINK THEY\'RE FREE.', '#fff'], [5.2, 8.1, 'EVERY PING PULLS A STRING.', '#fff'], [8.4, 12.4, 'UNTIL TWO OF THEM LOOKED UP.', '#fff'], [12.7, 15.7, 'THEY CUT THE STRINGS.', RED],
  [16.0, 19.7, 'AND HAD TO LEARN TO WALK AGAIN.', '#fff'], [20.0, 23.8, 'THE CROWD DIDN\'T EVEN NOTICE.', '#c8ccd4'], [24.1, 27.6, 'THE PHONE KEPT PULLING.', '#fff'], [27.9, 30.6, 'THEY KEPT WALKING.', '#fff'],
  [30.9, 32.8, 'ONE TAP... AND THEY\'RE BACK.', '#fff'], [33.2, 35.9, 'NOW THEY WALK ON THEIR OWN.', '#fff']];
const DAYS = [[16.2, 19.7, 'DAY 1'], [20.0, 23.8, 'DAY 9'], [24.1, 30.6, 'DAY 40']];
function UI(t) { if (CLEAN) return; topShade(); const cy = TT ? 300 : 230; for (const [a, b, s, col] of CAPS) cap(s, win(t, a, b), cy, col, s.length > 26 ? 48 : 56);
  for (const [a, b, s] of DAYS) pill(s, cy + 100, RED, win(t, a, b), 0.8, 40);
  const a = prog(t, 36.2, 36.7); if (a > 0) { const sc = lerp(1.3, 1, easeOut(a)); octx.save(); octx.translate(W / 2, cy + 40); octx.scale(sc, sc); text('CUT THE STRINGS.', 0, 0, 76, 900, RED, 2, a, 'center', REDA(.9)); octx.restore(); } }
// snap sparks + fall dust
function events(t) { for (const [c, s] of [[YOU, SNAP_Y], [BRO, SNAP_B]]) { if (t > s && t < s + 1) { const h = headW(c); fx.push(['burst', h[0], h[1] + 0.5, h[2], s, 40, '#ff4a5a', 1.2]); }
    const f = s + 1.05; if (t > f && t < f + 1.6) fx.push(['dust', c === YOU ? -0.8 : 0.8, 0.1, -3.0, f, 1.2]); }
  if (t > 19.45 && t < 21) fx.push(['dust', -0.8, 0.1, zOf(19.45), 19.45, 0.8]);
  if (t > 33 && t < 34) { const h = handW(YOU, 'R'); fx.push(['burst', h[0], h[1] + 1.2, h[2], 33.0, 50, '#ff6a7a', 1.4]); } }
SHAKE = t => 0.03 * pulse(t, SNAP_Y + 1.05, 0.25) + 0.03 * pulse(t, SNAP_B + 1.05, 0.25) + 0.02 * pulse(t, 19.45, 0.2);
window.renderFrame = function (t) {
  frameBegin(t); fx = []; fx2 = []; reset(); setEnv(t); phoneAt(t); drawScreen(t); placeHeroes(t); placeCrowd(t); events(t);
  const cam = WORLD(t); render3D(cam, 0.012 + SHAKE(t) + 0.06 * pulse(t, D1, 0.3) + 0.1 * pulse(t, D2, 0.4), BLOOMK);
  drawFx(t); drawChars(t); freeStrings(t); drawFx2(t);
  vignette(0.5); lowPoint(t, 30.6, 32.78); UI(t);
  frameEnd(t, 0.25 * pulse(t, D1, 0.25) + 0.7 * pulse(t, D2, 0.4) + 0.3 * pulse(t, SNAP_Y, 0.12) + 0.2 * pulse(t, SNAP_B, 0.12));
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => document.fonts.load('200 40px Inter')).then(() => true);
