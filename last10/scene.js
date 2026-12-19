// ================= THE LAST 10 SECONDS — night stadium, 100 m final. I'M DONE stops, GOOD ENOUGH eases up and waves, ONE MORE sprints and DIVES through the tape. 24 s =================
renderer.toneMappingExposure = 1.25; const BLOOMK = 0.7; camera.far = 260; camera.updateProjectionMatrix();
const TEND = 24, CSR = 1.25, ZH = 1.25, ZB = 0, ZA = -1.25, LANEW = 1.25, T_X = 17.6;
hero.root.visible = false;
const nrm3 = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
// ---------- sky ----------
scene.background = canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#04050c'); gr.addColorStop(0.5, '#0b1024'); gr.addColorStop(1, '#141a30'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.35})`; g.fillRect(Math.random() * w, Math.random() * h * 0.6, 1, 1); } });
scene.fog = new THREE.FogExp2(0x0b1024, 0.016);
// ---------- track ----------
const trackT = TX(512, 512, (g, w, h) => { g.fillStyle = '#b4432f'; g.fillRect(0, 0, w, h); speck(g, w, h, 26000, 0.22); g.fillStyle = 'rgba(255,255,255,.92)'; for (let j = 0; j <= 6; j++) { const y = j / 6 * h; g.fillRect(0, y - 3, w, 6); } }, [40, 1]);
const track = new THREE.Mesh(new THREE.PlaneGeometry(240, 7.5), std(0xffffff, 0.75, 0, { map: trackT })); track.rotation.x = -Math.PI / 2; track.position.set(-80, 0, 0); track.receiveShadow = true; scene.add(track);
const grassT = TX(256, 256, (g, w, h) => { g.fillStyle = '#1e4a22'; g.fillRect(0, 0, w, h); speck(g, w, h, 9000, 0.25); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.05)'; g.fillRect(i * 32, 0, 32, h); } }, [30, 4]);
for (const [z, wd] of [[-7, 7], [7, 7]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(240, wd), std(0xffffff, 0.9, 0, { map: grassT })); m.rotation.x = -Math.PI / 2; m.position.set(-80, -0.005, z); m.receiveShadow = true; scene.add(m); }
// finish line: white + checker
{ const fT = canvasTex(64, 512, (g, w, h) => { for (let y = 0; y < 32; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#111' : '#f4f4f4'; g.fillRect(x * 16, y * 16, 16, 16); } }); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 7.5), std(0xffffff, 0.7, 0, { map: fT })); m.rotation.x = -Math.PI / 2; m.position.set(0.25, 0.004, 0); m.receiveShadow = true; scene.add(m); }
// lane numbers before the finish
for (let j = 0; j < 6; j++) { const n = 6 - j; const z = -3.125 + j * 1.25; const t = canvasTex(128, 128, (g, w, h) => { g.fillStyle = 'rgba(255,255,255,.9)'; g.font = '900 100px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), w / 2, h / 2 + 6); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.8 })); m.rotation.x = -Math.PI / 2; m.rotation.z = -Math.PI / 2; m.position.set(-1.6, 0.005, z); scene.add(m); }
// gantry with LED clock
const ledCv = document.createElement('canvas'); ledCv.width = 512; ledCv.height = 160; const ledG = ledCv.getContext('2d'); const ledT = new THREE.CanvasTexture(ledCv); ledT.colorSpace = THREE.SRGBColorSpace; let ledLast = '';
function drawLed(txt, col) { const key = txt + col; if (key === ledLast) return; ledLast = key; ledG.fillStyle = '#050505'; ledG.fillRect(0, 0, 512, 160); ledG.fillStyle = col; ledG.font = '900 118px Inter, sans-serif'; ledG.textAlign = 'center'; ledG.textBaseline = 'middle'; ledG.shadowColor = col; ledG.shadowBlur = 18; ledG.fillText(txt, 256, 86); ledT.needsUpdate = true; }
const gantM = MET(0x1c1e26, 0.45, 0.7);
for (const z of [-4.3, 6.0]) bx(0.3, 4.2, 0.3, gantM, 0.5, 2.1, z);
bx(0.35, 0.5, 10.6, gantM, 0.5, 4.2, 0.85); { const led = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.75), new THREE.MeshBasicMaterial({ map: ledT, toneMapped: false })); led.rotation.y = Math.PI / 2; led.position.set(0.69, 4.2, 0); scene.add(led); }
{ const bt = canvasTex(1024, 64, (g, w, h) => { g.fillStyle = '#d0142c'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 40px Inter, sans-serif'; g.textBaseline = 'middle'; for (let i = 0; i < 6; i++) g.fillText('FINAL  •  100 M', 20 + i * 190, h / 2 + 2); }); const b = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 0.36), new THREE.MeshBasicMaterial({ map: bt, toneMapped: false, color: 0xbbbbbb })); b.rotation.y = Math.PI / 2; b.position.set(0.69, 3.72, 0); scene.add(b); }
// tape posts
for (const z of [-4.4, 4.4]) bx(0.08, 1.25, 0.08, MET(0xdcdce4, 0.3, 0.8), 0.25, 0.625, z);
// stands with crowd (far side)
const crowdT = TX(1024, 256, (g, w, h) => { g.fillStyle = '#0c0d14'; g.fillRect(0, 0, w, h); const cols = ['#d8452a', '#2a6ad8', '#e8c22a', '#f0f0f0', '#7a3ad8', '#2ab07a', '#ff6aa8', '#3a3a48'];
  for (let r = 0; r < 8; r++) for (let x = 0; x < 60; x++) { const cx = x * 17 + (r % 2) * 8 + Math.random() * 4, cy = 20 + r * 30; g.fillStyle = cols[Math.floor(Math.random() * cols.length)]; g.fillRect(cx - 5, cy, 11, 14); g.fillStyle = '#d8b090'; g.beginPath(); g.arc(cx, cy - 4, 5, 0, 7); g.fill(); } }, [14, 1]);
for (let j = 0; j < 5; j++) { const m = new THREE.Mesh(new THREE.BoxGeometry(240, 1.0, 1.6), std(0xffffff, 0.9, 0, { map: crowdT, emissive: 0xffffff, emissiveMap: crowdT, emissiveIntensity: 0.12 })); m.position.set(-80, 0.6 + j * 1.0, -11.5 - j * 1.6); scene.add(m); }
{ const wall = new THREE.Mesh(new THREE.BoxGeometry(240, 1.1, 0.3), std(0x1d2a6a, 0.6)); wall.position.set(-80, 0.55, -10.4); scene.add(wall);
  const adT = canvasTex(1024, 64, (g, w, h) => { g.fillStyle = '#16205a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 36px Inter, sans-serif'; g.textBaseline = 'middle'; const s2 = 'FINAL  •  100 M  •  '; const tw = g.measureText(s2).width; for (let x = 0; x < w; x += tw) g.fillText(s2, x, h / 2 + 2); }); adT.wrapS = THREE.RepeatWrapping; adT.repeat.set(30, 1);
  const ad = new THREE.Mesh(new THREE.PlaneGeometry(240, 0.9), new THREE.MeshBasicMaterial({ map: adT, toneMapped: false, color: 0x9aa0c0 })); ad.position.set(-80, 0.55, -10.24); scene.add(ad); }
// floodlight towers
const floodM = EM(0xf4f8ff, 4.0), towM = MET(0x2a2c34, 0.5, 0.6);
for (const x of [-70, -35, 2, 30]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.4, 18, 8), towM); p.position.set(x, 9, -22); scene.add(p); const hd = new THREE.Mesh(new THREE.BoxGeometry(4, 2.4, 0.4), floodM); hd.position.set(x, 18.5, -21.6); hd.rotation.x = 0.35; scene.add(hd); }
const hemi = new THREE.HemisphereLight(0xb8c4ff, 0x241010, 0.85); scene.add(hemi);
const keyL = new THREE.DirectionalLight(0xf2f6ff, 2.2); keyL.castShadow = true; keyL.shadow.mapSize.set(2048, 2048); Object.assign(keyL.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 60 }); keyL.shadow.bias = -0.0004; scene.add(keyL, keyL.target);
const rimL = new THREE.DirectionalLight(0xbfd0ff, 1.2); rimL.position.set(-10, 12, -20); scene.add(rimL);
// flags on the stands
const FLAGS = []; for (let j = 0; j < 7; j++) { const g = new THREE.PlaneGeometry(1.8, 1.1, 12, 4); const col = [0x14a7b0, 0xffd23a, 0xd8142c, 0xffffff, 0x5a2cc8, 0x14a7b0, 0xffd23a][j]; const m = new THREE.Mesh(g, std(col, 0.7, 0, { side: THREE.DoubleSide, emissive: col, emissiveIntensity: 0.15 }));
  const x = -40 + j * 9; m.position.set(x + 0.9, 7.6, -19.6); scene.add(m); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 6), towM); pole.position.set(x, 6.9, -19.6); scene.add(pole); FLAGS.push({ m, g, base: g.attributes.position.array.slice(), j }); }
function waveFlags(t) { for (const F of FLAGS) { const a = F.g.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const u = (F.base[i] + 0.9) / 1.8; a[i + 2] = Math.sin(u * 5 - t * 6 + F.j) * 0.18 * u; a[i + 1] = F.base[i + 1] - 0.1 * u * u; } F.g.attributes.position.needsUpdate = true; F.g.computeVertexNormals(); } }
// ---------- runners ----------
const HER = makeChar(false), GE = makeChar(false), ID = makeChar(false); ALL = [HER, GE, ID];
for (const c of ALL) { c.root.scale.setScalar(CSR); c.sz = CSR; setBulk(c, 0.1); }
dressUp(HER, { top: '#14a7b0', tank: true, trim: '#e8fbff', shorts: '#23262f', shoe: '#f4f6f8', stripe: '#14a7b0', sock: '#ffffff', wrist: '#3fd8de', bib: '1', hair: 'curly', hairCol: '#241a20', band: '#3fd8de', eye: '#3a2a1a' });
dressUp(GE, { top: '#e8b31c', tank: true, trim: '#ffffff', shorts: '#5a2cc8', shoe: '#ffd23a', stripe: '#5a2cc8', sock: '#ffffff', bib: '7', hair: 'spikes', hairCol: '#f0c04a', eye: '#3a7ad8' });
dressUp(ID, { top: '#d8452a', tank: true, trim: '#ffd0c0', shorts: '#1d2a5a', shoe: '#f2f2f2', stripe: '#d8452a', sock: '#d8452a', bib: '3', hair: 'long', hairCol: '#5a321c', tie: '#ffd23a', eye: '#4a8a3a' });
const PHOT = [0, 1, 2].map(j => { const c = makeChar(false); c.root.scale.setScalar(CSR); c.sz = CSR; setBulk(c, 0.15); dressUp(c, [{ top: '#2a2d36', sl: '#2a2d36', pants: '#4a4f5a', shoe: '#1a1a1e', hair: 'buzz', hairCol: '#2a2020', eye: '#3a2a1a' }, { top: '#6a7a3a', sl: '#6a7a3a', pants: '#2a2a30', shoe: '#5a3a24', hair: 'bun', hairCol: '#c87a3a', eye: '#2a6a8a' }, { top: '#1d3a6a', sl: '#1d3a6a', pants: '#2a2a30', shoe: '#f0f0f0', hair: 'curly', hairCol: '#e0e0e0', eye: '#3a2a1a' }][j]); c.soft = true; c.cam = true; c.glowCol = 'rgba(0,0,0,0)'; return c; });
ALL.push(...PHOT);
for (const c of ALL) c.soft = true;
const SHOOT = t => ({ lean: 0.25, head: 0.1, py: -0.22, L: [1.5, -2.4, 0.15], R: [-0.15, -1.5, 0.15], aL: [1.25, 0.15, 1.75, 0.1], aR: [1.2, 0.2, 1.8, 0.1] });
const KX10 = window.EXTRA; window.EXTRA = (c, P, r, k, ol) => { KX10(c, P, r, k, ol); if (c.cam) { const hm = { x: (P.hL.x + P.hR.x) / 2, y: (P.hL.y + P.hR.y) / 2 }; octx.save(); octx.translate(hm.x, hm.y); octx.fillStyle = '#16171c'; octx.strokeStyle = '#3a3c44'; octx.lineWidth = 2; octx.beginPath(); octx.roundRect(-0.09 * k, -0.06 * k, 0.18 * k, 0.12 * k, 0.015 * k); octx.fill(); octx.stroke();
  octx.fillStyle = '#2a2c34'; octx.beginPath(); octx.arc(-Math.sign(c._side || 1) * 0.11 * k, 0, 0.055 * k, 0, 7); octx.fill(); octx.fillStyle = '#5a7aa8'; octx.beginPath(); octx.arc(-Math.sign(c._side || 1) * 0.11 * k, 0, 0.03 * k, 0, 7); octx.fill();
  if (c.flash > 0) { octx.globalCompositeOperation = 'lighter'; const g = octx.createRadialGradient(0, -0.08 * k, 0, 0, -0.08 * k, 0.6 * k * c.flash); g.addColorStop(0, `rgba(255,255,255,${c.flash})`); g.addColorStop(1, 'rgba(255,255,255,0)'); octx.fillStyle = g; octx.fillRect(-0.6 * k, -0.7 * k, 1.2 * k, 1.2 * k); } octx.restore(); } };
HER.glowCol = 'rgba(80,225,235,0.55)'; HER.glowK = 0.4; GE.glowCol = 'rgba(255,190,60,0.45)'; ID.glowCol = 'rgba(255,110,60,0.45)';
// ---------- motion: velocity tables -> positions ----------
const DT = 1 / 120, NT = Math.ceil(TEND / DT) + 2;
const slowF = t => 1 - 0.62 * prog(t, 12.9, 13.4) * (1 - prog(t, 18.6, 19.1));
const vH = t => (6.6 + 1.0 * prog(t, 13, 16)) * slowF(t);
const vB = t => lerp(6.7, 5.6, ease(prog(t, 10.6, 12.6))) * slowF(t) * (1 - prog(t, T_X + 0.6, T_X + 2.2));
const vA = t => lerp(6.4, 0, ease(prog(t, 3.8, 6.8)));
function integ(v, x0) { const a = new Float32Array(NT); a[0] = 0; for (let i = 1; i < NT; i++) a[i] = a[i - 1] + v((i - 0.5) * DT) * DT; return a; }
const IH = integ(vH), IB = integ(vB), IA = integ(vA); const at1 = (a, t) => { const f = clamp(t, 0, TEND) / DT, i = Math.floor(f); return lerp(a[i], a[Math.min(NT - 1, i + 1)], f - i); };
const X0H = -at1(IH, T_X), X0B = -0.55 - at1(IB, T_X), X0A = X0H - 0.4;
const xH0 = t => X0H + at1(IH, t), xB = t => X0B + at1(IB, t), xA = t => X0A + at1(IA, t);
const T_DV = (() => { let lo = 10, hi = T_X; for (let q = 0; q < 40; q++) { const m = (lo + hi) / 2; if (xH0(m) >= -1.7) hi = m; else lo = m; } return hi; })();   // dive take-off
const T_LAND = T_X + 0.62, T_UP0 = 19.7, T_UP1 = 20.4, T_VIC = 20.5;
function xH(t) { if (t < T_LAND) return xH0(t); const x0 = xH0(T_LAND), v = vH(T_LAND); const d = t - T_LAND; return x0 + v * Math.min(d, 0.9) * (1 - Math.min(d, 0.9) / 1.8); }
const GX = smoothTable(t => t < T_X - 0.5 ? (xH(t) + xB(t)) / 2 : xH(t), 30);
// ---------- poses ----------
const RUNP = (ph, k = 1) => { const p = runPose(ph, k); const s = Math.sin(ph); p.roll = 0.07 * s * k; p.head += 0.04 * Math.abs(s); p.aL[2] = 1.35 + 0.35 * Math.max(0, -s); p.aR[2] = 1.35 + 0.35 * Math.max(0, s); return p; };
const HANDSHEAD = t => ({ lean: -0.08, head: -0.12, L: [0.05, -0.05, 0.18], R: [-0.05, 0, 0.18], aL: [0.6, 1.9, 2.4, 0.5], aR: [0.6, 1.9, 2.4, 0.5] });
function hairMo(c, phs, sp) { c.hb = 0.05 * Math.abs(Math.sin(phs)) * sp; c.hsw = 0.35 * Math.sin(phs + 0.6) * sp; c.speed = sp; }
const WAVE = (ph, t) => { const p = gaitPose(ph, true); p.lean = 0.08; p.aL = [0.3, 2.5 + 0.35 * Math.sin(t * 11), 0.5, 0]; return p; };
const DIVEP = u => ({ ...DIVE, lean: 0, head: -0.45, L: [-0.1, -0.15 * u, 0.05], R: [0.05, -0.35, 0.05] });
const LIEP = { lean: 0, head: -0.6, L: [0.05, -0.2, 0.12], R: [-0.05, -0.5, 0.12], aL: [2.9, 0.25, 0.2, 0], aR: [2.7, 0.3, 0.3, 0] };
const VICTR = t => ({ lean: -0.12, head: -0.35, py: 0, L: [0.05, 0, 0.2], R: [0.05, 0, 0.2], aL: [0.15, 2.65 + 0.1 * Math.sin(t * 7), 0.1, 0.15], aR: [0.15, 2.65 + 0.1 * Math.sin(t * 7 + 1), 0.1, 0.15] });
const ph = (x) => (x + 200) / 1.7 * Math.PI;
function placeAll(t) {
  for (const c of ALL) { c.faceYaw = 0; c.gx = undefined; c.gy = 0; c.sweat = 0; c.grey = 0; c.hb = 0; c.hsw = 0.05 * Math.sin(t * 3); c.speed = 0; }
  // ----- ONE MORE -----
  { const c = HER, x = xH(t); c.mood = t < 12.9 ? 'det' : 'strain'; c.sweat = 0.6 + 0.4 * prog(t, 12, 14); c.chain = 0;
    if (t < T_DV) { const p = RUNP(ph(xH0(t)), lerp(0.7, 1.0, prog(t, 13, 15))); hairMo(c, ph(xH0(t)), 1); runAt(c, x, ZH, p, [1, 0, 0], 0); if (t > 15.6) c.mood = 'yell'; }
    else if (t < T_LAND + 0.05) { const u = prog(t, T_DV, T_LAND); const th = 1.42 * easeOut(prog(u, 0, 0.35)); const up = [Math.sin(th), Math.cos(th), 0], fw = [Math.cos(th), -Math.sin(th), 0];
      const pose = mixPose(RUNP(ph(xH0(T_DV)), 1), DIVEP(u), easeOut(prog(u, 0, 0.3))); const y = lerp(0.62, 0.2, u) + 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.1)); pelAt(c, [x, y, ZH], pose, fw, up); c.mood = 'yell'; }
    else if (t < T_UP0) { pelAt(c, [x, 0.17, ZH], mixPose(DIVEP(1), LIEP, prog(t, T_LAND, T_LAND + 0.3)), [0.04, -1, 0], [1, 0.04, 0]); c.mood = t < 19.0 ? 'yell' : 'dizzy'; c.sweat = 0.5; }
    else { const u = ease(prog(t, T_UP0, T_UP1)); let pose; let th; if (u < 0.5) { pose = mixPose(LIEP, KNEEL, u * 2); th = lerp(1.5, 0.5, u * 2); } else { pose = mixPose(KNEEL, STAND, (u - 0.5) * 2); th = lerp(0.5, 0, (u - 0.5) * 2); }
      if (t > T_VIC) { pose = mixPose(STAND, VICTR(t), ease(prog(t, T_VIC, T_VIC + 0.3))); const hop = Math.max(0, Math.sin((t - T_VIC - 0.2) * 7)) * prog(t, T_VIC + 0.2, T_VIC + 0.4) * (1 - prog(t, 22.8, 23.3)); pose.py = 0.12 * hop; pose.L[1] = -0.5 * hop; pose.R[1] = -0.5 * hop; c.hb = 0.05 * hop; }
      const tw = ease(prog(t, T_UP1 - 0.2, T_VIC + 0.3)); const fwd0 = [Math.cos(th), -Math.sin(th), 0]; const fwd = nrm3(lerp3(fwd0, [-0.55, 0, 0.85], tw)), up = [Math.sin(th) * (1 - tw), Math.cos(th), 0];
      const y = lerp(0.17, 0.59, u); pelAt(c, [x, y, ZH], breathe(pose, t), fwd, up); c.mood = t > T_UP1 - 0.1 ? 'happy' : 'det'; c.chain = 0; }
    c.glowK = 0.4 + 0.6 * prog(t, T_X, T_X + 0.4) * (1 - prog(t, 19, 20)) + 0.4 * prog(t, T_VIC, T_VIC + 0.5); c.glowCol = t > T_X ? 'rgba(255,210,110,0.75)' : 'rgba(80,225,235,0.55)'; }
  // ----- GOOD ENOUGH -----
  { const c = GE, x = xB(t); let pose = RUNP(ph(x + 0.7), 0.8); hairMo(c, ph(x + 0.7), vB(t) / 6.7); c.mood = 'calm'; c.sweat = 0.3;
    if (t > 10.0 && t < 11.4) { c.faceYaw = Math.PI * 0.85 * win(t, 10.0, 11.4, 0.25); c.mood = 'smirk'; c.gx = 0; }
    if (t > 11.2 && t < 16.4) { pose = mixPose(pose, WAVE(ph(x + 0.7), t), win(t, 11.2, 16.4, 0.3)); c.mood = 'happy'; pose.lean = 0.05; }
    if (t > 16.2) { c.mood = 'shock'; c.faceYaw = 0.0; }
    if (t > T_X + 0.6) { pose = mixPose(gaitPose(ph(x), false), HANDSHEAD(t), ease(prog(t, T_X + 0.9, T_X + 1.6))); c.faceYaw = 0.9 * prog(t, T_X + 0.8, T_X + 1.6); c.gx = 0.7; }
    if (t > 20.0) { c.mood = 'worry'; c.grey = 0.5 * prog(t, 20.0, 21.0); }
    runAt(c, x, ZB, breathe(pose, t), t > T_X + 1.2 ? nrm3([1, 0, 0.5 * prog(t, T_X + 1.2, T_X + 2)]) : [1, 0, 0], 0); }
  // ----- I'M DONE -----
  { const c = ID, x = xA(t); const sl = prog(t, 3.8, 6.8); let pose = RUNP(ph(x + 1.3), lerp(0.9, 0.3, sl)); hairMo(c, ph(x + 1.3), vA(t) / 6.4); if (t > 6.5) c.hsw = 0.2 + 0.05 * Math.sin(t * 2); pose.lean = lerp(0.25, 0.05, sl); pose.head = lerp(-0.1, 0.25, sl); c.mood = sl > 0.2 ? 'worry' : 'strain'; c.sweat = 0.4 + 0.6 * sl;
    if (t > 6.5) { pose = mixPose(gaitPose(ph(x + 1.3), false), TIRED(t), ease(prog(t, 6.5, 7.1))); c.mood = 'sleepy'; }
    c.grey = 0.85 * prog(t, 7.2, 8.0); runAt(c, x, ZA, breathe(pose, t, 2), [1, 0, 0], 0); }
}
function placePhot(t) { PHOT.forEach((c, j) => { c.mood = 'det'; c.gx = -0.7; const x = 1.6 + j * 1.1, z = -4.35 - 0.35 * (j % 2); runAt(c, x, z, breathe(SHOOT(t), t + j), nrm3([-1, 0, 0.55]), 0); const k0 = Math.floor(t * 7 + j * 3); const rate = t > 15 && t < 22 ? 0.55 : 0.15; c.flash = rnd(k0 * 3.7 + j) < rate ? 1 - ((t * 7 + j * 3) % 1) : 0; }); }
function kickDust(x, z, v, phs, t) { if (v < 1) return; const k = Math.floor(phs / Math.PI); const fr = phs / Math.PI - k; const age = fr * Math.PI / (v / 1.7 * Math.PI) ; if (age > 0.45) return; const sx = x - 0.15; octx.save();
  for (let j = 0; j < 7; j++) { const a = rnd(k * 7 + j) * 2 - 1; const q = scrW(sx - age * (0.6 + 0.8 * rnd(j + k)), 0.02 + age * (0.8 + 0.6 * rnd(j * 3 + k)) - 2.5 * age * age, z + a * 0.15); if (q.z > 1) continue; const kk = kAt(q); octx.globalAlpha = 0.8 * (1 - age / 0.45); octx.fillStyle = j % 2 ? '#c8553a' : '#8a3a28'; octx.beginPath(); octx.arc(q.x, q.y, Math.max(1, 0.018 * kk), 0, 7); octx.fill(); } octx.restore(); }
function fireworks(t) { if (t < T_VIC) return; octx.save(); octx.globalCompositeOperation = 'lighter'; const cols = ['255,210,110', '80,225,235', '255,90,120', '255,255,255'];
  for (let b = 0; b < 5; b++) { const t0 = T_VIC + 0.1 + b * 0.55, tt = t - t0; if (tt < 0 || tt > 1.6) continue; const cx = xH(T_VIC) - 8 + b * 4.5, cy = 11 + 2 * rnd(b), cz = -16 - 3 * rnd(b + 2);
    for (let i = 0; i < 36; i++) { const a = i / 36 * 6.28; const rr = 2.6 * easeOut(tt / 1.6); const q = scrW(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr - tt * tt * 0.8, cz); if (q.z > 1) continue; octx.fillStyle = `rgba(${cols[b % 4]},${0.9 * (1 - tt / 1.6)})`; octx.beginPath(); octx.arc(q.x, q.y, 3.5, 0, 7); octx.fill(); } } octx.restore(); }
// ---------- camera ----------
const camOf = (cp, look, fov) => ({ cp, look, fov });
const headW = c => { const v = new THREE.Vector3(0, 0.17, 0); c.root.updateMatrixWorld(true); c.neck.localToWorld(v); return v; };
function wideFront(t) { const g = tb(GX, t); return camOf([g + 9.0, 1.75, 1.0], [g - 1.0, 1.15, 0.05], 40); }
function closeOn(c, off, fov = 40, dl = -0.32) { const H = headW(c); return camOf([H.x + off[0], H.y + off[1], H.z + off[2]], [H.x, H.y + dl, H.z], fov); }
const SHOTS = [[0, 'wide'], [2.8, 'hface'], [3.9, 'wide'], [6.9, 'aface'], [8.0, 'wide'], [10.15, 'bback'], [11.3, 'wide'], [13.0, 'hslow'], [14.5, 'side'], [16.0, 'finish'], [17.15, 'dive'], [18.75, 'bshock'], [19.6, 'vic'], [23.0, 'end']];
const shotAt = t => { let s = SHOTS[0]; for (const q of SHOTS) if (t >= q[0]) s = q; return s; };
const isCloseShot = n => n === 'hface' || n === 'aface' || n === 'bback' || n === 'hslow' || n === 'bshock';
function CAMF(t) { const [t0, n] = shotAt(t), u = t - t0;
  if (n === 'wide') return wideFront(t);
  if (n === 'hface') return closeOn(HER, [2.3 - 0.3 * u, 0.1, 1.3], 40);
  if (n === 'aface') return closeOn(ID, [1.9, 0.25, 1.6], 42, -0.45);
  if (n === 'bback') return closeOn(GE, [-1.9, 0.12, 1.4], 40);
  if (n === 'hslow') return closeOn(HER, [2.0 - 0.25 * u, 0.06, 1.2 - 0.1 * u], 40);
  if (n === 'side') { const x = xH(t); return camOf([x + 0.6, 0.75, ZH + 4.2], [x + 0.9, 0.95, ZH - 1], 46); }
  if (n === 'finish') return camOf([3.4 - 0.4 * u, 1.25, 2.9], [-3.2, 1.0, 0.3], 44);
  if (n === 'dive') return camOf([0.3 + 0.7 * u, 0.8, ZH + 2.6], [0.3 + 0.7 * u, 0.75, ZH - 0.3], 54);
  if (n === 'bshock') return closeOn(GE, [2.0, 0.05, 0.9], 40);
  if (n === 'vic') { const x = xH(t); return camOf([x + 2.0 - 0.2 * u, 1.55, ZH + 3.6 - 0.15 * u], [x + 0.1, 1.05, ZH - 0.2], 42); }
  const x = xH(t); const e = ease(prog(t, 23, TEND)); return camOf([x + 1.4 + 2 * e, 1.5 + 3 * e, ZH + 3.0 + 6 * e], [x, 1.0, ZH - 0.5], 42); }
// ---------- fx / UI ----------
function tape(t) { const A = [0.25, 1.18, -4.4], B = [0.25, 1.18, 4.4]; const br = t > T_X - 0.02 ? t - (T_X - 0.02) : -1;
  octx.save(); octx.lineCap = 'round'; const segs = [];
  if (br < 0) segs.push([A, [0.25, 1.1, 0], B]); else { const z0 = ZH; const fall = Math.min(1, br / 1.4); for (const [P0, sg] of [[A, -1], [B, 1]]) { const len = Math.abs(P0[2] - z0); const end = [0.25 + 0.6 * Math.sin(Math.min(br * 3, 1.5)) * (1 - fall * 0.5), 1.18 - len * 0.55 * fall - 0.3 * Math.min(1, br * 2), P0[2] - sg * len * (1 - 0.45 * fall)];
      segs.push([P0, [lerp(P0[0], end[0], 0.5) + 0.05 * Math.sin(t * 14), lerp(P0[1], end[1], 0.6) - 0.1, lerp(P0[2], end[2], 0.5)], end]); } }
  for (const [p0, p1, p2] of segs) { const a = scrW(...p0), b = scrW(...p1), c = scrW(...p2); if (a.z > 1 || c.z > 1) continue; const k = kAt(b); octx.strokeStyle = DARK; octx.lineWidth = Math.max(3, 0.045 * k); octx.beginPath(); octx.moveTo(a.x, a.y); octx.quadraticCurveTo(b.x, b.y, c.x, c.y); octx.stroke(); octx.strokeStyle = '#e8142e'; octx.lineWidth = Math.max(2, 0.03 * k); octx.stroke(); }
  octx.restore(); }
function flashes(t, a) { if (a <= 0) return; octx.save(); octx.globalCompositeOperation = 'lighter'; const k0 = Math.floor(t * 12); for (let i = 0; i < 26; i++) { const r = rnd(i * 7 + k0 * 13); if (r > 0.55) continue; const g = tb(GX, t);
    const q = scrW(g - 25 + rnd(i * 3 + k0) * 40, 1.0 + rnd(i + k0 * 5) * 4.5, -11.5 - rnd(i * 2 + k0) * 7); if (q.z > 1) continue; const rr = 6 + 10 * rnd(i + 3); const gr = octx.createRadialGradient(q.x, q.y, 0, q.x, q.y, rr * 3); gr.addColorStop(0, `rgba(255,255,255,${0.9 * a})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); octx.fillStyle = gr; octx.fillRect(q.x - rr * 3, q.y - rr * 3, rr * 6, rr * 6); } octx.restore(); }
function confetti(t0, x, y, z, t) { const tt = t - t0; if (tt < 0 || tt > 3.5) return; octx.save(); const cols = ['#4fe3ea', '#ffd23a', '#ffffff', '#ff4f6a', '#8a6bff']; for (let j = 0; j < 90; j++) { const a = rnd(j) * 6.28, v = 1 + rnd(j + 1) * 2.4, vy = 3.5 + rnd(j + 2) * 3; const yy = Math.max(y + vy * tt - 3.0 * tt * tt, 0.05);
    const q = scrW(x + Math.cos(a) * v * tt * 0.6, yy, z + Math.sin(a) * v * tt * 0.6); if (q.z > 1) continue; const k = kAt(q); octx.save(); octx.translate(q.x, q.y); octx.rotate(tt * 7 + j); octx.globalAlpha = 1 - tt / 3.5; octx.fillStyle = cols[j % 5]; octx.fillRect(-0.04 * k, -0.015 * k, 0.08 * k, 0.03 * k); octx.restore(); } octx.restore(); }
function tag3(c, word, col, sub, subCol, a = 1, pop = 0, lift = 0) { if (a <= 0 || CLEAN) return; const H = headW(c); const q = scrW(H.x, H.y + 0.6 + lift, H.z); if (q.z > 1) return; const s = 1 + 0.15 * pop; octx.save(); octx.globalAlpha = a; octx.translate(q.x, q.y); octx.scale(s, s); octx.textAlign = 'center'; octx.textBaseline = 'middle';
  octx.font = `900 42px ${FONT}`; octx.letterSpacing = '5px'; octx.shadowColor = col; octx.shadowBlur = 20; octx.fillStyle = col; octx.fillText(word, 0, 0); if (sub) { octx.shadowBlur = 10; octx.shadowColor = 'rgba(0,0,0,.9)'; octx.font = `800 28px ${FONT}`; octx.letterSpacing = '4px'; octx.fillStyle = subCol; octx.fillText(`—  ${sub}  —`, 0, 40); } octx.restore(); }
function UI(t) { const [, n] = shotAt(t); if (isCloseShot(n) || n === 'dive') return; const dist = x => `${Math.max(0, Math.ceil(-x))} M`;
  const done = t > T_X; tag3(HER, 'ONE MORE', done ? '#ffd36a' : '#4fe3ea', done ? '1ST' : dist(xH(t)), done ? '#ffe9b0' : '#bff6f8', 1, pulse(t, T_X, 0.3));
  tag3(GE, 'GOOD ENOUGH', t > 20 ? '#9a9da4' : '#ffb830', t > T_X + 0.1 ? '2ND' : dist(xB(t)), '#ffe0a8', n === 'vic' || n === 'end' ? 0.85 : 1);
  tag3(ID, "I'M DONE", t > 7.6 ? '#9a9da4' : '#ff6a3d', dist(xA(t)), '#ffc0a8', 1, 0, 0.75); }
function events(t) { const x = xH(t);
  if (t > T_LAND && t < T_LAND + 1.2) fx.push(['dust', x, 0.05, ZH, T_LAND, 0.6, '200,120,100']);
  if (t > T_X && t < T_X + 1) fx.push(['burst', 0.3, 1.2, ZH, T_X, 40, '#ffe8b0', 0.45]);
  if (t > T_VIC && t < T_VIC + 1) fx.push(['burst', xH(t), 1.8, ZH, T_VIC, 60, '#ffe2a0', 1.0]); }
function setEnv(t) { const g = tb(GX, t); keyL.position.set(g + 4, 12, 9); keyL.target.position.set(g, 0, 0); keyL.shadow.camera.updateProjectionMatrix();
  const rt = Math.min(t, T_X); const clock = 9.81 * clamp((xH0(rt) - X0H) / (0 - X0H)); if (t < T_X) drawLed(clock.toFixed(2), '#ff3a3a'); else drawLed('9.81', Math.floor(t * 4) % 2 && t < T_X + 2.5 ? '#ffffff' : '#ffd23a'); }
SHAKE = t => 0.02 * pulse(t, T_LAND, 0.2);
window.renderFrame = function (t) {
  frameBegin(t); fx = []; fx2 = []; reset(); placeAll(t); placePhot(t); waveFlags(t); setEnv(t); events(t);
  render3D(CAMF(t), 0.004 + SHAKE(t), BLOOMK);
  const sm = 1 - slowF(t); flashes(t, 0.6 + 0.4 * prog(t, 15, 17.5) + (t > T_X ? 0.5 : 0));
  fireworks(t); drawFx(t); tape(t); if (t < T_DV) kickDust(xH0(t), ZH, vH(t), ph(xH0(t)), t); kickDust(xB(t), ZB, vB(t), ph(xB(t) + 0.7), t); kickDust(xA(t), ZA, vA(t), ph(xA(t) + 1.3), t); drawChars(t); drawFx2(t); confetti(T_VIC, xH(T_VIC), 2.0, ZH, t);
  if (sm > 0.01) { const v = octx.createRadialGradient(W / 2, H / 2, H * 0.28, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(120,0,10,${0.45 * sm})`); octx.fillStyle = v; octx.fillRect(0, 0, W, H); }
  vignette(0.45); UI(t);
  frameEnd(t, 0.25 * pulse(t, T_VIC, 0.3)); overlay('#000', prog(t, TEND - 0.8, TEND));
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
