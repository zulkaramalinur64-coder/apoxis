// ================= THE LIGHTS WENT OUT — LUCK waits for the light, TALENT sprints blind and tumbles, DISCIPLINE lights each step himself. One shot, 22 s =================
renderer.toneMappingExposure = 1.2; const BLOOMK = 0.7; camera.far = 300; camera.updateProjectionMatrix();
const STW = 0.7, STH = 0.4, NS = 25, SWD = 3.2, TOPX = NS * STW, TOPY2 = NS * STH;
const T_GO = 1.0, T_OUT = 4.5, T_TRIP = 6.7, T_TOP = 19.4;
scene.background = canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#030306'); gr.addColorStop(0.5, '#0a0a12'); gr.addColorStop(1, '#14070a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.35})`; g.fillRect(Math.random() * w, Math.random() * h, 1, 1); } });
const BG0 = scene.background; scene.fog = new THREE.FogExp2(0x07060a, 0.035);
// ---------- stairs ----------
const stoneT = TX(256, 256, (g, w, h) => { g.fillStyle = '#3a3a42'; g.fillRect(0, 0, w, h); speck(g, w, h, 9000, 0.25); cracks(g, w, h, 4, 'rgba(0,0,0,.35)'); }, [1, 1]);
const stoneM = std(0xffffff, 0.85, 0.05, { map: stoneT });
const numTex = n => canvasTex(128, 128, (g, w, h) => { g.font = '900 84px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,.9)'; g.fillText(String(n), w / 2, h / 2 + 6); });
const STEPS = [];
for (let i = 1; i <= NS; i++) { const g = new THREE.Group(); const mat = std(0xffffff, 0.85, 0.05, { map: stoneT, emissive: 0xff2a3d, emissiveIntensity: 0 }); const b = new THREE.Mesh(new THREE.BoxGeometry(STW, 0.55, SWD), mat); b.position.y = -0.275; b.castShadow = b.receiveShadow = true; g.add(b);
  const em = EM(0xff2a3d, 0.0); const e = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, SWD), em); e.position.set(-STW / 2, 0, 0); g.add(e);
  const nmM = new THREE.MeshBasicMaterial({ map: numTex(i), transparent: true, toneMapped: false }); const nm = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), nmM); nm.position.set(0, -0.25, SWD / 2 + 0.005); g.add(nm);
  g.position.set((i - 0.5) * STW, i * STH, 0); scene.add(g); STEPS[i] = { g, mat, em, nmM }; }
{ const base = new THREE.Mesh(new THREE.BoxGeometry(5, 0.6, SWD + 0.6), stoneM); base.position.set(-2.5, -0.3, 0); base.receiveShadow = true; scene.add(base);
  const top = new THREE.Mesh(new THREE.BoxGeometry(6, 0.6, SWD + 1.2), stoneM); top.position.set(TOPX + 3, TOPY2 - 0.3, 0); top.receiveShadow = true; scene.add(top); }
// lamp posts along the back edge (they die at T_OUT)
const LAMPS = []; const lampM = EM(0xfff2d0, 3.0), poleM = MET(0x22232a, 0.5, 0.6);
for (let i = 2; i <= NS + 2; i += 5) { const x = (i - 0.5) * STW, y = Math.min(i, NS) * STH; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.2, 8), poleM); p.position.set(x, y + 1.1, -SWD / 2 - 0.1); p.castShadow = true; scene.add(p);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), lampM); b.position.set(x, y + 2.25, -SWD / 2 - 0.1); scene.add(b); const L = new THREE.PointLight(0xffe8c0, 6, 7, 1.6); L.position.set(x, y + 2.1, -SWD / 2 + 0.3); scene.add(L); LAMPS.push({ L, x, y }); }
// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0x8a90b8, 0x100808, 0.5); scene.add(hemi);
const keyL = new THREE.DirectionalLight(0xe6ecff, 1.5); keyL.castShadow = true; keyL.shadow.mapSize.set(2048, 2048); Object.assign(keyL.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 60 }); keyL.shadow.bias = -0.0004; scene.add(keyL, keyL.target);
const footL = new THREE.PointLight(0xff3040, 0, 4.5, 1.4); scene.add(footL);
const phoneL = new THREE.PointLight(0xbcd4ff, 0, 3.5, 1.5); scene.add(phoneL);
const sunL = new THREE.DirectionalLight(0xffb070, 0); sunL.position.set(TOPX + 20, TOPY2 + 4, -10); sunL.target.position.set(TOPX, TOPY2, 0); scene.add(sunL, sunL.target);
const sunM = new THREE.Mesh(new THREE.CircleGeometry(4, 40), new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0, toneMapped: false, fog: false })); sunM.position.set(TOPX + 14, TOPY2 - 3.5, -45); scene.add(sunM);
const SUNBG = canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b0a1e'); gr.addColorStop(0.3, '#3a1a2a'); gr.addColorStop(0.44, '#ff8a40'); gr.addColorStop(0.47, '#5a2418'); gr.addColorStop(1, '#0a0606'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
// ---------- characters ----------
const DIS = hero, LUCK = makeChar(false), TAL = makeChar(false); setBulk(LUCK, 0.12); setBulk(TAL, 0.08);
TAL.glowCol = 'rgba(90,170,255,0.7)'; LUCK.glowCol = 'rgba(90,230,130,0.7)'; ALL = [DIS, LUCK, TAL]; for (const c of ALL) { c.root.scale.setScalar(1.2); c.sz = 1.2; }
const ZD = 0.95, ZL = 0.0, ZT = -0.95;
const xOf = s => (s - 0.5) * STW;
const yOf = s => { if (s <= 0) return 0; if (s >= NS) return TOPY2; const i = Math.floor(s), fr = s - i; return STH * (i + ease(clamp((fr - 0.35) / 0.3))); };
const nrm3 = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const POCKET = { ...STAND, lean: -0.05, head: -0.15, aL: [-0.15, 0.55, 0, 1.9], aR: [-0.15, 0.55, 0, 1.9] };
const PHONEUP = t => ({ ...SITG(t), head: -0.35, aR: [2.5, 0.25, 0.1, 0] });
const FEEL = t => ({ ...STAND, lean: 0.12, head: 0.25, L: [0.55 + 0.1 * Math.sin(t * 5), -0.2, 0.14], aL: [0.9, 0.5, 0.3, 0], aR: [0.9, 0.5, 0.3, 0] });
const SPRAWL = { lean: 0, head: 0.25, L: [0.25, -0.35, 0.18], R: [-0.15, -0.1, 0.22], aL: [2.4, 0.6, 0.2, 0], aR: [1.2, 0.9, 0.4, 0] };
// DISCIPLINE: steady, pauses in the dark, then step by step (each step lights up)
const DPACE = 1.5, D_PAUSE0 = 4.6, D_PAUSE1 = 5.6;
function disS(t) { if (t < T_GO) return 0; const a = DPACE * (Math.min(t, D_PAUSE0) - T_GO); if (t < D_PAUSE1) return a; const rate = (NS - a) / (T_TOP - 0.4 - D_PAUSE1); if (t < T_TOP - 0.4) return a + rate * (t - D_PAUSE1); return lerp(NS, NS + 2.5, ease(prog(t, T_TOP - 0.4, T_TOP + 0.6))); }
const disArrive = []; { for (let i = 1; i <= NS; i++) { let lo = 0, hi = 22; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (disS(m) >= i - 0.4) hi = m; else lo = m; } disArrive[i] = hi; } }
// LUCK: casual walk, freezes in the dark, sits and waits with the phone up
function luckS(t) { if (t < T_GO) return 0; if (t < T_OUT) return 2.0 * (t - T_GO); return 7.0; }
// TALENT: sprints, keeps sprinting blind, trips on 15 and tumbles down
function talS(t) { if (t < T_GO) return 0; if (t < T_OUT) return 3.0 * (t - T_GO); if (t < T_TRIP) return 10.5 + 2.0 * (t - T_OUT); return 14.9; }
const TUMBLE = 2.2, TUMB_TO = 5.5;
function placeAll(t) {
  for (const c of ALL) c.tagA = 1;
  { const c = DIS; c.tag = 'DISCIPLINE'; c.tagCol = RED; c.glowK = 0.45 + 0.35 * prog(t, T_TOP, T_TOP + 0.6); const s = disS(t); let pose = gaitPose(t * 7.0, false); pose.lean = 0.14; pose.head = -0.05;
    if (t < T_GO) pose = { ...STAND, head: -0.1 }; else if (t > D_PAUSE0 && t < D_PAUSE1) pose = FEEL(t);
    if (t > T_TOP + 0.6) pose = { ...STAND, head: -0.15, lean: -0.03 };
    runAt(c, xOf(s) - 0.9 * (1 - prog(t, 0, T_GO)), ZD, pose, t > T_TOP + 0.6 ? nrm3([0.25, 0, 1]) : [1, 0, 0], yOf(s)); }
  { const c = LUCK; c.tag = 'LUCK'; c.tagLift = 0.2; c.tagCol = '#6ee08a'; const s = luckS(t); let pose;
    if (t < T_GO) pose = POCKET; else if (t < T_OUT) { pose = gaitPose(t * 5.5, false); pose.aL = POCKET.aL; pose.aR = POCKET.aR; pose.head = -0.2; }
    else if (t < 5.4) pose = SCARED(t); else pose = mixPose(SCARED(t), PHONEUP(t), ease(prog(t, 5.4, 5.9)));
    c.phoneOn = t > 5.7; c.grey = prog(t, 8.5, 9.6) * 0.85;
    if (t > 8.0 && !CLEAN) { c.tag = 'WAITING FOR THE LIGHTS'; c.tagCol = t > 9.0 ? '#a8adb4' : '#fff'; c.tagA = win(t, 8.0, 12.5, 0.3); }
    c.glowK = t < T_OUT ? 0.4 : 0.15;
    runAt(c, xOf(s) - 1.7 * (1 - prog(t, 0, T_GO)) + (t > 5.4 ? -0.18 * ease(prog(t, 5.4, 5.9)) : 0), ZL, pose, t > 5.4 ? nrm3([1, 0, 0.7]) : [1, 0, 0], yOf(s) - (t > 5.4 ? 0.08 * ease(prog(t, 5.4, 5.9)) : 0)); }
  { const c = TAL; c.tag = 'TALENT'; c.tagLift = 0.4; c.tagCol = '#7ab8ff'; c.glowK = t < T_OUT ? 0.4 : 0.2;
    if (t < T_TRIP) { let pose = t < T_GO ? { ...STAND, head: -0.12, aL: [0.25, 0.2, 1.9, 0], aR: [0.25, 0.2, 1.9, 0] } : gaitPose(t * 11, true); if (t > T_GO) { pose.lean = 0.32; pose.head = -0.15; }
      runAt(c, xOf(talS(t)) - 2.5 * (1 - prog(t, 0, T_GO)), ZT, pose, [1, 0, 0], yOf(talS(t))); return; }
    const d = t - T_TRIP;
    if (d < TUMBLE) { const u = d / TUMBLE, e = 1 - Math.pow(1 - u, 1.6); const s = lerp(15.2, TUMB_TO, e); const ang = -Math.PI * 0.5 - 4.2 * Math.PI * e; const up = [Math.cos(ang + Math.PI / 2) * -1, Math.sin(ang + Math.PI / 2), 0];
      const bounce = 0.35 * Math.abs(Math.sin(e * Math.PI * 6)) * (1 - u);
      pelAt(c, [xOf(s), STH * s + 0.4 + bounce, ZT], d < 0.25 ? mixPose(gaitPose(t * 11, true), FLAIL_P, d / 0.25) : TUCK, nrm3([up[1], -up[0], 0]), up); return; }
    pelAt(c, [xOf(TUMB_TO) + 0.1, STH * TUMB_TO + 0.12, ZT], SPRAWL, [0, 1, 0.15], [-0.85, 0.35, 0]);
    c.grey = prog(d, TUMBLE + 0.6, TUMBLE + 1.6) * 0.85; if (d > TUMBLE + 0.6 && !CLEAN) { c.tag = 'TOO FAST'; c.tagCol = d > TUMBLE + 1.4 ? '#a8adb4' : '#fff'; c.tagA = win(t, T_TRIP + TUMBLE + 0.6, T_TRIP + TUMBLE + 4.5, 0.3); } } }
// ---------- world animation ----------
function worldAnim(t) {
  const dark = prog(t, T_OUT, T_OUT + 0.12), sun = prog(t, T_TOP - 0.2, T_TOP + 1.2);
  for (let i = 1; i <= NS; i++) { const S = STEPS[i]; const a = disArrive[i]; const lit = t > a ? Math.max(0.35, 2.6 * Math.exp(-(t - a) * 1.6)) : 0; const on = dark * (t > D_PAUSE1 - 0.2 ? 1 : 0);
    S.mat.emissiveIntensity = lit * on * 0.55; S.em.emissiveIntensity = lit * on * 2.2; S.nmM.opacity = lerp(1, t > a && on ? 1 : 0.08, dark); } }
function lampLevel(t) { if (t < T_OUT - 0.5) return 1; if (t < T_OUT) { const k = Math.floor(t * 30); return rnd(k * 3.1) > 0.45 ? 1 : 0.1; } return 0; }
// ---------- camera ----------
const FX = smoothTable(t => { const d = xOf(disS(t)); if (t < T_OUT) return lerp(d, xOf(talS(t)), 0.45); if (t < T_TRIP + 3.8) return lerp(lerp(d, xOf(talS(Math.min(t, T_TRIP))), 0.45), xOf(8.5), ease(prog(t, T_TRIP - 0.3, T_TRIP + 1.2))); return Math.min(d + 0.5, TOPX + 1.6); }, 30);
function CAMF(t) { const fx2 = tb(FX, t); const fy = yOf(clamp(fx2 / STW + 0.5, 0, NS)); const end = ease(prog(t, T_TOP - 0.2, 22)); const d = lerp(11.5, 8.5, end) + 1.5 * win(t, T_TRIP - 0.5, T_TRIP + 3.2, 1.0);
  return { cp: [fx2 - lerp(3.2, 2.0, end), fy + lerp(3.4, 2.4, end), d], look: [fx2 + 0.3, fy + 0.6, 0], fov: 45 }; }
function events(t) {
  if (t > T_TRIP && t < T_TRIP + 1) fx.push(['dust', xOf(15), 15 * STH, ZT, T_TRIP, 0.6, '110,110,120']);
  if (t > T_TRIP + TUMBLE && t < T_TRIP + TUMBLE + 1) fx.push(['dust', xOf(TUMB_TO), TUMB_TO * STH, ZT, T_TRIP + TUMBLE, 0.8, '110,110,120']);
  for (let i = 1; i <= NS; i++) { const a = disArrive[i]; if (a > D_PAUSE1 - 0.2 && t > a && t < a + 0.8) fx.push(['burst', xOf(i), i * STH + 0.02, ZD, a, 14, '#ff4a5a', 0.4]); }
  if (t > T_TOP && t < T_TOP + 1) fx.push(['burst', TOPX + 1.6, TOPY2 + 0.2, ZD, T_TOP, 50, '#ffd0a0', 0.9]); }
SHAKE = t => 0.03 * pulse(t, T_TRIP + TUMBLE, 0.25) + 0.01 * pulse(t, T_OUT, 0.3);
function setEnv(t) { const fx2 = tb(FX, t), fy = yOf(clamp(fx2 / STW + 0.5, 0, NS)); const lamp = lampLevel(t), dark = 1 - lamp, sun = prog(t, T_TOP - 0.2, T_TOP + 1.2);
  keyL.position.set(fx2 - 6, fy + 10, 9); keyL.target.position.set(fx2, fy, 0); keyL.shadow.camera.updateProjectionMatrix();
  keyL.intensity = lerp(1.5 * lamp + 0.05, 1.2, sun); hemi.intensity = lerp(0.5 * lamp + 0.05, 0.4, sun); lampM.emissiveIntensity = 3 * lamp; for (const l of LAMPS) l.L.intensity = 6 * lamp;
  const s = disS(t); footL.position.set(xOf(s), yOf(s) + 0.5, ZD + 0.4); footL.intensity = dark * (t > D_PAUSE1 - 0.2 ? 9 : 2) * (1 - sun);
  phoneL.position.set(xOf(7) - 0.1, 7 * STH + 1.0, ZL + 0.3); phoneL.intensity = LUCK.phoneOn ? 2.5 * (1 - prog(t, 12, 14)) : 0;
  sunL.intensity = 2.2 * sun; sunM.material.opacity = sun; scene.background = sun > 0.02 ? SUNBG : BG0; scene.fog.color.setRGB(lerp(0.027, 0.12, sun), lerp(0.024, 0.05, sun), lerp(0.04, 0.05, sun)); }
function UI(t) { if (CLEAN) return; const cy = TT ? 300 : 230; const a = win(t, 0.15, 3.6, 0.3); if (a > 0) { topShade(); cap('WHO MAKES IT TO THE TOP?', a, cy, '#fff', 52); }
  const o = win(t, T_OUT + 0.1, 7.4, 0.25); if (o > 0) { topShade(); cap('THE LIGHTS WENT OUT.', o, cy, RED, 58); }
  const b = win(t, T_TOP + 0.5, 21.6, 0.3); if (b > 0) { topShade(); cap("YOU DON'T NEED TO SEE THE TOP.", b, cy, '#fff', 46); cap('JUST THE NEXT STEP.', b, cy + 70, RED, 56); } }
window.renderFrame = function (t) {
  frameBegin(t); fx = []; fx2 = []; reset(); worldAnim(t); placeAll(t); setEnv(t); events(t);
  render3D(CAMF(t), 0.006 + SHAKE(t), BLOOMK);
  drawFx(t); drawChars(t); drawFx2(t);
  vignette(0.5 + 0.2 * prog(t, T_OUT, T_OUT + 0.2) * (1 - prog(t, T_TOP, T_TOP + 1))); UI(t);
  frameEnd(t, 0.3 * pulse(t, T_TOP, 0.3)); overlay('#000', prog(t, 21.4, 22.0));
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
