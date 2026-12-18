// ---------- hero: shirtless, grey sweatpants, white sneakers; body + hair grow with the days ----------
const HR = hero; HR.acc = null; HR.root.scale.setScalar(1.22); HR.sz = 1.22;
HR.armDepth = true; HR.pantsCol = '#2c303a'; HR.pantsW = 1.04; HR.shoeCol = '#ffffff';
const GH = makeChar(false); ALL = [HR, GH]; GH.root.scale.setScalar(1.22); GH.sz = 1.22; GH.armDepth = true; GH.pantsCol = '#2c303a'; GH.pantsW = 1.04; GH.shoeCol = '#ffffff';
function grow(c, g) { setBulk(c, 0.7 * g * g * (3 - 2 * g)); c.fat = 0.12 * Math.pow(1 - g, 2); for (const s of ['L', 'R']) c.arms[s].sho.position.z = c.arms[s].s * (0.115 + 0.075 * c.bulk); c.hair = 0.04 + 0.96 * g; }
// segments: [t0, t1, kind, day]
const SEG = [[0, 5, 'day1', 1], [5, 7, 'run', 7], [7, 9, 'bench', 14], [9, 11, 'read', 21], [11, 13, 'squat', 30], [13, 15, 'pull', 45], [15, 17, 'curl', 55], [17, 19, 'rope', 70], [19, 23, 'storm', 80], [23, 99, 'final', 90]];
const LABEL = { run: '5 AM RUN', bench: 'GYM. EVERY DAY.', read: 'READ. LEARN. GROW.', squat: 'HEAVIER EVERY WEEK.', pull: 'PULL-UPS IN THE SNOW', curl: 'NO DAYS OFF.', rope: '1000 JUMPS' };
const INDOOR = k => k === 'bench' || k === 'squat' || k === 'curl';
const BENCH_D = { lean: 0, head: 0.0, L: [-0.45, -1.2, 0.3], R: [-0.45, -1.2, 0.3], aL: [0.75, 0.75, 1.55, 0], aR: [0.75, 0.75, 1.55, 0] }, BENCH_U = { ...BENCH_D, aL: [1.57, 0.2, 0.02, 0], aR: [1.57, 0.2, 0.02, 0] };
// lying on the bench: torso on the pad, knees bent over the end, feet planted on the floor (knee angle solved per frame)
function benchAt(c, u) { const base = mixPose(BENCH_U, BENCH_D, u); let best = null, bk = -1.2; for (let kk = -0.3; kk >= -2.3; kk -= 0.05) { const p = { ...base, L: [base.L[0], kk, base.L[2]], R: [base.R[0], kk, base.R[2]] }; applyPose(c, p); orient(c, [0, 1, 0], [0, 0, -1]); pelvisAt(c, [GBENCH[0], GBENCH[1], GBENCH[2] + 0.38]); c.root.updateMatrixWorld(true); c.legs.L.foot.getWorldPosition(_q); const e = Math.abs(_q.y - 0.04); if (!best || e < best) { best = e; bk = kk; } }
  applyPose(c, { ...base, L: [base.L[0], bk, base.L[2]], R: [base.R[0], bk, base.R[2]] }); show(c); orient(c, [0, 1, 0], [0, 0, -1]); pelvisAt(c, [GBENCH[0], GBENCH[1], GBENCH[2] + 0.38]); }
const SITR = { lean: 0.12, head: 0.35, L: [1.5, -1.45, 0.14], R: [1.5, -1.45, 0.14], aL: [0.75, 0.2, 1.5, 0], aR: [0.75, 0.2, 1.5, 0] };
const SQ_TOP = { ...STAND, lean: 0.06, head: -0.05, L: [0, 0, 0.16], R: [0, 0, 0.16], aL: [-0.3, 0.8, 0, 2.05], aR: [-0.3, 0.8, 0, 2.05] }, SQ_LOW = { ...SQ_TOP, lean: 0.45, head: -0.35, py: -0.2, L: [1.35, -1.6, 0.26], R: [1.35, -1.6, 0.26] };
const ROPEP = { ...STAND, lean: 0.04, L: [0.05, -0.15, 0.06], R: [0.05, -0.15, 0.06], aL: [0.25, 0.45, 0.9, 0], aR: [0.25, 0.45, 0.9, 0] };
const segAt = t => SEG.find(s => t < s[1]) || SEG[SEG.length - 1];
const nod = u => Math.pow(Math.sin(Math.PI * u), 2);
const PB = { lean: 0, head: -0.35, L: [0, 0, 0.12], R: [0, 0, 0.12], aL: [0.55, 0.9, 1.6, 0], aR: [0.55, 0.9, 1.6, 0] }, PT = { lean: 0, head: -0.3, L: [0, 0, 0.12], R: [0, 0, 0.12], aL: [1.45, 0.45, 0.05, 0], aR: [1.45, 0.45, 0.05, 0] };
const GUARD = { lean: 0.15, head: 0.12, py: -0.06, L: [0.35, -0.4, 0.14], R: [-0.25, -0.3, 0.14], aL: [0.75, 0.22, 2.15, 0], aR: [0.55, 0.28, 2.3, 0] };
const HUG = { ...STAND, lean: 0.08, head: 0.3, py: -0.02, L: [0, 0, 0.05], R: [0, 0, 0.05], aL: [0.3, 0.2, 2.1, 0], aR: [0.3, 0.2, 2.1, 0] };
const KNL = { lean: 0.45, head: 0.3, py: 0, L: [1.5, -1.55, 0.12], R: [-0.15, -1.75, 0.12], aL: [0.8, 0.15, 0.7, 0], aR: [0.15, 0.2, 0.3, 0] };
const FISTS = { lean: 0.12, head: -0.05, py: 0, L: [0, 0, 0.16], R: [0, 0, 0.16], aL: [0.1, 0.32, 0.55, 0], aR: [0.1, 0.32, 0.55, 0] };
const CROUCH = { lean: 0.35, head: 0.3, py: -0.2, L: [0.45, -0.85, 0.3], R: [0.45, -0.85, 0.3], aL: [0.2, 0.55, 0, -1.3], aR: [0.2, 0.55, 0, -1.3] };
const DBI = { lean: -0.04, head: -0.12, py: 0, L: [0, 0, 0.22], R: [0, 0, 0.22], aL: [0, 1.5, 0, 2.0], aR: [0, 1.5, 0, 2.0] };
const _q = new THREE.Vector3(), _p = new THREE.Vector3();
let PHASE = 'idle', HX = 0, SEGK = 'day1';
const PX = 0, PZ = 0.15, FX0 = 1.4, FZ0 = 0.9, RUNS = { 5: [-12, -6.5] }; let ROPE = 0;
function pushAt(c, d, sag) { const a = lerp(0.3, 0.1, d); applyPose(c, mixPose(PT, PB, d)); show(c); let ang = a;
  for (let it = 0; it < 6; it++) { orient(c, [0, -1, 0], [Math.cos(ang), Math.sin(ang), 0]); c.root.position.set(0, 0, 0); c.root.updateMatrixWorld(true);
    c.legs.L.foot.getWorldPosition(_q); c.arms.L.hand.getWorldPosition(V3); const dx = Math.max(0.3, V3.x - _q.x); ang = clamp(ang - Math.atan2(V3.y - _q.y, dx) * 0.9, -0.2, 0.9); }
  ang = lerp(ang, 0.02, sag); orient(c, [0, -1, 0], [Math.cos(ang), Math.sin(ang), 0]); c.root.position.set(0, 0, 0); c.root.updateMatrixWorld(true);
  c.legs.L.foot.getWorldPosition(_q); c.root.position.set(PX - 0.8 - _q.x, 0.03 - _q.y - 0.1 * sag, PZ); }
function pullAt(c, up) { const p = { lean: 0.02, head: -0.2 + 0.25 * up, L: [0.25 + 0.3 * up, -0.55 - 0.4 * up, 0.08], R: [0.12 + 0.3 * up, -0.75 - 0.4 * up, 0.08], aL: [0, lerp(2.92, 1.25, up), 0, lerp(0, 2.1, up)], aR: [0, lerp(2.92, 1.25, up), 0, lerp(0, 2.1, up)] };
  applyPose(c, p); show(c); orient(c, [0, 0, 1]); c.root.position.set(0, 0, 0); c.root.updateMatrixWorld(true); c.arms.L.hand.getWorldPosition(V3); c.arms.R.hand.getWorldPosition(V4);
  c.root.position.set(BARX - (V3.x + V4.x) / 2, BARY - (V3.y + V4.y) / 2 + 0.02, BARZ - (V3.z + V4.z) / 2); }
function groundAt(c, x, z, pose, fw) { applyPose(c, pose); show(c); orient(c, fw); c.root.position.set(0, 0, 0); c.root.updateMatrixWorld(true); let m = 9;
  for (const s of ['L', 'R']) { c.legs[s].foot.getWorldPosition(_q); m = Math.min(m, _q.y); c.legs[s].knee.getWorldPosition(_q); m = Math.min(m, _q.y); } c.root.position.set(x, 0.03 - m + (pose.py || 0) * 0, z); }
const repU = (lt, per) => { const u = (lt % per) / per; return u < 0.45 ? ease(u / 0.45) : 1 - ease((u - 0.45) / 0.55); };
function placeHero(t) { const [s0, s1, kind, day] = segAt(t); SEGK = kind; const lt = t - s0; HR.bar = 0; HR.dumb = false; HR.book = false; grow(HR, (day - 1) / 89); HR.eyeDir = 0.001;
  if (kind === 'day1') {
    if (t < 2.2) { PHASE = 'idle'; HX = PX; const p = { ...HUG, lean: HUG.lean + 0.02 * Math.sin(t * 47), head: HUG.head + 0.03 * Math.sin(t * 61) }; runAt(HR, PX + 0.008 * Math.sin(t * 83), PZ, p, [0.45, 0, 1], 0); return; }
    PHASE = 'push'; HX = PX; let d, sag = 0; if (t < 4.2) d = repU(t - 2.2, 1.0); else { d = ease(prog(t, 4.2, 4.5)); sag = easeOut(prog(t, 4.45, 4.75)); }
    if (t < 4.2) d = Math.min(d, 0.85) + 0.04 * Math.sin(t * 70) * d; pushAt(HR, d, sag); HR.root.position.x += 0.006 * Math.sin(t * 90); return; }
  if (kind === 'run') { PHASE = 'run'; const [x0, x1] = RUNS[s0]; HX = lerp(x0, x1, lt / 2); const ph = t * Math.PI * 2 * 1.45; const p = gaitPose(ph, true); p.lean = 0.3; runAt(HR, HX, 0, p, [1, 0, 0], 0.04 * Math.abs(Math.sin(ph))); return; }
  if (kind === 'bench') { PHASE = 'gym'; HX = GX; benchAt(HR, repU(lt, 1.0)); HR.bar = 1; return; }
  if (kind === 'squat') { PHASE = 'gym'; HX = GX; const c = repU(lt, 1.0); runAt(HR, GSQ[0], GSQ[1], mixPose(SQ_TOP, SQ_LOW, c), [0.55, 0, 1], 0); HR.bar = 2; return; }
  if (kind === 'curl') { PHASE = 'gym'; HX = GX; const c = repU(lt, 0.8); runAt(HR, GCURL[0], GCURL[1], mixPose(CURL_DOWN, CURL_UP, c), [0, 0, 1], 0); HR.dumb = true; return; }
  if (kind === 'read') { PHASE = 'read'; HX = -10; show(HR); applyPose(HR, { ...SITR, head: SITR.head + 0.03 * Math.sin(t * 2) }); orient(HR, [0, 0, 1]); pelvisAt(HR, [-10.3, 0.6, -1.5]); HR.book = true; return; }
  if (kind === 'rope') { PHASE = 'rope'; HX = PX; ROPE = lt * 2.6; const f = ROPE % 1; runAt(HR, PX, PZ, ROPEP, [0.2, 0, 1], 0.09 * Math.abs(Math.sin(Math.PI * f))); return; }
  if (kind === 'pull') { PHASE = 'pull'; HX = BARX; pullAt(HR, repU(lt, 0.8)); return; }
  if (kind === 'storm') { PHASE = 'storm'; HX = FX0; const r = ease(prog(t, 21.3, 22.4)), cr = ease(prog(t, 22.4, 22.95));
    const fw = [lerp(1, 0.25, r), 0, lerp(0.6, 1, r)];
    if (r < 1) { const p = mixPose({ ...KNL, head: KNL.head + 0.04 * Math.sin(t * 3) }, FISTS, r); if (r < 0.02) groundAt(HR, FX0, FZ0, p, fw); else { groundAt(HR, FX0, FZ0, p, fw); } }
    else runAt(HR, FX0, FZ0, mixPose(FISTS, CROUCH, cr), fw, 0);
    HR.root.position.x += 0.01 * Math.sin(t * 80) * cr; return; }
  PHASE = 'final'; HX = FX0; const bu = easeOut(clamp((t - DROP2) / 0.3)); const pump = 0.06 * Math.sin((t - DROP2) * Math.PI * 2 / 2);
  const flex = { ...DBI, aL: [0, 1.5, 0, 2.0 + pump], aR: [0, 1.5, 0, 2.0 + pump], lean: DBI.lean + pump * 0.3 };
  runAt(HR, FX0, FZ0, mixPose(CROUCH, flex, bu), [0, 0, 1], 0); }
function placeGhost(t) { if (SEGK !== 'final' || t < 25.6) return; grow(GH, 0); show(GH); runAt(GH, FX0 - 1.05, FZ0 - 0.25, { ...HUG, head: 0.25 }, [0.35, 0, 1], 0);
  GH.alpha = 0.55 * ease(prog(t, 25.6, 26.4)); GH.grey = 0.35; GH.glowCol = 'rgba(200,220,255,0.35)'; GH.glowK = 0.3; GH.eyeDir = 0.001; }
// ---------- aura grows with discipline ----------
const beatEnv = (t, p = BEAT, k = 10) => { const f = (((t - T0) % p) + p) % p; return Math.exp(-f * k); };
function auraI(t) { const [s0, , kind, day] = segAt(t); if (kind === 'day1') return 0;
  if (kind === 'storm') return 0.12 + 0.9 * prog(t, 21.3, 22.95) + 0.25 * prog(t, 22.4, 23);
  if (kind === 'final') return 1.25 + 1.8 * pulse(t, DROP2, 0.8) + 0.15 * Math.sin(t * 4);
  return (0.2 + 0.7 * (day / 90)) * (INDOOR(kind) ? 0.45 : 1) + 0.6 * pulse(t, DROP1, 0.5); }
// ---------- camera ----------
function CAMF(t) { const [s0, s1, kind, day] = segAt(t); const lt = t - s0; let cp, look, fov = 42;
  if (kind === 'day1') { if (t < 2.2) { const u = ease(t / 2.2); cp = [lerp(1.9, 1.0, u), lerp(1.45, 1.15, u), lerp(5.0, 3.4, u)]; look = [PX + 0.05, lerp(1.0, 0.95, u), PZ]; }
    else { const u = (t - 2.2) / 2.8; const a = lerp(1.4, 1.55, u); const R = lerp(3.9, 3.3, u); cp = [0.05 + R * Math.cos(a), lerp(0.7, 0.45, u), PZ + R * Math.sin(a)]; look = [0.05, lerp(0.35, 0.2, u), PZ]; } }
  else if (kind === 'run') { const u = lt / 2; cp = [HX + lerp(2.0, -1.4, u), 0.8, 3.2]; look = [HX + 0.4, 0.8, 0]; fov = 46; }
  else if (kind === 'bench') { const u = lt / 2; cp = [GX + lerp(2.5, 2.2, u), lerp(1.65, 1.5, u), lerp(1.7, 1.9, u)]; look = [GX + 0.15, 0.62, -0.35]; fov = 46; }
  else if (kind === 'squat') { const u = lt / 2; cp = [GSQ[0] + lerp(2.2, 1.6, u), 1.4, GSQ[1] + lerp(3.3, 3.0, u)]; look = [GSQ[0], 0.95, GSQ[1]]; fov = 48; }
  else if (kind === 'curl') { const u = lt / 2; cp = [GCURL[0] + lerp(-0.6, 0.5, u), 1.3, GCURL[1] + 2.7]; look = [GCURL[0], 1.05, GCURL[1]]; fov = 46; }
  else if (kind === 'read') { const u = lt / 2; cp = [-10.3 + lerp(1.6, 1.0, u), 1.1, -1.5 + lerp(3.1, 2.7, u)]; look = [-10.3, 0.8, -1.5]; fov = 44; }
  else if (kind === 'rope') { const u = lt / 2; const a = lerp(1.25, 1.6, u); cp = [PX + 3.4 * Math.cos(a), 0.9, PZ + 3.4 * Math.sin(a)]; look = [PX, 0.95, PZ]; fov = 46; }
  else if (kind === 'pull') { const u = lt / 2; const a = lerp(1.05, 1.9, u); cp = [BARX + 3.5 * Math.cos(a), 0.5, BARZ + 3.5 * Math.sin(a)]; look = [BARX, 1.5, BARZ]; fov = 48; }
  else if (kind === 'storm') { const u = ease(prog(t, 19, 23)); const a = lerp(2.05, 1.45, u); const R = lerp(3.3, 2.8, u); cp = [FX0 + R * Math.cos(a), lerp(1.5, 0.6, u), FZ0 + R * Math.sin(a)]; look = [FX0, lerp(0.55, 1.0, u), FZ0]; fov = 44; }
  else { const u1 = ease(prog(t, 23, 25.6)), u2 = ease(prog(t, 25.6, 27)), u3 = prog(t, 27, 30); const a = lerp(1.75, 1.5, u1) - 0.05 * u3; const R = lerp(3.8, 4.9, u2) - 0.3 * u3; const lx = FX0 - 0.5 * u2;
    cp = [lx + R * Math.cos(a), lerp(0.5, 0.8, u2), FZ0 + R * Math.sin(a)]; look = [lx, lerp(1.05, 0.95, u2), FZ0]; fov = 46; }
  fov -= 5 * pulse(t, DROP1, 0.4) + 8 * pulse(t, DROP2, 0.5); return { cp, look, fov }; }
// ---------- per-frame world ----------
function setEnv(t) { const I = auraI(t); HR.pelvis.getWorldPosition(_q); redL.position.set(_q.x, 0.6, _q.z + 0.4); redL.intensity = 3 * I; moonL.target.position.set(_q.x, 0, 0); moonL.position.set(_q.x + 6, 10, 6);
  for (const m of FP) m.material.opacity = 0; const st = SEGK === 'storm' ? 1 - prog(t, 21.6, 23) : 0;
  scene.fog.density = 0.022 + 0.05 * st; for (let i = 0; i < LAMPS.length; i++) LAMPS[i].intensity = 14 * (1 - 0.8 * st * (rnd(Math.floor(t * 12) + i * 7) > 0.6 ? 1 : 0.3));
  if (t >= DROP2) { const u = t - DROP2; MELT.visible = true; const s = 1 + 9 * easeOut(Math.min(1, u / 0.6)); MELT.scale.set(s, s, 1); MELT.position.set(FX0, 0.01, FZ0); } else MELT.visible = false; }
function events(t) { if (t > DROP1 && t < DROP1 + 1.2) fx.push(['dust', HX, 0, 0, DROP1, 1.2, '230,238,255']);
  if (t > 4.6 && t < 5.6) fx.push(['dust', PX, 0, PZ, 4.65, 0.9, '230,238,255']);
  if (SEGK === 'rope') { const n = Math.floor(ROPE); const tp = 17 + n / 2.6; if (t > tp && t < tp + 0.6) fx.push(['dust', PX, 0, PZ, tp, 0.5, '230,238,255']); }
  if (false) { const n = Math.floor((t - 11) * 4); const tp = 11 + n * 0.25 + 0.1; if (t > tp && t < tp + 0.9) fx.push(['burst', FX0 + 0.9, 1.05, FZ0 + 0.1, tp, 12, '#eef4ff', 0.4]); }
  if (t > DROP2 && t < DROP2 + 1) { fx.push(['burst', FX0, 1.0, FZ0, DROP2, 140, '#ff3a4a', 1.7]); fx.push(['burst', FX0, 1.6, FZ0, DROP2 + 0.05, 90, '#ffffff', 1.3]); fx.push(['dust', FX0, 0, FZ0, DROP2, 2.6, '235,240,255']); } }
// ---------- 2D: snowfall, breath, steam, hair, UI ----------
const SNOW = Array.from({ length: 420 }, (_, i) => ({ x: rnd(i * 3), y: rnd(i * 5 + 1), s: 0.4 + rnd(i * 7 + 2), w: rnd(i * 11 + 3) }));
function drawSnow(t) { const burst = t > DROP2 ? easeOut(Math.min(1, (t - DROP2) / 0.6)) : 0; const st = SEGK === 'storm' ? 1 - 0.7 * prog(t, 21.6, 23) : 0; const n = Math.round(260 + 160 * st); octx.save();
  for (let i = 0; i < n; i++) { const f = SNOW[i]; const sp = 60 + 140 * f.s + 260 * st; let x = (f.x * W + t * (40 + 60 * f.s + 900 * st * f.s) + Math.sin(t * 1.3 + f.w * 9) * 30) % W, y = (f.y * H + t * sp) % H;
    if (burst > 0) { const dx = x - W / 2, dy = y - H * 0.55, d = Math.hypot(dx, dy) || 1; x += dx / d * burst * 900 * f.s; y += dy / d * burst * 900 * f.s; }
    const r = 1.5 + 4 * f.s; octx.globalAlpha = 0.35 + 0.5 * f.s; octx.fillStyle = '#fff';
    if (st > 0.2) { octx.strokeStyle = '#fff'; octx.lineWidth = r; octx.lineCap = 'round'; octx.beginPath(); octx.moveTo(x, y); octx.lineTo(x - 30 * st * f.s, y - 10 * st); octx.stroke(); } else { octx.beginPath(); octx.arc(x, y, r, 0, 7); octx.fill(); } }
  octx.restore(); if (st > 0) { octx.save(); octx.fillStyle = `rgba(200,215,240,${0.12 * st})`; octx.fillRect(0, 0, W, H); octx.restore(); } }
function puff(x, y, rr, a) { const g = octx.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, `rgba(235,242,255,${a})`); g.addColorStop(1, 'rgba(235,242,255,0)'); octx.fillStyle = g; octx.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
function drawBreath(t, P, r, fx_) { if (PHASE === 'pull') return; const per = PHASE === 'run' || PHASE === 'box' ? 0.5 : 1.0; for (let j = 0; j < 3; j++) { const tt = (t % per) + j * per; if (tt > 1.4) continue;
    const x = P.head.x + fx_ * r * 0.9 + tt * r * 2.2 * fx_ + r * 0.2, y = P.head.y + r * 0.3 - tt * r * 1.2; puff(x, y, r * (0.25 + tt * 0.9), 0.55 * (1 - tt / 1.4)); } }
function drawSteam(t, P, k, amt) { if (amt <= 0.01) return; for (let j = 0; j < 14; j++) { const p = (t * (0.35 + 0.25 * rnd(j + 3)) + rnd(j * 7)) % 1; const s = rnd(j * 13 + 1);
    const bx = lerp(P.sL.x, P.sR.x, s), by = lerp(P.neck.y, P.pel.y, rnd(j * 5) * 0.6); const x = bx + Math.sin(t * 2 + j) * k * 0.06 + p * k * 0.1 * (s - 0.5), y = by - p * k * 1.1;
    puff(x, y, k * (0.08 + 0.22 * p), amt * 0.32 * Math.min(1, p * 5) * (1 - p)); } }
const HC = '#1c1612', HC2 = '#3a2a20';
const hairFace = c => { const fr = scr(c.neck, 0.3, 0.17, 0), hd = scr(c.neck, 0, 0.17, 0); const fdx = fr.x - hd.x, fdy = fr.y - hd.y, fl = Math.hypot(fdx, fdy) || 1; return [Math.sign(fdx) || 1, fl]; };
// ---------- hair physics: locks are chains in WORLD space; gravity + wind + follow-through from the head's past positions ----------
const CUTS = [0, 2.2, 5, 7, 9, 11, 13, 15, 17, 19, 23];
const LOCKS = []; for (let j = 0; j < 13; j++) { const a = lerp(-1.5, 1.5, j / 12), e = j % 2 ? 0.55 : 0.2; LOCKS.push({ a, e, l: 0.86 + 0.22 * rnd(j * 7 + 3), w: 0.9 + 0.25 * rnd(j * 5 + 1), ph: rnd(j * 11) * 6.28 }); }
 // temple locks framing the face
let HAIR = null; const HPAST = [];
const _hc = new THREE.Vector3(), _hr = new THREE.Vector3(), _hn = new THREE.Vector3();
function headC(c, out) { return c.neck.localToWorld(out.set(0, 0.17, 0)); }
function sampleHeadPast(t) { HPAST.length = 0; const cut = CUTS.filter(c => c <= t + 1e-6).pop(); for (const d of [0.05, 0.1, 0.16, 0.24]) { placeHero(Math.max(cut, t - d)); HR.root.updateMatrixWorld(true); HPAST.push(headC(HR, new THREE.Vector3())); } }
function windVec(t) { const k = SEGK; if (INDOOR(k)) return [0, 0, 0]; if (k === 'storm') { const s = 1 - 0.6 * prog(t, 21.6, 23); return [0.85 * s + 0.2 * Math.sin(t * 7), 0.1 * Math.sin(t * 11), 0.3 * s]; }
  if (k === 'final') { const b = 0.25 + 0.9 * pulse(t, DROP2, 1.0); return [0.3 + 0.15 * Math.sin(t * 2.3), 0.45 * b, 0.15 * Math.sin(t * 1.7)]; } return [0.35 + 0.2 * Math.sin(t * 1.9), 0.05 * Math.sin(t * 4.1), 0.15 * Math.sin(t * 1.3)]; }
function simHair(c, t) { const len = c.hair || 0; if (len < 0.16) return null; c.root.updateMatrixWorld(true); headC(c, _hc); const R = 0.165 * (c.sz || 1) * 1.04, Lw = (0.05 + 0.36 * (len - 0.16) / 0.84) * (c.sz || 1), N = 7, wv = windVec(t); const locks = [];
  for (const lk of LOCKS) { const ca = Math.cos(lk.a), sa = Math.sin(lk.a), ce = Math.cos(lk.e), se = Math.sin(lk.e);
    c.neck.localToWorld(_hr.set(-ca * ce * 0.165 * 1.02, 0.17 + se * 0.165 * 1.02, sa * ce * 0.165 * 1.02)); _hn.copy(_hr).sub(_hc).normalize();
    c.neck.localToWorld(_hb.set(-0.3, 0.17, 0)); _hb.sub(_hc).normalize(); const pts = [_hr.clone()]; const seg = Lw * lk.l / N; let p = _hr.clone();
    for (let i = 1; i <= N; i++) { const f = i / N; const d = new THREE.Vector3(0, -1, 0).addScaledVector(_hn, 0.25 * (1 - f) * (1 - f) + 0.06).addScaledVector(_hb, 0.35 * (1 - 0.5 * f));
      const flut = Math.sin(t * 6 + lk.ph + i * 0.9) * 0.25 * f; d.x += wv[0] * f * (1 + flut); d.y += wv[1] * f; d.z += wv[2] * f * (1 - flut);
      const hp = HPAST[Math.min(HPAST.length - 1, Math.floor(f * HPAST.length))]; if (c === HR && hp) d.addScaledVector(_hq.copy(hp).sub(_hc), 7 * f);
      d.normalize(); p = p.clone().addScaledVector(d, seg); const q = p.clone().sub(_hc), dl = q.length(); if (dl < R) p = _hc.clone().addScaledVector(q.normalize(), R); pts.push(p); }
    locks.push({ pts, w: lk.w, root: _hr.clone() }); }
  return locks; }
const _hq = new THREE.Vector3(), _hb = new THREE.Vector3();
function drawLock(lk, r, ol, a) { const S = lk.pts.map(v => scrW(v.x, v.y, v.z)); const n = S.length; const W0 = r * 0.36 * lk.w; const Lp = [], Rp = [];
  for (let i = 0; i < n; i++) { const p0 = S[Math.max(0, i - 1)], p1 = S[Math.min(n - 1, i + 1)]; let dx = p1.x - p0.x, dy = p1.y - p0.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const w = W0 * Math.pow(1 - i / (n - 1), 0.8) * (i === 0 ? 0.55 : i === 1 ? 0.85 : 1) + 0.6; Lp.push([S[i].x - dy * w, S[i].y + dx * w]); Rp.push([S[i].x + dy * w, S[i].y - dx * w]); }
  octx.beginPath(); octx.moveTo(...Lp[0]); for (let i = 1; i < n; i++) { const m = [(Lp[i - 1][0] + Lp[i][0]) / 2, (Lp[i - 1][1] + Lp[i][1]) / 2]; octx.quadraticCurveTo(Lp[i - 1][0], Lp[i - 1][1], m[0], m[1]); } octx.lineTo(S[n - 1].x, S[n - 1].y);
  for (let i = n - 1; i >= 1; i--) { const m = [(Rp[i - 1][0] + Rp[i][0]) / 2, (Rp[i - 1][1] + Rp[i][1]) / 2]; octx.quadraticCurveTo(Rp[i][0], Rp[i][1], m[0], m[1]); } octx.lineTo(...Rp[0]); octx.closePath();
  octx.globalAlpha = a; octx.strokeStyle = DARK; octx.lineWidth = ol * 1.6; octx.stroke(); octx.fillStyle = HC; octx.fill();
  octx.strokeStyle = 'rgba(255,235,215,.13)'; octx.lineWidth = Math.max(1.5, W0 * 0.28); octx.beginPath(); octx.moveTo(S[0].x, S[0].y); for (let i = 1; i < n - 2; i++) octx.lineTo(S[i].x - 0.25 * W0, S[i].y); octx.stroke(); }
// locks deeper than the head centre are drawn behind the body/head (backHair hook), the rest after the head (EXTRA)
function hairPass(c, r, ol, front) { if (!c.hairSim) return; camera.getWorldDirection(_hn); headC(c, _hc); const dc = _hq.copy(_hc).sub(camera.position).dot(_hn);
  const L = c.hairSim.map(lk => ({ lk, d: _hq.copy(lk.pts[2]).sub(camera.position).dot(_hn) })).filter(o => (o.d < dc - 0.02) === front).sort((x, y) => y.d - x.d);
  octx.save(); octx.lineJoin = 'round'; octx.lineCap = 'round'; for (const o of L) drawLock(o.lk, r, ol, c.alpha); octx.restore(); }
function backHair(c, P, r, ol) { hairPass(c, r, ol, false); }
HR.backHair = (P, r, k, ol) => backHair(HR, P, r, ol); GH.backHair = (P, r, k, ol) => backHair(GH, P, r, ol);
// scalp cap in the head's own frame (follows head tilt: lying on the bench, push-ups) with swept fringe
function drawHair(c, P, r, ol, len, t) { const x = P.head.x, y = P.head.y; const up = scr(c.neck, 0, 0.17 + 0.2, 0), fr = scr(c.neck, 0.3, 0.17, 0);
  const ang = Math.atan2(up.y - y, up.x - x) + Math.PI / 2; const fx = (fr.x - x) * Math.cos(-ang) - (fr.y - y) * Math.sin(-ang), prof = clamp(Math.abs(fx) / (r * 0.9)), side = Math.sign(fx) || 1;
  octx.save(); octx.translate(x, y); octx.rotate(ang); octx.lineJoin = 'round'; octx.strokeStyle = DARK; octx.lineWidth = ol * 2; octx.fillStyle = HC;
  const L = Math.min(1, len * 1.4), cr = r * (1.02 + 0.08 * L); const a0 = Math.PI * (1.1 - 0.12 * L), a1 = Math.PI * (1.9 + 0.12 * L);
  octx.beginPath(); octx.arc(0, 0, cr, a0, a1);
  if (len < 0.16) { octx.quadraticCurveTo(0, -r * 0.42, Math.cos(a0) * cr, Math.sin(a0) * cr); }
  else { // fringe: pointed bangs swept toward the face side
    const n = 5, ex = Math.cos(a1) * cr, sx = Math.cos(a0) * cr, by = -r * (0.36 - 0.18 * L), sw = side * r * (0.25 + 0.35 * prof) + Math.sin(t * 3) * r * 0.04;
    for (let i = 0; i <= n; i++) { const f = 1 - i / n; const bx = lerp(sx, ex, f); const tipx = bx + sw * (0.6 + 0.4 * f), tipy = by + r * (0.22 + 0.1 * Math.sin(i * 2.1)) * L; if (i > 0) octx.lineTo(tipx, tipy); const nx = lerp(sx, ex, 1 - (i + 0.5) / n); if (i < n) octx.lineTo(nx, by - r * 0.04); }
    octx.lineTo(Math.cos(a0) * cr, Math.sin(a0) * cr); }
  octx.closePath(); octx.stroke(); octx.fill();
  // shine
  octx.strokeStyle = 'rgba(255,235,215,.18)'; octx.lineWidth = r * 0.07; octx.lineCap = 'round'; octx.beginPath(); octx.arc(0, 0, cr * 0.78, Math.PI * 1.25, Math.PI * 1.5); octx.stroke();
  octx.restore(); }
function punchText(s, t0, t1, y, col, sz, rot = -0.05) { const t = T_, tt = t - t0; if (tt < 0 || t > t1 + 0.25) return; const al = Math.min(1, tt / 0.04) * (1 - prog(t, t1, t1 + 0.25)); const sc = 1 + 0.6 * Math.exp(-tt * 18);
  octx.save(); octx.globalAlpha = al; octx.translate(W / 2 + (rnd(Math.floor(t * 30)) - 0.5) * 14 * Math.exp(-tt * 10), y); octx.rotate(rot); octx.scale(sc, sc); octx.font = `900 ${sz}px Inter, sans-serif`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.letterSpacing = '4px';
  octx.lineJoin = 'round'; octx.lineWidth = sz * 0.1; octx.strokeStyle = '#0a0c10'; octx.strokeText(s, 0, 0); octx.shadowColor = col === RED ? 'rgba(255,42,61,.95)' : 'rgba(150,200,255,.8)'; octx.shadowBlur = 36; octx.fillStyle = col; octx.fillText(s, 0, 0); octx.restore(); }
const HEADS = {};
function UI(t) { if (CLEAN) return; const top = TT ? 330 : 260; const [s0, s1, kind, day] = segAt(t);
  if (t > 0.3 && t < 23) cap('WINTER ARC', Math.min(1, (t - 0.3) / 0.3), top - 70, '#ffffff', 40);
  punchText('-20°C', 0.5, 2.15, top + 120, '#bfe0ff', 130); punchText('5:00 AM', 1.1, 2.15, top + 260, '#ffffff', 96);
  if (t > 4.55 && t < 5) cap('2 PUSH-UPS. THAT\'S IT.', Math.min(1, (t - 4.55) / 0.1), top + 120, '#ffffff', 50);
  if (kind !== 'final') pill('DAY ' + day, top + 10, '#fff', 1, 1 + 0.25 * Math.exp(-(t - s0) * 12), 46);
  if (LABEL[kind]) cap(LABEL[kind], Math.min(1, (t - s0) / 0.12), top + 95, kind === 'curl' ? RED : '#ffffff', 50);
  if (kind === 'storm') { if (t > 19.4) cap('NOBODY IS WATCHING.', Math.min(1, (t - 19.4) / 0.2) * (1 - prog(t, 21.1, 21.3)), top + 120, '#ffffff', 52); if (t > 21.4) cap('GET UP.', Math.min(1, (t - 21.4) / 0.1), top + 120, RED, 78); }
  if (kind === 'final') { punchText('DAY 90', DROP2 + 0.02, 25.4, top + 60, RED, 150, -0.03); punchText('WINTER ARC', 25.55, 29.3, top + 10, '#ffffff', 96, -0.02); punchText('COMPLETE.', 25.75, 29.3, top + 120, RED, 112, -0.02);
    const g = HEADS.GH, h = HEADS.HR, a = ease(prog(t, 26.2, 26.6)); if (g && GH.alpha > 0.05) tagAt('DAY 1', g.x, g.y - 120, '#ffffff', a); if (h && a > 0) tagAt('DAY 90', h.x, h.y - 130, RED, a); } }
function tagAt(s, x, y, col, a) { octx.save(); octx.globalAlpha = a; octx.font = '900 40px Inter, sans-serif'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; const w = octx.measureText(s).width + 40; octx.fillStyle = 'rgba(10,12,16,.85)'; octx.strokeStyle = col; octx.lineWidth = 4; octx.beginPath(); octx.roundRect(x - w / 2, y - 30, w, 60, 30); octx.fill(); octx.stroke(); octx.fillStyle = col; octx.fillText(s, x, y + 2); octx.restore(); }
const KX = window.EXTRA; window.EXTRA = (c, P, r, k, ol) => { if (c !== HR && c !== GH) return KX(c, P, r, k, ol);
  const [fx_, fl] = hairFace(c); const prof = clamp(fl / (r * 0.9));
  octx.save(); octx.globalAlpha = c.alpha; drawHair(c, P, r, ol, c.hair || 0.05, T_); hairPass(c, r, ol, true);
  if (c === HR) { HEADS.HR = P.head; const T = T_; if (!INDOOR(SEGK)) drawBreath(T, P, r, fx_ * prof);
    const steam = INDOOR(SEGK) || SEGK === 'read' ? 0 : SEGK === 'final' ? 1 : SEGK === 'day1' ? 0 : SEGK === 'storm' ? 0.2 + 0.6 * prog(T, 21.3, 23) : 0.45; drawSteam(T, P, k, steam);
    if (INDOOR(SEGK)) { octx.fillStyle = 'rgba(150,210,255,.9)'; for (let i = 0; i < 3; i++) { const ph = ((T * 1.6 + i / 3) % 1); octx.globalAlpha = 1 - ph; const x = P.head.x + (i - 1) * r * 0.9, y = P.head.y - r * 0.2 + ph * r * 1.4; octx.beginPath(); octx.moveTo(x, y - r * 0.18); octx.quadraticCurveTo(x + r * 0.12, y, x, y + r * 0.06); octx.quadraticCurveTo(x - r * 0.12, y, x, y - r * 0.18); octx.fill(); } octx.globalAlpha = 1; }
    if (c.bar === 1) drawBarbell(c, k, ol); }
  else HEADS.GH = P.head; octx.restore(); };
function drawBarbell(c, k, ol) { c.arms.L.hand.getWorldPosition(V3); c.arms.R.hand.getWorldPosition(V4); const d = V4.clone().sub(V3).normalize(); const e = c.bar === 2 ? 0.62 : 0.55;
  const A = scrW(...V3.clone().addScaledVector(d, -(e - 0.05)).toArray()), B = scrW(...V4.clone().addScaledVector(d, e - 0.05).toArray()); octx.save(); octx.lineCap = 'round'; octx.strokeStyle = DARK; octx.lineWidth = 0.05 * k; octx.beginPath(); octx.moveTo(A.x, A.y); octx.lineTo(B.x, B.y); octx.stroke(); octx.strokeStyle = '#c8ccd4'; octx.lineWidth = 0.025 * k; octx.stroke();
  const n = c.bar === 2 ? 3 : 2, ang = Math.atan2(B.y - A.y, B.x - A.x); for (const [p, s] of [[A, -1], [B, 1]]) for (let j = 0; j < n; j++) { const off = j * 0.045 * k; const px = p.x - Math.cos(ang) * off * s, py = p.y - Math.sin(ang) * off * s; octx.fillStyle = j === 0 ? '#d81e30' : '#16171b'; octx.strokeStyle = DARK; octx.lineWidth = ol * 0.8; octx.beginPath(); octx.ellipse(px, py, 0.035 * k, 0.17 * k, ang, 0, 7); octx.fill(); octx.stroke(); }
  octx.restore(); }
function drawRope(front) { if (PHASE !== 'rope') return; const th = ROPE * Math.PI * 2; if ((Math.sin(th) > 0) !== front) return; const a = scr(HR.arms.L.hand), b = scr(HR.arms.R.hand), hd = scr(HR.neck, 0, 0.4, 0); HR.legs.L.foot.getWorldPosition(_q); const ft = scrW(_q.x, 0.0, _q.z);
  const my = (a.y + b.y) / 2, mx = (a.x + b.x) / 2, u = (1 + Math.cos(th)) / 2; const cy = lerp(2 * hd.y - my, 2 * (ft.y + 8) - my, u), cx = mx + Math.sin(th) * 20;
  octx.save(); octx.lineCap = 'round'; octx.strokeStyle = DARK; octx.lineWidth = 9; octx.beginPath(); octx.moveTo(a.x, a.y); octx.quadraticCurveTo(cx, cy, b.x, b.y); octx.stroke(); octx.strokeStyle = '#ff2a3d'; octx.lineWidth = 4.5; octx.stroke(); octx.restore(); }
function drawBar2D() { const a = scrW(BARX - 0.62, BARY, BARZ), b = scrW(BARX + 0.62, BARY, BARZ); const w = Math.abs(a.x - b.x) * 0.035 + 4; octx.save(); octx.lineCap = 'round'; octx.strokeStyle = '#111'; octx.lineWidth = w + 6; octx.beginPath(); octx.moveTo(a.x, a.y); octx.lineTo(b.x, b.y); octx.stroke(); octx.strokeStyle = '#b8bec8'; octx.lineWidth = w; octx.stroke(); octx.restore(); }
window.renderFrame = function (t) {
  frameBegin(t); fx = []; fx2 = []; reset(); sampleHeadPast(t); reset(); placeHero(t); placeGhost(t); HR.hairSim = simHair(HR, t); GH.hairSim = null; setEnv(t); events(t);
  HR.eyes = t >= DROP2 ? '#ffffff' : '#14161b';
  const cut = [2.2, 7, 9, 11, 13, 15, 17, 19].reduce((a, k) => a + pulse(t, k, 0.1), 0);
  render3D(CAMF(t), 0.004 + 0.05 * pulse(t, DROP1, 0.35) + 0.15 * pulse(t, DROP2, 0.6) + (PHASE === 'run' ? 0.012 : 0) + (SEGK === 'storm' ? 0.006 : 0), 0.6);
  drawFx(t); drawAura(t, 0, HR); HR.glowCol = 'rgba(255,42,61,0.95)'; HR.glowK = 0.35 + 0.5 * Math.min(1.5, auraI(t));
  if (PHASE === 'pull') drawBar2D(); drawRope(false); if (HR.bar === 2) { const a = scr(HR.neck), b = scr(HR.pelvis); drawBarbell(HR, Math.hypot(a.x - b.x, a.y - b.y) / 0.46, 4); } drawChars(t); drawRope(true); drawFx2(t); if (!INDOOR(SEGK)) drawSnow(t); vignette(0.55 + (SEGK === 'storm' ? 0.2 : 0)); UI(t);
  frameEnd(t, 0.5 * pulse(t, DROP1, 0.18) + 0.45 * pulse(t, DROP2, 0.2) + 0.3 * cut); overlay('#000', prog(t, 29.2, TEND));
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
