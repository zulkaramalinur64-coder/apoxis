// ================= THE ESCALATOR BROKE — SHORTCUT rides, it stops and runs backwards; TALENT skips steps and gets hurt; DISCIPLINE takes every step. One shot, 22 s =================
renderer.toneMappingExposure = 1.2; const BLOOMK = 0.65; camera.far = 300; camera.updateProjectionMatrix();
const STW = 0.7, STH = 0.4, NS = 25, SWD = 2.4, TOPX = NS * STW, TOPY2 = NS * STH;
const T_GO = 1.0, T_STOP = 7.5, T_REV = 8.8, T_TOP = 19.4, ESPD = 2.2, RSPD = 2.4;
const EW = 1.3, EZ = -SWD / 2 - 0.25 - EW / 2;
scene.background = canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#030306'); gr.addColorStop(0.5, '#0b0a10'); gr.addColorStop(1, '#170a0a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.35})`; g.fillRect(Math.random() * w, Math.random() * h, 1, 1); } });
scene.fog = new THREE.FogExp2(0x07060a, 0.035);
// ---------- stairs ----------
const stoneT = TX(256, 256, (g, w, h) => { g.fillStyle = '#3a3a42'; g.fillRect(0, 0, w, h); speck(g, w, h, 9000, 0.25); cracks(g, w, h, 4, 'rgba(0,0,0,.35)'); }, [1, 1]);
const stoneM = std(0xffffff, 0.85, 0.05, { map: stoneT }), edgeM = EM(0xff2a3d, 2.0);
const numTex = n => canvasTex(128, 128, (g, w, h) => { g.font = '900 84px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,.9)'; g.fillText(String(n), w / 2, h / 2 + 6); });
for (let i = 1; i <= NS; i++) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(STW, 0.55, SWD), stoneM); b.position.y = -0.275; b.castShadow = b.receiveShadow = true; g.add(b);
  const e = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, SWD), edgeM); e.position.set(-STW / 2, 0, 0); g.add(e);
  const nm = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ map: numTex(i), transparent: true, toneMapped: false })); nm.position.set(0, -0.25, SWD / 2 + 0.005); g.add(nm);
  g.position.set((i - 0.5) * STW, i * STH, 0); scene.add(g); }
{ const base = new THREE.Mesh(new THREE.BoxGeometry(5, 0.6, SWD + EW + 1.6), stoneM); base.position.set(-2.5, -0.3, EZ / 2); base.receiveShadow = true; scene.add(base);
  const top = new THREE.Mesh(new THREE.BoxGeometry(6, 0.6, SWD + EW + 2.0), stoneM); top.position.set(TOPX + 3, TOPY2 - 0.3, EZ / 2); top.receiveShadow = true; scene.add(top);
  const te = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, SWD + 1.2), edgeM); te.position.set(TOPX, TOPY2, 0); scene.add(te); }
// ---------- escalator (gold, moving steps) ----------
const metM = std(0xb8bcc6, 0.45, 0.3), goldM = std(0xffc860, 0.2, 0.1, { transparent: true, opacity: 0.22, depthWrite: false, emissive: 0x402a08, emissiveIntensity: 0.6 }), railM = std(0xffd060, 0.4, 0, { emissive: 0xffc040, emissiveIntensity: 0.8 });
const ESC = []; const NE = NS + 2; for (let k = 0; k < NE; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(STW * 0.98, STH * 0.96, EW), metM); m.castShadow = m.receiveShadow = true; scene.add(m);
  const lip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, EW), std(0xffd060, 0.4, 0, { emissive: 0xffc040, emissiveIntensity: 1.2 })); lip.position.set(-STW * 0.47, STH * 0.48, 0); m.add(lip); ESC.push(m); }
for (const sd of [-1, 1]) { const z = EZ + sd * (EW / 2 + 0.08); const A = [-0.6, 0.15, z], B = [TOPX + 0.4, TOPY2 + 0.15, z];
  const side = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(TOPX + 1, TOPY2) + 0.3, 0.9, 0.1), goldM); side.position.set((A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + 0.25, z); side.rotation.z = Math.atan2(TOPY2, TOPX + 1);  scene.add(side);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(TOPX + 1, TOPY2) + 0.3, 0.05, 0.1), railM); rail.position.set((A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + 0.75, z); rail.rotation.z = side.rotation.z; scene.add(rail); }
const signT = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#120d04'; g.fillRect(0, 0, w, h); g.font = '900 64px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffcf3a'; g.fillText('EASY WAY ▲', w / 2, h / 2 + 4); });
const signM = new THREE.MeshBasicMaterial({ map: signT, toneMapped: false, transparent: true }); const SIGN = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.45), signM); SIGN.position.set(-0.9, 1.7, EZ); scene.add(SIGN);
{ const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 8), metM); p.position.set(-0.9, 0.75, EZ - 0.05); scene.add(p); }
// escalator belt position (in steps) and speed
function beltS(t) { if (t < T_GO) return 0; if (t < T_STOP) return ESPD * (t - T_GO); const a = ESPD * (T_STOP - T_GO); if (t < T_REV) return a; return a - RSPD * (t - T_REV) - 0.0; }
const beltV = t => (beltS(t + 0.01) - beltS(t - 0.01)) / 0.02;
// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0x8a90b8, 0x100808, 0.5); scene.add(hemi);
const keyL = new THREE.DirectionalLight(0xe6ecff, 1.5); keyL.castShadow = true; keyL.shadow.mapSize.set(2048, 2048); Object.assign(keyL.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 60 }); keyL.shadow.bias = -0.0004; scene.add(keyL, keyL.target);
const rimL = new THREE.PointLight(0xff3040, 20, 14, 1.5); scene.add(rimL);
const goldL = new THREE.PointLight(0xffc060, 10, 7, 1.5); scene.add(goldL);
const SPOTL = new THREE.SpotLight(0xffffff, 0, 40, 0.3, 0.5, 1.2); SPOTL.castShadow = true; scene.add(SPOTL, SPOTL.target);
// ---------- characters ----------
const DIS = hero, SHC = makeChar(false), TAL = makeChar(false); setBulk(SHC, 0.1); setBulk(TAL, 0.08);
SHC.glowCol = 'rgba(255,200,60,0.75)'; TAL.glowCol = 'rgba(90,170,255,0.7)'; ALL = [DIS, SHC, TAL]; for (const c of ALL) { c.root.scale.setScalar(1.2); c.sz = 1.2; }
const ZD = 0.6, ZT = -0.6;
const xOf = s => (s - 0.5) * STW;
const yOf = s => { if (s <= 0) return 0; if (s >= NS) return TOPY2; const i = Math.floor(s), fr = s - i; return STH * (i + ease(clamp((fr - 0.35) / 0.3))); };
const eY = s => clamp(s, 0, NS) * STH;    // escalator: smooth slope
const nrm3 = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const CHILL = t => ({ ...STAND, lean: -0.08, head: -0.15, L: [0.05, -0.05, 0.16], R: [-0.08, 0, 0.16], aL: [0.25, 0.2, 1.9, 0], aR: [0.35, 1.0, 0.2, 2.0] });
const WOBBLE = t => ({ ...STAND, lean: -0.25 + 0.15 * Math.sin(t * 9), head: 0.3, L: [0.35 + 0.2 * Math.sin(t * 11), -0.4, 0.2], R: [-0.25, -0.1, 0.2], aL: [1.9 + 0.5 * Math.sin(t * 13), 0.9, 0.2, 0], aR: [2.2 + 0.5 * Math.sin(t * 12 + 1), 0.9, 0.2, 0] });
const HURT = t => ({ lean: 0.3, head: 0.35, py: -0.3, L: [1.45, -0.35, 0.2], R: [1.3, -1.6, 0.2], aL: [0.9, 0.3, 0.3, 0], aR: [0.95, 0.3, 0.25, 0], lean2: 0 });
// DISCIPLINE: every single step, steady
function disS(t) { if (t < T_GO) return 0; if (t < T_TOP - 0.4) return NS * (t - T_GO) / (T_TOP - 0.4 - T_GO); return lerp(NS, NS + 2.5, ease(prog(t, T_TOP - 0.4, T_TOP + 0.6))); }
// TALENT: leaps two steps at a time, lands badly on 16
const TJ = 0.5, TJN = 8, T_HURT = T_GO + TJ * TJN;
function talS(t) { if (t < T_GO) return [0, 0]; if (t < T_HURT) { const k = Math.floor((t - T_GO) / TJ), u = (t - T_GO - k * TJ) / TJ; return [2 * k + 2 * ease(u), 0.55 * Math.sin(Math.PI * u)]; } return [2 * TJN, 0]; }
// SHORTCUT: rides the belt; thrown off at the bottom
const S_OFF = (() => { for (let t = T_REV; t < 22; t += 0.005) if (beltS(t) <= 0.3) return t; return 99; })();
function placeAll(t) {
  for (const c of ALL) c.tagA = 1;
  { const c = DIS; c.tag = 'DISCIPLINE'; c.tagCol = RED; c.glowK = 0.45 + 0.35 * prog(t, T_TOP, T_TOP + 0.6); const s = disS(t); let pose = gaitPose(t * 6.5, false); pose.lean = 0.16; pose.head = -0.05;
    if (t < T_GO) pose = { ...STAND, head: -0.1 }; if (t > T_TOP + 0.6) pose = { ...STAND, head: -0.15, lean: -0.03 };
    runAt(c, xOf(s) - 0.9 * (1 - prog(t, 0, T_GO)), ZD, pose, t > T_TOP + 0.6 ? nrm3([0.25, 0, 1]) : [1, 0, 0], yOf(s)); }
  { const c = TAL; c.tag = 'TALENT'; c.tagLift = 0.4; c.tagCol = '#7ab8ff'; const [s, hop] = talS(t); let pose;
    if (t < T_GO) pose = { ...STAND, head: -0.12, aL: [0.25, 0.2, 1.9, 0], aR: [0.25, 0.2, 1.9, 0] };
    else if (t < T_HURT) { const u = ((t - T_GO) % TJ) / TJ; pose = mixPose({ ...JUMP }, { ...STAND, py: -0.12, lean: 0.3 }, 1 - Math.sin(Math.PI * u)); }
    else pose = mixPose({ ...STAND, py: -0.2, lean: 0.4, head: 0.2, aL: [1.6, 0.8, 0.3, 0], aR: [1.8, 0.8, 0.3, 0] }, HURT(t), ease(prog(t, T_HURT, T_HURT + 0.45)));
    if (t > T_HURT + 0.4) { c.grey = prog(t, T_HURT + 1.2, T_HURT + 2.2) * 0.85; if (!CLEAN) { c.tag = 'SKIPPED STEPS'; c.tagCol = t > T_HURT + 2 ? '#a8adb4' : '#fff'; c.tagA = Math.max(win(t, T_HURT + 0.4, T_HURT + 3.2, 0.3), win(t, 11.6, 14.8, 0.3)); } }
    runAt(c, xOf(s) - 2.0 * (1 - prog(t, 0, T_GO)), ZT, pose, t > T_HURT + 0.3 ? nrm3([0.6, 0, 1]) : [1, 0, 0], yOf(s) + hop - (t > T_HURT ? 0.05 * ease(prog(t, T_HURT, T_HURT + 0.45)) : 0)); }
  { const c = SHC; c.tag = 'SHORTCUT'; c.tagLift = 0.2; c.tagCol = '#ffcf3a';
    if (t < S_OFF) { const s = Math.max(0.3, beltS(t)); let pose;
      if (t < T_STOP) pose = t < T_GO + 0.3 ? STAND : CHILL(t); else if (t < T_REV) pose = mixPose(CHILL(t), SCARED(t), ease(prog(t, T_STOP, T_STOP + 0.25))); else pose = WOBBLE(t);
      const jolt = t > T_STOP ? 0.25 * pulse(t, T_STOP, 0.12) : 0; c.phoneOn = t > T_GO + 0.3 && t < T_STOP;
      runAt(c, xOf(s) + jolt - 1.2 * (1 - prog(t, 0, T_GO)), EZ, pose, t < T_REV ? nrm3([1, 0, 0.35]) : [1, 0, 0], eY(s) + 0.02); }
    else { const d = t - S_OFF; const x = xOf(0.3) - 1.4 * easeOut(clamp(d / 0.6)); pelAt(c, [x, 0.35 - 0.2 * easeOut(clamp(d / 0.6)), EZ + 0.2], SITG(t), [1, 0, 0.3], nrm3([0.3 * (1 - clamp(d / 0.6)), 1, 0])); }
    if (t > T_REV + 0.6) { c.grey = prog(t, T_REV + 1.0, T_REV + 2.0) * 0.85; if (!CLEAN) { c.tag = 'TOOK THE EASY WAY'; c.tagCol = t > T_REV + 1.8 ? '#a8adb4' : '#fff'; c.tagA = win(t, T_REV + 0.6, S_OFF + 2.0, 0.3); } } } }
// ---------- world animation ----------
function worldAnim(t) { const b = beltS(t); const o = ((b % 1) + 1) % 1;
  for (let k = 0; k < NE; k++) { const m = ESC[k]; const s = k - 1 + o; const sc = clamp(s / 0.8) * clamp((NS + 0.2 - s) / 0.8); m.visible = sc > 0.02; const sv = Math.max(0.02, sc);
    m.position.set(xOf(s) + STW * 0.0, s * STH - STH * 0.5 * sv, EZ); m.scale.set(1, sv, 1); }
  const broke = t > T_STOP; const fl = broke ? (t < T_REV ? (Math.floor(t * 18) % 2 ? 1 : 0.15) : 1) : 1;
  railM.color.set(broke ? 0xff3040 : 0xffd060); railM.emissive.set(broke ? 0xff2030 : 0xffc040); railM.emissiveIntensity = 0.8 * fl;
  signM.opacity = broke ? (Math.floor(t * 6) % 2 ? 1 : 0.25) : 1; }
// ---------- camera ----------
const FX = smoothTable(t => { const d = xOf(disS(t)); const ts = xOf(talS(t)[0]), sc = xOf(beltS(t));
  if (t < T_HURT + 1.4) return lerp(d, Math.max(ts, sc), lerp(0.5, 0.95, prog(t, 2, T_HURT))); if (t < 11.5) return lerp(d, sc, 0.45); return Math.min(d + 0.4, TOPX + 1.6); }, 34);
function CAMF(t) { const fx2 = tb(FX, t); const fy = yOf(clamp(fx2 / STW + 0.5, 0, NS)); const end = ease(prog(t, T_TOP - 0.2, 22)); const d = lerp(11.0, 8.5, end) + 2.0 * win(t, 2.5, 6.6, 1.0) + 0.8 * win(t, 7.0, 11.8, 1.0);
  return { cp: [fx2 - lerp(3.2, 2.0, end), fy + lerp(3.4, 2.4, end), d], look: [fx2 + 0.3, fy + 0.6, -0.6], fov: 46 }; }
function events(t) { if (t > T_STOP && t < T_STOP + 1) { const s = beltS(T_STOP); fx.push(['burst', xOf(s), eY(s) + 0.2, EZ, T_STOP, 50, '#ffd070', 1.0]); fx.push(['burst', xOf(4), eY(4), EZ, T_STOP + 0.1, 40, '#ffb040', 0.8]); }
  for (let k = 0; k < TJN; k++) { const d = T_GO + TJ * (k + 1) - 0.02; if (t > d && t < d + 0.8) fx.push(['dust', xOf(2 * (k + 1)), yOf(2 * (k + 1)), ZT, d, 0.4, '120,130,150']); }
  if (t > T_HURT && t < T_HURT + 1) fx.push(['burst', xOf(16), yOf(16) + 0.3, ZT, T_HURT, 20, '#ffffff', 0.5]);
  if (t > S_OFF && t < S_OFF + 1.2) fx.push(['dust', xOf(0) - 1, 0, EZ, S_OFF + 0.4, 0.8, '140,130,120']);
  if (t > T_TOP && t < T_TOP + 1) fx.push(['burst', TOPX + 1.6, TOPY2 + 0.2, ZD, T_TOP, 50, '#ffffff', 0.9]); }
SHAKE = t => 0.006 + 0.04 * pulse(t, T_STOP, 0.25) + 0.02 * pulse(t, T_REV, 0.2) + 0.015 * pulse(t, T_HURT, 0.2) + (t > T_REV && t < S_OFF ? 0.006 : 0);
function setEnv(t) { const fx2 = tb(FX, t), fy = yOf(clamp(fx2 / STW + 0.5, 0, NS)); keyL.position.set(fx2 - 6, fy + 10, 9); keyL.target.position.set(fx2, fy, 0); keyL.shadow.camera.updateProjectionMatrix(); rimL.position.set(fx2 + 3, fy - 1.5, -2);
  goldL.position.set(fx2, fy + 1.5, EZ - 0.5); goldL.color.set(t > T_STOP ? 0xff3040 : 0xffc060); goldL.intensity = t > T_STOP && t < T_REV ? (Math.floor(t * 18) % 2 ? 10 : 2) : 10;
  const sp = prog(t, T_TOP - 0.1, T_TOP + 0.5); SPOTL.intensity = 200 * sp; SPOTL.position.set(TOPX + 1.6, TOPY2 + 11, ZD + 0.3); SPOTL.target.position.set(TOPX + 1.6, TOPY2, ZD); hemi.intensity = lerp(0.5, 0.35, sp); }
function UI(t) { if (CLEAN) return; const cy = TT ? 300 : 230; const a = win(t, 0.15, 3.4, 0.3); if (a > 0) { topShade(); cap('WHO MAKES IT TO THE TOP?', a, cy, '#fff', 52); }
  const o = win(t, T_STOP + 0.05, T_STOP + 3.0, 0.2); if (o > 0) { topShade(); cap('THE ESCALATOR BROKE.', o, cy, RED, 58); }
  const b = win(t, T_TOP + 0.5, 21.6, 0.3); if (b > 0) { topShade(); cap("THERE'S NO SHORTCUT.", b, cy, '#fff', 52); cap('ONLY STEPS.', b, cy + 70, RED, 60); } }
window.renderFrame = function (t) {
  frameBegin(t); fx = []; fx2 = []; reset(); worldAnim(t); placeAll(t); setEnv(t); events(t);
  render3D(CAMF(t), SHAKE(t), BLOOMK);
  drawFx(t); drawChars(t); drawFx2(t);
  vignette(0.5); UI(t);
  frameEnd(t, 0.2 * pulse(t, T_STOP, 0.12) + 0.25 * pulse(t, T_TOP, 0.25)); overlay('#000', prog(t, 21.4, 22.0));
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
