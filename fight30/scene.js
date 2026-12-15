const KICK = { lean: -0.35, head: 0.1, py: 0, L: [1.5, -0.05, 0.15], R: [-0.2, -1.4, 0.15], aL: [0.6, 1.2, 0.3, 0], aR: [-0.4, 1.2, 0.3, 0] };
// ================= AWAKENING — four fighters vs DOUBT, 30 s =================
const D1 = 5, D2 = 23, TS0 = 23.15, TS1 = 25.3;   // time stop window
// ---------- poses ----------
const FIGHT = { lean: 0.15, head: 0.05, py: -0.06, L: [0.35, -0.5, 0.15], R: [-0.25, -0.3, 0.15], aL: [1.2, 0.2, 2.2, 0], aR: [0.9, 0.25, 2.4, 0] };
const PUNCH_R = { ...FIGHT, lean: 0.32, aR: [1.55, 0.08, 0.05, 0], aL: [0.9, 0.25, 2.4, 0] };
const PUNCH_L = { ...FIGHT, lean: 0.32, aL: [1.55, 0.08, 0.05, 0], aR: [0.9, 0.25, 2.4, 0] };
const KNEEL = { lean: 0.35, head: 0.35, py: -0.3, L: [1.5, -2.2, 0.12], R: [0.2, -1.9, 0.12], aL: [0.2, 0.3, 0.3, 0], aR: [0.4, 0.3, 0.5, 0] };
const SITF = { ...SIT, lean: -0.2, head: 0.3, L: [1.3, -0.4, 0.2], R: [1.2, -0.6, 0.25], aL: [-0.6, 0.3, 0.2, 0], aR: [-0.6, 0.3, 0.2, 0] };
const BENT = t => ({ lean: 0.85, head: -0.45 + 0.05 * Math.sin(t * 5), py: -0.05, L: [0.35, -0.55, 0.12], R: [0.25, -0.45, 0.12], aL: [0.9, 0.25, 0.15, 0], aR: [0.9, 0.25, 0.15, 0] });
const FLYP = { lean: -0.6, head: 0.4, L: [-0.4, -0.3, 0.3], R: [0.5, -0.9, 0.3], aL: [-0.5, 1.6, 0.4, 0], aR: [0.4, 1.9, 0.6, 0] };
const OVER = { ...FIGHT, lean: -0.15, head: -0.1, aR: [0.6, 0.2, 0.2, 0] };   // boss fist raised high (arm up via a[0] > pi/2 handled below)
const RAISE = { lean: -0.12, head: 0.15, py: -0.05, L: [0.3, -0.4, 0.15], R: [-0.2, -0.3, 0.15], aR: [0.9, 0.25, 2.2, 0], aL: [2.75, 0.25, -0.5, 0] };
const STOMP = { lean: 0.1, head: 0.2, L: [1.4, -1.2, 0.15], R: [0, 0, 0.15], aL: [0.6, 0.5, 0.6, 0], aR: [0.6, 0.5, 0.6, 0] };
const UPPER = { ...FIGHT, lean: -0.1, head: -0.2, aR: [2.6, 0.1, 0.3, 0] };
const STANDTALL = { ...STAND, head: -0.05, aL: [0.15, 0.2, 0.5, 0], aR: [0.15, 0.2, 0.5, 0] };

// ---------- rooftop at night ----------
const hemi = new THREE.HemisphereLight(0x6070b0, 0x151018, 0.5); scene.add(hemi);
const moon = new THREE.DirectionalLight(0x9fb0ff, 0.9); moon.position.set(-4, 9, 5); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); scene.add(moon, moon.target);
Object.assign(moon.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
const roofTex = noiseTex('#4a4b55', 20000, 0.25); roofTex.repeat.set(4, 2);
const roof = new THREE.Mesh(new THREE.BoxGeometry(9, 0.6, 13), std(0xffffff, 0.35, 0.1, { map: roofTex })); roof.position.set(0.6, -0.3, 3.4); roof.receiveShadow = true; scene.add(roof);
box(7.2, 0.25, 0.15, std(0x3a3b42, 0.6), 0.4, 0.12, -3.0, scene);
const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.2, 14), std(0x4a4038, 0.7)); tank.position.set(2.6, 1.6, -2.4); scene.add(tank); for (const x of [2.2, 3.0]) box(0.08, 1.0, 0.08, std(0x222222, 0.5, 0.6), x, 0.5, -2.4, scene);
box(0.05, 2.6, 0.05, std(0x333333, 0.5, 0.6), -2.4, 1.3, -2.6, scene); const blink = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), std(0xff2030, 0.4, 0, { emissive: 0xff2030, emissiveIntensity: 3 })); blink.position.set(-2.4, 2.65, -2.6); scene.add(blink);
const winTex = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#07080c'; g.fillRect(0, 0, w, h); for (let y = 10; y < h - 10; y += 26) for (let x = 10; x < w - 10; x += 26) if (Math.random() < 0.38) { g.fillStyle = Math.random() < 0.7 ? '#ffd690' : '#9fc4ff'; g.fillRect(x, y, 14, 16); } });
const bldM = std(0xffffff, 0.9, 0, { map: winTex, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 0.7 });
for (let i = 0; i < 16; i++) { const h = 8 + rnd(i + 3) * 18, w = 2 + rnd(i) * 3; const b = box(w, h, w, bldM, -16 + i * 2.3 + rnd(i + 9), h / 2 - 12, -12 - rnd(i + 5) * 14, scene); b.castShadow = false; }
const NEON = [[-1.6, 2.4, -3.6, 0xff2a3d], [1.4, 3.0, -4.2, 0x2a9bff], [3.4, 2.0, -3.4, 0xb46bff]];
for (const [x, y, z, c] of NEON) { box(1.4, 0.35, 0.06, std(c, 0.4, 0, { emissive: c, emissiveIntensity: 2.5 }), x, y, z, scene); const l = new THREE.PointLight(c, 6, 6, 1.5); l.position.set(x, y, z + 0.6); scene.add(l); }
const rimR = new THREE.PointLight(0xff2a3d, 0, 6, 1.4); scene.add(rimR);
scene.background = new THREE.Color(0x07070d); scene.fog.color.setHex(0x0c0c18); scene.fog.density = 0.03;

// ---------- characters ----------
const FIGHTERS = [
  { name: 'EGO', col: '#b46bff', glow: 'rgba(180,110,255,0.7)', x0: -0.3 },
  { name: 'DISCIPLINE', col: '#35d07f', glow: 'rgba(60,210,130,0.7)', x0: -0.95 },
  { name: 'MOTIVATION', col: '#3aa8ff', glow: 'rgba(70,170,255,0.7)', x0: -1.6 },
  { name: 'ADRENALINE', col: '#ff2a3d', glow: 'rgba(255,55,70,0.7)', x0: -2.25, hero: true },
];
const [EGO, DIS, MOT, HERO] = FIGHTERS;
FIGHTERS.forEach(F => { F.ch = makeChar(!!F.hero); F.ch.glowCol = F.glow; F.ch.glowK = 0.5; setBulk(F.ch, 0.12); F.ch.gloves = true; F.ch.gloveCol = F.col; });
const boss = makeChar(false); boss.root.scale.setScalar(1.7); boss.sz = 1.7; setBulk(boss, 0.8); boss.bodyCol = '#1c1e27'; boss.shadeCol = '#14151c'; boss.olCol = '#000'; boss.glowCol = 'rgba(255,30,50,0.55)'; boss.glowK = 0.5; boss.eyes = '#ff2030'; boss.eyeDir = -1;
const stand = makeChar(true); stand.root.scale.setScalar(1.45); stand.sz = 1.45; setBulk(stand, 0.3); stand.bodyCol = 'rgba(255,60,75,0.72)'; stand.shadeCol = 'rgba(200,30,45,0.72)'; stand.olCol = 'rgba(255,190,195,0.95)'; stand.glowCol = 'rgba(255,40,60,1)'; stand.glowK = 1.2; stand.eyes = '#ffffff'; stand.chest = null;
const BOSS_X = 0.95;
const fz = t => t < TS0 ? t : t < TS1 ? TS0 : t - (TS1 - TS0);    // frozen clock for everything except the hero + stand
const walk = (t, a, b, x0, x1) => lerp(x0, x1, ease(prog(t, a, b)));
let shards = 0, bossHP = 100;
function place(t) {
  const tf = fz(t);
  for (const F of FIGHTERS) { const ch = F.ch; ch.root.visible = true; ch.root.quaternion.identity(); ch.grey = 0; ch.tag = F.name; ch.tagCol = F.col; ch.tagA = 1; ch.tagLift = tf < 18.8 ? ({ EGO: 0.28, DISCIPLINE: 0.56, MOTIVATION: 0.28, ADRENALINE: 0 })[F.name] : 0; F.say = null; }
  const run = x0 => walk(tf, 0, 1.6, x0 - 2.2, x0);
  const idle = (F, x) => { applyPose(F.ch, breathe(FIGHT, tf + F.x0, 1)); standAt(F.ch, [x, 0, 0.1 * F.x0], [1, 0, 0]); };
  // --- EGO ---
  { const F = EGO, ch = F.ch; let x = run(F.x0);
    if (tf < 1.6) { applyPose(ch, gaitPose(tf * 9, true)); standAt(ch, [x, 0, 0], [1, 0, 0]); }
    else if (tf < 5.0) idle(F, x);
    else if (tf < 6.7) { x = walk(tf, 5.0, 5.6, F.x0, 0.0); applyPose(ch, tf < 5.6 ? gaitPose(tf * 8, false) : breathe(mixPose(FIGHT, FLEX, ease(prog(tf, 5.6, 6.0))), tf)); standAt(ch, [x, 0, 0], [tf < 5.6 ? 1 : 0.2, 0, tf < 5.6 ? 0 : 1]); if (tf > 5.9) F.say = ['WATCH THIS.', '#e3c6ff', prog(tf, 5.9, 6.05)]; }
    else if (tf < 7.5) { const u = prog(tf, 6.7, 7.5); applyPose(ch, mixPose(FIGHT, KICK, ease(prog(tf, 6.7, 7.0)))); standAt(ch, [lerp(0.0, 0.42, ease(u)), 0.85 * Math.sin(u * Math.PI * 0.85), 0], [1, 0, 0]); ch.root.rotateZ(-0.25 * ease(prog(tf, 6.8, 7.3))); }
    else if (tf < 8.2) { const u = prog(tf, 7.5, 7.9); applyPose(ch, u < 1 ? FLYP : breathe({ ...FIGHT, head: 0.3, lean: 0.4 }, tf * 2)); standAt(ch, [lerp(0.42, -0.05, easeOut(u)), 0.4 * (1 - u) * (1 - u), 0], [1, 0, 0]); if (tf > 7.6) F.say = ['...HUH?', '#e3c6ff', prog(tf, 7.6, 7.7)]; }
    else { const u = prog(tf, 8.2, 9.3); applyPose(ch, FLYP); standAt(ch, [0.05 - 4.6 * u, 1.3 * Math.sin(u * Math.PI * 0.8) - 3 * u * u, 0], [1, 0, 0]); ch.root.rotateZ(u * 4); ch.grey = clamp((tf - 8.3) / 0.3); if (u >= 1) ch.root.visible = false; } }
  // --- LAZINESS ---
  { const F = DIS, ch = F.ch; let x = run(F.x0); ch.remote = false;
    const REMOTE = { ...FIGHT, lean: 0.05, head: -0.05, aR: [1.1, 0.15, 0.95, 0], aL: [0.4, 0.25, 0.6, 0] };
    if (tf < 1.6) { applyPose(ch, gaitPose(tf * 9 + 1, true)); standAt(ch, [x, 0, -0.08], [1, 0, 0]); }
    else if (tf < 9.2) idle(F, x);
    else if (tf < 12.0) { x = walk(tf, 9.2, 9.6, F.x0, -0.45); applyPose(ch, tf < 9.6 ? gaitPose(tf * 7, false) : { ...REMOTE, head: tf > 10.6 && tf < 11.6 ? -0.35 : -0.05, aR: tf > 10.25 && tf < 10.4 ? [1.15, 0.15, 0.75, 0] : REMOTE.aR }); standAt(ch, [x, 0, -0.08], [1, 0, 0]);
      ch.remote = tf > 9.6; if (tf > 9.7 && tf < 10.7) F.say = ['PLAN B.', '#9af0c4', prog(tf, 9.7, 9.85)]; }
    else if (tf < 13.3) { ch.remote = tf < 12.4; applyPose(ch, breathe({ ...FIGHT, lean: -0.1, head: -0.1 }, tf)); standAt(ch, [-0.45, 0, -0.08], [1, 0, 0]); if (tf > 12.1 && tf < 13.2) F.say = ['...WHAT?!', '#9af0c4', prog(tf, 12.1, 12.25)]; }
    else { applyPose(ch, { ...SITF, lean: -1.4, head: 0.2 }); standAt(ch, [-0.4, -0.4, -0.08], [1, 0, 0.3]); ch.grey = clamp((tf - 13.35) / 0.3); } }
  // --- MOTIVATION ---
  { const F = MOT, ch = F.ch; let x = run(F.x0);
    if (tf < 1.6) { applyPose(ch, gaitPose(tf * 9 + 2, true)); standAt(ch, [x, 0, -0.15], [1, 0, 0]); }
    else if (tf < 13.8) idle(F, x);
    else if (tf < 16.5) { x = walk(tf, 13.8, 14.2, F.x0, 0.05); const c = (tf * 7) % 2 < 1; applyPose(ch, tf < 14.2 ? gaitPose(tf * 10, true) : (c ? PUNCH_R : PUNCH_L)); standAt(ch, [x, 0, -0.15], [1, 0, 0]); if (tf > 14.3 && tf < 16.3) F.say = ['AAAAAAH!!', '#bfe2ff', prog(tf, 14.3, 14.4)]; }
    else if (tf < 18.0) { applyPose(ch, mixPose(FIGHT, BENT(tf), ease(prog(tf, 16.5, 16.9)))); standAt(ch, [0.05, 0, -0.15], [1, 0, 0]); if (tf > 16.9 && tf < 17.9) F.say = ["I'M... DONE...", '#bfe2ff', prog(tf, 16.9, 17.1)]; }
    else { const u = prog(tf, 18.0, 19.3); applyPose(ch, FLYP); standAt(ch, [0.05 - 3.6 * u, 3.2 * Math.sin(u * Math.PI) - 1.5 * u * u, -0.15], [1, 0, 0]); ch.root.rotateZ(u * 5); ch.grey = clamp((tf - 18.1) / 0.3); if (u >= 1) ch.root.visible = false; } }
  // --- HERO (real time) ---
  { const F = HERO, ch = F.ch; let x = walk(t, 0, 1.6, F.x0 - 2.2, F.x0);
    if (t < 1.6) { applyPose(ch, gaitPose(t * 9 + 3, true)); standAt(ch, [x, 0, 0.12], [1, 0, 0]); }
    else if (t < 18.8) idle(F, x);
    else if (t < 19.5) { x = walk(t, 18.8, 19.2, F.x0, -0.1); applyPose(ch, t < 19.2 ? gaitPose(t * 10, true) : PUNCH_R); standAt(ch, [x, 0, 0.12], [1, 0, 0]); }
    else if (t < D2 + 0.25) { const u = prog(t, 19.5, 19.8); x = lerp(-0.1, -0.85, easeOut(u)); applyPose(ch, u < 1 ? mixPose(FLYP, KNEEL, u) : { ...KNEEL, head: 0.35 + 0.05 * Math.sin(t * 6) }); standAt(ch, [x, 0, 0.12], [1, 0, 0]); }
    else if (t < 23.9) { applyPose(ch, mixPose(KNEEL, FIGHT, ease(prog(t, 23.3, 23.9)))); standAt(ch, [-0.85, 0, 0.12], [1, 0, 0]); }
    else if (t < 25.6) { applyPose(ch, breathe(FIGHT, t)); standAt(ch, [-0.85, 0, 0.12], [1, 0, 0]); }
    else { applyPose(ch, breathe(mixPose(FIGHT, STANDTALL, ease(prog(t, 25.6, 26.1))), t)); standAt(ch, [-0.85, 0, 0.12], [lerp(1, 0.35, ease(prog(t, 25.9, 26.4))), 0, lerp(0, 0.9, ease(prog(t, 25.9, 26.4)))]); }
    ch.glowK = t >= D2 ? 1.0 : 0.5;
    if (t > 20.2 && t < 22.7) F.say = ['...', '#ffb0b8', prog(t, 20.2, 20.4)]; if (t > 23.35 && t < 24.0) F.say = ['MY TIME!', '#ffd0d4', prog(t, 23.35, 23.45)]; }
  // --- BOSS (frozen clock) ---
  { let p = breathe({ ...FIGHT, lean: 0.05 }, tf * 0.7, 1.5), bx = BOSS_X;
    const hit = (a, b, P) => { if (tf > a && tf < b) { const u = prog(tf, a, b); p = mixPose(p, P, Math.sin(u * Math.PI)); } };
    hit(7.3, 7.9, { ...FIGHT, aL: [1.4, 0.15, 0.6, 0] }); hit(7.85, 8.6, PUNCH_R); hit(12.8, 13.7, STOMP); if (tf > 11.6 && tf < 12.2) { const u = prog(tf, 11.6, 12.2); p = { ...p, lean: p.lean - 0.25 * Math.sin(u * Math.PI) }; } hit(17.7, 18.5, UPPER); hit(19.2, 19.9, PUNCH_R);
    if (tf > 14.2 && tf < 16.5) { bx += 0.06 * Math.sin(tf * 22); p = { ...p, lean: p.lean - 0.12 }; }
    if (tf > 20.2) { bx = walk(tf, 20.2, 21.2, BOSS_X, 0.25); if (tf < 21.2) p = gaitPose(tf * 5, false); else p = mixPose(FIGHT, RAISE, ease(prog(tf, 21.3, 21.9))); if (tf > 21.9) p = { ...p, lean: p.lean + 0.02 * Math.sin(tf * 30) }; }
    if (tf > 22.75 && t < TS0) p = mixPose(RAISE, PUNCH_R, ease(prog(t, 22.75, TS0)) * 0.6);
    applyPose(boss, p); standAt(boss, [bx, 0, -0.2], [-1, 0, 0]); boss.root.visible = t < TS1 + 0.05; boss.tag = null;
    bossHP = t < 7.45 ? 100 : t < 11.6 ? 99 : t < 14.2 ? 95 : t < 16.5 ? lerp(95, 89, prog(t, 14.2, 16.5)) : t < 24.0 ? 89 : lerp(89, 0, prog(t, 24.0, 25.2)); }
  // --- STAND ---
  { const a = ease(prog(t, 23.0, 23.5)) * (1 - ease(prog(t, 27.6, 28.6))); stand.root.visible = a > 0.01; stand.alpha = a * 0.9;
    let p = breathe({ ...FIGHT, head: -0.05 }, t, 1);
    if (t > 24.0 && t < 25.25) { const c = Math.floor(t * 18) % 2; p = c ? PUNCH_R : PUNCH_L; }
    applyPose(stand, p); const rise = ease(prog(t, 23.0, 23.6)); standAt(stand, [-1.15 + 0.55 * prog(t, 23.9, 24.1), 0.15 + 0.4 * rise + 0.05 * Math.sin(t * 3), -0.45], [1, 0, 0]); }
  HERO.ch.tag = 'ADRENALINE'; if (t >= D2) HERO.ch.tagA = 1 - prog(t, D2, D2 + 0.3);
  for (const F of [EGO, DIS, MOT]) if (F.ch.grey > 0.5) F.ch.tagA = 0.5;
}

// ---------- 2D fx ----------
function rain(t) { const tr = fz(t); const frozen = t > TS0 && t < TS1; octx.save(); octx.strokeStyle = frozen ? 'rgba(220,230,255,.55)' : 'rgba(170,190,255,.22)'; octx.lineWidth = 2;
  for (let i = 0; i < 90; i++) { const x = (rnd(i) * W * 1.2 + tr * 80) % (W * 1.1), y = (rnd(i + 50) * H + tr * 1900 * (0.7 + rnd(i + 9) * 0.6)) % (H + 200) - 100; octx.beginPath(); octx.moveTo(x, y); octx.lineTo(x - 6, y + (frozen ? 26 : 60)); octx.stroke(); } octx.restore(); }
function impact(t, t0, who, col = '#fff') { const d = t - t0; if (d < 0 || d > 0.35) return; const q = scr(who.neck, 0, -0.1, 0); const k = kAt(q); octx.save(); octx.globalAlpha = 1 - d / 0.35; octx.strokeStyle = col; octx.lineWidth = 6; octx.shadowColor = col; octx.shadowBlur = 20;
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + t0; const r0 = 0.15 * k, r1 = (0.35 + 0.6 * d) * k; octx.beginPath(); octx.moveTo(q.x + Math.cos(a) * r0, q.y + Math.sin(a) * r0); octx.lineTo(q.x + Math.cos(a) * r1, q.y + Math.sin(a) * r1); octx.stroke(); } octx.restore(); }
function barrage(t) { if (t < 24.0 || t > 25.25) return; const b = scr(boss.neck, 0, -0.2, 0); const k = kAt(b); octx.save(); octx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) { const ph = (t * 9 + rnd(i)) % 1; const x = b.x - (0.9 - ph * 0.9) * k * 1.3 + (rnd(i + 3) - 0.5) * 0.2 * k, y = b.y + (rnd(i + 7) - 0.5) * 1.3 * k; octx.globalAlpha = 0.65 * Math.sin(ph * Math.PI);
    octx.fillStyle = '#ff4050'; octx.shadowColor = '#ff2a3d'; octx.shadowBlur = 25; octx.beginPath(); octx.ellipse(x, y, 0.16 * k, 0.1 * k, 0, 0, 7); octx.fill(); octx.fillStyle = '#ffd0d4'; octx.beginPath(); octx.ellipse(x + 0.04 * k, y, 0.08 * k, 0.05 * k, 0, 0, 7); octx.fill(); }
  octx.restore(); }
function shatter(t) { const d = t - TS1; if (d < 0 || d > 1.6) return; const q = scrW(0.3, 1.6, -0.2); const k = kAt(q); octx.save();
  for (let i = 0; i < 46; i++) { const a = (rnd(i) - 0.35) * 2.2, v = (1.5 + rnd(i + 4) * 3.5); const x = q.x + Math.cos(a) * v * d * k + (rnd(i + 8) - 0.5) * 0.8 * k, y = q.y + (rnd(i + 9) - 0.5) * 1.8 * k - Math.sin(a) * v * d * k + 2 * d * d * k * 0.5;
    octx.globalAlpha = 1 - d / 1.6; octx.fillStyle = i % 5 ? '#16171e' : '#ff2030'; octx.save(); octx.translate(x, y); octx.rotate(d * 8 + i); const s = (0.06 + 0.12 * rnd(i + 2)) * k; octx.beginPath(); octx.moveTo(-s, -s * 0.6); octx.lineTo(s, -s * 0.2); octx.lineTo(-s * 0.2, s); octx.closePath(); octx.fill(); octx.restore(); }
  octx.restore(); }
function wave(t) { const d = t - D2; if (d < 0 || d > 0.9) return; const q = scr(HERO.ch.pelvis, 0, 0.3, 0); octx.save(); octx.globalAlpha = 1 - d / 0.9; octx.strokeStyle = RED; octx.shadowColor = RED; octx.shadowBlur = 40; octx.lineWidth = 30 * (1 - d / 0.9) + 4;
  octx.beginPath(); octx.arc(q.x, q.y, d * 2600, 0, 7); octx.stroke(); octx.restore(); }
const kAt = q => HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * q.w.distanceTo(camera.position));
function drawSay(F) { if (!F.say || F.say[2] <= 0 || CLEAN || !F.ch.root.visible) return; const q = scr(F.ch.neck, 0, 0.2, 0); const k = kAt(q);
  text(F.say[0], clamp(q.x - 0.2 * k, 30, W - 470), clamp(q.y - 0.75 * k, 420, H - 300), 40, 900, F.say[1], 3, F.say[2], 'left', 'rgba(0,0,0,.95)'); }
function pill(label, y, col, alpha = 1, scale = 1, w = 330, fs = 58) {
  if (alpha <= 0) return; const c = col === true ? RED : col || null; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale);
  octx.fillStyle = 'rgba(6,6,8,.9)'; octx.strokeStyle = c || 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (c) { octx.shadowColor = c; octx.shadowBlur = 30; }
  octx.beginPath(); octx.roundRect(-w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.font = `800 ${fs}px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = c || '#fff'; octx.fillText(label, 2, 4); octx.restore(); }
function bigCaption(lines, t0, t1, t, y) { const a = prog(t, t0, t0 + 0.12) * (1 - prog(t, t1 - 0.15, t1)); if (a <= 0) return; const s = lerp(1.25, 1, easeOut(prog(t, t0, t0 + 0.25)));
  octx.save(); octx.translate(W / 2, y); octx.scale(s, s); lines.forEach(([str, col, size], k) => text(str, 0, k * size * 1.02, size, 900, col, 1, a, 'center', col === RED ? 'rgba(255,42,61,.85)' : 'rgba(0,0,0,.8)')); octx.restore(); }
function stamp(t, t0, label) { const d = t - t0; if (d < 0 || d > 1.6) return; const a = prog(d, 0, 0.1) * (1 - prog(d, 1.3, 1.6)), s = lerp(1.8, 1, easeOut(prog(d, 0, 0.2)));
  octx.save(); octx.globalAlpha = a; octx.translate(W / 2, 1120); octx.rotate(-0.12); octx.scale(s, s); octx.strokeStyle = RED; octx.lineWidth = 8; const w = 620; octx.beginPath(); octx.roundRect(-w / 2, -60, w, 120, 14); octx.stroke();
  octx.font = `900 64px ${FONT}`; octx.letterSpacing = '6px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = RED; octx.fillText(label, 3, 4); octx.restore(); }
function hpBar(t, y) { const w = 560, x = W / 2 - w / 2; octx.save(); octx.globalAlpha = prog(t, 0.3, 0.6); octx.fillStyle = 'rgba(6,6,8,.85)'; octx.beginPath(); octx.roundRect(x - 6, y - 6, w + 12, 30, 15); octx.fill();
  octx.fillStyle = '#2a0a0e'; octx.fillRect(x, y, w, 18); octx.fillStyle = RED; octx.shadowColor = RED; octx.shadowBlur = 14; octx.fillRect(x, y, w * bossHP / 100, 18); octx.restore();
  text(`${Math.round(bossHP)}%`, x + w + 50, y + 9, 26, 800, '#fff', 1, prog(t, 0.3, 0.6)); }

function drawRemote(t) { const ch = DIS.ch; if (!ch.remote || !ch.root.visible) return; const q = scr(ch.arms.R.hand); const k = kAt(q); const w = 0.09 * k, h = 0.15 * k;
  octx.save(); octx.translate(q.x, q.y); octx.rotate(-0.3); octx.fillStyle = '#15161c'; octx.strokeStyle = '#000'; octx.lineWidth = 4; octx.beginPath(); octx.roundRect(-w / 2, -h, w, h * 1.15, 6); octx.fill(); octx.stroke();
  const on = t > 10.25 && t < 10.6; octx.fillStyle = on ? '#ff3040' : '#7a1018'; if (on) { octx.shadowColor = '#ff2a3d'; octx.shadowBlur = 30; } octx.beginPath(); octx.arc(0, -h * 0.65, w * 0.3, 0, 7); octx.fill();
  octx.shadowBlur = 0; octx.fillStyle = '#35d07f'; octx.fillRect(-w * 0.3, -h * 0.25, w * 0.6, h * 0.12); octx.fillStyle = '#ccc'; octx.fillRect(-2, -h * 1.45, 4, h * 0.45); octx.restore();
  if (on) { const d = t - 10.25; octx.save(); octx.globalAlpha = 1 - d / 0.35; octx.strokeStyle = '#ff3040'; octx.lineWidth = 3; for (let r = 0; r < 3; r++) { octx.beginPath(); octx.arc(q.x, q.y - h * 1.5, (0.1 + r * 0.08 + d * 0.5) * k, -2.4, -0.7); octx.stroke(); } octx.restore(); } }
const BOMB0 = [-1.9, 2.0, 0.3], BOMB1 = [0.85, 1.85, -0.2];
function bombPos(u) { return [lerp(BOMB0[0], BOMB1[0], u), lerp(BOMB0[1], BOMB1[1], u) + 0.45 * Math.sin(u * Math.PI), lerp(BOMB0[2], BOMB1[2], u)]; }
function drawBomb(t) { if (t < 10.5 || t > 11.6) return; const u = prog(t, 10.5, 11.6);
  octx.save(); for (let i = 8; i >= 1; i--) { const b = bombPos(Math.max(0, u - i * 0.025)); const q = scrW(...b); const k = kAt(q); octx.globalAlpha = 0.25 * (1 - i / 9); octx.fillStyle = '#9a9aa8'; octx.beginPath(); octx.arc(q.x, q.y, (0.08 + i * 0.015) * k, 0, 7); octx.fill(); } octx.restore();
  const q = scrW(...bombPos(u)); const k = kAt(q); const r = 0.16 * k; octx.save(); octx.translate(q.x, q.y); octx.rotate(t * 6);
  octx.fillStyle = '#121217'; octx.strokeStyle = '#ff5060'; octx.shadowColor = '#ff2a3d'; octx.shadowBlur = 25; octx.lineWidth = 5; octx.beginPath(); octx.arc(0, 0, r, 0, 7); octx.fill(); octx.stroke(); octx.shadowBlur = 0; octx.fillStyle = 'rgba(255,255,255,.25)'; octx.beginPath(); octx.arc(-r * 0.35, -r * 0.35, r * 0.25, 0, 7); octx.fill();
  octx.fillStyle = '#333'; octx.fillRect(-r * 0.25, -r * 1.25, r * 0.5, r * 0.35); const bl = Math.floor(t * 10) % 2; octx.fillStyle = bl ? '#ff3040' : '#550008'; if (bl) { octx.shadowColor = '#ff2a3d'; octx.shadowBlur = 20; } octx.beginPath(); octx.arc(r * 0.45, r * 0.2, r * 0.16, 0, 7); octx.fill();
  octx.shadowColor = '#ffcc40'; octx.shadowBlur = 25; octx.fillStyle = '#fff2a0'; octx.beginPath(); octx.arc(0, -r * 1.45, r * (0.18 + 0.1 * Math.sin(t * 60)), 0, 7); octx.fill(); octx.restore();
  // target reticle on boss
  const b = scrW(...BOMB1); const kb = kAt(b); octx.save(); octx.globalAlpha = 0.8; octx.strokeStyle = '#ff3040'; octx.lineWidth = 4; octx.setLineDash([14, 10]); octx.translate(b.x, b.y); octx.rotate(t * 2); octx.beginPath(); octx.arc(0, 0, 0.35 * kb, 0, 7); octx.stroke(); octx.setLineDash([]); octx.restore(); }
function drawBoom(t) { const d = t - 11.6; if (d < 0 || d > 1.6) return; const q = scrW(...BOMB1); const k = kAt(q);
  octx.save();
  for (let i = 0; i < 12; i++) { const a = rnd(i + 70) * 7, rr = (0.15 + rnd(i + 80) * 0.35) * k * easeOut(clamp(d / 0.6)); const x = q.x + Math.cos(a) * rr, y = q.y + Math.sin(a) * rr * 0.8 - d * 0.35 * k; const R = (0.18 + 0.15 * rnd(i + 90)) * k * (0.7 + d * 0.8);
    const sa = clamp((d - 0.15) / 0.5) * (1 - clamp((d - 0.9) / 0.7)); const g = octx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(70,68,76,${0.75 * sa})`); g.addColorStop(1, 'rgba(40,40,46,0)'); octx.fillStyle = g; octx.beginPath(); octx.arc(x, y, R, 0, 7); octx.fill(); }
  octx.globalCompositeOperation = 'lighter'; const fa = 1 - clamp(d / 0.55);
  if (fa > 0) { for (let i = 0; i < 9; i++) { const a = rnd(i + 30) * 7, rr = rnd(i + 40) * 0.3 * k * easeOut(clamp(d / 0.3)); const x = q.x + Math.cos(a) * rr, y = q.y + Math.sin(a) * rr; const R = (0.2 + 0.25 * rnd(i + 50)) * k * (0.6 + d * 1.5);
    const g = octx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(255,245,200,${fa})`); g.addColorStop(0.35, `rgba(255,160,40,${0.8 * fa})`); g.addColorStop(1, 'rgba(255,40,20,0)'); octx.fillStyle = g; octx.beginPath(); octx.arc(x, y, R, 0, 7); octx.fill(); }
    octx.strokeStyle = `rgba(255,220,150,${fa})`; octx.lineWidth = 5; for (let i = 0; i < 14; i++) { const a = i / 14 * 7; const r0 = 0.3 * k, r1 = (0.4 + d * 2.2) * k; octx.beginPath(); octx.moveTo(q.x + Math.cos(a) * r0, q.y + Math.sin(a) * r0); octx.lineTo(q.x + Math.cos(a) * r1, q.y + Math.sin(a) * r1); octx.stroke(); } }
  octx.restore(); }
function camAt(t) {
  const K = [[0, [-0.65, 1.6, 10.6], [-0.65, 1.3]], [4.8, [-0.55, 1.5, 9.6], [-0.55, 1.3]], [5.0, [0.2, 1.3, 5.2], [0.3, 1.2]], [8.0, [0.0, 1.3, 5.6], [0.1, 1.2]], [8.15, [-1.0, 1.4, 7.6], [-0.9, 1.1]], [9.2, [-0.4, 1.4, 6.8], [-0.3, 1.1]],
    [9.25, [0.3, 1.1, 5.0], [0.3, 1.1]], [13.5, [0.1, 1.1, 5.4], [0.1, 1.0]], [13.8, [0.3, 1.3, 5.0], [0.35, 1.25]], [17.9, [0.2, 1.4, 5.2], [0.3, 1.3]], [18.05, [-0.6, 1.8, 7.6], [-0.6, 1.6]], [18.75, [-0.5, 1.5, 7.2], [-0.4, 1.3]],
    [18.8, [0.0, 1.2, 5.4], [0.0, 1.2]], [22.78, [0.0, 1.3, 5.8], [0.0, 1.65]], [D2, [-0.5, 1.2, 6.2], [-0.3, 1.5]], [24.0, [-0.3, 1.3, 6.8], [-0.1, 1.5]], [25.3, [-0.2, 1.3, 7.0], [0.0, 1.5]], [25.35, [-0.6, 1.3, 5.6], [-0.7, 1.3]], [27, [-0.75, 1.2, 4.6], [-0.8, 1.25]], [30, [-0.6, 1.5, 6.2], [-0.7, 1.4]]];
  let i = 0; while (i < K.length - 2 && K[i + 1][0] <= t) i++; const [t0, c0, l0] = K[i], [t1, c1, l1] = K[i + 1]; const u = ease(clamp((t - t0) / (t1 - t0)));
  const cut = t1 - t0 < 0.3; const f = cut ? (t >= t1 ? 1 : 0) : u;
  return { cp: [lerp(c0[0], c1[0], f), lerp(c0[1], c1[1], f), lerp(c0[2], c1[2], f)], look: [lerp(l0[0], l1[0], f), lerp(l0[1], l1[1], f), 0], fov: 46 }; }

window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  const stop = t > TS0 && t < TS1;
  {
    place(t);
    rimR.position.set(-0.85, 1.4, 0.8); rimR.intensity = t >= D2 ? 10 + 6 * pulse(t, D2, 0.5) : 0; blink.material.emissiveIntensity = (Math.floor(fz(t) * 1.5) % 2) ? 3 : 0.2;
    const cam = camAt(t); const kk = Math.floor(t * 60); let shk = 0.05 * pulse(t, D1, 0.3) + 0.12 * pulse(t, D2, 0.4) + 0.15 * pulse(t, TS1, 0.4);
    shk += 0.3 * pulse(t, 11.6, 0.4); for (const h of [7.5, 8.2, 13.3, 18.0, 19.5]) shk += 0.12 * pulse(t, h, 0.25); if (t > 24 && t < 25.25) shk += 0.03;
    ensureSize(H); camera.fov = cam.fov; camera.updateProjectionMatrix(); camera.position.set(cam.cp[0] + (rnd(kk) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3) - 0.5) * shk, cam.cp[2]); camera.lookAt(cam.look[0], cam.look[1], 0);
    bloom.strength = 0.5; composer.render(); HH = H; OFFY = 0;
    const gq = stop ? Math.min(1, prog(t, TS0, TS0 + 0.15), 1 - prog(t, TS1 - 0.1, TS1)) : 0;
    octx.drawImage(renderer.domElement, 0, 0, W, H);
    if (gq > 0) { octx.save(); octx.globalAlpha = gq; octx.filter = 'grayscale(1) brightness(0.75) contrast(1.2)'; octx.drawImage(renderer.domElement, 0, 0, W, H); octx.restore(); octx.filter = 'none'; overlay('#200008', 0.25 * gq); }
    rain(t);
    const others = [boss, EGO.ch, DIS.ch, MOT.ch];
    if (gq > 0) { octx.save(); octx.filter = 'grayscale(1) brightness(0.8)'; drawSticks(others, null, t); octx.restore(); octx.filter = 'none'; } else drawSticks(others, null, t);
    drawSticks([stand], null, t); drawSticks([HERO.ch], null, t); drawRemote(t); drawBomb(t); drawBoom(t);
    barrage(t); shatter(t); wave(t);
    impact(t, 7.5, boss); impact(t, 8.2, EGO.ch); impact(t, 13.3, DIS.ch); impact(t, 18.0, MOT.ch); impact(t, 19.5, HERO.ch, RED); for (let k = 0; k < 8; k++) impact(t, 24.0 + k * 0.15, boss, '#ffb0b8'); impact(t, TS1, boss, RED);
    FIGHTERS.forEach(drawSay);
    const v = octx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
    const bu = prog(t, 21.0, 22.78) * (t < 22.78 ? 1 : 0); if (bu > 0) overlay('#000', 0.35 * bu);
    if (!CLEAN) { const hy = TT ? 230 : 190;
      if (t < D2) { pill('BOSS: DOUBT', hy, true, prog(t, 0.3, 0.6), 1 + 0.15 * pulse(t, D1, 0.35), 420, 50); hpBar(t, hy + 70);
        const caps = [[0.4, 4.8, 'FOUR FIGHTERS. ONE BOSS.', '#fff'], [5.1, 6.4, 'EGO WENT FIRST.', '#d3a6ff'], [6.6, 8.6, 'EGO SHOWED OFF.', '#d3a6ff'], [9.0, 11.5, 'DISCIPLINE HAD A PLAN...', '#7fe6b0'], [11.8, 13.6, '...IT DIDN\'T WORK.', '#7fe6b0'],
          [13.8, 16.4, 'MOTIVATION WENT ALL IN...', '#8fcaff'], [16.6, 18.6, '...AND BURNED OUT.', '#8fcaff'], [18.8, 21.0, 'ONE LEFT.', '#fff'], [21.2, 22.75, 'HE HAD NOTHING LEFT...', RED]];
        for (const [a, b, s, c] of caps) text(s, W / 2, hy + 150, 40, 800, c, 4, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b)), 'center', c === RED ? 'rgba(255,42,61,.8)' : 'rgba(0,0,0,.9)');
        stamp(t, 8.75, 'EGO: DEFEATED'); stamp(t, 13.55, 'DISCIPLINE: OUT'); stamp(t, 18.35, 'MOTIVATION: OUT'); }
      else { pill('ADRENALINE', hy, true, prog(t, D2 + 0.1, D2 + 0.3), lerp(1.4, 1, easeOut(prog(t, D2 + 0.1, D2 + 0.45))), 440); if (t < TS1 + 0.15) hpBar(t, hy + 70);
        bigCaption([['MY TIME.', RED, 150]], 23.1, 23.95, t, 560);
        if (t > 24.0 && t < 25.35) { const n = Math.max(1, Math.round(99 * prog(t, 24.0, 25.2))); text(`${n}`, W / 2, 560, 170, 900, RED, 1, 1, 'center', 'rgba(255,42,61,.9)'); text('HIT COMBO', W / 2, 670, 34, 800, '#fff', 6, 1); }
        bigCaption([['K.O.', RED, 190]], 25.45, 27.2, t, 430); } }
    overlay('#fff', 0.35 * pulse(t, D1, 0.25) + 0.9 * pulse(t, D2, 0.3) + 0.6 * pulse(t, TS1, 0.25)); overlay(RED, 0.3 * pulse(t, 19.5, 0.3)); overlay('#ffb060', 0.45 * pulse(t, 11.6, 0.3));
  }
  overlay('#000', prog(t, 29.2, 30));
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, 0));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
