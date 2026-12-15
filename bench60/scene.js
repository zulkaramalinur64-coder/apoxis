// ================= THE NEW KID — benched, laughed at, 365 days of shots, buzzer beater. 60 s =================
const D1 = 12, D2 = 44, CARD = 56;
const GX = 0, CX = 100;                 // gym, outdoor court
const RIM_Y = 2.1, RIM_DX = 3.0;       // rim x offset from each venue origin
const SPOT = 0.6;                        // EGO's shooting spot (offset)
const BALL_R = 0.12;

// ---------- poses (standing, facing +x unless turned) ----------
const POINT = { lean: -0.12, head: -0.15, L: [0.1, -0.1, 0.1], R: [-0.1, 0, 0.1], aL: [0.4, 0.3, 1.5, 0], aR: [1.45, 0.12, 0.05, 0] };
const SET = { lean: 0.05, head: -0.25, py: -0.08, L: [0.45, -0.85, 0.08], R: [0.45, -0.85, 0.08], aL: [2.0, 0.35, 1.5, 0], aR: [2.3, 0.1, 1.7, 0] };
const REL = { lean: -0.05, head: -0.3, L: [0.05, -0.1, 0.06], R: [-0.05, -0.2, 0.06], aL: [2.6, 0.3, 0.4, 0], aR: [2.95, 0.1, 0.15, 0] };
const LAUGH = (t) => ({ lean: -0.18 + 0.06 * Math.sin(t * 14), head: -0.45, L: [0.05, 0, 0.1], R: [-0.05, 0, 0.1], aL: [0.55, 0.35, 1.7, 0], aR: [0.55, 0.35, 1.7, 0] });
const SAD = { lean: 0.2, head: 0.6, L: [0, 0, 0.06], R: [0, 0, 0.06], aL: [0.05, 0.1, 0.1, 0], aR: [0.05, 0.1, 0.1, 0] };
const SIT_B = { lean: 0.25, head: 0.35, L: [1.5, -1.5, 0.12], R: [1.5, -1.5, 0.12], aL: [0.7, 0.15, 0.6, 0], aR: [0.7, 0.15, 0.6, 0] };
const FLOOR_SIT = { lean: 0.7, head: 0.7, py: -0.32, L: [1.3, -2.0, 0.2], R: [1.3, -2.0, 0.2], aL: [1.0, 0.3, 1.2, 0], aR: [1.0, 0.3, 1.2, 0] };
const CLAP = (t) => { const c = 0.3 * Math.abs(Math.sin(t * 9)); return { lean: 0.02, head: -0.15, L: [0, 0, 0.08], R: [0, 0, 0.08], aL: [1.2, 0.1 + c, 1.0, 0], aR: [1.2, 0.1 + c, 1.0, 0] }; };
const DEFEND = (t) => ({ lean: 0.1, head: -0.2, py: -0.06, L: [0.35, -0.7, 0.2], R: [0.35, -0.7, 0.2], aL: [2.6, 0.5, 0.2, 0], aR: [1.0, 0.9, 0.3, 0] });
const dribble = (t, ph, run = false) => { const p = gaitPose(ph, run); p.aR = [0.55, 0.15, 0.25 + 0.35 * Math.abs(Math.sin(t * 6.5)), 0]; p.lean = run ? 0.25 : 0.12; return p; };

// ---------- textures / materials ----------
const woodFloor = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#c99058'; g.fillRect(0, 0, w, h); for (let i = 0; i < 32; i++) { g.fillStyle = i % 2 ? '#c38a52' : '#cf975f'; g.fillRect(0, i * 16, w, 15); g.fillStyle = 'rgba(80,40,10,.3)'; g.fillRect(0, i * 16 + 15, w, 1); g.fillRect((i * 151) % w, i * 16, 1, 16); }
  for (let i = 0; i < 9000; i++) { const v = Math.random() * 255; g.fillStyle = `rgba(${v},${v * 0.8},${v * 0.6},${Math.random() * 0.06})`; g.fillRect(Math.random() * w, Math.random() * h, 10 + Math.random() * 20, 1); } });
woodFloor.wrapS = woodFloor.wrapT = THREE.RepeatWrapping; woodFloor.repeat.set(6, 4);
const asphalt = noiseTex('#2c2e33', 26000, 0.22); asphalt.repeat.set(10, 6);
const fenceTex = canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#9aa0a8'; g.lineWidth = 3; for (let i = -8; i < 16; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 256, 256); g.stroke(); g.beginPath(); g.moveTo(i * 32 + 256, 0); g.lineTo(i * 32, 256); g.stroke(); } }, true);
fenceTex.wrapS = fenceTex.wrapT = THREE.RepeatWrapping; fenceTex.repeat.set(10, 2);
const winTex = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#14161c'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) { const on = Math.random() < 0.38; g.fillStyle = on ? (Math.random() < 0.5 ? '#ffd890' : '#ffe9c0') : '#1d2028'; g.fillRect(14 + x * 40, 14 + y * 31, 24, 19); } });
const hemi = new THREE.HemisphereLight(0xfff2e0, 0x2a2018, 0.6); scene.add(hemi);
const key = new THREE.DirectionalLight(0xfff0dc, 1.8); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -7, right: 7, top: 6, bottom: -3, near: 0.5, far: 40 }); key.shadow.bias = -0.0006; scene.add(key, key.target);
const rim = new THREE.PointLight(0xff2a3d, 5, 6, 1.5); scene.add(rim);
scene.fog.density = 0;
const lineM = std(0xcfcfcf, 0.7), orangeM = std(0xff6a1a, 0.4, 0.3, { emissive: 0x401000 }), whiteM = std(0xf2f2f2, 0.4), darkM = std(0x1c1e22, 0.5, 0.5);
function hoop(g, x0) { const rx = x0 + RIM_DX;
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.016, 8, 32), orangeM); r.rotation.x = Math.PI / 2; r.position.set(rx, RIM_Y, 0); g.add(r);
  box(0.05, 0.85, 1.15, whiteM, rx + 0.3, RIM_Y + 0.33, 0, g); box(0.055, 0.32, 0.45, std(0xff2a3d, 0.5), rx + 0.3, RIM_Y + 0.2, 0, g); box(0.06, 0.26, 0.36, whiteM, rx + 0.3, RIM_Y + 0.2, 0, g);
  box(0.12, RIM_Y + 0.5, 0.12, darkM, rx + 1.15, (RIM_Y + 0.5) / 2, -0.2, g); box(0.85, 0.08, 0.08, darkM, rx + 0.72, RIM_Y + 0.45, -0.1, g); box(0.15, 0.05, 0.05, orangeM, rx + 0.23, RIM_Y, 0, g); }
// gym
const gym = new THREE.Group(); scene.add(gym);
{ const g = gym; const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 14), std(0xffffff, 0.45, 0, { map: woodFloor })); fl.rotation.x = -Math.PI / 2; fl.position.set(GX + 2, 0, 1); fl.receiveShadow = true; g.add(fl);
  box(0.04, 0.005, 9, lineM, GX + SPOT - 0.2, 0.003, -0.5, g);
  const key3 = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 3.4), std(0xb02030, 0.6)); key3.rotation.x = -Math.PI / 2; key3.position.set(GX + RIM_DX - 0.4, 0.002, 0); g.add(key3);
  const wl = new THREE.Mesh(new THREE.PlaneGeometry(30, 10), std(0x20283a, 0.95)); wl.position.set(GX + 2, 5, -6); g.add(wl);
  const seatM = std(0x2a3550, 0.7), stepM = std(0x161b26, 0.8);
  for (let r = 0; r < 6; r++) { box(26, 0.45, 0.6, stepM, GX + 2, 0.225 + r * 0.45, -3.2 - r * 0.6, g); box(26, 0.12, 0.35, seatM, GX + 2, 0.5 + r * 0.45, -3.1 - r * 0.6, g); }
  for (let i = 0; i < 7; i++) { const b = box(0.9, 1.2, 0.03, std([0xff2a3d, 0xf2f2f2, 0x2a6fd0][i % 3], 0.7), GX - 3 + i * 1.6, 5.6, -5.95, g); }
  for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.4), new THREE.MeshBasicMaterial({ color: 0xfff4e0 })); l.position.set(GX - 3 + i * 2.2, 7.2, -2); g.add(l); }
  // bench
  box(2.4, 0.06, 0.45, std(0x8a6a48, 0.6, 0, { map: woodTex }), GX - 0.8, 0.42, -1.3, g); for (const dx of [-1.0, 1.0]) box(0.05, 0.42, 0.4, darkM, GX - 0.8 + dx, 0.21, -1.3, g);
  hoop(g, GX); }
// outdoor court
const court = new THREE.Group(); scene.add(court);
{ const g = court; const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 16), std(0xffffff, 0.85, 0, { map: asphalt })); fl.rotation.x = -Math.PI / 2; fl.position.set(CX + 2, 0, 1); fl.receiveShadow = true; g.add(fl);
  box(0.04, 0.005, 9, lineM, CX + SPOT - 0.2, 0.003, -0.5, g);
  court.puddle = new THREE.Mesh(new THREE.CircleGeometry(1.4, 32), std(0x1a2438, 0.05, 0.6)); court.puddle.rotation.x = -Math.PI / 2; court.puddle.scale.set(1.6, 0.6, 1); court.puddle.position.set(CX + 2.2, 0.004, 0.8); g.add(court.puddle);
  const fM = new THREE.MeshStandardMaterial({ map: fenceTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.5, metalness: 0.6 });
  const fe = new THREE.Mesh(new THREE.PlaneGeometry(26, 3.2), fM); fe.position.set(CX + 2, 1.6, -3.2); g.add(fe);
  for (let i = 0; i < 9; i++) box(0.06, 3.3, 0.06, darkM, CX - 10 + i * 3, 1.65, -3.2, g); box(26, 0.05, 0.05, darkM, CX + 2, 3.2, -3.2, g);
  for (let i = 0; i < 10; i++) { const h = 6 + rnd(i + 3) * 10; const b = new THREE.Mesh(new THREE.BoxGeometry(4 + rnd(i) * 3, h, 3), new THREE.MeshStandardMaterial({ map: winTex, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 0.5, roughness: 0.9 }));
    b.position.set(CX - 14 + i * 4.2, h / 2, -18 - rnd(i + 5) * 6); g.add(b); }
  // street lamp
  box(0.08, 4.0, 0.08, darkM, CX - 0.4, 2.0, -2.6, g); box(0.9, 0.06, 0.08, darkM, CX - 0.0, 4.0, -2.6, g); const hd = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.25), new THREE.MeshBasicMaterial({ color: 0xfff1c8 })); hd.position.set(CX + 0.35, 3.95, -2.6); g.add(hd);
  court.lamp = new THREE.SpotLight(0xffd9a0, 60, 12, 0.75, 0.6, 1.4); court.lamp.position.set(CX + 0.35, 3.9, -2.4); court.lamp.target.position.set(CX + 1.8, 0, 0.3); court.lamp.castShadow = true; g.add(court.lamp, court.lamp.target);
  hoop(g, CX); }

// ---------- people ----------
const ego = makeChar(true); setBulk(ego, 0.15);
const mates = [0, 1, 2].map(() => { const c = makeChar(false); setBulk(c, 0.2); return c; });
const coach = makeChar(false); setBulk(coach, 0.3); coach.fat = 0.2;
const def = makeChar(false); setBulk(def, 0.25);
const ALLC = [ego, ...mates, coach, def];
let SAY = [];
function stand(ch, pose, x, y = 0.02, fwd = [1, 0, 0]) { applyPose(ch, pose); standAt(ch, [x, y, 0], fwd); }
function sitAt(ch, pose, x, z) { applyPose(ch, pose); orient(ch, [1, 0, 0.6]); pelvisAt(ch, [x, 0.55, z]); }
// ---------- ball ----------
const RIMP = v => [v + RIM_DX, RIM_Y];
// shot path: release from hand [x,y] at t0, flight T, result 'make' | 'miss' | 'air'
function shotPath(t, t0, F, venue, res, T = 0.75) {
  const R = RIMP(venue); const u = (t - t0) / T;
  const tgt = res === 'make' ? [R[0], R[1] + 0.02] : res === 'miss' ? [R[0] - 0.16, R[1] + 0.06] : [R[0] - 0.55, R[1] - 0.5];
  const apex = Math.max(F[1], tgt[1]) + 1.0;
  if (u <= 1) { const x = lerp(F[0], tgt[0], u); const y = (1 - u) * (1 - u) * F[1] + 2 * (1 - u) * u * (2 * apex - (F[1] + tgt[1]) / 2) + u * u * tgt[1]; return { x, y, net: 0 }; }
  const d = (t - t0) - T;
  if (res === 'make') { if (d < 0.25) return { x: R[0] + 0.03 * d, y: R[1] - 0.45 * (d / 0.25), net: 1 - d / 0.25 }; const e = d - 0.25; const y = Math.max(BALL_R, R[1] - 0.45 - 4.9 * e * e - 1.5 * e); if (y > BALL_R) return { x: R[0] + 0.1 + 0.3 * e, y, net: 0 };
    const e2 = e - 0.35; return { x: R[0] + 0.2 + 0.8 * e2, y: BALL_R + Math.abs(Math.sin(e2 * 6)) * 0.6 * Math.exp(-e2 * 2), net: 0 }; }
  if (res === 'miss') { const x = tgt[0] - 1.2 * d, y = tgt[1] + 2.2 * d - 4.9 * d * d; if (y > BALL_R) return { x, y, net: 0, clank: d < 0.05 };
    const e = d - 0.67; return { x: tgt[0] - 1.2 * 0.67 - 0.6 * e, y: BALL_R + Math.abs(Math.sin(e * 6)) * 0.6 * Math.exp(-e * 2), net: 0 }; }
  const x = tgt[0] + 0.4 * d, y = tgt[1] - 2.0 * d - 4.9 * d * d; if (y > BALL_R) return { x, y, net: 0 }; const e = d - 0.4; return { x: tgt[0] + 0.16 + 0.5 * e, y: BALL_R + Math.abs(Math.sin(e * 6)) * 0.7 * Math.exp(-e * 2), net: 0 };
}
function drawBall(x, y, z, spin = 0) { const q = scrW(x, y, z); const k = HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * q.w.distanceTo(camera.position)); const r = BALL_R * k;
  octx.save(); octx.translate(q.x, q.y); octx.rotate(spin); octx.fillStyle = '#ff7a1f'; octx.strokeStyle = DARK; octx.lineWidth = Math.max(3, r * 0.14); octx.beginPath(); octx.arc(0, 0, r, 0, 7); octx.fill(); octx.stroke();
  octx.lineWidth = Math.max(2, r * 0.08); octx.beginPath(); octx.moveTo(-r, 0); octx.lineTo(r, 0); octx.moveTo(0, -r); octx.lineTo(0, r); octx.stroke(); octx.beginPath(); octx.arc(-r * 1.3, 0, r * 0.9, -0.8, 0.8); octx.stroke(); octx.beginPath(); octx.arc(r * 1.3, 0, r * 0.9, Math.PI - 0.8, Math.PI + 0.8); octx.stroke();
  octx.fillStyle = 'rgba(255,255,255,.25)'; octx.beginPath(); octx.arc(-r * 0.35, -r * 0.35, r * 0.3, 0, 7); octx.fill(); octx.restore(); }
function drawNet(venue, t, swish) { const R = RIMP(venue); octx.save(); octx.strokeStyle = 'rgba(245,245,245,.9)'; octx.lineWidth = 2.5;
  const n = 7, top = [], bot = []; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; const xr = Math.cos(a) * 0.17; top.push(scrW(R[0] + xr, RIM_Y, Math.sin(a) * 0.17)); const sw = swish * 0.1 * Math.sin(t * 30 + i); bot.push(scrW(R[0] + xr * 0.55 + sw, RIM_Y - 0.4 + 0.12 * swish, Math.sin(a) * 0.1)); }
  octx.beginPath(); for (let i = 0; i <= n; i++) { octx.moveTo(top[i].x, top[i].y); octx.lineTo(bot[Math.min(n, i + 1)].x, bot[Math.min(n, i + 1)].y); octx.moveTo(top[i].x, top[i].y); octx.lineTo(bot[Math.max(0, i - 1)].x, bot[Math.max(0, i - 1)].y); }
  for (let j = 1; j < 3; j++) { for (let i = 0; i <= n; i++) { const p = { x: lerp(top[i].x, bot[i].x, j / 3), y: lerp(top[i].y, bot[i].y, j / 3) }; i ? octx.lineTo(p.x, p.y) : octx.moveTo(p.x, p.y); } } octx.stroke(); octx.restore(); }

// ---------- montage shooting loop ----------
const shotCount = t => Math.round(50000 * Math.pow(prog(t, 12, 43), 1.6));
const pct = t => Math.round(lerp(12, 89, Math.pow(prog(t, 12, 41), 0.8)));
function cycleAt(t) { // returns {c0 (cycle start), P, res}
  const P = t < 24 ? 1.3 : 1.0; const base = t < 24 ? 12.2 : 24.0; const k = Math.floor((t - base) / P); const c0 = base + k * P; const p = lerp(0.15, 0.9, prog(c0, 12, 36));
  return { c0, P, k, res: rnd(k * 3.7 + (t < 24 ? 1 : 2)) < p ? 'make' : 'miss' }; }

// ---------- scene state ----------
function state(t) {
  SAY = []; ALLC.forEach(c => { c.root.visible = false; c.grey = 0; c.tag = null; }); ego.red = t >= D1; ego.glowCol = t < D1 ? 'rgba(180,110,255,0.6)' : 'rgba(255,55,70,0.65)'; ego.glowK = t >= D2 ? 0.75 : 0.45;
  def.grey = 0.75; coach.glowK = 0.2; mates.forEach(m => { m.glowK = 0.25; m.glowCol = 'rgba(255,255,255,0.25)'; });
  const S = { venue: GX, balls: [], cam: null, net: 0 };
  const show = (...cs) => cs.forEach(c => c.root.visible = true);
  if (t < D1 || t >= D2) {
    S.world = gym;
    if (t < D1) { show(ego, ...mates);
      // teammates practising
      mates.forEach((m, i) => { const x = GX + 1.4 + i * 0.6 + 0.25 * Math.sin(t * 1.2 + i * 2); const ph = t * 5 + i; let p = dribble(t + i, ph); let fwd = [i % 2 ? -1 : 1, 0, 0.2];
        if (t > 4.6 && t < 7.4 && i === 0) { p = POINT; fwd = [-1, 0, 0.3]; }
        if (t > 8.75 && t < 11.0) { p = LAUGH(t + i); fwd = [-1, 0, 0.4]; } stand(m, p, x, 0.02, fwd);
        if (!(t > 4.6 && t < 11) || i > 0) { const h = new THREE.Vector3(); m.root.updateMatrixWorld(true); m.arms.R.hand.getWorldPosition(h); S.balls.push([h.x, BALL_R + Math.abs(Math.sin((t + i) * 6.5)) * (h.y - BALL_R - 0.05), h.z + 0.05, t * 3]); } });
      if (t > 8.75 && t < 11) { SAY.push([mates[0], 'AIRBALL!', '#fff', prog(t, 8.8, 8.95)]); SAY.push([mates[2], 'HAHA', '#fff', prog(t, 9.0, 9.15)]); }
      if (t > 4.6 && t < 7.4) SAY.push([mates[0], 'SIT DOWN, NEW KID.', '#fff', prog(t, 4.7, 4.85) * (1 - prog(t, 7.2, 7.4))]);
      // EGO
      if (t < 3.8) { sitAt(ego, breathe(SIT_B, t), GX - 0.6, -1.3); }
      else if (t < 7.6) { const u = ease(prog(t, 3.8, 4.3)); applyPose(ego, mixPose(SIT_B, t < 7.4 ? { ...STAND, head: -0.1 } : SAD, u)); standAt(ego, [GX - 0.6 + 0.4 * u, 0.02, lerp(-1.3, -0.2, u)], [1, 0, 0]);
        if (t > 4.0 && t < 4.6) SAY.push([ego, 'CAN I PLAY?', '#e3c6ff', prog(t, 4.0, 4.1) * (1 - prog(t, 4.5, 4.6))]); }
      else { const x = GX + SPOT; const ts = 8.0;
        const p = t < ts - 0.3 ? STAND : t < ts ? mixPose(STAND, SET, prog(t, ts - 0.3, ts)) : t < ts + 0.3 ? mixPose(SET, REL, prog(t, ts, ts + 0.15)) : t < 10.4 ? mixPose(REL, SAD, ease(prog(t, ts + 0.6, ts + 1.2))) : SAD;
        stand(ego, p, lerp(GX - 0.2, x, ease(prog(t, 7.4, 7.8))), 0.02 + (t > ts && t < ts + 0.45 ? 0.25 * Math.sin(Math.PI * (t - ts) / 0.45) : 0));
        if (t < ts) { const h = new THREE.Vector3(); ego.root.updateMatrixWorld(true); ego.arms.R.hand.getWorldPosition(h); S.balls.push([h.x + 0.08, h.y + 0.08, h.z, 0]); }
        else { const b = shotPath(t, ts, [x + 0.15, 1.75], GX, 'air', 0.8); S.balls.push([b.x, b.y, 0, t * 6]); }
        // ball thrown back -> bonk
        if (t > 10.3 && t < 10.75) { const u = prog(t, 10.3, 10.75); S.balls.pop(); S.balls.push([lerp(GX + 1.8, x + 0.05, u), 1.0 + 1.0 * u - 0.5 * u * u + 0.2, 0.1, t * 10]); }
        if (t > 10.75) { const u = prog(t, 10.75, 11.8); S.balls.pop(); S.balls.push([x - 0.4 - 0.8 * u, BALL_R + Math.abs(Math.sin(u * 8)) * 0.5 * (1 - u), 0.2, t * 5]); S.bonk = prog(t, 10.75, 10.85) * (1 - prog(t, 11.5, 11.8)); ego.grey = prog(t, 10.9, 11.3); } }
      const cams = [[0, [GX + 0.5, 1.2, 6.4], [GX + 0.5, 0.95, 0], 44], [7.4, [GX + 1.8, 1.5, 6.6], [GX + 1.8, 1.35, 0], 48], [10.3, [GX + 1.1, 1.1, 4.6], [GX + 1.1, 0.85, 0], 44]];
      S.cam = camKeys(cams, t, 0.5);
    } else { // ---- final game ----
      show(ego, ...mates, coach, def); S.crowd = 1;
      const x = GX + SPOT;
      sitAt(mates[1], breathe(SIT_B, t), GX - 0.1, -1.3); stand(coach, t < 45.6 ? (t > 44.4 ? POINT : breathe(STAND, t)) : breathe(STAND, t), GX + 0.35, 0.02, [-1, 0, 0.5]);
      if (t > 44.5 && t < 45.6) SAY.push([coach, 'YOU. GO.', '#fff', prog(t, 44.55, 44.7) * (1 - prog(t, 45.4, 45.6))]);
      stand(mates[0], t < 46.6 ? dribble(t, t * 5) : t < 47.0 ? POINT : breathe(STAND, t), GX + 2.3, 0.02, [-1, 0, 0]); stand(mates[2], breathe(STAND, t), GX + 2.7, 0.02, [-1, 0, 0.3]);
      // EGO: bench -> court -> shot
      const tc = 46.6, ts = 47.65, T = 2.5;
      if (t < 45.3) sitAt(ego, breathe(SIT_B, t), GX - 0.6, -1.3);
      else if (t < tc) { const u = ease(prog(t, 45.3, 46.3)); applyPose(ego, gaitPose(t * 9, true)); standAt(ego, [lerp(GX - 0.6, x, u), 0.02, lerp(-1.3, 0, u)], [1, 0, -0.3 * (1 - u)]); }
      else { const p = t < ts - 0.35 ? dribble(t, t * 4) : t < ts ? mixPose(STAND, SET, prog(t, ts - 0.35, ts)) : t < ts + 0.4 ? mixPose(SET, REL, prog(t, ts, ts + 0.15)) : t < 50.2 ? REL : breathe(VICTORY, t);
        const jy = t > ts && t < ts + 0.55 ? 0.3 * Math.sin(Math.PI * (t - ts) / 0.55) : 0; stand(ego, p, x, 0.02 + jy); }
      stand(def, t < ts ? DEFEND(t) : { ...DEFEND(t), aL: [2.9, 0.3, 0.1, 0] }, x + 0.75, 0.02 + (t > ts + 0.05 && t < ts + 0.6 ? 0.28 * Math.sin(Math.PI * (t - ts - 0.05) / 0.55) : 0), [-1, 0, 0]);
      // ball: dribble by mate -> pass -> EGO -> shot (slow motion flight)
      if (t < 46.2) { const h = new THREE.Vector3(); mates[0].root.updateMatrixWorld(true); mates[0].arms.R.hand.getWorldPosition(h); S.balls.push([h.x, BALL_R + Math.abs(Math.sin(t * 6.5)) * (h.y - BALL_R - 0.05), 0.05, t * 3]); }
      else if (t < tc) { const u = prog(t, 46.2, tc); S.balls.push([lerp(GX + 2.1, x + 0.2, u), 1.0 + 0.3 * Math.sin(Math.PI * u), 0.05, t * 8]); }
      else if (t < ts) { const h = new THREE.Vector3(); ego.root.updateMatrixWorld(true); ego.arms.R.hand.getWorldPosition(h); const dr = t < ts - 0.35; S.balls.push([h.x + 0.06, dr ? BALL_R + Math.abs(Math.sin(t * 6.5)) * (h.y - BALL_R - 0.05) : h.y + 0.08, 0.05, t * 3]); }
      else { const b = shotPath(t, ts, [x + 0.12, 2.05], GX, 'make', T); S.balls.push([b.x, b.y, 0, t * 4]); S.net = b.net; }
      if (t > 50.3) { mates.forEach((m, i) => { if (i === 1) return; stand(m, breathe(VICTORY, t + i), GX + 1.3 + i * 0.45, 0.02 + 0.15 * Math.abs(Math.sin(t * 5 + i)), [-1, 0, 0.3]); }); sitAt(mates[1], CLAP(t), GX - 0.1, -1.3); stand(coach, CLAP(t), GX + 0.35, 0.02, [-1, 0, 0.5]); }
      const cams = [[44, [GX - 0.2, 1.1, 4.4], [GX - 0.2, 0.9, 0], 44], [45.3, [GX + 1.0, 1.3, 5.8], [GX + 1.0, 1.1, 0], 46], [47.4, [GX + 1.8, 1.5, 6.8], [GX + 1.8, 1.4, 0], 48], [50.4, [GX + 1.0, 1.2, 5.0], [GX + 1.0, 1.0, 0], 46]];
      S.cam = camKeys(cams, t, 0.6); S.ts = ts; S.T = T;
    }
  } else { // ---- outdoor montage ----
    S.world = court; S.venue = CX; show(ego); const x = CX + SPOT;
    if (t < 36 && !(t > 30.5 && t < 32.5)) { const C = cycleAt(t); const u = t - C.c0, ts = 0.45;
      const p = u < 0.3 ? STAND : u < ts ? mixPose(STAND, SET, prog(u, 0.3, ts)) : u < ts + 0.3 ? mixPose(SET, REL, prog(u, ts, ts + 0.12)) : mixPose(REL, STAND, prog(u, ts + 0.45, C.P));
      stand(ego, p, x, 0.02 + (u > ts && u < ts + 0.4 ? 0.22 * Math.sin(Math.PI * (u - ts) / 0.4) : 0));
      if (u < 0.3) { const v = u / 0.3; S.balls.push([lerp(CX + 2.9, x + 0.1, v), BALL_R + Math.abs(Math.sin(v * Math.PI * 2)) * 0.6 + v * 0.8, 0.05, t * 6]); }
      else if (u < ts) { const h = new THREE.Vector3(); ego.root.updateMatrixWorld(true); ego.arms.R.hand.getWorldPosition(h); S.balls.push([h.x + 0.06, h.y + 0.08, 0.05, 0]); }
      else { const b = shotPath(t, C.c0 + ts, [x + 0.12, 1.9], CX, C.res, 0.62); S.balls.push([b.x, b.y, 0, t * 6]); S.net = b.net; }
    } else if (t <= 32.5 && t >= 30.5) { // dribble drill
      const ph = t * 8; const p = dribble(t, ph, true); p.aL = [0.55, 0.15, 0.25 + 0.35 * Math.abs(Math.cos(t * 6.5)), 0]; stand(ego, p, x + 0.6 + 0.5 * Math.sin(t * 2.2), 0.02, [Math.cos(t * 2.2) > 0 ? 1 : -1, 0, 0.2]);
      const h = new THREE.Vector3(); ego.root.updateMatrixWorld(true); ego.arms[Math.sin(t * 6.5) > 0 ? 'R' : 'L'].hand.getWorldPosition(h); S.balls.push([h.x, BALL_R + Math.abs(Math.sin(t * 13)) * (h.y - BALL_R - 0.05), h.z + 0.05, t * 5]);
    } else if (t < 41) { // low point: misses, sits in the rain, gets up, swish
      if (t < 36.9) { const u = t - 36.0; const p = u < 0.2 ? SET : mixPose(SET, REL, prog(u, 0.2, 0.32)); stand(ego, p, x, 0.02); const b = shotPath(t, 36.2, [x + 0.12, 1.9], CX, 'miss', 0.62); S.balls.push([b.x, b.y, 0, t * 6]); }
      else if (t < 39.3) { const u = ease(prog(t, 36.9, 37.5)); applyPose(ego, mixPose(SAD, FLOOR_SIT, u)); standAt(ego, [x, 0.02, 0], [1, 0, 0.3 * u]); S.balls.push([x - 1.2, BALL_R, 0.4, 0]); if (t > 37.6) SAY.push([ego, '...', '#fff', prog(t, 37.6, 37.8) * (1 - prog(t, 39.0, 39.2))]); }
      else { const u = t - 39.3; const p = u < 0.6 ? mixPose(FLOOR_SIT, STAND, ease(u / 0.6)) : u < 0.9 ? mixPose(STAND, SET, prog(u, 0.6, 0.9)) : u < 1.2 ? mixPose(SET, REL, prog(u, 0.9, 1.02)) : REL; stand(ego, p, x, 0.02);
        if (u < 0.9) { const h = new THREE.Vector3(); ego.root.updateMatrixWorld(true); ego.arms.R.hand.getWorldPosition(h); S.balls.push([u < 0.6 ? lerp(x - 1.2, h.x, u / 0.6) : h.x + 0.06, u < 0.6 ? lerp(BALL_R, h.y, u / 0.6) : h.y + 0.08, 0.05, 0]); }
        else { const b = shotPath(t, 40.2, [x + 0.12, 1.9], CX, 'make', 0.62); S.balls.push([b.x, b.y, 0, t * 6]); S.net = b.net; } }
    } else { const u = ease(prog(t, 41.3, 43.5)); applyPose(ego, u > 0 ? gaitPose(t * 6, false) : breathe(STAND, t)); standAt(ego, [x - 1.6 * u, 0.02, 0], [u > 0 ? -1 : 1, 0, 0]);
      const h = new THREE.Vector3(); ego.root.updateMatrixWorld(true); ego.arms.L.hand.getWorldPosition(h); S.balls.push([h.x, h.y + 0.05, h.z + 0.08, 0]); }
    S.cam = { cp: [CX + 1.6, 1.4, 6.6], look: [CX + 1.6, 1.3, 0], fov: 48 };
    if (t > 36.9 && t < 39.3) S.cam = { cp: [x + 0.2, 1.1, 4.2], look: [x + 0.2, 0.7, 0], fov: 46 };
  }
  return S;
}
function camKeys(keys, t, dur) { let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++; const k = keys[i]; if (i === 0) return { cp: k[1], look: k[2], fov: k[3] };
  const p = keys[i - 1], u = ease(prog(t, k[0], k[0] + dur)); return { cp: lerp3(p[1], k[1], u), look: lerp3(p[2], k[2], u), fov: lerp(p[3], k[3], u) }; }

// ---------- 2D overlays ----------
function crowd(t, on, cheer) { if (!on) return; octx.save(); for (let r = 0; r < 6; r++) for (let i = 0; i < 26; i++) { const x = GX - 8 + i * 0.85 + (r % 2) * 0.4 + 0.15 * rnd(i + r * 31); const jump = cheer * Math.abs(Math.sin(t * 7 + i * 1.3 + r)) * 0.12;
  const q = scrW(x, 0.95 + r * 0.45 + jump, -3.25 - r * 0.6); const k = HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * q.w.distanceTo(camera.position)); const c = ['#3a4a6a', '#6a3a4a', '#4a5a3a', '#5a4a6a', '#2a3a5a'][(i + r) % 5];
  octx.fillStyle = c; octx.beginPath(); octx.ellipse(q.x, q.y + 0.12 * k, 0.17 * k, 0.12 * k, 0, Math.PI, 0); octx.fill(); octx.fillStyle = '#d8d2c8'; octx.beginPath(); octx.arc(q.x, q.y - 0.04 * k, 0.085 * k, 0, 7); octx.fill();
  if (cheer > 0.5 && (i + r) % 3 === 0) { octx.strokeStyle = '#d8d2c8'; octx.lineWidth = 0.04 * k; octx.beginPath(); octx.moveTo(q.x - 0.12 * k, q.y + 0.05 * k); octx.lineTo(q.x - 0.2 * k, q.y - 0.2 * k - jump * k); octx.moveTo(q.x + 0.12 * k, q.y + 0.05 * k); octx.lineTo(q.x + 0.2 * k, q.y - 0.2 * k - jump * k); octx.stroke(); }
  if (rnd(i * 7 + r + Math.floor(t * 8)) > 0.985) { octx.fillStyle = 'rgba(255,255,255,.9)'; octx.beginPath(); octx.arc(q.x, q.y, 0.06 * k, 0, 7); octx.fill(); } } octx.restore(); }
function rain(t, a) { if (a <= 0) return; octx.save(); octx.globalAlpha = 0.35 * a; octx.strokeStyle = '#b8c8e0'; octx.lineWidth = 2; octx.beginPath(); for (let i = 0; i < 160; i++) { const x = rnd(i) * W * 1.2 - 60 + ((t * 400) % 60), y = (rnd(i + 3) * H + t * 2200) % H; octx.moveTo(x, y); octx.lineTo(x - 12, y + 46); } octx.stroke(); octx.restore(); }
function snow(t, a) { if (a <= 0) return; octx.save(); octx.fillStyle = '#fff'; for (let i = 0; i < 110; i++) { const x = (rnd(i) * W + 40 * Math.sin(t + i)) % W, y = (rnd(i + 3) * H + t * 160 * (0.6 + rnd(i + 5))) % H; octx.globalAlpha = 0.7 * a; octx.beginPath(); octx.arc(x, y, 2 + 3 * rnd(i + 7), 0, 7); octx.fill(); } octx.restore(); }
function confetti(t, t0) { const d = t - t0; if (d < 0) return; octx.save(); for (let i = 0; i < 120; i++) { const x = rnd(i) * W + 60 * Math.sin(d * 2 + i), y = -60 + (d * (300 + 300 * rnd(i + 2)) + rnd(i + 4) * 300) % (H + 100); octx.fillStyle = [RED, '#fff', '#ffc23a'][i % 3];
  octx.save(); octx.translate(x, y); octx.rotate(d * 5 + i); octx.fillRect(-7, -3, 14, 6); octx.restore(); } octx.restore(); }
function drawSay() { if (CLEAN) return; for (const [ch, s, col, a] of SAY) { if (a <= 0 || !ch.root.visible) continue; const q = scr(ch.neck, 0, 0.2, 0); const k = HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * q.w.distanceTo(camera.position));
  text(s, clamp(q.x, 230, W - 230), q.y - 0.32 * k, 38, 900, col, 3, a, 'center', 'rgba(0,0,0,.9)'); } }
function bonkFx(S) { if (!S.bonk) return; const q = scr(ego.neck, 0, 0.3, 0); octx.save(); octx.globalAlpha = S.bonk; octx.fillStyle = '#ffd23a'; octx.strokeStyle = DARK; octx.lineWidth = 3;
  for (let i = 0; i < 4; i++) { const a = curT * 4 + i * Math.PI / 2; const x = q.x + Math.cos(a) * 70, y = q.y - 40 + Math.sin(a) * 18; octx.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 7 : 16, b = j * Math.PI / 5 - Math.PI / 2; octx.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r); } octx.closePath(); octx.fill(); octx.stroke(); } octx.restore(); }
function pill(label, y, col, alpha = 1, scale = 1, w = 330, fs = 58) {
  if (alpha <= 0) return; const c = col === true ? RED : col || null; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale);
  octx.fillStyle = 'rgba(6,6,8,.9)'; octx.strokeStyle = c || 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (c) { octx.shadowColor = c; octx.shadowBlur = 30; }
  octx.beginPath(); octx.roundRect(-w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.font = `800 ${fs}px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = c || '#fff'; octx.fillText(label, 2, 4); octx.restore(); }
function bigCaption(lines, t0, t1, t, y) { const a = prog(t, t0, t0 + 0.12) * (1 - prog(t, t1 - 0.15, t1)); if (a <= 0) return; const s = lerp(1.25, 1, easeOut(prog(t, t0, t0 + 0.25)));
  octx.save(); octx.translate(W / 2, y); octx.scale(s, s); lines.forEach(([str, col, size], k) => text(str, 0, k * size * 1.02, size, 900, col, 1, a, 'center', col === RED ? 'rgba(255,42,61,.85)' : null)); octx.restore(); }
function scoreboard(t, y, ts, T) { const fin = t >= 50.2; const left = clamp(3 - 3 * prog(t, ts, ts + T * 0.8), 0, 3); const clk = left > 0 ? `0:0${Math.ceil(left)}` : '0:00';
  octx.save(); octx.translate(W / 2, y); octx.fillStyle = 'rgba(8,8,10,.92)'; octx.strokeStyle = 'rgba(255,255,255,.3)'; octx.lineWidth = 3; octx.beginPath(); octx.roundRect(-330, -70, 660, 140, 22); octx.fill(); octx.stroke(); octx.restore();
  text('HOME', W / 2 - 230, y - 32, 26, 800, 'rgba(255,255,255,.7)', 5, 1, 'center'); text('AWAY', W / 2 + 230, y - 32, 26, 800, 'rgba(255,255,255,.7)', 5, 1, 'center');
  const hs = fin ? 71 : 68, s = fin ? lerp(1.6, 1, easeOut(prog(t, 50.2, 50.5))) : 1; octx.save(); octx.translate(W / 2 - 230, y + 22); octx.scale(s, s); text(String(hs), 0, 0, 64, 900, fin ? RED : '#fff', 0, 1, 'center', fin ? 'rgba(255,42,61,.9)' : null); octx.restore();
  text('70', W / 2 + 230, y + 22, 64, 900, '#fff', 0, 1, 'center'); text(clk, W / 2, y + 10, 70, 900, left < 1.01 ? RED : '#ffd23a', 2, 1, 'center', left < 1.01 ? 'rgba(255,42,61,.8)' : null); }

// ---------- render ----------
let curT = 0;
window.renderFrame = function (t) {
  curT = t; octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  if (t < CARD) {
    const S = state(t); gym.visible = S.world === gym; court.visible = S.world === court;
    if (S.world === gym) { const game = t >= D2; scene.background = new THREE.Color(game ? 0x161c2a : 0x10141e); hemi.intensity = game ? 0.85 : 0.5; key.intensity = game ? 2.2 : 1.3; key.color.setHex(0xfff0dc); }
    else { scene.background = new THREE.Color(t > 41 ? 0x2a1418 : 0x0a0e1a); hemi.intensity = 0.22; key.intensity = 0.3; key.color.setHex(0x8fa8ff); court.lamp.intensity = 60;
      court.puddle.visible = false; }
    rim.intensity = t >= D1 ? 6 : 2; const ep = new THREE.Vector3(); ego.root.getWorldPosition(ep); rim.position.set(ep.x - 0.6, 1.4, 1.0);
    const shk = 0.06 * pulse(t, D1, 0.3) + 0.06 * pulse(t, D2, 0.35) + 0.08 * pulse(t, 50.2, 0.35) + 0.04 * pulse(t, 10.75, 0.2); const kk = Math.floor(t * 60);
    ensureSize(H); camera.fov = S.cam.fov; camera.updateProjectionMatrix(); camera.position.set(S.cam.cp[0] + (rnd(kk) - 0.5) * shk, S.cam.cp[1] + (rnd(kk + 3) - 0.5) * shk, S.cam.cp[2]); camera.lookAt(...S.cam.look);
    key.position.set(S.cam.look[0] - 3, 8, 4); key.target.position.set(S.cam.look[0], 0, 0);
    bloom.strength = 0.55; composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); HH = H; OFFY = 0;
    if (S.crowd) crowd(t, 1, prog(t, 50.2, 50.4));
    drawSticks(ALLC, null, t); S.balls.forEach(b => drawBall(...b)); drawNet(S.venue, t, S.net); bonkFx(S); drawSay();
    if (S.world === court) { rain(t, (t > 24 && t < 30 ? 1 : 0) + (t > 36 && t < 41 ? 1 : 0)); snow(t, t > 30 && t < 36 ? 1 : 0); }
    if (t > 50.2) confetti(t, 50.2);
    const v = octx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
    // ---- text ----
    if (S.world === court) { const g2 = octx.createLinearGradient(0, 0, 0, 760); g2.addColorStop(0, 'rgba(0,0,0,.85)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); octx.fillStyle = g2; octx.fillRect(0, 0, W, 760); }
    if (!CLEAN) { const hy = TT ? 230 : 190;
      if (t < D1) { pill('THE NEW KID', hy, null, prog(t, 0.2, 0.5), 1, 440);
        const caps = [[0.5, 3.9, 'DAY 1 ON THE TEAM.'], [4.0, 7.4, 'NOBODY PASSED HIM THE BALL.'], [7.6, 10.3, 'SO HE TOOK A SHOT.'], [10.4, 11.9, 'THEY NEVER LET HIM FORGET IT.']];
        for (const [a, b, s] of caps) text(s, W / 2, hy + 100, 34, 800, '#fff', 5, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b)), 'center'); }
      else if (t < D2) { const day = Math.max(1, Math.round(365 * Math.pow(prog(t, 12, 43.5), 1.15)));
        pill(`DAY ${day}`, hy, true, 1, 1 + 0.1 * pulse(t, D1, 0.3), 330, 56);
        if (t < 41) { text('SHOTS', W / 2, hy + 120, 28, 800, 'rgba(255,255,255,.75)', 8, 1, 'center'); text(shotCount(t).toLocaleString('en-US'), W / 2, hy + 205, 110, 900, '#fff', 2, 1, 'center', 'rgba(255,42,61,.7)');
          text(`MADE ${pct(t)}%`, W / 2, hy + 290, 34, 800, pct(t) > 70 ? RED : 'rgba(255,255,255,.8)', 5, 1, 'center'); }
        const subs = [[12.3, 16.5, 'EVERY NIGHT. ALONE.'], [16.6, 23.8, 'MISS. AGAIN. MISS. AGAIN.'], [24.1, 29.9, 'RAIN.'], [30.1, 35.9, 'SNOW.'], [37.0, 39.2, 'HE ALMOST QUIT.'], [39.4, 40.9, 'ALMOST.'], [41.2, 43.7, 'FINAL GAME.']];
        for (const [a, b, s] of subs) text(s, W / 2, t < 41 ? 1350 : hy + 120, s === 'FINAL GAME.' ? 64 : 48, 900, s === 'FINAL GAME.' || s === 'ALMOST.' ? RED : '#fff', 3, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b)), 'center', s === 'FINAL GAME.' ? 'rgba(255,42,61,.8)' : 'rgba(0,0,0,.8)'); }
      else { if (t < 50.4) scoreboard(t, hy + 60, 47.65, 2.5); else scoreboard(t, hy + 60, 47.65, 2.5);
        bigCaption([['BUZZER', '#fff', 110], ['BEATER.', RED, 120]], 50.4, 52.9, t, 560);
        bigCaption([['THEY STOPPED', '#fff', 86], ['LAUGHING.', RED, 100]], 53.0, 55.85, t, 560); }
    }
    if (t >= D1 && t < D2) { const bu = prog(t, 41.0, 43.78) * (t < 43.78 ? 1 : 0); if (bu > 0) { const gr = octx.createLinearGradient(0, H, 0, H - 1000 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.5 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); } }
    if (t > 47.9 && t < 50.2) { overlay('#000', 0.15); }
    overlay('#fff', 0.7 * pulse(t, D1, 0.25) + 0.8 * pulse(t, D2, 0.3) + 0.6 * pulse(t, 50.2, 0.2)); overlay(RED, 0.35 * pulse(t, 49.65, 0.3));
  }
  if (t >= CARD) { overlay('#000', 1); const a1 = easeOut(prog(t, CARD + 0.1, CARD + 0.5));
    text('Day 1: the bench.', W / 2, 760 - 20 * (1 - a1), 58, 700, '#f2f2f2', 1, a1);
    text('Day 365: the last shot.', W / 2, 845 - 20 * (1 - a1), 58, 700, '#9a9ca2', 1, prog(t, CARD + 0.4, CARD + 0.7));
    const a2 = prog(t, CARD + 0.9, CARD + 1.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, CARD + 0.9, CARD + 1.25))); octx.save(); octx.translate(W / 2, 1010); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 104px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, CARD + 0.9, 0.6); octx.fillStyle = RED; octx.fillText('THE BENCH', 1, 0); octx.fillText('MADE HIM.', 1, 116); octx.restore(); }
    overlay(RED, 0.2 * pulse(t, CARD + 0.9, 0.3)); overlay('#000', prog(t, 59.2, 60)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - CARD) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
