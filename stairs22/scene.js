// ================= THE BROKEN STAIRS — TALENT teleports, MOTIVATION burns out, DISCIPLINE builds the missing steps. One shot, 22 s =================
renderer.toneMappingExposure = 1.2; const BLOOMK = 0.6; camera.far = 300; camera.updateProjectionMatrix();
const STW = 0.7, STH = 0.4, NS = 25, SWD = 3.2, TOPX = NS * STW, TOPY2 = NS * STH;
const GAP0 = 14, GAP1 = 17, FALLSTEP = 18;
const T_DASH = [1.3, 2.9, 4.5], T_JUMP = 7.5, T_CRACK = 7.9, T_FALL = 8.3, BUILD0 = 10.0, BSTEP = 0.85;
scene.background = canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#030306'); gr.addColorStop(0.5, '#0a0a12'); gr.addColorStop(1, '#14070a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.35})`; g.fillRect(Math.random() * w, Math.random() * h, 1, 1); } });
scene.fog = new THREE.FogExp2(0x07060a, 0.035);
// ---------- stairs ----------
const stoneT = TX(256, 256, (g, w, h) => { g.fillStyle = '#3a3a42'; g.fillRect(0, 0, w, h); speck(g, w, h, 9000, 0.25); cracks(g, w, h, 4, 'rgba(0,0,0,.35)'); }, [1, 1]);
const stoneM = std(0xffffff, 0.85, 0.05, { map: stoneT }), edgeM = EM(0xff2a3d, 2.0);
const numTex = n => canvasTex(128, 128, (g, w, h) => { g.font = '900 84px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,.9)'; g.fillText(String(n), w / 2, h / 2 + 6); });
function makeStep(i, glow = 0) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(STW, 0.55, SWD), glow ? std(0xffffff, 0.8, 0.05, { map: stoneT, emissive: 0xff2a3d, emissiveIntensity: 0 }) : stoneM); b.position.y = -0.275; b.castShadow = b.receiveShadow = true; g.add(b);
  const e = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, SWD), edgeM); e.position.set(-STW / 2, 0, 0); g.add(e);
  const nm = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ map: numTex(i), transparent: true, toneMapped: false })); nm.position.set(0, -0.25, SWD / 2 + 0.005); g.add(nm);
  g.position.set((i - 0.5) * STW, i * STH, 0); scene.add(g); g.box = b; return g; }
const STEPS = []; for (let i = 1; i <= NS; i++) if (i < GAP0 || i > GAP1) STEPS[i] = makeStep(i);
const NEWS = []; for (let i = GAP0; i <= FALLSTEP; i++) { NEWS[i] = makeStep(i, 1); NEWS[i].visible = false; }
{ const base = new THREE.Mesh(new THREE.BoxGeometry(5, 0.6, SWD + 0.6), stoneM); base.position.set(-2.5, -0.3, 0); base.receiveShadow = true; scene.add(base);
  const top = new THREE.Mesh(new THREE.BoxGeometry(6, 0.6, SWD + 1.2), stoneM); top.position.set(TOPX + 3, TOPY2 - 0.3, 0); top.receiveShadow = true; scene.add(top);
  const te = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, SWD + 1.2), edgeM); te.position.set(TOPX, TOPY2, 0); scene.add(te); }
// broken edges: jagged chunks + floating debris in the gap
const DEB = []; for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1 + 0.18 * rnd(i), 0), std(0x3a3a42, 0.9, 0, { flatShading: true })); const x = (GAP0 - 1 + 4.5 * rnd(i + 3)) * STW, y = (GAP0 - 1) * STH - 0.6 - 3 * rnd(i + 5), z = (rnd(i + 7) - 0.5) * SWD; m.position.set(x, y, z); m.userData = { x, y, z, s: rnd(i + 9) }; scene.add(m); DEB.push(m); }
// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0x8a90b8, 0x100808, 0.5); scene.add(hemi);
const keyL = new THREE.DirectionalLight(0xe6ecff, 1.5); keyL.castShadow = true; keyL.shadow.mapSize.set(2048, 2048); Object.assign(keyL.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 60 }); keyL.shadow.bias = -0.0004; scene.add(keyL, keyL.target);
const rimL = new THREE.PointLight(0xff3040, 20, 14, 1.5); scene.add(rimL);
const SPOTL = new THREE.SpotLight(0xffffff, 0, 40, 0.3, 0.5, 1.2); SPOTL.castShadow = true; scene.add(SPOTL, SPOTL.target);
const coneM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
{ const cv = document.createElement('canvas'); cv.width = 4; cv.height = 256; const g = cv.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.3, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,.9)'); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); coneM.map = coneM.alphaMap = new THREE.CanvasTexture(cv); }
const CONEM = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 1.6, 12, 32, 1, true), coneM); scene.add(CONEM);
const auraL = new THREE.PointLight(0xffa030, 0, 6, 1.5); scene.add(auraL); const blinkL = new THREE.PointLight(0x5aa8ff, 0, 6, 1.5); scene.add(blinkL);
// ---------- characters ----------
const DIS = hero, MOT = makeChar(false), TAL = makeChar(false); setBulk(MOT, 0.1); setBulk(TAL, 0.08);
MOT.glowCol = 'rgba(255,160,40,0.8)'; TAL.glowCol = 'rgba(90,170,255,0.7)'; ALL = [DIS, MOT, TAL]; for (const c of ALL) { c.root.scale.setScalar(1.2); c.sz = 1.2; }
const ZD = 0.95, ZM = 0.0, ZT = -0.95;
const xOf = s => (s - 0.5) * STW;
const yOf = s => { if (s <= 0) return 0; if (s >= NS) return TOPY2; const i = Math.floor(s), fr = s - i; return STH * (i + ease(clamp((fr - 0.35) / 0.3))); };
const PLACE = { lean: 0.8, head: 0.25, py: -0.18, L: [0.95, -1.5, 0.15], R: [0.35, -0.7, 0.15], aL: [1.4, 0.15, 0.25, 0], aR: [1.4, 0.15, 0.25, 0] };
const CROSS = { ...STAND, head: -0.12, aL: [0.25, 0.2, 1.9, 0], aR: [0.25, 0.2, 1.9, 0] };
// DISCIPLINE steps
function disS(t) { if (t < 1.0) return 0; if (t < 9.6) return 13 * (t - 1.0) / 8.6; if (t < BUILD0) return 13;
  const B1 = BUILD0 + BSTEP * 5; if (t < B1) { const k = Math.floor((t - BUILD0) / BSTEP), u = (t - BUILD0 - k * BSTEP) / BSTEP; return 13 + k + (u > 0.5 ? ease((u - 0.5) / 0.5) : 0); }
  if (t < 18.8) return 18 + 7 * (t - B1) / (18.8 - B1); return lerp(25, 27.0, ease(prog(t, 18.8, 19.9))); }
const buildU = (t, k) => prog(t, BUILD0 + BSTEP * k + 0.3, BUILD0 + BSTEP * k + 0.48);   // new step k (0..4) grows
// MOTIVATION hops
function motS(t) { if (t < 1.0) return [0, 0]; if (t < 4.6) { const k = Math.floor((t - 1.0) / 0.6), u = (t - 1.0 - k * 0.6) / 0.6; return [2 * k + 2 * ease(u), 0.6 * Math.sin(Math.PI * u)]; } if (t < 6.0) return [12 + (t - 4.6) / 1.4, 0]; return [13, 0]; }
const battery = t => 1 - prog(t, 1.0, 6.1);
// TALENT blinks
function talS(t) { let s = 0; for (const [i, d] of T_DASH.entries()) if (t >= d + 0.15) s = 4 * (i + 1); else if (t >= d) return { s: 4 * i, hid: true };
  if (t < 5.6) return { s }; if (t < 6.6) return { s: 12 + (t - 5.6) }; if (t < T_JUMP) return { s: 13 }; if (t < T_JUMP + 0.15) return { s: 13, hid: true }; return { s: FALLSTEP }; }
function placeAll(t) {
  { const c = DIS; c.tag = 'DISCIPLINE'; c.tagCol = RED; c.glowK = 0.45 + 0.4 * prog(t, 19.0, 19.8); const s = disS(t); let pose = gaitPose(t * 7.0, false); pose.lean = 0.14; pose.head = -0.05;
    if (t < 1.0 || (t >= 9.6 && t < BUILD0)) pose = { ...STAND, head: t > 9.6 ? 0.25 : -0.1 };
    if (t >= BUILD0 && t < BUILD0 + BSTEP * 5) { const k = Math.floor((t - BUILD0) / BSTEP), u = (t - BUILD0 - k * BSTEP) / BSTEP; pose = u < 0.5 ? mixPose(STAND, PLACE, Math.sin(Math.PI * u / 0.5) * 0.5 + (u > 0.1 && u < 0.4 ? 0.5 : 0)) : gaitPose(t * 9, false); }
    if (t > 19.9) pose = { ...STAND, head: -0.12, lean: -0.03 };
    runAt(c, xOf(s) - 0.9 * (1 - prog(t, 0, 1.0)), ZD, pose, t > 19.9 ? nrm3([0.2, 0, 1]) : [1, 0, 0], yOf(s)); }
  { const c = MOT; c.tag = 'MOTIVATION'; c.tagLift = 0.2; c.tagCol = '#ffb030'; const [s, hop] = motS(t); const b = battery(t); c.aura = t < 6.2 ? (t < 4.6 ? 1 : 0.5 + 0.5 * Math.sin(t * 40)) * Math.max(0.15, b) : 0; c.bat = b;
    let pose; if (t < 1.0) pose = { ...STAND, lean: 0.2, aL: [0.3, 0.3, 1.6, 0], aR: [0.3, 0.3, 1.6, 0] }; else if (t < 4.6) pose = mixPose({ ...JUMP }, { ...STAND, py: -0.12, lean: 0.3 }, 1 - Math.sin(Math.PI * clamp(((t - 1.0) % 0.6) / 0.6)));
    else if (t < 6.0) pose = gaitPose(t * 4, false); else if (t < 6.6) pose = TIRED(t); else pose = { ...SITG(t), head: 0.35 };
    c.glowCol = c.aura > 0.05 ? 'rgba(255,150,30,0.85)' : 'rgba(255,255,255,0.2)'; c.glowK = 0.3 + 0.6 * c.aura; c.grey = prog(t, 6.8, 8.0) * 0.8; c.tagA = 1 - prog(t, 9.0, 9.6);
    runAt(c, xOf(s) - 1.7 * (1 - prog(t, 0, 1.0)) + (t > 6.6 ? -0.15 : 0), ZM, pose, [1, 0, t > 6.6 ? 0.6 : 0], yOf(s) + hop - (t > 6.6 ? 0.1 : 0)); }
  { const c = TAL; c.tag = 'TALENT'; c.tagLift = 0.4; c.tagCol = '#7ab8ff'; const st = talS(t);
    if (t >= T_FALL) { const dt = t - T_FALL, y = FALLSTEP * STH - 6 * dt * dt - 0.6 * dt; if (dt > 1.6) { c.root.visible = false; return; } runAt(c, xOf(FALLSTEP) + 0.3 * dt, ZT, FLAIL_P, [1, 0, 0.3], y); c.alpha = 1 - prog(dt, 1.0, 1.6); return; }
    if (st.hid) return;
    let pose = CROSS; if (t > 5.6 && t < 6.6) pose = gaitPose(t * 6, false); if (t > 6.6 && t < T_JUMP) pose = { ...STAND, head: 0.2, lean: 0.05 };
    if (t > T_JUMP + 0.15 && t < T_CRACK) pose = { ...POINTP(t), aR: [1.3, 0.1, 0.1, 0] }; if (t >= T_CRACK) pose = SCARED(t);
    runAt(c, xOf(st.s) - 2.5 * (1 - prog(t, 0, 1.3)), ZT, pose, t > T_JUMP + 0.15 && t < T_CRACK ? [-1, 0, 0.4] : [1, 0, 0], yOf(st.s) + (t >= T_CRACK ? 0.03 * Math.sin(t * 60) : 0)); } }
const nrm3 = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
// ---------- world animation ----------
function worldAnim(t) {
  const s18 = STEPS[FALLSTEP]; if (t < T_CRACK) s18.position.set(xOf(FALLSTEP), FALLSTEP * STH, 0); else if (t < T_FALL) s18.position.set(xOf(FALLSTEP) + 0.02 * Math.sin(t * 70), FALLSTEP * STH, 0);
  else { const dt = t - T_FALL; s18.position.set(xOf(FALLSTEP) + 0.2 * dt, FALLSTEP * STH - 6 * dt * dt, 0); s18.rotation.set(0.5 * dt, 0, -0.8 * dt); s18.visible = dt < 2.5; }
  for (let k = 0; k < 5; k++) { const i = GAP0 + k, m = NEWS[i], u = buildU(t, k); m.visible = u > 0; if (u > 0) { m.scale.set(1, 0.2 + 0.8 * easeOut(u), lerp(0.6, 1, easeOut(u))); m.box.material.emissiveIntensity = 2.2 * (1 - prog(t, BUILD0 + BSTEP * k + 0.48, BUILD0 + BSTEP * k + 1.6)) + 0.25; } }
  for (const m of DEB) { const d = m.userData; m.position.set(d.x, d.y + 0.25 * Math.sin(t * (0.8 + d.s) + d.s * 6), d.z); m.rotation.set(t * (0.3 + d.s), t * 0.4, 0); } }
// ---------- camera: one continuous shot following the action ----------
const FX = smoothTable(t => { const d = xOf(disS(t)); if (t < 5.6) return lerp(d, xOf(motS(t)[0]), 0.55); if (t < 9.6) return lerp(lerp(d, xOf(12), 0.55), xOf(15.8), ease(prog(t, 5.6, 7.2))); if (t < 14.5) return xOf(15.5); return Math.min(d + 0.6, TOPX + 1.6); }, 30);
function CAMF(t) { const fx2 = tb(FX, t); const fy = yOf(clamp(fx2 / STW + 0.5, 0, NS)); const end = ease(prog(t, 19.2, 22)); const d = lerp(11.5, 8.5, end) + 1.2 * win(t, 6.5, 10.5, 1.2);
  return { cp: [fx2 - lerp(3.2, 2.0, end), fy + lerp(3.4, 2.4, end), d], look: [fx2 + 0.3, fy + 0.6, 0], fov: 45 }; }
// ---------- 2D powers ----------
const KX2 = window.EXTRA;
window.EXTRA = (c, P, r, k, ol) => { KX2(c, P, r, k, ol); const t = T_;
  if (c.aura > 0.02) { octx.save(); octx.globalCompositeOperation = 'lighter'; const cx = (P.head.x + P.pel.x) / 2, cy = (P.head.y + P.pel.y) / 2; const R0 = r * 4.2;
    const g = octx.createRadialGradient(cx, cy, r * 0.5, cx, cy, R0); g.addColorStop(0, `rgba(255,170,40,${0.35 * c.aura})`); g.addColorStop(1, 'rgba(255,80,0,0)'); octx.fillStyle = g; octx.fillRect(cx - R0, cy - R0, R0 * 2, R0 * 2);
    for (let i = 0; i < 7; i++) { const p = (t * 2.2 + i / 7) % 1, a = (rnd(i) - 0.5) * 1.6; const fx = cx + Math.sin(a) * r * 1.6 + Math.sin(t * 9 + i) * r * 0.2, fy = cy + r * 1.5 - p * r * 5; const rr = r * (0.9 - 0.7 * p);
      const gg = octx.createRadialGradient(fx, fy, 0, fx, fy, rr); gg.addColorStop(0, `rgba(255,230,140,${0.8 * (1 - p) * c.aura})`); gg.addColorStop(1, 'rgba(255,90,0,0)'); octx.fillStyle = gg; octx.fillRect(fx - rr, fy - rr, rr * 2, rr * 2); } octx.restore(); }
  if (c === MOT && c.bat !== undefined && T_ > 0.5 && T_ < 7.2 && !CLEAN) { const w = r * 2.6, h = r * 0.5, x = P.head.x - w / 2, y = P.head.y - r - 0.42 * k; const b = c.bat; octx.save(); octx.globalAlpha = 1 - prog(T_, 6.6, 7.2);
    octx.fillStyle = 'rgba(0,0,0,.75)'; octx.strokeStyle = '#fff'; octx.lineWidth = 2; octx.beginPath(); octx.roundRect(x, y, w, h, h / 3); octx.fill(); octx.stroke(); octx.fillRect(x + w, y + h * 0.25, h * 0.25, h * 0.5);
    octx.fillStyle = b > 0.5 ? '#3ad07a' : b > 0.2 ? '#ffcf3a' : (Math.sin(T_ * 20) > 0 ? '#ff2a3d' : '#600'); octx.fillRect(x + 3, y + 3, Math.max(0, (w - 6) * b), h - 6); octx.restore(); } };
function blinkFX(t) { for (const [i, d] of [...T_DASH, T_JUMP].entries()) { const tt = t - d; if (tt < 0 || tt > 0.45) continue; const s0 = i < 3 ? 4 * i : 13, s1 = i < 3 ? 4 * (i + 1) : FALLSTEP;
    const a = scrW(xOf(s0), yOf(s0) + 0.9, ZT), b = scrW(xOf(s1), yOf(s1) + 0.9, ZT); const u = clamp(tt / 0.15); octx.save(); octx.globalCompositeOperation = 'lighter'; octx.globalAlpha = 1 - prog(tt, 0.15, 0.45); octx.lineCap = 'round';
    for (const [w, col] of [[26, 'rgba(60,140,255,.35)'], [10, 'rgba(140,200,255,.8)'], [3, '#fff']]) { octx.strokeStyle = col; octx.lineWidth = w; octx.beginPath(); octx.moveTo(a.x, a.y); octx.lineTo(lerp(a.x, b.x, u), lerp(a.y, b.y, u)); octx.stroke(); } octx.restore(); } }
function events(t) { for (const [i, d] of [...T_DASH, T_JUMP].entries()) { const s0 = i < 3 ? 4 * i : 13, s1 = i < 3 ? 4 * (i + 1) : FALLSTEP; if (t > d && t < d + 0.9) { fx.push(['burst', xOf(s0), yOf(s0) + 0.8, ZT, d, 24, '#7ab8ff', 0.6]); fx.push(['burst', xOf(s1), yOf(s1) + 0.8, ZT, d + 0.15, 30, '#a8d4ff', 0.7]); } }
  for (let k = 0; k < 6; k++) { const d = 1.0 + 0.6 * k + 0.55; if (t > d && t < d + 0.9) fx.push(['burst', xOf(2 * k + 2), yOf(2 * k + 2) + 0.2, ZM, d, 18, '#ffb040', 0.5]); }
  if (t > 6.1 && t < 7.0) fx.push(['dust', xOf(13), yOf(13) + 0.6, ZM, 6.1, 0.5, '90,90,90']);
  if (t > T_CRACK && t < T_FALL + 1) fx.push(['dust', xOf(FALLSTEP), FALLSTEP * STH, 0, T_FALL, 1.0, '120,110,110']);
  for (let k = 0; k < 5; k++) { const d = BUILD0 + BSTEP * k + 0.3; if (t > d && t < d + 0.9) fx.push(['burst', xOf(GAP0 + k), yOf(GAP0 + k), ZD - 0.3, d, 30, '#ff4a5a', 0.6]); }
  if (t > 19.4 && t < 20.4) fx.push(['burst', TOPX + 1.6, TOPY2 + 0.2, ZD, 19.4, 50, '#ffffff', 0.9]); }
SHAKE = t => 0.04 * pulse(t, T_FALL, 0.25) + 0.012 * pulse(t, T_CRACK, 0.2) + [0, 1, 2, 3, 4].reduce((a, k) => a + 0.015 * pulse(t, BUILD0 + BSTEP * k + 0.48, 0.12), 0);
function setEnv(t) { const fx2 = tb(FX, t), fy = yOf(clamp(fx2 / STW + 0.5, 0, NS)); keyL.position.set(fx2 - 6, fy + 10, 9); keyL.target.position.set(fx2, fy, 0); keyL.shadow.camera.updateProjectionMatrix(); rimL.position.set(fx2 + 3, fy - 1.5, -2);
  const [ms] = motS(t); auraL.position.set(xOf(ms), yOf(ms) + 1.0, ZM + 0.3); auraL.intensity = 18 * (MOT.aura || 0);
  const tb2 = [...T_DASH, T_JUMP].reduce((a, d) => a + pulse(t, d + 0.15, 0.2), 0); const ts = talS(t).s; blinkL.position.set(xOf(ts), yOf(ts) + 1, ZT + 0.4); blinkL.intensity = 25 * tb2;
  const sp = prog(t, 19.3, 19.9); SPOTL.intensity = 380 * sp; SPOTL.position.set(TOPX + 1.6, TOPY2 + 11, ZD + 0.3); SPOTL.target.position.set(TOPX + 1.6, TOPY2, ZD); CONEM.position.set(TOPX + 1.6, TOPY2 + 6, ZD); coneM.opacity = 0.07 * sp; hemi.intensity = lerp(0.5, 0.32, sp); }
function UI(t) { if (CLEAN) return; const cy = TT ? 300 : 230; const a = win(t, 0.15, 2.6, 0.3); if (a > 0) { topShade(); cap('WHO MAKES IT TO THE TOP?', a, cy, '#fff', 52); }
  const b = win(t, 19.9, 21.6, 0.3); if (b > 0) { topShade(); cap('NO TALENT. NO HYPE.', b, cy, '#fff', 50); cap('JUST ONE MORE STEP.', b, cy + 70, RED, 56); } }
window.renderFrame = function (t) {
  frameBegin(t); fx = []; fx2 = []; reset(); worldAnim(t); placeAll(t); setEnv(t); events(t);
  render3D(CAMF(t), 0.006 + SHAKE(t), BLOOMK);
  drawFx(t); drawChars(t); blinkFX(t); drawFx2(t);
  vignette(0.5); UI(t);
  frameEnd(t, 0.12 * [...T_DASH, T_JUMP].reduce((a, d) => a + pulse(t, d, 0.08), 0) + 0.25 * pulse(t, 19.4, 0.25)); overlay('#000', prog(t, 21.4, 22.0));
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
