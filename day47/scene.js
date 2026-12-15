// ================= NOBODY CLAPS ON DAY 47 — run when nobody claps. 60 s =================
const D1 = 12, D2 = 44, CARD = 56;
const V = 2.2;                       // run speed
const SEGS = [ // [t0, t1, x start, day, sky]
  [0, 12, 0, 1], [12, 16, 80, 7], [16, 20, 160, 20], [20, 24, 240, 33], [24, 44, 320, 47]];
const FIN = 500;
const segOf = t => SEGS.find(s => t >= s[0] && t < s[1]) || SEGS[SEGS.length - 1];

// ---------- materials / textures ----------
const hemi = new THREE.HemisphereLight(0xfff0e0, 0x202030, 0.7); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffe0c0, 2.0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -8, right: 8, top: 6, bottom: -4, near: 0.5, far: 40 }); key.shadow.bias = -0.0006; scene.add(key, key.target);
const rim = new THREE.PointLight(0xff2a3d, 6, 6, 1.5); scene.add(rim);
const lampL = new THREE.SpotLight(0xffd9a0, 0, 12, 0.8, 0.6, 1.4); lampL.castShadow = true; scene.add(lampL, lampL.target);
const asphalt = noiseTex('#34363c', 26000, 0.2); asphalt.repeat.set(80, 2);
const pave = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#8a8780'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(40,36,30,.5)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } });
pave.wrapS = pave.wrapT = THREE.RepeatWrapping; pave.repeat.set(300, 2);
const winTex = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#5a5048'; g.fillRect(0, 0, w, h); for (let y = 0; y < 14; y++) for (let x = 0; x < 5; x++) { const on = Math.random() < 0.35; g.fillStyle = on ? '#ffd890' : '#2a2c34'; g.fillRect(16 + x * 48, 18 + y * 35, 28, 22); } });
const world = new THREE.Group(); scene.add(world);
{ const road = new THREE.Mesh(new THREE.PlaneGeometry(700, 5), std(0xffffff, 0.75, 0, { map: asphalt })); road.rotation.x = -Math.PI / 2; road.position.set(250, 0, 1.2); road.receiveShadow = true; world.add(road);
  const sw = box(700, 0.12, 2.4, std(0xffffff, 0.9, 0, { map: pave }), 250, 0.06, -2.1, world); sw.receiveShadow = true; box(700, 0.14, 0.14, std(0xb8b4ac, 0.8), 250, 0.07, -0.9, world);
  for (let x = -10; x < 680; x += 3) box(1.4, 0.005, 0.1, std(0xe8e4da, 0.7), x, 0.004, 1.6, world);
  const bM = [std(0xffffff, 0.9, 0, { map: winTex, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 0.0 }), std(0xffffff, 0.9, 0, { map: winTex, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 0.0 })];
  world.bM = bM;
  for (let x = -10; x < 680; x += 7.5) { const h = 5 + rnd(x) * 9; const b = new THREE.Mesh(new THREE.BoxGeometry(7, h, 5), bM[Math.round(rnd(x + 1))]); b.position.set(x, h / 2, -6); world.add(b); }
  world.lamps = []; const pM = std(0x22252a, 0.5, 0.5); const hM = new THREE.MeshBasicMaterial({ color: 0xfff0c8 }); world.lampHead = hM;
  for (let x = 2; x < 680; x += 9) { box(0.08, 3.4, 0.08, pM, x, 1.7, -1.1, world); box(0.06, 0.06, 0.7, pM, x, 3.4, -0.8, world); const hd = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.2), hM); hd.position.set(x, 3.36, -0.5); world.add(hd); world.lamps.push(x); }
  const trM = std(0x3a6a3a, 1, 0, { flatShading: true }), tkM = std(0x4a3626, 1); world.trees = [];
  for (let x = 6.5; x < 680; x += 9) { if (x > FIN - 32 && x < FIN + 22) continue; world.trees.push(box(0.12, 1.2, 0.12, tkM, x, 0.6, -2.6, world)); const c = new THREE.Mesh(new THREE.IcosahedronGeometry(0.75, 0), trM); c.position.set(x, 1.7, -2.6); c.scale.y = 1.3; world.add(c); world.trees.push(c); }
  // finish line
  const fM = std(0xf2f2f2, 0.5), rM = std(0xd81e30, 0.5);
  for (const z of [-1.0, 2.6]) box(0.25, 3.2, 0.25, fM, FIN, 1.6, z, world);
  const ban = canvasTex(1024, 160, (g, w, h) => { g.fillStyle = '#d81e30'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 110px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FINISH', w / 2, h / 2 + 6);
    for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#111' : '#fff'; g.fillRect(i * 64, 0, 64, 14); g.fillRect(i * 64 + 32 * 0, h - 14, 64, 14); } });
  const bn = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.6, 3.8), [rM, rM, rM, rM, std(0xffffff, 0.6, 0, { map: ban }), std(0xffffff, 0.6, 0, { map: ban })]); bn.rotation.y = Math.PI / 2; bn.position.set(FIN, 3.1, 0.8); world.add(bn);
  bn.rotation.y = 0; bn.geometry = new THREE.BoxGeometry(0.2, 0.6, 3.8); bn.material = [std(0xffffff, 0.6, 0, { map: ban }), std(0xffffff, 0.6, 0, { map: ban }), rM, rM, rM, rM];
  for (let x = FIN - 30; x < FIN + 20; x += 1.6) { box(1.5, 0.9, 0.06, std(Math.round(x) % 2 ? 0xd81e30 : 0xf2f2f2, 0.6), x, 0.55, -0.95, world); }
}
// ---------- characters ----------
const hero = makeChar(true); setBulk(hero, 0.3);
const crowdC = [0, 1, 2, 3, 4, 5].map(i => { const c = makeChar(false); setBulk(c, 0.1 + 0.1 * (i % 3)); c.fat = i === 3 ? 0.4 : 0; c.glowK = 0.25; c.glowCol = 'rgba(255,255,255,0.3)'; return c; });
const ALLC = [hero, ...crowdC];
const CLAPP = (t, k = 1) => { const c = 0.3 * Math.abs(Math.sin(t * 9 + k)); return { lean: 0.02, head: -0.15, L: [0, 0, 0.08], R: [0, 0, 0.08], aL: [1.2, 0.1 + c, 1.0, 0], aR: [1.2, 0.1 + c, 1.0, 0] }; };
const CHEER = (t, k = 0) => ({ lean: -0.05, head: -0.3, L: [0, 0, 0.1], R: [0, 0, 0.1], aL: [0.25 + 0.2 * Math.sin(t * 8 + k), 2.5, 0, 0.2], aR: [0.25 - 0.2 * Math.sin(t * 8 + k), 2.5, 0, 0.2] });
const PHONE = t => ({ ...STAND, head: 0.5, aR: [1.3, 0.2, 1.5, 0], aL: [0.3, 0.2, 0.6, 0] });
const BENT = t => ({ lean: 0.85, head: -0.45 + 0.05 * Math.sin(t * 5), py: -0.05, L: [0.35, -0.55, 0.12], R: [0.25, -0.45, 0.12], aL: [0.9, 0.25, 0.15, 0], aR: [0.9, 0.25, 0.15, 0] });
const SAY = [];
// clappers per segment: [dx, z, pose-type, sign]
const CROWDS = { 1: [[4, -1.4, 'cheer', 'GO!'], [5, -1.9, 'clap'], [7.5, -1.5, 'clap', 'PROUD OF YOU!'], [9, -2.0, 'cheer'], [12, -1.5, 'clap'], [13.2, -1.9, 'clap']],
  7: [[3.5, -1.5, 'clap'], [5.2, -1.8, 'clap0'], [6.5, -1.5, 'stand']], 20: [[4.5, -1.6, 'phone']], 33: [], 47: [] };
// hero x along the run
function heroX(t) { const s = segOf(t); const x0 = s[2], t0 = s[0];
  if (t < D2) { if (s[3] !== 47) return x0 + V * (t - t0) + (t0 === 0 ? 0 : 0);
    // day 47: run, stop under a lamp 36-39.6, run again
    const A = x0 + V * 11.5; if (t < 35.5) return x0 + V * (t - 24); if (t < 36) { const u = t - 35.5; return A + V * (u - u * u); }
    const xs = A + 0.25 * V; if (t < 39.6) return xs; if (t < 40.2) { const u = t - 39.6; return xs + V * u * u / 1.2; }
    return xs + 0.3 * V + V * (t - 40.2) + (t > 41 ? 0.35 * V * (t - 41) : 0); }
  // finish: slow motion 47.1-48.2
  const tw = t < 47.1 ? t : t < 48.2 ? 47.1 + (t - 47.1) * 0.3 : 47.1 + 0.33 + (t - 48.2); const x = FIN - 9.6 + V * 1.3 * (Math.min(tw, 48.4) - 44);
  if (tw <= 48.4) return x; const d = tw - 48.4; return FIN - 9.6 + V * 1.3 * 4.4 + V * 1.3 * (d - d * d / 2.4) * (d < 1.2 ? 1 : 0) + (d >= 1.2 ? V * 1.3 * 0.6 : 0); }
function stateAt(t) {
  SAY.length = 0; ALLC.forEach(c => { c.root.visible = false; c.phoneOn = false; c.grey = 0; });
  hero.root.visible = true; const x = heroX(t); const dx = heroX(t + 0.02) - x; const run = dx > 0.0005;
  const seg = segOf(t), day = seg[3];
  if (t < D2 && day === 47 && t >= 36 && t < 39.6) { applyPose(hero, mixPose(gaitPose(t * 9, true), BENT(t), ease(prog(t, 36, 36.5)) * (1 - ease(prog(t, 39.2, 39.6))))); standAt(hero, [x, 0.02, 0.6], [1, 0, 0]); }
  else if (t >= D2 && t > 49.3) { applyPose(hero, mixPose(gaitPose(t * 9, true), breathe(VICTORY, t), ease(prog(t, 49.3, 49.8)))); standAt(hero, [x, 0.02, 0.6], [lerp(1, 0.3, prog(t, 49.5, 50)), 0, lerp(0, 1, prog(t, 49.5, 50))]); }
  else { const tw = t >= D2 && t > 47.1 && t < 48.2 ? 47.1 + (t - 47.1) * 0.3 : t; const p = gaitPose(tw * 9.5, true); if (t >= D2 && t > 47.5 && t < 48.4) { p.aL = [0.3, 2.5, 0, 0.2]; p.aR = [0.3, 2.5, 0, 0.2]; p.lean = 0.05; }
    applyPose(hero, p); standAt(hero, [x, 0.02 + 0.04 * Math.abs(Math.sin(tw * 9.5)), 0.6], [1, 0, 0]); }
  if (t < D2) { const list = CROWDS[day] || []; list.forEach(([ddx, z, kind, sign], i) => { const c = crowdC[i]; c.root.visible = true; const cx = seg[2] + ddx;
      const passed = x > cx + 0.3, near = Math.abs(x - cx) < 2.5; const fwd = [passed ? 0.6 : -0.3, 0, 1];
      let p = STAND; if (kind === 'cheer') p = CHEER(t, i); if (kind === 'clap') p = CLAPP(t, i); if (kind === 'clap0') p = near ? CLAPP(t * 0.5, i) : breathe(STAND, t); if (kind === 'phone') { p = PHONE(t); c.phoneOn = true; } if (kind === 'stand') p = { ...breathe(STAND, t), head: 0.2 };
      applyPose(c, p); standAt(c, [cx, 0.12, z], kind === 'phone' ? [-0.2, 0, 1] : fwd); if (sign && Math.abs(x - cx) < 3.5) SAY.push([c, sign, '#fff', 1]); }); }
  return { x, day, seg };
}
// ---------- 2D overlays ----------
function rain(t, a) { if (a <= 0) return; octx.save(); octx.globalAlpha = 0.38 * a; octx.strokeStyle = '#b8c8e0'; octx.lineWidth = 2; octx.beginPath(); for (let i = 0; i < 170; i++) { const x = rnd(i) * W * 1.2 - 60 + ((t * 400) % 60), y = (rnd(i + 3) * H + t * 2200) % H; octx.moveTo(x, y); octx.lineTo(x - 12, y + 46); } octx.stroke(); octx.restore(); }
function splashes(t, a) { if (a <= 0) return; for (const s of ['L', 'R']) { const h = new THREE.Vector3(); hero.legs[s].foot.getWorldPosition(h); if (h.y > 0.12) continue; const q = scrW(h.x, 0.02, h.z); octx.save(); octx.globalAlpha = 0.6 * a; octx.fillStyle = '#cfe0ff';
  for (let i = 0; i < 6; i++) { const k = (t * 6 + i * 0.3) % 1; octx.beginPath(); octx.arc(q.x + (rnd(i) - 0.5) * 40 * k, q.y - 30 * Math.sin(k * Math.PI) * rnd(i + 2), 3, 0, 7); octx.fill(); } octx.restore(); } }
function crowd2D(t, cheer) { octx.save(); for (let r = 0; r < 4; r++) for (let i = 0; i < 40; i++) { const x = FIN - 26 + i * 1.1 + (r % 2) * 0.5 + 0.2 * rnd(i + r * 31); const jump = cheer * Math.abs(Math.sin(t * 7 + i * 1.3 + r)) * 0.1;
  const q = scrW(x, 0.95 + r * 0.12 + jump, -1.4 - r * 0.6); const k = HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * q.w.distanceTo(camera.position)); if (q.x < -100 || q.x > W + 100) continue; const c = ['#3a4a6a', '#6a3a4a', '#4a5a3a', '#5a4a6a', '#2a3a5a'][(i + r) % 5];
  octx.fillStyle = c; octx.beginPath(); octx.ellipse(q.x, q.y + 0.14 * k, 0.2 * k, 0.16 * k, 0, Math.PI, 0); octx.fill(); octx.fillStyle = '#d8d2c8'; octx.beginPath(); octx.arc(q.x, q.y - 0.05 * k, 0.1 * k, 0, 7); octx.fill();
  if ((i + r) % 2 === 0) { octx.strokeStyle = '#d8d2c8'; octx.lineWidth = 0.045 * k; octx.beginPath(); const up = cheer > 0.5; octx.moveTo(q.x - 0.14 * k, q.y + 0.06 * k); octx.lineTo(q.x - 0.22 * k, q.y - (up ? 0.25 + jump : -0.1) * k); octx.moveTo(q.x + 0.14 * k, q.y + 0.06 * k); octx.lineTo(q.x + 0.22 * k, q.y - (up ? 0.25 + jump : -0.1) * k); octx.stroke(); } } octx.restore(); }
function tape(t) { const a = scrW(FIN, 0.85, -0.9), b = scrW(FIN, 0.85, 2.5); const hx = heroX(t); octx.save(); octx.strokeStyle = '#ff2a3d'; octx.lineWidth = 7; octx.shadowColor = RED; octx.shadowBlur = 10; octx.beginPath();
  if (hx < FIN - 0.05) { const m = scrW(Math.min(hx + 0.2, FIN), 0.85, 0.6); octx.moveTo(a.x, a.y); octx.quadraticCurveTo(m.x, m.y, b.x, b.y); }
  else { const d = Math.min(1, (hx - FIN) / 1.5); const e1 = scrW(FIN + 0.3 * d, 0.85 - 0.5 * d, 0.3), e2 = scrW(FIN + 0.3 * d, 0.85 - 0.5 * d, 0.9); octx.moveTo(a.x, a.y); octx.lineTo(e1.x, e1.y); octx.moveTo(b.x, b.y); octx.lineTo(e2.x, e2.y); } octx.stroke(); octx.restore(); }
function confetti(t, t0) { const d = t - t0; if (d < 0) return; octx.save(); for (let i = 0; i < 130; i++) { const x = rnd(i) * W + 60 * Math.sin(d * 2 + i), y = -60 + (d * (300 + 300 * rnd(i + 2)) + rnd(i + 4) * 300) % (H + 100); octx.fillStyle = [RED, '#fff', '#ffc23a'][i % 3];
  octx.save(); octx.translate(x, y); octx.rotate(d * 5 + i); octx.fillRect(-7, -3, 14, 6); octx.restore(); } octx.restore(); }
function drawSay() { if (CLEAN) return; for (const [ch, s, col, a] of SAY) { const q = scr(ch.neck, 0, 0.2, 0); const k = HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * q.w.distanceTo(camera.position));
  const tw = 0; octx.save(); octx.font = `900 34px ${FONT}`; const w = octx.measureText(s).width + 40; const x = clamp(q.x, w / 2 + 20, W - w / 2 - 20), y = q.y - 0.55 * k;
  octx.fillStyle = '#f4f0e6'; octx.strokeStyle = DARK; octx.lineWidth = 4; octx.beginPath(); octx.roundRect(x - w / 2, y - 34, w, 64, 6); octx.fill(); octx.stroke(); octx.beginPath(); octx.moveTo(x, y + 30); octx.lineTo(x, y + 0.3 * k); octx.stroke(); octx.restore();
  text(s, x, y, 34, 900, RED, 2, a, 'center'); } }
function pill(label, y, col, alpha = 1, scale = 1, w = 330, fs = 58) {
  if (alpha <= 0) return; const c = col === true ? RED : col || null; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale);
  octx.fillStyle = 'rgba(6,6,8,.9)'; octx.strokeStyle = c || 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (c) { octx.shadowColor = c; octx.shadowBlur = 30; }
  octx.beginPath(); octx.roundRect(-w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.font = `800 ${fs}px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = c || '#fff'; octx.fillText(label, 2, 4); octx.restore(); }
function bigCaption(lines, t0, t1, t, y) { const a = prog(t, t0, t0 + 0.12) * (1 - prog(t, t1 - 0.15, t1)); if (a <= 0) return; const s = lerp(1.25, 1, easeOut(prog(t, t0, t0 + 0.25)));
  octx.save(); octx.translate(W / 2, y); octx.scale(s, s); lines.forEach(([str, col, size], k) => text(str, 0, k * size * 1.02, size, 900, col, 1, a, 'center', col === RED ? 'rgba(255,42,61,.85)' : 'rgba(0,0,0,.7)')); octx.restore(); }

// ---------- render ----------
const SKY = { 1: [0xf0a070, 0.9, 1.8, 0xffd0a0, 0.0], 7: [0x88b0d8, 1.0, 2.0, 0xfff0e0, 0.0], 20: [0x7a90b0, 0.8, 1.6, 0xe0e8f0, 0.0], 33: [0x3a3a58, 0.5, 0.8, 0xa0a8d0, 0.4], 47: [0x0c1220, 0.18, 0.15, 0x8fa8ff, 1.0], 365: [0x8ab8e8, 1.0, 2.2, 0xfff4e0, 0.0] };
window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  if (t < CARD) {
    const S = stateAt(t); const fin = t >= D2; const sk = SKY[fin ? 365 : S.day];
    scene.background = new THREE.Color(sk[0]); hemi.intensity = sk[1]; key.intensity = sk[2]; key.color.setHex(sk[3]); world.bM.forEach(m => m.emissiveIntensity = sk[4] * 0.8); world.lampHead.color.setHex(sk[4] > 0.3 ? 0xfff0c8 : 0x9a9a90);
    scene.fog.color.setHex(sk[0]); scene.fog.density = 0.03;
    const night = sk[4] > 0.3; world.trees.forEach(m => m.visible = !night); const lx = world.lamps.reduce((a, b) => Math.abs(b - S.x) < Math.abs(a - S.x) ? b : a); lampL.intensity = night ? 40 : 0; lampL.position.set(lx, 3.3, -0.5); lampL.target.position.set(lx, 0, 0.6);
    rim.intensity = t >= D1 ? 6 : 3; rim.position.set(S.x - 0.6, 1.4, 1.6);
    const shk = 0.06 * pulse(t, D1, 0.3) + 0.06 * pulse(t, D2, 0.35) + 0.05 * pulse(t, 48.0, 0.3); const kk = Math.floor(t * 60);
    let cp, look, fov = 42;
    if (!fin) { cp = [S.x - 2.4, 1.5, 6.4]; look = [S.x + 0.9, 0.85, -0.3]; if (S.day === 47 && t > 35.8 && t < 39.8) { cp = [S.x + 1.6, 1.0, 3.6]; look = [S.x, 0.8, 0.2]; fov = 40; } }
    else { const u = ease(prog(t, 48.6, 50)); cp = [lerp(S.x - 2.4, FIN + 0.6, u), lerp(1.5, 1.4, u), lerp(6.4, 6.8, u)]; look = [lerp(S.x + 0.9, FIN + 2.6, u), 0.95, lerp(-0.3, 0, u)]; }
    ensureSize(H); camera.fov = fov; camera.updateProjectionMatrix(); camera.position.set(cp[0] + (rnd(kk) - 0.5) * shk, cp[1] + (rnd(kk + 3) - 0.5) * shk, cp[2]); camera.lookAt(...look);
    key.position.set(look[0] - 4, 8, 5); key.target.position.set(look[0], 0, 0);
    bloom.strength = night ? 0.8 : 0.45; composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); HH = H; OFFY = 0;
    if (fin) crowd2D(t, prog(t, 48.0, 48.3) + 0.3 * (1 - prog(t, 46, 47)));
    if (night) overlay('#0a1430', 0.3 * (S.day === 47 ? 1 : 0.5));
    drawSticks(ALLC, null, t); if (fin) tape(t);
    const wet = !fin && S.day === 47 && t < 43.78 ? 1 : 0; rain(t, wet); splashes(t, wet);
    if (fin && t > 48.0) confetti(t, 48.0);
    drawSay();
    const v = octx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${night ? 0.7 : 0.45})`); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
    if (!CLEAN) { const hy = TT ? 230 : 190;
      const dShow = !fin ? (t > 41 ? Math.round(lerp(47, 365, Math.pow(prog(t, 41, 43.6), 1.5))) : S.day) : 365;
      pill(`DAY ${dShow}`, hy, true, prog(t, 0.2, 0.5), 1 + 0.12 * (pulse(t, D1, 0.3) + pulse(t, 16, 0.3) + pulse(t, 20, 0.3) + pulse(t, 24, 0.3)), 330, 56);
      const claps = fin ? (t > 48.0 ? '10,000+' : '...') : { 1: '6', 7: '3', 20: '0', 33: '0', 47: '0' }[S.day]; const cc = !fin && S.day >= 20 ? RED : '#fff';
      text('CLAPS', W / 2, hy + 110, 28, 800, 'rgba(255,255,255,.75)', 8, prog(t, 0.4, 0.7), 'center'); text(claps, W / 2, hy + 195, 100, 900, cc, 2, prog(t, 0.4, 0.7), 'center', cc === RED ? 'rgba(255,42,61,.8)' : 'rgba(0,0,0,.6)');
      const caps = [[0.5, 5.8, 'DAY 1. EVERYONE CLAPS.'], [6.0, 11.9, 'NEW SHOES. BIG DREAMS.'], [12.2, 15.9, 'DAY 7. FEWER CLAPS.'], [16.1, 19.9, 'DAY 20. NOBODY LOOKS.'], [20.1, 23.9, 'DAY 33. EMPTY STREET.'],
        [24.2, 29.8, 'DAY 47. RAIN. NIGHT.'], [30.0, 35.8, 'NOBODY CLAPS ON DAY 47.'], [36.2, 38.0, 'HE WANTED TO QUIT.'], [38.2, 39.6, 'NOBODY WOULD KNOW.'], [39.8, 41.0, 'HE WOULD.'], [41.2, 43.7, 'RACE DAY.']];
      for (const [a, b, s] of caps) { const red = s === 'HE WOULD.' || s === 'RACE DAY.' || s === 'NOBODY CLAPS ON DAY 47.'; text(s, W / 2, 1420, red ? 64 : 50, 900, red ? RED : '#fff', 3, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b)), 'center', red ? 'rgba(255,42,61,.8)' : 'rgba(0,0,0,.85)'); }
      if (fin) { bigCaption([['NOW THEY CLAP.', '#fff', 96]], 48.4, 51.6, t, 1400); bigCaption([['HE NEVER', '#fff', 92], ['NEEDED IT.', RED, 110]], 51.7, 55.85, t, 1290); } }
    const bu = prog(t, 41.0, 43.78) * (t < 43.78 ? 1 : 0); if (bu > 0) { const gr = octx.createLinearGradient(0, H, 0, H - 1000 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.5 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); }
    overlay('#fff', 0.7 * pulse(t, D1, 0.25) + 0.5 * pulse(t, 16, 0.15) + 0.5 * pulse(t, 20, 0.15) + 0.5 * pulse(t, 24, 0.2) + 0.8 * pulse(t, D2, 0.3) + 0.5 * pulse(t, 48.0, 0.2));
    if (t > 47.1 && t < 48.2) overlay('#000', 0.15);
  }
  if (t >= CARD) { overlay('#000', 1); const a1 = easeOut(prog(t, CARD + 0.1, CARD + 0.5));
    text('Day 1: everyone clapped.', W / 2, 760 - 20 * (1 - a1), 56, 700, '#f2f2f2', 1, a1);
    text('Day 47: nobody did.', W / 2, 845 - 20 * (1 - a1), 56, 700, '#9a9ca2', 1, prog(t, CARD + 0.4, CARD + 0.7));
    const a2 = prog(t, CARD + 0.9, CARD + 1.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, CARD + 0.9, CARD + 1.25))); octx.save(); octx.translate(W / 2, 1010); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 104px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, CARD + 0.9, 0.6); octx.fillStyle = RED; octx.fillText('RUN WHEN', 1, 0); octx.fillText('NOBODY CLAPS.', 1, 116); octx.restore(); }
    overlay(RED, 0.2 * pulse(t, CARD + 0.9, 0.3)); overlay('#000', prog(t, 59.2, 60)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - CARD) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
