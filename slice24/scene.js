// ================= THE LAST SLICE — two brothers race up their stairs to the last pizza slice, sabotage each other, the dog quietly takes it. 26 s =================
renderer.toneMappingExposure = 1.25; const BLOOMK = 0.55; camera.far = 300; camera.updateProjectionMatrix();
const STW = 0.62, STH = 0.36, NS = 28, LW = 1.45, LG = 0.5, TOPX = NS * STW, TOPY2 = NS * STH, TEND = 26;
const ZB = LW + LG, ZL = 0, ZD = -(LW + LG), ZM = (ZB + ZL) / 2;
const TABX = TOPX + 2.7, TABY = TOPY2 + 0.74;
scene.background = canvasTex(512, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#060608'); gr.addColorStop(1, '#141418'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 18; i++) { const x = i * w / 17, fw = w / 17; const fg = g.createLinearGradient(x - fw / 2, 0, x + fw / 2, 0); fg.addColorStop(0, 'rgba(0,0,0,0.45)'); fg.addColorStop(0.5, 'rgba(70,70,80,0.18)'); fg.addColorStop(1, 'rgba(0,0,0,0.45)'); g.fillStyle = fg; g.fillRect(x - fw / 2, 0, fw, h); }
  const v = g.createRadialGradient(w / 2, h * 0.25, 10, w / 2, h * 0.25, h * 0.6); v.addColorStop(0, 'rgba(255,255,255,0.08)'); v.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = v; g.fillRect(0, 0, w, h); });
scene.fog = new THREE.FogExp2(0x0a0a0d, 0.022);
// ---------- staircases ----------
const stoneT = TX(256, 256, (g, w, h) => { g.fillStyle = '#56565e'; g.fillRect(0, 0, w, h); speck(g, w, h, 9000, 0.22); cracks(g, w, h, 3, 'rgba(0,0,0,.3)'); }, [1, 1]);
const stoneM = std(0xffffff, 0.85, 0.05, { map: stoneT }), wallM = std(0x24242a, 0.9);
const LCOL = { B: 0xffc83a, L: 0x3fe8d8 };
const numTex = n => canvasTex(128, 128, (g, w, h) => { g.font = '900 80px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(30,30,34,.85)'; g.fillText(String(n), w / 2, h / 2 + 6); });
const NUMS = []; for (let i = 1; i <= NS; i++) NUMS[i] = new THREE.MeshBasicMaterial({ map: numTex(i), transparent: true });
const GLOW = { B: [], L: [] };
for (const [k, z] of [['B', ZB], ['L', ZL], ['D', ZD]]) {
  for (let i = 1; i <= NS; i++) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(STW, i * STH, LW), stoneM); b.position.y = -i * STH / 2; b.castShadow = b.receiveShadow = true; g.add(b);
    if (k !== 'D') { const m = std(LCOL[k], 0.5, 0, { emissive: LCOL[k], emissiveIntensity: 0 }); const p = new THREE.Mesh(new THREE.BoxGeometry(STW * 0.98, 0.025, LW * 0.96), m); p.position.y = 0.012; g.add(p); GLOW[k][i] = m;
      const nm = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.26), NUMS[i]); nm.rotation.y = -Math.PI / 2; nm.position.set(-STW / 2 - 0.005, -STH / 2, LW / 2 - 0.22); g.add(nm); }
    g.position.set((i - 0.5) * STW, i * STH, z); scene.add(g); } }
for (const z of [(ZB + ZL) / 2, (ZL + ZD) / 2]) for (let i = 1; i <= NS; i++) { const w = new THREE.Mesh(new THREE.BoxGeometry(STW, i * STH + 0.12, LG * 0.5), wallM); w.position.set((i - 0.5) * STW, (i * STH + 0.12) / 2, z); w.receiveShadow = true; scene.add(w); }
{ const W3 = 3 * LW + 2 * LG + 1; const base = new THREE.Mesh(new THREE.BoxGeometry(8, 0.6, W3 + 6), stoneM); base.position.set(-4, -0.3, 0); base.receiveShadow = true; scene.add(base);
  const top = new THREE.Mesh(new THREE.BoxGeometry(6, TOPY2, W3), stoneM); top.position.set(TOPX + 3, TOPY2 / 2, 0); top.receiveShadow = true; scene.add(top);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6, W3), std(0x2a2a31, 0.9)); back.position.set(TOPX + 5.6, TOPY2 + 3, 0); back.receiveShadow = true; scene.add(back); }
// door in the back wall
const DOORZ = 1.3, doorM = std(0x6a2e1c, 0.6), DOOR = new THREE.Group(); DOOR.position.set(TOPX + 5.44, TOPY2, DOORZ - 0.55); scene.add(DOOR);
{ const p = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.1, 1.1), doorM); p.position.set(0, 1.05, 0.55); p.castShadow = true; DOOR.add(p);
  for (const [y, h] of [[1.5, 0.7], [0.55, 0.7]]) { const pn = new THREE.Mesh(new THREE.BoxGeometry(0.02, h, 0.8), std(0x823c26, 0.5)); pn.position.set(-0.04, y, 0.55); DOOR.add(pn); }
  const kn = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), MET(0xd8b050)); kn.position.set(-0.07, 1.02, 0.95); DOOR.add(kn);
  const fr = std(0x3a1a10, 0.7); for (const [y, z, h, d] of [[TOPY2 + 2.15, DOORZ, 0.1, 1.3], [TOPY2 + 1.05, DOORZ - 0.6, 2.1, 0.1], [TOPY2 + 1.05, DOORZ + 0.6, 2.1, 0.1]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.1, h, d), fr); f.position.set(TOPX + 5.44, y, z); scene.add(f); }
  const lt = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.1), new THREE.MeshBasicMaterial({ color: 0xffe2b0 })); lt.rotation.y = -Math.PI / 2; lt.position.set(TOPX + 5.47, TOPY2 + 1.05, DOORZ); scene.add(lt); }
// table + plate
{ const tm = std(0x8a5a34, 0.55); const top = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.05, 32), tm); top.position.set(TABX, TABY - 0.025, ZM); top.castShadow = top.receiveShadow = true; scene.add(top);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, TABY - TOPY2, 12), tm); leg.position.set(TABX, (TABY + TOPY2) / 2, ZM); leg.castShadow = true; scene.add(leg);
  const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.04, 20), tm); ft.position.set(TABX, TOPY2 + 0.02, ZM); scene.add(ft);
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.02, 32), std(0xf4f4f0, 0.3)); pl.position.set(TABX - 0.05, TABY + 0.01, ZM); scene.add(pl); }
// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0x9aa0c0, 0x141010, 0.6); scene.add(hemi);
const keyL = new THREE.DirectionalLight(0xeef0ff, 1.5); keyL.castShadow = true; keyL.shadow.mapSize.set(2048, 2048); Object.assign(keyL.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 60 }); keyL.shadow.bias = -0.0004; scene.add(keyL, keyL.target);
const LLB = new THREE.PointLight(LCOL.B, 6, 5, 1.5), LLL = new THREE.PointLight(LCOL.L, 6, 5, 1.5); scene.add(LLB, LLL);
const SPOTL = new THREE.SpotLight(0xffe0b0, 120, 30, 0.3, 0.5, 1.2); SPOTL.position.set(TABX, TOPY2 + 9, ZM); SPOTL.target.position.set(TABX, TABY, ZM); SPOTL.castShadow = true; scene.add(SPOTL, SPOTL.target);
const DOORL = new THREE.PointLight(0xffd8a0, 0, 6, 1.5); DOORL.position.set(TOPX + 4.9, TOPY2 + 1.4, DOORZ); scene.add(DOORL);
// ---------- characters (reference-style white sticks with headbands) ----------
const BB = hero, LB = makeChar(false), MOM = makeChar(false); BB.acc = null; ALL = [BB, LB, MOM];
setBulk(LB, 0.04); setBulk(MOM, 0.08);
BB.root.scale.setScalar(1.12); BB.sz = 1.12; LB.root.scale.setScalar(0.9); LB.sz = 0.9; MOM.root.scale.setScalar(1.18); MOM.sz = 1.18;
dressUp(BB, { hair: 'none', band: '#ffc83a', eye: '#3a2a1a' }); dressUp(LB, { hair: 'none', band: '#3fe8d8', eye: '#2a5a8a' }); dressUp(MOM, { hair: 'bun', hairCol: '#5a3220', top: '#ff7aa8', sl: '#ff7aa8', eye: '#4a3a2a' });
for (const c of ALL) { c.glowCol = 'rgba(255,255,255,0.22)'; c.glowK = 0.3; }
const xOf = s => (s - 0.5) * STW;
const yOf = s => { if (s <= 0) return 0; if (s >= NS) return TOPY2; const i = Math.floor(s), fr = s - i; return STH * (i + ease(clamp((fr - 0.3) / 0.35))); };
const nrm3 = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const lk = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return lerp(K[i - 1][1], K[i][1], (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1]; };
// ---------- timeline ----------
const T_GO = 2.6, T_BAN = 3.6, T_SLIP = 4.4, T_SLID = 5.4, T_UP = 6.1, T_BRK = 8.0, T_OUCH = 8.8, T_HOP1 = 10.4, T_TOP = 16.5, T_DIVE = 16.9, T_BONK = 17.6, T_FLOOR = 18.25, T_SIT0 = 19.4, T_SIT1 = 19.95;
const T_SNATCH = 17.45, T_GULP = 20.9, T_DOOR = 22.6, T_POINT = 23.9;
const KB = [[0, 0], [T_GO, 0], [T_SLIP, 4.6], [T_SLID, 1.8], [T_UP, 1.8], [7.7, 5.6], [8.3, 5.6], [11.0, 12.4], [12.8, 16.4], [T_TOP, NS]];
const KL = [[0, 0], [T_GO, 0], [3.3, 1.6], [3.9, 1.6], [6.0, 6.4], [T_OUCH, 12.4], [T_HOP1, 12.9], [11.0, 14.0], [12.8, 16.4], [T_TOP, NS]];
const sB = t => lk(KB, t), sL = t => lk(KL, t);
const BANS = 5.0, BRKS = 12.5;
const maxS = (f, t) => { let m = 0; for (let u = 0; u <= t; u += 0.1) m = Math.max(m, f(u)); return Math.max(m, f(t)); };
// poses
const THROWP = u => ({ lean: 0.1, head: -0.15, L: [0.35, -0.2, 0.1], R: [-0.25, -0.1, 0.1], aL: [0.6, 0.4, 0.4, 0], aR: [lerp(-1.4, 2.2, ease(clamp((u - 0.35) / 0.3))), 0.25, lerp(1.4, 0.2, clamp((u - 0.35) / 0.3)), 0] });
const LIEP = t => ({ lean: 0, head: 0.25, L: [0.4 + 0.2 * Math.sin(t * 13), -0.3, 0.16], R: [0.7 + 0.2 * Math.sin(t * 11 + 1), -0.5, 0.16], aL: [2.7 + 0.2 * Math.sin(t * 15), 0.7, 0.3, 0], aR: [2.5 + 0.2 * Math.sin(t * 12), 0.8, 0.3, 0] });
const HOPP = t => ({ lean: 0.25, head: 0.15, py: 0.07 * Math.abs(Math.sin(t * 9)), L: [-0.3, -2.0, 0.12], R: [0.2, -0.25 - 0.3 * Math.abs(Math.sin(t * 9)), 0.1], aL: [0.2, 0.5, 1.2, 0], aR: [-0.2, 0.4, 1.3, 0] });
const DIVEP = { lean: 0, head: 0.45, L: [-0.15, -0.35, 0.1], R: [0.05, -0.7, 0.1], aL: [3.0, 0.2, 0.1, 0], aR: [3.0, 0.2, 0.1, 0] };
const DAZEP = t => ({ lean: 0, head: 0.15, L: [0.2, -0.3, 0.18], R: [0.4, -0.6, 0.2], aL: [1.3, 1.3, 0.4, 0], aR: [1.5, 1.2, 0.5, 0] });
const SITF = t => ({ ...SITG(t), py: 0, lean: -0.05, head: 0.05 });
const YELLP = t => ({ lean: 0.05, head: 0.1, L: [0.05, 0, 0.1], R: [-0.05, 0, 0.1], aL: [0.3, 0.9, 2.2, 0], aR: [2.3 + 0.15 * Math.sin(t * 9), 0.2, 0.1, 0] });
const HIPS = t => ({ lean: 0.08, head: 0.1 + 0.05 * Math.sin(t * 7), L: [0.05, 0, 0.12], R: [-0.05, 0, 0.12], aL: [0.4, 0.9, 2.3, 0], aR: [0.4, 0.9, 2.3, 0] });
const C_HIT = [TABX - 0.75, TOPY2 + 1.05, ZM];
// one brother: runs his stairs, then the dive / flip / sit sequence on the landing
function brother(c, z, sf, side, t, extra) {
  const s = sf(t), ph = s * Math.PI;
  if (t < T_GO) { const look = win(t, 1.4, 2.5, 0.2); c.faceYaw = side * 1.1 * look; c.mood = look > 0.5 ? 'smirk' : 'det'; runAt(c, xOf(0) - 0.4, z, { ...STAND, lean: 0.12 + 0.1 * prog(t, 2.2, 2.6), L: [0.25, -0.4, 0.1], R: [-0.2, -0.2, 0.1] }, [1, 0, 0], 0); return; }
  if (extra && extra(t, s)) return;
  if (t < T_TOP) { const p = gaitPose(ph, true); p.lean = 0.32; p.head = -0.12; const sp = 1; c.mood = 'det'; c.sweat = prog(t, 11, 13) * 0.8; runAt(c, xOf(s), z, p, [1, 0, 0], yOf(s)); return; }
  if (t < T_DIVE) { const u = prog(t, T_TOP, T_DIVE); const p = gaitPose(ph + u * 4, true); p.lean = 0.45; c.mood = 'yell'; runAt(c, TOPX + 0.55 * u, z + (ZM - z) * 0.1 * u, p, nrm3([1, 0, (ZM - z) * 0.2]), TOPY2); return; }
  const P0 = [TOPX + 0.55, TOPY2 + 0.92 * c.sz, z + (ZM - z) * 0.1]; const dx = C_HIT[0] - P0[0], dz = C_HIT[2] - P0[2], L = Math.hypot(dx, dz); const P1 = [C_HIT[0] - dx / L * 0.85 * c.sz, C_HIT[1] - 0.05, C_HIT[2] - dz / L * 0.85 * c.sz + side * 0.06];
  const PX = TOPX + 1.6 + side * 0.4; const P2 = [PX - 0.05, TOPY2 + 0.14, z + (ZM - z) * 0.3], P3 = [PX, TOPY2 + 0.2 * c.sz, z + (ZM - z) * 0.3];
  let pos, th, pose, zc = 0;
  if (t < T_BONK) { const u = prog(t, T_DIVE, T_BONK); pos = [lerp(P0[0], P1[0], u), lerp(P0[1], P1[1], u) + 0.25 * Math.sin(Math.PI * u), lerp(P0[2], P1[2], u)]; th = lerp(Math.PI / 2, 0.12, ease(prog(t, T_DIVE, T_DIVE + 0.25))); zc = dz / L * 0.6; pose = mixPose(gaitPose(ph, true), DIVEP, ease(prog(t, T_DIVE, T_DIVE + 0.2))); c.mood = 'yell'; }
  else if (t < T_FLOOR) { const u = prog(t, T_BONK, T_FLOOR); pos = [lerp(P1[0], P2[0], u), lerp(P1[1], P2[1], u) + 0.35 * Math.sin(Math.PI * u), lerp(P1[2], P2[2], u)]; th = lerp(0.12, Math.PI, easeOut(u)); pose = mixPose(DIVEP, DAZEP(t), u); c.mood = 'dizzy'; }
  else if (t < T_SIT0) { pos = P2; th = Math.PI; pose = DAZEP(t); c.mood = 'dizzy'; }
  else { const u = ease(prog(t, T_SIT0, T_SIT1)); pos = [lerp(P2[0], P3[0], u), lerp(P2[1], P3[1], u), P2[2]]; th = lerp(Math.PI, Math.PI / 2, u); pose = mixPose(DAZEP(t), SITF(t), u); c.mood = t < T_SIT1 ? 'dizzy' : 'calm'; }
  const up = nrm3([Math.cos(th), Math.sin(th), zc]), fwd = [Math.sin(th), -Math.cos(th), 0];
  if (t > T_SIT1) { const pt = ease(prog(t, T_POINT, T_POINT + 0.3)); pose = { ...pose, aR: [lerp(0.6, 1.55, pt), lerp(0.6, 0.05, pt), lerp(0.3, 0.05, pt), 0] }; c.faceYaw = 0; }
  if (t > T_POINT && side > 0) { const yaw = Math.PI * ease(prog(t, T_POINT - 0.2, T_POINT + 0.2)); pelAt(c, pos, pose, [Math.cos(yaw), 0, -Math.sin(yaw)], [0, 1, 0]); return; }
  pelAt(c, pos, pose, fwd, up);
}
function placeAll(t) {
  for (const c of ALL) { c.faceYaw = 0; c.gx = undefined; c.gy = 0; c.sweat = 0; c.hb = 0; c.hsw = 0; c.speed = 0; c.tagA = 1; c.mood = 'calm'; }
  BB.tag = 'BIG BRO'; BB.tagCol = '#ffc83a'; LB.tag = 'LIL BRO'; LB.tagCol = '#3fe8d8'; for (const c of [BB, LB]) c.tagA = 1 - win(t, 11.8, 13.2, 0.1) - prog(t, T_DIVE - 0.2, T_DIVE) * (1 - prog(t, T_DOOR, T_DOOR + 0.4));
  brother(BB, ZB, sB, -1, t, (t, s) => {
    if (t >= T_SLIP && t < T_UP) { const ph0 = 4.6 * Math.PI; let pos, th, pose; const fall = ease(prog(t, T_SLIP, T_SLIP + 0.3));
      if (t < T_SLID) { const u = prog(t, T_SLIP + 0.25, T_SLID); const ss = lerp(4.6, 1.8, easeOut(u)); pos = [xOf(ss), yOf(Math.ceil(ss)) + 0.16 + 0.35 * (1 - fall) + 0.04 * Math.abs(Math.sin(u * 18)), ZB]; th = lerp(Math.PI / 2, Math.PI - 0.32, fall); pose = mixPose(FLAIL_P, LIEP(t), fall); BB.mood = 'shock'; }
      else { const u = ease(prog(t, T_SLID, T_UP)); pos = [xOf(1.8), lerp(yOf(2) + 0.16, yOf(1.8) + 0.92 * BB.sz, u), ZB]; th = lerp(Math.PI - 0.32, Math.PI / 2, u); pose = mixPose(LIEP(t), STAND, u); BB.mood = 'yell'; }
      pelAt(BB, pos, pose, [Math.sin(th), -Math.cos(th), 0], [Math.cos(th), Math.sin(th), 0]); return true; }
    if (t >= 7.7 && t < 8.3) { BB.mood = 'smirk'; runAt(BB, xOf(5.6), ZB, THROWP(prog(t, 7.7, 8.3)), nrm3([1, 0, -0.9]), yOf(5.6)); return true; }
    return false; });
  brother(LB, ZL, sL, 1, t, (t, s) => {
    if (t >= 3.3 && t < 3.9) { LB.mood = 'smirk'; runAt(LB, xOf(1.6), ZL, THROWP(prog(t, 3.3, 3.9)), nrm3([1, 0, 0.9]), yOf(1.6)); return true; }
    if (t >= T_OUCH && t < T_HOP1) { LB.mood = 'yell'; LB.sweat = 0.6; runAt(LB, xOf(s), ZL, HOPP(t), [1, 0, 0], yOf(s) + 0.04); return true; }
    if (t > T_SLIP && t < T_UP + 0.2) LB.mood = 'happy';
    return false; });
  if (t > 9.0 && t < 10.6 && BB.mood === 'det') BB.mood = 'happy';
  if (t > 11.8 && t < 13.2) { BB.faceYaw = 0.9; LB.faceYaw = -0.9; BB.mood = 'strain'; LB.mood = 'strain'; }
  if (t > 21.4 && t < T_POINT) { BB.mood = 'shock'; LB.mood = 'shock'; }
  if (t > T_POINT) { BB.mood = 'yell'; LB.mood = 'yell'; }
  // mom: bottom at the start, then out of the door at the end
  if (t < 3.8 || COVER2) { const w = COVER2 ? 0 : prog(t, 2.7, 3.8); MOM.mood = 'yell'; MOM.tag = 'MOM'; MOM.tagCol = '#ff7aa8';
    if (COVER2) runAt(MOM, -1.3, ZM + 0.9, YELLP(t), nrm3([0.75, 0, 0.65]), 0); else if (w <= 0) runAt(MOM, -3.0, ZM, YELLP(t), nrm3([1, 0, -0.5]), 0); else { const p = walkPose(t * 9); runAt(MOM, -3.0 - 2.5 * w, ZM + 1.0 * w, p, nrm3([-1, 0, 0.6]), 0); } }
  else if (t > T_DOOR + 0.3) { const u = ease(prog(t, T_DOOR + 0.3, T_DOOR + 1.2)); MOM.tag = 'MOM'; MOM.tagCol = '#ff7aa8'; MOM.mood = 'yell';
    runAt(MOM, lerp(TOPX + 5.6, TOPX + 4.3, u), DOORZ, u < 1 ? walkPose(t * 9) : HIPS(t), [-1, 0, 0], TOPY2); }
  if (COVER3) { const RP = (s) => ({ lean: 0.32, head: -0.05, L: [0.55, 0, 0.12], R: [-0.35, 0, 0.12], aL: [1.15, 0.25, 0.35, 0], aR: [1.45, 0.1, 0.08, 0] });
    BB.tagA = 0; LB.tagA = 0; MOM.root.visible = false; BB.mood = 'yell'; LB.mood = 'yell'; BB.faceYaw = 0.5; LB.faceYaw = -0.5;
    runAt(BB, TABX - 0.8, ZM + 0.1, RP(1), nrm3([1, 0, 0.25]), TOPY2); runAt(LB, TABX + 0.78, ZM + 0.1, RP(-1), nrm3([-1, 0, 0.25]), TOPY2); }
}
// dog (2D, reference-style white with an outline)
const COVER = qs.get('cover') === '1', COVER2 = qs.get('cover') === '2', COVER3 = qs.get('cover') === '3';
const CV2 = () => { const v = (qs.get('cv') || '-3,9,12,4,3.5,0,60').split(',').map(Number); return { cp: v.slice(0, 3), look: v.slice(3, 6), fov: v[6] }; };
function dogState(t) {
  if (COVER3) return { x: TABX + 0.05, y: TOPY2, z: ZM + 0.6, f: [-0.25, -1], st: 'sit' };
  if (COVER) return { x: TABX - 1.0, y: TOPY2, z: ZM - 0.6, f: [0.2, 1], st: 'sit' };
  if (t < 1.0) return { x: xOf(0) - 0.3, y: 0, z: ZD, f: [1, 0], st: 'sit' };
  if (t < 15.0) { const s = NS * (t - 1.0) / 14.0; return { x: xOf(s), y: yOf(s) + 0.04 * Math.abs(Math.sin(s * Math.PI)), z: ZD, f: [1, 0], st: 'walk', ph: s * Math.PI }; }
  if (t < 16.0) { const u = ease(prog(t, 15, 16)); return { x: lerp(TOPX + 0.2, TABX + 0.75, u), y: TOPY2, z: lerp(ZD, ZM - 0.35, u), f: [1, 0.5], st: 'walk', ph: t * 14 }; }
  if (t < 17.2) return { x: TABX + 0.75, y: TOPY2, z: ZM - 0.35, f: [-1, 0], st: 'sit' };
  if (t < 17.55) { const u = prog(t, 17.2, 17.55); return { x: lerp(TABX + 0.75, TABX + 0.33, u), y: arcY(t, 17.2, 17.55, TOPY2, TABY, 0.55), z: lerp(ZM - 0.35, ZM - 0.33, u), f: [-1, 0], st: 'jump' }; }
  return { x: TABX + 0.33, y: TABY, z: ZM - 0.33, f: [-1, 0.25], st: 'sit' };
}
let DOGQ = null;
function drawDog(t) { const D = dogState(t); const q = scrW(D.x, D.y, D.z); if (q.z > 1) return; const k = kAt(q) * 0.95; DOGQ = { q, k };
  const q2 = scrW(D.x + D.f[0] * 0.3, D.y, D.z + D.f[1] * 0.3); const s = Math.sign(q2.x - q.x) || 1; const ol = Math.max(2.2, 0.03 * k);
  const chew = t > T_SNATCH && t < T_GULP ? Math.abs(Math.sin(t * 14)) : 0, wag = Math.sin(t * (t > 20 ? 22 : 12));
  octx.save(); octx.translate(q.x, q.y); octx.scale(s * k, k); octx.lineJoin = 'round'; octx.lineCap = 'round';
  const W0 = '#f6f6f8', DK = DARK, BR = '#a0643a'; const lw = ol / k;
  const shp = (fn, fill) => { octx.beginPath(); fn(); octx.lineWidth = lw * 2; octx.strokeStyle = DK; octx.stroke(); octx.fillStyle = fill; octx.fill(); };
  const sit = D.st === 'sit', jump = D.st === 'jump', ph = D.ph || 0;
  // shadow
  octx.fillStyle = 'rgba(0,0,0,.3)'; octx.beginPath(); octx.ellipse(0, 0.01, 0.3, 0.05, 0, 0, 7); octx.fill();
  const bodyC = sit ? [-0.04, -0.3] : [0, -0.3 - (jump ? 0.03 : 0)], bodyR = sit ? -0.75 : (jump ? -0.25 : 0);
  // legs
  const leg = (x0, y0, a, len, bend) => { const x1 = x0 + Math.sin(a) * len, y1 = y0 + Math.cos(a) * len; octx.beginPath(); octx.moveTo(x0, y0); octx.lineTo(x1 + bend, y1); octx.lineWidth = lw * 2 + 0.065; octx.strokeStyle = DK; octx.stroke(); octx.lineWidth = 0.065; octx.strokeStyle = W0; octx.stroke(); };
  if (sit) { leg(0.12, -0.32, 0.05, 0.31, 0); leg(0.2, -0.32, -0.05, 0.31, 0); }
  else { const sw = jump ? 0.7 : 0.45; leg(-0.16, -0.25, sw * Math.sin(ph), 0.24, 0); leg(-0.08, -0.25, -sw * Math.sin(ph), 0.24, 0); leg(0.14, -0.25, -sw * Math.sin(ph + 0.5), 0.24, 0); leg(0.21, -0.25, sw * Math.sin(ph + 0.5), 0.24, 0); }
  // tail
  octx.save(); octx.translate(bodyC[0] - (sit ? 0.12 : 0.25), bodyC[1] + (sit ? 0.18 : -0.03)); octx.rotate(-0.9 + 0.45 * wag); octx.beginPath(); octx.moveTo(0, 0); octx.quadraticCurveTo(-0.12, -0.04, -0.17, -0.16); octx.lineWidth = lw * 2 + 0.05; octx.strokeStyle = DK; octx.stroke(); octx.lineWidth = 0.05; octx.strokeStyle = W0; octx.stroke(); octx.restore();
  // body
  octx.save(); octx.translate(...bodyC); octx.rotate(bodyR); shp(() => octx.ellipse(0, 0, 0.26, 0.135, 0, 0, 7), W0);
  octx.fillStyle = BR; octx.beginPath(); octx.ellipse(-0.06, -0.05, 0.09, 0.06, 0.3, 0, 7); octx.fill(); octx.restore();
  if (sit) { shp(() => octx.ellipse(-0.14, -0.1, 0.13, 0.09, 0, 0, 7), W0); }
  // head
  const hx = sit ? 0.16 : 0.29, hy = sit ? -0.6 : -0.46 - (jump ? 0.05 : 0);
  octx.save(); octx.translate(hx, hy); octx.rotate(sit ? -0.05 : 0.05);
  octx.fillStyle = '#e8243a'; octx.fillRect(-0.12, 0.06, 0.15, 0.04);
  shp(() => octx.arc(0, 0, 0.12, 0, 7), W0); shp(() => octx.ellipse(0.12, 0.035 + chew * 0.01, 0.085, 0.06, 0, 0, 7), W0);
  octx.fillStyle = BR; octx.beginPath(); octx.ellipse(-0.02, -0.03, 0.06, 0.05, 0.4, 0, 7); octx.fill();
  octx.fillStyle = '#16161a'; octx.beginPath(); octx.arc(0.2, 0.015, 0.025, 0, 7); octx.fill();
  const happy = t > 21.0; octx.fillStyle = '#16161a'; if (happy) { octx.lineWidth = 0.02; octx.strokeStyle = '#16161a'; octx.beginPath(); octx.arc(0.03, -0.02, 0.028, Math.PI * 1.1, Math.PI * 1.9); octx.stroke(); } else { octx.beginPath(); octx.arc(0.035, -0.025, 0.026, 0, 7); octx.fill(); octx.fillStyle = '#fff'; octx.beginPath(); octx.arc(0.027, -0.034, 0.009, 0, 7); octx.fill(); }
  // ear
  octx.save(); octx.translate(-0.07, -0.08); octx.rotate(0.5 + 0.15 * Math.sin(t * 6) + (jump ? -0.6 : 0)); shp(() => octx.ellipse(0, 0.06, 0.045, 0.085, 0, 0, 7), BR); octx.restore();
  // mouth: slice / tongue
  if (!COVER && !COVER3 && t > T_SNATCH && t < T_GULP) { octx.save(); octx.translate(0.17, 0.08); octx.rotate(0.9 - chew * 0.15); drawSlice(0, 0, 0.26, 0, lw); octx.restore(); }
  if (t > T_GULP + 0.25 && t < T_GULP + 1.1) { const lu = Math.sin(prog(t, T_GULP + 0.25, T_GULP + 1.1) * Math.PI * 2); octx.fillStyle = '#ff6a8a'; octx.beginPath(); octx.ellipse(0.16 + 0.03 * lu, 0.08, 0.035, 0.05, 0.3, 0, 7); octx.fill(); }
  octx.restore(); octx.restore();
}
function drawSlice(x, y, sz, rot, lw) { octx.save(); octx.translate(x, y); octx.rotate(rot); octx.lineJoin = 'round';
  octx.beginPath(); octx.moveTo(0, -sz * 0.5); octx.lineTo(sz * 0.42, sz * 0.42); octx.quadraticCurveTo(0, sz * 0.58, -sz * 0.42, sz * 0.42); octx.closePath(); octx.lineWidth = lw * 2; octx.strokeStyle = DARK; octx.stroke();
  const g = octx.createLinearGradient(0, -sz * 0.5, 0, sz * 0.4); g.addColorStop(0, '#ffe27a'); g.addColorStop(1, '#ffb52e'); octx.fillStyle = g; octx.fill();
  octx.fillStyle = '#d98a3a'; octx.beginPath(); octx.moveTo(sz * 0.44, sz * 0.4); octx.quadraticCurveTo(0, sz * 0.6, -sz * 0.44, sz * 0.4); octx.quadraticCurveTo(0, sz * 0.72, sz * 0.44, sz * 0.4); octx.fill(); octx.stroke();
  octx.fillStyle = '#e0322e'; for (const [px, py, r] of [[0, -0.08, 0.07], [-0.14, 0.22, 0.075], [0.15, 0.2, 0.065], [0.02, 0.32, 0.05]]) { octx.beginPath(); octx.arc(px * sz, py * sz, r * sz, 0, 7); octx.fill(); }
  octx.restore(); }
function drawPizzaOnPlate(t) { if (t > T_SNATCH && !COVER && !COVER3) { const q = scrW(TABX - 0.05, TABY + 0.03, ZM); if (q.z > 1) return; const k = kAt(q); octx.save(); octx.fillStyle = '#d98a3a'; for (let i = 0; i < 6; i++) { octx.beginPath(); octx.arc(q.x + (rnd(i) - 0.5) * 0.2 * k, q.y + (rnd(i + 4) - 0.5) * 0.06 * k, 0.012 * k, 0, 7); octx.fill(); } octx.restore(); return; }
  const q = scrW(TABX - 0.05, TABY + (COVER3 ? 0.3 : 0.09), ZM); if (q.z > 1) return; const k = kAt(q) * (COVER3 ? 2.3 : 1);
  octx.save(); octx.globalCompositeOperation = 'lighter'; const gl = octx.createRadialGradient(q.x, q.y, 0, q.x, q.y, 0.5 * k); gl.addColorStop(0, 'rgba(255,200,90,0.45)'); gl.addColorStop(1, 'rgba(255,140,40,0)'); octx.fillStyle = gl; octx.fillRect(q.x - k, q.y - k, 2 * k, 2 * k); octx.restore();
  drawSlice(q.x, q.y, 0.26 * k, COVER3 ? -0.15 : -0.35, Math.max(2, 0.012 * k));
  octx.save(); octx.strokeStyle = 'rgba(255,255,255,.45)'; octx.lineWidth = Math.max(2, 0.012 * k); octx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const p = (t * 0.6 + i / 3) % 1; octx.globalAlpha = Math.sin(p * Math.PI) * 0.7; const sx = q.x + (i - 1) * 0.06 * k; octx.beginPath(); octx.moveTo(sx, q.y - 0.12 * k - p * 0.2 * k); octx.bezierCurveTo(sx + 0.03 * k, q.y - 0.18 * k - p * 0.2 * k, sx - 0.03 * k, q.y - 0.22 * k - p * 0.2 * k, sx, q.y - 0.28 * k - p * 0.2 * k); octx.stroke(); } octx.restore();
  if (t < 1.4 && !CLEAN) { octx.save(); octx.globalAlpha = win(t, 0.2, 1.3, 0.15); text('THE LAST SLICE', q.x, q.y - 0.5 * k, 40, 900, '#ffd36a', 4, 1, 'center', 'rgba(0,0,0,.95)'); octx.restore(); } }
// props: banana peel + lego brick
function drawProps(t) {
  const prop = (x0, y0, z0, x1, y1, z1, t0, t1, kind) => { if (t < t0) return; let x, y, z, rot; if (t < t1) { const u = prog(t, t0, t1); x = lerp(x0, x1, u); z = lerp(z0, z1, u); y = lerp(y0, y1, u) + 1.0 * 4 * u * (1 - u); rot = u * 9; } else { x = x1; y = y1; z = z1; rot = 0; }
    const q = scrW(x, y, z); if (q.z > 1) return; const k = kAt(q); octx.save(); octx.translate(q.x, q.y); octx.rotate(rot); octx.lineWidth = Math.max(2, 0.012 * k); octx.strokeStyle = DARK; octx.lineJoin = 'round';
    if (kind === 'banana') { octx.fillStyle = '#ffd83a'; for (const a of [-0.9, 0, 0.9]) { octx.save(); octx.rotate(a); octx.beginPath(); octx.ellipse(0, -0.06 * k, 0.03 * k, 0.07 * k, 0, 0, 7); octx.fill(); octx.stroke(); octx.restore(); } octx.fillStyle = '#7a5a20'; octx.beginPath(); octx.arc(0, 0, 0.018 * k, 0, 7); octx.fill(); }
    else { octx.fillStyle = '#e8243a'; octx.beginPath(); octx.roundRect(-0.07 * k, -0.04 * k, 0.14 * k, 0.07 * k, 0.01 * k); octx.fill(); octx.stroke(); for (const sx of [-0.035, 0.035]) { octx.beginPath(); octx.roundRect((sx - 0.02) * k, -0.065 * k, 0.04 * k, 0.03 * k, 0.006 * k); octx.fill(); octx.stroke(); } }
    octx.restore(); };
  if (t < T_SLIP + 0.3) prop(xOf(1.6) + 0.2, yOf(1.6) + 1.1, ZL + 0.3, xOf(BANS), yOf(BANS) + 0.03, ZB, T_BAN, T_BAN + 0.45, 'banana');
  else if (t < T_SLID) prop(0, 0, 0, xOf(BANS) - 0.4 * prog(t, T_SLIP, T_SLID), yOf(BANS) + 0.03 + 0.3 * Math.sin(prog(t, T_SLIP, T_SLID) * Math.PI), ZB, 0, 0, 'banana');
  if (t < T_OUCH + 0.1) prop(xOf(5.6) + 0.2, yOf(5.6) + 1.2, ZB - 0.3, xOf(BRKS), yOf(BRKS) + 0.04, ZL, T_BRK, T_BRK + 0.5, 'brick');
}
// comic text / bubbles
function pop(s, x, y, z, t0, t1, col, size = 46, rot = -0.1, dy = 0) { if (t < t0 || t > t1 || CLEAN) return; const q = scrW(x, y + (COVER2 ? 0.32 : 0), z); if (q.z > 1) return; const d = T_ - t0, sc = 1 + 0.6 * Math.exp(-d * 9);
  octx.save(); octx.globalAlpha = 1 - prog(T_, t1 - 0.2, t1); octx.translate(q.x, q.y - dy); octx.rotate(rot); octx.scale(sc, sc); octx.font = `900 ${size}px Inter, sans-serif`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.lineJoin = 'round'; octx.lineWidth = 9; octx.strokeStyle = '#111'; octx.strokeText(s, 0, 0); octx.fillStyle = col; octx.fillText(s, 0, 0); octx.restore(); }
let t = 0;
function bubble(s, x, y, z, t0, t1, size = 40) { if (T_ < t0 || T_ > t1 || CLEAN) return; const q = scrW(x, y, z); if (q.z > 1) return; const a = win(T_, t0, t1, 0.12), sc = 0.7 + 0.3 * easeOut(prog(T_, t0, t0 + 0.15));
  octx.save(); octx.globalAlpha = a; octx.font = `900 ${size}px Inter, sans-serif`; const w = octx.measureText(s).width + 50, h = size + 34; const bxx = clamp(q.x, w / 2 + 24, W - w / 2 - (TT ? 150 : 24)); octx.translate(bxx, q.y); octx.scale(sc, sc); const tx0 = q.x - bxx;
  octx.fillStyle = '#fff'; octx.strokeStyle = '#111'; octx.lineWidth = 6; octx.beginPath(); octx.roundRect(-w / 2, -h - 40, w, h, 22); octx.moveTo(tx0 - 14, -42); octx.lineTo(tx0 + 4, -6); octx.lineTo(tx0 + 18, -42); octx.fill(); octx.stroke();
  octx.fillStyle = '#fff'; octx.fillRect(tx0 - 12, -46, 28, 8); octx.fillStyle = '#111'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillText(s, 0, -h / 2 - 40); octx.restore(); }
function headOf(c) { c.root.updateMatrixWorld(true); c.neck.getWorldPosition(V3); return [V3.x, V3.y + 0.32 * c.sz, V3.z]; }
function comics(t) {
  const hb = BB.root.visible ? headOf(BB) : [0, 0, 0], hl = LB.root.visible ? headOf(LB) : [0, 0, 0], hm = MOM.root.visible ? headOf(MOM) : null;
  if (hm && t < 2.7) bubble('SHARE IT!', hm[0], hm[1] + 0.35, hm[2], 1.25, 2.6, 46);
  if (hm && COVER2) bubble('SHARE IT!', hm[0], hm[1] + 0.35, hm[2], t - 1, t + 1, 46);
  pop('HA HA', hl[0] + 0.3, hl[1] + 0.35, hl[2], 4.5, 5.9, '#3fe8d8', 44, -0.12);
  pop('SLIP!', hb[0], hb[1] + 0.2, hb[2], T_SLIP + 0.05, T_SLIP + 0.8, '#ffd83a', 56, 0.12);
  pop('OUCH!', hl[0], hl[1] + 0.35, hl[2], T_OUCH, T_OUCH + 1.1, '#ff4a5a', 60, -0.1);
  pop('HA HA', hb[0] + 0.3, hb[1] + 0.35, hb[2], 9.1, 10.4, '#ffc83a', 44, 0.1);
  pop('BONK!', C_HIT[0], C_HIT[1] + 0.45, C_HIT[2], T_BONK, T_BONK + 0.9, '#ffffff', 72, -0.08);
  pop('GULP', TABX + 0.1, TABY + 0.95, ZM - 0.33, T_GULP, T_GULP + 0.9, '#ffffff', 48, 0.1);
  pop('CLICK', TOPX + 5.4, TOPY2 + 2.4, DOORZ, T_DOOR, T_DOOR + 0.8, '#ff7aa8', 44, -0.1);
  if (hm && t > T_DOOR) bubble('WHO ATE THE PIZZA?!', hm[0], hm[1] + 0.35, hm[2], T_DOOR + 1.1, TEND, 38);
  if (t > T_SNATCH + 3.0 && DOGQ && !CLEAN) { const { q, k } = DOGQ; octx.save(); octx.globalAlpha = win(t, T_GULP - 0.4, TEND, 0.2); text('DOG', q.x, q.y - 0.95 * k, 34, 900, '#ffffff', 4, 1, 'center', 'rgba(0,0,0,.95)'); octx.restore(); }
  // anger mark on BB after the slip
  if (t > T_UP - 0.4 && t < 7.6 && !CLEAN) { const q = scrW(hb[0], hb[1] + 0.12, hb[2]); const k = kAt(q); octx.save(); octx.translate(q.x + 0.18 * k, q.y - 0.12 * k); octx.strokeStyle = '#ff2a3d'; octx.lineWidth = Math.max(3, 0.02 * k); octx.lineCap = 'round'; const s2 = 0.05 * k * (1 + 0.15 * Math.sin(t * 20));
    for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { octx.beginPath(); octx.moveTo(a * s2 * 0.3, b * s2); octx.quadraticCurveTo(a * s2 * 0.3, b * s2 * 0.3, a * s2, b * s2 * 0.3); octx.stroke(); } octx.restore(); }
  // electric glare between them
  if (t > 12.1 && t < 13.1 && !CLEAN) { const a = scrW(hb[0], hb[1] - 0.05, hb[2]), b = scrW(hl[0], hl[1] - 0.05, hl[2]); octx.save(); octx.globalCompositeOperation = 'lighter'; octx.lineWidth = 5; octx.strokeStyle = 'rgba(255,240,140,0.9)'; octx.shadowColor = '#ffe070'; octx.shadowBlur = 20;
    octx.beginPath(); octx.moveTo(a.x, a.y); for (let i = 1; i < 8; i++) { const u = i / 8; octx.lineTo(lerp(a.x, b.x, u) + (rnd(i + Math.floor(t * 20)) - 0.5) * 40, lerp(a.y, b.y, u) + (rnd(i * 3 + Math.floor(t * 20)) - 0.5) * 40); } octx.lineTo(b.x, b.y); octx.stroke(); octx.restore(); }
  // dizzy stars
  if (t > T_BONK && t < T_SIT1 + 0.3 && !CLEAN) for (const h of [hb, hl]) { const q = scrW(h[0], h[1] + 0.05, h[2]); const k = kAt(q); if (q.z > 1 || k > 900) continue; octx.save(); for (let i = 0; i < 4; i++) { const a = t * 6 + i * Math.PI / 2; const sx = q.x + Math.cos(a) * 0.22 * k, sy = q.y - 0.12 * k + Math.sin(a) * 0.07 * k; octx.fillStyle = '#ffe060'; octx.strokeStyle = '#111'; octx.lineWidth = 3; octx.beginPath(); for (let j = 0; j < 10; j++) { const r = (j % 2 ? 0.02 : 0.05) * k, b = j * Math.PI / 5 - Math.PI / 2; octx.lineTo(sx + Math.cos(b) * r, sy + Math.sin(b) * r); } octx.closePath(); octx.fill(); octx.stroke(); } octx.restore(); }
}
// ---------- camera ----------
const midX = t => (xOf(sB(t)) + xOf(sL(t))) / 2;
const FX = smoothTable(t => Math.min(midX(t), TOPX), 40);
function follow(t) { const fx2 = tb(FX, t), fy = yOf(clamp(fx2 / STW + 0.5, 0, NS)); return { cp: [fx2 - 4.6, fy + 3.3, 7.0], look: [fx2 + 1.3, fy + 0.7, 0.4], fov: 50 }; }
const SHOTS = [[0, 'plate0'], [1.25, 'base'], [2.75, 'follow'], [7.55, 'bthrow'], [8.35, 'follow'], [11.8, 'glare'], [13.2, 'follow'], [16.75, 'dive'], [18.5, 'daze'], [19.7, 'plate'], [21.55, 'shock'], [22.45, 'end']];
function CAMF(t) { if (COVER2 || qs.get('cv')) return CV2(); if (COVER) return { cp: [TABX + 1.75, TABY + 0.8, ZM + 0.15], look: [TABX - 0.8, TABY + 0.45, ZM - 0.05], fov: 56 }; let k = SHOTS[0][1], t0 = 0; for (const [a, n] of SHOTS) if (t >= a) { k = n; t0 = a; } const u = t - t0;
  if (k === 'plate0') return { cp: [TABX - 1.5 + 0.3 * u, TABY + 0.75 - 0.1 * u, ZM + 1.4], look: [TABX, TABY + 0.1, ZM], fov: 36 };
  if (k === 'base') return { cp: [-2.0 - 0.2 * u, 2.5, 7.0], look: [-1.45, 1.0, 0.6], fov: 54 };
  if (k === 'follow') return follow(t);
  if (k === 'bthrow') { const x = xOf(5.6), y = yOf(5.6); return { cp: [x + 2.4, y + 1.9, ZB + 1.3], look: [x, y + 1.15, ZB - 0.2], fov: 44 }; }
  if (k === 'glare') { const x = midX(t), y = yOf(clamp(x / STW + 0.5, 0, NS)); return { cp: [x + 1.4 - 0.1 * u, y + 2.3, ZB + 2.6], look: [x - 0.1, y + 1.25, ZM], fov: 46 }; }
  if (k === 'dive') return { cp: [TOPX - 2.9 + 0.2 * u, TOPY2 + 2.0, ZM + 0.15], look: [TABX - 0.3, TOPY2 + 0.85, ZM], fov: 52 };
  if (k === 'daze') return { cp: [TOPX - 0.8, TOPY2 + 2.6, ZM + 3.6], look: [TOPX + 1.6, TOPY2 + 0.3, ZM], fov: 48 };
  if (k === 'plate') { const v = ease(prog(t, 20.2, 20.85)); return { cp: [TABX - 1.8, TABY + 0.5 + 0.2 * v, ZM + 0.6], look: [TABX - 0.05 + 0.3 * v, TABY + 0.02 + 0.5 * v, ZM - 0.2 * v], fov: lerp(36, 40, v) }; }
  if (k === 'shock') return { cp: [TOPX + 4.1, TOPY2 + 1.8, ZM + 3.0], look: [TOPX + 1.6, TOPY2 + 0.6, ZM + 0.1], fov: 50 };
  return { cp: [TOPX + 2.7, TOPY2 + 2.4, ZM + 6.6 + 0.1 * u], look: [TOPX + 2.75, TOPY2 + 0.8, ZM], fov: 56 };
}
// ---------- events / env ----------
function events(t) {
  if (t > T_SLIP && t < T_SLIP + 1.4) fx.push(['dust', xOf(4.2), yOf(4.2), ZB, T_SLIP + 0.3, 0.6, '170,170,180']);
  if (t > T_BONK && t < T_BONK + 1) fx.push(['burst', C_HIT[0], C_HIT[1] + 0.1, C_HIT[2], T_BONK, 46, '#ffe070', 0.9]);
  if (t > T_FLOOR && t < T_FLOOR + 1.4) fx.push(['dust', TOPX + 1.5, TOPY2, ZM, T_FLOOR, 0.8, '170,170,180']);
  if (t > 17.2 && t < 18.2) fx.push(['dust', TABX + 0.75, TOPY2, ZM - 0.35, 17.2, 0.4, '170,170,180']);
}
SHAKE = t => 0.004 + 0.04 * pulse(t, T_SLIP + 0.3, 0.25) + 0.07 * pulse(t, T_BONK, 0.3) + 0.04 * pulse(t, T_FLOOR, 0.25);
function setEnv(t) { const fx2 = tb(FX, t), fy = yOf(clamp(fx2 / STW + 0.5, 0, NS)); keyL.position.set(fx2 - 6, fy + 10, 8); keyL.target.position.set(fx2, fy, 0); keyL.shadow.camera.updateProjectionMatrix();
  const b = Math.min(sB(t), NS), l = Math.min(sL(t), NS); LLB.position.set(xOf(b), yOf(b) + 1.0, ZB); LLL.position.set(xOf(l), yOf(l) + 1.0, ZL);
  const mb = maxS(sB, Math.min(t, T_TOP)), ml = maxS(sL, Math.min(t, T_TOP));
  for (let i = 1; i <= NS; i++) { GLOW.B[i].emissiveIntensity = i <= mb + 0.3 ? 1.5 + 1.5 * Math.exp(-Math.max(0, t - (i / Math.max(1, mb)) * 0)) * 0 : 0; GLOW.L[i].emissiveIntensity = i <= ml + 0.3 ? 1.5 : 0; }
  const dO = ease(prog(t, T_DOOR, T_DOOR + 0.5)); DOOR.rotation.y = -1.6 * dO; DOORL.intensity = 8 * dO; }
window.renderFrame = function (tt) {
  t = tt; frameBegin(tt); fx = []; fx2 = []; reset(); placeAll(tt); setEnv(tt); events(tt);
  render3D(CAMF(tt), SHAKE(tt), BLOOMK);
  drawFx(tt); drawPizzaOnPlate(tt); drawProps(tt); drawDog(tt); drawChars(tt); drawFx2(tt); comics(tt);
  vignette(0.45);
  overlay('#fff', 0.35 * pulse(tt, T_BONK, 0.12)); overlay('#000', Math.max(prog(tt, TEND - 0.8, TEND), tt < 0.08 ? 1 - tt / 0.08 : 0));
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
