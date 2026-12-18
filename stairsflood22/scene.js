// ================= THE WATER IS RISING — FAME stops for a selfie, MONEY won't drop his gold, DISCIPLINE keeps climbing. One shot, 22 s =================
renderer.toneMappingExposure = 1.25; const BLOOMK = 0.6; camera.far = 300; camera.updateProjectionMatrix();
const STW = 0.7, STH = 0.4, NS = 25, SWD = 3.2, TOPX = NS * STW, TOPY2 = NS * STH;
const T_GO = 1.0, T_TOP = 19.4;
scene.background = canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#04050c'); gr.addColorStop(0.55, '#0b1020'); gr.addColorStop(1, '#160a10'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.4})`; g.fillRect(Math.random() * w, Math.random() * h * 0.6, 1, 1); } });
scene.fog = new THREE.FogExp2(0x070810, 0.03);
// ---------- stairs ----------
const stoneT = TX(256, 256, (g, w, h) => { g.fillStyle = '#3a3a42'; g.fillRect(0, 0, w, h); speck(g, w, h, 9000, 0.25); cracks(g, w, h, 4, 'rgba(0,0,0,.35)'); }, [1, 1]);
const stoneM = std(0xffffff, 0.85, 0.05, { map: stoneT }), edgeM = EM(0xff2a3d, 2.0);
const numTex = n => canvasTex(128, 128, (g, w, h) => { g.font = '900 84px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,.9)'; g.fillText(String(n), w / 2, h / 2 + 6); });
for (let i = 1; i <= NS; i++) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(STW, 0.55, SWD), stoneM); b.position.y = -0.275; b.castShadow = b.receiveShadow = true; g.add(b);
  const e = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, SWD), edgeM); e.position.set(-STW / 2, 0, 0); g.add(e);
  const nm = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ map: numTex(i), transparent: true, toneMapped: false })); nm.position.set(0, -0.25, SWD / 2 + 0.005); g.add(nm);
  g.position.set((i - 0.5) * STW, i * STH, 0); scene.add(g); }
{ const col = new THREE.Mesh(new THREE.BoxGeometry(TOPX + 6, TOPY2 + 4, 0.4), std(0x1a1b22, 0.9)); col.position.set(TOPX / 2, TOPY2 / 2 - 2.2, -SWD / 2 - 0.2); scene.add(col);   // wall behind
  const base = new THREE.Mesh(new THREE.BoxGeometry(5, 0.6, SWD + 0.6), stoneM); base.position.set(-2.5, -0.3, 0); base.receiveShadow = true; scene.add(base);
  const top = new THREE.Mesh(new THREE.BoxGeometry(6, 0.6, SWD + 1.2), stoneM); top.position.set(TOPX + 3, TOPY2 - 0.3, 0); top.receiveShadow = true; scene.add(top);
  const te = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, SWD + 1.2), edgeM); te.position.set(TOPX, TOPY2, 0); scene.add(te); }
// ---------- water ----------
const WG = new THREE.PlaneGeometry(90, 60, 120, 80); WG.rotateX(-Math.PI / 2); const WP0 = WG.attributes.position.array.slice();
const waterM = new THREE.MeshStandardMaterial({ color: 0x2a5f86, roughness: 0.18, metalness: 0.25, transparent: true, opacity: 0.86, emissive: 0x0c3050, emissiveIntensity: 0.8 });
const WATER = new THREE.Mesh(WG, waterM); WATER.position.set(TOPX / 2, 0, 8); WATER.receiveShadow = true; scene.add(WATER);
const foamM = new THREE.MeshBasicMaterial({ color: 0xcfe4ff, transparent: true, opacity: 0.22, depthWrite: false });
const FOAM = new THREE.Mesh(new THREE.PlaneGeometry(1, SWD + 0.2), foamM); FOAM.rotation.x = -Math.PI / 2; scene.add(FOAM);
const disY = t => { const s = disS(t); return yOf(s); };
function waterY(t) { if (t < 1.5) return -0.7; const w = -0.7 + 0.55 * (t - 1.5) - 0.5 * prog(t, 1.5, 4.0); return Math.min(w, TOPY2 - 1.15); }
// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0x8a9ad8, 0x100808, 0.5); scene.add(hemi);
const keyL = new THREE.DirectionalLight(0xdfe8ff, 1.6); keyL.castShadow = true; keyL.shadow.mapSize.set(2048, 2048); Object.assign(keyL.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 60 }); keyL.shadow.bias = -0.0004; scene.add(keyL, keyL.target);
const rimL = new THREE.PointLight(0xff3040, 20, 14, 1.5); scene.add(rimL);
const waterL = new THREE.PointLight(0x4a8aff, 3, 6, 1.5); scene.add(waterL);
const SPOTL = new THREE.SpotLight(0xffffff, 0, 40, 0.3, 0.5, 1.2); SPOTL.castShadow = true; scene.add(SPOTL, SPOTL.target);
// ---------- characters ----------
const DIS = hero, FAME = makeChar(false), MONEY = makeChar(false); setBulk(FAME, 0.08); setBulk(MONEY, 0.18);
FAME.glowCol = 'rgba(220,90,255,0.75)'; MONEY.glowCol = 'rgba(255,200,60,0.75)'; ALL = [DIS, FAME, MONEY]; for (const c of ALL) { c.root.scale.setScalar(1.2); c.sz = 1.2; }
const ZD = 0.95, ZF = 0.0, ZM = -0.95;
const xOf = s => (s - 0.5) * STW;
const yOf = s => { if (s <= 0) return 0; if (s >= NS) return TOPY2; const i = Math.floor(s), fr = s - i; return STH * (i + ease(clamp((fr - 0.35) / 0.3))); };
const sOfY = y => clamp(y / STH, 0, NS);
const nrm3 = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const SELFIE2 = t => ({ ...STAND, lean: -0.08, head: -0.25 + 0.05 * Math.sin(t * 3), L: [0.05, -0.05, 0.16], R: [-0.1, 0, 0.16], aL: [0.6, 0.9, 0, 1.8], aR: [2.3, 0.5, 0.3, 0.1] });
const HEAVY = ph => { const p = gaitPose(ph, false); p.lean = 0.45; p.head = 0.0; p.aR = [0.15, 0.25, 0.1, 0]; p.aL = [0.5, 0.4, 0.5, 0]; p.py = -0.05; return p; };
const HUGBAG = t => ({ lean: 0.35, head: 0.2, py: -0.32, L: [1.5, -1.9, 0.2], R: [1.5, -1.9, 0.2], aL: [0.9, 0.9, 0.9, 0], aR: [0.9, 0.9, 0.9, 0] });
const FLOATP = t => ({ lean: -0.2, head: 0.35, L: [0.5 + 0.2 * Math.sin(t * 6), -0.3, 0.2], R: [0.3 - 0.2 * Math.sin(t * 6), -0.4, 0.2], aL: [2.2 + 0.4 * Math.sin(t * 7), 0.9, 0.2, 0], aR: [2.4 + 0.4 * Math.sin(t * 7 + 1), 0.9, 0.2, 0] });
// DISCIPLINE: steady pace, never stops
function disS(t) { if (t < T_GO) return 0; if (t < T_TOP - 0.4) return NS * (t - T_GO) / (T_TOP - 0.4 - T_GO); return lerp(NS, NS + 2.5, ease(prog(t, T_TOP - 0.4, T_TOP + 0.6))); }
// FAME: runs up quickly, stops for a selfie with the water behind him
const F_STOP = 3.0; function fameS(t) { if (t < T_GO) return 0; return 2.4 * (Math.min(t, F_STOP) - T_GO); }
// MONEY: drags the heavy gold bag, slows down, sits on it
const M_STOP = 7.0; function moneyS(t) { if (t < T_GO) return 0; const a = Math.min(t, M_STOP) - T_GO; return 1.25 * a - 0.04 * a * a; }
function caughtT(sFn) { for (let t = 1.5; t < 22; t += 0.01) if (waterY(t) > yOf(sFn(t)) + 0.25) return t; return 99; }
const F_CAUGHT = caughtT(fameS), M_CAUGHT = caughtT(moneyS);
function swept(c, s0, z, tc, t, tag) { const d = t - tc; const wy = waterY(t); const x = xOf(s0) - 0.25 * d, zz = z + 0.8 * d; const sink = 0.12 * d * d;
  pelAt(c, [x, wy - 0.15 - sink + 0.06 * Math.sin(t * 5 + z), zz], FLOATP(t), nrm3([1, 0.2, 0.3]), nrm3([-0.4, 1, 0.1]));
  c.grey = prog(d, 0.3, 1.2) * 0.85; c.alpha = 1 - prog(d, 3.2, 4.2); if (!CLEAN) { c.tag = tag; c.tagCol = d > 0.8 ? '#a8adb4' : '#fff'; c.tagA = win(t, tc + 0.2, tc + 4.0, 0.3); } }
function placeAll(t) {
  for (const c of ALL) c.tagA = 1;
  { const c = DIS; c.tag = 'DISCIPLINE'; c.tagCol = RED; c.glowK = 0.45 + 0.35 * prog(t, T_TOP, T_TOP + 0.6); const s = disS(t); let pose = gaitPose(t * 6.5, false); pose.lean = 0.16; pose.head = -0.05;
    if (t < T_GO) pose = { ...STAND, head: -0.1 }; if (t > T_TOP + 0.6) pose = { ...STAND, head: -0.15, lean: -0.03 };
    runAt(c, xOf(s) - 0.9 * (1 - prog(t, 0, T_GO)), ZD, pose, t > T_TOP + 0.6 ? nrm3([0.25, 0, 1]) : [1, 0, 0], yOf(s)); }
  { const c = FAME; c.tag = 'FAME'; c.tagLift = 0.2; c.tagCol = '#e08aff'; c.phoneOn = t > F_STOP + 0.2;
    if (t >= F_CAUGHT) swept(c, fameS(F_CAUGHT), ZF, F_CAUGHT, t, 'ONE MORE VIDEO');
    else { let pose = t < T_GO ? { ...STAND, head: -0.1 } : gaitPose(t * 9, true); if (t > T_GO && t < F_STOP) { pose.lean = 0.28; pose.head = -0.12; }
      if (t > F_STOP) pose = mixPose(STAND, SELFIE2(t), ease(prog(t, F_STOP, F_STOP + 0.4)));
      const turn = ease(prog(t, F_STOP, F_STOP + 0.4)); runAt(c, xOf(fameS(t)) - 1.7 * (1 - prog(t, 0, T_GO)), ZF, pose, nrm3([1 - 1.2 * turn, 0, 1.2 * turn]), yOf(fameS(t))); } }
  { const c = MONEY; c.tag = 'MONEY'; c.tagLift = 0.4; c.tagCol = '#ffcf3a'; c.prop = 'bag'; c.bagK = 1.9;
    if (t >= M_CAUGHT) swept(c, moneyS(M_CAUGHT), ZM, M_CAUGHT, t, "WON'T LET GO");
    else { let pose = t < T_GO ? { ...STAND, head: -0.1, aR: [0.15, 0.25, 0.1, 0] } : HEAVY(t * 4.2); if (t > M_STOP) pose = mixPose(TIRED(t), HUGBAG(t), ease(prog(t, M_STOP + 0.6, M_STOP + 1.1)));
      runAt(c, xOf(moneyS(t)) - 2.5 * (1 - prog(t, 0, T_GO)), ZM, pose, [1, 0, 0], yOf(moneyS(t))); } }
  for (const c of ALL) if (waterY(t) > -0.2) c.clipY = waterY(t) + 0.03; }
// ---------- world animation ----------
function worldAnim(t) { const wy = waterY(t); WATER.position.y = wy; const a = WG.attributes.position.array;
  for (let i = 0; i < a.length; i += 3) { const x = WP0[i], z = WP0[i + 2]; a[i + 1] = 0.06 * Math.sin(x * 1.3 + t * 2.2) + 0.05 * Math.sin(z * 1.7 - t * 1.8) + 0.03 * Math.sin((x + z) * 3.1 + t * 3.5); } WG.attributes.position.needsUpdate = true; WG.computeVertexNormals();
  const ws = sOfY(wy); FOAM.position.set(xOf(ws) + 0.1, wy + 0.04, 0); FOAM.scale.x = 0.35 + 0.1 * Math.sin(t * 6); FOAM.visible = wy > 0.05 && wy < TOPY2 - 0.3; }
// ---------- camera ----------
const FX = smoothTable(t => { const d = xOf(disS(t)); if (t < 4) return lerp(d, xOf(fameS(t)), 0.4); return lerp(Math.min(d - 0.4, TOPX + 1.6), xOf(6), 0.6 * win(t, 6.6, 10.6, 0.9)); }, 30);
function CAMF(t) { const fx2 = tb(FX, t); const fy = yOf(clamp(fx2 / STW + 0.5, 0, NS)); const end = ease(prog(t, T_TOP - 0.2, 22)); const d = lerp(11.5, 8.5, end) + 2.0 * win(t, 6.4, 10.6, 1.0);
  return { cp: [fx2 - lerp(3.4, 2.0, end), fy + lerp(3.0, 2.4, end), d], look: [fx2 + 0.3, fy + 0.2, 0], fov: 46 }; }
function events(t) { for (const [c, tc, z, sf] of [[FAME, F_CAUGHT, ZF, fameS], [MONEY, M_CAUGHT, ZM, moneyS]]) if (t > tc && t < tc + 1.2) { const s = sf(tc); fx.push(['burst', xOf(s), waterY(tc) + 0.3, z, tc, 36, '#bfe0ff', 0.8]); }
  if (t > M_CAUGHT && t < M_CAUGHT + 1.6) fx2.push(['coins', xOf(moneyS(M_CAUGHT)), waterY(M_CAUGHT) + 0.5, ZM, M_CAUGHT, 14]);
  if (t > T_TOP && t < T_TOP + 1) fx.push(['burst', TOPX + 1.6, TOPY2 + 0.2, ZD, T_TOP, 50, '#ffffff', 0.9]); }
SHAKE = t => 0.008 + 0.02 * pulse(t, F_CAUGHT, 0.25) + 0.02 * pulse(t, M_CAUGHT, 0.25);
function setEnv(t) { const fx2 = tb(FX, t), fy = yOf(clamp(fx2 / STW + 0.5, 0, NS)); keyL.position.set(fx2 - 6, fy + 10, 9); keyL.target.position.set(fx2, fy, 0); keyL.shadow.camera.updateProjectionMatrix(); rimL.position.set(fx2 + 3, fy - 1.5, -2);
  waterL.position.set(fx2 - 1, waterY(t) + 0.5, 0);
  const sp = prog(t, T_TOP - 0.1, T_TOP + 0.5); SPOTL.intensity = 150 * sp; SPOTL.position.set(TOPX + 1.6, TOPY2 + 11, ZD + 0.3); SPOTL.target.position.set(TOPX + 1.6, TOPY2, ZD); hemi.intensity = lerp(0.5, 0.35, sp); }
function waterMeter(t) { if (CLEAN || t < 2 || t > T_TOP + 0.4) return; const gap = disY(t) - waterY(t); const a = win(t, 2, T_TOP + 0.4, 0.3); const y = TT ? 430 : 360;
  const col = gap < 1.4 ? (Math.sin(t * 16) > 0 ? RED : '#fff') : '#bfe0ff'; text(`WATER  ${Math.max(0, gap).toFixed(1)} M BELOW`, W / 2, y, 34, 800, col, 4, a * 0.9, 'center', 'rgba(0,0,0,.9)'); }
function UI(t) { if (CLEAN) return; const cy = TT ? 300 : 230; const a = win(t, 0.15, 2.4, 0.3); if (a > 0) { topShade(); cap('WHO MAKES IT TO THE TOP?', a, cy, '#fff', 52); }
  const o = win(t, 2.4, 6.0, 0.25); if (o > 0) { topShade(); cap('THE WATER IS RISING.', o, cy, RED, 58); }
  waterMeter(t);
  const b = win(t, T_TOP + 0.5, 21.6, 0.3); if (b > 0) { topShade(); cap('STOP FOR ONE SECOND', b, cy, '#fff', 50); cap('AND IT CATCHES YOU.', b, cy + 70, RED, 56); } }
window.renderFrame = function (t) {
  frameBegin(t); fx = []; fx2 = []; reset(); worldAnim(t); placeAll(t); setEnv(t); events(t);
  render3D(CAMF(t), SHAKE(t), BLOOMK);
  drawFx(t); drawChars(t); drawFx2(t);
  vignette(0.5); UI(t);
  frameEnd(t, 0.25 * pulse(t, T_TOP, 0.25)); overlay('#000', prog(t, 21.4, 22.0));
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
